import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { App, WorkspaceLeaf } from 'obsidian';
import { ResearchNavigation } from '../src/navigation';
import { WorkspaceView, WORKSPACE_VIEW_TYPE } from '../src/views/WorkspaceView';
import { SIDEBAR_VIEW_TYPE } from '../src/views/SidebarView';
import { ResourceService } from '../src/services/ResourceService';
import { ProjectService } from '../src/services/ProjectService';
import { RankingService } from '../src/services/RankingService';
import { notices, setApiVersion } from './obsidianMock';

function deferred() {
	let resolve!: () => void;
	const promise = new Promise<void>((done) => { resolve = done; });
	return { promise, resolve };
}
// Drain queued promise callbacks, not wall-clock timers.
async function settle(): Promise<void> { for (let index = 0; index < 30; index++) await Promise.resolve(); }

function host() {
	setApiVersion('1.7.2'); notices.length = 0;
	const leaves = new Map<string, FakeLeaf>();
	let created = 0; let revealed = 0; let activated = 0; let expanded = 0; let saved = 0;
	let beforeSet: () => Promise<void> = () => Promise.resolve();
	let beforeReveal: () => Promise<void> = () => Promise.resolve();
	let sidebarAvailable = true;
	const rightSplit = { expand: () => { expanded++; } };
	const workspace = {
		getLeavesOfType: (type: string) => leaves.has(type) ? [leaves.get(type)] : [],
		getLeaf: () => createLeaf(false),
		getRightLeaf: () => sidebarAvailable ? createLeaf(true) : null,
		rightSplit, leftSplit: {},
		setActiveLeaf: () => { activated++; },
		requestSaveLayout: () => { saved++; },
		revealLeaf: async (leaf: FakeLeaf) => { revealed++; await beforeReveal(); if (!leaf.view) leaf.view = view(leaf); },
	};
	const app = { workspace } as unknown as App;
	const resources = new ResourceService(app, () => 'Resources');
	const projects = new ProjectService(app, () => 'Projects');
	const ranking = new RankingService(app, resources, projects);
	function view(leaf: FakeLeaf): WorkspaceView {
		return new WorkspaceView(leaf as unknown as WorkspaceLeaf, resources, () => {}, () => {}, projects,
			() => {}, () => {}, ranking, () => {});
	}
	interface FakeLeaf { app: App; view?: WorkspaceView; setViewState: (state: { type: string }) => Promise<void>; getRoot: () => unknown }
	function createLeaf(sidebar: boolean): FakeLeaf {
		created++;
		const leaf: FakeLeaf = {
			app, getRoot: () => sidebar ? rightSplit : {},
			setViewState: async ({ type }) => { await beforeSet(); leaf.view = view(leaf); leaves.set(type, leaf); },
		};
		return leaf;
	}
	return {
		navigation: new ResearchNavigation(app), leaves,
		view: () => view({ app } as FakeLeaf),
		counts: () => ({ created, revealed, activated, expanded, saved }),
		setGate: (gate: Promise<void>) => { beforeSet = () => gate; },
		revealGate: (gate: Promise<void>) => { beforeReveal = () => gate; },
		failNextOpen: () => { beforeSet = () => { beforeSet = () => Promise.resolve(); return Promise.reject(new Error('Host failed to create leaf')); }; },
		noSidebar: () => { sidebarAvailable = false; },
	};
}

void test('rapid workspace commands reuse one leaf and preserve the last requested destination', async () => {
	const h = host(); const gate = deferred(); h.setGate(gate.promise);
	h.navigation.openWorkspace('inbox'); h.navigation.openWorkspace('library'); h.navigation.openProject('project:alpha');
	await settle(); assert.equal(h.counts().created, 1);
	gate.resolve(); await settle();
	assert.equal(h.counts().created, 1); assert.equal(h.counts().revealed, 3);
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'projects');
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().project, 'project:alpha');
});

void test('a restored deferred leaf is revealed before applying section state', async () => {
	const h = host(); h.navigation.openWorkspace('inbox'); await settle();
	const leaf = h.leaves.get(WORKSPACE_VIEW_TYPE)!; leaf.view = undefined;
	const gate = deferred(); h.revealGate(gate.promise);
	h.navigation.openWorkspace('library'); await settle(); assert.equal(leaf.view, undefined);
	gate.resolve(); await settle();
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'library'); assert.equal(h.counts().created, 1);
});

void test('sidebar opens independently while a workspace reveal is pending', async () => {
	const h = host(); const gate = deferred(); h.revealGate(gate.promise);
	h.navigation.openWorkspace('library'); h.navigation.openSidebar(); await settle();
	assert.equal(h.counts().created, 2); assert.equal(h.counts().revealed, 2);
	gate.resolve(); await settle();
	assert.ok(h.leaves.has(SIDEBAR_VIEW_TYPE)); assert.ok(h.leaves.has(WORKSPACE_VIEW_TYPE));
});

void test('minimum-version navigation expands the sidebar without calling the deferred-view API', async () => {
	const h = host(); setApiVersion('1.5.0');
	h.navigation.openSidebar(); h.navigation.openWorkspace('library'); await settle();
	assert.equal(h.counts().revealed, 0); assert.equal(h.counts().activated, 2); assert.equal(h.counts().expanded, 1);
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'library');
});

void test('failed view creation reports an error but permits a subsequent retry', async (t) => {
	t.mock.method(console, 'error', () => {});
	const h = host(); h.failNextOpen(); h.navigation.openWorkspace('inbox'); h.navigation.openWorkspace('library'); await settle();
	assert.equal(notices.length, 1); assert.equal(h.counts().created, 2);
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'library');
});

void test('an unavailable sidebar reports a notice without affecting main workspace navigation', async (t) => {
	t.mock.method(console, 'error', () => {});
	const h = host(); h.noSidebar(); h.navigation.openSidebar(); h.navigation.openWorkspace('library'); await settle();
	assert.equal(notices.length, 1); assert.equal(h.counts().created, 1);
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'library');
});

void test('unloading during view creation prevents reveal and drops queued opens', async () => {
	const h = host(); const gate = deferred(); h.setGate(gate.promise);
	h.navigation.openWorkspace('library'); h.navigation.openWorkspace('projects'); await settle();
	h.navigation.dispose(); gate.resolve(); await settle(); h.navigation.openSidebar(); await settle();
	assert.equal(h.counts().created, 1); assert.equal(h.counts().revealed, 0); assert.equal(h.counts().saved, 0);
});

void test('unloading during reveal prevents late section changes', async () => {
	const h = host(); const gate = deferred(); h.revealGate(gate.promise);
	h.navigation.openWorkspace('library'); await settle(); h.navigation.dispose(); gate.resolve(); await settle();
	assert.equal(h.counts().saved, 0);
	assert.equal(h.leaves.get(WORKSPACE_VIEW_TYPE)?.view?.getState().section, 'inbox');
});

void test('workspace state round-trips through JSON and keeps independent filters across sections', async () => {
	const h = host(); const view = h.view();
	const saved = { section: 'library', project: 'project:alpha',
		inbox: { filter: 'archived', sort: 'oldest' }, queue: { filter: 'read', sort: 'title' },
		library: { filter: 'read', sort: 'title', query: 'QA fixture', project: 'project:alpha', resourceType: 'paper' } };
	await view.setState(saved, { history: false }); view.selectSection('reading-queue'); view.selectSection('library');
	assert.deepEqual(view.getState(), saved);
	const serialized = JSON.stringify(view.getState()); const restored = h.view();
	await restored.setState(JSON.parse(serialized) as unknown, { history: false }); assert.deepEqual(restored.getState(), saved);
	const snapshot = restored.getState(); (snapshot.library as Record<string, unknown>).query = 'changed';
	assert.deepEqual(restored.getState(), saved);
});

void test('invalid saved state falls back safely and capture only resets the Inbox filter', async () => {
	const h = host(); const view = h.view();
	await view.setState({ section: 'missing', inbox: { filter: 'read' }, queue: null, library: { filter: '__proto__', sort: 'missing', query: 7 }, project: [] }, { history: false });
	assert.equal(view.getState().section, 'inbox'); assert.equal(view.getState().project, '');
	assert.deepEqual(view.getState().library, { filter: 'all', sort: 'newest', query: '', project: 'all', resourceType: 'all' });
	await view.setState({ inbox: { filter: 'archived', sort: 'title' }, library: { query: 'keep', filter: 'read' } }, { history: false });
	view.selectSection('inbox', true);
	assert.deepEqual(view.getState().inbox, { filter: 'inbox', sort: 'title' });
	assert.equal((view.getState().library as Record<string, unknown>).query, 'keep');
});

import { Component, Notice } from 'obsidian';
import type { Resource, ResourceStatus } from '../models/Resource';
import type { ResourceService } from '../services/ResourceService';
import { updatePapers } from '../utils/resourceBatch';
import { canTransition } from '../utils/workflow';

const actions = [
	{ label: 'Queue selected', target: 'queued' },
	{ label: 'Return selected to inbox', target: 'inbox' },
	{ label: 'Archive selected', target: 'archived' },
] as const;

export class PaperSelection extends Component {
	private selected = new Map<Resource['file'], string>();
	private visible: readonly Resource[] = [];
	private checkboxes = new Map<Resource['file'], HTMLInputElement>();
	private count!: HTMLElement;
	private selectAll!: HTMLButtonElement;
	private clearButton!: HTMLButtonElement;
	private assignButton?: HTMLButtonElement;
	private statusButtons = new Map<ResourceStatus, HTMLButtonElement>();
	private busy = false;
	private closed = false;

	constructor(private toolbar: HTMLElement, private resources: ResourceService, private focusResults: () => void, private assign?: (papers: Resource[]) => void) { super(); }

	onload(): void {
		this.toolbar.setAttribute('role', 'group');
		this.toolbar.setAttribute('aria-label', 'Bulk paper actions');
		this.count = this.toolbar.createSpan({ cls: 'research-inbox-muted', attr: { role: 'status' } });
		this.selectAll = this.button('Select shown', () => {
			for (const paper of this.visible) this.selected.set(paper.file, paper.arxivId);
			this.refresh();
		});
		this.clearButton = this.button('Clear selection', () => { this.selected.clear(); this.refresh(); });
		for (const { label, target } of actions) {
			this.statusButtons.set(target, this.button(label, () => { void this.changeStatus(target); }));
		}
		const assign = this.assign;
		if (assign) this.assignButton = this.button('Add selected to projects', () => assign(this.selectedPapers()));
		this.refresh();
	}

	onunload(): void {
		this.closed = true;
		this.checkboxes.clear();
		this.toolbar.empty();
	}

	clear(): void { this.selected.clear(); }

	setVisible(papers: readonly Resource[]): void {
		this.visible = papers;
		this.checkboxes.clear();
		const visibleIds = new Map(papers.map((paper) => [paper.file, paper.arxivId]));
		for (const [file, id] of this.selected) {
			if (visibleIds.get(file) !== id) this.selected.delete(file);
		}
		this.refresh();
	}

	addCheckbox(parent: HTMLElement, row: Component, paper: Resource, focusKey: string): HTMLInputElement {
		const checkbox = parent.createEl('input', {
			cls: 'research-inbox-select-paper',
			attr: { type: 'checkbox', 'aria-label': `Select paper: ${paper.title}`, 'data-research-focus': focusKey },
		});
		checkbox.checked = this.selected.has(paper.file);
		checkbox.disabled = this.busy;
		this.checkboxes.set(paper.file, checkbox);
		row.registerDomEvent(checkbox, 'change', () => {
			if (checkbox.checked) this.selected.set(paper.file, paper.arxivId);
			else this.selected.delete(paper.file);
			this.refresh();
		});
		return checkbox;
	}

	private selectedPapers(): Resource[] {
		return this.visible.filter((paper) => this.selected.get(paper.file) === paper.arxivId);
	}

	private refresh(): void {
		const papers = this.selectedPapers();
		this.count.setText(this.busy ? 'Updating selected papers…' : `${papers.length} selected`);
		this.toolbar.hidden = !this.visible.length;
		this.selectAll.disabled = this.busy || papers.length === this.visible.length;
		this.clearButton.disabled = this.busy || !papers.length;
		if (this.assignButton) this.assignButton.disabled = this.busy || !papers.length;
		for (const [target, button] of this.statusButtons) {
			button.disabled = this.busy || !papers.length || !papers.every((paper) => canTransition(paper.status, target));
		}
		for (const [file, checkbox] of this.checkboxes) {
			checkbox.checked = this.selected.has(file);
			checkbox.disabled = this.busy;
		}
	}

	private async changeStatus(target: ResourceStatus): Promise<void> {
		const papers = this.selectedPapers();
		if (this.busy || !papers.length || !papers.every((paper) => canTransition(paper.status, target))) return;
		const document = this.toolbar.ownerDocument;
		const active = document.activeElement;
		this.busy = true;
		this.refresh();
		const result = await updatePapers(papers, (paper) => this.resources.setStatus(paper, target));
		if (this.closed) return;
		for (const paper of result.updated) this.selected.delete(paper.file);
		this.busy = false;
		this.refresh();
		if (document.activeElement === active || document.activeElement === document.body) {
			if (!this.clearButton.disabled) this.clearButton.focus();
			else if (!this.selectAll.disabled) this.selectAll.focus();
			else this.focusResults();
		}
		new Notice(result.failed.length
			? `${result.updated.length} updated, ${result.failed.length} failed. ${result.firstError ?? ''}`
			: `Updated reading status for ${result.updated.length} ${result.updated.length === 1 ? 'paper' : 'papers'}.`);
	}

	private button(label: string, action: () => void): HTMLButtonElement {
		const button = this.toolbar.createEl('button', { text: label, attr: { type: 'button' } });
		this.registerDomEvent(button, 'click', action);
		return button;
	}
}

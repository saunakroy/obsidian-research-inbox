import type { App } from 'obsidian';
import type { Project } from '../models/Project';
import type { Resource } from '../models/Resource';
import { assignmentVersion, resolveNoteLink, stringList } from './projects';

export function applyProjectAssignments(app: App, data: Record<string, unknown>, expected: Resource, selected: Project[], known: Project[], additive = false): void {
	if (!additive && assignmentVersion(data) !== (expected.projectVersion ?? assignmentVersion({ projects: [] }))) {
		throw new Error('Project assignments changed elsewhere. Close and reopen the form before saving.');
	}
	for (const field of ['projects', 'project_ids']) {
		if (data[field] != null && (!Array.isArray(data[field]) || (data[field] as unknown[]).some((value) => typeof value !== 'string'))) {
			throw new Error('Project properties must be lists of text. Check them in the note before saving.');
		}
	}
	if (additive) {
		const ids = new Set(stringList(data.project_ids));
		const links = new Set(stringList(data.projects));
		for (const project of selected) {
			ids.add(project.id);
			if (![...links].some((link) => resolveNoteLink(app, link, expected.file.path) === project.file)) {
				links.add(app.fileManager.generateMarkdownLink(project.file, expected.file.path));
			}
		}
		data.project_ids = [...ids];
		data.projects = [...links];
		return;
	}
	const knownIds = new Set(known.map((project) => project.id));
	const unknownIds = stringList(data.project_ids).filter((id) => !knownIds.has(id));
	const unknownLinks = stringList(data.projects).filter((link) => {
		const file = resolveNoteLink(app, link, expected.file.path);
		return !known.some((project) => project.file === file);
	});
	data.project_ids = [...new Set([...selected.map((project) => project.id), ...unknownIds])];
	data.projects = [...new Set([...selected.map((project) => app.fileManager.generateMarkdownLink(project.file, expected.file.path)), ...unknownLinks])];
}

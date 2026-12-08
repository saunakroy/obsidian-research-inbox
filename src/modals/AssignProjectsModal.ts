import { App, ButtonComponent, Modal, Notice, Setting, ToggleComponent } from 'obsidian';
import { updatePapers } from '../utils/resourceBatch';
import type { Resource } from '../models/Resource';
import type { ProjectService } from '../services/ProjectService';
import type { ResourceService } from '../services/ResourceService';

export class AssignProjectsModal extends Modal {
	private closed = false;
	private busy = false;
	private selected = new Set<string>();
	private controls: Array<ButtonComponent | ToggleComponent> = [];

	constructor(app: App, private papers: Resource[], private projects: ProjectService, private resources: ResourceService, private onClosed: () => void, private additive = false) { super(app); }

	onOpen(): void {
		this.titleEl.setText(this.additive ? 'Add to projects' : 'Assign projects');
		const summary = this.contentEl.createEl('p', { text: this.additive ? `${this.papers.length} selected` : this.papers[0]?.title });
		this.contentEl.createEl('p', { text: this.additive ? 'Choose projects to add. Existing assignments are kept.' : 'Choose one or more projects. References to missing projects are preserved in the note.' });
		if (!this.projects.ready) { this.contentEl.createEl('p', { text: 'Projects are still loading. Reopen this form in a moment.' }); return; }
		const projects = this.projects.list();
		if (!projects.length) this.contentEl.createEl('p', { text: 'Create a project in the projects section first.' });
		for (const project of projects) {
			const paper = this.papers[0];
			if (!this.additive && paper && this.projects.matches(paper, project.id)) this.selected.add(project.id);
			new Setting(this.contentEl).setName(project.title).setDesc(`${project.status === 'archived' ? 'Archived · ' : ''}${project.file.path}`)
				.addToggle((toggle) => {
					toggle.toggleEl.setAttribute('aria-label', `${project.title} (${project.file.path})`);
					this.controls.push(toggle);
					toggle.setValue(this.selected.has(project.id)).onChange((value) => {
						if (value) this.selected.add(project.id); else this.selected.delete(project.id);
					});
				});
		}
		const status = this.contentEl.createEl('p', { attr: { role: 'status' } });
		new Setting(this.contentEl)
			.addButton((button) => { this.controls.push(button); button.setButtonText('Cancel').onClick(() => this.close()); })
			.addButton((button) => {
				this.controls.push(button);
				button.setButtonText(this.additive ? 'Add to projects' : 'Save assignments').setCta().onClick(async () => {
					if (this.busy) return;
					if (this.additive && !this.selected.size) { status.setText('Choose at least one project.'); return; }
					this.busy = true;
					for (const control of this.controls) control.setDisabled(true);
					try {
						const ids = [...this.selected];
						const result = await updatePapers(this.papers, (paper) => this.resources.assignProjects(paper, ids, this.projects, this.additive));
						if (this.closed) return;
						if (result.failed.length) {
							this.papers = result.failed;
							if (this.additive) summary.setText(`${this.papers.length} waiting to retry`);
							status.setText(this.additive ? `${result.updated.length} updated, ${result.failed.length} failed. ${result.firstError ?? ''} Saving again retries the failed papers.` : result.firstError ?? 'Could not save assignments.');
						} else {
							new Notice(this.additive ? `Project assignments saved for ${result.updated.length} ${result.updated.length === 1 ? 'paper' : 'papers'}.` : 'Project assignments saved.');
							this.close();
						}
					} catch (error) {
						if (!this.closed) status.setText(error instanceof Error ? error.message : 'Could not save assignments.');
					} finally {
						if (!this.closed) { this.busy = false; for (const control of this.controls) control.setDisabled(false); }
					}
				});
			});
	}

	onClose(): void { this.closed = true; this.controls = []; this.contentEl.empty(); this.onClosed(); }
}

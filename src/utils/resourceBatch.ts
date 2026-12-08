import type { Resource } from '../models/Resource';

export async function updatePapers(papers: readonly Resource[], update: (paper: Resource) => Promise<Resource>): Promise<{
	updated: Resource[];
	failed: Resource[];
	firstError?: string;
}> {
	const updated: Resource[] = [];
	const failed: Resource[] = [];
	let firstError: string | undefined;
	for (const paper of papers) {
		try {
			updated.push(await update(paper));
		} catch (error) {
			failed.push(paper);
			firstError ??= error instanceof Error ? error.message : 'Could not update the note.';
		}
	}
	return { updated, failed, firstError };
}

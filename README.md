# Research Inbox

Save arXiv papers, organize them around your projects, and decide what to read next—all inside Obsidian. Your papers, projects, and reading reviews stay in your vault as ordinary Markdown notes.

**Preview · v0.1.0 · Desktop Obsidian 1.14.5+**

Research Inbox is available to build and install manually. It has not yet been published or listed in Obsidian’s community plugin directory.

![Inbox tab showing captured papers, Queue and Assign projects actions, relevance sorting, and the Research inbox sidebar](docs/images/inbox_tab.png)

*Inbox: review newly captured papers, queue or archive them, and see project relevance. The sidebar keeps pending papers and your next reads close at hand.*

## What you can do

| Section | Use it to… |
| --- | --- |
| **Inbox** | Review newly saved papers, add them to your reading queue, assign projects, or archive them. |
| **Reading queue** | Track what you plan to read, what you’re reading, and what you’ve finished. Record usefulness, takeaways, and open questions. |
| **Projects** | Group papers around a research goal, write research questions, and link existing notes. A paper can belong to several projects. |
| **Library** | Find saved papers by title, author, or arXiv ID; filter by project and reading status, including archived papers. |

The ribbon’s inbox icon opens a compact sidebar for quick capture and your next reads. **Research Inbox: Open workspace** opens the full interface from the command palette (`Cmd+P` on macOS, `Ctrl+P` on Windows/Linux).

## Install the preview

For now, installation requires building from source with **Git, Node.js 20+, npm, and the `zip` command**.

```sh
git clone https://github.com/saunakroy/obsidian-research-inbox.git
cd obsidian-research-inbox
npm ci
npm run package
```

1. Extract `dist/0.1.0/research-inbox-0.1.0.zip`.
2. Copy the extracted `research-inbox` folder into your vault’s `.obsidian/plugins/` folder.
3. Check that `main.js`, `manifest.json`, and `styles.css` are directly inside `.obsidian/plugins/research-inbox/`.
4. Open **Settings → Community plugins** in Obsidian, allow community plugins if prompted, and enable **Research Inbox**.
5. Run **Research Inbox: Open workspace** from the command palette.

To update, disable Research Inbox, replace those three files, and enable it again. Keep your `data.json` settings file and research notes. See the [installation and release guide](docs/RELEASE.md) for more detail.

## Start with one paper

### 1. Add a resource

Select **Add resource** and paste an arXiv link or identifier, such as `2305.18290`. Abstract, PDF, and HTML links are accepted.

![Add resource dialog with an arXiv identifier field and options to fetch metadata or save without it](docs/images/add_resource.png)

### 2. Review the metadata and save

Select **Fetch metadata** to preview the title, authors, publication date, and abstract. Edit the title or add a capture note, then choose **Save to inbox** to create the Markdown note.

![Fetched paper metadata with editable title, authors, publication date, abstract, and optional capture note](docs/images/fetch_metadata.png)

No connection? Choose **Save without metadata**, review the draft, then select **Save to inbox**. This is also available if a metadata lookup fails. Capturing the same paper again offers to open its existing note instead of creating a duplicate or overwriting it.

### 3. Work through your reading queue

Select **Queue** on an Inbox paper, then open **Reading queue**. Filter and sort your list, choose **Start reading**, and select a paper’s title to open its Markdown note.

![Reading queue tab showing queued papers, status and sort controls, and Start reading, Mark read, and Defer actions](docs/images/reading_queue_tab.png)

Choose **Mark read** to record usefulness, takeaways, and open questions. Revisit finished papers under **Show → Completed** and use **Edit review** to update feedback. **Defer** returns a paper to the Inbox; **Archive** keeps its note while removing it from active lists. Restore it through **Inbox → Show → Archived**.

### 4. Organize your research into projects

In **Projects**, choose **Create project** and add a description and research questions. Each project brings its questions, linked notes, and assigned papers together, with filters for its own reading queue.

![Projects tab showing a research project, its description and research questions, and searchable project resources](docs/images/projects_tab.png)

### 5. Connect papers to projects

Select **Assign projects** on a paper, choose one or more projects, and select **Save assignments**. Suggested projects remain suggestions until you assign them yourself.

![Assign projects dialog with a project toggle and Save assignments button](docs/images/assign_projects.png)

### 6. Find papers in your Library

Open **Library** to browse your whole collection, including completed and archived papers. Search by title, author, or arXiv ID, and combine project, type, and status filters to narrow the results.

![Library tab showing resource search, project, type and status filters, sorting, and saved papers](docs/images/library_tab.png)

## Work with multiple papers

In Inbox, Reading queue, Library, or a project’s resource list, check the papers you want to update. **Select shown** selects the papers currently displayed. Changing filters or sort clears the selection.

Use the bulk controls to queue, archive, or return papers to the Inbox when the action applies to every selected paper. **Add selected to projects** adds the chosen projects to each paper and keeps existing assignments. Open **Mark read** on a paper to record its individual review.

## Find what matters next

Choose **Sort → Relevance** to prioritize papers using your active projects, research questions, explicit assignments, and usefulness feedback on similar papers. Expand **Why this may be relevant** to see the evidence behind a suggestion.

Suggestions use local word matching, not AI or semantic understanding. They do not assign papers to projects automatically. When there is no matching context, relevance sorting falls back to oldest first. Papers you’re already reading stay first in the active queue.

## Your notes and privacy

- Papers are saved under `Research Inbox/Resources`; projects under `Research Inbox/Projects`. Change the folders in **Settings → Research Inbox**. Folder changes apply to new notes and do not move existing ones.
- Reading status, project assignments, and reviews are stored in note properties. Your Markdown body is preserved. Reviews entered through the form appear in properties, rather than replacing your written Takeaways or Open Questions sections.
- Only **Fetch metadata** contacts arXiv, sending the paper identifier. Vault content and capture notes are not sent. There are no AI calls, API keys, analytics, or automatic PDF downloads.
- Disabling or uninstalling the plugin leaves your Markdown research notes readable in the vault.

## Support and development

This preview captures **arXiv papers only** and is **desktop only**. Native testing has focused on macOS. Windows/Linux, third-party themes, and full screen-reader behavior still need verification; see the [QA record](docs/QA.md) for tested behavior and remaining gaps.

Report a problem or suggest an improvement in [GitHub Issues](https://github.com/saunakroy/obsidian-research-inbox/issues). Include your Obsidian version, operating system, and steps to reproduce the issue.

For development, run `npm run dev` to rebuild on changes or `npm run check` for the production build, lint, and tests. See the [final acceptance checklist](docs/FINAL_CHECKS.md) and [release guide](docs/RELEASE.md) for native testing and packaging.

Licensed under [Zero-Clause BSD](LICENSE). The original Obsidian sample-plugin license notice is retained.

## What’s next

- **First release:** finish compatibility, accessibility, and offline/slow-network checks; publish an installable release and submit it to the community directory.
- **Potential additions:** capture GitHub repositories and technical articles, improve research connections, and explore optional semantic search.

These are possible next steps, not features included in this preview. The core workflow will remain usable without AI services or paid accounts.

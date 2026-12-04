# Release preparation

The current `0.1.0` package is for local/manual testing. It has not been published or submitted to the Obsidian directory. See [QA results](QA.md) for verified behavior and outstanding checks.

Use the [final acceptance checklist](FINAL_CHECKS.md) to review completed native checks and remaining coverage before release. Current-installer restart/reload, live metadata success/failure, and accessible form names have native evidence; controlled offline/slow transport, spoken screen-reader checks, Windows/Linux, and third-party themes remain unverified.

## Build a local package

Use Node.js 20+ with npm and a `zip` command (available by default on macOS and the CI Ubuntu runner).

```sh
npm ci
npm run package
```

`package` runs the production build, lint, and all tests before creating `dist/0.1.0/`:

- `main.js`, `manifest.json`, `styles.css`: the three individual plugin assets.
- `research-inbox-0.1.0.zip`: a manual-install archive containing exactly those three files inside the plugin folder.
- `SHA256SUMS.txt`: hashes for the assets and archive.

The packaging script checks version agreement, manifest essentials, JavaScript syntax, and absence of bundled source maps. It checks an exact version tag when run on a GitHub tag. It uses a fresh staging directory and an explicit file allowlist. Source code, `AGENTS.md`, vault notes, `data.json`, tests, and dependencies are never included in the archive. Generated packages are ignored by Git.

Check the package on macOS/Linux:

```sh
unzip -l dist/0.1.0/research-inbox-0.1.0.zip
(cd dist/0.1.0 && shasum -a 256 -c SHA256SUMS.txt)
```

## Install manually

1. Extract the ZIP. Copy its `research-inbox` folder into `<Vault>/.obsidian/plugins/`.
2. Confirm that `main.js`, `manifest.json`, and `styles.css` sit directly inside that folder, not inside an extra nested directory.
3. In Obsidian, open **Settings → Community plugins**, allow your trusted local plugin, and enable **Research Inbox**.
4. Run **Research Inbox: Open workspace** from the command palette.
5. For updates, disable the plugin, replace only those three files, then enable it again. Preserve `data.json` and your resource/project Markdown notes.

Disabling or uninstalling the plugin leaves the research notes in the vault. Its interface and ranking become unavailable, but ordinary Markdown remains readable.

## Isolated smoke-test vault

After packaging:

```sh
npm run qa:vault
```

This prints a newly created temporary directory. Open it using **Manage vaults → Open folder as vault**. It contains only the packaged plugin and minimal vault configuration, with no copied development-vault notes, secrets, or settings. Obsidian may ask you to trust the local build and enable it. The temporary vault is not a backup and is not a place for real research. Follow [QA.md](QA.md).

For repeatable larger-library checks, generate a separate fixture vault:

```sh
npm run qa:vault -- --fixtures
```

It contains 60 clearly labeled synthetic resources, two projects, and a `QA checklist.md` with expected counts and manual checks. Library starts with 50 cards; **Show more** reveals all 60. Each project has 30 resources and each status has 12. Filtering **QA Alpha → Read → Title** should produce six results: 004, 014, 024, 034, 044, and 054. The identifiers are synthetic test inputs, not metadata about real papers; do not fetch or cite them.

For a host-only comparison with identical notes and no community plugin installed:

```sh
npm run qa:vault -- --baseline --fixtures
```

Each invocation creates a new temporary folder; it never writes fixtures into an existing vault. Baseline mode needs no built package. Generating fixtures does not execute or pass their checklist. Record actual outcomes in [QA.md](QA.md).

Plugin-vault creation verifies the packaged assets against their SHA-256 checksums and the current root build files before creating the temporary directory. Rebuild and package after source changes; a rebuilt but un-packaged bundle is rejected even when its version is unchanged. These integrity checks detect stale or altered local assets; they are not publisher signatures.

## Before community submission

1. **Plugin ID and installation.** The release candidate uses `research-inbox`. The public directory (11,043 entries) and open legacy submission search contained no matching ID/name on 2026-12-01; this does not reserve the ID or expose unpublished directory submissions. Confirm final availability in the community submission form. For an old development installation, use the migration steps below. Never change the ID after public release.
2. Review the completed current-installer check for the **Force Reload blank-window observation** in [QA.md](QA.md). App/installer 1.15.1 passed full restart and three reloads in both plugin and no-plugin vaults on 2026-12-01. The earlier symptom did not recur; its original cause was not established.
3. The first release deliberately targets desktop Obsidian 1.14.5+ (`isDesktopOnly: true`), as selected by the maintainer. macOS 1.14.5 has earlier workflow evidence; migrated installation and current-installer checks passed on 1.15.1. Windows/Linux remain unverified. Mobile and older Obsidian versions are excluded from this first release, not certified through API mocks. Review the remaining coverage listed in the final checklist before publishing.
4. Review the [developer policies](https://docs.obsidian.md/community-directory/developer-policies) and [submission requirements](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins). Confirm name/ID availability in the current directory.
5. Update version fields together in `package.json`, `manifest.json`, and `versions.json`. Run `npm run package` and `node scripts/package-release.mjs --community`. Both must pass with the release ID and supported-version mapping.
6. Review and commit the intended source changes. Keep `AGENTS.md` changes and generated build artifacts out of that commit. No commit, tag, or push is performed by the packaging commands.
7. When authorized to release, create an exact version tag (such as `0.1.0`, without `v`). The tag workflow runs build/lint/tests and the community-ID guard before creating a **draft** GitHub release with the individual assets. Publishing that draft is a separate action.
8. Follow Obsidian's current [submission process](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin). Submission and acceptance have not happened for this project.

The local package and CI job can be used while native verification remains open. The tag release job refuses a noncompliant ID. CI runs checks on Node 20, 22, and 24; local results do not establish remote CI success.

## Migrate the development installation

Only migrate before the first public release. Fully quit Obsidian (including Hot Reload) first.

1. Back up the old plugin's `data.json`, `.obsidian/community-plugins.json`, `.obsidian/hotkeys.json` if present, and `.obsidian/workspace.json`.
2. Rename `.obsidian/plugins/obsidian-research-inbox` to `.obsidian/plugins/research-inbox`. Keep the repository, settings, and other local files in that folder. Do not leave two enabled copies.
3. Use manifest ID `research-inbox` with the matching built assets. Update the old enabled-plugin list entry to `research-inbox`.
4. Migrate existing hotkey keys beginning with `obsidian-research-inbox:` to `research-inbox:`; stop rather than overwrite if both keys already exist. Migrate the ribbon visibility key in workspace settings the same way.
5. Keep view types `research-inbox-workspace` and `research-inbox-sidebar`, saved view state, resource/project IDs, and Markdown paths unchanged.
6. Reopen the vault. Confirm one ribbon entry, working commands/hotkeys, saved Library filters, and the existing resource/project notes. Test full restart and three Force Reloads in the isolated QA vault before claiming migration acceptance.

If the filesystem migration fails, restore the backed-up configuration and old folder/assets while Obsidian remains closed. Do not restore only one side of the ID/folder change.

## Privacy and permission review

Source review found one external request path: explicitly selecting **Fetch metadata** sends a normalized arXiv identifier to `https://export.arxiv.org/api/query` via Obsidian `requestUrl`. Offline capture, projects, workflow, Library search, and relevance use local data. No API keys, paid accounts, analytics, PDF downloads, AI calls, remote code execution, Node/Electron access, or direct filesystem adapters are used by the runtime plugin.

Resource creation uses `Vault.create`; updates use `FileManager.processFrontMatter` with identity/conflict checks. Metadata is serialized with Obsidian's YAML serializer. External titles and abstracts are displayed as text, and escaped when inserted into Markdown. Native links are validated against existing notes. Recommendation processing reads recognized resource notes and extracts their Abstract sections; linked note bodies and personal annotations are not analyzed. UI/service listeners and in-memory state are registered for lifecycle cleanup.

Development scripts use Node/filesystem/ZIP tools locally to build artifacts and temporary QA vaults; they are not part of the runtime bundle. This source review is not an independent security audit.

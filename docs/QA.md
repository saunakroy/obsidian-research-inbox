# Release QA record

## Release review and accessibility follow-up — 2026-12-03

The accessible-name changes passed production build, ESLint, all **85 tests**, and community packaging after implementation on 2026-12-01. The final package checksums were reverified on 2026-12-03; its ZIP contains only the three plugin assets. No runtime changes were made after that successful build/test pass.

Native checks on Obsidian 1.15.1 confirmed accessible names for capture identifier/title/note fields (2026-12-01), then project fields/status, review usefulness/takeaways/questions, project-assignment checkboxes, and resource/project folder settings (2026-12-03). The project form tab order reached every field, Status, Cancel, and Save; Shift-Tab/Return cancelled without saving. The review form likewise reached both text areas and Cancel using Tab/Return. Assignment labels include project paths to distinguish identical titles. These checks inspect the accessibility tree and keyboard behavior; spoken VoiceOver announcements remain unverified.

A fresh native lookup for `2303.08774` returned GPT-4 Technical Report, authors, publication date, and abstract on 2026-12-03. Escape cancelled the preview without saving a development-vault resource. The earlier HTTP 403 therefore remains failure-handling evidence, not a persistent service-failure finding or a diagnosed root cause.

Both temporary QA windows were closed, leaving the development workspace visible. The maintainer's choice to keep system settings unchanged was respected. Remaining coverage: controlled offline/slow transport, full screen-reader testing, Windows/Linux, and third-party themes. The release is prepared for maintainer review with those limitations; it is not published or submitted. No commit, push, tag, publication, or submission was performed.

## Current-installer native pass — 2026-12-01

Verified **Obsidian app 1.15.1 and installer 1.15.1** in native General settings on macOS after the maintainer opened the updated app. Tested the migrated development installation and the two isolated fixture vaults listed below. The fixture's three plugin assets matched the development release candidate byte-for-byte before testing.

| Check | Observed result |
| --- | --- |
| Migrated installation | One Research Inbox installation alongside Hot Reload; saved workspace/sidebar restored with Attention Is All You Need assigned to Test project. Resource/project folder settings retained. Enabled-plugin configuration contains `research-inbox`, without the old ID; no custom hotkeys existed to migrate |
| Pagination | 60 resources, 50 initial resource-title buttons, then 60 and no Show more control |
| Combined filters | QA Alpha + Paper + Read + Title returned 004, 014, 024, 034, 044, 054; screenshot confirmed selected controls, count, and visible cards |
| Section preservation | Inbox retained its own Pending/Newest first controls; returning to Library restored all four filters |
| Plugin reloads | Three consecutive native View → Force Reload operations rendered Library with all filters and six results retained; screenshot checked after each. One ribbon entry and seven distinct plugin commands remained |
| No-plugin baseline | Three consecutive Force Reload operations rendered QA checklist.md without the earlier blank-window symptom |
| Full process restart | Quit through the native menu and confirmed Obsidian disappeared from the running-app inventory. Relaunch restored the baseline checklist and the plugin Library with the six filtered results; both checked visually |
| Live network failure | A real lookup for `1706.03762` returned HTTP 403. Inline guidance offered retry or saving without metadata; interface remained usable |
| Keyboard capture/fallback | Command palette opened capture and focused its identifier field. Tab/Return submitted invalid input and exposed validation, then submitted the real lookup. After its HTTP error, Tab/Return reached offline preview; title and capture note were entered, and an explicit Save created one note. Escape dismissed a subsequent capture form |
| Saved fallback note | Disk inspection confirmed title, capture annotation, canonical source, `status: inbox`, and `metadata_status: unavailable`. Only the disposable plugin fixture gained this note (61 resources); the development vault still has its original two research notes |

The current-installer reload/restart gate passed in this run. This is finite test evidence, not proof of the earlier symptom's root cause. Native folder-picker control initially ignored text input; reconnecting Computer Use and focusing the field by coordinates recovered it. No plugin workaround was added for that tooling behavior.

The maintainer requested keeping system settings unchanged, so Wi-Fi and VoiceOver were not toggled. Live HTTP-failure handling is now exercised, but controlled offline/slow transport and spoken screen-reader announcements remain unverified. Keyboard checks and accessibility-tree inspection are not a complete screen-reader audit. Windows/Linux and third-party-theme coverage also remain unverified.

Accessibility inspection found missing explicit accessible names on form inputs. Added labels to capture, project, review, assignment, and folder-setting controls. Build/package and native label verification are recorded in the 2026-12-03 follow-up above. No commit, push, tag, publication, or submission was performed.

## Release candidate preparation — 2026-12-01

This section records the preparation state before the completed native passes above; its pending items are historical.

The maintainer selected desktop Obsidian 1.14.5+ for the first release. The manifest now uses `research-inbox`, `minAppVersion: 1.14.5`, and `isDesktopOnly: true`; `versions.json` agrees. Mobile and older Obsidian versions are excluded from this first release. Previous macOS 1.14.5 evidence remains applicable to the tested workflow, but is not evidence of Windows/Linux testing or a successful migrated launch.

The public directory contained 11,043 entries with no matching `research-inbox` ID or exact Research Inbox name; the open legacy GitHub submission search also returned no matches. Checked 2026-12-01. These checks cannot reserve an ID or inspect unpublished submissions; confirm availability in the current [community submission form](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin).

Production build, ESLint (zero errors/warnings), all **85 tests** (77 host-mocked plugin tests, eight release-tool tests), and `package-release.mjs --community` passed on Node 20.17.0. Added packaging regressions for the three-file archive/checksums, forbidden IDs/unknown options, and inconsistent minimum-version mappings. An arXiv transport rejection now gives connection/retry/offline-save guidance, including when the transport rejects with a non-Error value. Existing HTTP-status, timeout, cooldown, and unload coverage still passes. These are mocked transport checks, not live offline integration evidence.

A one-time installation migration was prepared with original-file hash checks, backups, preservation checks for research Markdown and `data.json`, and rollback on failure. Disposable-vault exercises verified both the successful migration and rollback after an injected configuration-write failure, including hotkey mapping and preservation of saved view types/filters. The maintainer confirmed Obsidian was fully quit before the development migration. The checkout was renamed to `.obsidian/plugins/research-inbox`; enabled-plugin and ribbon entries were updated. No custom hotkey entry needed changing. Byte checks confirmed `data.json` and both existing research Markdown notes were preserved. Original files/configuration are backed up at `/private/tmp/research-inbox-release-obrlat91/migration-backup-dx3r69xu`. Native launch acceptance remains pending. Fresh fixture vaults: `/var/folders/1y/47qkcw095wj51rtwfggr02hw0000gn/T/research-inbox-qa-o2vGOC` (plugin) and `/var/folders/1y/47qkcw095wj51rtwfggr02hw0000gn/T/research-inbox-qa-zQr9VQ` (no-plugin baseline).

**Native retry:** Computer Use connected after the chat moved to the actual development-vault directory. Native General settings showed app 1.15.1 with installer 1.6.7. Downloaded `Obsidian-1.15.1.dmg` through the official Obsidian download page, quit Obsidian through its menu, and replaced the older application in Applications through Finder. Finder reported the replacement as version 1.15.1 (550.3 MB). Subsequent launch/control attempts timed out, including a native Finder Open attempt; no usable updated Obsidian window or in-app installer-version confirmation was obtained. Manual launch is needed before continuing QA. No research notes were edited during this retry.

**Native gates remain open:** Recheck the updated installer version, migrated launch and hotkeys, full restart/three reloads, live failed/slow network requests, and keyboard/screen-reader behavior. The earlier blank-window observation remains unresolved. No commit, push, tag, publication, or submission was performed.

## Native follow-up — 2026-10-27

Computer Use became available after the earlier connection failure below. Tested on macOS with Obsidian **1.14.5**, installer **1.6.7**, default dark theme. Settings reports a major installer update available; this is not a current-installer certification. Build: development `0.1.0`, `bd5e4ff` plus the uncommitted test/tooling/documentation changes described below. No runtime code was changed during this pass.

Created two disposable fixture vaults: `research-inbox-qa-79eByK` with the packaged plugin and `research-inbox-qa-TNP3Ty` with no community plugin installed. Each started with 60 synthetic resources and two projects. All content edits were confined to these temporary fixtures; the original development-vault research notes were not edited. Both QA windows were closed afterward, leaving the development workspace visible.

| Check | Observed result |
| --- | --- |
| Pagination | Library reported 60 results, 50 initial resource buttons, then 60 and no Show more button after expansion |
| Unique search | `2401.90001` returned fixture 001; clearing restored 60 results. Corrected the generated checklist: `QA fixture 001` also matches identifiers 90010–90019 and is not a single-result query |
| Combined filters | QA Alpha + Paper + Read + Title returned 004, 014, 024, 034, 044, 054 in order; screenshot matched the controls/count and visible cards |
| Section state | Inbox retained its own Pending/Newest first controls; returning to Library retained all four Library selections |
| Full process restart | Quit through the native app menu and verified process exit. Relaunch restored the unique search in one run and the combined Library filters/six results in another; rendered screenshots confirmed restoration. The baseline Markdown checklist also rendered after restart |
| Review conflict | Opened fixture 004 review, edited its takeaway externally, then saved the stale form. Inline conflict blocked the write; reopening loaded the external text. A fresh save added an open question and retained the external takeaway |
| Project conflict | Opened QA Alpha edit form, changed its description externally, then saved stale text. Inline conflict blocked the write; project view and file retained the external description |
| Native project rename | Renamed QA Alpha.md to QA Alpha renamed.md and chose “Just once” to update links. Title remained QA Alpha, stable ID remained unchanged, all 30 memberships and updated native links remained |
| Reading lifecycle | Fixture 006: Queue → Start reading → Mark read with takeaway → Archive. Native UI and disk showed the expected status/review; archive retained the note |
| Content preservation | Compared SHA-256 hashes of all 62 Markdown bodies before/after edits and rename: unchanged. All 60 resource custom properties remained; reviewed files retained external edits and new review fields |
| Keyboard smoke check | Native type dropdown worked with Down/Return; Escape dismissed conflicted forms; queue/start/archive rerenders focused the resource-title button. Full keyboard-only and screen-reader audits remain pending |

**Reload observation reproduced in both vaults.** Force Reload left the plugin window blank. In the no-plugin baseline, an initial reload produced an incomplete accessibility tree with a rendered screenshot; a second reload produced a blank gray screenshot as well. Its Developer Console showed only the Obsidian startup message, with no visible error. Resizing via the native window zoom action restored baseline contents and refreshed stale rendering in the plugin window. This is a recovery observation, not a fix. Native accessibility state and screenshots intermittently diverged, including an incomplete baseline accessibility tree after restart despite a rendered note.

The baseline reproduction establishes that Research Inbox is not required for this symptom. It does **not** establish whether the cause is the old installer, Obsidian, graphics/rendering, or the computer-control environment. The three-consecutive-reloads acceptance gate is not passed. Repeat the paired comparison on a current installer before release; no speculative plugin workaround was added.

Remaining native gates: current-installer reload reliability, live failed/slow network transport, full keyboard/screen-reader audit, and supported-version/device coverage. Earlier theme/narrow-pane smoke evidence remains below. No commit, push, tag, or publication was performed.

## Latest verification — 2026-10-27

Build and ESLint passed with zero errors/warnings; all 82 tests passed (77 plugin tests and five release-tool tests). Ten new navigation/state regressions cover serialized rapid opens, independent sidebar opens, deferred-view reveal, the 1.5.0 API fallback branch, failed opens/retries, unload during creation/reveal, JSON state restoration, independent section filters, and malformed saved state. These tests use a minimal host boundary without DOM rendering; they do not prove behavior in an installed Obsidian version.

The QA-vault generator now rejects stale builds with unchanged version numbers and modified packaged assets before creating a vault. Temporary-filesystem tests verify asset allowlisting, fixture creation, baseline mode without a package/plugin, and unknown-option rejection. The local package was regenerated; no runtime dependency or research-note schema changed.

Native testing could not start: the computer-control tool returned `Sky Computer Use native pipe startup failed` on both the initial attempt and a retry after resetting the connection. No new full-restart, renderer, network, accessibility, or device/version result is claimed. The prior blank-window observation remains unresolved. Follow [FINAL_CHECKS.md](FINAL_CHECKS.md) to complete those checks. The development plugin ID remains unchanged pending coordinated installation migration; [Obsidian's manifest rules](https://docs.obsidian.md/Reference/Manifest), rechecked on 2026-10-27, still disallow `obsidian` in plugin IDs.

No commit, push, tag, or publication was performed during this verification pass. Agent instructions and screenshots remain ignored.

## Earlier native session — 2026-10-24

Date: 2026-10-24. Build: development `0.1.0` (uncommitted Milestones 5–7). Native environment: macOS, Obsidian 1.14.4, installer 1.6.7, default theme, no community plugins other than Research Inbox in the temporary test vault. No changes were made to the development vault's research notes.

## Automated checks

- Production TypeScript/esbuild build and ESLint.
- 67 host-mocked tests: capture normalization, duplicate detection, write safety, workflow/review conflicts, projects/assignments, Library selection, ranking/explanations, asynchronous cache updates, and unload behavior.
- New transport cases: HTTP 429/503/404/500, offline rejection, unsupported XML, simultaneous requests, 3.1-second request cooldown, 20-second timeout retaining the underlying connection lock, and disabling during a lookup.
- Release asset syntax/version checks, ZIP allowlist, and SHA-256 validation.

Tests use an in-memory vault, controlled requests, and controlled timers. They do not impersonate real network failures, exercise Obsidian's actual XML parser, or prove live UI behavior.

## Native checks performed

A fresh temporary vault was created from the three packaged assets and opened in Obsidian. The local plugin was trusted and enabled through Obsidian's native UI.

| Check | Observed result |
| --- | --- |
| First launch | Workspace opened with empty Inbox and Projects; one ribbon entry |
| Invalid capture URL | `https://example.com/paper` rejected inline; no resource created |
| Offline capture | Preview required explicit Save; title and capture annotation saved |
| Project creation | Title, description, and question saved through native form |
| Relevance | Unassigned test paper displayed suggested project and actual shared question terms |
| Assignment | Saving converted suggested to assigned; native links and stable IDs written |
| Reading lifecycle | Queue → Start reading → Mark read; completed resource remained in Library |
| Review persistence | Useful rating, open question, and subsequently edited takeaway saved in native YAML; original capture annotation preserved |
| Vault reopen | Closing/reopening restored the Library section, project association, status, and review |
| Disable/enable | Ribbon and workspace commands returned without observed duplicates; Library data remained intact |
| Force Reload retry | Reload worked with the plugin disabled and, after confirming saved enablement, with it enabled; Library rendered and retained its resource |
| Duplicate after reopen | Versioned PDF URL recognized existing resource, with no overwrite or fetch required |
| Live arXiv lookup | `2303.08774` returned GPT-4 Technical Report metadata; cancelling preview left only the original resource note |
| Default dark/light themes | Library controls and content visually checked in both; screenshots retained locally |
| Narrow workspace/sidebar | Navigation, filters, and action rows wrapped in the split layout; screenshots captured |
| Keyboard input | Command palette, form typing, and select controls exercised; full accessibility audit remains pending |

The offline paper title in screenshots is a deliberate QA label, not fetched metadata.

## Open observation: Force Reload

One **View → Force Reload** attempt left the QA window blank. Immediately before that, screenshots sometimes lagged behind accessibility-tree state. Developer Console showed only Obsidian's startup message, with no visible plugin error. Closing the QA window and reopening that same vault restored the workspace and saved data. The cause is not established; do not attribute it to either the plugin or the test tooling without reproduction.

Follow-up comparison succeeded with the plugin disabled. An initial enable/reload sequence showed “Plugin no longer active”; the vault's saved enabled-plugin list was empty at that point. After enabling again and confirming the saved list contained the plugin, Force Reload restored a visibly rendered Library with its resource and assignment. The original blank window did not recur in that retry, but its cause remains unconfirmed. Repeat on an up-to-date Obsidian installer and inspect Console/startup diagnostics if it recurs. A full process restart was not performed because another development vault was open.

## Remaining release checks

- [ ] Complete a full process quit/relaunch and repeat reload on a current installer; investigate further if the blank-window observation recurs.
- [x] Verify plugin disable/enable in native Obsidian without observed duplicate commands or views.
- [ ] Test the minimum supported Obsidian version (1.5.0), mobile, Windows/Linux, and third-party themes as appropriate.
- [ ] Exercise a live failed/slow network request in Obsidian; automated request mocks cover failures but are not transport integration evidence.
- [x] Exercise 50+ result pagination with the synthetic fixture vault (see evidence and rendering limitation below).
- [x] Recheck saved Library filters, project renames, and external-edit conflicts in native Obsidian (2026-10-27 follow-up above).
- [ ] Complete keyboard-only navigation and screen-reader checks.
- [ ] Resolve the pre-release plugin-ID migration described in [RELEASE.md](RELEASE.md).

## Repeatable larger-library QA

`npm run qa:vault -- --fixtures` now creates an isolated vault with 60 synthetic resources, two projects, and a manual checklist. `--baseline --fixtures` creates the same notes without installing any community plugin. Neither mode copies development-vault notes or changes an existing vault. These fixtures are development tooling, not runtime sample data.

On macOS Obsidian 1.14.4 (installer 1.6.7), the native accessibility tree reported 60 Library results with 50 initial resource buttons, then 60 buttons and no Show more control after expanding. Selecting QA Alpha reported 30 results. However, subsequent screenshots retained the earlier 60-result view while the accessibility tree showed 30; further status-filter interactions did not reliably update. Treat pagination and project counts as observed accessibility-state evidence, not complete visual or persistence verification. Combined filters, section switching, and reopen restoration remain pending. No new reload comparison outcome is claimed for this session.

The baseline generator was checked on disk: exactly 60 resources, two projects, 12 resources per status, 30 per project, and the expected six Alpha/read fixtures. Its enabled-plugin list is empty and no plugin folder is installed. It has not yet been used for a native reload comparison. Unknown command-line options are rejected.

At that stage, `npm run package` passed production build, lint with zero errors/warnings, and all 67 tests. The Node-only request-test harness received a file-scoped exception for its intentional `globalThis` mock; runtime lint protection remains enabled. Script syntax, whitespace checks, and package checksums passed. Those changes were subsequently committed as `bd5e4ff`; the latest verification pass above remains uncommitted.

### UI polish verification

The visual pass adds a compact workspace header, lighter navigation, responsive filter grid, status badges, resource action footers, project cards/overview, and illustrated empty states using native icons and theme colors. The sidebar no longer nests resource cards inside section cards. Project paths are displayed only to distinguish duplicate titles.

Production build and all 67 tests passed again. ESLint returned zero errors and four existing `no-global-this` warnings in the Node request-test harness. No new dependencies or resource-storage changes were introduced. The package was regenerated with the updated interface.

Native checks covered populated Inbox/Library, empty Reading queue, project cards/detail, sidebar, search with no matches and clearing it, light/dark rendering, narrow-pane wrapping, and visible keyboard focus when tabbing between sections. This is a visual smoke check, not a complete accessibility or third-party-theme audit.

The earlier blank-window/stale-render observation recurred while reloading the development vault. Closing/reopening recovered rendering and showed the rebuilt interface. The underlying cause is still open; the visual changes do not resolve that release-QA item.

Native screenshots of the dark/light Library and narrow sidebar are retained locally in `docs/screenshots/`. That directory is ignored by Git and is not included in the repository or release package.

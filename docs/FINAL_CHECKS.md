# Final acceptance checklist

The core MVP is implemented. This checklist covers the remaining release gates; it is not a claim that they passed. Record the app **and installer** versions, OS, build commit plus uncommitted changes, and actual outcome for each run. See [QA.md](QA.md) for existing evidence.

The 2026-12-01 native pass on app **1.15.1 / installer 1.15.1** passed migration, pagination, combined filters, section/full-restart restoration, and three consecutive reloads in each of the plugin and no-plugin vaults. The earlier blank-window symptom did not recur. Native HTTP-error fallback passed, and a successful live metadata lookup was reverified on 2026-12-03. Earlier project rename, conflict protection, and reading-workflow preservation evidence remains in [QA.md](QA.md).

## Current status — 2026-12-03

- [x] Current-installer restart and three-reload comparison, including visual checks.
- [x] Migrated installation, retained settings/views/notes, and single command/ribbon registrations.
- [x] Live arXiv success, HTTP failure guidance, and explicit offline fallback save.
- [x] Keyboard capture, modal cancellation, project/review tab order, and accessible form names.
- [x] Production build, clean ESLint, 85 tests, three-asset community package, and matching checksums.
- [ ] Controlled offline/slow transport and spoken screen-reader checks. The maintainer chose to keep Wi-Fi and VoiceOver settings unchanged; these checks were not performed.
- [ ] Windows/Linux and third-party-theme coverage. Mobile and versions below 1.14.5 are outside the first-release scope.
- [ ] Maintainer review and explicit authorization for commit/push/release/submission.

The procedures below are retained for repeatable testing. Completed checks do not imply the unverified coverage passed.

## 1. Isolate the reload observation

1. Use a current installer from [Obsidian's official download page](https://obsidian.md/download). An in-app update can leave the installer older than the app version. Record both from Settings → General.
2. From the repository, run `npm run package`, then `npm run qa:vault -- --fixtures`. Open the printed folder as a vault and enable the locally built Research Inbox plugin. Never fetch metadata for the synthetic fixture identifiers.
3. Open Library. Expect 60 results, 50 cards initially, and all 60 after **Show more**. Select **QA Alpha**, **Read**, and **Title**. Expect six cards in order: 004, 014, 024, 034, 044, 054. Switch to Inbox and back; filters should remain.
4. Keep the Research workspace tab open. After Obsidian has saved the layout, fully quit the app, relaunch, and reopen that vault. Expect the Library section, filters, and six cards to return. This tests vault restoration; closing the workspace tab intentionally removes it from the saved layout.
5. Use **View → Force Reload** three times. Check that the workspace renders, filters remain, and commands/ribbon entries are not duplicated. Record failures and Console errors; do not count a stale accessibility tree as a visual pass.
6. Run `npm run qa:vault -- --baseline --fixtures`. Open this second vault, which has no community plugins installed. Open `QA checklist.md`, then repeat full quit/relaunch and Force Reload. Compare the results before attributing a failure to Research Inbox.

If either window goes blank, record what happened. Native window resizing, closing/reopening the vault, and a full quit/relaunch have recovered rendering in observed runs; these are workarounds, not fixes. A failure in both vaults points toward the host/environment but does not identify the root cause. A failure only with Research Inbox needs further plugin diagnosis. Do not mark the issue resolved based solely on unit tests.

## 2. Finish interaction checks in the fixture vault

| Check | Expected result |
| --- | --- |
| Clear filters, search `2401.90001`, then clear search | One result, then all 60 |
| Rename `Research Inbox/Projects/QA Alpha.md` using Obsidian | Its stable ID and 30 resource memberships remain; title stays based on its title property |
| Queue/archive/review a fixture | Expected status change; its body annotation and `custom_property` remain |
| Open a project/review form, edit the same properties externally, then save the stale form | Conflict notice; external changes preserved |
| Failed metadata fetch for a real arXiv ID | Actionable error, no saved note until explicit offline Save; interface stays usable |
| Tab/Shift-Tab, Enter/Space, native select keys | Visible focus, reachable controls, usable modal cancellation, focus retained after a row changes |
| Screen reader, light/dark themes, narrow panes | Controls have useful names, result counts are announced, text/actions remain readable |

For the stale-form check, use an external editor on the disposable fixture note while the Obsidian form is open. For network checks, use a controlled offline/slow connection; request mocks already cover status errors and timeout logic, but do not prove live transport behavior.

## 3. Compatibility and public release

- [x] Set the first-release scope to desktop Obsidian 1.14.5+ with `isDesktopOnly: true`, as selected by the maintainer on 2026-12-01. Mobile and older Obsidian versions are excluded; Windows/Linux smoke checks remain unverified.
- [x] Select compliant ID `research-inbox`; public directory and open legacy submission search found no collision on 2026-12-01. Final availability must be confirmed in the community submission form.
- [x] Verify the migrated installation natively: one enabled installation, settings/ribbon retained, saved view restored. No custom hotkeys existed to migrate. See [migration steps](RELEASE.md#migrate-the-development-installation).
- [x] Run `npm run package` and `node scripts/package-release.mjs --community`; verify the archive contains only the three plugin assets. Package validation does not close native gates.
- [ ] Review the final diff and QA results with the user. **Commit, push, tag, publish, and submit only with explicit authorization.** Keep `AGENTS.md`, screenshots, generated assets, and vault data out of source control.

No device-specific or community-directory acceptance is implied by a successful local package.

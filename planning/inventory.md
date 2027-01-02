# CONT-06 · Workspace and research inventory

[Continuity](continuity.md) · [Recovery](recovery.md) · [Visual evidence](../governance/visual-evidence.md)

**Read-only survey, January 2, 2027.** The accepted product baseline was [251fb95](https://github.com/DallasUrbanists/dallas1947/commit/251fb95381fde5763e35900849540476e688342a). The review tooling below also covers the [CONT-05 proposal](https://github.com/DallasUrbanists/dallas1947/pull/7). This survey carries no disposal authorization. Keep file lists, original locations, internal references, uncommitted paths and operator details with the private custodian.

## Storage and preservation priorities

| Area | Observation | Before migration |
| --- | --- | --- |
| Git history | Three local Git stores, two shallow, shared across 27 checkouts. The scan predates the inventory checkout. | Verify actual GitHub reachability by commit, including detached heads. Local remotes and local clones are insufficient backup evidence. |
| Unpublished work | Four checkouts had 47 modified tracked files and 27 untracked files. Twelve local branch tips could not be confirmed on GitHub by exact SHA. | Preserve changes, including untracked files and the detached research checkout. Compare content after squash merges. Recover original history independently. |
| Builds | 25,142 files under ignored dist directories used 12.11 GB. Matching file hashes account for 8.10 GB beyond one copy within this category. | Reproduce the intended build and verify the last passing preview. Protect the 207 files with no second loose copy found. |
| Research and review outputs | Of 6,378 ignored report files, 3,894 had no loose match. Standalone source bundles, ledgers, GIS exports and private review pages also exist. | Distinguish evidence and feedback from reproducible output. Inspect provenance, permissions, dependencies and current users before classification. |
| Scratch | A separate scratch tree contained 4,362 files, including large standalone previews. | Identify active listeners, consumers and reference inputs. Preserve unresolved items. |
| External records | The private research catalog, connected document storage, operator ledgers, correspondence and browser-local data have different coverage. | Check current authoritative registers, source rights, exports, independent copies and restoration owners. A title or file-size match cannot establish identity. |

The pre-inventory workspace contained 92,869 files totaling 41.74 decimal GB in logical lengths. Of this, 8.09 GB belonged to Git internals. Non-Git matches were grouped by length and then SHA-256 for repeated lengths. There were 3,202 repeated-content groups totaling 20.49 GB beyond one loose copy per group. This includes necessary working copies. There were 7,736 non-Git files with no second loose match. A file may still exist inside a package, Git object, private archive or uninspected device. Totals overlap where a file plays multiple roles. Logical lengths cannot predict freed disk space.

## Source inventory

| Data | Repository entry points | Boundary |
| --- | --- | --- |
| Streets and historical observations | `atlas/street-register.json`, `atlas/street-priorities.json`, street-specific history, query and model JSON, `atlas/drafts` | The baseline contained 386 priority rows with 92 completed passes. Job progress is independent of evidence, approval, gameplay and release. |
| Photos and buildings | `atlas/photo-register.json`, `atlas/photographs.json`, `atlas/buildings.json`, `atlas/building-stories.json`, `docs/photogrammetry-*.md` | The baseline register had 108 entries. Preserve claims and outcomes separately from private originals, provider restrictions, ledger state and source packages. |
| Transit and scene | `atlas/services.json`, `transport`, `model`, `src` | Distinguish evidence, editorial choices, transformations, playable content and compiled exports. |
| Planning and operation | [Records](records/README.md), [handoffs](handoffs/README.md), [run provenance](../governance/run-history.md) and [scheduled jobs](../governance/automations.md) | Reconcile GitHub reviews, reference labels and unpublished operator records independently. Do not infer lease ownership from branch names. |

**Research gap.** The historical catalog snapshot contained 359 relative targets. None resolved from the local snapshot root. A separate connected Drive folder contained 357 items, mainly HTML and PDF files. Matching names did not establish recovery of the catalog targets. Treat these as leads for private reconciliation. The available project pages and file-reference search did not establish completeness of the Library. Keep the unresolved work on hold. No loss has been established.

## Existing capture, comparison and review tools

| Purpose | Inspect first | Reuse constraint |
| --- | --- | --- |
| Scene and transit cameras | `src/camera.ts`, `src/ride-camera.ts`, `src/render.ts` | Fix viewpoint, quality, time and seed before comparing revisions. Preserve gameplay behavior. |
| Photographic matching | `atlas/comparisons/cameras.json`, `atlas/photo-build.mjs`, `tests/photographs.cjs` | The camera file had 26 view entries. Check its render hash, date, preset, retained and previous views. A saved view does not prove historical accuracy. |
| Game frame capture | `model/heroes.json`, `tools/hero-capture.mjs` | Reuse camera and frame export logic. Keep promotional frames separate from deterministic PR evidence. |
| Map and Atlas | `tools/street-map-sources.cjs`, `atlas/main-comparison.js`, `tests/street-maps-browser.cjs`, `tests/street-progress-browser.cjs`, `tests/world-browser.cjs` | Distinguish source-tile generation, historical overlays and browser checks from candidate screenshots. |
| Browser and device preview | `tools/loading-preview.mjs`, `phone-preview.cjs`, `tests/sites.cjs`, `tests/website-browser.cjs` | Reuse viewport and smoke-test setup, preserving loopback and device restrictions. |
| Private studies | `tools/photographs-review.mjs`, `people/preview.mjs` and separate local camera and reconstruction experiments | Keep restricted input and embedded previews outside CI and public review packages. A local capture tool depends on another checkout. Identify and preserve both. |
| Audit receipts and PR evidence | `atlas/record-review.mjs`, `atlas/coverage-review.json`, `tools/visual-evidence.mjs`, [review gate](../governance/review.md) | Reuse existing receipts and visual metadata. The Markdown builder cannot capture or authenticate pixels. An independent general-purpose annotation service was not verified. |

## Repeat the audit before retirement

1. Record date, root boundaries and accepted SHA. Enumerate nested Git directories and pointers without following links. Compare `git worktree list --porcelain` to the filesystem. Count common Git directories once. Check shallow history, locks, stashes, detached heads and changes with optional Git locks disabled.
2. Compare heads to current, verified GitHub refs. Flag unknown commits. Record staged, modified, untracked and ignored paths privately. Check active sessions, scheduled queues, browser state, local servers, open PRs and responsible humans. An idle process is insufficient evidence of abandonment.
3. Separate raw evidence, rights records, generated representations and caches. Compare file lengths and hash local duplicate candidates without hydrating cloud placeholders. Keep unreadable, changing and unmatched files on hold. Recheck references across archives and storage providers. Do not execute recovered code.
4. Record for each proposed retirement the custodian, active consumers, authoritative replacement, checksum or equivalent verification, independent restore, applicable license and explicit approval. Missing information blocks that item. Recheck immediately before action.
5. CONT-07 can start with a stable preview per product and revision-bound capture manifests. Require proof of successful replacement and retention of the last good preview. CONT-08 owns approved retirement. CONT-09 tests recovery independently.

The survey remains preliminary pending verification of private archive coverage, outstanding research edits and current human, browser and service dependencies. No files or worktrees have been designated safe to remove.

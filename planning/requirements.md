# Requirements register

[Planning index](README.md) · [Record guide](records/README.md) · [Release gates](closed-beta.md)

Accepted describes the agreed outcome. Verification is separate and requires evidence. Linked gate thresholds belong in the release scorecard. Some requirements extend beyond Closed Beta.

<!-- planning:begin -->

| Requirement | Scope | Owner | State | Outcome | Acceptance test | Decisions |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-DATA-001 | Knowledge | Project owner | accepted | Keep publishable knowledge in Git and preserve restricted originals privately. | Build from a clean clone without the private archive. Recreate the optional spatial database and compare exported records. | DEC-001 |
| REQ-DATA-002 | Knowledge | Project owner | accepted | Separate claims, canon decisions, work state, implementation and tests. | Contradict a 605 Elm paint choice in a fixture. Flag the decision for review without changing canon or inferring historical accuracy from tests. | DEC-002 |
| REQ-DATA-003 | Knowledge | Project owner | accepted | Preserve identity, provenance and dated relationships through migration. | Resolve both Palace sites, shared IN-070, a repeated model part and a held site after reimport. | DEC-001, DEC-002, DEC-007 |
| REQ-ZONE-001 | Procedural canon | Project owner | accepted | Provide deterministic citywide defaults with overlapping, editable zones and individual exceptions. | Regenerate a residential block and transit corridor twice. Check stable unrelated features, explicit overrides and reported priority conflicts. | DEC-003, DEC-002 |
| REQ-MAP-001 | Street inventory | Project owner | accepted | Research every street within the historical city and record personal owner acceptance. | Reconcile candidate streets and gaps against period sources. Inspect owner decisions for every accepted street. | DEC-011, DEC-002 |
| REQ-MAP-002 | Street inventory | Project owner | accepted | Assess alignment and names independently for March 2, 1947. | Report separate coverage ratios, raw denominators and exclusions using approved definitions. Check each linked gate. | DEC-011, DEC-002 |
| REQ-DT-001 | Downtown | Project owner | accepted | Adopt a Downtown polygon for development planning only. | Record the approved version, purpose and inclusion rule separately from historical geography. | DEC-011, DEC-002 |
| REQ-DT-002 | Downtown | Project owner | accepted | Track attempts, cataloged evidence and verified survivors against a dated building inventory. | A negative search counts only as an attempt. Check distinct populations and show unresolved survival cases. | DEC-011, DEC-002 |
| REQ-DT-003 | Downtown | Project owner | accepted | Provide an accepted reconstruction for every verified surviving 1947 structure. | Join survivors to accepted decisions by physical identity and list any unmatched buildings. | DEC-011, DEC-003 |
| REQ-GAME-001 | Game | Project owner | accepted | Run Game independently with its core mechanics established. | Check the play host and owner-defined gameplay scenarios on supported devices. | DEC-005, DEC-011 |
| REQ-GAME-002 | Game | Project owner | accepted | Preserve immersion with in-game knowledge and no contextual Atlas links. | Exercise map, places and transit without external navigation. Verify only the Game title and common header exceptions. | DEC-005 |
| REQ-GAME-003 | Game | Project owner | accepted | Match playable map and transit content to the same canon revision. | Compare street, route, service and stop identities, geometry and schedules for missing or divergent entries. | DEC-011, DEC-002 |
| REQ-GAME-004 | Game | Project owner | accepted | Make mapped streets accessible on foot and the city accessible by transit plus walking. | Check pedestrian movement against collision geometry, transfers and agreed access scenarios. | DEC-011 |
| REQ-GAME-005 | Game | Project owner | accepted | Make every service rideable. | Board, ride and alight on every applicable pattern and verify onward movement. | DEC-011 |
| REQ-GAME-006 | Game | Project owner | accepted | Place expected structures and provide credible citywide streetscapes. | Check placement and access, then compare representative scenes against approved visual examples. | DEC-003, DEC-011 |
| REQ-WEB-001 | Public sites | Project owner | accepted | Share a global header across Portal, Atlas and Workshop only. | Test navigation on all three sites. Game launches normally without location transfer and has no global header. | DEC-004, DEC-005 |
| REQ-PORTAL-001 | Portal | Project owner | accepted | Introduce all destinations on Dallas1947.com and publish project news. | Test destination links and the blog feed with relevant and unrelated posts. Obtain owner sign-off. | DEC-004, DEC-011 |
| REQ-ATLAS-001 | Atlas | Project owner | accepted | Keep every displayed assertion synchronized while allowing selective coverage. | Resolve every displayed claim against the published knowledge revision and obtain owner sign-off. | DEC-006, DEC-011 |
| REQ-ATLAS-002 | Atlas | Project owner | accepted | Use an encyclopedic voice and expose relevant evidence in ordinary reading. | Check claims, caveats, direct record links and transfer of technical audit features to Workshop before retiring the switch. | DEC-006 |
| REQ-WEB-002 | Roadmap | Project owner | accepted | Salvage useful inputs and retire the legacy page and hierarchy. | Verify migrated consumers, source references and equivalent outputs before decommissioning old paths. | DEC-007 |
| REQ-WS-001 | Workshop | Project owner | accepted | Provide the Workshop destination for owner review. | Exercise cross-site navigation and record the owner’s greenlight. | DEC-009, DEC-011 |
| REQ-WS-002 | Workshop | Project owner | accepted | Support reusable reviews, human and AI-assisted submissions, and training without requiring Git. | Reuse a viewer across two buildings, reopen a pinned comment on the right revision and complete a practice task without production writes. | DEC-009 |
| REQ-WS-003 | Workshop | Project owner | accepted | Provide entity history, attribution and visual PR comparisons. | Trace a direct edit, an inherited change and a research-only revision. Distinguish proposal, acceptance and release. | DEC-009, DEC-001 |
| REQ-PLAN-001 | Continuity | Project owner | accepted | Preserve project decisions and stable planning identities across changes in sequence. | Insert a prerequisite, move work and split it while resolving every old identifier and original label. | DEC-008 |
| REQ-PLAN-002 | Continuity | Project owner | accepted | Recover active work without the original computer or conversation history. | Use the clean-machine drill to identify the current plan, tested revision, open choices and next check. | DEC-008 |
| REQ-PLAN-003 | Continuity | Project owner | accepted | Limit preview accumulation without losing evidence or work. | Inventory original files and worktrees. Preserve the last passing preview after failure and test recovery before retirement. | DEC-008, DEC-009 |
| REQ-GOV-001 | Governance | Project owner | accepted | Align human and agent guidance and isolate untrusted content from release authority. | Reconcile scheduled jobs, verify current instructions and test that a candidate cannot weaken its own validation. | DEC-010 |
| REQ-GOV-002 | Governance | Project owner | accepted | Require independent Hexel approval for contributor PRs, an explicit exact-head Hexel sign-off for owner and scheduled PRs, and technical checks for everyone. | Test both paths, invalidate stale approvals and deny implicit sign-off from authorship or automation. Verify the main rules and their bypass scope. | DEC-010, DEC-013 |
| REQ-GOV-003 | Governance | Project owner | accepted | Embed representative revision-bound screenshots in visual PR descriptions with matched comparisons for existing content. | Test additions, edits, draft updates, freeze and nonvisual declarations. Missing or stale evidence permits drafts but prevents readiness and acceptance without an authorized documented exception. | DEC-012, DEC-009, DEC-010 |

<!-- planning:end -->

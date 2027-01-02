# Shared instructions

The [bootstrap](bootstrap.md) is the short common text for people and assistants. The [method index](methods.json) routes tasks to repository files. Detailed policy lives in the [plan](../planning/governance.md). A route identifies a method, never permission to perform it.

Change the shared source in a reviewed branch. Run `npm run guidance:sync` to regenerate AGENTS.md, CONTRIBUTING.md, .github/copilot-instructions.md and the CLAUDE.md import. Review the generated diff. Run `npm run recovery:check` and `npm run test:recovery`. Other tools can read the bootstrap directly. Recheck open work against the merged version. A provider may ignore instructions or impose additional restrictions. No generated file changes machine grants.

## Policy history

Use `git log -- governance AGENTS.md CLAUDE.md CONTRIBUTING.md .github/copilot-instructions.md planning/governance.md` for authors and exact revisions. Document material changes in the decision register and here.

- **CONT-03** introduces shared discovery, recovery and handoff instructions under DEC-008 and DEC-010. Retains the street and photo skill routes. This does not reconcile scheduled prompts (CONT-04) or enforce branch protections (CONT-05).
- **CONT-04** applies REQ-GOV-001 to [scheduled work](automations.md). Writers accumulate independent work, update rolling drafts until review and record [techniques and their downstream effects](run-history.md). [Job bindings](jobs.json) select methods and branches. Release authority and CONT-05 enforcement remain separate.
- **DEC-012 / REQ-GOV-003** adds [visual evidence](visual-evidence.md) to the same process. Research and draft updates can continue while screenshots are pending. Readiness requires current evidence or a documented authorized exception.
- **CONT-05 / DEC-013** adds [Hexel-only approval, visual checks and main protection](review.md). New heads and changed descriptions require a new human decision. The bootstrap transition and admin audit are separate from a passing test suite.

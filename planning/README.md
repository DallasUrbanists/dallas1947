# Dallas 1947 project plan

**Alpha · Project Continuity and Governance.** This is the consolidated planning baseline for contributors and maintainers. The goal is a playable, defensible representation of Dallas immediately before freeway construction. The primary historical date is March 2, 1947.

For a fresh session, [start here](../START-HERE.md) and read the [handoff procedure](handoffs/README.md). The plan records intended outcomes and their rationale. The [repository README](../README.md) and existing methods describe the implementation at their revisions. A planning change alone grants no permissions, changes no live behavior and certifies no release.

## Find a decision

[Structured requirements](requirements.md) · [Record format, lookup and change procedure](records/README.md)

| Question | Read |
|---|---|
| What is the next work item? How do I recover without chat history? | [Project Continuity and Governance](continuity.md) |
| What must pass before Closed Beta? | [15 Alpha exit gates and scoring proposals](closed-beta.md) |
| What belongs in each site? | [Portal, Game, Atlas and Workshop](products.md) |
| How do evidence, canon, models and procedural zones fit together? | [Knowledge and reconstruction](knowledge.md) |
| How will people review, edit, learn and receive credit? | [Workshop contribution and review](workshop.md) |
| Who can decide, merge or publish? How will agents follow the same rules? | [Contributor governance](governance.md) |

## Decisions and rationale

<!-- planning:begin -->

| ID | State | Earlier direction | Decision | Why |
| --- | --- | --- | --- | --- |
| DEC-001 | accepted | Hosted SQL as the master knowledge store | Git holds publishable knowledge and decisions so changes can be reviewed, replayed and built offline. PostgreSQL and PostGIS are optional working tools. | Support offline research, reviewable diffs and reconstruction of past revisions. |
| DEC-002 | accepted | Construction and testing on a historical claim | Separate evidence, canon, implementation, checks and work status. A checked model can depict an intentional exception. | A test proves implementation behavior, while a historical claim needs evidence. |
| DEC-003 | accepted | Individual research before modeling the whole city | Establish citywide and district defaults early. Preserve detailed Downtown research and refine individual sites throughout Beta. | Reach a convincing citywide baseline in Alpha without inventing evidence for every house. |
| DEC-004 | accepted | Project as a public site name | Use Portal for the introduction to the whole project. | Distinguish the entrance site from the whole Dallas 1947 undertaking. |
| DEC-005 | accepted | Contextual Game and Atlas navigation | Protect immersion. Share data while keeping the Game independent. Only its title screen may link to Atlas. Only the shared header may launch the Game from Atlas. | Keep players immersed and preserve the entry sequence. |
| DEC-006 | accepted | Atlas in a compulsory 1947 voice with a global audit switch | Allow a present-day encyclopedia. Keep evidence accessible to readers and move technical review to Workshop. | Give readers evidence in context and give technical reviewers purpose-built tools. |
| DEC-007 | accepted | Reuse the old Roadmap hierarchy | Salvage useful data, retire the presentation and start planning from current outcomes. | Recover valuable data without inheriting obsolete progress weights. |
| DEC-008 | accepted | Phase numbers, conversations and standalone copies as handoffs | Use stable work IDs, tracked decisions, remote checkpoints and replaceable previews. | Recover work without chats, keep references stable and limit duplicate builds. |
| DEC-009 | accepted | One custom application per review | Use shared Workshop tools with reusable tasks, revision-bound feedback and contributor credits. | Support volunteers without requiring a local developer toolchain. |
| DEC-010 | accepted | Different approval paths hidden in individual task prompts | Use shared contributor policy, technical validation for everyone, and independent review for contributors with a personal owner exception. | Preserve independent checks and the owner’s editorial authority. |
| DEC-011 | accepted | Implicit release readiness | Require all Closed Beta gates for the same candidate and keep unknowns open. | Make release readiness measurable without averaging away missing neighborhoods or unmet goals. |
| DEC-012 | accepted | Screenshots and interactive previews at the contributor's discretion | Require current visual evidence in PRs for visible changes. Allow drafts and research to continue while evidence is pending. | Review visible results directly in GitHub and preserve the comparison that informed acceptance. |
| DEC-013 | accepted | Owner exception without a revision-specific sign-off. A backup reviewer was contemplated. | Hexel is the sole approver for now. Require Hexel's explicit sign-off on the exact head for personal and scheduled PRs and independent Hexel approval for other contributors. | The owner and automation can share a GitHub identity. Authorship alone does not express human approval. |

<!-- planning:end -->

## How to interpret the plan

The editorial charter, product boundaries, owner decision rights and gate outcomes are direction for the project. Suggested schemas, samples, algorithms, infrastructure details, counting methods, retention periods and delivery sequence are implementation proposals. A pilot is not evidence of a deployed feature. Later accepted decisions should explicitly replace the affected text and preserve the reasoning in Git.

**Next work** — See the [continuity sequence](continuity.md) or run `npm run plan:check` for ready work. Continue the continuity initiative before further major product development.

**Owner choices still open** — Downtown polygon and modern inventory date, evidence qualification and confidence criteria, street scoring units, transit accessibility scenarios and walking limits, core mechanics checklist, visual quality exemplars and Version 1 criteria. Keep these open until reviewed. No current progress percentage is implied.

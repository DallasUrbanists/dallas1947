# Dallas 1947 project plan

**Alpha · Project Continuity and Governance · CONT-01.** This is the consolidated planning baseline for contributors and maintainers. The goal is a playable, defensible representation of Dallas immediately before freeway construction. The primary historical date is March 2, 1947.

Read this index first when resuming work. The plan records intended outcomes and their rationale. The [repository README](../README.md) and existing methods describe the implementation at their revisions. A planning change alone grants no permissions, changes no live behavior and certifies no release.

## Find a decision

| Question | Read |
|---|---|
| What is the next work item? How do I recover without chat history? | [Project Continuity and Governance](continuity.md) |
| What must pass before Closed Beta? | [15 Alpha exit gates and scoring proposals](closed-beta.md) |
| What belongs in each site? | [Portal, Game, Atlas and Workshop](products.md) |
| How do evidence, canon, models and procedural zones fit together? | [Knowledge and reconstruction](knowledge.md) |
| How will people review, edit, learn and receive credit? | [Workshop contribution and review](workshop.md) |
| Who can decide, merge or publish? How will agents follow the same rules? | [Contributor governance](governance.md) |

## Decisions that replace earlier proposals

| Earlier direction | Current decision and reason |
|---|---|
| Hosted SQL as the master knowledge store | Git holds publishable knowledge and decisions so changes can be reviewed, replayed and built offline. PostgreSQL and PostGIS are optional working tools. |
| Construction and testing on a historical claim | Separate evidence, canon, implementation, checks and work status. A checked model can depict an intentional exception. |
| Individual research before modeling the whole city | Establish citywide and district defaults early. Preserve detailed Downtown research and refine individual sites throughout Beta. |
| Project as a public site name | Use Portal for the introduction to the whole project. |
| Contextual Game and Atlas navigation | Protect immersion. Share data while keeping the Game independent. Only its title screen may link to Atlas. Only the shared header may launch the Game from Atlas. |
| Atlas in a compulsory 1947 voice with a global audit switch | Allow a present-day encyclopedia. Keep evidence accessible to readers and move technical review to Workshop. |
| Reuse the old Roadmap hierarchy | Salvage useful data, retire the presentation and start planning from current outcomes. |
| Phase numbers, conversations and standalone copies as handoffs | Use stable work IDs, tracked decisions, remote checkpoints and replaceable previews. |

## How to interpret the plan

The editorial charter, product boundaries, owner decision rights and gate outcomes are direction for the project. Suggested schemas, samples, algorithms, infrastructure details, counting methods, retention periods and delivery sequence are implementation proposals. A pilot is not evidence of a deployed feature. Later accepted decisions should explicitly replace the affected text and preserve the reasoning in Git.

**Next after CONT-01 acceptance** — CONT-02. Define structured records and demonstrate a work item moving or splitting without changing its identity. Continue the continuity initiative before further major product development.

**Owner choices still open** — Downtown polygon and modern inventory date, evidence qualification and confidence criteria, street scoring units, transit accessibility scenarios and walking limits, core mechanics checklist, visual quality exemplars and Version 1 criteria. Keep these open until reviewed. No current progress percentage is implied.

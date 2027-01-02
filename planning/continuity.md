# Project Continuity and Governance

[Planning index](README.md) · [Approval policy](governance.md) · [Alpha exit criteria](closed-beta.md)

**Goal.** A new contributor or assistant can recover the project from authorized remote sources without the previous machine or any chat history. The work below defines how to get there. The order below is a scheduling view. Use the stable work ID for references. Ready means planned with satisfied dependencies. See the [record guide](records/README.md).

<!-- planning:begin -->

### Project Continuity and Governance (INIT-CONT)

| Work ID | State | Depends on | Outcome and completion check |
| --- | --- | --- | --- |
| CONT-01 | done | — | Consolidate current decisions, plans and requirements. The repository index leads to the controlling product boundaries, evidence rules, Alpha gates, open questions and continuation plan. |
| CONT-02 | done | CONT-01 | Define persistent requirement, decision, initiative and work IDs with structured records. Validate them by inserting and splitting work without breaking references. |
| CONT-03 | done | CONT-02 | Establish the root recovery guide, assistant entry points and handoff process. A new session identifies the last tested checkpoint and next action. |
| CONT-04 | done | CONT-03 | Reconcile instructions and active automations, preserving in-flight work. Demonstrate safe checkpoints, rolling drafts, review freeze and visual evidence instructions for scheduled writers. |
| CONT-05 | active | CONT-04 | Enforce PR integrity checks and independent contributor review with the owner exception. Verify recovery of a pushed unfinished branch. Check the PR template, visible-change declaration, evidence freshness and reviewer exceptions. |
| CONT-06 | planned | CONT-05 | Inventory repositories, worktrees, original research, untracked material, temporary builds and backups. Identify the only copies and all active users before cleanup. Inventory screenshot, camera and review tools. |
| CONT-07 | planned | CONT-06 | Establish stable preview addresses, shared caches and retention rules. A failed update leaves the last good preview intact. Reuse captures, deduplicate assets and retain review evidence. |
| CONT-08 | planned | CONT-06, CONT-07 | Retire redundant artifacts only after review, appropriate authorization and restore checks. Account for reclaimed space and retained exceptions. |
| CONT-09 | planned | CONT-05, CONT-08 | Rehearse full recovery on a clean machine and resolve missing dependencies or undocumented assumptions. A new maintainer reproduces a preview and identifies the next test without the original device or chat history. |

<!-- planning:end -->

## Workspace inventory

The [CONT-06 inventory](inventory.md) maps source data, preview and review tools, unverified backups and the checks needed before any retirement. Detailed path-level evidence stays private.

## Recover from a new machine

[Start here](../START-HERE.md) for the first session, then use the [recovery runbook](recovery.md) to verify remote work, active branches and deployment state. The [shared guidance](../governance/README.md) routes people and agents to the same methods.

## Document homes and proposed extensions

Keep the approved public plan beside the code in the main repository. Put a short recovery link in README.md, AGENTS.md and the common assistant bootstrap. Render the same files in Workshop. A project board is a view for scheduling. Issues and PRs carry discussion and evidence. Promote every binding decision back into the versioned plan.

~~~text
START-HERE.md                    recovery steps, authority, links
governance/                      enduring standards and decision rights
planning/records/                requirements, decisions, gates, initiatives and work
planning/requirements.md         generated list of outcomes and acceptance tests
planning/closed-beta.md          release gates and scoring conventions
planning/recovery.md             prerequisites, backup inventory, restore drill
~~~

Keep restricted material in an organization-controlled private archive. Store credential references and recovery ownership there, never secret values in the plan. Preserve the private Library, volunteer data, nonredistributable media and service runbooks separately. Keep an independent versioned backup of Git refs, large-file objects if used, planning metadata and the private archive. A Git mirror alone misses issue discussions, reviews, automation settings and unpushed work. Test recovery periodically from a clean account and device.

## Durable identity and flexible order

Keep the 15 release gate IDs stable, using CB-K1 through CB-K7, CB-G1 through CB-G5, CB-P1, CB-A1 and CB-W1. Use separate permanent IDs for smaller requirements, decisions and work items. The order in a published plan is a view, not part of the key. A phase can move, split, run in parallel or be postponed. Keep a redirect from every historical label in its original initiative.

Example only. A phase called “3. Review models” contains WORK-MODEL-REVIEW. Discovering a prerequisite creates WORK-MODEL-IMPORT and a dependency from WORK-MODEL-REVIEW. Display order changes. Neither ID changes. If review later splits, retain the parent and link its successors. Mark withdrawn requirements superseded with a short decision record and replacement links. Reopen only affected tests and approvals.

Each requirement names its intended outcome, scope, owner, acceptance test and current status. A substantive change records who authorized it, why, which prior rule it replaces, and which work or approvals must be reevaluated. Cosmetic clarifications can use an ordinary Git diff. Reconcile references, duplicate IDs, dependency cycles, missing evidence and stale approvals in CI.

## End of a working turn

Follow the [handoff procedure](handoffs/README.md). Store one current checkpoint per work item and let Git preserve earlier versions. Use `npm run recover` for the local report. Confirm the remote separately.

## Prototype and delivery policy

1. Maintain one stable current preview per active work item or PR. Reuse the same preview location across turns. Keep the last passing preview until its replacement passes. Label it with the exact revision and show when it is behind the branch.
2. Build the smallest affected target. Use the existing game-only and Atlas-only targets when dependency checks permit. Full regression and integration checks still apply to release candidates. Never run the release staging command merely to show a draft.
3. Default to one shared repository and one worktree per concurrent line of work. Share immutable build assets by content hash and cache inputs by dependency plus tool version. Keep mutable outputs separate. A worktree still consumes space for checked-out assets and generated files.
4. Keep review comments and camera positions as small data files. Preserve original inputs, decisions, generator versions, seeds, reference assets, checksums and published release manifests. Archive a standalone build only for an explicit offline handoff, irreproducible milestone or required release rollback.
5. Suggested default — current plus one previous passing preview per active item. Expire ordinary PR previews seven days after closure. Pin needed evidence, retain public assets still referenced by release manifests and cap the disposable local cache. Show storage usage and proposed reclamation before changing existing files.
6. Before retiring older directories, check Git status, ignored and untracked assets, unpushed commits, worktree ownership, active jobs, review links and independent backups. Identical bytes alone never establish that a path is expendable. Verify restoration before removal.

## Recovery acceptance test

A maintainer with a clean machine and no chat history can identify the authoritative plan, explain the latest product boundaries, locate active work and its tested revision, reproduce a focused preview, name the next test and distinguish unpublished work from the live release. Repeat without access to the original computer. If the test depends on a local pathname or a private conversation, the recovery system is incomplete.

## Example of evolving requirements

The decision to preserve Game immersion supersedes older plans for contextual Atlas launches. Record the reason, link the replaced directive and update navigation checks. Keep the original revision available. Track a requirement through proposal, acceptance, implementation and verification, or record deferral, withdrawal or supersession. Keep stable IDs for requirements, decisions, initiatives, work items, defects and gates. A numbered display order can change at any time.

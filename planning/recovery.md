# Recovery runbook

[Start here](../START-HERE.md) · [Active plan](README.md) · [Handoff procedure](handoffs/README.md)

**Objective.** Resume the right work from authoritative sources without relying on one workstation, AI account or local directory. Recovery is inspection first. Never treat an older recorded next step as permission to run a job, contact a third party or publish.

## 1. Establish the baseline

On a new machine follow the [clone steps](../START-HERE.md). For an existing checkout start here. Do not reset, stash, switch or remove another contributor's work.

~~~sh
git status --short --branch
git worktree list
git remote
git branch -avv
git rev-parse HEAD
~~~

Confirm which remote points to DallasUrbanists/dallas1947. Inspect URLs locally without sharing credentials. A new clone normally calls it origin. Existing worktrees may call it upstream and use origin for a local mirror. Substitute the verified remote in every command. A sparse checkout may omit methods and test fixtures. Use a clean complete copy for a recovery drill.

~~~sh
git fetch origin
git ls-remote origin refs/heads/main
git rev-parse origin/main
git log -1 --oneline origin/main
git log --oneline origin/main..HEAD
git diff --stat origin/main...HEAD
~~~

The two main hashes should agree. If fetch is blocked, mark remote state unknown. A local branch ahead of main may contain the only copy of someone's work. Inspect competing worktrees and [open reviews](https://github.com/DallasUrbanists/dallas1947/pulls) before continuing. For a private draft, use its approved storage and owner. Do not publish it to solve an access problem.

## 2. Recover a work item

Read [the trusted guidance](../AGENTS.md), [method routes](../governance/methods.json), [current requirements](requirements.md) and the matching work record. For an external PR, read the trusted target first. Review its diff before executing proposed code in isolation. Confirm any scheduled job state with its operator. Git does not show all active sessions.

~~~sh
npm run recover
npm run recover -- CONT-03
npm run plan -- show CONT-03
npm run plan:check
npm run test:planning
npm run recovery:check
npm run test:recovery
~~~

Run from the root on Node 24. These commands have no install step. The report is a local view. Compare the recorded branch with the actual open PR, its head and the last tested SHA. A blank or missing checkpoint means unknown. A failed check remains a failure. Look for newer work on all relevant branches before using an old instruction. In a shallow clone, fetch the missing branch and history if authorized. If the check names a commit outside available history, rerun it on the candidate and record the new result.

For a specific revision pair use `git diff --stat TESTED_SHA HEAD` with the actual SHA. Inspect inputs including data, dependencies, generated files and policies. An unchanged tracked tree does not verify external data, ignored files or runtime versions. Refresh affected checks. A handoff-only change still requires validation of the handoff itself.

## 3. Distinguish acceptance from release

| Question | Evidence |
|---|---|
| Is work saved off machine? | Confirm branch SHA on the correct server, or verify the approved private backup. A local commit alone is insufficient. |
| Is the change accepted? | Inspect the merged PR and target branch. For a squash, compare the accepted content and PR record rather than assuming the original SHA is an ancestor. |
| What is live? | Check the deployment record, release manifest and actual served revision or bytes. A green planning check or merged README cannot establish game deployment. |
| What is next? | Compare current work state, blockers, review results and next expected observation. Resolve conflicts with the designated owner. |

For game work consult [build instructions](../README.md), [hosted delivery](../docs/loading-pages.md) and [release separation](../docs/atlas-release.md). In a clean full checkout use `npm run build` only when that scope is needed. Check dist/index.html and dist/atlas/index.html, then use the applicable focused tests. For local web preview use `npm run preview:web` after building and open http://127.0.0.1:19477/ locally. Stop the preview when done. No release staging or upload is part of this check. For planning work the generated Markdown tables and recovery report are the focused preview.

## 4. Backup inventory for the custodian

| Recover independently | Verify |
|---|---|
| Organization and account recovery | Named owner and backup custodian, access recovery and revocation paths held outside this repository |
| Git and collaboration | Independent mirror of relevant refs, large objects if used, PR and issue context, required approvals and release manifests |
| Private research | Library register, ledgers, authorized originals, annotations, unique drafts, source rights and recoverable file inventory |
| Automation and services | Schedules, task prompts, pause state, work claims, host mappings, provider settings and credential references in restricted storage |
| Unpublished work | Remote draft branches, unique ignored or untracked inputs and portable review exports. Browser-only drafts and saves need separate export. |

Record the last backup, restoration owner, retention and verification evidence privately. Keep credentials and private locations out of public logs. A successful clone cannot prove recovery of this inventory. Missing rights or accounts block only the affected operations. Do not restart dormant jobs on the strength of a backup.

## 5. Verification and escalation

A planning recovery succeeds when a fresh session can report the revision and applicable guidance, locate a work item and its last recorded checks, identify newer unverified changes, name the next action and expected result, and separate local, remote, accepted and released states. Preserve the prior branch if checks disagree. Record the precise missing input or authority and the smallest safe next action.

CONT-03 tests the repository path. The independent machine, account, private backup and focused product restore exercise remains [CONT-09](continuity.md).

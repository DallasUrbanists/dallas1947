# Dallas 1947 | Start here

New machine, new contributor or empty chat? Begin with the [accepted plan on main](https://github.com/DallasUrbanists/dallas1947/tree/main/planning). Read the [local planning index](planning/README.md) to see what this checkout proposes. The goal is a convincing, good-faith representation of everyday Dallas before freeway construction. The primary date is March 2, 1947.

## First five minutes

Use a trusted clone of [DallasUrbanists/dallas1947](https://github.com/DallasUrbanists/dallas1947). Inspect the checkout and its instructions before running code. Never run an unknown PR with access to secrets or private evidence. You can follow the links below from GitHub with no local installation.

~~~sh
git clone https://github.com/DallasUrbanists/dallas1947.git
cd dallas1947
git status --short --branch
git rev-parse HEAD
node --version
npm run recover
~~~

Use Git and Node.js 24 with npm. Recovery needs no package installation, database, private files or network after cloning. In an existing checkout, skip the clone and first inspect the [existing-work precautions](planning/recovery.md). The command reads this checkout, prints the revision, change state, active and ready work, and any recorded tests and next steps. It does not fetch, start jobs, modify files or certify the live site.

1. **Locate the work.** Read [continuity](planning/continuity.md), [open PRs](https://github.com/DallasUrbanists/dallas1947/pulls) and the relevant [handoff](planning/handoffs/README.md). Use a permanent ID, for example `npm run recover -- CONT-03`. A ready task is available for selection. It has no implied authorization or reservation.
2. **Check the decision.** Read [products](planning/products.md), [historical method and canon](planning/knowledge.md) and [release gates](planning/closed-beta.md). Preserve evidence even when the representation differs. Game and Atlas share knowledge and keep independent presentations. Legacy build descriptions can differ from these targets.
3. **Verify the checkpoint.** Follow [recovery and verification](planning/recovery.md). Confirm what was tested, what has changed since, and which work is still pending review. Read [contributor guidance](CONTRIBUTING.md) or [agent instructions](AGENTS.md) for the applicable method.
4. **Continue only the requested work.** Preserve pending edits. Check for simultaneous work before claiming a task. After a substantive turn, follow the [handoff procedure](planning/handoffs/README.md).

## Prompt for a fresh assistant

> Read START-HERE.md and the accepted guidance on main. Recover the requested work by stable ID. Compare local changes, remote branches, open reviews and the last recorded checks. Report what is accepted, what is pending, what you cannot verify, and the next concrete action and expected result. Do not start jobs, publish or clean up files as part of recovery.

For a tool without repository discovery, supply the [shared instructions](governance/bootstrap.md) and the relevant documents from the same trusted revision. A chat transcript is never required to continue.

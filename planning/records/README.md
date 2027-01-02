# Change the plan without losing history

[Planning index](../README.md) · [Requirements](../requirements.md) · [Continuity work](../continuity.md) · [Release gates](../closed-beta.md)

The JSON files in this directory own the records. Each file is an array of objects. Edit the matching object and update explanatory prose alongside it. The four Markdown tables are generated between planning markers. Leave the surrounding text in place. A branch proposes changes. The accepted plan lives on main.

## Read or update

Run at the repository root with Node 24. These commands need no package install, database or game build.

~~~sh
npm run plan:check
npm run plan -- show CONT-03
npm run plan -- show "INIT-CONT/Original phase 3"
npm run plan -- show CB-K2
npm run plan:sync
npm run plan:check -- origin/main
npm run test:planning
~~~

Use the actual target branch or base commit in place of origin/main. The optional base compares history as well as checking the current files. Review both JSON and Markdown diffs before submission. The check reports ready work in display order. A human still selects the next assignment. The show command also reports incoming references.

## Record contracts

The [validator](../../tools/planning.mjs) checks required fields, ID formats, allowed values, link types, graph constraints and evidence. Ordinary fields are nonempty, single-line strings. Link lists contain unique IDs. Readable names, ordering, GitHub issue numbers and PR numbers are never primary keys.

| File | Identity | Additional fields |
|---|---|---|
| [decisions.json](decisions.json) | DEC-001 | authority, previous, outcome, rationale and source Markdown filename relative to planning |
| [requirements.json](requirements.json) | REQ-GAME-002 | scope, owner, outcome, acceptance and decisions |
| [gates.json](gates.json) | CB-K2 | outcome, proposedEvidence and requirements. The outcome retains the binding target. |
| [initiatives.json](initiatives.json) | INIT-CONT | title, order of work IDs and aliases from historical labels to IDs |
| [work.json](work.json) | CONT-03, WORK-MODEL-IMPORT or BUG-0082 | outcome, acceptance, requirements and dependsOn. Every work ID belongs to exactly one initiative order. |

- Decisions have status proposed, accepted, superseded or withdrawn. An accepted decision is immutable. Replace it with a new decision and record the reason, authorizing party, prior rule and affected work or checks. Repoint active requirements.
- Requirements have status proposed, accepted, implemented, verified, deferred, superseded or withdrawn. Accepted, implemented and verified rows reference accepted decisions. A change to the outcome, scope or acceptance test of an accepted requirement needs a new decision link. For a new meaning, allocate a new ID.
- Gates are open or passed. Passing requires verified linked requirements and separate gate evidence. A gate does not pass simply because work items are done.
- Work has status planned, active, blocked, deferred, done, split or withdrawn. Ready is calculated for planned work with completed dependencies. Done needs evidence and completed dependencies. A split parent is satisfied only when all its successors are complete.
- Withdrawn, superseded and split records keep their IDs and require a reason. Superseded and split records link to successors of the same kind. Preserve retired rows, including their rationale. A withdrawn prerequisite needs explicit replanning.

## Insert, move or split

Allocate unused IDs in a branch after checking the target branch and open work. Keep the original CONT identifiers. Prefer a distinctive uppercase WORK slug for new tasks. For numbered IDs choose a free suffix, leaving gaps alone. Recheck the proposed merge for collisions and rename only unaccepted IDs. Never recycle an accepted identifier.

1. Insert a new work record and place its ID in the initiative's order. Add dependency links for real prerequisites. Merely reordering a list changes no dependencies.
2. Preserve earlier labels in aliases before publishing an order. For example, the key **INIT-CONT/Original phase 3** always resolves to CONT-03. Use a distinct edition label for subsequent published schedules. Aliases cannot be removed or retargeted.
3. To split an item, keep the original record and its position as a reference. Change its status to split, supply a reason and at least two successor IDs, and include those children in the order. Give each child the parent's direct prerequisites and any additional dependencies. Downstream work can still depend on the original ID.
4. Run the checks against the target branch and inspect the rendered list. The [fixture](../../tests/planning.mjs) exercises all three changes without altering the real sequence.

## Evidence and review

Use an existing public repository file or an HTTPS evidence link. A completed work item points to its deliverable or test. For a verified requirement or passed gate, link a review identifying the candidate, inputs, reviewer and results. Obtain required human sign-offs first. No private correspondence or credentials belong here.

With the record still unverified or open, run the following command for its definition fingerprint.

~~~sh
npm run plan -- fingerprint REQ-MAP-002
~~~

Set review to that value alongside evidence and the final status. Fingerprints cover the definition and recursively linked requirements and decisions. Reordering links alone does not invalidate them. If an input changes, reopen affected gates, move affected requirements back to their actual status and remove obsolete review and evidence fields. Git retains the old result. Review again before certification.

The fingerprint detects changed definitions. It cannot authenticate approval, evaluate an external URL, certify the software release or determine whether a historical assertion is true. Reviewers must check those facts and recheck material changes to the underlying candidate. The PR workflow checks records against the target parent and runs the fixtures. Protected review authority and enforcement of required checks belong to CONT-05.

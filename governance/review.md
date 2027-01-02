# Review a Dallas 1947 change

[DEC-013](../planning/governance.md) · [Visual evidence](visual-evidence.md) · [Template](../.github/pull_request_template.md) · [Target rules](main-rules.json)

## Contributor

1. Work on a branch and open a draft against main. Keep incomplete work recoverable with its branch, SHA, tests and next step. Do not force a protected branch or merge a scheduled job. Only the human owner decides whether to accept it.
2. Complete the template. Give the scope and work IDs, changed evidence and canon, affected sites, tests, exceptions and remaining uncertainty. Use the exact **current main** and **PR head** commits in the visual section. The [builder](../tools/visual-evidence.mjs) generates the revision line, inline images and optional latest comparison. Keep other prose in separate sections. For nonvisual work replace the table with one line beginning “No visible change — ” and a specific explanation. Rendered product paths, including renames, require screenshots or an explicit visual exception.
3. Resolve conflicts with main, refresh the screenshots and verify the PR description before declaring readiness. If work is already frozen, seek a new human disposition before changing it. See [rolling reviews](automations.md). A draft or missing approval should keep the review status red. Independent research can continue.
4. After an interruption, inspect the remote branch and open reviews first. From a trusted fresh clone fetch the remote, compare its SHA with the handoff and create a local tracking branch with `git switch --track origin/BRANCH` when absent. Inspect `git status --short --branch` and `git rev-parse HEAD`. Recover the missing step rather than rerunning a completed job. Never assume an unpublished local commit was backed up.

## Hexel's decision

The **Dallas 1947 owner review** Actions summary shows the current decision line. A trusted checkout can also print it read-only with `node tools/review-gate.mjs NUMBER` using an authenticated GitHub CLI. Confirm the repo, head, main, description, actual rendered images, affected content, rights and passing tests yourself. Then use the exact line printed for this PR. It has the form `D1947 SIGNOFF FULL_HEAD_SHA REVIEW_STAMP`.

| PR author | Where Hexel puts the line |
| --- | --- |
| Hexel, including a personal, assisted or scheduled submission | A new conversation comment on that PR |
| Any other account, including another admin or bot | First line of an **Approve** review on the current head |

Only GitHub user ID 24529106 is eligible. The stamp binds the repository, PR number, author, base, head, title and description. It is a public revision identifier, never a secret. Never copy a line from an old check, another PR or proposed content. A new commit or edited description needs a fresh decision. On an owner PR post `D1947 REVOKE` to withdraw sign-off. On other PRs dismiss the review or request changes. A later unrelated comment is not a decision. Confirm the refreshed status before merging.

For a deliberate visual exception, keep the exact revision line in the PR and add a second line to the decision beginning `VISUAL EXCEPTION `. Name the affected views and entities, reason, substitute evidence and remaining risk in at least 30 characters. An exception cannot replace the revision line, permission to disclose material, human sign-off or technical tests. A contributor's description cannot grant an exception.

A computer using the owner's account can look identical to the human to GitHub. Never let a scheduled writer sign, post a passing status, issue a waiver or invoke bypass. Separate credentials are necessary for identity-level isolation. Neither GitHub admin access nor authorship supplies the human decision. No backup is currently designated.

## What GitHub checks

- **Main integrity** applies to everyone. PR only, resolved conversations, no force pushes or deletion. **Independent review** requires one approval and dismisses stale approvals. Only Hexel has a PR-only bypass on this layer so the owner can merge personal work after explicit sign-off. For other authors the separate review status still requires an independent approval from Hexel. Never rely solely on the actor merging.
- **Mandatory checks** have no bypass. Require current main, the all-PR technical job and the separate owner and visual status. The [technical workflow](../.github/workflows/planning.yml) uses read-only permissions and tests the proposed merge. Keep domain checks and visual inspection in the review. Governance tests cannot establish game correctness.
- The [owner workflow](../.github/workflows/owner-review.yml) reads only trusted main code and GitHub metadata. It does not check out the candidate, download images or consume workflow artifacts. PR and comment changes trigger refresh. A [review notification](../.github/workflows/review-signal.yml) prompts another API read. For omitted events, use **Run workflow** on main with the PR number. Pending, failed and missing checks are not approvals.
- Status updates are asynchronous and scoped to a commit. Wait for fresh results after edits or dismissals. Avoid sharing a head across open PRs. Check refs again immediately before merging. Matching status names and an Actions publisher do not uniquely identify a workflow. Restrict write credentials, inspect proposed workflow changes and preserve trusted validation. The parser checks declared metadata and table structure. It cannot certify image bytes, access, coverage, intent or the person behind a token.

## Rollout and recovery

Use `node tools/audit-main.mjs` with admin read access to compare live rules to [the desired settings](main-rules.json). The audit reads settings only. Investigate any differences. Do not change unrelated rules, expose credentials or disable protections as a routine retry.

The initial PR adds the owner workflow to main. Until that workflow exists there, an authorized maintainer uses the inspected, fixed bootstrap copy of the gate with `node tools/review-gate.mjs NUMBER --publish` to report the independently read GitHub decision. Inspect the code first, use an isolated trusted checkout and never execute an arbitrary contributor version with admin credentials. No sign-off means failure. A status publisher cannot give approval. The initial review status allows a CLI publisher during this transition. Only use the bootstrap path for this installation.

After acceptance, verify a real Actions-generated review status for a current PR. Pin the review context to the GitHub Actions integration ID in the mandatory checks ruleset, preserve the other rules and rerun the audit. Verify a separate contributor PR, an owner PR and rejection of a changed head. Keep CONT-05 active until the live rollout is verified. The status and permission checks are additional to human review. If a gate fails unexpectedly, preserve the branch, compare the accepted policy and live metadata, and repair the affected step under owner oversight.

GitHub references include [repository rulesets](https://docs.github.com/en/rest/repos/rules), [available rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) and [workflow safety](https://docs.github.com/en/actions/reference/security/secure-use).

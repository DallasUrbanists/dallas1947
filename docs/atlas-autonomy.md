# Unattended street reconstruction in Dallas 1947

These local controls describe research access. Follow the [automation procedure](../governance/automations.md) on accepted main before writing. If branch or review access is unavailable, preserve a private checkpoint and report the missing step. Never widen permissions.

Start a **fresh local Codex session** in Dallas 1947 or its active atlas-stage5-release checkout. Invoke `$reconstruct-atlas-street` with a street name. These settings depend on project trust. On this machine the user configuration trusts those two exact folders. No global policy or global network setting is required. When moving the checkout, review and trust the new project locally before expecting its project settings to load. The parent workspace files belong to this machine. The files in this checkout travel with the project.

## Four controls

1. Reuse [the fetcher](../tools/main-reference.py) with an explicit street slug. The [project rule](../.codex/rules/atlas.rules) matches the Codex sandbox launcher with the Dallas profile, managed configuration and this fetcher. A bare Python command is deliberately outside the rule because an unrestricted approval would bypass domain filtering. Other scripts and arbitrary Python expressions do not match. The workspace copy specifies the checkout with `-C atlas-stage5-release`. The rule is a convenience for a host launcher. Inside a session already using the profile, run the Python command directly. Avoid nesting Windows sandboxes.
2. [The project configuration](../.codex/config.toml) selects `dallas-atlas`, extends workspace permissions and enables a network proxy for 11 exact public hosts. These cover Dallas GIS, the city and city secretary, OpenStreetMap and Overpass, UNT, the Texas Historical Commission and the Library of Congress. The network grant is by host, not by HTTP method. Use it for public data requests only. Built-in web research has separate controls. The parent profile also protects the nested checkout’s Git, agent and Codex directories.
3. The discoverable [skill entry](../.agents/skills/reconstruct-atlas-street/SKILL.md) points at the editable [method](skills/reconstruct-atlas-street.md). The workspace entry points to this same checkout. Improve the method and tools in the regular workspace. No change to protected skill metadata is needed for routine improvements.
4. The project sets `approval_policy = "never"`. A blocked operation fails without a permission prompt in a session honoring that policy. Stay within the workspace, use allowed sources and record residual gaps. Managed policies, host launch reviews, missing tools and browser restrictions can still affect a run. Existing chats retain their starting permissions. Separate deployment, publishing and credential access are outside this workflow.

## Reproduce the checks

From the checkout, use Node 24 or later, Python 3, Playwright and Chrome. The offline check also looks for Playwright in the local Codex runtime. Use a different slug and street ID as appropriate. These examples use Wood.

```powershell
codex execpolicy check --rules .codex/rules/atlas.rules -- codex sandbox -P dallas-atlas --include-managed-config -- python tools/main-reference.py --street wood
python tools/main-reference.py --street wood
node tools/street-preflight.mjs wood reports/wood-review RD-005
```

The first command checks a rule without running a download. The second fetches a candidate. Compare the candidate and query manifest with the accepted edition, investigate source changes and complete the historical and modeling steps in the method before rebuilding. Never replace a prior edition just because the live data changed.

```powershell
npm run streets
npm run coverage:review
node tests/expansion.cjs
npm test
node tests/streets-browser.cjs
node tests/audit-browser.cjs
node tests/coverage-browser.cjs
python tools/street-check.py wood --replay
```

The [delivery check](../tools/street-check.py) replays the local raw cache without a network call, checks all three regenerated files, validates matches, runs the register and coverage checks, builds the archive and tests every block offline at two widths. Omit `--replay` for an existing edition when raw data are unavailable. It expects an edition with a decision register and a current reviewed build. The default output is under reports. To deliver beside the checkout, start in the Dallas parent workspace, change into the checkout, and add `--out ..` to the final command. Keep the output under reports for a checkout-only session. From the Dallas parent, the equivalent check and delivery is `python atlas-stage5-release/tools/street-check.py wood --replay --out .`.

For an independent test from a host shell with this checkout as the current directory, prefix the fetcher or delivery check with `codex sandbox -P dallas-atlas --include-managed-config --`. The outer host can have its own approval policy. Use `codex debug prompt-input` to inspect effective project settings in a fresh invocation. A valid rule by itself does not establish that the network proxy or project settings loaded.

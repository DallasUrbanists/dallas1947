# Visual evidence in pull requests

[DEC-012 and REQ-GOV-003](../planning/governance.md) · [Rolling reviews](automations.md) · [Workshop](../planning/workshop.md)

Every human or automated contribution that visibly changes the Game, Atlas, Portal or Workshop must show representative screenshots **inline in the GitHub PR description**. Include visible effects of research, data, defaults, assets and generated output. Reviewers should be able to assess the main changes without a checkout, an artifact download or Workshop access. Interactive previews and video can supplement the screenshots.

For a change with no visible effect, state why in the PR. Internal documentation, purely administrative work and research that has no rendered effect normally qualify. A data change that moves a map feature or changes an article does not.

## Which views to show

| Change | Representative evidence |
| --- | --- |
| Building or streetscape | Street level, angled, overhead and neighborhood context. Include details of changed openings, signage or materials. Show props both alone and in place. |
| Streets and maps | Affected area overview, per-street previews and key junctions at street level. Match map extent, zoom, orientation, date, layers and labels. |
| Transit and gameplay | Route overview, stops, relevant player states and in-game views. Include a short clip when motion or timing matters. |
| Illustration or texture | Complete image, detail crop and rendered use at intended scale. Include attribution where required. |
| Procedural rules | Same seeds before and after, multiple representative districts and boundary or override cases. |
| Atlas articles and site interfaces | Rendered desktop and mobile views of affected pages, including changed interaction states. |
| Performance or renderer changes | Matched scenes and graphics tiers plus measurements under the same conditions. |

Apply all relevant rows. A large batch may use a labeled overview or contact sheet and expandable per-entity galleries. Keep the main comparison visible above the fold when possible. Explain sampling, intent, gaps, assumptions and editorial deviations. Label historical references separately from screenshots of what the product depicts.

## Capture and review

1. **Compare.** For an edit show matched before and after screenshots. For a new asset show the result in context, plus the prior scene if it replaces anything. For removal show the previous state and the cleared result. Lock camera pose and field of view, viewport, lighting, time, weather, seed, quality, selection, player pose and UI visibility as applicable. Explain any deliberate mismatch.
2. **Identify.** Record public entity or surface IDs, accepted baseline, exact PR head, any distinct rendered merge revision, capture time, tool and version, preset, settings and SHA-256 of each image. Distinguish contributor-supplied material, reproducible automated captures and independently verified captures. An uploaded screenshot alone establishes no independent verification.
3. **Publish safely.** Prefer automatic capture with an isolated, credential-free renderer. Inspect images for restricted sources, identifying details, paths, tokens, private overlays and metadata. Use cleared, durable review attachments or approved media storage. Never expose scans or private references to satisfy this rule. Do not put transient screenshots in Git. Use descriptive alt text. Verify that the rendered PR actually displays the images to the intended reviewers without relying on local paths or expiring links.
4. **Keep current.** On each rolling update compare accepted main to the current proposal and the previous published draft to the new head. Identify the last visible changes or explain a nonvisual increment. Preserve author and reviewer content when refreshing the gallery. Changing either revision invalidates the old declaration. Regenerate affected views. Reuse an identical capture only after checking unchanged rendering inputs and recording that verification and original hash. Never relabel an old picture to make it appear current.
5. **Freeze.** Keep the images, comparison revisions and checksums with the exact reviewed snapshot. Never silently replace images at a frozen URL. If a baseline moves or an image goes missing during review, flag it and obtain a new human disposition before acceptance. Queue work may continue independently.

## Readiness

A draft may open or advance with a visible pending notice listing missing views, blocker and retry step. Retry capture separately. Do not request review, mark ready or accept a visual change with missing, stale, unsafe, broken or unrepresentative evidence. An authorized human reviewer may document a specific exception in the PR with identity, affected IDs and revisions, missing views, justification, substitute evidence and remaining risk. Reconsider it on any relevant revision change. A writer cannot grant itself an exception. No exception permits disclosure of restricted material.

Reviewers check actual coverage, accuracy, readability, clearance, matching presets and revision identity. If images cannot be safely shared, request cleared substitute views or an exception. The offline helper does not grant approval, verify image bytes or fetch links. See the [CONT-05 template and sign-off contract](review.md) for required Markdown, freshness checks and reviewer-only exceptions. CONT-06 inventories capture tools. CONT-07 addresses reusable presets, dependency-aware capture, deduplication and retention. Retain durable compressed PR comparisons and key release views while expiring reproducible temporary files separately.

## Preparing the PR description

Use the [PR template](../.github/pull_request_template.md) or the builder below. Preserve the heading, exact revision line and table layout for automated validation. Put any additional notes under a separate level-two heading. Keep metadata with the review receipt.

The optional [offline builder](../tools/visual-evidence.mjs) prints Markdown from a private JSON manifest on standard input. Use Node 24 from a trusted checkout. Supply independently verified full Git SHAs as arguments.

~~~sh
node tools/visual-evidence.mjs BASE HEAD < receipt.json
node tools/visual-evidence.mjs BASE HEAD PREVIOUS_DRAFT < receipt.json
~~~

- Supply base, head and previous in the manifest. Use null for previous on initial submission. Set impact to none with a short reason, or visual with a nonempty views array.
- Each view has entity, view, preset, settings, before and after. The preset and settings identify the shared capture configuration. Use null for before only for new content. On a rolling update include prior on each incrementally changed view, with null for a new addition. For a nonvisual increment give noNewVisualChange as a short explanation.
- Each image has revision, url, sha256, capturedAt, tool, source and cleared. Use full SHA, durable public HTTPS image URL without query parameters, lowercase digest, ISO time, versioned tool name, contributor, automated or independent provenance, and true only after clearance. Keep labels short and plain. See the [executable examples](../tests/automations.mjs).
- Pending output is a draft notice. Add the specific remaining work. Assembled output still needs manual checks before posting. For unusual formatting or cases outside the helper, use a hand-prepared comparison subject to the same standard.

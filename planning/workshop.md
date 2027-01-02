# Workshop contribution and review plan

[Planning index](README.md) · [Product boundaries](products.md) · [Knowledge model](knowledge.md) · [Governance](governance.md)

**Goal.** Let someone make a useful contribution without installing development tools or learning Git. Support manual work and feedback implemented with AI through the same reviewed process. These are planned capabilities. The full list does not add gates to [Closed Beta](closed-beta.md).

## Contribute, review and learn

**Find a task** shows a short, curated list with the question, time estimate, skills, device requirements, materials and visibility. Someone following a link from Atlas lands directly in the relevant task. Someone without a matching assignment can submit an observation about the selected entity.

**Review tools** offers reusable viewers and a local file opener. **My drafts** explains where work is stored, how to export it and whether anyone else has received it. **Handbook** renders the approved methods and governance. **Project status** exposes coverage, queues, validation and release details for people who need them. The initial page should be usable without knowing what a pipeline is.

### Example task at 605 Elm

> **Can you recognize the storefront without the modern sign?**
>
> Look at the blue-and-white facade in the proposed reconstruction. What detail helps you recognize the building? Is there anything that makes it look like a modern restaurant? Place a pin or describe the feature. “I can't tell” is a useful response.

This is a design review of a proposed palette. It cannot verify 1947 paint or tenancy. A separate historical task might ask a researcher to identify the occupant from a dated directory. A third task could ask an implementer to check whether the model actually uses the approved palette. All three share the site ID A2-P04. Each has a different standard of success.

### Review screen

1. Show the question, the revision being reviewed and a short definition of what is in scope.
2. Offer the relevant view, such as a rotatable model, street plan, dated photograph, article excerpt or before/after pair. Provide preset camera views and a text alternative to pin placement.
3. Keep an evidence panel and the relevant editorial decision within reach. Clearly label modern references, period evidence, current implementation and proposed changes.
4. Let a reviewer pin a feature, write a comment, identify a concern or record uncertainty. Provide an accessible list of annotations. Preserve unfinished work locally, with download and resume.
5. Preview exactly what will leave the device. Explain who can read it. Distinguish saved, exported, received, under review and resolved. Show a receipt only when a service has acknowledged delivery.
6. A maintainer can reproduce the view, combine related findings and record the outcome with reasons. Accepted changes go through the normal review process. Return to the exact Atlas section whenever possible.

## Generate the work, reuse the software

One maintained application loads many small task descriptions. The generation job chooses a registered tool and supplies the subject, revision, target view, permitted assets, review question and answer format. It never needs to design a new toolbar, invent a comments protocol or generate a separate governance guide. Generate optional portable HTML from the same application and data for offline work.

| Tool | Reusable capabilities | Starting point |
|---|---|---|
| Model viewer | Orbit, camera presets, pins, comments, old/new model comparison | Locate the earlier annotation tool and compare its capabilities with atlas/viewer.js |
| Photo comparison | Matched camera, paired views, slider, source cues and date caveats | Existing comparison work, Adolphus review and private photo workflow |
| Street inspector | Block selection, cross sections, junctions, discrepancies and map overlay | atlas/block-inspector.js, atlas/street-audit.mjs and placement checks |
| Article review | Pin a sentence or field, compare versions, attach a source or correction | Atlas evidence drawers and stable record IDs |
| Coverage and releases | Filter work by area, test, status, dependency revision and gap | atlas/coverage.mjs, saved reviews and salvaged data |

Also plan for a map workbench, a comparison of evidence, canon and implementation, transit inspection and scene review. Keep the tools composable. A photo review may need the model viewer and a source panel together. Use common selection, annotations, draft saving, file export, rights handling and keyboard controls. A novel interaction gets a reviewed extension to the toolset. Historic HTML experiments remain reference artifacts. Never load arbitrary contributor HTML or scripts as review tasks.

### Three separate records

| Record | Minimum contents |
|---|---|
| Task | Stable ID, question, review type, entity or property, scenario, revision, tool version, starter view, asset manifest, applicable policy, access and answer format |
| Feedback | Feedback ID, task ID, revision seen, chosen view, feature or text anchor, comment, optional evidence, uncertainty and sharing choice |
| Disposition | Feedback IDs, responsible reviewer, decision and rationale, related work item, PR, resulting revision and optional release |

Anchor 3D notes to a stable component ID plus a point in local coordinates, view and model revision. For an article use a stable field or section ID, quoted text and source revision. For streets use segment ID, direction, side and station. Where a target changes, retain the old view and mark the note for reattachment. A pin should never silently jump to another window or the opposite curb.

## Static deployment and contribution options

The public application, published task index, documentation and approved assets can be static. Generate them from Git. Local drafts belong to that browser profile and can disappear. Provide a portable review file, including the originating task and view, that another person can open without Git or Docker.

**Pilot.** A reviewer downloads a small feedback file and sends it to a designated intake channel. A maintainer opens it in Workshop. No central account, synchronized assignments or automatic receipt is implied. A hosted intake form with an attachment option could remove the manual email step.

**Later.** A minimal submission endpoint can accept validated feedback and return a tracking ID. Store pending contributions in a private moderation queue. Publish only approved summaries and decisions through reviewed Git changes. This requires a durable service or an existing third-party inbox, but does not require hosted PostGIS. Introduce identity, shared threads and task locking only when the workflow needs them.

**Private work.** Keep restricted evidence out of the public build, public previews and caches. Use a separate offline review build with local file selection and no upload or telemetry. Do not send embedded images, screenshots, private paths or correspondence in ordinary feedback exports. Render comments as text and treat all uploaded content as untrusted data. Check the rights of each asset separately.

**Existing Dallas Urbanists Cloud API.** Start static. Later add an isolated Workshop domain to the existing service for draft sync, private uploads, moderation, assignment, receipts and identity. Reuse patterns from walk audits and suggestions. Separate roles, data access, file storage prefixes, retention and quotas from other applications. No broad CRM access. Accepted public decisions, models and credits enter Git through reviewed changes. Keep the public build independent of the API. Existing infrastructure can still incur incremental costs.

## Entity history and credits

**Build the timeline from Git.** Use a full-history job at integration, comparing accepted trees with their first parents. Parse records by stable ID across file moves and aliases. Compare meaningful field values, preserving order where order matters. Map code, asset, geometry, rule and generator dependencies to their affected entities. Rebuild only changed portions of the public index and periodically compare with a clean replay. Mark unavailable history as unknown.

**Separate three timelines.** Show when a change was proposed, merged and released. Capture the actual deployed commit, artifact manifest and publication result per release. A Git commit alone cannot prove a player saw a change. Offer “Since my last approved version” and “Between releases” with synchronized camera views, changed properties, direct versus inherited cause, and linked rationale. When an explanation is absent, say so.

**Attribution.** Retain original authors, co-authors, reviewers and integration identity as separate roles. Preserve accepted contributor IDs and roles for research, photography, modeling, annotations and AI operation in the reviewed contribution metadata. Use opt-in display names and credit preferences. Keep contact information private. Generate a release and entity credit roll with evidence links for thank-you notes. Do not count commits as a measure of merit. Do not infer that the person merging a branch did the research.

**Durable minimum.** Retain the decision rationale, source references and accepted credits with the work. Keep PR IDs or reviewed summaries through squashes. Git records the revision sequence. The searchable timeline is a generated, replaceable index. Record a release manifest for deployed states and preserve selected before/after views when a historical build would be expensive to reproduce.

**Pilot.** A bounded pilot compared twelve revisions of atlas/buildings.json through [6608bb0](https://github.com/DallasUrbanists/dallas1947/commit/6608bb0120a5dc2805ccc0f7c79fc307315aae4e). Five changed Palace. Those five changed prose and references. None of the five comparisons established a change to the 3D model. Generic merge subjects show the need for a stored rationale. The pilot used a shallow checkout. Production history needs a complete source and a reviewed contributor mapping.

## Visual pull request review and manual contributions

Apply the [PR visual evidence standard](../governance/visual-evidence.md). Embed the core comparisons directly in GitHub. Reuse their entity IDs, camera presets, revisions and checksums in Workshop for synchronized views, overlays, measurements, annotations and history.

**One review package for work by hand or by AI.** Record the source revision, proposed patch, affected entities, intended outcome, rights, attribution, tool versions, evidence, rationale and acceptance criteria. Assign a durable submission ID for later PR and credit links. A suggestion, a direct map edit and a complete replacement model have different validation needs but can enter the same review queue.

| Intake | Workshop behavior | Checks before acceptance |
|---|---|---|
| Manual GIS | Edit vertices and paths with snapping, undo and topology hints. Import GeoJSON and KML into a staging layer | Reference frame, axis order, units, geometry validity, crossings, connectivity, affected services, duplicate features and source rights |
| Simple model edits | Adjust exposed parameters such as height or window dimensions. Save an ID-based patch against the original revision | Preserve stable components, inspect facade, terrain, entrances, clearance and collision |
| External model round trip | Offer editable source when available plus a portable GLB, origin, orientation, scale reference, component map and base hash | Detect stale bases, lost IDs, material changes and unsupported conversions. A mesh export may lose parametric behavior |
| Independently produced model | Stage as a candidate. Select or propose an entity, align control points, calibrate scale, rotation, elevation and footprint | Provenance and permissions, texture and geometry budgets, normals, material support, collision, detail levels, sightlines and adjacent buildings |
| Illustration or texture | Accept source, flattened preview, intended use, historical reference and credits | License, safe conversion, crop, legibility, material fit and visual comparison |

**Review at scale.** Use cheap schema and dependency checks first. For changed data, let a trusted renderer load validated data and produce matched views of the base and proposed merge, with the same camera, seed, lighting, clock and equipment. For code changes, build and execute in isolated disposable environments without credentials, private evidence or publishing authority. Serve only validated assets to the trusted Workshop. Never execute a contributor's HTML or scripts in the authenticated Workshop origin.

Cache by dependency hashes. A text correction need not rebuild the city. A generator change needs broad scenario coverage. Cancel superseded builds, group compatible submissions and prioritize by impact and risk. Recompute affected tests on the actual merge candidate. A final integrated release must still pass the full release suite. A stale preview cannot support a current approval.

The reviewer sees intent, affected map, before/after slider, linked 3D cameras, evidence and canon differences, test regressions, cost changes and unresolved comments. Bind approval to the reviewed revision. A preview package can be static. Formal approval and merge require authenticated authority. Keep private assets, untrusted files and moderation data out of public previews.

## Learn

**Train with the actual tools.** Create a resettable practice neighborhood with synthetic data and no production writes. First lesson — pin a discrepancy, provide evidence, change a simple parameter and inspect the diff. Second — import a street, repair a broken connection and submit a mock review. Third — draw an overlapping zone and protect a photographed exception. Offer parallel human and AI-assisted paths. Use the same versioned scenarios to produce captioned video walkthroughs, transcripts and reusable live workshop exercises. Publish videos only after review. Plan online, in-person and hybrid clinics on agent setup, GitHub PRs, archival inquiries, rights and field photography. Mark lessons stale when an affected interaction or policy changes.

## First release and test of value

1. Recover the exact annotation tool and sample exports. Inventory other studies by interaction, dependencies, privacy and useful data. Select the reusable parts and preserve unique notes.
2. Build a single model-review screen and two tasks for different buildings. Demonstrate that a second task requires only data. Test a historical-correction task on the same subject.
3. Add an Atlas handoff and return link. Test one person on a phone and one on desktop with no developer tools or GitHub account. Confirm that a maintainer can reopen the exact view and respond to the right revision.
4. Connect a street job and a photo job to the shared task format. Generate standalone previews only on demand. Verify private assets never enter the public site.
5. Migrate technical Atlas controls incrementally. Preserve citations, uncertainty and bookmarks. Move active project procedures to the versioned handbook and generate its Workshop pages.

Measure time to first useful contribution, proportion of submissions that maintainers can reproduce, cases created without new viewer code, time to resolution, and broken handoffs. Compare automation output size and generation cost before claiming savings.

## Further reading

[Git history](https://git-scm.com/docs/git-log), [identity mapping](https://git-scm.com/docs/gitmailmap) and the Dallas Urbanists Cloud API patterns for [walk audits](https://github.com/DallasUrbanists/cloud-api-server/blob/main/docs/walk-audits.md) and [suggestions](https://github.com/DallasUrbanists/cloud-api-server/blob/main/docs/suggestions.md) inform this design. Integration requires its own review.

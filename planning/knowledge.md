# Historical evidence, editorial canon and city generation

[Planning index](README.md) · [Alpha exit criteria](closed-beta.md) · [Workshop review](workshop.md)

## Editorial charter

Dallas 1947 offers a good-faith experience of everyday life in Dallas immediately before freeway construction. We value historical accuracy because it helps people understand that world. We also value a coherent, recognizable and playable city. We can complete a reconstruction while questions remain open.

Record what evidence establishes, what remains unknown and what we choose to depict. When an editorial choice departs from evidence, explain its purpose, limits and likely effect on a visitor’s understanding. Make it possible to recover the evidence without reverse-engineering the game.

Use greater scrutiny where a choice could change what a visitor understands about who lived or worked somewhere, segregation and access, mobility, neighborhood continuity, displacement or the timing of infrastructure. A recognizable paint scheme and a change to who could enter a business carry different implications. Judge materiality in context. A sign, symbol or color may itself have historical significance.

## What becomes authoritative

| Record | What a merge accepts | What can change it later |
|---|---|---|
| Source or observation | A record of what was inspected, its date, locator, limitations and permitted use | Correction, new edition or better identification |
| Historical claim and assessment | A proposition and the team's current evaluation of its evidence for a period | New evidence, conflicting interpretations or reassessment |
| Canon decision | A chosen representation for a specified entity, property, scene and period | An explicit editorial revision |
| Implementation | A particular model or behavior linked to the decision it implements | A model revision |
| Check or release | A result for specific inputs, or the content of a particular published build | A new check or release, preserving earlier results |

A merged source can disagree with a merged claim. A merged claim can disagree with canon. A merged canon choice can remain unimplemented. The running game can lag behind main. Use a release manifest to answer what players saw at a specific revision.

## Proposed record contracts

- **Entity** has an immutable ID, type and scoped legacy identifiers. Preserve A2-P04 as a survey site. Date the links from sites to buildings, occupants and addresses. Keep external provider IDs in their own namespaces.
- **Observation** stores subject, property, observed value, source ID, locator, time depicted, publication date, precision, units and scope. A photograph of a sign can establish visible wording without establishing legal occupancy.
- **Claim** stores subject, property, proposed value and historical interval. Evidence links carry support, contradiction or context. A reviewed assessment has rationale, reviewer and date. A verified-facts view selects applicable verified claims and flags unresolved conflicts. Do not duplicate these in a second fact file. If no proposition is supportable, record a question or search gap.
- **Decision** stores subject, property, scenario, effective period, value or rule, intent, input references, rationale, scope limits, impact and predecessor. Distinguish intent such as fidelity, plausible reconstruction, recognizability or gameplay from the current relationship to evidence such as supported, unknown, mixed or contrary. Compute straightforward comparisons and require human assessment where meaning is ambiguous. Record the evidence considered at approval so later changes are detectable.
- **Implementation link** connects one or more decision revisions to model components and their revisions. **Check** names the tested input digests, procedure, outcome and artifact. **Work item** tracks assignment and completion independently. A failed test has no effect on an evidence rating.
- **Release manifest** identifies the source commit, rules, generator versions, input hashes, resolved decisions and output checksums. Use GitHub review records for approver identity. A contributor-supplied approved flag is insufficient.

Historical assessments can be inferred, probable, verified, disputed or refuted. Unresolved questions, zero values and excluded features are distinct. Verify each attribute for the applicable date. Preserve the difference between March 2, 1947, the February 28 to March 2 operating weekend and synthetic service scenarios. A research assignment can finish with questions open. A playable model can pass every test while a claim remains unverified.

## Worked pilot at 605 Elm

At [the inspected revision](https://github.com/DallasUrbanists/dallas1947/tree/f42e0c9cfff16c17622ead74db5c1c794171ac65), roadmap/survey.json lists A2-P04 on sheet 2, unnamed, shown and unresolved. In model/sections.json it has a diner style. The model tag is not evidence of the tenant. A contemporary reference photograph shows blue-and-white paint and Record Grill lettering. The exact capture date was not supplied.

The owner prefers blue and white for recognizability and the period occupant if verified. This sample captures the preference for one property. It does not implement the change or allocate real references.

~~~json
{
  "id": "decision-605-elm-palette-v1",
  "subject": "A2-P04",
  "property": "street_facade.paint_palette",
  "scenario": "playable-dallas",
  "asOf": "1947-03-02",
  "value": ["blue", "white"],
  "intent": "recognizability",
  "reference": "observation-605-elm-modern-paint",
  "historicalQuestion": "question-605-elm-1947-paint",
  "rationale": "Help present-day visitors recognize the storefront while preserving the period business identity.",
  "excludes": ["tenant", "sign_text", "menu", "street_furniture"]
}
~~~

The proposal does not assert a historical paint color. If a dated source shows another color, accept that evidence independently, flag the decision for review and retain blue and white unless superseded. If the editor retains it, document the deliberate difference and explain it beside the claim in Atlas. If the business is identified, revise the occupancy record and relevant sign decision only. The photograph stays private unless its publication rights are cleared.

## Procedural canon

Start this work in Alpha. Build a default library for residential, commercial, industrial and civic forms, then streets, curbs, walks, vegetation, signs, stops and everyday props. Treat placement and appearance as separate decisions. An inferred house design must not overwrite evidence of a building's existence, use or footprint. Generation can fill unknowns without promoting generated values into the historical record.

**Independent spatial layers.** Historical geography, the Downtown planning boundary and procedural zones may overlap but serve distinct purposes. A zone is an editorial polygon or multipolygon, including holes, from a single lot to the entire city. Store its own revision, purpose, effective scenario, applicable feature classes and priority. A rule can be used by multiple zones. A zone can carry different rules for different classes.

**Resolve each property independently.**

1. Begin with versioned project-wide defaults for the feature class, such as transit stop.
2. Apply relevant subtype rules, such as bus versus streetcar. Use separate geographic layers for whatever properties vary by area.
3. Apply matching overlays by explicit priority with clear replace, add or constrain semantics. A zone that only changes tree density leaves building styles alone. Reject conflicting equal-priority writes to the same property unless a documented composition rule resolves them.
4. Apply specific accepted feature decisions last. A locked footprint or photo-matched stop survives a district change. An explicit editorial departure can override an evidence-derived choice while preserving the evidence.
5. Validate constraints after resolution. Flag impossible placements, blocked access or conflicts for review. Never silently drop a stop or overwrite an explicit decision.

Define matching by type. Use a stable anchor for points and designated building sites, split linear features at zone boundaries, clip groundcover, and flag ambiguous edge cases. A building should not acquire two incompatible roof styles because a zone crosses its center. Keep variants repeatable using project seed, stable entity ID and property channel. Do not reseed every house when one rule changes. Pin generator and asset versions separately.

**Examples.** A Sanborn mark can verify the presence of a structure with no support for its color, roof or occupants. Preserve the supported extent and generate the missing appearance from an approved local family of homes. For transit, preserve the canon service point and separately generate a physical marker at a defensible offset. A Downtown bus and streetcar can receive different signs. A photograph-specific exception can change one sign without changing stop service, route order or neighboring signs.

**Workshop zone editor.** Draw or import boundaries, filter by feature class, inspect the winning rule for a property and compare with the base revision. Show affected count, map, representative views, unchanged exceptions, unresolved conflicts and performance impact. Require impact review for broad changes. Store zone and rule definitions in Git. Generate affected entity indexes for inspection without committing a handwritten history record for each house.

## Storage and migration design

**Git owns all publishable knowledge.** A contributor can clone, validate, edit a branch and propose a change by PR. Use local PostgreSQL and PostGIS on demand for complex joins and spatial checks. Deleting the database must leave committed knowledge intact. Ordinary participants can contribute in Workshop without Git, Docker or database setup.

Suggested paths inside a future checkout

~~~text
knowledge/
  entities/  sources/  observations/  claims/  questions/
  decisions/  defaults/  geometry/  implementation/
schemas/             versioned JSON Schema and controlled vocabularies
database/            SQL schema, spatial views, import and consistency tests
tools/               deterministic readers, formatters, exporters and reports
compose.yaml         optional pinned PostgreSQL + PostGIS service
governance/          charter, decision rights, policy index and change history
docs/skills/         maintained methods and lessons
~~~

One human-editable source per fact or decision. Use small JSON files by stable ID, or bounded shards for large collections. Separate geometry from frequently edited prose. Define ordering, precision, units, coordinate reference systems, null semantics and date precision. Preserve meaningful sequence. Allocate collision-resistant IDs offline, retaining readable historical IDs. Check collisions again against the proposed merge result.

The database is disposable. Load a clean snapshot from one commit, validate, query and discard. Key caches by input and tool versions. Keep native geometry and derive normalized spatial indexes only with documented transforms. Expose read-only views for historical claims, resolved canon, implemented features and stale checks. A GIS editing tool must export a reviewable patch before work is considered saved. Never reconcile two independently edited masters. Store SQL definitions and importers in Git, never live database volumes.

Use the existing Node build without a database for ordinary work. Run spatial validation using a pinned [PostGIS container](https://github.com/postgis/docker-postgis) locally or on a short-lived [CI service](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers). A Compose file alone is sufficient unless dependencies require a custom image. Test that a clean import from the same commit yields the same normalized records. Compare semantic outputs, excluding unrelated timestamps and local paths.

The public tree must contain everything needed to build the public experience. Restricted originals, correspondence, personal data and unpublished notes remain outside it. Use stable private references, permitted summaries and separately reviewed redactions. If all knowledge must be versioned, use a second restricted Git repository for sensitive text and a private archive for binaries. A public build must work without either. Do not commit confidential material even temporarily.

### Existing data to preserve

The [baseline](https://github.com/DallasUrbanists/dallas1947/tree/89908d34b51836cefec5c7ce1280f529ed4ad358) uses file-specific contracts and executable checks. Preserve the distinction between authored inputs, review records and generated outputs. The rows below identify starting points for reconciliation.

| Domain | Existing examples | Preserve |
|---|---|---|
| Sources and geography | roadmap/sources.json, roadmap/blocks.json, roadmap/memberships.json | Scoped D identifiers, sheet locators, dates, aliases, many-to-many membership and uncertainty |
| Buildings | roadmap/survey.json, atlas/buildings.json, model/sections.json | Survey sites, named buildings, occupants and repeated model parts as distinct records |
| Photography | atlas/photo-register.json, atlas/photographs.json | Work queue, appearances, image-relative coordinates, visual cues, camera matches and retired duplicates |
| Streets | atlas/street-register.json, atlas/street-inventory.mjs | Authored ranges, generated sections, sides, shared junctions and source observations |
| Operations | transport/local/services.json, transport/weekend/weekend.json | Local times, service patterns, synthetic scenarios and evidence for exceptions |
| Validation | atlas/coverage-review.json, atlas/coverage.mjs | Tested IDs, dependency revisions, missing records and independent test outcomes |

Player saves, account access and private contact data are separate from historical knowledge. Keep raw inputs in authorized storage. Track source revisions and restore procedures independently of generated previews.

### Import sequence

1. Reconcile the private Library's current source register, originals, field guide, transcriptions, measurements, ledgers, Drive addenda, GIS extracts, authorized correspondence, local studies and branch-only work. Track custody, provider ID, edition, permitted use, file hash, revision and exact locator. The public source list is partial. Never allocate the next source ID from a dated catalog copy.
2. Start with a read-only index of raw records and scoped aliases. Preserve retired IDs and splits. Separate source items from copies, crops and detail views. Preserve addresses, occupants and memberships as dated relationships. Never merge solely by URL, filename or display name.
3. Pilot 605 Elm, Palace and the Commerce fork. Palace spans A8-P15 and A8-P16. A photo can show many subjects. A model ID can occur on several parts. IN-070 is shared by Main and Elm. Preserve original ownership, disconnected runs and explicit segment ordering. Check that held, excluded and predecessor records survive import.
4. Preserve geographic coordinates, local feet, image percentages, elevations, game units, transforms and precision. Keep transit carriers, routes, patterns, trips, calls and service days distinct. Include relationships and interpretations embedded in code and prose. Validate JSON boundaries, cross-record references, topology, evidence, privacy, stale checks and build equivalence.
5. Switch one collection at a time with a single authoring source, deterministic exports, independent backup and rollback. Start with evidence and identity, then survey and photo metadata, streets and transit. Keep the public build reproducible without private inputs.

**Pilot acceptance** — Rebuild 605 Elm without private files or a running database. Show the contemporary observation, unresolved historical question and blue-and-white decision separately. Introduce conflicting evidence in a test fixture and verify that canon remains stable while review is requested. Fail a rendering test and verify the historical assessment is unchanged. Prove a PR cannot silently alter its own approval rules.

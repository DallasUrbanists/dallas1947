# Alpha exit criteria

[Planning index](README.md) · [Products](products.md) · [Procedural canon](knowledge.md)

**Phase boundary.** Alpha establishes a convincing, functional city and the historical foundations above. Closed Beta emphasizes finer historical refinements and player feedback. Version 1 criteria remain open. No additional numerical launch targets are implied.

## Required gates

**Release policy.** Evaluate one named candidate against frozen inventory versions. Every gate must pass. Unknown, stale or unmeasured stays open. Do not average a failing gate into a passing overall percentage. Preserve measured values, denominator definitions, exclusions, failed IDs, owner decisions and the tested revision. Rerun affected checks when inputs change. All 15 gates apply. Evidence methods and counting conventions await owner review.

<!-- planning:begin -->

| Gate | State | Owner requirement | Proposed acceptance evidence | Requirements |
| --- | --- | --- | --- | --- |
| CB-P1 | open | Portal on Dallas1947.com, global navigation, descriptions of all sites, blog feed and owner greenlight | Public smoke test, section inclusion/exclusion check and recorded sign-off | REQ-WEB-001, REQ-PORTAL-001 |
| CB-K1 | open | Every street inside the March 2, 1947 city limits researched against historical evidence. Owner personally reviews and accepts each street, name and alignment as the best estimate | Reconciled historical coverage map, candidate disposition register, evidence and explicit owner acceptance tied to each accepted street revision | REQ-MAP-001 |
| CB-K2 | open | At least 80% high-confidence alignment on March 2, 1947 | Ratio of verified centerline length to all in-scope canonical centerline length, with gaps mapped | REQ-MAP-002 |
| CB-K3 | open | At least 90% high-confidence names on March 2, 1947 | Ratio of verified name assignments to all required dated street-name assignments, including unresolved names | REQ-MAP-002 |
| CB-K4 | open | Canonized Downtown boundary for planning | Versioned polygon, purpose and inclusion rule approved. No historical boundary claim | REQ-DT-001 |
| CB-K5 | open | Search attempted on 100% of modern standing Downtown buildings | One documented search or more for every inventory ID, including negative results | REQ-DT-002 |
| CB-K6 | open | Evidence cataloged on at least 90% of those same buildings | At least one qualifying cataloged item linked to each counted building, without requiring it to verify survival in 1947 | REQ-DT-002 |
| CB-K7 | open | Canonized reconstruction for 100% of modern Downtown buildings verified standing in 1947 | Every qualifying building has an accepted reconstruction linked to the same historical structure, with unresolved identity cases reported separately | REQ-DT-003 |
| CB-G1 | open | Game on its own subdomain with all core mechanics established | Actual host check, owner-defined mechanics list and end-to-end scenarios on supported devices | REQ-GAME-001 |
| CB-G2 | open | Full parity of the game map and transit services with canon | Compare IDs, alignments, names, stops, route patterns, service calendars and playable connections with the same resolved canon. Report missing, extra and divergent records | REQ-GAME-003 |
| CB-G3 | open | Every mapped street reachable on foot and citywide access by walking and transit | Compare map to actual pedestrian collision/navigation paths, test barriers and disconnected components, verify transit plus walking journeys across the city | REQ-GAME-004 |
| CB-G4 | open | All services rideable | For every operating service and relevant pattern, check reachable boarding, scheduled ride, alighting and onward movement in the game | REQ-GAME-005 |
| CB-G5 | open | Canonical structures placed as expected, believable buildings, streets and streetscapes citywide | Automated placement, clipping, scale, repetition and coverage checks plus reviewed scenes across every district type, street class and boundary condition | REQ-ZONE-001, REQ-GAME-006 |
| CB-A1 | open | Atlas displays zero stale knowledgebase content, global header and owner greenlight | Clean build resolves every published assertion and revision. No stale displayed records. Unpublished records need no article. Test deployed outputs and owner review | REQ-WEB-001, REQ-ATLAS-001 |
| CB-W1 | open | Workshop global header and owner greenlight | Working site and cross-site navigation reviewed by owner. Advanced editing, training and collaboration features are not automatically launch blockers | REQ-WEB-001, REQ-WS-001 |

<!-- planning:end -->

### Counting rules to settle before scoring

1. **City coverage.** Freeze a versioned March 2 planning extent for the municipality and document uncertain boundaries, enclaves, disconnected areas and roads crossing the line. Cross-check multiple period maps, directories and municipal records by area. Include vanished streets. A map can match a database that omits an entire neighborhood. Keep missing candidates and source coverage gaps visible until reviewed.
2. **Review and verification.** A street can be accepted as the best evidence-based estimate without qualifying for the high-confidence numerator. Evidence of existence does not automatically verify the name or alignment. Only the owner can record personal acceptance. Bind approval to a digest of the street identity, scope, name, geometry and supporting evidence. Reopen affected decisions after material changes. A paint or shrub change should not reset the street review. Other street properties and dimensions, including widths and curb offsets, have no Alpha verification quota.
3. **Alignment.** Count physical centerline once, clipped to the city extent. Split at changes in confidence, not arbitrary render tiles. Define treatment of divided streets and shared spans in advance. Report whole-street pass counts and neighborhood breakdowns alongside the length score. Assess the reviewed location relative to period sources with documented registration uncertainty. No invented precision threshold.
4. **Names.** Use one assignment per distinct historical named extent, not per render segment or alias. Distinguish genuinely unnamed ways from unresolved names. Document exceptions and show all exclusions. Publish a companion whole-street count. Test exact integer ratios before rounding.
5. **Downtown.** Freeze a dated modern inventory independent of the historical survey. Proposed inclusion uses a designated representative point per physical building, with reviewed edge cases. Split complexes into real structures where appropriate. One site, business or model part does not necessarily equal one building. Track replacements. Count documented negative searches for CB-K5 only. A modern inventory row alone cannot satisfy CB-K6. Evidence about a later replacement can count for CB-K6 without qualifying for CB-K7. Track unresolved survival separately to reveal denominator bias. No auto-pass on an empty population.
6. **Playability.** Report walk distance to service, journey viability by operating day, inaccessible areas and first/last service. Proposed access means transit plus walking, with an explicit agreed maximum walking leg and representative origins and times. Until these are selected, report distributions and leave the gate open. Never invent historical service to make the metric pass. Flag conflicts for editorial review. Test geometry in the actual game, not only the route graph.
7. **Quality.** Establish approved visual exemplars and failing examples. Review street-level movement, approaches, district transitions, repeated assets, lighting and detail changes at distance. Include low-end supported settings. Samples complement automatic whole-city checks. Visual believability cannot establish historical verification.

## Suggested sequence after Project Continuity and Governance

1. Adopt the navigation and editorial decisions. Pin baseline inventories, define the Downtown planning boundary and establish owner review and scoring conventions. Reconcile automation before tightening protections.
2. **Prioritize citywide defaults early in Alpha.** Demonstrate one residential block outside Downtown, one transit corridor and one overlapping zone with an explicit exception. Test from street level. Run street research and Downtown building searches in parallel.
3. Build the common history, rule explanation and review package. Demonstrate a changed model, an inherited change and a research-only change independently. Recover existing annotation tooling before replacement.
4. Expand coverage citywide, validate walking and rideability against the game, retire stale presentation dependencies and deploy the four independent experiences. Introduce additional authoring tools and training incrementally.
5. Freeze a candidate and produce the scorecard with exceptions, inventory versions, test results and owner sign-offs. Recheck changes through release. Defer further historical refinement to Beta without deferring the Alpha evidence gates.

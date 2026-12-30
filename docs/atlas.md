# Atlas 54

The title screen and R key open the embedded Atlas. M opens the in-game map during play. The game pauses and returns to the previous view on close. Use /atlas/ for the standalone page or /#atlas to start in the game overlay. The development Roadmap remains at /roadmap/ and the old /#roadmap bookmark redirects there. Unlisted URLs provide no access control. Keep private material out of all published builds.

See [Phase 04.5 · Audit mode](atlas-audit.md) for the shared evidence drawer, historical comparisons and browser checks.

See [Phase 05 · Bridges](atlas-bridges.md) for the Triple Underpass, inspection views, shared grades and clearance tests.

See [Phase 09 · Coverage](atlas-coverage.md) for grouped navigation, the Jackson Street review and inventory counts.

## Building and testing

Run npm test from the root. The build emits index.html, atlas/index.html and roadmap/index.html with matching files under dist. Only the Atlas is embedded in the game. Serve the three together to use direct URLs.

The Roadmap builder assembles the shared world once for export via roadmap/map-model.js. The Atlas builder selects only the player fields it needs. Keep source text and progress out of the base map projection. The Atlas supplies public evidence separately for registered features. The Photo catalog has a heading and construction notice. The internal Roadmap retains all photos and credits. Use roadmap/map-layout.js and roadmap/map-surface.js for common geometry, drawing and interaction changes.

Atlas uses Explore colors throughout. Streets groups the base, estimated and restored streets. Buildings includes outbuildings and shelters. Transit routes controls path strokes, selection targets and close-up boarding symbols. Transit markers independently controls terminal numbers and their leaders. Both start on. Transit-focus starts off. The two tabs retain the map view and layers when switching. Search, map labels, transit details and schedules use the player projection. The three days of service and all 35 numbered routes are game-world representations.

tests/atlas.cjs is run by tests/roadmap.cjs. Check both pages after changes to shared map code. Verify keyboard navigation, touch controls, grouped layers, the construction notice and return to game as well as the separation between the player and development views.

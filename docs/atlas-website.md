# The Atlas as a website

Stages 1 through 6 implementation and migration plan · December 31, 2026

[Open the Atlas](../atlas/index.html) · [Website browser checks](../tests/website-browser.cjs) · [Design preview](../reports/atlas-website.html)

## Stage 6 · Independent applications

[Implementation steps](#stage-6-implementation-steps) · [Build and release](atlas-release.md) · [Isolation checks](../tests/site-isolation.cjs)

The title screen opens the Atlas website. During play, **M** opens the native map. **R** pauses the game and opens the Atlas in a separate tab. **View in Atlas** opens the relevant record. The player resumes the clock explicitly upon returning. The offline game includes its own map and timetable controls.

## Stage 5 · Separate deployments

[Release and rollback guide](atlas-release.md) · [Three-host browser checks](../tests/sites.cjs)

Run `npm run sites:preview` to try the three hosts locally. Project includes a public roadmap, a link to the Sunbeam and invitation instructions. The hosted Atlas accepts direct paths and legacy fragments. Play checks each download and offers an optional offline copy with its own map. The public Atlas runs independently.

The package prepares the redirects for deployment. Production DNS, GitHub Pages, public download history and invitation distribution are separate launch tasks.

## Stage 4 · World Map

Start on [Main Street](../atlas/index.html#streets/RD-001). Choose **Map here** for a map below the entry card. Choose **Float map** to keep the same map open as you read other entries. Drag the title bar or any corner. On a phone the floating view fills the screen. **Pop out** moves the map into a separate browser window. **Pop in** or closing that window brings it back. If a pop-up is blocked, the original map remains usable.

For a comparison, float a map of Main Street, open another entry and choose **Map here**. Closing that temporary view restores the pinned location, year, divider, layers and selection. An explicit **Float map** on the new entry refocuses the pinned map. Select a registered feature to follow its small card back to its entry. The [World Map](../atlas/index.html#world-map) in the index opens the full page. Search, Layers and year controls float over the drawing. Only the floating window has a draggable World Map title bar. Old map bookmarks still work.

**Split** compares the Atlas survey with live OpenFreeMap tiles. Drag the divider or focus it and use the arrow keys, Home and End. The year shown is the year of viewing. Survey dates and coverage vary by feature. The Atlas uses its local survey grid and a common center and zoom for the tile projection. Expect larger discrepancies away from Dallas. Layers with only 1947 data, including transit services, remain on that side. A location marker stays visible across both. The 1947 drawing works offline.

The index scrolls vertically to the right edge. Hover or focus a branch for **Collapse all** or **Expand all**. Expand all opens one more level. Collapse all closes the branch and its descendants. The chevron changes just the one branch. Reduced motion skips the drawer transition.

Run `node tests/world-browser.cjs` after building with Playwright available. Add `--online` for the live comparison and two registration screenshots. The offline check deliberately blocks network requests.

## Stage 3 · Cards and visitor preferences

In the standalone Atlas, choose **Visitor** at the foot of the index for Dark theme and Reduced motion. Visitor is a local preference menu. It creates no account. Audit mode stays alongside it. Drag the right edge of the index or focus the divider and use Left and Right. Home and End select the limits. Double-click to fit the open entries on one line within the available width. Shadows appear at either edge when more entries are out of view.

Choose a picture in [Routes](../atlas/index.html#routes) to enlarge it. Change views with the arrows, dots, keyboard or a swipe. The card body opens the route as a page. The timetable, comparison map and connecting records sit outside the summary. In [Buildings](../atlas/index.html#buildings), try **Pictures → Photograph**. The command applies to every building with a bundled photograph, even with a filter active. External reference links remain in the entry. Switch one card or choose **Reset to defaults** to change the selection.

[Union Terminal](../atlas/index.html#stations/ST-001) has 43 call occurrences. The service owns the picture. The call owns its time, direction and track. Open a second call for the same service, then use Back. The website restores the board filters, position and focus on that occurrence. The small cards on [Main Street](../atlas/index.html#streets/RD-001) also follow the picture choices in their catalogues.

[Card rendering](../atlas/cards.js) uses the shared entry registry. [Website navigation](../atlas/website.js) matches the original occurrence and transfers the picture and title through the browser’s View Transition API. Without support, or when the site or device requests reduced motion, the destination appears immediately. The game owns its own compact navigation and timetables.

Run `node tests/cards-browser.cjs` after a build with Chrome and Playwright available. It checks saved preferences, search and gallery interactions, bulk changes, repeated calls, Back, focus, reduced motion and a phone swipe. Run `node tests/website-browser.cjs` for the full navigation checks.

## Stage 2 · Reading and evidence

Choose the magnifying glass or press `/` to search the Atlas. An empty field folds away when you leave it. The index opens **World Map** and keeps **Audit mode** and **Visitor** below the scrolling tree. Each new tab starts in immersive mode. A reload retains Audit in the same session when session storage is available.

Open [Ferris Plaza](../atlas/index.html#buildings/Ferris) and compare the building date with **Historical context** in the evidence drawer. All 133 buildings have separate descriptions for March 1947. Railroads, the station and the yard keep their audit boundaries in the drawer. For map provenance, choose **Layers** and **Map sources**. [Reading the evidence](../atlas/index.html#guide/audit) is always readable by direct link.

With Audit on, choose **Coverage** in the index. Follow an outstanding item and use Back to return to the same filters and open rows. Switching Audit off clears the report and its navigation entry. If Coverage is open, the Atlas returns to Home.

See the [audit checks](../tests/audit-browser.cjs) and [coverage checks](../tests/coverage-browser.cjs) for desktop and phone examples.

## Stage 1 · Site shell

Home is the standalone entry point. The physical and service indexes, breadcrumbs, global search, saved theme, Reader’s guide and audit-only navigation surround the existing renderers. The standalone shell and game frame share data and rendering code. The game retains its compact navigation and parent-owned history. The public host and game access settings are unchanged.

Try [Main Street](../atlas/index.html#streets/RD-001), [Track 8](../atlas/index.html#stations/ST-001/T008), [North leads](../atlas/index.html#railroads/RR-003/L001) or [How Dallas fits together](../atlas/index.html#guide/system). Use Back after opening an entry from a scrolled catalogue. Reload to check the theme and index preference.

Project opens a short introduction and Play opens the local game. The remaining design below includes later stages. In particular, try the gallery and floating map instructions in the separate design preview.

## A first visit

A traveler arrives at Dallas Union Terminal. She opens the station, finds the Houston-bound Sunbeam among the calls and opens the train. She leaves its route on a floating map while she reads about the railroads it uses. Back returns her to the call she chose. A contributor making the same trip can open the evidence at any point.

**Give each subject one permanent address, and give readers several ways to reach it.** The index describes where a subject belongs. Cards describe how it connects to other subjects. Back remembers how the reader arrived. The map can stay with the reader throughout the visit.

### Try the design preview

1. Open **Dallas Union Terminal** on Home. Follow a call, then its railroad. Check the breadcrumb after each jump. The building, station and yard have separate records.
2. Open **Routes**. Set **Show on all** to **World Map**. Change a single picture, open the lightbox, then the card. Return to the catalogue and reload.
3. Search for **RD-001-S001**. Inspect Houston – Record on Main Street. Switch on **Audit mode** and open **Evidence**. The measured difference lives beside the entry. Switch it off again.
4. Float the map. Drag its title bar, resize a corner, open another entry and pop the map into a separate window. Choose **Compare** and slide the divider. Switch the site theme.
5. Open **Reader’s guide**. Try **How Dallas fits together**. With Audit mode on, try **Reading the evidence** and **Inventory coverage**.

## Three destinations

| Address | Header label | Purpose and audience |
| --- | --- | --- |
| dallas1947.com | Project | Brochure site. Explain the project, show the development roadmap and explain how to request closed beta access. |
| atlas.dallas1947.com | Atlas | Public reference website, including during closed beta. Home introduces the city and how to read the guide. Every shareable entry opens without a game session. |
| play.dallas1947.com | Play ↗ | The game. Access-controlled browser PWA during closed beta. Launch straight into gameplay after sign-in. |

Use one compact masthead on Project and Atlas with the same wordmark, destinations and active indicator. Keep Audit mode and the Visitor menu at the foot of the index. The game has no website masthead. Retain its existing pause and return controls when opening the Atlas from gameplay. Keep the current game map shortcut working.

Separate the public Atlas export from restricted game code, assets and offline caches before enabling closed beta. Apply the access check to game downloads as well as the launch page. Keep the game service worker on the game origin. Review what is already publicly distributed and which data, photos and sources can appear in the public export. Audit mode is a presentation preference and confers no permission. The public brochure roadmap needs an editorial pass before exposing internal planning records.

The preview keeps Project and Play local as destination sketches. No domains, sign-in, deployment, user accounts or game files change in this experiment.

## A home page with two jobs

Set the scene with one illustrated plate, the date, an invitation and **Open World Map**. Give newcomers a short walk through Union Terminal, Triple Underpass and Main Street. Put **How to read the Atlas** next to that walk. Provide search and a compact subject directory for returning visitors. Rotate the walk editorially while keeping subjects at their permanent addresses. Keep release notes and development progress off Home.

## One index, many connections

| Branch | Contents | Example of deeper nesting |
| --- | --- | --- |
| Home | Guided walk, subject directory | |
| World Map | Full-page workspace | Year, layers and selected feature are view state |
| Physical world | Buildings, Streets, Intersections, Bridges, Railroads, Stations, Yards, Terrain | Streets › Main Street › Houston – Record |
| Plans & systems | Routes | Routes › Sunbeam |
| Photographs | Picture collection | Photographs › Kirby Building |
| Reader’s guide | How to read the Atlas, Reading the evidence, How Dallas fits together, Glossary | Expandable contents and links to sections |
| Coverage | Audit only | Group › measure › outstanding records |

**Classify the subject of the entry.** If you can point to it on the ground, put it under Physical world. If it describes how people organize or use those things, put it under Plans & systems. The track, station and yard are physical. A route that uses them is a service. If timetables or operating rules eventually get their own catalogues, they belong with routes. Photographs are a reference collection that can document either branch. A photograph of a station links to that station without sharing its classification.

Keep the search button in the sticky header. The World Map entry in the index opens the full workspace. Reserve the center for breadcrumbs and page-specific material, including controls that focus the map on the current subject.

The index uses disclosure buttons beside real links. Open the active branch automatically, allow several branches to stay open, preserve expansion choices and keep the current row in view. As catalogues grow, add letter or route-number ranges inside the tree for fast scanning. These ranges are navigation conveniences and never enter published addresses. On narrow displays the index becomes a dismissible panel. Give the evidence panel the same widths, dividers, controls and keyboard behavior on the opposite side. Let only one occupy a phone screen at a time.

Breadcrumbs and the page title form one heading. For example, **Atlas › Plans & systems › Routes** sits directly above **Sunbeam**. The last line is the sole H1. A train reached through a station still belongs to Routes. Back restores station scroll position, selection, filters and keyboard focus. “Stations” and “Buildings” differentiate two entries with the same name. Search should show the type, address or endpoints, and accept aliases and record IDs.

Keep physical hierarchy separate from geographic coverage. A named East or West section can sit between street and block. A mapped range such as Houston to Pearl is a description of coverage, never an invented Downtown section. A station owns passenger facilities and calls. A yard owns track arrangements and movements within its limits. Approaching railroads terminate at explicit handoffs. Connections link across these boundaries. A station may occupy a building that has its own address and evidence.

## Two ways of reading the same entry

| Surface | Immersive, default | Audit, opt-in |
| --- | --- | --- |
| Main Street | “The roadway is 52 feet wide.” | Keep 52 ft in place. An annotated value opens the evidence for that width. |
| Union Terminal | “The Sunbeam leaves from Track 8 for Houston.” | Select the track assignment to inspect the timetable and operating assumptions. |
| World Map | 1947, Compare, 2026 | The same map, plus source dates, gaps and geometric tolerances in the drawer. |
| Missing reading | Omit the unsupported field. Preserve a meaningful zero. | Explain missing, conflicting or superseded evidence. |

Write from March 1947 in the present tense. Review generated labels, chip text, descriptions, alternatives for screen readers, search snippets and image captions along with visible prose. Remove project jargon, verification status, research caveats and build language from ordinary reading. Keep necessary credits. Use explicit calendar years for comparison and dated photographs. Avoid “modern” in published interface copy and avoid “future” except for the single invitation in the reading guide.

Start each new visit in immersive mode. Preserve Audit within the visit and across Atlas navigation. When switched off, dismiss the drawer, remove audit-only filters and entry points, and retain the reader’s position. A direct link to **Reading the evidence** remains readable with Audit off. Omit all links to it from search, navigation, related cards and guide contents in that state.

Use a green underlined action for evidence, amber for probable or inferred information, and a red text badge for unknown or disputed claims. Preserve the actual status word beside the color. Tooltips summarize. The drawer provides the full explanation, accessible on touch and by keyboard. Anchor it to a specific claim and show the subject and field at the top. Start with the relevant accordion open. Offer **Record**, **Measurements**, **Sources**, **Conflicts** and **Change history** only where useful. In comparisons use **Reading | Model | Historical | Δ**. Define Δ as model minus historical and keep confidence attached to the historical value. A matching inferred width does not establish historical verification.

## Cards and motion

**One card represents one entity. A page brings cards and other material together.** A large card holds the entity’s picture, name, identifying text, simple key-value facts and actions. Scalar values, counts and short comma-separated values are welcome. If an item needs its own fields, link, or controls, give it a place in a separate section on the page.

Keep cards flat at every size. Never put another card, a bulleted or numbered list, a table or a collection of cards inside a card. Put maps, diagrams, timetables and related collections alongside the primary card on the page. Only the selected entity takes part in the card transition. Surrounding sections appear after it settles.

For example, Dallas Union Terminal’s main card can say “43 train calls” and “22 services.” The Calls section below it presents all 43 occurrences as small cards. Each call can show its direction and track. The map opens between the station card and the related sections.

| Size | Use | Interaction |
| --- | --- | --- |
| Main · large | Full-width summary of the page’s primary entity, with its gallery and simple facts. | Always show translucent arrows and dots for multiple slides. The picture opens the lightbox. |
| Catalog · medium | Browse a collection. Retain the title, picture and distinguishing facts. | Keep dots visible. Reveal arrows on hover, focus or focus within. Use swipe and touch-friendly controls on touch devices. The body opens the entry. |
| List · small | Calls, connecting streets, buildings, search results and other related subjects. | The whole surface opens the entry, including its picture. No gallery controls. Include contextual facts such as destination and track. |

Use the small card by default for related records. Keep navigation links, ordered instructions, timetables, measurements and source citations in their native formats. One call is one occurrence of a service at a station. Union Terminal has 43 calls across 22 services. Reuse the service portrait and link, while retaining direction and track on each occurrence.

Retire the route flip. Keep the selected card, picture and title visually continuous. Fade siblings in the first 140 ms. Move and resize the shared elements over about 440 ms, then reveal supplemental content over 220 ms. Keep masthead, panels and floating map stable. Reverse to the originating occurrence on Back. Never wait for animation to fetch data or enable interaction. Reduced motion and unsupported browsers go directly to the destination. On a deep link there is no originating card to animate.

The lightbox is the only place to print the full caption. Keep credit and licensing available, support previous, next, dots, arrow keys and Escape, and return focus to the same picture. Omit controls when there is only one image. Give each image a stable role and ID. Save the last choice by subject ID in local storage across sizes, pages, sessions, themes and reading modes. A catalogue-wide command writes a one-time choice to each compatible record, including off-screen records. Leave unsupported records unchanged. Individual adjustments take precedence immediately. Missing media falls back to the primary image. Provide a reset to editorial defaults.

## One World Map, four presentations

The World Map is the geographic model underlying the game. “1947 map” is its short name when contrasting years. **Explorable area** and **city limits** remain separate layers and concepts even where their outlines coincide.

| Presentation | Best use | Example |
| --- | --- | --- |
| Full page | Start with geography, search or compare a district | World Map in the index |
| Embedded | Check one location or a small set without losing the paragraph | Map here on Main Street |
| Floating | Keep geography beside related entries | Follow the Sunbeam from its station to its railroad |
| Pop-out | Keep a map on another screen | Compare the yard diagram with its approaches |

A single map session owns camera, year pair, comparison position, layer visibility and selection. Floating and pop-out views retain their position across reading. Following a link leaves the map alone. An explicit map action refocuses it. An embedded view should borrow the same settings and restore a pinned view when dismissed. Pop-out transfers the session to a real window, Pop in returns it, and blocked windows leave the working map in place. The desktop floating window has four resize handles, a draggable title bar and no backdrop. Constrain it to the viewport after resizing. On phones it covers the screen and closes back to the same reading position.

Use **Map here** and **Float map** on entries. Reserve the full page for deliberate navigation. A selected map feature offers a small linked card and a location marker. Keep detailed stories, diagrams and source tables in their entries.

### Cartographic contract

Use one palette and one layer specification keyed by feature class. Resolve both yearly sources into those classes. Share projection, scale thresholds, label priorities, line caps, casing, typography, selection halo and collision rules. Keep camera and layer switches fixed while the divider moves. Missing data stays absent with coverage described in Audit. Label each year explicitly. The live comparison year is the year of viewing unless a dated snapshot is selected. Disclose source vintage separately. Do not imply a synchronized survey.

| Layer | Both years | Initial zoom behavior |
| --- | --- | --- |
| Ground, water, parks | Parchment, muted blue, sage | Continuous from regional scale |
| Roads and streets | Ivory, width by class and physical width | Major routes first, local streets at district scale |
| Railroad | Slate, paired lines and ties at close range | Corridor first, individual tracks at yard scale |
| Buildings | Warm stone footprints | Begin at zoom 14 |
| Names | Dark green with an ivory halo | Major places first, street names from zoom 14 |
| Selection | Brick red, light casing, clear endpoints | Fixed screen-space emphasis |

Light and dark change the website, panels and map controls only. In dark theme, use iron gray for page, masthead, navigation, drawer and card surfaces. Reserve green for interactive accents and copper for labels. Map tiles, labels and highlights keep the same colors. Compare screenshots at identical coordinates for each year, divider position, theme and zoom threshold. Check sparse 1947 areas separately from alignment errors. If the comparison cannot load, keep 1947 usable and explain the failure.

## Guides

Each page is a linear article with expandable contents, linkable headings and embedded examples.

- **How to read the Atlas** introduces the index, breadcrumb, cards and maps. “Switch on Audit mode at the foot of the index to uncover hidden insights from the future.”
- **Reading the evidence** walks through the color key, drawer and Main Street length comparison. Direct access remains available in either mode.
- **How Dallas fits together** pairs labeled relationship diagrams with live examples. Add cardinality and ownership detail for auditors. Illustrate how many services can use a railroad and how a block connects two intersections.
- **Glossary** defines actual concepts and preferred Atlas wording. Preserve proper names such as a company’s use of Railway. Distinguish railroad, route, station, terminal, yard, block, section, explorable area and city limits.

## Migration after Phase 09

| Stage | Work | Release check |
| --- | --- | --- |
| 1. Site shell | Adopt the home page, canonical registry, index, breadcrumbs, search, themes and guide pages around the current renderers. | Every existing bookmark resolves, including map, block, railroad, station and yard links. Back restores position. |
| 2. Editorial pass | Separate assertions from claims and sources. Move coverage, uncertainty and contributor tools behind Audit. | Check every collection, entry, map label and search result in both modes. Retain working comparisons and direct guide links. |
| 3. Cards | Start with Routes, Union Terminal calls and Main Street buildings. Migrate gallery roles, shared transitions, keyboard focus and bulk selection. | Keep existing timetables, inspection views, 3D models and diagrams usable. Test repeated calls, touch, reduced motion and reload. |
| 4. Map | Integrate the shared map session into the existing renderer. Add the four hosts, shared style rules and map-to-entry cards. | Verify coordinate registration, layers and zoom in both years, offline fallback, pop-in, blocked windows and small screens. |
| 5. Separate deployments | Prepare public Atlas and Project builds, isolate the game PWA, test closed beta access and publish redirects. | Test anonymous Atlas links, gated game downloads and authorized offline play. Preserve old /atlas/ fragments and the game return path. |
| 6. Independent applications | Replace the game’s embedded Atlas with a native game map. Share world data and rendering code. | Build and exercise each application with the other website unavailable. |

## Stage 6 implementation steps

The game and Atlas are peers. Each owns its document, interface, navigation, startup, updates and offline policy. Cross-site actions are ordinary links. Neither application mounts, caches or boots the other.

1. **Trace dependencies.** The standalone game used to serialize the entire reader. Hosted play downloaded it into a frame. The frame interpreted game messages for live position, walking, service selection, time, window management and boarding. The Atlas shipped both navigation systems and replaced the old one during startup.
2. **Extract shared sources.** Compile world geometry, transit schedules and registration from common data. Share map drawing, layout, search and projection. Keep articles, evidence, galleries and comparison controls in the Atlas. Keep player state, input and trip actions in the game.
3. **Mount the game map.** Preserve full, split, floating and companion views. Use a local component with scoped styles, live scene updates and direct callbacks. Keep map controls usable offline.
4. **Remove the frame protocol.** From the title, Atlas navigates to the reader. During play, R and View in Atlas pause play and open a separate tab. Preserve the game session, support old bookmarks and handle offline or blocked navigation.
5. **Render the website shell immediately.** Deliver the global header and sidebar in the original HTML. Initialize the tree and current article in place. Retire the former tab bar.
6. **Separate delivery.** Build either target from shared sources. Give each its own runtime assets and cache lifecycle. Keep the game PWA and beta gate confined to Play. Retain a combined local build for convenience.
7. **Verify isolation.** Deny all requests to the other application in each direction. Exercise startup, navigation, map operations, pause and return, offline play and direct Atlas links. Inspect generated files for frames, bundled pages and unintended cross-site fetches.

For launch, prefer canonical paths such as `/stations/ST-001` and `/streets/RD-001/S001`. Keep the current hash reader as a compatibility adapter. Convert old fragments in the browser before redirecting. Keep attribution, photo permissions, public export checks, the original regression suite and rollback builds in the release checklist.

## Scope of this preview

Run `node atlas/site/build.mjs` after generating the current Atlas. Open `reports/atlas-website.html`. With Playwright available run `node atlas/site/check.cjs` and add `--online` to exercise live comparison tiles. The HTML and screenshots are local reports. Source is in `atlas/site/`. The shipping build is unchanged.

The sample adapts 435 entries. It uses real plates, route paths, a subset of the evidence and two embedded photographs. Cards with no second illustration can use a locator or close-up. The sample shows representative relationships and compact summaries. The standalone Atlas retains the specialist inspectors, timetables, 3D views and coverage workflow. The relationship illustrations are simple linked diagrams. The two preview map renderers demonstrate shared colors and controls. Exact label placement, road classification, zoom parity and 1947 coverage still need production work. The 2026 comparison uses live OpenFreeMap data and requires a connection. The local HTML keeps thumbnail choices in the browser where storage is available.

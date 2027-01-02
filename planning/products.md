# Portal, Game, Atlas and Workshop

[Planning index](README.md) · [Alpha exit criteria](closed-beta.md) · [Workshop design](workshop.md)

## Product decisions

These are the target experiences. Existing deployments and internal host keys may use earlier names. Use **Portal** in place of the old public label **Project**. The shared header on Portal, Atlas and Workshop offers Portal, Game, Atlas and Workshop. The Dallas 1947 identity returns to Portal. Explain each destination on Portal and offer a contributor path to GitHub alongside a direct repository link.

**One canon, independent presentations.** Generate versioned, audience-specific datasets from the same accepted revision. A player inspecting 605 Elm gets an in-world description, storefront details or a game interaction appropriate to the period. Atlas can describe the evidence and explain why a modern palette was chosen. Workshop can compare revisions and invite review. No destination needs to load another site's UI to obtain the facts.

| From | Allowed experience |
|---|---|
| Portal at dallas1947.com | Common header, descriptions of all destinations, project news and ways to contribute. A global Game link launches the normal game entry. |
| Atlas at atlas.dallas1947.com | Common header, modern editorial voice, direct evidence and relevant qualifications. Contextual links to Workshop and GitHub. An entity need not have an article. Keep detailed records discoverable without crowding the index. |
| Workshop at workshop.dallas1947.com | Common header, review tools, work queues, handbook and training. Link to Atlas records and GitHub changes. Use independent scene previews inside Workshop. |
| Game at play.dallas1947.com | No global header. The title screen may link to the Atlas entrance. In play, retain the player in the game for maps, transit, guide entries and place interactions. |

**Navigation invariant.** The two Game–Atlas exceptions are the Game title's Atlas link and the common header's normal Game launch. No contextual launches, position transfers, browser popups, hidden redirects or task links into live play. Test with keyboard, controller, pointer and touch where supported. Check generated templates, help text, accessible labels and legacy routes as well as visible buttons. The public sites share navigation among themselves and easy access to GitHub.

**Portal news.** The blog feed is required. The preferred implementation is to publish in a Dallas Urbanists Substack section named Project 1947. At build time or in a scheduled static refresh, select only eligible public section posts. Render title, date, safe excerpt and link with the Portal's own layout. Verify with one section post and one unrelated post. Substack documents publication RSS and sections separately. Validate a dedicated section feed before relying on it. If metadata cannot isolate it, keep an approved index of post URLs in Git. Cache the last good list and keep a direct section link when refresh fails.

**Atlas.** Retire global Audit mode after routing technical capabilities into Workshop and making source details available in ordinary reading. Remove the blanket March 1947 present-tense requirement. Clearly distinguish historical findings, contemporary observations, disputed interpretations and editorial choices. Preserve useful stable record links. No separate manual copies of facts in Atlas. Author prose in the knowledgebase with declared dependencies on factual inputs.

**Roadmap.** Retire the old page, navigation, categories, hierarchy, progress weights and inherited planning assumptions. Preserve an archival snapshot in Git. Classify each input as reusable evidence, canon, implementation dependency, historical review, generated output or obsolete presentation. Migrate reusable data with source IDs and uncertainty. Repoint consumers and compare outputs before removing old paths. Plan future work from the Alpha exit criteria.

## Where a feature belongs

Decide by the action a person is taking. The same building, street or source can legitimately appear in multiple places.

| Question or activity | Primary destination |
|---|---|
| What was on this corner? Where did this alley lead? | Atlas article or map |
| What is the source? How confident are we? Was this an editorial choice? | Atlas evidence panel, beside the claim |
| Which exact features does this article refer to? | Expandable Atlas details or direct permalink |
| Is the historical assertion supportable? | Workshop evidence review opened from that assertion |
| Does the model match canon, and which revision changed it? | Workshop model comparison |
| Does a curb align across the intersection? Is the traversal check current? | Workshop street inspector |
| How do we conduct research, change canon or publish a release? | Workshop handbook, generated from versioned governance |
| What is ready for review, assigned or blocked? | Workshop work queue |
| How do I change the engine or database importer? | Workshop developer guide leading to GitHub |

**Atlas rule.** Keep sources, qualifications and consequential differences visible where readers encounter the claim. Offer “Why we show it this way” for a representation. Follow with “Suggest a correction” or “Review in Workshop.” Avoid requiring a global mode to access basic evidence.

**Discovery rule.** An entity can have a stable URL without needing a top-level card. Surface historically meaningful intersections and alleys through stories, maps and related articles. Group ordinary component records beneath the relevant street or building. Retain exact ID search, an explicit detailed-records filter and existing bookmarks. A sparse record should still explain its context. Keep detailed reading accessible without a contributor account.

**Transition rule.** Preserve existing Audit mode until each capability has an equivalent destination. Test legacy links, current selection, map position, focus, Back behavior and mobile access. Retire the switch only once both destinations work independently.

## Existing behavior to migrate

At [the planning baseline](https://github.com/DallasUrbanists/dallas1947/tree/89908d34b51836cefec5c7ce1280f529ed4ad358), [map guide](../src/map-guide.js) and [transit](../src/transit.ts) have in-play Atlas actions. The [website plan](../docs/atlas-website.md) describes that behavior and an earlier voice rule. Update interfaces, copy, tests and older guidance together when implementing the new decisions.

The [build](../build.mjs), [street inventory](../atlas/street-inventory.mjs) and [shared map](../shared/map-build.mjs) use Roadmap data. Preserve those inputs through migration, with no obligation to retain the obsolete planning UI.

Feed references include [Substack sections](https://support.substack.com/hc/en-us/articles/360060687771-How-can-I-create-multiple-newsletters-or-podcasts-under-one-publication) and [publication feeds](https://support.substack.com/hc/en-us/articles/360038239391-Is-there-an-RSS-feed-for-my-publication).

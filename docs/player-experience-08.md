# Player Experience 08 · Location-based actions, historical information and conversations

Private cumulative review, December 30, 2026. Continues `de4269e` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-08-qa.txt)

## Review

Open Places from the game menu or Explore on foot from the title. The two walking sections remain Downtown and More places. Search for Skillern’s, Fair Park, Magnolia or Neiman Marcus. Select a result to visit, pin it during play or inspect the map. Specific cards offer the clock, Pegasus or window browsing. At the soda fountain, talk to Ruth, ask about the streetcar and order a cherry phosphate.

## Integration

The place list joins neighborhood starts to existing Downtown guide destinations. Some buildings have separate entrances or viewpoints. The new place cards use original visit handlers and share historical text with the relevant street actions. Additional interpretation appears under More history. The source register retains archival identifiers. Ruth’s responses now receive focus, and the existing character and one-time soda behavior remain. The legacy Downtown guide continues to offer its block diagrams.

## Verification

The simulated checks validated 211 finite coordinate pairs, history, a Fair Park pin without moving the player, Neiman Marcus windows, conversation, the order and landmark sheets. Map and HUD regressions passed. In the existing browser tab, searched Skillerns without punctuation, inspected the drugstore and its history, followed its map link, returned to search and found Fair Park. The browser save remained on Belmont. The shop dialogue was tested in the packaged simulation. Individual entrances were not all walked in the browser.

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74891314 bytes. SHA-256 `396e2ebe08441004575943ef1503979fe565d410cc25706679674aa1d37cd9c6`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.

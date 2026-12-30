# Player Experience 11 · Independent review and final refinement

Private cumulative review, December 30, 2026. Continues `b0909d2` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-11-qa.txt)

## Review route

- On foot, press N or use Nearby departures in Transit. Select a stop and choose Set destination to keep walking. Use the HUD destination to inspect the map and clear it. Meet at stop changes time and location explicitly.
- Aboard a scheduled service, use Journey or N. Open a connection to compare times, then go Back to the same ride. The city map stays optional. Resume returns directly to play.
- For local history, open Places, search for Magnolia and open History. Explore on foot keeps the title screen’s Downtown and More places sections.

## Independent review after 10

The costliest unnecessary interruption was opening a full map for a short decision. A small departures list now shows the next scheduled call at the nearest eligible boarding point per direction. It shows up to eight options within a mile for the next hour, ordered by distance as on the map. The map also includes services with no departures in this window. At Myrtle and Lenway, ordering the foot list by time initially put a departure 3,214 feet away above a connection 117 feet away. On foot, distance now takes priority, with time breaking ties. Onboard transfers keep the tighter 500-foot radius and six-result limit. Both use straight-line distances. Walking time, street crossings and the ability to make a connection are unknown.

In play, the paused street stays visible beside the travel panel or above it on narrow screens. Hiding inactive HUD controls removes duplicate journey and seat actions. Places and Transit sit together under Map, with time and preferences grouped separately from returning to the title. The compact departure rows give the line, stop, distance and time. Existing Help, optional history and the study Atlas hold the longer explanations. The short Downtown and Track 1 rides, the B shortcut to the Downtown block guide and the stations board retain their specialized controls.

Selecting a stop in the timetable can now set a destination without moving the player. Places, timetable, HUD and map share that destination. This also fixes a stale map pin after a change outside the map. The map waits for its first view before revealing it, with a short return fade and a reduced motion exception. The interurban lines shortcut now opens the game timetable. A resize during a pause requests one redraw with the existing camera and clock. The game continues to pause for planning so a departure cannot be missed while reading.

## Checks and limitations

- Rebuilt the packaged game and ran the cumulative suite. The new regression checks detected the legacy interurban redirect and the time-first foot list against the preceding builds. The final log includes the complete run and additional checks. Packaged simulation covers a paused resize, distance ordering around midnight and during the day, pinning and clearing, 109 sampled boardings and 81 connection returns. Desktop and touch profiles each open 81 services and 211 places, inspect the map and return. The map also checks 13,944 scheduled entries across the game day choices.
- In the same local browser tab during this pass, continued Belmont, set Myrtle at Lawrence as a destination from a timetable, opened that destination from the HUD and cleared it. The first resize test cleared the canvas and an immediate click after resetting the viewport dismissed the transfer sheet. After the redraw change, verified the scene at 390 × 844 and 844 × 390. Back on the settled landscape screen restored focus to the Myrtle connection. Reset dimensions. Stepped off the vehicle at Myrtle and Lenway, used N, checked the 7:20 PM connection, compared both platforms on the map and returned. On the final build the first two results were Belmont at the stop and Myrtle 117 feet away. All services and Nearby departures returned to the same selection without adding an extra Back step. No browser console errors were observed. Testing advanced the saved game to 7:06 PM on foot at Myrtle and Lenway.
- Over 100 warm batches of eight pairs of service and place queries on this build, the median was 0.47 ms and the 95th percentile was 1.04 ms. Each batch yielded 669 matches. These measurements exclude rendering. The recording renderer and simulated touch controls do not establish real phone performance, physical multitouch usability, screen reader behavior or a frame rate. Scheduled transfers and the overnight handling of arbitrary real-world calendars still merit field review. The broader historical research and geometry limitations remain those of the [expansion audit](expansion-11.md).

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74901008 bytes. SHA-256 `fdad0e858b220847dca04504484c0e1bda885cdabbc2bbb63b6662c5f43d7051`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.

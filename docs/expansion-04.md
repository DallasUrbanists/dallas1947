# Expansion 04 · Texas Electric Railway · Denison

Cumulative with the integrated Atlas and Belmont–Myrtle. Branch only. Main baseline 6d037c8 (Atlas 85). The separate Atlas 86 and 87 work has not reached main at this check.

## Ride

Choose an experience → Texas Electric · Denison meets a northbound interurban at the Dallas terminal. Use E or the action button to board and sit. X steps off while the doors are open. N opens the passenger timetable aboard. M shows the live game map. Select a trip in the embedded Denison pamphlet and use Meet car or Meet arrival to change time and move to the yard.

Leaving Dallas starts aboard 48 seconds before the crossing. Return to Dallas starts on the inward run four seconds inside the line. These are entry points into ordinary timetable runs. The latter grants a ride without adding a fictitious stop. The passenger list has one Dallas call. There is no opportunity to alight between departure and the line.

## Evidence and interpretation

- Existing Atlas service record, D55, D56 and D121. The terminal reconstruction also draws on D258 and D259 through the E5E model. No new evidence or register allocation. The March 1947 operating sheet and actual movements are unverified. The departure pattern, intermediate timing, dwell, capacity, boarding rights and assignment of equipment are estimates.
- Atlas 85 supplies 16 starts each way on each of the three days. Typical uses the same pattern separately. Dallas departures run hourly from 6 AM through 9 PM, Denison from 6:30 AM through 9:30 PM. The 185-minute model gives Dallas arrivals through 12:35 AM the next calendar day. The Friday carry-in uses the opening pattern as a Thursday estimate. The end-of-week handoff uses repeating service. The shared weekend data stays intact. Gameplay replaces its unrelated illustrative Denison movements and calls, including the terminal board. Other services retain their own clocks.
- The railway control comes from Texas Electric · Denison. The earlier schematic terminal tie cut across the parcel grid. The inferred connection runs west from the open yard, north to Jackson, east and then north to Pacific before joining the rail trace. The game and the Atlas route use the same spine. Street positions were adjusted for clearance. The Atlas offsets have no role in the physical tracks. Regional geometry beyond Richardson stays schematic.
- Two parallel running tracks are an operating assumption for opposing trips. The car uses the existing passenger rail body system with a longer body, revised truck centers and entrance, Texas Electric lettering, signs and maroon and cream paint. It is an approximation, without a verified series-specific interior or herald. Road crossings, junction conflicts, pole clearance, yard switching, track count, vertical profiles, waterways and bridges require further review. Generated lots and shade trees are sparse placeholders on flat ground. No new pedestrian district opens along the railway.
- The physical line extends to Richardson. The speed envelope limits the yard and street approach to 8.2 m/s, open line to 20 m/s and acceleration to 0.8 m/s², with curvature constraints. Slack is spread without raising those limits. The 27-minute allowance includes 30 seconds at Richardson. Timetable interpolation continues beyond Richardson. Thirteen northbound cars per day retain identity into southbound trips following a 25-minute Denison layover. Remaining equipment enters or leaves service at a terminal. Dallas staging uses separate arrival and departure tracks and short platform windows. Full yard circulation and remote scenery remain open.

## Crossing and recovery

All seven municipal rings contribute exact edge intersections. Interval classification discards tangencies. The vehicle reference station crosses at 7.885 miles, about 17 minutes 12 seconds from departure. The warning uses 43 seconds of remaining run time. A time step spanning an exit still triggers the return. The vehicle proceeds independently. The clock holds during the 250 ms close, opaque relocation and 390 ms opening. A minimum 200 ms and three destination render passes precede opening. The platform check excludes moving vehicles, shed posts and points outside Dallas. The open passenger passage is a fallback at the same station. Additional services will need their own platform candidates and safe fallback tests.

## Verification

- Run `npm test` for the cumulative suite and `node tests/standalone.cjs --denison` for the packaged benchmark after building. The generated coverage matrix tracks all 81 cards. The standalone Atlas remains independent.
- Geometry and simulated renderer checks cover 6,362 half-second positions, 128 terminal calls, 64 outbound boardings, 52 linked turns, overnight operation, test rings with holes and re-entry, mesh creation and disposal, both directions, seating, map tracking, warning timing, opacity and safe return. Static street samples and lot screening do not certify swept-body clearance.
- ChatGPT in-app browser, embedded WebGL. Selected Sunday 2 PM, met the car at 1:59, boarded and sat, verified the map vehicle and unchanged countdown on close. Rode the final 48 seconds separately. Confirmed warning, standing return at 2:17 and working controls. No full-length real-time ride, physical phone test, frame-by-frame visual capture of the blink or performance certification.

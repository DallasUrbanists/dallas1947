# F009 · Tower Petroleum from above Elm

## One print, two sizes

[UNT Media Library, Spotlight on North Texas, Irby-038](https://texashistory.unt.edu/ark:/67531/metapth1034255/) (ELM005) records an unknown photographer and creation date. August 3, 2018 is the catalog addition. Use the complete 300 × 369 version, including its border, in place of the 48 × 60 thumbnail for measurement. Both are preserved privately. [Paula Bosse, May 9, 2021](https://flashbackdallas.com/2021/05/09/showtime-on-elm-street/) (ELM114) discusses the same print. [Portal policy](https://texashistory.unt.edu/about/portal/policies/) provides no item-specific release. Keep the photograph and its thumbnail off the public site pending permission.

Look west from above Elm near Harwood. The long exposure streaks run toward St. Paul. The near theatre blades stand to the right on the north side. The projecting T of the department store is across the road on the left. Compare the higher sight line, visible canopy tops and traffic trails with [F007](photogrammetry-f007.md) and [F008](https://www.loc.gov/resource/ppmsca.09600/). F009 is a different view. Neither their catalog dates nor similarities in lighting date it. The second Rothstein record (024577-D) could not be checked and contributes no independent date.

## Reading across sheet 10

- A10-P08, Majestic Theatre, 1921–23 Elm. THE roundel, descending letters and shaped canopy. A10-P05, Melba, 1911–13 Elm. The radial crown is lower and farther away. Rear auditoriums do not need new geometry.
- B10-P01–03, Titche-Goettinger. The short crossbar and descending letters match the departmental sign in F007. The large foreground wall belongs to another premises. The distant light with a peak at (82,196) is probably the Palace at 1623–25 Elm (A8-P15–16). Bosse identifies it and F007 shows the same order. Require a sharper scan before reading letters or identifying the smaller signs beside it.
- B10-P09, 1920–22 Elm. The left margin cuts through a HOTEL board opposite the Majestic Theatre. Bosse identifies the Majestic Hotel. The [1944–45 hotel listing](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1770/) (ELM038) has an unclear suffix at 1922. Compare [Askin’s at 1922](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3525/) (ELM021) and the [street list](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1251/) (ELM046, prior transcription, live page unavailable). Mark the probable site. Do not reconstruct the exact entry, wall advertisement or rate from this fragment.
- A10-P03, Tower Petroleum, 1901–09 Elm. The east wall rises just west of the Melba. [SAH Archipedia](https://sah-archipedia.org/buildings/TX-02-DS21) (D484) dates the office tower to 1931 and describes two setbacks. The east return is distinct from the St. Paul elevation. F009 shows pairs of narrow openings along the Elm end, then an uninterrupted surface toward Pacific. Arthur Rothstein’s January 1942 negative 024576-D (D26 / ELM003, F008) shows the same pairs, one opening below the upper band and five small apertures across the crown. The F009 border cuts off the crown. The illuminated patch lower down cannot establish the Tower program.

## March 2 model and checks

In src/towers-nine.ts keep the 70.104 m survey height, both existing setbacks and all four base edges. On edge 1 only, replace the repeated ornamental street elevation above the base offices. Retain existing floor levels. Put the two stacks at 13.2% and 24.4% of the wall depth measured from Elm, with a single opening below the five crown lights. The main pair in the print is near columns 155 and 164 across a projected wall from roughly 145 to 211. The pattern is probable for 1947. Widths, spacing, concealed lower rows and lighting are inferred. No change to the entrance, rear auditorium, neighboring roofs, collision or transit data. The Elm test projects vertices into the surveyed frame on all tiers, checks the two matching sets of pane edges and five crown positions, and rejects decoration on the blank field.

## Registration

Fit the Majestic disk and sign centerline, Melba horizontal location and south edge of Elm. Long light streaks suggest a vanishing region near (52,203). Uprights are nearly vertical. The elevated camera in cameras.json uses projected (1241,156.6), eye 16.9 m, yaw −1.29, zero pitch, shift (+0.108, −0.098), vertical field 49.9° and horizon 54.9%. The camera is illustrative, with no claim to a particular room. High at 20:00 supplies night lighting. The 1200 × 1476 render shares the paper aspect. The border has no game equivalent. All fourteen captures use the standalone hash recorded in cameras.json and Mesa GLES with the game sign atlas.

| Cue | Print fraction | Model at 300 × 369 | Approximate delta in px |
|---|---|---|---|
| Majestic circle | .703, .420 | 210,154 | −1,−1 |
| Majestic tip, held out | .703, .713 | 210,263 | −1,0 |
| Melba crown, held out vertically | .517, .523 | 155,202 | 0,+9 |
| Titche crossbar, held out | .200, .545 | 60,191 | 0,−10 |
| Tower pair midpoint at y=98, held out horizontally | .533, .266 | 160,98 | 0,0 |
| Top of near canopy end, held out | .807, .818 | 251,295 | +9,−7 |

Readings are approximate to several pixels. The modeled crown fits inside the frame unlike the print. The hotel roof and other near south-side elements differ, and the distant Palace is not resolved in the render. Keep the survey fixed. Seek the full scan and a dated east elevation before revising the setbacks or assigning the camera to a building.

# How close is AARON to running in JavaScript?

**17 December 2026 · 0 of 2 reference paintings match from a seed and configuration.**
The viewer works and the provisional generator makes original AA files.
It still uses substitute rules for composition, figures, palettes and painting.

| What JavaScript receives | Verified result |
|---|---|
| Original palette and every writer call | 2/2 complete files match byte for byte, covering 61,273 calls |
| Recorded visible paths, colour bases and one random alignment per recording | 32/32 consecutive intervals match across four recordings, including 49 colour changes and 4,205 bytes. No unpainted lengths supplied |
| Incoming map, bounds, brush width, colour base and aligned RNG | Seed 5678 completes its first fill. All 70 stroke calls, 8,206 bytes, 2,518 draws and the final map match |
| Recorded paths and local fill values, seed 5678 | 4,235/4,235 stroke-start searches match, including 16,798 individual scans |
| Incoming map, bounds, brush width, colour base and aligned RNG | Seed 1234 completes its first fill. All 19 stroke calls, 215 bytes, 101 draws and the final map match |
| Labelled patch, form bounds and count, background cells, colour and aligned RNG | JS derives both fill maps and all 9,181 intervening changes. 128 stroke calls and 17,439 bytes match on seed 5678 |
| One incoming map per fill and frame bounds | 89/89 outlines and 1,344/1,344 band row pairs match. 934 bands have no pieces |
| Same inputs, both paintings at 768×1080 | All 795 boundary paths match in order and direction, including 41,330 points across split and later bands |
| Incoming fill frames, seeds 1234 and 5678 | 240/240 fallback searches and resulting maps match |
| Assigned form colours and recorded picks, seed 5678 at 768×1080 | 2,888/2,888 screen colour writes match across 3,697 calls. Three more writes come from HUE outside those calls |
| Seed and fixed 320×480, 148-colour profile | 0/2 complete files match. Both differ at palette entry 0 and outline command 0 |

**Next step.** Trace the rest of the form after its second painted region.
Then supply a form and generate its paths, paint the complete scene, and
replace the captured scene with the original planning and geometry rules.
The final test is generation from fresh seeds without any recorded decisions.

One of five milestones is complete. The other four include most of the
generative work. The 37 routine names with 38 bounded comparisons and the
1,347 inventoried names cannot tell us what fraction of the engine is done.

Run `node research/tools/check-generator.mjs` from the repository root.
Add `--local` for the archived full-file replay and first differences.
[Measurements and limits](research/progress-report.md) · [Active plan](research/execution-plan.md) · [Prior report](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/progress-report.md)

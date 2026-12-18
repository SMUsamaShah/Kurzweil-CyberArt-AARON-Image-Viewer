# How close is AARON to running in JavaScript?

**18 December 2026 · 0 of 2 reference paintings match from a seed and configuration.**
The viewer works and the provisional generator makes original AA files.
The standalone generator still uses substitute rules. The separate JS painter now reproduces all brushwork for three supplied scenes.

| What JavaScript receives | Verified result |
|---|---|
| [Seed 456069, 640×480](research/progress-report.md#whole-scene-brushwork) with scene inputs and four additional random advances | 46 forms, 2,552 paths and 247,454 paint bytes match. All three Canvas exports match their originals |
| [Seed 1234, 768×1080](research/progress-report.md#whole-scene-brushwork) with scene inputs | All 60 forms, 2,066 paths and 407,907 paint bytes match. The first 54 vectors also match from supplied vertices |
| [Seed 5678, 768×1080](research/progress-report.md#whole-scene-brushwork) with labelled maps, forms, feature geometry, colours and RNG offset | All 77 forms, 3,697 paths and 365,155 paint bytes match. Adding the original palette and outlines gives an identical 421,562-byte AA0 |
| Original palette and every writer call | 2/2 complete files match byte for byte, covering 61,273 calls |
| Recorded visible paths, colour bases and one random alignment per recording | 32/32 consecutive intervals match across four recordings, including 49 colour changes and 4,205 bytes. No unpainted lengths supplied |
| Incoming map, bounds, brush width, colour base and aligned RNG | Seed 5678 completes its first fill. All 70 stroke calls, 8,206 bytes, 2,518 draws and the final map match |
| Recorded paths and local fill values, seed 5678 | 4,235/4,235 stroke-start searches match, including 16,798 individual scans |
| Incoming map, bounds, brush width, colour base and aligned RNG | Seed 1234 completes its first fill. All 19 stroke calls, 215 bytes, 101 draws and the final map match |
| Labelled patch, form bounds, background cells, colour and aligned RNG | Two consecutive forms match on seed 5678, including 612 row scans, 358 stroke calls, 38,513 bytes and both final maps |
| One incoming map per fill and frame bounds | 89/89 outlines and 1,344/1,344 band row pairs match. 934 bands have no pieces |
| Same inputs, both paintings at 768×1080 | All 795 boundary paths match in order and direction, including 41,330 points across split and later bands |
| Incoming fill frames, seeds 1234 and 5678 | 240/240 fallback searches and resulting maps match |
| Assigned form colours and recorded picks, seed 5678 at 768×1080 | 2,888/2,888 screen colour writes match across 3,697 calls. Three more writes come from HUE outside those calls |
| Seed and fixed 320×480, 148-colour profile | 0/2 complete files match. Both differ at palette entry 0 and outline command 0 |

**Next step.** Resolve outline occlusion from geometry and derive the patch label merges. Then
replace the captured scene with the original planning and geometry rules.
The final test is generation from fresh seeds without any recorded decisions.

One of five milestones is complete. The other four include most of the
generative work. The 37 routine names with 38 bounded comparisons and the
1,347 inventoried names cannot tell us what fraction of the engine is done.

Run `node research/tools/check-generator.mjs` from the repository root.
Add `--local` for the archived full-file replay and first differences.
[Measurements and limits](research/progress-report.md) · [Active plan](research/execution-plan.md) · [Prior report](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/progress-report.md)

# How close is AARON to running in JavaScript?

**14 December 2026 · 0 of 2 reference paintings match from a seed and configuration.**
The viewer works and the provisional generator makes original AA files.
It still uses substitute rules for composition, figures, palettes and painting.

| What JavaScript receives | Verified result |
|---|---|
| Original palette and every writer call | 2/2 complete files match byte for byte, covering 61,273 calls |
| Recorded visible paths, colour bases and one random alignment per recording | 32/32 consecutive intervals match across four recordings, including 49 colour changes and 4,205 bytes. No unpainted lengths supplied |
| One fill map, frame, brush masks, indexed scene colours and aligned RNG | JS generates both edges, six more strokes and one unpainted path. All eight strokes match 2,044 bytes and the final map matches at 768×1080, seed 5678 |
| Recorded paths and local fill values, seed 5678 | 4,235/4,235 stroke-start searches match, including 16,798 individual scans |
| Map, frame, brush, colours and aligned RNG | Seed 1234 computes the fallback and closes an 11-point walk. All eight intervals match 147 bytes and the final map |
| Starting row, subframe and enclosing form bounds | All 1,344 band row pairs match across 89 fills, including 934 requests with no pieces |
| Initial fill maps and frames | 30/30 initial row pairs match. 28/30 edge sets match exactly (3,323 points). Two split shapes remain open |
| Incoming fill frames, seeds 1234 and 5678 | 240/240 fallback searches and resulting maps match |
| Assigned form colours and recorded picks, seed 5678 at 768×1080 | 2,888/2,888 screen colour writes match across 3,697 calls. Three more writes come from HUE outside those calls |
| Seed and fixed 320×480, 148-colour profile | 0/2 complete files match. Both differ at palette entry 0 and outline command 0 |

**Next step.** Recover how AARON splits outlines into separate paths and clips later bands.
Then supply a form and generate its paths, paint the complete scene, and
replace the captured scene with the original planning and geometry rules.
The final test is generation from fresh seeds without any recorded decisions.

One of five milestones is complete. The other four include most of the
generative work. The 37 routine names with 38 bounded comparisons and the
1,347 inventoried names cannot tell us what fraction of the engine is done.

Run `node research/tools/check-generator.mjs` from the repository root.
Add `--local` for the archived full-file replay and first differences.
[Measurements and limits](research/progress-report.md) · [Active plan](research/execution-plan.md) · [Prior report](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/progress-report.md)

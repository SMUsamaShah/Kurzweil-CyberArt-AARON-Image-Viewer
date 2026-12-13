# AARON execution plan

**Target one real painting first.** Use the captured post-INIT-RANDOM seed
1234 at 320×480 with 148 palette entries. Recheck 5678 at each working
boundary. Both seeds informed development. Reserve another seed for an
independent test. The [full definition of done](reverse-engineering-plan.md#definition-of-done)
also covers normal startup, supported configurations and the viewer.

## Next test

Run `node research/tools/check-generator.mjs --local`. The [baseline](progress-report.md)
matches all four eight-stroke samples with supplied visible paths.

1. Trace SCAN-FOR-START inside END-START on the isolated desktop. Begin
   with calls 10 through 12 of seed 5678 (near, distant, NIL). Determine
   which later path points are tried, and check the 235 unresolved
   nonempty width-five cases without changing the seven matched starts.
2. Check the 11-point early stop and empty paths at 768×1080 seed 1234.
   Test SAME-CELL and failed advances before extending the model. Reserve
   an independent seed to distinguish competing width/rounding rules.
3. Remove the supplied palette triple and initial previous index. Check the
   actual COLORDEX lookup and PREVDEX lifecycle against the
   [screen observations](introspection/screen-store-dispatch.md). Then
   generate the path from form and map inputs and compare the updated map.

## Completion criteria

| Milestone | Remaining test |
|---|---|
| 1. Writer replay · complete for two seeds | Retain exact full-stream state and bytes using supplied calls and palette |
| 2. Brush and freehand rules · partial | Use the measured selector in its caller. Resolve FREE-PATH stop mismatches where they affect the reference form and verify independent cases |
| 3. Complete drawing unit · partial | Start with form geometry and incoming state. Generate paths, colours, writer bytes and map changes for the form and a second case |
| 4. Paint a captured scene · open | Generate an exact complete AA0 from ordered scene and form inputs without supplied strokes or writer calls. Compare the rendering as well |
| 5. Standalone generation · open | Generate palette, plan, placement, figures, plants, visibility and geometry from seed and configuration. Match files and random state on independent holdouts |

## Keep the work focused

Use REA for a specific missing caller or operation. No routine tool upgrades,
new inventories or repeated probes without a failing case they could explain.
Keep the provisional demo separate. A useful change removes an original input,
extends a verified sequence, or narrows a reproducible failure. Update the
[short report](../progress-report.md) in place. Keep experiments in their
focused evidence files. See [operating constraints](aaron-continuity.md#operating-constraints).

[Previous plan and investigation history](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/research/execution-plan.md)

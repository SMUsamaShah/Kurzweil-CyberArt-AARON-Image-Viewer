# AARON execution plan

**Target one real painting first.** Use the captured post-INIT-RANDOM seed
1234 at 320×480 with 148 palette entries. Recheck 5678 at each working
boundary. Both seeds informed development. Reserve another seed for an
independent test. The [full definition of done](reverse-engineering-plan.md#definition-of-done)
also covers normal startup, supported configurations and the viewer.

## Next test

Run `node research/tools/check-generator.mjs --local`. The [baseline](progress-report.md)
shows the first sequence failure at unit 5 for 1234 and unit 6 for 5678
at both resolutions. Writer positions are contiguous. Random draws occur
between those calls, even though no writer bytes intervene.

1. Compare the **last passing and first failing transitions**. Use the
   [brush census](introspection/brush-stroke-census.md) and existing captures
   first. Check the path builder, brush switches and other callers between
   screen return and the next entry. If needed, collect a bounded ordered
   trace of draws and parents across that interval with fresh controls.
   The census lacks path coordinates and cannot alone identify a caller.
2. Replace the diagnostic draw estimate with the measured upstream operation.
   Keep one writer, one RNG stream and a running previous colour. Never use
   later previews, colour events or a seed-specific skip table as inputs.
   Check all eight intervals per group, their exact bytes and following
   previews. Explain any remaining mismatch before expanding the sample.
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

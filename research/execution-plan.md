# AARON execution plan

**Target one real painting first.** Use the captured post-INIT-RANDOM seed
1234 at 320×480 with 148 palette entries. Recheck 5678 at each working
boundary. Both seeds informed development. Reserve another seed for an
independent test. The [full definition of done](reverse-engineering-plan.md#definition-of-done)
also covers normal startup, supported configurations and the viewer.

## Next test

Run `node research/tools/check-generator.mjs --local`. The [baseline](progress-report.md)
matches all four eight-stroke samples with supplied visible paths.

1. Run `node research/tools/derive-plan-choices.mjs --verify`. Then run `node research/tools/derive-figure-hands.mjs --verify`. Check `node research/tools/derive-hand-points.mjs --verify`. Repeat with `--right --verify`. Use the [geometry search](progress-report.md#automated-geometry-search) on new poses. Run `node research/tools/derive-contact-inputs.mjs --verify`. Run `node research/tools/derive-body-transforms.mjs --verify`. Run `node research/tools/body-parameters.mjs`. Run `node research/tools/derive-model.mjs --verify` and check the [first body from seed](progress-report.md#first-body-from-seed). Run `node research/tools/derive-leg-inputs.mjs --verify`. Run `node research/tools/derive-stance-height.mjs --verify`. Check [height](progress-report.md#starting-height) and stance selection on additional rolls. Next trace HAND-ON-WAIST on 5678 and LO-CLASP and HAND-ON-HIP on 456069. Check arm placement through the shoulder, elbow and wrist.
2. Check all three full paint passes with `node research/tools/derive-whole-scene.mjs --verify` and repeat with `--1234` and `--456069`.
3. Verify both prepared scenes with `node research/tools/derive-prepared-scene.mjs 1234 --verify` and repeat with `5678`. Test a fresh scene, then trace the producer of prepared EDGE inputs before clipping.
4. Locate the four untraced random draws on seed 456069. Identify the producer of the label aliases and verify when they apply.

## Completion criteria

| Milestone | Remaining test |
|---|---|
| 1. Writer replay · complete for two seeds | Retain exact full-stream state and bytes using supplied calls and palette |
| 2. Brush and freehand rules · partial | Use the measured selector in its caller. Resolve FREE-PATH stop mismatches where they affect the reference form and verify independent cases |
| 3. Complete drawing unit · verified on two prepared scenes | Start with form geometry and incoming state. Generate paths, colours, writer bytes and map changes for the form and a second case |
| 4. Paint a captured scene · verified on two prepared scenes, plus a third brushwork case | Generate an exact complete AA0 from ordered scene and form inputs without supplied strokes or writer calls. Compare the rendering as well |
| 5. Standalone generation · open | Generate palette, plan, placement, figures, plants, visibility and geometry from seed and configuration. Match files and random state on independent holdouts |

## Keep the work focused

Use REA for a specific missing caller or operation. No routine tool upgrades,
new inventories or repeated probes without a failing case they could explain.
Keep the provisional demo separate. A useful change removes an original input,
extends a verified sequence, or narrows a reproducible failure. Update the
[short report](../progress-report.md) in place. Keep experiments in their
focused evidence files. See [operating constraints](aaron-continuity.md#operating-constraints).

[Previous plan and investigation history](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/research/execution-plan.md)

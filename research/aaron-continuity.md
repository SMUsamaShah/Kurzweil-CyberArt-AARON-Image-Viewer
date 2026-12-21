# Resume AARON

Work in `D:\ReverseEngineerAaron` on `reverse-engineer-aaron-js`. Preserve the
viewer and unrelated edits. Follow [AGENTS.md](../AGENTS.md), including
`update_plan`. The goal is a clean-room JS port of the 2001 generator.

1. Read the [current result](../progress-report.md) and [work order](execution-plan.md).
2. Check `git status -sb`. Run `node research/tools/check-generator.mjs --local`
   for the controlled comparisons, or omit `--local` on a fresh checkout.
3. Start from [seeded planning](progress-report.md#seeded-planning) and [the first figure](progress-report.md#first-figure). Use the [automated geometry search](progress-report.md#automated-geometry-search) before manually fitting placements. Recheck [contact inputs and moving point groups](progress-report.md#contact-inputs-and-moving-point-groups) and [exact body transforms](progress-report.md#exact-body-transforms). Check the [seeded upper body](progress-report.md#seeded-upper-body) and [leg angles](progress-report.md#leg-angles-and-height-adjustment). Verify [starting height](progress-report.md#starting-height) and the [first body from seed](progress-report.md#first-body-from-seed). Trace remaining arm and hand placements.
   The [evidence index](progress-report.md) covers the longer walks and start search.
4. Test the changed boundary and report what the EXE still supplies.
   Commit and push verified work on this branch. Keep the hourly job off.

## Operating constraints

- Use [the isolated launcher](oracle.md#background-runs-while-the-computer-is-in-use)
  for new local tests so the user can keep using the computer.
- One owner serializes original runs. Read [oracle.md](oracle.md) including
  absolute `C:\temp` staging and registry access first. Use fresh roots,
  source-bound complete captures and fresh uninstrumented drawing and scene
  controls. Never change the system clock.
- Use [REA 7.1](tooling-workarounds.md#rea-710-queries) for targeted native
  questions. Read the [native workflow](native-analysis-workflow.md) and
  rediscover live addresses before attachment. Preserve historical wrappers.
- Raw captures, tools, binaries and generated paintings stay local. Keep
  the normalized comparisons and reproducible scripts. Historical derivations
  can depend on exact local source revisions, including the scene parser.
- Use Luna by default for routine investigations, implementation and cross-checks. Keep evidence
  review and integration with the primary agent. Avoid concurrent oracle runs.

[Evidence index](progress-report.md) · [Earlier handoff](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/research/aaron-continuity.md)

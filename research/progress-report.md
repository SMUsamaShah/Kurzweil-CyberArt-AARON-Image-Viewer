# AARON evidence index

[Current status](../progress-report.md) · [Next test](execution-plan.md) · [Earlier log](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/research/progress-report.md)

## Full paintings

Run [check-generator.mjs](tools/check-generator.mjs) from the repository root
with Node. Default mode uses committed fixtures. `--local` also hashes the
retained recordings, replays the full writer tapes, rebuilds both files
and reports the first difference per section. `--require-match` exits with
a failure if either standalone file differs. No original program is launched.

The December 12 comparison fixes the portrait canvas at 320×480 and 148
colours and uses the Allegro RNG and original-style header formatting.
These are declared inputs. The provisional generator receives no original
palette, geometry, random returns or commands. Section indices start at zero.

| Seed | Original writer calls | Exact replay bytes | Outline operations, original / JS | Paint operations, original / JS | First paint difference |
|---|---:|---:|---:|---:|---|
| [1234](introspection/evidence/writer-full-local-windows10-seed1234-20260927.json) | 28,075 | 126,956 | 737 / 259 | 27,679 / 15,861 | 1, colour 29 / 140 |
| [5678](introspection/evidence/writer-full-local-windows10-seed5678-20260927.json) | 33,198 | 158,833 | 2,407 / 265 | 30,995 / 16,391 | 0, brush width 3 / 5 |

Both first palette entries and first outline commands differ. For seed 1234
the first RGB is (0.47, 0.47, 0.03) versus (0.89, 0.56, 0.48). The original
starts at (106.92, 384.16). JS starts at (0, 0). The [generator](../engine/src/generator.js)
uses provisional geometry and scanline painting. Exact replay separately uses
the original writer inputs and parsed palette. Passing replay tests alone
cannot establish standalone generation.

## Consecutive paths

The [aligned model](introspection/screen-store-dispatch.md) uses recorded
points, a supplied palette triple and initial previous index −1. Aligning
each call individually matches 32 intervals. The stricter test aligns only
the first entry of each group. It tries zero intervening draws before an
empty path and the next point count plus one before a nonempty path. This
hypothesis **fails in all four groups**. No later preview corrects the stream.

| Seed and size | Consecutive matches | Matched bytes | First failure | Predicted / candidate intervening draws |
|---|---:|---:|---:|---:|
| 1234, 320×480 | 4 | 583 | 5 | 40 / 33 |
| 5678, 320×480 | 5 | 585 | 6 | 20 / 38 |
| 1234, 768×1080 | 4 | 98 | 5 | 10 / 1 |
| 5678, 768×1080 | 5 | 1,153 | 6 | 88 / 67 |

Candidate gaps come from searching offsets 0–4095 for the recorded triples
of RANDOM(100) values on either side. The preview is a partial observation.
The gaps do not establish the underlying calls. The controls and fixtures
are retained from earlier investigations. This audit added no runtime runs.

## What to reuse

- [RNG](random-findings.md), [freehand limits](introspection/free-path-boundaries.md)
  and [brush selection](introspection/select-brush.md). FREE-PATH still differs
  by one step in six of ten isolated stop cases.
- [Brush paths](introspection/brush-stroke-value0.md), [fill preparation](introspection/brush-fill-preparation.md),
  [row scheduling](introspection/brush-fill-row-iris.md), [SUBFORM](introspection/subform-boundary.md)
  and [CFORM](introspection/cform-post-fill.md) map comparisons.
- [Scene context](scene-context-findings.md), [REA comparison](introspection/rea-payload-analysis.md#rea-71-screen-comparison)
  and [raw evidence guide](introspection/evidence/README.md).

## Count convention

The inventory includes UI routines and accessors. The 33 bounded comparisons
count POST-FILL twice for CFORM and SUBFORM. Some are partial adapters,
and counting names says little about how much code the generator actually uses.

The 32 compared routine names are `RANDOM`, `RAN`, `ANGLE-RANGE`, `NORM-A`,
`ANGLE-DIF`, `XYDIST`, `LOCK-WIGGLE`, `RAN-HAND`, `HOP-OR-DRAW`, `MOVE-TO`,
`DRAW-TO`, `VECTOR`, `FILL`, `FREE-PATH`, `INIT-MAPS`, `BRUSH-STROKE`,
`SELECT-BRUSH`, `SET-MEDIANS`, `GOOD-START`, `FILL-STRATEGY`,
`WRITE-LIST-TO-FILL-MAP`, `CLEAR-FILL-MAP`, `PATCH-EDGE`, `LIST-FRAME`,
`SCAN-ROW`, `NEIGHBORS`, `POST-FILL`, `FOOB`, `BUFFER-FEATURE`,
`IN-SUB-FRAME`, `PICK` and `PREFS`.

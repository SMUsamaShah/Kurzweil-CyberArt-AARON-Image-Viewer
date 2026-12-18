# AARON evidence index

[Current status](../progress-report.md) · [Next test](execution-plan.md) · [Earlier log](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/blob/b60d441cea16f9afc7f887c6a957e0dd533b40f6/research/progress-report.md)

## Complete drawings from prepared geometry

18 December 2026. [The scene renderer](../engine/src/aaron-prepared-scene.js)
starts with blank patch and fill maps. The portable inputs are ordered
vertices after clipping and freehand processing, per-vertex flags, palette
hundredths, form order, colour bases, iris roles, feature references, grouping
and label aliases, the seed and its paint-phase offset. No AA0 file, raster
maps, per-pixel visibility, writer calls, frame bounds or area counts are
needed to run it. The engine still needs upstream scene planning, geometry,
clipping, palette and assignment rules and the random sequence before paint.

| Seed | Mapped lines | Pixel samples | OCCL-PLOT calls | Emitted vectors | File bytes |
|---|---:|---:|---:|---:|---:|
| 1234 | 4,070 | 53,172 | 3,933 | 792 | 426,587 |
| 5678 | 4,675 | 32,938 | 4,562 | 2,713 | 421,562 |

[Local verification](tools/derive-prepared-scene.mjs) checks each probe
against two fresh isolated controls and the archived reference hashes.
It checks every mapped cell and visibility flag, every emitted span, all
form bounds and available counts, the two incoming maps, both final maps
and the entire AA0. The tested steep-line rule advances the minor axis one
step early. The lower-edge re-entry case is particularly narrow. Grouping
and relabelling were inferred from the comparison and remain supplied.
Both scenes informed development. Seed 456069 remains a separate test at
the brushwork boundary.

```powershell
node engine/bin/draw-prepared.js 1234 portrait.aa0
node engine/bin/draw-prepared.js 5678 figures.aa0
node research/tools/render-canvas.mjs portrait.aa0 portrait.png
node research/tools/derive-prepared-scene.mjs 1234 --verify
node research/tools/derive-prepared-scene.mjs 5678 --verify
```

Only the final two commands require local oracle archives.

## Outline geometry

The [seed 1234 audit](tools/derive-outline-lines.mjs) starts with ordered
EDGE vertices after freehand and clipping. Skipping targets in the same
rounded pixel as the last retained vertex and wrapping to the start
reproduces all 4,070 LINE-MAPPING pairs. Target visibility selects 3,933
OCCL-PLOT calls. Visibility alone does not predict the final 792 vectors.
The first form (16,1) has no further occlusion. Its 56 vertices produce
54 vectors and 1,026 bytes. The repaint tool skips those bytes on disk.
Run `node research/tools/derive-outline-lines.mjs --verify` locally.

The earlier geometry-d419bc-1234-observer changed the drawing at offset
15,143 and is excluded. The lighter [probe](introspection/outline-lines-1234.cl)
records a single prepared edge per mapped form. The [fixture](introspection/evidence/outline-lines-1234.json)
binds the report to controls and keeps only the first form's vertices.

## Whole scene brushwork

18 December 2026 · [Seed 456069](introspection/evidence/whole-scene-456069.json)
adds a 640×480 landscape with 184 colours. Two clean runs and the
[observer](introspection/whole-scene-456069.cl) agree. All 46 forms, 5,168
scan rows, 220 selections, 45 fills, 2,552 paths and 70,685 traced RAN calls
match. Both final maps, the 247,454 brushwork bytes, the rebuilt 274,693-byte
file and the original viewer PNG agree. Supply the first 27,222 bytes and
the scene inputs as below. The aliases are 1 and 25 to 26, and 13 to 23.

The 3,843-draw initial alignment and four additional draws are supplied.
Random previews place two before zero-based form 13, one between that entry
and its first boundary stroke, and one before form 17. Their cause remains
open. This scene informed development and is no longer a blind test.

```powershell
node research/tools/derive-whole-scene.mjs --456069 --verify
node research/tools/paint-whole-scene.mjs research/extracted/local-oracle/external-runs/geometry-d419bc-456069-before/capture/aa0 research/extracted/landscape-new.aa0 --456069
```

17 December 2026 · Seed 5678 at 768×1080. The [painter](../engine/src/aaron-form-paint.js)
takes one pair of maps and 77 ordered forms. Starting 2,779 draws into the
seeded stream, it runs continuously without recorded strokes, writer calls,
random results or per-form resets. The [test](../engine/test/aaron-whole-scene.test.js)
checks the portable [fixture](introspection/evidence/whole-scene.json).

The [local audit](tools/derive-whole-scene.mjs) verifies the [probe](introspection/whole-scene.cl)
and both bracketing isolated controls with verifyScreen5678. All eight artifacts
match. It compares 8,909 scan rows, 312 brush selection inputs, 62 fills,
3,697 screen paths including empties, brush widths, previous colours, stream
positions and random previews. All 103,413 RAN arguments and results match
at single precision, as do both final maps and image bytes [54007,419162).
The 18-byte trailer also matches. With 56,389 supplied prefix bytes the
421,562-byte AA0 matches the original SHA-256.

The four singleton paths consume setup draws without emitting moves. Long
strokes use the perimeter. Residual painting draws a path length from
0.1–0.2 times canvas width, then varies the rounded limit at each step.
Two isolated endpoints resume scanning from that row. REA's retained
FILL-IRIS listing at 1fe23d21 and 1fe24026–1fe240df explains the asymmetric
vertical margins. Inward searches repeat each span until the column loop
ends. These are bounded models of the measured scene.

Still supplied are form order, frames, initial counts, patch IDs, assigned
colour bases, iris roles and colour, 17 feature edges and initial maps.
Label aliases 2 and 27 to 28 and 14 to 24 were inferred from the map
difference and applied up front. Their timing and producer remain unknown.
The prefix contains the header, palette and outlines. This seed informed
development. Another scene is needed to test generality.

```powershell
node --test --test-isolation=none engine/test/aaron-whole-scene.test.js
node research/tools/derive-whole-scene.mjs --verify
node research/tools/paint-whole-scene.mjs research/extracted/local-oracle/external-runs/fill-912db624-5678-before/capture/aa0 research/extracted/repaint-new.aa0
```

The second [fixture](introspection/evidence/whole-scene-1234.json) uses the
[seed 1234 probe](introspection/whole-scene-1234.cl) with a fresh isolated
triplet. All 60 forms, 6,894 rows, 123 selections, 27 fills, 2,066 paths,
104,032 draws and both final maps match. The 407,907 brushwork bytes plus
trailer follow an 18,662-byte supplied prefix. This case uses offset 3,333,
alias 9 to 19 and eight feature edges. Colour bases are taken from the
candidate triples passed to PICK. Choices are generated in JS. Two more
bases (73 and 85) and the first fallback below the initial row were needed.
The face starts at row 1068 and resumes at 1067 despite four surviving
cells on 1068. This is a tested model for these scenes only.

The [PNG exporter](tools/render-canvas.mjs) runs the original script.js
renderImage in headless Chrome. Set CHROME_PATH for other installations.
Original and rebuilt PNGs matched byte for byte for each seed in the same
browser. This comparison covers the viewer, not the Windows rasterizer.

```powershell
node research/tools/derive-whole-scene.mjs --1234 --verify
node research/tools/paint-whole-scene.mjs research/extracted/local-oracle/external-runs/fill-e32078ad-1234-before/capture/aa0 research/extracted/portrait-new.aa0 --1234
node research/tools/render-canvas.mjs research/extracted/portrait-new.aa0 research/extracted/portrait-new.png
```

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

## First complete fills

For seed 1234 at 768×1080 the [first PAINT-FILL](introspection/evidence/first-fill.json)
runs from byte 16,286 up to 16,501 in the image command stream. The JS
painter receives the incoming map, subframe, enclosing lower bound, brush
width three, colour base 33 and seed advanced 3,333 words. It uses the
startup brush profile and derives the edges, path lengths, choices and
termination. No stroke count or path is supplied.

The three DO-PART calls make 4, 7 and 8 brush calls. Four paths contain
9, 11, 9 and 15 points. The 15 empty strokes still draw the two fractions
and two preference gates. The final five empty bands and both BACK-FILL
searches write nothing and consume no draws. The YELLOW and GREEN passes
each return NIL after NEW-START. Nonempty back-fills remain open.

Run `node research/tools/derive-first-fill.mjs --verify`. The isolated
trace matches both controls on all eight reference artifacts. The check
covers the 101 RAN calls, 46 start searches, 19 individual byte spans,
all 215 bytes together and the 829,440-cell output map. PREVDEX ends
at 35 and the next three RANDOM(100) values are 58, 95 and 47.

For seed 5678 the [width-five fill](introspection/evidence/first-fill-wide.json)
matches bytes 54,013 through 62,218. The 11 edge calls use width three.
The other 59 calls use width five, including 34 empty paths. JS matches
2,162 painted points, 138 searches, 2,518 random draws, all 70 byte
intervals and the final map. The 30 BPATH calls match on start, direction
and length. Five lengths (65, 69, 62, 89 and 66) have no subsequent stroke
in their DO-PART, so those points are not verified by output bytes.
Both BACK-FILL passes return NIL. The green pass uses width three and
PREVDEX remains 34. The next preview is 25, 71, 29.
Run `node research/tools/derive-first-fill.mjs --wide --verify` locally.

## Two successive fills of one form

The [second seed-5678 fill](introspection/evidence/second-fill-wide.json)
uses the same writer, colour state and random stream. A six-byte brush
command separates the calls. The second contributes 58 strokes, 2,230
points and 9,221 bytes. Its 2,508 draws include one PICK at screen 90.
For that three-point path the gates are 35 and 91. The first rounded
position is 1 and the second is disabled. Only the initial pick occurs.
The next form also has a three-point path with the second cut enabled.

The combined test checks 17,433 consecutive bytes from offset 54,013.
The lower-level check uses recorded PAINT-FILL entry maps. Run
`node research/tools/derive-first-fill.mjs --second --verify`.

## Preparing both maps from one labelled patch

The [form test](../engine/test/aaron-open-band.test.js) starts at
BRUSH-FILL(1,0) with the [target patch](introspection/evidence/map-transition.json),
form frame, background cells, colour and aligned RNG. JS counts 14,463
target cells in the half-open form frame before the first scan.
It generates both maps, chooses both width-five brushes and matches
17,439 bytes from offset 54,007, including the initial brush command.
The isolated observer and both controls matched the eight reference
outputs. Run `node research/tools/derive-map-transition.mjs --verify`
for the complete original patch maps, subsequent fill maps and trace.

Across 159 descending scans, five regions yielded 6,818, 0, 5, 0 and
7,112 accepted cells. The three middle regions select no brush. Clearing
the enclosing frame after painting and processing them leaves five ones
in the old subframe. The old subframe changes at 1,152 positions and the
new one at 8,029. Neither fill map nor the 9,181 changes are portable
test inputs. The five-cell case returns 7,640 from MY-FILL. A subsequent
CFORM-COUNT reads 7,635. The fifth MY-FILL returns 523 while 528 patch
cells remain. This first observer stops comparisons at the second
PAINT-FILL entry.

The [return trace](introspection/evidence/form-return.json) extends
through BRUSH-FILL exit. Run `node research/tools/derive-map-transition.mjs --full --verify`.
The last 126 scans reach Y=458, one below the enclosing lower bound.
Six further outlines yield counts 0, 33, 0, 0, 0 and 0. The nonzero
case shows the same extra decrement as the five-cell region. Across both [row traces](introspection/brush-fill-row-iris.md),
all 342 NIL selections show the MY-FILL result on the first following
count read and that result minus SUBP-COUNT on the second. This includes
113 positive counts and 229 zeros. Applying this to other skipped sizes
within the 0–100 range remains an extrapolation. The final counter is 457 while 495
patch cells are still unflagged. Both complete maps, the NIL return,
writer position 71,446 and next random preview (82,84,29) match.

The portable test supplies only the target patch and nonzero background,
with unrelated patch labels omitted. The local comparison uses the
complete original maps. This is one controlled form. The caller still
supplies its labelled patch, frame, assigned colour and initial
random alignment. Row jumps, iris handling and other brush widths are open.

## Second complete form

The [second form](introspection/evidence/form-two.json) starts at byte
71,446 with the exact maps from the preceding return. Both fresh controls
match all eight artifacts. Run `node research/tools/derive-form-two.mjs --verify`
to check 327 scan rows, 17 regions, 5,328 random draws, 230 screen calls
and three boundary marks. All 21,074 output bytes and both final maps
match. The portable test paints both forms from labelled patches without
resetting state, matching 38,513 bytes. Label creation, frame bounds,
colours and initial random alignment remain inputs.

The three selected widths are 13, 3 and 5. Width 13 uses width 5 for
its edge strokes, then width 13 for following strokes. At (290,959,4)
the clockwise PATH-CELL returned NIL after one threshold draw and BPATH
returned NIL. This does not cover a stranded step later in a walk.
The short path starting at (322,910) had cuts at positions 1 and 2.
Only the initial pick and position 2 consumed picks. The combined model
was fitted on this painting. General short-path behavior is still open.

## Generating paths from a map

At 768×1080 seed 5678 the [open band test](../engine/test/aaron-open-band.test.js)
uses one incoming map, frame,
two brush masks, an indexed form with assigned colour, RNG offset and stroke count.
JS derives seven BPATH starts and generates 436 painted points across six strokes plus an unpainted 65-point
path. Including the two edges, all eight stroke intervals match 2,044 bytes,
the next RNG preview and the entire 829,440-cell final map.

The candidate scans the eight neighbors in the specified direction for
value 1, skipping 0 and 3. The next Z is the selected direction shifted two
slots against traversal. At all 508 steps the initial and preceding slots
were blocked, so their priority remains unresolved. All visited neighborhoods
and returned triples match, including the discarded steps. This sample does
not cover closure, stranded paths, off-map access or other fill values.

Run `node research/tools/derive-paint-band.mjs --verify` locally. The
[fixture](introspection/evidence/paint-band.json) binds two isolated probes
sharing a clean middle control. Both matched all eight reference outputs
and ordinary Lisp sources. An incomplete probe assuming three slots on
every edge point was excluded. The accepted edge capture reads X and Y.

The [scan capture](introspection/evidence/scan-start.json) extends the
[head-only comparison](introspection/evidence/end-start.json). JS matches
all 4,235 END-START calls and 16,798 nested SCAN-FOR-START results across
six brush widths, given original paths and local fill values. There were
785 first-point successes, 130 later successes, 1,230 exhausted searches
and 2,090 empty paths. All 412 nonempty width-five cases match, including
the 235 outside the earlier rule. Fresh isolated controls matched all eight
reference outputs. Run `node research/tools/derive-scan-start.mjs --verify`
locally to recheck each attempt and the earlier independent return log.

The [candidate](../engine/src/aaron-start.js) tries path indices 0, 3, 6,
and so on while a successor exists. It accepts a center marked 1, otherwise
searches negative Y, negative X, positive X and positive Y, up to width
minus two cells per direction. Earlier directions can beat nearer hits.
This fits one painting. The exact limit remains ambiguous for widths 17
and 19, and the input trace cannot establish the internal read order.
The portable test covers representative ray combinations. The full trace
and original paths stay local.

## Short loop and empty strokes

At 768×1080 seed 1234 the [isolated probe](introspection/short-band.cl)
matched both controls and the eight archived outputs. END-START returned
NIL after stroke 1. During NEW-START, cells (98,307..310) changed from 1
to 0. It returned (98,306,4). This invalidates both starting directions
fitted offline to the earlier map. On clockwise step 12 SAME-CELL accepted
(98,306,3) against (98,306,4). The returned walk excludes the closing
point. All eight intervals (147 bytes), five empty strokes, final preview
and entire final fill map match. The [test](../engine/test/aaron-open-band.test.js)
now computes all seven post-stroke fallback results and map changes. It
still supplies the initial map, frame, brush profile,
colour base 33, stroke count and RNG alignment. The complete fill above also checks the NIL fallback before edge two. Run `node research/tools/derive-short-band.mjs --verify` locally.

## Band rows and clipped paths

The [row and outline traces](introspection/evidence/band-rows.json) cover all 62
PAINT-FILL calls for 5678 and 27 for 1234 at 768×1080. Each observer
matched both fresh controls on all eight reference outputs. An earlier
failed observer ending without a complete report was excluded. Run
`node research/tools/derive-band-rows.mjs --verify` with the archived
runs and [row and iris captures](introspection/brush-fill-row-iris.md).

Given the PAINT-FILL top, subtract round((TY − LY) / 5) using the subframe.
Reuse that bottom as the next top while it is at least the enclosing
form's LY. The enclosing limit comes from the earlier CFRAME returns
joined by script and form index, with matching image and tape hashes.
This predicts all 1,146 + 198 EDGE-PIECES argument pairs, including seven
bands starting exactly at the limit. Of 1,344 requests, 934 returned
no pieces. DO-BAND received the same list object for every request.

The first row traces included 80 and 160 requests with map snapshots.
The earlier two-edge model missed both split shapes. The full outline
traces now cover 89 incoming maps and 31,042 EDGE-TRACK points. From
the leftmost 1 on the highest occupied row, search the eight neighbors
starting west in increasing direction order. Start each subsequent
search two slots behind the last move. Stop on returning to the start
and omit that point. This matches the observed tracks, including order.

For each band, skip points outside its inclusive limits. Append each
remaining point to every piece whose last point is within one cell on
both axes. Insert the horizontal leg first for a diagonal. Start a new
piece only if none accepts the point. Reverse piece order and point order.
VERTICALISE reverses a piece again and returns CCW if it starts higher
than it ends. Equal-height endpoints use CW.

This candidate matches every raw piece and every oriented result across
1,344 bands. Seed 1234 has 257 paths with 17,627 points. Seed 5678 has
538 paths with 23,703 points. The split cases at 1234 requests 78 and
125 produce three and five paths. Requests 31 and 32 share points.
Seed 5678 request 318 preserves a duplicate endpoint and 725 extends
two paths. Both seeds informed the rule. These traces cannot distinguish
checking all earlier endpoints from checking only the two most recent.

The [portable test](../engine/test/aaron-open-band.test.js) retains runs
of ones, bounds and expected hashes. It erases the map after band one
to check that later paths use the saved outline. This covers boundary
paths. Generating the incoming maps, interior strokes and complete
painting from a seed remain open.

## Fallback searches

The [NEW-START capture](introspection/evidence/new-start.json) covers the
first 120 calls of seed 1234. Both isolated controls matched all eight
reference outputs. From each incoming frame, JS matched 28 starts, 92 NIL
returns, all 55 ISOLATED-CELL decisions and 3,240,116 output cell comparisons
across four frames. It scans rows downward from TY and X upward from LX.
A value-1 cell with fewer than two value-1 neighbors among eight is cleared
immediately. Otherwise the search returns that point with Z=4. The four
rejections at X=98 proceed from Y=310 down to 307.

The [second seed](introspection/evidence/new-start-top.json) adds 120 calls
across three frames, 34 starts, 86 NIL returns and eight removals. All
1,864,563 output cells matched. SCAN-TOP started below TY 113 times and
changed 20 times. It follows the last candidate inspected, including a
rejected one, and stays unchanged on blank scans. No candidate was above
the starting SCAN-TOP. The helper rejects that case and frame edges.
Run `node research/tools/derive-new-start.mjs --verify` with and without
`--second` to check full frames. Portable tests retain local neighborhoods.

## Form colours at 768×1080, seed 5678

Two [complete traces](introspection/evidence/form-colors.json) share the
middle control. Each isolated comparison checks the probe, runner, sources
and all eight reference artifacts. The separate colour tape goes beyond
the 50,000-call limit on the general writer tape.

Each of 3,697 SCREEN-AND-STORE calls read SCRIPT on MPLAN, CFLIST on
script[sdex] and COLORDEX on cfList[cdex] twice. EQ checked object identity.
The first read supplies each of 45 assigned form colours. All repeats agreed.
Every one of 4,429 PICK calls received the base and its next two indices.
The 2,090 empty paths and four singletons made no picks. Random consumption
on singletons is unresolved. PREVDEX started at −1 and carried the last
choice across forms. The first 256 calls also agree with the second
NEW-START trace in group totals and previous colour.

Given those picks, suppressing repeats matched all 2,888 AARGB writes by
screen ordinal and colour. HUE wrote 69 once after screen 507 and twice
after 1,981 outside those calls. Together the tapes account for all 2,891
nc commands in order. This leaves the HUE triggers, colour assignment,
point offsets and full random sequence open. Run
`node research/tools/derive-form-colors.mjs --verify` locally.

## Consecutive paths

The [aligned model](introspection/screen-store-dispatch.md) uses recorded
points, a supplied colour base and initial previous index −1. Aligning
each call individually matches 32 intervals. The continuous test aligns once
per recording, one draw before the first screen entry, and checks each path's
bytes, colours and exit preview. It stops at unresolved work.

| Seed and size | Consecutive matches | Matched bytes | Predicted unpainted length |
|---|---:|---:|---:|
| 1234, 320×480 | 8 | 1,081 | 31 |
| 5678, 320×480 | 8 | 933 | 36 |
| 1234, 768×1080 | 8 | 147 | No intervening fractional draws |
| 5678, 768×1080 | 8 | 2,044 | 65 (also directly observed) |

Two new 768×1080 [captures](introspection/evidence/screen-gap.json) place
both groups inside one DO-BAND per sample. The first RAN(3,8) returns 3
and 4 respectively. Each predicts that many additional strokes before
the next RAN(3,8). A nonempty following stroke of N points has N+1
RAN(0.075,0.25) calls before it. Empty strokes have none. These are
observed patterns. The probe does not establish direct native callers.

After the last following stroke, the first sample has an empty path and
immediately draws 6. The second has 75 points and **66 extra fractional
draws** before drawing 3 and painting 87 points. The compact cases still have only preview evidence.

Two [follow-up traces](introspection/evidence/band-path.json) locate all
66 draws inside a clockwise BPATH that returns 65 points. DO-PART then
returns without another stroke. VERTICALISE receives a separate 87-point
edge before the next DO-PART. Across seven recorded BPATH calls, direction
alternates within each part and N points cost N+1 fractional draws. The
second part is only observed through screen 8. Nesting alone cannot
identify direct native callers.

The [BPATH trace](introspection/evidence/bpath.json) matches fresh controls
and the prior RAN sequence. All 508 steps draw a fraction and call PATH-CELL.
From step four, SAME-CELL compares the new point to the start and returns
false throughout. The seven results reverse the successful steps and omit
the final cell. Run `node research/tools/derive-bpath.mjs --verify` locally
to compare all 501 returned points using supplied PATH-CELL responses.

The candidate stop rule compares the count already retained with a fresh
rounded product of width and RAN(0.075,0.25) on every step. Stop when the
count exceeds the limit. Equality continued at 67 in one trace. Other
rounding rules remain possible. The checker uses this rule for unpainted
work after a nonempty final stroke. The compact lengths are predictions
supported by the next previews. Visible geometry remains supplied, including
the 11-point path where this rule alone would predict 69.

Run `node research/tools/derive-band-path.mjs --verify` locally. The five
serialized runs share the middle clean control. Both observers match all
eight reference outputs and the earlier ordered RAN, stroke and screen
records. Each probe has its own source hash and complete paired events.

Run `node research/tools/derive-screen-gap.mjs --verify` locally. Both
[probe](introspection/screen-gap.cl) runs matched their fresh before/after
controls on six scene and drawing files, ordinary sources, screen records
and full writer tapes. The probe records nested calls through screen 7
and entry/exit for screen 8. Later enclosing returns only close the stack.
Incomplete launches were excluded.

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

The inventory includes UI routines and accessors. The 38 bounded comparisons
count POST-FILL twice for CFORM and SUBFORM. Some are partial adapters,
and counting names says little about how much code the generator actually uses.

The 37 compared routine names are `RANDOM`, `RAN`, `ANGLE-RANGE`, `NORM-A`,
`ANGLE-DIF`, `XYDIST`, `LOCK-WIGGLE`, `RAN-HAND`, `HOP-OR-DRAW`, `MOVE-TO`,
`DRAW-TO`, `VECTOR`, `FILL`, `FREE-PATH`, `INIT-MAPS`, `BRUSH-STROKE`,
`SELECT-BRUSH`, `SET-MEDIANS`, `GOOD-START`, `FILL-STRATEGY`,
`WRITE-LIST-TO-FILL-MAP`, `CLEAR-FILL-MAP`, `PATCH-EDGE`, `LIST-FRAME`,
`SCAN-ROW`, `NEIGHBORS`, `POST-FILL`, `FOOB`, `BUFFER-FEATURE`,
`IN-SUB-FRAME`, `PICK`, `PREFS`, `PATH-CELL`, `END-START`, `SCAN-FOR-START`,
`NEW-START` and `ISOLATED-CELL`.

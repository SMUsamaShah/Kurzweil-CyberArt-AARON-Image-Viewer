# Original-engine report excerpts

## PREFS, 2026-12-12

The [direct sweep](screen-prefs-20261212.json) records one seed per gate value
and four returns per seed. See the [scope and verification](../screen-store-dispatch.md#prefs-cutoff).

## SCREEN-AND-STORE dispatch and schedule, 2026-12-12

The [dispatch record](screen-and-store-dispatch-20261212.json) binds both
slot probes and the REA query. The [interval record](screen-color-pick-intervals-20261212.json)
adds eight seed-5678 paths and ten context comparisons. See the [finding and verification commands](../screen-store-dispatch.md).

## SCREEN-AND-STORE second call and screen intervals, 2026-12-12

The [V3 record](screen-and-store-second-call-sstore-v3-20261212.json)
binds the 13 native stops through the second continuation, both fresh
controls, and eight complete screen writer intervals at 768×1080.
The [finding](../screen-and-store-call-return.md#second-call-and-writer-intervals)
explains the writer tape cap, the five empty paths and the absence of a
shared call ordinal. Rebuild with the [offline deriver](../../tools/derive-screen-store-second-call-v3-evidence.mjs).

## SCREEN-AND-STORE direct route through +0x331, 2026-10-27

[`screen-and-store-direct-route-sstore-v2-20261027.json`](screen-and-store-direct-route-sstore-v2-20261027.json)
records the accepted V2 source-bound triplet. Ten ordered same-thread events
observed the `+0x2b7` taken edge, `+0x2c3` and `+0x2c7` fall-through edges,
the `+0x2cd` jump, and the `+0x331` target before its instruction. The
complete triplet matched nine compared output artifacts and ten staged
sources; all 11 full-payload checks, 12 route-byte rechecks, and cleanup gates
passed. It does not capture the second call at `+0x34a`. Rebuild and validate
the portable record with
[`derive-screen-store-direct-route-v2-evidence.mjs`](../../tools/derive-screen-store-direct-route-v2-evidence.mjs).
See the [finding](../screen-and-store-call-return.md#accepted-direct-route-through-0x331-2026-10-27).

## ZERO-EDGE compiled-constant reference census, 2026-10-13

[`zero-edge-native-links-20261013.json`](zero-edge-native-links-20261013.json)
binds a complete pre-scene scan to fresh no-probe controls before and after.
The scan inspected 1,347 own-package fbound bindings and 1,380 unique
compiled functions; it found one static symbol reference in `BUFFER-HOLE`,
constant index 1, with zero scan errors or truncations. The reference is only
a candidate relationship and does not prove a call or natural execution.
All six drawing/scene outputs and six staged scene sources match across the
three 320x480 writer-stream runs. Two independent derivations are byte-identical.
Read the [scope and findings](../zero-edge-native-links.md).

## ZERO-EDGE bounded natural-caller attempt, 2026-10-13

[`zero-edge-native-caller-20261013.json`](zero-edge-native-caller-20261013.json)
binds a source-hashed observer to fresh same-mode controls. The helper
revalidated the exact live `BUFFER-HOLE` and `ZERO-EDGE` payloads against the
PLL, then saw no ZERO-EDGE entry before the process ended in the measured
320x480 scene. The runner session lasted 32.837 seconds; 150 seconds was the
helper's maximum, not the observed wait. All six drawing/scene outputs and six staged sources match across the
before/observer/after runs. There is no caller result; the static
`BUFFER-HOLE` reference remains only a candidate. Independent derivations
match byte-for-byte; SHA-256 is
`a24bf6c48a59d4a95d82f8c3088064e7f33e4b32e28ae7cc6b4dacbaebaffd90`.
See the [bounded caller findings](../zero-edge-native-caller.md).

## REA native payload analysis, 2026-10-12

[`rea-payload-analysis-20261012.json`](rea-payload-analysis-20261012.json)
binds three successful REA 6.4 dossiers and two actual ZERO-EDGE reference
queries to 70 sources. Independent derivations match: 28,003 bytes, SHA-256
`3aefd4789d51950b6fc51a35d5adac346f0873ce0d23c92b1dcb718cb483e1ff`.
The reusable builder reproduces all retained generated PE and seed bytes.
All original payloads and decoded instruction bytes match the PLL; assembly
agrees with prior raw Ghidra decoding after only comma-whitespace normalization.

The metadata artifact retains CFG/p-code counts and projection hashes.
Machine code, full graphs and pseudocode remain ignored. Generated PE headers,
layout and seeds are analyst assertions, and the containers were never executed.
Lisp dispatch remains unresolved; no new runtime behavior, original Lisp
source or verified ABI is claimed. Read [the guide](../rea-payload-analysis.md).

## BUFFER-HOLE static and live entry investigation, 2026-10-13

[`buffer-hole-native-investigation-20261013.json`](buffer-hole-native-investigation-20261013.json)
binds the REA 6.4.0 static dossier, one unresolved computed-call query, and a
bounded live `BUFFER-HOLE` entry observation to fresh 320x480 controls. It
revalidates both live payloads against the PLL and checks six drawing/scene
outputs plus six scene sources across before/observer/after runs. The
`BUFFER-HOLE` entry was not reached; the report does not identify a caller or
show whether its `ZERO-EDGE` reference executes. It contains 75 source
bindings, is 38,960 bytes, and has SHA-256
`e44761e8508c63ece41978d3741bb6b3702b70be3aa6890e6a601971aad59178`.
Two independent offline derivations are byte-identical. See the
[REA analysis](../rea-payload-analysis.md) and
[caller findings](../zero-edge-native-caller.md).

## Canvas-size context, 2026-10-13

canvas-size-native-links-20261013.json binds a complete 768x1080
SET-UP-SCREEN-SIZE / SELECT-CANVAS observer to fresh before/after controls and
revalidates the earlier complete 320x480 evidence closure. Both regimes
enter SET-UP-SCREEN-SIZE with the same 640x480 globals; its exit state and the
later selected canvas differ. The cause remains unknown. Both live payloads
match unique complete PLL objects, and REA 6.4.0 decodes their exact bodies
while leaving indirect dispatch targets unresolved.

The portable report contains 254 verified source paths, is 76,213 bytes, and
has SHA-256
1732b495a569b5af5d696777e8b17b572c5cdce6e7cf946f2e9c89a9adfd952d.
Two independent derivations matched byte-for-byte. This adds no JavaScript
contract and claims no whole-painting parity. See the
[canvas findings](../canvas-dimensions.md) and
[offline derivation helper](../../tools/derive-canvas-size-evidence.mjs).

## BRUSH-STROKE REA call-site cluster, 2026-10-12

[`rea-brush-stroke-control-flow-20261012-v4.json`](rea-brush-stroke-control-flow-20261012-v4.json)
extends the source-bound static dossier with three additional
`resolve-native-call-targets` reports. Each is an unresolved computed call
with an empty target list; their exact requests and instruction-list entries
are pinned to the same generated PE and Ghidra profile. This adds navigation
points only. It does not identify a runtime callee, branch outcome, direct
caller, or painting behavior. The generated PE was not executed. See the
[analysis notes](../rea-payload-analysis.md).

The portable report is 18,514 bytes, SHA-256
`add7a2ad4e85aa1c49b121f15e02e72453853fdb7e9219da85dbb6f0e23af63b`;
two offline derivations matched byte-for-byte across 49 source bindings. An
independent read-only audit rechecked the three report hashes, request
addresses, exact listing instructions, empty stderr files, shared PE/profile
and empty target lists without finding discrepancies.

## BRUSH-FILL row and iris observations, 2026-10-12

[`brush-fill-row-iris-20261012.json`](brush-fill-row-iris-20261012.json)
binds two complete natural captures to fresh same-mode controls. It is
3,165,950 bytes, SHA-256
`18ff6115c16ba93c4b9245c72bf8a196ef29394219a8bdfa2e9622b8455a21f0`, and
revalidates 196 source bindings plus the nested 70-source REA closure. Two
fresh executions of the offline derivation produced byte-identical files.
An independent read-only audit of both raw tapes rechecked the five row
transitions, 440 point/EQ-matched later patches, six unmatched positive scans,
five NIL iris returns and all 16 drawing/scene/runtime control artifacts per
seed group; it found no discrepancies.
The tapes contain 63,592 paired calls/returns across 137 `BRUSH-FILL`
calls, with zero observer errors, aborts or overflows. Both captures' four
drawing/scene outputs and all 12 runtime files match their fresh controls.

Five non-unit scan jumps all land at current-frame `LY - 2` while the wrapped
CFRAME identity changes. Of 446 positive `SCAN-ROW` returns, 440 have one
later same-fill `PATCH-EDGE` start with matching EQ identity; six have no
same-fill match. Five `FILL-IRIS` calls return NIL and preserve the captured
global summaries and map identities/dimensions. These are finite observations:
they do not recover the row or iris branch conditions, map-cell effects,
unwrapped callers or general generator behavior. See
[the findings](../brush-fill-row-iris.md).

## ZERO-EDGE holdout and JavaScript model, 2026-10-12

[`zero-edge-holdout-20261012.json`](zero-edge-holdout-20261012.json) binds
39 explicit calls across six map dimensions and larger ring budgets, with
fresh controls s/v. It is 923,843 bytes, SHA-256
`666ac6bee2b88b72b3db2a85eb89a5b360c2d8fc2eb78be4858f15bbddb701ce`.
Independent derivations match; all 403 sources, the preceding 285-source
matrix and native 56-source closure revalidate. Actual drawing/scene and
all 12 runtime bytes match across s/t/u/v; no raw binaries are embedded.

The holdout returns 27 proper lists and 12 NILs, with 167 returned points
and nine START mutations; all scratch cells retain their input values.
The post-call observer gate accepts complete metadata/output captures
without requiring unchanged cells. Direction0's 9x11 ring at PERIM19/20
returns 21-point lists, while direction2 returns NIL at 18/19/20. Full
original maps/bindings and copied preview checks pass.

The independent JS implementation matches all 199 matrix/holdout inputs:
511 points, 95 lists, 104 NILs and 61 START mutations. Its Arrays retain
the supplied START point identity. Native cons representation, intermediate
call order, natural caller context and wider behavior remain open. See
[the findings](../zero-edge-holdout.md).

[`zero-edge-js-comparison-20261012.json`](zero-edge-js-comparison-20261012.json)
is the independently reproduced implementation comparison: 101,076 bytes,
SHA-256 `4e93422174d4c92e27c9316ac12fb9dc585b3a300f5ba586d933f6d6530c6b28`.
It binds the module, comparator, helpers and published inputs, revalidates
the 403-source closure, reproduces both published inputs byte-for-byte and
computes both comparisons from observed inputs.

## ZERO-EDGE 160-input matrix, 2026-10-12

[`zero-edge-input-matrix-20261012.json`](zero-edge-input-matrix-20261012.json)
binds all 160 explicit post-MAIN calls in q, fresh controls p/r and the
required-END runner. It is 2,936,099 bytes, SHA-256
`1aaf0cf554a6d4e83bdbb21375eed66b88a0ff0499f6e13b43850598b7b903b8`.
Independent derivations match; all 285 sources and the frozen native
56-source closure revalidate. Actual drawing/scene and all 12 runtime
files match across p/q/r; the artifact retains hashes and lengths rather
than binary bytes.

The matrix returns 68 proper lists and 92 NILs, with full point/cons
identities, START mutations and all 49 input/output scratch cells retained.
Scratch cells do not change; 52 START vectors do. Original full-map and
binding checks pass, and copied previews stay (59,29,74). A revised
hypothesis with immediate NIL on out-of-bounds candidates matches all 160
recorded results; intermediate order and wider domains remain inferred.
See [the findings](../zero-edge-input-matrix.md).

## ZERO-EDGE direction and one-cell inputs, 2026-10-12

[`zero-edge-inputs-20261012.json`](zero-edge-inputs-20261012.json) binds two
separate calls, the immutable full-input specification and current controls
k/o. It is 246,176 bytes, SHA-256
`bfeeb9c518562621f2d89da7b07fcf4c5552df9201419af85b12b88af083c5dc`.
Independent agent/root derivations match; all 199 sources revalidate,
including the native 56-source closure.

PERIM 3 with START (3,3,1) and 49 zero cells returns a proper five-point
list ending in the original START, whose final slots are unchanged. The
separate START (3,3,0) sample with only array[3,2]=1 returns NIL and leaves
START.Z=1. Complete return coordinates/identities, input/output cells,
original-state restoration, copied RNG previews and control bytes are
retained. No general algorithm or intermediate-read claim follows. See
[the findings](../zero-edge-inputs.md).

## ZERO-EDGE positive PERIM samples, 2026-10-11

[`zero-edge-positive-20261011.json`](zero-edge-positive-20261011.json) binds
three separate original calls and two fresh uninstrumented controls. It is
329,271 bytes, SHA-256
`f31fbaf396970e041356a450fd05b738a7b542f6cccf868f0e7ddbe0e72f6bd3`.
Independent agent/root derivations match and all 230 sources revalidate,
including the frozen native 56-source closure.

At START (3,3,0) on a zero 7x7 UBYTE4 map, PERIM 1/2 return NIL and change
START.Z to 4/2. PERIM 3 returns a proper five-TRIPT list, with its last point
EQ supplied START and final START unchanged. Complete path coordinates and
identity fields are retained. All scratch cells remain zero; original map
contents/identities, restored bindings, copied RNG previews and actual output
bytes pass both fresh controls. These are three controlled input observations;
PERIM meaning, general traversal and natural caller remain unresolved. See
[the findings](../zero-edge-positive.md).

## ZERO-EDGE first explicit call, 2026-10-11

[`zero-edge-traversal-single-20261011.json`](zero-edge-traversal-single-20261011.json)
binds frozen single-call v3 to both fresh uninstrumented controls and 166
revalidated source files. Two independent derivations are byte-identical:
133,797 bytes, SHA-256
`f3f8bd05a54513ffebc3f14b61060e2108e47c25888a08a51eba53d3b3856685`.
One explicit ZERO-EDGE call with START (3,3,0), PERIM 0 and a zero 7x7 UBYTE4
scratch map returns one NIL and changes START.Z to 6. All 49 scratch cells
stay zero, copied three-draw previews remain stable, and both original maps'
identities/metadata/all 829,440 cells plus seven original bindings match
after PROGV. All four drawing/scene outputs match both fresh controls. This
is one controlled observation; no general traversal/PERIM semantics, caller,
natural census or complete RNG-state proof follows. Rejected v1/v2 tapes
have zero target calls and a malformed IF. See
[the findings](../zero-edge-traversal-single.md).

## ZERO-EDGE construction contract, 2026-10-06

Portable derivation completed on 2026-10-11: 63,614 bytes, SHA-256
`ae70bc92ee90788cda8370974f174de431e3d1ea8ddfcea273ff097eb9970267`,
140 source bindings, two byte-identical independent derivations. The native
baseline's 56-source closure also revalidates. No ZERO-EDGE behavior is claimed.

[`zero-edge-contract-20261006.json`](zero-edge-contract-20261006.json)
binds a complete post-MAIN constructor capture to a fresh uninstrumented
drawing/scene control. MAKE-TRIPT has positional X/Y/Z arguments; one sample
(17,23,6) returns a TRIPT with matching direct slots and getters. START remains
unbound, XINCS/YINCS retain their complete eight-integer contents and identity,
and eleven copied three-value previews are stable. This is one point sample,
not complete RNG-state or arbitrary-object preservation. This constructor
probe did not invoke or replace ZERO-EDGE; the separate observation above
now measures one input while PERIM and traversal remain unresolved. Earlier
v1/v2/v3 captures are excluded for serialization errors, changed controls or
missing observer completion. See [the findings](../zero-edge-contract.md).

## FOOB picture bounds, 2026-10-06

[`foob-parity-20261006.json`](foob-parity-20261006.json)
binds two complete captures and fresh controls: each repeats 188,081 integer
pairs and 324 single/double-float pairs; all 166,072 natural calls also match
independent JavaScript. T means outside the inclusive 0..dimension-1 rectangle
at measured dimensions 320x480. Fractional points beyond the last pixel are
outside. Complete matrix map copies and binding identities match; the copied
three-value RNG preview is unchanged. Other dimensions, rational/bignum and
nonfinite behavior, original errors and mixed integer/float pairs remain
outside the observed scope. No direct caller or complete generator parity is
claimed. See [the findings](../foob.md).

## Native FOOB and ZERO-EDGE mapping, 2026-10-06

[`brush-buffer-predicate-native-20261006.json`](brush-buffer-predicate-native-20261006.json)
binds two unique complete PLL objects, 448 byte-checked instruction rows
covering 1,262 of 1,280 payload bytes, canonical external REA records and a
fresh byte-identical drawing/scene control. FOOB's only two constants are the
picture dimensions; ZERO-EDGE's complete constant table includes FOOB and
fill-map/coordinate helpers. This metadata capture establishes candidate
dependencies, not natural calls or recovered Lisp semantics. See
[the findings](../brush-buffer-predicate-native.md).

## Natural feature buffers and added boundary cells, 2026-10-06

[`brush-feature-buffer-parity-20261006.json`](brush-feature-buffer-parity-20261006.json)
binds all 24 feature calls, 81,110 ordered candidate/predicate results,
3,686,400 complete feature output cells and three composed head-buffer maps
to fresh drawing/scene controls. All 6,965 previously unexplained clear-entry
3 positions have captured feature net changes. The model receives original
EDGE lists, masks, frames and entry maps. Individual native stores, continuous
ownership and general head selection remain unobserved. BUFFER-HOLE and
BUFFER-ANYTHING are uncalled in both scenes. See
[the findings](../brush-feature-buffer.md).

## Native painting and buffer mapping, 2026-10-06

[`brush-buffer-native-20261006.json`](brush-buffer-native-20261006.json)
binds six unique complete PLL objects, 1,364 byte-checked instruction rows
covering 3,829 payload bytes, canonical external REA records and two native
runs whose complete drawings/scenes equal a fresh uninstrumented control.
BUFFER-FEATURE and BUFFER-HOLE expose candidate native setter sites;
their natural behavior and attribution remain to be captured completely.
The bounded BUFFER-HEAD constant list is a prefix, not a four-feature census.
No REA Windows native-provider session or immediate-caller capture is claimed.
See [the native findings](../brush-painting-native.md).

## Natural BRUSH-STROKE VALUE=0 map capture, 2026-10-12

[`brush-stroke-value0-20261012-v4.json`](brush-stroke-value0-20261012-v4.json)
binds the first natural MULTI, EMPTY, and SINGLETON VALUE=0 samples to three
fresh drawing/scene controls. It retains all 90 predicate calls and 12 complete
map snapshots, including the screen-before-predicate order. A bounded
predicate-coordinate zeroing candidate reproduces these three final maps, but
does not trace individual stores or establish general behavior. See
[the findings](../brush-stroke-value0.md).
The unsuffixed, v2, and v3 JSONs are earlier derived views of this same capture;
v4 is the canonical report with the candidate final-map comparison.

[`brush-stroke-value0-20261012-index5-v5.json`](brush-stroke-value0-20261012-index5-v5.json)
is a separate follow-up: its first natural MULTI VALUE=0 path uses
`ALL-BRUSHES` index 5 and brush width 17. It binds 12 complete maps, three
fresh controls, the v5 observer and the JavaScript candidate. The candidate
matches all three captured fill-map returns while receiving the measured
SCREEN-RETURN map through its injected callback; this is not screen or
scene-level parity. Two portable derivations match byte-for-byte. See
[the findings](../brush-stroke-value0.md).

[`brush-stroke-value0-20261012-index4-v6.json`](brush-stroke-value0-20261012-index4-v6.json)
adds one natural MULTI VALUE=0 path using `ALL-BRUSHES` index 4, width 13, and
the 97-offset CORE. Four complete maps and three fresh controls are bound to
the v6 observer and candidate. All 2,813 captured predicates are true; the
candidate matches the 38-cell stroke-return change while using captured
predicate decisions and the captured SCREEN-RETURN map. SCREEN-AND-STORE
returns NIL; this does not test its implementation or establish scene parity.
Two independent derivations are byte-identical. See [the findings](../brush-stroke-value0.md).

## Natural BRUSH-STROKE value-3 marking and clears, 2026-10-05

[`brush-stroke-boundary-parity-20261005.json`](brush-stroke-boundary-parity-20261005.json)
binds all 70 long value-3 markers and 70 clears to fresh drawing/scene controls,
296,912 ordered predicates and 21,504,000 complete output-map comparisons.
Every one of 3,881 natural stroke returns preserves path EQ identity. The
PERIM branch and inclusive clipping match; short CORE paths remain a native
interpretation without natural boundary coverage. Full native byte maps and
canonical REA external records are revalidated. There are 6,965 additional
clear-entry 3 positions that were 0/1 at marker exit; their writer is still
unidentified. Accepted-predicate touch coordinates are not native store events.
See [the findings](../brush-stroke-boundary.md).

## Complete natural BRUSH-STROKE census, 2026-10-05

[`brush-stroke-census-20261005.json`](brush-stroke-census-20261005.json)
binds all 3,881 stroke calls, 3,811 value-0 screen calls, 70 value-3 calls and
70 clears to fresh complete drawing/scene controls. It retains every group
aggregate, first-seen CORE geometry, source/request/report hashes and the
canonical complete parsed-call array hashes. Empty/singleton value-0 behavior
differs from older isolated adapter cases. Counts do not prove map writes,
per-event ordering, return identity or direct callers. See
[the findings](../brush-stroke-census.md).

## Complete CFORM POST-FILL and composition, 2026-10-05

[`cform-post-fill-parity-20261005.json`](cform-post-fill-parity-20261005.json)
binds all 149 calls and 45,772,800 complete output-map comparisons to fresh
drawing/scene controls. Positive fill cells in [LX,RX)×[LY,TY) are cleared;
background patch cells receive the natural form label and count. Excluded
edges and all outside cells are preserved. Target0/1/2 and BACKGND0 are
measured. The composed outline pipeline also matches every output cell and
22,886,400 complete entry fill cells. Natural frame/patch EQ identities,
no-read zero-count cases, native byte matching and canonical REA external
records are retained. V1's shared-plist cache failure is excluded despite
unchanged AA0; frozen v2 has complete maps and zero errors. See
[the findings](../cform-post-fill.md).

## BRUSH-FILL plan/frame/scan inputs, 2026-10-05

[`brush-fill-preparation-parity-20261005.json`](brush-fill-preparation-parity-20261005.json)
binds all 134 initial rows, 138 form selections, 5,805 scan bounds/patch inputs
and 278 MAX values to naturally returned SCRIPT/CFLIST/CFRAME/PATCHDEX data.
The selected form is SCRIPT[SDEX].CFLIST[CDEX]; first Y is TY and MAX is five
times (RX-LX)+(TY-LY). Both whole drawings/scenes equal fresh controls. The
aligned complete scanner/SUBFORM comparison passes again for 85,401,600 output
cells. EQ identities, direct slot bounds, source/request/report hashes and
the revalidated earlier BRUSH-FILL native object/instruction bytes are retained.
Four later row jumps are explicit; complete schedule, plan construction and
earlier maps remain dependencies. See [the findings](../brush-fill-preparation.md).

## Row scanner and threshold neighbor count, 2026-10-05

[`scan-row-parity-20261005.json`](scan-row-parity-20261005.json) binds all 5,805
natural SCAN-ROW calls and 6,984 nested NEIGHBORS returns to fresh controls.
Each painting also repeats 44,544 local mask cases and 10,368 small-map row
queries. NEIGHBORS returns the matching in-picture count capped at three;
SCAN-ROW excludes RX, accepts the first matching cell with three neighbors
and returns TRIPT Z=4. The recovered row point composes all 278 linked SUBFORM
fills with 85,401,600 final map-cell comparisons. Complete scan-time map
equality checks cover 1,783,296,000 elements across both paints.

Fresh native maps/instruction bytes and canonical REA external records are
revalidated. The v1 return-value instrumentation bug is bound and excluded;
v2 preserves original multiple values. Prior boundary runs requested
SmallImage, scanner/control runs did not, but both have the same measured
320x480 maps and identical AA0/scene bytes; cross-capture scope is explicit.
Caller row bounds/MAX/patch selection, earlier maps and FLASH-SPOT graphics
remain dependencies. See [the findings](../scan-row.md).

## SUBFORM boundary construction and composition, 2026-10-05

[`subform-boundary-parity-20261005.json`](subform-boundary-parity-20261005.json)
retains all 278 PATCH-EDGE/LIST-FRAME/SUBFORM fill chains in two complete
paintings. Independent JS matches 27,509 outline positions, every derived
frame, count and return, and 85,401,600 complete output-map cell comparisons.
Both drawings and scene reports equal fresh controls byte for byte. Original
outline/frame return identities match the natural downstream arguments.

Both existing maps retain identity and contents through boundary construction;
1,112 complete vector equality checks cover 170,803,200 elements. All outlines
close and use integer TRIPT points; 241 start-Z mutations match. Some
zero-count fills have no natural PATCHDEX read, recorded per chain. The
evidence rederives exact PATCH-EDGE/LIST-FRAME/NEIGHBORS PLL mappings, validates
every decoded instruction byte and canonical REA external import/export, and
binds the two rejected incomplete captures. Full maps/native reports remain
ignored. SCAN-ROW inputs, earlier map history and integrated callers remain
open; stranded/MAX, fractional frame and POST-FILL value-2 conversion branches
are not validated by these captures. See [the findings](../subform-boundary.md).

## Full boundary-map comparisons, 2026-10-05

[`boundary-map-parity-20261005.json`](boundary-map-parity-20261005.json)
retains all 149 WRITE-LIST-TO-FILL-MAP and 70 CLEAR-FILL-MAP calls in two
complete paintings. Independent JS matches 35,905 list positions and
33,638,400 full-map output cell comparisons. Both paintings and scene reports
equal fresh controls byte for byte. The composed CFORM writer/median/start/
strategy sequence matches all 149 cases and 1,295,917 prior strategy-region
output cells in separate aligned observations of the same paintings.

Writers assign value 2 at valid VISPT coordinates, with 652 repeated
coordinates. Clears zero inclusive MAPFRAME rectangles, including observed
values 1/2/3, and preserve every cell outside those rectangles. The evidence
rederives both exact live-window/PLL matches, validates native instruction
bytes and REA canonical external report import/export, and retains the
initial observer's missing bound inputs. Out-of-picture writer guards are
native interpretation; none is exercised here. Other domains, original
input construction and integrated callers remain open. The SUBFORM follow-up
above derives its outline/frame but still requires earlier map history.
Full original maps and native reports stay ignored. See
[the findings](../boundary-map.md) for reproduction and scope.

## Three fill-preparation functions, 2026-10-05

[`fill-preparation-parity-20261005.json`](fill-preparation-parity-20261005.json)
retains 427 calls each to SET-MEDIANS, GOOD-START and FILL-STRATEGY, with
complete outline comparisons and 1,883,204 matching output cell comparisons
summed over the captured regions for each call.
JavaScript computes its own median rows and outline rotation before scanning.
Both AA0 files and scene reports match fresh controls byte for byte.

The evidence binds original frame inputs, outline/map digests, return and
identity behavior, native payload digests, per-call coverage and control
provenance. Values 0/1/2 and VISPT/TRIPT coordinates occur. Initial outlines
and boundary maps remain original inputs; cells beyond captured rectangles
remain unobserved. Full captures stay ignored. The derivation also retains
the rejected observer's measured extra-RX random-state advance. See
[the findings](../fill-preparation.md) for scope and reproduction.

## SUBFORM POST-FILL map comparison, 2026-10-05

[`post-fill-map-parity-20261005.json`](post-fill-map-parity-20261005.json)
retains 278 complete count/return comparisons, per-region before/after hashes,
frame bounds, natural target reader inputs and control provenance. JavaScript
matches all 1,130,814 captured output map cells. Both AA0 files and scene
reports match their fresh same-mode controls byte for byte.

Only fill values 0/1 and FLAG-BIT 32768 occur. The native value-2 conversion
remains inferred, and cells outside the declared rectangles are unobserved.
Original scene planning, frame construction and pre-fill maps remain inputs.
Raw maps stay ignored; the strict parser and derivation reproduce the
comparison from local captures. See [the findings](../post-fill-count.md).

## POST-FILL helper and native count writer, 2026-10-05

[`post-fill-helper-boundaries-20261005.json`](post-fill-helper-boundaries-20261005.json)
retains 427 paired MY-FILL/POST-FILL calls in two controlled paintings. All
arguments, return values and count boundaries agree; all 181 count changes
occur inside SUBFORM POST-FILL. The four other observed helpers have no
entry/exit count change. All 274 selector inputs match their completed
POST-FILL count and the existing measured JavaScript selector.

Both POST-FILL methods and four ordinary helpers have exact complete PLL
matches and Ghidra reports. Bounded native instructions identify the
SUBP-COUNT reset and accepted-cell increment in the SUBFORM method. REA
import/export preserves one canonical external analysis record. Both natural
paintings, their scene reports and the metadata run match fresh controls.
See [the focused findings](../post-fill-count.md) and the complete map
comparison above, which follows this helper-boundary capture.

## Brush count and assignment, 2026-10-04

[`brush-fill-count-and-assignment-20261004.json`](brush-fill-count-and-assignment-20261004.json)
retains two complete observer/control comparisons, all 274 selector counts,
their completed subform producers and the next assignment observations.
All results match the existing JS selector; all 70 subpart/record entries use
the selected object. Ten subparts change the brush binding by exit. The count
changes occur inside MY-FILL(SUBFORM); 5,805 SCAN-ROW entry/exit counts agree.

Six ordinary functions and the two actual MY-FILL methods have exact complete
PLL matches and Ghidra reports. The generated generic dispatcher is retained
as a zero-match observation. Four bounded method call sites are explicitly
static candidates for FILL-STRATEGY/POST-FILL. At that checkpoint the full count
algorithm was unrecovered; later preparation and POST-FILL map evidence above
measures both method outputs. Geometry in this earlier capture is summarized
and partial, even though paired event, count and brush observations are
complete within the wrapped boundaries.

Natural-report hashes are computed during offline derivation; optional report
bytes were not independently hashed by their original run summary. Full raw
reports, native windows, payloads and decompiler output remain ignored.
See [the function findings](../brush-fill-count.md) for scope and commands.

## Local native caller evidence, 2026-10-04

[`select-brush-native-caller-seed1234-20261004.json`](select-brush-native-caller-seed1234-20261004.json)
retains five exact named PLL object mappings, bounded instruction anchors and
two runtime breakpoint observations of
`DISPLAY-COLOR-PATCHES → BRUSH-FILL → SELECT-BRUSH`. Both runs matched a fresh
control's AA0 and scene-state report byte for byte. REA 3.2.1 imported and
exported a canonical external Ghidra record; that is recorded as an external
analysis, with no REA native provider session claimed.
See [the caller findings](../select-brush-caller.md) for the method, hashes and
scope. Full images, memory windows, payloads and decompiler output stay ignored.

## Earlier GitHub excerpts

These reports are extracted from GitHub job logs for run
[33986804721](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/33986804721),
commit `4046acfe27080d30b4a2d1caa7c2374151bfc508`.

| Report | Job ID | Artifact ID |
|---|---:|---:|
| `line-behavior-33986804721.txt` | 101361790985 | 9975418644 |
| `function-constants-33986804721.txt` | 101361790910 | 9975414360 |
| `object-probe-33986804721.txt` | 101361790871 | See run artifacts |

Each file preserves the text between its BEGIN/END checkpoints after removing
GitHub timestamp prefixes and normalizing line endings to LF. These are not
byte-identical copies of the Windows files; any hashes computed here identify
the normalized excerpts. No source reconstruction or executable bytes are
included beyond the bounded object headers previously collected by the probe.

The constant probe completed all 37 candidates with 436 summaries. Its CI job
failed in the subsequent JavaScript parser because array type descriptors were
not supported. The raw evidence was uploaded successfully. The parser now
accepts the observed array descriptors, and a regression test parses this
complete report. Constants of generic functions describe dispatch machinery;
they do not reveal the bodies of the methods. The next probe inspects methods.

The line probe has 30 completed calls, including the intentional reversed-RAN
error case. RAN was not seeded in that probe; its numeric outputs are not
deterministic reference vectors. DIRECTION returned NIL for all nine calls.
ANGLE-DIF and ANGLE-RANGE produced numeric results, but the independent boundary
validation must complete before claiming their reconstruction.

## Independent validation run

The `*-33987111580.txt` excerpts use the same timestamp-removal and LF
normalization for run
[33987111580](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/33987111580),
commit `c60f3db9661c9a8f43a7cb40e057eb5e1f1eb7db`:

- `line-validation`: job 101362631581, 108 completed numeric calls.
- `function-constants`: job 101362631648, 38 candidates and 439 summaries.
- `generic-methods`: job 101362631452, errors for all nine candidates.

All jobs completed; the method job's completion does not establish successful
method inspection. The constant parser now succeeds in Windows as well as
locally. ANGLE-RANGE is implemented and matches both saved line reports; see
[`angle-findings.md`](../../angle-findings.md).

`line-validation-33987402462.txt` comes from job 101363409339 in run
[33987402462](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/33987402462),
commit `69a8c986f0f357da76a3abee2702c77fadbcdd49`. It adds 19 direct MOD calls
to the previous validation cases and uses the same excerpt normalization.
The generic-method job in that run failed to complete; its log exposed an
attempt to autoload the missing `loop.fasl` from the probe's LOOP macro.

## Holdout and successful method inspection

The `*-34001269267.txt` excerpts are from commit
`ae4df59c427c266f271efc54183a86e7c1b1e152`, run
[34001269267](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34001269267).
They use the same log-excerpt normalization:

| Report | Job ID | Artifact ID |
|---|---:|---:|
| line-validation | 101400449701 | 9979555086 |
| generic-methods | 101400449796 | 9979554973 |

All 96 fresh arithmetic holdout calls match the existing JS implementation
exactly. Method inspection succeeds for eight candidates after replacing the
unavailable LOOP macro. SELECT-BRUSH remains a reported PROGRAM-ERROR. No
drawing method is invoked by that probe.

## Seeded floating RAN

`ran-float-34001498369.txt` is from commit
`404f91d6da89af72d5ca3d95909a3c040a62d280`, run
[34001498369](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34001498369),
job 101401061007, artifact 9979617529. It uses the same timestamp-removal and
LF normalization. The probe completed without errors: 64 groups each contain
eight RAN values and one following RANDOM value. The JS regression test matches
all 512 RAN values and all 64 subsequent state observations exactly, including
equal and reversed bounds. See [`random-findings.md`](../../random-findings.md).

## Exact method selectors

`generic-methods-34001927057.txt` is from commit
`752f7bff3ad26040fdeffaa0dd59550bac4df7e9`, run
[34001927057](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34001927057),
job 101402207455, artifact 9979738365, with the same excerpt normalization.
All eight generic candidates and three direct candidates complete without
errors. The report resolves the EQL selectors:

| Function | Selectors |
|---|---|
| PREP-LINE | NIL, plus the AARGB and INTEGER class specializations |
| MAPLINE | YPRIME, XPRIME, DIAG, HOZ, VERT |
| LINE-MAPPING | COMMON-GRAPHICS:DRAW, COMMON-GRAPHICS-USER::SKETCH |
| BUILD-FIGURE | SIT-POSE, TL-POSE |
| GENERATE-PERSON | DIETLIND, JOHNDOE, JANEDOE |

SELECT-BRUSH is an ordinary compiled function with ALL-BRUSHES, ENVIR, and ID
constants; its earlier generic-method inspection error was a probe mismatch.
MAKE-TWOPT takes X and Y. SCORE-MAP is generic, so its direct constant report
again describes dispatch machinery. These are callable-interface findings,
not recovered figure or rasterization algorithms, and do not prove a hidden
gallery mode.

## Initial point calls

`point-behavior-34002072931.txt` is from commit
`8a8b3b46b7b3d7646aa3eec84f36bf8db5a0db37`, run
[34002072931](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34002072931),
job 101402605665, artifact 9979780554, with the same excerpt normalization.
XYDIST completes all 48 calls (12 input pairs repeated across four seeds).
All 48 LOCK-WIGGLE groups report PROGRAM-ERROR. The handler covers both the
call and coordinate extraction, so this result does not yet localize the
failure. Random state advances before the error. Do not treat these as
successful point-sequence measurements. `point-shape.cl` separates the return
checkpoint from bounded shape inspection to resolve that ambiguity.

`point-shape-34002204114.txt` is from commit
`d73eb8de3e9748cdb69986a587655e4e27bbed1b`, run
[34002204114](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34002204114),
job 101402958139, artifact 9979817113, with the same excerpt normalization.
All three LOCK-WIGGLE calls return successfully. The result is a list of TWOPT
objects, not a single point. This localizes the previous error to our output
extraction. The corrected numeric probe maps coordinates over the returned
list and performs an unmeasured warmup before installing each measured seed.
POL-PT has retained arguments `(PT A D)`.

`point-behavior-34002307774.txt` is the corrected numeric capture, from commit
`3ca84911acc157516cc876ec7a9b15afc9c9d3a6`, run
[34002307774](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34002307774),
job 101403236262, artifact 9979846593. All calls succeed: 48 XYDIST results,
192 LOCK-WIGGLE paths, and 48 subsequent random-state observations. The path
is returned in reverse traversal order and includes the starting point. This
is the first complete point-list capture; formula and bit parity remain to
be established. `point-trace.cl` measures internal RAN/POL-PT arguments with
temporary wrappers and compares outputs/state against an unwrapped baseline.

`point-trace-34002445487.txt` is from commit
`ef3f70f7dbda1324f9ecad9e6a152fa940f67246`, run
[34002445487](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34002445487),
job 101403609503, artifact 9979887826, with the same excerpt normalization.
All 12 wrapped versus baseline comparisons report MATCH T, including returned
coordinates and subsequent RANDOM values. The first RAN(3,5) per group is the
probe's warmup, not an application call. See [`point-findings.md`](../../point-findings.md).

`point-behavior-34015358031.txt` is from commit
`50c27569cf2ffd19c8d581963a76b54fdb0d0e51`, run
[34015358031](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34015358031),
job 101438054549, artifact 9983721472. It adds eight endpoint pairs, giving
320 successful paths and 80 distance/state observations. The initial JS model
failed four repeated distance observations and 22 paths. These holdouts expose
real arithmetic gaps; they are not accepted as approximate passes. The next
trace records trigonometric results and products to localize the differences.

`point-trace-34015537884.txt` is from commit
`fe6ed1e79f88ae4632945ffd3191a18d9775e368`, run
[34015537884](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34015537884),
job 101438520127, artifact 9983769996, with the same excerpt normalization.
All 24 baseline comparisons match. It records 60 trigonometric pairs, including
40 doubles. Seven pairs expose differences in V8's built-in double trig.
The bounded high-precision helper matches all 40 double pairs. After the
distance and trig corrections, tests match all 320 paths and all 80 distance
and subsequent-state observations in the expanded numeric report exactly.

## Stroke references and compact command selection

The `*-34016252902.txt` excerpts come from commit
`22f37285f8509be172e7dcf625cf708363a9d035`, run
[34016252902](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34016252902),
using the same timestamp-removal and LF normalization:

| Report | Job | Artifact |
|---|---:|---:|
| stroke-links | 101440427759 | 9983982197 |
| hop-behavior | 101440427694 | 9983982317 |

The reference scan completes 2,098 object inspections with 28 matches and no
errors; its final names count is invalid because of the SORT/list-head bug
documented in [`stroke-findings.md`](../../stroke-findings.md). All 36 direct
hop calls succeed. SMALL mode declines the tested down-left unit step;
independent validation is pending. LOCK-WIGGLE's detected caller points toward
specialised figure detail rather than proving a general FLA role.

The `*-34016410110.txt` excerpts come from commit
`9b322098d58550ee2fa5dda2b5409c87d81f75f3`, run
[34016410110](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34016410110),
with the same normalization:

| Report | Job | Artifact |
|---|---:|---:|
| hop-validation | 101440841610 | 9984031801 |
| generic-methods | 101440841797 | 9984032480 |

All 150 grid calls succeed, confirming the seven compact direction choices
and the declined down-left unit step at all three new origins. The method
probe resolves all ten STORE-IN-FILE selectors and two SCORE-MAP methods.

`store-behavior-34016651940.txt` is from commit
`9a9efc6f1cdb91d773a768679f89fe2456d5fffd`, run
[34016651940](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34016651940),
job 101441473260, artifact 9984104109. The same normalization is used for
the report. Emitted string-stream characters are captured as numeric codes,
so their LF bytes remain distinguishable from report formatting. All 96
MOVE-TO/DRAW-TO calls succeed and match the JS output/state model; all 96
VECTOR/FILL calls fail with UNBOUND-VARIABLE before output is written.
`store-behavior-34016834286.txt` is from commit
`a1cbfdf6106718daaee3e5e07ccea2187fc7691c`, run
[34016834286](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34016834286),
job 101441969020, artifact 9984157663. This follow-up preserves the same
192 cases and identifies the missing runtime cell for VECTOR/FILL as
`COMMON-GRAPHICS-USER::CONTROLS-VISIBLE`. The next probe binds that Boolean
explicitly while retaining all other controls.

The updated probe records `controls=NIL|T` in each input record, doubling the
matrix to 384 cases. `parse-store-report.mjs` accepts both the older 192-case
capture and this expanded form without treating an omitted controls field as
an observed `NIL` value; `summarize-store-report.mjs` reports the distinction.

`store-behavior-34030806392.txt` is from commit
`927313f6768debdbbf76ffd2988fb07b5def651a`, run
[34030806392](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34030806392),
job 101479826002, artifact 9988530699, with the same normalization.
All 192 MOVE-TO/DRAW-TO calls succeed. All 192 VECTOR/FILL calls fail:
96 PROGRAM-ERROR cases with controls NIL and 96 UNBOUND-VARIABLE cases
with controls T, identifying `COMMON-GRAPHICS-USER::WOFFSET`. Neither
binding of the PLOT variable changes this result. These failures are not
emission parity data. The next metadata probe inspects the PLOT function
and FREE-PATH, which DRAW-CFORM references beside FREEHAND-FLAG.

## Screen isolation and FREE-PATH entry point

These runs use the same timestamp removal and LF normalization:

| Run | Commit | Report | Job | Artifact |
|---|---|---|---:|---:|
| [34031017111](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34031017111) | eb4a9082bec96a56d91e7a9400bd16e7c710daa7 | generic-methods | 101480399684 | 9988601624 |
| [34031149136](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34031149136) | b850b741263d69f28db48dd7af7febb820965f78 | generic-methods | 101480763787 | 9988643132 |
| 34031149136 | b850b741263d69f28db48dd7af7febb820965f78 | store-isolated | 101480764014 | 9988642045 |
| [34031301596](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34031301596) | e9cbcf8eff0d2c641777cb26e6ca7b59b708e0e6 | free-path-behavior | 101481185813 | 9988693186 |
| [34031454178](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34031454178) | 26675089a7f930621925f021583a2c63ab78920f | free-path-behavior | 101481607551 | 9988745693 |

Metadata resolves FREE-PATH(EDGE), PLOT(PTA PTB), POL-VPT(PT A D V) and
MAKE-VISPT(X Y VIS). Attempts to inspect ordinary functions as generics and
globals as functions are recorded failures, not successful method recovery.

The isolated writer report has 240 cases, with one recorded PLOT call each,
216 successful outputs, and 24 VECTOR/NIL-previous PROGRAM-ERROR cases.
The PLOT function is replaced, not forwarded, and `RESTORED T` is required.
The clean-room writer now matches those output bytes and previous-point states,
including observed half-cent ties toward zero (`1.125` -> `1.12`,
`-20.375` -> `-20.37`) and signed `-0.00`. A later natural VECTOR call also
establishes nearest-cent rounding away from exact ties. See
[stroke-findings.md](../../stroke-findings.md) for the scoped parity claim.

The first two FREE-PATH reports each contain 12 failures before any RAN or
POL-VPT call. The second localizes TYPE-ERROR to the Boolean VIS field:
the datum is NIL or T and the expected type is NUMBER. Both restore the
temporary dependency wrappers. No freehand path was captured in those runs.

`free-path-validation-34031848492.txt` is from commit
`7e591a98327b8529e9ff613ac7388266276d2569`, run
[34031848492](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34031848492),
job 101482699457, artifact 9988778393. It warms dispatch, compares a traced
call with an unwrapped baseline, and restores RAN/POL-VPT/XYDIST. All 16
comparisons report `MATCH T`. Inputs cover horizontal, vertical, diagonal,
double-coordinate, three-point, and VIS values -1, 0, 1, and 2. This validates
the captured point sequences and random state for those inputs, but does not
yet prove every branch of FREE-PATH or the caller's edge-list setup.

## Brush-state census and reader boundary

`brush-metadata-34065878090.txt` is the normalized excerpt from run
[34065878090](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34065878090),
commit `07a25ec5414c61b99b687502a5923005922772f6`, job 101574411630,
artifact 9998916677. It is read-only: the direct startup checkpoint leaves
`BRUSH`, `FILL-MAP`, and the other working cells unbound, while `ALL-BRUSHES`
is a six-element list of `PAINT-BRUSH` objects, `BOUNDARY-VALUE` is 3, and
`PREVDEX` is -1. The shape report intentionally does not expose slot values.

`brush-accessors-34066498538.txt` is the normalized class census from run
[34066498538](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34066498538),
commit `affe001f41bf123c28ce64a1fca5e05713e7dfe3`, job 101576064382,
artifact 9999101114. The first object is a `STANDARD-CLASS` instance of
`COMMON-GRAPHICS-USER::PAINT-BRUSH` with seven slots: `ID`, `ENVIR`, `PERIM`,
`CORE`, `WIDTH`, `RAD`, and `CELLS`. This is a layout finding, not a claim
about initialization or slot semantics.

The later tiny reader probe is preserved in the workflow log for run
[34066996343](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34066996343),
commit `b6f20a352260a4362090ef5f9b07eae60dd38027`, job 101577399905. It
successfully reaches separate top-level checkpoints, calls the existing
`COMMON-GRAPHICS::WIDTH` reader on the first `ALL-BRUSHES` object, and returns
the integer 0. The call used no `SLOT-VALUE`, MOP mutation, brush selection, or
fill routine. Because this is one startup brush in a direct checkpoint, the
zero is not generalized to all brushes or treated as the runtime brush width.

`brush-readers-34067627399.txt` is the normalized follow-up from run
[34067627399](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34067627399),
commit `9c02d9f11bff45e7597d14caee861fbb57b87a67`, job 101579084711,
artifact 9999448702. It repeats the width boundary and adds one direct
existing reader: `COMMON-GRAPHICS::ID` returns a `FIXNUM` value of 0 for the
first startup brush. The remaining readers are intentionally separate probes;
this report still contains no brush selection, slot writes, or fill-map use.

`brush-readers-34067726198.txt` is the next normalized reader capture from run
[34067726198](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34067726198),
commit `bef7b071cec55cea4b05142978239501e8e7beb0`, job 101579348428,
artifact 9999478570. It repeats the width and ID measurements and shows the existing
`COMMON-GRAPHICS-USER::ENVIR` reader returns a `CONS` for the first startup
brush. The value itself is not printed, so no environment structure is
inferred from this type-only boundary.

`brush-readers-34067834162.txt` extends the same isolated sequence in run
[34067834162](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34067834162),
commit `5d4518a93b5df7a878f561ebf09ee1527826eab5`, job 101579629325,
artifact 9999511639. The existing `RAD` reader completes and returns a
`FIXNUM` value of 0 for the first startup brush. `ENVIR` remains type-only;
the probe still performs no writes or fill-map initialization.

`brush-readers-34067944755.txt` continues the sequence in run
[34067944755](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34067944755),
commit `16047cdf3a041be9a6cc0ab25663a60f0b279de4`, job 101579925193,
artifact 9999543004. The existing `PERIM` reader completes and returns
`NULL` for the first startup brush. This is a type boundary only; no perimeter
contents or geometry are inferred.

`brush-readers-34068037439.txt` adds the existing `CORE` reader in run
[34068037439](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34068037439),
commit `368a1c45e0be7fe2e20c8f8705a45daf9449685e`, job 101580174673,
artifact 9999570347. `CORE` completes and returns `NULL` for the first startup
brush. The only remaining generated reader in the seven-slot census is
`CELLS`; it will be measured separately before any fill routine is considered.

`brush-readers-34068150338.txt` completes the first-object reader boundary in
run [34068150338](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34068150338),
commit `126e94183879439e7ac2adefd2f3638ca3c9b567`, job 101580477198,
artifact 9999605921. `CELLS`
returns a `FIXNUM`, not an array, in this startup object; its scalar value was
not printed in that run. The next census reads all six brushes and prints only
bounded scalar/list summaries.

`brush-census-34068394324.txt` is the normalized all-object census from run
[34068394324](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34068394324),
commit `2d0e1f069b9663d2cadbc739844a002d56a2626c`, job 101581131660,
artifact 9999680699. The list actually contains seven `PAINT-BRUSH` objects.
Brush 0 is a sentinel with ID/width/radius/cells all zero, environment `(0
100)`, and NIL perimeter/core. Brushes 1–5 have measured profiles:

| ID | Width | Radius | Cells | Environment band |
|---:|---:|---:|---:|---|
| 1 | 3 | 1 | 5 | 100–3000 |
| 2 | 5 | 2 | 12 | 3000–8000 |
| 3 | 7 | 3 | 49 | 8000–16000 |
| 4 | 13 | 6 | 121 | 16000–60000 |
| 5 | 17 | 8 | 239 | 60000–120000 |

The report prints only the first four list elements for `PERIM` and `CORE` and
was intentionally bounded to indices 0–5. It establishes that brush 0 is not a
meaningful behavioral target; the complete masks and seventh profile are
preserved by the later 34068649921 capture below.

## Complete brush masks and fill metadata

`brush-census-34068649921.txt` is the completed read-only census from run
[34068649921](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34068649921),
commit `89f5718de345ed2c21dfcbc44a4e9248b0bdbb00`, job 101581829016, artifact
9999752272. It raises the print bound, reads all seven `ALL-BRUSHES` entries,
and preserves every ordered `PERIM` and `CORE` point list. The profiles are
IDs 0–6; brush 0 is a sentinel and brush 6 is `(width=19 radius=9 cells=329)`
with ENVIR `(120000 200000)`. The earlier `34068394324` report is intentionally
kept as a bounded predecessor; it omitted index 6 and truncated list values.

`fill-metadata-34068649921.txt` is the matching read-only routine census from
the same run, job 101581829103, artifact 9999751657. It records successful
`ARGLIST`/type discovery for `INIT-MAPS`, `CLEAR-FILL-MAP`,
`WRITE-LIST-TO-FILL-MAP`, `SELECT-BRUSH`, `BRUSH-STROKE`, `SCREEN-AND-STORE`,
`PAINT-FILL`, `BRUSH-FILL`, `BRUSH-FILL-SUBPART`, and `RECORD-BRUSH`; `EDGE-PATH`
has no function binding. No candidate is invoked.

`fill-function-constants-34068649921.txt` is a focused excerpt from the
complete constants report (job 101581829081, artifact 9999751800). It records
the retained symbols for brush selection, map creation/clearing, list writes,
stroke emission, and the scan/fill helper chain. `INIT-MAPS` references
`*PIC-WIDE*`, `*PIC-HIGH*`, `MAKE-ARRAY`, `PATCH-MAP`, and `FILL-MAP`; the
constants establish the dependency surface but do not establish runtime map
dimensions or boundary comparison semantics.

`init-maps-34069679558.txt` is the isolated behavioral report from run
[34069679558](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34069679558),
commit `722ec4375618a8b612e193e2d52572460aced20e`, job 101584584107, artifact
10000042831. It binds `*PIC-WIDE*`, `*PIC-HIGH*`, `PATCH-MAP`, and `FILL-MAP`
only through `PROGV`, then invokes `INIT-MAPS` for `(3 5)`, `(5 3)`, and `(1 1)`.
The measured result is a fresh zeroed rank-2 `PATCH-MAP` with
`(UNSIGNED-BYTE 16)` elements and an independent fresh zeroed `FILL-MAP` with
`(UNSIGNED-BYTE 4)` elements. The primary return is the fill map; a repeated
call replaces both arrays. Every case reports `RESTORED T` and
`BINDINGS-RESTORED T`. The report does not claim coordinate indexing or fill
write semantics.

`brush-stroke-isolated-34071136475.txt` is the successful load and symbol
resolution checkpoint from run
[34071136475](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34071136475),
commit `72ab3a8b36c6edddc73f21a0e3698fb8db660d16`. Static-marker output
confirms that `BRUSH-STROKE`, `SCREEN-AND-STORE`, `IN-SUB-FRAME`,
`MAKE-TWOPT`, and the `ID` reader are present and callable in the direct
startup image. The follow-up replacement checks install a temporary
`SCREEN-AND-STORE` stub and a temporary `IN-SUB-FRAME` stub, call each stub
directly, and restore both original function cells
(`STAGE-2-SCREEN-RESTORED` and `STAGE-3-INSIDE-RESTORED`). This is a
hook-safety result only; it does not yet invoke `BRUSH-STROKE` or establish
map writes, brush selection, or output parity. The earlier failed
formatted-output checkpoint is retained in
`brush-stroke-isolated-34070909268.txt` as a probe-debugging record.

`brush-stroke-isolated-34071470348.txt` extends that probe through private
environment setup in run
[34071470348](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34071470348),
commit `93601fd1f4367a37b59c283dafd2fa974d431ac4`. A `PROGV` environment with
16×16 typed maps, startup brush 1, boundary value 3, and zero `CDEX`/`SDEX`
enters successfully; the bindings, map dimensions, brush ID, and post-exit
binding restoration all pass. `BRUSH-STROKE` is still not called in this
checkpoint.

`brush-stroke-isolated-34071673602.txt` is the first successful single-call
`BRUSH-STROKE` checkpoint from run
[34071673602](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34071673602),
commit `7e3d6796bf45168ef1fffc6cd926f3cf1c657727`. With a private 16×16
environment, startup brush 1, value 1, zero `CDEX`/`SDEX`, and `PATH=NIL`,
the call reaches `AFTER-STROKE`; both private maps remain all-zero, and the
function cells and dynamic bindings restore. This is a no-path branch result,
not evidence that a nonempty path stamps no cells.

`brush-stroke-isolated-34071834659.txt` repeats the same isolated environment
with a one-point path created by `MAKE-TWOPT(7,7)` in run
[34071834659](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34071834659),
commit `949eb7d5add40ea12420d73086e27fbf1c4349c5`. The singleton path also
reaches `AFTER-STROKE` and leaves both maps zero-filled, with cleanup intact.
The next probe adds one horizontal segment; it is the first case expected to
exercise path iteration rather than an empty/singleton path boundary.

`brush-stroke-isolated-34072022757.txt` records that two-point case in run
[34072022757](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34072022757),
commit `4288cade31db7517a621086bc21aedd0dbc3e3f3`. It reaches the post-call
checkpoint and remains zero-filled while the isolated `IN-SUB-FRAME` stub
returns `NIL`. That dependency gate is intentionally kept separate from the
next run, which uses the same two points with the predicate stub returning `T`.

`brush-stroke-isolated-34072198444.txt` is the first in-frame write result,
from run
[34072198444](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34072198444),
commit `a9acaf2f6e36d61d863011a06551a9f38f39dc3e`. With the same two points
and `IN-SUB-FRAME` forced to `T`, the routine writes 12 nonzero cells to the
private `FILL-MAP` and zero cells to `PATCH-MAP`; both function cells and all
dynamic bindings restore. The current report records the counts only; a
follow-up will capture the exact row-major indices and values.

`brush-stroke-isolated-34072445077.txt` captures those exact cells in run
[34072445077](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34072445077),
commit `59833eeda631bbfe15756faac29a49e1f1c45773`. The 12 values are all
`1`, at row-major indices `102–104`, `118–120`, `134–136`, and `150–152` on
the known 16×16 map; `PATCH-MAP` remains zero. The report intentionally keeps
these as row-major indices, not X/Y coordinates, until an asymmetric map or
origin/axis holdout distinguishes the two dimensions.

The boundary-value holdout kept that exact geometry and changed only `VALUE`
from `1` to the measured `BOUNDARY-VALUE` of `3`; it tests whether the map
stores the supplied value directly or applies boundary-specific logic.

`brush-stroke-isolated-34072609079.txt` confirms direct propagation in run
[34072609079](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34072609079),
commit `1cb415c9a0fd72f567e99e174d55175e7f737da1`: the same 12 row-major
indices now contain value `3` instead of `1`, with zero `PATCH-MAP` cells and
the same restoration markers. The value argument is therefore not merely a
Boolean gate in this case.

The next holdout changes only the second point to create a vertical segment;
its transposed footprint will test the map's axis/origin interpretation while
the report continues to use row-major indices rather than prematurely naming
them X/Y.

`brush-stroke-isolated-34072790047.txt` is the vertical holdout from run
[34072790047](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34072790047),
commit `f723c4bc7b58370c5f03e17e619284932844a7e6`. The cells are
`102–105`, `118–121`, and `134–137`, all value `1`. Compared with the
horizontal result, this transposes the 4×3 footprint to 3×4. On the known
`(16 16)` maps, the clean-room model now treats the first coordinate as the
outer row-major dimension (`index = first * height + second`) for these brush
writes; this is still a measured map-write convention, not a claim about every
other routine's coordinate handling.

The next holdout keeps the horizontal path and value 1 but selects startup
brush 2, extending the map-write measurement to the next measured core mask.

`brush-stroke-isolated-34073138334.txt` is that brush-2 capture from run
[34073138334](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34073138334),
commit `605d135fe2612328e68fa1ceb30e760c61e4ceb5`. It writes 26 value-1
cells and no patch cells. The exact index set matches the union of the two
translated brush-2 `CORE` masks in the new JS fixture.

The next holdout keeps the same path and value but selects startup brush 3,
extending this core-mask comparison one profile at a time.

`brush-stroke-isolated-34073376591.txt` is the brush-3 capture from run
[34073376591](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34073376591),
commit `eda581602e5ca740ffc9d65e2f65a85d7ed68aeb`. It writes 70 value-1
cells and no patch cells; the exact index set matches the union of the two
translated brush-3 `CORE` masks, and the JS fixture now covers three profiles.

The next probe returns to brush 1 and changes only the second point to `11,7`,
testing whether a gapped path stamps the supplied vertices or interpolates
between them.

`brush-stroke-isolated-34073609021.txt` is the gapped brush-1 capture from run
[34073609021](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34073609021).
With points `(7,7)` and `(11,7)`, it writes exactly 18 value-1 cells:
`102–104`, `118–120`, `134–136`, `166–168`, `182–184`, and `198–200`.
These are two disjoint translated brush-1 `CORE` footprints; there are no
intermediate cells in the gap and `PATCH-MAP` remains zero. The JS helper and
fixture now cover this measured non-interpolation case. The result is scoped
to this path and dependency setup; arbitrary gaps, overlaps, clipping, and
`CDEX`/`SDEX` behavior remain open.

The next probe selects a larger startup brush with the adjacent horizontal
path, keeping path topology fixed while extending the measured core-mask
comparison.

`brush-stroke-isolated-34073990973.txt` is the brush-4 capture from run
[34073990973](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34073990973),
commit `b2917007340ace2cb848c8751a0e100ba0244543`. With the same adjacent
points `(7,7)` and `(8,7)`, it writes exactly 108 value-1 cells and no patch
cells. The row-major index set matches the union of the two translated
brush-4 `CORE` masks; the JS helper and regression fixture now cover the
fourth measured profile.

The combined direct Stage 23 matrix in
`brush-stroke-isolated-34145100465.txt` ([run
34145100465](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34145100465))
repeats brushes 1–4 in one corrected report. It records 12, 26, 70, and 108
value-1 fill cells respectively, one screen-forwarding call per case, no
patch writes, and clean return for every case. This is the retained four-
profile fixture; the earlier single-profile artifacts remain useful for
history and cross-checking.

The follow-up matrix in `brush-stroke-isolated-34145707021.txt` ([run
34145707021](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34145707021))
adds the repeated interior path `(7,7)→(8,7)→(7,7)`. Brush 1 still writes
the same 12 unique cells, forwards one screen call containing all three points
including the repeated endpoint, and restores cleanly; the predicate count is
27 rather than the two-point baseline's 18.

The edge diagnostic in `brush-stroke-isolated-34146017804.txt` ([run
34146017804](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34146017804))
uses `(0,0)→(1,0)` with the forced in-frame predicate. It forwards the path
once, writes only cell `0`, and raises `SIMPLE-ERROR`; this is retained as a
partial-write/error boundary, not as a general clipping rule.

The next probe should restore a real scene context while exposing the
downstream screen/writer context without changing the private map setup.

`brush-stroke-isolated-34074489559.txt` is the edge diagnostic from run
[34074489559](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34074489559),
commit `2e91711e2b5d9260ca9580517447be0177a9756b`. With brush 1 and points
`(0,0)` and `(1,0)`, the forced `IN-SUB-FRAME=T` call raises `SIMPLE-ERROR`
before `AFTER-STROKE`; one partial fill write survives at row-major index `0`,
`PATCH-MAP` stays zero, and the function/dynamic bindings restore. This is an
unchecked boundary-write result under the dependency stub, not a general
clipping rule. The JS helper therefore retains its explicit provisional
out-of-map skip policy pending broader in-frame and array-write probes.

The next probe should use a repeated or overlapping interior vertex, where no
boundary error can obscure duplicate-path semantics.

`brush-stroke-isolated-34074832466.txt` is the aligned CDEX holdout from run
[34074832466](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34074832466),
commit `55053468d397b075cfca4690612bc6c02cfbaf05`. It changes positional and
dynamic CDEX from `0` to `1` while SDEX remains `0`; the adjacent brush-1 path
still writes exactly the baseline 12 value-1 cells and no patch cells. The
routine returns normally and restores both function cells and dynamic
bindings. The capture only constrains isolated map effects; the screen/file
consumers were stubbed.

The next holdout changes only the aligned SDEX index to `1`.

`brush-stroke-isolated-34075045090.txt` is the aligned SDEX holdout from run
[34075045090](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34075045090),
commit `c94b9c881059dc0a474c19cfb7d4d96cc8e39e85`. It changes positional and
dynamic SDEX from `0` to `1` while CDEX remains `0`; the adjacent brush-1 path
again writes exactly the baseline 12 value-1 cells and no patch cells. The
routine returns normally and restores both function cells and dynamic
bindings. As with the CDEX capture, this constrains only isolated map effects
because screen/file consumers were stubbed.

The next probe should use a repeated interior vertex to test path idempotency.

`brush-stroke-isolated-34075328544.txt` is the repeated-vertex capture from
run [34075328544](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34075328544),
commit `18aca3d0cea395e05d61cc72af13c643fc39630b`. The path
`(7,7)→(8,7)→(7,7)` writes exactly the same 12 value-1 cells as the adjacent
two-point baseline, with no patch writes; all functions and bindings restore.
The JS helper now has a matching idempotency regression. The capture only
constrains the private map effect because screen/file output remains stubbed.

The next probe should capture stubbed `SCREEN-AND-STORE` arguments for an
interior path while retaining the controlled map setup.

`brush-stroke-isolated-34075683103.txt` is the forwarding capture from run
[34075683103](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34075683103),
commit `0a4fc7ddf24fb71f91f3db1eba9b53ca2a99864e`. With
`IN-SUB-FRAME=NIL`, the stub sees one call, forwarded indices `0,0`, and the
three numeric points `(7,7)`, `(8,7)`, `(7,7)` in order. Both private maps
remain zero; `IN-SUB-FRAME` is called 27 times; the stroke returns and restores
all function/dynamic bindings. The report deliberately stops at forwarding:
the stub does not stand in for GUI/file output.

The next probe should vary forwarded indices under `IN-SUB-FRAME=NIL`.

`brush-stroke-isolated-34075893528.txt` is the forwarded-CDEX capture from run
[34075893528](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34075893528),
commit `bdec9e4c0380c9564a0b08eb8391dec149bc1e91`. With aligned CDEX=`1` and
SDEX=`0`, the recorder sees `SCREEN-ARGS 1 0`, one call, and all three path
points in order. Both maps remain zero; the predicate count is 27; return and
restoration markers match the baseline. This is forwarding evidence only—the
real screen/file consumer remains replaced.

The next holdout changes only aligned SDEX to `1`.

`brush-stroke-isolated-34076151916.txt` is the forwarded-SDEX capture from run
[34076151916](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34076151916),
commit `aebdbcc9331f6d2c60f82aa0dac6180d4383b0e7`. With aligned CDEX=`0` and
SDEX=`1`, the recorder sees `SCREEN-ARGS 0 1`, one call, and all three points
in order. Both maps remain zero; the predicate count is 27; return and
restoration markers match the baseline. Alongside the baseline and forwarded
CDEX captures, this completes the isolated forwarding matrix while leaving the
real screen/file consumer replaced.

The next probe should instrument that consumer boundary rather than add more
map-only cases.

The measured profile module is
[`engine/src/aaron-brushes.js`](../../../engine/src/aaron-brushes.js). Its unit
test parses the normalized census and compares every scalar, mask, point order,
duplicate, and gap, so the clean-room data cannot silently drift from the
captured report.

## Direct SCREEN-AND-STORE frontier

`screen-entry-frontier-34093884222.txt` is the corrected direct-call capture
from run [34093884222](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34093884222),
commit `557e9776f879e2dbfd1203bc8eb9eb5b3f62dc8f`, job `101653042992`,
artifact `10007843734`. The probe calls the original `SCREEN-AND-STORE` once
with a private three-point path and bounded WATCH/PREP/PLOT/STORE recorders;
the report is a normalized copy of the artifact's `screen-entry-frontier.txt`.

The call reaches `WATCH-FOR-MESSAGES` exactly once, then signals
`UNBOUND-VARIABLE` for `COMMON-GRAPHICS-USER::MPLAN`. No PREP-LINE, PLOT, or
STORE-IN-FILE call occurs. The `HANDLER-BIND`/`CATCH` boundary now records the
condition before unwind and the probe restores all replaced function cells and
dynamic bindings. This is a dependency frontier, not evidence that an
uninitialized screen call can emit a file. The next screen probe must establish
the original scene/colour context that binds `MPLAN` (and then record the next
frontier) rather than guessing a substitute plan object.

`planning-metadata-34094924609.txt` is the read-only constructor-linkage
follow-up from the same matrix, run
[34094924609](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34094924609),
commit `b0f6364ffca721fb2c4f3dfc5c295a68cf02d200`, job `101656287967`,
artifact `10008213232`. `MASTER-PLAN`
has arglist `(NIL T)`; `MAKE-PLAN` has
`((COMMON-GRAPHICS:ID COMMON-GRAPHICS-USER::SCRIPT) T)`. Both retain CLOS
constructor constants, but the `MAKE-PLAN` constructor is not `MASTER-PLAN`
constant 1 or 5 by `EQ`. `MPLAN`, `PREFS`, `SDEX`, and `FIGDEX` remain
 unbound. This is linkage evidence only; neither constructor was invoked.

`planning-call-trace-34098634519.txt` is the first append-safe runtime call
trace, from run
[34098634519](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34098634519),
commit `7b884656600fba7f27e58ee292542145e8041d17`, job `101667768442`, and
artifact `10009593887`. The original probe installed wrappers around the
ordinary compiled and generic entry cells, then the normal screensaver startup
called them: `SET-UP-SCREEN-SIZE`, `RUN-AARON`, `DOIT`, `INIT-RANDOM`, `MAIN`,
`MASTER-PLAN`, `DEVELOP-PLAN`, `SELECT-CANVAS`, `INIT-MAPS`, `PROTOCOL`, and
`RPARSE` all appear, followed by repeated `SCRIPT` calls. The report has 259
entries, 253 exits, no trace errors, and reaches the 512-event bound during
`SCRIPT`. This also resolves the previous empty-trace ambiguity: the wrapper
logger had captured a closed `WITH-OPEN-FILE` stream and swallowed its write
errors; reopening the report for runtime appends makes the calls visible.
The compact normalized evidence is in the linked file; the complete report
remains in the GitHub artifact.

`planning-call-trace-focused-34099250163.txt` is the follow-up trace from run
[34099250163](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34099250163),
commit `351cad8ab4d86fa54850410271973486bd3d617a`, and artifact
`10009828004`. It omits the high-fanout `SCRIPT` wrapper and raises the event
bound to 1,024. The normal path reaches `DRAW-CFORM`,
`INITIALISE-PICTURE-PLANE`, `SCREEN-AND-STORE`, `PREP-LINE`, and
`STORE-IN-FILE`; it records 515 entries, 509 exits, and no trace errors before
the bound. `MPLAN` is a `PLAN` by the first `RPARSE` call, while `BRUSH` and
`RPLANE` are bound before `PREP-LINE`; the private `FILL-MAP` is a
`(320 480)` unsigned-byte-4 array. `STORE-IN-FILE` accounts for 445 entries,
so the next pass will leave that writer unwrapped to expose its downstream
line/brush/plot calls.

`planning-call-trace-downstream-34099782995.txt` is the next bounded pass from
run
[34099782995](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34099782995),
commit `fb51505d2d4e0c2e586b24d88e94f5da56994ded`, job `101671310643`, and
artifact `10010008363`. It leaves `STORE-IN-FILE` unwrapped and instruments
its downstream names. The first `DRAW-CFORM` repeatedly enters
`LINE-MAPPING → MAPLINE → PLOT` (196, 196, and 102 entries respectively)
before the 1,024-event bound; there are 516 entries, 508 exits, and no trace
errors. No screen/brush edge appears before this sampling limit, so that
absence is not a negative call-graph result. The next pass omits these three
high-fanout mapping/plot wrappers to reach later startup stages.

`planning-call-trace-screen-34100143844.txt` is the screen/brush follow-up
from run
[34100143844](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34100143844),
commit `5ccd36e1691ddab187f778317242fb6c275ce3b7`, job `101672469636`, and
artifact `10010148779`. It omits the mapping/plot wrappers and reaches
`GENERATE-PERSON`, `BUILD-FIGURE`, `DRAW-FIGURE-CFORMS`, `FREE-PATH`,
`BRUSH-STROKE`, `SCREEN-AND-STORE`, `WATCH-FOR-MESSAGES`, and `PREP-LINE`.
The first integrated brush call receives an eight-`TRIPT` path, value `3`,
`CDEX=1`, `SDEX=0`, with `BRUSH` typed `PAINT-BRUSH`, `RPLANE` typed `FIXNUM`,
`RGB-MAP` a `CONS`, and the private fill map a `(320 480)` unsigned-byte-4
array. The report has 516 entries, 508 exits, and no trace errors; 254
`HOP-OR-DRAW` entries consume the 1,024-event bound. The compact evidence
preserves the distinction between observed integration and still-unseen later
calls.

`planning-call-trace-continuation-34100708130.txt` is the bounded continuation
from run
[34100708130](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34100708130),
commit `6a0a2ab37a3a551e6a26b62d7a78c1121a2c34ac`, job `101674263968`, and
artifact `10010369502`. It leaves `HOP-OR-DRAW` unwrapped and records 41
`BRUSH-STROKE`, 40 `SCREEN-AND-STORE`, 40 `WATCH-FOR-MESSAGES`, and 76
`PREP-LINE` entries, with 516 entries, 508 exits, and no trace errors. The
1,024-event bound occurs inside the fortieth screen call; this is sampling
evidence, not a termination claim. The next pass omits only the message-loop
and preparation wrappers to expose later generator continuation.

`planning-call-trace-late-34101175339.txt` is the follow-up from run
[34101175339](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34101175339),
commit `59c7bd653864efd7a8d540fe20f8fd7dee5157fa`, job `101675739785`, and
artifact `10010542952`. It omits `WATCH-FOR-MESSAGES` but retains
`PREP-LINE`, producing 76 `BRUSH-STROKE`, 73 `SCREEN-AND-STORE`, and 73
`PREP-LINE` entries (plus 70 `DRAW-CFORM`) before the 1,024-event bound. There
are 515 entries, 509 exits, and no trace errors. The source still contained
`PREP-LINE` in this pass; the next probe removes it explicitly so later
figure-finalization calls can be sampled.

`planning-call-trace-generator-34101507272.txt` is the generator-continuation
trace from run
[34101507272](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34101507272),
commit `80a328daecdc3b6f3c12b64f42a5a00a1f9452c0`, job `101676776120`, and
artifact `10010667597`. With message, preparation, hop, and mapping wrappers
omitted, the run reaches `MAKE-ARTWORK`, `MAKE-PAINTING-COLORS`, and 18
`FREE-PATH` calls before repeated `NEW-START`/`END-START` → `BRUSH-STROKE` →
`SCREEN-AND-STORE` sequences. It records 515 entries, 509 exits, and no trace
errors; 100 `NEW-START` and 97 `END-START` entries consume the 1,024-event
bound. The next pass omits those two helpers to sample later continuation.

`planning-call-trace-after-start-34101957681.txt` is the follow-up from run
[34101957681](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34101957681),
commit `ad43b071c0ca39dfb883d7052ebf5f7fb10dabc4`, job `101678193826`, and
artifact `10010841138`. With the start helpers omitted, it records 200
`BRUSH-STROKE` and 196 `SCREEN-AND-STORE` entries, plus 44 `DRAW-CFORM`, two
`FREE-PATH`, and three `PAINT-FILL` entries. There are 515 entries, 509 exits,
and no trace errors; the 1,024-event bound lands in the two-hundredth brush
call. The next pass leaves those two high-fanout boundaries unwrapped to
sample post-stroke/finalization edges.

`planning-call-trace-finalization-34102306571.txt` is the post-stroke trace
from run
[34102306571](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34102306571),
commit `50f031dd0ba73e6962f516ebf32d4692ad52ca77`, job `101679281325`, and
artifact `10010974915`. It omits the brush/screen wrappers and reaches three
`GENERATE-PERSON` → `BUILD-FIGURE` → `DRAW-FIGURE-CFORMS` passes, 118
`DRAW-CFORM`, and 55 `PAINT-FILL` entries. There are 514 entries, 510 exits,
and no trace errors; 316 `GOOD-START` entries consume the 1,024-event bound.
The next pass omits `GOOD-START` to expose later composition/finalization.

`planning-call-trace-after-good-34102771315.txt` is the completed control-flow
trace from run
[34102771315](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34102771315),
commit `ffbaf4348b735930c058aa317d3ce4a40a35ae28`, job `101680773883`, and
artifact `10011150077`. With `GOOD-START` and all high-fanout stroke/screen
helpers omitted, it finishes without the 1,024-event bound: 107 entries, 105
exits, and no trace errors. `MAIN` returns after `DISPLAY-COLOR-PATCHES`, 43
`PAINT-FILL` calls, and `PROTOCOL`; `DOIT` calls `WRITE-PAINTING-RECORD` once
for image `0`. At that point `MPLAN` is `PLAN`, `BRUSH` is `NULL`, `RPLANE`
is `FIXNUM`, `FILL-MAP` is `(ARRAY (UNSIGNED-BYTE 4) (320 480))`, and
`RGB-MAP` is a `CONS`. The same artifact contains one complete 142,806-byte
`aa0` painting. This closes the broad startup call-graph phase; parity work
now targets exact output records and random-state consumption.

`planning-call-trace-canvas-values-34104396531.txt` is the numeric canvas-state
follow-up from run
[34104396531](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34104396531),
commit `4a7e002e8dc3063915e82f419ad00b2389bcd14b`, job `101685960516`, and
artifact `10011780947`. It records 92 entries, 90 exits, and no trace errors.
For the default premium compact branch, `SET-UP-SCREEN-SIZE(NIL)` leaves the
engine at `*SCREEN-WIDTH*=640`, `*SCREEN-HEIGHT*=480`, `*PIC-HIGH*=768`, and
five 320-pixel width cells while `*PIC-WIDE*`, `RIGHTMAX`, and `TOPMAX` remain
unbound. `SELECT-CANVAS(NARROW)` then sets `*PIC-WIDE*=320`, `*PIC-HIGH*=480`,
`RIGHTMAX=319`, and `TOPMAX=479`; the private fill map is
`(ARRAY (UNSIGNED-BYTE 4) (320 480))`. The harness metadata reports a separate
1024x768 host screen. This is a measured default-branch transition, not a
universal display-size rule. The same run captured a complete 141,792-byte
`aa0` painting with SHA-256
`bf957ce28279e9bfb40954bf495bf5d714f5311554a73c493bb381ee8c50cdd0`.

`planning-canvas-size-holdouts-34105595078.txt` records two fresh-process size
holdouts from run
[34105595078](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34105595078),
commit `f1ab8055e154d2b10b66acfc3dd44723be42ddbd`. The 1024x768 job (job
`101689749454`, artifact `10012226732`) selects a 512x768 canvas and writes a
complete 207,144-byte, 148-colour `aa0`; the 1920x1080 job (job `101689749722`,
artifact `10012239878`) selects 960x1080 and writes a complete 466,378-byte,
148-colour `aa0`. Both traces show `RIGHTMAX`/`TOPMAX` as the selected width
and height minus one. These are controlled size interventions, not seeded
random comparisons; they confirm a reachable high-resolution path while the
universal dimension rule remains open.

`planning-random-seed-holdouts-34109307251.txt` is the first completed seeded
planning holdout from run
[34109307251](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34109307251),
commit `54349ea7f8ada10a8e94df2ae53a6472e2b15e97`, with artifacts
`10013714162`, `10013686963`, and `10013684730`.  The dynamically resolved
`EXCL:MAKE-RANDOM-STATE-FROM-SEED` path successfully constructs and installs a
`COMMON-LISP:*RANDOM-STATE*` object for seeds 1234 and 5678.  A copied-state
preview is repeatable before startup (`1234` gives `13,13,41` in both fresh
processes), but `INIT-RANDOM` leaves different post-call previews, first `RAN`
values, canvas branches, and AA hashes for the two 1234 processes.  At the
`INIT-RANDOM` boundary `COMMON-GRAPHICS-USER:?RSEED?` is a 13-character string
containing `C:\\temp\\rseed`; no such file remained in any artifact.  The
holdout therefore proves state installation and seed sensitivity, but not
startup reproducibility or whole-painting parity.  The normalized measurements
and hashes are in the linked evidence file; no random values are drawn merely
for the preview.

`rseed-serializer-34111222810.txt` records the follow-up serializer holdout
from run
[34111222810](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34111222810),
commit `5306141beb592074db93c1c0f38969af8bdafeaa`, artifact `10014427965`.
The original runtime writes a 3,030-byte `C:\\temp\\rseed` containing 201
numbers and `...`, regardless of the caller's `*PRINT-LENGTH*`; `GET-RANDOM`
raises `READER-ERROR` on the result. This is measured evidence that the visible
file is not a complete replay state, not a whole-generator parity result.

`planning-post-init-reseed-holdouts-34111960227.txt` records three fresh
post-`INIT-RANDOM` reseed holdouts from run
[34111960227](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34111960227),
head `093a70075bde1c6c4b1e85c6374c6f78f39b8228`. Reinstalling the dynamic
seeded `COMMON-LISP:*RANDOM-STATE*` after the original init makes the two
seed-1234 jobs match all 32 logged `RAN` calls and the complete AA0 SHA-256;
seed 5678 is distinct. This is a controlled calibration boundary, not default
startup parity.

`random-init-constructor-probe-34111962460.txt` records the companion
constructor-advice attempt from run
[34111962460](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34111962460).
Both protected function-cell writes were rejected with `PACKAGE-LOCKED-ERROR`,
so the run supplies no constructor call arguments and is retained only as a
negative instrumentation result.

`post-init-ran-trace-34112709506.txt` records the two-job extension of that
calibration seam to 512 engine-local `RAN` calls. The normalized call lines
match exactly across fresh seed-1234 jobs, along with their AA0 SHA-256; this
is a draw-order fixture, not default-startup parity.

`post-init-ran-context-34113996954.txt` adds the matching 512 active-target
stacks. The repeated seed-1234 jobs are identical and partition the stream
into `MAIN`, `DEVELOP-PLAN`, `RPARSE`, `GENERATE-PERSON`, `BUILD-FIGURE`, and
`RPARSE` phases. This makes the long stream actionable for scene probes. It
does not imply that every integer bound has already been reproduced by the JS
RNG; the current short-limit numeric fixture remains a separate boundary.

The integer-boundary run
[`34115285855`](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34115285855)
measures the larger integer limits used by the planner. Its non-equal
`RANDOM`/integer-`RAN` calls advance one raw word and match the JS model;
equal integer `RAN` endpoints return without consuming state. The normalized
report is retained as [`random-integer-boundaries-34115285855.txt`](random-integer-boundaries-34115285855.txt),
with parsed values asserted by the engine fixture
[`random-integer-boundaries.json`](../../../engine/test/fixtures/random-integer-boundaries.json).

## RAN-HAND helper trace

`ran-hand-post-init-34120567298.txt` records the normalized output from run
[34120567298](https://github.com/SMUsamaShah/Kurzweil-CyberArt-AARON-Image-Viewer/actions/runs/34120567298),
commit `ccf607317ea486575afab15febaa4185d4ac7a9b`. The two fresh seed-1234
jobs both complete successfully, and their 50,297-byte `RAN-HAND` reports
have the same SHA-256. The target is a compiled zero-argument helper. Four
captured calls each consume 20 single-float `RAN(-0.1, 0.1)` samples, mutate
the same 20 named joint bindings in order, and return the final delta. The
raw report and the surrounding planning trace remain in the expiring workflow
artifacts; only this normalized evidence and the clean-room fixture are kept
in the repository.

## Local Windows 10 scene-state snapshots

[`scene-state-local-windows10-baseline-20260926.txt`](scene-state-local-windows10-baseline-20260926.txt)
and [`scene-state-local-windows10-seed1234-20260926.txt`](scene-state-local-windows10-seed1234-20260926.txt)
are sanitized original-engine reports from the local Windows 10 Pro 22H2
oracle. The baseline report SHA-256 is
`d570fd3c420e24db0f236b7ea08df0879a80e2df8707a0d6d7d3f6766b4c9be1`;
its complete AA0 SHA-256 is
`556ec49cb9b6d358d66d7d8b5608ef315c8affb4340986042805390bba6d92f7`.
The two fresh seed-1234 reports both have SHA-256
`ca0d9ecf0ca238e8c243676ceff4e42f028f533f11df36663bc83368a4549b5b`;
their complete AA0 files both have SHA-256
`0f1b148f9b39c1dc5981e10742252b89119dc022aa7ebec5f9e275d659b79dc1`.
The seed-1234 report is retained once because the copies are identical.

All three runs used archived installer SHA-256
`8a7717ce66c25540956de5b66a8331b0e904e43bc8bf1b16f8caf87865033a54`
and disposable patched DLL copies: `registry.dll` SHA-256
`d44bfa3392692265f5975a08b6ce55dd2c9f1121463e7fa15b874e86d07598e8`
and `license.dll` SHA-256
`751930946a82b00f8da4e8316f09a2001c949caf8e30150f8857822b16346bd9`.
The reports came from local run IDs `win10-scene-baseline-v2`,
`win10-scene-seed-1234-a`, and `win10-scene-seed-1234-b`. The runner, patch
details, and cleanup are documented in [`../../oracle.md`](../../oracle.md).

[`scene-state-local-windows10-writer-seed1234-20260926.txt`](scene-state-local-windows10-writer-seed1234-20260926.txt)
adds the first real `STORE-IN-FILE` and `PREP-LINE` entry/exit snapshots from
two fresh local runs, `win10-writer-seed-1234-b` and
`win10-writer-seed-1234-c`. Their 25,469-byte reports are byte-identical,
SHA-256 `3c142146407a3d7bcb82f58147a832f71bb0a00324dcf246da9b12655c63ce1f`.
Both complete AA0 files still match the simpler controlled seed-1234 run,
SHA-256 `0f1b148f9b39c1dc5981e10742252b89119dc022aa7ebec5f9e275d659b79dc1`.
Only one sanitized report is retained. The bound argument and state findings
are summarized in [`../../scene-context-findings.md`](../../scene-context-findings.md).

[`scene-state-local-windows10-transition-seed1234-20260926.txt`](scene-state-local-windows10-transition-seed1234-20260926.txt)
records first natural colour/brush transition boundaries from local runs
`transition-seed-1234-v5-a` and `transition-seed-1234-v5-b`. Their 93,942-byte
sanitized reports are byte-identical, SHA-256
`de6101789722dedc9e7a122e1f3e742f7735daf80e4620e799de83b55e8c6476`.
Both complete AA0 files still have SHA-256
`0f1b148f9b39c1dc5981e10742252b89119dc022aa7ebec5f9e275d659b79dc1`.
The first natural `SELECT-BRUSH(7131)` returns `PAINT-BRUSH` ID 2; the later
bound `BRUSH` at `RECORD-BRUSH` entry is also ID 2. The snapshots establish
ordering, not the identity of the intervening mutator.

[`scene-state-local-windows10-plan-seed1234-20260926.txt`](scene-state-local-windows10-plan-seed1234-20260926.txt)
records natural `SCRIPT(PLAN)` arguments and return summaries from local runs
`plan-seed-1234-b` and `plan-seed-1234-c`. Their 24,139-byte sanitized reports
are byte-identical, SHA-256
`9467c691ba88128fa869aed78bf29a519a8de1bd1a7c8d8cfd588bd893047ee2`.
Both complete AA0 files have the same controlled seed-1234 SHA-256 above.
The first return is `NIL`; a later return is a one-element proper list of
`BLOX`. This is a live PLAN-specialized method call; its body, slot semantics,
returned object's contents, and caller semantics remain unobserved.

[`scene-state-local-windows10-writer-stream-seed1234-20260926.txt`](scene-state-local-windows10-writer-stream-seed1234-20260926.txt)
records the first natural `STORE-IN-FILE(VECTOR)` point details and `*TEMP*`
stream positions from local runs `writer-stream-seed-1234-b` and
`writer-stream-seed-1234-c`. Their 25,951-byte sanitized reports are
byte-identical, SHA-256
`a2f17602ba33d0ac1b80544c1a70c0ae657c60dad9110c075f9ce43b21e8b415`;
both AA0 SHA-256 values match the seed-1234 control. The output stream moves
from position 0 to 36 around this call. In each local capture, the first 36
bytes of `image` are `am 106.92 384.16\r\nad 109.11 385.81\r\n`, and the
whole 124,575-byte `image` equals the AA0 suffix at byte offset 2381. The
captured `image` and AA0 files remain ignored; only the sanitized report and
[`writer-image-link-local-windows10-seed1234-20260926.json`](writer-image-link-local-windows10-seed1234-20260926.json)
are retained. The two runs produced byte-identical verification records,
SHA-256 `64c95fdca90b5058954b16dfdd21d36e074c19f5316a39567c7981d046096eeb`.
See
[`../../scene-context-findings.md`](../../scene-context-findings.md).

[`scene-state-local-windows10-writer-sequence-seed1234-20260926.txt`](scene-state-local-windows10-writer-sequence-seed1234-20260926.txt)
and [`writer-sequence-local-windows10-seed1234-20260926.json`](writer-sequence-local-windows10-seed1234-20260926.json)
retain the bounded 64-call writer sequence from two fresh local runs,
`writer-sequence-seed-1234-a` and `writer-sequence-seed-1234-b`. Both runs
produced the same 51,563-byte report, SHA-256
`d0332c2b432636eeb8f4830b162b4dd7e7f803cd2b28e30cf69b7fd23990d006`,
and the same 33,787-byte fixture, SHA-256
`cc0f62f2a25a994d392435fc94addadefb16a3177f72e06299af83230fcb330a`.
The AA0 SHA-256 remains the controlled seed-1234 value. All 64 paired calls
are natural `VECTOR` calls; their exact output slices span contiguous bytes
0–1224 of `image`. The fixture was generated by
[`../../tools/summarize-writer-sequence.mjs`](../../tools/summarize-writer-sequence.mjs),
which verifies that `image` is the AA0 suffix. It omits the remaining original
output and executable files.

[`scene-state-local-windows10-writer-windows-seed1234-20260926.txt`](scene-state-local-windows10-writer-windows-seed1234-20260926.txt)
and [`writer-windows-local-windows10-seed1234-20260926.json`](writer-windows-local-windows10-seed1234-20260926.json)
retain 299 sampled natural writer calls spanning all nine selector families
used in the controlled painting. Runs `writer-windows-seed-1234-g` and
`writer-windows-seed-1234-h` produced identical 390,307-byte reports, SHA-256
`03291fec7f6205f411d15f16113e52af854565bd21a11dd7c3a9ac279e82f898`.
Their ignored 124,575-byte image streams also match, SHA-256
`42189c06d4383884268ab1b4935a015b4fc70300869a195a7511044f18897881`,
and both complete AA0 hashes equal the seed-1234 control. The 578,383-byte
portable fixture has SHA-256
`6d00da0085441040e8f73f1c0695d4d74da10dc7e1a00cd94c15172fdbeac3a0`.
It includes bounded arguments, point coordinates, exact command slices, and
the original previous point before and after each call. `?FILE-SIZE?` is
`SMALL` at every sampled call. The selector census
counts all 28,075 natural calls. `END` closes the stream; the fixture marks
its exit boundary as derived from the archived image length. No generated AA
or proprietary executable bytes are retained here.

[`writer-full-local-windows10-seed1234-20260927.json`](writer-full-local-windows10-seed1234-20260927.json)
and [`writer-full-local-windows10-seed5678-20260927.json`](writer-full-local-windows10-seed5678-20260927.json)
summarize two complete buffered natural writer captures. The controlled seeds
have 28,075 and 33,198 paired `STORE-IN-FILE` calls respectively. Both tapes
are under the 50,000-call cap, have contiguous output positions, and replay
through one JavaScript writer with exact byte and previous-point state parity.
The original parsed palette values plus the JS-generated command bytes compose
complete byte-identical AA0 files for both seeds. The raw tapes and generated
AA0 files remain in ignored `research/extracted/`; these compact records retain
hashes, selector counts, and the dependency limits. The tools are
[`../../tools/replay-full-writer.mjs`](../../tools/replay-full-writer.mjs) and
[`../../tools/compose-full-aa0.mjs`](../../tools/compose-full-aa0.mjs).

## Controlled natural path and screen-unit captures (2026-09-27)

The retained [seed-1234 natural FREE-PATH](natural-free-path-seed-1234-a.json)
and [seed-5678 holdout](natural-free-path-seed-5678-a.json) evidence contains
all typed input/output points, mutation checks, copied-state RNG previews,
and JS comparisons. All four natural calls across the two controlled
paintings match every returned coordinate and following RNG preview. The
seed-1234 evidence also binds the nested RAN trace proving that its third
call selects 13 steps but stops after 12 randomized iterations. The strict
parser rejects Lisp reader evaluation syntax and incomplete captures.

The [SELECT-BRUSH matrix](select-brush-matrix-seed1234-20260927.json) holds
25 original input/result pairs from the initial boundary probe. The later
[complete-domain fixture](select-brush-domain-seed1234-20260927.json) records
all 200,001 original integer results from 0 through 200,000, seven contiguous
result bands, 52 additional integer samples, and unchanged random and brush
state. The JavaScript test compares every input in the complete domain with
the original results. The
[focused function record](../select-brush.md) documents its argument, probe
method, side-effect checks, and known call-path limits.

The [seed-1234 screen-unit fixture](screen-units-seed-1234-b.json) and
[seed-5678 holdout](screen-units-seed-5678-a.json) cover the first eight natural
`SCREEN-AND-STORE` calls in each controlled painting. They link 551 input
path points to 551 writer point calls plus 28 colour changes and validate
2,014 exact original bytes. Colour decisions and screen-unit RNG behavior
remain original-supplied dependencies.

## FREE-PATH isolated length-2 stop-boundary candidate (2026-10-13)

[`free-path-stop-boundary-20261013-v6.json`](free-path-stop-boundary-20261013-v6.json)
binds a complete before/observer/after triplet, checked probe and required
report hashes, five matching drawing/scene outputs, six matching ordinary
staged sources, the observer-only planning trace, and the complete controlled
FREE-PATH call. Seed 79481 selected 13 steps and consumed 11 on the edge
`((0 0 0) (2 0 1))`; JavaScript matches all 34 random calls, returned points,
and the next RNG value. The local source-to-emitted-point candidate predicts
12 steps; three other candidates predict 11. This single result rejects only
one local candidate for this input and does not establish the general stop
rule or a natural caller. The evidence SHA-256 is
`2f71e5befcfd3d6de87de8164c048f9e20f71d224845f709e765664eed12e6b1`. See the
[FREE-PATH findings](../free-path-native.md) for the probe and reproduction
tool links.

## FREE-PATH isolated single-float length-0.2 candidate (2026-10-13)

[`free-path-stop-boundary-20261013-v7.json`](free-path-stop-boundary-20261013-v7.json)
binds the seed-388 observer to fresh before/after controls, the checked-in
probe and required report hashes, five matching drawing/scene outputs, and six
matching ordinary staged sources. The AA0 header measures 768×1080. The
original selected 9 steps and consumed 8 on
`((0 0 0) (0.2f0 0 1))`; the point coordinate and distance were confirmed as
single-float. Single-precision JavaScript matches all 25 random calls, all 11
returned points, and next RNG value 15573. Three local candidates predict 8
steps and bare-wiggle predicts 7. This rejects one candidate for this input
only; it does not identify the general stop rule or a natural caller. Evidence
SHA-256 is
`6e24501b60fc0d4014a12bf71c2878c32ce658f6aa9ef07e60bb90edb3d101b1`.

## FREE-PATH 40-case JavaScript comparison (2026-10-13)

[`free-path-boundary-js-comparison-20261013.json`](free-path-boundary-js-comparison-20261013.json)
records the offline replay of the complete source-bound 40-case matrix. The
comparator validates all report markers and exact seed/name pairs, retains the
source Lisp numeric types, starts each RNG at the recorded seed, and checks
input immutability. Of 30 inputs represented by the current closed-list API,
26 match the complete RAN trace, returned points and next-random checkpoint.
Four seed-1234 polygon cases differ. Eight noncanonical index cases and two
signed-zero cases remain unclassified. The artifact SHA-256 is
`46e23788cde7380f9cb56c1c9083792fb7e034c87cdc0ffd54200330c00c21ce`.
Recreate it with
[`compare-free-path-boundary-matrix.mjs`](../../tools/compare-free-path-boundary-matrix.mjs)
and the input report/probe documented in
[`free-path-boundaries.md`](../free-path-boundaries.md). This is finite
function evidence, not a general stop-rule or whole-painting parity result.

## Natural screen-unit context samples, 2026-10-14

Six source-bound before/observer/after triplets cover seed-1234 units 1, 2,
3, 5, and 6 plus seed-5678 unit 1. Their exact path/color slices total 837
writer bytes. Typed event snapshots in seed-1234 units 2 and 5 repeat local
`PREVDEX` neighbor transitions, while unpaired random returns show that
`RAN(0,2)` alone does not determine whether a color write occurs. Units 2, 3,
5, and 6 now provide 12 natural `PICK(27,28,29)`/`PREVDEX` comparisons that fit
one observational candidate, all from the same seed-1234 painting. This is
not an independent-seed or controlled downstream contract.
The v4 768×1080 attempt selected an empty third unit and is excluded from the
accepted set; a separate 320×480 v5 trace has a populated third unit. Treat that as a
run- and resolution-specific difference, not an ordinal rule. See the
[findings and limits](../screen-unit-context.md) and the portable captures:
[seed-1234 unit 1](screen-unit-context-seed1234-20261014.json),
[seed-5678 unit 1](screen-unit-context-seed5678-20261014.json),
[seed-1234 unit 2](screen-unit-context-seed1234-unit2-20261014.json),
[seed-1234 unit 3](pick-prevdex-seed1234-unit3-20261014.json),
[seed-1234 unit 5](screen-unit-context-seed1234-unit5-20261014.json), and
[seed-1234 unit 6](screen-unit-context-seed1234-unit6-20261014.json).

## Natural PICK/PREVDEX candidate, units 2/3/5/6, 2026-10-14

[`pick-prevdex-natural-candidate-units2-3-5-6-20261014-v2.json`](pick-prevdex-natural-candidate-units2-3-5-6-20261014-v2.json)
binds four source-bound unit evidence files to one AA0 hash and checks 12
natural calls. Eight PICK returns that differ from PREVDEX at the nested
`RAN(0,2)` entry are followed by an HDEX write of that return; four equal
returns have no HDEX write before the next PICK or unit end. The candidate
matches 12/12 observations; this is not recovered behavior.
All calls use one seed-1234 painting and one argument list, so they are not
independent-seed or controlled downstream cases. It proves neither a direct
Lisp caller nor a JS color contract. The analyzer additionally requires
distinct screen-unit ordinals, six matching fresh-control outputs, ten
ordinary scene-source hashes, both observer-only report hashes, typed FIXNUM
RAN bounds/results, and one typed PREVDEX snapshot per selected RAN entry.
Rebuild it with
[`analyze-pick-prevdex-observations.mjs`](../../tools/analyze-pick-prevdex-observations.mjs)
from the four evidence files listed in the report.

The unit-3 source-bound capture is
[`pick-prevdex-seed1234-unit3-20261014.json`](pick-prevdex-seed1234-unit3-20261014.json).
Its fresh controls match all six drawing/scene outputs and ten ordinary
staged sources; the 34-point path replays 132 writer bytes with SHA-256
`f46634b0a1f962bf0f8fc27d8fbdd7e97b5d63e93e1870bec7b394b000bfe0ec`.
The observer uses probe v10 and records three natural PICK calls. Rebuild the
unit report from its retained ignored before/observer/after roots with
[`derive-screen-unit-context-evidence.mjs`](../../tools/derive-screen-unit-context-evidence.mjs).

## Controlled three-integer PICK contract, 2026-10-14

[`pick-contract-three-args-seed1234-20261014.json`](pick-contract-three-args-seed1234-20261014.json)
binds 16 controlled `PICK(27,28,29)` cases to the checked-in probe and local
runner hashes, complete source-bound before/observer/after controls, all 16
per-case stage records, and the JavaScript adapter comparison. The original
return matches the argument selected by one direct `RAN(0,2)` draw; the next
random value matches the one-draw control in all 16 rows. `PICK` and the JS
adapter agree on all rows. The six drawing/scene output hashes and six ordinary
staged Lisp source hashes match across fresh controls. This is limited to the
fixed three-integer input and tested seeds; it does not identify a Lisp caller,
establish other arities/types, or explain the downstream color-write branch.
Rebuild it with [`derive-pick-contract-evidence.mjs`](../../tools/derive-pick-contract-evidence.mjs)
from the three retained ignored oracle roots documented in the JSON.

## Independent natural PICK/PREVDEX sample, seed-5678 unit 6, 2026-10-14

[`screen-unit-context-seed5678-unit6-20261014-v2.json`](screen-unit-context-seed5678-unit6-20261014-v2.json)
binds the selected seed-5678 unit 6 to a complete fresh before/observer/after
triplet at measured 768×1080. All six compared outputs match between the two
uninstrumented controls; seven ordinary staged Lisp sources match, and the
observer source and required report hashes are recorded. The 87-point path
replays 284 writer bytes with SHA-256
`f800c61c19d6c48f33f6568c15ea58787a2d6f6cf7ab876e16ead8fc61c8c442`.

The three natural `PICK(33,34,35)` returns are 34, 34, and 33. Their nested
`RAN(0,2)` results are 1, 1, and 0; PREVDEX at those entries is 35, 34, and
34. The first and third returns differ from PREVDEX and are followed by
matching HDEX writes at writer ordinals 3035 and 3097. The equal middle result
has no HDEX write before the next PICK. This adds a separate seed and input
list to the bounded natural candidate in three calls. The current 12-case
analyzer is restricted to `(27,28,29)` and seed 1234; this shifted triple is a
candidate extension, not an independent-seed holdout of that report. The
global writer tape contains only 50,000 of 100,820 calls, but the selected
unit's complete interval is covered. It is not a general color rule, direct
caller proof, new JavaScript contract, or parity result.
The derivation helper is
[`derive-screen-unit-context-evidence.mjs`](../../tools/derive-screen-unit-context-evidence.mjs);
re-derive it from the three ignored roots listed in the evidence `source`.

## PICK/PREVDEX return interventions (2026-10-14)

[`pick-prevdex-return-intervention-seed1234-unit2-768x1080-v11-20261014.json`](pick-prevdex-return-intervention-seed1234-unit2-768x1080-v11-20261014.json)
and [`pick-prevdex-return-intervention-seed1234-unit2-768x1080-v12-20261014.json`](pick-prevdex-return-intervention-seed1234-unit2-768x1080-v12-20261014.json)
record two source-bound before/observer/after triplets. Both target unit 2 in
seed 1234 at measured 768×1080. V11 targets PICK ordinal 1: arguments
`(33 34 35)`, native return 34, PREVDEX 35, caller-visible return 35. V12
targets ordinal 2: the same arguments, native return 33, PREVDEX 34, and
caller-visible return 34. The nested `RAN(0,2)` draw is retained in each case.
Neither intervention is followed by an HDEX write, matching the equality-side
candidate prediction for both selected calls.

For each triplet, the two fresh uninstrumented controls match all six compared
outputs, and the ten ordinary staged Lisp source hashes match. The observer's
AA0 and preview image are recorded as intentional differences; the image ID
matches. Each observer records a 50,000-call writer-tape prefix out of 100,029
calls, while the prefix covers the selected 12 writer calls. This is bounded
intervention evidence, not a full-tape capture, direct source caller proof,
general color rule, independent-seed test, JavaScript contract, or parity
result. Re-derive from the retained roots in each JSON's `source` object with
[`derive-pick-return-intervention-evidence.mjs`](../../tools/derive-pick-return-intervention-evidence.mjs).

[`pick-prevdex-return-intervention-seed1234-unit2-768x1080-v13-20261014.json`](pick-prevdex-return-intervention-seed1234-unit2-768x1080-v13-20261014.json)
records the opposite-side treatment in the same measured seed-1234, unit-2,
768×1080 context. The first `PICK(33,34,35)` naturally returns 34 while
`PREVDEX=35`; its nested `RAN(0,2)` selects index 1. Substituting only the
caller-visible return with 33 is followed by `HDEX=33` at call 965 / writer
ordinal 804, before the next PICK. The 50,000-call tape prefix covers the
selected unit's 12 writer calls. The source-bound observer matches six
control outputs and ten ordinary Lisp sources; its AA0 and image differences
are intentional and separately hash-bound, and image ID is unchanged. A
complete no-probe before root from the immediate preflight was reused and
checked against a fresh after control. This is one bounded candidate match,
not a general rule, direct caller proof, independent-seed result, JavaScript
contract, or parity. Re-derive from the three roots listed in the evidence
file with [`derive-pick-return-intervention-evidence.mjs`](../../tools/derive-pick-return-intervention-evidence.mjs).

## Shifted-triple PICK/PREVDEX intervention, seed-5678 unit 6, 2026-10-14

[`pick-prevdex-return-intervention-seed5678-unit6-768x1080-v15-20261014.json`](pick-prevdex-return-intervention-seed5678-unit6-768x1080-v15-20261014.json)
records a fresh source-bound 768×1080 before/observer/after triplet. The two
uninstrumented controls match all six compared outputs; seven ordinary staged
Lisp sources match. In selected unit 6, the second natural
`PICK(33,34,35)` returns 34 with `PREVDEX=34`; nested `RAN(0,2)` selects index
1. V15 substitutes only the caller-visible return to 35 while retaining that
natural random draw. Before the next observed PICK, exactly one matching
`HDEX=35` write occurs at call 3269 / writer ordinal 3064. This matches the
candidate's prediction for one shifted-triple intervention. The selected
87-point interval contains 90 writer calls and replays 291 bytes with SHA-256
`748c0f52d912a25166afa2e084f9030a638b0428c2bce69ea96e3a92d3e5f996`; its
interval is inside the 50,000-call prefix of a 100,821-call tape. The report and
probe source hashes are recorded in the JSON. This is not a general rule,
direct caller proof, JavaScript contract, or parity result. Re-derive from the
three retained ignored roots in `source` with
[`derive-pick-return-intervention-evidence.mjs`](../../tools/derive-pick-return-intervention-evidence.mjs).

[`pick-prevdex-return-intervention-seed5678-unit6-768x1080-v16-20261014.json`](pick-prevdex-return-intervention-seed5678-unit6-768x1080-v16-20261014.json)
records the complementary terminal third-PICK case from a separate fresh
768×1080 triplet. The natural `PICK(33,34,35)` return is 33 with
`PREVDEX=34`; the retained nested `RAN(0,2)` result is 0. Substituting only
the caller-visible return with 34 is followed by no HDEX write before unit
end. The selected 87-point interval contains 88 writer calls and replays 277
bytes (SHA-256
`5a99648c7a9d108d30b3b89476e4782c0afc94849b283ec0336d4a74dabd287e`). Its
writer interval is covered by the 50,000-call prefix of a 100,819-call tape.
The fresh controls match all six outputs and seven ordinary Lisp sources.
Together with v11 and v13, the v15/v16 cases match both sides of the shifted
triple candidate across two seeds. This remains bounded evidence and proves
neither the direct Lisp caller nor a general rule, JS contract, or parity.
Re-derive from the three retained ignored roots with the same helper listed
above.
## PICK-entry return-site object, 2026-10-14

[`pick-native-caller-live-site-20261014-v4.json`](pick-native-caller-live-site-20261014-v4.json)
binds the first natural PICK entry hit to a complete matched-runner 768×1080
before/observer/after triplet. All six output files and six ordinary scene
sources match across the runs. At the stopped PICK entry, live bytes at
`returnAddress - 3` equal `ff5727` and the same address-translated PLL bytes;
entry-seeded REA disassembly confirms the instruction boundary as
`CALL [EDI+0x27]`. The return maps to payload offset 203 in one anonymous
indexed object. The full payload was not live-matched in that original
capture, and the Lisp name was unresolved at that stage. Re-derive with
[`derive-pick-native-caller-live-site-evidence.mjs`](../../tools/derive-pick-native-caller-live-site-evidence.mjs).

[`select-subject-method-identity-20261014-v2.json`](select-subject-method-identity-20261014-v2.json)
then binds the complete live method payload to that same object. The CLOS
census found two `SELECT-SUBJECT` methods; method 1 has an EQL `PREMIUM`
specializer, and its unique 362-byte payload/object hashes equal the earlier
anonymous object. Its call at payload offset 200 is the measured
`FF 57 27` site, followed by a continuation at offset 203. The saved stack
value at the earlier PICK entry matches that continuation. This associates
the entry with the PREMIUM method's return site; it does not establish that
the CALL transferred directly to PICK. REA confirms the computed dispatch
target remains unresolved. The method census has its own fresh matched-runner 320×480 triplet;
all six outputs and six ordinary scene sources match. This adds no JavaScript
behavior contract or whole-painting parity result. Re-derive with
[`derive-select-subject-method-identity-evidence.mjs`](../../tools/derive-select-subject-method-identity-evidence.mjs).

Earlier drafts labeled the saved stack value as a direct caller or as a
confirmed return to PICK. Those labels overstate the evidence. The accepted
v4/v2 records above associate the saved stack value with a PREMIUM method
continuation and leave the CALL's CPU destination unresolved at that stage.
Do not use the earlier labels as direct-caller findings.

## Controlled PICK arity extension, 2026-10-14

[`pick-contract-arities-seed1234-20261014.json`](pick-contract-arities-seed1234-20261014.json)
records a fresh source-bound before/observer/after triplet for 32 explicit
`PICK` calls: 16 seeds each for arities 2 and 4. Inputs are positive distinct
fixnums. Every original return and following random value matches selection by
one `RAN(0,n-1)` draw, and the JS adapter matches 32/32 rows. Both positions in
the two-argument case and all four positions in the four-argument case were
observed. All six compared drawing/scene outputs and six ordinary staged
sources match across the controls. The derivation binds probe/report hashes,
runner/runtime identity, random-state restoration, and exact JS results.

This is a bounded extension to the explicit-call envelope, not a new routine
name or contract unit, a natural caller observation, general type/range
coverage, or drawing parity. Re-derive from the three ignored run roots in the
JSON with
[`derive-pick-contract-arities-evidence.mjs`](../../tools/derive-pick-contract-arities-evidence.mjs).

## PREMIUM call destination via DR0 execute breakpoint, 2026-10-14

[`premium-callsite-destination-breakpoint-20261014-v1.json`](premium-callsite-destination-breakpoint-20261014-v1.json)
binds the pre-call `[EDI+0x27]` value at the PREMIUM method's `FF 57 27` site
to a first-chance DR0 execute breakpoint at `0x20000983` in the same thread.
The event stopped before the target instruction, with ESP reduced by four and
the saved return address equal to `callsite+3`. The helper restored its debug
registers and detached cleanly. All three 768×1080 oracle runs completed, and
the five drawing/scene artifacts, six staged sources, and planning traces
match. The observed target differs from the named PICK entry; this does not
prove the path from the anonymous target to PICK or identify a Lisp function.

The 32-byte destination window hashes to the exact bytes analyzed in
[`premium-callsite-destination-window-rea-20261014-v1.json`](premium-callsite-destination-window-rea-20261014-v1.json).
REA decoded 22 bytes at eight explicitly queried instruction starts, created
no functions, and did not resolve a function boundary. Re-derive the live
record from its retained ignored triplet comparison with
[`derive-premium-callsite-destination-breakpoint-evidence.mjs`](../../tools/derive-premium-callsite-destination-breakpoint-evidence.mjs).
The planned PICK-entry correlation was captured in the follow-up record below.

The [REA follow-up record](premium-callsite-destination-window-rea-20261014-v2.json)
binds seven code-only queries at every byte start from offset +18 through +24,
plus an xrefs query for the in-window target at +25. The alternate starts
decode within the 32 captured bytes but none reports a CALL; they are not
established instruction boundaries. The xrefs source is the conditional
branch at +14. No new function or runtime flow is identified. The next step is
to capture a wider live memory window around the dynamically rediscovered
destination and run REA on those exact bytes.

## PREMIUM destination-to-PICK correlation, 2026-10-14

[`premium-callsite-pick-correlation-20261014-v1.json`](premium-callsite-pick-correlation-20261014-v1.json)
binds a second complete source-bound 768×1080 triplet. After the measured
PREMIUM `CALL [EDI+0x27]` reached `0x20000983`, same-thread DR0/DR1 guards
observed the current PICK entry at `0x1fe00e8c` before the original
`callSite+3` continuation. At PICK, the stack pointer, EBP comparison, and
saved continuation matched the destination frame. The helper restored debug
registers, detached, and released READY; five drawing/scene artifacts, six
staged sources, and planning traces matched across controls.

This bounded correlation does not record the intervening native instructions
or prove a direct edge from `0x20000983` to PICK. The anonymous destination
still lacks a recovered function boundary and Lisp name; the available REA
window analysis created zero functions. The observation adds no behavior
contract or painting-parity result. Rebuild the portable record from the
retained ignored triplet comparison with
[`derive-premium-callsite-pick-correlation-evidence.mjs`](../../tools/derive-premium-callsite-pick-correlation-evidence.mjs).

The accepted triplet ID is `premium-pick-v3-20261014-125028-65b3a9cc`. Its
comparison was reconstructed offline from all three complete roots after the
Windows PowerShell 5.1 coordinator exhausted memory while serializing a
decorated `Get-Content` string. The evidence deriver then produced the same
portable JSON hash twice. The source snapshot, fix, and recovery command are
documented in [tooling quick fixes](../../tooling-workarounds.md#premium-triplet-comparison-exhausted-memory-after-all-runs-2026-10-14).

## PREMIUM pre-JC state and candidate slot, 2026-10-15

[`premium-internal-transfer-jc-seed456069-20261015.json`](premium-internal-transfer-jc-seed456069-20261015.json)
records one complete source-bound 1920×1080 full-writer triplet. The observer
captured CF=1 immediately before `JC rel8 +0x09` and read `[EDI+0x35f]` as the
raw dword `0x6388bb08`. The predicted target is window offset `+0x99`, but the
first successor EIP was not observed; later armed CALL/JMP breakpoints were
outside this capture boundary. The record binds fresh matching controls,
source and debugger hashes, the native map, and the REA static decode.

The small REA input bundle is retained under
[`rea-inputs/premium-jc-20261015/`](rea-inputs/premium-jc-20261015/): the
synthetic PE, JC seed, raw REA result, and invocation metadata. REA's input was
not executed. The full run roots and triplet comparison remain in ignored
`research/extracted/local-oracle/`; preserve them for re-derivation. See the
[finding](../premium-internal-transfer-jc-v1.md) and
[tooling note](../../tooling-workarounds.md#writer-full-seed-mode-registry-and-jc-triplet-acceptance-2026-10-15).

## SCREEN-AND-STORE taken branch successor, 2026-10-27

[`screen-and-store-branch-successor-sstorebranch-v1-20261027.json`](screen-and-store-branch-successor-sstorebranch-v1-20261027.json)
records a fresh source-bound triplet in which five ordered same-thread events
reached the `JNZ` at payload `+0x2b7` and then its taken successor `+0x2bc`.
The full 1,224-byte mapped payload matched at all six capture phases; fresh
drawing, scene, planning, writer, screen-unit, screen-color, and staged-source
controls passed. It also binds REA 6.8 queries that leave the later `CALL EDI`
at `+0x34a` unresolved and list the `+0x2cd` jump as the static incoming
reference to `+0x331`. Later branches and calls are predicted only, not
observed. No JS behavior contract, direct Lisp caller, or painting parity is
established. See the [finding](../screen-and-store-call-return.md#accepted-branch-successor-follow-up-2026-10-27).

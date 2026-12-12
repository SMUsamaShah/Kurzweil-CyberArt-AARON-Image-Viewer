# SCREEN-AND-STORE colour decisions, 2026-12-12

## Native observations

Two fresh serialized runs at 768×1080 used before and after controls without
the extra observer. Both controls and each observer agreed on the drawing,
scene, planning and writer outputs. Seed 1234 matched nine outputs and ten
staged files. Seed 5678 matched eight and seven. The [dispatch record](evidence/screen-and-store-dispatch-20261212.json)
binds both summaries and the REA input, listing and cross-reference query.
Each observer recorded the same 13-stop route as [V3](screen-and-store-call-return.md#second-call-and-writer-intervals).

Before scene startup the [probe](screen-store-slots-v1.cl) copied 13 known
integers, the function and 23 of its 30 constants into a scratch vector.
The integer sequence starts uniquely at byte 18. Each measured integer
matched four times its value as a little-endian signed word. The function
word matches ESI at every stop. The constant sequence at vector byte 74
aligns uniquely at function offset 0x32. The first 164-byte read covered
22 words and two bytes of the next. Only the wider 172-byte seed-5678
read supports the last row in full.

| REA load offset | Slot | Symbol | Matching register and stop |
|---|---:|---|---|
| +0x2a1 | 16 | PICK | EBX at +0x2a6 |
| +0x2ae | 17 | PREVDEX | ECX at +0x2b7 and +0x2c5 |
| +0x331 | 19 | AARGB | EAX at +0x34a |
| +0x334 | 20 | KEYWORD HDEX | EDX at +0x34a |
| +0x342 | 21 | STORE-IN-FILE | EBX at +0x34a |
| +0x351 | 22 | PREP-LINE | Static only, beyond the last stop |

Both CALL EDI sites reached 0x20000985. The first stack prefix matches
33, 34, 35. Its return matches 35, compared against a word matching −1.
Both traces fell through +0x2c7 and jumped to +0x331. The second stack
prefix matches AARGB, :HDEX and 35. The calibrated words identify the
symbols at dispatch. Body entry, the PREVDEX cell and any write to it,
and the instruction at +0x34c remain unobserved. REA reported incoming
references to +0x363 from +0x2c7 and +0x32f. Neither edge ran in these
traces. Native stops have no shared ordinal with the screen tape.

## Bounded JavaScript experiment

The [test](../../engine/test/aaron-screen-colors.test.js) locates each
pre-call triple of RANDOM(100) values uniquely among offsets 0–4095 in
the appropriate Allegro stream. Only that triple determines alignment.
The path, candidate triple (27–29 or 33–35) and previous index are inputs.
Each group starts with −1 as a modelling assumption and carries the last
choice across its eight units. No recorded colour event or post-call
preview enters the prediction.

The REA listing loads slots 11–13 (RAN, ROUND_1OP_1RET and PREFS)
twice from +0xc4 through +0x133. The two four-argument sequences contain
immediates 0x168, 0x28 and −4. The loop compares against two saved locals
at +0x26d and +0x27f. The JS candidate uses the observed single-float
ranges 0.25–0.4 and 0.55–0.75, each followed by an inclusive integer
draw from 0 to 100. It rounds fraction times path length and schedules
a choice at each enabled position as well as the start of a nonempty
path. Empty paths still consume four draws. A changed index emits a colour.

Across four groups (two seeds at 320×480 and 768×1080), 74 model choices
yield 49 colour writes, 1,128 points, 4,205 matching bytes and 32 matching
post-call triples. The previews check alignment over a limited window.
They do not uniquely identify the full RNG state or the intervening scene
draws. These data were used to develop the rule. A gate of 89 is consistent
with selection and 91 with omission. The direct sweep below resolves 90 for the tested call shape. Ties and
unusual paths remain unresolved. The adapter can raise after consuming
random draws. It is separate from scene generation.

The [context fixture](evidence/screen-color-pick-intervals-20261212.json)
also counts preceding point calls at each PICK entry in ten hash-checked
archived observers. Five natural and five intervention samples check all
27 positions, native results and preceding draws. Applying the five
recorded substitutions after the native picks matches 17 colour writes and
1,509 bytes. These overlapping checks reuse the archived intervention
reports and corresponding natural path geometry. The treatments deliberately
alter results and cannot establish natural scene parity.

## PREFS cutoff

The [direct probe](screen-prefs-v1.cl) exercised `PREFS(90, position, 10, -1)`
for positions 4, 10, 28 and 61. For each of 101 seeds it first recorded
`RAN(0,100)` and the next `RAN(0,1000000)`. It reset the same seed before
each PREFS call and recorded that following draw again. All four returns
equalled the position for gates 0 through 90 and −1 for 91 through 100.
All 404 following values matched. The [record](evidence/screen-prefs-20261212.json)
stores the common following value once per seed. This is a finite sample
of seeds and arguments. It does not resolve other weights or payloads.

Triplet `prefs-20261212-8d57e322` restored all three bindings and completed
three fresh writer-stream-seed-1234 runs with matching staged scene sources,
drawing and scene outputs. The screen model applies the same cutoff to
other rounded positions as a candidate rule. The ledger adds one routine
and one bounded contract for the direct PREFS comparison only.

## Verification

Portable tests use the committed records. Rebuilding the records additionally
requires the retained local originals, REA files, staged sources and the
exact local scene parser revision bound in the summaries. The two preparation
commands reproduce the ignored coordinator files without launching AARON.

```powershell
node --test --test-isolation=none engine/test/aaron-screen-colors.test.js
node research/tools/prepare-screen-store-slots-triplet.mjs
node research/tools/prepare-screen-store-slots-holdout.mjs
node research/tools/derive-screen-store-second-call-v3-evidence.mjs --verify
node research/tools/derive-screen-store-dispatch-evidence.mjs --verify
node research/tools/derive-screen-color-pick-intervals.mjs --verify
node research/tools/derive-screen-prefs.mjs --verify
```

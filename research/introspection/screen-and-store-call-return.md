# SCREEN-AND-STORE indirect call and return

## Accepted observation, 2026-10-27

The source-bound triplet `sstore27f-20261027-093231-4740a8ed` completed fresh
before, observer, and after runs in `screen-unit-seed-1234` mode. The verifier
passed the scene, drawing, planning, and staged-source comparisons. The
portable [evidence record](evidence/screen-and-store-call-return-sstore27f-20261027.json)
binds the original triplet summary, native report, runtime files, capture
sources, and all three control runs by SHA-256.

The observer's completed metadata identifies
`COMMON-GRAPHICS-USER::SCREEN-AND-STORE` as a `COMPILED-FUNCTION`. Its live
1,224-byte payload at `0x1fe24a6c` matched the mapped payload and the original
`AARON.pll`. At payload offset `+0x2a6`, live code executed `CALL EDI`
(`FF D7`). The same-thread source event recorded raw `EDI = 0x20000985`; a
second event reached that target with the pushed continuation
`0x1fe24d14` at `[ESP]`. The target returned to `0x1fe24d14` with raw
`EAX = 0x0000008c`, `ESP` equal to its pre-call value, and the observed `EBP`
unchanged.

The return breakpoint stopped before the continuation bytes `89 45 BC`
(`MOV [EBP-0x44],EAX`) executed. The capture therefore observes the raw word
at the return boundary; it does not claim that the local store occurred or
assign a Lisp result type to `0x0000008c`.

The runtime reported the image through `C:\AaronOracleRuns` while the runner
supplied the equivalent D: junction path. The path strings differed, but the
volume/file identities matched at both checks and remained stable. Breakpoints
were armed before release, original debug registers were restored, detach
succeeded, and cleanup errors were empty.

## Interpretation and limits

This resolves the runtime destination of one occurrence of the static
`CALL EDI` site. The dynamic destination remains an unnamed raw address: the
capture does not establish a Lisp name, source body, ABI, or semantic type for
`0x20000985`. It does not identify a direct Lisp caller of `SCREEN-AND-STORE`
or `SELECT-BRUSH`, and it adds no JavaScript behavior contract or painting
parity result. The `CALL [EDI-0x71]` at `+0x2b9` was not reached in the later
branch capture.

## Accepted branch-successor follow-up, 2026-10-27

A second fresh source-bound triplet,
`sstorebranch-v1-20261027-100218-35655b8e`, extended the capture through the
conditional branch at payload offset `+0x2b7`. The portable
[branch evidence](evidence/screen-and-store-branch-successor-sstorebranch-v1-20261027.json)
binds the completed triplet, current runtime and PLL, mapped payload,
debugger sources, observer report, and matched before/after controls.

In this separate invocation, the `JNZ rel8 +3` at `+0x2b7` had ZF clear
(`EFLAGS=0x282`). A same-thread hardware execute breakpoint then observed its
taken successor at `+0x2bc` before `MOV EBX,EAX` executed. The observer
rechecked the complete 1,224-byte mapped payload at all six capture phases;
all hashes matched. The triplet verifier accepted the fresh before, observer,
and after controls, including the compared drawing, scene, planning, writer,
screen-unit, screen-color, and staged-source outputs. The earlier
`sstore27f` call/return capture and this branch follow-up are separate
accepted triplets; their events are not presented as one continuous run.

The saved registers at `+0x2bc` were `EAX=0x8c` and `EDX=0xfffffffc`. REA
6.8's static listing predicts the later `JNZ` at `+0x2c3` falls through, the
`JZ` at `+0x2c7` falls through, and the `JMP` at `+0x2cd` reaches `+0x331`,
which contains another `CALL EDI` at `+0x34a`. Those outcomes are predictions
from this captured register snapshot and the analyst-generated static PE;
none of those later edges or the second call was observed. REA reports that
call as unresolved and identifies one static incoming reference to `+0x331`.
The follow-up therefore establishes only the single `+0x2b7` to `+0x2bc`
edge for this invocation. It adds no function or JavaScript behavior
contract, no direct Lisp caller, and no painting-parity result.

## Accepted direct route through `+0x331`, 2026-10-27

A third fresh, serialized source-bound triplet,
`sstore-v2-20261027-104238-18bd6013`, extended the capture through the later
branches and the `+0x2cd` jump. The portable [V2 evidence](evidence/screen-and-store-direct-route-sstore-v2-20261027.json)
is rebuilt and checked with
[`derive-screen-store-direct-route-v2-evidence.mjs`](../tools/derive-screen-store-direct-route-v2-evidence.mjs).
The three runs were complete; the coordinator accepted the scene, drawing,
planning, writer, screen-unit, screen-color, and staged-source comparisons.
Nine compared output artifacts and ten staged sources match across the three
run roots.

Ten ordered events in one process, thread, and EBP frame first recorded the
existing `CALL EDI` at `+0x2a6`, raw target `0x20000985`, its target entry, and
return to `+0x2a8` with `EAX=0x8c`. The captured `JNZ` at `+0x2b7` had ZF clear
and reached `+0x2bc`; the `JNZ` at `+0x2c3` had ZF set and reached its
fall-through `+0x2c5`; the `JZ` at `+0x2c7` had ZF clear and reached
`+0x2cd`; and the short jump bytes `EB 62` at `+0x2cd` reached `+0x331`
(`0x1fe24d9d`). The final event stopped before `8B 46 7E` (`MOV EAX,[ESI+0x7e]`)
executed. Eleven complete-payload checks and twelve route-instruction recheck
groups passed. The original debug state was restored, detach succeeded, and
cleanup errors were empty.

This V2 trace directly observes the route through `+0x331` for that one
invocation; it supersedes the earlier predictions for these particular
branches. The observation ends before the `+0x331` instruction and does not
capture the second `CALL EDI` at `+0x34a`, its target entry, or its return at `+0x34c`. The
initial `+0x2a6` return stop was before `89 45 BC`, and no local-value readback
was made. No direct Lisp caller, callee name, ABI, JavaScript contract, or
painting parity is established.

## Second call and writer intervals

On 2026-12-12 local time, triplet `sstore-v3-20261211-220002-255e8c5a`
(UTC run ID) recorded 13 ordered execute stops in one thread and EBP frame.
The new run repeated the earlier route to `+0x331` and reached both calls.
The [compact evidence](evidence/screen-and-store-second-call-sstore-v3-20261212.json)
records the registers and four little-endian stack words at each stop.

| Call offset | EBX before call | First three words at ESP before call | Continuation | EAX at continuation |
|---|---|---|---|---|
| `+0x2a6` | `2036a967` | `00000084 00000088 0000008c` | `+0x2a8` | `0000008c` |
| `+0x34a` | `202ea907` | `203a3fcf 202f416f 0000008c` | `+0x34c` | `20000985` |

Both calls reached `0x20000985` with the same 16 bytes as at their source
stops. Each target entry had ESP lower by four and the expected continuation
followed by the same three words. ESP returned to its own pre-call value in
both samples. At the second source, a read of `[EBP-0x44]` gave `0x8c`,
matching the first return EAX and the third word on the stack. The first two
words matched EAX and EDX. The second continuation stop preceded
`8B 45 BC` (reload EAX from that local). Neither a specific RET instruction
nor every instruction between the stops was traced.

The [REA listing](rea-payload-analysis.md#rea-68-taken-successor-follow-up-2026-10-27)
places the two EBX loads at `[ESI+0x72]` and `[ESI+0x86]`. The common CPU
destination alone cannot identify either Lisp callee. V3 did not record
the Lisp identities of these words, an ABI, or an upstream caller.

The before/observer/after runs used `screen-unit-seed-1234` and measured
`768 1080 148` in all three AA0 headers. Nine outputs and ten staged
sources matched. The complete 1,224-byte payload matched before attachment
and in all 14 rechecks. All 15 route rechecks and nine debug-state
restorations passed. The last event was continued and detach succeeded.
The launcher's own triplet-validity flag stays false by design. Only the
coordinator compares both controls.

### What the JavaScript writer can reproduce

The separate screen and writer reports fully cover the first eight units.
Units 1, 2 and 5 contain 29 points and five supplied colour events in 147
bytes. Units 3, 4, 6, 7 and 8 contain no points, have equal entry and exit
file positions, and contribute zero writer bytes. Their copied random-state
previews change. The [JS adapter](../../engine/src/aaron-screen-path.js)
now accepts an empty path without colour events and leaves the writer alone.
This models only writer output. The [tests](../../engine/test/aaron-screen-path.test.js)
replay all eight slices alongside the previous 16. The other
[regression tests](../../engine/test/aaron-pick-recorded.test.js) check
48 previously captured PICK choices and their following draws.

The writer tape stops at 50,000 of 100,030 calls, covering output through
position 241,433. These eight intervals end at 16,433. The screen report
explicitly omits call 9 onward. The screen and debugger reports have no
shared invocation ID, so a colour index in a writer row cannot by itself
name a native word or prove which invocation was stopped.

### Reproduction

With the ignored triplet and static artifacts present, run
`node research/tools/derive-screen-store-second-call-v3-evidence.mjs --verify`.
The [deriver](../tools/derive-screen-store-second-call-v3-evidence.mjs)
rechecks the exact source snapshot, including the local scene parser at
`b4dbc61fd3ee6424a8e50fcb9c3de470b7d2d69b5a4ba3b7e4548d69d9e305c1`.
That pre-existing local parser revision is outside this change. A clean
checkout can run the JS tests from the portable JSON alone.

For a new independent capture, follow [the oracle protocol](../oracle.md)
and [native workflow](../native-analysis-workflow.md), then use
[`capture-screen-store-call-return-triplet-v3.ps1`](../tools/capture-screen-store-call-return-triplet-v3.ps1)
with `-PreflightOnly` first. The [launcher](../tools/capture-screen-store-call-return-v3.ps1)
and [helper](../oracle/AaronScreenStoreCallReturnBreakpointV3.cs) rediscover
the live entry and arm a same-thread re-entry guard while waiting for
`+0x34c`. The [verifier](../tools/verify-screen-store-bounded-route-v3.ps1)
distinguishes shorter branch outcomes from the complete `second-return` path.

## Rejected run and debugger fix

The first fresh attempt, `sstore27e-20261027-092828-62b4014c`, reached the
same source and target events, then failed closed when Windows delivered the
target-entry single-step exception a second time. The helper had validated
and disarmed its target-entry breakpoint but left the event's continuation
status as `DBG_EXCEPTION_NOT_HANDLED`. The helper now marks that validated
event `DBG_CONTINUE` only after the disarm succeeds. A separate
6.1 Sol High review and the accepted `sstore27f` triplet checked this fix.
The rejected run remains diagnostic-only and is not part of the accepted
observation.

See the [tooling workaround](../tooling-workarounds.md#screen-and-store-breakpoint-event-must-be-handled),
the [REA 6.8 static analysis](rea-payload-analysis.md#screen-and-store-return-use-rerun-2026-10-27),
and the [active execution plan](../execution-plan.md).

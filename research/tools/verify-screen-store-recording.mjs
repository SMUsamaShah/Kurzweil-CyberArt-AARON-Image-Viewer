import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { deriveScreenUnitEvidence } from './derive-screen-unit-evidence.mjs';

const base = 'research/extracted/local-oracle';

// For the pinned double-call recordings only. An alternate branch is not a second return.
export function verifyScreenStoreRecording({ id, summaryHash, logFolder, seed, sourceCount }) {
  assert.match(summaryHash, /^[a-f0-9]{64}$/);
  assert([1234, 5678].includes(seed));
  const root = role => `${base}/external-runs/${id}-${role}`;
  const observer = root('observer');
  const digest = b => createHash('sha256').update(b).digest('hex');
  const parse = bytes => JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
  const hex = n => '0x' + n.toString(16).padStart(8, '0');
  const artifacts = {};
  function checked(path, expected, label) {
    const bytes = readFileSync(path);
    const sha256 = digest(bytes);
    if (expected !== undefined) assert.equal(sha256, expected, path);
    if (label) artifacts[label] = { path, sha256 };
    return bytes;
  }
  const s = parse(checked(`${base}/${logFolder}/${id}/source-bound-triplet-summary.json`,
    summaryHash, 'triplet'));
  assert.equal(s.tripletId, id);
  assert.equal(s.mode, 'screen-unit-seed-' + seed);
  assert.equal(s.status, 'accepted');
  assert(s.accepted && s.tripletValid && s.settings.allRunsFresh && s.settings.serialized);
  assert(s.controls.coreSceneDrawingPlanningAndStagedSourceVerifierPassed);
  const sources = s.sourceHashes;
  assert.equal(Object.keys(sources).length, sourceCount);
  for (const { path, sha256 } of Object.values(sources)) checked(path, sha256);
  const outputs = s.controls.comparedSceneDrawingAndPlanningOutputs;
  const staged = s.controls.stagedSourceHashes;
  assert.equal(Object.keys(outputs).length, seed === 1234 ? 9 : 8);
  assert.equal(Object.keys(staged).length, seed === 1234 ? 10 : 7);
  const runs = {};
  let finished = 0;
  for (const role of ['before', 'observer', 'after']) {
    const dir = root(role);
    const bytes = readFileSync(`${dir}/summary.json`);
    const run = parse(bytes);
    assert.deepEqual(run, s.runSummaries[role]);
    assert.equal(run.runId, `${id}-${role}`);
    assert.equal(run.mode, s.mode);
    assert(run.complete && run.probeCompletionSatisfied);
    assert(Date.parse(run.startedAt) > finished);
    finished = Date.parse(run.finishedAt);
    assert(finished > Date.parse(run.startedAt));
    assert.equal(run.runnerSha256, sources.runner.sha256);
    assert.equal(run.aa0Sha256, outputs['capture/aa0']);
    assert.equal(run.sceneReportSha256, outputs['capture/aaron-scene-state-snapshot.txt']);
    for (const [path, hash] of Object.entries(outputs)) checked(`${dir}/${path}`, hash);
    for (const [name, hash] of Object.entries(staged)) {
      assert.equal(hash, sources[`staged:${name}`].sha256);
      checked(`${dir}/capture/${name}`, hash);
    }
    checked(`${dir}/runtime/AARON.exe`, sources.extractedAaronExe.sha256);
    checked(`${dir}/runtime/AARON.pll`, sources.extractedAaronPll.sha256);
    const header = readFileSync(`${dir}/capture/aa0`, 'latin1').split(/\r?\n/, 1)[0];
    assert.equal(header, '768 1080 148');
    if (role === 'observer') {
      assert.equal(run.preSceneProbeSha256, sources.passiveProbe.sha256);
      assert.equal(run.requiredProbeOutputSha256, s.observerMetadata.sha256);
      checked(`${dir}/capture/aaron-pre-scene-probe.cl`, run.preSceneProbeSha256);
    } else {
      assert.equal(run.preSceneProbeSha256, null);
      assert.equal(run.preSceneProbePauseSeconds, 0);
      assert.deepEqual(run.probeOutputNames, []);
    }
    runs[role] = { ...run, summarySha256: digest(bytes), aa0Header: header };
  }

  const bound = s.observerCapture;
  const read = (file, hash, label) => checked(`${observer}/${file}`, hash, label);
  const report = parse(read('capture/screen-store-call-return-no-tf-v3.json', bound.reportSha256, 'report'));
  const d = report.debuggerResult;
  for (const record of [s, bound, report, d]) {
    assert(record.accepted && record.reached331 && record.pathOutcome === 'second-return');
  }
  assert.equal(report.tripletValidityEstablished, false); // Only the coordinator checks both controls.
  assert.equal(report.runId, runs.observer.runId);
  assert.equal(d.runId, report.runId);
  assert.equal(report.processId, bound.processId);
  assert.equal(d.processId, bound.processId);
  assert(d.initialFileIdentityMatches && d.preReleaseFileIdentityMatches && d.preReleaseSameIdentityAsInitial);
  assert.equal(d.expectedProcessCreationFileTimeUtc, d.observedProcessCreationFileTimeUtc);
  assert(d.captureCompleted && d.terminalInstructionNotYetExecuted && !d.captureError && !report.setupError);
  assert(d.debuggerAttached && d.breakpointsArmedBeforeRelease && d.readyPauseReleased);
  for (const [label, key] of [['launcher', 'noTfLauncher'], ['helper', 'noTfDebuggerHelper'],
    ['boundedRouteValidator', 'boundedRouteValidator'], ['requiredProbeSource', 'passiveProbe']]) {
    assert.equal(report.sources[label].sha256, sources[key].sha256);
  }
  const request = parse(read('pre-scene-probe-request.json', bound.requestSha256, 'request'));
  assert.equal(request.runId, d.runId);
  assert.equal(request.probeSha256, sources.passiveProbe.sha256);
  assert.equal(request.runnerSha256, sources.runner.sha256);
  assert.equal(request.pauseSeconds, s.settings.observerPauseSeconds);
  assert.equal(request.requiredProbeEndMarker, s.observerMetadata.end);
  assert.equal(request.requiredProbeOutputName, runs.observer.requiredProbeOutputName);
  const ready = read('native-code/function-object-metadata.txt', s.observerMetadata.readyPrefixSha256, 'ready');
  const full = read('capture/' + request.requiredProbeOutputName, s.observerMetadata.sha256, 'metadata');
  assert(ready.toString().endsWith(s.observerMetadata.ready + '\r\n'));
  assert.deepEqual(full, Buffer.concat([ready, Buffer.from(
    'CAPTURE-WAIT released=T\r\nCOMPLETE execution=finished\r\n' + s.observerMetadata.end + '\r\n')]));
  const map = parse(read('native-code/mapped/native-code-map.json', bound.mapSha256, 'map'));
  const manifest = parse(read('native-code/manifest.json', map.captureManifestSha256, 'manifest'));
  assert.equal(manifest.metadataSha256, digest(ready));
  assert.equal(manifest.processId, d.processId);
  assert.equal(map.functions.length, 1);
  const [fn] = map.functions;
  assert.equal(fn.name, 'SCREEN-AND-STORE');
  assert(fn.uniqueCompleteObjectByteMatch && fn.payloadBytes === 1224 && fn.objectBytes === 1228);
  assert.equal(fn.runtime.entry, d.liveEntry);
  assert.equal(manifest.functions[0].entryCandidate, d.liveEntry);
  assert(ready.toString().includes(`HEADER name="SCREEN-AND-STORE" bytes=${fn.capture.functionObjectHeaderHex}\r\n`));
  const payload = read('native-code/mapped/' + fn.payloadFile, fn.payloadSha256, 'payload');
  const window = read('native-code/' + fn.capture.file, fn.capture.sha256, 'window');
  const pll = checked(sources.extractedAaronPll.path, map.pll.sha256);
  const object = pll.subarray(fn.pll.objectOffset, fn.pll.rawEnd);
  assert.equal(object.length, fn.objectBytes);
  assert.equal(digest(object), fn.objectSha256);
  assert.equal(pll.indexOf(object), fn.pll.objectOffset);
  assert.equal(pll.lastIndexOf(object), fn.pll.objectOffset);
  const offset = Number(d.liveEntry) - Number(fn.capture.windowBase) - 4;
  assert.equal(offset, fn.runtime.headerOffsetInWindow);
  assert.deepEqual(window.subarray(offset, offset + object.length), object);
  assert.deepEqual(object.subarray(4), payload);
  assert.equal(d.payloadSha256, fn.payloadSha256);
  assert.equal(bound.payloadSha256, d.payloadSha256);

  // Entry-seeded REA disassembly supplies instruction boundaries. Confirm its
  // static subject actually contains this invocation's entire mapped payload.
  const rea = 'research/artifacts/rea-tools';
  const listing = parse(checked(`${rea}/screen-store-return-flow-20261027-rea68-a/function/rea-result.json`,
    '72a6c018c782c3e0b80e99bbae8abb27350b44210b9c0695a0ab1570778a9a5b', 'reaFunction'));
  const pe = checked(`${rea}/screen-store-return-flow-20261015-a/screen-and-store.synthetic.exe`,
    listing.subject.digest.sha256, 'staticSubject');
  assert.deepEqual(pe.subarray(3180, 3180 + payload.length), payload);
  const assembly = new Map(listing.normalized_result.assembly.map(line => line.split(': ')));
  const at = n => hex(Number(d.liveEntry) + n);
  const sites = [
    [0x2a6, 'ffd7'], null, [0x2a8, '8945bc'], [0x2b7, '7503'], [0x2bc, '8bd8'],
    [0x2c3, '755f'], [0x2c5, '3bc2'], [0x2c7, '0f8496000000'], [0x2cd, 'eb62'],
    [0x331, '8b467e'], [0x34a, 'ffd7'], null, [0x34c, '8b45bc'],
  ];
  const events = d.events;
  assert.equal(events.length, sites.length);
  assert.deepEqual(events.map(x => x.kind), bound.debuggerGates.events);
  const phases = ['before-attach', 'immediately-before-arm', ...events.map(x => x.kind)];
  const payloadChecks = [d.preArmPayloadComparison, ...d.payloadRechecks];
  for (const checks of [payloadChecks, d.routeInstructionRechecks]) {
    assert.deepEqual(checks.map(x => x.phase), phases);
  }
  for (const check of payloadChecks) {
    assert(check.exactMatch && check.bytesRequested === 1224 && check.bytesRead === 1224);
    assert.equal(check.address, d.liveEntry);
    assert.equal(check.observedSha256, fn.payloadSha256);
    assert.equal(check.expectedSha256, fn.payloadSha256);
  }
  const slice = (n, bytes) => payload.subarray(n, n + bytes.length / 2).toString('hex');
  for (const group of d.routeInstructionRechecks) {
    assert(group.allExact && group.sites.length === 8);
    for (const site of group.sites) {
      assert.equal(site.address, at(Number(site.offset)));
      assert.equal(slice(Number(site.offset), site.bytesHex), site.bytesHex);
    }
  }
  const projected = events.map((event, i) => {
    const { registers: regs, exception, stackAtEspHex, details } = event;
    assert.equal(event.order, i + 1);
    assert.equal(event.processId, d.processId);
    for (const record of [event, regs, exception]) assert.equal(record.threadId, d.selectedThreadId);
    assert.equal(regs.ebp, d.sourceEbp);
    assert.equal(exception.firstChance, 1);
    assert.equal(Number(exception.exceptionAddress), Number(regs.eip));
    assert.equal(Number(regs.eflags) & 0x100, 0);
    assert.equal(Number(regs.dr6) & 0xe00f, 1 << event.slot);
    assert.equal(regs['dr' + event.slot], regs.eip);
    assert.match(stackAtEspHex, /^[0-9a-f]{64}$/);
    const stack = Buffer.from(stackAtEspHex, 'hex');
    const stackWords = [0, 4, 8, 12].map(n => hex(stack.readUInt32LE(n)));
    const row = { order: event.order, kind: event.kind, slot: event.slot, registers: regs, stackWords };
    if (!sites[i]) return { ...row, targetWindowHex: details.targetWindowAtEntryHex ?? details.targetWindowHex };
    const [n, bytes] = sites[i];
    assert.equal(regs.eip, at(n));
    assert.equal(slice(n, bytes), bytes);
    assert(assembly.has(at(n)));
    return { ...row, offset: '0x' + n.toString(16), bytesHex: bytes, instruction: assembly.get(at(n)) };
  });
  for (const i of [3, 5, 7]) {
    const zf = Boolean(Number(events[i].registers.eflags) & 64);
    assert.equal(zf, i === 5);
    assert.equal(events[i].details.predictedSuccessorAddress, projected[i + 1].registers.eip);
    assert(events[i + 1].details.observedEdgeMatchesPrediction);
  }
  assert.equal(events[9].details.observedTargetAddress, at(0x331));
  for (const i of [0, 10]) {
    const [source, target, ret] = projected.slice(i, i + 3);
    assert.equal(source.instruction, 'CALL EDI');
    assert.equal(target.registers.eip, source.registers.edi);
    assert.equal(target.targetWindowHex, events[i].details.targetWindowAtSourceHex ?? events[i].details.targetWindowHex);
    assert.equal(Number(target.registers.esp) + 4, Number(source.registers.esp));
    assert.deepEqual(target.stackWords, [ret.registers.eip, ...source.stackWords.slice(0, 3)]);
    assert.equal(events[i + 1].details.returnAddressAtEsp, ret.registers.eip);
    assert.equal(events[i + 2].details.captureBeforeContinuationInstruction, true);
    assert.equal(ret.registers.esp, source.registers.esp); // Observation for this recording only.
  }
  const local44 = events[10].details.local44;
  assert.equal(local44, events[2].registers.eax);
  assert.deepEqual(projected[10].stackWords.slice(0, 3), [events[10].registers.eax, events[10].registers.edx, local44]);
  assert.equal(events[0].registers.edi, events[10].registers.edi);
  assert.notEqual(events[0].registers.ebx, events[10].registers.ebx);
  assert.equal(events[12].details.reentryGuardArmed, true);
  assert.equal(events[12].registers.dr0, at(0x34a));
  assert.equal(events[12].registers.dr1, at(0x34c));
  assert.equal(events[12].slot, 1);
  assert(d.debugRegistersRestored && d.detachSucceeded && !d.cleanupErrors.length);
  const cleanup = d.cleanupReceipt;
  assert(cleanup.restoreSucceeded && cleanup.pendingEventContinued && cleanup.detached);
  assert(!cleanup.killOnExitFallbackUsed && !cleanup.cleanupErrors.length);
  assert(d.debugStateRestorations.some(x => x.threadId === d.selectedThreadId));
  for (const row of d.debugStateRestorations) {
    assert(row.exactMatch);
    assert.deepEqual(row.saved, row.restored);
  }

  // The screen tape and debugger events have no shared call ordinal. Keep
  // their observations separate even when a word resembles a colour index.
  const capture = name => read('capture/' + name, outputs['capture/' + name]);
  const screen = deriveScreenUnitEvidence(capture('aaron-screen-units.txt'),
    capture('aaron-writer-full.txt'), capture('image'), runs.observer);
  const empty = screen.units.filter(unit => !unit.points.length);
  assert.deepEqual(empty.map(unit => unit.id), seed === 1234 ? [3, 4, 6, 7, 8] : []);
  for (const unit of empty) {
    assert.equal(unit.start, unit.end);
    assert.equal(unit.writerCallCount, 0);
    assert.notDeepEqual(unit.rngBefore, unit.rngAfter);
  }
  return {
    schemaVersion: 1, id, mode: s.mode, outcome: d.pathOutcome,
    sourceBinding: { artifacts, sources, runs, matchedOutputs: outputs, matchedStagedSources: staged },
    native: {
      name: fn.name, liveEntry: d.liveEntry, pll: fn.pll, objectSha256: fn.objectSha256,
      payloadSha256: fn.payloadSha256, payloadBytes: payload.length, processId: d.processId,
      threadId: d.selectedThreadId, events: projected, local44AtSecondSource: local44,
      preAttachComparison: d.preArmPayloadComparison.exactMatch, payloadRechecks: d.payloadRechecks.length,
      routeRechecks: d.routeInstructionRechecks.length, restorations: d.debugStateRestorations.length, cleanup,
    },
    screen,
    limits: [
      'One bounded same-thread route. Neither the intervening instructions nor a particular RET were traced.',
      'Raw CPU words and a common target do not identify a Lisp callee, argument type, or ABI.',
      'The screen tape covers eight paired calls. The global writer prefix covers these intervals only within its recorded range.',
      'There is no common invocation identifier between the screen tape and the native stops.',
      ...(seed === 1234 ? ['Empty paths emitted no bytes in five samples. Random previews changed. Colour decisions remain supplied inputs.'] : []),
    ],
  };
}

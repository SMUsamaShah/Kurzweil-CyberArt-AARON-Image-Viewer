// Run from the repository root. The local triplets, PE and REA results are
// required for this derivation. No process is started or inspected here.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { coordinatorPath, probePath, renderCoordinator } from './prepare-screen-store-slots-triplet.mjs';
import { holdoutPath, holdoutProbePath, renderHoldout } from './prepare-screen-store-slots-holdout.mjs';
import { verifyScreenStoreRecording } from './verify-screen-store-recording.mjs';

const output = 'research/introspection/evidence/screen-and-store-dispatch-20261212.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const hex = n => '0x' + n.toString(16);
const word = (bytes, offset) => '0x' + bytes.readUInt32LE(offset).toString(16).padStart(8, '0');
const parse = bytes => JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
function checked({ path, sha256 }, prefix = '') {
  const bytes = readFileSync(prefix + path);
  assert.equal(sha(bytes), sha256, path);
  return bytes;
}

function references(artifacts, entry) {
  const base = 'research/artifacts/rea-tools/sstore-equal-363-20261212-a/';
  const receipt = {
    path: base + 'rea-invocation.json',
    sha256: '145f8a583d8632d11b0f5118342f7e199f9bff876fe2bc14b4941e46c43089a6',
  };
  const invocation = parse(checked(receipt));
  const { provider, reaVersion, ghidraVersion, operation, address, report, stderr } = invocation;
  assert.deepEqual([operation, provider, address], ['xrefs', 'ghidra', hex(entry + 0x363)]);
  assert.equal(invocation.staticOnly, true);
  assert.equal(invocation.inputWasExecuted, false);
  assert.deepEqual(invocation.input, artifacts.staticSubject);
  for (const file of [invocation.input, invocation.toolchain, invocation.seed]) checked(file);
  assert.equal(checked(stderr, base).length, 0);
  const result = parse(checked(report, base));
  assert.equal(result.subject.digest.sha256, invocation.input.sha256);
  const incoming = result.normalized_result;
  assert.deepEqual(incoming, [hex(entry + 0x2c7), hex(entry + 0x32f)]);
  return { receipt, invocation, incoming };
}

// Locate both arrays independently. Neither offset is a presumed Lisp layout.
function align(ready, version) {
  const rows = ready.toString('ascii').split('\r\n');
  const label = 'screen-store-slots-v' + version;
  const next = expected => assert.equal(rows.shift(), expected);
  function bytes(prefix, length) {
    const row = rows.shift();
    assert(row.startsWith(prefix));
    const value = row.slice(prefix.length);
    assert.match(value, /^[0-9a-f]+$/);
    assert.equal(value.length, length * 2);
    return Buffer.from(value, 'hex');
  }
  next('BEGIN ' + label);
  next('MODE passive/read-only-metadata');
  next('TARGET name=COMMON-GRAPHICS-USER::SCREEN-AND-STORE package="COMMON-GRAPHICS-USER" type=COMPILED-FUNCTION');
  const header = bytes('HEADER name="SCREEN-AND-STORE" bytes=', 64);
  next('CONSTANTS available=30 sampled=23');
  const names = Array.from({ length: 23 }, (_, index) => {
    const row = rows.shift();
    const match = /^SLOT index=(\d+) (?:symbol="([^"]+)" package="([^"]+)"|type=SINGLE-FLOAT)$/.exec(row);
    assert(match && Number(match[1]) === index, row);
    return match[2] && match[3] + '::' + match[2];
  });
  const samples = [-1, 0, 1, 2, 3, 27, 28, 29, 33, 34, 35, 36, 1234];
  next('CALIBRATION integers=(' + samples.join(' ') + ') then=FUNCTION then=CONSTANTS');
  const vector = bytes('VECTOR bytes=', version === 1 ? 164 : 172);
  const fn = bytes('FUNCTION-WINDOW bytes=', 142);
  next('READY ' + label);
  assert.deepEqual(rows, ['']);
  assert.deepEqual(fn.subarray(0, header.length), header);
  const markers = Buffer.alloc(samples.length * 4);
  samples.forEach((n, i) => markers.writeInt32LE(n * 4, i * 4));
  const first = vector.indexOf(markers);
  assert.equal(first, 18);
  assert.equal(vector.lastIndexOf(markers), first);
  const values = Object.fromEntries(samples.map((n, i) => [n, word(vector, first + i * 4)]));
  const start = first + markers.length + 4;
  const available = vector.subarray(start, start + names.length * 4);
  const count = Math.floor(available.length / 4);
  assert.equal(count, version === 1 ? 22 : 23);
  const offset = fn.indexOf(available.subarray(0, 4 * count));
  assert.equal(offset, 0x32);
  assert.equal(fn.lastIndexOf(available.subarray(0, 4 * count)), offset);
  assert.deepEqual(fn.subarray(offset, offset + available.length), available);
  return {
    calibration: {
      vectorBytes: vector.length, first, values, functionWord: word(vector, start - 4),
      vectorConstantStart: start, functionConstantStart: offset, sampled: names.length,
      completeWords: count, excludedPartialBytes: available.length % 4,
    },
    slots: names.slice(0, count).map((name, index) => ({
      index, name, displacement: hex(offset + 4 * index), word: word(available, 4 * index),
    })),
  };
}

function derive(config, version) {
  const { id, mode, outcome, sourceBinding, native } = verifyScreenStoreRecording(config);
  const { sources, artifacts } = sourceBinding;
  assert.equal(sources.coordinator.path, version === 1 ? coordinatorPath : holdoutPath);
  assert.equal(sources.passiveProbe.path, version === 1 ? probePath : holdoutProbePath);
  const { calibration, slots } = align(checked(artifacts.ready), version);
  const { events, liveEntry, local44AtSecondSource } = native;
  const entry = Number(liveEntry);
  const listing = parse(checked(artifacts.reaFunction)).normalized_result.assembly;
  const assembly = new Map(listing.map(line => line.split(': ')));
  const instructions = {};
  function expect(offset, text) {
    assert.equal(assembly.get(hex(entry + offset)), text, hex(offset));
    instructions[hex(offset)] = text;
  }
  const regs = i => events[i].registers;
  for (const e of events) assert.equal(e.registers.esi, calibration.functionWord);
  const loads = [];
  function load(offset, index, name, register, stops) {
    const slot = slots[index];
    assert.equal(slot.name, name === 'HDEX' ? 'KEYWORD::HDEX' : 'COMMON-GRAPHICS-USER::' + name);
    expect(offset, 'MOV ' + register.toUpperCase() + ', dword ptr [ESI + ' + slot.displacement + ']');
    for (const stop of stops) assert.equal(regs(stop)[register], slot.word);
    loads.push({ ...slot, load: hex(offset), register, matchedAt: stops.map(i => events[i].offset) });
  }
  load(0x2a1, 16, 'PICK', 'ebx', [0]);
  load(0x2ae, 17, 'PREVDEX', 'ecx', [3, 6]);
  expect(0x2b1, 'MOV EDX, dword ptr [ECX + 0xd]');
  expect(0x2c5, 'CMP EAX, EDX');
  expect(0x2c7, 'JZ ' + hex(entry + 0x363));
  expect(0x2cd, 'JMP ' + hex(entry + 0x331));
  expect(0x32f, 'JNZ ' + hex(entry + 0x363));
  load(0x331, 19, 'AARGB', 'eax', [10]);
  load(0x334, 20, 'HDEX', 'edx', [10]);
  load(0x342, 21, 'STORE-IN-FILE', 'ebx', [10]);
  if (slots.length > 22) load(0x351, 22, 'PREP-LINE', 'ebx', []); // After the terminal stop.
  const sample = calibration.values;
  const firstStack = events[0].stackWords.slice(0, 3);
  const secondStack = events[10].stackWords.slice(0, 3);
  assert.deepEqual(firstStack, [sample[33], sample[34], sample[35]]);
  assert.deepEqual([regs(0).eax, regs(0).edx], firstStack.slice(0, 2));
  assert.equal(regs(2).eax, sample[35]);
  assert.equal(local44AtSecondSource, sample[35]);
  assert.deepEqual(secondStack, [slots[19].word, slots[20].word, sample[35]]);
  for (const i of [6, 7]) assert.deepEqual([regs(i).eax, regs(i).edx], [sample[35], sample[-1]]);
  assert.equal(regs(0).edi, '0x20000985');
  return {
    id, mode, outcome, sourceBinding, calibration, loads, instructions,
    native: {
      liveEntry, payloadSha256: native.payloadSha256, processId: native.processId, threadId: native.threadId,
      payloadRechecks: native.payloadRechecks, routeRechecks: native.routeRechecks, restorations: native.restorations,
      stops: events.map(e => e.offset ?? e.registers.eip), sharedTarget: regs(0).edi,
      firstStack, firstReturnEax: regs(2).eax, comparison: { eax: regs(6).eax, edx: regs(6).edx },
      secondStack, local44AtSecondSource, secondReturnEax: regs(12).eax,
    },
  };
}

assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--verify'));
assert.deepEqual(readFileSync(coordinatorPath), renderCoordinator());
for (const [path, data] of renderHoldout()) assert.deepEqual(readFileSync(path), data);
const recordings = [
  derive({
    id: 'sstore-slots-20261211-223231-3fbe0368', seed: 1234, sourceCount: 31,
    logFolder: 'screen-store-slots-triplet-v1-logs',
    summaryHash: 'e4d297012404f14c55c8400c136f4d03c518b03ef61223c027ef9c809990b614',
  }, 1),
  derive({
    id: 'sstore-slots5678-20261211-224325-1a5dba34', seed: 5678, sourceCount: 30,
    logFolder: 'screen-store-slots-triplet-v2-logs',
    summaryHash: '92ce4ac0aa5142a4f028c6d44e1b59045dc73588a5bcb799f362c354ac179193',
  }, 2),
];
const [first, holdout] = recordings;
assert.deepEqual(first.loads, holdout.loads.slice(0, 5));
assert.equal(first.native.payloadSha256, holdout.native.payloadSha256);
assert.deepEqual(first.native.stops, holdout.native.stops);
const evidence = {
  schemaVersion: 1, function: 'SCREEN-AND-STORE',
  xrefs: references(first.sourceBinding.artifacts, Number(first.native.liveEntry)), recordings,
  limits: [
    'Two first-hit routes. The registers match symbol words at dispatch, without identifying either body entry or an ABI.',
    'Integer words are calibrated only for the listed samples. The PREVDEX cell itself was not sampled.',
    'Both comparisons were unequal. The two incoming edges at +0x363 are static references only.',
    'Capture ends before +0x34c executes. Only the wider holdout independently aligns all of slot 22.',
    'No ordinal connects these events with an individual screen-tape unit.',
  ],
};
const bytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
if (process.argv[2] === '--verify') assert(readFileSync(output).equals(bytes), 'Evidence differs');
else writeFileSync(output, bytes, { flag: 'wx' });
console.log(process.argv[2] === '--verify' ? 'verified' : 'wrote', output, sha(bytes));

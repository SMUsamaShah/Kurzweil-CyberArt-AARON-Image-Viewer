import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { verifyScreenStoreRecording } from './verify-screen-store-recording.mjs';

const dir = 'research/introspection/evidence/';
const output = dir + 'screen-color-pick-intervals-20261212.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(readFileSync(dir + file));
const holdout = verifyScreenStoreRecording({
  id: 'sstore-slots5678-20261211-224325-1a5dba34', seed: 5678, sourceCount: 30,
  logFolder: 'screen-store-slots-triplet-v2-logs',
  summaryHash: '92ce4ac0aa5142a4f028c6d44e1b59045dc73588a5bcb799f362c354ac179193',
});
const { screen } = holdout;
const sources = [
  ...read('pick-prevdex-natural-candidate-units2-3-5-6-20261014-v2.json').observations
    .map(row => row.evidencePath.split('/').at(-1)),
  'screen-unit-context-seed5678-unit6-20261014-v2.json',
  ...[11, 12, 13, 15, 16].map(v => 'pick-prevdex-return-intervention-seed'
    + (v < 15 ? '1234-unit2' : '5678-unit6') + '-768x1080-v' + v + '-20261014.json'),
];
assert.equal(new Set(sources).size, 10);
const units = sources.map(file => {
  const { source, selectedUnit: unit, intervention, verifiedUnitByteReplay: slice } = read(file);
  const { observerRunId, contextReportSha256, probeVersion } = source;
  const root = 'research/extracted/local-oracle/external-runs/' + observerRunId + '/capture/';
  const report = readFileSync(root + 'aaron-' + probeVersion + '.txt');
  assert.equal(sha(report), contextReportSha256);
  assert.equal(sha(readFileSync(root + 'aaron-screen-units.txt')), source.screenUnitReportSha256);
  const calls = unit.pickCalls ?? unit.nativePickCalls;
  const picks = [];
  let points = 0;
  for (const line of report.toString().split(/\r?\n/)) {
    if (!line.startsWith('CALL-ENTER ')) continue;
    if (/ name=STORE-IN-FILE .*"(?:MOVE-TO|DRAW-TO)"/.test(line)) points++;
    if (!line.includes(' name=PICK ')) continue;
    const call = calls[picks.length];
    assert(line.startsWith('CALL-ENTER id=' + call.id + ' parent-id=' + unit.id + ' name=PICK '));
    assert(line.endsWith('args=' + call.argsSummary));
    const native = Number(/FIXNUM (\d+)/.exec(call.valuesSummary)[1]);
    const index = intervention?.callId === call.id ? intervention.callerVisibleReturn : native;
    picks.push({ beforePoint: points, native, index });
  }
  assert.equal(points, slice.pointCount);
  assert.equal(picks.length, calls.length);
  assert.equal(picks.filter(p => p.native !== p.index).length, intervention ? 1 : 0);
  return { file, evidenceSha256: sha(readFileSync(dir + file)), observerRunId, contextReportSha256,
    ordinal: unit.ordinal, points, picks, initial: unit.entryContext.prevdex, final: unit.exitContext?.prevdex };
});
const bytes = Buffer.from(JSON.stringify({ schemaVersion: 1, triplet: holdout.sourceBinding.artifacts.triplet,
  screen, units }, null, 2) + '\n');
assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--verify'));
if (process.argv[2] === '--verify') assert(readFileSync(output).equals(bytes));
else writeFileSync(output, bytes, { flag: 'wx' });
console.log(output, sha(bytes));

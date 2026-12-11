import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { Allegro501Random } from '../src/allegro-random.js';

const evidenceDirectory = '../../research/introspection/evidence/';

function readEvidence(filename) {
  return JSON.parse(readFileSync(new URL(
    `${evidenceDirectory}${filename}`,
    import.meta.url,
  ), 'utf8'));
}

const threeCandidateEvidence = readEvidence(
  'pick-contract-three-args-seed1234-20261014.json',
);
const arityEvidence = readEvidence(
  'pick-contract-arities-seed1234-20261014.json',
);

function assertEvidenceBinding(evidence, {
  evidenceLevel,
  probeSourceSha256,
  reportSha256,
  javascriptMatches,
}) {
  assert.equal(evidence.schemaVersion, 1);
  assert.equal(evidence.function, 'PICK');
  assert.equal(evidence.evidenceLevel, evidenceLevel);
  assert.equal(evidence.provenance.probeSourceSha256, probeSourceSha256);
  assert.equal(evidence.provenance.reportSha256, reportSha256);
  assert.equal(
    evidence.provenance.currentRunnerSha256,
    evidence.provenance.runnerSha256,
  );
  assert.equal(evidence.provenance.controlOutputHashes.aa0,
    '0f1b148f9b39c1dc5981e10742252b89119dc022aa7ebec5f9e275d659b79dc1');
  assert.equal(evidence.observedBehavior.javascriptAdapter,
    'Allegro501Random.pick(array)');
  assert.equal(evidence.observedBehavior.javascriptMatches, javascriptMatches);
}

function assertRecordedPickCase(row, argumentCount, label) {
  assert.equal(row.arguments.length, argumentCount, `${label}: argument count`);
  assert.equal(row.argumentCount ?? row.argc ?? row.arguments.length,
    argumentCount, `${label}: recorded argument count`);
  assert.equal(row.original.selectionMatchesDirectRAN, true,
    `${label}: original selection used recorded direct RAN index`);
  assert.equal(row.original.stateMatchesOneDirectRANDraw, true,
    `${label}: original state matches one direct RAN draw`);
  assert.ok(row.original.directRANIndex >= 0
    && row.original.directRANIndex < argumentCount,
  `${label}: direct RAN index is in range`);
  assert.equal(row.arguments[row.original.directRANIndex],
    row.original.returnValue, `${label}: direct RAN selected original result`);
  assert.equal(row.original.nextRANAfterPick,
    row.original.nextRANAfterDirectDraw,
  `${label}: original following checkpoint matches one direct draw`);
  assert.notEqual(row.original.nextRANAfterPick,
    row.original.nextRANWithoutPick,
  `${label}: original following checkpoint differs from no-pick state`);
  assert.equal(row.javascript.matchesOriginal, true,
    `${label}: evidence JS adapter matched original`);
  assert.equal(row.javascript.returnValue, row.original.returnValue,
    `${label}: recorded JS result`);
  assert.equal(row.javascript.nextRANAfterPick,
    row.original.nextRANAfterPick, `${label}: recorded JS following checkpoint`);

  const random = new Allegro501Random(row.seed);
  const actual = random.pick(row.arguments);
  const actualNextRAN = random.integer(0, 1_000_000);

  assert.equal(actual, row.original.returnValue, `${label}: PICK result`);
  assert.equal(actual, row.javascript.returnValue, `${label}: recorded JS result`);
  assert.equal(actualNextRAN, row.original.nextRANAfterPick,
    `${label}: following RAN(0,1000000)`);
  assert.equal(actualNextRAN, row.original.nextRANAfterDirectDraw,
    `${label}: following one-draw checkpoint`);
}

test('matches the 16 recorded original three-candidate PICK cases', () => {
  const evidence = threeCandidateEvidence;
  assertEvidenceBinding(evidence, {
    evidenceLevel: 'bounded original-runtime contract',
    probeSourceSha256: 'ad1789cabdb748952893e7dd9c2726391d89a8312ead7a708761bfd610122ada',
    reportSha256: 'c4ef32a7ba169de5b6e12c3ae32e96dfbf4fdb9efc9e11e85d97b45ae8a0ce1e',
    javascriptMatches: '16/16',
  });
  assert.deepEqual(evidence.scope.argumentValues, [27, 28, 29]);
  assert.equal(evidence.scope.positionalArgumentCount, 3);
  assert.equal(evidence.scope.cases, 16);
  assert.equal(evidence.cases.length, 16);

  const selectedPositions = new Set();
  for (const row of evidence.cases) {
    assert.deepEqual(row.arguments, evidence.scope.argumentValues,
      `seed=${row.seed}: recorded candidates`);
    assertRecordedPickCase(row, 3, `seed=${row.seed}, argc=3`);
    selectedPositions.add(row.original.directRANIndex);
  }
  assert.deepEqual([...selectedPositions].sort(), [0, 1, 2]);
});

test('matches the 32 recorded original two- and four-candidate PICK cases', () => {
  const evidence = arityEvidence;
  assertEvidenceBinding(evidence, {
    evidenceLevel: 'bounded original-runtime arity evidence',
    probeSourceSha256: 'aa6e499c17749d4903113f32cf740dbec592bb279db2b5b225caa69b75366343',
    reportSha256: 'c4f999ee446d8972c3dab2928311733e6e34cee2a43e20f4d6a3c546ffa0b27f',
    javascriptMatches: '32/32',
  });
  assert.deepEqual(evidence.scope.positionalArgumentCounts, [2, 4]);
  assert.equal(evidence.scope.cases, 32);
  assert.equal(evidence.cases.length, 32);

  for (const argumentCount of evidence.scope.positionalArgumentCounts) {
    const candidates = evidence.scope.candidateLists[String(argumentCount)];
    const rows = evidence.cases.filter(row => row.argumentCount === argumentCount);
    assert.equal(rows.length, 16, `argc=${argumentCount}: recorded row count`);
    const selectedPositions = new Set();

    for (const row of rows) {
      assert.deepEqual(row.arguments, candidates,
        `seed=${row.seed}, argc=${argumentCount}: recorded candidates`);
      assertRecordedPickCase(row, argumentCount,
        `seed=${row.seed}, argc=${argumentCount}`);
      selectedPositions.add(row.original.directRANIndex);
    }

    assert.deepEqual([...selectedPositions].sort(),
      Array.from({length: argumentCount}, (_, index) => index),
      `argc=${argumentCount}: every candidate position recorded`);
  }
});

// Offline comparison of the exact static subject across two toolchains.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const root = 'research/artifacts/rea-tools/';
const output = 'research/introspection/evidence/screen-rea-71-20261212.json';
const hash = b => createHash('sha256').update(b).digest('hex');
const json = bytes => JSON.parse(bytes.toString().replace(/^\uFEFF/, ''));
const dispatch = json(readFileSync('research/introspection/evidence/screen-and-store-dispatch-20261212.json'));
function checked(file, base = '') {
  const data = readFileSync(base + file.path);
  assert.equal(hash(data), file.sha256);
  return data;
}
const previous = json(checked(dispatch.recordings[0].sourceBinding.artifacts.reaFunction)).normalized_result;
const queries = [
  ['xrefs', '0x1fe24dcf', 'sstore-equal-363-71-20261212-c'],
  ['function', '0x1fe24a6c', 'sstore-function-71-20261212-b'],
  ['resolve-native-call-targets', '0x1fe24d12', 'sstore-pick-71-20261212-a'],
  ['resolve-native-call-targets', '0x1fe24db6', 'sstore-hdex-71-20261212-a'],
];
const receipts = queries.map(([operation, address, dir]) => {
  const base = root + dir + '/';
  const bytes = readFileSync(base + 'rea-invocation.json');
  const item = json(bytes);
  assert.deepEqual([item.operation, item.address, item.provider, item.reaVersion, item.ghidraVersion],
    [operation, address, 'ghidra', '7.1.0', '12.2']);
  assert.equal(item.staticOnly, true);
  assert.equal(item.inputWasExecuted, false);
  for (const key of ['input', 'seed']) {
    assert.deepEqual(item[key], dispatch.xrefs.invocation[key]);
    checked(item[key]);
  }
  const chain = json(checked(item.toolchain));
  assert.equal(chain.reaVersion, item.reaVersion);
  assert.equal(chain.ghidraVersion, item.ghidraVersion);
  const report = json(checked(item.report, base));
  assert.equal(report.subject.identity.sha256, item.input.sha256);
  assert.equal(checked(item.stderr, base).length, 0);
  const r = report.normalized_result;
  let result;
  if (operation === 'function') {
    assert.deepEqual(r.assembly, previous.assembly);
    result = { instructions: r.assembly.length, assemblySha256: hash(JSON.stringify(r.assembly)),
      unresolvedSites: r.unresolved_calls.length, callers: r.callers.length, callees: r.callees.length };
  } else if (operation === 'xrefs') {
    assert.deepEqual(r, dispatch.xrefs.incoming);
    result = r;
  } else {
    assert.equal(r.call_site, address);
    result = { status: r.status, mechanism: r.mechanism, targets: r.targets };
  }
  return { dir, receiptSha256: hash(bytes), invocation: item, result };
});
const data = Buffer.from(JSON.stringify({
  schemaVersion: 1, previousListing: dispatch.recordings[0].sourceBinding.artifacts.reaFunction,
  previousXrefs: dispatch.xrefs.receipt, receipts,
}, null, 2) + '\n');
assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--verify'));
if (process.argv[2] === '--verify') assert(readFileSync(output).equals(data));
else writeFileSync(output, data, { flag: 'wx' });
console.log(hash(data), receipts.map(r => r.result));

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreenStoreRecording } from './verify-screen-store-recording.mjs';

const output = 'research/introspection/evidence/screen-and-store-second-call-sstore-v3-20261212.json';
const digest = b => createHash('sha256').update(b).digest('hex');
const evidence = verifyScreenStoreRecording({
  id: 'sstore-v3-20261211-220002-255e8c5a', seed: 1234, sourceCount: 29,
  logFolder: 'screen-store-call-return-triplet-v3-logs',
  summaryHash: '338884ec4bec3f57dc0edeacbf14fc359d5a9e0cf73395f5baa582317c15f376',
});
const bytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--verify'));
if (process.argv[2] === '--verify') assert(readFileSync(output).equals(bytes), 'Evidence differs');
else writeFileSync(output, bytes, { flag: 'wx' });
console.log(process.argv[2] === '--verify' ? 'verified' : 'wrote', output, digest(bytes));

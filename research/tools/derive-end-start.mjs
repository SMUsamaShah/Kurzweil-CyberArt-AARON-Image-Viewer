import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { nearEndStart } from '../../engine/src/aaron-open-band.js';

const ids = ['before','observer','after'].map(role => 'start-ed7a9ca2-5678-' + role);
const { lines, probeSourceHash, reportHash, endMarker } = await verifyScreen5678(ids, 'end-start', 'end-start', { isolated: true });
assert.deepEqual(lines.splice(0,4), ['BEGIN end-start','REF 0 "NTHCDR"','REF 1 "SCAN-FOR-START"','READY']);
assert.equal(lines.pop(), endMarker);
const complete = lines.pop();
assert.equal(complete, 'COMPLETE ' + lines.length + ' T');
const counts = { total: lines.length, empty: 0, otherWidth: 0, matched: 0, outsideWithStart: 0, outsideNil: 0 };
const base = 'research/introspection/evidence/';
const { expectedStarts } = JSON.parse(readFileSync(base + 'paint-band.json'));
const selected = [2,3,4,5,6,8,9];
const cases = new Map();
for (const [i,line] of lines.entries()) {
  assert(line.startsWith('CALL '));
  const row = JSON.parse(('(' + line.slice(5) + ')').replaceAll('NIL','null')
    .replaceAll('(','[').replaceAll(')',']').replaceAll(' ',','));
  assert.equal(row.length, 6);
  const [id,width,length,head,rays,result] = row;
  assert.equal(id, i+1);
  assert(Number.isSafeInteger(width) && width > 0 && Number.isSafeInteger(length) && length >= 0);
  if (!length) {
    assert.deepEqual([head,rays,result], [null,null,null]);
    counts.empty++;
    continue;
  }
  assert.equal(head.length,3);
  assert.equal(rays.length,4);
  assert(rays.every(r => r.length === 10 && r.every(v => Number.isInteger(v) && v >= -1 && v <= 15)));
  if (result) assert(result.length === 3 && result.every(Number.isSafeInteger));
  if (width !== 5) { counts.otherWidth++; continue; }
  const [x,y] = head;
  const read = (u,v) => rays[u < x ? 0 : v < y ? 1 : u > x ? 2 : 3][Math.abs(u-x)+Math.abs(v-y)-1];
  let predicted;
  try { predicted = nearEndStart(read, head); }
  catch (err) {
    assert.equal(err.message,'unsupported END-START search');
    assert(!selected.includes(id));
    counts[result ? 'outsideWithStart' : 'outsideNil']++;
    continue;
  }
  assert.deepEqual(predicted,result,'call ' + id);
  if (selected.includes(id)) assert.deepEqual(result,expectedStarts[selected.indexOf(id)]);
  counts.matched++;
  const key = rays.map(r => r.slice(0,3).join('')).join('/');
  cases.set(key, [result[0]-x,result[1]-y,result[2]]);
}
const output = base + 'end-start.json';
const data = JSON.stringify({ ids, probeSourceHash, reportHash, counts, selected, cases:Object.fromEntries(cases) },null,2)+'\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(output,'utf8'),data);
else writeFileSync(output,data,{flag:'wx'});
console.log(counts, cases.size, 'distinct local patterns');

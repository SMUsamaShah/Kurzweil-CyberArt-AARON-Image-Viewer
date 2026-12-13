import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { scanForStart, searchStrokeEnd } from '../../engine/src/aaron-start.js';

const ids = ['before','observer','after'].map(role => 'scan-1fc3b736-5678-' + role);
const { lines, probeSourceHash, reportHash, endMarker } =
  await verifyScreen5678(ids, 'scan-start', 'scan-start', { isolated: true });
const base = 'research/introspection/evidence/';
const ref = JSON.parse(readFileSync(base + 'end-start.json'));
const prior = readFileSync('research/extracted/local-oracle/external-runs/' + ref.ids[1] + '/capture/aaron-end-start.txt');
assert.equal(createHash('sha256').update(prior).digest('hex'), ref.reportHash);
const old = prior.toString().trimEnd().split(/\r?\n/).filter(s => s.startsWith('CALL '));
assert.equal(old.length, ref.counts.total);
assert.deepEqual(lines.splice(0,5), ['BEGIN scan-start','REF 0 "SCANDIRS"','REF 1 "NTHCDR"','REF 2 "SCAN-OUT"','READY']);
assert.equal(lines.pop(), endMarker);
const complete = lines.pop();
const parse = (line, prefix) => {
  assert(line.startsWith(prefix));
  return JSON.parse('[' + line.slice(prefix.length).replaceAll('NIL','null')
    .replaceAll('(','[').replaceAll(')',']').replaceAll(' ',',') + ']');
};
const byWidth = {}, samples = new Map();
let cursor = 0, scans = 0;
for (let id = 1; id <= old.length; id++) {
  const [width,raw] = parse(lines[cursor++], 'PATH ' + id + ' ');
  const path = raw ?? [];
  const [w,length,head,previousRays,expected] = parse(old[id-1], 'CALL ' + id + ' ');
  assert.deepEqual([width,path.length,path[0] ?? null], [w,length,head]);
  const stats = byWidth[width] ??= { empty:0, first:0, later:0, exhausted:0, scans:0 };
  let attempts = 0;
  const result = searchStrokeEnd(path, point => {
    const [args,neighborhood,returns] = parse(lines[cursor++], 'SCAN ' + id + ' ');
    assert.deepEqual(args,[point]);
    const [center,...rays] = neighborhood;
    assert.equal(rays.length,4);
    assert(rays.every(ray => ray.length === 20 && ray.every(v => Number.isInteger(v) && v>=-1 && v<=15)));
    if (!attempts) assert.deepEqual(rays.map(ray => ray.slice(0,10)),previousRays);
    attempts++;
    scans++;
    stats.scans++;
    const [x,y] = point;
    const read = (u,v) => {
      const d = Math.abs(u-x)+Math.abs(v-y);
      const value = d ? rays[u<x ? 0 : v<y ? 1 : u>x ? 2 : 3][d-1] : center;
      assert(Number.isInteger(value) && value >= 0 && value <= 15);
      return value;
    };
    const predicted = scanForStart(read, point, width);
    assert.deepEqual(returns,[predicted], 'scan ' + scans);
    const distances = rays.map(ray => ray.slice(0,width-2).indexOf(1)+1);
    const delta = predicted && [predicted[0]-x,predicted[1]-y,predicted[2]];
    const key = [width,center === 1,distances.map(Boolean).join(''),delta?.[2]].join('/');
    if (!samples.has(key)) samples.set(key,[width,center,distances,delta]);
    return predicted;
  });
  assert.deepEqual(parse(lines[cursor++], 'RETURN ' + id + ' '),[result]);
  assert.deepEqual(result,expected,'END-START ' + id);
  stats[!path.length ? 'empty' : !result ? 'exhausted' : attempts === 1 ? 'first' : 'later']++;
}
assert.equal(cursor, lines.length);
assert.equal(complete,'COMPLETE ' + old.length + ' ' + scans + ' NIL T');
const file = base + 'scan-start.json';
const data = JSON.stringify({ ids,probeSourceHash,reportHash,priorHash:ref.reportHash,byWidth,scans },null,2)
  .slice(0,-2) + ',\n  "samples": [\n    ' + [...samples.values()].map(row=>JSON.stringify(row)).join(',\n    ') + '\n  ]\n}\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(file,'utf8'),data);
else writeFileSync(file,data,{flag:'wx'});
console.log(byWidth, scans, samples.size);

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync,writeFileSync } from 'node:fs';
import { verifyScreenSeed } from './verify-screen-5678.mjs';
import { createAaronMaps } from '../../engine/src/aaron-maps.js';
import { paintOpenBand } from '../../engine/src/aaron-open-band.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';

const ids = ['before','observer','after'].map(role => 'short-e0c625cd-1234-' + role);
const { lines, probeSourceHash, reportHash, endMarker } =
  await verifyScreenSeed(1234, ids, 'short-band', 'short-band', { isolated:true });
const base = 'research/introspection/evidence/';
const read = name => JSON.parse(readFileSync(base + name + '.json'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const { units } = read('screen-and-store-second-call-sstore-v3-20261212').screen;
const offset = read('screen-gap').results.find(r => r.seed === 1234).offset;
assert.deepEqual(lines.splice(0,2),['BEGIN short-band','READY']);
assert.deepEqual(lines.splice(-2),['COMPLETE 8 1 T',endMarker]);
const take = prefix => {
  const line = lines.shift();
  assert(line.startsWith(prefix),line.slice(0,80));
  return JSON.parse('[' + line.slice(prefix.length).replaceAll('NIL','null')
    .replaceAll('(','[').replaceAll(')',']').replaceAll(' ',',') + ']');
};
const ones = [1,1,1,1], zeros = [0,0,0,0];
let incoming;
const maps = createAaronMaps(768,1080);
function map(tag) {
  const [runs] = take('MAP ' + tag + ' (768 1080) ');
  if (tag === 'BEFORE') incoming = runs;
  const data = new Uint8Array(maps.fillMap.length);
  let cursor = 0;
  for (const [v,n] of runs) {
    assert(Number.isInteger(v) && v >= 0 && v <= 15 && Number.isInteger(n) && n > 0);
    data.fill(v,cursor,cursor+n);
    cursor += n;
  }
  assert.equal(cursor,data.length);
  return data;
}
const edges = [], fallback = [], steps = [], fractions = [];
let frame, core, before, returned;
for (let i=0; i<8; i++) {
  const edge = i === 0 || i === 4;
  const cells = i === 0 ? ones : zeros;
  if (edge) {
    const [args,[length,dir],a,b] = take('EVENT ' + i + ' VERTICALISE ');
    assert.deepEqual([args,length,a,b],[[9],9,cells,cells]);
    const points = units[i].points.map(({x,y}) => [x,y]);
    edges.push({points,direction:dir});
    assert.deepEqual(take('EVENT ' + i + ' END-START '),[[9],i ? [null] : [[100,306,2]],cells,cells]);
    if (i) assert.deepEqual(take('EVENT 4 NEW-START '),[null,[null],zeros,zeros]);
    else before = map('BEFORE');
  }
  const [values,bounds,mask,points] = take('STROKE ' + (i+1) + ' ');
  frame ??= bounds;
  core ??= mask;
  assert.deepEqual([values,bounds,mask],[cells,frame,core]);
  assert.deepEqual(points ?? [],units[i].points.map(({x,y}) => [x,y]));
  assert.deepEqual(take('DONE ' + (i+1) + ' '),[cells]);
  if (i===7) break;
  assert.deepEqual(take('EVENT ' + (i+1) + ' END-START '),[[points?.length ?? null],[null],cells,cells]);
  const [args,[start],a,b] = take('EVENT ' + (i+1) + ' NEW-START ');
  assert.deepEqual([args,a,b],[null,cells,zeros]);
  fallback.push(start);
  if (i) { assert.equal(start,null); continue; }
  assert.deepEqual(start,[98,306,4]);
  assert.equal(lines.shift(),'START 1 (0 0 0 0) (98 306 4) CW');
  let pos = start;
  for (let n=1; n<=12; n++) {
    const [bounds,[draw],x,y] = take('EVENT 1 RAN ');
    assert.deepEqual([bounds,x,y],[[0.075,0.25],zeros,zeros]);
    fractions.push(Math.fround(draw));
    const [args,[next],c,d] = take('EVENT 1 PATH-CELL ');
    assert.deepEqual([args,c,d],[[pos,'CW'],zeros,zeros]);
    steps.push(next);
    pos = next;
    if (n>=4) assert.deepEqual(take('EVENT 1 SAME-CELL '),[[pos,start],[n===12?'T':null],zeros,zeros]);
  }
  assert.deepEqual(pos,[98,306,3]);
  const [state,path] = take('PATH ');
  assert.deepEqual(state,zeros);
  assert.deepEqual(path,steps.slice(0,-1).reverse());
  returned = path;
}
const after = map('AFTER');
assert.equal(lines.length,0);
maps.fillMap.set(before);
const random = new Allegro501Random(1234);
for (let i=0; i<offset; i++) random.nextUint32();
const writer = new AaronStrokeWriter({mode:'small'});
const visited = [];
let index = 0;
const inputs = { edges, frame, edgeCore:core, followCore:core, followWidth:3, candidates:[33,34,35], previousIndex:-1, count:8 };
const result = paintOpenBand({ ...inputs, maps, writer, random,
  newStart({fillMap,height}) {
    const start = fallback[index++];
    if (start) {
      const [x,y] = start;
      for (let j=1; j<=4; j++) {
        const cell = x*height+y+j;
        assert.equal(fillMap[cell],1);
        fillMap[cell] = 0;
      }
    }
    return start;
  },
  onStep(before,dir,point) {
    assert.equal(dir,'CW');
    visited.push(point);
  }
});
assert.equal(index,7);
assert.deepEqual(visited,steps);
assert.deepEqual(result.paths,[returned]);
assert.deepEqual(result.starts,[fallback[0]]);
const check = new Allegro501Random(1234);
for (let i=0; i<offset+1; i++) check.nextUint32();
for (let i=0; i<6; i++) check.nextUint32();
for (const fraction of fractions)
  assert.equal(check.ranFloat(.075,.25,{aPrecision:'single',bPrecision:'single'}),fraction);
for (const [i,stroke] of result.strokes.entries()) {
  assert.deepEqual(stroke.points,units[i].points.map(({x,y})=>[x,y]));
  assert.deepEqual(stroke.colorEvents,units[i].colorEvents);
  assert.equal(hash(stroke.output.replaceAll('\n','\r\n')),units[i].byteSha256);
}
assert.deepEqual(Array.from({length:3},()=>random.nextInt(100)),units.at(-1).rngAfter);
assert.equal(hash(maps.fillMap),hash(after));
const fixture = {ids,probeSourceHash,reportHash,offset,inputs,fallback,clear:[[98,307],[98,308],[98,309],[98,310]],
  steps,incoming,initialHash:hash(before),finalHash:hash(after)};
const output = base + 'short-band.json';
const bytes = JSON.stringify(fixture) + '\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(output,'utf8'),bytes);
else writeFileSync(output,bytes,{flag:'wx'});
console.log('Matched 12 steps, 11 retained points, all eight stroke intervals and the complete output map');

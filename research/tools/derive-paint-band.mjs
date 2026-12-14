import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { createAaronMaps } from '../../engine/src/aaron-maps.js';
import { firstBandRows, bandEdges, paintOpenBand } from '../../engine/src/aaron-open-band.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';

const base = 'research/introspection/evidence/';
const hash = data => createHash('sha256').update(data).digest('hex');
const read = name => JSON.parse(readFileSync(base + name + '.json'));
const cellIds = ['before','observer','after'].map(role => 'cell-a137710c-5678-' + role);
const paintIds = [cellIds[2], 'paint-2ac4a0f8-5678-observer', 'paint-2ac4a0f8-5678-after'];
const bindings = [];
async function capture(ids, kind, footer) {
  const { lines, probeSourceHash, reportHash, endMarker } = await verifyScreen5678(ids, kind, kind, { isolated: true });
  bindings.push({ ids, probeSourceHash, reportHash });
  assert.deepEqual(lines.splice(0, 2), ['BEGIN ' + kind, 'READY']);
  assert.deepEqual(lines.splice(-2), [footer, endMarker]);
  return lines;
}
const cells = await capture(cellIds, 'path-cell', 'COMPLETE 7 508 NIL T');
const paint = await capture(paintIds, 'paint-band', 'COMPLETE 8 7 T');
const { units } = read('screen-color-pick-intervals-20261212').screen;
const { groups } = read('band-path');
const sexp = text => JSON.parse(text.replaceAll('(', '[').replaceAll(')', ']').replaceAll(' ', ','));
const maps = createAaronMaps(768,1080);
function map(line, tag) {
  const prefix = 'MAP ' + tag + ' (768 1080) ';
  assert(line.startsWith(prefix));
  const result = new Uint8Array(maps.fillMap.length);
  let index = 0;
  for (const [v,n] of sexp(line.slice(prefix.length))) {
    assert(Number.isInteger(v) && v >= 0 && v <= 15 && Number.isInteger(n) && n > 0);
    result.fill(v, index, index + n);
    index += n;
  }
  assert.equal(index, result.length);
  return result;
}
const before = map(paint.shift(), 'BEFORE'), after = map(paint.pop(), 'AFTER');
maps.fillMap.set(before);
const starts = [], edges = [], cores = [], directions = [];
let frame;
for (let i = 0; i < 8; i++) {
  const prefix = 'STROKE ' + (i+1) + ' ';
  const row = paint.shift();
  assert(row.startsWith(prefix));
  const [bounds,core,points] = sexp('(' + row.slice(prefix.length) + ')');
  frame ??= bounds;
  assert.deepEqual(bounds, frame);
  assert.deepEqual(points, units[i].points.map(({x,y}) => [x,y]));
  const edge = i === 0 || i === 5;
  if (edge) edges.push({ points, direction: groups[edges.length].direction });
  const k = edge ? 0 : 1;
  cores[k] ??= core;
  assert.deepEqual(core, cores[k]);
  if (i === 7) break;
  const [,id,point,dir] = paint.shift().match(/^START (\d+) (\(\d+ \d+ \d+\)) (C?CW)$/);
  assert.equal(+id, i+1);
  starts.push(sexp(point));
  directions.push(dir);
}
assert.equal(paint.length,0);
const offset = read('screen-gap').results.find(r => r.seed === 5678).offset;
const random = new Allegro501Random(5678);
for (let i=0; i<offset; i++) random.nextUint32();
const writer = new AaronStrokeWriter({ mode:'small' });
const [,bottom] = firstBandRows(maps,frame);
assert.equal(bottom,edges[0].points[0][1]);
assert.deepEqual(bandEdges(maps,frame,bottom),edges);
const inputs = { offset, frame, edgeCore: cores[0], followCore: cores[1],
  count:8, cdex:1, sdex:0 };
const deltas = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const actual = [];
const result = paintOpenBand({ ...inputs, script:read('form-colors').script, maps, random, writer,
  onStep([x,y,z],dir,next) {
    const ring = deltas.map(([dx,dy]) => maps.fillMap[(x+dx)*maps.height+y+dy]);
    actual.push([[x,y,z],dir,ring,next]);
  },
});
assert.deepEqual(result.starts, starts);
const original = read('bpath').summaries;
const pathHashes = [];
for (let i=0; i<7; i++) {
  const text = point => '(' + point.join(' ') + ')';
  const dir = directions[i];
  assert.equal(dir, original[i].dir);
  let pos = starts[i];
  assert.equal(cells.shift(), 'PATH ' + (i+1) + ' ' + text(pos) + ' ' + dir + ' (768 1080)');
  const path = result.paths[i];
  const coords = path.map(([x,y]) => [x,y]);
  pathHashes.push(hash(JSON.stringify(coords)));
  assert.equal(pathHashes[i], original[i].pathHash);
  const visits = [...path].reverse();

  for (let step=0; step<=path.length; step++) {
    const [,from,turn,ring,to,end] = cells.shift().match(/^STEP (\([\d ]+\)) (C?CW) (\([\d ]+\)) (\([\d ]+\)) (\([\d ]+\))$/);
    assert.equal(turn, dir);
    assert.equal(from, text(pos));
    assert.equal(end, from);
    const values = sexp(ring);
    assert.equal(values.length,8);
    assert.deepEqual(actual.shift(), [pos, dir, values, sexp(to)]);
    pos = sexp(to);
    if (step < path.length) assert.deepEqual(pos, visits[step]);
    else assert.equal('(:PT ' + pos.slice(0,2).join(' ') + ')', original[i].discarded);
  }
  assert.equal(cells.shift(), 'RESULT ' + (i+1) + ' T (' + path.map(text).join(' ') + ')');
}
assert.equal(cells.length + actual.length,0);
for (const [i,stroke] of result.strokes.entries()) {
  assert.deepEqual(stroke.points, units[i].points.map(({x,y}) => [x,y]));
  assert.deepEqual(stroke.colorEvents, units[i].colorEvents);
  assert.equal(hash(stroke.output.replaceAll('\n','\r\n')),units[i].byteSha256);
}
assert.equal(hash(maps.fillMap),hash(after));
assert.deepEqual(Array.from({ length:3 },()=>random.nextInt(100)),units.at(-1).rngAfter);
// Keep the incoming map as compact runs. No subsequent map or path is an input.
const runs = [];
for (let i=0; i<before.length;) {
  let end = i+1;
  while (end < before.length && before[end] === before[i]) end++;
  runs.push([before[i], end-i]);
  i = end;
}
const fixture = { bindings, inputs, expectedStarts: starts, width: maps.width, height: maps.height, runs,
  initialHash: hash(before), finalHash: hash(after), pathHashes };
const file = base + 'paint-band.json';
const bytes = JSON.stringify(fixture) + '\n';
if (process.argv[2] === '--verify') assert.equal(readFileSync(file,'utf8'),bytes);
else writeFileSync(file,bytes,{ flag:'wx' });
console.log('Matched all 508 steps and neighborhoods, 7 paths, 8 strokes and final map');

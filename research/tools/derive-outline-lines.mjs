import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {verifyScreenSeed} from './verify-screen-5678.mjs';
import {outlineLines} from '../../engine/src/aaron-outline-lines.js';
import {AaronStrokeWriter} from '../../engine/src/aaron-stroke-writer.js';

const ids = ['geometry-d419bc-1234-after','lines-da5f11-1234-observer','lines-da5f11-1234-after'];
const {lines,probeSourceHash,reportHash} = await verifyScreenSeed(1234,ids,
  'outline-lines-1234','outline-lines',{isolated:true});
const image = readFileSync('research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/image');
assert.deepEqual(lines.splice(0,2),['BEGIN outline-lines','READY']);
assert.deepEqual(lines.splice(-2),['COMPLETE 69 792 NIL T','END outline-lines']);
function points(line) {
  const values = [...line.matchAll(/\(([-.\d]+(?:d-?\d+)?) ([-.\d]+(?:d-?\d+)?) ([01])\)/g)];
  assert.equal(values.length,line.split('(').length-2);
  return values.map(m=>m.slice(1).map(v=>v.includes('d')?Number(v.replace('d','e')):
    v.includes('.')?Math.fround(Number(v)):Number(v)));
}
const writer = new AaronStrokeWriter({mode:'small',previous:[0,0]});
const groups = [];
for (const line of lines) {
  if (line.startsWith('IN DRAW-CFORM ')) groups.push([]);
  groups.at(-1).push(line);
}
assert.equal(groups.length,69);
let mapped=0, plotted=0, first;
for (const [index,g] of groups.entries()) {
  assert.equal(g.at(-1),'OUT DRAW-CFORM');
  const select = key => g.filter(l=>l.startsWith(key));
  const edges = select('EDGE ');
  const mapping = select('IN LINE-MAPPING ').map(points);
  const plots = select('IN OCCL-PLOT ').map(l=>points(l).slice(0,2));
  assert.equal(edges.length,Number(mapping.length>0));
  const vertices = edges.length ? points(edges[0]) : [];
  const actual = vertices.length ? [...outlineLines(vertices)] : [];
  assert.deepEqual(actual.map(l=>[l.from,l.to]),mapping);
  const visible = actual.filter(l=>l.plot).map(l=>[l.from,l.to]);
  assert.deepEqual(visible,plots);
  mapped+=actual.length;
  plotted+=visible.length;
  if (index===0) {
    // This first form has no additional clipping inside OCCL-PLOT.
    assert.deepEqual(visible,select('IN STORE-IN-FILE ').map(points));
    for (const [a,b] of visible) writer.vector(a.slice(0,2),b.slice(0,2),{redraw:true});
    const bytes = Buffer.from(writer.output.replaceAll('\n','\r\n'));
    assert(bytes.equals(image.subarray(0,bytes.length)));
    first = {vertices,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  }
}
assert.deepEqual([mapped,plotted],[4070,3933]);
const path = 'research/introspection/evidence/outline-lines-1234.json';
const evidence = {ids,probeSourceHash,reportHash,mapped,plotted,first};
if (process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(path)),evidence);
else writeFileSync(path,JSON.stringify(evidence,null,2)+'\n');
console.log({mapped,plotted,bytes:first.bytes});

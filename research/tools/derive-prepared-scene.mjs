import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {verifyScreenSeed} from './verify-screen-5678.mjs';
import {drawPreparedScene} from '../../engine/src/aaron-prepared-scene.js';

const seed = Number(process.argv[2]);
assert([1234,5678].includes(seed));
const ids = ['before','observer','after'].map(role=>'occl-b1785b-'+seed+'-'+role);
const {lines,probeSourceHash,reportHash,endMarker} = await verifyScreenSeed(
  seed,ids,'occlusion-'+seed,'occlusion',{isolated:true});
const dir = 'research/introspection/evidence/';
const whole = JSON.parse(readFileSync(dir+'whole-scene'+(seed===1234?'-1234':'')+'.json'));
const root = 'research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/';
const original = readFileSync(root+'aa0','ascii');
const image = readFileSync(root+'image','ascii');
const hash = bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(original),whole.checks.aa0);
const header = original.slice(0,-image.length).trimEnd().split('\r\n');
const [width,height,size] = header.shift().split(' ').map(Number);
const palette = header.map(line=>line.split(' ').map(c=>Math.round(Number(c)*100)));
assert.equal(palette.length,size);
assert.deepEqual(lines.splice(0,2),['BEGIN occlusion','READY']);
assert.equal(lines.pop(),endMarker);
const complete = lines.pop();
function points(line) {
  const values = [...line.matchAll(/\(([-.\d]+(?:d-?\d+)?) ([-.\d]+(?:d-?\d+)?) ([01])\)/g)];
  assert.equal(values.length,line.split('(').length-2);
  return values.map(m=>m.slice(1).map(v=>v.includes('d')?Number(v.replace('d','e')):
    v.includes('.')?Math.fround(Number(v)):Number(v)));
}
let cursor=0, groups=0, plotted=0, samples=0;
const edges=[],expected=[];
const take = prefix=>{
  const line = lines[cursor++];
  assert(line.startsWith(prefix),line.slice(0,120));
  return line;
};
while (cursor<lines.length) {
  take('IN DRAW-CFORM ');
  groups++;
  while (lines[cursor].startsWith('IN FRAME-STATUS ')) cursor++;
  if (lines[cursor].startsWith('EDGE ')) edges.push(points(take('EDGE ')));
  while (lines[cursor].startsWith('IN LINE-MAPPING ')) {
    const [from,to] = points(take('IN LINE-MAPPING '));
    const record = take('CELLS ').slice(6);
    const half = record.slice(0,(record.length-1)/2);
    assert(record===half+' '+half);
    const cells = half==='NIL' ? [] : points(half);
    samples+=cells.length;
    const plot = lines[cursor].startsWith('IN OCCL-PLOT ');
    if (plot) {
      assert.deepEqual(points(take('IN OCCL-PLOT ')),[from,to,cells[0],cells.at(-1)]);
      plotted++;
    }
    const spans=[];
    while (lines[cursor].startsWith('IN STORE-IN-FILE ')) {
      spans.push(points(take('IN STORE-IN-FILE ("VECTOR" ')));
    }
    expected.push({index:edges.length-1,from,to,plot,cells,spans});
  }
  assert.equal(take('OUT DRAW-CFORM'),'OUT DRAW-CFORM');
}
// Scene-specific grouping inputs, independent of the patch relabelling below.
const combinations = seed===1234 ? {53:[29,60],61:[64]} : {28:[2,27],70:[64,69],77:[81]};
const forms = whole.inputs.forms.map(({features,frame,cformCount,...form})=>({
  combine:combinations[form.patchId]??[],
  ...form,featureIndices:features.map(points=>{
    const xy = JSON.stringify(points.map(({x,y})=>[x,y]));
    const index = edges.findIndex(edge=>JSON.stringify(edge.map(([x,y])=>[x,y]))===xy);
    assert(index>=0,'Missing feature edge');
    return index;
  }),
}));
const aliases = {...whole.aliases,...(seed===1234?{64:61}:{69:70,81:77,51:62,64:70})};
const scene = {seed,width,height,offset:whole.offset,palette,edges,aliases,forms};
let mapped=0;
const {aa0,vectors,maps,prepared} = drawPreparedScene(scene,{
  onLine(line){assert.deepEqual(line,expected[mapped++]);},
  onMaps(maps,output) {
    assert.equal(output.replaceAll('\n','\r\n'),image.slice(0,whole.checks.begin));
    for (const key of ['fill','patch']) {
      const reference = inflateSync(Buffer.from(whole.inputs[key],'base64'));
      assert(reference.equals(Buffer.from(maps[key+'Map'].buffer)),key+' input differs');
    }
  },
});
for (const [i,form] of prepared.entries()) {
  const reference = whole.inputs.forms[i];
  assert.deepEqual(form.frame,reference.frame);
  if (reference.cformCount!==undefined) assert.equal(form.cformCount,reference.cformCount);
}
assert.equal(mapped,expected.length);
assert.equal(complete,'COMPLETE '+groups+' '+vectors+' NIL T');
assert.equal(hash(maps.fillMap),whole.checks.fill);
assert.equal(hash(Buffer.from(maps.patchMap.buffer)),whole.checks.patch);
assert(aa0===original,'full AA0 differs');
const checks = {groups,mapped,plotted,samples,vectors,aa0:hash(aa0)};
const fixture = dir+'prepared-'+seed+'.json';
const evidence = {ids,probeSourceHash,reportHash,checks,scene};
if (process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(fixture)),evidence);
else writeFileSync(fixture,JSON.stringify(evidence)+'\n');
console.log(checks);

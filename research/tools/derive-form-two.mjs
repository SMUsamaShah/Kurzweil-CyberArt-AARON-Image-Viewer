import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { paintObservedForm } from '../../engine/src/aaron-form-paint.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { createAaronMaps } from '../../engine/src/aaron-maps.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const ids = ['before','observer','after'].map(role=>'fill-d7bb350a-5678-'+role);
const {lines,probeSourceHash,reportHash,endMarker} =
  await verifyScreen5678(ids,'form-two','form-two',{isolated:true});
const base = 'research/introspection/evidence/';
const read = name => JSON.parse(readFileSync(base+name+'.json'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const capture = id => 'research/extracted/local-oracle/external-runs/'+id+'/capture/';
const image = readFileSync(capture(ids[1])+'image');
const first = read('form-return');
const prior = readFileSync(capture(first.ids[1])+'aaron-form-return.txt');
assert.equal(hash(prior),first.reportHash);
const priorMaps = prior.toString().split(/\r?\n/).filter(l=>l.startsWith('MAP '));
assert.equal(lines.shift(),'BEGIN form-two');
assert.equal(lines.shift(),'READY');
assert.equal(lines.pop(),endMarker);
assert.equal(lines.pop(),'COMPLETE 3 7223 NIL T T');
assert.equal(lines.filter(l=>l.startsWith('IN ')).length,7223);
const mapLines = lines.filter(l=>l.startsWith('MAP '));
assert.equal(mapLines.length,13);
assert.equal(mapLines[0],priorMaps.at(-1));
assert.equal(mapLines[1],priorMaps.at(-2));
const numbers = line => line.match(/-?\d+/g).map(Number);
function decode(line) {
  const [width,height,...runs] = numbers(line);
  assert.deepEqual([width,height],[768,1080]);
  const data = line.startsWith('MAP PATCH-MAP ') ? new Uint16Array(width*height) : new Uint8Array(width*height);
  let index = 0;
  for (let i=0;i<runs.length;i+=2) {
    const v = runs[i], n = runs[i+1];
    assert(v>=0 && v<(data.BYTES_PER_ELEMENT===2?65536:16) && n>0);
    data.fill(v,index,index+n);
    index+=n;
  }
  assert.equal(index,data.length);
  return data;
}
const maps = createAaronMaps(768,1080);
maps.fillMap.set(decode(mapLines[1]));
maps.patchMap.set(decode(mapLines[0]));
const options = {frame:{lx:145,rx:389,ly:663,ty:988},patchId:70,
  colorDex:read('form-colors').script[0].cfList[2].colorDex};
const patch = [];
for (let i=0;i<maps.patchMap.length;i++) if (maps.patchMap[i]===options.patchId) {
  const start = i;
  while (maps.patchMap[i+1]===options.patchId) i++;
  patch.push([start,i-start+1]);
}
const draws = [], searches = [], scans = [], counts = [], paths = [], states = [], hits = [];
const preview = rng => {
  const copy = rng.clone();
  return Array.from({length:3},()=>copy.nextInt(100));
};
class AuditRandom extends Allegro501Random {
  integer(a,b) {
    const value = super.integer(a,b);
    draws.push([a,b,value]);
    return value;
  }
  ranFloat(a,b,opts) {
    const value = super.ranFloat(a,b,opts);
    draws.push([a,b,value]);
    return value;
  }
  pick(items) {
    const item = super.pick(items);
    draws.push([0,items.length-1,items.indexOf(item)]);
    return item;
  }
}
const random = new AuditRandom(5678);
const offset = first.offset + read('first-fill-wide').draw + read('second-fill-wide').draw;
for (let i=0;i<offset;i++) random.nextUint32();
const writer = new AaronStrokeWriter({mode:'small'});
const bytes = () => Buffer.from(writer.output.replaceAll('\n','\r\n'));
const begin = 54007+first.bytes;
const previousIndex = read('second-fill-wide').previous;
const state = (name,prev,width) => states.push('STATE '+name+' '+[begin+bytes().length,...preview(random),prev,width].join(' '));
state('ENTER',previousIndex,'NIL');
let index=2, previous=previousIndex;
const result = paintObservedForm({...options,maps,random,writer,previousIndex,
  onRow(y,count,r) {
    scans.push([145,389,y,70]);
    hits.push(r ? Object.values(r.seedStart) : null);
    if (r) counts.push(r.subpartCount);
  },
  onPrepared(region,start,{width}) {
    state('STROKE',previous,width);
    paths.push(region.outline.flatMap(p=>[p.x,p.y]));
    searches.push(['NEW-START',start]);
    assert.deepEqual(maps.fillMap,decode(mapLines[index++]));
    assert.deepEqual(maps.patchMap,decode(mapLines[index++]));
    state('PAINT',previous,width);
  },
  onStroke(points,width,prev) {
    state('STROKE',prev,width);
    paths.push(points.flat());
  },
  onSearch:(name,pt)=>searches.push([name,pt]),
  onPainted(fill) {
    previous=fill.previousIndex;
    state('PAINTED',previous,fill.finalBrushWidth);
    assert.deepEqual(maps.fillMap,decode(mapLines[index++]));
  },
});
assert.deepEqual(maps.fillMap,decode(mapLines[index++]));
assert.deepEqual(maps.patchMap,decode(mapLines[index++]));
assert.equal(index,mapLines.length);
assert.equal(result.cformCount,842);
assert.equal(result.returnValue,null);
assert.deepEqual(states,lines.filter(l=>l.startsWith('STATE ')));
assert.deepEqual(scans,lines.filter(l=>l.startsWith('IN SCAN-ROW ')).map(numbers));
assert.deepEqual(hits,lines.filter(l=>l.startsWith('OUT SCAN-ROW ')).map(l=>l.endsWith('(NIL)')?null:numbers(l)));
assert.deepEqual(lines.filter(l=>l.startsWith('OUT BRUSH-FILL ')),['OUT BRUSH-FILL (NIL)']);
assert.equal(lines.filter(l=>l.startsWith('OUT CFORM-COUNT ')).at(-1),'OUT CFORM-COUNT (842)');
assert.deepEqual(counts,lines.filter(l=>l.startsWith('COUNT ')).map(l=>numbers(l)[0]));
assert.deepEqual(result.fills.flatMap(fill=>fill.paths.map(path=>path.length)),
  lines.filter(l=>l.startsWith('OUT BPATH ')).map(l=>l.endsWith('(NIL)')?0:numbers(l)[0]));
assert.deepEqual(paths,lines.filter(l=>l.startsWith('PATH ')).map(l=>l==='PATH NIL'?[]:numbers(l)));
assert.deepEqual(searches,lines.filter(l=>/^OUT (END|NEW)-START /.test(l)).map(l=>
  [l.split(' ')[1],l.endsWith('(NIL)')?null:numbers(l)]));
const stack = [];
let draw = 0;
for (const line of lines) {
  const [phase,name] = line.split(' ',2);
  if (phase==='IN') stack.push(name);
  if (phase==='OUT') assert.equal(stack.pop(),name);
  if (name==='RAN') {
    const values = line.slice(0,-1).split('(').at(-1).split(' ').map(Number);
    if (phase==='IN') assert.deepEqual(draws[draw].slice(0,2),values);
    else assert.equal(draws[draw++][2],Math.fround(values[0]));
  }
}
assert.equal(stack.length,0);
assert.equal(draw,draws.length);
assert.equal(draw,5328);
assert.deepEqual(lines.filter(l=>l.startsWith('STRANDED ')),['STRANDED ((290 959 4) "CW") (NIL)']);
assert.equal(lines.at(-1),'EXIT '+[begin+bytes().length,...preview(random)].join(' '));
assert.deepEqual(bytes(),image.subarray(begin,92520));
const summary = {ids,probeSourceHash,reportHash,options,patch,draw,counts,exit:preview(random),
  fillHash:hash(maps.fillMap),bytes:bytes().length,combinedHash:hash(image.subarray(54007,92520))};
const file=base+'form-two.json', text=JSON.stringify(summary)+'\n';
if (process.argv.includes('--verify')) assert.equal(readFileSync(file,'utf8'),text);
else if (process.argv.includes('--write')) writeFileSync(file,text,{flag:'wx'});
console.log({draw,paths:paths.length,scans:scans.length,bytes:summary.bytes,counts});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { verifyLocalAaronTriplet } from './verify-local-aaron-triplet.mjs';
import { verifyScreenSeed } from './verify-screen-5678.mjs';
import { paintObservedScene } from '../../engine/src/aaron-form-paint.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const portrait = process.argv.includes('--1234');
const small = process.argv.includes('--456069');
const seed = small ? 456069 : portrait ? 1234 : 5678;
const kind = small ? "whole-scene-456069" : portrait ? 'whole-scene-1234' : 'whole-scene';
const ids = ['before','observer','after'].map(role=>(small?"geometry-d419bc-456069-":portrait?'fill-e32078ad-1234-':'fill-912db624-5678-')+role);
const {lines,probeSourceHash,reportHash,endMarker} =
  small ? await verifySmall() : await verifyScreenSeed(seed,ids,kind,kind,{isolated:true});
const base = 'research/introspection/evidence/';
const fixture = base+kind+'.json';
const image = readFileSync('research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/image');
const {script} = small || portrait ? {} : JSON.parse(readFileSync(base+'form-colors.json'));
const hash = data => createHash('sha256').update(data).digest('hex');
const numbers = line => (line.match(/-?\d+/g) ?? []).map(Number);
assert.deepEqual(lines.splice(0,2),['BEGIN '+(small?'whole-scene':kind),'READY']);
assert.equal(lines.pop(),endMarker);
assert.equal(lines.pop(),small?'COMPLETE 45 95736 NIL 46 T':portrait?'COMPLETE 27 129560 NIL 60 T':'COMPLETE 62 142395 NIL 77 T');
assert.equal(lines.filter(l=>l.startsWith('IN ')).length,small?95736:portrait?129560:142395);
const groups = [];
for (const line of lines) {
  if (line.startsWith('STATE ENTER ')) groups.push([]);
  groups.at(-1).push(line);
}
assert.equal(groups.length,small?46:portrait?60:77);
const decoded = lines.filter(l=>l.startsWith('MAP ')).map(line=>{
  const [width,height,...runs] = numbers(line);
  assert.deepEqual([width,height],small?[640,480]:[768,1080]);
  const data = line.startsWith('MAP PATCH-MAP ') ? new Uint16Array(width*height) : new Uint8Array(width*height);
  let offset = 0;
  for (let i=0;i<runs.length;i+=2) {
    const v = runs[i], n = runs[i+1];
    assert(n>0 && v>=0 && v<(data.BYTES_PER_ELEMENT===2?65536:16));
    data.fill(v,offset,offset+n);
    offset+=n;
  }
  assert.equal(offset,data.length);
  return data;
});
assert.equal(decoded.length,4);
const [patchMap,fillMap,finalFill,finalPatch] = decoded;
const maps = {width:small?640:768,height:small?480:1080,patchMap,fillMap};
// These scene-specific label aliases are supplied. When and how they
// are selected is still upstream of this comparison.
const aliases = small ? {1:26,13:23,25:26} : portrait ? {9:19} : {2:28,27:28,14:24};
for (let i=0;i<patchMap.length;i++) patchMap[i] = aliases[patchMap[i]] ?? patchMap[i];
const forms = groups.map((g,i)=>{
  const first = key => numbers(g.find(l=>l.startsWith(key)));
  const [cdex,sdex] = first('IN BRUSH-FILL ');
  const [lx,rx,ly,ty] = first('FRAME ');
  const patchId = first('IN SCAN-ROW ')[3];
  // For the portrait only the candidate triple is supplied, never the choices.
  const picks = g.filter(l=>l.startsWith('IN PICK '));
  const colorDex = small || portrait ? (picks.length ? numbers(picks[0])[0] : undefined) : script[sdex].cfList[cdex]?.colorDex;
  for (const pick of picks) assert.deepEqual(numbers(pick),[colorDex,colorDex+1,colorDex+2]);
  const irisColor = small ? ([20,21].includes(i)?105:undefined) : (portrait ? [5,6,39,40] : [7,8,45,46]).includes(i) ? 69 : undefined;
  const cformCount = !g.some(l=>l.startsWith('OUT CFORM-COUNT ')) ? undefined : first('OUT CFORM-COUNT ')[0];
  const features = g.filter(l=>l.startsWith('FEATURE ')).map(line=>{
    const edge = Array.from(line.matchAll(/\(([\d.]+)d0 ([\d.]+)(?:d0)?\)/g),
      ([,x,y])=>({x:Number(x),y:Number(y),xPrecision:'double',yPrecision:'double'}));
    assert.equal(edge.length,line.split('(').length-2);
    return edge;
  });
  return {cdex,sdex,patchId,frame:{lx,rx,ly,ty},cformCount,colorDex,irisColor,features};
});
const pack = data => deflateSync(data).toString('base64');
const inputs = { ...(small ? {alignment:{13:{before:2,inside:1},17:{before:1}}} : {}),patch:pack(Buffer.from(patchMap.buffer)),fill:pack(fillMap),forms};
const draws = [];
class AuditRandom extends Allegro501Random {
  ranFloat(a,b,opts) {
    const v = super.ranFloat(a,b,opts);
    draws.push([a,b,v]);
    return v;
  }
  integer(a,b) {
    const v = super.integer(a,b);
    draws.push([a,b,v]);
    return v;
  }
  pick(items) {
    const value = super.pick(items);
    draws.push([0,items.length-1,items.indexOf(value)]);
    return value;
  }
}
const offset = small?3843:portrait?3333:2779, begin = small?24265:portrait?16280:54007;
const random = new AuditRandom(seed);
for (let i=0;i<offset;i++) random.nextUint32();
const writer = new AaronStrokeWriter({mode:'small'});
const bytes = () => Buffer.from(writer.output.replaceAll('\n','\r\n'));
let chars = 0, position = begin;
function state() {
  position += writer.output.slice(chars).replaceAll("\n","\r\n").length;
  chars = writer.output.length;
  const r = random.clone();
  return [position,r.nextInt(100),r.nextInt(100),r.nextInt(100)];
}
let index = -1, rows, paths, counts, rowCount=0, pathCount=0, selections=0;
const result = paintObservedScene({forms,alignment:inputs.alignment,maps,random,writer,
  onForm(form,prev) {
    const g = groups[++index];
    assert.deepEqual(numbers(g[0]).slice(0,5),[...state(),prev]);
    rows = g.filter(l=>l.startsWith('IN SCAN-ROW '));
    counts = g.filter(l=>l.startsWith('IN SELECT-BRUSH '));
    paths = g.flatMap((l,k)=>l.startsWith('PATH ') && g[k-2].split(' ')[3]==='0'
      ? [{points:numbers(l),state:numbers(g[k-1])}] : []);
  },
  onRow(y,count,r) {
    assert.equal(numbers(rows.shift())[2],y);
    rowCount++;
    if (r && forms[index].irisColor===undefined) {
      assert.equal(numbers(counts.shift())[0],r.subpartCount);
      selections++;
    }
  },
  onStroke(points,width,prev) {
    const expected = paths.shift();
    assert.deepEqual(points.flat(),expected.points);
    assert.deepEqual(expected.state,[...state(),prev,width]);
    pathCount++;
  },
  onExit() {
    assert.equal(rows.length+paths.length+counts.length,0);
    assert.deepEqual(numbers(groups[index].find(l=>l.startsWith('EXIT '))),state());
  },
});
assert.deepEqual([rowCount,pathCount,result.fills],small?[5168,2552,45]:portrait?[6894,2066,27]:[8909,3697,62]);
assert.deepEqual(patchMap,finalPatch);
assert.deepEqual(fillMap,finalFill);
const observed = lines.filter(l=>l.startsWith('IN RAN ') || l.startsWith('OUT RAN '));
assert.equal(draws.length,small?70685:portrait?104032:103413);
assert.equal(observed.length,2*draws.length);
for (const [i,[a,b,v]] of draws.entries()) {
  assert.equal(observed[2*i],'IN RAN ('+a+' '+b+')');
  assert.equal(Math.fround(Number(observed[2*i+1].slice(9,-1))),v);
}
const end = begin+bytes().length;
assert.equal(end,small?271719:portrait?424187:419162);
assert(bytes().equals(image.subarray(begin,end)));
writer.end(maps.width,maps.height);
assert(bytes().equals(image.subarray(begin)));
const aa0 = readFileSync('research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/aa0');
const prefix = aa0.subarray(0,aa0.length-image.length+begin);
assert.equal(prefix.length,small?27222:portrait?18662:56389);
assert(Buffer.concat([prefix,bytes()]).equals(aa0));
const checks = {prefix:hash(prefix),aa0:hash(aa0),begin,end,draws:draws.length,rowCount,pathCount,selections,...result,
  suffix:hash(bytes()),patch:hash(Buffer.from(finalPatch.buffer)),fill:hash(finalFill)};
const evidence = {ids,probeSourceHash,reportHash,aliases,offset,checks,inputs};
if (process.argv.includes('--verify')) {
  const prior = JSON.parse(readFileSync(fixture));
  assert.deepEqual(JSON.parse(JSON.stringify(evidence)),prior);
} else writeFileSync(fixture,JSON.stringify(evidence,null,2)+'\n');
console.log(checks);

async function verifySmall() {
  const roots = ids.map(id=>'research/extracted/local-oracle/external-runs/'+id);
  const verified = await verifyLocalAaronTriplet(...roots);
  const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
  assert.equal(verified.probeSourceHash,digest('research/introspection/'+kind+'.cl'));
  assert.equal(verified.requiredReport,'aaron-whole-scene.txt');
  assert.equal(verified.endMarker,'END whole-scene');
  for (const [i,{summary:s}] of verified.runs.entries()) {
    assert.equal(s.runId,ids[i]);
    assert.equal(s.mode,'writer-full-seed-456069');
    assert.equal(s.isolatedDesktop,'screen-saver');
    assert.equal(s.smallImage,true);
    assert.equal(s.runnerSha256,'cce4fcdb0a85b75f808b3ce454379bd3c0ffb91dad313bf3a5266aeb73197965');
    assert.equal(digest(roots[i]+'/capture/aaron-writer-full.txt'),digest(roots[0]+'/capture/aaron-writer-full.txt'));
  }
  const lines = readFileSync(roots[1]+'/capture/'+verified.requiredReport,'utf8').trimEnd().split(/\r?\n/);
  return {...verified,lines};
}

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreenSeed } from './verify-screen-5678.mjs';
import { paintObservedFill } from '../../engine/src/aaron-open-band.js';
import { createAaronMaps } from '../../engine/src/aaron-maps.js';
import { getAaronBrushProfile } from '../../engine/src/aaron-brushes.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const wide = process.argv.includes('--wide');
const seed = wide ? 5678 : 1234;
const kind = wide ? 'first-fill-wide' : 'first-fill';
const ids = ['before','observer','after'].map(role=>(wide ? 'fill-c714a1d2-5678-' : 'fill-b30873aa-1234-')+role);
const {lines,probeSourceHash,reportHash,endMarker} =
  await verifyScreenSeed(seed,ids,kind,kind,{isolated:true});
const image = readFileSync('research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/image');
const base = 'research/introspection/evidence/';
const read = name => JSON.parse(readFileSync(base+name+'.json'));
const fixture = read(wide ? 'paint-band' : 'short-band');
const {inputs,initialHash} = fixture;
const offset = wide ? inputs.offset : fixture.offset;
const incoming = wide ? fixture.runs : fixture.incoming;
const {frame,low,brush,n,start} = read('band-rows').find(r=>r.seed === seed).rows[0];
const hash = data => createHash('sha256').update(data).digest('hex');
const parse = text => JSON.parse('['+text.replaceAll('NIL','null').replaceAll('(','[')
  .replaceAll(')',']').replaceAll(' ',',')+']');
const maps = createAaronMaps(768,1080);
function decode(line,tag) {
  const prefix = 'MAP '+tag+' (768 1080) ';
  assert(line.startsWith(prefix));
  const [runs] = parse(line.slice(prefix.length));
  if (tag === 'BEFORE') assert.deepEqual(runs,incoming);
  const data = new Uint8Array(maps.fillMap.length);
  let cursor = 0;
  for (const [v,len] of runs) {
    assert(Number.isInteger(v) && v>=0 && v<=15 && Number.isInteger(len) && len>0);
    data.fill(v,cursor,cursor+len);
    cursor += len;
  }
  assert.equal(cursor,data.length);
  return data;
}
assert.deepEqual(lines.splice(0,2),['BEGIN '+kind,'READY']);
assert.equal(lines.pop(),endMarker);
const footer = lines.pop();
const events = lines.length-2-lines.filter(line=>line.startsWith('STROKE ')).length;
maps.fillMap.set(decode(lines.shift(),'BEFORE'));
assert.equal(hash(maps.fillMap),initialHash);
const after = decode(lines.pop(),'AFTER');
const preview = rng => {
  const copy = rng.clone();
  return Array.from({length:3},()=>copy.nextInt(100));
};
const draws = [], searches = [];
// Observe JS decisions independently of the original trace.
class CheckedRandom extends Allegro501Random {
  record(a,b,action) {
    const before = preview(this);
    const value = action();
    draws.push({bounds:[a,b],value,before,after:preview(this)});
    return value;
  }
  integer(a,b) { return this.record(a,b,()=>super.integer(a,b)); }
  ranFloat(a,b,options) { return this.record(a,b,()=>super.ranFloat(a,b,options)); }
  pick(items) {
    const before = preview(this);
    const choice = super.pick(items);
    draws.push({bounds:[0,items.length-1],value:items.indexOf(choice),before,after:preview(this)});
    return choice;
  }
}
const random = new CheckedRandom(seed);
for (let i=0; i<offset; i++) random.nextUint32();
const writer = new AaronStrokeWriter({mode:'small'});
const options = {frame,formBottom:low,brushWidth:brush,colorDex:wide ? read('form-colors').script[inputs.sdex].cfList[inputs.cdex].colorDex : inputs.colorDex};
const result = paintObservedFill({...options,maps,random,writer,onSearch:(...args)=>searches.push(args)});
assert.equal(result.bandCount,n);
assert.equal(hash(maps.fillMap),hash(after));
const stack = [], lengths = [], back = [];
let position, begin, previous = -1, draw = 0, stroke = 0, search = 0, bands = 0;
let walk = 0, direction;
const encoded = text => Buffer.from(text.replaceAll('\n','\r\n'));
while (lines.length) {
  const line = lines.shift();
  const [,phase,name,rest] = /^(IN|OUT) ([A-Z-]+) (.+)$/.exec(line);
  const [pos,rng,width,prior,args] = parse(rest);
  if (begin === undefined) begin = position = pos;
  assert([3,brush].includes(width));
  if (phase === 'IN') {
    stack.push(name);
    if (name === 'PAINT-FILL') assert.deepEqual(args,[1,0,start]);
    if (name === 'DO-BAND') bands++;
    if (name === 'DO-PART') {
      assert.equal(width,brush);
      direction = args[1];
    }
    if (name === 'BPATH') assert.deepEqual(args,[result.starts[walk],direction]);
    if (name === 'BACK-FILL') {
      assert.equal(width,back.length ? 3 : brush);
      back.push(args);
    }
    if (name === 'RAN') assert.deepEqual(args,draws[draw].bounds);
    if (name === 'PICK') {
      assert.equal(previous,prior);
      assert.deepEqual(args,[33,34,35]);
    }
    if (name === 'BRUSH-STROKE') {
      const next = result.strokes[stroke];
      assert.equal(width,next.brushWidth);
      assert(lines[0].startsWith('STROKE '));
      const [id,core,points] = parse(lines.shift().slice(7));
      assert.equal(id,stroke+1);
      assert.deepEqual(core,getAaronBrushProfile(width===3 ? 1 : 2).core);
      assert.deepEqual(points ?? [],next.points);
      assert.deepEqual(args,[next.points.length || null,0,1,0]);
      lengths.push(next.points.length);
    }
  } else {
    assert.equal(stack.pop(),name);
    if (name === 'PAINT-FILL') assert.equal(width,result.finalBrushWidth);
    if (name === 'BRUSH-STROKE') direction = direction === 'CW' ? 'CCW' : 'CW';
    if (name === 'BPATH') assert.deepEqual(args,[result.paths[walk++].length]);
    if (name === 'RAN') {
      const event = draws[draw++];
      assert.deepEqual(args.map(Math.fround),[event.value]);
      assert.deepEqual(event.after,rng);
    }
    if (name === 'PICK') {
      previous = 33+draws[draw-1].value;
      assert.deepEqual(args,[previous]);
    }
    if (name === 'END-START' || name === 'NEW-START')
      assert.deepEqual([name,...args],searches[search++]);
    if (name === 'SCREEN-AND-STORE') {
      const bytes = encoded(result.strokes[stroke++].output);
      assert.deepEqual(image.subarray(position,pos),bytes);
      position = pos;
    }
  }
  assert.deepEqual(rng,draws[draw]?.before ?? preview(random));
  // Intermediate picks may be interleaved with point writes inside SCREEN.
  if (!stack.includes('SCREEN-AND-STORE')) {
    assert.equal(pos,position);
    assert.equal(prior,previous);
  }
}
assert.deepEqual(stack,[]);
assert.equal(walk,result.paths.length);
assert.deepEqual([draw,stroke,search,bands,previous],[draws.length,result.strokes.length,searches.length,n,result.previousIndex]);
assert.equal(footer,'COMPLETE '+stroke+' '+events+' NIL T T');
assert.deepEqual([draw,stroke,search],wide ? [2518,70,138] : [101,19,46]);
const lowRow = start-n*Math.round((frame[3]-frame[2])/5);
assert.deepEqual(back,[[lowRow,1,0,'YELLOW'],[lowRow,1,0,'GREEN']]);
const bytes = image.subarray(begin,position);
assert.deepEqual(encoded(writer.output),bytes);
const summary = {ids,probeSourceHash,reportHash,options,offset,initialHash,finalHash:hash(after),
  begin,bytes:bytes.length,outputHash:hash(bytes),lengths,previous,draw,search,bands,exit:preview(random)};
const file = base+kind+'.json', text = JSON.stringify(summary)+'\n';
if (process.argv.includes('--verify')) assert.equal(readFileSync(file,'utf8'),text);
else if (process.argv.includes('--write')) writeFileSync(file,text,{flag:'wx'});
console.log(summary);

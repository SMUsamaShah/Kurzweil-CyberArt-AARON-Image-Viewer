import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { paintObservedForm } from '../../engine/src/aaron-form-paint.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const full = process.argv.includes('--full');
const kind = full ? 'form-return' : 'map-transition';
const ids = full ? ['fill-b7a113ce-5678-after','fill-73fe29b4-5678-observer','fill-73fe29b4-5678-after'] : ['before','observer','after'].map(role=>'fill-b7a113ce-5678-'+role);
const {lines,probeSourceHash,reportHash,endMarker} =
  await verifyScreen5678(ids,kind,kind,{isolated:true});
const root = 'research/introspection/evidence/';
const read = name => JSON.parse(readFileSync(root+name+'.json'));
const hash = data => createHash('sha256').update(data).digest('hex');
const first = read('first-fill-wide'), second = read('second-fill-wide');
const image = readFileSync('research/extracted/local-oracle/external-runs/'+ids[1]+'/capture/image');
const expect = line => assert.equal(lines.shift(),line);
const tuple = values => '('+values.join(' ')+')';
function decode(tag) {
  const line = lines.shift(), prefix = 'MAP '+tag+'-MAP (768 1080) ';
  assert(line.startsWith(prefix));
  const runs = JSON.parse(line.slice(prefix.length).replaceAll('(','[').replaceAll(')',']').replaceAll(' ',','));
  const map = tag === 'PATCH' ? new Uint16Array(768*1080) : new Uint8Array(768*1080);
  let index = 0;
  for (const [v,len] of runs) {
    assert(Number.isInteger(v) && v>=0 && v<=(tag==='PATCH'?65535:15));
    assert(Number.isInteger(len) && len>0);
    map.fill(v,index,index+len);
    index += len;
  }
  assert.equal(index,map.length);
  return map;
}
function ranges(map,value) {
  const result = [];
  for (let i=0;i<map.length;i++) if (map[i]===value) {
    const start = i;
    while (map[i+1]===value) i++;
    result.push([start,i-start+1]);
  }
  return result;
}
expect('BEGIN '+kind);
expect('READY');
const maps = {width:768,height:1080,patchMap:decode('PATCH'),fillMap:decode('FILL')};
const options = {frame:{lx:175,rx:399,ly:459,ty:742},patchId:77,cformCount:14463,
  colorDex:read('form-colors').script[0].cfList[1].colorDex,fillCount:2};
if (full) delete options.fillCount;
const patch = ranges(maps.patchMap,options.patchId), background = ranges(maps.fillMap,2);
assert(maps.fillMap.every(v=>v===0 || v===2));
assert.equal(patch.reduce((n,[,len])=>n+len,0),options.cformCount);
const random = new Allegro501Random(5678), writer = new AaronStrokeWriter({mode:'small'});
for (let i=0;i<first.offset;i++) random.nextUint32();
expect('IN BRUSH-FILL (1 0)');
function frameReader() {
  expect('IN CFRAME (CFORM)');
  expect('OUT CFRAME (MAPFRAME)');
  expect('FRAME '+tuple(Object.values(options.frame)));
}
function counter(count) {
  expect('IN CFORM-COUNT (CFORM)');
  expect('OUT CFORM-COUNT ('+count+')');
}
frameReader();
const counts = [];
let rows = 0, prepared = 0, previous, changed = 0;
const {cformCount:expectedCount,...input} = options;
const result = paintObservedForm({...input,maps,random,writer,
  onRow(y,count,r) {
    if (!rows) assert.equal(count,expectedCount);
    rows++;
    expect('IN SCAN-ROW '+tuple([175,399,y,77]));
    const point = r ? tuple(Object.values(r.seedStart)) : 'NIL';
    expect('OUT SCAN-ROW ('+point+')');
    counter(count);
    if (!r) return;
    const length = r.boundary.length;
    expect('IN PATCH-EDGE ('+point+' 2535 77)');
    expect('OUT PATCH-EDGE ('+length+')');
    expect('IN LIST-FRAME ('+length+')');
    expect('OUT LIST-FRAME (MAPFRAME)');
    expect('FRAME '+tuple(Object.values(r.frame)));
    expect('IN MY-FILL ("SUBFORM" 1 0)');
    counter(count);
    expect('OUT MY-FILL ('+r.cformCount+')');
    expect('COUNT '+r.subpartCount);
    counts.push(r.subpartCount);
    expect('IN SELECT-BRUSH ('+r.subpartCount+')');
    if (r.subpartCount <= 100) {
      expect('OUT SELECT-BRUSH (NIL)');
      counter(r.cformCount);
    }
  },
  onPrepared(r,start) {
    expect('OUT SELECT-BRUSH (PAINT-BRUSH)');
    expect('IN BRUSH-FILL-SUBPART (1 0)');
    expect('IN RECORD-BRUSH (1 0)');
    expect('OUT RECORD-BRUSH (NIL)');
    expect('IN BRUSH-STROKE ('+r.outline.length+' 3 1 0)');
    expect('PATH '+tuple(r.outline.map(p=>tuple([p.x,p.y]))));
    expect('OUT BRUSH-STROKE ('+r.outline.length+')');
    expect('IN NEW-START NIL');
    expect('OUT NEW-START ('+tuple(start)+')');
    expect('IN PAINT-FILL (1 0 '+start[1]+')');
    assert.deepEqual(maps.fillMap,decode('FILL'));
    assert.deepEqual(maps.patchMap,decode('PATCH'));
    assert.equal(hash(maps.fillMap),[first,second][prepared++].initialHash);
    if (previous) for (let i=0;i<previous.length;i++) changed += Number(previous[i]!==maps.fillMap[i]);
  },
  onPainted(fill) {
    const ref = [first,second][prepared-1];
    assert.equal(hash(maps.fillMap),ref.finalHash);
    assert.deepEqual(fill.strokes.map(s=>s.points.length),ref.lengths);
    const copy = random.clone();
    assert.deepEqual(ref.exit.map(()=>copy.nextInt(100)),ref.exit);
    if (full || prepared===1) {
      previous = decode('FILL');
      assert.deepEqual(maps.fillMap,previous);
      expect('OUT PAINT-FILL (NIL)');
      expect('IN CLEAR-FILL-MAP (1 0)');
      frameReader();
      expect('OUT CLEAR-FILL-MAP (NIL)');
      expect('OUT BRUSH-FILL-SUBPART (NIL)');
    }
  },
});
const terminal = {};
if (full) {
  assert.equal(result.returnValue,null);
  expect('OUT BRUSH-FILL (NIL)');
  assert.deepEqual(maps.fillMap,decode('FILL'));
  assert.deepEqual(maps.patchMap,decode('PATCH'));
  const preview = Array.from({length:3},()=>random.nextInt(100));
  expect('EXIT '+[second.begin+second.bytes,...preview].join(' '));
  assert.deepEqual(lines,['COMPLETE 2 650 NIL T T',endMarker]);
  assert.deepEqual([rows,prepared,changed,result.cformCount],[285,2,9181,457]);
  terminal.fillHash = hash(maps.fillMap);
  terminal.remainingPatch = ranges(maps.patchMap,options.patchId);
  terminal.cformCount = result.cformCount;
} else {
  assert.deepEqual(lines,['COMPLETE 2 360 NIL T T',endMarker]);
  assert.deepEqual([rows,prepared,changed,result.cformCount],[159,2,9181,523]);
}
const bytes = Buffer.from(writer.output.replaceAll('\n','\r\n'));
const end = second.begin+second.bytes;
assert.deepEqual(bytes,image.subarray(first.begin-6,end));
const summary = {ids,probeSourceHash,reportHash,options,patch,background,offset:first.offset,
  counts,rows,changed,bytes:bytes.length,outputHash:hash(bytes)};
if (full) {
  const prefix = read('map-transition');
  assert.deepEqual(patch,prefix.patch);
  assert.deepEqual(background,prefix.background);
  const {fillCount,...prefixOptions} = prefix.options;
  assert.equal(fillCount,2);
  assert.deepEqual(options,prefixOptions);
  assert.equal(summary.outputHash,prefix.outputHash);
  assert.deepEqual(counts.slice(0,5),prefix.counts);
  delete summary.patch;
  delete summary.background;
  Object.assign(summary,terminal);
}
const file = root+kind+'.json', text = JSON.stringify(summary)+'\n';
if (process.argv.includes('--verify')) assert.equal(readFileSync(file,'utf8'),text);
else if (process.argv.includes('--write')) writeFileSync(file,text,{flag:'wx'});
console.log({counts,rows,changed,bytes:bytes.length});

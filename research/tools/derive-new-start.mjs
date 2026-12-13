import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { findNewStart } from '../../engine/src/aaron-start.js';
import { verifyScreenSeed } from './verify-screen-5678.mjs';

const ids = ['before','observer','after'].map(role => 'new-d9cfc7cd-1234-' + role);
const { lines,probeSourceHash,reportHash,endMarker } =
  await verifyScreenSeed(1234,ids,'new-start','new-start',{ isolated:true });
const helpers = ['MAKE-TWOPT','ISOLATED-CELL','MAKE-TRIPT'];
assert.equal(lines.shift(),'BEGIN new-start');
const refs = ['SUB-FRAME','SCAN-TOP','LY','LX','RX','FILL-MAP','AREF','UNFILLED-VALUE',...helpers];
for (const [i,name] of refs.entries()) {
  assert.equal(lines.shift(),'REF ' + i + ' "' + name + '"');
  if (helpers.includes(name)) assert.equal(lines.shift(),'INSTALL ' + name);
}
assert.equal(lines.shift(),'READY');
const parse = (prefix) => {
  const line = lines.shift();
  assert(line.startsWith(prefix));
  return JSON.parse('[' + line.slice(prefix.length).replaceAll('NIL','null')
    .replaceAll('(','[').replaceAll(')',']').replaceAll(' ',',') + ']');
};
function decode(tag,width,height) {
  const [runs] = parse(tag + ' ');
  const data = new Uint8Array(width*height);
  let n = 0;
  for (const [value,count] of runs) {
    assert(Number.isInteger(value) && value>=0 && value<=15 && Number.isInteger(count) && count>0);
    for (let i=0; i<count; i++,n++) data[n%width*height + Math.floor(n/width)] = value;
  }
  assert.equal(n,data.length);
  return data;
}
const frames = new Set(), brushes = new Set();
let events = 0, cells = 0, cleared = 0, hits = 0;
const samples = [];
for (let id=1; id<=120; id++) {
  const [frame,brush] = parse('CALL ' + id + ' ');
  const [lx,rx,ly,ty] = frame;
  const width = rx-lx+1, height = ty-ly+1;
  assert(lx>=0 && ly>=0 && rx<768 && ty<1080 && width>0 && height>0);
  frames.add(frame.join(','));
  brushes.add(brush);
  const fillMap = decode('BEFORE',width,height);
  cells += fillMap.length;
  const visits = [];
  const local = [];
  const incoming = fillMap.slice();
  const start = findNewStart({width,height,fillMap},[0,width-1,0,height-1],(u,v,isolated) => {
    const x = u+lx, y = v+ly;
    assert.deepEqual(parse('EVENT MAKE-TWOPT '),[[x,y],[[x,y,null]]]);
    assert.deepEqual(parse('EVENT ISOLATED-CELL '),[[[x,y,null]],[isolated?'T':null]]);
    events += 2;
    if (isolated) cleared++;
    visits.push([x,y,isolated]);
  });
  const result = start && [start[0]+lx,start[1]+ly,start[2]];
  if (result) {
    assert.deepEqual(parse('EVENT MAKE-TRIPT '),[result,[result]]);
    hits++;
    events++;
  }
  assert.deepEqual(fillMap,decode('AFTER',width,height));
  assert.deepEqual(parse('RETURN ' + id + ' '),[[result]]);
  if (visits.length) {
    // Save only the value-one cells in the original 3x3 neighborhoods.
    // These local cases test filtering and clearing, not the full scan extent.
    const ones = new Set();
    for (const [x,y] of visits) {
      for (let u=x-1; u<=x+1; u++) for (let v=y-1; v<=y+1; v++) {
        if (incoming[(u-lx)*height+v-ly] === 1) ones.add(u+','+v);
      }
    }
    for (const key of ones) local.push(key.split(',').map(Number));
    samples.push({id,frame,brush,local,visits,result});
  }
}
assert.deepEqual(lines,['COMPLETE 120 ' + events + ' NIL T',endMarker]);
const counts = { calls:120,frames:frames.size,brushes:[...brushes],cells,hits,cleared,events };
const data = JSON.stringify({ids,probeSourceHash,reportHash,counts,samples}) + '\n';
const output = 'research/introspection/evidence/new-start.json';
if (process.argv[2] === '--verify') assert.equal(readFileSync(output,'utf8'),data);
else writeFileSync(output,data,{flag:'wx'});
console.log(counts);

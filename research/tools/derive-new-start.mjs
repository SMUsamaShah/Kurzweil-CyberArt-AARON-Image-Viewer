import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { screenCandidates } from '../../engine/src/aaron-screen-path.js';
import { scanNewStart } from '../../engine/src/aaron-start.js';
import { verifyScreenSeed } from './verify-screen-5678.mjs';

const second = process.argv.includes('--second');
const seed = second ? 5678 : 1234;
const kind = second ? 'new-start-top' : 'new-start';
const ids = ['before','observer','after'].map(role =>
  (second ? 'top-65938703-5678-' : 'new-d9cfc7cd-1234-') + role);
const { lines,probeSourceHash,reportHash,endMarker } =
  await verifyScreenSeed(seed,ids,kind,kind,{ isolated:true });
const helpers = ['MAKE-TWOPT','ISOLATED-CELL','MAKE-TRIPT'];
assert.equal(lines.shift(),'BEGIN ' + kind);
const refs = ['SUB-FRAME','SCAN-TOP','LY','LX','RX','FILL-MAP','AREF','UNFILLED-VALUE',...helpers];
for (const [i,name] of refs.entries()) {
  assert.equal(lines.shift(),'REF ' + i + ' "' + name + '"');
  if (helpers.includes(name)) assert.equal(lines.shift(),'INSTALL ' + name);
}
if (second) assert.deepEqual(lines.splice(0,2),['INSTALL COLORDEX','INSTALL PICK']);
assert.equal(lines.shift(),'READY');
const colors = {};
let previous = -1, screens = 0, picks = 0, changed = 0, initialBelowTop = 0;
function readScreens() {
  while (lines[0].startsWith('SCREEN ')) {
    const id = ++screens;
    const [length,[cdex,sdex],entry] = parse('SCREEN ' + id + ' ');
    assert.equal(entry,previous);
    assert.equal(sdex,0);
    assert(Number.isSafeInteger(length) && length>=0);
    const prefix = 'COLOR ' + id + ' ';
    const [[base],prior] = parse(prefix + 'COLORDEX (CFORM) ');
    assert.equal(prior,previous);
    assert.equal(lines.shift(),prefix+'COLORDEX (CFORM) ('+base+') '+previous);
    const triple = screenCandidates(base);
    const group = colors[cdex] ??= { base, screens:0, empty:0, picks:0, initial:previous };
    assert.equal(group.base,base);
    group.screens++;
    let n = 0;
    while (lines[0].startsWith(prefix + 'PICK ')) {
      const [args,[choice],before] = parse(prefix + 'PICK ');
      assert.deepEqual(args,triple);
      assert.equal(before,previous);
      assert(triple.includes(choice));
      previous = choice;
      picks++; n++; group.picks++;
    }
    if (!length) group.empty++;
    assert(length ? n>0 && n<=3 : n===0);
    assert.equal(lines.shift(),'EXIT ' + id + ' ' + previous);
  }
}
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
  if (second) readScreens();
  const [frame,brush] = parse('CALL ' + id + ' ');
  const [lx,rx,ly,ty] = frame;
  const width = rx-lx+1, height = ty-ly+1;
  assert(lx>=0 && ly>=0 && rx<768 && ty<1080 && width>0 && height>0);
  frames.add(frame.join(','));
  brushes.add(brush);
  const entry = second ? parse('TOP ')[0] : ty;
  if (entry < ty) initialBelowTop++;
  const fillMap = decode('BEFORE',width,height);
  cells += fillMap.length;
  const visits = [];
  const local = [];
  const incoming = fillMap.slice();
  const {start,top} = scanNewStart({width,height,fillMap},[0,width-1,0,height-1],entry-ly,(u,v,isolated) => {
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
  if (second) {
    assert.deepEqual(parse('TOP '),[top+ly]);
    if (top+ly !== entry) changed++;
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
if (second) {
  readScreens();
  assert.equal(screens,256);
  assert.equal(lines.shift(),'SCREENS 256 ' + (2*screens+picks) + ' NIL T');
}
assert.deepEqual(lines,['COMPLETE 120 ' + events + ' NIL T',endMarker]);
const counts = { calls:120,frames:frames.size,brushes:[...brushes],cells,hits,cleared,events };
const summary = second ? { initialBelowTop, changed, colors, previous, picks } : {};
const data = JSON.stringify({ids,probeSourceHash,reportHash,counts,samples,...summary}) + '\n';
const output = 'research/introspection/evidence/'+kind+'.json';
if (process.argv.includes('--verify')) assert.equal(readFileSync(output,'utf8'),data);
else writeFileSync(output,data,{flag:'wx'});
console.log(counts,summary);

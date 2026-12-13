import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { verifyScreen5678 } from './verify-screen-5678.mjs';
import { deriveObservedScreenColors, screenFormCandidates } from '../../engine/src/aaron-screen-path.js';

const evidence = 'research/introspection/evidence/';
const bindings = [];
async function capture(kind, ids) {
  const { lines, probeSourceHash, reportHash, endMarker } =
    await verifyScreen5678(ids, kind, kind, { isolated:true });
  bindings.push({ ids, probeSourceHash, reportHash });
  assert.equal(lines.shift(), 'BEGIN ' + kind);
  assert.equal(lines.pop(), endMarker);
  return lines;
}
const after = 'form-c5e5cc9c-5678-after';
const lines = await capture('form-colors', [
  'top-65938703-5678-after', 'form-c5e5cc9c-5678-observer', after,
]);
assert.deepEqual(lines.splice(0,5), ['INSTALL SCRIPT','INSTALL CFLIST','INSTALL COLORDEX','INSTALL PICK','READY']);
const script = [47,44,1].map(length => ({ cfList:Array(length).fill(null) }));
const prefix = JSON.parse(readFileSync(evidence + 'new-start-top.json'));
const groups = {}, writes = [], singletons = [];
let previous = -1, empty = 0, total = 0, cursor = 0;
for (let id = 1; id <= 3697; id++) {
  const [,ordinal,length,cdex,sdex,entry] =
    /^SCREEN (\d+) (\d+) (\d+) (\d+) (-?\d+)$/.exec(lines[cursor++]).map(Number);
  assert.equal(ordinal,id);
  assert.equal(entry,previous);
  const list = script[sdex].cfList;
  const chain = lines.slice(cursor,cursor+3);
  const base = Number(/^COLORDEX T \((\d+)\)$/.exec(chain[2])[1]);
  assert.deepEqual(chain,['SCRIPT T 3','CFLIST T ' + list.length,'COLORDEX T (' + base + ')']);
  assert.deepEqual(lines.slice(cursor+3,cursor+6),chain);
  cursor += 6;
  // The first reader result supplies each assigned colour. All later reads must agree.
  assert(cdex < list.length);
  list[cdex] ??= { colorDex:base };
  const triple = screenFormCandidates(script,cdex,sdex);
  assert.equal(triple[0],base);
  const picks = [];
  while (lines[cursor].startsWith('PICK ')) {
    const [,a,b,c,choice,prior] = /^PICK \((\d+) (\d+) (\d+)\) \((\d+)\) (-?\d+)$/.exec(lines[cursor++]).map(Number);
    assert.deepEqual([a,b,c],triple);
    assert(triple.includes(choice));
    assert.equal(prior,picks.at(-1)?.index ?? previous);
    // Sequence only. No point offsets are available in this trace.
    picks.push({beforePoint:picks.length,index:choice});
  }
  if (!length) empty++;
  if (length === 1) singletons.push(id);
  assert(length <= 1 ? !picks.length : picks.length > 0 && picks.length <= 3);
  const {colorEvents,previousIndex} = deriveObservedScreenColors(previous,picks);
  for (const {index} of colorEvents) writes.push(id + ' T AARGB ' + index);
  previous = previousIndex;
  assert.equal(lines[cursor++],'EXIT ' + id + ' ' + previous);
  total += picks.length;
  if (id <= 256) {
    assert.equal(sdex,0);
    const g = groups[cdex] ??= {base,screens:0,empty:0,picks:0,initial:entry};
    g.screens++;
    if (!length) g.empty++;
    g.picks += picks.length;
    if (id === 256) assert.deepEqual([groups,total,previous],[prefix.colors,prefix.picks,prefix.previous]);
  }
}
assert.deepEqual(lines.slice(cursor),['COMPLETE 3697 ' + (3697*6+total) + ' NIL T']);
const tape = await capture('screen-writes', [
  after,'writes-a23cd966-5678-observer','writes-a23cd966-5678-after',
]);
assert.equal(tape.pop(),'COMPLETE 3697 2891 NIL T');
assert.equal(tape.length,2891);
assert.deepEqual(tape.filter(l => l.includes(' T ')),writes);
const outside = tape.filter(l => !l.includes(' T '));
assert.equal(outside.length,3);
for (const line of outside) assert.match(line,/^\d+ NIL HUE 69$/);
const image = readFileSync('research/extracted/local-oracle/external-runs/' + after + '/capture/image','utf8');
assert.deepEqual(tape.map(l => 'nc ' + l.split(' ')[3]),image.split(/\r?\n/).filter(l => l.startsWith('nc ')));
const counts = {screens:3697,empty,singletons,forms:script.flatMap(s => s.cfList).filter(Boolean).length,
  picks:total,screenWrites:writes.length,outside,previous};
const data = JSON.stringify({bindings,script,counts}) + '\n';
const output = evidence + 'form-colors.json';
if (process.argv.includes('--verify')) assert.equal(readFileSync(output,'utf8'),data);
else writeFileSync(output,data,{flag:'wx'});
console.log(counts);

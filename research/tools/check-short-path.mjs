import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { nextPathCell } from '../../engine/src/aaron-path-cell.js';
import { createAaronMaps } from '../../engine/src/aaron-maps.js';
import { applyObservedNaturalBrushStrokeValue0 } from '../../engine/src/aaron-brush-stroke.js';

// Retrospective search. The target coordinates select the candidates.
// This cannot establish which state or stopping predicate the EXE used.
const read = name => JSON.parse(readFileSync('research/introspection/evidence/' + name + '.json'));
const { observed } = read('brush-stroke-value0-20261012-v4');
const { screen } = read('screen-and-store-second-call-sstore-v3-20261212');
assert.equal(observed.aa0Sha256, screen.source.aa0Sha256);
const raw = readFileSync('research/extracted/local-oracle/' + observed.root + '/capture/aaron-brush-stroke-value0-v4.txt');
assert.equal(createHash('sha256').update(raw).digest('hex'), observed.rawReportSha256);
const lines = raw.toString().trimEnd().split(/\r?\n/);
assert.equal(lines.at(-1), 'END brush-stroke-value0-v4');
function snapshot(phase, stroke) {
  const maps = createAaronMaps(768,1080);
  let y = 0;
  for (const line of lines) {
    if (!line.startsWith('MAP-ROW phase=:' + phase + ' stroke=' + stroke + ' ')) continue;
    const [,row,runs] = line.match(/ y=(\d+) runs=\(((?:\(\d+ \d+\) ?)+)\)$/);
    assert.equal(+row,y);
    let x = 0;
    for (const [,value,count] of runs.matchAll(/\((\d+) (\d+)\)/g)) {
      assert(+count > 0 && +value <= 15 && x + +count <= maps.width);
      for (let i=0; i<+count; i++) maps.fillMap[x++ * maps.height + y] = +value;
    }
    assert.equal(x,maps.width);
    y++;
  }
  assert.equal(y,maps.height);
  return maps;
}
const maps = snapshot('STROKE-RETURN',2);
const next = snapshot('STROKE-ENTRY',4);
const target = screen.units[1].points.map(({x,y}) => [x,y]);
const candidates = [];
let attempted = 0, unsupported = 0;
for (const [index,value] of maps.fillMap.entries()) {
  if (value !== 1) continue;
  const x = Math.floor(index/maps.height), y = index%maps.height;
  for (const dir of ['CW','CCW']) for (let z=0; z<8; z++) {
    attempted++;
    let pos = [x,y,z];
    const points = [];
    for (let n=1; n<=target.length+1; n++) {
      try { pos = nextPathCell(maps,pos,dir); }
      catch (err) {
        if (!(err instanceof RangeError) || !err.message.includes('PATH-CELL')) throw err;
        unsupported++;
        break;
      }
      if (n>=4 && pos[0]===x && pos[1]===y) {
        if (JSON.stringify(points)===JSON.stringify(target)) candidates.push({ x,y,z,dir,n,returnedZ:pos[2] });
        break;
      }
      points.unshift(pos.slice(0,2));
    }
  }
}
// Test the prior stroke's nine-cell mask as a hypothesis for stroke 3.
applyObservedNaturalBrushStrokeValue0(maps,{ core:read('paint-band').inputs.edgeCore },target);
const differences = [];
for (const [i,v] of maps.fillMap.entries()) {
  if (v !== next.fillMap[i]) differences.push([Math.floor(i/maps.height),i%maps.height,v,next.fillMap[i]]);
}
console.log({ attempted, unsupported, candidates, differences });

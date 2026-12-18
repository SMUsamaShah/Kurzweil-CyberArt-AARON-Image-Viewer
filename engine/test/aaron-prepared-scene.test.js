import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {drawPreparedScene} from '../src/aaron-prepared-scene.js';
import {mapOutlineLine,visibleSpans} from '../src/aaron-occlusion.js';
import {createAaronMaps} from '../src/aaron-maps.js';

test('a hidden interval splits a vector on its two transition cells',()=>{
  const a = [1.2,1,1], b = [6.1,1,1];
  const maps = createAaronMaps(8,8);
  maps.patchMap[3*8+1] = 9;
  const cells = mapOutlineLine(maps,a,b,true);
  assert.deepEqual([...visibleSpans(a,b,cells)],[
    [a,[3,1,0]],[[4,1,1],b],
  ]);
  assert.deepEqual([...visibleSpans(a,b,[[1,1,0],[2,1,0]])],[]);
});

for (const seed of [1234,5678]) test('complete AA0 from blank maps and prepared geometry '+seed,()=>{
  const file = new URL('../../research/introspection/evidence/prepared-'+seed+'.json',import.meta.url);
  const {scene,checks} = JSON.parse(readFileSync(file));
  let samples=0, lines=0;
  const {aa0,vectors} = drawPreparedScene(scene,{
    onLine({cells}) { lines++; samples+=cells.length; },
  });
  assert.equal(aa0.length,seed===1234?426587:421562);
  assert.equal(vectors,seed===1234?792:2713);
  assert.equal(lines,checks.mapped);
  assert.equal(samples,checks.samples);
  assert.equal(createHash('sha256').update(aa0).digest('hex'),checks.aa0);
});

import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {Allegro501Random} from '../src/allegro-random.js';
import {beginObservedPlan} from '../src/aaron-plan.js';
import {sampleObservedFigure} from '../src/aaron-figure.js';
import {handBase,handSpecs} from '../src/aaron-hand.js';

const runs = JSON.parse(readFileSync(new URL(
  '../../research/introspection/evidence/figure-hands.json',import.meta.url)));
const hash = rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const preview = rng=>Array.from({length:3},()=>rng.nextInt(100));

for (const run of runs) test('first TL-POSE arm choices and joint bindings '+run.seed,()=>{
  const {random} = beginObservedPlan(run.seed);
  const draws = [], picks = [];
  const {arms} = sampleObservedFigure(random,{
    onDraw:(...args)=>draws.push(args),
    onPick:(...args)=>picks.push(args),
  });
  assert.equal(draws.length,run.draws);
  assert.equal(hash(draws),run.drawHash);
  assert.deepEqual(picks,run.picks);
  assert.deepEqual(arms.map(({side,pose,shape,base,joints})=>({
    side,pose,shape,base:Object.values(base),joints:Object.values(joints),
  })),run.hands);
  assert.deepEqual(preview(random),run.following);
});

test('isolated HAND-SPECS reproduces both sides with fresh random states',()=>{
  const results = [];
  for (const shape of ['ACURL-HAND','BCURL-HAND','CCURL-HAND','CLENCH-HAND','FLAT-HAND','SPREAD-HAND']) {
    for (const side of ['LSIDE','RSIDE']) {
      for (const seed of [1234,5678,456069]) {
        const random = new Allegro501Random(seed);
        const {base,joints,value} = handSpecs(shape,side,random);
        results.push([shape,side,seed,shape==='FLAT-HAND'?null:Object.values(base),Object.values(joints),value,preview(random)]);
      }
    }
  }
  assert.deepEqual({count:results.length,sha256:hash(results)},runs.find(r=>r.sweep).sweep);
});

test('unknown poses and hand specifications fail explicitly',()=>{
  assert.throws(()=>handBase('OTHER','LSIDE'),RangeError);
  assert.throws(()=>handBase('CCURL-HAND','OTHER'),RangeError);
  assert.throws(()=>sampleObservedFigure(new Allegro501Random(0)),/Unmeasured TL-POSE/);
});

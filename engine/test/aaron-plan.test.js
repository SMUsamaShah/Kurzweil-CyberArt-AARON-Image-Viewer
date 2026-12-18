import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Allegro501Random} from '../src/allegro-random.js';
import {beginObservedPlan,selectPremiumSubject,samplePosePrefix} from '../src/aaron-plan.js';

const file = new URL('../../research/introspection/evidence/plan-choices.json',import.meta.url);
const {sweep,runs} = JSON.parse(readFileSync(file));
const hash = s=>createHash('sha256').update(s).digest('hex');
const preview = rng=>Array.from({length:3},()=>rng.nextInt(100));

test('PREMIUM subject pairs and following state for seeds 0 through 4095',()=>{
  const lines = [];
  for (let seed=0;seed<4096;seed++) {
    const rng = new Allegro501Random(seed);
    for (let i=0;i<3;i++) rng.nextUint32();
    const [type,variant] = selectPremiumSubject(rng);
    lines.push('SUBJECT '+seed+' ("'+type+'" "'+variant+'") ('+preview(rng).join(' ')+')');
  }
  assert.equal(hash(lines.join('\n')),sweep.sha256);
});

for (const run of runs) test('seeded planning prefix '+run.seed,()=>{
  const draws=[], picks=[];
  const {random,subject} = beginObservedPlan(run.seed,{
    onDraw:(...args)=>draws.push(args),
    onPick:(options,result)=>picks.push([options,result]),
  });
  assert.deepEqual(subject,run.subject);
  assert.deepEqual(picks,run.choices);
  assert.equal(hash(JSON.stringify(draws)),run.drawHash);
  assert.deepEqual(preview(random.clone()),run.following);
  assert.deepEqual(samplePosePrefix(random),run.pose);
  assert.deepEqual(preview(random),run.afterPose);
});

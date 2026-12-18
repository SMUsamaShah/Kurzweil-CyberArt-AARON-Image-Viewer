import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {verifyScreenSeed} from './verify-screen-5678.mjs';
import {verifyLocalAaronTriplet} from './verify-local-aaron-triplet.mjs';
import {Allegro501Random} from '../../engine/src/allegro-random.js';
import {beginObservedPlan,selectPremiumSubject,samplePosePrefix} from '../../engine/src/aaron-plan.js';

const dir = 'research/introspection/evidence/';
const path = dir+'plan-choices.json';
const hash = data=>createHash('sha256').update(data).digest('hex');
const preview = r=>{
  const copy = r.clone();
  return [copy.nextInt(100),copy.nextInt(100),copy.nextInt(100)];
};
const scalar = x=>x.includes('d')?Number(x.replace('d','e')):Math.fround(Number(x));
function list(text) {
  const stack = [];
  let result;
  for (const token of text.match(/\(|\)|"[^"]*"|[^\s()]+/g)) {
    if (token==='(') stack.push([]);
    else {
      const item = token===')' ? stack.pop() : token.startsWith('"') ? JSON.parse(token) : scalar(token);
      if (stack.length) stack.at(-1).push(item);
      else result=item;
    }
  }
  assert.equal(stack.length,0);
  return result;
}

async function capture(seed,ids) {
  const kind = 'plan-choices-'+seed;
  if (seed!==456069) return verifyScreenSeed(seed,ids,kind,'plan-choices',{isolated:true});
  const roots=ids.map(id=>'research/extracted/local-oracle/external-runs/'+id);
  const v=await verifyLocalAaronTriplet(...roots);
  assert.equal(v.probeSourceHash,hash(readFileSync('research/introspection/'+kind+'.cl')));
  assert.equal(v.requiredReport,'aaron-plan-choices.txt');
  const ref=JSON.parse(readFileSync(dir+'whole-scene-456069.json'));
  for (const [i,{summary:s}] of v.runs.entries()) {
    assert.equal(s.runId,ids[i]);
    assert.equal(s.mode,'writer-full-seed-456069');
    assert.equal(s.isolatedDesktop,'screen-saver');
    assert.equal(s.smallImage,true);
    assert.equal(s.aa0Sha256,ref.checks.aa0);
    assert.equal(s.runnerSha256,'cce4fcdb0a85b75f808b3ce454379bd3c0ffb91dad313bf3a5266aeb73197965');
    assert.equal(hash(readFileSync(roots[i]+'/capture/aaron-writer-full.txt')),
      hash(readFileSync(roots[0]+'/capture/aaron-writer-full.txt')));
  }
  return {...v,lines:readFileSync(roots[1]+'/capture/'+v.requiredReport,'utf8').trimEnd().split(/\r?\n/)};
}

// The isolated call uses only a fresh random state advanced three words.
// Compare every choice and three following words, including cutoff cases.
function sweep(rows) {
  assert.equal(rows.length,4096);
  const totals = {};
  for (const [seed,row] of rows.entries()) {
    const rng = new Allegro501Random(seed);
    for (let i=0;i<3;i++) rng.nextInt(100);
    const [type,variant] = selectPremiumSubject(rng);
    assert.equal(row,'SUBJECT '+seed+' ("'+type+'" "'+variant+'") ('+preview(rng).join(' ')+')');
    const k=type+' '+variant;
    totals[k]=(totals[k]??0)+1;
  }
  return {totals,sha256:hash(rows.join('\n'))};
}

// Separate diagnostic using supplied bounds. Check each call and its
// following state independently of the prefix model. Untraced gaps are
// measured from previews and are not predictions.
function auditRandom(seed,inputs,outputs) {
  const rng = new Allegro501Random(seed);
  let calls=0, gaps=0;
  for (const [i,{name,args,state}] of inputs.entries()) {
    if (name!=='RAN') continue;
    let gap=0;
    while (preview(rng).join()!==state.join()) {
      assert(++gap<=32,'unaligned RAN '+(i+1));
      rng.nextUint32();
    }
    gaps+=gap;
    const [a,b] = args.slice(1,-1).split(' ');
    const value = [a,b].every(x=>/^-?\d+$/.test(x))
      ? rng.integer(Number(a),Number(b))
      : rng.ranFloat(scalar(a),scalar(b),{
        aPrecision:a.includes('d')?'double':'single',
        bPrecision:b.includes('d')?'double':'single',
      });
    assert.deepEqual([value],list(outputs[i].args));
    assert.deepEqual(preview(rng),outputs[i].state);
    calls++;
  }
  return {calls,gaps};
}

const evidence = {runs:[]};
for (const seed of [1234,5678,456069]) {
  const ids = ['before','observer','after'].map(role=>'plan-f9a217-'+seed+'-'+role);
  const {lines,probeSourceHash,reportHash} = await capture(seed,ids);
  assert.deepEqual(lines.splice(0,2),['BEGIN plan-choices','READY']);
  assert.equal(lines.pop(),'END plan-choices');
  const complete=lines.pop();
  const stack=[],inputs=[],outputs=[];
  let stop;
  for (const line of lines) {
    if (line.startsWith('DRAW ')) {assert(!stop);stop=line;continue;}
    if (/^(CONST|SUBJECT) /.test(line)) {assert.equal(seed,5678);continue;}
    const [,dir,id,depth,name,args,state]=line.match(/^(IN|OUT) (\d+) (\d+) (\S+) (.*) (\(\d+ \d+ \d+\))$/);
    if (dir==='IN') {
      assert(!stop);
      assert.equal(+id,inputs.length+1);
      assert.equal(+depth,stack.length);
      stack.push(+id);
      inputs.push({name,args,state:list(state)});
    } else {
      assert.equal(stack.pop(),+id);
      assert.equal(+depth,stack.length);
      assert.equal(name,inputs[id-1].name);
      outputs[id-1]={args,state:list(state)};
    }
  }
  assert(stop && !stack.length);
  assert.equal(complete,'COMPLETE '+inputs.length+' 0 T T');
  const draws=[],picks=[];
  const {subject,figure,random}=beginObservedPlan(seed,{
    onDraw:(...row)=>draws.push(row),onPick:(items,v)=>picks.push([items,v]),
  });
  const subjectIndex=inputs.findIndex(t=>t.name==='SELECT-SUBJECT');
  assert.equal(inputs[subjectIndex].args,'("PREMIUM")');
  assert.deepEqual(list(outputs[subjectIndex].args),[subject]);
  const build=inputs.findIndex(t=>t.name==='BUILD-FIGURE');
  assert(figure && build>0);

  assert.equal(inputs.filter(t=>t.name==='SELECT-SUBJECT').length,1);
  const actual=[],choices=[];
  for (let i=0;i<build;i++) {
    const {name,args}=inputs[i];
    if(name==='RAN') actual.push([...list(args),...list(outputs[i].args)]);
    if(name==='PICK' && !args.includes('PP-SPACE')) choices.push([list(args),list(outputs[i].args)[0]]);
  }
  assert.deepEqual(draws,actual);
  assert.deepEqual(picks,choices);
  const following=inputs[build].state;
  assert.equal(inputs[build].args,'("TL-POSE" 1)');
  assert.equal(inputs.find(t=>t.name==='GENERATE-PERSON').args,'("'+figure.person+'" 1)');
  assert.deepEqual(list(outputs[inputs.findIndex(t=>t.name==='PREFS')].args),[figure.preference]);
  assert.deepEqual(preview(random),following);
  const pose = samplePosePrefix(random);
  for (const [j,v] of pose.entries()) {
    assert.equal(inputs[build+j+1].name,'RAN');
    assert.deepEqual(list(outputs[build+j+1].args),[v]);
  }
  const afterPose = inputs[build+13].state;
  assert.deepEqual(preview(random),afterPose);
  if (seed===5678) evidence.sweep=sweep(lines.filter(l=>l.startsWith('SUBJECT ')));
  evidence.runs.push({seed,ids,probeSourceHash,reportHash,events:inputs.length,audit:auditRandom(seed,inputs,outputs),subject,
    draws:draws.length,picks:picks.length,following,pose,afterPose,choices,drawHash:hash(JSON.stringify(actual))});
  console.log(seed,subject,draws.length,picks.length,following);
}
if (process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(path)),evidence);
else writeFileSync(path,JSON.stringify(evidence,null,2)+'\n');

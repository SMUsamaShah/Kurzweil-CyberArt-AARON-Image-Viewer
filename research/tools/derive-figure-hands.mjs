import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {capture,dir,hash,list,preview,scalar} from './planning-capture.mjs';
import {beginObservedPlan} from '../../engine/src/aaron-plan.js';
import {sampleObservedFigure} from '../../engine/src/aaron-figure.js';
import {Allegro501Random} from '../../engine/src/allegro-random.js';
import {handSpecs} from '../../engine/src/aaron-hand.js';

const path = dir+'figure-hands.json';

function checkSpecs(rows) {
  const results = [];
  for (const shape of ['ACURL-HAND','BCURL-HAND','CCURL-HAND','CLENCH-HAND','FLAT-HAND','SPREAD-HAND']) {
    for (const side of ['LSIDE','RSIDE']) {
      for (const seed of [1234,5678,456069]) {
        const flat = shape==='FLAT-HAND';
        const [,base,final,value,words] = rows.shift().match(
          new RegExp('^SPEC '+shape+' '+side+' '+seed+' '+(flat?'0 (NIL)':'1 (\\([^)]+\\))')+' (\\([^)]+\\)) (\\S+) (\\([^)]+\\))$'));
        const random = new Allegro501Random(seed);
        const spec = handSpecs(shape,side,random);
        if (!flat) assert.deepEqual(Object.values(spec.base),list(base));
        assert.deepEqual(Object.values(spec.joints),list(final));
        assert.equal(spec.value,scalar(value));
        assert.deepEqual(preview(random),list(words));
        results.push([shape,side,seed,flat?null:list(base),list(final),scalar(value),list(words)]);
      }
    }
  }
  assert.equal(rows.length,0);
  return {count:results.length,sha256:hash(JSON.stringify(results))};
}

function check(seed, lines) {
  const {random} = beginObservedPlan(seed);
  const state = random.clone();
  assert.deepEqual(lines.splice(0,2),['BEGIN figure-hands','READY']);
  assert.equal(lines.pop(),'END figure-hands');
  const complete = lines.pop();
  const sweep = seed===456069 ? checkSpecs(lines.splice(-36)) : null;
  const stack = [], calls = [], draws = [], hands = [], picks = [];
  let arm;
  let expect;
  for (const line of lines) {
    if (expect) {
      assert(line.startsWith(expect+' ('));
      const values = list(line.slice(expect.length+1));
      assert.equal(values.length,20);
      if (expect==='BASE') arm.base = values;
      else hands.push({...arm,joints:values});
      expect = undefined;
      continue;
    }
    const [,dir,id,depth,name,args,words] = line.match(/^(IN|OUT) (\d+) (\d+) (\S+) (.*) (\(\d+ \d+ \d+\))$/);
    // The printer identifies these objects by type only.
    const values = args==='NIL'?[]:list(args.replace(/\bITRIPT\b/g,'"ITRIPT"'));
    if (dir==='IN') {
      assert.equal(+id,calls.length+1);
      assert.equal(+depth,stack.length);
      const parent = stack.at(-1);
      if (!parent) assert.equal(name,'BUILD-FIGURE');
      if (parent) parent.children.push(name);
      const call = {name,id,args:values,children:[]};
      calls.push(call);
      stack.push(call);
      switch (name) {
        case 'BUILD-FIGURE':
          assert.equal(+id,1);
          assert.deepEqual(values,['TL-POSE',1]);
          break;
        case 'ARM-PLACEMENT':
          assert.equal(parent.name,'BUILD-FIGURE');
          assert.deepEqual(values,[['LSIDE','RSIDE'][hands.length],1]);
          arm = {side:values[0]};
          break;
        case 'PLACE-ARM':
          assert.equal(parent.name,'ARM-PLACEMENT');
          arm.pose = values[1];
          assert.deepEqual(values,[arm.side,arm.pose,1]);
          break;
        case 'BUILD-HAND':
          assert.equal(parent.name,'PLACE-ARM');
          arm.shape = values[1];
          assert.deepEqual(values,[arm.side,arm.shape]);
          break;
        case 'HAND-SPECS':
          assert.equal(parent.name,'BUILD-HAND');
          assert.deepEqual(values,[arm.shape,arm.side]);
          break;
        case 'RAN-HAND':
          assert.equal(parent.name,'HAND-SPECS');
          assert.equal(args,'NIL');
          expect = 'BASE';
          break;
        case 'PICK':
          assert(['PLACE-ARM','BUILD-FIGURE'].includes(parent.name));
          break;
        case 'RAN':
          call.float = args.includes('.');
          break;
        default: assert.fail(line);
      }
    } else {
      const call = stack.pop();
      assert.equal(call.id,id);
      assert.equal(call.name,name);
      assert.equal(stack.length,+depth);
      if (name==='RAN') {
        assert.deepEqual(call.children,[]);
        const [a,b] = call.args;
        const v = call.float ? state.ranFloat(a,b,{aPrecision:'single',bPrecision:'single'}) : state.integer(a,b);
        assert.deepEqual(values,[v]);
        draws.push([a,b,v]);
      } else if (name==='PICK') {
        assert.deepEqual(call.children,['RAN']);
        assert.deepEqual(draws.at(-1).slice(0,2),[0,call.args.length-1]);
        assert.deepEqual(values,[call.args[draws.at(-1)[2]]]);
        picks.push([call.args,values[0]]);
      } else if (name==='RAN-HAND' || name==='HAND-SPECS') {
        assert.deepEqual(values,[draws.at(-1)[2]]);
        if (name==='RAN-HAND') {
          assert.deepEqual(call.children,Array(20).fill('RAN'));
          expect = 'JOINTS';
        }
      } else assert.equal(args,'(NIL)');
      const only = {'ARM-PLACEMENT':'PLACE-ARM','BUILD-HAND':'HAND-SPECS','HAND-SPECS':'RAN-HAND'};
      if (name==='BUILD-FIGURE' || name==='PLACE-ARM') {
        const child = name==='BUILD-FIGURE' ? 'ARM-PLACEMENT' : 'BUILD-HAND';
        assert.deepEqual(call.children.filter(x=>x!=='RAN' && x!=='PICK'),
          name==='BUILD-FIGURE' ? [child,child] : [child]);
      }
      if (only[name]) assert.deepEqual(call.children,[only[name]]);
    }
    assert.deepEqual(preview(state),list(words));
  }
  assert(!expect && !stack.length);
  assert.equal(complete,'COMPLETE '+calls.length+' 0 T T');
  assert.equal(hands.length,2);
  const predicted = [], choices = [];
  const {arms} = sampleObservedFigure(random,{
    onDraw:(...row)=>predicted.push(row),
    onPick:(...row)=>choices.push(row),
  });
  assert.deepEqual(predicted,draws);
  assert.deepEqual(choices,picks);
  assert.deepEqual(arms.map(({side,pose,shape,base,joints})=>({
    side,pose,shape,base:Object.values(base),joints:Object.values(joints),
  })),hands);
  assert.deepEqual(preview(random),preview(state));
  return {sweep,events:calls.length,draws:draws.length,drawHash:hash(JSON.stringify(draws)),picks,hands,following:preview(state)};
}

const evidence = [];
for (const seed of [1234,5678,456069]) {
  const ids = ['before','observer','after'].map(role=>{
    const batch = seed===1234 || (seed===5678 && role==='before') ? 'b27437' : '79c191';
    return 'pose-'+batch+'-'+seed+'-'+role;
  });
  const {lines,probeSourceHash,reportHash} = await capture(seed,ids,'figure-hands');
  const result = check(seed,lines);
  evidence.push({seed,ids,probeSourceHash,reportHash,...result});
  console.log(seed,result.draws,result.hands.map(h=>[h.pose,h.shape]),result.following);
}
if (process.argv.includes('--verify')) assert.deepEqual(JSON.parse(readFileSync(path)),evidence);
else writeFileSync(path,JSON.stringify(evidence,null,2)+'\n');

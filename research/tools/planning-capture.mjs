import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {verifyScreenSeed} from './verify-screen-5678.mjs';
import {verifyLocalAaronTriplet} from './verify-local-aaron-triplet.mjs';
const dir = 'research/introspection/evidence/';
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
      const item = token===')' ? stack.pop() : token.startsWith('"') ? JSON.parse(token) : token==='NIL'?null:scalar(token);
      if (stack.length) stack.at(-1).push(item);
      else result=item;
    }
  }
  assert.equal(stack.length,0);
  return result;
}

async function capture(seed,ids,report) {
  const kind = report+'-'+seed;
  if (seed!==456069) return verifyScreenSeed(seed,ids,kind,report,{isolated:true});
  const roots=ids.map(id=>'research/extracted/local-oracle/external-runs/'+id);
  const v=await verifyLocalAaronTriplet(...roots);
  assert.equal(v.probeSourceHash,hash(readFileSync('research/introspection/'+kind+'.cl')));
  assert.equal(v.requiredReport,'aaron-'+report+'.txt');
  assert.equal(v.endMarker,'END '+report);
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

export {capture,dir,hash,list,preview,scalar};

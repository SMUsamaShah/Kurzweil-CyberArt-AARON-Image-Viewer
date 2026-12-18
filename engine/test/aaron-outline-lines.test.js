import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {outlineLines} from '../src/aaron-outline-lines.js';
import {AaronStrokeWriter} from '../src/aaron-stroke-writer.js';

test('first portrait form produces 54 vectors from 56 vertices',()=>{
  const file = new URL('../../research/introspection/evidence/outline-lines-1234.json',import.meta.url);
  const {first} = JSON.parse(readFileSync(file));
  const lines = [...outlineLines(first.vertices)];
  assert.equal(lines.length,56);
  assert.equal(lines.filter(l=>l.plot).length,54);
  const writer = new AaronStrokeWriter({previous:[0,0]});
  for (const {from,to,plot} of lines) {
    if (plot) writer.vector(from.slice(0,2),to.slice(0,2),{redraw:true});
  }
  const bytes = writer.output.replaceAll('\n','\r\n');
  assert.equal(bytes.length,1026);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),first.sha256);
});

test('same-pixel samples keep the original source and visibility belongs to the target',()=>{
  const a = [1.1,2,1], b = [3,2,0];
  assert.deepEqual([...outlineLines([a,[1.2,2,0],b,a])],[
    {from:a,to:b,plot:false},{from:b,to:a,plot:true},
  ]);
  assert.throws(()=>[...outlineLines([[1,2]])],TypeError);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { paintObservedScene } from '../src/aaron-form-paint.js';
import { AaronStrokeWriter } from '../src/aaron-stroke-writer.js';
import { Allegro501Random } from '../src/allegro-random.js';

test('seed 5678 paints 77 consecutive forms without supplied strokes', () => {
  const source = new URL('../../research/introspection/evidence/whole-scene.json',import.meta.url);
  const {inputs,offset,checks} = JSON.parse(readFileSync(source));
  const unpack = data => inflateSync(Buffer.from(data,'base64'));
  const patch = unpack(inputs.patch);
  const maps = {width:768,height:1080,fillMap:unpack(inputs.fill),
    patchMap:new Uint16Array(patch.buffer,patch.byteOffset,patch.length/2)};
  const hash = data => createHash('sha256').update(data).digest('hex');
  const writer = new AaronStrokeWriter({mode:'small'});
  const random = new Allegro501Random(5678);
  for (let i=0;i<offset;i++) random.nextUint32();
  let rows = 0, strokes = 0;
  assert.equal(inputs.forms.length,77);
  const result = paintObservedScene({forms:inputs.forms,maps,writer,random,
    onRow(){ rows++; }, onStroke(){ strokes++; }});
  assert.deepEqual([rows,strokes,result.fills,result.previousIndex],[8909,3697,62,3]);
  assert.deepEqual(Array.from({length:3},()=>random.nextInt(100)),[11,13,5]);
  assert.equal(writer.output.replaceAll('\n','\r\n').length,365155);
  writer.end(maps.width,maps.height);
  assert.equal(hash(writer.output.replaceAll('\n','\r\n')),checks.suffix);
  assert.equal(hash(patch),checks.patch);
  assert.equal(hash(maps.fillMap),checks.fill);
});

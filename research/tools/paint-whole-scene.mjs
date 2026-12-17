// Repaint the measured 768 x 1080 scene from its portable input fixture.
// Only the original header, palette and outlines are read from the AA0.
import { openSync, closeSync, readSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { paintObservedScene } from '../../engine/src/aaron-form-paint.js';
import { AaronStrokeWriter } from '../../engine/src/aaron-stroke-writer.js';
import { Allegro501Random } from '../../engine/src/allegro-random.js';

const [original,output] = process.argv.slice(2);
if (!original || !output) throw Error('Expected original AA0 and a new output file');
const hash = data => createHash('sha256').update(data).digest('hex');
const portrait = process.argv.includes('--1234');
const fixture = new URL('../introspection/evidence/whole-scene'+(portrait?'-1234':'')+'.json',import.meta.url);
const {inputs,offset,checks} = JSON.parse(readFileSync(fixture));
const prefix = Buffer.alloc(portrait?18662:56389);
const fd = openSync(original,'r');
try {
  assert.equal(readSync(fd,prefix),prefix.length);
} finally {
  closeSync(fd);
}
assert.equal(hash(prefix),checks.prefix,'Expected the selected scene header, palette and outlines');
const unpack = data => inflateSync(Buffer.from(data,'base64'));
const patch = unpack(inputs.patch);
const maps = {width:768,height:1080,fillMap:unpack(inputs.fill),
  patchMap:new Uint16Array(patch.buffer,patch.byteOffset,patch.length/2)};
const writer = new AaronStrokeWriter({mode:'small'});
const random = new Allegro501Random(portrait?1234:5678);
for (let i=0;i<offset;i++) random.nextUint32();
paintObservedScene({forms:inputs.forms,maps,writer,random});
writer.end(maps.width,maps.height);
const result = Buffer.concat([prefix,Buffer.from(writer.output.replaceAll('\n','\r\n'))]);
assert.equal(hash(result),checks.aa0);
writeFileSync(output,result,{flag:'wx'});
console.log(output,result.length,hash(result));

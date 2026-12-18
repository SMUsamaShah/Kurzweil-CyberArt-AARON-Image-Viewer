import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {drawPreparedScene} from '../src/aaron-prepared-scene.js';

const [seed,output] = process.argv.slice(2);
if (!['1234','5678'].includes(seed) || !output)
  throw Error('Usage: node engine/bin/draw-prepared.js 1234|5678 output.aa0');
const file = new URL('../../research/introspection/evidence/prepared-'+seed+'.json',import.meta.url);
const {scene,checks} = JSON.parse(readFileSync(file));
const {aa0,vectors,paint} = drawPreparedScene(scene);
const hash = createHash('sha256').update(aa0).digest('hex');
if (hash!==checks.aa0) throw Error('Rebuild differs from reference');
writeFileSync(output,aa0,{flag:'wx'});
console.log({output,vectors,fills:paint.fills,bytes:aa0.length,hash});

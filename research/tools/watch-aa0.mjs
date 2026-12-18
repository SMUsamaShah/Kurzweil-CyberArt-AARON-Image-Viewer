// Read-only timing diagnostic. Start before an isolated run on this machine.
// Do not use an observed filename or size as permission to terminate AARON.
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';

const start = performance.now();
let first, previous, lastLog = -Infinity;
function size(name) {
  try { return statSync('C:/temp/'+name).size; }
  catch (e) { if (e.code==='ENOENT') return null; throw e; }
}
if (size('aa0')!==null) throw Error('Start before a fresh run with no staged aa0');
const timer = setInterval(()=>{
  const now = performance.now();
  const image = size('image'), aa0 = size('aa0');
  if (image!==null) first ??= now;
  if (first!==undefined && (aa0!==previous || now-lastLog>=5000 || image===null)) {
    const record = {msSinceImage:Math.round(now-first),image,aa0};
    if (aa0!==null) {
      try {
        const data = readFileSync('C:/temp/aa0');
        record.end = /\nend\s*$/.test(data.toString('ascii'));
        record.sha256 = createHash('sha256').update(data).digest('hex');
      } catch (e) { record.error = e.code; }
    }
    console.log(JSON.stringify(record));
    previous = aa0;
    lastLog = now;
  }
  if (first!==undefined && image===null) clearInterval(timer);
  if (now-start>660000) { clearInterval(timer); process.exitCode=1; }
},150);

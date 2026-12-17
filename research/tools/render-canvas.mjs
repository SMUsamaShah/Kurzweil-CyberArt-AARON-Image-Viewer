import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw Error('Expected an AA file and a new PNG filename');
const browser = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const viewer = readFileSync(new URL('../../script.js',import.meta.url),'utf8');
const source = readFileSync(input,'ascii');
if (!/^\d+ \d+ \d+\r?\n/.test(source) || !/\nend\s*$/.test(source))
  throw Error('Expected a complete AA file');
const work = mkdtempSync(join(tmpdir(),'aaron-canvas-'));
try {
  const page = join(work,'render.html');
  writeFileSync(page,`<!doctype html><canvas id="canvas"></canvas><script>
${viewer}
renderImage(atob("${Buffer.from(source).toString('base64')}"));
const canvas = document.getElementById('canvas');
document.body.textContent = canvas.toDataURL('image/png');
</script>`);
  const html = execFileSync(browser,[
    '--headless','--disable-gpu','--no-first-run','--disable-background-networking',
    '--user-data-dir='+join(work,'profile'),'--dump-dom',pathToFileURL(page).href,
  ],{encoding:'utf8',windowsHide:true,timeout:90000,maxBuffer:64000000});
  const data = html.match(/<body>data:image\/png;base64,([A-Za-z0-9+/=]+)<\/body>/);
  if (!data) throw Error('Canvas did not return a PNG');
  const png = Buffer.from(data[1],'base64');
  const [width,height] = source.split(/\s+/,2).map(Number);
  if (png.readUInt32BE(16)!==width || png.readUInt32BE(20)!==height) throw Error('Wrong dimensions');
  writeFileSync(output,png,{flag:'wx'});
  console.log(output,width,height,createHash('sha256').update(png).digest('hex'));
} finally {
  rmSync(work,{recursive:true,force:true,maxRetries:5,retryDelay:250});
}

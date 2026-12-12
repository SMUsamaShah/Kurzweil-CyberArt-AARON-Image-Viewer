import { walkOpenBpath } from '../../engine/src/aaron-screen-path.js';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { verifyScreen5678 } from './verify-screen-5678.mjs';

const isolated = process.argv[2] === '--verify-isolated';
const ids = isolated ? ['isolated-screen-cae8cff8', 'isolated-bpath-dd54f10d-5678-observer',
  'isolated-bpath-3f13972b-5678-after'] : ['before','observer','after'].map(role => 'bpath-71966373-5678-' + role);
const { lines, probeSourceHash, reportHash, endMarker } = await verifyScreen5678(ids, 'bpath', 'bpath', { isolated });
const evidence = 'research/introspection/evidence/';
const { groups, traces } = JSON.parse(readFileSync(evidence + 'band-path.json'));
const expected = groups.flatMap(g => g.paths);
const { units } = JSON.parse(readFileSync(evidence + 'screen-color-pick-intervals-20261212.json')).screen;
const prior = readFileSync('research/extracted/local-oracle/external-runs/' + traces[1].ids[1] + '/capture/aaron-band-path.txt');
assert.equal(createHash('sha256').update(prior).digest('hex'), traces[1].reportHash);
const priorDraws = prior.toString().split(/\r?\n/).filter(line => /^(IN|OUT) 3 RAN /.test(line));
assert.equal(lines.shift(), 'BEGIN bpath');
const names = [], refs = [];
while (lines[0] !== 'READY') {
  const line = lines.shift();
  if (line.startsWith('REF ')) refs.push(line);
  else {
    assert(line.startsWith('INSTALL '));
    names.push(line.slice(8));
  }
}
assert.equal(lines.shift(), 'READY');
assert.equal(lines.pop(), endMarker);
assert.equal(lines.pop(), 'COMPLETE 7 ' + (lines.length - 7 - names.length) + ' 0');
for (const name of names) assert.equal(lines.pop(), 'RESTORE ' + name);
const stack = [], calls = [];
for (const line of lines) {
  if (line.startsWith('POINTS ')) {
    assert.equal(stack.length, 1);
    const points = Array.from(line.matchAll(/\(:PT (-?\d+) (-?\d+)\)/g), m => [+m[1], +m[2]]);
    assert.equal(line, 'POINTS (' + points.map(p => '(:PT ' + p.join(' ') + ')').join(' ') + ')');
    stack[0].points = points;
    continue;
  }
  const [,phase,d,name,rng,args] = line.match(/^(IN|OUT) (\d+) (\S+) (\d+ \d+ \d+) (\(.*\))$/);
  assert(names.includes(name));
  if (name === 'RAN') assert.equal(line.replace(/^(IN|OUT) \d+ /, '$1 3 '), priorDraws.shift());
  if (phase === 'IN') {
    assert.equal(stack.length, +d);
    const call = { name, rng, args, children: [] };
    (stack.at(-1)?.children ?? calls).push(call);
    stack.push(call);
  } else {
    const call = stack.pop();
    assert.equal(call.name, name);
    assert.equal(stack.length, +d);
    Object.assign(call, { exit: rng, result: args });
  }
}
assert.equal(stack.length + priorDraws.length, 0);
assert.equal(calls.length, expected.length);
const summaries = calls.map((call, i) => {
  const { dir, points, paintedNext } = expected[i];
  assert.equal(call.name, 'BPATH');
  const start = call.args.match(/^\((\(:PT \d+ \d+\)) "(C?CW)"\)$/);
  assert.equal(start[2], dir);
  let current = start[1], rng = call.rng;
  const cells = [], fractions = [];
  const children = [...call.children];
  function take(name, args) {
    const c = children.shift();
    assert.equal(c.name, name);
    assert.equal(c.args, args);
    assert.equal(c.rng, rng);
    assert.equal(c.children.length, 0);
    if (name !== 'RAN') assert.equal(c.exit, rng);
    rng = c.exit;
    return c.result;
  }
  while (children.length) {
    fractions.push(Math.fround(Number(take('RAN', '(0.075 0.25)').slice(1, -1))));
    current = take('PATH-CELL', '(' + current + ' "' + dir + '")').slice(1, -1);
    cells.push(current);
    if (cells.length >= 4) assert.equal(take('SAME-CELL', '(' + current + ' ' + start[1] + ')'), '((:LEN 0))');
  }
  assert.equal(rng, call.exit);
  assert.equal(call.result, '((:LEN ' + points + '))');
  assert.equal(cells.length, points + 1);
  const discarded = cells.at(-1);
  if (paintedNext) assert.deepEqual(call.points, units[i + 1].points.map(p => [p.x, p.y]));
  let index = 0, visited = 0;
  const path = walkOpenBpath({ ranFloat: () => fractions[index++] }, 768, () => cells[visited++]);
  assert.equal(visited, cells.length);
  assert.deepEqual(path, call.points.map(p => '(:PT ' + p.join(' ') + ')'));
  assert.equal(index, fractions.length);
  return { start: start[1], dir, points, paintedNext, discarded,
    pathHash: createHash('sha256').update(JSON.stringify(call.points)).digest('hex') };
});
const data = JSON.stringify({ ids, probeSourceHash, reportHash, refs, summaries }, null, 2) + '\n';
const output = evidence + 'bpath.json';
if (isolated) {
  const original = JSON.parse(readFileSync(output));
  assert.deepEqual(JSON.parse(data), { ...original, ids });
} else if (process.argv[2] === '--verify') assert.equal(readFileSync(output, 'utf8'), data);
else writeFileSync(output, data, { flag: 'wx' });
console.log(summaries.map(s => s.points));

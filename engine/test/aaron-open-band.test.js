import { paintObservedForm, countAfterSkippedRegion } from '../src/aaron-form-paint.js';
import { screenFormCandidates } from '../src/aaron-screen-path.js';
import test from 'node:test';
import { findNewStart, scanNewStart } from '../src/aaron-start.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createAaronMaps } from '../src/aaron-maps.js';
import { Allegro501Random } from '../src/allegro-random.js';
import { AaronStrokeWriter } from '../src/aaron-stroke-writer.js';
import { paintObservedFill, bandPieces, orientBandPiece, planFillBands, traceBandOutline, bandRowPairs, firstBandRows, bandEdges, paintOpenBand, nearEndStart } from '../src/aaron-open-band.js';
import { nextPathCell } from '../src/aaron-path-cell.js';

const read = name => JSON.parse(readFileSync(new URL('../../research/introspection/evidence/' + name + '.json', import.meta.url)));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('an incoming map and frame produce eight strokes and an unpainted walk', () => {
  const { width, height, runs, inputs, expectedStarts, initialHash, finalHash, pathHashes } = read('paint-band');
  const maps = createAaronMaps(width, height);
  let index = 0;
  for (const [v, length] of runs) {
    maps.fillMap.fill(v, index, index + length);
    index += length;
  }
  assert.equal(index, width * height);
  assert.equal(hash(maps.fillMap), initialHash);
  const random = new Allegro501Random(5678);
  for (let i = 0; i < inputs.offset; i++) random.nextUint32();
  const writer = new AaronStrokeWriter({ mode: 'small' });
  let steps = 0;
  const { paths, strokes, starts } = paintOpenBand({ ...inputs, script:read('form-colors').script, maps, random, writer, onStep() { steps++; } });
  assert.equal(steps, 508);
  assert.deepEqual(starts, expectedStarts);
  assert.deepEqual(paths.map(p => hash(JSON.stringify(p.map(([x,y]) => [x,y])))), pathHashes);
  assert.equal(hash(maps.fillMap), finalHash);
  const { screen: { units } } = read('screen-color-pick-intervals-20261212');
  assert.equal(strokes.length, units.length);
  for (const [i, stroke] of strokes.entries()) {
    assert.deepEqual(stroke.points, units[i].points.map(({ x, y }) => [x, y]));
    assert.deepEqual(stroke.colorEvents, units[i].colorEvents);
    assert.equal(hash(stroke.output.replaceAll('\n','\r\n')), units[i].byteSha256);
  }
  assert.equal(writer.output.replaceAll('\n','\r\n').length, 2044);
  assert.deepEqual(Array.from({ length: 3 }, () => random.nextInt(100)), units.at(-1).rngAfter);
});

test('isolated value-one starts return NIL and ambiguous directions remain unsupported', () => {
  const maps = createAaronMaps(3,3);
  assert.throws(() => nextPathCell(maps, [1,1,0], 'CW'), /continuation/);
  maps.fillMap[4] = 1;
  assert.equal(nextPathCell(maps,[1,1,4],'CW'),null);
  maps.fillMap[7] = 1;
  assert.throws(() => nextPathCell(maps, [1,1,0], 'CW'), /neighborhood/);
  assert.throws(() => nextPathCell(maps, [1,1,0], 'wrong'), /direction/);
});

test('near END-START predictions match the distinct measured three-cell ray patterns', () => {
  const { cases } = read('end-start');
  for (const [key, expected] of Object.entries(cases)) {
    const rays = key.split('/');
    const readCell = (x, y) => Number(rays[x < 0 ? 0 : y < 0 ? 1 : x > 0 ? 2 : 3][Math.abs(x)+Math.abs(y)-1]);
    assert.deepEqual(nearEndStart(readCell, [0,0]), expected);
  }
  assert.throws(() => nearEndStart(() => 0, [0,0]), /unsupported/);
  assert.throws(() => nearEndStart(() => 1, [0,0]), /unsupported/);
});

test('seed 1234 closes on equal coordinates with differing Z and emits five empty paths', () => {
  const { incoming, initialHash, finalHash, inputs, fallback, steps, offset } = read('short-band');
  const maps = createAaronMaps(768,1080);
  let index = 0;
  for (const [value,n] of incoming) {
    maps.fillMap.fill(value,index,index+n);
    index += n;
  }
  assert.equal(index, maps.fillMap.length);
  assert.equal(hash(maps.fillMap), initialHash);
  const random = new Allegro501Random(1234);
  for (let i=0; i<offset; i++) random.nextUint32();
  const writer = new AaronStrokeWriter({ mode:'small' });
  const visited = [];
  const calls = [];
  const result = paintOpenBand({ ...inputs, maps, random, writer,
    onFallback(start) { calls.push(start); },
    onStep(from,dir,to) { visited.push(to); }
  });
  assert.deepEqual(calls,fallback);
  assert.deepEqual(visited,steps);
  assert.deepEqual(result.starts,[[98,306,4]]);
  assert.deepEqual(visited.at(-1),[98,306,3]);
  assert.deepEqual(result.paths,[steps.slice(0,-1).reverse()]);
  assert.deepEqual(result.strokes.map(s => s.points.length),[9,11,0,0,9,0,0,0]);
  const { screen:{units} } = read('screen-and-store-second-call-sstore-v3-20261212');
  for (const [i,stroke] of result.strokes.entries())
    assert.equal(hash(stroke.output.replaceAll('\n','\r\n')),units[i].byteSha256);
  assert.equal(hash(maps.fillMap),finalHash);
  assert.deepEqual(Array.from({length:3},()=>random.nextInt(100)),units.at(-1).rngAfter);
});

for (const name of ['new-start','new-start-top']) test(name + ' filters the recorded local neighborhoods in order and clears rejected cells', () => {
  const { samples, counts } = read(name);
  let accepted = 0, removed = 0;
  for (const { frame, local, visits, result } of samples) {
    const [lx,rx,ly,ty] = frame;
    const maps = createAaronMaps(rx-lx+1,ty-ly+1);
    const index = (x,y) => (x-lx)*maps.height + y-ly;
    for (const [x,y] of local) maps.fillMap[index(x,y)] = 1;
    const actual = [];
    const hit = findNewStart(maps,[0,rx-lx,0,ty-ly],(x,y,skip) => actual.push([x+lx,y+ly,skip]));
    assert.deepEqual(actual,visits);
    assert.deepEqual(hit && [hit[0]+lx,hit[1]+ly,hit[2]],result);
    for (const [x,y,skip] of visits) {
      assert.equal(maps.fillMap[index(x,y)],skip ? 0 : 1);
      if (skip) removed++;
      else accepted++;
    }
  }
  assert.deepEqual([accepted,removed],[counts.hits,counts.cleared]);
});

test('NEW-START rejects unsupported edge candidates and returns null on a blank frame', () => {
  const maps = createAaronMaps(4,4);
  assert.equal(findNewStart(maps,[0,3,0,3]),null);
  maps.fillMap[0] = 1;
  assert.throws(() => findNewStart(maps,[0,3,0,3]), /frame edge/);
  assert.equal(maps.fillMap[0],1);
});

test('SCAN-TOP tracks the last inspected candidate even on a failed search', () => {
  const maps = createAaronMaps(6,6);
  const search = top => scanNewStart(maps,[0,5,0,5],top);
  assert.deepEqual(search(4),{ start:null, top:4 });
  maps.fillMap[8] = 1;
  assert.deepEqual(search(4),{ start:null, top:2 });
  assert.equal(maps.fillMap[8],0);
  maps.fillMap[9] = 1;
  assert.throws(() => search(2), /above SCAN-TOP/);
  assert.equal(maps.fillMap[9],1);
});

test('screen palettes follow script and form indices and reject missing colours', () => {
  const { script, counts } = read('form-colors');
  assert.deepEqual(screenFormCandidates(script,1,0),[33,34,35]);
  assert.deepEqual(screenFormCandidates(script,2,0),[24,25,26]);
  let observed = 0;
  for (const [s,{cfList}] of script.entries()) {
    for (const [c,form] of cfList.entries()) {
      if (!form) assert.throws(() => screenFormCandidates(script,c,s), /COLORDEX/);
      else {
        observed++;
        const base = form.colorDex;
        assert.deepEqual(screenFormCandidates(script,c,s),[base,base+1,base+2]);
      }
    }
  }
  assert.equal(observed,counts.forms);
  assert.equal(observed,45);
});

test('clipping precedes diagonal corners and preserves level piece order', () => {
  const track = [[1,4],[2,3],[3,2],[4,1],[5,2],[6,2]];
  const pieces = bandPieces(track,3,2);
  assert.deepEqual(pieces,[[[6,2],[5,2]],[[3,2],[3,3],[2,3]]]);
  assert.deepEqual(pieces.map(orientBandPiece),[
    {direction:'CW',points:[[6,2],[5,2]]},
    {direction:'CW',points:[[3,2],[3,3],[2,3]]},
  ]);
  assert.deepEqual(orientBandPiece([[1,3],[1,2]]),{direction:'CCW',points:[[1,2],[1,3]]});
  assert.deepEqual(bandPieces(track,0,-4),[]);
  assert.throws(() => orientBandPiece([]),/empty edge/);
});

test('touching pieces retain both occurrences of a shared lower endpoint', () => {
  const outline = [[2,4],[2,3],[2,2],[2,3],[3,3],[3,4]];
  assert.deepEqual(bandPieces(outline,4,3),[[[3,4],[3,3],[2,3],[2,3],[2,4]]]);
});

test('outline rejects isolated starts and frame contacts', () => {
  const maps = createAaronMaps(6,6);
  const edges = () => bandEdges(maps,[0,5,0,5],1);
  for (const x of [1,3]) maps.fillMap[x*6+1] = 1;
  assert.throws(edges,/isolated outline/);
  maps.fillMap[2*6+1] = 1;
  for (const x of [2,3]) maps.fillMap.fill(1,x*6+2,x*6+6);
  assert.throws(edges,/touches frame/);
});

test('one diagonal step can extend two paths after clipping', () => {
  const outline = [[2,3],[2,2],[3,2],[4,3],[3,4]];
  assert.deepEqual(bandPieces(outline,4,3),[
    [[3,4],[3,3],[4,3]], [[3,4],[3,3],[2,3]],
  ]);
});

test('form bottom is inclusive and the last band can extend below it', () => {
  assert.deepEqual([...bandRowPairs([0,40,20,61],36,20)],[[36,28],[28,20],[20,12]]);
  assert.throws(() => [...bandRowPairs([0,4,1,3],2,1)], /band span/);
  assert.throws(() => firstBandRows(createAaronMaps(5,5),[0,4,0,4]), /no unfilled/);
});

for (const {seed,counts,rows,samples} of read('band-rows')) {
  test('band schedules and clipped edge paths for seed ' + seed, () => {
    let total = 0;
    for (const {frame,start,low,n,last} of rows) {
      const pairs = [...bandRowPairs(frame,start,low)];
      assert.equal(pairs.length,n);
      assert.equal(pairs.at(-1)[1],last);
      total += n;
    }
    assert.equal(total,counts.bands);
    for (const {id,spans,digest,outline,bands,points} of samples) {
      const {frame:[lx,rx,ly,ty],start,low} = rows[id-1];
      const maps = createAaronMaps(rx-lx+1,ty-ly+1);
      const frame = [0,rx-lx,0,ty-ly];
      assert.equal(spans.length,maps.height);
      for (const [i,row] of spans.entries()) {
        for (const [l,r] of row) for (let x=l; x<=r; x++) maps.fillMap[x*maps.height+i] = 1;
      }
      const [top,bottom] = firstBandRows(maps,frame);
      assert.equal(top,start-ly);
      const track = traceBandOutline(maps,frame);
      assert.equal(hash(JSON.stringify(track)),outline);
      const first = bandEdges(maps,frame,bottom);
      const plan = planFillBands(maps,frame,low-ly);
      const paths = [];
      for (const {edges} of plan) {
        paths.push(edges);
        if (paths.length === 1) maps.fillMap.fill(0);
        if (paths.length === bands) break;
      }
      assert.deepEqual(paths[0],first);
      assert.equal(paths.flat().reduce((n,e)=>n+e.points.length,0),points);
      assert.equal(hash(JSON.stringify(paths)),digest);
    }
  });
}

for (const seed of [1234,5678]) test('complete first fill without a stroke limit, seed ' + seed, () => {
  const wide = seed === 5678;
  const f = read(wide ? 'first-fill-wide' : 'first-fill');
  const incoming = wide ? read('paint-band').runs : read('short-band').incoming;
  const maps = createAaronMaps(768,1080);
  let index = 0;
  for (const [value,length] of incoming) {
    maps.fillMap.fill(value,index,index+length);
    index += length;
  }
  assert.equal(index,maps.fillMap.length);
  assert.equal(hash(maps.fillMap),f.initialHash);
  const writer = new AaronStrokeWriter({mode:'small'});
  const random = new Allegro501Random(seed);
  for (let i=0; i<f.offset; i++) random.nextUint32();
  const searches = [];
  const result = paintObservedFill({...f.options,maps,random,writer,
    onSearch:(name,point)=>searches.push([name,point])});
  assert.equal(result.bandCount,f.bands);
  assert.equal(result.finalBrushWidth,3);
  assert.equal(result.strokes.filter(s=>s.brushWidth === 3).length,wide ? 11 : 19);
  assert.equal(result.strokes.reduce((n,s)=>n+s.points.length,0),wide ? 2162 : 44);
  assert.equal(result.strokes.length,wide ? 70 : 19);
  assert.equal(result.previousIndex,f.previous);
  assert.deepEqual(result.strokes.map(s=>s.points.length),f.lengths);
  assert.equal(searches.length,f.search);
  if (!wide) assert.deepEqual(searches.filter(([,p])=>p),[
    ['NEW-START',[99,314,4]], ['END-START',[100,306,2]], ['NEW-START',[98,306,4]],
  ]);
  const bytes = writer.output.replaceAll('\n','\r\n');
  assert.equal(bytes.length,f.bytes);
  assert.equal(hash(bytes),f.outputHash);
  assert.equal(hash(maps.fillMap),f.finalHash);
  assert.deepEqual(Array.from({length:3},()=>random.nextInt(100)),f.exit);
  assert.throws(()=>paintObservedFill({...f.options,brushWidth:9}),/measured width/);
});

test('seed 5678 paints a complete form from one labelled patch', () => {
  const source = {...read('map-transition'),...read('form-return')};
  const references = [read('first-fill-wide'),read('second-fill-wide')];
  const maps = createAaronMaps(768,1080);
  for (const [i,n] of source.patch) maps.patchMap.fill(source.options.patchId,i,i+n);
  for (const [i,n] of source.background) maps.fillMap.fill(2,i,i+n);
  const writer = new AaronStrokeWriter({mode:'small'});
  const random = new Allegro501Random(5678);
  for (let i=0;i<source.offset;i++) random.nextUint32();
  const counts = [];
  let index = 0, previous, rows = 0;
  const {cformCount,...input} = source.options;
  const result = paintObservedForm({...input,maps,random,writer,
    onRow(y,count,r) {
      if (!rows) assert.equal(count,cformCount);
      assert.equal(y,742-rows++);
      if (r) counts.push(r.subpartCount);
    },
    onPrepared() {
      assert.equal(hash(maps.fillMap),references[index].initialHash);
      if (previous) assert.equal(previous.reduce((n,v,i)=>n+Number(v!==maps.fillMap[i]),0),9181);
    },
    onPainted(fill) {
      const ref = references[index++];
      assert.equal(hash(maps.fillMap),ref.finalHash);
      assert.deepEqual(fill.strokes.map(s=>s.points.length),ref.lengths);
      assert.equal(fill.previousIndex,ref.previous);
      previous = maps.fillMap.slice();
    },
  });
  assert.equal(index,2);
  assert.deepEqual(counts,[6818,0,5,0,7112,0,33,0,0,0,0]);
  assert.equal(rows,285);
  assert.equal(result.returnValue,null);
  assert.equal(result.cformCount,457);
  assert.equal(hash(maps.fillMap),source.fillHash);
  const remaining = new Uint16Array(maps.patchMap.length);
  for (const [i,n] of source.patch) remaining.fill(77+32768,i,i+n);
  for (const [i,n] of source.remainingPatch) remaining.fill(77,i,i+n);
  assert.deepEqual(maps.patchMap,remaining);
  assert.equal(maps.patchMap.filter(v=>v===77).length,495);
  const b = result.fills[1];
  assert.deepEqual(b.strokes[19].colorEvents,[{beforePoint:0,index:35}]);
  assert.equal(b.paths.length,32);
  assert.equal(b.bandCount,6);
  const bytes = writer.output.replaceAll('\n','\r\n');
  assert.equal(bytes.length,17439);
  assert.equal(hash(bytes),source.outputHash);
  assert.equal(hash(bytes.slice(6)),references[1].combinedHash);
  assert.deepEqual(Array.from({length:3},()=>random.nextInt(100)),references[1].exit);
});

test('skipped regions account for the next two form count reads in both row traces', () => {
  for (const capture of read('brush-fill-row-iris-20261012').captures) {
    let skipped = 0, nonzero = 0;
    for (const fill of capture.observations.fills) {
      const calls = fill.fillDecisionCalls;
      for (const [i,call] of calls.entries()) {
        if (call[0] !== 'SELECT-BRUSH' || call[6][0][0] !== 'nil') continue;
        const size = call[5][0].value;
        const prior = calls[i-1];
        assert.equal(prior[0],'MY-FILL');
        const count = Number(prior[6][0][2]);
        const reads = fill.cformCountCallRows.filter(row=>row[1]>call[4]).slice(0,2);
        assert.deepEqual(reads.map(row=>Number(row[3][0][2])),[count,countAfterSkippedRegion(count,size)]);
        skipped++;
        if (size) nonzero++;
      }
    }
    assert.deepEqual([skipped,nonzero],capture.mode.endsWith('1234') ? [93,27] : [249,86]);
  }
  assert.throws(()=>countAfterSkippedRegion(500,101),/skipped region/);
});

test('two successive BRUSH-FILL calls share maps, writer, colour and RNG', () => {
  const first = {...read('map-transition'),...read('form-return')};
  const second = read('form-two');
  const maps = createAaronMaps(768,1080);
  for (const form of [first,second]) {
    for (const [i,n] of form.patch) maps.patchMap.fill(form.options.patchId,i,i+n);
  }
  for (const [i,n] of first.background) maps.fillMap.fill(2,i,i+n);
  const random = new Allegro501Random(5678);
  for (let i=0;i<first.offset;i++) random.nextUint32();
  const writer = new AaronStrokeWriter({mode:'small'});
  const {cformCount,...options} = first.options;
  const a = paintObservedForm({...options,maps,random,writer});
  const counts = [];
  const b = paintObservedForm({...second.options,maps,random,writer,previousIndex:a.previousIndex,
    onRow(y,count,region) { if (region) counts.push(region.subpartCount); }});
  assert.deepEqual(counts,second.counts);
  assert.deepEqual(b.fills.map(fill=>fill.strokes.length),[135,41,54]);
  assert.deepEqual(b.fills.map(fill=>fill.strokes[0].brushWidth),[5,3,3]);
  assert.equal(b.cformCount,842);
  assert.equal(b.previousIndex,25);
  assert.equal(hash(maps.fillMap),second.fillHash);
  const bytes = writer.output.replaceAll('\n','\r\n');
  assert.equal(bytes.length,38513);
  assert.equal(hash(bytes),second.combinedHash);
  assert.deepEqual(second.exit.map(()=>random.nextInt(100)),second.exit);
});

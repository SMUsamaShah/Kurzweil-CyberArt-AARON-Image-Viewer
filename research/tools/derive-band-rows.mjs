import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { traceBandOutline, bandPieces, orientBandPiece, firstBandRows, bandRowPairs } from '../../engine/src/aaron-open-band.js';
import { verifyScreenSeed } from './verify-screen-5678.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const parse = text => JSON.parse('[' + text.replaceAll('(', '[').replaceAll(')', ']').replaceAll(' ', ',') + ']');

// Join the earlier source-bound BRUSH-FILL observations by form indices.
// Use the CFRAME reader's LY, never the last scan or last observed band.
function formBottoms(seed) {
  const dir = 'research/introspection/evidence/';
  const iris = JSON.parse(readFileSync(dir + 'brush-fill-row-iris-20261012.json'));
  const ref = JSON.parse(readFileSync(dir + 'screen-gap.json')).results.find(r => r.seed === seed);
  const {observed,observations,parity} = iris.captures.find(c => c.mode.endsWith('-'+seed));
  assert(parity.timeBracketed && parity.originalImageByteIdentical && parity.rawSceneReportByteIdentical);
  assert.equal(observed.capture.files.image.sha256,ref.artifactHashes.image);
  assert.equal(observed.tape.complete.main,'normal');
  assert.equal(observed.tape.complete.errors,0);
  assert.equal(observed.tape.complete.overflow,false);
  const raw = readFileSync(observed.path+'/capture/aaron-brush-fill-row-iris.txt');
  assert.equal(createHash('sha256').update(raw).digest('hex'),observed.tape.sha256);
  const frames = new Map();
  for (const [,id,y] of raw.toString().matchAll(/^RETURN id=(\d+) name="CFRAME" .*?:LY \(:INTEGER (-?\d+)\)/gm))
    frames.set(+id,+y);
  const lows = new Map();
  for (const fill of observations.fills) {
    const key = fill.args.map(v=>v.value).join();
    assert(!lows.has(key));
    const frameId = fill.scans[0][5];
    assert(fill.scans.every(scan => frames.get(scan[5]) === frames.get(frameId)));
    assert(frames.has(frameId));
    lows.set(key,frames.get(frameId));
  }
  return {lows,frameSource:observed.tape.sha256};
}

async function derive(seed, limit, ids, full = false) {
  const kind = full
    ? (seed === 5678 ? 'band-outline-wide' : 'band-outline')
    : (seed === 5678 ? 'band-rows' : 'band-rows-small');
  const { lines, probeSourceHash, reportHash, endMarker } =
    await verifyScreenSeed(seed, ids, kind, kind, { isolated:true });
  let cursor = 0, bands = 0, maps = 0, paths = 0, empty = 0;
  const {lows,frameSource} = formBottoms(seed);
  const rows = [], samples = [];
  const expect = line => assert.equal(lines[cursor++],line);
  expect('BEGIN ' + kind);
  while (lines[cursor].startsWith('REF ')) cursor++;
  expect('READY');
  while (lines[cursor].startsWith('ENTER ')) {
    const id = rows.length + 1;
    expect('ENTER ' + id);
    const [ordinal,[cdex,sdex,start],frame,brush] = parse(lines[cursor++].slice(5));
    assert.equal(ordinal,id);
    assert.equal(lines[cursor-1].split(' ')[0],'FILL');
    const [lx,rx,ly,ty] = frame;
    assert(lx >= 0 && rx < 768 && ly >= 0 && ty < 1080 && lx < rx && ly < ty);
    const outputs = [];
    let top = start, n = 0, outline, sample;
    const low = lows.get([cdex,sdex].join());
    for (const [expectedTop,bottom] of bandRowPairs(frame,start,low)) {
      assert.equal(top,expectedTop);
      expect('ROWS ' + (++bands) + ' (' + top + ' ' + bottom + ')');
      const first = n++ === 0;
      let data;
      if (full ? first : bands <= limit) {
        assert(lines[cursor].startsWith('MAP '));
        const [bounds,runs] = parse(lines[cursor++].slice(4));
        assert.deepEqual(bounds,frame);
        const width = rx-lx+1, height = ty-ly+1;
        const fillMap = new Uint8Array(width*height);
        let index = 0;
        for (const [v,count] of runs) {
          assert(Number.isInteger(v) && v >= 0 && v <= 15);
          assert(Number.isInteger(count) && count > 0 && index+count <= fillMap.length);
          for (let j=0; j<count; j++,index++) fillMap[index%width*height + Math.floor(index/width)] = v;
        }
        assert.equal(index,fillMap.length);
        maps++;
        data = {width,height,fillMap};
      }
      if (first && data) {
        const {width,height,fillMap} = data;
        const bounds = [0,width-1,0,height-1];
        assert.deepEqual(firstBandRows(data,bounds),[top-ly,bottom-ly]);
        outline = traceBandOutline(data,bounds);
        if (full) {
          assert(lines[cursor].startsWith('TRACK '));
          const [size,track] = parse(lines[cursor++].slice(6));
          assert.equal(size,outline.length);
          assert(track.every(point => point.length === 2));
          assert.deepEqual(track.map(([x,y])=>[x-lx,y-ly]),outline);
        }
        // Retain only unfilled runs from the incoming map, once per fill.
        const spans = [];
        for (let y=0; y<height; y++) {
          const row = [];
          for (let x=0; x<width; x++) if (fillMap[x*height+y] === 1) {
            if (row.at(-1)?.[1] === x-1) row.at(-1)[1] = x;
            else row.push([x,x]);
          }
          spans.push(row);
        }
        sample = {id,band:bands,spans,trackLength:outline.length,outline:hash(outline),bands:0,points:0};
        samples.push(sample);
      }
      const pieces = Number(/^PIECES (\d+)$/.exec(lines[cursor++])[1]);
      if (!pieces) empty++;
      expect('BAND ' + bands + ' T (' + cdex + ' ' + sdex + ')');
      if (full || data) {
        const raw = bandPieces(outline,top-ly,bottom-ly);
        assert.equal(raw.length,pieces);
        const edges = [];
        for (const part of raw) {
          if (full) {
            assert(lines[cursor].startsWith('RAW '));
            const [points] = parse(lines[cursor++].slice(4));
            assert(points.every(point => point.length === 2));
            assert.deepEqual(points.map(([x,y])=>[x-lx,y-ly]),part);
          }
          const [,direction,text] = /^EDGE (C?CW) (.+)$/.exec(lines[cursor++]);
          const [points] = parse(text);
          assert(points.every(pt => pt.length === 2 && pt.every(Number.isInteger)));
          const edge = {direction,points:points.map(([x,y]) => [x-lx,y-ly])};
          assert.deepEqual(orientBandPiece(part),edge);
          edges.push(edge);
          sample.points += points.length;
          paths++;
        }
        sample.bands++;
        outputs.push(edges);
      }
      expect('END-BAND ' + bands);
      top = bottom;
    }
    if (sample) sample.digest = hash(outputs);
    expect('END-FILL ' + id);
    rows.push({frame,start,low,brush,n,last:top});
  }
  expect('COMPLETE ' + rows.length + ' ' + bands + ' T');
  expect(endMarker);
  assert.equal(cursor,lines.length);
  assert.equal(maps,limit);
  const counts = {fills:rows.length,bands,empty,maps,paths};
  console.log(seed,counts,samples.length,'outlines',samples.reduce((n,s)=>n+s.points,0),'points');
  return {seed,ids,frameSource,probeSourceHash,reportHash,counts,rows,samples};
}

const triplet = name => ['before','observer','after'].map(role => name + '-' + role);
const results = [];
for (const [seed,limit,ids,outline] of [
  [5678,80,['rows-cf7ade09-5678-before','rows-a8125b0e-5678-observer','rows-a8125b0e-5678-after'],'outline-68afb32c-5678'],
  [1234,160,triplet('rows-725cd338-1234'),'outline-4fc08827-1234'],
]) {
  const {samples,rows,...prior} = await derive(seed,limit,ids);
  const full = await derive(seed,rows.length,triplet(outline),true);
  assert.deepEqual(full.rows,rows);
  for (const {id,spans,outline} of samples) {
    assert.deepEqual(full.samples[id-1].spans,spans);
    assert.equal(full.samples[id-1].outline,outline);
  }
  results.push({...full,prior});
}
const file = 'research/introspection/evidence/band-rows.json';
const text = JSON.stringify(results) + '\n';
if (process.argv.includes('--verify')) assert.equal(readFileSync(file,'utf8'),text);
else if (process.argv.includes('--write')) writeFileSync(file,text);

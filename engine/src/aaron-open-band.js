import { aaronMapIndex } from './aaron-maps.js';
import { applyObservedNaturalBrushStrokeValue0 } from './aaron-brush-stroke.js';
import { beginObservedBand, emitAaronScreenPath, sampleObservedScreenColors, screenCandidates, screenFormCandidates } from './aaron-screen-path.js';
import { findNewStart, findStrokeStart } from './aaron-start.js';
import { generateOpenBpath } from './aaron-path-cell.js';

// Width-five END-START candidate after painting. Search only the measured
// near-head cases. A distant or absent start may depend on later path points.
export function nearEndStart(read, [x,y]) {
  for (let radius = 1; radius <= 3; radius++) {
    const hits = [[0,-1,2],[-1,0,0],[1,0,4],[0,1,6]].flatMap(([dx,dy,z]) => {
      const u = x + dx * radius, v = y + dy * radius;
      return read(u,v) === 1 ? [[u,v,z]] : [];
    });
    if (!hits.length) continue;
    const pair = hits.map(p => p[2]).join(',');
    if (radius === 1 || (hits.length > 1 && !['2,0','2,4','0,6','4,6'].includes(pair))) break;
    return hits[0];
  }
  throw new RangeError('unsupported END-START search');
}

// Each measured PAINT-FILL reuses a fixed stride, even below the frame.
// The number of requests is separate from their coordinates.
export function nextBandRow([,,ly,ty], top) {
  if (![ly,ty,top].every(Number.isSafeInteger) || ty - ly < 3)
    throw new RangeError('invalid band span');
  return top - Math.round((ty - ly) / 5);
}

// The enclosing colour form supplies the stop row, even for subframes.
// A band starting exactly on the stop row is still processed.
export function* bandRowPairs(frame, start, formBottom) {
  if (![start,formBottom].every(Number.isSafeInteger) || formBottom < 0 ||
      start < formBottom || start > frame[3]) throw new RangeError('invalid form bounds');
  for (let top = start; top >= formBottom;) {
    const bottom = nextBandRow(frame,top);
    yield [top,bottom];
    top = bottom;
  }
}

// Initial band only. Locate the highest unfilled row before either stroke.
export function firstBandRows({ width, height, fillMap }, frame) {
  const [lx,rx,ly,ty] = frame;
  aaronMapIndex(width,height,lx,ly);
  aaronMapIndex(width,height,rx,ty);
  for (let y = ty; y >= ly; y--) {
    for (let x = lx; x <= rx; x++) {
      if (fillMap[x*height+y] === 1) return [y,nextBandRow(frame,y)];
    }
  }
  throw new RangeError('no unfilled band');
}

// Candidate for a single contiguous run per row. Both edges use the same
// incoming map. The join may include a corner outside the value-1 run.
export function bandEdges({ width, height, fillMap }, [lx,rx,ly,ty], bottom) {
  aaronMapIndex(width,height,lx,ly);
  aaronMapIndex(width,height,rx,ty);
  if (!Number.isInteger(bottom) || bottom < ly || bottom >= ty || lx >= rx)
    throw new RangeError('invalid band bounds');
  // A split immediately below the band can add a separate horizontal path.
  if (bottom > ly) {
    let seen = false, gap = false;
    for (let x = lx; x <= rx; x++) {
      if (fillMap[x*height+bottom-1] === 1) {
        if (gap) throw new RangeError('split band');
        seen = true;
      } else if (seen) gap = true;
    }
  }
  const rows = [];
  for (let y = bottom; y <= ty; y++) {
    let left, right;
    for (let x = lx; x <= rx; x++) {
      if (fillMap[x*height+y] !== 1) continue;
      if (right !== undefined && x !== right + 1) throw new RangeError('split band');
      left ??= x;
      right = x;
    }
    if (left === undefined) break;
    const last = rows.at(-1);
    if (left === lx || right === rx ||
        (last && (left > last.right || right < last.left || last.left === last.right)))
      throw new RangeError('unsupported band shape');
    rows.push({ left, right, y });
  }
  const top = rows.at(-1);
  if (rows.length < 2 || top.y === ty)
    throw new RangeError('unsupported band top');

  function extend(path, start, end, y) {
    const step = Math.sign(end - start);
    for (let x = start; x !== end; x += step) path.push([x,y]);
    path.push([end,y]);
  }
  const ccw = [], cw = [];
  for (const [i,{ left,right,y }] of rows.entries()) {
    const next = rows[i+1];
    if (left === right) break;
    // A one-cell tip is omitted. Stop on the preceding row.
    let end = left + 1;
    if (next) end = next.left === next.right
      ? Math.min(right,next.left + 1) : Math.min(right + 1,next.right);
    extend(ccw, ccw.at(-1)?.[0] ?? right, end, y);
    if (!next) break;
    const start = cw.at(-1)?.[0] ?? left;
    extend(cw, start, left, y);
    if (next.left > left+1) extend(cw, left+1, next.left-1, y);
  }
  return [{ direction:'CCW', points:ccw }, { direction:'CW', points:cw }];
}

// Stop at the requested screen boundary before building the next path.
export function paintOpenBand({ maps, random, writer, script, cdex, sdex, colorDex, previousIndex = -1,
  frame, edgeCore, followCore, count, onStep, followWidth = 5, onFallback }) {
  // A standalone band can also start from an already selected form's colour.
  const candidates = script === undefined ? screenCandidates(colorDex) : screenFormCandidates(script, cdex, sdex);
  const [lx, rx, ly, ty] = frame;
  const insideFrame = (x, y) => x >= lx && x <= rx && y >= ly && y <= ty;
  const [,bottom] = firstBandRows(maps,frame);
  const edges = bandEdges(maps,frame,bottom);
  const strokes = [], paths = [], starts = [];
  for (const edge of edges) {
    const { followers } = beginObservedBand(random);
    let points = edge.points, direction = edge.direction;
    for (let i = 0; i <= followers; i++) {
      const { colorEvents, previousIndex: next } =
        sampleObservedScreenColors(random, points.length, candidates, previousIndex);
      previousIndex = next;
      const offset = writer.output.length;
      applyObservedNaturalBrushStrokeValue0(maps, { core: i ? followCore : edgeCore }, points, {
        insideFrame, screenAndStore: path => emitAaronScreenPath(writer, path, { colorEvents }),
      });
      strokes.push({ points, colorEvents, output: writer.output.slice(offset) });
      if (strokes.length === count) return { strokes, paths, starts, previousIndex };
      direction = direction === 'CW' ? 'CCW' : 'CW';
      let start = findStrokeStart(maps, points, followWidth);
      if (!start) {
        start = findNewStart(maps, frame);
        onFallback?.(start);
      }
      if (!start) {
        points = [];
        continue;
      }
      starts.push(start);
      const path = generateOpenBpath(random, maps, start, direction, onStep);
      paths.push(path);
      points = path.map(([x,y]) => [x,y]);
    }
  }
  throw new RangeError('insufficient edge pieces for requested stroke count');
}

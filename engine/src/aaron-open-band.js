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

// Bounded reconstruction for the two observed narrowing caps. The caller
// supplies the bottom row. Read both paths before any brush mutates the map.
export function bandEdges({ width, height, fillMap }, [lx,rx,ly,ty], bottom) {
  aaronMapIndex(width,height,lx,ly);
  aaronMapIndex(width,height,rx,ty);
  if (!Number.isInteger(bottom) || bottom < ly || bottom >= ty || lx >= rx)
    throw new RangeError('invalid band bounds');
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
    if (left === lx || right === rx || left === right ||
        (last && (left < last.left || right > last.right || right < last.right - 1)))
      throw new RangeError('unsupported band shape');
    rows.push({ left, right, y });
  }
  const top = rows.at(-1);
  if (rows.length < 2 || top.y === ty || top.right - top.left > 2)
    throw new RangeError('unsupported band top');

  const ccw = [], cw = [];
  for (const [i,{ left,right,y }] of rows.entries()) {
    const next = rows[i+1];
    // The right side steps inward before rising. The left side rises
    // first, so the corner can be outside the current row's fill.
    for (let x = right; x >= (next?.right ?? left+1); x--) ccw.push([x,y]);
    if (!next) break;
    const start = cw.at(-1)?.[0] ?? left;
    const end = Math.max(left,next.left-1);
    for (let x = start; x <= end; x++) cw.push([x,y]);
  }
  return [{ direction:'CCW', points:ccw }, { direction:'CW', points:cw }];
}


// Stop at the requested screen boundary before building the next path.
export function paintOpenBand({ maps, random, writer, script, cdex, sdex, colorDex, previousIndex = -1,
  bottom, frame, edgeCore, followCore, count, onStep, followWidth = 5, onFallback }) {
  // A standalone band can also start from an already selected form's colour.
  const candidates = script === undefined ? screenCandidates(colorDex) : screenFormCandidates(script, cdex, sdex);
  const [lx, rx, ly, ty] = frame;
  const insideFrame = (x, y) => x >= lx && x <= rx && y >= ly && y <= ty;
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

import { getAaronBrushProfile } from './aaron-brushes.js';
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
// The enclosing form determines how often to apply it.
export function nextBandRow([,,ly,ty], top) {
  if (![ly,ty,top].every(Number.isSafeInteger) || ty - ly < 3)
    throw new RangeError('invalid band span');
  return top - Math.round((ty - ly) / 5);
}

// The enclosing colour form supplies the stop row, even for subframes.
// A band starting exactly on the stop row is still processed.
export function* bandRowPairs(frame, start, formBottom) {
  if (![start,formBottom].every(Number.isSafeInteger) ||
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

const offsets = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];

// Follow the original, unpainted map once. Subsequent bands reuse this walk.
export function traceBandOutline(maps, frame) {
  const [top] = firstBandRows(maps,frame);
  return walkOutline(maps,frame,top);
}

function walkOutline(maps,frame,top) {
  const { height, fillMap } = maps;
  const [lx,rx,ly,ty] = frame;
  let left = lx;
  while (left <= rx && fillMap[left*height+top] !== 1) left++;
  let x = left, y = top, slot = 4;
  const points = [];
  const limit = 8 * (rx-lx+1) * (ty-ly+1);
  do {
    if (x <= lx || x >= rx || y <= ly || y >= ty)
      throw new RangeError('outline touches frame');
    if (points.length >= limit) throw new RangeError('unclosed outline');
    let i = 0;
    for (; i < 8; i++) {
      const d = (slot + i) % 8;
      const [dx,dy] = offsets[d];
      if (fillMap[(x+dx)*height+y+dy] !== 1) continue;
      x += dx;
      y += dy;
      slot = (d + 6) % 8;
      break;
    }
    if (i === 8) throw new RangeError('isolated outline start');
    if (x !== left || y !== top) points.push([x,y]);
  } while (x !== left || y !== top);
  return points;
}

// Candidate EDGE-PIECES. Inclusive clipping comes before diagonal
// expansion. More than one piece can accept the same next point.
export function bandPieces(outline, top, bottom) {
  if (![top,bottom].every(Number.isInteger) || bottom > top)
    throw new RangeError('invalid clipping rows');
  const pieces = [];
  for (const [x,y] of outline) {
    if (y < bottom || y > top) continue;
    let added = false;
    for (const piece of pieces) {
      const [u,v] = piece.at(-1);
      if (Math.abs(x-u) > 1 || Math.abs(y-v) > 1) continue;
      if (x !== u && y !== v) piece.push([x,v]);
      piece.push([x,y]);
      added = true;
    }
    if (!added) pieces.push([[x,y]]);
  }
  return pieces.reverse().map(piece => piece.reverse());
}

export function orientBandPiece(points) {
  if (!points.length) throw new RangeError('empty edge piece');
  return points[0][1] > points.at(-1)[1]
    ? { direction:'CCW', points:points.slice().reverse() }
    : { direction:'CW', points };
}

// Capture the boundary before the first stroke. Later requests must not
// rescan the map after paint has removed cells from the original shape.
export function* planFillBands(maps, frame, formBottom) {
  const [start] = firstBandRows(maps,frame);
  const outline = walkOutline(maps,frame,start);
  for (const [top,bottom] of bandRowPairs(frame,start,formBottom)) {
    const edges = bandPieces(outline,top,bottom).map(orientBandPiece);
    yield {top,bottom,edges};
  }
}

export function bandEdges(maps, frame, bottom) {
  return bandPieces(traceBandOutline(maps,frame),frame[3],bottom).map(orientBandPiece);
}

// Prefix comparisons stop immediately after a screen call.
export function paintOpenBand(options) {
  return paintBands(options, false);
}

// Complete only the observed width-three, five and thirteen cases with no residual back-fill.
export function paintObservedFill(options) {
  if (![3,5,13].includes(options.brushWidth) || !Number.isInteger(options.formBottom))
    throw new RangeError('expected width three, five or thirteen and an enclosing form bottom');
  const edgeCore = getAaronBrushProfile(options.brushWidth === 13 ? 2 : 1).core;
  const followCore = getAaronBrushProfile({3:1,5:2,13:4}[options.brushWidth]).core;
  return paintBands({...options,followWidth:options.brushWidth,edgeCore,followCore},true);
}

function paintBands({ maps, random, writer, script, cdex, sdex, colorDex, previousIndex = -1,
  frame, edgeCore, followCore, count, onStep, followWidth = 5, onFallback, formBottom, onSearch, onStroke }, complete) {
  // A standalone band can also start from an already selected form's colour.
  const candidates = script === undefined ? screenCandidates(colorDex) : screenFormCandidates(script, cdex, sdex);
  const [lx, rx, ly, ty] = frame;
  const insideFrame = (x, y) => x >= lx && x <= rx && y >= ly && y <= ty;
  const strokes = [], paths = [], starts = [];
  function fallback() {
    const result = findNewStart(maps,frame);
    onSearch?.('NEW-START',result);
    return result;
  }
  function search(points,width = followWidth) {
    const result = findStrokeStart(maps,points,width);
    onSearch?.('END-START',result);
    if (result) return result;
    const next = fallback();
    onFallback?.(next);
    return next;
  }
  const bands = planFillBands(maps,frame,complete ? formBottom : ly);
  if (complete && !fallback()) throw new RangeError('missing initial fill start');
  let bandCount = 0;
  for (const {edges} of bands) {
    bandCount++;
    for (const edge of edges) {
      const { followers } = beginObservedBand(random);
      let points = edge.points, direction = edge.direction;
      const edgeWidth = followWidth === 13 ? 5 : 3;
      if (complete) search(points,edgeWidth);
      for (let i = 0; i <= followers; i++) {
        onStroke?.(points,i ? followWidth : edgeWidth,previousIndex);
        const { colorEvents, previousIndex: next } =
          sampleObservedScreenColors(random, points.length, candidates, previousIndex);
        previousIndex = next;
        const offset = writer.output.length;
        applyObservedNaturalBrushStrokeValue0(maps, { core: i ? followCore : edgeCore }, points, {
          insideFrame, screenAndStore: path => emitAaronScreenPath(writer, path, { colorEvents }),
        });
        strokes.push({ points, brushWidth:i ? followWidth : edgeWidth, colorEvents, output: writer.output.slice(offset) });
        if (!complete && strokes.length === count) return { strokes, paths, starts, previousIndex };
        direction = direction === 'CW' ? 'CCW' : 'CW';
        const start = search(points);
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
    if (!complete) break;
  }
  if (complete) {
    // Both terminal BACK-FILL passes searched once and found no remaining start.
    for (let i = 0; i < 2; i++) {
      if (fallback()) throw new RangeError('nonempty BACK-FILL is not measured');
    }
    return { strokes, paths, starts, previousIndex, bandCount, finalBrushWidth:3 };
  }
  throw new RangeError('insufficient edge pieces for requested stroke count');
}

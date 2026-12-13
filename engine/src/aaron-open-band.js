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

// Inputs include the incoming map, oriented edges, brush cores and frame.
// Stop at the requested screen boundary before building the next path.
export function paintOpenBand({ maps, random, writer, script, cdex, sdex, colorDex, previousIndex = -1,
  edges, frame, edgeCore, followCore, count, onStep, followWidth = 5, onFallback }) {
  // A standalone band can also start from an already selected form's colour.
  const candidates = script === undefined ? screenCandidates(colorDex) : screenFormCandidates(script, cdex, sdex);
  const [lx, rx, ly, ty] = frame;
  const insideFrame = (x, y) => x >= lx && x <= rx && y >= ly && y <= ty;
  const strokes = [], paths = [], starts = [];
  for (const edge of edges) {
    if (!['CW', 'CCW'].includes(edge.direction)) throw new RangeError('invalid edge direction');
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

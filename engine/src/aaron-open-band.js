import { applyObservedNaturalBrushStrokeValue0 } from './aaron-brush-stroke.js';
import { beginObservedBand, emitAaronScreenPath, sampleObservedScreenColors } from './aaron-screen-path.js';
import { generateOpenBpath } from './aaron-path-cell.js';

// Bounded to open, nonempty walks. The caller supplies the incoming map,
// ordered edge pieces, brush cores, frame and END-START results. Stop at
// the requested screen boundary without drawing the next path in advance.
export function paintOpenBand({ maps, random, writer, candidates, previousIndex,
  edges, starts, frame, edgeCore, followCore, count, onStep }) {
  const [lx, rx, ly, ty] = frame;
  const insideFrame = (x, y) => x >= lx && x <= rx && y >= ly && y <= ty;
  const strokes = [], paths = [];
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
      if (strokes.length === count) return { strokes, paths, previousIndex };
      direction = direction === 'CW' ? 'CCW' : 'CW';
      const path = generateOpenBpath(random, maps, starts[paths.length], direction, onStep);
      paths.push(path);
      points = path.map(([x,y]) => [x,y]);
    }
  }
  throw new RangeError('insufficient edge pieces for requested stroke count');
}

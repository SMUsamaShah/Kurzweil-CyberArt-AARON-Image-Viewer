import { aaronMapIndex } from './aaron-maps.js';

// Candidate SCAN-FOR-START order from natural calls. A successful ray
// can win even when a later ray has a nearer hit.
const rays = [[0,-1,2],[-1,0,0],[1,0,4],[0,1,6]];
export function scanForStart(read, [x,y], width) {
  if (![3,5,7,13,17,19].includes(width)) throw new RangeError('unmeasured scan width');
  if (read(x,y) === 1) return [x,y,2];
  for (const [dx,dy,z] of rays) {
    for (let distance = 1; distance <= width - 2; distance++) {
      const u = x + dx * distance, v = y + dy * distance;
      if (read(u,v) === 1) return [u,v,z];
    }
  }
  return null;
}

// Stop before a lone trailing point. Each unsuccessful attempt skips
// the next two points. The scan callback also supports trace validation.
export function searchStrokeEnd(path, scan) {
  for (let i = 0; i + 1 < path.length; i += 3) {
    const start = scan(path[i]);
    if (start) return start;
  }
  return null;
}

export function findStrokeStart(maps, path, width) {
  const read = (x,y) => x < 0 || y < 0 || x >= maps.width || y >= maps.height ? 0 : maps.fillMap[aaronMapIndex(maps.width, maps.height, x, y)];
  return searchStrokeEnd(path, point => scanForStart(read, point, width));
}
/**
 * Candidate NEW-START. The observed top follows the last inspected 1,
 * even if it was cleared. No captured frame had a 1 above SCAN-TOP.
 * Preserve the full-frame search until the upper bound is distinguishable.
 */
export function findNewStart(maps, frame, visit) {
  return scanNewStart(maps, frame, frame[3], visit).start;
}

export function scanNewStart({ width, height, fillMap }, [lx,rx,ly,ty], top, visit, resume = false) {
  if (!Number.isSafeInteger(top) || top < ly || top > ty)
    throw new RangeError('invalid SCAN-TOP');
  if (![lx,rx,ly,ty].every(Number.isSafeInteger) || lx > rx || ly > ty)
    throw new RangeError('invalid NEW-START frame');
  aaronMapIndex(width,height,lx,ly);
  aaronMapIndex(width,height,rx,ty);
  for (let y = resume ? top : ty; y >= ly; y--) {
    for (let x = lx; x <= rx; x++) {
      const index = x * height + y;
      if (fillMap[index] !== 1) continue;
      if (x === lx || x === rx || y === ly || y === ty)
        throw new RangeError('unmeasured NEW-START frame edge');
      if (y > top) throw new RangeError('unmeasured candidate above SCAN-TOP');
      top = y;
      let neighbors = 0;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if ((dx || dy) && fillMap[index + dx * height + dy] === 1) neighbors++;
        }
      }
      const isolated = neighbors < 2;
      visit?.(x,y,isolated);
      if (!isolated) return { start: [x,y,4], top };
      // Later tests see the removal, including on the same column.
      fillMap[index] = 0;
    }
  }
  return { start: null, top };
}

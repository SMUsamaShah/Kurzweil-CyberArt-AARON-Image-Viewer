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
  const read = (x,y) => maps.fillMap[aaronMapIndex(maps.width, maps.height, x, y)];
  return searchStrokeEnd(path, point => scanForStart(read, point, width));
}

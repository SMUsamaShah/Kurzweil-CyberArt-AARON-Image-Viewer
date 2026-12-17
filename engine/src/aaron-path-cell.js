import { aaronMapIndex } from './aaron-maps.js';
import { walkOpenBpath } from './aaron-screen-path.js';

const ring = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];

// Observed interior points only. The starting slot was always blocked.
// The search tries the preceding slot last. The short walk can pass it.
export function nextPathCell({ width, height, fillMap }, [x, y, z], direction) {
  if (!Number.isInteger(z) || z < 0 || z > 7 || !['CW', 'CCW'].includes(direction))
    throw new RangeError('invalid PATH-CELL direction');
  const turn = direction === 'CW' ? -1 : 1;
  const read = i => fillMap[aaronMapIndex(width, height, x + ring[i][0], y + ring[i][1])];
  for (let k = 0; k < 8; k++) {
    const i = (z + turn * k + 8) % 8;
    const value = read(i);
    if (value === 0 || value === 3) continue;
    if (value !== 1 || k < 1) throw new RangeError('unmeasured PATH-CELL neighborhood');
    return [x + ring[i][0], y + ring[i][1], (i - 2 * turn + 8) % 8];
  }
  // Seed 5678, form 2: a value-one start with no continuation returned NIL.
  if (fillMap[aaronMapIndex(width,height,x,y)] === 1) return null;
  throw new RangeError('no observed PATH-CELL continuation');
}

export function generateOpenBpath(random, maps, start, direction, onStep) {
  let pos = start;
  return walkOpenBpath(random, maps.width, () => {
    const before = pos;
    pos = nextPathCell(maps, pos, direction);
    onStep?.(before, direction, pos);
    return pos;
  }, start);
}

export function generateBackPath(random, maps, start, direction) {
  const single = { aPrecision:'single', bPrecision:'single' };
  const length = Math.round(Math.fround(maps.width * random.ranFloat(0.1,0.2,single)));
  const path = [];
  let cell = start;
  for (let n=0; n<=length*1.25+2; n++) {
    const limit = Math.round(Math.fround(length * random.ranFloat(0.75,1.25,single)));
    cell = nextPathCell(maps,cell,direction);
    if (!cell || n > limit || (n >= 3 && cell[0] === start[0] && cell[1] === start[1]))
      return path.reverse();
    path.push([cell[0],cell[1]]);
  }
  throw new RangeError('unexpected back-fill length');
}

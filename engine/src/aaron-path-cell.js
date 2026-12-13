import { aaronMapIndex } from './aaron-maps.js';
import { walkOpenBpath } from './aaron-screen-path.js';

const ring = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];

// Observed interior points only. The starting slot and its preceding
// neighbor were both blocked throughout the sample. Their exact search
// priority is unresolved. Reject ambiguous and stranded cases.
export function nextPathCell({ width, height, fillMap }, [x, y, z], direction) {
  if (!Number.isInteger(z) || z < 0 || z > 7 || !['CW', 'CCW'].includes(direction))
    throw new RangeError('invalid PATH-CELL direction');
  const turn = direction === 'CW' ? -1 : 1;
  const read = i => fillMap[aaronMapIndex(width, height, x + ring[i][0], y + ring[i][1])];
  for (let k = -1; k < 7; k++) {
    const i = (z + turn * k + 8) % 8;
    const value = read(i);
    if (value === 0 || value === 3) continue;
    if (value !== 1 || k < 1) throw new RangeError('unmeasured PATH-CELL neighborhood');
    return [x + ring[i][0], y + ring[i][1], (i - 2 * turn + 8) % 8];
  }
  throw new RangeError('no observed PATH-CELL continuation');
}

export function generateOpenBpath(random, maps, start, direction, onStep) {
  let pos = start, steps = 0;
  return walkOpenBpath(random, maps.width, () => {
    const before = pos;
    pos = nextPathCell(maps, pos, direction);
    onStep?.(before, direction, pos);
    if (++steps >= 4 && pos[0] === start[0] && pos[1] === start[1])
      throw new RangeError('unmeasured SAME-CELL closure');
    return pos;
  });
}

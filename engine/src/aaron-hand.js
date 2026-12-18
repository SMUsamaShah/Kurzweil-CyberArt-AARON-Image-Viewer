// The zero-argument RAN-HAND helper recovered from the shipped AARON image.
// HAND-SPECS sets these bindings before calling RAN-HAND.

export const RAN_HAND_JOINTS = Object.freeze([
  'TJ3X', 'TJ2X', 'TJ1Z', 'TJ1Y',
  'FJ3X', 'FJ2X', 'FJ1X', 'FJ1Z',
  'IJ3X', 'IJ2X', 'IJ1X', 'IJ1Z',
  'MJ3X', 'MJ2X', 'MJ1X', 'MJ1Z',
  'PJ3X', 'PJ2X', 'PJ1X', 'PJ1Z',
]);

/**
 * Apply the measured RAN-HAND joint perturbation in place.
 *
 * Four post-INIT-RANDOM calls in the original engine each consumed one
 * single-float RAN(-0.1, 0.1) value per joint, in RAN_HAND_JOINTS order. Each
 * value was added as a single-float and the return matched the final delta at zero PJ1Z.
 */
export function ranHand(joints, random) {
  if (joints === null || typeof joints !== 'object') {
    throw new TypeError('RAN-HAND joints must be an object');
  }
  if (!random || typeof random.ranFloat !== 'function') {
    throw new TypeError('RAN-HAND requires a ranFloat random source');
  }

  let lastDelta;
  for (const name of RAN_HAND_JOINTS) {
    const current = joints[name];
    if (!Number.isFinite(current)) {
      throw new TypeError(`RAN-HAND joint ${name} must be finite`);
    }
    const delta = Math.fround(random.ranFloat(-0.1, 0.1, {
      aPrecision: 'single',
      bPrecision: 'single',
    }));
    if (!Number.isFinite(delta)) {
      throw new TypeError('RAN-HAND random delta must be finite');
    }
    joints[name] = Math.fround(Math.fround(current) + delta);
    lastDelta = delta;
  }
  return lastDelta;
}

// HAND-SPECS sampled on each side with three fresh random states.
const leftBases = {
  'ACURL-HAND': [0.6,0.4,0.7,-0.75, 0.2,0.8,0.5,0, 0.2,0.8,0.5,0, 0.2,0.8,0.5,0, 0.2,0.8,0.5,0],
  'CLENCH-HAND': [1.4,1.6,0.5,-1.2, 0.7,1.6,1.3,0, 0.7,1.6,1.3,0, 0.7,1.6,1.3,0, 0.7,1.6,1.3,0],
  'FLAT-HAND': Array(20).fill(0),
  'SPREAD-HAND': [0.3,0.5,1.1,0, 0,0,0,0.4, 0,0,0,-0.2, 0,0,0,0, 0,0,0,-0.4],
  'BCURL-HAND': [0.3,0.2,0.3,-0.35, 0.2,0.8,0.5,0, 0.2,0.8,0.7,0, 0.2,0.8,0.6,0, 0.2,0.8,0.8,0],
  'CCURL-HAND': [0.3,0.2,0.2,-0.25, 0.2,0.7,0.5,0, 0.26,0.9,0.9,0, 0.23,0.8,0.7,0, 0.29,1,1.1,0],
};

export function handBase(shape, side) {
  if (!Object.hasOwn(leftBases, shape) || !['LSIDE','RSIDE'].includes(side))
    throw new RangeError('Unmeasured HAND-SPECS ' + shape + ' ' + side);
  return Object.fromEntries(RAN_HAND_JOINTS.map((name,i) => {
    const v = leftBases[shape][i];
    const mirror = side === 'RSIDE' && v !== 0 && (name === 'TJ1Y' || name.endsWith('1Z'));
    return [name, Math.fround(mirror ? -v : v)];
  }));
}

export function handSpecs(shape, side, random) {
  const base = handBase(shape, side);
  const joints = {...base};
  if (shape !== 'FLAT-HAND') ranHand(joints, random);
  return {side, shape, base, joints, value: joints.PJ1Z};
}

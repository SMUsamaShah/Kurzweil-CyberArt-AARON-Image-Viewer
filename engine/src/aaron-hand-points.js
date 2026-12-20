import { LEFT_HAND_POINTS, LEFT_HAND_PALM_ANGLE } from './aaron-left-hand.js';

// Articulated hand point construction observed at BUILD-HAND.
// Input points are the original local offsets and palm anchors.
const single = Math.fround;

export function rotateX([x, y, z], angle) {
  const c = single(Math.cos(angle)), s = single(Math.sin(angle));
  return [x, single(single(y * c) - single(z * s)), single(single(y * s) + single(z * c))];
}

export function rotateY([x, y, z], angle) {
  if (x === 0 && z === 0) return [x, y, z];
  const c = single(Math.cos(angle)), s = single(Math.sin(angle));
  return [single(single(x * c) + single(z * s)), y, single(single(-x * s) + single(z * c))];
}

export function rotateZ([x, y, z], angle) {
  const c = single(Math.cos(angle)), s = single(Math.sin(angle));
  return [single(single(x * c) - single(y * s)), single(single(x * s) + single(y * c)), z];
}

function add(a, b) {
  return a.map((v, i) => single(v + b[i]));
}

/**
 * Construct the articulated hand in its local frame. Point coordinates
 * are triples. J1-P and the three palm points are anchors. The other points
 * initially hold offsets in their joint frames. Distal offsets are rotated
 * and added before the next proximal rotation, preserving single-float rounding.
 * The final Y rotation is supplied by the caller.
 */
export function aaronHandPoints(points, joints, side, { palmAngle } = {}) {
  const prefix = side === 'LSIDE' ? 'L' : side === 'RSIDE' ? 'R' : null;
  if (!prefix || !Number.isFinite(palmAngle)) {
    throw new RangeError('Hand points require a side and finite palmAngle');
  }
  const result = {};
  const read = name => {
    const p = points[name];
    if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) {
      throw new TypeError(`Hand point ${name} must have three finite coordinates`);
    }
    return p.map(single);
  };
  const joint = name => {
    if (!Number.isFinite(joints[name])) throw new TypeError(`Hand joint ${name} must be finite`);
    return single(joints[name]);
  };
  const write = (name, value) => { result[name] = rotateY(value, single(palmAngle)); };

  for (const digit of ['T', 'F', 'I', 'M', 'P']) {
    const name = suffix => prefix + digit + suffix;
    const first = digit === 'T'
      ? p => rotateY(rotateZ(p, joint('TJ1Z')), -joint('TJ1Y'))
      : p => rotateZ(rotateX(p, joint(digit + 'J1X')), joint(digit + 'J1Z'));
    const second = p => rotateX(p, joint(digit + 'J2X'));
    const third = p => rotateX(p, joint(digit + 'J3X'));
    const j1 = read(name('J1-P'));
    const v2 = read(name('J2-A'));
    const v3 = read(name('J3-B'));
    const fromSecond = p => add(v2, second(p));
    const fromThird = p => fromSecond(add(v3, third(p)));
    const j2 = add(j1, first(v2));
    const j3 = add(j1, first(fromSecond(v3)));
    write(name('J1-P'), j1);
    write(name('J1-A'), j1);
    write(name('J2-A'), j2);
    write(name('J2-B'), j2);
    write(name('J3-B'), j3);
    write(name('J3-C'), j3);
    write(name('J4-C'), add(j1, first(fromThird(read(name('J4-C'))))));
    if (digit !== 'T') {
      for (const edge of ['AL', 'AR']) write(name(edge), add(j1, first(read(name(edge)))));
    }
    for (const edge of ['BL', 'BR']) write(name(edge), add(j1, first(fromSecond(read(name(edge))))));
    for (const edge of ['CL', 'CR', 'TL', 'TR']) write(name(edge), add(j1, first(fromThird(read(name(edge))))));
  }
  for (const palm of ['FM-P', 'IP-P', 'MI-P']) {
    const name = prefix + palm;
    write(name, read(name));
  }
  write(prefix + 'WRIST-P', read(prefix + 'WRIST-P'));
  return result;
}

/** Construct the measured left hand from its joint angles in radians. */
export function aaronLeftHandPoints(joints) {
  return aaronHandPoints(LEFT_HAND_POINTS, joints, 'LSIDE', { palmAngle: LEFT_HAND_PALM_ANGLE });
}

// Reflect the template before articulation. The two hands use independent draws.
const rightPoints = Object.fromEntries(Object.entries(LEFT_HAND_POINTS).map(
  ([name,[x,y,z]]) => ['R' + name.slice(1), [x === 0 ? 0 : -x,y,z]],
));

export function aaronRightHandPoints(joints) {
  return aaronHandPoints(rightPoints, joints, 'RSIDE', { palmAngle: -LEFT_HAND_PALM_ANGLE });
}

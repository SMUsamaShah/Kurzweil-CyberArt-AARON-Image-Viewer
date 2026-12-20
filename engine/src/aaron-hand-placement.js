import {rotateX, rotateY, rotateZ} from './aaron-hand-points.js';

const single = Math.fround;

/**
 * Place a BUILD-HAND point relative to the selected hand anchor at a
 * measured world contact. The rotations and the anchor subtraction use
 * single-float arithmetic. The contact's Y coordinate retains its precision.
 */
export function placeHandPoint(point, anchor, touch, after) {
  for (const [name, value] of [['point', point], ['anchor', anchor]]) {
    if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
      throw new TypeError(name + ' must contain three finite numbers');
    }
  }
  if (!touch || ![touch.x, touch.y, touch.z].every(Number.isFinite)) {
    throw new TypeError('touch must contain finite x, y and z coordinates');
  }
  if (!Array.isArray(after) || ![2, 3].includes(after.length) || !after.every(Number.isFinite)) {
    throw new TypeError('after must contain two or three finite numbers');
  }

  const [ax, ay, az = 0] = after;
  let relative = point.map((v, i) => single(single(v) - single(anchor[i])));
  relative = rotateX(relative, single(ax));
  relative = rotateY(relative, single(-ay));
  relative = rotateZ(relative, single(az));
  return [
    single(relative[0] + single(touch.x)),
    relative[1] + touch.y,
    single(relative[2] + single(touch.z)),
  ];
}

/** Place the measured poses at a supplied contact. */
export function placeObservedHand(points, arm, touch) {
  const cuddle = arm?.pose === 'SELF-CUDDLE' && arm.direction === 'UP';
  const left = arm?.side === 'LSIDE';
  const clasp = left && arm.pose === 'MID-CLASP';
  if ((!left && arm?.side !== 'RSIDE') || !(cuddle || clasp) ||
      arm.after?.length !== (cuddle ? 3 : 2)) {
    throw new RangeError('Unmeasured hand placement ' + arm?.pose);
  }
  const anchor = points[(left ? 'L' : 'R') + (cuddle ? 'MJ3-B' : 'MJ2-A')];
  return Object.fromEntries(Object.entries(points).map(([name, point]) => [
    name, placeHandPoint(point, anchor, touch, arm.after),
  ]));
}

export function placeLeftHand(points, arm, touch) {
  if (arm?.side !== 'LSIDE') throw new RangeError('Expected a left hand');
  return placeObservedHand(points, arm, touch);
}

// First SELF-CUDDLE UP contact. The first draw has no established role here.
export function selfCuddleContact(oppositeShoulder, arm) {
  if (arm?.pose !== 'SELF-CUDDLE' || arm.direction !== 'UP' ||
      !['LSIDE','RSIDE'].includes(arm.side) || arm.before?.length !== 4)
    throw new RangeError('Unmeasured contact branch');
  const {x,y,z} = oppositeShoulder;
  const [,dx,dy,dz] = arm.before;
  if (![x,y,z,dx,dy,dz].every(Number.isFinite)) throw new TypeError('Invalid shoulder or offset');
  return {x:single(x + (arm.side === 'LSIDE' ? dx : -dx)), y:y-dy, z:single(z-dz)};
}

// Observed on seed 5678. BUTTON is a world-space point inherited from
// COMMON-GRAPHICS. Only the final Z translation has been measured.
export function midClaspContact(button, arm) {
  if (arm?.side !== 'LSIDE' || arm.pose !== 'MID-CLASP' || arm.shape !== 'BCURL-HAND')
    throw new RangeError('Unmeasured clasp contact');
  if (!button || ![button.x,button.y,button.z].every(Number.isFinite))
    throw new TypeError('Invalid BUTTON coordinates');
  return {x:button.x, y:button.y, z:single(button.z - 3)};
}

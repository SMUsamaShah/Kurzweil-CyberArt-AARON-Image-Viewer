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

const leftAnchors = Object.freeze({
  'SELF-CUDDLE': 'LMJ3-B',
  'MID-CLASP': 'LMJ2-A',
});

/** Place the measured left-hand poses at their selected contact. */
export function placeLeftHand(points, arm, touch) {
  const cuddle = arm?.pose === 'SELF-CUDDLE';
  if (arm?.side !== 'LSIDE' || !Object.hasOwn(leftAnchors, arm.pose)
      || (cuddle && arm.direction !== 'UP') || arm.after?.length !== (cuddle ? 3 : 2)) {
    throw new RangeError('Unmeasured left-hand placement ' + arm?.pose);
  }
  const anchor = points[leftAnchors[arm.pose]];
  return Object.fromEntries(Object.entries(points).map(([name, point]) => [
    name, placeHandPoint(point, anchor, touch, arm.after),
  ]));
}

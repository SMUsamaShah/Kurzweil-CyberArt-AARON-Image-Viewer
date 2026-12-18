import { selectAaronBrushFillForm } from './aaron-brush-fill-preparation.js';

/**
 * Emit the measured writer effects from SCREEN-AND-STORE path inputs.
 *
 * Observed nonempty paths forward every point once: MOVE-TO for the first,
 * DRAW-TO for the rest. Supplied colour events call writer.color before their
 * indicated point. Empty paths with no colour events make no writer calls and
 * return the same writer unchanged.
 */
export function emitAaronScreenPath(writer, points, {
  redraw = true,
  colorEvents = [],
} = {}) {
  if (!writer || typeof writer.moveTo !== 'function'
      || typeof writer.drawTo !== 'function' || typeof writer.color !== 'function') {
    throw new TypeError('screen path requires an AaronStrokeWriter-compatible writer');
  }
  if (!Array.isArray(points)
      || !points.every(point => Array.isArray(point) && point.length === 2
        && point.every(Number.isSafeInteger))) {
    throw new TypeError('screen path requires integer [x,y] points');
  }
  if (typeof redraw !== 'boolean') throw new TypeError('redraw must be boolean');
  if (!Array.isArray(colorEvents) || !colorEvents.every(event => event
      && Number.isSafeInteger(event.beforePoint)
      && event.beforePoint >= 0 && event.beforePoint <= points.length
      && Number.isSafeInteger(event.index) && event.index >= 0)) {
    throw new TypeError('colorEvents must contain {beforePoint,index} entries');
  }
  for (let event = 1; event < colorEvents.length; event += 1) {
    if (colorEvents[event].beforePoint < colorEvents[event - 1].beforePoint) {
      throw new RangeError('colorEvents must be ordered by beforePoint');
    }
  }
  if (points.length === 0) {
    if (colorEvents.length > 0) {
      throw new TypeError('empty screen path cannot contain color events');
    }
    return writer;
  }
  let nextEvent = 0;
  for (let index = 0; index <= points.length; index += 1) {
    while (nextEvent < colorEvents.length && colorEvents[nextEvent].beforePoint === index) {
      writer.color(colorEvents[nextEvent].index);
      nextEvent += 1;
    }
    if (index < points.length) {
      if (index === 0) writer.moveTo(points[index], { redraw });
      else if (points[index].some((v,i)=>v !== points[index-1][i])) writer.drawTo(points[index], { redraw });
    }
  }
  return writer;
}

/**
 * Derive the observed screen color events from caller-visible PICK results.
 *
 * The caller supplies each decision boundary and
 * selected index. The helper returns only writer color events and the final
 * previous index; it makes no random choice and models no other native side
 * effects.
 */
export function deriveObservedScreenColors(initialPreviousIndex, picks) {
  if (!Number.isSafeInteger(initialPreviousIndex) || initialPreviousIndex < -1) {
    throw new RangeError('initialPreviousIndex must be a safe integer >= -1');
  }
  if (!Array.isArray(picks)) {
    throw new TypeError('picks must be an array of {beforePoint,index} objects');
  }

  const colorEvents = [];
  let previousIndex = initialPreviousIndex;
  let previousBeforePoint = -1;

  for (const pick of picks) {
    if (!pick || typeof pick !== 'object' || Array.isArray(pick)) {
      throw new TypeError('picks must contain {beforePoint,index} objects');
    }
    if (!Number.isSafeInteger(pick.beforePoint)) {
      throw new TypeError('beforePoint must be a safe integer');
    }
    if (pick.beforePoint < 0) {
      throw new RangeError('beforePoint must be non-negative');
    }
    if (pick.beforePoint < previousBeforePoint) {
      throw new RangeError('picks must be ordered by beforePoint');
    }
    if (!Number.isSafeInteger(pick.index)) {
      throw new TypeError('PICK index must be a safe integer');
    }
    if (pick.index < 0) {
      throw new RangeError('PICK index must be non-negative');
    }

    if (pick.index !== previousIndex) {
      colorEvents.push({ beforePoint: pick.beforePoint, index: pick.index });
    }
    previousIndex = pick.index;
    previousBeforePoint = pick.beforePoint;
  }

  return { colorEvents, previousIndex };
}

/** PREFS(90, position, 10, -1). Directly tested at positions 4, 10, 28 and 61. */
export function sampleScreenPreference(random, position) {
  if (!Number.isSafeInteger(position) || position < 0) throw new RangeError('invalid position');
  const gate = random.integer(0, 100);
  return { gate, position: gate <= 90 ? position : -1 };
}

// Distinct COLORDEX results from the three controlled paintings.
const measuredBases = new Set([0,3,9,15,18,21,24,27,33,36,42,45,48,51,54,57,60,73,78,81,84,85,88,97,100,103,106,118,133,136,145]);

export function screenFormCandidates(script, cdex, sdex) {
  const form = selectAaronBrushFillForm(script, cdex, sdex);
  return screenCandidates(form?.colorDex);
}

export function screenCandidates(colorDex) {
  if (!measuredBases.has(colorDex)) throw new RangeError('unmeasured COLORDEX');
  return [colorDex, colorDex + 1, colorDex + 2];
}

/**
 * Candidate schedule for the captured SCREEN-AND-STORE paths. The caller
 * supplies an aligned Allegro501Random, a palette triple and previous index.
 * No half-way products were observed.
 */
export function sampleObservedScreenColors(random, pointCount, candidates, previousIndex) {
  if (!Number.isSafeInteger(pointCount) || pointCount < 0
      || !Array.isArray(candidates) || candidates.length !== 3
      || !measuredBases.has(candidates[0])
      || candidates[1] !== candidates[0] + 1 || candidates[2] !== candidates[0] + 2) {
    throw new RangeError('expected a path length and a measured palette triple');
  }
  if (!Number.isSafeInteger(previousIndex) || previousIndex < -1) {
    throw new RangeError('invalid previous index');
  }
  const single = { aPrecision: 'single', bPrecision: 'single' };
  const setup = [[0.25, 0.4], [0.55, 0.75]].map(([a, b]) => {
    const fraction = random.ranFloat(a, b, single);
    const product = Math.fround(fraction * pointCount);
    const rounded = Math.round(product);
    if (Math.abs(product - rounded) === 0.5) throw new RangeError('unmeasured screen rounding boundary');
    return { fraction, ...sampleScreenPreference(random, rounded) };
  });
  const positions = new Set(pointCount > 1 ? [0] : []);
  for (const { position } of setup) {
    if (pointCount < 2 || position === -1) continue;
    if (position <= 0 || position >= pointCount) {
      throw new RangeError('unmeasured screen rounding boundary');
    }
    // Measured short paths omit a cut at point 1. The initial pick
    // and a distinct cut at point 2 can both occur on a three-point path.
    if (position > 1) positions.add(position);
  }
  const picks = Array.from(positions, beforePoint => ({ beforePoint, index: random.pick(candidates) }));
  return { setup, picks, ...deriveObservedScreenColors(previousIndex, picks) };
}

/**
 * Observed DO-PART schedule inside DO-BAND. BPATH geometry remains an
 * input. The final BPATH can consume randomness without a screen call.
 */
export function beginObservedBand(random) {
  const followers = random.integer(3, 8);
  let remaining = followers;
  function build(pointCount) {
    if (!Number.isSafeInteger(pointCount) || pointCount < 0) throw new RangeError('invalid path length');
    const fractions = [];
    if (pointCount) {
      for (let i = 0; i <= pointCount; i++) {
        fractions.push(random.ranFloat(0.075, 0.25, { aPrecision: 'single', bPrecision: 'single' }));
      }
    }
    remaining--;
    return fractions;
  }
  return {
    followers,
    advance(pointCount) {
      if (remaining <= 0) throw new RangeError('end of observed group');
      return build(pointCount);
    },
    get complete() { return remaining <= 0; },
  };
}

/**
 * Candidate length for BPATH when PATH-CELL continues and SAME-CELL
 * stays false. A fresh threshold is drawn even on the discarded step.
 * Neither the comparison at exact halves nor early closure is inferred.
 */
export function predictOpenBpath(random, width) {
  return walkOpenBpath(random, width, () => null).length;
}

// The closing step, like the first step beyond the limit, is discarded.
export function walkOpenBpath(random, width, step, start = null) {
  const cells = [];
  if (![320, 640, 768].includes(width)) throw new RangeError('unmeasured BPATH width');
  for (let n = 0; n <= width / 4 + 1; n++) {
    const fraction = random.ranFloat(0.075, 0.25, { aPrecision: 'single', bPrecision: 'single' });
    const limit = Math.fround(width * fraction);
    if (limit % 1 === 0.5 && n === Math.ceil(limit)) throw new RangeError('unmeasured BPATH rounding tie');
    const cell = step();
    if (start && !cell) {
      if (n) throw new RangeError('unmeasured stranded continuation');
      return [];
    }
    const closed = start && n >= 3 && cell[0] === start[0] && cell[1] === start[1];
    if (closed || n > Math.round(limit)) return cells.reverse();
    cells.push(cell);
  }
  throw new RangeError('BPATH draw outside measured range');
}

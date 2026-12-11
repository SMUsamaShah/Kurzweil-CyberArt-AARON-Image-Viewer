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
      else writer.drawTo(points[index], { redraw });
    }
  }
  return writer;
}

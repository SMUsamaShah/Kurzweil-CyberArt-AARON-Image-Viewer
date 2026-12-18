// DRAW-CFORM candidate after clipping and freehand preparation.
// Skip subpixel steps without moving the source vertex. The edge wraps
// to its first point, including when the supplied list is already closed.
export function pixel(value) {
  const lo = Math.floor(value);
  return value-lo === 0.5 && lo%2 === 0 ? lo : Math.round(value);
}

export function* outlineLines(edge) {
  if (!Array.isArray(edge) || !edge.length || !edge.every(p =>
    Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) &&
    (p[2] === 0 || p[2] === 1))) throw new TypeError('Expected [x,y,visibility] vertices');
  let from = edge[0];
  for (let i=1; i<=edge.length; i++) {
    const to = edge[i % edge.length];
    if (pixel(from[0]) === pixel(to[0]) && pixel(from[1]) === pixel(to[1])) continue;
    yield {from,to,plot:to[2]===1};
    from = to;
  }
}

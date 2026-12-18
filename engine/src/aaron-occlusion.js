import {outlineLines, pixel} from './aaron-outline-lines.js';
import {fillAaronCformFromOutline} from './aaron-cform-post-fill.js';

export function* visibleSpans(from, to, samples) {
  // Ends of the entire segment retain their floating coordinates.
  // Otherwise the first pixel in the new state defines the transition.
  let start = samples[0]?.[2] ? from : null;
  for (const cell of samples) {
    if (cell[2] && !start) start = cell;
    if (!cell[2] && start) {
      yield [start,cell];
      start = null;
    }
  }
  if (start) yield [start,to];
}

export function mapOutlineLine(maps, from, to, first) {
  const [x,y] = from.map(pixel), [u,v] = to.map(pixel);
  const dx = Math.abs(u-x), dy = Math.abs(v-y), length = Math.max(dx,dy);
  const out = [];
  function add(i,j) {
    if (i<0 || j<0 || i>=maps.width || j>=maps.height) return;
    out.push([i,j,Number(maps.patchMap[i*maps.height+j]===0)]);
  }
  if (first) add(x,y);
  // Steep lines lead by one step on the minor axis. A horizontal
  // step can precede the first change of row.
  const steep = dy>dx;
  for (let t=steep && 2*dx>=dy ? 0 : 1; t<=length; t++) {
    const i = x+Math.sign(u-x)*Math.min(dx,Math.round((t+Number(steep))*dx/length));
    const j = y+Math.sign(v-y)*Math.round(t*dy/length);
    if (j===-1 && y<0 && v>=0) add(i,0);
    else add(i,j);
  }
  return out;
}

export function drawObservedOutlines({writer,maps,edges,aliases,onLine}) {
  let count = 0;
  const regions = [];
  for (const [index,edge] of edges.entries()) {
    const points = [];
    const xs = edge.map(p=>p[0]), ys = edge.map(p=>p[1]);
    const frame = {
      lx:Math.max(0,Math.floor(Math.min(...xs))-1),
      rx:Math.min(maps.width-1,Math.ceil(Math.max(...xs))+1),
      ly:Math.max(0,Math.floor(Math.min(...ys))-1),
      ty:Math.min(maps.height-1,Math.ceil(Math.max(...ys))+1),
    };
    for (const {from,to,plot} of outlineLines(edge)) {
      const cells = mapOutlineLine(maps,from,to,points.length===0);
      const spans = plot ? [...visibleSpans(from,to,cells)] : [];
      onLine?.({index,from,to,plot,cells,spans});
      for (const [x,y] of cells) {
        points.push({x,y});
      }
      for (const [a,b] of spans) {
        writer.vector(a.slice(0,2),b.slice(0,2),{redraw:true});
        count++;
      }
    }
    const result = fillAaronCformFromOutline({maps,frame,points,patchId:index+1,background:0});
    regions.push({frame,cformCount:result.count});
  }
  for (let i=0;i<maps.patchMap.length;i++) {
    const label = maps.patchMap[i];
    maps.patchMap[i] = aliases[label] ?? label;
  }
  writer.colorMode();
  return {vectors:count,regions};
}

import { markAaronFeatureBuffer } from './aaron-buffer-brush.js';
import { prepareAaronBrushFillScan } from './aaron-brush-fill-preparation.js';
import { fillAaronSubformFromRow, scanAaronPatchRow } from './aaron-scan-row.js';
import { selectAaronBrushProfile } from './aaron-brushes.js';
import { markAaronBoundaryBrush } from './aaron-boundary-brush.js';
import { clearAaronFillMap } from './aaron-boundary-map.js';
import { findNewStart } from './aaron-start.js';
import { paintObservedFill } from './aaron-open-band.js';

// The first CFORM-COUNT after a NIL selection still reads MY-FILL's
// result. The following read reflects a second subtraction, without
// flagging any more patch cells. Tested on the two row/iris captures.
export function countAfterSkippedRegion(count, size) {
  if (!Number.isSafeInteger(count) || !Number.isInteger(size) || size < 0 || size > 100)
    throw new RangeError('expected a skipped region and integer form count');
  return count - size;
}

// REA FILL-IRIS shows two inward searches and the writer inside the
// column loop. Once both ends are known it repeats the same span.
function paintIris({fillMap,height}, {lx,rx,ly,ty}, writer, color) {
  writer.brush(1).color(color);
  const margin = Math.round((ty-ly)*0.2);
  for (let y=ty; y>=ly; y--) {
    let left, right;
    for (let x=lx, u=rx; x<=rx; x++, u--) {
      if (left === undefined && fillMap[x*height+y]) left = x-1;
      if (right === undefined && fillMap[u*height+y]) right = u+1;
      if (left === undefined || right === undefined) continue;
      const inset = y > ly+margin && y < ty-2*margin ? Math.round((right-left)*0.4) : 0;
      writer.fill([left+inset,y],[right,y]);
    }
  }
}

export function paintObservedForm({maps, frame, patchId, cformCount, colorDex, random, writer,
  features = [], irisColor, previousIndex = -1, fillCount, onRow, onPrepared, onPainted, onSearch, onStroke}) {
  if (fillCount !== undefined && (!Number.isInteger(fillCount) || fillCount < 1)) throw new RangeError('invalid fill count');
  if (frame.ly < 0) throw new RangeError('unmeasured bottom edge');
  const scan = prepareAaronBrushFillScan(frame,patchId);
  if (cformCount === undefined) {
    cformCount = 0;
    for (let x=frame.lx; x<frame.rx; x++) {
      for (let y=frame.ly; y<frame.ty; y++) {
        if (maps.patchMap[x*maps.height+y] === patchId) cformCount++;
      }
    }
  }
  const fills = [];
  for (let y = scan.y; y >= frame.ly-1; y--) {
    if (cformCount < 100 && irisColor === undefined) {
      scanAaronPatchRow({...scan,y,maps});
      onRow?.(y,cformCount,null);
      break;
    }
    const region = fillAaronSubformFromRow({...scan,y,maps,cformCount,flagBit:32768});
    onRow?.(y,cformCount,region);
    if (!region) continue;
    cformCount = region.cformCount;
    if (irisColor !== undefined) {
      paintIris(maps,frame,writer,irisColor);
      scanAaronPatchRow({...scan,y:frame.ly-2,maps});
      onRow?.(frame.ly-2,cformCount,null);
      break;
    }
    const brush = selectAaronBrushProfile(region.subpartCount);
    if (!brush) {
      cformCount = countAfterSkippedRegion(cformCount,region.subpartCount);
      continue;
    }
    writer.brush(brush.width);
    markAaronBoundaryBrush({maps,frame:region.frame,path:region.outline,
      profile:{...brush,perim:brush.perimeter}});
    for (const edge of features) markAaronFeatureBuffer({maps,profile:brush,edge,frame:region.frame});
    const {lx,rx,ly,ty} = region.frame;
    const bounds = [lx,rx,ly,ty];
    const start = findNewStart(maps,bounds);
    if (!start) {
      clearAaronFillMap({maps,frame});
      continue;
    }
    onPrepared?.(region,start,brush);
    const fill = paintObservedFill({maps,frame:bounds,formBottom:frame.ly,brushWidth:brush.width,
      colorDex,previousIndex,random,writer,onSearch,onStroke});
    previousIndex = fill.previousIndex;
    fills.push(fill);
    onPainted?.(fill);
    if (fills.length === fillCount) return {fills,previousIndex,cformCount};
    clearAaronFillMap({maps,frame});
  }
  if (fillCount !== undefined) throw new RangeError('insufficient painted regions');
  return {fills,previousIndex,cformCount,returnValue:null};
}

// Input labels must already reflect the scene's patch merges. Form counts
// come from the scene and can differ from the surviving labelled area.
export function paintObservedScene({forms, alignment = {}, maps, random, writer, onForm, onRow, onStroke, onExit}) {
  let previousIndex = -1, fills = 0;
  for (const [index,form] of forms.entries()) {
    // Optional measured gaps outside the traced RAN calls. No inferred
    // distribution or seed-specific decision is built into the painter.
    const {before=0,inside=0} = alignment[index] ?? {};
    for (const n of [before,inside]) {
      if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('invalid random gap');
    }
    for (let i=0; i<before; i++) random.nextUint32();
    onForm?.(form,previousIndex);
    for (let i=0; i<inside; i++) random.nextUint32();
    const result = paintObservedForm({...form,maps,random,writer,previousIndex,onRow,onStroke});
    previousIndex = result.previousIndex;
    fills += result.fills.length;
    onExit?.(result);
  }
  return {previousIndex,fills};
}

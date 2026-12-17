import { prepareAaronBrushFillScan } from './aaron-brush-fill-preparation.js';
import { fillAaronSubformFromRow } from './aaron-scan-row.js';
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

// Measured descending row sequence for the first two painted forms at seed 5678.
// The last observed row is one below LY. Other forms can jump rows or
// use iris handling, neither of which is covered by this adapter.
export function paintObservedForm({maps, frame, patchId, cformCount, colorDex, random, writer,
  previousIndex = -1, fillCount, onRow, onPrepared, onPainted, onSearch, onStroke}) {
  if (fillCount !== undefined && (!Number.isInteger(fillCount) || fillCount < 1)) throw new RangeError('invalid fill count');
  if (frame.ly < 1) throw new RangeError('unmeasured bottom edge');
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
    const region = fillAaronSubformFromRow({...scan,y,maps,cformCount,flagBit:32768});
    onRow?.(y,cformCount,region);
    if (!region) continue;
    cformCount = region.cformCount;
    const brush = selectAaronBrushProfile(region.subpartCount);
    if (!brush) {
      cformCount = countAfterSkippedRegion(cformCount,region.subpartCount);
      continue;
    }
    if (![3,5,13].includes(brush.width)) throw new RangeError('unmeasured form brush');
    writer.brush(brush.width);
    markAaronBoundaryBrush({maps,frame:region.frame,path:region.outline,
      profile:{...brush,perim:brush.perimeter}});
    const {lx,rx,ly,ty} = region.frame;
    const bounds = [lx,rx,ly,ty];
    const start = findNewStart(maps,bounds);
    if (!start) throw new RangeError('unmeasured empty region');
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

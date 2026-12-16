import { prepareAaronBrushFillScan } from './aaron-brush-fill-preparation.js';
import { fillAaronSubformFromRow } from './aaron-scan-row.js';
import { selectAaronBrushProfile } from './aaron-brushes.js';
import { markAaronBoundaryBrush } from './aaron-boundary-brush.js';
import { clearAaronFillMap } from './aaron-boundary-map.js';
import { findNewStart } from './aaron-start.js';
import { paintObservedFill } from './aaron-open-band.js';

// Measured descending row sequence for the first painted form at seed 5678.
// Stop on the requested fill's return, before clearing the enclosing frame.
export function paintFormPrefix({maps, frame, patchId, cformCount, colorDex, random, writer,
  fillCount, onRow, onPrepared, onPainted}) {
  if (!Number.isInteger(fillCount) || fillCount < 1) throw new RangeError('invalid fill count');
  const scan = prepareAaronBrushFillScan(frame,patchId);
  const fills = [];
  let previousIndex = -1;
  for (let y = scan.y; y >= frame.ly; y--) {
    const region = fillAaronSubformFromRow({...scan,y,maps,cformCount,flagBit:32768});
    onRow?.(y,cformCount,region);
    if (!region) continue;
    cformCount = region.cformCount;
    const brush = selectAaronBrushProfile(region.subpartCount);
    if (!brush) {
      // On the observed unpainted five-cell region the next count reader
      // reports another decrement. Its cells remain flagged only once.
      if (![0,5].includes(region.subpartCount)) throw new RangeError('unmeasured skipped region');
      cformCount -= region.subpartCount;
      continue;
    }
    if (brush.width !== 5) throw new RangeError('unmeasured form brush');
    writer.brush(brush.width);
    markAaronBoundaryBrush({maps,frame:region.frame,path:region.outline,
      profile:{...brush,perim:brush.perimeter}});
    const {lx,rx,ly,ty} = region.frame;
    const bounds = [lx,rx,ly,ty];
    const start = findNewStart(maps,bounds);
    if (!start) throw new RangeError('unmeasured empty region');
    onPrepared?.(region,start);
    const fill = paintObservedFill({maps,frame:bounds,formBottom:frame.ly,brushWidth:brush.width,
      colorDex,previousIndex,random,writer});
    previousIndex = fill.previousIndex;
    fills.push(fill);
    onPainted?.(fill);
    if (fills.length === fillCount) return {fills,previousIndex,cformCount};
    clearAaronFillMap({maps,frame});
  }
  throw new RangeError('insufficient painted regions');
}

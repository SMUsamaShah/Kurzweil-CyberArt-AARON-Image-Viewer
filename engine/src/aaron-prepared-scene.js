import {createAaronMaps} from './aaron-maps.js';
import {drawObservedOutlines} from './aaron-occlusion.js';
import {paintObservedScene} from './aaron-form-paint.js';
import {AaronStrokeWriter} from './aaron-stroke-writer.js';
import {Allegro501Random} from './allegro-random.js';

// Prepared scene adapter. Palette components are hundredths from the
// scene's supplied palette, before serialization to the AA0 text format.
export function drawPreparedScene({seed,width,height,offset,edges,aliases,palette,forms},
  {onLine,onMaps} = {}) {
  const maps = createAaronMaps(width,height);
  const writer = new AaronStrokeWriter({mode:'small',previous:[0,0]});
  const {vectors,regions} = drawObservedOutlines({writer,maps,edges,aliases,onLine});
  onMaps?.(maps,writer.output);
  const random = new Allegro501Random(seed);
  for (let i=0;i<offset;i++) random.nextUint32();
  const prepared = forms.map(({featureIndices,combine=[],...form})=>{
    const source = regions[form.patchId-1];
    const frame = {...source.frame};
    let cformCount = source.cformCount;
    for (const id of combine) {
      const part = regions[id-1];
      cformCount += part.cformCount;
      for (const key of ['lx','ly']) frame[key] = Math.min(frame[key],part.frame[key]);
      for (const key of ['rx','ty']) frame[key] = Math.max(frame[key],part.frame[key]);
    }
    const features = featureIndices.map(index=>edges[index].map(([x,y])=>({
      x,y,xPrecision:'double',yPrecision:'double',
    })));
    return {...form,frame,cformCount,features};
  });
  const paint = paintObservedScene({forms:prepared,maps,writer,random});
  writer.end(width,height);
  const colors = palette.map(rgb=>rgb.map(c=>(c/100).toFixed(2)).join(' '));
  const header = [[width,height,colors.length].join(' '),...colors].join('\n');
  const aa0 = (header+'\n'+writer.output).replaceAll('\n','\r\n');
  return {aa0,vectors,maps,paint,prepared};
}

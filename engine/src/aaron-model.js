import {bodyPoint,transformBodyPoint} from './aaron-body-transforms.js';

const f=Math.fround;

export function scaleModel({template,foot,groups},mods) {
  const model=Object.fromEntries(Object.entries(template).map(([k,v])=>[k,v.map(f)]));
  for(const k of foot) model[k][2]=f(model[k][2]*f(0.4));
  for(const [i,keys] of groups.entries()) {
    const values=mods[i];
    // Repeated entries in a part list apply the same modifier repeatedly.
    for(const key of keys) model[key]=model[key].map((x,j)=>{
      const scaled=f(x*f(values[j]??1));
      return values[j+3]==null?scaled:f(scaled+f(values[j+3]));
    });
  }
  return model;
}

export function janeModifiers(p) {
  return [[p[0],p[1]],[p[16],p[17]],[p[2],null,p[3]],[p[4],null,p[5]],
    [p[8],null,p[9]],[p[6],null,p[7]],[null,p[11]],[p[14],p[15]],
    p.slice(18,21),p.slice(21,24),[null,p[30]],[null,p[30]],[0.95,p[31]],
    [null,p[11]],[null,null,null,null,p[42]]];
}

function rotate(point,angle,origin) {
  return transformBodyPoint(bodyPoint(point),[{axis:'Z',angle}],bodyPoint(origin)).values;
}

function eyes(m,eye,p) {
  for(const [s,sign] of [['L',1],['R',-1]]) {
    const center=m[s+'PUPIL'];
    for(const suffix of eye) {
      const key=s+suffix;
      const local=m[key].map((x,i)=>f(f(x-center[i])*(i<2?p[24+i]:1)));
      m[key]=rotate(local,p[26],center);
      m[key][0]=f(m[key][0]+sign*p[27]);
    }
    const shift=(keys,value)=>{
      for(const suffix of keys) m[s+suffix][1]=f(m[s+suffix][1]+f(value));
    };
    shift(['ITLID'],0.1);
    shift(['TLID'],0.04);
    shift(['OEYE','OTEYE','OTLID','OLID'],p[29]);
    shift(['TEYE','TLID','BEYE'],p[28]);
    shift(eye,sign*0.1);
  }
}

function brows(m,p) {
  for(const [s,sign] of [['L',1],['R',-1]]) {
    const inner=m[s+'IBROW'].slice();
    inner[1]=f(inner[1]+p[37]);
    const gap=f(inner[0]*p[40]);
    for(const [j,suffix] of ['IBROW','TBROW','OBROW'].entries()) {
      const key=s+suffix,v=m[key];
      v[1]=f(v[1]+p[37]);
      if(j===1) v[1]=f(v[1]+p[38]);
      m[key]=rotate(v.map((x,k)=>f(x-inner[k])),sign*p[39],inner);
      m[key][0]=f(m[key][0]+gap*(1-j/2));
    }
  }
}

function mouth(m,p) {
  const chin=m.BCHIN[1], base=m.MTMOUTH[1];
  const y=f(chin+f(f(m.LBNOSE[1]-chin)*p[34]));
  const shift=f(y-base);
  for(const [name,v] of Object.entries(m)) {
    if(!/^(?:[LR][AIO]BMUST|[LR]A[BT]LIP|[LR]OTLIP|M[BT]LIP|[LRM][BT]?MOUTH)$/.test(name)) continue;
    v[0]=f(v[0]*p[32]);
    const delta=f(f(v[1]+shift)-y);
    v[1]=f(y+f(delta*p[33]));
    if(/^[LR]MOUTH$/.test(name)) v[1]=f(v[1]-p[35]);
    if(/^(?:[LRM][TB]MOUTH|[LR]A[BT]LIP|M[BT]LIP)$/.test(name)) {
      v[1]=f(v[1]+p[50]);
      if(name.includes('B')) v[1]=f(v[1]-p[36]);
    }
  }
}

// INIT-BODY uses draws previously grouped with room setup in aaron-plan.
function bob(room) {
  const [y,x,extra,front,outer,back,center]=room.slice(4,11);
  const points={PBOB:[0,y,center]};
  for(const [side,sign] of [['L',1],['R',-1]]) {
    points[side+'ABOB']=[sign*x,y,front];
    points[side+'OBOB']=[sign*f(x+extra),y,outer];
    points[side+'PBOB']=[sign*x,y,back];
  }
  return points;
}

export function initialModel(layout,figure) {
  return {...layout.template,...bob(figure.room)};
}


// DIETLIND overrides most of the earlier MAKE-MOD settings.
// The bust and ear modifiers still reference the original draws.
function dietlindModifiers(p) {
  return [[.7,.8,.7],[.9,.9],[.75,null,.65],[.75,null,.65],[.8,null,.7],
    [p[6],null,p[7]],[null,.9],[.9,.9],[.65,null,.8],[.75,.85,.8],
    [null,p[30]],[null,p[30]],[.75,.85],[null,.9],[null,null,null,null,-.95]];
}

export function modelModifiers(figure) {
  const p=figure.parameters;
  if(figure.person==='JANEDOE' && p.length===64) return janeModifiers(p);
  if(figure.person==='DIETLIND' && p.length===78) return dietlindModifiers(p);
  throw new RangeError('Unmeasured model modifiers');
}

function facialParameters(figure) {
  const p=figure.parameters;
  if(figure.person==='JANEDOE') return p;
  const result=p.slice();
  result.splice(24,6,f(1.3),p[54],p[55],p[53],p[56],p[57]);
  result.splice(32,9,f(.95),p[50],f(.65),p[51],p[52],...p.slice(58,62));
  result[50]=p[64];
  return result;
}

export function unposedModel(layout,figure) {
  const mods=modelModifiers(figure);
  const p=facialParameters(figure);
  const model=scaleModel({...layout,template:initialModel(layout,figure)},mods);
  mouth(model,p);
  eyes(model,layout.eye,p);
  brows(model,p);
  return model;
}

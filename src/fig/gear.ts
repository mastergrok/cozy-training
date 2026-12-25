// Appareils et petit matériel, à l'échelle du personnage (1 unité = 0,9 cm)
import {add,type V} from './body';
export type G={back:string;front:string;box:[number,number,number,number]};
const n=(v:number)=>Math.round(v*10)/10;
const rect=(x:number,y:number,w:number,h:number,r:number,c:string,o='')=>`<rect x="${n(x)}" y="${n(-y-h)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}" ${o}/>`;
export const line=(a:V,b:V,c:string,w:number,o='')=>`<path d="M${n(a[0])} ${n(-a[1])}L${n(b[0])} ${n(-b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${o}/>`;
const poly=(p:V[],c:string,o='')=>`<path d="M${p.map(v=>n(v[0])+' '+n(-v[1])).join('L')}Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round" ${o}/>`;
const circ=(c:V,r:number,f:string,o='')=>`<circle cx="${n(c[0])}" cy="${n(-c[1])}" r="${r}" fill="${f}" ${o}/>`;
export const K={wood:'#DDB98C',wood2:'#C99A63',pad:'#A3948B',pad2:'#8A7B72',metal:'#B7AAA2',dark:'#3B2A25',strap:'#F3E3CC',mat:'#C6D0BC',mat2:'#B2BFA6',floor:'#D9C0AC',y:'#E3AE1B',b:'#2F6F9F',r:'#C23B22',k:'#2B211E'};
export const spring=(a:V,b:V,c:string,w=2.4,amp=3.4)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(6,Math.round(L/5)),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let d=`M${n(a[0])} ${n(-a[1])}`;for(let i=1;i<k;i++){const t=i/k*L,s=i%2?amp:-amp;d+=`L${n(a[0]+ux*t-uy*s)} ${n(-(a[1]+uy*t+ux*s))}`}return`<path d="${d}L${n(b[0])} ${n(-b[1])}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`};
export const strap=(a:V,b:V,sag=0)=>`<path d="M${n(a[0])} ${n(-a[1])}Q${n((a[0]+b[0])/2)} ${n(-(a[1]+b[1])/2+sag)} ${n(b[0])} ${n(-b[1])}" stroke="#A9855F" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
export const loop=(h:V,d:number)=>`<path d="M${[add(h,d,-2),add(h,d+70,9),add(h,d-70,9)].map(v=>n(v[0])+' '+n(-v[1])).join('L')}Z" fill="none" stroke="${K.strap}" stroke-width="3.4" stroke-linejoin="round"/>`;
// Tapis
export const mat=():G=>({back:rect(-900,-4,1800,14,0,K.mat)+rect(-900,-8,1800,4,0,K.mat2),front:'',box:[0,-6,0,10]});
export const matTop=():G=>({back:rect(-128,-12,262,86,10,K.mat)+`<rect x="-122" y="-68" width="250" height="74" rx="6" fill="none" stroke="${K.mat2}" stroke-width="1.5"/>`,front:'',box:[-136,-14,142,80]});
export const ground=():G=>({back:'',front:'',box:[0,-6,0,4]});
// Reformer : barre à gauche. c = déplacement du chariot (0 = contre la butée)
export const RF={top:44,x0:-104,x1:176,bar:[-116,86] as V,riser:[168,92] as V,car:118};
export function reformer(c:number,o:{bar?:V|null;box?:'long'|'short';head?:number;stand?:boolean;jump?:boolean;noRest?:boolean}={}):G{const x=RF.x0+22+c,b=o.bar===undefined?RF.bar:o.bar;
  const back=rect(-116,0,9,22,2,K.wood2)+rect(180,0,9,22,2,K.wood2)+rect(165,22,6,72,3,K.metal)+circ([168,94],5.5,'#F8F3EC',`stroke="${K.pad2}" stroke-width="3"`)
    +spring([RF.x0+2,33],[x+2,33],K.r,2.6,3.6)+(b?line([-98,26],b,K.metal,6)+circ(b,6.5,K.dark)+circ(b,2.2,'#6B5850'):'')+(o.jump?rect(-122,40,6,72,3,K.wood)+rect(-117,46,4,64,2,K.pad):'')
    +rect(x,33,RF.car,4,2,K.wood2)+rect(x-1,36,RF.car+2-22,9,4,K.pad)+rect(x+3,42.4,RF.car-26,1.6,.8,'#C2B5AC')
    +(o.head===0?rect(x+RF.car-24,36,24,8,3,K.pad2):poly([[x+RF.car-23,40],[x+RF.car-2,50],[x+RF.car-1,45],[x+RF.car-20,36.500]],K.pad2))
    +(o.box==='long'?rect(x-6,45,100,24,3,K.pad2)+rect(x-6,65,100,5,2.5,K.pad):o.box==='short'?rect(x+38,45,42,24,3,K.pad2)+rect(x+38,65,42,5,2.5,K.pad):'');
  const front=(o.box||o.noRest?'':rect(x+RF.car-36,44,8,15,3.5,K.pad2))+rect(-120,22,312,13,3,K.wood)+rect(-120,22,312,3,1.5,K.wood2);
  return{back,front,box:[-150,-6,204,104]}}
// Cadillac : table et portique. La barre de poussée pivote sur les montants de droite.
export const CD={top:62,x0:-128,x1:128,h:226,pv:[124,162] as V,pl:66};
export const ptbAt=(a:number):V=>add(CD.pv,a,CD.pl);
export function cadillac(o:{ptb?:number|null;low?:boolean;bar?:boolean}={}):G{const{top:t,x0,x1,h}=CD;
  const post=(x:number)=>rect(x-3,t-4,6,h-t+4,3,K.metal)+rect(x-1.2,t-4,1.6,h-t+2,.8,'#D3CAC4');
  const leg=(x:number)=>rect(x,0,18,t-12,2.5,K.wood2)+rect(x-3,0,24,5,2,K.wood);
  let b='',f='';
  if(o.ptb!=null){const e=ptbAt(o.ptb),s:V=o.low?[x1-4,t+4]:[x1-4,h-10],m=add(CD.pv,o.ptb,CD.pl*.62);b=spring(s,m,o.low?K.r:K.b,2.2,3);f=line(CD.pv,e,'#9C8F87',5)+circ(CD.pv,4.4,K.dark)+circ(e,5,K.dark)+circ(e,1.8,'#6B5850')}
  const back=leg(x0+8)+leg(x1-26)+post(x0+4)+post(x1-4)+rect(x0+1,h-5,x1-x0-2,6,3,K.metal)+rect(x0+1,h-2,x1-x0-2,1.6,.8,'#D3CAC4')+rect(x0,t-20,x1-x0,12,3,K.wood)+rect(x0,t-20,x1-x0,3,1.5,K.wood2)+rect(x0+1,t-9,x1-x0-2,9,4,K.pad)+rect(x0+5,t-1.8,x1-x0-10,1.6,.8,'#C2B5AC')+b;
  return{back,front:f,box:[x0-14,-6,x1+14,h+6]}}
// Chaise : assise à gauche, pédale à droite (comme sur les photos du cours). p = hauteur de la pédale
export const CH={seat:66,x0:-60,x1:0,pv:[-44,14] as V,pl:74};
export const pedAt=(p:number):V=>[CH.pv[0]+Math.sqrt(CH.pl**2-(p-CH.pv[1])**2),p];
export function chair(p:number,o:{handles?:boolean}={}):G{const s=CH.seat,{x0,x1}=CH,e=pedAt(p),m:V=[CH.pv[0]+(e[0]-CH.pv[0])*.62,CH.pv[1]+(e[1]-CH.pv[1])*.62];
  return{back:(o.handles?line([x0+30,s-12],[x0+30,s+50],K.metal,5)+line([x0+26,s+52],[x0+39,s+52],K.dark,6):'')+`<path d="M${x0+2} -6V${-(s-9)}H${x1-2}V-52C${x1-2} -40 ${x1-12} -34 ${x1-12} -24V-6Z" fill="${K.wood}"/><path d="M${x0+14} -16V${-(s-20)}H${x1-15}V-46C${x1-18} -38 ${x1-24} -34 ${x1-24} -16Z" fill="#F8F3EC" opacity=".55"/>`+rect(x0,s-10,x1-x0,10,4,K.pad)+rect(x0+4,s-2,x1-x0-8,1.6,.8,'#C2B5AC'),
    front:spring([x0+20,s-13],m,K.r,1.7,2)+line(CH.pv,e,K.wood2,5.5)+circ(CH.pv,3.6,K.dark)+rect(e[0]-11,p-4.500,24,9,4,K.pad2)+rect(e[0]-8,p+2.200,18,1.5,.7,'#B3A49B')+rect(x0-4,0,98,6,2.5,K.wood2),box:[-80,-6,60,o.handles?s+58:s+6]}}
// Barils : baril à gauche, échelle ou marche à droite (comme sur les photos du cours)
export const LB={c:[-34,54] as V,r:40,lad:52};
export function ladder():G{const[cx,cy]=LB.c,r=LB.r,L=LB.lad,rung=[20,40,60,80,100].map(y=>circ([L+4,y],3.6,K.wood2)).join(''),arch=(k:number)=>`M${cx-k} -4V${-cy}A${k} ${k} 0 0 1 ${cx+k} ${-cy}V-4Z`;return{back:rect(-10,8,64,5,2,K.wood2)+rect(L,2,8,110,3,K.wood)+rung+rect(L-6,0,22,5,2.5,K.wood2)+`<path d="${arch(r)}" fill="${K.pad}"/><path d="M${cx-r+5} -4V${-cy}A${r-5} ${r-5} 0 0 1 ${cx+r-5} ${-cy}V-4Z" fill="${K.wood}"/>`+rect(cx-r-2,0,2*r+4,5,2.5,K.wood2),front:'',box:[-90,-6,74,114]}}
export function stepBarrel():G{return{back:`<path d="M-62 -2V-10C-62 -30 -46 -42 -24 -42C4 -42 10 -15 24 -15L62 -25V-2Z" fill="${K.pad}"/><path d="M-58 -2V-10C-58 -27 -44 -37.500 -24 -37.500C1 -37.500 6 -10.500 23 -10.500L58 -20V-2Z" fill="${K.wood}"/><rect x="-38" y="-24" width="8" height="14" rx="4" fill="${K.wood2}"/><rect x="-24" y="-24" width="8" height="14" rx="4" fill="${K.wood2}"/>`+rect(-64,0,128,4,2,K.wood2),front:'',box:[-80,-6,80,46]}}
// Petit matériel
export const roller=(x:number,y=11):string=>circ([x,y],11,'#7FA0B5')+circ([x,y],4,'#5F8096');
export const ball=(p:V,r=9):string=>circ(p,r,'#6E93AD')+`<path d="M${n(p[0]-r*.5)} ${n(-p[1]-r*.35)}A${r*.7} ${r*.7} 0 0 1 ${n(p[0]+r*.2)} ${n(-p[1]-r*.65)}" stroke="#A9C3D3" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
export const ring=(p:V,r=15,side=false):string=>side?rect(p[0]-2.5,p[1]-r,5,r*2,2.5,K.dark):`<circle cx="${n(p[0])}" cy="${n(-p[1])}" r="${r}" fill="none" stroke="${K.dark}" stroke-width="3.6"/>`;
export const band=(a:V,b:V,m?:V):string=>`<path d="M${n(a[0])} ${n(-a[1])}${m?`L${n(m[0])} ${n(-m[1])}`:''}L${n(b[0])} ${n(-b[1])}" stroke="#4F8A66" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
export const wall=(x:number):string=>rect(x,0,6,200,1,'#E4D5C8');

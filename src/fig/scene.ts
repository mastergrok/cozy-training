// Compose une scène : appareil + personnage + accessoires, à l'instant t (0 à 1)
import {blend,bounds,draw,solve,add,type Joints,type Pose,type V} from './body';
import {CD,CH,K,RF,ball,band,cadillac,chair,ground,ladder,loop,mat,matTop,reformer,ring,roller,spring,stepBarrel,strap,wall,type G} from './gear';
export type Spec={g?:string;o?:Record<string,unknown>;f?:number;v?:number;k:Pose[];d?:(string|number|V)[][];still?:number;z?:number;cx?:[number,number]};
const SURF:Record<string,number>={mat:5,no:0,mt:0,rf:RF.top+1.5,cd:CD.top,ch:0,lb:0,sb:0};
const ease=(t:number)=>t*t*(3-2*t);
export function poseAt(s:Spec,t:number):Pose{const n=s.k.length;if(n<2)return s.k[0];const u=Math.min(.9999,Math.max(0,t))*(n-1),i=Math.floor(u);return blend(s.k[i],s.k[i+1],ease(u-i))}
const lift=(p:Pose,y:number):Pose=>{const L=(l:Pose['L'])=>l&&!Array.isArray(l)&&l.to?{...l,to:[l.to[0],l.to[1]+y] as V}:l;return{...p,y:p.y==null?undefined:p.y+y,an:p.an?[p.an[0],p.an[1],p.an[2]+y]:undefined,L:L(p.L),R:L(p.R),A:L(p.A),B:L(p.B)}};
const C={skin:'#EDBB98',skinD:'#D9A480',leg:'#5B2B1F',legD:'#84594A',hair:'#33201B',ear:'#D9A17E'};
const g=(d:string|undefined,c:string)=>d?`<path d="${d}" fill="${c}"/>`:'';
export const DEFS='<linearGradient id="fgT" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#EE9F5A"/><stop offset="1" stop-color="#D9663F"/></linearGradient><linearGradient id="fgL" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#77432F"/><stop offset="1" stop-color="#50241A"/></linearGradient>';
function person(J:Joints,f:number,front:boolean){const s=draw(J,f,front),fs=front?C.skin:C.skinD;
  const head=g(s.neck,C.skin)+g(s.bun,C.hair)+g(s.face,C.skin)+g(s.hair,C.hair)+g(s.ear,C.ear)+(s.eye?`<path d="${s.eye}" fill="none" stroke="${C.hair}" stroke-width="1.1" stroke-linecap="round"/>`:'');
  const far=g(s.armB,fs)+g(s.handB,fs)+g(s.footR,fs)+g(s.legR,front?C.leg:C.legD);
  return front?g(s.armA,C.skin)+g(s.handA,C.skin)+far+g(s.footL,C.skin)+g(s.legL,C.leg)+head+g(s.torso,'url(#fgT)')+g(s.hips,C.leg):[far,head+g(s.torso,'url(#fgT)')+g(s.footL,C.skin)+g(s.hips,'url(#fgL)')+g(s.legL,'url(#fgL)'),g(s.armA,C.skin)+g(s.handA,C.skin)]}
const ghost=(J:Joints,f:number,front:boolean)=>{const s=draw(J,f,front);return `<g opacity=".13">${[s.armB,s.legR,s.footR,s.torso,s.hips,s.neck,s.face,s.hair,s.bun,s.legL,s.footL,s.armA,s.handA].map(d=>g(d,'#742D11')).join('')}</g>`};
function gear(s:Spec,p:Pose,J:Joints):G{const q=p.q||{},o=(s.o||{}) as Record<string,never>;switch(s.g){case'rf':return reformer(q.c||0,o);case'cd':return cadillac({...o,ptb:q.pb??null});case'ch':return chair(q.p??30,o);case'lb':return ladder();case'sb':return stepBarrel();case'no':return ground();case'mt':return matTop();default:return mat()}}
const SPR:Record<string,string>={y:K.y,b:K.b,r:K.r,k:K.k};
function deco(s:Spec,J:Joints,y0:number):[string,string]{let b='',a='';const at=(p:string|number|V):V=>Array.isArray(p)?[p[0],p[1]+y0]:p==='riser'?RF.riser:(J as unknown as Record<string,V>)[p as string],md=(u:V,v:V):V=>[(u[0]+v[0])/2,(u[1]+v[1])/2];
  for(const x of s.d||[])switch(x[0]){
    case'strap':b+=strap(at(x[1]),at(x[2]),Number(x[3]||0));a+=x[1]==='haA'||x[1]==='haB'?loop(at(x[1]),Math.atan2(at(x[2])[1]-at(x[1])[1],at(x[2])[0]-at(x[1])[0])*180/Math.PI):'';break;
    case'spring':b+=spring(at(x[2]),at(x[1]),SPR[String(x[3]||'b')]);break;
    case'bar':a+=`<circle cx="${at(x[1])[0].toFixed(1)}" cy="${(-at(x[1])[1]).toFixed(1)}" r="4.600" fill="${K.wood2}"/><circle cx="${at(x[1])[0].toFixed(1)}" cy="${(-at(x[1])[1]).toFixed(1)}" r="1.600" fill="#8A6238"/>`;b+=(x[2]?spring(at(x[2] as V),at(x[1]),SPR[String(x[3]||'b')]):'');break;
    case'ball':b+=ball(x[2]?md(at(x[1]),at(x[2])):at(x[1]),Number(x[3]||9));break;case'ballF':a+=ball(x[2]?md(at(x[1]),at(x[2])):at(x[1]),Number(x[3]||9));break;
    case'ring':a+=ring(x[2]?md(at(x[1]),at(x[2])):at(x[1]),Number(x[3]||15));break;
    case'roller':b+=roller((x[1] as V)[0],(x[1] as V)[1]+y0);break;
    case'band':a+=band(at(x[1]),at(x[2]),x[3]?at(x[3] as V):undefined);break;case'bandB':b+=band(at(x[1]),at(x[2]),x[3]?at(x[3] as V):undefined);break;
    case'wall':b+=wall(Number(x[1]));break;
    case'swing':{const c=add(at(x[1]),90,Number(x[3]||0)),r=Number(x[2]||24);a+=`<g fill="none" stroke="#D5840B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M${c[0]-r} ${-c[1]-r*.6}Q${c[0]} ${-c[1]-r*1.35} ${c[0]+r} ${-c[1]-r*.6}"/><path d="M${c[0]-r+1} ${-c[1]-r*.6-9}L${c[0]-r} ${-c[1]-r*.6}l9 -.500M${c[0]+r-1} ${-c[1]-r*.6-9}L${c[0]+r} ${-c[1]-r*.6}l-9 -.500"/></g>`;break}
    case'breath':{const c=at(x[1]);a+=`<g fill="none" stroke="#D5840B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${[-1,1].map(k=>`<path d="M${c[0]+k*50} ${-c[1]-2}H${c[0]+k*66}M${c[0]+k*60} ${-c[1]-8}l${k*6} 6l${-k*6} 6"/>`).join('')}</g>`;break}
    case'box':b+=`<rect x="${x[1]}" y="${-Number(x[3])}" width="${x[2]}" height="${x[3]}" rx="3" fill="${K.pad2}"/><rect x="${x[1]}" y="${-Number(x[3])}" width="${x[2]}" height="5" rx="2.500" fill="${K.pad}"/>`;break;
    case'belt':{const X=Number(x[1]);a+=`<path d="M${X-5} -40V-84Q${X} -90 ${X+5} -84V-40Z" fill="#3B2A25" opacity=".88"/>`;break}
    case'clock':{const c=at(x[1]);a+=`<g transform="translate(${c[0]+Number(x[2]||0)} ${-c[1]-Number(x[3]||0)})"><circle r="17" fill="#FFFDFA" stroke="#D5840B" stroke-width="2.4"/>${[0,90,180,270].map(d=>`<path d="M0 -13V-10" transform="rotate(${d})" stroke="#742D11" stroke-width="2" stroke-linecap="round"/>`).join('')}<path d="M0 0V-8M0 0H6" stroke="#742D11" stroke-width="2.200" stroke-linecap="round"/></g>`;break}
  }return[b,a]}
const frames=(s:Spec)=>{const y=SURF[s.g||'mat'],f=s.f||1,v=!!s.v;return Array.from({length:s.k.length<2?1:5},(_,i)=>{const p=lift(poseAt(s,i/4),y);return{p,J:solve(p,f,v)}})};
// Cadre 3:2 : serré sur le personnage et l'appareil, sol à environ 85 % de la hauteur
const HAUT=1.5,SOL='<path d="M-900 -18H900V500H-900Z" fill="#F4E6DA"/><path d="M-900 -18H900" stroke="#EAD8C9" stroke-width="1.4"/>';
export function view(s:Spec):[number,number,number,number]{let x0=1e9,x1=-1e9,y1=-1e9;for(const{p,J}of frames(s)){const B=[bounds(J)];if(s.g!=='mat'&&s.g&&s.g!=='no')B.push(gear(s,p,J).box);for(const b of B){x0=Math.min(x0,b[0]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}}
  if(s.cx)[x0,x1]=s.cx;if(s.g==='mt')return[-141,-101,282,188];let w=Math.max(196,x1-x0+22),f=13,h=y1+8;const c=(x0+x1)/2,H=Math.max(h+f,w/HAUT),k=H-h-f;f+=k*.4;w=H*HAUT;return[c-w/2,-(H-f),w,H].map(v=>Math.round(v)) as [number,number,number,number]}
export function scene(s:Spec,t:number,withGhost=false):string{const y=SURF[s.g||'mat'],f=s.f||1,v=!!s.v,p=lift(poseAt(s,t),y),J=solve(p,f,v),G=gear(s,p,J),[db,da]=deco(s,J,y),h=withGhost&&s.k.length>1?ghost(solve(lift(poseAt(s,t>.5?0:1),y),f,v),f,v):'',b=person(J,f,v);
  return(s.g==='mt'?'':SOL)+G.back+db+h+(s.z===1?G.front:'')+(typeof b==='string'?b:s.z===2?b[0]+b[1]+G.front+b[2]:b[0]+b[1]+b[2])+(s.z?'':G.front)+da}
export {CH};

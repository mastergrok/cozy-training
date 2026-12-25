import {memo as keep,useEffect,useMemo,useRef,type MouseEvent as ME} from 'react';
import {close,map,where,type Box,type Depth,type View} from '../fig/anatomy';
// Carte du corps : muscles à toucher. on = choisi, good / bad = réponses d'un jeu
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const Base=keep(({v,l}:{v:View;l:Depth})=><g dangerouslySetInnerHTML={{__html:map(v,l).base}}/>);
export function Body({v,l,zone,on,good,bad,onTap,className}:{v:View;l:Depth;zone:Box;on?:string;good?:string;bad?:string;onTap?:(k:string)=>void;className?:string}){
  const r=useRef<SVGSVGElement>(null),cur=useRef<Box>(zone),z=zone.join(' ');
  useEffect(()=>{const a=cur.current,b=zone;if(a===b||calm()){cur.current=b;r.current!.setAttribute('viewBox',b.join(' '));return}let f=0,t0=0;const go=(t:number)=>{t0||=t;const u=Math.min(1,(t-t0)/380),e=1-(1-u)**3,c=a.map((x,i)=>x+(b[i]-x)*e) as Box;cur.current=c;r.current?.setAttribute('viewBox',c.map(x=>x.toFixed(2)).join(' '));if(u<1)f=requestAnimationFrame(go)};f=requestAnimationFrame(go);return()=>cancelAnimationFrame(f)},[z]);
  const items=useMemo(()=>{const I=map(v,l).items,top=(k:string)=>k&&(k===on||k===good||k===bad)?1:0;return[...I].sort((a,b)=>top(a.k)-top(b.k))},[v,l,on,good,bad]);
  // Au doigt, on cherche le muscle le plus proche du point touché
  const tap=(e:ME)=>{if(!onTap)return;const at=(x:number,y:number)=>document.elementFromPoint(x,y)?.closest('[data-k]')?.getAttribute('data-k')||'';let k=at(e.clientX,e.clientY);for(const d of[7,13])for(let a=0;a<8&&!k;a++)k=at(e.clientX+Math.cos(a*.785)*d,e.clientY+Math.sin(a*.785)*d);if(k)onTap(k)};
  return <svg ref={r} className={'body'+(onTap?' tap':'')+(className?' '+className:'')} viewBox={cur.current.join(' ')} onClick={tap} aria-hidden="true"><Base v={v} l={l}/>{items.map((i,n)=><g key={i.k||'x'+n} data-k={i.k||undefined} className={'mu'+(i.k?i.k===good?' good':i.k===bad?' bad':i.k===on?' on':'':' no')}><path d={i.d}/><path d={i.f}/></g>)}</svg>}
// Vignette d'un muscle (cartes, listes)
export const MusclePic=keep(({k}:{k:string})=>{const[v,l]=where(k);return <Body v={v} l={l} zone={close(k,v,l)} on={k}/>});

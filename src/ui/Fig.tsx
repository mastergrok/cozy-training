import {createContext,useContext,useEffect,useRef,useState,type CSSProperties,type PointerEvent as PE,type RefObject} from 'react';
import {DEFS,scene,view} from '../fig/scene';
import {C} from '../lib/content';
import {t} from '../lib/i18n';
import {Icon} from './bits';
// Dessins des exercices : vignette fixe (pose finale + ombre du départ) et version animée à faire glisser au doigt
export const OpenMove=createContext<(id:string,list?:string[])=>void>(()=>{});
export const useOpen=()=>useContext(OpenMove);
export const FigDefs=()=><svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true" focusable="false"><defs dangerouslySetInnerHTML={{__html:DEFS}}/></svg>;
const memo=new Map<string,[string,string]>();
const still=(id:string)=>{let r=memo.get(id);if(!r&&C.figs[id]){const s=C.figs[id];r=[view(s).join(' '),scene(s,s.still??1,true)];memo.set(id,r)}return r};
let io:IntersectionObserver|undefined;const cb=new WeakMap<Element,()=>void>();
const near=(el:Element,f:()=>void)=>{io??=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){cb.get(e.target)?.();io!.unobserve(e.target)}}),{rootMargin:'500px'});cb.set(el,f);io.observe(el);return()=>io!.unobserve(el)};
export function Still({id}:{id:string}){const r=useRef<HTMLSpanElement>(null),[ok,set]=useState(memo.has(id));useEffect(()=>ok?undefined:near(r.current!,()=>set(true)),[ok]);const s=ok?still(id):null;return <span ref={r} className="fig">{s&&<svg viewBox={s[0]} preserveAspectRatio="xMidYMax meet" aria-hidden="true" dangerouslySetInnerHTML={{__html:s[1]}}/>}</span>}

export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Glisser sur le dessin fait avancer le mouvement ; un simple toucher appelle tap
export function useScrub(at:()=>number,draw:(v:number)=>void,tap:(e:PE<HTMLElement>)=>void,start?:()=>void){
  const d=useRef<{x:number;t:number;on:boolean}|null>(null);
  return{onPointerDown:(e:PE<HTMLElement>)=>{if(!e.button)d.current={x:e.clientX,t:at(),on:false}},
    onPointerMove:(e:PE<HTMLElement>)=>{const c=d.current;if(!c)return;const dx=e.clientX-c.x;if(!c.on&&Math.abs(dx)>7){c.on=true;start?.();e.currentTarget.setPointerCapture(e.pointerId)}if(c.on)draw(Math.min(1,Math.max(0,c.t+dx/(e.currentTarget.clientWidth*.62))))},
    onPointerUp:(e:PE<HTMLElement>)=>{const c=d.current;d.current=null;if(c&&!c.on)tap(e)},onPointerCancel:()=>{d.current=null}}}
// Rail du Reformer : le chariot étire le ressort
export const Rail=({rg,label,stops=[],onDraw}:{rg:RefObject<HTMLInputElement|null>;label:string;stops?:number[];onDraw:(v:number)=>void})=><div className="rail"><i className="coil-run"/>{stops.map(s=><i key={s} className="stop" style={{'--at':s} as CSSProperties}/>)}<input ref={rg} type="range" min="0" max="1000" defaultValue="0" aria-label={label} onChange={e=>onDraw(+e.target.value/1000)}/></div>;
export const slide=(rg:HTMLInputElement|null,v:number)=>{if(rg){rg.value=String(Math.round(v*1000));rg.parentElement!.style.setProperty('--v',v.toFixed(4))}};
const GO=1500,HOLD=420;
export function Motion({id,bare}:{id:string;bare?:boolean}){
  const s=C.figs[id],svg=useRef<SVGSVGElement>(null),rg=useRef<HTMLInputElement>(null),T=useRef(0),U=useRef(0),[play,setPlay]=useState(()=>!calm());
  const n=Math.max(1,s.k.length-1);
  const draw=(v:number)=>{T.current=v;if(svg.current)svg.current.innerHTML=scene(s,v);slide(rg.current,v)};
  useEffect(()=>{draw(0);U.current=0;setPlay(!calm())},[id]);
  useEffect(()=>{if(!play)return;let r=0,last=0,shown=0;const len=GO*n,per=2*(len+HOLD);U.current=T.current*len;
    const f=(now:number)=>{r=requestAnimationFrame(f);if(!last)last=now;U.current=(U.current+Math.min(60,now-last))%per;last=now;if(now-shown<15)return;shown=now;const u=U.current,v=u<len?u/len:u<len+HOLD?1:u<2*len+HOLD?1-(u-len-HOLD)/len:0;draw(v)};
    r=requestAnimationFrame(f);return()=>cancelAnimationFrame(r)},[play,id]);
  const hand=useScrub(()=>T.current,draw,()=>setPlay(p=>!p),()=>setPlay(false));
  return <div className="motion"><div className="stage" {...hand}><svg ref={svg} viewBox={view(s).join(' ')} preserveAspectRatio="xMidYMax meet" aria-hidden="true"/></div>
    {!bare&&<div className="scrub"><button className="icon" onClick={()=>setPlay(!play)} aria-label={play?t('暫停','Pause'):t('播放','Lire')}>{play?Icon.pause:Icon.play}</button>
      <Rail rg={rg} label={t('動作進度','Avancement du mouvement')} stops={s.k.slice(1,-1).map((_,i)=>(i+1)/n)} onDraw={v=>{setPlay(false);draw(v)}}/></div>}</div>}

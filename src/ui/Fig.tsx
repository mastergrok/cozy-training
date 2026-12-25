import {createContext,useContext,useEffect,useRef,useState,type PointerEvent as PE} from 'react';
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

const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,GO=1500,HOLD=420;
export function Motion({id,bare}:{id:string;bare?:boolean}){
  const s=C.figs[id],svg=useRef<SVGSVGElement>(null),box=useRef<HTMLDivElement>(null),rg=useRef<HTMLInputElement>(null),T=useRef(0),U=useRef(0),drag=useRef<{x:number;t:number;on:boolean}|null>(null),[play,setPlay]=useState(()=>!calm());
  const n=Math.max(1,s.k.length-1);
  const draw=(v:number)=>{T.current=v;if(svg.current)svg.current.innerHTML=scene(s,v);if(rg.current){rg.current.value=String(Math.round(v*1000));box.current!.style.setProperty('--v',v.toFixed(4))}};
  useEffect(()=>{draw(0);U.current=0;setPlay(!calm())},[id]);
  useEffect(()=>{if(!play)return;let r=0,last=0,shown=0;const len=GO*n,per=2*(len+HOLD);U.current=T.current*len;
    const f=(now:number)=>{r=requestAnimationFrame(f);if(!last)last=now;U.current=(U.current+Math.min(60,now-last))%per;last=now;if(now-shown<15)return;shown=now;const u=U.current,v=u<len?u/len:u<len+HOLD?1:u<2*len+HOLD?1-(u-len-HOLD)/len:0;draw(v)};
    r=requestAnimationFrame(f);return()=>cancelAnimationFrame(r)},[play,id]);
  const down=(e:PE)=>{if(e.button)return;drag.current={x:e.clientX,t:T.current,on:false}},
    move=(e:PE<HTMLElement>)=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x;if(!d.on&&Math.abs(dx)>7){d.on=true;setPlay(false);e.currentTarget.setPointerCapture(e.pointerId)}if(d.on)draw(Math.min(1,Math.max(0,d.t+dx/(e.currentTarget.clientWidth*.62))))},
    up=()=>{const d=drag.current;drag.current=null;if(d&&!d.on)setPlay(p=>!p)};
  return <div className="motion" ref={box}><div className="stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null}}><svg ref={svg} viewBox={view(s).join(' ')} preserveAspectRatio="xMidYMax meet" aria-hidden="true"/></div>
    {!bare&&<div className="scrub"><button className="icon" onClick={()=>setPlay(!play)} aria-label={play?t('暫停','Pause'):t('播放','Lire')}>{play?Icon.pause:Icon.play}</button>
      <div className="rail"><i className="coil-run"/>{s.k.length>2&&s.k.slice(1,-1).map((_,i)=><i key={i} className="stop" style={{'--at':(i+1)/n} as React.CSSProperties}/>)}<input ref={rg} type="range" min="0" max="1000" defaultValue="0" aria-label={t('動作進度','Avancement du mouvement')} onChange={e=>{setPlay(false);draw(+e.target.value/1000)}}/></div></div>}</div>}

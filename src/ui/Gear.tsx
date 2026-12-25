import {memo as keep,useEffect,useLayoutEffect,useRef,type CSSProperties,type PointerEvent as PE} from 'react';
import {canMove,gearView,rig,type Gear as G} from '../fig/parts';
import {t} from '../lib/i18n';
import {Rail,calm,slide,useScrub} from './Fig';
// Appareil à toucher : chaque pièce est un groupe [data-k]. on = choisie, good / bad = réponses d'un jeu
const all=(P:[string,string][])=>P.map(([k,d])=>k?`<g data-k="${k}">${d}</g>`:`<g>${d}</g>`).join(''),only=(P:[string,string][],k:string)=>P.filter(x=>x[0]===k).map(x=>x[1]).join('');
export const GearPic=keep(({g}:{g:G})=><svg viewBox={gearView(g).join(' ')} aria-hidden="true" dangerouslySetInnerHTML={{__html:rig(g).P.map(x=>x[1]).join('')}}/>);
export function Gear({g,on,good,bad,onTap,pins,tags,slider}:{g:G;on?:string;good?:string;bad?:string;onTap?:(k:string)=>void;pins?:boolean;tags?:string[];slider?:boolean}){
  const box=useRef<HTMLDivElement>(null),base=useRef<SVGSVGElement>(null),rg=useRef<HTMLInputElement>(null),T=useRef(0),nudge=useRef(0),v=gearView(g),vb=v.join(' ');
  const hi=([['on',on],['good',good],['bad',bad]] as [string,string|undefined][]).filter((x):x is [string,string]=>!!x[1]);
  const put=(e:HTMLElement,[x,y]:[number,number])=>{e.style.left=(x-v[0])/v[2]*100+'%';e.style.top=(y-v[1])/v[3]*100+'%'};
  const draw=(u:number)=>{T.current=u;const r=rig(g,u),b=box.current;if(!b)return;base.current!.innerHTML=all(r.P);
    b.querySelectorAll<SVGSVGElement>('svg[data-h]').forEach(s=>{s.innerHTML=only(r.P,s.dataset.h!)});
    b.querySelectorAll<HTMLElement>('[data-p]').forEach(e=>put(e,r.pin[e.dataset.p!]));
    if(on)b.querySelectorAll<HTMLElement>('[data-t]').forEach(e=>{const p=r.tag?.[on]?.[+e.dataset.t!];if(p)put(e,p)});slide(rg.current,u)};
  useLayoutEffect(()=>{draw(T.current)});
  // Petit aller-retour à l'ouverture, pour montrer que ça bouge
  useEffect(()=>{T.current=0;draw(0);if(!slider||calm()||!canMove(g))return;let t0=0;const f=(n:number)=>{t0||=n;const u=Math.min(1,(n-t0)/1500);draw(.42*Math.sin(Math.PI*u)**2);if(u<1)nudge.current=requestAnimationFrame(f)};nudge.current=requestAnimationFrame(f);return()=>cancelAnimationFrame(nudge.current)},[g]);
  const stop=()=>cancelAnimationFrame(nudge.current);
  const tap=(e:PE)=>{if(!onTap)return;const b=box.current!.getBoundingClientRect(),s=b.width/v[2],P=rig(g,T.current).pin;let k='',d=1e9;for(const x in P){const q=Math.hypot((P[x][0]-v[0])*s+b.left-e.clientX,(P[x][1]-v[1])*s+b.top-e.clientY);if(q<d){d=q;k=x}}
    if(d<15)return onTap(k);const at=(x:number,y:number)=>document.elementFromPoint(x,y)?.closest('[data-k]')?.getAttribute('data-k')||'';let h=at(e.clientX,e.clientY);for(const r of[7,13])for(let a=0;a<8&&!h;a++)h=at(e.clientX+Math.cos(a*.785)*r,e.clientY+Math.sin(a*.785)*r);if(h||d<34)onTap(h||k)};
  const hand=useScrub(()=>T.current,u=>canMove(g)&&draw(u),tap,stop);
  return <><div className="stage rigs" {...hand}><div ref={box} className={'rig'+(hi.length?' dim':'')+(onTap?' tap':'')+(on&&tags?.length?' tagged':'')} style={{aspectRatio:`${v[2]}/${v[3]}`,'--r':v[2]/v[3]} as CSSProperties}><svg ref={base} viewBox={vb} aria-hidden="true"/>
      {hi.map(([c,k])=><svg key={c+k} className={'hi '+c} data-h={k} viewBox={vb} aria-hidden="true"/>)}
      {pins&&Object.keys(rig(g).pin).map(k=><i key={k} className={'pin'+(k===on||k===good||k===bad?' off':'')} data-p={k}/>)}
      {on&&tags?.map((x,i)=><b key={x} className="tag" data-t={i}>{x}</b>)}</div></div>
    {slider&&canMove(g)&&<div className="scrub solo"><Rail rg={rg} label={{rf:t('滑床的位置','Position du chariot'),cd:t('推桿的位置','Position de la barre'),ch:t('踏板的位置','Position des pédales'),lb:t('桶和梯子的距離','Écart entre baril et échelle'),sb:''}[g]} onDraw={u=>{stop();draw(u)}}/></div>}</>}

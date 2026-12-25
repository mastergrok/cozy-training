import {useRef,useState} from 'react';
import {C,gname,psrc} from '../lib/content';
import {t,tt} from '../lib/i18n';
import type {Gear as G} from '../fig/parts';
import {Gear,GearPic} from '../ui/Gear';
import {go} from '../ui/bits';
export const Swatch=({s}:{s:string[][]})=><ul className="swatch">{s.map(([c,z,f])=><li key={c+z}><i style={{background:c}}/>{t(z,f)}</li>)}</ul>;
export function Gears(){
  const[g,setG]=useState<G>(()=>(sessionStorage.getItem('cozy.gear') as G)||'rf'),[k,setK]=useState(''),top=useRef<HTMLDivElement>(null),m=C.gear.find(x=>x.k===g)!,p=m.P.find(x=>x.k===k);
  const pick=(x:string)=>{setK(x);const y=top.current!.getBoundingClientRect().top;if(y<0||y>innerHeight*.4)scrollTo({top:scrollY+y-12,behavior:'smooth'})};
  return <div className="atlas"><div className="map"><nav className="kinds" aria-label={t('器材','Appareil')}>{C.gear.map(x=><button key={x.k} aria-pressed={x.k===g} onClick={()=>{setG(x.k);setK('');sessionStorage.setItem('cozy.gear',x.k)}}><GearPic g={x.k}/><span>{gname(x)[0]}</span></button>)}</nav>
      <div ref={top}><Gear key={g} g={g} on={k} onTap={setK} pins slider tags={p?.tag?.map(x=>t(x[0],x[1]))}/></div></div>
    <div className="side"><div className="tell" role="status">{p?<><h2>{gname(p)[0]}<small lang={t('en','')||undefined}>{gname(p)[1]}</small></h2><p>{tt(p.t)}</p>{p.sw&&<Swatch s={p.sw}/>}<p className="src">{psrc(p.s)}</p></>:<><h2>{gname(m)[0]}<small>{gname(m)[1]}</small></h2><p>{tt(m.t)}</p><p className="soft">{t('點一下部位看說明，左右拉讓它動。','Touche une pièce pour la lire. Fais glisser pour la voir bouger.')}</p></>}</div>
      <button className="quiz-me" onClick={()=>go('look/gear/'+g)}>{t(`考我「${m.z}」的部位`,`Teste-moi : ${m.f}`)}</button>
      <section className="names"><h3>{t('部位','Pièces')}</h3><div>{m.P.map(x=><button key={x.k} aria-pressed={x.k===k} onClick={()=>pick(x.k)}>{gname(x)[0]}</button>)}</div></section></div></div>}

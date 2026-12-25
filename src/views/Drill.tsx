import {useState} from 'react';
import {C,focus,level,mod,move,today} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {drawThree,people,pf,uid,type Person} from '../lib/study';
import {flush,put} from '../lib/store';
import {Focus,Seg,go} from '../ui/bits';
import {Still,useOpen} from '../ui/Fig';
import {useTick} from './Practice';
type D={who:string;c:number;mv:string[];see:boolean;pts:number[];good:string;fix:string;max:number;len:number;left:number;run:number};
const K='cozy.drill',none=()=>[-1,-1,-1,-1,-1,-1];
const mmss=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export function Drill({me}:{me:Person}){
  const open=useOpen(),P=people(),of=(id:string)=>P.find(p=>p.id===id)||me;
  const draw=(who:string,max:number)=>({mv:drawThree(of(who).p,max),c:Math.floor(Math.random()*C.cases.length),see:false});
  const[d,setD]=useState<D>(()=>{try{const o=JSON.parse(sessionStorage.getItem(K)||'null') as D|null;if(o&&o.mv.every(i=>move[i]))return o}catch{}const who=(P.find(p=>p.id!==me.id)||me).id;return{who,max:2,...draw(who,2),pts:none(),good:'',fix:'',len:20,left:1200,run:0}}),[saved,setSaved]=useState('');
  const up=(x:Partial<D>)=>{const n={...d,...x};setD(n);setSaved('');try{sessionStorage.setItem(K,JSON.stringify(n))}catch{}};
  useTick(!!d.run);const left=d.run?Math.max(0,Math.round((d.run-Date.now())/1000)):d.left,sum=d.pts.reduce((a,b)=>a+Math.max(0,b),0),all=d.pts.every(p=>p>=0),c=C.cases[d.c],who=of(d.who);
  const save=()=>{put(pf(d.who),'p:'+uid(),{d:today(),by:me.id,pts:d.pts,c:d.c,mv:d.mv,good:d.good.trim(),fix:d.fix.trim()});flush();up({pts:none(),good:'',fix:'',left:d.len*60,run:0,...draw(d.who,d.max)});setSaved(t(`${sum} 分，已存到 ${who.n} 的進度`,`${sum}/30 enregistré dans le suivi de ${who.n}`));scrollTo(0,0)};
  return <Focus onClose={()=>go('practice')} mid={<b>{t('術科','Pratique')}</b>} right={<span className={d.run&&left<60?'num late':'num'} role="timer">{mmss(left)}</span>}
    foot={<div className="two"><button onClick={()=>up(d.run?{left,run:0}:{run:Date.now()+(left||d.len*60)*1000})}>{d.run?t('暫停計時','Pause'):t('開始計時','Lancer le chrono')}</button><button className="go" disabled={!all} onClick={save}>{all?t(`存成績 ${sum}/30`,`Enregistrer ${sum}/30`):t('先給完 6 項分數','Note les 6 critères')}</button></div>}>
    {saved&&<p className="saved" role="status">{saved}</p>}
    <div className="drill"><section><div className="ctl"><Seg label={t('考生','Candidate')} wrap value={d.who} onChange={v=>up({who:v,...draw(v,d.max)})} options={P.map(p=>[p.id,p.n])}/>
      <Seg label={t('級別','Niveau')} value={d.max} onChange={v=>up({max:v,...draw(d.who,v)})} options={[[2,t('初級到中級','Jusqu’à intermédiaire')],[4,t('全部級別','Tous niveaux')]]}/>
      <Seg label={t('時間','Durée')} value={d.len} onChange={v=>up({len:v,left:v*60,run:0})} options={[15,20,25,50].map(m=>[m,t(`${m} 分`,`${m} min`)] as [number,string])}/></div>
      <div className="client"><h1>{c[0]}</h1><p className="en" lang="en">{c[1]}</p>{d.see&&<p className="hint">{c[2]}<span className="en" lang="en">{c[3]}</span></p>}</div>
      <ol className="three">{d.mv.map(i=>{const m=move[i];return <li key={i} className={d.see?'see':''}>{d.see&&<button className="pic" onClick={()=>open(i,d.mv)} aria-label={t(`看 ${m.z} 的動畫`,`Voir ${m.e}`)}><Still id={i}/></button>}<div><span className="soft">{t(`${mod(m.m)}，${level(m.l)}`,`${mod(m.m)}, ${level(m.l).toLowerCase()}`)}</span><h2>{m.z}</h2><p className="en" lang="en">{m.e}</p>{d.see&&<p>{t('重點：','Travaille : ')}{focus(m)}</p>}</div></li>})}</ol>
      <div className="acts"><button onClick={()=>up(draw(d.who,d.max))}>{t('重新抽','Nouveau tirage')}</button><button onClick={()=>up({see:!d.see})}>{d.see?t('藏起提示','Masquer les conseils'):t('看提示','Voir les conseils')}</button></div>{d.see&&<p className="note">{tt(C.notes.case)}</p>}</section>
    <section className="crit"><h2>{t('評分','Notation')}<span className="num">{sum}<small>/30</small></span></h2><p className="soft">{t('0 沒做，1 有危險或做錯，3 可以，5 考試水準。目標 24 分。','0 non fait, 1 dangereux ou faux, 3 correct, 5 niveau examen. Objectif 24.')}</p>
      {C.crit.map((r,i)=><fieldset key={i}><legend>{t(r[0],r[1])}</legend><p className="soft">{t(r[2],r[3])}</p><div className="pts">{[0,1,2,3,4,5].map(v=><button key={v} type="button" aria-pressed={d.pts[i]===v} onClick={()=>up({pts:d.pts.map((x,j)=>j===i?v:x)})}>{v}</button>)}</div></fieldset>)}
      <label>{t('做得好的 1 件事','1 point fort')}<input value={d.good} onChange={e=>up({good:e.target.value})}/></label><label>{t('要改的 2 件事','2 points à corriger')}<input value={d.fix} onChange={e=>up({fix:e.target.value})}/></label></section></div></Focus>}

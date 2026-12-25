import {useEffect,useState,type ReactNode} from 'react';
import {C,EXMODS,block,focus,gname,mod,move,muscle,names,today,type Move} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {movesOf,pf,shuffle,type Person} from '../lib/study';
import {flush,get,put} from '../lib/store';
import {ZONE,close,where,zoneOf} from '../fig/anatomy';
import type {Gear as G} from '../fig/parts';
import {Body,MusclePic} from '../ui/Body';
import {Motion,Still,useOpen} from '../ui/Fig';
import {Gear} from '../ui/Gear';
import {Focus,go} from '../ui/bits';
// Jeux en images : reconnaître l'exercice, trouver ou nommer le muscle, trouver ou nommer la pièce
export type Kind='fig'|'mus'|'gear';
type Q={t:Kind;k:string;g?:G;o?:string[]}; // o = 4 choix ; sans o, il faut toucher le dessin
type Last={s:number;d:string;n:number};
export const last=(w:string,k:Kind)=>get<Last>(pf(w),'g:'+k);
const N=10,done=()=>{const b=block();return new Set(C.sess.filter(s=>s.n<=b).flatMap(s=>s.r.map(r=>r[0])))};
const words=(e:string)=>new Set((e.toLowerCase().replace(/^(long box|short box|step barrel:|ladder barrel:)/,'').match(/[a-z]{4,}/g)||[]).filter(x=>!/^(single|double|series|with|from|facing|advanced|seated|sitting|standing|kneeling|prep|legs?|arms?)$/.test(x)));
const near=(a:Move,b:Move)=>{const w=words(a.e);return a.z===b.z||[...words(b.e)].some(x=>w.has(x))||JSON.stringify(C.figs[a.id])===JSON.stringify(C.figs[b.id])};
function figs(me:Person,r:string):Q[]{const all=movesOf(me.p),D=done(),L=EXMODS.includes(r)?all.filter(m=>m.m===r):r==='all'?all:all.filter(m=>D.has(m.m));
  return shuffle(L).slice(0,N).map(m=>{const o:Move[]=[],pre=(x:Move)=>x.m+x.e.split(':')[0].replace(/^(Step|Ladder) Barrel$|.*/,'$1');for(const x of[...shuffle(all.filter(x=>pre(x)===pre(m))),...shuffle(all.filter(x=>x.m===m.m)),...shuffle(all)]){if(o.length===3)break;if(x.id!==m.id&&!near(m,x)&&!o.some(y=>near(x,y)))o.push(x)}return{t:'fig',k:m.id,o:shuffle([m.id,...o.map(x=>x.id)])}})}
function muscles(r:string):Q[]{const b=Math.max(4,block()),ok=new Set(C.cards.filter(c=>c.mus&&(r!=='auto'||c.b<=b)).map(c=>c.id)),L=C.mus.filter(m=>ok.has(m.c));
  return shuffle(L).slice(0,N).map((m,i)=>{if(i%2)return{t:'mus',k:m.k};const z=zoneOf(m.k,...where(m.k)),near=shuffle(C.mus.filter(x=>x.k!==m.k&&zoneOf(x.k,...where(x.k))===z)),far=shuffle(C.mus.filter(x=>x.k!==m.k&&!near.includes(x)));return{t:'mus',k:m.k,o:shuffle([m.k,...[...near,...far].slice(0,3).map(x=>x.k)])}})}
const mine=(me:Person)=>C.gear.filter(x=>me.p==='A'||x.k==='rf');
function pieces(me:Person,r:string):Q[]{const D=done(),A=mine(me),M=A.some(x=>x.k===r)?A.filter(x=>x.k===r):A.filter(x=>r==='all'||x.k==='rf'||(x.k==='cd'?D.has('TT'):x.k==='ch'?D.has('CH'):D.has('BA')));
  return shuffle(M.flatMap(m=>m.P.map(p=>({m,p})))).slice(0,N).map(({m,p},i)=>{if(i%2)return{t:'gear',g:m.k,k:p.k};const o:string[]=[p.k],seen=new Set([p.z]);for(const x of shuffle(m.P)){if(o.length===4)break;if(!seen.has(x.z)){seen.add(x.z);o.push(x.k)}}return{t:'gear',g:m.k,k:p.k,o:shuffle(o)}})}
const make=(k:Kind,me:Person,r:string)=>k==='fig'?figs(me,r):k==='mus'?muscles(r):pieces(me,r);
const piece=(g:G,k:string)=>C.gear.find(x=>x.k===g)!.P.find(x=>x.k===k)!;
const label=(q:Q,k:string):[string,string]=>q.t==='fig'?names(move[k]):q.t==='mus'?names(muscle[k]):gname(piece(q.g!,k));
const why=(q:Q)=>q.t==='fig'?`${mod(move[q.k].m)}${t('，',', ')}${focus(move[q.k])}`:q.t==='mus'?t(muscle[q.k].a,muscle[q.k].ae):tt(piece(q.g!,q.k).t);
export function Look({me,kind,range}:{me:Person;kind:Kind;range:string}){
  const open=useOpen(),[qs,setQs]=useState(()=>make(kind,me,range)),[i,setI]=useState(0),[a,setA]=useState(''),[miss,setMiss]=useState<Q[]>([]),[score,setScore]=useState<number|null>(null),[again,setAgain]=useState(false);
  const q=qs[i],n=qs.length,ok=a===q?.k,back=()=>{flush();go(EXMODS.includes(range)||C.gear.some(x=>x.k===range)||range==='atlas'?'moves/'+({fig:'',mus:'muscles',gear:'gear'} as const)[kind]:'practice')};
  const answer=(k:string)=>{if(a)return;setA(k);if(k!==q.k)setMiss([...miss,q])};
  const next=()=>{if(i+1<n){setI(i+1);setA('')}else{const s=Math.round((n-miss.length)/n*100);if(!again&&n>=5)put(pf(me.id),'g:'+kind,{s,d:today(),n} satisfies Last);setScore(s);flush()}scrollTo(0,0)};
  const run=(L:Q[],re:boolean)=>{setQs(L);setAgain(re);setI(0);setA('');setMiss([]);setScore(null);scrollTo(0,0)};
  useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.metaKey||e.ctrlKey||e.altKey||score!==null||!q||document.querySelector('dialog[open]'))return;if(!a&&q.o&&/^[1-4]$/.test(e.key)&&q.o[+e.key-1])answer(q.o[+e.key-1]);else if(a&&e.key==='Enter'){e.preventDefault();next()}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)});
  if(score!==null)return <Focus onClose={back}><div className="end"><p className="score num">{n-miss.length}<small>/{n}</small></p><h1>{miss.length?t('再看一次這幾個','À revoir'):t('全部答對','Sans faute')}</h1>
    {miss.length>0&&<ul className="missed">{miss.map((m,j)=>{const[x,y]=label(m,m.k),pic:ReactNode=m.t==='fig'?<Still id={m.k}/>:m.t==='mus'?<span className="fig"><MusclePic k={m.k}/></span>:<Gear g={m.g!} on={m.k}/>;return <li key={j}>{m.t==='fig'?<button className="pic" onClick={()=>open(m.k,miss.map(z=>z.k))} aria-label={x}>{pic}</button>:<div className="pic">{pic}</div>}<div><h2>{x}</h2><p className="en" lang={t('en','zh-Hant-TW')}>{y}</p><p>{why(m)}</p></div></li>})}</ul>}
    <div className="acts">{miss.length>0&&<button onClick={()=>run(shuffle(miss),true)}>{t(`重考錯的 ${miss.length} 題`,miss.length>1?`Refaire les ${miss.length} ratés`:'Refaire le raté')}</button>}<button onClick={()=>run(make(kind,me,range),false)}>{t('再來 10 題','10 de plus')}</button><button className="go" onClick={back}>{t('結束','Fermer')}</button></div></div></Focus>;
  if(!q)return <Focus onClose={back}><div className="end"><h1>{t('這個範圍沒有題目','Rien à cet endroit')}</h1></div></Focus>;
  const[x,y]=label(q,q.k),[v,l]=q.t==='mus'?where(q.k):['f' as const,1 as const],see=a?undefined:q.k;
  const title=q.o?q.t==='fig'?t('這是哪個動作？','Quel est cet exercice ?'):q.t==='mus'?t('這是哪條肌肉？','Quel est ce muscle ?'):t('這個部位叫什麼？','Comment s’appelle cette pièce ?'):<>{t('點出','Touche ')}<b>{x}</b><small lang={t('en','')||undefined}>{y}</small></>;
  return <Focus onClose={back} mid={<span className="steps" role="img" aria-label={`${i+1}/${n}`}>{qs.map((_,j)=><i key={j} className={(j<i||(j===i&&a)?'on':'')+(j===i?' cur':'')}/>)}</span>} right={<span className="num">{i+1}/{n}</span>} foot={a?<button className="go" onClick={next}>{i+1<n?t('下一題','Suivant'):t('看成績','Voir le résultat')}</button>:null}>
    <article className="look" key={`${i}${q.k}`}><h1 className="ask">{title}</h1>
      {q.t==='fig'?<Motion id={q.k} bare/>:q.t==='mus'?<div className={q.o?'stage see':'stage see tap'}><Body v={v} l={l} zone={q.o?close(q.k,v,l):ZONE[zoneOf(q.k,v,l)]} on={q.o?see:undefined} good={a?q.k:undefined} bad={a&&!ok&&!q.o?a:undefined} onTap={q.o||a?undefined:answer}/></div>
        :<Gear g={q.g!} on={q.o?see:undefined} good={a?q.k:undefined} bad={a&&!ok&&!q.o?a:undefined} pins={!q.o} onTap={q.o||a?undefined:answer}/>}
      {q.o&&<div className={q.t==='fig'?'opts':'opts duo'}>{q.o.map(k=>{const[p,s]=label(q,k);return <button key={k} lang={q.t==='gear'?undefined:t('zh-Hant-TW','en')} disabled={!!a} className={a?k===q.k?'yes':k===a?'no':'dim':''} onClick={()=>answer(k)}>{p}<span className="en" lang={t('en','zh-Hant-TW')}>{s}</span></button>})}</div>}
      {a&&<div className="tip-box" role="status"><p className={ok?'ok':'bad'}>{ok?t('答對了','Juste'):t(`你選的是${label(q,a)[0]}`,`Tu as choisi : ${label(q,a)[0]}`)}</p><p>{!ok&&<b>{x}{t('：',' : ')}</b>}{why(q)}</p></div>}</article></Focus>}

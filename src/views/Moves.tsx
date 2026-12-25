import {useState} from 'react';
import {EXMODS,inPath,level,mod,type Move} from '../lib/content';
import {t} from '../lib/i18n';
import {moveBits,moveCount,movesOf,setBits,type Person} from '../lib/study';
import {Bar} from '../ui/Reformer';
const K=()=>[[1,t('會做','Je le fais')],[2,t('會教','Je l’enseigne')],[4,t('會改','Je l’adapte')]] as [number,string][];
export function Rows({me,L,where}:{me:Person;L:Move[];where?:boolean}){
  return <ul className="moves">{L.map(m=>{const b=moveBits(me.id,m.id);return <li key={m.id}><div><h3>{m.z}</h3><p className="en" lang="en">{m.e}</p><p className="soft">{where?t(`${mod(m.m)}，${level(m.l)}。`,`${mod(m.m)}, ${level(m.l).toLowerCase()}. `):t(`${level(m.l)}。`,`${level(m.l)}. `)}{m.f}</p></div>
    <div className="tri" role="group" aria-label={m.z}>{K().map(([v,n])=><button key={v} aria-pressed={!!(b&v)} aria-label={n} onClick={()=>setBits(me.id,m.id,b&v?b&(v-1):b|v|(v-1))}>{t(n.slice(-1),n)}</button>)}</div></li>})}</ul>}
export function Moves({me}:{me:Person}){
  const[m,setM]=useState(()=>sessionStorage.getItem('cozy.mod')||'M1'),[q,setQ]=useState(''),[only,setOnly]=useState(false);
  const all=movesOf(me.p),ms=EXMODS.filter(x=>inPath(me.p)({m:x})),cur=ms.includes(m)?m:'M1',f=q.trim().toLowerCase();
  let L=f?all.filter(x=>(x.z+' '+x.e).toLowerCase().includes(f)):all.filter(x=>x.m===cur);if(only)L=L.filter(x=>!(moveBits(me.id,x.id)&2));
  const n=moveCount(me);
  return <><h1 className="title">{t('動作','Exercices')}</h1>
    <ul className="sum">{K().map(([v,l],i)=><li key={v}><span>{l}</span><Bar v={n[i]} max={all.length} label={`${l} ${n[i]}/${all.length}`} tone={['#E3AE1B','#C9681F','#742D11'][i]}/><b className="num">{n[i]}<small>/{all.length}</small></b></li>)}</ul>
    <p className="note">{t('會做：自己做得標準。會教：不看講義教得出來。會改：能退階、進階，也知道誰不該做。','Je le fais : exécution propre. Je l’enseigne : sans les PDF. Je l’adapte : versions plus faciles, plus dures, et à qui l’éviter.')}</p>
    <div className="tools"><input type="search" placeholder={t('搜尋中文或英文動作名','Chercher, en chinois ou en anglais')} aria-label={t('搜尋動作','Chercher un exercice')} value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="chip" aria-pressed={only} onClick={()=>setOnly(!only)}>{t('只看還不會教的','Pas encore enseignés')}</button></div>
    {!f&&<nav className="mods" aria-label={t('講義','Module')}>{ms.map(x=>{const l=all.filter(y=>y.m===x),k=moveCount(me,l)[1];return <button key={x} aria-pressed={x===cur} onClick={()=>{setM(x);sessionStorage.setItem('cozy.mod',x)}}>{mod(x)}<small>{k}/{l.length}</small></button>})}</nav>}
    {L.length?<Rows me={me} L={L} where={!!f}/>:<p className="empty">{f?t('找不到這個動作。','Aucun exercice à ce nom.'):t('這份講義的動作你都會教了。','Tu enseignes déjà tous ceux de ce module.')}</p>}</>}

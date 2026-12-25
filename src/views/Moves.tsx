import {useEffect,useRef,useState} from 'react';
import {EXMODS,focus,inPath,level,mod,move,names,type Move} from '../lib/content';
import {t} from '../lib/i18n';
import {moveBits,moveCount,movesOf,setBits,type Person} from '../lib/study';
import {Bar} from '../ui/Reformer';
import {Motion,Still,useOpen} from '../ui/Fig';
import {Icon,Seg,go} from '../ui/bits';
import {Muscles} from './Muscles';
import {Gears} from './Gears';
const K=()=>[[1,t('會做','Je le fais'),t('做','F')],[2,t('會教','Je l’enseigne'),t('教','E')],[4,t('會改','Je l’adapte'),t('改','A')]] as [number,string,string][];
const flip=(me:Person,id:string,v:number)=>{const b=moveBits(me.id,id);setBits(me.id,id,b&v?b&(v-1):b|v|(v-1))};
export function Tri({me,id,big}:{me:Person;id:string;big?:boolean}){const b=moveBits(me.id,id);return <div className={big?'tri lg':'tri'} role="group" aria-label={move[id].z}>{K().map(([v,n,s])=><button key={v} aria-pressed={!!(b&v)} aria-label={n} onClick={()=>flip(me,id,v)}>{big?n:s}</button>)}</div>}
const alt=()=>t('en','zh-Hant-TW');
const Nm=({m}:{m:Move})=>{const[a,b]=names(m);return <><h3>{a}</h3><span className="en" lang={alt()}>{b}</span></>};
export function Rows({me,L,where}:{me:Person;L:Move[];where?:boolean}){
  const open=useOpen(),ids=L.map(m=>m.id);
  return <ul className="moves">{L.map(m=><li key={m.id}><button className="see" onClick={()=>open(m.id,ids)}><Still id={m.id}/><Nm m={m}/><span className="soft">{where&&`${mod(m.m)}${t('，',', ')}`}{where?level(m.l).toLowerCase():level(m.l)}</span></button><Tri me={me} id={m.id}/></li>)}</ul>}
// Onglet illustré : exercices, muscles, appareils
export function Atlas({me,tab}:{me:Person;tab?:string}){const a=tab==='muscles'||tab==='gear'?tab:'';
  return <><h1 className="sr">{t('圖鑑','Atlas')}</h1><Seg label={t('圖鑑','Atlas')} value={a} onChange={x=>go(x?'moves/'+x:'moves')} options={[['',t('動作','Exercices')],['muscles',t('肌肉','Muscles')],['gear',t('器材','Appareils')]]}/>{a==='muscles'?<Muscles/>:a==='gear'?<Gears/>:<Moves me={me}/>}</>}
function Moves({me}:{me:Person}){
  const[m,setM]=useState(()=>sessionStorage.getItem('cozy.mod')||'M1'),[q,setQ]=useState(''),[only,setOnly]=useState(false);
  const all=movesOf(me.p),ms=EXMODS.filter(x=>inPath(me.p)({m:x})),cur=ms.includes(m)?m:'M1',f=q.trim().toLowerCase();
  let L=f?all.filter(x=>(x.z+' '+x.e).toLowerCase().includes(f)):all.filter(x=>x.m===cur);if(only)L=L.filter(x=>!(moveBits(me.id,x.id)&2));
  const n=moveCount(me);
  return <><ul className="sum">{K().map(([v,l],i)=><li key={v}><span>{l}</span><Bar v={n[i]} max={all.length} label={`${l} ${n[i]}/${all.length}`} tone={['#E3AE1B','#C9681F','#742D11'][i]}/><b className="num">{n[i]}<small>/{all.length}</small></b></li>)}</ul>
    <p className="note">{t('會做：自己做得標準。會教：不看講義教得出來。會改：能退階、進階，也知道誰不該做。','F, je le fais : exécution propre. E, je l’enseigne : sans les PDF. A, je l’adapte : versions plus faciles, plus dures, et à qui l’éviter.')}</p>
    <div className="tools"><input type="search" placeholder={t('搜尋中文或英文動作名','Chercher, en chinois ou en anglais')} aria-label={t('搜尋動作','Chercher un exercice')} value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="chip" aria-pressed={only} onClick={()=>setOnly(!only)}>{t('只看還不會教的','Pas encore enseignés')}</button></div>
    {!f&&<nav className="mods" aria-label={t('講義','Module')}>{ms.map(x=>{const l=all.filter(y=>y.m===x),k=moveCount(me,l)[1];return <button key={x} aria-pressed={x===cur} onClick={()=>{setM(x);sessionStorage.setItem('cozy.mod',x)}}>{mod(x)}<small>{k}/{l.length}</small></button>})}</nav>}
    {!f&&<button className="quiz-me" onClick={()=>go('look/fig/'+cur)}>{t(`考我「${mod(cur)}」的動作`,`Teste-moi sur ${mod(cur)}`)}</button>}
    {L.length?<Rows me={me} L={L} where={!!f}/>:<p className="empty">{f?t('找不到這個動作。','Aucun exercice à ce nom.'):t('這份講義的動作你都會教了。','Tu enseignes déjà tous ceux de ce module.')}</p>}</>}
// Fiche d'un exercice, par-dessus la page en cours
export function MovePage({id,list,me,onClose,onGo}:{id:string;list:string[];me:Person;onClose:()=>void;onGo:(id:string)=>void}){
  const m=move[id],i=list.indexOf(id),a=list[i-1],z=list[i+1],r=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=r.current!,h=document.documentElement;d.showModal();h.style.overflow='hidden';return()=>{h.style.overflow='';d.close()}},[]);
  useEffect(()=>{r.current!.scrollTo(0,0)},[id]);
  const nav=(x:string|undefined,n:string,c?:string)=><button disabled={!x} className={c} onClick={()=>x&&onGo(x)}><small>{n}</small>{x?names(move[x])[0]:'–'}</button>;
  return <dialog ref={r} className="full" aria-label={names(m)[0]} onCancel={e=>{e.preventDefault();onClose()}} onKeyDown={e=>{if((e.target as HTMLElement).tagName==='INPUT')return;if(e.key==='ArrowLeft'&&a)onGo(a);if(e.key==='ArrowRight'&&z)onGo(z)}}>
    <div className="focus"><header className="focus-top"><button className="icon" onClick={onClose} aria-label={t('關閉','Fermer')}>{Icon.close}</button><div className="focus-mid">{mod(m.m)}</div><div className="focus-right num">{list.length>1&&`${i+1}/${list.length}`}</div></header>
    <main className="focus-main one"><Motion key={id} id={id}/><div className="about"><h1>{names(m)[0]}</h1><p className="en" lang={alt()}>{names(m)[1]}</p><dl><div><dt>{t('級別','Niveau')}</dt><dd>{level(m.l)}</dd></div><div><dt>{t('重點','Travaille')}</dt><dd>{focus(m)}</dd></div></dl><Tri me={me} id={id} big/></div></main>
    {list.length>1&&<footer className="focus-foot"><div className="around">{nav(a,t('上一個','Précédent'))}{nav(z,t('下一個','Suivant'),'r')}</div></footer>}</div></dialog>}

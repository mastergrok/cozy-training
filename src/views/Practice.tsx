import {useEffect,useState} from 'react';
import {C,card,mod,block,src} from '../lib/content';
import {t} from '../lib/i18n';
import {deck,mark,paper,tally,tests,uid,pf,type Paper,type Person,type Range,pool} from '../lib/study';
import {flush,put} from '../lib/store';
import {Focus,Icon,Link,Seg,go} from '../ui/bits';
import {Body} from '../ui/Body';
import {ZONE} from '../fig/anatomy';
import {GearPic} from '../ui/Gear';
import {Still} from '../ui/Fig';
import {last as score,type Kind} from './Look';
import {rangeName} from './Cards';

const KT='cozy.test';
export const loadPaper=(me:Person):Paper|null=>{try{const p=JSON.parse(localStorage.getItem(KT)||'null') as Paper|null;return p&&p.who===me.id&&p.ids.every(i=>card[i])?p:null}catch{return null}};
const keep=(p:Paper|null)=>{try{p?localStorage.setItem(KT,JSON.stringify(p)):localStorage.removeItem(KT)}catch{}};

export function Practice({me}:{me:Person}){
  const[r,setR]=useState<Range>('auto'),[all,setAll]=useState(false),on=loadPaper(me),last=tests(me.id).filter(x=>x.k==='full').slice(-1)[0];
  const rows:[string,string,string,string,string][]=[
    ['12',t('張','cartes'),t('卡片','Cartes'),t('答錯的馬上再出現，記住的隔 1、3、7、16、35 天再考','Une erreur revient aussitôt, une réussite revient après 1, 3, 7, 16 puis 35 jours'),'cards/'+r],
    ['15',t('題','questions'),t('小考','Quiz'),t('10 題這個月，5 題以前的。目標 80%','10 sur le mois, 5 sur les précédents. Objectif 80 %'),'test/quiz'],
    ['30',t('題','questions'),t('全真筆試','Écrit complet'),last?t(`60 分鐘。上次 ${last.s}%`,`60 minutes. Dernier résultat : ${last.s} %`):t('60 分鐘，不看講義，全部範圍','60 minutes, sans les PDF, tout le programme'),'test/full'],
    ['1',t('題','sujet'),t('申論','Rédaction'),t('寫 10 分鐘，再對照重點','10 minutes d’écriture, puis les points attendus'),'essay'],
    ['3',t('個','exercices'),t('抽動作，打分數','Tirage et notation'),t('一位客戶、三個動作、六項評分，存到考生的紀錄','Un client, trois exercices, six critères. La note va dans le suivi de la candidate'),'drill']];
  const pic=C.moves.find(m=>m.m==='M2'&&m.e==='Teaser')!.id,looks:[Kind,string,React.ReactNode][]=[['fig',t('認動作','L’exercice'),<Still id={pic}/>],['mus',t('找肌肉','Le muscle'),<span className="fig"><Body v="f" l={1} zone={ZONE.trunk} on="pec_maj"/></span>],['gear',t('認器材','La pièce'),<span className="fig"><GearPic g="rf"/></span>]];
  return <><h1 className="title">{t('練習','S’entraîner')}</h1>
    {on&&<div className="resume"><p>{on.done?t('有一份考卷還沒批改完','Une copie reste à corriger'):t('有一份考卷還沒寫完','Un test est en cours')}</p><button className="go" onClick={()=>go('test/'+on.kind)}>{t('繼續','Reprendre')}</button></div>}
    <section className="looks"><header><h2>{t('看圖練習','En images')}</h2><Seg label={t('範圍','Programme')} value={all?1:0} onChange={v=>setAll(!!v)} options={[[0,t('跟著進度','Vu jusqu’ici')],[1,t('全部','Tout')]]}/></header>
      <ul>{looks.map(([k,n,p])=>{const s=score(me.id,k);return <li key={k}><Link to={`look/${k}/${all?'all':'auto'}`}>{p}<h3>{n}</h3><span className="soft">{s?t(`上次 ${s.s}%`,`Dernier : ${s.s} %`):t('10 題','10 questions')}</span></Link></li>})}</ul></section>
    <ul className="menu">{rows.map(([n,u,h,p,to],i)=><li key={h}><Link to={to}><span className="n"><b>{n}</b>{u}</span><span className="x"><h2>{h}</h2><p>{p}</p></span></Link>{i===0&&<label className="pickr"><span className="sr">{t('卡片範圍','Cartes à réviser')}</span><select value={String(r)} onChange={e=>{const v=e.target.value;setR(v==='auto'||v==='all'?v:+v)}}>{(['auto',2,3,4,5,6,7,8,9,10,'all'] as Range[]).map(x=><option key={x} value={x}>{rangeName(x)}{t(`（${pool(me.p,x).length}）`,` (${pool(me.p,x).length})`)}</option>)}</select></label>}</li>)}</ul></>}

const mmss=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export const useTick=(on:boolean)=>{const[,f]=useState(0);useEffect(()=>{if(!on)return;const i=setInterval(()=>f(x=>x+1),500);return()=>clearInterval(i)},[on])};

export function Test({me,kind,sess}:{me:Person;kind:'quiz'|'full';sess?:number}){
  const[p,setP]=useState<Paper>(()=>{const o=loadPaper(me);if(o&&o.kind===kind)return o;const n=paper(me,kind,sess||block());keep(n);return n}),[i,setI]=useState(0),[score,setScore]=useState<number|null>(null),[ask,setAsk]=useState(false);
  const up=(q:Paper)=>{keep(q);setP(q)};
  const left=p.end?Math.max(0,Math.round((p.end-Date.now())/1000)):0;useTick(!!p.end&&!p.done);
  useEffect(()=>{if(p.end&&!p.done&&left===0)up({...p,done:1})});
  const n=p.ids.length,did=p.ans.filter(a=>a!==null&&a!=='').length,c=card[p.ids[i]];
  if(score!==null){const wrong=p.ids.filter((_,k)=>(mark(p,k)||0)<1),by=Object.entries(wrong.reduce<Record<string,number>>((o,id)=>{const m=card[id].m;o[m]=(o[m]||0)+1;return o},{})).sort((a,b)=>b[1]-a[1]).slice(0,3),goal=kind==='full'?85:80;
    return <Focus onClose={()=>go('practice')}><div className="end"><p className="score num">{score}<small>%</small></p><h1>{score>=goal?t('達標','Objectif atteint'):t(`目標 ${goal}%`,`Objectif : ${goal} %`)}</h1>
      <p>{kind==='full'?t('6 月要到 70%，11 月要到 85%。','70 % visés en juin, 85 % en novembre.'):t('成績已經存到你的進度。','Le résultat est enregistré dans ton suivi.')}</p>
      {by.length>0&&<><h2>{t('先複習這幾份講義','À revoir en premier')}</h2><ul className="plain">{by.map(([m,k])=><li key={m}><span>{mod(m)}</span><span>{t(`錯 ${k} 題`,`${k} erreur${k>1?'s':''}`)}</span></li>)}</ul></>}
      <div className="acts"><button onClick={()=>go('cards/auto')}>{t('練卡片','Faire des cartes')}</button><button className="go" onClick={()=>go('practice')}>{t('結束','Fermer')}</button></div></div></Focus>}
  if(!p.done)return <Focus onClose={()=>go('practice')} mid={<span className="steps" role="img" aria-label={t(`已作答 ${did} 題，共 ${n} 題`,`${did} réponses sur ${n}`)}>{p.ids.map((_,k)=><i key={k} className={(p.ans[k]!==null&&p.ans[k]!==''?'on':'')+(k===i?' cur':'')}/>)}</span>} right={p.end?<span className={left<300?'num late':'num'} role="timer">{mmss(left)}</span>:<span className="num">{i+1}/{n}</span>}
    foot={<div className="two"><button disabled={!i} onClick={()=>setI(i-1)}>{t('上一題','Précédente')}</button>{i<n-1?<button className="go" onClick={()=>{setI(i+1);scrollTo(0,0)}}>{t('下一題','Suivante')}</button>:<button className="go" onClick={()=>did<n&&!ask?setAsk(true):up({...p,done:1})}>{ask&&did<n?t(`還有 ${n-did} 題沒答，確定交卷`,`Rendre avec ${n-did} question${n-did>1?'s':''} vide${n-did>1?'s':''}`):t('交卷','Rendre la copie')}</button>}</div>}>
    <article className="flash" key={i}><header><span>{t(`第 ${i+1} 題`,`Question ${i+1}`)}</span></header><h1>{c.z}</h1><p className="en" lang="en">{c.e}</p>
      {c.o?<div className="opts">{p.ord[i].map(k=><button key={k} aria-pressed={p.ans[i]===k} className={p.ans[i]===k?'sel':''} onClick={()=>up({...p,ans:p.ans.map((a,j)=>j===i?k:a)})}>{c.o![k][0]}{c.o![k][1]&&<span className="en" lang="en">{c.o![k][1]}</span>}</button>)}</div>
      :<textarea rows={5} aria-label={t('你的答案','Ta réponse')} placeholder={t('寫下你的答案，或寫在紙上','Écris ta réponse ici, ou sur papier')} value={String(p.ans[i]??'')} onChange={e=>up({...p,ans:p.ans.map((a,j)=>j===i?e.target.value:a)})}/>}</article>
    <button className="text drop" onClick={()=>{keep(null);go('practice')}}>{t('放棄這份考卷','Abandonner ce test')}</button></Focus>;
  const ms=p.ids.map((_,k)=>mark(p,k)),open=ms.filter(m=>m===null).length,pc=Math.round(ms.reduce<number>((a,m)=>a+(m||0),0)/n*100);
  const save=()=>{put(pf(me.id),'t:'+uid(),{k:p.kind,s:pc,d:new Date().toLocaleDateString('sv')});p.ids.forEach((id,k)=>tally(me.id,card[id].m,(ms[k]||0)>=1));keep(null);setScore(pc);flush();scrollTo(0,0)};
  return <Focus onClose={()=>go('practice')} mid={<b>{t('批改','Correction')}</b>} right={<span className="num">{pc}%</span>} foot={open?<p className="wait">{t(`還有 ${open} 題簡答要自己批改`,`Encore ${open} réponse${open>1?'s':''} à noter toi-même`)}</p>:<button className="go" onClick={save}>{t(`存成績 ${pc}%`,`Enregistrer ${pc} %`)}</button>}>
    <ol className="marks">{p.ids.map((id,k)=>{const q=card[id],m=ms[k],a=p.ans[k];return <li key={id} className={m===null?'todo':m===1?'yes':m?'half':'no'}><h2>{q.z}{m!==null&&<span className="st" role="img" aria-label={m===1?t('對','Juste'):m?t('對一半','À moitié'):t('錯','Faux')}>{m===1?Icon.check:m?'½':Icon.close}</span>}</h2><p className="en" lang="en">{q.e}</p>
      {q.o?<><p>{t('你的答案：','Ta réponse : ')}<b className={m?'ok':'bad'}>{a===null?t('沒作答','aucune'):q.o[a as number][0]}</b></p>{!m&&<p>{t('正確答案：','Bonne réponse : ')}<b>{q.o[0][0]}</b> <span className="en" lang="en">{q.o[0][1]}</span></p>}{q.a&&<p className="soft">{q.a}</p>}</>
      :<>{a&&<p>{t('你的答案：','Ta réponse : ')}{String(a)}</p>}<div className="ans"><p>{q.a}</p><p className="en" lang="en">{q.ae}</p></div><div className="seg" role="group" aria-label={t('批改','Noter')}>{([[0,t('錯','Faux')],[.5,t('對一半','À moitié')],[1,t('對','Juste')]] as [number,string][]).map(([v,l])=><button key={v} aria-pressed={m===v} onClick={()=>up({...p,mk:p.mk.map((x,j)=>j===k?v:x)})}>{l}</button>)}</div></>}
      <p className="src">{src(q)}</p></li>})}</ol></Focus>}

export function Essay(){
  const[k,setK]=useState(()=>Math.floor(Math.random()*C.essays.length)),[tx,setTx]=useState(''),[see,setSee]=useState(false),[end,setEnd]=useState(()=>Date.now()+6e5);useTick(true);
  const e=C.essays[k],left=Math.max(0,Math.round((end-Date.now())/1000));
  return <Focus onClose={()=>go('practice')} mid={<b>{t('申論','Rédaction')}</b>} right={<span className="num" role="timer">{mmss(left)}</span>} foot={<div className="two"><button onClick={()=>{setK((k+1)%C.essays.length);setTx('');setSee(false);setEnd(Date.now()+6e5);scrollTo(0,0)}}>{t('換一題','Autre sujet')}</button><button className="go" onClick={()=>setSee(!see)}>{see?t('藏起重點','Masquer les points'):t('對照重點','Voir les points attendus')}</button></div>}>
    <article className="flash" key={k}><h1>{e[0]}</h1><p className="en" lang="en">{e[1]}</p><textarea rows={9} aria-label={t('你的答案','Ta réponse')} placeholder={t('寫在這裡，或寫在紙上','Écris ici, ou sur papier')} value={tx} onChange={x=>setTx(x.target.value)}/>
    {see&&<div className="ans"><p><b>{t('要寫到的重點','Points attendus')}</b></p><ul>{e[2].map(x=><li key={x}>{x}</li>)}</ul></div>}</article></Focus>}
export const deckSize=(me:Person)=>deck(me.p).length;

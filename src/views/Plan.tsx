import type {ReactNode} from 'react';
import {C,appsOf,dLong,dShort,dn,glue,mod,move,nextSess,now,pages,today,type App,type Path,type Sess} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {people,type Person} from '../lib/study';
import {get,put} from '../lib/store';
import {Icon,Link,go} from '../ui/bits';
import {Rows} from './Moves';

const PARTS=():[string,string,string][]=>[
  ['tasks',t('一月要做完的事','À faire en janvier'),t('決定、找資料、登記時數','Décisions, papiers, heures')],
  ['how',t('團練怎麼進行','Déroulé d’une séance'),t('3 小時的流程和分工','Les 3 heures et qui fait quoi')],
  ['exam',t('考試內容','Le contenu de l’examen'),t('筆試、術科、評分','Écrit, pratique, notation')],
  ['paths',t('兩條路線與時數','Les deux parcours et les heures'),t('全場館，或墊上＋核心床','Complet, ou Mat et Reformer')],
  ['gates',t('達標線','Les seuils'),t('每一關要幾分，沒過怎麼辦','La note visée à chaque étape, et quoi faire sinon')],
  ['ask',t('要問培訓老師的問題','Questions au formateur'),t('問到了就把答案寫在這裡','Note ici les réponses obtenues')],
  ['errata',t('講義勘誤','Erreurs dans les PDF'),t('17 處中文錯誤','17 fautes dans le chinois')]];

export function Plan(){const n=nextSess(),t0=today();
  return <><h1 className="title">{t('計畫','Le plan')}</h1><p className="lead">{tt(C.notes.meet)}</p><div className="planning">
    <ol className="line-up">{C.sess.map(s=>{const st=s.d<t0?'past':s===n?'now':'';return <li key={s.n} className={st+(s.m?' mock':'')}><Link to={'plan/'+s.n}><time dateTime={s.d}>{dShort(s.d)}</time><i/><span><h2>{tt(s.t)}</h2><p>{s.r.length?pages(s.r):s.m?t('全部複習，不讀新的','Révision, rien de nouveau'):t('不用準備','Rien à préparer')}{s===n&&<em>{t(`還有 ${dn(s.d)-now()} 天`,`dans ${dn(s.d)-now()} jours`)}</em>}</p></span></Link></li>})}
      <li className="goal"><div><time dateTime="2027-12-11">{dShort('2027-12-11')}</time><i/><span><h2>{t('考試','L’examen')}</h2><p>{t('12/11 到 12/24 之間，日期由培訓老師確認','Entre le 11 et le 24 décembre, date à confirmer avec le formateur')}</p></span></div></li></ol>
    <ul className="parts">{PARTS().map(([id,h,p])=><li key={id}><Link to={'plan/'+id}><span><h2>{h}</h2><p>{p}</p></span>{Icon.next}</Link></li>)}</ul></div></>}

const Flow=({f}:{f:string[][]})=><ol className="flow">{f.map(r=><li key={r[0]+r[1]}><b className="num">{r[0]==='前一天'?t('前一天','La veille'):r[0]==='當天'?t('當天','Le jour même'):r[0]==='最後 30 分鐘'?t('最後 30 分','Les 30 dernières min'):r[0]==='4 個人'?t('4 個人','À quatre'):r[0]}</b><p>{t(r[1],r[2].replace(/^(La veille|À quatre) : /,'').replace(/^./,x=>x.toUpperCase()))}</p></li>)}</ol>;
const Check=({k,children}:{k:string;children:ReactNode})=>{const v=get<{d:string}|0>('team',k);return <li className={v?'done':''}><button aria-pressed={!!v} onClick={()=>put('team',k,v?0:{d:today()})}><i className={v?'tick on':'tick'}>{v&&Icon.check}</i><span>{children}</span></button></li>};

function Session({s,me}:{s:Sess;me:Person}){
  const L=(s.mvA&&me.p==='A'?s.mvA:s.mv||[]).map(i=>move[i]).filter(Boolean),b=Math.min(10,Math.max(2,s.n)),full=s.n===1||s.n===6||s.n>10;
  return <><p className="crumb"><Link to="plan">{Icon.back}{t('計畫','Le plan')}</Link></p><h1 className="title">{tt(s.t)}</h1><p className="lead">{t(`第 ${s.n} 次團練，${dLong(s.d)} ${glue('12:00–15:00')}`,`Séance ${s.n}, ${dLong(s.d)}, de 12 h à 15 h`)}</p>
    <div className="sess"><div>
      <section><h2>{t('來之前','Avant de venir')}</h2>{s.r.length?<ul className="reads">{s.r.map(([m,a,z])=><li key={m+a}><b>{mod(m)}</b><span>{t(`第 ${a}–${z} 頁`,`pages ${a} à ${z}`)}<small>{(C.mods[m][2]+'.pdf').split('_').flatMap((x,i)=>i?['_',<wbr key={i}/>,x]:[x])}</small></span></li>)}</ul>:<p>{s.n===1?t('不用讀。先不要看答案，直接來考。','Rien à lire. On vient passer le test sans préparation.'):t('不讀新的，只複習錯題和不會教的動作。','Rien de nouveau : ses erreurs et les exercices encore fragiles.')}</p>}{s.bring&&<p>{t('要帶：','À apporter : ')}{tt(s.bring)}</p>}
        <div className="acts">{s.r.length>0&&<button onClick={()=>go('cards/'+b)}>{t('練這次的卡片','Cartes de cette séance')}</button>}{full&&<button onClick={()=>go('test/full')}>{t('做全真筆試','Faire l’écrit complet')}</button>}</div></section>
      {s.top&&<section><h2>{t('每人教一個主題','Un sujet chacune')}</h2><ul className="tops">{s.top.map(x=><li key={x[0]}><b>{t(x[0],x[1])}</b><span>{x[3]?`${mod(x[2])} ${t(`第 ${x[3]===x[4]?x[3]:x[3]+'–'+x[4]} 頁`,`p. ${x[3]===x[4]?x[3]:x[3]+' à '+x[4]}`)}`:t('紙本手冊','Manuel papier')}</span></li>)}</ul></section>}
      <section><h2>{t('當天','Le jour même')}</h2><Flow f={s.flow||C.flow}/><div className="acts">{!full&&<button onClick={()=>go('test/quiz/'+b)}>{t('小考 15 題','Quiz de 15 questions')}</button>}<button onClick={()=>go('drill')}>{t('抽動作，打分數','Tirage et notation')}</button></div></section></div>
      <div><section className="pass"><h2>{t('過關','Pour valider')}</h2><p>{tt(s.pass)}</p></section>
      {(L.length>0||s.mvB||s.task)&&<section><h2>{t('指定動作','Exercices imposés')}</h2>{s.task&&<p>{tt(s.task)}</p>}{s.mvB&&me.p==='B'?<p>{tt(s.mvB)}</p>:<Rows me={me} L={L} where/>}</section>}</div></div></>}

const N=({k}:{k:string})=><p>{tt(C.notes[k])}</p>;
function Part({id}:{id:string}){
  if(id==='tasks')return <><ul className="checks">{C.tasks.map(([k,who,z,f])=><Check key={k} k={'task:'+k}><b>{who||t('每個人','Chacune')}</b>{t(z,f)}</Check>)}</ul><p className="note">{t('大家看到的是同一張清單。','Cette liste est commune à toute l’équipe.')}</p></>;
  if(id==='how')return <><Flow f={C.flow}/><div className="after"><N k="ppl"/><N k="two"/><N k="noread"/></div><h2>{t('分工','Qui fait quoi')}</h2><dl className="who">{C.roles.map(r=><div key={r[0]}><dt>{r[0]}</dt><dd>{t(r[1],r[2])}</dd></div>)}</dl><h2>{t('平日怎麼練','Entre les séances')}</h2><N k="week"/><N k="busy"/><N k="slot"/></>;
  if(id==='exam')return <><N k="exam"/>{([[2,t('筆試','L’écrit')],[4,t('術科','La pratique')]] as [number,string][]).map(([o,h])=><section key={o}><h2>{h}</h2><dl className="who">{C.exam.map(r=><div key={r[0]}><dt>{t(r[0],r[1])}</dt><dd>{t(r[o],r[o+1])}</dd></div>)}</dl></section>)}<p className="warn">{tt(C.notes.trap)}</p><p className="ext"><a href={C.links.app} target="_blank" rel="noreferrer">{t('Balanced Body 考試申請表','Dossier d’inscription Balanced Body')}</a><a href={C.links.site} target="_blank" rel="noreferrer">{t('官網課程頁','Page officielle de la formation')}</a><a href={C.links.tw} target="_blank" rel="noreferrer">{t('台灣主辦單位報名表','Formulaire de l’organisateur à Taïwan')}</a></p></>;
  if(id==='paths')return <>{(['A','B'] as Path[]).map(p=>{const who=people().filter(x=>x.p===p).map(x=>x.n).join(t('、',', '));return <section key={p}><h2>{t(`路線 ${p}：`,`Parcours ${p} : `)}{tt(C.paths[p].t)}</h2>{who&&<p><b>{who}</b></p>}<p className="soft">{tt(C.paths[p].c)}</p>
      <div className="scroll"><table><thead><tr><th>{t('小時','Heures')}</th>{(['self','obs','teach'] as const).map(c=><th key={c} className="r">{tt(C.cat[c])}</th>)}</tr></thead><tbody>{appsOf(p).map((a:App)=><tr key={a}><th scope="row">{tt(C.app[a])}</th>{C.hours[a].map((h,i)=><td key={i} className="r num">{h||'–'}</td>)}</tr>)}</tbody><tfoot><tr><th scope="row">{t('合計','Total')}</th>{[0,1,2].map(i=><td key={i} className="r num">{appsOf(p).reduce((s,a)=>s+C.hours[a][i],0)}</td>)}</tr><tr className="soft"><th scope="row">{t('官網版本','Site officiel')}</th>{C.hoursOff[p].map((h,i)=><td key={i} className="r num">{h}</td>)}</tr></tfoot></table></div></section>})}<N k="hours"/><N k="obs"/><p><b>{tt(C.notes.late)}</b></p></>;
  if(id==='gates')return <><ol className="gates">{C.gates.map((g,i)=><li key={g[0]} className={g[0]<today()?'past':''}><time className="num">{dShort(g[0])}</time><div><h2>{t(g[1],g[2])}</h2><p><b>{t(g[3],g[4])}</b></p><p className="soft">{i>0&&t('沒過就：','Sinon : ')}{t(g[5],g[6])}</p></div></li>)}</ol><N k="gate"/></>;
  if(id==='ask')return <ol className="asks">{C.ask.map(([k,z,f])=><li key={k}><label htmlFor={k}>{t(z,f)}</label><textarea id={k} rows={2} placeholder={t('老師的回答','Sa réponse')} defaultValue={get<string>('team','ans:'+k)||''} key={k+(get<string>('team','ans:'+k)||'')} onBlur={e=>{const v=e.target.value.trim();if(v!==(get<string>('team','ans:'+k)||''))put('team','ans:'+k,v)}}/></li>)}</ol>;
  return <><N k="err"/><ul className="errs">{C.err.map((e,i)=><li key={i}><p className="soft">{e[0]}{e[5]?<em>{t('常考','Souvent demandé')}</em>:null}</p><p><s>{e[1]}</s></p><p><b>{e[2]}</b></p><p className="en" lang="en">{e[3]}</p></li>)}</ul></>}
export function PlanPage({id,me}:{id:string;me:Person}){
  const s=C.sess.find(x=>String(x.n)===id);if(s)return <Session s={s} me={me}/>;
  const p=PARTS().find(x=>x[0]===id);if(!p)return <Plan/>;
  return <div className="doc"><p className="crumb"><Link to="plan">{Icon.back}{t('計畫','Le plan')}</Link></p><h1 className="title">{p[1]}</h1><Part id={id}/></div>}

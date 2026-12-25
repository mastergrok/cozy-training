import type {ReactNode} from 'react';
import {C,dLong,dShort,dn,monday,nextSess,now,pages,today,undn,EXAM_FROM,type App,type Week} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {DAY,doneToday,due,expected,people,pf,springs,streak,type Hour,type Person} from '../lib/study';
import {get,put} from '../lib/store';
import {Coil,Reformer,SPRING} from '../ui/Reformer';
import {Icon,Link,go} from '../ui/bits';

export const levels=()=>[t('黃，剛學過','Jaune, vue'),t('藍，記得','Bleu, retenue'),t('紅，熟了','Rouge, sûre'),t('黑，牢了','Noir, acquise')];
export function Spring({me,children}:{me:Person;children?:ReactNode}){
  const s=springs(me),n=nextSess(),goal=Math.round(expected(me.p,n?n.d:today()));
  const ticks=C.sess.map(x=>expected(me.p,x.d)/s.total).filter((v,i,a)=>v>0&&v!==a[i-1]);
  return <figure className="spring"><div className={children?'hero with':'hero'}>{children}<Reformer by={s.by} total={s.total} want={goal/s.total} ticks={ticks} label={t(`${s.total} 張卡片，學過 ${s.seen} 張，目標 ${goal} 張`,`${s.seen} cartes vues sur ${s.total}, objectif ${goal}`)}/></div>
    <figcaption><p><b className="num">{s.seen}</b> {t(`張學過，共 ${s.total} 張`,`cartes vues sur ${s.total}`)}{n&&<span className="goal"><i/>{t(`${dShort(n.d)} 前的目標：${goal} 張`,`Objectif au ${dShort(n.d)} : ${goal}`)}</span>}</p>
    <ul className="legend">{levels().map((l,i)=><li key={i}><i style={{background:SPRING[i]}}/>{l}<b>{s.by[i]}</b></li>)}</ul></figcaption></figure>}

const weekApp=(me:Person,w:number):App=>{const r=C.rota[me.p];return r[((Math.round(w/7))%r.length+r.length)%r.length]};
function Row({w,me}:{w:Week;me:Person}){
  const wk=monday(),f=pf(me.id),k=`w:${undn(wk)}:${w.id}`,auto=w.id==='card';
  const n=auto?Array.from({length:7},(_,i)=>get<number>(f,'d:'+undn(wk+i))||0).filter(x=>x>=DAY).length:get<number>(f,k)||0;
  const s=C.sess.find(x=>x.d>=today()&&x.p>0),app=weekApp(me,wk);
  const set=(v:number)=>{put(f,k,v);if(w.cat){const id=`h:${k.slice(2)}`;put(f,id,v?{d:today(),cat:w.cat,ap:app,m:w.m} satisfies Hour:null)}};
  return <li className={n>=w.n?'done':''}><div><h3>{tt(w.t)}</h3><p>{tt(w.h)}{w.id==='self'&&<b> {tt(C.app[app])}</b>}{w.id==='read'&&s&&<span className="sub">{t(`${dShort(s.d)} 前：${pages(s.r)}`,`Avant le ${dShort(s.d)} : ${pages(s.r)}`)}</span>}{w.cat&&n>0&&<span className="sub ok">{t(`已登記 ${w.m} 分鐘`,`${w.m} min enregistrées`)}</span>}</p></div>
    <div className="ticks">{Array.from({length:w.n},(_,i)=>auto?<span key={i} className={i<n?'tick on':'tick'} aria-hidden="true">{i<n&&Icon.check}</span>:<button key={i} className={i<n?'tick on':'tick'} aria-pressed={i<n} aria-label={`${tt(w.t)} ${i+1}`} onClick={()=>set(i<n&&i===n-1?i:i+1)}>{i<n&&Icon.check}</button>)}{auto&&<span className="sr">{n}/{w.n}</span>}</div></li>}

export function Today({me}:{me:Person}){
  const s=nextSess(),d=s?dn(s.d)-now():0,done=doneToday(me.id),left=Math.max(0,DAY-done),dueN=due(me),st=streak(me.id);
  const open=C.tasks.filter(x=>!get('team','task:'+x[0])).length;
  return <div className="today">
    <section><Spring me={me}><div className="upnext">{s?<><h1>{d===0?t('今天團練','Séance aujourd’hui'):d===1?t('明天團練','Séance demain'):t(`${d} 天後團練`,`Séance dans ${d} jours`)}</h1><p><Link to={'plan/'+s.n}>{t(`第 ${s.n} 次：${s.t[0]}`,`Séance ${s.n} : ${s.t[1]}`)}</Link><br/>{dLong(s.d)}{t(' 12:00',' à 12 h')}</p></>:<><h1>{t('準備考試','Place à l’examen')}</h1><p>{t(`考期從 ${dShort(EXAM_FROM)} 開始`,`À partir du ${dShort(EXAM_FROM)}`)}</p></>}</div></Spring></section>
    <section className="start"><div><h2>{left?t('今天的卡片','Les cartes du jour'):t('今天的卡片做完了','Cartes du jour terminées')}</h2><p>{left?done?t(`做了 ${done} 張，還有 ${left} 張`,`${done} faites, encore ${left}`):dueN?t(`${DAY} 張，其中 ${Math.min(dueN,DAY-2)} 張要複習`,`${DAY} cartes, dont ${Math.min(dueN,DAY-2)} à revoir`):t(`${DAY} 張，約 6 分鐘`,`${DAY} cartes, 6 minutes environ`):st>1?t(`連續 ${st} 天`,`${st} jours d’affilée`):t('明天再來 12 張','Rendez-vous demain pour 12 autres')}</p></div>
      <button className={left?'go big':'big'} onClick={()=>go('cards')}>{left?done?t('繼續','Continuer'):t('開始','Commencer'):t('再練 12 張','12 de plus')}</button></section>
    <section className="week"><h2>{t('這週','Cette semaine')}</h2><ul>{C.week.map(w=><Row key={w.id} w={w} me={me}/>)}</ul><p className="note">{tt(C.notes.busy)}</p></section>
    <section className="team"><h2>{t('大家的彈簧','Où en est l’équipe')}</h2><ul>{people().map(p=>{const x=springs(p),g=expected(p.p);return <li key={p.id}><Link to={'progress/'+p.id}><b>{p.n}</b><Coil by={x.by} total={x.total} want={g} label={t(`${p.n}：${x.seen}／${x.total} 張`,`${p.n} : ${x.seen} cartes sur ${x.total}`)}/><span className="num">{x.seen}</span></Link></li>})}</ul>
      {open>0&&today()<'2027-02-15'&&<Link to="plan/tasks" className="line">{t(`一月要做完的事，還有 ${open} 件`,`À faire en janvier : encore ${open}`)}{Icon.next}</Link>}</section>
  </div>}

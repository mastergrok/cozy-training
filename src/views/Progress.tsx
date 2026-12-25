import {useLayoutEffect,useRef,useState} from 'react';
import {C,CATS,appsOf,dLong,dShort,dn,mod,monday,today,undn,type App,type Cat} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {DAY,expected,hourLog,hourSum,moveCount,movesOf,people,pf,pracs,springs,streak,tests,uid,weak,type Hour,type Person} from '../lib/study';
import {get,put} from '../lib/store';
import {Bar,Coil} from '../ui/Reformer';
import {Link,Seg,Sheet} from '../ui/bits';
import {Spring} from './Today';
import {last,type Kind} from './Look';

type Dot={d:string;v:number;big:boolean;tip:string};
function Chart({dots,max,goals,label,unit}:{dots:Dot[];max:number;goals:[string,string,number][];label:string;unit:string}){
  const r=useRef<HTMLDivElement>(null),[w,setW]=useState(340),[hot,setHot]=useState<number|null>(null);
  useLayoutEffect(()=>{const o=new ResizeObserver(e=>setW(Math.max(260,e[0].contentRect.width)));o.observe(r.current!);return()=>o.disconnect()},[]);
  const H=190,L=34,R=12,T=14,B=26,a=dn('2027-01-01'),z=dn('2027-12-31'),x=(d:string)=>L+(Math.min(z,Math.max(a-7,dn(d)))-a+7)/(z-a+7)*(w-L-R),y=(v:number)=>T+(1-v/max)*(H-T-B),big=dots.filter(d=>d.big);
  const months=w>520?[1,3,5,7,9,11]:[1,4,7,10],h=hot!==null?dots[hot]:null;
  return <div className="chart" ref={r}><svg width={w} height={H} role="img" aria-label={label}>
    {[0,.5,1].map(q=><g key={q}><path d={`M${L} ${y(q*max)}H${w-R}`} stroke="#E4D5C8"/><text x={L-8} y={y(q*max)+4} textAnchor="end">{q*max}</text></g>)}
    {months.map(m=><text key={m} x={x(`2027-${String(m).padStart(2,'0')}-01`)} y={H-6} textAnchor="middle">{t(`${m} 月`,['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][m-1])}</text>)}
    {goals.map(([f,to,v])=><g key={f}><path d={`M${x(f)} ${y(v)}H${x(to)}`} stroke="#7A5F56" strokeWidth="1.5" strokeDasharray="6 4"/><text className="goal" x={x(to)-4} y={y(v)-6} textAnchor="end">{t('目標 ','Objectif ')}{v}{unit}</text></g>)}
    {big.length>1&&<path d={big.map((d,i)=>`${i?'L':'M'}${x(d.d)} ${y(d.v)}`).join('')} fill="none" stroke="#742D11" strokeWidth="2" strokeLinejoin="round"/>}
    {dots.map((d,i)=><g key={i} tabIndex={0} role="img" aria-label={d.tip} onMouseEnter={()=>setHot(i)} onMouseLeave={()=>setHot(null)} onFocus={()=>setHot(i)} onBlur={()=>setHot(null)}><circle cx={x(d.d)} cy={y(d.v)} r="14" fill="transparent"/><circle cx={x(d.d)} cy={y(d.v)} r={d.big?6:4.500} fill={d.big?'#742D11':'#FFFDFA'} stroke={d.big?'#F8F3EC':'#742D11'} strokeWidth="2"/></g>)}</svg>
    {h&&<span className="tip" style={{left:Math.min(w-90,Math.max(70,x(h.d))),top:y(h.v)-10}}>{h.tip}</span>}</div>}

const CAL=({w}:{w:string})=>{const m=monday()-28;return <div className="cal" role="img" aria-label={t('最近 5 週的卡片','Cartes des 5 dernières semaines')}>{(t('一二三四五六日','LMMJVSD')).split('').map((x,i)=><b key={i}>{x}</b>)}{Array.from({length:35},(_,i)=>{const d=undn(m+i),n=get<number>(pf(w),'d:'+d)||0;return <i key={i} title={`${dShort(d)} ${n}`} className={(d>today()?'no':n>=DAY?'full':n?'some':'')+(d===today()?' now':'')}/>})}</div>};

function LogForm({w,onClose}:{w:Person;onClose:()=>void}){
  const[d,setD]=useState(today()),[c,setC]=useState<Cat>('teach'),[a,setA]=useState<App>('mat'),[h,setH]=useState('1'),[n,setN]=useState(''),v=parseFloat(h.replace(',','.'));
  return <Sheet title={t(`登記 ${w.n} 的時數`,`Ajouter des heures pour ${w.n}`)} onClose={onClose}><form onSubmit={e=>{e.preventDefault();if(!(v>0))return;put(pf(w.id),'h:'+uid(),{d,cat:c,ap:a,m:Math.round(v*60),...(n.trim()?{note:n.trim()}:{})} satisfies Hour);onClose()}}>
    <Seg label={t('種類','Type')} wrap value={c} onChange={setC} options={CATS.map(x=>[x,tt(C.cat[x])])}/><Seg label={t('器械','Appareil')} wrap value={a} onChange={setA} options={appsOf(w.p).map(x=>[x,tt(C.app[x])])}/>
    <div className="pair"><label>{t('日期','Date')}<input type="date" required value={d} max={today()} onChange={e=>setD(e.target.value)}/></label><label>{t('小時','Heures')}<input inputMode="decimal" required value={h} onChange={e=>setH(e.target.value)}/></label></div>
    <label>{t('備註','Note')}<input value={n} placeholder={t('例如：以前累積的時數','Par exemple : heures faites avant 2027')} onChange={e=>setN(e.target.value)}/></label>
    <button className="go" disabled={!(v>0)}>{t('登記','Ajouter')}</button></form></Sheet>}

const fmt=(h:number)=>(Math.round(h*10)/10).toLocaleString(t('zh-TW','fr-FR'));
function csv(w:Person){const q=(s:unknown)=>`"${String(s??'').replace(/"/g,'""')}"`,L=hourLog(w.id).map(h=>[h.d,tt(C.cat[h.cat]),tt(C.app[h.ap]),Math.round(h.m/6)/10,h.note||''].map(q).join(','));
  const b=new Blob(['\ufeff'+[[t('日期','Date'),t('種類','Type'),t('器械','Appareil'),t('小時','Heures'),t('備註','Note')].map(q).join(','),...L].join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`${w.n}-${t('時數','heures')}-${today()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

function All(){const P=people();return <div className="scroll"><table className="all"><thead><tr><th/><th>{t('卡片','Cartes')}</th><th className="r">{t('會教的動作','Exercices enseignés')}</th><th className="r">{t('全真筆試','Écrit')}</th><th className="r">{t('術科','Pratique')}</th><th className="r">{t('時數','Heures')}</th></tr></thead><tbody>{P.map(p=>{const s=springs(p),f=tests(p.id).filter(x=>x.k==='full').pop(),q=pracs(p.id).pop(),h=hourSum(p),g=h.reduce((a,x)=>a+x.goal,0),o=h.reduce((a,x)=>a+x.got,0);return <tr key={p.id}><th scope="row"><Link to={'progress/'+p.id}>{p.n}</Link></th><td className="w"><Coil by={s.by} total={s.total} want={expected(p.p)} label={`${s.seen}/${s.total}`}/><small className="num">{s.seen}/{s.total}</small></td><td className="r num" data-l={t('會教的動作','Exercices enseignés')}>{moveCount(p)[1]}<small>/{movesOf(p.p).length}</small></td><td className="r num" data-l={t('全真筆試','Écrit')}>{f?f.s+'%':'–'}</td><td className="r num" data-l={t('術科','Pratique')}>{q?<>{q.sum}<small>/30</small></>:'–'}</td><td className="r num" data-l={t('時數','Heures')}>{Math.round(o/g*100)}%</td></tr>})}</tbody></table></div>}

export function Progress({me,who}:{me:Person;who?:string}){
  const P=people(),w=P.find(p=>p.id===(who||me.id))||me,[log,setLog]=useState(false),[more,setMore]=useState(false),all=who==='all'||(!who&&me.id==='guest');
  const T=tests(w.id),Q=pracs(w.id),W=weak(w),H=hourSum(w),L=hourLog(w.id).reverse(),st=streak(w.id),f=pf(w.id),n=moveCount(w),tot=movesOf(w.p).length;
  const kill=(k:string)=>put(f,k,null);
  const res=[...T.map(x=>({key:'t:'+x.id,d:x.d,n:x.k==='full'?t('全真筆試','Écrit complet'):t('小考','Quiz'),v:x.s+'%',x:''})),...Q.map(x=>({key:'p:'+x.id,d:x.d,n:t('術科','Pratique'),v:x.sum+'/30',x:[x.good&&t('好：','Bien : ')+x.good,x.fix&&t('要改：','À corriger : ')+x.fix].filter(Boolean).join(t('　',' — '))}))].sort((a,b)=>a.d<b.d?1:-1);
  return <><h1 className="title">{t('進度','Progrès')}</h1><Seg label={t('老師','Prof')} wrap value={all?'all':w.id} onChange={v=>{location.hash='#/progress/'+v}} options={[...P.map(p=>[p.id,p.n] as [string,string]),['all',t('大家','Toutes')]]}/>
    {all?<All/>:<div className="prog"><section className="wide"><Spring me={w}/></section>
      <section><h2>{t('每天的卡片','Les cartes au quotidien')}</h2><CAL w={w.id}/><p className="soft">{st>1?t(`連續 ${st} 天。`,`${st} jours d’affilée. `):''}{t('實心是做滿 12 張，空心是只做了幾張。','Plein : 12 cartes faites. Cerclé : quelques-unes.')}</p>
        {W.length>0&&<><h3>{t('最弱的講義','Modules les plus faibles')}</h3><ul className="plain">{W.map(x=><li key={x.m}><span>{mod(x.m)}</span><span>{t(`答對 ${Math.round(x.r*100)}%`,`${Math.round(x.r*100)} % de bonnes réponses`)}</span></li>)}</ul></>}
        <h3>{t('動作','Exercices')}</h3><ul className="plain">{[t('會做','Je le fais'),t('會教','Je l’enseigne'),t('會改','Je l’adapte')].map((x,i)=><li key={x}><span>{x}</span><span className="num">{n[i]}/{tot}</span></li>)}</ul>
        {(['fig','mus','gear'] as Kind[]).some(k=>last(w.id,k))&&<><h3>{t('看圖練習，最近一次','En images, dernier résultat')}</h3><ul className="plain">{([['fig',t('認動作','L’exercice')],['mus',t('找肌肉','Le muscle')],['gear',t('認器材','La pièce')]] as [Kind,string][]).map(([k,l])=>{const s=last(w.id,k);return <li key={k}><span>{l}</span><span className="num">{s?s.s+'%':'–'}</span></li>})}</ul></>}</section>
      <div className="col"><section><h2>{t('筆試','Écrit')}</h2><Chart label={t(`${w.n} 的筆試成績`,`Résultats de ${w.n} à l’écrit`)} max={100} unit="%" goals={[['2027-01-01','2027-06-20',70],['2027-06-20','2027-12-05',85]]} dots={T.map(x=>({d:x.d,v:x.s,big:x.k==='full',tip:`${dShort(x.d)} ${x.k==='full'?t('全真筆試','Écrit complet'):t('小考','Quiz')} ${x.s}%`}))}/><p className="soft">{T.length?t('實心是全真筆試，空心是小考。','Plein : écrit complet. Vide : quiz.'):t('還沒有成績。1/17 的起點測驗是第一個點。','Pas encore de résultat. Le test du 17 janvier sera le premier point.')}</p></section>
      <section><h2>{t('術科','Pratique')}</h2><Chart label={t(`${w.n} 的術科成績`,`Résultats de ${w.n} en pratique`)} max={30} unit="" goals={[['2027-01-01','2027-06-20',20],['2027-06-20','2027-12-05',24]]} dots={Q.map(x=>({d:x.d,v:x.sum,big:true,tip:`${dShort(x.d)} ${x.sum}/30`}))}/>{!Q.length&&<p className="soft">{t('還沒有成績。在「抽動作，打分數」打完 6 項就會出現。','Pas encore de résultat. Note les 6 critères dans « Tirage et notation ».')}</p>}</section></div>
      <section className="hours"><h2>{t('時數','Heures')}</h2><p className="soft">{t(`路線 ${w.p}，${tt(C.paths[w.p].t)}。9/30 前全部完成。`,`Parcours ${w.p}, ${tt(C.paths[w.p].t)}. Tout est fini au 30/09.`)}</p>
        {H.map(x=><div key={x.c} className="hr"><h3>{tt(C.cat[x.c])}<span className="num">{fmt(x.got)}<small>/{x.goal}</small></span></h3><Bar v={x.got} max={x.goal} label={`${tt(C.cat[x.c])} ${fmt(x.got)}/${x.goal}`}/><p>{x.per.filter(q=>q.goal||q.got).map(q=><span key={q.a} className={q.goal&&q.got>=q.goal?'ok':''}>{tt(C.app[q.a])} <b className="num">{fmt(q.got)}/{q.goal}</b></span>)}</p></div>)}
        <div className="acts"><button className="go" onClick={()=>setLog(true)}>{t('登記時數','Ajouter des heures')}</button><button disabled={!L.length} onClick={()=>csv(w)}>{t('下載時數表','Télécharger le relevé')}</button></div>
        {L.length>0&&<ul className="log">{L.slice(0,more?999:5).map(h=><li key={h.id}><span><b>{dShort(h.d)}</b> {tt(C.cat[h.cat])}{t('，',', ')}{tt(C.app[h.ap])}{h.note&&<small>{h.note}</small>}</span><span className="num">{fmt(h.m/60)} h</span><button className="text" onClick={()=>kill('h:'+h.id)}>{t('刪除','Supprimer')}</button></li>)}</ul>}{L.length>5&&!more&&<button className="text" onClick={()=>setMore(true)}>{t(`看全部 ${L.length} 筆`,`Voir les ${L.length} lignes`)}</button>}</section>
      {res.length>0&&<section className="wide"><h2>{t('成績紀錄','Tous les résultats')}</h2><ul className="log">{res.map(r=><li key={r.key}><span><b>{dShort(r.d)}</b> {r.n}{r.x&&<small>{r.x}</small>}</span><span className="num">{r.v}</span><button className="text" aria-label={t(`刪除 ${dLong(r.d)} 的成績`,`Supprimer le résultat du ${dLong(r.d)}`)} onClick={()=>kill(r.key)}>{t('刪除','Supprimer')}</button></li>)}</ul></section>}
    </div>}{log&&<LogForm w={w} onClose={()=>setLog(false)}/>}</>}

import {useEffect,useMemo,useState} from 'react';
import {C,card,ofCard,src} from '../lib/content';
import {t,tt} from '../lib/i18n';
import {DAY,boxOf,deal,doneToday,lvl,rate,shuffle,type Person,type Range} from '../lib/study';
import {flush} from '../lib/store';
import {Focus,go} from '../ui/bits';
import {MusclePic} from '../ui/Body';
import {SPRING} from '../ui/Reformer';
import {Spring,levels} from './Today';

export function Cards({me,range,back}:{me:Person;range:Range;back:string}){
  const first=()=>{const d=range==='auto'?doneToday(me.id):0;return deal(me,range,d>0&&d<DAY?DAY-d:DAY)};
  const[q,setQ]=useState<string[]>(first),[size,setSize]=useState(q.length),[ok,setOk]=useState(0),[open,setOpen]=useState(false),[pick,setPick]=useState(-1),[up,setUp]=useState(0),[again,setAgain]=useState(0);
  const c=card[q[0]],ord=useMemo(()=>c?.o?shuffle(c.o.map((_,i)=>i)):[],[q[0],ok,again]);
  const right=c?.o?pick===0:true;
  const grade=(g:0|1|2)=>{const[a,b]=rate(me.id,q[0],g);if(b>a)setUp(up+1);if(g===0){setAgain(again+1);setQ([...q.slice(1),q[0]])}else{setOk(ok+1);setQ(q.slice(1));if(q.length===1)flush()}setOpen(false);setPick(-1);scrollTo(0,0)};
  useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.metaKey||e.ctrlKey||e.altKey||!c)return;const k=e.key;if(!open){if(c.o&&/^[1-4]$/.test(k)&&ord[+k-1]!=null){setPick(ord[+k-1]);setOpen(true)}else if(!c.o&&(k===' '||k==='Enter')){e.preventDefault();setOpen(true)}}else if(!right){if(k==='Enter'||k===' '){e.preventDefault();grade(0)}}else if(k==='1'&&!c.o)grade(0);else if(k==='2')grade(1);else if(k==='3'||k==='Enter'){e.preventDefault();grade(2)}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)});
  const quit=()=>{flush();go(back)};
  if(!c)return <Focus onClose={quit}><div className="end"><h1>{size?t('做完了','Terminé'):t('這個範圍沒有卡片','Aucune carte ici')}</h1>{size>0&&<p>{t(`${size} 張，${up} 張升級${again?`，${again} 次答錯後重考`:''}`,`${size} cartes, ${up} ont monté d’un ressort${again?`, ${again} reprise${again>1?'s':''}`:''}`)}</p>}<Spring me={me}/><div className="acts"><button onClick={()=>{const n=deal(me,range,DAY);setQ(n);setSize(n.length);setOk(0);setUp(0);setAgain(0)}}>{t('再練 12 張','12 de plus')}</button><button className="go" onClick={quit}>{t('結束','Fermer')}</button></div></div></Focus>;
  const l=lvl(boxOf(me.id,c.id));
  return <Focus onClose={quit} mid={<span className="steps" role="img" aria-label={`${ok}/${size}`}>{Array.from({length:size},(_,i)=><i key={i} className={i<ok?'on':''}/>)}</span>} right={<span className="num">{ok+1}/{size}</span>}
    foot={!open?c.o?null:<button className="go" onClick={()=>setOpen(true)}>{t('看答案','Voir la réponse')}</button>:!right?<button className="go" onClick={()=>grade(0)}>{t('下一張','Carte suivante')}</button>:<div className={c.o?'rate two':'rate'}>{!c.o&&<button onClick={()=>grade(0)}>{t('不會','Je ne savais pas')}</button>}<button onClick={()=>grade(1)}>{c.o?t('用猜的','Au hasard'):t('有點難','Difficile')}</button><button className="go" onClick={()=>grade(2)}>{t('會了','Je savais')}</button></div>}>
    <article className="flash" key={q[0]+again}><header><span>{src(c)}</span><span className="lv" title={l?levels()[l-1]:''}><i style={{background:l?SPRING[l-1]:'transparent'}}/>{l?levels()[l-1].split(t('，',', '))[0]:t('新卡片','Nouvelle')}</span></header>
      {ofCard[c.id]&&<div className="fig wide"><MusclePic k={ofCard[c.id].k}/></div>}<h1>{c.z}</h1><p className="en" lang="en">{c.e}</p>
      {c.o&&<div className="opts">{ord.map(i=><button key={i} disabled={open} className={open?i===0?'yes':i===pick?'no':'dim':''} onClick={()=>{setPick(i);setOpen(true)}}>{c.o![i][0]}{c.o![i][1]&&<span className="en" lang="en">{c.o![i][1]}</span>}</button>)}</div>}
      {open&&<div className="ans" role="status">{c.o&&<p className={right?'ok':'bad'}>{right?t('答對了','Juste'):t('答錯了，等一下再考一次','Faux, la carte revient dans un instant')}</p>}{c.a&&<p>{c.a}</p>}{c.ae&&<p className="en" lang="en">{c.ae}</p>}</div>}
    </article></Focus>}
export const rangeName=(r:Range)=>r==='auto'?t('跟著團練進度','Au rythme du plan'):r==='all'?t('全部','Tout'):(()=>{const s=C.sess.find(x=>x.n===r)!;return t(`第 ${r} 次：${s.t[0]}`,`Séance ${r} : ${tt(s.t)}`)})();

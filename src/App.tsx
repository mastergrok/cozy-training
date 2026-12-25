import {useCallback,useEffect,useState} from 'react';
import {C,move,setContent,type Content,type Path} from './lib/content';
import {isFr,setFr,t,tt} from './lib/i18n';
import {readContent,type Keys} from './lib/repo';
import {connect,disconnect,flush,keepFresh,pending,pull,pullAll,syncState,useData} from './lib/store';
import {addPerson,expected,people,pf,setPerson,springs,type Person} from './lib/study';
import {Icon,Link,Seg,Sheet,go} from './ui/bits';
import {Logo,Sun} from './ui/Logo';
import {Coil} from './ui/Reformer';
import {Gate,Lang,Login,Setup} from './views/Login';
import {Today} from './views/Today';
import {Cards} from './views/Cards';
import {Essay,Practice,Test} from './views/Practice';
import {Drill} from './views/Drill';
import {Look,type Kind} from './views/Look';
import {Atlas,MovePage} from './views/Moves';
import {FigDefs,OpenMove} from './ui/Fig';
import {Plan,PlanPage} from './views/Plan';
import {Progress} from './views/Progress';

const KS='cozy.s',KM='cozy.me';
const stored=():Keys|null=>{try{return JSON.parse(localStorage.getItem(KS)||'null')}catch{return null}};
const useHash=()=>{const[h,s]=useState(location.hash);useEffect(()=>{const f=()=>{s(location.hash);if(!/^#\/progress/.test(location.hash))scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return h};
const names=()=>['team',...people().map(p=>pf(p.id))];

export function App(){
  const h=useHash(),[keys,setKeys]=useState(stored),[ready,setReady]=useState(false),[bad,setBad]=useState(false),[,again]=useState(0),[me,setMe]=useState(()=>localStorage.getItem(KM)||'');
  const setup=h.match(/^#setup=([\w-]{43}=?)/)?.[1],re=()=>again(x=>x+1);
  const open=async(k:Keys)=>{setContent(await readContent<Content>(k.k));await connect(k);try{localStorage.setItem(KS,JSON.stringify(k))}catch{}await pull('team');pullAll(people().map(p=>pf(p.id)));setKeys(k);setReady(true);if(/setup=/.test(location.hash)||!location.hash)history.replaceState(null,'','#/today'),dispatchEvent(new HashChangeEvent('hashchange'))};
  const boot=()=>{setBad(false);if(keys&&!ready&&!setup)(async()=>{try{setContent(await readContent<Content>(keys.k));await connect(keys);setReady(true);pullAll(names()).then(()=>flush())}catch{setBad(true)}})()};
  useEffect(boot,[]);
  useEffect(()=>ready?keepFresh(names):undefined,[ready]);
  if(setup)return <Gate onLang={re}><Setup k={setup} onDone={open}/></Gate>;
  if(!keys)return <Gate onLang={re}><Login onDone={open}/></Gate>;
  if(!ready)return <div className="wait-page"><Sun size={56}/>{bad&&<><p>{t('連不上網路。','Pas de connexion.')}</p><button onClick={boot}>{t('再試一次','Réessayer')}</button></>}</div>;
  const out=async()=>{await flush();disconnect();setKeys(null);setReady(false);setMe('');location.hash=''};
  return <Inside h={h} me={me} pick={id=>{setMe(id);try{localStorage.setItem(KM,id)}catch{}}} re={re} out={out} keys={keys} setKeys={setKeys}/>}

type In={h:string;me:string;pick:(id:string)=>void;re:()=>void;out:()=>void;keys:Keys;setKeys:(k:Keys)=>void};
function Inside(p:In){
  useData();const[mv,setMv]=useState<{id:string;list:string[]}|null>(null),w:Person|undefined=p.me==='guest'?{id:'guest',n:t('訪客','Visiteur'),p:'A'}:people().find(x=>x.id===p.me);
  const open=useCallback((id:string,list?:string[])=>{if(!move[id])return;history.pushState({cozy:1},'');setMv({id,list:list?.length?list:[id]})},[]);
  useEffect(()=>{const f=()=>setMv(null);addEventListener('popstate',f);return()=>removeEventListener('popstate',f)},[]);
  return <OpenMove.Provider value={open}><FigDefs/><Screen {...p} w={w}/>{mv&&w&&<MovePage {...mv} me={w} onClose={()=>history.back()} onGo={id=>setMv({...mv,id})}/>}</OpenMove.Provider>}
function Screen({h,pick,re,out,keys,w}:In&{w?:Person}){
  const[menu,setMenu]=useState(false),P=people(),[a='today',b,c]=h.replace(/^#\/?/,'').split('/');
  if(!w)return <Who P={P} pick={id=>{pick(id);go('today')}} re={re}/>;
  if(a==='cards')return <Cards key={b+w.id} me={w} range={b==='all'?'all':b&&b!=='auto'?+b:'auto'} back={b&&b!=='auto'&&b!=='all'?'plan/'+b:'today'}/>;
  if(a==='test')return <Test key={b+w.id} me={w} kind={b==='full'?'full':'quiz'} sess={c?+c:undefined}/>;
  if(a==='essay')return <Essay/>;
  if(a==='drill')return <Drill me={w}/>;
  if(a==='look')return <Look key={b+w.id} me={w} kind={b==='mus'||b==='gear'?b:'fig' as Kind} range={c||'auto'}/>;
  const tabs:[string,string,React.ReactNode][]=[['today',t('今天','Accueil'),Icon.today],['practice',t('練習','Pratiquer'),Icon.practice],['moves',t('圖鑑','Atlas'),Icon.moves],['plan',t('計畫','Plan'),Icon.plan],['progress',t('進度','Progrès'),Icon.progress]],s=syncState();
  return <div className="app"><header className="top"><Link to="today" className="brand"><Logo width={104}/></Link><nav className="tabs" aria-label={t('主選單','Menu')}>{tabs.map(([k,n,i])=><a key={k} href={'#/'+k} aria-current={a===k?'page':undefined}>{i}<span>{n}</span></a>)}</nav><button className="who-chip" onClick={()=>setMenu(true)} aria-haspopup="dialog">{w.n}{Icon.down}</button></header>
    <main id="main" className={'page p-'+a}>{s==='token'&&<p className="warn">{t('進度只存在這支手機：GitHub 金鑰失效了。請管理的人用設定連結換一把新的。','Le suivi reste sur cet appareil : la clé GitHub ne marche plus. Il faut en remettre une avec le lien de configuration.')}</p>}
      {a==='practice'?<Practice me={w}/>:a==='moves'?<Atlas me={w} tab={b}/>:a==='plan'?b?<PlanPage id={b} me={w}/>:<Plan/>:a==='progress'?<Progress me={w} who={b}/>:<Today me={w}/>}</main>
    {menu&&<Settings w={w} P={P} keys={keys} close={()=>setMenu(false)} re={re} out={out} change={()=>{setMenu(false);pick('')}}/>}</div>}

function Who({P,pick,re}:{P:Person[];pick:(id:string)=>void;re:()=>void}){
  const[add,setAdd]=useState(false);
  return <div className="who-page"><div className="gate-top"><Lang onChange={re}/></div><Logo width={150}/><h1>{t('你是誰？','Qui es-tu ?')}</h1><p className="soft">{t('進度會分開記。大家都看得到彼此的進度。','Chacune a son suivi. Tout le monde voit celui des autres.')}</p>
    <ul>{P.map(p=>{const s=springs(p);return <li key={p.id}><button onClick={()=>pick(p.id)}><b>{p.n}</b><Coil by={s.by} total={s.total} want={expected(p.p)} label={`${s.seen}/${s.total}`}/>{Icon.next}</button></li>})}</ul><div className="acts"><button onClick={()=>setAdd(true)}>{t('新增老師','Ajouter une prof')}</button><button onClick={()=>pick('guest')}>{t('我只是看看','Je viens juste regarder')}</button></div>{add&&<Add close={()=>setAdd(false)} done={pick}/>}</div>}
function Add({close,done}:{close:()=>void;done:(id:string)=>void}){const[n,setN]=useState(''),[p,setP]=useState<Path>('A');
  return <Sheet title={t('新增老師','Ajouter une prof')} onClose={close}><form onSubmit={e=>{e.preventDefault();if(!n.trim())return;const id=addPerson(n.trim(),p);flush();done(id)}}><label>{t('名字','Prénom')}<input required maxLength={16} value={n} onChange={e=>setN(e.target.value)}/></label><Paths v={p} set={setP}/><button className="go">{t('新增','Ajouter')}</button></form></Sheet>}
const Paths=({v,set}:{v:Path;set:(p:Path)=>void})=><div className="field"><span>{t('考試路線','Parcours')}</span><Seg label={t('考試路線','Parcours')} wrap value={v} onChange={set} options={(['A','B'] as Path[]).map(x=>[x,`${x} ${tt(C.paths[x].t)}`])}/></div>;

function Settings({w,P,keys,close,re,out,change}:{w:Person;P:Person[];keys:Keys;close:()=>void;re:()=>void;out:()=>void;change:()=>void}){
  const[pw,setPw]=useState(false),[msg,setMsg]=useState(''),s=syncState();
  if(pw)return <Sheet title={t('更改帳號密碼','Changer l’accès')} onClose={close}><Setup k={keys.k} known={keys.t} onDone={async()=>{setPw(false);setMsg(t('已更改。已經登入的手機不受影響。','C’est changé. Les appareils déjà connectés le restent.'))}}/></Sheet>;
  return <Sheet title={w.n} onClose={close}>{w.id!=='guest'&&<Paths v={w.p} set={p=>setPerson(w,{p})}/>}
    <div className="field"><span>{t('語言','Langue')}</span><Seg label={t('語言','Langue')} value={isFr()?'fr':'zh'} onChange={v=>{setFr(v==='fr');re()}} options={[['zh','中文'],['fr','Français']]}/></div>
    {msg&&<p className="saved" role="status">{msg}</p>}
    <ul className="set"><li><button onClick={change}>{t('換人','Changer de prof')}{Icon.next}</button></li><li><button onClick={()=>setPw(true)}>{t('更改帳號密碼','Changer l’identifiant ou le mot de passe')}{Icon.next}</button></li>
      <li><button onClick={async()=>{const u=`${location.origin}${location.pathname}#setup=${keys.k}`;try{await navigator.clipboard.writeText(u);setMsg(t('已複製。這條連結可以重設密碼，不要外傳。','Lien copié. Il permet de refaire le mot de passe : garde-le pour toi.'))}catch{prompt('',u)}}}>{t('複製設定連結','Copier le lien de configuration')}{Icon.next}</button></li>
      {P.length>1&&w.id!=='guest'&&<li><button onClick={()=>{if(confirm(t(`把 ${w.n} 從名單移除？進度會保留，用同一個名字新增就會回來。`,`Retirer ${w.n} de la liste ? Son suivi est gardé : il revient si tu l’ajoutes à nouveau avec le même prénom.`))){setPerson(w,{off:1});flush();change()}}}>{t(`把 ${w.n} 從名單移除`,`Retirer ${w.n} de la liste`)}{Icon.next}</button></li>}
      <li><button onClick={out}>{t('登出','Se déconnecter')}{Icon.next}</button></li></ul>
    <p className="soft sync">{s==='saving'?t('儲存中…','Enregistrement…'):s==='token'?t('只存在這支手機','Enregistré seulement ici'):s==='offline'||pending()?t('已存在這支手機，稍後同步','Enregistré ici, envoi dans un instant'):t('進度已同步','Suivi synchronisé')}</p></Sheet>}

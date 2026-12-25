import {useEffect,useRef,useState} from 'react';
import {C,muscle,names} from '../lib/content';
import {t} from '../lib/i18n';
import {ZONE,close,has,where,zoneOf,type Box,type Depth,type View,type Zone} from '../fig/anatomy';
import {Body} from '../ui/Body';
import {Seg,go} from '../ui/bits';
const ZN=():[Zone,string][]=>[['all',t('全身','Entier')],['neck',t('頸肩','Cou')],['trunk',t('軀幹','Tronc')],['arm',t('手臂','Bras')],['hip',t('髖','Hanche')],['leg',t('大腿','Cuisse')]];
export const sideName=(v:View)=>v==='f'?t('正面','Face'):t('背面','Dos');
export const depthName=(l:Depth)=>[t('表層','Surface'),t('中層','Milieu'),t('深層','Profond')][l-1];
export function Muscles(){
  const[v,setV]=useState<View>('f'),[l,setL]=useState<Depth>(1),[z,setZ]=useState<Zone|null>('all'),[bx,setBx]=useState<Box>(ZONE.all),[k,setK]=useState(''),top=useRef<HTMLDivElement>(null),chips=useRef<HTMLElement>(null),m=muscle[k];
  useEffect(()=>{const n=chips.current,b=n?.querySelector<HTMLElement>('[aria-pressed=true]');if(n&&b)n.scrollTo({left:b.offsetLeft-(n.clientWidth-b.offsetWidth)/2,behavior:'smooth'})},[z]);
  const see=(a:View,b:Depth)=>{setV(a);setL(b);if(k&&!has(k,a,b))setK('')},zoom=(x:Zone)=>{setZ(x);setBx(ZONE[x])};
  const pick=(x:string)=>{const[a,b]=where(x),q=close(x,a,b);setV(a);setL(b);setK(x);setBx(q);setZ((Object.keys(ZONE) as Zone[]).find(n=>ZONE[n]===q)||null);const y=top.current!.getBoundingClientRect().top;if(y<0||y>innerHeight*.4)scrollTo({top:scrollY+y-12,behavior:'smooth'})};
  const G=ZN().slice(1).map(([id,n])=>[id,n,C.mus.filter(x=>zoneOf(x.k,...where(x.k))===id)] as const);
  return <div className="atlas"><div className="map" ref={top}>
      <div className="map-top"><Seg label={t('方向','Côté')} value={v} onChange={x=>see(x,l)} options={(['f','b'] as View[]).map(x=>[x,sideName(x)])}/><Seg label={t('深度','Profondeur')} value={l} onChange={x=>see(v,x)} options={([1,2,3] as Depth[]).map(x=>[x,depthName(x)])}/></div>
      <div className="stage tall"><Body v={v} l={l} zone={bx} on={k} onTap={setK}/><nav className="zones" ref={chips} aria-label={t('放大','Zoom')}>{ZN().map(([id,n])=><button key={id} aria-pressed={z===id} onClick={()=>zoom(id)}>{n}</button>)}</nav></div></div>
    <div className="side"><div className="tell" role="status">{m?<><h2>{names(m)[0]}<small>{names(m)[1]}</small></h2><p lang={t('zh-Hant-TW','en')}>{t(m.a,m.ae)}</p><p className="en" lang={t('en','zh-Hant-TW')}>{t(m.ae,m.a)}</p></>:<p className="soft">{t('點一下圖上的肌肉，或從下面挑名字。','Touche un muscle, ou choisis un nom dans la liste.')}</p>}</div>
      <button className="quiz-me" onClick={()=>go('look/mus/atlas')}>{t('考我肌肉','Teste-moi sur les muscles')}</button>
      {G.map(([id,n,L])=><section key={id} className="names"><h3>{n}</h3><div>{L.map(x=><button key={x.k} aria-pressed={x.k===k} onClick={()=>pick(x.k)}>{names(x)[0]}</button>)}</div></section>)}</div></div>}

import {useEffect,useRef,type ReactNode} from 'react';
import {t} from '../lib/i18n';
const I=({children}:{children:ReactNode})=><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const Icon={
  today:<I><path d="M13 13.200c.9-.5 1.900.3 1.700 1.400-.3 1.500-2.300 1.900-3.400.8-1.500-1.500-.7-4.200 1.500-4.800 2.900-.8 5.400 1.700 4.900 4.500"/><path d="M13 3v3.200M20 6l-2.200 2.300M23 13.200h-3M6 6l2.200 2.300M3 13.200h3M7.800 20.200 6.200 22M18.600 20l1.500 1.700M13 21.200V23"/></I>,
  practice:<I><rect x="4" y="8" width="13" height="15" rx="2.500"/><path d="M8.500 4.500h11a2.500 2.500 0 0 1 2.500 2.500v11.500"/><path d="M7.800 13h5.400M7.800 17h3.400"/></I>,
  moves:<I><circle cx="6.200" cy="5.800" r="2.300"/><path d="M8 9.200l4.200 10.300L22 8.500M9 12.200l6.500-.8"/><path d="M3.500 23h19"/></I>,
  plan:<I><path d="M6.500 4v18"/><circle cx="6.500" cy="7" r="2.200" fill="currentColor"/><circle cx="6.500" cy="19" r="2.200"/><path d="M12 7h10M12 13h7M12 19h10"/></I>,
  progress:<I><path d="M3 18 6 7l3 12 3-12 3 12 3-12 3 12 2-8"/></I>,
  play:<I><path d="M9 6.200v13.600a.8.8 0 0 0 1.200.7l10.600-6.800a.8.8 0 0 0 0-1.400L10.200 5.500A.8.8 0 0 0 9 6.200z" fill="currentColor"/></I>,
  pause:<I><path d="M9.500 6v14M16.500 6v14" strokeWidth="4"/></I>,
  close:<I><path d="M6 6l14 14M20 6 6 20"/></I>,
  back:<I><path d="M16 5l-8 8 8 8"/></I>,
  next:<I><path d="M10 5l8 8-8 8"/></I>,
  down:<I><path d="M6 10l7 7 7-7"/></I>,
  check:<I><path d="M5 14l5.500 5.500L21.500 7.500"/></I>,
  more:<I><path d="M5 8h16M5 13h16M5 18h16"/></I>};
export const go=(h:string)=>{location.hash='#/'+h};
export const Link=({to,children,className}:{to:string;children:ReactNode;className?:string})=><a href={'#/'+to} className={className}>{children}</a>;
export function Sheet({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
  const r=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=r.current!;if(!d.open)d.showModal();return()=>d.close()},[]);
  return <dialog ref={r} className="sheet" aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===r.current)onClose()}}><div className="sheet-in"><header><h2>{title}</h2><button className="icon" onClick={onClose} aria-label={t('關閉','Fermer')}>{Icon.close}</button></header>{children}</div></dialog>}
export function Seg<T extends string|number>({value,options,onChange,label,wrap}:{value:T;options:[T,string][];onChange:(v:T)=>void;label:string;wrap?:boolean}){
  return <div className={wrap?'seg wrap':'seg'} role="group" aria-label={label}>{options.map(([v,n])=><button key={String(v)} type="button" aria-pressed={v===value} onClick={()=>onChange(v)}>{n}</button>)}</div>}
export const Focus=({onClose,mid,right,children,foot}:{onClose:()=>void;mid?:ReactNode;right?:ReactNode;children:ReactNode;foot?:ReactNode})=><div className="focus"><header className="focus-top"><button className="icon" onClick={onClose} aria-label={t('離開','Quitter')}>{Icon.close}</button><div className="focus-mid">{mid}</div><div className="focus-right">{right}</div></header><main className="focus-main">{children}</main>{foot&&<footer className="focus-foot"><div>{foot}</div></footer>}</div>;

// 每筆資料 = [值, 時間]。兩支手機同時改時，留時間比較新的那一筆。
import {useSyncExternalStore} from 'react';
import {importKey,unb64} from './crypto';
import {Fail,readDoc,writeDoc,type Keys} from './repo';
type Rec=[unknown,number];type Doc=Record<string,Rec>;
type F={d:Doc;sha?:string;etag?:string;dirty:boolean;ver:number;busy?:boolean};
export type Sync='ok'|'saving'|'offline'|'token';
const files=new Map<string,F>(),subs=new Set<()=>void>();
let ver=0,status:Sync='ok',key:CryptoKey|null=null,tok='',timer=0;
const bump=()=>{ver++;subs.forEach(f=>f())};
const LS='cozy.f.';
const path=(n:string)=>n+'.bin';
const file=(n:string)=>{let f=files.get(n);if(!f){let c:Partial<F>={};try{c=JSON.parse(localStorage.getItem(LS+n)||'{}')}catch{}f={d:c.d||{},sha:c.sha,dirty:!!c.dirty,ver:0};files.set(n,f)}return f};
const keep=(n:string)=>{const f=file(n);try{localStorage.setItem(LS+n,JSON.stringify({d:f.d,sha:f.sha,dirty:f.dirty}))}catch{}};
export const useData=()=>useSyncExternalStore(f=>{subs.add(f);return()=>{subs.delete(f)}},()=>ver);
export const syncState=()=>status;
const setStatus=(s:Sync)=>{if(s!==status){status=s;bump()}};
export async function connect(k:Keys){key=await importKey(unb64(k.k));tok=k.t}
export function disconnect(){clearTimeout(timer);key=null;tok='';files.clear();status='ok';Object.keys(localStorage).filter(k=>k.startsWith('cozy.')&&k!=='cozy.lang').forEach(k=>localStorage.removeItem(k));bump()}
export const get=<T,>(n:string,k:string):T|undefined=>file(n).d[k]?.[0] as T|undefined;
export const list=<T,>(n:string,p:string):[string,T][]=>Object.entries(file(n).d).filter(([k,r])=>k.startsWith(p)&&r[0]!=null).map(([k,r])=>[k.slice(p.length),r[0] as T]);
export const touched=(n:string)=>Object.values(file(n).d).reduce((a,r)=>Math.max(a,r[1]),0);
export function put(n:string,k:string,v:unknown){const f=file(n);f.d={...f.d,[k]:[v,Date.now()]};f.dirty=true;f.ver++;keep(n);bump();clearTimeout(timer);timer=window.setTimeout(()=>flush(),25000)}
function merge(n:string,r:Doc){const f=file(n);let mine=false;const o:Doc={...r};for(const k in f.d){if(!o[k]||f.d[k][1]>o[k][1]){o[k]=f.d[k];mine=true}}f.d=o;if(mine){f.dirty=true}}
export async function pull(n:string,force=false){if(!key)return;const f=file(n);try{const r=await readDoc<Doc>(key,tok,path(n),force?undefined:f.etag);if('doc'in r){merge(n,r.doc);f.sha=r.sha;f.etag=r.etag;keep(n);bump()}else if('none'in r){f.sha=undefined}if(status!=='saving')setStatus('ok')}catch(e){setStatus(e instanceof Fail&&e.code==='token'?'token':'offline')}}
async function push(n:string,last=false){const f=file(n);if(!key||!f.dirty||f.busy)return;f.busy=true;setStatus('saving');
  try{for(let i=0;i<5;i++){const v=f.ver;try{f.sha=await writeDoc(key,tok,path(n),f.d,f.sha,last);f.etag=undefined;if(f.ver===v)f.dirty=false;keep(n);break}catch(e){if(e instanceof Fail&&e.code==='conflict'&&i<4){if(i)await new Promise(r=>setTimeout(r,700*i));await pull(n,true);continue}throw e}}setStatus('ok')}
  catch(e){setStatus(e instanceof Fail&&e.code==='token'?'token':'offline')}finally{f.busy=false}}
export const pending=()=>[...files.values()].some(f=>f.dirty);
export async function flush(last=false){clearTimeout(timer);for(const n of files.keys())await push(n,last);if(pending()&&status!=='token')timer=window.setTimeout(()=>flush(),30000)}
export const pullAll=(names:string[])=>Promise.all(names.map(n=>pull(n)));
let lastPull=0;
export function keepFresh(names:()=>string[]){const f=()=>{if(document.visibilityState==='hidden')flush(true);else if(Date.now()-lastPull>45000){lastPull=Date.now();pullAll(names()).then(()=>flush())}};lastPull=Date.now();document.addEventListener('visibilitychange',f);window.addEventListener('online',f);return()=>{document.removeEventListener('visibilitychange',f);window.removeEventListener('online',f)}}

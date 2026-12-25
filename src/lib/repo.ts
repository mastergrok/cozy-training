// 資料放在另一個 GitHub 儲存庫，內容全部加密。這裡沒有任何密碼或金鑰。
import {b64,unb64,derive,importKey,seal,unseal} from './crypto';
export const OWNER='mastergrok',DATA='cozy-training-data';
const API=`https://api.github.com/repos/${OWNER}/${DATA}`;
const ITER=600000;
export type Keys={k:string;t:string};
type Vault={v:1;s:string;i:number;d:string};
export class Fail extends Error{constructor(public code:'novault'|'bad'|'net'|'token'|'conflict'){super(code)}}
const head=(t:string)=>({Authorization:`Bearer ${t}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const who={name:'Cozy Training',email:'training@cozypilates.net'};

async function getVault():Promise<{v:Vault;sha?:string}>{
  let r:Response;
  try{r=await fetch(`${API}/contents/vault.json`,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});if(r.status===403||r.status===429)throw 0;if(r.ok){const j=await r.json();return{v:JSON.parse(atob(j.content.replace(/\s/g,''))),sha:j.sha}}if(r.status===404)throw new Fail('novault')}
  catch(e){if(e instanceof Fail)throw e;try{r=await fetch(`https://raw.githubusercontent.com/${OWNER}/${DATA}/main/vault.json`,{cache:'no-store'})}catch{throw new Fail('net')}if(r.status===404)throw new Fail('novault');if(!r.ok)throw new Fail('net');return{v:await r.json()}}
  throw new Fail('net');
}
export async function signIn(id:string,pw:string):Promise<Keys>{
  const{v}=await getVault();const key=await derive(id,pw,unb64(v.s),v.i);
  try{return await unseal<Keys>(key,unb64(v.d))}catch{throw new Fail('bad')}
}
export async function saveVault(id:string,pw:string,keys:Keys){
  const salt=crypto.getRandomValues(new Uint8Array(16));const key=await derive(id,pw,salt,ITER);
  const v:Vault={v:1,s:b64(salt),i:ITER,d:b64(await seal(key,keys))};
  let sha:string|undefined;try{sha=(await getVault()).sha}catch(e){if(!(e instanceof Fail)||e.code!=='novault')throw e}
  let r:Response;try{r=await fetch(`${API}/contents/vault.json`,{method:'PUT',headers:head(keys.t),body:JSON.stringify({message:'login',content:btoa(JSON.stringify(v)),committer:who,...(sha?{sha}:{})})})}catch{throw new Fail('net')}
  if(r.status===409||r.status===422)throw new Fail('conflict');if(!r.ok)throw new Fail('token');
}
export async function readDoc<T>(key:CryptoKey,t:string,path:string,etag?:string):Promise<{same:true}|{none:true}|{doc:T;sha:string;etag:string}>{
  let r:Response;try{r=await fetch(`${API}/contents/${path}`,{headers:{...head(t),...(etag?{'If-None-Match':etag}:{})},cache:'no-store'})}catch{throw new Fail('net')}
  if(r.status===304)return{same:true};if(r.status===404)return{none:true};if(r.status===401||r.status===403)throw new Fail('token');if(!r.ok)throw new Fail('net');
  const j=await r.json();return{doc:await unseal<T>(key,unb64(j.content)),sha:j.sha,etag:r.headers.get('etag')||''}
}
export async function writeDoc(key:CryptoKey,t:string,path:string,doc:unknown,sha?:string,last=false):Promise<string>{
  const body=JSON.stringify({message:'save',content:b64(await seal(key,doc)),committer:who,...(sha?{sha}:{})});
  let r:Response;try{r=await fetch(`${API}/contents/${path}`,{method:'PUT',headers:head(t),body,keepalive:last&&body.length<60000})}catch{throw new Fail('net')}
  if(r.status===409||r.status===422)throw new Fail('conflict');if(r.status===401||r.status===403||r.status===404)throw new Fail('token');if(!r.ok)throw new Fail('net');
  return(await r.json()).content.sha as string
}
export async function readContent<T>(k:string):Promise<T>{const r=await fetch('./content.bin',{cache:'no-cache'});if(!r.ok)throw new Fail('net');return unseal<T>(await importKey(unb64(k)),new Uint8Array(await r.arrayBuffer()))}

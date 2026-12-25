import {deflateSync,inflateSync,strToU8,strFromU8} from 'fflate';
const sub=crypto.subtle;
type Bytes=Uint8Array<ArrayBuffer>;
export const b64=(u:Uint8Array)=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)};
export const unb64=(s:string):Bytes=>{const b=atob(s.replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
export const importKey=(raw:Bytes)=>sub.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
export async function seal(key:CryptoKey,obj:unknown):Promise<Bytes>{const iv=crypto.getRandomValues(new Uint8Array(12));const c=new Uint8Array(await sub.encrypt({name:'AES-GCM',iv},key,new Uint8Array(deflateSync(strToU8(JSON.stringify(obj))))));const o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
export async function unseal<T>(key:CryptoKey,u:Bytes):Promise<T>{const p=await sub.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12));return JSON.parse(strFromU8(inflateSync(new Uint8Array(p)))) as T}
export async function derive(id:string,pw:string,salt:Bytes,iterations:number){const base=await sub.importKey('raw',new TextEncoder().encode(id.trim().toLowerCase().normalize('NFKC')+'\n'+pw.normalize('NFKC')),'PBKDF2',false,['deriveKey']);return sub.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}

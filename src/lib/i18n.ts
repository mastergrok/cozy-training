let fr=false;
try{fr=localStorage.getItem('cozy.lang')==='fr'}catch{}
export const isFr=()=>fr;
export const unset=()=>{try{return !localStorage.getItem('cozy.lang')}catch{return false}};
export function setFr(v:boolean){fr=v;try{localStorage.setItem('cozy.lang',v?'fr':'zh')}catch{}document.documentElement.lang=v?'fr':'zh-Hant-TW'}
export const t=(zh:string,f:string)=>fr?f:zh;
export type Two=[string,string]|string[];
export const tt=(p:Two)=>p[fr?1:0];

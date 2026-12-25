import type {Two} from './i18n';
import type {Spec} from '../fig/scene';
import type {Gear} from '../fig/parts';
import {isFr,t,tt} from './i18n';
export type Path='A'|'B';
export type Card={id:string;b:number;m:string;p:number;z:string;e:string;o?:string[][];a:string;ae:string;mus?:1};
export type Move={id:string;m:string;z:string;e:string;l:number;f:string;g:string};
export type Muscle={k:string;c:string;z:string;e:string;a:string;ae:string};
export type Piece={k:string;z:string;e:string;f:string;t:Two;s:string;sw?:string[][];tag?:string[][]};
export type Machine={k:Gear;z:string;e:string;f:string;t:Two;P:Piece[]};
export type Sess={n:number;d:string;m?:1;t:Two;r:[string,number,number][];p:number;flow?:string[][];top?:[string,string,string,number,number][];mv?:string[];mvA?:string[];mvB?:Two;task?:Two;bring?:Two;pass:Two};
export type Week={id:string;n:number;m:number;t:Two;h:Two;cat?:Cat};
export type Cat='self'|'obs'|'teach';
export type App='mat'|'ref'|'cad'|'cha'|'bar';
export type Content={cards:Card[];moves:Move[];figs:Record<string,Spec>;mus:Muscle[];gear:Machine[];cases:string[][];essays:[string,string,string[]][];mods:Record<string,string[]>;sess:Sess[];flow:string[][];roles:string[][];tasks:string[][];ask:string[][];exam:string[][];gates:string[][];hours:Record<App,[number,number,number]>;hoursOff:Record<Path,number[]>;links:Record<string,string>;err:(string|number)[][];week:Week[];rota:Record<Path,App[]>;app:Record<App,Two>;cat:Record<Cat,Two>;paths:Record<Path,{t:Two;c:Two}>;notes:Record<string,Two>;crit:string[][];team:{id:string;n:string;p:Path}[]};
export let C:Content;
export let card:Record<string,Card>={},move:Record<string,Move>={},muscle:Record<string,Muscle>={},ofCard:Record<string,Muscle>={};
export function setContent(c:Content){C=c;card=Object.fromEntries(c.cards.map(x=>[x.id,x]));move=Object.fromEntries(c.moves.map(x=>[x.id,x]));muscle=Object.fromEntries(c.mus.map(x=>[x.k,x]));ofCard=Object.fromEntries(c.mus.map(x=>[x.c,x]))}
export const CATS:Cat[]=['self','obs','teach'];
export const appsOf=(p:Path):App[]=>p==='A'?['mat','ref','cad','cha','bar']:['mat','ref'];
const onlyA=(m:string)=>m==='TT'||m==='CH'||m==='BA';
export const inPath=(p:Path)=>(x:{m:string})=>p==='A'||!onlyA(x.m);
export const mod=(m:string)=>tt(C.mods[m]);
export const EXMODS=['M1','M2','M3','R1','R2','R3','TT','CH','BA'];
export const level=(l:number)=>[t('初級','Débutant'),t('中級','Intermédiaire'),t('高級','Avancé'),t('超高級','Très avancé')][l-1];
export const src=(c:Card)=>c.m==='HB'?t('通用常識，請用紙本手冊核對','Connaissance générale, à vérifier dans le manuel'):`${mod(c.m)} ${t(`第 ${c.p} 頁`,`p. ${c.p}`)}`;
// Nom principal et second nom, selon la langue
export const names=(m:{z:string;e:string}):[string,string]=>isFr()?[m.e,m.z]:[m.z,m.e];
export const focus=(m:Move)=>t(m.f,m.g);
// Appareils et pièces : nom français en français, anglais en second
export const gname=(m:{z:string;e:string;f:string}):[string,string]=>isFr()?[m.f,m.e===m.f?m.z:m.e]:[m.z,m.e];
export const psrc=(s:string)=>s==='m'?t('Balanced Body 說明書','Manuel Balanced Body'):s==='g'?t('通用常識，請用紙本手冊核對','Connaissance générale, à vérifier dans le manuel'):`${mod(s.slice(0,2))} ${t(`第 ${s.slice(2)} 頁`,`p. ${s.slice(2)}`)}`;
export const glue=(s:string)=>s.replace(/ /g,'\u00a0').replace(/–/g,'–\u2060');
export const pages=(r:[string,number,number][])=>r.map(([m,a,b])=>glue(`${mod(m)} ${t(`第 ${a}–${b} 頁`,`p. ${a} à ${b}`)}`)).join(t('、',', '));
// 日期
const p2=(n:number)=>String(n).padStart(2,'0');
export const iso=(d:Date)=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
export const today=()=>iso(new Date());
const D0=Date.UTC(2026,11,1);
export const dn=(s:string)=>{const[y,m,d]=s.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-D0)/864e5)};
export const undn=(n:number)=>new Date(D0+n*864e5).toISOString().slice(0,10);
export const now=()=>dn(today());
export const monday=(n=now())=>n-((new Date(D0+n*864e5).getUTCDay()+6)%7);
const f=(s:string,o:Intl.DateTimeFormatOptions)=>new Date(dn(s)*864e5+D0).toLocaleDateString(isFr()?'fr-FR':'zh-TW',{...o,timeZone:'UTC'});
export const dShort=(s:string)=>{const[,m,d]=s.split('-').map(Number);return isFr()?f(s,{day:'numeric',month:'short'}):`${m}/${d}`};
export const dLong=(s:string)=>{const[,m,d]=s.split('-').map(Number);return isFr()?f(s,{weekday:'long',day:'numeric',month:'long'}):`${m} 月 ${d} 日，${f(s,{weekday:'long'})}`};
export const nextSess=()=>C.sess.find(s=>s.d>=today());
export const block=()=>{const s=nextSess();return s?Math.min(10,Math.max(2,s.n)):10};
export const EXAM_FROM='2027-12-11';

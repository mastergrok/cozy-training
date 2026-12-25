import {C,card,inPath,block,now,today,dn,type Path,type Card,type Move,type App,type Cat,appsOf,CATS} from './content';
import {get,list,put} from './store';
export type Person={id:string;n:string;p:Path};
export const pf=(id:string)=>'p-'+id;
type Prof={n:string;p:Path;off?:1};
const everyone=()=>{const o=new Map(C.team.map(x=>[x.id,{...x} as Person&Prof]));for(const[id,v]of list<Prof>('team','profile:'))o.set(id,{id,...v});return[...o.values()]};
export const people=():Person[]=>everyone().filter(x=>!x.off);
export function addPerson(n:string,p:Path){const old=everyone().find(x=>x.n.toLowerCase()===n.toLowerCase()),id=old?.id||uid();put('team','profile:'+id,{n,p});return id}
export const setPerson=(w:Person,x:Partial<Prof>)=>put('team','profile:'+w.id,{n:w.n,p:w.p,...x});
export const shuffle=<T,>(a:T[]):T[]=>{const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
export const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);

// 卡片：[熟練度 0–5, 下次日期]。熟練度 1 黃、2 藍、3 紅、4–5 黑
type Box=[number,number];
const GAP=[0,1,3,7,16,35];export const DAY=12;
export const boxOf=(w:string,id:string)=>get<Box>(pf(w),'c:'+id);
export const doneToday=(w:string)=>get<number>(pf(w),'d:'+today())||0;
export const deck=(p:Path)=>C.cards.filter(inPath(p));
export type Range='auto'|'all'|number;
export const pool=(p:Path,r:Range)=>deck(p).filter(c=>r==='all'||(r==='auto'?c.b<=block():c.b===r));
export function deal(w:Person,r:Range,n:number){const t=now(),L=pool(w.p,r),bx=new Map(L.map(c=>[c.id,boxOf(w.id,c.id)]));
  const due=shuffle(L.filter(c=>{const b=bx.get(c.id);return b&&b[1]<=t})).sort((a,b)=>bx.get(a.id)![1]-bx.get(b.id)![1]);
  const fresh=L.filter(c=>!bx.get(c.id)),top=Math.max(...fresh.map(c=>c.b));
  const news=[...shuffle(fresh.filter(c=>c.b===top)),...shuffle(fresh)],rest=shuffle(L.filter(c=>bx.get(c.id))).sort((a,b)=>bx.get(a.id)![0]-bx.get(b.id)![0]);
  const out=due.slice(0,fresh.length?Math.max(1,n-2):n).map(c=>c.id);
  for(const c of[...news,...due,...rest]){if(out.length>=n)break;if(!out.includes(c.id))out.push(c.id)}return out}
export const lvl=(b?:Box)=>!b||!b[0]?0:Math.min(4,b[0]);
export function rate(w:string,id:string,g:0|1|2):[number,number]{const f=pf(w),o=boxOf(w,id),t=now(),was=lvl(o);let n:Box;
  if(g===0)n=[0,t];else{const b=g===1?Math.max(1,o?.[0]||0):Math.min(5,(o?.[0]||0)+1);n=g===2&&o&&o[0]&&o[1]>t?o:[b,t+(g===1?1:GAP[b])]}
  if(n!==o)put(f,'c:'+id,n);tally(w,card[id].m,g>0);if(g)put(f,'d:'+today(),doneToday(w)+1);return[was,lvl(n)]}
export function tally(w:string,m:string,ok:boolean){const v=get<[number,number]>(pf(w),'m:'+m)||[0,0];put(pf(w),'m:'+m,[v[0]+(ok?1:0),v[1]+(ok?0:1)])}
export function springs(w:Person){const n=[0,0,0,0,0];for(const c of deck(w.p))n[lvl(boxOf(w.id,c.id))]++;return{by:n.slice(1),seen:n[1]+n[2]+n[3]+n[4],total:deck(w.p).length}}
export function expected(p:Path,at=today()){const L=deck(p),S=C.sess.filter(s=>s.n>=2&&s.n<=10);let from=dn('2026-12-25'),sum=0;for(const s of S){const k=L.filter(c=>c.b===s.n).length,to=dn(s.d),x=dn(at);if(x>=to)sum+=k;else{sum+=k*Math.max(0,x-from)/(to-from);break}from=to}return sum}
export const due=(w:Person)=>pool(w.p,'auto').filter(c=>{const b=boxOf(w.id,c.id);return b&&b[1]<=now()}).length;
export function weak(w:Person,n=3){return list<[number,number]>(pf(w.id),'m:').map(([m,[ok,no]])=>({m,ok,all:ok+no,r:ok/(ok+no)})).filter(x=>x.all>=6&&x.r<.85).sort((a,b)=>a.r-b.r).slice(0,n)}
export const streak=(w:string)=>{let k=0,d=now();const has=(x:number)=>!!get(pf(w),'d:'+new Date(Date.UTC(2026,11,1)+x*864e5).toISOString().slice(0,10));if(!has(d))d--;while(has(d)){k++;d--}return k};

// 考試
export type Paper={kind:'quiz'|'full';ids:string[];ord:number[][];ans:(number|string|null)[];mk:(number|null)[];end:number;sess?:number;done?:number;who:string};
export function paper(w:Person,kind:'quiz'|'full',b=block()):Paper{const L=deck(w.p);let q:Card[];
  if(kind==='quiz'){const cur=[...shuffle(L.filter(c=>c.b===b&&!c.mus)).slice(0,8),...shuffle(L.filter(c=>c.b===b&&c.mus)).slice(0,2)];q=[...cur,...shuffle(L.filter(c=>c.b<b)).slice(0,5)];for(const c of shuffle(L.filter(c=>c.b===b&&!cur.includes(c)))){if(q.length>=15)break;q.push(c)}}
  else{const per=[2,3,4,5,6,7,8,9,10].map(k=>shuffle(L.filter(c=>c.b===k&&!c.mus)));q=[];for(let i=0;q.length<28&&i<400;i++){const c=per[i%9].pop();if(c)q.push(c)}q.push(...shuffle(L.filter(c=>c.mus)).slice(0,2))}
  q=shuffle(q);return{kind,who:w.id,ids:q.map(c=>c.id),ord:q.map(c=>c.o?shuffle(c.o.map((_,i)=>i)):[]),ans:q.map(()=>null),mk:q.map(()=>null),end:kind==='full'?Date.now()+36e5:0}}
export const mark=(t:Paper,k:number)=>card[t.ids[k]].o?(t.ans[k]===0?1:0):t.mk[k];
export type Test={k:'quiz'|'full';s:number;d:string};
export type Prac={d:string;by:string;pts:number[];c:number;mv:string[];good:string;fix:string};
export type Hour={d:string;cat:Cat;ap:App;m:number;note?:string};
const recent=(a:{d:string},b:{d:string})=>a.d>b.d?1:a.d<b.d?-1:0;
export const tests=(w:string)=>list<Test>(pf(w),'t:').map(([id,v])=>({id,...v})).sort(recent);
export const pracs=(w:string)=>list<Prac>(pf(w),'p:').map(([id,v])=>({id,...v,sum:v.pts.reduce((a,b)=>a+b,0)})).sort(recent);
export const hourLog=(w:string)=>list<Hour>(pf(w),'h:').map(([id,v])=>({id,...v})).sort(recent);
export function hourSum(w:Person){const H=hourLog(w.id),A=appsOf(w.p);const g=(a:App,c:Cat)=>H.filter(h=>h.ap===a&&h.cat===c).reduce((s,h)=>s+h.m,0)/60;return CATS.map((c,i)=>({c,goal:A.reduce((s,a)=>s+C.hours[a][i],0),got:A.reduce((s,a)=>s+Math.min(g(a,c),C.hours[a][i]),0),per:A.map(a=>({a,goal:C.hours[a][i],got:g(a,c)}))}))}

// 動作：1 會做、2 會教、4 會改
export const moveBits=(w:string,id:string)=>get<number>(pf(w),'x:'+id)||0;
export const setBits=(w:string,id:string,v:number)=>put(pf(w),'x:'+id,v);
export const movesOf=(p:Path)=>C.moves.filter(inPath(p));
export const moveCount=(w:Person,L:Move[]=movesOf(w.p))=>[1,2,4].map(b=>L.filter(m=>moveBits(w.id,m.id)&b).length);
export function drawThree(p:Path,max:number){const L=shuffle(movesOf(p).filter(m=>m.l<=max)),o:Move[]=[];for(const m of L){if(o.length===3)break;if(!o.some(x=>x.m===m.m))o.push(m)}return o.map(m=>m.id)}

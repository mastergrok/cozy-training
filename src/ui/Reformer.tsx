// 核心床側面圖：彈簧 = 記住的卡片，顏色 = 熟練度；床台往右 = 全年進度
import {useId} from 'react';
export const SPRING=['#E3AE1B','#2F6F9F','#C23B22','#2B211E'];
const DARK=['#A97C06','#1C4A6E','#86240F','#000'];
const X0=96,X1=346,W=136;
const n1=(v:number)=>v.toFixed(1);
export function Reformer({by,total,want,ticks,label}:{by:number[];total:number;want:number;ticks:number[];label:string}){
  const id=useId().replace(/:/g,''),seen=by.reduce((a,b)=>a+b,0),f=total?seen/total:0,c=X0+22+(X1-X0-22)*f,at=(q:number)=>X0+22+(X1-X0-22)*q;
  const loops=Math.round(7+23*f),a=X0-14,p=(c+1-a)/loops,y=104,h=9.5;
  const col=(i:number)=>{if(!seen)return -1;let k=(i+.5)/loops*seen;for(let j=0;j<4;j++){if(k<by[j])return j;k-=by[j]}return 3};
  const back:string[]=['','','','',''],front:string[]=['','','','',''];
  for(let i=0;i<loops;i++){const x=a+i*p,j=col(i)+1;front[j]+=`M${n1(x)} ${n1(y+h)}L${n1(x+p*.62)} ${n1(y-h)}`;back[j]+=`M${n1(x+p*.62)} ${n1(y-h)}L${n1(x+p)} ${n1(y+h)}`}
  const F=['#BCA999',...SPRING],B=['#978474',...DARK];
  const e=c+W-22,rope=`M${n1(e)} 66Q${n1((e+522)/2)} ${n1(40+(522-e)*.05)} 522 37`;
  return <svg className="reformer" viewBox="0 0 560 206" role="img" aria-label={label}>
    <defs><linearGradient id={id+'w'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#EBCFA9"/><stop offset="1" stopColor="#D3A974"/></linearGradient><linearGradient id={id+'m'} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#B7AAA2"/><stop offset=".45" stopColor="#EFE9E4"/><stop offset="1" stopColor="#8F8179"/></linearGradient></defs>
    <path d="M0 196H560" stroke="#D9C0AC" strokeWidth="2"/>
    <path d="M40 140h22l-3 56H45zM498 140h22l-5 56h-14z" fill="#C99A63"/>
    <path d="M69 122 55 60" stroke={`url(#${id}m)`} strokeWidth="8" strokeLinecap="round"/><circle cx="55" cy="58" r="11" fill="#2B211E"/><circle cx="55" cy="58" r="3.6" fill="#6B5850"/>
    <rect x="518" y="34" width="8" height="90" fill={`url(#${id}m)`}/>
    <path className="move" d={rope} stroke="#F6E7D2" strokeWidth="5" fill="none"/><path className="move" d={rope} stroke="#B98B5C" strokeWidth="1.6" fill="none" strokeDasharray="5 4"/>
    <circle cx="522" cy="36" r="9" fill="#F8F3EC" stroke="#8F8179" strokeWidth="4"/>
    <path d={`M${a} 88v30`} stroke="#8F8179" strokeWidth="7" strokeLinecap="round"/>
    {back.map((d,i)=>d&&<path key={i} d={d} stroke={B[i]} strokeWidth="2.4" strokeLinecap="round"/>)}
    {front.map((d,i)=>d&&<path key={i} d={d} stroke={F[i]} strokeWidth="4.6" strokeLinecap="round"/>)}
    <g className="move" style={{transform:`translateX(${n1(c)}px)`}}>
      <circle cx="22" cy="118" r="7" fill="#6B5850"/><circle cx={W-22} cy="118" r="7" fill="#6B5850"/>
      <rect x="0" y="100" width={W} height="13" rx="3" fill="#C99A63"/>
      <rect x="-2" y="82" width={W+4} height="20" rx="9" fill="#742D11"/><rect x="6" y="85" width={W-12} height="3.4" rx="1.700" fill="#A2573A"/>
      <path d={`M${W-30} 84V60a8 8 0 0 1 16 0v24z`} fill="#5A210B"/>
      <path d={`M${W-8} 84l30-13a6 6 0 0 1 8 3l1 3a6 6 0 0 1-4 8l-26 5z`} fill="#8C3F20"/>
      <path d={`M${W-22} 66c-14-2-22 7-18 17s17 8 20-1z`} fill="none" stroke="#F6E7D2" strokeWidth="5" strokeLinejoin="round"/>
    </g>
    <rect x="20" y="119" width="520" height="24" rx="5" fill={`url(#${id}w)`}/><path d="M24 139.500H536" stroke="#B98B5C" strokeWidth="2" opacity=".6"/>
    {ticks.map((q,i)=><path key={i} d={`M${n1(at(q))} 124v9`} stroke="#8A5A2E" strokeWidth="2" strokeLinecap="round"/>)}
    <path d={`M${n1(at(want))} 146l9 14h-18z`} fill="#D5840B"/>
  </svg>}
export function Coil({by,total,want,label}:{by:number[];total:number;want?:number;label:string}){
  return <span className="coil" role="img" aria-label={label}>{by.map((n,i)=>n>0&&<i key={i} style={{width:`${n/total*100}%`,background:SPRING[i]}}/>)}{want!=null&&<b style={{left:`${Math.min(100,want/total*100)}%`}}/>}</span>}
export const Bar=({v,max,label,tone='#742D11'}:{v:number;max:number;label:string;tone?:string})=><span className="coil" role="img" aria-label={label}><i style={{width:`${max?Math.min(100,v/max*100):0}%`,background:tone}}/></span>;

// 用幾何線條重畫的工作室標誌
const RAYS='M421.5 157V183M474 176 453 195M502 239.5H476M479 300 459 285M407 314 418 288M354 282 378 270M352 229 376 236M368 177 386 200';
const spiral=()=>{const cx=432,cy=238,a0=-1.28,n=60,turns=2.12;let d='';for(let i=0;i<=n;i++){const q=i/n,a=a0-q*turns*Math.PI*2,r=39.5-35.5*Math.pow(q,.86);d+=`${i?'L':'M'}${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`}return d};
const S=spiral();
export const Sun=({size=28,color='#D5840B'}:{size?:number;color?:string})=><svg className="sun" width={size} height={size} viewBox="336 142 180 180" aria-hidden="true" fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round"><path d={RAYS} strokeWidth="13"/><path d={S} strokeWidth="9.5"/></svg>;
export const Logo=({width=180}:{width?:number})=><svg width={width} viewBox="36 146 926 380" role="img" aria-label="Cozy Pilates">
  <defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="180" y1="150" x2="957" y2="519"><stop stopColor="#E99E5F"/><stop offset=".45" stopColor="#DF7A47"/><stop offset="1" stopColor="#D96245"/></linearGradient></defs>
  <g fill="none" stroke="url(#lg)" strokeLinejoin="round">
    <path strokeWidth="34" d="M310.4 194.6A64 64 0 1 0 310.4 273.4"/>
    <path strokeWidth="12.5" strokeLinecap="round" d={RAYS}/><path strokeWidth="9.5" strokeLinecap="round" d={S}/>
    <path strokeWidth="34" d="M948 393C932 385 916 376.5 898 376.5C872 376.5 857 389 857 406C857 427 877 433 899 438.5C922 444 940 453 940 473C940 491 922 502 897 502C876 502 859 491 845 476"/>
  </g>
  <g fill="url(#lg)" stroke="url(#lg)" strokeWidth="5" strokeLinejoin="round">
    <path d="M543 157H666V177L586 281.500H667V311H543V291L623 185.500H543Z"/>
    <path d="M684.500 171 696 156.500H709.500L749 226 788.500 156.500H802L813.500 171 763.500 261V311H734.500V261Z"/>
    <path d="M43.500 362.500H108A54 54 0 0 1 108 471.500H72.500V516.500H43.500V442.500H108A25.500 25.500 0 0 0 108 391.500H43.500Z"/>
    <path d="M201.500 362.500H230.500V516.500H201.500Z"/>
    <path d="M282.500 362.500H312V486H387.500V516.500H282.500Z"/>
    <path d="M393 516.500 460.500 362.500H483.500L551.500 516.500H520.500L472 407 424 516.500Z"/>
    <path d="M548.500 362.500H671.500V391.500H625.500V516.500H595.500V391.500H548.500Z"/>
    <path d="M702 362.500H806.500V391.500H702ZM702 423.500H806.500V452.500H702ZM702 486H806.500V516.500H702Z"/>
  </g></svg>;

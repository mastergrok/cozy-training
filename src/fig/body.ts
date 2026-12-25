// Moteur du personnage : squelette -> contours lissés. Repère : y vers le haut, sol à 0, angles en degrés (0 = droite, 90 = haut).
export type V=[number,number];
export type Limb=number[]|{to?:V;j?:string;u?:number;v?:number;bend?:number;end?:number};
export type Pose={x?:number;y?:number;an?:[string,number,number];b:number|number[];h?:number;L?:Limb;R?:Limb;A?:Limb;B?:Limb;q?:Record<string,number>;la?:number;ra?:number};
const R=Math.PI/180,cos=(d:number)=>Math.cos(d*R),sin=(d:number)=>Math.sin(d*R);
export const add=(p:V,d:number,l:number):V=>[p[0]+cos(d)*l,p[1]+sin(d)*l];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const SZ={pel:15,lum:18,tho:25,neck:10,thigh:47,shin:45,foot:19,up:29,fore:26,hand:10};
export type Joints={hip:V;waist:V;rib:V;sh:V;nk:V;head:V;hd:number;b:number[];kneeL:V;ankL:V;toeL:V;kneeR:V;ankR:V;toeR:V;elA:V;wrA:V;haA:V;elB:V;wrB:V;haB:V;fL:number;fR:number;hipL:V;hipR:V;shA:V;shB:V;dA:number;dB:number};
const ik=(a:V,b:V,l1:number,l2:number,bend:number):[number,number]=>{const dx=b[0]-a[0],dy=b[1]-a[1],D=Math.min(l1+l2-.05,Math.max(Math.abs(l1-l2)+.05,Math.hypot(dx,dy))),base=Math.atan2(dy,dx)/R,k=Math.acos((l1*l1+D*D-l2*l2)/(2*l1*D))/R,a1=base+k*bend,el=add(a,a1,l1),tx=a[0]+cos(base)*D,ty=a[1]+sin(base)*D;return[a1,Math.atan2(ty-el[1],tx-el[0])/R]};
const limb=(from:V,s:Limb,l1:number,l2:number,def:number,J?:Record<string,V|number>,f=1):number[]=>{if(Array.isArray(s))return[s[0],s[1]??s[0],s[2]??def,s[3]??1,s[4]??1];let to=s.to!;if(s.j&&J){const p=J[s.j] as V;to=s.j==='head'?add(add(p,J.hd as number,s.u??12),(J.hd as number)+90*f,s.v??-10):[p[0]+(s.u||0),p[1]+(s.v||0)]}const[a,b]=ik(from,to,l1,l2,s.bend??1);return[a,b,s.end??def,1,1]};
export function solve(p:Pose,f:number,front:boolean):Joints{
  const b=(typeof p.b==='number'?[p.b,p.b,p.b]:p.b.length===2?[p.b[0],(p.b[0]+p.b[1])/2,p.b[1]]:p.b),S=SZ;
  const run=(hip:V):Joints=>{const waist=add(hip,b[0],S.pel),rib=add(waist,b[1],S.lum),sh=add(rib,b[2],S.tho-5),nk=add(rib,b[2],S.tho),hd=p.h??b[2],head=add(add(nk,(b[2]+hd)/2,S.neck),hd,3);
    const ho=front?8:0,so=front?17:0,hipL=add(hip,b[0]+90,ho),hipR=add(hip,b[0]-90,ho),shA=add(sh,b[2]+90,so),shB=add(sh,b[2]-90,so);
    const pa0=p.q?.pb??270,pp0=p.q?.p??30,J0={ptb:[124+66*cos(pa0),162+66*sin(pa0)] as V,ped:[-44+Math.sqrt(5476-(pp0-14)**2),pp0] as V},L=limb(hipL,p.L??[270,270,180],S.thigh,S.shin,180,J0),RR=limb(hipR,p.R??p.L??[270,270,180],S.thigh,S.shin,L[2],J0);
    const kneeL=add(hipL,L[0],S.thigh*L[4]),ankL=add(kneeL,L[1],S.shin*L[3]),kneeR=add(hipR,RR[0],S.thigh*RR[4]),ankR=add(kneeR,RR[1],S.shin*RR[3]),pa=p.q?.pb??270,pp=p.q?.p??30,JJ={ptb:[124+66*cos(pa),162+66*sin(pa)] as V,ped:[-44+Math.sqrt(5476-(pp-14)**2),pp] as V,hip,sh,head,hd,kneeL,ankL,kneeR,ankR,toeL:add(ankL,L[2],S.foot-4),toeR:add(ankR,RR[2],S.foot-4)},A=limb(shA,p.A??[270,270],S.up*(p.la??1),S.fore*(p.la??1),NaN,JJ,f),B=limb(shB,p.B??p.A??[270,270],S.up*(p.ra??p.la??1),S.fore*(p.ra??p.la??1),NaN,JJ,f),elA=add(shA,A[0],S.up*(p.la??1)),wrA=add(elA,A[1],S.fore*(p.la??1)),elB=add(shB,B[0],S.up*(p.ra??p.la??1)),wrB=add(elB,B[1],S.fore*(p.ra??p.la??1)),dA=isNaN(A[2])?A[1]:A[2],dB=isNaN(B[2])?B[1]:B[2];
    return{hip,waist,rib,sh,nk,head,hd,b,kneeL,ankL,toeL:add(ankL,L[2],S.foot-4),kneeR,ankR,toeR:add(ankR,RR[2],S.foot-4),elA,wrA,haA:add(wrA,dA,S.hand),elB,wrB,haB:add(wrB,dB,S.hand),fL:L[2],fR:RR[2],hipL,hipR,shA,shB,dA,dB}};
  let hip:V=[p.x??0,p.y??0];
  if(p.an){const[j,x,y]=p.an;for(let i=0;i<14;i++){const J=run(hip),q=(J as unknown as Record<string,V>)[j];hip=[hip[0]+x-q[0],hip[1]+y-q[1]];if(Math.hypot(x-q[0],y-q[1])<.02)break}}
  return run(hip)}
const lerpA=(a:number[],b:number[],t:number)=>a.map((v,i)=>mix(v,b[i]??v,t));
const lerpL=(a:Limb|undefined,b:Limb|undefined,t:number):Limb|undefined=>{if(!a||!b)return a||b;if(Array.isArray(a)&&Array.isArray(b))return lerpA(a.length>=b.length?a:[...a,...b.slice(a.length)],a.length>=b.length?[...b,...a.slice(b.length)]:b,t);if(!Array.isArray(a)&&!Array.isArray(b))return{to:a.to&&b.to?lerpA(a.to,b.to,t) as V:t<.5?a.to:b.to,j:t<.5?a.j:b.j,u:a.u==null&&b.u==null?undefined:mix(a.u??0,b.u??0,t),v:a.v==null&&b.v==null?undefined:mix(a.v??0,b.v??0,t),bend:mix(a.bend??1,b.bend??1,t)>=0?1:-1,end:a.end==null&&b.end==null?undefined:mix(a.end??b.end!,b.end??a.end!,t)};return t<.5?a:b};
export function blend(a:Pose,b:Pose,t:number):Pose{const g=(x:number|number[])=>typeof x==='number'?[x,x,x]:x.length===2?[x[0],(x[0]+x[1])/2,x[1]]:x,ba=g(a.b),bb=g(b.b),q:Record<string,number>={};for(const k of new Set([...Object.keys(a.q||{}),...Object.keys(b.q||{})]))q[k]=mix(a.q?.[k]??b.q![k],b.q?.[k]??a.q![k],t);
  const n=(k:'x'|'y'|'la'|'ra')=>a[k]==null&&b[k]==null?undefined:mix(a[k]??b[k]!,b[k]??a[k]!,t);
  return{x:n('x'),y:n('y'),la:n('la'),ra:n('ra'),an:a.an&&b.an&&a.an[0]===b.an[0]?[a.an[0],mix(a.an[1],b.an[1],t),mix(a.an[2],b.an[2],t)]:t<.5?a.an:b.an,b:lerpA(ba,bb,t),h:mix(a.h??ba[2],b.h??bb[2],t),L:lerpL(a.L,b.L,t),R:lerpL(a.R??a.L,b.R??b.L,t),A:lerpL(a.A,b.A,t),B:lerpL(a.B??a.A,b.B??b.A,t),q}}

// --- Contours
const n1=(v:number)=>Math.round(v*10)/10;
const P=(p:V)=>`${n1(p[0])} ${n1(-p[1])}`;
export const smooth=(pts:V[])=>{let d='';const n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],m:V=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=i?`Q${P(a)} ${P(m)}`:'';if(!i)d=`M${P(m)}`}const a=pts[0],b=pts[1],m:V=[(a[0]+b[0])/2,(a[1]+b[1])/2];return d+`Q${P(a)} ${P(m)}Z`};
const curve=(p:V[],k=6)=>{const o:V[]=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(3*b[0]-a[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(3*b[1]-a[1]-3*c[1]+d[1])*t3)])}}o.push(p[p.length-1]);return o};
const hinge=(a:V,b:V,c:V,r:number,n=7)=>{const o:V[]=[],la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),q=(p:V,s:V,t:number):V=>[mix(p[0],s[0],t),mix(p[1],s[1],t)],p0=q(b,a,r/la),p1=q(b,c,r/lc);for(let i=0;i<n;i++)o.push(q(a,p0,i/n));for(let i=0;i<=5;i++){const t=i/5,u=q(p0,b,t),v=q(b,p1,t);o.push(q(u,v,t))}for(let i=1;i<=n;i++)o.push(q(p1,c,i/n));return o};
type W=[number,number,number][]; // [s, largeur côté +90°, largeur côté -90°]
const wAt=(w:W,s:number)=>{let i=0;while(i<w.length-2&&w[i+1][0]<s)i++;const a=w[i],b=w[i+1],h=b[0]-a[0]||1,t=Math.min(1,Math.max(0,(s-a[0])/h)),z=w[i-1],y=w[i+2],g=(k:1|2)=>{const m0=z?(b[k]-z[k])/(b[0]-z[0])*h:b[k]-a[k],m1=y?(y[k]-a[k])/(y[0]-a[0])*h:b[k]-a[k],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[k]+(t3-t2)*m1};return[g(1),g(2)]};
export function ribbon(c:V[],w:W,capA=1,capB=1){const len=[0];for(let i=1;i<c.length;i++)len.push(len[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));const T=len[len.length-1]||1,l:V[]=[],r:V[]=[];let d0=0,d1=0;
  for(let i=0;i<c.length;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],d=Math.atan2(b[1]-a[1],b[0]-a[0])/R,[u,v]=wAt(w,len[i]/T);if(!i)d0=d;d1=d;l.push(add(c[i],d+90,u));r.push(add(c[i],d-90,v))}
  const e=c[c.length-1],s=c[0],we=wAt(w,1),ws=wAt(w,0),cap=(p:V,d:number,x:number,y:number,k:number):V[]=>k?[add(add(p,d,x*.75*k),d+90,x*.62),add(p,d,(x+y)/2*k),add(add(p,d,y*.75*k),d-90,y*.62)]:[];
  return smooth([...l,...cap(e,d1,we[0],we[1],capB),...r.reverse(),...cap(s,d0+180,ws[1],ws[0],capA)])}
const mir=(w:W,f:number):W=>f>0?w:w.map(([s,a,b])=>[s,b,a]);

const LEG:W=[[0,13.600,12.800],[.22,11.900,12],[.46,7.700,8.300],[.63,8.400,6.300],[.8,6,5],[1,3.900,3.900]];
const LEGF:W=[[0,11,10.500],[.2,11,10.300],[.47,7.400,7.200],[.64,7.500,7.200],[.82,5.300,5.200],[1,3.900,3.900]];
const ARM:W=[[0,6.600,6.600],[.25,5.700,5.700],[.5,4.600,4.600],[.68,4.500,4.500],[1,2.900,2.900]];
const local=(o:V,d:number,s:number,pts:[number,number][]):V[]=>pts.map(([x,y])=>add(add(o,d,x),d-90*s,y));
export type Shapes={[k:string]:string};
export function draw(J:Joints,f:number,front:boolean):Shapes{const o:Shapes={};
  const leg=(h:V,k:V,a:V)=>ribbon(hinge(h,k,a,11),front?LEGF:mir(LEG,f),1,1);
  const foot=(a:V,d:number,s:number)=>smooth(local(a,d,s,[[-6.500,-2],[-6.200,-5.800],[-2,-6.600],[5,-5.400],[11,-6.200],[16.500,-5.600],[17.600,-3.400],[14,-1.200],[8,1.400],[4.200,4.600],[0,6],[-4,4]]));
  const footF=(a:V,d:number)=>smooth(local(a,d,1,[[-4,-4],[2,-4.600],[9,-5.600],[13,-3.500],[13,3.500],[9,5.600],[2,4.600],[-4,4]]));
  o.legL=leg(J.hipL,J.kneeL,J.ankL);o.legR=leg(J.hipR,J.kneeR,J.ankR);o.footL=front?footF(J.ankL,J.fL):foot(J.ankL,J.fL,f);o.footR=front?footF(J.ankR,J.fR):foot(J.ankR,J.fR,f);
  const arm=(s:V,e:V,w:V)=>ribbon(hinge(s,e,w,7,5),ARM,1,1);
  const hand=(w:V,d:number)=>smooth(local(w,d,f,[[-2,-2.800],[3,-3.400],[8,-2.900],[11,-1],[10.500,1.400],[6,3],[1,3],[-2,2.600]]));
  o.armA=arm(J.shA,J.elA,J.wrA);o.armB=arm(J.shB,J.elB,J.wrB);o.handA=hand(J.wrA,J.dA);o.handB=hand(J.wrB,J.dB);
  const c=curve([add(J.hip,J.b[0],-7),J.hip,J.waist,J.rib,J.sh,J.nk],6);
  const T:W=front?[[0,14,14],[.14,17.600,17.600],[.28,16.200,16.200],[.47,12,12],[.7,15,15],[.86,18,18],[.95,12.500,12.500],[1,6,6]]:mir([[0,8.500,11],[.14,10.300,14.400],[.28,10.300,12.800],[.47,8.900,8.400],[.68,11.800,9.900],[.82,12.600,10.300],[.94,8.300,8.300],[1,5.200,5.500]],f);
  o.torso=ribbon(c,T,.8,.3);const cut=Math.round(c.length*.44),T2:W=T.map(([s,a,b])=>[Math.min(1,s/.44),a+.25,b+.25]);o.hips=ribbon(c.slice(0,cut),T2.filter((x,i,a)=>x[0]<1||i===a.findIndex(y=>y[0]>=1)),.8,.12);
  o.neck=ribbon([add(J.nk,J.b[2],-4),J.nk,add(J.head,J.hd,2)],[[0,6,6],[.4,4.500,4.500],[1,4.500,4.500]],0,0);
  const H=(pts:[number,number][])=>smooth(pts.map(([u,v])=>add(add(J.head,J.hd,u),J.hd+90*f,v)));
  if(front){o.face=H([[-1.500,-5],[-3,0],[-1.500,5],[4,9],[12,10],[20,7.500],[23,0],[20,-7.500],[12,-10],[4,-9]]);o.hair=H([[13,-10.600],[9,-10.800],[15,-7.500],[18.500,-2],[17,4],[13,8.500],[9,10.800],[13,10.900],[21,8.500],[25,0],[21,-8.500]]);o.bun=H([[24,-4.500],[27,-5.800],[31,-3.500],[32,0],[31,3.500],[27,5.800],[24,4.500]])}
  else{o.face=H([[-2.500,3],[-1.500,7.500],[1.500,9.800],[4.500,9.600],[6.200,10.400],[8,12.600],[10,11.200],[13,10.800],[18,9.500],[22,5],[23,-1],[20,-8],[13,-11],[6,-8.500],[1,-4],[-2,-1]]);
    o.hair=H([[14.500,10.500],[13.500,6],[14,1],[11,-2.500],[6,-3.500],[2,-6.500],[4,-10],[9,-12.500],[16,-12],[22,-7.500],[25,-.5],[23.500,6],[19.500,10]]);o.bun=H([[15,-11.500],[13.500,-15.500],[16,-19],[20,-19.500],[23,-16.500],[23,-12.500],[19.500,-10]]);
    o.ear=H([[8.500,-1.200],[7,.5],[9,2.200],[11.500,1.200],[11,-1]]);o.eye=`M${P(add(add(J.head,J.hd,10.600),J.hd+90*f,8.600))}Q${P(add(add(J.head,J.hd,9.300),J.hd+90*f,7.200))} ${P(add(add(J.head,J.hd,10.300),J.hd+90*f,5.600))}`}
  return o}
export function bounds(J:Joints):[number,number,number,number]{const p=[J.hip,J.head,add(J.head,J.hd,24),J.kneeL,J.ankL,J.toeL,J.kneeR,J.ankR,J.toeR,J.elA,J.haA,J.elB,J.haB,J.sh];const t=[J.hip,J.waist,J.rib];return[Math.min(...p.map(v=>v[0]-11),...t.map(v=>v[0]-20)),Math.min(...p.map(v=>v[1]))-10,Math.max(...p.map(v=>v[0]+11),...t.map(v=>v[0]+20)),Math.max(...p.map(v=>v[1]+10),...t.map(v=>v[1]+20))]}

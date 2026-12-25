// Appareils en perspective, pièce par pièce. x = longueur, y = hauteur, z = profondeur, en cm environ (longueurs un peu raccourcies)
// t (0 à 1) fait bouger l'appareil : chariot, barre, pédales, écart entre baril et échelle
export type Gear='rf'|'cd'|'ch'|'lb'|'sb';
export type Rig={P:[string,string][];pin:Record<string,[number,number]>;tag?:Record<string,[number,number][]>};
type P3=[number,number,number];type P2=[number,number];type C=[string,string,string]; // face, dessus, côté
const n=(v:number)=>Math.round(v*10)/10,at=([x,y,z]:P3):P2=>[n(x+z*.46),n(-(y+z*.34))],pr=(p:P3)=>at(p).join(' ');
const WOOD:C=['#DDB98C','#EED4B0','#C2935D'],PALE:C=['#CFA672','#F3DDBD','#B8864F'],PAD:C=['#85766D','#A4958B','#6D5F57'],DARK:C=['#3B2A25','#584540','#2B1E1A'],METAL:C=['#B7AAA2','#DDD6D1','#94877F'],BOX:C=['#6F665F','#8C827A','#5B534D'],BAR:C=['#CFA672','#F3DDBD','#A9783F'];
const poly=(p:P3[],f:string,w=1)=>`<path d="M${p.map(pr).join('L')}Z" fill="${f}" stroke="${f}" stroke-width="${w}" stroke-linejoin="round"/>`;
const box=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,c:C,w=1)=>poly([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],c[2],w)+poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],c[1],w)+poly([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],c[0],w);
const path=(p:P3[],c:string,w:number,o='')=>`<path d="M${p.map(pr).join('L')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
// coussin : coins ronds et passepoil
const pad=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,c:C=PAD)=>box(x0+1.2,x1-1.2,y0+1.2,y1-1.2,z0+1,z1-1,c,2.6)+path([[x0+1.500,y1-.8,z0],[x1-1,y1-.8,z0],[x1-.4,y1-.8,z1-2]],'#BDB0A6',.7);
const rod=(p:P3[],w=4,c:C=METAL)=>path(p,c[2],w)+path(p,c[0],w*.72)+path(p,c[1],w*.26);
const dot=(p:P3,r:number,f:string,o='')=>{const[x,y]=at(p);return`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`};
const ring=(p:P3,r=2.6)=>dot(p,r,'none','stroke="#4A3731" stroke-width="1.700"');
const floor=(x0:number,x1:number,z0:number,z1:number):[string,string]=>['',poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],'#F1E7DB',9)];
const coil=(a:P3,b:P3,c:string,d:string,k:number,h=2.6,w=1.9)=>{const[ax,ay]=at(a),[bx,by]=at(b),L=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/L,uy=(by-ay)/L,p=L/k,q=(t:number,s:number)=>`${n(ax+ux*t-uy*s)} ${n(ay+uy*t+ux*s)}`;let F='',B='';for(let i=0;i<k;i++){const t=i*p;F+=`M${q(t,h)}L${q(t+p*.62,-h)}`;B+=`M${q(t+p*.62,-h)}L${q(t+p,h)}`}return`<path d="${B}" stroke="${d}" stroke-width="1" stroke-linecap="round"/><path d="${F}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`};
const Y=['#E3AE1B','#A97C06'],B=['#2F6F9F','#1C4A6E'],R=['#C23B22','#86240F'],LIGHT=['#D9D2CD','#8F837B'],HEAVY=['#2F2320','#6D5F57'];
// surface courbe entre z0 et z1, teinte selon la pente
const mix=(a:string,b:string,t:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const skin=(p:P2[],z0:number,z1:number,c:C)=>p.slice(1).map((q,i)=>{const a=p[i],s=Math.atan2(q[1]-a[1],q[0]-a[0]);return poly([[a[0],a[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[a[0],a[1],z1]],s<0?mix(c[1],c[2],Math.min(1,-s/1.5)):mix(c[1],c[0],Math.min(1,s/1.5)))}).join('');
const arc=(cx:number,cy:number,rx:number,ry:number,a:number,b:number,k=30):P2[]=>Array.from({length:k+1},(_,i)=>{const t=(a+(b-a)*i/k)*Math.PI/180;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]});
const side=(p:P2[],f:string,z=0)=>`<path d="M${p.map(q=>pr([q[0],q[1],z])).join('L')}Z" fill="${f}" stroke="${f}" stroke-linejoin="round"/>`;
const edge=(p:P2[],c:string,w:number,z=0)=>path(p.map(q=>[q[0],q[1],z] as P3),c,w);

const reformer=(t:number):Rig=>{const c=27*t,post=(z:number)=>rod([[182,30,z],[182,76,z]],5)+dot([182,80,z],5.5,'#F8F3EC','stroke="#6D5F57" stroke-width="3"'),
  rope=(z:number)=>path([[151+c,33,z],[180,79,z]],'#A9855F',1.8)+path([[183,84,z],[125+c,58,z]],'#A9855F',1.8),
  lp=(z:number)=>{const[x,y]=at([121+c,53,z]),d=`M${x+5} ${y-5}L${x-6} ${y+1}Q${x-9} ${y+9} ${x-2} ${y+8}L${x+6} ${y-4}`;return`<path d="${d}" fill="none" stroke="#C9A97F" stroke-width="4.600" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F7EAD6" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`},
  sp=([[50,Y],[41,B],[32,R],[23,R],[14,R]] as [number,string[]][]).map(([z,k])=>coil([37,28,z],[67+c,28,z],k[0],k[1],9)).join('');
  return{P:[floor(2,196,-4,64),
  ['frame',box(6,18,0,18,50,62,WOOD)+box(172,184,0,18,50,62,WOOD)+box(0,190,18,30,56,62,WOOD)+box(185,190,18,30,0,62,WOOD)+path([[24,27,53],[185,27,53]],'#94877F',2.2)],
  ['risers',post(59)],
  ['platform',box(0,22,25,31,4,58,PALE)],
  ['gearbar',rod([[36,27,5],[36,27,57]],5)+[14,23,32,41,50].map(z=>dot([36,28,z],1.6,'#3B2A25')).join('')],
  ['springs',sp],
  ['carriage',box(66+c,150+c,25,30,5,57,WOOD)+pad(66+c,133+c,30,37,5,57)],
  ['headrest',pad(135+c,153+c,31,38,17,45)],
  ['shoulder',box(120+c,127+c,37,53,38,50,DARK,2)+box(120+c,127+c,37,53,12,24,DARK,2)],
  ['frame',box(0,190,18,30,0,5,WOOD)+path([[3,22,0],[187,22,0]],'#C99A63',.8)+box(6,18,0,18,0,12,WOOD)+box(172,184,0,18,0,12,WOOD)],
  ['footstrap',path([[26,30,14],[29,43,24],[29,45,31],[29,43,38],[26,30,48]],'#2B1E1A',4.4)+path([[26,30,14],[29,43,24],[29,45,31],[29,43,38],[26,30,48]],'#8C827A',.9)],
  ['footbar',rod([[30,28,59],[8,70,59]],4.5)+rod([[30,28,3],[8,70,3]],4.5)+rod([[8,70,57],[8,70,5]],9.5,DARK)],
  ['risers',post(3)],
  ['ropes',rope(59)+rope(3)+lp(44)+lp(18)],
  ['jump',box(156,210,0,4,-88,-46,WOOD)+pad(159,207,4,9,-85,-49)],
  ['box',box(66,140,0,26,-88,-54,BOX)+pad(65,141,26,31,-89,-53)+path([[95,15,-88],[111,15,-88]],'#2B1E1A',3.2)]],
  pin:{footbar:at([8,70,31]),platform:at([9,31,20]),footstrap:at([29,45,31]),gearbar:at([36,28,6]),springs:at([52+c/2,29,27]),carriage:at([90+c,37,30]),shoulder:at([123+c,53,44]),headrest:at([144+c,38,31]),ropes:at([165+c*.7,76,3]),risers:at([182,48,3]),frame:at([104,24,0]),box:at([103,31,-71]),jump:at([183,9,-67])}}};

const cadillac=(t:number):Rig=>{const H=176,px=[4,166],pz=[3,59],A=(206.6-68*t)*Math.PI/180,bx=166+44.7*Math.cos(A),by=112+44.7*Math.sin(A),ry=95-15*t,
  leg=(x:number,z:number)=>box(x,x+14,0,50,z,z+14,WOOD),
  fuzz=(z:number)=>{const[x,y]=at([46,134,z]);return path([[46,H,z],[46,146,z]],'#2B1E1A',2.8)+`<path d="M${x-5.500} ${y-10}q-3.500 13 0 27q5.500 6 11 0q3.500 -14 0 -27q-5.500 -5.500 -11 0z" fill="#F3E4C8" stroke="#D9BE90" stroke-width="1.300"/><path d="M${x-1.800} ${y-4}q-1.500 8 0 15q1.800 2 3.600 0q1.500 -7 0 -15q-1.800 -2 -3.600 0z" fill="#CDAF7E"/>`},
  sx=160,sy=H-2,d=Math.hypot(bx-sx,by-sy),sag=Math.max(0,86-d)*.75,[ax,ay]=at([sx,sy,3]),[ex,ey]=at([bx+1,by+3,3]),str=`M${ax} ${ay}Q${n((ax+ex)/2+sag*.25)} ${n((ay+ey)/2+sag)} ${ex} ${ey}`,
  bolts:P3[]=[[100,H-5,14],[100,H-5,48],[8.4,168,3],[161.6,168,3],[9,138,9],[9,138,53],[171,56,12],[171,56,50],[15,8,0],[155,8,0]];
  return{P:[floor(4,172,-4,66),
  ['table',leg(8,48)+leg(148,48)+leg(8,0)+leg(148,0)+box(0,170,50,61,0,62,WOOD)+path([[3,54,0],[167,54,0]],'#C99A63',.8)+pad(0,170,61,68,0,62)],
  ['frame',px.map(x=>rod([[x,67,59],[x,H,59]],5)).join('')+rod([[4,H,59],[166,H,59]],5)+px.map(x=>rod([[x,H,3],[x,H,59]],5)).join('')],
  ['cuffs',[36,22].map((z,i)=>box(94+i*13,104+i*13,68,72,z,z+8,DARK,1.6)+path([[95.500+i*13,72.500,z+2],[102+i*13,72.500,z+6]],'#A4958B',1.2)).join('')],
  ['strap',poly([[60,68.500,1],[67,68.500,1],[67,68.500,61],[60,68.500,61]],'#3B2A25')+poly([[60,68.500,0],[67,68.500,0],[67,41,0],[60,41,0]],'#2B1E1A')+path([[62,58,0],[65,58,0]],'#A4958B',2)],
  ['vslider',rod([[4,138,3],[4,138,59]],4.4)+pz.map(z=>dot([4,138,z],4.2,'#3B2A25')).join('')],
  ['springs',coil([9,134,9],[13,ry+2,9],Y[0],Y[1],9)+coil([9,134,53],[13,ry+2,53],Y[0],Y[1],9)],
  ['rolldown',rod([[13,ry,2],[13,ry,60]],6,BAR)],
  ['hslider',rod([[100,H,3],[100,H,59]],4.4)+pz.map(z=>dot([100,H,z],4.4,'#3B2A25')).join('')],
  ['fuzzies',fuzz(59)+fuzz(3)],
  ['trapeze',path([[100,H-6,16],[100,134,16]],'#4A3731',2.4)+path([[100,H-6,46],[100,134,46]],'#4A3731',2.4)+path([[100,132,18],[100,112,23],[100,107,31],[100,112,39],[100,132,44]],'#2B1E1A',5)+rod([[100,133,13],[100,133,49]],5.5,DARK)],
  ['ptb',rod([[166,112,59],[bx,by,59]],4.5)+rod([[166,112,3],[bx,by,3]],4.5)+rod([[bx,by,59],[bx,by,3]],7.5,DARK)+pz.map(z=>dot([166,112,z],3.8,'#3B2A25')).join('')],
  ['frame',px.map(x=>rod([[x,60,3],[x,H,3]],5)).join('')+rod([[4,H,3],[166,H,3]],5)],
  ['safety',`<path d="${str}" fill="none" stroke="#2B1E1A" stroke-width="3.800" stroke-linecap="round"/><path d="${str}" fill="none" stroke="#A4958B" stroke-width="1.100" stroke-dasharray="2.500 4"/>`],
  ['bolts',bolts.map(p=>ring(p)).join('')]],
  pin:{ptb:at([bx,by,31]),safety:[n((ax+ex)/2+sag*.12),n((ay+ey)/2+sag*.5)],trapeze:at([100,110,31]),fuzzies:at([46,134,3]),hslider:at([100,H,33]),vslider:at([4,138,31]),rolldown:at([13,ry,38]),springs:at([11,(134+ry)/2+2,9]),bolts:at([161,168,3]),table:at([128,56,0]),strap:at([63,52,0]),cuffs:at([101,72,34]),frame:at([4,104,3])},
  tag:{bolts:[at([100,H-5,48]),at([9,168,3]),at([9,138,9]),at([171,56,12]),at([155,8,0])]}}};

const chair=(t:number):Rig=>{const D=48,yl=33-22*Math.min(1,t*1.5),yr=33-22*Math.max(0,t*1.5-.5),
  grip=(x:number,z:number)=>{const[a,b]=at([x,100,z]);return`<path d="M${a-5} ${b-2}L${a-6.500} ${b-13}Q${a} ${b-17} ${a+6.500} ${b-13}L${a+5} ${b-2}Z" fill="none" stroke="#2B1E1A" stroke-width="4" stroke-linejoin="round"/><path d="M${a-6.500} ${b-13}Q${a} ${b-17} ${a+6.500} ${b-13}" fill="none" stroke="#584540" stroke-width="5.500" stroke-linecap="round"/>`},
  hd=(x:number,y0:number)=>rod([[x,y0,28],[x,100,28]],4.6)+grip(x,28),
  arm=(x:number,y:number)=>rod([[x,8,D-6],[x,y-1,-6]],3.6,PALE),
  ped=(x:number,y:number)=>arm(x+4,y)+arm(x+20,y),foot=(x:number,y:number)=>box(x,x+24.5,y-3,y+2,-15,-4,DARK,2)+path([[x+2,y+2.500,-10],[x+22,y+2.500,-10]],'#7A6660',1.2),
  sp=(x:number,y:number,k:string[])=>coil([x,40,D-4],[x,y+3,-1],k[0],k[1],10,2.3,1.8);
  return{P:[floor(-3,66,-46,52),
  ['handles',hd(-5,40)],
  ['base',box(0,62,0,4,-44,D+2,PALE)+poly([[4,4,D],[58,4,D],[58,54,D],[4,54,D]],'#B0804C')+poly([[4,4,-3],[4,4,D],[4,54,D],[4,54,3]],'#CBA171')+poly([[0,4,-3],[4,4,-3],[4,54,3],[0,54,3]],'#DDB98C')],
  ['springs',path([[10,40,D-3],[26,40,D-3]],'#4A3731',3)+path([[37,40,D-3],[53,40,D-3]],'#4A3731',3)+sp(12,yl,LIGHT)+sp(23,yl,HEAVY)+sp(39,yr,LIGHT)+sp(50,yr,HEAVY)],
  ['pedal',ped(6,yl)+ped(32,yr)+foot(6,yl)+foot(32,yr)],
  ['base',poly([[62,4,-3],[62,4,D],[62,54,D],[62,54,3]],'#C2935D')+poly([[58,4,-3],[62,4,-3],[62,54,3],[58,54,3]],'#DDB98C')],
  ['seat',pad(-3,65,54,63,-1,D+4)],
  ['handles',path([[64,40,28],[67,40,28]],'#3B2A25',6)+path([[64,18,28],[67,18,28]],'#3B2A25',6)+hd(68,12)]],
  pin:{seat:at([31,63,26]),handles:at([68,82,28]),springs:at([37,33,20]),pedal:at([18,yl+2,-10]),base:at([31,4,-30])}}};

const ladder=(t:number):Rig=>{const o=-8+17*t,ar=arc(28+o,58,30,34,180,0),A2:P2[]=[[-2+o,5],...ar,[58+o,5]],L=-14,z1=52,WD='#DDB98C',
  rail=(z:number)=>box(100,107,4,118,z,z+5,WOOD),rung=(y:number)=>rod([[103.500,y,49],[103.500,y,6]],5,BAR);
  return{P:[floor(-14,114,-4,58),
  ['adjust',box(L,112,0,4,44,50,WOOD)+box(L,112,0,4,2,8,WOOD)],
  ['barrel',skin(A2,1,z1,PAD)+side(A2,WD,1)+edge(ar,'#85766D',3,1)+edge([[8+o,14],[48+o,14]],'#C99A63',1,1)],
  ['adjust',path([[70+o,5,2],[94,5,2]],'#94877F',2.4)+dot([78+o,5,2],3.6,'#3B2A25')],
  ['ladder',rail(46)+[24,44,64,84,104].map(rung).join('')+rail(2)]],
  pin:{barrel:at([28+o,92,27]),ladder:at([103.5,84,27]),adjust:at([78+o,5,2])}}};

const step=():Rig=>{const z1=54,cv:P2[]=[[0,2],[0,14],...arc(38,14,38,31,180,28)],e=cv[cv.length-1],wl:P2[]=[e,[e[0]+4,24],[e[0]+9,19.5],[e[0]+15,17.5],[e[0]+21,18.2]],w=wl[wl.length-1],st:P2[]=[w,[w[0]+13,22.5],[w[0]+26,27]],s=st[2],lip:P2[]=[s,[s[0]+4,27.8],[s[0]+6.5,26],[s[0]+7,22],[s[0]+7,2]];
  return{P:[floor(-2,s[0]+9,-4,60),
  ['barrel',skin(cv,0,z1,PAD)],['well',skin(wl,0,z1,['#75665D','#8F8076','#665850'])],['step',skin(st,0,z1,PAD)],
  ['lip',skin(lip.slice(0,4),0,z1,['#85766D','#B3A69C','#75665D'])+poly([[lip[3][0],lip[3][1],0],[lip[4][0],lip[4][1],0],[lip[4][0],lip[4][1],z1],[lip[3][0],lip[3][1],z1]],'#C2935D')],
  ['barrel',side([[0,2],...cv.slice(1),...wl.slice(1),...st.slice(1),...lip.slice(1)],'#DDB98C')+[26,42].map(x=>`<path d="M${pr([x,13,0])}L${pr([x,27,0])}" stroke="#A9783F" stroke-width="7.500" stroke-linecap="round"/>`).join('')+edge(cv,'#85766D',2.6)],
  ['well',edge(wl,'#75665D',2.6)],['step',edge(st,'#85766D',2.6)],['lip',edge(lip.slice(0,3),'#9A8C82',2.6)]],
  pin:{barrel:at([38,45,27]),well:at([wl[3][0],wl[3][1],27]),step:at([st[1][0],st[1][1],27]),lip:at([lip[1][0]+1,lip[1][1],27])}}};

const VIEW:Record<Gear,[number,number,number,number]>={rf:[-10,-113,244,152],cd:[-14,-204,226,216],ch:[-44,-134,156,156],lb:[-26,-146,176,156],sb:[-14,-76,170,96]};
const MAKE:Record<Gear,(t:number)=>Rig>={rf:reformer,cd:cadillac,ch:chair,lb:ladder,sb:step};
export const GEARS:Gear[]=['rf','cd','ch','lb','sb'];
export const gearView=(g:Gear)=>VIEW[g];
export const canMove=(g:Gear)=>g!=='sb';
export const rig=(g:Gear,t=0)=>MAKE[g](t);

/* 波的反射、折射和衍射 · 分步导览。
   惠更斯作图统一采用：子波半径 r=vΔt，新波面是前进方向上各子波的包络面。
   屏幕坐标 y 向下；角度函数 rrP 的 0° 指向右，90° 指向下。 */
registerType('rrLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.map(v=>+v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>`).join('')}</g>`);
registerType('rrArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3.4}" stroke-linecap="round" opacity=".78"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`});
registerType('rrDouble',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+10*ux}" y1="${it.y1+10*uy}" x2="${it.x2-10*ux}" y2="${it.y2-10*uy}" stroke="${it.color}" stroke-width="2.4" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`});
registerType('rrCircle',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill||'none'}" stroke="${it.color}" stroke-width="${it.width||2.4}"${it.dash?' stroke-dasharray="6 5"':''}${it.circleOpacity?` opacity="${it.circleOpacity}"`:''}/>${it.label?T(it.lx??it.x,it.ly??it.y-it.r-12,it.label,it.lc||'ts'):''}</g>`,{centered:true});
registerType('rrRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??7}" fill="${it.fill||'var(--surface1)'}" stroke="${it.color||'var(--border-strong)'}" stroke-width="${it.width||1.4}"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,it.lc||'tm'):''}</g>`);
registerType('rrCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('rrDiffraction',(it,T,o,tp)=>`<g${o}${tp}>${rrDiffractionSVG(it,T)}</g>`);

const RRBLUE='#0284c7',RRGREEN='#059669',RRRED='#dc2626',RRAMBER='#d97706',RRPURPLE='#7c3aed',RRGRAY='#64748b',RRORANGE='#ea580c',RRCYAN='#0891b2';
const rrC=(v,a,b)=>Math.max(a,Math.min(b,v));
const rrP=(x,y,r,deg)=>[x+r*Math.cos(deg*Math.PI/180),y+r*Math.sin(deg*Math.PI/180)];
const rrText=(x,y,s,c='ts',tip)=>({type:'text',x,y,s,c,tip});
const rrLine=(lines,color=RRGRAY,width=2.5,tip='',dash=false)=>({type:'rrLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash});
const rrArr=(x1,y1,x2,y2,color,label,tip,lx,ly,lc)=>({type:'rrArrow',x1,y1,x2,y2,color,label,tip,lx,ly,lc});
const rrDouble=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'rrDouble',x1,y1,x2,y2,color,label,tip,lx,ly});
const rrCard=(x,y,w,h,s,sub,tip)=>({type:'rrCard',x,y,w,h,s,sub,tip});
const rrRect=(x,y,w,h,fill,label,tip,rx)=>({type:'rrRect',x,y,w,h,fill,label,tip,rx});
const rrCircle=(x,y,r,color,tip='',dash=false,fill='none',width=2.4)=>({type:'rrCircle',x,y,r,color,tip,dash,fill,width});
const rrWipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
function rrArcPts(x,y,r,a1,a2,n=18){
 const pts=[];for(let k=0;k<=n;k++){const a=a1+(a2-a1)*k/n;pts.push(rrP(x,y,r,a))}
 return pts;
}
function rrClipLineRect(nx,ny,c,xmin,ymin,xmax,ymax){
 const out=[];
 const addp=(x,y)=>{if(x>=xmin-.01&&x<=xmax+.01&&y>=ymin-.01&&y<=ymax+.01&&!out.some(p=>Math.hypot(p[0]-x,p[1]-y)<.1))out.push([x,y])};
 if(Math.abs(ny)>1e-9){addp(xmin,(c-nx*xmin)/ny);addp(xmax,(c-nx*xmax)/ny)}
 if(Math.abs(nx)>1e-9){addp((c-ny*ymin)/nx,ymin);addp((c-ny*ymax)/nx,ymax)}
 return out.length>=2?[out[0],out[1]]:null;
}
function rrPlaneLines(xmin,ymin,xmax,ymax,angle,lambda,shift){
 const nx=Math.cos(angle*Math.PI/180),ny=Math.sin(angle*Math.PI/180);
 const cs=[[xmin,ymin],[xmax,ymin],[xmin,ymax],[xmax,ymax]].map(p=>p[0]*nx+p[1]*ny);
 const cmin=Math.min(...cs),cmax=Math.max(...cs),lines=[];
 let c=Math.ceil((cmin-shift)/lambda)*lambda+shift;
 for(;c<=cmax+lambda*.01;c+=lambda){
  const l=rrClipLineRect(nx,ny,c,xmin,ymin,xmax,ymax);
  if(l)lines.push(l);
 }
 return lines;
}
function rrCapsulePath(x1,x2,yb,r){
 return `M${(x2+r).toFixed(2)} ${yb.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${(yb+r).toFixed(2)} L${x1.toFixed(2)} ${(yb+r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x1-r).toFixed(2)} ${yb.toFixed(2)}`;
}
function rrDiffractionSVG(it,T){
 const x=it.x??35,y=it.y??35,w=it.w??610,h=it.h??390,lam=it.lambda??34,slit=it.slit??48,time=it.time??0;
 const yb=y+h*.43,cx=x+w/2,x1=cx-slit/2,x2=cx+slit/2,speed=it.speed??48,phase=((time*speed)%lam+lam)%lam;
 const clip=`rrclip${Math.round(x*10)}x${Math.round(y*10)}x${Math.round(w*10)}x${Math.round(h*10)}`;
 let g=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="俯视图：把水波槽中的波峰等相位面画成线条。"/>`;
 g+=`<rect x="${x+8}" y="${y+8}" width="${w-16}" height="${h-16}" rx="9" fill="#0284c7" opacity=".045"/>`;
 let waves='';
 for(let yy=yb+phase-lam-4;yy>y+13;yy-=lam){
  waves+=`<line x1="${x+18}" y1="${yy.toFixed(2)}" x2="${x+w-18}" y2="${yy.toFixed(2)}" stroke="${it.inColor||RRBLUE}" stroke-width="${it.thin?2:2.7}" stroke-linecap="round" opacity=".78" data-tip="入射平面波的波面。相邻线间距表示波长 λ。"/>`;
 }
 const maxr=h*.62;
 for(let n=0;n<10;n++){
  const r=phase+n*lam+5;
  if(r<8||r>maxr)continue;
  waves+=`<path d="${rrCapsulePath(x1,x2,yb,r)}" fill="none" stroke="${it.outColor||RRBLUE}" stroke-width="${it.thin?2:2.8}" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.max(.34,.9-n*.055).toFixed(2)}" data-tip="缝后波面：缝上各点发出子波，等距包络线在边缘弯曲。窄缝时接近半圆形。"/>`;
 }
 g+=`<clipPath id="${clip}"><rect x="${x+10}" y="${y+10}" width="${w-20}" height="${h-20}" rx="8"/></clipPath><g clip-path="url(#${clip})">${waves}</g>`;
 if(it.shadow){
  g+=`<line x1="${x1}" y1="${yb+8}" x2="${x1}" y2="${y+h-18}" stroke="${RRORANGE}" stroke-width="1.8" stroke-dasharray="6 6" opacity=".65" data-tip="宽缝时若只按直线传播，边界大致沿这里向下延伸。"/><line x1="${x2}" y1="${yb+8}" x2="${x2}" y2="${y+h-18}" stroke="${RRORANGE}" stroke-width="1.8" stroke-dasharray="6 6" opacity=".65" data-tip="宽缝时若只按直线传播，边界大致沿这里向下延伸。"/>`;
 }
 g+=`<rect x="${x+14}" y="${yb-6}" width="${Math.max(0,x1-x-14)}" height="12" rx="4" fill="${RRGRAY}" data-tip="挡板。波不能穿过挡板本体。"/><rect x="${x2}" y="${yb-6}" width="${Math.max(0,x+w-14-x2)}" height="12" rx="4" fill="${RRGRAY}" data-tip="挡板。中间留下的开口宽度为 d。"/>`;
 if(it.apertureLabel){
  g+=`<line x1="${x1}" y1="${yb-16}" x2="${x2}" y2="${yb-16}" stroke="${RRPURPLE}" stroke-width="2" data-tip="缝宽 d。"/><path d="M${x1} ${yb-16} l8 -4 v8 Z" fill="${RRPURPLE}"/><path d="M${x2} ${yb-16} l-8 -4 v8 Z" fill="${RRPURPLE}"/>`;
 }
 if(it.rays){
  const spread=rrC(1.15*lam/Math.max(slit,1),.18,1);
  [[0,cx,'正前方'],[-42*spread,x1,'绕向左侧几何阴影区'],[42*spread,x2,'绕向右侧几何阴影区']].forEach((z,k)=>{
   const a=z[0],sx=z[1],sy=yb,ex=sx+Math.sin(a*Math.PI/180)*62,ey=sy+Math.cos(a*Math.PI/180)*62;
   const dx=ex-sx,dy=ey-sy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,bx=ex-9*ux,by=ey-9*uy,px=-uy,py=ux;
   g+=`<g data-tip="${z[2]}的波线，始终垂直于波面。"><line x1="${sx}" y1="${sy}" x2="${bx}" y2="${by}" stroke="${k?RRORANGE:RRGREEN}" stroke-width="2.5"/><path d="M${ex} ${ey} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${k?RRORANGE:RRGREEN}"/></g>`;
  });
 }
 return g;
}
function rrRefractedFronts(xc,yint,iDeg,rDeg,count,spacing,shift,lenUp,lenDown,color=RRBLUE,xmin=-Infinity,xmax=Infinity){
 const lines=[];
 for(let n=-2;n<count+2;n++){
  const x0=xc+(n*spacing)+shift;
  if(x0<xmin||x0>xmax)continue;
  const ui=iDeg*Math.PI/180,rr=rDeg*Math.PI/180;
  const pTop=[x0+lenUp*Math.cos(ui),yint-lenUp*Math.sin(ui)];
  const pBot=[x0-lenDown*Math.cos(rr),yint+lenDown*Math.sin(rr)];
  lines.push([pTop,[x0,yint],pBot]);
 }
 return lines;
}
chapter('1 · 波面、波线与惠更斯原理');
step(13,'一列水波遇到边界，可能反射回来，可能进入另一种介质改变方向，也可能绕过障碍物继续传播。三个现象看似不同，都可以用“新波面怎样形成”来统一分析。',(S,u)=>{
 rrWipe(S,u);
 add(S,seg(u,.03,.14),'tank1',rrRect(52,70,576,365,'var(--surface1)','','俯视水波槽示意图。',16));
 add(S,seg(u,.08,.2),'mini1a',rrRect(80,100,150,250,'var(--surface)','','平面波遇到挡板返回。',12));
 add(S,seg(u,.08,.2),'mini1b',rrRect(265,100,150,250,'var(--surface)','','平面波进入波速不同的区域。',12));
 add(S,seg(u,.08,.2),'mini1c',rrRect(450,100,150,250,'var(--surface)','','平面波通过狭缝后绕到挡板后方。',12));
 add(S,seg(u,.1,.22),'mt1a',rrText(155,122,'反射','th','平面波遇到挡板返回。'));
 add(S,seg(u,.1,.22),'mt1b',rrText(340,122,'折射','th','平面波进入波速不同的区域。'));
 add(S,seg(u,.1,.22),'mt1c',rrText(525,122,'衍射','th','平面波通过狭缝后绕到挡板后方。'));
 add(S,seg(u,.18,.32),'r1in',rrArr(110,145,160,205,RRBLUE,'入射','入射波线指向挡板。',-10,-8));
 add(S,seg(u,.24,.38),'r1wall',rrLine([[95,235],[215,235]],RRGRAY,7,'挡板。'));
 add(S,seg(u,.3,.46),'r1out',rrArr(160,205,205,145,RRGREEN,'反射','反射波线返回原介质。',8,-8));
 add(S,seg(u,.18,.32),'f1b',rrLine([[275,210],[405,210]],RRGRAY,2.2,'两种区域的分界面。',true));
 add(S,seg(u,.24,.4),'b1in',rrArr(310,135,345,205,RRBLUE,'','入射波线。'));
 add(S,seg(u,.34,.5),'b1out',rrArr(345,210,370,315,RRGREEN,'','波速变小后，波线更靠近法线。'));
 add(S,seg(u,.2,.34),'diff1',{type:'rrDiffraction',x:465,y:115,w:120,h:205,slit:20,lambda:18,time:seg(u,.25,.95)*2.2,thin:true,speed:34,tip:'小缝后的波面明显弯曲。'});
 add(S,seg(u,.58,.78),'question1',rrCard(340,465,590,74,'三个现象，先问同一个问题','旧波面上的各点，会怎样产生下一时刻的新波面？','这是惠更斯原理要回答的问题。'));
 add(S,seg(u,.78,1),'note1',rrText(340,525,'本节路线：波面与波线 → 惠更斯原理 → 反射、折射、衍射','tm','先建立统一语言，再逐个解释现象。'))});
step(13,'波传播时，任一时刻振动状态相同（相位相同）的点连成的包络面叫波面，最前面的波面叫波前；垂直于波面并指向传播方向的直线叫波线。平面波的波面是平面，在纸面图中画成一组平行线。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.08,.9);
 add(S,seg(u,.02,.12),'frame2',rrRect(60,70,560,330,'var(--surface1)','','俯视平面波。蓝色线表示同一相位的波面。',14));
 const lines=rrPlaneLines(95,105,585,360,90,58,58*q);
 const surfLine=lines[2]||lines[1]||lines[0]||[[100,232],[580,232]],surfY=(surfLine[0][1]+surfLine[1][1])/2;
 add(S,seg(u,.08,.18),'fronts2',rrLine(lines,RRBLUE,3,'蓝色平行线是平面波的波面；相邻线间距为波长 λ。'));
 [160,340,520].forEach((x,i)=>add(S,seg(u,.18+i*.08,.34+i*.08),'ray2'+i,rrArr(x,105,x,178,RRGREEN,'','波线垂直于波面并指向传播方向。')));
 add(S,seg(u,.34,.5),'rayslab2',rrText(340,104,'波线：垂直波面，指向传播方向','tm','三条绿色箭头都叫波线。'));
 add(S,seg(u,.42,.58),'surf2',rrArr(230,surfY,188,surfY,RRPURPLE,'','指向一个随波移动的波面。'));
 add(S,seg(u,.46,.62),'surf2t',rrText(238,surfY-19,'波面','tm','同一时刻振动状态相同（相位相同）的点连成的面；纸面中显示为一条线。'));
 const lead=lines.at(-1)||[[100,350],[580,350]];
 add(S,seg(u,.56,.72),'lead2',rrArr(510,(lead[0][1]+lead[1][1])/2,455,(lead[0][1]+lead[1][1])/2,RRRED,'','最前面的波面。'));
 add(S,seg(u,.58,.74),'lead2t',rrText(520,300,'波前','tm','最前面的波面又叫波前。'));
 add(S,seg(u,.7,.9),'def2',rrCard(340,455,585,76,'波面：同相位点的包络面 · 波前：最前面的波面','波线 ⟂ 波面，并指向传播方向','教材定义。'));
 add(S,seg(u,.88,1),'note2',rrText(340,525,'纸面图中的“线”是二维截面；三维均匀介质中的平面波波面是平面','ts','本页用俯视图表示水波槽。'))});
step(13,'惠更斯原理说：介质中任一波面上的各点都可以看作发射子波的波源；经过 Δt，子波半径是 vΔt，这些子波在波前进方向上的包络面就是新的波面。先看平面波：这里取 t 时刻的某个波面；若它是最前面的波面，也叫波前。',(S,u)=>{
 rrWipe(S,u);
 const R=82*seg(u,.25,.75),y0=230;
 add(S,seg(u,.02,.12),'frame3',rrRect(60,65,560,370,'var(--surface1)','','惠更斯平面波作图。',14));
 add(S,seg(u,.08,.18),'old3',rrLine([[125,y0],[555,y0]],RRBLUE,4,'蓝色线 S₁ 是 t 时刻取的一个平面波面；若它最靠前，也叫波前。'));
 add(S,seg(u,.12,.24),'oldlab3',rrText(128,206,'S₁：t 时刻波面','tm','这里取某个已知波面。'));
 [170,260,350,440,530].forEach((x,i)=>{
  add(S,seg(u,.18+i*.04,.28+i*.04),'src3'+i,rrCircle(x,y0,6,RRRED,'波面上的点成为新的子波源。',false,RRRED,1.5));
  if(R>1)add(S,seg(u,.25+i*.03,.42+i*.03),'wavelet3'+i,rrCircle(x,y0,R,RRCYAN,'圆形子波，半径必须等于 vΔt。',true,'none',2.2));
 });
 if(R>8)add(S,seg(u,.52,.68),'r3',rrArr(350,y0,350,y0+R,RRAMBER,'vΔt','子波半径等于波速乘时间。',14,0));
 if(R>15){
  add(S,seg(u,.6,.8),'new3',rrLine([[125,y0+R],[555,y0+R]],RRGREEN,4,'绿色线 S₂ 是各子波在前进方向上的包络面。'));
  add(S,seg(u,.68,.84),'newlab3',rrText(530,y0+R+22,'S₂：新波面','tm','包络面仍与 S₁ 平行。'));
 }
 add(S,seg(u,.38,.55),'dir3',rrArr(105,150,105,205,RRGREEN,'','传播方向。'));
 add(S,seg(u,.8,1),'rule3',rrCard(340,486,585,70,'取点 → 作半径 vΔt 的子波 → 找前进方向包络面','只要知道某时刻波面，就能作出下一时刻波面','惠更斯原理的作图步骤。'))});
step(13,'球面波也按同一规则传播。以点波源为中心的圆形波面上取若干点，每个点发出半径 vΔt 的子波；这些子波的外侧包络仍是一个同心圆，半径增加 vΔt。离波源很远的一小段球面波，常可近似看成平面波。',(S,u)=>{
 rrWipe(S,u);
 const R=58*seg(u,.22,.78),cx=250,cy=235,r0=72;
 add(S,seg(u,.02,.12),'frame4a',rrRect(48,70,395,365,'var(--surface1)','','球面波的惠更斯作图。',14));
 add(S,seg(u,.08,.18),'src4',rrCircle(cx,cy,7,RRRED,'点波源。',false,RRRED,1.5));
 add(S,seg(u,.12,.24),'old4',rrCircle(cx,cy,r0,RRBLUE,'蓝色圆 S₁ 是 t 时刻取的一个圆形波面；若它最靠前，也叫波前。'));
 const pts=[0,60,120,180,240,300].map(a=>rrP(cx,cy,r0,a));
 pts.forEach((p,i)=>{
  add(S,seg(u,.2+i*.035,.3+i*.035),'wp4'+i,rrCircle(p[0],p[1],4.8,RRRED,'波面上的子波源。',false,RRRED,1));
  if(R>1)add(S,seg(u,.3+i*.035,.48+i*.035),'ww4'+i,rrCircle(p[0],p[1],R,RRCYAN,'半径 vΔt 的圆形子波。',true,'none',1.8));
 });
 if(R>8){
  add(S,seg(u,.58,.8),'new4',rrCircle(cx,cy,r0+R,RRGREEN,'绿色圆 S₂ 是外侧包络面。',false,'none',3.5));
  const a=-35,p1=rrP(cx,cy,r0,a),p2=rrP(cx,cy,r0+R,a);
  add(S,seg(u,.62,.82),'vr4',rrArr(p1[0],p1[1],p2[0],p2[1],RRAMBER,'vΔt','半径增加量等于 vΔt。',10,-4));
 }
 add(S,seg(u,.14,.3),'frame4b',rrRect(472,100,155,250,'var(--surface)','','远处一小段球面波近似平面波。',12));
 add(S,seg(u,.25,.42),'big4',rrLine([rrArcPts(548,560,230,-102,-78,14),rrArcPts(548,560,270,-102,-78,14),rrArcPts(548,560,310,-102,-78,14)],RRGRAY,1.8,'灰色弧线代表远处大球面波的一小段。',true));
 add(S,seg(u,.4,.58),'approx4',rrLine([[[490,206],[608,206]],[[490,258],[608,258]],[[490,310],[608,310]]],RRBLUE,3,'局部看起来近似为平行直线。'));
 add(S,seg(u,.6,.78),'approxlab4',rrText(550,356,'远处局部 ≈ 平面波','tm','这是水波槽中常用平面波近似的原因之一。'));
 add(S,seg(u,.8,1),'rule4',rrCard(340,486,585,70,'同一原理，同时解释平面波和球面波','子波半径仍是 vΔt；新波面仍是包络面','几何关系必须按 vΔt 画，不能随手画。'))});

chapter('2 · 反射与折射');
step(13,'水波槽中斜放挡板，平面波碰到挡板会发生反射。蓝色波面向挡板传播，绿色波面离开挡板返回同一介质；入射波线和反射波线分居法线两侧，反射角等于入射角。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.05,.95);
 add(S,seg(u,.02,.12),'frame5',rrRect(55,65,570,370,'var(--surface1)','','俯视水波槽中的反射。',14));
 const inc=rrPlaneLines(95,95,590,324,60,82,82*q),ref=rrPlaneLines(95,95,590,324,-60,82,82*q);
 const incObj5=rrLine(inc,RRBLUE,2.8,'蓝色：入射平面波的波面。');incObj5.lineOpacity=.58;
 const refObj5=rrLine(ref,RRGREEN,2.8,'绿色：反射平面波的波面。');refObj5.lineOpacity=.58;
 add(S,seg(u,.08,.18),'inc5',incObj5);
 add(S,seg(u,.16,.3),'ref5',refObj5);
 add(S,seg(u,.22,.34),'wall5',rrLine([[90,330],[600,330]],RRGRAY,8,'挡板。波在这里发生反射。'));
 add(S,seg(u,.28,.42),'inray5',rrArr(210,130,330,330,RRBLUE,'入射波线','波线垂直入射波面，指向挡板。',-76,-32));
 add(S,seg(u,.38,.54),'outray5',rrArr(330,330,455,122,RRGREEN,'反射波线','波线垂直反射波面，离开挡板。',12,-4));
 add(S,seg(u,.46,.6),'normal5',rrLine([[330,330],[330,130]],RRGRAY,2.2,'过入射点作界面的法线。',true));
 add(S,seg(u,.56,.7),'arc5i',rrLine(rrArcPts(330,330,48,240,270),RRBLUE,2.4,'入射角 i：入射波线与法线的夹角。'));
 add(S,seg(u,.62,.76),'arc5r',rrLine(rrArcPts(330,330,48,270,300),RRGREEN,2.4,'反射角 i′：反射波线与法线的夹角。'));
 add(S,seg(u,.68,.82),'angles5',rrText(398,164,'i′ = i','th','反射角等于入射角。'));
 add(S,seg(u,.78,1),'law5',rrCard(340,480,590,72,'反射线、法线与入射线在同一平面内','反射线与入射线分居法线两侧，反射角等于入射角','教材给出的波的反射规律。'))});
step(13,'用惠更斯原理看重叠的几何关系：波面 AB 的 A 点先碰到界面并发出子波；经过 Δt，B 点沿入射方向到达 C，BC=vΔt。因为仍在同一介质，A 处反射子波半径 AD 也是 vΔt。图中 BC=AC sin i、AD=AC sin i′；两直角三角形全等，所以反射角 i′ 等于入射角 i。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.18,.78),ii=35*Math.PI/180,AC=177,LL=AC*Math.cos(ii),Rf=LL*Math.tan(ii),A=[250,330],B=[250+LL*Math.cos(ii),330-LL*Math.sin(ii)],C=[250+AC,330],xo=Rf*Rf/AC,yo=Rf*Math.sqrt(AC*AC-Rf*Rf)/AC,D=[250+xo,330-yo],R=Rf*q;
 add(S,seg(u,.02,.12),'frame6',rrRect(52,65,576,385,'var(--surface1)','','反射的惠更斯作图；字母位置按几何关系计算。',14));
 add(S,seg(u,.08,.16),'wall6',rrLine([[95,330],[585,330]],RRGRAY,7,'两种介质分界面；反射发生在原介质一侧。'));
 add(S,seg(u,.12,.24),'ab6',rrLine([A,B],RRBLUE,4,'AB：t 时刻刚接触 A 点的入射波面。'));
 add(S,seg(u,.18,.32),'alab6',rrText(238,350,'A','tm','先接触界面的点。'));
 add(S,seg(u,.18,.32),'blab6',rrText(382,236,'B','tm','波面另一端。'));
 add(S,seg(u,.26,.44),'bc6',rrArr(B[0],B[1],B[0]+(C[0]-B[0])*q,B[1]+(C[1]-B[1])*q,RRBLUE,'','B 点继续按原速度到达 C；路程为 vΔt。',12,4));
 if(q>.2)add(S,seg(u,.38,.58),'sub6',rrLine(rrArcPts(A[0],A[1],R,180,360,30),RRGREEN,2.8,'A 点发出的反射子波只画原介质一侧的半圆。半径 AD=vΔt。',true));
 if(q>.55){
  add(S,seg(u,.58,.78),'cd6',rrLine([C,D],RRGREEN,4,'CD：过 C 作子波切线，得到反射波面。'));
  add(S,seg(u,.62,.82),'dlab6',rrText(302,232,'D','tm','切点。AD⊥CD。'));
  add(S,seg(u,.64,.84),'ad6',rrLine([A,D],RRAMBER,2.8,'AD 是子波半径，等于 vΔt。'));
 }
 add(S,seg(u,.5,.66),'clab6',rrText(440,350,'C','tm','B 经 Δt 后到达界面上的 C。'));
 add(S,seg(u,.7,.86),'norm6',rrLine([[427,330],[427,168]],RRGRAY,2,'法线。',true));
 add(S,seg(u,.72,.86),'normlab6',rrText(452,190,'法线','ts','入射角和反射角都相对法线定义。'));
 add(S,seg(u,.74,.88),'arcs6',rrLine([rrArcPts(A[0],A[1],30,-35,0),rrArcPts(C[0],C[1],30,180,215)],RRPURPLE,2.2,'因为波线垂直波面、法线垂直界面，这两个角分别等于入射角 i 和反射角 i′。'));
 add(S,seg(u,.78,.9),'ilab6',rrText(291,318,'i','tm','入射角 i 对应 ∠BAC。'));
 add(S,seg(u,.78,.9),'irlab6',rrText(388,318,'i′','tm','反射角 i′ 对应 ∠DCA。'));
 add(S,seg(u,.78,.9),'alg6',rrText(340,145,'BC = AC sin i；AD = AC sin i′','tm','两个直角三角形中的正弦关系。'));
 add(S,seg(u,.82,1),'proof6',rrCard(340,486,590,70,'BC=AC sin i，AD=AC sin i′，且 BC=AD=vΔt','直角三角形 ABC 与 CDA 全等，所以反射角 i′ 等于入射角 i','同一介质中 v 相同，这是证明的关键。'))});
step(13,'反射定律可直接解释回声。教材活动题中，从拍手算起，0.5 s 后听到右边山坡回声，1.5 s 后听到左边山坡回声；取声速 340 m/s，回声走往返路程，所以两侧距离分别是 85 m 和 255 m，山谷宽约 340 m。',(S,u)=>{
 rrWipe(S,u);
 add(S,seg(u,.02,.12),'frame7a',rrRect(45,75,285,345,'var(--surface1)','','反射定律图。',14));
 add(S,seg(u,.08,.18),'wall7',rrLine([[105,320],[105,105]],RRGRAY,8,'竖直挡板或峭壁。'));
 add(S,seg(u,.12,.26),'norm7',rrLine([[105,212],[285,212]],RRGRAY,2,'法线垂直于反射面。',true));
 add(S,seg(u,.18,.34),'in7',rrArr(275,325,110,215,RRBLUE,'入射线','指向反射面。',0,18));
 add(S,seg(u,.3,.46),'out7',rrArr(110,215,275,100,RRGREEN,'反射线','离开反射面。',0,-18));
 add(S,seg(u,.42,.58),'arc7',rrLine([rrArcPts(105,212,48,-34,0),rrArcPts(105,212,48,0,34)],RRPURPLE,2.4,'入射角和反射角都相对于法线量。'));
 add(S,seg(u,.52,.66),'eq7',rrText(190,185,'i′ = i','th','反射定律。'));
 add(S,seg(u,.08,.2),'frame7b',rrRect(350,75,285,345,'var(--surface1)','','回声测距：声波走往返路程。',14));
 add(S,seg(u,.16,.3),'person7',rrCircle(492,285,11,RRORANGE,'拍手的人。',false,RRORANGE,2));
 add(S,seg(u,.2,.34),'leftwall7',rrLine([[402,155],[402,355]],RRGRAY,6,'左侧山坡。'));
 add(S,seg(u,.2,.34),'rightwall7',rrLine([[522,155],[522,355]],RRGRAY,6,'右侧山坡。'));
 add(S,seg(u,.3,.44),'echoR7',rrArr(500,275,518,215,RRBLUE,'0.5 s','右侧往返时间。',4,-8));
 add(S,seg(u,.36,.5),'echoL7',rrArr(484,275,408,205,RRGREEN,'1.5 s','左侧往返时间。',-10,-8));
 add(S,seg(u,.5,.64),'calc7a',rrText(492,370,'右：340×0.5÷2 = 85 m','tm','回声路程是往返，所以要除以 2。'));
 add(S,seg(u,.58,.72),'calc7b',rrText(492,394,'左：340×1.5÷2 = 255 m','tm','左侧距离。'));
 add(S,seg(u,.7,.86),'sum7',rrCard(340,470,590,70,'山谷宽度 ≈ 85 m + 255 m = 340 m','回声时间对应的是“声音走过去再回来”的总路程','数值取自教材活动题；声速按常见估算值 340 m/s。'));
 add(S,seg(u,.86,1),'note7',rrText(340,525,'反射不是波“反弹成粒子”，而是新波面在原介质中重新组织','ts','仍可用惠更斯子波理解。'))});
step(13,'水波从深水区进入浅水区时波速变小。频率由波源决定、穿过界面不变；由 v=fλ，波速变小，波长也变短。斜入射时，入射波线和折射波线不在一条直线上，波在分界面发生折射；垂直入射时方向不变，但波速和波长仍会改变。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.06,.92),i=35,r=24,spacing=112,shift=spacing*q;
 add(S,seg(u,.02,.12),'frame8',rrRect(55,65,570,390,'var(--surface1)','','俯视深水区到浅水区的折射。',14));
 add(S,seg(u,.08,.16),'deep8',rrRect(75,85,530,215,'#0284c720','','深水区：波速较大。',0));
 add(S,seg(u,.08,.16),'shallow8',rrRect(75,300,530,135,'#d9770624','','浅水区：波速较小。',0));
 add(S,seg(u,.12,.2),'iface8',rrLine([[75,300],[605,300]],RRGRAY,3,'两种水域的分界面。'));
 const fronts=rrRefractedFronts(330,300,i,r,5,spacing,(shift%spacing),92,112,RRBLUE,180,480);
 add(S,seg(u,.16,.28),'fronts8',rrLine(fronts,RRBLUE,3,'折线状的蓝色线是波面：穿过界面后方向改变，间距变短。'));
 add(S,seg(u,.26,.4),'inray8',rrArr(205,150,310,300,RRBLUE,'入射波线','深水区中的传播方向。',-78,-42));
 add(S,seg(u,.34,.48),'outray8',rrArr(310,300,367.8,430,RRGREEN,'折射波线','浅水区中的传播方向；波线垂直于折射波面。',42,-38));
 add(S,seg(u,.42,.56),'norm8',rrLine([[310,145],[310,438]],RRGRAY,2,'法线垂直于分界面。',true));
 add(S,seg(u,.48,.62),'arcs8',rrLine([rrArcPts(310,300,44,270-i,270),rrArcPts(310,300,44,90-r,90)],RRPURPLE,2.3,'入射角 i 和折射角 r 都相对于法线量。'));
 add(S,seg(u,.56,.7),'medlab8',rrText(170,116,'深水区 v₁ 较大 · λ₁ 较长','tm','水越深，水波速度越大。'));
 add(S,seg(u,.62,.76),'medlab8b',rrText(170,420,'浅水区 v₂ 较小 · λ₂ 较短','tm','频率 f 不变，所以 λ=v/f。'));
 add(S,seg(u,.74,.92),'key8',rrCard(340,486,590,70,'穿过界面：f 不变，v 变，λ 跟着变','斜入射时波速变小 ⇒ 波长变短，传播方向向法线偏折','这里只作定性观察，定量关系下一步用惠更斯作图推出。'))});
step(13,'惠更斯作图给出折射定律：BC=v₁Δt=AC sin i，AD=v₂Δt=AC sin r。两式相除得到 sin i/sin r=v₁/v₂。斜入射且 v₁>v₂ 时，sin r<sin i，折射角 r 小于入射角 i，波线向法线偏折；若 v₁<v₂，则 r>i，波线离法线偏折。垂直入射时 i=r=0，方向不变。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.18,.78),ii=45*Math.PI/180,AC=190,LL=AC*Math.cos(ii),Rf=.7*LL*Math.tan(ii),A=[225,330],B=[225+LL*Math.cos(ii),330-LL*Math.sin(ii)],C=[225+AC,330],xo=Rf*Rf/AC,yo=Rf*Math.sqrt(AC*AC-Rf*Rf)/AC,D=[225+xo,330+yo],R=Rf*q;
 add(S,seg(u,.02,.12),'frame9',rrRect(52,65,576,385,'var(--surface1)','','折射的惠更斯作图；界面上下波速不同。',14));
 add(S,seg(u,.08,.16),'med9a',rrRect(72,85,536,245,'#0284c720','','介质 1：v₁',0));
 add(S,seg(u,.08,.16),'med9b',rrRect(72,330,536,100,'#d9770624','','介质 2：v₂，且 v₁>v₂',0));
 add(S,seg(u,.12,.2),'iface9',rrLine([[80,330],[600,330]],RRGRAY,3,'分界面。'));
 add(S,seg(u,.16,.28),'ab9',rrLine([A,B],RRBLUE,4,'AB：t 时刻的入射波面，A 点先到界面。'));
 add(S,seg(u,.24,.4),'bc9',rrArr(B[0],B[1],B[0]+(C[0]-B[0])*q,B[1]+(C[1]-B[1])*q,RRBLUE,'','B 在介质1中继续前进到 C。',8,4));
 if(q>.2)add(S,seg(u,.38,.58),'sub9',rrLine(rrArcPts(A[0],A[1],R,0,180,30),RRGREEN,2.8,'A 点向介质2发出的子波只画第二种介质一侧的半圆，半径 AD=v₂Δt。',true));
 if(q>.55){
  add(S,seg(u,.58,.78),'cd9',rrLine([C,D],RRGREEN,4,'CD：折射波面的包络线。'));
  add(S,seg(u,.62,.82),'ad9',rrLine([A,D],RRAMBER,2.8,'AD=v₂Δt。'));
  add(S,seg(u,.64,.84),'dlab9',rrText(262,438,'D','tm','切点。'));
 }
 add(S,seg(u,.3,.45),'labels9',rrText(213,350,'A','tm','A 点。'));
 add(S,seg(u,.3,.45),'labelb9',rrText(330,222,'B','tm','B 点。'));
 add(S,seg(u,.45,.58),'labelc9',rrText(429,350,'C','tm','C 点。'));
 add(S,seg(u,.68,.82),'geo9a',rrText(505,218,'BC = AC sin i = v₁Δt','tm','上方直角三角形中的关系。'));
 add(S,seg(u,.74,.9),'geo9b',rrText(492,440,'AD = AC sin r = v₂Δt','tm','下方直角三角形中的关系。'));
 add(S,seg(u,.82,1),'formula9',rrCard(340,492,590,70,'sin i / sin r = v₁ / v₂','斜入射：v₁>v₂ 时 r<i；v₁<v₂ 时 r>i；垂直入射方向不变','教材折射定律；角 i、r 均相对于法线。'))});

chapter('3 · 衍射及明显条件');
step(13,'波可以绕过障碍物继续传播，这种现象叫波的衍射。平面波通过狭缝时，缝上各点成为子波源；中间部分的波面近似平直，边缘处波面弯曲，波线改变方向，于是波进入按直线传播本该照不到的“阴影区”。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.06,.96)*2.6;
 add(S,seg(u,.04,.16),'diff10',{type:'rrDiffraction',x:52,y:70,w:576,h:370,slit:62,lambda:30,time:q,speed:44,shadow:true,rays:true,apertureLabel:true,tip:'水波通过狭缝后的衍射示意。'});
 add(S,seg(u,.28,.44),'inlab10',rrText(340,105,'入射平面波','tm','挡板前的波面近似平行直线。'));
 add(S,seg(u,.58,.78),'def10',rrCard(340,480,590,72,'衍射：波绕过障碍物继续传播','缝后波面边缘弯曲；边缘的新子波使波面弯曲，波线随之改变方向','波线仍然垂直于波面，不是随意拐弯的线。'));
 add(S,seg(u,.8,1),'note10',rrText(340,525,'有狭缝时如此，遇到小石子、芦苇等障碍物时也能绕过去','tm','衍射是波特有的现象。'))});
step(13,'保持波长不变，只改变缝宽：缝宽远大于波长时，中间部分几乎直线穿过，只有边缘略有弯曲，挡板后有明显“阴影区”；缝宽与波长相差不多或更小时，缝像一个新的点波源，缝后波面接近圆形，衍射很明显。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.08,.92)*2.8;
 add(S,seg(u,.04,.14),'wide11',{type:'rrDiffraction',x:42,y:82,w:286,h:315,slit:150,lambda:30,time:q,speed:42,shadow:true,thin:true,tip:'宽缝：d 远大于 λ。'});
 add(S,seg(u,.04,.14),'narrow11',{type:'rrDiffraction',x:352,y:82,w:286,h:315,slit:30,lambda:30,time:q,speed:42,thin:true,tip:'窄缝：d 与 λ 差不多。'});
 add(S,seg(u,.18,.34),'wlab11',rrText(185,70,'宽缝：d/λ = 5','th','这里 d=150 个页面单位，λ=30 个页面单位。'));
 add(S,seg(u,.18,.34),'nlab11',rrText(495,70,'窄缝：d/λ = 1','th','缝宽与波长相差不多。'));
 add(S,seg(u,.38,.56),'wtext11',rrText(185,420,'直线穿过为主，阴影区清楚','tm','边缘仍有弯曲，但整体不明显。'));
 add(S,seg(u,.48,.66),'ntext11',rrText(495,420,'近似圆形波面，绕射范围大','tm','狭缝相当于新的子波源。'));
 add(S,seg(u,.64,.84),'cond11',rrCard(340,480,590,72,'明显与否看相对大小，不只看缝宽','d ≫ λ：不明显 · d 与 λ 差不多或 d<λ：明显','教材实验结论。'));
 add(S,seg(u,.84,1),'warn11',rrText(340,525,'“宽缝完全不衍射”不对：边缘仍有衍射，只是不容易观察','ts','明显程度是连续变化的。'))});
step(13,'保持缝宽不变，改变波长也能得到同样结论。教材照片对比中，波长分别约为缝宽的 7/10、5/10、3/10：波长越接近缝宽，缝后波面越圆、绕射越明显；波长相对缝宽很小时，波更接近直线传播。',(S,u)=>{
 rrWipe(S,u);
 const q=seg(u,.08,.94)*3,d=50;
 const panels=[['λ/d = 7/10',35,42],['λ/d = 5/10',25,242],['λ/d = 3/10',15,442]];
 panels.forEach((p,idx)=>{
  add(S,seg(u,.04+idx*.03,.14+idx*.03),'panel12'+idx,{type:'rrDiffraction',x:p[2],y:90,w:196,h:300,slit:d,lambda:p[1],time:q,speed:40,thin:true,tip:'缝宽相同，只改变波长。'});
  add(S,seg(u,.16+idx*.04,.28+idx*.04),'plab12'+idx,rrText(p[2]+98,74,p[0],'th','教材图3.3-4的三组比例。'));
 });
 add(S,seg(u,.32,.5),'arr12a',rrArr(140,418,238,418,RRGREEN,'','波长相对变短。'));
 add(S,seg(u,.4,.58),'arr12b',rrArr(340,418,438,418,RRGREEN,'','波长相对变短。'));
 add(S,seg(u,.5,.7),'trend12',rrText(340,445,'λ/d 较大：圆形更明显  →  λ/d 较小：直线传播更明显','tm','比较的是波长 λ 与缝宽 d 的比值。'));
 add(S,seg(u,.68,.88),'cond12',rrCard(340,492,590,72,'只有尺寸与波长相差不多，或比波长更小，才有明显衍射','这里的“尺寸”可以是缝宽、孔径或障碍物尺寸','教材实验结论。'));
 add(S,seg(u,.86,1),'note12',rrText(340,532,'若缝或孔远小于波长，衍射很强，但通过的能量可能很弱，反而不易观察','ts','“越小越好”不是正确结论。'))});
step(13,'总结：反射中同一介质速率不变，所以 i′=i；斜入射的折射满足 sin i/sin r=v₁/v₂；孔缝或障碍物尺寸 a 与波长 λ 相差不多或更小时，衍射最明显。通常声波波长约 1.7 cm～17 m，常与普通障碍物尺寸相当，所以能绕过去。',(S,u)=>{
 rrWipe(S,u);
 add(S,seg(u,.04,.16),'sumr13',rrCard(185,145,285,110,'反射：i′ = i','同一介质中 v 不变；入射线、反射线分居法线两侧','用惠更斯作图可证明。'));
 add(S,seg(u,.12,.24),'sumf13',rrCard(495,145,285,110,'折射：sin i/sin r = v₁/v₂','f 不变；v 变则 λ 变；斜入射时方向改变','垂直入射 i=r=0 方向不变；角 i、r 都相对法线量。'));
 add(S,seg(u,.24,.38),'sumd13',rrCard(340,300,420,112,'明显衍射：a 与 λ 差不多，或 a < λ','a 是缝、孔或障碍物的尺寸；a≫λ 时更接近直线传播','比较相对大小。'));
 add(S,seg(u,.42,.58),'sound13',rrRect(112,372,456,86,'var(--surface1)','','声波衍射的生活例子。',12));
 add(S,seg(u,.5,.66),'wall13',rrLine([[300,392],[300,438]],RRGRAY,7,'俯视小障碍物或墙角。'));
 add(S,seg(u,.54,.68),'edgetop13',rrCircle(300,392,4,RRRED,'障碍物上端点成为新的子波源。',false,RRRED,1.4));
 add(S,seg(u,.54,.68),'edgebot13',rrCircle(300,438,4,RRRED,'障碍物下端点成为新的子波源。',false,RRRED,1.4));
 add(S,seg(u,.54,.7),'soundin13',rrArr(145,415,292,415,RRBLUE,'声波','声波波长通常约 1.7 cm～17 m。',4,-10));
 add(S,seg(u,.62,.78),'soundout13',rrLine([rrArcPts(300,392,30,-20,80),rrArcPts(300,392,48,-20,80),rrArcPts(300,438,30,-80,20),rrArcPts(300,438,48,-80,20)],RRGREEN,2.6,'波绕过上、下端点后继续传播；这是小障碍物散射的简化图。'));
 add(S,seg(u,.72,.86),'hear13',rrText(475,417,'闻其声而不见其人','tm','障碍物尺寸常与声波波长相当。'));
 add(S,seg(u,.82,1),'end13',rrCard(340,505,590,66,'一切波都能发生衍射，衍射是波特有的现象','到下面实验台亲手调 d 和 λ，验证“相对大小”而不是单一数值','本页核心结论。'))});

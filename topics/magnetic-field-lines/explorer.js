/* 磁场实验台：四种磁源、电流方向与大小、可拖动小磁针。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 let mode='bar',dir=1,dragging=false;
 const CX=340,CY=215,SC=60;
 const LINE='#0891b2',CUR='#d97706',NRED='#dc2626',SBLUE='#2563eb',GRAY='#64748b',GREEN='#059669',PURPLE='#7c3aed',FORCE='#ea580c';
 const val=id=>+($(id)?.value||0);
 const sx=x=>CX+x*SC,sy=y=>CY-y*SC;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const invX=x=>clampN((x-CX)/SC,-4,4),invY=y=>clampN((CY-y)/SC,-3,3);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const escAttr=esc;
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function polyline(pts,color,width=2.2,tip='',fracs=[.52],op=1,dash=false){
  if(pts.length<2)return'';
  let s=`<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${escAttr(tip)}"`:''}/>`;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(pts.length-1.001,f*(pts.length-1))),k=Math.floor(pos),r=pos-k;
   const a=pts[k],b=pts[Math.min(pts.length-1,k+1)],x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=`<g opacity="${op}">${head(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),color,6)}</g>`;
  }
  return s;
 }
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${escAttr(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function worldBez(p0,p1,p2,p3,n=30){
  const pts=[];
  for(let i=0;i<=n;i++){
   const f=i/n,q=1-f;
   const x=q*q*q*p0[0]+3*q*q*f*p1[0]+3*q*f*f*p2[0]+f*f*f*p3[0];
   const y=q*q*q*p0[1]+3*q*q*f*p1[1]+3*q*f*f*p2[1]+f*f*f*p3[1];
   pts.push([sx(x),sy(y)]);
  }
  return pts;
 }
 function mapWorldLine(pts){return pts.map(p=>[sx(p[0]),sy(p[1])])}
 function reverseIf(pts,rev){return rev?pts.slice().reverse():pts}
 function ringB(x,y,R,sign=1,n=144){
  // 对真实圆形电流环做 Biot–Savart 数值积分；x 为轴向，y 为径向。
  let bx=0,by=0;
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,cy=R*Math.cos(a),cz=R*Math.sin(a);
   const dly=-R*Math.sin(a),dlz=R*Math.cos(a);
   const rx=x,ry=y-cy,rz=-cz,d2=rx*rx+ry*ry+rz*rz+.0016,d3=d2*Math.sqrt(d2);
   bx+=(dly*rz-dlz*ry)/d3;
   by+=dlz*rx/d3;
  }
  return{x:sign*bx,y:sign*by};
 }
 function solenoidB(x,y,sign=1){
  let bx=0,by=0;const turns=12,R=.667,half=2.05;
  for(let k=0;k<turns;k++){
   const xc=-half+2*half*k/(turns-1),b=ringB(x-xc,y,R,1,96);
   bx+=b.x;by+=b.y;
  }
  return{x:sign*bx,y:sign*by};
 }
 function projLoopPts(cx,cy,rx,ry,sign=1,n=112){
  const pts=[];
  for(let i=0;i<=n;i++){const a=sign*2*Math.PI*i/n;pts.push({x:cx+rx*Math.sin(a),y:cy-ry*Math.cos(a),z:Math.sin(a)})}
  return pts;
 }
 function projHelixPts(cx,cy,w,ry,depth,turns,sign=1,n=turns*32){
  const pts=[];
  for(let i=0;i<=n;i++){const t=i/n,a=2*Math.PI*turns*t;pts.push({x:cx-w/2+w*t+depth*Math.sin(a),y:cy-ry*Math.cos(a),z:Math.sin(a)})}
  return sign<0?pts.reverse():pts;
 }
 function depthWireSvg(pts,color,width=4,arrows=2,headSize=6){
  const runs=[];let near=pts[0].z>=0,cur=[pts[0]];
  for(let i=1;i<pts.length;i++){
   const n=pts[i].z>=0;
   if(n!==near){runs.push({near,pts:cur});cur=[pts[i-1],pts[i]];near=n}
   else cur.push(pts[i]);
  }
  runs.push({near,pts:cur});
  const render=(r)=>{
   const ps=r.pts.map(q=>`${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
   return `<polyline points="${ps}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${r.near?'':' stroke-dasharray="6 5" opacity=".72"'}/>`;
  };
  let far='',nearSvg='',heads='';const nearRuns=runs.filter(r=>r.near&&r.pts.length>3),stride=Math.max(1,Math.ceil(nearRuns.length/Math.max(1,arrows)));
  for(const r of runs)if(!r.near)far+=render(r);
  nearRuns.forEach((r,k)=>{
   nearSvg+=render(r);
   if(k%stride===0){const m=(r.pts.length-1)/2,i=Math.floor(m),f=m-i,a=r.pts[i],b=r.pts[Math.min(r.pts.length-1,i+1)];heads+=head(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,Math.atan2(b.y-a.y,b.x-a.x),color,headSize)}
  });
  return far+nearSvg+heads;
 }
 function endViewInset(cx,cy,r,sign,tip){
  const pts=[];const end=sign>0?2*Math.PI:-2*Math.PI;
  for(let i=0;i<=48;i++){const a=end*i/48;pts.push([cx+r*Math.cos(a),cy-r*Math.sin(a)])}
  return`<g data-tip="${escAttr(tip)}"><rect x="${cx-r-13}" y="${cy-r-24}" width="${2*r+26}" height="${2*r+42}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".94"/>${txt(cx,cy-r-12,'从右端看','tiny','middle','从螺线管或圆环右端向左看。')}${polyline(pts,CUR,2,'', [.55],1)}${txt(cx,cy+r+17,sign>0?'逆时针':'顺时针','tiny','middle','端面观察到的电流环绕方向。')}</g>`;
 }
 function dipoleB(x,y,m=1){
  const r2=x*x+y*y,r=Math.sqrt(Math.max(r2,.0001)),r3=r2*r,r5=r2*r2*r,dot=m*x;
  return{x:3*dot*x/r5-m/r3,y:3*dot*y/r5};
 }
 function insideBar(x,y){return Math.abs(x)<1.42&&Math.abs(y)<.48}
 function fieldAt(x,y){
  const I=val('mfI');
  if(mode==='bar'){
   if(insideBar(x,y))return{x:1,y:0,mag:1,valid:true};
   const b=dipoleB(x,y,1);return{x:b.x,y:b.y,mag:Math.hypot(b.x,b.y),valid:true};
  }
  if(mode==='wire'){
   const r2=x*x+y*y;
   if(r2<.09||I===0)return{x:0,y:0,mag:0,valid:false};
   const fac=dir*I/r2;
   return{x:-y*fac,y:x*fac,mag:Math.abs(fac)/Math.sqrt(r2)*r2,valid:true};
  }
  if(I===0)return{x:0,y:0,mag:0,valid:false};
  const sign=dir*(I/5);
  const b=mode==='loop'?ringB(x,y,1.73,sign):solenoidB(x,y,sign);
  return{x:b.x,y:b.y,mag:Math.hypot(b.x,b.y),valid:true};
 }
 function normalizedRel(x,y){
  const f=fieldAt(x,y);
  if(!f.valid)return 0;
  if(mode==='wire'){
   const r=Math.max(.35,Math.hypot(x,y));
   return f.mag/(5/(1.2*1.2));
  }
  if(mode==='bar')return f.mag/Math.hypot(dipoleB(2.2,0,1).x,dipoleB(2.2,0,1).y);
  const ref=mode==='loop'?ringB(0,0,1.73,1):solenoidB(0,0,1);
  return f.mag/Math.max(.0001,Math.hypot(ref.x,ref.y));
 }
 function barLines(count=4){
  const lines=[];
  for(let k=0;k<count;k++){
   const y0=.16+k*.14,h=.62+k*.43,w=1.45+.34*k;
   lines.push(worldBez([w,y0],[w*.9,h],[-w*.9,h],[-w,y0],32));
   lines.push(worldBez([w,-y0],[w*.9,-h],[-w*.9,-h],[-w,-y0],32));
  }
  lines.push(mapWorldLine([[1.42,0],[3.75,0]]));
  lines.push(mapWorldLine([[-3.75,0],[-1.42,0]]));
  for(const y of [-.24,0,.24])lines.push(mapWorldLine([[-1.22,y],[1.22,y]]));
  return lines;
 }
 function loopLines(count,sign){
  let lines=barLines(count).map(p=>p);
  if(sign<0)lines=lines.map(p=>p.slice().reverse());
  return lines;
 }
 function wireCircle(r,positive=true,n=84){
  const pts=[];const end=positive?Math.PI*2:-Math.PI*2;
  for(let i=0;i<=n;i++){const a=end*i/n;pts.push([sx(r*Math.cos(a)),sy(r*Math.sin(a))])}
  return pts;
 }
 function compassIcon(px,py,ang,valid=true,len=52){
  const ux=Math.cos(ang),uy=Math.sin(ang),x1=px-len/2*ux,y1=py-len/2*uy,x2=px+len/2*ux,y2=py+len/2*uy;
  const nCol=valid?NRED:GRAY,sCol=valid?SBLUE:GRAY;
  return`<g data-tip="${escAttr('紫色底座的小磁针可以拖动。红色 N 极静止时指向该点磁场方向。')}"><circle cx="${px}" cy="${py}" r="34" fill="${PURPLE}" opacity=".15" stroke="${PURPLE}" stroke-width="1.4" stroke-dasharray="5 4"/><circle cx="${px}" cy="${py}" r="29" fill="var(--surface1)" stroke="var(--border-strong)"/><line x1="${x1}" y1="${y1}" x2="${px}" y2="${py}" stroke="${sCol}" stroke-width="7" stroke-linecap="round"/><line x1="${px}" y1="${py}" x2="${x2}" y2="${y2}" stroke="${nCol}" stroke-width="7" stroke-linecap="round"/>${head(x2,y2,ang,nCol,7)}<circle cx="${px}" cy="${py}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x2+12*ux,y2+12*uy,'N','tiny','middle','小磁针 N 极。')}${txt(x1-10*ux,y1-10*uy,'S','tiny','middle','小磁针 S 极。')}</g>`;
 }
 function drawGrid(){
  let s='';
  for(let x=-4;x<=4;x++)s+=`<line x1="${sx(x)}" y1="${sy(-3)}" x2="${sx(x)}" y2="${sy(3)}" stroke="${GRAY}" stroke-width=".55"/>`;
  for(let y=-3;y<=3;y++)s+=`<line x1="${sx(-4)}" y1="${sy(y)}" x2="${sx(4)}" y2="${sy(y)}" stroke="${GRAY}" stroke-width=".55"/>`;
  return`<g opacity=".18" data-tip="${escAttr('坐标网格只用于帮助定位，不代表实际尺寸。')}">${s}</g>`;
 }
 function drawBarSource(){
  const x=sx(-1.42),y=sy(.48),w=(2.84)*SC,h=.96*SC,mid=sx(0);
  return`<g data-tip="${escAttr('条形磁体：右端为 N 极，左端为 S 极。')}"><rect x="${x}" y="${y}" width="${w/2}" height="${h}" rx="7" fill="${SBLUE}"/><rect x="${mid}" y="${y}" width="${w/2}" height="${h}" rx="7" fill="${NRED}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${txt(sx(-.72),sy(0),'S','th','middle','左端是 S 极。')}${txt(sx(.72),sy(0),'N','th','middle','右端是 N 极。')}</g>`;
 }
 function drawWireSource(I){
  const x=sx(0),y=sy(0),out=dir>0;
  const count=2+Math.min(3,Math.floor(I/2.5)),rr=[.5,.74,1.07,1.52,2.1][count-1]*SC+17;
  return`<g data-tip="${escAttr(out?'⊙表示电流流出纸面。':'⊗表示电流流入纸面。')}"><circle cx="${x}" cy="${y}" r="27" fill="${CUR}" opacity=".18"/><circle cx="${x}" cy="${y}" r="20" fill="${CUR}" stroke="var(--border-strong)" stroke-width="1.4"/>${out?`<circle cx="${x}" cy="${y}" r="5" fill="var(--surface)" stroke="var(--border-strong)"/>`:`<path d="M${x-6} ${y-6} L${x+6} ${y+6} M${x+6} ${y-6} L${x-6} ${y+6}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}${txt(x,y+rr,out?'⊙ 流出纸面':'⊗ 流入纸面','ts','middle','电流方向符号。')}</g>`;
 }
 function drawLoopSource(){
  const x=sx(0),y=sy(0),R=1.73,ry=R*SC,rx=.35*R*SC;
  const pts=projLoopPts(x,y,rx,ry,dir,112);
  return`<g data-tip="${escAttr('环形电流的斜投影：实线是靠近观察者的半圈，虚线是远半圈。正向定义为从右端看逆时针，轴线磁场向右。')}"><line x1="${sx(-2.2)}" y1="${y}" x2="${sx(2.25)}" y2="${y}" stroke="${GRAY}" stroke-width="1.2" stroke-dasharray="5 5" opacity=".65"/>${txt(sx(2.28),y+4,'轴线 x','tiny','start','环形电流的轴线。')}${depthWireSvg(pts,CUR,6.5,3,12)}${txt(x-rx-14,y+ry*.58,'虚线远侧','tiny','end','圆环远离观察者的一半。')}${txt(x+rx+14,y+ry*.58,'实线近侧','tiny','start','圆环靠近观察者的一半。')}${endViewInset(596,82,27,dir,'端面辅助图：从右端看，正向电流为逆时针。')}${txt(x,y+ry+25,'环形电流（斜投影）','ts','middle','一匝圆形导线；不是纸面内的椭圆电流。')}</g>`;
 }
 function drawSolenoidSource(){
  const x=sx(0),y=sy(0),half=2.05,w=2*half*SC,ry=.667*SC,depth=15,turns=7;
  const pts=projHelixPts(x,y,w-2*depth,ry,depth,turns,dir,turns*34);
  let out=`<g data-tip="${escAttr('连续螺旋线的斜投影：实线为近侧，虚线为远侧。正向电流从右端看为逆时针，右端相当于 N 极。')}"><rect x="${x-w/2}" y="${y-ry}" width="${w}" height="${2*ry}" rx="${ry}" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".74"/>`;
  out+=depthWireSvg(pts,CUR,4.2,5,9);
  out+=`${txt(x-w/2+8,y+ry+18,'虚线远侧','tiny','start','螺线管远离观察者的部分。')}${txt(x+w/2-8,y+ry+18,'实线近侧','tiny','end','螺线管靠近观察者的部分。')}${endViewInset(596,82,27,dir,'端面辅助图：从右端看，正向电流为逆时针。')}${txt(x,y+ry+39,dir>0?'右端为 N 极':'左端为 N 极','ts','middle','由右手螺旋定则判断。')}${txt(x,y-ry-18,'连续螺旋线（不是互不相连的圆环）','tiny','middle','相邻匝沿轴线连续连接。')}</g>`;
  return out;
 }
 function drawTitle(){
  const names={bar:'条形磁体：外部 N→S，内部 S→N',wire:'通电直导线：磁感线是一圈圈同心圆',loop:'环形电流：轴线上的磁场由右手拇指判断',solenoid:'通电螺线管：外部很像条形磁体'};
  return txt(340,22,names[mode],'th','middle','磁感线切线表示方向，疏密表示相对强弱。');
 }
 function drawFieldLines(){
  const I=val('mfI');
  if(mode==='bar'){
   return barLines(4).map(p=>polyline(p,LINE,2.2,'磁感线：外部由 N 到 S，内部由 S 回到 N。',[.5],.86)).join('');
  }
  if(mode==='wire'){
   if(I===0)return'';
   const count=2+Math.min(3,Math.floor(I/2.5));
   let s='';
   const radii=[.5,.74,1.07,1.52,2.1];
   for(let k=0;k<count;k++)s+=polyline(wireCircle(radii[k],dir>0),LINE,2.3,'通电直导线的磁感线是与导线垂直平面内的同心圆；半径间隔故意随距离增大，表现近密远疏。',[.12,.4,.68,.92],.86);
   return s;
  }
  if(I===0)return'';
  const count=2+Math.min(3,Math.floor(I/2.5));
  return loopLines(count,dir).map(p=>polyline(p,LINE,2.1,'电流磁场的磁感线同样是闭合曲线。',[.5],.82)).join('');
 }
 function drawAnnotations(){
  const I=val('mfI');
  if(mode==='bar')return txt(340,398,'两极附近线更密：磁场较强；外部 N→S，内部 S→N','ts','middle','跟踪一条线，可以看到它闭合。');
  if(mode==='wire'){
   if(I===0)return txt(340,398,'电流为 0：没有电流磁场，小磁针不再按电流磁场定向','ts','middle','把电流调大后再观察。');
   return txt(340,398,dir>0?'右手拇指指向纸外，四指方向就是环绕方向':'右手拇指指向纸内，四指方向就是环绕方向','ts','middle','改变电流方向，所有点的磁场方向都反转。');
  }
  if(I===0)return txt(340,398,'电流为 0：没有电流磁场，小磁针不再按电流磁场定向','ts','middle','把电流调大后再观察。');
  if(mode==='loop')return txt(340,398,dir>0?'弯曲四指顺电流，拇指向右：轴线磁场向右':'电流反向后，拇指向左：轴线磁场向左','ts','middle','环外回流的磁感线方向与内部相反。');
  return txt(340,398,'内部线密且近似平行：磁场较强；外部绕回，整体像条形磁体','ts','middle','右端是不是 N 极，要用右手螺旋定则判断。');
 }
 function angleName(bx,by){
  if(Math.hypot(bx,by)<1e-8)return'无法判断';
  let deg=Math.atan2(by,bx)*180/Math.PI;
  if(deg<0)deg+=360;
  const names=['右','右上','上','左上','左','左下','下','右下'];
  return names[Math.round(deg/45)%8];
 }
 function update(){
  const I=val('mfI'),x=val('mfX'),y=val('mfY');
  let s=drawGrid()+drawFieldLines();
  s+=drawTitle();
  if(mode==='bar')s+=drawBarSource();
  else if(mode==='wire')s+=drawWireSource(I);
  else if(mode==='loop')s+=drawLoopSource();
  else s+=drawSolenoidSource();
  const f=fieldAt(x,y),px=sx(x),py=sy(y);
  const ang=f.valid?Math.atan2(-f.y,f.x):0;
  s+=arrow(px,py,px+42*(f.valid?f.x/Math.max(1e-9,Math.hypot(f.x,f.y)):0),py+42*(f.valid?-f.y/Math.max(1e-9,Math.hypot(f.x,f.y)):0),GREEN,'B','绿色箭头是当地磁场方向；它与小磁针 N 极同向。',2.8,8,-12);
  s+=compassIcon(px,py,ang,f.valid);
  s+=drawAnnotations();
  scene.innerHTML=s;
  const dirCtl=$('mfDirCtl'),ampCtl=$('mfAmpCtl');
  if(dirCtl)dirCtl.hidden=mode==='bar';
  if(ampCtl)ampCtl.hidden=mode==='bar';
  const bp=document.querySelector('[data-mfdir="1"]'),bn=document.querySelector('[data-mfdir="-1"]');
  if(bp&&bn){bp.textContent=mode==='wire'?'流出纸面':'正向';bn.textContent=mode==='wire'?'流入纸面':'反向'}
  $('mfOI').textContent=I.toFixed(1)+' A';
  $('mfOX').textContent=(x>=0?'+':'')+x.toFixed(1);
  $('mfOY').textContent=(y>=0?'+':'')+y.toFixed(1);
  const names={bar:'条形磁体',wire:'通电直导线',loop:'环形电流',solenoid:'通电螺线管'};
  const rel=normalizedRel(x,y);
  const dirText=f.valid?angleName(f.x,f.y):'无法判断';
  const curText=mode==='bar'?'磁体产生磁场':I===0?'电流为 0':(mode==='wire'?(dir>0?'⊙ 流出纸面':'⊗ 流入纸面'):(dir>0?'右端看逆时针':'右端看顺时针'));
  readout.innerHTML=metric('当前磁源',names[mode])+metric(mode==='bar'?'磁场来源':'电流说明',curText)+metric('小磁针 N 极指向',dirText)+metric('B 相对强弱',f.valid?xf(rel):'无电流磁场');
 }
 function setPointFromEvent(e){
  const r=svg.getBoundingClientRect();
  const xpx=(e.clientX-r.left)/r.width*680,ypx=(e.clientY-r.top)/r.height*430;
  $('mfX').value=Math.round(invX(xpx)*10)/10;
  $('mfY').value=Math.round(invY(ypx)*10)/10;
  update();
 }
 document.querySelectorAll('[data-mfmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mfmode;document.querySelectorAll('[data-mfmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-mfdir]').forEach(b=>b.onclick=()=>{dir=+b.dataset.mfdir;document.querySelectorAll('[data-mfdir]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 svg.addEventListener('pointerdown',e=>{dragging=true;svg.setPointerCapture(e.pointerId);setPointFromEvent(e)});
 svg.addEventListener('pointermove',e=>{if(dragging)setPointFromEvent(e)});
 svg.addEventListener('pointerup',()=>dragging=false);
 svg.addEventListener('pointercancel',()=>dragging=false);
 update();
}

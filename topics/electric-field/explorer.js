/* 电场实验台：单电荷探测、双电荷叠加、电场线与轨迹。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 let mode='probe',lineCfg='dipole',dragging=false;
 const K=8.99e9,CX=340,CY=215,SC=60;
 const POS='#dc2626',NEG='#2563eb',FIELD='#0891b2',FORCE='#ea580c',SUM='#059669',PURPLE='#7c3aed',GRAY='#64748b';
 const val=id=>+($(id)?.value||0);
 const sx=x=>CX+x*SC,sy=y=>CY-y*SC;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const invX=x=>clampN((x-CX)/SC,-4,4),invY=y=>clampN((CY-y)/SC,-3,3);
 const signum=(v,d=1)=>v>0?'+'+v.toFixed(d):v<0?v.toFixed(d):'0';
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 function sci(v,unit){
  if(!Number.isFinite(v))return'无定义';
  if(v===0)return'0 '+unit;
  const a=Math.abs(v);
  if(a>=.01&&a<10000)return xf(v)+' '+unit;
  const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
  return m.toFixed(2)+'×10'+sup(e)+' '+unit;
 }
 const txt=xText;
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circle=(x,y,r,fill,tip='',op=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1.1"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const head=(x,y,ang,color,size=7)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3.2,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return circle(x1,y1,3,color,tip);
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${dash?'':head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function chargeIcon(x,y,r,q,label,tip=''){
  const fill=q<0?NEG:q>0?POS:GRAY,sign=q<0?'−':q>0?'+':'';
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.1"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="white">${sign}</text></g>${label?txt(x,y+r+15,label,'ts','middle',tip):''}`;
 }
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function fieldAt(x,y,charges){
  let ex=0,ey=0,tooClose=false;
  for(const c of charges){
   if(!c.q)continue;
   const dx=x-c.x,dy=y-c.y,r2=dx*dx+dy*dy,r=Math.sqrt(r2);
   if(r<.12)tooClose=true;
   const fac=K*c.q*1e-6/(Math.max(r2,.006)*Math.sqrt(Math.max(r2,.006)));
   ex+=fac*dx;ey+=fac*dy;
  }
  return{ex,ey,mag:Math.hypot(ex,ey),tooClose};
 }
 function drawGrid(){
  let s='';
  for(let x=-4;x<=4;x++)s+=line(sx(x),sy(-3),sx(x),sy(3),GRAY,.55,false,'坐标网格，相邻线相距 1 m。');
  for(let y=-3;y<=3;y++)s+=line(sx(-4),sy(y),sx(4),sy(y),GRAY,.55,false,'坐标网格，相邻线相距 1 m。');
  s+=line(sx(-4),sy(0),sx(4),sy(0),GRAY,1.1,false,'x 轴。')+line(sx(0),sy(-3),sx(0),sy(3),GRAY,1.1,false,'y 轴。');
  return`<g opacity=".23">${s}</g>`;
 }
 function gridArrows(charges,color=FIELD,op=.28){
  const pts=[];
  for(let x=-3.5;x<=3.5;x+=1)for(let y=-2.5;y<=2.5;y+=1){
   const f=fieldAt(x,y,charges);
   if(f.mag>0&&!f.tooClose)pts.push({x,y,f});
  }
  const mx=Math.max(...pts.map(p=>p.f.mag),1);
  let s='';
  for(const p of pts){
   const l=4+15*p.f.mag/mx,a=Math.atan2(p.f.ey,p.f.ex),cx=sx(p.x),cy=sy(p.y);
   const x1=cx-l*Math.cos(a)/2,y1=cy+l*Math.sin(a)/2,x2=cx+l*Math.cos(a)/2,y2=cy-l*Math.sin(a)/2;
   s+=`<g opacity="${op}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>${head(x2,y2,a,color,4.5)}</g>`;
  }
  return s;
 }
 function vectorEnd(px,py,vx,vy,ref,maxLen){
  const m=Math.hypot(vx,vy);
  if(!Number.isFinite(m)||m<=0||ref<=0)return[px,py,0];
  const len=Math.min(maxLen,maxLen*m/ref);
  return[px+len*vx/m,py-len*vy/m,len];
 }
 function drawProbe(){
  const Q=val('efQ'),q=val('efq'),x=val('efX'),y=val('efY');
  const src={x:-2.2,y:0,q:Q},f=fieldAt(x,y,[src]),fx=f.ex*q*1e-9,fy=f.ey*q*1e-9,fm=Math.hypot(fx,fy);
  const X=sx(x),Y=sy(y),QX=sx(src.x),QY=sy(src.y);
  let s=drawGrid()+gridArrows([src]);
  s+=txt(340,22,'单点电荷的电场：移动紫色试探电荷','th','middle','青色小箭头显示各点场强方向与相对强弱。');
  s+=chargeIcon(QX,QY,25,Q,'场源 Q','场源电荷激发电场。');
  s+=line(QX,QY,X,Y,GRAY,1.8,true,'试探点到场源电荷的距离 r。');
  s+=circle(X,Y,13,PURPLE,'紫色点是可以拖动的试探电荷。')+txt(X,Y,'q','tm','middle','试探电荷 q。');
  const refE=K*Math.max(.5,Math.abs(Q))*1e-6/(3*3);
  if(f.mag>0&&!f.tooClose){
   const[ex2,ey2]=vectorEnd(X,Y,f.ex,f.ey,refE,78);
   const dl=Math.hypot(ex2-X,ey2-Y)||1,dux=(ex2-X)/dl,duy=(ey2-Y)/dl,px=-duy*5,py=dux*5;
   s+=arrow(X+px,Y+py,ex2+px,ey2+py,FIELD,'E','场强方向：正电荷受力方向。',3.8,8,-12);
  }
  if(fm>0&&!f.tooClose){
   const refF=refE*10e-9,[fx2,fy2]=vectorEnd(X,Y,fx,fy,refF,66);
   const dl=Math.hypot(fx2-X,fy2-Y)||1,dux=(fx2-X)/dl,duy=(fy2-Y)/dl,px=duy*5,py=-dux*5;
   s+=arrow(X+px,Y+py,fx2+px,fy2+py,FORCE,'F','静电力 F=qE；负电荷受力与 E 反向。',3.2,8,13);
  }
  if(f.tooClose)s+=txt(340,395,'试探点太靠近场源电荷：点电荷模型在 r=0 处无定义','th','middle','请把紫色点移开一些。');
  else s+=txt(340,395,'同一画面内箭头长度按同一比例绘制；场强属于电场，不依赖是否放入 q','ts','middle','F 随 q 改变，E 不随 q 改变。为避免重叠，E 和 F 箭头沿相同方向平行错开，并不是两个不同方向。');
  scene.innerHTML=s;
  $('efOQ').textContent=signum(Q,1)+' μC';$('efOq').textContent=signum(q,0)+' nC';$('efOX').textContent=signum(x,1)+' m';$('efOY').textContent=signum(y,1)+' m';
  const r=Math.hypot(x-src.x,y-src.y);
  readout.innerHTML=metric('距离 r',fmt(r,'m'))+metric('场强 E',sci(f.tooClose?NaN:f.mag,'N/C'))+metric('受力 F',sci(f.tooClose?NaN:fm,'N'))+metric('方向关系',q===0?'q=0，不受力':q>0?'F 与 E 同向':'F 与 E 反向');
 }
 function drawSuperpose(){
  const q1=val('efQ1'),q2=val('efQ2'),x=val('efSX'),y=val('efSY');
  const c1={x:-1.7,y:0,q:q1},c2={x:1.7,y:0,q:q2};
  const f1=fieldAt(x,y,[c1]),f2=fieldAt(x,y,[c2]);
  const ex=f1.ex+f2.ex,ey=f1.ey+f2.ey,em=Math.hypot(ex,ey),too=f1.tooClose||f2.tooClose;
  const X=sx(x),Y=sy(y);
  let s=drawGrid()+gridArrows([c1,c2]);
  s+=txt(340,22,'双点电荷叠加：绿色 = 红色 E₁ 与蓝色 E₂ 的矢量和','th','middle','移动紫色试探点，比较分场强与合场强。');
  s+=chargeIcon(sx(c1.x),sy(c1.y),25,q1,'Q1','左侧场源电荷。')+chargeIcon(sx(c2.x),sy(c2.y),25,q2,'Q2','右侧场源电荷。');
  s+=circle(X,Y,12,PURPLE,'紫色点是可拖动的试探点。')+txt(X,Y+32,'P','tm','middle','考察点 P。');
  if(!too){
   const ref=Math.max(f1.mag,f2.mag,em,1),tips={};
   const drawVec=(vx,vy,color,label,tip,width)=>{
    const[x2,y2]=vectorEnd(X,Y,vx,vy,ref,78);tips[label]=[x2,y2];return arrow(X,Y,x2,y2,color,label,tip,width,8,-10);
   };
   if(f1.mag>0)s+=drawVec(f1.ex,f1.ey,POS,'E1','Q1 单独在 P 点产生的场强。',3.1);
   if(f2.mag>0)s+=drawVec(f2.ex,f2.ey,NEG,'E2','Q2 单独在 P 点产生的场强。',3.1);
   if(f1.mag>0&&f2.mag>0&&tips.E1&&tips.E2){
    const[ax,ay]=tips.E1,[bx,by]=tips.E2;
    const gx=X+(ax-X)+(bx-X),gy=Y+(ay-Y)+(by-Y);
    s+=line(ax,ay,gx,gy,GRAY,1.5,true,'矢量合成辅助线。')+line(bx,by,gx,gy,GRAY,1.5,true,'矢量合成辅助线。');
   }
   if(em>0){const[x2,y2]=vectorEnd(X,Y,ex,ey,ref,78);s+=arrow(X,Y,x2,y2,SUM,'E','合场强：两个分场强的矢量和。',4.2,8,15)}
  }
  if(too)s+=txt(340,395,'试探点太靠近某个场源电荷：点电荷模型在该处无定义','th','middle','请把紫色点移开一些。');
  else s+=txt(340,395,'红、蓝、绿箭头共用同一比例；先分别求，再按矢量相加','ts','middle','合场强为零时，不代表两个分场强不存在。');
  scene.innerHTML=s;
  $('efOQ1').textContent=signum(q1,1)+' μC';$('efOQ2').textContent=signum(q2,1)+' μC';$('efOSX').textContent=signum(x,1)+' m';$('efOSY').textContent=signum(y,1)+' m';
  const angle=em>0?xf(Math.atan2(ey,ex)*180/Math.PI)+'°':'—';
  readout.innerHTML=metric('E1 大小',sci(too?NaN:f1.mag,'N/C'))+metric('E2 大小',sci(too?NaN:f2.mag,'N/C'))+metric('合场强 E',sci(too?NaN:em,'N/C'))+metric('E 的方向',angle);
 }
 function unitField(x,y,cfg){
  if(cfg==='uniform')return{x:1,y:0,mag:1};
  const cs=cfg==='dipole'?[{x:-1.7,y:0,q:1},{x:1.7,y:0,q:-1}]:cfg==='same'?[{x:-1.7,y:0,q:1},{x:1.7,y:0,q:1}]:[{x:0,y:0,q:-1}];
  let ex=0,ey=0;
  for(const c of cs){const dx=x-c.x,dy=y-c.y,r2=dx*dx+dy*dy,r=Math.sqrt(Math.max(r2,.0001));ex+=c.q*dx/(r2*r);ey+=c.q*dy/(r2*r)}
  return{x:ex,y:ey,mag:Math.hypot(ex,ey)};
 }
 function traceUnit(x,y,cfg,dir=1){
  const pts=[[sx(x),sy(y)]],world=[[x,y]],h=.035;
  for(let i=0;i<180;i++){
   const f=unitField(x,y,cfg);
   if(f.mag<1e-6)break;
   x+=dir*h*f.x/f.mag;y+=dir*h*f.y/f.mag;
   pts.push([sx(x),sy(y)]);world.push([x,y]);
   if(x<-4.15||x>4.15||y<-3.15||y>3.15)break;
   const charges=cfg==='dipole'?[{x:-1.7,y:0},{x:1.7,y:0}]:cfg==='same'?[{x:-1.7,y:0},{x:1.7,y:0}]:[{x:0,y:0}];
   if(charges.some(c=>Math.hypot(x-c.x,y-c.y)<.13))break;
  }
  return{pts,world};
 }
 function polyline(pts,color,width=2.2,dash=false,tip='',arrowHead=true,op=1){
  if(pts.length<2)return'';
  let s=`<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
  if(arrowHead){
   const k=Math.max(0,Math.min(pts.length-2,Math.floor((pts.length-1)*.55))),a=pts[k],b=pts[k+1];
   const x=a[0]+(b[0]-a[0])*.55,y=a[1]+(b[1]-a[1])*.55;
   s+=`<g opacity="${op}">${head(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),color,6)}</g>`;
  }
  return s;
 }
 function fieldLines(cfg){
  if(cfg==='uniform'){
   return Array.from({length:8},(_,i)=>{const y=-2.45+i*.7;return[[sx(-3.9),sy(y)],[sx(3.9),sy(y)]]});
  }
  const lines=[];
  if(cfg==='negative'){
   for(let i=0;i<16;i++){const a=i*Math.PI*2/16,x=3.55*Math.cos(a),y=2.8*Math.sin(a);lines.push(traceUnit(x,y,cfg,1).pts)}
  }else{
   const centers=cfg==='dipole'?[[-1.7,0]]:[[-1.7,0],[1.7,0]];
   for(const[cx0,cy0]of centers)for(let i=0;i<16;i++){
    const a=i*Math.PI*2/16,x=cx0+.22*Math.cos(a),y=cy0+.22*Math.sin(a);
    lines.push(traceUnit(x,y,cfg,1).pts);
   }
  }
  return lines;
 }
 function simulateDipole(){
  let x=0,y=1.5,vx=0,vy=0;const dt=.005,out=[{x,y,vx,vy,t:0}];
  for(let i=1;i<=500;i++){
   const f=unitField(x,y,'dipole');
   vx+=f.x*1.5*dt;vy+=f.y*1.5*dt;x+=vx*dt;y+=vy*dt;
   out.push({x,y,vx,vy,t:i*dt});
   if(x<-4.1||x>4.1||y<-3.1||y>3.1||Math.hypot(x-1.7,y)<.14)break;
  }
  return out;
 }
 function drawLinesMode(){
  const prog=val('efRelease')/100;
  let s=drawGrid();
  const names={dipole:'等量异种点电荷',same:'等量同种正点电荷',negative:'负点电荷',uniform:'匀强电场'};
  const lines=fieldLines(lineCfg);
  for(const p of lines)s+=polyline(p,FIELD,2,false,'电场线：假想曲线，切线方向表示场强方向。',true,.82);
  if(lineCfg==='dipole'){
   s+=chargeIcon(sx(-1.7),sy(0),23,1,'+Q','正点电荷。')+chargeIcon(sx(1.7),sy(0),23,-1,'−Q','负点电荷。');
  }else if(lineCfg==='same'){
   s+=chargeIcon(sx(-1.7),sy(0),23,1,'+Q','正点电荷。')+chargeIcon(sx(1.7),sy(0),23,1,'+Q','正点电荷。');
  }else if(lineCfg==='negative'){
   s+=chargeIcon(sx(0),sy(0),25,-1,'−Q','负点电荷：电场线指向它。');
  }else{
   s+=`<rect x="${sx(-4.15)}" y="${sy(3)}" width="18" height="${6*SC}" rx="5" fill="${POS}"/>`;
   s+=`<rect x="${sx(4.02)}" y="${sy(3)}" width="18" height="${6*SC}" rx="5" fill="${NEG}"/>`;
   s+=txt(sx(-4.05),sy(0),'+','th','middle','正极板。')+txt(sx(4.11),sy(0),'−','th','middle','负极板。');
  }
  s+=txt(340,22,names[lineCfg]+'的电场线分布','th','middle','切线定方向，疏密表强弱。');
  if(lineCfg==='dipole'){
   const sim=simulateDipole(),idx=Math.max(0,Math.min(sim.length-1,Math.round(prog*(sim.length-1))));
   const upto=sim.slice(0,idx+1).map(p=>[sx(p.x),sy(p.y)]);
   const start=sim[0],fl=traceUnit(start.x,start.y,'dipole',1).pts;
   s+=polyline(fl,FIELD,3,false,'通过释放点的电场线。',true,1);
   if(idx>0)s+=polyline(upto,FORCE,3.2,true,'橙色虚线：从静止释放的正试探粒子的理想化轨迹。',false,1);
   const cur=sim[idx],px=sx(cur.x),py=sy(cur.y);
   s+=circle(px,py,10,PURPLE,'从静止释放的正试探粒子。')+txt(px+24,py-8,'粒子','ts','middle','只受静电力。');
   if(idx>0){
    const vm=Math.hypot(cur.vx,cur.vy),fm=unitField(cur.x,cur.y,'dipole');
    if(vm>0){const vl=44;s+=arrow(px,py,px+vl*cur.vx/vm,py-vl*cur.vy/vm,PURPLE,'v','速度方向沿轨迹切线，体现惯性。',3,8,-10)}
    if(fm.mag>0){const al=38;s+=arrow(px,py,px+al*fm.x/fm.mag,py-al*fm.y/fm.mag,FIELD,'a∥E','加速度方向沿当地场强方向。',3,8,14)}
   }
   s+=txt(340,393,'青色是电场线，橙色虚线是运动轨迹：速度方向不自动等于场强方向','th','middle','电场线给的是 E（也就是加速度）方向；轨迹还受已有速度影响。');
  }else{
   const bottomNote=lineCfg==='uniform'?'匀强电场：电场线平行且等间隔，各点 E 相同':lineCfg==='same'?'同种正电荷：电场线从正电荷出发伸向无限远，中线附近场强很弱':'负点电荷：电场线从无限远指向负电荷';
   s+=txt(340,393,bottomNote,'ts','middle','“释放进度”演示只在异种电荷分布中启用。');
  }
  scene.innerHTML=s;
  $('efORelease').textContent=Math.round(prog*100)+'%';
  const dense=lineCfg==='uniform'?'处处相同':'线密处强，线疏处弱';
  readout.innerHTML=metric('当前分布',names[lineCfg])+metric('疏密含义',dense)+metric('轨迹结论','电场线不一定是轨迹')+metric('释放进度',Math.round(prog*100)+'%');
 }
 function update(){
  $('ef-probe').hidden=mode!=='probe';$('ef-superpose').hidden=mode!=='superpose';$('ef-lines').hidden=mode!=='lines';
  if(mode==='probe')drawProbe();else if(mode==='superpose')drawSuperpose();else drawLinesMode();
 }
 function setPointFromEvent(e){
  const r=svg.getBoundingClientRect();
  const xpx=(e.clientX-r.left)/r.width*680,ypx=(e.clientY-r.top)/r.height*430;
  const x=Math.round(invX(xpx)*10)/10,y=Math.round(invY(ypx)*10)/10;
  if(mode==='probe'){$('efX').value=x;$('efY').value=y}else if(mode==='superpose'){$('efSX').value=x;$('efSY').value=y}else return;
  update();
 }
 document.querySelectorAll('[data-efmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.efmode;document.querySelectorAll('[data-efmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('[data-linecfg]').forEach(b=>b.onclick=()=>{lineCfg=b.dataset.linecfg;document.querySelectorAll('[data-linecfg]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 svg.addEventListener('pointerdown',e=>{if(mode==='lines')return;dragging=true;svg.setPointerCapture(e.pointerId);setPointFromEvent(e)});
 svg.addEventListener('pointermove',e=>{if(dragging)setPointFromEvent(e)});
 svg.addEventListener('pointerup',()=>dragging=false);
 svg.addEventListener('pointercancel',()=>dragging=false);
 update();
}

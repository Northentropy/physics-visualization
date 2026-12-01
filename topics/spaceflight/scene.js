/* 宇宙航行 · 分步导览。状态随时间逐帧重建；轨迹用归一化引力模型数值积分（μ=1、地球半径=1、环绕速度=1），结果缓存复用。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
/* 彩色直箭头：绿色表示速度，红色表示地球引力。箭头起点必须精确放在运动点上。 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-(it.sub?it.h/4-2:0)+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
/* 地球：蓝色圆面加浅色陆块示意。 */
registerType('earth',(it,T,o,tp)=>{
 const x=it.x,y=it.y,r=it.r;
 let land='';
 const blobs=[[-.35,-.28,.34,.2],[.28,.1,.3,.24],[-.05,.42,.26,.16],[.42,-.42,.18,.13]];
 if(!it.plain)blobs.forEach((b,i)=>{if(r>24||i<2)land+=`<ellipse cx="${x+b[0]*r}" cy="${y+b[1]*r}" rx="${b[2]*r}" ry="${b[3]*r}" fill="#7cc48a" opacity=".85"/>`});
 return `<g${o}${tp}>${r>=120&&!it.plain?`<circle cx="${x}" cy="${y}" r="${r*1.35}" fill="#3b82f6" opacity=".08"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="#2f6fb4"/>${land}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1d4e89" stroke-width="1.6"/>${it.label?T(it.lx??x,it.ly??y+r+16,it.label,'ts'):''}</g>`},{centered:true});
/* 高山：立在地面上的三角形，山顶是抛出点。 */
registerType('mtn',(it,T,o,tp)=>`<g${o}${tp}><path d="M${it.x-it.w/2} ${it.yb} L${it.x} ${it.yt} L${it.x+it.w/2} ${it.yb} Z" fill="#8a94a6"/><path d="M${it.x-it.w*.14} ${it.yt+(it.yb-it.yt)*.3} L${it.x} ${it.yt} L${it.x+it.w*.14} ${it.yt+(it.yb-it.yt)*.3} Z" fill="#e8ecf3"/></g>`);
/* 小卫星/飞船：矩形机身加两片太阳能板。 */
registerType('sat',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-14}" y="${it.y-2.5}" width="10" height="5" fill="#94a3b8" rx="1"/><rect x="${it.x+4}" y="${it.y-2.5}" width="10" height="5" fill="#94a3b8" rx="1"/><rect x="${it.x-4}" y="${it.y-4.5}" width="8" height="9" rx="2" fill="${it.fill||'#d97706'}"/></g>`,{centered:true});
/* 年份里程碑卡。 */
registerType('milestone',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="11" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/2+19,it.year,'th')}${T(it.x,it.y+8,it.s,'tm')}${it.sub?T(it.x,it.y+it.h/2-14,it.sub,'ts'):''}</g>`);
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const wipe=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const circlePts=(cx,cy,r,a0=0,a1=Math.PI*2,n=64)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return a};
/* ---- 归一化引力轨道积分：地球半径 R=1、μ=GM=1，因此地表环绕速度严格=1（即 7.9 km/s）、
   地表逃逸速度严格=√2（即 11.2/7.9）。发射点在 r0=1.01R（约64 km，地表附近的理想化高山），
   从地球正上方 (0,-r0) 水平向右抛出。速度 vn 以 7.9 km/s 为 1。 ---- */
const orbR0=1.01;
const orbitCache={};
function simOrbit(vn){
 const key=vn.toFixed(4);
 if(orbitCache[key])return orbitCache[key];
 const dt=.0028,MU=1;
 const E0=vn*vn/2-MU/orbR0;/* 机械能（归一化）：E<0 束缚，E≥0 逃逸 */
 let x=0,y=-orbR0,vx=vn,vy=0,t=0,ang=0,prevA=Math.atan2(y,x);
 const pts=[[x,y]];
 let fate='orbit';
 const acc=(px,py)=>{const r2=px*px+py*py,ir3=MU/(r2*Math.sqrt(r2));return[-px*ir3,-py*ir3]};
 for(let n=0;n<420000;n++){
  const[a1x,a1y]=acc(x,y);
  const k2x=x+vx*dt/2,k2y=y+vy*dt/2;
  const k2vx=vx+a1x*dt/2,k2vy=vy+a1y*dt/2;
  const[a2x,a2y]=acc(k2x,k2y);
  const k3x=x+k2vx*dt/2,k3y=y+k2vy*dt/2;
  const k3vx=vx+a2x*dt/2,k3vy=vy+a2y*dt/2;
  const[a3x,a3y]=acc(k3x,k3y);
  const k4x=x+k3vx*dt,k4y=y+k3vy*dt;
  const k4vx=vx+a3x*dt,k4vy=vy+a3y*dt;
  const[a4x,a4y]=acc(k4x,k4y);
  x+=dt/6*(vx+2*k2vx+2*k3vx+k4vx);y+=dt/6*(vy+2*k2vy+2*k3vy+k4vy);
  vx+=dt/6*(a1x+2*a2x+2*a3x+a4x);vy+=dt/6*(a1y+2*a2y+2*a3y+a4y);
  t+=dt;
  const a=Math.atan2(y,x);let da=a-prevA;
  if(da>Math.PI)da-=Math.PI*2;if(da<-Math.PI)da+=Math.PI*2;
  ang+=da;prevA=a;
  pts.push([x,y]);
  const r=Math.hypot(x,y);
  if(r<1&&t>.02){fate='crashed';break}
  if(E0>=0&&r>7){fate='escape';break}/* r>7 只是真逃逸轨道的积分截断；束缚轨道（E<0）即使远地点很大也不误判 */
  if(Math.abs(ang)>=Math.PI*2){fate='orbit';break}
 }
 /* 降采样到约 700 个点，避免 SVG 过重 */
 const stride=Math.max(1,Math.floor(pts.length/700));
 const ds=[];for(let i=0;i<pts.length;i+=stride)ds.push(pts[i]);
 ds.push(pts[pts.length-1]);
 const res={pts:ds,rawDt:dt*stride,fate,tEnd:t};
 orbitCache[key]=res;
 return res;
}
/* 归一化坐标 → 画面坐标。cx,cy 为地心，scale 为每地球半径的像素数。 */
const npx=(cx,cy,scale,p)=>[cx+p[0]*scale,cy+p[1]*scale];
const pathPx=(cx,cy,scale,pts,frac=1)=>{
 const n=Math.max(2,Math.ceil(pts.length*clamp(frac)));
 return pts.slice(0,n).map(p=>npx(cx,cy,scale,p));
};

/* ============ 第 1 章 · 牛顿的设想 ============ */
chapter('1 · 牛顿的设想');

step(12,'1687年，牛顿在《自然哲学的数学原理》中设想：把物体从高山上水平抛出，速度越大，落地点就越远。先看看速度比较小时会怎样。（画面放大显示山顶附近，蓝色弧线是弯曲的地面。）',(S,u)=>{
 wipe(S,u);
 /* 放大视角：1 单位（地球半径）= 700px，地心在画面外下方，地表弧形跨画面 */
 const cx=340,cy=980,scale=700;
 const topY=cy-scale,mx=cx,mt=cy-orbR0*scale;/* 山顶即抛出点（约64 km高，按真实比例） */
 add(S,seg(u,0,.2),'e1',{type:'earth',x:cx,y:cy,r:scale,plain:true,tip:'蓝色区域是地球。这里放大显示山顶附近：能看到地面向前方弯曲。山顶约64 km高（理想化高山），按真实比例只是小突起。'});
 add(S,seg(u,.02,.18),'sky1',text(340,66,'蓝色弧线是弯曲的地面（放大山顶附近）','tm','牛顿设想中的“高山”只是让物体离开地面的理想化装置；即使几千米高的山也不到地球半径的千分之一。'));
 add(S,seg(u,.06,.24),'m1',{type:'mtn',x:mx,yb:topY+2,yt:mt,w:22,tip:'高山顶上是水平抛出点。山顶约64 km（1%地球半径），按真实比例只是小突起。'});
 add(S,seg(u,.1,.28),'m1t',text(mx+40,mt-14,'山顶抛出点','ts','物体从这里水平抛出。'));
 const sim=simOrbit(.7),frac=seg(u,.18,.86);
 const pts=pathPx(cx,cy,scale,sim.pts,frac);
 if(pts.length>1)add(S,seg(u,.15,.3),'tr1',{type:'lines',lines:[pts],color:AMBER,width:3,x:0,y:0,w:680,h:540,tip:'橙色曲线是抛出物体的轨迹，按真实引力模型计算。'});
 const lp=pts[pts.length-1];
 add(S,seg(u,.15,.3),'p1',{type:'solid',x:lp[0],y:lp[1],r:8,fill:AMBER,tip:'从高山上水平抛出的物体。'});
 if(frac>.15)add(S,seg(u,.3,.5),'v1',carrow(mx+4,mt,mx+56,mt,GREEN,'v','绿色箭头表示水平抛出的速度，从物体所在位置出发。',14,-12));
 if(frac>=.995){
  const ip=pts[pts.length-1];
  add(S,seg(u,.86,1),'hit1',{type:'solid',x:ip[0],y:ip[1],r:6,fill:RED,tip:'速度不够大，物体落回地面。'});
  add(S,seg(u,.86,1),'hit1t',text(ip[0]+34,ip[1]-24,'落地点','tm','轨迹与地表相交。'));
 }
 add(S,seg(u,.8,1),'t1',text(340,112,'速度不大时，物体很快落回地面','th','轨迹是圆锥曲线的一段，近地面处近似抛物线——这就是平时抛东西的常见结果。'))});

step(13,'把抛出速度一次比一次加大：落地点也一次比一次远。注意看：地面本身在向前方弯曲下去——速度越大，地面“弯下去”的趋势就越明显。',(S,u)=>{
 wipe(S,u);
 /* 与上一步同一放大视角 */
 const cx=340,cy=980,scale=700;
 const topY=cy-scale,mx=cx,mt=cy-orbR0*scale;
 add(S,seg(u,0,.2),'e2',{type:'earth',x:cx,y:cy,r:scale,plain:true,tip:'地球。地面沿各个方向弯曲。'});
 add(S,seg(u,.02,.18),'sky2',text(340,60,'同一抛出点，逐次加大速度','tm','三条轨迹都按真实引力模型计算。'));
 add(S,seg(u,.04,.2),'m2',{type:'mtn',x:mx,yb:topY+2,yt:mt,w:22,tip:'同一个抛出点。'});
 const specs=[[.8,'v₁',AMBER],[.9,'v₂',PURPLE],[.95,'v₃',CYAN]];
 specs.forEach((sp,i)=>{
  const sim=simOrbit(sp[0]),frac=seg(u,.12+i*.22,.4+i*.22);
  const pts=pathPx(cx,cy,scale,sim.pts,frac);
  if(pts.length>1)add(S,1,'tr2'+i,{type:'lines',lines:[pts],color:sp[2],width:3,x:0,y:0,w:680,h:540,tip:`抛出速度 ${sp[1]} 的轨迹，按真实引力模型计算：速度越大落得越远。`});
  if(frac>=.995){
   const ip=pts[pts.length-1];
   add(S,seg(u,.4+i*.2,.55+i*.2),'lb2'+i,{type:'solid',x:ip[0],y:ip[1],r:5.5,fill:sp[2],tip:`速度 ${sp[1]} 的落地点。v₁ < v₂ < v₃。`});
   add(S,seg(u,.42+i*.2,.57+i*.2),'lb2t'+i,text(ip[0]+(i===2?-30:16),ip[1]-20,sp[1],'tm',`速度 ${sp[1]} 的落地点。`));
  }
  const lp=pts[pts.length-1];
  if(frac<1&&frac>0)add(S,1,'mv2'+i,{type:'solid',x:lp[0],y:lp[1],r:7,fill:sp[2],tip:'正在飞行的物体。'});
 });
 add(S,seg(u,.78,1),'t2',text(340,112,'v₁ < v₂ < v₃ ：速度越大，落地点越远','th','那速度再大一些，大到一定程度会怎样？'))});

step(13,'（镜头拉远，看整个地球。）牛顿的关键想象：如果抛出速度足够大，物体下落时地面也以同样的趋势“弯下去”，它就再也落不回地面，而是绕着地球转圈——成为一颗人造地球卫星。',(S,u)=>{
 wipe(S,u);
 const cx=292,cy=300,R=132,scale=R;
 const topY=cy-R,mx=cx,mt=cy-orbR0*R;
 add(S,seg(u,0,.2),'e3',{type:'earth',x:cx,y:cy,r:R,label:'地球',ly:cy+R+42,tip:'地球。'});
 add(S,seg(u,.04,.2),'m3',{type:'mtn',x:mx,yb:topY+2,yt:mt,w:20,tip:'抛出点。山顶按真实比例只是小突起。'});
 const sim=simOrbit(1),frac=seg(u,.12,.92);
 const pts=pathPx(cx,cy,scale,sim.pts,frac);
 if(pts.length>1)add(S,1,'tr3',{type:'lines',lines:[pts],color:GREEN,width:3,x:cx-scale,y:cy-scale,w:2*scale,h:2*scale,tip:'绿色轨迹：速度恰好合适时，物体绕地球做圆周运动，不再落回地面（示意）。'});
 const lp=pts[pts.length-1];
 add(S,seg(u,.1,.24),'p3',{type:'sat',x:lp[0],y:lp[1],fill:AMBER,tip:'绕地球飞行的物体——人造地球卫星。'});
 /* 在轨道右端点画引力与速度箭头 */
 if(frac>.45){
  const idx=Math.floor(pts.length*.62),pp=pts[Math.min(idx,pts.length-1)];
  const dx=pp[0]-cx,dy=pp[1]-cy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  add(S,seg(u,.5,.72),'g3',carrow(pp[0],pp[1],pp[0]-ux*56,pp[1]-uy*56,RED,'引力','红色箭头表示地球对物体的引力，指向地心；它正是使物体绕地球转圈的向心力。',12,12));
  add(S,seg(u,.58,.8),'vv3',carrow(pp[0],pp[1],pp[0]-uy*56,pp[1]+ux*56,GREEN,'v','绿色箭头表示速度，沿圆周的切线方向。',6,14));
 }
 add(S,seg(u,.66,.9),'c3',{type:'formulaCard',x:565,y:140,w:210,h:72,s:'不落回地面，绕地球转圈',sub:'引力提供物体做圆周运动的向心力',tip:'物体只受指向地心的引力作用（忽略太阳等影响），绕地球的运动可视作匀速圆周运动。'});
 add(S,seg(u,.88,1),'t3',text(340,508,'这个速度究竟有多大？——用万有引力定律来算','tm','牛顿只给出了设想，数值要由我们算出。'))});

/* ============ 第 2 章 · 宇宙速度 ============ */
chapter('2 · 宇宙速度');

step(13,'从运动和受力分析入手：物体只受指向地心的引力，绕地球做匀速圆周运动时，万有引力正好提供所需的向心力，由此可以解出绕行速度。',(S,u)=>{
 wipe(S,u);
 const cx=225,cy=292,R=92;
 add(S,seg(u,0,.2),'e4',{type:'earth',x:cx,y:cy,r:R,label:'地球 m地',ly:cy+R+24,tip:'地球，质量记作 m地。'});
 const orbR=R+52;
 add(S,seg(u,.08,.26),'orb4',{type:'lines',lines:[circlePts(cx,cy,orbR)],color:GRAYC,width:2.2,dash:true,x:cx-orbR,y:cy-orbR,w:2*orbR,h:2*orbR,tip:'物体绕地球做匀速圆周运动，轨道半径为 r（到地心的距离）。'});
 const aa=-.6+seg(u,.2,.9)*Math.PI*1.1;
 const sx=cx+orbR*Math.cos(aa),sy=cy+orbR*Math.sin(aa);
 add(S,seg(u,.14,.3),'sat4',{type:'solid',x:sx,y:sy,r:8,fill:AMBER,tip:'质量为 m 的物体（卫星），速度为 v。'});
 const ux=(sx-cx)/orbR,uy=(sy-cy)/orbR;
 add(S,seg(u,.3,.52),'fg4',carrow(sx,sy,sx-ux*52,sy-uy*52,RED,'F','万有引力，指向地心；它提供向心力。',10,12));
 add(S,seg(u,.34,.54),'vv4',carrow(sx,sy,sx-uy*52,sy+ux*52,GREEN,'v','速度沿切线方向。',6,14));
 add(S,seg(u,.24,.44),'r4',{type:'lines',lines:[[[cx,cy],[sx,sy]]],color:BLUE,width:2.6,dash:true,x:cx,y:cy,w:orbR,h:orbR,tip:'蓝色线段表示轨道半径 r：物体到地心的距离。'});
 const fx=522,fy=120,gap=88;
 add(S,seg(u,.3,.5),'eq41',{type:'formulaCard',x:fx,y:fy+34,w:250,h:70,s:'G·m地m/r² = m·v²/r',sub:'万有引力 = 所需向心力',tip:'教材原文：万有引力提供物体运动所需的向心力。'});
 add(S,seg(u,.56,.76),'eq42',{type:'formulaCard',x:fx,y:fy+34+gap,w:250,h:66,s:'消去 m，约去一个 r',tip:'等式两边都有物体质量 m，可以消去——绕行速度与物体自身质量无关。'});
 add(S,seg(u,.78,.96),'eq43',{type:'formulaCard',x:fx,y:fy+34+gap*2,w:250,h:76,s:'v = √(Gm地/r)',sub:'只要知道 m地 和 r 就能求 v',tip:'教材结论：只要知道地球质量和轨道半径，就可以求出物体绕行速度的大小。'})});

step(14,'代入数据：近地卫星在100～200 km的高度飞行，远小于地球半径6400 km，可以近似用地球半径R代替r。算出来 v ≈ 7.9 km/s，这就是第一宇宙速度。',(S,u)=>{
 wipe(S,u);
 const cx=200,cy=300,R=104;
 add(S,seg(u,0,.2),'e5',{type:'earth',x:cx,y:cy,r:R,label:'地球',ly:cy+R+24,tip:'地球半径 R = 6400 km。'});
 add(S,seg(u,.1,.3),'orb5',{type:'lines',lines:[circlePts(cx,cy,R+10)],color:GREEN,width:3,x:cx-R-12,y:cy-R-12,w:2*(R+12),h:2*(R+12),tip:'近地卫星的轨道几乎贴着地表：高度只有100～200 km，远小于地球半径6400 km。'});
 const aa=-.9+seg(u,.15,.85)*Math.PI*1.4;
 const sx=cx+(R+10)*Math.cos(aa),sy=cy+(R+10)*Math.sin(aa);
 add(S,seg(u,.12,.28),'sat5',{type:'solid',x:sx,y:sy,r:7,fill:AMBER,tip:'近地卫星。'});
 add(S,seg(u,.3,.52),'r5l',{type:'lines',lines:[[[cx,cy],[cx-R*.72,cy-R*.72]]],color:'#bae6fd',width:2.6,dash:true,x:cx-R,y:cy-R,w:R,h:R,tip:'蓝色虚线表示地球半径 R = 6400 km。'});
 add(S,seg(u,.34,.56),'r5t',text(cx-R*.42,cy-R*.42,'R','tm','地球半径 R = 6400 km；卫星高度100～200 km与它相比很小，所以近似 r ≈ R。'));
 const fx=508,fy=118,gap=86;
 add(S,seg(u,.14,.34),'kn5',{type:'formulaCard',x:fx,y:fy+30,w:252,h:70,s:'m地=5.98×10²⁴ kg',sub:'G=6.67×10⁻¹¹，r ≈ R=6.40×10⁶ m',tip:'教材给出的数据。近地卫星高度100～200 km，远小于地球半径，可近似用R代替r。'});
 add(S,seg(u,.42,.64),'cal5',{type:'formulaCard',x:fx,y:fy+30+gap,w:252,h:74,s:'v = √(Gm地/R)',sub:'= √(6.67×10⁻¹¹×5.98×10²⁴/6.40×10⁶)',tip:'把数据代入 v=√(Gm地/r)。'});
 add(S,seg(u,.66,.88),'rs5',{type:'formulaCard',x:fx,y:fy+30+gap*2,w:252,h:78,s:'v = 7.9 km/s',sub:'第一宇宙速度（环绕速度）',tip:'教材结论：这是物体在地球附近绕地球做匀速圆周运动的速度，叫作第一宇宙速度。'});
 add(S,seg(u,.86,1),'t5',text(340,505,'7.9 km/s 约为步枪子弹速度的10倍，这就是“不落回”的门槛','tm','第一宇宙速度也叫环绕速度。'))});

step(12,'教材“思考与讨论”问：能不能用 v=√(gR) 算？可以——地面附近可近似认为向心力由重力提供：mg = mv²/R，同样解出 v=√(gR)，结果仍是7.9 km/s。',(S,u)=>{
 wipe(S,u);
 const cx=225,cy=292,R=100;
 add(S,seg(u,0,.2),'e6',{type:'earth',x:cx,y:cy,r:R,label:'地球',ly:cy+R+24,tip:'地面附近的重力加速度 g ≈ 9.8 m/s²。'});
 add(S,seg(u,.08,.26),'orb6',{type:'lines',lines:[circlePts(cx,cy,R+9)],color:GREEN,width:3,x:cx-R-12,y:cy-R-12,w:2*(R+12),h:2*(R+12),tip:'地面附近的圆轨道。'});
 const aa=-1.3+seg(u,.15,.8)*Math.PI*1.2;
 const sx=cx+(R+9)*Math.cos(aa),sy=cy+(R+9)*Math.sin(aa);
 add(S,seg(u,.12,.28),'sat6',{type:'solid',x:sx,y:sy,r:7,fill:AMBER,tip:'地面附近绕地球做匀速圆周运动的物体。'});
 const ux=(sx-cx)/(R+9),uy=(sy-cy)/(R+9);
 add(S,seg(u,.32,.55),'g6',carrow(sx,sy,sx-ux*50,sy-uy*50,RED,'mg','地面附近，可近似认为向心力由重力 mg 提供。',10,12));
 const fx=518,fy=128,gap=88;
 add(S,seg(u,.26,.46),'eq61',{type:'formulaCard',x:fx,y:fy+30,w:250,h:68,s:'mg = m·v²/R',sub:'向心力由重力提供（近似）',tip:'教材“思考与讨论”：物体在地面附近绕地球做匀速圆周运动时，可近似认为向心力是由重力提供的。'});
 add(S,seg(u,.52,.74),'eq62',{type:'formulaCard',x:fx,y:fy+30+gap,w:250,h:70,s:'v = √(gR)',sub:'= √(9.8×6.40×10⁶) m/s',tip:'消去m即得 v=√(gR)，式中g为重力加速度，R为地球半径。'});
 add(S,seg(u,.76,.95),'eq63',{type:'formulaCard',x:fx,y:fy+30+gap*2,w:250,h:74,s:'v ≈ 7.9 km/s',sub:'与 √(Gm地/R) 结果一致',tip:'两种算法得到同一个结果：因为地面附近有 Gm地/R² = g。'})});

step(14,'在地面附近发射飞行器：等于7.9 km/s 只能绕地球做圆周运动；大于7.9又小于11.2 km/s，轨迹是椭圆；等于或大于11.2 km/s 就永远离开地球——这是第二宇宙速度；要挣脱太阳引力飞到太阳系外，需要16.7 km/s——第三宇宙速度。',(S,u)=>{
 wipe(S,u);
 const cx=210,cy=252,R=88,scale=R;
 const mt=cy-orbR0*R;/* 抛出点（顶部） */
 add(S,seg(u,0,.2),'e7',{type:'earth',x:cx,y:cy,r:R,tip:'地球。'});
 add(S,seg(u,.05,.2),'m7',{type:'mtn',x:cx,yb:cy-R+2,yt:mt,w:16,tip:'发射点。山顶按真实比例只是小突起（高度远小于地球半径）。'});
 /* 圆轨道 v=1 */
 const simC=simOrbit(1),fC=seg(u,.1,.5);
 const ptsC=pathPx(cx,cy,scale,simC.pts,Math.min(1,fC*1.4));
 if(ptsC.length>1)add(S,1,'tr7c',{type:'lines',lines:[ptsC],color:GREEN,width:3,x:cx-scale,y:cy-scale,w:2*scale,h:2*scale,tip:'v = 7.9 km/s：绕地球做圆周运动。'});
 /* 椭圆 v=1.2 */
 const simE=simOrbit(1.15),fE=seg(u,.3,.72);
 const ptsE=pathPx(cx,cy,scale,simE.pts,Math.min(1,fE*1.35));
 if(ptsE.length>1)add(S,1,'tr7e',{type:'lines',lines:[ptsE],color:AMBER,width:3,x:cx-4*scale,y:cy-scale,w:8*scale,h:4*scale,tip:'7.9 < v < 11.2 km/s：轨迹是椭圆。'});
 /* 逃逸 v=1.5 */
 const simX=simOrbit(1.5),fX=seg(u,.5,.95);
 const ptsX=pathPx(cx,cy,scale,simX.pts,Math.min(1,fX*1.25)).filter(p=>p[0]<398);
 if(ptsX.length>1)add(S,1,'tr7x',{type:'lines',lines:[ptsX],color:RED,width:3,x:cx-4*scale,y:cy-6*scale,w:8*scale,h:8*scale,tip:'v ≥ 11.2 km/s：克服地球引力，永远离开地球。'});
 /* 运动物体 */
 const frac=(sim,pts,f)=>pts[Math.min(pts.length-1,Math.max(0,Math.floor((pts.length-1)*Math.min(1,f))))];
 if(fC>0&&fC<1)add(S,1,'m7c',{type:'solid',x:frac(simC,ptsC,fC)[0],y:frac(simC,ptsC,fC)[1],r:6.5,fill:GREEN,tip:'圆轨道上的飞行器。'});
 if(fE>0&&fE<1)add(S,1,'m7e',{type:'solid',x:frac(simE,ptsE,fE)[0],y:frac(simE,ptsE,fE)[1],r:6.5,fill:AMBER,tip:'椭圆轨道上的飞行器。'});
 if(fX>0&&fX<1)add(S,1,'m7x',{type:'solid',x:frac(simX,ptsX,fX)[0],y:frac(simX,ptsX,fX)[1],r:6.5,fill:RED,tip:'正在远离地球的飞行器。'});
 /* 右侧图例卡片 */
 const lx=512;
 add(S,seg(u,.16,.36),'lg71',{type:'formulaCard',x:lx,y:120,w:252,h:72,s:'v = 7.9 km/s（绿）',sub:'第一宇宙速度：环绕，不落地也不离开',tip:'等于7.9 km/s：只能围绕地球做圆周运动，还不能脱离地球引力的束缚。'});
 add(S,seg(u,.38,.58),'lg72',{type:'formulaCard',x:lx,y:210,w:252,h:72,s:'7.9 < v < 11.2（橙）',sub:'轨迹不是圆，而是椭圆',tip:'教材原文：速度大于7.9 km/s又小于11.2 km/s，它绕地球运行的轨迹就不是圆，而是椭圆。'});
 add(S,seg(u,.6,.8),'lg73',{type:'formulaCard',x:lx,y:300,w:252,h:72,s:'v ≥ 11.2 km/s（红）',sub:'第二宇宙速度：脱离地球',tip:'等于或大于11.2 km/s时，飞行器克服地球引力，永远离开地球。'});
 add(S,seg(u,.8,1),'lg74',{type:'formulaCard',x:lx,y:390,w:252,h:72,s:'v ≥ 16.7 km/s',sub:'第三宇宙速度：挣脱太阳，飞出太阳系',tip:'达到第二宇宙速度的飞行器还无法脱离太阳的引力；要挣脱太阳引力束缚、飞到太阳系外，速度必须等于或大于16.7 km/s。'});
 add(S,seg(u,.55,.75),'not7',text(210,505,'椭圆、逃逸轨迹按引力定律计算画出（示意）','ts','逃离轨道的完整路径很长，画面只画出开始的一段。'))});

/* ============ 第 3 章 · 人造地球卫星 ============ */
chapter('3 · 人造地球卫星');

step(12,'牛顿虽然早就预言了人造地球卫星，但发射需要极大的速度。直到多级火箭研制成功，发射才有了条件：1957年世界第一颗人造地球卫星升空，1970年我国“东方红一号”发射成功。',(S,u)=>{
 wipe(S,u);
 const cx=215,cy=300,R=110;
 add(S,seg(u,0,.2),'e8',{type:'earth',x:cx,y:cy,r:R,label:'地球',ly:cy+R+24,tip:'地球。'});
 const orbR=R+46;
 add(S,seg(u,.06,.22),'orb8',{type:'lines',lines:[circlePts(cx,cy,orbR)],color:GRAYC,width:2.2,dash:true,x:cx-orbR,y:cy-orbR,w:2*orbR,h:2*orbR,tip:'人造地球卫星的轨道（示意，不按真实比例）。'});
 const aa=-1.4+seg(u,.1,.9)*Math.PI*1.5;
 const sx=cx+orbR*Math.cos(aa),sy=cy+orbR*Math.sin(aa);
 add(S,seg(u,.1,.26),'sat8',{type:'sat',x:sx,y:sy,fill:RED,tip:'红色小方块表示人造地球卫星（示意）。'});
 /* 多级火箭 */
 add(S,seg(u,.12,.3),'rk8',{type:'lines',lines:[[[430,448],[430,408]]],color:GRAYC,width:11,x:400,y:400,w:80,h:80,tip:'多级火箭示意图：正是多级火箭的研制成功，为卫星发射创造了条件。'});
 add(S,seg(u,.12,.3),'rk8h',{type:'lines',lines:[[[430,400],[430,410]]],color:RED,width:7,x:400,y:390,w:80,h:80,tip:'火箭头部。'});
 add(S,seg(u,.2,.36),'rk8t',text(492,428,'多级火箭','ts','把卫星加速到第一宇宙速度以上。'));
 /* 右侧里程碑 */
 const mx2=520;
 add(S,seg(u,.3,.5),'ms81',{type:'milestone',x:mx2,y:132,w:252,h:74,year:'1957-10-04',s:'世界第一颗人造地球卫星',sub:'苏联发射成功',tip:'教材原文：1957年10月4日，世界上第一颗人造地球卫星发射成功。'});
 add(S,seg(u,.5,.7),'ms82',{type:'milestone',x:mx2,y:240,w:252,h:74,year:'1970-04-24',s:'我国“东方红一号”成功',sub:'开创中国航天史的新纪元',tip:'教材原文：1970年4月24日，我国第一颗人造地球卫星“东方红一号”发射成功，开创了中国航天史的新纪元。'});
 add(S,seg(u,.7,.9),'ms83',{type:'milestone',x:mx2,y:348,w:252,h:74,year:'钱学森',s:'“中国航天之父”',sub:'为我国航天事业作出特殊贡献',tip:'教材原文：为我国航天事业作出特殊贡献的科学家钱学森被誉为“中国航天之父”。'});
 add(S,seg(u,.86,1),'t8',text(340,512,'如今人类已发射数千颗卫星：通信、导航、气象……','tm','它们已极大地改变了人类的生活。'))});

step(13,'有一类特殊的卫星——地球同步卫星：位于地面上方约36000 km处，周期与地球自转周期相同。其中轨道在赤道平面内、方向与地球自转相同的，相对地面静止，叫静止卫星。',(S,u)=>{
 wipe(S,u);
 const cx=228,cy=278,R=22,orbR=R*6.6;/* 按真实比例：同步轨道半径约为地球半径的6.6倍 */
 add(S,seg(u,0,.22),'e9',{type:'earth',x:cx,y:cy,r:R,label:'地球',lx:cx-34,ly:cy+R+16,tip:'地球。同步卫星轨道按真实比例绘制：轨道半径约为地球半径的6.6倍，所以地球显得很小。'});
 add(S,seg(u,.08,.26),'orb9',{type:'lines',lines:[circlePts(cx,cy,orbR)],color:GRAYC,width:2.2,dash:true,x:cx-orbR,y:cy-orbR,w:2*orbR,h:2*orbR,tip:'同步卫星轨道：半径约42100 km（地面以上约36000 km），按真实比例绘制。'});
 const rot=-Math.PI/2+seg(u,.15,.9)*Math.PI*.9;
 const sx=cx+orbR*Math.cos(rot),sy=cy+orbR*Math.sin(rot);
 const gx=cx+R*Math.cos(rot),gy=cy+R*Math.sin(rot);
 add(S,seg(u,.15,.35),'line9',{type:'lines',lines:[[[cx,cy],[sx,sy]]],color:PURPLE,width:2,dash:true,x:cx,y:cy,w:orbR,h:orbR,tip:'紫色连线表示：卫星始终位于地面同一地点的正上方——它与地球以同样的角速度转动。'});
 add(S,seg(u,.15,.35),'sat9',{type:'sat',x:sx,y:sy,fill:PURPLE,tip:'地球同步卫星：周期与地球自转周期相同（约24小时）。'});
 add(S,seg(u,.2,.4),'obs9',{type:'solid',x:gx,y:gy,r:4.5,fill:AMBER,tip:'地面上的观察者。卫星一直在他的正上方，所以相对地面静止。'});
 add(S,seg(u,.35,.55),'h9',{type:'formulaCard',x:520,y:138,w:250,h:74,s:'高度约 36000 km',sub:'在地面上方，周期 = 地球自转周期',tip:'教材原文：地球同步卫星位于地面上方高度约36000 km处，周期与地球自转周期相同。'});
 add(S,seg(u,.55,.75),'h92',{type:'formulaCard',x:520,y:240,w:250,h:78,s:'静止卫星',sub:'赤道平面内、与自转同向，相对地面静止',tip:'教材原文：其中一种的轨道平面与赤道平面成0度角，运动方向与地球自转方向相同。因其相对地面静止，也称静止卫星。'});
 add(S,seg(u,.75,.95),'h93',{type:'formulaCard',x:520,y:342,w:250,h:74,s:'3颗即可覆盖全球观测带',sub:'同步气象卫星的应用（教材STSE）',tip:'教材STSE：3颗同步气象卫星就可以形成一条南北纬50°之间的全球观测带，为天气预报提供资料。'});
 add(S,seg(u,.85,1),'t9',text(228,520,'轨道半径按真实比例绘制（约6.6倍地球半径）','ts','“静止”不是不动，而是和地球转得一样快。'))});

step(13,'比较一下高低不同的圆轨道：由 v=√(Gm地/r)，轨道半径越大，速度越小、周期越长。近地卫星速度约7.9 km/s、一圈约85分钟；同步卫星速度只有约3.1 km/s、一圈24小时。',(S,u)=>{
 wipe(S,u);
 const cx=228,cy=280,R=22;
 const rSync=R*6.6,rNear=R+15;/* 近地轨道间距略有放大，便于看清 */
 add(S,seg(u,0,.2),'e10',{type:'earth',x:cx,y:cy,r:R,tip:'地球。'});
 add(S,seg(u,.06,.22),'orbN',{type:'lines',lines:[circlePts(cx,cy,rNear)],color:AMBER,width:2.4,x:cx-rNear,y:cy-rNear,w:2*rNear,h:2*rNear,tip:'近地卫星轨道（琥珀色）。实际上高度只有100～200 km，几乎贴着地表；为看清楚，图中与地面间距略有放大。'});
 add(S,seg(u,.06,.22),'orbS',{type:'lines',lines:[circlePts(cx,cy,rSync)],color:PURPLE,width:2,dash:true,x:cx-rSync,y:cy-rSync,w:2*rSync,h:2*rSync,tip:'同步卫星轨道（紫色，按真实比例）。'});
 /* 周期比约 24h : 1.42h ≈ 17 : 1，动画按同一比例 */
 const wN=Math.PI*2*1.15,wS=wN/17;
 const aN=-Math.PI/2+seg(u,.12,.95)*wN,aS=-Math.PI/2+seg(u,.12,.95)*wS;
 const nx=cx+rNear*Math.cos(aN),ny=cy+rNear*Math.sin(aN);
 const sx2=cx+rSync*Math.cos(aS),sy2=cy+rSync*Math.sin(aS);
 add(S,seg(u,.12,.28),'satN',{type:'solid',x:nx,y:ny,r:6.5,fill:AMBER,tip:'近地卫星：转得快。动画中两颗卫星的角速度之比按真实周期之比（约17∶1）绘制。'});
 add(S,seg(u,.12,.28),'satS',{type:'sat',x:sx2,y:sy2,fill:PURPLE,tip:'同步卫星：转得慢，一圈24小时。'});
 add(S,seg(u,.3,.5),'f10',{type:'formulaCard',x:520,y:120,w:250,h:70,s:'v = √(Gm地/r)',sub:'r 越大，v 越小',tip:'由万有引力提供向心力解出的圆轨道速度：轨道半径越大，速度越小。'});
 add(S,seg(u,.5,.7),'f10b',{type:'formulaCard',x:520,y:216,w:250,h:80,s:'近地卫星（r≈R）',sub:'v ≈ 7.9 km/s，T ≈ 85 min',tip:'近地卫星的周期是用教材公式算出的约值（按 r≈6400 km）。'});
 add(S,seg(u,.68,.88),'f10c',{type:'formulaCard',x:520,y:322,w:250,h:80,s:'同步卫星（r≈6.6R）',sub:'v ≈ 3.1 km/s，T = 24 h',tip:'同步卫星速度是用 v=√(Gm地/r) 按 r≈42100 km 算出的约值；周期与地球自转相同。'});
 add(S,seg(u,.86,1),'t10',text(228,520,'轨道越高：速度越小，周期越长','th','这不是新规律，就是 v=√(Gm地/r) 的直接推论。'))});

/* ============ 第 4 章 · 载人航天与太空探索 ============ */
chapter('4 · 载人航天与太空探索');

step(13,'人类一直有“飞天”的梦想。1961年加加林首次进入太空，1969年人类踏上月球，2003年杨利伟乘神舟五号进入太空；如今中国空间站在轨建造，航天员太空“出差”已成常态。',(S,u)=>{
 wipe(S,u);
 const cx=150,cy=300,R=88;
 add(S,seg(u,0,.22),'e11',{type:'earth',x:cx,y:cy,r:R,label:'地球',ly:cy+R+50,tip:'地球是人类的摇篮。'});
 const aa=-1.2+seg(u,.1,.9)*Math.PI*1.8;
 const sx=cx+(R+30)*Math.cos(aa),sy=cy+(R+30)*Math.sin(aa);
 add(S,seg(u,.1,.3),'orb11',{type:'lines',lines:[circlePts(cx,cy,R+30)],color:GRAYC,width:2,dash:true,x:cx-R-30,y:cy-R-30,w:2*(R+30),h:2*(R+30),tip:'载人飞船绕地球飞行（示意）。'});
 add(S,seg(u,.12,.3),'ship11',{type:'sat',x:sx,y:sy,fill:CYAN,tip:'载人飞船（示意）。'});
 const mx2=472;
 const rows=[
  ['1961-04-12','加加林乘东方一号绕地球一圈','历时108 min，人类首次进入太空',.16],
  ['1969-07-20','阿波罗11号：人类踏上月球','“对个人是一小步，对人类是巨大飞跃”',.34],
  ['2003-10-15','神舟五号把杨利伟送入太空','绕地球14圈后安全降落',.52],
  ['2013年起','神舟与天宫一号、二号交会对接','2021年天和核心舱发射，空间站开建',.7]
 ];
 rows.forEach((r2,i)=>{
  add(S,seg(u,r2[3],r2[3]+.2),'ms11'+i,{type:'milestone',x:mx2,y:118+i*96,w:330,h:78,year:r2[0],s:r2[1],sub:r2[2],tip:'取自教材“载人航天与太空探索”。'});
 });
 add(S,seg(u,.86,1),'t11',text(340,512,'中国成为能独立开展载人航天活动的国家','tm','教材原文：这标志着中国成为世界上能够独立开展载人航天活动的国家。'))});

step(13,'探月与深空探测也在推进：嫦娥四号实现人类首次月球背面软着陆，嫦娥五号取回1731 g月球样品，天问一号着陆火星。航天也在改变生活：卫星通信、气象预报、北斗导航……',(S,u)=>{
 wipe(S,u);
 /* 左：地-月-火示意 */
 add(S,seg(u,0,.22),'e12',{type:'earth',x:140,y:320,r:56,label:'地球',lx:140,ly:398,tip:'地球（示意，距离不按真实比例）。'});
 add(S,seg(u,.08,.26),'moon12',{type:'solid',x:268,y:170,r:20,fill:'#a8b2c4',label:'月球',lx:268,ly:200,tip:'月球（示意）。嫦娥四号在月球背面软着陆，嫦娥五号取回样品。'});
 add(S,seg(u,.12,.3),'mars12',{type:'solid',x:130,y:120,r:16,fill:'#c2703e',label:'火星',lx:130,ly:95,tip:'火星（示意）。天问一号探测器着陆火星。'});
 add(S,seg(u,.2,.36),'ch412',{type:'lines',lines:[[[176,286],[252,186]]],color:CYAN,width:2,dash:true,x:130,y:120,w:200,h:200,tip:'探月航程示意（不按真实比例）。'});
 add(S,seg(u,.24,.4),'tw12',{type:'lines',lines:[[[118,268],[126,142]]],color:ORANGE,width:2,dash:true,x:100,y:120,w:100,h:200,tip:'探火航程示意（不按真实比例）。'});
 const mx2=478;
 add(S,seg(u,.2,.4),'ms121',{type:'milestone',x:mx2,y:128,w:340,h:78,year:'2019-01-03 · 嫦娥四号',s:'人类航天器首次月背软着陆','sub':'并实现巡视探测',tip:'教材原文：嫦娥四号于2019年1月3日实现了人类航天器首次月球背面软着陆与巡视探测。'});
 add(S,seg(u,.4,.6),'ms122',{type:'milestone',x:mx2,y:232,w:340,h:78,year:'2020-12 · 嫦娥五号',s:'12月1日着陆月球，任务共采样品 1731 g','sub':'无人自动采集月球样品最多的一次',tip:'教材原文：嫦娥五号共获取月球样品1731 g，成为人类历史上无人自动采集月球样品最多的一次。'});
 add(S,seg(u,.6,.8),'ms123',{type:'milestone',x:mx2,y:336,w:340,h:78,year:'2021-05-15 · 天问一号',s:'着陆火星，祝融号巡视探测','sub':'我国首次火星探测任务圆满成功',tip:'教材原文：2021年5月15日，天问一号探测器着陆火星，祝融号火星车随后开展探测任务。'});
 add(S,seg(u,.78,1),'ms124',{type:'milestone',x:mx2,y:440,w:340,h:78,year:'航天改变生活',s:'卫星通信 · 气象 · 北斗导航','sub':'太空育种：“航育一号”水稻等（教材STSE）',tip:'教材STSE：卫星通信和广播、气象卫星、北斗卫星导航、太空育种等已在改变我们的生活。'});
 add(S,seg(u,.86,1),'t12',text(150,505,'“地球是人类的摇篮，但人类不会永远生活在摇篮里。”','ts','教材引语。'))});

step(13,'总结一下：牛顿设想抛得足够快就不再落回；由万有引力提供向心力解出 v=√(Gm地/r)，地面附近即 v=√(gR)≈7.9 km/s——第一宇宙速度；11.2 km/s 脱离地球，16.7 km/s 挣脱太阳。卫星越高越慢、周期越长。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'sum0',text(340,70,'宇宙航行 · 知识脉络','th','下面到实验台亲手发射一次。'));
 add(S,seg(u,.1,.28),'sum1',{type:'formulaCard',x:170,y:156,w:264,h:76,s:'牛顿的设想',sub:'速度足够大 → 不落回，绕地球转圈',tip:'1687年《自然哲学的数学原理》。'});
 add(S,seg(u,.22,.4),'sum2',{type:'formulaCard',x:510,y:156,w:264,h:76,s:'v = √(Gm地/r)（r≈R 时 = √(gR)）',sub:'万有引力提供向心力',tip:'后一等号只在地面附近 r≈R 时成立，两种算法都得7.9 km/s。'});
 add(S,seg(u,.34,.52),'sum3',{type:'formulaCard',x:170,y:268,w:264,h:82,s:'7.9 / 11.2 / 16.7 km/s',sub:'环绕 / 脱离地球 / 挣脱太阳',tip:'三个宇宙速度：第一（环绕）、第二、第三。'});
 add(S,seg(u,.46,.64),'sum4',{type:'formulaCard',x:510,y:268,w:264,h:82,s:'同步卫星：36000 km',sub:'周期 = 地球自转周期；静止卫星相对地面不动',tip:'r 越大，v 越小、T 越长。'});
 add(S,seg(u,.58,.78),'sum5',{type:'formulaCard',x:340,y:386,w:460,h:76,s:'1957 首颗卫星 → 1970 东方红一号 → 载人航天、探月探火',sub:'航天事业改变着人类的生活',tip:'教材“载人航天与太空探索”与STSE。'});
 /* 结尾小图：地球与圆轨道 */
 const cx=340,cy=482,r=24;
 add(S,seg(u,.7,.86),'miniE',{type:'earth',x:cx,y:cy,r,tip:'地球。'});
 const aa=-Math.PI/2+seg(u,.72,1)*Math.PI*2;
 add(S,seg(u,.72,.86),'miniO',{type:'lines',lines:[circlePts(cx,cy,r+12)],color:GREEN,width:2,x:cx-r-12,y:cy-r-12,w:2*(r+12),h:2*(r+12),tip:'圆轨道。'});
 add(S,seg(u,.74,.9),'miniS',{type:'solid',x:cx+(r+12)*Math.cos(aa),y:cy+(r+12)*Math.sin(aa),r:4.5,fill:AMBER,tip:'卫星。'});
 add(S,seg(u,.86,1),'goExp',text(340,527,'到实验台：亲手调发射速度，看落回、环绕、椭圆还是逃逸','tm','再调轨道高度，用一用 v=√(Gm地/r)，看看越高越慢。'))});

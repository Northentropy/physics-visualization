/* 曲线运动 · 分步导览。状态随时间逐帧重建，位置直接写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
/* 彩色直箭头：红色表示力/加速度，绿色表示速度。箭头起点必须精确放在受力或运动的物体上。 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" style="font-size:${it.size||42}px;font-weight:700" fill="var(--text)">${it.s}</text>${it.sub?T(it.x,it.y+(it.size||42)*0.9,it.sub,'ts'):''}</g>`,{centered:true});
/* 弯道轨道：外圈深色、内槽浅色，表示钢球滚过的凹槽。 */
registerType('track',(it,T,o,tp)=>{const d=it.pts.map(p=>p.join(',')).join(' ');return `<g${o}${tp}><polyline points="${d}" fill="none" stroke="#475569" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${d}" fill="none" stroke="var(--surface)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('magnet',(it,T,o,tp)=>{const w=it.w||74,h=it.h||30,x=it.x-w/2,y=it.y-h/2;return `<g${o}${tp}><rect x="${x}" y="${y}" width="${w/2}" height="${h}" rx="4" fill="#dc2626"/><rect x="${x+w/2}" y="${y}" width="${w/2}" height="${h}" rx="4" fill="#2563eb"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="var(--border-emph)"/>${T(x+w*.25,it.y,'N','tm')}${T(x+w*.75,it.y,'S','tm')}${it.label?T(it.x,it.y+h/2+16,it.label,'ts'):''}</g>`},{centered:true});
registerType('wheel',(it,T,o,tp)=>{let sp='';for(let k=0;k<6;k++){const a=(it.rot||0)+k*Math.PI/3,x2=it.x+it.r*.78*Math.cos(a),y2=it.y+it.r*.78*Math.sin(a);sp+=`<line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="#64748b"/>${sp}<circle cx="${it.x}" cy="${it.y}" r="${it.r*.16}" fill="var(--surface)"/>${it.label?T(it.x,it.y+it.r+18,it.label,'ts'):''}</g>`},{centered:true});
/* 飞镖：杆身沿 +x 方向，transform 旋转到速度方向。 */
registerType('dart',(it,T,o,tp)=>{const a=(it.ang||0)*180/Math.PI;return `<g${o}${tp} transform="translate(${it.x} ${it.y}) rotate(${a})"><line x1="-25" y1="0" x2="22" y2="0" stroke="#78350f" stroke-width="4" stroke-linecap="round"/><path d="M22 0 L32 -4 L32 4 Z" fill="#475569"/><path d="M-25 0 L-39 -11 L-34 0 L-39 11 Z" fill="#dc2626"/></g>`},{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const cubicPts=(p0,p1,p2,p3,n=40)=>{const a=[];for(let i=0;i<=n;i++){const t=i/n,m=1-t;a.push([m*m*m*p0[0]+3*m*m*t*p1[0]+3*m*t*t*p2[0]+t*t*t*p3[0],m*m*m*p0[1]+3*m*m*t*p1[1]+3*m*t*t*p2[1]+t*t*t*p3[1]])}return a};
const circlePts=(cx,cy,r,a0,a1,n=48)=>{const a=[];for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;a.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return a};
/* 按折线长度取位置和单位切向；f=1 时仍取终点，不回绕。 */
const ploc=(pts,f)=>{f=clamp(f);let lens=[],total=0;for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);lens.push(l);total+=l}let d=f*total;for(let i=0;i<lens.length;i++){if(d<=lens[i]||i===lens.length-1){const k=lens[i]?d/lens[i]:0,x=pts[i][0]+(pts[i+1][0]-pts[i][0])*k,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*k,dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],ll=Math.hypot(dx,dy)||1;return{x,y,ux:dx/ll,uy:dy/ll}}d-=lens[i]}const p=pts[0];return{x:p[0],y:p[1],ux:1,uy:0}};
const tangentArrow=(pts,f,len,color,label,tip,lx,ly)=>{const p=ploc(pts,f);return carrow(p.x,p.y,p.x+p.ux*len,p.y+p.uy*len,color,label,tip,lx,ly)};
const ptDot=(pts,f,fill,tip,r=8)=>({type:'solid',x:ploc(pts,f).x,y:ploc(pts,f).y,r,fill,tip});

chapter('1 · 曲线运动的速度方向');
step(12,'自然界中的曲线运动很常见：抛出的篮球沿弧线飞行，地球沿接近圆形的轨道绕太阳公转。只要物体运动的轨迹是曲线，这样的运动就叫作曲线运动。',(S,u)=>{
 const straight=[[80,145],[600,145]];
 const curve=cubicPts([80,405],[190,180],[420,500],[600,230],56);
 const f1=seg(u,.08,.9),f2=seg(u,.08,.9);
 const p1=ploc(straight,f1),p2=ploc(curve,f2);
 add(S,seg(u,0,.18),'axis',{type:'lines',lines:[straight],color:GRAYC,width:2.5,x:80,y:145,w:520,h:2,tip:'这条直线路径用来对比。'});
 add(S,seg(u,0,.18),'ballLine',{type:'solid',x:p1.x,y:p1.y,r:11,fill:BLUE,tip:'沿直线运动的物体，轨迹是直线。'});
 add(S,seg(u,.15,.35),'cv1',{type:'lines',lines:[curve],color:AMBER,width:4,x:80,y:180,w:520,h:320,tip:'弯曲的运动路径。轨迹是曲线的运动叫曲线运动。'});
 add(S,seg(u,.15,.35),'ballCurve',{type:'solid',x:p2.x,y:p2.y,r:13,fill:ORANGE,tip:'抛出的球沿曲线运动。'});
 add(S,seg(u,.25,.5),'labLine',text(340,105,'直线运动：轨迹是直线','tm','对比项。'));
 add(S,seg(u,.35,.6),'labCurve',text(340,500,'曲线运动：轨迹是曲线','tm','篮球、链球、地球公转的轨迹都是曲线。'));
 add(S,seg(u,.65,1),'def1',text(340,278,'轨迹是曲线的运动，叫作曲线运动','th','这是本节研究对象。'))});
step(12,'砂轮打磨下来的炽热微粒会沿砂轮边缘飞出；运动员掷链球时，一旦放手，链球也会即刻飞出。放手的时刻不同，链球飞出的方向也不一样——这些现象都说明，曲线运动的速度方向在不断变化。',(S,u)=>{
 delList(S,u,['axis','ballLine','cv1','ballCurve','labLine','labCurve','def1']);
 add(S,seg(u,0,.2),'split2',{type:'lines',lines:[[[348,105],[348,455]]],color:GRAYC,width:1.5,dash:true,x:348,y:105,w:2,h:350,tip:'左右两个例子对比。'});
 add(S,seg(u,0,.2),'wt2',text(176,112,'砂轮打磨','th','教材开篇例子：砂轮打磨下来的炽热微粒沿什么方向运动？'));
 add(S,seg(u,0,.2),'ct2',text(498,112,'掷链球','th','教材开篇例子：放手后链球沿什么方向运动？'));
 /* 左：砂轮。轮子顺时针转动，炽热微粒从边缘沿切线方向飞出。 */
 const wx=176,wy=278,wr=72;
 add(S,seg(u,.05,.25),'wheel2',{type:'wheel',x:wx,y:wy,r:wr,rot:u*Math.PI*7,label:'砂轮',tip:'砂轮顺时针转动；画面为示意，未按真实转速。'});
 const sw=seg(u,0,.42),wa=-Math.PI/2+sw*Math.PI*1.7;
 if(sw<1)add(S,1,'sparkmove2',{type:'solid',x:wx+wr*Math.cos(wa),y:wy+wr*Math.sin(wa),r:6,fill:ORANGE,tip:'炽热微粒还在砂轮边缘。'});
 [[-.55,ORANGE],[1.75,RED]].forEach(([th,col],i)=>{
  const x=wx+wr*Math.cos(th),y=wy+wr*Math.sin(th),ux=-Math.sin(th),uy=Math.cos(th);
  add(S,seg(u,.42+i*.12,.68+i*.12),'rim2'+i,{type:'solid',x,y,r:6,fill:col,tip:'炽热微粒离开砂轮的位置。'});
  add(S,seg(u,.52+i*.12,.82+i*.12),'spark2'+i,carrow(x,y,x+ux*48,y+uy*48,col,'','炽热微粒从砂轮边缘出发，沿该点切线方向飞出。'))});
 add(S,seg(u,.74,1),'wcap2',text(176,430,'微粒从边缘沿切线飞出','tm','这是判断方向的第一条线索。'));
 /* 右：链球。两个不同的放手位置，对应两个不同的切线方向。 */
 const cx=498,cy=278,r=72;
 const orb=circlePts(cx,cy,r,0,Math.PI*2,56);
 add(S,seg(u,.05,.25),'orb2',{type:'lines',lines:[orb],color:GRAYC,width:2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'链球在放手前的圆形轨迹示意。'});
 add(S,seg(u,.05,.25),'hand',{type:'solid',x:cx,y:cy,r:7,fill:PURPLE,label:'手',ly:cy+24,tip:'手的牵引使链球做曲线运动。'});
 const sweep=seg(u,0,.42),ang=-Math.PI/2+sweep*Math.PI*1.65;
 const bx=cx+r*Math.cos(ang),by=cy+r*Math.sin(ang);
 if(sweep<1){
  add(S,1,'chain2',{type:'lines',lines:[[[cx,cy],[bx,by]]],color:PURPLE,width:2.5,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'链条把链球牵引在圆形轨迹上。'});
  add(S,1,'cb2',{type:'solid',x:bx,y:by,r:10,fill:AMBER,tip:'链球正在做曲线运动。'})}
 /* 沿角度增大方向运动，切向为 (-sinθ, cosθ)。 */
 const cases=[['A',-.62,ORANGE,42],['B',2.35,BLUE,42]];
 cases.forEach(([nm,th,col,ln],idx)=>{
  const x=cx+r*Math.cos(th),y=cy+r*Math.sin(th),ux=-Math.sin(th),uy=Math.cos(th);
  const show=seg(u,.42+idx*.12,.68+idx*.12);
  add(S,show,'rel'+nm,{type:'solid',x,y,r:10,fill:col,tip:`在 ${nm} 点放手后，链球沿该点的切线方向飞出。`});
  add(S,show,'ch'+nm,{type:'lines',lines:[[[cx,cy],[x,y]]],color:col,width:2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'放手瞬间链球的位置。'});
  add(S,seg(u,.55+idx*.12,.85+idx*.12),'ta'+nm,carrow(x,y,x+ux*ln,y+uy*ln,col,'v','彩色箭头表示对应位置的速度方向；它从链球所在点出发，沿切线。',14,-8));
  add(S,show,'lb'+nm,text(x+18,y-14,nm,'tm','不同的放手位置。'))});
 add(S,seg(u,.78,1),'cc2',text(340,500,'位置不同，飞出方向也不同：速度方向在不断变化','th','砂轮微粒和链球给出同一个事实。'))});
step(13,'教材用弯道实验进一步观察：沾有红色印泥的钢球从弯道 C 端滚入，从出口 A 离开后，会在白纸上留下运动痕迹；拆去一段轨道，出口改在 B，留下的痕迹方向也跟着改变。',(S,u)=>{
 delList(S,u,['split2','wt2','ct2','wheel2','sparkmove2','rim20','rim21','spark20','spark21','wcap2','orb2','hand','chain2','cb2','relA','relB','chA','chB','taA','taB','lbA','lbB','cc2']);
 const full=cubicPts([95,425],[160,250],[350,325],[520,175],64);
 const cut=full.slice(0,35);
 const endA=ploc(full,.985),endB=ploc(cut,.985);
 add(S,seg(u,0,.2),'paper',{type:'box',x:58,y:96,w:564,h:368,c:'frame',tip:'水平桌面上的白纸。'});
 add(S,seg(u,0,.2),'tabl',text(82,116,'白纸','ts','白纸记录钢球留下的印泥痕迹。','start'));
 const first=seg(u,.08,.45),second=seg(u,.55,.92);
 const useFull=second<=0;
 const path=useFull?full:cut;
 add(S,seg(u,0,.15),'rail3',{type:'track',pts:path,x:90,y:170,w:440,h:260,tip:'由几段弧形轨道组合而成的弯道。'});
 add(S,seg(u,0,.15),'cLab',text(78,440,'C','tm','钢球从 C 端滚入。'));
 add(S,seg(u,0,.15),'aLab',text(510,155,'A','tm','完整弯道的出口 A。'));
 if(second>0)add(S,seg(u,.5,.65),'bLab',text(302,312,'B','tm','拆去一段轨道后，出口改在 B。'));
 if(first>0&&first<1){const p=ploc(full,first);add(S,1,'steel3',{type:'solid',x:p.x,y:p.y,r:10,fill:'#94a3b8',tip:'沾有红色印泥的钢球沿弯道滚动。'})}
 if(first>=1&&second<=0){
  add(S,1,'steel3',{type:'solid',x:endA.x,y:endA.y,r:10,fill:'#94a3b8',tip:'钢球刚离开出口 A。'});
  add(S,seg(u,.42,.58),'traceA',carrow(endA.x,endA.y,endA.x+endA.ux*104,endA.y+endA.uy*104,RED,'','红色印迹记录钢球离开 A 后的运动方向。'));
  add(S,seg(u,.42,.58),'traceAl',text(548,122,'A 处印迹','ts','印迹方向与出口处的轨道方向一致。'))}
 if(second>0){
  /* 第二次实验开始后仍保留 A 印迹，最后能直接对照两个出口留下的方向。 */
  add(S,seg(u,.55,.7),'traceA',carrow(endA.x,endA.y,endA.x+endA.ux*104,endA.y+endA.uy*104,RED,'','红色印迹记录钢球离开 A 后的运动方向。'));
  add(S,seg(u,.58,.74),'traceAl',text(548,122,'A 处印迹','ts','印迹方向与出口处的轨道方向一致。'));
  if(second<1){const p=ploc(cut,second);add(S,1,'steel3b',{type:'solid',x:p.x,y:p.y,r:10,fill:'#94a3b8',tip:'钢球沿拆短后的轨道滚向 B。'})}
  if(second>=.98){add(S,1,'steel3b',{type:'solid',x:endB.x,y:endB.y,r:10,fill:'#94a3b8',tip:'钢球刚离开出口 B。'});
   add(S,seg(u,.9,1),'traceB',carrow(endB.x,endB.y,endB.x+endB.ux*92,endB.y+endB.uy*92,RED,'','红色印迹记录钢球离开 B 后的运动方向。'));
   add(S,seg(u,.9,1),'traceBl',text(340,244,'B 处印迹','ts','印迹方向与出口 B 处的轨道方向一致。'))}}
 add(S,seg(u,.72,1),'q3',text(340,505,'出口不同，白纸上的印迹方向也不同','th','印迹记录的是钢球离开轨道瞬间的运动方向。'))});
step(13,'除实验外，还可以用数学方法分析。过曲线上的 A、B 两点作割线；让 B 点沿曲线逐渐靠近 A，割线就不断改变位置。当 B 非常非常接近 A 时，这条割线就叫作曲线在 A 点的切线。',(S,u)=>{
 delList(S,u,['paper','tabl','rail3','cLab','aLab','bLab','steel3','traceA','traceAl','rail3b','steel3b','traceB','traceBl','q3']);
 const pts=[];for(let x=90;x<=600;x+=8)pts.push([x,390-.0022*(x-340)*(x-340)]);
 add(S,seg(u,0,.2),'curve4',{type:'lines',lines:[pts],color:AMBER,width:3.5,x:90,y:220,w:510,h:170,tip:'一条曲线，想象它是质点的运动轨迹。'});
 const Ax=420,Ay=390-.0022*(Ax-340)*(Ax-340);
 add(S,seg(u,.08,.25),'ptA4',{type:'solid',x:Ax,y:Ay,r:8,fill:BLUE,label:'A',ly:Ay+28,tip:'固定点 A。'});
 const bf=seg(u,.18,.78);
 const Bx=160+(Ax-160)*bf,By=390-.0022*(Bx-340)*(Bx-340);
 const dx=Ax-Bx,dy=Ay-By,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 const sec=[[Ax-ux*150,Ay-uy*150],[Ax+ux*150,Ay+uy*150]];
 add(S,seg(u,.12,.35),'ptB4',{type:'solid',x:Bx,y:By,r:7,fill:PURPLE,label:'B',ly:By-22,tip:'B 点沿曲线逐渐靠近 A。'});
 add(S,seg(u,.18,.42),'sec4',{type:'lines',lines:[sec],color:PURPLE,width:2.3,dash:true,x:80,y:180,w:520,h:260,tip:'过 A、B 两点的割线。B 越靠近 A，割线越接近切线。'});
 add(S,seg(u,.35,.6),'ab4',carrow(Bx,By,Ax,Ay,GREEN,'','质点从 B 到 A 的平均速度方向由 B 指向 A。'));
 const slope=-.0044*(Ax-340),tl=Math.hypot(1,slope),tx=1/tl,ty=slope/tl;
 const tang=[[Ax-tx*165,Ay-ty*165],[Ax+tx*165,Ay+ty*165]];
 add(S,seg(u,.78,1),'tan4',{type:'lines',lines:[tang],color:RED,width:3.5,x:Ax-165,y:Ay-120,w:330,h:240,tip:'当 B 非常非常接近 A 时，割线的极限位置就是 A 点的切线。'});
 add(S,seg(u,.82,1),'tanl4',text(Ax+92,Ay-54,'切线','th','曲线在 A 点的切线。'));
 add(S,seg(u,.88,1),'cc4',text(340,492,'B 非常非常接近 A 时：割线 → 切线','th','这是判断曲线上某一点方向的数学工具。'))});
step(12,'把曲线看成质点的运动轨迹：质点从 B 到 A 的平均速度方向由 B 指向 A；B 越靠近 A，这个方向越接近 A 点的切线。由此得到结论：质点在某一点的速度方向，沿曲线在这一点的切线方向。',(S,u)=>{
 delList(S,u,['curve4','ptA4','ptB4','sec4','ab4','tan4','tanl4','cc4']);
 const path=cubicPts([85,405],[230,180],[405,500],[595,205],70);
 add(S,seg(u,0,.2),'path5',{type:'lines',lines:[path],color:GRAYC,width:2.5,dash:true,x:85,y:180,w:510,h:320,tip:'质点的曲线运动轨迹。'});
 const f=seg(u,.08,.86);
 if(f<1){const p=ploc(path,f);add(S,1,'m5',{type:'solid',x:p.x,y:p.y,r:11,fill:AMBER,tip:'沿曲线运动的质点。'});
  add(S,1,'v5',carrow(p.x,p.y,p.x+p.ux*66,p.y+p.uy*66,GREEN,'v','绿色箭头表示速度 v，从运动质点所在位置出发，沿轨迹切线。',16,-10))}
 /* 在三个位置显示切向速度箭头，箭头长度相同，只比较方向。 */
 [.22,.52,.82].forEach((q,i)=>{
  const p=ploc(path,q);
  add(S,seg(u,.45+i*.12,.72+i*.12),'vp5'+i,carrow(p.x,p.y,p.x+p.ux*66,p.y+p.uy*66,GREEN,'v','各位置的瞬时速度都沿该点切线；这里箭头画成同样长，只比较方向。',16,-10));
  add(S,seg(u,.45+i*.12,.72+i*.12),'pp5'+i,{type:'solid',x:p.x,y:p.y,r:6,fill:BLUE,tip:'轨迹上的一个位置。'})});
 add(S,seg(u,.72,1),'cc5',text(340,486,'质点在某一点的速度方向，沿曲线在这一点的切线方向','th','这是曲线运动速度方向的核心结论。'))});
step(12,'速度是矢量，既有大小，又有方向。曲线运动中，速度的方向在不断变化；即使速率不变，速度这个矢量也在变化，所以曲线运动一定是变速运动，加速度一定不为 0。',(S,u)=>{
 delList(S,u,['path5','m5','v5','vp50','vp51','vp52','pp50','pp51','pp52','cc5']);
 const cx=340,cy=275,r=132;
 const orb=circlePts(cx,cy,r,0,Math.PI*2,80);
 add(S,seg(u,0,.2),'orb6',{type:'lines',lines:[orb],color:GRAYC,width:2,dash:true,x:cx-r,y:cy-r,w:2*r,h:2*r,tip:'用圆形轨迹作例子；这里只讨论方向变化。'});
 const f=seg(u,.08,.88),th=-Math.PI/2+f*Math.PI*1.9;
 const x=cx+r*Math.cos(th),y=cy+r*Math.sin(th),ux=-Math.sin(th),uy=Math.cos(th);
 add(S,seg(u,0,.2),'m6',{type:'solid',x,y,r:12,fill:AMBER,tip:'沿曲线运动的物体。'});
 add(S,1,'v6',carrow(x,y,x+ux*72,y+uy*72,GREEN,'v','速度 v 沿切线，方向随位置不断改变。',16,-8));
 /* 三个相同长度的速度矢量并排比较方向 */
 const baseY=468;
 [0,.75,1.5].forEach((q,i)=>{
  const a=-Math.PI/2+q,cx2=188+i*150;
  const vx=-Math.sin(a),vy=Math.cos(a);
  add(S,seg(u,.5+i*.12,.78+i*.12),'cmp6'+i,carrow(cx2,baseY,cx2+vx*50,baseY+vy*50,GREEN,'','把不同位置的速度矢量平移到一起比较：方向不同，速度矢量就不同。'))});
 add(S,seg(u,.68,.9),'eq6',text(340,105,'方向在变 → 速度 v 在变 → 加速度 a ≠ 0','th','速度是矢量，方向变化也是变化。'));
 add(S,seg(u,.82,1),'cc6',text(340,520,'曲线运动一定是变速运动','th','这里“变速”指速度这个矢量变化，不只是速率变化。'))});

chapter('2 · 物体做曲线运动的条件');
step(12,'物体如果不受力，将保持静止或做匀速直线运动。曲线运动中速度方向时刻改变，加速度一定不为 0，因此物体所受合力一定不为 0。问题是：受什么样的力，运动轨迹才会弯？',(S,u)=>{
 delList(S,u,['orb6','m6','v6','cmp60','cmp61','cmp62','eq6','cc6']);
 add(S,seg(u,0,.2),'lane7',{type:'lines',lines:[[[90,170],[610,170]],[[90,380],[610,380]]],color:GRAYC,width:2,x:90,y:170,w:520,h:210,tip:'两条水平参考线。'});
 const f=seg(u,.1,.85),x=105+430*f;
 add(S,seg(u,0,.2),'m7a',{type:'solid',x,y:170,r:11,fill:BLUE,label:'不受力',ly:206,tip:'不受力或合力为 0 时，物体做匀速直线运动。'});
 add(S,1,'v7a',carrow(x,170,x+62,170,GREEN,'v','绿色箭头表示速度方向，从运动物体出发。',16,-10));
 const bend=cubicPts([105,380],[270,380],[430,300],[585,250],42);
 const q=ploc(bend,f);
 add(S,seg(u,.28,.45),'bend7',{type:'lines',lines:[bend],color:AMBER,width:3,x:105,y:250,w:480,h:130,tip:'受力后速度方向改变，轨迹变弯。'});
 add(S,seg(u,.25,.45),'m7b',{type:'solid',x:q.x,y:q.y,r:11,fill:ORANGE,tip:'受到侧向合力作用的物体。'});
 if(f>0.03){
  add(S,1,'v7b',carrow(q.x,q.y,q.x+q.ux*56,q.y+q.uy*56,GREEN,'v','速度仍沿轨迹切线。',14,-10));
  add(S,1,'f7b',carrow(q.x,q.y,q.x+10,q.y-62,RED,'F','红色箭头表示物体受到的合力，从受力物体出发。这里合力偏向上方。',-20,-2))}
 add(S,seg(u,.55,.8),'law7',text(340,108,'速度方向要改变 → a ≠ 0 → F合 ≠ 0','th','由牛顿第二定律，加速度不为 0，合力一定不为 0。'));
 add(S,seg(u,.78,1),'q7',text(340,505,'只是“有力”还不够，关键看力的方向与速度方向的关系','tm','下面用磁铁和钢球实验观察。'))});
step(13,'教材实验：钢球在水平面上做直线运动。把磁铁放在运动路线的正前方，吸引力与速度在同一直线上，钢球仍沿直线运动；把磁铁放在旁边，吸引力与速度不在同一直线上，钢球的轨迹就弯向磁铁。',(S,u)=>{
 delList(S,u,['lane7','m7a','v7a','bend7','m7b','v7b','f7b','law7','q7']);
 add(S,seg(u,0,.2),'lane8',{type:'lines',lines:[[[75,150],[620,150]],[[75,365],[620,365]]],color:GRAYC,width:2,x:75,y:150,w:545,h:215,tip:'水平面上的两条运动参考线。'});
 add(S,seg(u,0,.2),'lab8a',text(115,105,'磁铁在正前方','tm','吸引力与速度在同一直线上。'));
 add(S,seg(u,0,.2),'lab8b',text(115,320,'磁铁在旁边','tm','吸引力与速度不在同一直线上。'));
 const f=Math.min(seg(u,.1,.9),.85),x=90+410*f;
 add(S,seg(u,0,.2),'b8a',{type:'solid',x,y:150,r:10,fill:'#94a3b8',tip:'钢球在水平面上向右运动。'});
 add(S,seg(u,.1,.3),'mg8a',{type:'magnet',x:585,y:150,w:70,h:28,tip:'磁铁在钢球运动路线的正前方。'});
 add(S,1,'v8a',carrow(x,150,x+60,150,GREEN,'v','速度方向向右。',14,-12));
 add(S,1,'f8a',carrow(x,150,x+38,150,RED,'F','磁铁对钢球的吸引力指向正前方，与速度在同一直线上。',14,18));
 /* 下面：球轨迹弯向磁铁，磁铁位于曲线内侧。 */
 const bend=cubicPts([90,365],[250,365],[360,405],[505,430],50);
 const p=ploc(bend,f);
 add(S,seg(u,.25,.45),'bend8',{type:'lines',lines:[bend],color:AMBER,width:3,x:90,y:365,w:415,h:65,tip:'钢球轨迹弯向旁边的磁铁。'});
 add(S,seg(u,.22,.42),'b8b',{type:'solid',x:p.x,y:p.y,r:10,fill:'#94a3b8',tip:'钢球受到旁边磁铁的吸引。'});
 add(S,seg(u,.1,.3),'mg8b',{type:'magnet',x:500,y:462,w:76,h:30,label:'磁铁',tip:'磁铁放在运动路线旁边。'});
 add(S,1,'v8b',carrow(p.x,p.y,p.x+p.ux*52,p.y+p.uy*52,GREEN,'v','速度仍沿轨迹切线。',14,-10));
 const mx=500,my=462,dx=mx-p.x,dy=my-p.y,dl=Math.hypot(dx,dy)||1;
 add(S,1,'f8b',carrow(p.x,p.y,p.x+dx/dl*54,p.y+dy/dl*54,RED,'F','吸引力从钢球指向磁铁；它与速度方向不在同一直线上。',-26,-8));
 add(S,seg(u,.72,1),'cc8',text(340,515,'同一直线：轨迹不弯；不在同一直线：轨迹弯曲','th','关键不是“有没有力”，而是合力方向与速度方向的关系。'))});
step(12,'大量事实表明：当物体所受合力的方向与它的速度方向不在同一直线上时，物体做曲线运动。根据牛顿第二定律，加速度方向与合力方向一致，所以也可以说成：加速度方向与速度方向不在同一直线上。',(S,u)=>{
 delList(S,u,['lane8','lab8a','lab8b','b8a','mg8a','v8a','f8a','bend8','b8b','mg8b','v8b','f8b','cc8']);
 add(S,seg(u,0,.25),'ball9',{type:'solid',x:225,y:275,r:15,fill:AMBER,tip:'研究对象，看成质点。'});
 add(S,seg(u,.1,.35),'v9',carrow(225,275,355,275,GREEN,'v','速度 v：沿当前运动方向，从物体出发。',18,-10));
 const ang=(-70+140*Math.sin(u*Math.PI*2))*Math.PI/180;
 const fx=225+115*Math.cos(ang),fy=275+115*Math.sin(ang);
 add(S,seg(u,.3,.55),'f9',carrow(225,275,fx,fy,RED,'F合','合力 F合 的方向在变化演示；只要不是 0° 或 180°，就与速度不在同一直线上。',18,0));
 add(S,seg(u,.48,.72),'a9',carrow(225,275,225+(fx-225)*.72,275+(fy-275)*.72,PURPLE,'a','加速度 a 与合力 F合 方向一致。',16,12));
 add(S,seg(u,.58,.82),'cond9',{type:'bigtext',x:340,y:105,s:'F合 与 v 不共线 → 曲线运动',size:30,tip:'“不共线”指合力方向与速度方向不在同一直线上。'});
 add(S,seg(u,.72,1),'cond9b',text(340,465,'等价说法：a 的方向与 v 的方向不在同一直线上','th','因为 a 与 F合 方向总是一致的。'));
 add(S,seg(u,.82,1),'cond9c',text(340,508,'若 F合 为 0、与 v 同向或反向，轨迹仍是直线','tm','反向力只能改变快慢，不能让轨迹横向弯曲。'))});
step(13,'向斜上方抛出的石子也符合这个条件：石子的速度沿轨迹切线，而重力始终竖直向下；二者不在同一直线上，所以速度方向不断变化，石子沿曲线运动。',(S,u)=>{
 delList(S,u,['ball9','v9','f9','a9','cond9','cond9b','cond9c']);
 const path=cubicPts([95,425],[230,175],[430,160],[590,430],70);
 add(S,seg(u,0,.2),'traj10',{type:'lines',lines:[path],color:GRAYC,width:2.5,dash:true,x:95,y:160,w:495,h:270,tip:'斜抛石子的轨迹示意，忽略空气阻力。'});
 add(S,seg(u,0,.2),'gnd10',{type:'lines',lines:[[[70,450],[630,450]]],color:GRAYC,width:3,x:70,y:450,w:560,h:2,tip:'地面。'});
 const f=seg(u,.08,.82);
 if(f<1){const p=ploc(path,f);
  add(S,1,'stone10',{type:'solid',x:p.x,y:p.y,r:10,fill:'#78716c',tip:'向斜上方抛出的石子。'});
  add(S,1,'v10',carrow(p.x,p.y,p.x+p.ux*58,p.y+p.uy*58,GREEN,'v','速度沿轨迹切线。',15,-9));
  add(S,1,'g10',carrow(p.x,p.y,p.x,p.y+58,RED,'G','重力竖直向下，从石子出发。',18,8))}
 /* 三个固定位置比较 v 与 G */
 [.18,.5,.82].forEach((q,i)=>{const p=ploc(path,q);
  add(S,seg(u,.45+i*.1,.72+i*.1),'fp10'+i,{type:'solid',x:p.x,y:p.y,r:6,fill:BLUE,tip:'轨迹上的一个位置。'});
  add(S,seg(u,.45+i*.1,.72+i*.1),'fv10'+i,carrow(p.x,p.y,p.x+p.ux*52,p.y+p.uy*52,GREEN,'','该点速度沿切线。'));
  add(S,seg(u,.45+i*.1,.72+i*.1),'fg10'+i,carrow(p.x,p.y,p.x,p.y+48,RED,'','该点重力仍竖直向下。'))});
 add(S,seg(u,.78,1),'cc10',text(340,500,'v 沿切线，重力竖直向下；二者不共线 → 曲线运动','th','石子轨迹不断弯向下方，也就是弯向重力一侧。'))});
step(12,'把同一个初速度配上不同方向的合力，结果更直观：合力为零时轨迹是直线；合力偏上，轨迹向上弯；合力偏下，轨迹向下弯。轨迹总是弯向受力的一侧。',(S,u)=>{
 delList(S,u,['traj10','gnd10','stone10','v10','g10','fp100','fp101','fp102','fv100','fv101','fv102','fg100','fg101','fg102','cc10']);
 const x0=105,y0=275;
 const up=cubicPts([x0,y0],[260,275],[405,190],[590,145],46);
 const straight=[[x0,y0],[590,y0]];
 const down=cubicPts([x0,y0],[260,275],[405,360],[590,405],46);
 add(S,seg(u,0,.2),'start11',{type:'solid',x:x0,y:y0,r:10,fill:AMBER,tip:'三个物体从同一点、以同样的初速度出发。'});
 add(S,seg(u,.05,.25),'v11',carrow(x0,y0,x0+78,y0,GREEN,'v₀','三个物体的初速度相同，水平向右。',18,28));
 const f=seg(u,.15,.9);
 const paths=[[up,BLUE,'up11','ub11','F 向上'],[straight,GRAYC,'mid11','mb11','F = 0'],[down,ORANGE,'dn11','db11','F 向下']];
 paths.forEach(([pts,col,pid,bid,nm],i)=>{
  add(S,seg(u,.15+i*.05,.35+i*.05),pid,{type:'lines',lines:[pts],color:col,width:3,x:x0,y:i===0?145:i===1?y0:275,w:485,h:i===1?2:130,tip:nm+'时的运动轨迹。'});
  const p=ploc(pts,f);
  add(S,seg(u,.15+i*.05,.3+i*.05),bid,{type:'solid',x:p.x,y:p.y,r:8,fill:col,tip:nm+'时的运动物体。'})});
 const fu=seg(u,.35,.62),fd=seg(u,.48,.75);
 const pu=ploc(up,f),pd=ploc(down,f);
 add(S,fu,'fu11',carrow(pu.x,pu.y,pu.x,pu.y-58,RED,'F','合力向上，从物体出发；轨迹向上弯。',16,0));
 add(S,fd,'fd11',carrow(pd.x,pd.y,pd.x,pd.y+58,RED,'F','合力向下，从物体出发；轨迹向下弯。',16,0));
 add(S,seg(u,.7,1),'cc11',text(340,505,'轨迹弯向受力的一侧','th','这是由“加速度与合力同向”得到的直观判断。'))});
step(13,'合力并不会把物体突然拉成一条折线。物体每一瞬间的速度仍沿切线，合力产生的加速度让速度方向连续改变；一点一点积累起来，轨迹就平滑地弯向受力一侧。',(S,u)=>{
 delList(S,u,['start11','v11','up11','ub11','mid11','mb11','dn11','db11','fu11','fd11','cc11']);
 const path=cubicPts([90,180],[260,185],[390,300],[585,415],70);
 add(S,seg(u,0,.2),'path12',{type:'lines',lines:[path],color:GRAYC,width:2.5,dash:true,x:90,y:180,w:495,h:235,tip:'恒定向下合力作用下的一条示意轨迹。'});
 const f=seg(u,.08,.9),p=ploc(path,f);
 add(S,seg(u,0,.2),'m12',{type:'solid',x:p.x,y:p.y,r:11,fill:AMBER,tip:'运动物体。'});
 add(S,1,'v12',carrow(p.x,p.y,p.x+p.ux*64,p.y+p.uy*64,GREEN,'v','速度始终沿切线，方向连续改变。',15,-10));
 add(S,1,'f12',carrow(p.x,p.y,p.x,p.y+64,RED,'F合','合力始终向下，从物体出发。',17,8));
 /* 逐渐增加一串“幻影”速度箭头，显示方向连续转动 */
 [.18,.34,.5,.66,.82].forEach((q,i)=>{const qv=ploc(path,q);
  add(S,seg(u,.28+i*.09,.52+i*.09),'ghost12'+i,carrow(qv.x,qv.y,qv.x+qv.ux*48,qv.y+qv.uy*48,GREEN,'','之前位置的速度方向，沿该处切线。'))});
 add(S,seg(u,.65,.9),'cc12',text(340,102,'速度方向连续改变，轨迹就平滑弯曲','th','不是突然折过去，而是每一瞬间都在改变。'));
 add(S,seg(u,.82,1),'cc12b',text(340,505,'加速度方向指向轨迹弯曲的一侧','tm','这里加速度与合力同向，所以轨迹弯向受力一侧。'))});
step(13,'教材还建议做一个“飞镖”：细杆一端固定铁钉，另一端做尾翼。抛出后，飞镖在空中各点的指向就是它在该点的速度方向；插入泥土时的指向，就是落地瞬时的速度方向。',(S,u)=>{
 delList(S,u,['path12','m12','v12','f12','ghost120','ghost121','ghost122','ghost123','ghost124','cc12','cc12b']);
 const path=cubicPts([75,410],[220,165],[430,135],[610,430],80);
 add(S,seg(u,0,.2),'traj13',{type:'lines',lines:[path],color:GRAYC,width:2,dash:true,x:75,y:135,w:535,h:295,tip:'飞镖的曲线轨迹示意。'});
 add(S,seg(u,0,.2),'gnd13',{type:'lines',lines:[[[55,450],[640,450]]],color:GRAYC,width:3,x:55,y:450,w:585,h:2,tip:'地面。'});
 const f=seg(u,.08,.86),p=ploc(path,f),ang=Math.atan2(p.uy,p.ux);
 if(f<1)add(S,1,'dart13',{type:'dart',x:p.x,y:p.y,ang,tip:'飞镖的指向显示该点的速度方向。'});
 else{const q=ploc(path,.985);add(S,1,'dart13',{type:'dart',x:q.x,y:435,ang:Math.atan2(q.uy,q.ux),tip:'飞镖插入泥土时，指向落地瞬时的速度方向。'})}
 [.25,.5,.75].forEach((q,i)=>{const z=ploc(path,q);
  add(S,seg(u,.42+i*.12,.68+i*.12),'gv13'+i,carrow(z.x,z.y,z.x+z.ux*50,z.y+z.uy*50,GREEN,'v','速度沿切线，也与飞镖指向一致。',15,-9));
  add(S,seg(u,.42+i*.12,.68+i*.12),'gp13'+i,{type:'solid',x:z.x,y:z.y,r:4,fill:BLUE,tip:'飞镖经过的位置。'})});
 add(S,seg(u,.78,1),'cc13',text(340,500,'飞镖指向 = 该点速度方向 = 轨迹切线方向','th','这是可以用实物观察曲线运动速度方向的办法。'))});

chapter('3 · 回顾与动手探索');
step(14,'回顾一下：轨迹是曲线的运动叫曲线运动；质点在某一点的速度方向沿轨迹切线，所以曲线运动是变速运动；当合力方向与速度方向不在同一直线上时，物体做曲线运动；轨迹弯向受力的一侧。到下面的实验台亲手调一调。',(S,u)=>{
 delList(S,u,['traj13','gnd13','dart13','gv130','gv131','gv132','gp130','gp131','gp132','cc13']);
 add(S,seg(u,0,.3),'k1',text(340,105,'① 曲线运动：运动轨迹是曲线','th','定义。'));
 add(S,seg(u,.18,.45),'k2',text(340,190,'② 某点速度方向：沿轨迹在这一点的切线','th','砂轮、链球、钢球弯道和飞镖都指向同一结论。'));
 add(S,seg(u,.36,.62),'k3',text(340,275,'③ 曲线运动一定是变速运动，a ≠ 0，F合 ≠ 0','th','速度方向变化也是速度变化。'));
 add(S,seg(u,.54,.78),'k4',text(340,360,'④ F合（或 a）与 v 不在同一直线上 → 曲线运动','th','物体做曲线运动的条件。'));
 add(S,seg(u,.7,.9),'k5',text(340,445,'⑤ 轨迹弯向受力的一侧','th','用力与加速度同向，加速度指向轨迹弯曲的一侧。'));
 add(S,seg(u,.86,1),'k6',text(340,510,'到实验台改变夹角和力的大小，亲自验证什么时候弯、向哪边弯','ts','重点观察 0°、180° 与其他角度的差别。'))});

/* 运动的合成与分解 · 分步导览。状态随时间逐帧重建，坐标统一画在 680×540 画布内。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.2}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="6 6"':''}/>`).join('')}</g>`);
registerType('rect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx||0}" fill="${it.fill}"${it.stroke?` stroke="${it.stroke}" stroke-width="${it.sw||1.5}"`:''}/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,it.lc||'tm'):''}</g>`);
registerType('pathline',(it,T,o,tp)=>`<g${o}${tp}><path d="${it.d}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.2}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="6 6"':''}/></g>`);
/* 直矢量箭头：箭头从 it.x1,it.y1 出发，颜色区分物理量。 */
registerType('mcv',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-Math.min(11,len*.35)*ux,by=it.y2-Math.min(11,len*.35)*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.2}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'ts'):''}</g>`});
/* 竖直玻璃管：x 是管中心，yb 是管底，h 是管长，wy 是红蜡块中心。 */
registerType('tube',(it,T,o,tp)=>{
 const w=34,x0=it.x-w/2,y0=it.yb-it.h;
 return `<g${o}${tp}><rect x="${x0+3}" y="${y0+6}" width="${w-6}" height="${it.h-12}" rx="13" fill="rgba(2,132,199,.12)"/><rect x="${it.x-8}" y="${it.wy-14}" width="16" height="28" rx="7" fill="#dc2626"/><rect x="${x0}" y="${y0}" width="${w}" height="${it.h}" rx="16" fill="none" stroke="#64748b" stroke-width="3"/><line x1="${it.x-12}" y1="${it.wy}" x2="${it.x+12}" y2="${it.wy}" stroke="#991b1b" stroke-width="1.4" opacity=".55"/>${it.label?T(it.x,it.yb+18,it.label,'ts'):''}</g>`},{centered:true});
registerType('swimmer',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y-10}" r="7" fill="${it.fill}"/><line x1="${it.x}" y1="${it.y-3}" x2="${it.x}" y2="${it.y+15}" stroke="${it.fill}" stroke-width="4" stroke-linecap="round"/><line x1="${it.x-8}" y1="${it.y+15}" x2="${it.x+8}" y2="${it.y+15}" stroke="${it.fill}" stroke-width="3" stroke-linecap="round"/></g>`,{centered:true});
registerType('boat',(it,T,o,tp)=>`<g${o}${tp}><path d="M${it.x-34} ${it.y-8} L${it.x-23} ${it.y+13} L${it.x+23} ${it.y+13} L${it.x+34} ${it.y-8} Z" fill="#8a6d4b"/><rect x="${it.x-15}" y="${it.y-27}" width="28" height="18" rx="4" fill="#a08454"/><circle cx="${it.x}" cy="${it.y-38}" r="6" fill="${it.fill||'#7c3aed'}"/></g>`,{centered:true});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" style="font-size:${it.size||40}px;font-weight:700" fill="var(--text)">${it.s}</text>${it.sub?T(it.x,it.y+(it.size||40)*.82,it.sub,'ts'):''}</g>`,{centered:true});

const MC_BLUE='#0284c7',MC_GREEN='#059669',MC_ORANGE='#d97706',MC_RED='#dc2626',MC_PURPLE='#7c3aed',MC_GRAY='#64748b',MC_LIGHT='#94a3b8';
const mcVec=(x1,y1,x2,y2,color,label,tip,lx,ly,width)=>({type:'mcv',x1,y1,x2,y2,color,label,tip,lx,ly,width});
const mcLine=(lines,color,tip,width=2.2,dash=false)=>({type:'lines',lines,color,tip,width,dash,x:0,y:0,w:680,h:540});
const mcRect=(x,y,w,h,fill,tip,rx=0,stroke=null)=>({type:'rect',x,y,w,h,fill,tip,rx,stroke});
const mcClear=(S,u)=>{Object.keys(S).forEach(id=>del(S,seg(u,0,.22),id))};
const mcGrid=(x0,y0,x1,y1,dx,dy)=>{
 const ls=[];for(let x=x0;x<=x1+.1;x+=dx)ls.push([[x,y1],[x,y0]]);for(let y=y0;y<=y1+.1;y+=dy)ls.push([[x0,y],[x1,y]]);return ls};
const mcTube=(x,yb,h,wy,tip,label)=>({type:'tube',x,yb,h,wy,tip,label,w:34,h0:h});
const mcInterp=(x1,y1,x2,y2,f)=>[x1+(x2-x1)*f,y1+(y2-y1)*f];

chapter('1 · 红蜡块实验');
step(12,'人在河中始终保持头朝正前方游向对岸，他会在正对岸到达吗？河水向下游流，人相对水向前游，两个运动同时发生；相对河岸，他往往会偏向下游。先看这个熟悉的问题。',(S,u)=>{
 mcClear(S,u);
 const f=seg(u,.12,.9),sx=170+150*f,sy=390-200*f;
 add(S,seg(u,0,.12),'river',mcRect(45,120,590,320,'rgba(2,132,199,.16)','河水区域。水流方向水平向右。',8));
 add(S,seg(u,0,.12),'banks',mcLine([[[45,120],[635,120]],[[45,440],[635,440]]],MC_GRAY,'上下两条线表示河岸。河宽方向竖直。',3));
 const waves=[];for(let i=0;i<7;i++){const x=55+((i*92+95*u)%590),y=165+(i%3)*78;waves.push([[x,y],[x+42,y]])}
 add(S,seg(u,.05,.18),'flowlines',mcLine(waves,MC_BLUE,'短蓝线随波向右移动，表示河水向下游流动。',2.4));
 if(f>0)add(S,1,'swimtraj',mcLine([[[170,390],[sx,sy]]],MC_ORANGE,'橙色线是人相对河岸已经走过的路径。它偏向下游。',2.6,true));
 add(S,seg(u,.08,.2),'swimmer',{type:'swimmer',x:sx,y:sy,fill:MC_PURPLE,tip:'游泳的人。画面中的人相对水朝正前方游，同时被水流带向下游。'});
 if(u>.48){
  add(S,seg(u,.48,.65),'vswim',mcVec(sx,sy,sx,sy-80,MC_GREEN,'v人','绿色箭头：人相对水的速度，方向朝正前方，从人出发。',10,-2));
  add(S,seg(u,.58,.75),'vwater',mcVec(sx,sy,sx+60,sy,MC_BLUE,'v水','蓝色箭头：水相对河岸的速度，从人所在位置出发，便于合成。',8,-10));
  add(S,seg(u,.74,.92),'vres',mcVec(sx,sy,sx+60,sy-80,MC_ORANGE,'v','橙色箭头：人相对河岸的合速度，由两个分速度合成。',12,6));
 }
 add(S,seg(u,.72,1),'q1',text(340,58,'两个运动同时发生时，实际运动怎样确定？','th','这正是运动的合成与分解要回答的问题。'));
});
step(12,'现在看教材的演示实验：玻璃管中注满清水，放入红蜡块。把玻璃管倒置后，红蜡块先短暂加速，随后大致沿玻璃管匀速上升；管不动时，匀速阶段相对黑板只做竖直向上的匀速直线运动。',(S,u)=>{
 mcClear(S,u);
 const f=seg(u,.12,.9),wy=398-246*f;
 add(S,seg(u,0,.15),'board',mcRect(90,66,500,404,'rgba(100,116,139,.06)','黑板背景。本实验中“相对黑板”就是相对这个固定背景。',8,'#94a3b8'));
 add(S,seg(u,.05,.2),'tube',mcTube(340,430,330,wy,'竖直玻璃管，里面注满清水。管静止不动。','玻璃管静止'));
 add(S,seg(u,.08,.22),'waxnote',text(430,wy,'红蜡块','tm','红色小圆柱是蜡块，密度略小于水。'));
 const ticks=[[[270,110],[270,430]]];for(let y=110;y<=430;y+=32)ticks.push([[270,y],[282,y]]);
 add(S,seg(u,.1,.25),'ruler',mcLine(ticks,MC_GRAY,'刻度尺用来观察相等时间内的上升距离。',2));
 add(S,seg(u,.18,.32),'rulerl',text(246,95,'刻度尺','ts','教材实验中在玻璃管旁竖立刻度尺。'));
 add(S,seg(u,.32,.55),'vyarr',mcVec(340,wy,340,wy-58,MC_GREEN,'vy','绿色箭头：蜡块沿玻璃管向上的速度，从蜡块出发。管静止时这就是它相对黑板的运动。',12,2));
 if(f>.12){
  const pts=[];for(let k=0;k<=4;k++){const yy=398-246*Math.min(f,k/4);pts.push([[316,yy],[324,yy]])}
  add(S,1,'equalsp',mcLine(pts,MC_RED,'左侧短红标记表示相等时间间隔的位置。间距大致相等，说明上升速度大致不变。',2));
 }
 add(S,seg(u,.66,1),'eq2',text(340,492,'管不动：蜡块只做竖直向上的匀速直线运动','th','这是第一个分运动。'));
});
step(13,'接着，在蜡块匀速上升的同时，把玻璃管贴着黑板沿水平方向向右匀速移动。以黑板为背景看，蜡块不再竖直上升，而是向右上方运动。',(S,u)=>{
 mcClear(S,u);
 const f=seg(u,.1,.92),cx=190+210*f,wy=398-250*f;
 add(S,seg(u,0,.14),'board',mcRect(70,55,540,420,'rgba(100,116,139,.06)','黑板背景。玻璃管贴着黑板水平移动。',8,'#94a3b8'));
 add(S,seg(u,.04,.16),'grid',mcLine(mcGrid(100,90,580,430,80,68),MC_LIGHT,'浅灰网格只帮助观察位置变化，不是坐标轴刻度。',.8));
 add(S,seg(u,.05,.16),'ghost',mcRect(173,100,34,330,'rgba(2,132,199,.03)','半透明轮廓表示玻璃管的初始位置。',16,'#94a3b8'));
 if(f>0)add(S,1,'traj3',mcLine([[[190,398],[cx,wy]]],MC_ORANGE,'橙色线：以黑板为背景看到的蜡块轨迹。',3));
 add(S,seg(u,.04,.16),'tube',mcTube(cx,430,330,wy,'玻璃管向右匀速移动；蜡块沿管向上匀速运动。'));
 if(u>.48){
  add(S,seg(u,.48,.64),'vx3',mcVec(cx,wy,cx+70,wy,MC_BLUE,'vx','蓝色箭头：蜡块随玻璃管向右的水平分速度，从蜡块中心出发。',8,16));
  add(S,seg(u,.58,.74),'vy3',mcVec(cx,wy,cx,wy-83,MC_GREEN,'vy','绿色箭头：蜡块沿管向上的竖直分速度，也从蜡块中心出发。',-34,0));
  add(S,seg(u,.74,.92),'v3',mcVec(cx,wy,cx+70,wy-83,MC_ORANGE,'v','橙色箭头：蜡块相对黑板的速度方向，由水平、竖直两个分运动共同决定，也从蜡块中心出发。',12,8));
 }
 add(S,seg(u,.78,1),'obs3',text(340,505,'向上运动 + 向右运动 同时进行 → 向右上方运动','th','两个运动发生在同一段时间里。'));
});

chapter('2 · 用坐标定量研究');
step(12,'要定量研究，先建立平面直角坐标系：以蜡块开始匀速运动的位置为原点 O，水平向右为 x 轴正方向，竖直向上为 y 轴正方向。任一时刻的位置，用坐标 x、y 同时描述。',(S,u)=>{
 mcClear(S,u);
 const ox=150,oy=430,tt=4*seg(u,.18,.9),px=ox+85*tt,py=oy-70*tt;
 add(S,seg(u,0,.16),'grid4',mcLine(mcGrid(150,110,600,430,85,70),MC_LIGHT,'浅灰网格中，向右是 x 正方向，向上是 y 正方向。',.8));
 add(S,seg(u,.05,.18),'xax',mcVec(150,430,610,430,MC_GRAY,'x','x 轴水平向右。箭头从原点 O 出发。',-8,18));
 add(S,seg(u,.05,.18),'yax',mcVec(150,430,150,72,MC_GRAY,'y','y 轴竖直向上。箭头从原点 O 出发。',8,0));
 add(S,seg(u,.1,.2),'olab',text(132,450,'O','tm','原点：蜡块开始匀速运动的位置。'));
 if(tt>0){
  add(S,1,'xmove',mcVec(ox,oy,px,oy,MC_BLUE,'x=vx·t','蓝色箭头：同一时刻的水平位移 x，从原点出发。',-4,20));
  add(S,1,'ymove',mcVec(ox,oy,ox,py,MC_GREEN,'y=vy·t','绿色箭头：同一时刻的竖直位移 y，从原点出发。',-58,18));
  add(S,1,'proj4',mcLine([[[px,oy],[px,py]],[[ox,py],[px,py]]],MC_LIGHT,'虚线表示从坐标轴读出这个点的 x 坐标和 y 坐标。',1.6,true));
  add(S,1,'pt4',{type:'solid',x:px,y:py,r:8,fill:MC_RED,tip:'红点是该时刻蜡块的位置。x、y 是同一个时刻的坐标。'});
 }
 add(S,seg(u,.56,.82),'eqx',text(558,116,'x = vx·t','th','水平方向：匀速运动。'));
 add(S,seg(u,.68,.9),'eqy',text(558,158,'y = vy·t','th','竖直方向：匀速运动。'));
 add(S,seg(u,.82,1),'same4',text(558,238,'两个式子里的 t 是同一个时刻','tm','这就是同时性在坐标式中的体现。'));
});
step(12,'由 x=vx·t、y=vy·t 消去时间 t，可得 y=(vy/vx)·x。vx 和 vy 都是常量，所以轨迹是一条过原点的直线；速度比决定这条直线的倾斜程度。',(S,u)=>{
 mcClear(S,u);
 const ox=130,oy=430,f=seg(u,.12,.88),tt=4.6*f,px=ox+85*tt,py=oy-70*tt;
 add(S,seg(u,0,.16),'grid5',mcLine(mcGrid(130,90,590,430,85,70),MC_LIGHT,'坐标网格。相邻竖线、横线间距分别表示相同的 x、y 间隔。',.8));
 add(S,seg(u,.04,.16),'xax5',mcVec(130,430,612,430,MC_GRAY,'x','x 轴。',-6,18));
 add(S,seg(u,.04,.16),'yax5',mcVec(130,430,130,66,MC_GRAY,'y','y 轴。',8,0));
 add(S,seg(u,.08,.2),'oline5',mcLine([[[130,430],[521,108]]],MC_LIGHT,'完整的运动轨迹：过原点的一条直线。',1.8,true));
 if(tt>0){
  add(S,1,'trace5',mcLine([[[130,430],[px,py]]],MC_ORANGE,'橙色部分是蜡块已经走过的轨迹。',4));
  add(S,1,'pt5',{type:'solid',x:px,y:py,r:8,fill:MC_RED,tip:'红点是蜡块当前位置。'});
 }
 for(let k=1;k<=4;k++)add(S,seg(u,.28+k*.08,.4+k*.08),'mark5'+k,{type:'solid',x:130+85*k,y:430-70*k,r:5,fill:MC_PURPLE,tip:'相等时间间隔的位置。因为两个方向都匀速，这些点等距落在同一直线上。'});
 add(S,seg(u,.38,.62),'elim5',text(510,250,'消去 t','tm','由 t=x/vx 代入 y=vy·t。'));
 add(S,seg(u,.55,.82),'eq5',{type:'bigtext',x:510,y:300,s:'y = (vy/vx)·x',size:24,tip:'教材推导的轨迹方程。vx、vy 都是常量。'});
 add(S,seg(u,.76,1),'conc5',text(340,494,'vy/vx 是常量 → 轨迹是过原点的直线','th','速度比越大，直线越陡；速度比越小，直线越平。'));
});
step(13,'速度同样可以合成：水平分速度 vx 和竖直分速度 vy 互相垂直，按矢量运算法则构成矩形；对角线就是合速度 v。大小用勾股定理，方向用 tanθ=vy/vx 确定。',(S,u)=>{
 mcClear(S,u);
 const ox=115,oy=410,vx=280,vy=220,ex=ox+vx,ey=oy-vy;
 add(S,seg(u,.05,.18),'orig6',{type:'solid',x:ox,y:oy,r:6,fill:MC_GRAY,tip:'速度矢量图的起点。三个速度矢量都按同一比例绘制。'});
 add(S,seg(u,.12,.36),'vx6',mcVec(ox,oy,ex,oy,MC_BLUE,'vx','蓝色箭头：水平分速度，从同一起点出发。',-4,20));
 add(S,seg(u,.28,.52),'vy6',mcVec(ox,oy,ox,ey,MC_GREEN,'vy','绿色箭头：竖直分速度，也从同一起点出发。',10,0));
 add(S,seg(u,.48,.68),'rect6',mcLine([[[ex,oy],[ex,ey]],[[ox,ey],[ex,ey]]],MC_LIGHT,'虚线补成矩形。两个分速度是邻边，合速度是对角线。',1.7,true));
 add(S,seg(u,.62,.86),'v6',mcVec(ox,oy,ex,ey,MC_ORANGE,'v','橙色箭头：合速度，是矩形的对角线，从同一起点出发。',12,8));
 add(S,seg(u,.68,.86),'ang6',{type:'pathline',d:`M${ox+70} ${oy} A70 70 0 0 0 ${ox+55} ${oy-43}`,color:MC_PURPLE,width:2,tip:'θ 是合速度与 x 轴正方向的夹角。'});
 add(S,seg(u,.72,.9),'angl6',text(ox+92,oy-45,'θ','tm','合速度方向角。'));
 add(S,seg(u,.72,.9),'mag6',text(500,142,'v = √(vx² + vy²)','th','垂直分速度用勾股定理求合速度大小。'));
 add(S,seg(u,.82,1),'tan6',text(500,196,'tanθ = vy/vx','th','方向由两个分速度的比值决定。'));
 add(S,seg(u,.88,1),'rule6',text(340,492,'分速度 → 合速度：矢量合成 · 合速度 → 分速度：矢量分解','tm','互为逆过程，都遵从矢量运算法则。'));
});

chapter('3 · 合运动与分运动');
step(13,'教材把蜡块沿玻璃管向上的运动、随玻璃管向右的运动叫作分运动；把蜡块相对黑板向右上的运动叫作合运动。三者对应同一物体在同一段时间内的运动。',(S,u)=>{
 mcClear(S,u);
 const ox=135,oy=430;
 add(S,seg(u,0,.2),'def7a',text(340,72,'分运动：沿管向上运动 + 随管向右运动','th','两个分运动共同构成实际看到的运动。'));
 add(S,seg(u,.12,.32),'def7b',text(340,112,'合运动：蜡块相对黑板向右上方的运动','th','合运动不是另外一个物体的运动。'));
 add(S,seg(u,.2,.34),'xax7',mcVec(135,430,560,430,MC_GRAY,'x','x 轴。',-6,18));
 add(S,seg(u,.2,.34),'yax7',mcVec(135,430,135,145,MC_GRAY,'y','y 轴。',8,0));
 add(S,seg(u,.24,.38),'diag7',mcLine([[[135,430],[495,160]]],MC_ORANGE,'合运动轨迹。',2.4,true));
 for(let k=1;k<=3;k++){
  const ap=seg(u,.3+k*.12,.42+k*.12),x=ox+90*k,y=oy-68*k;
  add(S,ap,'hx7'+k,{type:'solid',x,y:oy,r:5,fill:MC_BLUE,tip:'蓝点：只有水平分运动时，在这一时刻到达的位置。'});
  add(S,ap,'vy7'+k,{type:'solid',x:ox,y,r:5,fill:MC_GREEN,tip:'绿点：只有竖直分运动时，在同一时刻到达的位置。'});
  add(S,ap,'pp7'+k,{type:'solid',x,y,r:7,fill:MC_ORANGE,tip:'橙点：合运动在同一时刻的位置。水平、竖直坐标分别等于两个分运动的位移。'});
  add(S,ap,'link7'+k,mcLine([[[x,oy],[x,y]],[[ox,y],[x,y]]],MC_LIGHT,'虚线把同一时刻的两个分位移与合位置联系起来。',1.2,true));
 }
 add(S,seg(u,.76,1),'legend7a',text(578,230,'蓝：水平','ts','水平分运动。'));
 add(S,seg(u,.76,1),'legend7b',text(578,270,'绿：竖直','ts','竖直分运动。'));
 add(S,seg(u,.76,1),'legend7c',text(578,310,'橙：合运动','ts','相对黑板的合运动。'));
 add(S,seg(u,.82,1),'same7',text(340,500,'同一时刻：两个分运动和合运动彼此对应','th','同时性是分析运动合成与分解的前提。'));
});
step(13,'两个分运动彼此独立：管是否水平移动，不改变蜡块沿管上升的快慢；蜡块是否上升，也不改变管水平移动的快慢。两个分运动共同产生的效果，和合运动的效果相同。',(S,u)=>{
 mcClear(S,u);
 add(S,seg(u,0,.18),'ind8',text(340,62,'独立性：各分运动按自己的规律进行，互不干扰','th','这里比较相同时间后的位置。'));
 add(S,seg(u,.08,.22),'tube8a',mcTube(170,305,190,183,'左边：玻璃管不动，蜡块只沿管上升。','管不动'));
 add(S,seg(u,.08,.22),'tube8b',mcTube(462,305,190,183,'右边：玻璃管向右动，蜡块沿管上升的快慢仍相同。','管向右动'));
 add(S,seg(u,.18,.34),'ghost8',mcRect(343,115,34,190,'rgba(2,132,199,.035)','半透明轮廓：右侧玻璃管原来的位置。',16,'#94a3b8'));
 add(S,seg(u,.26,.44),'up8a',mcVec(170,196,170,140,MC_GREEN,'','左管中蜡块的竖直分运动。',0,0,3));
 add(S,seg(u,.26,.44),'up8b',mcVec(462,196,462,140,MC_GREEN,'','右管中蜡块的竖直分运动。两箭头一样长。',0,0,3));
 add(S,seg(u,.34,.52),'right8',mcVec(360,337,462,337,MC_BLUE,'管的位移','蓝色箭头：玻璃管在同一时间内的水平位移。',-2,16));
 add(S,seg(u,.52,.68),'indnote8',text(340,384,'竖直上升高度相同 · 水平移动互不影响','tm','这就是分运动的独立性。'));
 add(S,seg(u,.64,.78),'ox8',{type:'solid',x:168,y:472,r:6,fill:MC_GRAY,tip:'等效性示意：从同一起点看两个分位移与合位移。'});
 add(S,seg(u,.66,.8),'ex8',mcVec(168,472,270,472,MC_BLUE,'','水平分位移。',0,0,3));
 add(S,seg(u,.7,.84),'ey8',mcVec(168,472,168,410,MC_GREEN,'','竖直分位移。',0,0,3));
 add(S,seg(u,.78,.94),'er8',mcVec(168,472,270,410,MC_ORANGE,'','合位移：对角线，效果等同于两个分位移共同作用。',0,0,3.5));
 add(S,seg(u,.84,1),'eq8',text(430,455,'两个分运动共同的效果 = 合运动的效果','th','这就是等效性。'));
});
step(13,'由分运动求合运动叫作运动的合成；由合运动求分运动叫作运动的分解。因为位移、速度都是矢量，所以运动的合成与分解遵从矢量运算法则，也就是平行四边形定则。',(S,u)=>{
 mcClear(S,u);
 add(S,seg(u,.02,.18),'big9a',{type:'bigtext',x:170,y:118,s:'分运动 → 合运动',size:27,tip:'这个过程叫运动的合成。'});
 add(S,seg(u,.18,.34),'big9b',text(170,168,'运动的合成','th','已知两个分运动，求实际合运动。'));
 add(S,seg(u,.34,.5),'big9c',{type:'bigtext',x:510,y:118,s:'合运动 → 分运动',size:27,tip:'这个过程叫运动的分解。'});
 add(S,seg(u,.5,.66),'big9d',text(510,168,'运动的分解','th','已知合运动，按需要分成两个分运动。'));
 const ox=250,oy=410,vx=135,vy=105;
 add(S,seg(u,.58,.74),'pvx9',mcVec(ox,oy,ox+vx,oy,MC_BLUE,'vx','一个分速度。',0,18));
 add(S,seg(u,.64,.8),'pvy9',mcVec(ox,oy,ox,oy-vy,MC_GREEN,'vy','另一个分速度。',10,0));
 add(S,seg(u,.7,.86),'prect9',mcLine([[[ox+vx,oy],[ox+vx,oy-vy]],[[ox,oy-vy],[ox+vx,oy-vy]]],MC_LIGHT,'补成平行四边形；互相垂直时就是矩形。',1.6,true));
 add(S,seg(u,.78,.94),'pv9',mcVec(ox,oy,ox+vx,oy-vy,MC_ORANGE,'v','对角线表示合速度。',12,6));
 add(S,seg(u,.86,1),'rule9',text(340,500,'位移、速度、加速度都是矢量：合成与分解都按平行四边形定则','tm','这是矢量运算，不是把大小直接相加。'));
});

chapter('4 · 例题与推广');
step(14,'教材例题：自动扶梯与水平面成 30°，前进速度 0.76 m/s；甲站在扶梯上不动，乙在步行楼梯上每秒上两个台阶，每级高 0.15 m。比较竖直分速度，就能判断谁先到楼上。',(S,u)=>{
 mcClear(S,u);
 const x1=75,y1=390,x2=387,y2=210,f=seg(u,.12,.84),[pxx,pyy]=mcInterp(x1,y1,x2,y2,f);
 add(S,seg(u,0,.15),'floor10',mcLine([[[65,390],[460,390]],[[387,210],[470,210]]],MC_GRAY,'两条水平线分别表示楼下和楼上。竖直高度是 4.56 m。',2.5));
 const stair=[[[x1,y1],[x2,y2]]];for(let k=0;k<12;k++){const[ax,ay]=mcInterp(x1,y1,x2,y2,k/12);stair.push([[ax-8,ay],[ax+8,ay]])}
 add(S,seg(u,.05,.18),'esc10',mcLine(stair,MC_PURPLE,'自动扶梯，倾角 30°。甲站在扶梯上不动，随扶梯沿斜面向上，动画走完全程。',4));
 add(S,seg(u,.1,.22),'per10',{type:'swimmer',x:pxx,y:pyy,fill:MC_PURPLE,tip:'甲站在自动扶梯上不动。动画中甲从楼下一直运动到楼上。'});
 if(u>.34){
  const ux=(x2-x1)/Math.hypot(x2-x1,y2-y1),uy=(y2-y1)/Math.hypot(x2-x1,y2-y1),vl=92;
  const vx2=pxx+ux*vl,vy2=pyy+uy*vl;
  add(S,seg(u,.34,.52),'vesc10',mcVec(pxx,pyy,vx2,vy2,MC_ORANGE,'v甲','甲的速度沿扶梯方向，从甲出发，大小是 0.76 m/s。',12,-25,3));
  add(S,seg(u,.46,.64),'hcomp10',mcVec(pxx,pyy,pxx+vl*Math.cos(Math.PI/6),pyy,MC_BLUE,'','水平分速度，从甲出发。',0,0,2.5));
  add(S,seg(u,.52,.72),'vcomp10',mcVec(pxx,pyy,pxx,pyy-vl/2,MC_GREEN,'v甲y','竖直分速度：v甲y=v甲·sin30°，大小是 0.38 m/s。',-48,0,3));
  add(S,seg(u,.58,.78),'vproj10',mcLine([[[pxx,pyy-vl/2],[vx2,vy2]],[[pxx+vl*Math.cos(Math.PI/6),pyy],[vx2,vy2]]],MC_LIGHT,'虚线把两个分速度的末端与合速度末端连起来。',1.3,true));
 }
 add(S,seg(u,.5,.66),'walkcard10',mcRect(472,285,160,135,'rgba(5,150,105,.06)','乙在步行楼梯上的示意。这个局部图不与左图共用长度比例，只帮助看清乙也在向上运动。',12,'#94a3b8'));
 const wp=[[493,386]];for(let k=1;k<=6;k++){const nx=493+117*k/6,oyy=386-75*(k-1)/6,ny=386-75*k/6;wp.push([nx,oyy],[nx,ny])}
 add(S,seg(u,.54,.7),'walkstair10',mcLine([wp],MC_GREEN,'步行楼梯示意。乙每秒上两个台阶。',3));
 const bf=.30/.38*f,[bxx,byy]=mcInterp(493,386,610,311,bf);
 add(S,seg(u,.58,.74),'personb10',{type:'swimmer',x:bxx,y:byy,fill:MC_GREEN,tip:'乙在步行楼梯上向上走。甲到达楼上时，乙的竖直高度还更低。'});
 add(S,seg(u,.62,.78),'blab10',text(552,407,'乙在步行楼梯上','ts','简化示意，不与左侧扶梯共用比例。'));
 add(S,seg(u,.58,.76),'calc10a',text(552,105,'甲：vy=0.76·sin30°','tm','竖直分速度。'));
 add(S,seg(u,.66,.82),'calc10b',text(552,143,'= 0.38 m/s','th','甲的竖直分速度。'));
 add(S,seg(u,.72,.86),'calc10c',text(552,190,'乙：vy=2×0.15','tm','每秒上两个台阶，每级高 0.15 m。'));
 add(S,seg(u,.78,.9),'calc10d',text(552,226,'= 0.30 m/s','th','乙的竖直分速度。'));
 add(S,seg(u,.86,1),'result10',text(340,500,'0.38 > 0.30，甲先到；t甲 = 4.56/0.38 = 12 s','th','竖直位移相同，比较竖直分速度即可。'));
});
step(14,'再看教材的汽艇练习：汽艇以 18 km/h 沿垂直于河岸方向行驶，河宽 500 m；若水流速度是 3.6 km/h，垂直渡河的分运动不受影响，所以渡河时间仍是 100 s，但汽艇会被冲向下游 100 m。',(S,u)=>{
 mcClear(S,u);
 const f=seg(u,.1,.88),bx=180+46*f,by=380-230*f;
 add(S,seg(u,0,.14),'river11',mcRect(58,138,390,254,'rgba(2,132,199,.16)','河水区域。流向水平向右，河宽方向竖直。',8));
 add(S,seg(u,.03,.14),'banks11',mcLine([[[58,138],[448,138]],[[58,392],[448,392]]],MC_GRAY,'两岸。图中竖直距离按河宽 500 m 缩小绘制。',2.8));
 const wl=[];for(let i=0;i<5;i++){const x=70+((i*83+80*u)%370),y=180+(i%3)*58;wl.push([[x,y],[x+36,y]])}
 add(S,seg(u,.08,.18),'water11',mcLine(wl,MC_BLUE,'短蓝线表示水流方向。',2.2));
 add(S,seg(u,.12,.24),'direct11',mcLine([[[180,380],[180,150]]],MC_LIGHT,'灰色虚线：若没有水流，汽艇垂直渡河的路径。',2,true));
 if(f>0)add(S,1,'actual11',mcLine([[[180,380],[bx,by]]],MC_ORANGE,'橙色线：有水流时汽艇相对河岸的实际路径。',3));
 add(S,seg(u,.08,.2),'boat11',{type:'boat',x:bx,y:by,fill:MC_PURPLE,tip:'汽艇。船头朝向正对岸，水流把它带向下游；动画中汽艇走完整个渡河过程。'});
 if(u>.5){
  add(S,seg(u,.5,.66),'vb11',mcVec(bx,by,bx,by-100,MC_GREEN,'5 m/s','绿色箭头：汽艇相对水垂直于河岸的速度，从汽艇出发，大小是 5 m/s。',-70,10,3.5));
  add(S,seg(u,.58,.74),'vw11',mcVec(bx,by,bx+20,by,MC_BLUE,'1 m/s','蓝色箭头：水流速度，也从汽艇出发。它与绿色箭头按同一比例绘制，所以长度只有绿色箭头的五分之一。',8,18,3.5));
  add(S,seg(u,.7,.86),'vr11',mcVec(bx,by,bx+20,by-100,MC_ORANGE,'v','橙色箭头：汽艇相对河岸的合速度，是两个分速度合成的对角线。',12,-8,3));
 }
 add(S,seg(u,.45,.64),'calc11a',text(565,120,'18 km/h = 5 m/s','tm','垂直河岸的分速度。'));
 add(S,seg(u,.55,.72),'calc11b',text(565,164,'t = 500/5 = 100 s','th','河宽除以垂直分速度。'));
 add(S,seg(u,.68,.84),'calc11c',text(565,214,'3.6 km/h = 1 m/s','tm','水流速度。'));
 add(S,seg(u,.78,.92),'calc11d',text(565,256,'偏移 = 1×100 = 100 m','th','下游方向的位移。'));
 add(S,seg(u,.88,1),'conc11',text(340,500,'渡河时间由垂直河岸的分运动决定，水流只增加下游偏移','tm','这是分运动独立性的直接应用。'));
});
step(14,'如果玻璃管水平向右匀加速移动，而蜡块仍沿管匀速上升，轨迹就不再是直线。用教材练习的数据：每秒上升 10 cm；每 1 s 内的水平位移依次为 4、12、20、28 cm，描出的点落在一条弯曲轨迹上。',(S,u)=>{
 mcClear(S,u);
 const ox=130,oy=430;
 add(S,seg(u,0,.16),'xax12',mcVec(130,430,610,430,MC_GRAY,'x/cm','x 表示蜡块随玻璃管通过的水平位移。',-20,18));
 add(S,seg(u,0,.16),'yax12',mcVec(130,430,130,84,MC_GRAY,'y/cm','y 表示蜡块在竖直方向的位移。',-28,0));
 const curve=[];for(let i=0;i<=32;i++){const yy=i/32*40,xx=.04*yy*yy;curve.push([ox+5*xx,oy-6*yy])}
 add(S,seg(u,.12,.28),'curve12',mcLine([curve],MC_ORANGE,'根据每秒位置描出的平滑轨迹。水平方向匀加速、竖直方向匀速时，轨迹弯曲。',3));
 const xs=[0,4,16,36,64],ys=[0,10,20,30,40];
 for(let k=1;k<=4;k++){
  const ap=seg(u,.22+k*.12,.34+k*.12),px=ox+5*xs[k],py=oy-6*ys[k];
  add(S,ap,'pt12'+k,{type:'solid',x:px,y:py,r:7,fill:MC_RED,tip:`t=${k} s 时的位置。坐标按教材练习数据缩放到画布。`});
  add(S,ap,'lab12'+k,text(px+24,py-5,`t=${k}`,'ts','相等时间间隔的位置。'));
  add(S,ap,'proj12'+k,mcLine([[[px,oy],[px,py]],[[ox,py],[px,py]]],MC_LIGHT,'虚线用于读出这一点的 x、y 坐标。',1,true));
 }
 const segx=[[4,16,'12'],[16,36,'20'],[36,64,'28']];
 segx.forEach(([a,b,s],i)=>add(S,seg(u,.58+i*.08,.72+i*.08),'dx12'+i,text(ox+5*(a+b)/2,458+(i%2)*17,'+'+s,'ts','相邻 1 s 内的水平位移，单位 cm。数值越来越大。')));
 add(S,seg(u,.52,.68),'dy12',text(83,310,'每 1 s 上升 10 cm','ts','竖直方向的相等时间位移相同。'));
 add(S,seg(u,.72,.9),'firstdx',text(140,475,'+4','ts','第 1 s 的水平位移是 4 cm。'));
 add(S,seg(u,.84,1),'conc12',text(340,500,'本例 x∝t²、y∝t，消去 t 得 x∝y² → 轨迹弯曲','th','运动合成与分解的方法，对分运动是变速运动的情况也适用。'));
});

chapter('5 · 回顾');
step(14,'回顾一下：蜡块相对黑板的运动是合运动，沿管上升和随管平移是分运动；各分运动同时进行、彼此独立，合运动与分运动的总效果相同。运动的合成与分解遵从矢量运算法则。到下面亲手调一调两个分运动。',(S,u)=>{
 mcClear(S,u);
 add(S,seg(u,0,.18),'kc1',mcRect(55,66,270,145,'rgba(2,132,199,.055)','回顾卡片：合运动与分运动。',12,'#94a3b8'));
 add(S,seg(u,.04,.24),'k1a',text(190,103,'① 合运动与分运动','th','沿管上升、随管平移是分运动；相对黑板向右上运动是合运动。'));
 add(S,seg(u,.1,.3),'k1b',text(190,145,'分运动：沿管上升 + 随管平移','tm','两个分运动共同构成合运动。'));
 add(S,seg(u,.16,.36),'k1c',text(190,180,'合运动：相对黑板向右上','tm','以黑板为参考系看到的运动。'));
 add(S,seg(u,.2,.38),'kc2',mcRect(355,66,270,145,'rgba(5,150,105,.055)','回顾卡片：同时性、独立性、等效性。',12,'#94a3b8'));
 add(S,seg(u,.24,.44),'k2a',text(490,103,'② 同时 · 独立 · 等效','th','同一段时间内发生；分运动互不干扰；总效果相同。'));
 add(S,seg(u,.3,.5),'k2b',text(490,145,'同时进行 · 互不干扰','tm','两个分运动使用同一个时间。'));
 add(S,seg(u,.36,.56),'k2c',text(490,180,'分运动总效果 = 合运动效果','tm','这是等效性。'));
 add(S,seg(u,.42,.6),'kc3',mcRect(55,260,270,150,'rgba(217,119,6,.055)','回顾卡片：定量关系。',12,'#94a3b8'));
 add(S,seg(u,.46,.64),'k3a',text(190,297,'③ 定量关系','th','两个分运动都匀速时，轨迹是直线。'));
 add(S,seg(u,.52,.7),'k3b',text(190,340,'x = vx·t，y = vy·t','tm','位置随时间变化。'));
 add(S,seg(u,.58,.76),'k3c',text(190,376,'v = √(vx² + vy²)','tm','垂直分速度用勾股定理合成。'));
 add(S,seg(u,.62,.78),'kc4',mcRect(355,260,270,150,'rgba(124,58,237,.055)','回顾卡片：矢量法则。',12,'#94a3b8'));
 add(S,seg(u,.66,.84),'k4a',text(490,297,'④ 矢量运算法则','th','位移、速度、加速度都是矢量。'));
 add(S,seg(u,.72,.9),'k4b',text(490,340,'合成与分解：平行四边形定则','tm','不是把大小直接相加。'));
 add(S,seg(u,.78,.94),'k4c',text(490,376,'方向同样重要','tm','方向由分量的比值决定。'));
 add(S,seg(u,.86,1),'k5',text(340,482,'到实验台调节 vx 和 vy，观察轨迹、合速度大小和方向','ts','动手改变参数，比只看公式更容易形成直觉。'));
});

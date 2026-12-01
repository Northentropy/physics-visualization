/* 带电粒子在匀强磁场中的运动 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function mcHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('mcLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1)===k?a:p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=mcHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('mcArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':mcHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('mcCharge',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':it.q>0?'#dc2626':'#64748b';
 const sign=it.q<0?'−':it.q>0?'+':'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r*2}" fill="${fill}" opacity=".11"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${sign?`<text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${sign}</text>`:''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
});
registerType('mcCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('mcZField',(it,T,o,tp)=>{
 const out=it.out!==false;
 let s=`<g${o}${tp}>`;
 for(const p of it.points){
  const x=p[0],y=p[1];
  s+=out?`<circle cx="${x}" cy="${y}" r="${it.r||4}" fill="${it.color}"/>`:`<path d="M${x-5} ${y-5} L${x+5} ${y+5} M${x+5} ${y-5} L${x-5} ${y+5}" stroke="${it.color}" stroke-width="${it.width||2}" stroke-linecap="round"/>`;
 }
 return s+`</g>`;
});
registerType('mcCircle',(it,T,o,tp)=>{
 let s=`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}"${it.dash!==false?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>`;
 if(it.center)s+=`<circle cx="${it.x}" cy="${it.y}" r="3" fill="${it.color}"/>`;
 return s+'</g>';
});
registerType('mcArcArrow',(it,T,o,tp)=>{
 // 沿圆弧的转向箭头：cx,cy,r，从 a0 到 a1（数学角，y 向上为正，屏幕上自动翻转）
 const n=26,pts=[];
 for(let i=0;i<=n;i++){const a=it.a0+(it.a1-it.a0)*i/n;pts.push([it.cx+it.r*Math.cos(a),it.cy-it.r*Math.sin(a)])}
 let s=`<g${o}${tp}><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.6}" stroke-linecap="round"/>`;
 const e=pts[pts.length-1],b=pts[pts.length-2];
 s+=mcHead(e[0],e[1],Math.atan2(e[1]-b[1],e[0]-b[0]),it.color,7);
 return s+'</g>';
});

const MC_POS='#dc2626',MC_NEG='#2563eb',MC_B='#0891b2',MC_FORCE='#ea580c',MC_V='#7c3aed',MC_GREEN='#059669',MC_GRAY='#64748b',MC_AMBER='#d97706';
const mcWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const mcText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mcCard=(x,y,w,h,rows,tip='')=>({type:'mcCard',x,y,w,h,rows,tip});
const mcArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'mcArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mcCharge=(x,y,r,q,label,tip,lx,ly)=>({type:'mcCharge',x,y,r,q,label,tip,lx,ly});
const mcLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'mcLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const mcZ=(points,out=true,color=MC_B,tip='')=>({type:'mcZField',points,out,color,tip,x:0,y:0,w:680,h:540});
const mcCircle=(x,y,r,color,width=2.5,tip='',center=false,dash=true)=>({type:'mcCircle',x,y,r,color,width,tip,center,dash,x2:x,y2:y});
const mcArc=(cx,cy,r,a0,a1,color,tip='')=>({type:'mcArcArrow',cx,cy,r,a0,a1,color,tip,x:cx,y:cy});
const mcGrid=(x0,y0,dx,dy,nx,ny,skipX=340,skipY=250,skipR=62)=>{
 const pts=[];for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++){const x=x0+ix*dx,y=y0+iy*dy;if(Math.hypot(x-skipX,y-skipY)>skipR)pts.push([x,y])}return pts;
};
const mcZcut=(pts,rects)=>pts.filter(p=>!rects.some(r=>p[0]>r[0]-10&&p[0]<r[0]+r[2]+10&&p[1]>r[1]-10&&p[1]<r[1]+r[3]+10));

chapter('1 · 洛伦兹力充当向心力');
step(12,'垂直于磁场方向射入匀强磁场的带电粒子，会走出一条什么径迹？先回顾上一节的三条结论：洛伦兹力始终垂直于速度、不做功、只改变速度方向不改变快慢。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.06,.2),'b1',mcZ(mcZcut(mcGrid(100,96,86,66,6,4,235,250,74),[[372,86,255,128]]),false,MC_B,'叉号表示匀强磁场垂直纸面向内。'));
 add(S,seg(u,.14,.3),'q1',mcCharge(150,250,14,1,'带电粒子','粒子以速度 v 垂直射入磁场。',150,292));
 add(S,seg(u,.24,.4),'v1',mcArrow(150,250,252,250,MC_V,'v','初速度方向与磁场垂直。',8,-13,4));
 add(S,seg(u,.4,.58),'qmark1',mcText(390,236,'径迹？','th','教材“问题”栏：先猜想这束粒子的运动径迹，再寻找依据。'));
 add(S,seg(u,.52,.7),'recall1',mcCard(500,150,255,128,['上一节的三条结论','洛伦兹力始终 ⊥ v','磁场力不做功','速率不变，只改变方向'],'这三条合在一起，几乎已经注定了径迹的形状。'));
 add(S,seg(u,.74,1),'think1',mcCard(340,446,580,86,['猜想径迹的依据，不是“像抛体那样弯”','而是逐点分析受力','受力怎么变，径迹就怎么弯'],'抛物线是恒定力的结果；磁场力方向一直在变。'));
});
step(14,'初速度和洛伦兹力都在与磁场垂直的平面内，所以粒子就在这个平面内运动。洛伦兹力大小 qvB 不变、始终垂直速度并指向轨迹弯曲的一侧——它正好扮演向心力的角色，粒子做匀速圆周运动。',(S,u)=>{
 mcWipe(S,u);
 const cx=280,cy=255,r=108;
 add(S,seg(u,.05,.18),'b2',mcZ(mcGrid(88,92,82,70,5,4,cx,cy,r+26),false,MC_B,'匀强磁场垂直纸面向内。'));
 add(S,seg(u,.1,.26),'circ2',mcCircle(cx,cy,r,MC_GREEN,2.6,'粒子的径迹：一个圆。',true));
 add(S,seg(u,.16,.3),'olab2',mcText(cx,cy+22,'O','ts','圆心。'));
 for(let i=0;i<3;i++){
  const ang=(-90+i*115)*Math.PI/180;
  const px=cx+r*Math.cos(ang),py=cy-r*Math.sin(ang);
  const t0=.26+i*.14;
  add(S,seg(u,t0,t0+.12),'q2'+i,mcCharge(px,py,11,1,'','运动中的带电粒子。',0,0));
  const tvx=-Math.sin(ang),tvy=Math.cos(ang);
  add(S,seg(u,t0+.04,t0+.15),'v2'+i,mcArrow(px,py,px+56*tvx,py-56*tvy,MC_V,i===0?'v':'','速度沿圆的切线方向；注意 y 向上为正。',6,-10,3.4));
  const fx=cx-px,fy=cy-py,fl=Math.hypot(fx,fy);
  add(S,seg(u,t0+.08,t0+.18),'f2'+i,mcArrow(px,py,px+52*fx/fl,py+52*fy/fl,MC_FORCE,i===0?'F':'','洛伦兹力始终指向圆心。',4,12,3.8));
 }
 add(S,seg(u,.62,.78),'why2',mcCard(538,160,225,150,['为什么恰好是圆','F 始终 ⊥ v：速率不变','|F|=qvB 不变','到定点距离不变','→ 匀速圆周运动'],'大小不变、方向始终指向同一中心的力，正是向心力。'));
 add(S,seg(u,.8,1),'def2',mcCard(340,448,590,84,['洛伦兹力提供向心力','垂直射入匀强磁场的带电粒子','在垂直磁场的平面内做匀速圆周运动'],'教材图1.3-1的结论。'));
});
step(13,'教材用洛伦兹力演示仪检验这个预言：电子枪射出电子束，玻璃泡内稀薄气体显示径迹，励磁线圈在两线圈之间产生匀强磁场。不加磁场时，径迹是一条直线。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.06,.2),'coil3a',box(120,150,44,180,'fill','','励磁线圈（示意）。'));
 add(S,seg(u,.06,.2),'coil3b',box(516,150,44,180,'fill','','励磁线圈（示意）。'));
 add(S,seg(u,.14,.28),'coillab3',mcText(340,110,'励磁线圈产生沿线圈中心连线方向的磁场','tm','两个线圈之间的区域可看作匀强磁场。'));
 add(S,seg(u,.16,.3),'bulb3',mcCircle(340,240,118,MC_GRAY,2.2,'玻璃泡内充稀薄气体，电子束通过时显示径迹。',false,false));
 add(S,seg(u,.24,.38),'gun3',box(310,372,60,44,'fill','电子枪','电子枪发射电子束。'));
 add(S,seg(u,.36,.52),'beam3',mcLines([[[340,368],[340,142]]],MC_GREEN,4,'不加磁场时，电子束径迹是一条直线。',false,true,[.6]));
 add(S,seg(u,.5,.66),'elab3',mcCharge(340,300,8,-1,'','蓝色小圆表示电子。',0,0));
 add(S,seg(u,.62,.82),'note3',mcCard(340,458,580,80,['演示 · 第 1 步','不加磁场：径迹是直线','与不受力时的运动一致'],'教材图1.3-3。'));
 add(S,seg(u,.86,1),'next3',mcText(340,510,'下一步：加上垂直纸面的磁场，再看径迹','tm','先预测，再对照实验。'));
});
step(13,'加上垂直纸面的磁场后，直线变成一个圆。保持速度不变、磁感应强度变大，半径变小；保持磁场不变、速度变大，半径变大。速度既有垂直分量又有平行分量时径迹才拉成螺旋；完全平行时不受力、走直线。本节只研究垂直情形。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.05,.18),'panel4a',box(58,88,180,150,'frame','','小图：不加磁场。'));
 add(S,seg(u,.1,.24),'beam4a',mcLines([[[148,214],[148,116]]],MC_GREEN,3.4,'不加磁场：直线。',false,true,[.7]));
 add(S,seg(u,.2,.32),'lab4a',mcText(148,252,'① 无磁场：直线','tm','对照组。'));
 add(S,seg(u,.16,.3),'panel4b',box(252,88,180,150,'frame','','小图：加磁场。'));
 add(S,seg(u,.24,.38),'b4b',mcZ([[286,120],[326,120],[366,120],[286,160],[366,160],[286,200],[326,200],[366,200]],false,MC_B,'垂直纸面向内的磁场。'));
 add(S,seg(u,.3,.44),'circ4b',mcCircle(326,162,52,MC_GREEN,2.8,'加磁场：径迹变成圆。',false,false));
 add(S,seg(u,.4,.5),'lab4b',mcText(326,252,'② 加磁场：圆','tm','教材图1.3-4。'));
 add(S,seg(u,.3,.44),'panel4c',box(446,88,200,150,'frame','','小图：改变 B 或 v。'));
 add(S,seg(u,.4,.54),'circ4c1',mcCircle(546,162,64,MC_V,2.4,'较大的圆：速度较大、或磁场较弱。',false,false));
 add(S,seg(u,.5,.64),'circ4c2',mcCircle(546,162,30,MC_AMBER,2.6,'较小的圆：速度较小、或磁场较强。',false,false));
 add(S,seg(u,.56,.68),'lab4c',mcText(546,252,'③ B↑ 半径↓；v↑ 半径↑','tm','实验观察到的定性规律。'));
 add(S,seg(u,.66,.84),'sum4',mcCard(340,330,580,96,['实验结论','v 不变，B 变大 → 半径变小','B 不变，v 变大 → 半径变大','到底什么定量关系？靠猜不行，靠推导'],'这正是下一步要做的事。'));
 add(S,seg(u,.86,1),'helix4',mcText(340,505,'速度同时有垂直和平行于磁场的分量时，径迹才是螺旋线；完全平行则不受力、匀速直线。本节不展开','tm','教材演示第4步涉及方向改变；螺旋情形本节不展开。'));
});

chapter('2 · 半径：r = mv/qB');
step(14,'定量推导只需要两行：粒子受的洛伦兹力是 qvB，做半径为 r 的匀速圆周运动需要的向心力是 mv²/r。洛伦兹力提供向心力，令它们相等：qvB=mv²/r。',(S,u)=>{
 mcWipe(S,u);
 const cx=215,cy=240,r=100;
 add(S,seg(u,.05,.18),'b5',mcZ(mcGrid(74,92,78,68,4,4,cx,cy,r+24),false,MC_B,'匀强磁场垂直纸面向内。'));
 add(S,seg(u,.1,.24),'circ5',mcCircle(cx,cy,r,MC_GREEN,2.4,'圆周轨道。',true));
 const ang=-90*Math.PI/180,px=cx+r*Math.cos(ang),py=cy-r*Math.sin(ang);
 add(S,seg(u,.2,.34),'q5',mcCharge(px,py,12,1,'','质量 m、电荷量 q、速率 v 的粒子。',0,0));
 add(S,seg(u,.3,.44),'v5',mcArrow(px,py,px+72,py,MC_V,'v','速率 v 沿切线。',8,-13,3.8));
 add(S,seg(u,.4,.54),'f5',mcArrow(px,py,px,py-66,MC_FORCE,'F = qvB','洛伦兹力指向圆心，大小 qvB。',-96,4,4));
 add(S,seg(u,.5,.64),'r5',mcLines([[ [cx,cy],[px,py] ]],MC_GRAY,2,'半径 r：从圆心到粒子。',true));
 add(S,seg(u,.54,.66),'rlab5',mcText(cx+15,cy+50,'r','th','圆周半径：圆心到粒子的连线。'));
 add(S,seg(u,.6,.74),'eq5a',mcCard(510,118,250,88,['洛伦兹力','F = qvB','v⊥B 时的大小'],'上一节的结论，q 取电荷量绝对值。'));
 add(S,seg(u,.68,.82),'eq5b',mcCard(510,232,250,88,['圆周运动需要','向心力 = mv²/r','必修二的结论'],'谁来提供这份向心力？'));
 add(S,seg(u,.8,.94),'eq5c',mcCard(510,352,250,96,['洛伦兹力提供向心力','qvB = mv²/r','一个方程，两边都是力'],'本节的核心等式。'));
 add(S,seg(u,.9,1),'note5',mcText(340,508,'左边是磁场真实提供的力，右边是圆周运动需要的力','tm','“提供”与“需要”相等，圆周运动才能维持。'));
});
step(13,'从 qvB=mv²/r 解出 r：两边约去一个 v，再移项，得 r=mv/qB。半径与质量、速率成正比，与电荷量、磁感应强度成反比——演示仪里“B 大圆小、v 大圆大”的实验现象正好对上。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.06,.2),'alg6a',mcCard(340,78,560,70,['qvB = mv²/r','两边约去一个 v：qB = mv/r','再移项：r = mv/qB'],'代数只有两步，但每一步都要会说清理由。'));
 const P=[180,400];
 add(S,seg(u,.2,.34),'inj6',mcCharge(P[0],P[1],11,1,'P','入射点 P：同一位置、同一方向射入。',P[0],P[1]+32));
 add(S,seg(u,.28,.42),'v6',mcArrow(P[0],P[1],P[0]+74,P[1],MC_V,'v','初速度方向相同，大小不同。',8,-13,3.8));
 add(S,seg(u,.36,.5),'perp6',mcLines([[[P[0],P[1]],[P[0],116]]],MC_GRAY,1.8,'圆心必在过 P 且垂直于 v 的直线上，沿受力方向。',true));
 const rs=[52,84,120],cols=[MC_AMBER,MC_V,MC_GREEN],labs=['v 小','v 中','v 大'];
 rs.forEach((rr,i)=>{
  const t0=.42+i*.1;
  add(S,seg(u,t0,t0+.13),'circ6'+i,mcCircle(P[0],P[1]-rr,rr,cols[i],2.4,(i===0?'同一入射点、不同速率对应不同半径的圆。':''),i===2));
  add(S,seg(u,t0+.06,t0+.15),'rl6'+i,mcText(P[0]+rr+14,P[1]-rr,labs[i],'ts',rr===120?'速率越大，半径越大，圆越“撑得开”。':'半径与速率成正比。'));
 });
 add(S,seg(u,.72,.86),'prop6',mcCard(510,185,245,126,['r = mv/qB','∝ m：质量越大半径越大','∝ v：速率越大半径越大','∝ 1/q、∝ 1/B'],'比例关系直接读自公式。'));
 add(S,seg(u,.84,1),'geo6',mcCard(510,345,245,104,['几何关系','圆心在垂直 v 的方向上','沿受力一侧，距 P 为 r','直径 = 2r'],'定圆心的方法：作 v 的垂线，沿 F 方向量 r。'));
 add(S,seg(u,.5,.62),'ex6',mcText(180,132,'以正电荷、B 向纸内为例','tiny','圆心的一侧由受力方向决定；负电荷或磁场反向时圆心在另一侧。'));
 add(S,seg(u,.9,1),'note6',mcText(340,510,'演示实验“B 大圆小、v 大圆大”与公式完全一致','tm','先有实验定性，再有公式定量，两者互相印证。'));
});
step(13,'教材例题验算：m=1.67×10⁻²⁷ kg、q=1.6×10⁻¹⁹ C、v=5×10⁵ m/s、B=0.2 T，得 r=2.61×10⁻² m，约 2.6 cm——真的是能在桌面上画出来的圆。同题还算出重力只有洛伦兹力的约 10⁻¹²，所以忽略重力。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.05,.2),'known7',mcCard(340,104,580,88,['教材例题已知','m = 1.67×10⁻²⁷ kg　q = 1.6×10⁻¹⁹ C','v = 5×10⁵ m/s　B = 0.2 T'],'垂直射入匀强磁场。'));
 add(S,seg(u,.2,.36),'calc7',mcCard(340,236,560,92,['r = mv/qB','= (1.67×10⁻²⁷×5×10⁵)/(1.6×10⁻¹⁹×0.2) m','= 2.61×10⁻² m ≈ 2.6 cm','与教材结果一致'],'数量级是厘米：宏观可见的圆周。'));
 add(S,seg(u,.36,.52),'circ7',mcCircle(150,398,52,MC_GREEN,2.6,'按比例的半径示意（并非真实 2.6 cm 缩放）。',true));
 add(S,seg(u,.48,.62),'cl7',mcText(150,474,'桌面尺度的圆','ts','这个量级可以用演示仪直接看到。'));
 add(S,seg(u,.56,.74),'grav7',mcCard(495,390,280,120,['重力能不能忽略？','G = mg = 1.64×10⁻²⁶ N','F = qvB = 1.6×10⁻¹⁴ N','G/F ≈ 1.03×10⁻¹²','重力影响可以忽略'],'教材例题第(1)问的结论。'));
 add(S,seg(u,.8,1),'note7',mcText(340,510,'磁场问题里，带电粒子的重力通常远小于洛伦兹力','tm','除非题目明确要考虑重力，本节一律忽略。'));
});

chapter('3 · 周期：T = 2πm/qB，与速率无关');
step(13,'周期更好推：匀速圆周运动的周期 T=2πr/v，把 r=mv/qB 代进去——v 恰好约掉，得到 T=2πm/qB。周期跟轨道半径和运动速度都无关，这是一个很重要的结论。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.06,.2),'eq8a',mcCard(340,104,560,70,['匀速圆周运动的周期','T = 2πr/v','一周的路程 ÷ 速率'],'必修二的圆周运动知识。'));
 add(S,seg(u,.2,.36),'sub8',mcArrow(340,150,340,196,MC_GRAY,'代入 r = mv/qB','把上一步的半径公式代入。',60,4,3,true));
 add(S,seg(u,.3,.46),'eq8b',mcCard(340,254,560,82,['T = 2π(mv/qB)/v','分子上的 v 与分母的 v 约去','T = 2πm/qB'],'约去 v 是整条推导链最意外的一步。'));
 add(S,seg(u,.46,.62),'hl8',mcCard(340,368,560,84,['T = 2πm/qB','周期跟轨道半径和运动速度无关','只由 m、q、B 三个量决定'],'教材原话：“这是一个很重要的结论”。'));
 add(S,seg(u,.66,.84),'why8',mcCard(340,472,590,72,['直觉上“快粒子周期短”错在哪？','快粒子确实跑得快，但它绕的圈也大','路程同比例变长，一周时间恰好不变'],'下一步用两个粒子的同步动画看清这一点。'));
});
step(14,'同磁场、同电荷、同质量的两个粒子，速率差一倍：快的绕大圈、慢的绕小圈，却严格同时完成一周。盯住两个粒子——它们每一次都同时回到入射点。',(S,u)=>{
 mcWipe(S,u);
 const P=[300,436];
 add(S,seg(u,.05,.16),'b9',mcZ(mcZcut(mcGrid(88,84,90,74,6,4,P[0],P[1]-120,150),[[30,65,220,110],[440,110,220,100]]),false,MC_B,'同一匀强磁场，垂直纸面向内。'));
 add(S,seg(u,.1,.22),'circ9a',mcCircle(P[0],P[1]-62,62,MC_AMBER,2.4,'慢粒子的小圆，半径 r。',true));
 add(S,seg(u,.12,.24),'circ9b',mcCircle(P[0],P[1]-124,124,MC_GREEN,2.4,'快粒子的大圆，半径 2r——速率加倍、半径加倍。',true));
 add(S,seg(u,.2,.3),'pl9',mcText(P[0]+14,P[1]+18,'入射点 P','ts','两粒子同一点、同方向、同时出发。'));
 const f=seg(u,.22,.94);
 const ang=-Math.PI/2+2*Math.PI*f;
 const ax=P[0]+62*Math.cos(ang),ay=(P[1]-62)-62*Math.sin(ang);
 const bx=P[0]+124*Math.cos(ang),by=(P[1]-124)-124*Math.sin(ang);
 if(f>0){
  add(S,Math.min(1,f*3),'pa9',mcCharge(ax,ay,10,1,'慢','慢粒子：v，半径 r。',ax-30,ay));
  add(S,Math.min(1,f*3),'pb9',mcCharge(bx,by,10,1,'快','快粒子：2v，半径 2r。',bx+34,by));
  add(S,Math.min(1,f*3),'va9',mcArrow(ax,ay,ax-40*Math.sin(ang),ay-40*Math.cos(ang),MC_V,'','慢粒子速度 v，沿切线；同一画面内箭头长度与速率成正比。',0,0,3));
  add(S,Math.min(1,f*3),'vb9',mcArrow(bx,by,bx-80*Math.sin(ang),by-80*Math.cos(ang),MC_V,'','快粒子速度 2v，箭头长度是慢粒子的两倍，与速率比一致。',0,0,3));
 }
 add(S,seg(u,.3,.44),'sync9',mcText(560,150,'角位置始终相同','th','两粒子的转角始终一致：同一时刻总在各自圆的相同方位。'));
 add(S,seg(u,.44,.6),'sync9b',mcText(560,180,'同时完成一周','tm','周期相同，与速率无关。'));
 add(S,seg(u,.62,.82),'sum9',mcCard(140,120,220,110,['读图','快：v 大、圈大、路程长','慢：v 小、圈小、路程短','一周时间：严格相等'],'T=2πm/qB 的画面版。'));
 add(S,seg(u,.86,1),'note9',mcText(340,508,'“快粒子周期短”的直觉，被“圈也变大”精确抵消','th','这是本节最值得记住的画面。'));
});
step(12,'例题接着算周期：T=2πm/qB=2π×1.67×10⁻²⁷/(1.6×10⁻¹⁹×0.2) s=3.28×10⁻⁷ s。把速率加倍到 1×10⁶ m/s，半径跟着加倍到 5.22 cm，周期却一秒不差，仍是 3.28×10⁻⁷ s。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.05,.2),'calc10',mcCard(340,100,580,84,['T = 2πm/qB','= 2π×1.67×10⁻²⁷/(1.6×10⁻¹⁹×0.2) s','= 3.28×10⁻⁷ s　与教材结果一致'],'注意式子里根本没有 v。'));
 add(S,seg(u,.24,.4),'row10a',mcCard(190,250,300,104,['v = 5×10⁵ m/s','r = 2.61 cm','T = 3.28×10⁻⁷ s','转一周约 0.33 μs'],'例题原数据。'));
 add(S,seg(u,.38,.54),'row10b',mcCard(500,250,300,104,['v 加倍 = 1×10⁶ m/s','r 加倍 = 5.22 cm','T = 3.28×10⁻⁷ s　不变','周期与速率无关'],'v、r 变了，T 不变。'));
 add(S,seg(u,.56,.72),'cmp10',mcArrow(346,250,392,250,MC_GRAY,'','对比。',0,0,3,true));
 add(S,seg(u,.62,.82),'circ10a',mcCircle(190,420,34,MC_AMBER,2.4,'小圆：v=5×10⁵ m/s。',true));
 add(S,seg(u,.66,.86),'circ10b',mcCircle(500,420,68,MC_GREEN,2.4,'大圆：v=1×10⁶ m/s，半径正好两倍（示意比例）。',true));
 add(S,seg(u,.84,1),'note10',mcText(340,510,'半径差一倍，周期完全一样——这就是 T 与 v 无关的含义','th','做题时先算 T 就不需要知道 v。'));
});

chapter('4 · 旋转方向与衔接');
step(13,'圆往哪边转？用左手定则。磁场垂直纸面向内、正电荷在入射点向右运动：磁感线进掌心、四指指向运动方向，拇指向上——受力向上，圆心在入射点上方，粒子逆时针旋转。',(S,u)=>{
 mcWipe(S,u);
 const P=[300,420];
 add(S,seg(u,.05,.18),'b11',mcZ(mcZcut(mcGrid(92,92,86,72,6,4,P[0],P[1]-110,120),[[380,95,240,110]]),false,MC_B,'磁场垂直纸面向内。'));
 add(S,seg(u,.14,.28),'p11',mcCharge(P[0],P[1],13,1,'P','正电荷从 P 向右射入。',P[0],P[1]+36));
 add(S,seg(u,.24,.38),'v11',mcArrow(P[0],P[1],P[0]+86,P[1],MC_V,'v 向右','四指指向正电荷运动方向。',8,-13,4));
 add(S,seg(u,.36,.5),'f11',mcArrow(P[0],P[1],P[0],P[1]-82,MC_FORCE,'F 向上','左手定则：磁感线进掌心，拇指即受力方向。',14,-4,4));
 add(S,seg(u,.48,.62),'perp11',mcLines([[[P[0],P[1]],[P[0],P[1]-150]]],MC_GRAY,1.8,'圆心在垂直于 v、沿受力方向的直线上。',true));
 add(S,seg(u,.58,.72),'circ11',mcCircle(P[0],P[1]-110,110,MC_GREEN,2.6,'圆心在 P 正上方 110 处的圆周（示意）。',true));
 add(S,seg(u,.66,.82),'arc11',mcArc(P[0],P[1]-110,142,2.2,3.6,MC_FORCE,'旋转方向：逆时针。'));
 add(S,seg(u,.72,.86),'ccw11',mcText(P[0]-162,P[1]-110,'逆时针','th','正电荷、B 向纸内：逆时针。'));
 add(S,seg(u,.82,1),'rule11',mcCard(500,150,260,110,['判断旋向三步','① 左手定则定 F','② 圆心在 F 一侧','③ 由切线方向读出转向'],'不要背口诀，每次都从受力推。'));
});
step(13,'负电荷全部反过来：同样的磁场和入射方向，受力向下，圆心在入射点下方，粒子顺时针旋转。演示仪里看到的是电子——所以它沿顺时针转。半径和周期的大小与电荷正负无关。',(S,u)=>{
 mcWipe(S,u);
 const P=[300,128];
 add(S,seg(u,.05,.18),'b12',mcZ(mcZcut(mcGrid(92,92,86,72,6,4,P[0],P[1]+110,120),[[400,86,240,128]]),false,MC_B,'同样的磁场：垂直纸面向内。'));
 add(S,seg(u,.14,.28),'p12',mcCharge(P[0],P[1],13,-1,'P','负电荷（如电子）从 P 向右射入。',P[0],P[1]-30));
 add(S,seg(u,.24,.38),'v12',mcArrow(P[0],P[1],P[0]+86,P[1],MC_V,'v 向右','入射方向与正电荷情形完全相同。',8,-13,4));
 add(S,seg(u,.36,.5),'f12',mcArrow(P[0],P[1],P[0],P[1]+82,MC_FORCE,'F 向下','负电荷受力与正电荷相反：先按正电荷判，再反向。',14,4,4));
 add(S,seg(u,.5,.64),'circ12',mcCircle(P[0],P[1]+110,110,MC_GREEN,2.6,'圆心在 P 正下方的圆周（示意）。',true));
 add(S,seg(u,.62,.78),'arc12',mcArc(P[0],P[1]+110,142,3.9,2.5,MC_FORCE,'旋转方向：顺时针。'));
 add(S,seg(u,.68,.82),'cw12',mcText(P[0]-162,P[1]+116,'顺时针','th','负电荷、B 向纸内：顺时针。'));
 add(S,seg(u,.78,.92),'cmp12',mcCard(520,150,240,128,['对比（B 向纸内）','正电荷：逆时针','负电荷：顺时针','r、T 的大小','与正负无关'],'q 的正负只影响方向，不进大小公式——大小用 |q|。'));
 add(S,seg(u,.88,1),'note12',mcText(340,508,'把磁场方向反过来，两种电荷的旋向也会各自反转','tm','实验台上可以亲自验证这四个组合。'));
});
step(12,'本节两个公式是一对灵魂：r=mv/qB 管圆周有多大，T=2πm/qB 管多久转一圈。周期与速率无关这件事，下一节的回旋加速器要直接拿来用——每次加速粒子变快、半径变大，但转一圈的时间不变，所以电场可以按固定节奏反复加速。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.06,.22),'f13a',mcCard(180,130,280,96,['r = mv/qB','半径','∝ m、v；∝ 1/q、1/B'],'管圆周有多大。'));
 add(S,seg(u,.06,.22),'f13b',mcCard(500,130,280,96,['T = 2πm/qB','周期','与 r、v 都无关'],'管多久转一圈。'));
 add(S,seg(u,.24,.42),'key13',mcCard(340,270,590,100,['本节三个支点','洛伦兹力不做功 → 速率不变','洛伦兹力提供向心力 → 匀速圆周运动','两个公式都来自 qvB = mv²/r'],'整条推导链只有一个假设：v⊥B 且只受洛伦兹力。'));
 add(S,seg(u,.44,.62),'next13',mcCard(340,400,590,88,['下一节预告：回旋加速器','粒子每次被电场加速，v 变大、r 变大','但 T 不变 → 按固定节奏反复加速','“周期与速率无关”的直接应用'],'教材第4节《质谱仪与回旋加速器》。'));
 add(S,seg(u,.66,.86),'go13',mcText(340,478,'现在到实验台：调 q、m、v、B，亲手验证 r 与 T 的规律','th','重点验证反直觉的一点：T 与 v 无关。'));
});

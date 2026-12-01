/* 牛顿第二定律 · 分步导览。状态随时间逐帧重建，位置直接写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('car',(it,T,o,tp)=>{const w=it.w||76,h=it.h||28,x=it.x,y=it.y,r=Math.max(6,h*0.32);
 return `<g${o}${tp}><rect x="${x}" y="${y-h-2*r}" width="${w}" height="${h}" rx="6" fill="${it.fill}"/><circle cx="${x+w*0.25}" cy="${y-r}" r="${r}" fill="#334155"/><circle cx="${x+w*0.75}" cy="${y-r}" r="${r}" fill="#334155"/>${it.label?T(x+w/2,y-h/2-r,it.label,'tm'):''}${it.cap?T(x+w/2,y+16,it.cap,'ts'):''}</g>`});
/* 彩色直箭头：红色表示力、绿色表示加速度/速度。label 画在箭头末端附近 */
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" style="font-size:${it.size||42}px;font-weight:700" fill="var(--text)">${it.s}</text>${it.sub?T(it.x,it.y+(it.size||42)*0.9,it.sub,'ts'):''}</g>`,{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b';
const ground=(y,x1=50,x2=640)=>[[[x1,y],[x2,y]]];
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const ptOnLine=(x0,y0,x1,y1,t)=>[x0+(x1-x0)*t,y0+(y1-y0)*t];

chapter('1 · 从实验到定律');
step(12,'赛车质量小、动力大，容易在短时间内获得较大的速度——也就是说，赛车的加速度大。物体的加速度 a 与它所受的作用力 F、自身的质量 m 之间，存在什么样的定量关系呢？',(S,u)=>{
 const u2=seg(u,.08,.95);
 add(S,seg(u,0,.15),'gnd',{type:'lines',lines:ground(215,40,650).concat(ground(360,40,650)),color:GRAYC,width:2.5,x:40,y:215,w:610,h:145,tip:'两条平直的跑道。'});
 add(S,seg(u,0,.2),'start1',{type:'lines',lines:[[[72,160],[72,228]],[[72,305],[72,373]]],color:GRAYC,width:2,dash:true,x:72,y:160,w:2,h:213,tip:'起点线，两车同时从静止出发。'});
 add(S,seg(u,0,.2),'start1l',text(72,140,'起点','ts','两车同时从静止出发。'));
 const xr=72+360*u2*u2,xt=72+150*u2*u2;
 add(S,seg(u,0,.2),'carR',{type:'car',x:xr,y:215,w:76,h:28,fill:RED,label:'赛车',cap:'质量小、动力大',tip:'赛车质量小、发动机动力大。'});
 add(S,seg(u,0,.2),'carT',{type:'car',x:xt,y:360,w:120,h:40,fill:GRAYC,label:'大货车',cap:'质量大、动力相对小',tip:'大货车质量大得多。'});
 if(u2>0.12){
  add(S,1,'spR',{type:'lines',lines:[[[xr-4,176],[xr-4-(24+95*u2),176]],[[xr-4,185],[xr-4-(18+72*u2),185]]],color:RED,width:2.2,x:0,y:176,w:650,h:9,tip:'车后的速度线表示赛车速度增加得快。'});
  add(S,1,'spT',{type:'lines',lines:[[[xt-4,306],[xt-4-(18+34*u2),306]],[[xt-4,315],[xt-4-(14+26*u2),315]]],color:GRAYC,width:2.2,x:0,y:306,w:650,h:9,tip:'大货车速度增加得慢，速度线更短。'})}
 add(S,seg(u,.45,.75),'txtA',text(340,442,'加速度大 = 速度增加得快','tm','加速度描述速度变化的快慢。'));
 add(S,seg(u,.65,1),'txtQ',text(340,490,'a 与 F、m 之间有什么定量关系？','th','这是本节要回答的问题。'))});
step(12,'先看上一节实验的结论：保持小车质量不变，改变拉力。拉力增大为原来的几倍，加速度也增大为几倍——数据点拟合成一条过原点的直线：质量一定时，加速度与拉力成正比。',(S,u)=>{
 delList(S,u,['gnd','start1','start1l','carR','carT','spR','spT','txtA','txtQ']);
 add(S,seg(u,0,.2),'g2a',{type:'lines',lines:ground(160,60,330).concat(ground(330,60,330)),color:GRAYC,width:2,x:60,y:160,w:270,h:170,tip:'光滑水平面，阻力忽略。'});
 add(S,seg(u,0,.2),'c2a',{type:'car',x:90,y:160,w:70,h:26,fill:BLUE,label:'m',tip:'质量 m 保持不变。'});
 add(S,seg(u,.15,.4),'f2a',carrow(160,127,215,127,RED,'F','红色箭头表示拉力，从小车车头出发，长度与力的大小成正比。'));
 add(S,seg(u,.3,.55),'a2a',carrow(160,150,200,150,GREEN,'a','绿色箭头表示加速度，从小车车头出发，长度与加速度大小成正比。'));
 add(S,seg(u,.25,.5),'c2b',{type:'car',x:90,y:330,w:70,h:26,fill:BLUE,label:'m',tip:'同一小车，质量不变。'});
 add(S,seg(u,.4,.65),'f2b',carrow(160,305,270,305,RED,'2F','拉力加倍，箭头也加倍长。'));
 add(S,seg(u,.55,.8),'a2b',carrow(160,323,240,323,GREEN,'2a','加速度也加倍。'));
 /* 右侧 a-F 图像 */
 add(S,seg(u,.3,.55),'ax2',{type:'lines',lines:[[[420,400],[420,120]],[[420,400],[648,400]]],color:GRAYC,width:2,x:420,y:120,w:228,h:280,tip:'a-F 坐标系：横轴拉力 F，纵轴加速度 a。'});
 add(S,seg(u,.35,.6),'axl2a',text(432,132,'a','ts','纵轴：加速度 a。'));
 add(S,seg(u,.35,.6),'axl2f',text(640,418,'F','ts','横轴：拉力 F。'));
 add(S,seg(u,.35,.6),'axl2o',text(408,412,'O','ts','原点。'));
 add(S,seg(u,.45,.8),'ln2',{type:'lines',lines:[[[420,400],[620,164]]],color:BLUE,width:3,x:420,y:164,w:200,h:236,tip:'数据点拟合成一条过原点的直线。'});
 [[.25,5,-5],[.5,-4,4],[.75,4,5],[.95,-5,-4]].forEach(([tt,jx,jy],i)=>{const[px0,py0]=ptOnLine(420,400,620,164,tt),px=px0+jx,py=py0+jy;
  add(S,seg(u,.5+i*.07,.75+i*.07),'pt2'+i,{type:'solid',x:px,y:py,r:5,fill:AMBER,tip:'每次实验得到一个数据点，大致落在直线上。'})});
 add(S,seg(u,.75,1),'cc2',text(534,470,'m 一定：a ∝ F','th','质量一定时，加速度与拉力成正比。'))});
step(12,'再保持拉力不变，改变小车的质量。质量增大为原来的几倍，加速度就缩小为几分之一——加速度与质量成反比，也就是说，加速度与质量的倒数 1/m 成正比。',(S,u)=>{
 delList(S,u,['g2a','c2a','f2a','a2a','c2b','f2b','a2b','ax2','axl2a','axl2f','axl2o','ln2','pt20','pt21','pt22','pt23','cc2']);
 add(S,seg(u,0,.2),'g3a',{type:'lines',lines:ground(160,60,330).concat(ground(330,60,330)),color:GRAYC,width:2,x:60,y:160,w:270,h:170,tip:'光滑水平面，阻力忽略。'});
 add(S,seg(u,0,.2),'c3a',{type:'car',x:100,y:160,w:70,h:26,fill:BLUE,label:'m',tip:'质量较小的小车。'});
 add(S,seg(u,.15,.4),'f3a',carrow(170,127,225,127,RED,'F','拉力 F 从小车车头出发，两次完全相同。'));
 add(S,seg(u,.3,.55),'a3a',carrow(170,150,240,150,GREEN,'a','质量小，加速度大。'));
 add(S,seg(u,.25,.5),'c3b',{type:'car',x:70,y:330,w:130,h:34,fill:PURPLE,label:'2m',tip:'质量加倍的小车，画得更宽。'});
 add(S,seg(u,.4,.6),'f3b',carrow(200,299,255,299,RED,'F','拉力仍是 F，从车头出发，与上面一样长。'));
 add(S,seg(u,.55,.75),'a3b',carrow(200,320,235,320,GREEN,'a/2','质量加倍，加速度减半。'));
 /* 右侧 a-1/m 图像 */
 add(S,seg(u,.3,.55),'ax3',{type:'lines',lines:[[[420,400],[420,120]],[[420,400],[648,400]]],color:GRAYC,width:2,x:420,y:120,w:228,h:280,tip:'a-1/m 坐标系：横轴是质量的倒数。'});
 add(S,seg(u,.35,.6),'axl3a',text(432,132,'a','ts','纵轴：加速度 a。'));
 add(S,seg(u,.35,.6),'axl3m',text(628,418,'1/m','ts','横轴：质量的倒数 1/m。'));
 add(S,seg(u,.35,.6),'axl3o',text(408,412,'O','ts','原点。'));
 add(S,seg(u,.45,.8),'ln3',{type:'lines',lines:[[[420,400],[620,164]]],color:PURPLE,width:3,x:420,y:164,w:200,h:236,tip:'a 与 1/m 成正比，图像也是过原点的直线。'});
 [[.3,5,-5],[.6,-4,5],[.9,4,-4]].forEach(([tt,jx,jy],i)=>{const[px0,py0]=ptOnLine(420,400,620,164,tt),px=px0+jx,py=py0+jy;
  add(S,seg(u,.5+i*.08,.78+i*.08),'pt3'+i,{type:'solid',x:px,y:py,r:5,fill:AMBER,tip:'每次实验得到一个数据点，大致落在直线上。'})});
 add(S,seg(u,.75,1),'cc3',text(534,470,'F 一定：a ∝ 1/m','th','拉力一定时，加速度与质量成反比。'))});
step(12,'大量的实验和观察事实都得出同样的结论，由此总结出一般规律：物体加速度的大小跟它受到的作用力成正比，跟它的质量成反比，加速度的方向跟作用力的方向相同。这就是牛顿第二定律。',(S,u)=>{
 delList(S,u,['g3a','c3a','f3a','a3a','c3b','f3b','a3b','ax3','axl3a','axl3m','axl3o','ln3','pt30','pt31','pt32','cc3']);
 add(S,seg(u,0,.25),'frame4',{type:'box',x:100,y:96,w:480,h:282,c:'frame',tip:'牛顿第二定律的内容。'});
 add(S,seg(u,.1,.4),'st4a',text(340,158,'加速度的大小跟作用力成正比','th','a ∝ F，来自控制变量的实验结论。'));
 add(S,seg(u,.25,.55),'st4b',text(340,224,'跟它的质量成反比','th','a ∝ 1/m，同样来自实验。'));
 add(S,seg(u,.4,.7),'st4c',text(340,290,'加速度的方向跟作用力的方向相同','th','方向关系也是定律的一部分。'));
 add(S,seg(u,.6,.9),'st4d',text(340,352,'— 牛顿第二定律 —','tm','大量实验事实总结出的一般规律。'));
 add(S,seg(u,.75,1),'st4e',text(340,448,'由实验结论上升为定律，还要靠它推出的新结果都与事实一致','ts','这是科学规律确立的过程。'))});

chapter('2 · 表达式与力的单位');
step(12,'牛顿第二定律先写成比例式：F 正比于 ma；加上比例系数 k，就是等式 F = kma。k 的数值取决于力、质量、加速度三个单位的选取——那么，力的单位应该怎样规定呢？',(S,u)=>{
 delList(S,u,['frame4','st4a','st4b','st4c','st4d','st4e']);
 add(S,seg(u,.05,.35),'fm5a',{type:'bigtext',x:340,y:160,s:'F ∝ ma',size:46,tip:'比例式：加速度与力成正比、与质量成反比。'});
 add(S,seg(u,.4,.7),'fm5arr',carrow(340,200,340,248,GRAYC,'','加上比例系数 k，变成等式。'));
 add(S,seg(u,.55,.9),'fm5b',{type:'bigtext',x:340,y:300,s:'F = kma',size:52,tip:'k 是比例系数。'});
 add(S,seg(u,.7,1),'fm5c',text(340,410,'k 的数值取决于 F、m、a 单位的选取','tm','单位没规定好，k 就是一个待定的系数。'));
 add(S,seg(u,.85,1),'fm5d',text(340,462,'力的单位应该怎样规定？','th','下面用定律本身来定义力的单位。'))});
step(13,'这样规定：质量为 1 kg 的物体在某力的作用下获得 1 m/s² 的加速度，这个力就是一个单位的力，即 1 kg·m/s²。后人为了纪念牛顿，把它称作“牛顿”，用符号 N 表示——此时 k = 1。',(S,u)=>{
 delList(S,u,['fm5a','fm5arr','fm5b','fm5c','fm5d']);
 add(S,seg(u,0,.2),'g6',{type:'lines',lines:ground(310,90,590),color:GRAYC,width:2.5,x:90,y:310,w:500,h:2,tip:'光滑水平面。'});
 add(S,seg(u,.05,.3),'c6',{type:'car',x:150,y:310,w:90,h:30,fill:BLUE,label:'1 kg',tip:'质量恰为 1 kg 的物体。'});
 add(S,seg(u,.25,.5),'f6',carrow(240,278,350,278,RED,'F = 1 N','就是这个力，从车头出发，大小定义为 1 N。',48));
 add(S,seg(u,.45,.7),'a6',carrow(240,302,320,302,GREEN,'a = 1 m/s²','它产生的加速度是 1 m/s²，方向与力相同。',66));
 add(S,seg(u,.65,.95),'n6',{type:'bigtext',x:340,y:448,s:'1 N = 1 kg·m/s²',size:34,tip:'牛顿的定义：1 千克·米每二次方秒。'});
 add(S,seg(u,.85,1),'n6b',text(340,506,'这样规定后，比例系数 k = 1','ts','单位凑齐，k 就可以取 1。'))});
step(12,'于是牛顿第二定律写成简洁的 F = ma。它不只给出数量关系，还明确方向：加速度 a 的方向与力 F 的方向始终相同——力朝哪边，加速度就朝哪边。',(S,u)=>{
 delList(S,u,['g6','c6','f6','f6l','a6','a6l','n6','n6b']);
 add(S,seg(u,.05,.3),'fm7',{type:'bigtext',x:340,y:110,s:'F = ma',size:56,tip:'牛顿第二定律的表达式。'});
 add(S,seg(u,.2,.4),'g7',{type:'lines',lines:ground(390,90,590),color:GRAYC,width:2.5,x:90,y:390,w:500,h:2,tip:'光滑水平面。'});
 add(S,seg(u,.2,.4),'c7',{type:'car',x:270,y:390,w:90,h:30,fill:BLUE,label:'m',tip:'质量为 m 的小车。'});
 const ph=seg(u,.45,.95);
 const dir=ph<.5?1:-1;
 const fx1=dir>0?362:268,fx2=dir>0?482:148;
 add(S,seg(u,.4,.6),'f7',carrow(fx1,358,fx2,358,RED,'F','红色箭头：力 F，从小车边缘出发。前半段朝右，后半段朝左。',dir>0?18:-18));
 add(S,seg(u,.6,.85),'a7',carrow(fx1,378,fx2,378,GREEN,'a','绿色箭头：加速度 a，方向始终与 F 相同。',dir>0?18:-18));
 add(S,seg(u,.85,1),'v7',text(340,492,'F 与 a 方向始终相同（矢量性）','tm','力反向，加速度也跟着反向。'))});

chapter('3 · 合力与应用');
step(13,'实际物体所受的力往往不止一个，式中的 F 指的是物体所受的合力。比如质量 1100 kg 的汽车：牵引力 2000 N、阻力 437 N，合力是 1563 N，产生的加速度约为 1.42 m/s²。',(S,u)=>{
 delList(S,u,['fm7','g7','c7','f7','a7','v7']);
 add(S,seg(u,0,.2),'g8',{type:'lines',lines:ground(285,60,620),color:GRAYC,width:2.5,x:60,y:285,w:560,h:2,tip:'平直路面。'});
 add(S,seg(u,.05,.25),'c8',{type:'car',x:270,y:285,w:110,h:34,fill:GRAYC,label:'1100 kg',tip:'汽车，质量 1100 kg，数值取自教材例题。'});
 add(S,seg(u,.2,.45),'ft8',carrow(380,252,560,252,RED,'','牵引力 2000 N，从车头出发，箭头长度与力的大小成正比。'));
 add(S,seg(u,.2,.45),'ft8l',text(470,230,'牵引力 2000 N','tm','发动机提供的牵引力，向前。'));
 add(S,seg(u,.35,.55),'fr8',carrow(270,268,231,268,GRAYC,'','阻力 437 N，从车尾出发，与运动方向相反，箭头长度按比例更短。'));
 add(S,seg(u,.35,.55),'fr8l',text(178,246,'阻力 437 N','tm','阻力向后。同一比例下箭头更短。'));
 add(S,seg(u,.55,.8),'fb8',{type:'solid',x:350,y:385,r:7,fill:GRAYC,tip:'受力分析图：把汽车看成一个点，合力从这个点出发。'});
 add(S,seg(u,.55,.85),'fn8',carrow(358,385,499,385,GREEN,'','合力 = 2000 − 437 = 1563 N，从代表汽车的点出发，与 2000 N、437 N 同一比例绘制。'));
 add(S,seg(u,.55,.85),'fn8l',text(428,418,'F合 = 2000 − 437 = 1563 N','th','产生加速度的是合力。'));
 add(S,seg(u,.75,1),'an8',text(340,470,'a = F合/m = 1563/1100 ≈ 1.42 m/s²，方向与合力相同','tm','数值计算，注意单位都是国际单位。'))});
step(12,'用教材的练习数字体会一下：一个物体受到的合力是 4 N 时，产生的加速度为 2 m/s²，由 m = F/a 可知它的质量是 2 kg；若加速度要增大到 6 m/s²，合力就得增大到 12 N。',(S,u)=>{
 delList(S,u,['g8','c8','ft8','ft8l','fr8','fr8l','fb8','fn8','fn8l','an8']);
 add(S,seg(u,.05,.3),'q9a',{type:'bigtext',x:340,y:130,s:'F = ma',size:38,tip:'三个量，知二求一。'});
 add(S,seg(u,.2,.5),'q9b',text(340,225,'F合 = 4 N，a = 2 m/s²  →  m = F/a = 2 kg','th','变形公式 m = F/a。'));
 add(S,seg(u,.45,.75),'q9c',text(340,300,'m = 2 kg，a = 6 m/s²  →  F = ma = 12 N','th','加速度增为 3 倍，合力也要增为 3 倍。'));
 add(S,seg(u,.65,.9),'q9d',{type:'lines',lines:[[[180,380],[500,380]]],color:GRAYC,width:1.6,dash:true,x:180,y:380,w:320,h:2,tip:'分割线。'});
 add(S,seg(u,.7,1),'q9e',text(340,430,'质量一定时：加速度翻几倍，合力就要翻几倍','tm','这正是 a ∝ F 的含义。'));
 add(S,seg(u,.85,1),'q9f',text(340,478,'计算时统一用国际单位：N、kg、m/s²','ts','单位统一，k=1 才成立。'))});
step(12,'回到“质量”的含义：在确定的作用力下，决定物体运动状态变化难易程度的因素就是质量——同样的力，质量越大，加速度越小，运动状态越难改变。这正是用质量描述惯性的原因。',(S,u)=>{
 delList(S,u,['q9a','q9b','q9c','q9d','q9e','q9f']);
 add(S,seg(u,0,.2),'g10',{type:'lines',lines:ground(210,60,620).concat(ground(400,60,620)),color:GRAYC,width:2,x:60,y:210,w:560,h:190,tip:'两条光滑跑道。'});
 const u2=seg(u,.15,.95);
 const x1=90+300*u2*u2,x2=90+75*u2*u2;
 add(S,seg(u,0,.2),'c10a',{type:'car',x:x1,y:210,w:76,h:28,fill:BLUE,label:'m',cap:'质量小',tip:'同样的力，质量小加速度大，跑得快。'});
 add(S,seg(u,0,.2),'c10b',{type:'car',x:x2,y:400,w:130,h:38,fill:PURPLE,label:'4m',cap:'质量大',tip:'同样的力，质量大加速度小，跑得慢。'});
 if(u2>0.02){
  add(S,1,'f10a',carrow(x1+76,187,x1+136,187,RED,'','两辆车的拉力 F 相同，箭头从车头出发、跟着车走、一样长。'));
  add(S,1,'f10b',carrow(x2+130,369,x2+190,369,RED,'','两辆车的拉力 F 相同，箭头从车头出发、跟着车走、一样长。'))}
 add(S,seg(u,.4,.65),'t10a',text(500,262,'同样的 F','ts','控制拉力相同，只改变质量。'));
 add(S,seg(u,.6,1),'t10b',text(340,484,'同样的力：质量越大，运动状态越难改变','th','质量是惯性大小的量度。'))});
step(14,'回顾一下：加速度与力成正比、与质量成反比，是控制变量实验的结论；牛顿第二定律写作 F = ma，其中 F 是合力，a 与 F 方向始终相同；1 N 是使 1 kg 物体产生 1 m/s² 加速度的力。再到模拟器里用一用。',(S,u)=>{
 delList(S,u,['g10','c10a','c10b','f10a','f10b','t10a','t10b']);
 add(S,seg(u,0,.3),'k1',text(340,120,'① 实验结论：m 一定时 a∝F；F 一定时 a∝1/m','th','控制变量法得出的两条结论。'));
 add(S,seg(u,.2,.5),'k2',text(340,215,'② 牛顿第二定律：F = ma','th','F 是物体所受的合力，不是某一个单独的力。'));
 add(S,seg(u,.4,.65),'k3',text(340,310,'③ a 与 F 方向始终相同（矢量性）','th','力朝哪边，加速度就朝哪边。'));
 add(S,seg(u,.55,.8),'k4',text(340,405,'④ 1 N = 使 1 kg 产生 1 m/s² 加速度的力','th','牛顿这个单位就是这样定义的。'));
 add(S,seg(u,.75,1),'k5',text(340,490,'到下面的模拟器调一调 F 和 m，看 a = F/m 怎样决定快慢','ts','这是按定律直接计算的模拟器，用来应用定律、建立直觉。'))});

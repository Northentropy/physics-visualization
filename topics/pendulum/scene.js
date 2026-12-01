/* 单摆 · 分步导览。所有摆动动画按 θ=θ₀cos(2πt/T)、T=2π√(l/g) 逐帧计算，1× 速度下为真实时间；摆角不超过 5°。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.3" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const lineObj=(lines,color=GRAYC,width=2.5,tip='',dash=false)=>({type:'lines',lines,color,width,tip,dash});
const wipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const G0=9.8;
const periodT=(l,g)=>2*Math.PI*Math.sqrt(l/g);
/* 画单摆：悬点支架、摆线（始终连接悬点和摆球边缘）、摆球。返回球心坐标。 */
function drawPend(S,op,pfx,px,py,Lpx,th,r,fill,tipBob){
 const bx=px+Lpx*Math.sin(th),by=py+Lpx*Math.cos(th);
 const len=Math.hypot(bx-px,by-py)||1,ux=(bx-px)/len,uy=(by-py)/len;
 add(S,op,pfx+'sup',{type:'lines',lines:[[[px-42,py],[px+42,py]],[[px-32,py],[px-20,py-12]],[[px-8,py],[px+4,py-12]],[[px+16,py],[px+28,py-12]]],color:GRAYC,width:3,x:px-42,y:py-12,w:84,h:14,tip:'悬点固定在横梁上，摆动中悬点不动。'});
 add(S,op,pfx+'str',{type:'lines',lines:[[[px,py],[bx-ux*r,by-uy*r]]],color:GRAYC,width:2.4,x:Math.min(px,bx)-2,y:py,w:Math.abs(bx-px)+4,h:len,tip:'细线不可伸长、质量忽略，始终连接悬点和摆球。'});
 add(S,op,pfx+'bob',{type:'solid',x:bx,y:by,r,fill,tip:tipBob||'摆球。小球的直径与线长相比可以忽略，看成质点。'});
 return [bx,by];
}
/* 平衡位置竖直虚线 + 最低点 O 标记 */
function eqLine(S,op,pfx,px,py,Lpx,labelO=true){
 add(S,op,pfx+'eq',{type:'lines',lines:[[[px,py+6],[px,py+Lpx+34]]],color:BLUE,width:1.8,dash:true,x:px,y:py+6,w:2,h:Lpx+28,tip:'蓝色虚线经过最低点的平衡位置 O。'});
 if(labelO)add(S,op,pfx+'eql',{type:'solid',x:px,y:py+Lpx,r:4.5,fill:BLUE,label:'O',lx:px+22,ly:py+Lpx+2,tip:'平衡位置 O：摆球静止时所在的最低点。'});
}
/* 摆动圆弧虚线（左右对称整段，用于往复运动示意） */
function arcPath(px,py,Lpx,thMax,n=40){
 const pts=[];
 for(let i=0;i<=n;i++){const a=-thMax+2*thMax*i/n;pts.push([px+Lpx*Math.sin(a),py+Lpx*Math.cos(a)])}
 return pts;
}
/* 只画竖直方向（O）到角 θ（P）的单侧圆弧 */
function arcOP(px,py,Lpx,th,n=30){
 const pts=[];
 for(let i=0;i<=n;i++){const a=th*i/n;pts.push([px+Lpx*Math.sin(a),py+Lpx*Math.cos(a)])}
 return pts;
}
/* 实时摆动角：tSec 为本步已经过的秒数（1× 速度即真实时间） */
function swingTheta(th0Deg,l,g,tSec){
 return th0Deg*Math.PI/180*Math.cos(2*Math.PI*tSec/periodT(l,g));
}

chapter('1 · 从实际摆到单摆');
step(12,'钟摆、秋千、悬挂起来的小球：把小球拉离最低点释放，它就在竖直平面内来回摆动。先看清这个运动，再回答一个问题：小球的摆动是不是简谐运动？',(S,u)=>{
 wipe(S,u);
 const px=255,py=95,L=170,tSec=u*12,th=swingTheta(5,1,G0,tSec);
 const T=periodT(1,G0);
 add(S,seg(u,0,.15),'arc1',{type:'lines',lines:[arcPath(px,py,L,5*Math.PI/180)],color:PURPLE,width:1.8,dash:true,x:px-20,y:py+150,w:40,h:24,tip:'紫色虚线表示摆球往复经过的圆弧。'});
 eqLine(S,seg(u,.1,.24),'p1',px,py,L);
 const[bx,by]=drawPend(S,seg(u,.02,.14),'pd1',px,py,L,th,16,AMBER,'摆球在最低位置附近沿圆弧往复运动。');
 add(S,seg(u,.2,.34),'lab1a',text(px-72,py-22,'悬点','tm','细线上端固定不动的点。'));
 add(S,seg(u,.3,.44),'lab1b',text(px-92,py+98,'摆线','tm','尽量细的线，长度不变。'));
 add(S,seg(u,.42,.56),'lab1c',text(bx+92,by+26,'摆球','tm','质量大、体积小的小球。'));
 add(S,seg(u,.5,.66),'note1',{type:'formulaCard',x:492,y:150,w:240,h:72,s:`摆动按真实时间绘制`,sub:`摆长 1 m 时周期约 ${xf(T)} s`,tip:'本页所有摆动都严格按 T=2π√(l/g) 逐帧计算；1× 播放速度下与真实时间一致。'});
 add(S,seg(u,.66,.86),'q1',{type:'formulaCard',x:492,y:268,w:240,h:82,s:'小球的摆动是否为简谐运动？',sub:'教材本节开篇的问题',tip:'判断依据：回复力是否与位移成正比、方向相反，或位移—时间关系是否为正弦。'});
 add(S,seg(u,.86,1),'key1',text(492,352,'先建立理想模型，再作分析','tm','研究实际物体前先抓住主要因素。'))});
step(13,'如果细线的长度不可改变，细线的质量与小球相比可以忽略，球的直径与线的长度相比也可以忽略，这样的装置就叫作单摆。单摆是实际摆的理想化模型；空气等阻力也要可以忽略，所以实验时尽量选质量大、体积小的球和尽量细的线。',(S,u)=>{
 wipe(S,u);
 const px=205,py=88,L=235;
 eqLine(S,seg(u,.02,.16),'p2',px,py,L,false);
 const[bx,by]=drawPend(S,seg(u,.02,.16),'pd2',px,py,L,0,16,AMBER,'摆球静止在最低位置。');
 add(S,seg(u,.2,.34),'l2a',text(px-68,py-24,'悬点固定','tm','悬挂方式要让悬点在摆动中不松动。'));
 add(S,seg(u,.3,.46),'l2b',text(px+96,py+110,'细线','tm','长度不可改变；质量与小球相比可以忽略。'));
 add(S,seg(u,.42,.58),'l2c',text(px+98,py+L+4,'摆球','tm','直径与线长相比可以忽略。'));
 add(S,seg(u,.5,.66),'c2a',{type:'formulaCard',x:487,y:120,w:300,h:70,s:'① 线不可伸长',sub:'摆长 l 在摆动中保持不变',tip:'线的伸缩性要小；教材实验要求选伸缩性小的线。'});
 add(S,seg(u,.6,.76),'c2b',{type:'formulaCard',x:487,y:212,w:300,h:70,s:'② 线的质量忽略',sub:'与小球相比可以忽略',tip:'尽量选细的线。'});
 add(S,seg(u,.7,.86),'c2c',{type:'formulaCard',x:487,y:304,w:300,h:70,s:'③ 球的直径 ≪ 线长',sub:'摆球可以看成质点',tip:'尽量选体积小的球。'});
 add(S,seg(u,.8,1),'c2d',{type:'formulaCard',x:487,y:408,w:300,h:82,s:'还有一个条件：阻力忽略',sub:'选质量大、体积小的球和尽量细的线',tip:'与重力及线的拉力相比，空气等阻力可以忽略；这是教材在边栏强调的条件。'})});

chapter('2 · 回复力与小角度近似');
step(13,'把摆球拉离平衡位置 O 后释放，摆球沿圆弧做往复运动。当摆球运动到某一位置 P 时，摆线与竖直方向夹角为 θ。此时摆球只受两个力：重力 G 和摆线拉力 F_T。',(S,u)=>{
 wipe(S,u);
 const px=300,py=82,L=258,thD=28,th=thD*Math.PI/180;
 const[bx,by]=drawPend(S,seg(u,.02,.14),'pd3',px,py,L,th,16,AMBER,'位置 P 处的摆球。为看清几何关系，图中摆角画得比实际的 5° 偏大。');
 eqLine(S,seg(u,.06,.18),'p3',px,py,L);
 add(S,seg(u,.1,.22),'arc3',{type:'lines',lines:[arcOP(px,py,L,th)],color:PURPLE,width:1.8,dash:true,x:px,y:py+200,w:bx-px,h:L-40,tip:'紫色虚线是摆球从平衡位置 O 到 P 经过的圆弧。'});
 const arcPts=[];for(let i=0;i<=20;i++){const a=th*i/20;arcPts.push([px+52*Math.sin(a),py+52*Math.cos(a)])}
 add(S,seg(u,.2,.34),'theta3',{type:'lines',lines:[arcPts],color:GREEN,width:2.4,x:px,y:py,w:52,h:52,tip:'绿色弧线标出摆线与竖直方向的夹角 θ。'});
 add(S,seg(u,.26,.4),'thetal3',text(px+62,py+40,'θ','tm','摆线与竖直方向的夹角。'));
 add(S,seg(u,.38,.54),'garrow3',carrow(bx,by,bx,by+96,GRAYC,'G','重力 G=mg，竖直向下。',16,4));
 add(S,seg(u,.5,.66),'tarrow3',carrow(bx,by,bx-(bx-px)*.42,by-(by-py)*.42,BLUE,'F_T','摆线拉力 F_T，沿摆线指向悬点。',4,-16));
 add(S,seg(u,.66,.82),'plab3',text(bx+34,by-20,'P','th','摆球所在的某一位置。'));
 add(S,seg(u,.8,1),'key3',{type:'formulaCard',x:340,y:478,w:560,h:64,s:'沿圆弧的往复运动，是谁把摆球拉向 O？',sub:'下一步把重力按圆弧的切线方向和摆线方向分解',tip:'回复力不是额外的一个力，而是某个力（或分力）起的作用。'})});
step(13,'把重力 G 沿圆弧切线方向和摆线方向分解：沿摆线方向的分力 mg cosθ 与拉力一起沿摆线作用；沿切线方向的分力 F=mg sinθ 指向平衡位置 O——正是这个力充当回复力，迫使摆球回到平衡位置。',(S,u)=>{
 wipe(S,u);
 const px=300,py=82,L=258,thD=28,th=thD*Math.PI/180;
 const[bx,by]=drawPend(S,seg(u,.02,.1),'pd4',px,py,L,th,16,AMBER,'位置 P 处的摆球。图中摆角画得偏大，只为看清分解。');
 eqLine(S,seg(u,.04,.12),'p4',px,py,L,false);
 add(S,seg(u,.06,.14),'arc4',{type:'lines',lines:[arcOP(px,py,L,th)],color:PURPLE,width:1.8,dash:true,x:px,y:py+200,w:bx-px,h:L-40,tip:'摆球沿圆弧运动。'});
 const gl=112;
 const gx2=bx,gy2=by+gl;
 const txu=-Math.cos(th),tyu=Math.sin(th);
 const rxu=Math.sin(th),ryu=Math.cos(th);
 const ft=gl*Math.sin(th),fr=gl*Math.cos(th);
 const txx=bx+txu*ft,tyy=by+tyu*ft;
 const rxx=bx+rxu*fr,ryy=by+ryu*fr;
 /* 所有力统一从球心出发绘制：分力矢量长度按 gl 的 sin/cos，几何上严格满足 F切+F径=G，虚线平行四边形闭合 */
 add(S,seg(u,.1,.2),'garrow4',carrow(bx,by,gx2,gy2,GRAYC,'G','重力 G=mg 竖直向下，是被分解的力；箭头从球心出发。',16,4));
 add(S,seg(u,.24,.4),'farrow4',carrow(bx,by,txx,tyy,ORANGE,'','橙色箭头：重力沿圆弧切线方向的分力 F=mg sinθ，它就是回复力，指向平衡位置 O。',0,0));
 add(S,seg(u,.24,.4),'flab4',text(txx-8,tyy+26,'F=mg sinθ','tm','切向分力沿圆弧切线、指向平衡位置 O，充当回复力。'));
 add(S,seg(u,.34,.5),'rarrow4',carrow(bx,by,rxx,ryy,'#94a3b8','','灰色箭头：重力沿摆线方向的分力 mg cosθ。',0,0));
 add(S,seg(u,.44,.58),'rlab4',text(rxx+20,ryy+26,'mg cosθ','tm','沿摆线方向的分力，与拉力一起沿摆线作用。'));
 add(S,seg(u,.3,.46),'para4',{type:'lines',lines:[[[txx,tyy],[gx2,gy2]],[[rxx,ryy],[gx2,gy2]]],color:PURPLE,width:1.6,dash:true,x:Math.min(txx,bx),y:Math.min(tyy,by),w:Math.abs(gx2-txx)+40,h:Math.abs(gy2-tyy)+20,tip:'紫色虚线补出分解的平行四边形：两个分力按矢量相加正好等于重力 G。'});
 add(S,seg(u,.52,.64),'tarrow4',carrow(bx,by,bx-(bx-px)*.36,by-(by-py)*.36,BLUE,'F_T','拉力沿摆线指向悬点。',4,-16));
 add(S,seg(u,.66,.84),'notall4',{type:'formulaCard',x:166,y:500,w:290,h:88,s:'回复力 ≠ 全部合力',sub:'经过 O 时回复力为 0，合力不为 0',tip:'回复力只是重力沿切线方向的分力。摆球沿圆弧运动还需要向心力：拉力与重力沿摆线方向分力的合力提供向心力，F_T−mg cosθ=mv²/l；经过平衡位置时切向分力为 0，但速度最大，向心力不为 0。'});
 add(S,seg(u,.84,1),'key4',{type:'formulaCard',x:500,y:500,w:320,h:88,s:'回复力 F = mg sinθ',sub:'重力的切向分力，指向平衡位置 O',tip:'教材图 2.4-1 的分析结论：回复力不是额外多出来的力。'})});step(13,'回复力与位移成正比、方向相反吗？一般情形下并不成立。但是当摆角 θ 很小时情况不同了：θ 用弧度表示时 sinθ≈θ，圆弧可以看成直线，圆弧 OP 的长度可认为与位移 x 的大小相等。中学阶段通常把“摆角很小”控制在约 5° 以内。',(S,u)=>{
 wipe(S,u);
 /* 左：大角度，圆弧明显弯曲；右：小角度，圆弧接近直线 */
 const draw=(pfx,px,py,L,thD,tag)=>{
  const th=thD*Math.PI/180;
  add(S,seg(u,.04,.16),pfx+'frame',{type:'lines',lines:[[[px,py],[px,py+L+24]]],color:BLUE,width:1.6,dash:true,x:px,y:py,w:2,h:L+24,tip:'竖直方向参考虚线。'});
  add(S,seg(u,.04,.16),pfx+'arc',{type:'lines',lines:[arcOP(px,py,L,th)],color:PURPLE,width:2.6,x:px,y:py,w:L*Math.sin(th)+4,h:L,tip:'紫色曲线是摆球从 O 到 P 实际经过的圆弧。'});
  const bx=px+L*Math.sin(th),by=py+L*Math.cos(th);
  add(S,seg(u,.1,.22),pfx+'str',{type:'lines',lines:[[[px,py],[bx,by]]],color:GRAYC,width:2.2,x:Math.min(px,bx),y:py,w:Math.abs(bx-px)||2,h:L,tip:'摆线。'});
  add(S,seg(u,.1,.22),pfx+'chord',{type:'lines',lines:[[[px,py+L],[bx,by]]],color:GREEN,width:2.2,x:Math.min(px,bx),y:Math.min(py+L,by),w:Math.abs(bx-px)||2,h:Math.abs(by-py-L)||2,tip:'绿色线段连接 O 与 P，用来比较圆弧与直线的差别。'});
  add(S,seg(u,.16,.28),pfx+'o',{type:'solid',x:px,y:py+L,r:4.5,fill:BLUE,label:'O',lx:px-18,ly:py+L,tip:'平衡位置。'});
  add(S,seg(u,.16,.28),pfx+'p',{type:'solid',x:bx,y:by,r:8,fill:AMBER,label:'P',lx:bx+22,ly:by-8,tip:'摆球位置。'});
  add(S,seg(u,.2,.32),pfx+'tag',text(px+8,py-26,tag,'th','对比用的两种摆角。'));
 };
 draw('big5',150,108,240,30,'摆角 30°：圆弧明显弯曲');
 draw('sml5',462,108,240,5,'摆角 5°：圆弧接近直线');
 add(S,seg(u,.4,.56),'cmp5',{type:'formulaCard',x:170,y:440,w:280,h:76,s:'θ=5°=0.0873 rad',sub:'sinθ=0.0872 · 相差不到 0.2%',tip:'θ 必须用弧度表示才有 sinθ≈θ；数据按教材小角度范围给出。'});
 add(S,seg(u,.52,.68),'cmp5b',{type:'formulaCard',x:508,y:440,w:280,h:76,s:'θ=10°=0.1745 rad',sub:'sinθ=0.1736 · 偏差开始变大',tip:'摆角越大，近似越差；所以实验要把摆角控制在很小范围。'});
 add(S,seg(u,.72,1),'key5',{type:'formulaCard',x:340,y:522,w:580,h:56,s:'θ 很小（约 5° 以内）：sinθ≈θ，圆弧 OP≈位移 x，弧线可看成直线',tip:'教材原文：用弧度表示的 θ 与它的正弦 sinθ 近似相等。'})});
step(13,'于是回复力可以写成位移的形式：F=mg sinθ≈mgθ，而 θ=OP弧/l≈x/l（θ 用弧度时前一段是定义，近似在后一段），所以 F=−(mg/l)x。负号表示回复力与位移方向相反。对确定的单摆，m 和 l 一定，mg/l 是常量，记作 k——F=−kx，单摆在摆角很小的情况下做简谐运动。',(S,u)=>{
 wipe(S,u);
 const px=180,py=96,L=210,th=4*Math.PI/180;
 const[bx,by]=drawPend(S,seg(u,.02,.12),'pd6',px,py,L,th,15,AMBER,'小角度下摆球沿接近直线的圆弧往复。');
 eqLine(S,seg(u,.04,.14),'p6',px,py,L);
 const chain=[
  ['sinθ ≈ θ（θ 用弧度）','小角度近似',.1],
  ['θ = OP弧/l ≈ x/l','前者是弧度定义，后者才是近似',.26],
  ['F = −(mg/l)·x','负号：回复力与位移反向',.42],
  ['mg/l 是常量，记作 k → F = −kx','与弹簧振子回复力形式相同',.58]
 ];
 chain.forEach((c,i)=>{
  add(S,seg(u,c[2],c[2]+.16),'fc6'+i,{type:'formulaCard',x:487,y:102+i*88,w:310,h:66,s:c[0],sub:c[1],tip:'教材第 47 页的推导链条。'});
  if(i<3)add(S,seg(u,c[2]+.1,c[2]+.2),'fa6'+i,carrow(487,102+i*88+36,487,102+(i+1)*88-36,GREEN,'','推导方向。',0,0));
 });
 add(S,seg(u,.74,1),'key6',{type:'formulaCard',x:340,y:500,w:590,h:64,s:'结论：摆角很小时，单摆做简谐运动',sub:'前提条件不能丢：摆角很小、阻力忽略',tip:'教材原文结论。小角度条件通常取约 5° 以内。'})});

chapter('3 · 单摆的周期');
step(13,'单摆的周期与哪些因素有关？按教材的演示，把两个摆挂上横梁同时释放。先看第一组：摆球质量、摆长相同，振幅不同（都在小偏角下）；再看第二组：摆长、振幅相同，摆球质量不同。两种情况下两摆都始终同步——周期相同。',(S,u)=>{
 wipe(S,u);
 const py=88,L=205,pxA=215,pxB=465,T=periodT(1,G0);
 const half=u<.48,qq=u<.48?u/.48:(u-.48)/.52,tSec=qq*13*(u<.48?0.48:0.52);
 eqLine(S,seg(u,.02,.1),'p7a',pxA,py,L,false);
 eqLine(S,seg(u,.02,.1),'p7b',pxB,py,L,false);
 if(u<.48){
  const thA=swingTheta(5,1,G0,tSec),thB=swingTheta(3,1,G0,tSec);
  drawPend(S,seg(u,.02,.08),'pd7a',pxA,py,L,thA,16,AMBER,'左摆：振幅较大。');
  drawPend(S,seg(u,.02,.08),'pd7b',pxB,py,L,thB,16,AMBER,'右摆：振幅较小。');
  add(S,seg(u,.06,.2),'case7',{type:'formulaCard',x:340,y:418,w:520,h:64,s:'第 1 组：质量、摆长相同，振幅不同',sub:'最大摆角 5° 与 3°（都在小偏角下），用最大摆角表示振幅大小',tip:'教材演示第一种情况。'});
  add(S,seg(u,.2,.42),'sync7',text(340,478,'两摆始终同步：周期与振幅无关','th','同时释放后，两摆每时每刻摆向相同、快慢相同。'));
 }else{
  const th=swingTheta(4,1,G0,tSec);
  drawPend(S,seg(u,.5,.56),'pd7a',pxA,py,L,th,13,AMBER,'左摆：质量较小。');
  drawPend(S,seg(u,.5,.56),'pd7b',pxB,py,L,th,20,CYAN,'右摆：质量较大。');
  add(S,seg(u,.54,.68),'case7',{type:'formulaCard',x:340,y:418,w:520,h:64,s:'第 2 组：摆长、振幅相同，摆球质量不同',sub:'两球大小差异仅表示质量不同',tip:'教材演示第二种情况。'});
  add(S,seg(u,.68,.92),'sync7',text(340,478,'两摆仍然同步：周期与摆球质量无关','th','质量不同的两摆依然每时每刻摆向相同。'));
 }
 add(S,seg(u,.9,1),'note7',text(340,516,'两组实验装置示意，摆角、节奏按真实规律绘制','ts','动画在 1× 速度下按真实时间运行。'))});
step(13,'第三组：振幅、摆球质量相同，摆长不同——一个摆长 1.0 m，一个摆长 0.25 m。同时释放后紧盯两摆：短摆每完成 2 次全振动，长摆才完成 1 次。摆长越长，周期越大。',(S,u)=>{
 wipe(S,u);
 const py=72,pxA=190,pxB=480;
 const LA=230,LB=57.5,lA=1,lB=.25;
 const TA=periodT(lA,G0),TB=periodT(lB,G0);
 const tSec=u*13;
 eqLine(S,seg(u,.02,.1),'p8a',pxA,py,LA,false);
 eqLine(S,seg(u,.02,.1),'p8b',pxB,py,LB,false);
 const thA=swingTheta(4,lA,G0,tSec),thB=swingTheta(4,lB,G0,tSec);
 drawPend(S,seg(u,.02,.08),'pd8a',pxA,py,LA,thA,15,AMBER,'长摆：摆长 1.0 m，周期约 2.01 s。');
 drawPend(S,seg(u,.02,.08),'pd8b',pxB,py,LB,thB,15,CYAN,'短摆：摆长 0.25 m，周期约 1.00 s。');
 add(S,seg(u,.06,.18),'lenlab8a',text(pxA,py+LA+42,'摆长 1.0 m','tm','长摆摆长。'));
 add(S,seg(u,.06,.18),'lenlab8b',text(pxB,py+LB+116,'摆长 0.25 m','tm','短摆摆长。'));
 const nA=Math.floor(tSec/TA),nB=Math.floor(tSec/TB);
 add(S,seg(u,.12,.2),'cnt8a',text(pxA+98,py+LA-40,`全振动 ${nA} 次`,'th','数字实时统计长摆已完成的全振动次数，用来直接比较快慢。'));
 add(S,seg(u,.12,.2),'cnt8b',text(pxB+92,py+LB+40,`全振动 ${nB} 次`,'th','数字实时统计短摆已完成的全振动次数。'));
 add(S,seg(u,.24,.4),'ratio8',{type:'formulaCard',x:340,y:438,w:540,h:64,s:`摆长之比 4 : 1，周期之比 2 : 1`,sub:`长摆约 ${TA.toFixed(2)} s · 短摆约 ${TB.toFixed(2)} s（g 取 9.8 m/s²）`,tip:'严格按 T=2π√(l/g) 计算：摆长 4 倍，周期 2 倍。'});
 add(S,seg(u,.5,.72),'resync8',{type:'formulaCard',x:340,y:512,w:540,h:56,s:`每过约 ${TA.toFixed(2)} s，两摆再次同时回到出发点`,sub:'盯住这一点，最容易看出周期倍数关系',tip:'短摆周期恰为长摆一半，所以每隔一个长摆周期两摆重新同步。'})});
step(13,'惠更斯的研究给出了定量关系：单摆做简谐运动的周期 T 与摆长 l 的二次方根成正比，与重力加速度 g 的二次方根成反比，与振幅、摆球质量无关——T=2π√(l/g)。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,.04,.2),'formula9',{type:'formulaCard',x:340,y:130,w:430,h:96,s:'T = 2π√(l / g)',sub:'惠更斯确定的单摆周期公式',tip:'l 是悬点到球心的摆长，g 是重力加速度。适用条件：摆角很小的简谐运动。'});
 add(S,seg(u,.18,.32),'huy9',text(340,216,'惠更斯（1629—1695）· 用单摆周期公式奠定了摆钟计时的基础','ts','教材“科学漫步”：周期公式的发现让定量计时成为可能。'));
 const rows=[[.25,1.00],[.5,1.42],[1,2.01],[2,2.84]];
 rows.forEach((r,i)=>{
  const x=118+i*148;
  add(S,seg(u,.34+i*.08,.5+i*.08),'cell9'+i,{type:'formulaCard',x,y:330,w:132,h:74,s:`l = ${xf(r[0])} m`,sub:`T ≈ ${xf(periodT(r[0],G0))} s`,tip:'按 T=2π√(l/g)、g 取 9.8 m/s² 计算。'});
 });
 add(S,seg(u,.62,.8),'scale9',{type:'formulaCard',x:340,y:442,w:560,h:64,s:'摆长变为 4 倍 → 周期变为 2 倍',sub:'因为 T 与 √l 成正比，不是与 l 成正比',tip:'上一步两摆对比中 1.0 m 与 0.25 m 正是这个关系。'});
 add(S,seg(u,.8,1),'indep9',text(340,508,'注意：公式里没有振幅，也没有摆球质量 m','tm','周期与振幅无关叫摆的等时性；周期也与摆球质量无关。'))});
step(13,'用公式算教材练习题：周期 2 s 的单摆叫秒摆，摆长 l=gT²/(4π²)≈1 m。把地球上的秒摆拿到月球，月球上自由落体加速度为 1.6 m/s²，周期变成 T′=2π√(1/1.6)≈5 s，做 50 次全振动约要 250 s。',(S,u)=>{
 wipe(S,u);
 const py=78,pxA=180,pxB=430,L=150;
 const TE=periodT(1,G0),TM=periodT(1,1.6);
 const tSec=u*13;
 eqLine(S,seg(u,.02,.1),'p10a',pxA,py,L,false);
 eqLine(S,seg(u,.02,.1),'p10b',pxB,py,L,false);
 const thE=swingTheta(4,1,G0,tSec),thM=swingTheta(4,1,1.6,tSec);
 drawPend(S,seg(u,.02,.08),'pd10a',pxA,py,L,thE,15,AMBER,'地球上的秒摆：摆长约 1 m，周期约 2 s。');
 drawPend(S,seg(u,.02,.08),'pd10b',pxB,py,L,thM,15,PURPLE,'月球上的同一个摆：g 变小，周期变长约 5 s。');
 add(S,seg(u,.06,.18),'plab10a',text(pxA,py+L+40,'地球 g=9.8 m/s²','tm','地球上的秒摆。'));
 add(S,seg(u,.06,.18),'plab10b',text(pxB,py+L+40,'月球 g=1.6 m/s²','tm','月球上的同一单摆。'));
 const nE=Math.floor(tSec/TE),nM=Math.floor(tSec/TM);
 add(S,seg(u,.14,.22),'cnt10a',text(pxA+108,py+L-56,`全振动 ${nE} 次`,'tm','实时统计地球摆完成的全振动次数。'));
 add(S,seg(u,.14,.22),'cnt10b',text(pxB+104,py+L-56,`全振动 ${nM} 次`,'tm','实时统计月球摆完成的全振动次数。'));
 add(S,seg(u,.3,.48),'calc10a',{type:'formulaCard',x:340,y:408,w:560,h:62,s:'秒摆：T=2 s → l = gT²/(4π²) ≈ 1 m',sub:'教材练习第 2 题',tip:'由 T=2π√(l/g) 变形：两边平方再解出 l。'});
 add(S,seg(u,.48,.7),'calc10b',{type:'formulaCard',x:340,y:478,w:560,h:66,s:'月球：T′ = 2π√(l/g′) = 2π√(1/1.6) ≈ 5 s',sub:'50 次全振动约 250 s',tip:'数值与教材习题答案一致：T′≈5 s，50 次全振动约 250 s。'})});

chapter('4 · 实验：用单摆测量重力加速度');
step(13,'把周期公式变形：两边平方解出 g=4π²l/T²。只要测出摆长 l 和周期 T，就能算出重力加速度——惠更斯当年就是这样测出巴黎的重力加速度的。注意：摆长是摆线长度和小球半径之和，即悬点到球心的距离。',(S,u)=>{
 wipe(S,u);
 const px=195,py=92,L=225;
 const[bx,by]=drawPend(S,seg(u,.02,.14),'pd11',px,py,L,0,17,AMBER,'实验用单摆：细线穿过球上的小孔，上端固定在铁架台铁夹上。');
 add(S,seg(u,.14,.28),'meas11',{type:'lines',lines:[[[px-52,py],[px-52,by]],[[px-58,py],[px-46,py]],[[px-58,by],[px-46,by]]],color:GREEN,width:2.6,x:px-58,y:py,w:12,h:by-py,tip:'绿色标注线：摆长 l 从悬点量到球心。'});
 add(S,seg(u,.24,.38),'measlab11',text(px-118,py+112,'摆长 l','tm','悬点到球心的距离。'));
 add(S,seg(u,.34,.48),'sum11',{type:'lines',lines:[[[px-30,py+L-17],[px-30,by]],[[px-36,py+L-17],[px-24,py+L-17]]],color:ORANGE,width:2.2,x:px-36,y:py+L-17,w:12,h:34,tip:'小球半径这一小段容易被漏掉。'});
 add(S,seg(u,.44,.56),'sumlab11',text(px+118,py+L-2,'+ 小球半径','tm','摆长=摆线长度+小球半径；只量线长是教材练习指出的错误。'));
 add(S,seg(u,.52,.68),'gform11',{type:'formulaCard',x:490,y:138,w:300,h:74,s:'g = 4π²l / T²',sub:'由 T=2π√(l/g) 两边平方变形',tip:'实验思路：测 l 和 T，算 g。'});
 add(S,seg(u,.66,.82),'need11',{type:'formulaCard',x:490,y:244,w:300,h:74,s:'要测两个量',sub:'摆长 l · 周期 T',tip:'l 用刻度尺（必要时配合游标卡尺测球径）测量，T 用停表测量。'});
 add(S,seg(u,.82,1),'his11',text(490,330,'惠更斯曾用这个方法测出巴黎的重力加速度','ts','教材“实验思路”原文。'))});
step(12,'周期怎么测才准？一次全振动只有约 2 s，按停表的误差就有零点几秒。改进方法：摆球摆动稳定后，从摆球经过平衡位置开始计时，用停表测出几十次（例如 30 或 50 次）全振动的总时间 t，再除以次数——T=t/n，误差被分摊到几十分之一。',(S,u)=>{
 wipe(S,u);
 const px=200,py=88,L=212,l=1,T=periodT(l,G0),tSec=u*12;
 eqLine(S,seg(u,.02,.1),'p12',px,py,L);
 const th=swingTheta(4,l,G0,tSec);
 drawPend(S,seg(u,.02,.08),'pd12',px,py,L,th,16,AMBER,'实验中的单摆，摆角约 4°。');
 const n=Math.floor(tSec/T);
 add(S,seg(u,.1,.2),'watch12',{type:'box',x:430,y:96,w:190,h:120,c:'frame',tip:'停表示意：从摆球经过平衡位置时开始计时。'});
 add(S,seg(u,.14,.22),'wtime12',text(525,140,`${xf(tSec)} s`,'th','停表读数（示意），记录总时间 t。'));
 add(S,seg(u,.18,.26),'wn12',text(525,180,`第 ${n+1} 次全振动`,'tm','数全振动次数：经过平衡位置且同向运动算一次。'));
 add(S,seg(u,.3,.46),'why12',{type:'formulaCard',x:525,y:290,w:240,h:82,s:'为什么测几十次？',sub:'按表误差分摊，T=t/n 更准',tip:'教材“思考与讨论”：测多次全振动再计算比测单次好。'});
 add(S,seg(u,.5,.68),'start12',{type:'formulaCard',x:525,y:398,w:240,h:82,s:'从平衡位置开始计时',sub:'那里速度最大，判断最准',tip:'教材练习 E：释放摆球，从摆球经过平衡位置开始计时，测 50 次全振动的时间 t，T=t/50。'});
 add(S,seg(u,.58,.74),'plane12',{type:'formulaCard',x:200,y:430,w:280,h:64,s:'在同一竖直平面内摆动',sub:'不要形成圆锥摆',tip:'教材实验注意事项：摆球应在竖直平面内摆动。'});
 add(S,seg(u,.74,1),'key12',{type:'formulaCard',x:340,y:508,w:580,h:60,s:'数据处理：算出每组 g，再取平均值',sub:'也可作 T²-l 图像，用图线斜率求 g',tip:'教材“数据分析”：多测几组取平均，或图像法处理。'})});

chapter('5 · 回顾');
step(12,'回顾：单摆是理想化模型；小角度下重力的切向分力充当回复力，F=−(mg/l)x=−kx，单摆做简谐运动；周期 T=2π√(l/g)，与振幅和摆球质量无关；用单摆测重力加速度要量准摆长、测几十次全振动求周期。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.22),'k1',text(340,95,'① 单摆：线不可伸长、线质量忽略、球直径忽略的理想模型','th','阻力也要可以忽略。'));
 add(S,seg(u,.15,.38),'k2',text(340,178,'② 回复力是重力沿圆弧切线方向的分力 F=mg sinθ','th','不是额外的力，方向指向平衡位置 O。'));
 add(S,seg(u,.32,.54),'k3',text(340,261,'③ 摆角很小（约 5° 以内）：sinθ≈θ → F=−kx，是简谐运动','th','条件丢了，结论就不成立。'));
 add(S,seg(u,.5,.72),'k4',text(340,344,'④ T=2π√(l/g)：摆长越长周期越大，与振幅、质量无关','th','摆长 4 倍，周期 2 倍。'));
 add(S,seg(u,.68,.88),'k5',text(340,427,'⑤ 测 g=4π²l/T²：摆长量到球心，测几十次全振动求平均','th','从平衡位置开始计时。'));
 add(S,seg(u,.84,1),'k6',text(340,505,'到下面的实验台亲手调一调，并模拟测一次重力加速度','tm','重点核对：周期读数和摆动快慢是否与公式一致。'))});

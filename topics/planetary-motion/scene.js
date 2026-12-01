/* 行星的运动 · 分步导览。开普勒运动用开普勒方程求解，快慢比例与真实的面积定律一致。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+14,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('shape',(it,T,o,tp)=>`<path d="${it.d}" fill="${it.fill||'none'}" fill-opacity="${it.fop??1}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??2}"${it.dash?' stroke-dasharray="6 5"':''}${o}${tp}/>`);
registerType('elli',(it,T,o,tp)=>`<ellipse cx="${it.x}" cy="${it.y}" rx="${it.rx}" ry="${it.ry}" fill="none" stroke="${it.color||'#94a3b8'}" stroke-width="${it.sw||1.6}"${it.dash?' stroke-dasharray="6 5"':''}${o}${tp}/>`,{centered:true});
const SUNY='#f59e0b',PBLUE='#0284c7',PAMBER='#d97706',PUR='#7c3aed',PGRAY='#64748b',AREA1='#ea580c',AREA2='#7c3aed',REDX='#dc2626';
const TAU=Math.PI*2;
function keplerE(M,e){M=((M%TAU)+TAU)%TAU;let E=M;for(let i=0;i<10;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return E}
/* 以(cx,cy)为中心、半长轴a(水平)、半短轴b的椭圆，太阳在左焦点。 */
function orbiter(cx,cy,a,b){
 const e=Math.sqrt(Math.max(0,1-b*b/(a*a))),c=Math.sqrt(Math.max(0,a*a-b*b));
 return{
  e,c,sunx:cx-c,suny:cy,
  pos(M){const E=keplerE(M,e);return[cx-a*Math.cos(E),cy+b*Math.sin(E),E]},
  wedgeD(m1,m2,n){n=n||26;let pts=[(cx-c).toFixed(1)+' '+cy.toFixed(1)];
   for(let i=0;i<=n;i++){const M=m1+(m2-m1)*i/n,E=keplerE(M,e);pts.push((cx-a*Math.cos(E)).toFixed(1)+' '+(cy+b*Math.sin(E)).toFixed(1))}
   return 'M'+pts.join(' L')+' Z'},
  ellipse:{x:cx,y:cy,rx:a,ry:b}
 };
}
/* 第7-9步共用的夸张扁率轨道（仅为看清椭圆形状，真实行星轨道接近圆）。 */
const ORB=orbiter(340,262,200,160);
function tangDir(cx,cy,a,b,E){const dx=a*Math.sin(E),dy=b*Math.cos(E),l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]}

chapter('1 · 地心说与日心说');
step(13,'在古代，人们对天体运动有地心说和日心说两种对立的看法。地心说认为地球是宇宙的中心，静止不动，太阳、月球以及其他星体都绕地球运动——它符合人们的直接经验。公元2世纪，托勒密用"本轮+均轮"把它完善：行星沿本轮转，本轮中心又沿均轮绕地球转。',(S,u)=>{
 const ex=340,ey=290;
 add(S,seg(u,0,.15),'gearth',{type:'solid',x:ex,y:ey,r:24,fill:PBLUE,label:'地球',tip:'地心说：地球静止在宇宙中心。'});
 add(S,seg(u,.05,.25),'gdef',{type:'elli',x:ex,y:ey,rx:150,ry:150,color:PGRAY,dash:true,tip:'均轮：本轮中心绕地球转动的大圆。'});
 const phi=-Math.PI/2+u*Math.PI*1.4;
 const cx1=ex+150*Math.cos(phi),cy1=ey+150*Math.sin(phi);
 add(S,seg(u,.2,.4),'gepi',{type:'elli',x:cx1,y:cy1,rx:44,ry:44,color:PAMBER,sw:1.8,tip:'本轮：行星沿着转动的小圆。'});
 const psi=u*Math.PI*4;
 const px=cx1+44*Math.cos(psi),py=cy1+44*Math.sin(psi);
 add(S,seg(u,.3,.5),'gplan',{type:'solid',x:px,y:py,r:9,fill:REDX,tip:'行星（如火星）：沿本轮转动，本轮中心同时沿均轮绕地球转。'});
 add(S,seg(u,.25,.45),'gl1',text(ex+150*Math.cos(.6)+52,ey+150*Math.sin(.6),'均轮','ts','本轮中心沿均轮绕地球运动。'));
 add(S,seg(u,.45,.65),'gl2',text(cx1,cy1-58,'本轮','ts','行星沿本轮转动。'));
 add(S,seg(u,.55,.8),'gt1',text(340,462,'地心说：地球静止在中心，日月星辰都绕地球运动','th','它符合人们的直接经验。'));
 add(S,seg(u,.75,1),'gt2',text(340,500,'托勒密（公元2世纪）用"本轮+均轮"解释行星的逆行','tm','逆行：行星有时停下来反向移动一段，再恢复向前。'))});
step(12,'可是，一个本轮加一个均轮还不能准确解释行星的运动。为了与观测结果更好地符合，每个行星需要不止一个本轮，"轮上轮"的总数达到80多个，还要引入"偏心点""偏心等距点"等复杂概念——这使它缺少简洁性，而简洁性正是科学家们所追求的。',(S,u)=>{
 delList(S,u,['gearth','gdef','gepi','gplan','gl1','gl2','gt1','gt2']);
 const ex=340,ey=270;
 add(S,seg(u,0,.2),'c2earth',{type:'solid',x:ex,y:ey,r:22,fill:PBLUE,label:'地球',tip:'地心说仍以地球为中心。'});
 const a1=u*Math.PI*1.1,a2=u*Math.PI*2.3,a3=u*Math.PI*4.1;
 const x1=ex+108*Math.cos(a1),y1=ey+108*Math.sin(a1);
 const x2=x1+52*Math.cos(a2),y2=y1+52*Math.sin(a2);
 const x3=x2+24*Math.cos(a3),y3=y2+24*Math.sin(a3);
 add(S,seg(u,.05,.3),'c2d',{type:'elli',x:ex,y:ey,rx:108,ry:108,color:PGRAY,dash:true,sw:1.4,tip:'均轮。'});
 add(S,seg(u,.15,.4),'c2e1',{type:'elli',x:x1,y:y1,rx:52,ry:52,color:PAMBER,sw:1.5,tip:'第一个本轮。'});
 add(S,seg(u,.3,.55),'c2e2',{type:'elli',x:x2,y:y2,rx:24,ry:24,color:PUR,sw:1.5,tip:'轮上轮：第二个本轮。'});
 add(S,seg(u,.4,.6),'c2p',{type:'solid',x:x3,y:y3,r:8,fill:REDX,tip:'行星在"轮上轮"的末端，路径非常复杂。'});
 add(S,seg(u,.55,.8),'c2t1',text(340,452,'"轮上轮"总数达 80 多个，还有"偏心点""偏心等距点"','th','越来越复杂，才能勉强符合观测。'));
 add(S,seg(u,.75,1),'c2t2',text(340,492,'缺少简洁性——而简洁性正是科学家们所追求的','tm','复杂的体系让人怀疑：是不是根本上就错了？'))});
step(13,'1543年，哥白尼在临终前为其毕生著作《天体运行论》签名。他提出：行星和地球都绕太阳做匀速圆周运动，只有月球环绕地球运行；由于地球的自转，我们才看到日月星辰每天东升西落。这个理论也解释了行星逆行等现象。经过长期论争，日心说战胜了地心说，最终被接受。',(S,u)=>{
 delList(S,u,['c2earth','c2d','c2e1','c2e2','c2p','c2t1','c2t2']);
 const sx=340,sy=280;
 add(S,seg(u,0,.2),'h3sun',{type:'solid',x:sx,y:sy,r:30,fill:SUNY,label:'太阳',tip:'日心说：太阳静止在中心。'});
 add(S,seg(u,.1,.3),'h3o1',{type:'elli',x:sx,y:sy,rx:100,ry:100,color:PGRAY,dash:true,sw:1.5,tip:'地球轨道：哥白尼认为仍是匀速圆周运动。'});
 add(S,seg(u,.1,.3),'h3o2',{type:'elli',x:sx,y:sy,rx:160,ry:160,color:PGRAY,dash:true,sw:1.5,tip:'其他行星的圆轨道。'});
 const th1=u*Math.PI*1.3-1.2,th2=u*Math.PI*.8+2.2;
 const exx=sx+100*Math.cos(th1),eyy=sy+100*Math.sin(th1);
 const pxx=sx+160*Math.cos(th2),pyy=sy+160*Math.sin(th2);
 add(S,seg(u,.2,.4),'h3e',{type:'solid',x:exx,y:eyy,r:11,fill:PBLUE,tip:'地球也成了一颗绕太阳转的行星。'});
 const ma=th1*3+1;
 add(S,seg(u,.3,.5),'h3m',{type:'solid',x:exx+22*Math.cos(ma),y:eyy+22*Math.sin(ma),r:4.5,fill:PGRAY,tip:'只有月球仍环绕地球运行。'});
 add(S,seg(u,.25,.45),'h3p',{type:'solid',x:pxx,y:pyy,r:9,fill:REDX,tip:'绕太阳做匀速圆周运动的行星。'});
 add(S,seg(u,.5,.75),'h3t1',text(340,462,'哥白尼（1543年《天体运行论》）：行星和地球绕太阳转，只有月球绕地球转','th','日心说也解释了行星逆行等现象。'));
 add(S,seg(u,.7,1),'h3t2',text(340,500,'无论地心说还是日心说，古人都认为天体必然做最完美、最和谐的匀速圆周运动','tm','这个观念对不对呢？需要更精确的观测来检验。'))});

chapter('2 · 第谷的观测与开普勒的突破');
step(13,'丹麦天文学家第谷全身心投入行星位置的观测，把测量误差从约10′减小到2′。开普勒用20年研究第谷的观测记录：他按行星绕太阳做匀速圆周运动来计算火星轨道，70余次尝试都与观测数据有至少8′的偏差。8′超出了2′的观测误差——开普勒深信第谷数据的精确性，第一次怀疑起"天体做完美匀速圆周运动"这个千年观念。',(S,u)=>{
 delList(S,u,['h3sun','h3o1','h3o2','h3e','h3m','h3p','h3t1','h3t2']);
 const cx=340,cy=268;
 add(S,seg(u,0,.2),'t4circ',{type:'elli',x:cx,y:cy,rx:140,ry:140,color:PGRAY,dash:true,sw:2,tip:'假设的匀速圆周轨道：圆心处是太阳。'});
 add(S,seg(u,.3,.55),'t4elli',{type:'elli',x:cx,y:cy,rx:140,ry:112,color:REDX,sw:2.2,tip:'真实轨道（夸张画出）：比圆扁，是椭圆。'});
 for(let i=0;i<6;i++){const th=.5+i*.85,E0=th;
  const px=cx+140*Math.cos(E0)*1,py=cy+112*Math.sin(E0);
  add(S,seg(u,.35+.05*i,.6+.05*i),'t4d'+i,{type:'solid',x:px,y:py,r:4.5,fill:PUR,tip:'第谷的观测点：落在椭圆上，不在圆上。圆与观测的偏差至少 8′，而观测误差只有 2′。'})}
 add(S,seg(u,0,.2),'t4t0',text(340,96,'第谷：把行星位置的观测误差从约 10′ 减小到 2′','tm','1′ 是 1 度的六十分之一；2′ 大约相当于看 100 米外一个约 6 厘米宽的物体（比如一个杯盖）张开的角。'));
 add(S,seg(u,.6,.85),'t4t1',text(340,462,'匀速圆周计算 × 70 余次，都与观测有至少 8′ 的偏差','th','8′ 远大于 2′ 的观测误差——不是观测错了。'));
 add(S,seg(u,.8,1),'t4t2',text(340,500,'开普勒：行星绕太阳运动的轨道不是圆，而是椭圆！','tm','1609年和1619年，他先后发表行星运动的三个定律。'));
 add(S,seg(u,.3,.7),'t4note',text(340,60,'图中圆与椭圆的差异为夸张示意，只表示两种模型的差别','ts','8′ 是角度偏差，不是图上这种径向间隙；此图只示意“圆模型”与“椭圆模型”不同。'))});

chapter('3 · 开普勒第一定律');
step(13,'先认识椭圆。教材"做一做"：把白纸铺在木板上按上两只图钉，细绳两端系在图钉上，用铅笔紧贴细绳滑动、使绳始终张紧——铅笔画出的轨迹就是椭圆，图钉留下的痕迹叫作椭圆的焦点。因为绳长固定，笔尖到两焦点的距离之和始终不变。',(S,u)=>{
 delList(S,u,['t4circ','t4elli','t4t0','t4t1','t4t2','t4note','t4d0','t4d1','t4d2','t4d3','t4d4','t4d5']);
 const cx=340,cy=262,fa=150,fc=90,fb=Math.sqrt(fa*fa-fc*fc);
 add(S,seg(u,0,.15),'e5board',box(168,100,344,330,'frame','','木板上的白纸（示意）。'));
 const f1x=cx-fc,f2x=cx+fc,fy=cy;
 const thmax=TAU*seg(u,.18,.95);
 const th=Math.max(.001,thmax);
 let arc='M'+(cx+fa)+' '+cy;
 const nsteps=Math.max(2,Math.floor(th/TAU*80));
 for(let i=1;i<=nsteps;i++){const a2=th*i/nsteps;arc+=' L'+(cx+fa*Math.cos(a2)).toFixed(1)+' '+(cy-fb*Math.sin(a2)).toFixed(1)}
 if(thmax>.05)add(S,1,'e5arc',{type:'shape',d:arc,stroke:PBLUE,sw:2.6,tip:'铅笔画出的轨迹：椭圆。'});
 const px=cx+fa*Math.cos(th),py=cy-fb*Math.sin(th);
 add(S,seg(u,.1,.2),'e5rope',{type:'lines',lines:[[[f1x,fy],[px,py]],[[px,py],[f2x,fy]]],color:PAMBER,width:2.2,x:f1x,y:fy,w:f2x-f1x,h:1,tip:'细绳两端系在图钉上，始终保持张紧：笔尖到两焦点距离之和等于绳长。'});
 add(S,seg(u,0,.15),'e5p1',{type:'solid',x:f1x,y:fy,r:5.5,fill:PGRAY,tip:'图钉：留下的痕迹叫作椭圆的焦点 F₁。'});
 add(S,seg(u,0,.15),'e5p2',{type:'solid',x:f2x,y:fy,r:5.5,fill:PGRAY,tip:'图钉：留下的痕迹叫作椭圆的焦点 F₂。'});
 add(S,seg(u,.1,.2),'e5pen',{type:'solid',x:px,y:py,r:7,fill:PBLUE,tip:'铅笔紧贴细绳滑动。'});
 add(S,seg(u,.5,.75),'e5f1',text(f1x,fy+24,'焦点 F₁','ts','椭圆的两个焦点。'));
 add(S,seg(u,.5,.75),'e5f2',text(f2x,fy+24,'焦点 F₂','ts','椭圆的两个焦点。'));
 add(S,seg(u,.7,1),'e5t1',text(340,462,'细绳 + 两图钉 + 铅笔绷紧滑动 → 轨迹是椭圆','th','绳长固定：椭圆上每一点到两焦点距离之和都相等。'))});
step(12,'保持绳长不变，当两只图钉（两个焦点）不断靠近时，椭圆就越来越接近圆；当两个焦点重合时，画出的就是一个圆——这时椭圆的半长轴就变成了圆的半径。椭圆中心到最远顶点的距离 a 叫作半长轴。',(S,u)=>{
 delList(S,u,['e5board','e5arc','e5rope','e5p1','e5p2','e5pen','e5f1','e5f2','e5t1']);
 const cx=340,cy=250,fa=160;
 const k=seg(u,.15,.8),fc=120*(1-k);
 const fb=Math.sqrt(Math.max(1,fa*fa-fc*fc));
 add(S,1,'f6elli',{type:'elli',x:cx,y:cy,rx:fa,ry:fb,color:PBLUE,sw:2.6,tip:'绳长不变（半长轴 a 不变），焦点越靠近，椭圆越圆。'});
 add(S,seg(u,0,.15),'f6p1',{type:'solid',x:cx-fc,y:cy,r:5.5,fill:PGRAY,tip:'焦点 F₁。'});
 add(S,seg(u,0,.15),'f6p2',{type:'solid',x:cx+fc,y:cy,r:5.5,fill:PGRAY,tip:'焦点 F₂。两焦点正在靠近。'});
 add(S,seg(u,.3,.6),'f6axis',{type:'lines',lines:[[[cx,cy],[cx+fa,cy]]],color:REDX,width:2.6,x:cx,y:cy,w:fa,h:1,tip:'半长轴 a：椭圆中心到顶点的距离。'});
 add(S,seg(u,.35,.6),'f6al',text(cx+fa/2,cy-16,'半长轴 a','tm','椭圆中心到最远顶点的距离。'));
 add(S,seg(u,.55,.85),'f6cen',{type:'solid',x:cx,y:cy,r:4,fill:PGRAY,tip:'椭圆中心。'});
 add(S,seg(u,.65,1),'f6t1',text(340,470,'焦点靠近 → 椭圆变圆；焦点重合 → 变成圆，半长轴 = 圆的半径','th','圆是椭圆的特殊情形：两个焦点重合在圆心。'))});
step(12,'开普勒第一定律：所有行星绕太阳运动的轨道都是椭圆，太阳处在椭圆的一个焦点上。注意：太阳不在椭圆的中心，所以行星与太阳间的距离是不断变化的。（为了看清形状，图中椭圆的扁率做了夸张，真实行星轨道很接近圆。）',(S,u)=>{
 delList(S,u,['f6elli','f6p1','f6p2','f6axis','f6al','f6cen','f6t1']);
 const{x:cx,y:cy,rx:ra,ry:rb}=ORB.ellipse;
 add(S,seg(u,0,.2),'k1elli',{type:'elli',x:cx,y:cy,rx:ra,ry:rb,color:PGRAY,sw:2.2,tip:'行星轨道：椭圆。图中扁率夸张，真实轨道接近圆。'});
 add(S,seg(u,.1,.3),'k1sun',{type:'solid',x:ORB.sunx,y:ORB.suny,r:18,fill:SUNY,tip:'太阳在椭圆的一个焦点上，不在中心。'});
 add(S,seg(u,.35,.6),'k1foc',text(ORB.sunx,ORB.suny+42,'太阳在焦点上','ts','焦点不是椭圆的中心。'));
 const M=Math.PI+u*TAU*1.05;
 const[px,py]=ORB.pos(M);
 add(S,seg(u,.2,.4),'k1pl',{type:'solid',x:px,y:py,r:10,fill:PBLUE,tip:'行星沿椭圆轨道绕太阳运动。'});
 add(S,seg(u,.4,.6),'k1line',{type:'lines',lines:[[[ORB.sunx,ORB.suny],[px,py]]],color:PUR,width:2,x:ORB.sunx,y:ORB.suny,w:1,h:1,tip:'行星与太阳的连线：长度不断变化——因为太阳不在中心。'});
 add(S,seg(u,.55,.8),'k1t1',text(340,462,'第一定律：轨道是椭圆，太阳在椭圆的一个焦点上','th','这是 1609 年发表的开普勒第一定律。'));
 add(S,seg(u,.75,1),'k1t2',text(340,500,'行星与太阳间的距离不断变化','tm','离太阳最近处叫近日点，最远处叫远日点。'))});

chapter('4 · 开普勒第二定律');
step(13,'开普勒第二定律：对任意一个行星来说，它与太阳的连线在相等的时间内扫过的面积相等。看这两块阴影：在相同的时间间隔 Δt 内，行星在近日点附近走过较长的弧（扇形张角大、半径短），在远日点附近走过较短的弧（扇形张角小、半径长）——扫过的面积一样大。',(S,u)=>{
 delList(S,u,['k1elli','k1sun','k1foc','k1pl','k1line','k1t1','k1t2']);
 const{x:cx,y:cy,rx:ra,ry:rb}=ORB.ellipse;
 add(S,seg(u,0,.15),'k2elli',{type:'elli',x:cx,y:cy,rx:ra,ry:rb,color:PGRAY,sw:2.2,tip:'同一条椭圆轨道（扁率有夸张）。'});
 const dm=.62;
 add(S,seg(u,.15,.4),'k2w1',{type:'shape',d:ORB.wedgeD(-dm/2,dm/2),fill:AREA1,fop:.32,tip:'行星靠近太阳时，在 Δt 内扫过的面积：弧长但半径短。'});
 add(S,seg(u,.3,.55),'k2w2',{type:'shape',d:ORB.wedgeD(Math.PI-dm/2,Math.PI+dm/2),fill:AREA2,fop:.3,tip:'行星远离太阳时，在相等的 Δt 内扫过的面积：弧短但半径长。两块面积相等。'});
 add(S,seg(u,.4,.6),'k2sun',{type:'solid',x:ORB.sunx,y:ORB.suny,r:18,fill:SUNY,tip:'太阳在焦点上，两块扇形都从这里张开。'});
 const M=Math.PI+u*TAU;
 const[px,py]=ORB.pos(M);
 add(S,seg(u,.4,.55),'k2pl',{type:'solid',x:px,y:py,r:9,fill:PBLUE,tip:'行星沿轨道运行，注意观察它在太阳附近更快。'});
 add(S,seg(u,.5,.7),'k2a1',text(128,308,'面积 A₁','tm','靠近太阳的扇形。'));
 add(S,seg(u,.5,.7),'k2a2',text(596,300,'面积 A₂','tm','远离太阳的扇形。'));
 add(S,seg(u,.6,.85),'k2t1',text(340,462,'第二定律：相等时间内，行星与太阳的连线扫过相等的面积','th','A₁ = A₂，只要两段时间间隔 Δt 相同。'));
 add(S,seg(u,.8,1),'k2t2',text(340,500,'面积速度恒定——这是开普勒从天文数据中归纳出的规律','tm','后来牛顿证明：它来自太阳引力下的角动量守恒。'))});
step(12,'第二定律告诉我们：当行星离太阳较近的时候，运行的速度较大；离太阳较远的时候，速度较小。也就是说，行星在近日点附近最快，在远日点附近最慢——仔细看行星经过这两个位置时的快慢差别。',(S,u)=>{
 delList(S,u,['k2elli','k2w1','k2w2','k2sun','k2pl','k2a1','k2a2','k2t1','k2t2']);
 const{x:cx,y:cy,rx:ra,ry:rb}=ORB.ellipse;
 add(S,seg(u,0,.15),'k3elli',{type:'elli',x:cx,y:cy,rx:ra,ry:rb,color:PGRAY,sw:2.2,tip:'同一条椭圆轨道。'});
 add(S,seg(u,0,.2),'k3sun',{type:'solid',x:ORB.sunx,y:ORB.suny,r:18,fill:SUNY,tip:'太阳。'});
 const M=Math.PI+u*TAU*1.5;
 const[px,py,,E]=ORB.pos(M);
 add(S,seg(u,.1,.3),'k3pl',{type:'solid',x:px,y:py,r:10,fill:PBLUE,tip:'行星：在太阳附近明显更快，远离太阳时变慢——动画快慢按面积定律真实计算。'});
 /* 近、远日点的速度箭头（静态对比） */
 const[tx1,ty1]=tangDir(cx,cy,ra,rb,0);
 const p1x=cx-ra,p1y=cy;
 const p0x=cx+ra,p0y=cy;
 const[tx0,ty0]=tangDir(cx,cy,ra,rb,Math.PI);
 add(S,seg(u,.3,.55),'k3v1',{type:'lines',lines:[[[p1x,p1y],[p1x+tx1*86,p1y+ty1*86]]],color:'#059669',width:4,x:p1x,y:p1y,w:86,h:86,tip:'近日点附近：速度大，箭头长。'});
 add(S,seg(u,.3,.55),'k3v2',{type:'lines',lines:[[[p0x,p0y],[p0x+tx0*34,p0y+ty0*34]]],color:'#059669',width:4,x:p0x,y:p0y,w:34,h:34,tip:'远日点附近：速度小，箭头短。'});
 add(S,seg(u,.45,.7),'k3p1',text(p1x-58,p1y-4,'近日点：最快','tm','离太阳近，速度大。'));
 add(S,seg(u,.45,.7),'k3p2',text(p0x+60,p0y+26,'远日点：最慢','tm','离太阳远，速度小。'));
 add(S,seg(u,.65,1),'k3t1',text(340,470,'离太阳近 → 速度大；离太阳远 → 速度小','th','这正是"相等时间扫过相等面积"的必然结果。'))});

chapter('5 · 开普勒第三定律');
step(13,'开普勒第三定律：所有行星轨道的半长轴的三次方跟它的公转周期的二次方的比都相等，即 a³/T² = k。比值 k 是一个对所有行星都相同的常量。离太阳越远的行星，周期越长，而且比"距离成正比"还要长得多。',(S,u)=>{
 delList(S,u,['k3elli','k3sun','k3pl','k3v1','k3v2','k3p1','k3p2','k3t1']);
 const sx=210,sy=270;
 add(S,seg(u,0,.2),'k4sun',{type:'solid',x:sx,y:sy,r:20,fill:SUNY,label:'太阳',tip:'太阳。轨道按圆近似画出，大小不按真实比例。'});
 const orbits=[[52,'金星',.62,'#d97706'],[92,'地球',1,'#0284c7'],[136,'火星',1.88,REDX]];
 orbits.forEach(([r,nm,Tp,col],i)=>{
  add(S,seg(u,.1+i*.08,.3+i*.08),'k4o'+i,{type:'elli',x:sx,y:sy,rx:r,ry:r,color:PGRAY,dash:true,sw:1.5,tip:nm+'的轨道（示意，不按真实比例）。'});
  const th=u*TAU/Math.max(.4,Tp*2.2)+i*2;
  add(S,seg(u,.2+i*.08,.4+i*.08),'k4p'+i,{type:'solid',x:sx+r*Math.cos(th),y:sy+r*Math.sin(th),r:6+i,fill:col,tip:nm+'：半长轴越大，周期越长。'});
 });
 add(S,seg(u,.3,.55),'k4f',text(470,140,'a³ / T² = k','th','半长轴 a 的三次方与公转周期 T 的二次方之比，对所有行星都相同。'));
 add(S,seg(u,.45,.7),'k4r1',text(470,200,'金星 a=0.72 AU，T=0.62 年 → ≈1','tm','粗略地说，1 AU（天文单位）约等于地球公转轨道的半径；天文学上有更严格的定义。'));
 add(S,seg(u,.55,.8),'k4r2',text(470,250,'地球 a=1 AU，T=1 年 → 1','tm','以 AU 和年为单位时 k=1。'));
 add(S,seg(u,.65,.9),'k4r3',text(470,300,'火星 a=1.52 AU，T=1.88 年 → ≈1','tm','1.52³/1.88² ≈ 0.99 ≈ 1。'));
 add(S,seg(u,.75,1),'k4t1',text(340,470,'第三定律：a³/T² = k，k 对所有行星都相同（1619 年发表）','th','把几千个数据归纳成简洁的几句话，是极为杰出的成就。'))});
step(12,'用它解决教材练习第1题：已知火星公转的轨道半径约1.5 AU，求火星公转周期是多少个地球日。因为 k 相同，a³/T² 与地球相等：T = √(1.5³) 年 ≈ 1.84 年，乘以约 365 天，约等于 671 个地球日。',(S,u)=>{
 delList(S,u,['k4sun','k4o0','k4o1','k4o2','k4p0','k4p1','k4p2','k4f','k4r1','k4r2','k4r3','k4t1']);
 const sx=210,sy=270;
 add(S,seg(u,0,.2),'m5sun',{type:'solid',x:sx,y:sy,r:20,fill:SUNY,label:'太阳',tip:'太阳。'});
 add(S,seg(u,.05,.25),'m5oe',{type:'elli',x:sx,y:sy,rx:74,ry:74,color:PGRAY,dash:true,sw:1.5,tip:'地球轨道，半径 1 AU（示意）。'});
 add(S,seg(u,.1,.3),'m5om',{type:'elli',x:sx,y:sy,rx:111,ry:111,color:PGRAY,dash:true,sw:1.5,tip:'火星轨道，半径 1.5 AU = 地球的 1.5 倍（示意）。'});
 const te=u*TAU/2,tm2=u*TAU/3.7+2;
 add(S,seg(u,.15,.35),'m5pe',{type:'solid',x:sx+74*Math.cos(te),y:sy+74*Math.sin(te),r:7,fill:'#0284c7',tip:'地球：a=1 AU，T=1 年。'});
 add(S,seg(u,.15,.35),'m5pm',{type:'solid',x:sx+111*Math.cos(tm2),y:sy+111*Math.sin(tm2),r:6,fill:REDX,tip:'火星：a=1.5 AU，T=?'});
 add(S,seg(u,.35,.6),'m5t1',text(480,170,'a火³/T火² = a地³/T地²','th','k 对所有行星都相同。'));
 add(S,seg(u,.5,.75),'m5t2',text(480,230,'T火 = √(1.5³) 年 ≈ 1.84 年','tm','1.5³ = 3.375，√3.375 ≈ 1.84。'));
 add(S,seg(u,.65,.9),'m5t3',text(480,290,'≈ 1.84 × 365 ≈ 671 个地球日','tm','约数计算。火星半长轴实为约 1.52 AU，代入算是 1.88 年 ≈ 687 天。'));
 add(S,seg(u,.8,1),'m5t4',text(340,470,'第三定律的用途：知道距离，就能算出周期','th','开普勒定律不仅适用行星绕太阳，也适用卫星绕行星。'))});

chapter('6 · 中学阶段的圆轨道近似');
step(13,'实际上，行星的轨道与圆十分接近。在中学阶段的研究中我们可按圆轨道处理，这样就可以说：第一，行星绕太阳运动的轨道十分接近圆，太阳处在圆心；第二，行星做匀速圆周运动，角速度（或线速度）大小不变；第三，所有行星轨道半径 r 的三次方跟公转周期 T 的二次方的比值都相等，即 r³/T² = k。',(S,u)=>{
 delList(S,u,['m5sun','m5oe','m5om','m5pe','m5pm','m5t1','m5t2','m5t3','m5t4']);
 const sx=210,sy=270;
 add(S,seg(u,0,.2),'c6sun',{type:'solid',x:sx,y:sy,r:20,fill:SUNY,tip:'按圆轨道处理时，太阳处在圆心。'});
 add(S,seg(u,.05,.25),'c6circ',{type:'elli',x:sx,y:sy,rx:120,ry:120,color:PGRAY,sw:2.2,tip:'圆轨道近似：真实的椭圆与圆十分接近。'});
 const th=u*TAU/2.2;
 add(S,seg(u,.15,.35),'c6pl',{type:'solid',x:sx+120*Math.cos(th),y:sy+120*Math.sin(th),r:9,fill:'#0284c7',tip:'匀速圆周运动：快慢不变。'});
 add(S,seg(u,.25,.4),'c6r',{type:'lines',lines:[[[sx,sy],[sx+120*Math.cos(th),sy+120*Math.sin(th)]]],color:PUR,width:2,x:sx,y:sy,w:1,h:1,tip:'半径 r：圆轨道下半长轴就是半径。'});
 add(S,seg(u,.4,.6),'c6t1',text(490,180,'① 轨道十分接近圆，太阳处在圆心','tm','半长轴 a 变为半径 r。'));
 add(S,seg(u,.55,.75),'c6t2',text(490,245,'② 角速度（线速度）大小不变：匀速圆周运动','tm','不再有近日点的快慢变化。'));
 add(S,seg(u,.7,.9),'c6t3',text(490,310,'③ r³ / T² = k','th','第三定律的圆轨道形式。'));
 add(S,seg(u,.85,1),'c6t4',text(340,470,'中学阶段按圆轨道处理——这是有意识的简化，不是行星的真相','tm','需要精确描述时仍要用椭圆和三条定律。'))});

chapter('7 · 回顾');
step(14,'回顾一下：从托勒密的地心说到哥白尼的日心说，再到第谷的精确观测和开普勒的三个定律——椭圆轨道、太阳在焦点上；相等时间扫过相等面积、近快远慢；a³/T²=k 对所有行星相同。中学阶段则可按圆轨道近似处理。接下来，到下面的实验台亲手调一调偏心率，亲眼验证面积定律吧。',(S,u)=>{
 delList(S,u,['c6sun','c6circ','c6pl','c6r','c6t1','c6t2','c6t3','c6t4']);
 add(S,seg(u,0,.25),'r7t1',text(340,120,'① 地心说（托勒密）→ 日心说（哥白尼）：世界观的变革','th','第谷的观测误差 2′，开普勒抓住 8′ 偏差不放。'));
 add(S,seg(u,.2,.45),'r7t2',text(340,215,'② 第一定律：轨道是椭圆，太阳在一个焦点上','tm','行星与太阳的距离不断变化。'));
 add(S,seg(u,.4,.65),'r7t3',text(340,300,'③ 第二定律：相等时间扫过相等面积 → 近快远慢','tm','面积速度恒定。'));
 add(S,seg(u,.6,.85),'r7t4',text(340,385,'④ 第三定律：a³/T² = k，k 对所有行星都相同','tm','中学阶段按圆轨道处理：r³/T² = k。'));
 add(S,seg(u,.8,1),'r7t5',text(340,470,'到下面的实验台亲手验证面积定律','ts','调偏心率和半长轴，看扇形面积是否始终相等。'))});

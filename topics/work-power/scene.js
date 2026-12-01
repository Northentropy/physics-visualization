/* 功与功率 · 分步导览。状态随时间逐帧重建，位置、角度和长度都写成进度 u 的函数。 */
registerType('wpLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('wpSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('wpArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/>${it.label?T(it.x1+(it.lx??14),it.y1+(it.ly??0),it.label,'tm'):''}</g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('wpCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean);
 const n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('wpPanel',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="14" fill="var(--surface1)" stroke="var(--border)"/>${it.title?T(it.x+it.w/2,it.y+24,it.title,'th'):''}</g>`);
registerType('wpArc',(it,T,o,tp)=>{
 const x0=it.x+it.r*Math.cos(it.a0),y0=it.y+it.r*Math.sin(it.a0),x1=it.x+it.r*Math.cos(it.a1),y1=it.y+it.r*Math.sin(it.a1);
 const sweep=it.a1>it.a0?1:0,large=Math.abs(it.a1-it.a0)>Math.PI?1:0,mid=(it.a0+it.a1)/2,lr=it.r+(it.lr??18);
 return `<g${o}${tp}><path d="M${x0} ${y0} A${it.r} ${it.r} 0 ${large} ${sweep} ${x1} ${y1}" fill="none" stroke="${it.color||'#d97706'}" stroke-width="2.4" stroke-linecap="round"/>${it.label?T(it.x+lr*Math.cos(mid),it.y+lr*Math.sin(mid),it.label,'tm'):''}</g>`});
registerType('wpSled',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1;
 return `<g${o}${tp}><rect x="${x-44*s}" y="${y-38*s}" width="${88*s}" height="${30*s}" rx="${7*s}" fill="${it.fill||'#94a3b8'}" stroke="var(--border-strong)"/><line x1="${x-54*s}" y1="${y}" x2="${x+54*s}" y2="${y}" stroke="#64748b" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${x-32*s}" y1="${y-8*s}" x2="${x-42*s}" y2="${y}" stroke="#64748b" stroke-width="${3*s}"/><line x1="${x+32*s}" y1="${y-8*s}" x2="${x+42*s}" y2="${y}" stroke="#64748b" stroke-width="${3*s}"/>${it.label?T(x,y-22*s,it.label,'ts'):''}</g>`},{centered:true});
registerType('wpCar',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1,rot=it.deg?` transform="rotate(${it.deg} ${x} ${y})"`:'';
 return `<g${o}${tp}><g${rot}><path d="M${x-50*s} ${y-12*s} L${x-33*s} ${y-34*s} L${x+18*s} ${y-38*s} L${x+43*s} ${y-14*s} Z" fill="${it.fill||'#94a3b8'}" stroke="var(--border-strong)"/><rect x="${x-54*s}" y="${y-16*s}" width="${108*s}" height="${20*s}" rx="${7*s}" fill="${it.fill||'#94a3b8'}" stroke="var(--border-strong)"/><circle cx="${x-31*s}" cy="${y+5*s}" r="${10*s}" fill="#475569"/><circle cx="${x+32*s}" cy="${y+5*s}" r="${10*s}" fill="#475569"/><circle cx="${x-31*s}" cy="${y+5*s}" r="${4*s}" fill="var(--surface)"/><circle cx="${x+32*s}" cy="${y+5*s}" r="${4*s}" fill="var(--surface)"/></g>${it.label?T(x,y+31*s,it.label,'ts'):''}</g>`},{centered:true});
registerType('wpRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??4}" fill="${it.fill}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??1}"/>${it.label?T(it.x+it.w/2,it.y+it.h+16,it.label,'ts'):''}</g>`);

const WP_RED='#dc2626',WP_GREEN='#059669',WP_BLUE='#0284c7',WP_ORANGE='#ea580c',WP_PURPLE='#7c3aed',WP_GRAY='#64748b',WP_AMBER='#d97706',WP_CYAN='#0891b2';
const wpRad=d=>d*Math.PI/180;
const wpVec=(x,y,len,deg,color,label,tip,lx,ly,width)=>({type:'wpArrow',x1:x,y1:y,x2:x+len*Math.cos(wpRad(deg)),y2:y+len*Math.sin(wpRad(deg)),color,label,tip,lx,ly,width});
const wpLine=(lines,color,width=2.5,tip='',dash=false)=>({type:'wpLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const wpCard=(x,y,w,h,rows,tip)=>({type:'wpCard',x,y,w,h,rows,tip});
const wpText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const wpWipe=(S,u,a=0,b=.18)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const wpGround=(x1,x2,y,tip='水平地面。')=>wpLine([[[x1,y],[x2,y]]],WP_GRAY,3,tip);
const wpPanel=(x,y,w,h,title,tip='')=>({type:'wpPanel',x,y,w,h,title,tip});
const wpArc=(x,y,r,a0,a1,label,tip,lr)=>({type:'wpArc',x,y,r,a0,a1,label,tip,lr,color:WP_AMBER});

chapter('1 · 功是什么');
step(13,'起重机竖直提升重物时，力的方向与运动方向一致，功是力的大小与移动距离的乘积。更普遍的情形像马拉雪橇：拉力与运动方向成某一角度，这时应该怎样计算功？',(S,u)=>{
 wpWipe(S,u);
 const x0=190,x=x0+115*seg(u,.18,.82),y=392;
 add(S,seg(u,0,.16),'g1',wpGround(70,620,392));
 add(S,seg(u,0,.18),'start1',{type:'wpSled',x:x0,y,op:.32,label:'起点',tip:'雪橇的初始位置。'});
 add(S,seg(u,.08,.25),'sled1',{type:'wpSled',x,y,fill:'#a7c7e7',label:'雪橇',tip:'雪橇在水平地面上向右运动。'});
 add(S,seg(u,.18,.48),'disp1',wpVec(x,y-35,180,0,WP_GREEN,'位移 l','绿色箭头表示位移矢量。为比较方向，把它与拉力画在同一受力点上。',-70,18));
 add(S,seg(u,.36,.62),'force1',wpVec(x,y-35,125,-35,WP_RED,'拉力 F','红色箭头表示绳子的拉力，从雪橇上的受力位置出发。',-2,-8));
 add(S,seg(u,.58,.78),'ang1',wpArc(x,y-35,43,0,wpRad(-35),'α','α 是拉力方向与位移方向之间的夹角。'));
 add(S,seg(u,.72,1),'q1',wpText(340,492,'力与位移不在同一直线上，怎样计算功？','th','这是本节要解决的第一个问题。'))});

step(14,'把力 F 分解：沿位移方向的分力 F₁ 做功，垂直位移方向的分力 F₂ 不做功。因为 F₁ = F cosα，所以力对物体所做的功是 W = Fl cosα。',(S,u)=>{
 wpWipe(S,u);
 const ox=178,oy=325,fl=150,a=-37,fx=fl*Math.cos(wpRad(a)),fy=fl*Math.sin(wpRad(a));
 add(S,seg(u,0,.14),'origin2',{type:'wpSled',x:ox,y:oy+27,s:.72,fill:'#a7c7e7',tip:'把雪橇简化为一个受力物体。'});
 add(S,seg(u,.05,.2),'l2',wpVec(ox,oy,215,0,WP_GREEN,'l','位移方向水平向右。',-45,18));
 add(S,seg(u,.14,.34),'f2',wpVec(ox,oy,fl,a,WP_RED,'F','力 F 与位移 l 的夹角为 α。',0,-10));
 add(S,seg(u,.36,.55),'fx2',wpVec(ox,oy,fx,0,WP_ORANGE,'F₁','沿位移方向的分力 F₁。',-12,26));
 add(S,seg(u,.46,.66),'fy2',wpVec(ox,oy,Math.abs(fy),-90,WP_PURPLE,'F₂','垂直位移方向的分力 F₂。',8,-4));
 add(S,seg(u,.55,.76),'dash2',wpLine([[[ox+fx,oy],[ox+fx,oy+fy]],[[ox,oy+fy],[ox+fx,oy+fy]]],WP_GRAY,1.8,'虚线表示正交分解的辅助线。',true));
 add(S,seg(u,.26,.46),'arc2',wpArc(ox,oy,48,0,wpRad(a),'α','力与位移的夹角。'));
 add(S,seg(u,.3,.52),'c21',wpCard(530,130,225,68,['F₁ = F cosα','沿位移方向的分力'],'正交分解后，只有沿位移方向的分力对位移方向上的运动有贡献。'));
 add(S,seg(u,.52,.72),'c22',wpCard(530,224,225,68,['W = F₁l','F₂ 不做功'],'垂直方向没有发生位移，所以 F₂ 所做的功等于 0。'));
 add(S,seg(u,.74,1),'c23',wpCard(530,337,225,82,['W = Fl cosα','力 × 位移 × 夹角余弦'],'教材给出的功的一般表达式。'))});

step(12,'功是标量，只有大小和正负，没有方向。国际单位制中，功的单位是焦耳，符号 J：1 J 等于 1 N 的力使物体在力的方向上发生 1 m 位移所做的功。',(S,u)=>{
 wpWipe(S,u);
 const p=seg(u,.18,.82),x=175+225*p,y=388;
 add(S,seg(u,0,.14),'ground3',wpGround(80,620,388));
 add(S,seg(u,.05,.2),'unitobj3',{type:'wpSled',x,y,fill:'#a7c7e7',label:'物体',tip:'力与位移方向一致时的最简单情形。'});
 add(S,seg(u,.2,.42),'force3',wpVec(x,y-35,105,0,WP_RED,'F = 1 N','1 N 的力，方向与位移方向一致。',-80,-8));
 add(S,seg(u,.3,.56),'disp3',wpVec(175,353,225,0,WP_GREEN,'l = 1 m','物体在力的方向上发生 1 m 位移。',-88,18));
 add(S,seg(u,.12,.32),'def3',wpCard(340,98,430,76,['功是标量','正负表示促进或阻碍，不表示方向'],'功没有方向；正负号用于代数求和。'));
 add(S,seg(u,.52,.82),'joule3',wpCard(340,462,430,76,['1 J = 1 N × 1 m = 1 N·m','焦耳是功的国际单位'],'1 J 的定义来自教材。'))});

chapter('2 · 正功、负功与总功');
step(14,'力与位移的夹角不同，功的正负也不同：0°≤α<90° 时做正功；α=90° 时力不做功；90°<α≤180° 时做负功。功的正负是代数性质，不是方向。',(S,u)=>{
 wpWipe(S,u);
 const centers=[130,340,550],titles=['做正功','不做功','做负功'],angles=[-35,-90,-145],ranges=['0°≤α<90°','α = 90°','90°<α≤180°'],notes=['cosα > 0，W > 0','cosα = 0，W = 0','cosα < 0，W < 0'];
 centers.forEach((cx,i)=>{
  add(S,seg(u,.03+i*.06,.18+i*.06),'p4'+i,wpPanel(cx-92,86,184,282,titles[i],'三种典型夹角情形。'));
  add(S,seg(u,.18+i*.09,.36+i*.09),'l4'+i,wpVec(cx,240,68,0,WP_GREEN,'l','位移方向统一取水平向右。',-28,16,2.8));
  add(S,seg(u,.3+i*.09,.52+i*.09),'f4'+i,wpVec(cx,240,67,angles[i],WP_RED,'F','力 F 与位移 l 的夹角不同。',i===2?-24:4,i===1?-8:0,3));
  add(S,seg(u,.42+i*.07,.62+i*.07),'a4'+i,wpArc(cx,240,30,0,wpRad(angles[i]),'α','力与位移的夹角。',13));
  add(S,seg(u,.55+i*.08,.75+i*.08),'r4'+i,wpText(cx,331,ranges[i],'tm','教材给出的角度范围。'));
  add(S,seg(u,.66+i*.06,.84+i*.06),'n4'+i,wpText(cx,354,notes[i],i===1?'tm':'th','由 cosα 的符号决定功的正负。'));
 });
 add(S,seg(u,.82,1),'sum4',wpText(340,500,'正功促进运动 · 负功阻碍运动 · 垂直于位移的力不做功','th','例如水平桌面上，重力和支持力都垂直于水平位移，不做功。'))});

step(13,'实际物体往往同时受几个力。物体在几个力共同作用下发生一段位移时，各力所做的总功，是各个力分别做功的代数和；也等于这几个力的合力对物体所做的功。',(S,u)=>{
 wpWipe(S,u);
 const x=235,y=392;
 add(S,seg(u,0,.16),'ground5',wpGround(65,625,392));
 add(S,seg(u,.02,.16),'sled5',{type:'wpSled',x,y,fill:'#a7c7e7',tip:'同时受拉力、阻力、重力和支持力。'});
 add(S,seg(u,.14,.3),'disp5',wpVec(x,y-35,165,0,WP_GREEN,'l','位移方向水平向右。为比较夹角，位移矢量与拉力画在同一受力点上。',-45,20));
 add(S,seg(u,.24,.42),'pull5',wpVec(x,y-35,124,-37,WP_RED,'拉力 F','拉力斜向上，与水平位移夹角为 α。',0,-8));
 add(S,seg(u,.38,.55),'res5',wpVec(x,y-22,76,180,WP_RED,'阻力','阻力与位移方向相反。',-60,-6,3));
 add(S,seg(u,.48,.66),'up5',wpVec(x,y-35,66,-90,WP_PURPLE,'支持力','支持力竖直向上，与水平位移垂直。',8,-4,2.8));
 add(S,seg(u,.54,.72),'down5',wpVec(x,y-35,70,90,WP_PURPLE,'重力','重力竖直向下，与水平位移垂直。',8,10,2.8));
 add(S,seg(u,.32,.52),'arc5',wpArc(x,y-35,43,0,wpRad(-37),'α','拉力与位移的夹角。'));
 add(S,seg(u,.58,.82),'total5',wpCard(536,167,218,82,['W总 = W₁ + W₂ + …','各个力做功的代数和'],'正功、负功和零都按符号相加。'));
 add(S,seg(u,.78,1),'net5',wpCard(536,286,218,82,['W总 = W合','也等于合力所做的功'],'这是教材给出的结论。'))});

step(14,'教材例题1：150 kg 的雪橇受 500 N、与水平成 37° 的拉力，移动 5 m，阻力 100 N，cos37°=0.8。拉力做功 2000 J，阻力做功 −500 J，总功 1500 J。',(S,u)=>{
 wpWipe(S,u);
 const x=180+105*seg(u,.12,.82),y=392;
 add(S,seg(u,0,.14),'ground6',wpGround(55,625,392));
 add(S,seg(u,.04,.18),'sled6',{type:'wpSled',x,y,fill:'#a7c7e7',tip:'教材例题1中的雪橇，质量 150 kg。'});
 add(S,seg(u,.12,.32),'pull6',wpVec(x,y-36,124,-37,WP_RED,'F = 500 N','拉力大小 500 N，与水平方向成 37°。',-15,-12));
 add(S,seg(u,.22,.42),'res6',wpVec(x-54,y-18,70,180,WP_RED,'100 N','地面对雪橇的阻力为 100 N，方向与位移相反，箭头从雪橇后缘出发。',12,-12));
 add(S,seg(u,.24,.44),'disp6',wpVec(x,y-36,230,0,WP_GREEN,'l = 5 m','位移大小为 5 m。为比较夹角，位移矢量与拉力画在同一受力点上。',-55,18));
 add(S,seg(u,.34,.5),'arc6',wpArc(x,y-36,42,0,wpRad(-37),'37°','拉力与水平位移的夹角。'));
 add(S,seg(u,.35,.56),'ex61',wpCard(530,119,230,72,['W₁ = 500×5×0.8 J','W₁ = 2000 J'],'拉力水平分力 Fx=Fcos37°，只有它做功。'));
 add(S,seg(u,.54,.74),'ex62',wpCard(530,215,230,72,['W₂ = −100×5 J','W₂ = −500 J'],'阻力与运动方向相反，夹角为 180°。'));
 add(S,seg(u,.72,.92),'ex63',wpCard(530,313,230,76,['W = W₁ + W₂','W = 2000 − 500 = 1500 J'],'总功是各力做功的代数和。'));
 add(S,seg(u,.9,1),'ans6',wpText(530,462,'答：总功为 1500 J','th','数值与教材例题一致。'))});

chapter('3 · 功率');
step(13,'做功有快有慢。从开始计时到时刻 t，力做的功为 W，功 W 与完成这些功所用时间 t 之比叫作功率：P = W/t。国际单位是瓦特，1 W = 1 J/s。',(S,u)=>{
 wpWipe(S,u);
 const pf=seg(u,.2,.55),ps=seg(u,.2,.86),y0=352;
 const yFast=y0-104*pf,ySlow=y0-104*ps;
 add(S,seg(u,0,.15),'ground7',wpGround(65,625,392));
 [[170,yFast,'4 s','较快'],[510,ySlow,'8 s','较慢']].forEach((q,i)=>{
  const cx=q[0],cy=q[1];
  add(S,seg(u,.05,.2),'case7'+i,wpPanel(cx-112,90,224,315,i?'较慢完成':'较快完成','两台起重装置把同样的重物提升同样高度，做相同的功 W。'));
  add(S,seg(u,.12,.28),'crate7'+i,{type:'wpRect',x:cx-24,y:cy-28,w:48,h:28,rx:5,fill:'#a7c7e7',stroke:'var(--border-strong)',label:'重物',tip:'同样的重物，提升同样高度时做功相同。'});
  add(S,seg(u,.2,.42),'lift7'+i,wpVec(cx+48,y0,104,-90,WP_GREEN,'l','绿色箭头表示从初始位置到最终位置的完整提升位移。',4,-4,2.8));
  add(S,seg(u,.3,.5),'ftime7'+i,wpText(cx,359,`同样做功 W · 用时 ${q[2]}`,'tm','时间越短，做功越快。'));
 });
 add(S,seg(u,.42,.64),'pdef7',wpCard(340,54,380,62,['P = W / t','功 ÷ 完成这些功所用时间'],'功率表示做功的快慢。'));
 add(S,seg(u,.68,.92),'unit7',wpCard(340,468,430,66,['1 W = 1 J/s','1 kW = 1000 W'],'瓦特是国际单位，千瓦是技术中常用单位。'))});

step(14,'如果力 F 沿位移方向，位移为 l，则 W = Fl。代入功率定义：P = W/t = Fl/t；而 l/t 是这段时间内的平均速度 v，所以 P = Fv。时间间隔很小时，也可表示瞬时功率与瞬时速度的关系。',(S,u)=>{
 wpWipe(S,u);
 const x=145+95*seg(u,.1,.82),y=373;
 add(S,seg(u,0,.14),'road8',wpGround(58,625,388,'水平路面。'));
 add(S,seg(u,.28,.46),'v8',wpVec(x,y+5,128,0,WP_GREEN,'v','速度方向水平向右，实际起点在车身中线处；为避免穿过车轮，车身遮挡了箭头的起始段。',-20,16));
 add(S,seg(u,.04,.18),'car8',{type:'wpCar',x,y,fill:'#a7c7e7',tip:'牵引力沿汽车位移方向。'});
 add(S,seg(u,.16,.34),'f8',wpVec(x+54,y-16,105,0,WP_RED,'F','牵引力沿位移方向，箭头从车身前部出发。',-8,-10));
 add(S,seg(u,.2,.4),'d81',wpCard(500,116,230,66,['W = Fl','力沿位移方向'],'这是力与位移同方向时的功。'));
 add(S,seg(u,.4,.62),'d82',wpCard(500,207,230,66,['P = W/t = Fl/t','代入功率定义'],'把 W=Fl 代入 P=W/t。'));
 add(S,seg(u,.62,.84),'d83',wpCard(500,300,230,70,['l/t = v','所以 P = Fv'],'这里的 v 先是平均速度。'));
 add(S,seg(u,.82,1),'d84',wpText(500,462,'时间间隔很小 → 瞬时功率 P = Fv','tm','教材说明：很小时间内的平均速度可看作瞬时速度。'))});

step(13,'由 P = Fv 可知：发动机输出功率 P 一定时，牵引力 F 与速度 v 成反比。汽车上坡需要较大牵引力，司机用换挡减小速度；但这种调节有限，根本提高还要增大发动机额定功率。',(S,u)=>{
 wpWipe(S,u);
 add(S,seg(u,0,.16),'slope9',wpLine([[[60,382],[310,270],[405,270]]],WP_GRAY,4,'上坡路面示意。'));
 add(S,seg(u,.28,.45),'v9',wpVec(218,296.7,120,-24,WP_GREEN,'v','速度沿坡向上，实际起点在车身中线处；为避免穿过车体，车身遮挡了箭头的起始段。',-4,16,2.8));
 add(S,seg(u,.06,.2),'car9',{type:'wpCar',x:218,y:296.7,s:.88,deg:-24,fill:'#a7c7e7',tip:'汽车上坡时需要较大的牵引力。'});
 add(S,seg(u,.18,.36),'f9',wpVec(247.6,270.1,86,-24,WP_RED,'牵引力 F','沿坡向上的牵引力，箭头从车头外缘出发。',-5,-8));
 const curvePt=v=>[420+62*v,392-155/v];
 const pts=[];for(let i=0;i<=34;i++){const v=.75+i/34*2.75;pts.push(curvePt(v))}
 const[lowX9,lowY9]=curvePt(.8),[highX9,highY9]=curvePt(3.1);
 add(S,seg(u,.32,.5),'axes9',wpLine([[[420,392],[640,392]],[[420,392],[420,112]]],WP_GRAY,2,'坐标轴：横轴速度 v，纵轴牵引力 F。'));
 add(S,seg(u,.48,.72),'curve9',wpLine([pts],WP_BLUE,3.5,'输出功率 P 一定时，F=P/v 的图像是反比曲线。'));
 add(S,seg(u,.62,.78),'low9',{type:'wpSolid',x:lowX9,y:lowY9,r:7,fill:WP_ORANGE,label:'低速 · 大牵引力',lx:lowX9+4,ly:lowY9-43,tip:'速度低时，同样的功率可提供较大牵引力。'});
 add(S,seg(u,.72,.86),'high9',{type:'wpSolid',x:highX9,y:highY9,r:7,fill:WP_CYAN,label:'高速 · 小牵引力',lx:highX9-64,ly:highY9+30,tip:'速度高时，同样的功率只能提供较小牵引力。'});
 add(S,seg(u,.58,.78),'glabel9',wpText(534,417,'P 一定：F = P/v','tm','纵轴为牵引力 F，横轴为速度 v。'));
 add(S,seg(u,.82,1),'key9',wpText(340,505,'换挡减速可增大牵引力，但功率本身仍是上限','th','要同时提高速度和牵引力，必须提高发动机额定功率。'))});

step(12,'发动机的额定功率，是汽车长时间行驶时所能输出的最大功率。实际功率不一定等于额定功率：多数情况下比额定功率小；需要时，短时间也可以输出更大的功率。',(S,u)=>{
 wpWipe(S,u);
 const p=seg(u,.2,.72),actualH=190*.52*p;
 add(S,seg(u,0,.16),'gauge10',wpPanel(85,92,230,330,'发动机功率','竖直功率表只是示意，不按真实仪表盘绘制。'));
 add(S,seg(u,.12,.28),'gframe10',wpLine([[[150,365],[150,145],[220,145],[220,365]]],WP_GRAY,2.5,'功率表外框。'));
 add(S,seg(u,.2,.72),'bar10',{type:'wpRect',x:165,y:365-actualH,w:40,h:actualH,rx:4,fill:WP_GREEN,tip:'绿色柱表示当前实际输出功率。'});
 add(S,seg(u,.46,.66),'ratedline10',wpLine([[[140,222],[232,222]]],WP_RED,2.5,'红色虚线对应额定功率，是长时间行驶时能输出的最大功率。',true));
 add(S,seg(u,.52,.72),'ratedlab10',wpText(185,205,'额定功率','th','额定功率是长时间可持续输出的上限。'));
 add(S,seg(u,.7,.86),'actlab10',wpText(185,392,'实际功率','tm','实际输出功率随行驶需要变化。'));
 add(S,seg(u,.12,.3),'car10',{type:'wpCar',x:470,y:335,fill:'#a7c7e7',label:'汽车',tip:'汽车发动机的输出功率不总是等于额定功率。'});
 add(S,seg(u,.42,.65),'c101',wpCard(470,139,245,72,['额定功率','长时间行驶的最大输出功率'],'教材对额定功率的定义。'));
 add(S,seg(u,.68,.92),'c102',wpCard(470,235,245,78,['实际功率','通常小于额定；需要时短时间可更大'],'不能把实际功率和额定功率混为一谈。'))});

step(14,'教材练习还讨论一种理想化的机车情形：水平公路、阻力不变，汽车达到额定功率后保持额定功率运行。速度增大时，F=P/v 减小，加速度减小；当牵引力减到等于阻力时，汽车以最大速度匀速行驶。',(S,u)=>{
 wpWipe(S,u);
 add(S,seg(u,0,.14),'road11',wpGround(55,625,392,'水平公路；阻力按题意保持不变。'));
 add(S,seg(u,.28,.44),'vearly11',wpVec(160,384,90,0,WP_GREEN,'v 较小','速度较小，实际起点在车身中线处；为避免穿过车轮，车身遮挡了箭头的起始段。',-28,15,2.8));
 add(S,seg(u,.05,.18),'early11',{type:'wpCar',x:160,y:380,s:.82,fill:'#a7c7e7',tip:'刚达到额定功率时，速度较小。'});
 add(S,seg(u,.2,.38),'fearly11',wpVec(204,366,90,0,WP_RED,'F 较大','P 一定而 v 较小，所以牵引力较大；箭头从车身前部出发。',-42,-12));
 add(S,seg(u,.46,.62),'vlate11',wpVec(410,384,130,0,WP_GREEN,'v 较大','速度较大，实际起点在车身中线处；为避免穿过车轮，车身遮挡了箭头的起始段。',-30,15,2.8));
 add(S,seg(u,.15,.3),'late11',{type:'wpCar',x:410,y:380,s:.82,fill:'#a7c7e7',tip:'速度增大后，额定功率不变。'});
 add(S,seg(u,.38,.55),'flate11',wpVec(454,366,48,0,WP_RED,'F 较小','P 一定而 v 增大，所以牵引力减小；箭头从车身前部出发。',-42,-12));
 add(S,seg(u,.2,.4),'earlylab11',wpText(160,424,'较早时刻','ts','刚达到额定功率时，速度较小。'));
 add(S,seg(u,.38,.56),'latelab11',wpText(410,424,'较晚时刻','ts','速度增大后，额定功率不变。'));
 const curve=[];for(let i=0;i<=32;i++){const q=i/32;curve.push([462+158*q,262-102*(1-Math.exp(-2.8*q))/(1-Math.exp(-2.8))])}
 add(S,seg(u,.48,.68),'vtaxes11',wpLine([[[462,262],[642,262]],[[462,262],[462,116]]],WP_GRAY,2,'速度—时间图像坐标轴。'));
 add(S,seg(u,.6,.8),'vtcurve11',wpLine([curve],WP_BLUE,3,'额定功率下，速度继续增大但增加得越来越慢，逐渐趋近最大速度。'));
 add(S,seg(u,.72,.86),'vtlabel11',wpText(552,282,'t →','ts','横轴是时间。'));
 add(S,seg(u,.72,.86),'vtlabel12',wpText(445,122,'v','ts','纵轴是速度。'));
 add(S,seg(u,.72,.92),'acc11',wpCard(552,337,190,82,['加速度逐渐减小','最后趋近于 0','vmax = P额/F阻'],'牵引力减小时，合力与加速度也减小；最终牵引力等于不变阻力。'));
 add(S,seg(u,.84,1),'vmax11',wpText(340,500,'当 F牵 = F阻：合力为 0，汽车以最大速度匀速行驶','th','这是水平公路、阻力不变这一理想化条件下的结论。'))});

step(14,'教材例题2：汽车额定功率 60 kW，水平路面阻力 1800 N。匀速时牵引力等于阻力，额定功率下速度为 120 km/h；若速度为 54 km/h 且阻力不变，实际功率约 27 kW。',(S,u)=>{
 wpWipe(S,u);
 const x=160+110*seg(u,.08,.78),y=373;
 add(S,seg(u,0,.14),'road12',wpGround(58,625,388,'水平路面。'));
 add(S,seg(u,.34,.5),'v12',wpVec(x,y+5,130,0,WP_GREEN,'v','汽车向右行驶，实际起点在车身中线处；为避免穿过车轮，车身遮挡了箭头的起始段。',-14,16,2.8));
 add(S,seg(u,.05,.18),'car12',{type:'wpCar',x,y,fill:'#a7c7e7',tip:'教材例题2中的汽车。'});
 add(S,seg(u,.15,.32),'f12',wpVec(x+54,y-16,92,0,WP_RED,'F = 1800 N','匀速行驶时牵引力等于阻力 1800 N，箭头从车头外缘出发。',-50,-16));
 add(S,seg(u,.24,.4),'r12',wpVec(x-54,y-16,76,180,WP_RED,'阻力 1800 N','阻力与牵引力大小相等、方向相反，箭头从车尾外缘出发。',-72,-4,2.8));
 add(S,seg(u,.32,.52),'e121',wpCard(530,112,230,72,['匀速：F = F阻 = 1800 N','P额 = 60 kW'],'题目给定条件。'));
 add(S,seg(u,.52,.72),'e122',wpCard(530,207,230,82,['v = P/F = 60000/1800','v = 33.3 m/s = 120 km/h'],'额定功率下匀速行驶的速度。'));
 add(S,seg(u,.7,.9),'e123',wpCard(530,312,230,86,['54 km/h = 15 m/s','P实 = 1800×15 W = 27 kW'],'假定此时阻力不变。'));
 add(S,seg(u,.9,1),'ans12',wpText(530,462,'答：120 km/h；实际功率 27 kW','th','数值与教材例题一致。'))});

chapter('4 · 回顾');
step(14,'回顾本节：功 W=Fl cosα，是标量；正功、负功和不做功由力与位移的夹角决定；多个力的总功是代数和；功率 P=W/t 表示做功快慢，力沿运动方向时 P=Fv。下面到实验台亲手调参数验证。',(S,u)=>{
 wpWipe(S,u);
 add(S,seg(u,0,.2),'sum131',wpCard(205,143,290,82,['W = Fl cosα','α 是力与位移的夹角'],'功的一般表达式。'));
 add(S,seg(u,.16,.36),'sum132',wpCard(505,143,270,82,['正功 · 零 · 负功','看 cosα 的符号'],'α<90°、α=90°、α>90° 三种典型情形。'));
 add(S,seg(u,.32,.52),'sum133',wpCard(205,263,290,82,['W总 = W₁ + W₂ + …','总功是代数和'],'也等于合力所做的功。'));
 add(S,seg(u,.48,.68),'sum134',wpCard(505,263,270,82,['P = W/t','单位：瓦特 W'],'功率表示做功快慢。'));
 add(S,seg(u,.62,.82),'sum135',wpCard(340,383,430,82,['力沿运动方向：P = Fv','P 一定时，F 与 v 成反比'],'v 很小时间隔内可理解为瞬时速度。'));
 add(S,seg(u,.8,1),'go13',wpText(340,492,'到下面的实验台：调力、夹角、位移、功率和速度','th','亲手改变参数，观察功的正负与功率关系。'))});

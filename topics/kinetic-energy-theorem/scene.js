/* 动能和动能定理 · 分步导览。12 步，每步 12～14 秒。 */
registerType('keLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('keSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('keArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/>${it.label?T(it.x1+(it.lx??14),it.y1+(it.ly??0),it.label,'tm'):''}</g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('keCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean);
 const n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('kePanel',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="14" fill="var(--surface1)" stroke="var(--border)"/>${it.title?T(it.x+it.w/2,it.y+24,it.title,'th'):''}</g>`);
registerType('keRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??4}" fill="${it.fill}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??1}"/>${it.label?T(it.x+it.w/2,it.y+it.h+16,it.label,'ts'):''}</g>`);
registerType('keBlock',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1;
 return `<g${o}${tp}><rect x="${x-34*s}" y="${y-30*s}" width="${68*s}" height="${30*s}" rx="${7*s}" fill="${it.fill||'#a7c7e7'}" stroke="var(--border-strong)"/><line x1="${x-40*s}" y1="${y+3*s}" x2="${x+40*s}" y2="${y+3*s}" stroke="#64748b" stroke-width="${4*s}" stroke-linecap="round"/>${it.label?T(x,y+28*s,it.label,'ts'):''}</g>`},{centered:true});
registerType('kePlane',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1;
 return `<g${o}${tp}><path d="M${x-58*s} ${y+3*s} L${x-28*s} ${y-18*s} L${x+26*s} ${y-18*s} L${x+61*s} ${y+3*s} L${x+28*s} ${y+10*s} L${x-40*s} ${y+10*s} Z" fill="${it.fill||'#a7c7e7'}" stroke="var(--border-strong)"/><path d="M${x-4*s} ${y-18*s} L${x-24*s} ${y-43*s} L${x+14*s} ${y-18*s} Z" fill="${it.fill||'#a7c7e7'}" stroke="var(--border-strong)"/><circle cx="${x-30*s}" cy="${y+13*s}" r="${5*s}" fill="#475569"/><circle cx="${x+24*s}" cy="${y+13*s}" r="${5*s}" fill="#475569"/>${it.label?T(x,y+35*s,it.label,'ts'):''}</g>`},{centered:true});

const KE_RED='#dc2626',KE_GREEN='#059669',KE_BLUE='#0284c7',KE_ORANGE='#ea580c',KE_PURPLE='#7c3aed',KE_GRAY='#64748b',KE_AMBER='#d97706',KE_CYAN='#0891b2';
const keRad=d=>d*Math.PI/180;
const keVec=(x,y,len,deg,color,label,tip,lx,ly,width,dash=false)=>({type:'keArrow',x1:x,y1:y,x2:x+len*Math.cos(keRad(deg)),y2:y+len*Math.sin(keRad(deg)),color,label,tip,lx,ly,width,dash});
const keLine=(lines,color,width=2.5,tip='',dash=false)=>({type:'keLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const keCard=(x,y,w,h,rows,tip)=>({type:'keCard',x,y,w,h,rows,tip});
const keText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const keWipe=(S,u,a=0,b=.18)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const keGround=(x1,x2,y,tip='水平地面。')=>keLine([[[x1,y],[x2,y]]],KE_GRAY,3,tip);
const kePanel=(x,y,w,h,title,tip='')=>({type:'kePanel',x,y,w,h,title,tip});
const keEqCard=(x,y,rows,tip,w=250,h)=>keCard(x,y,w,h||(46+22*(rows.length-1)),rows,tip);


chapter('1 · 动能从哪里来');
step(13,'大量实例说明，物体动能的变化和力对物体做的功密切相关。炮弹在炮筒内受推力加速，飞机在跑道上受牵引力加速：力对物体做功，速度增大，动能也随之增大。',(S,u)=>{
 keWipe(S,u);
 const p=seg(u,.16,.82),x=145+210*p,y=385;
 add(S,seg(u,.02,.16),'ex11',keEqCard(170,92,['炮弹在炮筒内加速','推力做功 → 动能增加'],'教材用炮弹说明动能变化与力做功有关。',250,76));
 add(S,seg(u,.1,.24),'ex12',keEqCard(510,92,['飞机在跑道上加速','牵引力做功 → 动能增加'],'飞机起飞也是合力做功使动能增加的例子。',250,76));
 add(S,seg(u,0,.16),'ground1',keGround(65,615,400,'光滑水平面示意。'));
 add(S,seg(u,.03,.18),'ghost1',{type:'keBlock',x:145,y,op:.28,label:'起点',tip:'物体的初始位置。'});
 add(S,seg(u,.1,.25),'block1',{type:'keBlock',x,y,fill:'#a7c7e7',label:'物体',tip:'受力物体，先简化成一个方块。'});
 add(S,seg(u,.18,.42),'force1',keVec(x,y-15,112,0,KE_RED,'F','与运动方向相同的恒力对物体做正功；箭头从物体作用点出发。',-8,-12));
 add(S,seg(u,.32,.52),'v11',keVec(145,y-30,58,0,KE_GREEN,'v₁','初速度较小，绿色箭头从物体上边缘出发。',-24,-14,2.8));
 add(S,seg(u,.56,.76),'v12',keVec(355,y-30,128,0,KE_GREEN,'v₂','末速度较大，绿色箭头从物体上边缘出发。',-26,-14,3.2));
 add(S,seg(u,.42,.62),'disp1',keVec(145,425,210,0,KE_GREEN,'l','物体在这段位移中持续受力的作用。',-20,17,2.8));
 add(S,seg(u,.74,1),'q1',keText(340,495,'力做功 → 速度改变 → 动能改变','th','本节要把这种关系写成定量规律。'))});

step(12,'先看教材中的模型：质量为 m 的物体在光滑水平面上，受与运动方向相同的恒力 F，经过位移 l，速度由 v₁ 增加到 v₂。',(S,u)=>{
 keWipe(S,u);
 const x1=150,x2=510,y=350;
 add(S,seg(u,0,.15),'ground2',keGround(60,625,380,'光滑水平面：摩擦力忽略。'));
 add(S,seg(u,.06,.2),'start2',{type:'keBlock',x:x1,y,op:.5,label:'初位置',tip:'速度为 v₁ 的位置。'});
 add(S,seg(u,.25,.42),'end2',{type:'keBlock',x:x2,y,fill:'#a7c7e7',label:'末位置',tip:'速度变为 v₂ 的位置。'});
 add(S,seg(u,.18,.34),'force2a',keVec(x1,y-15,92,0,KE_RED,'F','初位置附近，力方向与运动方向相同；箭头从物体作用点出发。',-8,-12));
 add(S,seg(u,.3,.46),'force2b',keVec(x2,y-15,92,0,KE_RED,'F','末位置附近，力的大小和方向仍相同；箭头从物体作用点出发。',-72,-12));
 add(S,seg(u,.28,.46),'disp2',keVec(x1,414,x2-x1,0,KE_GREEN,'位移 l','从初位置到末位置的位移。',-58,17,2.8));
 add(S,seg(u,.38,.56),'v21',keVec(x1,y-30,66,0,KE_GREEN,'v₁','初速度箭头从物体上边缘出发。',-24,-14,2.8));
 add(S,seg(u,.52,.7),'v22',keVec(x2,y-30,112,0,KE_GREEN,'v₂','末速度箭头从物体上边缘出发。',-88,-14,3.2));
 add(S,seg(u,.66,.86),'mass2',keEqCard(340,116,['质量 m · 光滑水平面','恒力 F 与运动方向相同','重力、支持力垂直位移，不做功'],'这是推导动能表达式的起始模型；光滑水平面上 F 就是水平方向合外力。',470,100));
 add(S,seg(u,.84,1),'target2',keText(340,500,'已知 m、F、l、v₁、v₂，寻找 W 与速度的关系','tm','接下来把牛顿第二定律和匀变速关系联立。'))});

step(14,'推导分三步：恒力做功 W=Fl；由牛顿第二定律 F=ma；匀变速直线运动满足 l=(v₂²−v₁²)/(2a)。代入后就得到 W=½mv₂²−½mv₁²。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.04,.18),'d31',keEqCard(115,92,['① W = Fl','恒力沿位移方向'],'功的定义。',180,76));
 add(S,seg(u,.2,.36),'d32',keEqCard(340,92,['② F = ma','牛顿第二定律'],'恒力产生恒定加速度。',170,76));
 add(S,seg(u,.36,.52),'d33',keEqCard(535,92,['③ l = (v₂² − v₁²)/(2a)','匀变速直线运动'],'速度与位移的关系式。',230,82));
 add(S,seg(u,.48,.62),'arr31',keVec(115,135,78,90,KE_GRAY,'','三条关系共同代入。',5,0,2.2));
 add(S,seg(u,.52,.66),'arr32',keVec(340,135,78,90,KE_GRAY,'','三条关系共同代入。',5,0,2.2));
 add(S,seg(u,.56,.7),'arr33',keVec(535,135,78,90,KE_GRAY,'','三条关系共同代入。',5,0,2.2));
 add(S,seg(u,.64,.84),'d34',keEqCard(340,284,['W = ma × (v₂² − v₁²)/(2a)','W = ½mv₂² − ½mv₁²'],'把 F=ma 和位移式代入 W=Fl。',500,90));
 add(S,seg(u,.78,.92),'d35',keText(340,354,'a 消去了：结果不再直接依赖加速度','tm','这正是后面应用方便的原因。'));
 add(S,seg(u,.88,1),'result3',keText(340,455,'力做的功 = ½mv² 在末、初两时刻的差','th','“½mv²”因此具有特定物理意义。'))});

step(14,'物理学中用 Ek 表示动能：质量为 m、速度为 v 的物体，动能 Ek=½mv²。动能是标量，没有方向；单位与功相同，在国际单位制中都是焦耳。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.02,.18),'formula4',keEqCard(340,78,['Ek = ½mv²','动能（kinetic energy）'],'动能定义。',360,76));
 add(S,seg(u,.16,.34),'unit4',keEqCard(510,176,['1 kg·(m/s)² = 1 N·m = 1 J','动能单位：焦耳 J'],'由单位换算可看出动能与功同单位。',280,80));
 add(S,seg(u,.3,.46),'obj4',{type:'keBlock',x:185,y:230,s:.8,fill:'#a7c7e7',tip:'同一个物体，速率相同。'});
 add(S,seg(u,.4,.56),'v4r',keVec(185,205,86,0,KE_GREEN,'v','向右运动。',-18,-8,2.8));
 add(S,seg(u,.5,.66),'v4l',keVec(185,255,86,180,KE_GREEN,'v','向左运动。',20,12,2.8));
 add(S,seg(u,.62,.78),'scalar4',keText(185,317,'方向不同，只要速率相同，Ek 相同','tm','动能是标量，不随运动方向变号。'));
 add(S,seg(u,.72,.9),'hook4',keEqCard(185,420,['同样增加 10 km/h','10→20：平方差 300','50→60：平方差 1100'],'速度单位相同时，比较速度平方差就能比较动能变化；高速时再增加同样速度，需要更多功。',300,102));
 add(S,seg(u,.48,.64),'scaleT4',keText(500,312,'谁影响动能？','th','动能与质量成正比，与速度平方成正比。'));
 add(S,seg(u,.6,.76),'massBar4a',{type:'keRect',x:420,y:342,w:60,h:15,rx:4,fill:KE_BLUE,tip:'质量 m 时的动能。'});
 add(S,seg(u,.64,.8),'massBar4b',{type:'keRect',x:420,y:365,w:120,h:15,rx:4,fill:KE_BLUE,tip:'质量变为 2m，动能变为 2 倍。'});
 add(S,seg(u,.7,.86),'speedBar4a',{type:'keRect',x:420,y:405,w:60,h:15,rx:4,fill:KE_ORANGE,tip:'速度 v 时的动能。'});
 add(S,seg(u,.76,.94),'speedBar4b',{type:'keRect',x:420,y:428,w:240,h:15,rx:4,fill:KE_ORANGE,tip:'速度变为 2v，动能变为 4 倍。'});
 add(S,seg(u,.82,1),'scaleLab4',keText(500,478,'m×2 → Ek×2；v×2 → Ek×4','th','速度对动能的影响更敏感。'))});

chapter('2 · 动能定理');
step(13,'把 ½mv² 叫作动能后，推导结果就是 W=Ek2−Ek1。力在一个过程中对物体做的功，等于物体在这个过程中动能的变化，这就是动能定理。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.03,.2),'thm5',keEqCard(340,82,['W = Ek2 − Ek1 = ΔEk','动能定理'],'W 是力在一个过程中对物体做的功。',420,82));
 const baseX=190,baseY=285,scale=.62,e1=90,w=120,e2=210;
 add(S,seg(u,.2,.38),'bar5a',{type:'keRect',x:baseX,y:baseY-e1*scale,w:86,h:e1*scale,rx:6,fill:KE_BLUE,tip:'初动能 Ek1。'});
 add(S,seg(u,.34,.5),'bar5w',{type:'keRect',x:baseX+128,y:baseY-w*scale,w:86,h:w*scale,rx:6,fill:KE_ORANGE,tip:'力做的功 W。这里是正功。'});
 add(S,seg(u,.48,.66),'bar5b',{type:'keRect',x:baseX+256,y:baseY-e2*scale,w:86,h:e2*scale,rx:6,fill:KE_CYAN,tip:'末动能 Ek2。'});
 add(S,seg(u,.24,.42),'bl5a',keText(baseX+43,311,'初动能 Ek1','tm','柱高表示能量大小。'));
 add(S,seg(u,.4,.58),'bl5w',keText(baseX+171,311,'+ 功 W','tm','正功使动能增加。'));
 add(S,seg(u,.56,.74),'bl5b',keText(baseX+299,311,'末动能 Ek2','tm','末态比初态高出的部分就是动能变化。'));
 add(S,seg(u,.66,.84),'plus5',keText(baseX+107,244,'+','th','加法关系。'));
 add(S,seg(u,.66,.84),'eq5',keText(baseX+235,244,'=','th','等号关系。'));
 add(S,seg(u,.78,1),'net5',keEqCard(340,420,['几个力共同作用时：W 是合力做的功','也等于各个力做功的代数和'],'教材强调：各力的正功、负功、零都按符号相加。',470,82))});

step(13,'合外力做正功时，物体动能增加；合外力做负功时，物体动能减少。功的正负不是方向，而是在说明这个过程中的动能是增加还是减少。',(S,u)=>{
 keWipe(S,u);
 [[178,'正功：动能增加',1],[502,'负功：动能减少',-1]].forEach((q,idx)=>{
  const cx=q[0],title=q[1],sign=q[2];
  add(S,seg(u,.03+idx*.05,.2+idx*.05),'p6'+idx,kePanel(cx-140,82,280,315,title,'比较合外力做功的正负。'));
  add(S,seg(u,.16+idx*.05,.3+idx*.05),'g6'+idx,keLine([[[cx-105,333],[cx+105,333]]],KE_GRAY,2.5,'水平面。'));
  add(S,seg(u,.2+idx*.06,.34+idx*.06),'b6'+idx,{type:'keBlock',x:cx,y:310,s:.78,fill:'#a7c7e7',tip:'物体向右运动。'});
  add(S,seg(u,.3+idx*.06,.46+idx*.06),'v6'+idx,keVec(cx,276,76,0,KE_GREEN,'v','速度方向向右。',-15,-10,2.8));
  if(sign>0)add(S,seg(u,.4+idx*.06,.56+idx*.06),'f6'+idx,keVec(cx,342,92,0,KE_RED,'F合','合外力与运动方向相同，做正功。',-28,14));
  else add(S,seg(u,.4+idx*.06,.56+idx*.06),'f6'+idx,keVec(cx,342,92,180,KE_RED,'F合','合外力与运动方向相反，做负功。',28,14));
  add(S,seg(u,.56+idx*.05,.72+idx*.05),'e6'+idx,keText(cx,371,sign>0?'W > 0 → Ek2 > Ek1':'W < 0 → Ek2 < Ek1','th','由动能定理判断动能增减。'));
 });
 add(S,seg(u,.76,1),'key6',keText(340,478,'正负号表示能量怎样变化，不表示动能有方向','th','动能始终是标量，且不会为负。'))});

step(13,'动能定理虽从恒力直线运动推出，但并不只限于这种情形。变力或曲线运动可分成许多很小段：每小段近似恒力直线，做功相加，仍得到 W=Ek2−Ek1。',(S,u)=>{
 keWipe(S,u);
 const pt=t=>[92+500*t,392-218*t+62*Math.sin(Math.PI*t)];
 const pts=[];for(let i=0;i<=32;i++)pts.push(pt(i/32));
 add(S,seg(u,.02,.18),'curve7',keLine([pts],KE_GRAY,2.2,'曲线轨迹示意。',true));
 const cols=[KE_BLUE,KE_ORANGE,KE_PURPLE,KE_CYAN,KE_AMBER,KE_GREEN];
 for(let k=0;k<6;k++){
  const sub=[];for(let j=0;j<=5;j++)sub.push(pt((k+j/5)/6));
  add(S,seg(u,.16+k*.055,.34+k*.055),'seg7'+k,keLine([sub],cols[k],5,'把曲线过程分成许多小段。每小段近似看成直线，力近似看成恒力。'));
 }
 [0.18,0.5,0.82].forEach((tt,idx)=>{
  const[x,y]=pt(tt),ang=tt<.35?-18:tt<.7?-2:15;
  add(S,seg(u,.42+idx*.08,.6+idx*.08),'f7'+idx,keVec(x,y,62+idx*18,ang,KE_RED,'F','变力的大小和方向都可随位置改变；箭头从轨道上的作用点出发。',idx===2?-42:-8,-8,3));
 });
 add(S,seg(u,.46,.64),'zoom7',{type:'keRect',x:448,y:78,w:176,h:128,rx:14,fill:'var(--surface)',stroke:'var(--border)',tip:'把一小段曲线近似看作直线。'});
 add(S,seg(u,.48,.66),'zoomTitle7',keText(536,102,'一小段放大','th','把一小段曲线近似看作直线。'));
 add(S,seg(u,.58,.74),'tinyline7',keLine([[[486,178],[574,146]]],KE_ORANGE,4,'一小段近似直线。'));
 add(S,seg(u,.66,.82),'tinyarr7',keVec(500,173,58,-32,KE_RED,'F','这一小段内近似恒力；做功时只取沿位移方向的分量。',5,-8,2.7));
 add(S,seg(u,.7,.84),'tinydisp7',keText(502,196,'一小段位移','ts','橙色线表示这一小段近似直线的位移。'));
 add(S,seg(u,.72,.9),'sum7',keEqCard(246,112,['W = W₁ + W₂ + …','各小段做功相加'],'求和后，中间状态依次消去，只剩初、末动能。',270,78));
 add(S,seg(u,.84,1),'same7',keText(340,486,'变力、曲线运动：仍有 W = Ek2 − Ek1','th','这就是动能定理适用范围广的原因。'))});

step(14,'动能定理只关心初、末动能和总功，不涉及运动过程中的加速度和时间。多过程、变力、曲线运动也能用，因此处理实际力学问题常常比逐段列运动学方程更方便。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.02,.16),'left8',kePanel(52,82,270,330,'运动学方法','恒加速度直线问题中同样正确，但多过程会更繁琐。'));
 add(S,seg(u,.02,.16),'right8',kePanel(358,82,270,330,'动能定理方法','能量方法关注初末状态与总功。'));
 add(S,seg(u,.16,.32),'kin81',keText(187,150,'逐段求加速度 a','tm','每段受力变化，都要重新分析。'));
 add(S,seg(u,.28,.44),'kin82',keText(187,210,'逐段求时间 t','tm','曲线运动中方向还不断变化。'));
 add(S,seg(u,.4,.56),'kin83',keText(187,270,'逐段衔接速度','tm','过程越多，中间量越多。'));
 add(S,seg(u,.52,.68),'kin84',keText(187,340,'正确，但常常繁琐','th','尤其是变力、曲线、多过程。'));
 add(S,seg(u,.2,.38),'ene81',keText(493,150,'① 初、末动能','tm','只看 Ek1 与 Ek2。'));
 add(S,seg(u,.34,.52),'ene82',keText(493,210,'② 各力做功的代数和','tm','正功、负功一起相加。'));
 add(S,seg(u,.5,.68),'ene83',keText(493,270,'③ W = Ek2 − Ek1','th','不必求加速度和时间。'));
 add(S,seg(u,.64,.8),'ene84',keText(493,340,'过程细节隐含在“功”里','tm','总功已经累计了整段过程。'));
 add(S,seg(u,.72,.9),'arrow8',keVec(322,244,36,0,KE_ORANGE,'','两种方法在恒力直线情形会给出一致结果；动能定理常常更简洁。',-12,-8,3));
 add(S,seg(u,.84,1),'cap8',keText(340,480,'多过程 · 变力 · 曲线运动：动能定理尤其有优势','th','但它不能单独告诉你运动时间和中间位置。'))});

chapter('3 · 用动能定理解题');
step(12,'教材例题1：喷气式飞机质量 7.0×10⁴ kg，从静止滑跑 2.5×10³ m 后达到 80 m/s。平均阻力为飞机重力的 1/50，g 取 10 m/s²，求平均牵引力。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,0,.15),'runway9',keGround(55,625,405,'跑道。位移方向取为 x 轴正方向。'));
 const p=seg(u,.14,.78),x=150+250*p;
 add(S,seg(u,.05,.2),'plane9',{type:'kePlane',x,y:375,s:.92,fill:'#a7c7e7',label:'飞机',tip:'喷气式飞机在跑道上滑跑。'});
 add(S,seg(u,.2,.38),'tr9',keVec(x+55,360,108,0,KE_RED,'F牵','平均牵引力向前。',-20,-10));
 add(S,seg(u,.3,.46),'rs9',keVec(x-58,360,70,180,KE_RED,'F阻','平均阻力向后。',22,4,3));
 add(S,seg(u,.44,.58),'v9',keVec(x,334,118,0,KE_GREEN,'v 增大','飞机从静止加速到起飞速度。',-32,-8,3));
 add(S,seg(u,.36,.54),'l9',keVec(150,435,250,0,KE_GREEN,'l = 2.5×10³ m','滑跑位移。',-88,17,2.8));
 add(S,seg(u,.54,.75),'data91',keEqCard(510,106,['m = 7.0×10⁴ kg','v₁ = 0，v₂ = 80 m/s'],'教材例题1数据。',270,80));
 add(S,seg(u,.7,.9),'data92',keEqCard(510,215,['F阻 = mg/50','g = 10 m/s²'],'平均阻力按题意取为重力的 1/50。',270,78));
 add(S,seg(u,.88,1),'task9',keText(340,500,'求：平均牵引力 F牵','th','用初、末速度和位移，正好适合动能定理。'))});

step(14,'飞机初动能为 0，末动能为 2.24×10⁸ J。阻力为 1.4×10⁴ N；由 (F牵−F阻)l=ΔEk 得 F牵=1.036×10⁵ N，按教材取 1.04×10⁵ N。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,0,.16),'runway10',keGround(48,350,392,'跑道示意。'));
 add(S,seg(u,.04,.18),'plane10',{type:'kePlane',x:205,y:360,s:.85,fill:'#a7c7e7',tip:'以飞机为研究对象。'});
 add(S,seg(u,.16,.34),'tr10',keVec(256,344,94,0,KE_RED,'F牵','牵引力做正功。',-22,-10));
 add(S,seg(u,.24,.4),'rs10',keVec(151,344,68,180,KE_RED,'F阻','阻力做负功。',20,4,3));
 add(S,seg(u,.34,.5),'l10',keVec(92,426,225,0,KE_GREEN,'l','位移方向向右。',-14,17,2.8));
 add(S,seg(u,.1,.3),'c101',keEqCard(515,86,['Ek1 = 0','Ek2 = ½mv₂² = 2.24×10⁸ J'],'初动能为零；末动能由 ½mv² 算出。',282,82));
 add(S,seg(u,.34,.54),'c102',keEqCard(515,190,['F阻 = mg/50','= 7.0×10⁴×10/50 = 1.4×10⁴ N'],'先算平均阻力。',300,84));
 add(S,seg(u,.56,.76),'c103',keEqCard(515,300,['(F牵 − F阻)l = Ek2 − Ek1','F牵 = Ek2/l + F阻'],'动能定理中的 W 是牵引力与阻力做功的代数和。',306,86));
 add(S,seg(u,.74,.92),'c104',keEqCard(515,410,['F牵 = 8.96×10⁴ + 1.4×10⁴','= 1.036×10⁵ N ≈ 1.04×10⁵ N'],'数值与教材例题一致。',306,86));
 add(S,seg(u,.88,1),'ans10',keText(205,478,'答：平均牵引力约 1.04×10⁵ N','th','不用求加速度和时间。'))});

step(14,'教材例题2的打夯问题跨多个过程：上升 30 cm 后停止施力，重物落回地面，再砸入地面 2 cm。分段看很复杂；把各段做功相加，动能定理仍可直接衔接初、末状态。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.02,.16),'proc11',kePanel(40,74,270,366,'四个状态（按顺序）','按教材模型：甲受力上升，乙停止施力，丙刚落地，丁陷入后静止。'));
 const sx=175,ys=[145,235,325,415],labs=['① 甲：开始上升','② 乙：上升 30 cm','③ 丙：刚落地','④ 丁：砸深 2 cm'];
 labs.forEach((lab,i)=>{
  add(S,seg(u,.12+i*.06,.28+i*.06),'ham11'+i,{type:'keBlock',x:sx,y:ys[i],s:.58,fill:i===3?'#f2b8a0':'#a7c7e7',tip:lab+'。'});
  add(S,seg(u,.12+i*.06,.28+i*.06),'hl11'+i,keText(74,ys[i],lab,'tm','四个关键状态；竖向排列只表示先后顺序。'));
 });
 add(S,seg(u,.3,.48),'rope11',keVec(224,168,52,-90,KE_RED,'拉力合力','两人各施加 320 N，竖直方向合力向上 512 N。',24,35,2.8));
 add(S,seg(u,.36,.54),'c111',keEqCard(490,100,['m = 50 kg','F合 = 2×320×cos37°','= 512 N'],'两根绳子拉力的竖直合力；重物质量为 50 kg。',292,100));
 add(S,seg(u,.48,.66),'c112',keEqCard(490,206,['甲→丙：重力总功为 0','½mv² = 512×0.30','v ≈ 2.5 m/s'],'上升又落回原高度，重力正负功抵消；拉力做的功成为落地动能。',292,100));
 add(S,seg(u,.64,.84),'c113',keEqCard(490,334,['丙→丁：mgl′ − F阻l′ = 0 − ½mv²','F阻 = mg + mv²/(2l′)','F阻 ≈ 8.3×10³ N'],'陷入深度 l′=0.02 m；重物对地面的平均冲击力大小等于阻力；第二问按教材用 v=2.5 m/s 代入。',312,112));
 add(S,seg(u,.84,1),'key11',keText(490,478,'多过程也能把各段功相加','th','这正是动能定理的突出优势。'))});

chapter('4 · 回顾');
step(12,'回顾本节：动能 Ek=½mv²，是标量；动能定理 W=Ek2−Ek1，其中 W 是合外力做的总功。它适用于恒力，也适用于变力、多过程和曲线运动。下面到实验台亲手验证。',(S,u)=>{
 keWipe(S,u);
 add(S,seg(u,.02,.18),'sum121',keEqCard(196,128,['Ek = ½mv²','动能是标量，单位 J'],'速度变为 2 倍，动能变为 4 倍。',285,82));
 add(S,seg(u,.16,.34),'sum122',keEqCard(492,128,['W = Ek2 − Ek1','合外力做功 = 动能变化'],'正功增能，负功减能。',285,82));
 add(S,seg(u,.3,.48),'sum123',keEqCard(196,260,['W = W₁ + W₂ + …','各力做功求代数和'],'注意支持力常常不做功。',285,82));
 add(S,seg(u,.44,.62),'sum124',keEqCard(492,260,['恒力直线可推导','变力、曲线、多过程也适用'],'不需先求加速度和时间。',285,82));
 add(S,seg(u,.62,.8),'sum125',keEqCard(340,392,['解题抓手：定过程 → 写初末动能 → 算总功','再看实验台中的每一次读数是否严格相等'],'用实验把公式变成直觉。',460,86));
 add(S,seg(u,.82,1),'go12',keText(340,492,'到下面的实验台：调力、质量、初速度、位移和路径','th','重点观察：W合 与 ΔEk 始终相等。'))});

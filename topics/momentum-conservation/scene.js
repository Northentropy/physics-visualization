/* 动量守恒定律 · 分步导览。画面状态随时间逐帧重建。 */
registerType('mcLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('mcArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??10)),it.labY??(it.y2+(it.ly??-10)),it.label,it.lc||'tm'):''}</g>`});
registerType('mcCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('mcCart',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x-it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${it.x+it.w*.28}" cy="${it.y+it.h/2+7}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>${T(it.x,it.y,it.label,'tm')}${it.cap?T(it.capX??it.x,it.capY??(it.y-it.h/2-16),it.cap,'ts'):''}</g>`},{centered:true});
registerType('mcBall',(it,T,o,tp)=>{
 const inner=it.inner?T(it.x,it.y,it.inner,'th'):'';
 const cap=it.cap?T(it.capX??it.x,it.capY??(it.y+it.r+18),it.cap,it.capC||'ts'):'';
 const qlab=it.q?T(it.qx??it.x,it.qy??(it.y-it.r-15),it.q,'tm'):'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${inner}${qlab}${cap}</g>`},{centered:true});
registerType('mcSpring',(it,T,o,tp)=>{
 const pts=[],n=9,x1=it.x1,x2=it.x2,y=it.y,amp=it.amp||9;
 for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n;pts.push([x,y+(i===0||i===n?0:(i%2?-amp:amp))])}
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#7c3aed'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('mcTrain',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||95,h=it.h||48;
 return `<g${o}${tp}><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.6"/><rect x="${x-w*.28}" y="${y-h/2+8}" width="${w*.28}" height="14" rx="3" fill="var(--surface)" opacity=".8"/><circle cx="${x-w*.28}" cy="${y+h/2+7}" r="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x+w*.28}" cy="${y+h/2+7}" r="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>${T(x,y+9,it.label,'tm')}${it.cap?T(x,y-h/2-15,it.cap,'ts'):''}</g>`},{centered:true});
const MC_RED='#dc2626',MC_BLUE='#0284c7',MC_GREEN='#059669',MC_ORANGE='#ea580c',MC_PURPLE='#7c3aed',MC_GRAY='#64748b',MC_AMBER='#d97706',MC_CYAN='#0891b2';
const mcWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const mcText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mcLine=(lines,color=MC_GRAY,width=2.4,tip='',dash=false)=>({type:'mcLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const mcArrow=(x1,y1,x2,y2,color,label='',tip='',lx=10,ly=-10,width=3.4,dash=false)=>({type:'mcArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mcCard=(x,y,w,h,rows,tip='')=>({type:'mcCard',x,y,w,h,rows,tip});
const mcCart=(x,y,w,h,fill,label,cap='',tip='')=>({type:'mcCart',x,y,w,h,fill,label,cap,tip});
const mcBall=(x,y,r,fill,inner,cap,tip='',q='',capX,capY,qx,qy)=>({type:'mcBall',x,y,r,fill,inner,cap,tip,q,capX,capY,qx,qy});
const mcSpring=(x1,x2,y,tip='')=>({type:'mcSpring',x1,x2,y,tip});
const mcTrain=(x,y,w,h,fill,label,cap='',tip='')=>({type:'mcTrain',x,y,w,h,fill,label,cap,tip});
const mcRail=y=>mcLine([[[70,y],[610,y]]],MC_GRAY,4,'水平轨道或导轨的理想化示意。');
const mcAxis=(x1,x2,y,label='向右为正')=>[mcArrow(x1,y,x2,y,MC_GRAY,'x','坐标轴。水平一维问题统一取向右为正。',5,12,2.3),mcText((x1+x2)/2,y+23,label,'ts','先选定正方向，速度和动量才能用正负号做代数运算。')];
const mcBoundary=(x,y,w,h,label='系统边界')=>mcLine([[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]],MC_CYAN,2.5,label,true);

chapter('1 · 系统、内力与外力');
step(13,'研究碰撞、爆炸时，常常要同时盯住两个或多个物体。先把研究对象圈出来：由两个或多个相互作用的物体构成的整体，叫作力学系统，简称系统。系统选不同，内力、外力的划分也会不同。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.16),'rail1',mcRail(310));
 add(S,seg(u,.08,.2),'cart1a',mcCart(235,272,78,44,MC_BLUE,'A','','物体 A。'));
 add(S,seg(u,.08,.2),'cart1b',mcCart(445,272,78,44,MC_RED,'B','','物体 B。'));
 add(S,seg(u,.18,.34),'bound1',mcBoundary(166,218,350,110,'蓝色虚线内是我们选定的系统'));
 add(S,seg(u,.3,.46),'syslab1',mcText(340,210,'系统 = A + B','th','先把研究对象圈出来，后面才能分清内力和外力。'));
 add(S,seg(u,.44,.62),'out1',mcText(340,368,'系统外：地球、轨道、空气……','tm','系统以外的物体可能对系统内物体施加力。'));
 add(S,seg(u,.58,.76),'move1a',mcArrow(277,238,352,238,MC_ORANGE,'vA','两物体可以各自运动。',-8,-12));
 add(S,seg(u,.58,.76),'move1b',mcArrow(403,306,328,306,MC_ORANGE,'vB','两物体可以相向运动。',8,-12));
 add(S,seg(u,.78,1),'ask1',mcCard(340,468,540,62,['同一个世界，可以有不同的系统划分','先问：我把哪些物体看成一个整体？'],'系统边界不是物体天然有的，而是根据研究问题选出来的。'))});

step(13,'系统内物体之间的作用力叫内力；系统以外的物体施加给系统内物体的力叫外力。两辆静止小车中间夹压缩弹簧，弹簧对两车的力是内力；重力、支持力、摩擦力则是外力。',(S,u)=>{
 mcWipe(S,u);
 const spread=120*E(seg(u,.38,.78));
 add(S,seg(u,.04,.16),'rail2',mcRail(315));
 add(S,seg(u,.08,.2),'cart2a',mcCart(260-spread,277,78,44,MC_BLUE,'A','','小车 A。'));
 add(S,seg(u,.08,.2),'cart2b',mcCart(420+spread,277,78,44,MC_RED,'B','','小车 B。'));
 add(S,seg(u,.1,.22),'spring2',mcSpring(300-spread,380+spread,277,'压缩弹簧在系统内部。'));
 del(S,seg(u,.38,.46),'spring2');
 add(S,seg(u,.18,.32),'bound2',mcBoundary(170-spread*.75,218,340+spread*1.5,116,'把 A、B 和弹簧选作系统'));
 if(u<.36)add(S,seg(u,.22,.34),'string2',mcLine([[[260,243],[420,243]]],MC_GRAY,2.2,'细线先把两车固定在一起。'));
 if(u>.36&&u<.47)add(S,seg(u,.36,.44),'burn2',mcBall(340,243,8,MC_AMBER,'','','烧断细线的简化标记。'));
 add(S,seg(u,.42,.58),'in2a',mcArrow(299-spread,240,246-spread,240,MC_GREEN,'F 内力','弹簧对左侧 A 的力向左。',8,-13));
 add(S,seg(u,.42,.58),'in2b',mcArrow(381+spread,240,434+spread,240,MC_GREEN,'F 内力','弹簧对右侧 B 的力向右。',-12,-13));
 add(S,seg(u,.58,.74),'ext2',mcCard(340,414,520,72,['内力：弹簧对 A、B 的作用力','外力：重力、支持力、摩擦力、空气阻力','分类取决于系统边界'],'这里外力不是都消失；竖直方向重力与支持力相互平衡。'));
 add(S,seg(u,.78,1),'zero2',mcText(340,492,'两车由静止分开：水平外力可忽略时，总动量仍近似为 0','th','“都有动量”不等于“总动量的大小相加”。'))});

step(13,'用牛顿运动定律推导碰撞中的动量关系。光滑水平桌面上，A、B 质量分别为 m₁、m₂，沿同一直线同向运动，v₂>v₁，B 追上 A 发生碰撞；碰撞时间很短，记为 Δt。',(S,u)=>{
 mcWipe(S,u);
 const chase=E(seg(u,.12,.5));
 const xa=250+45*chase,xb=160+89*chase;
 add(S,seg(u,.04,.16),'table3',mcLine([[[75,322],[605,322]]],MC_GRAY,5,'光滑水平桌面。'));
 mcAxis(105,575,365).forEach((it,i)=>add(S,seg(u,.06,.18),'axis3'+i,it));
 add(S,seg(u,.1,.22),'ball3a',mcBall(xa,299,23,MC_BLUE,'A','','A 在前。','m₁',xa,314,xa,270));
 add(S,seg(u,.1,.22),'ball3b',mcBall(xb,299,23,MC_RED,'B','','B 在后且更快。','m₂',xb,316,xb,268));
 if(u<.44){
  add(S,seg(u,.18,.3),'v13',mcArrow(xa-22,255,xa+55,255,MC_ORANGE,'v₁','A 的速度向右。',-10,-13));
  add(S,seg(u,.2,.34),'v23',mcArrow(xb-26,238,xb+82,238,MC_ORANGE,'v₂','v₂>v₁，所以 B 能追上 A。',-10,-13,4));
 }
 if(u>.46&&u<.58)add(S,seg(u,.47,.55),'touch3',mcBall((xa+xb)/2,299,6,MC_AMBER,'','','两球接触，碰撞时间 Δt 很短。'));
 add(S,seg(u,.58,.76),'dt3',mcCard(340,430,520,60,['碰撞过程：时间 Δt 很短','A 受 B 的力 F₁，B 受 A 的力 F₂'],'F₁、F₂ 是系统内两物体间的相互作用力。'));
 add(S,seg(u,.78,1),'note3',mcText(340,495,'先分别对 A、B 用动量定理','th','下一步写出两个动量变化量。'))});

step(13,'对 A：F₁Δt=m₁v₁′−m₁v₁；对 B：F₂Δt=m₂v₂′−m₂v₂。牛顿第三定律给出 F₁=−F₂，所以两式右边也互为相反数，整理得 m₁v₁′+m₂v₂′=m₁v₁+m₂v₂。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.18),'eqA4',mcCard(185,105,280,72,['物体 A','F₁Δt = m₁v₁′ − m₁v₁'],'A 的动量变化等于 B 对 A 的冲量。'));
 add(S,seg(u,.14,.28),'eqB4',mcCard(495,105,280,72,['物体 B','F₂Δt = m₂v₂′ − m₂v₂'],'B 的动量变化等于 A 对 B 的冲量。'));
 add(S,seg(u,.3,.44),'nt4',mcCard(340,207,430,54,['牛顿第三定律：F₁ = −F₂','相互作用力大小相等、方向相反'],'碰撞过程中每个时刻都成立。'));
 add(S,seg(u,.46,.6),'change4',mcCard(340,292,520,62,['m₁v₁′ − m₁v₁ = −(m₂v₂′ − m₂v₂)','A 增加的动量 = B 减少的动量'],'内力只在系统内部“转移”动量。'));
 add(S,seg(u,.62,.8),'result4',mcCard(340,392,540,70,['m₁v₁′ + m₂v₂′ = m₁v₁ + m₂v₂','碰撞后的动量之和 = 碰撞前的动量之和'],'这是教材推导出的关系式，对过程中的任意两时刻状态都适用。'));
 add(S,seg(u,.82,1),'inside4',mcText(340,492,'推导只用到内力相互抵消；还需检查系统外力的矢量和','th','这为守恒条件埋下伏笔。'))});

chapter('2 · 动量守恒定律与适用条件');
step(13,'理论和实验都表明：如果一个系统不受外力，或者所受外力的矢量和为 0，这个系统的总动量保持不变。这就是动量守恒定律。守恒的是矢量总和，不是各自动量大小的简单相加。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.2),'law5',mcCard(340,105,540,90,['动量守恒定律','系统不受外力，或所受外力的矢量和为 0','系统的总动量保持不变'],'教材给出的核心结论。'));
 add(S,seg(u,.22,.38),'p15',mcArrow(160,265,260,265,MC_BLUE,'p₁','物体 1 的动量。',-12,-13,4));
 add(S,seg(u,.32,.48),'p25',mcArrow(420,265,320,265,MC_RED,'p₂','物体 2 的动量方向相反。',12,-13,4));
 add(S,seg(u,.5,.66),'sum5',mcText(340,314,'p₁ + p₂ 是矢量和','th','一维时先定正方向，再用正负号做代数和。'));
 add(S,seg(u,.66,.84),'con5',mcCard(340,420,520,72,['守恒对象：系统的总动量','不是每个物体的动量各自不变','内力可以改变各自动量，却不能改变总动量'],'内力让动量在系统内部转移。'));
 add(S,seg(u,.84,1),'vec5',mcText(340,495,'向右为正：向左的动量必须写成负值','th','正负号约定与同章前两节一致。'))});

step(13,'守恒条件要看外力。水平气垫导轨上，重力与支持力的矢量和为 0，摩擦力又很小，系统所受外力的矢量和近似为 0；但只要有不可忽略的水平外力，总动量就会改变。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.16),'rail6',mcRail(286));
 add(S,seg(u,.08,.2),'cart6a',mcCart(250,248,80,44,MC_BLUE,'m₁','','滑块 1。'));
 add(S,seg(u,.08,.2),'cart6b',mcCart(430,248,80,44,MC_RED,'m₂','','滑块 2。'));
 add(S,seg(u,.18,.32),'bound6',mcBoundary(178,190,326,112,'把两滑块选作系统'));
 add(S,seg(u,.28,.44),'g6a',mcArrow(250,264,250,332,MC_PURPLE,'G','重力向下。',8,0,3.2));
 add(S,seg(u,.32,.46),'n6a',mcArrow(250,232,250,164,MC_GREEN,'N','支持力向上。',8,0,3.2));
 add(S,seg(u,.46,.62),'balance6',mcText(340,158,'G 与 N 的矢量和为 0','tm','竖直方向平衡。'));
 add(S,seg(u,.56,.74),'fric6',mcArrow(510,248,470,248,MC_ORANGE,'f','摩擦等水平外力；气垫导轨使它很小。',8,-13,3.4));
 add(S,seg(u,.72,.9),'cond6',mcCard(340,430,540,70,['外力矢量和 ≈ 0：可近似用动量守恒','水平外力不可忽略：总动量会改变','“近似”不等于“严格没有外力”'],'实验设计的目标就是尽量减小外力或让它们抵消。'))});

step(13,'为什么爆炸和短时间碰撞常常能近似守恒？根据动量定理，动量改变来自冲量。碰撞或爆炸时间很短，内力很大；重力、摩擦等外力在极短时间内产生的冲量往往远小于内力冲量，因此可在相互作用过程中近似忽略外力冲量。',(S,u)=>{
 mcWipe(S,u);
 const ex=E(seg(u,.24,.68));
 add(S,seg(u,.05,.17),'rocket7',mcBall(340,230,28,MC_GRAY,'','','爆炸前物体。'));
 add(S,seg(u,.12,.24),'rest7',mcText(340,276,'爆炸前：v = 0，总动量 = 0','tm','图中以静止爆炸为例，便于直接比较两块碎片的动量。'));
 del(S,seg(u,.3,.42),'rocket7');
 del(S,seg(u,.3,.42),'rest7');
 if(u>.32){
  add(S,seg(u,.32,.44),'frag7a',mcBall(340-140*ex,230,18,MC_BLUE,'m','','小块向左飞出。'));
  add(S,seg(u,.32,.44),'frag7b',mcBall(340+70*ex,230,28,MC_RED,'2m','','大块向右飞出。'));
 }
 if(u>.34&&u<.56)add(S,seg(u,.36,.5),'flash7',mcLine([[[340,188],[340,272]],[[298,230],[382,230]],[[310,200],[370,260]],[[370,200],[310,260]]],MC_AMBER,3,'爆炸内力很大，时间很短。'));
 const pc1=340-140*ex,pc2=340+70*ex;
 add(S,seg(u,.48,.64),'pin7',mcArrow(pc1-4,198,pc1-68,198,MC_BLUE,'p₁','小块质量小、速度大；动量向左。',8,-12,4));
 add(S,seg(u,.48,.64),'pout7',mcArrow(pc2+4,198,pc2+68,198,MC_RED,'p₂','大块质量大、速度小；动量向右。',-8,-12,4));
 add(S,seg(u,.58,.72),'ratio7',mcText(340,310,'位移与速率：小块是大块的 2 倍；质量：大块是小块的 2 倍','tm','同样时间内，左移距离约为右移距离的 2 倍，符合 v₁:v₂ = m₂:m₁。'));
 add(S,seg(u,.66,.8),'psum7',mcCard(340,368,520,60,['两条动量箭头等大反向','p₁ + p₂ = 0','总动量仍等于爆炸前的 0'],'质量与速度大小成反比时，动量大小相等。'));
 add(S,seg(u,.78,1),'use7',mcCard(340,468,540,58,['近似守恒只用于相互作用过程','本质是外力冲量相对内力冲量可忽略','长时间滑动中的摩擦不能这样忽略'],'爆炸、碰撞的极短时间内常用这种近似。'))});

step(13,'教材例题 1：质量 1.8×10⁴ kg 的货车以 2 m/s 碰上质量 2.2×10⁴ kg 的静止货车，碰后结合。取碰撞前运动方向为正，摩擦力远小于内力，系统动量近似守恒，求得共同速度 v=0.9 m/s。',(S,u)=>{
 mcWipe(S,u);
 const join=E(seg(u,.38,.62)),x1=170+165*E(seg(u,.12,.42)),x2=430+95*join;
 add(S,seg(u,.04,.16),'rail8',mcRail(300));
 mcAxis(105,575,345,'沿碰撞前货车运动方向为正').forEach((it,i)=>add(S,seg(u,.06,.18),'axis8'+i,it));
 add(S,seg(u,.1,.22),'train81',mcTrain(join?x2-95:x1,262,95,48,MC_BLUE,'1.8×10⁴ kg','运动货车','第一辆货车。'));
 add(S,seg(u,.1,.22),'train82',mcTrain(x2,262,95,48,MC_RED,'2.2×10⁴ kg','静止货车','第二辆货车。'));
 if(u>.14&&u<.38)add(S,seg(u,.16,.28),'vin8',mcArrow(x1-55,192,x1+35,192,MC_ORANGE,'v₁ = 2 m/s','碰前第一辆货车速度向右。',-38,-13));
 if(u>.62)add(S,seg(u,.64,.76),'vout8',mcArrow(x2-35,192,x2+5,192,MC_GREEN,'v = 0.9 m/s','碰后两车结合，仍向右。',-34,-13));
 if(u>.72){
  add(S,seg(u,.74,.84),'vscalelab8',mcText(205,158,'速度箭长按 2 : 0.9 比例','ts','左侧是速度大小比较，不表示货车位置。'));
  add(S,seg(u,.76,.86),'vref8',mcArrow(130,184,220,184,MC_ORANGE,'2 m/s','碰前速度箭头长度 90。',-22,-12));
  add(S,seg(u,.8,.9),'voutref8',mcArrow(130,216,170,216,MC_GREEN,'0.9 m/s','碰后速度箭头长度 40，与 2 m/s 箭头按 2:0.9 缩小。',-32,14));
 }
 add(S,seg(u,.4,.58),'calc8',mcCard(340,405,560,62,['(m₁+m₂)v = m₁v₁','v = (1.8×10⁴×2)/(1.8×10⁴+2.2×10⁴) m/s'],'教材认为重力与支持力抵消，摩擦力远小于内力。'));
 add(S,seg(u,.74,1),'ans8',mcText(340,493,'v = 0.9 m/s，正值表示仍沿正方向运动','th','教材例题结果。'))});

step(13,'教材例题 2：质量 m 的火箭水平飞行时突然炸裂成两块。若沿原速度方向取正，质量 m₁ 的一块反向飞出，v₁ 为负；另一块速度 v₂=(mv−m₁v₁)/(m−m₁)，由式子可知 v₂ 为正，仍沿原方向飞去。',(S,u)=>{
 mcWipe(S,u);
 const ex=E(seg(u,.28,.7));
 add(S,seg(u,.04,.16),'axis9',mcArrow(105,128,575,128,MC_GRAY,'x','沿炸裂前速度 v 的方向取正。',7,13,2.3));
 if(u<.3){
  add(S,seg(u,.1,.22),'rocket9',mcCard(340,230,220,66,['火箭整体 m','炸裂前速度 v','p = mv'],'炸裂前可看作两部分组成的整体。'));
  add(S,seg(u,.18,.3),'rv9',mcArrow(275,274,390,274,MC_ORANGE,'v','水平向右。',-8,15,4));
 }else{
  add(S,seg(u,.3,.42),'frag91',mcBall(250-80*ex,232,23,MC_BLUE,'m₁','','沿与 v 相反方向飞出。'));
  add(S,seg(u,.3,.42),'frag92',mcBall(430+90*ex,232,29,MC_RED,'m−m₁','','另一块。'));
  add(S,seg(u,.44,.58),'v19',mcArrow(210-80*ex,205,135-80*ex,205,MC_ORANGE,'v₁ 为负','方向与正方向相反。',8,-13,4));
  add(S,seg(u,.44,.58),'v29',mcArrow(450+90*ex,205,520+90*ex,205,MC_ORANGE,'v₂ 为正','仍沿原方向。',-18,-13,4));
 }
 add(S,seg(u,.56,.72),'eq9',mcCard(340,360,550,66,['m₁v₁ + (m−m₁)v₂ = mv','v₂ = (mv − m₁v₁)/(m−m₁)'],'式中速度都是相对于地面的速度。'));
 add(S,seg(u,.74,.9),'sign9',mcCard(340,452,540,58,['v₁ 反向 → 代入时必须取负','v₂ 为正 → 仍沿原方向','正负号帮助判断方向'],'教材对结果方向的解释。'));
 add(S,seg(u,.9,1),'simple9',mcText(340,505,'真实爆炸不一定正好分成两块、也不一定沿水平方向；教材作了简化','ts','例题旁注的简化说明。'))});

chapter('3 · 实验：验证动量守恒定律');
step(13,'实验思路：现实中很难严格不受外力，但可以创造条件让外力矢量和近似为 0。设计实验时先想清楚三件事：哪些物体组成系统？怎样减小或抵消外力？需要测量哪些物理量？',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.18),'q110',mcCard(200,116,280,70,['① 研究系统','哪些物体组成系统？','边界画在哪里？'],'先确定研究对象。'));
 add(S,seg(u,.16,.3),'q210',mcCard(480,116,280,70,['② 实验条件','怎样让外力矢量和≈0？','气垫导轨、调水平……'],'尽量减小摩擦和空气阻力。'));
 add(S,seg(u,.28,.42),'q310',mcCard(340,242,420,76,['③ 测量量','质量 m₁、m₂','碰撞前后速度 v₁、v₂、v₁′、v₂′','计算碰撞前后总动量'],'根据动量定义确定测量对象。'));
 add(S,seg(u,.44,.62),'sys10',mcBoundary(122,72,436,300,'三个问题都围绕“系统与条件”展开'));
 add(S,seg(u,.62,.84),'test10',mcCard(340,420,540,62,['检验目标','m₁v₁′ + m₂v₂′ 是否等于 m₁v₁ + m₂v₂','实验值只可能近似相等'],'测量总有误差，判断时要考虑误差。'));
 add(S,seg(u,.84,1),'idea10',mcText(340,495,'验证不是套公式，而是先让守恒条件尽量成立','th','这是实验设计的核心。'))});

step(13,'参考案例 1：气垫导轨。利用气垫减小摩擦力，用光电计时器测遮光时间，再由 v=Δx/Δt 求滑块速度；在滑块上添加已知质量的物块，可以改变质量。可研究碰后分开、碰后粘连，也可研究弹簧把静止滑块分开。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.16),'rail11',mcLine([[[80,274],[600,274]],[[115,286],[565,286]]],MC_CYAN,4,'气垫导轨利用气垫减小摩擦。'));
 add(S,seg(u,.08,.2),'timer11',mcCard(535,98,190,66,['光电计时器','记录遮光时间 Δt','本身不直接测速度'],'计时器测时间，速度还要用遮光条宽度除以遮光时间。'));
 add(S,seg(u,.16,.3),'speed11',mcCard(245,98,270,66,['速度测量','v = Δx / Δt','Δx：遮光条宽度'],'滑块通过光电门时，遮光条遮住光束的时间是 Δt。'));
 const cart11a=mcCart(220,238,78,42,MC_BLUE,'m₁','滑块 1','可加物块改变质量。');cart11a.capY=180;
 const cart11b=mcCart(420,238,78,42,MC_RED,'m₂','滑块 2','可加物块改变质量。');cart11b.capY=180;
 add(S,seg(u,.14,.28),'cart11a',cart11a);
 add(S,seg(u,.14,.28),'cart11b',cart11b);
 add(S,seg(u,.22,.34),'flag11a',mcLine([[[214,216],[214,192],[226,192],[226,216],[214,216]]],MC_GRAY,2.4,'滑块 1 上的遮光条，宽度为 Δx。'));
 add(S,seg(u,.22,.34),'flag11b',mcLine([[[414,216],[414,192],[426,192],[426,216],[414,216]]],MC_GRAY,2.4,'滑块 2 上的遮光条，宽度为 Δx。'));
 add(S,seg(u,.28,.4),'gate11a',mcLine([[[204,274],[204,204],[236,204],[236,274]],[[207,225],[233,225]]],MC_PURPLE,2.6,'光电门：光束被遮光条挡住时开始计时，挡光结束停止计时。',true));
 add(S,seg(u,.34,.46),'gate11b',mcLine([[[404,274],[404,204],[436,204],[436,274]],[[407,225],[433,225]]],MC_PURPLE,2.6,'另一个光电门，用同一原理测另一滑块或碰后速度。',true));
 add(S,seg(u,.36,.48),'air11',mcLine([[[160,267],[160,258]],[[250,267],[250,258]],[[360,267],[360,258]],[[450,267],[450,258]]],MC_CYAN,1.8,'气流的简化示意。'));
 add(S,seg(u,.48,.62),'case111',mcCard(180,370,245,78,['情况 1','弹性碰撞架','碰后分开'],'滑块碰撞后随即分开。'));
 add(S,seg(u,.58,.72),'case211',mcCard(455,370,245,78,['情况 2','撞针 + 橡皮泥','碰后连成一体'],'也可用尼龙搭扣粘连。'));
 add(S,seg(u,.72,.9),'case311',mcCard(340,466,420,60,['情况 3：压缩弹簧弹开','两滑块由静止向相反方向运动','也可视为一种碰撞'],'教材列出的三种可研究情况。'))});

step(13,'参考案例 2：斜槽末端小球碰撞。先不放被碰小球，让入射小球从斜槽同一高度静止释放，记录落点 P；再放被碰小球并从同一高度释放入射小球，碰后两球落点分别为 M、N。用铅垂线确定槽口正下方的 O 点，验证 m₁OP=m₁OM+m₂ON。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.16),'table12',mcLine([[[120,142],[245,192],[368,192]],[[105,202],[368,202]],[[250,202],[250,400],[105,400],[105,202]]],MC_GRAY,5,'斜槽末端保持水平，水平段在 x=368 处结束；小球飞行起点按质点化处理。'));
 add(S,seg(u,.1,.2),'release12',mcText(184,122,'同一高度静止释放','ts','两次操作都让入射小球从斜槽上同一位置由静止释放。'));
 const roll=E(seg(u,.12,.38)),xb0=245+107*roll;
 add(S,seg(u,.1,.22),'ball12a',mcBall(xb0,184,8,MC_BLUE,'1','','入射小球沿槽滚向被碰小球。','',xb0,206));
 add(S,seg(u,.16,.26),'ball12b',mcBall(368,184,8,MC_RED,'2','','被碰小球在槽口处；碰撞点与槽口竖直对齐。','',368,206));
 del(S,seg(u,.42,.5),'ball12a');
 del(S,seg(u,.42,.5),'ball12b');
 if(u>.38&&u<.52)add(S,seg(u,.4,.48),'touch12',mcLine([[[356,172],[380,196]],[[380,172],[356,196]]],MC_AMBER,3,'碰撞点在 x=368，与槽口和铅垂线对齐。'));
 add(S,seg(u,.2,.34),'plumb12',mcLine([[[368,192],[368,400]]],MC_GRAY,1.9,'铅垂线确定槽口正下方的 O 点；飞行起点按质点化处理。',true));
 const f1=E(seg(u,.46,.8)),f2=E(seg(u,.5,.84));
 const x1=368+95*f1,y1=184+204*f1*f1,x2=368+230*f2,y2=184+204*f2*f2;
 if(u>.46)add(S,seg(u,.46,.56),'fly121',mcBall(x1,y1,12,MC_BLUE,'1','','碰后的入射小球做平抛，落点是 M。'));
 if(u>.5)add(S,seg(u,.5,.6),'fly122',mcBall(x2,y2,12,MC_RED,'2','','碰后的被碰小球做平抛，落点是 N。'));
 add(S,seg(u,.42,.54),'floor12',mcLine([[[315,400],[620,400]]],MC_GRAY,4,'地面。'));
 add(S,seg(u,.5,.62),'marks12',mcLine([[[368,394],[368,406]],[[463,394],[463,406]],[[518,394],[518,406]],[[598,394],[598,406]]],MC_GRAY,1.8,'O、M、P、N 四个水平位置标记。'));
 add(S,seg(u,.54,.66),'olab12',mcText(350,416,'O','ts','槽口正下方的参考点。'));
 add(S,seg(u,.58,.7),'mlab12',mcText(463,416,'M','ts','碰撞后入射小球落点。'));
 add(S,seg(u,.62,.74),'plab12',mcText(518,416,'P','ts','不放被碰小球时，入射小球的落点。'));
 add(S,seg(u,.66,.78),'nlab12',mcText(598,416,'N','ts','碰撞后被碰小球落点。'));
 add(S,seg(u,.66,.78),'om12',mcLine([[[368,428],[463,428]],[[368,422],[368,434]],[[463,422],[463,434]]],MC_BLUE,2.2,'OM：碰撞后入射小球的水平射程。'));
 add(S,seg(u,.7,.82),'op12',mcLine([[[368,444],[518,444]],[[368,438],[368,450]],[[518,438],[518,450]]],MC_GRAY,2.2,'OP：不放被碰小球时入射小球的水平射程。'));
 add(S,seg(u,.74,.86),'on12',mcLine([[[368,460],[598,460]],[[368,454],[368,466]],[[598,454],[598,466]]],MC_RED,2.2,'ON：碰撞后被碰小球的水平射程。'));
 add(S,seg(u,.82,1),'ratio12',mcCard(340,500,560,64,['下落高度相同 → 飞行时间相同 → 速度可用水平射程代替','不放球 2 测 P；碰撞后球 1 落 M、球 2 落 N','验证：m₁OP = m₁OM + m₂ON'],'这是教材斜槽实验的数据处理思路。'))});

step(13,'总结：先选系统并分清内力、外力；外力不存在或矢量和为 0 时，总动量守恒。一维计算统一取向右为正，速度和动量带正负号；短时间内力远大于外力时可近似守恒。到实验台亲手验证，并观察摩擦怎样使总动量改变。',(S,u)=>{
 mcWipe(S,u);
 add(S,seg(u,.04,.18),'sum113',mcCard(190,105,280,78,['选系统','圈出研究对象','系统内外决定力的分类'],'第一步不是急着列式。'));
 add(S,seg(u,.16,.3),'sum213',mcCard(490,105,280,78,['判条件','外力矢量和为 0','或某方向外力分量为 0'],'守恒有条件。'));
 add(S,seg(u,.3,.44),'sum313',mcCard(340,230,500,74,['列守恒式','m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′','一维：向右为正，带符号相加'],'教材气垫导轨实验的数据分析式。'));
 add(S,seg(u,.46,.62),'sum413',mcCard(205,355,290,82,['近似守恒','相互作用过程中','外力冲量可忽略'],'要说明近似理由。'));
 add(S,seg(u,.58,.74),'sum513',mcCard(490,355,280,82,['总动量不守恒','摩擦等外力不可忽略','总动量会随时间改变'],'到实验台可调摩擦观察。'));
 add(S,seg(u,.76,1),'go13',mcCard(340,477,540,58,['实验台任务','调质量、速度、碰撞类型和摩擦','比较各自动量、总动量与外力影响'],'用“边做边问”任务卡有目标地探究。'))});

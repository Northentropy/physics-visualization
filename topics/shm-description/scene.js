/* 简谐运动的描述 · 分步导览。振子位置与 x-t 曲线由同一个正弦相位计算。 */
registerType('sdLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('sdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),gap=it.gap||24,first=it.y-(rows.length-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('sdArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-10*ux,by=it.y2-10*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??12)),it.labY??(it.y2+(it.ly??0)),it.label,it.lc||'tm'):''}</g>`});
registerType('sdBall',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.3"/>${it.inner?T(it.x,it.y,it.inner,'tm'):''}${it.label?T(it.labX??it.x,it.labY??(it.y+it.r+17),it.label,it.lc||'ts'):''}</g>`,{centered:true});
registerType('sdSpringH',(it,T,o,tp)=>{
 const n=6,lead=12,pts=[[it.x1,it.y],[it.x1+lead,it.y]],len=Math.max(18,it.x2-it.x1-2*lead);
 for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x1+lead+len*q,it.y+Math.sin(q*n*Math.PI*2)*(it.h||12)])}
 pts.push([it.x2-lead,it.y],[it.x2,it.y]);
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#64748b'}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('sdSpringV',(it,T,o,tp)=>{
 const n=6,lead=12,pts=[[it.x,it.y1],[it.x,it.y1+lead]],len=Math.max(18,it.y2-it.y1-2*lead);
 for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x+Math.sin(q*n*Math.PI*2)*(it.h||12),it.y1+lead+len*q])}
 pts.push([it.x,it.y2-lead],[it.x,it.y2]);
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#64748b'}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></g>`});
const SD_BLUE='#0284c7',SD_ORANGE='#ea580c',SD_GREEN='#059669',SD_PURPLE='#7c3aed',SD_RED='#dc2626',SD_GRAY='#64748b',SD_AMBER='#d97706',SD_CYAN='#0891b2';
const sdWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.2),id));
const sdText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const sdLine=(lines,color=SD_GRAY,width=2.4,tip='',dash=false)=>({type:'sdLines',lines,color,width,tip,dash});
const sdArrow=(x1,y1,x2,y2,color,label='',tip='',lx=12,ly=0,width=3)=>({type:'sdArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width});
const sdCard=(x,y,w,h,rows,tip='')=>({type:'sdCard',x,y,w,h,rows,tip});
const sdBall=(x,y,r,fill,label='',tip='',inner='',labX,labY)=>({type:'sdBall',x,y,r,fill,label,tip,inner,labX,labY});
function sdAddHOsc(S,op,p,cx,y,x,tip='水平弹簧振子。',xend=612){
 add(S,op,p+'rod',sdLine([[[72,y],[xend,y]]],SD_GRAY,3,'光滑的杆只起导向作用，理想模型忽略摩擦。'));
 add(S,op,p+'wall',sdLine([[[78,y-54],[78,y+54]],[[70,y-45],[78,y-35]],[[70,y-20],[78,y-10]],[[70,y+5],[78,y+15]],[[70,y+30],[78,y+40]]],SD_GRAY,3,'弹簧左端固定。'));
 add(S,op,p+'spr',{type:'sdSpringH',x1:78,y,x2:x-18,h:12,tip:'轻质弹簧一端固定，另一端始终接在小球上。'});
 add(S,op,p+'ball',sdBall(x,y,18,SD_AMBER,'',tip));
 add(S,op,p+'eq',sdLine([[[cx,y-62],[cx,y+56]]],SD_BLUE,1.8,'蓝色虚线穿过平衡位置 O。',true));
}
function sdAddVOsc(S,op,p,x,cy,yb,fill=SD_AMBER,tip='竖直弹簧振子。'){
 add(S,op,p+'sup',sdLine([[[x-48,36],[x+48,36]],[[x-36,36],[x-24,22]],[[x-12,36],[x,22]],[[x+12,36],[x+24,22]]],SD_GRAY,3,'竖直弹簧振子上端固定。'));
 add(S,op,p+'spr',{type:'sdSpringV',x,y1:36,y2:yb-17,h:11,tip:'轻质弹簧上端固定，下端始终接钢球。'});
 add(S,op,p+'ball',sdBall(x,yb,17,fill,'',tip));
 add(S,op,p+'eq',sdLine([[[x-54,cy],[x+54,cy]]],SD_BLUE,1.7,'蓝色虚线是平衡位置 O。',true));
}
function sdAxes(gx,gy,gw,gh,tip='x-t 图像坐标轴。'){
 return sdLine([[[gx,gy],[gx+gw,gy]],[[gx+gw,gy],[gx+gw-8,gy-5]],[[gx+gw,gy],[gx+gw-8,gy+5]],[[gx,gy+gh/2],[gx,gy-gh/2]],[[gx,gy-gh/2],[gx-5,gy-gh/2+8]],[[gx,gy-gh/2],[gx+5,gy-gh/2+8]]],SD_GRAY,2,tip);
}
function sdCurvePts(gx,gy,gw,ampPx,span,T,phase=0,n=110){
 const pts=[];for(let i=0;i<=n;i++){const tt=span*i/n;pts.push([gx+gw*tt/span,gy-ampPx*Math.sin(2*Math.PI*tt/T+phase)])}return pts;
}
function sdAddGraphBase(S,op,p,gx,gy,gw,gh,tip='x-t 图像坐标轴。'){
 add(S,op,p+'ax',sdAxes(gx,gy,gw,gh,tip));
 add(S,op,p+'tx',sdText(gx+gw-8,gy+25,'t','tm','横轴是时间 t。'));
 add(S,op,p+'xx',sdText(gx-18,gy-gh/2+8,'x','tm','纵轴是相对平衡位置的位移 x，向上为正。'));
}
function sdDimension(x1,x2,y,color,label,tip=''){
 return [sdLine([[[x1,y],[x2,y]],[[x1,y-5],[x1,y+5]],[[x2,y-5],[x2,y+5]]],color,2.2,tip),sdText((x1+x2)/2,y+18,label,'tm',tip)];
}

chapter('1 · 振幅、周期和频率');
step(13,'简谐运动的位移与时间满足正弦函数关系，一般写成 x=A sin(ωt+φ)。这一节就是逐项读懂它：A 决定振动的幅度，T、f、ω 描述振动快慢，φ 与相位描述振动处在一个周期中的哪一段。',(S,u)=>{
 sdWipe(S,u);
 add(S,seg(u,.03,.18),'f1',sdCard(340,92,560,72,['x = A sin(ωt + φ)','位移 x 随时间 t 按正弦规律变化'],'教材给出的简谐运动一般函数表达式。'));
 add(S,seg(u,.18,.34),'q11',sdCard(180,222,270,78,['A：幅度','离开平衡位置最远多少？','单位是米'],'第一个问题：振动幅度。'));
 add(S,seg(u,.3,.46),'q12',sdCard(500,222,270,78,['T、f、ω：快慢','多久重复一次？','三者互相关联'],'第二个问题：振动快慢。'));
 add(S,seg(u,.42,.58),'q13',sdCard(340,342,390,80,['相位 ωt+φ：步调','此刻处在一个周期的哪一段？','φ 是 t=0 时的相位'],'第三个问题：振动状态与步调。'));
 const gx=110,gy=472,gw=460,amp=42,pts=[];for(let i=0;i<=120;i++){const q=i/120;pts.push([gx+gw*q,gy-amp*Math.sin(2*Math.PI*q+.55)])}
 add(S,seg(u,.58,.72),'g1',sdAxes(gx,gy,gw,112,'一条正弦 x-t 图像。'));
 add(S,seg(u,.62,.76),'c1',sdLine([pts],SD_BLUE,4,'x-t 图像只是表达式的一种直观表示。'));
 add(S,seg(u,.76,1),'key1',sdText(340,535,'读完本节，要能从图像和题目条件中读出 A、T、φ','th','这三个量确定后，任意时刻的位移都能写出来。'))});

step(13,'因为 |sin(ωt+φ)|≤1，所以 |x|≤A。A 是振动物体离开平衡位置的最大距离，叫作振幅；振幅单位是米。若 M、M′ 是左右最远位置，则 |OM|=|OM′|=A，运动范围是 2A。',(S,u)=>{
 sdWipe(S,u);
 const cx=340,y=220,A=112,q=seg(u,.08,.82),x=cx+A*Math.sin(2*Math.PI*q);
 sdAddHOsc(S,seg(u,.03,.13),'h2',cx,y,x,'小球在 M 与 M′ 之间往复。');
 add(S,seg(u,.1,.22),'o2',sdBall(cx,y,5,SD_BLUE,'O','平衡位置。','',cx,y+34));
 add(S,seg(u,.16,.3),'mm2',sdLine([[[cx+A,y-64],[cx+A,y+58]],[[cx-A,y-64],[cx-A,y+58]]],SD_PURPLE,2,'两条紫色虚线标出左右最远位置。',true));
 add(S,seg(u,.24,.38),'mlab2',sdText(cx+A,y-82,'M','tm','向右最远位置。'));
 add(S,seg(u,.24,.38),'mmlab2',sdText(cx-A,y-82,'M′','tm','向左最远位置。'));
 sdDimension(cx,cx+A,y+86,SD_GREEN,'A','振幅是 O 到一侧最远位置的距离。').forEach((it,i)=>add(S,seg(u,.38,.52),'ampdim2'+i,it));
 sdDimension(cx-A,cx+A,y+126,SD_ORANGE,'2A','振动物体运动的范围是振幅的两倍。').forEach((it,i)=>add(S,seg(u,.52,.66),'rangedim2'+i,it));
 add(S,seg(u,.68,.9),'def2',sdCard(340,456,560,72,['振幅 A：离开平衡位置的最大距离','不是左右两端之间的全程 2A，也不是一个周期的路程 4A','单位：米'],'振幅只表示振动幅度大小。'))
 add(S,seg(u,.88,1),'note2',sdText(340,528,'画面中小球不断运动，但 M、O、M′ 的位置不变','ts','振幅描述最大偏离，不随小球当前位置改变。'))});

step(13,'从向右通过 O 开始计时：小球到 M，向左回到 O，继续到 M′，再向右回到 O，这是一个完整的振动过程，叫一次全振动。完成一次全振动所需的时间叫周期 T，单位是秒。',(S,u)=>{
 sdWipe(S,u);
 const cx=340,y=205,A=105,q=seg(u,.08,.72),phase=2*Math.PI*q,x=cx+A*Math.sin(phase);
 sdAddHOsc(S,seg(u,.03,.12),'h3',cx,y,x,'从向右经过 O 开始的一次全振动。');
 add(S,seg(u,.1,.2),'o3',sdBall(cx,y,5,SD_BLUE,'O','平衡位置。','',cx,y+32));
 add(S,seg(u,.14,.24),'m3',sdText(cx+A,y-42,'M','tm','右端最远位置。'));
 add(S,seg(u,.14,.24),'mm3',sdText(cx-A,y-42,'M′','tm','左端最远位置。'));
 const seq=[['1','O → M','向右到最远'],['2','M → O','向左回平衡位置'],['3','O → M′','继续向左'],['4','M′ → O','向右回平衡位置']];
 seq.forEach((r,i)=>add(S,seg(u,.18+i*.1,.32+i*.1),'sq3'+i,sdCard(130+i*140,342,126,72,[r[0]+' · '+r[1],r[2]],'四段合起来才是一次全振动。')));
 const prog=sdLine([[[115,414],[565,414]],[[115,408],[115,420]],[[565,408],[565,420]]],SD_GREEN,3,'从起点状态到再次以同样方向经过同一位置，时间是一个周期 T。');
 add(S,seg(u,.62,.78),'tl3',prog);
 add(S,seg(u,.7,.84),'tlab3',sdText(340,438,'一次全振动的时间 = 周期 T','tm','周期的单位是秒（s）。'));
 add(S,seg(u,.82,1),'key3',sdCard(340,505,560,58,['不管从哪里开始研究，完成一次全振动的时间都相同','关键：回到同一位置，并且运动方向也相同'],'例如从教材图中的 P₀ 点开始，结论仍是同一个 T。'))});

step(13,'频率 f 是完成全振动的次数与所用时间之比，数值等于单位时间内完成全振动的次数。f=1/T，单位是赫兹 Hz，1 Hz=1 s⁻¹。周期越小、频率越大，振动越快。',(S,u)=>{
 sdWipe(S,u);
 const q=seg(u,.08,.9);
 const cx=340,y1=178,y2=316,A=76;
 const x1=cx+A*Math.sin(2*Math.PI*q),x2=cx+A*Math.sin(4*Math.PI*q);
 sdAddHOsc(S,seg(u,.03,.12),'slow4',cx,y1,x1,'较慢振子：同样时间内完成 1 次全振动。');
 sdAddHOsc(S,seg(u,.03,.12),'fast4',cx,y2,x2,'较快振子：同样时间内完成 2 次全振动。');
 add(S,seg(u,.12,.24),'slowlab4',sdText(95,y1-66,'慢：T 大','tm','一个周期用时较长。'));
 add(S,seg(u,.12,.24),'fastlab4',sdText(95,y2-66,'快：T 小','tm','一个周期用时较短。'));
 add(S,seg(u,.28,.44),'ratio4',sdText(520,y1-66,'这段动画：1 次','ts','动画速率比例表示全振动次数比例。'));
 add(S,seg(u,.34,.5),'ratio42',sdText(520,y2-66,'这段动画：2 次','ts','同样时间内完成全振动次数更多。'));
 add(S,seg(u,.5,.68),'freq4',sdCard(340,438,520,66,['f = 1/T','频率单位：赫兹 Hz','1 Hz = 1 s⁻¹'],'教材定义：频率是完成全振动的次数与所用时间之比。'));
 add(S,seg(u,.72,1),'key4',sdText(340,515,'T 越小，f 越大，振动越快','th','周期和频率都表示振动快慢。'))});

step(13,'正弦函数中，(ωt+φ) 每增加 2π，函数值循环一次，这段时间就是周期 T。因此 [ω(t+T)+φ]−(ωt+φ)=2π，解得 ω=2π/T；又由 f=1/T 得 ω=2πf。ω 叫圆频率，也表示振动快慢。',(S,u)=>{
 sdWipe(S,u);
 const gx=95,gy=190,gw=490,amp=70;
 sdAddGraphBase(S,seg(u,.03,.14),'gb5',gx,gy,gw,170,'正弦 x-t 曲线。');
 add(S,seg(u,.1,.2),'cv5',sdLine([sdCurvePts(gx,gy,gw,amp,2,1,0)],SD_BLUE,4,'图中横轴按两个周期显示。'));
 add(S,seg(u,.24,.38),'perline5',sdLine([[[gx,gy+111],[gx+gw/2,gy+111]],[[gx,gy+105],[gx,gy+117]],[[gx+gw/2,gy+105],[gx+gw/2,gy+117]]],SD_GREEN,3,'相邻两个相同状态之间相隔一个周期 T。'));
 add(S,seg(u,.3,.44),'perlab5',sdText(gx+gw/4,gy+126,'T','tm','相位增加 2π 所经过的时间。'));
 add(S,seg(u,.38,.54),'phase5',sdText(gx+gw/4,gy-105,'相位增加 2π','tm','正弦函数每增加 2π 循环一次。'));
 add(S,seg(u,.52,.68),'der5',sdCard(340,365,570,70,['[ω(t+T)+φ] − (ωt+φ) = 2π','ωT = 2π'],'把“一个周期后重复”翻译成代数式。'));
 add(S,seg(u,.68,.88),'om5',sdCard(340,468,500,78,['ω = 2π/T = 2πf','ω：圆频率','T 越小、f 越大，ω 越大'],'圆频率与周期成反比、与频率成正比。'))
 add(S,seg(u,.88,1),'key5',sdText(340,535,'ω 不是新的独立信息：知道 T 或 f，就能算出 ω','ts','但它让表达式写得更简洁。'))});

step(13,'教材“做一做”告诉我们：把钢球下拉不同距离释放，振动周期相同。不仅弹簧振子，所有简谐运动的周期均与振幅无关。振幅改变的是振动范围，不改变完成一次全振动的时间。',(S,u)=>{
 sdWipe(S,u);
 const cy=250,q=seg(u,.08,.88),th=2*Math.PI*q;
 const y1=cy-52*Math.sin(th),y2=cy-72*Math.sin(th);
 sdAddVOsc(S,seg(u,.03,.12),'v61',135,cy,y1,SD_BLUE,'小振幅振子。');
 sdAddVOsc(S,seg(u,.03,.12),'v62',245,cy,y2,SD_ORANGE,'大振幅振子。');
 add(S,seg(u,.16,.3),'a61',sdText(135,370,'振幅小','tm','运动范围较小。'));
 add(S,seg(u,.16,.3),'a62',sdText(245,370,'振幅大','tm','运动范围较大。'));
 const gx=365,gy=238,gw=255;
 sdAddGraphBase(S,seg(u,.1,.2),'gb6',gx,gy,gw,170,'两条 x-t 曲线的时间轴相同。');
 add(S,seg(u,.18,.28),'c61',sdLine([sdCurvePts(gx,gy,gw,45,2,1,0)],SD_BLUE,3.6,'小振幅曲线：峰值较低。'));
 add(S,seg(u,.24,.34),'c62',sdLine([sdCurvePts(gx,gy,gw,76,2,1,0)],SD_ORANGE,3.6,'大振幅曲线：峰值较高。'));
 add(S,seg(u,.42,.58),'peak6',sdLine([[[gx+gw*.125,gy-88],[gx+gw*.125,gy+88]],[[gx+gw*.625,gy-88],[gx+gw*.625,gy+88]]],SD_GREEN,2,'两条曲线相邻波峰的时间间隔相同。',true));
 add(S,seg(u,.58,.78),'con6',sdCard(340,450,560,74,['振幅不同：峰值高度不同','周期相同：波峰间隔相同','所有简谐运动的周期均与振幅无关'],'教材“测量小球振动的周期”实验结论。'))
 add(S,seg(u,.82,1),'key6',sdText(340,528,'“振得大”不等于“振得慢”','th','幅度和快慢是两组不同的特征。'))});

chapter('2 · 相位与相位差');
step(13,'当 (ωt+φ) 确定时，sin(ωt+φ) 的值也就确定，所以 (ωt+φ) 表示振动物体此刻处于一个周期中的哪个状态，叫作相位。φ 是 t=0 时的相位，叫初相位或初相。',(S,u)=>{
 sdWipe(S,u);
 const cx=340,y=170,q=seg(u,.16,.86),th=2*Math.PI*q,x=cx+105*Math.sin(th);
 sdAddHOsc(S,seg(u,.03,.12),'h7',cx,y,x,'振子位置由相位决定。');
 const states=[['0','过 O 向 +x'],['π/2','+A 处转向'],['π','过 O 向 −x'],['3π/2','−A 处转向'],['2π','回到起始状态']];
 states.forEach((r,i)=>add(S,seg(u,.12+i*.045,.26+i*.045),'st7'+i,sdCard(105+i*118,305,108,64,[r[0],r[1]],'相位标尺：只表示一个周期内的状态，不是空间位置尺。')));
 const markerX=105+472*q;
 add(S,seg(u,.2,.32),'mk7',sdLine([[[markerX,342],[markerX,365]]],SD_RED,4,'红色标记沿相位标尺移动，表示当前相位。'));
 add(S,seg(u,.38,.54),'phase7',sdCard(340,426,540,64,['相位 = ωt + φ','决定“处在一个周期的哪一段”','相位通常用弧度表示'],'教材定义。'));
 add(S,seg(u,.58,.82),'init7',sdCard(340,506,540,54,['t = 0 时，相位就是 φ','φ 叫初相位，或初相'],'初相位由计时起点的位置和运动方向共同决定。'))
 add(S,seg(u,.82,1),'key7',sdText(340,545,'对同一个简谐运动：同一相位 → 同一位移和同一运动方向','tm','例如 0 与 2π 表示相邻两周期的同一状态。'))});

step(13,'比较两个频率相同的简谐运动时，ωt 部分相同，相位差不随时间改变。若初相分别为 φ₁、φ₂，且 φ₁>φ₂，则 Δφ=(ωt+φ₁)−(ωt+φ₂)=φ₁−φ₂；说 1 的相位比 2 超前 Δφ，或 2 比 1 落后 Δφ。',(S,u)=>{
 sdWipe(S,u);
 add(S,seg(u,.04,.18),'eq81',sdCard(180,92,285,66,['x₁ = A sin(ωt+φ₁)','振子 1'],'第一个同频率简谐运动。'));
 add(S,seg(u,.14,.28),'eq82',sdCard(500,92,285,66,['x₂ = A sin(ωt+φ₂)','振子 2'],'第二个同频率简谐运动。'));
 add(S,seg(u,.3,.46),'dphi8',sdCard(340,190,520,64,['Δφ = φ₁ − φ₂','同频率时，相位差保持不变'],'ωt 相减时抵消。'));
 const gx=100,gy=370,gw=460,amp=68;
 sdAddGraphBase(S,seg(u,.34,.46),'gb8',gx,gy,gw,175,'两个同频率振动的 x-t 图像。');
 add(S,seg(u,.44,.56),'c81',sdLine([sdCurvePts(gx,gy,gw,amp,2,1,0)],SD_BLUE,4,'1 号曲线。'));
 add(S,seg(u,.5,.62),'c82',sdLine([sdCurvePts(gx,gy,gw,amp,2,1,-Math.PI/2)],SD_ORANGE,4,'2 号曲线相对 1 号落后四分之一个周期。'));
 const q8=seg(u,.5,.95),tau8=2*q8,px8=gx+gw*q8,py81=gy-amp*Math.sin(2*Math.PI*tau8),py82=gy-amp*Math.sin(2*Math.PI*tau8-Math.PI/2);
 add(S,seg(u,.54,.62),'pt81',sdBall(px8,py81,6,SD_BLUE,'','1 号当前点。'));
 add(S,seg(u,.56,.64),'pt82',sdBall(px8,py82,5,SD_ORANGE,'','2 号当前点。两个点用同一时间横坐标，纵位移差体现相位差。'));
 add(S,seg(u,.64,.8),'lead8',sdCard(180,500,270,62,['1 号先到波峰','1 号超前 π/2','2 号落后 π/2'],'超前和落后必须说明比较对象。'))
 add(S,seg(u,.74,.9),'const8',sdCard(495,500,285,62,['时间向前走','当前点沿两条曲线同步向右移动','相位差仍是 π/2'],'同频率是相位差恒定的前提。'))
 add(S,seg(u,.9,1),'key8',sdText(340,545,'比较相位差前，先确认两个振动频率相同','ts','频率不同时，相位差会随时间变化。'))});

step(13,'教材演示：把两个相同弹簧振子的小球向下拉同样距离后同时放开。它们振幅、周期相同，而且总是向同一方向运动，同时经过平衡位置，同时到达同一侧最大位移处。这样的两个振动相位相同，简称同相。',(S,u)=>{
 sdWipe(S,u);
 const cy=238,q=seg(u,.1,.88),th=2*Math.PI*q,yb=cy+62*Math.cos(th);
 sdAddVOsc(S,seg(u,.03,.12),'v91',120,cy,yb,SD_BLUE,'1 号振子。');
 sdAddVOsc(S,seg(u,.03,.12),'v92',235,cy,yb,SD_ORANGE,'2 号振子。');
 add(S,seg(u,.16,.3),'tag91',sdText(120,335,'1 号','tm','蓝球。'));
 add(S,seg(u,.16,.3),'tag92',sdText(235,335,'2 号','tm','橙球。'));
 const gx=350,gy=238,gw=275;
 sdAddGraphBase(S,seg(u,.1,.2),'gb9',gx,gy,gw,180,'两个同相振动的 x-t 曲线完全重合。');
 const pts=sdCurvePts(gx,gy,gw,62,2,1,-Math.PI/2);
 add(S,seg(u,.2,.3),'c91',sdLine([pts],SD_BLUE,4.5,'两条曲线重合；蓝色画出。'));
 add(S,seg(u,.25,.35),'c92',sdLine([pts],SD_ORANGE,2,'橙色沿同一曲线叠加，表示二者同相。'));
 const penx=gx+gw*q/2,peny=gy+62*Math.cos(th);
 add(S,seg(u,.2,.3),'pen91',sdBall(penx,peny,5,SD_GREEN,'','绿色点表示当前时刻；两球与它使用同一相位。'));
 add(S,seg(u,.42,.66),'same9',sdCard(340,430,540,72,['同相：Δφ = 0（或相差 2π 的整数倍）','同向运动 · 同时过 O · 同时到同侧最大位移','两条 x-t 曲线重合'],'教材演示观察结果。'))
 add(S,seg(u,.72,1),'key9',sdText(340,518,'同相不是“位置碰巧相同一次”，而是整个周期步调始终一致','th','判断要看持续的运动步调。'))});

step(13,'若先把第一个小球放开，等它回到平衡位置时再放开第二个，第二个总滞后 1/4 个周期。第一个到最高点时，第二个刚到平衡位置；第二个到最高点时，第一个已经返回平衡位置。相位差为 π/2。',(S,u)=>{
 sdWipe(S,u);
 const cy=242,scale=54,q=seg(u,.08,.9),tau=q*1.25;
 const x1=-Math.cos(2*Math.PI*tau);
 const x2=tau<.25?-1:-Math.cos(2*Math.PI*(tau-.25));
 const y1=cy-x1*scale,y2=cy-x2*scale;
 sdAddVOsc(S,seg(u,.03,.1),'v101',125,cy,y1,SD_BLUE,'1 号先放开。');
 sdAddVOsc(S,seg(u,.03,.1),'v102',255,cy,y2,SD_ORANGE,'2 号在 1 号回到平衡位置时才放开。');
 add(S,seg(u,.12,.24),'tag101',sdText(125,344,'1 号先放','tm','从最低点释放。'));
 add(S,seg(u,.12,.24),'tag102',sdText(255,344,'2 号后放','tm','先被按住，T/4 后释放。'));
 const events=[[0,'0','1 号在最低点，2 号被按住'],[.25,'T/4','1 号过 O，2 号开始运动'],[.5,'T/2','1 号到最高点，2 号过 O'],[.75,'3T/4','1 号返回 O，2 号到最高点']];
 events.forEach((r,i)=>{
  const xx=405+i*66;
  add(S,seg(u,.16+i*.08,.3+i*.08),'evl10'+i,sdLine([[[xx,118],[xx,342]]],i===0?SD_GRAY:[SD_GREEN,SD_PURPLE,SD_ORANGE][i-1],1.8,'事件时刻线。',true));
  add(S,seg(u,.18+i*.08,.32+i*.08),'evt10'+i,sdText(xx,102,r[1],'tm',r[2]));
 });
 add(S,seg(u,.42,.58),'axis10',sdLine([[[390,360],[650,360]],[[650,360],[642,355]],[[650,360],[642,365]]],SD_GRAY,2.2,'时间顺序轴。'));
 const markx=390+250*Math.min(1,tau);
 add(S,seg(u,.3,.4),'mk10',sdLine([[[markx,350],[markx,370]]],SD_RED,4,'红色标记表示动画进行到的时间。'));
 add(S,seg(u,.58,.8),'lag10',sdCard(340,444,560,72,['2 号总是滞后 1/4 个周期','1/4 个全振动对应相位差 π/2','振幅和周期仍相同，只是步调错开'],'教材演示的不同时释放情形。'))
 add(S,seg(u,.8,1),'key10',sdText(340,524,'“滞后 T/4”与“相位落后 π/2”说的是同一件事','th','因为 T 对应 2π，T/4 对应 π/2。'))});

step(13,'若两个同频率振动的相位差为 π，一个到达正向最大位移时，另一个到达负向最大位移；它们会同时经过平衡位置，但运动方向相反。这样的振动步调相反，称为反相。',(S,u)=>{
 sdWipe(S,u);
 const cy=238,q=seg(u,.1,.88),th=2*Math.PI*q;
 const y1=cy-62*Math.sin(th),y2=cy-62*Math.sin(th+Math.PI);
 sdAddVOsc(S,seg(u,.03,.12),'v111',120,cy,y1,SD_BLUE,'1 号振子。');
 sdAddVOsc(S,seg(u,.03,.12),'v112',235,cy,y2,SD_ORANGE,'2 号振子与 1 号反相。');
 add(S,seg(u,.16,.3),'tag111',sdText(120,335,'x₁','tm','蓝球。'));
 add(S,seg(u,.16,.3),'tag112',sdText(235,335,'x₂ = −x₁','tm','同一时刻位移互为相反数。'));
 const gx=350,gy=238,gw=275;
 sdAddGraphBase(S,seg(u,.1,.2),'gb11',gx,gy,gw,180,'两个反相振动的 x-t 图像。');
 add(S,seg(u,.2,.3),'c111',sdLine([sdCurvePts(gx,gy,gw,62,2,1,0)],SD_BLUE,4,'1 号曲线。'));
 add(S,seg(u,.24,.34),'c112',sdLine([sdCurvePts(gx,gy,gw,62,2,1,Math.PI)],SD_ORANGE,4,'2 号曲线与 1 号相差 π。'));
 add(S,seg(u,.4,.58),'opp11',sdCard(340,428,540,72,['反相：Δφ = π（或相差 π 的奇数倍）','同时过 O，但运动方向相反','一个到 +A 时，另一个到 −A'],'反相是同频率相位差的一种特殊情形。'))
 add(S,seg(u,.62,.84),'eq11',sdText(340,492,'x₂ = A sin(ωt+φ+π) = −A sin(ωt+φ)','tm','正弦函数相差 π，函数值互为相反数。'));
 add(S,seg(u,.84,1),'key11',sdText(340,532,'同相：步调一致；反相：步调正好相反','th','两者都要求频率相同、相位差恒定。'))});

step(13,'在 x-t 图像上读相位差：先找两条同频曲线上的同类特殊点，例如相邻波峰，读出时间差 Δt，再用 Δφ=2πΔt/T 换算。若 Δt=T/4，相位差就是 π/2。振幅、周期、初相位知道后，可写 x=A sin(2πt/T+φ₀)。',(S,u)=>{
 sdWipe(S,u);
 const gx=95,gy=230,gw=490,amp=72;
 sdAddGraphBase(S,seg(u,.03,.13),'gb12',gx,gy,gw,190,'同一坐标系中的两个同频率简谐运动图像。');
 add(S,seg(u,.1,.18),'c121',sdLine([sdCurvePts(gx,gy,gw,amp,2,1,0)],SD_BLUE,4,'甲曲线。'));
 add(S,seg(u,.14,.22),'c122',sdLine([sdCurvePts(gx,gy,gw,amp,2,1,-Math.PI/2)],SD_ORANGE,4,'乙曲线相对甲滞后 T/4。'));
 const p1=gx+gw*.125,p2=gx+gw*.25;
 add(S,seg(u,.28,.42),'pk121',sdLine([[[p1,gy-amp-8],[p1,gy+amp+8]],[[p2,gy-amp-8],[p2,gy+amp+8]]],SD_GRAY,1.7,'两条竖虚线分别穿过甲、乙相邻的同类波峰。',true));
 sdDimension(p1,p2,gy+128,SD_GREEN,'Δt = T/4','同类点之间的时间差。').forEach((it,i)=>add(S,seg(u,.42,.56),'dt12'+i,it));
 add(S,seg(u,.56,.72),'conv12',sdCard(340,414,540,58,['Δφ = 2π · Δt/T','T/4 → Δφ = π/2'],'相位差用弧度表示；时间差要结合周期换算。'))
 add(S,seg(u,.72,.9),'form12',sdCard(340,493,560,66,['x = A sin(2πt/T + φ₀)','A、T、φ₀ 是描述简谐运动特征的三个物理量','φ₀ 是初相位'],'教材给出的位移—时间关系。'))
 add(S,seg(u,.9,1),'key12',sdText(340,543,'读图顺序：先看峰值高度 A，再看重复间隔 T，最后看计时起点定 φ₀','ts','比较两条曲线时再读相位差。'))});

chapter('3 · 教材例题');
step(13,'教材例题：弹簧振子在 B、C 之间做简谐运动，B、C 相距 20 cm。小球经过 B 时开始计时，经过 0.5 s 首次到达 C。以 O 为原点、沿 OB 为正，则 A=0.1 m，T=1.0 s，初相位 φ₀=π/2，x=0.1 sin(2πt+π/2) m。5 s 内路程为 2 m，5 s 末位移为 0.1 m。',(S,u)=>{
 sdWipe(S,u);
 const cx=205,y=145,A=75,q=seg(u,.06,.58),xx=cx+A*Math.cos(2*Math.PI*q);
 sdAddHOsc(S,seg(u,.03,.1),'h13',cx,y,xx,'例题中的水平弹簧振子，t=0 时小球在右端 B。',330);
 add(S,seg(u,.1,.18),'o13',sdBall(cx,y,5,SD_BLUE,'O','平衡位置。','',cx,y+30));
 add(S,seg(u,.12,.2),'b13',sdText(cx+A,y-40,'B','tm','右端，t=0 位置。'));
 add(S,seg(u,.12,.2),'c13',sdText(cx-A,y-40,'C','tm','左端，首次到达用 0.5 s。'));
 sdDimension(cx-A,cx+A,y+58,SD_ORANGE,'20 cm','B、C 相距 20 cm。').forEach((it,i)=>add(S,seg(u,.2,.3),'bc13'+i,it));
 const gx=390,gy=168,gw=245,amp=58;
 sdAddGraphBase(S,seg(u,.18,.28),'gb13',gx,gy,gw,145,'例题第一个周期的 x-t 图像。');
 add(S,seg(u,.28,.38),'cv13',sdLine([sdCurvePts(gx,gy,gw,amp,1,1,Math.PI/2)],SD_BLUE,4,'x=0.1sin(2πt+π/2) m 的第一个周期。'));
 [0,.25,.5,.75,1].forEach((tt,i)=>{
  const px=gx+gw*tt;
  add(S,seg(u,.34+i*.03,.44+i*.03),'tick13'+i,sdLine([[[px,gy-4],[px,gy+4]]],SD_GRAY,1.6,'时刻刻度。'));
  add(S,seg(u,.36+i*.03,.46+i*.03),'tl13'+i,sdText(px,gy+34,(tt===0?'0':tt.toFixed(2))+(i===4?' s':''),'tiny',`${tt.toFixed(2)} s 刻度。`));
 });
 add(S,seg(u,.48,.6),'amp13',sdText(gx-48,gy-amp,'+0.1','ts','纵轴单位 m。'));
 add(S,seg(u,.48,.6),'ampn13',sdText(gx-48,gy+amp,'−0.1','ts','纵轴单位 m。'));
 add(S,seg(u,.56,.7),'calc13',sdCard(195,360,300,86,['B→C 是半个周期：T/2 = 0.5 s','T = 1.0 s · A = 20 cm/2 = 0.1 m','t=0 在 +A 处 → φ₀ = π/2'],'教材例题的取值与计时起点分析。'))
 add(S,seg(u,.66,.82),'ans13',sdCard(515,388,280,96,['x = 0.1 sin(2πt+π/2) m','5 s = 5T','路程：5×4A = 2 m','5 s 末回到 B：位移 +0.1 m'],'教材例题结果。位移正号表示在 B 侧。'))
 add(S,seg(u,.84,1),'sum13',sdText(340,528,'抓住 A、T、φ₀，就能写式、画图、算路程和位移','th','这就是用三个物理量完整描述简谐运动。'))});

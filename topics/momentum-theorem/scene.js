/* 动量定理 · 分步导览。画面状态随时间逐帧重建。 */
registerType('mtLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('mtArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.labX??(it.x2+(it.lx??10)),it.labY??(it.y2+(it.ly??-10)),it.label,it.lc||'tm'):''}</g>`});
registerType('mtCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`});
registerType('mtBlock',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="7" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.5"/>${T(it.x,it.y,it.label,'tm')}${it.cap?T(it.x,it.y+it.h/2+17,it.cap,'ts'):''}</g>`},{centered:true});
registerType('mtEgg',(it,T,o,tp)=>{
 const squash=it.squash||0,rx=it.r*(1+.22*squash),ry=it.r*1.24*(1-.28*squash);
 return `<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="${rx}" ry="${ry}" fill="${it.fill||'#f8fafc'}" stroke="var(--border-strong)" stroke-width="1.5"/><ellipse cx="${it.x-rx*.28}" cy="${it.y-ry*.22}" rx="${rx*.18}" ry="${ry*.24}" fill="#ffffff" opacity=".55"/>${it.label?T(it.x,it.y+ry+16,it.label,'ts'):''}</g>`},{centered:true});
registerType('mtBoat',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><path d="M${x-72} ${y-12} L${x+58} ${y-12} L${x+34} ${y+22} L${x-48} ${y+22} Z" fill="#0284c7" stroke="var(--border-strong)" stroke-width="1.5"/><rect x="${x-28}" y="${y-42}" width="52" height="30" rx="4" fill="#38bdf8" stroke="var(--border-strong)"/><rect x="${x-18}" y="${y-35}" width="15" height="12" rx="2" fill="var(--surface)"/><rect x="${x+4}" y="${y-35}" width="15" height="12" rx="2" fill="var(--surface)"/>${T(x,y+40,'船','ts')}</g>`},{centered:true});
registerType('mtTire',(it,T,o,tp)=>{
 const squash=it.squash||0,rx=it.r*(1-.28*squash),ry=it.r*1.24*(1+.12*squash);
 return `<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="${rx}" ry="${ry}" fill="#334155" stroke="var(--border-strong)" stroke-width="1.5"/><ellipse cx="${it.x}" cy="${it.y}" rx="${rx*.42}" ry="${ry*.42}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1"/></g>`},{centered:true});
registerType('mtHammerHit',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}>
  <line x1="${x-70}" y1="${y-78}" x2="${x-16}" y2="${y-34}" stroke="#92400e" stroke-width="9" stroke-linecap="round"/>
  <rect x="${x-28}" y="${y-48}" width="54" height="25" rx="5" fill="#64748b" stroke="var(--border-strong)" transform="rotate(42 ${x-1} ${y-35})"/>
  <rect x="${x+8}" y="${y-5}" width="8" height="58" rx="2" fill="#94a3b8" stroke="var(--border-strong)"/>
  <path d="M${x+3} ${y-5} L${x+21} ${y-5} L${x+17} ${y+4} L${x+7} ${y+4} Z" fill="#cbd5e1" stroke="var(--border-strong)"/>
  <rect x="${x-34}" y="${y+53}" width="92" height="15" rx="3" fill="#a16207"/>
  ${T(x+13,y+79,'钉子','ts')}</g>`},{centered:true});
registerType('mtFTGraph',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,X=t=>x+w*t/it.tmax,Y=f=>y+h-h*f/it.fmax;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface1)" opacity=".42"/>`;
 s+=`<line x1="${x}" y1="${Y(0)}" x2="${x+w+10}" y2="${Y(0)}" stroke="var(--border-emph)" stroke-width="1.7"/><line x1="${x}" y1="${Y(0)}" x2="${x}" y2="${y-10}" stroke="var(--border-emph)" stroke-width="1.7"/>`;
 const tickvals=it.ticks||[1,2,3,4].map(k=>it.tmax*k/4);for(const tv of tickvals){s+=`<line x1="${X(tv)}" y1="${Y(0)}" x2="${X(tv)}" y2="${Y(0)+5}" stroke="var(--border-emph)" stroke-width="1"/>${T(X(tv),Y(0)+17,tv.toFixed(2).replace(/0$/,''),'tiny')}`}
 for(let k=1;k<=2;k++){const fv=it.fmax*k/2;s+=`<line x1="${x-5}" y1="${Y(fv)}" x2="${x+w}" y2="${Y(fv)}" stroke="var(--border-strong)" stroke-width=".7" stroke-dasharray="3 5"/>${T(x-9,Y(fv),(Number.isInteger(fv)?fv.toFixed(0):fv.toFixed(1)),'tiny','end')}`}
 const pts=it.points.map(p=>[X(p[0]),Y(p[1])]);
 if(it.strips){
  const n=it.strips;
  for(let k=0;k<n;k++){const t0=it.tmax*k/n,t1=it.tmax*(k+1)/n,tm=(t0+t1)/2;let fv=0;for(let j=0;j<it.points.length-1;j++){const a=it.points[j],b=it.points[j+1];if(tm>=a[0]&&tm<=b[0]){const q=(tm-a[0])/(b[0]-a[0]||1);fv=a[1]+(b[1]-a[1])*q}}
   s+=`<rect x="${X(t0)}" y="${Y(fv)}" width="${Math.max(1,X(t1)-X(t0)-1)}" height="${Y(0)-Y(fv)}" fill="${it.color}" opacity=".18" stroke="${it.color}" stroke-width=".6"/>`;
  }
 }else{
  s+=`<polygon points="${X(0)},${Y(0)} ${pts.map(p=>p.join(',')).join(' ')} ${X(it.points[it.points.length-1][0])},${Y(0)}" fill="${it.color}" opacity=".18"/>`;
 }
 s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(it.avg!=null)s+=`<line x1="${x}" y1="${Y(it.avg)}" x2="${X(it.tmax)}" y2="${Y(it.avg)}" stroke="${it.avgColor||'#059669'}" stroke-width="2.6" stroke-dasharray="7 5"/>${T(x+w-5,Y(it.avg)-9,it.avgLabel||'平均力','ts','end')}`;
 s+=T(x+8,y-16,'F','tm','start')+T(x+w+18,Y(0)+2,'t','tm','start');
 if(it.title)s+=T(x+w/2,y+16,it.title,'th');
 if(it.note)s+=T(x+w/2,y+h+30,it.note,'ts');
 (it.tags||[]).forEach(a=>{if(Array.isArray(a))a={t:a[0],f:a[1],s:a[2],...(a[3]||{})};s+=T(X(a.t)+(a.dx||0),Y(a.f)+(a.dy||0),a.s,a.c||'ts',a.anchor||'middle')});
 return s+`</g>`});
const MT_RED='#dc2626',MT_BLUE='#0284c7',MT_GREEN='#059669',MT_ORANGE='#ea580c',MT_PURPLE='#7c3aed',MT_GRAY='#64748b',MT_AMBER='#d97706',MT_CYAN='#0891b2';
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const mtWipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const mtText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mtLine=(lines,color=MT_GRAY,width=2.4,tip='',dash=false)=>({type:'mtLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const mtArrow=(x1,y1,x2,y2,color,label='',tip='',lx=10,ly=-10,width=3.4,dash=false)=>({type:'mtArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mtCard=(x,y,w,h,rows,tip='')=>({type:'mtCard',x,y,w,h,rows,tip});
const mtBlock=(x,y,w,h,fill,label,cap='',tip='')=>({type:'mtBlock',x,y,w,h,fill,label,cap,tip});
const mtEgg=(x,y,r,label='',squash=0,tip='')=>({type:'mtEgg',x,y,r,label,squash,tip});
const mtGraph=(x,y,w,h,tmax,fmax,points,color,title='',note='',extra={})=>({type:'mtFTGraph',x,y,w,h,tmax,fmax,points,color,title,note,...extra});
const mtAxisX=(x1,x2,y,label='向右为正')=>[mtArrow(x1,y,x2,y,MT_GRAY,'x','坐标轴。水平一维问题统一取向右为正。',5,12,2.3),mtText((x1+x2)/2,y+22,label,'ts','先选定正方向，力、冲量和动量变化量才能用正负号做代数运算。')];
const trapPts=[[0,0],[.1,40],[.2,40],[.3,0]];
const halfSine=(dt,area,n=36)=>{const peak=Math.PI*area/(2*dt),a=[];for(let i=0;i<=n;i++){const t=dt*i/n;a.push([t,peak*Math.sin(Math.PI*t/dt)])}return a};
const eggGraphPts=(dt,dp)=>halfSine(dt,dp,30);
chapter('1 · 从缓冲现象到冲量');
step(13,'船和码头之间挂旧轮胎，是为了减轻靠岸时的撞击。船最终的动量变化量相近，但轮胎让接触时间变长。为什么“拖长时间”就能减小力？',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.03,.15),'water1',mtLine([[[58,330],[622,330]],[[75,344],[135,344]],[[190,344],[260,344]],[[330,344],[410,344]]],MT_CYAN,2.2,'水面示意。'));
 add(S,seg(u,.05,.18),'dock1',mtLine([[[548,130],[548,330]],[[516,130],[548,130]],[[516,330],[548,330]]],MT_GRAY,8,'坚硬码头。'));
 const sq=u>.48?.65*E(seg(u,.48,.64)):0,rx=24*(1-.28*sq),compress=48*.28*sq;
 const bx=210+228*E(seg(u,.12,.5))+compress;
 add(S,seg(u,.08,.22),'boat1',{type:'mtBoat',x:bx,y:308,tip:'船靠岸时速度逐渐减小。'});
 const tireX=544-rx,tireY=274;
 add(S,seg(u,.22,.34),'tire1',{type:'mtTire',x:tireX,y:tireY,r:24,squash:sq,tip:'旧轮胎被压缩，延长船与码头的相互作用时间。'});
 add(S,seg(u,.25,.38),'tirelab1',mtText(552,243,'弹性轮胎','ts','轮胎不是把动量变化“消灭”，而是改变停下过程的时间。'));
 if(u>.16&&u<.48)add(S,seg(u,.18,.31),'vb1',mtArrow(bx+66,286,bx+148,286,MT_ORANGE,'v','船靠岸前向右运动。',-8,-12));
 if(u>.48)add(S,seg(u,.51,.64),'fb1',mtArrow(505,252,424,252,MT_RED,'F','码头和轮胎对船的作用力向左。',8,-12,4.2));
 add(S,seg(u,.62,.83),'time1',mtCard(340,420,520,66,['动量变化量相近','轮胎把“停下来”的时间拉长'],'这是缓冲应用的共同特征。'));
 add(S,seg(u,.84,1),'ask1',mtText(340,494,'力、时间和动量变化量之间有什么关系？','th','本节的核心问题。'))});
step(13,'先看最简单的恒力情形：质量为 m 的物体在光滑水平面上受恒力 F 作用，初速度为 v，经过 Δt 后速度变为 v′。水平问题统一取向右为正。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.16),'ground2',mtLine([[[70,305],[610,305]]],MT_GRAY,4,'光滑水平面，摩擦忽略。'));
 mtAxisX(100,580,342).forEach((it,i)=>add(S,seg(u,.06,.18),'axis2'+i,it));
 const x=175+190*E(seg(u,.18,.62));
 add(S,seg(u,.1,.23),'blk2',mtBlock(x,282,80,46,MT_BLUE,'m','质量 m','物体可看成质点。'));
 add(S,seg(u,.2,.34),'f2',mtArrow(x-35,244,x+75,244,MT_RED,'恒力 F','合外力方向向右，大小不变。',-24,-14,4));
 if(u<.48)add(S,seg(u,.26,.4),'v02',mtArrow(x-35,292,x+42,292,MT_ORANGE,'v','初速度向右。',-4,-12));
 else add(S,seg(u,.48,.62),'vp2',mtArrow(x-35,292,x+68,292,MT_ORANGE,'v′','末速度比初速度大。',-8,-12));
 add(S,seg(u,.58,.75),'time2',mtLine([[[175,384],[175,404],[465,404],[465,384]],[[175,394],[465,394]]],MT_PURPLE,2.2,'这段时间是 Δt。'));
 add(S,seg(u,.63,.78),'timelab2',mtText(320,421,'Δt','tm','力持续作用的时间。'));
 add(S,seg(u,.78,1),'state2',mtCard(340,480,540,54,['初状态：v、p=mv','末状态：v′、p′=mv′','力 F 在 Δt 内持续作用'],'为下一步推导做准备。'))});
step(13,'物体做匀变速直线运动，加速度 a=(v′−v)/Δt。代入牛顿第二定律 F=ma，就得到 F=m(v′−v)/Δt。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.05,.2),'eq03',mtCard(195,116,280,70,['加速度定义','a = (v′ − v) / Δt'],'匀变速直线运动中加速度不变。'));
 add(S,seg(u,.18,.34),'eq13',mtCard(485,116,280,70,['牛顿第二定律','F = m a'],'这里的 F 是物体所受合外力。'));
 add(S,seg(u,.34,.52),'arr3',mtArrow(294,116,358,116,MT_GRAY,'','把加速度表达式代入牛顿第二定律。',0,0,2.2));
 add(S,seg(u,.48,.66),'sub3',mtCard(340,245,440,72,['代入','F = m(v′ − v) / Δt'],'这是恒力作用下的结果。'));
 add(S,seg(u,.62,.8),'vec3',mtArrow(175,348,300,348,MT_ORANGE,'v','初速度向右。',-8,-12,3.2));
 add(S,seg(u,.68,.84),'vec3p',mtArrow(380,348,545,348,MT_GREEN,'v′','末速度向右且更大。',-8,-12,4));
 add(S,seg(u,.82,1),'note3',mtCard(340,455,520,74,['右边出现 mv′ − mv','这正是末动量与初动量之差','继续整理，就能看到“冲量”'],'注意速度和动量都按选定方向带正负号。'))});
step(13,'把式子整理为 FΔt=mv′−mv=p′−p。物理学中把力与作用时间的乘积叫作力的冲量，用 I 表示：I=FΔt；作用时间记为 t 时也写 I=Ft。单位是牛秒，符号 N·s。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.18),'arrange4',mtCard(340,88,510,58,['F = (p′ − p) / Δt','两边同乘 Δt'],'由牛顿第二定律整理得到。'));
 add(S,seg(u,.18,.36),'result4',mtCard(340,178,500,72,['FΔt = p′ − p','恒力作用下的核心关系'],'左边与力和作用时间有关，右边是动量变化量。'));
 add(S,seg(u,.38,.56),'define4',mtCard(205,306,290,108,['力的冲量','I = FΔt','作用时间记为 t 时：I = Ft','单位：N·s'],'冲量是矢量；恒力的冲量方向与力的方向相同。'));
 add(S,seg(u,.52,.7),'timecum4',mtCard(492,306,270,88,['时间的累积效应','同样的 F','作用越久，冲量的大小越大'],'冲量不只取决于力的大小，还取决于作用时间。'));
 add(S,seg(u,.68,.86),'axis4',mtArrow(165,420,515,420,MT_GRAY,'x','水平问题仍取向右为正。',5,12,2.3));
 add(S,seg(u,.74,.9),'forcearrow4',mtArrow(250,398,405,398,MT_RED,'F','向右的恒力。',-8,-13,4));
 add(S,seg(u,.86,1),'note4',mtText(340,500,'恒力的冲量方向与该力方向相同；变力总冲量方向等于 Δp 方向','th','负号仍只表示方向与正方向相反，不要理解成“比零小”。'))});
chapter('2 · 动量定理与 F-t 面积');
step(13,'有了冲量概念，FΔt=p′−p 就可以写成 I=p′−p=Δp。物体在一个过程中所受力的冲量，等于它在这个过程始末的动量变化量，这就是动量定理。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.2),'theorem5',mtCard(340,105,500,84,['动量定理','I = p′ − p = Δp','也可写 FΔt = Δp'],'教材给出的核心结论。'));
 add(S,seg(u,.2,.38),'impulse5',mtArrow(155,285,295,285,MT_RED,'I','总冲量方向等于 Δp 方向；恒力时也与该恒力方向相同。',-6,20,4.8));
 add(S,seg(u,.34,.52),'equal5',mtText(340,285,'=','th','冲量等于动量变化量。'));
 add(S,seg(u,.44,.64),'dp5',mtArrow(390,285,530,285,MT_GREEN,'Δp','动量变化量方向与冲量方向相同。',-18,20,4.8));
 add(S,seg(u,.62,.82),'dpre5',mtText(340,344,'Δp = p′ − p','tm','末动量减初动量。'));
 add(S,seg(u,.78,1),'net5',mtCard(340,455,560,78,['“力的冲量”指合力的冲量','或各个力冲量的矢量和','变力时 FΔt 中的 F 是平均力'],'这是应用动量定理时最容易漏掉的条件。'))});
step(13,'碰撞中的力往往不是恒力，而是先增大、再减小。把整个过程分成许多极短的小段，每一小段内力变化很小，可近似用动量定理；把所有小段加起来，整个过程仍成立。',(S,u)=>{
 mtWipe(S,u);
 const reveal=Math.floor(4+18*E(seg(u,.2,.66)));
 add(S,seg(u,.04,.16),'graph6',mtGraph(95,70,500,310,.3,45,trapPts,MT_RED,'变力 F：先增大，再减小','',{ticks:[.1,.2,.3],strips:reveal}));
 add(S,seg(u,.66,.84),'sum6',mtCard(340,440,520,64,['每一小段：FᵢΔtᵢ = Δpᵢ','全部相加：ΣFᵢΔtᵢ = ΣΔpᵢ = Δp'],'这是动量定理能用于变力过程的理由。'));
 add(S,seg(u,.84,1),'avg6',mtText(340,502,'处理变力问题时，F 指作用时间内的平均力','th','教材原文的关键提醒。'))});
step(13,'从图像看，变力冲量就是 F-t 图线与时间轴围成的面积。以图中梯形面积为例：两个三角形加中间矩形，总面积 8.0 N·s，所以这个过程的动量变化量大小也是 8.0 kg·m/s；力在时间轴下方时面积取负。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.16),'graph7',mtGraph(95,66,500,318,.3,45,trapPts,MT_RED,'F-t 图像面积 = 冲量','',{ticks:[.1,.2,.3],tags:[[.1,40,'40 N',{dx:-24,dy:-15,c:'ts'}]]}));
 add(S,seg(u,.22,.38),'area7a',mtCard(160,445,210,58,['左三角形','2.0 N·s'],'½×0.10 s×40 N。'));
 add(S,seg(u,.34,.5),'area7b',mtCard(350,445,150,58,['矩形','4.0 N·s'],'0.10 s×40 N。'));
 add(S,seg(u,.46,.62),'area7c',mtCard(540,445,210,58,['右三角形','2.0 N·s'],'½×0.10 s×40 N。'));
 add(S,seg(u,.66,.9),'total7',mtCard(340,506,540,50,['I = 8.0 N·s = Δp','1 N·s = 1 kg·m/s','面积数值与冲量数值一一对应'],'单位换算：1 N·s = 1 kg·m/s；力在时间轴下方时面积取负。'))});
step(13,'同一个冲量也可以看成某个平均恒力在同样时间内的冲量。图中矩形高为 26.7 N、宽为 0.30 s，面积仍是 8.0 N·s；所以 F 平均=Δp/Δt。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.16),'graph8',mtGraph(95,66,500,318,.3,45,trapPts,MT_RED,'变力面积 与 平均力矩形','',{ticks:[.1,.2,.3],avg:26.6667,avgColor:MT_GREEN,avgLabel:'F平均 = 26.7 N'}));
 add(S,seg(u,.24,.42),'avgcard8',mtCard(340,438,520,66,['平均力不是“随便取平均”','而是让矩形面积等于曲线下面积','F平均 Δt = I = Δp'],'这正是用动量定理求平均作用力的依据。'));
 add(S,seg(u,.72,1),'key8',mtText(340,505,'Δp 一定时：Δt 越短，F平均 越大；Δt 越长，F平均 越小','th','缓冲与反向利用都靠这条关系。'))});
chapter('3 · 应用与计算');
step(13,'应用一：缓冲。玻璃杯或鸡蛋落到硬面、软垫时，若碰前速度和末态相同，Δp 就相同；软垫延长作用时间，平均作用力更小。跳远沙坑、安全带和易碎品包装都利用这个道理。',(S,u)=>{
 mtWipe(S,u);
 const dp=.15,pH=eggGraphPts(.02,dp),pS=eggGraphPts(.18,dp);
 add(S,seg(u,.04,.18),'egg9h',mtEgg(185,135,19,'',0,'同一鸡蛋、同一碰前速率。'));
 add(S,seg(u,.04,.18),'egg9s',mtEgg(495,135,19,'',.25,'同一鸡蛋、同一碰前速率。'));
 add(S,seg(u,.08,.2),'surf9a',mtText(141,181,'硬面','ts','左侧硬面。'));
 add(S,seg(u,.08,.2),'surf9b',mtText(539,181,'软垫','ts','右侧软垫。'));
 add(S,seg(u,.1,.24),'down9a',mtArrow(185,166,185,222,MT_ORANGE,'v','向下运动。',8,4,3));
 add(S,seg(u,.1,.24),'down9b',mtArrow(495,166,495,222,MT_ORANGE,'v','向下运动。',8,4,3));
 add(S,seg(u,.18,.32),'floor9',mtLine([[[125,238],[245,238]]],MT_GRAY,7,'硬面，作用时间短。'));
 add(S,seg(u,.18,.32),'pad9',{type:'mtBlock',x:495,y:230,w:108,h:22,fill:'#f59e0b',label:'',tip:'软垫被压缩，作用时间长。'});
 add(S,seg(u,.28,.42),'same9',mtCard(340,286,500,50,['两种情况下 Δp 相同','只是完成同样动量变化的时间不同'],'碰前速度相同，末态都近似停下。'));
 add(S,seg(u,.44,.66),'graph9h',mtGraph(66,330,255,132,.22,13,pH,MT_RED,'硬面合外力：时间短','窄而高，平均力大',{tags:[[.02,11.8,'峰值高',{dx:26,dy:-9,c:'tiny'}]]}));
 add(S,seg(u,.52,.74),'graph9s',mtGraph(365,330,255,132,.22,13,pS,MT_GREEN,'软垫合外力：时间长','宽而低，平均力小',{tags:[[.18,1.31,'峰值低',{dx:-18,dy:-10,c:'tiny'}]]}));
 add(S,seg(u,.76,1),'apps9',mtText(340,510,'沙坑 · 安全带 · 柔软包装 · 轮胎护舷：都在延长 Δt','th','图中曲线表示鸡蛋所受合外力，面积相同，代表相同的动量变化量。'))});
step(13,'应用二：反向利用。钉钉子和冲压加工希望短时间内产生很大的力：让锤头或冲头的动量在很短时间里发生明显变化，平均作用力就很大。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.05,.18),'hammer10',{type:'mtHammerHit',x:260,y:238,tip:'锤头钉钉子示意。'});
 if(u>.18&&u<.46)add(S,seg(u,.2,.32),'vh10',mtArrow(156,158,238,198,MT_ORANGE,'v','锤头向下向右运动。',-8,-16,3.5));
 add(S,seg(u,.42,.6),'fh10',mtArrow(272,218,272,282,MT_RED,'F','钉子受到很大的向下作用力；箭头沿力的方向。',10,0,5));
 add(S,seg(u,.24,.4),'press10',mtLine([[[448,118],[448,188],[526,188],[526,118]],[[432,118],[542,118]],[[432,188],[542,188]]],MT_GRAY,5,'冲压机简化示意。'));
 add(S,seg(u,.38,.56),'presshead10',{type:'mtBlock',x:487,y:234,w:90,h:36,fill:MT_PURPLE,label:'冲头',tip:'冲头在很短时间内改变材料形状。'});
 add(S,seg(u,.52,.68),'fp10',mtArrow(487,252,487,306,MT_RED,'F','冲压力向下。',10,2,5));
 add(S,seg(u,.56,.72),'sheet10',{type:'mtBlock',x:487,y:258,w:134,h:12,fill:'#d97706',label:'',tip:'被冲压的材料。'});
 const pts=halfSine(.01,.2,28);
 add(S,seg(u,.66,.84),'graph10',mtGraph(95,358,490,116,.04,55,pts,MT_RED,'冲击力的典型特征',''));
 add(S,seg(u,.84,1),'use10',mtText(340,510,'不是“减小冲击”永远好——有时恰恰要缩短 Δt、增大 F','th','钉钉子、冲压、破碎都利用这一点。'))});
step(13,'教材例题：0.18 kg 垒球以 25 m/s 飞向球棒，被击后反向以 45 m/s 飞回，作用时间 0.002 s。沿飞向球棒方向取正，p=+4.5 kg·m/s，p′=−8.1 kg·m/s。',(S,u)=>{
 mtWipe(S,u);
 const ballX=u<.46?150+365*E(seg(u,.1,.46)):515-315*E(seg(u,.52,.88));
 add(S,seg(u,.04,.16),'axis11a',mtArrow(90,115,590,115,MT_GRAY,'正方向','沿垒球飞向球棒的方向取正。',8,14,2.3));
 add(S,seg(u,.08,.2),'bat11',mtLine([[[480,180],[555,255]],[[488,172],[480,180]],[[555,255],[564,263]]],MT_AMBER,9,'球棒示意。'));
 add(S,seg(u,.12,.24),'ball11',{type:'mtEgg',x:ballX,y:236,r:17,fill:'#f8fafc',tip:'垒球，质量 0.18 kg。'});
 add(S,seg(u,.14,.26),'mass11',mtText(ballX,274,'m = 0.18 kg','ts','教材例题数值。'));
 if(u>.16&&u<.45)add(S,seg(u,.18,.3),'vin11',mtArrow(ballX-10,204,ballX+50,204,MT_ORANGE,'v = +25 m/s','撞向球棒前速度沿正方向。',-32,-14));
 if(u>.54)add(S,seg(u,.56,.7),'vout11',mtArrow(ballX+20,204,ballX-88,204,MT_ORANGE,'v′ = −45 m/s','击回后方向相反，所以取负。',10,-14));
 add(S,seg(u,.34,.5),'pin11',mtCard(190,355,265,76,['初动量','p = mv','= +4.5 kg·m/s'],'0.18×25=4.5。'));
 add(S,seg(u,.56,.74),'pout11',mtCard(490,355,265,76,['末动量','p′ = mv′','= −8.1 kg·m/s'],'0.18×(−45)=−8.1。'));
 add(S,seg(u,.78,1),'reverse11',mtText(340,480,'速度“反向”意味着末动量必须带负号','th','正负号是方向的代数表达。'))});
step(13,'继续代入：Δp=p′−p=−8.1−4.5=−12.6 kg·m/s，F平均=Δp/Δt=−12.6/0.002=−6300 N。负号表示球棒对垒球的平均作用力与所选正方向相反，大小为 6300 N。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.18),'axis12',mtArrow(105,105,575,105,MT_GRAY,'正方向','沿用沿垒球飞向球棒方向为正。',7,13,2.2));
 add(S,seg(u,.12,.28),'p12',mtArrow(265,185,315,185,MT_BLUE,'p=+4.5','初动量向右。',-22,-13,4));
 add(S,seg(u,.28,.44),'pp12',mtArrow(450,245,361,245,MT_PURPLE,'p′=−8.1','末动量方向与正方向相反。',-12,-13,4.6));
 add(S,seg(u,.44,.62),'dp12',mtArrow(500,310,361,310,MT_RED,'Δp=−12.6 kg·m/s','动量变化量方向向左。',-58,18,5));
 add(S,seg(u,.58,.74),'calc12',mtCard(340,390,540,72,['F平均 = Δp / Δt','= (−12.6) / 0.002 N','= −6300 N'],'负号表示力的方向与所选正方向相反。'));
 add(S,seg(u,.74,.92),'force12',mtArrow(470,465,335,465,MT_RED,'F平均，大小 6300 N','球棒对垒球的平均作用力方向向左。',-52,18,5));
 add(S,seg(u,.9,1),'sum12',mtText(340,515,'动量定理把“冲击有多猛”变成可计算的问题','th','下一步到实验台亲手改变 Δt。'))});
step(13,'总结：冲量 I=FΔt 表示力对时间的累积；动量定理 I=Δp 把冲量与动量变化量联系起来；变力的冲量看 F-t 图像面积。固定 Δp 时，延长时间能减小平均力，缩短时间能增大平均力。',(S,u)=>{
 mtWipe(S,u);
 add(S,seg(u,.04,.18),'suma13',mtCard(180,110,270,72,['冲量','I = FΔt','单位 N·s'],'恒力冲量；变力用图像面积或平均力。'));
 add(S,seg(u,.14,.3),'arr13a',mtArrow(318,110,365,110,MT_GRAY,'','冲量等于动量变化量。',0,0,2.2));
 add(S,seg(u,.22,.38),'sumb13',mtCard(500,110,270,72,['动量定理','I = Δp = p′ − p','F平均 = Δp / Δt'],'式中 F 指合外力；变力取平均力。'));
 add(S,seg(u,.38,.54),'graph13',mtGraph(70,196,245,145,.3,45,trapPts,MT_RED,'','面积 = I = Δp',{ticks:[.1,.2,.3]}));
 add(S,seg(u,.5,.66),'soft13',mtCard(500,250,255,88,['缓冲','同样 Δp','Δt 长 → F 小','软垫、安全带、包装'],'保护人和物。'));
 add(S,seg(u,.62,.78),'hard13',mtCard(500,376,255,88,['反向利用','同样 Δp','Δt 短 → F 大','钉钉子、冲压'],'让冲击力做功、改变形状。'));
 add(S,seg(u,.76,1),'lab13',mtCard(185,430,260,78,['到实验台','固定 m 和 v₀，只调作用时间','看面积不变、平均力改变'],'鸡蛋硬面/软垫对比实验。'))});

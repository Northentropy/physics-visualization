/* 重力势能 · 分步导览。状态随时间逐帧重建，位置都写成进度 u 的函数。 */
registerType('gpLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('gpSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,it.lc||'ts'):''}</g>`,{centered:true});
registerType('gpArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.2}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`});
registerType('gpCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('gpRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??4}" fill="${it.fill}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??1}"/>${it.label?T(it.x+it.w/2,it.y+it.h+16,it.label,'ts'):''}</g>`);
registerType('gpSpring',(it,T,o,tp)=>{
 const pts=[],n=12,x0=it.x,x1=it.x+it.len,y=it.y,amp=it.amp||13;
 pts.push([x0,y]);for(let i=0;i<n;i++){const x=x0+18+(it.len-36)*(i+.5)/n;pts.push([x,y+(i%2?amp:-amp)])}pts.push([x1,y]);
 return `<g${o}${tp}><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||'#0284c7'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><line x1="${x0-16}" y1="${y}" x2="${x0}" y2="${y}" stroke="var(--border-strong)" stroke-width="4" stroke-linecap="round"/><line x1="${x1}" y1="${y}" x2="${x1+16}" y2="${y}" stroke="var(--border-strong)" stroke-width="4" stroke-linecap="round"/>${it.label?T((x0+x1)/2,y+38,it.label,'ts'):''}</g>`});

const GP_RED='#dc2626',GP_GREEN='#059669',GP_BLUE='#0284c7',GP_ORANGE='#ea580c',GP_PURPLE='#7c3aed',GP_GRAY='#64748b',GP_AMBER='#d97706',GP_CYAN='#0891b2';
const gpWipe=(S,u,a=0,b=.18)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const gpLine=(lines,color,width=2.5,tip='',dash=false)=>({type:'gpLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const gpText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const gpCard=(x,y,w,h,rows,tip='')=>({type:'gpCard',x,y,w,h,rows,tip});
const gpGround=(y=430,tip='地面。')=>gpLine([[[55,y],[625,y]]],GP_GRAY,3.2,tip);
const gpArrow=(x1,y1,x2,y2,color,label,tip,lx=14,ly=0,width=3.2,dash=false)=>({type:'gpArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const gpBall=(x,y,r,fill,label,tip,lx,ly)=>({type:'gpSolid',x,y,r,fill,label,tip,lx,ly});
const gpPathPoint=(pts,f)=>{const lens=[];let total=0;for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);lens.push(l);total+=l}let d=clamp(f)*total;for(let i=0;i<lens.length;i++){if(d<=lens[i]){const k=lens[i]?d/lens[i]:0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}d-=lens[i]}return pts[pts.length-1]};

chapter('1 · 重力做功');
step(12,'物体被举高时，重力势能增大；物体下落时，重力势能减小。初中只知道“质量越大、位置越高，重力势能越大”，这一节要追问：它到底怎样定量计算？',(S,u)=>{
 gpWipe(S,u);
 const f=seg(u,.16,.76),y=135+170*f;
 add(S,seg(u,0,.16),'ground1',gpGround(430));
 add(S,seg(u,.03,.16),'panel11',gpLine([[[70,82],[330,82],[330,420],[70,420],[70,82]],[[350,82],[630,82],[630,420],[350,420],[350,82]]],GP_GRAY,1.8,'左右两幅图分别比较高度和质量的影响。'));
 add(S,seg(u,.08,.24),'highghost1',{type:'gpSolid',x:200,y:135,r:19,fill:'#93c5fd',op:.42,label:'高处',lx:245,ly:135,tip:'同一个物体在高处。'});
 add(S,seg(u,.12,.28),'small1',gpBall(200,y,19,GP_BLUE,'','同一物体下落时，高度降低，重力势能减小。'));
 add(S,seg(u,.22,.42),'gd1',gpArrow(200,y+21,200,y+56,GP_RED,'mg','重力方向竖直向下。',10,-22));
 add(S,seg(u,.34,.52),'heightlab1',gpText(200,392,'同一物体：位置越高，重力势能越大','tm','左边只比较高度，不把质量差异混进去。'));
 add(S,seg(u,.16,.32),'lightball1',gpBall(438,270,18,GP_BLUE,'m','质量较小。',438,306));
 add(S,seg(u,.16,.32),'heavyball1',gpBall(548,270,31,GP_ORANGE,'2m','质量较大。',548,320));
 add(S,seg(u,.36,.52),'sameline1',gpLine([[[390,270],[600,270]]],GP_GRAY,1.8,'两个球中心在同一高度。',true));
 add(S,seg(u,.5,.68),'masslab1',gpText(490,392,'同一高度：质量越大，重力势能越大','tm','右边只比较质量，高度保持相同。'));
 add(S,seg(u,.68,1),'q1',gpCard(340,480,520,62,['质量 m 和高度 h 怎样进入表达式？','从“重力做功”入手找答案'],'定量化要从重力做功开始。'))});

step(13,'先看最简单的竖直下落：质量为 m 的物体从高度 h₁ 下落到高度 h₂，重力方向与位移方向一致，重力做功 WG=mgΔh=mgh₁−mgh₂。',(S,u)=>{
 gpWipe(S,u);
 const f=seg(u,.2,.82),gy=430,yA=125,yB=335,y=yA+(yB-yA)*f;
 add(S,seg(u,0,.15),'ground2',gpGround(gy));
 add(S,seg(u,.08,.26),'height2',gpLine([[[210,gy],[210,yA]],[[210,yA],[300,yA]],[[210,yB],[300,yB]]],GP_GRAY,2,'竖直虚线表示从地面量起的高度。',true));
 add(S,seg(u,.18,.36),'h12',gpText(190,155,'h₁','tm','初位置到地面的高度。'));
 add(S,seg(u,.18,.36),'h22',gpText(190,345,'h₂','tm','末位置到地面的高度。'));
 add(S,seg(u,.12,.3),'start2',gpBall(300,yA,20,GP_BLUE,'A','初位置 A。',300,98));
 add(S,seg(u,.15,.34),'ball2',gpBall(300,y,20,GP_BLUE,'m','下落中的物体。',332,y));
 add(S,seg(u,.3,.52),'force2',gpArrow(300,y,300,y+82,GP_RED,'mg','重力始终竖直向下。',10,2));
 add(S,seg(u,.38,.58),'disp2',gpArrow(352,yA,352,yB,GP_GREEN,'Δh','下落的高度差。',10,0));
 add(S,seg(u,.56,.78),'eq21',gpCard(495,145,245,78,['WG = mgΔh','= mgh₁ − mgh₂'],'竖直下落时，重力方向与位移方向一致。'));
 add(S,seg(u,.76,1),'note2',gpCard(495,286,245,80,['只看高度差','不是看“走了多少路程”'],'这里路程恰好等于高度差，后面会看到更一般的情形。'))});

step(14,'再看沿斜面运动：物体先沿斜面下降，再水平运动。斜面上只有沿斜面的分力 mgcosθ 做功，结果仍是 mgΔh；水平段重力与位移垂直，不做功。',(S,u)=>{
 gpWipe(S,u);
 const A=[120,135],C=[420,385],B=[565,385],path=[A,C,B],f=seg(u,.18,.78),[x,y]=gpPathPoint(path,f);
 add(S,seg(u,0,.15),'ground3',gpGround(430));
 add(S,seg(u,.05,.2),'path3',gpLine([[A,C,B]],GP_BLUE,4,'运动路径：先沿斜面，再水平。'));
 add(S,seg(u,.12,.3),'height3',gpLine([[[95,A[1]],[A[0],A[1]]],[[95,C[1]],[C[0],C[1]]],[[95,135],[95,385]]],GP_GRAY,2,'虚线标出初末高度。',true));
 add(S,seg(u,.15,.32),'labels3',gpText(A[0],A[1]-28,'A（高 h₁）','tm','初位置。'));
 add(S,seg(u,.15,.32),'labelc3',gpText(500,414,'B（高 h₂）','tm','末位置。'));
 add(S,seg(u,.16,.34),'ball3',gpBall(x,y,19,GP_BLUE,'m','沿斜面和水平段运动的小球。',x+28,y));
 add(S,seg(u,.3,.5),'force3',gpArrow(x,y,x,y+74,GP_RED,'mg','重力始终竖直向下。',8,2));
 const theta=Math.atan2(C[1]-A[1],C[0]-A[0]);
 const arcPts=[];for(let i=0;i<=10;i++){const a=theta+(Math.PI/2-theta)*i/10;arcPts.push([A[0]+46*Math.cos(a),A[1]+46*Math.sin(a)])}
 const midA=(theta+Math.PI/2)/2,labX=A[0]+68*Math.cos(midA),labY=A[1]+68*Math.sin(midA);
 add(S,seg(u,.34,.52),'theta3',gpLine([[[A[0],A[1]],[A[0],A[1]+82]],arcPts],GP_PURPLE,2.2,'θ 是竖直向下的重力方向与斜面方向之间的夹角，不是斜面倾角。',true));
 add(S,seg(u,.38,.56),'thetalab3',gpText(labX+8,labY,'θ','tm','θ 是重力方向与斜面方向之间的夹角。'));
 if(x<=C[0]+5)add(S,seg(u,.42,.62),'comp3',gpArrow(x,y,x+64*Math.cos(theta),y+64*Math.sin(theta),GP_ORANGE,'mgcosθ','重力沿斜面方向的分力。',4,14,3,true));
 add(S,seg(u,.52,.72),'eq31',gpCard(518,123,235,96,['斜面段：WG=(mgcosθ)l','lcosθ=Δh','θ 是重力与斜面方向的夹角'],'沿斜面方向的分力乘斜面长度。'));
 add(S,seg(u,.7,.9),'eq32',gpCard(518,226,235,76,['水平段：重力不做功','总功仍是 mgΔh'],'水平位移与重力垂直。'));
 add(S,seg(u,.88,1),'key3',gpText(340,495,'斜面是否光滑，不影响“重力本身做了多少功”','th','光滑与否会影响支持力以外的其他力和运动过程，但不改变重力的大小、方向与高度差。'))});

step(13,'如果路径是弯曲的，就把它分成许多很短的小段。每一小段近似为斜直线，重力做功是 mgΔhᵢ；加起来仍等于 mgΔh=mgh₁−mgh₂。',(S,u)=>{
 gpWipe(S,u);
 const pts=[];for(let i=0;i<=28;i++){const q=i/28,x=105+450*q,y=125+255*q+55*Math.sin(q*Math.PI);pts.push([x,y])}
 const f=seg(u,.2,.82),[x,y]=gpPathPoint(pts,f);
 add(S,seg(u,0,.15),'ground4',gpGround(430));
 add(S,seg(u,.04,.18),'curve4',gpLine([pts],GP_BLUE,4,'曲线路径示意。'));
 for(let i=0;i<5;i++){const q=.15+i*.16,[px,py]=gpPathPoint(pts,q);add(S,seg(u,.12+i*.04,.24+i*.04),'segdot4'+i,gpBall(px,py,4,GP_ORANGE,'','分割曲线路径的小段端点。',px,py+18))}
 add(S,seg(u,.16,.34),'ball4',gpBall(x,y,18,GP_BLUE,'m','沿曲面运动的小球。',x+28,y));
 add(S,seg(u,.28,.48),'force4',gpArrow(x,y,x,y+70,GP_RED,'mg','重力仍竖直向下。',8,0));
 add(S,seg(u,.34,.56),'hbrace4',gpLine([[[90,125],[120,125]],[[90,380],[120,380]],[[90,125],[90,380]]],GP_GRAY,2,'竖直虚线标出总高度差 Δh。',true));
 add(S,seg(u,.48,.68),'sum41',gpCard(510,123,238,86,['WG=mgΔh₁+mgΔh₂+…','=mg(Δh₁+Δh₂+…)'],'把各小段的重力功做代数和。'));
 add(S,seg(u,.66,.88),'sum42',gpCard(510,236,238,76,['WG=mgΔh','=mgh₁−mgh₂'],'所有小高度差相加就是总高度差。'));
 add(S,seg(u,.86,1),'idea4',gpText(340,495,'路径可以任意弯曲，结论仍只取决于初末高度差','th','这是“重力做功与路径无关”的关键原因。'))});

step(12,'比较这些路径可以得到核心结论：重力对物体做的功，只跟起点和终点的位置有关，跟运动路径无关。只要初末位置不变，走哪条路径，重力做功都相同。',(S,u)=>{
 gpWipe(S,u);
 const A=[135,125],B=[550,385];
 const straight=[A,[550,385]],bend=[A,[230,385],B],curve=[];for(let i=0;i<=24;i++){const q=i/24;curve.push([135+415*q,125+260*q+70*Math.sin(q*Math.PI)*q])}
 add(S,seg(u,0,.16),'ground5',gpGround(430));
 add(S,seg(u,.05,.2),'p51',gpLine([straight],GP_GREEN,4,'斜直路径：从 A 直接到 B。'));
 add(S,seg(u,.12,.28),'p52',gpLine([bend],GP_ORANGE,3.2,'折线路径：先斜向下降，再水平到 B。'));
 add(S,seg(u,.2,.36),'p53',gpLine([curve],GP_BLUE,3.2,'曲线路径。'));
 add(S,seg(u,.15,.3),'a5',gpBall(A[0],A[1],18,GP_BLUE,'A','共同起点。',A[0],A[1]-28));
 add(S,seg(u,.15,.3),'b5',gpBall(B[0],B[1],18,GP_ORANGE,'B','共同终点。',B[0],B[1]+30));
 add(S,seg(u,.42,.62),'same5',gpCard(340,92,430,68,['同一物体 · 同一起点 · 同一终点','重力做功相同'],'前提是只问重力做的功，不问摩擦力或其他力。'));
 add(S,seg(u,.62,.85),'con5',gpCard(340,486,500,76,['重力做功与路径无关','WG = mgh₁ − mgh₂'],'重力具有保守力的特征。'))});

chapter('2 · 重力势能');
step(13,'mgh 一方面与重力做功密切相关，另一方面随质量增大、随高度增加而增大。于是把 mgh 叫作物体的重力势能，记作 Ep：Ep=mgh。它是标量，单位是焦耳。',(S,u)=>{
 gpWipe(S,u);
 const base=405,h=210*seg(u,.2,.68),x=205,y=base-h;
 add(S,seg(u,0,.16),'ground6',gpGround(base,'参考平面：这里先选地面。'));
 add(S,seg(u,.08,.24),'mass6',gpBall(x,y,31,GP_BLUE,'m','质量为 m 的物体。',x+44,y));
 add(S,seg(u,.24,.44),'harr6',gpArrow(x+72,base,x+72,y,GP_GREEN,'h','从参考平面到物体的高度。',10,2));
 add(S,seg(u,.36,.58),'mg6',gpArrow(x,y,x,y+76,GP_RED,'mg','物体受到的重力。',8,0));
 add(S,seg(u,.42,.64),'eq61',gpCard(505,142,245,82,['Ep = mgh','重力势能'],'m 是质量，g 是重力加速度，h 是相对参考平面的高度。'));
 add(S,seg(u,.62,.82),'unit6',gpCard(505,249,245,80,['标量 · 单位焦耳 J','1 J = 1 N·m'],'重力势能没有方向，正负是相对参考平面的代数符号。'));
 add(S,seg(u,.82,1),'sys6',gpText(340,492,'严格说，重力势能属于“地球＋物体”系统','tm','平常说“物体的重力势能”是简便说法。'))});

step(14,'有了 Ep，就能把重力做功写成 WG=Ep₁−Ep₂。物体下降时，末势能较小，重力做正功，重力势能减少；减少多少，重力就做多少正功。',(S,u)=>{
 gpWipe(S,u);
 const f=seg(u,.16,.68),gy=430,yA=125,yB=330,y=yA+(yB-yA)*f;
 add(S,seg(u,0,.15),'ground7',gpGround(gy));
 add(S,seg(u,.05,.2),'ball7',gpBall(180,y,22,GP_BLUE,'m','物体由高处运动到低处。',210,y));
 add(S,seg(u,.18,.38),'disp7',gpArrow(240,yA,240,yB,GP_GREEN,'位移','位移向下。',10,2));
 add(S,seg(u,.3,.5),'force7',gpArrow(180,y,180,y+82,GP_RED,'mg','重力也向下，二者方向一致。',8,2));
 const h1=170,h2=68,curH=h1+(h2-h1)*seg(u,.42,.9);
 add(S,seg(u,.34,.54),'axis7',gpLine([[[420,390],[420,140]],[[420,390],[620,390]]],GP_GRAY,2,'重力势能示意坐标。'));
 add(S,seg(u,.42,.68),'bar7',{type:'gpRect',x:472,y:390-curH,w:52,h:curH,rx:5,fill:GP_GREEN,tip:'绿色柱的高度表示当前重力势能。'});
 add(S,seg(u,.52,.72),'ep17',gpText(430,132,'Ep₁','tm','初位置的重力势能较大。'));
 add(S,seg(u,.66,.84),'ep27',gpText(430,324,'Ep₂','tm','末位置的重力势能较小。'));
 add(S,seg(u,.58,.82),'eq71',gpCard(514,91,230,76,['WG = Ep₁ − Ep₂ > 0','重力做正功'],'下降时初势能大于末势能。'));
 add(S,seg(u,.82,1),'down7',gpText(340,494,'重力做多少正功，重力势能就减少多少','th','功不是“变成势能”，功是势能变化多少的量度。'))});

step(13,'物体上升时正相反：位移向上，重力向下，重力做负功；Ep₂ 大于 Ep₁，所以 WG=Ep₁−Ep₂<0，重力势能增加。',(S,u)=>{
 gpWipe(S,u);
 const f=seg(u,.18,.74),gy=430,yA=335,yB=135,y=yA+(yB-yA)*f;
 add(S,seg(u,0,.15),'ground8',gpGround(gy));
 add(S,seg(u,.06,.2),'ball8',gpBall(180,y,22,GP_BLUE,'m','物体由低处运动到高处。',210,y));
 add(S,seg(u,.2,.4),'disp8',gpArrow(240,yA,240,yB,GP_GREEN,'位移','位移向上。',10,-2));
 add(S,seg(u,.3,.5),'force8',gpArrow(180,y,180,y+82,GP_RED,'mg','重力仍向下，与位移方向相反。',8,2));
 const h1=70,h2=172,curH=h1+(h2-h1)*seg(u,.44,.9);
 add(S,seg(u,.34,.54),'axis8',gpLine([[[420,390],[420,140]],[[420,390],[620,390]]],GP_GRAY,2,'重力势能示意坐标。'));
 add(S,seg(u,.42,.68),'bar8',{type:'gpRect',x:472,y:390-curH,w:52,h:curH,rx:5,fill:GP_GREEN,tip:'绿色柱的高度表示当前重力势能。'});
 add(S,seg(u,.58,.82),'eq81',gpCard(514,91,230,80,['WG = Ep₁ − Ep₂ < 0','重力做负功'],'上升时末势能大于初势能。'));
 add(S,seg(u,.78,1),'up8',gpText(340,494,'重力做负功，重力势能增加','th','“重力做负功”也可表述为“物体克服重力做功”。'))});

chapter('3 · 参考平面与正负');
step(14,'重力势能必须先选定参考平面。比如 1 kg 物体在桌面上方 2 m，桌面高出地面 1 m，取 g=10 N/kg：以桌面为零点 Ep=20 J；以地面为零点 Ep=30 J。数值变了，物理没变。',(S,u)=>{
 gpWipe(S,u);
 const gy=440,ty=390,oy=290,x=220;
 add(S,seg(u,0,.15),'ground9',gpGround(gy,'地面。'));
 add(S,seg(u,.08,.22),'table9',{type:'gpRect',x:125,y:ty-12,w:190,h:12,rx:3,fill:'#94a3b8',stroke:'var(--border-strong)',tip:'桌面。'});
 add(S,seg(u,.14,.3),'obj9',gpBall(x,oy,24,GP_BLUE,'1 kg','质量为 1 kg 的物体。',x+42,oy));
 add(S,seg(u,.28,.48),'h19',gpArrow(335,ty,335,oy,GP_GREEN,'2 m','物体相对桌面的高度。',8,0));
 add(S,seg(u,.38,.58),'h29',gpArrow(365,gy,365,oy,GP_PURPLE,'3 m','物体相对地面的高度。',8,0));
 add(S,seg(u,.48,.68),'tabref9',gpLine([[[105,ty],[500,ty]]],GP_ORANGE,2.6,'以桌面为参考平面时，这条线的高度为 0。',true));
 add(S,seg(u,.58,.78),'refcards9',gpCard(535,150,225,82,['以桌面为 0：Ep=20 J','以地面为 0：Ep=30 J'],'1×10×2=20 J；1×10×3=30 J。'));
 add(S,seg(u,.76,1),'key9',gpText(340,495,'参考平面可任选，重力势能的数值随之改变','th','通常选地面，但不是为了“绝对正确”，而是为了研究方便。'))});

step(13,'参考平面上方的高度为正，重力势能也为正；下方的高度为负，重力势能也为负。负势能不是“没有能量”，而是表示它比参考平面处的势能还小。',(S,u)=>{
 gpWipe(S,u);
 const ref=255,x1=180,x2=180;
 add(S,seg(u,0,.16),'floor10',{type:'gpRect',x:92,y:ref-12,w:210,h:12,rx:3,fill:'#94a3b8',stroke:'var(--border-strong)',tip:'以二楼地面为参考平面。'});
 add(S,seg(u,.08,.22),'reflab10',gpText(160,ref-34,'二楼地面：Ep = 0','tm','选定的参考平面。'));
 add(S,seg(u,.18,.36),'a10',gpBall(180,145,22,GP_GREEN,'A','参考平面上方的物体。',212,145));
 add(S,seg(u,.3,.5),'b10',gpBall(180,388,22,GP_ORANGE,'B','参考平面下方的物体。',212,388));
 add(S,seg(u,.34,.54),'uph10',gpArrow(245,ref,245,145,GP_GREEN,'h > 0','从参考平面向上量，高度为正。',8,0));
 add(S,seg(u,.46,.66),'downh10',gpArrow(245,ref,245,388,GP_RED,'h < 0','从参考平面向下量，高度为负。',8,0));
 add(S,seg(u,.5,.72),'c101',gpCard(520,151,230,78,['A：h为正，Ep为正','高于参考平面'],'正号表示相对参考平面“更高”。'));
 add(S,seg(u,.68,.9),'c102',gpCard(520,337,230,88,['B：h为负，Ep为负','低于参考平面','不是没有能量'],'负号表示势能比参考平面处更小。'))});

step(14,'教材练习：0.5 kg 小球从桌面上方 1.2 m 的 A 落到地面 B，桌面高 0.8 m。教材答案用 g=9.8 m/s²：以桌面为零点，EpA=5.88 J、EpB=−3.92 J；以地面为零点，EpA=9.8 J、EpB=0。两种零点的势能变化量都是 −9.8 J，重力做功都是 9.8 J。',(S,u)=>{
 gpWipe(S,u);
 const ty=330,gy=430,ay=210,x=155;
 add(S,seg(u,0,.14),'table11',{type:'gpRect',x:80,y:ty-14,w:150,h:14,rx:3,fill:'#94a3b8',stroke:'var(--border-strong)',tip:'桌面，作为第一种参考平面。'});
 add(S,seg(u,0,.14),'ground11',gpGround(gy,'地面，作为第二种参考平面。'));
 add(S,seg(u,.08,.22),'ball11',gpBall(x,ay,22,GP_BLUE,'A','质量 0.5 kg 的小球初位置。',x+40,ay));
 add(S,seg(u,.14,.3),'b11',gpBall(x,gy-20,18,GP_ORANGE,'B','地面上的末位置。',x+38,gy-20));
 add(S,seg(u,.22,.4),'h111',gpArrow(255,ty,255,ay,GP_GREEN,'h₁=1.2 m','A 高出桌面 1.2 m。',8,0));
 add(S,seg(u,.32,.5),'h211',gpArrow(285,gy,285,ty,GP_PURPLE,'h₂=0.8 m','桌面高出地面 0.8 m。',8,0));
 add(S,seg(u,.36,.58),'desk11',gpCard(510,111,238,96,['以桌面为零点','EpA=+5.88 J','EpB=−3.92 J'],'0.5×9.8×1.2=5.88 J；B 在桌面下方 0.8 m，所以是 −3.92 J。'));
 add(S,seg(u,.56,.76),'floor11',gpCard(510,225,238,86,['以地面为零点','EpA=+9.8 J · EpB=0'],'A 高出地面 2.0 m：0.5×9.8×2=9.8 J。'));
 add(S,seg(u,.74,.94),'same11',gpCard(510,344,238,92,['WG=9.8 J','ΔEp=EpB−EpA=−9.8 J','与零点选择无关'],'势能减少量为 9.8 J，正好等于重力做的正功。'));
 add(S,seg(u,.92,1),'air11',gpText(340,500,'即使有空气阻力，重力做功仍只看高度差；阻力影响的是其他力的功','tm','这也是教材练习追问的关键。'))});

chapter('4 · 弹性势能与回顾');
step(13,'拉长或压缩的弹簧、拉开的弓、弯曲的撑竿，都发生了弹性形变。由于各部分之间存在弹力相互作用，发生弹性形变的物体也具有势能，叫作弹性势能。',(S,u)=>{
 gpWipe(S,u);
 const k=seg(u,.2,.72),len=210-82*k,x=155,y=242;
 add(S,seg(u,0,.16),'wall12',{type:'gpRect',x:92,y:170,w:20,h:145,rx:3,fill:'#94a3b8',stroke:'var(--border-strong)',tip:'固定端。'});
 add(S,seg(u,.08,.22),'spring12',{type:'gpSpring',x:112,y,len,label:'弹簧',tip:'弹簧被压缩时发生弹性形变。'});
 add(S,seg(u,.18,.36),'block12',{type:'gpRect',x:112+len+17,y:206,w:52,h:72,rx:6,fill:'#a7c7e7',stroke:'var(--border-strong)',label:'滑块',tip:'滑块压缩弹簧。'});
 add(S,seg(u,.28,.48),'push12',gpArrow(500,y,418,y,GP_RED,'压缩','外力把弹簧压短。',-60,-4));
 add(S,seg(u,.48,.7),'shape12',gpCard(520,131,235,88,['弹性形变 → 弹性势能','在弹性限度内','形变越大，储能越多'],'教材本节只要求定性认识。'));
 add(S,seg(u,.68,.9),'stiff12',gpCard(520,326,235,82,['同样形变：劲度系数越大','弹性势能越大'],'不同弹簧的“软硬”不同。'));
 add(S,seg(u,.88,1),'noform12',gpText(340,495,'本节不引入弹性势能公式，只建立定性认识','tm','势能也叫位能，与相互作用物体各部分的相对位置有关。'))});

step(14,'回顾本节：重力做功与路径无关，WG=mgΔh=mgh₁−mgh₂；重力势能 Ep=mgh，必须先选参考平面；WG=Ep₁−Ep₂，重力做正功势能减少、做负功势能增加；弹性势能来自弹性形变。下面到实验台亲手验证。',(S,u)=>{
 gpWipe(S,u);
 add(S,seg(u,0,.18),'r131',gpCard(190,132,285,82,['重力做功与路径无关','WG = mgh₁ − mgh₂'],'只看初末位置的高度差。'));
 add(S,seg(u,.15,.32),'r132',gpCard(490,132,285,82,['Ep = mgh','先说参考平面'],'势能是标量，单位是焦耳。'));
 add(S,seg(u,.3,.48),'r133',gpCard(190,255,285,88,['WG = Ep₁ − Ep₂','正功 → 势能减少','负功 → 势能增加'],'重力做功量度重力势能的变化。'));
 add(S,seg(u,.45,.62),'r134',gpCard(490,255,285,88,['正负是相对零点的符号','势能差才不变'],'换参考平面，势能数值变，势能差不变。'));
 add(S,seg(u,.58,.76),'r135',gpCard(340,386,500,78,['弹性势能','来自弹性形变，形变和劲度系数越大，储能越多'],'本节只作定性认识。'));
 add(S,seg(u,.76,1),'go13',gpText(340,493,'到实验台：调质量、高度、零点和路径，亲手验证','th','重点观察：路径改变时，重力做功是否改变。'))});

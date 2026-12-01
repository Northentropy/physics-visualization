/* 电势能和电势 · 分步导览。电场线、矢量箭头、电荷和说明卡使用 engine/primitives-electric.js 的通用元件。 */
registerType('peBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-10,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${Math.max(1,it.len)}" height="${it.h}" rx="5" fill="${it.color}"/>${it.value?T(it.x+Math.max(1,it.len)+9,it.y+it.h/2,it.value,'tm','start'):''}</g>`);

const PE_POS='#dc2626',PE_NEG='#2563eb',PE_FIELD='#0891b2',PE_FORCE='#ea580c',PE_ENERGY='#059669',PE_PURPLE='#7c3aed',PE_GRAY='#64748b',PE_AMBER='#d97706';
const peWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const peText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const peCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const peArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const peCharge=(x,y,r,q,label,tip,lx,ly,halo=true)=>({type:'chargeBall',x,y,r,q,label,tip,lx,ly,halo});
const peLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'fieldLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const peCurve=(x1,y1,cx,cy,x2,y2,n=22)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;pts.push([a*x1+b*cx+c*x2,a*y1+b*cy+c*y2])}return pts};
const peUniform=(ys,x1=110,x2=570,color=PE_FIELD,op=.75)=>peLines(ys.map(y=>[[x1,y],[x2,y]]),color,2,'匀强电场的电场线。这里方向水平向右。',false,true,.58);
const peBar=(x,y,len,color,label,value,tip)=>({type:'peBar',x,y,len,h:18,color,label,value,tip});

chapter('1 · 静电力做功与路径无关');
step(13,'一个正电荷在电场中只受到静电力作用，由 A 点运动到 B 点时，静电力做了正功 WAB。由动能定理，它的动能增加；从能量转化看，必定有另一种能量减少了。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.22),'f1',peUniform([145,215,285,355]));
 const p=seg(u,.2,.72),ax=175,ay=290,bx=490,by=185;
 const cx=ax+(bx-ax)*p,cy=ay+(by-ay)*p-36*Math.sin(p*Math.PI);
 const path=peCurve(ax,ay,325,245,bx,by,24);
 add(S,seg(u,.16,.34),'path1',peLines([path],PE_GRAY,2.3,'电荷从 A 到 B 的一条路径示意。',true));
 add(S,seg(u,.16,.34),'a1',peCharge(ax,ay,12,1,'A','起点 A。',ax,ay+34,false));
 add(S,seg(u,.16,.34),'b1',peText(bx+17,by+2,'B','th','终点 B。'));
 add(S,1,'q1',peCharge(cx,cy,13,1,'','带正电的试探电荷。这里只画始末位置和一段路径，不研究具体运动细节。',cx,cy+34,false));
 add(S,seg(u,.34,.56),'force1',peArrow(cx,cy,cx+88,cy,PE_FORCE,'F','正电荷受静电力方向与电场方向相同。',8,-14,3.8));
 add(S,seg(u,.58,.82),'k1',peCard(340,448,570,82,['静电力做正功 WAB → 动能增加 WAB','能量守恒追问：减少的是哪一种能量？'],'这正是引入电势能的入口。'));
 add(S,seg(u,.84,1),'note1',peText(340,510,'本节只讨论静电场；路径是示意，不表示粒子一定沿这条线运动','ts','电场线方向表示正电荷受力方向。'));
});
step(13,'先类比重力：地面附近物体所受重力 mg 一定；匀强电场中正试探电荷所受静电力 qE 也一定。重力做功与路径无关，静电力做功是否也有这个特点？类比只是思考桥梁，还需推导验证。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.22),'left2',peCard(176,82,250,62,['重力场中的物体','只是类比'],'重力与静电力不是同一种力，类比只用于寻找共同结构。'));
 add(S,seg(u,.05,.22),'right2',peCard(505,82,250,62,['匀强电场中的正电荷','待验证'],'匀强电场中，同一正电荷在各处受力相同。'));
 add(S,seg(u,.16,.34),'mass2',peCharge(176,270,28,0,'m','质量为 m 的物体。',139,270,false));
 add(S,seg(u,.28,.48),'mg2',peArrow(176,298,176,388,PE_FORCE,'mg','重力大小 mg，方向竖直向下。',12,0,4));
 add(S,seg(u,.16,.34),'efl2',peLines([[[372,210],[630,210]],[[372,270],[630,270]],[[372,330],[630,330]]],PE_FIELD,2,'匀强电场的电场线。',false,true,.62));
 add(S,seg(u,.24,.42),'q2',peCharge(505,270,22,1,'q','正试探电荷。',505,320,false));
 add(S,seg(u,.36,.56),'qe2',peArrow(525,270,620,270,PE_FORCE,'qE','正电荷受静电力大小 qE，方向与 E 相同。',-10,24,4));
 add(S,seg(u,.62,.9),'cmp2',peCard(340,452,585,88,['重力：大小方向一定 → 做功与路径无关','静电力 qE 也一定 → 是否同样与路径无关？','类比不是证明，下面用分解位移来推导'],'这是教材“思考与讨论”的核心问题。'));
});
step(13,'在匀强电场中任取 A、B 两点。若 q 沿直线 AB 移动，静电力 F 与位移 AB 的夹角为 θ，做功 WAB=F·|AB|·cosθ=qE·|AB|·cosθ；而 |AB|·cosθ 正是位移沿电场方向的投影 |AM|。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.2),'fld3',peUniform([135,195,255,315,375],100,580,PE_FIELD,.58));
 const A=[180,300],B=[470,370],M=[470,300];
 add(S,seg(u,.14,.3),'am3',peLines([[A,M]],PE_AMBER,3.4,'AM 是 AB 在电场方向上的投影。'));
 add(S,seg(u,.14,.3),'mb3',peLines([[M,B]],PE_GRAY,2.3,'MB 与电场方向垂直。',true));
 add(S,seg(u,.18,.36),'ab3',peArrow(A[0],A[1],B[0],B[1],PE_PURPLE,'AB','电荷沿直线 AB 移动。',-8,22,3.4));
 add(S,seg(u,.18,.36),'ptA3',peCharge(A[0],A[1],12,1,'A q','正试探电荷从 A 出发。',A[0]-4,A[1]+34,false));
 add(S,seg(u,.2,.38),'ptB3',peText(B[0]+24,B[1]+2,'B','th','终点 B。'));
 add(S,seg(u,.24,.42),'ptM3',peText(M[0]+22,M[1]-2,'M','tm','M 是 B 在过 A 的电场线方向上的投影点。'));
 add(S,seg(u,.3,.48),'f3',peArrow(A[0]+8,A[1]-34,A[0]+98,A[1]-34,PE_FORCE,'F=qE','匀强电场中，正电荷受力恒定，方向与电场方向相同；箭头画在位移上方以免和投影 AM 混淆。',8,17,3.8));
 add(S,seg(u,.44,.62),'ang3',peText(256,327,'θ','th','θ 是 F 与位移 AB 的夹角。'));
 add(S,seg(u,.58,.84),'eq3',peCard(340,462,585,88,['WAB = F·|AB|·cosθ','= qE·|AB|·cosθ = qE·|AM|','关键：只看沿电场方向的位移分量'],'垂直于静电力的位移分量不做功。'));
 add(S,seg(u,.88,1),'note3',peText(340,515,'这里 q 取正；若 q 为负，力和功的正负会随 q 的符号改变','ts','推导“与路径无关”时关注的是同样带符号的功。'));
});
step(13,'改走折线 A→M→B：沿 AM 移动时 WAM=qE·AM；沿 MB 移动时位移与静电力垂直，WMB=0。所以整条折线的功仍是 qE·AM，和直线 AB 一样。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.18),'fld4',peUniform([135,195,255,315,375],100,580,PE_FIELD,.58));
 const A=[180,300],B=[470,370],M=[470,300];
 add(S,seg(u,.14,.3),'am4',peLines([[A,M]],PE_AMBER,3.6,'第一段：沿电场方向移动。'));
 add(S,seg(u,.14,.3),'mb4',peLines([[M,B]],PE_GRAY,2.5,'第二段：垂直电场方向移动。'));
 add(S,seg(u,.18,.34),'a4',peText(A[0]-22,A[1],'A','th','起点 A。'));
 add(S,seg(u,.18,.34),'b4',peText(B[0]+22,B[1],'B','th','终点 B。'));
 add(S,seg(u,.18,.34),'m4',peText(M[0]+22,M[1]-5,'M','th','转折点 M。'));
 const p=seg(u,.25,.72),half=.68;
 let qx,qy,phase;
 if(p<half){qx=A[0]+(M[0]-A[0])*p/half;qy=A[1];phase='沿 AM：静电力做正功'}
 else{qx=M[0];qy=M[1]+(B[1]-M[1])*(p-half)/(1-half);phase='沿 MB：位移垂直于力，不做功'}
 add(S,1,'q4',peCharge(qx,qy,13,1,'q','沿折线移动的试探电荷。',qx,qy+33,false));
 add(S,seg(u,.25,.66),'f4',peArrow(qx+10,qy-10,qx+82,qy-10,PE_FORCE,'qE','静电力始终水平向右。',8,-13,3.4));
 add(S,seg(u,.7,.88),'ph4',peText(340,417,phase,'tm','动画分两段展示折线路径。'));
 add(S,seg(u,.5,.72),'eq41',peCard(180,463,285,72,['WAM = qE·AM','WMB = 0'],'第二段力与位移垂直。'));
 add(S,seg(u,.72,.94),'eq42',peCard(488,463,300,72,['WAMB = WAM + WMB','= qE·AM','与直线 AB 相同'],'始末位置相同，做功相同。'));
});
step(13,'沿任意曲线也一样：把曲线分成无数小段，每小段等效为先沿电场方向、再垂直电场方向移动。垂直部分不做功，沿电场方向的位移之和仍是 AM。因此静电力做功只由始末位置决定，与路径无关。用教材练习核对：WABC=WAC=2.64×10⁻⁷ J。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.18),'fld5',peUniform([125,185,245,305,365],95,585,PE_FIELD,.55));
 const A=[170,285],B=[475,360],M=[475,285];
 const curve=peCurve(A[0],A[1],300,205,B[0],B[1],30);
 add(S,seg(u,.14,.34),'curve5',peLines([curve],PE_PURPLE,3,'任意曲线 ANB。'));
 add(S,seg(u,.18,.34),'a5',peText(A[0]-22,A[1],'A','th','起点 A。'));
 add(S,seg(u,.18,.34),'b5',peText(B[0]+22,B[1],'B','th','终点 B。'));
 add(S,seg(u,.18,.34),'m5',peText(M[0]+22,M[1]-5,'M','tm','投影点 M。'));
 add(S,seg(u,.28,.48),'am5',peLines([[A,M]],PE_AMBER,3.2,'所有沿电场方向位移分量的总和等于 AM。'));
 const stairs=[];
 for(let i=2;i<curve.length-2;i+=4){
  const p0=curve[i],p1=curve[Math.min(curve.length-1,i+3)],mid=[p1[0],p0[1]];
  stairs.push([p0,mid,p1]);
 }
 add(S,seg(u,.42,.66),'stair5',peLines(stairs,PE_FORCE,1.9,'把曲线小段分解为沿电场和垂直电场两部分。这是极限思想的示意。',true));
 add(S,seg(u,.5,.7),'mb5',peLines([[M,B]],PE_GRAY,2.2,'所有垂直电场方向的位移分量加起来等于 MB；这些部分静电力都不做功。',true));
 add(S,seg(u,.56,.78),'zerov5',peArrow(489,300,489,336,PE_GRAY,'0','垂直于静电力的移动不做功：虚线箭头贴着 MB，表示这一段对应的功为 0。',13,0,2.8,true));
 add(S,seg(u,.64,.88),'main5',peCard(340,452,594,92,['不论直线、折线还是任意曲线：W = qE·AM','静电力做功只与始、末位置有关，与路径无关','教材练习：E=60 N/C，q=4×10⁻⁸ C，WABC=WAC=2.64×10⁻⁷ J'],'这个结论虽由匀强电场推出，也可证明适用于非匀强电场。'));
 add(S,seg(u,.9,1),'note5',peText(340,516,'“路径无关”不是说任意运动轨迹都一样，而是说同样从 A 到 B，静电力做的总功一样','ts','路径形状仍可影响运动时间和其他力做功。'));
});

chapter('2 · 电势能');
step(13,'功和能量变化密切相关。静电力做功既然只由始末位置决定，电荷在电场中也具有势能，叫作电势能，用 Ep 表示。WAB=EpA−EpB，也就是静电力做的功等于电势能的减少量。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.2),'fld6',peUniform([135,205,275,345],110,540,PE_FIELD,.58));
 const ax=175,bx=475,y=245,p=seg(u,.18,.55),qx=ax+(bx-ax)*p;
 add(S,seg(u,.14,.32),'a6',peText(ax-23,y,'A','th','起点 A。'));
 add(S,seg(u,.14,.32),'b6',peText(bx+24,y+23,'B','th','终点 B：正电荷最终到达的位置。'));
 add(S,1,'q6',peCharge(qx,y,14,1,'q','正试探电荷由 A 到 B。',qx,y+35,false));
 add(S,seg(u,.24,.5),'f6',peArrow(qx+12,y-8,qx+92,y-8,PE_FORCE,'F','静电力方向与位移方向大致相同，做正功。',8,-13,3.5));
 add(S,seg(u,.42,.6),'epa6',peBar(165,390,190,PE_ENERGY,'EpA','较大','A 点电势能。柱长只在同一画面内比较高低。'));
 add(S,seg(u,.54,.72),'epb6',peBar(165,424,126,PE_AMBER,'EpB','较小','B 点电势能。EpA 柱更长，因为 WAB>0 时 EpA>EpB。'));
 add(S,seg(u,.62,.88),'eq6',peCard(497,413,270,104,['WAB = EpA − EpB','= −(EpB − EpA) = −ΔEp','静电力做功 = 电势能减少量'],'ΔEp 表示末电势能减初电势能。'));
 add(S,seg(u,.86,1),'note6',peText(340,515,'这和重力做正功时重力势能减少非常相似；同样，类比只表示结构相似','ts','电势能与重力势能不是同一种能量。'));
});
step(13,'正负号要分清：静电力做正功时 EpA>EpB，电势能减少；静电力做负功时 EpA<EpB，电势能增加。还要注意，功只能决定电势能的变化量，不能单独决定某点电势能的数值。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.22),'pos7',peCard(174,115,265,92,['WAB > 0','EpA > EpB','电势能减少'],'正功意味着系统把一部分电势能转化为其他形式的能量。'));
 add(S,seg(u,.18,.34),'neg7',peCard(506,115,265,92,['WAB < 0','EpA < EpB','电势能增加'],'负功意味着其他形式的能量转化为电势能。'));
 const y=305,x0=165,x1=515;
 add(S,seg(u,.24,.4),'scale7',peLines([[[x0,y],[x1,y]]],PE_GRAY,2.5,'这条轴表示电势能大小，不表示空间位置。'));
 add(S,seg(u,.34,.48),'z7',peText(340,y+28,'必须先规定零势能位置（柱长仅是假定某一零点后的一种示例）','th','没有零点，就不能说某点电势能的绝对数值；图中柱长只表示 EpA>EpB 的高低关系。'));
 add(S,seg(u,.44,.62),'pa7',peBar(250,255,150,PE_ENERGY,'EpA','','假定某一零点后的一种示例长度，只表示相对高低，不表示电势能的绝对数值。'));
 add(S,seg(u,.52,.7),'pb7',peBar(250,353,90,PE_AMBER,'EpB','','假定同一零点后的示例长度。零点改变时，两根柱的长度会一起改变，但长度差不变。'));
 add(S,seg(u,.62,.86),'why7',peCard(340,456,570,88,['只知道 EpA − EpB = WAB','不知道 EpA、EpB 各自是多少','先规定某点 Ep=0，其他点的数值才确定'],'这和重力势能必须先选参考平面相同。'));
 add(S,seg(u,.88,1),'sys7',peText(340,515,'电势能是相互作用的电荷所共有，说“某电荷的电势能”只是简略说法','ts','严格说，势能属于电荷与电场组成的系统。'));
});
step(12,'若规定 B 点电势能为 0，则电荷在 A 点的电势能数值上等于把它从 A 移到 B 时静电力所做的功。通常把无限远处或大地表面的电势能规定为 0。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.2),'fld8',peUniform([205,275,345],110,555,PE_FIELD,.55));
 const A=[190,255],B=[480,255];
 add(S,seg(u,.14,.3),'qa8',peCharge(A[0],A[1],14,1,'q A','A 点的试探电荷。',A[0],A[1]+38,false));
 add(S,seg(u,.14,.3),'zb8',peText(B[0],B[1]+42,'B：EpB = 0','th','人为规定的零势能位置。'));
 add(S,seg(u,.2,.38),'move8',peArrow(A[0]+18,A[1],B[0]-4,B[1],PE_FORCE,'移动 q','把 q 从 A 移到零势能位置 B。',-8,-16,3.6));
 add(S,seg(u,.36,.58),'epw8',peCard(340,132,470,74,['EpA = WA→B','某点电势能 = 移到零势能位置时静电力做的功'],'这是用“功”给势能数值下定义。'));
 add(S,seg(u,.56,.78),'zero8a',peCard(178,431,270,84,['理论研究','常取无限远处 Ep=0','离得很远、探测不到电场即可视为“无限远”'],'点电荷电场常这样选。'));
 add(S,seg(u,.68,.9),'zero8b',peCard(505,431,270,84,['实际应用','常取大地表面 Ep=0','地球电势很稳定，可定为零电势'],'实验和电路中常这样选。'));
 add(S,seg(u,.9,1),'note8',peText(340,515,'零点可换；变的是各点势能数值，不变的是两点间的势能差','ts','这也是下一节“电势差”不变的原因。'));
});

chapter('3 · 电势');
step(13,'同一点 A，若把试探电荷由 q 换成 2q、nq，移动时各处受力也变为 2 倍、n 倍，位移相同，做功和电势能也变为 2 倍、n 倍。可见 Ep 本身还依赖试探电荷，不适合直接表示电场该点的性质。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.2),'fld9',peUniform([135,210,285,360],100,400,PE_FIELD,.5));
 add(S,seg(u,.12,.28),'a9',peCharge(180,245,15,1,'A','同一点 A。三次想象实验都把试探电荷放在这同一点。',180,293,false));
 add(S,seg(u,.2,.34),'hd9',peText(500,128,'同一点 A，先后把电荷换成：','tm','右侧三行是同一位置 A 的三次想象实验，不是三个不同场点。'));
 const ys=[165,235,305],lens=[45,90,135],labels=['q','2q','nq'],vals=['Ep','2Ep','nEp'];
 for(let i=0;i<3;i++){
  add(S,seg(u,.24+i*.12,.42+i*.12),'in9'+i,peText(424,ys[i],'放入','ts','想象把该试探电荷放在同一点 A。'));
  add(S,seg(u,.26+i*.12,.46+i*.12),'bar9'+i,peBar(470,ys[i]-9,lens[i],PE_ENERGY,labels[i],vals[i],'同一点 A 的电势能与试探电荷电荷量成正比。'));
 }
 add(S,seg(u,.58,.78),'ratio9',peCard(340,438,570,82,['同一点：Ep/q = 2Ep/2q = nEp/nq = 定值','这个比值不再依赖试探电荷'],'它反映电场在 A 点的性质。'));
 add(S,seg(u,.8,1),'warn9',peText(340,507,'所以，不能用电势能 Ep 本身表示电场中某点的性质','th','Ep 同时受“电场”和“放入的电荷”两方面影响。'));
});
step(13,'电荷在电场中某一点的电势能与它的电荷量之比，叫作电场在这一点的电势，用 φ 表示：φ=Ep/q。电势由电场该点的性质决定，与试探电荷本身无关。',(S,u)=>{
 peWipe(S,u);
 const cx=340,cy=170;
 add(S,seg(u,.08,.24),'q10',peCharge(cx,cy,17,1,'q','试探电荷 q。',cx,cy+45,false));
 add(S,seg(u,.16,.34),'ep10',peCard(175,166,210,82,['电势能 Ep','与电场有关','也与 q 有关'],'Ep 不是电场单独的性质。'));
 add(S,seg(u,.24,.42),'q10c',peCard(505,166,210,82,['电荷量 q','只是探测工具','理想试探电荷很小'],'q 改变时 Ep 也按比例改变。'));
 add(S,seg(u,.36,.56),'div10',peText(340,246,'相除','th','把与试探电荷有关的因素除去。'));
 add(S,seg(u,.42,.64),'phi10',peCard(340,340,430,100,['电势  φ = Ep/q','电场中某一点的性质','与试探电荷本身无关'],'这是用物理量之比定义新物理量。'));
 add(S,seg(u,.62,.84),'unit10',peCard(340,453,500,80,['单位：伏特（V）','1 V = 1 J/C','1 C 电荷在某点有 1 J 电势能，该点电势就是 1 V'],'伏特是导出单位。'));
 add(S,seg(u,.86,1),'scalar10',peText(340,515,'电势只有大小、没有方向，是标量；规定了零电势点后，电势可为正也可为负','ts','“没有方向”不表示没有正负，正负是相对零点的代数值。'));
});
step(12,'沿电场线方向，电势逐渐降低。以正试探电荷沿电场线从 A 移向 O 为例：静电力做正功，电势能减少；q 为正，所以 φ=Ep/q 也随之降低。若两点不在同一电场线上，在匀强电场中可沿垂直电场线的直线移动——这段静电力不做功；更一般地说，应沿等势面移动——再在同一电场线上比较。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.05,.2),'fld11',peUniform([145,220,295],95,585,PE_FIELD,.68));
 const xs=[155,340,525],names=['A','P','O'],phis=['φA 高','φP 中','φO 低'];
 for(let i=0;i<3;i++){
  add(S,seg(u,.14+i*.06,.32+i*.06),'x11'+i,peText(xs[i],260,names[i],'th','同一条电场线上的位置。'));
  add(S,seg(u,.24+i*.06,.42+i*.06),'phi11'+i,peText(xs[i],318,phis[i],'tm','三点电势都相对同一个零电势点。'));
 }
 const p=seg(u,.3,.64),qx=xs[0]+(xs[2]-xs[0])*p;
 add(S,1,'q11',peCharge(qx,220,13,1,'q','正试探电荷沿电场线方向移动。',qx,190,false));
 add(S,seg(u,.34,.62),'w11',peArrow(qx+12,220,qx+82,220,PE_FORCE,'W>0','静电力做正功，电势能减少。',8,-15,3.6));
 add(S,seg(u,.56,.78),'drop11',peArrow(155,342,525,342,PE_ENERGY,'沿电场线方向 φ 降低','电势降低方向与电场线方向一致。',-72,22,4));
 add(S,seg(u,.72,.92),'rule11',peCard(340,448,560,84,['沿电场线方向电势逐渐降低','这是电场本身的性质','不是“负电荷受力方向”'],'负电荷受力与 E 反向，但电势降低方向不变。'));
 add(S,seg(u,.9,1),'note11',peText(340,515,'匀强电场中沿垂直电场线的直线移动不做功、电势不变；一般电场中应沿等势面移动','ts','这正好对应教材练习中比较 M、P 两点电势的方法。'));
});
step(13,'电势高低与电势能大小之间还隔着一个 q。由 Ep=qφ：正电荷在电势较高处电势能较大；负电荷因为 q<0，在电势较高处电势能反而较小。比较时必须先写 Ep=qφ，再看 q 的正负。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.2),'formula12',peCard(340,80,360,62,['Ep = qφ','先定同一零点，再比较代数值'],'电势能和电势都是标量，比较时带正负号。'));
 add(S,seg(u,.14,.3),'posh12',peText(170,147,'正电荷 q>0','th','正电荷的电势能与电势同号变化。'));
 add(S,seg(u,.14,.3),'negh12',peText(510,147,'负电荷 q<0','th','负电荷乘上 φ 后不等号方向反转。'));
 add(S,seg(u,.24,.46),'posrule12',peCard(170,236,270,118,['q > 0','φ 高 → Ep 较大','φ 低 → Ep 较小','乘正数，不等号方向不变'],'同为正电荷时，电势越高，电势能越大。'));
 add(S,seg(u,.32,.54),'negrule12',peCard(510,236,270,118,['q < 0','φ 高 → Ep 较小','φ 低 → Ep 较大','乘负数，不等号方向反转'],'同为负电荷时，电势越高，电势能反而越小。'));
 add(S,seg(u,.52,.72),'ex12',peCard(340,382,550,86,['教材练习：q1=4×10⁻⁹ C，Ep1=6×10⁻⁸ J','φA=Ep1/q1=15 V','q2=−2×10⁻¹⁰ C 时，Ep2=φAq2=−3×10⁻⁹ J'],'数值与教材配套答案核对一致。'));
 add(S,seg(u,.74,.96),'sum12',peCard(340,471,570,74,['φA > φB 时','q>0：EpA > EpB；q<0：EpA < EpB','“电势高”不能单独推出“电势能大”'],'必须同时看电势和电荷正负。'));
});

chapter('4 · 回顾与迁移');
step(13,'回顾本节：静电力做功与路径无关，只由始末位置决定；WAB=EpA−EpB；电势能必须先选零点；电势 φ=Ep/q 是电场本身的性质；沿电场线方向电势降低；比较电势能时还要看试探电荷的正负。下面到实验台亲手拖动验证。',(S,u)=>{
 peWipe(S,u);
 const cards=[
  ['做功特点','与路径无关','只看始、末位置'],
  ['电势能变化','WAB = EpA − EpB','正功减少 · 负功增加'],
  ['零势能点','先规定，才有数值','常取无限远或大地'],
  ['电势定义','φ = Ep/q','电场本身的性质'],
  ['方向判断','沿电场线方向','电势逐渐降低'],
  ['正负电荷','Ep = qφ','正同负反，先写公式']
 ];
 const pos=[[176,116],[504,116],[176,246],[504,246],[176,376],[504,376]];
 cards.forEach((c,i)=>{
  add(S,seg(u,.08+i*.07,.26+i*.07),'sum13'+i,peCard(pos[i][0],pos[i][1],288,88,c,'本节第 '+(i+1)+' 个核心结论。'));
 });
 add(S,seg(u,.66,.88),'go13',peText(340,493,'到实验台：拖动试探电荷，换正负、换电场，核对 W、ΔEp 和 φ','th','重点验证：路径不影响总功；电势能和电势不是同一个量。'));
 add(S,seg(u,.88,1),'tiny13',peText(340,522,'实验台读数用科学记数法显示，单位分别为 J、V、N/C','ts','拖回起点时，总功和电势能变化都回到 0。'));
});

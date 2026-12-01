/* 电势差 · 分步导览。电场线、矢量箭头、电荷和说明卡使用 engine/primitives-electric.js 的通用元件。 */
registerType('pdBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-10,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${Math.max(1,it.len)}" height="${it.h}" rx="5" fill="${it.color}"/>${it.value?T(it.x+Math.max(1,it.len)+9,it.y+it.h/2,it.value,'tm','start'):''}</g>`);
registerType('pdPoint',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r||10}" fill="var(--surface1)" stroke="${it.color}" stroke-width="3"/>${T(it.x,it.y-(it.r||10)-14,it.label,'th')}</g>`,{centered:true});

const PD_POS='#dc2626',PD_NEG='#2563eb',PD_FIELD='#0891b2',PD_FORCE='#ea580c',PD_ENERGY='#059669',PD_PURPLE='#7c3aed',PD_GRAY='#64748b',PD_AMBER='#d97706';
const pdWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const pdText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const pdCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const pdArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const pdCharge=(x,y,r,q,label,tip,lx,ly,halo=true)=>({type:'chargeBall',x,y,r,q,label,tip,lx,ly,halo});
const pdPoint=(x,y,label,color,tip,r=10)=>({type:'pdPoint',x,y,label,color,tip,r});
const pdLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'fieldLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const pdCurve=(x1,y1,cx,cy,x2,y2,n=22)=>{const pts=[];for(let i=0;i<=n;i++){const f=i/n,a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;pts.push([a*x1+b*cx+c*x2,a*y1+b*cy+c*y2])}return pts};
const pdUniform=(ys,x1=110,x2=570,color=PD_FIELD,op=.75)=>({...pdLines(ys.map(y=>[[x1,y],[x2,y]]),color,2,'匀强电场的电场线。这里方向水平向右，沿此方向电势降低。',false,true,.58),lineOp:op});
const pdBar=(x,y,len,color,label,value,tip)=>({type:'pdBar',x,y,len,h:18,color,label,value,tip});
const pdCircleLines=(cx,cy,rs,color=PD_GRAY)=>pdLines(rs.map(r=>{const p=[];for(let i=0;i<=40;i++){const a=i*Math.PI*2/40;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return p}),color,1.5,'等势面的剖面线。同一线上各点电势相同。',true);

chapter('1 · 从零点到电势差');
step(13,'教材用楼高作引子：从 6 楼到 8 楼，影响做功的是两层楼的高度差，而不是把哪里叫作“0 楼”。电场中也一样，静电力做功关注的是 A、B 两点电势的差值。类比只是帮助理解，后文用电势能严格推导。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.06,.22),'build1',pdLines([[[115,150],[115,390],[245,390],[245,150]],[[115,205],[245,205]],[[115,260],[245,260]],[[115,315],[245,315]]],PD_GRAY,2.4,'楼层示意。每条横线表示一层楼的位置。'));
 add(S,seg(u,.16,.32),'fl81',pdText(282,175,'8楼','th','终点相当于“较高电势”的位置。'));
 add(S,seg(u,.16,.32),'fl61',pdText(282,285,'6楼','th','起点相当于“较低电势”的位置。'));
 add(S,seg(u,.28,.46),'dh1',pdArrow(205,285,205,175,PD_FORCE,'高度差','从 6 楼到 8 楼，高度差决定克服重力做功多少。',65,55,3.6));
 add(S,seg(u,.38,.56),'zero11',pdText(55,410,'0楼','tm','一种零点选法。'));
 add(S,seg(u,.5,.66),'zero21',pdArrow(92,390,92,205,PD_PURPLE,'零点可换','把零点上移后，各楼层“读数”改变，但两层差不变。',-35,45,2.4));
 add(S,seg(u,.54,.78),'right1',pdCard(470,245,300,168,['读数会变','差值不变','8 − 6 = 2 层','静电力做功看“差”','类比：高度差 ↔ 电势差'],'楼高只是类比，不表示重力场与静电场相同。'));
 add(S,seg(u,.78,.94),'q1',pdCard(340,458,570,76,['问题','电荷从 A 到 B，静电力做功看 φA、φB 各自多大，','还是看它们的差值？'],'这正是本节要回答的问题。'));
});
step(13,'在电场中，两点之间电势的差值叫作电势差。若 A 点电势为 φA，B 点电势为 φB，则 UAB=φA−φB；反过来，UBA=φB−φA，所以 UAB=−UBA。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.06,.2),'fld2',pdUniform([170,250,330],110,570,PD_FIELD,.48));
 const A=[205,245],B=[480,245];
 add(S,seg(u,.12,.28),'eqline2',pdLines([[[205,135],[205,350]],[[480,135],[480,350]]],PD_GRAY,1.2,'匀强电场中的竖直等势线。A、B 分别在两条等势线上。',true));
 add(S,seg(u,.14,.3),'pa2',pdPoint(A[0],A[1],'A',PD_ENERGY,'A 点只是电场中的一个位置，不必真的有电荷。'));
 add(S,seg(u,.14,.3),'pb2',pdPoint(B[0],B[1],'B',PD_AMBER,'B 点只是电场中的一个位置。'));
 add(S,seg(u,.24,.42),'phiA2',pdText(A[0],122,'φA','th','A 点电势。标签放在等势线上方，避免压住电场线。'));
 add(S,seg(u,.24,.42),'phiB2',pdText(B[0],122,'φB','th','B 点电势。标签放在等势线上方，避免压住电场线。'));
 add(S,seg(u,.34,.52),'uab2',pdArrow(A[0]+25,A[1]-16,B[0]-25,B[1]-16,PD_PURPLE,'A→B','UAB 的下标顺序表示“初位置减末位置”对应的电势差。箭头表示移动顺序，不表示电势差是矢量。',-62,-18,3.2));
 add(S,seg(u,.48,.64),'uba2',pdArrow(B[0]-25,B[1]+18,A[0]+25,B[1]+18,PD_GRAY,'B→A','UBA 的顺序与 UAB 相反。箭头表示移动顺序，不表示电势差是矢量。',115,24,2.8));
 add(S,seg(u,.58,.78),'eq2',pdCard(340,424,560,92,['UAB = φA − φB','UBA = φB − φA','所以  UAB = −UBA'],'电势差是有顺序的代数值。'));
 add(S,seg(u,.82,1),'note2',pdText(340,515,'UAB 可读作“从 A 到 B 的电势差”，不是 A、B 两点电势的简单大小比较','ts','先看清起点和终点，再决定正负号。'));
});
step(13,'电势差可以为正，也可以为负。A 点电势比 B 点高时，φA−φB>0，UAB 为正；交换顺序后，UBA 就是负值。正负不表示空间方向，只表示按所选顺序电势是升高还是降低。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.05,.18),'fld3',pdUniform([145,220,295],105,575,PD_FIELD,.58));
 const A=[150,220],B=[500,220];
 add(S,seg(u,.14,.3),'eq3a',pdLines([[[150,95],[150,350]],[[500,95],[500,350]]],PD_GRAY,1.2,'竖直虚线是匀强电场中的等势线。同一等势线上电势相同。',true));
 add(S,seg(u,.18,.34),'a3',pdPoint(A[0],A[1],'A',PD_ENERGY,'A 在靠左的等势线上，电势较高。'));
 add(S,seg(u,.18,.34),'b3',pdPoint(B[0],B[1],'B',PD_AMBER,'B 在靠右的等势线上，电势较低。'));
 add(S,seg(u,.26,.44),'drop3',pdArrow(150,326,500,326,PD_FIELD,'沿 E 方向 φ 降低','电场线由电势高的等势面指向电势低的等势面。',-70,22,3.7));
 add(S,seg(u,.4,.58),'signp3',pdCard(176,430,275,92,['φA > φB','UAB = φA−φB > 0','从 A 到 B：电势降低'],'正号表示按 A→B 的顺序电势降低。'));
 add(S,seg(u,.54,.72),'signn3',pdCard(504,430,275,92,['UBA = φB−φA < 0','UBA = −UAB','从 B 到 A：电势升高'],'负号表示按 B→A 的顺序电势升高。'));
 add(S,seg(u,.76,.94),'scalar3',pdText(340,512,'电势差是标量：正负不是箭头方向，而是相对所选起点、终点的代数值','ts','这一点和力、位移等矢量不同。'));
});
step(13,'选择不同的位置作为零电势点，某点电势的数值会改变；但所有电势都同时加上或减去同一个量，两点之间的差值不变。例如 φA−φB=(φA+C)−(φB+C)。',(S,u)=>{
 pdWipe(S,u);
 const y=255,x0=130,x1=550;
 add(S,seg(u,.06,.2),'axis4',pdLines([[[x0,y],[x1,y]]],PD_GRAY,2.2,'这条轴表示电势数值，不表示空间位置。'));
 add(S,seg(u,.14,.3),'z04',pdLines([[[180,y-12],[180,y+12]]],PD_GRAY,2.4,'原零点在这条数值轴上的位置。数值轴向右增大。'));
 add(S,seg(u,.14,.3),'z04t',pdText(180,y+31,'原零点','tm','第一种零电势点选法；数值轴向右增大。'));
 const sh4=seg(u,.44,.62),dx4=60*sh4;
 add(S,seg(u,.44,.62),'b04old',pdPoint(270,y,'',PD_GRAY,'原来的 φB=30 V 读数位置。平移后留下浅色标记作对照。',8));
 add(S,seg(u,.44,.62),'a04old',pdPoint(420,y,'',PD_GRAY,'原来的 φA=80 V 读数位置。平移后留下浅色标记作对照。',8));
 add(S,1,'b04',pdPoint(270+dx4,y,'',PD_AMBER,'B 的电势读数从 30 V 平移到 50 V；水平比例是 3 px/V。'));
 add(S,1,'b04t',pdText(270+dx4,y+31,'B','th','B 的电势读数从 30 V 平移到 50 V。'));
 add(S,1,'a04',pdPoint(420+dx4,y,'',PD_ENERGY,'A 的电势读数从 80 V 平移到 100 V；水平比例是 3 px/V。'));
 add(S,1,'a04t',pdText(420+dx4,y+31,'A','th','A 的电势读数从 80 V 平移到 100 V。'));
 add(S,seg(u,.28,.44),'d04',pdLines([[[270+dx4,y-30],[420+dx4,y-30]]],PD_PURPLE,3.4,'这条无箭头线段只连接两个电势读数。两点一起平移，线段长度始终对应 50 V。'));
 add(S,seg(u,.3,.46),'d04t',pdText(345+dx4,y-45,'差值 50 V','tm','电势差是标量，不用空间箭头表示方向；平移前后线段长度不变。'));
 add(S,seg(u,.44,.62),'shift4',pdArrow(180,306,240,306,PD_FORCE,'+20 V','零电势点换一种选法，相当于所有电势读数同时加 20 V。橙色箭头表示读数平移方向。',-115,5,3.2));
 add(S,seg(u,.56,.74),'new4',pdCard(340,370,510,82,['新读数：φA′ = 100 V，φB′ = 50 V','φA′ − φB′ = 100 − 50 = 50 V','差值不变'],'电势零点可以人为选取，电势差不由零点决定。'));
 add(S,seg(u,.72,.9),'alg4',pdCard(340,459,560,76,['(φA + C) − (φB + C)','= φA − φB','所以零电势点的选取不影响电势差'],'这也是教材强调“差值保持不变”的原因。'));
 add(S,seg(u,.9,1),'note4',pdText(340,516,'单个电势依赖零点；两点间电势差不依赖零点','th','这正是电势差在物理计算中更常用的重要原因。'));
});

chapter('2 · 静电力做功与电势差');
step(13,'电荷 q 从 A 点移动到 B 点时，静电力做功等于电势能的减少量：WAB=EpA−EpB。又因为 Ep=qφ，代入得 WAB=qφA−qφB=q(φA−φB)=qUAB。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.05,.2),'fld5',pdUniform([165,240,315],110,570,PD_FIELD,.48));
 const A=[185,240],B=[490,240],p=seg(u,.2,.48),qx=A[0]+(B[0]-A[0])*p;
 add(S,seg(u,.12,.28),'a5',pdText(A[0]-24,A[1],'A','th','起点 A。'));
 add(S,seg(u,.12,.28),'b5',pdText(B[0]+36,B[1]-26,'B','th','终点 B。'));
 add(S,1,'q5',pdCharge(qx,A[1],13,1,'q','正试探电荷从 A 移向 B。这里只表示始末关系，不研究运动时间。',qx,A[1]+35,false));
 add(S,seg(u,.24,.44),'f5',pdArrow(qx+12,A[1]-10,qx+82,A[1]-10,PD_FORCE,'F','正电荷受力方向与电场方向相同。',8,-14,3.4));
 add(S,seg(u,.42,.58),'w5',pdCard(180,390,270,76,['WAB = EpA − EpB','静电力做功','等于电势能减少量'],'这是上一节的关系。'));
 add(S,seg(u,.52,.7),'ep5',pdCard(500,390,270,76,['EpA = qφA','EpB = qφB','同一点的 Ep 与 q 成正比'],'电势定义 φ=Ep/q。'));
 add(S,seg(u,.66,.88),'der5',pdCard(340,472,585,76,['WAB = qφA − qφB = q(φA − φB)','所以  WAB = qUAB','已知电势差，就能直接算静电力做功'],'使用时 q 和 UAB 都必须带正负号。'));
});
step(13,'WAB=qUAB 中的每个量都有正负。UAB 只问电势从 A 到 B 是降低还是升高；q 有正负；两者乘积才决定静电力做正功还是负功。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.06,.18),'center6',pdCard(340,82,330,64,['WAB = qUAB','先看 U 的顺序，再看 q 的正负'],'这是判断符号的核心公式。'));
 const cards=[
  [176,195,'q > 0，UAB > 0','正电荷顺电势降低方向移动','WAB > 0',PD_ENERGY],
  [504,195,'q > 0，UAB < 0','正电荷被移向电势更高处','WAB < 0',PD_NEG],
  [176,345,'q < 0，UAB > 0','负电荷受力方向与 E 相反','WAB < 0',PD_NEG],
  [504,345,'q < 0，UAB < 0','负电荷移向电势较高处','WAB > 0',PD_ENERGY]
 ];
 cards.forEach((c,i)=>{
  add(S,seg(u,.16+i*.09,.34+i*.09),'case6'+i,pdCard(c[0],c[1],286,108,[c[2],c[3],c[4]],'四种情况的共同依据都是 W=qU。'));
  add(S,seg(u,.22+i*.09,.42+i*.09),'dot6'+i,pdCharge(c[0]-102,c[1]-20,10,c[2].includes('<')?-1:1,'','试探电荷符号。',0,0,false));
 });
 add(S,seg(u,.68,.9),'rule6',pdCard(340,471,575,82,['判断口诀不是背结论，而是代公式','q 与 UAB 同号 → WAB 为正','q 与 UAB 异号 → WAB 为负'],'正功表示电势能减少，负功表示电势能增加。'));
});
step(13,'由 WAB=qUAB 还可写成 UAB=WAB/q。知道电场中两点的电势差，就能很方便地计算移动电荷时静电力做的功，不必考虑静电力的大小变化和电荷移动的路径。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.05,.18),'fld7',pdUniform([130,205,280,355],95,585,PD_FIELD,.5));
 const A=[170,270],B=[500,300];
 const curve=pdCurve(A[0],A[1],300,135,B[0],B[1],30);
 add(S,seg(u,.13,.3),'a7',pdText(A[0]-23,A[1],'A','th','起点 A。'));
 add(S,seg(u,.13,.3),'b7',pdText(B[0]+22,B[1],'B','th','终点 B。'));
 add(S,seg(u,.18,.38),'straight7',pdLines([[A,B]],PD_PURPLE,3,'直线路径。'));
 add(S,seg(u,.26,.48),'curve7',pdLines([curve],PD_ENERGY,2.8,'弯曲路径。路径更长，但始末位置相同。'));
 const p=seg(u,.34,.68),pos1=[A[0]+(B[0]-A[0])*p,A[1]+(B[1]-A[1])*p],pos2=pdCurve(A[0],A[1],300,135,B[0],B[1],30)[Math.floor(p*30)];
 add(S,1,'q71',pdCharge(pos1[0],pos1[1],11,1,'','沿直线移动的同一试探电荷。',0,0,false));
 add(S,1,'q72',pdCharge(pos2[0],pos2[1],11,1,'','沿曲线移动的同一试探电荷。',0,0,false));
 add(S,seg(u,.58,.78),'same7',pdCard(340,430,555,88,['同样从 A 到 B：WAB 相同','因为 WAB = qUAB','UAB 只由 A、B 两点决定，不看中间路径'],'静电力做功与路径无关，才能这样计算。'));
 add(S,seg(u,.78,.94),'udef7',pdCard(340,508,440,52,['UAB = WAB/q','单位仍是伏特（V）'],'1 V = 1 J/C。'));
});
step(13,'看教材例题：在匀强电场中，q=2.0×10⁻⁹ C。A→B 静电力做功 1.6×10⁻⁷ J，B→C 做功 −4.0×10⁻⁷ J。先用正负功判断电势高低：正电荷 A→B 做正功，φA>φB；B→C 做负功，φC>φB。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.05,.18),'fld8',pdUniform([140,220,300],100,580,PD_FIELD,.5));
 add(S,seg(u,.12,.28),'q8',pdCard(340,70,440,56,['q = +2.0×10⁻⁹ C','正的试探电荷'],'例题中前两段移动的都是这个正点电荷。'));
 const pts=[[377,285,'A',PD_ENERGY],[505,225,'B',PD_AMBER],[185,155,'C',PD_PURPLE]];
 pts.forEach((p,i)=>add(S,seg(u,.18+i*.05,.34+i*.05),'pt8'+i,pdPoint(p[0],p[1],p[2],p[3],'水平间距按 1.6 px/V 绘制：C 到 B 为 320 px，对应 200 V；A 到 B 为 128 px，对应 80 V。')));
 add(S,seg(u,.28,.44),'ab8',pdArrow(394,278,488,230,PD_PURPLE,'A→B','第一段移动。水平位移对应 80 V 的电势差。',-80,-25,3.4));
 add(S,seg(u,.36,.52),'bc8',pdArrow(488,220,202,165,PD_PURPLE,'B→C','第二段移动。水平位移对应 200 V 的电势差。',120,45,3.4));
 add(S,seg(u,.48,.64),'wab8',pdCard(176,432,270,90,['A→B','WAB = +1.6×10⁻⁷ J','正功 → φA > φB'],'正电荷顺电势降低方向移动时，静电力做正功。'));
 add(S,seg(u,.6,.78),'wbc8',pdCard(504,432,270,90,['B→C','WBC = −4.0×10⁻⁷ J','负功 → φC > φB'],'正电荷被移向电势更高处时，静电力做负功。'));
 add(S,seg(u,.8,.95),'ask8',pdText(340,514,'A、C 谁更高？还要继续比较电势差的大小','th','下一步用 U=W/q 定量计算。'));
});

chapter('3 · 例题定量计算与电压');
step(13,'代入 UAB=WAB/q：UAB=80 V；UBC=−200 V，说明 C 点比 B 点高 200 V。于是 UAC=UAB+UBC=−120 V，所以三点电势高低为 C>A>B。换成 q′=−1.5×10⁻⁹ C 从 A 到 C，WAC=q′UAC=1.8×10⁻⁷ J。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.06,.2),'calc81',pdCard(176,102,286,92,['UAB = WAB/q','= 1.6×10⁻⁷ / 2.0×10⁻⁹','= 80 V'],'A 点电势比 B 点高 80 V。'));
 add(S,seg(u,.16,.32),'calc82',pdCard(504,102,286,92,['UBC = WBC/q','= −4.0×10⁻⁷ / 2.0×10⁻⁹','= −200 V'],'C 点电势比 B 点高 200 V。'));
 const yB=330,yA=282,yC=210;
 add(S,seg(u,.28,.44),'axis9',pdArrow(158,352,158,184,PD_GRAY,'电势升高','这是一条电势数值轴；竖向只表示电势高低，不表示空间位置。',16,58,2.2));
 add(S,seg(u,.34,.5),'levels9',pdLines([[[205,yB],[500,yB]],[[205,yA],[500,yA]],[[205,yC],[500,yC]]],PD_GRAY,2.1,'三条水平线表示 B、A、C 三点的相对电势。'));
 add(S,seg(u,.4,.56),'lvB9',pdText(244,yB+22,'B 最低','th','以 B 为比较基准。'));
 add(S,seg(u,.44,.6),'lvA9',pdText(292,yA+22,'A：比 B 高 80 V','tm','UAB=80 V，所以 φA−φB=80 V。'));
 add(S,seg(u,.48,.64),'lvC9',pdText(300,yC-22,'C：比 B 高 200 V','tm','UBC=−200 V，所以 φC−φB=200 V。'));
 add(S,seg(u,.56,.72),'diff9',pdLines([[[480,yB],[480,yA]],[[515,yB],[515,yC]]],PD_PURPLE,2.8,'竖直括号式线段表示电势差大小：B 到 A 为 80 V，B 到 C 为 200 V。'));
 add(S,seg(u,.58,.74),'diff9t',pdText(548,306,'80 V','ts','A、B 间电势差大小。'));
 add(S,seg(u,.58,.74),'diff9u',pdText(548,270,'200 V','ts','B、C 间电势差大小。'));
 add(S,seg(u,.64,.8),'order9',pdCard(176,419,270,86,['电势高低','φC > φA > φB','C 最高，B 最低'],'这是教材例题第（1）问的结论。'));
 add(S,seg(u,.72,.88),'work9',pdCard(504,419,286,108,['UAC = 80−200 = −120 V','WAC = q′UAC','= (−1.5×10⁻⁹)×(−120)','= +1.8×10⁻⁷ J'],'负电荷从 A 到 C，静电力做正功。'));
 add(S,seg(u,.88,1),'note9',pdText(340,516,'教材画出的 A、B、C 只是一种可能位置；电势差数据确定的是相对高低和数值','ts','不能把一个示意图当成唯一空间排列。'));
});
step(12,'电势差也叫电压。更精确地说，电势差 UAB 是有顺序、有正负的代数值；通常说“两点间的电压多大”时，指的是电势差的大小，也就是绝对值 |UAB|。例如 UBA=−80 V 时，两点间电压仍是 80 V。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.06,.2),'def10',pdCard(340,82,420,68,['电势差 ↔ 电压','说大小：电压 = |UAB|'],'在高中教材中“电势差也叫电压”；涉及正负时要说明方向和顺序。'));
 add(S,seg(u,.1,.24),'pa10',pdPoint(160,200,'',PD_ENERGY,'起点 A。箭头只表示测量顺序，不表示电势差是矢量。'));
 add(S,seg(u,.1,.24),'pb10',pdPoint(500,200,'',PD_AMBER,'终点 B。箭头只表示测量顺序，不表示电势差是矢量。'));
 add(S,seg(u,.12,.26),'pa10t',pdText(160,258,'A','th','起点 A。'));
 add(S,seg(u,.12,.26),'pb10t',pdText(500,258,'B','th','终点 B。'));
 add(S,seg(u,.3,.46),'pt80',pdPoint(360,255,'A',PD_ENERGY,'例题中的 A 点：水平位置按 80 V 的比例绘制。',6));
 add(S,seg(u,.3,.46),'pt81',pdPoint(400,255,'B',PD_AMBER,'例题中的 B 点。',6));
 add(S,seg(u,.3,.46),'pt82',pdPoint(300,255,'C',PD_PURPLE,'例题中的 C 点：C 到 B 对应 200 V。',6));
 add(S,seg(u,.32,.48),'pt8line',pdLines([[[296,255],[404,255]]],PD_PURPLE,1.8,'例题中 A、B、C 的水平间距与电势差成正比。',true));
 add(S,seg(u,.4,.56),'pt8cap',pdText(350,278,'例题水平间距：CB : AB = 200 V : 80 V = 2.5 : 1','ts'));
 add(S,seg(u,.16,.32),'ab10',pdArrow(160,175,500,175,PD_PURPLE,'A→B','UAB=+80 V：按 A→B 顺序电势降低 80 V。箭头表示顺序，不表示电势差是矢量。',-20,-19,3.8));
 add(S,seg(u,.28,.44),'ba10',pdArrow(500,225,160,225,PD_GRAY,'B→A','UBA=−80 V：按 B→A 顺序电势升高。箭头表示顺序，不表示电势差是矢量。',-20,22,3));
 add(S,seg(u,.42,.6),'num10a',pdCard(176,332,270,92,['UAB = +80 V','UBA = −80 V','二者互为相反数'],'正负来自起点、终点顺序。'));
 add(S,seg(u,.52,.7),'num10b',pdCard(504,332,270,92,['|UAB| = 80 V','|UBA| = 80 V','电压大小相同'],'日常说“电压为 80 V”通常不带正负号。'));
 add(S,seg(u,.7,.9),'use10',pdCard(340,455,570,88,['解题时先保留正负：UAB、WAB、q 都是代数值','最后问“电压多大”时，再取绝对值','例如答案是 80 V，而不是 −80 V'],'这样既能判断做功正负，又能正确报告电压大小。'));
});

chapter('4 · 等势面与回顾');
step(13,'电场中电势相同的各点构成等势面。在同一等势面上任意两点间 U=0，所以移动电荷时 W=qU=0。由此可知，等势面一定跟电场线垂直；电场线由电势高的等势面指向电势低的等势面。',(S,u)=>{
 pdWipe(S,u);
 add(S,seg(u,.05,.18),'fld11',pdUniform([145,225,305],280,620,PD_FIELD,.6));
 for(const x of [335,430,525])add(S,seg(u,.12,.28),'eq11'+x,pdLines([[[x,95],[x,365]]],PD_GRAY,1.5,'匀强电场中的等势面在纸面上的剖面是竖直等势线。',true));
 const y=225;
 add(S,seg(u,.22,.38),'same11',pdArrow(430,y,525,y,PD_FIELD,'E','电场线向右，电势降低。',10,-16,3.6));
 add(S,seg(u,.28,.46),'move11',pdArrow(430,315,430,175,PD_ENERGY,'沿等势面移动','竖直移动时始末电势相同，静电力不做功。',15,0,3.6));
 add(S,seg(u,.44,.62),'perp11',pdText(462,264,'垂直','th','等势面与电场线垂直。'));
 add(S,seg(u,.54,.72),'ptsrc11',pdCharge(130,220,18,1,'','正点电荷电场示意。',130,265,false));
 add(S,seg(u,.6,.76),'cir11',pdCircleLines(130,220,[45,78,112],PD_GRAY));
 add(S,seg(u,.62,.78),'cirnote11',pdText(130,365,'圆环间距仅示意，不表示相等电势差','tiny','点电荷电势随 1/r 变化；这里没有按相等电势差精确绘制圆环间距。'));
 add(S,seg(u,.68,.84),'rad11',pdArrow(150,220,238,220,PD_FIELD,'E','点电荷电场线沿半径向外，与圆形等势线垂直。',-12,20,3));
 add(S,seg(u,.76,.94),'sum11',pdCard(385,447,500,94,['同一等势面：Δφ=0 → W=0','电场线 ⊥ 等势面','电场线：高电势等势面 → 低电势等势面'],'教材用反证法说明二者一定垂直。'));
});
step(13,'回顾本节：UAB=φA−φB，UBA=−UAB；换零电势点不改变电势差；WAB=qUAB；正负号必须按起点终点和电荷符号判断；电压通常指电势差大小 |UAB|；同一等势面上移动电荷不做功。下面到实验台亲手拖动验证。',(S,u)=>{
 pdWipe(S,u);
 const cards=[
  ['定义','UAB = φA − φB','UBA = −UAB'],
  ['零点','各点 φ 会改变','两点差值不变'],
  ['做功','WAB = qUAB','q、U 都带符号'],
  ['电压大小','|UAB|','报告“多大”时取绝对值'],
  ['等势面','同一面上 U=0','移动电荷不做功'],
  ['方向关系','电场线 ⊥ 等势面','高电势 → 低电势']
 ];
 const pos=[[176,116],[504,116],[176,246],[504,246],[176,376],[504,376]];
 cards.forEach((c,i)=>{
  add(S,seg(u,.08+i*.07,.26+i*.07),'sum12'+i,pdCard(pos[i][0],pos[i][1],288,88,c,'本节第 '+(i+1)+' 个核心结论。'));
 });
 add(S,seg(u,.66,.88),'go12',pdText(340,493,'到实验台：拖动 A、B 和 q，换正负、换零点，核对 U、q、W','th','重点验证：零点只改电势读数，不改电势差。'));
 add(S,seg(u,.88,1),'tiny12',pdText(340,522,'实验台读数用科学记数法显示，单位分别为 V、C、J','ts','把 q 准确放到 B 时，W(A→当前) 就等于完整移动的 WAB。'));
});

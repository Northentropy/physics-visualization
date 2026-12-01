/* 电容器的电容 · 分步导览。平行板、电场线、电荷符号和电路均为教材概念示意。 */
registerType('capPlates',(it,T,o,tp)=>{
 const xL=it.cx-it.gap/2,xR=it.cx+it.gap/2,offY=it.offY||0,th=9;
 const y0L=it.cy-it.len/2-offY/2,y1L=it.cy+it.len/2-offY/2,y0R=it.cy-it.len/2+offY/2,y1R=it.cy+it.len/2+offY/2;
 const qf=Math.max(0,Math.min(1,it.qf??0)),ff=Math.max(0,Math.min(1,it.field??qf));
 const eps=it.epsFill??0,inside=it.gap>=52;
 const ov0=Math.max(y0L,y0R),ov1=Math.min(y1L,y1R),ovLen=Math.max(0,ov1-ov0);
 let s=`<g${o}${tp}>`;
 if(eps>0&&ovLen>8)s+=`<rect x="${xL+th/2}" y="${ov0+4}" width="${Math.max(2,it.gap-th)}" height="${Math.max(2,ovLen-8)}" rx="5" fill="#d97706" opacity="${.08+.16*eps}" stroke="#d97706" stroke-width="1" stroke-dasharray="5 5"/>`;
 s+=`<rect x="${xL-th/2}" y="${y0L}" width="${th}" height="${it.len}" rx="4" fill="#dc2626" opacity=".22" stroke="#dc2626" stroke-width="2"/>`;
 s+=`<rect x="${xR-th/2}" y="${y0R}" width="${th}" height="${it.len}" rx="4" fill="#2563eb" opacity=".2" stroke="#2563eb" stroke-width="2"/>`;
 const n=8,font=10+4*qf,signOp=qf<.025?0:.12+.82*qf;
 for(let i=0;i<n;i++){
  const yL=y0L+it.len*(i+1)/(n+1),yR=y0R+it.len*(i+1)/(n+1);
  s+=`<text x="${inside?xL+9:xL-11}" y="${yL}" text-anchor="middle" dominant-baseline="central" font-size="${font}" font-weight="700" fill="#dc2626" opacity="${signOp}">+</text>`;
  s+=`<text x="${inside?xR-9:xR+11}" y="${yR}" text-anchor="middle" dominant-baseline="central" font-size="${font}" font-weight="700" fill="#2563eb" opacity="${signOp}">−</text>`;
 }
 if(ff>.025&&ovLen>14){
  const nn=1+Math.round(4*ff),a=.18+.58*ff;
  for(let j=0;j<nn;j++){
   const y=ov0+ovLen*.18+(nn===1?ovLen*.32:ovLen*.64*j/(nn-1));
   s+=`<line x1="${xL+13}" y1="${y}" x2="${xR-16}" y2="${y}" stroke="#0891b2" stroke-width="${1.7+1.2*ff}" opacity="${a}" stroke-linecap="round"/>${fieldArrowHead(xR-15,y,0,'#0891b2',5+2*ff)}`;
  }
 }
 if(it.labelL)s+=T(xL,y0L-16,it.labelL,'ts');
 if(it.labelR)s+=T(xR,y0R-16,it.labelR,'ts');
 return s+'</g>';
});
registerType('capBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-10,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${it.maxw}" height="${it.h}" rx="5" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${it.x}" y="${it.y}" width="${it.maxw*Math.max(0,Math.min(1,it.frac))}" height="${it.h}" rx="5" fill="${it.color}"/>${T(it.x+it.maxw+9,it.y+it.h/2,it.value,'tm','start')}</g>`);
registerType('waterTank',(it,T,o,tp)=>{
 const x0=it.x-it.w/2,y0=it.y-it.h/2,wh=it.h*Math.max(0,Math.min(1,it.level)),wy=y0+it.h-wh;
 return `<g${o}${tp}><rect x="${x0+4}" y="${wy}" width="${it.w-8}" height="${wh}" fill="#0891b2" opacity=".2"/><line x1="${x0+4}" y1="${wy}" x2="${x0+it.w-4}" y2="${wy}" stroke="#0891b2" stroke-width="2.2"/><polyline points="${x0},${y0} ${x0},${y0+it.h} ${x0+it.w},${y0+it.h} ${x0+it.w},${y0}" fill="none" stroke="#0891b2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
});
registerType('electroMeter',(it,T,o,tp)=>{
 const ang=(-58+116*Math.max(0,Math.min(1,it.frac)))*Math.PI/180,x2=it.x+Math.cos(ang)*29,y2=it.y+Math.sin(ang)*29;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="34" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${it.x-24} ${it.y+14} A28 28 0 0 1 ${it.x+24} ${it.y+14}" fill="none" stroke="var(--muted)" stroke-width="1.4"/><line x1="${it.x}" y1="${it.y+8}" x2="${x2}" y2="${y2}" stroke="#d97706" stroke-width="3" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y+8}" r="4" fill="#d97706"/>${T(it.x,it.y+48,'静电计','ts')}</g>`;
},{centered:true});
registerType('spdt',(it,T,o,tp)=>{
 const x=it.x,y=it.y,c1x=x-42,c1y=y-25,c2x=x-42,c2y=y+25,cx=x+8,cyy=y;
 const end=it.pos===1?[c1x+5,c1y]:it.pos===2?[c1x+5,c2y]:[cx-28,cyy-34];
 return `<g${o}${tp}><circle cx="${c1x}" cy="${c1y}" r="4" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/><circle cx="${c2x}" cy="${c2y}" r="4" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/><circle cx="${cx}" cy="${cyy}" r="4" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/><line x1="${cx}" y1="${cyy}" x2="${end[0]}" y2="${end[1]}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>${T(c1x-9,c1y,'1','ts','end')}${T(c2x-9,c2y,'2','ts','end')}</g>`;
},{centered:true});

const CPOS='#dc2626',CNEG='#2563eb',CFIELD='#0891b2',CFORCE='#ea580c',CGREEN='#059669',CPURPLE='#7c3aed',CGRAY='#64748b',CAMBER='#d97706',CCYAN='#0891b2';
const cWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const cText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const cCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const cArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.2,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const cLines=(lines,color,width=2.4,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'fieldLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const cCap=(cx,cy,gap,len,qf,field,epsFill=0,tip='平行板电容器示意。',offY=0)=>({type:'capPlates',cx,cy,gap,len,qf,field,epsFill,tip,offY});
const cBar=(x,y,maxw,frac,color,label,value,tip)=>({type:'capBar',x,y,maxw,h:16,frac,color,label,value,tip});
const cMeter=(x,y,frac,tip='静电计指针偏角越大，表示两极板间电势差越大。')=>({type:'electroMeter',x,y,frac,tip});
const cWires=(lines,tip='导线连接电路。这里忽略导线电阻。')=>wires(lines,0,0,680,540,tip);
function flowDotsVis(S,u,prefix,path,n,color,cycles,tip,vis){
 if(vis<=.015){for(let i=0;i<n;i++)delete S[prefix+i];return}
 flowDots(S,u,prefix,path,n,color,cycles,tip);
 for(let i=0;i<n;i++)if(S[prefix+i])S[prefix+i].op*=clamp(vis);
}

function circuitBase(pos){
 const common=[[[90,201],[90,105],[163,105]],[[213,130],[265,130]],[[337,130],[382,130],[382,220],[455,220]],[[90,299],[90,350],[620,350],[620,220],[545,220]]];
 if(pos===2)common.push([[163,155],[145,155],[145,350]]);
 return cWires(common,'充电时开关接 1，放电时开关接 2。电容器两块极板分别接入电路，没有短接。');
}
const chargePath=[[90,105],[163,105],[168,105],[213,130],[265,130],[275,130],[283,119],[295,141],[307,119],[319,141],[327,130],[337,130],[382,130],[382,220],[455,220]];
const chargeReturnPath=[[545,220],[620,220],[620,350],[90,350],[90,299]];
const dischargePath=[[455,220],[382,220],[382,130],[337,130],[327,130],[319,141],[307,119],[295,141],[283,119],[275,130],[265,130],[213,130],[168,155],[163,155],[145,155],[145,350],[620,350],[620,220],[545,220]];

chapter('1 · 构造与充放电');
step(13,'电容器是储存电荷和电能的元件。两个相距很近又彼此绝缘的导体就可以看成电容器；最简单的平行板电容器由两块金属极板和中间的电介质组成，空气也是一种电介质。',(S,u)=>{
 cWipe(S,u);
 add(S,seg(u,.05,.2),'tank1',cCard(155,225,220,220,['水容器','水越多，水面越高','“装水本领”','要看水量与液面的关系'],'用水容器作类比，帮助理解“储存本领”；它不是电容的定义。'));
 add(S,seg(u,.2,.38),'cap1',cCap(455,225,92,210,0,0,.35,'两块平行金属板中间夹一层绝缘电介质，组成平行板电容器。'));
 add(S,seg(u,.3,.46),'plateL1',cText(392,94,'金属极板','tm','一块极板。两块极板彼此绝缘。'));
 add(S,seg(u,.3,.46),'plateR1',cText(520,94,'金属极板','tm','另一块极板。'));
 add(S,seg(u,.42,.56),'diel1',cText(505,350,'电介质','tm','极板间的绝缘物质；空气也是一种电介质。'));
 add(S,seg(u,.48,.62),'dline1',cLines([[[500,336],[488,310]]],CGRAY,1.8,'标签指向极板间的电介质。',false,false));
 add(S,seg(u,.58,.78),'def1',cCard(340,430,590,86,['任何两个彼此绝缘又相距很近的导体','都可以看成一个电容器','中间不导电，电荷才能分别留在两块极板上'],'“彼此绝缘”和“相距很近”都很重要。'));
 add(S,seg(u,.8,.94),'q1',cText(340,508,'它怎样“装进”和“倒出”电荷？','th','下一步看充电过程。'));
});
step(13,'把开关接到 1，电源给电容器充电。常规电流从电源正极流向电容器的正极板；同时电流从电容器的负极板流向电源的负极。随着极板间电势差增大，充电电流逐渐减小到 0，两板最终带等量异种电荷。',(S,u)=>{
 cWipe(S,u);
 const p=seg(u,.22,.88),qf=.05+.95*E(p),ifrac=1-E(p);
 add(S,seg(u,.04,.18),'cw2',circuitBase(1));
 add(S,seg(u,.1,.24),'bat2',battery(90,250,'直流电源。长划线一端是正极，短划线一端是负极。'));
 add(S,seg(u,.12,.26),'bp2',cText(66,236,'+','th','电源正极。'));
 add(S,seg(u,.12,.26),'bn2',cText(66,264,'−','th','电源负极。'));
 add(S,seg(u,.12,.26),'sw2',{type:'spdt',x:205,y:130,pos:1,tip:'单刀双掷开关。接 1 时电源给电容器充电。'});
 add(S,seg(u,.14,.28),'res2',resistor(301,130,false,'R','电阻限制充电电流。'));
 add(S,seg(u,.16,.3),'cap2',cCap(500,220,90,184,qf,qf,.25,'充电中的平行板电容器。左板带正电，右板带负电。'));
 add(S,seg(u,.2,.38),'arrin2',cArrow(118,88,260,88,CAMBER,'充电电流','常规电流方向：电源正极 → 正极板。',-48,-16,3.2));
 add(S,seg(u,.24,.42),'arrout2',cArrow(540,365,335,365,CAMBER,'','负极板一侧的常规电流回到电源负极。',0,17,3.2));
 flowDotsVis(S,seg(u,.28,.92),'cf2',chargePath,5,CCYAN,.8,'圆点表示常规电流方向，不表示电子本身。圆点越稀，表示电流越小。',ifrac);
 flowDotsVis(S,seg(u,.28,.92),'cr2',chargeReturnPath,4,CCYAN,.8,'圆点表示常规电流方向，不表示电子本身。',ifrac);
 del(S,seg(u,.78,.92),'arrin2');
 del(S,seg(u,.78,.92),'arrout2');
 add(S,seg(u,.5,.66),'ubar2',cBar(175,443,160,qf,CPURPLE,'U',Math.round(qf*100)+'%','两极板间电势差随充电逐渐增大。'));
 add(S,seg(u,.58,.74),'ibar2',cBar(175,479,160,ifrac,CAMBER,'I',Math.round(ifrac*100)+'%','充电电流逐渐减小，最后为 0。'));
 add(S,seg(u,.72,.9),'sum2',cCard(505,440,270,96,['充满后','Q 与 −Q 等量异种','电场和能量储存在电容器中'],'这里 Q 指一个极板所带电荷量的绝对值。'));
});
step(13,'即使断开电源，两块极板上的等量异种电荷也因相互吸引而保存在电容器中。把开关接到 2，电容器通过电阻放电：电流方向与充电时相反，Q、U、电场强度和电流都逐渐减小到 0，储存的能量通过电流做功转化出去。',(S,u)=>{
 cWipe(S,u);
 const p=seg(u,.22,.88),qf=1-E(p),ifrac=1-E(p);
 add(S,seg(u,.04,.18),'cw3',circuitBase(2));
 add(S,seg(u,.1,.24),'bat3',battery(90,250,'此时电源正极支路断开，电容器经电阻形成放电回路。'));
 add(S,seg(u,.12,.26),'bp3',cText(66,236,'+','th','电源正极。放电时此支路断开。'));
 add(S,seg(u,.12,.26),'bn3',cText(66,264,'−','th','电源负极。'));
 add(S,seg(u,.12,.26),'sw3',{type:'spdt',x:205,y:130,pos:2,tip:'开关接 2 时，电容器通过电阻放电。'});
 add(S,seg(u,.14,.28),'res3',resistor(301,130,false,'R','放电电流通过电阻，电容器储存的能量在这里转化。'));
 add(S,seg(u,.16,.3),'cap3',cCap(500,220,90,184,qf,qf,.25,'放电中的电容器。正负电荷等量，随放电逐渐中和。'));
 add(S,seg(u,.2,.38),'arrdis3',cArrow(338,105,145,105,CAMBER,'放电电流','放电时常规电流从正极板经电阻流向负极板。',-60,-16,3.2));
 flowDotsVis(S,seg(u,.28,.92),'df3',dischargePath,6,CCYAN,.8,'圆点表示常规电流方向，不表示电子本身。',ifrac);
 del(S,seg(u,.78,.92),'arrdis3');
 add(S,seg(u,.46,.62),'ubar3',cBar(175,430,160,qf,CPURPLE,'U',Math.round(qf*100)+'%','放电时极板间电势差逐渐减小到 0。'));
 add(S,seg(u,.54,.7),'ibar3',cBar(175,466,160,ifrac,CAMBER,'I',Math.round(ifrac*100)+'%','放电电流也逐渐减小到 0。'));
 add(S,seg(u,.66,.84),'energy3',cCard(505,443,270,94,['能量转化','电容器储存的能量','通过电流做功转给电路'],'教材强调：充电储存能量，放电释放能量。'));
 add(S,seg(u,.86,1),'end3',cText(340,515,'最后 Q=0，U=0，极板间电场也为 0','tm','这些是放电完成后的稳定状态，不是“无定义”。'));
});

chapter('2 · 电容的定义与单位');
step(13,'教材演示把已充电电容器 A 与一个相同但不带电的电容器 B 并联，电压表示数变为原来的一半；让 B 放电后再并联，又减少一半。可见同一个电容器的电荷量 Q 与电势差 U 成正比，Q/U 是不变的。',(S,u)=>{
 cWipe(S,u);
 const mix=seg(u,.38,.68);
 add(S,seg(u,.06,.2),'before4',cCard(170,88,250,70,['先给 A 充电','B 相同且不带电','电压表读数为 U'],'教材图 10.4-4 的演示。'));
 const mixE=E(mix),qfa=1-.5*mixE,qfb=.5*mixE;
 add(S,seg(u,.28,.44),'conn4',cLines([[[209,245],[178,245],[178,145],[428,145],[428,245],[459,245]],[[281,286],[320,286],[320,380],[570,380],[570,286],[531,286]]],CGRAY,2.5,'把 A、B 并联。上方导线连接两块正极板，下方导线连接两块负极板，没有把正负极板短接。'));
 add(S,seg(u,.16,.34),'capA4',cCap(245,245,72,150,qfa,.75*qfa,.15,'电容器 A。并联后它保留原来约一半的电荷。'));
 add(S,seg(u,.16,.34),'capB4',cCap(495,245,72,150,qfb,.75*qfb,.15,'相同电容器 B，开始不带电；并联后分得约一半电荷。'));
 add(S,seg(u,.34,.52),'share4',cArrow(270,178,420,178,CAMBER,'电荷重新分配','并联后电荷在相同电容器间重新分配，总电荷量不变。',-72,-18,3.2));
 add(S,seg(u,.38,.54),'sign4a',cText(209,154,'正极板相连','tiny','两根导线分别连接同类极板。'));
 add(S,seg(u,.42,.58),'sign4b',cText(420,354,'负极板相连','tiny','下方导线连接两块负极板。'));
 const h1=120*E(mix),h2=60*E(mix);
 add(S,seg(u,.42,.6),'voltA4',cBar(125,392,170,.72-h2/170,CPURPLE,'A 的 U',mix<.5?'U':'约 U/2','并联后电压表示数约为原来的一半。'));
 add(S,seg(u,.52,.7),'voltB4',cBar(425,392,170,h2/170,CPURPLE,'B 的 U',mix<.5?'0':'约 U/2','相同电容器并联后达到相同电势差。'));
 add(S,seg(u,.7,.9),'concl4',cCard(340,475,590,76,['Q 变为原来的一半 → U 也变为原来的一半','所以同一个电容器：Q / U 保持不变','这个比值反映储存电荷的本领'],'这里说的是一个极板所带电荷量的绝对值。'));
});
step(13,'电容器所带电荷量 Q 与两极板间电势差 U 之比叫作电容器的电容：C=Q/U。它在数值上等于使两极板间电势差为 1 V 时电容器需要带的电荷量。不同电容器，这个比值一般不同。',(S,u)=>{
 cWipe(S,u);
 add(S,seg(u,.05,.22),'formula5',cCard(340,84,390,76,['电容定义','C = Q / U','Q 是一个极板电荷量的绝对值'],'电容不是“装进去的电荷量”本身，而是 Q 与 U 的比值。'));
 const fill=seg(u,.28,.58);
 add(S,seg(u,.18,.34),'cupA5',{type:'waterTank',x:170,y:308,w:120,h:185,level:.38*fill,tip:'窄容器。达到同样液面时，水的体积较小。'});
 add(S,seg(u,.18,.34),'cupB5',{type:'waterTank',x:500,y:308,w:180,h:185,level:.38*fill,tip:'宽容器。达到同样液面时，水的体积较大。'});
 add(S,seg(u,.32,.48),'lvl5',cLines([[[96,330],[244,330]],[[396,330],[604,330]]],CAMBER,1.8,'两个容器液面高度相同。',true));
 add(S,seg(u,.42,.58),'lvltxt5',cText(340,321,'同样升高到同一“水面”','tm','类比：同样达到 1 V，电容大的电容器需要更多电荷。'));
 add(S,seg(u,.56,.74),'cmp5',cCard(170,455,250,84,['窄容器','同样液面上升','需要的水少'],'类比小电容。'));
 add(S,seg(u,.62,.8),'cmp6',cCard(510,455,250,84,['宽容器','同样液面上升','需要的水多'],'类比大电容。'));
 add(S,seg(u,.8,.96),'warn5',cText(340,516,'类比只帮助理解“比值”；电容不由 Q、U 单独大小决定，而由电容器本身决定','ts','这一点下一步用单位继续看。'));
});
step(13,'国际单位制中，电容单位是法拉，符号 F。1 F 表示电势差为 1 V 时所带电荷量为 1 C。常用单位还有微法 μF 和皮法 pF：1 μF=10⁻⁶ F，1 pF=10⁻¹² F。外加电压不能超过击穿电压；外壳标注的是较低的工作电压，也叫额定电压。',(S,u)=>{
 cWipe(S,u);
 add(S,seg(u,.05,.22),'unit6',cCard(340,82,440,72,['1 F = 1 C / 1 V','1 μF = 10⁻⁶ F','1 pF = 10⁻¹² F'],'法拉是很大的单位，实际常用微法和皮法。'));
 add(S,seg(u,.2,.38),'capcase6',cCap(190,275,54,118,.85,.7,.45,'电容器外壳示意。'));
 add(S,seg(u,.3,.46),'label6',cCard(190,408,210,82,['外壳常见标注','47 μF','额定电压 25 V'],'额定电压是允许长期工作的电压，不是击穿电压。'));
 const x0=385,x1=622,y=270;
 add(S,seg(u,.28,.44),'axis6',cLines([[[x0,y],[x1,y]]],CGRAY,2.4,'电压安全数轴。向右电压增大。'));
 add(S,seg(u,.38,.54),'safe6',cLines([[[x0,y],[500,y]]],CGREEN,7,'绿色粗线段表示不超过额定电压的安全工作区。'));
 add(S,seg(u,.44,.58),'safet6',cText(443,y-22,'安全区','tm','不超过额定电压的工作范围。'));
 add(S,seg(u,.48,.64),'rated6',cLines([[[500,y-28],[500,y+28]]],CAMBER,3.2,'额定电压位置。'));
 add(S,seg(u,.52,.68),'ratedt6',cText(500,y+48,'额定电压','tm','电容器外壳标的是工作电压，也称额定电压。'));
 add(S,seg(u,.62,.78),'break6',cLines([[[590,y-30],[590,y+30]]],CPOS,3.6,'击穿电压位置。'));
 add(S,seg(u,.66,.82),'breakt6',cText(590,y+48,'击穿电压','tm','超过此限度，电介质会被击穿，电容器损坏。'));
 add(S,seg(u,.82,.96),'safeTxt6',cCard(340,480,575,72,['使用时工作电压不要超过额定电压','额定电压 < 击穿电压','超过击穿电压：电介质被击穿，电容器损坏'],'本页不模拟击穿过程。'));
});

chapter('3 · 平行板电容由什么决定');
step(13,'怎样研究平行板电容器的电容由哪些因素决定？教材用静电计测量已经充电的电容器两极板间电势差：保持 Q 不变，每次只改变一个因素；若 U 改变，就由 C=Q/U 判断 C 的改变。这是控制变量法。',(S,u)=>{
 cWipe(S,u);
 add(S,seg(u,.05,.2),'cap7',cCap(270,225,78,180,.9,.75,.1,'已充电的平行板电容器。实验中先断开电源，理想情况下 Q 不变。'));
 add(S,seg(u,.14,.28),'m7',cMeter(520,220,.42));
 add(S,seg(u,.2,.34),'lead7a',cLines([[[309,225],[340,225],[340,220],[486,220]]],CGRAY,2.5,'静电计金属球与一块极板相连。'));
 add(S,seg(u,.2,.34),'lead7b',cLines([[[231,225],[205,225],[205,355],[520,355],[520,254]]],CGRAY,2.5,'静电计外壳与另一块极板相连（或同时接地）。'));
 add(S,seg(u,.36,.52),'qfixed7',cCard(170,420,270,90,['关键前提','已充电后断开电源','Q 不变（理想无漏电）'],'若一直接着电源，稳定后不变的将是 U，而不是 Q。'));
 add(S,seg(u,.5,.68),'logic7',cCard(510,430,285,102,['由指针看 U 的变化','Q 不变时','U 变大 → C 变小','U 变小 → C 变大'],'依据是 C=Q/U。'));
 add(S,seg(u,.72,.9),'ctrl7',cText(340,507,'每次只改一个量：S、d 或电介质，其余保持不变','th','这是接下来三个实验的共同方法。'));
});
step(13,'保持 Q 和板间距离 d 不变，减小两极板的正对面积 S。静电计指针偏角变大，说明 U 增大；由 C=Q/U 可知 C 减小。反之，增大正对面积，电容增大。平行板电容器的电容与正对面积 S 成正比。',(S,u)=>{
 cWipe(S,u);
 const p=E(seg(u,.2,.58)),len=190,offY=95*p,uf=.35/(1-.5*p),cf=.7*(1-.5*p);
 add(S,seg(u,.05,.18),'q8',cCard(105,72,190,58,['保持不变','Q 不变 · d 不变'],'本实验先充电后断开电源，理想情况下 Q 不变。'));
 add(S,seg(u,.12,.26),'cap8',cCap(250,235,72,len,.95,.8,.1,'极板沿板面方向错开后，正对面积变小。极板本身大小不变，重叠部分变小。',offY));
 add(S,seg(u,.3,.48),'slide8',cArrow(310,130,310,185,CFORCE,'错开极板','一块极板沿板面方向向下错开，正对面积 S 减小。箭头方向与极板移动方向一致。',16,10,3.2));
 add(S,seg(u,.36,.5),'lead8a',cLines([[[286,235],[330,235],[330,180],[486,180]]],CGRAY,2.2,'静电计金属球与一块极板相连。'));
 add(S,seg(u,.36,.5),'lead8b',cLines([[[214,235],[190,235],[190,350],[520,350],[520,214]]],CGRAY,2.2,'静电计外壳与另一块极板相连。'));
 add(S,seg(u,.44,.62),'m8',cMeter(520,180,uf,'静电计指针偏角随 U 增大而变大。'));
 add(S,seg(u,.52,.7),'sbar8',cBar(160,430,200,.8*(1-.5*p),CGREEN,'正对面积 S',p<.5?'大':'小','保持 d 不变，只改变 S。'));
 add(S,seg(u,.6,.78),'ubar8',cBar(445,430,180,uf,CPURPLE,'电势差 U',p<.5?'较小':'变大','Q 不变时，U 增大说明 C 减小。'));
 add(S,seg(u,.68,.86),'cbar8',cBar(445,468,180,cf,CAMBER,'电容 C',p<.5?'较大':'变小','电容与正对面积 S 成正比。'));
 add(S,seg(u,.84,1),'rule8',cText(340,514,'S 增大 → C 增大；S 减小 → C 减小','th','这是在 Q、d 不变条件下，由静电计指针变化定性判断得到的结论。'));
});
step(13,'保持 Q 和正对面积 S 不变，增大两极板间距离 d。静电计指针偏角变大，说明 U 增大，C 减小。反之，减小距离，电容增大。理论关系表明，平行板电容器的电容与距离 d 成反比。',(S,u)=>{
 cWipe(S,u);
 const p=E(seg(u,.18,.58)),gap=60+60*p,uf=.4*(1+p),cf=.8-.4*p;
 add(S,seg(u,.05,.18),'q9',cCard(170,72,260,58,['保持不变','Q 不变 · S 不变'],'本实验仍先充电后断开电源。'));
 add(S,seg(u,.12,.26),'cap9',cCap(300,245,gap,176,.95,.78,.1,'板间距离逐渐增大。动画中右板向右平移，极板面积不变。'));
 const xL9=300-gap/2,xR9=300+gap/2;
 add(S,seg(u,.3,.48),'move9',cArrow(368,132,438,132,CFORCE,'增大 d','右板向右移动，板间距离增大。箭头方向和移动方向一致。',-88,-15,3.2));
 add(S,seg(u,.38,.52),'lead9a',cLines([[[xR9,245],[410,245],[410,190],[521,190]]],CGRAY,2.2,'静电计金属球与一块极板相连。'));
 add(S,seg(u,.38,.52),'lead9b',cLines([[[xL9,245],[210,245],[210,350],[555,350],[555,224]]],CGRAY,2.2,'静电计外壳与另一块极板相连。'));
 add(S,seg(u,.44,.58),'dim9',cLines([[[xL9,338],[xR9,338]],[[xL9,332],[xL9,344]],[[xR9,332],[xR9,344]]],CGRAY,1.8,'这条线段的长度表示两极板间距 d。'));
 add(S,seg(u,.46,.64),'dlabel9',cText(300,361,'d','th','两板间距。'));
 add(S,seg(u,.46,.64),'m9',cMeter(555,190,uf,'静电计指针偏角随 U 增大而变大。'));
 add(S,seg(u,.52,.7),'dbar9',cBar(160,430,200,.4+.4*p,CFORCE,'板间距离 d',p<.5?'小':'大','保持距离之外的条件不变。'));
 add(S,seg(u,.6,.78),'ubar9',cBar(445,430,180,uf,CPURPLE,'电势差 U',p<.5?'较小':'变大','Q 不变时，U 与 d 同步增大。'));
 add(S,seg(u,.68,.86),'cbar9',cBar(445,468,180,cf,CAMBER,'电容 C',p<.5?'较大':'变小','电容与板间距离 d 成反比。'));
 add(S,seg(u,.84,1),'rule9',cText(340,514,'d 增大 → C 减小；d 减小 → C 增大','th','注意：这里仍是 Q 不变的实验条件。'));
});
step(13,'保持 Q、S、d 都不变，把电介质插入两极板之间。静电计指针偏角变小，说明 U 减小，C 增大。理论分析给出 C=εrS/(4πkd)，其中 εr 是电介质的相对介电常数；两极板之间充满同一种电介质后，电容变为真空时的 εr 倍。',(S,u)=>{
 cWipe(S,u);
 const p=E(seg(u,.2,.62)),eps=p,uf=.6-.3*p,cf=.45+.45*p;
 add(S,seg(u,.05,.18),'q10',cCard(170,72,260,58,['保持不变','Q、S、d 都不变'],'只改变两极板间的电介质。'));
 add(S,seg(u,.12,.26),'cap10',cCap(290,235,86,178,.95,.78*(uf/.6),eps,'有机玻璃板等电介质插入后，电容增大。'));
 const dy=-130+130*p;
 add(S,seg(u,.18,.5),'insert10',{type:'plateBlock',x:255,y:120+dy,w:70,h:38,fill:'#d97706',label:'电介质',tip:'橙色块表示正在插入的电介质，例如有机玻璃板。'});
 add(S,seg(u,.25,.45),'move10',cArrow(290,75,290,112+dy*.25,CFORCE,'插入','电介质插入两极板之间。',18,-8,3.2));
 add(S,seg(u,.38,.52),'lead10a',cLines([[[333,235],[380,235],[380,185],[511,185]]],CGRAY,2.2,'静电计金属球与一块极板相连。'));
 add(S,seg(u,.38,.52),'lead10b',cLines([[[247,235],[220,235],[220,350],[545,350],[545,219]]],CGRAY,2.2,'静电计外壳与另一块极板相连。'));
 del(S,seg(u,.68,.82),'insert10');
 del(S,seg(u,.68,.82),'move10');
 add(S,seg(u,.46,.64),'m10',cMeter(545,185,uf,'静电计指针偏角随 U 减小而变小。'));
 add(S,seg(u,.52,.7),'ubar10',cBar(160,430,200,uf,CPURPLE,'电势差 U',p<.5?'较大':'变小','Q 不变时，插入电介质使 U 减小。'));
 add(S,seg(u,.6,.78),'cbar10',cBar(445,430,180,cf,CAMBER,'电容 C',p<.5?'较小':'变大','插入电介质使电容增大。'));
 add(S,seg(u,.68,.86),'formula10',cCard(340,480,520,60,['C = εrS / (4πkd)','εr：相对介电常数，k：静电力常量'],'真空或空气近似 εr=1；充满同种介质时，电容变为真空时的 εr 倍。'));
 add(S,seg(u,.86,1),'sum10',cText(340,520,'S 大 → C 大；d 大 → C 小；插入电介质 → C 大','th','这是平行板电容器的核心定性结论。'));
});
step(13,'最容易出错的是混淆两种电路状态。充电后仍接电源，稳定后 U 由电源保持不变，改变 C 时 Q=CU 跟着变；充电后断开电源，理想情况下 Q 不变，改变 C 时 U=Q/C 跟着变。先判断哪个量不变，再讨论其他量。',(S,u)=>{
 cWipe(S,u);
 add(S,seg(u,.05,.18),'title11',cCard(340,62,520,58,['先问一句','电容器还接在电源上吗？'],'这是分析平行板电容器动态问题的第一步。'));
 add(S,seg(u,.14,.3),'connIcon11',battery(145,178,'保持连接电源时，理想电源维持两极板间电压不变。'));
 add(S,seg(u,.16,.32),'capA11',cCap(245,195,64,130,.9,.75,.15,'仍接电源的电容器。'));
 add(S,seg(u,.24,.4),'wireA11',cLines([[[145,143],[145,112],[190,112],[190,195],[213,195]],[[145,213],[145,292],[300,292],[300,195],[277,195]]],CGRAY,2.3,'电源正极接左极板，负极接右极板；稳定后两极板间电压等于电源电压。'));
 add(S,seg(u,.28,.42),'bp11',cText(132,164,'+','th','电源正极。'));
 add(S,seg(u,.28,.42),'bn11',cText(132,192,'−','th','电源负极。'));
 add(S,seg(u,.34,.52),'caseA11',cCard(190,355,300,112,['保持接电源','U 不变','C 变大 → Q 变大','C 变小 → Q 变小'],'稳定后 Q=CU，U 被电源固定。'));
 add(S,seg(u,.2,.36),'open11',{type:'spdt',x:470,y:148,pos:0,tip:'开关断开电源后，理想电容器没有漏电通路。'});
 add(S,seg(u,.22,.38),'capB11',cCap(540,195,64,130,.9,.75,.15,'断开电源后的电容器。'));
 add(S,seg(u,.3,.44),'wireB11',cLines([[[508,195],[500,195],[500,148],[478,148]],[[428,123],[398,123]]],CGRAY,2.3,'开关处于断开位置，电源支路没有接通；理想情况下极板电荷无处可走。'));
 add(S,seg(u,.36,.48),'openT11',cText(440,100,'断开处','tm','开关没有接通电源，电容器保持所带电荷。'));
 add(S,seg(u,.38,.56),'caseB11',cCard(520,355,300,112,['断开电源','Q 不变','C 变大 → U 变小','C 变小 → U 变大'],'理想无漏电时 Q 无处可走，U=Q/C。'));
 add(S,seg(u,.62,.82),'compare11',cCard(340,463,590,80,['同样增大 d：C 都变小','接电源：U 不变，Q 减小','断开电源：Q 不变，U 增大'],'这也是实验台最重要的探究任务。'));
 add(S,seg(u,.84,1),'warn11',cText(340,516,'先定不变量，再用 C=Q/U；不能只背“d 大 C 小”就判断所有量','th','若断开前没有充电，Q=0，静电计实验无法判断电容变化。'));
});

chapter('4 · 常用电容器与回顾');
step(13,'常用电容器分固定电容器和可变电容器。聚苯乙烯电容器、电解电容器电容固定；电解电容器用很薄的氧化膜作电介质，电容较大。可变电容器转动动片改变两组铝片的正对面积，从而改变电容。超级电容器充电快、储能多、放电功率大、寿命长。',(S,u)=>{
 cWipe(S,u);
 const cards=[
  ['聚苯乙烯电容器','薄膜作电介质','铝箔卷起，电容固定'],
  ['电解电容器','氧化膜很薄','电容较大，常标极性'],
  ['可变电容器','转动动片','改变正对面积 S'],
  ['超级电容器','电化学原理','容量大、充放电快'],
  ['使用限制','看额定电压','不能超过击穿电压'],
  ['核心公式','C = Q/U','平行板：C=εrS/(4πkd)']
 ];
 const pos=[[176,116],[504,116],[176,240],[504,240],[176,364],[504,364]];
 cards.forEach((c,i)=>{
  add(S,seg(u,.06+i*.065,.24+i*.065),'sum12'+i,cCard(pos[i][0],pos[i][1],286,92,c,'本节核心知识与常用电容器。'));
 });
 add(S,seg(u,.74,.92),'go12',cText(340,500,'到实验台：先充放电，再分别锁定 U 或 Q，改变 S、d、电介质','th','特别核对“接电源 U 不变”和“断开电源 Q 不变”的差别。'));
});

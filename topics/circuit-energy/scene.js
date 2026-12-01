/* 电路中的能量转化 · 分步导览。电路元件使用 engine/primitives-electric.js；能量条和电动机为本知识点专用元件。 */
registerType('ceMotor',(it,T,o,tp)=>`<g${o}${tp}>${it.leads===false?'':`<line class="wire" x1="${it.x}" y1="${it.y-36}" x2="${it.x}" y2="${it.y-27}"/><line class="wire" x1="${it.x}" y1="${it.y+27}" x2="${it.x}" y2="${it.y+36}"/>`}<circle cx="${it.x}" cy="${it.y}" r="28" fill="var(--surface1)" stroke="var(--measure)" stroke-width="2.4"/>${T(it.x,it.y,'M','th')}<path d="M${it.x-14} ${it.y+10} q14 -18 28 0" fill="none" stroke="var(--measure)" stroke-width="1.7"/>${T(it.x-42,it.y+31,it.label||'电动机','tm','end')}</g>`,{centered:true});
registerType('ceFan',(it,T,o,tp)=>`<g${o}${tp}><line x1="${it.x-64}" y1="${it.y}" x2="${it.x-8}" y2="${it.y}" stroke="var(--border-emph)" stroke-width="4" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="var(--border-emph)" stroke-width="2"/><path d="M${it.x} ${it.y} q18 -20 27 -4 q-20 4 -27 4" fill="var(--measure)" opacity=".75"/><path d="M${it.x} ${it.y} q20 18 4 27 q-4 -20 -4 -27" fill="var(--measure)" opacity=".75"/><path d="M${it.x} ${it.y} q-18 20 -27 4 q20 -4 27 -4" fill="var(--measure)" opacity=".75"/><path d="M${it.x} ${it.y} q-20 -18 -4 -27 q4 20 4 27" fill="var(--measure)" opacity=".75"/>${it.label?T(it.x,it.y+it.r+20,it.label,'ts'):''}</g>`,{centered:true});
registerType('ceStack',(it,T,o,tp)=>{
 const total=it.total||it.parts.reduce((a,p)=>a+p[0],0)||1;let x=it.x,s=`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(const p of it.parts){const ww=it.w*p[0]/total;if(ww>.12)s+=`<rect x="${x}" y="${it.y}" width="${ww}" height="${it.h}" fill="${p[1]}" opacity=".88"/>`;if(ww>62)s+=T(x+ww/2,it.y+it.h/2,p[2],'ts');x+=ww}
 return s+`</g>`;
});

const CE_ELEC='#7c3aed',CE_HEAT='#ea580c',CE_MECH='#059669',CE_GRAY='#64748b',CE_BLUE='#2563eb',CE_AMBER='#d97706';
const ceWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const ceText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const ceCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const ceArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const ceStack=(x,y,w,h,parts,total,tip)=>({type:'ceStack',x,y,w,h,parts,total,tip});
const ceMotor=(x,y,label,tip,leads=true)=>({type:'ceMotor',x,y,label,tip,leads});
const ceFan=(x,y,r,label,tip)=>({type:'ceFan',x,y,r,label,tip});
const cePath=[[120,70],[500,70],[500,240],[120,240],[120,70]];
function ceCircuitParts(device){
 return{
  wires:wires([[[120,70],[330,70]],[[370,70],[500,70],[500,134]],[[500,206],[500,240],[120,240],[120,205]],[[120,135],[120,70]]],104,54,412,202,'导线把电源、电流表和用电器连成闭合回路。导线电阻忽略。'),
  battery:battery(120,170,'理想直流电源。上端为正极，下端为负极；它在用电器两端形成电压 U。'),
  meter:meter(350,70,'A','电流表串联在电路中，读出通过用电器的电流 I。')
 }
}
function ceAddCircuit(S,u,prefix,device='res',resLabel='R'){
 const c=ceCircuitParts(device);
 add(S,seg(u,.03,.2),prefix+'w',c.wires);
 add(S,seg(u,.1,.28),prefix+'b',c.battery);
 add(S,seg(u,.14,.32),prefix+'bp',ceText(94,153,'+','th','电源正极。常规电流在外电路从这里出发。'));
 add(S,seg(u,.14,.32),prefix+'bn',ceText(94,188,'−','th','电源负极。常规电流在外电路回到这里。'));
 add(S,seg(u,.14,.32),prefix+'a',c.meter);
 if(device==='motor')add(S,seg(u,.2,.4),prefix+'m',ceMotor(500,170,'电动机','电动机不是纯电阻元件。转动时，输入电能大部分转化为机械能，线圈电阻仍会产生内能。'));
 else{
  add(S,seg(u,.2,.4),prefix+'r',resistor(500,170,true,'','纯电阻元件。通过它的电能全部转化为导体的内能。'));
  add(S,seg(u,.24,.42),prefix+'rl',ceText(575,143,resLabel,'tm','这是右侧电阻元件的名称。'));
 }
}

chapter('1 · 电功与电功率');
step(13,'电热水壶通电时电能转化为内能，电动机通电时电能转化为机械能，蓄电池充电时电能转化为化学能。电能转化为其他形式的能，是通过电流做功实现的。本节追问：一份电能进入用电器后，究竟分成哪几部分？',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.22),'src1',ceCard(128,168,150,104,['电源','提供电能','电流做功的入口'],'电源把其他形式的能转化为电能；这里关注电能进入用电器后的去向。'));
 const outs=[[432,82,'电热水壶','电能 → 内能',CE_HEAT],[432,212,'电动机','电能 → 机械能',CE_MECH],[432,342,'蓄电池充电','电能 → 化学能',CE_BLUE]];
 outs.forEach((d,i)=>{
  add(S,seg(u,.18+i*.1,.36+i*.1),'out1'+i,ceCard(d[0],d[1],220,86,[d[2],d[3]],'这些只是能量转化的主要去向，真实用电器还可能有少量其他损耗。'));
  add(S,seg(u,.16+i*.1,.34+i*.1),'arr1'+i,ceArrow(205,168,318,d[1],d[4],'','箭头表示能量转化去向，不表示电流方向。',0,0,3.2));
 });
 add(S,seg(u,.66,.88),'q1',ceCard(340,468,570,82,['共同问题','电流做了多少功？','这些能量按什么比例分配？'],'本节用能量守恒分清“总输入”和“各部分输出”。'));
});
step(13,'教材取一段电路：电荷从左向右定向移动，经过时间 t 时，通过任一截面的电荷量 q=It。若这段电路两端电势差为 U，静电力做功 W=Uq，所以 W=UIt。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.05,.2),'wire2',wires([[[100,170],[580,170]]],88,158,504,24,'一段电路。只看这段导体两端的电压和通过截面的电荷。'));
 add(S,seg(u,.12,.3),'ua2',ceText(100,137,'左端电势较高','tm','电势差 U 指这段电路两端的电势差。'));
 add(S,seg(u,.12,.3),'ub2',ceText(580,137,'右端电势较低','tm','沿常规电流方向，电势降低。'));
 add(S,seg(u,.18,.34),'uarr2',{type:'fieldLines',lines:[[[112,145],[566,145]]],color:CE_ELEC,width:3.2,tip:'这条无箭头线段表示这段电路两端的电势差 U；电势差是标量，不画方向箭头。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.2,.36),'ulab2',ceText(340,122,'电势差 U','tm','电势差是标量；线段只连接两端，不用箭头表示方向。'));
 const p=seg(u,.26,.72),qx=125+430*p;
 add(S,seg(u,.2,.38),'q2',{type:'chargeBall',x:qx,y:170,r:13,q:1,label:'q',tip:'移动电荷 q 是 t 内通过任一截面的总电荷量。',lx:qx,ly:204,halo:true});
 add(S,seg(u,.28,.45),'sec2',ceText(340,218,'q = I t','th','电流 I 表示单位时间通过截面的电荷量。'));
 add(S,seg(u,.46,.66),'wq2',ceCard(185,342,270,96,['电荷量','q = I t','t 内通过任一截面'],'这是电流定义的直接结果。'));
 add(S,seg(u,.58,.78),'wu2',ceCard(495,342,270,96,['静电力做功','W = U q','电势能减少，其他形式能增加'],'电场对定向移动的自由电荷做功。'));
 add(S,seg(u,.76,.94),'wfinal2',ceCard(340,461,520,80,['代入 q = It','W = U q = U I t','电功由 U、I、t 三者乘积决定'],'教材公式：W=UIt。'));
});
step(13,'电流在一段电路中所做的功与通电时间之比叫作电功率。由 P=W/t 得 P=UI：电流做功的功率等于这段电路两端电压与电流的乘积。电功单位是焦耳，电功率单位是瓦特。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.22),'scale3',ceCard(340,82,410,60,['P = W / t','单位时间做多少功'],'电功率是用比值定义的物理量。'));
 const fill=seg(u,.24,.58),levels=Math.floor(8*fill+.001);
 for(let i=0;i<8;i++)add(S,seg(u,.22+i*.035,.31+i*.035),'blk3'+i,{type:'box',x:128+i*54,y:190,w:44,h:44,c:i<levels?'gray':'frame',l1:i<levels?'J':'',tip:'每一个方块表示相等的一份电功。随时间增加，电流持续做功。'});
 add(S,seg(u,.48,.64),'time3',ceArrow(128,258,550,258,CE_GRAY,'时间 t','电流持续通电，电功 W 随时间累积。',-30,25,2.6));
 add(S,seg(u,.62,.8),'div3',ceCard(340,348,500,82,['P = W / t','把 W = UIt 代入','P = UIt / t = UI'],'推导没有对电路性质作限制。'));
 add(S,seg(u,.8,.96),'unit3',ceCard(340,462,560,78,['W：焦耳（J）','P：瓦特（W）','1 W = 1 J/s'],'电压用伏特，电流用安培，时间用秒。'));
});

chapter('2 · 纯电阻与焦耳定律');
step(13,'电流通过电热水器中的电热元件时，电能全部转化为导体的内能。对这种纯电阻元件，电流做的功 W 等于产生的热量 Q，因此 Q=W=UIt。',(S,u)=>{
 ceWipe(S,u);
 ceAddCircuit(S,u,'c4','res','电热元件 R');
 add(S,seg(u,.36,.56),'cf4t',ceText(340,29,'纯电阻电路：电能只走向内能','th','常规电流圆点沿外部电路从电源正极流向负极。'));
 flowDots(S,seg(u,.42,.88),'cf4',cePath,7,'#7F77DD',1.15,'紫色圆点表示常规电流方向；金属中实际移动的是电子，方向相反。');
 add(S,seg(u,.48,.66),'ein4',ceArrow(160,272,485,272,CE_ELEC,'电功 W','能量由电源输入电热元件；箭头表示能量转化方向。',-40,24,3.4));
 add(S,seg(u,.62,.8),'heat4',ceArrow(520,184,562,226,CE_HEAT,'热量 Q','电热元件把输入电能全部转化为内能；箭头向右下方散出，不沿导线方向。',-70,18,3.8));
 for(let i=0;i<3;i++)add(S,seg(u,.66+i*.05,.82+i*.05),'hw4'+i,ceArrow(520+i*18,224,536+i*18,254,CE_HEAT,'','红色短箭头表示热量向周围散出，不沿导线方向。',0,0,2));
 add(S,seg(u,.78,.96),'eq4',ceCard(185,414,290,92,['纯电阻条件','电能全部 → 内能','Q = W = UIt'],'“全部变成热”是下一步推导的关键条件。'));
 add(S,seg(u,.84,1),'eq4b',ceCard(495,414,290,92,['不是永远有','UI = I²R','要看用电器类型'],'电动机中二者通常不相等，后面会看到。'));
});
step(13,'对纯电阻元件还满足欧姆定律 U=IR。把 U=IR 代入 Q=UIt，得到焦耳定律 Q=I²Rt：电流通过导体产生的热量，跟电流的二次方、导体的电阻和通电时间成正比。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.22),'start5',ceCard(340,78,380,60,['Q = U I t','纯电阻：W = Q'],'从上一结论开始。'));
 add(S,seg(u,.2,.4),'ohm5',ceCard(164,196,235,88,['欧姆定律','U = I R','只适用于这段纯电阻'],'这里用欧姆定律替换 U。'));
 add(S,seg(u,.34,.54),'sub5',ceArrow(285,196,382,196,CE_ELEC,'代入','把 U=IR 代入 Q=UIt。',-20,-20,3.2));
 add(S,seg(u,.48,.68),'joule5',ceCard(510,196,260,88,['焦耳定律','Q = I² R t','焦耳由实验直接得到'],'I、R、t 的单位分别是 A、Ω、s，热量单位是 J。'));
 const bars=[[130,338,120,'I 变为 2 倍','Q 变为 4 倍',4],[370,338,120,'R 变为 2 倍','Q 变为 2 倍',2]];
 bars.forEach((b,i)=>{
  add(S,seg(u,.62+i*.08,.78+i*.08),'cmp5'+i,ceCard(b[0]+120,b[1],230,106,[b[3],b[4],'倍数只改变一个量，其余保持不变'],'焦耳定律的比例关系要在控制变量时使用。'));
  add(S,seg(u,.7+i*.08,.86+i*.08),'bar5'+i,ceStack(b[0],b[1]+72,b[2]*b[5]/4,18,[[1,CE_HEAT,'']],1,'热量倍数条长度严格按倍数绘制：左为 4 倍，右为 2 倍。'));
 });
 add(S,seg(u,.84,1),'lim5',ceText(340,500,'适用条件：这里讨论的是电能全部转化为内能的纯电阻元件','ts','焦耳定律的实验关系可用于导体发热；把 UI 与 I²R 等同则只在纯电阻中成立。'));
});
step(13,'因为纯电阻中 W=Q，电功率 P=W/t 也等于发热功率 Q/t，于是 P热=I²R。注意：P=UI 是电流做功的总功率；P热=I²R 是电流通过电阻发热的功率。纯电阻中二者相等，非纯电阻中不能混用。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.22),'head6',ceCard(340,76,470,62,['P = W/t，P热 = Q/t','纯电阻中 W = Q'],'功率是能量转化快慢。'));
 add(S,seg(u,.18,.38),'ui6',ceCard(176,190,270,104,['总电功率','P = UI','电流做功的功率'],'推导 P=UI 时没有限制电路性质。'));
 add(S,seg(u,.3,.5),'ir6',ceCard(504,190,270,104,['发热功率','P热 = I²R','电能转为内能的快慢'],'它只描述发热这一部分。'));
 add(S,seg(u,.46,.62),'bridge6',ceArrow(315,190,365,190,CE_ELEC,'','桥接条件：电能全部转化为内能。',3));
 add(S,seg(u,.5,.66),'bridge6t',ceText(340,292,'纯电阻中：二者相等','tm','只有电能全部转化为内能时，UI 才等于 I²R。'));
 add(S,seg(u,.58,.78),'pure6',ceStack(135,332,410,28,[[1,CE_HEAT,'纯电阻：UI 全部成为 I²R 热功率']],1,'一根完整色条表示：纯电阻输入的电功率全部变为热功率。'));
 add(S,seg(u,.68,.86),'non6',ceStack(135,410,410,28,[[78,CE_MECH,'机械能 78 W'],[22,CE_HEAT,'']],100,'非纯电阻示例：若总输入为 100 W、发热为 22 W，则机械输出为 78 W；条宽严格按 78:22 绘制。'));
 add(S,seg(u,.72,.9),'non6t',ceText(600,424,'内能 22 W','ts','22 W 部分较窄，但按 100 W 总额准确占 22%。标签放在能量条外。'));
 add(S,seg(u,.82,.98),'warn6',ceCard(340,493,570,62,['不能把 P=UI 和 P=I²R 随意互换','先问：电能是不是全部变成热？'],'这是本节最核心的易错点。'));
});

chapter('3 · 电动机中的能量分配');
step(13,'实际电路中常含有电动机。电动机带动风扇转动时，从电源获得的电能一部分转化为机械能，还有一部分因线圈电阻转化为内能。教材写成 P电=P机+P损；若忽略摩擦和空气阻力，只计线圈发热，则 P损=P热。',(S,u)=>{
 ceWipe(S,u);
 ceAddCircuit(S,u,'c7','motor');
 add(S,seg(u,.28,.45),'fan7',ceFan(592,170,34,'风扇','电动机输出机械能，带动风扇转动。'));
 add(S,seg(u,.36,.54),'cf7t',ceText(340,29,'电动机电路：一路电能分成两路','th','圆点仍表示常规电流方向。'));
 flowDots(S,seg(u,.42,.78),'cf7',cePath,7,'#7F77DD',1.1,'紫色圆点表示常规电流方向。');
 add(S,seg(u,.52,.68),'pin7',ceArrow(210,282,490,282,CE_ELEC,'P电 = UI','电动机消耗的总电功率。',-55,24,3.5));
 add(S,seg(u,.64,.8),'pm7',ceArrow(524,170,568,170,CE_MECH,'','机械能沿转轴向风扇输出。',3.5));
 add(S,seg(u,.68,.84),'pm7t',ceText(592,122,'P机：机械能输出','ts','机械能沿转轴输出到风扇。'));
 add(S,seg(u,.7,.86),'ph7',ceArrow(514,202,552,258,CE_HEAT,'P热','线圈电阻发热产生的功率；箭头向右下方散出，不沿导线方向。',28,26,3.5));
 add(S,seg(u,.78,.96),'sum7',ceCard(340,418,560,84,['P电 = P机 + P损','忽略其他损耗：P损 = P热','所以  P电 = P机 + P热'],'能量守恒：输入等于各部分输出之和。'));
});
step(13,'电动机两端电压为 U、通过线圈的电流为 I 时，消耗的电功率仍是 P电=UI；线圈电阻为 R，发热功率仍是 P热=I²R。但转动着的电动机不是纯电阻元件，U 不等于 IR，所以 UI 通常大于 I²R。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.2),'mot8',ceMotor(175,168,'电动机 M','电动机符号。转动时会输出机械能，不能只当线圈电阻看。',false));
 add(S,seg(u,.16,.32),'coil8',ceCard(175,286,190,66,['线圈电阻 R','仍在电动机内部发热'],'这是能量分解示意，不把电动机画成一个可单独外接的电阻。'));
 add(S,seg(u,.28,.46),'input8',ceCard(455,104,310,82,['总输入','P电 = U I','不管是不是纯电阻都成立'],'这里 P电 是电流做功的功率。'));
 add(S,seg(u,.42,.58),'heat8',ceCard(455,220,310,82,['发热部分','P热 = I²R','只算线圈发热'],'焦耳热由实际电流和线圈电阻决定。'));
 add(S,seg(u,.54,.7),'mech8',ceCard(455,336,310,82,['机械输出','P机 = UI − I²R','由能量守恒得到'],'在忽略其他损耗的教材模型中成立。'));
 add(S,seg(u,.68,.86),'warn8',ceCard(340,455,590,82,['转动时：U ≠ IR','不能直接写 I = U/R','UI 与 I²R 通常不相等'],'教材例题正是用给定电流，而不是用 220÷0.4 求电流。'));
});
step(13,'教材例题：一台电动机线圈电阻 0.4 Ω，两端电压 220 V，通过电流 5 A。发热功率 P热=I²R=5²×0.4 W=10 W；消耗电功率 P电=UI=220×5 W=1100 W；对外做功功率 P机=P电−P热=1090 W。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.05,.18),'given9',ceCard(340,66,520,58,['已知：R = 0.4 Ω，U = 220 V，I = 5 A','求：发热功率和对外做功功率'],'数值与教材例题一致。'));
 add(S,seg(u,.16,.34),'heat9',ceCard(176,170,286,102,['发热功率','P热 = I²R','= 5²×0.4 W = 10 W'],'线圈发热功率只有 10 W。'));
 add(S,seg(u,.3,.48),'elec9',ceCard(504,170,286,102,['消耗电功率','P电 = UI','= 220×5 W = 1100 W'],'这是电源输入电动机的总功率。'));
 add(S,seg(u,.46,.66),'mech9',ceCard(340,304,450,82,['P机 = P电 − P热','= 1100 W − 10 W = 1090 W','能量守恒'],'教材答案：发热功率 10 W，对外做功功率 1090 W。'));
 add(S,seg(u,.62,.86),'bar9',ceStack(90,412,500,26,[[1090,CE_MECH,'机械 1090 W'],[10,CE_HEAT,'']],1100,'能量分配条严格按 1090:10 的比例绘制。10 W 段很窄，但不是零。'));
 add(S,seg(u,.66,.9),'lab9a',ceText(338,456,'机械能 1090 W（约 99.1%）','tm','机械功率占绝大部分。'));
 add(S,seg(u,.7,.94),'lab9b',ceText(586,391,'内能 10 W','ts','10 W 段实际宽度约 4.5 px，热量不为零。'));
 add(S,seg(u,.86,1),'check9',ceText(340,506,'验算：1090 W + 10 W = 1100 W，刚好等于 UI','ts','终态数值与能量守恒一致。'));
});
step(13,'把纯电阻和电动机并排比较：P=UI 都表示电流做功的总功率；I²R 都表示电阻发热功率。区别在能量去向：纯电阻中二者相等，电动机中 UI 还要分出机械功率，二者不能混用。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.06,.2),'title10',ceText(340,38,'同一组公式，不同的适用关系','th','比较的关键不是公式外形，而是能量转化类型。'));
 add(S,seg(u,.14,.3),'purebox10',ceCard(176,114,290,74,['纯电阻','电能全部 → 内能','P = UI = I²R'],'例如电热元件；还可用 U=IR。'));
 add(S,seg(u,.14,.3),'motorbox10',ceCard(504,114,290,74,['电动机','电能 → 机械能 + 内能','P电 = P机 + P热'],'转动时不是纯电阻，不能用 U=IR 求工作电流。'));
 add(S,seg(u,.32,.52),'purebar10',ceStack(70,250,220,25,[[1,CE_HEAT,'内能']],1,'纯电阻的能量分配：全部为内能。'));
 add(S,seg(u,.32,.52),'motorbar10',ceStack(370,250,220,25,[[1090,CE_MECH,'机械'],[10,CE_HEAT,'']],1100,'电动机能量分配按教材例题 1090 W 与 10 W 的比例绘制；内能段很窄但不是零。'));
 add(S,seg(u,.42,.58),'motorbar10t',ceText(480,228,'教材例题：内能 10 W（右端窄段）','tiny','橙色段宽严格按 10/1100 绘制，因此只有约 2 px。'));
 add(S,seg(u,.54,.76),'table10a',ceCard(176,367,290,112,['永远分清','UI：总电功率','I²R：发热功率','二者物理含义不同'],'不论元件类型，都要先分清“总输入”和“发热部分”。'));
 add(S,seg(u,.64,.86),'table10b',ceCard(504,367,290,112,['能否相等？','纯电阻：相等','电动机：通常不相等','缺了机械能就违反能量守恒'],'电动机中 P机=UI−I²R（忽略其他损耗）。'));
});

chapter('4 · 额定功率、实际功率与回顾');
step(13,'用电器上标出的规格给出了正常工作时的电压和功率。以教材练习中的定值电阻规格“10 V 4 W”为例：10 V 是正常工作电压，4 W 是对应功率。若把电阻看作不变，R=U²/P=25 Ω；实际接在 8 V 上时，实际功率 P实=U实²/R=2.56 W，而不是仍等于 4 W。',(S,u)=>{
 ceWipe(S,u);
 add(S,seg(u,.05,.2),'spec11',ceCard(340,76,420,64,['定值电阻规格：“10 V  4 W”','正常工作时：U额 = 10 V，P额 = 4 W'],'教材练习使用这种规格数据；这里把它称为额定电压和额定功率。'));
 add(S,seg(u,.2,.38),'r11',ceCard(176,194,286,98,['先求电阻','R = U额² / P额','= 10²/4 Ω = 25 Ω'],'把定值电阻的阻值视为不变。'));
 add(S,seg(u,.36,.54),'actual11',ceCard(504,194,286,98,['实际接 8 V','P实 = U实² / R','= 8²/25 W = 2.56 W'],'实际功率由实际电压决定。'));
 add(S,seg(u,.52,.68),'bars11a',ceText(135,316,'额定 4 W','tm','横条长度按功率数值比例绘制。'));
 add(S,seg(u,.56,.72),'bars11b',ceStack(130,336,320,24,[[1,CE_HEAT,'']],1,'额定功率 4 W 对应完整长度。'));
 add(S,seg(u,.62,.78),'bars11c',ceText(135,398,'实际 2.56 W','tm','8 V 时的实际功率。'));
 add(S,seg(u,.66,.82),'bars11d',ceStack(130,418,204.8,24,[[1,CE_HEAT,'']],1,'实际功率 2.56 W，是 4 W 的 64%；条长按 64% 绘制。'));
 add(S,seg(u,.78,.95),'ratio11',ceCard(340,491,570,64,['P实 / P额 = (U实 / U额)² = 0.8² = 0.64','电阻不变时，功率随电压二次方变化'],'若实际电压等于额定电压，实际功率才等于额定功率。'));
});
step(13,'回顾本节：电流做功 W=UIt，电功率 P=UI；纯电阻中电能全部转化为内能，Q=I²Rt，P热=I²R；电动机中 P电=P机+P热，P机=UI−I²R；UI 是总输入，I²R 是发热部分；额定功率只对应规定工作条件，实际功率看实际电压和电流。下面到实验台亲手分配能量。',(S,u)=>{
 ceWipe(S,u);
 const cards=[
  ['电功','W = UIt','电流做功多少'],
  ['电功率','P = UI','总输入快慢'],
  ['焦耳定律','Q = I²Rt','导体发热多少'],
  ['热功率','P热 = I²R','发热快慢'],
  ['电动机','P电 = P机 + P热','能量守恒分配'],
  ['额定与实际','P实看实际 U、I','额定值只是规定条件']
 ];
 const pos=[[176,104],[504,104],[176,242],[504,242],[176,380],[504,380]];
 cards.forEach((c,i)=>add(S,seg(u,.08+i*.065,.25+i*.065),'sum12'+i,ceCard(pos[i][0],pos[i][1],288,94,c,'本节第 '+(i+1)+' 个核心结论。')));
 add(S,seg(u,.62,.86),'go12',ceText(340,477,'到实验台：先让纯电阻 UI 与 I²R 重合，再切到电动机看能量分叉','th','特别观察：电动机中发热很小并不等于为零。'));
 add(S,seg(u,.86,1),'tiny12',ceText(340,515,'纯电阻 vs 电动机 · 输入、机械输出、内能三条能量线一次看清','ts','任务卡会引导你复现教材例题 1100 W、10 W、1090 W。'));
});

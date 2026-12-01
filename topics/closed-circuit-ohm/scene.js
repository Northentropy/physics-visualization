/* 闭合电路的欧姆定律 · 分步导览。电路元件使用 engine/primitives-electric.js。 */
registerType('ccZone',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="14" fill="${it.color}" opacity=".07" stroke="${it.color}" stroke-width="2" stroke-dasharray="7 5"/>${T(it.x+14,it.y+20,it.label,'ts','start')}</g>`);
registerType('ccBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-10,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${Math.max(1,it.len)}" height="${it.h}" rx="5" fill="${it.color}"/>${it.value?T(it.x+Math.max(1,it.len)+9,it.y+it.h/2,it.value,'tm','start'):''}</g>`);
registerType('ccPlate',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="${it.color}" stroke-width="2"/>${T(it.x,it.y,it.label,'th')}</g>`,{centered:true});

const CC_CUR='#7c3aed',CC_OUT='#2563eb',CC_IN='#d97706',CC_EN='#059669',CC_WARN='#dc2626',CC_GRAY='#64748b',CC_LINE='#0891b2';
const ccWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const ccText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const ccCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const ccArrow=(x1,y1,x2,y2,color,tip,lx=0,ly=0,width=3.2,dash=false,label='')=>({type:'vectorArrow',x1,y1,x2,y2,color,tip,lx,ly,width,dash,label});
const ccLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55)=>({type:'fieldLines',lines,color,width,tip,dash,arrow,arrowAt,x:0,y:0,w:680,h:540});
const ccZone=(x,y,w,h,color,label,tip)=>({type:'ccZone',x,y,w,h,color,label,tip});
const ccBar=(x,y,len,color,label,value,tip)=>({type:'ccBar',x,y,len,h:18,color,label,value,tip});
const ccPlate=(x,y,w,h,label,color,tip)=>({type:'ccPlate',x,y,w,h,label,color,tip});
const ccSimplePath=[[120,145],[120,70],[560,70],[560,216],[560,250],[120,250],[120,215],[120,145]];
const ccModelPath=ccSimplePath;
const ccSimpleWires=tip=>wires([[[120,145],[120,70],[560,70],[560,144]],[[560,216],[560,250],[120,250],[120,215]]],90,45,510,230,tip||'导线把电源和用电器连成闭合回路。这里忽略导线电阻。');
const ccModelWires=tip=>wires([[[120,145],[120,70],[560,70],[560,144]],[[560,216],[560,250],[206,250]],[[134,250],[120,250],[120,215]]],90,45,510,230,tip||'闭合回路中的导线。电源等效为理想电源与内阻串联。');
const ccBattery=(tip='电源。上方长极板是正极，下方短极板是负极。')=>battery(120,180,tip);
const ccExtR=(tip='外电路电阻 R，也就是负载。')=>resistor(560,180,true,'R',tip);
const ccIntR=(tip='内阻 r。这里把真实电源等效为理想电源与电阻 r 串联。')=>resistor(170,250,false,'r',tip);
function ccCurrentArrows(S,u,prefix,inside=true){
 add(S,seg(u,.18,.38),prefix+'a',ccArrow(205,70,330,70,CC_CUR,'外电路中，常规电流从电源正极流向负极。'));
 add(S,seg(u,.28,.48),prefix+'b',ccArrow(560,100,560,138,CC_CUR,'电流自上而下通过外电阻 R。'));
 add(S,seg(u,.38,.58),prefix+'c',ccArrow(340,250,220,250,CC_CUR,'电流沿底部导线从右向左返回电源。'));
 if(inside)add(S,seg(u,.48,.68),prefix+'d',ccArrow(120,207,120,153,CC_CUR,'在电源内部，正电荷被非静电力从负极搬运到正极。'));
}
function ccAddSigns(S,u,prefix,x=120,y=180){
 add(S,seg(u,.12,.3),prefix+'p',ccText(x-36,y-14,'+','th','电源正极。'));
 add(S,seg(u,.12,.3),prefix+'n',ccText(x-36,y+14,'−','th','电源负极。'));
}

chapter('1 · 电源怎样维持电流');
step(13,'由导线、电源和用电器连成闭合电路。用电器和导线组成外电路，电源内部是内电路。紫色箭头表示常规电流方向：在电源外部从正极流向负极，在电源内部从负极回到正极。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.2),'w1',ccSimpleWires());
 add(S,seg(u,.1,.26),'b1',ccBattery());
 add(S,seg(u,.16,.32),'r1',ccExtR('用电器用电阻 R 表示。它和导线一起组成外电路。'));
 ccAddSigns(S,u,'s1');
 add(S,seg(u,.24,.42),'zin1',ccZone(72,126,140,142,CC_IN,'内电路','电源内部是内电路。这个虚线框只是区域标记。'));
 add(S,seg(u,.24,.42),'zout1',ccZone(488,94,142,188,CC_OUT,'外电路','用电器和导线组成外电路。这个虚线框只是区域标记。'));
 ccCurrentArrows(S,u,'ca1');
 flowDots(S,seg(u,.58,1),'f1',ccSimplePath,7,CC_CUR,1,'紫色圆点表示常规电流方向，不表示真实电子。');
 add(S,seg(u,.72,.94),'t1',ccCard(340,425,585,88,['闭合电路','外电路：用电器 + 导线','内电路：电源内部'],'先分清两部分，后面才能分清外电压和内电压。'));
});
step(13,'如果电源内部只有静电力，正电荷会被推向负极，正、负极很快中和，不能维持稳定电流。电源内部存在方向相反的非静电力，它把正电荷从负极搬运到正极，并对电荷做正功。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.22),'case2',ccZone(125,60,285,325,CC_GRAY,'电源内部示意','放大看电源内部。上端为正极，下端为负极。'));
 add(S,seg(u,.12,.3),'p2',ccPlate(275,105,210,34,'正极 +',CC_EN,'正极聚集正电荷，电势较高。'));
 add(S,seg(u,.12,.3),'n2',ccPlate(275,345,210,34,'负极 −',CC_OUT,'负极聚集负电荷，电势较低。'));
 add(S,seg(u,.25,.43),'ef2a',ccArrow(230,145,230,305,CC_WARN,'电源内部的静电场由正极指向负极；正电荷受静电力也指向负极。'));
 add(S,seg(u,.25,.43),'ef2b',ccArrow(320,145,320,305,CC_WARN,'静电力阻碍正电荷向正极移动。'));
 add(S,seg(u,.42,.62),'fn2',ccArrow(275,320,275,145,CC_EN,'非静电力方向与静电力相反，把正电荷从负极搬运到正极。',0,0,4.2));
 add(S,seg(u,.54,.78),'q2',{type:'chargeBall',x:275,y:320-175*seg(u,.54,.95),r:13,q:1,tip:'被搬运的正电荷。位置变化只是示意。',label:'',halo:true});
 add(S,seg(u,.62,.86),'c2',ccCard(535,223,220,230,['两种力','静电力：向负极','非静电力：向正极','非静电力做正功','电势能增加'],'非静电力不是电场力。化学电池中来自化学作用，发电机中来自电磁作用。'));
 add(S,seg(u,.82,1),'note2',ccText(340,505,'金属中实际移动的是电子；教材按正电荷移动方向讨论','ts','方向约定与教材一致。'));
});
step(13,'电源通过非静电力做功，把其他形式的能转化为电势能。电动势 E 等于非静电力做的功 W 与被移动电荷量 q 之比：E=W/q；数值上也等于把 1 C 正电荷从负极移送到正极所做的功。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.22),'bat3',ccBattery('电源把其他形式的能转化为电势能。'));
 add(S,seg(u,.08,.24),'z3',ccZone(72,126,140,142,CC_IN,'电源','非静电力在电源内部做功。'));
 ccAddSigns(S,u,'sg3');
 add(S,seg(u,.22,.42),'wup3',ccArrow(120,215,120,145,CC_EN,'非静电力把正电荷从负极搬运到正极。'));
 add(S,seg(u,.3,.5),'ein3',ccCard(500,120,270,88,['其他形式的能','化学能 / 机械能','↓ 非静电力做功'],'化学电池把化学能转化为电势能；发电机把机械能转化为电势能。'));
 add(S,seg(u,.42,.62),'eout3',ccCard(500,242,270,86,['电势能','电荷被“搬运”到高电势','再由外电路释放'],'这是能量转化角度的电源定义。'));
 add(S,seg(u,.5,.72),'eq3',ccCard(340,383,585,94,['电动势  E = W / q','单位：伏特（V）','意义：每单位电荷量，非静电力做多少功','E = 6 V ⇒ 每移送 1 C，做功 6 J'],'电动势不是力，单位与电压相同。字母 E 也可能表示电场强度，要看语境。'));
 add(S,seg(u,.78,.96),'ind3',ccText(340,505,'电动势由电源内部非静电力的特性决定，跟外电路无关','ts','对常用干电池，电动势也不由电池体积大小决定。'));
});

chapter('2 · 从能量守恒到欧姆定律');
step(13,'电源内部通常也有电阻，叫作内阻 r。可以把真实电源看作“没有电阻的理想电源”与电阻 r 串联。无论在外电路还是内电路，沿电流方向电势都会降低：U外=IR，U内=Ir。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.18),'w4',ccModelWires());
 add(S,seg(u,.1,.24),'b4',ccBattery('理想电源部分。'));
 add(S,seg(u,.14,.3),'ri4',ccIntR());
 add(S,seg(u,.18,.34),'re4',ccExtR());
 ccAddSigns(S,u,'sg4');
 add(S,seg(u,.25,.43),'zz4',ccZone(72,126,160,158,CC_IN,'内电路','真实电源内部等效为理想电源与内阻串联。'));
 ccCurrentArrows(S,u,'ca4');
 add(S,seg(u,.48,.68),'ud4',ccArrow(596,132,596,214,CC_OUT,'沿电流方向通过外电阻，电势降低。这个电势降落是 U外=IR。'));
 add(S,seg(u,.52,.72),'ui4',ccArrow(206,284,134,284,CC_IN,'电流从右向左通过内阻，沿电流方向电势降低。这个电势降落是 U内=Ir。',0,0,3.2));
 add(S,seg(u,.68,.9),'lab4',ccText(598,235,'U外 = IR','tm','外电路总的电势降落。'));
 add(S,seg(u,.7,.92),'labi4',ccText(170,314,'U内 = Ir','tm','内电路的电势降落。'));
 add(S,seg(u,.78,1),'note4',ccCard(340,430,585,78,['电势降低 ≠ 电荷消失','降低的是电势能','电荷仍沿闭合回路流动'],'电流不会在电阻里被“用掉”。'));
});
step(13,'用能量守恒推导。时间 t 内，非静电力做功 W=Eq=EIt；外电路转化的内能 Q外=I²Rt，内电路转化的内能 Q内=I²rt。能量守恒要求 W=Q外+Q内，于是 E=IR+Ir。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.2),'w5',ccModelWires('能量在闭合回路中转化。'));
 add(S,seg(u,.08,.22),'b5',ccBattery());
 add(S,seg(u,.1,.24),'ri5',ccIntR());
 add(S,seg(u,.12,.26),'re5',ccExtR());
 ccAddSigns(S,u,'sg5');
 flowDots(S,seg(u,.32,.72),'f5',ccModelPath,7,CC_CUR,1,'电流把电源提供的能量带到内、外电阻。');
 add(S,seg(u,.25,.45),'wcard5',ccCard(340,348,585,58,['非静电力做功  W = Eq = EIt'],'时间 t 内通过电源的电荷量 q=It。'));
 add(S,seg(u,.43,.62),'qcard5',ccCard(340,413,585,62,['外电路  Q外 = I²Rt','内电路  Q内 = I²rt'],'电流通过电阻时，电能转化为内能。'));
 const L1=150,L2=36;
 add(S,seg(u,.58,.76),'barout5',ccBar(180,462,L1,CC_OUT,'Q外','I²Rt','外电阻转化的内能。条长只是比例示意。'));
 add(S,seg(u,.66,.84),'barin5',ccBar(180,495,L2,CC_IN,'Q内','I²rt','内阻转化的内能。条长只是比例示意。'));
 add(S,seg(u,.78,.96),'derive5',ccCard(520,478,230,78,['W = Q外 + Q内','EIt = I²Rt + I²rt','E = IR + Ir'],'两边约去 It，得到电势降落关系。'));
});
step(13,'由 E=IR+Ir=I(R+r)，得到闭合电路的欧姆定律：I=E/(R+r)。电流跟电动势成正比，跟内、外电阻之和成反比。例如教材练习中的 E=4.5 V、r=0.5 Ω、R=4.0 Ω 时，I=1.0 A。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.18),'w6',ccModelWires());
 add(S,seg(u,.08,.22),'b6',ccBattery());
 add(S,seg(u,.1,.24),'ri6',ccIntR());
 add(S,seg(u,.12,.26),'re6',ccExtR());
 ccAddSigns(S,u,'sg6');
 add(S,seg(u,.22,.38),'am6',meter(340,70,'A','电流表串联在回路中测量电流。'));
 flowSpeedDots(S,seg(u,.45,1),'f6',ccModelPath,1,8,CC_CUR,180,'圆点快慢只表示相对电流大小；这里 I=1.0 A。');
 add(S,seg(u,.32,.55),'law6',ccCard(340,365,585,72,['闭合电路的欧姆定律','I = E / (R + r)'],'适用于本题这种纯电阻外电路的稳恒直流模型。'));
 add(S,seg(u,.52,.74),'prop6',ccText(340,425,'E 固定：R + r 越大，I 越小；电阻和固定：E 越大，I 越大','ts','正比、反比都要在其他量不变时说。'));
 add(S,seg(u,.68,.94),'num6',ccCard(340,483,585,66,['代入教材练习数值','4.5 ÷ (4.0 + 0.5) = 1.0 A','E = 4.5 V · R = 4.0 Ω · r = 0.5 Ω'],'这个内阻由题给路端电压反推，下一步会继续使用。'));
});

chapter('3 · 路端电压随负载变化');
step(13,'外电路中的用电器叫负载，外电路的电势降落叫路端电压 U。由 E=U+Ir 得 U=E−Ir。负载电阻 R 减小时，电流 I 增大，内电压 Ir 增大，所以路端电压减小；这解释了并联小灯泡增多时灯泡变暗。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.18),'w7',ccModelWires());
 add(S,seg(u,.08,.22),'b7',ccBattery());
 add(S,seg(u,.1,.24),'ri7',ccIntR());
 add(S,seg(u,.12,.26),'re7',ccExtR('负载 R。路端电压就是它两端的电压。'));
 ccAddSigns(S,u,'sg7');
 flowDots(S,seg(u,.38,.85),'f7',ccModelPath,7,CC_CUR,1.4,'负载变小，电流变大。圆点只表示相对快慢。');
 add(S,seg(u,.28,.48),'uform7',ccCard(340,338,585,58,['路端电压  U = E − Ir','E = U + U内'],'对确定电源，短时间内 E 和 r 可看作不变。'));
 add(S,seg(u,.45,.66),'ch71',ccPlate(160,430,128,48,'R 减小',CC_OUT,'外电阻减小，例如并联更多相同用电器。'));
 add(S,seg(u,.52,.72),'ch72',ccPlate(312,430,128,48,'I 增大',CC_CUR,'由 I=E/(R+r)。'));
 add(S,seg(u,.59,.79),'ch73',ccPlate(464,430,128,48,'Ir 增大',CC_IN,'内电路电势降落增大。'));
 add(S,seg(u,.66,.9),'ch74',ccPlate(594,430,112,48,'U 减小',CC_WARN,'路端电压降低，灯泡变暗。'));
 add(S,seg(u,.48,.72),'arr71',ccArrow(226,430,248,430,CC_GRAY,'因果关系。'));
 add(S,seg(u,.55,.79),'arr72',ccArrow(378,430,400,430,CC_GRAY,'因果关系。'));
 add(S,seg(u,.62,.86),'arr73',ccArrow(530,430,538,430,CC_GRAY,'因果关系。'));
 add(S,seg(u,.84,1),'note7',ccText(340,505,'“电动势不变”不等于“路端电压不变”','th','这是本节最容易混淆的一点。'));
});
step(13,'把 U=E−Ir 改写成 U=−rI+E，它与一次函数 y=kx+b 对应：U-I 图像是一条直线。纵轴截距是 E，斜率的绝对值是内阻 r，横轴截距是短路电流 E/r。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.2),'gx8',ccArrow(392,430,392,112,CC_GRAY,'U 轴。'));
 add(S,seg(u,.05,.2),'gy8',ccArrow(392,430,648,430,CC_GRAY,'I 轴。'));
 add(S,seg(u,.1,.24),'gl8',ccLines([[[392,145],[590,430]]],CC_LINE,4,'U=-rI+E 的图像。纵截距为 E，斜率为 -r。'));
 add(S,seg(u,.18,.34),'gp8',{type:'atom',x:505,y:308,r:7,tip:'某一工作状态对应图像上的一个点。'});
 add(S,seg(u,.22,.38),'gpe8',ccText(371,145,'E','th','断路时 I=0，U=E。'));
 add(S,seg(u,.28,.44),'gpi8',ccText(590,454,'I短 = E/r','tm','短路时 U=0，I=E/r。'));
 add(S,seg(u,.33,.5),'gaxis8',ccText(650,414,'I','th','横轴是电流 I。'));
 add(S,seg(u,.33,.5),'gaxisu8',ccText(374,106,'U','th','纵轴是路端电压 U。'));
 add(S,seg(u,.42,.62),'gslope8',ccLines([[[430,199.7],[500,199.7],[500,300.5]]],CC_IN,2,'竖直变化量与水平变化量之比的大小是 r。',true));
 add(S,seg(u,.5,.72),'gslopecard8',ccCard(214,250,270,112,['斜率 k = −r','内阻越大','同样电流增大时','路端电压下降越快'],'图像斜率的绝对值就是内阻。'));
 add(S,seg(u,.62,.86),'gform8',ccCard(214,385,270,82,['U = −rI + E','y = kx + b','k=−r · b=E'],'把变量 U 与 I 的关系和一次函数对应。'));
 add(S,seg(u,.82,1),'gnote8',ccText(340,512,'图像中横、纵截距都有明确物理意义','ts','纵截距测电动势，斜率绝对值测内阻。'));
});
step(13,'两个边界要分清：外电路断开时 I=0，内电压 Ir=0，路端电压 U=E，因此可用断路电压测电动势；电源两端短路时 R=0，短路电流是 I=E/r，不是无穷大。但内阻通常很小，所以电流很大，绝不允许用导线直接连接电源两端。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.2),'openbox8',ccZone(42,75,270,305,CC_LINE,'断路','开关断开，外电路不构成通路。'));
 add(S,seg(u,.05,.2),'shortbox8',ccZone(368,75,270,305,CC_WARN,'短路','电源两端被导线直接连接。'));
 add(S,seg(u,.12,.28),'ow8',wires([[[100,128],[100,115],[235,115]],[[275,115],[275,235],[100,235],[100,192]]],80,90,220,170,'断路示意：上导线中间有间隙。'));
 add(S,seg(u,.12,.28),'ob8',battery(100,160,'断路时的电源。',18));
 add(S,seg(u,.16,.32),'ogap8',ccLines([[[239,107],[250,123]],[[259,107],[270,123]]],CC_WARN,3,'断开的开关或间隙。'));
 add(S,seg(u,.12,.28),'sw8',wires([[[470,128],[470,115],[575,115],[575,235],[556,235]],[[484,235],[470,235],[470,192]]],450,90,150,170,'短路示意：导线绕过用电器，直接连接电源两端。外电阻 R=0。'));
 add(S,seg(u,.12,.28),'sb8',battery(470,160,'短路时的电源。',18));
 add(S,seg(u,.18,.34),'sr8',resistor(520,235,false,'r','短路时电流仍要经过电源内阻，因此 I=E/r 是有限值。'));
 add(S,seg(u,.34,.52),'oc8',ccCard(177,320,230,74,['I = 0','Ir = 0','U = E'],'断路时路端电压等于电动势。'));
 add(S,seg(u,.34,.52),'sc8',ccCard(503,320,230,74,['R = 0','I = E/r（有限值）','U = 0'],'短路电流不是无穷大；r 很小时它会很大。'));
 add(S,seg(u,.58,.84),'warn8',ccCard(340,442,585,72,['危险','绝不允许用导线直接连接电源两端！','大电流会烧坏电源，甚至引起火灾'],'教材给出的安全警告。'));
});

chapter('4 · 输出功率与应用');
step(13,'电源输出功率指外电路获得的功率：P出=IU=I²R=E²R/(R+r)²。固定 E 和 r、改变 R 时，R=r 输出功率最大，最大值 Pmax=E²/(4r)。这不是效率最高的条件；此时内、外电阻消耗的功率相等。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.2),'pax9',ccArrow(392,430,392,112,CC_GRAY,'P出 轴。'));
 add(S,seg(u,.05,.2),'pay9',ccArrow(392,430,648,430,CC_GRAY,'R 轴。'));
 const pts=[];for(let i=0;i<=60;i++){const R=6*i/60,p=4*R/((R+1)*(R+1));pts.push([392+248*R/6,430-260*p])}
 add(S,seg(u,.14,.34),'pc9',ccLines([pts],CC_EN,4,'输出功率随外电阻 R 变化的曲线。横轴按 R/r 比例示意，峰值正好在 R=r。'));
 add(S,seg(u,.3,.48),'pmaxp9',{type:'atom',x:433,y:170,r:7,tip:'最大功率点：R=r。'});
 add(S,seg(u,.38,.56),'pv9',ccLines([[[433,170],[433,430]]],CC_IN,2,'最大功率点向下对应 R=r。',true));
 add(S,seg(u,.44,.62),'ph9',ccLines([[[392,170],[433,170]]],CC_IN,2,'最大功率点向左对应 Pmax。',true));
 add(S,seg(u,.52,.7),'plab9',ccText(433,454,'R = r','tm','外电阻等于内阻时输出功率最大。'));
 add(S,seg(u,.52,.7),'plabp9',ccText(366,170,'Pmax','tm','最大输出功率。'));
 add(S,seg(u,.18,.42),'pf9',ccCard(198,147,285,92,['P出 = IU = I²R','= E²R / (R+r)²'],'电源输出功率就是外电路电阻消耗的功率。'));
 add(S,seg(u,.45,.68),'pm9',ccCard(198,284,285,92,['R = r 时 P出最大','Pmax = E² / (4r)'],'这是关于纯电阻负载的最大功率传输结论。'));
 add(S,seg(u,.68,.92),'peff9',ccCard(198,430,285,80,['注意','最大功率 ≠ 最高效率','R=r 时效率只有 50%'],'此时内阻与外电阻功率相等；输电等场合通常更重视效率。'));
 add(S,seg(u,.82,1),'pxaxis9',ccText(650,414,'R','th','横轴是外电阻。'));
 add(S,seg(u,.82,1),'pyaxis9',ccText(373,112,'P出','th','纵轴是电源输出功率。'));
});
step(13,'用教材练习的数值完整算一遍：电源 E=4.5 V，外电阻 R=4.0 Ω 时路端电压 U=4.0 V，所以 I=U/R=1.0 A，r=(E−U)/I=0.5 Ω。若再并联 6.0 Ω，外电阻变为 2.4 Ω，路端电压约 3.7 V；若改为串联 6.0 Ω，外电阻变为 10.0 Ω，路端电压约 4.3 V。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.04,.18),'w10',ccModelWires('教材练习数值对应的闭合电路。'));
 add(S,seg(u,.08,.22),'b10',ccBattery());
 add(S,seg(u,.1,.24),'ri10',ccIntR('反推出的内阻 r=0.5 Ω。'));
 add(S,seg(u,.12,.26),'re10',ccExtR('原来的外电阻 R=4.0 Ω。'));
 ccAddSigns(S,u,'sg10');
 add(S,seg(u,.2,.36),'base10',ccCard(340,320,585,58,['已知：E=4.5 V · R=4.0 Ω · U=4.0 V','I = U/R = 1.0 A'],'教材第十二章第2节“练习与应用”第4题的数据。'));
 add(S,seg(u,.36,.54),'rfind10',ccCard(340,382,585,56,['E − U = Ir','r = (4.5 − 4.0) / 1.0 = 0.5 Ω'],'内电压等于电动势与路端电压之差。'));
 add(S,seg(u,.52,.74),'par10',ccCard(190,468,310,80,['并联 6.0 Ω','R外 = 2.4 Ω','U ≈ 3.7 V'],'并联后外电阻减小，电流增大，内电压增大，路端电压降低。'));
 add(S,seg(u,.62,.86),'ser10',ccCard(490,468,310,80,['串联 6.0 Ω','R外 = 10.0 Ω','U ≈ 4.3 V'],'串联后外电阻增大，电流减小，内电压减小，路端电压升高。'));
 add(S,seg(u,.86,1),'cmp10',ccText(340,520,'负载变重（等效电阻减小）→ 路端电压下降；负载变轻 → 路端电压上升','ts','这里“变重/变轻”按用电器取用电能的多少理解。'));
});
step(13,'本节的核心链条是：非静电力做功定义电动势；能量守恒给出 I=E/(R+r)；路端电压 U=E−Ir 随负载变化；U-I 图像的纵截距是 E、斜率绝对值是 r；纯电阻负载在 R=r 时获得最大输出功率。',(S,u)=>{
 ccWipe(S,u);
 add(S,seg(u,.05,.2),'w11',ccModelWires('最后回看完整模型：理想电源、内阻和负载。'));
 add(S,seg(u,.08,.22),'b11',ccBattery());
 add(S,seg(u,.1,.24),'ri11',ccIntR());
 add(S,seg(u,.12,.26),'re11',ccExtR());
 ccAddSigns(S,u,'sg11');
 flowDots(S,seg(u,.2,.7),'f11',ccModelPath,7,CC_CUR,1,'闭合回路中的常规电流方向。');
 add(S,seg(u,.26,.46),'sum11a',ccCard(190,342,310,72,['电动势','E = W/q','电源特性，跟外电路无关'],'非静电力做功与移送电荷量之比。'));
 add(S,seg(u,.36,.56),'sum11b',ccCard(490,342,310,72,['闭合电路欧姆定律','I = E/(R+r)','E = U外 + U内'],'电流由电动势和总电阻共同决定。'));
 add(S,seg(u,.48,.68),'sum11c',ccCard(190,444,310,72,['路端电压','U = E − Ir','断路 U=E · 短路 I=E/r'],'路端电压随负载变化。'));
 add(S,seg(u,.6,.82),'sum11d',ccCard(490,444,310,72,['图像与功率','U-I 斜率绝对值 = r','R=r 时 P出最大'],'图像截距、斜率和功率条件都要会读。'));
 add(S,seg(u,.82,1),'go11',ccText(340,520,'下面到实验台亲手调 E、r、R，核对每一条结论','th','特别注意断路、短路和 R=r 三个状态。'));
});

/* 质谱仪与回旋加速器 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function msHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('msLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=msHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('msArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':msHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('msCharge',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':it.q>0?'#dc2626':'#64748b';
 const sign=it.q<0?'−':it.q>0?'+':'';
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r*2}" fill="${fill}" opacity=".11"/><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${sign?`<text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${sign}</text>`:''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
});
registerType('msCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('msZField',(it,T,o,tp)=>{
 const out=it.out!==false;
 let s=`<g${o}${tp}>`;
 for(const p of it.points){
  const x=p[0],y=p[1];
  s+=out?`<circle cx="${x}" cy="${y}" r="${it.r||4}" fill="${it.color}" opacity="${it.opc??.75}"/>`:`<path d="M${x-5} ${y-5} L${x+5} ${y+5} M${x+5} ${y-5} L${x-5} ${y+5}" stroke="${it.color}" stroke-width="${it.width||2}" stroke-linecap="round" opacity="${it.opc??.75}"/>`;
 }
 return s+`</g>`;
});
registerType('msCircle',(it,T,o,tp)=>{
 let s=`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}"${it.dash!==false?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>`;
 if(it.center)s+=`<circle cx="${it.x}" cy="${it.y}" r="3" fill="${it.color}"/>`;
 return s+'</g>';
});
registerType('msPath',(it,T,o,tp)=>`<g${o}${tp}><path d="${it.d}" fill="${it.fill||'none'}" stroke="${it.stroke||'none'}" stroke-width="${it.width||2}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/></g>`);

const MS_POS='#dc2626',MS_B='#0891b2',MS_FORCE='#ea580c',MS_V='#7c3aed',MS_GREEN='#059669',MS_GRAY='#64748b',MS_AMBER='#d97706',MS_E='#16a34a';
const msWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const msText=(x,y,s,c='ts',tip='',a='middle')=>({type:'text',x,y,s,c,tip,a});
const msCard=(x,y,w,h,rows,tip='',gap=24)=>({type:'msCard',x,y,w,h,rows,tip,gap});
const msArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'msArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const msCharge=(x,y,r,q,label,tip,lx,ly)=>({type:'msCharge',x,y,r,q,label,tip,lx,ly});
const msLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowFracs=null)=>({type:'msLines',lines,color,width,tip,dash,arrow,arrowFracs,x:0,y:0,w:680,h:540});
const msZ=(points,out=true,color=MS_B,tip='')=>({type:'msZField',points,out,color,tip,x:0,y:0,w:680,h:540});
const msCircle=(x,y,r,color,width=2.5,tip='',center=false,dash=true)=>({type:'msCircle',x,y,r,color,width,tip,center,dash,x2:x,y2:y});
const msPath=(d,stroke,width=2.5,tip='',fill='none',dash=false)=>({type:'msPath',d,stroke,width,tip,fill,dash,x:0,y:0,w:680,h:540});
const msArcPts=(cx,cy,r,a0deg,a1deg,n=36)=>{
 const pts=[];
 for(let i=0;i<=n;i++){
  const a=(a0deg+(a1deg-a0deg)*i/n)*Math.PI/180;
  pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
 }
 return pts;
};
const msGrid=(x0,y0,dx,dy,nx,ny,skip)=>{
 const pts=[];for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++){const x=x0+ix*dx,y=y0+iy*dy;if(!skip||!skip(x,y))pts.push([x,y])}return pts;
};
function msMassSpecScene(S,u,opts={}){
 const yb=210,s3=500;
 add(S,seg(u,.02,.12),'msplate',msLines([[[66,yb],[620,yb]]],MS_GRAY,5,'照相底片和磁场边界。'));
 add(S,seg(u,.04,.14),'msd',msText(82,yb-16,'D 照相底片','ts','不同半径的粒子打在底片不同位置。','start'));
 add(S,seg(u,.04,.14),'msbfield',msZ(msGrid(112,244,58,52,8,4,(x,y)=>Math.hypot(x-360,y-330)<95),true,MS_B,'圆点表示匀强磁场垂直纸面向外。'));
 add(S,seg(u,.04,.14),'msblab',msText(142,468,'⊙ B 垂直纸面向外','ts','正离子在这样的磁场中顺时针偏转。','start'));
 add(S,seg(u,.05,.15),'ionbox',box(450,42,100,44,'fill','A 离子源','容器A中产生离子。'));
 add(S,seg(u,.07,.17),'plate1a',box(410,108,70,12,'fill','','加速电极，中间留缝。'));
 add(S,seg(u,.07,.17),'plate1b',box(520,108,70,12,'fill','','加速电极，中间留缝。'));
 add(S,seg(u,.07,.17),'plate2a',box(410,166,70,12,'fill','','加速电极，中间留缝。'));
 add(S,seg(u,.07,.17),'plate2b',box(520,166,70,12,'fill','','加速电极，中间留缝。'));
 add(S,seg(u,.1,.2),'slits',msText(535,145,'S₁ S₂ S₃','ts','三个小孔让粒子成束通过。','start'));
 add(S,seg(u,.12,.24),'ufield',msArrow(500,116,500,160,MS_E,'U','加速电场的电势差为 U。',10,-8,3.4));
 add(S,seg(u,.16,.28),'msenter',msCharge(500,196,10,1,'','正离子经 S₃ 进入磁场。',0,0));
 const r1=opts.r1??76,r2=opts.r2??100;
 const p1=msArcPts(500-r1,yb,r1,0,180,42),p2=msArcPts(500-r2,yb,r2,0,180,42);
 add(S,seg(u,.24,.42),'msarc1',msLines([p1],MS_AMBER,3,'较小质量的离子走较小半径的半圆。',false,true,[.55]));
 add(S,seg(u,.32,.5),'msarc2',msLines([p2],MS_GREEN,3,'较大质量的离子走较大半径的半圆。',false,true,[.55]));
 add(S,seg(u,.48,.62),'hit1',msCharge(500-2*r1,yb,7,1,'','较轻离子打到底片的位置。',0,0));
 add(S,seg(u,.56,.7),'hit2',msCharge(500-2*r2,yb,7,1,'','较重离子打到底片的位置。',0,0));
 add(S,seg(u,.62,.76),'hitlab1',msText(500-2*r1,yb-22,'m 小','ts','半径小，落点离入口近。'));
 add(S,seg(u,.66,.8),'hitlab2',msText(500-2*r2,yb-22,'m 大','ts','半径大，落点离入口远。'));
 return{yb,s3,r1,r2};
}

chapter('1 · 质谱仪：把半径差变成位置差');
step(12,'科学研究和工业生产中，常要把电荷量相同、质量不同的带电粒子分开。质谱仪的方案是：先用电场给离子速度，再让磁场把它们弯成半径不同的圆周，最后在照相底片上读出位置差。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.06,.2),'q1a',msCharge(150,176,15,1,'离子甲','电荷量 q 相同，质量较小。',150,218));
 add(S,seg(u,.1,.24),'q1b',msCharge(150,304,19,1,'离子乙','电荷量 q 相同，质量较大。',150,350));
 add(S,seg(u,.24,.38),'sameq1',msCard(166,440,230,70,['共同点','电荷量 q 相同','初速度几乎为 0'],'教材“问题”给出的分离对象。'));
 add(S,seg(u,.28,.42),'goal1',msCard(488,150,300,116,['目标','不用称质量','让质量差变成','底片上的位置差'],'质谱仪的核心思想。'));
 add(S,seg(u,.46,.62),'route1a',msArrow(270,245,380,245,MS_GRAY,'','先加速，再偏转。',0,0,3,true));
 add(S,seg(u,.52,.68),'route1b',msCard(496,304,286,110,['两段分工','电场：改变速率','磁场：改变方向','半径把质量差异显现出来'],'电场做功，磁场不做功。'));
 add(S,seg(u,.74,1),'quest1',msText(340,508,'关键疑问：经过同一个加速电压后，不同质量的离子速度一样吗？','th','这个疑问后面马上用公式回答。'));
});
step(14,'教材图1.4-1的装置：离子从容器 A 经 S₁ 飘入电势差为 U 的加速电场，初速度几乎为 0；穿过 S₃ 后垂直进入匀强磁场，做半个圆周，打到照相底片 D。',(S,u)=>{
 msWipe(S,u);
 msMassSpecScene(S,u,{r1:72,r2:96});
 add(S,seg(u,.68,.86),'legend2',msCard(165,102,245,104,['装置顺序','A：产生离子','S₁～S₃：成束并加速','B：偏转半圆','D：记录落点'],'对照教材图1.4-1。'));
 add(S,seg(u,.84,1),'note2',msText(340,510,'圆点 ⊙ 第一次出现：表示磁感应强度 B 垂直纸面向外','tm','之后的画面都沿用这个符号。'));
});
step(13,'第一段推导只有能量守恒：电场对离子做功 qU，转化为动能 ½mv²，所以 v=√(2qU/m)。同样 q、同样 U，质量大的离子进入磁场时速度反而更小。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.05,.18),'src3',box(120,54,110,44,'fill','A 离子源','离子初速度几乎为 0。'));
 add(S,seg(u,.12,.26),'p3a1',box(84,126,86,14,'fill','','上极板，中间留缝。'));
 add(S,seg(u,.12,.26),'p3a2',box(190,126,86,14,'fill','','上极板，中间留缝。'));
 add(S,seg(u,.12,.26),'p3b1',box(84,238,86,14,'fill','','下极板，中间留缝。'));
 add(S,seg(u,.12,.26),'p3b2',box(190,238,86,14,'fill','','下极板，中间留缝。'));
 add(S,seg(u,.2,.34),'e3',msArrow(180,146,180,226,MS_E,'电场','电势差为 U，电场对正离子做功。',34,-10,4));
 const fy=146+82*seg(u,.32,.62);
 add(S,seg(u,.32,.62),'ion3',msCharge(180,fy,10,1,'','离子在加速电场中越来越快。',0,0));
 add(S,seg(u,.36,.5),'u3',msText(258,184,'U','th','两板间电势差。','start'));
 add(S,seg(u,.54,.7),'work3',msCard(494,134,300,92,['电场做功','W = qU','这部分功变成动能'],'初速度几乎为 0，所以初动能忽略。'));
 add(S,seg(u,.66,.82),'energy3',msCard(494,258,300,100,['动能定理','qU = ½mv²','v = √(2qU/m)'],'教材式(1)。'));
 add(S,seg(u,.8,1),'cmp3',msCard(340,420,590,96,['同一个 U，不是同一个 v','m 小 → v 大；m 大 → v 小','因为 v 的式子里 m 在分母','后面必须把 v 连同 m 一起代入半径公式'],'这是“同电压”与“同速度”最容易混淆的地方。'));
});
step(13,'第二段用上一节的圆周公式：r=mv/qB。把 v=√(2qU/m) 代入，得到 r=(1/B)√(2mU/q)。同 q、同 U、同 B 时，半径只随 √m 增大。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.05,.18),'b4',msZ(msGrid(72,112,58,54,5,5,(x,y)=>Math.hypot(x-190,y-252)>148),true,MS_B,'偏转磁场垂直纸面向外。'));
 add(S,seg(u,.1,.24),'circ4',msLines([msArcPts(238,250,100,0,180,44)],MS_GREEN,3,'离子在偏转磁场中走半圆。',false,true,[.56]));
 add(S,seg(u,.18,.3),'ent4',msCharge(338,250,10,1,'','垂直进入磁场。',0,0));
 add(S,seg(u,.28,.4),'v4',msArrow(338,250,338,306,MS_V,'v','刚进入磁场时的速度。',-10,4,3.5));
 add(S,seg(u,.38,.52),'r4',msLines([[[238,250],[338,250]]],MS_GRAY,2,'轨道半径 r。',true));
 add(S,seg(u,.44,.56),'rl4',msText(288,232,'r','th','圆周半径。'));
 add(S,seg(u,.52,.66),'eq4a',msCard(522,116,246,82,['圆周运动','r = mv/qB','上一节已经推过'],'教材式(2)。'));
 add(S,seg(u,.62,.76),'eq4b',msCard(522,228,246,96,['代入 v = √(2qU/m)','r = (1/B)√(2mU/q)','m 总效果仍在分子'],'教材正文推导结果。'));
 add(S,seg(u,.76,.9),'prop4',msCard(522,356,246,98,['同 q、同 U、同 B','r ∝ √m','质量越大，半径越大'],'注意不是 r∝m，而是 r∝√m。'));
 add(S,seg(u,.9,1),'note4',msText(340,508,'速度差异和质量共同进入半径公式，不能只看 r=mv/qB 中分子的 m','tm','完整推导链必须连在一起。'));
});
step(14,'因为打到底片前走的是半圆，底片上从入口到落点的距离就是直径 2r；两种同位素的落点间距则是直径之差。氖-20 与氖-22 这类同位素电荷量相同、质量很接近，落点也接近；质谱仪正是靠精密测量这些位置来测比荷 q/m、分离同位素。',(S,u)=>{
 msWipe(S,u);
 const yb=292,s3=522,r20=86,r22=Math.sqrt(22/20)*r20;
 add(S,seg(u,.05,.16),'plate5',msLines([[[92,yb],[620,yb]]],MS_GRAY,5,'照相底片。'));
 add(S,seg(u,.08,.2),'bf5',msZ(msGrid(130,326,58,48,8,3,(x,y)=>false),true,MS_B,'同一偏转磁场。'));
 add(S,seg(u,.12,.24),'s35',msText(s3+20,yb-16,'S₃ 入口','ts','两离子从同一位置、同一方向进入。','start'));
 const p20=msArcPts(s3-r20,yb,r20,0,180,44),p22=msArcPts(s3-r22,yb,r22,0,180,44);
 add(S,seg(u,.22,.42),'arc20',msLines([p20],MS_AMBER,3,'氖-20：质量较小，半径较小。',false,true,[.55]));
 add(S,seg(u,.3,.5),'arc22',msLines([p22],MS_GREEN,3,'氖-22：质量较大，半径较大。',false,true,[.55]));
 const x20=s3-2*r20,x22=s3-2*r22;
 add(S,seg(u,.48,.62),'hit20',msCircle(x20,yb,6,MS_AMBER,3,'氖-20 落点：空心圈颜色与轨道一致。',false,false));
 add(S,seg(u,.54,.68),'hit22',msCircle(x22,yb,6,MS_GREEN,3,'氖-22 落点：两落点真的很近，这正是需要精密测量的原因。',false,false));
 add(S,seg(u,.62,.76),'lab20',msText(x20-30,yb-20,'²⁰Ne','ts','较轻，落点靠近入口。','end'));
 add(S,seg(u,.66,.8),'lab22',msText(x22-30,yb+26,'²²Ne','ts','较重，落点更远离入口。','end'));
 add(S,seg(u,.74,.88),'ratio5',msCard(164,118,260,108,['同位素例子','r₂₂/r₂₀ = √(22/20)','≈ 1.049','落点差很小，需要精密测量'],'教材提到阿斯顿用质谱仪发现氖-20和氖-22。'));
 add(S,seg(u,.82,1),'measure5',msCard(500,112,290,96,['反用这条链','测落点 → 得 r','再算比荷 q/m','同位素于是被识别和分离'],'教材：从离子打在底片上的位置测出半径 r，进而算出离子的比荷 q/m。'));
});
step(13,'教材练习第1题验算：A、B 两种同位素从同一加速电场由静止加速，进入同一匀强磁场；底片上轨迹直径之比 dA:dB=1.08:1。因为 r∝√m，所以 mA:mB=(dA/dB)²=1.08²:1=1.1664:1≈1.17:1，与教材答案一致。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.05,.2),'known6',msCard(340,90,580,78,['教材练习第1题','同 q、同 U、同 B','轨迹直径之比 dA∶dB = 1.08∶1'],'求 A、B 的质量比。'));
 add(S,seg(u,.2,.36),'chain6',msCard(340,194,580,86,['r = (1/B)√(2mU/q)','同 q、U、B 时：r ∝ √m','直径 d=2r，所以 d 也 ∝ √m'],'半径和直径只差同一个因子 2。'));
 add(S,seg(u,.38,.56),'calc6',msCard(340,304,580,92,['mA∶mB = rA²∶rB² = dA²∶dB²','= 1.08²∶1² = 1.1664∶1','≈ 1.17∶1　与教材答案一致'],'本节正文没有独立数值例题；这是本节练习中唯一含数值的计算题。'));
 const y=414,x0=180,lenB=190,lenA=190*1.08;
 add(S,seg(u,.58,.74),'lineb6',msLines([[[x0,y],[x0+lenB,y]]],MS_AMBER,6,'把 dB 画成 1 份。'));
 add(S,seg(u,.62,.78),'linea6',msLines([[[x0,y+38],[x0+lenA,y+38]]],MS_GREEN,6,'dA 是 dB 的 1.08 倍。'));
 add(S,seg(u,.72,.84),'labb6',msText(x0+lenB+38,y,'dB = 1','tm',''));
 add(S,seg(u,.76,.88),'laba6',msText(x0+lenA+38,y+38,'dA = 1.08','tm',''));
 add(S,seg(u,.86,1),'warn6',msText(340,506,'质量比不是 1.08∶1；半径（或直径）要比方后才等于质量比','th','平方来自 r∝√m。'));
});

chapter('2 · 回旋加速器：用固定节奏反复加速');
step(12,'为什么要让粒子“转圈圈”？多级直线加速器每级都能加速，但要得到很高能量，装置会拖得很长。磁场恰好能让带电粒子转回来，于是同一个缝隙可以被反复利用，加速器就变得紧凑。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.06,.2),'lin7',msCard(180,92,280,66,['直线多级加速器','一级接一级','能量高 → 装置很长'],'教材图1.4-2的思路。'));
 for(let i=0;i<5;i++){
  const x=70+i*52;
  add(S,seg(u,.18+i*.04,.3+i*.04),'stage7'+i,box(x,150,18,112,'fill','','加速电极。'));
 }
 add(S,seg(u,.24,.42),'lbeam7',msLines([[[52,206],[322,206]]],MS_GREEN,3.5,'粒子沿直线逐级加速。',false,true,[.7]));
 add(S,seg(u,.42,.56),'long7',msArrow(82,286,314,286,MS_GRAY,'长度继续增加','要更高能量就继续往后接。',0,18,3));
 add(S,seg(u,.54,.68),'idea7',msArrow(338,206,398,206,MS_GRAY,'改造','能不能让粒子转回来？',10,-16,3,true));
 add(S,seg(u,.62,.78),'d7a',msPath('M500 126 A88 88 0 0 1 500 302 Z','#d97706',2.4,'右 D 形盒示意。','var(--surface1)'));
 add(S,seg(u,.62,.78),'d7b',msPath('M492 126 A88 88 0 0 0 492 302 Z','#059669',2.4,'左 D 形盒示意。','var(--surface1)'));
 add(S,seg(u,.72,.86),'cyc7',msCircle(496,214,58,MS_GREEN,2.5,'粒子在磁场中转圈，反复经过缝隙。',true,true));
 add(S,seg(u,.84,1),'sum7',msText(340,506,'磁场负责“转回来”，电场负责“每次推一把”','th','这就是回旋加速器的基本分工。'));
});
step(14,'回旋加速器的两个中空半圆金属盒叫 D 形盒。盒内电场基本被金属屏蔽，粒子在匀强磁场中做圆周运动；到两盒缝隙时，交变电场正好沿运动方向推它一下，动能增加 qU。',(S,u)=>{
 msWipe(S,u);
 const cx=252,cy=270,R=132,gap=14;
 add(S,seg(u,.05,.18),'d8r',msPath(`M${cx+gap/2} ${cy-R} A${R} ${R} 0 0 1 ${cx+gap/2} ${cy+R} Z`,MS_AMBER,2.8,'右 D 形盒：中空金属盒。','var(--surface1)'));
 add(S,seg(u,.05,.18),'d8l',msPath(`M${cx-gap/2} ${cy-R} A${R} ${R} 0 0 0 ${cx-gap/2} ${cy+R} Z`,MS_GREEN,2.8,'左 D 形盒：中空金属盒。','var(--surface1)'));
 add(S,seg(u,.14,.26),'gap8',msLines([[[cx,cy-R],[cx,cy+R]]],MS_E,3,'两盒之间的缝隙；实际缝宽远小于盒半径，图中画大。',true));
 add(S,seg(u,.18,.3),'src8',msCharge(cx,cy,9,1,'A','粒子源在中心附近。',cx,cy+32));
 add(S,seg(u,.25,.38),'b8a',msZ([[176,190],[224,190],[300,190],[348,190],[160,270],[196,322],[308,322],[352,270]],true,MS_B,'匀强磁场垂直盒面；圆点表示向纸外。'));
 add(S,seg(u,.34,.48),'in8',msLines([msArcPts(cx,cy,58,-90,90,30)],MS_AMBER,2.5,'在右 D 形盒内部：只受磁场，走半圆弧，端点在缝隙上。',false,true,[.55]));
 add(S,seg(u,.46,.58),'cross8',msArrow(cx-7,cy-58,cx+42,cy-58,MS_E,'加速','在缝隙上端进入右盒时运动向右，电场同向推它。',8,-14,3.5));
 add(S,seg(u,.58,.72),'labels8',msCard(535,142,230,124,['各部分','D₁、D₂：半圆金属盒','A：粒子源','U：交变电势差','B：匀强磁场'],'对照教材图1.4-3。'));
 add(S,seg(u,.72,.9),'shield8',msCard(535,304,230,112,['为什么在盒内走圆弧','金属盒内电场忽略','只剩磁场力','磁场力不做功，速率不变','过缝时电场才做功'],'这是“磁场控轨道、电场加能量”的具体含义。'));
 add(S,seg(u,.9,1),'note8',msText(340,508,'D 形盒和缝宽都是示意；真实缝宽远小于盒半径','tm','教材脚注特别说明图中缝宽被夸大。'));
});
/* 与实验台相同的归一化积分（q/m=1、B=1、R=1，竖直缝隙内只有 x 方向交变电场），
   用于第 9 步画出左右交替、端点连续的真实跨缝轨迹，而不是手画的同心半圆。 */
function msCycIntegrate(nEvents,Nideal=8){
 const g=.08,h=.006,E=0.5/(Nideal*g);
 let x=0,y=0,vx=.005,vy=0,tau=0,side=null,firstPass=true;
 const pts=[[0,x,y]],events=[];
 const fsign=t=>Math.sin(t)>=0?1:-1;
 while(events.length<nEvents&&tau<30*Math.PI){
  const ef=(xx,tt)=>(Math.abs(xx)<=g/2)?E*fsign(tt)*(firstPass?2:1):0;
  const dv=(xx,yy,vxx,vyy,tt)=>[vxx,vyy,vyy+ef(xx,tt),-vxx];
  const k1=dv(x,y,vx,vy,tau);
  const k2=dv(x+h*k1[0]/2,y+h*k1[1]/2,vx+h*k1[2]/2,vy+h*k1[3]/2,tau+h/2);
  const k3=dv(x+h*k2[0]/2,y+h*k2[1]/2,vx+h*k2[2]/2,vy+h*k2[3]/2,tau+h/2);
  const k4=dv(x+h*k3[0],y+h*k3[1],vx+h*k3[2],vy+h*k3[3],tau+h);
  x+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
  y+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
  vx+=h*(k1[2]+2*k2[2]+2*k3[2]+k4[2])/6;
  vy+=h*(k1[3]+2*k2[3]+2*k3[3]+k4[3])/6;
  tau+=h;
  if(Math.abs(x)>g/2){
   const ns=x>0?1:-1;
   if(side===null){events.push({tau,side:ns});side=ns;firstPass=false}
   else if(ns!==side){events.push({tau,side:ns});side=ns}
  }
  pts.push([tau,x,y]);
 }
 return{pts,events,endTau:tau};
}
step(13,'每经过一次缝隙，理想同步时电场都做正功 qU：第 n 次加速后动能约为 nqU，速率按 √n 增长，轨道半径也按 √n 增长。于是粒子一边变快，一边交替在右、左两个 D 形盒内走越来越大的半圆。',(S,u)=>{
 msWipe(S,u);
 const cx=250,cy=296;
 add(S,seg(u,.05,.16),'b9',msZ(msGrid(112,120,58,54,5,5,(x,y)=>Math.hypot(x-cx,y-cy)<70),true,MS_B,'同一匀强磁场。'));
 const sim=msCycIntegrate(6);
 let maxAbs=0;
 for(const p of sim.pts)maxAbs=Math.max(maxAbs,Math.hypot(p[1],p[2]));
 const sc=96/maxAbs;
 const x0=cx,y0=cy;
 /* 按过缝事件把积分折线分段：第 j 段从第 j 次离开缝隙到下一次离开缝隙，
    正好是在事件 j 所进入的那个 D 形盒内走过的半个圆弧；
    右盒用琥珀色、左盒用绿色，端点在缝隙处自然连续。 */
 const nArc=sim.events.length-1;
 for(let j=0;j<nArc;j++){
  const tA=j===0?0:sim.events[j].tau,tB=sim.events[j+1].tau;
  const segPts=sim.pts.filter(p=>p[0]>=tA-1e-9&&p[0]<=tB+1e-9).map(p=>[x0+sc*p[1],y0-sc*p[2]]);
  if(segPts.length<2)continue;
  const side=sim.events[j].side;
  add(S,seg(u,.14+j*.1,.26+j*.1),'semi9'+j,msLines([segPts],side>0?MS_AMBER:MS_GREEN,2.8,(j===0?'交替在右、左两个 D 形盒内走半圆；半径逐次增大，端点在缝隙处连续。':''),false,j===nArc-1,[.7]));
 }
 add(S,seg(u,.18,.3),'src9',msCharge(cx,cy,8,1,'','粒子从中心附近出发。',0,0));
 add(S,seg(u,.34,.48),'gap9',msLines([[[cx,cy-106],[cx,cy+106]]],MS_E,2.2,'竖直缝隙；粒子的圆弧端点都落在缝隙上。',true));
 add(S,seg(u,.48,.62),'flash9',msArrow(cx-34,cy,cx+32,cy,MS_E,'qU','每过缝一次，动能增加 qU。',8,-14,3.6));
 add(S,seg(u,.58,.74),'table9',msCard(520,172,250,150,['理想同步加速','第 n 次过缝后','Kₙ ≈ nqU','vₙ ∝ √n','rₙ ∝ √n'],'近似从静止开始；教材估算采用这个结果。',22));
 add(S,seg(u,.74,.9),'why9',msCard(520,348,250,102,['为什么半径增大','K 增加 → v 增加','r = mv/qB','同 q、B 下 r 随 v 增大'],'磁场仍只改变方向，不提供能量。'));
 add(S,seg(u,.9,1),'note9',msText(340,508,'本图轨迹用与实验台相同的数值积分生成：右盒琥珀色、左盒绿色，端点在缝隙处连续','tm','教材示意图常画成同心半圆；真实轨道圆心会随过缝加速略有偏移，本节只关心半径与能量。'));
});
step(14,'同步条件的灵魂在这里：虽然速率和半径一次比一次大，但回旋周期 T=2πm/qB 不变。所以交流电源只要保持固定频率 f=qB/(2πm)，每半个周期改变一次正负，粒子每次到缝时都正好被加速。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.05,.18),'eq10',msCard(340,86,580,76,['上一节的关键结论','T = 2πm/qB','与速率 v、半径 r 都无关'],'对确定粒子和确定磁场，半圈时间恒为 T/2。'));
 const cx=230,cy=280;
 add(S,seg(u,.16,.28),'small10',msCircle(cx,cy,42,MS_AMBER,2.6,'小半径：慢，但路程短。',true));
 add(S,seg(u,.2,.32),'big10',msCircle(cx,cy,88,MS_GREEN,2.6,'大半径：快，但路程长。',true));
 const f=seg(u,.3,.76),ang=-90+360*f;
 const ax=cx+42*Math.cos(ang*Math.PI/180),ay=cy+42*Math.sin(ang*Math.PI/180);
 const bx=cx+88*Math.cos(ang*Math.PI/180),by=cy+88*Math.sin(ang*Math.PI/180);
 if(f>0){
  add(S,Math.min(1,f*2),'pa10',msCharge(ax,ay,8,1,'','慢粒子。',0,0));
  add(S,Math.min(1,f*2),'pb10',msCharge(bx,by,8,1,'','快粒子。',0,0));
 }
 add(S,seg(u,.42,.58),'same10',msText(cx,cy-120,'角位置始终同步','th','快粒子绕大圈，半圈时间仍相同。'));
 const x0=380,y0=220;
 add(S,seg(u,.58,.72),'timeline10',msLines([[[x0,y0],[620,y0]]],MS_GRAY,2,'时间轴。',false,true,[.5]));
 for(let i=0;i<5;i++){
  const x=x0+i*52;
  add(S,seg(u,.62+i*.035,.7+i*.035),'tick10'+i,msLines([[[x,y0-16],[x,y0+16]]],MS_GRAY,2,'每次到达缝隙的时刻。'));
  add(S,seg(u,.66+i*.035,.76+i*.035),'tlab10'+i,msText(x,y0+38,i%2?'T/2':'0','tiny',i?'相邻过缝都相隔 T/2':'初始时刻。'));
  add(S,seg(u,.7+i*.035,.82+i*.035),'sgn10'+i,msText(x,y0-34,i%2?'− +':'+ −','th','电源正负每半圈翻转一次。'));
 }
 add(S,seg(u,.84,1),'freq10',msCard(500,408,280,96,['同步条件','f = 1/T = qB/(2πm)','固定频率即可','不需要越调越快'],'这是回旋加速器能工作的灵魂条件。'));
});
step(13,'如果电源频率和回旋频率不一致，相位差会一圈圈积累。粒子到达缝隙时，电场方向可能已经反过来；这时电场不做正功而做负功，粒子会被减速，无法稳定加速到最大半径。',(S,u)=>{
 msWipe(S,u);
 const cx=230,cy=272;
 add(S,seg(u,.05,.18),'d11a',msCircle(cx,cy,92,MS_GREEN,2.5,'粒子仍按自己的节奏回旋。',true));
 add(S,seg(u,.14,.26),'p11',msCharge(cx,cy-92,9,1,'','粒子到达缝隙。',0,0));
 add(S,seg(u,.24,.38),'v11',msArrow(cx,cy-92,cx+62,cy-92,MS_V,'v','此时粒子运动方向。',6,-12,3.5));
 add(S,seg(u,.34,.48),'e11bad',msArrow(cx+10,cy-64,cx-54,cy-64,MS_E,'E 反向','电源相位错开，电场方向与速度相反。',-8,16,4));
 add(S,seg(u,.46,.6),'loss11',msCard(230,420,300,78,['电场做负功','动能减少 qU','不是“少加一点”，而是倒退'],'失同步的直接后果。'));
 const x0=414,y0=176;
 add(S,seg(u,.52,.66),'time11',msLines([[[x0,y0],[620,y0]]],MS_GRAY,2,'时间轴。'));
 for(let i=0;i<5;i++){
  const xp=x0+i*44,xe=x0+i*44+(i?i*5:0);
  add(S,seg(u,.62+i*.04,.7+i*.04),'pt11'+i,msLines([[[xp,y0-13],[xp,y0+13]]],MS_GREEN,2,'粒子到过缝时刻。'));
  add(S,seg(u,.66+i*.04,.76+i*.04),'et11'+i,msLines([[[xe,y0+42],[xe,y0+68]]],MS_FORCE,2,'电源翻转时刻逐渐错开。'));
 }
 add(S,seg(u,.78,.9),'drift11',msArrow(470,272,548,272,MS_FORCE,'相位差积累','每一圈只差一点点，很多圈后可能完全反相。',0,18,3));
 add(S,seg(u,.88,1),'note11',msText(340,508,'同步不是细节，而是回旋加速器能不能工作的前提','th','实验台可把频率比调离 1.00，亲自看粒子怎样失速。'));
});
step(14,'最大动能为什么不由电压决定？因为轨道半径最多只能到 D 形盒允许的最大半径 R。把 r=R 代入 r=mv/qB，得 v=qBR/m；于是 Ekmax=½mv²=q²B²R²/(2m)。这个式子里没有 U。',(S,u)=>{
 msWipe(S,u);
 const cx=220,cy=282,R=134;
 add(S,seg(u,.05,.18),'d12r',msPath(`M${cx+8} ${cy-R} A${R} ${R} 0 0 1 ${cx+8} ${cy+R} Z`,MS_AMBER,2.7,'右 D 形盒。','var(--surface1)'));
 add(S,seg(u,.05,.18),'d12l',msPath(`M${cx-8} ${cy-R} A${R} ${R} 0 0 0 ${cx-8} ${cy+R} Z`,MS_GREEN,2.7,'左 D 形盒。','var(--surface1)'));
 add(S,seg(u,.14,.28),'outer12',msCircle(cx,cy,R-10,MS_GREEN,2.8,'最大回旋半径 R 的示意。',true,true));
 add(S,seg(u,.24,.38),'rad12',msLines([[[cx,cy],[cx+R-10,cy]]],MS_GRAY,2.2,'最大回旋半径 R。',true));
 add(S,seg(u,.34,.46),'rlab12',msText(cx+72,cy-16,'R','th','半径到上限后就引出。'));
 add(S,seg(u,.44,.58),'eq12a',msCard(520,112,270,78,['圆周半径上限','r = mv/qB = R','v = qBR/m'],'由磁场和几何上限共同决定。'));
 add(S,seg(u,.58,.72),'eq12b',msCard(520,226,270,94,['最大动能','Ekmax = ½mv²','= q²B²R²/(2m)','式中没有 U'],'教材练习第2题、第4题(3)的答案。'));
 add(S,seg(u,.72,.88),'nou12',msCard(520,354,270,98,['那电压起什么作用','每次过缝 ΔK = qU','U 大 → 需要圈数少','U 小 → 需要圈数多','理想同步下终点能量相同'],'这是本节最反直觉的结论。'));
 add(S,seg(u,.9,1),'note12',msText(340,508,'提高最大能量：增大 B 或 D 形盒半径 R；不是单纯提高加速电压','th','当然，真实机器还受同步、材料和相对论效应限制。'));
});
step(12,'经典回旋加速器不是没有上限。教材指出：能量达到 25～30 MeV 后很难再继续加速。按狭义相对论，粒子速度越大，质量效应越明显，回旋周期会发生变化，固定频率电源和粒子运动不再同步。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.06,.2),'axes13',msLines([[[100,420],[100,120],[100,420],[590,420]]],MS_GRAY,2,'横轴是能量，纵轴是回旋周期。'));
 add(S,seg(u,.16,.3),'xlab13',msText(350,452,'能量 Ek','ts',''));
 add(S,seg(u,.16,.3),'ylab13',msText(74,268,'T','ts',''));
 add(S,seg(u,.24,.42),'flat13',msLines([[[118,286],[378,286]]],MS_GREEN,4,'低能经典范围：周期近似不变。'));
 add(S,seg(u,.4,.58),'bend13',msLines([[ [378,286],[430,276],[488,254],[552,216] ]],MS_FORCE,4,'接近相对论范围：有效质量增大，周期开始变长。'));
 add(S,seg(u,.56,.7),'limit13',msLines([[[420,140],[420,420]]],MS_FORCE,2.5,'教材给出的经典回旋加速器难再继续加速的大致能量范围。',true));
 add(S,seg(u,.64,.78),'limitlab13',msText(458,158,'25～30 MeV','th','教材原文给出的范围。'));
 add(S,seg(u,.74,.88),'syncbreak13',msCard(280,142,300,90,['同步被破坏','T 不再固定','固定频率电源跟不上','继续加速越来越困难'],'不是公式写错，而是经典模型的适用范围到了。'));
 add(S,seg(u,.88,1),'note13',msText(340,508,'本节和实验台都用经典模型；25～30 MeV 以外需要相对论修正或新型加速器','tm','教材只要求知道限制原因，不要求相对论计算。'));
});

chapter('3 · 对照、误区与总收束');
step(13,'把两台仪器放在一起看：质谱仪利用“同一加速电压下半径 r∝√(m/q)”，把不同离子分开或由半径反推比荷 q/m=2U/(B²r²)；回旋加速器利用“周期与速率无关”，让同一粒子反复被加速。一个是测量和分离，一个是制造高能粒子。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.06,.2),'ms14',msCard(170,106,270,82,['质谱仪','看半径差异','测 q/m、分离同位素'],'磁场半径是“读数”。'));
 add(S,seg(u,.06,.2),'cy14',msCard(510,106,270,82,['回旋加速器','靠周期不变','反复加速到高能量'],'恒定周期是“节拍器”。'));
 const yb=330;
 add(S,seg(u,.2,.34),'msmini14',msLines([msArcPts(196,yb,66,0,180,34),msArcPts(196,yb,86,0,180,34)],MS_GREEN,2.7,'质谱仪：不同质量走不同半径。',false,true,[.6]));
 add(S,seg(u,.28,.42),'msline14',msLines([[[64,yb],[328,yb]]],MS_GRAY,4,'底片。'));
 add(S,seg(u,.38,.52),'cymini14a',msCircle(510,yb-22,36,MS_AMBER,2.4,'回旋加速器：同一粒子半径逐次增大。',true));
 add(S,seg(u,.44,.58),'cymini14b',msCircle(510,yb-22,66,MS_GREEN,2.4,'周期仍相同。',true));
 add(S,seg(u,.58,.74),'vs14',msCard(340,452,590,76,['不要把两套逻辑混在一起','质谱仪：不同粒子、同一加速过程 → 比半径','回旋加速器：同一粒子、一次次加速 → 靠同步'],'对象不同，利用的规律也不同。'));
 add(S,seg(u,.78,1),'selector14',msText(340,506,'带速度选择器的质谱仪是变式；教材正文模型是“同一加速电压”，不是天然同一速度','tm','做变式题时先看清粒子进入偏转磁场前经过了什么装置。'));
});
step(14,'本节最后收束成两条链。质谱仪：qU=½mv² → v=√(2qU/m) → r=mv/qB → r=(1/B)√(2mU/q)。回旋加速器：T=2πm/qB 不变 → 电源频率 f=qB/(2πm) 固定 → 每次过缝加 qU → 最大动能 Ekmax=q²B²R²/(2m)。教材练习的符号答案也正好是这两组。',(S,u)=>{
 msWipe(S,u);
 add(S,seg(u,.06,.2),'sum15a',msCard(340,96,590,86,['质谱仪推导链','qU = ½mv²  →  v = √(2qU/m)','r = mv/qB  →  r = (1/B)√(2mU/q)','测 r 反推 q/m = 2U/(B²r²)'],'教材第17～18页。'));
 add(S,seg(u,.22,.38),'sum15b',msCard(340,214,590,92,['回旋加速器同步链','T = 2πm/qB 与 v、r 无关','f = qB/(2πm)','每次过缝 ΔK = qU'],'教材第19～20页。'));
 add(S,seg(u,.38,.56),'sum15c',msCard(340,334,590,92,['最大动能','到最大回旋半径 R 时 v = qBR/m','Ekmax = q²B²R²/(2m)','与加速电压 U 无关'],'教材练习第2题与第4题(3)的符号答案。'));
 add(S,seg(u,.56,.72),'sum15d',msCard(340,438,590,70,['已验算','练习1：1.08² = 1.1664 ≈ 1.17','练习4(2)：f = qB/(2πm)','与教材习题答案一致'],'数值和符号结果都已核对。'));
 add(S,seg(u,.76,1),'go15',msText(340,508,'现在到实验台：调 U、B、R 和粒子，看“U 不改变最大能量”是否真的发生','th','重点观察：速率增大、半径增大，但半圈时间不变。'));
});

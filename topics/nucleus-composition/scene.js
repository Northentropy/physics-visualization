/* 原子核的组成 · 分步导览。所有状态都写成进度 u 的函数。 */
function ncHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function ncArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${ncHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('ncSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('ncCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('ncArrow',(it,T,o,tp)=>`<g${o}${tp}>${ncArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`);

const NC_RED='#dc2626',NC_ORANGE='#f97316',NC_YELLOW='#eab308',NC_BLUE='#2563eb',NC_CYAN='#0891b2',NC_PURPLE='#7c3aed',NC_GREEN='#059669',NC_GRAY='#64748b',NC_DARK='#1f2937';
const ncWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const ncText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const ncCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'ncCard',x,y,w,h,rows,tip,align});
const ncArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3,dash=false)=>({type:'ncArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const ncSvg=(html,tip='')=>({type:'ncSvg',html,tip,x:0,y:0,w:680,h:540});
function ncT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function ncLine(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function ncWavePath(x,y,len,amp,nw,phase=0){
 const pts=[];for(let i=0;i<=90;i++){const xx=x+len*i/90,yy=y-amp*Math.sin(2*Math.PI*(i/90*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
/* 原子核示意：Z 个质子（红，标 p）+ N 个中子（蓝，标 n），超出上限只画部分并标注 */
function ncNucleusSvg(cx,cy,Z,N,opts={}){
 const maxShow=opts.maxShow||42,r=opts.r||11;
 const total=Z+N,showN=Math.min(total,maxShow);
 /* 按质子数比例决定画多少质子 */
 const showP=Math.min(Z,Math.max(1,Math.round(showN*Z/Math.max(1,total))));
 const showM=Math.min(N,showN-showP);
 /* 用 sunflower 螺旋布点 */
 const golden=2.39996,pts=[];
 const R=opts.R||86;
 for(let i=0;i<showN;i++){
  const frac=(i+.5)/showN;
  const rad=R*Math.sqrt(frac),ang=i*golden;
  pts.push([cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)]);
 }
 let s=`<circle cx="${cx}" cy="${cy}" r="${R+16}" fill="${NC_GRAY}" opacity=".08" data-tip="${esc('原子核的大小示意（半径约 10⁻¹⁵ m）。')}"/>`;
 for(let i=0;i<showN;i++){
  const isP=i<showP;
  const col=isP?NC_RED:NC_BLUE;
  s+=`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="${r}" fill="${col}" stroke="var(--surface)" stroke-width="1.2" data-tip="${esc(isP?'质子 p：带正电，是核子之一。':'中子 n：不带电，是核子之一。')}"/>`;
 }
 /* 质子画 + 号，中子画 n */
 for(let i=0;i<showP&&i<showN;i++){
  const p=pts[i];
  s+=ncT(p[0],p[1],'p','tiny','middle');
 }
 for(let i=showP;i<showN;i++){
  const p=pts[i];
  s+=ncT(p[0],p[1],'n','tiny','middle');
 }
 if(total>showN)s+=ncT(cx,cy+R+34,`图中只画出 ${showN} 个核子作示意（实际共 ${total} 个）`,'tiny','middle');
 return s;
}
/* 三种射线磁偏转示意：α 缓弯向上、β 急弯向下、γ 直行 */
function ncRaySplitSvg(phase){
 const x0=120,y0=270,L=300;
 let s='';
 /* 磁场区域 */
 s+=`<rect x="230" y="90" width="220" height="330" rx="10" fill="${NC_BLUE}" opacity=".07" stroke="${NC_BLUE}" stroke-width="1.4" stroke-dasharray="6 5" data-tip="${esc('磁场区域：B 方向垂直纸面向里（⊗）。带电粒子受洛伦兹力偏转。')}"/>`;
 s+=ncT(340,78,'磁场 B（⊗ 向里）','th','middle','教材图 5.1-1 的磁场方向；偏转方向取决于电荷符号。');
  /* γ 直线 */
 s+=ncLine(80,y0,560,y0,NC_GRAY,3,false,.9,'γ 射线：不带电，不偏转。')+ncT(575,y0,'γ','th','start','不带电的电磁波。');
 /* α 轨迹：先直后向上弯 */
 const a1=ncRayPath(80,y0,230,y0,340,150,phase,'up');
 s+=a1+ncT(430,140,'α','th','start','α 射线：带正电、质量大，偏转缓、半径大。');
 /* β 轨迹：向下急弯 */
 const b1=ncRayPath(80,y0+26,230,y0+26,430,400,phase,'down');
 s+=b1+ncT(455,415,'β','th','start','β 射线：带负电、质量小，偏转急、方向与 α 相反。');
 /* 入射束 */
 s+=ncLine(40,y0,80,y0,NC_ORANGE,3)+ncLine(40,y0+26,80,y0+26,NC_RED,3);
 return s;
}
/* 生成一条带偏转的射线路径（phase 为行进进度） */
function ncRayPath(x1,y1,x2,y2,xe,ye,phase,dir){
 /* 粒子从左向右运动，过 x2 后开始偏转；phase 0..1 控制可见长度 */
 const total=phase;
 /* 用两段近似：直线段 + 二次贝塞尔弯段 */
 const ex=x1+(xe-x1)*total, ey=y1+(ye-y1)*total*Math.max(0,(total-0.35)/0.65);
 const cxp=(x2+xe)/2, cyp=dir==='up'?(y2+ye)/2-60:(y2+ye)/2+60;
 const d=`M${x1} ${y1} L${x2} ${y2} Q${cxp} ${cyp} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
 return `<path d="${d}" fill="none" stroke="${dir==='up'?NC_ORANGE:NC_RED}" stroke-width="3" stroke-linecap="round" data-tip="${esc(dir==='up'?'α 粒子流：带正电。':'β 粒子流：带负电（电子）。')}"/>`;
}
chapter('1 · 天然放射现象与三种射线');
step(13,'1896 年，法国物理学家贝克勒尔把包在黑纸里的照相底片和能发荧光的铀盐一起放进抽屉，几天后底片却感光了——阳光透不过黑纸，说明铀盐自己在发出一种看不见的射线。这是人类第一次接触到原子核内部的信息。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.24),'bec1',ncSvg(
  `<rect x="230" y="150" width="220" height="150" rx="10" fill="${NC_YELLOW}" opacity=".15" stroke="${NC_YELLOW}" stroke-width="2" data-tip="${esc('抽屉：阴天实验材料被放进抽屉几天，底片仍感光。')}"/>`+
  ncT(340,120,'铀盐 + 黑纸包裹的底片','th','middle','1896 年贝克勒尔的实验。')+
  `<rect x="255" y="175" width="170" height="100" rx="6" fill="#0f172a" stroke="${NC_GRAY}"/>`+
  ncT(340,228,'底片感光','th','middle','黑色轮廓显示铀盐位置。')+
  `<path d="${ncWavePath(300,285,80,8,4,0)}" fill="none" stroke="${NC_PURPLE}" stroke-width="2.4"/>`+
  `<path d="${ncWavePath(330,305,80,8,4,1.5)}" fill="none" stroke="${NC_PURPLE}" stroke-width="2.4"/>`+
  ncT(430,300,'看不见的射线','th','start','射线能穿透黑纸。'),
 '贝克勒尔最初想研究荧光与 X 射线的关系，阴天意外让他发现铀盐无需光照也能使底片感光。'));
 add(S,seg(u,.4,.64),'concl1',ncCard(340,390,600,80,['铀盐发出一种能穿透黑纸的“神秘射线”','1896 年 3 月 2 日，贝克勒尔在法国科学院例会公布这一发现'],'当时还不知道这种射线是什么——这正是本节要回答的问题。'));
 add(S,seg(u,.72,.94),'next1',ncText(340,470,'波兰裔法国物理学家玛丽·居里和丈夫皮埃尔·居里接着研究铀矿','th','他们的发现让“放射性”成为一个普遍概念。'));
});
step(13,'居里夫妇发现沥青铀矿的射线强度比按含铀量计算的预期强得多，从中分离出两种新元素——钋（Po）和镭（Ra）。物质发出射线的性质称为放射性，具有放射性的元素称为放射性元素。后来发现：原子序数大于 83 的元素都能自发发出射线，小于等于 83 的有的也能。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.05,.2),'curie2',ncCard(205,130,300,110,['沥青铀矿之谜','射线强度 > 按含铀量的预期','→ 里面还有别的放射性元素'],'1898 年：钋（放射性比铀强 400 倍）；同年 12 月：镭（比铀强百万倍）。'));
 add(S,seg(u,.05,.2),'def2',ncCard(475,130,300,110,['放射性（radioactivity）','物质发出射线的性质','放射性元素：具有放射性的元素'],'不是少数元素的专利。'));
 add(S,seg(u,.3,.52),'range2',ncCard(340,290,600,76,['原子序数 > 83 的元素：都能自发发出射线','原子序数 ≤ 83 的元素：有的也能发出射线','放射性元素自发发出射线的现象 = 天然放射现象'],'“天然”指不需要外界轰击就自发发生。'));
 add(S,seg(u,.6,.82),'award2',ncText(340,390,'1903 年，贝克勒尔与居里夫妇同获诺贝尔物理学奖；1911 年居里夫人又因镭和钋获诺贝尔化学奖','th','两次诺奖得主。'));
 add(S,seg(u,.84,.97),'nobel2',ncText(340,440,'她可能因长期受到射线照射，死于白血病','tm','放射性研究的早期代价。'));
});
step(13,'关键证据来了：如果一种元素具有放射性，无论它以单质存在还是以化合物形式存在，都具有放射性，而且强度不受温度、外界压强影响。元素的化学性质决定于核外电子——射线与这些电子无关，这就说明射线来自原子核内部，原子核是有结构的。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.24),'exp3a',ncCard(170,140,280,120,['实验事实','单质 = 化合物 都放射','温度、压强不影响强度'],'放射性是元素自身的性质。'));
 add(S,seg(u,.06,.24),'exp3b',ncCard(510,140,280,120,['推理','化学性质由核外电子决定','射线却不受化学状态影响','→ 射线与核外电子无关'],'只剩一个来源：原子核内部。'));
 add(S,seg(u,.4,.62),'concl3',ncCard(340,310,600,86,['结论','射线来自原子核内部','原子核内部有结构','天然放射现象的发现开启了核结构研究'],'这是本节的逻辑主线。'));
 add(S,seg(u,.68,.9),'xray3',ncCard(340,430,600,70,['注意区分：X 射线不是放射性','伦琴 1895 年发现的 X 射线是原子内层电子跃迁发出的电磁波','贝克勒尔正是想验证“铀盐发出的射线是不是 X 射线”，结果证明不是'],'科学漫步栏目内容。'));
});
step(13,'那射线到底是什么？把放射源放进铅容器，射线从小孔射出成为细束；在射线经过的空间加磁场，射线分裂成三束：两束向不同方向偏转（是带电粒子流），一束不偏转（不带电）。于是人们把它们分别叫作 α 射线、β 射线和 γ 射线。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.05,.3),'exp4',ncSvg(ncRaySplitSvg(seg(u,.3,.9)),'放射源的射线经磁场分成三束；偏转方向示意，不做定量计算。'));
 add(S,seg(u,.5,.72),'names4',ncCard(340,455,600,52,['α 射线、β 射线：带电粒子流 → 在磁场中偏转','γ 射线：不带电 → 在磁场中不偏转'],'两束偏转方向相反，说明它们电荷符号不同。'));
});
step(13,'三种射线的特征经多方面研究确认：α 射线是 α 粒子流，带正电、电荷量是电子的 2 倍、质量是氢原子的 4 倍、组成与氦原子核相同，速度约光速的 1/10，电离作用强、穿透能力弱——空气中只能前进几厘米，一张纸就能挡住。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.24),'alpha5',ncCard(340,140,600,130,['α 射线 = α 粒子流','带正电，电荷量 = 2e（电子的 2 倍）','质量 ≈ 4 倍氢原子 = 氦原子核','速度可达光速的 1/10'],'穿透能力最弱：空气中几厘米、一张纸即可挡住；电离作用最强。','middle'));
 add(S,seg(u,.4,.66),'ion5',ncSvg(
  `<circle cx="170" cy="300" r="30" fill="${NC_ORANGE}" opacity=".2" stroke="${NC_ORANGE}" stroke-width="2"/>`+
  ncT(170,300,'α','th','middle','α 粒子')+
  `<path d="${ncWavePath(250,290,120,10,4,0)}" fill="none" stroke="${NC_GRAY}" stroke-width="2.4"/>`+
  `<path d="${ncWavePath(390,310,120,10,4,2)}" fill="none" stroke="${NC_GRAY}" stroke-width="2.4"/>`+
  ncT(170,352,'把气体分子电离成离子','tm','middle','α 粒子带正电且质量大，容易把电子从气体分子上剥离——电离作用强。')+
  ncT(170,378,'所以穿透弱：与微粒作用时很快损失能量','tm','middle','电离强 ⟺ 穿透弱，这是贯穿本节的对应关系。'),
 '电离作用是射线使原子中的电子脱离核束缚成为自由电子的过程。'));
 add(S,seg(u,.72,.94),'foil5',ncText(340,455,'用一张纸就能把 α 射线挡住——它根本到不了更深处','th','穿透能力最弱。'));
});
step(13,'β 射线是高速电子流，速度可以接近光速，电离作用较弱、穿透能力较强，能穿透黑纸和几毫米厚的铝板。γ 射线是一种电磁波，波长很短的光子，波长在 10⁻¹⁰ m 以下，电离作用更弱、穿透能力更强，甚至能穿透几厘米厚的铅板和几十厘米厚的混凝土。',(S,u)=>{
 ncWipe(S,u);
 const rows=[
  ['α 射线','α 粒子流（氦核）','带正电','强','弱','纸即可挡住'],
  ['β 射线','电子流','带负电','较弱','较强','穿几毫米铝板'],
  ['γ 射线','电磁波（光子）','不带电','最弱','最强','穿几厘米铅板']
 ];
 rows.forEach((r,i)=>{
  const xx=340,yy=130+i*105;
  add(S,seg(u,.08+i*.14,.4+i*.14),'cmp6'+i,ncCard(xx,yy,620,92,[r[0]+'：'+r[1],'电荷：'+r[2]+'；电离作用：'+r[3]+'；穿透能力：'+r[4]+'（'+r[5]+'）'],'三种射线电离能力与穿透能力恰好相反。','middle'));
 });
 add(S,seg(u,.72,.94),'like6',ncText(340,470,'γ 射线的本质与 X 射线同类——都是波长很短的电磁波','th','教材练习第 2 题的答案：γ 射线更像 X 射线。'));
});
step(13,'在威耳逊云室中能看到射线的径迹：α 粒子质量大，在气体中不易改变方向，且电离本领大、沿途离子多，所以径迹直而清晰；高速 β 粒子径迹又细又直，低速 β 粒子径迹又短又粗而且弯曲；γ 射线电离本领很小，一般看不到径迹。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.3),'cloud7',ncSvg(
  `<rect x="90" y="110" width="500" height="240" rx="14" fill="${NC_CYAN}" opacity=".06" stroke="${NC_CYAN}" stroke-width="1.6" stroke-dasharray="8 6" data-tip="${esc('威耳逊云室（1912 年发明）：过饱和酒精蒸气中，粒子电离的离子成为雾滴核心，显示出运动径迹。')}"/>`+
  ncT(340,96,'威耳逊云室中的径迹（示意）','th','middle','雾滴沿粒子路径凝结。')+
  `<path d="M140 300 L420 300" stroke="${NC_ORANGE}" stroke-width="4" stroke-linecap="round" data-tip="${esc('α 粒子径迹：直而清晰。')}"/>`+
  ncT(280,322,'α：直而清晰','th','middle','质量大不易偏转 + 电离强 → 离子多 → 雾滴密。')+
  `<path d="M140 350 C220 340 260 360 300 348 C340 336 380 356 430 344" fill="none" stroke="${NC_RED}" stroke-width="2.2" data-tip="${esc('β 粒子径迹：细而弯曲（低速时更弯）。')}"/>`+
  ncT(285,382,'β：细而弯曲','th','middle','质量小容易偏转。')+
  ncT(500,290,'γ：看不到径迹','ts','end','电离本领太小，几乎不留雾滴。'),
 '拓展学习栏目内容：云室内部有可上下移动的活塞，上盖透明。'));
 add(S,seg(u,.5,.78),'why7',ncCard(340,455,600,58,['径迹直 ↔ 质量大、不易改变方向','径迹清晰 ↔ 电离作用强、离子多','γ 无径迹 ↔ 电离作用最弱','这与三种射线的性质完全对应'],'用同一台装置交叉验证了 α、β、γ 的特征。'));
});
step(13,'1919 年，卢瑟福用镭放射出的 α 粒子轰击氮原子核，从氮核中打出一种新粒子。按它在电场和磁场中的偏转测出质量和电荷，原来它就是氢原子核——质子 p，带正电、电荷量与一个电子相等，质量 mp=1.672 621 898×10⁻²⁷ kg。后来从氟、钠、铝等核中也打出了质子，断定质子是原子核的组成部分。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.3),'rutherford8',ncSvg(
  `<circle cx="170" cy="210" r="34" fill="${NC_BLUE}" opacity=".25" stroke="${NC_BLUE}" stroke-width="2" data-tip="${esc('氮原子核示意。')}"/>`+
  ncT(170,210,'¹⁴₇N','th','middle','氮核')+
  `<circle cx="380" cy="210" r="30" fill="${NC_PURPLE}" opacity=".25" stroke="${NC_PURPLE}" stroke-width="2" data-tip="${esc('α 粒子：氦原子核。')}"/>`+
  ncT(380,210,'α','th','middle','α 粒子源')+
  `<path d="M330 210 Q250 130 205 195" fill="none" stroke="${NC_ORANGE}" stroke-width="3" stroke-dasharray="7 5" data-tip="${esc('α 粒子轰击氮核（示意路径）。')}"/>`+
  ncT(255,105,'轰击','th','middle')+
  `<circle cx="470" cy="250" r="16" fill="${NC_RED}" stroke="var(--border-strong)" data-tip="${esc('被打出的质子：氢原子核。')}"/>`+
  ncT(470,282,'质子 p','th','middle','电荷量 +e，质量 1.67×10⁻²⁷ kg。')+
  ncT(330,340,'¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H','th','middle','α 粒子轰击把氮核变成了氧核——原子核可以改变。')+
  ncT(330,368,'（教材图 5.1-4 的示意）','ts','middle'),
 '1919 年卢瑟福的 α 散射实验把质子从氮核中打了出来，这是核反应的开端。'));
 add(S,seg(u,.42,.66),'proton8',ncCard(340,440,600,66,['质子 p：带正电，电荷量与一个电子相等','mp = 1.672 621 898×10⁻²⁷ kg','从氟、钠、铝等原子核中也打出了质子 → 质子是原子核的组成部分'],'α 粒子本身就是氦原子核，由 2 个质子和 2 个中子组成。'));
 add(S,seg(u,.7,.94),'leap8',ncText(340,505,'但原子核里只有质子吗？卢瑟福猜想：还有一种不带电、质量与质子相近的粒子','th','1932 年查德威克证实了它。'));
});
step(13,'核的质量与电荷量之比大于质子的相应比值，卢瑟福猜想核内还有另一种粒子：质量与质子相同但不带电，叫中子。1932 年，卢瑟福的学生查德威克通过实验证实了这个猜想。中子不带电，用 n 表示，质量 mn=1.674 927 471×10⁻²⁷ kg，只比质子约大千分之一。质子和中子统称为核子。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.26),'neutron9',ncCard(340,140,600,120,['中子 n：不带电','mn = 1.674 927 471×10⁻²⁷ kg','与质子质量非常接近（约大千分之一）','1932 年查德威克证实','质子 + 中子 = 核子（nucleon）'],'核子的定义是原子核的组成成分。'));
 add(S,seg(u,.36,.6),'compare9',ncSvg(
  ncNucleusSvg(200,300,2,2,{R:64,r:13,maxShow:10})+
  ncT(200,392,'⁴₂He（α 粒子）','th','middle','2 个质子（红 p）+ 2 个中子（蓝 n）')+
  ncT(200,420,'质子数 Z=2，中子数 N=2','tm','middle')+
  ncNucleusSvg(480,300,1,1,{R:52,r:13,maxShow:4})+
  ncT(480,392,'¹₁H（质子）','th','middle','1 个质子、0 个中子')+
  ncT(480,420,'氢原子核就是质子','tm','middle'),
 '核子在核内的排布只是示意，不代表真实结构。'));
 add(S,seg(u,.68,.92),'sum9',ncCard(340,488,600,44,['原子核 = 质子 + 中子','它们都是核子；中子不带电所以不影响核的电荷','但中子贡献了核的大部分质量'],'这就是“原子核的组成”的答案。'));
});
chapter('2 · 原子核的表示与同位素');
step(13,'由于中子不带电，原子核所带的电荷等于核内质子电荷的总和，总是质子电荷的整数倍。这个整数叫原子核的电荷数，用 Z 表示——它就是核内的质子数，也就是这种元素的原子序数。原子核的质量几乎等于核子质量的整数倍，这个整数叫质量数，用 A 表示，即核内的核子数。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.26),'Z10',ncCard(205,150,300,120,['电荷数 Z','= 核内质子数','= 原子序数','= 元素在周期表中的位置'],'中子不带电，不贡献电荷。'));
 add(S,seg(u,.06,.26),'A10',ncCard(475,150,300,120,['质量数 A','= 核内核子数','= 质子数 + 中子数','质子、中子质量几乎相等'],'教材提醒：质量数不是核的质量，电荷数也不是核所带电荷量的数值。'));
 add(S,seg(u,.36,.62),'warn10',ncCard(340,320,620,74,['教材原文提醒','“原子核的电荷数不是它所带的电荷量，质量数也不是它的质量”','Z、A 是整数编号，不是物理量的测量值'],'质子的电荷量是 +e，核的电荷量是 Ze；核的质量约为 A×1.67×10⁻²⁷ kg。'));
 add(S,seg(u,.7,.94),'form10',ncCard(340,440,600,60,['中子数 N = A − Z','例如 ²³⁸₉₂U：A=238，Z=92 → N=146'],'计算核子数的基本功。'));
});
step(13,'原子核常用符号 A/Z X 表示：X 是元素符号，A 是质量数（写在左上角），Z 是电荷数即原子序数（写在左下角）。例如氦原子核 ⁴₂He 有 2 个质子和 2 个中子；²³⁸₉₂U 是一种铀核，质量数 238、电荷数 92，即核内有 92 个质子、146 个中子；氢原子核 ¹₁H 只有 1 个质子，可以表示质子本身。',(S,u)=>{
 ncWipe(S,u);
 const nots=[['⁴₂He','氦核','Z=2，N=2，A=4','α 粒子就是氦核'],['¹₁H','氢核（质子）','Z=1，N=0，A=1','一个质子'],['²³⁸₉₂U','铀-238','Z=92，N=146，A=238','重核的典型']];
 nots.forEach((n,i)=>{
  const xx=120+i*220,yy=180;
  add(S,seg(u,.1+i*.16,.42+i*.16),'nt11'+i,ncCard(xx,yy,200,150,[n[0],n[1],n[2],n[3]],'A 在左上，Z 在左下。','middle'));
 });
 add(S,seg(u,.6,.86),'read11',ncCard(340,390,600,80,['读法：先看 Z 定元素，再看 A−Z 得中子数','²³⁸₉₂U：铀元素，92 个质子，238−92=146 个中子','质子数相同的核属于同一种元素'],'符号读法是解题的第一步。'));
 add(S,seg(u,.88,1),'iso11',ncText(340,505,'同种元素中子数可以不同——这就引出了同位素','th','下一步展开。'));
});
step(13,'元素的性质与核外电子密切相关。同种元素的原子质子数相同、核外电子数也相同，具有相同的化学性质；但它们的中子数可能不同。这些质子数相同而中子数不同的原子互称同位素，在元素周期表中处于同一位置。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.06,.24),'iso12a',ncCard(205,140,300,110,['同位素（isotope）','质子数 Z 相同','中子数 N 不同','→ 同种元素','→ 化学性质相同'],'周期表中位置相同。'));
 add(S,seg(u,.24,.46),'iso12b',ncCard(475,140,300,110,['氢的三种同位素','氕 ¹₁H（Z=1,N=0）','氘 ²₁H（Z=1,N=1）','氚 ³₁H（Z=1,N=2）'],'重氢、超重氢是别称。','middle'));
 add(S,seg(u,.5,.72),'iso12c',ncCard(340,320,600,80,['铀的同位素','²³⁴₉₂U：92 质子，142 中子','²³⁵₉₂U：92 质子，143 中子','²³⁸₉₂U：92 质子，146 中子','质子数全是 92 → 都是铀'],'只有中子数不同。','middle'));
 add(S,seg(u,.78,.94),'why12',ncText(340,450,'为什么化学性质相同？因为化学性质由核外电子数决定，而同位素核外电子数相同','th','核内中子数不同不影响化学行为。'));
});
step(13,'回顾本节：1896 年贝克勒尔发现天然放射现象，居里夫妇分离出钋和镭；放射性与元素种类有关、与物理化学状态无关，证明射线来自原子核内部；磁场把射线分成带正电的 α 粒子流、带负电的电子流 β 射线和不带电的 γ 射线；卢瑟福打出质子、查德威克证实中子，质子和中子统称核子；用 A/Z X 表示原子核，Z 是质子数、A 是核子数；同位素是质子数相同、中子数不同的原子。',(S,u)=>{
 ncWipe(S,u);
 add(S,seg(u,.05,.2),'f1',ncCard(170,140,280,96,['① 发现','1896 贝克勒尔','铀盐使底片感光'],'天然放射现象。'));
 add(S,seg(u,.16,.32),'f2',ncCard(510,140,280,96,['② 放射性','与元素种类有关','与温度压强无关'],'→ 射线来自原子核。'));
 add(S,seg(u,.3,.47),'f3',ncCard(170,290,280,96,['③ 三种射线','α 氦核流（正电）','β 电子流（负电）','γ 电磁波（不带电）'],'电离强↔穿透弱。'));
 add(S,seg(u,.43,.6),'f4',ncCard(510,290,280,96,['④ 核的组成','质子 p + 中子 n','统称核子'],'卢瑟福 1919、查德威克 1932。'));
 add(S,seg(u,.62,.86),'f5',ncCard(340,420,600,80,['⑤ 表示与同位素','A/Z X：A=核子数，Z=质子数=原子序数','同位素：Z 同、N 不同，如 ¹₁H、²₁H、³₁H'],'计算中子数：N = A − Z。'));
 add(S,seg(u,.88,1),'go',ncText(340,512,'接下来在实验台选择核素，看原子核里到底有多少质子和中子','th','也可以模拟三种射线穿过磁场的偏转。'));
});

/* “基本”粒子 · 分步导览。教材边界：粒子分类、反粒子性质、夸克种类与电荷、
   标准模型构成均按教材原文；质子=uud、中子=udd 为拓展说明；对撞轨迹为示意。 */
const EP_RED='#dc2626',EP_ORANGE='#f97316',EP_GREEN='#059669',EP_CYAN='#0891b2',EP_BLUE='#2563eb',EP_PUR='#7c3aed',EP_GRAY='#64748b',EP_GOLD='#b45309';
registerType('epSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('epCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function epT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function epLine(x1,y1,x2,y2,color=EP_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function epHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function epArrow(x1,y1,x2,y2,color=EP_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+epHead(x2,y2,Math.atan2(dy,dx),color,7)}
function epCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function epRect(x,y,w,h,fill,stroke='',rx=10,tip='',op=1){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
/* 面板：矩形+自动换行（第一行 th，其余 tm） */
function epPanel(x,y,w,h,rows,stroke=EP_GRAY,tip=''){
 const lines=[];
 rows.forEach((r,i)=>{
  const maxCh=Math.max(4,Math.floor((w-22)/(i===0?14.5:13.2)));
  const parts=String(r).match(new RegExp('.{1,'+maxCh+'}','g'))||[String(r)];
  parts.forEach((p,j)=>lines.push({t:p,first:i===0&&j===0}));
 });
 const lh=21,first=y-(lines.length-1)*lh/2;
 let s=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="${stroke}" stroke-width="1.8"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 lines.forEach((L,i)=>{s+=epT(x,first+i*lh,L.t,L.first?'th':'tm')});
 return s;
}
function epRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function epWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function epPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function epSvg(html,tip='',extra={}){return{type:'epSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function epCard(x,y,w,h,rows,tip='',extra={}){return{type:'epCard',x,y,w,h,rows,tip,...extra}}

/* ============ 第1步 引入：对撞轨迹 ============ */
function epIntroSvg(){
 let s='';
 s+=epT(340,40,'质子对质子碰撞后，粒子在探测器里留下的轨迹','th');
 /* 中心碰撞点 + 轨迹 */
 s+=epCircle(340,280,10,'#fde68a',EP_GOLD,'对撞点：两个质子在这里迎头相撞','对撞点');
 const cols=[EP_RED,EP_BLUE,EP_GREEN,EP_ORANGE,EP_PUR,EP_CYAN,EP_GRAY];
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7+epRand(i)*.3,r1=30+rnd2(i)*60,r2=120+rnd2(i+9)*200;
  const bend=epRand(i+30)*80-40;
  const x1=340+Math.cos(a)*r1,y1=280+Math.sin(a)*r1*.8;
  const x2=340+Math.cos(a)*r2,y2=280+Math.sin(a)*r2*.8+bend;
  const c=cols[i%cols.length];
  s+=epLine(x1,y1,(x1+x2)/2,(y1+y2)/2+bend*.3,c,1.8)+epLine((x1+x2)/2,(y1+y2)/2+bend*.3,x2,y2,c,1.8);
  s+=epCircle(x2,y2,3.4,c,'','飞出的新粒子（示意轨迹）',.9);
 }
 function rnd2(i){const x=Math.sin(i*91.7+17.3)*24634.6345;return x-Math.floor(x)}
 s+=epPanel(340,472,560,56,["20 世纪，人们通过对粒子碰撞和宇宙线的观测","发现了很多新粒子。这些粒子分为哪几类？彼此间有什么关系？"],EP_BLUE);
 return s;
}
/* ============ 第2步 早期“基本粒子”观念 ============ */
function epOldViewSvg(){
 let s='';
 s+=epT(340,40,'直到 19 世纪末，人们认为原子是不可再分的最小微粒','th');
 const items=[['光子','电磁场的量子'],['电子','带负电，构成原子的一部分'],['质子','带正电，与中子组成原子核'],['中子','不带电，与质子组成原子核']];
 items.forEach((it,i)=>{
  const x=130+i*140;
  s+=epPanel(x,190,120,120,[it[0],it[1]],i===0?EP_CYAN:(i===1?EP_BLUE:(i===2?EP_RED:EP_GRAY)));
 });
 s+=epArrow(340,270,340,320,EP_GRAY,3);
 s+=epPanel(340,390,520,130,["于是许多人认为：光子、电子、质子和中子","是组成物质的不可再分的最基本的粒子","——把它们叫作“基本粒子”","19 世纪末的物理学图景：原子 = 原子核（质子+中子）＋ 电子"],EP_GOLD);
 return s;
}
/* ============ 第3步 去掉“基本”二字 ============ */
function epWhyNotSvg(){
 let s='';
 s+=epT(340,40,'为什么说这些粒子并不“基本”？两个原因','th');
 /* 左：新粒子太多 */
 s+=epRect(50,90,280,240,'var(--surface1)',EP_RED,14)+epT(190,114,'原因一','th')+epT(190,140,'数以百计的新粒子被发现','tm');
 s+=epT(190,170,'它们并不能看作由','tm');
 s+=epT(190,192,'质子、中子、电子组成的','tm');
 for(let i=0;i<18;i++){
  const x=80+epRand(i)*220,y=215+epRand(i+40)*95;
  s+=epCircle(x,y,4,cols7(i),'','新发现的粒子（示意）',.8);
 }
 function cols7(i){return[EP_RED,EP_BLUE,EP_GREEN,EP_ORANGE,EP_PUR,EP_CYAN][i%6]}
 /* 右：质子中子有结构 */
 s+=epRect(360,90,270,240,'var(--surface1)',EP_BLUE,14)+epT(495,114,'原因二','th')+epT(495,140,'质子、中子等本身','tm')+epT(495,162,'也有自己的复杂结构','tm');
 s+=epCircle(495,240,52,'#fef3c7',EP_GOLD,14,'原子核（示意）');
 for(let i=0;i<10;i++){
  const a=i*2.1,r=14+epRand(i+7)*30;
  s+=epCircle(495+Math.cos(a)*r,240+Math.sin(a)*r,5,i<5?EP_RED:EP_GRAY,'','内部结构（夸克，示意）',.9);
 }
 /* 底部结论 */
 s+=epPanel(340,420,560,110,["所以从 20 世纪后半期起","就将“基本”二字去掉，统称为粒子","现在已经发现的粒子达 400 多种"],EP_PUR);
 return s;
}
/* ============ 第4步 宇宙线时代 ============ */
function epCosmicSvg(){
 let s='';
 s+=epT(340,40,'从 20 世纪 30 年代起：宇宙线研究陆续发现新粒子','th');
 /* 宇宙线示意 */
 for(let i=0;i<5;i++){
  const x=90+i*120;
  s+=epArrow(x,110,x-30,190,EP_CYAN,2.2,'宇宙线：来自宇宙的高能粒子流（示意）');
 }
 /* 时间线 */
 const items=[['1932','正电子'],['1937','μ子'],['1947','K 介子和 π 介子'],['此后','还发现了超子等']];
 const xs=[110,290,470,620];
 epLine(60,300,640,300,EP_GRAY,2.4);
 items.forEach((it,i)=>{
  const x=xs[i];
  s+=epCircle(x,300,7,EP_BLUE,'var(--surface)','');
  s+=epT(x,272,it[0],'th')+epT(x,330,it[1],'tm');
 });
 s+=epPanel(340,450,560,90,["宇宙线：来自宇宙空间的高能粒子流","它们撞上大气层时会产生新粒子——","新粒子最初就是这样被发现的","后来还发现了一些质量比质子大很多的粒子，叫作超子"],EP_CYAN);
 return s;
}
/* ============ 第5步 加速器与对撞机 ============ */
function epColliderSvg(){
 let s='';
 s+=epT(340,40,'1932 年发明的粒子加速器，让研究不再单纯依赖宇宙线','th');
 /* 加速器示意 */
 s+=epRect(50,120,200,110,'var(--surface1)',EP_BLUE,14)+epT(150,144,'粒子加速器','th');
 s+=epCircle(90,190,8,EP_RED,'','带电粒子');
 s+=epArrow(100,190,200,190,EP_RED,2.6,'把带电粒子加速到很高能量');
 s+=epT(150,228,'高能粒子','tm');
 /* 对撞机示意 */
 s+=epCircle(500,190,80,'none',EP_PUR,2.6,true,'对撞机：让高能粒子彼此对撞，可能产生新粒子');
 s+=epCircle(500,190,52,'none',EP_PUR,1.6,true,'');
 s+=epCircle(480,170,10,EP_RED,'','')+epArrow(470,160,430,120,EP_RED,2,'');
 s+=epCircle(520,210,10,EP_BLUE,'','')+epArrow(530,220,570,260,EP_BLUE,2,'');
 s+=epT(500,300,'对撞点 → 新粒子','tm');
 /* LHC 卡 */
 s+=epPanel(340,390,560,110,["欧洲核子研究中心的大型强子对撞机（LHC）","世界上最庞大的科学装置之一","周长 27 km 的圆形地下隧道","由全球 85 个国家的大学与研究机构","逾 8 000 位物理学家合作兴建，历时十余年"],EP_PUR);
 return s;
}
/* ============ 第6步 分类总览 ============ */
function epClassTreeSvg(){
 let s='';
 s+=epT(340,40,'现在已发现的粒子达 400 多种，大体分为四类','th');
 /* 中心节点 */
 s+=epPanel(340,140,220,80,['粒子','400 多种'],EP_GRAY);
 const cats=[
  ['强子','参与强相互作用','质子、中子是强子',EP_RED,180],
  ['轻子','不参与强相互作用','共 6 种，最早发现的是电子',EP_BLUE,400],
  ['规范玻色子','传递各种相互作用','光子、W/Z 玻色子、胶子',EP_GREEN,180],
  ['希格斯玻色子','希格斯场的量子激发','2012 年才被发现',EP_ORANGE,400]
 ];
 /* 先画四条连线，再画四张卡，避免线穿过卡片 */
 const pos=[[120,300],[560,300],[120,440],[560,440]];
 cats.forEach((c,i)=>{
  const [x,y]=pos[i];
  s+=epArrow(340,182,x,y-64,c[4],2.4);
 });
 cats.forEach((c,i)=>{
  const [x,y]=pos[i];
  s+=epPanel(x,y,240,110,[c[0],c[1],c[2]],c[4]);
 });
 return s;
}
/* ============ 第7步 强子与轻子 ============ */
function epHadronLeptonSvg(){
 let s='';
 s+=epT(340,40,'强子与轻子：按是否参与强相互作用区分','th');
 /* 左：强子 */
 s+=epRect(40,80,290,400,'var(--surface1)',EP_RED,14)+epT(185,106,'强子','th')+epT(185,132,'参与强相互作用','tm');
 s+=epPanel(185,210,240,90,['质子 p','带正电，是原子核的组成部分'],EP_RED);
 s+=epPanel(185,330,240,90,['中子 n','不带电，是原子核的组成部分'],EP_RED);
 s+=epT(185,420,'还有介子、超子等','tm');
 /* 右：轻子 */
 s+=epRect(350,80,290,400,'var(--surface1)',EP_BLUE,14)+epT(495,106,'轻子','th')+epT(495,132,'不参与强相互作用','tm');
 const lep=[['电子 e','最早发现的轻子'],['电子中微子 νe',''],['μ子','μ 子'],['μ子中微子 νμ',''],['τ子','τ 子'],['τ子中微子 ντ','']];
 lep.forEach((l,i)=>{
  const y=165+i*46;
  s+=epRect(370,y-17,250,36,'var(--surface)',EP_BLUE,8)+epT(385,y,l[0],'tm','start')+epT(610,y,'轻子','ts','end');
 });
 s+=epT(495,430,'每种轻子都有对应的反粒子','tm');
 s+=epT(495,452,'τ子质量比核子还大，但仍属轻子','tm');
 s+=epT(495,472,'现代实验还没有发现轻子的内部结构','th');
 return s;
}
/* ============ 第8步 反粒子 ============ */
function epAntiparticleSvg(){
 let s='';
 s+=epT(340,40,'反粒子：除电荷等性质相反外，物理性质与粒子相同','th');
 /* 电子 vs 正电子 */
 s+=epPanel(170,185,240,125,['电子','质量、电荷量数值相同','电荷：负','寿命、自旋相同'],EP_BLUE);
 s+=epT(340,185,'↔','th');
 s+=epPanel(510,185,240,125,['正电子（电子的反粒子）','质量、电荷量数值相同','电荷：正','1932 年在宇宙线中发现'],EP_RED);
 /* 质子 vs 反质子 */
 s+=epPanel(170,365,240,120,['质子','电荷：正'],EP_BLUE);
 s+=epT(340,365,'↔','th');
 s+=epPanel(510,365,240,120,['反质子（质子的反粒子）','电荷：负'],EP_RED);
 s+=epPanel(340,472,560,56,["定义：存在这样一类粒子，它们的质量、寿命、自旋等","物理性质与已发现的粒子相同，而电荷等其他性质相反"],EP_PUR);
 return s;
}
/* ============ 第9步 规范玻色子 ============ */
function epGaugeSvg(){
 let s='';
 s+=epT(340,40,'规范玻色子：传递各种相互作用的粒子','th');
 /* 三个相互作用 → 传递者 */
 const rows=[
  ['电磁相互作用','光子 γ','EP_BLUE','#dbeafe'],
  ['弱相互作用','中间玻色子 W、Z','EP_PUR','#ede9fe'],
  ['强相互作用','胶子','EP_GREEN','#d1fae5']
 ];
 const colors={电磁相互作用:EP_BLUE,弱相互作用:EP_PUR,强相互作用:EP_GREEN};
 rows.forEach((r,i)=>{
  const y=150+i*115;
  s+=epPanel(170,y,240,80,[r[0]],colors[r[0]]);
  s+=epArrow(295,y,385,y,EP_GRAY,3,'传递');
  s+=epPanel(510,y,240,80,[r[1]],colors[r[0]]);
 });
 s+=epPanel(340,466,560,66,["规范玻色子是传递相互作用的“信使”：","光子传电磁相互作用，中间玻色子传弱相互作用，胶子传强相互作用"],EP_GOLD);
 return s;
}
/* ============ 第10步 希格斯玻色子 ============ */
function epHiggsSvg(){
 let s='';
 s+=epT(340,40,'希格斯玻色子：希格斯场的量子激发','th');
 /* 希格斯场示意：底部一片“场”，粒子穿过获得质量 */
 s+=epRect(60,330,560,150,'#fef9c3',EP_GOLD,14,'希格斯场（示意）：遍布全空间的量子场');
 s+=epT(340,470,'希格斯场：基本粒子与它耦合，从而获得质量','tm');
 /* 粒子穿过场（在场区域内） */
 s+=epCircle(140,390,16,EP_BLUE,'','电子（示意）')+epT(140,368,'电子','ts');
 s+=epArrow(162,390,225,390,EP_GRAY,2.6,'穿过希格斯场')+epCircle(248,390,20,EP_BLUE,'','获得质量');
 s+=epCircle(432,390,16,EP_PUR,'','W 玻色子（示意）')+epT(432,368,'W 玻色子','ts');
 s+=epArrow(452,390,515,390,EP_GRAY,2.6,'')+epCircle(538,390,22,EP_PUR,'','获得质量');
 /* 希格斯玻色子本身 */
 s+=epPanel(340,160,300,90,['希格斯玻色子','希格斯场的量子激发','是这几种粒子中','最后一个被发现的'],EP_ORANGE);
 s+=epT(340,225,'2012 年，欧洲核子研究中心','tm');
 s+=epT(340,248,'利用大型强子对撞机发现了希格斯玻色子','th');
 return s;
}
/* ============ 第11步 夸克模型 ============ */
function epQuarkSvg(){
 let s='';
 s+=epT(340,40,'1964 年，盖尔曼等人提出夸克模型：强子由更基本的成分组成','th');
 /* 强子有结构示意 */
 s+=epCircle(170,200,56,'#fef3c7',EP_GOLD,14,'强子（质子/中子）内部有结构');
 for(let i=0;i<3;i++){
  const a=i*2.09+.5,r=22;
  s+=epCircle(170+Math.cos(a)*r,200+Math.sin(a)*r,10,i===0?EP_RED:(i===1?EP_BLUE:EP_GREEN),'','夸克（示意）',.9);
 }
 s+=epT(170,285,'强子内部结构（示意）','tm');
 /* 6 种夸克 */
 s+=epPanel(480,160,220,120,['夸克有 6 种','上 u、下 d、奇异 s','粲 c、底 b、顶 t','电荷：+2/3 e 或 −1/3 e','每种夸克都有对应的反夸克'],EP_PUR);
 /* 关键结论 */
 s+=epPanel(340,400,560,110,["夸克模型的意义","指出电子电荷不再是电荷的最小单元——存在分数电荷","但科学家们至今从未捕捉到自由的夸克","夸克不能以自由的状态单个出现，这种性质称为夸克的“禁闭”"],EP_RED);
 s+=epT(340,492,'量子色动力学：在夸克模型基础上发展的强相互作用理论','ts');
 return s;
}
/* ============ 第12步 夸克组成原子核与标准模型 ============ */
function epStructureSvg(){
 let s='';
 s+=epT(340,40,'原子核也有夸克结构；标准模型给出最基本粒子图景','th');
 /* 左：原子核结构 */
 s+=epRect(40,90,240,240,'var(--surface1)',EP_BLUE,14)+epT(160,116,'图 5.5-2 原子核结构','th');
 s+=epCircle(160,220,60,'#fef3c7',EP_GOLD,14,'原子核');
 for(let i=0;i<8;i++){
  const a=i*0.785,r=20+epRand(i+3)*32;
  s+=epCircle(160+Math.cos(a)*r,220+Math.sin(a)*r,7,i%2?EP_RED:EP_BLUE,'','核内夸克（示意）',.9);
 }
 s+=epT(160,300,'质子、中子由夸克组成','tm');
 s+=epT(160,322,'原子核内部也有夸克','tm');
 /* 右：标准模型四类 */
 s+=epRect(360,90,280,240,'var(--surface1)',EP_PUR,14)+epT(500,116,'图 5.5-3 标准模型','th');
 const sm=[['夸克','6 种＋反夸克',EP_PUR],['轻子','6 种＋反轻子',EP_BLUE],['规范玻色子','光子、W/Z、胶子',EP_GREEN],['希格斯玻色子','1 种',EP_ORANGE]];
 sm.forEach((m,i)=>{
  const y=160+i*42;
  s+=epRect(385,y-15,230,32,'var(--surface)',m[2],8)+epT(398,y,m[0],'tm','start')+epT(600,y,m[1],'ts','end');
 });
 s+=epT(500,315,'这四类是组成物质的几类最基本的粒子','tm');
 /* J/Ψ 与诺贝尔 */
 s+=epPanel(340,410,560,100,["1974 年，丁肇中领导的小组发现 J/Ψ 介子","证实了第四种夸克——粲夸克的预测","丁肇中与里克特共获 1976 年诺贝尔物理学奖","盖尔曼因夸克模型获 1969 年诺贝尔物理学奖"],EP_GOLD);
 return s;
}
/* ============ 第13步 总结 ============ */
function epSummarySvg(){
 let s='';
 s+=epT(340,40,'从“基本粒子”到粒子物理标准模型','th');
 const rows=[
  ['类别','成员','特点'],
  ['强子','质子、中子、介子、超子等','参与强相互作用'],
  ['轻子','电子、μ子、τ子及各自中微子（共 6 种）','不参与强相互作用'],
  ['规范玻色子','光子、W/Z 玻色子、胶子','传递相互作用'],
  ['希格斯玻色子','希格斯玻色子','希格斯场的量子激发，2012 年发现'],
  ['夸克','上、下、奇异、粲、底、顶（共 6 种）','强子的组成；禁闭，带分数电荷']
 ];
 const x0=40,y0=90,cw=[110,270,220];
 let yy=y0;
 rows.forEach((r,i)=>{
  s+=epRect(x0,yy-22,620,44,'var(--surface1)',i===0?EP_GOLD:(i===5?EP_PUR:EP_GRAY),10);
  let cx=x0+10;
  r.forEach((c,j)=>{s+=epT(cx+cw[j]/2-10,yy,c,i===0||i===5?'th':'tm','middle');cx+=cw[j]});
  yy+=46;
 });
 /* 反粒子 + 华人科学家 */
 s+=epPanel(170,430,260,110,["反粒子","质量、寿命、自旋相同","电荷等性质相反","如：正电子、反质子"],EP_RED);
 s+=epPanel(510,430,260,110,["华人科学家的贡献","赵忠尧：正负电子对产生的最早观察","杨振宁、李政道：1957 年诺贝尔奖","丁肇中、里克特：J/Ψ 介子，1976 年诺贝尔奖"],EP_BLUE);
 s+=epPanel(340,470,560,58,["标准模型：夸克＋轻子＋规范玻色子＋希格斯玻色子","与大量实验吻合，取得了很大的成功"],EP_GREEN);
 return s;
}

chapter('1 · 为什么不叫“基本”了');
step(12,'20 世纪，人们通过对粒子碰撞和宇宙线的观测，发现了很多新粒子。这张图是质子对质子碰撞后粒子在探测器里留下的轨迹。这些新发现的粒子分为哪几类？彼此间有什么关系？本节先弄清一个概念变化：为什么 20 世纪后半期起，“基本粒子”改叫“粒子”。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'intro1',epSvg(epIntroSvg(),'本节引入取自教材开篇质子对撞轨迹图与问题。',{tag:'intro'}),.07,.55);
 epPut(S,u,'intro1c',epCard(340,524,600,40,['400 多种粒子 → 分四类','强子、轻子、规范玻色子、希格斯玻色子','最后还有更深一层：夸克与标准模型'],'先弄清分类，再谈结构。',{stroke:EP_BLUE,bold:true}),.68,.94);
});
step(12,'直到 19 世纪末，人们都认为原子是组成物质的不可再分的最小微粒。后来陆续发现了电子、质子和中子：电子和原子核组成原子，质子和中子组成原子核。于是许多人认为光子、电子、质子和中子是组成物质的不可再分的最基本的粒子，把它们叫作“基本粒子”。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'old2',epSvg(epOldViewSvg(),'19 世纪末的“基本粒子”观念按教材原文。',{tag:'old-view'}),.07,.57);
 epPut(S,u,'old2c',epCard(340,522,600,42,['原子 = 原子核（质子＋中子）＋ 电子','光子、电子、质子、中子曾被称为“基本粒子”'],'这是 19 世纪末的物理学图景。',{stroke:EP_GOLD,bold:true}),.7,.95);
});
step(12,'但科学的进一步发展说明这些粒子并不“基本”：一方面，科学家们逐渐发现了数以百计的不同种类的新粒子，它们并不能看作由质子、中子、电子组成的；另一方面，质子、中子等本身也有自己的复杂的结构。所以从 20 世纪后半期起，就将“基本”二字去掉，统称为粒子。现在已经发现的粒子达 400 多种。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'why3',epSvg(epWhyNotSvg(),'去掉“基本”二字的两个原因按教材原文；400 多种粒子。',{tag:'why-not-fundamental'}),.07,.57);
 epPut(S,u,'why3c',epCard(340,522,600,42,['新粒子太多 + 质子中子有内部结构','→ 去掉“基本”二字，统称粒子','已发现粒子达 400 多种'],'名称的变化背后是认知的深入。',{stroke:EP_PUR,bold:true}),.7,.95);
});
step(12,'从 20 世纪 30 年代以来，人们在对宇宙线的研究中陆续发现了一些新的粒子：1932 年发现了正电子，1937 年发现了 μ子，1947 年发现了 K 介子和 π 介子。后来还发现了一些粒子，质量比质子的质量大很多，叫作超子。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'cosmic4',epSvg(epCosmicSvg(),'宇宙线发现年代按教材原文：1932 正电子、1937 μ子、1947 K/π 介子。',{tag:'cosmic-ray'}),.07,.57);
 epPut(S,u,'cosmic4c',epCard(340,522,600,42,['宇宙线：来自宇宙的高能粒子流','1932 正电子 → 1937 μ子 → 1947 K、π 介子','质量比质子大很多的粒子叫超子'],'新粒子最初多靠宇宙线发现。',{stroke:EP_CYAN,bold:true}),.7,.95);
});
step(12,'1932 年发明的粒子加速器，能使带电粒子加速到很高的能量。让这些高能粒子在对撞机中彼此对撞，就可能产生新的粒子。利用加速器和对撞机，人们发现了更多的粒子，粒子物理的研究不再单纯依赖宇宙线。高能量的对撞机往往极为庞大和复杂：欧洲核子研究中心的大型强子对撞机周长 27 km，由全球 85 个国家逾 8000 位物理学家合作兴建，历时十余年。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'collider5',epSvg(epColliderSvg(),'加速器与对撞机原理及 LHC 数据按教材原文。',{tag:'collider'}),.07,.57);
 epPut(S,u,'collider5c',epCard(340,522,600,42,['加速器：把带电粒子加速到很高能量','对撞机：高能粒子对撞产生新粒子','LHC：周长 27 km、85 国、8000 多人、十余年'],'人工对撞成为发现新粒子的主力。',{stroke:EP_PUR,bold:true}),.7,.95);
});

chapter('2 · 粒子的分类');
step(12,'现在已经发现的粒子达 400 多种，它们大体可被分为强子、轻子、规范玻色子和希格斯玻色子几种类别。强子是参与强相互作用的粒子，质子和中子都是强子；轻子不参与强相互作用；规范玻色子传递各种相互作用；希格斯玻色子是希格斯场的量子激发。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'tree6',epSvg(epClassTreeSvg(),'四类粒子分类按教材原文。',{tag:'classification'}),.07,.57);
 epPut(S,u,'tree6c',epCard(340,522,600,42,['强子：参与强相互作用','轻子：不参与强相互作用','规范玻色子：传递相互作用；希格斯玻色子：希格斯场的量子激发'],'400 多种粒子的大体分类。',{stroke:EP_GRAY,bold:true}),.7,.95);
});
step(12,'实验中还发现，存在着这样一类粒子，它们的质量、寿命、自旋等物理性质与过去已经发现的粒子相同，而电荷等其他性质相反，这些粒子叫作反粒子。例如，电子的反粒子是正电子，它的电荷量与电子相同，但带的是正电荷；质子的反粒子是反质子，它的电荷量与质子相同，但带的是负电荷。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'antip7',epSvg(epAntiparticleSvg(),'反粒子定义与正电子、反质子例子按教材原文；正电子 1932 年发现。',{tag:'antiparticle'}),.07,.57);
 epPut(S,u,'antip7c',epCard(340,522,600,42,['反粒子：物理性质相同，电荷等性质相反','正电子 ↔ 电子；反质子 ↔ 质子'],'每种粒子通常都有对应的反粒子。',{stroke:EP_RED,bold:true}),.7,.95);
});
step(12,'强子是参与强相互作用的粒子，质子和中子都是强子。轻子不参与强相互作用：最早发现的轻子是电子，后来发现的有电子中微子、μ子、μ子中微子以及 τ子和 τ子中微子，每种轻子都有对应的反粒子。注意 τ子的质量比核子的质量还大，但从相互作用的性质上讲它仍然属于轻子；现代实验还没有发现轻子的内部结构。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'hl7',epSvg(epHadronLeptonSvg(),'强子、轻子定义与 6 种轻子名单按教材原文。',{tag:'hadron-lepton'}),.07,.57);
 epPut(S,u,'hl7c',epCard(340,522,600,42,['强子：参与强相互作用（质子、中子等）','轻子：6 种——电子、电子中微子、μ子、μ子中微子、τ子、τ子中微子','分类看相互作用，不看质量：τ子仍是轻子'],'判断标准是相互作用性质。',{stroke:EP_BLUE,bold:true}),.7,.95);
});
step(12,'规范玻色子是传递各种相互作用的粒子：光子传递电磁相互作用，中间玻色子（W 和 Z 玻色子）传递弱相互作用，胶子传递强相互作用。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'gauge9',epSvg(epGaugeSvg(),'规范玻色子与相互作用的对应按教材原文。',{tag:'gauge-boson'}),.07,.57);
 epPut(S,u,'gauge9c',epCard(340,522,600,42,['光子 → 电磁相互作用','W、Z 玻色子 → 弱相互作用','胶子 → 强相互作用'],'规范玻色子是相互作用的“信使”。',{stroke:EP_GREEN,bold:true}),.7,.95);
});
step(12,'希格斯玻色子是希格斯场的量子激发：基本粒子因与希格斯场耦合而获得质量。希格斯玻色子是这几种粒子中最后一个被发现的——2012 年，欧洲核子研究中心利用大型强子对撞机发现了希格斯玻色子。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'higgs10',epSvg(epHiggsSvg(),'希格斯场与希格斯玻色子按教材原文；场和粒子为示意。',{tag:'higgs-boson'}),.07,.57);
 epPut(S,u,'higgs10c',epCard(340,522,600,42,['希格斯玻色子 = 希格斯场的量子激发','粒子与希格斯场耦合而获得质量','2012 年 LHC 发现，最后一个被发现的粒子'],'质量的来源有了微观解释。',{stroke:EP_ORANGE,bold:true}),.7,.95);
});
step(12,'许多实验事实表明，强子是有内部结构的。1964 年，美国科学家盖尔曼等人提出了夸克模型，认为强子由更基本的成分组成，这种成分叫作夸克。夸克模型经过几十年的发展，已经被多数物理学家接受。夸克有 6 种：上夸克、下夸克、奇异夸克、粲夸克、底夸克、顶夸克，电荷分别为元电荷的 +2/3 或 −1/3，每种夸克都有对应的反夸克，人们已发现所有 6 种夸克及反夸克存在的证据。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'quark9',epSvg(epQuarkSvg(),'夸克模型、6 种夸克、分数电荷与禁闭按教材原文；盖尔曼 1969 年诺贝尔奖。',{tag:'quark-model'}),.07,.57);
 epPut(S,u,'quark9c',epCard(340,522,600,42,['盖尔曼 1964 年提出夸克模型：强子由夸克组成','6 种夸克，电荷 ±2/3e 或 ∓1/3e','夸克禁闭：不能以自由状态单个出现'],'存在分数电荷，电子电荷不再是最小单元。',{stroke:EP_PUR,bold:true}),.7,.95);
});
step(12,'夸克模型的提出是物理学发展中的一个重大突破。以量子色动力学和电弱统一理论为核心，人们已经完成了一整套关于粒子的理论，称为粒子物理标准模型。标准模型和大量实验吻合得很好，取得了很大的成功。在标准模型中，夸克、轻子、规范玻色子和希格斯玻色子是组成物质的几类最基本的粒子。1974 年丁肇中领导的小组发现 J/Ψ 介子，证实了第四种夸克——粲夸克的预测；丁肇中与里克特共获 1976 年诺贝尔物理学奖，盖尔曼因夸克模型获 1969 年诺贝尔物理学奖。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'sm10',epSvg(epStructureSvg(),'原子核夸克结构、标准模型四类、J/Ψ 与诺贝尔奖信息按教材原文。',{tag:'standard-model'}),.07,.57);
 epPut(S,u,'sm10c',epCard(340,522,600,42,['标准模型 = 夸克＋轻子＋规范玻色子＋希格斯玻色子','1974 J/Ψ 介子证实粲夸克；1976 丁肇中、里克特诺贝尔奖','盖尔曼 1969 年诺贝尔奖'],'最基本粒子图景与实验高度吻合。',{stroke:EP_GOLD,bold:true}),.7,.95);
});

chapter('3 · 夸克与标准模型');
step(12,'本节收束：20 世纪后半期起，人们把“基本粒子”改称粒子——因为新粒子多达 400 多种，质子、中子也有内部结构。粒子按性质分四类：强子参与强相互作用，轻子共 6 种且不参与强相互作用，规范玻色子传递相互作用，希格斯玻色子是希格斯场的量子激发。每种粒子还有电荷相反的反粒子。更深一层，强子由 6 种夸克组成，夸克禁闭、带分数电荷；夸克、轻子、规范玻色子和希格斯玻色子构成粒子物理标准模型。中国科学家也在这条路上作出了杰出贡献：赵忠尧最早观察到正负电子对产生，杨振宁、李政道因宇称不守恒获 1957 年诺贝尔奖，丁肇中与里克特因发现 J/Ψ 介子获 1976 年诺贝尔奖。',(S,u)=>{
 epWipe(S,u);
 epPut(S,u,'sum11',epSvg(epSummarySvg(),'四类粒子、夸克、反粒子与华人科学家贡献汇总；均按教材原文。',{tag:'summary'}),.07,.57);
 epPut(S,u,'sum11c',epCard(340,522,600,42,['四类粒子 ＋ 夸克层次 ＋ 标准模型','反粒子：物理性质同、电荷相反','华人贡献：赵忠尧、杨振宁、李政道、丁肇中、里克特等'],'从“基本”到标准模型的一条主线。',{stroke:EP_BLUE,bold:true}),.7,.95);
});

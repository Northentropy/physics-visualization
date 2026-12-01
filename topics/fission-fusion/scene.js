/* 核裂变与核聚变 · 分步导览。教材边界：只用教材给出的典型裂变方程（²³⁵U→¹⁴⁴Ba+⁸⁹Kr+3n）
   和氘氚聚变方程（²H+³H→⁴He+n+17.6 MeV）；每次裂变放能按教材 200 MeV 估算口径；
   核子画成示意点集合；实验台中的临界条件映射为教学示意。 */
const FF_RED='#dc2626',FF_ORANGE='#f97316',FF_GREEN='#059669',FF_CYAN='#0891b2',FF_BLUE='#2563eb',FF_PUR='#7c3aed',FF_GRAY='#64748b',FF_GOLD='#b45309';
registerType('ffSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('ffCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function ffT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function ffLine(x1,y1,x2,y2,color=FF_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function ffHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function ffArrow(x1,y1,x2,y2,color=FF_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+ffHead(x2,y2,Math.atan2(dy,dx),color,7)}
function ffCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function ffRect(x,y,w,h,fill,stroke='',rx=10,tip='',op=1){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
/* 面板：矩形+自动换行的标题/正文（第一行 th，其余 tm） */
function ffPanel(x,y,w,h,rows,stroke=FF_GRAY,tip=''){
 const lines=[];
 rows.forEach((r,i)=>{
  const maxCh=Math.max(4,Math.floor((w-22)/(i===0?14.5:13.2)));
  const parts=String(r).match(new RegExp('.{1,'+maxCh+'}','g'))||[String(r)];
  parts.forEach((p,j)=>lines.push({t:p,first:i===0&&j===0}));
 });
 const lh=21,first=y-(lines.length-1)*lh/2;
 let s=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="${stroke}" stroke-width="1.8"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 lines.forEach((L,i)=>{s+=ffT(x,first+i*lh,L.t,L.first?'th':'tm')});
 return s;
}
function ffRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function ffWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function ffPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function ffSvg(html,tip='',extra={}){return{type:'ffSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function ffCard(x,y,w,h,rows,tip='',extra={}){return{type:'ffCard',x,y,w,h,rows,tip,...extra}}
/* 核素记号：质量数在左上、电荷数在左下、符号居中 */
function ffNuclide(x,y,m,z,s,c='th'){
 return ffT(x,y,s,c)+ffT(x-10,y-17,m,'ts','end')+ffT(x-10,y+21,z,'ts','end');
}
/* 原子核示意：外圈+少量质子(红+)/中子(灰)点；pCount+nCount 远小于真实核子数 */
function ffNucleus(cx,cy,r,pCount,nCount,fill,stroke,tip='',seed=0,label='',pTip='质子（带正电）',nTip='中子（不带电）'){
 let s=ffCircle(cx,cy,r,fill,stroke,tip);
 const dots=pCount+nCount;
 for(let i=0;i<dots;i++){
  const a=ffRand(seed+i*3.71)*Math.PI*2,rr=r*0.58*Math.sqrt(ffRand(seed+i*9.13));
  const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr,isP=i<pCount;
  s+=ffCircle(x,y,Math.max(2.4,r*0.1),isP?FF_RED:FF_GRAY,'var(--surface)',isP?pTip:nTip,.92);
 }
 if(label)s+=ffT(cx,cy+r+17,label,'tm');
 return s;
}
function ffNeutron(x,y,r=6,tip='中子：不带电、质量略大于质子。'){return ffCircle(x,y,r,FF_GRAY,'var(--surface)',tip)+ffT(x,y,'n','tiny')}
function ffEnergy(x,y,s='能量',color=FF_GOLD){
 let out=ffT(x,y,s,'th');
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;out+=ffLine(x+Math.cos(a)*10,y+Math.sin(a)*10,x+Math.cos(a)*20,y+Math.sin(a)*20,color,2)}
 return out;
}
function ffNucleusIcon(cx,cy){return ffNucleus(cx,cy,26,7,9,'#fef3c7',FF_GOLD,'原子核：质子和中子组成的紧密结合体。',5,'质子92＋中子143（示意）')}

/* ============ 第1步 引入 ============ */
function ffIntroSvg(){
 let s='';
 s+=ffT(340,40,'核电站、原子弹、氢弹用的都是核能——核能怎样被转化和使用？','th');
 /* 三个装置示意 */
 s+=ffPanel(135,170,150,120,["核电站","核反应堆可控释放核能","用于发电"],FF_CYAN);
 s+=ffPanel(330,170,150,120,["原子弹","利用重核裂变的链式反应","极短时间内爆炸"],FF_RED);
 s+=ffPanel(535,170,170,120,["氢弹","原子弹引爆＋轻核聚变","热核爆炸"],FF_PUR);
 /* 两类核反应 */
 s+=ffPanel(200,355,240,110,["核裂变：较重的核分裂成中等大小的核","如 ²³⁵U 吸收中子后分裂"],FF_BLUE);
 s+=ffPanel(480,355,240,110,["核聚变：较小的核合并成中等大小的核","如氘核与氚核结合成氦核"],FF_GREEN);
 s+=ffPanel(340,466,440,64,["共同点：都发生质量亏损，按 E = mc² 变成能量","都向比结合能曲线中间更稳定的方向走"],FF_GOLD);
 return s;
}
/* ============ 第2步 发现 ============ */
function ffDiscoverySvg(){
 let s='';
 s+=ffT(340,40,'1938 年底：中子轰击铀核，生成物里竟出现了钡','th');
 /* 左：实验 */
 s+=ffRect(50,80,270,180,'var(--surface1)',FF_CYAN,14)+ffT(185,104,'哈恩和助手斯特拉斯曼（德国）','th')+ffT(185,128,'中子轰击铀核，生成了原子序数为 56 的钡','tm');
 s+=ffNeutron(105,196,7)+ffT(105,220,'中子','ts');
 s+=ffNucleus(190,196,34,8,10,'#fef3c7',FF_GOLD,'',0,'铀核（示意）');
 s+=ffArrow(230,196,268,196,FF_GRAY,3);
 s+=ffCircle(300,196,15,'#fbbf24',FF_ORANGE,'钡核 Ba（示意）');
 s+=ffT(315,230,'钡 Ba，Z = 56','ts','end');
 /* 右：解释 */
 s+=ffRect(360,80,270,180,'var(--surface1)',FF_PUR,14)+ffT(495,104,'迈特纳和弗里施（奥地利）','th')+ffT(495,128,'铀核被中子轰击后分成两块质量相近的碎块','tm');
 s+=ffNucleus(420,190,30,7,9,'#fef3c7',FF_GOLD,'',3,'铀-236（不稳定）');
 s+=ffCircle(520,168,16,'#fbbf24',FF_ORANGE,'')+ffCircle(548,212,13,'#86efac',FF_GREEN,'');
 s+=ffLine(448,180,502,166,FF_GRAY,2)+ffLine(454,202,522,212,FF_GRAY,2);
 s+=ffT(512,140,'钡-144','ts')+ffT(556,242,'氪-89','ts');
 /* 命名 */
 s+=ffPanel(340,335,520,70,["弗里施借用细胞分裂的生物学名词，把这类核反应定名为“核裂变”","nuclear fission"],FF_RED);
 /* 底部示意：铀235→铀236→碎块 */
 s+=ffNucleus(140,430,26,6,8,'#fef3c7',FF_GOLD,'',11,'铀-235');
 s+=ffArrow(180,430,225,430,FF_GRAY,3,'吸收一个中子');
 s+=ffNucleus(270,430,30,7,9,'#fde68a',FF_ORANGE,'',21,'铀-236（不稳定）');
 s+=ffArrow(312,430,352,430,FF_GRAY,3,'分裂');
 s+=ffCircle(400,412,15,'#fbbf24',FF_ORANGE,'')+ffCircle(428,448,12,'#86efac',FF_GREEN,'')+ffNeutron(470,430,5)+ffNeutron(492,415,5)+ffNeutron(492,446,5);
 s+=ffT(407,478,'钡-144　氪-89　＋ 3 个中子','ts');
 return s;
}
/* ============ 第3步 裂变方程 ============ */
function ffEquationSvg(){
 let s='';
 s+=ffT(340,42,'典型的铀核裂变（教材核反应方程）','th');
 /* 方程 */
 const y=140;
 s+=ffNuclide(105,y,'235','92','U','th')+ffT(105,y+34,'铀-235','ts');
 s+=ffT(160,y,'＋','th');
 s+=ffNuclide(215,y,'1','0','n','th')+ffT(215,y+34,'中子','ts');
 s+=ffT(268,y,'→','th');
 s+=ffNuclide(350,y,'144','56','Ba','th')+ffT(350,y+34,'钡-144','ts');
 s+=ffT(410,y,'＋','th');
 s+=ffNuclide(465,y,'89','36','Kr','th')+ffT(465,y+34,'氪-89','ts');
 s+=ffT(525,y,'＋','th');
 s+=ffT(575,y,'3','th')+ffNuclide(620,y,'1','0','n','th')+ffT(620,y+34,'中子','ts');
 /* 守恒检查 */
 s+=ffRect(60,185,560,135,'var(--surface1)',FF_BLUE,14)+ffT(340,208,'两边核子数守恒：质量数、电荷数各自相等','th');
 const rows=[['质量数 A（上标）','235 + 1 = 236','144 + 89 + 3×1 = 236','相等 ✓'],['电荷数 Z（下标）','92 + 0 = 92','56 + 36 + 0 = 92','相等 ✓']];
 rows.forEach((r,i)=>{
  const yy=246+i*36;
  s+=ffT(105,yy,r[0],'tm','end')+ffT(215,yy,r[1],'tm')+ffT(360,yy,r[2],'tm')+ffT(520,yy,r[3],'tm','start');
 });
 s+=ffT(340,306,'这就是核反应方程的记账规则','ts');
 /* 说明 */
 s+=ffPanel(340,415,560,160,["读懂这个方程","铀-235 吸收一个中子，先变成不稳定的铀-236，","再分裂成钡-144、氪-89 和 3 个中子，同时放出能量","• ²³⁶U 是中间过程，不稳定，很快分裂","• 裂变放出的中子有 2 个或 3 个，速度有快有慢","• 质量亏损按 E = mc² 变成能量；不同生成物放能有差异","一次裂变按 200 MeV 估算（教材口径）"],FF_GREEN);
 return s;
}
/* ============ 第4步 链式反应 ============ */
function ffChainSvg(){
 let s='';
 s+=ffT(340,40,'裂变放出的中子继续轰击别的铀核——一代接一代','th');
 /* 链式反应示意：三代 */
 const gens=[{x:80,n:1,label:'第 1 代'},{x:270,n:3,label:'第 2 代'},{x:470,n:7,label:'第 3 代'}];
 gens.forEach((g,gi)=>{
  /* 中子 */
  for(let i=0;i<Math.min(g.n,8);i++){
   const nx=g.x-46,ny=210+(i-(Math.min(g.n,8)-1)/2)*22;
   s+=ffNeutron(nx,ny,5);
  }
  if(g.n>8)s+=ffT(g.x-46,210,'…','ts');
  /* 铀核 */
  s+=ffNucleus(g.x,210,30,7,9,'#fef3c7',FF_GOLD,'',gi*13,'铀-235');
  /* 碎块+新中子 */
  s+=ffCircle(g.x+38,196,11,'#fbbf24',FF_ORANGE,'')+ffCircle(g.x+44,228,9,'#86efac',FF_GREEN,'');
  const nn=Math.min(g.n*3,10);
  for(let i=0;i<Math.min(nn,8);i++){
   const nx=g.x+66,ny=196+(i-(Math.min(nn,8)-1)/2)*20;
   s+=ffNeutron(nx,ny,4.5);
  }
  if(nn>8)s+=ffT(g.x+66,196,'…','ts');
  s+=ffT(g.x,285,g.label+' · '+g.n+' 个核裂变','tm');
  if(gi<2)s+=ffArrow(g.x+85,210,g.x+148,210,FF_GRAY,2.6,'继续轰击下一个铀核');
 });
 /* 定义卡 */
 s+=ffPanel(190,370,280,140,["链式反应","由重核裂变产生的中子使核裂变","反应一代接一代继续下去","每次裂变放 2 或 3 个中子"],FF_RED);
 /* 临界 */
 s+=ffRect(350,295,280,150,'var(--surface1)',FF_BLUE,14)+ffT(490,320,'铀块大小是关键','th')+ffT(490,344,'铀块不够大时，中子容易跑出块外','tm');
 s+=ffRect(372,362,60,44,'#fde68a',FF_GOLD,6)+ffT(402,384,'小铀块','tm');
 s+=ffNeutron(455,384,5)+ffArrow(468,384,512,384,FF_GRAY,2.4,'中子逃逸')+ffT(492,368,'逃逸','ts');
 s+=ffRect(540,362,80,44,'#fde68a',FF_GOLD,6)+ffT(580,384,'大铀块','tm');
 s+=ffT(490,428,'临界体积（质量）：链式反应能持续的最小体积','ts');
 /* 钱三强何泽慧 */
 s+=ffPanel(340,468,580,64,["拓展：钱三强、何泽慧夫妇 1947 年发现","铀核还可能分裂为三部分或四部分，概率约为两部分的 1/300、1/5000"],FF_GREEN);
 return s;
}
/* ============ 第5步 第一个反应堆 ============ */
function ffFirstReactorSvg(){
 let s='';
 s+=ffT(340,40,'1942 年：费米主持建立世界上第一个核反应堆','th');
 /* 左：反应堆 */
 s+=ffRect(50,95,290,215,'var(--surface1)',FF_CYAN,14)+ffT(195,120,'核反应堆（可控）','th')+ffT(195,144,'链式反应受人工控制，核能服务和平建设','tm');
 s+=ffPanel(108,208,84,100,[],FF_GOLD);
 for(let i=0;i<4;i++)s+=ffRect(76+i*17,164,10,76,'#f59e0b',FF_ORANGE,3,'铀-235 棒（示意）');
 s+=ffT(108,250,'核燃料','ts');
 s+=ffRect(186,152,34,116,'#e2e8f0',FF_GRAY,6,'镉棒：吸收中子')+ffT(203,284,'镉控制棒','ts');
 s+=ffArrow(240,208,318,208,FF_CYAN,3,'冷却剂带走热量')+ffT(279,194,'冷却剂','ts');
 /* 右：对比 原子弹 */
 s+=ffRect(365,95,265,215,'var(--surface1)',FF_RED,14)+ffT(497,120,'原子弹（不可控）','th')+ffT(497,144,'利用重核裂变的链式反应','tm');
 s+=ffCircle(497,215,38,'#fca5a5',FF_RED,'');
 for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=ffLine(497+Math.cos(a)*44,215+Math.sin(a)*44,497+Math.cos(a)*60,215+Math.sin(a)*60,FF_RED,2.6)}
 s+=ffT(497,282,'瞬间爆炸释放大量核能','tm');
 /* 底部对比卡 */
 s+=ffPanel(172,382,296,76,["可控","反应堆：中子数受控，一代代稳定输出","核电站发电"],FF_CYAN);
 s+=ffPanel(508,382,296,76,["不可控","原子弹：链式反应瞬间失控","一次性爆炸释放"],FF_RED);
 s+=ffPanel(340,464,520,68,["关键区别：能不能控制链式反应的速度","能控制 → 和平利用核能；不能控制 → 核武器"],FF_GREEN);
 return s;
}
/* ============ 第6步 热中子与慢化剂 ============ */
function ffThermalSvg(){
 let s='';
 s+=ffT(340,40,'快中子要先“减速”，变成热中子才能高效裂变','th');
 /* 装置示意：铀棒+慢化剂 */
 s+=ffRect(50,90,300,360,'var(--surface1)',FF_CYAN,14)+ffT(200,114,'反应堆堆芯（示意）','th');
 /* 慢化剂背景（画在铀棒下面） */
 s+=ffRect(78,140,244,190,'#ede9fe',FF_PUR,10)+ffT(200,158,'慢化剂：石墨 / 重水 / 轻水','ts');
 /* 铀棒 */
 for(let i=0;i<3;i++){
  const x=95+i*80;
  s+=ffRect(x,165,34,160,'#fde68a',FF_GOLD,8,'铀棒');
  s+=ffT(x+17,352,'铀棒','ts');
 }
 /* 中间铀棒上的铀-235 核示意 */
 for(const dy of [-60,-20,20])s+=ffCircle(192,235+dy,6,'#fbbf24',FF_ORANGE,'铀-235 核（示意）');
 s+=ffT(192,310,'铀-235','ts');
 /* 中子路径：快→慢 */
 const path=[[62,300],[105,275],[150,295],[195,272],[240,292],[285,268],[335,252]];
 let d='M'+path.map(p=>p.join(' ')).join(' L');
 s+=`<path d="${d}" fill="none" stroke="${FF_GRAY}" stroke-width="2" stroke-dasharray="5 4"/>`;
 for(let i=0;i<path.length-1;i++)s+=ffHead(path[i+1][0],path[i+1][1],Math.atan2(path[i+1][1]-path[i][1],path[i+1][0]-path[i][0]),FF_GRAY,5);
 s+=ffNeutron(58,300,6,'快中子：速度很大')+ffT(58,324,'快','ts');
 s+=ffNeutron(338,250,6,'热中子（慢中子）：速度与热运动相当')+ffT(322,232,'热','ts','end');
 s+=ffT(200,398,'铀-235 含量约 2%～4%（浓缩铀）','ts');
 s+=ffT(200,422,'快中子 → 慢化剂碰撞 → 热中子','tm');
 /* 右侧说明 */
 s+=ffPanel(510,165,240,140,["为什么要减速？","快中子速度太快会与铀-235","“擦肩而过”，铀核“捉”不住它","与热运动速度相当的中子","（热中子）最适于引发裂变"],FF_ORANGE);
 s+=ffPanel(510,322,240,125,["慢化剂的作用","快中子与慢化剂原子核碰撞","→ 中子能量减少、变成慢中子","常用：石墨、重水、普通水","重水是氘原子与氧原子组成的水"],FF_GREEN);
 s+=ffPanel(510,448,240,96,["练习第 5 题：石墨慢化","中子与碳核正碰每次损失约 28%","至少 42 次碰撞后能量","才小于原来的 10⁻⁶ 倍"],FF_CYAN);
 return s;
}
/* ============ 第7步 反应堆控制与发电 ============ */
function ffControlSvg(){
 let s='';
 s+=ffT(340,40,'控制速度靠镉棒，发电靠两回路','th');
 /* 反应堆剖面 */
 s+=ffRect(40,90,210,265,'var(--surface1)',FF_CYAN,14)+ffT(145,112,'核反应堆（示意）','th');
 s+=ffRect(58,135,174,165,'#fef3c7',FF_GOLD,8)+ffT(145,155,'堆芯','ts');
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  s+=ffRect(70+c*40,168+r*46,26,30,'#fde68a',FF_ORANGE,4,'铀棒');
 }
 /* 控制棒 */
 for(let c=0;c<4;c++)s+=ffRect(70+c*40,200,26,14,'#cbd5e1',FF_GRAY,3,'镉控制棒');
 s+=ffT(145,330,'铀棒间插镉控制棒：吸收中子','ts');
 s+=ffArrow(145,95,145,128,FF_CYAN,3,'第一回路的水流入');
 s+=ffArrow(145,368,145,392,FF_CYAN,3,'带走热量')+ffT(158,378,'带走热量','ts','start');
 /* 热交换器+汽轮机+发电机+冷凝器 */
 s+=ffRect(300,115,100,80,'var(--surface1)',FF_PUR,10)+ffT(350,148,'热交换器','th')+ffT(350,172,'两回路间换热','ts');
 s+=ffRect(450,105,190,90,'var(--surface1)',FF_GREEN,10)+ffT(545,142,'汽轮机 → 发电机','th')+ffT(545,166,'第二回路蒸汽驱动','ts');
 s+=ffCircle(545,196,16,'#86efac',FF_GREEN,'')+ffT(545,222,'发电','ts');
 s+=ffRect(450,240,190,60,'var(--surface1)',FF_CYAN,10)+ffT(545,266,'冷凝器','th')+ffT(545,288,'蒸汽冷却后回流','ts');
 /* 管路箭头 */
 s+=ffArrow(255,155,298,155,FF_CYAN,3,'第一回路')+ffArrow(400,155,448,155,FF_PUR,3,'第二回路蒸汽');
 s+=ffArrow(545,231,545,238,FF_PUR,3,'蒸汽')+ffArrow(460,270,400,190,FF_CYAN,2.6,'冷凝水回流');
 /* 控制棒说明 */
 s+=ffPanel(485,385,360,140,["镉控制棒怎么工作","镉吸收中子的能力很强：","反应太激烈就插深一些，多吸收中子，","链式反应就慢一些","调节的是“中子数目”，不是温度","冷却剂：水或液态钠，把热量传出去发电"],FF_RED);
 return s;
}
/* ============ 第8步 能量量级 ============ */
function ffEnergySvg(){
 let s='';
 s+=ffT(340,40,'一次裂变约 200 MeV——换算成我们熟悉的能量单位','th');
 /* 核心换算 */
 s+=ffPanel(195,155,270,150,["一次铀-235 裂变","放能约 200 MeV（估算）","1 eV = 1.60×10⁻¹⁹ J","1 MeV = 1.60×10⁻¹³ J","约 3.2×10⁻¹¹ J / 次"],FF_BLUE);
 /* 质量对比 */
 s+=ffPanel(490,155,260,150,["核燃料用量极小","1 kg 铀-235 全部裂变","≈ 2800 t 标准煤","铅笔芯那么多 ≈ 10 t 标准煤","1 t 标准煤 = 2.93×10¹⁰ J"],FF_GOLD);
 /* 核电站对比 */
 s+=ffRect(60,258,560,140,'var(--surface1)',FF_GREEN,14)+ffT(340,284,'百万千瓦级电站，一年要“烧”多少？','th');
 s+=ffPanel(215,360,250,72,["核电站","每年约耗 30 t 浓缩铀"],FF_CYAN);
 s+=ffPanel(475,360,250,72,["火电站","每年要烧煤 2.5×10⁶ t"],FF_ORANGE);
 /* 安全 */
 s+=ffPanel(340,462,560,72,["安全措施","反应堆外修很厚水泥层屏蔽射线；核废料放进特制容器深埋地下"],FF_PUR);
 return s;
}
/* ============ 第9步 原子弹 ============ */
function ffBombSvg(){
 let s='';
 s+=ffT(340,40,'不可控的裂变：内爆式原子弹','th');
 /* 结构示意 */
 s+=ffCircle(220,250,90,'var(--surface1)',FF_RED,14,'内爆式结构（教材图 5.4-3 示意）');
 s+=ffCircle(220,250,64,'#fde68a',FF_GOLD,10,'');
 s+=ffCircle(220,250,34,'#fca5a5',FF_RED,8,'核燃料');
 s+=ffCircle(220,250,12,'#fecaca',FF_RED,'中子源');
 for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=ffLine(220+Math.cos(a)*70,250+Math.sin(a)*70,220+Math.cos(a)*84,250+Math.sin(a)*84,FF_GRAY,3)}
 s+=ffT(220,300,'两层楔形烈性炸药','ts');
 s+=ffT(220,322,'铀-238 反射层','ts');
 s+=ffArrow(330,250,390,250,FF_RED,3.5,'化学炸药爆炸的冲击波把核燃料压缩到超临界状态');
 /* 燃料与制备 */
 s+=ffPanel(515,185,230,150,["燃料","铀-235 或钚-239","天然铀中铀-235 只占约 0.7%","铀-238 占 99.3%，难以裂变","钚-239 自然界不存在：","用中子轰击铀-238 制得"],FF_ORANGE);
 /* 与反应堆对比 */
 s+=ffPanel(340,425,560,120,["同一条链式反应，两种结局","反应堆：控制中子数 → 稳定输出；原子弹：瞬间超临界 → 猛烈爆炸","核燃料通常分成若干小块（每块小于临界体积），引爆时才压成超临界","中子源周围的铀-238 反射层让逸出的中子返回，降低临界质量"],FF_RED);
 return s;
}
/* ============ 第10步 聚变定义 ============ */
function ffFusionDefSvg(){
 let s='';
 s+=ffT(340,40,'方向相反的核反应：轻核结合成较重的核','th');
 /* 方程 */
 const y=120;
 s+=ffNuclide(90,y,'2','1','H','th')+ffT(90,y+32,'氘核','ts');
 s+=ffT(150,y,'＋','th');
 s+=ffNuclide(210,y,'3','1','H','th')+ffT(210,y+32,'氚核','ts');
 s+=ffT(272,y,'→','th');
 s+=ffNuclide(355,y,'4','2','He','th')+ffT(355,y+32,'氦核','ts');
 s+=ffT(415,y,'＋','th');
 s+=ffNuclide(470,y,'1','0','n','th')+ffT(470,y+32,'中子','ts');
 s+=ffT(655,y,'＋17.6 MeV','th','end','氘氚聚变放出的能量');
 /* 示意图 */
 s+=ffPanel(340,265,560,150,["核聚变示意（教材图 5.4-6）","两个轻核结合成质量较大的核"],FF_GREEN);
 s+=ffNucleus(200,262,26,3,3,'#bfdbfe',FF_BLUE,'',3,'氘核');
 s+=ffNucleus(480,262,30,3,6,'#bbf7d0',FF_GREEN,'',8,'氚核');
 s+=ffArrow(240,262,340,262,FF_GRAY,3)+ffArrow(440,262,340,262,FF_GRAY,3);
 s+=ffNucleus(340,262,34,4,4,'#fde68a',FF_GOLD,'',15,'氦核');
 s+=ffNeutron(560,240,6)+ffNeutron(575,290,6);
 s+=ffEnergy(340,312,'17.6 MeV',FF_GOLD);
 /* 数据 */
 s+=ffPanel(340,430,560,105,["能量账","平均每个核子放出的能量在 3 MeV 以上，比核裂变大 3～4 倍","同质量燃料，聚变产生的能量更多——聚变最大的诱惑","但两个原子核都带正电，要先克服库仑斥力才能结合"],FF_BLUE);
 return s;
}
/* ============ 第11步 聚变条件 ============ */
function ffFusionCondSvg(){
 let s='';
 s+=ffT(340,40,'聚变的门槛：距离要小于 10⁻¹⁵ m，先克服库仑斥力','th');
 /* 势能曲线示意：横轴核间距离（向左为小），纵轴能量（向上为高） */
 const x0=80,y0=335,gw=300;
 s+=ffLine(x0,y0,x0+gw,y0,FF_GRAY,1.6)+ffHead(x0+gw,y0,0,FF_GRAY,6)+ffLine(x0,y0,x0,y0-220,FF_GRAY,1.6)+ffHead(x0,y0-220,-Math.PI/2,FF_GRAY,6);
 s+=ffT(x0+gw-4,y0+20,'核间距离 r（向左变小）','tm','end')+ffT(x0-14,y0-210,'能量','tm','end');
 s+=ffT(x0+gw-4,y0-8,'大','ts','end')+ffT(x0+16,y0-8,'小','ts','start');
 /* 定性曲线：r 越小 x 越靠左；r≥1 时 ~1/r 库仑势垒，r<1 急剧下降成核力势阱；能量映射 y=335-110e，e∈[-2,1.4] */
 const pts=[];
 for(let i=0;i<=70;i++){
  const f=i/70, r=3.4*(1-f); /* r 从 3.4（右）到 0（左） */
  let e;
  if(r>=1)e=1.4/r;
  else e=1.4-3.4*(1-r)*(1-r);
  pts.push([x0+gw*(r/3.4),335-110*e]);
 }
 let d='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
 s+=`<path d="${d}" fill="none" stroke="${FF_BLUE}" stroke-width="2.6" data-tip="${esc('定性势能曲线：距离大时库仑斥力形成势垒；小于约 10⁻¹⁵ m 时核力起吸引作用形成势阱。曲线形状为示意。')}"/>`;
 /* 标注：r=1 处势垒顶 */
 const bx=x0+gw/3.4,by=335-110*1.4;
 s+=ffLine(bx,by,bx,y0,FF_GREEN,1.4,true,.9,'核力起作用的临界距离约 10⁻¹⁵ m');
 s+=ffT(bx+6,by-8,'10⁻¹⁵ m','ts','start','核子间距离达到 10⁻¹⁵ m 以内，核力才能起作用');
 s+=ffT(215,160,'库仑斥力势垒','tm','end','两个带正电的原子核靠近时互相排斥');
 s+=ffT(140,520,'核力吸引区（深势阱）','tm','start','距离足够近时核力压过库仑斥力');
 /* 加热 */
 s+=ffPanel(530,205,220,160,["怎么跨过势垒？","物质温度达几百万开尔文时","剧烈热运动使一部分原子核","具有足够动能","“撞”到一起，发生核聚变","核聚变又叫热核反应"],FF_ORANGE);
 /* 自持 */
 s+=ffPanel(530,368,220,100,["一旦点燃","热核反应不再需要外界供能，靠自身产生的热使反应继续下去"],FF_GREEN);
 return s;
}
/* ============ 第12步 太阳 ============ */
function ffSunSvg(){
 let s='';
 s+=ffT(340,40,'太阳就是一个巨大的热核反应堆','th');
 /* 太阳 */
 s+=ffCircle(200,250,110,'#fef3c7',FF_GOLD,'太阳（示意）');
 s+=ffCircle(200,250,62,'#fde68a',FF_ORANGE,'');
 s+=ffCircle(200,250,26,'#fb923c',FF_RED,'中心≈1.6×10⁷ K');
 for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=ffLine(200+Math.cos(a)*118,250+Math.sin(a)*118,200+Math.cos(a)*136,250+Math.sin(a)*136,'#fbbf24',3)}
 /* 数据卡 */
 s+=ffPanel(490,130,260,84,["中心温度","约 1.6×10⁷ K，氢核不停聚变成氦核"],FF_ORANGE);
 s+=ffPanel(490,228,260,84,["每秒辐射","约 3.8×10²⁶ J，相当于 1000 亿亿吨煤燃烧"],FF_RED);
 s+=ffPanel(490,326,260,84,["到达地球","只有约 20 亿分之一，但仍是地球能源的根本来源"],FF_BLUE);
 /* 底部 */
 s+=ffPanel(340,448,560,104,["“核燃烧”的账","每秒约 7 亿吨原子核参与反应，太阳“体重”不断减轻","科学家估计还能维持几十亿年（已燃烧约 50 亿年）","地球消耗的能量绝大部分来自太阳核聚变"],FF_GREEN);
 return s;
}
/* ============ 第13步 氢弹与聚变优缺点 ============ */
function ffHbombSvg(){
 let s='';
 s+=ffT(340,40,'氢弹：先原子弹，再热核爆炸','th');
 /* 原理链 */
 const steps=[[120,'化学炸药引爆原子弹'],[340,'原子弹爆炸产生高温高压'],[560,'引发轻核聚变']];
 steps.forEach(([x,t],i)=>{
  s+=ffRect(x-80,110,160,64,'var(--surface1)',i===2?FF_PUR:FF_RED,12)+ffT(x,146,t,i===2?'th':'tm');

  if(i<2)s+=ffArrow(x+84,142,x+152,142,FF_GRAY,3);
 });
 s+=ffPanel(340,280,400,80,["所以氢弹 = 裂变装置（扳机）＋ 聚变装置（主体）","教材图 5.4-8 原理"],FF_GOLD);
 /* 优点 */
 s+=ffPanel(190,410,280,140,["聚变的优点","① 同质量燃料，聚变产生的能量更多","② 氘储量丰富，氚可用锂制取","③ 更安全、清洁"],FF_GREEN);
 /* 困难 */
 s+=ffPanel(490,410,280,140,["聚变的困难","需要的温度太高：","地球上没有任何容器能经受如此高温","这是实现可控聚变的主要困难"],FF_RED);
 return s;
}
/* ============ 第14步 受控聚变两条路 ============ */
function ffConfinementSvg(){
 let s='';
 s+=ffT(340,40,'没有容器能装下几百万度的等离子体——换个思路约束它','th');
 /* 磁约束 */
 s+=ffRect(50,90,280,300,'var(--surface1)',FF_CYAN,14)+ffT(190,114,'磁约束','th')+ffT(190,136,'带电粒子在磁场中受洛伦兹力不飞散','tm');
 s+=ffCircle(190,226,80,'none',FF_CYAN,2,true,'磁场线圈');
 s+=ffCircle(190,226,58,'none',FF_CYAN,1.4,true,'');
 s+=ffCircle(190,226,36,'none',FF_CYAN,1,true,'');
 s+=ffCircle(190,226,30,'#fde68a',FF_GOLD,'等离子体（粒子混合体）');
 for(let i=0;i<10;i++){const a=i*2.4,r=8+ffRand(i)*20;s+=ffCircle(190+Math.cos(a)*r,226+Math.sin(a)*r,3,i%2?FF_RED:FF_BLUE,'','粒子在磁场中做回旋运动',.9)}
 s+=ffT(190,340,'环流器 tokamak（托卡马克）','tm');
 s+=ffT(190,364,'中国科学院 EAST','ts');
 /* 惯性约束 */
 s+=ffRect(410,90,220,310,'var(--surface1)',FF_PUR,14)+ffT(520,114,'惯性约束','th')+ffT(520,136,'利用核聚变物质自身的惯性','tm');
 s+=ffPanel(490,180,120,60,["靶丸","核聚变燃料"],FF_PUR);
 /* 激光束：从四周射向靶丸 */
 const tgt=[490,180];
 [[330,110],[650,110],[330,260],[650,260],[490,80],[490,300]].forEach(([x,y],i)=>{
  s+=ffLine(x,y,tgt[0]+(x-tgt[0])*0.12,tgt[1]+(y-tgt[1])*0.12,FF_PUR,2.4,true,.9,'高能量密度激光或 X 射线');
  s+=ffHead(tgt[0]+(x-tgt[0])*0.10,tgt[1]+(y-tgt[1])*0.10,Math.atan2(y-tgt[1],x-tgt[0])+Math.PI,FF_PUR,6);
 });
 s+=ffT(520,345,'多束激光从各方向同时照射靶丸','tm');
 s+=ffT(520,368,'反应时间极短，来不及扩散就完成','ts');
 s+=ffT(520,392,'中国“神光Ⅲ”激光约束装置','ts');
 /* 结论 */
 s+=ffPanel(340,460,520,76,["现状","实现受控核聚变还有很长的路要走；国际上许多国家都在积极研究"],FF_GREEN);
 return s;
}
/* ============ 第15步 总结 ============ */
function ffSummarySvg(){
 let s='';
 s+=ffT(340,40,'裂变与聚变：一对“向中间靠拢”的核反应','th');
 /* 对比表 */
 const rows=[
  ['','核裂变','核聚变'],
  ['方向','重核 → 中等核','轻核 → 中等核'],
  ['典型方程','²³⁵U+n→¹⁴⁴Ba+⁸⁹Kr+3n','²H+³H→⁴He+n + 17.6 MeV'],
  ['放能','约 200 MeV / 次','17.6 MeV / 次，每核子更多'],
  ['条件','中子轰击＋临界体积','高温高压，克服库仑斥力'],
  ['现状','反应堆已商用发电','氢弹已应用；受控聚变攻关中']
 ];
 const x0=70,y0=90,cw=[110,250,250];
 let yy=y0;
 rows.forEach((r,i)=>{
  const strong=i===0;
  s+=ffRect(x0,yy-24,610,48,'var(--surface1)',i===0?FF_GOLD:(i===5?FF_GREEN:FF_GRAY),10);
  let cx=x0+8;
  r.forEach((c,j)=>{s+=ffT(cx+cw[j]/2,yy,c,strong?'th':(i===2?'ts':'tm'),'middle',i===5?'现状小结':'');cx+=cw[j]});
  yy+=52;
 });
 /* 共同点 */
 s+=ffPanel(340,444,520,104,["共同点","质量亏损 → E = mc² 放能；都向中等质量核转化","比结合能曲线两端低、中间高：重核裂变、轻核聚变都“向稳定方向走”"],FF_BLUE);
 return s;
}

chapter('1 · 核裂变的发现与链式反应');
step(12,'核电站、原子弹、氢弹利用的都是核能。核能怎样被转化和使用？答案藏在两类核反应里：较重的核分裂成中等大小的核叫核裂变，较小的核合并成中等大小的核叫核聚变。本节先看裂变——它的发现改写了 20 世纪的人类历史。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'intro1',ffSvg(ffIntroSvg(),'本节引入取自教材本节开篇问题。',{tag:'intro'}),.07,.55);
 ffPut(S,u,'intro1c',ffCard(340,524,600,40,['核裂变：重核分裂成中等核','核聚变：轻核结合成中等核','共同点：质量亏损 → 能量'],'两类反应都向中等质量核转化。',{stroke:FF_GOLD,bold:true}),.68,.94);
});
step(12,'1938 年底，德国物理学家哈恩和助手斯特拉斯曼用中子轰击铀核，在生成物中发现了原子序数为 56 的元素钡——铀核怎么会变成钡？奥地利物理学家迈特纳和弗里施给出解释：铀核被中子轰击后分裂成两块质量差不多的碎块。弗里施借用细胞分裂的生物学名词，把这类核反应定名为核裂变。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'disc2',ffSvg(ffDiscoverySvg(),'发现过程按教材原文：哈恩、斯特拉斯曼实验，迈特纳、弗里施命名核裂变。',{tag:'discovery'}),.07,.57);
 ffPut(S,u,'disc2c',ffCard(340,522,600,42,['核裂变 nuclear fission','重核分裂成两块质量差不多的碎块'],'1938 年底的发现。',{stroke:FF_PUR,bold:true}),.7,.95);
});
step(12,'铀核裂变的产物是多样的，一种典型裂变生成钡和氪（铀-236 为不稳定的中间过程），同时放出 3 个中子。核反应方程：²³⁵₉₂U＋¹₀n→¹⁴⁴₅₆Ba＋⁸⁹₃₆Kr＋3¹₀n。核对它：质量数 235+1=236，右边 144+89+3×1=236；电荷数 92=56+36+0。质量数和电荷数各自守恒，这就是核反应方程的记账规则。裂变放能使质量亏损，转化为能量。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'eq3',ffSvg(ffEquationSvg(),'方程按教材原文；质量数、电荷数守恒为核反应通则。',{tag:'fission-equation'}),.07,.57);
 ffPut(S,u,'eq3c',ffCard(340,520,600,44,['²³⁵U＋n → ¹⁴⁴Ba＋⁸⁹Kr＋3n','质量数守恒：236=236；电荷数守恒：92=92'],'铀-236 是不稳定中间态。',{stroke:FF_BLUE,bold:true}),.7,.95);
});
step(12,'铀-235 裂变产生两或三个中子。如果这些中子继续与其他铀-235 发生反应、再引起新的核裂变，核裂变就能一代接一代进行下去——这叫链式反应。但铀块大小是关键：块太小，中子很可能没碰到铀核就跑出去了；只有铀块足够大，中子才有足够大的概率打中铀核，使反应继续。能发生链式反应的最小体积叫临界体积，相应质量叫临界质量。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'chain4',ffSvg(ffChainSvg(),'链式反应定义与临界体积按教材原文；每代中子数为示意。',{tag:'chain-reaction'}),.07,.57);
 ffPut(S,u,'chain4c',ffCard(340,522,600,42,['链式反应：裂变产生的中子引发下一代裂变','铀块 ≥ 临界体积，链式反应才能持续'],'中子会逃逸是关键限制。',{stroke:FF_RED,bold:true}),.7,.95);
});
step(12,'其实在第一个原子弹制成以前，科学家已经实现了核能的可控释放：1942 年，美籍意大利物理学家费米主持建立了世界上第一个核反应堆，首次通过可控制的链式反应释放核能。同一条链式反应，装在反应堆里就能稳定输出、服务和平建设；失控瞬间爆发，就是原子弹。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'reactor5',ffSvg(ffFirstReactorSvg(),'1942 年费米第一个核反应堆按教材原文；可控与不可控的对比为教学归纳。',{tag:'first-reactor'}),.07,.57);
 ffPut(S,u,'reactor5c',ffCard(340,522,600,42,['核反应堆：链式反应受人工控制','原子弹：链式反应瞬间失控爆炸'],'同一物理过程，两种工程结局。',{stroke:FF_CYAN,bold:true}),.7,.95);
});

chapter('2 · 可控的核裂变');
step(12,'反应堆里用的不是单一铀-235，而是铀棒：成分是天然铀或浓缩铀，铀-235 含量占 2%～4%。这里有个细节：核裂变产生的是速度很大的快中子，速度太快会与铀-235“擦肩而过”，铀核“捉”不住它。实验表明，与热运动速度相当的中子最适于引发裂变——这样的中子叫热中子（慢中子）。所以要设法让快中子减速。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'thermal6',ffSvg(ffThermalSvg(),'热中子、慢化剂、铀-235含量2%~4%均按教材原文；减速次数取自教材练习第5题答案。',{tag:'thermal-neutron'}),.07,.57);
 ffPut(S,u,'thermal6c',ffCard(340,522,600,42,['快中子 → 慢化剂碰撞 → 热中子（慢中子）','常用慢化剂：石墨、重水、普通水（轻水）'],'慢化剂让中子“降温”。',{stroke:FF_ORANGE,bold:true}),.7,.95);
});
step(12,'为了调节中子数目、控制反应速度，在铀棒之间插进镉棒：镉吸收中子的能力很强，反应过于激烈时把镉棒插深一些，多吸收一些中子，链式反应就慢一些——这种镉棒叫控制棒。核燃料裂变放出的能量使反应区温度升高，水或液态钠等流体在反应堆内外循环，把热量传输出去用于发电，同时冷却反应堆。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'ctrl7',ffSvg(ffControlSvg(),'镉控制棒、冷却剂、两回路发电流程按教材图 5.4-4、5.4-5 整理。',{tag:'control-rods'}),.07,.57);
 ffPut(S,u,'ctrl7c',ffCard(340,522,600,42,['控制棒：镉吸收中子，插得越深反应越慢','冷却剂循环把热量送去发电'],'控制的是中子数目。',{stroke:FF_RED,bold:true}),.7,.95);
});
step(12,'反应堆放出的热让第一回路的水升温，进入热交换器把热量传给第二回路的水；第二回路的水被加热成高温高压蒸汽，驱动汽轮机发电机发电——这部分工作原理跟火力发电站相同。看能量账：一次铀-235 裂变按 200 MeV 估算，1 kg 铀-235 全部裂变相当于 2800 t 标准煤；在核电站只要“烧”掉铅笔那么多核燃料，能量就相当于 10 t 标准煤。百万千瓦级核电站每年约耗 30 t 浓缩铀，同功率火电站每年要烧煤 2.5×10⁶ t。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'energy8',ffSvg(ffEnergySvg(),'能量数字按教材原文：200 MeV/次估算、2800 t标准煤/kg铀235、10 t标准煤/铅笔芯、30 t铀 vs 2.5×10⁶ t煤。',{tag:'energy-scale'}),.07,.57);
 ffPut(S,u,'energy8c',ffCard(340,522,600,42,['1 kg 铀-235 ≈ 2800 t 标准煤','百万千瓦核电站：30 t 浓缩铀/年 vs 250 万吨煤/年'],'核燃料用量极小。',{stroke:FF_GOLD,bold:true}),.7,.95);
});
step(12,'核能也可以瞬间释放——那就是核武器。原子弹是利用重核裂变的链式反应制成的，燃料是铀-235 或钚-239。天然铀中铀-235 只占约 0.7%，要得到高浓度铀-235 必须同位素分离；钚-239 自然界不存在，用中子轰击铀-238 生成后衰变再分离。内爆式原子弹用化学炸药的冲击波把核燃料压缩到超临界状态，聚心冲击波同时压缩中子源引发链式反应——瞬间、不可控地释放全部能量。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'bomb9',ffSvg(ffBombSvg(),'内爆式结构、燃料与铀-238反射层按教材图 5.4-3 及正文。',{tag:'atomic-bomb'}),.07,.57);
 ffPut(S,u,'bomb9c',ffCard(340,522,600,42,['原子弹 = 不可控的裂变链式反应','铀-235 / 钚-239；天然铀仅 0.7% 是铀-235'],'瞬间爆炸式释放。',{stroke:FF_RED,bold:true}),.7,.95);
});

chapter('3 · 核聚变');
step(12,'方向相反的核反应：两个轻核结合成质量较大的核，这叫核聚变。典型例子是一个氘核与一个氚核聚合成一个氦核，同时放出一个中子和 17.6 MeV 能量：²₁H＋³₁H→⁴₂He＋¹₀n＋17.6 MeV。它平均每个核子放出的能量在 3 MeV 以上，比核裂变中平均每核子放能大 3～4 倍。核子要接近到 10⁻¹⁵ m 以内，核力才能起作用。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'fusdef10',ffSvg(ffFusionDefSvg(),'聚变定义与氘氚方程按教材原文；17.6 MeV 与每核子3 MeV以上均为教材数据。',{tag:'fusion-def'}),.07,.57);
 ffPut(S,u,'fusdef10c',ffCard(340,522,600,42,['核聚变：轻核 → 较重核，放能更多','²H＋³H → ⁴He＋n＋17.6 MeV'],'每核子放能比裂变大 3～4 倍。',{stroke:FF_GREEN,bold:true}),.7,.95);
});
step(12,'聚变的门槛在距离：原子核都带正电，要让它们接近到 10⁻¹⁵ m 以内，必须克服巨大的库仑斥力，原子核要有很大的动能才会“撞”到一起。办法是加热——物质温度达到几百万开尔文时，剧烈热运动使一部分原子核具有足够动能，碰撞时十分接近，发生核聚变。这就是热核反应；它一旦发生就不再需要外界供能，靠自身产生的热就会使反应继续下去。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'fuscond11',ffSvg(ffFusionCondSvg(),'势能曲线为定性示意；10⁻¹⁵ m、几百万开尔文、热核反应自持均按教材原文。',{tag:'fusion-condition'}),.07,.57);
 ffPut(S,u,'fuscond11c',ffCard(340,522,600,42,['核距 < 10⁻¹⁵ m 核力才起作用','加热到几百万 K → 克服库仑斥力','热核反应：点燃后自持'],'聚变又叫热核反应。',{stroke:FF_ORANGE,bold:true}),.7,.95);
});
step(12,'热核反应在宇宙中时时刻刻进行着——太阳就是一个巨大的热核反应堆。太阳中心温度达 1.6×10⁷ K，氢核聚变成氦核的反应不停放能：每秒辐射约 3.8×10²⁶ J，相当于 1000 亿亿吨煤燃烧，其中约 20 亿分之一被地球接收。太阳每秒约 7 亿吨原子核参与反应，“体重”不断减轻；它已燃烧约 50 亿年，估计还能维持几十亿年。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'sun12',ffSvg(ffSunSvg(),'太阳数据按教材原文：1.6×10⁷ K、3.8×10²⁶ J/s、约20亿分之一到地球、每秒约7亿吨核参与。',{tag:'sun'}),.07,.57);
 ffPut(S,u,'sun12c',ffCard(340,522,600,42,['太阳中心约 1.6×10⁷ K','每秒辐射 3.8×10²⁶ J ≈ 1000 亿亿吨煤'],'地球能源的根本来源是太阳聚变。',{stroke:FF_GOLD,bold:true}),.7,.95);
});
step(12,'目前人工产生的热核反应主要用在氢弹上：首先由化学炸药引爆原子弹，再由原子弹爆炸产生的高温高压引发热核爆炸——氢弹 = 裂变装置作扳机 ＋ 聚变装置作主体。聚变相对裂变有三大优点：同质量燃料能量更多、氘储量丰富且氚可用锂制取、更安全清洁。但困难同样明确：需要的温度太高，地球上没有任何容器能够经受如此高的温度。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'hbomb13',ffSvg(ffHbombSvg(),'氢弹原理按教材图 5.4-8；聚变三优点与容器困难按教材原文。',{tag:'hydrogen-bomb'}),.07,.57);
 ffPut(S,u,'hbomb13c',ffCard(340,522,600,42,['氢弹：原子弹扳机 → 高温高压 → 热核爆炸','聚变优点：能量多、燃料丰富、安全清洁','困难：容器经受不了高温'],'受控聚变的核心难题。',{stroke:FF_PUR,bold:true}),.7,.95);
});
step(12,'科学家设想了两条路约束那团几百万度的等离子体。磁约束：带电粒子在磁场中受洛伦兹力不飞散，环流器（托卡马克）是目前性能最好的磁约束装置，中国科学院的 EAST 就是其中之一。惯性约束：用高能量密度的激光或 X 射线从各个方向照射核聚变物质，使它们“挤”在一起发生反应——反应时间极短，物质靠自身惯性来不及扩散就完成了反应，中国的“神光Ⅲ”就是这类装置。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'conf14',ffSvg(ffConfinementSvg(),'磁约束（托卡马克/EAST）与惯性约束（激光/神光Ⅲ）按教材原文；装置为原理示意。',{tag:'confinement'}),.07,.57);
 ffPut(S,u,'conf14c',ffCard(340,522,600,42,['磁约束：磁场约束带电粒子（托卡马克）','惯性约束：激光/X 射线从各方向“挤”燃料','总的来说，实现受控核聚变还有很长的路'],'两条技术路线都在攻关。',{stroke:FF_CYAN,bold:true}),.7,.95);
});
step(12,'收束本节：裂变与聚变是方向相反的一对核反应——重核分裂、轻核结合，都向中等质量核转化，都靠质量亏损按 E = mc² 放出能量，这正是比结合能曲线两端低、中间高的直接体现。裂变已经在反应堆里可控发电；聚变已在氢弹中应用，受控聚变正沿磁约束和惯性约束两条路艰难攻关。',(S,u)=>{
 ffWipe(S,u);
 ffPut(S,u,'sum15',ffSvg(ffSummarySvg(),'全节对比与共同点总结。',{tag:'summary'}),.07,.57);
 ffPut(S,u,'sum15c',ffCard(340,522,600,42,['共同点：质量亏损放能，向中等质量核转化','裂变已商用；聚变受控仍在攻关'],'本节主线收束。',{stroke:FF_BLUE,bold:true}),.7,.95);
});

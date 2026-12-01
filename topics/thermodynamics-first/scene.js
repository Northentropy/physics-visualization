/* 热力学第一定律与能量守恒 · 分步导览。教材边界：ΔU＝Q＋W 中 Q 以系统吸热为正、W 以外界对系统做功为正、ΔU 以内能增加为正；理想气体内能只与温度有关；能量守恒定律是更普遍的定律，热力学第一定律是其在热学系统中的具体形式；本节只提第一类永动机，第二类永动机属于热力学第二定律。 */
const TD_RED='#dc2626',TD_ORANGE='#f97316',TD_GREEN='#059669',TD_CYAN='#0891b2',TD_BLUE='#2563eb',TD_PUR='#7c3aed',TD_GRAY='#64748b',TD_BROWN='#92400e';
registerType('tdSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('tdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function tdT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function tdLine(x1,y1,x2,y2,color=TD_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tdHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function tdArrow(x1,y1,x2,y2,color=TD_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+tdHead(x2,y2,Math.atan2(dy,dx),color,7)}
function tdCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tdPolyline(pts,color,width=3,dash=false,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function tdPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function tdSvg(html,tip='',extra={}){return{type:'tdSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function tdCard(x,y,w,h,rows,tip='',extra={}){return{type:'tdCard',x,y,w,h,rows,tip,...extra}}
function tdBox(x,y,w,h,title,body,color,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="${color}" stroke-width="2.1"${tip?` data-tip="${esc(tip)}"`:''}/>`+tdT(x+w/2,y+26,title,'th')+tdT(x+w/2,y+56,body,'tm')}
/* 气体分子点群：cx,cy 中心，w,h 区域，n 个数，hot 0~1 冷热 */
function tdGas(cx,cy,w,h,n,hot,tip,seed=0){
 let s='';const col=hot>.5?TD_RED:(hot>.25?TD_ORANGE:TD_BLUE);
 for(let i=0;i<n;i++){
  const px=cx-w/2+((i*37+seed*13)%100)/100*w,py=cy-h/2+((i*53+17+seed*29)%100)/100*h;
  s+=tdCircle(px,py,4.5,col,'',tip||'小圆点表示气体分子；颜色偏红表示温度高、偏蓝表示温度低，是教学示意。',.85);
  if(hot>.3){const a=(i*2.4+seed);s+=tdLine(px+6*Math.cos(a),py+6*Math.sin(a),px+(6+7*hot)*Math.cos(a),py+(6+7*hot)*Math.sin(a),col,1.4,false,.7,'短线示意分子热运动：温度越高运动越剧烈。')}
 }
 return s;
}
/* 竖直汽缸+活塞：cx 中心x，topY 筒顶，cy0 筒底，gasFrac 气体高度占比（自底向上），piston 位置由 gasFrac 决定 */
function tdCylinder(cx,topY,botY,gasFrac,hot,tipExtra='',seed=0){
 const w=120,H=botY-topY,gh=H*gasFrac,gy=botY-gh;
 let s=`<rect x="${cx-w/2}" y="${topY}" width="${w}" height="${H}" rx="9" fill="#e0f2fe" stroke="${TD_CYAN}" stroke-width="2.2" data-tip="${esc('汽缸：封闭一定质量气体，研究对象为汽缸内气体。')}"/>`;
 s+=`<rect x="${cx-w/2+5}" y="${gy+3}" width="${w-10}" height="${gh-3}" fill="${TD_BLUE}" opacity=".13" data-tip="${esc('被封闭的气体：本节研究对象。'+tipExtra)}"/>`;
 s+=tdGas(cx,(gy+botY)/2,w-26,gh-10,8,hot,'',seed);
 s+=`<rect x="${cx-w/2+4}" y="${gy-13}" width="${w-8}" height="14" rx="4" fill="${TD_ORANGE}" opacity=".9" stroke="var(--surface)" stroke-width="1" data-tip="${esc('活塞：外界可对它施力，压缩或膨胀气体。')}"/>`;
 return {svg:s,gasY:gy,pistonY:gy-13};
}

/* 第1步：问题——压缩同时加热 */
function tdHookSvg(){
 let s=tdT(340,43,'压缩气体的同时给汽缸加热：内能变化会比单一方式更明显，这是为什么？（教材“问题”）','th');
 const c=tdCylinder(180,110,330,.62,.55);
 s+=c.svg;
 /* 两个能量输入 */
 s+=tdArrow(88,c.pistonY-30,128,c.pistonY-4,TD_BLUE,4,'外界对气体做功 W：活塞向下压缩，W＞0。')+tdT(92,c.pistonY-44,'压缩','th','start')+tdT(92,c.pistonY-22,'W＞0','tm','start');
 s+=tdCircle(236,96,15,'none',TD_ORANGE,'热源给汽缸加热：传热 Q，系统吸热 Q＞0。')+tdT(262,96,'加热','tm','start')+tdT(262,116,'Q＞0','tm','start');
 /* 中间箭头汇聚 */
 s+=tdArrow(256,200,320,200,TD_GRAY,2.6,'做功和传热同时发生。');
 /* 右侧卡 */
 s+=`<rect x="322" y="120" width="300" height="220" rx="16" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.4"/>`;
 s+=tdT(472,150,'上节回顾','th');
 s+=tdT(472,182,'绝热做功：ΔU＝W','tm')+tdT(472,206,'单纯传热：ΔU＝Q','tm');
 s+=tdT(472,246,'两条途径都能改变内能','tm')+tdT(472,270,'在改变内能上是等价的','tm');
 s+=tdT(472,312,'那同时发生会怎样？','th','middle','热力学第一定律回答这个问题。');
 s+=`<rect x="92" y="398" width="496" height="84" rx="14" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(340,420,'汽缸内气体的内能变化量','tm')+tdT(340,446,'＝活塞对气体所做的功 与 传递的热量 之和','th')+tdT(340,472,'压缩加热 ⇒ 两条途径的效果叠加 ⇒ 内能变化更明显','tiny');
 return s;
}
/* 第2步：定律与三量 */
function tdLawSvg(){
 let s=tdT(340,43,'热力学第一定律：ΔU＝Q＋W（能量守恒在热学中的具体形式）','th');
 /* 公式卡 */
 s+=`<rect x="170" y="84" width="340" height="100" rx="16" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2.6" data-tip="${esc('热力学第一定律：一个热力学系统的内能变化量，等于外界向它传递的热量与外界对它所做的功的和。')}"/>`;
 s+=tdT(340,116,'ΔU ＝ Q ＋ W','th');
 s+=tdT(340,148,'内能变化量 ＝  传递的热量 ＋  对它所做的功','tm');
 s+=tdT(340,170,'热力学第一定律（first law of thermodynamics）','tiny');
 /* 三量卡：ΔU 红、Q 橙、W 蓝 */
 const cols=[[170,TD_RED,'ΔU 内能变化','U₂－U₁；状态量，只由始末状态决定'],[340,TD_ORANGE,'Q 传热','外界向系统传递的热量；过程量'],[510,TD_BLUE,'W 做功','外界对系统所做的功；过程量']];
 cols.forEach(([x,col,a,b],i)=>{
  s+=`<rect x="${x-108}" y="230" width="216" height="150" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.4" data-tip="${esc(a+'：'+b+'。')}"/>`;
  s+=tdT(x,262,a,'th')+tdT(x,296,b.split('；')[0],'tm')+tdT(x,322,b.split('；')[1]||'','tm')+tdT(x,352,i===0?'只有变化量才有意义':'只在过程中才有意义','ts');
 });
 s+=tdT(340,420,'三个量都是“账”：Q 和 W 是两笔进出账，ΔU 是账户余额的变化','th','middle');
 s+=`<rect x="86" y="446" width="508" height="66" rx="14" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.2"/>`;
 s+=tdT(340,468,'热力学第一定律就是能量守恒定律在热学中的具体形式（定律本身后文细讲）','th');
 s+=tdT(340,496,'适用对象：汽缸内这部分气体；系统外的能量由别的定律核对','tm');
 return s;
}
/* 第3步：符号约定与思考与讨论 */
function tdSignSvg(){
 let s=tdT(340,43,'符号约定：每个量都以“对系统有利”为正——吸热为正、外界做功为正、内能增加为正','th');
 /* 三行约定表 */
 const rows=[
  ['Q','吸热 Q＞0，放热 Q＜0','橙色：热','热量总是从高温处传向低温处'],
  ['W','外界做功 W＞0，对外做功 W＜0','蓝色：功','压缩气体为正、膨胀为负'],
  ['ΔU','温度升高 ΔU＞0，降温 ΔU＜0','红色：内能','理想气体内能只看温度']
 ];
 const colMap={'Q':TD_ORANGE,'W':TD_BLUE,'ΔU':TD_RED};
 rows.forEach(([sym,a,b,c],i)=>{
  const y=120+i*86;
  s+=`<rect x="60" y="${y-30}" width="300" height="70" rx="13" fill="var(--surface1)" stroke="${colMap[sym]}" stroke-width="2.2"/>`;
  s+=tdT(96,y,sym,'th','middle','')+tdT(176,y,a,'tm','start')+tdT(176,y+22,b,'ts','start');
  s+=`<rect x="384" y="${y-30}" width="236" height="70" rx="13" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="1.6"/>`;
  s+=tdT(502,y,c,'tm');
 });
 /* 右下：思考与讨论例 */
 s+=`<rect x="60" y="392" width="560" height="96" rx="14" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2.2"/>`;
 s+=tdT(340,416,'教材“思考与讨论”：气体膨胀对外做功 135 J，同时向外放热 85 J','tm');
 s+=tdT(340,442,'W＝－135 J，Q＝－85 J ⇒ ΔU＝Q＋W＝－220 J','th','middle','内能减少了 220 J。');
 s+=tdT(340,466,'求出负值不是算错：负号正说明过程方向——系统对外做功、向外放热','tiny');
 return s;
}
/* 第4步：内燃机例题 */
function tdEngineSvg(){
 let s=tdT(340,43,'教材例题：同一台四冲程内燃机，两次冲程内能一增一减','th');
 /* 左：汽缸+活塞示意 */
 const c1=tdCylinder(150,96,250,.5,.5),c2=tdCylinder(150,286,440,.42,.15);
 s+=c1.svg;
 s+=tdT(150,262,'压缩冲程：活塞对气体做功','tm');
 s+=c2.svg;
 s+=tdT(150,452,'膨胀冲程：气体推动活塞做功','tm');
 /* 中间蓝色/橙色箭头示意 W 方向 */
 s+=tdArrow(262,c1.pistonY-24,226,c1.pistonY-24,TD_BLUE,3.4,'外界对系统做功：W₁＝＋200 J')+tdT(244,c1.pistonY-42,'W₁＞0','tm');
 s+=tdArrow(222,c2.pistonY-24,262,c2.pistonY-24,TD_BLUE,3.4,'系统对外做功：W₂＝－900 J')+tdT(244,c2.pistonY-42,'W₂＜0','tm');
 /* 右：两张计算卡 */
 s+=`<rect x="300" y="86" width="356" height="176" rx="15" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.4"/>`;
 s+=tdT(478,114,'压缩冲程','th')+tdT(478,140,'W₁＝＋200 J（外界对系统做功）','tm')+tdT(478,166,'Q₁＝－25 J（向汽缸放热）','tm');
 s+=tdT(478,200,'ΔU₁＝Q₁＋W₁＝－25＋200','tm')+tdT(478,230,'＝＋175 J','th','middle','内能增加 175 J。');
 s+=`<rect x="300" y="286" width="356" height="176" rx="15" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.4"/>`;
 s+=tdT(478,314,'膨胀冲程','th')+tdT(478,340,'W₂＝－900 J（系统对外做功）','tm')+tdT(478,366,'Q₂＝－30 J（向汽缸放热）','tm');
 s+=tdT(478,400,'ΔU₂＝Q₂＋W₂＝－30－900','tm')+tdT(478,430,'＝－930 J','th','middle','内能减少 930 J。');
 /* 底部 */
 s+=`<rect x="86" y="474" width="508" height="40" rx="14" fill="var(--surface1)" stroke="${TD_ORANGE}" stroke-width="2"/>`;
 s+=tdT(340,494,'两次都是“放热”（Q 都为负），但 ΔU 一正一负——符号由 Q＋W 的代数和决定','tm');
 return s;
}
/* 第5步：内能只与温度有关 */
function tdIdealGasSvg(){
 let s=tdT(340,43,'对一定质量的理想气体：内能只与温度有关，与体积、压强无关','th');
 /* 左：两个不同体积同温气缸 */
 const ca=tdCylinder(140,110,270,.7,.6,'体积大、压强小',0),cb=tdCylinder(360,110,270,.35,.6,'体积小、压强大',50);
 s+=ca.svg+cb.svg;
 s+=tdT(140,290,'同温 T','th')+tdT(360,290,'同温 T','th');
 s+=tdT(250,200,'体积不同','tm','middle','')+tdT(250,222,'压强不同','tm','middle','');
 s+=tdArrow(222,190,298,190,TD_GRAY,2.6)+tdT(260,176,'比一比','ts');
 /* 中间结论 */
 s+=`<rect x="120" y="338" width="440" height="72" rx="14" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.2"/>`;
 s+=tdT(340,358,'温度相同 ⇒ 内能 U 相同 ⇒ 从状态1到状态2 ΔU 相同','th');
 s+=tdT(340,382,'无论中途体积、压强怎么变，ΔU 只看温度的变化','tm');
 /* 右下：分子解释 */
 s+=`<rect x="70" y="430" width="540" height="80" rx="14" fill="var(--surface1)" stroke="${TD_BLUE}" stroke-width="2"/>`;
 s+=tdT(340,452,'微观：内能＝分子热运动动能＋分子势能；理想气体分子间作用可忽略','tm');
 s+=tdT(340,476,'温度决定分子平均动能 ⇒ 内能只由温度决定（对理想气体）','th')+tdT(340,500,'真实气体在温度很低、压强很大时会有偏差','tiny');
 return s;
}
/* 第6步：Q1<Q2 练习例 + p-V 图 */
function tdQ1Q2Svg(){
 let s=tdT(340,43,'教材练习：同样升高温度，定容加热与定压加热，吸热一样吗？','th');
 /* 左：p-V 坐标 */
 const x0=70,y0=380,gw=210,gh=240;
 let ax=tdLine(x0,y0,x0+gw,y0,TD_GRAY,1.6)+tdHead(x0+gw,y0,0,TD_GRAY,6)+tdLine(x0,y0,x0,y0-gh,TD_GRAY,1.6)+tdHead(x0,y0-gh,-Math.PI/2,TD_GRAY,6);
 ax+=tdT(x0+gw-2,y0+16,'V','tiny','end')+tdT(x0-10,y0-gh+2,'p','tiny','end')+tdT(x0-4,y0+2,'O','tiny','end');
 /* 定容竖直线与定压水平线 */
 ax+=tdLine(x0+gw*.45,y0,x0+gw*.45,y0-gh*.55,TD_BLUE,2.8,false,1,'定容升温：体积不变，只吸热 Q₁＝ΔU。')+tdT(x0+gw*.45+6,y0-gh*.62,'定容','tm','start');
 ax+=tdLine(x0+gw*.2,y0-gh*.3,x0+gw*.8,y0-gh*.3,TD_ORANGE,2.8,false,1,'定压升温：体积膨胀，边吸热边对外做功。')+tdT(x0+gw*.82,y0-gh*.3-8,'定压','tm','start');
 s+=ax;
 s+=tdT(175,404,'升温 ΔT 相同','tm');
 /* 右：比较卡 */
 s+=`<rect x="310" y="96" width="340" height="180" rx="15" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2.2"/>`;
 s+=tdT(480,124,'练习第 2 题情形','th');
 s+=tdT(480,156,'定容：W＝0，Q₁＝ΔU','tm')+tdT(480,182,'定压：W＜0（对外做功），Q₂＝ΔU＋|W|','tm');
 s+=tdT(480,216,'同样的 ΔT ⇒ ΔU 相同，但 Q₂＞Q₁','th','middle','定压过程要多吸热去对外做功。');
 s+=tdT(480,244,'Q₂－Q₁ 正是膨胀对外做的功','ts');
 /* 底部 */
 s+=`<rect x="60" y="420" width="560" height="92" rx="14" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(340,444,'关键：ΔU 是状态量——只看温度变化，与路径无关','th');
 s+=tdT(340,470,'Q 和 W 是过程量——走哪条路（定容还是定压）数值就不同','tm')+tdT(340,496,'这正是“热力学第一定律是能量守恒的热学形式”的含义','tiny');
 return s;
}
/* 第7步：饮水小鸭 + 能量形式 */
function tdDuckSvg(){
 let s=tdT(340,43,'饮水小鸭不是永动机：它靠把空气的热量“喝”进来维持工作','th');
 /* 左：小鸭示意 */
 s+=tdCircle(120,150,46,'none',TD_GRAY,'上玻璃球：连同尖嘴被吸水毛毡包住。')+tdCircle(120,250,52,'none',TD_GRAY,'下玻璃球：盛有乙醚；两球经细玻璃管相连。');
 s+=tdLine(120,104,120,196,TD_GRAY,2,false,.8)+tdLine(120,196,120,300,TD_GRAY,2,false,.8);
 s+=tdT(120,88,'毛毡','tm')+tdT(120,332,'乙醚','tm');
 s+=tdArrow(178,200,240,200,TD_ORANGE,3,'毛毡吸水后水蒸发吸热 → 头部降温')+tdT(209,184,'吸热','tm');
 /* 右：能量流向（3 个大框，宽度放得下） */
 s+=`<rect x="250" y="90" width="396" height="200" rx="16" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.4"/>`;
 s+=tdT(448,120,'小鸭工作一圈的能量账','th');
 const bx=[262,378,494],bw=104;
 bx.forEach((x,i)=>{
  s+=`<rect x="${x}" y="148" width="${bw}" height="88" rx="12" fill="var(--surface1)" stroke="${[TD_ORANGE,TD_GREEN,TD_BLUE][i]}" stroke-width="2"/>`;
  s+=tdT(x+bw/2,176,['空气的内能','小鸭的机械能','空气的内能'][i],'tm');
  s+=tdT(x+bw/2,204,['水蒸发吸热','重心升高（势能）','乙醚蒸气液化放热'][i],'ts');
 });
 s+=tdArrow(368,192,374,192,TD_ORANGE,2.6)+tdArrow(484,192,490,192,TD_BLUE,2.6);
 s+=tdT(448,270,'能量从空气来、回到空气去：转化与转移的总量不变','tm','middle');
 /* 底部 */
 s+=`<rect x="60" y="330" width="560" height="120" rx="14" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.2"/>`;
 s+=tdT(340,356,'不是永动机：正是头部“饮水”后水不断蒸发','tm')+tdT(340,382,'吸收了察觉不到的空气的热量，才使小鸭持续工作','th');
 s+=tdT(340,414,'能量来源：空气的内能 → 最终变成小鸭的势能与耗散的内能','tm')+tdT(340,440,'没有“凭空”产生的能量','ts');
 return s;
}
/* 第8步：能量守恒定律表述 */
function tdStatementSvg(){
 let s=tdT(340,43,'能量守恒定律：自然界最普遍、最基本的规律之一','th');
 /* 定律卡 */
 s+=`<rect x="70" y="86" width="540" height="130" rx="16" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.6" data-tip="${esc('教材原文表述。')}"/>`;
 s+=tdT(340,120,'能量既不会凭空产生，也不会凭空消失','th');
 s+=tdT(340,152,'它只能从一种形式转化为其他形式，或者从一个物体转移到别的物体','tm');
 s+=tdT(340,182,'在转化或转移的过程中，能量的总量保持不变','th','middle');
 /* 两类过程 */
 s+=tdBox(70,250,260,110,'转化','机械能 → 内能 → 电能 → 光能……','形式改变，能量总量不变',TD_PUR,'能量形式之间的转化。') ;
 s+=tdBox(350,250,260,110,'转移','热从高温物体传到低温物体；能量从一个物体到另一个物体','形式不变，能量总量不变',TD_ORANGE,'能量在物体之间的转移。');
 /* 覆盖的能量形式 */
 s+=tdT(340,404,'覆盖的能量形式：内能、机械能、电能、光能、核能……——物理学用能量的观念把它们统一起来','tm','middle');
 s+=tdT(340,438,'机械能守恒定律是它在力学中的体现；热力学第一定律是它在热学系统中的体现','tm','middle');
 s+=tdT(340,470,'恩格斯把能量守恒定律与细胞学说、生物进化论一起列为 19 世纪三大发现','ts','middle');
 return s;
}
/* 第9步：历史足迹 */
function tdHistorySvg(){
 let s=tdT(340,43,'能量守恒思想的形成：几位科学家从不同角度走到同一个结论','th');
 const rows=[
  [170,178,TD_PUR,'盖斯',['任何化学反应放出的总热量与反应步骤无关','系统存在与热量相关的不变量'],'化学领域'],
  [510,178,TD_ORANGE,'迈尔',['1841、1842 年连续发表“论‘自然力’（能量）守恒”','公认第一个提出能量守恒思想的人'],'生物与热学'],
  [170,346,TD_BLUE,'焦耳',['1840 年代精确测定做功与传热的等价关系','为能量守恒定律奠定实验基础'],'热学实验'],
  [510,346,TD_GREEN,'亥姆霍兹',['1847 年系统阐述能量守恒定律','从永动机不可能制成出发考察各种能量的转化'],'理论物理']
 ];
 rows.forEach(([x,y,col,name,body,field])=>{
  s+=`<rect x="${x-140}" y="${y-58}" width="280" height="116" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`;
  s+=tdT(x,y-34,name,'th')+body.map((b,i)=>tdT(x,y-8+i*24,b,'ts')).join('')+tdT(x,y+44,field,'ts');
 });
 s+=tdT(340,436,'不同国家、不同领域，殊途同归到同一个定律','tm','middle');
 s+=`<rect x="86" y="446" width="508" height="64" rx="14" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2"/>`;
 s+=tdT(340,474,'能量的概念在人类对物质运动规律的长期探索中建立起来','tm');
 s+=tdT(340,498,'热、电、光、磁……由此被能量的观念统一描述','th');
 return s;
}
/* 第10步：泡利中微子 + 第一类永动机 */
function tdPerpetualSvg(){
 let s=tdT(340,43,'检验与反例：能量守恒经受住检验；第一类永动机不可能制成','th');
 /* 左：泡利 */
 s+=`<rect x="60" y="100" width="270" height="190" rx="15" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.2"/>`;
 s+=tdT(195,130,'能量守恒经受住检验','th');
 s+=tdT(195,162,'20 世纪 30 年代初','tm')+tdT(195,188,'有人怀疑某过程“能量不守恒”','tm');
 s+=tdT(195,220,'研究发现：是漏掉了一种','tm')+tdT(195,246,'尚不认识的能量','th');
 s+=tdT(195,278,'泡利据此预言中微子（后证实）','ts');
 /* 中：永动机 */
 s+=`<rect x="355" y="100" width="270" height="190" rx="15" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.4"/>`;
 s+=tdT(490,130,'第一类永动机','th');
 s+=tdT(490,162,'不需要任何动力或燃料','tm')+tdT(490,188,'却能不断对外做功','tm');
 s+=tdT(490,222,'凭空产生能量 ⇒ 违反能量守恒','th','middle');
 s+=tdT(490,250,'第一类永动机不可能制成','tm')+tdT(490,276,'无数次尝试都失败了','ts');
 /* 底部：对比饮水小鸭 */
 s+=`<rect x="60" y="320" width="565" height="96" rx="14" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(342,346,'对比：饮水小鸭看似“自己动”，其实吸收了空气的热量','tm');
 s+=tdT(342,374,'永动机想要的是没有任何能量输入却持续做功','th','middle','能量从哪里来？——能量守恒定律给出否定答案。');
 s+=tdT(342,400,'（第二类永动机吸收单一热源热量全部变成功，属热力学第二定律，本节不展开）','tiny');
 return s;
}
/* 第11步：总结 */
function tdSummarySvg(){
 let s=tdT(340,43,'本节主线：两条途径叠加成一个公式，守恒定律统领一切','th');
 const cards=[
  [165,140,'热力学第一定律','ΔU＝Q＋W：内能变化＝传热＋做功',TD_GREEN,'能量守恒在热学系统中的具体形式'],
  [515,140,'符号约定','Q 吸热为正、W 外界做功为正、ΔU 内能增加为正',TD_ORANGE,'负值表示方向相反，代数和定 ΔU 符号'],
  [165,306,'内能只看温度','理想气体内能只与温度有关；ΔU 是状态量',TD_BLUE,'同温不同 V、p 时 ΔU 相同'],
  [515,306,'能量守恒定律','能量不生不灭，只转化与转移，总量不变',TD_PUR,'盖斯→迈尔→焦耳→亥姆霍兹；永动机不可能']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+tdT(x,y-38,a,'th')+tdT(x,y-8,b,'tm')+tdT(x,y+28,c,'ts')});
 s+=`<rect x="86" y="410" width="508" height="90" rx="14" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2"/>`;
 s+=tdT(340,434,'例题备查：内燃机压缩 ΔU₁＝＋175 J、膨胀 ΔU₂＝－930 J','tm');
 s+=tdT(340,460,'练习备查：压缩 900 J 同时散热 210 J → ΔU＝＋690 J','tm');
 s+=tdT(340,486,'下一节：热力学第二定律——为什么热量不能全部变成功','th');
 return s;
}

chapter('1 · 热力学第一定律');
step(12,'在上一节我们知道：绝热过程中内能的变化量等于外界对系统做的功（ΔU＝W），单纯传热过程中内能的变化量等于传递的热量（ΔU＝Q）。教材的“问题”问：一台汽缸，一边压缩气体（外界对气体做功），一边给汽缸加热（气体吸热），气体内能的变化会比单一方式更明显——这是为什么？焦耳早就指出，做功和传热在改变系统内能方面是等价的；既然等价，那么两者同时发生时，内能的变化量就应该是两者之和。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'intro1',tdSvg(tdHookSvg(),'引入问题取自教材本节“问题”栏目。',{tag:'intro'}),.07,.57);
 tdPut(S,u,'intro1c',tdCard(340,536,600,42,['做功和传热等价 → 同时发生就相加','汽缸内气体内能变化＝活塞做功＋传递的热量'],'教材“问题”栏目。',{stroke:TD_PUR,bold:true}),.7,.95);
});
step(12,'把这个想法写成公式：一个热力学系统的内能变化量，等于外界向它传递的热量与外界对它所做的功的和，即 ΔU＝Q＋W，这个关系叫作热力学第一定律。三个量各有身份：ΔU 是系统内能的变化量，是状态量，只由始末两个状态决定；Q 是外界向系统传递的热量，W 是外界对系统所做的功，Q 和 W 都是过程量——它们只在过程中才有意义，离开具体过程就没有数值。可以把三者看成一笔账：Q 和 W 是两笔进出账，ΔU 是账户余额的变化。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'law2',tdSvg(tdLawSvg(),'热力学第一定律原文表述按教材 PDF 第55页核对。',{tag:'law'}),.07,.57);
 tdPut(S,u,'law2c',tdCard(340,536,600,42,['ΔU＝Q＋W：内能变化＝传热＋做功','ΔU 是状态量；Q、W 是过程量'],'本节核心公式。',{stroke:TD_GREEN,bold:true}),.7,.95);
});
step(12,'用公式前必须先把符号约定记牢，每个量都以“对系统有利”为正：Q 以系统吸热为正、系统放热为负；W 以外界对系统做功为正、系统对外做功为负；ΔU 以温度升高、内能增加为正。教材“思考与讨论”给出例子：一定质量气体膨胀时对外做功 135 J，同时向外放热 85 J——W＝−135 J、Q＝−85 J，ΔU＝Q＋W＝−220 J，内能减少了 220 J。求出负值不是算错，负号正说明过程的方向。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'sign3',tdSvg(tdSignSvg(),'符号约定与思考与讨论例按教材 PDF 第55～56页核对。',{tag:'signs'}),.07,.57);
 tdPut(S,u,'sign3c',tdCard(340,536,600,42,['Q 吸热为正、放热为负；W 外界做功为正、对外做功为负','ΔU 看 Q＋W 代数和：膨胀放热例 ΔU＝－220 J'],'符号约定是解题第一步。',{stroke:TD_ORANGE,bold:true}),.7,.95);
});
step(12,'用教材例题完整走一遍：四冲程内燃机某段压缩过程中，活塞对气体做功相当于 2×10³ N 的恒力移动 0.1 m，即 W₁＝＋200 J，该过程传递给汽缸的热量 25 J，即 Q₁＝−25 J，ΔU₁＝Q₁＋W₁＝＋175 J，内能增加 175 J。另一做功过程气体推动活塞移动 0.1 m、做功相当于 9×10³ N 的恒力，即 W₂＝−900 J，传递给汽缸的热量 30 J，即 Q₂＝−30 J，ΔU₂＝Q₂＋W₂＝−930 J，内能减少 930 J。两次都是放热（Q 都为负），但 ΔU 一正一负——ΔU 的符号由 Q＋W 的代数和决定，不能只看 Q。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'engine4',tdSvg(tdEngineSvg(),'内燃机例题数字按教材 PDF 第56～57页例题及解答核对。',{tag:'engine'}),.07,.57);
 tdPut(S,u,'engine4c',tdCard(340,536,600,42,['压缩：ΔU₁＝＋175 J（内能增加）；膨胀：ΔU₂＝−930 J（内能减少）','Q、W 符号决定一切：先定研究对象是“汽缸内气体”'],'教材例题。',{stroke:TD_RED,bold:true}),.7,.95);
});

chapter('2 · 内能与温度');
step(12,'ΔU 什么时候容易算？对一定质量的理想气体，内能只与温度有关，与体积、压强无关。微观上，内能是分子热运动动能与分子势能的总和；理想气体模型中分子间相互作用可忽略，内能就只由分子的热运动决定，而温度正是分子平均动能的量度。所以温度相同的两份气体，哪怕体积、压强不同，内能也相同；从状态 1 到状态 2，ΔU 只看温度变化了多少，与中途体积、压强怎么变无关——这是热力学第一定律最好用的一条推论。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'ideal5',tdSvg(tdIdealGasSvg(),'理想气体内能只与温度有关；真实气体偏差按教材后续内容只作边界说明。',{tag:'ideal-gas'}),.07,.57);
 tdPut(S,u,'ideal5c',tdCard(340,536,600,42,['理想气体：内能只与温度有关，与 V、p 无关','同温 ⇒ 同 U ⇒ 同 ΔU，与路径无关'],'ΔU 是状态量。',{stroke:TD_BLUE,bold:true}),.7,.95);
});
step(12,'教材练习第 2 题是绝佳例证：一定量空气封闭在汽缸活塞左边，一开始压强与大气压相同。如果活塞固定、只让气体升高一定温度，吸收的热量为 Q₁；如果让活塞可以自由滑动、气体升到相同温度，吸收的热量为 Q₂。温度升高相同 ⇒ ΔU 相同；但定容过程 W＝0，Q₁＝ΔU；定压过程气体膨胀对外做功，W＜0，Q₂＝ΔU＋|W|＞Q₁。答案：Q₂＞Q₁——定压比热容大于定容比热容，差额正是膨胀对外做的功。这再次说明：ΔU 是状态量只看温度，Q 和 W 是过程量随路径而变。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'q1q26',tdSvg(tdQ1Q2Svg(),'练习第 2 题与 Q₁＜Q₂ 结论按教材 PDF 第58页及习题答案核对。',{tag:'q1-q2'}),.07,.57);
 tdPut(S,u,'q1q26c',tdCard(340,536,600,42,['同 ΔT ⇒ 同 ΔU；定压升温还要对外做功 ⇒ Q₂＞Q₁','状态量看结果，过程量看路径'],'教材练习。',{stroke:TD_CYAN,bold:true}),.7,.95);
});

chapter('3 · 能量守恒定律');
step(12,'把视野从一台汽缸放大到整个自然界。教材“问题”里的饮水小鸭看似能自己循环工作，其实它靠头部毛毡吸水后水蒸发吸热、乙醚蒸气液化使重心升降——正是吸收了察觉不到的空气的热量才维持运转，能量来源是空气的内能，转化为小鸭的势能。这提醒我们：能量既不会凭空产生，也不会凭空消失，只会从一种形式转化为另一种形式、或从一个物体转移到另一个物体，转化和转移过程中能量总量保持不变——这就是能量守恒定律。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'duck7',tdSvg(tdDuckSvg(),'饮水小鸭原理按教材 PDF 第62页“问题”栏目及图 3.3-1 核对。',{tag:'duck'}),.07,.57);
 tdPut(S,u,'duck7c',tdCard(340,536,600,42,['能量守恒定律：能量不生不灭，只转化与转移','饮水小鸭吸收空气热量维持运转——不是永动机'],'定律原文表述。',{stroke:TD_PUR,bold:true}),.7,.95);
});
step(12,'能量守恒定律的表述：能量既不会凭空产生，也不会凭空消失，它只能从一种形式转化为其他形式，或者从一个物体转移到别的物体，在转化或转移的过程中，能量的总量保持不变。它覆盖内能、机械能、电能、光能、核能等所有形式，是自然界最普遍、最基本的规律之一——机械能守恒定律是它在力学中的体现，热力学第一定律 ΔU＝Q＋W 实际上就是内能与其他能量发生转化时的能量守恒定律。恩格斯把它与细胞学说、生物进化论一起列为 19 世纪三大发现。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'stmt8',tdSvg(tdStatementSvg(),'定律表述与“热一是能量守恒的热学形式”按教材 PDF 第61页核对。',{tag:'statement'}),.07,.57);
 tdPut(S,u,'stmt8c',tdCard(340,536,600,42,['能量守恒：不生不灭，只转化与转移，总量不变','热力学第一定律＝能量守恒在热学系统中的具体形式'],'最普遍的定律。',{stroke:TD_GREEN,bold:true}),.7,.95);
});
step(12,'能量守恒的认识走了很长的路：俄国化学家盖斯发现任何化学反应放出的总热量与反应步骤无关；德国医生迈尔从人血颜色和海水暴风雨现象想到热与机械运动等效，1841、1842 年连续发表“论‘自然力’（能量）守恒”的论文，是公认第一个提出能量守恒思想的人；焦耳在 1840 年代精确测定做功与传热的等价关系，为定律奠定了实验基础；德国科学家亥姆霍兹 1847 年在不了解迈尔和焦耳研究的情况下，从永动机不可能制成出发，系统阐述了能量守恒定律。不同国家、不同领域的科学家殊途同归。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'hist9',tdSvg(tdHistorySvg(),'历史沿革按教材 PDF 第60～61页核对。',{tag:'history'}),.07,.57);
 tdPut(S,u,'hist9c',tdCard(340,536,600,42,['盖斯→迈尔→焦耳→亥姆霍兹：不同领域殊途同归','迈尔第一个提出能量守恒思想；焦耳奠定实验基础'],'科学史足迹。',{stroke:TD_ORANGE,bold:true}),.7,.95);
});
step(12,'定律也经受住了新检验：20 世纪 30 年代初，有人怀疑某种过程“能量不守恒”，奥地利物理学家泡利根据能量守恒定律预言存在一种尚不认识的能量——中微子（静止质量几乎为 0 的中性粒子），预言后来得到证实。反过来，能量守恒定律还帮我们判定什么不可能：第一类永动机——不需要任何动力或燃料却能不断对外做功的机器，意味着凭空产生能量，违背能量守恒定律，所以不可能制成；无数次尝试失败，正是这个原因。饮水小鸭能动，是因为它真的从空气里“喝”走了热量。（第二类永动机吸收单一热源热量全部变成功，属于热力学第二定律，本知识点不展开。）',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'perm10',tdSvg(tdPerpetualSvg(),'泡利中微子与第一类永动机按教材 PDF 第61～62页核对；第二类永动机只作边界说明。',{tag:'perpetual'}),.07,.57);
 tdPut(S,u,'perm10c',tdCard(340,536,600,42,['泡利预言中微子：能量守恒经受住检验','第一类永动机凭空做功 → 违反能量守恒 → 不可能'],'定律的力量。',{stroke:TD_RED,bold:true}),.7,.95);
});
step(12,'收束全节：热力学第一定律 ΔU＝Q＋W 是能量守恒定律在热学系统中的具体形式——一个系统的内能变化量等于外界传递的热量与外界对它做的功之和。符号约定是解题第一步：Q 以系统吸热为正、W 以外界对系统做功为正、ΔU 以内能增加为正；ΔU 的符号由 Q＋W 的代数和决定。对理想气体，内能只与温度有关，ΔU 是状态量，Q 和 W 是过程量。能量守恒定律更普遍：能量不生不灭，只转化与转移；盖斯、迈尔、焦耳、亥姆霍兹从不同角度走到这个结论，第一类永动机因此被判定不可能。下一节将讨论热力学第二定律——为什么热量不能全部变成功。',(S,u)=>{
 tdWipe(S,u);
 tdPut(S,u,'sum11',tdSvg(tdSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 tdPut(S,u,'sum11c',tdCard(340,536,600,42,['ΔU＝Q＋W；符号先定方向；理想气体内能只看温度','能量守恒统领一切；永动机不可能；下节：热力学第二定律'],'收束全节。',{stroke:TD_BLUE,bold:true}),.7,.95);
});

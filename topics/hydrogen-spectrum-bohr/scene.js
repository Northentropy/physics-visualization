/* 氢原子光谱和玻尔的原子模型 · 分步导览。数值与事实均按人教版选择性必修第三册第四章第4节教材原文。 */
const HS_RED='#dc2626',HS_ORANGE='#f97316',HS_GREEN='#059669',HS_BLUE='#2563eb',HS_CYAN='#0891b2',HS_PUR='#7c3aed',HS_GRAY='#64748b',HS_DARK='#1f2937',HS_YEL='#eab308';
registerType('hsSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('hsCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function hsT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function hsLine(x1,y1,x2,y2,color=HS_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function hsHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function hsArrow(x1,y1,x2,y2,color=HS_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+hsHead(x2,y2,Math.atan2(dy,dx),color,7)}
function hsCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function hsRect(x,y,w,h,fill,stroke='',rx=10,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity=".92"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function hsWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function hsPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function hsSvg(html,tip='',extra={}){return{type:'hsSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function hsCard(x,y,w,h,rows,tip='',extra={}){return{type:'hsCard',x,y,w,h,rows,tip,...extra}}
/* 巴耳末系各谱线（R∞=1.10×10⁷ m⁻¹，教材值） */
const HS_R=1.10e7;
function hsLambda(n){ /* n=3,4,5… → m=2 */
 return 1/(HS_R*(1/4-1/(n*n)))*1e9; /* nm */
}
function hsSeriesStrip(x,y,w,label,color,lines,tip){
 let s=`<rect x="${x}" y="${y}" width="${w}" height="46" rx="8" fill="#0f172a" data-tip="${esc(tip)}"/>`;
 lines.forEach((ln,i)=>{
  const lx=x+18+i*(w-30)/Math.max(1,lines.length-1);
  s+=hsLine(lx,y+8,lx,y+38,ln.color,4.5,false,.95,'波长约 '+ln.lam+' nm；'+ln.name);
  if(lines.length<=5)s+=hsT(lx,y+60,ln.name,'tiny','middle');
 });
 s+=hsT(x+w/2,y-12,label,'tm','middle','谱线位置只示意相对顺序，不按真实波长比例。');
 return s;
}

/* ---------- SVG 场景 ---------- */
function hsIntroSvg(){
 let s='';
 s+=hsT(340,42,'把食盐放在火中灼烧，它会发出黄色的光——为什么只发黄光？','th');
 /* 棱镜分光 */
 s+=hsRect(80,120,60,60,'#fff',HS_GRAY,8,'光源：白光');
 s+=hsArrow(146,150,196,150,'#fbbf24',4,'白光');
 /* 棱镜 */
 s+=`<path d="M230 110 L290 200 L170 200 Z" fill="#dbeafe" stroke="${HS_BLUE}" stroke-width="2" data-tip="${esc('棱镜：把光按波长（频率）展开。')}"/>`;
 s+=hsT(230,222,'棱镜','tm');
 /* 连续光谱带 */
 const spec=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#6366f1','#7c3aed'];
 let band='';
 spec.forEach((c,i)=>{band+=`<rect x="${330+i*30}" y="140" width="30" height="60" fill="${c}"/>`});
 s+=`<g data-tip="${esc('连续谱：看起来不是分立的谱线，而是连在一起的光带。')}">${band}</g>`;
 s+=hsArrow(300,170,326,170,HS_GRAY,2.5)+hsT(312,158,'分解','tiny');
 /* 火焰+食盐 */
 s+=`<path d="M560 190 q-16 -26 0 -44 q16 18 0 44" fill="${HS_ORANGE}" opacity=".85"/><path d="M560 190 q-9 -16 0 -28 q9 12 0 28" fill="${HS_YEL}"/>`;
 s+=hsT(560,238,'食盐火焰','tm')+hsT(560,262,'发出黄光','tm');
 s+=hsLine(500,150,540,150,HS_YEL,4,false,1,'黄光')+hsT(520,132,'黄光','tm');
 /* 概念卡 */
 s+=`<rect x="80" y="300" width="520" height="120" rx="15" fill="var(--surface1)" stroke="${HS_CYAN}" stroke-width="2.2"/>`;
 s+=hsT(340,330,'用棱镜或光栅把物质发出的光按波长（频率）展开','th');
 s+=hsT(340,360,'获得波长（频率）和强度分布的记录——这就是 光谱','th');
 s+=hsT(340,396,'分立的亮线叫作 谱线；一条条亮线组成的光谱叫 线状谱','tm');
 return s;
}
function hsLineVsContSvg(){
 let s='';
 s+=hsT(340,42,'两种光谱：线状谱 vs 连续谱','th');
 /* 连续谱条 */
 const spec=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#6366f1','#7c3aed'];
 let band='';
 spec.forEach((c,i)=>{band+=`<rect x="${110+i*26}" y="100" width="26" height="40" fill="${c}"/>`});
 s+=`<g data-tip="${esc('连续谱：光带连在一起，如白炽灯、炽热固体的光谱。')}">${band}</g>`;
 s+=hsT(195,168,'连续谱','th')+hsT(195,194,'光带连成一片','tm');
 /* 线状谱条 */
 s+=hsRect(400,88,260,64,'#0f172a',HS_GRAY,8,'线状谱示意');
 const lineCols=[HS_RED,HS_GREEN,HS_BLUE,HS_PUR];
 lineCols.forEach((c,i)=>{s+=hsLine(430+i*62,96,430+i*62,144,c,5,false,.95,'一条分立的亮线（谱线）')});
 s+=hsT(530,168,'线状谱','th')+hsT(530,194,'一条条分立的亮线','tm');
 /* 气体原子发光 */
 s+=`<rect x="80" y="240" width="520" height="130" rx="15" fill="var(--surface1)" stroke="${HS_GREEN}" stroke-width="2.2"/>`;
 s+=hsT(340,268,'关键事实：气体中中性原子的发光光谱都是线状谱','th');
 s+=hsT(340,300,'→ 原子只发出几种特定频率的光','tm');
 s+=hsT(340,330,'不同原子的亮线位置不同 → 叫作 原子的特征谱线','tm');
 s+=hsT(340,356,'（图4.4-2：白炽灯为连续谱；铁电极弧光、分子氢、钡为线状谱）','ts');
 /* 光谱分析 */
 s+=`<rect x="80" y="396" width="520" height="96" rx="15" fill="var(--surface1)" stroke="${HS_ORANGE}" stroke-width="2"/>`;
 s+=hsT(340,424,'光谱分析：利用特征谱线鉴别物质、确定组成成分','th');
 s+=hsT(340,452,'灵敏度很高：样本中一种元素的含量达到 10⁻¹³ kg 就可以被检测到','tm');
 s+=hsT(340,478,'（科学漫步：牛顿1666年棱镜分光；夫琅禾费发现太阳光谱暗线；基尔霍夫1859年确立光谱分析）','ts');
 return s;
}
function hsHydrogenSvg(){
 let s='';
 s+=hsT(340,42,'氢原子的光谱：只能发出一系列特定波长的光','th');
 /* 光谱带 Hα-Hδ */
 s+=hsRect(90,110,500,120,'#0f172a',HS_GRAY,10,'氢原子光谱（可见光区）示意');
 const lines=[
  ['Hα',hsLambda(3),HS_RED],['Hβ',hsLambda(4),HS_CYAN],['Hγ',hsLambda(5),'#6366f1'],['Hδ',hsLambda(6),HS_PUR]
 ];
 /* 按波长位置排（长波在右？可见光谱红在左紫在右——这里用波长从左到右递减？教材图一般红→紫从左到右） */
 lines.forEach(([name,lam,col],i)=>{
  const x=140+i*110;
  s+=hsLine(x,130,x,210,col,6,false,.95,name+'：波长约 '+lam.toFixed(0)+' nm');
  s+=hsT(x,232,name,'th','middle')+hsT(x,256,lam.toFixed(0)+' nm','tiny');
 });
 s+=hsT(340,300,'可见光区的四条谱线：Hα、Hβ、Hγ、Hδ（教材图4.4-3）','tm');
 s+=hsT(340,326,'1885 年，瑞士科学家巴耳末对这四条谱线作了分析','tm');
 /* 发现卡 */
 s+=`<rect x="90" y="360" width="500" height="110" rx="15" fill="var(--surface1)" stroke="${HS_PUR}" stroke-width="2.2"/>`;
 s+=hsT(340,392,'发现：这四条谱线的波长 λ 满足一个简单的公式','th');
 s+=hsT(340,428,'1/λ = R∞(1/2² − 1/n²)　　n = 3, 4, 5, …','th');
 s+=hsT(340,458,'R∞ = 里德伯常量，实验值 1.10×10⁷ m⁻¹','tm');
 return s;
}
function hsBalmerSvg(){
 let s='';
 s+=hsT(340,42,'巴耳末公式：以简洁形式反映氢原子线状光谱的特征','th');
 /* 公式大卡 */
 s+=`<rect x="90" y="80" width="500" height="110" rx="16" fill="var(--surface1)" stroke="${HS_PUR}" stroke-width="2.6"/>`;
 s+=hsT(340,116,'1/λ = R∞ ( 1/2² − 1/n² )','th');
 s+=hsT(340,152,'n 只能取整数：3, 4, 5, …　　R∞ = 1.10×10⁷ m⁻¹','tm');
 s+=hsT(340,178,'这个公式称为 巴耳末公式','tm');
 /* 符号解释（2×2，符号在上、释义在下） */
 const syms=[['λ','谱线波长',210,250],['R∞','里德伯常量（实验值 1.10×10⁷ m⁻¹）',470,250],['n','整数 3,4,5,…，每个 n 对应一条谱线',210,302],['2','终态能级的量子数（稍后由玻尔理论解释）',470,302]];
 syms.forEach(([a,b,x,y])=>{s+=hsT(x,y,a,'th')+hsT(x,y+26,b,'tm')});
 /* 谱线计算表 */
 s+=hsT(340,352,'巴耳末系：n=3,4,5,… 对应 Hα、Hβ、Hγ、Hδ……','th');
 const rows=[[140,'n = 3 → Hα','≈ 655 nm（红）'],[360,'n = 4 → Hβ','≈ 486 nm（青）'],[580,'n = 5 → Hγ','≈ 433 nm（蓝紫）']];
 rows.forEach(([x,a,b])=>{s+=`<rect x="${x-105}" y="368" width="210" height="60" rx="12" fill="var(--surface1)" stroke="${HS_GRAY}" stroke-width="1.6"/>`+hsT(x,390,a,'tm')+hsT(x,416,b,'tm')});
 s+=`<rect x="90" y="448" width="500" height="56" rx="14" fill="var(--surface1)" stroke="${HS_GREEN}" stroke-width="2"/>`;
 s+=hsT(340,466,'n 只能取整数 → 每个 n 对应一条确定的谱线','th')+hsT(340,490,'这组谱线称为 巴耳末系','tm');
 return s;
}
function hsSeriesSvg(){
 let s='';
 s+=hsT(340,42,'其他谱线系：同样的规律，落在紫外和红外','th');
 /* 三条谱带 */
 s+=hsSeriesStrip(80,120,160,'赖曼系（紫外）',HS_PUR,[{name:'Lyman',lam:121.6,color:HS_PUR},{name:'',lam:102.6,color:'#818cf8'},{name:'',lam:97.3,color:'#a5b4fc'}],'氢原子从高能级向 n=1 跃迁的谱线，位于紫外区。');
 s+=hsSeriesStrip(260,120,160,'巴耳末系（可见）',HS_RED,[{name:'Hα',lam:656.3,color:HS_RED},{name:'Hβ',lam:486.1,color:HS_CYAN},{name:'Hγ',lam:434.0,color:'#6366f1'}],'氢原子从高能级向 n=2 跃迁的谱线，在可见光区。');
 s+=hsSeriesStrip(440,120,160,'帕邢系（红外）',HS_ORANGE,[{name:'Paschen',lam:1875,color:HS_ORANGE},{name:'',lam:1282,color:'#fdba74'},{name:'',lam:1094,color:'#fed7aa'}],'氢原子从高能级向 n=3 跃迁的谱线，在红外区。');
 s+=hsSeriesStrip(80,230,160,'布喇开系（红外）',HS_GREEN,[{name:'Brackett',lam:4052,color:HS_GREEN},{name:'',lam:2625,color:'#86efac'}],'氢原子从高能级向 n=4 跃迁的谱线，也在红外区。');
 /* 规律总结 */
 s+=`<rect x="80" y="330" width="520" height="120" rx="15" fill="var(--surface1)" stroke="${HS_BLUE}" stroke-width="2.2"/>`;
 s+=hsT(340,360,'这些谱线都满足与巴耳末公式类似的关系式','th');
 s+=hsT(340,392,'把巴耳末公式分母中的 2 换成其他自然数','tm')+hsT(340,418,'就得到其他谱线系对应的波长','tm');
 s+=hsT(340,444,'→ 向 n=1 跃迁：赖曼系（紫外）；向 n=3：帕邢系；向 n=4：布喇开系','tm');
 s+=hsT(340,478,'（谱线波长数值为常见参考值；公式中 R∞=1.10×10⁷ m⁻¹ 为教材实验值）','ts');
 return s;
}
function hsCollapseSvg(){
 let s='';
 s+=hsT(340,42,'经典理论的困难（一）：电子应坠入原子核','th');
 /* 原子核+电子螺旋 */
 s+=hsCircle(200,240,10,HS_RED,'var(--surface)','原子核');
 s+=hsT(200,240,'+','th');
 /* 螺旋轨道 */
 let spiral='';
 for(let i=0;i<=60;i++){const t=i/60*4.6*Math.PI,r=10+95*t/(4.6*Math.PI)*6.5,a=t;const x=200+r*Math.cos(a),y=240+r*Math.sin(a)*.55;if(i===0)spiral+=`M${x.toFixed(1)} ${y.toFixed(1)}`;else spiral+=` L${x.toFixed(1)} ${y.toFixed(1)}`}
 s+=`<path d="${spiral}" fill="none" stroke="${HS_BLUE}" stroke-width="2.4" stroke-dasharray="6 5" data-tip="${esc('经典图景：电子绕核运动，因辐射能量减少，轨道半径不断减小。')}"/>`;
 /* 电子 */
 s+=hsCircle(200+105*Math.cos(4.6*Math.PI),240+105*Math.sin(4.6*Math.PI)*.55,7,HS_BLUE,'var(--surface)','电子（示意位置）');
 /* 辐射波纹 */
 for(let i=0;i<3;i++)s+=`<path d="M${280+i*26} ${170+i*14} q10 -14 20 0 q10 14 20 0" fill="none" stroke="${HS_ORANGE}" stroke-width="2.2" data-tip="${esc('经典电磁理论：运动的电荷应辐射电磁波，带走能量。')}"/>`;
 s+=hsT(360,150,'辐射电磁波','tm')+hsT(360,174,'带走能量','tm');
 /* 推理链 */
 s+=`<rect x="430" y="100" width="210" height="220" rx="14" fill="var(--surface1)" stroke="${HS_RED}" stroke-width="2"/>`;
 s+=hsT(535,132,'推理链','th');
 s+=hsT(535,168,'绕核运动的电子','tm')+hsT(535,194,'是运动的电荷','tm')+hsT(535,226,'→ 应辐射电磁波','tm')+hsT(535,258,'→ 能量不断被带走','tm')+hsT(535,290,'→ 轨道半径减小','tm')+hsT(535,322,'→ 坠入原子核','tm');
 /* 矛盾 */
 s+=`<rect x="80" y="400" width="520" height="80" rx="14" fill="var(--surface1)" stroke="${HS_RED}" stroke-width="2.4"/>`;
 s+=hsT(340,430,'按经典理论，这个系统应是不稳定的','th');
 s+=hsT(340,460,'但事实并非如此——原子是个很稳定的系统','th');
 return s;
}
function hsContinuousSvg(){
 let s='';
 s+=hsT(340,42,'经典理论的困难（二）：光谱应是连续的','th');
 /* 经典预言 */
 s+=hsRect(80,100,240,80,'#0f172a',HS_GRAY,10,'按经典理论');
 const spec=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#6366f1','#7c3aed'];
 spec.forEach((c,i)=>{s+=`<rect x="${96+i*32}" y="116" width="30" height="48" fill="${c}"/>`});
 s+=hsT(200,210,'辐射频率 = 绕转频率','tm')+hsT(200,236,'半径变化 → 频率变化','tm')+hsT(200,262,'→ 应包含一切频率的连续光谱','tm');
 /* 实际 */
 s+=hsRect(400,100,240,80,'#0f172a',HS_GRAY,10,'实际观测');
 [HS_RED,HS_CYAN,HS_PUR].forEach((c,i)=>{s+=hsLine(450+i*60,112,450+i*60,168,c,6,false,.95)});
 s+=hsT(520,210,'原子光谱是分立的线状谱','tm')+hsT(520,236,'不连续的亮线','tm')+hsT(520,262,'','tm');
 /* 叉号 */
 s+=hsLine(330,140,390,200,HS_RED,6)+hsLine(330,200,390,140,HS_RED,6);
 /* 结论 */
 s+=`<rect x="80" y="360" width="520" height="110" rx="15" fill="var(--surface1)" stroke="${HS_PUR}" stroke-width="2.2"/>`;
 s+=hsT(340,392,'这些矛盾说明：','th')+hsT(340,424,'尽管经典物理学可以很好地应用于宏观物体','tm')+hsT(340,454,'但它不能解释原子世界的现象','th');
 return s;
}
function hsBohrIntroSvg(){
 let s='';
 s+=hsT(340,42,'丹麦物理学家玻尔，1913 年提出原子结构假说','th');
 /* 玻尔头像式圆卡 */
 s+=hsCircle(160,190,56,'#dbeafe',HS_BLUE,'玻尔（N. Bohr）');
 s+=hsT(160,190,'N','th')+hsT(160,272,'玻尔','tm')+hsT(160,296,'1913 年','tm');
 /* 启发来源 */
 s+=`<rect x="260" y="110" width="360" height="110" rx="14" fill="var(--surface1)" stroke="${HS_ORANGE}" stroke-width="2"/>`;
 s+=hsT(440,140,'思想来源','th')+hsT(440,172,'普朗克黑体辐射量子论','tm')+hsT(440,198,'爱因斯坦光子概念','tm')+hsT(440,228,'把“微观世界物理量取分立值”的观念用于原子系统','ts');
 /* 两条假设 */
 s+=`<rect x="80" y="330" width="250" height="130" rx="14" fill="var(--surface1)" stroke="${HS_GREEN}" stroke-width="2.2"/>`;
 s+=hsT(205,362,'假设一','th')+hsT(205,394,'轨道量子化','tm')+hsT(205,420,'与 定态','tm')+hsT(205,446,'电子只在特定轨道上稳定运动','ts');
 s+=`<rect x="350" y="330" width="250" height="130" rx="14" fill="var(--surface1)" stroke="${HS_CYAN}" stroke-width="2.2"/>`;
 s+=hsT(475,362,'假设二','th')+hsT(475,394,'频率条件','tm')+hsT(475,420,'（辐射条件）','tm')+hsT(475,446,'跃迁放出/吸收 hν = En − Em','ts');
 s+=hsT(340,478,'玻尔的原子结构假说包括这两方面内容','tm');
 return s;
}
function hsOrbitSvg(){
 let s='';
 s+=hsT(340,42,'假设一：轨道量子化与定态','th');
 /* 原子核+分立轨道 */
 s+=hsCircle(190,250,9,HS_RED,'var(--surface)','原子核')+hsT(190,250,'+','th');
 const radii=[16,34,54,78];
 const labels=[['n=1','基态','0.053 nm'],['n=2','激发态','0.212 nm'],['n=3','激发态','0.477 nm'],['n=4','激发态','示意']];
 radii.forEach((r,i)=>{
  const rx=r*2.1,ry=r*1.15;
  s+=`<ellipse cx="190" cy="250" rx="${rx}" ry="${ry}" fill="none" stroke="${i===0?HS_GREEN:HS_BLUE}" stroke-width="${i===0?3:1.8}" opacity="${i===0?1:.65}" stroke-dasharray="${i===0?'':'5 4'}" data-tip="${esc('轨道半径只能取分立值，不能取中间值。')}"/>`;
  const ex=190+rx*Math.cos(i*1.1),ey=250+ry*Math.sin(i*1.1);
  s+=hsCircle(ex,ey,6,i===0?HS_GREEN:HS_BLUE,'var(--surface)','核外电子');
 });
 labels.forEach(([n,st,rad],i)=>{
  const y=140+i*44;
  s+=hsT(360,y,n,'th','start')+hsT(430,y,st,'tm','start')+hsT(520,y,'r ≈ '+rad,'tm','start');
 });
 s+=hsT(360,330,'氢原子电子轨道最小半径 0.053 nm','tm','start');
 s+=hsT(360,356,'还可能在 0.212 nm、0.477 nm…… 的轨道上运行','tm','start');
 /* 概念卡 */
 s+=`<rect x="80" y="396" width="520" height="94" rx="15" fill="var(--surface1)" stroke="${HS_GREEN}" stroke-width="2.2"/>`;
 s+=hsT(340,424,'轨道半径不是任意的：只有符合一定条件的轨道才可能 → 轨道量子化','th');
 s+=hsT(340,454,'电子在这些轨道上运动是稳定的，不产生电磁辐射 → 定态','th');
 s+=hsT(340,482,'不同轨道 → 不同能量 → 量子化的能量值叫 能级','tm');
 return s;
}
function hsStatesSvg(){
 let s='';
 s+=hsT(340,42,'能级、定态、基态与激发态','th');
 /* 能级示意（定性，不按比例） */
 const levels=[['E₅','激发态','n = 5',HS_PUR,120],['E₄','激发态','n = 4',HS_BLUE,175],['E₃','激发态','n = 3',HS_CYAN,230],['E₂','激发态','n = 2',HS_GREEN,285],['E₁','基态','n = 1',HS_ORANGE,340]];
 levels.forEach(([e,st,n,col,y])=>{
  s+=hsLine(150,y,400,y,col,4,false,.9,e+'：'+st);
  s+=hsT(150,y-9,n,'tiny','end');
  s+=hsT(410,y,st,'tm','start');
 });
 s+=hsArrow(330,120,330,340,HS_ORANGE,3,'电子通常处在能量最低、最稳定的状态（基态）');
 /* 定义卡 */
 s+=`<rect x="470" y="110" width="180" height="240" rx="14" fill="var(--surface1)" stroke="${HS_BLUE}" stroke-width="2"/>`;
 s+=hsT(560,140,'术语','th');
 s+=hsT(560,176,'能级','tm')+hsT(560,200,'量子化的能量值','ts');
 s+=hsT(560,240,'定态','tm')+hsT(560,264,'具有确定能量的','ts')+hsT(560,286,'稳定状态','ts');
 s+=hsT(560,326,'基态 / 激发态','tm')+hsT(560,350,'最低能量 / 其余','ts');
 s+=hsT(560,384,'通常用量子数 n 标志','ts');
 s+=hsT(340,430,'氢原子：n=1 标记基态记 E1；n=2,3,4,… 标记激发态记 E2、E3、E4…','tm');
 s+=hsT(340,462,'注意：能级图中能量越高位置越高（E=0 为电离极限，后文图4.4-6）','tm');
 return s;
}
function hsFreqCondSvg(){
 let s='';
 s+=hsT(340,42,'假设二：频率条件（辐射条件）','th');
 /* 能级跃迁图 */
 const yHi=150,yLo=330;
 s+=hsLine(120,yHi,300,yHi,HS_PUR,4,false,.9,'高能级 En（能量较高的定态轨道）')+hsT(120,yHi-14,'En','th','end');
 s+=hsLine(380,yLo,560,yLo,HS_GREEN,4,false,.9,'低能级 Em（m < n）')+hsT(560,yLo-14,'Em','th','end');
 /* 向下跃迁放光子 */
 s+=hsArrow(210,yHi,210,yLo,HS_ORANGE,4.5);
 s+=hsT(226,(yHi+yLo)/2-8,'放出光子','tiny','start')+hsT(226,(yHi+yLo)/2+12,'hν = En − Em','tiny','start');
 s+=`<path d="M222 ${yHi-30} q14 -12 28 0 q14 12 28 0" fill="none" stroke="${HS_ORANGE}" stroke-width="2.6"/>`+hsT(264,yHi-52,'hν','th');
 /* 向上吸收 */
 s+=hsArrow(480,yLo,480,yHi,HS_CYAN,4.5);
 s+=hsT(464,(yHi+yLo)/2-8,'吸收光子','tiny','end')+hsT(464,(yHi+yLo)/2+12,'hν = En − Em','tiny','end');
 s+=`<path d="M468 ${yLo+44} q14 -12 28 0 q14 12 28 0" fill="none" stroke="${HS_CYAN}" stroke-width="2.6"/>`+hsT(468,yLo+66,'hν','th');
 /* 公式 */
 s+=`<rect x="80" y="396" width="520" height="96" rx="15" fill="var(--surface1)" stroke="${HS_PUR}" stroke-width="2.4"/>`;
 s+=hsT(340,426,'hν = En − Em　（m < n）','th');
 s+=hsT(340,456,'光子能量由前后两个能级的能量差决定','tm');
 s+=hsT(340,484,'反过来，吸收光子的能量同样由频率条件决定','tm');
 return s;
}
function hsLevelDiagramSvg(){
 let s='';
 s+=hsT(340,42,'玻尔理论对氢光谱的解释（教材图4.4-6 能级图）','th');
 /* 能级图：按教材 E/eV 值（顶部能级间距小，纵向间距已适当拉开便于读图） */
 const levels=[['n=1','−13.6',HS_ORANGE,472],['n=2','−3.4',HS_GREEN,418],['n=3','−1.51',HS_CYAN,384],['n=4','−0.85',HS_BLUE,356],['n=5','−0.54',HS_PUR,334],['n=∞','0（电离）',HS_GRAY,314]];
 /* 画布区域 x 90..330 能级线，x 360..660 跃迁标注 */
 levels.forEach(([n,e,col,y],i)=>{
  s+=hsLine(100,y,320,y,col,3.4,false,.9,n+'  '+e+' eV');
  s+=hsT(88,y,n,'th','end');
  s+=hsT(332,y,(i===5?'0（电离）':e+' eV'),'tm','start');
 });
 /* 谱线系跃迁示意（右侧）：从公共高能级 n=∞ 向各低能级的跃迁，箭头终点 y 与左侧能级线对齐 */
 const series=[['赖曼系（紫外）',472,HS_PUR,1],['巴耳末系（可见）',418,HS_GREEN,2],['帕邢系（红外）',384,HS_ORANGE,3],['布喇开系（红外）',356,HS_CYAN,4]];
 const sx=390,sy=322,sEx=600;
 s+=hsT(sx,sy-16,'起点：高能级（n=∞ 等）','tiny','start');
 series.forEach(([name,ty,col,nk])=>{
  const ey=ty,ang=Math.atan2(ey-sy,sEx-14-sx);
  s+=hsLine(sx,sy,sEx-14,ey,col,3,false,.9);
  s+=hsHead(sEx-14,ey,ang,col,7);
  s+=hsT(sx+(sEx-sx)*.78,sy+(ey-sy)*.78-13,name,'tm','middle');
  s+=hsT(sEx+4,ey+4,'→ n='+nk,'tm','start');
 });
 return s;
}
function hsSuccessSvg(){
 let s='';
 s+=hsT(340,42,'玻尔理论的成功：推出公式、算出常量、预言新谱线','th');
 const cards=[
  [170,150,'推出巴耳末公式','从基本假设出发运用经典力学','与实验规律相符','',HS_GREEN],
  [510,150,'算出 R∞','从理论算出里德伯常量的值','与实验测得值符合得很好','',HS_BLUE],
  [170,330,'解释其他谱线系','向 m=1,3,4 等能级跃迁','赖曼系、帕邢系、布喇开系','都被实验观测到',HS_PUR],
  [510,330,'预言','玻尔理论能解释甚至预言','氢原子的其他谱线','',HS_ORANGE],
 ];
 cards.forEach(([x,y,a,b,c,d,col])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+hsT(x,y-38,a,'th')+hsT(x,y-8,b,'tm')+hsT(x,y+22,c,'tm')+hsT(x,y+48,d,'ts')});
 s+=hsT(340,448,'为什么发射光谱只有分立亮线？','th')+hsT(340,478,'能级分立 → 跃迁能量分立 → 光子能量分立 → 光谱线分立','tm');
 return s;
}
function hsEmissionSvg(){
 let s='';
 s+=hsT(340,42,'发光的微观机理与特征谱线的归因','th');
 /* 放电管发光 */
 s+=hsRect(80,100,220,120,'#172554',HS_BLUE,12,'气体放电管');
 s+=`<path d="M190 190 q-14 -22 0 -38 q14 16 0 38" fill="${HS_CYAN}" opacity=".7"/><path d="M190 190 q-8 -14 0 -24 q8 10 0 24" fill="#a5f3fc"/>`;
 s+=hsT(190,244,'气体导电时发光','tm')+hsT(190,266,'（氦气、氙气等，教材图4.4-7）','tiny');
 /* 机理链 */
 s+=`<rect x="330" y="100" width="270" height="120" rx="14" fill="var(--surface1)" stroke="${HS_GREEN}" stroke-width="2"/>`;
 s+=hsT(465,130,'发光机理','th')+hsT(465,162,'高速电子撞击原子','tm')+hsT(465,190,'→ 向上跃迁到激发态','tm')+hsT(465,220,'→ 自发跃迁到基态放出光子','tm');
 /* 食盐 */
 s+=`<rect x="80" y="280" width="250" height="120" rx="14" fill="var(--surface1)" stroke="${HS_YEL}" stroke-width="2.2"/>`;
 s+=hsT(205,312,'食盐灼烧发黄光','th')+hsT(205,344,'主要由食盐蒸气中','tm')+hsT(205,370,'钠原子的能级跃迁','tm')+hsT(205,392,'造成','tm');
 /* 局限 */
 s+=`<rect x="350" y="280" width="250" height="120" rx="14" fill="var(--surface1)" stroke="${HS_RED}" stroke-width="2.2"/>`;
 s+=hsT(475,312,'玻尔理论的局限','th')+hsT(475,344,'成功解释氢原子光谱','tm')+hsT(475,372,'但对氦原子等稍复杂','tm')+hsT(475,394,'原子无法解释光谱','tm');
 /* 结论条 */
 s+=`<rect x="80" y="420" width="520" height="76" rx="14" fill="var(--surface1)" stroke="${HS_PUR}" stroke-width="2"/>`;
 s+=hsT(340,448,'不同原子能级不同 → 辐射光子频率不同 → 特征谱线不同','th');
 s+=hsT(340,478,'玻尔理论保留了经典轨道观念，未完全揭示微观规律 → 后来建立量子力学','tm');
 return s;
}
function hsSummarySvg(){
 let s='';
 s+=hsT(340,42,'本节主线：光谱事实 → 巴耳末公式 → 经典困难 → 玻尔两假设 → 局限','th');
 const cards=[
  [170,155,'光谱','棱镜/光栅展开波长','线状谱 vs 连续谱','原子发光=线状谱=特征谱线',HS_CYAN],
  [510,155,'氢光谱','巴耳末公式 1/λ=R∞(1/4−1/n²)','n=3,4,5…；R∞=1.10×10⁷','赖曼/帕邢/布喇开系',HS_PUR],
  [170,335,'经典困难','应辐射坍缩、不稳定','应连续谱、实为线状谱','经典物理不能解释原子世界',HS_RED],
  [510,335,'玻尔理论','轨道量子化+定态','频率条件 hν=En−Em','解释氢谱、预言谱系；氦不行',HS_GREEN],
 ];
 cards.forEach(([x,y,a,b,c,d,col])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+hsT(x,y-38,a,'th')+hsT(x,y-8,b,'tm')+hsT(x,y+20,c,'tm')+hsT(x,y+46,d,'ts')});
 s+=hsT(340,470,'实验台可以亲手选择能级跃迁，看发射或吸收光子的波长和谱线系','tm');
 return s;
}

chapter('1 · 光谱与特征谱线');
step(12,'把食盐放在火中灼烧，会发出黄色的光。食盐为什么发黄光而不发其他颜色的光？用棱镜或光栅把物质发出的光按波长（频率）展开，就能看到它的光谱——这是探索原子结构的一条重要途径。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'intro1',hsSvg(hsIntroSvg(),'引入问题取自教材本节开头；分光装置按教材图4.1说明。',{tag:'intro'}),.07,.56);
 hsPut(S,u,'intro1c',hsCard(340,522,620,44,['光谱：按波长（频率）展开的光的分布记录','分立的亮线叫作谱线，一条条亮线组成的光谱叫 线状谱'],'食盐黄光之谜由此而来。',{stroke:HS_CYAN,bold:true}),.68,.95);
});
step(12,'有些光谱是一条条的亮线叫作谱线，这样的光谱叫作线状谱；有的光谱看起来是连在一起的光带，叫作连续谱。关键事实：气体中中性原子的发光光谱都是线状谱，说明原子只发出几种特定频率的光。不同原子的亮线位置不同，这些亮线称为原子的特征谱线。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'lines2',hsSvg(hsLineVsContSvg(),'线状谱与连续谱的区分、特征谱线与光谱分析均取自教材原文。',{tag:'spectra'}),.07,.56);
 hsPut(S,u,'lines2c',hsCard(340,522,620,44,['原子发光光谱 = 线状谱：只发出几种特定频率的光','特征谱线 → 光谱分析鉴别物质，灵敏度达 10⁻¹³ kg'],'每种元素都有自己的“指纹”。',{stroke:HS_GREEN,bold:true}),.68,.95);
});

chapter('2 · 氢光谱与经典困难');
step(12,'氢原子的光谱如图4.4-3 所示：它只能发出一系列特定波长的光。可见光区有 Hα、Hβ、Hγ、Hδ 四条谱线。1885 年，瑞士科学家巴耳末对这四条谱线作了分析，发现它们的波长 λ 满足一个简单的公式。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'hydrogen3',hsSvg(hsHydrogenSvg(),'氢光谱四条谱线取自教材图4.4-3；波长为按巴耳末公式计算的示意值。',{tag:'hydrogen'}),.07,.56);
 hsPut(S,u,'hydrogen3c',hsCard(340,522,620,44,['氢原子光谱：一系列特定波长的光','可见光区：Hα、Hβ、Hγ、Hδ 四条谱线'],'1885 年巴耳末开始分析。',{stroke:HS_PUR,bold:true}),.68,.95);
});
step(12,'巴耳末公式：1/λ = R∞(1/2² − 1/n²)，其中 n 只能取整数 3、4、5……，R∞ 叫作里德伯常量，实验测得 R∞=1.10×10⁷ m⁻¹。这个公式以简洁的形式反映了氢原子的线状光谱特征；n 取 3、4、5,… 确定的这组谱线称为巴耳末系。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'balmer4',hsSvg(hsBalmerSvg(),'巴耳末公式与里德伯常量取自教材原文；谱线波长按公式计算。',{tag:'balmer'}),.07,.56);
 hsPut(S,u,'balmer4c',hsCard(340,522,620,44,['1/λ = R∞(1/2² − 1/n²)，n = 3,4,5,…','R∞ = 1.10×10⁷ m⁻¹；这组谱线叫 巴耳末系'],'公式中的“2”稍后由玻尔理论解释。',{stroke:HS_PUR,bold:true}),.68,.95);
});
step(12,'除了巴耳末系，后来发现的氢光谱在红外和紫外光区的其他谱线也都满足与巴耳末公式类似的关系式：把分母中的 2 换成其他自然数，就得到其他谱线系——向 n=1 跃迁的是赖曼系（紫外），向 n=3 是帕邢系（红外），向 n=4 是布喇开系（红外），它们也都被实验观测到了。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'series5',hsSvg(hsSeriesSvg(),'谱线系划分取自教材原文；谱线波长数值为常见参考值。',{tag:'series'}),.07,.56);
 hsPut(S,u,'series5c',hsCard(340,522,620,44,['赖曼系→n=1（紫外）；帕邢系→n=3（红外）；布喇开系→n=4（红外）','规律与巴耳末公式类似'],'“2 换成其他自然数”即得其他谱线系。',{stroke:HS_BLUE,bold:true}),.68,.95);
});
step(12,'卢瑟福的核式结构模型很好地解释了 α 粒子散射实验，但跟经典电磁理论发生了矛盾。核外电子受原子核库仑引力作用却不被吸入核而绕核运动；按经典电磁理论，运动的电荷应辐射电磁波，电子能量不断被带走，轨道半径应减小，最后坠落到原子核上——这个系统应是不稳定的。但事实并非如此，原子是个很稳定的系统。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'collapse6',hsSvg(hsCollapseSvg(),'经典困难之一取自教材图4.4-4及正文。',{tag:'collapse'}),.07,.56);
 hsPut(S,u,'collapse6c',hsCard(340,522,620,44,['经典预言：辐射带走能量 → 半径减小 → 坠入原子核','事实：原子是个很稳定的系统 → 矛盾'],'经典电磁理论在原子尺度失效。',{stroke:HS_RED,bold:true}),.68,.95);
});
step(12,'另一方面，经典电磁理论说电子辐射电磁波的频率就是它绕核转动的频率；轨道半径不断变化，电子运动频率也不断变化，原子辐射的频率也应不断变化——大量原子的光谱应是包含一切频率的连续光谱。然而事实上原子光谱是由不连续的亮线组成的分立线状谱。这些矛盾说明：经典物理学不能解释原子世界的现象。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'cont7',hsSvg(hsContinuousSvg(),'经典困难之二取自教材原文。',{tag:'continuous'}),.07,.56);
 hsPut(S,u,'cont7c',hsCard(340,518,620,84,['经典预言：频率连续变化 → 连续光谱','实际：分立的线状谱 → 矛盾','结论：经典物理学不能解释原子世界的现象','需要把“物理量取分立值”的观念引入原子系统'],'量子化观念由此进入原子领域。',{stroke:HS_PUR,bold:true}),.68,.95);
});

chapter('3 · 玻尔的原子模型');
step(12,'丹麦物理学家玻尔意识到经典理论在解释原子结构方面的困难。在普朗克黑体辐射量子论和爱因斯坦光子概念的启发下，他于 1913 年把微观世界物理量取分立值的观念应用到原子系统，提出了自己的原子结构假说，包括两方面内容：轨道量子化与定态、频率条件。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'bohr8',hsSvg(hsBohrIntroSvg(),'玻尔假说的两方面内容取自教材原文。',{tag:'bohr'}),.07,.56);
 hsPut(S,u,'bohr8c',hsCard(340,522,620,44,['玻尔 1913 年：把“物理量取分立值”用于原子系统','假设一：轨道量子化与定态；假设二：频率条件'],'接下来分别看这两条假设。',{stroke:HS_GREEN,bold:true}),.68,.95);
});
step(12,'轨道量子化与定态：玻尔认为电子在库仑引力作用下绕核做圆周运动，服从经典力学规律，但轨道半径不是任意的——只有半径符合一定条件的轨道才可能，轨道是量子化的。电子在这些轨道上运动是稳定的，不产生电磁辐射。氢原子中电子轨道最小半径 0.053 nm，还可能在 0.212 nm、0.477 nm……的轨道上运行，轨道半径不可能取中间值。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'orbit9',hsSvg(hsOrbitSvg(),'轨道半径数值取自教材图4.4-5；轨道画法为示意。',{tag:'orbit'}),.07,.56);
 hsPut(S,u,'orbit9c',hsCard(340,522,620,44,['轨道半径只能取分立值 → 轨道量子化','电子在这些轨道上运动稳定、不辐射 → 定态'],'半径不能取中间值。',{stroke:HS_GREEN,bold:true}),.68,.95);
});
step(12,'不同轨道上电子具有不同的能量，原子的能量也只能取一系列特定的值——这些量子化的能量值叫作能级；具有确定能量的稳定状态叫作定态，能量最低的叫基态，其他叫激发态。通常用量子数标志状态：氢原子 n=1 标记基态记 E1，n=2,3,4,… 标记激发态记 E2、E3、E4…。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'states10',hsSvg(hsStatesSvg(),'能级、定态、基态、激发态的定义取自教材原文。',{tag:'states'}),.07,.55);
 hsPut(S,u,'states10c',hsCard(340,524,620,42,['能级：量子化的能量值；定态：具有确定能量的稳定状态','基态（n=1）能量最低最稳定；其余为激发态'],'术语按教材原文。',{stroke:HS_BLUE,bold:true}),.68,.95);
});
step(12,'频率条件：电子在定态轨道上运动不辐射，那光谱从哪来？玻尔假定：电子从能量较高的定态轨道（能量 En）跃迁到较低的定态轨道（能量 Em，m<n）时，会放出能量为 hν 的光子，光子能量由前后能级差决定：hν=En−Em。反过来，电子吸收光子时从低能级跃迁到高能级，吸收的光子能量同样由频率条件决定。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'freq11',hsSvg(hsFreqCondSvg(),'频率条件（辐射条件）取自教材原文 hν=En−Em。',{tag:'freq'}),.07,.55);
 hsPut(S,u,'freq11c',hsCard(340,522,620,44,['高能级 → 低能级：放出光子，hν = En − Em（m<n）','低能级 → 高能级：吸收同样能量的光子'],'跃迁一词包含“不连续”的意思。',{stroke:HS_CYAN,bold:true}),.66,.95);
});
step(12,'从玻尔基本假设出发，运用经典电磁学和经典力学可以计算氢原子中电子的可能轨道半径及相应能量。图4.4-6 是氢原子能级图：E1=−13.6、E2=−3.4、E3=−1.51、E4=−0.85、E5=−0.54 eV，E=0 是电离极限；图中标出了赖曼系、巴耳末系、帕邢系、布喇开系对应的跃迁。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'levels12',hsSvg(hsLevelDiagramSvg(),'能级图按教材图4.4-6绘制：E 值与谱线系标注均照教材。',{tag:'levels'}),.07,.55);
 hsPut(S,u,'levels12c',hsCard(340,524,620,42,['E1=−13.6 eV（基态）到 E=0（电离极限）','各系对应向 n=1、2、3、4 能级的跃迁'],'巴耳末公式中的 n 和 2 正是跃迁前后的量子数。',{stroke:HS_GREEN,bold:true}),.66,.95);
});
step(12,'玻尔理论的成功：从基本假设出发能推出巴耳末公式，并从理论上算出里德伯常量 R∞ 的值，与实验值符合得很好；它还能解释甚至预言氢原子其他谱线系——向 m=1,3,4 等能级跃迁的赖曼系、帕邢系、布喇开系，都被实验观测到了。能级分立 → 跃迁能量分立 → 光子能量分立 → 发射光谱只有分立亮线。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'success13',hsSvg(hsSuccessSvg(),'成功之处取自教材原文；能级数值取自图4.4-6。',{tag:'success'}),.07,.55);
 hsPut(S,u,'success13c',hsCard(340,524,620,42,['推出巴耳末公式、算出 R∞ 与实验符合','预言并解释赖曼、帕邢、布喇开系'],'玻尔理论第一次把量子观念引入原子领域。',{stroke:HS_GREEN,bold:true}),.66,.95);
});
step(12,'激发态原子不稳定，会自发向低能级跃迁放出光子回到基态。气体放电管中，原子受高速电子撞击可能向上跃迁到激发态，之后自发跃迁发光——这就是气体导电发光的机理。不同原子能级不同，辐射光子频率不同，特征谱线就不同：霓虹灯、氖管靠气体原子跃迁发光，食盐灼烧的黄光主要由钠原子跃迁造成。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'emit14',hsSvg(hsEmissionSvg(),'发光机理、钠原子归因与局限性均取自教材原文。',{tag:'emission'}),.07,.55);
 hsPut(S,u,'emit14c',hsCard(340,524,620,42,['能级分立 → 光谱线分立；不同原子 → 不同特征谱线','食盐黄光 = 钠原子能级跃迁'],'特征谱线因此成为鉴别元素的工具。',{stroke:HS_YEL,bold:true}),.66,.95);
});
step(12,'但玻尔理论也有局限：它保留了经典粒子观念，把电子运动看作轨道运动；实际上按量子力学，电子坐标没有确定值，只能说它在某处出现的概率——画出来像云雾，称为电子云。玻尔理论对氦原子等稍复杂原子的光谱就无法解释。回顾本节：光谱事实逼出了玻尔理论，而理论的边界又指向了量子力学。',(S,u)=>{
 hsWipe(S,u);
 hsPut(S,u,'summary15',hsSvg(hsSummarySvg(),'总结按本节逻辑主线整理。',{tag:'summary'}),.07,.55);
 hsPut(S,u,'summary15c',hsCard(340,524,620,42,['能级分立 → 光谱线分立；不同原子 → 不同特征谱线','玻尔理论解释氢原子光谱，氦原子等不行 → 量子力学'],'定态与跃迁是微观世界物理规律的核心概念。',{stroke:HS_PUR,bold:true}),.66,.95);
});

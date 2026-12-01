/* 原子的核式结构模型 · 分步导览。数值与事实均按人教版选择性必修第三册第四章第3节教材原文。 */
const NM_RED='#dc2626',NM_ORANGE='#f97316',NM_GREEN='#059669',NM_BLUE='#2563eb',NM_CYAN='#0891b2',NM_PUR='#7c3aed',NM_GRAY='#64748b',NM_DARK='#1f2937',NM_YEL='#eab308',NM_GLOW='#fde047';
registerType('nmSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('nmCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function nmT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function nmLine(x1,y1,x2,y2,color=NM_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function nmHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function nmArrow(x1,y1,x2,y2,color=NM_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+nmHead(x2,y2,Math.atan2(dy,dx),color,7)}
function nmCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" ${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function nmRect(x,y,w,h,fill,stroke='',rx=10,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity=".92"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function nmWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function nmPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function nmSvg(html,tip='',extra={}){return{type:'nmSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function nmCard(x,y,w,h,rows,tip='',extra={}){return{type:'nmCard',x,y,w,h,rows,tip,...extra}}
/* 阴极射线管示意（教材图4.3-1简化）：水平玻璃管，阴极K在左，缝隙A/B，平行板D1/D2，右端荧光屏 */
function nmTube(x0,y0,w,opts={}){
 let s='';
 const H=opts.H||120,cy=y0+H/2;
 s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${H}" rx="${H/2}" fill="#e0f2fe" stroke="${NM_CYAN}" stroke-width="2.4" data-tip="${esc('玻璃放电管：管内气体足够稀薄时，阴极发出阴极射线。')}"/>`;
 /* 阴极 */
 s+=nmRect(x0+14,cy-30,12,60,'#cbd5e1',NM_GRAY,4,'阴极 K：管中残存气体分子被电离，正离子撞击阴极使其释放更多粒子流。');
 /* 阳极（右端管壁） */
 s+=nmRect(x0+w-18,cy-34,8,68,'#cbd5e1',NM_GRAY,3,'管壁/阳极区域。');
 /* 缝隙 A B */
 s+=nmRect(x0+44,cy-40,7,14,NM_ORANGE,NM_DARK,2,'缝隙 A：筛出一束细射线。')+nmRect(x0+70,cy-40,7,14,NM_ORANGE,NM_DARK,2,'缝隙 B。');
 /* 平行板 D1 D2 */
 s+=nmLine(x0+150,cy-52,x0+270,cy-52,NM_PUR,4,false,1,'金属板 D1')+nmLine(x0+150,cy+52,x0+270,cy+52,NM_PUR,4,false,1,'金属板 D2');
 if(!opts.hideD)s+=`<text class="tiny" x="${x0+210}" y="${cy-62}" text-anchor="middle" fill="var(--text)" opacity=".75">D1</text><text class="tiny" x="${x0+210}" y="${cy+70}" text-anchor="middle" fill="var(--text)" opacity=".75">D2</text>`;
 /* 电场方向示意 */
 const ex=x0+210;
 s+=nmArrow(ex-30,cy-30,ex+30,cy-30,NM_RED,2.5,'电场方向示意（教材图中标注电压）。')+nmT(ex,cy-40,'电场','tiny');
 /* 射线束 */
 for(const dy of [-14,0,14])s+=nmArrow(x0+80,cy+dy,x0+w-60,cy+dy,NM_ORANGE,2.2,'阴极射线：一束细细的粒子流。');
 /* 荧光屏 P1 P2 P3 */
 if(opts.screen!==false){
  s+=nmLine(x0+w-56,cy-34,x0+w-56,cy+34,NM_GREEN,3.5,false,1,'带标尺的荧光屏：射线打在上面发出荧光，位置 P1、P2、P3 可研究径迹。');
  s+=nmCircle(x0+w-58,cy-14,3.4,NM_RED,'','P1')+nmCircle(x0+w-58,cy,3.4,NM_RED,'','P2')+nmCircle(x0+w-58,cy+14,3.4,NM_RED,'','P3');
  s+=nmT(x0+w-30,cy-24,'P1','tiny')+nmT(x0+w-30,cy+2,'P2','tiny')+nmT(x0+w-30,cy+26,'P3','tiny');
 }
 return s;
}
function nmIntroSvg(){
 let s='';
 s+=nmT(340,42,'科学家研究稀薄气体放电时，发现一个奇怪现象','th');
 /* 放电管 */
 s+=nmTube(70,84,300,{H:150});
 s+=nmT(220,268,'玻璃管内的气体足够稀薄时，阴极就发出一种射线','tm');
 s+=nmT(220,294,'它能使对着阴极的玻璃管壁发出荧光','tm');
 s+=nmT(220,322,'这种射线称为 阴极射线','th');
 /* 荧光 */
 s+=`<circle cx="330" cy="150" r="16" fill="${NM_GLOW}" opacity=".85"/><circle cx="330" cy="150" r="26" fill="none" stroke="#eab308" stroke-width="2" opacity=".6"/>`;
 /* 问题卡 */
 s+=`<rect x="430" y="120" width="210" height="170" rx="16" fill="var(--surface1)" stroke="${NM_RED}" stroke-width="2.4"/>`;
 s+=nmT(535,158,'问题？','th');
 s+=nmT(535,196,'阴极射线的本质','tm');
 s+=nmT(535,224,'到底是什么？','tm');
 s+=nmT(535,262,'两种对立观点争执不下','ts');
 s+=nmT(340,392,'观点一：它是一种 电磁辐射','th','middle','一派认为阴极射线是电磁波。');
 s+=nmT(340,424,'观点二：它是带电微粒','th','middle','另一派认为阴极射线是一束带电粒子流。');
 s+=nmT(340,458,'怎么用实验判断哪一种观点正确？','th');
 s+=nmT(340,484,'—— J. J. 汤姆孙 1890 年起的一系列实验','tm');
 return s;
}
function nmDebateSvg(){
 let s='';
 s+=nmT(340,42,'争论双方都做了许多实验，谁也说服不了谁','th');
 /* 左：电磁辐射观点 */
 s+=`<rect x="60" y="92" width="270" height="180" rx="16" fill="var(--surface1)" stroke="${NM_BLUE}" stroke-width="2.2"/>`;
 s+=nmT(195,124,'观点一','th')+nmT(195,154,'阴极射线','tm')+nmT(195,182,'是一种电磁辐射','tm');
 s+=`<path d="M80 236 q30 -18 60 0 t60 0 t60 0" fill="none" stroke="${NM_BLUE}" stroke-width="2.4"/>`;
 /* 右：带电粒子观点 */
 s+=`<rect x="350" y="92" width="270" height="180" rx="16" fill="var(--surface1)" stroke="${NM_ORANGE}" stroke-width="2.2"/>`;
 s+=nmT(485,124,'观点二','th')+nmT(485,154,'阴极射线','tm')+nmT(485,182,'是带电微粒（粒子流）','tm');
 for(let i=0;i<5;i++)s+=nmCircle(380+i*52,240,5,i%2?NM_RED:NM_BLUE,'var(--surface)','阴极射子是一束粒子流。');
 s+=nmT(340,316,'为了找到有利于自己的证据，双方都做了许多实验','tm');
 /* 放电管细节放大 */
 s+=nmTube(90,336,500,{H:104,hideD:true});
 s+=nmT(340,462,'阴极射线经缝隙 A、B 形成一束细射线；穿过平行板 D1、D2 之间；打在带标尺的荧光屏上','tm');
 s+=nmT(340,488,'根据射线产生的荧光位置（P1、P2、P3……）可以研究射线的径迹','tm');
 return s;
}
function nmThomsonSvg(){
 let s='';
 s+=nmT(340,42,'1897 年，J. J. 汤姆孙给出了判决','th');
 /* 放电管偏转示意 */
 s+=nmTube(70,90,340,{H:140,screen:false});
 s+=nmArrow(300,150,430,150,NM_ORANGE,2.6,'无偏转时打在 P2 附近。')+nmArrow(300,170,436,196,NM_ORANGE,2.6,'有偏转时打在别的位置。');
 s+=nmT(150,270,'阴极射线在电场中偏转','tm');
 /* 结论卡 */
 const rows=[
  [150,352,'阴极射线本质','带负电的粒子流','汤姆孙根据它在电场和磁场中的偏转断定，并求出比荷','',NM_ORANGE],
  [530,352,'比荷相同','不同阴极材料','所得比荷数值都相同 → 共有成分','',NM_BLUE],
 ];
 rows.forEach(([x,y,a,b,c,d,col])=>{s+=`<rect x="${x-140}" y="${y-58}" width="280" height="116" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+nmT(x,y-28,a,'th')+nmT(x,y+2,b,'tm')+nmT(x,y+30,c,'ts')});
 s+=nmT(340,452,'阴极射线粒子的比荷 ≈ 氢离子（质子）比荷的近两千倍','th');
 s+=nmT(340,476,'→ 电荷量与氢离子大致相同，质量却小得多——这就是 电子','tm');
 return s;
}
function nmMillikanSvg(){
 let s='';
 s+=nmT(340,42,'电子电荷的精确测定：密立根的油滴实验','th');
 /* 油滴装置示意 */
 s+=`<rect x="90" y="96" width="240" height="180" rx="14" fill="#fef3c7" stroke="${NM_ORANGE}" stroke-width="2" data-tip="${esc('密立根用带电油滴在电场中悬浮来测量电荷：1909～1913年。')}"/>`;
 s+=nmCircle(210,190,20,'#fde68a',NM_ORANGE,'带负电的油滴');
 s+=nmLine(120,140,300,140,NM_PUR,4,false,1,'电极板')+nmLine(120,236,300,236,NM_PUR,4,false,1,'电极板');
 s+=nmArrow(140,150,140,226,NM_RED,2.5,'电场方向')+nmT(160,188,'E','th','start');
 s+=nmT(210,120,'电场力与重力平衡','tm');
 s+=nmT(210,262,'油滴悬浮不动时：qE = mg','tm');
 /* 数据卡 */
 s+=`<rect x="380" y="96" width="230" height="180" rx="14" fill="var(--surface1)" stroke="${NM_GREEN}" stroke-width="2"/>`;
 s+=nmT(495,128,'实验测得','th')+nmT(495,160,'电子电荷','tm');
 s+=nmT(495,196,'e = 1.602 176 634×10⁻¹⁹ C','th');
 s+=nmT(495,232,'电荷量子化','tm')+nmT(495,256,'任何带电体的电荷只能是 e 的整数倍','ts');
 /* 质量与原子电中性 */
 s+=`<rect x="70" y="320" width="300" height="170" rx="15" fill="var(--surface1)" stroke="${NM_BLUE}" stroke-width="2.2"/>`;
 s+=nmT(220,350,'由比荷和 e 算出','th')+nmT(220,382,'电子质量','tm');
 s+=nmT(220,414,'me = 9.109 383 56×10⁻³¹ kg','th');
 s+=nmT(220,448,'mp / me = 1836','tm')+nmT(220,472,'质子质量约是电子的 1836 倍','ts');
 s+=`<rect x="390" y="320" width="230" height="170" rx="15" fill="var(--surface1)" stroke="${NM_RED}" stroke-width="2.2"/>`;
 s+=nmT(505,350,'原子应是电中性的','th')+nmT(505,382,'电子带负电、质量很小','tm')+nmT(505,412,'→ 原子里一定还有','tm')+nmT(505,436,'带正电的部分','tm')+nmT(505,462,'它应具有大部分的原子质量','ts');
 return s;
}
function nmPlumSvg(){
 let s='';
 s+=nmT(340,42,'1898 年，汤姆孙本人提出一种原子模型','th');
 /* 西瓜/枣糕模型 */
 s+=nmCircle(220,230,110,'#fef3c7',NM_ORANGE,'原子：一个球体');
 /* 均匀正电荷：点阵 */
 for(let i=0;i<26;i++){const a=i*2.3999,r=18+((i*37)%82);const x=220+r*Math.cos(a),y=230+r*Math.sin(a)*.92;if(Math.hypot(x-220,(y-230)/.92)<104)s+=nmCircle(x,y,3.2,'#f59e0b','',i%5?'正电荷弥漫分布':'正电荷均匀分布在整个球体内')}
 /* 电子镶嵌 */
 for(const [x,y] of [[160,180],[270,160],[300,250],[190,290],[240,220],[140,240]])s+=nmCircle(x,y,7,NM_BLUE,'var(--surface)','电子镶嵌在正电荷中');
 s+=nmT(220,378,'正电荷均匀弥漫分布','tm')+nmT(220,404,'电子镶嵌其中','tm');
 s+=nmT(220,446,'有人称它为“西瓜模型”或“枣糕模型”','th');
 /* 能解释什么 */
 s+=`<rect x="400" y="140" width="230" height="120" rx="14" fill="var(--surface1)" stroke="${NM_GREEN}" stroke-width="2"/>`;
 s+=nmT(515,170,'这个模型','th')+nmT(515,198,'能够解释','tm')+nmT(515,226,'一些实验现象','tm');
 s+=`<rect x="400" y="290" width="230" height="130" rx="14" fill="var(--surface1)" stroke="${NM_BLUE}" stroke-width="2"/>`;
 s+=nmT(515,322,'但还不是最终答案','th')+nmT(515,352,'勒纳德 1903 年实验','tm')+nmT(515,378,'电子束很容易穿透金属膜','tm')+nmT(515,402,'→ 原子不是实心球体','tm');
 return s;
}
function nmLenardSvg(){
 let s='';
 s+=nmT(340,42,'第一次怀疑：勒纳德的电子束穿膜实验（1903）','th');
 /* 电子束穿金属膜 */
 s+=nmRect(80,140,60,80,'#cbd5e1',NM_GRAY,6,'电子源')+nmT(110,246,'电子源','tm');
 s+=nmArrow(146,180,240,180,NM_BLUE,3,'电子束');
 s+=`<rect x="250" y="120" width="20" height="120" fill="${NM_GRAY}" opacity=".55" stroke="${NM_DARK}" stroke-width="1.6" data-tip="${esc('金属膜：很薄的一层金属。')}"/>`;
 s+=nmT(260,262,'金属膜','tm');
 s+=nmArrow(276,160,420,160,NM_BLUE,3,'')+nmArrow(276,200,420,200,NM_BLUE,3,'')+nmArrow(276,180,420,180,NM_BLUE,3,'较高速的电子很容易穿透原子');
 /* 对比：实心球会挡住 */
 s+=`<rect x="450" y="300" width="200" height="110" rx="14" fill="var(--surface1)" stroke="${NM_RED}" stroke-width="2"/>`;
 s+=nmCircle(550,340,34,'#cbd5e1',NM_GRAY,'实心球模型预期');
 s+=nmArrow(462,352,512,344,NM_BLUE,2.6,'电子束')+nmArrow(512,344,588,356,NM_BLUE,1.6,true,'被挡住？');
 s+=nmT(550,392,'实心球应挡住电子束','tm');
 s+=`<rect x="70" y="440" width="540" height="64" rx="14" fill="var(--surface1)" stroke="${NM_ORANGE}" stroke-width="2.2"/>`;
 s+=nmT(340,462,'实验结果：较高速度的电子很容易穿透原子','th');
 s+=nmT(340,488,'这说明原子不是一个实心球体——模型可能不正确','tm');
 return s;
}
function nmAlphaSvg(){
 let s='';
 s+=nmT(340,42,'换一种更重的“子弹”：α 粒子散射实验','th');
 /* α粒子介绍 */
 s+=`<rect x="70" y="80" width="250" height="120" rx="14" fill="var(--surface1)" stroke="${NM_RED}" stroke-width="2.2"/>`;
 s+=nmT(195,110,'α 粒子','th')+nmT(195,140,'放射性物质（如铀、镭）发射的','tm')+nmT(195,164,'快速运动的粒子','tm');
 s+=nmT(195,192,'质量 = 氢原子质量的 4 倍','ts')+nmT(195,212,'= 电子质量的 7300 倍','ts');
 /* 装置小图 */
 s+=nmRect(350,110,40,50,'#fde68a',NM_ORANGE,6,'α源R')+nmT(370,178,'R','tm');
 s+=nmLine(398,135,470,135,NM_RED,3,false,1,'α束')+nmT(434,120,'α 粒子','ts');
 s+=nmLine(478,105,478,165,NM_YEL,5,false,1,'金箔F')+nmT(478,184,'金箔','tm');
 s+=nmArrow(488,135,540,120,NM_RED,2.4,'')+nmArrow(488,135,540,150,NM_RED,2.4,'');
 s+=`<circle cx="560" cy="135" r="22" fill="none" stroke="${NM_GREEN}" stroke-width="3"/>`+nmT(560,172,'荧光屏S','tm');
 s+=nmT(495,224,'显微镜 M 带荧光屏，','tm','middle')+nmT(495,248,'可水平转动观察各方向','tm','middle');
 s+=`<rect x="70" y="300" width="540" height="80" rx="14" fill="var(--surface1)" stroke="${NM_BLUE}" stroke-width="2"/>`;
 s+=nmT(340,330,'1909 年，卢瑟福指导盖革和马斯顿完成实验','th');
 s+=nmT(340,358,'统计散射到各个方向的 α 粒子所占比例','tm')+nmT(340,382,'可以推知原子中电荷的分布情况','tm');
 s+=nmT(340,446,'α 粒子打到金箔时，金原子中的带电粒子对它有库仑力作用','tm');
 s+=nmT(340,470,'一些 α 粒子的运动方向改变——这就是 α 粒子的散射','th');
 s+=nmT(340,494,'实验还用了铂箔等其他重金属箔','ts');
 return s;
}
function nmResultSvg(){
 let s='';
 s+=nmT(340,42,'实验结果出乎意料','th');
 /* 三种结局示意 */
 /* 直穿 */
 s+=nmArrow(70,110,210,110,NM_RED,3)+nmArrow(230,110,330,110,NM_RED,3);
 s+=nmT(200,84,'直穿','th')+nmT(200,136,'绝大多数','tm');
 /* 大角度 */
 s+=nmArrow(350,200,460,150,NM_RED,3)+nmArrow(460,150,540,120,NM_RED,2);
 s+=nmT(490,124,'大角度偏转','th')+nmT(490,178,'约 1/8000','tm');
 /* 反弹 */
 s+=nmArrow(560,260,636,260,NM_RED,3)+nmArrow(636,260,668,260,NM_RED,2.4)+nmArrow(630,260,600,210,NM_RED,2.4);
 s+=nmT(610,234,'几乎反弹回来','th')+nmT(610,288,'极少数','tm');
 s+=nmLine(300,76,300,340,NM_YEL,5,false,1,'金箔');
 s+=nmT(300,362,'金箔','tm');
 /* 底部：为什么偏转来自正电大质量部分（合并原 nmWhyNotElectronSvg 内容） */
 s+=`<rect x="60" y="396" width="560" height="92" rx="14" fill="var(--surface1)" stroke="${NM_ORANGE}" stroke-width="2.2"/>`;
 s+=nmT(340,420,'电子对 α 粒子的影响就像 灰尘对枪弹——完全可以忽略','tm');
 s+=nmT(340,446,'α 粒子质量 = 4 个氢原子 ≈ 7300 个电子','tm');
 s+=nmT(340,470,'→ 大角度偏转来自具有原子大部分质量的 带正电部分','th');
 return s;
}
function nmPlumFailSvg(){
 let s='';
 s+=nmT(340,42,'按枣糕模型预言，结果应该怎样？','th');
 /* 枣糕模型 + α 穿过 */
 s+=nmCircle(190,230,95,'#fef3c7',NM_ORANGE,'枣糕模型：正电荷均匀弥漫');
 for(let i=0;i<18;i++){const a=i*2.3999,r=14+((i*41)%70);const x=190+r*Math.cos(a),y=230+r*Math.sin(a)*.9;if(Math.hypot(x-190,(y-230)/.9)<92)s+=nmCircle(x,y,2.8,'#f59e0b','')}
 s+=nmArrow(70,230,280,230,NM_RED,3,'α 粒子')+nmArrow(280,230,400,230,NM_RED,2.4);
 s+=nmT(235,206,'穿过原子','tm');
 /* 斥力平衡图示 */
 s+=nmArrow(430,150,500,150,NM_RED,3,'前方斥力')+nmArrow(500,310,430,310,NM_RED,3,'后方斥力')+nmArrow(500,230,620,230,NM_GRAY,2.4,'合力≈0');
 s+=nmT(560,180,'各方向正电荷的斥力','tm')+nmT(560,206,'基本上会相互平衡','tm');
 s+=nmT(560,246,'→ α 粒子运动方向几乎不变','tm');
 /* 矛盾 */
 s+=`<rect x="70" y="380" width="540" height="96" rx="14" fill="var(--surface1)" stroke="${NM_RED}" stroke-width="2.4"/>`;
 s+=nmT(340,410,'实验却出现了约 1/8000 的大角度偏转和极少数反弹','th');
 s+=nmT(340,440,'均匀分布的正电荷无法提供足够集中的斥力','tm')+nmT(340,466,'→ 汤姆孙的模型无法解释大角度散射的实验结果','th');
 return s;
}
function nmRutherfordSvg(){
 let s='';
 s+=nmT(340,42,'1911 年，卢瑟福提出核式结构模型','th');
 /* 原子结构图 */
 s+=nmCircle(200,260,120,'#eff6ff',NM_BLUE,'原子：内部十分空旷');
 /* 原子核 */
 s+=nmCircle(200,260,14,NM_RED,'var(--surface)','原子核：体积很小');
 s+=nmT(200,260,'+Ze','th');
 /* 电子轨道 */
 for(const r of [42,66,90])s+=`<ellipse cx="200" cy="260" rx="${r*1.5}" ry="${r}" fill="none" stroke="${NM_CYAN}" stroke-width="1.6" opacity=".7" stroke-dasharray="5 4" data-tip="${esc('电子在核外运动：教材图示意，轨道只是示意。')}"/>`;
 for(const [ex,ey] of [[200+63,260-42*.9],[200-63,260+38],[200+20,260+85]])s+=nmCircle(ex,ey,6,NM_BLUE,'var(--surface)','核外电子');
 s+=nmT(200,410,'带正电部分体积很小','tm')+nmT(200,436,'但几乎占有全部质量','tm');
 s+=nmT(200,466,'电子在正电体的外面运动','tm');
 /* 散射解释 */
 s+=`<rect x="390" y="120" width="240" height="200" rx="14" fill="var(--surface1)" stroke="${NM_GREEN}" stroke-width="2"/>`;
 s+=nmT(510,150,'为什么只少数偏转？','th');
 s+=nmT(510,184,'α 粒子大部分离核很远','tm')+nmT(510,212,'受到的库仑斥力很小','tm')+nmT(510,240,'→ 运动方向几乎不改变','tm')+nmT(510,276,'极少数穿过时离核很近','tm')+nmT(510,304,'受很强斥力 → 大角度散射','tm');
 s+=`<rect x="390" y="350" width="240" height="110" rx="14" fill="var(--surface1)" stroke="${NM_ORANGE}" stroke-width="2"/>`;
 s+=nmT(510,380,'卢瑟福还做了计算','th')+nmT(510,412,'用经典力学算出向各方向','tm')+nmT(510,438,'散射 α 粒子的比例','tm')+nmT(510,466,'与实验数据符合得很好','tm');
 return s;
}
function nmChargeSvg(){
 let s='';
 s+=nmT(340,42,'原子核的电荷与尺度','th');
 /* 原子 = 核 + Z个电子 */
 s+=nmCircle(160,190,70,'#eff6ff',NM_BLUE,'原子（电中性）');
 s+=nmCircle(160,190,12,NM_RED,'var(--surface)','原子核 +Ze')+nmT(160,190,'+Ze','th');
 for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=nmCircle(160+52*Math.cos(a),190+52*Math.sin(a)*.8,5,NM_BLUE,'var(--surface)','核外电子');}
 s+=nmT(160,300,'原子核电荷 = +Ze','tm')+nmT(160,326,'核外电子数 = Z 个','tm');
 /* Z 含义 */
 s+=`<rect x="300" y="100" width="310" height="120" rx="14" fill="var(--surface1)" stroke="${NM_PUR}" stroke-width="2"/>`;
 s+=nmT(455,132,'Z 是原子序数','th')+nmT(455,162,'= 核电荷与一个电子电荷大小的比值','tm')+nmT(455,190,'= 核中的质子数','tm')+nmT(455,218,'各种元素的核电荷数非常接近它们的原子序数','ts');
 s+=nmT(455,252,'元素周期表中的元素','tm')+nmT(455,278,'是按原子中的电子数来排列的','tm');
 /* 尺度对比 */
 s+=`<rect x="80" y="380" width="520" height="120" rx="14" fill="var(--surface1)" stroke="${NM_GREEN}" stroke-width="2.2"/>`;
 s+=nmT(340,410,'尺度悬殊','th')+nmT(340,442,'原子核半径数量级 10⁻¹⁵ m；整个原子半径数量级 10⁻¹⁰ m','tm')+nmT(340,474,'两者相差十万倍——可见原子内部是十分“空旷”的','th');
 return s;
}
function nmScaleSvg(){
 let s='';
 s+=nmT(340,42,'核的大小与测量：α 粒子散射可用来估算核半径','th');
 /* 原子 vs 核 尺寸示意 */
 s+=`<rect x="70" y="90" width="540" height="180" rx="16" fill="var(--surface1)" stroke="${NM_BLUE}" stroke-width="2.2"/>`;
 s+=nmCircle(200,180,80,'#eff6ff',NM_BLUE,'整个原子：半径 ~10⁻¹⁰ m');
 s+=nmCircle(200,180,2.5,NM_RED,'','原子核：半径 ~10⁻¹⁵ m——几乎所有质量集中于此');
 s+=nmT(200,288,'原子内部十分“空旷”','tm');
 s+=nmT(470,132,'尺度对比','th','start');
 s+=nmT(470,164,'核半径 ~10⁻¹⁵ m','tm','start')+nmT(470,194,'原子半径 ~10⁻¹⁰ m','tm','start');
 s+=nmT(470,232,'相差约十万倍','th','start');
 /* 篮球场类比 */
 s+=`<rect x="70" y="300" width="540" height="110" rx="14" fill="var(--surface1)" stroke="${NM_GREEN}" stroke-width="2"/>`;
 s+=nmT(340,330,'练习第5题：按这个比例','th');
 s+=nmT(340,358,'原子核有绿豆那么大，整个原子就有一个篮球场那么大','tm');
 s+=nmT(340,392,'核半径一般通过其他粒子与核的相互作用确定','ts');
 return s;
}
function nmSummarySvg(){
 let s='';
 s+=nmT(340,42,'本节主线：电子的发现 → 原子内部结构 → α 散射裁决模型','th');
 const cards=[
  [170,160,'电子的发现','阴极射线 = 带负电粒子流','1897 汤姆孙；密立根测得 e、me','',NM_ORANGE],
  [510,160,'原子应电中性','带正电部分占大部分质量','汤姆孙 1898 枣糕模型（被否定）','',NM_BLUE],
  [170,340,'α 散射实验','1909 卢瑟福、盖革、马斯顿','绝大多数直穿；1/8000 大角度偏转','',NM_GREEN],
  [510,340,'核式结构模型','1911 卢瑟福提出','小而重的原子核 + 核外 Z 个电子','',NM_RED],
 ];
 cards.forEach(([x,y,a,b,c,d,col])=>{s+=`<rect x="${x-140}" y="${y-72}" width="280" height="144" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+nmT(x,y-40,a,'th')+nmT(x,y-12,b,'tm')+nmT(x,y+16,c,'tm')+nmT(x,y+46,d,'ts')});
 s+=`<rect x="100" y="446" width="480" height="50" rx="14" fill="var(--surface1)" stroke="${NM_PUR}" stroke-width="2"/>`;
 s+=nmT(340,464,'核半径 ~10⁻¹⁵ m，原子 ~10⁻¹⁰ m：核小但几乎集中了全部质量','th');
 s+=nmT(340,488,'去实验台亲手发射 α 粒子，对比两种模型的散射结果','tm');
 return s;
}

chapter('1 · 电子的发现');
step(12,'科学家研究稀薄气体放电时发现：玻璃管内的气体足够稀薄时，阴极就发出一种射线——它能使对着阴极的玻璃管壁发出荧光。这种射线称为阴极射线，它的本质是什么？当时有两种观点争执不下。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'intro1',nmSvg(nmIntroSvg(),'稀薄气体放电现象取自教材本节开头。',{tag:'intro'}),.07,.56);
 nmPut(S,u,'intro1c',nmCard(340,522,620,44,['阴极射线：能使玻璃管壁发出荧光的射线','核心问题：它是一种电磁辐射，还是一束带电微粒？'],'两种观点谁也说服不了谁。',{stroke:NM_RED,bold:true}),.68,.95);
});
step(12,'为了找到证据，双方都做了许多实验。英国物理学家 J. J. 汤姆孙从 1890 年起进行了一系列实验：阴极 K 发出的带电粒子经缝隙 A、B 形成一束细射线，穿过平行金属板 D1、D2 之间的空间，到达带标尺的荧光屏上；根据射线产生的荧光位置（P1、P2、P3……）可以研究射线的径迹。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'debate2',nmSvg(nmDebateSvg(),'放电管构造按教材图4.3-1：阴极K、缝隙A/B、平行板D1/D2、荧光屏标尺。',{tag:'tube'}),.07,.57);
 nmPut(S,u,'debate2c',nmCard(340,522,620,44,['管中残存气体分子被电离','正离子撞击阴极 → 阴极释放更多粒子流，形成阴极射线'],'阴极射线的产生机理。',{stroke:NM_CYAN,bold:true}),.68,.95);
});
step(12,'1897 年，汤姆孙根据阴极射线在电场和磁场中的偏转情况断定：它的本质是带负电的粒子流，并求出了这种粒子的比荷。他发现，用不同材料的阴极做实验，所得比荷的数值都是相同的——说明不同物质都能发射这种带电粒子，它是构成各种物质的共有成分。阴极射线粒子的比荷约是氢离子比荷的近两千倍：电荷量与氢离子大致相同，质量却小得多。后来组成阴极射线的粒子被称为电子。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'thomson3',nmSvg(nmThomsonSvg(),'1897年结论取自教材原文。',{tag:'thomson'}),.07,.55);
 nmPut(S,u,'thomson3c',nmCard(340,522,620,44,['1897 年：阴极射线 = 带负电的粒子流','比荷与阴极材料无关 → 电子是各种物质的共有成分'],'“电子”由此命名。',{stroke:NM_ORANGE,bold:true}),.66,.95);
});
step(12,'电子电荷的精确测定由密立根在 1909～1913 年间通过著名的油滴实验做出：电子电荷 e=1.602 176 634×10⁻¹⁹ C，并且电荷是量子化的——任何带电体的电荷只能是 e 的整数倍。由比荷和 e 的数值可算出电子质量 me=9.109 383 56×10⁻³¹ kg，质子与电子质量之比 mp/me=1836。原子应电中性：电子带负电、质量很小，原子中一定还有带正电、具有大部分原子质量的部分。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'millikan4',nmSvg(nmMillikanSvg(),'数值取自教材：e=1.602 176 634×10⁻¹⁹ C；me=9.109 383 56×10⁻³¹ kg；mp/me=1836。',{tag:'millikan'}),.07,.57);
 nmPut(S,u,'millikan4c',nmCard(340,522,620,44,['油滴实验：测得 e，并发现电荷量子化','原子中还有带正电的部分，它具有大部分的原子质量'],'问题：正负电荷如何分布？',{stroke:NM_BLUE,bold:true}),.68,.95);
});
step(12,'对于原子中正负电荷如何分布，科学家提出了许多模型。1898 年汤姆孙本人提出：原子是一个球体，正电荷弥漫性地均匀分布在整个球体内，电子镶嵌其中——有人形象地称它为“西瓜模型”或“枣糕模型”。这个模型能解释一些实验现象，但还不是最终答案。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'plum5',nmSvg(nmPlumSvg(),'汤姆孙模型取自教材图4.3-2及正文描述。',{tag:'plum'}),.07,.56);
 nmPut(S,u,'plum5c',nmCard(340,522,620,44,['枣糕模型：正电荷均匀弥漫 + 电子镶嵌其中','能解释一些实验现象，但可能不正确'],'接下来看两次实验的检验。',{stroke:NM_ORANGE,bold:true}),.68,.95);
});

chapter('2 · α 粒子散射实验');
step(12,'1903 年，德国物理学家勒纳德做了一个实验：让电子束射到金属膜上，发现较高速度的电子很容易穿透原子。这说明原子不是一个实心球体，枣糕模型可能不正确。之后不久，α 粒子散射实验则完全否定了这个模型。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'lenard6',nmSvg(nmLenardSvg(),'勒纳德实验取自教材原文（1903年）。',{tag:'lenard'}),.07,.56);
 nmPut(S,u,'lenard6c',nmCard(340,522,620,44,['高速电子容易穿透金属膜 → 原子内部相当“空”','枣糕模型可能不正确'],'更强的检验来自更重的 α 粒子。',{stroke:NM_BLUE,bold:true}),.68,.95);
});
step(12,'α 粒子是从放射性物质（如铀和镭）中发射出来的快速运动的粒子，质量为氢原子质量的 4 倍、电子质量的 7300 倍。1909 年，卢瑟福指导盖革和马斯顿进行 α 粒子散射实验：α 粒子源 R 发射的粒子经细通道形成一束射线打在金箔 F 上，带荧光屏的显微镜 M 可在水平面内转到不同方向观察散射粒子；这段路程处于真空中。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'alpha7',nmSvg(nmAlphaSvg(),'装置按教材图4.3-3；α粒子质量为氢原子质量的4倍、电子质量的7300倍。',{tag:'apparatus'}),.07,.57);
 nmPut(S,u,'alpha7c',nmCard(340,522,620,44,['装置：α源R + 金箔F + 可转动显微镜M（带荧光屏S）','路程处于真空；除金箔外还用过铂箔等重金属箔'],'1909年，卢瑟福指导盖革和马斯顿。',{stroke:NM_RED,bold:true}),.68,.95);
});
step(12,'实验结果出乎意料：绝大多数 α 粒子穿过金箔后基本沿原方向前进；但有少数（约占 1/8000）发生大角度偏转；极少数偏转角甚至大于 90°，几乎被“撞了回来”。而电子对 α 粒子的影响就像灰尘对枪弹，完全可以忽略——大角度偏转只能来自带正电且占大部分质量的部分。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'result8',nmSvg(nmResultSvg(),'统计结果取自教材原文：绝大多数直穿、约1/8000大角度偏转、极少数大于90°；电子影响可忽略的解释取自教材原文。',{tag:'result'}),.07,.72);
 nmPut(S,u,'result8c',nmCard(340,522,620,44,['绝大多数直穿；约 1/8000 大角度偏转；极少数 >90° 反弹','电子太轻（1/7300）→ 偏转来自带正电的大质量部分'],'实验事实与排除法。',{stroke:NM_ORANGE,bold:true}),.76,.97);
});
step(12,'可是按枣糕模型，正电荷均匀分布在整个原子球体内，α 粒子穿过时受到的各方向正电荷的斥力基本上会相互平衡，对运动的影响不会很大——它无法解释大角度散射的实验结果。', (S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'plumfail9',nmSvg(nmPlumFailSvg(),'矛盾分析取自教材对汤姆孙模型的批评。',{tag:'plum-fail'}),.07,.58);
 nmPut(S,u,'plumfail9c',nmCard(340,522,620,44,['均匀正电荷 → 各方向斥力相互平衡 → 不可能大角度偏转','与实验矛盾 → 枣糕模型被 α 散射实验完全否定'],'需要新的模型。',{stroke:NM_RED,bold:true}),.7,.96);
});
step(12,'卢瑟福分析实验数据后认为：占原子质量绝大部分的带正电物质集中在很小的空间范围。1911 年他提出核式结构模型：带正电部分体积很小但几乎占全部质量，电子在正电体外运动。大部分 α 粒子离正电体很远、斥力很小几乎不偏转；极少数穿过时离它很近，受很强库仑斥力发生大角度散射。他用经典力学计算的散射比例与实验符合得很好。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'rutherford10',nmSvg(nmRutherfordSvg(),'1911年模型与散射解释取自教材原文。',{tag:'rutherford'}),.07,.56);
 nmPut(S,u,'rutherford10c',nmCard(340,522,620,44,['核式结构：小而重的正电体（原子核）+ 核外运动的电子','计算结果与实验数据符合得很好'],'卢瑟福 1911 年提出。',{stroke:NM_GREEN,bold:true}),.68,.95);
});
step(12,'由不同元素对 α 粒子散射的数据可确定各原子核的电荷量。原子由电荷 +Ze 的核与核外 Z 个电子组成：Z 是原子序数，也等于核电荷与一个电子电荷大小的比值；后来发现原子核由质子和中子组成，核电荷数就是核中质子数。元素周期表中的元素，正是按原子中的电子数来排列的。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'charge11',nmSvg(nmChargeSvg(),'“+Ze 的核与 Z 个电子”“按电子数排列”均取自教材原文。',{tag:'charge'}),.07,.55);
 nmPut(S,u,'charge11c',nmCard(340,522,620,44,['原子核电荷 +Ze；核外 Z 个电子','核电荷数 = 核内质子数 ≈ 原子序数'],'元素按电子数排列。',{stroke:NM_PUR,bold:true}),.66,.95);
});
step(12,'核的大小用核半径描述，很难直接测量，一般通过其他粒子与核的相互作用确定；α 粒子散射可用来估算核半径。实验确定的一般原子核半径数量级为 10⁻¹⁵ m，而整个原子半径数量级是 10⁻¹⁰ m，两者相差十万倍——原子内部是十分“空旷”的。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'scale12',nmSvg(nmScaleSvg(),'尺度数据取自教材原文。',{tag:'scale'}),.07,.5);
 nmPut(S,u,'scale12c',nmCard(340,522,620,44,['核 ~10⁻¹⁵ m vs 原子 ~10⁻¹⁰ m：相差十万倍','原子内部十分空旷——这正是绝大多数 α 粒子直穿的原因'],'尺度悬殊是核式结构的核心图像。',{stroke:NM_GREEN,bold:true}),.6,.95);
});
step(12,'回顾本节：阴极射线被证明是带负电的粒子流——电子；密立根测得电子电荷并发现电荷量子化；α 粒子散射实验用“绝大多数直穿、约 1/8000 大角度偏转、极少数反弹”否定了枣糕模型；卢瑟福 1911 年提出核式结构——原子中心有很小很重带正电的原子核，核外是 Z 个电子。去实验台亲手发射 α 粒子，对比两种模型的散射差别。',(S,u)=>{
 nmWipe(S,u);
 nmPut(S,u,'sum13',nmSvg(nmSummarySvg(),'总结按本节逻辑主线整理。',{tag:'summary'}),.07,.55);
 nmPut(S,u,'sum13c',nmCard(340,522,620,44,['电子 → 枣糕模型 → α 散射 → 核式结构','核小但几乎集中了原子全部质量'],'下一节将研究电子在核周围怎样运动。',{stroke:NM_RED,bold:true}),.66,.96);
});

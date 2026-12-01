/* 热力学第二定律 · 分步导览。教材边界：热二是定性方向性定律；克劳修斯表述与开尔文表述等价（教材只说“可以证明等价”，本页不展开证明）；熵只作定性理解（表达系统无序程度），不引入公式；能量耗散不违反能量守恒。 */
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
function tdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function tdPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function tdSvg(html,tip='',extra={}){return{type:'tdSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function tdCard(x,y,w,h,rows,tip='',extra={}){return{type:'tdCard',x,y,w,h,rows,tip,...extra}}
function tdBox(x,y,w,h,title,body,color,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="${color}" stroke-width="2.1"${tip?` data-tip="${esc(tip)}"`:''}/>`+tdT(x+w/2,y+26,title,'th')+tdT(x+w/2,y+56,body,'tm')}
/* ---------- 第1步：导入问题 ---------- */
function tdIntroSvg(){
 let s=tdT(340,43,'能量守恒管得住“量”，管不住“方向”——破镜不能重圆，热水不会自己回热','th');
 /* 左：破镜 */
 s+=`<rect x="70" y="110" width="250" height="240" rx="16" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdT(195,138,'破碎的镜子','th');
 /* 镜框与碎片 */
 s+=`<rect x="105" y="156" width="180" height="140" rx="8" fill="${TD_BLUE}" opacity=".14" stroke="${TD_GRAY}" stroke-width="2.4"/>`;
 s+=tdLine(160,156,190,230,TD_GRAY,1.8)+tdLine(190,230,150,296,TD_GRAY,1.8)+tdLine(235,156,215,210,TD_GRAY,1.8)+tdLine(215,210,258,296,TD_GRAY,1.8)+tdLine(105,220,180,238,TD_GRAY,1.6);
 s+=tdArrow(160,330,235,330,TD_GRAY,3.4,'碎片“想”合拢重圆')+`<circle cx="270" cy="330" r="15" fill="none" stroke="${TD_RED}" stroke-width="3"/>`+tdLine(261,321,279,339,TD_RED,3)+tdLine(279,321,261,339,TD_RED,3);
 s+=tdT(195,366,'会自己重圆吗？','tm','middle','不会。');
 /* 右：热水 */
 s+=`<rect x="360" y="110" width="250" height="240" rx="16" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2"/>`;
 s+=tdT(485,138,'放凉的热水','th');
 s+=`<path d="M410 190 L410 300 Q410 314 424 314 L546 314 Q560 314 560 300 L560 190 Z" fill="${TD_ORANGE}" opacity=".16" stroke="${TD_ORANGE}" stroke-width="2.4" data-tip="${esc('装着水的容器。')}"/>`;
 s+=`<rect x="414" y="262" width="142" height="48" fill="${TD_ORANGE}" opacity=".3"/>`;
 s+=tdT(485,288,'温度在下降','tm');
 /* 温度计与蒸汽 */
 s+=`<rect x="500" y="160" width="14" height="120" rx="7" fill="var(--surface)" stroke="${TD_GRAY}" stroke-width="1.6"/>`+`<rect x="503" y="222" width="8" height="54" fill="${TD_RED}" opacity=".8"/>`;
 s+=tdArrow(566,180,566,240,TD_BLUE,3,'温度计水银柱下降：水在变凉')+`<path d="M455 168 q6 -10 0 -18 q-6 -8 0 -16" fill="none" stroke="${TD_GRAY}" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>`+`<path d="M485 172 q6 -10 0 -18 q-6 -8 0 -16" fill="none" stroke="${TD_GRAY}" stroke-width="2" stroke-dasharray="4 4" opacity=".45"/>`+`<path d="M515 168 q6 -10 0 -18 q-6 -8 0 -16" fill="none" stroke="${TD_GRAY}" stroke-width="2" stroke-dasharray="4 4" opacity=".3"/>`;
 s+=tdT(485,366,'会自己重新烧热吗？','tm','middle','不会。');
 /* 中部结论条 */
 s+=`<rect x="92" y="392" width="496" height="86" rx="14" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2.2"/>`;
 s+=tdT(340,416,'这两个过程都不违反能量守恒——碎片的内能、热水的内能都还在','tm');
 s+=tdT(340,442,'但它们从不自发地反向进行：自然界的宏观过程都有特定的方向','th');
 s+=tdT(340,468,'这就是热力学第二定律要刻画的“方向性”','ts');
 return s;
}
/* ---------- 第2步：自发热传递的方向（克劳修斯表述） ---------- */
function tdDirectionSvg(){
 let s=tdT(340,43,'凡是涉及热现象的宏观过程都有方向性——热总是自发地从高温传到低温','th');
 /* 高温块 */
 s+=`<rect x="70" y="100" width="220" height="120" rx="14" fill="${TD_RED}" opacity=".2" stroke="${TD_RED}" stroke-width="2.6"/>`;
 s+=tdT(180,132,'高温物体','th')+tdT(180,162,'分子热运动剧烈','tm')+tdT(180,188,'温度较高','tm');
 /* 低温块 */
 s+=`<rect x="390" y="100" width="220" height="120" rx="14" fill="${TD_BLUE}" opacity=".16" stroke="${TD_BLUE}" stroke-width="2.6"/>`;
 s+=tdT(500,132,'低温物体','th')+tdT(500,162,'分子热运动较缓','tm')+tdT(500,188,'温度较低','tm');
 /* 正向热流箭头 */
 s+=tdArrow(298,150,382,150,TD_RED,4,'热量 Q：从高温物体传到低温物体。')+tdT(340,132,'热量 Q','th','middle','能量以热的形式转移。');
 /* 反向箭头被禁止 */
 s+=tdArrow(382,196,298,196,TD_GRAY,3.4,'反向传热：从未见自发发生。',false)+tdCircle(340,196,13,'none',TD_RED,'反向热传递不会自发进行。')+tdLine(331,187,349,205,TD_RED,3.4)+tdLine(349,187,331,205,TD_RED,3.4);
 s+=tdT(340,226,'自发方向只有一个：高温 → 低温','tm','middle');
 /* 不可逆过程清单 */
 s+=tdT(340,262,'涉及热现象的宏观过程都不可逆','th');
 const items=[['物体间传热','TH→TL'],['气体膨胀','有方向'],['扩散','有方向'],['有摩擦的机械运动','机械能→内能']];
 items.forEach(([a,b],i)=>{
  const x=92+i*128;
  s+=`<rect x="${x}" y="280" width="118" height="52" rx="11" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="1.5"/>`+tdT(x+59,298,a,'tm')+tdT(x+59,322,b,'tiny');
 });
 /* 克劳修斯表述卡 */
 s+=`<rect x="70" y="356" width="540" height="128" rx="16" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.6"/>`;
 s+=tdT(340,384,'克劳修斯表述（1850 年，德国物理学家克劳修斯）','th');
 s+=tdT(340,418,'热量不能自发地从低温物体传到高温物体','tm','middle','这是热力学第二定律的克劳修斯表述，用否定语句告诉我们什么过程不可能发生。');
 s+=tdT(340,452,'“自发”：两个物体接触时，不需要第三者介入、也不对第三者产生影响','ts');
 s+=tdT(340,472,'自发方向总是从高温物体指向低温物体','tiny');
 return s;
}
/* ---------- 第3步：冰箱反例（思考与讨论） ---------- */
function tdFridgeSvg(){
 let s=tdT(340,43,'冰箱里热量确实从低温传到高温——但这不是“自发”过程','th');
 /* 左：通电冰箱 */
 s+=`<rect x="56" y="104" width="276" height="300" rx="14" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdT(194,130,'通电运行','th');
 /* 房间空气（高温） */
 s+=`<rect x="76" y="146" width="236" height="240" rx="10" fill="${TD_ORANGE}" opacity=".10" stroke="${TD_ORANGE}" stroke-width="1.8" stroke-dasharray="7 5"/>`;
 s+=tdT(194,170,'冰箱外空气（高温）','tm','middle');
 /* 冰箱箱体（低温） */
 s+=`<rect x="104" y="200" width="150" height="170" rx="10" fill="${TD_BLUE}" opacity=".2" stroke="${TD_BLUE}" stroke-width="2.4"/>`;
 s+=tdT(179,224,'冷藏室（低温）','tm','middle');
 s+=`<ellipse cx="160" cy="262" rx="22" ry="14" fill="${TD_GREEN}" opacity=".5"/><ellipse cx="196" cy="274" rx="18" ry="11" fill="${TD_GREEN}" opacity=".4"/>`;
 s+=tdT(179,306,'食品','tiny');
 /* 压缩机 */
 s+=`<rect x="140" y="176" width="78" height="24" rx="8" fill="${TD_PUR}" opacity=".85"/>`+tdT(179,188,'压缩机','tiny','middle','#fff');
 /* 能量流：Q_c 食品→压缩机，W 供电，Q_h 压缩机→空气 */
 s+=tdArrow(120,330,120,206,TD_BLUE,3.4,'从低温食品吸热 Q_c')+tdT(108,268,'Q_c','th','middle');
 s+=tdArrow(236,330,236,206,TD_PUR,3.4,'压缩机排热 Q_h')+tdT(250,268,'Q_h','th','middle');
 s+=tdArrow(238,150,238,176,TD_ORANGE,3,'向压缩机供电做功 W')+tdT(238,140,'W','th','middle');
 s+=tdT(194,392,'结果：Q_h 放到箱外，W 补足差额','tiny','middle');
 /* 右：断电 */
 s+=`<rect x="348" y="104" width="276" height="300" rx="14" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdT(486,130,'停止供电','th');
 s+=`<rect x="368" y="146" width="236" height="240" rx="10" fill="${TD_ORANGE}" opacity=".10" stroke="${TD_ORANGE}" stroke-width="1.8" stroke-dasharray="7 5"/>`+tdT(486,170,'冰箱外空气（高温）','tm','middle');
 s+=`<rect x="396" y="200" width="150" height="170" rx="10" fill="${TD_BLUE}" opacity=".2" stroke="${TD_BLUE}" stroke-width="2.4"/>`+tdT(471,224,'冷藏室（低温）','tm','middle');
 s+=`<ellipse cx="452" cy="262" rx="22" ry="14" fill="${TD_GREEN}" opacity=".5"/><ellipse cx="488" cy="274" rx="18" ry="11" fill="${TD_GREEN}" opacity=".4"/>`+tdT(471,306,'食品','tiny');
 s+=`<rect x="432" y="176" width="78" height="24" rx="8" fill="${TD_GRAY}" opacity=".5"/>`+tdT(471,188,'压缩机停转','tiny','middle');
 /* 断电后自发方向：外→内 */
 s+=tdArrow(486,330,486,206,TD_ORANGE,3.4,'自发方向：高温空气 → 低温食品')+tdT(500,268,'热','th','middle');
 s+=tdT(486,392,'不供电时只会自发从高温流向低温','tiny','middle');
 /* 底部结论 */
 s+=`<rect x="70" y="432" width="540" height="70" rx="14" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(340,456,'通电时热量从低温传到高温，但必须开动压缩机——有第三者介入、有其他影响','tm');
 s+=tdT(340,484,'这不是“自发”过程，所以不违背热力学第二定律（教材“思考与讨论”）','th');
 return s;
}
/* ---------- 第4步：从能量看热机 ---------- */
function tdHeatEngineSvg(){
 let s=tdT(340,43,'从能量的角度看热机：吸收的热，只有一部分能变成功','th');
 /* 高温热库 */
 s+=`<rect x="56" y="96" width="150" height="120" rx="14" fill="${TD_RED}" opacity=".14" stroke="${TD_RED}" stroke-width="2.2"/>`;
 s+=tdT(131,124,'高温热库','th')+tdT(131,152,'燃料燃烧','tm')+tdT(131,178,'化学能→内能','tm')+tdT(131,202,'（第一阶段）','tiny');
 /* 热机 */
 s+=`<rect x="236" y="96" width="140" height="120" rx="14" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.6"/>`;
 s+=tdT(306,124,'热 机','th')+tdT(306,152,'工作物质','tm')+tdT(306,178,'对外做功','tm')+tdT(306,202,'（第二阶段）','tiny');
 /* 机械能输出 */
 s+=`<rect x="416" y="110" width="140" height="80" rx="13" fill="${TD_GREEN}" opacity=".15" stroke="${TD_GREEN}" stroke-width="2.2"/>`+tdT(486,136,'机械能 W','th')+tdT(486,162,'对外做功','tm')+tdT(486,182,'一部分热变成','tiny');
 /* 低温热库 */
 s+=`<rect x="236" y="300" width="140" height="90" rx="14" fill="${TD_BLUE}" opacity=".14" stroke="${TD_BLUE}" stroke-width="2.2"/>`;
 s+=tdT(306,324,'低温热库','th')+tdT(306,350,'冷凝器/大气','tm');
 /* 箭头 */
 s+=tdArrow(206,156,236,156,TD_RED,3.6,'吸热 Q₁','')+tdT(221,140,'Q₁','th','middle');
 s+=tdArrow(376,140,416,140,TD_GREEN,3.6,'一部分热变成功','')+tdT(396,124,'W','th','middle');
 s+=tdArrow(306,216,306,300,TD_BLUE,3.6,'另一部分热排出','')+tdT(326,244,'Q₂','th','middle');
 s+=tdT(340,272,'W ＜ Q₁：吸收的热只有一部分做功，另一部分必须排给低温热库','tm','middle');
 /* 损耗说明 */
 s+=tdT(340,408,'即使没有漏气热损、散热热损、摩擦热损，工质吸收的热也不会全部变成功','tm','middle');
 s+=tdT(340,432,'例如汽车排出的气体温度一定比空气温度高，它会向空气散热（教材原文）','tm','middle');
 /* 开尔文表述卡 */
 s+=`<rect x="56" y="446" width="568" height="58" rx="14" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.4"/>`;
 s+=tdT(340,468,'开尔文表述（1851 年，开尔文即威廉·汤姆孙）','th');
 s+=tdT(340,494,'不可能从单一热库吸收热量，使之完全变成功，而不产生其他影响','tm','middle');
 return s;
}
/* ---------- 第5步：第二类永动机与转化方向 ---------- */
function tdKelvinSvg(){
 let s=tdT(340,43,'机械能可以全部变成内能，内能却不能全部变成功——转化有方向','th');
 /* 左：可以的方向 */
 s+=`<rect x="56" y="104" width="278" height="220" rx="15" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.4"/>`;
 s+=tdT(195,132,'✓ 可以自发进行','th','middle');
 s+=`<rect x="80" y="150" width="100" height="46" rx="11" fill="${TD_BROWN}" opacity=".18" stroke="${TD_BROWN}" stroke-width="1.8"/>`+tdT(130,173,'机械能','tm')+tdCircle(130,196,5);
 s+=tdArrow(186,173,226,173,TD_GREEN,3,'全部转化','')+tdT(206,156,'100%','tiny','middle');
 s+=`<rect x="238" y="150" width="80" height="46" rx="11" fill="${TD_RED}" opacity=".16" stroke="${TD_RED}" stroke-width="1.8"/>`+tdT(278,173,'内能','tm');
 s+=tdT(195,232,'摩擦生热：足球滚动→静止','tm','middle')+tdT(195,258,'机械能全部变成内能、散失环境','tm','middle')+tdT(195,300,'这是可以自发发生的方向','ts');
 /* 右：不可以的方向 */
 s+=`<rect x="346" y="104" width="278" height="220" rx="15" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.4"/>`;
 s+=tdT(485,132,'✗ 不可能自发进行','th','middle');
 s+=`<rect x="370" y="150" width="80" height="46" rx="11" fill="${TD_RED}" opacity=".16" stroke="${TD_RED}" stroke-width="1.8"/>`+tdT(410,173,'内能','tm');
 s+=tdArrow(456,173,496,173,TD_GRAY,3,'全部变成功？','')+tdCircle(475,173,12,'none',TD_RED)+tdLine(467,165,483,181,TD_RED,3)+tdLine(483,165,467,181,TD_RED,3);
 s+=`<rect x="510" y="150" width="90" height="46" rx="11" fill="${TD_GREEN}" opacity=".15" stroke="${TD_GREEN}" stroke-width="1.8"/>`+tdT(555,173,'机械能','tm');
 s+=tdT(485,232,'静止足球+地面+空气','tm','middle')+tdT(485,258,'自发降温释放内能让它重新滚动','tm','middle')+tdT(485,300,'不会发生——除非有其他影响','ts');
 /* 第二类永动机设想 */
 s+=`<rect x="56" y="352" width="568" height="120" rx="15" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.4"/>`;
 s+=tdT(340,382,'第二类永动机的设想','th','middle');
 s+=`<rect x="90" y="392" width="130" height="52" rx="12" fill="${TD_BLUE}" opacity=".15" stroke="${TD_BLUE}" stroke-width="2"/>`+tdT(155,412,'单一热源','tm','middle')+tdT(155,434,'（如海水）','tiny','middle');
 s+=tdArrow(228,418,282,418,TD_RED,3.4,'吸热 Q','')+tdT(255,402,'Q','th','middle');
 s+=`<rect x="290" y="392" width="110" height="52" rx="12" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.2"/>`+tdT(345,412,'永动机','th','middle')+tdT(345,434,'设想','tiny','middle');
 s+=tdArrow(408,418,470,418,TD_GREEN,3.4,'全部变成功 W','')+tdT(439,402,'W','th','middle');
 s+=`<rect x="478" y="392" width="110" height="52" rx="12" fill="${TD_GREEN}" opacity=".15" stroke="${TD_GREEN}" stroke-width="2"/>`+tdT(533,412,'对外做功','tm','middle')+tdT(533,434,'不排热','tiny','middle');
 s+=tdCircle(600,418,13,'none',TD_RED)+tdLine(592,410,608,426,TD_RED,3.2)+tdLine(608,410,592,426,TD_RED,3.2);
 s+=tdT(340,462,'从单一热源吸热、全部变成功而不产生其他影响——不可能','tm','middle');
 return s;
}
/* ---------- 第6步：两类永动机与两表述等价 ---------- */
function tdTwoEnginesSvg(){
 let s=tdT(340,43,'两类永动机，各违反一条定律；两种表述，说的是同一件事','th');
 /* 对照表：两个并排小卡 */
 s+=`<rect x="56" y="96" width="568" height="176" rx="15" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=`<rect x="76" y="114" width="248" height="142" rx="12" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="1.8"/>`;
 s+=tdT(200,140,'第一类永动机','th')+tdT(200,166,'不消耗能量','tm')+tdT(200,190,'却一直对外做功','tm')+tdT(200,216,'（造能）','tm')+tdT(200,244,'违反热力学第一定律','th','middle');
 s+=`<rect x="356" y="114" width="248" height="142" rx="12" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="1.8"/>`;
 s+=tdT(480,140,'第二类永动机','th')+tdT(480,166,'从单一热源吸热','tm')+tdT(480,190,'全部变成功','tm')+tdT(480,216,'（要方向）','tm')+tdT(480,244,'违反热力学第二定律','th','middle');
 /* 等价卡 */
 s+=`<rect x="56" y="296" width="568" height="118" rx="15" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.6"/>`;
 s+=tdT(340,324,'克劳修斯表述 ⇄ 开尔文表述','th');
 s+=tdT(340,356,'克劳修斯：热不能自发地从低温传到高温','tm');
 s+=tdT(340,382,'开尔文：不能从单一热库吸热全部变成功而不产生其他影响','tm');
 s+=tdT(340,406,'教材原文：可以证明，热力学第二定律的克劳修斯表述和开尔文表述是等价的','ts');
 /* 应用提示 */
 s+=`<rect x="56" y="438" width="568" height="50" rx="13" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="1.8"/>`;
 s+=tdT(340,458,'热二是定性方向性定律：它不计算能量多少，只判断过程能否自发进行','tm');
 s+=tdT(340,480,'与热一分工：热一定量守恒（能不能），热二定方向（往哪走）','tm');
 return s;
}
/* ---------- 第7步：能量耗散 ---------- */
function tdDissipationSvg(){
 let s=tdT(340,43,'能量耗散：各种能量最终都变成内能，流散到环境中，再也聚不回来','th');
 /* 能源链：四段横排 + 向下箭头到环境 */
 const segs=[[110,'能源','石油·天然气·煤',TD_BROWN],[255,'化学能','储存',TD_PUR],[400,'机械·电·光能','品质高·能做功',TD_GREEN],[545,'内能→环境','分散·难再利用',TD_RED]];
 segs.forEach(([x,t,sub,col],i)=>{
  s+=`<rect x="${x-62}" y="140" width="124" height="86" rx="13" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+tdT(x,168,t,'th')+tdT(x,196,sub,'tiny');
  if(i<segs.length-1)s+=tdArrow(x+68,183,x+112,183,col,3.2,'转化与损耗','');
 });
 /* 向下：全部汇入环境 */
 s+=tdArrow(400,230,400,286,TD_RED,3.4,'最终都变成内能','')+tdT(418,258,'耗散','th','start');
 /* 环境大框 */
 s+=`<rect x="70" y="296" width="540" height="80" rx="15" fill="${TD_GRAY}" opacity=".08" stroke="${TD_GRAY}" stroke-width="2" stroke-dasharray="8 5"/>`;
 s+=tdT(340,322,'周围环境（地球、大气）','th')+tdT(340,352,'分散在环境中的内能再也不能自动聚集起来驱动机器做功','tm');
 /* 右侧定义卡 */
 s+=`<rect x="70" y="404" width="540" height="92" rx="14" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.4"/>`;
 s+=tdT(340,430,'“能量耗散”：能的总量守恒，但能量的品质下降、越来越分散','tm');
 s+=tdT(340,458,'机械能、光能、化学能、电能品质高；环境中的内能很难再利用','tm');
 s+=tdT(340,484,'能源＝高品质、容易利用的储能物质——能源是有限的资源','th');
 return s;
}
/* ---------- 第8步：汽油能量去哪了（练习1） ---------- */
function tdBrakingSvg(){
 let s=tdT(340,43,'实例：一箱汽油的能量，通过哪些途径最终变成环境的内能？','th');
 /* 五段链 */
 const steps=[['汽油','化学能','储存',TD_BROWN],['发动机','部分→内能','摩擦·排气热',TD_ORANGE],['机械能','传动·车轮','继续传递',TD_GREEN],['行驶','克服空气阻力','滚动摩擦→内能',TD_PUR],['刹车','机械能','→刹车片内能',TD_RED]];
 const cw=96,x0=102,stp=130;
 steps.forEach(([t,s1,s2,col],i)=>{
  const x=x0+i*stp;
  s+=`<rect x="${x-cw/2}" y="140" width="${cw}" height="120" rx="13" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+tdT(x,166,t,'th')+tdT(x,196,s1,'tiny')+tdT(x,216,s2,'tiny');
  if(i<steps.length-1)s+=tdArrow(x+cw/2+3,200,x+stp-cw/2-3,200,col,3,'能量流向','');
 });
 /* 底部总结条 */
 s+=`<rect x="70" y="300" width="540" height="110" rx="15" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(340,330,'每一步能量都守恒（热一保证）——但品质一路下降、越来越分散','tm');
 s+=tdT(340,362,'摩擦生热、电流发热、排气散热……能量耗散无处不在','tm');
 s+=tdT(340,392,'耗散不是能量“消失”，而是分散到环境中、很难再集中起来做功','th');
 /* 右下小卡：课堂辨析 */
 s+=`<rect x="70" y="432" width="540" height="58" rx="13" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="1.8"/>`;
 s+=tdT(340,452,'热力学第二定律也约束能源利用：环境中的内能数量再大也不能自动聚起来驱动机器','tm');
 s+=tdT(340,476,'这就是“能源危机”的物理根源——能量没少，是能用的品质在下降','tm');
 return s;
}
/* ---------- 第9步：自由膨胀与微观态 ---------- */
function tdFreeExpansionSvg(){
 let s=tdT(340,43,'自由膨胀为什么不可逆？从微观态数来理解','th');
 /* 左：容器示意（膨胀前） */
 s+=`<rect x="56" y="110" width="230" height="200" rx="14" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2.2"/>`;
 s+=tdT(171,136,'膨胀前','th','middle')+tdT(171,160,'A：有气体','tm','middle')+tdT(171,182,'B：真空','tm','middle');
 /* 容器两格 */
 s+=`<rect x="76" y="192" width="186" height="96" rx="9" fill="none" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdLine(169,192,169,288,TD_GRAY,2.4);
 /* A 中 4 个分子 */
 [[100,214],[126,232],[108,262],[142,252],[120,288-14]].forEach(([x,y])=>{s+=tdCircle(x,y,6,TD_BLUE,'','气体分子。',.9)});
 s+=tdT(122,300,'4 个分子全在 A','tiny','middle');
 /* 隔板 K */
 s+=`<rect x="164" y="196" width="10" height="88" rx="3" fill="${TD_PUR}" opacity=".9"/>`+tdT(169,238,'K','tiny','middle','#fff');
 /* 抽开箭头 */
 s+=tdArrow(169,318,169,348,TD_PUR,3.4,'抽取隔板 K','')+tdT(196,334,'抽开','tm','start');
 /* 左下：膨胀后 */
 s+=`<rect x="56" y="356" width="230" height="120" rx="14" fill="var(--surface1)" stroke="${TD_BLUE}" stroke-width="2"/>`;
 s+=tdT(171,380,'膨胀后','th','middle')+tdT(171,404,'A、B 均匀分布','tm','middle');
 s+=`<rect x="76" y="412" width="186" height="48" rx="9" fill="none" stroke="${TD_BLUE}" stroke-width="2" stroke-dasharray="5 4"/>`;
 [[90,430],[112,424],[130,436],[152,428],[170,434],[196,424],[214,434],[236,428],[100,452],[150,452],[210,450],[124,444]].forEach(([x,y])=>{s+=tdCircle(x,y,5,TD_BLUE,'','分子随机分布在 A、B 中。',.85)});
 /* 右：16 种微观态 */
 s+=tdT(505,110,'4 个分子共有 2⁴＝16 种微观态','th','middle');
 s+=tdT(505,132,'每个分子：在 A 或在 B（两种可能）','tm','middle');
 /* 16 个微观态小格：4 列 × 4 行，每格 4 个圆点，实心=在 A，空心=在 B */
 const gx0=378,gy0=150,cw=66,ch=58,gx=8,gy=8;
 for(let i=0;i<16;i++){
  const col=i%4,row=Math.floor(i/4),x0=gx0+col*(cw+gx),y0=gy0+row*(ch+gy);
  const a=i.toString(2).padStart(4,'0');/* 1=A 0=B */
  const isFirst=i===15;/* i=15 即 1111：4 个分子全在 A，正是膨胀前的唯一微观态 */
  s+=`<rect x="${x0}" y="${y0}" width="${cw}" height="${ch}" rx="9" fill="${isFirst?TD_GREEN:TD_BLUE}" opacity="${isFirst?.22:.08}" stroke="${isFirst?TD_GREEN:TD_BLUE}" stroke-width="${isFirst?2.4:1.4}"/>`;
  for(let j=0;j<4;j++){
   const inA=a[j]==='1',px=x0+12+j*15,py=y0+26;
   s+=inA?tdCircle(px,py,5.5,TD_BLUE,'','该分子在 A 中。',.9):`<circle cx="${px}" cy="${py}" r="5.5" fill="none" stroke="${TD_GRAY}" stroke-width="1.6"/>`;
  }
  s+=tdT(x0+cw/2,y0+46,i+1,'tiny','middle');
 }
 s+=tdT(523,410,'膨胀前只有 1 种微观态（全在 A）','tm','middle');
 s+=tdT(523,434,'膨胀后 16 种微观态都可能','tm','middle');
 s+=tdT(523,460,'N 粒回复概率＝1/2ᴺ——实际不可能','th','middle');
 return s;
}
/* ---------- 第10步：熵与熵增加原理 ---------- */
function tdEntropySvg(){
 let s=tdT(340,43,'熵：表达系统的无序程度——孤立系统自发过程，熵不减','th');
 /* 左：有序 vs 无序 */
 s+=`<rect x="56" y="100" width="270" height="190" rx="15" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.2"/>`;
 s+=tdT(191,128,'有序','th')+tdT(191,152,'按规则排列的状态','tm');
 for(let r=0;r<3;r++)for(let c=0;c<5;c++)s+=tdCircle(96+c*46,182+r*30,6,TD_BLUE,'','整齐排列。',.85);
 s+=tdT(191,268,'符合规则的分布方式很少','tiny');
 s+=`<rect x="356" y="100" width="270" height="190" rx="15" fill="var(--surface1)" stroke="${TD_RED}" stroke-width="2.2"/>`;
 s+=tdT(491,128,'无序','th')+tdT(491,152,'没有规则约束的状态','tm');
 for(let i=0;i<40;i++){const x=390+(i*37)%220,y=176+(i*53)%90;s+=tdCircle(x,y,4.5,TD_GRAY,'','随机分布。',.6)}
 s+=tdT(491,268,'随便怎么分布都可以——方式多得多','tiny');
 /* 中部：熵定义与孤立系统 */
 s+=`<rect x="56" y="318" width="270" height="120" rx="14" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2"/>`;
 s+=tdT(191,344,'熵（1850 克劳修斯）','th')+tdT(191,372,'用来表达系统的','tm')+tdT(191,398,'无序程度','tm')+tdT(191,424,'有序→无序：熵增加','ts');
 s+=`<rect x="356" y="318" width="270" height="120" rx="14" fill="var(--surface1)" stroke="${TD_BLUE}" stroke-width="2"/>`;
 s+=tdT(491,344,'孤立系统','th')+tdT(491,372,'不与外界进行物质','tm')+tdT(491,398,'和能量交换的系统','tm')+tdT(491,424,'如理想气体自由膨胀','tiny');
 /* 熵增加原理卡 */
 s+=`<rect x="56" y="456" width="570" height="48" rx="13" fill="var(--surface1)" stroke="${TD_GREEN}" stroke-width="2.4"/>`;
 s+=tdT(341,480,'熵增加原理：孤立系统的熵值总是不减少——自发过程总是从有序向无序方向发展','tm');
 return s;
}
/* ---------- 第11步：时间之箭与应用 ---------- */
function tdTimeArrowSvg(){
 let s=tdT(340,43,'熵增加原理给出“时间之箭”：自发过程总朝无序度增大的方向','th');
 /* 三个例子横排 */
 /* 墨水 */
 s+=`<rect x="56" y="100" width="180" height="150" rx="13" fill="var(--surface1)" stroke="${TD_BLUE}" stroke-width="2"/>`;
 s+=tdT(146,124,'红颜料滴进清水','th','middle');
 s+=`<rect x="76" y="136" width="140" height="86" rx="9" fill="${TD_BLUE}" opacity=".1" stroke="${TD_BLUE}" stroke-width="1.8"/>`;
 for(let i=0;i<12;i++){const x=88+(i*29)%110,y=148+(i*41)%66;s+=tdCircle(x,y,3.4,i<4?TD_RED:TD_BLUE,'','颜料分子扩散。',.75)}
 s+=tdT(146,240,'整杯均匀变红','tm','middle')+tdT(146,264,'不会自发聚回去','tiny','middle');
 /* 泥水 */
 s+=`<rect x="250" y="100" width="180" height="150" rx="13" fill="var(--surface1)" stroke="${TD_BROWN}" stroke-width="2"/>`;
 s+=tdT(340,124,'混浊泥水静置','th','middle');
 s+=`<rect x="270" y="136" width="140" height="86" rx="9" fill="${TD_BLUE}" opacity=".12" stroke="${TD_BLUE}" stroke-width="1.8"/>`;
 for(let i=0;i<10;i++){const x=278+(i*31)%110,y=200+(i*17)%12;s+=tdCircle(x,y,4,TD_BROWN,'','泥沙颗粒。',.8)}
 s+=tdT(340,240,'泥沙下沉、水变清','tm','middle')+tdT(340,264,'不会自动重新混浊','tiny','middle');
 /* 破镜 */
 s+=`<rect x="444" y="100" width="180" height="150" rx="13" fill="var(--surface1)" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdT(534,124,'破碎的镜子','th','middle');
 s+=`<rect x="470" y="140" width="128" height="80" rx="8" fill="${TD_BLUE}" opacity=".12" stroke="${TD_GRAY}" stroke-width="2"/>`;
 s+=tdLine(510,140,530,178,TD_GRAY,1.6)+tdLine(530,178,505,220,TD_GRAY,1.6)+tdLine(545,140,560,196,TD_GRAY,1.6);
 s+=tdT(534,240,'永远不会自己重圆','tm','middle')+tdT(534,264,'呼应开头的问题','tiny','middle');
 /* 时间之箭 */
 s+=tdArrow(340,290,340,330,TD_PUR,4,'时间之箭：记住“过去”而非“未来”','')+tdT(340,352,'熵增给出时间方向：我们能区分过去与未来，正因为自发过程不可逆','tm','middle');
 /* 应用 */
 s+=`<rect x="56" y="372" width="568" height="92" rx="15" fill="var(--surface1)" stroke="${TD_PUR}" stroke-width="2.4"/>`;
 s+=tdT(340,400,'应用一：热机效率有上限——从单一热源不能全部变成功','tm');
 s+=tdT(340,428,'应用二：冰箱、空调必须由压缩机做功，才能把热从低温传到高温','tm');
 s+=tdT(340,456,'应用三：能源有限——环境中的内能分散得太彻底，无法再集中做功','tm');
 /* 统计本质 */
 s+=`<rect x="56" y="484" width="568" height="0" rx="0" fill="none"/>`;
 s+=tdT(340,500,'从微观看，热力学第二定律是统计规律：微观态个数多的宏观态出现概率大，自发过程总朝无序方向发展','ts');
 return s;
}
/* ---------- 第12步：总结 ---------- */
function tdSummarySvg(){
 let s=tdT(340,43,'本节主线：热一管守恒，热二管方向','th');
 const cards=[
 [165,140,'热力学第一定律','能量守恒：定量，能不能','TH_GREEN','ΔU＝Q＋W'],
 [515,140,'热力学第二定律','方向性：定性，往哪走','TD_RED','过程不可逆'],
 [165,306,'克劳修斯表述','热不能自发地从低温传到高温','TD_GREEN','1850 年'],
 [515,306,'开尔文表述','不能从单一热库吸热全部变成功','TD_PUR','1851 年·等价'],
 ];
 cards.forEach(([x,y,a,b,col,c])=>{
  const colr=col==='TD_GREEN'?TD_GREEN:col==='TD_RED'?TD_RED:TD_PUR;
  s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${colr}" stroke-width="2.2"/>`+tdT(x,y-38,a,'th')+tdT(x,y-8,b,'tm')+tdT(x,y+28,c,'ts');
 });
 s+=`<rect x="86" y="410" width="508" height="90" rx="14" fill="var(--surface1)" stroke="${TD_CYAN}" stroke-width="2"/>`;
 s+=tdT(340,432,'能量耗散：能量品质下降、分散到环境——能源有限','tm');
 s+=tdT(340,456,'熵增加原理：孤立系统自发过程总朝无序度增大的方向——时间之箭','tm');
 s+=tdT(340,480,'两类永动机：第一类违反热一（造能），第二类违反热二（要方向）','th');
 return s;
}

chapter('1 · 自发的方向');
step(10,'能量守恒定律告诉我们：在自然界发生的一切过程中，能量都是守恒的，一个导致能量创生或能量消失的过程是不可能出现的。然而，并不是所有符合能量守恒定律的宏观过程都能自发地进行。打碎的镜子不会自己合拢，倒进冷水里的热水也不会自己重新变热——它们都不违反能量守恒，但从不自发地反向进行。无数事实告诉我们：凡是实际的过程，只要涉及热现象，如物体间的传热、气体的膨胀、扩散、有摩擦的机械运动，都有特定的方向性。一切与热现象有关的宏观自然过程都是不可逆的。在物理学中，反映宏观自然过程方向性的定律，就是热力学第二定律。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'intro1',tdSvg(tdIntroSvg(),'导入问题取自教材本节“问题”栏目及常见日常现象。',{tag:'intro'}),.07,.57);
 tdPut(S,u,'intro1c',tdCard(340,536,600,42,['能量守恒保证“量不丢”，不保证“方向可逆”','凡涉及热现象的宏观过程都有方向性、都是不可逆的'],'热力学第二定律的出发点。',{stroke:TD_CYAN,bold:true}),.7,.95);
});
step(10,'先看最直接的方向——传热。两个温度不同的物体接触时，热总是自发地从高温物体传到低温物体；相反的过程，即使不违背能量守恒，我们也从未见它自发地进行。1850 年，德国物理学家克劳修斯提出了热力学第二定律的克劳修斯表述：热量不能自发地从低温物体传到高温物体。这里“自发”二字很关键：当两个物体接触时，不需要任何第三者的介入、不会对任何第三者产生任何影响，热量就能从一个物体传向另一个物体——这个自发的方向是从高温物体指向低温物体的。注意：热力学第二定律是用否定语句表述的，它告诉我们什么样的过程不可能发生。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'dir2',tdSvg(tdDirectionSvg(),'克劳修斯表述与“自发”释义按教材原文核对。',{tag:'direction'}),.07,.57);
 tdPut(S,u,'dir2c',tdCard(340,536,600,42,['克劳修斯表述（1850）：热量不能自发地从低温物体传到高温物体','“自发”＝不需要第三者介入、也不对第三者产生影响'],'克劳修斯表述。',{stroke:TD_GREEN,bold:true}),.7,.95);
});
step(10,'那如果非要让热量从低温传到高温，行不行？教材“思考与讨论”用电冰箱举例：冰箱通电后箱内温度低于箱外，热量确实从低温物体——冰箱内的食品，传到了高温物体——冰箱外的空气。但这不是自发的过程：必须开动冰箱的压缩机，必须有第三者的介入。如果不供电，压缩机停止工作，自发的过程就是热量从冰箱外的高温空气传向冰箱内的低温食品。所以冰箱并不违背热力学第二定律——它不是“自发”的。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'fridge3',tdSvg(tdFridgeSvg(),'冰箱例子按教材“思考与讨论”与图 3.4-1 核对。',{tag:'fridge'}),.07,.57);
 tdPut(S,u,'fridge3c',tdCard(340,536,600,42,['冰箱里热量确实从低温传到高温，但不是自发过程','必须开动压缩机＝第三者介入 → 不违背热二'],'教材“思考与讨论”。',{stroke:TD_PUR,bold:true}),.7,.95);
});
chapter('2 · 开尔文表述');
step(10,'从能量的角度看，热机的工作分两个阶段：第一个阶段是燃烧燃料，把燃料中的化学能变成工作物质的内能；第二个阶段是工作物质对外做功，把自己的内能变成机械能。热机工作时从高温热库吸收的热量 Q，只有一部分用来做功 W、转变为机械能，另一部分热量要排放给低温热库（冷凝器或大气），即 W＜Q。热机工作时通常会产生漏气热损、散热热损和摩擦热损等热量损失。即使没有这些损失，燃料产生的热量也不可能完全转化成机械能——工质吸收的热量不会全部变成功，例如汽车排出的气体温度一定比空气温度高，它会向空气散热。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'engine4',tdSvg(tdHeatEngineSvg(),'热机能流按教材正文与图 3.4-2、3.4-3 核对；W＜Q。',{tag:'heat-engine'}),.07,.57);
 tdPut(S,u,'engine4c',tdCard(340,536,600,42,['热机吸热 Q 只有一部分变成功 W，另一部分热量排给低温热库','W＜Q——内能不能全部变成功，这是转化方向问题'],'从能量角度看热机。',{stroke:TD_PUR,bold:true}),.7,.95);
});
step(10,'1851 年，开尔文（威廉·汤姆孙）在分析了热机及其他涉及做功的热学过程后，提出了热力学第二定律的另一种表述：不可能从单一热库吸收热量，使之完全变成功，而不产生其他影响。“不可能从单一热库吸收热量”意思是：不仅要从一个热库吸热，而且一定会向另一个热库放热。开尔文表述阐述的是机械能与内能转化的方向性：机械能可以全部转化为内能——两个相互接触并做相对运动的物体因摩擦而静止，消耗的机械能可以全部转化为内能；但相反的过程不可能自发进行而不产生其他影响——水平地面上静止的足球不会自发地释放内能、重新滚动起来。由此可设想第二类永动机：从单一热源吸热、全部变成功而不产生其他影响——不可能。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'kelvin5',tdSvg(tdKelvinSvg(),'开尔文表述、摩擦例子与第二类永动机设想按教材原文核对。',{tag:'kelvin'}),.07,.57);
 tdPut(S,u,'kelvin5c',tdCard(340,536,600,42,['开尔文表述（1851）：不可能从单一热库吸热使之完全变成功而不产生其他影响','机械能可全部变内能，反向不可能自发——这就是第二类永动机不可能'],'开尔文表述。',{stroke:TD_RED,bold:true}),.7,.95);
});
step(10,'把两类永动机放在一起看：第一类永动机设想不消耗能量却一直对外做功，本质是要能量凭空产生或消失，违反的是热力学第一定律（能量守恒）；第二类永动机设想从单一热源吸热全部变成功，本质是要过程自发倒放，违反的是热力学第二定律。两种表述说的是同一件事的两面：克劳修斯表述讲传热的方向，开尔文表述讲能量转化的方向。教材明确：可以证明，热力学第二定律的克劳修斯表述和开尔文表述是等价的——一个成立，另一个也成立。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'equiv6',tdSvg(tdTwoEnginesSvg(),'两类永动机对照与表述等价按教材原文核对。',{tag:'equivalent'}),.07,.57);
 tdPut(S,u,'equiv6c',tdCard(340,536,600,42,['第一类永动机违反热一（造能）；第二类永动机违反热二（要方向）','克劳修斯表述 ⇄ 开尔文表述：等价'],'两表述等价。',{stroke:TD_GREEN,bold:true}),.7,.95);
});
chapter('3 · 能量耗散');
step(10,'自然界的一切变化，人类社会的所有活动，都伴随着能量的转移和转化。在取暖照明、耕田犁地、车钻磨锻、开车驾船等各种活动中，机械能、电能、光能、声能、化学能、核能、生物能……最终都转化成内能，流散到周围的环境中。每天我们使用的能源最后都变成了内能，能源消耗使周围环境升温。根据热力学第二定律，分散在环境中的内能不管数量多么巨大，也只不过能使地球、大气稍稍变暖一点，却再也不能自动聚集起来驱动机器做功。这样的转化过程叫作“能量耗散”。周围环境中的内能很难再利用，而机械能、光能、化学能、电能相对于环境中的内能，品质要高。所谓能源，是指具有高品质、容易利用的储能物质，例如石油、天然气、煤等。能源的使用过程中能的总量保持守恒，但能量的品质下降了——能源是有限的资源。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'dissip7',tdSvg(tdDissipationSvg(),'能量耗散、能量品质与能源定义按教材正文核对。',{tag:'dissipation'}),.07,.57);
 tdPut(S,u,'dissip7c',tdCard(340,536,600,42,['能量耗散：能量品质下降、分散到环境，不能自动聚起来做功','能源＝高品质储能物质；能量总量守恒但品质下降 → 能源有限'],'能量耗散。',{stroke:TD_RED,bold:true}),.7,.95);
});
step(10,'教材练习第 1 题让我们详尽说明：汽油燃烧时释放的化学能通过哪些途径最终转化成周围环境的内能。粗看一条车：汽油的化学能在发动机中一部分变成机械能驱动车轮，一部分直接变成内能（摩擦、排气热）；机械能经传动装置到车轮，一部分克服空气阻力和滚动摩擦变成内能，一部分储存在车的动能里；刹车时机械能又变成刹车片和轮胎的内能。每一步能量都守恒——热力学第一定律保证总量不丢——但能量的品质一路下降、越来越分散，这就是耗散。它不是能量“消失”，而是分散到环境中、很难再集中起来驱动机器做功。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'brake8',tdSvg(tdBrakingSvg(),'汽油能量途径链按教材练习第 1 题展开；各环节为定性示意。',{tag:'braking'}),.07,.57);
 tdPut(S,u,'brake8c',tdCard(340,536,600,42,['耗散≠能量消失：热一保证守恒，耗散只是品质下降、越来越分散','摩擦生热、电流发热、排气散热——耗散无处不在'],'能量耗散的实例。',{stroke:TD_ORANGE,bold:true}),.7,.95);
});
chapter('4 · 熵与熵增加原理');
step(10,'自然界的很多过程是不可逆的。教材举例：一个容器被隔板均分为 A、B 两部分，一定量的气体处于 A 中，B 为真空。抽取隔板 K 后，A 中的气体就会扩散到 B 中，最后整个容器的 A、B 两部分都均匀地分布了这种气体——这个过程显然不可逆。怎么从微观角度理解？设想开始时有 4 个气体分子分布在 A 中，每个分子有两种可能：在 A 或在 B，4 个分子共有 2⁴＝16 种可能分布。膨胀前只有一种微观态——4 个分子都在 A；膨胀后 16 种微观态都可能实现。一般地说，若 A 中气体分子数为 N 个，膨胀后的气体要回复到膨胀前状态的概率为 1/2ᴺ。实际气体分子数很大，自发回复到膨胀前状态实际上是不可能的。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'free9',tdSvg(tdFreeExpansionSvg(),'自由膨胀微观解释按教材“拓展学习”与图 3.4-4、3.4-5 核对。',{tag:'free-expansion'}),.07,.57);
 tdPut(S,u,'free9c',tdCard(340,536,600,42,['自由膨胀：16 种微观态都可能，回复膨胀前概率只有 1/2ᴺ','分子数很大 → 实际上不可能自发回复'],'微观解释不可逆。',{stroke:TD_BLUE,bold:true}),.7,.95);
});
step(10,'生活中我们常说有序和无序：一副扑克牌按花色、点数排列是有序的，洗牌后有序变成无序——只要确定了某种规则，符合规则的就是有序的。有序与无序是相对的。相对于膨胀后的状态，物理学中把气体膨胀前的状态叫作有序状态，膨胀后的状态更混乱、无序。把事情弄乱的方式要比弄整齐的方式多得多：让学生按规则站队很麻烦，让排好队的学生解散却很简单——从统计学角度，整齐排列的方式只有少数几种，混乱状态有无数种，混乱状态出现的概率远大于整齐排列状态。1850 年克劳修斯首次提出熵的概念，熵可用来表达一个系统的无序程度。不与外界进行物质和能量交换的系统叫作孤立系统。在自发过程中，系统总是自发地向无序方向发展，即一个孤立系统的熵值总是不减少的——这就是熵增加原理。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'entropy10',tdSvg(tdEntropySvg(),'熵的定义、孤立系统与熵增加原理按教材正文核对。',{tag:'entropy'}),.07,.57);
 tdPut(S,u,'entropy10c',tdCard(340,536,600,42,['熵：表达系统的无序程度（1850 克劳修斯提出）','熵增加原理：孤立系统的熵值总是不减少，自发过程朝无序方向发展'],'熵增加原理。',{stroke:TD_PUR,bold:true}),.7,.95);
});
step(10,'熵增加原理解释了为什么自然界有“时间之箭”。回到开头的问题：一滴红色颜料扩散后整杯水均匀变红，它能否自发地重新聚集成一滴、其余部分又变清？不可能——那要求系统从无序状态回到极少数的有序微观态，概率为 1/2ᴺ 量级。同样，混浊泥水静置后泥沙下沉、水变清，不会自动重新混浊；破碎的镜子永远不会自己重圆；放凉的热水不会自己重新烧热。我们能区分过去与未来，正是因为自发的宏观过程都是不可逆的、总朝熵增的方向进行。熵增加原理还有实际应用：热机效率有上限——从单一热源不能全部变成功；冰箱、空调必须由压缩机做功才能把热从低温传到高温；能源之所以有限，是因为环境中的内能分散得太彻底，无法再集中起来做功。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'arrow11',tdSvg(tdTimeArrowSvg(),'时间之箭与三则应用按教材正文及练习核对。',{tag:'time-arrow'}),.07,.57);
 tdPut(S,u,'arrow11c',tdCard(340,536,600,42,['熵增加原理＝时间之箭：自发过程总朝无序度增大的方向','应用：热机效率上限、冰箱需做功、能源有限'],'熵与应用。',{stroke:TD_RED,bold:true}),.7,.95);
});
step(10,'收束全节：能量守恒定律告诉我们能量的量不会变（热一，定量）；热力学第二定律告诉我们涉及热现象的宏观过程都有方向性、都是不可逆的（热二，定性）。克劳修斯表述（1850）：热量不能自发地从低温物体传到高温物体——冰箱能做到是因为压缩机做功、有“其他影响”，不是自发；开尔文表述（1851）：不可能从单一热库吸热使之完全变成功而不产生其他影响——对应第二类永动机不可能。能量耗散说明各种能量最终都变成内能流散到环境，能量品质下降，能源是有限的。熵增加原理是热二的统计表述：孤立系统自发过程总朝无序度增大的方向进行，这就是自然界的“时间之箭”。',(S,u)=>{
 tdWipe(S,u);tdPut(S,u,'sum12',tdSvg(tdSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 tdPut(S,u,'sum12c',tdCard(340,540,600,42,['热一定量守恒（能不能），热二定方向（往哪走）','克劳修斯⇄开尔文等价；耗散不守恒破坏、熵增即时间之箭'],'收束全节。',{stroke:TD_BLUE,bold:true}),.7,.95);
});

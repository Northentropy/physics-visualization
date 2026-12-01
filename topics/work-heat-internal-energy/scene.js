/* 功、热和内能的改变 · 分步导览。教材边界：ΔU＝W 只对绝热过程成立；ΔU＝Q 只对单纯传热成立；热量是过程量，不能说物体含有热量；做功与传热改变内能等效但本质不同（转化 vs 转移）。 */
const WH_RED='#dc2626',WH_ORANGE='#f97316',WH_GREEN='#059669',WH_CYAN='#0891b2',WH_BLUE='#2563eb',WH_PUR='#7c3aed',WH_GRAY='#64748b',WH_BROWN='#92400e';
registerType('whSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('whCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function whT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function whLine(x1,y1,x2,y2,color=WH_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function whHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function whArrow(x1,y1,x2,y2,color=WH_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+whHead(x2,y2,Math.atan2(dy,dx),color,7)}
function whCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function whWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function whPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function whSvg(html,tip='',extra={}){return{type:'whSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function whCard(x,y,w,h,rows,tip='',extra={}){return{type:'whCard',x,y,w,h,rows,tip,...extra}}
function whBox(x,y,w,h,title,body,color,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="${color}" stroke-width="2.1"${tip?` data-tip="${esc(tip)}"`:''}/>`+whT(x+w/2,y+26,title,'th')+whT(x+w/2,y+56,body,'tm')}
/* 气体分子点群：cx,cy 区域中心，w,h 区域，n 个数，hot 0~1 冷热 */
function whGas(cx,cy,w,h,n,hot,tip){
 let s='';const col=hot>.5?WH_RED:(hot>.25?WH_ORANGE:WH_BLUE);
 for(let i=0;i<n;i++){
  const px=cx-w/2+((i*37)%100)/100*w,py=cy-h/2+((i*53+17)%100)/100*h;
  s+=whCircle(px,py,4.5,col,'',tip||'小圆点表示气体分子；颜色偏红表示温度高、偏蓝表示温度低，是教学示意。',.85);
  if(hot>.3){const a=i*2.4;s+=whLine(px+6*Math.cos(a),py+6*Math.sin(a),px+(6+7*hot)*Math.cos(a),py+(6+7*hot)*Math.sin(a),col,1.4,false,.7,'短线示意分子热运动：温度越高，运动越剧烈。')}
 }
 return s;
}
/* 引火仪：cx 中心x，topY 筒顶，压缩比例 k（1 未压缩，0.4 压缩后） */
function whFireSyringe(cx,topY,k,label){
 const w=92,H=210,h=H*k,baseY=topY+H;
 let s=`<rect x="${cx-w/2}" y="${topY}" width="${w}" height="${H}" rx="10" fill="var(--surface1)" stroke="${WH_GRAY}" stroke-width="2.2" data-tip="${esc('空气压缩引火仪：厚壁圆筒，底部放少量硝化棉。示意图。')}"/>`;
 /* 气体区域 */
 s+=`<rect x="${cx-w/2+5}" y="${baseY-h+24}" width="${w-10}" height="${h-24-14}" fill="${WH_BLUE}" opacity=".13" data-tip="${esc('筒内空气柱。')}"/>`;
 s+=whGas(cx,baseY-h/2+4,w-30,(h-40)*.8,8,k<.7?.8:.15);
 /* 活塞 */
 const py=baseY-h;
 s+=`<rect x="${cx-w/2+4}" y="${py}" width="${w-8}" height="22" rx="4" fill="${WH_GRAY}" opacity=".75" data-tip="${esc('活塞：迅速压下时压缩筒内气体。')}"/>`;
 s+=whLine(cx,py,cx,py-52,WH_GRAY,7)+`<rect x="${cx-26}" y="${py-66}" width="52" height="14" rx="6" fill="${WH_GRAY}" opacity=".8"/>`;
 /* 硝化棉 */
 s+=`<ellipse cx="${cx}" cy="${baseY-9}" rx="24" ry="8" fill="${WH_ORANGE}" opacity=".55" data-tip="${esc('筒底少量硝化棉：温度达到燃点就会自燃。')}"/>`;
 if(k<.7){
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.5;s+=whLine(cx+14*Math.cos(a),baseY-16+8*Math.sin(a),cx+30*Math.cos(a),baseY-16+20*Math.sin(a),WH_RED,2.2,false,.9,'温度达到燃点，硝化棉自燃。')}
  s+=whT(cx,baseY-52,'燃！','th','middle','硝化棉燃烧的火苗。')
 }
 if(label)s+=whT(cx,baseY+24,label,'tm');
 return s;
}
/* 第1步：引火仪问题 */
function whIntroSvg(){
 let s=whT(340,43,'没有火源，迅速压下活塞，筒底的硝化棉为什么会燃烧？（教材“问题”）','th');
 s+=whFireSyringe(180,120,.42);
 s+=whArrow(180,42,180,82,WH_RED,3.6,'迅速压下活塞：外界对筒内气体做功。')+whT(246,60,'迅速压下','tm','start');
 s+=`<rect x="330" y="110" width="296" height="300" rx="16" fill="var(--surface1)" stroke="${WH_CYAN}" stroke-width="2.2"/>`;
 s+=whT(478,142,'仔细想想','th');
 s+=whT(478,176,'没有点火、没有加热','tm')+whT(478,204,'筒内气体却热到点燃硝化棉','tm');
 s+=whT(478,248,'气体的“热”从哪来？','th','middle','这是本节的出发点。');
 s+=whT(478,292,'19 世纪 30 年代人们认识到','ts')+whT(478,318,'使系统状态变化有两条途径','ts')+whT(478,344,'传热 与 做功','tm');
 s+=whT(478,384,'焦耳的实验给出了精确答案','ts');
 return s;
}
/* 第2步：焦耳实验1 */
function whJoule1Svg(){
 let s=whT(340,43,'焦耳实验一：重物下落带动叶片搅拌水，水温上升（图 3.1-1）','th');
 /* 绝热容器 */
 s+=`<rect x="86" y="140" width="220" height="250" rx="14" fill="var(--surface1)" stroke="${WH_BROWN}" stroke-width="5" data-tip="${esc('用绝热性能良好的材料制作容器：厚壁表示绝热，水与外界不交换热量。')}"/>`;
 s+=`<rect x="100" y="154" width="192" height="222" rx="10" fill="none" stroke="${WH_GRAY}" stroke-width="1.6"/>`;
 /* 水 */
 s+=`<rect x="102" y="220" width="188" height="154" fill="${WH_BLUE}" opacity=".18" data-tip="${esc('容器中的水。')}"/>`;
 s+=whT(196,238,'水','tm','middle','水由于叶片摩擦而温度上升。');
 /* 搅拌轴和叶片 */
 s+=whLine(196,120,196,330,WH_GRAY,5);
 for(const[yy,dir]of[[262,1],[296,-1],[330,1]]){
  s+=`<rect x="${dir>0?196:120}" y="${yy-6}" width="${dir>0?76:76}" height="12" rx="5" fill="${WH_GREEN}" opacity=".7" data-tip="${esc('叶片组成的搅拌器：重物下落带动它转动，搅拌水。')}"/>`;
 }
 /* 滑轮和重物 */
 s+=whCircle(320,108,16,'var(--surface1)',WH_GRAY,'滑轮：改变绳的方向。')+whLine(196,120,196,100,WH_GRAY,2.5)+whLine(196,100,320,100,WH_GRAY,2.5)+whLine(320,108,368,108,WH_GRAY,2.5)+whLine(368,108,368,170,WH_GRAY,2.5);
 s+=`<rect x="346" y="170" width="44" height="52" rx="7" fill="${WH_BROWN}" opacity=".8" data-tip="${esc('下落重物：重力做功是能量的来源。')}"/>`;
 s+=whT(368,196,'重物','ts');
 s+=whArrow(368,238,368,300,WH_RED,3.4,'重物下落：重力做功。')+whT(408,272,'下落','tm');
 /* 温度计 */
 s+=`<rect x="246" y="176" width="14" height="120" rx="7" fill="var(--surface)" stroke="${WH_GRAY}" stroke-width="1.6" data-tip="${esc('温度计：测量水温上升。')}"/>`;
 s+=`<rect x="249" y="236" width="8" height="56" rx="4" fill="${WH_RED}" opacity=".8"/>`+whArrow(268,260,296,210,WH_RED,2.2,'水温上升。');
 /* 右侧绝热过程卡 */
 s+=`<rect x="420" y="150" width="206" height="240" rx="15" fill="var(--surface1)" stroke="${WH_CYAN}" stroke-width="2.4"/>`;
 s+=whT(523,180,'绝热过程','th','middle','本节第一个关键概念。');
 s+=whT(523,218,'系统不从外界吸热','tm')+whT(523,246,'也不向外界放热','tm');
 s+=whT(523,282,'这样的过程','ts')+whT(523,306,'叫作绝热过程','ts');
 s+=whT(523,352,'adiabatic process','tiny');
 s+=`<rect x="92" y="420" width="496" height="72" rx="14" fill="var(--surface1)" stroke="${WH_GREEN}" stroke-width="2.2"/>`;
 s+=whT(340,442,'多次实验：重物质量、下落高度各不相同','tm');
 s+=whT(340,468,'但只要重力做功相同，水温上升的数值都相同','th');
 return s;
}
/* 第3步：焦耳实验2与共同结论 */
function whJoule2Svg(){
 let s=whT(340,43,'焦耳实验二：重物带动发电机，电流的热效应给水加热（图 3.1-2）','th');
 /* 链条：重物→发电机→电阻丝→液体 */
 s+=`<rect x="66" y="120" width="120" height="92" rx="13" fill="var(--surface1)" stroke="${WH_BROWN}" stroke-width="2.2" data-tip="${esc('正在下降的重物。')}"/>`;
 s+=whT(126,152,'下降重物','th')+whT(126,182,'重力做功','tm');
 s+=whArrow(190,166,238,166,WH_GRAY,3,'重物下落带动发电机转动。');
 s+=`<rect x="242" y="120" width="120" height="92" rx="13" fill="var(--surface1)" stroke="${WH_PUR}" stroke-width="2.2" data-tip="${esc('发电机：机械能转化为电能。')}"/>`;
 s+=whT(302,152,'发电机','th')+whT(302,182,'产生电流','tm');
 s+=whArrow(366,166,414,166,WH_GRAY,3,'电流通过浸在液体中的电阻丝。');
 /* 容器+电阻丝 */
 s+=`<rect x="418" y="104" width="196" height="180" rx="14" fill="var(--surface1)" stroke="${WH_BROWN}" stroke-width="4" data-tip="${esc('绝热容器中的液体。')}"/>`;
 s+=`<rect x="430" y="150" width="172" height="122" fill="${WH_BLUE}" opacity=".16"/>`;
 s+=`<path d="M450 200 q12 -18 24 0 q12 18 24 0 q12 -18 24 0 q12 18 24 0 q12 -18 24 0" fill="none" stroke="${WH_RED}" stroke-width="3.4" data-tip="${esc('浸在液体中的电阻丝：电流的热效应给液体加热。')}"/>`;
 s+=whT(516,248,'液体温度上升','tm');
 s+=whT(516,120,'绝热容器','ts');
 /* 结论区 */
 s+=`<rect x="72" y="316" width="260" height="160" rx="15" fill="var(--surface1)" stroke="${WH_GREEN}" stroke-width="2.2"/>`;
 s+=whT(202,344,'实验二结论','th');
 s+=whT(202,376,'不管电流或大或小','tm')+whT(202,402,'通电时间或长或短','tm');
 s+=whT(202,436,'只要电功相等 → 温升相同','th','middle','同一个系统、过程绝热。');
 s+=`<rect x="356" y="316" width="260" height="160" rx="15" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.4"/>`;
 s+=whT(486,344,'两个实验合起来','th');
 s+=whT(486,376,'搅拌做功 或 电流做功','tm')+whT(486,402,'方式完全不同','tm');
 s+=whT(486,436,'但做功相同 → 状态变化相同','th','middle','焦耳的核心发现。');
 return s;
}
/* 第4步：从功到内能 */
function whEnergyConceptSvg(){
 let s=whT(340,43,'绝热做功只由始末状态决定 → 系统必定存在一个由状态决定的能量','th');
 /* 左：重力势能类比 */
 s+=`<rect x="60" y="96" width="270" height="270" rx="15" fill="var(--surface1)" stroke="${WH_BLUE}" stroke-width="2"/>`;
 s+=whT(195,124,'力学中的类比','th');
 s+=whCircle(112,180,10,WH_BROWN,'var(--surface)','物体在起点位置。')+whCircle(112,320,10,WH_BROWN,'var(--surface)','物体在终点位置。');
 s+=`<path d="M122 186 C170 220 170 280 122 314" fill="none" stroke="${WH_BLUE}" stroke-width="2.6" stroke-dasharray="6 5" data-tip="${esc('路径一：曲线下落。')}"/>`;
 s+=whLine(102,186,102,314,WH_GREEN,2.6,true,.9,'路径二：直线下落。')+whHead(102,314,Math.PI/2,WH_GREEN,6)+whHead(122,314,Math.PI/2,WH_BLUE,6);
 s+=whT(195,210,'重力做功','tm')+whT(195,236,'只由起点终点决定','tm')+whT(195,262,'与路径无关','tm');
 s+=whT(195,304,'于是认识到','ts')+whT(195,330,'物体具有重力势能','th','middle','重力势能之差等于重力做的功。');
 s+=whT(195,356,'重力势能','ts');
 /* 右：热力学 */
 s+=`<rect x="350" y="96" width="270" height="270" rx="15" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.4"/>`;
 s+=whT(485,124,'热力学系统','th');
 s+=`<rect x="392" y="148" width="90" height="56" rx="12" fill="${WH_BLUE}" opacity=".18" stroke="${WH_BLUE}" stroke-width="2" data-tip="${esc('状态 1：初态。')}"/>`+whT(437,176,'状态 1','th');
 s+=`<rect x="508" y="288" width="90" height="56" rx="12" fill="${WH_RED}" opacity=".18" stroke="${WH_RED}" stroke-width="2" data-tip="${esc('状态 2：末态。')}"/>`+whT(553,316,'状态 2','th');
 s+=`<path d="M470 200 C540 210 570 250 590 282" fill="none" stroke="${WH_PUR}" stroke-width="2.6" stroke-dasharray="6 5" data-tip="${esc('绝热方式一：例如搅拌做功。')}"/>`+whHead(590,282,.9,WH_PUR,6);
 s+=`<path d="M452 206 C480 250 500 266 516 284" fill="none" stroke="${WH_GREEN}" stroke-width="2.6" stroke-dasharray="6 5" data-tip="${esc('绝热方式二：例如电流做功。')}"/>`+whHead(516,284,.8,WH_GREEN,6);
 s+=whT(392,242,'不同绝热方式','ts','start')+whT(392,264,'所需做功相同','tm','start');
 s+=whT(485,360,'必定存在一个状态量：内能','th','middle','内能只依赖系统自身状态。');
 /* 底部 */
 s+=`<rect x="92" y="408" width="496" height="84" rx="14" fill="var(--surface1)" stroke="${WH_PUR}" stroke-width="2.2"/>`;
 s+=whT(340,432,'功是能量变化的量度 → 这个状态量必定是系统的一种能量','tm');
 s+=whT(340,458,'称为系统的内能：与第一章“分子动能＋分子势能的总和”一致','th');
 s+=whT(340,482,'内能是状态量：只由系统状态决定，不关心怎么到达这个状态','ts');
 return s;
}
/* 第5步：ΔU＝W */
function whDeltaWSvg(){
 let s=whT(340,43,'绝热过程中：内能的变化量等于外界对系统所做的功','th');
 /* 状态流程 */
 s+=`<rect x="70" y="110" width="120" height="70" rx="13" fill="${WH_BLUE}" opacity=".16" stroke="${WH_BLUE}" stroke-width="2" data-tip="${esc('初态：内能 U₁。')}"/>`;
 s+=whT(130,138,'状态 1','th')+whT(130,164,'内能 U₁','tm');
 s+=whArrow(196,145,268,145,WH_GRAY,3.2,'绝热过程：系统与外界不交换热量。')+whT(232,126,'绝热','tm');
 s+=`<rect x="274" y="110" width="120" height="70" rx="13" fill="${WH_RED}" opacity=".16" stroke="${WH_RED}" stroke-width="2" data-tip="${esc('末态：内能 U₂。')}"/>`;
 s+=whT(334,138,'状态 2','th')+whT(334,164,'内能 U₂','tm');
 /* 公式卡 */
 s+=`<rect x="428" y="98" width="200" height="96" rx="14" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.6" data-tip="${esc('适用条件：绝热过程。')}"/>`;
 s+=whT(528,128,'ΔU＝U₂－U₁＝W','th');
 s+=whT(528,160,'W 是外界对系统做的功','tm');
 s+=whT(528,182,'条件：绝热过程','tiny');
 /* 两个方向 */
 s+=whBox(70,240,266,150,'外界对系统做功（W＞0）','系统内能增加：引火仪气体被压缩',WH_GREEN,'做功方向之一。');
 s+=whBox(344,240,266,150,'系统对外界做功（W＜0）','系统内能减少：气体膨胀推开瓶塞',WH_ORANGE,'做功方向之二。');
 /* 引火仪解释 */
 s+=`<rect x="70" y="414" width="540" height="84" rx="14" fill="var(--surface1)" stroke="${WH_CYAN}" stroke-width="2.2"/>`;
 s+=whT(340,436,'引火仪解释：压下活塞极快，气体来不及与外界交换热量 → 可看作绝热过程','tm');
 s+=whT(340,462,'外界对气体做功 → 内能增加 → 温度升高 → 达到燃点，硝化棉自燃','th');
 s+=whT(340,484,'“过程极快、来不及换热”是判断准绝热过程的关键','tiny');
 return s;
}
/* 第6步：白雾实验 */
function whMistSvg(){
 let s=whT(340,43,'做一做：瓶塞跳出时瓶内出现白雾——气体对外做功，内能减少','th');
 /* 甲：打气 */
 s+=`<rect x="80" y="120" width="200" height="240" rx="16" fill="var(--surface1)" stroke="${WH_GRAY}" stroke-width="2"/>`;
 s+=`<path d="M150 190 L150 330 Q150 344 166 344 L214 344 Q230 344 230 330 L230 190 Z" fill="${WH_CYAN}" opacity=".12" stroke="${WH_CYAN}" stroke-width="2.4" data-tip="${esc('透明塑料瓶，内装少量的水。')}"/>`;
 s+=`<rect x="152" y="300" width="76" height="42" fill="${WH_BLUE}" opacity=".3" data-tip="${esc('瓶内少量的水，使瓶内空气中含有水蒸气。')}"/>`;
 s+=`<rect x="176" y="168" width="28" height="24" rx="5" fill="${WH_BROWN}" opacity=".85" data-tip="${esc('橡胶塞：打孔安装气门嘴。')}"/>`;
 s+=whLine(190,168,190,140,WH_GRAY,4)+whArrow(190,120,190,150,WH_GREEN,3,'向瓶内打气。');
 s+=whT(190,384,'甲：打气，瓶内气压增大','tm');
 /* 乙：塞子跳出 */
 s+=`<rect x="330" y="120" width="200" height="240" rx="16" fill="var(--surface1)" stroke="${WH_GRAY}" stroke-width="2"/>`;
 s+=`<path d="M400 190 L400 330 Q400 344 416 344 L464 344 Q464 344 464 330 L464 190 Z" fill="${WH_CYAN}" opacity=".12" stroke="${WH_CYAN}" stroke-width="2.4"/>`;
 s+=`<rect x="402" y="300" width="60" height="42" fill="${WH_BLUE}" opacity=".3"/>`;
 s+=`<rect x="428" y="120" width="28" height="24" rx="5" fill="${WH_BROWN}" opacity=".85" data-tip="${esc('橡胶塞跳出瓶口。')}"/>`;
 s+=whArrow(442,190,442,148,WH_RED,3,'气体膨胀把塞子推出：系统对外做功。');
 /* 白雾 */
 for(let i=0;i<14;i++){const mx=410+(i*29)%52,my=210+(i*41)%80;s+=whCircle(mx,my,2.6,WH_GRAY,'','雾状小水滴：水蒸气液化形成。',.5)}
 s+=whT(442,264,'瓶内出现白雾','th');
 s+=whT(442,384,'乙：塞子跳出，瓶内出现白雾','tm');
 /* 右解释卡 */
 s+=`<rect x="80" y="416" width="520" height="86" rx="14" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.4"/>`;
 s+=whT(340,438,'推理链：气体迅速膨胀 → 系统对外做功（绝热，W＜0）→ 内能迅速减少','tm');
 s+=whT(340,464,'→ 温度迅速下降 → 瓶内水蒸气液化成雾状小水滴','th');
 s+=whT(340,486,'白雾不是气体本身，是降温后液化的小水滴','tiny');
 return s;
}
/* 第7步：传热与 ΔU＝Q */
function whHeatSvg(){
 let s=whT(340,43,'单纯传热也能改变系统的状态：内能变化量等于传递的热量','th');
 /* 两物体接触 */
 s+=`<rect x="96" y="140" width="180" height="150" rx="14" fill="${WH_RED}" opacity=".24" stroke="${WH_RED}" stroke-width="2.4" data-tip="${esc('温度高的物体 A。')}"/>`;
 s+=whT(186,178,'物体 A','th')+whT(186,206,'温度高','tm');
 s+=`<rect x="276" y="140" width="180" height="150" rx="14" fill="${WH_BLUE}" opacity=".2" stroke="${WH_BLUE}" stroke-width="2.4" data-tip="${esc('温度低的物体 B。')}"/>`;
 s+=whT(366,178,'物体 B','th')+whT(366,206,'温度低','tm');
 s+=whArrow(210,252,340,252,WH_RED,3.6,'热从高温物体 A 传到低温物体 B。');
 s+=whT(276,236,'热','th');
 s+=whT(186,262,'降温','tm')+whT(366,262,'升温','tm');
 /* 公式卡 */
 s+=`<rect x="486" y="140" width="140" height="150" rx="14" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.6" data-tip="${esc('适用条件：单纯的传热过程，不做功。')}"/>`;
 s+=whT(556,176,'ΔU＝Q','th');
 s+=whT(556,208,'Q 是外界向系统','ts')+whT(556,230,'传递的热量','ts');
 s+=whT(556,262,'条件：单纯传热','tiny');
 /* 例子 */
 s+=`<rect x="80" y="330" width="256" height="130" rx="14" fill="var(--surface1)" stroke="${WH_GREEN}" stroke-width="2.2"/>`;
 s+=whT(208,356,'吸热例子（教材练习）','th');
 s+=whT(208,386,'壶里的水被加热温度升高','tm')+whT(208,412,'从外界吸收热量，内能增加','tm');
 s+=whT(208,440,'Q＞0 → ΔU＞0','ts');
 s+=`<rect x="360" y="330" width="256" height="130" rx="14" fill="var(--surface1)" stroke="${WH_BLUE}" stroke-width="2.2"/>`;
 s+=whT(488,356,'放热例子（教材练习）','th');
 s+=whT(488,386,'烧红的铁棒逐渐冷却','tm')+whT(488,412,'向外界放出热量，内能减少','tm');
 s+=whT(488,440,'Q＜0 → ΔU＜0','ts');
 s+=whT(340,500,'热量是在单纯的传热过程中系统内能变化的量度','th');
 return s;
}
/* 第8步：热量是过程量 */
function whProcessQuantitySvg(){
 let s=whT(340,43,'底线：热量是过程量——不能说物体“含有”多少热量','th');
 /* 正确/错误对比 */
 s+=`<rect x="66" y="102" width="270" height="180" rx="15" fill="var(--surface1)" stroke="${WH_GREEN}" stroke-width="2.6"/>`;
 s+=whT(201,132,'✓ 正确的说法','th','middle','教材边注认可的表述。');
 s+=whT(201,172,'“某一过程中物体','tm')+whT(201,198,'吸收或放出了多少热量”','tm');
 s+=whT(201,238,'热量只在涉及能量转移时','ts')+whT(201,262,'才有意义','ts');
 s+=`<rect x="350" y="102" width="270" height="180" rx="15" fill="var(--surface1)" stroke="${WH_RED}" stroke-width="2.6"/>`;
 s+=whT(485,132,'✗ 错误的说法','th','middle','教材明确禁止的表述。');
 s+=whT(485,172,'“物体具有（含有）','tm')+whT(485,198,'多少热量”','tm');
 s+=whT(485,238,'“这杯水热量多','ts')+whT(485,262,'那杯冷水热量少”','ts');
 /* 状态量 vs 过程量 */
 s+=`<rect x="66" y="316" width="270" height="150" rx="15" fill="var(--surface1)" stroke="${WH_BLUE}" stroke-width="2.2"/>`;
 s+=whT(201,344,'内能：状态量','th');
 s+=whT(201,374,'物体在某一状态下','tm')+whT(201,400,'确实具有内能','tm');
 s+=whT(201,434,'可以说“物体的内能”','ts');
 s+=`<rect x="350" y="316" width="270" height="150" rx="15" fill="var(--surface1)" stroke="${WH_ORANGE}" stroke-width="2.2"/>`;
 s+=whT(485,344,'热量：过程量','th');
 s+=whT(485,374,'只有发生传热过程','tm')+whT(485,400,'才谈得上热量','tm');
 s+=whT(485,434,'功也一样：过程量','ts');
 s+=`<rect x="92" y="488" width="496" height="0" rx="0" fill="none"/>`;
 s+=whT(340,500,'记忆锚点：内能是“账户余额”，功和热量是“转账记录”——这是帮助理解的类比，不是严格定义','tm');
 return s;
}
/* 第9步：等效但本质不同 */
function whEquivalentSvg(){
 let s=whT(340,43,'做功和传热在改变内能上等效，但本质不同','th');
 /* 左：做功 */
 s+=`<rect x="60" y="100" width="270" height="240" rx="15" fill="var(--surface1)" stroke="${WH_PUR}" stroke-width="2.4"/>`;
 s+=whT(195,130,'做功：能量转化','th');
 s+=`<rect x="86" y="156" width="100" height="52" rx="11" fill="${WH_BROWN}" opacity=".2" stroke="${WH_BROWN}" stroke-width="1.8" data-tip="${esc('机械能：重物下落。')}"/>`+whT(136,182,'机械能','tm');
 s+=`<rect x="206" y="156" width="100" height="52" rx="11" fill="${WH_PUR}" opacity=".18" stroke="${WH_PUR}" stroke-width="1.8" data-tip="${esc('电能：电流通过电阻丝。')}"/>`+whT(256,182,'电能','tm');
 s+=whArrow(136,212,172,254,WH_GRAY,2.8)+whArrow(256,212,224,254,WH_GRAY,2.8);
 s+=`<rect x="148" y="256" width="96" height="52" rx="11" fill="${WH_RED}" opacity=".2" stroke="${WH_RED}" stroke-width="2" data-tip="${esc('其他形式的能转化为系统的内能。')}"/>`+whT(196,282,'内能','th');
 s+=whT(195,326,'能量形式发生了改变','tm');
 /* 右：传热 */
 s+=`<rect x="350" y="100" width="270" height="240" rx="15" fill="var(--surface1)" stroke="${WH_ORANGE}" stroke-width="2.4"/>`;
 s+=whT(485,130,'传热：能量转移','th');
 s+=`<rect x="376" y="156" width="100" height="52" rx="11" fill="${WH_RED}" opacity=".24" stroke="${WH_RED}" stroke-width="1.8" data-tip="${esc('高温物体的内能。')}"/>`+whT(426,182,'高温物体','tm');
 s+=whArrow(480,182,514,182,WH_RED,3,'内能从高温物体转移到低温物体，形式不变。');
 s+=`<rect x="520" y="156" width="100" height="52" rx="11" fill="${WH_BLUE}" opacity=".2" stroke="${WH_BLUE}" stroke-width="1.8" data-tip="${esc('低温物体得到内能。')}"/>`+whT(570,182,'低温物体','tm');
 s+=whT(485,244,'转移前后都是内能','tm')+whT(485,272,'能量形式没有改变','tm');
 s+=whT(485,326,'只是“搬家”，不是“变身”','ts');
 /* 中间等效 */
 s+=`<rect x="92" y="376" width="496" height="110" rx="14" fill="var(--surface1)" stroke="${WH_GREEN}" stroke-width="2.6"/>`;
 s+=whT(340,402,'等效的含义：都能使系统从状态 1 变到状态 2','th');
 s+=whT(340,430,'焦耳实验：搅拌做功与电流做功，功相同则状态变化相同','tm');
 s+=whT(340,456,'传热也能达到同样的状态变化——单看结果，分不清走的是哪条途径','tm');
 s+=whT(340,478,'但过程本质可分清：做功＝转化，传热＝转移','ts');
 return s;
}
/* 第10步：总结 */
function whSummarySvg(){
 let s=whT(340,43,'本节主线：两条途径改变内能，一条底线守住概念','th');
 const cards=[
 [165,140,'焦耳实验','绝热做功只由始末状态决定',WH_BROWN,'与做功方式无关 → 内能是状态量'],
 [515,140,'ΔU＝W（绝热）','外界做功内能增加；对外做功内能减少',WH_GREEN,'引火仪升温、瓶塞白雾降温'],
 [165,306,'ΔU＝Q（单纯传热）','热量是内能变化的量度',WH_RED,'吸热内能增加、放热内能减少'],
 [515,306,'等效但本质不同','做功＝能量转化；传热＝能量转移',WH_PUR,'底线：不能说物体含有热量']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+whT(x,y-38,a,'th')+whT(x,y-8,b,'tm')+whT(x,y+28,c,'ts')});
 s+=`<rect x="86" y="410" width="508" height="90" rx="14" fill="var(--surface1)" stroke="${WH_CYAN}" stroke-width="2"/>`;
 s+=whT(340,432,'两条途径：绝热做功 ΔU＝W；单纯传热 ΔU＝Q','tm');
 s+=whT(340,456,'若做功和传热同时发生会怎样？——下一节“热力学第一定律”','th');
 s+=whT(340,480,'练习答案备查：铅弹升温 123℃；壶水吸热内能增加、铁棒放热内能减少','tiny');
 return s;
}

chapter('1 · 焦耳的实验');
step(10,'在空气压缩引火仪底部放少量硝化棉，迅速压下筒中的活塞，可以观察到硝化棉燃烧的火苗。没有点火、没有加热，筒底的硝化棉为什么会被点燃？19 世纪 30 年代，人们逐渐认识到：要使系统的热力学状态发生变化，既可以向它传热，也可以对它做功。从 1840 年开始，英国物理学家焦耳用多种多样的实验精确测定做功和传热对系统状态的影响，为热力学第一定律和能量守恒定律的建立奠定了实验基础。本节就沿着焦耳的实验走下去。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'intro1',whSvg(whIntroSvg(),'引火仪问题取自教材本节“问题”栏目。',{tag:'intro'}),.07,.57);
 whPut(S,u,'intro1c',whCard(340,536,600,42,['没有火源，迅速压下活塞，硝化棉却燃烧了','改变系统状态有两条途径：传热 与 做功'],'教材“问题”栏目。',{stroke:WH_CYAN,bold:true}),.7,.95);
});
step(10,'焦耳的第一个代表性实验：用绝热性能良好的材料制作容器，容器中安装叶片组成的搅拌器。重物下落时带动叶片转动，搅拌容器中的水，水由于摩擦而温度上升。注意这个过程中系统不从外界吸热、也不向外界放热——这样的过程叫作绝热过程。焦耳多次实验发现：尽管各次悬挂重物的质量不同、下落高度也不一样，但只要重力所做的功相同，容器内水温上升的数值都是相同的，即系统状态的变化相同。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'joule2',whSvg(whJoule1Svg(),'实验装置按教材图 3.1-1 核对；结构为示意。',{tag:'joule-exp1'}),.07,.57);
 whPut(S,u,'joule2c',whCard(340,536,600,42,['绝热过程：系统不吸热也不放热','重物质量、高度各不同，但做功相同 → 温升相同'],'焦耳实验一结论。',{stroke:WH_GREEN,bold:true}),.7,.95);
});
step(10,'第二个实验换一种做功方式：让正在下降的重物带动发电机发电，电流通过浸在液体中的电阻丝，由电流的热效应给液体加热，使液体温度上升。多次实验表明：对同一个系统，只要过程是绝热的，不管通过电阻丝的电流或大或小、通电时间或长或短，只要所做的电功相等，系统温度上升的数值就相同。两个实验合起来看：搅拌做功和电流做功，方式完全不同，但只要做功数量相同，系统状态的变化就相同。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'joule3',whSvg(whJoule2Svg(),'实验装置按教材图 3.1-2 核对；结构为示意。',{tag:'joule-exp2'}),.07,.57);
 whPut(S,u,'joule3c',whCard(340,536,600,42,['电流大小、通电时间不影响结论，只看电功','做功方式不同，做功相同 → 状态变化相同'],'焦耳实验二结论。',{stroke:WH_GREEN,bold:true}),.7,.95);
});
step(10,'焦耳的实验表明：在各种不同的绝热过程中，如果使系统从状态 1 变为状态 2，所需外界做功的数量是相同的——做功的数量只由始末两个状态决定，与做功的方式无关。这个结论很像力学中的重力做功：重力做功只由起点和终点决定、与路径无关，于是人们认识到物体具有重力势能。同样道理：任何一个热力学系统必定存在一个只依赖于系统自身状态的物理量，它在两个状态间的差别与绝热过程外界对系统做的功相联系。鉴于功是能量变化的量度，这个物理量必定是系统的一种能量——称为系统的内能。这与第一章“所有分子热运动动能和分子间相互作用势能的总和”是一致的。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'concept4',whSvg(whEnergyConceptSvg(),'重力势能类比与内能概念建立按教材正文。',{tag:'concept'}),.07,.57);
 whPut(S,u,'concept4c',whCard(340,536,600,42,['绝热做功只由始末状态决定 → 存在状态量“内能”','内能与第一章分子动能＋分子势能的总和一致'],'内能概念建立。',{stroke:WH_RED,bold:true}),.7,.95);
});
chapter('2 · 功与内能');
step(10,'在绝热过程中，当系统从状态 1 达到状态 2 时，内能的变化量 ΔU＝U₂－U₁ 就等于外界对系统所做的功 W，即 ΔU＝W。方向要分清：外界对系统做功，系统的内能增加；系统对外做功，系统的内能减少。引火仪之谜现在可以解开了：迅速压下活塞时过程极快，气体与外界来不及交换热量，可看作绝热过程；外界对气体做功，气体内能增加、温度升高，当温度达到硝化棉的燃点时，硝化棉自燃。一般来说，状态变化发生得极快、经历时间很短的过程，若不计传递的热，都可以看成绝热过程。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'deltaW5',whSvg(whDeltaWSvg(),'ΔU＝W 的条件是绝热过程；引火仪解释按教材正文。',{tag:'delta-w'}),.07,.57);
 whPut(S,u,'deltaW5c',whCard(340,536,600,42,['绝热过程：ΔU＝W，外界做功内能增加、对外做功内能减少','引火仪：快速压缩 ≈ 绝热，做功升温点燃硝化棉'],'本节核心公式一。',{stroke:WH_GREEN,bold:true}),.7,.95);
});
step(10,'反过来，系统对外做功时内能减少。教材“做一做”实验：取一个透明塑料瓶，注入少量的水，橡胶塞打孔装上气门嘴后塞紧瓶口，向瓶内打气。当橡胶塞跳出时，瓶内出现白雾。以瓶内气体为研究对象：塞子跳出后气体迅速膨胀，系统对外做功，因此气体的内能迅速减少、温度迅速下降，瓶内水蒸气液化成大量雾状小水滴——这就是白雾。白雾不是气体本身，而是降温后液化的小水滴。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'mist6',whSvg(whMistSvg(),'白雾实验按教材“做一做”图 3.1-4 及解释核对。',{tag:'mist'}),.07,.57);
 whPut(S,u,'mist6c',whCard(340,536,600,42,['气体膨胀对外做功 → 内能减少 → 温度下降','水蒸气液化成雾状小水滴——白雾是降温的证据'],'教材“做一做”。',{stroke:WH_RED,bold:true}),.7,.95);
});
chapter('3 · 热与内能');
step(10,'再看另一条途径。两个温度不同的物体 A、B 相互接触时，温度高的物体 A 要降温，温度低的物体 B 要升温，我们说热从高温物体 A 传到了低温物体 B。外界对系统做功可以改变系统的热力学状态，而单纯地对系统传热也能改变系统的热力学状态。所以，热量是在单纯的传热过程中系统内能变化的量度：当系统从状态 1 经过单纯的传热达到状态 2 时，内能的变化量 ΔU＝U₂－U₁ 就等于外界向系统传递的热量 Q，即 ΔU＝Q。教材练习的例子：壶里的水被加热温度升高，是从外界吸收热量、内能增加；烧红的铁棒逐渐冷却，是向外界放出热量、内能减少。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'heat7',whSvg(whHeatSvg(),'传热方向、ΔU＝Q 与练习例子按教材正文及习题答案核对。',{tag:'heat'}),.07,.57);
 whPut(S,u,'heat7c',whCard(340,536,600,42,['单纯传热：ΔU＝Q，热从高温物体传到低温物体','吸热内能增加（壶水升温）；放热内能减少（铁棒冷却）'],'本节核心公式二。',{stroke:WH_RED,bold:true}),.7,.95);
});
step(10,'这里有一条必须守住的底线：像做功一样，热量的概念只有在涉及能量的转移时才有意义。我们不能说物体具有多少热量，只能说某一过程中物体吸收或放出了多少热量。换句话说：内能是状态量——物体在某一状态下确实具有内能；而热量是过程量——只有发生传热过程才谈得上热量，它和功一样，都是过程中才有的量。“这杯水含有的热量多”是错误说法，正确说法是“这杯水降温时放出了多少热量”。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'procq8',whSvg(whProcessQuantitySvg(),'热量是过程量按教材边注原文核对。',{tag:'process-quantity'}),.07,.57);
 whPut(S,u,'procq8c',whCard(340,536,600,42,['底线：不能说物体“含有”热量——热量是过程量','只能说某一过程中吸收或放出了多少热量'],'本节最重要底线。',{stroke:WH_RED,bold:true}),.7,.95);
});
step(10,'做功和传热都能引起系统内能的改变，在这个效果上它们是等效的——焦耳实验早就暗示了这一点：搅拌做功与电流做功，功相同则状态变化相同；传热也能让系统达到同样的末态，单看结果甚至分不清走的是哪条途径。但它们还是有区别的：做功时，内能与其他形式的能发生转化——机械能、电能变成内能，能量形式改变了；而传热只是不同物体（或一个物体的不同部分）之间内能的转移，转移前后都是内能，能量形式没有改变。教材练习答案也印证了这一点：图 3.1-1 中是机械能转化为系统的内能，图 3.1-2 中是机械能先转化为电能、电能再转化为系统的内能。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'equiv9',whSvg(whEquivalentSvg(),'转化与转移的区别按教材正文；能量转化方向按习题答案核对。',{tag:'equivalent'}),.07,.57);
 whPut(S,u,'equiv9c',whCard(340,536,600,42,['等效：都能改变内能；本质：做功＝转化，传热＝转移','搅拌：机械能→内能；发电加热：机械能→电能→内能'],'按教材与习题答案。',{stroke:WH_PUR,bold:true}),.7,.95);
});
step(10,'收束全节：焦耳的实验表明，绝热过程中做功只由始末两个状态决定、与方式无关，由此认识到系统具有内能。绝热过程中 ΔU＝W：外界对系统做功内能增加（引火仪压燃硝化棉），系统对外做功内能减少（瓶塞跳出出现白雾）；单纯传热过程中 ΔU＝Q，热量是内能变化的量度。底线是热量为过程量——不能说物体含有热量，只能说过程中吸收或放出了多少热量。做功和传热在改变内能上等效，但本质不同：做功是能量的转化，传热是能量的转移。如果做功和传热同时发生，内能变化该怎样计算？这正是下一节“热力学第一定律”要回答的问题。',(S,u)=>{
 whWipe(S,u);whPut(S,u,'sum10',whSvg(whSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 whPut(S,u,'sum10c',whCard(340,540,600,42,['绝热 ΔU＝W；单纯传热 ΔU＝Q；热量是过程量','下一节：热力学第一定律 ΔU＝Q＋W'],'收束全节。',{stroke:WH_BLUE,bold:true}),.7,.95);
});

/* 液体 · 分步导览。教材底线：表面层分子稀疏→分子间距离 r 略大于 r0→引力→表面收缩趋势，方向不能反；浸润液体在细管中上升、不浸润液体下降，管越细越明显；浸润与否取决于液体和固体两者。 */
const LQ_RED='#dc2626',LQ_ORANGE='#f97316',LQ_GREEN='#059669',LQ_CYAN='#0891b2',LQ_BLUE='#2563eb',LQ_PUR='#7c3aed',LQ_GRAY='#64748b',LQ_WATER='#38bdf8',LQ_HG='#94a3b8';
registerType('lqSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('lqCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function lqT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function lqLine(x1,y1,x2,y2,color=LQ_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function lqHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function lqArrow(x1,y1,x2,y2,color=LQ_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+lqHead(x2,y2,Math.atan2(dy,dx),color,7)}
function lqCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function lqWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function lqPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function lqSvg(html,tip='',extra={}){return{type:'lqSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function lqCard(x,y,w,h,rows,tip='',extra={}){return{type:'lqCard',x,y,w,h,rows,tip,...extra}}
function lqBox(x,y,w,h,title,body,color,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="${color}" stroke-width="2.1"${tip?` data-tip="${esc(tip)}"`:''}/>`+lqT(x+w/2,y+26,title,'th')+lqT(x+w/2,y+56,body,'tm')}
function lqDrop(cx,cy,s,color=LQ_WATER,tip=''){
 return `<path d="M${cx} ${cy-s} C${cx+s*.72} ${cy-s*.05} ${cx+s*.62} ${cy+s*.72} ${cx} ${cy+s*.72} C${cx-s*.62} ${cy+s*.72} ${cx-s*.72} ${cy-s*.05} ${cx} ${cy-s} Z" fill="${color}" opacity=".5" stroke="${color}" stroke-width="2"${tip?` data-tip="${esc(tip)}"`:''}/>`;
}
/* 铁丝环+肥皂膜 */
function lqRing(cx,cy,r,filmSides,tip=''){
 /* filmSides: 'both' 整膜 / 'right' 只剩右侧 / 'loopOut' 线圈外有膜圈内破 */
 let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LQ_GRAY}" stroke-width="4" data-tip="${esc('铁丝环。')}"/>`;
 if(filmSides==='both')s+=`<circle cx="${cx}" cy="${cy}" r="${r-3}" fill="${LQ_WATER}" opacity=".16" data-tip="${esc(tip||'环上布满肥皂液薄膜。')}"/>`;
 if(filmSides==='right')s+=`<path d="M${cx} ${cy-r+3} A${r-3} ${r-3} 0 0 1 ${cx} ${cy+r-3} Z" fill="${LQ_WATER}" opacity=".18" data-tip="${esc('只剩右侧肥皂膜，左侧薄膜已被刺破。')}"/>`;
 if(filmSides==='loopOut')s+=`<path d="M${cx-r+3} ${cy} A${r-3} ${r-3} 0 1 1 ${cx+r-3} ${cy} A${r-3} ${r-3} 0 1 1 ${cx-r+3} ${cy} Z" fill="${LQ_WATER}" opacity=".18" fill-rule="evenodd" data-tip="${esc('棉线圈里的薄膜已被刺破，只剩线圈外的肥皂膜。')}"/>`;
 return s;
}

/* 第1步：引入 */
function lqIntroSvg(){
 let s=lqT(340,43,'杯子里加满水，曲别针一枚一枚放进去，水却不溢出（教材“问题”）','th');
 /* 水杯 */
 s+=`<path d="M120 150 L136 330 L264 330 L280 150" fill="none" stroke="${LQ_GRAY}" stroke-width="3" data-tip="${esc('盛满清水的杯子。')}"/>`;
 s+=`<path d="M127 200 L264 200 L258 322 L142 322 Z" fill="${LQ_WATER}" opacity=".3" data-tip="${esc('水面已高出杯口一点，却没有溢出：表面像被一层“皮”兜住。')}"/>`;
 s+=`<path d="M126 200 q5 -16 34 -16 q44 -8 104 0 q5 16 -2 16" fill="${LQ_WATER}" opacity=".45" stroke="${LQ_CYAN}" stroke-width="1.6" data-tip="${esc('水面微微凸起高过杯口，是表面张力收缩趋势的表现。')}"/>`;
 for(const[cx,cy,an]of[[185,255,-.5],[215,285,.4],[200,235,1.2]])s+=`<g transform="translate(${cx} ${cy}) rotate(${an*40})"><rect x="-13" y="-4" width="26" height="8" rx="4" fill="none" stroke="${LQ_GRAY}" stroke-width="2.4"/><rect x="-7" y="-4" width="14" height="8" rx="4" fill="none" stroke="${LQ_GRAY}" stroke-width="1.6"/></g>`;
 s+=lqT(200,356,'杯中曲别针','tm')+lqT(200,380,'水满到杯口之上仍不溢出','ts');
 /* 水黾 */
 s+=lqLine(400,238,640,238,LQ_CYAN,3,false,.8,'水面。')+lqT(632,222,'水面','tiny','end');
 s+=`<ellipse cx="520" cy="232" rx="17" ry="6.5" fill="${LQ_GRAY}" data-tip="${esc('水黾可以停在水面上（教材图 2.5-1）。')}"/>`;
 for(const[dx,dy]of[[-30,4],[-10,7],[10,7],[30,4],[-20,-2],[20,-2]])s+=lqLine(520+dy*1.2,232,520+dx,238+Math.abs(dx)*.06,LQ_GRAY,1.8);
 for(const dx of[-26,-8,10,28])s+=`<path d="M${516+dx} 238 q6 6 12 0" fill="none" stroke="${LQ_CYAN}" stroke-width="1.6" data-tip="${esc('水黾脚下的水面微微下陷：表面像绷紧的膜一样托住它。')}"/>`;
 s+=lqT(520,268,'水黾停在水面','tm')+lqT(520,292,'脚边水面微微下陷','ts');
 /* 露珠 */
 s+=lqLine(400,392,640,392,LQ_GREEN,3,false,.85,'叶面。')+lqT(632,376,'叶面','tiny','end');
 s+=lqDrop(470,368,26,LQ_WATER,'叶面上的露珠呈球形（教材原文举例）。');
 s+=`<ellipse cx="575" cy="384" rx="30" ry="14" fill="${LQ_WATER}" opacity=".5" stroke="${LQ_WATER}" stroke-width="2" data-tip="${esc('荷叶上的露珠常呈扁平球形——重力使它略微压扁。')}"/>`;
 s+=lqT(520,428,'露珠呈球形或扁平球形','tm');
 s+=`<rect x="86" y="448" width="508" height="62" rx="15" fill="var(--surface1)" stroke="${LQ_CYAN}" stroke-width="2"/>`;
 s+=lqT(340,470,'这些现象说明：液体表面可能具有与内部不同的性质','th');
 s+=lqT(340,494,'本节先看实验，再走进表面层的微观世界','tm');
 return s;
}
/* 第2步：肥皂膜实验 1（棉线甲乙） */
function lqSoap1Svg(){
 let s=lqT(340,43,'实验：刺破棉线一侧的肥皂膜，另一侧膜立即收缩，把松弛的棉线绷紧','th');
 /* 甲：膜完整，棉线松弛 */
 s+=lqT(185,90,'甲 · 膜完整时','th');
 s+=lqRing(185,240,110,'both','把棉线两端系在铁丝环两侧，环上布满肥皂膜，棉线略为松弛（教材图 2.5-2 甲）。');
 s+=`<path d="M185 132 q-34 108 0 216" fill="none" stroke="${LQ_ORANGE}" stroke-width="3.4" data-tip="${esc('细棉线两端分别系在铁丝环两侧，处于略为松弛的状态。')}"/>`;
 s+=lqT(185,378,'棉线松弛，两侧膜互相平衡','tm');
 /* 乙：刺破左侧，右膜收缩 */
 s+=lqT(495,90,'乙 · 刺破左侧后','th');
 s+=lqRing(495,240,110,'right');
 s+=`<path d="M495 132 q78 108 0 216" fill="none" stroke="${LQ_ORANGE}" stroke-width="3.4" data-tip="${esc('另一半肥皂膜立即收缩，把松弛的棉线绷紧。')}"/>`;
 s+=lqArrow(432,240,548,240,LQ_RED,3.2,'肥皂膜始终向着膜所在的一侧收缩。');
 s+=lqT(495,214,'×','th','middle','刺破点：左侧薄膜消失。');
 s+=lqT(495,378,'右膜收缩，把棉线向膜一侧绷紧','tm');
 s+=`<rect x="86" y="420" width="508" height="80" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.2"/>`;
 s+=lqT(340,444,'观察结论：膜总是向着尚存薄膜的一侧收缩','th');
 s+=lqT(340,472,'液体的表面具有收缩趋势','th');
 s+=lqT(340,496,'收缩的是“膜自己的面积”，不是谁用线拉它','ts');
 return s;
}
/* 第3步：肥皂膜实验 2（棉线圈丙丁） */
function lqSoap2Svg(){
 let s=lqT(340,43,'实验：刺破棉线圈里的薄膜，圈外的膜收缩，把棉线圈拉成圆形','th');
 s+=lqT(185,90,'丙 · 膜完整时','th');
 s+=lqRing(185,240,110,'both','棉线圈系在铁丝环上，环上布满肥皂膜，棉线圈松弛（教材图 2.5-2 丙）。');
 s+=`<path d="M185 240 m-38 0 q4 -34 40 -30 q38 -4 34 30 q34 4 0 34 q4 34 -36 30 q-40 4 -38 -34 q-34 -4 0 -30 Z" fill="none" stroke="${LQ_ORANGE}" stroke-width="3.2" data-tip="${esc('松弛的棉线圈，形状不规则。')}"/>`;
 s+=lqT(185,378,'棉线圈松弛、形状不规则','tm');
 s+=lqT(495,90,'丁 · 刺破圈内薄膜后','th');
 s+=lqRing(495,240,110,'loopOut');
 s+=`<circle cx="495" cy="240" r="52" fill="none" stroke="${LQ_ORANGE}" stroke-width="3.4" data-tip="${esc('棉线圈被拉成圆形。')}"/>`;
 for(let a=0;a<8;a++){const an=a*Math.PI/4+0.3;s+=lqArrow(495+Math.cos(an)*52,240+Math.sin(an)*52,495+Math.cos(an)*86,240+Math.sin(an)*86,LQ_RED,2.4,a?'':'圈外肥皂膜沿各个方向均匀收缩，把棉线圈向外拉。')}
 s+=lqT(495,240,'×','th','middle','刺破点：圈里的薄膜消失。');
 s+=lqT(495,378,'圈外膜收缩，棉线圈被拉成圆形','tm');
 s+=`<rect x="86" y="420" width="508" height="80" rx="14" fill="var(--surface1)" stroke="${LQ_PUR}" stroke-width="2.2"/>`;
 s+=lqT(340,444,'周长一定时，圆围成的面积最大','tm');
 s+=lqT(340,470,'圈内面积最大 ⇔ 尚存肥皂膜的面积收缩到最小','th');
 s+=lqT(340,494,'这再次说明：液体表面有收缩到最小的趋势','th');
 return s;
}
/* 第4步：微观解释（底线步骤） */
function lqMicroSvg(){
 let s=lqT(340,43,'为什么收缩？表面层分子比内部稀疏，分子间表现为引力','th');
 /* 液体内部 */
 s+=`<rect x="60" y="86" width="270" height="300" rx="15" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2"/>`;
 s+=lqT(195,112,'液体内部','th')+lqT(195,138,'分子间平均距离 r 略小于 r₀','tm');
 const inner=[];
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)inner.push([105+i*45+(j%2)*8,168+j*56]);
 inner.forEach((p,i)=>inner.slice(i+1).forEach(q=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<62){s+=lqLine(p[0],p[1],q[0],q[1],LQ_GRAY,1,false,.4);s+=lqArrow(p[0]+(q[0]-p[0])*.32,p[1]+(q[1]-p[1])*.32,p[0]+(q[0]-p[0])*.12,p[1]+(q[1]-p[1])*.12,LQ_BLUE,2,i?'':'距离略小于 r₀ 时分子相互推斥：表现为斥力。');s+=lqArrow(q[0]-(q[0]-p[0])*.32,q[1]-(q[1]-p[1])*.32,q[0]-(q[0]-p[0])*.12,q[1]-(q[1]-p[1])*.12,LQ_BLUE,2)}}));
 inner.forEach(p=>s+=lqCircle(p[0],p[1],9,LQ_BLUE,'var(--surface)','液体内部的分子。'));
 s+=lqT(195,364,'分子较密，作用力表现为斥力','tm');
 /* 表面层 */
 s+=`<rect x="360" y="86" width="270" height="300" rx="15" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2"/>`;
 s+=lqT(495,112,'表面层','th')+lqT(495,138,'与气体接触的薄层，分子稀疏','tm');
 s+=lqLine(378,176,612,176,LQ_CYAN,2.4,true,.9,'液体表面：上方是气体。')+lqT(604,162,'气体','tiny','end');
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)s+=lqCircle(408+i*56+(j%2)*10,268+j*40,8.5,LQ_BLUE,'var(--surface)','表面层以下的液体内部，分子仍然较密。');
 const surf=[[408,210],[486,200],[566,214]];
 s+=lqLine(surf[0][0],surf[0][1],surf[1][0],surf[1][1],LQ_GRAY,1,false,.4)+lqLine(surf[1][0],surf[1][1],surf[2][0],surf[2][1],LQ_GRAY,1,false,.4);
 s+=lqArrow(surf[0][0]+20,surf[0][1]-1,surf[0][0]+8,surf[0][1],LQ_RED,2.2,'距离略大于 r₀ 时分子相互吸引：表现为引力。');
 s+=lqArrow(surf[2][0]-22,surf[2][1]-1,surf[2][0]-8,surf[2][1],LQ_RED,2.2);
 surf.forEach(p=>s+=lqCircle(p[0],p[1],9,LQ_RED,'var(--surface)','表面层分子比较稀疏，分子间距离 r 略大于 r₀。'));
 s+=lqT(495,364,'分子稀疏，作用力表现为引力','tm');
 /* 底线链条 */
 s+=`<rect x="86" y="410" width="508" height="92" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.4"/>`;
 s+=lqT(340,434,'微观链条（方向不能反）','th');
 s+=lqT(150,462,'表面分子稀疏','tm')+lqArrow(208,462,262,462,LQ_RED,2.6)+lqT(312,462,'引力','th')+lqArrow(360,462,414,462,LQ_RED,2.6)+lqT(490,462,'表面层收缩趋势','th');
 s+=lqT(340,488,'是先有稀疏和引力，才有收缩趋势——不是反过来','ts');
 return s;
}
/* 第5步：表面张力定义 */
function lqTensionSvg(){
 let s=lqT(340,43,'表面张力：沿液面切线方向、与分界线垂直，使液面绷紧','th');
 s+=`<rect x="70" y="90" width="540" height="210" rx="16" fill="${LQ_WATER}" opacity=".14" stroke="${LQ_CYAN}" stroke-width="2" data-tip="${esc('俯视液面：设想在表面画一条直线 MN，把液面分成 1、2 两部分（教材图 2.5-3 乙）。')}"/>`;
 s+=lqT(150,150,'1','th')+lqT(530,240,'2','th');
 s+=lqLine(200,110,460,290,LQ_GRAY,3,false,1,'直线 MN 是任意画的分界线。')+lqT(190,104,'M','tm','end')+lqT(470,296,'N','tm','start');
 s+=lqArrow(300,170,240,126,LQ_RED,3.4,'F₂₁：部分 2 对部分 1 的作用力，与 MN 垂直、与液面相切。')+lqT(212,116,'F₂₁','tm','middle');
 s+=lqArrow(360,214,420,258,LQ_RED,3.4,'F₁₂：部分 1 对部分 2 的作用力，与 F₂₁ 大小相等、方向相反。')+lqT(452,268,'F₁₂','tm','middle');
 s+=lqT(340,330,'MN 两侧液体之间存在一对与 MN 垂直、大小相等、方向相反的作用力','tm');
 s+=`<rect x="72" y="356" width="260" height="150" rx="14" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2.1"/>`;
 s+=lqT(202,382,'力的方向','th')+lqT(202,412,'总是跟液面相切','tm')+lqT(202,438,'且与分界线垂直','tm')+lqT(202,468,'曲面时沿切平面方向','ts');
 s+=`<rect x="362" y="356" width="246" height="150" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.1"/>`;
 s+=lqT(485,382,'力的效果','th')+lqT(485,412,'使液体表面绷紧','tm')+lqT(485,438,'叫作液体的表面张力','tm')+lqT(485,468,'分界线任意画，各个方向都有','ts');
 return s;
}
/* 第6步：解释现象 */
function lqExplainSvg(){
 let s=lqT(340,43,'收缩趋势能解释什么：同样体积下，球形的表面积最小','th');
 /* 太空水滴 */
 s+=`<rect x="62" y="88" width="172" height="190" rx="15" fill="var(--surface1)" stroke="${LQ_CYAN}" stroke-width="2"/>`;
 s+=lqCircle(148,168,44,LQ_WATER,'','太空授课画面：天宫一号里水滴呈完美的球形——失重时收缩趋势不受重力干扰，表面收缩到最小。',.5);
 s+=lqT(148,240,'失重水滴','tm')+lqT(148,262,'完美球形','th');
 /* 露珠 */
 s+=`<rect x="254" y="88" width="172" height="190" rx="15" fill="var(--surface1)" stroke="${LQ_GREEN}" stroke-width="2"/>`;
 s+=lqLine(278,208,402,208,LQ_GREEN,2.6);
 s+=`<ellipse cx="340" cy="186" rx="46" ry="24" fill="${LQ_WATER}" opacity=".5" stroke="${LQ_WATER}" stroke-width="2" data-tip="${esc('荷叶上的露珠呈扁平球形：表面张力想把它收成球形，重力把它压扁一点。')}"/>`;
 s+=lqT(340,240,'叶面露珠','tm')+lqT(340,262,'扁平球形','th');
 /* 缝衣针 */
 s+=`<rect x="446" y="88" width="172" height="190" rx="15" fill="var(--surface1)" stroke="${LQ_ORANGE}" stroke-width="2"/>`;
 s+=lqLine(462,170,602,170,LQ_CYAN,2.4,false,.8);
 s+=`<rect x="498" y="162" width="68" height="7" rx="3.5" fill="${LQ_GRAY}" data-tip="${esc('教材练习第 3 题：缝衣针可停在水面，靠表面张力；按入水下后不再浮起。')}"/>`;
 for(const dx of[-16,0,16])s+=`<path d="M${524+dx} 170 q7 8 14 0" fill="none" stroke="${LQ_CYAN}" stroke-width="1.6"/>`;
 s+=lqT(532,240,'缝衣针停在水面','tm')+lqT(532,262,'表面下陷托住针','th');
 /* 玻璃管烧熔 */
 s+=`<rect x="62" y="300" width="172" height="180" rx="15" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2"/>`;
 s+=`<path d="M120 330 L120 400 L146 400 L146 330" fill="none" stroke="${LQ_GRAY}" stroke-width="3"/>`;
 s+=`<path d="M120 330 L126 314 L140 314 L146 330" fill="${LQ_ORANGE}" opacity=".4" stroke="${LQ_ORANGE}" stroke-width="2" data-tip="${esc('教材练习第 1 题：玻璃管裂口烧熔后，熔化玻璃的表面层在表面张力作用下收缩到最小表面积，尖端变钝。')}"/>`;
 s+=lqT(133,430,'烧熔玻璃管','tm')+lqT(133,452,'尖端变钝','th');
 /* 曲别针 */
 s+=`<rect x="254" y="300" width="172" height="180" rx="15" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2"/>`;
 s+=`<path d="M292 330 L302 420 L388 420 L398 330" fill="none" stroke="${LQ_GRAY}" stroke-width="2.6"/>`;
 s+=`<path d="M294 352 q-3 -14 46 -15 q50 -6 54 15" fill="${LQ_WATER}" opacity=".42" stroke="${LQ_CYAN}" stroke-width="1.6" data-tip="${esc('教材“问题”：水面可高出杯口而不溢出，靠表面张力的收缩趋势兜住。')}"/>`;
 s+=lqT(345,446,'水高过杯口不溢出','tm');
 s+=lqT(345,468,'收缩趋势兜住水面','th');
 /* 小结卡 */
 s+=`<rect x="446" y="300" width="172" height="180" rx="15" fill="var(--surface1)" stroke="${LQ_PUR}" stroke-width="2"/>`;
 s+=lqT(532,326,'共同原因','th');
 s+=lqT(532,356,'表面层有','tm')+lqT(532,380,'收缩到最小的趋势','tm');
 s+=lqT(532,412,'失重时最明显：','ts')+lqT(532,436,'同体积球形表面积最小','ts')+lqT(532,460,'所以水滴呈球形','ts');
 s+=lqT(340,502,'注意：表面张力是“收缩趋势”的表现，不是有人用膜拉住液面','tm');
 return s;
}
/* 第7步：浸润与不浸润 */
function lqWetSvg(){
 let s=lqT(340,43,'水润湿玻璃却不润湿蜡：浸润与否由液体和固体两者共同决定','th');
 /* 玻璃板水滴 */
 s+=`<rect x="60" y="86" width="266" height="212" rx="15" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2"/>`;
 s+=lqT(193,112,'洁净玻璃板上的一滴水','th');
 s+=lqLine(90,236,296,236,LQ_GRAY,3,false,.9,'玻璃板。')+lqT(292,220,'玻璃','tiny','end');
 s+=`<ellipse cx="193" cy="224" rx="72" ry="17" fill="${LQ_WATER}" opacity=".5" stroke="${LQ_WATER}" stroke-width="2" data-tip="${esc('水滴逐渐散开并附着在玻璃板上（教材图 2.5-4 甲）：水能润湿玻璃。')}"/>`;
 s+=lqT(193,268,'散开、附着 → 浸润','tm');
 /* 蜡面水滴 */
 s+=`<rect x="356" y="86" width="266" height="212" rx="15" fill="var(--surface1)" stroke="${LQ_ORANGE}" stroke-width="2"/>`;
 s+=lqT(489,112,'涂蜡玻璃板上的一滴水','th');
 s+=lqLine(386,236,592,236,LQ_ORANGE,3,false,.9,'蜡面。')+lqT(588,220,'蜡面','tiny','end');
 s+=lqCircle(489,208,26,LQ_WATER,'','水滴在蜡面上滚来滚去，不能附着（教材图 2.5-4 乙）：水不能润湿蜡。',.55);
 s+=lqT(489,268,'滚来滚去、不附着 → 不浸润','tm');
 /* 判据 */
 s+=lqBox(70,322,250,118,'浸润的微观条件','液体与固体的作用更强',LQ_BLUE,'当液体和与之接触的固体的相互作用比液体分子之间的相互作用强时，液体能够浸润固体；反之则不浸润。');
 s+=lqBox(360,322,250,118,'取决于两者','不是液体单方面性质',LQ_RED,'一种液体是否浸润某种固体，与这两种物质的性质都有关系。');
 s+=`<rect x="86" y="450" width="508" height="58" rx="14" fill="var(--surface1)" stroke="${LQ_PUR}" stroke-width="2"/>`;
 s+=lqT(340,470,'教材例子：水银不浸润玻璃，但浸润铅——','tm');
 s+=lqT(340,492,'水银滴在干净的铅板上会附着，很难擦去','th');
 return s;
}
/* 第8步：弯月面方向 */
function lqMeniscusSvg(){
 let s=lqT(340,43,'玻璃管中液面弯曲：浸润的向上弯，不浸润的向下弯（教材图 2.5-5）','th');
 /* 水 凹液面 */
 s+=`<rect x="88" y="88" width="220" height="330" rx="15" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2"/>`;
 s+=lqT(198,114,'水 · 浸润玻璃','th');
 s+=lqLine(158,140,158,388,LQ_GRAY,3)+lqLine(238,140,238,388,LQ_GRAY,3);
 s+=`<path d="M158 210 L158 388 L238 388 L238 210 L238 210 q-40 26 -80 0 Z" fill="${LQ_WATER}" opacity=".38" data-tip="${esc('水的液面边缘沿管壁向上爬，中间低、边缘高：液面向上弯（凹液面）。')}"/>`;
 s+=`<path d="M158 210 q40 26 80 0" fill="none" stroke="${LQ_CYAN}" stroke-width="2.6" data-tip="${esc('凹液面：与管壁接触处向上弯。')}"/>`;
 s+=lqArrow(160,206,178,178,LQ_RED,2.4,'管壁对水的附着作用把液面边缘向上拉。');
 s+=lqT(198,296,'凹液面','th','middle','浸润液体在玻璃管中液面向上弯。')+lqT(198,322,'边缘高、中间低','tm');
 /* 水银 凸液面 */
 s+=`<rect x="372" y="88" width="220" height="330" rx="15" fill="var(--surface1)" stroke="${LQ_GRAY}" stroke-width="2"/>`;
 s+=lqT(482,114,'水银 · 不浸润玻璃','th');
 s+=lqLine(442,140,442,388,LQ_GRAY,3)+lqLine(522,140,522,388,LQ_GRAY,3);
 s+=`<path d="M442 240 L442 388 L522 388 L522 240 q-40 -26 -80 0 Z" fill="${LQ_HG}" opacity=".55" data-tip="${esc('水银的液面中间高、边缘低：液面向下弯（凸液面）。')}"/>`;
 s+=`<path d="M442 240 q40 -26 80 0" fill="none" stroke="${LQ_GRAY}" stroke-width="2.6" data-tip="${esc('凸液面：与管壁接触处向下弯。')}"/>`;
 s+=lqArrow(442,236,460,264,LQ_RED,2.4,'液面边缘被向下拉。');
 s+=lqT(482,326,'凸液面','th','middle','不浸润液体在玻璃管中液面向下弯。')+lqT(482,352,'中间高、边缘低','tm');
 s+=`<rect x="100" y="440" width="480" height="64" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.2"/>`;
 s+=lqT(340,462,'方向不能反：浸润 → 向上弯（凹）；不浸润 → 向下弯（凸）','th');
 s+=lqT(340,488,'这也是浸润与不浸润两种现象的区别（教材原文）','tm');
 return s;
}
/* 第9步：毛细现象 */
function lqCapillarySvg(){
 let s=lqT(340,43,'实验：浸润液体在细管中上升，不浸润液体在细管中下降，管越细越明显','th');
 /* 水槽 */
 s+=`<path d="M80 300 L80 420 L600 420 L600 300" fill="none" stroke="${LQ_GRAY}" stroke-width="3" data-tip="${esc('盛水的水槽。')}"/>`;
 s+=`<path d="M83 316 L597 316 L597 417 L83 417 Z" fill="${LQ_WATER}" opacity=".22"/>`;
 s+=lqLine(83,316,597,316,LQ_CYAN,2.2,false,.85)+lqT(96,306,'水面','tiny');
 /* 三根玻璃管，内径递减，液面递增 */
 const tubes=[[150,52,44],[300,30,86],[450,14,128]];
 tubes.forEach(([cx,w,hh],i)=>{
  s+=lqLine(cx-w/2,150,cx-w/2,400,LQ_GRAY,2.8)+lqLine(cx+w/2,150,cx+w/2,400,LQ_GRAY,2.8);
  const yTop=316-hh;
  s+=`<path d="M${cx-w/2+2} ${yTop} L${cx-w/2+2} 400 L${cx+w/2-2} 400 L${cx+w/2-2} ${yTop} q${-(w/2-2)} ${7+i*2} ${-(w-4)} 0 Z" fill="${LQ_WATER}" opacity=".45" data-tip="${esc(i===0?'粗管内液面只比水面高一点。':i===1?'较细的管内液面更高。':'最细的管内液面最高：管的内径越小，毛细现象越明显。')}"/>`;
  s+=`<path d="M${cx-w/2+2} ${yTop} q${w/2-2} ${7+i*2} ${w-4} 0" fill="none" stroke="${LQ_CYAN}" stroke-width="2" data-tip="${esc('管内液面向上弯（凹液面），因为水浸润玻璃。')}"/>`;
  s+=lqT(cx,438,i===0?'内径较大':i===1?'内径较小':'内径最小','ts');
 });
 s+=lqT(300,128,'洁净细玻璃管插入水中：管内液面比水面高','tm');
 /* 右侧水银对比小图 */
 s+=`<rect x="560" y="128" width="92" height="160" rx="12" fill="var(--surface1)" stroke="${LQ_GRAY}" stroke-width="1.8"/>`;
 s+=lqLine(596,140,596,272,LQ_GRAY,2.4)+lqLine(616,140,616,272,LQ_GRAY,2.4);
 s+=`<path d="M598 240 L598 272 L614 272 L614 240 q-8 -6 -16 0 Z" fill="${LQ_HG}" opacity=".55" data-tip="${esc('不浸润液体（如水银-玻璃）在细管中下降，管内液面比外面低。')}"/>`;
 s+=lqT(606,226,'低','ts')+lqT(606,288,'下降','tiny');
 /* 解释条 */
 s+=`<rect x="84" y="446" width="512" height="62" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.2"/>`;
 s+=lqT(340,466,'上升与下降统称毛细现象（capillarity），方向不能反','th');
 s+=lqT(340,490,'管的内径越小，现象越明显','tm');
 return s;
}
/* 第10步：毛细解释与应用 */
function lqCapUseSvg(){
 let s=lqT(340,43,'表面张力沿弯月面向上的拉力拉起液柱；升到重力与拉力平衡时稳定','th');
 /* 拉力示意 */
 s+=`<rect x="62" y="86" width="230" height="290" rx="15" fill="var(--surface1)" stroke="${LQ_CYAN}" stroke-width="2" data-tip="${esc('教材图 2.5-7：表面张力对管中液体形成向上的拉力的示意图。')}"/>`;
 s+=lqLine(140,110,140,352,LQ_GRAY,2.8)+lqLine(224,110,224,352,LQ_GRAY,2.8);
 s+=`<path d="M142 180 L142 352 L222 352 L222 180 q-40 18 -80 0 Z" fill="${LQ_WATER}" opacity=".4"/>`;
 s+=`<path d="M142 180 q40 18 80 0" fill="none" stroke="${LQ_CYAN}" stroke-width="2.4"/>`;
 s+=lqArrow(150,172,138,124,LQ_RED,3,'沿弯月面边缘，表面张力形成向上的拉力 F。')+lqT(126,116,'F','tm')+lqArrow(214,172,226,124,LQ_RED,3)+lqT(240,116,'F','tm');
 s+=lqArrow(182,240,182,288,LQ_BLUE,3,'液柱所受重力向下。')+lqT(204,268,'重力','ts','start');
 s+=lqT(182,392,'拉力与重力平衡 → 液面稳定','tm');
 /* 应用卡 */
 s+=`<rect x="330" y="86" width="284" height="132" rx="14" fill="var(--surface1)" stroke="${LQ_GREEN}" stroke-width="2.1"/>`;
 s+=lqT(472,112,'土壤里的毛细管','th');
 s+=lqT(472,142,'地下水沿细小孔道上升到地面','tm');
 s+=lqT(472,168,'保存水分：锄松土壤、破坏毛细管','tm');
 s+=lqT(472,194,'引水上来：磙子压紧、毛细管更细','tm');
 s+=`<rect x="330" y="240" width="284" height="132" rx="14" fill="var(--surface1)" stroke="${LQ_ORANGE}" stroke-width="2.1"/>`;
 s+=lqT(472,266,'教材练习里的毛细现象','th');
 s+=lqT(472,296,'熨斗烫蜡：熔化的蜡被棉纸的','tm');
 s+=lqT(472,320,'细小孔道吸走（毛细现象）','tm');
 s+=lqT(472,348,'棉纱布引水，可设计自动浇水装置','tm');
 /* 底线 */
 s+=`<rect x="86" y="430" width="508" height="72" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.2"/>`;
 s+=lqT(340,452,'底线：毛细现象不是连通器','th');
 s+=lqT(340,476,'连通器要求同种液体静止时液面相平；','tm');
 s+=lqT(340,496,'毛细管中浸润液面反而更高、不浸润反而更低','tm');
 return s;
}
/* 第11步：液晶 */
function lqLcSvg(){
 let s=lqT(340,43,'液晶：介于固态和液态之间，既有流动性，又有部分晶体的规则排列','th');
 function rods(cx,cy,n,ordered,rot){
  let q='';
  for(let i=0;i<n;i++){
   const ox=(i%3)*34-34,oy=Math.floor(i/3)*30-30;
   const a=ordered?(rot?-Math.PI/4+(i%3)*.06:Math.PI/2+(i%2)*.05):(i*1.7)%Math.PI-Math.PI/2;
   const x=cx+ox+(ordered?0:(i%2)*7-3),y=cy+oy+(ordered?0:(i%3)*5-4);
   q+=`<g transform="translate(${x} ${y}) rotate(${a*57.3})"><rect x="-4" y="-13" width="8" height="26" rx="4" fill="${LQ_PUR}" opacity=".55" data-tip="${esc('液晶分子大多为棒状，棒长多为棒直径的 5 倍以上，趋向相互平行排列。')}"/></g>`;
  }
  return q;
 }
 /* 三态 */
 s+=`<rect x="56" y="86" width="180" height="240" rx="15" fill="var(--surface1)" stroke="${LQ_BLUE}" stroke-width="2"/>`;
 s+=lqT(146,112,'结晶态','th')+lqT(146,138,'低温','ts');
 s+=rods(146,226,6,true,false);
 s+=lqT(146,300,'取向和重心位置都有序','ts')+lqT(146,320,'有序程度定为 1','tm');
 s+=`<rect x="250" y="86" width="180" height="240" rx="15" fill="var(--surface1)" stroke="${LQ_PUR}" stroke-width="2.4"/>`;
 s+=lqT(340,112,'液晶态','th')+lqT(340,138,'温度升高','ts');
 s+=rods(340,226,6,true,true);
 s+=lqT(340,300,'重心位置无序，取向仍部分有序','ts')+lqT(340,320,'取向有序程度约降为 0.6','tm');
 s+=`<rect x="444" y="86" width="180" height="240" rx="15" fill="var(--surface1)" stroke="${LQ_ORANGE}" stroke-width="2"/>`;
 s+=lqT(534,112,'液态','th')+lqT(534,138,'温度进一步升高','ts');
 s+=rods(534,226,6,false,false);
 s+=lqT(534,300,'取向也无序，完全无序','ts')+lqT(534,320,'变成普通液态','tm');
 s+=lqArrow(218,200,248,200,LQ_GRAY,2.6,'升温。')+lqArrow(412,200,442,200,LQ_GRAY,2.6,'继续升温。');
 /* 性质卡 */
 s+=`<rect x="72" y="356" width="262" height="140" rx="14" fill="var(--surface1)" stroke="${LQ_CYAN}" stroke-width="2.1"/>`;
 s+=lqT(203,382,'液晶态的双重性格','th');
 s+=lqT(203,412,'具有液体的流动性','tm');
 s+=lqT(203,438,'又在一定程度上具有','tm');
 s+=lqT(203,462,'晶体分子规则排列的性质','tm');
 s+=`<rect x="362" y="356" width="246" height="140" rx="14" fill="var(--surface1)" stroke="${LQ_RED}" stroke-width="2.1"/>`;
 s+=lqT(485,382,'光学各向异性','th');
 s+=lqT(485,412,'沿分子长轴的折射率','tm');
 s+=lqT(485,436,'不同于沿短轴的折射率','tm');
 s+=lqT(485,464,'这是液晶显示器的物理基础','ts');
 s+=lqT(340,506,'有的物质在特定温度范围呈液晶态；有的溶于适当溶剂、在一定浓度范围呈液晶态','ts');
 return s;
}
/* 第12步：液晶显示与总结 */
function lqSummarySvg(){
 let s=lqT(340,43,'液晶显示：用电压控制分子排列，改变光学性质；收束全节','th');
 /* TN 显示简图 */
 s+=`<rect x="58" y="84" width="280" height="240" rx="15" fill="var(--surface1)" stroke="${LQ_PUR}" stroke-width="2"/>`;
 s+=lqT(198,110,'TN 模式液晶显示（教材科学漫步）','tm');
 s+=lqLine(92,150,304,150,LQ_GRAY,2.2,false,.8,'上偏振片。')+lqT(96,140,'上偏振片','tiny','start');
 s+=lqLine(92,254,304,254,LQ_GRAY,2.2,false,.8,'下偏振片，透光轴与上偏振片垂直。')+lqT(96,268,'下偏振片','tiny','start');
 for(let i=0;i<4;i++)s+=`<g transform="translate(${140+i*40} ${190-i*8}) rotate(${90-i*30})"><rect x="-3.4" y="-11" width="6.8" height="22" rx="3.4" fill="${LQ_PUR}" opacity=".6" data-tip="${esc('不加电场时，液晶分子连续扭曲 90° 排列，具有旋光性。')}"/></g>`;
 s+=lqArrow(198,128,198,148,LQ_ORANGE,2.6)+lqT(216,138,'入射光','tiny','start');
 s+=lqT(198,300,'不加电压：旋光 90° → 亮态','tm','middle','自然光经第一块偏振片后，偏振方向被液晶旋转 90°，正好通过下偏振片。');
 s+=lqT(198,340,'加电压：分子竖起不旋光 → 暗态；半竖立 → 灰度','ts');
 /* 总结卡 */
 const cards=[
 [480,140,'表面张力','表面层稀疏→引力→收缩趋势',LQ_RED,'方向不能反'],
 [480,240,'浸润 / 不浸润','由液体和固体两者共同决定',LQ_BLUE,'水银不浸润玻璃但浸润铅'],
 [480,340,'毛细现象','浸润上升、不浸润下降，越细越明显',LQ_CYAN,'不是连通器'],
 [480,440,'液晶','流动性 + 部分晶体有序',LQ_PUR,'低压节能，广泛用于显示']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-118}" y="${y-44}" width="236" height="88" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2.1"/>`+lqT(x,y-22,a,'th')+lqT(x,y+2,b,'ts')+lqT(x,y+26,c,'tiny')});
 s+=`<rect x="58" y="368" width="280" height="120" rx="14" fill="var(--surface1)" stroke="${LQ_GREEN}" stroke-width="2"/>`;
 s+=lqT(198,392,'为什么是“液晶”？','th');
 s+=lqT(198,420,'显示器用它的光学各向异性','tm');
 s+=lqT(198,444,'随电压改变来控制透光','tm');
 s+=lqT(198,470,'轻便节能，驱动电压小于 5 V','ts');
 s+=lqT(340,502,'生物膜中也有液晶结构——液晶研究是物理与生命科学的重要结合点','ts');
 return s;
}

chapter('1 · 表面张力');
step(10,'在杯子中盛满清水，把曲别针一枚一枚放进去，水可以高出杯口却不溢出——这是教材本节的引入问题。再看两个现象：水黾可以停在水面上，叶面上的露珠呈球形。这些现象共同提示：液体表面可能具有与内部不同的性质。本节就沿着“先看实验、再看微观”的路径，认识液体的表面张力、浸润与毛细现象，最后认识液晶。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'intro1',lqSvg(lqIntroSvg(),'引入现象取自教材本节“问题”栏目和正文。',{tag:'intro'}),.07,.57);
 lqPut(S,u,'intro1c',lqCard(340,540,600,42,['水黾停在水面、露珠呈球形、水满不溢出','都指向：液体表面有不同于内部的性质'],'教材“问题”与正文。',{stroke:LQ_CYAN,bold:true}),.7,.95);
});
step(10,'教材实验一：把细棉线两端分别系在铁丝环两侧，使棉线略为松弛；铁丝环浸入肥皂液取出后，环上留下一层薄膜，棉线仍是松弛的。用烧热的针刺破棉线一侧的薄膜，观察到的结果是：另一半肥皂膜立即收缩，把松弛的棉线绷紧，并且始终向着肥皂膜一侧收缩。结论：液体的表面具有收缩趋势。注意理解方向——收缩的是膜自身的面积，不是棉线把膜拉开。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'soap2',lqSvg(lqSoap1Svg(),'肥皂膜与棉线实验按教材图 2.5-2 甲乙及正文核对。',{tag:'soap-thread'}),.07,.57);
 lqPut(S,u,'soap2c',lqCard(340,540,600,42,['刺破一侧 → 另一侧膜收缩 → 棉线被绷紧','结论：液体表面具有收缩趋势'],'教材实验结论。',{stroke:LQ_RED,bold:true}),.7,.95);
});
step(10,'教材实验二更有说服力：把一个棉线圈系在铁丝环上，环上布满肥皂膜时，棉线圈仍是松弛的、形状不规则。用烧热的针刺破棉线圈里的薄膜后，棉线圈外的薄膜收缩，把棉线圈拉成圆形。为什么是圆形？因为周长一定时圆围成的面积最大——圈内面积被撑到最大，就意味着圈外尚存的肥皂膜面积收缩到最小。这再次说明：液体表面有收缩到最小的趋势。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'soap3',lqSvg(lqSoap2Svg(),'棉线圈实验按教材图 2.5-2 丙丁及正文核对。',{tag:'soap-loop'}),.07,.57);
 lqPut(S,u,'soap3c',lqCard(340,540,600,42,['棉线圈被拉成圆形：圈外膜面积收缩到最小','周长一定时圆面积最大——几何原因'],'教材实验二。',{stroke:LQ_PUR,bold:true}),.7,.95);
});
step(10,'为什么液体表面具有收缩趋势？关键在表面层——液体表面有一层跟气体接触的薄层，它的微观结构与内部不同。回忆第一章分子作用力与距离的关系：在液体内部，分子间平均距离 r 略小于 r₀，分子间作用力表现为斥力；在表面层，分子比较稀疏，分子间距离 r 略大于 r₀，分子间作用力表现为引力。这条微观链条的方向是底线：先有表面分子稀疏，才表现为引力，引力使表面层有收缩趋势——绝不能倒过来说。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'micro4',lqSvg(lqMicroSvg(),'表面层与内部微观结构对比按教材正文核对；分子大小、间距均示意。',{tag:'micro-layer'}),.07,.57);
 lqPut(S,u,'micro4c',lqCard(340,540,600,42,['底线方向：表面分子稀疏 → 表现为引力 → 收缩趋势','内部 r 略小于 r₀ 表现为斥力；表面层 r 略大于 r₀ 表现为引力'],'微观解释核心。',{stroke:LQ_RED,bold:true}),.7,.95);
});
step(10,'表面层的引力怎样表现为宏观的力？设想在液体表面画一条直线 MN，把液面分成 1、2 两部分：MN 两侧的液体之间存在一对与 MN 垂直、大小相等、方向相反的作用力。由于 MN 是任意画的，这种力在表面层内各个方向上都存在；力的方向总是跟液面相切（液面是曲面时沿切平面），且与分界线垂直。这种使液体表面绷紧的力，叫作液体的表面张力。注意：表面张力是“收缩趋势”的力学表现，不是液面上真有一层弹性膜在拉。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'tension5',lqSvg(lqTensionSvg(),'表面张力定义按教材图 2.5-3 乙及正文核对。',{tag:'tension-def'}),.07,.57);
 lqPut(S,u,'tension5c',lqCard(340,540,600,42,['表面张力：与液面相切、与分界线垂直、各方向都有','效果：使液体表面绷紧、有收缩趋势'],'定义按教材。',{stroke:LQ_BLUE,bold:true}),.7,.95);
});
step(10,'现在可以解释引入时的现象了。同样体积下球形的表面积最小，所以表面收缩趋势会让小液滴尽量接近球形：太空授课中天宫一号里的水滴在失重下呈完美球形；荷叶上的露珠受重力影响呈扁平球形。水黾和缝衣针能停在水面，是因为表面像绷紧的皮一样微微下陷托住它们；杯中水高出杯口不溢出，也是收缩趋势兜住了水面。教材练习里还有一例：玻璃管裂口烧熔后，熔化玻璃的表面层在表面张力作用下收缩到最小表面积，尖端就变钝了。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'explain6',lqSvg(lqExplainSvg(),'现象解释按教材“思考与讨论”与练习第 1、3 题核对。',{tag:'explain'}),.07,.57);
 lqPut(S,u,'explain6c',lqCard(340,540,600,42,['同体积球形表面积最小 → 失重水滴呈完美球形','针能停在水面靠表面张力；按入水下就不再浮起'],'教材练习核对。',{stroke:LQ_CYAN,bold:true}),.7,.95);
});
chapter('2 · 浸润、不浸润与毛细现象');
step(10,'在洁净的玻璃板上滴一滴水，水会逐渐散开并附着在玻璃板上；滴在涂了蜡的玻璃板上，水却滚来滚去不能附着。一种液体会润湿某种固体并附着在固体表面，叫作浸润；不润湿、不附着，叫作不浸润。微观判据按教材：当液体和与之接触的固体的相互作用比液体分子之间的相互作用强时，液体能够浸润固体，反之则不浸润。关键底线：是否浸润取决于液体和固体两者的性质——水银不浸润玻璃，却浸润铅，滴在干净铅板上的水银会附着，很难擦去。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'wet7',lqSvg(lqWetSvg(),'浸润定义、判据与水银-铅例子按教材正文核对。',{tag:'wetting'}),.07,.57);
 lqPut(S,u,'wet7c',lqCard(340,540,600,42,['浸润与否由液体和固体两者共同决定','水银不浸润玻璃，但浸润铅——不是液体单方面性质'],'本节重要底线。',{stroke:LQ_RED,bold:true}),.7,.95);
});
step(10,'液体放在玻璃管中，液面与管壁接触的位置是弯曲的，但有的向上弯，有的向下弯——这正是浸润与不浸润的区别。水浸润玻璃：液面边缘沿管壁向上爬，中间低、边缘高，液面向上弯，呈凹液面；水银不浸润玻璃：液面中间高、边缘低，液面向下弯，呈凸液面。方向不能反：浸润对应向上弯的凹液面，不浸润对应向下弯的凸液面。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'meniscus8',lqSvg(lqMeniscusSvg(),'弯月面方向按教材图 2.5-5 及正文核对。',{tag:'meniscus'}),.07,.57);
 lqPut(S,u,'meniscus8c',lqCard(340,540,600,42,['浸润 → 向上弯（凹液面）；不浸润 → 向下弯（凸液面）','方向不能反'],'教材图 2.5-5。',{stroke:LQ_BLUE,bold:true}),.7,.95);
});
step(10,'教材实验：把内径不同、两端开口的洁净细玻璃管竖直插入水中，管内液面比水面高；再把内径不同的塑料笔芯竖直插入水中，笔芯内液面比水面低。管的内径越小，现象越明显。像这样，浸润液体在细管中上升、不浸润液体在细管中下降的现象，称为毛细现象。方向是底线：浸润上升、不浸润下降，绝不能反；水银在玻璃毛细管中是下降，不是上升。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'cap9',lqSvg(lqCapillarySvg(),'毛细现象实验按教材图 2.5-6 及正文核对；管径与高度为定性示意。',{tag:'capillary'}),.07,.57);
 lqPut(S,u,'cap9c',lqCard(340,540,600,42,['浸润液体细管中上升；不浸润液体细管中下降','管内径越小，毛细现象越明显'],'毛细现象定义。',{stroke:LQ_RED,bold:true}),.7,.95);
});
step(10,'为什么浸润液体会上升？液体浸润管壁时液面弯曲，表面张力沿弯月面对管中液体形成向上的拉力，拉着液柱向上运动；当液柱所受重力与这个向上的力平衡时，液面稳定在一定高度。毛细现象就在身边：土壤里有许多细小孔道充当毛细管，地下水沿它们上升到地面；要保存水分就把地面土壤锄松破坏毛细管，要引水上来就用磙子压紧土壤使毛细管更细。教材练习里，热熨斗隔着棉纸烫蜡迹，熔化的蜡被棉纸的毛细孔道吸走；用棉纱布引水还能做自动浇水装置。最后强调：毛细现象不是连通器——连通器液面应相平，毛细管中偏偏不相平。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'capuse10',lqSvg(lqCapUseSvg(),'拉力-重力平衡与土壤、熨斗应用按教材正文和练习核对。',{tag:'capillary-use'}),.07,.57);
 lqPut(S,u,'capuse10c',lqCard(340,540,600,42,['上升原因：表面张力的向上拉力与重力平衡','毛细现象不是连通器；锄松保墒、压紧引水'],'应用按教材。',{stroke:LQ_GREEN,bold:true}),.7,.95);
});
chapter('3 · 液晶与总结');
step(10,'液晶的分子为有机分子，大多为棒状，棒长多为棒直径的 5 倍以上，没有外界干扰时趋向相互平行排列。随温度变化：低温时凝固成结晶态，分子取向和重心位置都有序，有序程度定为 1；温度升高，重心位置的有序性消失，转为液晶态，取向有序程度下降为 0.6；温度进一步升高，取向有序性也消失，完全无序，变成液态。可见液晶是介于固态和液态之间的一种物质状态：既具有液体的流动性，又在一定程度上具有晶体分子规则排列的性质。分子取向排列的液晶具有光学各向异性——沿长轴方向的折射率不同于沿短轴方向。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'lc11',lqSvg(lqLcSvg(),'液晶三态与有序程度按教材图 2.5-9 及正文核对；分子排布示意。',{tag:'liquid-crystal'}),.07,.57);
 lqPut(S,u,'lc11c',lqCard(340,540,600,42,['液晶：介于固态和液态之间，流动性 + 部分晶体有序','结晶态有序度 1 → 液晶态取向有序约 0.6 → 液态无序'],'教材原文数据。',{stroke:LQ_PUR,bold:true}),.7,.95);
});
step(10,'收束全节。表面张力：表面层分子稀疏、距离略大于 r₀ 表现为引力，使表面有收缩趋势，方向不能反。浸润与不浸润：由液体和固体两者共同决定，水银不浸润玻璃却浸润铅。毛细现象：浸润液体在细管中上升、不浸润液体下降，管越细越明显，本质是表面张力拉力与重力平衡，不是连通器。液晶：介于固态和液态之间，既有流动性又有部分晶体有序；TN 模式显示器利用液晶分子排列随电压改变引起的光学性质变化控制亮暗，轻便节能、驱动电压小于 5 V；生物膜中也有液晶结构。',(S,u)=>{
 lqWipe(S,u);lqPut(S,u,'sum12',lqSvg(lqSummarySvg(),'全节知识结构；TN 显示原理按教材科学漫步核对。',{tag:'summary'}),.07,.57);
 lqPut(S,u,'sum12c',lqCard(340,540,600,42,['表面张力 · 浸润/不浸润 · 毛细现象 · 液晶','液晶显示：电压改变分子排列 → 光学性质改变 → 亮暗灰度'],'收束全节。',{stroke:LQ_PUR,bold:true}),.7,.95);
});

/* 固体 · 分步导览。教材边界：各向异性属于单晶体；多晶体仍是晶体、有确定熔点但宏观各向同性；非晶体没有确定熔化温度但不是不能熔化。 */
const SD_RED='#dc2626',SD_ORANGE='#f97316',SD_GREEN='#059669',SD_CYAN='#0891b2',SD_BLUE='#2563eb',SD_PUR='#7c3aed',SD_GRAY='#64748b',SD_NA='#f59e0b',SD_CL='#10b981';
registerType('sdSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('sdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function sdT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function sdLine(x1,y1,x2,y2,color=SD_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function sdHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function sdArrow(x1,y1,x2,y2,color=SD_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+sdHead(x2,y2,Math.atan2(dy,dx),color,7)}
function sdCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function sdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function sdPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function sdSvg(html,tip='',extra={}){return{type:'sdSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function sdCard(x,y,w,h,rows,tip='',extra={}){return{type:'sdCard',x,y,w,h,rows,tip,...extra}}
function sdBox(x,y,w,h,title,body,color,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="${color}" stroke-width="2.1"${tip?` data-tip="${esc(tip)}"`:''}/>`+sdT(x+w/2,y+26,title,'th')+sdT(x+w/2,y+56,body,'tm')}
function sdCube(cx,cy,s,color=SD_BLUE){
 const x=cx-s/2,y=cy-s/2,d=s*.36;
 return `<path d="M${x} ${y} h${s} v${s} h${-s} Z" fill="${color}" opacity=".24" stroke="${color}" stroke-width="2.2" data-tip="${esc('食盐晶体是正六面体形；示意图画成立方体。')}"/>`+
 `<path d="M${x} ${y} l${d} ${-d} h${s} l${-d} ${d}" fill="${color}" opacity=".14" stroke="${color}" stroke-width="1.6"/>`+
 `<path d="M${x+s} ${y} l${d} ${-d} v${s} l${-d} ${d}" fill="${color}" opacity=".2" stroke="${color}" stroke-width="1.6"/>`;
}
function sdSaltLattice(cx,cy,scale=1){
 const pts=[];
 for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++)pts.push({x,y,z});
 function proj(p){const xx=(p.x-1)*34*scale+(p.z-1)*17*scale,yy=(p.y-1)*34*scale-(p.z-1)*12*scale;return[cx+xx,cy+yy]}
 let s='';
 pts.forEach(p=>{if(p.x<2){const a=proj(p),b=proj({...p,x:p.x+1});s+=sdLine(a[0],a[1],b[0],b[1],SD_GRAY,1.1,false,.55)}if(p.y<2){const a=proj(p),b=proj({...p,y:p.y+1});s+=sdLine(a[0],a[1],b[0],b[1],SD_GRAY,1.1,false,.55)}if(p.z<2){const a=proj(p),b=proj({...p,z:p.z+1});s+=sdLine(a[0],a[1],b[0],b[1],SD_GRAY,1.1,false,.55)}});
 pts.sort((a,b)=>a.z-b.z).forEach(p=>{const q=proj(p),na=(p.x+p.y+p.z)%2===0;s+=sdCircle(q[0],q[1],na?7*scale:9*scale,na?SD_NA:SD_CL,'var(--surface)',na?'橙色小球表示钠离子 Na⁺。':'绿色大球表示氯离子 Cl⁻。圆点是离子振动的平衡位置，连线只为显示立方排列。')});
 return s;
}
function sdMiniGrid(x0,y0,n,sp,tip=''){
 let s='';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)s+=sdCircle(x0+i*sp,y0+j*sp,5,(i+j)%2?SD_CL:SD_NA,'',tip||'空心/实心点在教材练习中分别表示氯离子和钠离子；这里用颜色区分。');
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(i<n-1)s+=sdLine(x0+i*sp,y0+j*sp,x0+(i+1)*sp,y0+j*sp,SD_GRAY,.8,false,.45);if(j<n-1)s+=sdLine(x0+i*sp,y0+j*sp,x0+i*sp,y0+(j+1)*sp,SD_GRAY,.8,false,.45)}
 return s;
}

/* 第1步：引入 */
function sdIntroSvg(){
 let s=sdT(340,43,'食盐颗粒总是立方体形，松香颗粒却没有规则几何形状（教材“问题”）','th');
 s+=sdCube(175,220,118,SD_BLUE)+sdT(175,315,'食盐晶体','th')+sdT(175,342,'天然有规则几何形状','tm');
 s+=`<path d="M500 154 q54 10 48 58 q44 28 13 72 q-16 43 -70 34 q-54 18 -78 -26 q-30 -44 4 -78 q-2 -48 83 -60 Z" fill="${SD_ORANGE}" opacity=".28" stroke="${SD_ORANGE}" stroke-width="2.4" data-tip="${esc('松香颗粒没有规则的几何形状，是非晶体的例子。')}"/>`;
 s+=sdT(498,315,'松香颗粒','th')+sdT(498,342,'没有规则几何形状','tm');
 s+=`<rect x="92" y="408" width="496" height="80" rx="15" fill="var(--surface1)" stroke="${SD_CYAN}" stroke-width="2"/>`;
 s+=sdT(340,432,'为什么同为固体，外形差别这么大？','th');
 s+=sdT(340,460,'答案藏在固体的微观排列里','tm');
 return s;
}
/* 第2步：分类 */
function sdClassesSvg(){
 let s=sdT(340,43,'固体分为晶体和非晶体两类','th');
 s+=`<rect x="62" y="86" width="260" height="356" rx="16" fill="var(--surface1)" stroke="${SD_BLUE}" stroke-width="2.4"/>`;
 s+=sdT(192,116,'晶体','th','middle','有天然的、规则的几何形状。')+sdT(192,146,'天然规则几何形状','tm');
 s+=sdCube(112,220,58,SD_BLUE)+sdT(112,270,'食盐：正六面体','ts');
 s+=`<path d="M204 190 L240 210 L240 252 L204 272 L168 252 L168 210 Z" fill="${SD_PUR}" opacity=".22" stroke="${SD_PUR}" stroke-width="2" data-tip="${esc('明矾晶体总是八面体形；此处用规则多边形示意。')}"/>`+sdT(204,292,'明矾：八面体','ts');
 s+=`<path d="M284 182 L304 252 L284 304 L264 252 Z" fill="${SD_CYAN}" opacity=".22" stroke="${SD_CYAN}" stroke-width="2" data-tip="${esc('天然石英中间是六棱柱、两端是六棱锥；此处简化示意。')}"/>`+sdT(284,318,'石英','ts');
 s+=sdT(192,366,'石英、云母、明矾、食盐','tm')+sdT(192,392,'硫酸铜、味精、雪花等','tm');
 s+=`<rect x="358" y="86" width="260" height="356" rx="16" fill="var(--surface1)" stroke="${SD_ORANGE}" stroke-width="2.4"/>`;
 s+=sdT(488,116,'非晶体','th')+sdT(488,146,'没有规则外形','tm');
 for(const[cx,cy,r,col]of[[430,220,38,SD_ORANGE],[505,235,45,SD_RED],[555,200,30,SD_PUR]])s+=`<path d="M${cx-r} ${cy} q${r*.3} ${-r*1.1} ${r*1.1} ${-r*.55} q${r*.9} ${r*.4} ${r*.55} ${r*.95} q${-r*.2} ${r*.8} ${-r*1.15} ${r*.5} q${-r*1.2} 0 ${-r*1.05} ${-r*.9} Z" fill="${col}" opacity=".2" stroke="${col}" stroke-width="2"/>`;
 s+=sdT(488,366,'玻璃、蜂蜡、松香','tm')+sdT(488,392,'沥青、橡胶等','tm');
 return s;
}
/* 第3步：熔化 */
function sdMeltingSvg(){
 let s=sdT(340,43,'晶体有确定熔点；非晶体没有确定的熔化温度','th');
 function axes(x0,label){let q=sdLine(x0,352,x0+210,352,SD_GRAY,1.6)+sdHead(x0+210,352,0,SD_GRAY,6)+sdLine(x0,352,x0,120,SD_GRAY,1.6)+sdHead(x0,120,-Math.PI/2,SD_GRAY,6)+sdT(x0+204,374,'加热时间','tiny','end')+sdT(x0-10,126,'温度','tiny','end')+sdT(x0+105,392,label,'tm');return q}
 s+=axes(92,'晶体（如食盐、冰）');
 s+=sdLine(102,326,170,210,SD_BLUE,3)+sdLine(170,210,255,210,SD_BLUE,3.8,false,1,'平台：晶体在确定熔点下熔化，吸热但温度不变。')+sdLine(255,210,292,150,SD_BLUE,3);
 s+=sdLine(166,210,260,210,SD_RED,1.5,true,.8)+sdT(213,190,'熔点','ts')+sdT(190,244,'固液共存','tiny');
 s+=axes(388,'非晶体（如玻璃、松香）');
 s+=`<path d="M398 326 C438 286 456 270 486 242 C526 204 550 172 588 140" fill="none" stroke="${SD_ORANGE}" stroke-width="3.6" data-tip="${esc('非晶体升温时逐渐软化，没有温度保持不变的熔化平台。')}"/>`;
 s+=sdT(492,290,'逐渐软化','tm')+sdT(492,314,'没有水平平台','ts');
 s+=`<rect x="100" y="438" width="480" height="56" rx="14" fill="var(--surface1)" stroke="${SD_RED}" stroke-width="2.2"/>`;
 s+=sdT(340,458,'底线：非晶体不是“不能熔化”，而是没有确定的熔化温度','th');
 s+=sdT(340,482,'它会在一个温度范围内逐渐软化','tm');
 return s;
}
/* 第4步：石蜡实验 */
function sdWaxSvg(){
 let s=sdT(340,43,'实验：玻璃片上熔化区近圆形，云母片上呈椭圆形（教材图 2.4-5）','th');
 s+=`<rect x="86" y="118" width="190" height="250" rx="18" fill="var(--surface1)" stroke="${SD_GRAY}" stroke-width="2" data-tip="${esc('薄玻璃片上涂一层熔化石蜡，用烧热烙铁头接触背面中央。')}"/>`;
 s+=sdCircle(181,243,72,SD_ORANGE,'', '玻璃片上的石蜡熔化区域近似圆形：说明玻璃沿各个方向导热性能相同。',.28);
 s+=sdCircle(181,243,13,SD_RED,'var(--surface)','烙铁头接触点（在背面）。');
 s+=sdT(181,392,'玻璃片：圆形','th')+sdT(181,418,'各方向导热相同','tm');
 s+=`<rect x="404" y="118" width="190" height="250" rx="18" fill="var(--surface1)" stroke="${SD_GRAY}" stroke-width="2" data-tip="${esc('单层云母片上涂同样的石蜡，实验条件相同。')}"/>`;
 s+=`<ellipse cx="499" cy="243" rx="88" ry="48" fill="${SD_ORANGE}" opacity=".28" data-tip="${esc('云母片上的石蜡熔化区域呈椭圆形：说明云母沿不同方向导热性能不同。')}"/>`;
 s+=sdCircle(499,243,13,SD_RED,'var(--surface)','烙铁头接触点（在背面）。');
 s+=sdArrow(499,243,581,243,SD_BLUE,2.4)+sdArrow(499,243,499,195,SD_BLUE,2.4);
 s+=sdT(499,392,'云母片：椭圆形','th')+sdT(499,418,'不同方向导热不同','tm');
 return s;
}
/* 第5步：各向异性定义与方解石 */
function sdAnisotropySvg(){
 let s=sdT(340,43,'沿不同方向物理性质不同，叫作各向异性；各方向相同，叫作各向同性','th');
 s+=sdBox(70,92,250,118,'各向异性','导热、导电或光学性质随方向变',SD_PUR,'教材举例：有些晶体沿不同方向导热、导电或光学性质不同。');
 s+=sdBox(360,92,250,118,'各向同性','各个方向物理性质一样',SD_GREEN,'非晶体沿各个方向的物理性质都一样。');
 /* 方解石双折射 */
 s+=`<rect x="150" y="270" width="170" height="118" rx="16" fill="${SD_CYAN}" opacity=".14" stroke="${SD_CYAN}" stroke-width="2.2" data-tip="${esc('方解石晶体是各向异性的晶体。')}"/>`;
 s+=sdT(235,410,'方解石晶体','tm');
 s+=sdArrow(70,326,145,326,SD_GRAY,3,'入射光。')+sdT(102,306,'入射光','ts');
 s+=sdArrow(324,306,430,282,SD_RED,3,'一束折射光。')+sdArrow(324,348,430,372,SD_BLUE,3,'另一束折射光。');
 s+=sdT(420,272,'两束光','th')+sdT(420,300,'沿不同方向折射','tm')+sdT(420,328,'双折射现象','tm');
 s+=`<rect x="512" y="254" width="106" height="116" rx="14" fill="var(--surface1)" stroke="${SD_RED}" stroke-width="2"/>`;
 s+=sdT(565,282,'注意','th')+sdT(565,312,'不是每个方向','ts')+sdT(565,338,'性质都不同','ts')+sdT(565,360,'是“存在方向差异”','tiny');
 return s;
}
/* 第6步：多晶体 */
function sdPolySvg(){
 let s=sdT(340,43,'金属没有规则外形，却有确定熔点：它是由许多小晶粒组成的多晶体','th');
 s+=`<rect x="86" y="100" width="270" height="270" rx="16" fill="var(--surface1)" stroke="${SD_GRAY}" stroke-width="2" data-tip="${esc('金属显微图样中可以看到许多细小晶粒；此处晶粒边界和取向为示意。')}"/>`;
 const cells=[[100,116,80,70,SD_BLUE],[182,116,80,70,SD_PUR],[264,116,78,70,SD_CYAN],[100,188,82,82,SD_GREEN],[184,188,78,82,SD_ORANGE],[264,188,78,82,SD_RED],[100,272,82,82,SD_PUR],[184,272,78,82,SD_BLUE],[264,272,78,82,SD_GREEN]];
 cells.forEach(([x,y,w,h,col],i)=>{s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" opacity=".13" stroke="${col}" stroke-width="1.8"/>`;const a=i*.7+.3;s+=sdArrow(x+w/2-18*Math.cos(a),y+h/2-18*Math.sin(a),x+w/2+18*Math.cos(a),y+h/2+18*Math.sin(a),col,2.2,'小箭头表示每个晶粒内部单晶体的取向；取向杂乱无章。')});
 s+=sdT(221,394,'许多小晶粒，取向杂乱','tm');
 s+=`<rect x="402" y="104" width="210" height="244" rx="15" fill="var(--surface1)" stroke="${SD_RED}" stroke-width="2.3"/>`;
 s+=sdT(507,134,'每个晶粒','th')+sdT(507,164,'都是小单晶体','tm')+sdT(507,194,'有规则形状且各向异性','tm');
 s+=sdT(507,238,'但取向杂乱','th')+sdT(507,268,'整体无确定几何形状','tm')+sdT(507,298,'宏观不显示各向异性','tm');
 s+=sdT(507,328,'仍保留确定熔点','th','middle','多晶体是晶体，不是非晶体。');
 s+=`<rect x="108" y="430" width="464" height="60" rx="14" fill="var(--surface1)" stroke="${SD_RED}" stroke-width="2.3"/>`;
 s+=sdT(340,452,'底线：多晶体是晶体——有确定熔点','th');
 s+=sdT(340,476,'但宏观上通常表现为各向同性','tm');
 return s;
}
/* 第7步：微观周期性 */
function sdMicroSvg(){
 let s=sdT(340,43,'晶体内部的原子、分子或离子按一定规则排列，具有空间上的周期性','th');
 s+=sdSaltLattice(220,260,1.05);
 s+=sdT(220,410,'食盐晶体的微观结构示意','tm');
 s+=sdCircle(150,448,7,SD_NA,'var(--surface)')+sdT(168,448,'Na⁺','ts','start')+sdCircle(230,448,9,SD_CL,'var(--surface)')+sdT(250,448,'Cl⁻','ts','start');
 s+=`<rect x="420" y="104" width="190" height="290" rx="15" fill="var(--surface1)" stroke="${SD_CYAN}" stroke-width="2"/>`;
 s+=sdT(515,132,'证据链','th');
 s+=sdT(515,172,'17～19 世纪','ts')+sdT(515,198,'规则排列只是假说','tm');
 s+=sdT(515,238,'20 世纪初','ts')+sdT(515,264,'X 射线衍射证实','tm');
 s+=sdT(515,304,'20 世纪 70 年代','ts')+sdT(515,330,'电子显微镜看原子像','tm');
 s+=sdT(515,366,'1982 年','ts')+sdT(515,388,'扫描隧道显微镜','tm');
 s+=sdT(340,474,'圆点是微粒振动的平衡位置，不是静止不动','tm');
 return s;
}
/* 第8步：空间点阵与外形 */
function sdLatticeShapeSvg(){
 let s=sdT(340,43,'周期性排列可抽象为空间点阵：它决定了晶体容易沿某些方向断开','th');
 s+=`<rect x="72" y="94" width="286" height="320" rx="15" fill="var(--surface1)" stroke="${SD_BLUE}" stroke-width="2"/>`;
 s+=sdMiniGrid(120,142,5,48,'正方形网格表示岩盐晶体平面结构的简化模型，取自教材练习第 3 题。');
 /* BB 平行边，AA 对角线 */
 s+=sdLine(112,126,320,126,SD_GREEN,3.2,false,1,'BB₁：平行于正方形一边的分界线。')+sdLine(112,126,320,334,SD_RED,3.2,true,.9,'AA₁：平行于正方形对角线的分界线。');
 s+=sdT(322,120,'BB₁','ts','start')+sdT(322,338,'AA₁','ts','start');
 s+=sdT(215,390,'岩盐平面结构简化模型','tm');
 s+=`<rect x="396" y="98" width="212" height="132" rx="15" fill="var(--surface1)" stroke="${SD_GREEN}" stroke-width="2.2"/>`;
 s+=sdT(502,126,'沿晶格方向','th')+sdT(502,156,'微粒排列整齐、作用关系规则','tm')+sdT(502,184,'更容易沿这些平面断开','tm')+sdT(502,210,'碎粒仍常呈立方形','ts');
 s+=`<rect x="396" y="254" width="212" height="132" rx="15" fill="var(--surface1)" stroke="${SD_PUR}" stroke-width="2.2"/>`;
 s+=sdT(502,282,'“空间点阵”','th')+sdT(502,312,'把周期性重复的结构位置抽象成点阵','tm')+sdT(502,340,'教材表述：空间上的周期性','tm')+sdT(502,366,'这是同义的概念性说法','tiny');
 s+=sdT(340,444,'外形规则不是偶然：宏观几何形状反映微观周期排列','th');
 s+=sdT(340,472,'教材练习提示：实际作用力更复杂，这里是简化分析','ts');
 return s;
}
/* 第9步：方向差异解释各向异性 */
function sdDirectionSvg(){
 let s=sdT(340,43,'沿不同方向，微粒的行列间距和排列方式可能不同——这是各向异性的微观根源','th');
 s+=`<rect x="66" y="94" width="270" height="284" rx="15" fill="var(--surface1)" stroke="${SD_BLUE}" stroke-width="2"/>`;
 s+=sdMiniGrid(112,142,5,48);
 s+=sdArrow(112,190,304,190,SD_BLUE,3,'沿边方向看：相邻微粒中心间距为 d。');
 s+=sdT(208,116,'沿边方向','th')+sdT(208,404,'间距 d，排成整齐直行列','tm');
 s+=`<rect x="372" y="94" width="242" height="284" rx="15" fill="var(--surface1)" stroke="${SD_RED}" stroke-width="2"/>`;
 s+=sdMiniGrid(416,142,5,48);
 s+=sdArrow(416,334,608,142,SD_RED,3,'沿对角线方向看：行列间距变为 √2 d，遇到的微粒序列也不同。');
 s+=sdT(493,116,'沿对角线方向','th')+sdT(493,404,'间距 √2 d，排列方式不同','tm');
 s+=`<rect x="92" y="430" width="496" height="68" rx="14" fill="var(--surface1)" stroke="${SD_PUR}" stroke-width="2.2"/>`;
 s+=sdT(340,452,'方向不同 → 微粒排列和相互作用的路径不同','tm');
 s+=sdT(340,476,'于是有些晶体的导热、导电或光学性质会随方向改变','th');
 return s;
}
/* 第10步：石墨与金刚石 */
function sdCarbonSvg(){
 let s=sdT(340,43,'同样是碳原子：排列规则不同，石墨和金刚石性质迥异','th');
 /* 石墨层状 */
 s+=`<rect x="62" y="94" width="260" height="308" rx="15" fill="var(--surface1)" stroke="${SD_GRAY}" stroke-width="2"/>`;
 for(let k=0;k<3;k++){
  const y=150+k*72;
  s+=sdLine(102,y,282,y,SD_GRAY,3)+sdLine(122,y+18,262,y+18,SD_GRAY,2.2,false,.7);
  for(let i=0;i<6;i++)s+=sdCircle(112+i*32,y+(i%2)*18,5.5,SD_GRAY,'','石墨层内的碳原子；层状结构为示意。');
 }
 s+=sdArrow(290,150,290,294,SD_RED,2.6,'层与层之间距离较大、作用力较弱。');
 s+=sdT(192,350,'石墨：层状结构','th')+sdT(192,376,'层间作用力弱 → 松软，可作粉状润滑剂','ts');
 /* 金刚石 */
 s+=`<rect x="358" y="94" width="260" height="308" rx="15" fill="var(--surface1)" stroke="${SD_PUR}" stroke-width="2"/>`;
 const nodes=[[430,160],[520,160],[475,220],[430,280],[520,280],[565,220]];
 nodes.forEach((p,i)=>nodes.slice(i+1).forEach(q=>{if(Math.hypot(p[0]-q[0],p[1]-q[1])<100)s+=sdLine(p[0],p[1],q[0],q[1],SD_PUR,2.4,false,.65)}));
 nodes.forEach(p=>s+=sdCircle(p[0],p[1],8,SD_PUR,'var(--surface)','金刚石中的碳原子；三维强键网络为示意。'));
 s+=sdT(488,350,'金刚石：空间强键网络','th')+sdT(488,376,'原子间作用力强 → 硬度大，可切割玻璃','ts');
 s+=sdT(340,442,'“是什么微粒”相同，“怎样排列”不同，性质就可能完全不同','th');
 return s;
}
/* 第11步：转化 */
function sdConvertSvg(){
 let s=sdT(340,43,'同种物质既可以是晶体，也可以是非晶体——形态不是绝对的','th');
 s+=`<path d="M180 130 L230 190 L230 300 L180 360 L130 300 L130 190 Z" fill="${SD_CYAN}" opacity=".2" stroke="${SD_CYAN}" stroke-width="2.4" data-tip="${esc('天然石英是晶体，俗称水晶；外形为六棱柱两端六棱锥，此处简化。')}"/>`;
 s+=sdT(180,386,'天然石英','th')+sdT(180,412,'晶体：微粒规则排列','tm');
 s+=`<path d="M492 146 q58 8 50 62 q38 32 4 74 q-28 50 -80 26 q-56 18 -76 -34 q-20 -54 18 -82 q4 -48 84 -46 Z" fill="${SD_ORANGE}" opacity=".25" stroke="${SD_ORANGE}" stroke-width="2.4" data-tip="${esc('石英玻璃：天然石英熔化后再凝固形成的非晶体。')}"/>`;
 s+=sdT(492,386,'石英玻璃','th')+sdT(492,412,'非晶体：排列不规则','tm');
 s+=sdArrow(246,236,420,236,SD_RED,3.4,'熔化以后再凝固，规则排列被破坏。')+sdT(333,214,'熔化再凝固','tm');
 s+=sdArrow(420,286,246,286,SD_GREEN,3,'有些非晶体在一定条件下也可以转化为晶体；箭头表示“有些”，不是任意非晶体都能简单逆转。');
 s+=sdT(333,314,'有些可转化','tm');
 s+=`<rect x="92" y="442" width="496" height="58" rx="14" fill="var(--surface1)" stroke="${SD_PUR}" stroke-width="2"/>`;
 s+=sdT(340,462,'判断晶体或非晶体，要看微粒排列和熔点等性质','tm')+sdT(340,486,'不能只看化学成分，也不能只看外形粉末是否细小','th');
 return s;
}
/* 第12步：总结 */
function sdSummarySvg(){
 let s=sdT(340,43,'本节主线：宏观外形与性质，根在微观排列','th');
 const cards=[
 [165,145,'晶体','规则外形 + 确定熔点',SD_BLUE,'石英、云母、食盐、明矾'],
 [515,145,'非晶体','无规则外形 + 无确定熔化温度',SD_ORANGE,'玻璃、蜂蜡、松香、沥青'],
 [165,315,'单晶体 / 多晶体','单晶各向异性；多晶宏观各向同性',SD_RED,'多晶体仍是晶体'],
 [515,315,'微观结构','微粒规则周期排列形成点阵',SD_GREEN,'排列不同 → 性质可随方向不同']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+sdT(x,y-38,a,'th')+sdT(x,y-8,b,'tm')+sdT(x,y+28,c,'ts')});
 s+=`<rect x="86" y="424" width="508" height="78" rx="14" fill="var(--surface1)" stroke="${SD_PUR}" stroke-width="2"/>`;
 s+=sdT(340,444,'同种物质可呈两种形态：天然石英 ↔ 石英玻璃','tm');
 s+=sdT(340,468,'液晶在下一节《液体》，本节不展开','ts');
 s+=sdT(340,490,'下一节：液体表面、浸润与毛细现象','tiny');
 return s;
}

chapter('1 · 晶体与非晶体');
step(10,'观察食盐颗粒和松香的外形：食盐颗粒总是呈现立方体形，松香颗粒没有规则的几何形状。即使用显微镜看精盐和松香粉末，差别仍然存在。这不是颗粒大小的问题，而是两类固体内部结构不同的外在表现。本节就从这对现象出发，认识晶体与非晶体。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'intro1',sdSvg(sdIntroSvg(),'引入现象取自教材本节“问题”栏目。',{tag:'intro'}),.07,.57);
 sdPut(S,u,'intro1c',sdCard(340,536,600,42,['食盐：规则立方体形；松香：无规则形状','差别指向固体内部的微观排列'],'教材“问题”栏目。',{stroke:SD_BLUE,bold:true}),.7,.95);
});
step(10,'固体可以分为晶体和非晶体两类。石英、云母、明矾、食盐、硫酸铜、味精等是晶体；雪花也是水蒸气凝华形成的晶体。食盐晶体是正六面体形，明矾晶体总是八面体形，天然石英中间是六棱柱、两端是六棱锥——晶体有天然的、规则的几何形状。玻璃、蜂蜡、松香、沥青、橡胶等是非晶体，非晶体没有规则的外形。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'classes2',sdSvg(sdClassesSvg(),'晶体和非晶体的教材例子按原文核对。',{tag:'classes'}),.07,.57);
 sdPut(S,u,'classes2c',sdCard(340,536,600,42,['晶体：天然规则几何形状；非晶体：没有规则外形','石英、云母、食盐等是晶体；玻璃、松香、沥青等是非晶体'],'例子按教材。',{stroke:SD_CYAN,bold:true}),.7,.95);
});
step(10,'除了形状，物理性质也不同。初中学过：晶体具有确定的熔点，非晶体没有确定的熔化温度。加热晶体的温度曲线上会出现水平平台——吸热熔化时温度保持不变；非晶体则逐渐软化，曲线上没有这样的平台。注意底线：没有确定熔点不等于不能熔化，玻璃、松香照样会软化和流动，只是没有一个明确的熔化温度。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'melt3',sdSvg(sdMeltingSvg(),'熔化曲线为教学示意；教材正文只要求“确定熔点/没有确定熔化温度”的区别。',{tag:'melting'}),.07,.57);
 sdPut(S,u,'melt3c',sdCard(340,536,600,42,['晶体：确定熔点；非晶体：没有确定熔化温度','不是“不能熔化”，而是逐渐软化、没有平台'],'底线提醒。',{stroke:SD_RED,bold:true}),.7,.95);
});
step(10,'教材实验很直观：把熔化的石蜡薄涂在玻璃片和单层云母片上，用烧热的烙铁头分别接触背面中央。玻璃片上的石蜡熔化区域近似圆形，说明玻璃沿各个方向导热性能相同；云母片上的熔化区域呈椭圆形，说明云母沿不同方向导热性能不同。同样的加热条件，熔化区域的形状暴露了材料内部的方向差异。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'wax4',sdSvg(sdWaxSvg(),'实验现象按教材图 2.4-4、2.4-5 及正文核对。',{tag:'wax'}),.07,.57);
 sdPut(S,u,'wax4c',sdCard(340,536,600,42,['玻璃片：熔化区近圆形；云母片：熔化区椭圆形','圆形说明各方向相同，椭圆说明方向不同'],'教材实验。',{stroke:SD_ORANGE,bold:true}),.7,.95);
});
step(10,'这种差异叫各向异性：有些晶体沿不同方向的导热性能不同，有些沿不同方向的导电性能不同，还有些沿不同方向的光学性质不同。方解石能把光分解为沿不同方向折射的两束光，形成双折射，是光学各向异性的例子。相反，非晶体沿各个方向的物理性质都一样，叫各向同性。注意，各向异性不是说“所有性质在所有方向全不同”，而是存在可测量的方向差异。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'aniso5',sdSvg(sdAnisotropySvg(),'各向异性、各向同性和方解石双折射按教材正文。',{tag:'anisotropy'}),.07,.57);
 sdPut(S,u,'aniso5c',sdCard(340,536,600,42,['各向异性：物理性质随方向不同；各向同性：各方向一样','典型例子：云母导热、方解石双折射'],'定义按教材。',{stroke:SD_PUR,bold:true}),.7,.95);
});
step(10,'常见金属没有规则形状，却有确定熔点，它们到底是哪类？显微图样给出答案：金属由许多细小晶粒组成，每个晶粒都是一个小的单晶体，有规则形状且各向异性；但这些小单晶体取向杂乱无章，所以金属整体没有确定几何形状，也不显示各向异性，只保留在一定压强下具有确定熔点的特征。这样的晶体叫多晶体。受潮粘成块的蔗糖也是多晶体，单个蔗糖晶粒是单晶体。底线：多晶体是晶体，不是非晶体。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'poly6',sdSvg(sdPolySvg(),'多晶体结构、性质和蔗糖例子按教材正文；晶粒示意。',{tag:'polycrystal'}),.07,.57);
 sdPut(S,u,'poly6c',sdCard(340,536,600,42,['单晶体：各向异性；多晶体：取向杂乱，宏观各向同性','多晶体仍有确定熔点——它是晶体，不是非晶体'],'本节最重要底线。',{stroke:SD_RED,bold:true}),.7,.95);
});
chapter('2 · 微观结构');
step(10,'为什么晶体的形状和物理性质与非晶体不同？人们很早就猜想晶体内部微粒按规则排列，但长期缺少证据。20 世纪初，X 射线在晶体上的衍射实验证实了这种假说；后来电子显微镜观察到铀、钍原子的像，扫描隧道显微镜观察到物质表面原子的排列。结论是：在各种晶体中，原子、分子或离子都按照一定规则排列，具有空间上的周期性。图中圆点是微粒振动的平衡位置，微粒本身并不静止。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'micro7',sdSvg(sdMicroSvg(),'周期性排列、食盐结构和实验证据按教材正文；离子尺寸与数量均示意。',{tag:'micro-structure'}),.07,.57);
 sdPut(S,u,'micro7c',sdCard(340,536,600,42,['晶体微粒按一定规则排列，具有空间上的周期性','X 射线衍射证实；圆点是振动平衡位置，不是静止'],'微观结构核心。',{stroke:SD_CYAN,bold:true}),.7,.95);
});
step(10,'这种周期性排列也常抽象称为空间点阵：把周期性重复出现的结构位置抽象成几何点组成的规则网格。教材练习用岩盐的平面结构做了简化分析：沿平行于正方形一边的分界线和沿对角线的分界线，离子受力情况不同，这有助于解释为什么敲碎的岩盐常仍呈立方形，而不容易沿任意斜线断开。宏观的规则外形，正是微观周期排列的外在表现。教材也提醒：实际晶体中的作用力更复杂，这里只是有用的简化模型。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'lattice8',sdSvg(sdLatticeShapeSvg(),'“空间点阵”为常用同义概念；教材原文表述为“空间上的周期性”。',{tag:'lattice-shape'}),.07,.57);
 sdPut(S,u,'lattice8c',sdCard(340,536,600,42,['空间点阵：微粒平衡位置的周期性几何抽象','规则外形来自规则排列；碎裂更容易沿晶格方向发生'],'简化模型有条件。',{stroke:SD_GREEN,bold:true}),.7,.95);
});
step(10,'空间点阵还能解释各向异性的来源。沿晶体的不同方向看，微粒的行列间距、排列次序和相互作用路径可能不同；例如在同一个正方形点阵里，沿边方向的相邻间距是 d，沿对角线方向变成 √2 d。导热、导电、光的传播都与微观相互作用有关，所以有些晶体会表现出方向差异。反过来，非晶体微粒排列没有长程周期规则，各方向统计上一样，就表现为各向同性。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'direct9',sdSvg(sdDirectionSvg(),'方向排列差异解释各向异性；正方形点阵是教材练习式的二维简化模型。',{tag:'direction'}),.07,.57);
 sdPut(S,u,'direct9c',sdCard(340,536,600,42,['不同方向微粒排列不同 → 物理性质可随方向不同','这是单晶体各向异性的微观根源；不是“所有性质都不同”'],'按教材思路解释。',{stroke:SD_PUR,bold:true}),.7,.95);
});
step(10,'同种微粒按不同规则排列，还会生成性质完全不同的晶体。碳原子若排列成层状结构，就是石墨：层与层之间距离较大、作用力较弱，所以石墨质地松软，可制作粉状润滑剂。若排列成原子间作用力很强的空间结构，就是金刚石：硬度很大，可用来切割玻璃。这个对比说明：物质性质不仅由“由什么微粒组成”决定，也由“微粒怎样排列”决定。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'carbon10',sdSvg(sdCarbonSvg(),'石墨、金刚石结构差异与用途按教材正文；结构图简化。',{tag:'carbon'}),.07,.57);
 sdPut(S,u,'carbon10c',sdCard(340,536,600,42,['石墨：层状、层间作用弱、松软；金刚石：作用强、硬度大','同为碳原子，排列不同性质迥异'],'教材对比。',{stroke:SD_GRAY,bold:true}),.7,.95);
});
chapter('3 · 转化与总结');
step(10,'物质是晶体还是非晶体，并不是绝对的。天然石英是晶体，熔化以后再凝固形成的石英玻璃就是非晶体；有些非晶体在一定条件下也可以转化为晶体。因此，判断时不能只看化学成分，要看微粒排列、外形和熔点等综合证据。教材本节只讲到这里；液晶虽然名字里有“晶体”，人教版教材把它安排在下一节“液体”中介绍，不属于本节的知识边界。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'convert11',sdSvg(sdConvertSvg(),'天然石英与石英玻璃的转化按教材正文；“有些非晶体可转化”不扩大为所有。',{tag:'conversion'}),.07,.57);
 sdPut(S,u,'convert11c',sdCard(340,536,600,42,['同种物质既可是晶体也可是非晶体：天然石英 ↔ 石英玻璃','液晶在人教版下一节“液体”，本节不展开'],'教材边界。',{stroke:SD_PUR,bold:true}),.7,.95);
});
step(10,'收束全节：固体分为晶体和非晶体。晶体有天然规则几何形状和确定熔点；非晶体没有规则外形，也没有确定熔化温度，但不是不能熔化。单晶体具有各向异性，多晶体由取向杂乱的小单晶体组成，宏观上不显示各向异性却仍是有确定熔点的晶体。微观上，晶体微粒按规则排列并具有空间周期性，这种排列解释规则外形和各向异性；同为碳原子，排列不同可形成石墨或金刚石；同种物质也可呈晶体或非晶体两种形态。',(S,u)=>{
 sdWipe(S,u);sdPut(S,u,'sum12',sdSvg(sdSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 sdPut(S,u,'sum12c',sdCard(340,540,600,42,['晶体/非晶体；单晶/多晶；宏观 ↔ 微观','底线：各向异性是单晶体；多晶体仍是晶体'],'收束全节。',{stroke:SD_BLUE,bold:true}),.7,.95);
});

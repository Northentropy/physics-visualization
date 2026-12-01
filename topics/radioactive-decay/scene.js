/* 放射性元素的衰变 · 分步导览。教材边界：半衰期只按"统计规律"处理；N=N₀(1/2)^(t/T₁/₂) 标注为教材半衰期定义的数学表达（答案PDF同式）。 */
const RD_RED='#dc2626',RD_ORANGE='#f97316',RD_GREEN='#059669',RD_CYAN='#0891b2',RD_BLUE='#2563eb',RD_PUR='#7c3aed',RD_GRAY='#64748b',RD_DARK='#1f2937';
registerType('rdSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('rdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function rdT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function rdLine(x1,y1,x2,y2,color=RD_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function rdHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function rdArrow(x1,y1,x2,y2,color=RD_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+rdHead(x2,y2,Math.atan2(dy,dx),color,7)}
function rdCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function rdRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function rdPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function rdSvg(html,tip='',extra={}){return{type:'rdSvg',html,tip,x:0,y:0,w:680,h:560,...extra}}
function rdCard(x,y,w,h,rows,tip='',extra={}){return{type:'rdCard',x,y,w,h,rows,tip,...extra}}
/* 核素记号：质量数上标、核电荷数下标、元素符号（与教材排版一致） */
function rdIso(x,y,A,Z,sym,c='th',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}><tspan baseline-shift="super" font-size="60%">${esc(A)}</tspan><tspan baseline-shift="sub" font-size="60%">${esc(Z)}</tspan>${esc(sym)}</text>`}
/* 衰变/核反应方程组：给定若干项，每项为 ['iso',A,Z,sym] 或纯文本，整体居中排布 */
function rdEq(x,y,parts,c='th',tip=''){
 const inner=parts.map(p=>typeof p==='string'?esc(p):`<tspan baseline-shift="super" font-size="58%">${esc(p[1])}</tspan><tspan baseline-shift="sub" font-size="58%">${esc(p[2])}</tspan>${esc(p[3])}`).join(' ');
 return`<text class="${c}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${inner}</text>`;
}
function rdNucleus(x,y,r,label,tip){return rdCircle(x,y,r,'var(--surface1)',RD_BLUE,'原子核示意。',1)+rdT(x,y,label,'th','middle',tip)}

/* ---------- 导览 SVG ---------- */
function rdIntroSvg(){
 let s='';
 s+=rdT(340,42,'炼金术失败了，但“点石成金”真的在自然界中发生——放射性衰变','th');
 const rows=[[170,140,'炼金术士的尝试','用化学方法把矿石变成黄金','全部失败',RD_GRAY],[510,140,'自然界的真实过程','放射性元素的原子核自发衰变','一直在发生',RD_GREEN]];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-140}" y="${y-58}" width="280" height="116" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-28,a,'th')+rdT(x,y+2,b,'tm')+rdT(x,y+32,c,'tm')});
 s+=rdArrow(300,140,380,140,RD_ORANGE,3.5,'两者的区别：衰变改变的是原子核本身，不是化学反应。')+rdT(340,102,'但','ts');
 s+=`<rect x="110" y="240" width="460" height="96" rx="16" fill="var(--surface1)" stroke="${RD_RED}" stroke-width="2.4"/>`;
 s+=rdT(340,270,'原子核自发地放出 α 粒子或 β 粒子','th');
 s+=rdT(340,300,'核电荷数变了 → 元素周期表中的位置变了 → 变成另一种原子核','tm');
 s+=rdT(340,330,'这种变化称为原子核的衰变（decay）','th');
 s+=`<rect x="120" y="392" width="440" height="64" rx="14" fill="var(--surface1)" stroke="${RD_PUR}" stroke-width="2"/>`;
 s+=rdT(340,416,'衰变不是化学变化：化学反应只动核外电子','tm');
 s+=rdT(340,440,'衰变动了原子核，元素随之改变','th');
 s+=rdT(340,486,'教材开篇问题：真的存在能让一种元素变成另一种元素的过程吗？','th');
 return s;
}
function rdAlphaSvg(){
 let s='';
 s+=rdT(340,42,'α 衰变：放出氦核，质量数减 4、电荷数减 2','th');
 /* 铀核 */
 s+=rdCircle(130,190,56,'var(--surface1)',RD_BLUE,'');
 s+=rdT(130,176,'²³⁸₉₂U','th');
 s+=rdT(130,200,'铀-238','ts');
 /* α 粒子飞出 */
 s+=rdCircle(300,190,16,'#fde68a',RD_ORANGE,'α 粒子 = ⁴₂He = 2 个质子 + 2 个中子');
 s+=rdT(300,190,'α','th');
 s+=rdArrow(322,190,392,190,RD_ORANGE,3.5,'放出 α 粒子（氦核）。');
 /* 钍核 */
 s+=rdCircle(470,190,52,'var(--surface1)',RD_GREEN,'');
 s+=rdT(470,176,'²³⁴₉₀Th','th');
 s+=rdT(470,200,'钍-234','ts');
 /* 方程 */
 rdEq(340,300,[['iso','238','92','U'],'→',['iso','234','90','Th'],'+',['iso','4','2','He']],'th','α 衰变方程：²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He');
 s+=`<rect x="90" y="336" width="270" height="70" rx="13" fill="var(--surface1)" stroke="${RD_BLUE}" stroke-width="2"/>`;
 s+=rdT(225,358,'质量数：238 = 234 + 4','th');
 s+=rdT(225,382,'电荷数：92 = 90 + 2','th');
 s+=`<rect x="380" y="336" width="270" height="70" rx="13" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2"/>`;
 s+=rdT(515,358,'核电荷数减 2','th');
 s+=rdT(515,382,'周期表中位置向前移动 2 位','tm');
 s+=rdT(340,470,'衰变前后：质量数之和、电荷数之和都守恒——这是核反应的通用规律','th');
 return s;
}
function rdBetaSvg(){
 let s='';
 s+=rdT(340,42,'β 衰变：放出电子，质量数不变、电荷数加 1','th');
 s+=rdCircle(130,180,56,'var(--surface1)',RD_BLUE,'');
 s+=rdT(130,166,'²³⁴₉₀Th','th');
 s+=rdT(130,190,'钍-234','ts');
 s+=rdArrow(196,180,300,180,RD_ORANGE,3.5,'放出 β 粒子（电子）。');
 s+=rdCircle(340,180,14,'#fecaca',RD_RED,'β 粒子 = ⁰₋₁e');
 s+=rdT(340,180,'β','th');
 s+=rdCircle(480,180,56,'var(--surface1)',RD_PUR,'');
 s+=rdT(480,166,'²³⁴₉₁Pa','th');
 s+=rdT(480,190,'镤-234','ts');
 rdEq(340,292,[['iso','234','90','Th'],'→',['iso','234','91','Pa'],'+',['iso','0','−1','e']],'th','β 衰变方程：²³⁴₉₀Th → ²³⁴₉₁Pa + ⁰₋₁e');
 s+=`<rect x="90" y="328" width="270" height="70" rx="13" fill="var(--surface1)" stroke="${RD_BLUE}" stroke-width="2"/>`;
 s+=rdT(225,350,'质量数：234 = 234 + 0','th');
 s+=rdT(225,374,'电荷数：90 = 91 + (−1)','th');
 s+=`<rect x="380" y="328" width="270" height="70" rx="13" fill="var(--surface1)" stroke="${RD_PUR}" stroke-width="2"/>`;
 s+=rdT(515,350,'质量数不变、电荷数加 1','th');
 s+=rdT(515,374,'周期表中位置向后移动 1 位','tm');
 s+=rdT(340,452,'电子的质量数视为 0、电荷数为 −1（电子质量远小于核子）','tm');
 s+=rdT(340,482,'“电荷数之和”指代数和：90 = 91 + (−1)','ts');
 return s;
}
function rdBetaNatureSvg(){
 let s='';
 s+=rdT(340,42,'β 衰变的实质：核内的中子转化成质子和电子','th');
 /* 中子 */
 s+=rdCircle(140,170,40,'var(--surface1)',RD_BLUE,'');
 rdIso(140,170,'1','0','n','th','middle','中子 n（¹₀n）');
 /* 箭头 */
 s+=rdArrow(196,170,286,170,RD_ORANGE,3.5,'中子转化');
 /* 质子 + 电子 */
 s+=rdCircle(380,140,34,'var(--surface1)',RD_GREEN,'');
 rdIso(380,140,'1','1','H','th','middle','质子 = ¹₁H');
 s+=rdCircle(430,215,20,'#fecaca',RD_RED,'电子 e⁻');
 rdIso(430,215,'0','−1','e','tm','middle','电子 ⁰₋₁e');
 /* 方程 */
 s+=`<rect x="80" y="280" width="520" height="64" rx="14" fill="var(--surface1)" stroke="${RD_BLUE}" stroke-width="2.2"/>`;
 rdEq(340,312,[['iso','1','0','n'],'→',['iso','1','1','H'],'+',['iso','0','−1','e']],'th','转化方程：¹₀n → ¹₁H + ⁰₋₁e');
 /* 新核变化 */
 const rows=[[170,404,'少一个中子','中子数 −1',RD_BLUE],[510,404,'多一个质子','电荷数 +1',RD_GREEN]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-140}" y="${y-50}" width="280" height="100" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-22,a,'th')+rdT(x,y+8,b,'tm')+rdT(x,y+34,'质量数不变','ts')});
 s+=rdT(340,470,'转化产生的电子发射到核外就是 β 粒子；同时还产生中微子（质量数、电荷数都为 0）','tm');
 return s;
}
function rdGammaSvg(){
 let s='';
 s+=rdT(340,42,'γ 射线：高能态原子核向低能级跃迁放出的光子','th');
 /* 能级图 */
 s+=rdLine(120,110,300,110,RD_PUR,2.5,false,1,'原子核的能量也是不连续的，只能取一系列不连续的数值——存在能级，能级越低越稳定。');
 s+=rdLine(120,250,300,250,RD_BLUE,2.5);
 s+=rdT(105,110,'高能级','tm','end')+rdT(105,250,'低能级','tm','end');
 s+=rdCircle(210,110,10,'var(--surface1)',RD_PUR,'放射性衰变产生的新核常处于高能级。');
 s+=rdArrow(210,128,210,232,RD_ORANGE,3.5,'向低能级跃迁');
 /* γ 光子 */
 for(let i=0;i<3;i++){const yy=160+i*22;s+=rdLine(240,yy,290,yy-14,RD_RED,2.4)+rdLine(240,yy+7,290,yy-7,RD_RED,2.4)}
 s+=rdT(330,190,'γ 光子','th','start')+rdT(330,216,'（电磁波）','tm','start');
 /* 右侧说明 */
 s+=`<rect x="360" y="90" width="270" height="180" rx="15" fill="var(--surface1)" stroke="${RD_RED}" stroke-width="2"/>`;
 s+=rdT(495,120,'γ 衰变的特点','th');
 s+=rdT(495,152,'质量数不变','tm');
 s+=rdT(495,180,'电荷数不变','tm');
 s+=rdT(495,208,'核素不变，只放出 γ 光子','tm');
 s+=`<rect x="90" y="330" width="500" height="80" rx="14" fill="var(--surface1)" stroke="${RD_ORANGE}" stroke-width="2"/>`;
 s+=rdT(340,356,'α、β 衰变产生的新核常处高能级 → 跃迁放 γ 光子','tm');
 s+=rdT(340,384,'连续衰变时 α、β、γ 三种射线会同时出现','th');
 s+=rdT(340,470,'原子核能量和原子能量一样是量子化的：只能取不连续的值','th');
 return s;
}
function rdChainSvg(){
 let s='';
 s+=rdT(340,42,'衰变链：一个铀核连续衰变，元素一站站向后走','th');
 const y=170;
 /* U238 */
 s+=rdCircle(80,y,44,'var(--surface1)',RD_BLUE,'');
 rdIso(80,y,'238','92','U','th','middle','²³⁸₉₂U 铀-238');
 s+=rdT(80,y+62,'α 衰变','tm');
 /* Th234 */
 s+=rdCircle(250,y,42,'var(--surface1)',RD_GREEN,'');
 rdIso(250,y,'234','90','Th','th','middle','²³⁴₉₀Th 钍-234（图5.2-1、5.2-2）');
 s+=rdT(250,y+62,'β 衰变','tm');
 /* Pa234 */
 s+=rdCircle(420,y,42,'var(--surface1)',RD_PUR,'');
 rdIso(420,y,'234','91','Pa','th','middle','²³⁴₉₁Pa 镤-234');
 s+=rdT(420,y+62,'继续衰变','tm');
 /* … */
 s+=rdCircle(560,y,40,'var(--surface1)',RD_GRAY,'');
 rdT(560,y,'…','th');
 s+=rdT(560,y+62,'链还长','tm');
 /* 箭头和粒子 */
 s+=rdArrow(128,y,204,y,RD_ORANGE,3)+rdCircle(166,y-16,9,'#fde68a',RD_ORANGE,'放出 α 粒子 ⁴₂He')+rdT(166,y-32,'α','tiny');
 s+=rdArrow(296,y,370,y,RD_RED,3)+rdCircle(333,y+18,8,'#fecaca',RD_RED,'放出 β 粒子（电子）')+rdT(333,y+34,'β','tiny');
 s+=rdArrow(466,y,516,y,RD_ORANGE,3.5,'同时常伴随 γ 光子');
 s+=`<rect x="80" y="300" width="520" height="86" rx="14" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2"/>`;
 s+=rdT(340,326,'每一步都守恒：衰变前后质量数之和、电荷数之和相等','th');
 s+=rdT(340,354,'连续衰变时有的核 α 衰变、有的 β 衰变，同时伴随 γ 辐射','tm');
 s+=rdT(340,380,'所以放射性物质发出的射线常同时含 α、β、γ 三种','tm');
 s+=rdT(340,456,'衰变链上每个新核的核电荷数都在变','th');
 s+=rdT(340,480,'元素沿周期表逐步移动，直到变成稳定核素','ts');
 return s;
}
function rdReactionSvg(){
 let s='';
 s+=rdT(340,42,'衰变是自发的；核反应需要其他粒子轰击——但都守恒','th');
 /* 左：衰变 */
 s+=`<rect x="60" y="90" width="260" height="220" rx="16" fill="var(--surface1)" stroke="${RD_BLUE}" stroke-width="2.2"/>`;
 s+=rdT(190,116,'放射性衰变','th');
 s+=rdT(190,146,'原子核自发变化','tm');
 s+=rdT(190,172,'不需要外界轰击','tm');
 rdEq(190,220,[['iso','238','92','U'],'→',['iso','234','90','Th'],'+',['iso','4','2','He']],'tm','自发放出 α 粒子');
 s+=rdT(190,262,'放出 α、β、γ 射线','tm');
 /* 右：核反应 */
 s+=`<rect x="360" y="90" width="260" height="220" rx="16" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2.2"/>`;
 s+=rdT(490,116,'人工核反应','th');
 s+=rdT(490,146,'其他粒子轰击原子核','tm');
 s+=rdT(490,172,'卢瑟福：α 粒子轰氮核','tm');
 rdEq(490,220,[['iso','14','7','N'],'+',['iso','4','2','He'],'→',['iso','17','8','O'],'+',['iso','1','1','H']],'tm','¹⁴₇N + ⁴₂He → ¹⁷₈O + ¹₁H');
 s+=rdT(490,262,'人类第一次人工转变原子核','tm');
 /* 共性 */
 s+=`<rect x="80" y="350" width="520" height="70" rx="14" fill="var(--surface1)" stroke="${RD_ORANGE}" stroke-width="2"/>`;
 s+=rdT(340,376,'共性：质量数守恒、电荷数守恒','th');
 s+=rdT(340,404,'也可用质子、中子、γ 光子轰击原子核做研究、造新元素','tm');
 s+=rdT(340,450,'衰变是核内部自身因素决定的自发过程','th');
 s+=rdT(340,474,'核反应是被外界粒子触发的人工过程','tm');
 return s;
}
function rdRadonCurveSvg(){
 let s='';
 s+=rdT(340,42,'氡-222 的衰变：每过一个半衰期，剩余质量减半（教材图5.2-4）','th');
 const x0=110,y0=400,gw=380,gh=270;
 /* 轴 */
 s+=rdLine(x0,y0,x0+gw,y0,RD_GRAY,1.6)+rdHead(x0+gw,y0,0,RD_GRAY,6);
 s+=rdLine(x0,y0,x0,y0-gh,RD_GRAY,1.6)+rdHead(x0,y0-gh,-Math.PI/2,RD_GRAY,6);
 s+=rdT(x0+gw-8,y0+36,'t / d','tm','end')+rdT(x0-14,y0-gh-10,'m/m₀','tm','end')+rdT(x0-4,y0+2,'O','tiny','end');
 /* 刻度 */
 for(let i=0;i<=3;i++){const t=i*3.8,x=x0+gw*t/11.4;s+=rdLine(x,y0,x,y0+6,RD_GRAY,1.2)+rdT(x,y0+18,(t).toFixed(1),'tiny')}
 for(const f of [1,.5,.25,.125]){const y=y0-gh*f;s+=rdLine(x0,y,x0+gw,y,RD_GRAY,1,true,.5)+rdT(x0-8,y,(''+f).replace('0.','.'),'tiny','end')}
 /* 曲线 m/m0 = 0.5^(t/3.8) */
 const pts=[];for(let i=0;i<=140;i++){const t=11.4*i/140;x=x0+gw*t/11.4;y=y0-gh*Math.pow(.5,t/3.8);pts.push([x,y])}
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${RD_BLUE}" stroke-width="3" data-tip="${esc('剩余氡的质量与初始质量之比随时间指数下降。')}"/>`;
 /* 半衰期点 */
 const marks=[[0,1,'t=0'],[3.8,.5,'3.8 d：剩 1/2'],[7.6,.25,'7.6 d：剩 1/4'],[11.4,.125,'11.4 d：剩 1/8']];
 marks.forEach(([t,f,lab],i)=>{const x=x0+gw*t/11.4,y=y0-gh*f;s+=rdCircle(x,y,5,i===0?RD_DARK:RD_RED,'var(--surface)','');s+=rdT(x,y-14,lab,'tiny')});
 s+=rdT(340,468,'氡222 每过 3.8 d 就有一半发生 α 衰变；再过 3.8 d 剩 1/4……','th');
 return s;
}
function rdHalfLifeDiffSvg(){
 let s='';
 s+=rdT(340,42,'不同放射性元素，半衰期可以差非常多','th');
 const rows=[
  [200,130,'氡-222','T₁/₂ = 3.8 d','α 衰变为钋-218',RD_ORANGE],
  [480,130,'镭-226','T₁/₂ = 1 620 年','α 衰变为氡-222',RD_GREEN],
  [200,260,'铀-238','T₁/₂ = 4.5×10⁹ 年','α 衰变为钍-234',RD_BLUE],
  [480,260,'碳-14','T₁/₂ = 5 730 年','β 衰变为氮-14（后文详述）',RD_PUR]
 ];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-140}" y="${y-54}" width="280" height="108" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-26,a,'th')+rdT(x,y+2,b,'th')+rdT(x,y+30,c,'tm')});
 s+=`<rect x="100" y="380" width="480" height="76" rx="14" fill="var(--surface1)" stroke="${RD_RED}" stroke-width="2"/>`;
 s+=rdT(340,404,'半衰期长短差别巨大：天、年、十亿年都有','th');
 s+=rdT(340,432,'用“半衰期”这个统一尺度描述衰变快慢','tm');
 return s;
}
function rdStatisticsSvg(){
 let s='';
 s+=rdT(340,42,'单个原子核何时衰变不可预测——半衰期是统计规律','th');
 /* 大量核示意：24 个点，一半已衰变 */
 let dots='';
 for(let i=0;i<24;i++){
  const cx=90+(i%6)*100,cy=140+Math.floor(i/6)*46,dec=(i%2===0);
  dots+=rdCircle(cx,cy,13,dec?'#e5e7eb':'var(--surface1)',dec?RD_GRAY:RD_BLUE,'',{tip:dec?'已衰变的原子核（示意）':'未衰变的原子核（示意）'});
  dots+=rdT(cx,cy,dec?'已变':'未变','tiny');
 }
 s+=`<rect x="60" y="80" width="540" height="220" rx="14" fill="var(--sunk)" stroke="var(--border)"/>`+dots;
 s+=rdT(330,318,'对一个特定的氡核：可能下 1 s 就衰变，也可能 200 万年后才衰变','tm');
 const rows=[[140,430,'单个微观事件','不可以预测',RD_GRAY],[540,430,'大量原子核的行为','可以统计预言：过一个半衰期约剩一半',RD_GREEN]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-160}" y="${y-46}" width="320" height="92" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-20,a,'th')+rdT(x,y+12,b,'tm')});
 s+=rdT(340,488,'量子理论对大量原子核作统计预测；半衰期描述的正是这种统计规律','th');
 return s;
}
function rdIndependentSvg(){
 let s='';
 s+=rdT(340,42,'半衰期由核内部自身因素决定——外界条件改变不了它','th');
 /* 一个核 + 外界因素 */
 s+=rdCircle(150,190,52,'var(--surface1)',RD_BLUE,'');
 rdIso(150,190,'222','86','Rn','th','middle','氡-222 原子核');
 const rows=[
  [360,110,'单质存在','放射性不变',RD_GRAY],
  [560,110,'形成化合物','放射性不变',RD_GRAY],
  [360,220,'施加压力','半衰期不变',RD_GRAY],
  [560,220,'提高温度','半衰期不变',RD_GRAY]
 ];
 rows.forEach(([x,y,a,b])=>{s+=`<rect x="${x-105}" y="${y-40}" width="210" height="80" rx="13" fill="var(--surface1)" stroke="${RD_GRAY}" stroke-width="1.6"/>`+rdT(x,y-12,a,'tm')+rdT(x,y+16,b,'ts')});
 s+=rdArrow(210,190,255,190,RD_GRAY,2,true,'这些都作用在核外');
 s+=`<rect x="90" y="330" width="500" height="86" rx="14" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2"/>`;
 s+=rdT(340,356,'因为压力、温度、化合都不会影响原子核的结构','th');
 s+=rdT(340,384,'衰变快慢只由核内部自身因素决定','tm');
 s+=rdT(340,470,'注意：这和化学反应速率受温度影响完全不同','th');
 return s;
}
function rdFormulaSvg(){
 let s='';
 s+=rdT(340,42,'剩余核数随时间指数下降：每过一个半衰期，剩一半','th');
 /* 公式卡 */
 s+=`<rect x="110" y="80" width="460" height="86" rx="15" fill="var(--surface1)" stroke="${RD_BLUE}" stroke-width="2.4"/>`;
 s+=rdT(340,110,'N = N₀ × (1/2)^(t / T₁/₂)','th');
 s+=rdT(340,140,'t 是经过的时间，T₁/₂ 是半衰期；t = k·T₁/₂ 时剩 N₀/2ᵏ','tm');
 /* 表格 */
 const rows=[['经过时间','t = 0','t = T₁/₂','t = 2T₁/₂','t = 3T₁/₂'],['剩余比例 N/N₀','1','1/2','1/4','1/8'],['氡-222 对应时间','0','3.8 d','7.6 d','11.4 d']];
 const cw=[150,105,105,105,105],x0=90,y0=250;
 s+=`<rect x="${x0}" y="${y0}" width="570" height="110" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,ri)=>{let xx=x0;r.forEach((c,ci)=>{s+=rdT(xx+cw[ci]/2,y0+18+ri*32,c,ri===0?'th':'tm');xx+=cw[ci]});if(ri<2)s+=rdLine(x0,y0+36+ri*32,x0+570,y0+36+ri*32,RD_GRAY,1,true,.5)});
 s+=rdT(340,420,'适用条件：大量原子核的统计平均；单个核没有“剩一半”的说法','th');
 s+=rdT(340,470,'这正是教材图5.2-4 中 m/m₀ 取值 1、1/2、1/4、1/8 的来源','tm');
 return s;
}
function rdIsotopesSvg(){
 let s='';
 s+=rdT(340,42,'放射性同位素：核素相同、用途不同的“放射性标记”','th');
 const cards=[
  [170,130,'射线测厚','γ 射线穿过钢板，越厚透过越弱','轧钢自动测厚',RD_CYAN],
  [510,130,'放射治疗','分裂越快的细胞对射线越敏感','癌细胞被优先破坏',RD_RED],
  [170,270,'示踪原子','同位素化学性质相同，带“放射性标记”','¹³¹I 查甲状腺、磷肥追踪',RD_GREEN],
  [510,270,'培育与保鲜','γ 射线照射种子诱变、照射食品杀菌','新品种与更长保存期',RD_PUR]
 ];
 cards.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-145}" y="${y-62}" width="290" height="124" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-34,a,'th')+rdT(x,y-6,b,'tm')+rdT(x,y+28,c,'ts')});
 s+=`<rect x="90" y="380" width="500" height="70" rx="14" fill="var(--surface1)" stroke="${RD_ORANGE}" stroke-width="2"/>`;
 s+=rdT(340,404,'天然放射性同位素 40 多种，人工已达 3000 多种','th');
 s+=rdT(340,432,'人工同位素放射强度易控制、半衰期短，废料好处理','tm');
 s+=rdT(340,472,'同位素质子数相同 → 核外电子数相同 → 化学性质相同','th');
 return s;
}
function rdTracerSvg(){
 let s='';
 s+=rdT(340,42,'示踪原子：同位素化学性质相同，带“放射性标记”可被探测','th');
 /* 左：同位素对比 */
 s+=`<rect x="50" y="80" width="270" height="150" rx="14" fill="var(--surface1)" stroke="${RD_CYAN}" stroke-width="2"/>`;
 s+=rdT(185,108,'碘的两种同位素','th');
 rdIso(120,150,'127','53','I','th','middle','¹²⁷₅₃I 稳定碘');
 rdIso(250,150,'131','53','I','th','middle','¹³¹₅₃I 放射性碘');
 s+=rdT(185,190,'质子数相同（53）→ 核外电子数相同','tm');
 s+=rdT(185,214,'化学性质完全相同','th');
 /* 中：标记 */
 s+=rdCircle(360,155,46,'var(--surface1)',RD_GREEN,'');
 s+=rdT(360,143,'放射性','th');
 s+=rdT(360,165,'标记','th');
 s+=rdT(360,190,'仪器可探测','tm');
 /* 右：两个例子 */
 s+=`<rect x="430" y="80" width="210" height="150" rx="14" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2"/>`;
 s+=rdT(535,110,'¹³¹I 碘油','tm');
 s+=rdT(535,140,'注射后在颈部甲状腺处','tm');
 s+=rdT(535,168,'出现放射性高亮','tm');
 s+=rdT(535,200,'诊断甲状腺疾病','th');
 s+=`<rect x="50" y="270" width="590" height="110" rx="14" fill="var(--surface1)" stroke="${RD_PUR}" stroke-width="2"/>`;
 s+=rdT(345,298,'磷的放射性同位素做肥料喷在棉花叶面','th');
 s+=rdT(345,326,'每隔一段时间用探测器测各部位放射性强度','tm');
 s+=rdT(345,356,'解决：吸收率最高的时期、磷的存留时间、体内分布','tm');
 s+=rdT(340,470,'示踪原子：放射性同位素参与所有化学反应，却能被仪器“看见”','th');
 return s;
}
function rdCarbon14Svg(){
 let s='';
 s+=rdT(340,42,'碳-14 测年：数一数碳-14 还剩几个半衰期','th');
 /* 产生 */
 s+=`<rect x="60" y="80" width="250" height="120" rx="14" fill="var(--surface1)" stroke="${RD_CYAN}" stroke-width="2"/>`;
 s+=rdT(185,106,'大气中不断产生','th');
 rdEq(185,142,[['iso','14','7','N'],'+',['iso','1','0','n'],'→',['iso','14','6','C'],'+',['iso','1','1','H']],'tm','宇宙射线→中子轰氮核');
 s+=rdT(185,182,'¹⁴₆C 半衰期 5 730 年','tm');
 /* 衰变 */
 s+=`<rect x="370" y="80" width="250" height="120" rx="14" fill="var(--surface1)" stroke="${RD_RED}" stroke-width="2"/>`;
 s+=rdT(495,106,'碳-14 不断衰变','th');
 rdEq(495,142,[['iso','14','6','C'],'→',['iso','14','7','N'],'+',['iso','0','−1','e']],'tm','β 衰变为氮-14');
 s+=rdT(495,182,'活物与大气交换碳，比例稳定','tm');
 /* 死后 */
 s+=`<rect x="60" y="240" width="560" height="110" rx="14" fill="var(--surface1)" stroke="${RD_GREEN}" stroke-width="2"/>`;
 s+=rdT(340,268,'生物死亡后：碳-14 只衰变、不补充','th');
 s+=rdT(340,296,'每过 5 730 年含量减半：剩 1/2 → 约 5 730 年；剩 1/4 → 约 11 460 年','tm');
 s+=rdT(340,326,'北京饭店地基榆树：碳-14 测定距今 29 285±1 350 年，据此停止下挖','tm');
 s+=rdT(340,452,'碳-14 测年只适用于生前与大气交换过碳的有机遗骸','th');
 s+=rdT(340,476,'它数的是半衰期个数，不是精确到年的钟','ts');
 return s;
}
function rdSummarySvg(){
 let s='';
 s+=rdT(340,42,'本节主线：衰变方程 → 守恒规律 → 半衰期 → 应用','th');
 const cards=[
  [170,140,'α、β、γ 衰变','α 放氦核、β 放电子、γ 放光子','β 实质：中子→质子+电子',RD_BLUE],
  [510,140,'守恒规律','衰变与核反应都守恒','质量数之和、电荷数之和相等',RD_GREEN],
  [170,300,'半衰期','有半数原子核衰变的时间','统计规律，单个核不可预测',RD_ORANGE],
  [510,300,'应用与测年','同位素测厚、治疗、示踪','碳-14 每 5 730 年减半',RD_PUR]
 ];
 cards.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-150}" y="${y-66}" width="300" height="132" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+rdT(x,y-36,a,'th')+rdT(x,y-8,b,'tm')+rdT(x,y+26,c,'ts')});
 s+=`<rect x="90" y="420" width="500" height="60" rx="14" fill="var(--surface1)" stroke="${RD_RED}" stroke-width="2"/>`;
 s+=rdT(340,444,'记住两条底线：方程先查守恒；半衰期只管大量原子核','th');
 s+=rdT(340,470,'衰变快慢与化学状态、外部条件无关','tm');
 return s;
}

chapter('1 · 衰变与守恒');
step(12,'古代炼金术士想用化学方法把矿石变成黄金，全部失败。但教材开篇告诉我们：类似“点石成金”的事一直在自然界中发生——这就是伴随天然放射现象发生的原子核“衰变”过程。原子核自发地放出 α 粒子或 β 粒子，由于核电荷数变了，它在元素周期表中的位置就变了，变成另一种原子核，这种变化称为原子核的衰变（decay）。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'intro1',rdSvg(rdIntroSvg(),'衰变定义按教材原文。',{tag:'intro'}),.07,.56);
 rdPut(S,u,'intro1c',rdCard(340,516,600,44,['衰变：原子核自发放出 α 或 β 粒子','核电荷数变 → 元素改变 → 变成另一种原子核'],'衰变是原子核自身的变化，不是化学反应。',{stroke:RD_RED,bold:true}),.68,.95);
});
step(12,'先看 α 衰变。铀-238 放出一个 α 粒子后，质量数减少 4、电荷数减少 2，成为钍-234（教材图5.2-1）。α 粒子就是氦核 ⁴₂He。衰变方程为 ²³⁸₉₂U→²³⁴₉₀Th+⁴₂He；可以看到衰变前后质量数之和、电荷数之和都相等。由于电荷数减 2，新核在元素周期表中向前移动 2 位。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'alpha2',rdSvg(rdAlphaSvg(),'α 衰变方程与守恒关系按教材原文。',{tag:'alpha'}),.07,.58);
 rdPut(S,u,'alpha2c',rdCard(340,518,600,42,['α 衰变：质量数 −4，电荷数 −2','守恒：238=234+4，92=90+2'],'电荷数减 2 → 周期表向前移 2 位。',{stroke:RD_BLUE,bold:true}),.7,.95);
});
step(12,'铀-238 的衰变产物钍-234 也有放射性，它能放出一个 β 粒子变为镤-234（教材图5.2-2）。β 衰变方程为 ²³⁴₉₀Th→²³⁴₉₁Pa+⁰₋₁e。注意电子的质量数视为 0、电荷数为 −1：新核质量数不变，电荷数反而加 1，所以它在元素周期表中向后移动 1 位。“电荷数之和”指的是代数和：90=91+(−1)。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'beta3',rdSvg(rdBetaSvg(),'β 衰变方程按教材原文；电子电荷数 −1。',{tag:'beta'}),.07,.58);
 rdPut(S,u,'beta3c',rdCard(340,518,600,42,['β 衰变：质量数不变，电荷数 +1','守恒：234=234+0，90=91+(−1)'],'质量数不变、电荷数加 1。',{stroke:RD_PUR,bold:true}),.7,.95);
});
step(12,'β 粒子是电子流，可原子核里根本没有电子——β 粒子从哪里来？进一步研究发现，β 衰变的实质是核内的中子转化成一个质子和一个电子：¹₀n→¹₁H+⁰₋₁e。转化产生的电子发射到核外就是 β 粒子；与此同时新核少了一个中子、却增加了一个质子，所以质量数不变、电荷数增加 1。教材脚注还说明：转化同时产生中微子，它的质量数和电荷数都是 0。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'betaN4',rdSvg(rdBetaNatureSvg(),'β 衰变实质按教材方程 ¹₀n→¹₁H+⁰₋₁e。',{tag:'beta-nature'}),.07,.58);
 rdPut(S,u,'betaN4c',rdCard(340,518,600,42,['中子 → 质子 + 电子（+ 中微子）','新核：中子 −1、质子 +1，质量数不变'],'β 电子来自核内，不是核外电子。',{stroke:RD_GREEN,bold:true}),.7,.95);
});
step(12,'原子核的能量和原子的能量一样，其变化是不连续的，也存在能级，能级越低越稳定。放射性的原子核发生 α、β 衰变后产生的新核常处于高能级，它要向低能级跃迁并放出 γ 光子。所以 γ 射线经常伴随 α、β 射线产生；当放射性物质连续衰变时，有的核 α 衰变、有的 β 衰变，同时伴随 γ 辐射，发出的射线就会同时具有 α、β、γ 三种。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'gamma5',rdSvg(rdGammaSvg(),'γ 射线伴随 α/β 射线产生按教材原文。',{tag:'gamma'}),.07,.58);
 rdPut(S,u,'gamma5c',rdCard(340,518,600,42,['γ 衰变：放出 γ 光子，质量数、电荷数都不变','高能级→低能级跃迁放光子，γ 常伴随 α/β 出现'],'γ 射线不改变核素本身。',{stroke:RD_RED,bold:true}),.7,.95);
});
step(12,'把衰变连起来看：铀-238 先 α 衰变成钍-234，钍-234 又 β 衰变成镤-234，新核继续衰变……一条衰变链上，元素沿周期表逐步移动，每一步都守恒。教材图5.2-2 展示的正是钍-234 的 β 衰变；实际衰变链还要走很长，直到变成稳定的核素。这也解释了为什么放射性物质的射线里常同时有 α、β、γ 三种。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'chain6',rdSvg(rdChainSvg(),'衰变链按教材图5.2-1、5.2-2 的铀-238→钍-234→镤-234 整理。',{tag:'decay-chain'}),.07,.58);
 rdPut(S,u,'chain6c',rdCard(340,518,600,42,['衰变链：²³⁸₉₂U→²³⁴₉₀Th→²³⁴₉₁Pa→…','每步守恒，元素逐位移动'],'直到变成稳定核素。',{stroke:RD_ORANGE,bold:true}),.7,.95);
});
step(12,'衰变是原子核的自发变化，科学家更希望人工控制原子核的变化。卢瑟福用 α 粒子轰击氮原子核，产生氧-17 和一个质子：¹⁴₇N+⁴₂He→¹⁷₈O+¹₁H，这是人类第一次实现的原子核人工转变。用质子、中子甚至 γ 光子轰击原子核都可以实现转变，用来研究原子核结构、发现和制造新元素。注意：核反应和衰变一样，质量数守恒、电荷数守恒。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'react7',rdSvg(rdReactionSvg(),'卢瑟福核反应方程按教材原文。',{tag:'nuclear-reaction'}),.07,.58);
 rdPut(S,u,'react7c',rdCard(340,518,600,42,['衰变：自发，不需轰击','核反应：被粒子轰击触发，二者都守恒'],'人工转变原子核。',{stroke:RD_GREEN,bold:true}),.7,.95);
});

chapter('2 · 半衰期');
step(12,'放射性同位素衰变的快慢有一定规律。教材以氡-222 为例：它经过 α 衰变变成钋-218，图5.2-4 中纵坐标是任意时刻氡的质量与初始质量之比 m/m₀。测量发现每过 3.8 d 就有一半的氡衰变：3.8 d 后剩一半，7.6 d 后剩 1/4，11.4 d 后剩 1/8。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'radon8',rdSvg(rdRadonCurveSvg(),'氡衰变数据按教材图5.2-4。',{tag:'radon-half'}),.07,.58);
 rdPut(S,u,'radon8c',rdCard(340,518,600,42,['氡-222 半衰期：3.8 d','每过一个半衰期，剩余减半'],'教材图5.2-4 的 m/m₀ 曲线。',{stroke:RD_BLUE,bold:true}),.7,.95);
});
step(12,'放射性元素的原子核有半数发生衰变所需的时间，叫作这种元素的半衰期（half life）。不同放射性元素半衰期不同，甚至差别非常大：氡-222 是 3.8 天，镭-226 是 1 620 年，铀-238 竟长达 4.5×10⁹ 年，碳-14 是 5 730 年。半衰期成了描述衰变快慢的统一尺度。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'hlDiff9',rdSvg(rdHalfLifeDiffSvg(),'各核素半衰期数值按教材原文。',{tag:'half-life-diff'}),.07,.58);
 rdPut(S,u,'hlDiff9c',rdCard(340,518,600,42,['半衰期：有半数原子核衰变所需的时间','3.8 d ～ 4.5×10⁹ 年，差别巨大'],'教材原文数值。',{stroke:RD_GREEN,bold:true}),.7,.95);
});
step(12,'对一个特定的氡原子核，我们只知道它发生衰变的概率，不知道它将何时衰变：可能下 1 s 就衰变，也可能 10 min 之内衰变，也可能 200 万年之后再衰变。然而量子理论可以对大量原子核的行为作出统计预测——例如 1 s 后、10 min 后各会剩下百分之几没有衰变。放射性元素的半衰期，描述的就是这样的统计规律，这是微观世界“单个微观事件不可以预测”的体现。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'stat10',rdSvg(rdStatisticsSvg(),'统计规律按教材原文表述。',{tag:'statistics'}),.07,.58);
 rdPut(S,u,'stat10c',rdCard(340,518,600,42,['单个核：何时衰变不可预测','大量核：半衰期给出准确的统计预言'],'半衰期是统计规律，不是定时器。',{stroke:RD_ORANGE,bold:true}),.7,.95);
});
step(12,'放射性元素衰变的快慢由核内部自身的因素决定，跟原子所处的化学状态和外部条件没有关系：不管它以单质存在还是形成化合物，施加压力、提高温度，都不能改变它的半衰期。因为这些外界作用都不会影响原子核的结构——注意这和化学反应速率受温度影响完全不同。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'indep11',rdSvg(rdIndependentSvg(),'半衰期不受外界条件影响按教材原文。',{tag:'independent'}),.07,.58);
 rdPut(S,u,'indep11c',rdCard(340,518,600,42,['单质/化合物/加压/加热：半衰期都不变','原因：外界条件不影响原子核结构'],'衰变快慢只由核内部决定。',{stroke:RD_CYAN,bold:true}),.7,.95);
});
step(12,'由半衰期定义可以写出剩余核数的计算式 N=N₀(1/2)^(t/T₁/₂)（习题答案用的正是 m=m₀(1/2)^(t/T) 同一形式）：t 是经过的时间，T₁/₂ 是半衰期，经过 k 个半衰期就剩 N₀ 的 1/2ᵏ。对氡-222：3.8 d 剩一半、7.6 d 剩四分之一、11.4 d 剩八分之一——这正是图5.2-4 中 m/m₀ 取值 1、1/2、1/4、1/8 的来源。记住它只对大量原子核的统计平均成立。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'formula12',rdSvg(rdFormulaSvg(),'N=N₀(1/2)^(t/T₁/₂) 为半衰期定义的数学表达，与习题答案公式一致。',{tag:'half-formula'}),.07,.58);
 rdPut(S,u,'formula12c',rdCard(340,518,600,42,['每过一个半衰期，剩余核数减半','t=k·T₁/₂ 时剩 N₀/2ᵏ'],'统计平均意义下成立。',{stroke:RD_BLUE,bold:true}),.7,.95);
});

chapter('3 · 应用');
step(12,'放射性同位素有广泛应用。工业上用 γ 射线测厚：钢板越厚透过的射线越弱，轧钢厂据此自动控制厚度。医疗上用放射治疗：分裂越快的细胞组织对射线耐受越弱，癌细胞被优先破坏。农业上 γ 射线照射种子诱变育种、照射食品杀菌保鲜。所有这些都利用了射线的穿透性和电离作用。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'iso13',rdSvg(rdIsotopesSvg(),'四类应用按教材原文整理。',{tag:'isotopes-app'}),.07,.58);
 rdPut(S,u,'iso13c',rdCard(340,518,600,42,['测厚、治疗、示踪、培育保鲜','人工同位素 3000 多种，半衰期短易处理'],'放射性同位素的应用。',{stroke:RD_PUR,bold:true}),.7,.95);
});
step(12,'最巧妙的应用是示踪原子：一种放射性元素的原子核与其他同位素质子数相同，核外电子数也相同，所以各种同位素化学性质相同。用放射性同位素制成的化合物像普通化合物一样参与化学反应，却带“放射性标记”可被探测：给人注射碘-131 可诊断甲状腺疾病，磷的放射性同位素肥料可追踪磷在棉花体内的吸收分布。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'trace14',rdSvg(rdTracerSvg(),'示踪原子按教材第113页栏目整理；¹²⁷I/¹³¹I 示意。',{tag:'tracer'}),.07,.58);
 rdPut(S,u,'trace14c',rdCard(340,518,600,42,['示踪原子：同位素化学性质相同，可作“放射性标记”','¹³¹I→甲状腺诊断；放射性磷肥→追踪吸收分布'],'教材示踪原子栏目的例子。',{stroke:RD_GREEN,bold:true}),.7,.95);
});
step(12,'碳-14 测年技术：大气中的碳主要是碳-12，少量碳-14 由宇宙射线产生的中子轰击氮核生成（¹⁴₇N+¹₀n→¹⁴₆C+¹₁H）；碳-14 自身 β 衰变为氮-14，半衰期 5 730 年。活的植物通过光合作用与环境交换碳，体内碳-14 比例与大气相同；死亡后碳-14 只衰变不补充，每过一个半衰期含量减半——测出含量是现代植物的 1/2 约 5 730 年、1/4 约 11 460 年。北京饭店地基的两棵榆树就是这样测出距今 29 285 年，据此停止下挖节约了资金。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'c14_15',rdSvg(rdCarbon14Svg(),'碳-14 测年数据按教材原文（5730 年、1/2、1/4、29285 年）。',{tag:'carbon14'}),.07,.58);
 rdPut(S,u,'c14_15c',rdCard(340,518,600,42,['碳-14：T₁/₂=5 730 年，每过一个半衰期含量减半','只适用于生前与大气交换过碳的有机物'],'碳-14 测年技术。',{stroke:RD_CYAN,bold:true}),.7,.95);
});
step(12,'本节收束：α 衰变放氦核（质量数 −4、电荷数 −2），β 衰变放电子（质量数不变、电荷数 +1，实质是中子转化成质子加电子），γ 射线是高能级向低能级跃迁放出的光子、不改变核素；所有衰变方程都守恒质量数和电荷数。半衰期是大量原子核的统计规律，不受化学状态和外部条件影响；放射性同位素用于测厚、治疗、示踪，碳-14 测年每过 5 730 年减半。',(S,u)=>{
 rdWipe(S,u);
 rdPut(S,u,'sum16',rdSvg(rdSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.58);
 rdPut(S,u,'sum16c',rdCard(340,519,600,44,['两条底线：写方程先查守恒；半衰期只管大量核','衰变快慢与外界条件无关'],'收束全节。',{stroke:RD_BLUE,bold:true}),.68,.95);
});

/* 核力与结合能 · 分步导览。教材边界：比结合能曲线按教材图5.3-4形状绘制；实验台结合能数值为公开质量数据计算值（见 meta.json 标注）。 */
const NF_RED='#dc2626',NF_ORANGE='#f97316',NF_GREEN='#059669',NF_CYAN='#0891b2',NF_BLUE='#2563eb',NF_PUR='#7c3aed',NF_GRAY='#64748b',NF_DARK='#1f2937';
registerType('nfSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('nfCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function nfT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function nfLine(x1,y1,x2,y2,color=NF_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function nfHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function nfArrow(x1,y1,x2,y2,color=NF_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+nfHead(x2,y2,Math.atan2(dy,dx),color,7)}
function nfCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function nfRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function nfWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function nfPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function nfSvg(html,tip='',extra={}){return{type:'nfSvg',html,tip,x:0,y:0,w:680,h:560,...extra}}
function nfCard(x,y,w,h,rows,tip='',extra={}){return{type:'nfCard',x,y,w,h,rows,tip,...extra}}
function nfIso(x,y,A,Z,sym,c='th',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}><tspan baseline-shift="super" font-size="60%">${esc(A)}</tspan><tspan baseline-shift="sub" font-size="60%">${esc(Z)}</tspan>${esc(sym)}</text>`}
function nfEq(x,y,parts,c='th',tip=''){
 const inner=parts.map(p=>typeof p==='string'?esc(p):`<tspan baseline-shift="super" font-size="58%">${esc(p[1])}</tspan><tspan baseline-shift="sub" font-size="58%">${esc(p[2])}</tspan>${esc(p[3])}`).join(' ');
 return`<text class="${c}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${inner}</text>`;
}
/* 比结合能曲线数据（近似教材图5.3-4形状；峰值在 A≈56 附近约 8.8 MeV） */
const NF_CURVE=[[2,1.11],[4,7.07],[6,5.32],[9,6.46],[12,7.68],[14,7.52],[16,7.98],[20,8.03],[24,8.3],[28,8.45],[32,8.55],[40,8.68],[48,8.74],[52,8.78],[56,8.79],[60,8.75],[80,8.58],[100,8.55],[120,8.5],[140,8.4],[160,8.25],[180,8.1],[200,8.0],[220,7.85],[240,7.7]];
function nfCurvePts(x0,y0,gw,gh,aMax,eMax){
 const pts=[];
 for(let i=0;i<NF_CURVE.length-1;i++){
  const [a1,e1]=NF_CURVE[i],[a2,e2]=NF_CURVE[i+1];
  for(let k=0;k<=8;k++){const f=k/8,a=a1+(a2-a1)*f,e=e1+(e2-e1)*f;pts.push([x0+gw*a/aMax,y0-gh*e/eMax])}
 }
 return pts;
}
function nfAxes(x0,y0,gw,gh,xlab,ylab){
 let s=nfLine(x0,y0,x0+gw,y0,NF_GRAY,1.6)+nfHead(x0+gw,y0,0,NF_GRAY,6)+nfLine(x0,y0,x0,y0-gh,NF_GRAY,1.6)+nfHead(x0,y0-gh,-Math.PI/2,NF_GRAY,6);
 s+=nfT(x0+gw-2,y0+18,xlab,'tm','end')+nfT(x0-12,y0-gh+4,ylab,'tm','end')+nfT(x0-4,y0+2,'O','tiny','end');
 return s;
}

/* ---------- 导览 SVG ---------- */
function nfIntroSvg(){
 let s='';
 s+=nfT(340,42,'原子核里全是带正电的质子，为什么不会互相飞散？','th');
 /* 原子核内部示意 */
 s+=nfCircle(200,190,80,'var(--surface1)',NF_BLUE,'原子核：质子（红）与中子（蓝）紧密挤在约 10⁻¹⁵ m 的空间里。');
 for(let i=0;i<14;i++){const a=nfRand(i)*Math.PI*2,r=nfRand(i+30)*56;x=nfCircle(200+Math.cos(a)*r,190+Math.sin(a)*r,9,i%3===0?'#fecaca':'#bfdbfe',i%3===0?NF_RED:NF_BLUE,'质子带正电，相互排斥。');s+=x}
 s+=nfT(200,300,'带正电的质子之间有很强的排斥力','tm');
 /* 排斥箭头示意 */
 s+=nfArrow(250,150,310,130,NF_RED,2.5,true,'电磁斥力')+nfArrow(150,150,90,130,NF_RED,2.5,true);
 /* 问题卡 */
 s+=`<rect x="380" y="100" width="250" height="180" rx="16" fill="var(--surface1)" stroke="${NF_ORANGE}" stroke-width="2.4"/>`;
 s+=nfT(505,140,'问题','th');
 s+=nfT(505,178,'排斥力比引力大得多','tm');
 s+=nfT(505,206,'质子本该飞散','tm');
 s+=nfT(505,248,'是什么力量把它们束缚住？','th');
 s+=`<rect x="120" y="380" width="440" height="76" rx="14" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2"/>`;
 s+=nfT(340,406,'答案：核子之间存在一种很强的相互作用','th');
 s+=nfT(340,434,'——核力，它使核子紧密结合成原子核','tm');
 return s;
}
function nfFourForcesSvg(){
 let s='';
 s+=nfT(340,42,'自然界只有四种基本相互作用，核力属于其中之一','th');
 const rows=[
  [170,140,'引力相互作用','把行星、恒星聚成星系、星团','宏观天体尺度，长程',NF_GRAY],
  [510,140,'电磁相互作用','电荷间、磁体间作用同一本质','宏观压力拉力弹力都源于它',NF_CYAN],
  [170,290,'强相互作用（核力）','核子间的强吸引，约 10⁻¹⁵ m 短程','原子核尺度',NF_BLUE],
  [510,290,'弱相互作用','引起 β 衰变（中子↔质子转变）','力程约 10⁻¹⁸ m，更短',NF_PUR]
 ];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-150}" y="${y-62}" width="300" height="124" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+nfT(x,y-32,a,'th')+nfT(x,y-4,b,'tm')+nfT(x,y+26,c,'ts')});
 s+=`<rect x="90" y="430" width="500" height="60" rx="14" fill="var(--surface1)" stroke="${NF_RED}" stroke-width="2"/>`;
 s+=nfT(340,452,'三种相互作用在不同尺度发挥作用','th');
 s+=nfT(340,478,'引力管星系、电磁管宏观、强相互作用管原子核','tm');
 return s;
}
function nfNuclearForceSvg(){
 let s='';
 s+=nfT(340,42,'核力的特点：短程、很强、与核子电荷无关','th');
 /* 核子间作用示意 */
 s+=nfCircle(160,170,26,'#fecaca',NF_RED,'质子');s+=nfT(160,170,'p','th');
 s+=nfCircle(260,170,26,'#bfdbfe',NF_BLUE,'中子');s+=nfT(260,170,'n','th');
 s+=nfArrow(190,170,228,170,NF_GREEN,4,'核力吸引');
 s+=nfT(225,140,'p-p、n-n、p-n','tm');
 s+=nfT(225,200,'都有核力','tm');
 /* 对比卡 */
 const rows=[
  [170,320,'短程力','距离增大急剧减小','约 10⁻¹⁵ m，超出就不存在',NF_BLUE],
  [510,320,'比电磁力、引力强得多','才可能束缚住互相排斥的质子','定性：强相互作用',NF_RED]
 ];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-150}" y="${y-56}" width="300" height="112" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+nfT(x,y-26,a,'th')+nfT(x,y+2,b,'tm')+nfT(x,y+32,c,'ts')});
 s+=`<rect x="80" y="420" width="520" height="66" rx="14" fill="var(--surface1)" stroke="${NF_PUR}" stroke-width="2"/>`;
 s+=nfT(340,444,'弱相互作用：力程约 10⁻¹⁸ m，比强相互作用更短','tm');
 s+=nfT(340,470,'它是引起原子核 β 衰变（中子—质子转变）的原因','th');
 return s;
}
function nfBindingSvg(){
 let s='';
 s+=nfT(340,42,'结合能：把原子核拆成单个核子所需要的能量','th');
 /* 氦核示意：2p+2n 结合 */
 s+=nfCircle(170,180,60,'var(--surface1)',NF_BLUE,'氦-4 原子核：2 个质子 + 2 个中子');
 nfCircle(150,160,14,'#fecaca',NF_RED,'质子 p');s+=nfT(150,160,'p','th');
 nfCircle(192,160,14,'#bfdbfe',NF_BLUE,'中子 n');s+=nfT(192,160,'n','th');
 nfCircle(150,202,14,'#bfdbfe',NF_BLUE);s+=nfT(150,202,'n','th');
 nfCircle(192,202,14,'#fecaca',NF_RED);s+=nfT(192,202,'p','th');
 /* 分开/结合 */
 s+=nfArrow(240,180,320,180,NF_ORANGE,3,'拆开：吸收能量');
 s+=nfT(280,160,'核子分开','tm');
 s+=nfT(280,206,'吸收能量','ts');
 /* 右侧定义卡 */
 s+=`<rect x="370" y="90" width="250" height="190" rx="15" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2.2"/>`;
 s+=nfT(495,120,'定义','th');
 s+=nfT(495,152,'把核子分开所需能量','tm');
 s+=nfT(495,180,'= 结合能','th');
 s+=nfT(495,212,'也是核子结合成核时','tm');
 s+=nfT(495,238,'放出的能量','tm');
 /* 底部 */
 s+=`<rect x="90" y="330" width="500" height="80" rx="14" fill="var(--surface1)" stroke="${NF_BLUE}" stroke-width="2"/>`;
 s+=nfT(340,356,'组成原子核的核子越多，结合能越大','th');
 s+=nfT(340,384,'结合能很难直接测量——用质量亏损和 E=mc² 间接求','tm');
 s+=nfT(340,470,'类比：万有引力使物体靠近放能，分开要赋予能量；核力同理','th');
 return s;
}
function nfDeuteronSvg(){
 let s='';
 s+=nfT(340,42,'例题：用质量亏损求氘核的结合能与比结合能','th');
 /* 计算过程卡 */
 s+=`<rect x="60" y="80" width="360" height="300" rx="15" fill="var(--surface1)" stroke="${NF_BLUE}" stroke-width="2"/>`;
 s+=nfT(240,108,'已知（教材原文数据）','th');
 const known=[
  ['中子质量 mₙ','1.6749×10⁻²⁷ kg'],
  ['质子质量 mₚ','1.6726×10⁻²⁷ kg'],
  ['氘核质量 m_D','3.3436×10⁻²⁷ kg']
 ];
 known.forEach(([a,b],i)=>{s+=nfT(90,140+i*30,a,'tm','start')+nfT(400,140+i*30,b,'tm','end')});
 /* 右侧推导 */
 s+=`<rect x="450" y="80" width="190" height="300" rx="15" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2"/>`;
 s+=nfT(545,108,'计算','th');
 s+=nfT(545,140,'Δm = (mₚ+mₙ)−m_D','tm');
 s+=nfT(545,168,'= 3.90×10⁻³⁰ kg','tm');
 s+=nfT(545,204,'ΔE = Δmc²','tm');
 s+=nfT(545,232,'= 3.51×10⁻¹³ J','tm');
 s+=nfT(545,260,'= 2.19 MeV','th');
 s+=nfT(545,296,'比结合能 1.10 MeV','th');
 s+=nfT(545,322,'（每个核子 1.10 MeV）','ts');
 /* 底部说明 */
 s+=`<rect x="80" y="410" width="520" height="76" rx="14" fill="var(--surface1)" stroke="${NF_RED}" stroke-width="2"/>`;
 s+=nfT(340,436,'原子核质量 < 同等数量核子质量之和','th');
 s+=nfT(340,464,'这个差叫质量亏损（mass deficit），它对应的能量就是结合能','tm');
 return s;
}
function nfSpecificSvg(){
 let s='';
 s+=nfT(340,42,'比结合能：每个核子平均分到的结合能','th');
 s+=`<rect x="100" y="80" width="480" height="120" rx="16" fill="var(--surface1)" stroke="${NF_BLUE}" stroke-width="2.4"/>`;
 s+=nfT(340,116,'ε = E_b / A','th');
 s+=nfT(340,150,'A 是质量数（核子数）；比结合能又叫平均结合能','tm');
 s+=nfT(340,178,'ε 越大 → 核子结合越牢固 → 原子核越稳定','th');
 /* 对比卡：结合能 vs 比结合能 */
 const rows=[
  [180,320,'氘核','结合能 2.19 MeV','比结合能 1.10 MeV',NF_ORANGE],
  [500,320,'铀核','结合能约 1800 MeV','比结合能约 7.6 MeV',NF_RED]
 ];
 rows.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-145}" y="${y-56}" width="290" height="112" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+nfT(x,y-28,a,'th')+nfT(x,y+0,b,'tm')+nfT(x,y+30,c,'tm')});
 s+=nfArrow(330,320,350,320,NF_GRAY,2.5,'核子数差 100 多倍')+nfT(340,296,'结合能 = 比结合能 × A','th');
 s+=`<rect x="80" y="430" width="520" height="56" rx="14" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2"/>`;
 s+=nfT(340,452,'比结合能大 ≠ 结合能大：要乘质量数 A','th');
 s+=nfT(340,476,'铀核比结合能小，但结合能远大于氘核','tm');
 return s;
}
function nfCurveSvg(){
 let s='';
 s+=nfT(340,42,'比结合能曲线（教材图5.3-4）：中等核最大，最稳定','th');
 const x0=80,y0=410,gw=540,gh=300,aMax=240,eMax=9.4;
 s+=nfAxes(x0,y0,gw,gh,'质量数 A','比结合能 / MeV');
 /* 曲线 */
 const pts=nfCurvePts(x0,y0,gw,gh,aMax,eMax);
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${NF_BLUE}" stroke-width="3" data-tip="${esc('实测比结合能随质量数的变化（教材图5.3-4）。')}"/>`;
 /* 峰值标注 */
 const px=x0+gw*56/aMax,py=y0-gh*8.79/eMax;
 s+=nfLine(px,py,px,py-30,NF_RED,1.6)+nfT(px,py-42,'约 8.8 MeV/核子','th','middle','中等核（A≈50~60）比结合能最大，最稳定。');
 s+=nfT(px+90,py+44,'中等核最稳定','tm');
 /* 教材标注的核素点 */
 const marks=[['²H',2,1.11,-8,20],['⁶Li',6,5.32,-14,20],['⁹Be',9,6.46,14,-14],['¹²C',12,7.68,16,12],['¹⁴C',14,7.52,-16,-14],['¹⁶O',16,7.98,16,-14],['⁴He',4,7.07,12,-14],['²³⁵U',235,7.59,-18,20]];
 marks.forEach(([lab,a,e,ldx,ldy])=>{
  const mx=x0+gw*a/aMax,my=y0-gh*e/eMax;
  s+=nfCircle(mx,my,4,NF_RED,'var(--surface)','')+nfT(mx+ldx,my+ldy,lab,'tiny','middle',''+lab+'：A='+a);
 });
 /* 聚变/裂变方向箭头 */
 s+=nfArrow(x0+gw*8/aMax,y0-gh*3.5/eMax,x0+gw*30/aMax,y0-gh*5.2/eMax,NF_GREEN,3,'轻核聚变→')+nfT(x0+gw*19/aMax,y0-gh*6.4/eMax,'聚变','th');
 s+=nfArrow(x0+gw*225/aMax,y0-gh*8.6/eMax,x0+gw*190/aMax,y0-gh*8.1/eMax,NF_ORANGE,3,'←重核裂变')+nfT(x0+gw*208/aMax,y0-gh*9.05/eMax,'裂变','th');
 s+=`<rect x="80" y="436" width="520" height="56" rx="14" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2"/>`;
 s+=nfT(340,454,'轻核聚变、重核裂变，都向比结合能更大的中等核靠拢 → 释放能量','th');
 s+=nfT(340,476,'（核裂变与核聚变的详细过程在下一节）','tm');
 return s;
}
function nfFusionFissionSvg(){
 let s='';
 s+=nfT(340,42,'为什么轻核聚变、重核裂变都能放能？','th');
 /* 左：轻核聚变 */
 s+=`<rect x="50" y="90" width="270" height="200" rx="15" fill="var(--surface1)" stroke="${NF_GREEN}" stroke-width="2"/>`;
 s+=nfT(185,118,'轻核聚变','th');
 s+=nfCircle(120,170,20,'var(--surface1)',NF_BLUE,'');s+=nfT(120,170,'轻核','tm');
 s+=nfCircle(170,170,20,'var(--surface1)',NF_BLUE,'');s+=nfT(170,170,'轻核','tm');
 s+=nfArrow(200,170,240,170,NF_GREEN,3.5,'结合');
 s+=nfCircle(290,170,24,'var(--surface1)',NF_GREEN,'');s+=nfT(290,170,'中等核','tm');
 s+=nfT(185,225,'比结合能升高 → 放出能量','tm');
 s+=nfT(185,258,'例：两个氘核结合成氦核','ts');
 /* 右：重核裂变 */
 s+=`<rect x="360" y="90" width="270" height="200" rx="15" fill="var(--surface1)" stroke="${NF_ORANGE}" stroke-width="2"/>`;
 s+=nfT(495,118,'重核裂变','th');
 s+=nfCircle(430,170,28,'var(--surface1)',NF_RED,'');s+=nfT(430,170,'重核','tm');
 s+=nfArrow(470,170,500,170,NF_ORANGE,3.5,'分裂');
 s+=nfCircle(540,160,18,'var(--surface1)',NF_GREEN,'');s+=nfT(540,160,'中核','tm');
 s+=nfCircle(540,190,18,'var(--surface1)',NF_GREEN,'');s+=nfT(540,190,'中核','tm');
 s+=nfT(495,225,'比结合能升高 → 放出能量','tm');
 s+=nfT(495,258,'例：铀-235 俘获中子后分裂','ts');
 /* 对比说明 */
 s+=`<rect x="80" y="330" width="520" height="80" rx="14" fill="var(--surface1)" stroke="${NF_BLUE}" stroke-width="2"/>`;
 s+=nfT(340,356,'共同点：反应后核的比结合能更大','th');
 s+=nfT(340,384,'差别：聚变要极高温度点火，裂变可用慢中子引发','tm');
 s+=nfT(340,470,'能量来源都是质量亏损：反应前后质量差按 E=mc² 变成能量','th');
 return s;
}
function nfCompareSvg(){
 let s='';
 s+=nfT(340,42,'核反应与化学反应：同守恒，差百万倍能量','th');
 const rows=[
  ['比较项','核反应','化学反应'],
  ['作用对象','原子核（质子、中子）','核外电子',''],
  ['基本相互作用','强相互作用、弱相互作用','电磁相互作用',''],
  ['是否改变原子核','改变，元素可能改变','不改变，元素不变',''],
  ['能量级别','MeV 级（百万电子伏）','eV 级（电子伏）',''],
  ['守恒规律','质量数、电荷数守恒','原子种类、质量守恒','']
 ];
 const cw=[108,236,236],x0=50,y0=80,rh=44;
 s+=`<rect x="${x0}" y="${y0}" width="580" height="${rh*rows.length+10}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,ri)=>{
  const yy=y0+18+ri*rh;
  if(ri===0){s+=nfT(x0+cw[0]/2,yy,r[0],'th')+nfT(x0+cw[0]+cw[1]/2,yy,r[1],'th')+nfT(x0+cw[0]+cw[1]+cw[2]/2,yy,r[2],'th')}
  else{
   let xx=x0;s+=nfT(xx+cw[0]/2,yy,r[0],'tm');xx+=cw[0];
   s+=nfT(xx+cw[1]/2,yy,r[1],'tm',ri===4?'start':'middle');xx+=cw[1];
   s+=nfT(xx+cw[2]/2,yy,r[2],'tm',ri===4?'start':'middle');
  }
  if(ri<rows.length-1)s+=nfLine(x0,yy+rh/2,x0+580,yy+rh/2,NF_GRAY,1,true,.5);
 });
 s+=nfT(340,470,'同：都遵守守恒规律；异：作用对象、相互作用、能量级差百万倍','th');
 return s;
}
function nfPitfallsSvg(){
 let s='';
 s+=nfT(340,42,'三个最容易混淆的概念，逐个说清','th');
 const cards=[
  [170,140,'结合能≠“储存的能量”','它是把核子全部拆开所需的能量','也等于核子结合成核时放出的能量',NF_BLUE,'概念1'],
  [510,140,'比结合能≠结合能','比结合能是每核子平均值','结合能 = 比结合能 × A，要乘 A',NF_RED,'概念2'],
  [340,300,'质量亏损≠质量消失','一部分质量按 E=mc² 转化为能量','原子核质量 = 核子质量和 − 亏损',NF_GREEN,'概念3']
 ];
 cards.forEach(([x,y,a,b,c,col,tag])=>{s+=`<rect x="${x-155}" y="${y-72}" width="310" height="144" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+nfT(x,y-42,tag,'tiny')+nfT(x,y-14,a,'th')+nfT(x,y+14,b,'tm')+nfT(x,y+42,c,'ts')});
 s+=`<rect x="80" y="430" width="520" height="56" rx="14" fill="var(--surface1)" stroke="${NF_ORANGE}" stroke-width="2"/>`;
 s+=nfT(340,452,'判断标准：比结合能大 → 越稳定；结合能大 ≠ 越稳定','th');
 s+=nfT(340,476,'稳定性看“人均”，总能量看“总账”','tm');
 return s;
}
function nfMassDefectSvg(){
 let s='';
 s+=nfT(340,42,'质量亏损的日常感受：为什么觉察不到质量变化？','th');
 s+=`<rect x="80" y="80" width="520" height="110" rx="15" fill="var(--surface1)" stroke="${NF_BLUE}" stroke-width="2"/>`;
 s+=nfT(340,108,'E = mc²，c = 3.00×10⁸ m/s 非常大','th');
 s+=nfT(340,140,'日常能量变化对应的质量变化极小','tm');
 s+=nfT(340,168,'所以我们觉察不到物体质量发生的变化（教材练习第3题）','tm');
 /* 两个例子 */
 s+=`<rect x="60" y="230" width="270" height="130" rx="14" fill="var(--surface1)" stroke="${NF_CYAN}" stroke-width="2"/>`;
 s+=nfT(195,256,'1 u = 931.5 MeV','th');
 s+=nfT(195,286,'原子质量单位换算能量','tm');
 s+=nfT(195,318,'教材练习第4题结论','ts');
 s+=`<rect x="350" y="230" width="270" height="130" rx="14" fill="var(--surface1)" stroke="${NF_ORANGE}" stroke-width="2"/>`;
 s+=nfT(485,256,'1 μg 质量 ⇌ 9×10⁷ J','th');
 s+=nfT(485,286,'可使 9000 kg 直升机升约 1.02×10³ m','tm');
 s+=nfT(485,318,'教材练习第5题（核能量级巨大）','ts');
 s+=`<rect x="80" y="400" width="520" height="70" rx="14" fill="var(--surface1)" stroke="${NF_RED}" stroke-width="2"/>`;
 s+=nfT(340,426,'核反应能量是 MeV 级，化学反应只有 eV 级','th');
 s+=nfT(340,454,'同样的质量亏损，核反应放出的能量大得多','tm');
 return s;
}
function nfSummarySvg(){
 let s='';
 s+=nfT(340,42,'本节主线：核力 → 结合能 → 比结合能 → 曲线','th');
 const cards=[
  [170,140,'核力（强相互作用）','短程约 10⁻¹⁵ m，比电磁/引力强得多','弱相互作用力程更短，引起 β 衰变',NF_BLUE],
  [510,140,'结合能与质量亏损','拆开核子所需能量 = 结合时放出的能量','Δm 对应能量：E_b = Δmc²',NF_GREEN],
  [170,300,'比结合能 ε=E_b/A','越大越稳定；要乘 A 才是结合能','铀核 ε 小但 E_b 约 1800 MeV',NF_ORANGE],
  [510,300,'比结合能曲线','中等核最大约 8.8 MeV/核子','轻核聚变、重核裂变都放能',NF_PUR]
 ];
 cards.forEach(([x,y,a,b,c,col])=>{s+=`<rect x="${x-150}" y="${y-66}" width="300" height="132" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+nfT(x,y-36,a,'th')+nfT(x,y-8,b,'tm')+nfT(x,y+26,c,'ts')});
 s+=`<rect x="90" y="440" width="500" height="56" rx="14" fill="var(--surface1)" stroke="${NF_RED}" stroke-width="2"/>`;
 s+=nfT(340,462,'核反应 vs 化学反应：都守恒，能量差百万倍','th');
 s+=nfT(340,486,'核反应改变原子核，化学反应只动核外电子','tm');
 return s;
}

chapter('1 · 核力');
step(12,'原子核由中子和质子构成，质子都带正电。按库仑定律它们本该互相排斥飞散，可它们偏偏紧紧结合在一起——是什么力量在起作用？这就是本节要回答的问题：原子核那样狭小的空间里，束缚质子的力量叫核力。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'intro1',nfSvg(nfIntroSvg(),'引入问题取自教材本节开篇。',{tag:'intro'}),.07,.56);
 nfPut(S,u,'intro1c',nfCard(340,516,600,44,['质子互相排斥，却结合得很紧','束缚它们的是核力（强相互作用）'],'教材开篇问题。',{stroke:NF_ORANGE,bold:true}),.68,.95);
});
step(12,'现代物理学认为自然界只有四种基本相互作用：引力把行星恒星聚成星系；电磁相互作用是电荷间、磁体间作用的同一本质，宏观物体的压力、拉力、弹力、支持力都源于电荷间的电磁相互作用；核子之间的强相互作用就是核力；还有一种弱相互作用，在某些放射现象中起作用。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'four2',nfSvg(nfFourForcesSvg(),'四种基本相互作用按教材原文。',{tag:'four-forces'}),.07,.58);
 nfPut(S,u,'four2c',nfCard(340,518,600,42,['引力 · 电磁力 · 强相互作用 · 弱相互作用','核力 = 核子间的强相互作用'],'四种基本相互作用。',{stroke:NF_BLUE,bold:true}),.7,.95);
});
step(12,'核力的特点要记牢：它存在于各种核子之间——质子-质子、中子-中子、中子-质子都有，与核子是否带电无关；距离增大时急剧减小，作用范围只有约 10⁻¹⁵ m，即原子核的大小，是短程力；它比质子间的电磁斥力和万有引力强得多，才可能把互相排斥的质子束缚住。弱相互作用力程约 10⁻¹⁸ m，更短，是引起 β 衰变（中子—质子转变）的原因。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'nforce3',nfSvg(nfNuclearForceSvg(),'核力特点按教材原文（短程、强、与电荷无关）。',{tag:'nuclear-force'}),.07,.58);
 nfPut(S,u,'nforce3c',nfCard(340,518,600,42,['短程约 10⁻¹⁵ m，作用于各种核子间','比电磁力、引力强得多；弱相互作用引起 β 衰变'],'核力三大特点。',{stroke:NF_GREEN,bold:true}),.7,.95);
});

chapter('2 · 结合能');
step(12,'核子凭借核力结合成原子核，反过来，把它们分开也需要能量——这就是原子核的结合能（binding energy）。结合能也是核子结合成原子核时释放的能量。教材打了个比方：两个物体因万有引力靠近结合，撞在一起损失了能量，要分开还得重新赋予能量；氦核由 2 个质子 2 个中子结合而成，把它们分开同样要吸收能量。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'bind4',nfSvg(nfBindingSvg(),'结合能定义与氦核示例按教材图5.3-3。',{tag:'binding-energy'}),.07,.58);
 nfPut(S,u,'bind4c',nfCard(340,518,600,42,['结合能 = 把核子拆开所需的能量','= 核子结合成核时放出的能量'],'核子越多结合能越大。',{stroke:NF_CYAN,bold:true}),.7,.95);
});
step(12,'结合能很难直接测量，教材用质能关系 E=mc² 间接求：单个质子、中子的质量已精确测定，用质谱仪测原子核质量，与同等数量核子质量之和比较，质量之差就是质量亏损，对应的能量就是结合能。教材例题：氘核由 1 质子 1 中子组成，mₚ+mₙ=3.3475×10⁻²⁷ kg，比氘核质量多 Δm=3.90×10⁻³⁰ kg，ΔE=Δmc²=3.51×10⁻¹³ J=2.19 MeV，即氘核结合能 2.19 MeV。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'deut5',nfSvg(nfDeuteronSvg(),'氘核计算数据与结果按教材例题原文。',{tag:'deuteron'}),.07,.58);
 nfPut(S,u,'deut5c',nfCard(340,518,600,42,['氘核：Δm=3.90×10⁻³⁰ kg → E_b=2.19 MeV','质量亏损对应的能量就是结合能'],'E=mc² 的应用。',{stroke:NF_BLUE,bold:true}),.7,.95);
});
step(12,'原子核的结合能与核子数之比，叫作比结合能（specific binding energy），也叫平均结合能，ε=E_b/A。比结合能越大，核子结合得越牢固，原子核越稳定。注意区分：结合能是“总账”，比结合能是“人均”——铀核比结合能只有约 7.6 MeV/核子，比氘核的 1.10 大得多，但它的结合能约 1800 MeV 远大于氘核，因为核子数差了一百多倍。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'spec6',nfSvg(nfSpecificSvg(),'比结合能定义按教材原文；铀核结合能约 1800 MeV 为公开质量数据计算值。',{tag:'specific-be'}),.07,.58);
 nfPut(S,u,'spec6c',nfCard(340,518,600,42,['比结合能 ε = E_b / A，越大越稳定','结合能要乘 A：铀核 E_b≈1800 MeV ≫ 氘核 2.19 MeV'],'两个概念别混。',{stroke:NF_RED,bold:true}),.7,.95);
});
step(12,'图5.3-4 是按实际测量结果画的比结合能曲线：轻核陡升到 ⁴He 附近后回落（⁶Li、⁹Be 偏低），中等核达到最大约 8.8 MeV/核子（A≈50~60 最稳定），之后随 A 增大缓慢下降，²³⁵U 约 7.6 MeV/核子。这条曲线说明：中等大小的核最稳定，平均每个核子的质量亏损最大。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'curve7',nfSvg(nfCurveSvg(),'曲线形状按教材图5.3-4，核素标注点为教材图中所示。',{tag:'be-curve'}),.07,.58);
 nfPut(S,u,'curve7c',nfCard(340,518,600,42,['中等核比结合能最大（约 8.8 MeV/核子）','⁴He、⁶Li、⁹Be、¹²C、¹⁴C、¹⁶O、²³⁵U 等点与教材图一致'],'图5.3-4 比结合能曲线。',{stroke:NF_GREEN,bold:true}),.7,.95);
});

chapter('3 · 能量与对比');
step(12,'曲线直接给出两类放能方向：两个轻核结合成中等核（聚变），比结合能升高、放出能量；较重的核分裂成中等大小的核（裂变），同样放出能量。共同点是反应后核的比结合能更大，能量都来自质量亏损按 E=mc² 的转化。核裂变和核聚变的详细过程在下一节，本节只需记住这条统一规律。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'ff8',nfSvg(nfFusionFissionSvg(),'聚变/裂变方向按比结合能曲线解释；详细过程属下一节。',{tag:'fusion-fission'}),.07,.58);
 nfPut(S,u,'ff8c',nfCard(340,518,600,42,['轻核聚变、重核裂变 → 都向中等核靠拢放能','能量来源：质量亏损 Δm·c²'],'比结合能曲线的直接推论。',{stroke:NF_ORANGE,bold:true}),.7,.95);
});
step(12,'教材练习要求比较核反应与化学反应：核反应涉及强相互作用、改变原子核本身，元素可能改变；化学反应只涉及电磁相互作用，改变的是核外电子的排列和分子结构，元素不变。能量级差异巨大：核反应是 MeV 级，化学反应是 eV 级，相差约百万倍。两者的共性是都遵守守恒规律。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'cmp9',nfSvg(nfCompareSvg(),'对比按教材练习第1题及答案整理。',{tag:'compare'}),.07,.58);
 nfPut(S,u,'cmp9c',nfCard(340,518,600,42,['核反应：强/弱相互作用，改变原子核，MeV 级','化学反应：电磁相互作用，改核外电子，eV 级'],'都守恒，能量差百万倍。',{stroke:NF_CYAN,bold:true}),.7,.95);
});
step(12,'收拢三个最易混的概念：结合能不是原子核“储存的能量”，而是把核子全部拆开所需的能量，也等于结合时放出的能量；比结合能是每核子的平均值，稳定性看比结合能，结合能总量要乘 A；质量亏损不是质量消失，而是一部分质量按 E=mc² 转化为能量——原子核质量小于核子质量之和，这个差就是质量亏损。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'pit10',nfSvg(nfPitfallsSvg(),'三个易错点按教材练习第2、3题及例题整理。',{tag:'pitfalls'}),.07,.58);
 nfPut(S,u,'pit10c',nfCard(340,518,600,42,['结合能=拆开所需能量；比结合能要乘 A','质量亏损→能量，核质量<核子质量和'],'三个概念一次说清。',{stroke:NF_RED,bold:true}),.7,.95);
});
step(12,'为什么日常中觉察不到质量变化？因为 E=mc² 中 c 非常大，日常能量变化对应的质量变化极小。但反过来看能量级别：1 u（原子质量单位）相当于 931.5 MeV；1 μg 的质量对应 9×10⁷ J 的能量，可使一架载有学生的直升机升高约 1.02×10³ m。这说明核能量级巨大——这正是“核能”二字的分量。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'mass11',nfSvg(nfMassDefectSvg(),'数值按教材练习第3、4、5题答案。',{tag:'mass-defect'}),.07,.58);
 nfPut(S,u,'mass11c',nfCard(340,518,600,42,['1 u = 931.5 MeV；日常质量变化觉察不到','1 μg ⇌ 9×10⁷ J：核能量级巨大'],'E=mc² 的尺度感。',{stroke:NF_GREEN,bold:true}),.7,.95);
});
step(12,'本节收束：核子间的强相互作用（核力）短程约 10⁻¹⁵ m、比电磁力和引力强得多，把质子和中子束缚成原子核；弱相互作用引起 β 衰变。结合能是拆开核子所需的能量，由质量亏损经 E=mc² 算出；比结合能 ε=E_b/A 越大核越稳定，中等核最大约 8.8 MeV/核子，所以轻核聚变、重核裂变都向中等核靠拢放能。核反应与化学反应都守恒，但作用对象和能量级差百万倍。',(S,u)=>{
 nfWipe(S,u);
 nfPut(S,u,'sum12',nfSvg(nfSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.58);
 nfPut(S,u,'sum12c',nfCard(340,519,600,44,['核力→结合能→比结合能→曲线','核反应 vs 化学反应：都守恒，差百万倍'],'收束全节。',{stroke:NF_BLUE,bold:true}),.68,.95);
});

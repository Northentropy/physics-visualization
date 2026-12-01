/* 分子动理论 · 分步导览。重点：大量分子、热运动、布朗运动边界、分子间作用力方向、油膜法估算。 */
const MT_RED='#dc2626',MT_ORANGE='#f97316',MT_YELLOW='#eab308',MT_GREEN='#059669',MT_CYAN='#0891b2',MT_BLUE='#2563eb',MT_PUR='#7c3aed',MT_GRAY='#64748b',MT_DARK='#334155';
function mtHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function mtArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${mtHead(x2,y2,Math.atan2(dy,dx),color,7)}`;
}
registerType('mtSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('mtCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('mtArrow',(it,T,o,tp)=>`<g${o}${tp}>${mtArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`);
registerType('mtTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||it.h/rows.length;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+rh*(i+.5);if(i)s+=`<line x1="${x}" y1="${y+i*rh}" x2="${x+it.w}" y2="${y+i*rh}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':(j===0?'tm':'ts'));cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-13,it.title,'th');
 return s+'</g>';
});
function mtT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function mtLine(x1,y1,x2,y2,color=MT_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function mtCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function mtRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function mtWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function mtPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function mtText(x,y,s,c='ts',tip='',a='middle'){return{type:'text',x,y,s,c,tip,a}}
function mtCard(x,y,w,h,rows,tip='',extra={}){return{type:'mtCard',x,y,w,h,rows,tip,...extra}}
function mtArrow(x1,y1,x2,y2,color,label='',tip='',extra={}){return{type:'mtArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function mtSvg(html,tip=''){return{type:'mtSvg',html,tip,x:0,y:0,w:680,h:570}}
function mtMolecule(x,y,r=11,col=MT_BLUE,tip='小球表示分子；大小和间距都不是真实比例。'){return mtCircle(x,y,r,col,'var(--surface)',tip,.92)}
function mtZigzag(cx,cy,n=10,span=150,seed=20){
 /* 二维随机行走：每一步的方向都在平面内随机，水平方向可左可右；
    最后只做整体居中缩放，不改变折返结构，避免画成时间-位移图。 */
 const raw=[];let x=0,y=0;
 for(let i=0;i<n;i++){
  if(i) {
   const a=mtRand(seed+i*2)*Math.PI*2,len=18+mtRand(seed+i*2+1)*24;
   x+=Math.cos(a)*len;y+=Math.sin(a)*len;
  }
  raw.push([x,y]);
 }
 const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const sc=Math.min(span*.86/Math.max(1,x1-x0),110/Math.max(1,y1-y0));
 const xm=(x0+x1)/2,ym=(y0+y1)/2;
 return raw.map(p=>[cx+(p[0]-xm)*sc,cy+(p[1]-ym)*sc]);
}
function mtPolyline(pts,color,width=3,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`}
function mtScaleSvg(){
 let s='';
 s+=mtCircle(135,195,72,'#2563eb','#60a5fa','地球')+mtT(135,195,'地球','th')+mtCircle(265,205,20,MT_ORANGE,'#fdba74','苹果')+mtT(265,245,'苹果','tm');
 s+=mtArrowSvg(190,290,242,290,MT_GRAY,2.5)+mtT(216,270,'缩小比例相同','tiny');
 s+=mtCircle(430,205,20,MT_ORANGE,'#fdba74','直径1 cm的球')+mtT(430,245,'1 cm小球','tm')+mtCircle(540,205,3,MT_RED,'', '分子只是点状示意，真实尺度无法按同比例画在本页。')+mtT(540,245,'分子','tm');
 s+=mtT(340,335,'地球 : 苹果  ≈  1 cm小球 : 分子','th','middle','教材用这组比例说明分子极其微小。');
 s+=mtT(340,365,'分子在图中只能夸大画出；真正尺度约 10⁻¹⁰ m 数量级','ts');
 return s;
}
function mtBridgeSvg(){
 let s='';
 s+=`<rect x="55" y="118" width="150" height="116" rx="14" fill="var(--surface1)" stroke="${MT_ORANGE}" stroke-width="2"/>`+mtT(130,145,'宏观量','th')+mtT(130,176,'质量 m、体积 V','tm')+mtT(130,204,'摩尔质量 M、摩尔体积','ts');
 s+=`<rect x="245" y="103" width="190" height="146" rx="16" fill="var(--surface1)" stroke="${MT_PUR}" stroke-width="2.4"/>`+mtT(340,127,'1 mol','th')+mtT(340,153,'Nₐ = 6.02214076×10²³','tm')+mtT(340,177,'mol⁻¹','tm')+mtT(340,204,'计算常用 6.02×10²³ mol⁻¹','ts')+mtT(340,229,'相同的粒子数','ts');
 s+=`<rect x="475" y="118" width="150" height="116" rx="14" fill="var(--surface1)" stroke="${MT_BLUE}" stroke-width="2"/>`+mtT(550,145,'微观量','th')+mtT(550,176,'1个分子的质量 m₀','tm')+mtT(550,204,'1个分子的体积 V₀','ts');
 s+=mtArrowSvg(210,176,238,176,MT_GRAY,3)+mtArrowSvg(442,176,466,176,MT_GRAY,3);
 for(let i=0;i<18;i++)s+=mtCircle(500+(i%6)*18,268+Math.floor(i/6)*17,4,MT_BLUE,'', '密集圆点表示大量分子；数量远少于真实分子数。');
 s+=mtT(550,323,'“大量”不是几百个，而是 10²³ 量级','ts');
 return s;
}
function mtCopperSvg(){
 let s='';
 s+=`<rect x="60" y="80" width="190" height="250" rx="16" fill="var(--surface1)" stroke="${MT_ORANGE}" stroke-width="2"/>`+mtT(155,108,'铜的宏观数据','th')+mtT(155,145,'ρ = 8.9×10³ kg/m³','tm')+mtT(155,175,'M = 6.4×10⁻² kg/mol','tm')+mtT(155,214,'摩尔体积 Vmol = M/ρ','ts')+mtT(155,242,'≈ 7.2×10⁻⁶ m³/mol','th');
 s+=mtArrowSvg(260,204,315,204,MT_GRAY,3);
 s+=`<rect x="325" y="80" width="290" height="250" rx="16" fill="var(--surface1)" stroke="${MT_BLUE}" stroke-width="2"/>`+mtT(470,108,'一个铜分子占有的体积','th')+mtT(470,148,'V₀ = Vmol / Nₐ','tm')+mtT(470,178,'≈ 1.2×10⁻²⁹ m³','th')+mtT(470,219,'球形模型：V₀ = πd³/6','tm')+mtT(470,250,'d = ∛(6V₀/π) ≈ 2.8×10⁻¹⁰ m','th');
 for(let i=0;i<12;i++)s+=mtCircle(95+(i%4)*34,365+Math.floor(i/4)*28,10,'#b45309','var(--surface)','铜分子球形、紧密排列是估算模型。');
 s+=mtT(470,364,'把分子看成球形且紧密排列','tm')+mtT(470,392,'估算值保留 2 位有效数字：2.8×10⁻¹⁰ m','th');
 return s;
}
function mtOxygenSvg(){
 let s='';
 s+=`<rect x="55" y="86" width="250" height="142" rx="14" fill="var(--surface1)" stroke="${MT_CYAN}" stroke-width="2"/>`+mtT(180,114,'标准状态 1 mol 气体','th')+mtT(180,148,'Vmol = 2.24×10⁻² m³','tm')+mtT(180,178,'每个分子平均占有空间','ts')+mtT(180,205,'V₀ = Vmol/Nₐ ≈ 3.7×10⁻²⁶ m³','th');
 s+=mtArrowSvg(315,158,363,158,MT_GRAY,3);
 const x=455,y=150,a=82;
 s+=`<path d="M${x} ${y} L${x+a} ${y} L${x+a+28} ${y-26} L${x+28} ${y-26} Z" fill="var(--surface1)" stroke="${MT_BLUE}" stroke-width="2"/><path d="M${x} ${y} L${x} ${y+a} L${x+a} ${y+a} L${x+a} ${y} M${x} ${y+a} L${x+28} ${y+a-26} L${x+a+28} ${y+a-26} L${x+a} ${y+a} M${x+28} ${y-26} L${x+28} ${y+a-26} M${x+a+28} ${y-26} L${x+a+28} ${y+a-26}" fill="none" stroke="${MT_BLUE}" stroke-width="1.5" opacity=".65"/>`;
 s+=mtCircle(x+41,y+41,6,MT_BLUE,'', '氧气分子位于立方体中心只是平均空间模型。')+mtT(x+58,y+115,'立方体边长 a = 平均距离','tm');
 s+=mtT(340,342,'a = ∛V₀ ≈ 3.3×10⁻⁹ m','th')+mtT(340,371,'约为常见小分子直径的十几倍','tm')+mtT(340,400,'这个立方体表示“平均占有空间”，不是说分子被关在小盒子里','ts');
 return s;
}
function mtDiffusionSvg(u){
 let s='';
 const cols=[['气体',MT_BLUE],['液体',MT_CYAN],['固体',MT_ORANGE]];
 for(let k=0;k<3;k++){
  const x=120+k*220,y=185,[lab,col]=cols[k],mix=E(seg(u,.25+k*.08,.72));
  s+=`<rect x="${x-82}" y="${y-92}" width="164" height="184" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+mtT(x,y-112,lab+'中的扩散','th');
  for(let i=0;i<16;i++){
   const side=i<8?-1:1,ix=x+side*(18+(i%4)*14),iy=y-55+Math.floor(i/4%4)*34+(i%2)*8;
   const mx=(x-ix)*mix*.72,c=i<8?MT_BLUE:MT_RED;
   s+=mtCircle(ix+mx,iy,5,c,'', '不同种物质分子彼此进入对方；圆点只表示扩散方向，不表示真实分子大小。');
  }
  s+=mtLine(x,y-78,x,y+78,MT_GRAY,1,true,.45);
 }
 s+=mtT(120,326,'气体：香味散开','ts')+mtT(340,326,'液体：酱油色素进入蛋清','ts')+mtT(560,326,'固体：金铅互相渗入','ts');
 s+=mtT(340,376,'扩散不是对流、重力或化学反应的结果','tm');
 s+=mtT(340,408,'温度越高，扩散越快','th','middle','教材把扩散作为分子无规则运动的证据之一。');
 return s;
}
function mtBrownianSvg(u){
 let s='';
 s+=`<rect x="65" y="80" width="300" height="260" rx="16" fill="#e0f2fe" stroke="${MT_CYAN}" stroke-width="2" opacity=".85"/>`+mtT(215,105,'显微镜下的一颗悬浮微粒','th');
 for(let i=0;i<28;i++){const x=92+mtRand(i)*245,y=125+mtRand(i+31)*185;s+=mtCircle(x,y,3.5,MT_BLUE,'','小蓝点表示液体分子；图中数量和大小均为示意。',.75)}
 const pts=mtZigzag(215,214,11,210,20);
 s+=mtPolyline(pts,MT_ORANGE,3.4,'这些线段是把每隔相同时间记录的位置依次连起来，不是微粒在两记录点之间的真实轨迹。');
 pts.forEach(p=>{s+=mtCircle(p[0],p[1],4.8,MT_ORANGE,'var(--surface)','橙色圆点是每隔相同时间记录下的位置。')});
 s+=mtT(215,361,'位置连线：无规则折线','tm')+mtT(215,386,'两记录点之间的真实运动更不规则','ts');
 s+=`<rect x="410" y="105" width="205" height="92" rx="12" fill="var(--surface1)" stroke="${MT_RED}" stroke-width="2"/>`+mtT(512,133,'关键边界','th')+mtT(512,161,'看到的是悬浮微粒','tm')+mtT(512,185,'不是分子本身','th');
 s+=`<rect x="410" y="224" width="205" height="92" rx="12" fill="var(--surface1)" stroke="${MT_GREEN}" stroke-width="2"/>`+mtT(512,252,'它能说明','th')+mtT(512,280,'液体分子无规则运动','tm')+mtT(512,304,'这是间接证据','ts');
 return s;
}
function mtImpactSvg(u){
 let s='';
 s+=`<rect x="58" y="88" width="255" height="270" rx="16" fill="#e0f2fe" stroke="${MT_CYAN}" stroke-width="2"/>`+mtT(185,113,'大微粒：各方向撞击较均衡','tm');
 s+=`<rect x="367" y="88" width="255" height="270" rx="16" fill="#e0f2fe" stroke="${MT_CYAN}" stroke-width="2"/>`+mtT(494,113,'小微粒：不平衡更明显','tm');
 for(const [cx,cy,r,n,seed] of [[185,230,26,18,3],[494,230,14,7,20]]){
  s+=mtCircle(cx,cy,r,MT_ORANGE,'var(--surface)','悬浮微粒不是分子。');
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n+mtRand(seed+i)*.25,rr=r+29+mtRand(seed+i+40)*10,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
   s+=mtArrowSvg(x,y,cx+Math.cos(a)*(r+5),cy+Math.sin(a)*(r+5),MT_BLUE,2.1);
  }
 }
 s+=mtT(185,383,'分子数多：撞击接近抵消','ts')+mtT(494,383,'分子数少且质量小：运动状态更易改变','ts');
 s+=mtT(340,430,'某一瞬间某方向撞击较强 → 下一瞬间又换成别的方向','th');
 return s;
}
function mtForcePairSvg(x,y,ratio){
 const sep=78*ratio,cx1=x-sep/2,cx2=x+sep/2;
 const rep=Math.pow(ratio,-12),att=Math.pow(ratio,-6),big=Math.max(rep,att);
 /* 两幅间距图共用同一压缩尺度：既保留谁大谁小，也能看出距离增大后两个分量都变小。 */
 const ref=Math.pow(.72,-12),len=v=>8+40*Math.pow(Math.max(0,v)/ref,.16),repL=len(rep),attL=len(att),netL=len(Math.abs(rep-att));
 let s=mtMolecule(cx1,y,17,MT_BLUE,'左分子。')+mtMolecule(cx2,y,17,MT_RED,'右分子。');
 for(const [cx,side] of [[cx1,-1],[cx2,1]]){
  /* 为看清方向，把两个分量错开画在外侧车道：红箭头离开分子，绿箭头指向分子；
     这只是矢量箭头的平移显示，不改变力的方向。 */
  const rs=cx+side*8,re=cx+side*(18+repL);
  const as=cx+side*(18+attL),ae=cx+side*8;
  s+=mtArrowSvg(rs,y-24,re,y-24,MT_RED,2.7)+mtArrowSvg(as,y+24,ae,y+24,MT_GREEN,2.7);
  const nd=rep>att?side:-side,ns=cx+nd*8,ne=cx+nd*(8+netL);
  if(Math.abs(rep-att)/big>.015)s+=mtArrowSvg(ns,y,ne,y,MT_PUR,5);
  else s+=mtCircle(cx,y+1,5,MT_PUR,'var(--surface)','r₀ 附近合力接近 0。');
 }
 if(ratio<1)s+=mtT(x,y-58,'r < r₀：斥力分量更大，合力向外','th');
 else if(ratio>1.04)s+=mtT(x,y-58,'r > r₀：引力分量更大，合力向内','th');
 else s+=mtT(x,y-58,'r = r₀：引力与斥力平衡，合力为 0','th');
 s+=mtT(x,y+55,'箭头长度按统一压缩尺度表示大小趋势','tiny','middle','红绿箭头是同时存在的分量，紫粗箭头是合力；近距离的强相互作用被压缩后才能画在同一页。');
 return s;
}
function mtForceCurveSvg(x,y,w,h,mark=1){
 const X=r=>x+w*(r-.55)/(3-.55),Y=v=>y-v*h*.42;
 let s=`<rect x="${x-20}" y="${y-h/2-28}" width="${w+52}" height="${h+58}" rx="10" fill="var(--surface1)" opacity=".5"/>`;
 s+=mtLine(x,y,x+w+10,y,MT_GRAY,1.5)+mtHead(x+w+10,y,0,MT_GRAY,6)+mtLine(x,y,x,y-h/2-10,MT_GRAY,1.5)+mtHead(x,y-h/2-10,-Math.PI/2,MT_GRAY,6)+mtLine(x,y,x,y+h/2+5,MT_GRAY,1.5);
 const fmax=Math.pow(.55,-12)-Math.pow(.55,-6),vf=F=>F>=0?Math.log10(1+F)/Math.log10(1+fmax):-Math.min(1,Math.abs(F)/.25);
 const pts=[];for(let i=0;i<=150;i++){const r=.55+2.45*i/150,F=Math.pow(r,-12)-Math.pow(r,-6);pts.push([X(r),Y(vf(F))])}
 s+=mtPolyline(pts,MT_PUR,4,'紫色曲线表示合力 F 随距离 r 的变化；上方规定为斥力，下方规定为引力。');
 const r0=X(1);s+=mtLine(r0,y+h/2,r0,y-h/2,MT_GREEN,1.7,true)+mtCircle(r0,y,5.5,MT_GREEN,'var(--surface)','平衡位置：合力为零。')+mtT(r0,y+h/2+18,'r₀','th');
 s+=mtT(x+15,y-h/2+12,'斥力为正','tm','start')+mtT(x+15,y+h/2-13,'引力为负','tm','start')+mtT(x+w+5,y+20,'r','ts','end')+mtT(x-8,y-h/2-13,'F','ts','end');
 const xm=X(mark),fv=Math.pow(mark,-12)-Math.pow(mark,-6),yy=Y(vf(fv));
 s+=mtCircle(xm,yy,7,MT_ORANGE,'var(--surface)','当前距离对应的合力。');
 return s;
}
function mtOilModelSvg(){
 let s='';
 const waterY=240,topY=188,bottomY=246;
 s+=`<rect x="80" y="${waterY}" width="520" height="86" rx="0" fill="#e0f2fe" stroke="none" opacity=".9"/>`;
 s+=mtT(340,294,'水','th','middle','蓝色区域表示水。');
 s+=`<rect x="116" y="${topY}" width="424" height="${bottomY-topY}" fill="${MT_ORANGE}" opacity=".10"/>`;
 for(let i=0;i<15;i++){
  const x=135+i*28;
  s+=mtLine(x,229,x,199,MT_BLUE,4)+mtCircle(x,193,5,MT_YELLOW,'var(--surface)','黄色端表示疏水的烃基端，离开水面向上。')+mtCircle(x,238,8,MT_ORANGE,'var(--surface)','橙色端表示亲水的羧基端，贴在水面一侧。');
 }
 s+=mtLine(95,waterY,585,waterY,MT_CYAN,3)+mtT(104,waterY-12,'水面','tm','start');
 s+=mtLine(112,topY,548,topY,MT_RED,1.8,true,.85)+mtLine(112,bottomY,548,bottomY,MT_RED,1.8,true,.85);
 s+=mtLine(540,topY,540,bottomY,MT_RED,3)+mtHead(540,topY,-Math.PI/2,MT_RED,7)+mtHead(540,bottomY,Math.PI/2,MT_RED,7)+mtT(557,217,'厚度 d','th','start');
 s+=mtT(119,196,'疏水端','tiny','end')+mtT(119,257,'亲水端','tiny','end');
 s+=mtT(340,342,'单分子油膜贴在水面界面上：一层分子紧密排列（理想化）','th');
 s+=mtT(340,370,'厚度箭头两端分别顶在油膜上、下边界','tm');
 s+=mtT(340,405,'球棍只表示亲水端/疏水端取向；计算时再简化为球形','ts','middle','三个估算简化仍是：球形、紧密排列、单分子层。');
 return s;
}
function mtClipRect(poly,x0,y0,x1,y1){
 const ix=(p,q,x)=>{const dx=q[0]-p[0],t=dx?(x-p[0])/dx:0;return[x,p[1]+t*(q[1]-p[1])]};
 const iy=(p,q,y)=>{const dy=q[1]-p[1],t=dy?(y-p[1])/dy:0;return[p[0]+t*(q[0]-p[0]),y]};
 const edge=(inp,inside,intersect)=>{
  const out=[];if(!inp.length)return out;
  let prev=inp[inp.length-1],pin=inside(prev);
  for(const cur of inp){
   const cin=inside(cur);
   if(cin){if(!pin)out.push(intersect(prev,cur));out.push(cur)}
   else if(pin)out.push(intersect(prev,cur));
   prev=cur;pin=cin;
  }
  return out;
 };
 let out=poly.slice();
 out=edge(out,p=>p[0]>=x0-1e-9,(p,q)=>ix(p,q,x0));
 out=edge(out,p=>p[0]<=x1+1e-9,(p,q)=>ix(p,q,x1));
 out=edge(out,p=>p[1]>=y0-1e-9,(p,q)=>iy(p,q,y0));
 out=edge(out,p=>p[1]<=y1+1e-9,(p,q)=>iy(p,q,y1));
 return out;
}
function mtPolyArea(poly){
 if(poly.length<3)return 0;
 let a=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];a+=p[0]*q[1]-q[0]*p[1]}
 return Math.abs(a/2);
}
function mtHalfCells(pts,x0,y0,cell,cols,rows){
 const filled=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const overlap=mtPolyArea(mtClipRect(pts,x0+i*cell,y0+j*cell,x0+(i+1)*cell,y0+(j+1)*cell));
  if(overlap>cell*cell/2+1e-8)filled.push([i,j]);
 }
 return{filled,count:filled.length};
}
function mtGridSvg(count=250){
 let s='';
 const x0=180,y0=60,cell=16,cols=20,rows=18;
 const base=[[.08,.12],[.35,.02],[.68,.04],[.94,.14],[1,.43],[.93,.82],[.68,.97],[.32,.92],[.08,.78],[.02,.43],[.08,.12]];
 const sc=.955,frac=base.map(q=>[.5+(q[0]-.5)*sc,.5+(q[1]-.5)*sc]);
 const pts=frac.map(q=>[x0+q[0]*cols*cell,y0+q[1]*rows*cell]);
 const hc=mtHalfCells(pts,x0,y0,cell,cols,rows),filled=hc.filled;
 for(const [i,j] of filled)s+=`<rect x="${x0+i*cell+2}" y="${y0+j*cell+2}" width="${cell-4}" height="${cell-4}" rx="3" fill="${MT_ORANGE}" opacity=".38"/>`;
 for(let i=0;i<=cols;i++)s+=mtLine(x0+i*cell,y0,x0+i*cell,y0+rows*cell,MT_GRAY,.8,false,.5);
 for(let j=0;j<=rows;j++)s+=mtLine(x0,y0+j*cell,x0+cols*cell,y0+j*cell,MT_GRAY,.8,false,.5);
 s+=`<polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${MT_RED}" stroke-width="3" data-tip="${esc('红色轮廓表示油膜边界；橙色格子按重叠面积是否超过半格计入。')}"/>`;
 s+=mtT(340,379,'不足半个舍去，多于半个算一个；本图按半格规则计入 '+hc.count+' 格','tm')+mtT(340,406,'教材习题图数得 n = 250 格，每格边长 1 cm','th');
 return s;
}

chapter('1 · 物体由大量分子组成');
step(13,'花开时能闻到香味，是因为构成物质的微小粒子进入了我们的鼻子。教材用比例说明分子极小：如果把地球的大小与苹果相比，就相当于把直径 1 cm 的球与分子相比。研究热运动性质时，不必区分化学上的分子、原子或离子，而把组成物体的微粒统称为分子。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'scale1',mtSvg(mtScaleSvg(),'比例只帮助感受数量级，不代表分子真是小圆球。'),.08,.34);
 mtPut(S,u,'note1',mtCard(340,464,590,72,['物体由大量分子组成','肉眼和高倍光学显微镜都不能直接看到分子','扫描隧道显微镜才能观察表面原子排列'],'教材第1节。',{stroke:MT_BLUE}),.56,.88);
});
step(14,'1 mol 任何物质都含有相同的粒子数，这个数量用阿伏加德罗常数表示：Nₐ = 6.02214076×10²³ mol⁻¹，计算中常取 6.02×10²³ mol⁻¹。它把摩尔质量、摩尔体积等宏观量与一个分子的质量、体积等微观量联系起来，是宏观与微观之间的桥梁。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'bridge2',mtSvg(mtBridgeSvg(),'Nₐ 的精确值来自教材脚注；6.02×10²³ 是估算常用值。'),.08,.42);
 mtPut(S,u,'form2',mtCard(340,440,590,92,['1 mol 水就含有约 6.02×10²³ 个水分子','分子数 N = 物质的量 n × Nₐ','一个分子的质量 m₀ = 摩尔质量 M / Nₐ'],'Nₐ 是联系宏观与微观的桥梁。',{stroke:MT_PUR,bold:true}),.56,.9);
});
step(14,'用宏观量估算微观量时，先求摩尔体积 Vmol = M/ρ，再除以阿伏加德罗常数得到一个分子平均占有的体积 V₀。教材练习把铜分子看成球形且紧密排列：铜的摩尔体积约 7.2×10⁻⁶ m³/mol，每个铜分子体积约 1.2×10⁻²⁹ m³，由 V₀ = πd³/6 得铜分子直径约 2.8×10⁻¹⁰ m。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'cop3',mtSvg(mtCopperSvg(),'球形紧密排列是估算模型，不是分子真实结构的精细图像。'),.08,.5);
 mtPut(S,u,'chk3',mtCard(340,493,590,50,['数量级核对：10⁻¹⁰ m，不是 10⁻⁹ m，更不能约成 0'],'小数量必须保留 2～3 位有效数字。',{stroke:MT_ORANGE}),.68,.92);
});
step(13,'气体分子间距离通常比分子本身大得多。教材练习把标准状态下每个氧气分子平均占有的空间看成一个立方体：V₀ = 2.24×10⁻²/Nₐ ≈ 3.7×10⁻²⁶ m³，立方体边长就是相邻分子的平均距离，a ≈ 3.3×10⁻⁹ m。这个模型求的是平均占有空间，不是说分子静止在立方体中心。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'oxy4',mtSvg(mtOxygenSvg(),'标准状态 1 mol 气体体积按教材练习取 2.24×10⁻² m³。'),.08,.5);
 mtPut(S,u,'cmp4',mtCard(340,482,590,70,['分子直径数量级：10⁻¹⁰ m','氧气分子平均距离估算：3.3×10⁻⁹ m','气体分子间空隙很大，所以气体容易被压缩'],'间距估算使用立方体平均空间模型。',{stroke:MT_CYAN}),.62,.92);
});

chapter('2 · 分子热运动与布朗运动');
step(14,'不同种物质能够彼此进入对方，这种现象叫作扩散。扩散不是对流、重力等外界作用引起的，也不是化学反应的结果，而是由物质分子的无规则运动产生的。气体、液体和固体中都能发生扩散；温度越高，扩散越快。酱油色素进入鸡蛋清、半导体掺杂、金块和铅块互相渗入都是教材提到的例子。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'diff5',mtSvg(mtDiffusionSvg(u),'三种状态中的圆点只表示“彼此进入”的方向，不表示真实轨迹。'),.08,.55);
 mtPut(S,u,'def5',mtCard(340,477,590,68,['扩散：不同种物质彼此进入对方','是分子永不停息无规则运动的证据之一','温度越高，扩散越快'],'定义和温度关系按教材。',{stroke:MT_BLUE,bold:true}),.62,.92);
});
step(15,'把用水稀释的墨汁放在高倍显微镜下，可以看到小炭粒不停地做无规则运动；温度越高，运动越明显。把每隔相同时间记录的位置用线段依次连接，会得到无规则折线。注意：这些线段只是位置记录的人为连线，不是微粒在两次记录之间的真实轨迹；真实运动在更短时间内也同样不规则。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'brown6',mtSvg(mtBrownianSvg(u),'观察对象是小炭粒等悬浮微粒，不是水分子。'),.08,.55);
 mtPut(S,u,'key6',mtCard(340,487,590,58,['布朗运动 = 悬浮微粒的永不停息无规则运动','折线不是精确轨迹，而是位置记录的连线'],'教材练习专门辨析这一点。',{stroke:MT_ORANGE,bold:true}),.66,.92);
});
step(15,'布朗运动的根源是液体分子的无规则撞击。液体分子从各个方向不断撞击悬浮微粒；某一瞬间某个方向的撞击作用较强，下一瞬间又换成别的方向，于是微粒做无规则运动。微粒越小，同一瞬间相撞的分子数越少，撞击不平衡越明显，质量越小运动状态也越容易改变，所以布朗运动越明显。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'impact7',mtSvg(mtImpactSvg(u),'箭头表示撞击作用的方向和相对强弱，只作示意。'),.08,.58);
 mtPut(S,u,'bottom7',mtCard(340,482,590,66,['底线：布朗运动不是分子运动','它是分子无规则撞击造成的结果','因而能间接反映液体分子运动的无规则性'],'这是本知识点最容易混的一条。',{stroke:MT_RED,bold:true}),.64,.93);
});
step(13,'扩散现象和布朗运动都表明：分子的无规则运动跟温度有关，温度越高，这种运动越剧烈。因此，物理学把分子永不停息的无规则运动叫作热运动。温度是分子热运动剧烈程度的标志。这里说的是大量分子无规则运动的剧烈程度，不是某一个分子一定沿某个方向运动。',(S,u)=>{
 mtWipe(S,u);
 let balls='';
 for(let i=0;i<36;i++){
  const side=i<12?0:i<24?1:2,x0=80+side*210,y0=145+mtRand(i)*160,x=x0+mtRand(i+8)*145,y=y0;
  const amp=[3,9,17][side],xx=x+amp*Math.sin(u*18+i),yy=y+amp*Math.cos(u*15+i*1.7);
  balls+=mtCircle(xx,yy,6,[MT_BLUE,MT_ORANGE,MT_RED][side],'', '圆点的抖动幅度表示热运动剧烈程度的相对比较。')+mtLine(x,y,xx,yy,[MT_BLUE,MT_ORANGE,MT_RED][side],1.2,false,.35);
 }
 mtPut(S,u,'heat8',mtSvg(balls+mtT(130,345,'低温：运动较弱','tm')+mtT(340,345,'温度较高','tm')+mtT(550,345,'温度更高：运动更剧烈','tm'),'抖动不是实际轨迹，只表示剧烈程度。'),.08,.44);
 mtPut(S,u,'def8',mtCard(340,455,590,96,['热运动','分子永不停息的无规则运动','温度越高，热运动越剧烈','温度是分子热运动剧烈程度的标志'],'单个分子的方向有偶然性，大量分子整体表现规律性。',{stroke:MT_RED,bold:true,gap:23}),.54,.9);
});

chapter('3 · 分子间的作用力');
step(13,'气体容易被压缩，说明气体分子间有很大空隙；水和酒精混合后的总体积变小，说明液体分子间也有空隙；压在一起的金块和铅块能互相扩散，说明固体分子间同样有空隙。分子间有空隙，大量分子却能聚集在一起，说明分子之间存在相互作用力。拉伸物体时分子力表现为引力，压缩物体时表现为斥力。',(S,u)=>{
 mtWipe(S,u);
 let s='';
 s+=`<rect x="70" y="102" width="150" height="210" rx="15" fill="var(--surface1)" stroke="${MT_CYAN}" stroke-width="2"/>`+mtT(145,130,'水 + 酒精','th')+mtT(145,160,'各 50 mL','tm')+mtT(145,225,'混合后总体积变小','tm')+mtT(145,254,'液体分子间有空隙','ts');
 s+=mtLine(98,185,192,185,MT_CYAN,4)+mtLine(98,278,176,278,MT_BLUE,4)+mtT(145,298,'液面低于简单相加','tiny');
 for(let i=0;i<15;i++)s+=mtCircle(92+(i%5)*24,330+Math.floor(i/5)*22,7,i%2?MT_BLUE:MT_CYAN,'','分子间留有空隙。');
 s+=`<rect x="282" y="102" width="150" height="210" rx="15" fill="var(--surface1)" stroke="${MT_ORANGE}" stroke-width="2"/>`+mtT(357,137,'金块与铅块','th')+mtT(357,169,'压在一起','tm')+mtT(357,229,'分子可互相扩散','tm')+mtT(357,258,'固体分子间有空隙','ts');
 s+=`<rect x="494" y="102" width="120" height="210" rx="15" fill="var(--surface1)" stroke="${MT_GREEN}" stroke-width="2"/>`+mtT(554,137,'大量分子','th')+mtT(554,169,'仍能聚集','tm')+mtT(554,229,'说明存在','ts')+mtT(554,257,'相互作用力','th');
 mtPut(S,u,'void9',mtSvg(s,'水和酒精体积变化的装置按教材“做一做”简化。'),.08,.46);
 mtPut(S,u,'pull9',mtCard(340,455,590,88,['拉伸物体：分子间作用力表现为引力','压缩物体：分子间作用力表现为斥力','“表现”指的是合力效果，不是说另一种力消失'],'最后一句是判断分子力的关键。',{stroke:MT_PUR,bold:true}),.58,.9);
});
step(14,'分子间的引力和斥力同时存在，不是二选一。它们都随分子间距离增大而减小，但斥力随距离变化得更快。距离从 r₀ 增大时，引力和斥力都减小，斥力减小得更快，引力大于斥力，合力表现为引力；距离从 r₀ 减小时，引力和斥力都增大，斥力增大得更快，斥力大于引力，合力表现为斥力。',(S,u)=>{
 mtWipe(S,u);
 let s='';
 s+=mtForcePairSvg(340,170,.72)+mtForcePairSvg(340,335,1.55);
 s+=mtT(82,96,'图例','th','start')+mtLine(82,119,122,119,MT_RED,4)+mtT(132,119,'斥力分量','ts','start')+mtLine(82,145,122,145,MT_GREEN,4)+mtT(132,145,'引力分量','ts','start')+mtLine(82,171,122,171,MT_PUR,5)+mtT(132,171,'合力','ts','start');
 mtPut(S,u,'pair10',mtSvg(s,'红绿箭头表示同时存在的两个分量，紫粗箭头表示合成后的效果；引力斥力不是先后出现。'),.08,.5);
 mtPut(S,u,'sum10',mtCard(340,500,590,70,['r > r₀：引力 > 斥力，合力表现为引力','r < r₀：斥力 > 引力，合力表现为斥力','距离增大：两者都减小，斥力变化更快'],'r<r₀ 时引力仍然存在。',{stroke:MT_RED,bold:true,gap:22}),.66,.92);
});
step(15,'用图象看合力：规定斥力方向为正，r < r₀ 时曲线在横轴上方，合力表现为斥力；r = r₀ 时合力为 0，这个位置称为平衡位置；r > r₀ 时曲线在横轴下方，合力表现为引力。距离很大时引力和斥力都很小，合力趋近于 0。这个图象的横轴是距离 r，不是时间；曲线的正负由事先规定的正方向决定，绝不能把斥力和引力画反。',(S,u)=>{
 mtWipe(S,u);
 let s=mtForceCurveSvg(110,265,455,270,1);
 s+=mtT(340,78,'分子间作用力 F 与分子间距离 r（示意）','th');
 s+=mtT(340,102,'横轴上方：斥力　　横轴下方：引力','tm');
 mtPut(S,u,'curve11',mtSvg(s,'教材图1.1-7只给定性关系；本页为突出方向把曲线形状教学化放大。'),.08,.55);
 mtPut(S,u,'r011',mtCard(340,499,590,58,['r = r₀：F = 0，平衡位置','r < r₀：斥力　　r > r₀：引力','r 很大：分子间作用力很微弱'],'判断方向先看r与r₀的关系。',{stroke:MT_PUR,bold:true}),.64,.93);
});
step(13,'分子动理论的基本内容有三句话：物体是由大量分子组成的；分子在做永不停息的无规则运动；分子之间存在着相互作用力。热学研究以这些基本内容为出发点，把物质的热学性质和规律看作微观粒子热运动的宏观表现。单个分子的运动有偶然性，大量分子整体却表现出规律性。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'sum12',{type:'mtTable',x:340,y:210,w:610,h:176,cols:[.7,2.6],rows:[['1','物体是由大量分子组成的'],['2','分子在做永不停息的无规则运动'],['3','分子之间存在着相互作用力']],title:'分子动理论的基本内容',tip:'三句话按教材原意概括。'},.08,.46);
 mtPut(S,u,'micro12',mtCard(340,420,590,96,['微观：大量分子永不停息的无规则运动','宏观：温度、扩散、压强等热学性质和规律','分子动理论把二者联系起来'],'统计规律性在下一节继续学习。',{stroke:MT_BLUE,bold:true}),.58,.9);
});

chapter('4 · 油膜法估测分子大小');
step(14,'油膜法的思想是把看不见的分子尺寸转化为可测量的宏观量。油酸分子的羧基亲水、烃基不亲水，会在水面直立并形成单分子油膜。估测时把油酸分子简化成球形，认为它们紧密排列、油膜只有一层分子；于是油膜厚度 d 就相当于分子直径，并近似等于一滴溶液中纯油酸体积 V 与油膜面积 S 之比：d = V/S。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'oil13',mtSvg(mtOilModelSvg(),'分子球形、紧密排列、单分子层都是理想化假设。'),.08,.52);
 mtPut(S,u,'formula13',mtCard(340,477,590,70,['油膜厚度 d = V / S','V：一滴溶液中纯油酸的体积　S：单分子油膜面积','这是用宏观量估测微观量的方法'],'公式依赖理想化模型。',{stroke:MT_ORANGE,bold:true}),.62,.92);
});
step(14,'先测一滴溶液中纯油酸的体积。教材建议把 1 mL 油酸加酒精稀释到 500 mL；实验时用注射器吸取一段溶液，读出总体积，再一滴一滴滴入烧杯并记录总滴数，用总体积除以总滴数得到一滴溶液体积，再乘浓度得到纯油酸体积。教材练习数据：每 10³ mL 溶液含纯油酸 1 mL，58 滴溶液为 1 mL，因此一滴中纯油酸 V = (1/10³)×(1/58) mL ≈ 1.7×10⁻⁵ mL = 1.7×10⁻¹¹ m³。',(S,u)=>{
 mtWipe(S,u);
 let s='';
 s+=`<rect x="62" y="100" width="175" height="220" rx="14" fill="var(--surface1)" stroke="${MT_CYAN}" stroke-width="2"/>`+mtT(150,128,'配溶液','th')+mtT(150,164,'10³ mL 溶液','tm')+mtT(150,191,'含纯油酸 1 mL','tm')+mtT(150,232,'浓度 = 10⁻³','th');
 s+=mtArrowSvg(244,204,292,204,MT_GRAY,3);
 s+=`<rect x="302" y="100" width="175" height="220" rx="14" fill="var(--surface1)" stroke="${MT_BLUE}" stroke-width="2"/>`+mtT(390,128,'测一滴','th')+mtT(390,164,'58 滴溶液 = 1 mL','tm')+mtT(390,196,'1滴溶液 = 1/58 mL','tm')+mtT(390,238,'再乘浓度','ts');
 s+=mtArrowSvg(484,204,532,204,MT_GRAY,3);
 s+=`<rect x="540" y="100" width="92" height="220" rx="14" fill="var(--surface1)" stroke="${MT_ORANGE}" stroke-width="2"/>`+mtT(586,134,'纯油酸','th')+mtT(586,177,'V','th')+mtT(586,214,'1.7×10⁻¹¹','tm')+mtT(586,240,'m³','tm');
 s+=mtT(340,366,'V = (1/10³) × (1/58) mL = 1.7×10⁻⁵ mL','th')+mtT(340,394,'1 mL = 10⁻⁶ m³，所以 V = 1.7×10⁻¹¹ m³','tm');
 mtPut(S,u,'vol14',mtSvg(s,'数据来自教材“练习与应用”第3题。'),.08,.55);
 mtPut(S,u,'tip14',mtCard(340,486,590,58,['稀释是为了让油酸充分展开，形成单分子油膜','酒精溶于水并挥发，留下的纯油酸形成油膜'],'不能把一滴溶液的体积直接当成纯油酸体积。',{stroke:MT_CYAN}),.66,.92);
});
step(14,'再测油膜面积。浅盘盛水后均匀撒爽身粉，滴入一滴油酸酒精溶液；酒精溶于水并挥发，油酸在水面展开，油膜上没有爽身粉，轮廓清楚。待形状稳定后，用带坐标方格的玻璃板描下轮廓，数轮廓内正方形个数：不足半个舍去，多于半个算一个，再乘单个正方形面积。教材习题图中每格边长 1 cm，数得 250 格，所以 S = 250×10⁻⁴ m² = 2.50×10⁻² m²。',(S,u)=>{
 mtWipe(S,u);
 mtPut(S,u,'grid15',mtSvg(mtGridSvg(250),'橙色区域是教学化重绘的计数格，不逐格复制教材轮廓。'),.08,.56);
 mtPut(S,u,'proc15',mtCard(340,485,590,62,['步骤：撒粉 → 滴液 → 油膜展开稳定 → 描轮廓 → 数格子','计数规则：不足半格舍去，多于半格算一格'],'爽身粉只是帮助看清轮廓。',{stroke:MT_GREEN}),.64,.93);
});
step(15,'最后计算 d = V/S。代入教材习题数据 V = 1.7×10⁻¹¹ m³、S = 2.50×10⁻² m²，得 d ≈ 6.8×10⁻¹⁰ m。大量实验表明，不同方法测出的分子大小会有差异，但数量级一致；除一些有机大分子外，多数分子大小的数量级为 10⁻¹⁰ m。复盘本节三条底线：布朗运动不是分子运动；分子间引力与斥力同时存在；油膜法结果依赖球形、紧密排列、单分子层这些理想化假设。',(S,u)=>{
 mtWipe(S,u);
 let s='';
 s+=`<rect x="82" y="92" width="516" height="106" rx="15" fill="var(--surface1)" stroke="${MT_ORANGE}" stroke-width="2.4"/>`+mtT(340,124,'d = V/S = 1.7×10⁻¹¹ / 2.50×10⁻² m','th')+mtT(340,158,'d ≈ 6.8×10⁻¹⁰ m','th')+mtT(340,184,'分子直径数量级仍为 10⁻¹⁰ m','tm');
 const rows=[['布朗运动','不是分子运动','是分子撞击的反映',MT_RED],['分子力','引力斥力同时存在','r<r₀ 时引力也在',MT_PUR],['油膜法','估算而非精确测量','依赖三条理想化假设',MT_ORANGE]];
 rows.forEach((r,i)=>{const x=140+i*200;s+=`<rect x="${x-86}" y="255" width="172" height="130" rx="13" fill="var(--surface1)" stroke="${r[3]}" stroke-width="2"/>`+mtT(x,282,r[0],'th')+mtT(x,316,r[1],'tm')+mtT(x,350,r[2],'ts')});
 s+=mtT(340,438,'实验误差会让数值不同，但正确数量级不能丢','th');
 mtPut(S,u,'result16',mtSvg(s,'6.8×10⁻¹⁰ m 是教材习题按所给图和数据得到的估算结果。'),.08,.55);
 mtPut(S,u,'end16',mtText(340,510,'从宏观测量回到微观解释，再从微观运动解释宏观现象','th','这正是分子动理论的思考方式。'),.72,.95);
});

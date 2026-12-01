/* 光的衍射 · 分步导览。
   单缝图样按理想远场 sinc² 光强分布绘制：第一暗纹 a sinθ=λ，中央亮纹宽度是两侧相邻暗纹间隔的 2 倍。
   画面中的缝宽、波长和传播角均为夸大示意；屏上条纹的相对宽度和强弱关系不作随意夸张。 */
registerType('ldArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3}" stroke-linecap="round" opacity=".74"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('ldCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean),hh=it.h||(38+24*(rows.length-1));
 let g=`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-hh/2}" width="${it.w}" height="${hh}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,k)=>{g+=T(it.x,it.y+(k-(rows.length-1)/2)*24,r,k===0?'th':'ts')});
 return g+'</g>';
});
registerType('ldSlitScene',(it,T,o,tp)=>{
 const x=it.x??45,y=it.y??55,w=it.w??590,h=it.h??390,cy=it.cy??(y+h/2),sx=it.slitX??235,scx=it.screenX??535;
 const slitPx=it.slitPx??54,gap=slitPx/2,scrY=it.screenY??(y+36),scrH=it.screenH??(h-72),scrW=it.screenW??66;
 const color=it.color||LDRED;
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 if(it.title)g+=T(x+w/2,y+23,it.title,'th');
 /* 光源与入射平行光 */
 g+=`<circle cx="${x+52}" cy="${cy}" r="18" fill="#f59e0b44" stroke="#d97706" stroke-width="2" data-tip="单色平行光源。波面与传播方向垂直。"/>`;
 g+=T(x+52,cy+39,'光源','ts');
 for(const off of [-52,0,52]){
  g+=`<line x1="${x+82}" y1="${cy+off}" x2="${sx-13}" y2="${cy+off}" stroke="${color}" stroke-width="3" opacity="${Math.abs(off)<1?.52:.26}" data-tip="入射平行光。光线方向只是传播方向示意。"/>`;
 }
 if(it.wavefronts){
  for(const xx of [x+105,x+142,x+179])g+=`<line x1="${xx}" y1="${cy-65}" x2="${xx}" y2="${cy+65}" stroke="${LDGRAY}" stroke-width="1.8" opacity=".45" data-tip="入射平面波的波面。相邻波面间距是波长，图中已夸大。"/>`;
 }
 /* 挡板与狭缝：缝宽沿竖直方向画，图样也在竖直方向展开 */
 const bw=11,top=y+42,bottom=y+h-42;
 g+=`<rect x="${sx}" y="${top}" width="${bw}" height="${Math.max(0,cy-gap-top)}" fill="var(--border-emph)"/>`;
 g+=`<rect x="${sx}" y="${cy+gap}" width="${bw}" height="${Math.max(0,bottom-cy-gap)}" fill="var(--border-emph)" data-tip="挡板。开口宽度为 a；图中缝宽被严重夸大。"/>`;
 if(it.slitLabel!==false){
  g+=`<line x1="${sx+24}" y1="${cy-gap}" x2="${sx+24}" y2="${cy+gap}" stroke="${LDORANGE}" stroke-width="2.4" data-tip="a：单缝宽度。真实值通常是十分之一毫米量级。"/>`;
  g+=T(sx+38,cy,'a','tm','start');
 }
 /* 直线传播的几何投影区 */
 if(it.showShadow){
  g+=`<path d="M${sx+11} ${cy-gap} L${scx} ${cy-gap} L${scx} ${cy+gap} L${sx+11} ${cy+gap} Z" fill="${color}" opacity=".10" data-tip="若只看几何直线传播，光应落在这个与缝宽相当的区域。"/>`;
 }
 /* 衍射展开区域：夸张传播角，屏上条纹仍按相对宽度绘制 */
 if(it.spread!==false){
  const spread=(it.spreadPx??86);
  g+=`<path d="M${sx+11} ${cy-gap*.65} L${scx} ${cy-spread} L${scx} ${cy+spread} L${sx+11} ${cy+gap*.65} Z" fill="${color}" opacity=".055" data-tip="衍射后光传播到几何阴影区。张角已夸大，不是为了按比例量角。"/>`;
  if(it.edgeRays){
   const rayTip='缝边缘附近子波向外扩散的定性边界；θ 不由这条线量取。';
   g+=`<line x1="${sx+11}" y1="${cy-gap*.65}" x2="${scx}" y2="${cy-spread}" stroke="${LDBLUE}" stroke-width="2.3" opacity=".55" data-tip="${rayTip}"/>`;
   g+=`<line x1="${sx+11}" y1="${cy+gap*.65}" x2="${scx}" y2="${cy+spread}" stroke="${LDBLUE}" stroke-width="2.3" opacity=".55" data-tip="${rayTip}"/>`;
  }
 }
 if(it.wavelets){
  const nn=7;
  for(let k=0;k<nn;k++){
   const yy=cy-gap+slitPx*k/(nn-1);
   g+=`<circle cx="${sx+8}" cy="${yy}" r="3.7" fill="${LDPURPLE}" data-tip="缝内波面上的每一点都可看成子波源。圆点表示子波源，不是光子。"/>`;
   if(it.rings){
    for(const rr of [14,30,46].map(v=>v+10*(it.phase||0)))g+=`<path d="M${sx+8} ${yy} m${rr} 0 a${rr} ${rr} 0 1 0 ${-2*rr} 0 a${rr} ${rr} 0 1 0 ${2*rr} 0" fill="none" stroke="${LDPURPLE}" stroke-width="1.1" opacity="${(.28-rr*.003).toFixed(2)}" clip-path="url(#ldRightClip)" data-tip="子波向各方向传播。只画出挡板右侧的半圆近似。"/>`;
   }
  }
  g+=`<defs><clipPath id="ldRightClip"><rect x="${sx+8}" y="${y+28}" width="${scx-sx+scrW}" height="${h-56}"/></clipPath></defs>`;
 }
 /* 屏和衍射图样 */
 g+=`<rect x="${scx}" y="${scrY}" width="${scrW}" height="${scrH}" rx="5" fill="#020617" stroke="var(--border-strong)" data-tip="接收屏。条纹在竖直方向展开，是本页坐标系的画法和转置，不影响物理结论。"/>`;
 if(it.pattern==='diffraction'){
  g+=ldDiffractionPatternSvg({x:scx,y:scrY,w:scrW,h:scrH,scale:it.scale??42,color,mode:it.mode||'mono',strips:180,clip:'ldslitpat',floor:.025,orient:'vertical'});
 }else if(it.pattern==='geometric'){
  const yy=cy-gap,hh=slitPx;
  g+=`<rect x="${scx}" y="${yy}" width="${scrW}" height="${hh}" fill="${color}" opacity=".82" data-tip="宽缝时近似直线传播，亮带宽度与缝宽相当。"/>`;
 }else if(it.pattern==='compareGeoDiff'){
  g+=ldDiffractionPatternSvg({x:scx,y:scrY,w:scrW,h:scrH,scale:it.scale??42,color,mode:'mono',strips:180,clip:'ldgeodiff',floor:.02,orient:'vertical'});
  g+=`<rect x="${scx}" y="${cy-gap}" width="${scrW}" height="${slitPx}" fill="#e2e8f0" opacity=".13" data-tip="几何光学预期的亮带范围。"/>`;
  for(const yy of [cy-gap,cy+gap])g+=`<line x1="${scx+3}" y1="${yy}" x2="${scx+scrW-3}" y2="${yy}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4" opacity=".8" data-tip="几何直线投影边界。衍射图样明显越过这个边界。"/>`;
 }
 g+=`<rect x="${scx}" y="${scrY}" width="${scrW}" height="${scrH}" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 if(it.centerLine)g+=`<line x1="${sx+11}" y1="${cy}" x2="${scx+scrW}" y2="${cy}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="7 6" opacity=".65" data-tip="缝中心到屏中心的直线方向。"/>`;
 if(it.firstMinima){
  const yy=it.scale??42;
  for(const sgn of [-1,1]){
   g+=`<line x1="${scx+5}" y1="${cy+sgn*yy}" x2="${scx+scrW-5}" y2="${cy+sgn*yy}" stroke="${LDORANGE}" stroke-width="2" stroke-dasharray="5 5" data-tip="第一暗纹位置：a sinθ=λ。中央亮纹边界。"/>`;
  }
  if(it.edgeRays){
   const raySpread=it.scale??42,dx=scx-(sx+11),ang=Math.atan2(raySpread,dx),rr=74,cx0=sx+11;
   const ax=cx0+rr*Math.cos(ang),ay=cy-rr*Math.sin(ang),ex=cx0+rr,ey=cy;
   g+=`<line x1="${cx0}" y1="${cy}" x2="${scx}" y2="${cy-raySpread}" stroke="${LDGREEN}" stroke-width="2.3" opacity=".72" data-tip="用于标注 θ 的方向：缝中心到上侧第一暗纹。蓝色边缘线只作扩散边界示意。"/>`;
   g+=`<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} A${rr} ${rr} 0 0 1 ${ex} ${ey}" fill="none" stroke="${LDGREEN}" stroke-width="2.2" data-tip="θ：观察方向相对中心方向的夹角。图中角度夸大。"/>`;
   g+=T(cx0+rr+15,cy-28,'θ','tm','start');
  }
 }
 if(it.note)g+=T(x+w/2,y+h-18,it.note,'ts');
 g+='</g>';return g;
});
registerType('ldScaleCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="62" width="584" height="408" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,88,'明显不明显：关键是“尺寸和波长相比”，不是只看绝对大小','th');
 const rows=[
  ['声波穿过门口','门宽 ≈ 1 m，人声波长可为几分米到米量级','尺寸相差不多','很明显',1],
  ['水波穿过小缺口','缺口接近水波波长','尺寸相差不多','很明显',1],
  ['光穿过宽缝','a=0.8 mm，红光 λ≈0.00065 mm','a/λ≈1200','较弱，但可观察',.34],
  ['光穿过日常门窗','门宽约为波长的百万倍量级','a≫λ','很不明显',.06]
 ];
 rows.forEach((r,k)=>{
  const yy=122+k*76;
  g+=T(70,yy,r[0],'tm','start');
  g+=T(70,yy+24,r[1],'ts','start');
  const bx=390,bw=190*r[4]+24;
  g+=`<rect x="${bx}" y="${yy-10}" width="${bw}" height="20" rx="10" fill="${k<2?LDGREEN:LDORANGE}" opacity="${k<2?.72:.55}" data-tip="条形长度只作相对明显程度示意。"/>`;
  g+=T(594,yy,r[3],'tm','end');
  g+=T(594,yy+24,r[2],'tiny','end');
 });
 g+=T(340,414,'障碍物或孔的尺寸比波长小，或相差不多 → 衍射明显','th');
 g+=T(340,439,'能看见条纹不要求严格 a≈λ；a 比 λ 大很多时衍射仍存在','tiny');
 g+=T(340,461,'只是角扩散小，需要足够屏距才容易观察','tiny');
 g+='</g>';return g;
});
registerType('ldWidthCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="62" width="584" height="412" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,88,'同一红光、同一屏距：缝变窄，中央亮纹变宽但变暗','th');
 const rows=[
  ['红光 · 单缝宽 0.8 mm',.8,95,'教材照片参数'],
  ['红光 · 单缝宽 0.4 mm',.4,190,'教材照片参数']
 ];
 rows.forEach((r,k)=>{
  const yy=126+k*142,scale=r[2]/2;
  g+=T(72,yy+45,r[0],'tm','start');
  g+=ldDiffractionPatternSvg({x:210,y:yy,w:380,h:90,scale,color:'#ef4444',mode:'mono',strips:170,clip:'ldwc'+k,floor:.025,overall:k?0.58:1});
  g+=`<rect x="210" y="${yy}" width="380" height="90" rx="6" fill="none" stroke="var(--border-strong)"/>`;
  g+=`<line x1="400" y1="${yy-8}" x2="400" y2="${yy+98}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 4" opacity=".6"/>`;
  g+=`<line x1="${400-scale}" y1="${yy+98}" x2="${400+scale}" y2="${yy+98}" stroke="${LDORANGE}" stroke-width="2.5" data-tip="中央亮纹宽度：两个第一暗纹之间。"/>`;
  g+=T(400,yy+114,`中央宽度 ∝ 1/a：${r[3]}`,'ts');
 });
 g+=T(340,424,'亮度差异仅作定性，不作定量比较','tiny');
 g+=T(340,448,'0.4 mm 缝的中央宽度约为 0.8 mm 缝的 2 倍；透过总光能减少，所以更暗','tm');
 g+='</g>';return g;
});
registerType('ldIntensityCorrespondence',(it,T,o,tp)=>{
 const x=70,y=112,w=540,stripH=74,graphY=245,graphH=180,cx=x+w/2,scale=it.scale??86;
 let g=`<g${o}${tp}><rect x="45" y="55" width="590" height="430" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,80,'单缝图样与光强分布曲线一一对应','th');
 g+=T(340,104,'横向坐标 y 已转平，便于和曲线对齐','tiny');
 g+=ldDiffractionPatternSvg({x,y,w,h:stripH,scale,color:it.color||LDRED,mode:'mono',strips:150,clip:'ldicpat',floor:.018});
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${stripH}" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 const base=graphY+graphH-32,top=graphY+20;
 g+=`<line x1="${x}" y1="${base}" x2="${x+w}" y2="${base}" stroke="#64748b" stroke-width="1.5"/><line x1="${x}" y1="${base}" x2="${x}" y2="${top}" stroke="#64748b" stroke-width="1.5"/>`;
 const pts=[];
 for(let k=0;k<=360;k++){
  const xx=x+w*k/360,u=(xx-cx)/scale,inten=ldSinc2(Math.PI*u);
  pts.push([xx,base-(base-top)*inten]);
 }
 g+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${it.color||LDRED}" stroke-width="3.2" data-tip="理想单缝远场光强 I/I₀=[sin(πu)/(πu)]²，u=a sinθ/λ。"/>`;
 for(const z of [-2,-1,0,1,2]){
  const xx=cx+z*scale;
  g+=`<line x1="${xx}" y1="${y-7}" x2="${xx}" y2="${base+8}" stroke="${z?LDORANGE:LDGRAY}" stroke-width="${z?1.8:1.3}" stroke-dasharray="${z?'6 5':'3 4'}" opacity="${z?.75:.5}" data-tip="${z?'暗纹位置 u='+z+'：曲线降到 0，屏上为暗纹。':'中央位置。'}"/>`;
  if(z)g+=T(xx,base+24,z<0?`u=${z}`:`u=${z}`,'tiny');
 }
 g+=T(x+8,top+2,'I/I₀','tiny','start');
 g+=T(x+w,base+24,'y','tiny','end');
 const c1y=y+stripH+18;
 g+=`<line x1="${cx-scale}" y1="${c1y}" x2="${cx+scale}" y2="${c1y}" stroke="${LDGREEN}" stroke-width="3" data-tip="中央亮纹宽度：u=−1 到 u=+1，共 2 个单位。"/>`;
 g+=T(cx,c1y+19,'中央宽 2y₁','tm');
 g+=`<line x1="${cx+scale}" y1="${c1y}" x2="${cx+2*scale}" y2="${c1y}" stroke="${LDORANGE}" stroke-width="3" data-tip="一侧相邻暗纹间距为 1 个单位。"/>`;
 g+=T(cx+1.5*scale,c1y+19,'侧纹宽 y₁','tm');
 g+=T(340,465,'中央亮纹宽度≈两侧亮纹宽度的 2 倍；峰值亮度向两侧迅速下降','th');
 g+='</g>';return g;
});
registerType('ldInterferenceCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="60" width="584" height="420" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,86,'高考常考对比：衍射条纹不是等宽等亮的干涉条纹','th');
 const x=135,w=445,cx=x+w/2;
 g+=T(70,143,'理想双缝干涉','tm','start');
 g+=ldInterferenceStripSvg({x,y:111,w,h:76,spacing:58,color:LDBLUE,clip:'ldcmpint'});
 g+=T(70,260,'单缝衍射','tm','start');
 g+=ldDiffractionPatternSvg({x,y:228,w,h:92,scale:86,color:LDRED,mode:'mono',strips:150,clip:'ldcmpdiff',floor:.018});
 g+=T(340,354,'干涉：亮纹中心近似等间距，理想双缝模型中各亮纹宽度、亮度相同','tm');
 g+=T(340,382,'衍射：中央亮纹最宽最亮，两侧亮纹约为中央一半宽且迅速变暗','th');
 for(const xx of [cx-86,cx+86])g+=`<line x1="${xx}" y1="226" x2="${xx}" y2="323" stroke="${LDORANGE}" stroke-width="1.6" stroke-dasharray="5 5" data-tip="单缝第一暗纹。"/>`;
 g+=T(340,430,'判断口诀：等宽等亮想干涉；中央宽亮、两侧窄暗想单缝衍射','tm');
 g+='</g>';return g;
});
registerType('ldColorCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="62" width="584" height="408" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,88,'同一单缝：波长越长，衍射图样越宽；白光会分成彩色条纹','th');
 const rows=[['红光 λ≈650 nm',57,'#ef4444'],['绿光 λ≈530 nm',46,'#22c55e'],['蓝光 λ≈470 nm',41,'#3b82f6']];
 rows.forEach((r,k)=>{
  const yy=113+k*61;
  g+=T(70,yy+24,r[0],'tiny','start');
  g+=ldDiffractionPatternSvg({x:190,y:yy,w:410,h:48,scale:r[1],color:r[2],mode:'mono',strips:90,clip:'ldcolor'+k,floor:.025});
  g+=`<rect x="190" y="${yy}" width="410" height="48" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 });
 g+=T(72,338,'白光','tm','start');
 g+=ldDiffractionPatternSvg({x:190,y:303,w:410,h:86,scale:50,mode:'white',strips:120,clip:'ldwhite',floor:.02});
 g+=`<rect x="190" y="303" width="410" height="86" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 g+=T(340,421,'中央附近各色光都较强，近似白色；两侧不同色光亮纹位置错开','tm');
 g+=T(340,447,'条纹宽度 ∝ λ；各色亮度分别归一化，只比较宽窄','ts');
 g+='</g>';return g;
});
registerType('ldCircularObstacle',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="56" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,82,it.kind==='pin'?'障碍物边缘也会衍射：影的轮廓变得模糊':'圆孔衍射：中央亮斑外有明暗相间的环纹','th');
 if(it.kind==='pin'){
  g+=`<rect x="70" y="110" width="180" height="300" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=T(160,130,'大头针尖（夸张）','ts');
  g+=`<line x1="92" y1="380" x2="207" y2="170" stroke="#64748b" stroke-width="22" stroke-linecap="round" data-tip="细小障碍物。光绕过尖端和边缘传播。"/>`;
  g+=`<line x1="92" y1="380" x2="207" y2="170" stroke="#1f2937" stroke-width="12" stroke-linecap="round"/>`;
  for(const q of [0,1,2]){
   const rr=30+q*22;
   g+=`<path d="M207 170 m${-rr} 0 a${rr} ${rr} 0 0 1 ${2*rr} 0" fill="none" stroke="${LDRED}" stroke-width="2" opacity="${.45-q*.1}" data-tip="尖端附近向各方向传播的子波示意。"/>`;
  }
  g+=`<rect x="390" y="110" width="180" height="300" rx="10" fill="#020617" stroke="var(--border-strong)" data-tip="影附近出现明暗相间条纹的示意照片，不是几何阴影的清晰边界。"/>`;
  /* 针影示意：先给屏上一层很弱的红色照明，再压出针的暗影，沿影边画近似平行的衍射条纹。 */
  g+=`<defs><clipPath id="ldPinScreenClip"><rect x="390" y="110" width="180" height="300" rx="10"/></clipPath></defs><g clip-path="url(#ldPinScreenClip)">`;
  g+=`<rect x="390" y="110" width="180" height="300" fill="${LDRED}" opacity=".075"/>`;
  g+=`<line x1="408" y1="382" x2="552" y2="140" stroke="#000" stroke-width="50" stroke-linecap="round" opacity=".34"/>`;
  g+=`<line x1="408" y1="382" x2="552" y2="140" stroke="#000" stroke-width="34" stroke-linecap="round" opacity=".9" data-tip="针影的暗区。边缘不再是几何光学预言的清晰直线。"/>`;
  for(const [off,op,ww] of [[-39,.48,3.4],[-52,.3,2.8],[-66,.18,2.3],[39,.48,3.4],[52,.3,2.8],[66,.18,2.3]]){
   const ox=off*.859,oy=off*.512;
   g+=`<line x1="${(408+ox).toFixed(1)}" y1="${(382+oy).toFixed(1)}" x2="${(552+ox).toFixed(1)}" y2="${(140+oy).toFixed(1)}" stroke="${LDRED}" stroke-width="${ww}" opacity="${op}" data-tip="影边缘附近的明暗条纹示意。位置和形状为定性绘制。"/>`;
  }
  g+='</g>';
  g+=T(480,431,'影边缘模糊，出现明暗条纹','tm');
 }else{
  g+=`<rect x="72" y="112" width="180" height="296" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=`<path d="M92 132H232V388H92Z M162 260 m-42 0 a42 42 0 1 0 84 0 a42 42 0 1 0 -84 0 Z" fill-rule="evenodd" fill="var(--border-emph)" opacity=".86" data-tip="带圆孔的挡板正面。光只能从圆孔通过；孔径仍远大于可见光波长时，衍射图样很小，足够小才明显。"/>`;
  g+=`<defs><radialGradient id="ldHoleGlow"><stop offset="0%" stop-color="#fecaca" stop-opacity=".95"/><stop offset="55%" stop-color="#f87171" stop-opacity=".66"/><stop offset="100%" stop-color="#dc2626" stop-opacity=".28"/></radialGradient></defs>`;
  g+=`<circle cx="162" cy="260" r="41" fill="url(#ldHoleGlow)" data-tip="圆孔开口。中心亮、边缘渐暗，表示这里能透光，而不是黑色圆片。"/>`;
  g+=`<circle cx="162" cy="260" r="42" fill="none" stroke="${LDRED}" stroke-width="2" opacity=".55" data-tip="圆孔边缘。"/>`;
  g+=`<circle cx="162" cy="260" r="4" fill="#fecaca" opacity=".9" data-tip="圆孔中心。"/>`;
  g+=T(162,399,'带圆孔的挡板（正面，夸大）','tiny');
  g+=`<line x1="252" y1="260" x2="370" y2="260" stroke="${LDRED}" stroke-width="2.4" opacity=".45" data-tip="通过圆孔后的光向右传播并展开；中间连接只是示意。"/><path d="M370 260 l-10 -5 v10 Z" fill="${LDRED}" opacity=".45"/>`;
  g+=T(311,286,'通过后发生衍射','tiny');
  g+=`<rect x="386" y="112" width="182" height="296" rx="10" fill="#020617" stroke="var(--border-strong)" data-tip="圆孔衍射图样：中央亮斑和同心明暗环。环纹半径和亮度只是定性示意。"/>`;
  const cx=477,cy=260;
  g+=`<defs><clipPath id="ldCircularScreenClip"><rect x="386" y="112" width="182" height="296" rx="10"/></clipPath></defs><g clip-path="url(#ldCircularScreenClip)">`;
  for(let k=5;k>=0;k--){
   const rr=10+k*19,op=k===0?.9:Math.max(.05,.34-.052*k);
   g+=`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${LDRED}" stroke-width="${k===0?16:9}" opacity="${op}" data-tip="圆孔衍射的同心环纹示意。"/>`;
  }
  g+=`<circle cx="${cx}" cy="${cy}" r="12" fill="#fecaca" opacity=".95" data-tip="中央亮斑。"/></g>`;
  g+=T(477,431,'中央亮斑 + 明暗环纹','tm');
 }
 g+='</g>';return g;
});
registerType('ldPoisson',(it,T,o,tp)=>{
 const phase=it.phase??0;
 let g=`<g${o}${tp}><rect x="45" y="56" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,82,'泊松亮斑：圆盘几何影中心竟出现一个亮点','th');
 g+=`<circle cx="94" cy="260" r="18" fill="#f59e0b44" stroke="#d97706" stroke-width="2" data-tip="单色光源。"/>`;
 for(const off of [-54,0,54])g+=`<line x1="118" y1="${260+off}" x2="252" y2="${260+off}" stroke="${LDRED}" stroke-width="3" opacity=".34" data-tip="入射平行光。"/>`;
 g+=`<circle cx="267" cy="260" r="54" fill="#64748b" data-tip="小圆盘障碍物，尺寸已夸大。"/>`;
 g+=T(267,334,'圆盘','ts');
 /* 绕边缘传播的波面 */
 for(let k=0;k<4;k++){
  const rr=28+k*20+18*Math.sin(phase*Math.PI*2+k);
  g+=`<path d="M267 206 a54 54 0 0 1 0 108" fill="none" stroke="${LDPURPLE}" stroke-width="2" opacity="${.5-k*.08}" data-tip="圆盘边缘各点可看成子波源；子波绕入几何阴影区。" transform="translate(${rr*.15},0)"/>`;
 }
 g+=`<path d="M272 216 C350 190 407 218 458 252" fill="none" stroke="${LDPURPLE}" stroke-width="2.5" data-tip="绕过上边缘到达影中心的子波路线示意。"/>`;
 g+=`<path d="M272 304 C350 330 407 302 458 268" fill="none" stroke="${LDPURPLE}" stroke-width="2.5" data-tip="绕过下边缘到达影中心的子波路线示意。"/>`;
 g+=`<rect x="470" y="116" width="94" height="288" rx="6" fill="#020617" stroke="var(--border-strong)" data-tip="屏。圆盘阴影中心亮点为简化照片式示意。"/>`;
 g+=`<circle cx="517" cy="260" r="30" fill="#020617" opacity=".88" stroke="#64748b" stroke-width="1.8" data-tip="几何阴影区域。正视屏时为圆形，图中只作定性示意。"/>`;
 for(let k=0;k<6;k++){
  const rr=7+k*6;
  g+=`<circle cx="517" cy="260" r="${rr}" fill="none" stroke="${LDRED}" stroke-width="2.2" opacity="${.34-k*.04}" data-tip="泊松亮斑周围的同心环纹示意。"/>`;
 }
 g+=`<circle cx="517" cy="260" r="${5+1.2*Math.sin(phase*Math.PI*2)}" fill="#fecaca" stroke="${LDRED}" stroke-width="2" data-tip="泊松亮斑（阿拉果亮斑）。它来自绕圆盘边缘传播的子波在轴线上同相叠加。"/>`;
 g+=T(517,431,'影中心亮斑','tm');
 g+='</g>';return g;
});
registerType('ldGratingCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="56" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,82,'增加狭缝个数：亮纹变窄、亮度增加','th');
 const rows=[[1,'单缝'],[4,'4 条缝'],[12,'许多缝：接近光栅']];
 rows.forEach((r,k)=>{
  const yy=112+k*91;
  g+=T(70,yy+34,r[1],'tm','start');
  g+=ldGratingStripSvg({x:180,y:yy,w:420,h:68,n:r[0],color:LDRED,clip:'ldgr'+k});
  g+=`<rect x="180" y="${yy}" width="420" height="68" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 });
 /* 透射光栅结构 */
 g+=`<rect x="115" y="383" width="450" height="44" rx="8" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 for(let k=0;k<19;k++){
  const xx=136+k*22;
  if(k%2===0)g+=`<rect x="${xx}" y="390" width="7" height="28" fill="var(--border-emph)" data-tip="刻痕产生漫反射而不太透光；未刻部分相当于透光狭缝。"/>`;
 }
 g+=T(340,440,'灰色为刻痕，间隔处透光','tiny');
 g+=T(340,464,'透射光栅：许多等宽狭缝等距离排列；亮度增长已压缩显示','tm');
 g+='</g>';return g;
});
registerType('ldXrayDiffraction',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="56" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,82,'X 射线衍射：原子间距与波长接近，所以图样含有结构信息','th');
 g+=`<circle cx="92" cy="260" r="17" fill="#f59e0b44" stroke="#d97706" stroke-width="1.8" data-tip="X 射线源，图中用普通光源符号简化表示。"/>`;
 g+=T(92,302,'X 射线源','ts');
 for(const off of [-13,0,13])g+=`<line x1="116" y1="${260+off}" x2="220" y2="${260+off}" stroke="${LDPURPLE}" stroke-width="2.4" opacity="${off? .32:.58}" data-tip="入射 X 射线。波长与晶体中原子间距接近。"/>`;
 g+=`<rect x="225" y="166" width="116" height="188" rx="10" fill="var(--surface)" stroke="var(--border-strong)" data-tip="晶体简化模型。点阵代表周期性排列的原子位置，不是按真实比例绘制。"/>`;
 for(let row=0;row<7;row++)for(let col=0;col<5;col++){
  const xx=246+col*19+(row%2)*7,yy=187+row*24;
  g+=`<circle cx="${xx}" cy="${yy}" r="3.6" fill="${LDBLUE}" opacity=".82" data-tip="原子位置的点阵示意。相邻原子间距与 X 射线波长接近。"/>`;
 }
 g+=T(283,382,'晶体点阵','ts');
 for(const yy of [190,225,260,295,330]){
  const op=yy===260?.72:.42;
  g+=`<line x1="341" y1="260" x2="500" y2="${yy}" stroke="${LDPURPLE}" stroke-width="2" opacity="${op}" data-tip="晶体使 X 射线在若干特定方向明显加强，形成衍射斑点。"/>`;
 }
 g+=`<rect x="500" y="116" width="72" height="288" rx="7" fill="#020617" stroke="var(--border-strong)" data-tip="探测器或照相底片。斑点位置和强弱包含晶体结构信息。"/>`;
 for(const [yy,rr,op] of [[260,8,.95],[225,5,.68],[295,5,.68],[190,4,.45],[330,4,.45]]){
  g+=`<circle cx="536" cy="${yy}" r="${rr}" fill="#ddd6fe" opacity="${op}" data-tip="衍射斑点示意。实际图样取决于三维晶体结构。"/>`;
 }
 g+=T(536,429,'衍射斑点','ts');
 g+=T(340,455,'原子间距 d 与 X 射线波长 λ 接近 → 衍射明显 → 斑点可反推结构','tm');
 g+='</g>';return g;
});
registerType('ldSummary',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="60" width="584" height="418" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,86,'本节主线：现象 → 条件 → 图样 → 应用','th');
 const rows=[
  ['现象','光绕过缝、孔或障碍物边缘，进入几何阴影区'],
  ['明显条件','障碍物或孔的尺寸比波长小，或相差不多'],
  ['单缝图样','中央亮纹最宽最亮；两侧明暗相间、迅速变暗'],
  ['定量抓手','第一暗纹 a sinθ=λ；小角度中央宽≈2Lλ/a'],
  ['物理意义','衍射是波特有的现象，说明光具有波动性'],
  ['应用延伸','光栅；X 射线波长接近原子间距，可探测晶体和 DNA 结构']
 ];
 rows.forEach((r,k)=>{
  const yy=119+k*48;
  g+=`<rect x="76" y="${yy-18}" width="96" height="34" rx="9" fill="${k%2?LDRED+'22':LDBLUE+'22'}" stroke="var(--border-strong)"/>`;
  g+=T(124,yy,r[0],'tm');
  g+=T(190,yy,r[1],'ts','start');
 });
 g+=ldDiffractionPatternSvg({x:177,y:414,w:326,h:38,scale:55,color:LDRED,mode:'mono',strips:70,clip:'ldsummary',floor:.02});
 g+=T(340,530,'到实验台调 a、λ、L，核对中央亮纹宽度约 2Lλ/a','tm');
 g+='</g>';return g;
});

const LDBLUE='#0284c7',LDPURPLE='#7c3aed',LDGREEN='#059669',LDRED='#dc2626',LDORANGE='#ea580c',LDGRAY='#64748b';
function ldText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function ldRowsCard(x,y,w,rows,tip){return{type:'ldCard',x,y,w,rows,tip}}
function ldArr(x1,y1,x2,y2,color,label,tip,lx,ly){return{type:'ldArrow',x1,y1,x2,y2,color,label,tip,lx,ly}}
function ldWipe(S,u,a=0,b=.2){Object.keys(S).forEach(id=>del(S,seg(u,a,b),id))}
function ldSinc2(x){return Math.abs(x)<1e-9?1:Math.pow(Math.sin(x)/x,2)}
function ldDiffractionPatternSvg(it){
 const x=it.x,y=it.y,w=it.w,h=it.h,scale=Math.max(1e-6,it.scale||50),cx=x+w/2,cy=y+h/2,strips=it.strips||140,clip=it.clip||('ldpat'+Math.random().toString(36).slice(2));
 let g=`<defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath></defs><g clip-path="url(#${clip})">`;
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#020617" opacity=".94"/>`;
 const horizontal=(it.orient||'horizontal')==='horizontal';
 for(let k=0;k<strips;k++){
  let coord,ww,hh,xx,yy;
  if(horizontal){
   xx=x+w*k/strips;ww=w/strips+.25;yy=y;hh=h;coord=xx+ww/2;
  }else{
   yy=y+h*k/strips;hh=h/strips+.25;xx=x;ww=w;coord=yy+hh/2;
  }
  const center=horizontal?cx:cy,u=(coord-center)/scale,inten=ldSinc2(Math.PI*u)*(it.overall??1);
  if(it.mode==='white'){
   /* 以绿光尺度为基准，红、蓝第一暗纹位置按波长比例错开。 */
   const ir=ldSinc2(Math.PI*u*530/650),ig=ldSinc2(Math.PI*u),ib=ldSinc2(Math.PI*u*530/470);
   const rr=Math.round(24+225*ir),gg=Math.round(24+215*ig),bb=Math.round(30+220*ib);
   g+=`<rect x="${xx.toFixed(2)}" y="${yy.toFixed(2)}" width="${ww.toFixed(2)}" height="${hh.toFixed(2)}" fill="rgb(${rr},${gg},${bb})" opacity=".92"/>`;
  }else{
   const floor=it.floor??.018;
   g+=`<rect x="${xx.toFixed(2)}" y="${yy.toFixed(2)}" width="${ww.toFixed(2)}" height="${hh.toFixed(2)}" fill="${it.color||LDRED}" opacity="${Math.min(1,floor+.96*inten).toFixed(3)}"/>`;
  }
 }
 g+='</g>';
 return g;
}
function ldInterferenceStripSvg(it){
 const x=it.x,y=it.y,w=it.w,h=it.h,spacing=it.spacing||55,cx=x+w/2,clip=it.clip||'ldint';
 let g=`<defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath></defs><g clip-path="url(#${clip})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#020617"/>`;
 for(let k=0;k<150;k++){
  const xx=x+w*k/150,ww=w/150+.25,dx=xx+ww/2-cx,inten=Math.pow(Math.cos(Math.PI*dx/spacing),2);
  g+=`<rect x="${xx.toFixed(2)}" y="${y}" width="${ww.toFixed(2)}" height="${h}" fill="${it.color||LDBLUE}" opacity="${(.035+.9*inten).toFixed(3)}"/>`;
 }
 return g+'</g>';
}
function ldGratingStripSvg(it){
 /* 定性但守恒地采用多缝干涉因子：主极大位置不变，N 越大主峰越窄；再乘单缝包络。 */
 const x=it.x,y=it.y,w=it.w,h=it.h,n=it.n||1,cx=x+w/2,clip=it.clip||'ldg';
 let g=`<defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath></defs><g clip-path="url(#${clip})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#020617"/>`;
 for(let k=0;k<420;k++){
  const xx=x+w*k/420,ww=w/420+.25,z=(xx+ww/2-cx)/31;
  const den=Math.sin(Math.PI*z),interf=n===1?1:(Math.abs(den)<1e-7?1:Math.pow(Math.sin(n*Math.PI*z)/(n*den),2));
  /* 主峰实际可强很多；为能在同一屏比较，用立方根把亮度增长压缩成可辨认层次。 */
  const gain=Math.cbrt(Math.max(1,n)/12),env=ldSinc2(Math.PI*z/4.8),inten=interf*env*gain;
  g+=`<rect x="${xx.toFixed(2)}" y="${y}" width="${ww.toFixed(2)}" height="${h}" fill="${it.color||LDRED}" opacity="${(.018+.96*inten).toFixed(3)}"/>`;
 }
 return g+'</g>';
}

chapter('1 · 宽缝直线传播，窄缝出现衍射');
step(13,'先用宽缝观察：单色平行光通过较宽的狭缝时，绝大部分光近似沿直线前进，屏上出现一条与缝宽相当的亮带。这就是我们熟悉的“光沿直线传播”图像，但它其实是有条件的近似。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'wide1',{type:'ldSlitScene',pattern:'geometric',slitPx:118,spread:false,wavefronts:true,title:'宽缝：近似直线传播',note:'亮带宽度与缝宽相当；缝宽和光路都被夸大',tip:'宽缝的几何光学近似。'});
 add(S,seg(u,.25,.48),'beam1',ldArr(120,270,214,270,LDRED,'直线前进','入射平行光近似保持原方向。',10,-12));
 add(S,seg(u,.55,.82),'condition1',ldRowsCard(340,512,590,['此时“光沿直线传播”足够好用','但这是孔径远大于波长时的近似，不是绝对规律'],'本节核心前提。'))});
step(13,'把缝调窄，现象发生反转：亮条纹的亮度降低，宽度却反而增大，而且两侧出现明暗相间的条纹。教材照片给出红光通过 0.8 mm 和 0.4 mm 单缝的结果——0.4 mm 的更窄缝产生更宽的中央亮条纹。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'narrow2',{type:'ldWidthCompare',tip:'两组条纹的中央宽度按缝宽反比绘制，亮度随透光总能量降低。'});
 add(S,seg(u,.62,.88),'reverse2',ldRowsCard(340,521,590,['缝调窄：亮纹变暗，但宽度反而增大','“变窄”与“变宽”看似矛盾，正是衍射的线索'],'教材图4.5-2 的现象。'))});
step(13,'这个现象说明光没有全部沿原来的直线方向传播：它绕过了缝的边缘，传播到几何阴影区。光在传播中遇到缝、孔或障碍物时偏离直线传播的现象，叫做光的衍射。衍射不是光“撞碎”或“转弯躲开”，而是波动传播方式的自然结果。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'scene3',{type:'ldSlitScene',pattern:'compareGeoDiff',slitPx:54,scale:57,spreadPx:116,edgeRays:true,centerLine:true,firstMinima:true,title:'窄缝：光进入几何阴影区',note:'浅色范围是几何直线投影；衍射光明显越过它的边界',tip:'衍射图样与几何投影对照。'});
 add(S,seg(u,.2,.4),'geo3',ldText(340,112,'几何直线投影', 'tm','若不考虑衍射，光只应落在与缝宽相当的区域。'));
 add(S,seg(u,.42,.66),'def3',ldRowsCard(340,513,590,['光的衍射：遇到缝、孔或障碍物时偏离直线传播','能传播到几何阴影区，是波动性的表现'],'定义按教材表述改写。'));
 add(S,seg(u,.72,.94),'not3',ldText(340,38,'不是光线“绕路躲开”，而是波面在受限后重新展开','ts','下一步用子波图像理解。'))});

chapter('2 · 为什么平时看不到光的衍射');
step(13,'衍射明显不明显，关键是障碍物或孔的尺寸跟波长相比怎样。机械波也有同样规律：声波、水波的波长容易和门窗、缺口尺寸相差不多，所以常能明显绕过；可见光波长只有几百纳米，日常物体比它大太多，衍射通常不明显。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'scale4',{type:'ldScaleCompare',tip:'与第三章机械波衍射的明显条件相呼应。'});
 add(S,seg(u,.2,.42),'light4',ldRowsCard(340,513,590,['可见光 λ 约为几百纳米 = 10⁻⁷ m 量级','1 mm 约等于 1500 倍红光波长'],'因此画面无法按真实比例同时画出门、缝和光波长。'));
 add(S,seg(u,.62,.88),'cond4',ldText(340,38,'障碍物或孔的尺寸比波长小，或相差不多 → 衍射明显','th','与机械波衍射的条件相同。'))});
step(13,'怎样理解窄缝后的明暗条纹？把缝内的入射波面分成许多很小的部分，每一部分都可看成一个子波源。各个子波源发出的光在屏上同一点相遇，走的路程不同，相位不同，叠加后可能加强，也可能削弱。于是出现亮纹和暗纹。',(S,u)=>{
 ldWipe(S,u);
 const ph=seg(u,.2,.85);
 add(S,seg(u,.03,.14),'wave5',{type:'ldSlitScene',pattern:'diffraction',slitPx:70,scale:52,spreadPx:112,wavelets:true,rings:true,phase:ph,edgeRays:true,title:'缝内许多子波源在屏上叠加',note:'紫色圆点表示子波源；同心弧只表示子波传播，不是光子轨迹',tip:'惠更斯原理的定性图像。'});
 add(S,seg(u,.18,.34),'dot5',ldText(166,145,'圆点：子波源','tm','圆点含义第一次出现时说明：它们代表缝内波面的子波源，不是光子。'));
 add(S,seg(u,.38,.66),'super5',ldRowsCard(340,513,590,['同相到达 → 加强 → 亮纹','反相到达 → 削弱 → 暗纹','这与机械波、双缝干涉的叠加判据一致'],'明暗来自叠加，不是光在屏上排队。'));
 add(S,seg(u,.74,.95),'oneSlit5',ldText(340,38,'注意：这是同一条单缝内部不同位置的光在叠加','th','不需要第二条缝，也会形成明暗条纹。'))});
step(13,'先看单缝图样和光强曲线的对应。中央 u=0 处所有子波近似同相，光强最大；在 u=±1、±2……的位置曲线降到 0，对应暗纹。u=−1 到 +1 之间是中央亮纹，宽度为 2 个单位；相邻暗纹之间只有 1 个单位，所以中央亮纹宽度约是两侧亮纹的两倍。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'corr6',{type:'ldIntensityCorrespondence',scale:86,tip:'这里的 u=a sinθ/λ。u=±1 就是第一暗纹。'});
 add(S,seg(u,.44,.66),'two6',ldRowsCard(340,520,590,['中央宽度 = 2y₁；侧纹宽度 = y₁','中央亮纹宽度约为两侧亮纹的 2 倍','同时中央最亮，两侧迅速变暗'],'本节底线图像，不能画成等宽等亮。'));
 add(S,seg(u,.74,.95),'udef6',ldText(340,38,'u=a sinθ/λ；第一暗纹 u=±1，即 a sinθ=λ','th','定量式用于把图样画准，推导超出教材本节要求。'))});

chapter('3 · 单缝衍射图样怎样随 a、λ 改变');
step(13,'把第一暗纹条件写成 a sinθ=λ。小角度下 sinθ≈tanθ，屏上第一暗纹到中心的距离近似为 y₁≈Lλ/a，所以中央亮纹宽度约为 2Lλ/a。缝宽 a 越小、波长 λ 越长、缝屏距离 L 越大，中央亮纹越宽。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'scene7',{type:'ldSlitScene',pattern:'diffraction',slitPx:58,scale:55,spreadPx:110,edgeRays:true,centerLine:true,firstMinima:true,title:'第一暗纹：a sinθ = λ',note:'小角度时 y₁≈Lλ/a；图中张角夸大，屏上宽度按比例关系绘制',tip:'定量关系示意图。'});
 add(S,seg(u,.38,.58),'formula7',ldRowsCard(340,513,590,['第一暗纹：a sinθ = λ','小角度：y₁≈Lλ/a，中央宽≈2Lλ/a','a、λ、L 必须用统一长度单位'],'本页的核心定量抓手。'));
 add(S,seg(u,.68,.9),'trend7',ldText(340,38,'a 变小、λ 变大、L 变大 → 衍射图样变宽','th','比例方向要与公式一致。'))});
step(13,'回到教材照片：红光不变、屏距相同时，单缝从 0.8 mm 调成 0.4 mm，a 减半，第一暗纹距离约加倍，中央亮纹宽度也约加倍。与此同时，透过窄缝的总光能减少，图样整体变暗。练习中“进一步调小缝宽”应判断为条纹变宽、变暗，衍射更明显。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'cmp8',{type:'ldWidthCompare',tip:'教材书页104图4.5-2 的红光 0.4 mm、0.8 mm 参数。'});
 add(S,seg(u,.3,.52),'half8',ldRowsCard(340,520,590,['0.8 mm → 0.4 mm：a 减半','中央宽度约加倍，亮度降低','这是教材练习第2题的判断'],'数值与教材照片一致。'));
 add(S,seg(u,.68,.9),'dim8',ldText(340,38,'“更明显”不等于“更亮”：窄缝图样更宽，但透过总光能更少','th','亮度和宽度要分开判断。'))});
step(13,'同一单缝中，波长越长，第一暗纹角越大，图样越宽。用白光做单缝衍射实验时，不同色光的亮纹位置不同，于是各种色光区分开，条纹呈彩色；中央附近各色光都较强，所以接近白色。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'color9',{type:'ldColorCompare',tip:'上方单色条纹尺度按波长比例绘制，下方白光为各色光叠加的简化图。'});
 add(S,seg(u,.62,.9),'white9',ldRowsCard(340,531,590,['白光单缝衍射条纹是彩色的','因为不同色光的亮条纹位置不同'],'教材书页105图4.5-3 的解释。'))});
step(13,'现在做最关键的对比。理想双缝干涉条纹的亮纹中心近似等间距，在忽略单缝宽度影响的理想模型中，各亮纹宽度和亮度相同；单缝衍射则是中央亮纹最宽最亮，两侧亮纹宽度约为中央的一半且迅速变暗。实际双缝实验还会受单缝衍射调制，但高考判断图样时首先要抓住这个形状差异。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'cmp10',{type:'ldInterferenceCompare',tip:'上方为理想双缝干涉；下方为单缝衍射。实际双缝图样可被单缝衍射包络调制。'});
 add(S,seg(u,.22,.45),'int10',ldRowsCard(340,514,590,['干涉：等间距、等宽、等亮（理想模型）','衍射：中央宽亮，两侧窄暗','形状差异是本节高频考点'],'不要把两种图样混为一谈。'));
 add(S,seg(u,.66,.92),'caution10',ldText(340,38,'实际双缝也会受每条缝的衍射影响；这里比较的是教材理想模型','ts','避免把后续更完整模型与高中判断题混淆。'))});

chapter('4 · 圆孔、障碍物、泊松亮斑与光栅');
step(13,'不只直边单缝，圆孔和各种形状的障碍物也会使光衍射。圆孔后面会出现中央亮斑和明暗相间的环纹；大头针尖等障碍物附近，影的轮廓会变得模糊并出现条纹。它们共同说明：只要波面被孔或障碍物限制，后续传播就不再是简单的直线投影。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'round11',{type:'ldCircularObstacle',tip:'圆孔衍射图样为定性示意。'});
 add(S,seg(u,.18,.36),'ring11',ldText(340,38,'圆孔：中央亮斑 + 同心明暗环','th','教材只要求识别现象，不要求艾里斑定量公式。'));
 del(S,seg(u,.48,.6),'round11');del(S,seg(u,.48,.6),'ring11');
 add(S,seg(u,.52,.64),'pin11',{type:'ldCircularObstacle',kind:'pin',tip:'教材图4.5-4 大头针尖衍射照片的简化示意。'});
 add(S,seg(u,.7,.9),'shadow11',ldRowsCard(340,522,590,['障碍物边缘也会衍射：影的轮廓模糊，出现明暗相间条纹','“清晰影子”是衍射不明显时的近似'],'与单缝、圆孔共享同一物理机制。'))});
step(13,'泊松亮斑是波动光学史上的著名反证。泊松按菲涅耳波动理论计算发现，小圆盘阴影中心在适当条件下应出现亮斑，并认为这很荒谬；阿拉果却在实验中观察到了它。这个原本用来反驳波动说的推论，反而成为光具有波动性的有力证据。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'poisson12',{type:'ldPoisson',phase:seg(u,.2,.8),tip:'教材“科学漫步”内容，泊松亮斑也称阿拉果亮斑。'});
 add(S,seg(u,.2,.42),'story12',ldRowsCard(340,522,590,['泊松：预言影中心有亮斑，想反驳波动说','阿拉果：实验观察到亮斑，反而支持波动说'],'史实按教材科学漫步。'));
 add(S,seg(u,.62,.9),'why12',ldText(340,38,'轴线上来自圆盘边缘各处的子波路程相同，能同相加强','th','这是定性理解；页面不作定量推导。'))});
step(13,'单缝衍射的条纹较宽，远离中央后亮度很低，不利于精确测量。把许多等宽狭缝等距离排列，就制成衍射光栅：增加狭缝个数后，亮纹会变窄、亮度会增加，更适合光学仪器使用。本节最后记住：衍射和干涉一样是波特有的现象，光的衍射说明光具有波动性；X 射线衍射还成为探测晶体和 DNA 等结构的重要工具。',(S,u)=>{
 ldWipe(S,u);
 add(S,seg(u,.03,.14),'grating13',{type:'ldGratingCompare',tip:'光栅图样为同主极大位置下的多缝定性模型；重点是变窄变亮。'});
 add(S,seg(u,.18,.32),'gratingdef13',ldRowsCard(340,519,590,['衍射光栅：许多等宽狭缝等距离排列','增加狭缝数 → 条纹变窄、亮度增加；也可制成反射光栅'],'按教材范围定性掌握。'));
 del(S,seg(u,.32,.37),'gratingdef13');
 del(S,seg(u,.38,.48),'grating13');
 add(S,seg(u,.47,.64),'xrayfig13',{type:'ldXrayDiffraction',tip:'X 射线晶体衍射的结构尺度逻辑示意。'});
 add(S,seg(u,.47,.64),'xray13',ldRowsCard(340,519,590,['X 射线波长 ≈ 晶体原子间距 → 衍射明显','斑点含结构信息；富兰克林数据助沃森、克里克提出 DNA 双螺旋'],'补上教材科学漫步中与本节主线最相关的尺度逻辑。'));
 del(S,seg(u,.64,.7),'xray13');del(S,seg(u,.64,.7),'xrayfig13');
 add(S,seg(u,.7,.82),'sum13',{type:'ldSummary',tip:'本节总结。'});
 add(S,seg(u,.84,1),'end13',ldText(340,38,'衍射是波特有的现象；光能衍射，说明光具有波动性','th','到实验台亲手验证 a、λ、L 对中央亮纹宽度的影响。'))});

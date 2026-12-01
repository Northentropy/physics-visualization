/* 全反射 · 分步导览。
   角度统一从法线量起；主图下方为光密介质、上方为光疏介质。
   屏幕坐标 y 向下：入射方向为 (sin i,-cos i)，折射方向为 (sin r,-cos r)，反射方向为 (sin i,cos i)。 */
const TIR_ATC_TOL=.055;
registerType('tirLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.map(v=>+v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>`).join('')}</g>`);
registerType('tirArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3.2}" stroke-linecap="round" opacity=".78"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('tirCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('tirTable',(it,T,o,tp)=>{
 const x=it.x,y=it.y,widths=it.widths,rh=it.rh||28,rows=it.rows,heads=it.heads,total=widths.reduce((a,b)=>a+b,0);
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${total}" height="${rh*(rows.length+1)}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;for(let c=0;c<widths.length;c++){if(c)g+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+rh*(rows.length+1)}" stroke="var(--border-strong)"/>`;xx+=widths[c]}
 for(let r=0;r<=rows.length;r++)if(r)g+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+total}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 let x0=x;heads.forEach((h,c)=>{g+=T(x0+widths[c]/2,y+rh/2,h,'tm');x0+=widths[c]});
 rows.forEach((row,r)=>{let xx=x;row.forEach((cell,c)=>{g+=T(xx+widths[c]/2,y+(r+1.5)*rh,cell,'ts');xx+=widths[c]})});
 return g+'</g>';
});
registerType('tirInterface',(it,T,o,tp)=>{
 const x=it.x??45,y=it.y??55,w=it.w??590,h=it.h??375,cx=it.cx??x+w/2,iy=it.iy??y+h*.49;
 const n1=it.n1??1.33,n2=it.n2??1,i=it.i??35,rad=Math.PI/180,si=Math.sin(i*rad),ci=Math.cos(i*rad);
 const dense=n1>n2+1e-12,C=dense?Math.asin(tirC(n2/n1,0,1))/rad:NaN,sinr=n1*si/n2,can=sinr<=1+1e-9,r=can?Math.asin(tirC(sinr,0,1))/rad:NaN,cr=can?Math.cos(r*rad):0;
 const L=it.len??Math.min(w,h)*.39,S=[cx-L*si,iy+L*ci],Re=[cx+L*(can?Math.sin(r*rad):1),iy-L*(can?cr:0)],Fe=[cx+L*si,iy+L*ci];
 const R=tirFresnelR(n1,n2,i,can?r:NaN),same=Math.abs(n1-n2)<1e-9,rootR=Math.sqrt(R),refrOp=can?(.92*Math.pow(Math.max(0,1-R),.38)):0,reflOp=same?0:.22+.78*rootR;
 const atC=dense&&Math.abs(i-C)<TIR_ATC_TOL,gone=dense&&i>=C;
 let g=`<g${o}${tp}>`;
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="${x+7}" y="${y+7}" width="${w-14}" height="${Math.max(0,iy-y-7)}" fill="#0284c718" data-tip="${esc(it.topTip||'上方是光疏介质。')}"/>`;
 g+=`<rect x="${x+7}" y="${iy}" width="${w-14}" height="${Math.max(0,y+h-iy-7)}" fill="#d9770622" data-tip="${esc(it.bottomTip||'下方是光密介质，入射光从这里射向界面。')}"/>`;
 g+=`<line x1="${x+10}" y1="${iy}" x2="${x+w-10}" y2="${iy}" stroke="#64748b" stroke-width="3" data-tip="两种介质的分界面。"/>`;
 g+=`<line x1="${cx}" y1="${iy-Math.min(150,h*.4)}" x2="${cx}" y2="${iy+Math.min(150,h*.4)}" stroke="#64748b" stroke-width="2" stroke-dasharray="7 6" data-tip="过入射点作法线；所有角都从法线量起。"/>`;
 if(it.protractor){
  for(let k=0;k<=36;k++){
   const aa=(-180+k*10)*rad,r1=72,r2=k%3?76:82,x1=cx+r1*Math.cos(aa),y1=iy+r1*Math.sin(aa),x2=cx+r2*Math.cos(aa),y2=iy+r2*Math.sin(aa);
   g+=`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#94a3b8" stroke-width="1" opacity=".68" data-tip="量角刻度只用于核对；角度仍从法线起算。"/>`;
  }
  g+=`<circle cx="${cx}" cy="${iy}" r="76" fill="none" stroke="#94a3b8" stroke-width="1" opacity=".5"/>`;
 }
 const TH=(x,y,s,c,a='middle')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central" style="paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round">${esc(s)}</text>`;
 const arrowPart=(x1,y1,x2,y2,color,width,tip,op=1,dash=false)=>{
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-11*ux,by=y2-11*uy;
  return `<g data-tip="${esc(tip)}"${op<1?` opacity="${op}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${width+3.1}" stroke-linecap="round" opacity=".72"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="8 7"':''}/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
 };
 g+=arrowPart(S[0],S[1],cx,iy,'#f59e0b',4.1,'入射光线：在光密介质中射向界面。');
 if(can&&refrOp>.035&&!gone)g+=arrowPart(cx,iy,Re[0],Re[1],'#059669',2.1+2.2*Math.pow(Math.max(0,1-R),.25),'折射光线。亮暗只表示随入射角增大而减弱的趋势，具体光强还与偏振有关。',refrOp);
 if(can&&(atC||it.showGrazing))g+=`<line x1="${cx+7}" y1="${iy-2}" x2="${Math.min(x+w-16,cx+L+22)}" y2="${iy-2}" stroke="#059669" stroke-width="3" stroke-dasharray="9 7" opacity=".75" data-tip="临界状态时折射方向贴着界面，折射角为 90°；教材把此时描述为折射光完全消失。"/>`;
 if(reflOp>.02)g+=arrowPart(cx,iy,Fe[0],Fe[1],'#0284c7',1.7+2.5*rootR,'反射光线。随入射角接近临界角而增强；全反射时只剩反射光。',reflOp);
 if(gone&&!atC){
  g+=`<g data-tip="超过临界角后没有折射光，不能继续在空气中画出折射线。"><line x1="${cx+34}" y1="${iy-35}" x2="${cx+76}" y2="${iy-8}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><line x1="${cx+76}" y1="${iy-35}" x2="${cx+34}" y2="${iy-8}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/></g>`;
 }
 if(it.pulse){
  g+=`<circle r="5" fill="#f59e0b" data-tip="亮点表示光传播方向，不表示光子大小。"><animateMotion dur="1.55s" repeatCount="indefinite" path="M${S[0]} ${S[1]} L${cx} ${iy}"/></circle>`;
  if(can&&refrOp>.08&&!gone)g+=`<circle r="5" fill="#059669" opacity="${refrOp}" data-tip="折射光传播方向。"><animateMotion dur="1.55s" begin="-.76s" repeatCount="indefinite" path="M${cx} ${iy} L${Re[0]} ${Re[1]}"/></circle>`;
  g+=`<circle r="4.6" fill="#0284c7" opacity="${reflOp}" data-tip="反射光传播方向。"><animateMotion dur="1.55s" begin="-.38s" repeatCount="indefinite" path="M${cx} ${iy} L${Fe[0]} ${Fe[1]}"/></circle>`;
 }
 if(it.angleLabels!==false){
  const arcI=tirArcPts(cx,iy,42,90,90+i),arcRfl=tirArcPts(cx,iy,54,90-i,90);
  g+=`<polyline points="${arcI.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.5" data-tip="入射角 i：入射光线与法线的夹角。"/><polyline points="${arcRfl.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.3" data-tip="反射角等于入射角；这是对法线量出的角。"/>`;
  const pi=tirP(cx,iy,61,90+i/2),pf=tirP(cx,iy,105,90-i/2);
  g+=TH(pi[0],pi[1],`i=${tirFmt(i)}°`,'tm','end');
  if(!it.compact)g+=TH(pf[0],pf[1],`i反=${tirFmt(i)}°`,'tiny','start');
  if(can){
   const arcR=tirArcPts(cx,iy,42,-90,-90+r),pr=tirP(cx,iy,61,-90+r/2);
   g+=`<polyline points="${arcR.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#059669" stroke-width="2.5" data-tip="折射角 r：折射光线与法线的夹角，严格由折射定律计算。"/>`;
   g+=TH(pr[0],pr[1],`r=${tirFmt(r)}°`,'tm','start');
  }
 }
 if(dense&&it.showC){
  const ac=tirArcPts(cx,iy,92,90,90+C);
  g+=`<polyline points="${ac.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#7c3aed" stroke-width="3" data-tip="紫色弧线标出临界角 C，而不是当前入射角。"/>`;
 }
 g+=T(x+18,y+24,it.topLabel||`光疏介质：n₂=${tirFmt(n2)}`,'tm','start')+T(x+18,y+h-18,it.bottomLabel||`光密介质：n₁=${tirFmt(n1)}`,'tm','start');
 if(it.note)g+=T(cx,y+51,it.note,'th');
 if(it.values){
  const sinTxt=Math.abs(n2-1)<.005?'sin C=1/n₁':'sin C=n₂/n₁',val=dense?(it.compact?`C=${tirFmt(C)}°`:`C=${tirFmt(C)}° · ${sinTxt}=${tirFmt(Math.sin(C*rad))}`):'n₁≤n₂：不存在全反射临界角';
  g+=T(cx,y+h-29,val,'th');
 }
 if(it.noteBottom)g+=T(cx,y+h-52,it.noteBottom,'ts');
 g+='</g>';return g;
});
registerType('tirMedia',(it,T,o,tp)=>{
 const rows=[['空气','1.00028','通常近似 1'],['水','1.33','对空气是光密'],['水晶','1.55','对水光密，对金刚石光疏'],['玻璃','1.5～1.8','成分不同，n 不同'],['金刚石','2.42','这几种中最大']];
 let g=`<g${o}${tp}><rect x="48" y="70" width="584" height="360" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((row,k)=>{
  const yy=122+k*59,ww=36+145*(parseFloat(row[1])||1.8)/2.42;
  g+=T(92,yy,row[0],'tm','start')+`<rect x="190" y="${yy-15}" width="${ww}" height="30" rx="8" fill="#0284c7" opacity="${.32+.09*k}" data-tip="条形长短只比较折射率大小，不按真实材料尺寸。"/>`+T(200+ww,yy,`n=${row[1]}`,'tm','start')+T(530,yy,row[2],'ts','start');
 });
 g+=T(340,84,'折射率越大，光在介质中传播越慢','th');
 g+=T(340,410,'“光密 / 光疏”永远是两种介质相比较的相对说法','tm');
 g+='</g>';return g;
});
registerType('tirCriticalBars',(it,T,o,tp)=>{
 const rows=it.rows||[['水',1.33,'48.8°','#0284c7'],['玻璃 n=1.80',1.8,'33.7°','#059669'],['玻璃 n=1.50',1.5,'41.8°','#10b981'],['金刚石',2.42,'24.4°','#7c3aed']];
 let g=`<g${o}${tp}><rect x="48" y="70" width="584" height="360" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((row,k)=>{
  const n=row[1],C=Math.asin(1/n)*180/Math.PI,yy=122+k*67,ww=330*C/50;
  g+=T(90,yy,row[0],'tm','start')+`<rect x="230" y="${yy-16}" width="${ww}" height="32" rx="8" fill="${row[3]}" opacity=".82" data-tip="按 sin C=1/n 从介质射入空气（真空）计算。"/>`+T(Math.min(287+ww,620),yy,`C=${row[2]}`,'tm','end');
  g+=T(230,yy+28,`n=${tirFmt(n)}`,'ts','start');
 });
 g+=`<line x1="230" y1="100" x2="230" y2="382" stroke="#64748b" stroke-width="1.5" opacity=".5"/>`;
 g+=T(340,91,'介质射入空气：n 越大，临界角越小','th');
 g+=T(340,410,'教材给出的各种玻璃临界角为 32°～42°，源于玻璃折射率不同','ts');
 g+='</g>';return g;
});
registerType('tirDiver',(it,T,o,tp)=>{
 const cx=340,eye=[340,352],surface=170,C=Math.asin(1/1.33)*180/Math.PI,rad=Math.PI/180,dy=eye[1]-surface,dx=dy*Math.tan(C*rad);
 const Lft=[eye[0]-dx,surface],Rgt=[eye[0]+dx,surface];
 let g=`<g${o}${tp}><rect x="48" y="66" width="584" height="382" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="62" y="${surface}" width="556" height="250" fill="#0284c722" data-tip="水面以下。潜水员在水中向上看。"/><line x1="65" y1="${surface}" x2="615" y2="${surface}" stroke="#64748b" stroke-width="3" data-tip="水面。"/>`;
 g+=`<path d="M${eye[0]} ${eye[1]} L${Lft[0]} ${Lft[1]} M${eye[0]} ${eye[1]} L${Rgt[0]} ${Rgt[1]}" stroke="#7c3aed" stroke-width="3" stroke-dasharray="8 6" data-tip="水中折射方向的极限边界：与竖直法线各成 C=48.8°。"/>`;
 g+=`<path d="M${eye[0]} ${eye[1]} L${Lft[0]} ${Lft[1]} L${Rgt[0]} ${Rgt[1]} Z" fill="#7c3aed12" data-tip="倒立圆锥在平面图中的截面。所有岸上景物看起来都落在这个圆锥内。"/>`;
 const arr=(x1,y1,x2,y2,col,tip)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${col}"/></g>`};
 g+=arr(72,154,Lft[0],Lft[1],'#f59e0b','几乎贴着水面来的左侧极限光线。');
 g+=arr(Lft[0],Lft[1],eye[0],eye[1],'#059669','折射后沿圆锥左边界到达眼睛；折射角等于临界角。');
 g+=arr(608,154,Rgt[0],Rgt[1],'#f59e0b','几乎贴着水面来的右侧极限光线。');
 g+=arr(Rgt[0],Rgt[1],eye[0],eye[1],'#059669','另一侧折射光也沿临界方向到达眼睛。');
 g+=arr(340,105,340,330,'#059669','竖直向下进入水中的光方向不变；它对应圆锥的中心方向。');
 g+=`<line x1="${eye[0]}" y1="${eye[1]-120}" x2="${eye[0]}" y2="${eye[1]+36}" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 5" data-tip="竖直法线方向。"/>`;
 const a1=tirArcPts(eye[0],eye[1],68,-90-C,-90),a2=tirArcPts(eye[0],eye[1],68,-90,-90+C);
 g+=`<polyline points="${a1.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#7c3aed" stroke-width="2.5"/><polyline points="${a2.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#7c3aed" stroke-width="2.5" data-tip="两侧半角都是 C，所以圆锥顶角 α=2C。"/>`;
 g+=`<circle cx="${eye[0]}" cy="${eye[1]}" r="8" fill="#0f766e" data-tip="潜水员眼睛的位置。"/><path d="M310 385 q30 -24 60 0 q-30 18 -60 0" fill="#0f766e33" stroke="#0f766e" data-tip="简化的人形/潜水员示意。"/>`;
 g+=T(92,94,'岸上景物','tm','start')+T(92,143,'空气 n≈1','ts','start')+T(92,214,'水 n=1.33','tm','start');
 g+=T(340,432,'C=48.8°，圆锥顶角 α=2C=97.6°','th');
 g+='</g>';return g;
});
registerType('tirBubble',(it,T,o,tp)=>{
 const cx=340,cy=245,R=78;
 let g=`<g${o}${tp}><rect x="48" y="66" width="584" height="382" rx="14" fill="#0284c71d" stroke="var(--border-strong)" data-tip="蓝色区域表示水。"/>`;
 for(let k=0;k<9;k++)g+=`<circle cx="${95+k*59}" cy="${102+(k%3)*84}" r="2.2" fill="#0284c7" opacity=".25"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--surface)" stroke="#7dd3fc" stroke-width="4" data-tip="水中的空气泡。对周围的水来说，气泡内是光疏介质。"/><circle cx="${cx-24}" cy="${cy-28}" r="16" fill="#ffffff" opacity=".55" data-tip="亮斑只是“看起来特别明亮”的视觉效果示意。"/>`;
 const P=[cx-45,cy+64],Q=[cx-155.4,cy+17.6],R1=[cx+31,cy+147];
 /* P 处外法线约为 (-45,64)。Q→P 方向取 (69,29)，入射角约 77.7°；反射方向按反射定律为 (50.6,55.1)。 */
 const arr=(x1,y1,x2,y2,col,tip,op=1)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;return `<g data-tip="${esc(tip)}" opacity="${op}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${col}"/></g>`};
 g+=arr(Q[0],Q[1],P[0],P[1],'#f59e0b','一束光从水射向气泡表面。水相对气泡内的空气是光密介质。');
 g+=arr(P[0],P[1],R1[0],R1[1],'#0284c7','一部分光在弯曲水—空气界面上满足条件时发生全反射，返回水中。');
 g+=`<line x1="${P[0]+26}" y1="${P[1]-37}" x2="${P[0]-26}" y2="${P[1]+37}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6 5" data-tip="弯曲界面的局部法线沿半径方向。入射角仍对这条法线量；本例约 77.7°，大于水—空气临界角。"/>`;
 g+=`<circle cx="${P[0]}" cy="${P[1]}" r="4.5" fill="#dc2626"/>`;
 g+=T(100,105,'水 n=1.33','tm','start')+T(cx,cy,'空气泡','th')+T(340,417,'部分入射方向满足 i≥C，于是返回水中的反射光显得格外亮','tm');
 g+='</g>';return g;
});
registerType('tirPrism',(it,T,o,tp)=>{
 const A=[340,350],B=[150,350],C=[340,160],P1=[270,350],P2=[270,230],P3=[340,230];
 const arr=(x1,y1,x2,y2,col,tip)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,bx=x2-11*ux,by=y2-11*uy;return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="6.4" stroke-linecap="round" opacity=".76"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="3.7" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${col}"/></g>`};
 let g=`<g${o}${tp}><rect x="48" y="66" width="584" height="382" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<path d="M${A[0]} ${A[1]} L${B[0]} ${B[1]} L${C[0]} ${C[1]} Z" fill="#60a5fa20" stroke="#64748b" stroke-width="2.5" data-tip="截面为等腰直角三角形的玻璃棱镜。"/>`;
 g+=arr(270,430,P1[0],P1[1]+2,'#f59e0b','光线垂直射入直角边，方向不偏折。');
 g+=arr(P1[0],P1[1],P2[0],P2[1],'#f59e0b','棱镜内部的入射光。');
 g+=arr(P2[0],P2[1],P3[0],P3[1],'#0284c7','在玻璃—空气界面发生全反射，方向转过 90°。');
 g+=arr(P3[0],P3[1],540,230,'#0284c7','垂直射出另一直角边，方向不再偏折。');
 g+=`<line x1="${P2[0]-48}" y1="${P2[1]-48}" x2="${P2[0]+48}" y2="${P2[1]+48}" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 5" data-tip="斜边处的法线。等腰直角三角形使入射角正好为 45°。"/>`;
 const aa=tirArcPts(P2[0],P2[1],34,45,90),bb=tirArcPts(P2[0],P2[1],48,0,45);
 g+=`<polyline points="${aa.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.4" data-tip="入射角 45°：入射光线与斜边法线的夹角。"/><polyline points="${bb.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.4" data-tip="反射角也等于 45°。"/>`;
 const la=tirP(P2[0],P2[1],59,68),lb=tirP(P2[0],P2[1],70,21);
 g+=T(la[0],la[1],'i=45°','tiny','start')+T(lb[0],lb[1],'反射角=45°','tiny','start');
 g+=T(164,330,'45°','ts')+T(322,178,'45°','ts')+T(270,392,'垂直入射：不偏折','ts')+T(477,254,'垂直射出','ts');
 g+=T(340,94,'全反射棱镜：一次反射改变光路 90°','th');
 g+=T(340,424,'若玻璃 n=1.50，C=41.8°；这里 i=45°＞C，所以发生全反射','th');
 g+='</g>';return g;
});
registerType('tirFiber',(it,T,o,tp)=>{
 const x=it.x??60,y=it.y??115,w=it.w??560,coreH=it.coreH??78,clad=24,x0=x+28,x1=x+w-30,yc=y+clad+coreH/2,alpha=it.alpha??22,rad=Math.PI/180,m=Math.tan(alpha*rad),half=coreH/2;
 let px=x0,py=yc,sgn=-1,pts=[[px,py]],guard=0;
 while(px<x1-2&&guard++<20){
  const target=yc+sgn*half,dx=(target-py)/(sgn*m),rx=x1-px;
  if(dx>=rx-.01){py+=(sgn*m)*rx;px=x1;pts.push([px,py]);break}
  px+=dx;py=target;pts.push([px,py]);sgn*=-1;
 }
 if(pts[pts.length-1][0]<x1)pts.push([x1,py+sgn*m*(x1-px)]);
 const path='M'+pts.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join(' L');
 let g=`<g${o}${tp}><rect x="48" y="66" width="584" height="382" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${clad}" rx="10" fill="#64748b30" data-tip="外套（包层），折射率较小。"/><rect x="${x}" y="${y+clad+coreH}" width="${w}" height="${clad}" rx="10" fill="#64748b30" data-tip="外套（包层），折射率较小。"/>`;
 g+=`<rect x="${x}" y="${y+clad}" width="${w}" height="${coreH}" fill="#0284c71c" stroke="#0284c7" stroke-width="2" data-tip="内芯，折射率较大。实际光纤很细，这里是放大示意。"/>`;
 g+=`<path d="${path}" fill="none" stroke="var(--surface)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="${path}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" data-tip="光线在内芯中前进，每到内芯—外套界面都发生全反射。"/>`;
 pts.slice(1,-1).forEach((P,k)=>{
  const up=P[1]<yc;g+=`<line x1="${P[0]}" y1="${P[1]}" x2="${P[0]}" y2="${P[1]+(up?34:-34)}" stroke="#64748b" stroke-width="1.7" stroke-dasharray="5 5" data-tip="界面法线。每次入射角都相同，均为 68°。"/>`;
  if(k===0)g+=T(P[0]+42,P[1]+(up?26:-26),`i=${tirFmt(90-alpha)}°`,'tm','start');
 });
 g+=`<circle r="6" fill="#f59e0b" data-tip="亮点表示光沿光纤传播方向。"><animateMotion dur="4.8s" repeatCount="indefinite" path="${path}"/></circle>`;
 g+=`<circle r="4" fill="#f59e0b" opacity=".65"><animateMotion dur="4.8s" begin="-1.6s" repeatCount="indefinite" path="${path}"/></circle><circle r="4" fill="#f59e0b" opacity=".45"><animateMotion dur="4.8s" begin="-3.2s" repeatCount="indefinite" path="${path}"/></circle>`;
 g+=T(82,y+14,'外套 n₂=1.35','ts','start')+T(82,y+clad+coreH/2,'内芯 n₁=1.50','tm','start')+T(82,y+clad*2+coreH+14,'外套 n₂=1.35','ts','start');
 const C=Math.asin(1.35/1.5)*180/Math.PI;
 g+=T(340,93,'光导纤维导光：在每个界面上都要满足 i≥C','th');
 g+=T(340,425,`示意取值：sinC=n₂/n₁=1.35/1.50，C=${tirFmt(C)}°；光线与界面法线成 68°＞C`,'th');
 g+='</g>';return g;
});
registerType('tirFiberUses',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="66" width="584" height="382" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const card=(x,y,w,h,title,lines,col)=>{
  g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--surface)" stroke="${col}" stroke-width="1.8" data-tip="${esc(title)}"/>${T(x+w/2,y+27,title,'th')}`;
  lines.forEach((s,k)=>g+=T(x+w/2,y+58+k*27,s,'ts'));
 };
 card(75,112,165,142,'传像束',['两端排列相同','图像一端进','另一端出'],'#0284c7');
 card(258,112,165,142,'内窥镜',['照明光纤送入光','传像光纤传出像','教材说明为纤维式'],'#059669');
 card(441,112,165,142,'光纤通信',['激光作载体','容量大、衰减小','抗干扰、保密性强'],'#7c3aed');
 for(let k=0;k<7;k++){
  const yy=286+k*12,amp=20+4*Math.sin(k);
  g+=`<path d="M95 ${yy} C220 ${yy-amp} 390 ${yy+amp} 585 ${yy-amp/2}" fill="none" stroke="${['#0284c7','#059669','#7c3aed','#f59e0b'][k%4]}" stroke-width="2.6" opacity=".72" data-tip="许多光纤聚集成束。示意线不代表真实电缆尺寸。"/>`;
 }
 g+=`<circle r="5" fill="#f59e0b"><animateMotion dur="2.7s" repeatCount="indefinite" path="M95 322 C220 296 390 348 585 312"/></circle>`;
 g+=T(340,91,'光导纤维已成现代通信网络的重要组成部分','th');
 g+=T(340,423,'教材说明：实际光纤由内芯和外套两层组成，光在界面上全反射','ts');
 g+='</g>';return g;
});

const TIRCW=Math.asin(1/1.33)*180/Math.PI;
const TIRBLUE='#0284c7',TIRGREEN='#059669',TIRORANGE='#f59e0b',TIRPURPLE='#7c3aed',TIRGRAY='#64748b';
const tirC=(v,a,b)=>Math.max(a,Math.min(b,v));
function tirFmt(v){if(!Number.isFinite(v))return'—';const a=Math.abs(v);let s=a>=10?v.toFixed(1):a>=1?v.toFixed(2):v.toPrecision(3);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
function tirP(x,y,r,deg){return[x+r*Math.cos(deg*Math.PI/180),y+r*Math.sin(deg*Math.PI/180)]}
function tirArcPts(x,y,r,a1,a2,n=18){const pts=[];for(let k=0;k<=n;k++){const a=a1+(a2-a1)*k/n;pts.push(tirP(x,y,r,a))}return pts}
function tirFresnelR(n1,n2,i,r){
 if(!Number.isFinite(r))return 1;
 const rad=Math.PI/180,ci=Math.cos(i*rad),ct=Math.cos(r*rad),d1=n1*ci+n2*ct,d2=n2*ci+n1*ct;
 if(!d1||!d2)return 1;
 const rs=Math.pow((n1*ci-n2*ct)/d1,2),rp=Math.pow((n2*ci-n1*ct)/d2,2);
 return tirC((rs+rp)/2,0,1);
}
function tirText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function tirLine(lines,color=TIRGRAY,width=2.4,tip='',dash=false){return{type:'tirLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash}}
function tirArr(x1,y1,x2,y2,color,label,tip,lx,ly,lc='tm'){return{type:'tirArrow',x1,y1,x2,y2,color,label,tip,lx,ly,lc}}
function tirCard(x,y,w,h,s,sub,tip){return{type:'tirCard',x,y,w,h,s,sub,tip}}
function tirWipe(S,u,a=0,b=.2){Object.keys(S).forEach(id=>del(S,seg(u,a,b),id))}

chapter('1 · 从折射到全反射');
step(13,'水中的气泡看上去特别明亮，这是本节的引入问题。答案不是气泡自己会发光，而是光从水射向气泡内的空气时，一部分光在界面上发生了全反射。先把“反射”二字背后需要的条件一点点拆开。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'bubble1',{type:'tirBubble',tip:'引入图：气泡亮是反射光增强的结果，不是光源。'});
 add(S,seg(u,.48,.72),'hook1',tirCard(340,493,590,62,'问题：光为什么会在界面处“全部回来”？','先不背结论，逐条找齐条件','教材本节问题情境。'));
 add(S,seg(u,.78,1),'note1',tirText(340,528,'亮斑是视觉效果示意；是否全反射要看射向界面的方向和两种介质的折射率','ts','防止把亮斑误当成气泡发光。'))});
step(13,'先分清光密介质和光疏介质。折射率较小的叫光疏介质，较大的叫光密介质；它们是相对概念。水晶对水来说是光密介质，对金刚石来说却是光疏介质。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'media2',{type:'tirMedia',tip:'折射率数值取自教材表中 λ=589.3 nm、20 ℃ 的数据。'});
 add(S,seg(u,.45,.68),'rel2',tirCard(340,492,590,66,'光疏 = n 较小 · 光密 = n 较大','没有绝对“光密物质”，必须说清相对哪种介质','教材定义，强调相对性。'));
 add(S,seg(u,.75,1),'note2',tirText(340,527,'空气折射率约为 1，高中计算常把它当真空处理','ts','教材常用近似。'))});
step(13,'接上节的折射定律。光由水射入空气，也就是由光密介质射入光疏介质时，折射角大于入射角，折射光远离法线；同时仍有较弱反射。现在固定入射角 30°，核对光路。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'scene3',{type:'tirInterface',i:30,n1:1.33,n2:1,pulse:true,protractor:true,showC:true,values:true,topLabel:'空气 n₂≈1',bottomLabel:'水 n₁=1.33',note:'光密 → 光疏：折射光远离法线',tip:'折射角严格满足 n₁sin i=n₂sin r。'});
 add(S,seg(u,.5,.74),'law3',tirCard(340,493,590,62,'n₁sin i = n₂sin r','这里 n₁>n₂，所以 sin r>sin i，r>i','折射定律的跨介质形式。'));
 add(S,seg(u,.8,1),'note3',tirText(340,528,'当前 i=30°＜C，仍有折射光；紫色弧线标的是临界角位置','ts','为下一步连续增大入射角作准备。'))});
step(13,'关键过程来了：让水中的入射角从 20° 连续增大。折射角不断增大并越来越贴近 90°；折射光越来越弱，反射光越来越强。超过约 48.8° 后，水面上再没有折射光，只剩反射光。',(S,u)=>{
 tirWipe(S,u);
 const q=seg(u,.04,.88),ii=20+32*q;
 add(S,seg(u,.02,.06),'scene4',{type:'tirInterface',i:ii,n1:1.33,n2:1,pulse:true,showC:true,values:true,topLabel:'空气 n₂≈1',bottomLabel:'水 n₁=1.33',note:ii<48.75?'增大入射角：折射光贴近界面并变弱':'已经超过临界角：折射光消失',tip:`当前入射角 ${tirFmt(ii)}°。折射角按折射定律实时计算。`});
 add(S,seg(u,.82,1),'note4',tirText(340,528,'光的强弱用亮暗和粗细表示趋势；精确光强还与偏振有关，本页不作定量计算','ts','强弱变化是教材描述的趋势。'))});
step(13,'当入射角增大到某一角度，使折射角达到 90° 时，折射光完全消失，只剩下反射光，这种现象叫全反射；这时的入射角叫临界角 C。注意“消失”指的是没有进入空气的折射光，并不是光能凭空消失。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'scene5',{type:'tirInterface',i:TIRCW,n1:1.33,n2:1,pulse:true,showC:true,showGrazing:true,values:true,topLabel:'空气 n₂≈1',bottomLabel:'水 n₁=1.33',note:'临界状态：折射方向达到 90°',tip:'水射入空气时，C≈48.8°。'});
 add(S,seg(u,.45,.7),'def5',tirCard(340,493,590,66,'折射光完全消失，只剩反射光 = 全反射','发生时的入射角叫临界角 C','教材定义。'));
 add(S,seg(u,.76,1),'note5',tirText(340,528,'能量没有消失：原来进入折射光的部分转而进入反射光','ts','全反射时反射光携带全部入射能量（忽略吸收）。'))});
step(13,'临界角怎样算？利用光路可逆：让光从空气几乎贴着界面射入折射率为 n 的介质，入射角接近 90°，这时的折射角就是介质射向空气时的临界角 C。于是 sin90°/sinC=n，整理得 sinC=1/n。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.16),'scene6',{type:'tirInterface',x:35,y:70,w:315,h:345,i:TIRCW,n1:1.33,n2:1,showC:true,showGrazing:true,values:false,compact:true,topLabel:'空气',bottomLabel:'介质 n',note:'介质 → 空气的临界方向',tip:'临界光路与反向折射光路同形。'});
 add(S,seg(u,.18,.34),'eq6a',tirText(470,125,'空气 → 介质','th','利用光路可逆推导。'));
 add(S,seg(u,.25,.43),'eq6b',tirText(470,168,'sin 90° / sin C = n','th','教材“思考与讨论”的关系。'));
 add(S,seg(u,.43,.61),'eq6c',tirText(470,218,'sin 90° = 1','tm','代入后整理。'));
 add(S,seg(u,.58,.82),'eq6d',tirText(470,275,'sin C = 1/n','th','只适用于介质射入空气（真空）的情形。'));
 add(S,seg(u,.72,.94),'card6',tirCard(340,493,590,64,'sin C = 1/n','n 是光密介质相对空气（真空）的折射率；n 越大，C 越小','教材公式。'));
 add(S,seg(u,.94,1),'note6',tirText(340,528,'若外侧不是空气，更一般地写成 sinC=n₂/n₁（要求 n₁>n₂）','ts','实验台可改变两侧折射率验证。'))});
step(13,'把数值算出来，并记牢判断链。水的临界角是 48.8°，各种玻璃约 32°～42°，金刚石是 24.4°；折射率越大，临界角越小。但全反射不是只看角度：必须先是从光密射向光疏，再满足入射角等于或大于临界角。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'bars7',{type:'tirCriticalBars',tip:'条形长度按临界角大小绘制。'});
 add(S,seg(u,.45,.67),'cond7',tirCard(340,493,590,66,'条件一：光密 → 光疏 · 条件二：i ≥ C','两条同时满足才会全反射，缺一条都不行','教材明确条件。'));
 add(S,seg(u,.76,1),'note7',tirText(340,528,'科研和技术中常反过来测临界角，用它测定材料折射率','ts','教材提到的实际用途。'))});

chapter('2 · 用临界角解释现象');
step(13,'教材例题：潜水员在水中看岸上景物。岸上所有方向来的光射入水中后，折射角都只能在 0° 到临界角 C 之间，所以潜水员觉得水面以上所有景物都出现在顶角为 2C 的倒立圆锥里。代入 n=1.33，C=48.8°，顶角 α=97.6°。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'diver8',{type:'tirDiver',tip:'光路方向和圆锥角按教材例题绘制。'});
 add(S,seg(u,.46,.7),'calc8',tirCard(340,493,590,64,'C=arcsin(1/1.33)=48.8° · α=2C=97.6°','数值与教材例题一致','“倒立圆锥”是水下观察到的视觉范围。'));
 add(S,seg(u,.78,1),'note8',tirText(340,528,'这不是水面下发生了全反射，而是空气→水的折射把外部方向压缩进 2C 范围内','ts','防止把例题误说成水下全反射。'))});
step(13,'现在能回答气泡为什么亮了。水相对气泡内的空气是光密介质；射向气泡表面的方向很多，其中一部分满足 i≥C，在弯曲界面上发生全反射返回水中。进入眼睛的反射光多了，气泡就显得特别明亮。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.15),'bubble9',{type:'tirBubble',tip:'弯曲界面处要沿当地半径作法线。'});
 add(S,seg(u,.46,.7),'why9',tirCard(340,493,590,64,'不是气泡发光，是反射光增强','水中或玻璃中的气泡特别明亮，都可用全反射解释','教材解释。'));
 add(S,seg(u,.76,1),'note9',tirText(340,528,'界面弯曲时法线沿半径方向；是否全反射仍逐点判断','ts','这是把平面界面规律用于曲面的关键。'))});

chapter('3 · 全反射的应用');
step(13,'全反射棱镜利用玻璃—空气界面的全反射改变光路。等腰直角棱镜中，光线垂直进入一个直角边不偏折，射到斜边时入射角为 45°；对 n=1.50 的玻璃，临界角约 41.8°，所以发生全反射，方向转过 90° 后垂直射出。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.16),'prism10',{type:'tirPrism',tip:'45° 入射角由等腰直角几何决定；反射角严格等于入射角。'});
 add(S,seg(u,.5,.74),'use10',tirCard(340,493,590,62,'全反射棱镜反射率高，几乎可达 100%','双筒望远镜等光学仪器常用它改变光的方向','教材应用。'));
 add(S,seg(u,.8,1),'note10',tirText(340,528,'入射和射出时都垂直于直角边，所以这两次穿过界面不偏折','ts','教材图 4.2-4 的关键几何。'))});
step(13,'光导纤维导光靠一连串全反射。示意取内芯 n₁=1.50、外套 n₂=1.35，则临界角 C=arcsin(n₂/n₁)=64.2°；图中光线每次射到界面时入射角都是 68°，大于临界角，所以不会穿出纤维壁。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.16),'fiber11',{type:'tirFiber',tip:'每次反射相对界面法线均为 68°；中心线严格不越过内芯边界。'});
 add(S,seg(u,.54,.78),'fibercond11',tirCard(340,493,590,62,'内芯折射率 > 外套折射率 · 每次 i>C','两个条件在整条锯齿形路径上反复成立','教材说明的实际光纤结构。'));
 add(S,seg(u,.84,1),'note11',tirText(340,528,'实际光纤直径只有几微米到一百微米；这里是放大的教学示意','ts','尺寸取自教材。'))});
step(13,'光纤做成束还能传图像：纤维在两端排列的相对位置一样，图像就能从一端传到另一端。医学上可用纤维式内窥镜观察体内；激光载有声音、图像和数字信号时，光纤通信能实现大容量、低损耗、抗干扰的信息传输。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.16),'uses12',{type:'tirFiberUses',tip:'三类用途均取自教材：传像束、内窥镜、光纤通信。'});
 add(S,seg(u,.47,.72),'cap12',tirCard(340,493,590,62,'光纤通信：容量大 · 衰减小 · 抗干扰 · 保密性强','教材举例：一路光纤理论传输能力可达二十亿路电话、一千万路电视','教材表述，强调“理论值”。'));
 add(S,seg(u,.78,1),'note12',tirText(340,528,'现代医院多用电子式内窥镜；教材同时提醒光纤导光原理图是粗浅说明','ts','避免把教学简化当成完整工程结构。'))});
step(13,'最后把整节压缩成一条判断链：先比较折射率，确认光从光密介质射向光疏介质；再求临界角，介质射入空气时 sinC=1/n；最后比较入射角，i≥C 就全反射。人教版这一节重点展开气泡、潜水员例题、全反射棱镜和光导纤维，没有把海市蜃楼列为本节应用。',(S,u)=>{
 tirWipe(S,u);
 add(S,seg(u,.03,.14),'finalscene13',{type:'tirInterface',x:35,y:70,w:300,h:345,i:55,n1:1.33,n2:1,pulse:true,showC:true,values:true,compact:true,topLabel:'空气',bottomLabel:'水',note:'i=55°＞C：全反射',tip:'超过临界角后只剩反射光。'});
 add(S,seg(u,.14,.28),'sum13a',tirCard(490,130,285,64,'① n₁>n₂ 吗？','必须是光密 → 光疏','方向条件。'));
 add(S,seg(u,.3,.44),'sum13b',tirCard(490,225,285,64,'② C 是多少？','射入空气：sinC=1/n','临界角计算。'));
 add(S,seg(u,.46,.6),'sum13c',tirCard(490,320,285,64,'③ i≥C 吗？','等于或大于临界角都会全反射','角度条件。'));
 add(S,seg(u,.64,.88),'sum13d',tirCard(340,493,590,64,'应用：明亮气泡 · 潜水员视场 · 全反射棱镜 · 光导纤维','判断时先方向、再临界角、最后比较入射角','本节回顾。'));
 add(S,seg(u,.88,1),'note13',tirText(340,528,'海市蜃楼涉及空气折射率连续变化，不是人教版本节展开的单一界面全反射例子','ts','按教材范围说明边界。'))});

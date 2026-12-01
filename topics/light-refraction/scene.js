/* 光的折射 · 分步导览。
   角度统一从法线量起；屏幕坐标 y 向下。空气/真空在上方、介质在下方时，
   入射方向单位矢量为 (sin i, cos i)，折射方向单位矢量为 (sin r, cos r)。 */
registerType('lrLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.map(v=>+v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>`).join('')}</g>`);
registerType('lrArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3.2}" stroke-linecap="round" opacity=".78"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('lrDouble',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+9*ux}" y1="${it.y1+9*uy}" x2="${it.x2-9*ux}" y2="${it.y2-9*uy}" stroke="${it.color}" stroke-width="2.2" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`;
});
registerType('lrRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??10}" fill="${it.fill||'var(--surface1)'}" stroke="${it.color||'var(--border-strong)'}" stroke-width="${it.width||1.2}"${it.rectOpacity?` opacity="${it.rectOpacity}"`:''}/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,it.lc||'tm'):''}</g>`);
registerType('lrCard',(it,T,o,tp)=>{
 const x=it.x,y=it.y,h=it.h;
 const inner=it.extra?T(x,y-h/2+17,it.s,'th')+(it.sub?T(x,y,it.sub,'ts'):'')+T(x,y+h/2-10,it.extra,'ts'):T(x,y-h/4+2,it.s,'th')+(it.sub?T(x,y+h/4-1,it.sub,'ts'):'');
 return `<g${o}${tp}><rect x="${x-it.w/2}" y="${y-h/2}" width="${it.w}" height="${h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${inner}</g>`;
});
registerType('lrTable',(it,T,o,tp)=>{
 const x=it.x,y=it.y,widths=it.widths,rh=it.rh||28,rows=it.rows,heads=it.heads,total=widths.reduce((a,b)=>a+b,0);
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${total}" height="${rh*(rows.length+1)}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;for(let c=0;c<widths.length;c++){if(c)g+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+rh*(rows.length+1)}" stroke="var(--border-strong)"/>`;xx+=widths[c]}
 for(let r=0;r<=rows.length;r++)if(r)g+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+total}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 let x0=x;heads.forEach((h,c)=>{g+=T(x0+widths[c]/2,y+rh/2,h,'tm');x0+=widths[c]});
 rows.forEach((row,r)=>{let xx=x;row.forEach((cell,c)=>{g+=T(xx+widths[c]/2,y+(r+1.5)*rh,cell,'ts');xx+=widths[c]})});
 return g+'</g>';
});
registerType('lrRayScene',(it,T,o,tp)=>{
 const x=it.x??45,y=it.y??55,w=it.w??590,h=it.h??400,cx=it.cx??x+w/2,iy=it.iy??y+h*.48;
 const n1=it.n1??1,n2=it.n2??1.33,i=it.i??35,rad=Math.PI/180,si=Math.sin(i*rad),sr=lrC(n1*si/n2,0,1),r=Math.asin(sr)/rad;
 const L=it.len??Math.min(w,h)*.38,S=[cx-L*si,iy-L*Math.cos(i*rad)],Rend=[cx+L*sr,iy+L*Math.cos(r*rad)],Fend=[cx+L*.72*si,iy-L*.72*Math.cos(i*rad)];
 let g=`<g${o}${tp}>`;
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="${x+7}" y="${y+7}" width="${w-14}" height="${Math.max(0,iy-y-7)}" fill="#0284c718" data-tip="${esc(it.topTip||'上方介质。')}"/>`;
 g+=`<rect x="${x+7}" y="${iy}" width="${w-14}" height="${Math.max(0,y+h-iy-7)}" fill="${it.bottomFill||'#d9770622'}" data-tip="${esc(it.bottomTip||'下方介质。')}"/>`;
 if(it.plane){
  g+=`<path d="M${cx-150} ${iy-118} L${cx+82} ${iy-145} L${cx+166} ${iy+116} L${cx-66} ${iy+143} Z" fill="#7c3aed14" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="8 6" data-tip="紫色半透明面表示由入射光线和法线确定的入射面。折射光线也在这个平面内。"/>`;
 }
 g+=`<line x1="${x+10}" y1="${iy}" x2="${x+w-10}" y2="${iy}" stroke="#64748b" stroke-width="3" data-tip="两种介质的分界面。"/>`;
 g+=`<line x1="${cx}" y1="${iy-Math.min(155,h*.42)}" x2="${cx}" y2="${iy+Math.min(155,h*.42)}" stroke="#64748b" stroke-width="2" stroke-dasharray="7 6" data-tip="过入射点作法线。入射角和折射角都对法线量。"/>`;
 if(it.protractor){
  for(let k=0;k<=36;k++){
   const a=(-180+k*10)*rad,r1=74,r2=k%3?78:84,cx1=cx+r1*Math.cos(a),cy1=iy+r1*Math.sin(a),cx2=cx+r2*Math.cos(a),cy2=iy+r2*Math.sin(a);
   g+=`<line x1="${cx1.toFixed(2)}" y1="${cy1.toFixed(2)}" x2="${cx2.toFixed(2)}" y2="${cy2.toFixed(2)}" stroke="#94a3b8" stroke-width="1" opacity=".72" data-tip="量角刻度只用于核对方向；角度仍从法线起算。"/>`;
  }
  g+=`<circle cx="${cx}" cy="${iy}" r="76" fill="none" stroke="#94a3b8" stroke-width="1" opacity=".55"/>`;
  g+=T(cx+8,iy-82,'0°','tiny')+T(cx+8,iy+86,'0°','tiny')+T(cx+84,iy-8,'90°','tiny')+T(cx-84,iy-8,'90°','tiny');
 }
 const arrowPart=(x1,y1,x2,y2,color,width,tip,op=1)=>{
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-11*ux,by=y2-11*uy;
  return `<g data-tip="${esc(tip)}"${op<1?` opacity="${op}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${width+3.2}" stroke-linecap="round" opacity=".75"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
 };
 if(!it.reverse){
  g+=arrowPart(S[0],S[1],cx,iy,'#f59e0b',3.8,'入射光线。传播方向指向界面。');
  g+=arrowPart(cx,iy,Rend[0],Rend[1],'#059669',4,'折射光线。角度由折射定律严格计算。');
  if(it.showReflection!==false)g+=arrowPart(cx,iy,Fend[0],Fend[1],'#0284c7',2.5,'同时存在的反射光线。图中画暗，强弱不按真实比例。',.38);
  if(it.pulse){
   g+=`<circle r="5" fill="#f59e0b" data-tip="亮点表示光传播方向，不表示光子大小。"><animateMotion dur="1.7s" repeatCount="indefinite" path="M${S[0]} ${S[1]} L${cx} ${iy}"/></circle>`;
   g+=`<circle r="5" fill="#059669" data-tip="亮点表示光传播方向，不表示光子大小。"><animateMotion dur="1.7s" begin="-.85s" repeatCount="indefinite" path="M${cx} ${iy} L${Rend[0]} ${Rend[1]}"/></circle>`;
  }
 }else{
  g+=arrowPart(Rend[0],Rend[1],cx,iy,'#059669',4,'反向入射光：原来折射光的方向反过来射向界面。');
  g+=arrowPart(cx,iy,S[0],S[1],'#f59e0b',3.8,'反向折射光沿原来入射光线的路径射出。');
  g+=arrowPart(cx,iy,cx-L*.62*sr,iy+L*.62*Math.cos(r*rad),'#0284c7',2.4,'反向入射时也会同时出现反射光；图中画暗，强弱不按真实比例。',.34);
 }
 const arcI=lrArcPts(cx,iy,44,-90-i,-90),arcR=lrArcPts(cx,iy,44,90-r,90);
 g+=`<polyline points="${arcI.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.5" data-tip="入射角 θ₁：入射光线与法线的夹角。"/><polyline points="${arcR.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#059669" stroke-width="2.5" data-tip="折射角 θ₂：折射光线与法线的夹角。"/>`;
 if(it.angleLabels!==false){
  const angleLabel=(arcAngle,rayVec,text,color,key)=>{
   const a=lrP(cx,iy,47,arcAngle),nx=rayVec[1],ny=-rayVec[0];
   const chars=Array.from(text).length,tw=chars*7.3,th=17;
   const need=Math.abs(nx)*tw/2+Math.abs(ny)*th/2+9;
   const base=75,p=[cx+rayVec[0]*base+nx*need,iy+rayVec[1]*base+ny*need];
   return `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${p[0].toFixed(2)}" y2="${p[1].toFixed(2)}" stroke="${color}" stroke-width="1.2" opacity=".72" data-angle-leader="${key}"/><text class="tm" x="${p[0].toFixed(2)}" y="${p[1].toFixed(2)}" text-anchor="middle" dominant-baseline="central" stroke="var(--surface)" stroke-width="4" paint-order="stroke" data-angle-label="${key}" data-clearance="${need.toFixed(2)}" data-tip="数值标签放在光线外侧，短引线指向对应角弧。">${esc(text)}</text>`;
  };
  const aiMid=-90-i/2,arMid=90-r/2;
  g+=angleLabel(aiMid,[-si,-Math.cos(i*rad)],`θ₁=${lrFmt(i)}°`,'#f59e0b','incident');
  g+=angleLabel(arMid,[sr,Math.cos(r*rad)],`θ₂=${lrFmt(r)}°`,'#059669','refracted');
 }
 g+=T(x+18,y+24,it.topLabel||`介质1：n₁=${lrFmt(n1)}`,'tm','start')+T(x+18,y+h-18,it.bottomLabel||`介质2：n₂=${lrFmt(n2)}`,'tm','start');
 if(it.values){
  const ratio=sr?si/sr:n2/n1;
  const valueText=sr?`sin θ₁/sin θ₂ = ${lrFmt(si)}/${lrFmt(sr)} = ${lrFmt(ratio)}`:`sin θ₁/sin θ₂ 的极限（θ₁→0）为 ${lrFmt(ratio)}`;
  g+=T(cx,y+h-30,valueText,'th');
 }
 if(it.note)g+=T(cx,y+24,it.note,'th');
 g+='</g>';return g;
});
registerType('lrBrick',(it,T,o,tp)=>{
 const i=it.i??45,n=it.n??1.5,rad=Math.PI/180,r=Math.asin(Math.sin(i*rad)/n)/rad;
 const top=it.top??176,h=it.h??150,Lin=it.lin??118,Lout=it.lout??132;
 const di=[Math.sin(i*rad),Math.cos(i*rad)],dr=[Math.sin(r*rad),Math.cos(r*rad)];
 let ox=it.ox??285;
 const backSpan=Lin*di[0],forwardSpan=h*Math.tan(r*rad)+Lout*di[0];
 ox=Math.min(ox,642-forwardSpan);ox=Math.max(ox,38+backSpan);
 const O1=[ox,top],O2=[ox+h*Math.tan(r*rad),top+h],S=[O1[0]-Lin*di[0],O1[1]-Lin*di[1]],E=[O2[0]+Lout*di[0],O2[1]+Lout*di[1]],X=[ox+h*Math.tan(i*rad),top+h];
 let g=`<g${o}${tp}>`;
 g+=`<rect x="38" y="60" width="604" height="418" rx="14" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="白纸上的俯视图。"/>`;
 g+=`<rect x="108" y="${top}" width="462" height="${h}" fill="#60a5fa20" stroke="#64748b" stroke-width="2" data-tip="两面平行的玻璃砖。上下两边 a 与 a′ 平行。"/>`;
 g+=`<line x1="108" y1="${top}" x2="570" y2="${top}" stroke="#64748b" stroke-width="2.5"/><line x1="108" y1="${top+h}" x2="570" y2="${top+h}" stroke="#64748b" stroke-width="2.5"/>`;
 const arrowPart=(x1,y1,x2,y2,color,width,tip,op=1)=>{
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-11*ux,by=y2-11*uy;
  return `<g data-tip="${esc(tip)}"${op<1?` opacity="${op}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${width+3}" stroke-linecap="round" opacity=".75"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
 };
 if(it.showExtension!==false){
  const baseLen=Math.hypot(X[0]-S[0],X[1]-S[1])+82;
  let t=baseLen;
  if(di[0]>1e-9)t=Math.min(t,(638-S[0])/di[0]);else if(di[0]<-1e-9)t=Math.min(t,(42-S[0])/di[0]);
  if(di[1]>1e-9)t=Math.min(t,(474-S[1])/di[1]);else if(di[1]<-1e-9)t=Math.min(t,(64-S[1])/di[1]);
  t=Math.max(0,t);
  const ext=[S[0]+t*di[0],S[1]+t*di[1]];
  g+=`<line x1="${S[0]}" y1="${S[1]}" x2="${ext[0].toFixed(2)}" y2="${ext[1].toFixed(2)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="7 7" opacity=".55" data-tip="若没有玻璃砖，入射光将沿这条虚线直走；虚线在图纸边缘处裁剪。"/>`;
 }
 g+=arrowPart(S[0],S[1],O1[0],O1[1],'#f59e0b',3.8,'入射光线 AO。');
 g+=arrowPart(O1[0],O1[1],O2[0],O2[1],'#059669',4.2,'玻璃中的折射光线 OO′。');
 g+=arrowPart(O2[0],O2[1],E[0],E[1],'#f59e0b',3.8,'出射光线 O′D。它与原入射方向平行。');
 g+=arrowPart(O1[0],O1[1],O1[0]+70*di[0],O1[1]-70*di[1],'#0284c7',2.2,'上表面同时存在反射；图中画暗，强弱不按真实比例。',.3);
 g+=arrowPart(O2[0],O2[1],O2[0]+62*dr[0],O2[1]-62*dr[1],'#0284c7',2.1,'下表面也同时存在反射；图中画暗，强弱不按真实比例。',.24);
 [O1,O2].forEach((P,k)=>{
  g+=`<line x1="${P[0]}" y1="${P[1]-72}" x2="${P[0]}" y2="${P[1]+72}" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 5" data-tip="两条法线互相平行。"/>`;
  if(it.protractor){
   for(let q=0;q<=36;q++){
    const aa=(-180+q*10)*rad,r1=30,r2=q%3?33:37,tx=P[0]+r1*Math.cos(aa),ty=P[1]+r1*Math.sin(aa),tx2=P[0]+r2*Math.cos(aa),ty2=P[1]+r2*Math.sin(aa);
    g+=`<line x1="${tx.toFixed(2)}" y1="${ty.toFixed(2)}" x2="${tx2.toFixed(2)}" y2="${ty2.toFixed(2)}" stroke="#94a3b8" stroke-width=".9" opacity=".7" data-tip="量角刻度用于核对；角度从法线起算。"/>`;
   }
   g+=`<circle cx="${P[0]}" cy="${P[1]}" r="35" fill="none" stroke="#94a3b8" stroke-width="1" opacity=".5"/>`;
  }
 });
 const arc1=lrArcPts(O1[0],O1[1],26,-90-i,-90),arc2=lrArcPts(O1[0],O1[1],26,90-r,90),arc3=lrArcPts(O2[0],O2[1],26,-90-r,-90),arc4=lrArcPts(O2[0],O2[1],26,90-i,90);
 [[arc1,'#f59e0b','入射角 θ₁'],[arc2,'#059669','玻璃中的折射角 θ₂'],[arc3,'#059669','下表面的入射角仍为 θ₂'],[arc4,'#f59e0b','出射角回到 θ₁']].forEach(z=>{g+=`<polyline points="${z[0].map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${z[1]}" stroke-width="2.3" data-tip="${z[2]}"/>`});
 const perp=[Math.cos(i*rad),-Math.sin(i*rad)],dot=(O2[0]-O1[0])*perp[0]+(O2[1]-O1[1])*perp[1],dv=[dot*perp[0],dot*perp[1]],P2=[O2[0]+38*di[0],O2[1]+38*di[1]],P1=[P2[0]-dv[0],P2[1]-dv[1]];
 if(it.shift!==false&&Math.hypot(dv[0],dv[1])>.7){
  const ddx=P2[0]-P1[0],ddy=P2[1]-P1[1],dll=Math.hypot(ddx,ddy)||1,dux=ddx/dll,duy=ddy/dll,dpx=-duy,dpy=dux,b1=[P1[0]+9*dux,P1[1]+9*duy],b2=[P2[0]-9*dux,P2[1]-9*duy];
  g+=`<line x1="${P1[0]}" y1="${P1[1]}" x2="${P2[0]}" y2="${P2[1]}" stroke="#7c3aed" stroke-width="2.2" data-tip="紫色双向箭头垂直于两条平行光线，表示侧移距离 δ。"/>`;
  g+=`<path d="M${P1[0]} ${P1[1]} L${b1[0]+5*dpx} ${b1[1]+5*dpy} L${b1[0]-5*dpx} ${b1[1]-5*dpy} Z" fill="#7c3aed"/><path d="M${P2[0]} ${P2[1]} L${b2[0]+5*dpx} ${b2[1]+5*dpy} L${b2[0]-5*dpx} ${b2[1]-5*dpy} Z" fill="#7c3aed"/>`;
 }
 if(it.pins){
  const pin=(x,y,label)=>`<g data-tip="大头针 ${label}。实验中用针尖位置标记光线。"><line x1="${x}" y1="${y-16}" x2="${x}" y2="${y+10}" stroke="#334155" stroke-width="2.6"/><circle cx="${x}" cy="${y-17}" r="4.2" fill="#dc2626"/>${T(x+11,y-15,label,'tm','start')}</g>`;
  const pA=[O1[0]-95*di[0],O1[1]-95*di[1]],pB=[O1[0]-52*di[0],O1[1]-52*di[1]],pC=[O2[0]+60*di[0],O2[1]+60*di[1]],pD=[O2[0]+110*di[0],O2[1]+110*di[1]];
  g+=pin(pA[0],pA[1],'A')+pin(pB[0],pB[1],'B')+pin(pC[0],pC[1],'C')+pin(pD[0],pD[1],'D');
  g+=T(O1[0]+9,O1[1]-8,'O','tm','start')+T(O2[0]+9,O2[1]+5,'O′','tm','start');
 }
 g+=T(122,top+24,'玻璃','tm','start')+T(122,top+h-20,'两面平行','ts','start');
 if(it.readout)g+=T(340,440,`θ₁=${lrFmt(i)}°，θ₂=${lrFmt(r)}°，n=${lrFmt(Math.sin(r*rad)>1e-12?Math.sin(i*rad)/Math.sin(r*rad):n)}`,'th');
 g+='</g>';return g;
});
registerType('lrOil',(it,T,o,tp)=>{
 const x0=100,y0=140,d=190,x1=x0+d,y1=y0+d,surface=y1-d/2,B=[x0,y1],C=[x0+d/4,y1],rim=[x1,y0],O=[x0+d*.5,surface],Np=[O[0],y1],Npt=[x0+d*.5,surface-64],A=[x1+55,y0-55];
 let g=`<g${o}${tp}><rect x="48" y="70" width="584" height="390" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="${x0}" y="${surface}" width="${d}" height="${d/2}" fill="#d9770630" stroke="#d97706" stroke-width="1.5" data-tip="油深为桶高的一半。"/>`;
 g+=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#334155" stroke-width="5"/><line x1="${x1}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#334155" stroke-width="5"/><line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#334155" stroke-width="5" data-tip="储油桶的侧视截面。底面直径和高都为 d。"/>`;
 g+=`<line x1="${B[0]}" y1="${B[1]}" x2="${A[0]}" y2="${A[1]}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6" data-tip="没有油时，视线 AB 刚好擦过桶口边缘。"/>`;
 const arrowPart=(x1,y1,x2,y2,color,tip)=>{const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-11*ux,by=y2-11*uy;return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`};
 g+=arrowPart(C[0],C[1],O[0],O[1],'#059669','有油时，来自 C 的光在油中沿 CO 到油面。');
 g+=arrowPart(O[0],O[1],A[0],A[1],'#f59e0b','光在油面折射后沿 OA 进入空气，到达眼睛。');
 g+=`<line x1="${O[0]}" y1="${surface-64}" x2="${O[0]}" y2="${y1}" stroke="#64748b" stroke-width="2" stroke-dasharray="7 6" data-tip="过 O 作油面的垂线 NN′。"/>`;
 g+=`<line x1="${C[0]}" y1="${y1}" x2="${Np[0]}" y2="${y1}" stroke="#7c3aed" stroke-width="3" data-tip="CN′ = d/4。"/>`;
 g+=`<line x1="${Np[0]-8}" y1="${surface}" x2="${Np[0]-8}" y2="${y1}" stroke="#7c3aed" stroke-width="3" data-tip="ON′ = d/2 = 2CN′。"/>`;
 [[B,'B'],[C,'C'],[O,'O'],[Np,'N′'],[Npt,'N'],[A,'A']].forEach(z=>{g+=`<circle cx="${z[0][0]}" cy="${z[0][1]}" r="4" fill="#dc2626"/>${T(z[0][0]+10,z[0][1]-6,z[1],'tm','start')}`});
 const ai=lrArcPts(O[0],O[1],38,-90,-45),ar=lrArcPts(O[0],O[1],38,90,116.6);
 g+=`<polyline points="${ai.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.3" data-tip="反向分析时 ∠AON 为入射角，等于 45°。"/><polyline points="${ar.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="#059669" stroke-width="2.3" data-tip="折射角 ∠CON′，其正弦为 1/√5。"/>`;
 g+=T(86,96,'储油桶例题','th','start');
 g+=T(372,145,'几何关系','th','start');
 g+=T(372,166,'仍沿 AB 方向看，OA 在 AB 上','ts','start');
 g+=T(372,188,'所以 O 是 AB 与油面的交点','ts','start');
 g+=T(372,212,'油深=d/2 ⇒ ON′=d/2','ts','start');
 g+=T(372,236,'直径=高 ⇒ AB 为 45° 斜线','ts','start');
 g+=T(372,260,'故 ∠AON=45°，BN′=d/2','ts','start');
 g+=T(372,284,'BC=d/4 ⇒ CN′=BN′−BC=d/4','ts','start');
 g+=T(372,312,'sin∠CON′ = 1/√5','tm','start');
 g+=T(372,338,'n = sin45°/(1/√5)','tm','start');
 g+=T(372,362,'n = √(5/2) ≈ 1.58','th','start');
 g+=T(372,388,'v = c/n ≈ 1.9×10⁸ m/s','tm','start');
 g+=T(340,438,'光路实际为 C→O→A；按可逆性用 A→O→C 计算折射率','ts');
 g+='</g>';return g;
});
registerType('lrSpeed',(it,T,o,tp)=>{
 const rows=it.rows||[{name:'真空 / 空气',n:1,color:'#f59e0b'},{name:'水',n:1.33,color:'#0284c7'},{name:'玻璃（n=1.50）',n:1.5,color:'#059669'}];
 let g=`<g${o}${tp}><rect x="45" y="65" width="590" height="385" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((row,k)=>{
  const yy=128+k*105,x0=185,x1=620,dur=2.1*row.n,dist=(x1-x0)/row.n;
  g+=T(70,yy,row.name,'tm','start')+`<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" stroke="${row.color}" stroke-width="7" stroke-linecap="round" opacity=".25" data-tip="灰色底尺表示真空或空气在同样时间内能走的距离。"/><line x1="${x0}" y1="${yy}" x2="${x0+dist}" y2="${yy}" stroke="${row.color}" stroke-width="7" stroke-linecap="round" data-tip="相同时间内传播的距离与 v 成正比；v=c/n。"/><circle r="8" fill="${row.color}" data-tip="亮点运动周期按 n 放大，直观表示速度变慢。"><animateMotion dur="${dur.toFixed(2)}s" repeatCount="indefinite" path="M${x0} ${yy} L${x1} ${yy}"/></circle>`;
  g+=T(70,yy+30,`同样 t 走 ${lrFmt(1/row.n)} 份`,'ts','start');
  g+=T(620,yy+34,`v = c/${lrFmt(row.n)}`,'tm','end');
 });
 g+=T(340,93,'同样时间，n 越大，光在介质中走得越短','th');
 g+=T(340,430,'路程比例按 1/n 画；动画周期按 n 倍画','ts');
 g+='</g>';return g;
});

const LRBLUE='#0284c7',LRGREEN='#059669',LRORANGE='#f59e0b',LRPURPLE='#7c3aed',LRRED='#dc2626',LRGRAY='#64748b';
const lrC=(v,a,b)=>Math.max(a,Math.min(b,v));
function lrFmt(v){if(!Number.isFinite(v))return'—';const a=Math.abs(v);let s=a>=10?v.toFixed(1):a>=1?v.toFixed(2):v.toPrecision(3);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
function lrP(x,y,r,deg){return[x+r*Math.cos(deg*Math.PI/180),y+r*Math.sin(deg*Math.PI/180)]}
function lrArcPts(x,y,r,a1,a2,n=18){const pts=[];for(let k=0;k<=n;k++){const a=a1+(a2-a1)*k/n;pts.push(lrP(x,y,r,a))}return pts}
function lrText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function lrLine(lines,color=LRGRAY,width=2.4,tip='',dash=false){return{type:'lrLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash}}
function lrArr(x1,y1,x2,y2,color,label,tip,lx,ly,lc='tm'){return{type:'lrArrow',x1,y1,x2,y2,color,label,tip,lx,ly,lc}}
function lrCard(x,y,w,h,s,sub,tip,extra){return{type:'lrCard',x,y,w,h,s,sub,tip,extra}}
function lrRect(x,y,w,h,fill,label,tip,rx){return{type:'lrRect',x,y,w,h,fill,label,tip,rx}}
function lrWipe(S,u,a=0,b=.2){Object.keys(S).forEach(id=>del(S,seg(u,a,b),id))}
function lrSnell(i,n1,n2){const s=n1*Math.sin(i*Math.PI/180)/n2;return{sinr:lrC(s,0,1),r:Math.asin(lrC(s,0,1))*180/Math.PI}}
function lrClipSeg(px,py,dx,dy,xmin,ymin,xmax,ymax){
 let ts=[];if(Math.abs(dx)>1e-9){ts.push((xmin-px)/dx,(xmax-px)/dx)}if(Math.abs(dy)>1e-9){ts.push((ymin-py)/dy,(ymax-py)/dy)}
 ts=ts.filter(t=>{const x=px+dx*t,y=py+dy*t;return x>=xmin-.01&&x<=xmax+.01&&y>=ymin-.01&&y<=ymax+.01}).sort((a,b)=>a-b);
 if(ts.length<2)return null;const a=ts[0],b=ts[ts.length-1];return[[px+dx*a,py+dy*a],[px+dx*b,py+dy*b]];
}
function lrWavefronts(cx,iy,i,n2,lambda1,count){
 const rad=Math.PI/180,r=lrSnell(i,1,n2).r,di=[-Math.cos(i*rad),Math.sin(i*rad)],dr=[-Math.cos(r*rad),Math.sin(r*rad)],dx=lambda1/Math.sin(i*rad),lines=[];
 for(let k=-count;k<=count;k++){
  const X=cx+k*dx;
  const up=lrClipSeg(X,iy,di[0],di[1],65,82,615,iy),down=lrClipSeg(X,iy,dr[0],dr[1],65,iy,615,425);
  if(up)lines.push({p:up,c:LRBLUE,t:'入射波面。相邻波面间距为 λ₁。'});if(down)lines.push({p:down,c:LRGREEN,t:'折射波面。频率不变，λ₂=λ₁/n。'});
 }
 return{lines,r,dx};
}

chapter('1 · 折射现象与角度');
step(13,'阳光照到水面时，既能看到水中景物，也能看到水面倒影：光在分界面上并不是只走一条路。通常一部分返回原介质，叫反射；另一部分进入第二种介质，叫折射。先看这两种现象同时发生。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.15),'scene1',{type:'lrRayScene',i:38,n2:1.33,pulse:true,topLabel:'空气 n≈1',bottomLabel:'水 n=1.33',note:'一束光到达水面：折射与反射同时存在',tip:'主图按 n₁sinθ₁=n₂sinθ₂ 精确绘制。'});
 add(S,seg(u,.55,.78),'def1',lrCard(340,493,590,76,'返回第1种介质：反射 · 进入第2种介质：折射','较暗的蓝线是反射光；本页重点是较亮的折射光','教材定义。','射水鱼看到的昆虫位置偏离实际位置，就和折射有关'))});
step(13,'先统一量角规则。过入射点作界面的法线；入射光线与法线的夹角叫入射角 θ₁，折射光线与法线的夹角叫折射角 θ₂。它们都不是光线与界面的夹角。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.15),'scene2',{type:'lrRayScene',i:45,n2:1.33,protractor:true,values:true,note:'量角器核对：角都从法线起算',tip:'刻度和光路按同一坐标系计算。'});
 add(S,seg(u,.58,.82),'warn2',lrCard(340,493,590,76,'θ₁、θ₂：光线 ↔ 法线','不是光线 ↔ 界面；若量成与界面的夹角，正弦关系会错','这是本节最常见错误。','图中法线用虚线表示，界面用实线表示'))});
step(13,'折射定律先是两条位置规则：折射光线与入射光线、法线处在同一平面内；折射光线与入射光线分别位于法线两侧。纸面正好可以看成这个“入射面”。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'scene3',{type:'lrRayScene',i:42,n2:1.33,plane:true,note:'紫色面：入射光线与法线确定的平面',tip:'在同一平面内是折射定律的一部分。'});
 add(S,seg(u,.35,.62),'side3',lrCard(340,493,590,76,'三线共面 · 两线分居法线两侧','折射线不会跑到入射光线所在的一侧','折射定律的几何部分。','“同一平面”不是画图习惯，而是实验规律'))});
step(13,'再看定量关系。这里的 n₁₂ 也叫第二种介质相对第一种介质的折射率。让入射角在 20° 到 60° 间变化，折射角也跟着变；但每次计算 sin θ₁/sin θ₂，对于空气到水都保持约 1.33。真正成正比的是正弦，不是角度本身。',(S,u)=>{
 lrWipe(S,u);
 const q=seg(u,0,.8),ii=20+40*q,z=lrSnell(ii,1,1.33);
 add(S,seg(u,.02,.08),'scene4',{type:'lrRayScene',i:ii,n2:1.33,values:true,pulse:u<.65,note:'入射角连续变化，比值保持不变',tip:`当前 θ₁=${lrFmt(ii)}°，θ₂=${lrFmt(z.r)}°。`});
 add(S,seg(u,.68,.88),'law4',lrCard(340,493,590,66,'sin θ₁ / sin θ₂ = 定值','这个定值与角度无关，只与两种介质有关','斯涅耳分析实验数据得到的关系。'))});
step(13,'把几组测量值列出来更清楚。以空气射入水为例：入射角越大，折射角也越大，但 30° 并不会变成 15° 这样的“角度减半”；保持不变的是两个正弦值的比。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.15),'scene5',{type:'lrRayScene',x:35,y:60,w:300,h:345,i:45,n2:1.33,values:false,note:'空气 → 水',tip:'示例角为 45°，折射角约 32.1°。'});
 add(S,seg(u,.22,.42),'tab5',{type:'lrTable',x:350,y:104,widths:[72,72,84,84],rh:34,heads:['θ₁','θ₂','sin θ₁','比值'],rows:[['20°','14.9°','0.342','1.33'],['30°','22.1°','0.500','1.33'],['45°','32.1°','0.707','1.33'],['60°','40.6°','0.866','1.33']],tip:'折射角按 sinθ₁/sinθ₂=1.33 计算，显示值保留 2～3 位有效数字。'});
 add(S,seg(u,.58,.85),'law5',lrCard(340,493,590,76,'sin θ₁ / sin θ₂ = n₁₂ = n₂/n₁','n₁₂ 是第二种介质相对第一种介质的折射率；它与角度无关，只与两种介质性质有关','教材公式（1）。','表中 θ₂ 由同一规律算出；显示舍入最后一位，比值仍标为 1.33'))});

chapter('2 · 折射率与光速');
step(13,'折射光路是可逆的。若光沿着原来折射光线的反方向，从水射向空气，它会沿原来入射光线的反方向射出。也就是交换方向后，同一条几何光路仍然成立。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'scene6',{type:'lrRayScene',i:45,n2:1.33,reverse:true,note:'把光路反过来：从水射向空气',tip:'反向光线沿同一几何路径传播。'});
 add(S,seg(u,.45,.72),'rev6',lrCard(340,493,590,76,'折射现象中，光路可逆','这也说明“从密到疏”与“从疏到密”可以用同一个正弦关系处理','教材明确结论。','界面上仍有反射；图中画暗，强弱不按真实比例'))});
step(13,'光从真空射入某种介质时，比例常数简记为 n，叫作这种介质的绝对折射率，简称折射率。真空折射率为 1，空气约为 1，通常可把空气当真空处理。n 越大，相同入射角下偏折越明显。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'scene7',{type:'lrRayScene',x:30,y:65,w:302,h:335,i:48,n1:1,n2:1.5,topLabel:'真空 / 空气 n≈1',bottomLabel:'玻璃 n=1.50',tip:'真空射入介质时 sinθ₁/sinθ₂=n。'});
 add(S,seg(u,.06,.18),'title7',lrText(181,48,'真空 / 空气射入玻璃','th','左侧为 n=1.50 玻璃的例子。'));
 add(S,seg(u,.24,.43),'tab7',{type:'lrTable',x:350,y:82,widths:[84,72,84,72],rh:29,heads:['介质','n','介质','n'],rows:[['金刚石','2.42','氯化钠','1.54'],['二硫化碳','1.63','酒精','1.36'],['玻璃','1.5～1.8','水','1.33'],['水晶','1.55','空气','1.00028']],tip:'教材表格：λ=589.3 nm，t=20 ℃。玻璃因成分不同给出范围。'});
 add(S,seg(u,.62,.86),'def7',lrCard(340,493,590,66,'n = sin θ₁ / sin θ₂（真空 → 介质）','n 无单位；它是介质的光学性质','空气近似为 1，是高中计算中的常用近似。'))});
step(13,'折射率还有更深层含义：它等于真空中的光速 c 与介质中的光速 v 之比，n=c/v。因为 c 大于任何介质中的 v，所以任何介质的折射率都大于 1。水约 1.33，光在水中速度约 2.26×10⁸ m/s。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'speed8',{type:'lrSpeed',tip:'动画和长度都按 v=c/n 的比例绘制。'});
 add(S,seg(u,.36,.58),'f8',lrCard(340,493,590,76,'n = c / v  →  v = c / n','n 越大，光在该介质中传播越慢','教材给出的折射率与光速关系。','水：v≈2.26×10⁸ m/s；n=1.50 的玻璃：v≈2.0×10⁸ m/s'))});
step(13,'这和机械波章的折射正好接上。波跨介质时有 sin i/sin r=v₁/v₂；对光，v=c/n，所以 v₁/v₂=(c/n₁)/(c/n₂)=n₂/n₁。整理后得到更一般的形式：n₁sinθ₁=n₂sinθ₂。频率穿过界面不变，波长随速度改变；这里的 v=c/n 不是从折射定律单独推出，而是与波动图像的一致性衔接。',(S,u)=>{
 lrWipe(S,u);
 const wf=lrWavefronts(340,252,42,1.5,42,4);
 add(S,seg(u,.03,.14),'frame9',lrRect(48,66,584,382,'var(--surface1)','','惠更斯波面与光线图。',14));
 add(S,seg(u,.08,.18),'med9a',lrRect(62,80,556,172,'#0284c718','','介质1：n₁，光速 v₁。',0));
 add(S,seg(u,.08,.18),'med9b',lrRect(62,252,556,158,'#d9770622','','介质2：n₂，光速 v₂。',0));
 const lines1=wf.lines.filter(z=>z.t.includes('入射')).map(z=>z.p),lines2=wf.lines.filter(z=>z.t.includes('折射')).map(z=>z.p);
 add(S,seg(u,.16,.3),'wf9a',lrLine(lines1,LRBLUE,2.2,'介质1中的波面。'));
 add(S,seg(u,.2,.36),'wf9b',lrLine(lines2,LRGREEN,2.2,'介质2中的波面。波面在界面处保持相位连续。'));
 add(S,seg(u,.28,.42),'iface9',lrLine([[62,252],[618,252]],LRGRAY,3,'两种介质的分界面。'));
 const ii=42,rr=wf.r,rad=Math.PI/180,P=[340,252],u1=[Math.sin(ii*rad),Math.cos(ii*rad)],u2=[Math.sin(rr*rad),Math.cos(rr*rad)];
 add(S,seg(u,.32,.48),'ray9a',lrArr(P[0]-115*u1[0],P[1]-115*u1[1],P[0],P[1],LRORANGE,'入射光','光线垂直于波面。',-24,-18));
 add(S,seg(u,.4,.56),'ray9b',lrArr(P[0],P[1],P[0]+112*u2[0],P[1]+112*u2[1],LRGREEN,'折射光','光线垂直于折射波面。',14,8));
 add(S,seg(u,.56,.74),'deriv9',lrCard(340,493,596,76,'sinθ₁/sinθ₂ = v₁/v₂ = n₂/n₁','整理：n₁sinθ₁ = n₂sinθ₂','与机械波章“波的折射”一致。','频率跨界面不变；v 变小，λ=v/f 也变小'))});

chapter('3 · 方向、玻璃砖与测量');
step(13,'方向变化可以用 n₁sinθ₁=n₂sinθ₂ 直接判断。进入折射率较大的介质，斜入射时 sinθ₂ 必须较小，光线靠近法线；进入折射率较小的介质则远离法线（先讨论仍能折射出的情形，全反射留到下一节）。垂直入射时 θ₁=θ₂=0，方向不变，但速度仍改变。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.14),'mini10a',{type:'lrRayScene',x:25,y:70,w:198,h:318,i:42,n1:1,n2:1.33,showReflection:false,angleLabels:false,topLabel:'空气 1',bottomLabel:'水 1.33',tip:'n₂>n₁ 时 θ₂<θ₁。'});
 add(S,seg(u,.12,.24),'mini10b',{type:'lrRayScene',x:241,y:70,w:198,h:318,i:30,n1:1.33,n2:1,showReflection:false,angleLabels:false,topLabel:'水 1.33',bottomLabel:'空气 1',tip:'n₂<n₁ 时 θ₂>θ₁。'});
 add(S,seg(u,.21,.33),'mini10c',{type:'lrRayScene',x:457,y:70,w:198,h:318,i:0,n1:1,n2:1.5,showReflection:false,angleLabels:false,topLabel:'空气 1',bottomLabel:'玻璃 1.50',tip:'θ₁=0 时 sinθ₂=0，所以 θ₂=0；速度仍变为 c/n。'});
 add(S,seg(u,.28,.42),'cap10a',lrText(124,54,'进入水：靠近法线','tm','n₂>n₁ 且斜入射时，折射角小于入射角。'));
 add(S,seg(u,.34,.48),'cap10b',lrText(340,54,'回到空气：远离法线','tm','n₂<n₁ 且仍能折射出时，折射角大于入射角。'));
 add(S,seg(u,.4,.54),'cap10c',lrText(556,54,'垂直入射：不偏折','tm','方向不变，速度仍变为 c/n。'));
 add(S,seg(u,.48,.74),'rule10',lrCard(340,455,590,64,'斜入射：n₂ 大 → 靠近法线；n₂ 小且能折射出 → 远离法线','垂直入射方向不变，但 v=c/n 仍变','判断方向先看两种介质的折射率。'));
 add(S,seg(u,.78,1),'note10',lrText(340,520,'“靠近/远离”都相对法线，不是相对界面','ts','再次防止量角对象弄错。'))});
step(13,'光穿过两面平行的玻璃砖时发生两次折射。上表面进入玻璃，靠近法线；下表面又回到空气，按光路可逆远离法线。因为两条法线平行，而且玻璃砖两侧都是空气，出射光线与入射光线平行，但位置发生侧移。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'brick11',{type:'lrBrick',i:50,n:1.5,readout:true,tip:'所有角按折射定律计算；出射方向与原方向严格平行。'});
 add(S,seg(u,.48,.88),'explain11',lrCard(340,493,590,76,'空气→玻璃：靠近法线 · 玻璃→空气：远离法线','两侧都是空气时方向还原，只留下侧移','教材练习要求证明入射光线与出射光线平行。','虚线是原方向；紫色双向箭头垂直于平行光线'))});
step(13,'测定玻璃折射率的关键是确定一条光路。在纸上描出玻璃砖两边，入射侧插大头针 A、B；从另一侧透过玻璃砖看，使 C 同时挡住 A、B，再让 D 挡住前三枚针。连接针孔就能画出 AO、OO′、O′D；过入射点作法线，量出 θ₁、θ₂ 后计算 n。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'brick12',{type:'lrBrick',i:45,n:1.5,pins:true,shift:false,readout:true,tip:'大头针位置只用来标记光路。'});
 add(S,seg(u,.34,.9),'proc12',lrCard(340,493,590,76,'描边 → 插针 → 连线 → 作法线 → 量角','n = sinθ₁/sinθ₂；这里用 n=1.50 的理想玻璃作图','教材“测量玻璃的折射率”实验。','减小误差：针竖直、间距大、角别太小、多测几组'))});
step(13,'最后用教材例题核对整条链。仍沿 AB 方向看，所以 OA 在 AB 上，O 是 AB 与油面的交点；油深 d/2 得 ON′=d/2。底面直径和高都是 d，因此 AB 为 45° 斜线，BN′=d/2；又 BC=d/4，所以 CN′=d/4。于是 sin∠CON′=1/√5，油的折射率 n=√(5/2)≈1.58，光在油中的速度 v=c/n≈1.9×10⁸ m/s。',(S,u)=>{
 lrWipe(S,u);
 add(S,seg(u,.03,.16),'oil13',{type:'lrOil',tip:'图形按教材例题的比例关系绘制。'});
 add(S,seg(u,.55,.86),'recap13',lrCard(340,501,620,58,'折射定律：n₁sinθ₁=n₂sinθ₂ · 折射率：n=c/v','两侧都是空气的平行玻璃砖：方向不变只侧移；角对法线量，反射与折射常同时发生','本节核心回顾。'))});

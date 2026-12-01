/* 光的干涉 · 分步导览。
   坐标约定：双缝沿竖直方向排列，屏上条纹位置坐标记为 y，条纹间距写 Δy=lλ/d；
   教材写作 Δx，只是坐标字母和图面方向不同。波形是夸大尺度的相位示意。 */
registerType('liLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.map(v=>+v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>`).join('')}</g>`);
registerType('liArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3}" stroke-linecap="round" opacity=".74"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('liDouble',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+9*ux}" y1="${it.y1+9*uy}" x2="${it.x2-9*ux}" y2="${it.y2-9*uy}" stroke="${it.color}" stroke-width="${it.width||2.2}" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,it.lc||'tm'):''}</g>`;
});
registerType('liCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean),hh=it.h||(38+24*(rows.length-1));
 let g=`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-hh/2}" width="${it.w}" height="${hh}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,k)=>{g+=T(it.x,it.y+(k-(rows.length-1)/2)*24,r,k===0?'th':'ts')});
 return g+'</g>';
});
registerType('liTable',(it,T,o,tp)=>{
 const x=it.x,y=it.y,widths=it.widths,rh=it.rh||30,rows=it.rows,heads=it.heads,total=widths.reduce((a,b)=>a+b,0);
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${total}" height="${rh*(rows.length+1)}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;for(let c=0;c<widths.length;c++){if(c)g+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+rh*(rows.length+1)}" stroke="var(--border-strong)"/>`;xx+=widths[c]}
 for(let r=0;r<=rows.length;r++)if(r)g+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+total}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 let x0=x;heads.forEach((h,c)=>{g+=T(x0+widths[c]/2,y+rh/2,h,'tm');x0+=widths[c]});
 rows.forEach((row,r)=>{let xx=x;row.forEach((cell,c)=>{g+=T(xx+widths[c]/2,y+(r+1.5)*rh,cell,'ts');xx+=widths[c]})});
 return g+'</g>';
});
registerType('liFringes',(it,T,o,tp)=>`<g${o}${tp}>${liFringeSvg(it)}</g>`);
registerType('liPhaseSum',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,ratio=it.ratio??0,time=it.time??0;
 const rowY=[y+h*.34,y+h*.57,y+h*.78],colors=[LIBLUE,LIPURPLE,LIGREEN],names=['S₁ 单独引起','S₂ 单独引起','叠加后的振动'];
 const waveScale=Math.min(12,h*.055),sumScale=waveScale;
 const wave=(cy,phase,scale,color,width,op)=>{
  const pts=[];for(let k=0;k<=140;k++){const xx=x+28+(w-56)*k/140,yy=cy-scale*Math.sin(2*Math.PI*(k/140*2.2-time+phase));pts.push([xx,yy])}
  return `<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"/>`;
 };
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(x+w/2,y+22,'屏上同一点：两列光波怎样叠加','th');
 const ampCoeff=Math.abs(Math.cos(Math.PI*ratio));
 for(let r=0;r<3;r++){
  const cy=rowY[r];
  g+=`<line x1="${x+25}" y1="${cy}" x2="${x+w-25}" y2="${cy}" stroke="#64748b" stroke-width="1.3" stroke-dasharray="5 5" opacity=".55"/>`;
  g+=T(x+30,cy-19,names[r],'ts','start');
  if(r===0)g+=wave(cy,0,waveScale,colors[0],2.6,.9);
  else if(r===1)g+=wave(cy,-ratio,waveScale,colors[1],2.6,.9);
  else{
   if(ampCoeff>.000001){
    const pts=[];for(let k=0;k<=140;k++){const xx=x+28+(w-56)*k/140,ph1=2*Math.PI*(k/140*2.2-time),ph2=2*Math.PI*(k/140*2.2-time-ratio),yy=cy-sumScale*(Math.sin(ph1)+Math.sin(ph2));pts.push([xx,yy])}
    g+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${colors[2]}" stroke-width="3.4" stroke-linecap="round"/>`;
   }else g+=`<line x1="${x+28}" y1="${cy}" x2="${x+w-28}" y2="${cy}" stroke="${colors[2]}" stroke-width="3.3" stroke-linecap="round"/>`;
   g+=T(x+w-28,cy-19,`振幅系数 ${xf(ampCoeff<1e-12?0:ampCoeff)}`,'tm','end');
  }
 }
 const frac=((ratio%1)+1)%1,verdict=Math.min(frac,1-frac)<.001?'同相：亮纹':(Math.abs(frac-.5)<.001?'反相：暗纹':'中间强弱');
 g+=T(x+w/2,y+h-15,`路程差 Δr=${liRatioText(ratio)}λ · ${verdict}`,'th');
 g+='</g>';return g;
});

registerType('liSlitScene',(it,T,o,tp)=>{
 const x=it.x??45,y=it.y??58,w=it.w??590,h=it.h??424,cy=it.cy??(y+h/2),sx=it.slitX??230,scx=it.screenX??535,dpx=it.dpx??64;
 const sy1=cy-dpx/2,sy2=cy+dpx/2,scrY=it.screenY??(y+34),scrH=it.screenH??(h-68),scrW=it.screenW??72;
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const color=it.color||LIRED;
 if(it.title)g+=T(x+w/2,y+23,it.title,'th');
 /* 光源、滤光片与单缝 */
 if(it.apparatus){
  g+=`<rect x="${x+22}" y="${cy-24}" width="46" height="48" rx="9" fill="#f59e0b33" stroke="#d97706" stroke-width="1.6" data-tip="光源。教材实验中用滤光片得到单色光。"/>`;
  g+=T(x+45,cy+42,'光源','ts');
  if(it.lens)g+=`<ellipse cx="${x+82}" cy="${cy}" rx="10" ry="42" fill="#60a5fa22" stroke="#0284c7" stroke-width="1.7" data-tip="透镜使射向单缝的光更集中。"/>`;
  if(it.filter)g+=`<rect x="${x+111}" y="${cy-34}" width="12" height="68" rx="3" fill="${color}" opacity=".72" data-tip="滤光片：只让某一颜色的光通过。"/>`;
  const oneX=x+137;
  g+=`<rect x="${oneX}" y="${cy-74}" width="9" height="58" fill="var(--border-emph)"/><rect x="${oneX}" y="${cy+16}" width="9" height="58" fill="var(--border-emph)" data-tip="单缝。它相当于一个线光源，用来照亮双缝。"/>`;
  g+=T(oneX+4,cy+88,'单缝','ts');
  g+=`<line x1="${x+70}" y1="${cy}" x2="${sx-12}" y2="${cy}" stroke="${color}" stroke-width="4" opacity=".34" data-tip="入射单色光。光路只画主轴方向，实际有一定发散。"/>`;
 }else{
  g+=`<circle cx="${x+60}" cy="${cy}" r="18" fill="#f59e0b44" stroke="#d97706" stroke-width="2" data-tip="单色光源或激光器。"/>`;
  g+=`<line x1="${x+82}" y1="${cy}" x2="${sx-12}" y2="${cy}" stroke="${color}" stroke-width="4" opacity=".45" data-tip="单色入射光。"/>`;
 }
 /* 双缝挡板：竖直板上的两个小孔 */
 const bx=sx,bw=11,top=y+48,bottom=y+h-48,gap=7;
 g+=`<rect x="${bx}" y="${top}" width="${bw}" height="${sy1-gap-top}" fill="var(--border-emph)"/>`;
 g+=`<rect x="${bx}" y="${sy1+gap}" width="${bw}" height="${sy2-gap-(sy1+gap)}" fill="var(--border-emph)"/>`;
 g+=`<rect x="${bx}" y="${sy2+gap}" width="${bw}" height="${bottom-(sy2+gap)}" fill="var(--border-emph)" data-tip="双缝挡板。两缝中心间距为 d；图中缝宽和缝距都经过夸大。"/>`;
 g+=`<circle cx="${bx+bw/2}" cy="${sy1}" r="4.2" fill="${LIBLUE}" data-tip="狭缝 S₁ 成为一个波源。"/><circle cx="${bx+bw/2}" cy="${sy2}" r="4.2" fill="${LIPURPLE}" data-tip="狭缝 S₂ 成为一个波源。"/>`;
 g+=T(bx-10,sy1,'S₁','tm','end')+T(bx-10,sy2,'S₂','tm','end');
 /* 出射区域 */
 if(it.showBeams!==false){
  g+=`<path d="M${sx+12} ${sy1} L${scx} ${scrY+14} L${scx} ${scrY+scrH-14} L${sx+12} ${sy2} Z" fill="${color}" opacity=".045" data-tip="两缝出射光在挡板后空间重叠。重叠区域发生叠加。"/>`;
 }
 if(it.rays){
  for(const z of it.rays){
   const py=z.y,alpha=z.opacity??.86;
   g+=`<line x1="${sx+7}" y1="${sy1}" x2="${scx+5}" y2="${py}" stroke="${LIBLUE}" stroke-width="2.5" opacity="${alpha}"${z.dash?' stroke-dasharray="7 6"':''} data-tip="从 S₁ 到屏上该点的光程 r₁。"/>`;
   g+=`<line x1="${sx+7}" y1="${sy2}" x2="${scx+5}" y2="${py}" stroke="${LIPURPLE}" stroke-width="2.5" opacity="${alpha}"${z.dash?' stroke-dasharray="7 6"':''} data-tip="从 S₂ 到屏上该点的光程 r₂。"/>`;
   g+=`<circle cx="${scx+5}" cy="${py}" r="5" fill="${z.color||LIRED}" stroke="var(--surface)" stroke-width="1.2" data-tip="${esc(z.tip||'屏上观察点。')}"/>`;
   if(z.label)g+=`<rect x="${scx+8}" y="${py-11}" width="34" height="20" rx="6" fill="var(--surface)" opacity=".88"/>`+T(scx+16,py,z.label,'tm','start');
  }
 }
 if(it.waves){
  /* 沿两条选定光线的正弦相位示意；这不是实际纳米尺度。 */
  const py=it.waves.y,phase=it.waves.phase??0;
  const wavePath=(x1,y1,x2,y2,color,shift)=>{
   const pts=[],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,px=-uy,pyy=ux;
   for(let k=0;k<=90;k++){const q=k/90,xx=x1+dx*q,yy=y1+dy*q,off=10*Math.sin(2*Math.PI*(q*len/36-shift));pts.push([xx+px*off,yy+pyy*off])}
   return `<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" opacity=".82"/>`;
  };
  g+=wavePath(sx+12,sy1,scx+2,py,LIBLUE,phase);
  g+=wavePath(sx+12,sy2,scx+2,py,LIPURPLE,phase-(it.waves.ratio??0));
  g+=T((sx+scx)/2,y+h-24,'波形只表示相位关系；真实光波波长为几百纳米','ts');
 }
 /* 屏与条纹 */
 const pattern=it.pattern===false?'':liFringeSvg({x:scx,y:scrY,w:scrW,h:scrH,spacing:it.spacing??42,color,mode:it.mode||'mono',strips:150,clip:'lipat'});
 g+=`<rect x="${scx}" y="${scrY}" width="${scrW}" height="${scrH}" rx="5" fill="var(--sunk)" stroke="var(--border-strong)" data-tip="接收屏。条纹中心位置按 Δy=lλ/d 计算；画面统一放大。"/>${pattern}<rect x="${scx}" y="${scrY}" width="${scrW}" height="${scrH}" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 if(it.centerLine)g+=`<line x1="${sx+7}" y1="${cy}" x2="${scx+scrW}" y2="${cy}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="7 6" opacity=".65" data-tip="两缝连线中垂线，交屏于 P₀。"/>`;
 if(it.dimension){
  g+=`<line x1="${sx+23}" y1="${sy1}" x2="${sx+23}" y2="${sy2}" stroke="${LIORANGE}" stroke-width="2.2" data-tip="d：两条狭缝中心间距。"/>`;
  g+=T(sx+38,cy,'d','tm','start');
  g+=`<line x1="${sx+7}" y1="${y+h-32}" x2="${scx+scrW/2}" y2="${y+h-32}" stroke="${LIORANGE}" stroke-width="2.2" data-tip="l：双缝到屏的距离。"/>`;
  g+=T((sx+scx)/2,y+h-43,'l','tm');
 }
 if(it.note)g+=T(x+w/2,y+h-18,it.note,'ts');
 g+='</g>';return g;
});
registerType('liGeometry',(it,T,o,tp)=>{
 const x=45,y=58,w=590,h=420,cy=255,sx=185,scx=552,dpx=56,sy1=cy-dpx/2,sy2=cy+dpx/2,py=it.py??174;
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(x+w/2,y+24,it.title||'双缝干涉的几何关系','th');
 g+=`<line x1="${sx}" y1="92" x2="${sx}" y2="432" stroke="var(--border-emph)" stroke-width="9" data-tip="双缝所在挡板。"/>`;
 g+=`<circle cx="${sx}" cy="${sy1}" r="5" fill="${LIBLUE}"/><circle cx="${sx}" cy="${sy2}" r="5" fill="${LIPURPLE}"/>`;
 g+=T(sx-15,sy1,'S₁','tm','end')+T(sx-15,sy2,'S₂','tm','end');
 g+=`<line x1="${scx}" y1="90" x2="${scx}" y2="435" stroke="var(--border-emph)" stroke-width="7" data-tip="光屏。"/>`;
 g+=`<line x1="${sx}" y1="${cy}" x2="${scx}" y2="${cy}" stroke="#64748b" stroke-width="1.7" stroke-dasharray="7 6" data-tip="中垂线 OP₀，长度近似为双缝到屏的距离 l。"/>`;
 g+=`<circle cx="${scx}" cy="${cy}" r="5" fill="${LIRED}"/>`+T(scx+15,cy,'P₀','tm','start');
 if(it.showP!==false){
  g+=`<line x1="${sx}" y1="${sy1}" x2="${scx}" y2="${py}" stroke="${LIBLUE}" stroke-width="2.7" data-tip="r₁：P 到 S₁ 的距离。"/><line x1="${sx}" y1="${sy2}" x2="${scx}" y2="${py}" stroke="${LIPURPLE}" stroke-width="2.7" data-tip="r₂：P 到 S₂ 的距离。"/>`;
  g+=`<circle cx="${scx}" cy="${py}" r="6" fill="${LIORANGE}" stroke="var(--surface)"/>`+T(scx+15,py,'P','tm','start');
  g+=T(344,199,'r₁','tm')+T(344,239,'r₂','tm');
  g+=`<line x1="${scx+32}" y1="${cy}" x2="${scx+32}" y2="${py}" stroke="${LIORANGE}" stroke-width="2.3" data-tip="y：P 相对中心亮纹 P₀ 的距离。本图取 P₀ 上方为正方向。"/><path d="M${scx+32} ${py} L${scx+27} ${py+8} L${scx+37} ${py+8} Z" fill="${LIORANGE}"/>`+T(scx+44,(cy+py)/2,'y','tm','start');
 }
 if(it.stage>=1){
  g+=`<line x1="${sx+28}" y1="${sy1}" x2="${sx+28}" y2="${sy2}" stroke="${LIORANGE}" stroke-width="2.4"/>`+T(sx+40,cy,'d','tm','start');
  g+=`<line x1="${sx}" y1="466" x2="${scx}" y2="466" stroke="${LIORANGE}" stroke-width="2.4"/>`+T((sx+scx)/2,455,'l','tm');
 }
 if(it.stage>=2){
  const theta=Math.atan2(cy-py,scx-sx),ar=96,ax=sx+ar*Math.cos(theta),ay=cy-ar*Math.sin(theta),lx=sx+112*Math.cos(theta/2),ly=cy-112*Math.sin(theta/2);
  g+=`<path d="M${sx+ar} ${cy} A${ar} ${ar} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="${LIGREEN}" stroke-width="2.2" data-tip="θ：观察方向与中垂线的夹角。小角度时 sinθ≈tanθ。"/>`+T(lx,ly,'θ','tm','start');
  /* 放大画出教材中的近似直角三角形。P 在上方时 r₂ 较长；
     在较长光路 S₂P 上取 M，使 MP=S₁P，于是 S₂M=r₂−r₁。 */
  const zx=92,z1=360,z2=412,ang=25*Math.PI/180,ux=Math.cos(ang),uy=-Math.sin(ang),dd=z2-z1,delta=dd*Math.sin(ang),mx=zx+delta*ux,my=z2+delta*uy,ex=zx+70*ux,e1y=z1+70*uy,e2y=z2+70*uy;
  const bx1=mx-7*ux,by1=my-7*uy,bx2=bx1+7*uy,by2=by1-7*ux,bx3=mx+7*uy,by3=my-7*ux;
  const q=.72,t1x=zx+(ex-zx)*q,t1y=z1+(e1y-z1)*q,t2x=mx+(ex-mx)*q,t2y=my+(e2y-my)*q,tx=5*uy,ty=-5*ux;
  let thetaPts='';for(let k=0;k<=6;k++){const aa=(90-25*k/6)*Math.PI/180;thetaPts+=`${(zx+14*Math.cos(aa)).toFixed(1)},${(z1+14*Math.sin(aa)).toFixed(1)} `}
  const thetaLabX=zx+30,thetaLabY=z1+22;
  g+=`<rect x="70" y="307" width="188" height="132" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=T(164,326,'缝中区域放大（角度也夸大）','ts');
  g+=`<line x1="${zx}" y1="${z1}" x2="${zx}" y2="${z2}" stroke="#64748b" stroke-width="3" data-tip="两缝中心间距 d，是三角形 S₁S₂M 的一条边。"/>`+T(zx-9,(z1+z2)/2,'d','tiny','end');
  g+=`<line x1="${zx}" y1="${z1}" x2="${ex.toFixed(1)}" y2="${e1y.toFixed(1)}" stroke="${LIBLUE}" stroke-width="2.3" data-tip="较短光路 r₁ 的方向。远处两条光路近似平行。"/><line x1="${zx}" y1="${z2}" x2="${ex.toFixed(1)}" y2="${e2y.toFixed(1)}" stroke="${LIPURPLE}" stroke-width="2.3" data-tip="较长光路 r₂ 的方向。M 必须在这条较长光路上。"/>`;
  g+=`<line x1="${(t1x-tx).toFixed(1)}" y1="${(t1y-ty).toFixed(1)}" x2="${(t1x+tx).toFixed(1)}" y2="${(t1y+ty).toFixed(1)}" stroke="${LIGREEN}" stroke-width="1.8"/><line x1="${(t2x-tx).toFixed(1)}" y1="${(t2y-ty).toFixed(1)}" x2="${(t2x+tx).toFixed(1)}" y2="${(t2y+ty).toFixed(1)}" stroke="${LIGREEN}" stroke-width="1.8" data-tip="两道相同刻痕表示 MP=S₁P。"/>`;
  g+=`<circle cx="${zx}" cy="${z1}" r="4" fill="${LIBLUE}"/><circle cx="${zx}" cy="${z2}" r="4" fill="${LIPURPLE}"/>`;
  g+=T(zx-10,z1,'S₁','tiny','end')+T(zx-10,z2,'S₂','tiny','end');
  g+=`<line x1="${zx}" y1="${z1}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${LIGREEN}" stroke-width="2.5" data-tip="S₁M 近似与两条远处光路垂直，因此三角形 S₁S₂M 近似为直角三角形。"/>`;
  g+=`<polyline points="${thetaPts}" fill="none" stroke="${LIGREEN}" stroke-width="1.5"/><line x1="${zx+10}" y1="${z1+15}" x2="${thetaLabX-5}" y2="${thetaLabY-2}" stroke="${LIGREEN}" stroke-width="1.1"/>`+T(thetaLabX,thetaLabY,'θ','tiny','start');
  g+=`<line x1="${zx}" y1="${z2}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${LIORANGE}" stroke-width="4.2" data-tip="在较长光路 S₂P 上取 M，使 MP=S₁P；因此 S₂M=r₂−r₁≈d sinθ。"/>`;
  g+=`<polyline points="${bx1.toFixed(1)},${by1.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)} ${bx3.toFixed(1)},${by3.toFixed(1)}" fill="none" stroke="${LIGREEN}" stroke-width="1.4"/>`;
  g+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.4" fill="${LIORANGE}"/>`+T(mx+8,my+8,'M','tiny','start');
  g+=T(164,430,'取 MP=S₁P，橙色小段 S₂M=r₂−r₁','tiny');
 }
 if(it.formula){
  g+=`<rect x="272" y="382" width="270" height="64" rx="11" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=T(407,402,'r₂−r₁≈d sinθ，y≈l sinθ','tm');
  g+=T(407,426,'亮纹：d·y/l=nλ  ⇒  y=n lλ/d','th');
 }
 g+='</g>';return g;
});
registerType('liCompareColor',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="65" width="584" height="405" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,91,it.white?'白光：各色光的亮纹位置错开':'同一装置中：波长越短，条纹越密','th');
 const rows=it.white?[['白光',0,'white']]:[['红光 λ≈650 nm',44,'#ef4444'],['绿光 λ≈530 nm',34,'#22c55e'],['蓝光 λ≈470 nm',29,'#3b82f6']];
 rows.forEach((row,k)=>{
  const yy=120+k*(it.white?250:94),hh=it.white?220:72;
  g+=T(72,yy+hh/2,row[0],'tm','start');
  g+=liFringeSvg({x:190,y:yy,w:410,h:hh,spacing:row[1]||44,color:row[2],mode:row[2]==='white'?'white':'mono',strips:180,clip:'licmp'+k});
  g+=`<rect x="190" y="${yy}" width="410" height="${hh}" rx="5" fill="none" stroke="var(--border-strong)"/>`;
  if(!it.white)g+=T(600,yy+hh/2,`Δy∝λ`,'ts','end');
 });
 if(it.white){
  g+=T(340,384,'中央：各色光都加强，近似白色','tm');
  g+=T(340,410,'离开中央：红、绿、蓝亮纹间距不同，位置错开成彩色条纹','ts');
 }else g+=T(340,438,'l、d 相同；条纹间距与波长成正比','tm');
 g+='</g>';return g;
});
registerType('liColorWhiteCombo',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="62" width="584" height="414" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,87,'同一双缝装置：单色光间距 ∝ λ；白光各色条纹错开','th');
 const rows=[['红光 λ≈650 nm',48,'#ef4444'],['绿光 λ≈530 nm',39,'#22c55e'],['蓝光 λ≈470 nm',35,'#3b82f6']];
 rows.forEach((row,k)=>{
  const yy=105+k*58;
  g+=T(70,yy+22,row[0],'tiny','start');
  g+=liFringeSvg({x:190,y:yy,w:410,h:44,spacing:row[1],color:row[2],mode:'mono',strips:120,clip:'licombo'+k});
 });
 g+=T(72,302,'白光','tm','start');
 g+=liFringeSvg({x:190,y:282,w:410,h:104,spacing:42,mode:'white',strips:150,clip:'licombow'});
 g+=`<rect x="190" y="282" width="410" height="104" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 g+=T(340,412,'中央近似白色；同级亮纹中蓝、紫光更靠中央，红光更靠外','tm');
 g+=T(340,440,'红光 48 px、绿光 39 px、蓝光 35 px，条纹间距比例≈650:530:470','ts');
 g+='</g>';return g;
});
registerType('liMeasureHead',(it,T,o,tp)=>{
 const spacing=it.spacing??52,crossY=it.crossY??260,reading=it.reading??0;
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,82,it.title||'测量头：让分划板中心刻线对准亮纹中心','th');
 g+=liFringeSvg({x:75,y:108,w:310,h:300,spacing,color:it.color||LIRED,mode:'mono',strips:170,clip:'limeas'});
 g+=`<rect x="75" y="108" width="310" height="300" rx="6" fill="none" stroke="var(--border-strong)"/>`;
 g+=`<line x1="75" y1="${crossY}" x2="385" y2="${crossY}" stroke="${LIRED}" stroke-width="2.4" data-tip="分划板中心刻线。本页把条纹变化方向画成竖直方向，所以刻线水平、沿竖直方向移动。"/>`;
 g+=`<line x1="218" y1="108" x2="218" y2="408" stroke="${LIRED}" stroke-width="1.1" opacity=".4" data-tip="分划板十字线另一部分，用来帮助观察。"/>`;
 g+=T(90,126,'目镜中看到','ts','start');
 /* 手轮和读数 */
 const cx=505,cy=225,r=68,ang=-90+360*(reading%1);
 const rad=Math.PI/180,px=cx+r*.62*Math.cos(ang*rad),py=cy+r*.62*Math.sin(ang*rad);
 g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2" data-tip="手轮。转动时带动分划板移动。"/>`;
 for(let k=0;k<50;k++){
  const a=(-90+k*7.2)*rad,r1=k%5?58:53,x1=cx+r1*Math.cos(a),y1=cy+r1*Math.sin(a),x2=cx+65*Math.cos(a),y2=cy+65*Math.sin(a);
  g+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#64748b" stroke-width="${k%5?1:1.7}"/>`;
  if(k%10===0)g+=T(cx+44*Math.cos(a),cy+44*Math.sin(a),String(k),'tiny');
 }
 g+=`<line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${LIRED}" stroke-width="3" data-tip="手轮转动的相对位置示意。读数仍按固定标尺与手轮刻度共同读出。"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${LIRED}"/>`;
 g+=`<rect x="428" y="315" width="154" height="66" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 g+=T(505,338,'手轮读数','ts')+T(505,363,`${reading.toFixed(3)} mm`,'th');
 g+=T(340,443,it.note||'两次读数之差是两条亮纹间的总距离；还要除以间隔数才是 Δy','ts');
 g+='</g>';return g;
});
registerType('liFilm',(it,T,o,tp)=>{
 const wedge=it.kind==='wedge';
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,wedge?'用空气薄膜干涉检查平面':'肥皂膜前后两个面的反射光叠加','th');
 if(!wedge){
  /* 教材典型图景：竖直肥皂膜受重力影响，上薄下厚；同一高度厚度相同，条纹近似水平。 */
  g+=T(195,114,'侧视：竖直膜上薄下厚','tm');
  g+=`<path d="M190 126 L204 126 L218 318 L174 318 Z" fill="#38bdf833" stroke="#0284c7" stroke-width="1.8" data-tip="竖直肥皂膜截面。厚度被严重夸大；受重力影响，上部较薄、下部较厚。"/>`;
  g+=`<line x1="246" y1="145" x2="246" y2="207" stroke="#64748b" stroke-width="2.2"/><path d="M246 215 L241 203 L251 203 Z" fill="#64748b"/>`;
  g+=T(255,181,'重力','ts','start');
  g+=T(157,139,'前表面','tiny','end')+T(224,303,'后表面','tiny','start');
  g+=`<line x1="102" y1="190" x2="184" y2="190" stroke="#f59e0b" stroke-width="3" data-tip="近垂直射向薄膜的入射光。"/>`;
  g+=`<line x1="184" y1="190" x2="111" y2="181" stroke="${LIBLUE}" stroke-width="3" data-tip="前表面反射光。实际方向接近原路返回。"/>`;
  g+=`<line x1="184" y1="190" x2="208" y2="194" stroke="#f59e0b" stroke-width="2.2" opacity=".65" data-tip="进入薄膜的一部分光。"/>`;
  g+=`<line x1="208" y1="194" x2="112" y2="205" stroke="${LIPURPLE}" stroke-width="3" stroke-dasharray="7 5" data-tip="后表面反射光。两束反射光实际几乎同方向，这里分开画出以便看清。"/>`;
  g+=T(105,169,'近垂直入射','tiny','start');
  g+=T(105,224,'两束反射光（为看清而分开画）','tiny','start');
  g+=T(462,114,'正视：同一高度厚度相同','tm');
  g+=`<rect x="360" y="130" width="190" height="190" rx="8" fill="#111827" stroke="var(--border-strong)" data-tip="竖直肥皂膜正视图。受重力影响，厚度主要随高度变化，因此干涉条纹近似水平。"/>`;
  for(let k=0;k<9;k++){
   const yy=140+k*19,cc=['#8b5cf6','#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#3b82f6','#22c55e','#f59e0b'][k];
   g+=`<rect x="368" y="${yy}" width="174" height="11" rx="5" fill="${cc}" opacity="${.32+.5*Math.abs(Math.sin(k*.9+1))}"/>`;
  }
  g+=T(354,145,'上薄','tiny','end')+T(354,309,'下厚','tiny','end');
  g+=T(462,340,'条纹近似水平','ts');
  g+=T(340,430,'白光下不同颜色光的亮纹位置不同；膜厚随高度变化使彩色条纹错开','tm');
 }else{
  g+=`<line x1="120" y1="330" x2="560" y2="330" stroke="#64748b" stroke-width="7" data-tip="下方标准平面的上表面，是空气薄膜的一个反射面。"/>`;
  g+=`<line x1="145" y1="252" x2="555" y2="292" stroke="#0284c7" stroke-width="7" data-tip="上方透明平面的下表面，是空气薄膜的另一个反射面。中间夹角和膜厚都被夸大。"/>`;
  g+=`<line x1="145" y1="252" x2="555" y2="292" stroke="#38bdf8" stroke-width="2" opacity=".8"/>`;
  g+=T(164,239,'上方平面的下表面','tiny','start')+T(128,350,'下方标准平面的上表面','tiny','start')+T(478,315,'空气膜','tiny','start');
  for(let k=0;k<4;k++){
   const xx=220+k*75,sy=252+(xx-145)*40/410;
   g+=`<line x1="${xx}" y1="145" x2="${xx}" y2="${sy}" stroke="#f59e0b" stroke-width="2.6" data-tip="近垂直入射光。"/>`;
   g+=`<line x1="${xx}" y1="${sy}" x2="${xx-7}" y2="151" stroke="${LIBLUE}" stroke-width="2.4" data-tip="空气膜上表面（上方平面下表面）的反射光。"/>`;
   g+=`<line x1="${xx}" y1="${sy}" x2="${xx+3}" y2="330" stroke="#f59e0b" stroke-width="1.7" opacity=".55" data-tip="进入空气膜、到达下表面的一部分光。"/>`;
   g+=`<line x1="${xx+3}" y1="330" x2="${xx+9}" y2="154" stroke="${LIPURPLE}" stroke-width="2.2" stroke-dasharray="6 5" data-tip="空气膜下表面（标准平面上表面）的反射光。两束反射光实际几乎同方向，这里分开画出。"/>`;
  }
  g+=T(390,354,'俯视条纹示意：等厚线','ts');
  g+=`<rect x="170" y="364" width="340" height="35" rx="6" fill="#111827" stroke="var(--border-strong)" data-tip="劈形空气膜的厚度沿一个方向线性变化，等厚线形成近似等间距的直条纹；表面缺陷会使条纹弯曲。"/>`;
  for(let k=0;k<9;k++){
   const xx=190+k*35;
   g+=`<line x1="${xx}" y1="368" x2="${xx}" y2="395" stroke="${k%2?LIRED:'#f8fafc'}" stroke-width="6" opacity=".82"/>`;
  }
  g+=`<rect x="95" y="411" width="490" height="50" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=T(340,429,'同一条纹对应相同的空气膜厚度','tm');
  g+=T(340,449,'条纹形状或间距异常，可反映镜面或精密光学平面不平整','ts');
 }
 g+='</g>';return g;
});

const LIBLUE='#0284c7',LIPURPLE='#7c3aed',LIGREEN='#059669',LIRED='#dc2626',LIORANGE='#ea580c',LIGRAY='#64748b';
const liClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function liText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function liLine(lines,color=LIGRAY,width=2.4,tip='',dash=false){return{type:'liLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash}}
function liArr(x1,y1,x2,y2,color,label,tip,lx,ly){return{type:'liArrow',x1,y1,x2,y2,color,label,tip,lx,ly}}
function liCard(x,y,w,h,s,sub,tip){return{type:'liCard',x,y,w,h,s,sub,tip}}
function liRowsCard(x,y,w,rows,tip){return{type:'liCard',x,y,w,rows,tip}}
function liWipe(S,u,a=0,b=.2){Object.keys(S).forEach(id=>del(S,seg(u,a,b),id))}
function liRatioText(r){
 const n=Math.round(r);
 if(Math.abs(r-n)<1e-8)return String(n);
 const sign=r<0?'−':'',a=Math.abs(r),whole=Math.floor(a+1e-8);
 if(Math.abs(a-(whole+.5))<1e-8)return sign+(whole?String(whole)+'½':'½');
 return xf(r);
}
function liHexRgb(hex){
 const h=hex.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
}
function liFringeSvg(it){
 const x=it.x,y=it.y,w=it.w,h=it.h,spacing=Math.max(1e-6,it.spacing||40),cy=y+h/2,strips=it.strips||140,clip=it.clip||('lifringe'+Math.random().toString(36).slice(2));
 let g=`<defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath></defs><g clip-path="url(#${clip})">`;
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#020617" opacity=".92"/>`;
 for(let k=0;k<strips;k++){
  const yy=y+h*k/strips,hh=h/strips+.25,ym=yy+hh/2,dy=ym-cy;
  if(it.mode==='white'){
   const sr=spacing*650/550,sg=spacing,sb=spacing*470/550;
   const ir=Math.pow(Math.cos(Math.PI*dy/sr),2),ig=Math.pow(Math.cos(Math.PI*dy/sg),2),ib=Math.pow(Math.cos(Math.PI*dy/sb),2);
   const r=Math.round(28+215*ir),gg=Math.round(28+205*ig),b=Math.round(34+215*ib);
   g+=`<rect x="${x}" y="${yy.toFixed(2)}" width="${w}" height="${hh.toFixed(2)}" fill="rgb(${r},${gg},${b})" opacity=".92"/>`;
  }else{
   const inten=Math.pow(Math.cos(Math.PI*dy/spacing),2);
   g+=`<rect x="${x}" y="${yy.toFixed(2)}" width="${w}" height="${hh.toFixed(2)}" fill="${it.color||LIRED}" opacity="${(.035+.9*inten).toFixed(3)}"/>`;
  }
 }
 g+='</g>';
 g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="var(--border-strong)" data-tip="干涉条纹强度按 cos² 变化；亮纹中心间隔严格为 Δy。画面比例已放大。"/>`;
 return g;
}

chapter('1 · 从机械波干涉到光的双缝');
step(13,'肥皂膜和油膜的彩色条纹提示：光可能也会干涉。先把第三章机械波的结论搬过来——频率相同、相位差恒定、振动方向相同的两列波才能形成稳定干涉。杨氏双缝实验用一个单缝照亮两条很近的狭缝，让 S₁、S₂ 成为这样的相干光源。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'scene1',{type:'liSlitScene',apparatus:true,filter:true,lens:true,color:LIRED,spacing:43,title:'双缝干涉装置：屏上出现明暗相间条纹',note:'缝宽、缝距和光的波长都经过夸大；先看装置和现象',tip:'装置部件按教材实验示意图排列。'});
 add(S,seg(u,.2,.35),'coh1',liRowsCard(340,514,590,['相干条件：频率相同 · 相位差恒定 · 振动方向相同','与第三章机械波干涉的条件完全相同'],'这是衔接机械波与波动光学的关键。'));
 add(S,seg(u,.48,.68),'yang1',liText(340,38,'托马斯·杨 1801 年成功完成双缝干涉实验','th','教材说明：这有力证明了光是一种波。'));
});
step(13,'单色光照到双缝后，两条狭缝各自成为一个波源。由于它们来自同一条入射光，S₁、S₂ 的频率、相位和振动方向总保持相同。两列光波在挡板后重叠，一些位置加强，一些位置削弱，屏上形成明暗相间的条纹。',(S,u)=>{
 liWipe(S,u);
 const ph=seg(u,.1,.9)*2;
 add(S,seg(u,.03,.14),'scene2',{type:'liSlitScene',color:LIRED,spacing:43,title:'两条狭缝变成两个相干光源',waves:{y:255,ratio:0,phase:ph},centerLine:true,tip:'波形只用于表达相位同步，不是实际波长比例。'});
 add(S,seg(u,.18,.34),'s1c2',liText(214,183,'S₁：相干光源','tm','同一入射波前到达两条缝，使两缝出射光保持固定相位关系。'));
 add(S,seg(u,.28,.44),'s2c2',liText(214,339,'S₂：相干光源','tm','与 S₁ 频率相同、相位差恒定、振动方向相同。'));
 add(S,seg(u,.56,.8),'key2',liRowsCard(340,513,590,['关键不是“两条缝会发光”','而是两束光来自同一束光，相位关系能长期保持稳定'],'普通两个独立灯泡不能简单替代，因为相位差会随机快速变化。'));
 add(S,seg(u,.84,1),'scale2',liText(340,38,'波形已夸大：真实 λ 是 10⁻⁷ m 量级','ts','尺度说明在后面公式推导中很重要。'))});
step(13,'看屏中心 P₀。S₁、S₂ 到 P₀ 的路程相同，路程差 Δr=0。两列波同时以波峰或同时以波谷到达，相位仍然相同，叠加后振幅最大，所以 P₀ 出现亮条纹。这里的“亮”不是光变多了，而是两列光波在该处相互加强。',(S,u)=>{
 liWipe(S,u);
 const py=157;
 add(S,seg(u,.03,.13),'scene3',{type:'liSlitScene',color:LIRED,spacing:25,h:205,cy:157,screenY:94,screenH:126,pattern:true,title:'中心点 P₀：路程相同',rays:[{y:py,label:'P₀',tip:'中心亮纹。'}],centerLine:true,tip:'r₁ 与 r₂ 等长。'});
 add(S,seg(u,.16,.3),'r13',liText(340,116,'r₁ = r₂','th','从图中两条光路的长度关系看。'));
 add(S,seg(u,.28,.72),'phase3',{type:'liPhaseSum',x:73,y:285,w:534,h:195,ratio:0,time:seg(u,.28,.72)*1.2,tip:'两行分量波的峰谷完全对齐，绿色合振动振幅最大。'});
 add(S,seg(u,.74,.94),'rule3',liRowsCard(340,521,590,['Δr=0（半波长的偶数倍，含 0）→ 同相加强 → 亮纹','这里的“路程差”就是机械波干涉中的波程差；在空气中先按几何路程差理解'],'中心亮纹条件和术语桥接。'))});
step(13,'再看 P₀ 上方一点 P₁。若它到 S₂ 比到 S₁ 正好远半个波长，即 Δr=λ/2，那么一列波的波峰到达时，另一列波正好出现波谷。两列波反相，叠加后相互削弱；等振幅时合振动为零，这里出现暗条纹。',(S,u)=>{
 liWipe(S,u);
 const py=144.5;
 add(S,seg(u,.03,.13),'scene4',{type:'liSlitScene',color:LIRED,spacing:25,h:205,cy:157,screenY:94,screenH:126,title:'暗纹位置：路程差 λ/2',rays:[{y:py,label:'P₁',tip:'第一暗纹中心：在中央亮纹上方半个条纹间距处。'}],centerLine:true,tip:'第一暗纹中心严格在中央亮纹外 Δy/2 处。'});
 add(S,seg(u,.18,.34),'diff4',liText(340,113,'r₂ − r₁ = λ/2','th','半波长的 1 倍，是奇数倍。'));
 add(S,seg(u,.3,.74),'phase4',{type:'liPhaseSum',x:73,y:285,w:534,h:195,ratio:.5,time:seg(u,.3,.74)*1.2,tip:'两行分量波峰谷相对，绿色合振动为 0。'});
 add(S,seg(u,.76,.96),'note4',liCard(340,521,590,56,'反相削弱不是光“消失”','能量重新分布到其他亮纹区域；理想等振幅时该点合振动为零','避免常见误解。'))});
step(13,'把条件写全：当路程差等于 0、λ、2λ、3λ……也就是半波长的偶数倍时，两列光波同相加强，出现亮纹；当路程差等于 λ/2、3λ/2、5λ/2……也就是半波长的奇数倍时，两列光波反相削弱，出现暗纹。这个判据和机械波干涉完全相同。',(S,u)=>{
 liWipe(S,u);
 const rr=seg(u,.2,.55);
 add(S,seg(u,.04,.16),'table5',{type:'liTable',x:72,y:98,widths:[185,205,170],heads:['路程差 Δr','相位关系','屏上结果'],rows:[['0，λ，2λ，…','同相','亮纹'],['λ/2，3λ/2，…','反相','暗纹'],['其他值','既不完全同相也不完全反相','中间亮度']],tip:'稳定干涉的判定表。'});
 add(S,seg(u,.28,.52),'phase5',{type:'liPhaseSum',x:85,y:238,w:510,h:196,ratio:rr,time:.25,tip:'拖动导览进度可看到路程差从亮纹条件连续变到暗纹条件时，合振幅怎样变化。'});
 add(S,seg(u,.6,.82),'link5',liRowsCard(340,478,590,['与机械波干涉完全相同的判据','同步波源：nλ 加强；(2n+1)λ/2 减弱','这是波动光学对波的干涉的直接应用'],'术语刻意与第三章保持一致。'));
 add(S,seg(u,.84,1),'why5',liText(340,543,'下一步回答：为什么这些亮暗位置会排成近似等间距条纹？','tm','需要把路程差和屏上位置联系起来。'))});

chapter('2 · 条纹位置与 Δy=lλ/d');
step(13,'建立几何量。两条缝中心间距记作 d，双缝到屏的距离记作 l；屏上一点 P 相对中心 P₀ 的距离记作 y。两缝到 P 的路程分别为 r₁、r₂。光波长很小，d 通常也只有十分之几毫米，而 l 约一米，所以图中尺寸被严重夸大。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'geo6',{type:'liGeometry',stage:1,py:174,title:'先认清 d、l、y、r₁、r₂',tip:'几何关系和教材图4.3-4一致，只是把屏上坐标记作 y。'});
 add(S,seg(u,.82,1),'scale6',liCard(340,510,590,58,'真实尺度：λ≈10⁻⁷ m，d≈10⁻⁴ m，l≈1 m','画面中的波形和缝宽不是实际比例','这就是必须写清夸大尺度的原因。'))});
step(13,'在 P 到两缝的光路中，较长一段多出 r₂−r₁。由于 d 远远小于 l，可把缝中区域看成近似直角三角形，得到 r₂−r₁≈d sinθ。另一方面，P 的位置 y≈l sinθ（小角度时 tanθ≈sinθ）。消去 sinθ，就有 r₂−r₁≈d·y/l。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'geo7',{type:'liGeometry',stage:2,py:174,formula:true,title:'小角度近似：把路程差和屏上位置联系起来',tip:'教材推导：r₂−r₁=d sinθ，x=l tanθ≈l sinθ。'});
 add(S,seg(u,.2,.42),'small7',liRowsCard(340,514,590,['适用条件：d≪l，θ 很小','用弧度表示时 tanθ≈sinθ','这是近似公式，不是任意角度都严格成立'],'教材明确写出的小角条件。'));
 add(S,seg(u,.56,.82),'derive7',liText(340,38,'消去 sinθ：r₂−r₁≈d·y/l','th','把“路程差条件”转换为“屏上位置”。'))});
step(13,'把亮纹条件代入：d·y/l=nλ，所以亮纹中心在 y=n lλ/d，n=0,±1,±2,…。相邻两条亮纹或暗纹的中心间距都是 Δy=lλ/d。教材常把屏上坐标记作 x 并写 Δx=lλ/d；本页坐标记作 y，写法为 Δy=lλ/d，二者是同一个公式。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'scene8',{type:'liSlitScene',color:LIRED,spacing:46,h:380,cy:255,title:'亮纹中心：y=n lλ/d',dimension:true,centerLine:true,note:'屏上相邻亮纹中心距离按同一比例绘制',tip:'本页条纹中心位置严格按 Δy=lλ/d 的相对比例绘制。'});
 const ys=[[0,0],[46,1],[-46,-1],[92,2],[-92,-2]];
 ys.forEach((z,k)=>{add(S,seg(u,.2+k*.06,.32+k*.06),'ord8'+k,{type:'text',x:528,y:255+z[0],s:`n=${z[1]}`,c:'ts',a:'end',tip:'亮纹级次。中心亮纹 n=0。'})});
 add(S,seg(u,.45,.65),'dy8',{type:'liDouble',x1:592,y1:255,x2:592,y2:301,color:LIORANGE,label:'Δy',lx:582,ly:278,tip:'相邻两条亮纹或暗纹的中心间距。'});
 add(S,seg(u,.66,.9),'formula8',liRowsCard(340,512,590,['Δy = lλ/d','l、d、λ 必须使用统一单位','教材写 Δx=lλ/d；x、y 只是屏上坐标名称'],'本页核心公式。'));
 add(S,seg(u,.9,1),'proportional8',liText(340,38,'l 或 λ 变大 → 条纹变疏；d 变大 → 条纹变密','tm','比例关系要与公式一致。'))});
step(13,'公式说明条纹间距与波长成正比。用同一装置时，红光波长长，条纹间距大；蓝光波长短，条纹间距小。若用白光，中央路程差为 0，各种颜色都加强，中央亮纹近白；离开中央后，各色光亮纹位置不同，同一级中蓝、紫光更靠中央，红光更靠外，于是错开成彩色条纹。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'cmp9',{type:'liColorWhiteCombo',tip:'上方三种单色光的条纹间距按波长比例绘制；下方为白光叠加的简化图。'});
 add(S,seg(u,.3,.55),'redblue9',liText(340,507,'λ红 > λ绿 > λ蓝  ⇒  Δy红 > Δy绿 > Δy蓝','th','教材：黄光条纹间距比红光小，蓝光更小。'));
 add(S,seg(u,.68,.94),'whitecap9',liText(340,535,'白光中央近白，外侧出现彩色条纹','th','这是肥皂膜、油膜彩色的入门图像。'))});

chapter('3 · 用双缝干涉测量光的波长');
step(13,'把公式变形为 λ=dΔy/l，就能反过来测波长。实验装置中，光源经透镜、滤光片照亮单缝，单缝再照亮双缝；双缝出射光在遮光筒内干涉，条纹出现在毛玻璃屏上。d 已知，l 用刻度尺测，Δy 用测量头测。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'scene10',{type:'liSlitScene',apparatus:true,filter:true,lens:true,color:'#22c55e',spacing:38,title:'实验装置：测 l、d、Δy，计算 λ',dimension:true,note:'透镜使射向单缝的光更集中；滤光片提供单色光',tip:'按教材图4.4-1 的实验思路绘制。'});
 const labels=[['滤光片',156,326],['双缝',236,350],['毛玻璃屏',571,344]];
 labels.forEach((z,k)=>add(S,seg(u,.22+k*.08,.34+k*.08),'lab10'+k,liText(z[1],z[2],z[0],'tm','教材实验装置部件。')));
 add(S,seg(u,.58,.84),'lambda10',liRowsCard(340,513,590,['λ = dΔy/l','d 已知；l 用刻度尺测；Δy 用测量头测','这就是实验思路'],'由 Δy=lλ/d 变形得到。'));
 add(S,seg(u,.86,1),'align10',liText(340,38,'安装时要让单缝与双缝相互平行，缝的中点尽量在遮光筒轴线上','ts','教材实验调整要求。'))});
step(13,'测量头由分划板、目镜、手轮等构成。转动手轮，分划板移动；让中心刻线与某条亮纹中心对齐，记下手轮读数。再同方向转动手轮，对准另一条亮纹中心，两次读数之差就是这两条亮纹间的距离。为了减小误差，通常测 n 条亮纹间的总距离 a，再用 Δy=a/(n−1)。',(S,u)=>{
 liWipe(S,u);
 const q=seg(u,.08,.62),cy=120+230*q,reading=2.333+(15.376-2.333)*q;
 add(S,seg(u,.03,.13),'meas11',{type:'liMeasureHead',spacing:46,crossY:cy,reading,color:'#22c55e',title:'转动测量头，对准第 1 条到第 6 条亮纹',tip:'模拟测量头的分划板和手轮读数。'});
 add(S,seg(u,.66,.88),'average11',liRowsCard(340,514,590,['测 n 条亮纹间的距离 a','相邻间距：Δy = a/(n−1)','n 条亮纹之间只有 n−1 个间隔'],'这是本实验最常错的计数。'));
 add(S,seg(u,.9,1),'whyavg11',liText(340,38,'取多条条纹平均是为了减小测量误差','tm','教材练习也专门考查这一点。'))});
step(13,'用教材练习的数值完整算一遍：d=0.3 mm，l=1.2 m。测量头对准第 1 条亮纹时读数 2.333 mm，对准第 6 条亮纹时读数 15.376 mm。两条读数差是 5 个相邻间距，因此 Δy=(15.376−2.333)/(6−1)=2.609 mm。代入 λ=dΔy/l，得 λ=6.52×10⁻⁷ m=652 nm。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.14),'table12',{type:'liTable',x:88,y:85,widths:[180,180,180],heads:['已知量','数值','单位换算'],rows:[['双缝间距 d','0.3 mm','3.0×10⁻⁴ m'],['缝屏距离 l','1.2 m','1.2 m'],['第1条读数','2.333 mm','测量头示数'],['第6条读数','15.376 mm','测量头示数']],tip:'教材练习与应用第3题数据。'});
 add(S,seg(u,.22,.42),'a12',liRowsCard(340,306,560,['a=15.376−2.333=13.043 mm','第1条到第6条共有 5 个间隔'],'不能把 a 除以 6。'));
 add(S,seg(u,.46,.64),'dx12',liText(340,358,'Δy=a/(6−1)=13.043/5=2.609 mm','th','与配套教材答案一致。'));
 add(S,seg(u,.66,.86),'lam12',liRowsCard(340,444,590,['λ=dΔy/l','=(3.0×10⁻⁴×2.609×10⁻³)/1.2 m','=6.52×10⁻⁷ m = 652 nm'],'数值经教材配套答案核对。'));
 add(S,seg(u,.88,1),'unit12',liText(340,532,'毫米、米、纳米要先统一成同一种长度单位再代入','ts','计算中小数值不能四舍五入成 0。'))});

chapter('4 · 薄膜干涉与应用');
step(13,'肥皂膜前后两个面都会反射光，两束反射光叠加形成薄膜干涉；厚度不同使路程差不同，白光下各色条纹错开成彩色。技术上也可利用薄膜干涉检查镜面或精密光学平面的平滑度：同一条纹对应相同膜厚，表面有缺陷时条纹形状会异常。',(S,u)=>{
 liWipe(S,u);
 add(S,seg(u,.03,.13),'film13',{type:'liFilm',tip:'薄膜截面、反射光和彩色条纹均为夸大示意图。'});
 add(S,seg(u,.15,.3),'reflect13',liText(340,38,'前表面反射光 + 后表面反射光','th','两束光来自同一入射光，能形成相干叠加。'));
 add(S,seg(u,.28,.46),'thick13',liRowsCard(340,513,590,['厚度不同 → 路程差不同 → 明暗位置不同','教材本节只要求定性理解','未展开半波损失和折射率的定量修正'],'严格定量属于后续内容，页面不越界。'));
 del(S,seg(u,.5,.62),'film13');del(S,seg(u,.5,.62),'reflect13');del(S,seg(u,.5,.62),'thick13');
 add(S,seg(u,.56,.68),'film14',{type:'liFilm',kind:'wedge',tip:'劈形空气薄膜和被检平面均为夸大示意。'});
 add(S,seg(u,.7,.86),'flat14',liText(340,38,'同一条纹对应相同膜厚；条纹异常可反映表面不平整','th','教材列举的薄膜干涉技术应用。'));
 add(S,seg(u,.86,1),'end14',liText(340,532,'回顾主线：亮暗看路程差，条纹间距 Δy=lλ/d；到实验台核对 652 nm 例题','tm','动手验证比例关系和读数方法。'))});

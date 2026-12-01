/* 实验台：反射、折射与衍射。衍射使用与导览相同的惠更斯包络概念图；角 i、r 均从法线量起。 */
let rrxT=0,rrxPlaying=true,rrxLastTs=null,rrxMode='diffraction';
const rrxC=(v,a,b)=>Math.max(a,Math.min(b,v));
function rrxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function rrxLine(pts,color,width=2.5,tip='',dash=false,opacity=1){
 return `<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 6"':''}${opacity<1?` opacity="${opacity}"`:''} data-tip="${esc(tip)}"/>`;
}
function rrxArrow(x1,y1,x2,y2,color,tip,label='',lx=12,ly=0){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="7" stroke-linecap="round" opacity=".8"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.8" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}</g>`;
}
function rrxInputs(){
 return {
  slit:+$('rrSlit').value,
  lambda:+$('rrLambda').value,
  angle:+$('rrAngle').value,
  ratio:+$('rrRatio').value
 };
}
function rrxOutputs(d){
 $('orrslit').textContent=xf(d.slit);
 $('orrlambda').textContent=xf(d.lambda);
 $('orrangle').textContent=xf(d.angle)+'°';
 $('orrratio').textContent=d.ratio.toFixed(2);
 const use={
  rrSlit:rrxMode==='diffraction',rrLambda:rrxMode==='diffraction',
  rrAngle:rrxMode!=='diffraction',rrRatio:rrxMode==='refraction'
 };
 Object.entries(use).forEach(([id,on])=>{
  const el=$(id);el.disabled=!on;el.closest('.ctl').style.opacity=on?1:.42;
 });
}
function rrxDegree(d){
 const q=d.lambda/d.slit;
 if(q>=1.2)return '很明显：λ 大于 d，透过能量可能较弱';
 if(q>=.65)return '较明显：λ 与 d 相差不多或更大';
 if(q>=.35)return '中等：边缘弯曲容易看到';
 if(q>=.15)return '较弱：直线穿过为主';
 return '很不明显：几乎直线穿过';
}
function rrxDiffraction(d){
 const ratio=d.slit/d.lambda,inv=d.lambda/d.slit;
 let g=xText(340,24,'俯视水波槽：平面波通过狭缝','th','middle','蓝色线表示同一相位的波面。');
 g+=rrDiffractionSVG({x:35,y:42,w:610,h:365,slit:d.slit,lambda:d.lambda,time:rrxT,speed:44,shadow:ratio>1.6,rays:true,apertureLabel:true},xText);
 const bx=120,by=455,scale=1.7;
 g+=xText(340,432,'尺寸对比（同一尺度）','tm','middle','线段长度直接比较 d 与 λ。');
 g+=`<line x1="${bx}" y1="${by}" x2="${bx+d.slit*scale}" y2="${by}" stroke="${RRPURPLE}" stroke-width="8" stroke-linecap="round" data-tip="缝宽 d=${xf(d.slit)} 个页面单位。"/>`;
 g+=xText(bx+d.slit*scale/2,by+22,`缝宽 d = ${xf(d.slit)}`,'tm','middle','挡板中间开口的宽度。');
 g+=`<line x1="${bx}" y1="${by+43}" x2="${bx+d.lambda*scale}" y2="${by+43}" stroke="${RRBLUE}" stroke-width="8" stroke-linecap="round" data-tip="波长 λ=${xf(d.lambda)} 个页面单位。"/>`;
 g+=xText(bx+d.lambda*scale/2,by+65,`波长 λ = ${xf(d.lambda)}`,'tm','middle','相邻波面间距。');
 g+=xText(520,470,`d/λ = ${xf(ratio)}`,'th','middle','缝宽与波长的比值。');
 g+=xText(520,497,rrxDegree(d),'tm','middle','由相对大小判断衍射明显程度。');
 return g;
}
function rrxReflection(d){
 const i=d.angle,alpha=90-i,cx=340,wall=292,lam=84,shift=(rrxT*48)%lam;
 let g=xText(340,24,'平面波在挡板处反射','th','middle','入射角和反射角都从法线量起。');
 g+=`<rect x="45" y="45" width="590" height="365" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rrPlaneLines(75,65,605,wall-5,alpha,lam,shift).forEach(p=>{g+=rrxLine(p,RRBLUE,2.8,'入射波波面。',false,.42)});
 rrPlaneLines(75,65,605,wall-5,-alpha,lam,shift).forEach(p=>{g+=rrxLine(p,RRGREEN,2.8,'反射波波面。',false,.42)});
 g+=`<line x1="70" y1="${wall}" x2="610" y2="${wall}" stroke="${RRGRAY}" stroke-width="9" stroke-linecap="round" data-tip="挡板或界面。"/>`;
 const ux=Math.cos(alpha*Math.PI/180),uy=Math.sin(alpha*Math.PI/180);
 g+=rrxArrow(cx-128*ux,wall-128*uy,cx,wall,RRBLUE,'入射波线垂直于入射波面。','');
 g+=rrxArrow(cx,wall,cx+128*ux,wall-128*uy,RRGREEN,'反射波线垂直于反射波面。','');
 g+=rrxLine([[cx,wall],[cx,82]],RRGRAY,2.2,'法线。',true);
 g+=xText(238,218,'入射波线','tm','middle','蓝色箭头为入射波线。');
 g+=xText(452,218,'反射波线','tm','middle','绿色箭头为反射波线。');
 g+=rrxLine(rrArcPts(cx,wall,48,270-i,270),RRPURPLE,2.5,'入射角 i。');
 g+=rrxLine(rrArcPts(cx,wall,48,270,270+i),RRPURPLE,2.5,'反射角 i′。');
 g+=xText(cx,145,`i = ${xf(i)}°`,'tm','middle','入射角。');
 g+=xText(cx+72,145,`i′ = ${xf(i)}°`,'tm','middle','反射角等于入射角。');
 g+=xText(340,365,'反射线、法线与入射线共面；二线分居法线两侧','tm','middle','波的反射定律。');
 g+=xText(340,440,'反射发生在同一介质中：速率不变，波长不变','tm','middle','所以惠更斯子波半径相同。');
 g+=xText(340,474,'蓝色波面向挡板推进，绿色波面离开挡板','tm','middle','颜色只用于区分两列波。');
 return g;
}
function rrxRefraction(d){
 const i=d.angle,sn=Math.sin(i*Math.PI/180),r=Math.asin(rrxC(d.ratio*sn,0,1))*180/Math.PI;
 const yint=245,lam1=58,spacing=lam1/Math.max(.2,sn),shift=(rrxT*42)%spacing;
 let g=xText(340,24,'平面波穿过两种介质的分界面','th','middle','v₂/v₁<1 时，折射角小于入射角；v₂/v₁=1 时不偏折。');
 g+=`<rect x="45" y="45" width="590" height="365" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<rect x="58" y="58" width="564" height="187" fill="#0284c720" data-tip="介质1：波速 v₁。"/><rect x="58" y="${yint}" width="564" height="152" fill="#d9770624" data-tip="介质2：波速 v₂。"/>`;
 const ui=i*Math.PI/180,ur=r*Math.PI/180;
 let waves='';
 for(let n=-3;n<6;n++){
  const x0=340+n*spacing+shift;
  if(x0<62||x0>620)continue;
  const pTop=[x0+126*Math.cos(ui),yint-126*Math.sin(ui)];
  const pBot=[x0-108*Math.cos(ur),yint+108*Math.sin(ur)];
  waves+=rrxLine([pTop,[x0,yint],pBot],RRBLUE,2.9,'穿过界面的同一列波面。间距在介质2中变短。');
 }
 g+=`<clipPath id="rrxRefractClip"><rect x="55" y="55" width="570" height="350" rx="12"/></clipPath><g clip-path="url(#rrxRefractClip)">${waves}</g>`;
 g+=`<line x1="58" y1="${yint}" x2="622" y2="${yint}" stroke="${RRGRAY}" stroke-width="3" data-tip="两种介质的分界面。"/><rect x="45" y="45" width="590" height="365" rx="14" fill="none" stroke="var(--border-strong)"/>`;
 const a1=(90-i)*Math.PI/180,a2=(90-r)*Math.PI/180,u1=[Math.cos(a1),Math.sin(a1)],u2=[Math.cos(a2),Math.sin(a2)];
 const P=[340,yint];
 g+=rrxArrow(P[0]-118*u1[0],P[1]-118*u1[1],P[0],P[1],RRORANGE,'入射波线垂直于介质1中的波面。','');
 g+=rrxArrow(P[0],P[1],P[0]+118*u2[0],P[1]+118*u2[1],RRGREEN,'折射波线垂直于介质2中的波面。','');
 g+=rrxLine([[P[0],90],[P[0],390]],RRGRAY,2.1,'法线。',true);
 g+=rrxLine(rrArcPts(P[0],P[1],43,270-i,270),RRPURPLE,2.4,'入射角 i。');
 g+=rrxLine(rrArcPts(P[0],P[1],43,90-r,90),RRPURPLE,2.4,'折射角 r。');
 g+=xText(142,84,`介质1：v₁ · λ₁`,'tm','middle','深水区可近似看成波速较大的介质。');
 g+=xText(142,382,`介质2：v₂=${xf(d.ratio)}v₁ · λ₂=${xf(d.ratio)}λ₁`,'tm','middle','频率不变，波长与波速成正比。');
 g+=xText(238,142,'入射波线','tm','middle','橙色箭头为入射波线。');
 g+=xText(445,365,'折射波线','tm','middle','绿色箭头为折射波线。');
 g+=xText(340,440,`i=${xf(i)}° · r=${xf(r)}°`,'tm','middle','折射角由 sin i/sin r=v₁/v₂ 计算。');
 g+=xText(340,474,`sin i/sin r = ${xf(sn/Math.sin(ur))}，v₁/v₂ = ${xf(1/d.ratio)}`,'th','middle','两者应相等；微小差异只来自显示舍入。');
 return g;
}
function rrxRender(){
 if(!$('xscene'))return;
 const d=rrxInputs();rrxOutputs(d);
 let g='',metrics=[];
 if(rrxMode==='diffraction'){
  g=rrxDiffraction(d);
  const ratio=d.slit/d.lambda;
  metrics=[
   rrxMetric('缝宽 d / 波长 λ',xf(ratio),'判断明显程度的关键比值。d 与 λ 相差不多或 d<λ 时明显。'),
   rrxMetric('波长 λ / 缝宽 d',xf(d.lambda/d.slit),'教材照片中用波长占缝宽的比例进行比较。'),
   rrxMetric('衍射明显程度',rrxDegree(d),'按 λ/d 连续变化的趋势作粗略定性判断；教材没有给出精确临界值。'),
   rrxMetric('缝后波面形状',ratio>1.3?'中间较平直，边缘弯曲':'接近半圆形','缝宽越小（相对波长），越像一个点状子波源。')
  ];
 }else if(rrxMode==='reflection'){
  g=rrxReflection(d);
  metrics=[
   rrxMetric('入射角 i',xf(d.angle)+'°','入射波线与法线的夹角。'),
   rrxMetric('反射角 i′',xf(d.angle)+'°','反射角等于入射角。'),
   rrxMetric('速率与波长','不变','反射仍在同一种介质中传播。'),
   rrxMetric('位置关系','分居法线两侧','反射线、法线与入射线在同一平面内。')
  ];
 }else{
  g=rrxRefraction(d);
  const sn=Math.sin(d.angle*Math.PI/180),r=Math.asin(rrxC(d.ratio*sn,0,1))*180/Math.PI;
  metrics=[
   rrxMetric('入射角 i → 折射角 r',`${xf(d.angle)}° → ${xf(r)}°`,'由 sin i/sin r=v₁/v₂ 计算。'),
   rrxMetric('速度比 v₂/v₁',xf(d.ratio),'本实验台只讨论进入较慢介质的情形。'),
   rrxMetric('sin i/sin r',xf(sn/Math.sin(r*Math.PI/180)),'应与 v₁/v₂ 相等。'),
   rrxMetric('波长比 λ₂/λ₁',xf(d.ratio),'频率不变，λ=v/f，所以波长比等于速度比。')
  ];
 }
 $('xscene').innerHTML=g;
 $('readout').innerHTML=metrics.join('');
}
function rrxReset(){rrxT=0;rrxRender()}
function rrxSetPlaying(p){rrxPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function rrxSetMode(m){rrxMode=m;document.querySelectorAll('[data-rrmode]').forEach(b=>b.classList.toggle('on',b.dataset.rrmode===m));rrxRender()}
function initExplorer(){
 ['rrSlit','rrLambda','rrAngle','rrRatio'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',rrxRender)});
 document.querySelectorAll('[data-rrmode]').forEach(b=>b.onclick=()=>rrxSetMode(b.dataset.rrmode));
 $('xplay').onclick=()=>rrxSetPlaying(!rrxPlaying);
 $('xreset').onclick=rrxReset;
 rrxRender();
 const loop=ts=>{if(rrxLastTs==null)rrxLastTs=ts;const dt=Math.min(.05,(ts-rrxLastTs)/1000);rrxLastTs=ts;if(rrxPlaying&&!document.hidden)rrxT+=dt;rrxRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

/* 实验台：振幅、质量、劲度系数对回复力与能量的影响。小球位置、力箭头、速度箭头和能量柱条由同一相位逐帧计算。 */
let seTPhase=0,seTPlaying=true,seTLastTs=null;
const SEX_BLUE='#0284c7',SEX_GREEN='#059669',SEX_PURPLE='#7c3aed',SEX_RED='#dc2626',SEX_GRAY='#64748b',SEX_AMBER='#d97706';
const SE_SLOW=4;
function seClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function seMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function seInputs(){
 return{
  Acm:+$('seA').value,
  m:+$('seM').value,
  k:+$('seK').value
 };
}
function seSpringH(x1,y,x2,color=SEX_GRAY){
 const n=6,lead=12,len=Math.max(18,x2-x1-2*lead),pts=[[x1,y],[x1+lead,y]];
 for(let i=0;i<=56;i++){const q=i/56;pts.push([x1+lead+len*q,y+Math.sin(q*n*Math.PI*2)*11])}
 pts.push([x2-lead,y],[x2,y]);
 return `<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" data-tip="轻质弹簧始终连接固定端和小球。"/>`;
}
function seArrowXY(x1,y1,x2,y2,color,label,tip,width=3){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 const lx=x2+(ux>=0?12:-12),ly=y2-8;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(lx,ly,label,'tm',ux>=0?'start':'end',tip):''}</g>`;
}
function seOutputs(){
 const{Acm,m,k}=seInputs();
 $('seOA').textContent=fmt(Acm,'cm');
 $('seOM').textContent=fmt(m,'kg');
 $('seOK').textContent=fmt(k,'N/m');
}
function seBarLabel(x,y,s,anchor,tip){
 return xText(x,y,s,'tiny',anchor,tip);
}
function seRender(){
 if(!$('xscene'))return;
 const{Acm,m,k}=seInputs(),A=Acm/100,omega=Math.sqrt(k/m);
 let cs=Math.cos(seTPhase),sn=Math.sin(seTPhase);
 if(Math.abs(cs)<1e-12)cs=0;if(Math.abs(sn)<1e-12)sn=0;
 const x=A*cs,v=-A*omega*sn,F=-k*x;
 const ep=.5*k*x*x,ek=.5*m*v*v,E=.5*k*A*A,T=2*Math.PI/omega;
 seOutputs();
 const cx=245,y=178,posScale=8,Apx=Acm*posScale,xp=cx+(x*100)*posScale,r=17;
 let g='';
 g+=xText(340,22,'弹簧振子的回复力与能量','th','middle','小球位置、回复力、速度和能量柱条使用同一个相位同步计算。');
 g+=xText(245,48,'振子与力','tm','middle','向右为位移正方向；红色为回复力，绿色为速度。');
 /* 水平弹簧振子 */
 g+=`<line x1="66" y1="${y}" x2="424" y2="${y}" stroke="${SEX_GRAY}" stroke-width="3" stroke-linecap="round" data-tip="光滑的杆只起导向作用，理想模型忽略摩擦。"/>`;
 g+=`<line x1="76" y1="${y-52}" x2="76" y2="${y+52}" stroke="${SEX_GRAY}" stroke-width="4" stroke-linecap="round" data-tip="弹簧左端固定。"/>`;
 for(let yy=-40;yy<=40;yy+=16)g+=`<line x1="68" y1="${y+yy}" x2="76" y2="${y+yy-8}" stroke="${SEX_GRAY}" stroke-width="2"/>`;
 g+=`<line x1="${cx}" y1="${y-68}" x2="${cx}" y2="${y+76}" stroke="${SEX_BLUE}" stroke-width="1.8" stroke-dasharray="7 6" data-tip="蓝色虚线穿过平衡位置 O。"/>`;
 g+=`<line x1="${cx-Apx}" y1="${y-54}" x2="${cx-Apx}" y2="${y+54}" stroke="${SEX_PURPLE}" stroke-width="1.4" stroke-dasharray="4 6" opacity=".7" data-tip="负向最大位移 −A。"/>`;
 g+=`<line x1="${cx+Apx}" y1="${y-54}" x2="${cx+Apx}" y2="${y+54}" stroke="${SEX_PURPLE}" stroke-width="1.4" stroke-dasharray="4 6" opacity=".7" data-tip="正向最大位移 +A。"/>`;
 g+=seSpringH(76,y,xp-r);
 g+=`<circle cx="${xp}" cy="${y}" r="${r}" fill="${SEX_AMBER}" stroke="var(--border-strong)" stroke-width="1.3" data-tip="小球。它的位置、力箭头和右侧能量柱条严格同步。"/>`;
 g+=xText(cx,y+66,'O','tm','middle','平衡位置。');
 g+=xText(cx+Apx,y+66,'+A','tiny','middle','正向最大位移。');
 g+=xText(cx-Apx,y+66,'−A','tiny','middle','负向最大位移。');
 /* 位移、力、速度箭头 */
 if(Math.abs(x*100)>.0001){
  g+=seArrowXY(cx,y+48,xp,y+48,SEX_BLUE,'x','蓝色箭头表示相对平衡位置的位移 x。',2.4);
 }else{
  g+=xText(cx+30,y+48,'x=0','tiny','start','经过平衡位置时位移为零。');
 }
 const Fscale=4,flen=Math.abs(F)*Fscale;
 if(flen>.8){
  const dir=F>0?1:-1;
  g+=seArrowXY(xp,y-r,xp+dir*flen,y-r,SEX_RED,'F','回复力起点在小球上，方向始终指向平衡位置；长度按同一比例表示力大小。',3.4);
 }else{
  g+=xText(xp,y-45,'F = 0','tm','middle','经过平衡位置时回复力为零。');
 }
 const Vscale=24,vlen=Math.abs(v)*Vscale;
 if(vlen>.8){
  const dir=v>0?1:-1;
  g+=seArrowXY(xp,y+r,xp+dir*vlen,y+r,SEX_GREEN,'v','速度箭头方向表示运动方向，长度按同一比例表示速率。',3);
 }
 /* 能量柱条：固定 1 J 比例尺 */
 const bx=478,base=345,bw=34,gap=30,scale=170,maxJ=1,eh=maxJ*scale,bx2=bx+bw+gap;
 const ekH=ek*scale,epH=ep*scale,EH=E*scale;
 g+=xText(bx+bw+gap/2,48,'能量柱条 · 固定 1 J 标尺','tm','middle','绿色为动能，紫色为弹性势能，橙色线为总机械能。');
 g+=`<rect x="${bx-44}" y="${base-eh-22}" width="${2*bw+gap+78}" height="${eh+66}" rx="12" fill="var(--surface1)" opacity=".34"/>`;
 for(const f of [0,.25,.5,.75,1]){
  const yy=base-eh*f;
  g+=`<line x1="${bx-10}" y1="${yy}" x2="${bx2+bw+10}" y2="${yy}" stroke="${SEX_GRAY}" stroke-width="${f===0?2:1}"${f===0?'':' stroke-dasharray="3 5"'} opacity="${f===0?1:.5}"/>`;
  if(f>0)g+=xText(bx-15,yy,xf(maxJ*f),'tiny','end',`能量标尺 ${xf(maxJ*f)} J。`);
 }
 g+=`<rect x="${bx}" y="${base-ekH}" width="${bw}" height="${ekH}" rx="4" fill="${SEX_GREEN}" data-tip="动能 Ek=½mv²。柱高按固定能量比例尺绘制。"/>`;
 g+=`<rect x="${bx2}" y="${base-epH}" width="${bw}" height="${epH}" rx="4" fill="${SEX_PURPLE}" data-tip="弹性势能 Ep=½kx²。柱高按固定能量比例尺绘制。"/>`;
 g+=`<line x1="${bx-8}" y1="${base-EH}" x2="${bx2+bw+8}" y2="${base-EH}" stroke="${SEX_AMBER}" stroke-width="3.2" stroke-linecap="round" data-tip="橙色线高度是总机械能 E=Ek+Ep=½kA²。理想模型中同一组参数下它保持不动。"/>`;
 g+=`<line x1="${bx-8}" y1="${base-EH-5}" x2="${bx-8}" y2="${base-EH+5}" stroke="${SEX_AMBER}" stroke-width="2"/><line x1="${bx2+bw+8}" y1="${base-EH-5}" x2="${bx2+bw+8}" y2="${base-EH+5}" stroke="${SEX_AMBER}" stroke-width="2"/>`;
 const avoidScaleTick=y=>{
  for(const f of [.25,.5,.75,1])if(Math.abs(y-(base-eh*f))<10)return y+12;
  return y;
 };
 const ekMid=avoidScaleTick(base-Math.max(ekH/2,12)),epMid=avoidScaleTick(base-Math.max(epH/2,12));
 g+=seBarLabel(bx-5,ekMid,fmt(ek,'J'),'end','当前动能数值。');
 g+=seBarLabel(bx2+bw+5,epMid,fmt(ep,'J'),'start','当前弹性势能数值。');
 g+=xText(bx+bw/2,base+18,'动能','ts','middle','动能 Ek。');
 g+=xText(bx2+bw/2,base+18,'势能','ts','middle','弹性势能 Ep。');
 g+=xText(bx+bw+gap/2,base-EH-12,'E '+fmt(E,'J'),'ts','middle','总机械能。');
 g+=xText(340,392,'Ep = ½kx²     Ek = ½mv²     E = Ek + Ep = ½kA²','tm','middle','理想弹簧振子的能量关系。');
 const posRatio=Math.abs(x)/A,stateText=posRatio>.999?'最大位移处':posRatio>.98?'最大位移附近':posRatio<.001?'平衡位置处':posRatio<.04?'平衡位置附近':'中间位置';
 g+=xText(340,414,'当前状态：'+stateText,'ts','middle','根据位移占振幅的比例判断。');
 $('xscene').innerHTML=g;
 const sum=ek+ep,diff=Math.abs(sum-E);
 $('readout').innerHTML=[
  seMetric('位移 x',fmt(x,'m'),'正号表示小球在平衡位置右侧。'),
  seMetric('回复力 F',fmt(F,'N'),'按 F=−kx 计算；负号表示与位移方向相反、指向平衡位置。'),
  seMetric('速度 v',fmt(v,'m/s'),'正号表示向右运动，负号表示向左运动。'),
  seMetric('动能 Ek',fmt(ek,'J'),'按 Ek=½mv² 计算。'),
  seMetric('弹性势能 Ep',fmt(ep,'J'),'按 Ep=½kx² 计算。'),
  seMetric('总机械能 E',fmt(E,'J'),'按 E=½kA² 计算；同一组 k、A 下保持不变。'),
  seMetric('Ek + Ep',fmt(sum,'J'),diff<1e-10?'与 E 一致，机械能守恒。':'与 E 有数值误差。'),
  seMetric('周期 T',fmt(T,'s'),'理想弹簧振子模型 T=2π√(m/k)。动画统一慢放，读数按模型瞬时计算。'),
  seMetric('E/A² 检验',fmt(E/(A*A),'N/m'),'同一 k 下 E 与 A² 成正比，因此 E/A²=k/2；1 J/m²=1 N/m。')
 ].join('');
}
function seSetPlaying(p){seTPlaying=p;$('sePlay').textContent=p?'❚❚ 暂停':'▶ 继续';$('sePlay').classList.toggle('on',p)}
function seStopAt(phase){seTPhase=phase;seSetPlaying(false);seRender()}
function initExplorer(){
 ['seA','seM','seK'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',seRender)});
 $('sePlay').onclick=()=>seSetPlaying(!seTPlaying);
 $('seAtMax').onclick=()=>seStopAt(0);
 $('seAtEq').onclick=()=>seStopAt(3*Math.PI/2);
 $('seRestart').onclick=()=>{seTPhase=0;seSetPlaying(true);seRender()};
 seRender();
 const loop=ts=>{
  if(seTLastTs==null)seTLastTs=ts;
  const dt=seClampN((ts-seTLastTs)/1000,0,.05);seTLastTs=ts;
  if(seTPlaying&&!document.hidden){
   const{m,k}=seInputs(),omega=Math.sqrt(k/m);
   seTPhase=(seTPhase+omega*dt/SE_SLOW)%(2*Math.PI);
   seRender();
  }
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
}

/* 抛体运动实验台：按忽略空气阻力的运动学规律直接计算，用于应用规律。 */
let pjT=0,pjLast=null,pjRunning=false;
const PJ_G=10,PJ_R=9;
function pjArrow(x1,y1,x2,y2,color,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function pjCalc(v,h,deg){
 const a=deg*Math.PI/180,vx=v*Math.cos(a),vy0=v*Math.sin(a);
 const tf=(vy0+Math.sqrt(vy0*vy0+2*PJ_G*h))/PJ_G;
 const vyLand=vy0-PJ_G*tf;
 return{a,vx,vy0,tf,range:vx*tf,apex:h+vy0*vy0/(2*PJ_G),vmaxFlight:Math.hypot(vx,vyLand)};
}
function pjRender(dt){
 if(pjRunning)pjT+=dt*.65;
 const v=+$('inV0').value,h=+$('inH').value,deg=+$('inA').value;
 $('ov0').textContent=fmt(v,'m/s');$('oh').textContent=fmt(h,'m');$('oa').textContent=fmt(deg,'°');
 const c=pjCalc(v,h,deg);
 if(pjT>c.tf+1.1)pjT=0;
 const landed=pjT>=c.tf,t=Math.min(pjT,c.tf);
 const x0=78,surfaceY=350,groundCenterY=surfaceY-PJ_R;
 const sx=(625-x0)/Math.max(8,c.range+3),sy=(groundCenterY-42)/Math.max(6,c.apex+1),sc=Math.min(45,sx,sy);
 const ly=groundCenterY-h*sc;
 const x=c.vx*t,yUp=h+c.vy0*t-.5*PJ_G*t*t;
 const px=x0+x*sc,py=groundCenterY-Math.max(0,yUp)*sc;
 let g='';
 g+=`<rect x="24" y="${surfaceY}" width="632" height="16" rx="3" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="水平地面。小球按质点处理，圆球只是便于观察。"/>`;
 if(deg===0){
  g+=`<g data-tip="水平桌面边缘。角度为 0° 时，小球从这里水平飞出。"><line x1="24" y1="${ly+PJ_R}" x2="${x0}" y2="${ly+PJ_R}" stroke="#64748b" stroke-width="8" stroke-linecap="round"/><line x1="34" y1="${ly+PJ_R+4}" x2="34" y2="${surfaceY}" stroke="#64748b" stroke-width="4"/><line x1="64" y1="${ly+PJ_R+4}" x2="64" y2="${surfaceY}" stroke="#64748b" stroke-width="4"/></g>`;
 }else{
  const ca=Math.cos(c.a),sa=Math.sin(c.a),tipX=x0-4,tipY=ly,backX=tipX-34*ca,backY=tipY+34*sa;
  g+=`<g data-tip="发射管方向与抛射角一致；竖直支架保持固定。"><line x1="${backX}" y1="${backY}" x2="${tipX}" y2="${tipY}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/><line x1="${backX}" y1="${backY}" x2="${backX}" y2="${surfaceY}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><line x1="${backX-12}" y1="${surfaceY}" x2="${backX+12}" y2="${surfaceY}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/></g>`;
 }
 g+=`<line x1="${x0}" y1="${ly}" x2="${x0}" y2="${groundCenterY}" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="5 5" data-tip="抛出点正下方的竖直参照线。"/>`;
 g+=xText(x0+12,(ly+groundCenterY)/2,'h','ts','start','抛出点到地面的高度 h。');
 const pts=[];
 for(let i=0;i<=60;i++){const tt=c.tf*i/60,xx=c.vx*tt,yy=h+c.vy0*tt-.5*PJ_G*tt*tt;pts.push([x0+xx*sc,groundCenterY-yy*sc])}
 g+=`<polyline points="${pts.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6 5" data-tip="完整理论轨迹。角度为 0° 时是抛物线的一半；斜抛时是先升后降的抛物线。"/>`;
 const stepT=c.tf/6;
 for(let i=1;i<6;i++){const tt=i*stepT,xx=c.vx*tt,yy=h+c.vy0*tt-.5*PJ_G*tt*tt;
  g+=`<circle cx="${x0+xx*sc}" cy="${groundCenterY-yy*sc}" r="3.5" fill="#d97706" opacity=".42" data-tip="相等时间间隔的位置点。"/>`;
 }
 const lx=x0+c.range*sc;
 g+=`<line x1="${x0}" y1="${surfaceY+25}" x2="${lx}" y2="${surfaceY+25}" stroke="#0284c7" stroke-width="2" data-tip="抛出点正下方到落地点的水平距离。"/><line x1="${x0}" y1="${surfaceY+19}" x2="${x0}" y2="${surfaceY+31}" stroke="#0284c7" stroke-width="2"/><line x1="${lx}" y1="${surfaceY+19}" x2="${lx}" y2="${surfaceY+31}" stroke="#0284c7" stroke-width="2"/>`;
 g+=xText((x0+lx)/2,surfaceY+39,'水平距离 '+fmt(c.range,'m'),'ts','middle','落地时的水平位移。');
 g+=`<circle cx="${lx}" cy="${groundCenterY}" r="4" fill="#64748b" data-tip="理论落点。"/>`;
 g+=`<circle cx="${px}" cy="${py}" r="${PJ_R}" fill="#ea580c" data-tip="当前小球位置。运动过程中只受重力，空气阻力忽略。"/>`;
 const vyNow=landed?0:c.vy0-PJ_G*t,vxNow=landed?0:c.vx;
 const vs=Math.min(5,82/Math.max(8,c.vmaxFlight));
 const vx2=px+vxNow*vs,vy2=py-vyNow*vs;
 const arrowsClear=vy2<surfaceY-6;
 if(!landed&&arrowsClear&&(Math.abs(vxNow)>.01||Math.abs(vyNow)>.01)){
  if(Math.abs(vxNow)>.01)g+=pjArrow(px,py,vx2,py,'#0284c7','水平分速度 vx。水平方向不受力，vx 保持不变；箭头比例在整次飞行中固定。');
  if(Math.abs(vyNow)>.01)g+=pjArrow(px,py,px,vy2,'#059669','竖直分速度 vy。竖直方向加速度大小为 g。');
  g+=pjArrow(px,py,vx2,vy2,'#7c3aed','合速度 v，是 vx 与 vy 的矢量和。');
 }
 g+=xText(38,24,'蓝 vx · 绿 vy · 紫 v','ts','start','速度箭头统一比例，均从小球中心出发。');
 $('xscene').innerHTML=g;
 const cards=[
  ['飞行时间 t',fmt(c.tf,'s'),'由高度、竖直初速度和 g 决定；这里是整段飞行的理论值。'],
  ['水平距离 x',fmt(c.range,'m'),'落地点与抛出点正下方的水平距离。'],
  ['水平分速度 vx',fmt(vxNow,'m/s'),landed?'已经落地停下。':'水平方向不受力，vx=v₀cosθ 保持不变。'],
  ['竖直分速度 vy（向上为正）',fmt(vyNow,'m/s'),landed?'已经落地停下。':'向上为正；vy=v₀sinθ−gt。下落时为负值。'],
  ['当前时刻',fmt(Math.min(pjT,c.tf),'s'),'慢放后的模拟时间。']];
 $('readout').innerHTML=cards.map(([k,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${val}</div></div>`).join('');
}
function initExplorer(){
 const reset=()=>{pjT=0;pjRunning=false;$('btnGo').textContent='▶ 开始';$('btnGo').classList.add('on')};
 $('btnGo').onclick=()=>{pjRunning=!pjRunning;$('btnGo').textContent=pjRunning?'❚❚ 暂停':'▶ 开始'};
 $('btnReset').onclick=reset;
 ['inV0','inH','inA'].forEach(id=>$(id).addEventListener('input',reset));
 const loop=ts=>{if(pjLast==null)pjLast=ts;const dt=Math.min(.05,(ts-pjLast)/1000);pjLast=ts;if(!document.hidden)pjRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

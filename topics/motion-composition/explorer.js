/* 红蜡块运动合成实验台：调节两个匀速分运动，直接按 x=vx·t、y=vy·t 计算。 */
let mcxT=0,mcxLast=null,mcxPlaying=false;
const MCX_TMAX=4,MCX_SC=6,MCX_OX=110,MCX_OY=278,MCX_WAXY=268;
const MCX_BLUE='#0284c7',MCX_GREEN='#059669',MCX_ORANGE='#d97706',MCX_RED='#dc2626',MCX_GRAY='#64748b',MCX_LIGHT='#94a3b8';

function mcxArrow(x1,y1,x2,y2,color,tip,width=3){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return'';
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,ah=Math.min(10,len*.32),bx=x2-ah*ux,by=y2-ah*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function mcxTubeSVG(cx,wy){
 const yb=292,h=244,y0=yb-h,w=34;
 return `<g data-tip="竖直玻璃管随水平分运动平移；红蜡块始终在管内，沿管向上运动。"><rect x="${cx-w/2+3}" y="${y0+6}" width="${w-6}" height="${h-12}" rx="13" fill="rgba(2,132,199,.12)"/><rect x="${cx-8}" y="${wy-14}" width="16" height="28" rx="7" fill="${MCX_RED}"/><rect x="${cx-w/2}" y="${y0}" width="${w}" height="${h}" rx="16" fill="none" stroke="${MCX_GRAY}" stroke-width="3"/></g>`;
}
function mcxPanelArrowLabel(x,y,s,tip){return xText(x,y,s,'ts','middle',tip)}

function mcxRender(dt){
 if(mcxPlaying)mcxT+=dt;
 if(mcxT>=MCX_TMAX){mcxT=MCX_TMAX;mcxPlaying=false;$('btnGo').textContent='▶ 重播';$('btnGo').classList.add('on')}
 const vx=+$('inVx').value,vy=+$('inVy').value;
 $('ovx').textContent=fmt(vx,'cm/s');$('ovy').textContent=fmt(vy,'cm/s');
 const xcm=vx*mcxT,ycm=vy*mcxT,dxpx=xcm*MCX_SC,dypx=ycm*MCX_SC;
 const cx=MCX_OX+dxpx,wy=MCX_WAXY-dypx;
 const endx=MCX_OX+vx*MCX_TMAX*MCX_SC,endy=MCX_WAXY-vy*MCX_TMAX*MCX_SC;
 let g='';
 /* 左侧坐标与网格 */
 g+=xText(220,18,'运动过程（黑板参考系）','th','middle','以黑板为参考系观察红蜡块的合运动。');
 for(let x=80;x<=410;x+=30)g+=`<line x1="${x}" y1="48" x2="${x}" y2="292" stroke="rgba(100,116,139,.18)" stroke-width="1"/>`;
 for(let y=58;y<=292;y+=30)g+=`<line x1="80" y1="${y}" x2="410" y2="${y}" stroke="rgba(100,116,139,.18)" stroke-width="1"/>`;
 g+=mcxArrow(84,292,414,292,MCX_GRAY,'x 轴：水平向右。',1.8)+mcxArrow(84,292,84,38,MCX_GRAY,'y 轴：竖直向上。',1.8);
 g+=xText(414,310,'x','ts','middle','水平方向。')+xText(66,42,'y','ts','middle','竖直方向。')+xText(76,308,'O','ts','middle','蜡块开始匀速运动的位置。');
 g+=`<rect x="93" y="48" width="34" height="244" rx="16" fill="rgba(2,132,199,.035)" stroke="${MCX_LIGHT}" stroke-width="1.5" stroke-dasharray="5 5" data-tip="半透明轮廓：玻璃管的初始位置。"/>`;
 if(vx>0||vy>0)g+=`<line x1="${MCX_OX}" y1="${MCX_WAXY}" x2="${endx}" y2="${endy}" stroke="${MCX_LIGHT}" stroke-width="1.8" stroke-dasharray="6 6" data-tip="浅灰虚线：若两个分运动保持当前速度，4 s 内将走过的完整直线轨迹。"/>`;
 if(mcxT>0)g+=`<line x1="${MCX_OX}" y1="${MCX_WAXY}" x2="${cx}" y2="${wy}" stroke="${MCX_ORANGE}" stroke-width="4" stroke-linecap="round" data-tip="橙色线：从开始到现在，蜡块相对黑板已经走过的合运动轨迹。"/>`;
 if(mcxT>0.02){
  g+=`<line x1="${cx}" y1="${wy}" x2="${cx}" y2="${MCX_WAXY}" stroke="${MCX_BLUE}" stroke-width="1.4" stroke-dasharray="4 4" data-tip="竖直虚线用于读出水平位移 x。"/><line x1="${MCX_OX}" y1="${wy}" x2="${cx}" y2="${wy}" stroke="${MCX_GREEN}" stroke-width="1.4" stroke-dasharray="4 4" data-tip="水平虚线用于读出竖直位移 y。"/>`;
 }
 g+=mcxTubeSVG(cx,wy);
 if(vx>0)g+=mcxArrow(cx,292,cx+vx*8,292,MCX_BLUE,'蓝色箭头：玻璃管的水平分速度 vx，从管底中心出发，长度与 vx 成正比。',2.6);
 if(vx===0)g+=xText(cx+42,310,'vx=0','ts','middle','水平分速度为零，玻璃管不左右移动。');
 g+=mcxArrow(cx,wy,cx,wy-vy*8,MCX_GREEN,'绿色箭头：蜡块沿管向上的分速度 vy，从蜡块中心出发，长度与 vy 成正比。',2.6);
 g+=xText(255,42,'同一时刻：x = vx·t，y = vy·t','ts','middle','两个分运动使用同一个时间 t。');
 /* 右侧速度矢量图 */
 const ox=495,oy=275,vs=18,vxl=vx*vs,vyl=vy*vs,ex=ox+vxl,ey=oy-vyl;
 g+=xText(555,18,'速度矢量合成','th','middle','右侧三个速度矢量按同一比例绘制。');
 g+=`<rect x="448" y="34" width="220" height="270" rx="12" fill="rgba(100,116,139,.055)" stroke="rgba(100,116,139,.28)" data-tip="速度矢量图区域。"/>`;
 g+=`<circle cx="${ox}" cy="${oy}" r="5" fill="${MCX_GRAY}" data-tip="三个速度矢量的共同起点。"/>`;
 if(vx>0)g+=mcxArrow(ox,oy,ex,oy,MCX_BLUE,'蓝色箭头：水平分速度 vx。',3);else g+=xText(ox+28,oy+18,'vx=0','ts','middle','水平分速度为零。');
 g+=mcxArrow(ox,oy,ox,ey,MCX_GREEN,'绿色箭头：竖直分速度 vy。',vx===0?7:3);
 if(vx>0)g+=`<line x1="${ex}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="${MCX_LIGHT}" stroke-width="1.5" stroke-dasharray="5 5" data-tip="虚线补成矩形。"/><line x1="${ox}" y1="${ey}" x2="${ex}" y2="${ey}" stroke="${MCX_LIGHT}" stroke-width="1.5" stroke-dasharray="5 5" data-tip="虚线补成矩形。"/>`;
 g+=mcxArrow(ox,oy,ex,ey,MCX_ORANGE,'橙色箭头：合速度 v，是矩形的对角线。',3.4);
 if(vx>0){
  const th=Math.atan2(vy,vx),r=28,ax=ox+r*Math.cos(th),ay=oy-r*Math.sin(th);
  g+=`<path d="M${ox+r} ${oy} A${r} ${r} 0 0 0 ${ax} ${ay}" fill="none" stroke="#7c3aed" stroke-width="2" data-tip="θ：合速度与水平方向的夹角。"/>`;
  g+=xText(ox+42,oy-16,'θ','ts','middle','合速度方向角。');
 }
 if(vx>0)g+=mcxPanelArrowLabel(ox+vxl/2,oy+18,'vx','水平分速度。');
 g+=mcxPanelArrowLabel(ox-25,oy-vyl/2,'vy','竖直分速度。');
 g+=mcxPanelArrowLabel(ex+14,ey+4,'v','合速度。');
 g+=xText(558,48,'v = √(vx² + vy²)','ts','middle','垂直分速度用勾股定理求合速度大小。');
 $('xscene').innerHTML=g;
 const vv=Math.hypot(vx,vy),ang=Math.atan2(vy,vx)*180/Math.PI,slope=vx>0?xf(vy/vx):'竖直';
 const cards=[
  ['时间 t',fmt(mcxT,'s'),'从蜡块开始匀速运动计时，固定观察到 4 s。'],
  ['水平位移 x=vx·t',fmt(xcm,'cm'),'水平分运动独立进行。'],
  ['竖直位移 y=vy·t',fmt(ycm,'cm'),'竖直分运动独立进行。'],
  ['合速度 v',fmt(vv,'cm/s'),'v=√(vx²+vy²)，因为两个分速度互相垂直。'],
  ['方向角 θ',xf(ang)+'°','tanθ=vy/vx；vx=0 时方向竖直向上，θ=90°。'],
  ['轨迹斜率 vy/vx',String(slope),'轨迹斜率由速度比决定；t=0 时蜡块在原点，不能把 0/0 当作斜率。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function mcxReset(){mcxT=0;mcxPlaying=false;$('btnGo').textContent='▶ 开始';$('btnGo').classList.add('on')}
function initExplorer(){
 $('btnGo').onclick=()=>{if(mcxT>=MCX_TMAX)mcxT=0;mcxPlaying=!mcxPlaying;$('btnGo').textContent=mcxPlaying?'❚❚ 暂停':'▶ 开始'};
 $('btnReset').onclick=mcxReset;
 ['inVx','inVy'].forEach(id=>$(id).addEventListener('input',()=>{mcxT=0;mcxPlaying=true;$('btnGo').textContent='❚❚ 暂停'}));
 const loop=ts=>{if(mcxLast==null)mcxLast=ts;const dt=Math.min(.05,(ts-mcxLast)/1000);mcxLast=ts;if(!document.hidden)mcxRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

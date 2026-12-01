/* 伽利略斜面理想实验台：质点 + 滑动摩擦近似。数值按该简化模型计算，动画慢放便于观察。 */
let xq=0,xv=0,xtime=0,xhmaxR=0,xbestX=0,xbestH=0,xcam=null,xlastTs=null,xpaused=true,xstarted=false,xtrail=[];
const XG=9.8,XBETA=30*Math.PI/180,XSCALE=82,XBASE=258,XBALLR=.11,XSLOW=.65;

function xctrl(){
 return{ang:+ $('inAng').value*Math.PI/180,angDeg:+$('inAng').value,mu:+$('inMu').value,H:+$('inH').value};
}
function xgeom(H){
 return{L1:H/Math.sin(XBETA),xstart:-H/Math.tan(XBETA)};
}
function xpos(q,H,ang){
 const{L1,xstart}=xgeom(H);
 if(q<L1)return{x:xstart+q*Math.cos(XBETA),h:H-q*Math.sin(XBETA),slope:-XBETA,side:'left',dhdq:-Math.sin(XBETA)};
 const r=q-L1;
 return{x:r*Math.cos(ang),h:r*Math.sin(ang),slope:ang,side:'right',dhdq:Math.sin(ang)};
}
function xtheory(H,ang,mu){
 const avail=H*(1-mu/Math.tan(XBETA));
 if(avail<=0)return{avail,h:0,stop:0,message:'到不了坡底'};
 if(ang===0){
  const stop=mu===0?Infinity:avail/mu;
  return{avail,h:0,stop,message:mu===0?'永远匀速前进':'水平面上最终停下'};
 }
 const h=avail/(1+mu/Math.tan(ang));
 return{avail,h,stop:0,message:mu===0?'回到原来的高度':'低于原来的高度'};
}
function xreset(autostart=false){
 xq=0;xv=0;xtime=0;xhmaxR=0;xbestX=0;xbestH=0;xtrail=[];
 xstarted=!!autostart;xpaused=!xstarted;
 const{xstart}=xgeom(+$('inH').value);xcam=xstart+1.15;
 $('xrelease').textContent=xstarted?'↻ 重新释放':'▶ 释放';
 $('xfreeze').textContent=!xstarted?'暂停':xpaused?'继续':'暂停';
 $('xfreeze').disabled=!xstarted;
}
function xintegrate(dt){
 const c=xctrl(),total=dt*XSLOW,sub=5,stepdt=total/sub;
 for(let k=0;k<sub;k++){
  const p=xpos(xq,c.H,c.ang),fr=c.mu*XG*Math.cos(Math.abs(p.slope)),ag=-XG*p.dhdq;
  let acc;
  if(Math.abs(xv)<1e-5){
   acc=Math.abs(ag)<=fr?0:ag;
   if(acc===0)xv=0;
  }else acc=ag-fr*Math.sign(xv);
  const oldv=xv;
  xv+=acc*stepdt;
  if(oldv!==0&&Math.sign(xv)!==Math.sign(oldv)&&Math.abs(ag)<=fr)xv=0;
  xq+=xv*stepdt;
  if(xq<0){xq=0;if(xv<0)xv=0}
  xtime+=stepdt;
 }
 const p=xpos(xq,c.H,c.ang);
 if(p.side==='right'&&p.h>xhmaxR){xhmaxR=p.h;xbestX=p.x;xbestH=p.h}
 if(xtrail.length===0||Math.hypot(p.x-xtrail[xtrail.length-1].x,p.h-xtrail[xtrail.length-1].h)>.12){
  xtrail.push({x:p.x,h:p.h});if(xtrail.length>90)xtrail.shift();
 }
}
function xarrowSvg(x1,y1,x2,y2,color,tip,width=3){
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,bx=x2-ux*9,by=y2-uy*9,px=-uy,py=ux;
 return`<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx+px*4.5},${by+py*4.5} ${bx-px*4.5},${by-py*4.5}" fill="${color}"/></g>`;
}
function xrender(dt){
 const c=xctrl();
 $('xang').textContent=`${c.angDeg}°`;$('xmu').textContent=c.mu.toFixed(2);$('xh0').textContent=fmt(c.H,'m');
 if(!xpaused&&dt)xintegrate(dt);
 const p=xpos(xq,c.H,c.ang);
 const target=p.x+1.15;
 if(xcam==null)xcam=target;else xcam+=(target-xcam)*Math.min(1,dt*2.4);
 const sx=x=>340+(x-xcam)*XSCALE,sy=h=>XBASE-h*XSCALE;
 const wxl=xcam-340/XSCALE,wxr=xcam+340/XSCALE;
 const{L1,xstart}=xgeom(c.H),rpx=XBALLR*XSCALE;
 let g='';
 /* 底部距离尺：随世界坐标移动，帮助看出“距离更长”。 */
 g+=`<line x1="0" y1="292" x2="680" y2="292" stroke="rgba(128,128,128,.35)" stroke-width="1"/>`;
 for(let k=Math.max(0,Math.ceil(wxl));k<=Math.floor(wxr)+1;k++){
  const xx=sx(k);if(xx<-10||xx>690)continue;
  g+=`<g data-tip="距离尺：数字表示离坡底的水平距离，单位为米。"><line x1="${xx}" y1="286" x2="${xx}" y2="298" stroke="rgba(128,128,128,.65)" stroke-width="1.4"/>${xText(xx,309,`${k} m`,'tiny')}</g>`;
 }
 /* 释放高度线始终横贯画面。 */
 const yH=sy(c.H);
 g+=`<g data-tip="蓝色虚线是小球的释放高度。无摩擦时，小球在斜面上应回到这一高度。"><line x1="0" y1="${yH}" x2="680" y2="${yH}" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="7 6" opacity=".85"/>${xText(78,yH-10,'释放高度','ts','start')}</g>`;
 /* 左侧斜面。 */
 const lx1=sx(xstart),ly1=sy(c.H),lx2=sx(0),ly2=sy(0);
 g+=`<g data-tip="左侧斜面固定为 30°，小球从这里由静止释放。"><line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/></g>`;
 const ldx=lx2-lx1,ldy=ly2-ly1,ll=Math.hypot(ldx,ldy)||1;
 const mlx=(lx1+lx2)/2-(ldy/ll)*30,mly=(ly1+ly2)/2+(ldx/ll)*30;
 if(mlx>58&&mlx<630&&mly>20&&mly<300)g+=`<g data-tip="左侧斜面固定为 30°。">${xText(mlx,mly,'左侧斜面 30°','ts')}</g>`;
 /* 第二个斜面延伸到画面外；按可见范围画。 */
 const rx0=Math.max(0,wxl-.3),rx1=wxr+.5;
 if(rx1>0){
  const pts=[];
  for(let x=rx0;x<=rx1;x+=(rx1-rx0)/24||.1)pts.push([sx(x),sy(x*Math.tan(c.ang))]);
  if(pts.length>1)g+=`<g data-tip="第二个斜面，可由滑杆调节倾角；0° 时就是水平面。"><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/></g>`;
  g+=`<g data-tip="轨道在想象中和模型里都继续延伸，画面只是跟随小球移动。">${xarrowSvg(Math.min(650,sx(rx1)-42),sy(rx1*Math.tan(c.ang)),Math.min(668,sx(rx1)-10),sy((rx1+.32)*Math.tan(c.ang)),'#64748b','轨道继续延伸到画面外。',2.5)}</g>`;
 }
 g+=`<g data-tip="坡底是左右两段轨道的连接处，也是距离尺的 0 m。"><circle cx="${sx(0)}" cy="${sy(0)}" r="4" fill="#64748b"/>${sx(0)>38&&sx(0)<640?xText(sx(0),sy(0)+20,'坡底 0 m','tiny'):''}</g>`;
 /* 轨迹残影。 */
 if(xtrail.length>1){
  const pts=xtrail.map(q=>`${sx(q.x)},${sy(q.h)}`).join(' ');
  g+=`<polyline points="${pts}" fill="none" stroke="#059669" stroke-width="2" stroke-dasharray="3 6" opacity=".45" data-tip="绿色虚线是小球中心走过的轨迹。"/>`;
 }
 /* 右侧曾达到的最高点。 */
 if(xhmaxR>0.015&&c.ang>0){
  g+=`<g data-tip="琥珀色圆环标记本次小球在右侧达到的最高位置。"><circle cx="${sx(xbestX)}" cy="${sy(xbestH)}" r="11" fill="none" stroke="#d97706" stroke-width="3" stroke-dasharray="4 3"/></g>`;
 }
 /* 小球。把球心放在轨道法线方向一个半径处。 */
 const th=p.slope,bcx=p.x-Math.sin(th)*XBALLR,bch=p.h+Math.cos(th)*XBALLR,bx=sx(bcx),by=sy(bch);
 g+=`<g data-tip="绿色圆形代表研究对象；数值模型用质点/滑块模拟小球，不模拟真实滚动。"><circle cx="${bx}" cy="${by}" r="${rpx}" fill="#059669"/></g>`;
 /* 速度与摩擦箭头。 */
 const tx=Math.cos(th),ty=-Math.sin(th);
 if(Math.abs(xv)>.04){
  const dir=Math.sign(xv),vl=Math.min(86,24+12*Math.abs(xv));
  g+=xarrowSvg(bx,by-20,bx+tx*dir*vl,by-20+ty*dir*vl,'#0284c7','蓝色箭头表示小球速度，方向沿轨道，长度随速率变化。',3.5);
  if(c.mu>0){
   const fl=20+70*c.mu/.2;
   g+=xarrowSvg(bx,by+17,bx-tx*dir*fl,by+17-ty*dir*fl,'#dc2626','红色箭头表示等效摩擦阻力，始终与运动方向相反。',3);
  }
 }
 /* 右侧高度表。 */
 const gaugeX=638,gTop=70,gBot=258,gH=gBot-gTop,hfill=Math.max(0,Math.min(1,p.h/1.5))*gH,hTarget=Math.max(0,Math.min(1,c.H/1.5))*gH;
 g+=`<g data-tip="右侧高度表：绿色柱是当前高度，蓝色短横是释放高度。"><rect x="${gaugeX}" y="${gTop}" width="18" height="${gH}" rx="5" fill="rgba(128,128,128,.14)" stroke="rgba(128,128,128,.35)"/><rect x="${gaugeX}" y="${gBot-hfill}" width="18" height="${hfill}" rx="5" fill="#059669" opacity=".82"/><line x1="${gaugeX-5}" y1="${gBot-hTarget}" x2="${gaugeX+23}" y2="${gBot-hTarget}" stroke="#0284c7" stroke-width="3"/>${xText(gaugeX+9,56,'高度','tiny')}</g>`;
 const judge=c.mu===0?(c.ang===0?'理想情形：不会停下':'无摩擦：会回到原高度'):(c.ang===0?'有摩擦：水平面上会停下':'有摩擦：到不了原高度');
 const phase=!xstarted?'待释放':xpaused?'已暂停':'进行中';
 g+=xText(14,20,`${phase} · ${judge}`,'tm','start','前半句表示模拟状态，后半句是按当前滑杆设置给出的定性判断。');
 $('xscene').innerHTML=g;
 const thry=xtheory(c.H,c.ang,c.mu);
 const dist=Math.max(0,p.x);
 let special,tip;
 if(c.ang===0){
  special=thry.stop===Infinity?'不停下':`约 ${xf(thry.stop)} m 后停`;
  tip=thry.stop===Infinity?'理想无摩擦水平面上，小球没有停下来的原因。':'按滑动摩擦近似估算的水平滑行距离。';
 }else{
  special=`最高约 ${xf(thry.h)} m`;
  tip='按质点滑动摩擦近似，用能量关系估算首次冲上右侧斜面的最大高度。';
 }
 const cards=[
  ['释放高度',fmt(c.H,'m'),'小球从左侧斜面这个高度由静止释放。'],
  ['当前高度',fmt(Math.max(0,p.h),'m'),'小球（按质点处理）相对坡底的高度；圆形外观和球心偏移只是可视化。'],
  [c.ang===0?'离坡底距离':'右侧最高',c.ang===0?fmt(dist,'m'):fmt(xhmaxR,'m'),c.ang===0?'水平前进的距离。摄像机跟随小球，距离尺仍在增加。':'本次冲上右侧斜面后达到过的最大高度。'],
  ['理论判断',special,tip],
  ['结论',thry.message,'这正是伽利略推理链在当前设置下对应的结果。']];
 $('readout').innerHTML=cards.map(([k,v,tp])=>`<div class="metric" data-tip="${esc(tp)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function initExplorer(){
 $('xrelease').onclick=()=>xreset(true);
 $('xfreeze').onclick=()=>{if(!xstarted)return;xpaused=!xpaused;$('xfreeze').textContent=xpaused?'继续':'暂停'};
 ['inAng','inMu','inH'].forEach(id=>$(id).addEventListener('input',()=>xreset(false)));
 xreset(false);xrender(0);
 const loop=ts=>{if(xlastTs==null)xlastTs=ts;const dt=Math.min(.05,(ts-xlastTs)/1000);xlastTs=ts;if(!document.hidden)xrender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

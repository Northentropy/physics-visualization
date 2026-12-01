/* 实验台：竖直弹簧振子与滚动 x-t 图像。小球高度和描图点由同一个 xcm 值计算，保证逐帧同步。 */
let shxT=0,shxPlaying=true,shxLastTs=null;
const SHXWALL='#64748b',SHXBLUE='#0284c7',SHXAMBER='#d97706',SHXGREEN='#059669',SHXORANGE='#ea580c',SHXPURPLE='#7c3aed';

function shxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function shxSpring(x,y1,y2){
 const n=6,lead=12,len=Math.max(18,y2-y1-2*lead),pts=[[x,y1],[x,y1+lead]];
 for(let i=0;i<=56;i++){const q=i/56;pts.push([x+Math.sin(q*n*Math.PI*2)*12,y1+lead+len*q])}
 pts.push([x,y2-lead],[x,y2]);
 return `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${SHXWALL}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" data-tip="轻质弹簧始终连接固定端和小球。"/>`;
}
function shxArrow(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+13,y2,label,'tm'):''}</g>`;
}
function shxInputs(){
 return {A:+$('inAmp').value,m:+$('inMass').value,k:+$('inK').value};
}
function shxPeriod(m,k){return 2*Math.PI*Math.sqrt(m/k)}
function shxOutputs(){
 const{A,m,k}=shxInputs();
 $('oamp').textContent=fmt(A,'cm');
 $('omass').textContent=fmt(m,'kg');
 $('ok').textContent=fmt(k,'N/m');
}

function shxRender(){
 if(!$('xscene'))return;
 const{A,m,k}=shxInputs(),T=shxPeriod(m,k),omega=2*Math.PI/T;
 shxOutputs();
 const cy=170,scale=7,x=145,r=15+5*Math.sqrt(m/2);
 const xcm=A*Math.sin(omega*shxT),yb=cy-xcm*scale;
 const vx=Math.cos(omega*shxT),dir=Math.abs(vx)<.03?'转向瞬间':vx>0?'正在向上运动':'正在向下运动';
 let g='';
 g+=xText(340,18,'振子运动与 x-t 图像同步','th');
 /* 竖直弹簧振子 */
 g+=`<line x1="${x-55}" y1="30" x2="${x+55}" y2="30" stroke="${SHXWALL}" stroke-width="4" stroke-linecap="round" data-tip="上端固定的支架。"/>`;
 for(let i=-2;i<=2;i++)g+=`<line x1="${x+i*20-7}" y1="30" x2="${x+i*20+7}" y2="16" stroke="${SHXWALL}" stroke-width="2.4" stroke-linecap="round"/>`;
 g+=shxSpring(x,30,yb-r);
 g+=`<line x1="${x-70}" y1="${cy}" x2="${x+72}" y2="${cy}" stroke="${SHXBLUE}" stroke-width="2" stroke-dasharray="7 6" data-tip="蓝色虚线是平衡位置 O。"/>`;
 g+=xText(x+82,cy,'O','tm','start','平衡位置。');
 g+=`<circle cx="${x}" cy="${yb}" r="${r}" fill="${SHXAMBER}" data-tip="钢球。它的竖直位置与右侧绿色描图点严格同步。"/>`;
 g+=xText(x,cy+140,'竖直弹簧振子','ts');
 g+=shxArrow(x+58,cy+42,x+58,cy-42,SHXGREEN,'+x','规定向上为位移正方向。');
 /* x-t 图像区域 */
 const gx=285,gw=365,ge=gx+gw,W=8;
 g+=xText(gx+gw/2,48,'x-t 振动图像（8 s 时间窗）','tm');
 g+=`<line x1="${gx}" y1="${cy}" x2="${ge}" y2="${cy}" stroke="${SHXWALL}" stroke-width="2" data-tip="横轴是时间 t。前 8 s 从左向右描绘，画满后保持时间窗滚动。"/>`;
 g+=`<path d="M${ge} ${cy} L${ge-8} ${cy-5} L${ge-8} ${cy+5} Z" fill="${SHXWALL}"/>`;
 g+=`<line x1="${gx}" y1="${cy+94}" x2="${gx}" y2="${cy-94}" stroke="${SHXWALL}" stroke-width="2" data-tip="纵轴是相对平衡位置的位移 x，向上为正。"/>`;
 g+=`<path d="M${gx} ${cy-94} L${gx-5} ${cy-86} L${gx+5} ${cy-86} Z" fill="${SHXWALL}"/>`;
 g+=xText(ge+23,cy+31,'t','tm','end','横轴：时间。');
 g+=xText(gx-16,cy-86,'x','tm','middle','纵轴：位移。');
 const ampPx=A*scale;
 g+=`<line x1="${gx}" y1="${cy-ampPx}" x2="${ge}" y2="${cy-ampPx}" stroke="${SHXPURPLE}" stroke-width="1.3" stroke-dasharray="4 6" opacity=".55" data-tip="紫色虚线标出 +A。"/>`;
 g+=`<line x1="${gx}" y1="${cy+ampPx}" x2="${ge}" y2="${cy+ampPx}" stroke="${SHXPURPLE}" stroke-width="1.3" stroke-dasharray="4 6" opacity=".55" data-tip="紫色虚线标出 −A。"/>`;
 g+=xText(gx+7,cy-ampPx-11,'+A','tiny','start','最大正位移。');
 g+=xText(gx+7,cy+ampPx+13,'−A','tiny','start','最大负位移。');
 /* 前 8 s 从左向右描绘，之后滚动时间窗；tau 是物理时间，shxT 同时决定小球高度和曲线末端。 */
 const filling=shxT<W,pts=[],n=120,tau0=filling?0:shxT-W;
 for(let i=0;i<=n;i++){
  const tau=tau0+(shxT-tau0)*i/n;
  const px=filling?gx+gw*tau/W:gx+gw*(W-(shxT-tau))/W;
  const xx=A*Math.sin(omega*tau);
  pts.push([px,cy-xx*scale]);
 }
 if(shxT>.02)g+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${SHXBLUE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" data-tip="蓝色曲线是已经记录的 x-t 图像；它与左侧小球使用同一个位移值逐帧同步。"/>`;
 const penx=filling?gx+gw*shxT/W:ge,peny=cy-xcm*scale;
 g+=`<line x1="${x+r}" y1="${yb}" x2="${penx}" y2="${peny}" stroke="${SHXORANGE}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="橙色虚线保持水平：同一位移对应同一纵坐标。"/>`;
 g+=`<circle cx="${penx}" cy="${peny}" r="6.5" fill="${SHXGREEN}" data-tip="绿色点是最新时刻的描图点。它的纵坐标与小球位移严格相同。"/>`;
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  shxMetric('当前位移 x',fmt(xcm,'cm'),'相对平衡位置的位移；向上为正。'),
  shxMetric('运动状态',dir,'由下一时刻位置怎样变判断运动方向。'),
  shxMetric('一次全振动时间',fmt(T,'s'),'按理想弹簧振子模型计算的读数，用来比较振动快慢。质量越大越慢，弹簧越硬越快；本节只做定性比较。'),
  shxMetric('同步检查',`${xf(yb)} px / ${xf(peny)} px`,'两个像素坐标完全相同，说明小球高度与描图点纵坐标严格一致。')
 ].join('');
}
function shxReset(){shxT=0;shxRender()}
function shxSetPlaying(p){shxPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function initExplorer(){
 ['inAmp','inMass','inK'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',shxReset)});
 $('xplay').onclick=()=>shxSetPlaying(!shxPlaying);
 $('xreset').onclick=shxReset;
 shxRender();
 const loop=ts=>{if(shxLastTs==null)shxLastTs=ts;const dt=Math.min(.05,(ts-shxLastTs)/1000);shxLastTs=ts;if(shxPlaying&&!document.hidden)shxT+=dt;shxRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

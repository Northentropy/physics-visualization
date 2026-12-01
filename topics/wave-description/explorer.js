/* 实验台：波的描述。统一使用 y=A sin(2π(x/λ−t/T)) 表示右行波、y=A sin(2π(x/λ+t/T)) 表示左行波；质点 x 坐标固定。 */
let wdxT=0,wdxPlaying=true,wdxLastTs=null,wdxMode='compare',wdxDir='right';
const WDXBLUE='#0284c7',WDXAMBER='#d97706',WDXGREEN='#059669',WDXRED='#dc2626',WDXGRAY='#64748b',WDXPURPLE='#7c3aed',WDXORANGE='#ea580c';
function wdxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function wdxArrow(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+12,y2,label,'tm','middle',tip):''}</g>`;
}
function wdxDouble(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${color}"/>`;
 return `<g data-tip="${esc(tip)}"><line x1="${x1+10*ux}" y1="${y1+10*uy}" x2="${x2-10*ux}" y2="${y2-10*uy}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>${head(x1,y1,1)}${head(x2,y2,-1)}${label?xText((x1+x2)/2,y1+20,label,'tm','middle',tip):''}</g>`;
}
function wdxAxes(x,cy,w,h,xlabel,ylabel){
 const yt=cy-h/2,yb=cy+h/2;
 return `<line x1="${x}" y1="${cy}" x2="${x+w-8}" y2="${cy}" stroke="${WDXGRAY}" stroke-width="1.8"/><path d="M${x+w} ${cy} L${x+w-9} ${cy-5} L${x+w-9} ${cy+5} Z" fill="${WDXGRAY}"/><line x1="${x}" y1="${yb}" x2="${x}" y2="${yt+8}" stroke="${WDXGRAY}" stroke-width="1.8"/><path d="M${x} ${yt} L${x-5} ${yt+9} L${x+5} ${yt+9} Z" fill="${WDXGRAY}"/>${xText(x+w-4,cy+19,xlabel,'tm','end','横轴。')+xText(x-16,yt+8,ylabel,'tm','middle','纵轴。')}`;
}
function wdxInputs(){
 const V=+$('wdV').value,F=+$('wdF').value,x0=+$('wdX').value;
 return {V,L:V/F,F,T:1/F,v:V,x0,A:8};
}
function wdxOutputs(d){
 $('owdv').textContent=fmt(d.V,'m/s');
 $('owdf').textContent=fmt(d.F,'Hz');
 $('owdx').textContent=fmt(d.x0,'m');
}
function wdxPhase(x,t,d){return x/d.L+(wdxDir==='left'?t/d.T:-t/d.T)}
function wdxDisp(x,t,d){return d.A*Math.sin(Math.PI*2*wdxPhase(x,t,d))}
function wdxVel(x,t,d){
 const sgn=wdxDir==='left'?1:-1;
 return d.A*2*Math.PI*sgn/d.T*Math.cos(Math.PI*2*wdxPhase(x,t,d));
}
function wdxX(x){return 76+x*115}
function wdxWavePath(d,t,xmin=0,xmax=4.8,yscale=4,cy=170,mapX=wdxX,n=190){
 const pts=[];
 for(let k=0;k<=n;k++){const x=xmin+(xmax-xmin)*k/n;pts.push([mapX(x),cy-wdxDisp(x,t,d)*yscale])}
 return pts;
}
function wdxPoly(pts,color,width,dash,tip,opacity=1){
 return `<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 6"':''}${opacity<1?` opacity="${opacity}"`:''} data-tip="${esc(tip)}"/>`;
}
function wdxTop(d){
 const cy=170;let g='';
 g+=xText(340,25,wdxMode==='compare'?'上方：y-x 波形图（某一时刻快照）':'微平移法：蓝色现在，绿色虚线是 T/16 后','th','middle','波形图横轴是质点平衡位置 x，纵轴是位移 y。');
 g+=wdxAxes(64,cy,574,210,'x / m','y');
 g+=xText(72,286,'0','tiny','middle','x=0');
 [1,2,3,4].forEach(x=>{const xx=wdxX(x);g+=`<line x1="${xx}" y1="${cy-4}" x2="${xx}" y2="${cy+4}" stroke="${WDXGRAY}" stroke-width="1.4"/>`+xText(xx,cy+19,String(x),'tiny','middle','x 轴刻度，单位 m。')});
 g+=`<line x1="${wdxX(0)}" y1="${cy}" x2="${wdxX(4.8)}" y2="${cy}" stroke="${WDXBLUE}" stroke-width="1.3" stroke-dasharray="5 6" opacity=".42" data-tip="蓝色虚线是各质点的平衡位置连线。"/>`;
 g+=wdxPoly(wdxWavePath(d,wdxT),WDXBLUE,3.5,false,'蓝色实线是当前时刻的波形图。');
 if(wdxMode==='direction')g+=wdxPoly(wdxWavePath(d,wdxT+d.T/16),WDXGREEN,2.6,true,'绿色虚线是把波形沿传播方向微平移 T/16 后的波形。',.82);
 for(let i=0;i<=12;i++){
  const x=i*.4,xx=wdxX(x),disp=wdxDisp(x,wdxT,d),yy=cy-disp*4,sel=Math.abs(x-d.x0)<.01;
  g+=`<circle cx="${xx}" cy="${cy}" r="2" fill="${WDXGRAY}" opacity=".42"/>`;
  g+=`<circle cx="${xx}" cy="${yy}" r="${sel?8:5}" fill="${sel?WDXRED:WDXAMBER}" stroke="var(--surface)" stroke-width="1.2" data-tip="平衡位置 x=${xf(x)} m 的质点。它的水平坐标固定，只上下振动。"/>`;
 }
 const xx=wdxX(d.x0),disp=wdxDisp(d.x0,wdxT,d),yy=cy-disp*4;
 g+=`<line x1="${xx}" y1="64" x2="${xx}" y2="278" stroke="${WDXRED}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="红色竖直虚线穿过标记质点的平衡位置 x₀。它不会水平移动。"/>`;
 g+=xText(xx+36,104,`x₀=${xf(d.x0)} m`,'tm','middle','被标记质点的平衡位置。');
 const wl=Math.min(d.L,4.4),wx1=wdxX(.2),wx2=wdxX(.2+wl);
 g+=wdxDouble(wx1,292,wx2,292,WDXPURPLE,`λ = ${xf(d.L)} m`,'两个相邻同相位质点间的距离。');
 if(wdxDir==='right')g+=wdxArrow(240,52,430,52,WDXGREEN,'','波形整体向右平移，速度为 v=λf。');
 else g+=wdxArrow(430,52,240,52,WDXGREEN,'','波形整体向左平移，速度大小为 v=λf。');
 g+=xText(335,76,wdxDir==='right'?'波向右传播':'波向左传播','tm','middle','波形整体平移方向。');
 g+=xText(340,334,`t = ${xf(wdxT)} s · 波形已平移 Δx = vt = ${xf(d.v*wdxT)} m`,'tm','middle','平移量按 v=λf 严格计算；超过一个波长后波形会因周期性看起来重复。');
 return g;
}
function wdxCompare(d){
 const x=142,cy=420,w=410,h=100;
 let g=`<rect x="48" y="350" width="584" height="172" rx="13" fill="var(--surface1)" stroke="var(--border)"/>`;
 g+=xText(340,370,'下方：标记质点的 y-t 振动图像（录像式）','th','middle','同一质点在各个时刻的位移。');
 g+=wdxAxes(x,cy,w,h,'t','y');
 const pts=[];
 for(let k=0;k<=160;k++){
  const f=2*k/160,sgn=wdxDir==='left'?1:-1;
  const val=d.A*Math.sin(Math.PI*2*(d.x0/d.L+sgn*f));
  pts.push([x+w*f/2,cy-val*4]);
 }
 g+=wdxPoly(pts,WDXPURPLE,3.1,false,'紫色曲线是红色质点的振动图像。横轴覆盖两个周期。');
 const cycles=(wdxT/d.T)%(2),fm=(cycles+2)%2,px=x+w*fm/2;
 const sgn=wdxDir==='left'?1:-1,val=d.A*Math.sin(Math.PI*2*(d.x0/d.L+sgn*fm)),py=cy-val*4;
 g+=`<line x1="${px}" y1="${cy-h/2-5}" x2="${px}" y2="${cy+h/2+5}" stroke="${WDXGREEN}" stroke-width="1.6" stroke-dasharray="4 5" data-tip="绿色线表示当前时间在两周期间隔中的位置。"/>`;
 g+=`<circle cx="${px}" cy="${py}" r="7" fill="${WDXRED}" stroke="var(--surface)" stroke-width="1.2" data-tip="红色点与上方红色质点同步。"/>`;
 g+=xText(x,cy+33,'0','tiny','middle','时间起点。');
 g+=xText(x+w/2,cy+33,'T','tiny','middle','一个周期。');
 g+=xText(x+w,cy+33,'2T','tiny','middle','两个周期。');
 g+=xText(590,378,`T = ${xf(d.T)} s`,'tm','middle','周期由频率倒数得到。');
 g+=xText(590,400,`f = ${xf(d.F)} Hz`,'tm','middle','频率。');
 g+=xText(340,500,'比较：上方横轴是 x，下方横轴是 t；两图纵轴都是位移 y','tm','middle','这就是波形图与振动图像的本质区别。');
 return g;
}
function wdxDirection(d){
 const cy=435,xstart=126,xrange=1.6,zw=400,scale=zw/xrange,xmin=d.x0-.8;
 const map=x=>xstart+(x-xmin)*scale;
 let g=`<rect x="48" y="350" width="584" height="172" rx="13" fill="var(--surface1)" stroke="var(--border)"/>`;
 g+=xText(340,370,'局部放大：固定 x₀，比较现在与 T/16 后','th','middle','微平移法的关键：质点的 x 坐标不动。');
 g+=`<line x1="${xstart}" y1="${cy}" x2="${xstart+zw}" y2="${cy}" stroke="${WDXGRAY}" stroke-width="1.8" data-tip="局部平衡位置线。"/>`;
 const ptsNow=[],ptsNext=[];
 for(let k=0;k<=120;k++){
  const xx=xmin+xrange*k/120;
  ptsNow.push([map(xx),cy-wdxDisp(xx,wdxT,d)*5]);
  ptsNext.push([map(xx),cy-wdxDisp(xx,wdxT+d.T/16,d)*5]);
 }
 g+=wdxPoly(ptsNow,WDXBLUE,3,false,'现在的波形（局部）。');
 g+=wdxPoly(ptsNext,WDXGREEN,2.5,true,'沿传播方向微平移 T/16 后的波形（局部）。',.86);
 const xx=map(d.x0),ynow=cy-wdxDisp(d.x0,wdxT,d)*5,ynext=cy-wdxDisp(d.x0,wdxT+d.T/16,d)*5;
 g+=`<line x1="${xx}" y1="395" x2="${xx}" y2="490" stroke="${WDXRED}" stroke-width="1.7" stroke-dasharray="5 5" data-tip="x₀ 固定不变。"/>`;
 g+=`<circle cx="${xx}" cy="${ynow}" r="7" fill="${WDXRED}" data-tip="标记质点现在的位置。"/><circle cx="${xx}" cy="${ynext}" r="5" fill="${WDXGREEN}" data-tip="T/16 后同一质点的位置。"/>`;
 g+=wdxArrow(xx+13,ynow,xx+13,ynext,ynext<ynow?WDXGREEN:WDXORANGE,'',ynext<ynow?'质点下一时刻向上运动。':'质点下一时刻向下运动。');
 const dir=ynext<ynow?'向上运动':'向下运动';
 g+=xText(572,390,'判断结果','tm','middle','由微平移后的同一 x 位置读出。');
 g+=xText(572,421,dir,'th','middle','红色质点下一时刻的运动方向。');
 g+=xText(572,452,wdxDir==='right'?'波向右':'波向左','tm','middle','当前传播方向。');
 g+=xText(340,500,'方法：沿传播方向微平移波形 → 固定 x₀ → 比较新旧位移','tm','middle','不要把波形平移误认为质点迁移。');
 return g;
}
function wdxRender(){
 if(!$('xscene'))return;
 const d=wdxInputs();
 wdxOutputs(d);
 const disp=wdxDisp(d.x0,wdxT,d),vel=wdxVel(d.x0,wdxT,d);
 const vmax=d.A*2*Math.PI/d.T,state=Math.abs(vel)<vmax*.03?'转向瞬间':vel>0?'向上运动':'向下运动';
 $('xscene').innerHTML=wdxTop(d)+(wdxMode==='compare'?wdxCompare(d):wdxDirection(d));
 const shift=d.v*wdxT;
 $('readout').innerHTML=[
  wdxMetric('介质波速 v',fmt(d.V,'m/s'),'机械波速由介质决定；不同取值表示不同介质或传播条件的理想化模型。'),
  wdxMetric('频率 f / 周期 T',`${fmt(d.F,'Hz')} / ${fmt(d.T,'s')}`,'f 与 T 互为倒数。各质点周期等于波源周期。'),
  wdxMetric('波长 λ=v/f',fmt(d.L,'m'),'相位总相同的两个相邻质点间的距离；同一介质中 v 固定，f 增大则 λ 变小。'),
  wdxMetric('波形平移 Δx=vt',fmt(shift,'m'),`其中 v=${xf(d.v)} m/s，t=${xf(wdxT)} s。数值严格同步。`),
  wdxMetric(`x₀=${xf(d.x0)} m 位移`,fmt(disp,'cm'),'相对平衡位置的位移。向上为正、向下为负。'),
  wdxMetric('红色质点状态',state,'由同一 x₀ 处下一时刻位移判断；质点水平位置不变。')
 ].join('');
}
function wdxReset(){wdxT=0;wdxRender()}
function wdxSetPlaying(p){wdxPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function wdxSetMode(m){wdxMode=m;document.querySelectorAll('[data-wdmode]').forEach(b=>b.classList.toggle('on',b.dataset.wdmode===m));wdxRender()}
function wdxSetDir(m){wdxDir=m;document.querySelectorAll('[data-wddir]').forEach(b=>b.classList.toggle('on',b.dataset.wddir===m));wdxRender()}
function initExplorer(){
 ['wdV','wdF','wdX'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',wdxReset)});
 document.querySelectorAll('[data-wdmode]').forEach(b=>b.onclick=()=>wdxSetMode(b.dataset.wdmode));
 document.querySelectorAll('[data-wddir]').forEach(b=>b.onclick=()=>wdxSetDir(b.dataset.wddir));
 $('xplay').onclick=()=>wdxSetPlaying(!wdxPlaying);
 $('xreset').onclick=wdxReset;
 wdxRender();
 const loop=ts=>{if(wdxLastTs==null)wdxLastTs=ts;const dt=Math.min(.05,(ts-wdxLastTs)/1000);wdxLastTs=ts;if(wdxPlaying&&!document.hidden)wdxT+=dt;wdxRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

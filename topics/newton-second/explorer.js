/* 模拟器：两车对比 —— 按牛顿第二定律 a = F/m 直接计算的模拟，用于应用定律。
   参考点统一为车头（前缘）：两车出发时车头对齐，到达终点以车头触线为准，车宽不影响判定。 */
let simT=0,xlastTs=null,racing=false;
const X0=120,XEND=560,LM=15,SCALE=(XEND-X0)/LM,TS=0.5;
/* X0 出发时车头位置，XEND 终点线，LM 赛程（米），SCALE px/m；TS 为慢放倍率（两车一致） */

function carSVG(leftX,y,w,fill,label){
 const h=w>95?30:24,r=8;
 return `<g data-tip="小车视为质点，宽度只作示意；车头（前缘）是它的位置参考点。"><rect x="${leftX}" y="${y-h-2*r}" width="${w}" height="${h}" rx="6" fill="${fill}"/><circle cx="${leftX+w*0.25}" cy="${y-r}" r="${r}" fill="#334155"/><circle cx="${leftX+w*0.75}" cy="${y-r}" r="${r}" fill="#334155"/>${xText(leftX+w/2,y-h/2-r,label,'tm')}</g>`;
}
function arrowSVG(x1,y1,x2,y2,color,tip){
 const dx=x2-x1,len=Math.max(Math.abs(dx),1),ux=dx/len;
 const bx=x2-10*ux;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${y2}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${x2} ${y2} l${-10*ux} -5 l0 10 Z" fill="${color}"/></g>`;
}
const carW=m=>70+((m-0.5)/4.5)*40;

function renderRace(dt){
 if(racing)simT+=dt*TS;
 const F1=+$('inF1').value,m1=+$('inM1').value,F2=+$('inF2').value,m2=+$('inM2').value;
 $('of1').textContent=fmt(F1,'N');$('om1').textContent=fmt(m1,'kg');
 $('of2').textContent=fmt(F2,'N');$('om2').textContent=fmt(m2,'kg');
 const a1=F1/m1,a2=F2/m2;
 const state=a=>{
  const tEnd=a>0?Math.sqrt(2*LM/a):Infinity;
  const finished=simT>=tEnd;
  const t=finished?tEnd:Math.min(simT,tEnd);
  return{dist:finished?LM:0.5*a*t*t,v:finished?0:a*t,finished};
 };
 const s1=state(a1),s2=state(a2);
 const w1=carW(m1),w2=carW(m2);
 const front1=X0+s1.dist*SCALE,front2=X0+s2.dist*SCALE;
 /* 速度箭头的统一缩放：两车共用同一比例，保证都不超出画布且快慢比例不失真 */
 let vsc=5;
 if(!s1.finished&&s1.v>0)vsc=Math.min(vsc,(674-front1-4)/s1.v);
 if(!s2.finished&&s2.v>0)vsc=Math.min(vsc,(674-front2-4)/s2.v);
 vsc=Math.max(vsc,0.5);
 let g='';
 /* 终点线与路面 */
 g+=`<line x1="${XEND}" y1="34" x2="${XEND}" y2="296" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/>`;
 g+=xText(XEND,22,'终点','ts','middle','终点线。车头先触线的小车加速度更大。');
 g+=`<line x1="${X0}" y1="40" x2="${X0}" y2="290" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 6" opacity=".6"/>`;
 g+=xText(X0,22,'出发','ts','middle','出发线，两车头对齐。');
 g+=`<line x1="20" y1="120" x2="660" y2="120" stroke="#64748b" stroke-width="2.5"/><line x1="20" y1="252" x2="660" y2="252" stroke="#64748b" stroke-width="2.5"/>`;
 /* 上车 */
 g+=carSVG(front1-w1,120,w1,'#0284c7',xf(m1)+' kg');
 g+=xText(front1-w1/2,146,'上车','ts');
 if(!s1.finished){
  if(F1>0)g+=arrowSVG(front1,98,front1+F1*4,98,'#dc2626','拉力 F₁ 从车头出发，箭头长度与拉力大小成正比（两车同一比例）。');
  if(s1.v>0.05)g+=arrowSVG(front1-w1/2,66,front1-w1/2+s1.v*vsc,66,'#059669','速度 v₁ 箭头，长度与速度大小成正比；接近画布边缘时两车的速度箭头会一起按比例缩短，快慢比例不变。');
 }else g+=xText(front1-w1/2,58,'已到终点','ts','middle','这辆车已到终点停下，速度归零。');
 /* 下车 */
 g+=carSVG(front2-w2,252,w2,'#7c3aed',xf(m2)+' kg');
 g+=xText(front2-w2/2,278,'下车','ts');
 if(!s2.finished){
  if(F2>0)g+=arrowSVG(front2,230,front2+F2*4,230,'#dc2626','拉力 F₂ 从车头出发，箭头长度与拉力大小成正比（两车同一比例）。');
  if(s2.v>0.05)g+=arrowSVG(front2-w2/2,198,front2-w2/2+s2.v*vsc,198,'#059669','速度 v₂ 箭头，长度与速度大小成正比；接近画布边缘时两车的速度箭头会一起按比例缩短，快慢比例不变。');
 }else g+=xText(front2-w2/2,190,'已到终点','ts','middle','这辆车已到终点停下，速度归零。');
 $('xscene').innerHTML=g;
 const cards=[
  ['上车加速度 a₁=F₁/m₁',fmt(a1,'m/s²'),'合力除以质量。水平面光滑，拉力就是合力。'],
  ['下车加速度 a₂=F₂/m₂',fmt(a2,'m/s²'),'合力除以质量。水平面光滑，拉力就是合力。'],
  ['上车速度 v₁',fmt(s1.v,'m/s'),(s1.finished?'已到达终点，车停下，速度归零。':'v = at，从静止开始均匀增加。')],
  ['下车速度 v₂',fmt(s2.v,'m/s'),(s2.finished?'已到达终点，车停下，速度归零。':'v = at，从静止开始均匀增加。')],
  ['时间 t',fmt(simT,'s'),'慢放后的计时，两车共用同一时钟。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}

function initExplorer(){
 const reset=()=>{simT=0;racing=false;$('btnGo').textContent='▶ 开始';$('btnGo').classList.add('on')};
 $('btnGo').onclick=()=>{racing=!racing;$('btnGo').textContent=racing?'❚❚ 暂停':'▶ 开始'};
 $('btnReset').onclick=reset;
 ['inF1','inM1','inF2','inM2'].forEach(id=>$(id).addEventListener('input',reset));
 const loop=ts=>{if(xlastTs==null)xlastTs=ts;const dt=Math.min(.05,(ts-xlastTs)/1000);xlastTs=ts;if(!document.hidden)renderRace(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

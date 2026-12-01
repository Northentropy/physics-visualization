/* 实验台：椭圆轨道模拟。偏心率和半长轴可调，行星按开普勒方程真实解算（面积速度恒定），
   两块扇形用相等时间窗口扫出的真实多边形面积，shoelace 公式求积。 */
let xpT=0,xpLastTs=null,xpPlaying=true;
const XSUN='#f59e0b',XAR1='#ea580c',XAR2='#7c3aed',XGRAY2='#64748b';

function xMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function xEccPos(cx,cy,a,b,e,M){
 const E=keplerE(M,e);
 return[cx-a*Math.cos(E),cy+b*Math.sin(E),E];
}
/* 时间窗 m1..m2（平近点角）扫过的面积，单位 AU²。
   精确积分：dA/dE = ab(1−e·cosE)/2，对窗口解析求值，不用多边形近似。 */
function sweptArea(a,b,e,m1,m2){
 let E1=keplerE(m1,e),E2=keplerE(m2,e);
 if(E2<E1)E2+=TAU; /* 窗口跨过 M=0 时把 E 展开到连续支 */
 return Math.abs(.5*a*b*((E2-E1)-e*(Math.sin(E2)-Math.sin(E1))));
}
function wedgePathAU(cx,cy,a,b,e,s,m1,m2,n){
 const c=a*e;let d=`M${(cx-c*s).toFixed(1)} ${cy}`;
 for(let i=0;i<=n;i++){
  const M=m1+(m2-m1)*i/n,E=keplerE(M,e);
  d+=` L${(cx-a*s*Math.cos(E)).toFixed(1)} ${(cy+b*s*Math.sin(E)).toFixed(1)}`;
 }
 return d+' Z';
}

function xpRender(){
 const e=+$('inEc').value,a=+$('inAx').value,frac=+$('inDt').value;
 $('oec').textContent=e.toFixed(2);
 $('oax').textContent=a.toFixed(2)+' AU';
 $('odt').textContent=frac.toFixed(2)+' T';
 const b=a*Math.sqrt(1-e*e),c=a*e;
 const s=Math.min(205/a,128/b);
 const cx=225,cy=162;
 const Tyr=Math.pow(a,1.5);
 const dm=TAU*frac;
 /* 行星位置：屏幕周期约 4.5×Tyr 秒 */
 const M=xpT*TAU/(4.5*Tyr);
 const[px,py,E]=xEccPos(cx,cy,a*s,b*s,e,M);
 const sunx=cx-c*s,suny=cy;
 /* 扇形：近处窗口 M∈[π-dm/2,π+dm/2]，远处窗口 M∈[-dm/2,dm/2] */
 const m1a=-dm/2,m1b=dm/2,m2a=Math.PI-dm/2,m2b=Math.PI+dm/2;
 const A1=sweptArea(a,b,e,m1a,m1b),A2=sweptArea(a,b,e,m2a,m2b);
 /* 速度箭头：vis-viva 相对比例，方向沿椭圆切线 */
 const rNow=a*(1-e*Math.cos(E));
 const vv=Math.sqrt(2/rNow-1/a),vp=Math.sqrt(2/(a*(1-e))-1/a);
 const vlen=16+44*vv/vp;
 let dx=(a*s)*Math.sin(E),dy=(b*s)*Math.cos(E);const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
 /* 扇形标签：A₂ 在轴线上 0.55 处、垂直下移避开"半长轴 a"文字与虚线；
    A₁ 沿近日点方向取一半，离太阳太近时外推并加大垂直偏移，保证不压太阳。 */
 const dp=a*s-c*s;
 const clamped=dp*0.5<36;
 const d1=Math.max(dp*0.5,36);
 const l1x=sunx-d1,l1y=cy+(clamped?-22:14);
 const l2x=sunx+(c*s+a*s)*.55,l2y=cy+17;
 let g='';
 g+=xText(340,16,'椭圆轨道模拟：太阳在左焦点（画面不按真实比例）','th');
 g+=`<ellipse cx="${cx}" cy="${cy}" rx="${(a*s).toFixed(1)}" ry="${(b*s).toFixed(1)}" fill="none" stroke="${XGRAY2}" stroke-width="2" data-tip="行星的椭圆轨道。半长轴 a=${a.toFixed(2)} AU，偏心率 e=${e.toFixed(2)}。"/>`;
 g+=`<path d="${wedgePathAU(cx,cy,a,b,e,s,m1a,m1b,90)}" fill="${XAR1}" fill-opacity=".3" data-tip="橙色扇形：行星靠近太阳时，在 Δt 内扫过的面积 A₁。"/>`;
 g+=`<path d="${wedgePathAU(cx,cy,a,b,e,s,m2a,m2b,90)}" fill="${XAR2}" fill-opacity=".28" data-tip="紫色扇形：行星远离太阳时，在相等的 Δt 内扫过的面积 A₂。A₁ 与 A₂ 总是相等。"/>`;
 /* 椭圆中心与半长轴 */
 g+=`<circle cx="${cx}" cy="${cy}" r="3" fill="${XGRAY2}" data-tip="椭圆中心。注意：太阳不在中心，而在焦点上。"/>`;
 g+=`<line x1="${cx}" y1="${cy}" x2="${(cx+a*s).toFixed(1)}" y2="${cy}" stroke="${XGRAY2}" stroke-width="1.6" stroke-dasharray="5 4" data-tip="半长轴 a：椭圆中心到顶点的距离。"/>`;
 g+=xText(cx+a*s*.5,cy-10,'半长轴 a','ts');
 /* 太阳 */
 g+=`<circle cx="${sunx}" cy="${suny}" r="15" fill="${XSUN}" data-tip="太阳在椭圆的一个焦点上，不在中心。"/>`;
 g+=xText(sunx,suny+30,'太阳','ts');
 /* 面积标签 */
 g+=xText(l1x,l1y,'A₁','tm','','靠近太阳处扫过的面积。');
 g+=xText(l2x,l2y,'A₂','tm','','远离太阳处扫过的面积。');
 /* 行星与速度箭头 */
 const bx=px+dx*vlen-8*dx,by=py+dy*vlen-8*dy;
 g+=`<g data-tip="蓝色箭头：速度方向沿切线，长度表示相对快慢——近快远慢。"><line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px+dx*vlen).toFixed(1)}" y2="${(py+dy*vlen).toFixed(1)}" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/><circle cx="${(px+dx*vlen).toFixed(1)}" cy="${(py+dy*vlen).toFixed(1)}" r="4" fill="#0284c7"/></g>`;
 g+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8.5" fill="#0284c7" data-tip="行星。当前日心距 r=${xf(rNow)} AU。"/>`;
  /* 行星标签自适应避让：8 个方向候选，按与轴线、其他标签、太阳、速度箭头、面板的距离打分 */
 const halfTx=cx+a*s*.5;
 const boxes=[[halfTx-36,cy-19,halfTx+36,cy-2],[l2x-13,l2y-8,l2x+13,l2y+8],[l1x-13,l1y-8,l1x+13,l1y+8],[sunx-16,cy+22,sunx+16,cy+38]];
 const ax1=px,ay1=py,ax2=px+dx*vlen,ay2=py+dy*vlen;
 let bestL=[px+18,py-18],bs=-1e9;
 for(let k=0;k<8;k++){
  const an=k*Math.PI/4,lx=px+Math.cos(an)*26,ly=py+Math.sin(an)*26;
  let sc=0;
  if(lx<24||lx>440||ly<30||ly>302)sc-=200;
  if(Math.abs(ly-cy)<10&&lx>cx-8&&lx<cx+a*s+8)sc-=40;
  for(const[bx0,by0,bx1,by1]of boxes)if(lx>bx0&&lx<bx1&&ly>by0&&ly<by1)sc-=60;
  if(Math.hypot(lx-sunx,ly-suny)<28)sc-=80;
  /* 到速度箭头线段的距离 */
  const vx=ax2-ax1,vy=ay2-ay1,vl=Math.hypot(vx,vy)||1;
  const tt=Math.max(0,Math.min(1,((lx-ax1)*vx+(ly-ay1)*vy)/(vl*vl)));
  if(Math.hypot(lx-(ax1+vx*tt),ly-(ay1+vy*tt))<11)sc-=50;
  if(sc>bs){bs=sc;bestL=[lx,ly]}
 }
 g+=xText(bestL[0],bestL[1],'行星','ts');
 /* 右侧面板 */
 g+=`<rect x="455" y="36" width="212" height="252" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(561,62,'边看边算','th');
 g+=xText(561,98,`周期 T = a^1.5 = ${xf(Tyr)} 年`,'tm');
 g+=xText(561,130,`近日距 a(1−e) = ${xf(a*(1-e))} AU`,'tm');
 g+=xText(561,162,`远日距 a(1+e) = ${xf(a*(1+e))} AU`,'tm');
 g+=xText(561,200,`A₁ = ${xf(A1)} AU²`,'tm');
 g+=xText(561,232,`A₂ = ${xf(A2)} AU²`,'tm');
 g+=xText(561,264,'相等 Δt → A₁ = A₂','ts');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xMetric('周期 T',fmt(Tyr,'年'),'由开普勒第三定律 T²=a³（a 用 AU、T 用年时 k=1）。a 越大周期越长。'),
  xMetric('近日距 / 远日距',xf(a*(1-e))+' / '+xf(a*(1+e))+' AU','a(1−e) 与 a(1+e)。e 越大两者差别越悬殊。'),
  xMetric('面积 A₁（近日侧）',fmt(A1,'AU²'),'行星靠近太阳时在 Δt 内扫过的面积。'),
  xMetric('面积 A₂（远日侧）',fmt(A2,'AU²'),'行星远离太阳时在同样 Δt 内扫过的面积。与 A₁ 相等——这就是开普勒第二定律。')
 ].join('');
}

function xpSetPlaying(p){xpPlaying=p;const el=$('xplay');el.textContent=p?'❚❚ 暂停':'▶ 继续';el.classList.toggle('on',p)}
function initExplorer(){
 ['inEc','inAx','inDt'].forEach(id=>$(id).addEventListener('input',xpRender));
 $('xplay').onclick=()=>xpSetPlaying(!xpPlaying);
 $('xreset').onclick=()=>{xpT=0;xpRender()};
 $('xpreset').onclick=ev=>{
  const btn=ev.target.closest('[data-ps]');if(!btn)return;
  const ps={earth:[0.017,1.00],mars:[0.093,1.52],flat:[0.60,1.20]}[btn.dataset.ps];
  $('inEc').value=ps[0];$('inAx').value=ps[1];xpRender();
 };
 xpRender();
 const loop=ts=>{if(xpLastTs==null)xpLastTs=ts;const dt=Math.min(.05,(ts-xpLastTs)/1000);xpLastTs=ts;if(xpPlaying&&!document.hidden)xpT+=dt;xpRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

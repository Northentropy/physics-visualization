/* 万有引力实验台：调参观察 + 平方反比小测 */
let gMode='explore',gGuess=null;
const GG=6.67e-11,XRED='#dc2626',XBLUE='#0284c7',XPURPLE='#7c3aed',XCYAN='#0891b2',XGRAY='#64748b';
function gxArrow(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+14,y2-10,label,'tm'):''}</g>`;
}
function gsci(v){
 if(!Number.isFinite(v))return'—';
 if(v===0)return'0';
 const a=Math.abs(v);
 if(a>=0.01)return xf(v);
 const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
 const sup=String(e).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 return `${m.toPrecision(3)}×10${sup}`;
}
function gmetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function gVals(){
 return{m1:+$('inM1').value,m2:+$('inM2').value,r:+$('inR').value,q:+$('inQ').value};
}
function gOutputs(m1,m2,r,q){
 $('om1').textContent=fmt(m1,'kg');$('om2').textContent=fmt(m2,'kg');$('or').textContent=fmt(r,'m');$('oq').textContent=`${xf(q)} 倍`;
}
function gBody(x,y,r,fill,label,tip){
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--surface)"/>${xText(x,y+r+20,label,'ts')}</g>`;
}
function gDrawBodies(m1,m2,r,F,maxVisualR=170,caption='两个均匀球体相互吸引'){
 const cx=340,cy=168;
 const sep=110+180*(r-.5)/4.5;
 const x1=cx-sep/2,x2=cx+sep/2;
 const rr1=20+13*Math.cbrt(m1/100),rr2=20+13*Math.cbrt(m2/100);
 const len=34+52*(Math.log10(F/(GG*10*10/25)+1)/Math.log10(10001));
 let g='';
 g+=xText(340,22,caption,'th');
 g+=`<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${XBLUE}" stroke-width="2.6" stroke-dasharray="6 5" data-tip="蓝色虚线表示球心间距 r，不是表面间距。"/>`;
 g+=xText(cx,cy-48,`r = ${xf(r)} m`,'tm');
 g+=gBody(x1,cy,rr1,XPURPLE,`m₁ = ${xf(m1)} kg`,'物体 1，按均匀球体处理。');
 g+=gBody(x2,cy,rr2,XCYAN,`m₂ = ${xf(m2)} kg`,'物体 2，按均匀球体处理。');
 const len1=Math.min(len,sep/2-5),len2=Math.min(len,sep/2-5);
 g+=gxArrow(x1,cy,x1+len1,cy,XRED,'','物体 1 受到物体 2 的吸引，箭头从物体 1 的中心出发、指向物体 2。');
 g+=gxArrow(x2,cy,x2-len2,cy,XRED,'','物体 2 受到物体 1 的吸引，箭头从物体 2 的中心出发、指向物体 1。');
 g+=xText(x1+len1+8,cy-18,'F₁','tm');
 g+=xText(x2-len2-8,cy+23,'F₂','tm');
 g+=`<rect x="92" y="262" width="496" height="52" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(340,283,`F = Gm₁m₂/r² = ${gsci(F)} N`,'th');
 g+=xText(340,304,'箭头长度按对数缩放，只表示相对变化','ts');
 return g;
}
function renderExplore(){
 const{m1,m2,r}=gVals(),q=+$('inQ').value;gOutputs(m1,m2,r,q);
 const F=GG*m1*m2/(r*r),F1m=GG*m1*m2,ratio=F/F1m;
 $('xscene').innerHTML=gDrawBodies(m1,m2,r,F,170,'调一调：质量相乘，距离平方反比');
 $('readout').innerHTML=[
  gmetric('万有引力 F',`${gsci(F)} N`,'由 F=Gm₁m₂/r² 计算；G 取 6.67×10⁻¹¹ N·m²/kg²。'),
  gmetric('与 r=1 m 时相比',`${xf(ratio*100)}%`,'质量不变时，这个比例就是 1/r²；例如 r=2 m 时为 25%。'),
  gmetric('m₁ 加倍的影响','F 也加倍','m₁m₂ 是乘积，任一质量加倍，力都加倍。'),
  gmetric('r 加倍的影响','F 变为 1/4','这是平方反比：不是减半，而是减到四分之一。')
 ].join('');
}
function renderInverse(){
 const{m1,m2}=gVals(),q=+$('inQ').value;gOutputs(m1,m2,+$('inR').value,q);
 const F0=GG*m1*m2,Fq=F0/(q*q),pct=100/(q*q);
 let g='';
 g+=xText(340,22,`质量不变，距离变为原来的 ${xf(q)} 倍`,'th');
 /* 参考状态 */
 g+=xText(175,70,'原来：r₀ = 1 m','tm');
 g+=gBody(115,134,25,XPURPLE,'m₁','物体 1。')+gBody(235,134,25,XCYAN,'m₂','物体 2。');
 g+=`<line x1="115" y1="134" x2="235" y2="134" stroke="${XBLUE}" stroke-width="2.4" stroke-dasharray="5 5"/>`;
 /* 新状态 */
 const sep=80+50*q,x3=510-sep/2,x4=510+sep/2;
 g+=xText(510,70,`现在：r = ${xf(q)}r₀`,'tm');
 g+=gBody(x3,134,25,XPURPLE,'m₁','质量不变。')+gBody(x4,134,25,XCYAN,'m₂','质量不变。');
 g+=`<line x1="${x3}" y1="134" x2="${x4}" y2="134" stroke="${XBLUE}" stroke-width="2.4" stroke-dasharray="5 5"/>`;
 /* 比例条 */
 const bw=170/Math.max(1,q*q);
 g+=xText(132,218,'原来的力 F₀','ts');
 g+=`<rect x="230" y="204" width="170" height="22" rx="7" fill="${XRED}" opacity=".82" data-tip="把原来的力作为 100%。"/>`;
 g+=xText(410,215,'100%','tm','start');
 g+=xText(132,260,'现在的力 F','ts');
 g+=`<rect x="230" y="246" width="${Math.max(2,bw)}" height="22" rx="7" fill="${XRED}" opacity=".82" data-tip="质量不变时，力与距离平方成反比。"/>`;
 g+=xText(410,257,`${xf(pct)}%`,'tm','start');
 g+=`<rect x="48" y="286" width="584" height="38" rx="11" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const msg=gGuess==null?`先在上面选一个预测，再看这里`:gGuess==='q2'?`答对了：r 变为 ${xf(q)} 倍，F 变为 1/${xf(q)}² = 1/${xf(q*q)}`:`再想想：不是 1/q，也不是不变；平方反比是 1/q²`;
 g+=xText(340,305,msg,'tm');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  gmetric('原来的力 F₀',`${gsci(F0)} N`,'取 r₀=1 m，用当前两个质量计算。'),
  gmetric('现在的力 F',`${gsci(Fq)} N`,'模拟测量值由公式生成，用来练习读关系，不是独立实验证明。'),
  gmetric('力的比例',`1/${xf(q*q)}`,'距离变为 q 倍，力变为 1/q²。'),
  gmetric('q = 2 时','25%','距离加倍，力减到四分之一。')
 ].join('');
}
function gxRender(){if(gMode==='explore')renderExplore();else renderInverse()}
function initExplorer(){
 $('gmodes').onclick=e=>{const b=e.target.closest('[data-gmode]');if(!b)return;gMode=b.dataset.gmode;[...$('gmodes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-explore').hidden=gMode!=='explore';$('xp-inverse').hidden=gMode!=='inverse';gxRender()};
 ['inM1','inM2','inR','inQ'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='inQ'){gGuess=null;[...$('guessbar').children].forEach(x=>x.classList.remove('on'))}gxRender()}));
 $('guessbar').onclick=e=>{const b=e.target.closest('[data-guess]');if(!b)return;gGuess=b.dataset.guess;[...$('guessbar').children].forEach(x=>x.classList.toggle('on',x===b));gxRender()};
 $('resetGuess').onclick=()=>{gGuess=null;[...$('guessbar').children].forEach(x=>x.classList.remove('on'));gxRender()};
 gxRender();
}

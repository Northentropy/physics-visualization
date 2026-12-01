/* 实验台：调 v/c，看时间延缓、长度收缩与经典近似误差 */
let xpT=0,xpLastTs=null,xpPlaying=true,xpBeta=0.6;
const XGREEN='#059669',XAMBER='#d97706',XPURPLE='#7c3aed',XGRAY='#64748b',XORANGE='#ea580c',XYELLOW='#eab308';

/* 小数值用科学记数法（上标）显示，避免四舍五入成 0 */
function xSci(v,digits=3){
 if(!Number.isFinite(v))return'0';
 if(v===0)return'0';
 const a=Math.abs(v);
 if(a>=0.001)return xf(v);
 const ex=Math.floor(Math.log10(a));
 const mant=(v/Math.pow(10,ex)).toPrecision(digits).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
 const sup=String(ex).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
 return `${mant}×10${sup}`;
}
function xpClock(x,y,r,angle,color,label,sub){
 const a=angle-Math.PI/2,hx=x+r*.7*Math.cos(a),hy=y+r*.7*Math.sin(a);
 let ticks='';for(let k=0;k<12;k++){const q=k*Math.PI/6,c1=Math.cos(q),s1=Math.sin(q);ticks+=`<line x1="${x+r*.86*c1}" y1="${y+r*.86*s1}" x2="${x+r*.97*c1}" y2="${y+r*.97*s1}" stroke="var(--muted)" stroke-width="1.5"/>`}
 return `<g data-tip="${esc(label)}：${esc(sub)}"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2"/>${ticks}<line x1="${x}" y1="${y}" x2="${hx}" y2="${hy}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.2" fill="${color}"/>${xText(x,y+r+16,label,'ts')}</g>`;
}
function xpMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}

function xpRender(){
 const beta=xpBeta,gamma=1/Math.sqrt(1-beta*beta),inv=1/gamma;
 $('obeta').textContent=beta>=0.001?xf(beta):xSci(beta);
 let g='';
 g+=xText(340,18,'从地面参考系看：运动的钟变慢 · 运动的杆变短','th');
 /* 左：两只钟 */
 const cyC=128,rC=52;
 const angG=xpT*1.4,angM=xpT*1.4/gamma;
 g+=xpClock(105,cyC,rC,angM,XPURPLE,'运动的钟 · Δτ','随物体一起运动的钟，测得时间间隔 Δτ。');
 g+=xpClock(265,cyC,rC,angG,XGREEN,'地面上的钟 · Δt','地面参考系的钟，测得时间间隔 Δt。Δt 总大于 Δτ。');
 const diff0=gamma-1;
 if(beta>0&&diff0>=1e-6){
  g+=xText(185,cyC+86,`地面钟走 1 圈时，运动的钟只走 ${xf(inv)} 圈`,'ts','middle','指针转速按 Δt/Δτ 的比例绘制。');
 }else if(beta>0){
  g+=xText(185,cyC+86,'这个速度下两只钟快慢几乎相同','ts','middle','差异不到百万分之一圈，画面上分辨不出来。');
 }else{
  g+=xText(185,cyC+86,'静止时两只钟快慢相同','ts','middle','v=0 时 Δt=Δτ。');
 }
 /* 右：长度收缩 */
 const x0=392,l0=236,lenL=l0/gamma,yR=96;
 g+=xText(510,48,'沿运动方向的杆','tm','middle','杆沿运动方向放置。');
 g+=`<rect x="${x0}" y="${yR}" width="${l0}" height="14" rx="7" fill="none" stroke="${XGRAY}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="虚线框：与杆相对静止时测得的杆长 l₀。"/>`;
 g+=xText(x0+l0/2,yR-12,'静止长度 l₀','ts','middle','与杆相对静止的人测得的杆长。');
 const yM=yR+62;
 if(lenL>0.5)g+=`<rect x="${x0}" y="${yM}" width="${lenL}" height="14" rx="${Math.min(7,lenL/2)}" fill="${XAMBER}" data-tip="橙色杆：以 v 相对杆运动的人测得的杆长 l = l₀√(1−(v/c)²)。"/>`;
 const ltxt=beta>0&&diff0<1e-6?'相对杆以 v 运动的观察者测得：l ≈ l₀':`相对杆以 v 运动的观察者测得：l = ${xf(inv)} l₀`;
 g+=xText(x0+l0/2,yM+34,ltxt,'tm','middle','长度收缩：以 v 相对杆运动的观察者测得的杆长 l 总小于静止长度 l₀。');
 if(beta>0)g+=`<g data-tip="绿色箭头表示杆相对观察者的运动速度 v。"><line x1="${x0}" y1="${yM+52}" x2="${x0+34+beta*60}" y2="${yM+52}" stroke="${XGREEN}" stroke-width="3" stroke-linecap="round"/><path d="M${x0+44+beta*60} ${yM+52} L${x0+30+beta*60} ${yM+47} L${x0+30+beta*60} ${yM+57} Z" fill="${XGREEN}"/>${xText(x0+52+beta*60,yM+52,'v','tm','start')}</g>`;
 /* 底部结论条 */
 const diff=gamma-1;
 let verdict,vtip;
 if(beta===0){verdict='静止：没有相对论效应';vtip='v=0 时 Δt=Δτ，l=l₀。'}
 else if(diff<1e-6){verdict='这么慢：相对论效应微乎其微，牛顿力学足够精确';vtip='教材结论：速度远小于光速时，相对论与牛顿力学的结论没有区别。'}
 else if(diff<0.01){verdict='差异很小：牛顿力学仍是很好的近似';vtip='牛顿力学是相对论在低速下的良好近似。'}
 else if(diff<0.5){verdict='差异可以测量：高速场景要考虑相对论';vtip='时间延缓和长度收缩已经不能忽略。'}
 else{verdict='接近光速：经典结果明显失效，必须用相对论';vtip='μ 子等高速粒子的寿命现象只能用相对论时空观解释。'}
 g+=`<rect x="40" y="238" width="600" height="40" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(340,258,verdict,'tm','middle',vtip);
 $('xscene').innerHTML=g;
 const muLife=3.0*gamma;
 $('readout').innerHTML=[
  xpMetric('时间延缓 Δt/Δτ',beta>0&&diff<1e-6?'≈1':xf(gamma),'同样的动作，地面测得的时间 Δt 是随物体运动的参考系中 Δτ 的这么多倍。'),
  xpMetric('长度收缩 l/l₀',beta>0&&diff<1e-6?'≈1':xf(inv),'在杆以 v 运动的参考系中测得的长度是静止长度的这么多倍，总小于 1。'),
  xpMetric('经典近似偏差 (Δt−Δτ)/Δτ',diff===0?'0':xSci(diff*100)+' %','相对差异占的百分比。越接近光速越大；远小于光速时几乎为零，这就是低速时牛顿力学足够精确的原因。'),
  xpMetric('μ 子例：地面看到的平均寿命',beta<1e-9?'3 μs':`${xSci(muLife)} μs`,'教材数据：μ 子在自身参考系中平均寿命 3.0 μs。以当前速度飞行时，地面观测者测得的平均寿命是 3.0×(Δt/Δτ)。0.99c 时约为 21 μs。')
 ].join('');
}

function xpSetPlaying(p){xpPlaying=p;const el=$('xplay');if(el){el.textContent=p?'❚❚ 暂停':'▶ 继续';el.classList.toggle('on',p)}}
function xpReset(){xpT=0;xpRender()}

function initExplorer(){
 $('inBeta').addEventListener('input',e=>{xpBeta=+e.target.value;xpRender()});
 $('xpresets').onclick=e=>{const b=e.target.closest('[data-beta]');if(!b)return;xpBeta=+b.dataset.beta;$('inBeta').value=xpBeta;xpRender()};
 $('xplay').onclick=()=>xpSetPlaying(!xpPlaying);
 $('xreset').onclick=xpReset;
 xpRender();
 const loop=ts=>{if(xpLastTs==null)xpLastTs=ts;const dt=Math.min(.05,(ts-xpLastTs)/1000);xpLastTs=ts;if(xpPlaying&&!document.hidden)xpT+=dt;xpRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

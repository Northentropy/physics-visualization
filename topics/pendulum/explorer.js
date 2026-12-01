/* 单摆实验台：自由探究 + 测量重力加速度两种模式。所有摆动按 θ=θ₀cos(2πt/T)、T=2π√(l/g) 逐帧计算，使用真实秒表时间。 */
let pdT=0,pdPlaying=true,pdLastTs=null,pdMode='free',pdCmp=true;
let pdRel=false,pdRelT=0,pdTiming=false,pdTimeStart=0,pdTimeStop=null,pdTargetN=3,pdMT=0;
const PDGRAY='#64748b',PDBLUE='#0284c7',PDAMBER='#d97706',PDGREEN='#059669',PDORANGE='#ea580c',PDPURPLE='#7c3aed',PDCYAN='#0891b2';
const pdPeriod=(l,g)=>2*Math.PI*Math.sqrt(l/g);
const pdTheta=(th0,l,g,t)=>th0*Math.PI/180*Math.cos(2*Math.PI*t/pdPeriod(l,g));
function pdMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
/* 画一只单摆：支架、摆线（始终连接悬点和摆球边缘）、摆球、平衡位置虚线、摆角弧线。返回 SVG 片段。 */
function pdDrawPend(px,py,scale,l,th,r,fill,opts){
 const Lpx=l*scale,bx=px+Lpx*Math.sin(th),by=py+Lpx*Math.cos(th);
 const len=Math.hypot(bx-px,by-py)||1,ux=(bx-px)/len,uy=(by-py)/len;
 let g='';
 g+=`<line x1="${px-42}" y1="${py}" x2="${px+42}" y2="${py}" stroke="${PDGRAY}" stroke-width="4" stroke-linecap="round" data-tip="悬点固定在横梁上。"/>`;
 for(let i=-1;i<=1;i++)g+=`<line x1="${px+i*26-7}" y1="${py}" x2="${px+i*26+7}" y2="${py-12}" stroke="${PDGRAY}" stroke-width="2.4" stroke-linecap="round"/>`;
 g+=`<line x1="${px}" y1="${py+5}" x2="${px}" y2="${py+Lpx+26}" stroke="${PDBLUE}" stroke-width="1.8" stroke-dasharray="7 6" data-tip="蓝色虚线经过平衡位置 O（最低点）。"/>`;
 g+=`<line x1="${px}" y1="${py}" x2="${bx-ux*r}" y2="${by-uy*r}" stroke="${PDGRAY}" stroke-width="2.4" stroke-linecap="round" data-tip="细线不可伸长、质量忽略，始终连接悬点和摆球。"/>`;
 if(Math.abs(th)>.002){
  const R=44,a=[];for(let i=0;i<=16;i++){const aa=th*i/16;a.push([px+R*Math.sin(aa),py+R*Math.cos(aa)].join(','))}
  g+=`<polyline points="${a.join(' ')}" fill="none" stroke="${PDGREEN}" stroke-width="2.2" data-tip="绿色弧线标出摆线与竖直方向的夹角 θ。"/>`;
 }
 g+=`<circle cx="${px}" cy="${py+Lpx}" r="4" fill="${PDBLUE}" data-tip="平衡位置 O：摆球静止时的最低点。"/>`;
 g+=xText(px+18,py+Lpx,'O','tiny','start','平衡位置。');
 g+=`<circle cx="${bx}" cy="${by}" r="${r}" fill="${fill}" data-tip="${esc(opts.bobTip||'摆球。')}"/>`;
 if(opts.label)g+=xText(px,py+Lpx+(opts.labelDy??44),opts.label,'ts','middle',opts.labelTip||'');
 return g;
}
function pdFreeInputs(){
 return {l:+$('inLen').value,ang:+$('inAng').value,m:+$('inMass').value,g:+$('inGrav').value};
}
function pdFreeOutputs(){
 const{l,ang,m,g}=pdFreeInputs();
 $('olen').textContent=fmt(l,'m');
 $('oang').textContent=xf(ang)+'°';
 $('omass').textContent=fmt(m,'kg');
 $('ograv').textContent=fmt(g,'m/s²');
}
function pdRenderFree(){
 const{l,ang,m,g}=pdFreeInputs();
 pdFreeOutputs();
 const T=pdPeriod(l,g),th=pdTheta(ang,l,g,pdT),thDeg=th*180/Math.PI;
 const r=8+14*Math.sqrt(m/.5);
 const scale=140,px=pdCmp?220:340,py=46;
 let svg='';
 svg+=xText(340,20,'单摆自由探究（真实时间）','th');
 svg+=pdDrawPend(px,py,scale,l,th,r,PDAMBER,{bobTip:'主摆摆球。位置严格按简谐运动规律逐帧计算。',label:`主摆 · l=${fmt(l,'m')}`,labelTip:'主摆参数由滑块控制。'});
 if(pdCmp){
  const thC=pdTheta(5,1,9.8,pdT);
  svg+=pdDrawPend(500,py,scale,1,thC,15,PDCYAN,{bobTip:'对比摆摆球。参数固定：摆长 1 m、g 取 9.8 m/s²、摆角 5°。',label:'对比摆 · l=1 m · g=9.8',labelTip:'参考摆参数固定，用来直接比较快慢。'});
 }
 const n=Math.floor(pdT/T);
 const ph=2*Math.PI*pdT/T;
 const turning=Math.abs(Math.cos(ph))>.985;
 const dir=turning?'转向瞬间':(Math.sin(ph)>0?'向左运动':'向右运动');
 const rel=turning?'在最大偏角附近':(Math.sin(2*ph)>0?'正在靠近平衡位置':'正在远离平衡位置');
 $('xscene').innerHTML=svg;
 $('readout').innerHTML=[
  pdMetric('周期 T（公式值）',fmt(T,'s'),'T=2π√(l/g) 的计算值；摆动按它实时运行，可用秒表核对。'),
  pdMetric('已计全振动',`${n} 次`,'从释放或重置后开始统计的完整全振动次数。'),
  pdMetric('当前摆角',`${xf(thDeg)}°`,'正值表示在平衡位置右侧，负值在左侧。摆角超过约 5° 时真实单摆会略微偏离简谐运动。'),
  pdMetric('频率 f',fmt(1/T,'Hz'),'f=1/T，每秒完成的全振动次数。'),
  pdMetric('运动方向',dir,'由下一时刻位置怎样变化决定：位移为正（右侧）也可能正在向左运动。'),
  pdMetric('与平衡位置',rel,'靠近还是远离平衡位置，要看运动方向和所在侧，不能只看位移正负。')
 ].join('');
}
function pdRenderMeasure(){
 const l=+$('inMLen').value;
 $('omlen').textContent=fmt(l,'m');
 const gTrue=9.8,T=pdPeriod(l,gTrue),ang=4;
 const t=pdRel?pdMT-pdRelT:0;
 const th=pdRel?pdTheta(ang,l,gTrue,t):ang*Math.PI/180;
 const scale=170,px=250,py=52;
 let svg='';
 svg+=xText(340,20,'实验：用单摆测量重力加速度','th');
 svg+=pdDrawPend(px,py,scale,l,th,16,PDAMBER,{bobTip:'实验摆球。摆角约 4°，满足小角度条件。',label:`实验摆 · 摆长 ${fmt(l,'m')}`,labelTip:'摆长是悬点到球心的距离。'});
 /* 右侧停表面板 */
 const bx=480,bw=180;
 svg+=`<rect x="${bx-10}" y="52" width="${bw+20}" height="250" rx="12" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="停表与计数面板。"/>`;
 svg+=xText(bx+bw/2,78,'停表与计数','tm');
 let elapsed=0,count=0;
 if(pdTiming){
  const now=pdTimeStop!=null?pdTimeStop:pdMT;
  elapsed=now-pdTimeStart;
  count=Math.floor(elapsed/T);
 }
 svg+=xText(bx+bw/2,118,pdTiming?`${xf(elapsed)} s`:'— s','th','开始计时后显示总时间 t。');
 svg+=xText(bx+bw/2,152,pdTiming?`已数 ${count} / ${pdTargetN} 次`:'未计时','tm','计数器按理想摆动辅助计数；真实实验中要自己数，不能漏记或多记。');
 if(!pdRel)svg+=xText(bx+bw/2,196,'先释放摆球','ts');
 else if(!pdTiming)svg+=xText(bx+bw/2,196,'经过最低点瞬间开始计时','ts');
 else if(pdTimeStop==null)svg+=xText(bx+bw/2,196,count>=pdTargetN?'数够了，经过最低点瞬间停止':'计时中……','ts');
 else svg+=xText(bx+bw/2,196,'已完成一次测量','ts');
 svg+=xText(px,386,'提示：开始和停止都卡在摆球经过最低点的瞬间，误差最小','ts');
 $('xscene').innerHTML=svg;
 let rows;
 if(pdTimeStop!=null&&count>=1){
  const Tm=elapsed/count,gm=4*Math.PI*Math.PI*l/(Tm*Tm),err=(gm-gTrue)/gTrue*100;
  rows=[
   pdMetric('总时间 t',fmt(elapsed,'s'),`停止时实际数到 ${count} 次全振动，按实际次数计算。`),
   pdMetric('周期 T=t/n',fmt(Tm,'s'),'总时间除以实际数到的全振动次数。'),
   pdMetric('测得 g=4π²l/T²',fmt(gm,'m/s²'),'把摆长和周期代入变形后的公式。'),
   pdMetric('真实值对比',`${fmt(gTrue,'m/s²')} · 偏差 ${xf(Math.abs(err))}%`,err<0?'测得值偏小：想想是计时偏长还是偏短。':'测得值偏大：想想是计时偏长还是偏短。试测 30 次，偏差会明显缩小。')
  ];
 }else if(pdTimeStop!=null){
  rows=[
   pdMetric('总时间 t',fmt(elapsed,'s'),'停止时摆球还没有完成一次全振动。'),
   pdMetric('周期 T=t/n','无法计算','未满一次全振动，不能计算周期——重新计时，数够次数再停止。'),
   pdMetric('测得 g','不出结果','没有周期就代入不了 g=4π²l/T²。'),
   pdMetric('操作要点','数够再停','停止时机应选在数够次数、摆球再次经过最低点的瞬间。')
  ];
 }else{
  rows=[
   pdMetric('真实周期（未知）','? s','实验中你并不知道它——这正是要测的量。摆球摆动规律按 g=9.8 m/s² 模拟。'),
   pdMetric('待测重力加速度','? m/s²','测完总时间后由 g=4π²l/T² 算出。'),
   pdMetric('计时目标',`${pdTargetN} 次全振动`,'教材建议测几十次：按表误差被分摊，次数越多越准。计数器按理想摆动辅助计数；真实实验中要自己数，不能漏记或多记。'),
   pdMetric('操作要点','最低点按表','摆球在平衡位置速度最大，位置判断最准。')
  ];
 }
 $('readout').innerHTML=rows.join('');
}
function pdRender(){
 if(!$('xscene'))return;
 if(pdMode==='free')pdRenderFree();else pdRenderMeasure();
}
function pdSetPlaying(p){pdPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function pdSyncMeasureBtn(){
 const b=$('xtime');
 if(!b)return;
 b.disabled=!pdRel;
 b.textContent=pdTiming?(pdTimeStop!=null?'重新计时':'停止计时'):'开始计时';
 b.classList.toggle('on',pdTiming&&pdTimeStop==null);
}
function initExplorer(){
 ['inLen','inAng','inMass','inGrav'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',()=>{pdT=0;pdRender()})});
 if($('inMLen'))$('inMLen').addEventListener('input',()=>{pdRel=false;pdTiming=false;pdTimeStop=null;pdMT=0;pdSyncMeasureBtn();pdRender()});
 document.querySelectorAll('[data-xmode]').forEach(btn=>btn.onclick=()=>{
  pdMode=btn.dataset.xmode;
  document.querySelectorAll('[data-xmode]').forEach(b=>b.classList.toggle('on',b===btn));
  $('freeControls').hidden=pdMode!=='free';
  $('measureControls').hidden=pdMode!=='measure';
  pdRender();
 });
 if($('xcmp'))$('xcmp').onclick=()=>{pdCmp=!pdCmp;$('xcmp').textContent=pdCmp?'对比摆：开':'对比摆：关';$('xcmp').classList.toggle('on',pdCmp);pdRender()};
 if($('xplay'))$('xplay').onclick=()=>pdSetPlaying(!pdPlaying);
 if($('xreset'))$('xreset').onclick=()=>{pdT=0;pdRender()};
 if($('xrelease'))$('xrelease').onclick=()=>{pdRel=true;pdRelT=pdMT;pdTiming=false;pdTimeStop=null;pdSyncMeasureBtn()};
 if($('xtime'))$('xtime').onclick=()=>{
  if(!pdRel)return;
  if(!pdTiming){pdTiming=true;pdTimeStart=pdMT;pdTimeStop=null}
  else if(pdTimeStop==null){pdTimeStop=pdMT}
  else{pdTimeStart=pdMT;pdTimeStop=null}
  pdSyncMeasureBtn();
 };
 document.querySelectorAll('[data-xn]').forEach(btn=>btn.onclick=()=>{
  pdTargetN=+btn.dataset.xn;
  document.querySelectorAll('[data-xn]').forEach(b=>b.classList.toggle('on',b===btn));
  pdRender();
 });
 pdRender();
 const loop=ts=>{
  if(pdLastTs==null)pdLastTs=ts;
  const dt=Math.min(.05,(ts-pdLastTs)/1000);pdLastTs=ts;
  if(pdPlaying&&!document.hidden)pdT+=dt;
  /* 测量模式的摆动与停表独立运行：真实实验不能暂停，自由模式的暂停状态不影响这里 */
  if(pdRel&&!document.hidden)pdMT+=dt;
  if(pdMode==='measure'&&!pdRel)pdMT=0;
  pdRender();
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
}

/* 实验台：双波源干涉。同步相干时条纹严格由 Δr=r1-r2 求解；不同频率模式按 f2/f1=1.18 且同波速计算，因而不显示稳定条纹。 */
let wixT=0,wixPlaying=true,wixLastTs=null,wixMode='coherent';
let wixPoint={x:340,y:170};
const WIXSCALE=45,WIXTANK={x:60,y:55,w:560,h:370},WIXRATIO=1.18;
const WIXBLUE='#0284c7',WIXPURPLE='#7c3aed',WIXGREEN='#059669',WIXRED='#dc2626',WIXORANGE='#ea580c',WIXGRAY='#64748b';
function wixClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function wixMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function wixInputs(){
 const d=+$('wiD').value,lambda=+$('wiLambda').value,cy=WIXTANK.y+WIXTANK.h/2,cx=340;
 return {d,lambda,lambdaPx:lambda*WIXSCALE,s1:{x:cx-d*WIXSCALE/2,y:cy},s2:{x:cx+d*WIXSCALE/2,y:cy}};
}
function wixOutputs(d){
 $('owid').textContent=fmt(d.d,'cm');
 $('owilambda').textContent=fmt(d.lambda,'cm');
}
function wixDist(p,s){return Math.hypot(p.x-s.x,p.y-s.y)/WIXSCALE}
function wixPhaseData(p,d,t=wixT){
 const r1=wixDist(p,d.s1),r2=wixDist(p,d.s2),diff=r1-r2;
 if(wixMode==='coherent')return{r1,r2,diff,lambda2:d.lambda,ratio:1,stable:true,amp:Math.abs(Math.cos(Math.PI*diff/d.lambda))};
 const lambda2=d.lambda/WIXRATIO;
 return{r1,r2,diff,lambda2,ratio:WIXRATIO,stable:false,amp:null};
}
function wixInstant(p,d,t){
 const z=wixPhaseData(p,d,t);
 const y1=Math.sin(2*Math.PI*(t-z.r1/d.lambda));
 const y2=Math.sin(2*Math.PI*(z.ratio*t-z.r2/z.lambda2));
 return{y1,y2,sum:y1+y2};
}
function wixRingSet(cx,cy,lambdaPx,phase,clipId,color,opacity){
 const fq=((phase%1)+1)%1,maxr=Math.hypot(WIXTANK.w,WIXTANK.h)+lambdaPx;
 let s='';
 for(let k=0;k*lambdaPx<maxr;k++){
  const rc=(k+fq)*lambdaPx,rt=(k+fq+.5)*lambdaPx;
  if(rc>2)s+=`<circle cx="${cx}" cy="${cy}" r="${rc}" fill="none" stroke="${color}" stroke-width="2" opacity="${opacity}"/>`;
  if(rt>2)s+=`<circle cx="${cx}" cy="${cy}" r="${rt}" fill="none" stroke="${WIXGRAY}" stroke-width="1.8" stroke-dasharray="6 5" opacity="${opacity*.72}"/>`;
 }
 return s;
}
function wixPatternSvg(d){
 if(wixMode!=='coherent')return'';
 let s='';
 for(const kind of ['constructive','destructive']){
  const lines=wiPatternLines(WIXTANK.x,WIXTANK.y,WIXTANK.w,WIXTANK.h,d.s1,d.s2,d.lambdaPx,kind);
  for(const line of lines){
   const central=kind==='constructive'&&Math.abs(line.c)<.001;
   s+=`<polyline points="${line.pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${WIXRED}" stroke-width="${central?3.2:2.25}" stroke-linecap="round" stroke-linejoin="round"${kind==='destructive'?' stroke-dasharray="8 7"':''} opacity="${kind==='constructive'?(central?.9:.72):.8}" data-tip="${kind==='constructive'?'红实线：振动加强区，满足 |r₁−r₂|=nλ。':'红虚线：振动减弱区，满足 |r₁−r₂|=(2n+1)λ/2。'}"/>`;
  }
 }
 return s;
}
function wixLegend(){
 return `<rect x="60" y="432" width="560" height="44" rx="10" fill="var(--surface1)" stroke="var(--border)"/>`+
 xText(82,454,'蓝实线圆：波峰','tiny','start','相邻波峰圆间距等于 λ。')+
 xText(220,454,'灰虚线圆：波谷','tiny','start','相邻波峰与波谷间距为 λ/2。')+
 xText(370,454,wixMode==='coherent'?'红实线加强 · 红虚线减弱':'不同频率：无稳定条纹','tiny','start',wixMode==='coherent'?'红实线加强，红虚线减弱。':'频率不同，强弱随时间变化。');
}
function wixTimeGraph(p,d){
 const x0=88,w=500,cy=536,scale=13;
 let s=`<rect x="60" y="486" width="560" height="94" rx="12" fill="var(--surface1)" stroke="var(--border)"/>`;
 s+=xText(340,503,'红点处合成位移随时间变化','tm','middle','纵轴为两列波位移之和；振幅是否稳定是判断干涉图样是否稳定的关键。');
 s+=xText(590,503,wixMode==='coherent'?'振幅稳定':'强弱随时间变','tm','middle',wixMode==='coherent'?'同频且相位差恒定。':'两列波频率不同，没有稳定加强减弱区。');
 s+=`<line x1="${x0}" y1="${cy}" x2="${x0+w}" y2="${cy}" stroke="${WIXGRAY}" stroke-width="1.5" stroke-dasharray="5 5" opacity=".65"/>`;
 const pts=[];
 for(let k=0;k<=180;k++){
  const tt=wixT-2+2*k/180,val=wixInstant(p,d,tt).sum;
  pts.push([x0+w*k/180,cy-val/2*scale]);
 }
 s+=`<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${wixMode==='coherent'?WIXGREEN:WIXORANGE}" stroke-width="3" stroke-linecap="round" data-tip="绿色或橙色曲线为红点处合成位移。频率不同可看到强弱随时间变化。"/>`;
 const now=wixInstant(p,d,wixT).sum,px=x0+w,py=cy-now/2*scale;
 s+=`<circle cx="${px}" cy="${py}" r="6" fill="${WIXRED}" stroke="var(--surface)" stroke-width="1.2" data-tip="当前时刻的合成位移。"/>`;
 s+=xText(x0,cy+28,'t−2T₁','tiny','middle','时间窗口左端。')+xText(x0+w/2,cy+28,'t−T₁','tiny','middle','一个周期前。')+xText(x0+w,cy+28,'现在','tiny','middle','当前时刻。');
 return s;
}
function wixRender(){
 if(!$('xscene'))return;
 const d=wixInputs();wixOutputs(d);
 const p={x:wixClampN(wixPoint.x,WIXTANK.x+3,WIXTANK.x+WIXTANK.w-3),y:wixClampN(wixPoint.y,WIXTANK.y+3,WIXTANK.y+WIXTANK.h-3)};
 wixPoint=p;
 const z=wixPhaseData(p,d),inst=wixInstant(p,d,wixT);
 let s=xText(340,25,wixMode==='coherent'?'同频相干双波源：稳定干涉图样':'频率不同双波源：不能形成稳定干涉图样','th','middle',wixMode==='coherent'?'红色条纹位置按波程差条件逐点求解。':'f₂/f₁=1.18，强弱分布随时间变化。');
 s+=`<defs><clipPath id="wixclip"><rect x="${WIXTANK.x}" y="${WIXTANK.y}" width="${WIXTANK.w}" height="${WIXTANK.h}" rx="10"/></clipPath></defs>`;
 s+=`<rect x="${WIXTANK.x}" y="${WIXTANK.y}" width="${WIXTANK.w}" height="${WIXTANK.h}" rx="10" fill="var(--sunk)" stroke="var(--border-strong)"/>`;
 s+=`<g clip-path="url(#wixclip)">`;
 s+=wixRingSet(d.s1.x,d.s1.y,d.lambdaPx,wixT,'wixclip',WIXBLUE,.52);
 const lambda2Px=(wixMode==='coherent'?d.lambda:z.lambda2)*WIXSCALE;
 s+=wixRingSet(d.s2.x,d.s2.y,lambda2Px,wixT*(wixMode==='coherent'?1:WIXRATIO),'wixclip',WIXPURPLE,.52);
 s+=wixPatternSvg(d);
 s+=`</g><rect x="${WIXTANK.x}" y="${WIXTANK.y}" width="${WIXTANK.w}" height="${WIXTANK.h}" rx="10" fill="none" stroke="var(--border-strong)"/>`;
 s+=wixLegend();
 s+=`<line x1="${d.s1.x}" y1="${d.s1.y}" x2="${p.x}" y2="${p.y}" stroke="${WIXBLUE}" stroke-width="2.3" opacity=".82" data-tip="r₁：红点到 S₁ 的距离。"/><line x1="${d.s2.x}" y1="${d.s2.y}" x2="${p.x}" y2="${p.y}" stroke="${WIXPURPLE}" stroke-width="2.3" opacity=".82" data-tip="r₂：红点到 S₂ 的距离。"/>`;
 s+=`<circle cx="${d.s1.x}" cy="${d.s1.y}" r="8" fill="${WIXBLUE}" stroke="var(--surface)" stroke-width="1.4" data-tip="波源 S₁。"/><circle cx="${d.s2.x}" cy="${d.s2.y}" r="8" fill="${WIXPURPLE}" stroke="var(--surface)" stroke-width="1.4" data-tip="波源 S₂。"/>`;
 s+=xText(d.s1.x,d.s1.y+23,'S₁','tm','middle','左侧点波源。')+xText(d.s2.x,d.s2.y+23,'S₂','tm','middle','右侧点波源。');
 s+=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="${WIXRED}" stroke="var(--surface)" stroke-width="1.5" data-tip="红点是被标记的观察点；点击水波槽可移动它。"/>`;
 s+=xText(p.x+12,p.y-12,'P','tm','start','观察点。');
 s+=wixTimeGraph(p,d);
 $('xscene').innerHTML=s;
 const ratio=Math.abs(z.diff)/d.lambda;
 let state;
 if(wixMode!=='coherent')state='不稳定';
 else if(z.amp>.9)state='明显加强';
 else if(z.amp<.1)state='明显减弱';
 else state='中间强弱';
 const ampText=wixMode==='coherent'?xf(z.amp<1e-9?0:z.amp):'随时间变化';
 const coherence=wixMode==='coherent'?'同频 · Δφ=0':'f₂/f₁=1.18';
 $('readout').innerHTML=[
  wixMetric('波源间距 d',fmt(d.d,'cm'),'两个点波源之间的距离。'),
  wixMetric(wixMode==='coherent'?'波长 λ':'λ₁ / λ₂',wixMode==='coherent'?fmt(d.lambda,'cm'):`${xf(d.lambda)} / ${xf(z.lambda2)} cm`,wixMode==='coherent'?'同频相干时两列波的波长相同；圆形波前间距严格等于 λ。':'频率不同且波速相同，所以两列波波长不同；滑块设定的是 λ₁。'),
  wixMetric('相干性',coherence,wixMode==='coherent'?'频率相同、相位差恒定、振动方向相同。':'频率不同，不满足相干条件。'),
  wixMetric('r₁ / r₂',`${xf(z.r1)} / ${xf(z.r2)} cm`,'红点到两个波源的距离。'),
  wixMetric(wixMode==='coherent'?'|Δr| / λ':'|Δr|',wixMode==='coherent'?`${fmt(Math.abs(z.diff),'cm')}（${xf(ratio)}λ）`:fmt(Math.abs(z.diff),'cm'),wixMode==='coherent'?'波程差的绝对值与波长的比值。加强看是否接近整数，减弱看是否接近 0.5、1.5、2.5 等。':'两列波波长不同，不能用一个固定的波程差倍数判定稳定强弱。'),
  wixMetric('P 点振动',`${state} · ${ampText}`,wixMode==='coherent'?'振幅系数为 |cos(πΔr/λ)|；1 最强，0 最弱。':'频率不同时没有固定振幅系数，下方曲线可见强弱随时间变化。')
 ].join('');
}
function wixSolvePoint(delta){
 const d=wixInputs(),sign=1;
 function solveAt(yy){
  function f(xx){return Math.hypot(xx-d.s1.x,yy-d.s1.y)-Math.hypot(xx-d.s2.x,yy-d.s2.y)-sign*delta*WIXSCALE}
  const xa=WIXTANK.x+8,xb=WIXTANK.x+WIXTANK.w-8;let fa=f(xa),fb=f(xb);
  if(fa*fb>0)return null;
  let lo=xa,hi=xb;
  for(let k=0;k<40;k++){const mid=(lo+hi)/2,fm=f(mid);if(fa*fm<=0)hi=mid;else{lo=mid;fa=fm}}
  return{x:(lo+hi)/2,y:yy};
 }
 const base=WIXTANK.y+105;
 for(const off of [0,35,-35,70,-70,105,-105]){
  const yy=base+off;
  if(yy<WIXTANK.y+20||yy>WIXTANK.y+WIXTANK.h-20)continue;
  const ans=solveAt(yy);if(ans)return ans;
 }
 return{x:340,y:WIXTANK.y+WIXTANK.h/2};
}
function wixUpdatePickButtons(){
 const off=wixMode!=='coherent';
 ['wiPickStrong','wiPickWeak'].forEach(id=>{const b=$(id);if(b)b.disabled=off});
}
function wixPick(kind){
 if(wixMode!=='coherent')return;
 const d=wixInputs(),delta=kind==='strong'?d.lambda:d.lambda/2;
 wixPoint=wixSolvePoint(delta);
 wixRender();
}
function wixSetMode(m){
 wixMode=m;
 document.querySelectorAll('[data-wimode]').forEach(b=>b.classList.toggle('on',b.dataset.wimode===m));
 wixUpdatePickButtons();
 wixRender();
}
function wixReset(){wixT=0;wixRender()}
function wixSetPlaying(p){wixPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function wixSvgPoint(e){
 const svg=$('xsvg'),pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function initExplorer(){
 ['wiD','wiLambda'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',wixRender)});
 document.querySelectorAll('[data-wimode]').forEach(b=>b.onclick=()=>wixSetMode(b.dataset.wimode));
 $('wiPickStrong').onclick=()=>wixPick('strong');
 $('wiPickWeak').onclick=()=>wixPick('weak');
 $('xplay').onclick=()=>wixSetPlaying(!wixPlaying);
 $('xreset').onclick=wixReset;
 $('xsvg').addEventListener('pointerdown',e=>{
  const p=wixSvgPoint(e);
  if(p.x>=WIXTANK.x&&p.x<=WIXTANK.x+WIXTANK.w&&p.y>=WIXTANK.y&&p.y<=WIXTANK.y+WIXTANK.h){wixPoint={x:p.x,y:p.y};wixRender()}
 });
 wixUpdatePickButtons();
 wixRender();
 const loop=ts=>{if(wixLastTs==null)wixLastTs=ts;const dt=Math.min(.05,(ts-wixLastTs)/1000);wixLastTs=ts;if(wixPlaying&&!document.hidden)wixT+=dt*.45;wixRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

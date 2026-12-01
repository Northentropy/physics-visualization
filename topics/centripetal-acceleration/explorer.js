/* 交互实验台：联动理解 v、ω、r 与向心加速度，并对比正反比前提。 */
let caMode='vr',caAngle=-Math.PI/2,caLast=null,caRun=true;
function caArrow(x,y,a,len,color,tip,label,lx,ly,dash=false){
 const x2=x+len*Math.cos(a),y2=y+len*Math.sin(a),ux=Math.cos(a),uy=Math.sin(a),px=-uy,py=ux,hl=11,hw=5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const lab=label?xText(lx??((x+x2)/2+px*17),ly??((y+y2)/2+py*17),label,'tm','middle',tip):'';
 return `<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.4" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${color}"/>${lab}</g>`;
}
function caLiveValues(){
 const r=+$('inR').value;
 let v,w;
 if(caMode==='wr'){w=+$('inW').value;v=w*r}else{v=+$('inV').value;w=v/r}
 return{v,w,r,a:v*v/r};
}
const caBaseRanges={inV:{min:1,max:10,step:.1},inW:{min:.5,max:6,step:.1}};
function caSyncRange(id,value,disabled){
 const el=$(id),base=caBaseRanges[id];
 el.min=Math.min(base.min,value);
 el.max=Math.max(base.max,value);
 el.step=disabled?'any':base.step;
 if(disabled)el.value=value;
 el.disabled=disabled;
}
function renderCaLive(dt){
 if(caRun)caAngle+=dt*.55*caLiveValues().w;
 const{v,w,r,a}=caLiveValues();
 $('ov').textContent=fmt(v,'m/s');$('ow').textContent=fmt(w,'rad/s');$('or').textContent=fmt(r,'m');
 caSyncRange('inV',v,caMode==='wr');
 caSyncRange('inW',w,caMode==='vr');
 const cx=180,cy=180,rp=42+22*(r-.4),x=cx+rp*Math.cos(caAngle),y=cy+rp*Math.sin(caAngle);
 const inward=caAngle+Math.PI,tangent=caAngle+Math.PI/2;
 const alen=18+40*(1-Math.exp(-a/35)),vlen=20+38*(1-Math.exp(-v/10));
 let g='';
 g+=`<circle cx="${cx}" cy="${cy}" r="${rp}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6" data-tip="圆周运动轨道。半径 r 可在下面调节。"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="7" fill="#334155" data-tip="圆心 O。"/>`;
 g+=xText(cx,cy+26,'O','ts','middle','圆心。');
 g+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 5" data-tip="半径线：帮助看清指向圆心的方向。它不是额外物体。"/>`;
 g+=`<circle cx="${x}" cy="${y}" r="11" fill="#0284c7" data-tip="做匀速圆周运动的物体。圆点大小不代表真实尺寸。"/>`;
 g+=caArrow(x,y,tangent,vlen,'#059669','速度沿切线方向。长度采用压缩比例，只表示相对大小。');
 g+=caArrow(x,y,inward,alen,'#dc2626','向心加速度从运动物体出发，指向圆心。长度采用压缩比例，只表示相对大小。');
 g+=`<line x1="24" y1="24" x2="52" y2="24" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>`+xText(61,24,'v 沿切线','ts','start','绿色箭头表示速度，沿切线方向。');
 g+=`<line x1="150" y1="24" x2="178" y2="24" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/>`+xText(187,24,'aₙ 指向圆心','ts','start','红色箭头表示向心加速度，指向圆心。');
 g+=`<rect x="385" y="38" width="270" height="275" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(405,68,'当前关系','th','start','v=ωr 必须成立。');
 g+=xText(405,105,caMode==='wr'?'输入：ω 和 r':'输入：v 和 r','tm','start','被禁用的滑杆由联动关系自动算出。');
 g+=xText(405,145,'v = ωr','ts','start','线速度、角速度和半径的关系。');
 g+=xText(405,178,`${xf(w)} rad/s × ${xf(r)} m = ${xf(v)} m/s`,'ts','start','代入当前数值。');
 g+=xText(405,220,'aₙ = v²/r = ω²r = ωv','th','start','匀速圆周运动的向心加速度。');
 g+=xText(405,258,`aₙ = ${xf(a)} m/s²`,'th','start','当前计算结果。');
 g+=xText(405,292,'方向：此刻指向圆心','ts','start','物体转动时，方向也跟着转动。');
 $('xscene').innerHTML=g;
 $('liveNote').textContent=caMode==='wr'
  ?'当前用 ω 和 r 作输入：v 由 v=ωr 算出；在 ω 不变时，aₙ=ω²r 与 r 成正比。'
  :'当前用 v 和 r 作输入：ω 由 ω=v/r 算出；在 v 不变时，aₙ=v²/r 与 r 成反比。';
 const T=2*Math.PI/w;
 const cards=[
  ['向心加速度 aₙ',fmt(a,'m/s²'),'aₙ=v²/r=ω²r=ωv。方向指向圆心。'],
  ['线速度 v',fmt(v,'m/s'),'速度大小；方向沿切线，时刻变化。'],
  ['角速度 ω',fmt(w,'rad/s'),'单位时间内转过的角度。'],
  ['周期 T',fmt(T,'s'),'T=2π/ω。角速度越大，周期越短。'],
  ['半径 r',fmt(r,'m'),'圆周轨道半径。'],
  ['方向','指向圆心','加速度大小可不变，但方向随物体位置时刻变化。']];
 $('readout').innerHTML=cards.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
}
function caCurvePoints(fn){
 const pts=[];
 for(let i=0;i<=60;i++){const r=.5+i/60*2.5,xx=95+(r-.5)/2.5*500,yy=290-fn(r)/caGraphMax*225;pts.push(`${xx.toFixed(1)},${yy.toFixed(1)}`)}
 return pts.join(' ');
}
let caGraphMax=1;
function renderCaCompare(){
 const v=+$('inCV').value,w=+$('inCW').value,r=+$('inCR').value;
 $('ocv').textContent=fmt(v,'m/s');$('ocw').textContent=fmt(w,'rad/s');$('ocr').textContent=fmt(r,'m');
 caGraphMax=Math.max(v*v/.5,w*w*3,1);
 const fy=a=>290-a/caGraphMax*225,fx=rr=>95+(rr-.5)/2.5*500;
 const av=v*v/r,aw=w*w*r;
 let g='';
 g+=`<rect x="70" y="38" width="570" height="275" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<line x1="95" y1="290" x2="610" y2="290" stroke="var(--border-emph)" stroke-width="1.6" data-tip="横轴：半径 r。"/>`;
 g+=`<line x1="95" y1="290" x2="95" y2="52" stroke="var(--border-emph)" stroke-width="1.6" data-tip="纵轴：向心加速度 a。"/>`;
 for(const rr of [.5,1,1.5,2,2.5,3]){const xx=fx(rr);g+=`<line x1="${xx}" y1="286" x2="${xx}" y2="294" stroke="var(--border-emph)"/>`+xText(xx,306,String(rr),'ts','middle','半径刻度，单位 m。')}
 for(let k=1;k<=3;k++){const aa=caGraphMax*k/3,yy=fy(aa);g+=`<line x1="95" y1="${yy}" x2="610" y2="${yy}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 5"/>`+xText(86,yy,xf(aa),'ts','end','纵轴刻度，单位 m/s²。')}
 g+=`<polyline points="${caCurvePoints(rr=>v*v/rr)}" fill="none" stroke="#0284c7" stroke-width="3.5" data-tip="v 一定：a=v²/r，随 r 增大而减小。"/>`;
 g+=`<polyline points="${caCurvePoints(rr=>w*w*rr)}" fill="none" stroke="#d97706" stroke-width="3.5" data-tip="ω 一定：a=ω²r，随 r 增大而增大。"/>`;
 const xx=fx(r);
 g+=`<line x1="${xx}" y1="290" x2="${xx}" y2="55" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 5" data-tip="当前比较的半径。"/>`;
 g+=`<circle cx="${xx}" cy="${fy(av)}" r="7" fill="#0284c7" data-tip="v 一定时当前半径处的向心加速度。"/>`;
 g+=`<circle cx="${xx}" cy="${fy(aw)}" r="7" fill="#d97706" data-tip="ω 一定时当前半径处的向心加速度。"/>`;
 g+=xText(170,64,'蓝：v 一定，a=v²/r','tm','start','反比曲线。');
 g+=xText(390,64,'橙：ω 一定，a=ω²r','tm','start','正比直线。');
 g+=xText(352,329,'半径 r / m','ts','middle','横轴。');
 g+=xText(38,170,'a / (m/s²)','ts','middle','纵轴。');
 $('xcscene').innerHTML=g;
 const cards=[
  ['v 一定时',fmt(av,'m/s²'),`v=${xf(v)} m/s，r=${xf(r)} m，a=v²/r。`],
  ['ω 一定时',fmt(aw,'m/s²'),`ω=${xf(w)} rad/s，r=${xf(r)} m，a=ω²r。`],
  ['v 一定：半径×2','a 变为 1/2','v 一定时，a=v²/r，半径加倍则加速度减半。'],
  ['ω 一定：半径×2','a 变为 2 倍','ω 一定时，a=ω²r，半径加倍则加速度加倍。']];
 $('creadout').innerHTML=cards.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
 $('compareNote').textContent=`当前 r=${xf(r)} m：若 v 固定为 ${xf(v)} m/s，a=${xf(av)} m/s²；若 ω 固定为 ${xf(w)} rad/s，a=${xf(aw)} m/s²。结论不同是因为固定的前提不同。`;
}
function initExplorer(){
 $('xmodes').onclick=e=>{const b=e.target.closest('[data-xmode]');if(!b)return;caMode=b.dataset.xmode;[...$('xmodes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-live').hidden=caMode==='compare';$('xp-compare').hidden=caMode!=='compare'};
 $('btnRun').onclick=()=>{caRun=!caRun;$('btnRun').textContent=caRun?'❚❚ 暂停':'▶ 开始'};
 $('btnHome').onclick=()=>{caAngle=-Math.PI/2};
 const loop=ts=>{if(caLast==null)caLast=ts;const dt=Math.min(.05,(ts-caLast)/1000);caLast=ts;if(!document.hidden){if(caMode==='compare')renderCaCompare();else renderCaLive(dt)}requestAnimationFrame(loop)};
 renderCaLive(0);renderCaCompare();requestAnimationFrame(loop);
}

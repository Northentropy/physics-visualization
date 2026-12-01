/* 实验台：界面折射 + 平行玻璃砖。所有角度从法线量起，几何严格按 n₁sinθ₁=n₂sinθ₂。 */
let lrxMode='interface',lrxPro=true;
const lrxC=(v,a,b)=>Math.max(a,Math.min(b,v));
function lrxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function lrxSci(v){
 const e=Math.floor(Math.log10(v)),m=v/Math.pow(10,e);
 return `${m.toFixed(m>=9.95?0:2)}×10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]||e}`.replace('×10⁸','×10⁸');
}
function lrxInputs(){return{i:+$('lrI').value,n:+$('lrN').value,d:+$('lrD').value}}
function lrxCalc(d){
 const rad=Math.PI/180,si=Math.sin(d.i*rad),sr=lrxC(si/d.n,0,1),r=Math.asin(sr)/rad,ratio=sr>1e-12?si/sr:d.n;
 return{si,sr,r,ratio,v:3e8/d.n,delta:d.d*Math.sin((d.i-r)*rad)/Math.cos(r*rad)};
}
function lrxOutputs(d,z){
 $('olri').textContent=xf(d.i)+'°';$('olrn').textContent=d.n.toFixed(2);$('olrd').textContent=xf(d.d)+' mm';
 $('lrD').disabled=lrxMode!=='brick';$('lrD').closest('.ctl').style.opacity=lrxMode==='brick'?1:.42;
}
function lrxTextFn(x,y,s,c,a){return xText(x,y,s,c,a)}
function lrxInterface(d,z){
 let g=xText(340,24,'光从空气射入介质：单次折射','th','middle','光路按折射定律精确绘制；淡蓝细线是同时存在的反射光。');
 const obj={type:'lrRayScene',x:45,y:42,w:590,h:410,i:d.i,n1:1,n2:d.n,protractor:lrxPro,values:true,topLabel:'空气 n≈1',bottomLabel:`介质 n=${d.n.toFixed(2)}`,note:`θ₁=${xf(d.i)}° 时 θ₂=${xf(z.r)}°`,tip:'主实验画面。'};
 g+=DRAWERS.lrRayScene.draw(obj,lrxTextFn,'','');
 g+=xText(340,488,'n₁sinθ₁ = n₂sinθ₂；这里 n₁≈1，所以 sinθ₁/sinθ₂≈n','tm','middle','一般形式的折射定律。');
 g+=xText(340,516,`介质中光速 v=c/n ≈ ${lrxSci(z.v)} m/s`,'th','middle','折射率越大，光在介质中传播越慢。');
 return g;
}
function lrxBrick(d,z){
 let g=xText(340,24,'两面平行玻璃砖（两侧都是空气）：方向还原但发生侧移','th','middle','虚线是没有玻璃砖时的原方向；大头针用于标记光路。');
 const hv=85+(d.d-30)/70*35;
 const obj={type:'lrBrick',i:d.i,n:d.n,h:hv,pins:true,shift:true,readout:true,protractor:lrxPro,tip:'玻璃砖光路按折射定律精确绘制。'};
 g+=DRAWERS.lrBrick.draw(obj,lrxTextFn,'','');
 g+=xText(340,488,`侧移 δ = d·sin(θ₁−θ₂)/cosθ₂ = ${xf(z.delta)} mm`,'th','middle','δ 是两条平行光线间的垂直距离；d 为玻璃砖厚度。');
 g+=xText(340,516,'两侧都是空气时，出射光与原入射方向平行；改变厚度或入射角只会改变侧移大小','tm','middle','教材练习要求证明这一结论。');
 return g;
}
function lrxRender(){
 if(!$('xscene'))return;
 const d=lrxInputs(),z=lrxCalc(d);lrxOutputs(d,z);
 const g=lrxMode==='brick'?lrxBrick(d,z):lrxInterface(d,z);
 $('xscene').innerHTML=g;
 const common=[
  lrxMetric('入射角 θ₁',xf(d.i)+'°','入射光线与法线的夹角。'),
  lrxMetric('折射角 θ₂',xf(z.r)+'°','折射光线与法线的夹角，由正弦关系计算。'),
  lrxMetric('sin θ₁ / sin θ₂',xf(z.ratio),d.i===0?'垂直入射时两个正弦都为 0；这里显示入射角趋近 0 的极限，即介质折射率。':'应与介质折射率 n 相等（空气近似为 1）。'),
  lrxMetric('介质折射率 n',d.n.toFixed(2),'绝对折射率，无单位。真空为 1，空气近似为 1。'),
  lrxMetric('介质中光速 v',lrxSci(z.v)+' m/s','由 v=c/n 计算，c 取 3.0×10⁸ m/s。')
 ];
 if(lrxMode==='brick'){
  common.push(lrxMetric('玻璃砖侧移 δ',xf(z.delta)+' mm','垂直于两条平行光线的距离；公式为 d·sin(θ₁−θ₂)/cosθ₂。'));
  common.push(lrxMetric('出射方向','与入射方向平行','两面平行且两侧都是空气，所以两次折射后方向恢复。'));
 }else{
  common.push(lrxMetric('界面现象','折射 + 反射','实际界面通常同时有反射和折射；图中反射画暗，强弱不按真实比例。'));
 }
 $('readout').innerHTML=common.join('');
}
function lrxSetMode(m){lrxMode=m;document.querySelectorAll('[data-lrmode]').forEach(b=>b.classList.toggle('on',b.dataset.lrmode===m));lrxRender()}
function initExplorer(){
 ['lrI','lrN','lrD'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',lrxRender)});
 document.querySelectorAll('[data-lrmode]').forEach(b=>b.onclick=()=>lrxSetMode(b.dataset.lrmode));
 document.querySelectorAll('[data-lrnset]').forEach(b=>b.onclick=()=>{$('lrN').value=b.dataset.lrnset;lrxRender()});
 $('lrPro').onclick=()=>{lrxPro=!lrxPro;$('lrPro').classList.toggle('on',lrxPro);lrxRender()};
 lrxRender();
}

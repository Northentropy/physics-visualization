/* 实验台：临界角与全反射。所有角度从法线量起，几何严格按 n₁sin i=n₂sin r 与反射定律。 */
let tirxPro=true;
const tirxC=(v,a,b)=>Math.max(a,Math.min(b,v));
function tirxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function tirxInputs(){return{i:+$('tirI').value,n1:+$('tirN1').value,n2:+$('tirN2').value}}
function tirxCalc(d){
 const rad=Math.PI/180,dense=d.n1>d.n2+1e-12,C=dense?Math.asin(tirxC(d.n2/d.n1,0,1))/rad:NaN,sinr=d.n1*Math.sin(d.i*rad)/d.n2,can=sinr<=1+1e-9,r=can?Math.asin(tirxC(sinr,0,1))/rad:NaN;
 const atC=dense&&Math.abs(d.i-C)<TIR_ATC_TOL,tir=dense&&d.i>=C;
 let status='普通折射 + 反射';
 if(Math.abs(d.n1-d.n2)<1e-9)status='两侧折射率相同：方向不变，无明显界面反射';
 else if(!dense)status='不会发生全反射：方向条件不满足';
 else if(atC)status='临界状态：折射方向达到 90°';
 else if(tir)status='全反射：折射光消失';
 return{dense,C,sinr,can,r,atC,tir,status};
}
function tirxOutputs(d,z){
 $('otiri').textContent=d.i.toFixed(1)+'°';$('otirn1').textContent=d.n1.toFixed(2);$('otirn2').textContent=d.n2.toFixed(2);
 $('tirGoC').classList.toggle('on',!!z.dense);
 $('tirPro').classList.toggle('on',tirxPro);
}
function tirxTextFn(x,y,s,c,a,tipText){return xText(x,y,s,c,a,tipText)}
function tirxScene(d,z){
 const note=z.dense?(z.tir?`i=${d.i.toFixed(1)}° ≥ C=${xf(z.C)}°：全反射`:`i=${d.i.toFixed(1)}°＜C=${xf(z.C)}°：仍能折射`):'n₁≤n₂：不是光密射向光疏';
 const obj={type:'tirInterface',x:45,y:42,w:590,h:410,i:d.i,n1:d.n1,n2:d.n2,protractor:tirxPro,showC:true,values:true,pulse:true,
  topLabel:`上方出射侧：n₂=${d.n2.toFixed(2)}`,bottomLabel:`下方入射侧：n₁=${d.n1.toFixed(2)}`,
  topTip:'上方是出射侧介质。',bottomTip:'下方是入射侧介质。改变两边折射率可检验“光密到光疏”这个方向条件。',note,tip:'主实验画面。'};
 let g=xText(340,22,'下方介质中的光射向上方介质','th','middle','光路按折射定律和反射定律精确绘制。');
 g+=DRAWERS.tirInterface.draw(obj,tirxTextFn,'','');
 const formula=z.dense?(Math.abs(d.n2-1)<.005?`sin C=1/n₁=1/${d.n1.toFixed(2)}`:`sin C=n₂/n₁=${d.n2.toFixed(2)}/${d.n1.toFixed(2)}`):'n₁≤n₂ 时没有全反射临界角';
 g+=xText(340,488,formula,'th','middle','教材公式 sinC=1/n 是介质射入空气（真空）的特殊情形。');
 g+=xText(340,516,z.status,'th','middle','状态由方向条件和角度条件共同决定。');
 return g;
}
function tirxRender(){
 if(!$('xscene'))return;
 const d=tirxInputs(),z=tirxCalc(d);tirxOutputs(d,z);
 $('xscene').innerHTML=tirxScene(d,z);
 const rows=[
  tirxMetric('入射角 i',d.i.toFixed(1)+'°','入射光线与法线的夹角。'),
  tirxMetric('临界角 C',z.dense?xf(z.C)+'°':'不存在','只有 n₁>n₂ 时才存在；关系为 sinC=n₂/n₁。'),
  tirxMetric('折射角 r',z.tir?'消失':(z.can?xf(z.r)+'°':'消失'),'未全反射时由 n₁sin i=n₂sin r 计算；临界时达到 90°。'),
  tirxMetric('反射角',d.i.toFixed(1)+'°','反射定律：反射角等于入射角。全反射时仍遵守。'),
  tirxMetric('方向条件',z.dense?'满足：光密 → 光疏':(Math.abs(d.n1-d.n2)<1e-9?'两边相同':'不满足'),'全反射的第一条必要条件。'),
  tirxMetric('界面状态',z.status,z.tir?'入射角等于或大于临界角，所以没有折射光。':'是否全反射必须同时看方向条件和角度条件。')
 ];
 $('readout').innerHTML=rows.join('');
}
function tirxGoCritical(){
 const d=tirxInputs(),z=tirxCalc(d);
 if(!z.dense)return;
 $('tirI').value=(Math.round(z.C*10)/10).toFixed(1);
 tirxRender();
}
function initExplorer(){
 ['tirI','tirN1','tirN2'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',tirxRender)});
 document.querySelectorAll('[data-tirpreset]').forEach(b=>b.onclick=()=>{$('tirN1').value=b.dataset.tirpreset;$('tirN2').value='1';tirxRender()});
 $('tirGoC').onclick=tirxGoCritical;
 $('tirPro').onclick=()=>{tirxPro=!tirxPro;tirxRender()};
 tirxRender();
}

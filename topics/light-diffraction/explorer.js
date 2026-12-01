/* 实验台：单缝衍射。
   y₁(mm)≈L(m)·λ(nm)/a(mm)×10^-3；条纹和光强曲线都用同一个固定比例 28 px/mm。
   u=y/y₁，光强 I/I₀=[sin(πu)/(πu)]²。 */
const DFXSCALE=28,DFXX0=88,DFXW=504,DFXCX=DFXX0+DFXW/2;
const dfxClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function dfxY1MM(a,l,lambda){return l*lambda/a*1e-3}
function dfxCenterWidthMM(a,l,lambda){return 2*dfxY1MM(a,l,lambda)}
function dfxIntensityAt(pos,y1){const u=pos/y1;return ldSinc2(Math.PI*u)}
function dfxInputs(){
 const a=+$('dfA').value,lambda=+$('dfLambda').value,l=+$('dfL').value,pos=+$('dfPos').value;
 return{a,lambda,l,pos,y1:dfxY1MM(a,l,lambda),center:dfxCenterWidthMM(a,l,lambda)};
}
function dfxLambdaColor(nm){
 function mix(a,b,t){return Math.round(a+(b-a)*t)}
 let r,g,b;
 if(nm<450){const t=(nm-400)/50;r=mix(90,40,t);g=0;b=mix(210,255,t)}
 else if(nm<500){const t=(nm-450)/50;r=0;g=mix(0,190,t);b=255}
 else if(nm<570){const t=(nm-500)/70;r=mix(0,120,t);g=mix(190,220,t);b=mix(255,40,t)}
 else if(nm<620){const t=(nm-570)/50;r=mix(180,255,t);g=mix(220,120,t);b=0}
 else{r=255;g=mix(120,30,(nm-620)/80);b=0}
 return`rgb(${r},${g},${b})`;
}
function dfxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function dfxOutputs(z){
 $('odfa').textContent=`${z.a.toFixed(2)} mm`;
 $('odflambda').textContent=fmt(z.lambda,'nm');
 $('odfl').textContent=`${z.l.toFixed(2)} m`;
 $('odfpos').textContent=`${z.pos.toFixed(3)} mm`;
}
function dfxSci(v){
 if(!Number.isFinite(v))return'—';
 if(v>=10000)return v.toExponential(2).replace('e+','×10^').replace('e','×10^');
 return xf(v);
}
function dfxCaret(x,y,color,tip){
 return `<path d="M${x} ${y} l-6 -9 h12 Z" fill="${color}" data-tip="${esc(tip)}"/>`;
}
function dfxApparatus(z,color){
 const slitPx=86-58*(z.a-.1)/.9,cy=143,sx=260,scx=520;
 let s=`<rect x="42" y="24" width="596" height="232" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(340,45,'单缝装置示意：缝宽和张角夸大，屏上图样按真实计算','th','middle','左侧只表示装置结构，不能用来直接量角度。');
 s+=`<circle cx="82" cy="${cy}" r="17" fill="#f59e0b44" stroke="#d97706" stroke-width="1.8" data-tip="单色平行光源。"/>`+xText(82,cy+37,'光源','tiny','middle','提供当前波长的单色光。');
 for(const off of [-42,0,42])s+=`<line x1="106" y1="${cy+off}" x2="${sx-13}" y2="${cy+off}" stroke="${color}" stroke-width="3" opacity="${off? .25:.5}" data-tip="入射平行光。"/>`;
 for(const xx of [132,166,200])s+=`<line x1="${xx}" y1="${cy-54}" x2="${xx}" y2="${cy+54}" stroke="${LDGRAY}" stroke-width="1.5" opacity=".42" data-tip="入射波面。真实波长只有几百纳米，图中间距夸大。"/>`;
 const top=65,bottom=224,gap=slitPx/2;
 s+=`<rect x="${sx}" y="${top}" width="11" height="${cy-gap-top}" fill="var(--border-emph)"/>`;
 s+=`<rect x="${sx}" y="${cy+gap}" width="11" height="${bottom-cy-gap}" fill="var(--border-emph)" data-tip="挡板。开口宽度为 a，图中严重夸大。"/>`;
 s+=`<line x1="${sx+26}" y1="${cy-gap}" x2="${sx+26}" y2="${cy+gap}" stroke="${LDORANGE}" stroke-width="2.3" data-tip="缝宽 a。滑块改变的是真实计算值，这里只作相对宽窄示意。"/>`;
 s+=xText(sx+39,cy,'a','tm','start','单缝宽度。');
 const firstY=z.y1*DFXSCALE;
 /* 方向线必须保持 y₁/L 的真实比例；第一暗纹超出小屏时只裁切画面，不改小角度方向。 */
 s+=`<defs><clipPath id="dfxAppClip"><rect x="42" y="24" width="596" height="232" rx="14"/></clipPath></defs><g clip-path="url(#dfxAppClip)">`;
 s+=`<path d="M${sx+11} ${cy-gap*.55} L${scx} ${cy-firstY} L${scx} ${cy+firstY} L${sx+11} ${cy+gap*.55} Z" fill="${color}" opacity=".055" data-tip="衍射展开区域。张角被夸大，便于观察。"/>`;
 s+=`<line x1="${sx+11}" y1="${cy}" x2="${scx+52}" y2="${cy}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="6 5" opacity=".6" data-tip="中心方向。"/>`;
 if(firstY>5){
  s+=`<line x1="${sx+11}" y1="${cy-gap*.35}" x2="${scx}" y2="${cy-firstY}" stroke="${LDBLUE}" stroke-width="2" opacity=".58" data-tip="朝第一暗纹方向的示意线。若第一暗纹超出小屏，线只表示方向，会在面板边界裁切。"/>`;
  s+=`<line x1="${sx+11}" y1="${cy+gap*.35}" x2="${scx}" y2="${cy+firstY}" stroke="${LDBLUE}" stroke-width="2" opacity=".58" data-tip="朝第一暗纹方向的示意线。若第一暗纹超出小屏，线只表示方向，会在面板边界裁切。"/>`;
 }
 s+='</g>';
 s+=`<rect x="${scx}" y="62" width="58" height="162" rx="5" fill="#020617" stroke="var(--border-strong)" data-tip="屏的侧视简化位置。详细图样在下方横向展开。"/>`;
 s+=ldDiffractionPatternSvg({x:scx,y:62,w:58,h:162,scale:z.y1*DFXSCALE,color,mode:'mono',strips:130,clip:'dfxside',floor:.02,orient:'vertical'});
 s+=`<rect x="${scx}" y="62" width="58" height="162" rx="5" fill="none" stroke="var(--border-strong)"/>`;
 s+=xText(340,235,`第一暗纹角 θ≈λ/a=${(z.lambda/z.a*1e-6*180/Math.PI).toFixed(3)}°；屏上 y₁=${z.y1.toFixed(3)} mm`,'tm','middle','角度本身很小，米级屏距把它放大成毫米级条纹。');
 return s;
}
function dfxPatternAndGraph(z,color){
 const stripY=292,stripH=92,graphY=425,graphH=150,base=graphY+graphH-24,top=graphY+18;
 const scalePx=z.y1*DFXSCALE;
 let s=`<rect x="42" y="270" width="596" height="326" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(340,289,'屏上图样与光强曲线（横向坐标都是 y，固定 28 px/mm）','th','middle','照片式图样和下方曲线严格对齐。');
 s+=ldDiffractionPatternSvg({x:DFXX0,y:stripY,w:DFXW,h:stripH,scale:scalePx,color,mode:'mono',strips:260,clip:'dfxpat',floor:.018});
 s+=`<rect x="${DFXX0}" y="${stripY}" width="${DFXW}" height="${stripH}" rx="5" fill="none" stroke="var(--border-strong)" data-tip="理想单缝衍射图样。中央亮纹最宽最亮，两侧亮纹窄且暗。"/>`;
 const posX=DFXCX+z.pos*DFXSCALE;
 if(posX>=DFXX0&&posX<=DFXX0+DFXW){
  s+=`<line x1="${posX}" y1="${stripY-6}" x2="${posX}" y2="${base+7}" stroke="${LDGREEN}" stroke-width="2" stroke-dasharray="5 5" data-tip="当前观察位置 y。"/>`;
  s+=dfxCaret(posX,stripY-8,LDGREEN,'当前观察位置。');
 }
 for(const sg of [-2,-1,1,2]){
  const xx=DFXCX+sg*scalePx;
  if(xx>=DFXX0&&xx<=DFXX0+DFXW){
   s+=`<line x1="${xx}" y1="${stripY-5}" x2="${xx}" y2="${base+7}" stroke="${LDORANGE}" stroke-width="1.6" stroke-dasharray="5 5" opacity=".72" data-tip="${sg<0?'负':'正'}侧第 ${Math.abs(sg)} 个暗纹位置：u=${sg}。"/>`;
  }
 }
 if(scalePx>7&&2*scalePx<=DFXW){
  s+=`<line x1="${DFXCX-scalePx}" y1="${stripY+stripH+10}" x2="${DFXCX+scalePx}" y2="${stripY+stripH+10}" stroke="${LDGREEN}" stroke-width="3" data-tip="中央亮纹宽度 2y₁。"/>`;
  s+=xText(DFXCX,stripY+stripH+25,'中央宽 2y₁','tiny','middle','两个第一暗纹之间的距离。');
  if(DFXCX+2*scalePx<=DFXX0+DFXW){
   s+=`<line x1="${DFXCX+scalePx}" y1="${stripY+stripH+37}" x2="${DFXCX+2*scalePx}" y2="${stripY+stripH+37}" stroke="${LDORANGE}" stroke-width="3" data-tip="相邻暗纹间距 y₁，也是侧亮纹宽度。"/>`;
   s+=xText(DFXCX+1.5*scalePx,stripY+stripH+52,'侧纹宽 y₁','tiny','middle','旁瓣两侧暗纹之间的距离。');
  }
 }
 else if(scalePx>7){
  s+=xText(DFXCX,stripY+stripH+25,'中央亮纹超出 ±8 mm 显示窗口','tiny','middle','第一暗纹在窗口外；读数区仍给出 y₁ 和 2y₁。');
 }
 /* 光强曲线 */
 s+=`<line x1="${DFXX0}" y1="${base}" x2="${DFXX0+DFXW}" y2="${base}" stroke="#64748b" stroke-width="1.4"/><line x1="${DFXX0}" y1="${base}" x2="${DFXX0}" y2="${top}" stroke="#64748b" stroke-width="1.4"/>`;
 const pts=[];
 for(let k=0;k<=420;k++){
  const xx=DFXX0+DFXW*k/420,pos=(xx-DFXCX)/DFXSCALE,inten=dfxIntensityAt(pos,z.y1);
  pts.push([xx,base-(base-top)*inten]);
 }
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3" data-tip="I/I₀=[sin(πu)/(πu)]²，u≈y/y₁。"/>`;
 const inten=dfxIntensityAt(z.pos,z.y1);
 if(posX>=DFXX0&&posX<=DFXX0+DFXW)s+=`<circle cx="${posX}" cy="${base-(base-top)*inten}" r="5" fill="${LDGREEN}" stroke="var(--surface)" stroke-width="1.2" data-tip="当前观察位置的相对光强。"/>`;
 for(const mm of [-8,-4,0,4,8]){
  const xx=DFXCX+mm*DFXSCALE;
  s+=`<line x1="${xx}" y1="${base}" x2="${xx}" y2="${base+5}" stroke="#64748b" stroke-width="1"/>`;
  s+=xText(xx,base+18,String(mm),'tiny','middle','屏上位置刻度，单位 mm。');
 }
 s+=xText(DFXX0+5,top+2,'I/I₀','tiny','start','相对中央最大光强。')+xText(DFXX0+DFXW,base+35,'y/mm','tiny','end','相对中央亮纹的位置。');
 return s;
}
function dfxStatus(z){
 const ratio=z.a/(z.lambda*1e-6);
 const thetaDeg=z.lambda/z.a*1e-6*180/Math.PI;
 const inten=dfxIntensityAt(z.pos,z.y1);
 const u=z.pos/z.y1;
 let place='中间亮度';
 if(Math.abs(u)<.025)place='中央最大附近';
 else if(Math.abs(Math.abs(u)-Math.round(Math.abs(u)))<.025&&Math.abs(u)>.1)place='暗纹附近';
 else if(Math.abs(u)<1)place='中央亮纹内';
 return{ratio,thetaDeg,inten,u,place};
}
function dfxRender(){
 if(!$('xscene'))return;
 const z=dfxInputs(),color=dfxLambdaColor(z.lambda),st=dfxStatus(z);
 dfxOutputs(z);
 $('xscene').innerHTML=dfxApparatus(z,color)+dfxPatternAndGraph(z,color);
 const obvious=z.lambda/z.a*1e-6;
 $('readout').innerHTML=[
  dfxMetric('第一暗纹位置 y₁',`${z.y1.toFixed(3)} mm`,'小角度近似 y₁≈Lλ/a。教材常用范围内误差极小；实验台读数保留三位小数。'),
  dfxMetric('中央亮纹宽度 2y₁',`${z.center.toFixed(3)} mm`,'两个第一暗纹之间的距离。理想单缝中约为两侧亮纹宽度的 2 倍。'),
  dfxMetric('第一暗纹角 θ',`${st.thetaDeg.toFixed(3)}°`,'由 sinθ=λ/a 的小角度近似 θ≈λ/a 估算。L 不改变角度，只放大屏上距离。'),
  dfxMetric('a / λ',dfxSci(st.ratio),'缝宽与波长的比值。比值越小，角扩散 λ/a 越大；这不是有无衍射的绝对开关。'),
  dfxMetric('当前位置',`y=${z.pos.toFixed(3)} mm · ${st.place}`,'绿色虚线指示屏上观察点。'),
  dfxMetric('当前位置光强',`${xf(st.inten)} I₀`,'理想远场单缝光强。暗纹处接近 0，中央最大处为 1。')
 ].join('');
 const p04=Math.abs(z.a-.4)<.001&&Math.abs(z.lambda-650)<.1&&Math.abs(z.l-1)<.001;
 const p08=Math.abs(z.a-.8)<.001&&Math.abs(z.lambda-650)<.1&&Math.abs(z.l-1)<.001;
 $('dfPreset04').classList.toggle('on',p04);
 $('dfPreset08').classList.toggle('on',p08);
 const firstOut=z.y1>8;
 $('dfToFirst').disabled=firstOut;
 $('dfToFirst').textContent=firstOut?'+y₁ 超出显示窗口':'移到 +y₁';
}
function dfxSet(id,value){
 const el=$(id);el.value=String(dfxClampN(value,+el.min,+el.max));el.dispatchEvent(new Event('input',{bubbles:true}));
}
function dfxPreset(a){
 dfxSet('dfA',a);dfxSet('dfLambda',650);dfxSet('dfL',1);dfxSet('dfPos',0);
}
function initExplorer(){
 ['dfA','dfLambda','dfL','dfPos'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',dfxRender)});
 $('dfPreset04').onclick=()=>dfxPreset(.4);
 $('dfPreset08').onclick=()=>dfxPreset(.8);
 $('dfToCenter').onclick=()=>dfxSet('dfPos',0);
 $('dfToFirst').onclick=()=>{const z=dfxInputs();dfxSet('dfPos',z.y1)};
 dfxRender();
}

/* 实验台：双缝干涉与模拟测量头。
   条纹先在真实单位中计算 Δy(mm)=l(m)·λ(nm)/d(mm)×10^-3，再按固定 8 px/mm 绘制；
   这样不同参数下的条纹间距比例严格等于 lλ/d。 */
let lixFirst=null,lixSixth=null,lixExampleOn=true;
const LIXSCALE=8,LIXREADZERO=2.333;
const LIXG={x:45,y:35,w:590,h:340,slitX:178,screenX:500,screenY:65,screenW:105,screenH:290,cy:210};
function lixClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function lixSpacingMM(d,l,lambda){return l*lambda/d*1e-3}
function lixTravelMax(z){return Math.ceil(Math.max(17,5*z.dy+2))}
function lixInputs(){
 const d=+$('lxD').value,l=+$('lxL').value,lambda=+$('lxLambda').value,pos=+$('lxPos').value;
 return{d,l,lambda,pos,dy:lixSpacingMM(d,l,lambda)};
}
function lixLambdaColor(nm){
 /* 粗略可见光颜色，只用于界面显示，不参与计算。 */
 function mix(a,b,t){return Math.round(a+(b-a)*t)}
 let r,g,b;
 if(nm<450){const t=(nm-400)/50;r=mix(90,40,t);g=0;b=mix(210,255,t)}
 else if(nm<500){const t=(nm-450)/50;r=0;g=mix(0,190,t);b=255}
 else if(nm<570){const t=(nm-500)/70;r=mix(0,120,t);g=mix(190,220,t);b=mix(255,40,t)}
 else if(nm<620){const t=(nm-570)/50;r=mix(180,255,t);g=mix(220,120,t);b=0}
 else{r=255;g=mix(120,30,(nm-620)/80);b=0}
 return`rgb(${r},${g},${b})`;
}
function lixReading(pos){return LIXREADZERO+pos}
function lixMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function lixOutputs(z){
 $('olxd').textContent=fmt(z.d,'mm');
 $('olxl').textContent=fmt(z.l,'m');
 $('olxlambda').textContent=fmt(z.lambda,'nm');
 $('olxpos').textContent=`${xf(z.pos)} mm`;
}
function lixArrowSvg(x1,y1,x2,y2,color,width=2.5,tip=''){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function lixApparatus(z,color,spacingPx,crossY){
 const G=LIXG,dpx=42+(z.d-.15)/.2*68,sy1=G.cy-dpx/2,sy2=G.cy+dpx/2;
 let s='';
 s+=`<rect x="${G.x}" y="${G.y}" width="${G.w}" height="${G.h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(340,57,'双缝装置示意（缝距和波形夸大，条纹按真实 Δy 绘制）','th','middle','条纹屏上的位置是严格计算结果；左侧光路只是尺度和结构示意。');
 /* 光源、滤光片、单缝 */
 s+=`<rect x="65" y="184" width="40" height="52" rx="9" fill="#f59e0b33" stroke="#d97706" stroke-width="1.5" data-tip="光源。"/>`;
 s+=`<ellipse cx="124" cy="210" rx="9" ry="42" fill="#60a5fa22" stroke="#0284c7" stroke-width="1.5" data-tip="透镜使射向单缝的光更集中。"/>`;
 s+=`<rect x="142" y="174" width="10" height="72" rx="3" fill="${color}" opacity=".78" data-tip="滤光片：选择当前波长的单色光。"/>`;
 s+=`<rect x="158" y="138" width="8" height="57" fill="var(--border-emph)"/><rect x="158" y="225" width="8" height="57" fill="var(--border-emph)" data-tip="单缝相当于线光源，用来照亮双缝。"/>`;
 s+=xText(86,250,'光源','tiny','middle','实验光源。')+xText(161,306,'单缝','tiny','middle','单缝与双缝应相互平行。');
 s+=xText(283,333,'光路顺序：光源 → 透镜 → 滤光片 → 单缝 → 双缝','tiny','middle','与人教版实验装置图一致。');
 s+=`<line x1="104" y1="210" x2="169" y2="210" stroke="${color}" stroke-width="4" opacity=".38" data-tip="入射单色光。"/>`;
 /* 双缝挡板 */
 const bx=G.slitX,bw=10,top=88,bottom=333,gap=6;
 s+=`<rect x="${bx}" y="${top}" width="${bw}" height="${Math.max(0,sy1-gap-top)}" fill="var(--border-emph)"/>`;
 s+=`<rect x="${bx}" y="${sy1+gap}" width="${bw}" height="${Math.max(0,sy2-gap-sy1-gap)}" fill="var(--border-emph)"/>`;
 s+=`<rect x="${bx}" y="${sy2+gap}" width="${bw}" height="${Math.max(0,bottom-sy2-gap)}" fill="var(--border-emph)" data-tip="双缝挡板。真实 d 很小，图中夸大。"/>`;
 s+=`<circle cx="${bx+5}" cy="${sy1}" r="4.2" fill="${LIBLUE}" data-tip="狭缝 S₁。"/><circle cx="${bx+5}" cy="${sy2}" r="4.2" fill="${LIPURPLE}" data-tip="狭缝 S₂。"/>`;
 s+=xText(bx-9,sy1,'S₁','tm','end','上狭缝。')+xText(bx-9,sy2,'S₂','tm','end','下狭缝。');
 s+=`<line x1="${bx+24}" y1="${sy1}" x2="${bx+24}" y2="${sy2}" stroke="${LIORANGE}" stroke-width="2.2" data-tip="双缝中心间距 d；此处是视觉夸大。"/>`;
 s+=xText(bx+34,(sy1+sy2)/2,'d','tm','start','双缝中心间距。');
 /* 两束光到屏的重叠区 */
 s+=`<path d="M${bx+12} ${sy1} L${G.screenX} ${G.screenY+10} L${G.screenX} ${G.screenY+G.screenH-10} L${bx+12} ${sy2} Z" fill="${color}" opacity=".045" data-tip="两束光在双缝右侧空间重叠，发生干涉。"/>`;
 const targetY=G.cy;
 s+=`<line x1="${bx+8}" y1="${sy1}" x2="${G.screenX}" y2="${targetY}" stroke="${LIBLUE}" stroke-width="2" opacity=".45" data-tip="到中央亮纹的一条光路。"/><line x1="${bx+8}" y1="${sy2}" x2="${G.screenX}" y2="${targetY}" stroke="${LIPURPLE}" stroke-width="2" opacity=".45" data-tip="到中央亮纹的另一条光路。"/>`;
 /* 屏和严格计算的条纹 */
 s+=liFringeSvg({x:G.screenX,y:G.screenY,w:G.screenW,h:G.screenH,spacing:spacingPx,color,mode:'mono',strips:180,clip:'lixfringe'});
 s+=`<rect x="${G.screenX}" y="${G.screenY}" width="${G.screenW}" height="${G.screenH}" rx="5" fill="none" stroke="var(--border-emph)" stroke-width="1.7" data-tip="屏上条纹按 Δy=lλ/d 计算，再用固定 8 px/mm 比例绘制。"/>`;
 if(crossY>=G.screenY&&crossY<=G.screenY+G.screenH){
  s+=`<line x1="${G.screenX}" y1="${crossY}" x2="${G.screenX+G.screenW}" y2="${crossY}" stroke="#f8fafc" stroke-width="4.6" opacity=".72" data-tip="分划板中心刻线的浅色衬底。"/><line x1="${G.screenX}" y1="${crossY}" x2="${G.screenX+G.screenW}" y2="${crossY}" stroke="#facc15" stroke-width="2.2" data-tip="分划板中心刻线。拖动“分划板位置”滑块可沿条纹变化方向移动。"/>`;
 }else{
  const edge=crossY<G.screenY?G.screenY+5:G.screenY+G.screenH-5;
  s+=`<line x1="${G.screenX}" y1="${edge}" x2="${G.screenX+G.screenW}" y2="${edge}" stroke="${LIRED}" stroke-width="2" stroke-dasharray="4 4" data-tip="分划板已移出这个固定比例窗口之外。"/>`;
 }
 /* 中央亮纹标记和 5 mm 比例尺 */
 s+=`<line x1="${G.screenX+G.screenW-28}" y1="${G.cy}" x2="${G.screenX+G.screenW-14}" y2="${G.cy}" stroke="#f8fafc" stroke-width="2" data-tip="中央亮纹位置。"/>`;
 s+=`<rect x="${G.screenX+G.screenW-49}" y="${G.cy-10}" width="24" height="18" rx="5" fill="var(--surface)" opacity=".82"/>`+xText(G.screenX+G.screenW-37,G.cy,'P₀','tiny','middle','中央亮纹。');
 const rulerX=G.screenX+G.screenW-12,rulerY1=G.cy,rulerY2=G.cy+5*LIXSCALE;
 s+=`<line x1="${rulerX}" y1="${rulerY1}" x2="${rulerX}" y2="${rulerY2}" stroke="${LIORANGE}" stroke-width="2.6" data-tip="固定画面比例：竖直 40 px 对应屏上 5 mm。"/><line x1="${rulerX-5}" y1="${rulerY1}" x2="${rulerX+5}" y2="${rulerY1}" stroke="${LIORANGE}" stroke-width="2"/><line x1="${rulerX-5}" y1="${rulerY2}" x2="${rulerX+5}" y2="${rulerY2}" stroke="${LIORANGE}" stroke-width="2"/>`;
 s+=`<rect x="${rulerX-43}" y="${(rulerY1+rulerY2)/2-9}" width="38" height="18" rx="5" fill="var(--surface)" opacity=".86"/>`+xText(rulerX-24,(rulerY1+rulerY2)/2,'5 mm','tiny','middle','屏上距离比例尺。');
 s+=xText((G.slitX+G.screenX)/2,355,`Δy = lλ/d = ${z.dy.toFixed(3)} mm`,'th','middle','相邻亮纹或暗纹中心间距，全部由当前物理量直接计算。');
 return s;
}
function lixIntensityGraph(z,color){
 const x0=70,y0=415,w=365,h=150,cy=y0+h-28,xw=w,posMax=lixTravelMax(z),posMin=-2;
 let s=`<rect x="50" y="392" width="405" height="205" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(252,411,'屏上光强分布与分划板位置','tm','middle','理论光强按 I=Iₘcos²(πy/Δy) 绘制；Iₘ 是中央亮纹最大光强，亮纹中心间隔严格等于 Δy。');
 s+=`<line x1="${x0}" y1="${cy}" x2="${x0+w}" y2="${cy}" stroke="#64748b" stroke-width="1.5"/><line x1="${x0}" y1="${cy}" x2="${x0}" y2="${y0+22}" stroke="#64748b" stroke-width="1.5"/>`;
 const xmap=v=>x0+(v-posMin)/(posMax-posMin)*w;
 const ticks=[...new Set([0,Math.round(posMax/3),Math.round(2*posMax/3),posMax])];
 for(const m of ticks){
  const xx=xmap(m);
  s+=`<line x1="${xx}" y1="${cy}" x2="${xx}" y2="${cy+5}" stroke="#64748b" stroke-width="1"/>`;
  s+=xText(xx,cy+17,String(m),'tiny','middle','屏上位置刻度，单位 mm。');
 }
 const pts=[];
 for(let k=0;k<=240;k++){
  const yy=posMin+(posMax-posMin)*k/240,inten=Math.pow(Math.cos(Math.PI*yy/z.dy),2);
  pts.push([xmap(yy),cy-108*inten]);
 }
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3" data-tip="理论光强曲线。峰值等间距出现。"/>`;
 const px=xmap(z.pos),inten=Math.pow(Math.cos(Math.PI*z.pos/z.dy),2);
 if(px>=x0&&px<=x0+w){
  s+=`<line x1="${px}" y1="${y0+20}" x2="${px}" y2="${cy}" stroke="${LIRED}" stroke-width="1.8" stroke-dasharray="5 5" data-tip="当前分划板位置。"/><circle cx="${px}" cy="${cy-108*inten}" r="5" fill="${LIRED}" stroke="var(--surface)" stroke-width="1.2" data-tip="当前位置对应的相对光强。"/>`;
 }
 s+=xText(x0+5,y0+33,'I/Iₘ','tiny','start','相对光强；Iₘ 表示中央亮纹的最大光强。')+xText(x0+w,cy+34,'y/mm','tiny','end','相对中央亮纹的位置。');
 return s;
}
function lixMeasureDial(z){
 const cx=548,cy=493,r=59,reading=lixReading(z.pos),ang=-90+360*(reading%1),rad=Math.PI/180,px=cx+r*.61*Math.cos(ang*rad),py=cy+r*.61*Math.sin(ang*rad);
 let s=`<rect x="466" y="392" width="169" height="205" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(550,411,'测量头手轮','tm','middle','读数零点是任意选取的机械零点；本实验把中央亮纹处设为 2.333 mm。');
 s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="1.8" data-tip="手轮外观示意。实际读数由固定标尺和手轮刻度共同读出。"/>`;
 for(let k=0;k<50;k++){
  const a=(-90+k*7.2)*rad,r1=k%5?50:45,x1=cx+r1*Math.cos(a),y1=cy+r1*Math.sin(a),x2=cx+56*Math.cos(a),y2=cy+56*Math.sin(a);
  s+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#64748b" stroke-width="${k%5?1:1.5}"/>`;
  if(k%10===0)s+=xText(cx+36*Math.cos(a),cy+36*Math.sin(a),String(k),'tiny','middle','手轮刻度。');
 }
 s+=`<line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${LIRED}" stroke-width="2.7" data-tip="手轮位置示意。"/><circle cx="${cx}" cy="${cy}" r="5" fill="${LIRED}"/>`;
 s+=xText(cx,577,`${reading.toFixed(3)} mm`,'th','middle','当前手轮读数。');
 return s;
}
function lixStatus(z){
 const spacing=z.dy,q=z.pos/spacing,frac=((q%1)+1)%1,inten=Math.pow(Math.cos(Math.PI*q),2);
 const toBright=Math.min(frac,1-frac)*spacing,toDark=Math.abs(frac-.5)*spacing;
 let state='中间亮度';
 if(toBright<.015)state='亮纹中心';
 else if(toDark<.015)state='暗纹中心';
 return{state,inten,frac};
}
function lixRender(){
 if(!$('xscene'))return;
 let z=lixInputs();
 const travelMax=lixTravelMax(z),posEl=$('lxPos');
 posEl.max=String(travelMax);
 if(+posEl.value>travelMax){posEl.value=String(travelMax);z=lixInputs()}
 const spacingPx=z.dy*LIXSCALE,color=lixLambdaColor(z.lambda),crossY=LIXG.cy+z.pos*LIXSCALE,status=lixStatus(z);
 lixOutputs(z);
 let s=lixApparatus(z,color,spacingPx,crossY);
 s+=lixIntensityGraph(z,color);
 s+=lixMeasureDial(z);
 $('xscene').innerHTML=s;
 let measure='未记录完整';
 let lambdaMeas=null;
 if(lixFirst!=null&&lixSixth!=null){
  const a=Math.abs(lixSixth-lixFirst),delta=a/5;
  lambdaMeas=z.d*delta/z.l*1000;
  measure=`a=${a.toFixed(3)} mm，Δy=${delta.toFixed(3)} mm`;
 }
 const ratioText=`lλ/d = (${xf(z.l)}×${xf(z.lambda)})/${xf(z.d)}×10⁻³ mm`;
 const visibleHalf=LIXG.screenH/LIXSCALE/2,rangeNote=5*z.dy>visibleHalf?'；第6条在当前屏面窗口外，可依据光强曲线和手轮读数对准':'';
 $('readout').innerHTML=[
  lixMetric('条纹间距 Δy',`${z.dy.toFixed(3)} mm`,'由当前 l、λ、d 严格按 Δy=lλ/d 计算。'),
  lixMetric('公式核算',ratioText,'单位换算：l 用 m，λ 用 nm，d 用 mm 时，Δy(mm)=lλ/d×10⁻³。'),
  lixMetric('当前位置光强',`${xf(status.inten)} Iₘ · ${status.state}`,'按理想等振幅双光束的 cos² 光强分布计算；Iₘ 是中央亮纹最大光强。亮纹中心接近 1，暗纹中心接近 0。'),
  lixMetric('手轮读数',`${lixReading(z.pos).toFixed(3)} mm`,'读数零点任意；两次读数之差才有物理意义。'),
  lixMetric('中央(第1条) / 第6条',`${lixFirst==null?'未记':lixFirst.toFixed(3)+' mm'} / ${lixSixth==null?'未记':lixSixth.toFixed(3)+' mm'}`,'本实验台把中央亮纹指定为计数第 1 条；分别点击对应记录按钮后更新。'),
  lixMetric('测量结果',lambdaMeas==null?measure+rangeNote:`${measure}；λ测=${xf(lambdaMeas)} nm${rangeNote}`,'第1条到第6条之间有 5 个间隔；λ测=d·(a/5)/l。若刻线没有对准亮纹中心，结果会偏离当前真实波长。')
 ].join('');
}
function lixSetPos(v){
 $('lxPos').value=String(lixClampN(v,+$('lxPos').min,+$('lxPos').max));
 $('lxPos').dispatchEvent(new Event('input',{bubbles:true}));
}
function lixMark(which){
 const reading=lixReading(+$('lxPos').value);
 if(which==='first')lixFirst=reading;else lixSixth=reading;
 lixRender();
}
function lixSetExample(){
 $('lxD').value='0.30';$('lxL').value='1.2';$('lxLambda').value='652';
 lixFirst=null;lixSixth=null;
 lixSetPos(0);
}
function lixClear(){lixFirst=null;lixSixth=null;lixRender()}
function initExplorer(){
 const paramChanged=()=>{lixFirst=null;lixSixth=null;lixRender()};
 ['lxD','lxL','lxLambda'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',paramChanged)});
 const posEl=$('lxPos');if(posEl)posEl.addEventListener('input',lixRender);
 $('lxToFirst').onclick=()=>lixSetPos(0);
 $('lxToSixth').onclick=()=>{const z=lixInputs();lixSetPos(5*z.dy)};
 $('lxMarkFirst').onclick=()=>lixMark('first');
 $('lxMarkSixth').onclick=()=>lixMark('sixth');
 $('lxExample').onclick=lixSetExample;
 $('lxClear').onclick=lixClear;
 lixRender();
}

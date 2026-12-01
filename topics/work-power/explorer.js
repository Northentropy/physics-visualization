/* 实验台：功的正负与大小 + 汽车功率牵引关系。静态计算图，滑块改变后立即重绘。 */
let xwpMode='work';
const XWP_RED='#dc2626',XWP_GREEN='#059669',XWP_BLUE='#0284c7',XWP_ORANGE='#ea580c',XWP_PURPLE='#7c3aed',XWP_GRAY='#64748b',XWP_AMBER='#d97706';

function xwpArrow(x1,y1,x2,y2,color,label,tip,lx=14,ly=0,width=3.2,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g data-tip="${esc(tip)}"><circle cx="${x1}" cy="${y1}" r="3.5" fill="${color}"/>${label?xText(x1+lx,y1+ly,label,'tm'):''}</g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/><path d="M${x2} ${y2} L${bx+4.5*px} ${by+4.5*py} L${bx-4.5*px} ${by-4.5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm'):''}</g>`;
}
function xwpArc(cx,cy,r,a0,a1,color=XWP_AMBER){
 const x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
 const sweep=a1>a0?1:0,large=Math.abs(a1-a0)>Math.PI?1:0,mid=(a0+a1)/2,lr=r+17;
 return `<path d="M${x0} ${y0} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" data-tip="夹角 α 从位移方向量到力的方向。"/>${xText(cx+lr*Math.cos(mid),cy+lr*Math.sin(mid),'α','tm')}`;
}
function xwpObject(cx,cy){
 return `<g data-tip="把物体简化为一个受力点；箭头从这里出发，便于比较力和位移的方向。"><rect x="${cx-31}" y="${cy-17}" width="62" height="28" rx="7" fill="#a7c7e7" stroke="var(--border-strong)"/><line x1="${cx-37}" y1="${cy+15}" x2="${cx+37}" y2="${cy+15}" stroke="${XWP_GRAY}" stroke-width="4" stroke-linecap="round"/></g>`;
}
function xwpCar(cx,cy){
 return `<g data-tip="汽车示意，尺寸不按真实比例。"><path d="M${cx-45} ${cy-12} L${cx-28} ${cy-31} L${cx+17} ${cy-34} L${cx+39} ${cy-13} Z" fill="#a7c7e7" stroke="var(--border-strong)"/><rect x="${cx-50}" y="${cy-15}" width="100" height="19" rx="7" fill="#a7c7e7" stroke="var(--border-strong)"/><circle cx="${cx-28}" cy="${cy+5}" r="9" fill="#475569"/><circle cx="${cx+29}" cy="${cy+5}" r="9" fill="#475569"/><circle cx="${cx-28}" cy="${cy+5}" r="3.8" fill="var(--surface)"/><circle cx="${cx+29}" cy="${cy+5}" r="3.8" fill="var(--surface)"/></g>`;
}
function xwpMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function xwpOutputs(){
 if($('xwpF')){$('xwpOF').textContent=fmt(+$('xwpF').value,'N');$('xwpOA').textContent=fmt(+$('xwpA').value,'°');$('xwpOL').textContent=fmt(+$('xwpL').value,'m')}
 if($('xwpP')){$('xwpOP').textContent=fmt(+$('xwpP').value,'kW');$('xwpOV').textContent=fmt(+$('xwpV').value,'km/h')}
}

function xwpRenderWork(){
 const F=+$('xwpF').value,alpha=+$('xwpA').value,l=+$('xwpL').value;
 xwpOutputs();
 const cx=205,cy=190,ar=alpha*Math.PI/180;
 const clean=v=>Math.abs(v)<1e-12?0:v;
 const cos=clean(Math.cos(ar)),sin=Math.sin(ar);
 const flen=F*.78,llen=l*23;
 const fx=cx+flen*cos,fy=cy-flen*sin;
 const W=clean(F*l*cos),Fpar=clean(F*cos),proj=clean(flen*cos);
 let g=xText(340,20,'功的大小与正负：W = Fl cosα','th');
 g+=`<line x1="55" y1="${cy+15}" x2="455" y2="${cy+15}" stroke="${XWP_GRAY}" stroke-width="3" stroke-linecap="round" data-tip="水平地面。"/>`;
 g+=xwpObject(cx,cy);
 if(l>0)g+=xwpArrow(cx,cy,cx+llen,cy,XWP_GREEN,'l','绿色箭头表示位移 l。这里为了比较方向，把位移矢量与力画在同一起点；α=0° 时加粗绿色箭头，避免被共线的力和分力完全遮住。',-48,18,alpha===0?5.6:3.2);
 else g+=`<circle cx="${cx}" cy="${cy}" r="4" fill="${XWP_GREEN}" data-tip="位移为 0，位移箭头缩成一个点。"/>${xText(cx+26,cy+28,'l = 0','tm')}`;
 if(F>0)g+=xwpArrow(cx,cy,fx,fy,XWP_RED,'F','红色箭头表示力 F，长度随力的大小变化。',alpha>95?-34:4,-8,3.4);
 else g+=`<circle cx="${cx}" cy="${cy}" r="4" fill="${XWP_RED}" data-tip="力为 0，力箭头缩成一个点。"/>${xText(cx-34,cy-30,'F = 0','tm')}`;
 if(F>0&&l>0)g+=xwpArc(cx,cy,43,0,-ar);
 if(F>0){
  const px2=cx+proj;
  if(Math.abs(proj)>2)g+=xwpArrow(cx,cy,px2,cy,XWP_ORANGE,'Fcosα','橙色虚线箭头表示力在位移方向上的分力。它与位移、力画在同一起点；为正时与位移同向，为负时与位移反向。虚线用于在共线时区别于位移和原力。',proj<0?-76:-42,24,2.8,true);
  else g+=`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${XWP_ORANGE}" data-tip="此时力在位移方向上的分力为 0。"/>`;
  g+=`<line x1="${fx}" y1="${fy}" x2="${fx}" y2="${cy}" stroke="${XWP_GRAY}" stroke-width="1.7" stroke-dasharray="5 5" data-tip="虚线是正交分解辅助线。"/>`;
 }
 g+=`<rect x="472" y="64" width="168" height="184" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(556,90,'代入计算','th');
 g+=xText(556,126,`W = ${xf(F)}×${xf(l)}×cos${xf(alpha)}°`,'tm');
 g+=xText(556,158,`W = ${xf(W)} J`,'th');
 const signText=Math.abs(W)<1e-9?'W = 0：不做功':W>0?'W > 0：正功':'W < 0：负功';
 g+=xText(556,197,signText,'th');
 g+=xText(556,229,`Fcosα = ${xf(Fpar)} N`,'ts');
 $('xscene').innerHTML=g;
 let reason='';
 if(F===0)reason='力为 0，所以没有做功。';
 else if(l===0)reason='位移为 0，所以没有做功。';
 else if(alpha===90)reason='力与位移垂直，cos90°=0。';
 else if(W>0)reason='力在位移方向上的分力与位移同向。';
 else reason='力在位移方向上的分力与位移反向。';
 $('readout').innerHTML=[
  xwpMetric('功 W',fmt(W,'J'),'按 W=Fl cosα 直接计算。负号表示该力阻碍物体沿位移方向运动。'),
  xwpMetric('做功判断',signText.replace('：',' · '),reason),
  xwpMetric('位移方向分力',fmt(Fpar,'N'),'只有沿位移方向的分力参与做功；垂直分力不做功。'),
  xwpMetric('当前关系',`cos${xf(alpha)}° = ${xf(cos)}`,'夹角决定余弦值符号；力或位移为 0 时，功也为 0。')
 ].join('');
}

function xwpRenderPower(){
 const Pkw=+$('xwpP').value,vkmh=+$('xwpV').value;
 xwpOutputs();
 const P=Pkw*1000,vm= vkmh/3.6,F=P/vm;
 const cx=178,cy=206;
 const flen=22+68*Math.min(1,F/5800),vlen=78+82*vkmh/120;
 let g=xText(340,20,'功率、牵引力与速度：P = Fv','th');
 g+=`<line x1="45" y1="220" x2="347" y2="220" stroke="${XWP_GRAY}" stroke-width="3" stroke-linecap="round" data-tip="水平直路。这里只计算瞬时关系，不模拟加速过程。"/>`;
 g+=xwpArrow(cx,cy+5,cx+vlen,cy+5,XWP_GREEN,'v','绿色箭头表示速度，实际起点在车身中线处；为避免穿过车轮，车身遮挡了箭头的起始段。长度随速度增大。',-10,15,3);
 g+=xwpCar(cx,cy);
 g+=xwpArrow(cx+50,cy-12,cx+50+flen,cy-12,XWP_RED,'F','红色箭头表示牵引力，从车身前部出发。长度只表示相对大小。',-12,-10,3.4);
 g+=xText(178,264,`F = P/v = ${xf(F)} N`,'th');
 g+=xText(178,290,`v = ${xf(vm)} m/s`,'tm');
 /* 反比关系图 */
 const x0=410,x1=638,y0=226,y1=70;
 g+=`<rect x="382" y="48" width="268" height="207" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${XWP_GRAY}" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${XWP_GRAY}" stroke-width="2"/>`;
 let pts=[];
 const powerFrac=Pkw/80,curveH=y0-y1-10;
 const curveY=vv=>y0-powerFrac*(5/vv)*curveH-5;
 for(let i=0;i<=38;i++){const vv=5+(120-5)*i/38,xx=x0+(vv-5)/115*(x1-x0),yy=curveY(vv);pts.push([xx,yy])}
 const path='M'+pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L');
 g+=`<path d="${path}" fill="none" stroke="${XWP_BLUE}" stroke-width="3" stroke-linecap="round" data-tip="在当前输出功率 P 固定时，牵引力 F 与速度 v 成反比。纵轴按本实验台最大功率 80 kW、最低速度 5 km/h 对应的最大牵引力归一化，所以调大 P 时整条曲线会升高。"/>`;
 const cvx=x0+(vkmh-5)/115*(x1-x0),cvy=curveY(vkmh);
 g+=`<circle cx="${cvx}" cy="${cvy}" r="7" fill="${XWP_ORANGE}" data-tip="当前速度和牵引力对应的位置。"/>`;
 g+=xText(524,244,'v 增大 →','ts')+xText(397,72,'F','ts');
 g+=xText(514,93,'P 一定：F 与 v 成反比','tm');
 /* 额定功率参照条 */
 const bx=82,bw=516,by=337,rated=60/80,frac=Pkw/80;
 g+=`<rect x="${bx}" y="${by-8}" width="${bw}" height="10" rx="5" fill="var(--track)"/>`;
 g+=`<rect x="${bx}" y="${by-8}" width="${bw*frac}" height="10" rx="5" fill="${Pkw<=60?XWP_GREEN:XWP_AMBER}" data-tip="横条表示当前实际功率，按 80 kW 满刻度显示；红色刻度是 60 kW 额定功率参照。"/>`;
 g+=`<line x1="${bx+bw*rated}" y1="${by-15}" x2="${bx+bw*rated}" y2="${by+11}" stroke="${XWP_RED}" stroke-width="2.5" data-tip="60 kW 额定功率参照线。"/>`;
 g+=xText(bx+bw*rated,by+22,'额定 60 kW','ts');
 $('xscene').innerHTML=g;
 const status=Pkw<60?'低于额定功率':Pkw===60?'等于额定功率':'高于额定功率（只能短时间）';
 $('readout').innerHTML=[
  xwpMetric('牵引力 F',fmt(F,'N'),'由 F=P/v 计算，其中 P 已换算成瓦、v 已换算成米每秒。'),
  xwpMetric('代入关系',`${xf(Pkw)} kW ÷ ${xf(vm)} m/s`,`P=Fv，所以 F=P/v。当前 F=${xf(F)} N。`),
  xwpMetric('与额定功率比较',status,'额定功率是长时间行驶时所能输出的最大功率；实际功率多数时候更小，需要时短时间可更大。'),
  xwpMetric('反比规律','P 一定：v 加倍，F 减半','这解释了为什么在功率一定时，降低速度可以换取较大的牵引力。')
 ].join('');
}

function xwpRender(){if(xwpMode==='work')xwpRenderWork();else xwpRenderPower()}
function initExplorer(){
 $('xwpModes').onclick=e=>{const b=e.target.closest('[data-xwpmode]');if(!b)return;xwpMode=b.dataset.xwpmode;[...$('xwpModes').children].forEach(x=>x.classList.toggle('on',x===b));$('xwp-work').hidden=xwpMode!=='work';$('xwp-power').hidden=xwpMode!=='power';xwpRender()};
 ['xwpF','xwpA','xwpL','xwpP','xwpV'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',xwpRender)});
 xwpRender();
}

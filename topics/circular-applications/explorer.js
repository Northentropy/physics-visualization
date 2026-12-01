/* 交互实验台：汽车过拱形桥最高点或凹形路面最低点。 */
let xaLastT=null,xaFlyT=0,xaKey="";
const xaArc=(cx,cy,r,a1,a2,n=48)=>{const p=[];for(let i=0;i<=n;i++){const a=a1+(a2-a1)*i/n;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return p};
const xaPts=p=>p.map(q=>q.join(',')).join(' ');
function xaArrow(x,y,a,len,color,tip,label,lx,ly){
 const x2=x+len*Math.cos(a),y2=y+len*Math.sin(a),ux=Math.cos(a),uy=Math.sin(a),px=-uy,py=ux,hl=11,hw=5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const lab=label?xText(lx??((x+x2)/2+px*18),ly??((y+y2)/2+py*18),label,'tm','middle',tip):'';
 return `<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${color}"/>${lab}</g>`;
}
function xaCar(x,y,rot,tip){
 return `<g transform="translate(${x} ${y}) rotate(${rot||0})" data-tip="${esc(tip)}"><path d="M-35 3 L-29 -15 L-6 -22 L20 -20 L34 -4 L35 3 Z" fill="#f97316" stroke="#9a3412" stroke-width="1.4"/><rect x="-39" y="-5" width="78" height="15" rx="7" fill="#f97316" stroke="#9a3412" stroke-width="1.4"/><path d="M-20 -14 L-6 -18 L8 -17 L15 -7 L-22 -7 Z" fill="#bae6fd" opacity=".9"/><circle cx="-23" cy="10" r="8" fill="#1f2937"/><circle cx="23" cy="10" r="8" fill="#1f2937"/><circle cx="-23" cy="10" r="3" fill="#cbd5e1"/><circle cx="23" cy="10" r="3" fill="#cbd5e1"/></g>`;
}
function xaRender(dt){
 const m=+$('inMass').value,v=+$('inSpeed').value,r=+$('inRad').value,shape=$('inShape').value,g=10;
 $('omass').textContent=fmt(m,'kg');$('ospeed').textContent=fmt(v,'m/s');$('orad').textContent=fmt(r,'m');
 const need=m*v*v/r,mg=m*g,vc=Math.sqrt(g*r);
 const arch=shape==='arch';
 const FN=arch?Math.max(0,mg-need):mg+need;
 const pressure=FN;
 const airborne=arch&&v>vc+.0001;
 const critical=arch&&Math.abs(v-vc)<=.0001;
 const key=[shape,m,v,r].join('|');
 if(key!==xaKey){xaKey=key;xaFlyT=0}
 if(airborne)xaFlyT+=dt;else xaFlyT=0;
 const cx=225,cy=arch?360:20,rr=170;
 const roadTop=arch?cy-rr:cy+rr;
 let gsvg='';
 const road=arch?xaArc(cx,cy,rr,-Math.PI*5/6,-Math.PI/6):xaArc(cx,cy,rr,Math.PI/6,Math.PI*5/6);
 const inner=arch?xaArc(cx,cy,rr-13,-Math.PI*5/6,-Math.PI/6):xaArc(cx,cy,rr-13,Math.PI/6,Math.PI*5/6);
 gsvg+=`<polyline points="${xaPts(road)}" fill="none" stroke="#64748b" stroke-width="10" stroke-linecap="round" data-tip="${arch?'圆弧形拱形桥面。':'圆弧形凹形路面。'}"/>`;
 gsvg+=`<polyline points="${xaPts(inner)}" fill="none" stroke="var(--surface)" stroke-width="5" stroke-linecap="round"/>`;
 const centerY=arch?cy:cy;
 gsvg+=`<line x1="${cx}" y1="${roadTop}" x2="${cx}" y2="${centerY}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 6" data-tip="圆心方向。最高点圆心在下方，最低点圆心在上方。"/>`;
 gsvg+=`<circle cx="${cx}" cy="${centerY}" r="5" fill="#334155" data-tip="圆弧圆心。"/>`;
 /* 飞离瞬间速度水平。按同一比例尺画真正的平抛轨迹：x=v·t，y=½gt²；动画沿这条轨迹循环，时间比例作了放慢。 */
 const scale=rr/r,dxMax=115,flightF=airborne?(xaFlyT%3)/3:0;
 const flightDx=airborne?flightF*dxMax:0;
 const flightDy=airborne?g*flightDx*flightDx/(2*v*v*scale):0;
 const carX=cx+flightDx,carY=roadTop-18+flightDy;
 const flightSlope=airborne?g*flightDx/(v*v*scale):0;
 const flightAngle=Math.atan(flightSlope);
 const fly=[];
 if(airborne){
  for(let k=0;k<=40;k++){const f=k/40,dx=dxMax*f,dy=g*dx*dx/(2*v*v*scale);fly.push([cx+dx,roadTop-18+dy])}
  gsvg+=`<polyline points="${xaPts(fly)}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="7 6" data-tip="理想平抛路线：脱离最高点时初速度水平，随后竖直位移按 ½gt² 增大；画面时间作了慢放。"/>`;
 }
 gsvg+=xaCar(carX,carY,0,airborne?'汽车沿紫色平抛轨迹运动。':'汽车被冻结在特殊位置瞬间，用于受力分析。');
 const lenForce=F=>F<=0?0:18+58*(F/(F+12000));
 const gl=lenForce(mg),nl=lenForce(FN),netF=Math.abs(arch?mg-FN:FN-mg),rl=netF>0?34+18*(1-Math.exp(-netF/5000)):0,vl=22+52*(v/30);
 /* 力箭头都从汽车中心附近出发。 */
 gsvg+=xaArrow(carX-12,carY,Math.PI/2,gl,'var(--text)','重力 mg 从汽车出发，竖直向下。','mg',carX-58,carY+46);
 if(FN>0)gsvg+=xaArrow(carX+4,carY,-Math.PI/2,nl,'#0284c7','路面对汽车的支持力从汽车出发。'+(arch?'最高点支持力向上。':'最低点支持力向上，指向圆心。'),'Fₙ',carX+44,carY-48);
 if(!airborne&&rl>1)gsvg+=xaArrow(carX+18,carY,arch?Math.PI/2:-Math.PI/2,rl,'#dc2626','合力指向圆心，提供向心力。','合力',carX+(arch?62:-58),carY+(arch?42:-40));
 gsvg+=xaArrow(carX+24,carY-8,airborne?flightAngle:0,vl,'#059669',airborne?'瞬时速度沿平抛轨迹切线；离开最高点瞬间是水平的。':'速度沿切线方向。此处近似水平。','v',carX+64,carY-22);
 if(airborne)gsvg+=xText(cx+118,carY-38,'已飞离桥面','th','middle','速度超过临界值，重力不足以维持沿桥面圆弧的运动。');
 else if(arch&&critical)gsvg+=xText(cx+112,carY-42,'临界：Fₙ=0','th','middle','支持力恰好为零。');
 /* 右侧计算面板 */
 gsvg+=`<rect x="440" y="34" width="218" height="325" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 gsvg+=xText(458,62,arch?'拱形桥最高点':'凹形路面最低点','th','start','只分析这个特殊位置的竖直方向受力。');
 gsvg+=xText(458,102,arch?(airborne?'mv²/r > mg：无法贴桥':'mg − Fₙ = mv²/r'):'Fₙ − mg = mv²/r','tm','start',airborne?'速度超过临界值后，汽车已不再沿桥面圆弧运动，不能再用桥面约束方程。':'指向圆心的方向取正。');
 gsvg+=xText(458,143,'代入数值','th','start','质量、速度和半径来自左侧滑杆。');
 gsvg+=xText(458,174,`mg = ${xf(mg)} N`,'ts','start','重力大小。');
 gsvg+=xText(458,201,`mv²/r = ${xf(need)} N`,'ts','start','所需向心力大小。');
 gsvg+=xText(458,232,`Fₙ = ${xf(FN)} N`,'th','start','路面对汽车的支持力。');
 gsvg+=xText(458,263,`压力 = ${xf(pressure)} N`,'tm','start','汽车对路面的压力与支持力大小相等。');
 if(arch){
  gsvg+=xText(458,296,'临界速度 √(gr)','ts','start','只对拱形桥最高点适用。');
  gsvg+=xText(458,323,`${xf(vc)} m/s`,'th','start','当前半径下的临界速度。');
 }else{
  gsvg+=xText(458,296,'凹形最低点','ts','start','不存在拱桥最高点的腾空临界速度。');
  gsvg+=xText(458,323,'支持力始终大于 mg','th','start','速度越大，压力越大。');
 }
 $('xscene').innerHTML=gsvg;
 const status=arch?(airborne?'飞离桥面':critical?'临界腾空':'接触桥面'):'接触路面';
 const compare=arch?`Fₙ/mg = ${xf(FN/mg)}`:`Fₙ/mg = ${xf(FN/mg)}`;
 const cards=[
  ['支持力 Fₙ',fmt(FN,'N'),arch?'速度越大，支持力越小。':'速度越大，支持力越大。'],
  ['汽车对路面压力',fmt(pressure,'N'),'压力与支持力是一对作用力和反作用力，大小相等。'],
  ['圆周所需向心力',fmt(need,'N'),'mv²/r。速度加倍，所需向心力变为四倍；飞离后它只是“若继续贴桥所需”的数值。'],
  [arch?'临界速度':'临界速度（拱桥）',arch?fmt(vc,'m/s'):'不适用','拱形桥最高点 v=√(gr) 时支持力为 0；与汽车质量无关。凹形最低点没有这个腾空临界。'],
  ['当前状态',status,airborne?'汽车不能再贴着桥面做圆周运动。':'汽车仍按所选的圆周位置分析。'],
  ['支持力/重力',compare,'比值小于 1 有“变轻”感；大于 1 则压力比重大。']
 ];
 $('readout').innerHTML=cards.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
 $('caseNote').textContent=arch?
  '拱形桥最高点：mg−Fₙ=mv²/r。速度增大时支持力减小；v=√(gr) 时恰好为 0，再快汽车会离开桥面。':
  '凹形路面最低点：Fₙ−mg=mv²/r。支持力大于重力，速度越大，汽车对路面的压力越大。';
}
function initExplorer(){
 ['inMass','inSpeed','inRad','inShape'].forEach(id=>$(id).addEventListener('input',()=>xaRender(0)));
 const loop=ts=>{if(xaLastT==null)xaLastT=ts;const dt=Math.min(.05,(ts-xaLastT)/1000);xaLastT=ts;if(!document.hidden)xaRender(dt);requestAnimationFrame(loop)};
 xaRender(0);requestAnimationFrame(loop);
}

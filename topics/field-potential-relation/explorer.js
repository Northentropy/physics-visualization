/* 电势差与电场强度关系实验台：拖动 A、B，观察斜向位移投影、U=Ed 与等差等势线疏密。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 svg.style.userSelect='none';svg.style.touchAction='none';
 const POS='#dc2626',NEG='#2563eb',FIELD='#0891b2',FORCE='#ea580c',GREEN='#059669',PURPLE='#7c3aed',GRAY='#64748b',AMBER='#d97706';
 const FIELD_L=105,FIELD_R=575,FIELD_T=58,FIELD_B=318,PLATE_SEP=.10,SC=(FIELD_R-FIELD_L)/PLATE_SEP;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0),txt=xText;
 let dragTarget=null,dragOffset={x:0,y:0};
 const homeA=()=>({x:205,y:205}),homeB=()=>({x:465,y:145});
 let A=homeA(),B=homeB();
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 function sci(v,unit){
  if(!Number.isFinite(v))return'无定义';
  if(v===0)return'0 '+unit;
  const a=Math.abs(v);
  if(a>=.01&&a<10000)return xf(v)+' '+unit;
  const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
  return m.toFixed(2)+'×10'+sup(e)+' '+unit;
 }
 function signed(v,unit){
  if(!Number.isFinite(v))return'无定义';
  const s=sci(Math.abs(v),unit);
  return (v>0?'+':v<0?'−':'')+s;
 }
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='',op=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circle=(x,y,r,fill,tip='',op=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" ${extra.includes('stroke=')?'':'stroke="var(--border-strong)" stroke-width="1.1"'} ${extra}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const rect=(x,y,w,h,fill,tip='',rx=5,op=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const head=(x,y,ang,color,size=7,op=1)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}" opacity="${op}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3.2,lx=10,ly=0,dash=false,op=1){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return circle(x1,y1,3,color,tip,op);
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g opacity="${op}"${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function phiAt(x){return val('fprE')*(FIELD_R-x)/SC}
 function equipotentials(){
  const E=val('fprE'),delta=val('fprDelta'),maxPhi=E*PLATE_SEP,out=[];
  for(let n=0;n*delta<=maxPhi+1e-9;n++){
   const phi=n*delta,x=FIELD_R-phi/E*SC;
   if(x>=FIELD_L-1&&x<=FIELD_R+1)out.push({x,phi,n});
  }
  return out.sort((a,b)=>a.x-b.x);
 }
 function drawPlates(){
  let s='';
  s+=rect(FIELD_L-18,55,18,280,POS,'带正电的左极板。它的内表面与比例尺左端对齐。',5,.9);
  s+=rect(FIELD_R,55,18,280,NEG,'带负电的右极板。它的内表面与比例尺右端、0 V 等势线对齐。',5,.9);
  s+=`<text x="${FIELD_L-9}" y="195" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700" fill="white">+</text>`;
  s+=`<text x="${FIELD_R+9}" y="195" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700" fill="white">−</text>`;
  return s;
 }
 function drawField(){
  let s='';
  const eqs=equipotentials(),sparseLabels=eqs.length<=6,last=eqs[eqs.length-1];
  for(const q of eqs){
   s+=line(q.x,FIELD_T,q.x,FIELD_B,GRAY,.9,true,`等势线 φ=${xf(q.phi)} V。相邻等势线间隔固定。`,.28);
   if(sparseLabels||q.n%4===0||q===last)s+=txt(q.x,47,xf(q.phi)+'V','tiny','middle','这一列等势线的电势读数。');
  }
  for(const y of [82,122,162,202,242,282,318]){
   s+=`<g opacity=".56">${line(FIELD_L+5,y,FIELD_R-5,y,FIELD,2,false,'匀强电场的电场线：平行、等间隔，方向向右。')}${head(FIELD_R-5,y,0,FIELD,6,.56)}</g>`;
  }
  return{s,eqs};
 }
 function drawSpacingMeasure(eqs){
  if(eqs.length<2)return'';
  let idx=0;
  for(let i=0;i<eqs.length-1;i++)if(eqs[i].x<=340&&eqs[i+1].x>340){idx=i;break}
  const a=eqs[idx],b=eqs[idx+1],y=337;
  let s=line(a.x,y,b.x,y,AMBER,2.3,false,'相邻等差等势线的间距。场强越大，这个间距越小。',.95);
  s+=head(a.x,y,Math.PI,AMBER,5,.95)+head(b.x,y,0,AMBER,5,.95);
  s+=txt((a.x+b.x)/2,y-10,'Δx','tm','middle','相邻等差等势线的间距。');
  return s;
 }
 function drawMeasurePanel(E,d,u,l,ratio,spacing){
  let s=rect(22,350,636,68,'var(--surface1)','下方区域把当前读数代入 U=Ed，并显示用两点反求场强的结果。',10,.9);
  const ux=Math.abs(d)>1e-9?u/d:NaN;
  const subst=Number.isFinite(u)?`UAB = E·dAB = ${xf(E)} × (${signed(d,'m')}) = ${signed(u,'V')}`:'UAB 无定义';
  s+=txt(44,376,subst,'tm','start','当前场强、投影距离和电势差的代入式。');
  s+=txt(636,376,'|UAB|/|dAB| = '+(Number.isFinite(ux)?sci(Math.abs(ux),'V/m'):'无定义（dAB=0）'),'tm','end','dAB=0 时不能用这两个点反求场强；这不是说电场本身无定义。');
  s+=txt(44,401,`斜线 lAB = ${sci(l,'m')}；相邻等势线间距 Δx = ${sci(spacing,'m')}`,'ts','start','lAB 是两点直线距离，只有它沿场强方向的投影才能进入 U=Ed。');
  s+=txt(636,401,Number.isFinite(ux)?'核对：反求值等于当前 E':'换一对 x 坐标不同的点即可反求 E','ts','end','匀强电场中，任意取向的两点都应给出同一个场强大小。');
  return s;
 }
 function draw(){
  const E=val('fprE'),delta=val('fprDelta');
  const dxPx=B.x-A.x,dyPx=B.y-A.y;
  const d=dxPx/SC,l=Math.hypot(dxPx,dyPx)/SC,u=E*d,spacing=delta/E;
  const ratio=Math.abs(d)>1e-9?Math.abs(u/d):NaN;
  let s='';
  s+=txt(340,22,'匀强电场：E 向右，电势沿 E 方向降低；拖动 A、B 检验 U=Ed','th','middle','绿色圆环是 A，橙色圆环是 B。紫色箭头表示位移方向，琥珀色箭头表示沿场强方向的投影。');
  s+=drawPlates();
  const field=drawField();s+=field.s;
  s+=drawSpacingMeasure(field.eqs);
  const M={x:B.x,y:A.y};
  if(Math.hypot(dxPx,dyPx)>18){
   s+=arrow(A.x,A.y,B.x,B.y,PURPLE,'','紫色箭头是 A→B 的位移，长度对应 lAB。',3,0,0,true,.95);
   const ml=(Math.hypot(dxPx,dyPx)||1),nx=-dyPx/ml,ny=dxPx/ml,mx=(A.x+B.x)/2,my=(A.y+B.y)/2,off=18;
   const distSeg=(p,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,den=vx*vx+vy*vy,t=den?clampN(((p.x-a.x)*vx+(p.y-a.y)*vy)/den,0,1):0;return Math.hypot(p.x-(a.x+vx*t),p.y-(a.y+vy*t))};
   const c1={x:mx+nx*off,y:my+ny*off},c2={x:mx-nx*off,y:my-ny*off};
   const clearance=p=>Math.min(distSeg(p,A,M),Math.abs(dyPx)>8?distSeg(p,M,B):999);
   const side=clearance(c1)>=clearance(c2)?1:-1;
   s+=txt(clampN(mx+nx*off*side,38,642),clampN(my+ny*off*side,58,334),'lAB','tm','middle','A、B 两点间的直线距离，不是公式中的 d，除非 AB 正好沿场强方向。标签放在斜线远离投影线的一侧。');
  }
  if(Math.abs(dxPx)>8){
   s+=arrow(A.x,A.y,M.x,M.y,AMBER,'','琥珀色箭头是 A→B 位移沿场强方向的有符号投影 dAB。',4,0,0,false,.98);
   s+=txt(clampN((A.x+M.x)/2,38,642),clampN(A.y+(dyPx>=0?-27:27),58,334),'dAB','tm','middle','从 A 到 B 顺场强方向时 dAB 为正，逆场强方向时为负。');
  }
  if(Math.abs(dxPx)>8&&Math.abs(dyPx)>8){
   s+=line(M.x,M.y,B.x,B.y,GRAY,2.3,true,'竖直分量垂直于匀强电场的电场线；在这一分量方向上电势不变。',.92);
   const sxn=dxPx>0?-1:1,syn=dyPx>0?1:-1;
   s+=`<polyline points="${M.x+sxn*11},${M.y} ${M.x+sxn*11},${M.y+syn*11} ${M.x},${M.y+syn*11}" fill="none" stroke="${GRAY}" stroke-width="1.6" opacity=".85" data-tip="直角标记：投影方向与竖直分量垂直。"/>`;
  }else if(Math.abs(dxPx)<=8){
   s+=txt((A.x+B.x)/2+46,(A.y+B.y)/2,'dAB = 0','tm','middle','A、B 的 x 坐标相同，位移没有沿场强方向的分量。');
  }
  const verticalish=Math.abs(dxPx)<30,axl=verticalish?A.x-24:A.x,bxl=verticalish?B.x+24:B.x;
  s+=circle(A.x,A.y,20,'none','绿色圆环 A 是起点，可直接拖动。',1,'stroke="#059669" stroke-width="3"');
  s+=txt(clampN(axl,40,640),A.y-30,'A','th','middle','起点 A。');
  s+=circle(B.x,B.y,20,'none','橙色圆环 B 是终点，可直接拖动。',1,'stroke="#d97706" stroke-width="3"');
  s+=txt(clampN(bxl,40,640),B.y-30,'B','th','middle','终点 B。');
  s+=drawMeasurePanel(E,d,u,l,ratio,spacing);
  scene.innerHTML=s;
  $('fprOE').textContent=fmt(E,'V/m');
  $('fprOD').textContent=xf(delta)+' V';
  readout.innerHTML=metric('φA（相对右板）',sci(phiAt(A.x),'V'))+metric('φB（相对右板）',sci(phiAt(B.x),'V'))+metric('直线距离 lAB',sci(l,'m'))+metric('投影 dAB（有符号）',signed(d,'m'))+metric('UAB = E·dAB',signed(u,'V'))+metric('|UAB| = E|dAB|',sci(Math.abs(u),'V'))+metric('反求 |UAB|/|dAB|',Number.isFinite(ratio)?sci(ratio,'V/m'):'无定义（dAB=0）')+metric('相邻等势线间距 Δx',sci(spacing,'m'))+metric('方向判断',d>0?'A→B 顺场强，电势降低':d<0?'A→B 逆场强，电势升高':'A、B 在同一等势线上');
 }
 function svgPoint(e){
  const r=svg.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*680,y:(e.clientY-r.top)/r.height*430};
 }
 function bounded(p){
  return{x:clampN(p.x,FIELD_L+10,FIELD_R-10),y:clampN(p.y,FIELD_T+8,FIELD_B-8)};
 }
 function moveTo(p){
  const bp=bounded({x:p.x+dragOffset.x,y:p.y+dragOffset.y}),target=dragTarget==='A'?A:B;
  target.x=bp.x;target.y=bp.y;draw();
 }
 function setAB(a,b){A={...a};B={...b};draw()}
 function resetAll(){A=homeA();B=homeB();draw()}
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 $('fprReset').onclick=resetAll;
 $('fprHorizontal').onclick=()=>setAB({x:190,y:205},{x:490,y:205});
 $('fprOblique').onclick=()=>setAB({x:190,y:270},{x:490,y:145});
 $('fprSameEq').onclick=()=>setAB({x:330,y:105},{x:330,y:290});
 svg.addEventListener('pointerdown',e=>{
  e.preventDefault();
  const p=svgPoint(e),dA=Math.hypot(p.x-A.x,p.y-A.y),dB=Math.hypot(p.x-B.x,p.y-B.y);
  if(dA<38&&(dA<=dB||dB>38))dragTarget='A';
  else if(dB<38)dragTarget='B';
  if(dragTarget){
   const target=dragTarget==='A'?A:B;
   dragOffset={x:target.x-p.x,y:target.y-p.y};
   svg.setPointerCapture(e.pointerId);moveTo(p);
  }
 });
 svg.addEventListener('pointermove',e=>{if(dragTarget){e.preventDefault();moveTo(svgPoint(e))}});
 svg.addEventListener('pointerup',()=>{dragTarget=null;dragOffset={x:0,y:0}});
 svg.addEventListener('pointercancel',()=>{dragTarget=null;dragOffset={x:0,y:0}});
 draw();
}

/* 电势差实验台：选 A、B 两点，拖动试探电荷，核对 UAB=q 静电力做功关系。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 const POS='#dc2626',NEG='#2563eb',FIELD='#0891b2',FORCE='#ea580c',GREEN='#059669',PURPLE='#7c3aed',GRAY='#64748b',AMBER='#d97706';
 const K=8.99e9,PLATE_L=80,PLATE_R=600,PLATE_SEP=.10,USC=(PLATE_R-PLATE_L)/PLATE_SEP,PSC=1000;
 const SRC={x:175,y:195};
 let field='uniform',qsign=1,dragTarget=null;
 const homeA=()=>({x:220,y:185}),homeB=()=>({x:480,y:245});
 let A=homeA(),B=homeB(),qpos={...homeA()},trail=[[qpos.x,qpos.y]];
 const val=id=>+($(id)?.value||0),txt=xText;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 function sci(v,unit){
  if(!Number.isFinite(v))return'无定义';
  if(v===0)return'0 '+unit;
  const a=Math.abs(v);
  if(a>=.01&&a<10000)return xf(v)+' '+unit;
  const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
  return m.toFixed(2)+'×10'+sup(e)+' '+unit;
 }
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='',op=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const poly=(pts,color,width=2.2,dash=false,tip='',op=1)=>pts.length>1?`<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`:'';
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
 function qC(){return qsign*val('pdq')*1e-9}
 function infoAt(x,y){
  if(field==='uniform'){
   const E=val('pdE'),phi=E*(PLATE_R-x)/USC+val('pdZero');
   return{phi,ex:E,ey:0,tooClose:false,scale:USC};
  }
  const sign=field==='positive'?1:-1,Q=sign*val('pdQ')*1e-9;
  const dx=(x-SRC.x)/PSC,dy=(y-SRC.y)/PSC,r=Math.hypot(dx,dy);
  if(r<.025)return{phi:NaN,ex:0,ey:0,tooClose:true,scale:PSC};
  const phi=K*Q/r+val('pdZero'),ex=K*Q*dx/(r*r*r),ey=K*Q*dy/(r*r*r);
  return{phi,ex,ey,tooClose:false,scale:PSC};
 }
 function drawUniform(){
  let s='';
  s+=rect(58,55,18,280,POS,'带正电的左极板。匀强电场从电势较高处指向电势较低处。',5,.9);
  s+=rect(604,55,18,280,NEG,'带负电的右极板。向右电势降低。',5,.9);
  s+=txt(67,48,'+','th','middle','正极板。')+txt(613,48,'−','th','middle','负极板。');
  for(const y of [82,132,182,232,282,332]){
   s+=`<g opacity=".56">${line(108,y,572,y,FIELD,2,false,'匀强电场的电场线：平行、等间隔，方向向右。')}${head(572,y,0,FIELD,6,.56)}</g>`;
  }
  for(const x of [140,250,360,470,580]){
   s+=line(x,58,x,338,GRAY,.9,true,'匀强电场中的等势线。同一竖直线上各点电势相同。',.24);
   s+=txt(x,47,'φ='+sci(infoAt(x,100).phi,'V'),'tiny','middle','这一列等势线的电势读数；零点偏移会同时改变这些数值。');
  }
  return s;
 }
 function rayEnd(a){
  const dx=Math.cos(a),dy=Math.sin(a);let t=1000;
  if(dx>0)t=Math.min(t,(646-SRC.x)/dx);else if(dx<0)t=Math.min(t,(34-SRC.x)/dx);
  if(dy>0)t=Math.min(t,(338-SRC.y)/dy);else if(dy<0)t=Math.min(t,(50-SRC.y)/dy);
  return[SRC.x+dx*t,SRC.y+dy*t];
 }
 function drawPointField(){
  let s='';
  const positive=field==='positive',fill=positive?POS:NEG;
  for(let i=0;i<14;i++){
   const a=i*Math.PI*2/14,x1=SRC.x+Math.cos(a)*34,y1=SRC.y+Math.sin(a)*34,[xe,ye]=rayEnd(a);
   if(positive)s+=arrow(x1,y1,xe,ye,FIELD,'','正点电荷的电场线沿半径向外。',1.8,0,0,false,.5);
   else s+=arrow(xe,ye,x1,y1,FIELD,'','负点电荷的电场线沿半径向内。',1.8,0,0,false,.5);
  }
  for(const r of [50,90,135]){
   s+=`<circle cx="${SRC.x}" cy="${SRC.y}" r="${r}" fill="none" stroke="${GRAY}" stroke-width=".9" stroke-dasharray="6 5" opacity=".28" data-tip="点电荷电场中等势面的剖面是同心圆。圆环间距只是层次示意，不表示相邻圆环间电势差相等。"/>`;
  }
  s+=txt(505,345,'等势圆间距仅示意','tiny','middle','点电荷电势随 1/r 变化；这些圆环不表示相等电势差间隔。');
  s+=circle(SRC.x,SRC.y,29,fill,'场源点电荷。',.17);
  s+=circle(SRC.x,SRC.y,20,fill,'场源点电荷。');
  s+=`<text x="${SRC.x}" y="${SRC.y}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="white">${positive?'+':'−'}</text>`;
  s+=txt(SRC.x,SRC.y+42,'场源 Q','tm','middle','场源电荷激发电场；正负由上方选择。');
  return s;
 }
 function vectorArrowAt(x,y,vx,vy,ref,maxLen,color,label,tip,dyOff){
  const mag=Math.hypot(vx,vy);
  if(!Number.isFinite(mag)||mag<=0||!ref)return'';
  const len=Math.min(maxLen,Math.max(7,maxLen*mag/ref));
  const ux=vx/mag,uy=vy/mag,px=-uy*dyOff,py=ux*dyOff;
  return arrow(x+px,y+py,x+px+len*ux,y+py+len*uy,color,label,tip,3.2,8,dyOff<0?-13:14);
 }
 function drawUPanel(uab,w){
  let s=rect(22,354,636,64,'var(--surface1)','下方数轴表示有方向的电势差 UAB。中心为 0，向右为正、向左为负；长度按当前电场类型的一个固定范围缩放。',10,.9);
  const z=340,scale=field==='uniform'?10:250;
  const finite=Number.isFinite(uab),len=finite?Math.min(190,Math.abs(uab)/scale*190):0;
  s+=line(105,386,575,386,GRAY,.8,false,'电势差数轴。',.22);
  s+=line(z,365,z,410,GRAY,1.3,false,'电势差为 0 的位置。');
  s+=txt(z,368,'0','tiny','middle','UAB=0 表示 A、B 电势相同。');
  if(finite&&Math.abs(uab)>1e-12){
   const x2=z+(uab>0?len:-len);
   s+=arrow(z,386,x2,386,uab>0?GREEN:NEG,'','有向电势差 UAB：从 0 向右为正，向左为负。',4,0,0,false,.95);
   s+=txt(Math.min(620,Math.max(55,x2)),374,sci(uab,'V'),'tm','middle','UAB 是代数值，正负与起点、终点顺序有关。');
  }else{
   s+=txt(z,386,finite?'UAB=0':'无定义','tm','middle','A、B 在同一等势面上或数据无定义。');
  }
  s+=txt(92,368,'UAB','ts','end','从 A 到 B 的电势差。');
  s+=txt(555,411,'WAB = qUAB = '+sci(w,'J'),'tm','end','静电力做功由 q 与 UAB 的乘积决定。');
  return s;
 }
 function draw(){
  const q=qC(),ia=infoAt(A.x,A.y),ib=infoAt(B.x,B.y),ic=infoAt(qpos.x,qpos.y);
  const uab=ia.phi-ib.phi,uba=-uab,wab=q*uab,dep=-wab,uac=ia.phi-ic.phi,wpart=q*uac;
  let s='';
  s+=txt(340,23,field==='uniform'?'匀强电场：电场线向右，电势沿电场线降低':field==='positive'?'正点电荷电场：向外电势降低':'负点电荷电场：向外电势升高（代数值增大）','th','middle','拖动 A、B 选两点；拖动紫色 q 模拟移动。');
  s+=field==='uniform'?drawUniform():drawPointField();
  if(trail.length>1)s+=poly(trail,GREEN,2.4,false,'绿色细线记录试探电荷实际走过的路径。静电力做功只由始末位置决定。',.85);
  if(Math.hypot(B.x-A.x,B.y-A.y)>18)s+=arrow(A.x,A.y,B.x,B.y,PURPLE,'','紫色虚线箭头始终从 A 指向 B，表示电势差 UAB 的顺序。',2.5,0,0,true,.9);
  s+=circle(A.x,A.y,20,'none','绿色圆环 A 是起点，可直接拖动。',1,'stroke="#059669" stroke-width="3"');
  s+=txt(A.x,A.y-31,'A','th','middle','起点 A。');
  s+=circle(B.x,B.y,20,'none','橙色圆环 B 是终点，可直接拖动。',1,'stroke="#d97706" stroke-width="3"');
  s+=txt(B.x,B.y-31,'B','th','middle','终点 B。');
  const halo=qsign>0?POS:NEG;
  s+=circle(qpos.x,qpos.y,25,halo,'',.13);
  s+=circle(qpos.x,qpos.y,15,PURPLE,'可拖动的试探电荷。按住它移动；正负号表示电荷符号。');
  s+=`<text x="${qpos.x}" y="${qpos.y}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="white">${qsign>0?'+':'−'}</text>`;
  s+=txt(qpos.x,qpos.y+39,'q','tm','middle','试探电荷。');
  if(!ic.tooClose){
   const refE=field==='uniform'?Math.max(1,val('pdE')):K*val('pdQ')*1e-9/(.08*.08);
   s+=vectorArrowAt(qpos.x,qpos.y,ic.ex,ic.ey,refE,58,FIELD,'E','电场强度。方向由场源决定，不随试探电荷正负改变。',-7);
   s+=vectorArrowAt(qpos.x,qpos.y,q*ic.ex,q*ic.ey,8e-9*refE,52,FORCE,'F','静电力 F=qE。负电荷受力方向与 E 相反。',7);
  }else s+=txt(340,336,'太靠近场源电荷：点电荷模型在 r=0 处无定义','th','middle','请把试探电荷拖远一点。');
  s+=drawUPanel(uab,wab);
  scene.innerHTML=s;
  $('pdOE').textContent=fmt(val('pdE'),'N/C');
  $('pdOQ').textContent=xf(val('pdQ'))+' nC';
  $('pdOq').textContent=xf(val('pdq'))+' nC';
  $('pdOZ').textContent=fmt(val('pdZero'),'V');
  $('pdCtlE').hidden=field!=='uniform';
  $('pdCtlQ').hidden=field==='uniform';
  const signWord=!Number.isFinite(wab)?'无定义':wab>0?'静电力做正功':wab<0?'静电力做负功':'静电力不做功';
  readout.innerHTML=metric('φA',sci(ia.phi,'V'))+metric('φB',sci(ib.phi,'V'))+metric('UAB = φA−φB',sci(uab,'V'))+metric('UBA',sci(uba,'V'))+metric('电压 |UAB|',sci(Math.abs(uab),'V'))+metric('WAB = qUAB',sci(wab,'J'))+metric('ΔEp = −WAB',sci(dep,'J'))+metric('W(A→当前)',sci(wpart,'J'))+metric('符号判断',signWord);
 }
 function svgPoint(e){
  const r=svg.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*680,y:(e.clientY-r.top)/r.height*430};
 }
 function bounded(p){
  return{x:clamp((p.x-105)/(575-105))*470+105,y:clamp((p.y-55)/(270-55))*215+55};
 }
 function moveTo(p){
  const bp=bounded(p),target=dragTarget==='A'?A:dragTarget==='B'?B:qpos;
  target.x=bp.x;target.y=bp.y;
  if(dragTarget==='q'){
   const last=trail[trail.length-1];
   if(!last||Math.hypot(qpos.x-last[0],qpos.y-last[1])>2.5)trail.push([qpos.x,qpos.y]);
  }
  draw();
 }
 function resetAll(){
  A=homeA();B=homeB();qpos={...A};trail=[[qpos.x,qpos.y]];draw();
 }
 document.querySelectorAll('[data-pdfield]').forEach(b=>b.onclick=()=>{field=b.dataset.pdfield;document.querySelectorAll('[data-pdfield]').forEach(x=>x.classList.toggle('on',x===b));resetAll()});
 document.querySelectorAll('[data-pdsign]').forEach(b=>b.onclick=()=>{qsign=+b.dataset.pdsign;document.querySelectorAll('[data-pdsign]').forEach(x=>x.classList.toggle('on',x===b));draw()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 $('pdToA').onclick=()=>{qpos={...A};trail=[[qpos.x,qpos.y]];draw()};
 $('pdToB').onclick=()=>{qpos={...B};trail=[[qpos.x,qpos.y]];draw()};
 $('pdReset').onclick=resetAll;
 svg.addEventListener('pointerdown',e=>{
  const p=svgPoint(e),dA=Math.hypot(p.x-A.x,p.y-A.y),dB=Math.hypot(p.x-B.x,p.y-B.y),dQ=Math.hypot(p.x-qpos.x,p.y-qpos.y);
  if(dA>15&&dA<31)dragTarget='A';
  else if(dB>15&&dB<31)dragTarget='B';
  else if(dQ<38)dragTarget='q';
  else if(dA<42&&dA<=dB)dragTarget='A';
  else if(dB<42)dragTarget='B';
  if(dragTarget){svg.setPointerCapture(e.pointerId);moveTo(p)}
 });
 svg.addEventListener('pointermove',e=>{if(dragTarget)moveTo(svgPoint(e))});
 svg.addEventListener('pointerup',()=>dragTarget=null);
 svg.addEventListener('pointercancel',()=>dragTarget=null);
 draw();
}

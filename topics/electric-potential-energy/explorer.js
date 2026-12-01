/* 电势能和电势实验台：拖动试探电荷，比较电势、电势能和静电力做功。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 const POS='#dc2626',NEG='#2563eb',FIELD='#0891b2',FORCE='#ea580c',ENERGY='#059669',PURPLE='#7c3aed',GRAY='#64748b',AMBER='#d97706';
 const K=8.99e9,PLATE_L=80,PLATE_R=600,PLATE_SEP=.10,USC=(PLATE_R-PLATE_L)/PLATE_SEP,PSC=1000;
 const SRC={x:175,y:195};
 let field='uniform',qsign=1,dragging=false;
 const home=()=>({x:340,y:190});
 let pos=home(),startA=home(),trail=[[pos.x,pos.y]];
 const val=id=>+($(id)?.value||0);
 const txt=xText;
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
 function qC(){return qsign*val('epeq')*1e-9}
 function infoAt(x,y){
  if(field==='uniform'){
   const E=val('epeE'),phi=E*(PLATE_R-x)/USC;
   return{phi,ex:E,ey:0,mag:E,tooClose:false,r:NaN,scale:USC};
  }
  const sign=field==='positive'?1:-1,Q=sign*val('epeQ')*1e-9;
  const dx=(x-SRC.x)/PSC,dy=(y-SRC.y)/PSC,r=Math.hypot(dx,dy);
  if(r<.025)return{phi:NaN,ex:0,ey:0,mag:NaN,tooClose:true,r,scale:PSC};
  const phi=K*Q/r,ex=K*Q*dx/(r*r*r),ey=K*Q*dy/(r*r*r);
  return{phi,ex,ey,mag:Math.hypot(ex,ey),tooClose:false,r,scale:PSC};
 }
 function pathLengthM(){
  let total=0;
  for(let i=0;i<trail.length-1;i++)total+=Math.hypot(trail[i+1][0]-trail[i][0],trail[i+1][1]-trail[i][1]);
  return total/infoAt(pos.x,pos.y).scale;
 }
 function drawUniform(){
  let s='';
  s+=rect(58,55,18,280,POS,'带正电的左极板。匀强电场从正极板指向负极板。',5,.9);
  s+=rect(604,55,18,280,NEG,'带负电的右极板。实验台取右极板电势为 0。',5,.9);
  s+=txt(67,48,'+','th','middle','正极板。')+txt(613,48,'−','th','middle','负极板。');
  for(const y of [82,132,182,232,282,332]){
   s+=`<g opacity=".58">${line(108,y,572,y,FIELD,2,false,'匀强电场的电场线：平行、等间隔，方向向右。')}${head(572,y,0,FIELD,6,.58)}</g>`;
  }
  for(const x of [150,340,530]){
   const phi=infoAt(x,100).phi;
   s+=txt(x,47,'φ='+sci(phi,'V'),'ts','middle','这一列位置的电势读数；匀强电场中沿电场方向电势线性降低。');
   s+=line(x,58,x,338,GRAY,.8,true,'同一竖直位置电势相同的参考线。',.2);
  }
  s+=txt(613,350,'φ=0','ts','middle','右极板取为零电势。');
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
   if(positive)s+=arrow(x1,y1,xe,ye,FIELD,'','正点电荷的电场线沿半径向外。',1.8,0,0,false,.55);
   else s+=arrow(xe,ye,x1,y1,FIELD,'','负点电荷的电场线沿半径向内。',1.8,0,0,false,.55);
  }
  s+=circle(SRC.x,SRC.y,29,fill,'场源点电荷。取无限远处电势为 0。',.17);
  s+=circle(SRC.x,SRC.y,20,fill,'场源点电荷。',1);
  s+=`<text x="${SRC.x}" y="${SRC.y}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="white">${positive?'+':'−'}</text>`;
  s+=txt(SRC.x,SRC.y+42,'场源 Q','tm','middle','场源电荷激发电场；正负由上方选择。');
  s+=txt(565,52,'规定无限远处 φ=0（在画面之外）','ts','middle','点电荷电场理论上取无限远处电势为零；无限远不在画面内，画面边缘不是零电势位置。');
  return s;
 }
 function vectorArrowAt(x,y,vx,vy,ref,maxLen,color,label,tip,dyOff){
  const mag=Math.hypot(vx,vy);
  if(!Number.isFinite(mag)||mag<=0||!ref)return'';
  const len=Math.min(maxLen,Math.max(7,maxLen*mag/ref));
  const ux=vx/mag,uy=vy/mag,px=-uy*dyOff,py=ux*dyOff;
  return arrow(x+px,y+py,x+px+len*ux,y+py+len*uy,color,label,tip,3.2,8,dyOff<0?-13:14);
 }
 function drawEnergyPanel(epa,epb){
  let s=rect(22,356,636,62,'var(--surface1)','下方数轴比较起点和当前位置的电势能。右为正、左为负；长度按当前两个值中的较大绝对值缩放。',10,.9);
  const z=340;
  if(!Number.isFinite(epa)||!Number.isFinite(epb)){
   s+=line(z,363,z,412,GRAY,1.3,false,'电势能为 0 的位置。');
   const aOnly=!Number.isFinite(epa)&&Number.isFinite(epb);
   s+=txt(z,387,aOnly?'起点 A 离场源太近：EpA 无定义':'过近时电势能与电势无定义','th','middle',aOnly?'起点设在了点电荷模型的发散区。请把试探电荷拖远一点，再点“以当前位置为起点 A”。':'点电荷模型在 r=0 处无定义，请把试探电荷拖远一点。');
   return s;
  }
  const maxv=Math.max(Math.abs(epa),Math.abs(epb),1e-12);
  const len=v=>Math.abs(v)/maxv*215;
  const bar=(v,y,color,name)=>{
   const w=len(v),x1=v>=0?z:z-w,x2=v>=0?z+w:z,valueLabel=sci(v,'J');
   let out=line(105,y+8,585,y+8,GRAY,.7,false,'电势能数轴。',.18);
   out+=rect(x1,y,w,13,v>=0?ENERGY:NEG,`${name}=${valueLabel}。负值向左、正值向右。`,4,.9);
   out+=txt(92,y+7,name,'ts','end','电势能读数。');
   if(w>106)out+=`<text x="${(x1+x2)/2}" y="${y+7}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="white">${esc(valueLabel)}</text>`;
   else out+=txt(v>=0?z+8:z-8,y+7,valueLabel,'tiny',v>=0?'start':'end','电势能正负是相对零点的代数值。');
   return out;
  };
  s+=line(z,363,z,412,GRAY,1.3,false,'电势能为 0 的位置。');
  s+=txt(z,352,'Ep 数轴（0 在中点）','ts','middle','电势能是标量，正负不表示方向。');
  s+=bar(epa,371,GRAY,'EpA');
  s+=bar(epb,397,FORCE,'EpB');
  return s;
 }
 function draw(){
  const q=qC(),ia=infoAt(startA.x,startA.y),ib=infoAt(pos.x,pos.y);
  const epa=q*ia.phi,epb=q*ib.phi,w=epa-epb,dep=epb-epa;
  let s='';
  s+=txt(340,23,field==='uniform'?'匀强电场：向右电势降低':field==='positive'?'正点电荷电场：向外电势降低':'负点电荷电场：向外电势升高（代数值增大）','th','middle','拖动紫色试探电荷，圆环 A 是测量起点。');
  s+=field==='uniform'?drawUniform():drawPointField();
  if(trail.length>1)s+=poly(trail,ENERGY,2.6,false,'绿色细线记录实际走过的路径。路径长短不直接决定静电力总功。',.9);
  if(Math.hypot(pos.x-startA.x,pos.y-startA.y)>18)s+=arrow(startA.x,startA.y,pos.x,pos.y,PURPLE,'','紫色虚线表示从 A 到当前位置的位移。静电力做功只由始末位置决定。',2.5,0,0,true,.85);
  s+=circle(startA.x,startA.y,19,'none','圆环 A 是测量起点。点击“以当前位置为起点 A”可重新设置。',1,'stroke="#059669" stroke-width="3"');
  s+=txt(startA.x,startA.y-31,'A','th','middle','测量起点。');
  const halo=qsign>0?POS:NEG;
  s+=circle(pos.x,pos.y,25,halo,'',.13);
  s+=circle(pos.x,pos.y,15,PURPLE,'可拖动的试探电荷。按住它移动；正负号表示电荷符号。');
  s+=`<text x="${pos.x}" y="${pos.y}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="white">${qsign>0?'+':'−'}</text>`;
  s+=txt(pos.x,pos.y+39,'q','tm','middle','试探电荷。');
  if(!ib.tooClose){
   const refE=field==='uniform'?Math.max(1,val('epeE')):K*val('epeQ')*1e-9/(.08*.08);
   s+=vectorArrowAt(pos.x,pos.y,ib.ex,ib.ey,refE,64,FIELD,'E','电场强度。方向由场源决定，不随试探电荷正负改变。',-7);
   s+=vectorArrowAt(pos.x,pos.y,q*ib.ex,q*ib.ey,4e-9*refE,58,FORCE,'F','静电力 F=qE。负电荷受力方向与 E 相反。',7);
   s+=txt(Math.min(620,pos.x+48),Math.max(60,pos.y-35),'φ='+sci(ib.phi,'V'),'tm','start','当前位置的电势。电势由电场决定，与试探电荷无关。');
  }else{
   s+=txt(340,336,'太靠近场源电荷：点电荷模型在 r=0 处无定义','th','middle','请把试探电荷拖远一点。');
  }
  s+=drawEnergyPanel(epa,epb);
  scene.innerHTML=s;
  $('epeOE').textContent=fmt(val('epeE'),'N/C');
  $('epeOQ').textContent=xf(val('epeQ'))+' nC';
  $('epeOq').textContent=xf(val('epeq'))+' nC';
  $('epeCtlE').hidden=field!=='uniform';
  $('epeCtlQ').hidden=field==='uniform';
  const aBad=!Number.isFinite(ia.phi),bBad=!Number.isFinite(ib.phi);
  const relation=(aBad||bBad)?'无定义':dep<0?'电势能减少':dep>0?'电势能增加':'电势能未变';
  const scale=infoAt(pos.x,pos.y).scale;
  const posText='x '+((pos.x-105)/scale*100).toFixed(1)+' cm · y '+((pos.y-55)/scale*100).toFixed(1)+' cm';
  readout.innerHTML=metric('起点电势 φA',sci(ia.phi,'V'))+metric('当前电势 φB',sci(ib.phi,'V'))+metric('当前电势能 EpB',sci(epb,'J'))+metric('静电力做功 W',sci(w,'J'))+metric('电势能变化 ΔEp',sci(dep,'J'))+metric('路径长度',fmt(pathLengthM(),'m'))+metric('当前位置',posText)+metric('关系核对',(aBad||bBad)?'无定义':'W = −ΔEp')+metric('能量判断',relation);
 }
 function svgPoint(e){
  const r=svg.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*680,y:(e.clientY-r.top)/r.height*430};
 }
 function moveTo(p){
  pos.x=clamp((p.x-105)/(575-105))*470+105;
  pos.y=clamp((p.y-55)/(335-55))*280+55;
  const last=trail[trail.length-1];
  if(!last||Math.hypot(pos.x-last[0],pos.y-last[1])>2.5)trail.push([pos.x,pos.y]);
  draw();
 }
 function resetAll(){
  pos=home();startA=home();trail=[[pos.x,pos.y]];draw();
 }
 document.querySelectorAll('[data-epefield]').forEach(b=>b.onclick=()=>{field=b.dataset.epefield;document.querySelectorAll('[data-epefield]').forEach(x=>x.classList.toggle('on',x===b));resetAll()});
 document.querySelectorAll('[data-epesign]').forEach(b=>b.onclick=()=>{qsign=+b.dataset.epesign;document.querySelectorAll('[data-epesign]').forEach(x=>x.classList.toggle('on',x===b));draw()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 $('epeMarkA').onclick=()=>{startA={...pos};trail=[[pos.x,pos.y]];draw()};
 $('epeReset').onclick=resetAll;
 svg.addEventListener('pointerdown',e=>{
  const p=svgPoint(e);
  if(Math.hypot(p.x-pos.x,p.y-pos.y)<52){dragging=true;svg.setPointerCapture(e.pointerId);moveTo(p)}
 });
 svg.addEventListener('pointermove',e=>{if(dragging)moveTo(svgPoint(e))});
 svg.addEventListener('pointerup',()=>dragging=false);
 svg.addEventListener('pointercancel',()=>dragging=false);
 draw();
}

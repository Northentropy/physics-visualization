/* 能源与可持续发展实验台：热平衡方向性 + 机械能耗散。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 const HOT='#ea580c',COLD='#2563eb',ENV='#64748b',USE='#059669',ELEC='#7c3aed',LIGHT='#eab308',GRAY='#94a3b8',MECH='#0891b2';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0),txt=xText;
 let mode='heat';
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const rect=(x,y,w,h,fill,tip='',rx=6,op=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const circle=(x,y,r,fill,tip='',op=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1"${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='',op=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const head=(x,y,ang,color,size=7,op=1)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}" opacity="${op}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3.2,lx=8,ly=-12,dash=false,op=1){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return circle(x1,y1,3,color,tip,op);
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g opacity="${op}"${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function tank(x,y,w,h,temp,tmin,tmax,color,label,sub){
  const f=clampN((temp-tmin)/(tmax-tmin),0,1),fh=(h-8)*f;
  let s=rect(x,y,w,h,'var(--surface1)','温度水箱式图形：颜色高度只表示温度高低，不表示能量总量。',10,.92);
  if(fh>1)s+=`<rect x="${x+4}" y="${y+h-4-fh}" width="${w-8}" height="${fh}" rx="7" fill="${color}" opacity=".82"/>`;
  s+=txt(x+w/2,y+h/2,label,'th','middle','物体名称。');
  s+=txt(x+w/2,y+h+19,sub,'ts','middle','当前温度。');
  return s;
 }
 function stack(x,y,w,h,parts,tip){
  let xx=x,s=rect(x,y,w,h,'var(--surface1)',tip,8,.9);
  const total=parts.reduce((a,p)=>a+p[0],0)||1;
  for(const p of parts){
   const ww=w*p[0]/total;
   if(ww>.1)s+=`<rect x="${xx}" y="${y}" width="${ww}" height="${h}" fill="${p[1]}" opacity=".88"/>`;
   if(ww>72)s+=txt(xx+ww/2,y+h/2,p[2],'ts','middle',tip);
   xx+=ww;
  }
  return s;
 }
 function outputs(hot,cold,ratio,k,m,v0,mu){
  $('esOTh').textContent=xf(hot)+' ℃';
  $('esOTc').textContent=xf(cold)+' ℃';
  $('esORatio').textContent=ratio.toFixed(1);
  $('esOK').textContent=k.toFixed(2).replace(/\.?0+$/,'')+'×';
  $('esOM').textContent=m.toFixed(1)+' kg';
  $('esOV').textContent=v0.toFixed(1)+' m/s';
  $('esOMu').textContent=mu.toFixed(2);
  $('esOTime').textContent=Math.round(val('esTime'))+'%';
  document.querySelectorAll('.es-heat').forEach(e=>e.hidden=mode!=='heat');
  document.querySelectorAll('.es-mech').forEach(e=>e.hidden=mode!=='mech');
 }
 function drawHeat(){
  const th0=val('esTh'),tc0=Math.min(val('esTc'),th0-5),ratio=val('esRatio'),k=val('esK'),p=val('esTime')/100;
  const teq=(th0+ratio*tc0)/(1+ratio);
  const tau=p/(1.08-p);
  const decay=Math.exp(-5.2*k*tau);
  const th=teq+(th0-teq)*decay,tc=teq+(tc0-teq)*decay;
  const dT=Math.max(0,th-tc),qfrac=1-decay;
  const quality=clampN(dT/(th0-tc0),0,1);
  const ch=1,cc=ratio,qLost=ch*(th0-th),qGain=cc*(tc-tc0),qDiff=qLost-qGain;
  let s=txt(340,23,'热平衡：热量自发从高温物体传向低温环境','th','middle','集中温度模型，演示方向性。');
  s+=tank(92,72,138,132,th,0,100,HOT,'热物体',th.toFixed(1)+' ℃');
  s+=tank(450,72,138,132,tc,0,100,COLD,'冷环境',tc.toFixed(1)+' ℃');
  if(dT>.08){
   const aw=3+11*clampN(dT/(th0-tc0),0,1);
   s+=arrow(236,135,446,135,HOT,'热量 Q','热量自发从高温热物体传向低温冷环境；接近平衡时箭头变细，最后消失。',aw,-22,-14);
  }else{
   s+=txt(340,133,'温度相同：无净传热','th','middle','不是热量反向，而是没有温度差来维持单向净传热。');
  }
  s+=txt(340,182,'绝不会自发反向：低温到高温','ts','middle','若要让热量反向输送，必须由外界做功。');
  const x0=105,x1=585,y0=247,y1=356;
  s+=rect(x0,y0,x1-x0,y1-y0,'var(--surface1)','温度随时间变化曲线。横轴是模拟进程，纵轴是温度。',9,.75);
  s+=line(x0+15,y1-15,x1-12,y1-15,GRAY,1.1,false,'时间轴。',.55)+line(x0+15,y1-15,x0+15,y0+12,GRAY,1.1,false,'温度轴。',.55);
  const Tmin=Math.min(tc0,teq)-3,Tmax=Math.max(th0,teq)+3;
  const tx=f=>x0+15+(x1-x0-31)*f,ty=T=>y1-15-(T-Tmin)/(Tmax-Tmin)*(y1-y0-31);
  let ph='',pc='';
  for(let i=0;i<=40;i++){
   const f=i/40*p,ft=f/(1.08-f),de=Math.exp(-5.2*k*ft),hh=teq+(th0-teq)*de,cc=teq+(tc0-teq)*de;
   ph+=(i?'L':'M')+tx(f).toFixed(1)+' '+ty(hh).toFixed(1)+' ';
   pc+=(i?'L':'M')+tx(f).toFixed(1)+' '+ty(cc).toFixed(1)+' ';
  }
  if(p>.01){
   s+=`<path d="${ph}" fill="none" stroke="${HOT}" stroke-width="3" data-tip="热物体温度下降。"/><path d="${pc}" fill="none" stroke="${COLD}" stroke-width="3" data-tip="冷环境温度升高。"/>`;
   s+=circle(tx(p),ty(th),5,HOT,'当前热物体温度。')+circle(tx(p),ty(tc),5,COLD,'当前冷环境温度。');
  }
  s+=txt(x0+42,y0+20,'温度','tiny','middle','纵轴为温度。')+txt(x1-42,y1-4,'时间进程','tiny','middle','滑块从左到右推进过程。');
  s+=txt(142,386,'能量总量：守恒','tm','middle','内能只在两部分之间重新分配。');
  s+=stack(220,370,350,22,[[1,USE,'总账不变']], '能量总量不变；这里一根整条表示守恒账。');
  s+=txt(142,414,'品质指示','tm','middle','用温差大小做“便于利用”趋势指示。');
  s+=stack(220,398,350,22,[[quality,USE,'便于利用'],[1-quality,ENV,'耗散难利用']], '品质指示条：温差越小，越难利用这份内能做功；它不是严格的可用能计算。');
  scene.innerHTML=s;
  const qdiffText=(Math.abs(qDiff)<.005?0:qDiff).toFixed(2)+' kJ';
  readout.innerHTML=metric('热物体温度',th.toFixed(1)+' ℃')+metric('冷环境温度',tc.toFixed(1)+' ℃')+metric('平衡温度',teq.toFixed(1)+' ℃')+metric('瞬时温差',dT.toFixed(1)+' ℃')+metric('热物体内能减少',qLost.toFixed(2)+' kJ')+metric('冷环境内能增加',qGain.toFixed(2)+' kJ')+metric('收支差值',qdiffText)+metric('已转移比例','约 '+Math.round(qfrac*100)+'%')+metric('热量方向',dT>.08?'高温 → 低温':'无净传热')+metric('品质变化','便于利用部分降低');
 }
 function drawMech(){
  const m=val('esM'),v0=val('esV'),mu=val('esMu'),p=val('esTime')/100,g=9.8,a=mu*g,tstop=v0/a,dstop=v0*v0/(2*a);
  const t=tstop*p,v=Math.max(0,v0-a*t),x=Math.min(dstop,v0*t-.5*a*t*t);
  const kin=.5*m*v*v,kin0=.5*m*v0*v0,heat=kin0-kin,f=kin0?kin/kin0:0;
  const sx=90+clampN(x/Math.max(.001,dstop),0,1)*460;
  let s=txt(340,23,'机械能耗散：滑块克服摩擦，动能转化为内能','th','middle','质点模型，忽略空气阻力。');
  s+=line(78,210,612,210,ENV,5,false,'水平粗糙地面。');
  for(let x0=94;x0<600;x0+=28)s+=line(x0,210,x0-12,224,GRAY,1.2,false,'粗糙地面的纹理。',.45);
  s+=rect(sx-34,162,68,48,MECH,'滑块。把它看成质点。',7,.95);
  s+=txt(sx,186,m.toFixed(1)+' kg','tm','middle','滑块质量。');
  if(v>.01){
   s+=arrow(sx+42,174,sx+42+38+55*(v/v0),174,USE,'v','速度方向向右；长度按当前速度与初速度的比例绘制。',3.5,4,-14);
   s+=arrow(sx-42,194,sx-42-46,194,HOT,'f','滑动摩擦力方向与相对运动方向相反，因此向左。',3.5,30,-14);
  }else{
   s+=txt(sx+82,184,'已停下','th','middle','速度为零，机械能已全部转化。');
  }
  for(let i=0;i<Math.round(10*(1-f));i++){
   const xx=sx-28+(i%5)*14,yy=226+Math.floor(i/5)*16;
   s+=circle(xx,yy,3.2,HOT,'小红点表示滑块和地面增加的内能；只是分布示意。',.75);
  }
  s+=txt(104,267,'能量分配','tm','middle','动能和内能条宽度按能量比例绘制。');
  s+=stack(172,250,420,26,[[kin,MECH,'剩余动能'],[heat,HOT,'已转化内能']], '动能 + 已转化内能 = 初始动能。总量没有减少。');
  s+=txt(107,310,'品质指示','tm','middle','机械能比分散内能更便于利用。');
  s+=stack(172,293,420,26,[[f,USE,'便于利用'],[1-f,ENV,'耗散难利用']], '品质指示条：机械能占比越高，越便于利用；摩擦耗散后品质降低。');
  const effx=170+420*clampN(x/Math.max(1,dstop),0,1);
  s+=txt(104,354,'位置进程','tm','middle','以本参数下停止位置为满格。');
  s+=line(172,344,592,344,GRAY,7,false,'滑块可滑行距离的示意条。',.24);
  s+=circle(effx,344,8,MECH,'当前位置。',.95);
  s+=txt(340,390,'能量没有消失：机械能越少，环境内能越多','th','middle','“品质降低”不能写成“能量减少”。');
  s+=txt(340,414,'这些内能不会自发重新聚集成滑块的动能','ts','middle','机械能耗散为内能的过程具有方向性。');
  scene.innerHTML=s;
  readout.innerHTML=metric('时间',t.toFixed(2)+' s')+metric('速度',v.toFixed(2)+' m/s')+metric('位移',x.toFixed(2)+' m')+metric('剩余动能',kin.toFixed(1)+' J')+metric('转化内能',heat.toFixed(1)+' J')+metric('两者之和',(kin+heat).toFixed(1)+' J')+metric('停止时间',tstop.toFixed(2)+' s')+metric('能量结论','总量守恒，品质降低');
 }
 function draw(){
  outputs(val('esTh'),val('esTc'),val('esRatio'),val('esK'),val('esM'),val('esV'),val('esMu'));
  if(mode==='heat')drawHeat();else drawMech();
 }
 document.querySelectorAll('[data-esmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.esmode;document.querySelectorAll('[data-esmode]').forEach(x=>x.classList.toggle('on',x===b));draw()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 $('esReset').onclick=()=>{
  $('esTh').value=90;$('esTc').value=20;$('esRatio').value=1;$('esK').value=1;$('esM').value=2;$('esV').value=8;$('esMu').value=.3;$('esTime').value=0;draw();
 };
 draw();
}

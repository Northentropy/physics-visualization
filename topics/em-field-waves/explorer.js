/* 电磁场与电磁波实验台：变化层次链条 + E/B/v 三维方向。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 const RED='#dc2626',BLUE='#2563eb',GREEN='#059669',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',CYAN='#0891b2';
 const st={mode:'chain',source:'periodic',time:0,rate:1,pos:.25,phase:0,playing:true,last:null};
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`;
 const metric=(k,v,tip='')=>`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,tip='',dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-Math.min(11,len*.45)*ux,by=y2-Math.min(11,len*.45)*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,7.5)}</g>`;
 }
 function line(x1,y1,x2,y2,color,width=2,tip='',dash=false,op=1){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function stopXFor(activeCount){return activeCount===0?210:306}
 function logic(){
  if(st.source==='steady')return{producesE:false,firstField:'不产生新电场',firstChanging:false,continues:false,formsWave:false,stopAt:'源头',summary:'磁场存在但恒定：没有“变化”，不产生新的电场'};
  if(st.source==='linear')return{producesE:true,firstField:'恒定电场 E',firstChanging:false,continues:false,formsWave:false,stopAt:'第一层电场',summary:'均匀变化的磁场产生恒定电场；恒定电场不再激发磁场'};
  return{producesE:true,firstField:'周期性变化的电场 E',firstChanging:true,continues:true,formsWave:true,stopAt:'不停止',summary:'周期性变化的场可持续交替激发，由近及远形成电磁波'};
 }
 function sourceGraph(){
  const x0=35,x1=164,y0=108,h=54,mid=y0-h/2;
  let s=`<rect x="24" y="42" width="156" height="100" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(102,60,'源磁场 B(t)','tm','middle','只画时间变化方式，不画空间分布。');
  s+=line(x0,mid,x1,mid,GRAY,1.2)+line(x0,y0,x0,y0-h,GRAY,1.2)+txt(x1+4,mid,'t','tiny','start')+txt(x0-5,y0-h+2,'B','tiny','end');
  let pts=[];
  for(let i=0;i<=70;i++){
   const f=i/70,x=x0+(x1-x0)*f;let y=mid;
   if(st.source==='linear')y=y0-8-f*(h-16);
   if(st.source==='periodic')y=mid-(h*.34)*Math.sin(2*Math.PI*(f*1.4*st.rate-st.time));
   pts.push([x,y]);
  }
  s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>`;
  const label=st.source==='steady'?'不随时间变化':st.source==='linear'?'均匀变化（变化率恒定）':'周期性变化';
  s+=txt(102,132,label,'tiny','middle','均匀变化指时间变化率恒定，不是空间均匀。');
  return s;
 }
 function chainNode(x,y,label,color,active,sub){
  const op=active?1:.25,r=active?31:27;
  let s=`<circle cx="${x}" cy="${y}" r="${r+8}" fill="${color}" opacity="${active?.16:.04}"/><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="${color}" stroke-width="${active?3:1.8}" opacity="${op}"/>`;
  s+=txt(x,y-4,label,active?'th':'tm','middle',sub)+txt(x,y+17,sub,'tiny','middle',sub);
  return s;
 }
 function drawChain(){
  const c=logic(),y=252,xs=[250,360,470,580],labels=['E₁','B₁','E₂','B₂'],colors=[RED,BLUE,RED,BLUE];
  const activeCount=c.formsWave?4:c.producesE?1:0;
  let s=txt(340,22,'互激发链条：先分清“场存在”与“场在变化”','th','middle','链条左右排列只表示由近及远的因果与传播次序。');
  s+=sourceGraph();
  s+=txt(102,174,'源：磁场','tm','middle','这里以磁场作为源场；电场作为源场时规律对称。');
  for(let i=0;i<4;i++){
   const active=i<activeCount;
   if(i===0)s+=arrow(176,y-10,xs[i]-39,y-10,active?PUR:GRAY,3,'第一层：变化的磁场产生电场。');
   else s+=arrow(xs[i-1]+39,y,xs[i]-39,y,active?PUR:GRAY,3,active?'上一层仍在变化，才继续激发下一层。':'链条在这里停止。');
   const sub=i===0?(c.formsWave?'仍在变化':c.producesE?'恒定':'不产生'):active?'仍在变化':'未激发';
   s+=chainNode(xs[i],y,labels[i],colors[i],active,sub);
  }
  const stopx=stopXFor(activeCount);
  if(!c.formsWave){
   s+=`<circle cx="${stopx}" cy="${y-54}" r="15" fill="var(--surface)" stroke="${RED}" stroke-width="2.4"/>`+line(stopx-8,y-62,stopx+8,y-46,RED,2.4,'停止标记。')+line(stopx+8,y-62,stopx-8,y-46,RED,2.4,'停止标记。');
   s+=txt(stopx,y-84,'链条停下','tm','middle',c.summary);
  }else{
   const ph=st.time%1;
   for(let k=0;k<3;k++){
    const f=(ph+k/3)%1,x=205+f*410,op=Math.sin(Math.PI*f);
    s+=`<circle cx="${x}" cy="${y-69}" r="10" fill="${CYAN}" opacity="${(.12+.5*op).toFixed(2)}" data-tip="${esc('移动亮点表示由近及远的传播次序，不是粒子轨迹。')}"/>`;
   }
   s+=arrow(220,y+64,575,y+64,GREEN,3.4,'由近及远传播。')+txt(398,y+86,'近处先变化，远处后变化','tm','middle','链条示意传播次序，不计算真实波速。');
  }
  s+=`<rect x="205" y="330" width="430" height="72" rx="12" fill="var(--surface)" stroke="${c.formsWave?GREEN:RED}" stroke-width="1.8"/>`;
  s+=txt(420,350,c.formsWave?'周期性变化：交替激发可以持续':'当前不能形成持续电磁波','th','middle',c.summary);
  s+=txt(420,376,c.summary,'tm','middle',c.summary);
  scene.innerHTML=s;
  readout.innerHTML=metric('源场变化',st.source==='steady'?'恒定磁场':st.source==='linear'?'均匀变化的磁场':'周期性变化的磁场')+metric('第一层结果',c.firstField,'变化的磁场产生电场；恒定磁场不产生新的电场。')+metric('第一层是否仍变化',c.firstChanging?'是':'否')+metric('能否继续激发',c.continues?'能':'不能')+metric('链条停在哪里',c.stopAt)+metric('能否形成电磁波',c.formsWave?'能':'不能')+metric('相位 t/T',st.time.toFixed(2))+metric('快慢（教学动画）',st.rate.toFixed(2)+'×');
 }
 function waveValue(){return Math.sin(2*Math.PI*(st.pos-st.phase))}
 function drawWave(){
  const pos=st.pos,time=st.phase,x0=96,x1=584,w=x1-x0,cy=205,amp=54;
  const phase=x=>2*Math.PI*(x-time),ampAt=x=>Math.sin(phase(x));
  const zmap=(x,z)=>[x+z*.62,cy+z*.36];
  let ep=[],bp=[];
  for(let i=0;i<=120;i++){
   const q=i/120,x=x0+w*q,v=amp*ampAt(q);
   ep.push([x,cy-v]);bp.push(zmap(x,v));
  }
  const path=pts=>'M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
  let s=txt(340,22,'平面电磁波：E、B、传播方向 v 三者两两垂直','th','middle','红色为 E，蓝色为 B；蓝色斜向是垂直纸面方向的透视画法。');
  s+=line(x0,cy,x1,cy,GRAY,1.2,'传播方向轴线。');
  s+=`<path d="${path(ep)}" fill="none" stroke="${RED}" stroke-width="3.3" stroke-linecap="round" data-tip="${esc('红色曲线：电场 E 随位置的变化。')}"/>`;
  s+=`<path d="${path(bp)}" fill="none" stroke="${BLUE}" stroke-width="3.3" stroke-linecap="round" data-tip="${esc('蓝色曲线：磁场 B 随位置的变化。斜向表示垂直纸面的方向。')}"/>`;
  s+=arrow(x1-82,82,x1-12,82,GREEN,4,'电磁波传播方向。')+txt(x1-6,82,'v','th','start','传播方向始终向右。');
  s+=txt(x1,116,'红色：电场 E','ts','end','E 沿竖直方向振动。')+txt(x1,138,'蓝色：磁场 B','ts','end','B 沿垂直纸面的方向振动，图中斜画。');
  const xm=x0+w*pos,v=ampAt(pos),base=[xm,cy],eend=[xm,cy-amp*v],bend=zmap(xm,amp*v);
  s+=line(xm,104,xm,316,PUR,1.5,'紫色虚线是当前观察位置 x/λ。',true,.78)+`<circle cx="${xm}" cy="${cy}" r="5" fill="${PUR}" data-tip="${esc('当前观察位置')}"/>`;
  if(Math.abs(v)>.04){
   s+=arrow(base[0],base[1],eend[0],eend[1],RED,4.2,'当前位置的电场 E。')+arrow(base[0],base[1],bend[0],bend[1],BLUE,4.2,'当前位置的磁场 B。');
   s+=txt(eend[0]+10,eend[1]+(v>0?-2:2),'E','th','start','电场箭头。')+txt(bend[0]+9,bend[1]+(v>0?10:-8),'B','th','start','磁场箭头。');
  }else s+=txt(xm+10,cy-8,'E、B 同时接近零','tm','start','平面简谐电磁波中 E 和 B 同相变化。');
  const ox=92,oy=354;
  s+=arrow(ox,oy,ox+62,oy,GREEN,2.8,'x：传播方向。')+arrow(ox,oy,ox,oy-48,RED,2.8,'E 方向轴。')+arrow(ox,oy,ox+34,oy+20,BLUE,2.8,'B 方向轴，斜画垂直纸面方向。');
  s+=txt(ox+68,oy,'v','tiny','start')+txt(ox-8,oy-50,'E','tiny','end')+txt(ox+38,oy+28,'B','tiny','start');
  s+=txt(340,350,'取 E 向上、B 向外时，传播方向向右（符合右手关系）','ts','middle','蓝色“向外”用斜向右下的透视轴表示。');
  s+=txt(340,378,'E、B 同相：同时最大、同时为零、同时反向；三者垂直关系不随时间改变','tiny','middle','这里只画方向关系和相对变化，不比较 E 与 B 的 SI 数值。');
  scene.innerHTML=s;
  const state=Math.abs(v)<=.04?'E、B 同时接近零':v>0?'E 向上，B 为正方向（垂直纸面向外，图中斜向右下）':'E 向下，B 反向（垂直纸面向内，图中斜向左上）';
  readout.innerHTML=metric('观察位置 x/λ',st.pos.toFixed(2))+metric('相位 t/T',st.phase.toFixed(2))+metric('当前场状态',state)+metric('E ⟂ v','始终成立')+metric('B ⟂ v','始终成立')+metric('E ⟂ B','始终成立')+metric('传播方向','始终向右')+metric('同步关系','E 与 B 同相：同时最大、同时为零、同时反向');
 }
 function syncControls(){
  $('mfOTime').textContent=st.time.toFixed(2);
  $('mfORate').textContent=st.rate.toFixed(2)+'×';
  $('mfOPos').textContent=st.pos.toFixed(2);
  $('mfOPhase').textContent=st.phase.toFixed(2);
  $('mfPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
  $('mfWavePlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
 }
 function render(){
  $('chainControls').style.display=st.mode==='chain'?'grid':'none';
  $('waveControls').style.display=st.mode==='wave'?'grid':'none';
  $('mfSources').style.display=st.mode==='chain'?'flex':'none';
  syncControls();
  if(st.mode==='chain')drawChain();else drawWave();
 }
 document.querySelectorAll('[data-mfmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.mfmode;document.querySelectorAll('[data-mfmode]').forEach(q=>q.classList.toggle('on',q===b));render()});
 document.querySelectorAll('[data-mfsource]').forEach(b=>b.onclick=()=>{st.source=b.dataset.mfsource;document.querySelectorAll('[data-mfsource]').forEach(q=>q.classList.toggle('on',q===b));render()});
 $('mfTime').addEventListener('input',()=>{st.time=val('mfTime');render()});
 $('mfRate').addEventListener('input',()=>{st.rate=val('mfRate');render()});
 $('mfPos').addEventListener('input',()=>{st.pos=val('mfPos');render()});
 $('mfPhase').addEventListener('input',()=>{st.phase=val('mfPhase');render()});
 $('mfPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('mfWavePlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('mfReset').onclick=()=>{Object.assign(st,{source:'periodic',time:0,rate:1});$('mfTime').value='0';$('mfRate').value='1';document.querySelectorAll('[data-mfsource]').forEach(q=>q.classList.toggle('on',q.dataset.mfsource==='periodic'));render()};
 $('mfWaveReset').onclick=()=>{st.pos=.25;st.phase=0;$('mfPos').value='0.25';$('mfPhase').value='0';render()};
 window.emFieldWavesData=function(){
  const c=logic(),v=waveValue();
  return{mode:st.mode,source:st.source,time:st.time,rate:st.rate,pos:st.pos,phase:st.phase,producesE:c.producesE,firstChanging:c.firstChanging,continues:c.continues,formsWave:c.formsWave,stopAt:c.stopAt,stopX:stopXFor(c.formsWave?4:c.producesE?1:0),waveValue:v,eDirection:Math.abs(v)<=.04?'zero':v>0?'E 向上':'E 向下',bDirection:Math.abs(v)<=.04?'zero':v>0?'垂直纸面向外':'垂直纸面向内',eVec:[0,v,0],bVec:[0,0,v],vVec:[1,0,0],orthogonalEV:true,orthogonalBV:true,orthogonalEB:true,propagationRight:true,samePhase:true,mediumNeeded:false,vacuumSpeedC:true,modelQualitative:true};
 };
 render();
 function loop(ts){
  if(st.last==null)st.last=ts;
  const dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;
  if(!document.hidden&&st.playing){
   if(st.mode==='chain'){st.time=(st.time+dt*.24*st.rate)%1;$('mfTime').value=st.time.toFixed(2)}
   else{st.phase=(st.phase+dt*.18)%1;$('mfPhase').value=st.phase.toFixed(2)}
   render();
  }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}

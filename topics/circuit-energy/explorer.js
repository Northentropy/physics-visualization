/* 电路中的能量转化实验台：纯电阻与电动机对比。电动机电流是由负载决定的工作电流，不用 U=IR 直接计算。 */
function initExplorer(){
 const scene=$('xscene');
 if(!scene)return;
 const ELEC='#7c3aed',HEAT='#ea580c',MECH='#059669',GRAY='#64748b';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 let mode='resistor';
 const val=id=>+($(id)?.value||0);
 const metric=(k,v,tip='')=>`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const fmtE=v=>Math.abs(v)>=10000?xf(v/1000)+' kJ':fmt(v,'J');
 function line(x1,y1,x2,y2,color,width=2,dash=false,tip='',op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
 function head(x,y,ang,color,size=7,op=1){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}" opacity="${op}"/>`}
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false,op=1){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g opacity="${op}"${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function xResistorWide(x,y,vertical,label,value,vdrop,current){
  let pts;if(vertical){const y0=y-36,y1=y+36;pts=[[x,y0],[x,y0+10],[x-11,y0+18],[x+11,y0+30],[x-11,y0+42],[x+11,y0+54],[x,y0+62],[x,y1]]}else{const x0=x-36,x1=x+36;pts=[[x0,y],[x0+10,y],[x0+18,y-11],[x0+30,y+11],[x0+42,y-11],[x0+54,y+11],[x0+62,y],[x1,y]]}
  return`<g data-tip="${esc(`${label} = ${xf(value)} Ω。通过它的电流是 ${xf(current)} A，两端电压是 ${xf(vdrop)} V。`)}"><polyline class="res-line" points="${pts.map(q=>q.join(',')).join(' ')}"/>${xText(x+54,y,`${label} ${xf(value)}Ω`,'tm','middle','电阻元件。')}${xText(x+54,y+22,`${xf(current)}A · ${xf(vdrop)}V`,'ts','middle','通过电阻的电流和两端电压。')}</g>`;
 }
 function xMotor(x,y){
  return`<g data-tip="电动机。转动时不是纯电阻元件；输入电能分成机械能和线圈内能。"><line class="wire" x1="${x}" y1="${y-36}" x2="${x}" y2="${y-27}"/><line class="wire" x1="${x}" y1="${y+27}" x2="${x}" y2="${y+36}"/><circle cx="${x}" cy="${y}" r="28" fill="var(--surface1)" stroke="var(--measure)" stroke-width="2.4"/>${xText(x,y,'M','th','middle','电动机符号。')}<path d="M${x-14} ${y+10} q14 -18 28 0" fill="none" stroke="var(--measure)" stroke-width="1.7"/>${xText(x-42,y+31,'电动机','ts','end','电动机不是纯电阻元件。')}</g>`;
 }
 function xFan(x,y,pm){
  const dur=clampN(5/(1+pm/250),.45,5).toFixed(2);
  return`<g data-tip="风扇表示机械能输出。转动快慢只是定性提示，不按功率严格成比例。"><line x1="${x-78}" y1="${y}" x2="${x-10}" y2="${y}" stroke="var(--border-emph)" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="var(--border-emph)" stroke-width="2"/><g>${pm>0?`<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="${dur}s" repeatCount="indefinite"/>`:''}<path d="M${x} ${y} q18 -20 27 -4 q-20 4 -27 4" fill="var(--measure)" opacity=".78"/><path d="M${x} ${y} q20 18 4 27 q-4 -20 -4 -27" fill="var(--measure)" opacity=".78"/><path d="M${x} ${y} q-18 20 -27 4 q20 -4 27 -4" fill="var(--measure)" opacity=".78"/><path d="M${x} ${y} q-20 -18 -4 -27 q4 20 4 27" fill="var(--measure)" opacity=".78"/></g>${xText(x,y+55,'机械能输出','ts','middle','风扇只是机械能输出的可视化。')}</g>`;
 }
 function readValues(){
  const U=val('ceU'),R=val('ceR'),t=val('ceT');
  let I,clamped=false;
  if(mode==='resistor')I=U/R;
  else{
   const imax=Math.min(8,U/R);
   const slider=$('ceI'),requested=+slider.value;
   slider.max=Math.max(.5,Math.floor(imax*10)/10);
   if(requested>+slider.max){slider.value=slider.max;clamped=requested>U/R}
   I=+slider.value;
  }
  const pe=U*I,ph=I*I*R,pm=mode==='motor'?Math.max(0,pe-ph):0,stall=U/R;
  return{U,R,t,I,pe,ph,pm,we:pe*t,q:ph*t,wm:pm*t,stall,stallRatio:stall>0?I/stall:0,clamped};
 }
 function drawCircuit(v){
  let s='';
  s+=xText(340,24,mode==='resistor'?'纯电阻：输入电能全部转化为内能':'电动机：输入电能分成机械能和内能','th','middle','紫色圆点是常规电流方向；能量箭头表示转化去向。');
  s+=wire([[120,70],[330,70]],'顶部导线。常规电流从电源正极出发，向右经过电流表。')+wire([[370,70],[500,70],[500,134]],'顶部和右侧导线，连接到用电器上端。')+wire([[500,206],[500,240],[120,240],[120,205]],'底部导线。电流从用电器下端回到电源负极。')+wire([[120,135],[120,70]],'电源正极上方的连接导线。');
  s+=xBattery(120,170)+xMeter(350,70,v.I);
  if(mode==='resistor')s+=xResistorWide(500,170,true,'R',v.R,v.U,v.I);
  else{
   s+=xMotor(500,170)+xFan(606,170,v.pm);
   if(v.pm>0)s+=arrow(529,170,564,170,MECH,'','机械能沿转轴输出到风扇。',3.2);
   s+=arrow(514,202,546,244,HEAT,'','线圈电阻发热，热量向周围散出；箭头不沿导线方向。',2.8);
  }
  const flowPath=[[120,70],[500,70],[500,240],[120,240],[120,70]];
  s+=segDots(flowPath,Math.min(v.I,12),12,7,'紫色圆点表示常规电流方向。圆点快慢随电流变化；金属中电子方向相反。');
  s+=xText(120,116,'+','th','middle','电源正极。常规电流在外电路从这里出发。')+xText(120,224,'−','th','middle','电源负极。常规电流在外电路回到这里。');
  return s;
 }
 function drawEnergyPanel(v){
  let s='';
  const x0=80,y0=310,w=520,h=26;
  const bendX=mode==='resistor'?620:552,bendY=mode==='resistor'?214:190;
  s+=`<g data-tip="电功率从用电器输入能量分配图；箭头先向右绕开导线和标签，再向下表示能量转化方向。">`+line(516,bendY,bendX,bendY,ELEC,3.4)+line(bendX,bendY,bendX,270,ELEC,3.4)+head(bendX,278,Math.PI/2,ELEC,8)+`</g>`;
  if(mode==='motor'&&v.stallRatio>=.85){
   const stalled=v.stallRatio>=.999,msg=stalled?'堵转警示：电能全部转为内能，可能烧毁电机':'接近堵转：机械输出很小，发热占比很高';
   s+=`<text class="th" x="340" y="262" text-anchor="middle" dominant-baseline="central" style="fill:${HEAT}" data-tip="电动机转子卡住时不再输出机械能，可近似看作只剩线圈电阻；电流升至 U/R 时，输入电能全部转化为内能，可能烧毁电机。">${esc(msg)}</text>`;
  }
  s+=xText(340,282,'电能输入后如何分配（同一图内按比例分段）','th','middle','条宽严格按当前功率比例分配；总额固定只是为了比较分配比例。');
  s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  if(mode==='resistor'){
   s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${HEAT}" opacity=".88" data-tip="纯电阻：全部电功率都转化为内能。"/>`;
   s+=xText(x0+w/2,y0+h/2,'全部转化为内能','ts','middle','纯电阻中 P电=P热。');
  }else{
   const fm=v.pe>0?v.pm/v.pe:0,fh=v.pe>0?v.ph/v.pe:0;
   const wm=w*fm,wh=w*fh;
   if(wm>.1)s+=`<rect x="${x0}" y="${y0}" width="${wm}" height="${h}" fill="${MECH}" opacity=".88" data-tip="机械能部分。宽度严格等于机械功率占总输入功率的比例。"/>`;
   if(wh>.1)s+=`<rect x="${x0+wm}" y="${y0}" width="${wh}" height="${h}" fill="${HEAT}" opacity=".9" data-tip="线圈内能部分。宽度严格等于发热功率占总输入功率的比例。"/>`;
   if(wm>82)s+=xText(x0+wm/2,y0+h/2,'机械能','ts','middle','机械功率部分。');
   if(wh>58)s+=xText(x0+wm+wh/2,y0+h/2,'内能','ts','middle','发热功率部分。');
  }
  const pmPct=v.pe?100*v.pm/v.pe:0,phPct=v.pe?100*v.ph/v.pe:0;
  if(mode==='motor'){
   s+=`<rect x="105" y="355" width="12" height="12" rx="2" fill="${MECH}"/>`+xText(126,361,`机械功率 ${fmt(v.pm,'W')} · ${xf(pmPct)}%`,'ts','start','P机=P电−P热。');
   s+=`<rect x="105" y="381" width="12" height="12" rx="2" fill="${HEAT}"/>`+xText(126,387,`发热功率 ${fmt(v.ph,'W')} · ${xf(phPct)}%`,'ts','start','P热=I²R。即使比例很小，也不一定是零。');
   s+=xText(575,361,`P电 = UI = ${fmt(v.pe,'W')}`,'tm','end','总输入功率。')+xText(575,387,`P机 + P热 = ${fmt(v.pm+v.ph,'W')}`,'ts','end','按能量守恒核对终态数值。');
  }else{
   s+=`<rect x="105" y="355" width="12" height="12" rx="2" fill="${HEAT}"/>`+xText(126,361,`发热功率 ${fmt(v.ph,'W')} · 100%`,'ts','start','纯电阻中全部电能转化为内能。');
   s+=xText(575,361,`P电 = UI = ${fmt(v.pe,'W')}`,'tm','end','总输入功率。')+xText(575,387,`P热 = I²R = ${fmt(v.ph,'W')}`,'ts','end','纯电阻中二者相等。');
  }
  return s;
 }
 function draw(){
  const v=readValues();
  let s=drawCircuit(v)+drawEnergyPanel(v);
  scene.innerHTML=s;
  $('ceOU').textContent=fmt(v.U,'V');
  $('ceOR').textContent=fmt(v.R,'Ω');
  $('ceOI').textContent=fmt(v.I,'A');
  $('ceOT').textContent=fmt(v.t,'s');
  $('ceRLabel').textContent=mode==='resistor'?'电阻 R':'线圈电阻 R';
  $('ceCtlI').hidden=mode!=='motor';
  let rows=metric('电流 I',fmt(v.I,'A'),mode==='resistor'?'纯电阻中 I=U/R。':'电动机工作电流由负载决定，不能用 U/R 直接求。')+metric('总电功率 P电=UI',fmt(v.pe,'W'),'电流做功的总功率。')+metric('热功率 P热=I²R',fmt(v.ph,'W'),'线圈或电阻发热的功率。');
  if(mode==='motor'){
   rows+=metric('机械功率 P机',fmt(v.pm,'W'),'忽略其他损耗时 P机=P电−P热。')+metric('机械效率',xf(v.pe?100*v.pm/v.pe:0)+'%','此简化模型中 η=P机/P电。')+metric('堵转电流 U/R',fmt(v.stall,'A'),'电动机转子卡住时不再输出机械能，可近似看作只剩线圈电阻；电流升至 U/R 时，输入电能全部转化为内能，可能烧毁电机。');
   if(v.stallRatio>=.85)rows+=metric('堵转风险',v.stallRatio>=.999?'堵转：全部转内能':'接近堵转','电流越接近 U/R，机械输出越小；达到 U/R 时电能全部转化为内能，可能烧毁电机。');
   if(v.clamped)rows+=metric('电流上限','已按堵转电流限制','电动机工作电流不允许超过 U/R；超过这一值意味着转子已卡住，电能会全部转化为内能。');
  }
  rows+=metric('电功 W电=UIt',fmtE(v.we),'t 秒内电流做的总功。')+metric('热量 Q=I²Rt',fmtE(v.q),'t 秒内转化为内能的部分。');
  if(mode==='motor')rows+=metric('机械能 W机',fmtE(v.wm),'t 秒内对外输出的机械能。')+metric('能量守恒核对',fmtE(v.wm+v.q),'应等于 W电。');
  else rows+=metric('能量转化核对','W电 = Q','纯电阻中电功全部变为热量。');
  $('readout').innerHTML=rows;
 }
 function configureMode(next,reset=true){
  mode=next;
  document.querySelectorAll('[data-cemode]').forEach(b=>b.classList.toggle('on',b.dataset.cemode===mode));
  const r=$('ceR');
  if(mode==='motor'){
   r.min=.2;r.max=5;r.step=.1;if(reset)r.value=.4;
   const ci=$('ceI');ci.max=8;if(reset)ci.value=5;
  }else{
   r.min=2;r.max=80;r.step=1;if(reset)r.value=44;
  }
  draw();
 }
 document.querySelectorAll('[data-cemode]').forEach(b=>b.onclick=()=>configureMode(b.dataset.cemode,true));
 $('cePresetRes').onclick=()=>{configureMode('resistor',true);$('ceU').value=220;$('ceT').value=10;draw()};
 $('cePresetMotor').onclick=()=>{configureMode('motor',true);$('ceU').value=220;$('ceT').value=10;draw()};
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 configureMode('resistor',false);
}

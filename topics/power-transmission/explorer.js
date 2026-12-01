/* 电能输送实验台：完整输电链、高低压损耗对比、变压器匝数联动与用户电压变化。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout'),svg=$('xsvg');
 const RED='#dc2626',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',GREEN='#059669',DARK='#334155',COPPER='#b45309';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const st={P:100,U:4,r:8,ratioMode:'auto',playing:true};
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function poly(points,c,w=2.5,dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function fmtPower(w){
  const a=Math.abs(w);
  if(a>=1e6)return xf(w/1e6)+' MW';
  if(a>=1000)return xf(w/1000)+' kW';
  return xf(w)+' W';
 }
 function fmtKv(v){
  const s=(v/1000).toFixed(3).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
  return s+' kV';
 }
 function fmtEta(frac){
  const v=frac*100;
  if(v>=99.999&&v<100)return'>99.999%';
  if(v>=99.9&&v<100)return v.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'%';
  return v.toFixed(1)+'%';
 }
 function ratioText(a,b){
  if(!(a>0&&b>0))return'无法确定';
  const r=a/b;let best={err:1e9,n:1,d:1};
  for(let d=1;d<=220;d++){const n=Math.round(r*d);if(n<1||n>1000)continue;const err=Math.abs(n/d-r);if(err<best.err)best={err,n,d}}
  if(best.err<1e-7)return best.n+':'+best.d;
  if(best.err<.005)return'≈'+best.n+':'+best.d;
  if(a<=b)return'≈1:'+xf(b/a);
  return'≈'+xf(a/b)+':1';
 }
 function numbers(){
  const P0=st.P*1000,U2=st.U*1000,I=P0/U2,dU=I*st.r,U3=U2-dU,loss=I*I*st.r,userPower=P0-loss,eta=userPower/P0;
  const feasible=loss<P0&&U3>0;
  const lockRatio=190/11;
  const upA=250,upB=U2;
  const downNeedA=U3,downNeedB=220;
  const userOut=feasible?(st.ratioMode==='auto'?220:U3/lockRatio):0;
  return{P0,U2,I,dU,U3,loss,userPower,eta,feasible,lockRatio,upA,upB,downNeedA,downNeedB,userOut,
   upRatio:ratioText(upA,upB),downRatio:st.ratioMode==='auto'?ratioText(downNeedA,downNeedB):'190:11',
   lowU:U2/10,lowI:I*10,lowDU:dU*10,lowLoss:loss*100};
 }
 function terminal(x,y,color,tip){
  return `<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="${color}" stroke-width="2" data-tip="${esc(tip||'接线柱。导线端点准确落在这里。')}"/>`;
 }
 function transformerIcon(x,y,color,label,ratio,tip){
  const top=y-16,bot=y+18,xl=x-30,xr=x+30;
  function coil(xx){
   let d=`M${xx} ${top}`;
   for(let k=0;k<4;k++)d+=` a8.5 4.2 0 0 1 0 8.5`;
   return d;
  }
  let s=`<rect x="${x-20}" y="${y-35}" width="40" height="70" rx="8" fill="none" stroke="${GRAY}" stroke-width="2.2" data-tip="${esc(tip)}"/>`;
  s+=`<path d="${coil(xl)}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" data-tip="连续线圈绕组；上下端点接外部导线。"/>`;
  s+=`<path d="${coil(xr)}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" data-tip="连续线圈绕组；上下端点接外部导线。"/>`;
  s+=terminal(xl,top,color)+terminal(xl,bot,color)+terminal(xr,top,color)+terminal(xr,bot,color);
  s+=txt(x,y+53,label,'ts')+txt(x,y+72,ratio,'tm');
  return s;
 }
 function plant(){
  const x=58,y=132,top=116,bot=150,termX=86;
  let s=`<circle cx="${x}" cy="${y}" r="28" fill="var(--surface)" stroke="${GREEN}" stroke-width="2.5"/>`;
  s+=`<path d="M${x+3} ${y-18} L${x-10} ${y+4} H${x-1} L${x-4} ${y+18} L${x+12} ${y-4} H${x+3} Z" fill="${GREEN}" opacity=".85"/>`;
  const edgeTop=x+Math.sqrt(28*28-(top-y)*(top-y)),edgeBot=x+Math.sqrt(28*28-(bot-y)*(bot-y));
  s+=line(edgeTop,top,termX,top,GRAY,3)+line(edgeBot,bot,termX,bot,GRAY,3);
  s+=terminal(termX,top,GREEN)+terminal(termX,bot,GREEN);
  s+=txt(x,y+47,'发电厂','ts')+txt(x,y+66,'250 V','tm');
  return s;
 }
 function userHouse(n){
  const x=618,y=132,wallX=x-21,upperY=142,bot=150;
  let s=`<path d="M${x-29} ${y+2} L${x} ${y-21} L${x+29} ${y+2} Z" fill="var(--surface)" stroke="${BLUE}" stroke-width="2.4"/><rect x="${x-21}" y="${y+2}" width="42" height="31" fill="var(--surface)" stroke="${BLUE}" stroke-width="2.4"/>`;
  s+=terminal(wallX,upperY,BLUE,'用户上端接线柱。')+terminal(wallX,bot,BLUE,'用户下端接线柱。');
  s+=txt(x,y+51,'用户','ts');
  const uv=n.feasible?Math.round(n.userOut)+' V':'不可行';
  s+=txt(x,y+70,uv,'tm','middle',st.ratioMode==='auto'?'自动整定模式下用户侧额定输出保持 220 V；降压前电压仍会随线压降变化。':'锁定 190:11 时，用户电压随降压输入电压变化。');
  return s;
 }
 function heatWaves(n){
  const zy=116,z0=288;
  const level=clampN(n.loss/(st.P*1000),0,1);
  let s='';
  for(const xx of [z0,z0+34,z0+68]){
   s+=`<path d="M${xx} ${zy-18} q6 -8 0 -14 q-6 -8 0 -14" fill="none" stroke="${RED}" stroke-width="${2+3*level}" stroke-linecap="round" opacity="${.25+.7*level}"/>`;
  }
  return s;
 }
 function chainDrawing(n){
  const y=132,top=116,bot=150;
  let s=`<rect x="20" y="30" width="640" height="210" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(340,22,'完整输电链：发电厂 → 升压 → 输电线 → 降压 → 用户','th');
  /* 发电厂接线柱到升压变压器原线圈接线柱。 */
  s+=line(86,top,128,top,GRAY,3)+line(86,bot,128,bot,GRAY,3);
  /* 升压变压器副线圈到输电线。 */
  s+=line(188,top,226,top,GRAY,3)+line(188,bot,226,bot,GRAY,3);
  /* 输电线：上导线在电阻处断开，左段—电阻—右段串联；下导线连续。 */
  const zy=top,z0=280,z1=410;
  s+=line(226,top,z0,top,GRAY,3)+line(226,bot,466,bot,GRAY,3);
  s+=`<polyline points="${z0},${zy} ${z0+13},${zy-13} ${z0+39},${zy+13} ${z0+65},${zy-13} ${z0+91},${zy+13} ${z1},${zy}" fill="none" stroke="${ORANGE}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" data-tip="电阻串联在上导线中；上导线没有绕过电阻的直通线。"/>`;
  s+=terminal(z0,zy,ORANGE,'电阻左端接线点。')+terminal(z1,zy,ORANGE,'电阻右端接线点。');
  s+=line(z1,top,466,top,GRAY,3);
  /* 输电线到降压变压器原线圈。 */
  s+=line(466,top,497,top,GRAY,3)+line(466,bot,497,bot,GRAY,3);
  /* 降压变压器副线圈到用户外墙接线柱；上线从屋顶外侧绕行。 */
  s+=poly([[557,top],[582,top],[582,142],[597,142]],GRAY,3);
  s+=line(557,bot,597,bot,GRAY,3);
  s+=plant()+transformerIcon(158,y,PUR,'升压变压器','n1:n2 = '+n.upRatio,'理想变压器。匝数比按 250 V 发电机电压与当前输电电压联动。');
  s+=transformerIcon(527,y,ORANGE,'降压变压器','n3:n4 = '+n.downRatio,st.ratioMode==='auto'?'自动整定：按当前降压输入电压选择匝数，使输出为 220 V。':'锁定教材设计题匝数比 190:11，用来观察用户电压随负载变化。')+userHouse(n);
  s+=txt(238,88,'I = '+xf(n.I)+' A','tm','middle','电流用 P/U2 计算。U2 是输电电压，不是线压降。');
  s+=head(250,top,0,CYAN,6)+head(438,top,0,CYAN,6);
  if(st.playing)s+=segDots([[232,top],[462,top]],n.I,25,4,'圆点表示能量输送的参考方向，不是直流电流方向；运动快慢按同一参考电流 25 A 与电流大小成比例，不表示单个电子长距离移动。');
  s+=heatWaves(n);
  s+=txt(346,176,'r = '+xf(st.r)+' Ω    ΔU = '+xf(n.dU)+' V','tm','middle','ΔU=Ir 是输电线电阻上的电压损失。');
  s+=txt(346,197,'P损 = '+fmtPower(n.loss)+'    η = '+fmtEta(n.eta),'tm','middle','效率按用户得到功率除以发电厂输送功率计算。');
  s+=txt(215,219,'U2 = '+fmtKv(n.U2),'ts','middle','升压后的输电电压。')+txt(482,219,n.feasible?('U3 = '+fmtKv(n.U3)):'U3 ≤ 0','ts','middle','降压变压器输入电压：U3=U2−Ir。');
  if(!n.feasible)s+=txt(346,55,'该组合下线损或线压降过大，简化模型已无法输送','th','middle','请提高输电电压、减小线阻或降低输送功率。');
  else if(st.ratioMode==='auto'&&n.U3<220)s+=txt(346,55,'末端低于 220 V：方案不合理，仅作数学整定','th','middle','此时所谓“降压”匝数比已变成升压比，实际工程不能接受。');
  return s;
 }
 function bar(x,y,w,frac,color,label,value){
  frac=clampN(frac,0,1);
  return`<rect x="${x}" y="${y}" width="${w}" height="11" rx="5.5" fill="var(--track)"/><rect x="${x}" y="${y}" width="${Math.max(1,w*frac)}" height="11" rx="5.5" fill="${color}"/>${txt(x,y+25,label,'tiny','start')}${txt(x+w,y+25,value,'tiny','end')}`;
 }
 function analysisPanel(n){
  let s=`<rect x="28" y="262" width="376" height="152" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(216,279,'定量关系','th');
  const rows=[
   'I = P/U2 = '+xf(st.P)+' kW / '+xf(st.U)+' kV = '+xf(n.I)+' A',
   'P损 = I²r = '+fmtPower(n.loss),
   'ΔU = Ir = '+xf(n.dU)+' V',
   'U3 = U2 − ΔU = '+(n.feasible?fmtKv(n.U3):'无法为正'),
   st.ratioMode==='auto'?(n.feasible&&n.U3<220?'U3<220 V：方案不合理，仅作数学整定':'自动整定：用户输出 220 V'):'锁定 190:11：用户输出 '+xf(n.userOut)+' V'
  ];
  rows.forEach((q,i)=>s+=txt(44,303+i*21,q,'tm','start'));
  s+=`<rect x="420" y="262" width="232" height="152" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(536,279,'同 P、r 的电压对比','th');
  s+=txt(536,300,'若电压改为当前的 1/10','ts');
  s+=bar(438,311,178,1,RED,'低压损耗 ×100',fmtPower(n.lowLoss));
  s+=bar(438,353,178,.01,GREEN,'当前损耗',fmtPower(n.loss));
  if(n.lowLoss<n.P0){
   s+=txt(536,402,'U ×10 → I ×1/10 → P损 ×1/100','tm');
  }else{
   s+=txt(536,391,'低压损耗已超过输入','tm');
   s+=txt(536,408,'工程上不可行；倍数关系仍成立','ts');
  }
  return s;
 }
 function render(){
  const n=numbers();
  scene.innerHTML=chainDrawing(n)+analysisPanel(n);
  readout.innerHTML=metric('输送功率 P',xf(st.P)+' kW')+metric('输电电压 U2',xf(st.U)+' kV')+metric('输电电流 I',xf(n.I)+' A')+metric('线损 P损',fmtPower(n.loss))+metric('输电效率 η',fmtEta(n.eta))+metric('线压降 ΔU',xf(n.dU)+' V')+metric('降压输入 U3',n.feasible?fmtKv(n.U3):'不可行')+metric('用户输出电压',n.feasible?xf(n.userOut)+' V':'不可行')+metric('升压匝数比 n1:n2',n.upRatio)+metric('降压匝数比 n3:n4',n.downRatio);
  syncControls();
 }
 function syncControls(){
  $('ptOP').textContent=xf(st.P)+' kW';
  $('ptOU').textContent=xf(st.U)+' kV';
  $('ptOR').textContent=xf(st.r)+' Ω';
  $('ptPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
  document.querySelectorAll('[data-ptratio]').forEach(q=>q.classList.toggle('on',q.dataset.ptratio===st.ratioMode));
  if(svg.pauseAnimations){st.playing?svg.unpauseAnimations():svg.pauseAnimations()}
 }
 function setControls(P,U,r){
  st.P=P;st.U=U;st.r=r;
  $('ptP').value=String(P);$('ptU').value=String(U);$('ptR').value=String(r);
  render();
 }
 $('ptP').addEventListener('input',()=>{st.P=val('ptP');render()});
 $('ptU').addEventListener('input',()=>{st.U=val('ptU');render()});
 $('ptR').addEventListener('input',()=>{st.r=val('ptR');render()});
 document.querySelectorAll('[data-ptratio]').forEach(b=>b.onclick=()=>{st.ratioMode=b.dataset.ptratio;render()});
 document.querySelectorAll('[data-ptpreset]').forEach(b=>b.onclick=()=>{
  st.ratioMode='auto';
  if(b.dataset.ptpreset==='design')setControls(100,4,8);
  if(b.dataset.ptpreset==='low')setControls(200,1.1,.05);
  if(b.dataset.ptpreset==='high')setControls(200,11,.05);
 });
 $('ptPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('ptReset').onclick=()=>{st.ratioMode='auto';st.playing=true;setControls(100,4,8)};
 window.powerTransmissionData=function(){
  const n=numbers();
  return{P:st.P,U:st.U,r:st.r,ratioMode:st.ratioMode,I:n.I,dU:n.dU,U2:n.U2,U3:n.U3,loss:n.loss,userPower:n.userPower,eta:n.eta,userOut:n.userOut,feasible:n.feasible,upRatio:n.upRatio,downRatio:n.downRatio,lowLoss:n.lowLoss,lowI:n.lowI,lossFormula:n.I*n.I*st.r,currentFormula:(st.P*1000)/(st.U*1000),tenTimesLossRatio:n.lowLoss/(n.loss||1)};
 };
 render();syncControls();
}

/* 变压器实验台：可拆变压器式匝数探究、直流辨析和功率因果链。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',GREEN='#059669',YELLOW='#facc15',DARK='#334155',CORE='#94a3b8';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const st={source:'ac',U1:6,n1:240,n2:120,R:30,load:true,ph:0,playing:true,last:null};
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function poly(points,c,w=2.5,dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function wire(points,color){return color?`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".82" data-tip="导线。这里忽略导线电阻；颜色只用于区分原、副线圈回路。"/>`:`<polyline class="wire" points="${points.map(q=>q.join(',')).join(' ')}" data-tip="导线。这里忽略导线电阻。"/>`}
 function numbers(){
  const ratioN=st.n1/st.n2;
  if(st.source==='dc'){
   const ip=st.U1/2,pin=st.U1*ip;
   return{source:'dc',U1:st.U1,U2:0,ratioN,ratioV:null,I1:ip,I2:0,P1:pin,P2:0,copper:pin,kind:'不能变压',loadOn:st.load,flux:1,fluxDir:1,outputOn:false};
  }
  const U2=st.U1*st.n2/st.n1,I2=st.load?U2/st.R:0,P2=U2*I2,P1=P2,I1=P1?P1/st.U1:0;
  const flux=Math.sin(2*Math.PI*st.ph);
  return{source:'ac',U1:st.U1,U2,ratioN,ratioV:U2?st.U1/U2:null,I1,I2,P1,P2,copper:0,kind:st.n2>st.n1?'升压':st.n2<st.n1?'降压':'等压',loadOn:st.load,flux,fluxDir:flux>=0?1:-1,outputOn:true};
 }
 function sourceIcon(){
  const x=88,y=170,ac=st.source==='ac';
  let s=`<circle cx="${x}" cy="${y}" r="28" fill="var(--surface)" stroke="${ac?GREEN:ORANGE}" stroke-width="2.6"/>`;
  if(ac){
   const pts=[];for(let k=0;k<=24;k++){const xx=x-17+k*34/24;pts.push([xx,y+8*Math.sin((k/24)*2*Math.PI)])}
   s+=poly(pts,GREEN,2.2)+txt(x,y+42,'低压交流','ts','middle','教材实验要求使用不超过 12 V 的低压交流电源。');
  }else{
   s+=line(x-15,y-7,x+15,y-7,ORANGE,3)+line(x-9,y+8,x+9,y+8,ORANGE,2)+txt(x,y+42,'恒定直流','ts','middle','直流大小和方向不变，铁芯磁通稳定后不再变化。');
  }
  s+=txt(x,y-42,xf(st.U1)+' V','th');
  return s;
 }
 function resistorLoad(){
  const x=590,y=170,on=st.load;
  const pts=[[x,y-34],[x,y-24],[x-10,y-16],[x+10,y-4],[x-10,y+8],[x+10,y+20],[x,y+28],[x,y+34]];
  let s=poly(pts,on?ORANGE:GRAY,3,false,on?1:.45);
  s+=txt(x+56,y,'负载 R','tm','end','负载代表用电器；用电器增加相当于总电阻变小。');
  s+=txt(x+56,y+19,xf(st.R)+' Ω','ts','end');
  if(!on)s+=line(x-22,y-24,x+22,y+24,RED,4)+txt(x,y+56,'已断开','ts','middle','断开负载后副线圈两端仍有感应电压，但没有输出电流。');
  return s;
 }
 function switchIcon(){
  const x=535,y=224,open=!st.load;
  let s=`<circle cx="${x-20}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x+20}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>`;
  s+=line(x-20,y,x+18,open?y-20:y,GRAY,3);
  s+=txt(x,y+20,open?'负载开关：断':'负载开关：通','tiny');
  return s;
 }
 function coil(x,turns,color,side){
  const count=Math.round(2+turns/120),spacing=17,mid=170;
  const y0=mid-(count-1)*spacing/2;
  let back='',front='';
  for(let i=0;i<count;i++){
   const y=y0+i*spacing;
   back+=`<path d="M${x-29} ${y} A29 8.5 0 0 0 ${x+29} ${y}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>`;
   front+=`<path d="M${x-29} ${y} A29 8.5 0 0 1 ${x+29} ${y}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  const out=side==='left'?x-29:x+29;
  front+=`<circle cx="${out}" cy="${y0}" r="3.6" fill="${color}"/><circle cx="${out}" cy="${y0+(count-1)*spacing}" r="3.6" fill="${color}"/>`;
  return{back,front,yTop:y0,yBot:y0+(count-1)*spacing,out};
 }
 function fluxArrow(){
  const pts=[[318,122],[382,122],[382,218],[318,218],[318,122]];
  const n=numbers(),mag=Math.abs(n.flux);
  if(mag<.12)return txt(350,170,'磁通此刻过零','tiny','middle','正弦交变磁通经过零时方向即将反转。');
  const dir=n.fluxDir,op=clampN(.25+.65*mag,0,1);
  let s=poly(pts,CYAN,2.5,true,op);
  const arrows=dir>0?[[350,122,0],[382,170,Math.PI/2],[350,218,Math.PI],[318,170,-Math.PI/2]]:[[350,122,Math.PI],[318,170,-Math.PI/2],[350,218,0],[382,170,Math.PI/2]];
  for(const a of arrows)s+=head(a[0],a[1],a[2],CYAN,6);
  s+=txt(350,80,st.source==='ac'?'交变磁通 Φ':'恒定磁通 Φ','ts','middle','箭头表示铁芯中磁场回路的环绕方向，不表示粒子流动。');
  return s;
 }
 function transformerDrawing(n){
  let s=`<rect x="25" y="42" width="630" height="238" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(340,22,st.source==='ac'?'理想变压器实验台：电压比严格等于匝数比':'直流辨析：磁通不变化，副线圈无感应电动势','th');
  const c1=coil(300,st.n1,PUR,'left'),c2=coil(400,st.n2,ORANGE,'right');
  /* 线圈后半圈在铁芯后面，前半圈在铁芯前面；原、副回路用不同颜色区分。 */
  s+=c1.back+c2.back;
  s+=wire([[88,142],[88,70],[271,70],[271,c1.yTop]],PUR);
  s+=wire([[271,c1.yBot],[271,260],[88,260],[88,198]],PUR);
  s+=wire([[429,c2.yTop],[429,80],[590,80],[590,136]],ORANGE);
  s+=wire([[590,204],[590,224],[555,224]],ORANGE);
  s+=wire([[515,224],[429,224],[429,c2.yBot]],ORANGE);
  s+=`<path d="M300 105 H400 V235 H300 Z" fill="none" stroke="${CORE}" stroke-width="16" stroke-linejoin="round" opacity=".9" data-tip="闭合铁芯。实际铁芯常用绝缘硅钢片叠成，以减小涡流损耗。"/>`;
  s+=fluxArrow();
  s+=c1.front+c2.front;
  s+=sourceIcon()+resistorLoad()+switchIcon();
  s+=txt(350,39,'两线圈没有导线直接相连，能量经铁芯中的磁场传递','ts');
  s+=txt(250,110,'原线圈','tm','end')+txt(250,132,'n1 = '+st.n1+' 匝','ts','end')+txt(450,110,'副线圈','tm','start')+txt(450,132,'n2 = '+st.n2+' 匝','ts','start');
  s+=txt(180,184,'U1 = '+xf(n.U1)+' V','ts','middle','原线圈输入电压。理想模型中电源电压全部加在原线圈两端。');
  s+=txt(510,184,'U2 = '+xf(n.U2)+' V','ts','middle','副线圈输出电压。空载时仍有感应电压，但没有输出电流。');
  return s;
 }
 function bar(x,y,w,frac,color,label,value){
  frac=clampN(frac,0,1);
  return`<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" fill="var(--track)"/><rect x="${x}" y="${y}" width="${w*frac}" height="12" rx="6" fill="${color}"/>${txt(x,y+21,label,'tiny','start')}${txt(x+w,y+21,value,'tiny','end')}`;
 }
 function analysisPanel(n){
  let s=`<rect x="25" y="302" width="392" height="120" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(221,319,st.source==='ac'?'定量关系与因果链':'直流下的真实含义','ts');
  if(st.source==='ac'){
   const eq1=`U2 = U1×n2/n1 = ${xf(st.U1)}×${st.n2}/${st.n1} = ${xf(n.U2)} V`;
   const eq2=st.load?`I2 = U2/R = ${xf(n.U2)}/${xf(st.R)} = ${xf(n.I2)} A`:'空载：I2 = 0 A（U2 仍存在）';
   const eq3=`P2 = U2·I2 = ${xf(n.P2)} W  →  P1 = P2`;
   const eq4=`I1 = P1/U1 = ${xf(n.I1)} A`;
   s+=txt(42,344,eq1,'tm','start')+txt(42,365,eq2,'tm','start')+txt(42,386,eq3,'tm','start')+txt(42,405,eq4,'ts','start');
  }else{
   s+=txt(42,344,'恒定电流 → 磁通恒定 → ΔΦ/Δt = 0','tm','start')+txt(42,366,'副线圈无感应电动势：U2 = 0 V，I2 = 0 A','tm','start')+txt(42,388,'原线圈仍会因铜线电阻发热（本模型取 2 Ω）','tm','start')+txt(42,407,'这不是把直流“变压成 0 V”，而是不能变压','ts','start');
  }
  s+=`<rect x="433" y="302" width="222" height="120" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(544,319,'能量传递','ts');
  if(st.source==='ac'){
   const scale=Math.max(n.P1,n.P2,1);
   s+=txt(449,338,'电能 → 磁场能 → 电能','tm','start');
   s+=bar(449,352,170,n.P1/scale,GREEN,'输入功率 P1',xf(n.P1)+' W');
   s+=bar(449,390,170,n.P2/scale,CYAN,'输出功率 P2',xf(n.P2)+' W');
  }else{
   s+=txt(449,338,'电源能量只变成线圈发热','tm','start');
   s+=bar(449,352,170,clampN(n.P1/12,0,1),RED,'原线圈发热功率',xf(n.P1)+' W');
   s+=bar(449,390,170,0,CYAN,'传递给负载',xf(n.P2)+' W');
  }
  return s;
 }
 function render(){
  const n=numbers();
  scene.innerHTML=transformerDrawing(n)+analysisPanel(n);
  const src=st.source==='ac'?'交流':'直流';
  readout.innerHTML=metric('电源类型',src)+metric('输入电压 U1',xf(n.U1)+' V')+metric('匝数比 n1:n2',st.n1+' : '+st.n2)+metric('输出电压 U2',xf(n.U2)+' V')+metric('电压比 U1/U2',n.ratioV==null?'无输出':xf(n.ratioV))+metric('变压器类型',n.kind)+metric('副线圈电流 I2',xf(n.I2)+' A')+metric('输出功率 P2',xf(n.P2)+' W')+metric(st.source==='ac'?'原线圈电流 I1':'原线圈恒定电流',xf(n.I1)+' A')+metric(st.source==='ac'?'输入功率 P1':'原线圈发热功率',xf(n.P1)+' W');
  syncControls();
 }
 function syncControls(){
  $('trOU1').textContent=xf(st.U1)+' V';
  $('trON1').textContent=st.n1+' 匝';
  $('trON2').textContent=st.n2+' 匝';
  $('trOR').textContent=xf(st.R)+' Ω';
  $('trLoad').textContent=st.load?'断开负载':'接通负载';
  $('trPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
 }
 function loop(ts){
  if(st.last==null)st.last=ts;
  const dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;
  if(!document.hidden&&st.playing){st.ph=(st.ph+dt/5)%1;render()}
  requestAnimationFrame(loop);
 }
 document.querySelectorAll('[data-trsource]').forEach(b=>b.onclick=()=>{
  st.source=b.dataset.trsource;
  document.querySelectorAll('[data-trsource]').forEach(q=>q.classList.toggle('on',q===b));
  render();
 });
 $('trU1').addEventListener('input',()=>{st.U1=val('trU1');render()});
 $('trN1').addEventListener('input',()=>{st.n1=val('trN1');render()});
 $('trN2').addEventListener('input',()=>{st.n2=val('trN2');render()});
 $('trR').addEventListener('input',()=>{st.R=val('trR');render()});
 $('trLoad').onclick=()=>{st.load=!st.load;render()};
 $('trPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 function resetAll(){
  Object.assign(st,{source:'ac',U1:6,n1:240,n2:120,R:30,load:true,ph:0,playing:true});
  $('trU1').value='6';$('trN1').value='240';$('trN2').value='120';$('trR').value='30';
  document.querySelectorAll('[data-trsource]').forEach(q=>q.classList.toggle('on',q.dataset.trsource==='ac'));
  render();
 }
 $('trReset').onclick=resetAll;
 window.transformerData=function(){
  const n=numbers();
  return{source:st.source,U1:st.U1,n1:st.n1,n2:st.n2,R:st.R,load:st.load,ph:st.ph,U2:n.U2,I1:n.I1,I2:n.I2,P1:n.P1,P2:n.P2,ratioN:n.ratioN,ratioV:n.ratioV,kind:n.kind,flux:n.flux,copper:n.copper,idealVoltageExact:st.source==='ac'?st.U1*st.n2/st.n1:0,powerBalanced:st.source==='ac'?Math.abs(n.P1-n.P2)<1e-12:n.P2===0};
 };
 render();requestAnimationFrame(loop);
}

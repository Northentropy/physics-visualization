/* 电磁波的发现及应用实验台：电磁波谱 + E/B/v 三维方向。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='spectrum',lamExact=null;
 const RED='#dc2626',BLUE='#2563eb',GREEN='#059669',PURPLE='#7c3aed',ORANGE='#f97316',GRAY='#64748b';
 const C=3e8,LOGC=Math.log10(C);
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,tip='',dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>`;
 }
 function line(x1,y1,x2,y2,color,width,tip='',dash=false,op=1){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function supNum(n){
  const m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return String(n).split('').map(ch=>m[ch]||ch).join('');
 }
 function sci(v,unit,digits=3){
  if(!Number.isFinite(v)||v===0)return`0 ${unit}`;
  const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
  return`${xf(+m.toPrecision(digits))}×10${supNum(e)} ${unit}`;
 }
 function lambdaText(l){
  if(l>=1)return`${xf(l)} m`;
  if(l>=1e-3)return`${xf(l*1e3)} mm`;
  if(l>=1e-6)return`${xf(l*1e6)} μm`;
  if(l>=1e-9)return`${xf(l*1e9)} nm`;
  return sci(l,'m');
 }
 function freqText(f){
  let easy;
  if(f>=1e15*(1-1e-9))easy=sci(f,'Hz');
  else if(f>=1e12)easy=`${xf(f/1e12)} THz`;
  else if(f>=1e9)easy=`${xf(f/1e9)} GHz`;
  else if(f>=1e6)easy=`${xf(f/1e6)} MHz`;
  else if(f>=1e3)easy=`${xf(f/1e3)} kHz`;
  else easy=`${xf(f)} Hz`;
  return easy.includes('×10')?easy:`${easy}（${sci(f,'Hz')}）`;
 }
 const bands=[
  {name:'无线电波',a:2,b:-3,color:'#64748b',app:'广播、电视、卫星通信'},
  {name:'红外线',a:-3,b:-6.155,color:'#f97316',app:'加热理疗'},
  {name:'可见光',a:-6.155,b:-6.398,color:'#eab308',app:'看见世界、通信'},
  {name:'紫外线',a:-6.398,b:-8,color:'#8b5cf6',app:'消毒'},
  {name:'X射线',a:-8,b:-10,color:'#0ea5e9',app:'诊断病情'},
  {name:'γ射线',a:-10,b:-12,color:'#dc2626',app:'摧毁病变细胞'}
 ];
 function bandFor(l){
  const p=Math.log10(l);
  if(p>=-3)return bands[0];
  if(p>=-6.155)return bands[1];
  if(p>=-6.398)return bands[2];
  if(p>=-8)return bands[3];
  if(p>=-10)return bands[4];
  return bands[5];
 }
 function waveValues(){
  const pe=lamExact??val('ewLamExp');return{pe,pf:val('ewFreqExp'),lambda:Math.pow(10,pe),freq:C/Math.pow(10,pe)};
 }
 function drawSpectrum(){
  const v=waveValues(),band=bandFor(v.lambda),x0=55,x1=625,w=x1-x0,y0=74,compact=window.innerWidth<480;
  const xp=p=>x0+(2-p)/14*w;
  let s=txt(340,24,'电磁波谱：横轴按波长数量级均匀排列','th','middle','相邻标注相差 100 倍，中间小刻度相差 10 倍；向右波长变短、频率变高。');
  bands.forEach((bd,i)=>{
   const xa=xp(bd.a),xb=xp(bd.b),xx=Math.min(xa,xb),ww=Math.abs(xb-xa);
   const active=bd.name===band.name;
   s+=`<rect x="${xx}" y="${y0}" width="${Math.max(3,ww)}" height="38" rx="3" fill="${bd.color}" opacity="${active?.48:.18}" stroke="${bd.color}" stroke-width="${active?2.4:1.1}" data-tip="${esc(bd.name+'：'+bd.app+'；波段边界只是教学近似。')}"/>`;
   const cxm=xx+ww/2;
   if(bd.name==='可见光'){
    s+=line(cxm,y0+38,cxm,y0+48,bd.color,1.5,'可见光区域的引线。');
    s+=txt(cxm,y0+58,'可见光','tiny','middle','可见光只是电磁波谱中很窄的一段。');
   }else s+=txt(cxm,y0+19,bd.name,'tiny','middle',bd.name+'：'+bd.app);
   const ay=i%2?169:151;
   if(!compact)s+=txt(cxm,ay,bd.app,'tiny','middle','典型应用：'+bd.app);
  });
  s+=line(x0,205,x1,205,GRAY,1.4,'波长对数坐标轴。');
  for(let p=2;p>=-12;p--){
   const x=xp(p),major=p%2===0;
   s+=line(x,205,x,major?218:213,GRAY,major?1.5:.8,'10 的 '+p+' 次方米处。');
   if(major)s+=txt(x,234,'10'+supNum(p),'tiny','middle','相邻标注相差两个数量级；中间小刻度相差一个数量级。');
  }
  s+=txt(x0,190,'波长/m','tiny','start','单位是米，横轴取常用对数。');
  s+=txt(x1-4,194,'向右：波长变短，频率变高','tiny','end','因 c=λf 且 c 固定，向右波长变短、频率变高。');
  const mx=xp(v.pe);
  s+=`<path d="M${mx-8} 50 L${mx+8} 50 L${mx} 63 Z" fill="${band.color}" data-tip="${esc('当前波长位置')}"/>`;
  s+=line(mx,63,mx,224,band.color,2.5,'当前波长位置。拖动滑块可移动这条线。');
  s+=txt(clampN(mx,105,575),34,`当前：${band.name}`,'th','middle','读数区给出波长、频率和典型应用。');
  s+=txt(340,283,`c = λf：${sci(v.lambda,'m')} × ${sci(v.freq,'Hz')} ≈ 3×10⁸ m/s`,'th','middle','同一电磁波的波长和频率乘积等于真空中的传播速度。');
  s+=txt(340,314,compact?'波段应用见下方读数；分段为教学近似':'教学近似：无线电波 ≥1 mm；红外线约 0.7 μm～1 mm；可见光约 400～700 nm；更短依次为紫外线、X射线、γ射线','tiny','middle','实际波段边界有交叠，本页只用于高中教学中的顺序和数量级判断。');
  s+=txt(340,344,'顺序：无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线','tm','middle','按波长从长到短排列；换成频率则顺序相反。');
  scene.innerHTML=s;
  readout.innerHTML=metric('波长 λ',lambdaText(v.lambda)+(lambdaText(v.lambda).includes('×10')?'':`（${sci(v.lambda,'m')}）`))+metric('频率 f',freqText(v.freq))+metric('波段',band.name)+metric('典型应用',band.app)+metric('核对 c=λf',sci(v.lambda,'m')+' × '+sci(v.freq,'Hz')+' ≈ 3×10⁸ m/s')+metric('顺序提醒','波长向右变短，频率向右变高');
 }
 function drawWave(){
  const pos=val('ewPos'),time=val('ewPhase'),x0=100,x1=580,w=x1-x0,cy=205,amp=54;
  const phase=x=>2*Math.PI*(x-time),ampAt=x=>Math.sin(phase(x));
  const zmap=(x,z)=>[x+z*.62,cy+z*.36];
  let ep=[],bp=[];
  for(let i=0;i<=120;i++){
   const q=i/120,x=x0+w*q,v=amp*ampAt(q);
   ep.push([x,cy-v]);
   bp.push(zmap(x,v));
  }
  const path=pts=>'M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
  let s=txt(340,24,'平面电磁波：E、B、传播方向 v 三者两两垂直','th','middle','红色为 E，蓝色为 B；蓝色斜向是垂直纸面方向的透视画法。');
  s+=line(x0,cy,x1,cy,GRAY,1.2,'传播方向轴线。');
  s+=`<path d="${path(ep)}" fill="none" stroke="${RED}" stroke-width="3.3" stroke-linecap="round" data-tip="${esc('红色曲线：电场 E 随位置的变化。')}"/>`;
  s+=`<path d="${path(bp)}" fill="none" stroke="${BLUE}" stroke-width="3.3" stroke-linecap="round" data-tip="${esc('蓝色曲线：磁场 B 随位置的变化。斜向表示垂直纸面的方向。')}"/>`;
  s+=arrow(x1-78,92,x1-8,92,GREEN,4,'电磁波传播方向。');
  s+=txt(x1-4,92,'v','th','start','传播方向始终向右。');
  s+=txt(x1,126,'红色：电场 E','ts','end','E 沿竖直方向振动。');
  s+=txt(x1,148,'蓝色：磁场 B','ts','end','B 沿垂直纸面的方向振动，图中斜画。');
  const xm=x0+w*pos,v=ampAt(pos),base=[xm,cy],eend=[xm,cy-amp*v],bend=zmap(xm,amp*v);
  s+=line(xm,105,xm,315,PURPLE,1.5,'紫色虚线是当前观察位置 x/λ。',true,.75);
  s+=`<circle cx="${xm}" cy="${cy}" r="5" fill="${PURPLE}" data-tip="${esc('当前观察位置')}"/>`;
  if(Math.abs(v)>.04){
   s+=arrow(base[0],base[1],eend[0],eend[1],RED,4.2,'当前位置的电场 E。');
   s+=arrow(base[0],base[1],bend[0],bend[1],BLUE,4.2,'当前位置的磁场 B。');
   s+=txt(eend[0]+10,eend[1]+(v>0?-2:2),'E','th','start','电场箭头。');
   s+=txt(bend[0]+9,bend[1]+(v>0?10:-8),'B','th','start','磁场箭头。');
  }else{
   s+=txt(xm+10,cy-8,'此刻此处 E、B 同时过零','tm','start','平面简谐电磁波中 E 和 B 同相变化。');
  }
  const ox=95,oy=355;
  s+=arrow(ox,oy,ox+62,oy,GREEN,2.8,'x：传播方向。')+arrow(ox,oy,ox,oy-48,RED,2.8,'E 方向轴。')+arrow(ox,oy,ox+34,oy+20,BLUE,2.8,'B 方向轴，斜画垂直纸面方向。');
  s+=txt(ox+68,oy,'v','tiny','start','传播方向。')+txt(ox-8,oy-50,'E','tiny','end','电场方向轴。')+txt(ox+38,oy+28,'B','tiny','start','磁场方向轴。');
  s+=txt(340,352,'紫色虚线固定在当前 x/λ；改变相位相当于让时间前进','ts','middle','波形向右移动，但 E、B、v 的垂直关系不变。');
  s+=txt(340,382,'在真空中平面电磁波的传播方向由 E×B 给出；本图取 E 向上、B 向外时波向右传播','tiny','middle','这里的“向外”用斜向右下的透视轴表示。');
  scene.innerHTML=s;
  const state=Math.abs(v)<=.04?'E、B 同时接近零':v>0?'E 向上，B 为正方向（垂直纸面向外，图中斜向右下）':'E 向下，B 反向（垂直纸面向内，图中斜向左上）';
  readout.innerHTML=metric('观察位置 x/λ',pos.toFixed(2))+metric('相位 t/T',time.toFixed(2))+metric('当前场状态',state)+metric('E ⟂ v','始终成立')+metric('B ⟂ v','始终成立')+metric('E ⟂ B','始终成立')+metric('传播方向','始终向右')+metric('同步关系','E 与 B 同相：同时最大、同时为零、同时反向');
 }
 function syncOutputs(){
  const v=waveValues();
  $('ewOLamE').textContent=v.pe.toFixed(2);
  $('ewOFreqE').textContent=(LOGC-v.pe).toFixed(2);
  $('ewOPos').textContent=val('ewPos').toFixed(2);
  $('ewOPhase').textContent=val('ewPhase').toFixed(2);
 }
 function update(){
  $('spectrumControls').style.display=mode==='spectrum'?'grid':'none';
  $('waveControls').style.display=mode==='wave'?'grid':'none';
  syncOutputs();
  if(mode==='spectrum')drawSpectrum();else drawWave();
 }
 document.querySelectorAll('[data-ewmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.ewmode;document.querySelectorAll('[data-ewmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 $('ewLamExp')?.addEventListener('input',()=>{
  lamExact=null;
  const p=val('ewLamExp');
  $('ewFreqExp').value=LOGC-p;
  update();
 });
 $('ewFreqExp')?.addEventListener('input',()=>{
  const f=val('ewFreqExp');
  lamExact=LOGC-f;
  $('ewLamExp').value=lamExact;
  update();
 });
 $('ewPos')?.addEventListener('input',update);
 $('ewPhase')?.addEventListener('input',update);
 update();
}

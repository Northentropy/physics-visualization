/* 氢原子能级跃迁实验台：En=−13.6/n² eV，跃迁光子 hν=|En−Em|，λ=hc/ΔE。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 const H=6.62607015e-34,C=2.99792458e8,EV=1.602176634e-19;
 const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',GREEN='#059669',GRAY='#64748b';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹').replace(/\./g,'·');
 function sci(v,d=3){
  if(!Number.isFinite(v)||v===0)return'0';
  const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
  return`${m.toFixed(d)}×10${sup(e)}`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;
  return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+head(x2,y2,Math.atan2(dy,dx),color,7);
 }
 function wavePath(x,y,len,amp,nw,phase=0){
  const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-amp*Math.sin(2*Math.PI*(i/80*nw)-phase);pts.push([xx,yy])}
  return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
 }
 function waveColor(lamNm){
  if(lamNm<380)return PUR;
  if(lamNm<450)return '#6366f1';
  if(lamNm<495)return CYAN;
  if(lamNm<570)return GREEN;
  if(lamNm<590)return YELLOW;
  if(lamNm<620)return ORANGE;
  if(lamNm<780)return RED;
  return GRAY;/* 红外不可见，用灰色示意 */
 }
 const EN=n=>-13.6/(n*n);
 const SERIES={1:['赖曼系','紫外区'],2:['巴耳末系','可见光区'],3:['帕邢系','红外区'],4:['布喇开系','红外区'],5:['普方系','红外区']};
 /* 跃迁动画状态 */
 let anim=null; /* {t0, fromY, toY, dir} */
 function levelY(E){return 350-(E+13.6)/13.6*290} /* E=-13.6→350, E=0→60 */
 function params(){
  let hi=val('hxHi'),lo=val('hxLo');
  if(hi<=lo){ /* 保证高>低 */ const t=hi;hi=Math.max(lo+1,t); }
  const dir=$('hxDir')?.value||'emission';
  return{hi,lo,dir,emission:dir==='emission'};
 }
 function draw(){
  const p=params();
  const eHi=EN(p.hi),eLo=EN(p.lo); /* p.hi>p.lo → eHi>eLo（能量更高、位置更靠上） */
  const dE=eHi-eLo, photonJ=dE*EV, nu=photonJ/H, lam=C/nu*1e9;
  const series=SERIES[p.lo]||SERIES[1]; /* 谱线系由较低能级决定 */
  const col=waveColor(lam);
  const x0=70,x1=340,bottom=352,top=64;
  let s=txt(340,22,'氢原子能级图：电子跃迁时放出或吸收光子','th','middle','能级按 En=−13.6/n² eV 计算；垂直位置按能量比例。');
  /* E=0 轴 */
  s+=line(x0,levelY(0),x1,levelY(0),GRAY,1.5,true,.7,'E=0 为电离极限')+txt(x1+8,levelY(0),'0 eV','tiny','start');
  const cols={1:ORANGE,2:GREEN,3:CYAN,4:BLUE,5:PUR,6:'#8b5cf6'};
  for(let n=1;n<=6;n++){
   const E=EN(n),yy=levelY(E);
   s+=line(x0,yy,x1,yy,cols[n],3.6,false,.92,`n=${n}，E=${xf(E)} eV`);
   s+=txt(x0-10,yy,`n=${n}`,'th','end')+txt(x1+8,yy,`${xf(E)} eV`,'tiny','start');
  }
  /* 跃迁箭头：发射从 n_hi 向下到 n_lo；吸收从 n_lo 向上到 n_hi */
  const yHi=levelY(eHi),yLo=levelY(eLo),xm=205;
  const arrowCol=p.emission?ORANGE:PUR;
  if(p.emission)s+=arrow(xm,yHi,xm,yLo,arrowCol,4.2,false,'高能级向低能级跃迁，放出光子');
  else s+=arrow(xm,yLo,xm,yHi,arrowCol,4.2,false,'低能级向高能级跃迁，吸收光子');
  /* 光子波纹 */
  const wphase=(anim?((performance.now()-anim.t0)/900):0);
  const waveA=clampN(wphase*1.4,0,1);
  if(waveA>0.02){
   const wy=(yHi+yLo)/2,wx1=p.emission?xm+34:76,wx2=p.emission?392:xm-34;
   const nW=Math.max(2,Math.round((lam<200?8:lam<400?6:4)));
   s+=`<path d="${wavePath(wx1,wy,wx2-wx1,7,nW,0)}" fill="none" stroke="${col}" stroke-width="2.8" opacity="${waveA}" data-tip="${esc('光子用波纹表示，颜色按波长示意。')}"/>`+head(wx2,wy,0,col,8);
   s+=txt(p.emission?wx2+10:wx1-10,wy,p.emission?'放出光子':'吸收光子','th',p.emission?'start':'end');
  }
  /* 电子圆点：沿跃迁方向移动；发射 n_hi→n_lo，吸收 n_lo→n_hi */
  let ey;
  if(anim){
   const t=clampN((performance.now()-anim.t0)/900,0,1);
   const e=1-Math.pow(1-t,3);
   ey=anim.fromY+(anim.toY-anim.fromY)*e;
   if(t>=1){const ty=anim.toY;anim=null;ey=ty;}
  }else ey=p.emission?yHi:yLo;
  s+=`<circle cx="${xm}" cy="${ey}" r="8" fill="${arrowCol}" stroke="var(--surface)" stroke-width="1.6" data-tip="${esc('电子（示意）：跃迁前在初始能级，跃迁后在另一能级。')}"/>`;
  /* 右侧信息 */
  const bx=420,bw=240;
  s+=`<rect x="${bx}" y="60" width="${bw}" height="290" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(bx+bw/2,88,'本次跃迁','th');
  s+=txt(bx+bw/2,120,`${p.lo} → ${p.hi}`,'tm');
  s+=txt(bx+bw/2,150,`方向：${p.emission?'放出':'吸收'}光子（${p.emission?p.hi+'→'+p.lo:p.lo+'→'+p.hi}）`,'tm');
  s+=txt(bx+bw/2,186,`ΔE = ${xf(dE)} eV`,'th');
  s+=txt(bx+bw/2,218,`λ ≈ ${xf(lam)} nm`,'th');
  s+=txt(bx+bw/2,254,`波段：${lam<380?'紫外':lam>780?'红外':'可见光'}`,'tm');
  s+=txt(bx+bw/2,290,`谱线系：${series[0]}（${series[1]}）`,'tm');
  /* 波长色条 */
  s+=`<rect x="${bx+20}" y="312" width="${bw-40}" height="16" rx="8" fill="${col}" opacity=".9" data-tip="${esc('颜色按波长示意，不代表真实光谱强度。')}"/>`;
  s+=txt(bx+bw/2,348,'波长对应颜色示意','tiny');
  /* 底部：巴耳末系参考条（低能级 n=2 时详细列） */
  if(p.lo===2){
   s+=txt(205,398,'巴耳末系各谱线（低能级 n=2）：','tm','middle','从高能级向 n=2 跃迁的谱线组。');
   for(let n=3;n<=7;n++){
    const e1=EN(n)-EN(2),l=C/(e1*EV/H)*1e9;
    const lx=90+(n-3)*55;
    s+=`<rect x="${lx-8}" y="408" width="16" height="14" rx="3" fill="${waveColor(l)}" data-tip="${esc('n='+n+'→2：λ≈'+l.toFixed(0)+' nm')}"/>`;
    s+=txt(lx,428,'H'+String.fromCharCode(945+n-3),'tiny');
   }
  }else{
   s+=txt(205,414,`本次跃迁的低能级为 n=${p.lo} → 属于 ${series[0]}（${series[1]}）`,'tm','middle','不同低能级对应不同谱线系。');
  }
  scene.innerHTML=s;
  const trans=p.emission?`${p.hi}→${p.lo}`:`${p.lo}→${p.hi}`;
  readout.innerHTML=metric('跃迁',trans)+metric('方向',p.emission?'放出光子':'吸收光子')+metric('光子能量 ΔE',xf(dE)+' eV')+metric('频率 ν',sci(nu)+' Hz')+metric('波长 λ',xf(lam)+' nm')+metric('波段',lam<380?'紫外':lam>780?'红外':'可见光')+metric('谱线系',series[0]+'（'+series[1]+'）');
 }
 function fire(){
  const p=params();
  const startE=p.emission?p.hi:p.lo, endE=p.emission?p.lo:p.hi;
  anim={t0:performance.now(),fromY:levelY(EN(startE)),toY:levelY(EN(endE))};
  const loop=()=>{draw();if(anim)requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
 }
 function updateLabels(){
  $('hxOHi').textContent='n = '+val('hxHi');
  $('hxOLo').textContent='n = '+val('hxLo');
  $('hxODir').textContent=$('hxDir')?.value==='emission'?'放出光子':'吸收光子';
  /* 低能级选项不能 ≥ 高能级：动态裁剪 */
  const hi=val('hxHi');
  [...$('hxLo').options].forEach(o=>{o.disabled=+o.value>=hi});
  if(val('hxLo')>=hi){$('hxLo').value=String(hi-1);}
  draw();
 }
 document.querySelectorAll('.explorer select').forEach(el=>el.addEventListener('change',updateLabels));
 const f=$('hxFire');if(f)f.onclick=fire;
 updateLabels();
}

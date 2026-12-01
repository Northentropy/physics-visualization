/* 能量量子化实验台：黑体辐射曲线、光子能量、氢原子能级跃迁。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='blackbody';
 const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',BLUE='#2563eb',CYAN='#0891b2',PURPLE='#7c3aed',GREEN='#059669',GRAY='#64748b';
 const H=6.62607015e-34,EV=1.602176634e-19,C=2.99792458e8,WIEN=2.898e-3,C2=0.01438776877;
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
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,dash=false,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function wavePath(x,y,len,amp,nw,phase=0){
  const pts=[];for(let i=0;i<=90;i++){const xx=x+len*i/90,yy=y-amp*Math.sin(2*Math.PI*(i/90*nw)-phase);pts.push([xx,yy])}
  return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
 }
 function planckPeakNorm(lam,T){
  const xm=4.9651142317,x=C2/(lam*T);
  return Math.pow(x/xm,5)*(Math.exp(xm)-1)/(Math.exp(x)-1);
 }
 function rayleighScaled(lam,T){
  const xm=4.9651142317,x=C2/(lam*T);
  return Math.pow(x,4)*(Math.exp(xm)-1)/Math.pow(xm,5);
 }
 function heatColor(T){
  if(T<3600)return'#d53c16';
  if(T<4700)return'#f97316';
  if(T<6200)return'#f6bd45';
  return'#f4f7ff';
 }
 function bandOf(lamUm){
  if(lamUm<.38)return'峰值在紫外附近';
  if(lamUm<=.78)return'峰值在可见光范围';
  return'峰值在红外范围';
 }
 function plotFrame(x,y,w,h){
  let s=line(x,y,x,y-h,GRAY,1.4)+line(x,y,x+w,y,GRAY,1.4)+head(x,y-h,-Math.PI/2,GRAY,7)+head(x+w,y,0,GRAY,7);
  s+=txt(x+w/2,y+36,'波长 λ / μm（向右为长波）','ts','middle','横轴是线性波长刻度。');
  s+=`<text class="ts" x="0" y="0" transform="translate(${x-42} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central" data-tip="${esc('纵轴是以 10 为底的对数刻度，相邻横线相差 10 倍。')}">相对强度（对数）</text>`;
  return s;
 }
 function drawBlackbody(){
  const T=val('qzT'),showC=$('qzClassical')?.checked;
  const x=78,y=348,w=540,h=250,xmin=.2,xmax=3,ymin=-2,ymax=3;
  const X=lam=>x+(lam-xmin)/(xmax-xmin)*w;
  const Y=v=>{const lv=clampN(Math.log10(Math.max(1e-9,v)),ymin,ymax);return y-(lv-ymin)/(ymax-ymin)*h};
  let s=txt(340,23,'黑体辐射曲线：温度改变峰的位置，经典理论在短波端失效','th','middle','曲线形状按普朗克黑体辐射公式与瑞利—金斯经典结果计算；纵轴为对数刻度。');
  s+=plotFrame(x,y,w,h);
  const ticks=[['⁻²',-2],['⁻¹',-1],['⁰',0],['¹',1],['²',2],['³',3]];
  for(const [lab,z] of ticks){
   const yy=y-(z-ymin)/(ymax-ymin)*h;
   s+=line(x,yy,x+w,yy,GRAY,.7,true,.28)+txt(x-7,yy,'10'+lab,'tiny','end');
  }
  for(const lam of [.5,1,1.5,2,2.5]){
   const xx=X(lam);s+=line(xx,y,xx,y+5,GRAY,1)+txt(xx,y+17,String(lam),'tiny');
  }
  const pathFor=fn=>{
   const parts=[];let cur=[];
   for(let i=0;i<=240;i++){
    const lum=xmin+(xmax-xmin)*i/240,lam=lum*1e-6,v=fn(lam),lv=Math.log10(Math.max(1e-12,v));
    if(Number.isFinite(lv)&&lv>=ymin&&lv<=ymax)cur.push([X(lum),Y(v)]);
    else if(cur.length){if(cur.length>1)parts.push(cur);cur=[]}
   }
   if(cur.length>1)parts.push(cur);
   return parts.map(pts=>`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`).join(' ');
  };
  if(showC){
   s+=`<path d="${pathFor(lam=>rayleighScaled(lam,T))}" fill="none" stroke="${PURPLE}" stroke-width="3" stroke-dasharray="8 6" data-tip="${esc('经典电磁理论曲线在足够长波极限趋近实验；随波长变短持续增大，紫外端发散。本图只比较形状。')}"/>`;
  }
  s+=`<path d="${pathFor(lam=>planckPeakNorm(lam,T))}" fill="none" stroke="${ORANGE}" stroke-width="3.5" stroke-linecap="round" data-tip="${esc('实验与普朗克公式相符的黑体辐射曲线，峰值归一为 1。')}"/>`;
  const lp=WIEN/T*1e6,xx=X(lp);
  s+=line(xx,y,xx,y-h,GREEN,2,true,.95,'绿色虚线标出峰值波长 λmax。');
  s+=txt(clampN(xx+8,x+30,x+w-48),y-h+13,'峰值 λmax','th','start','温度升高时，这条线向左（短波方向）移动。');
  s+=`<rect x="${x+w-174}" y="${y-h+10}" width="168" height="50" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=line(x+w-158,y-h+27,x+w-126,y-h+27,ORANGE,3)+txt(x+w-118,y-h+27,'实验/普朗克','tiny','start');
  if(showC)s+=line(x+w-158,y-h+45,x+w-126,y-h+45,PURPLE,3,true)+txt(x+w-118,y-h+45,'经典理论','tiny','start');
  s+=`<circle cx="55" cy="61" r="24" fill="${heatColor(T)}" stroke="var(--border-strong)" data-tip="${esc('黑体颜色只是定性示意。')}"/>`;
  s+=txt(94,61,'黑体颜色示意','ts','start','真实颜色还受亮度和人眼响应影响。');
  s+=txt(x+8,y+55,'紫外端在左侧；经典虚线冲出画布表示发散','tiny','start','对数纵轴已经压缩很大数值，经典曲线仍会超出画布。');
  scene.innerHTML=s;
  const powerRatio=Math.pow(T/3000,4);
  readout.innerHTML=metric('温度 T',Math.round(T)+' K')+metric('峰值波长 λmax=b/T',lp.toFixed(3)+' μm')+metric('峰值所在波段',bandOf(lp))+metric('同面积黑体总辐射功率相对 3000 K',powerRatio.toFixed(2)+' 倍')+metric('升温时的强度变化','各波长辐射强度都增加')+metric('温度升高时峰值移动','向短波（图左）')+metric('经典理论短波端','发散，不符合实验');
 }
 function drawPhoton(){
  const lg=val('qzLogNu'),n=Math.round(val('qzN')),nu=Math.pow(10,lg),one=H*nu,total=one*n,ev=one/EV;
  const nw=2+(lg-13)/(15.5-13)*8;
  let s=txt(340,23,'频率越高，一个光子的能量 hν 越大；光子个数只能取整数','th','middle','滑块是频率的指数，便于覆盖很宽的频率范围。');
  s+=txt(88,67,'光波示意','ts','start','波形密度只表示频率高低，不代表振幅决定光子能量。');
  s+=`<path d="${wavePath(82,112,500,28,nw,0)}" fill="none" stroke="${lg>14.55?PURPLE:CYAN}" stroke-width="3.2" stroke-linecap="round" data-tip="${esc('频率越高，同样长度内波形越密。')}"/>`;
  s+=txt(604,112,'ν','th','start','频率');
  for(let i=0;i<n;i++){
   const xx=104+i*(452/Math.max(1,10-1));
   s+=`<circle cx="${xx}" cy="188" r="10" fill="${ORANGE}" stroke="var(--border-strong)" data-tip="${esc('一个圆点表示一个光子。')}"/>`;
  }
  s+=txt(340,218,`n = ${n} 个光子`,'th','middle','光子个数只能取整数。');
  const x0=95,x1=585,yb=292;
  const emin=H*Math.pow(10,13),emax=H*Math.pow(10,15.5);
  const pos=x0+(Math.log10(one/emin)/Math.log10(emax/emin))*(x1-x0);
  s+=line(x0,yb,x1,yb,GRAY,5)+arrow(x0,yb,x1,yb,GRAY,2,false,'单个光子能量的对数标尺。');
  for(const p of [13,14,15]){
   const xx=x0+(p-13)/(15.5-13)*(x1-x0);
   s+=line(xx,yb-7,xx,yb+7,GRAY,1.3)+txt(xx,yb+24,'10'+sup(p)+' Hz','tiny','middle','频率数量级标记。');
  }
  s+=line(pos,yb-16,pos,yb+16,ORANGE,4,'当前频率对应的位置。')+txt(pos,yb-25,'当前 ν','ts','middle');
  s+=txt(340,350,`单个光子：E = hν = ${sci(one)} J ≈ ${xf(ev)} eV`,'th','middle','1 eV=1.602176634×10⁻¹⁹ J。');
  s+=txt(340,377,`n 个光子总能量：nE = ${sci(total)} J`,'tm','middle','总能量是单个光子能量的整数倍。');
  s+=txt(340,405,'频率指数每增加 1，频率和单个光子能量都变为 10 倍','ts','middle','这是使用对数滑块时最重要的读数方法。');
  scene.innerHTML=s;
  readout.innerHTML=metric('频率 ν',sci(nu)+' Hz')+metric('单个光子能量 hν',sci(one)+' J')+metric('单个光子能量',xf(ev)+' eV')+metric('光子个数 n',n+' 个')+metric('总能量 n·hν',sci(total)+' J')+metric('关键区分','光强不只是单个光子能量');
 }
 function hydrogenE(n){return-13.6/(n*n)}
 function drawLevels(){
  const pair=($('qzPair')?.value||'3-2').split('-').map(Number),hiN=pair[0],loN=pair[1];
  const emission=($('qzDirection')?.value||'emission')==='emission';
  const eHi=hydrogenE(hiN),eLo=hydrogenE(loN),dE=eHi-eLo,ev=dE;
  const photonJ=ev*EV,nu=photonJ/H,lam=C/nu*1e9;
  const x0=170,x1=500,bottom=350,top=64;
  const Y=E=>bottom-(E+13.6)/13.6*(bottom-top);
  let s=txt(340,23,'氢原子能级例子：跃迁光子能量等于两个能级之差','th','middle','垂直位置按氢原子能级 En=-13.6/n² eV 的实际比例绘制。');
  const cols={1:GREEN,2:CYAN,3:BLUE,4:PURPLE};
  for(let n=1;n<=4;n++){
   const E=hydrogenE(n),yy=Y(E),lyy=yy+(n===3?8:0);
   s+=line(x0,yy,x1,yy,cols[n],4,false,.92,`n=${n} 能级，能量 ${xf(E)} eV。`);
   s+=txt(x0-12,lyy,`n=${n}`,'th','end')+txt(x1+12,lyy,`${xf(E)} eV`,'ts','start');
  }
  s+=line(x0,Y(0),x1,Y(0),GRAY,1.6,true,.7,'E=0 表示电离极限，本页不展开。')+txt(x1+12,Y(0)-9,'0 eV（电离）','tiny','start');
  const yh=Y(eHi),yl=Y(eLo),xm=340,midy=(yh+yl)/2,close=Math.abs(yl-yh)<30;
  if(emission){
   s+=arrow(xm,yh,xm,yl,ORANGE,4.5,false,'高能级向低能级跃迁，放出光子。');
   const wx=xm+34,wend=570;
   s+=`<path d="${wavePath(wx,midy,wend-wx,8,4,0)}" fill="none" stroke="${ORANGE}" stroke-width="2.8" data-tip="${esc('放出的光子用波纹表示，与竖直跃迁箭头区分。')}"/>${head(wend,midy,0,ORANGE,8)}`;
   s+=txt(wend+8,midy,'放出光子','th','start');
  }else{
   s+=arrow(xm,yl,xm,yh,PURPLE,4.5,false,'低能级向高能级跃迁，需要吸收光子。');
   const wx=70,wend=xm-34;
   s+=`<path d="${wavePath(wx,midy,wend-wx,8,4,0)}" fill="none" stroke="${PURPLE}" stroke-width="2.8" data-tip="${esc('被吸收的光子用波纹表示，与竖直跃迁箭头区分。')}"/>${head(wend,midy,0,PURPLE,8)}`;
   s+=txt(wx-8,midy,'吸收光子','th','end');
  }
  if(close)s+=txt(xm+14,yl+24,emission?'向下跃迁':'向上跃迁','th','start','高能级间距按实际能量比例绘制，因此 n=3 与 n=4 很接近；文字用于明确跃迁方向。');
  if(hiN===4&&loN===3){
   const zx=506,zy=205,zw=144,zh=118,y4=zy+30,y3=zy+76,zxm=zx+94;
   s+=`<rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="${esc('主图按氢原子真实能级比例绘制，n=3 与 n=4 很近；这里只把两条能级间距放大，方便看清跃迁方向。')}"/>`;
   s+=txt(zx+zw/2,zy+14,'n=3、4 局部放大','tiny','middle');
   s+=line(zx+20,y4,zx+zw-12,y4,cols[4],3.2,false,.95,'n=4 能级。')+txt(zx+14,y4,'n=4','tiny','end');
   s+=line(zx+20,y3,zx+zw-12,y3,cols[3],3.2,false,.95,'n=3 能级。')+txt(zx+14,y3,'n=3','tiny','end');
   s+=emission?arrow(zxm,y4,zxm,y3,ORANGE,3.8,false,'局部放大后的向下跃迁。'):arrow(zxm,y3,zxm,y4,PURPLE,3.8,false,'局部放大后的向上跃迁。');
   s+=txt(zx+zw/2,zy+zh-10,'仅放大间距','tiny','middle');
  }
  s+=`<circle cx="${xm}" cy="${emission?yh:yl}" r="8" fill="${emission?ORANGE:PURPLE}" data-tip="${esc('跃迁前原子所在能级。')}"/>`;
  s+=txt(70,392,`ΔE = E${hiN} − E${loN} = ${xf(ev)} eV`,'th','start','能量差取正值；吸收和放出同一个能级差。');
  s+=txt(610,392,`λ≈${xf(lam)} nm`,'tm','end','由 E=hc/λ 换算。');
  scene.innerHTML=s;
  const transitionText=emission?`${hiN}→${loN}`:`${loN}→${hiN}`;
  readout.innerHTML=metric('跃迁',transitionText)+metric('方向',emission?'放出光子':'吸收光子')+metric('光子能量 ΔE',xf(ev)+' eV')+metric('光子能量',sci(photonJ)+' J')+metric('频率 ν',sci(nu)+' Hz')+metric('波长 λ',xf(lam)+' nm')+metric('能级特点','只能取分立值');
 }
 function update(){
  $('qzBlackControls').style.display=mode==='blackbody'?'grid':'none';
  $('qzPhotonControls').style.display=mode==='photon'?'grid':'none';
  $('qzLevelControls').style.display=mode==='levels'?'grid':'none';
  $('qzOT').textContent=Math.round(val('qzT'))+' K';
  $('qzOC').textContent=$('qzClassical')?.checked?'显示':'隐藏';
  $('qzOLog').textContent=val('qzLogNu').toFixed(2);
  $('qzON').textContent=Math.round(val('qzN'))+' 个';
  $('qzOPair').textContent=($('qzPair')?.value||'3-2').replace('-','↔');
  $('qzODir').textContent=($('qzDirection')?.value||'emission')==='emission'?'放出光子':'吸收光子';
  if(mode==='blackbody')drawBlackbody();else if(mode==='photon')drawPhoton();else drawLevels();
 }
 document.querySelectorAll('[data-qzmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.qzmode;document.querySelectorAll('[data-qzmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input,.explorer select').forEach(el=>el.addEventListener('input',update));
 update();
}

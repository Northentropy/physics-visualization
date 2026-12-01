/* 光电效应实验台：频率、强度、金属、外加电压 → 光电管动画 + I-U 曲线 + 方程读数。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 const GRAY='#64748b',DARK='#1f2937',ORANGE='#f97316',CYAN='#0891b2',YELLOW='#eab308',PURPLE='#7c3aed',GREEN='#059669',RED='#dc2626',BLUE='#2563eb';
 const H_EV=4.135667696e-15; /* h，单位 eV·s */
 const METALS=[
  {name:'钨',W0:4.54,vc:10.95,col:'#94a3b8'},
  {name:'钙',W0:3.20,vc:7.73,col:'#f97316'},
  {name:'钠',W0:2.29,vc:5.53,col:'#eab308'},
  {name:'钾',W0:2.25,vc:5.44,col:'#a855f7'},
  {name:'铷',W0:2.13,vc:5.15,col:'#ef4444'}
 ];
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 function txt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,dash=false,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>`;
 }
 function wavePath(x,y,len,amp,nw,phase=0){
  const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-amp*Math.sin(2*Math.PI*(i/80*nw)-phase);pts.push([xx,yy])}
  return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
 }
 function xf(v){return v>=100?v.toFixed(0):v>=10?v.toFixed(1):v>=1?v.toFixed(2):v.toPrecision(2)}
 function draw(){
  const mi=Math.round(val('peMetal')),M=METALS[mi];
  const nu14=val('peNu'),Irel=val('peInt')/100,U=val('peU');
  const nu=nu14*1e14,hnu=H_EV*nu,W0=M.W0;
  const emittingPhotons=hnu>W0,emitting=emittingPhotons&&Irel>0;
  const ekMax=Math.max(0,hnu-W0),uc=ekMax; /* eV 数值上等于遏止电压 V */
  const Isat=emitting?Irel:0;
  const iModel=U2=>{
   if(!emitting||Isat<=0)return 0;
   if(U2>=0)return Isat;
   if(U2>-uc)return Isat*Math.pow((U2+uc)/uc,.7);
   return 0;
  };
  const Icur=iModel(U);
  /* ---- 上半部分：光电管示意 ---- */
  let s=txt(340,26,'光电效应实验台：频率决定单个光子能量，强度决定光子数目','th','middle','滑块数值按物理量真实计算。');
  s+=`<rect x="70" y="52" width="540" height="150" rx="20" fill="rgba(148,163,184,.08)" stroke="${GRAY}" stroke-width="2" data-tip="${esc('真空光电管示意。')}"/>`;
  const nw=2+nu14/12*7;
  for(let i=0;i<3;i++){
   const yy=96+i*36;
   s+=`<path d="${wavePath(84,yy,96,8,nw,i*.7)}" fill="none" stroke="${nu14>8?PURPLE:YELLOW}" stroke-width="2.8" data-tip="${esc('入射光：频率越高波形越密。')}"/>`;
   s+=arrow(184,yy,204,yy,nu14>8?PURPLE:YELLOW,2.6,false,'光照射阴极 K。');
  }
  s+=txt(120,140,'入射光','th','start','波形密度表示频率高低。');
  s+=line(212,84,212,182,DARK,6)+line(212,84,212,182,CYAN,2,true,.5,'阴极 K：受光照发射光电子。');
  s+=line(478,84,478,182,DARK,6)+line(478,84,478,182,CYAN,2,true,.5,'阳极 A：收集光电子。');
  s+=txt(212,196,'阴极 K','th')+txt(478,196,'阳极 A','th');
  /* 光电子 */
  const N=emitting?Math.round(Irel*10):0;
  const reach=Math.round(N*clampN(Icur/Math.max(Isat,1e-9),0,1));
  for(let i=0;i<N;i++){
   const yy=96+(i%3)*36+((i*7)%9)-4,xx=228+((i*53)%220);
   const goingRight=i<reach||(U>=0&&emitting);
   const col=i<reach?ORANGE:RED;
   s+=`<circle cx="${xx}" cy="${yy}" r="4.2" fill="${col}" opacity=".95" data-tip="${esc(goingRight?'到达阳极的光电子':'被反向电场挡回的光电子（示意）。')}"/>`;
   s+=arrow(xx-6,yy,xx+ (goingRight?16:-16),yy,col,1.8,false,'');
  }
  if(!emittingPhotons)s+=txt(345,140,'ν ≤ νc：光子能量 hν 不足以克服逸出功，无光电子','th','middle','频率低于截止频率时，光再强也没有光电流。');
  else if(!emitting)s+=txt(345,140,'ν > νc 但强度为 0：没有光子照射','th','middle','光强为零时自然没有光电子。');
  if(emitting&&uc>0&&Math.abs(U+uc)<.3)s+=txt(345,74,'接近遏止电压：只有最快的光电子能到达阳极','tm','middle','U 略高于 −Uc 时电流很小。');
  /* 外电路 */
  s+=line(212,206,212,232,GRAY,2.5)+line(212,232,478,232,GRAY,2.5)+line(478,232,478,206,GRAY,2.5);
  s+=line(300,232,316,232,GRAY,2.5)+line(334,228,334,236,GRAY,5)+line(352,232,420,232,GRAY,2.5);
  s+=txt(327,220,'U','th','middle','外加电压（可调、可换极）。');
  s+=`<circle cx="452" cy="232" r="13" fill="var(--surface1)" stroke="${GRAY}" stroke-width="2"/>${txt(452,232,'A','th','middle','电流表。')}`;
  s+=txt(345,252,'外电路：光电子在阳极被收集，形成光电流 I','ts');
  /* ---- 下半部分：I-U 曲线 ---- */
  const px=90,py=388,pw=480,ph=146,Umin=-3.2,Umax=1.0;
  const X=U2=>px+(U2-Umin)/(Umax-Umin)*pw,Y=I2=>py-I2*(ph-26);
  s+=line(px,py,px,py-ph,GRAY,1.4)+line(px,py,px+pw,py,GRAY,1.4)+head(px,py-ph,-Math.PI/2,GRAY,7)+head(px+pw,py,0,GRAY,7);
  s+=txt(px+pw/2,py+32,'电压 U','ts');
  s+=txt(px+pw+16,py+4,'→','th','start','横轴是外加电压 U，向右为正。');
  s+=`<text class="ts" x="0" y="0" transform="translate(${px-36} ${py-ph/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central" data-tip="${esc('纵轴是光电流 I（相对值，饱和电流=强度百分比）。')}">光电流 I</text>`;
  for(const gv of [0,.5,1]){const yy=Y(gv);s+=line(px,yy,px+pw,yy,GRAY,.6,true,.3)+txt(px-7,yy,String(gv),'tiny','end')}
  for(const gu of [-3,-2,-1,0,1]){const xx=X(gu);s+=line(xx,py,xx,py+5,GRAY,1)+txt(xx,py+17,String(gu),'tiny')}
  /* I-U 曲线 */
  const pts=[];
  for(let i=0;i<=160;i++){
   const U2=Umin+(Umax-Umin)*i/160;
   pts.push([X(U2),Y(clampN(iModel(U2),0,1.05))]);
  }
  s+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${ORANGE}" stroke-width="3.2" stroke-linecap="round" data-tip="${esc('I-U 特性曲线：U≤−Uc 时 I=0；−Uc<U<0 部分光电子到达；U≥0 饱和。')}"/>`;
  if(emitting&&uc<Umax-Umin){
   const xuc=X(-uc);
   s+=line(xuc,py,xuc,Y(.55),GREEN,1.8,true,.9)+txt(xuc,py+32,'−Uc','th','middle','使光电流为 0 的反向电压。');
  }
  /* 工作点 */
  const xu=X(clampN(U,Umin,Umax)),yu=Y(clampN(Icur,0,1.05));
  s+=`<circle cx="${xu}" cy="${yu}" r="7" fill="${RED}" stroke="var(--surface1)" stroke-width="2" data-tip="${esc('当前工作点：U='+U.toFixed(2)+' V，I='+Icur.toFixed(3)+'（相对）。')}"/>`;
  s+=txt(xu+10,clampN(yu-10,py-ph+14,py-8),'当前','tiny','start','');
  scene.innerHTML=s;
  const state=!emittingPhotons?'ν≤νc，不发生光电效应':(Irel<=0?'ν>νc 但强度为 0，无光子':'发生光电效应');
  readout.innerHTML=metric('金属',M.name+'（W₀='+M.W0.toFixed(2)+' eV）')+metric('截止频率 νc',M.vc.toFixed(2)+'×10¹⁴ Hz')+metric('入射频率 ν',nu14.toFixed(2)+'×10¹⁴ Hz')+metric('判定',state)+metric('单个光子能量 hν',hnu.toFixed(3)+' eV')+metric('Ekmax=hν−W0',ekMax.toFixed(3)+' eV')+metric('遏止电压 Uc',uc.toFixed(3)+' V')+metric('饱和电流（相对）',Isat.toFixed(2))+metric('当前 U / I',U.toFixed(2)+' V / '+Icur.toFixed(3))+metric('关键区分','频率管能量，强度管光子数');
 }
 $('peOM').textContent=METALS[Math.round(val('peMetal'))].name;
 $('peOnu').textContent=val('peNu').toFixed(2);
 $('peOI').textContent=Math.round(val('peInt'))+'%';
 $('peOU').textContent=val('peU').toFixed(2)+' V';
 draw();
 document.querySelectorAll('.explorer input,.explorer select').forEach(el=>el.addEventListener('input',()=>{
  $('peOM').textContent=METALS[Math.round(val('peMetal'))].name;
  $('peOnu').textContent=val('peNu').toFixed(2);
  $('peOI').textContent=Math.round(val('peInt'))+'%';
  $('peOU').textContent=val('peU').toFixed(2)+' V';
  draw();
 }));
}

/* 磁感应强度与磁通量实验台：磁通量探究 + 磁感应强度定义。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='flux';
 const LINE='#0891b2',COIL='#d97706',PROJ='#059669',FORCE='#ea580c',PURPLE='#7c3aed',GRAY='#64748b',WIRE='#f59e0b';
 const val=id=>+($(id)?.value||0);
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function proj(cx,cy,sc,p){return[cx+sc*(p[0]+p[2]*.55),cy-sc*(p[1]+p[2]*.28)]}
 function poly(points,fill,stroke,width,op,tip,extra=''){
  return`<polygon points="${points.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${op}" stroke-linejoin="round"${tip?` data-tip="${esc(tip)}"`:''}${extra}/>`;
 }
 function line(x1,y1,x2,y2,color,width,tip='',dash=false,op=1){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function fluxValues(){
  const B=val('fxB'),S=val('fxS'),th=val('fxT'),rad=th*Math.PI/180;
  const alpha=90-th,projS=S*Math.sin(rad),phi=B*projS;
  return{B,S,th,rad,alpha,projS,phi};
  }
 function coilGeom(cx,cy,sc,S,th){
  const q=Math.sqrt(S/.4),a=1.45*q/2,b=.9*q/2,rad=th*Math.PI/180;
  const vv=[0,Math.cos(rad),Math.sin(rad)];
  const corner=(sx,sy)=>[sx*a,sy*b*vv[1],sy*b*vv[2]];
  const pts=[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)].map(p=>proj(cx,cy,sc,p));
  const pz=Math.sin(rad)*b;
  const pp=[[-a,-.75,-pz],[a,-.75,-pz],[a,-.75,pz],[-a,-.75,pz]].map(p=>proj(cx,cy,sc,p));
  const n0=proj(cx,cy,sc,[0,0,0]),n1=proj(cx,cy,sc,[0,.9*Math.sin(rad),-.9*Math.cos(rad)]);
  return{pts,pp,n0,n1,a,b,vv};
 }
 function drawUniformField(B,tip,strong=1,highlight=0){
  const n=Math.max(3,Math.round(2+B*4)),m=Math.min(n,highlight),start=Math.floor((n-m)/2);
  let s='';
  for(let i=0;i<n;i++){
   const x=95+i*(490/Math.max(1,n-1)),hi=i>=start&&i<start+m;
   s+=arrow(x,342,x,94,LINE,'',hi?'加粗的青色线是已有磁感线中被线圈投影范围套住的部分，不额外增加磁感线密度。':tip,hi?4.3:(strong?2.3:1.9),0,0,false);
  }
  return`<g opacity="${strong?.82:.56}">${s}</g>`;
 }
 function drawAngleInset(th){
  const cx=594,cy=96;
  const rad=th*Math.PI/180;
  const px=Math.sin(rad),py=-Math.cos(rad),zero=th===0;
  const bx=cx-(zero?12:0),pcx=cx+(zero?12:0);
  const x1=pcx-px*34,y1=cy-py*34,x2=pcx+px*34,y2=cy+py*34;
  const a0=-Math.PI/2,a1=Math.atan2(py,px);
  const rr=22,am=(a0+a1)/2;
  const arc=zero?txt(cx,cy+31,'θ=0°','tiny','middle','平面与磁场方向平行，夹角为零。'):`<path d="M${cx+rr*Math.cos(a0)} ${cy+rr*Math.sin(a0)} A${rr} ${rr} 0 0 1 ${cx+rr*Math.cos(a1)} ${cy+rr*Math.sin(a1)}" fill="none" stroke="${PURPLE}" stroke-width="2"/>${txt(cx+rr*Math.cos(am)+10,cy+rr*Math.sin(am),'θ','tm','start','平面与磁场方向的夹角。')}`;
  const plx=zero?pcx+8:x2+8,ply=zero?cy-32:y2;
  return`<g data-tip="${esc('侧视小图：竖直箭头是磁场方向，橙色线是线圈平面的截线。θ 是二者夹角。')}"><rect x="535" y="42" width="120" height="110" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${arrow(bx,cy+25,bx,cy-31,LINE,'','磁场方向。',2.3)}${line(x1,y1,x2,y2,COIL,5,'线圈平面的截线。')}${txt(bx-8,cy-32,'B','tiny','end','磁场方向。')}${txt(plx,ply,'平面','tiny','start','橙色线是平面在侧视图中的截线。')}${arc}${txt(cx,148,zero?'侧视：平面 ∥ B':'θ：平面 ↔ 磁场','tiny','middle','不是法线与磁场的夹角。')}</g>`;
 }
 function drawFlux(){
  const v=fluxValues(),cx=340,cy=230,sc=95;
  let s=txt(340,24,'匀强磁场竖直向上；观察穿过平面线圈的磁通量','th','middle','磁感线的疏密表示磁场强弱，画面只作相对比较。');
  const maxPhi=1.6*.8;
  const m=v.phi<1e-9?0:Math.max(1,Math.round(1+7*v.phi/maxPhi));
  s+=drawUniformField(v.B,'匀强磁场：各点 B 大小相等、方向相同。',1,m);
  const g=coilGeom(cx,cy,sc,v.S,v.th);
  if(v.th===0){
   s+=line(g.pp[0][0],g.pp[0][1],g.pp[1][0],g.pp[1][1],PROJ,3,'绿色线段是线圈在垂直于磁场方向上的投影；θ=0 时投影面积为零。',false,.88);
   const top=proj(cx,cy,sc,[0,g.b,0]),bot=proj(cx,cy,sc,[0,-g.b,0]);
   s+=line(top[0],top[1],bot[0],bot[1],COIL,6.5,'侧视意义下的橙色竖线表示与磁场平行的线圈平面；磁感线沿平面方向走，不穿过。');
  }else{
   s+=poly(g.pp,PROJ,PROJ,2,.22,'绿色区域是线圈在垂直于磁场方向上的投影；磁通量由这个投影面积决定。');
   for(let i=0;i<4;i++)s+=line(g.pts[i][0],g.pts[i][1],g.pp[i][0],g.pp[i][1],PROJ,1.6,'沿磁场方向连接对应顶点的投影线。',true,.55);
   s+=poly(g.pts,COIL,'#92400e',3,.24,'橙色矩形是平面线圈。线圈有厚度忽略不计。');
   for(const p of [g.pts,g.pp])for(let i=0;i<4;i++)s+=line(p[i][0],p[i][1],p[(i+1)%4][0],p[(i+1)%4][1],p===g.pts?COIL:PROJ,p===g.pts?4:2,p===g.pts?'线圈边框。':'投影边界。',false,p===g.pts?1:.85);
  }
  const nlx=Math.abs(g.n1[0]-g.n0[0])<8?38:15;
  s+=arrow(g.n0[0],g.n0[1],g.n1[0],g.n1[1],PURPLE,'法线 n','紫色箭头是线圈平面的法线方向；法线夹角 θₙ=90°−θ。',2.8,nlx,-18);
  const pxmax=Math.max(...g.pp.map(p=>p[0])),pyavg=(g.pp[0][1]+g.pp[2][1])/2;
  s+=txt(pxmax+8,pyavg,'S⊥','tm','start','绿色投影面积；它才是计算磁通量的有效面积。');
  if(v.th===0)s+=txt(cx,350,'θ=0°：磁感线在平面内，不穿过，Φ=0','th','middle','平面与磁场方向平行时，垂直于磁场方向的投影面积为零。');
  s+=drawAngleInset(v.th);
  s+=txt(cx,388,`S⊥ = S sinθ = ${xf(v.projS)} m²，Φ = B·S⊥ = ${xf(v.phi)} Wb`,'th','middle','当前角度下，平面与磁场方向夹角为 θ。');
  scene.innerHTML=s;
  const state=v.th===0?'平面与磁场平行，没有磁感线穿过面积':v.th===90?'平面与磁场垂直，投影面积最大':'平面倾斜，只有投影面积计入磁通量';
  readout.innerHTML=metric('磁感应强度 B',v.B.toFixed(2)+' T')+metric('线圈面积 S',v.S.toFixed(2)+' m²')+metric('平面—磁场夹角 θ',v.th.toFixed(0)+'°')+metric('法线—磁场夹角 θₙ',v.alpha.toFixed(0)+'°')+metric('投影面积 S⊥=S·sinθ',xf(v.projS)+' m²')+metric('磁通量 Φ=B·S⊥',xf(v.phi)+' Wb')+metric('当前状态',state)+metric('磁通密度 B',v.B.toFixed(2)+' T')+metric('Φ/S⊥',v.projS>1e-9?xf(v.phi/v.projS)+' T':'0/0，不能用该投影面积计算');
 }
 function drawDefine(){
  const B=val('fxBD'),I=val('fxI'),L=val('fxL'),F=B*I*L,ratio=F/(I*L);
  const cx=340,cy=210;
  let s=txt(340,24,'通电导线与磁场方向垂直：用 F/(I·l) 测量磁感应强度','th','middle','⊙表示电流流出纸面；磁场向上时，受力向左。');
  s+=drawUniformField(B,'匀强磁场方向竖直向上。',1);
  const fMin=.2*.5*.05,flen=18+54*Math.log10(F/fMin);
  s+=`<g data-tip="${esc('通电导线的横截面。⊙表示电流流出纸面。')}"><circle cx="${cx}" cy="${cy}" r="32" fill="${WIRE}" opacity=".2"/><circle cx="${cx}" cy="${cy}" r="22" fill="${WIRE}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="5" fill="var(--surface)" stroke="var(--border-strong)"/></g>`;
  s+=txt(cx,cy+48,'圆点表示电流流出纸面','ts','middle','本实验固定电流方向；受力方向按左手定则判断。');
  s+=arrow(cx-28,cy,cx-28-flen,cy,FORCE,'F','磁场对通电导线的作用力；箭头长度按 log₁₀(F/0.005 N) 对数压缩，只用于比较数量级。',5,-4,-14);
  const lenpx=70+L*220,x0=cx+18,y0=cy+24,x1=x0+lenpx*.68,y1=y0+lenpx*.32;
  s+=line(cx,cy+20,x0,y0,GRAY,1.5,'虚线把横截面与透视画出的导线长度连起来。',true,.8);
  s+=line(x0,y0,x1,y1,WIRE,10,'橙色斜线是处在磁场中的导线长度 l；导线实际沿垂直纸面方向，这里用斜二测透视表示。');
  s+=txt(340,326,`l = ${L.toFixed(2)} m（沿纸面外方向的透视示意）`,'ts','middle','导线长度方向垂直纸面；斜线只是帮助看清三维方向的透视画法。');
  s+=txt(116,372,`F = B·I·l = ${xf(F)} N`,'th','start','仅在导线与磁场方向垂直时成立。');
  s+=txt(564,372,`F/(I·l) = ${xf(ratio)} T`,'th','end','B 不变时，改变 I 或 l，这个比值不变。');
  s+=txt(340,402,'力箭头长度按对数压缩：只比较数量级，不按真实长度比例','tiny','middle','否则 0.005 N 到 5 N 相差 1000 倍，小力箭头会看不见。');
  scene.innerHTML=s;
  readout.innerHTML=metric('磁感应强度 B',B.toFixed(2)+' T')+metric('电流 I',I.toFixed(1)+' A')+metric('导线长度 l',L.toFixed(2)+' m')+metric('受力 F=B·I·l',xf(F)+' N')+metric('比值 F/(I·l)',xf(ratio)+' T')+metric('受力方向','向左')+metric('结论','比值等于 B；I、l 不改变它');
 }
 function update(){
  $('fluxControls').style.display=mode==='flux'?'grid':'none';
  $('defineControls').style.display=mode==='define'?'grid':'none';
  if(mode==='flux'){
   $('fxOB').textContent=val('fxB').toFixed(2)+' T';
   $('fxOS').textContent=val('fxS').toFixed(2)+' m²';
   $('fxOT').textContent=val('fxT').toFixed(0)+'°';
   drawFlux();
  }else{
   $('fxOBD').textContent=val('fxBD').toFixed(2)+' T';
   $('fxOI').textContent=val('fxI').toFixed(1)+' A';
   $('fxOL').textContent=val('fxL').toFixed(2)+' m';
   drawDefine();
  }
 }
 document.querySelectorAll('[data-fxmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.fxmode;document.querySelectorAll('[data-fxmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',update));
 update();
}

/* 法拉第电磁感应定律实验台：磁铁插入/拔出接电压表的线圈。
   Φ、ΔΦ/Δt、E = n·ΔΦ/Δt 逐帧按同一模型计算，定量严格：速度或匝数加倍，峰值电动势严格加倍。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',COIL='#d97706',B0C='#0891b2',EC='#be185d',MOVE='#ea580c',CUR='#7c3aed',GRAY='#64748b';
 const fd={pos:8,target:null,speed:16,turns:500,phi:0,dphi:0,emf:0,needle:0,snap:true,peak:0,action:'静止'};
 let lastTs=null;
 const AREA=12e-4,BMAX=.32,PHIMAX=BMAX*AREA,FULLSCALE=.2;
 const val=id=>+$(id).value;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const smooth=z=>z*z*(3-2*z);
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2.5,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function poly(pts,c,w=2.8,tip){return`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${tip?` data-tip="${esc(tip)}"`:''}/>`}
 function head(x,y,ang,c,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function arrow(x1,y1,x2,y2,c,label,tip,w=3,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<3)return'';
  const ux=dx/L,uy=dy/L,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}>${line(x1,y1,bx,by,c,w,dash)}${head(x2,y2,Math.atan2(dy,dx),c,7)}${label?txt(x2+lx,y2+ly,label,'tm','start'):''}</g>`;
 }
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function fmtV(v){
  if(Math.abs(v)<5e-7)return'0 V';
  const a=Math.abs(v),sign=v>0?'+':'−';
  if(a<1e-3)return sign+xf(a*1e6)+' µV';
  if(a<1)return sign+xf(a*1000)+' mV';
  return sign+xf(a)+' V';
 }
 function fmtWb(v,unit){if(Math.abs(v)<5e-9)return'0 '+unit;return(v>0?'+':'−')+xf(Math.abs(v))+' '+unit}
 function profile(pos){return smooth(clampN((pos-4)/92,0,1))}
 function physics(dt){
  fd.speed=val('fdSpeed');
  fd.turns=val('fdTurns');
  if(fd.target!=null){
   const delta=fd.target-fd.pos,stepv=fd.speed*dt;
   if(Math.abs(delta)<=stepv){fd.pos=fd.target;fd.target=null;fd.action='静止'}else{fd.pos+=Math.sign(delta)*stepv;fd.action=delta>0?'插入中':'拔出中'}
   $('fdPos').value=fd.pos;
  }
  const phi=BMAX*AREA*profile(fd.pos);
  if(fd.snap){fd.dphi=0;fd.snap=false}else fd.dphi=dt>0?(phi-fd.phi)/dt:0;
  fd.phi=phi;
  fd.emf=-fd.turns*fd.dphi; /* 负号按楞次定律：插入时电动势方向与磁通量增大对抗；本台关注大小 */
  if(Math.abs(fd.emf)<5e-7)fd.emf=0;
  const target=clampN(fd.emf/FULLSCALE,-1,1);
  fd.needle+=(target-fd.needle)*Math.min(1,dt*14);
  if(Math.abs(fd.needle)<.004&&target===0)fd.needle=0;
  fd.peak=Math.max(fd.peak,Math.abs(fd.emf));
 }
 function drawMagnet(cx,bottom){
  const w=46,h=76,x=cx-w/2,y=bottom-h,mid=bottom-h/2;
  const white=(xx,yy,s)=>`<text x="${xx}" y="${yy}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="14" font-weight="700">${s}</text>`;
  return`<g data-tip="条形磁铁；朝线圈的下端为 N 极。"><rect x="${x}" y="${y}" width="${w}" height="${h/2}" rx="6" fill="${BLUE}" opacity=".9"/><rect x="${x}" y="${mid}" width="${w}" height="${h/2}" rx="6" fill="${RED}" opacity=".9"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${white(cx,y+h*.25,'S')+white(cx,y+h*.75,'N')}</g>`;
 }
 function drawCoil(cx,cy){
  let s=`<g data-tip="闭合线圈（${fd.turns} 匝）的侧视示意；两端接电压表。"><rect x="${cx-43}" y="${cy-31}" width="86" height="62" rx="12" fill="#eab308" opacity=".2" stroke="var(--border-strong)"/>`;
  for(let j=0;j<4;j++){
   const yy=cy-24+j*16;
   s+=`<ellipse cx="${cx}" cy="${yy}" rx="52" ry="13" fill="none" stroke="${COIL}" stroke-width="4"/>`;
  }
  s+=`<circle cx="${cx-52}" cy="${cy}" r="4" fill="${COIL}"/><circle cx="${cx+52}" cy="${cy}" r="4" fill="${COIL}"/></g>`;
  return s;
 }
 function drawVoltmeter(x,y,def){
  const r=35,a=-Math.PI/2+clampN(def,-1,1)*.7,x2=x+Math.cos(a)*r*.68,y2=y+Math.sin(a)*r*.68;
  return`<g data-tip="电压表，满度 0.2 V。偏转方向对应感应电动势的方向，偏转幅度对应大小。"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${x-r*.72} ${y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${x+r*.72} ${y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/>${line(x-r*.48,y+r*.22,x+r*.48,y+r*.22,'var(--muted)',1.6)}${line(x,y,x2,y2,RED,3.2)}<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x-r*.56,y+r*.36,'−','tm','middle','电动势反方向。')+txt(x,y+r*.39,'0','tiny','middle','零刻度。')+txt(x+r*.56,y+r*.36,'+','tm','middle','电动势正方向。')}${txt(x,y+r*.58,'V','ts')}${txt(x,y+r+17,'电压表','ts')}</g>`;
 }
 function render(){
  $('fdOPos').textContent=Math.round(fd.pos)+'%';
  $('fdOSpeed').textContent=Math.round(fd.speed)+' %/s';
  $('fdOTurns').textContent=fd.turns+' 匝';
  const cx=230,cy=205,bottom=70+fd.pos*1.55;
  const moving=fd.target!=null,inserting=moving&&fd.target>fd.pos,pulling=moving&&fd.target<fd.pos;
  const phiRel=Math.min(1,Math.abs(fd.phi)/PHIMAX);
  const eRel=Math.min(1,Math.abs(fd.emf)/FULLSCALE);
  let s=txt(420,22,'磁铁插入 / 拔出线圈：E = −n·ΔΦ/Δt','th','middle','青色是磁通量，粉色是感应电动势；负号是楞次定律的方向。');
  /* 原磁场穿过线圈。 */
  const fluxOp=.16+.74*phiRel;
  if(phiRel>.015){
   for(const xx of [206,224,242])s+=arrow(xx,155,xx,244,B0C,'','原磁场方向：穿过线圈向下。',2.5,0,0,false).replace('<g','<g opacity="'+fluxOp+'"');
  }
  s+=drawCoil(cx,cy);
  s+=drawMagnet(cx,bottom);
  if(moving){
   const arrowFar=Math.max(34,bottom-96),arrowNear=bottom-24;
   const ay1=inserting?arrowFar:arrowNear,ay2=inserting?arrowNear:arrowFar;
   if(Math.abs(ay2-ay1)>14)s+=arrow(cx+62,ay1,cx+62,ay2,MOVE,inserting?'插入':'拔出','磁铁自动运动方向。',3,10,2);
  }
  /* 电压表接线。 */
  const gx=505,gy=225;
  s+=poly([[cx-52,cy],[cx-52,282],[gx-35,282],[gx-35,gy]],GRAY,3,'线圈一端与电压表相连。');
  s+=poly([[cx+52,cy],[cx+52,302],[gx+35,302],[gx+35,gy]],GRAY,3,'线圈另一端与电压表相连。');
  s+=drawVoltmeter(gx,gy,fd.needle);
  /* 磁通量条。 */
  const zx=118,zw=210,mid=zx+zw/2,frac=clampN(fd.phi/PHIMAX,-1,1),bw=Math.abs(frac)*zw/2;
  s+=txt(zx,338,'磁通量 Φ（单匝，向下为正）','ts','start','磁铁越深入，穿过线圈的磁通量越大。');
  s+=`<rect x="${zx}" y="350" width="${zw}" height="13" rx="7" fill="var(--track)"/><line x1="${mid}" y1="346" x2="${mid}" y2="368" stroke="var(--border-emph)" stroke-width="2"/><rect x="${frac>=0?mid:mid-bw}" y="350" width="${bw}" height="13" rx="7" fill="${B0C}"/>`;
  /* 电动势条：与磁通量条并排对比，强调“电动势看变化率不看磁通量”。 */
  const ex2=380,ew=210,emid=ex2+ew/2,ef=clampN(fd.emf/FULLSCALE,-1,1),ebw=Math.abs(ef)*ew/2;
  s+=txt(ex2,338,'感应电动势 E（带方向，右为正）','ts','start','E = −n·ΔΦ/Δt：负号是楞次定律的方向；大小看变化率，不看磁通量本身。');
  s+=`<rect x="${ex2}" y="350" width="${ew}" height="13" rx="7" fill="var(--track)"/><line x1="${emid}" y1="346" x2="${emid}" y2="368" stroke="var(--border-emph)" stroke-width="2"/><rect x="${ef>=0?emid:emid-ebw}" y="350" width="${ebw}" height="13" rx="7" fill="${EC}"/>`;
  /* Φ 大 E 小（或反之）的实时提示。 */
  let msg;
  if(moving)msg=(inserting?'插入中':'拔出中')+'：磁通量变化率非零，|E| = n·|ΔΦ/Δt|';
  else if(phiRel>.95)msg='静止在最深处：Φ 最大，但 ΔΦ/Δt = 0，E = 0';
  else if(phiRel>.02)msg='静止：磁通量不变化，E = 0';
  else msg='静止：磁通量接近 0，E = 0';
  s+=txt(340,414,msg,'ts','middle','电动势由变化快慢决定，不由磁通量多少决定。');
  scene.innerHTML=s;
  const fluxTxt=fmtWb(fd.phi*1000,'mWb');
  const dphiTxt=fmtWb(fd.dphi*1000,'mWb/s');
  const eTxt=fmtV(fd.emf);
  const peakTxt=fd.peak<5e-7?'0 V':xf(fd.peak<1e-3?fd.peak*1e6:fd.peak<1?fd.peak*1000:fd.peak)+(fd.peak<1e-3?' µV':fd.peak<1?' mV':' V');
  readout.innerHTML=metric('磁通量 Φ（单匝）',fluxTxt)+metric('变化率 ΔΦ/Δt',dphiTxt)+metric('匝数 n',fd.turns+' 匝')+metric('电动势 E = −n·ΔΦ/Δt',eTxt)+metric('本次峰值 |E|',peakTxt)+metric('运动速度',Math.round(fd.speed)+' %/s')+metric('电压表偏转',(Math.abs(fd.needle*100)<.5?'0':(fd.needle>0?'+':'−')+xf(Math.abs(fd.needle*100)))+' %')+metric('磁铁状态',fd.action);
 }
 function faradayData(){
  return{pos:fd.pos,speed:fd.speed,turns:fd.turns,phi:fd.phi,dphi:fd.dphi,emf:fd.emf,peak:fd.peak,needle:fd.needle,action:fd.action,moving:fd.target!=null,inserting:fd.target!=null&&fd.target>fd.pos,pulling:fd.target!=null&&fd.target<fd.pos};
 }
 window.faradayData=faradayData;
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden){physics(dt);render()}
  requestAnimationFrame(loop);
 }
 $('fdPos').addEventListener('input',e=>{fd.pos=+e.target.value;fd.target=null;fd.action='手动调节';render()});
 $('fdSpeed').addEventListener('input',render);
 $('fdTurns').addEventListener('input',render);
 $('fdInsert').onclick=()=>{fd.target=96;fd.action='插入中';fd.peak=0};
 $('fdPull').onclick=()=>{fd.target=4;fd.action='拔出中';fd.peak=0};
 $('fdStop').onclick=()=>{fd.target=null;fd.action='静止'};
 $('fdReset').onclick=()=>{fd.pos=8;fd.target=null;fd.action='静止';fd.needle=0;fd.emf=0;fd.dphi=0;fd.snap=true;fd.peak=0;$('fdPos').value=8;render()};
 render();requestAnimationFrame(loop);
}

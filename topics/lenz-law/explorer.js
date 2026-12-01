/* 楞次定律实验台：磁铁插入/拔出闭合线圈。磁通量、感应电流方向与电流计偏转逐帧按同一模型计算。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',COIL='#d97706',B0C='#0891b2',BIC='#059669',MOVE='#ea580c',CUR='#7c3aed',GRAY='#64748b';
 const lenz={pos:8,target:null,pole:'N',speed:42,phi:0,dphi:0,current:0,needle:0,snap:true,lastPeak:0,peak:0,action:'静止',manualDphi:0,manualTs:0,manualUntil:0};
 let lastTs=null;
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
 function signed(v,unit){if(Math.abs(v)<5e-9)return'0 '+unit;return(v>0?'+':'−')+xf(Math.abs(v))+' '+unit}
 function percent(v){if(Math.abs(v)<.5)return'0 %';return(v>0?'+':'−')+xf(Math.abs(v))+' %'}
 function profile(pos){return smooth(clampN((pos-4)/92,0,1))}
 function poleSign(){return lenz.pole==='N'?1:-1}
 function fluxAt(pos){return poleSign()*.32*12e-4*profile(pos)}
 function fluxTrend(){return Math.abs(lenz.dphi)<1e-7?'none':(poleSign()*lenz.dphi>0?'increasing':'decreasing')}
 function physics(dt){
  lenz.speed=val('lzSpeed');
  if(lenz.target!=null){
   const delta=lenz.target-lenz.pos,step=lenz.speed*dt;
   if(Math.abs(delta)<=step){lenz.pos=lenz.target;lenz.target=null;lenz.action='静止'}else{lenz.pos+=Math.sign(delta)*step;lenz.action=delta>0?'插入中':'拔出中'}
   $('lzPos').value=lenz.pos;
  }
  const phi=fluxAt(lenz.pos);
  const manualActive=lenz.target==null&&lenz.action==='手动调节中'&&performance.now()<lenz.manualUntil;
  if(lenz.snap){lenz.dphi=0;lenz.snap=false}
  else if(manualActive&&Math.abs(lenz.manualDphi)>1e-9)lenz.dphi=lenz.manualDphi;
  else lenz.dphi=dt>0?(phi-lenz.phi)/dt:0;
  lenz.phi=phi;
  lenz.current=-180*lenz.dphi/24;  /* 正号：俯视顺时针，产生向下的感应磁场 */
  if(Math.abs(lenz.current)<2e-8)lenz.current=0;
  if(lenz.target==null&&lenz.action==='手动调节中'&&fluxTrend()==='none')lenz.action='静止';
  const target=clampN(-lenz.current/.0028,-1,1); /* 右偏为正，对应俯视逆时针 */
  lenz.needle+=(target-lenz.needle)*Math.min(1,dt*14);
  if(Math.abs(lenz.needle)<.004&&target===0)lenz.needle=0;
  lenz.peak=Math.max(lenz.peak,Math.abs(lenz.needle));
  lenz.lastPeak=Math.max(lenz.lastPeak,Math.abs(lenz.needle));
 }
 function drawMagnet(cx,bottom){
  const w=46,h=76,x=cx-w/2,y=bottom-h,mid=bottom-h/2,bottomN=lenz.pole==='N';
  const topC=bottomN?BLUE:RED,botC=bottomN?RED:BLUE,topL=bottomN?'S':'N',botL=bottomN?'N':'S';
  const white=(xx,yy,s)=>`<text x="${xx}" y="${yy}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="14" font-weight="700">${s}</text>`;
  return`<g data-tip="${esc('条形磁铁；朝线圈的下端为'+lenz.pole+'极。')}"><rect x="${x}" y="${y}" width="${w}" height="${h/2}" rx="6" fill="${topC}" opacity=".9"/><rect x="${x}" y="${mid}" width="${w}" height="${h/2}" rx="6" fill="${botC}" opacity=".9"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${white(cx,y+h*.25,topL)+white(cx,y+h*.75,botL)}</g>`;
 }
 function drawCoil(cx,cy,currentDir){
  let s=`<g data-tip="${esc('闭合线圈的侧视示意；电流方向按俯视标注。')}"><rect x="${cx-43}" y="${cy-31}" width="86" height="62" rx="12" fill="#eab308" opacity=".2" stroke="var(--border-strong)"/>`;
  for(let j=0;j<4;j++){
   const yy=cy-24+j*16;
   s+=`<ellipse cx="${cx}" cy="${yy}" rx="52" ry="13" fill="none" stroke="${COIL}" stroke-width="4"/>`;
   if(currentDir)s+=head(cx+52,yy,currentDir==='cw'?Math.PI/2:-Math.PI/2,CUR,6);
  }
  s+=`<circle cx="${cx-52}" cy="${cy}" r="4" fill="${COIL}"/><circle cx="${cx+52}" cy="${cy}" r="4" fill="${COIL}"/></g>`;
  return s;
 }
 function drawGalvo(x,y,def){
  const r=35,a=-Math.PI/2+clampN(def,-1,1)*.7,x2=x+Math.cos(a)*r*.68,y2=y+Math.sin(a)*r*.68;
  return`<g data-tip="${esc('电流计。本页接线约定：右偏对应俯视逆时针，左偏对应俯视顺时针。')}"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${x-r*.72} ${y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${x+r*.72} ${y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/>${line(x-r*.48,y+r*.22,x+r*.48,y+r*.22,'var(--muted)',1.6)}${line(x,y,x2,y2,RED,3.2)}<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x-r*.56,y+r*.36,'−','tm','middle','左偏：俯视顺时针。')+txt(x,y+r*.39,'0','tiny','middle','零刻度。')+txt(x+r*.56,y+r*.36,'+','tm','middle','右偏：俯视逆时针。')}${txt(x,y+r+17,'电流计','ts')}</g>`;
 }
 function drawRingInset(x,y,dir,biDir){
  let s=`<g data-tip="${esc('俯视图：紫色箭头表示感应电流方向；中央符号表示感应电流的磁场方向，⊙向上、⊗向下。')}"><circle cx="${x}" cy="${y}" r="47" fill="var(--surface1)" stroke="var(--border)"/><circle cx="${x}" cy="${y}" r="31" fill="none" stroke="${COIL}" stroke-width="3.4"/>`;
  if(dir)s+=head(x+31,y,dir==='cw'?Math.PI/2:-Math.PI/2,CUR,8);
  if(biDir==='up')s+=`<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${BIC}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="3.2" fill="${BIC}"/>`;
  if(biDir==='down')s+=`<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${BIC}" stroke-width="2.4"/><line x1="${x-5}" y1="${y-5}" x2="${x+5}" y2="${y+5}" stroke="${BIC}" stroke-width="2.3"/><line x1="${x+5}" y1="${y-5}" x2="${x-5}" y2="${y+5}" stroke="${BIC}" stroke-width="2.3"/>`;
  s+=txt(x,y+60,dir?(dir==='cw'?'俯视顺时针':'俯视逆时针'):'无持续电流','ts');
  return s+'</g>';
 }
 function render(){
  $('lzOPos').textContent=Math.round(lenz.pos)+'%';
  $('lzOSpeed').textContent=Math.round(lenz.speed)+' %/s';
  const cx=230,cy=205,bottom=70+lenz.pos*1.55;
  const moving=lenz.target!=null,inserting=moving&&lenz.target>lenz.pos,pulling=moving&&lenz.target<lenz.pos;
  const phiRel=Math.min(1,Math.abs(lenz.phi)/(.32*12e-4));
  const currentDir=lenz.current>0?'cw':lenz.current<0?'ccw':'';
  const biDir=lenz.current>0?'down':lenz.current<0?'up':'';
  const b0Dir=poleSign()>0?'down':'up';
  let s=txt(420,22,'条形磁铁插入 / 拔出闭合线圈','th','middle','青色是原磁场，绿色虚线是感应电流的磁场，紫色是感应电流。');
  s+=txt(525,82,'俯视方向','ts','end','右侧小图按俯视显示电流和感应磁场。');
  s+=drawRingInset(580,82,currentDir,biDir);
  /* 磁通量与原磁场：先画场，再画线圈和磁铁。 */
  const fluxOp=.16+.74*phiRel;
  if(phiRel>.015){
   for(const xx of [206,224,242]){
    if(b0Dir==='down')s+=arrow(xx,155,xx,244,B0C,'','原磁场方向：穿过线圈向下。',2.5,0,0,false).replace('<g','<g opacity="'+fluxOp+'"');
    else s+=arrow(xx,244,xx,155,B0C,'','原磁场方向：穿过线圈向上。',2.5,0,0,false).replace('<g','<g opacity="'+fluxOp+'"');
   }
  }
  if(biDir){
   const xx=270;
   if(biDir==='down')s+=arrow(xx,160,xx,240,BIC,'','感应电流的磁场向下。',3,0,0,true);
   else s+=arrow(xx,240,xx,160,BIC,'','感应电流的磁场向上。',3,0,0,true);
  }
  s+=drawCoil(cx,cy,currentDir);
  s+=drawMagnet(cx,bottom);
  if(moving){
   const arrowFar=Math.max(34,bottom-96),arrowNear=bottom-24;
   const ay1=inserting?arrowFar:arrowNear,ay2=inserting?arrowNear:arrowFar;
   if(Math.abs(ay2-ay1)>14)s+=arrow(cx+62,ay1,cx+62,ay2,MOVE,inserting?'插入':'拔出','磁铁自动运动方向。',3,10,2);
  }
  /* 连接电流计的外电路。 */
  const gx=505,gy=225;
  s+=poly([[cx-52,cy],[cx-52,282],[gx-35,282],[gx-35,gy]],GRAY,3,'线圈一端与电流计相连。');
  s+=poly([[cx+52,cy],[cx+52,302],[gx+35,302],[gx+35,gy]],GRAY,3,'线圈另一端与电流计相连。');
  s+=drawGalvo(gx,gy,lenz.needle);
  /* 磁通量有符号条形图。 */
  const zx=118,zw=210,mid=zx+zw/2,frac=clampN(lenz.phi/(.32*12e-4),-1,1),bw=Math.abs(frac)*zw/2;
  s+=txt(zx,340,'磁通量 Φ（向下为正）','ts','start','正负号表示方向；长短表示大小。');
  s+=`<rect x="${zx}" y="352" width="${zw}" height="13" rx="7" fill="var(--track)"/><line x1="${mid}" y1="348" x2="${mid}" y2="370" stroke="var(--border-emph)" stroke-width="2"/><rect x="${frac>=0?mid:mid-bw}" y="352" width="${bw}" height="13" rx="7" fill="${B0C}"/>`;
  s+=txt(mid+8,384,'0','tiny','start')+txt(mid+42,384,'+ 向下','tiny','start')+txt(mid-42,384,'− 向上','tiny','end');
  const trend=fluxTrend();
  const modeLabel=lenz.action==='手动调节中'?'手动调节中':inserting?'插入中':pulling?'拔出中':'';
  const msgPrefix=modeLabel?modeLabel+'：':'';
  const msg=trend==='increasing'?msgPrefix+'磁通量绝对值增大，感应磁场与原磁场相反':trend==='decreasing'?msgPrefix+'磁通量绝对值减小，感应磁场与原磁场相同':moving?(inserting?'插入中：磁通量绝对值增大，感应磁场与原磁场相反':'拔出中：磁通量绝对值减小，感应磁场与原磁场相同'):(phiRel>.02?'静止：磁通量不变化，无持续感应电流':'静止：磁通量接近 0，无持续感应电流');
  s+=txt(340,414,msg,'ts','middle','判断依据是磁通量怎样变化，而不是只看磁铁动不动。');
  scene.innerHTML=s;
  const b0txt=b0Dir==='down'?'向下（+）':'向上（−）';
  const fluxTxt=Math.abs(lenz.phi)<5e-9?'0 mWb':(lenz.phi>=0?'+':'−')+xf(Math.abs(lenz.phi)*1000)+' mWb';
  const dphiTxt=Math.abs(lenz.dphi)<5e-9?'0 mWb/s':(lenz.dphi>=0?'+':'−')+xf(Math.abs(lenz.dphi)*1000)+' mWb/s';
  const curTxt=lenz.current===0?'0 mA':(lenz.current>0?'+':'−')+xf(Math.abs(lenz.current)*1000)+' mA';
  const curDir=lenz.current===0?'无持续电流':lenz.current>0?'俯视顺时针':'俯视逆时针';
  const biTxt=lenz.current===0?'无':lenz.current>0?'向下 ⊗':'向上 ⊙';
  const relation=lenz.current===0?'—':(trend==='increasing'?'相反（增反）':trend==='decreasing'?'相同（减同）':'—');
  readout.innerHTML=metric('原磁场方向',b0txt)+metric('磁通量 Φ',fluxTxt)+metric('磁通量变化率',dphiTxt)+metric('感应磁场 Bi',biTxt)+metric('Bi 与 B0',relation)+metric('感应电流方向',curDir)+metric('感应电流（模型）',curTxt)+metric('电流计偏转',percent(lenz.needle*100))+metric('本次最大偏转',xf(lenz.lastPeak*100)+' %')+metric('磁铁状态',lenz.action);
 }
 function lenzData(){
  return{pos:lenz.pos,pole:lenz.pole,phi:lenz.phi,dphi:lenz.dphi,current:lenz.current,needle:lenz.needle,action:lenz.action,moving:lenz.target!=null,changing:fluxTrend()!=='none',fluxTrend:fluxTrend(),inserting:lenz.target!=null&&lenz.target>lenz.pos,pulling:lenz.target!=null&&lenz.target<lenz.pos,currentDir:lenz.current>0?'cw':lenz.current<0?'ccw':'none',b0Dir:poleSign()>0?'down':'up',biDir:lenz.current>0?'down':lenz.current<0?'up':'none'};
 }
 window.lenzData=lenzData;
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden){physics(dt);render()}
  requestAnimationFrame(loop);
 }
 document.querySelectorAll('[data-lzpole]').forEach(b=>b.onclick=()=>{lenz.pole=b.dataset.lzpole;document.querySelectorAll('[data-lzpole]').forEach(q=>q.classList.toggle('on',q===b));lenz.target=null;lenz.action='静止';lenz.needle=0;lenz.current=0;lenz.dphi=0;lenz.snap=true;lenz.lastPeak=0;lenz.phi=fluxAt(lenz.pos);render()});
 $('lzPos').addEventListener('input',e=>{
  const next=+e.target.value,now=performance.now(),before=lenz.pos;
  if(next!==before){
   const elapsed=lenz.manualTs?(now-lenz.manualTs)/1000:0;
   if(elapsed>.008&&elapsed<.5)lenz.manualDphi=(fluxAt(next)-fluxAt(before))/elapsed;
   else lenz.manualDphi=0;
   lenz.manualTs=now;
   lenz.manualUntil=now+150;
  }
  lenz.pos=next;lenz.target=null;lenz.action='手动调节中';render();
 });
 $('lzSpeed').addEventListener('input',render);
 $('lzInsert').onclick=()=>{lenz.target=96;lenz.action='插入中';lenz.lastPeak=0};
 $('lzPull').onclick=()=>{lenz.target=4;lenz.action='拔出中';lenz.lastPeak=0};
 $('lzStop').onclick=()=>{lenz.target=null;lenz.action='静止'};
 $('lzReset').onclick=()=>{lenz.pos=8;lenz.target=null;lenz.action='静止';lenz.needle=0;lenz.current=0;lenz.dphi=0;lenz.snap=true;lenz.lastPeak=0;$('lzPos').value=8;render()};
 render();requestAnimationFrame(loop);
}

/* 电磁感应探究实验台：磁铁—螺线管 + 教材双线圈实验。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 const LINE='#0891b2',COIL='#d97706',GREEN='#059669',PURPLE='#7c3aed',GRAY='#64748b',RED='#dc2626',BLUE='#2563eb',WIRE='#f59e0b';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const val=id=>+($(id)?.value||0);
 const signed=(v,unit,digits=3)=>`${v>0?'+':''}${xf(v)} ${unit}`;
 const percent=v=>Math.abs(v)<.01?'0%':signed(v,'%');
 let mode='magnet',lastTs=null;
 const coils={
  small:{name:'小型 200 匝',turns:200,areaCm2:8,res:12,w:136,h:72,drawTurns:7},
  large:{name:'大型 200 匝',turns:200,areaCm2:16,res:16,w:160,h:94,drawTurns:8},
  many:{name:'多匝 400 匝',turns:400,areaCm2:8,res:20,w:136,h:76,drawTurns:11}
 };
 const mg={pos:15,target:null,speed:35,coil:'small',phi:0,dphi:0,needle:0,current:0,peak:0,action:'停止',snap:false};
 const dc={closed:false,R:24,current:0,phi:0,dphi:0,needle:0,induced:0,slideTarget:null,slideRate:0,action:'手动'};
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function line(x1,y1,x2,y2,color,width=2.5,tip='',dash=false,op=1){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function poly(points,color,width=3,tip='',dash=false,op=1){
  return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function drawSolenoid(x,y,w,h,turns,color,tip,flux=0,label='',labelDy=28){
  const samples=turns*10;
  let pts=[];
  for(let i=0;i<=samples;i++){
   const f=i/samples,xx=x+f*w,yy=y+Math.sin(f*turns*2*Math.PI)*h/2;
   pts.push([xx,yy]);
  }
  const path='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
  let s=`<g data-tip="${esc(tip)}"><path d="${path}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="${color}"/><circle cx="${x+w}" cy="${y}" r="4" fill="${color}"/>`;
  if(flux>0){
   const n=Math.max(1,Math.round(1+flux*6));
   for(let i=0;i<n;i++){
    const xx=x+16+i*(w-32)/Math.max(1,n-1);
    s+=line(xx,y-h*.36,xx,y+h*.36,LINE,2.2,'穿过线圈的磁通量相对多少；这里只画等效强度，不表示方向规律。',false,.12+.56*flux);
   }
  }
  s+='</g>';
  if(label)s+=txt(x+w/2,y+h/2+labelDy,label,'ts','middle',tip);
  return s;
 }
 function drawGalvo(x,y,def,label,tip,r=32){
  const a=-Math.PI/2+clampN(def,-1,1)*.7;
  const x2=x+Math.cos(a)*r*.68,y2=y+Math.sin(a)*r*.68;
  return`<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${x-r*.72} ${y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${x+r*.72} ${y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/><line x1="${x-r*.48}" y1="${y+r*.22}" x2="${x+r*.48}" y2="${y+r*.22}" stroke="var(--muted)" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${RED}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${txt(x-r*.55,y+r*.35,'−','tm','middle','负向偏转。')+txt(x,y+r*.38,'0','tiny','middle','零刻度。')+txt(x+r*.55,y+r*.35,'+','tm','middle','正向偏转。')}${txt(x,y+r+16,label,'ts','middle',tip)}</g>`;
 }
 function drawMagnet(cx,cy,len,h){
  const x=cx-len/2,y=cy-h/2;
  return`<g data-tip="${esc('条形磁体，右端为N极。磁体外部轴线上的磁场方向背离N极，即向右。')}"><rect x="${x}" y="${y}" width="${len/2}" height="${h}" rx="5" fill="${BLUE}" opacity=".88"/><rect x="${cx}" y="${y}" width="${len/2}" height="${h}" rx="5" fill="${RED}" opacity=".88"/><rect x="${x}" y="${y}" width="${len}" height="${h}" rx="5" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>${txt(x+len*.25,cy,'S','th')+txt(x+len*.75,cy,'N','th')}</g>`;
 }
 function drawBatteryH(x,y){
  return`<g data-tip="${esc('线圈A电路中的直流电源。')}">${line(x-34,y,x-7,y,GRAY,3)}${line(x+7,y,x+34,y,GRAY,3)}${line(x-7,y-15,x-7,y+15,WIRE,3.4)}${line(x+7,y-9,x+7,y+9,WIRE,2.4)}${txt(x,y+27,'电源','ts')}</g>`;
 }
 function drawSwitchH(x,y,closed){
  return`<g data-tip="${esc('开关。闭合或断开的瞬间，线圈A中的电流迅速变化。')}">${line(x-32,y,x-10,y,GRAY,3)}${line(x+10,y,x+32,y,GRAY,3)}<circle cx="${x-10}" cy="${y}" r="3.4" fill="${GRAY}"/><circle cx="${x+10}" cy="${y}" r="3.4" fill="${GRAY}"/>${line(x-10,y,closed?x+10:x+8,closed?y:y-17,WIRE,3.2)}${txt(x,y+27,'开关','ts')}</g>`;
 }
 function drawRheostatH(x,y,R){
  const pts=[[x-42,y],[x-32,y],[x-26,y-10],[x-14,y+10],[x-2,y-10],[x+10,y+10],[x+22,y-10],[x+32,y],[x+42,y]];
  const f=(60-R)/52,px=x-28+f*56;
  return`<g data-tip="${esc('滑动变阻器。滑片移动时接入电阻改变，线圈A中的电流随之改变。')}">${poly(pts,'#D85A30',2.6)}${line(x-42,y,x-58,y,GRAY,3)}${line(x+42,y,x+58,y,GRAY,3)}${line(px,y-23,px,y-5,PURPLE,3)}${head(px,y-4,Math.PI/2,PURPLE,5)}${txt(x,y+31,'变阻器 '+xf(R)+'Ω','ts')}</g>`;
 }
 function magnetProfile(pos){
  const z=clampN(pos/100,0,1);
  return z*z*(3-2*z);
 }
 function magnetPhysics(dt){
  mg.speed=val('eiSpeed');
  if(mg.target!=null){
   const delta=mg.target-mg.pos,step=mg.speed*dt;
   if(Math.abs(delta)<=step){mg.pos=mg.target;mg.target=null;mg.action='停止'}else{mg.pos+=Math.sign(delta)*step;mg.action=delta>0?'插入中':'拔出中'}
   $('eiPos').value=mg.pos;
  }
  const c=coils[mg.coil],area=c.areaCm2*1e-4,Bmax=.32;
  const phi=Bmax*area*magnetProfile(mg.pos);
  if(mg.snap){mg.dphi=0;mg.snap=false}else mg.dphi=dt>0?(phi-mg.phi)/dt:0;
  mg.phi=phi;
  mg.current=c.turns*mg.dphi/c.res;
  const target=clampN(mg.current/.006,-1,1);
  mg.needle+=(target-mg.needle)*Math.min(1,dt*12);
  mg.peak=Math.max(mg.peak,Math.abs(mg.needle));
 }
 function coilPhysics(dt){
  if(dc.slideTarget!=null){
   const delta=dc.slideTarget-dc.R,step=dc.slideRate*dt;
   if(Math.abs(delta)<=step){
    dc.R=dc.slideTarget;
    dc.slideTarget=dc.slideTarget<30?60:8;
   }else dc.R+=Math.sign(delta)*step;
   $('eiR').value=dc.R;
  }else dc.R=val('eiR');
  const targetI=dc.closed?6/dc.R:0;
  dc.current+=(targetI-dc.current)*Math.min(1,dt*4);
  if(Math.abs(dc.current-targetI)<.0005)dc.current=targetI;
  const phi=2.9e-4*(dc.current/.75);
  dc.dphi=dt>0?(phi-dc.phi)/dt:0;
  dc.phi=phi;
  dc.induced=250*dc.dphi/15;
  const target=clampN(dc.induced/.0028,-1,1);
  dc.needle+=(target-dc.needle)*Math.min(1,dt*12);
 }
 function drawMagnetMode(){
  const c=coils[mg.coil],cx=425,cy=178,x0=cx-c.w/2,x1=cx+c.w/2;
  const tipX=190+mg.pos*2.8,magCx=tipX-58;
  const fluxRel=clampN(mg.phi/(.32*16e-4),0,1);
  let s=txt(340,22,'磁铁插入或拔出时，穿过闭合螺线管的磁通量发生变化','th','middle','右端N极朝向螺线管；磁场方向按磁体外部轴线简化。');
  s+=drawMagnet(magCx,cy,116,36);
  const motion=mg.target!=null;
  if(motion)s+=arrow(tipX+10,cy-73,tipX+(mg.target>mg.pos?58:-58),cy-73,'#ea580c',mg.target>mg.pos?'插入':'拔出','自动运动方向；磁体右端是N极。',3.4,0,-12);
  s+=drawSolenoid(x0,cy,c.w,c.h,c.drawTurns,COIL,'螺线管两端通过导线与电流计连成闭合回路。在本教学模型中，面积影响磁通量读数、匝数影响偏转明显程度；真实实验还受电阻等条件影响。',fluxRel,c.name,30);
  const fluxOp=.2+.75*fluxRel;
  for(const yy of [cy-22,cy,cy+22]){
   s+=arrow(x0+18,yy,x1-14,yy,LINE,'','磁体外部轴线附近，磁场方向向右；只画线圈附近的简化部分。',2.3,0,0,false).replace('<g','<g opacity="'+fluxOp+'"');
  }
  const mx=425,my=350,r=32;
  s+=poly([[x0,cy],[x0,294],[mx-r,294],[mx-r,my]],GRAY,3,'螺线管一端与电流计左端相连。');
  s+=poly([[x1,cy],[x1,310],[mx+r,310],[mx+r,my]],GRAY,3,'螺线管另一端与电流计右端相连。');
  s+=drawGalvo(mx,my,mg.needle,'电流计（相对偏转）','磁通量变化时出现偏转；停止变化后回到零。方向只记录现象。',r);
  s+=txt(86,362,'Φ 单匝','ts','start','穿过单匝线圈的等效磁通量。');
  const bw=150,bh=12,fill=clampN(mg.phi/(.32*16e-4),0,1)*bw;
  s+=`<rect x="86" y="374" width="${bw}" height="${bh}" rx="6" fill="var(--track)"/><rect x="86" y="374" width="${fill}" height="${bh}" rx="6" fill="${LINE}"/>`;
  s+=txt(246,380,xf(mg.phi*1000)+' mWb','tm','start','教学模型的等效读数。');
  s+=txt(340,415,'停下时：磁场可能仍在，但磁通量不变，感应电流消失','ts','middle','本节判断核心是“是否变化”。');
  scene.innerHTML=s;
  const cname=c.name.replace(' ','\n');
  readout.innerHTML=metric('磁通量 Φ（单匝）',xf(mg.phi*1000)+' mWb')+metric('磁通量变化率',signed(mg.dphi*1000,'mWb/s'))+metric('电流计偏转',percent(mg.needle*100))+metric('感应电流（模型）',signed(mg.current*1000,'mA'))+metric('本次最大偏转',xf(mg.peak*100)+' %')+metric('磁铁状态',mg.target==null?'静止':mg.action)+metric('螺线管',c.name)+metric('当前判断',Math.abs(mg.dphi)>1e-6?'磁通量变化中：产生感应电流':'磁通量不变：无持续感应电流');
 }
 function drawCoilPairEnd(cx,cy,rx,ry,irx,iry,fluxRel,gapDeg=20){
  /* 同轴双线圈端视示意：外线圈B（绿）底部留缺口，内线圈A（橙）的引线从缺口向下穿出，
 外线圈引线从顶部向上引出——两回路路径完全不同，彼此绝缘一目了然。青色点多少表示穿过B的磁通量。 */
  const g=gapDeg*Math.PI/180;
  let s='';
  if(fluxRel>0.02){
   const dots=[];
   for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){
    const px=cx+xx*13,py=cy+yy*12;
    if((xx*13)/(irx-9)*(xx*13)/(irx-9)+(yy*12)/(iry-9)*(yy*12)/(iry-9)<1)dots.push([px,py]);
   }
   const n=Math.max(1,Math.round(dots.length*Math.min(1,fluxRel)));
   for(let i=0;i<n;i++)s+=`<circle cx="${dots[i][0]}" cy="${dots[i][1]}" r="2.8" fill="${LINE}" opacity="${.3+.55*fluxRel}" data-tip="${esc('青色点的多少表示穿过线圈B的磁通量相对大小；端视示意，不表示方向规律。')}"/>`;
  }
  const a1=Math.PI/2+g,a2=Math.PI/2+2*Math.PI-g;
  for(const d of [0,-6,-12]){
   const rx2=rx+d,ry2=ry+d*.82;
   const x1=cx+rx2*Math.cos(a1),y1=cy+ry2*Math.sin(a1),x2=cx+rx2*Math.cos(a2),y2=cy+ry2*Math.sin(a2);
   s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rx2} ${ry2} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${GREEN}" stroke-width="3.2" stroke-linecap="round" data-tip="${esc('线圈B（外线圈）只接电流计。底部缺口让线圈A的引线穿过，缺口处没有连接。')}"/>`;
  }
  for(const d of [0,-6]){
   s+=`<ellipse cx="${cx}" cy="${cy}" rx="${irx+d}" ry="${iry+d*.9}" fill="none" stroke="${COIL}" stroke-width="3.2" data-tip="${esc('线圈A（内线圈）接电源、开关和滑动变阻器。')}"/>`;
  }
  return s;
 }
 function drawCoilMode(){
  const cx=295,cy=150,orx=84,ory=70,irx=42,iry=35;
  const fluxRel=clampN(Math.abs(dc.phi)/2.9e-4,0,1);
  let s=txt(340,22,'双线圈实验：A、B导线不相连','th','middle','教材双线圈实验的端视示意：沿线圈轴线看，线圈A套在线圈B里面；A接电源、开关和滑动变阻器，B接电流计，两回路靠变化的磁场联系。');
  s+=drawCoilPairEnd(cx,cy,orx,ory,irx,iry,fluxRel);
  s+=txt(120,136,'端视示意','ts','middle','沿线圈轴线方向看。');
  s+=txt(120,158,'A 套在 B 内','ts','middle','两个线圈彼此绝缘。');
  s+=txt(120,180,'导线不相连','ts','middle','绿色、橙色导线没有连接点。');
  const by=326;
  s+=poly([[cx-11,cy+iry],[cx-11,278],[246,278],[246,by]],COIL,3,'橙色导线只属于线圈A电路：从线圈A向下引出，穿过外线圈底部留出的缺口，再接到电源。与绿色导线没有连接点。');
  s+=poly([[cx+11,cy+iry],[cx+11,278],[502,278],[502,by]],COIL,3,'橙色导线只属于线圈A电路：另一端同样向下穿过缺口，沿下方回路连回滑动变阻器。与绿色导线没有连接点。');
  s+=drawBatteryH(280,by);
  s+=poly([[314,by],[334,by]],COIL,3,'电源与开关相连。');
  s+=drawSwitchH(360,by,dc.closed);
  s+=poly([[392,by],[402,by]],COIL,3,'开关与滑动变阻器相连。');
  s+=drawRheostatH(444,by,dc.R);
  const mx=600,my=120,r=31;
  s+=poly([[cx-12,cy-ory],[cx-12,40],[mx-r,40],[mx-r,my]],GREEN,3,'绿色导线只属于线圈B电路：从线圈B顶部向上引出，再接到电流计。与橙色导线没有连接点。');
  s+=poly([[cx+12,cy-ory],[cx+12,54],[mx+r,54],[mx+r,my]],GREEN,3,'绿色导线只属于线圈B电路：另一端同样从顶部向上引出接电流计。与橙色导线没有连接点。');
  s+=drawGalvo(mx,my,dc.needle,'电流计','线圈B电流计：开关闭合、断开或滑片移动使磁通量变化时，指针偏转。',r);
  s+=txt(60,30,'A中电流','ts','start','电流表用能量条简化表示。');
  const iw=130,ih=12,ifill=clampN(dc.current/.75,0,1)*iw;
  s+=`<rect x="60" y="40" width="${iw}" height="${ih}" rx="6" fill="var(--track)"/><rect x="60" y="40" width="${ifill}" height="${ih}" rx="6" fill="${WIRE}"/>`;
  s+=txt(60,68,xf(dc.current)+' A','tm','start','线圈A中的电流。');
  const changing=Math.abs(dc.dphi)>1e-6;
  s+=txt(340,415,changing?'A中电流和穿过B的磁通量正在变化':(dc.closed?'开关闭合后若电流稳定，磁通量不变':'开关断开：A中没有持续电流'),'ts','middle','根据实际磁通量变化率判断；观察稳定与变化两种情况的区别。');
  scene.innerHTML=s;
  readout.innerHTML=metric('线圈A电流',xf(dc.current)+' A')+metric('变阻器电阻',xf(dc.R)+' Ω')+metric('穿过B的磁通量 Φ',xf(dc.phi*1000)+' mWb')+metric('磁通量变化率',signed(dc.dphi*1000,'mWb/s'))+metric('B中感应电流（模型）',signed(dc.induced*1000,'mA'))+metric('电流计偏转',percent(dc.needle*100))+metric('开关状态',dc.closed?'闭合':'断开')+metric('结论',Math.abs(dc.dphi)>1e-6?'磁通量正在变化':'磁通量不变或几乎不变');
 }
 function updateLabels(){
  $('eiOPos').textContent=Math.round(mg.pos)+'%';
  $('eiOSpeed').textContent=String(Math.round(val('eiSpeed')));
  $('eiOCoil').textContent=coils[mg.coil].name;
  $('eiOMove').textContent=mg.target==null?'停止':mg.action;
  $('eiOSwitch').textContent=dc.closed?'闭合':'断开';
  $('eiOR').textContent=xf(dc.R)+' Ω';
  $('eiODemo').textContent=dc.slideTarget==null?'手动':(dc.slideRate>20?'快速移动中':'慢速移动中');
 }
 function render(){
  $('magnetControls').style.display=mode==='magnet'?'grid':'none';
  $('coilControls').style.display=mode==='coils'?'grid':'none';
  updateLabels();
  if(mode==='magnet')drawMagnetMode();else drawCoilMode();
 }
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden){
   magnetPhysics(dt);coilPhysics(dt);render();
  }
  requestAnimationFrame(loop);
 }
 document.querySelectorAll('[data-eimode]').forEach(b=>b.onclick=()=>{mode=b.dataset.eimode;document.querySelectorAll('[data-eimode]').forEach(q=>q.classList.toggle('on',q===b));render()});
 document.querySelectorAll('[data-eicoil]').forEach(b=>b.onclick=()=>{mg.coil=b.dataset.eicoil;document.querySelectorAll('[data-eicoil]').forEach(q=>q.classList.toggle('on',q===b));mg.peak=0;mg.needle=0;mg.current=0;mg.dphi=0;mg.snap=true;render()});
 $('eiPos').addEventListener('input',e=>{mg.pos=+e.target.value;mg.target=null;mg.action='手动';render()});
 $('eiSpeed').addEventListener('input',render);
 $('eiInsert').onclick=()=>{mg.target=95;mg.action='插入中';mg.peak=0};
 $('eiPull').onclick=()=>{mg.target=5;mg.action='拔出中';mg.peak=0};
 $('eiStop').onclick=()=>{mg.target=null;mg.action='停止'};
 $('eiReset').onclick=()=>{mg.pos=15;mg.target=null;mg.action='停止';mg.peak=0;mg.needle=0;mg.current=0;mg.dphi=0;mg.snap=true;$('eiPos').value=15;render()};
 $('eiCloseSwitch').onclick=()=>{dc.closed=true};
 $('eiOpenSwitch').onclick=()=>{dc.closed=false};
 $('eiR').addEventListener('input',e=>{dc.R=+e.target.value;dc.slideTarget=null;dc.action='手动';render()});
 const startSlideDemo=rate=>{dc.slideTarget=dc.R>12?8:60;dc.slideRate=rate};
 $('eiSlowSlide').onclick=()=>startSlideDemo(8);
 $('eiFastSlide').onclick=()=>startSlideDemo(45);
 $('eiStopSlide').onclick=()=>{dc.slideTarget=null};
 render();requestAnimationFrame(loop);
}

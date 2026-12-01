/* 涡流、电磁阻尼、电磁驱动实验台：三个情境共用一套模型，逐帧积分渲染。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',METAL='#94a3b8',BC='#0891b2',CUR='#7c3aed',MOVE='#ea580c',GRAY='#64748b',HEAT='#b91c1c',COIL='#d97706',GREEN='#059669';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 let lastTs=null;
 const ed={
  mode:'heat',
  heat:{on:false,freq:50,struct:'solid',temp:20,power:0,eddy:0,phase:0},
  pend:{angle:0,vel:0,releaseAngle:45,released:false,slotted:false,fieldOn:true,swings:0,halfSwings:0,prevVelSign:0,stopped:true,maxAngle:0},
  drive:{on:false,magnetRpm:60,magnetAngle:0,frameRpm:0,frameAngle:0,load:false,slip:0}
 };
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2.5,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function arrow(x1,y1,x2,y2,c,label,tip,w=3,lx=10,ly=0){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<3)return'';
  const ux=dx/L,uy=dy/L,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}>${line(x1,y1,bx,by,c,w)}${head(x2,y2,Math.atan2(dy,dx),c,7)}${label?txt(x2+lx,y2+ly,label,'tm','start'):''}</g>`;
 }
 function eddyLoop(x,y,rx,ry,dir,strength,phase,n=2,tip){
  const st=clampN(strength,0,1);if(st<.02)return'';
  const w=1.4+2.4*st;
  let s=`<g${tip?` data-tip="${esc(tip)}"`:''}><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${CUR}" stroke-width="${w}" opacity="${(.3+.65*st).toFixed(2)}"/>`;
  for(let k=0;k<n;k++){
   const a=phase+k*2*Math.PI/n;
   const px=x+rx*Math.cos(a),py=y+ry*Math.sin(a);
   const tangent=Math.atan2(ry*Math.cos(a),-rx*Math.sin(a));
   const ang=dir==='cw'?tangent:tangent+Math.PI;
   s+=head(px,py,ang,CUR,4.5+2.5*st);
  }
  return s+'</g>';
 }
 function block(x,y,w,h,heat,laminated,tip){
  let s=`<g${tip?` data-tip="${esc(tip)}"`:''}>`;
  if(heat>.02)s+=`<rect x="${x-w/2-6}" y="${y-h/2-6}" width="${w+12}" height="${h+12}" rx="14" fill="${HEAT}" opacity="${(heat*.4).toFixed(2)}"/>`;
  s+=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="#cbd5e1" opacity=".6" stroke="var(--border-strong)" stroke-width="1.4"/>`;
  if(laminated)for(let i=1;i<7;i++){const yy=y-h/2+h*i/7;s+=`<line x1="${x-w/2+2}" y1="${yy}" x2="${x+w/2-2}" y2="${yy}" stroke="var(--surface)" stroke-width="3"/>`}
  return s+'</g>';
 }
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}

 /* ---------- 物理 ---------- */
 function physics(dt){
  /* 涡流加热 */
  const h=ed.heat;
  h.freq=ed.mode==='heat'?val('edMain'):h.freq;
  if(h.on){
   const k=h.struct==='solid'?1:.05;
   h.eddy=h.freq/120*k;
   h.power=2400*h.eddy*h.eddy;
  }else{h.eddy=0;h.power=0}
  const heatCap=420,cool=.018;
  h.temp+=((h.power/heatCap)-cool*(h.temp-20))*dt;
  h.temp=clampN(h.temp,20,320);
  h.phase+=dt*(h.on?2+h.freq/18:0);
  /* 阻尼摆 */
  const p=ed.pend;
  if(ed.mode==='pendulum'&&!p.released)p.releaseAngle=val('edMain');
  if(p.released&&!p.stopped){
   const gL=9.8;
   let acc=-gL*Math.sin(p.angle);
   const deg=Math.abs(p.angle*180/Math.PI);
   const inZone=deg<33&&p.fieldOn;
   p.inBand=inZone;
   p.zone=!p.fieldOn?'off':deg>=33?'out':(p.angle*p.vel<0?'entering':'leaving');
   if(inZone){
    const c=p.slotted?2.5*.08:2.5;
    acc+=-c*p.vel;
   }
   acc+=-.015*p.vel;
   p.vel+=acc*dt;
   p.angle+=p.vel*dt;
   const sign=p.vel>0?1:p.vel<0?-1:0;
   if(sign!==0&&p.prevVelSign!==0&&sign!==p.prevVelSign){
    p.halfSwings++;
    if(p.halfSwings%2===0)p.swings++;
   }
   if(sign!==0)p.prevVelSign=sign;
   if(Math.abs(p.vel)<.02&&Math.abs(p.angle)<.02)p.stopped=true;
  }
  /* 电磁驱动 */
  const d=ed.drive;
  if(ed.mode==='drive')d.magnetRpm=val('edMain');
  const wm=d.on?d.magnetRpm:0;
  d.magnetAngle+=wm/60*2*Math.PI*dt;
  const slip=wm-d.frameRpm;
  d.slip=slip;
  const torque=.9*slip;
  const fric=(d.load?.55:.12)*d.frameRpm;
  d.frameRpm+=(torque-fric)*dt*.55;
  if(d.frameRpm<0)d.frameRpm=0;
  if(!d.on&&d.frameRpm<.05)d.frameRpm=0;
  d.frameAngle+=d.frameRpm/60*2*Math.PI*dt;
 }

 /* ---------- 画面 ---------- */
 function renderHeat(){
  const h=ed.heat;
  const heatK=clampN((h.temp-20)/180,0,1);
  let s=txt(340,24,'涡流加热：变化的磁场平行穿过金属板','th','middle','线圈绕在金属板上，磁感线沿金属板平面穿过。');
  const lam=h.struct==='laminated';
  s+=block(340,150,240,120,heatK,lam,lam?'绝缘叠片：片平面与磁感线平行，涡流回路被绝缘层切碎。':'整块金属：涡流回路畅通。');
  /* 磁感线：水平穿过金属板（平行于片平面） */
  if(h.on)for(const yy of [118,150,182])s+=arrow(232,yy,448,yy,BC,'','变化的磁感线平行于金属板（片）平面穿过。',2.4,0,0);
  if(h.on)s+=txt(474,186,'磁感线平行于','tiny','start','磁感线与硅钢片平面平行。')+txt(474,204,'片平面穿过','tiny','start');
  /* 涡流 */
  if(h.eddy>.005){
   const st=clampN(h.eddy*3,0,1);
   if(lam){
    /* 叠片：涡流被限制在单片薄层内的小回路。片层 pitch 120/7≈17px，中心 y=98.5+17k */
    const bands=[98.6,132.9,167.1];
    bands.forEach((yy,i)=>{
     s+=eddyLoop(320+(i%2)*44,yy,26,5.5,i%2?'ccw':'cw',st,h.phase*(i%2?-1:1)*.4+i,1,'涡流被限制在单片薄层内：回路小、电阻大。');
    });
   }else{
    s+=eddyLoop(330,150,34,46,'cw',st,h.phase,3,'整块金属中的涡流大回路。');
    s+=eddyLoop(394,150,30,44,'ccw',st*.85,-h.phase,2);
   }
  }
  /* 线圈：绕在金属板左段（上下两排截面圆） */
  let coil='';
  for(let i=0;i<4;i++){
   coil+=`<circle cx="${248+i*30}" cy="76" r="11" fill="none" stroke="${COIL}" stroke-width="3.4"/>`;
   coil+=`<circle cx="${248+i*30}" cy="224" r="11" fill="none" stroke="${COIL}" stroke-width="3.4"/>`;
  }
  s+=`<g data-tip="${esc('线圈绕在金属板上，通入迅速变化的电流，产生沿板平面穿过的变化磁场。')}">${coil}</g>`;
  s+=txt(288,254,'线圈（绕在金属板上，通迅速变化的电流）','ts');
  /* 温度条 */
  const tx=590,ty=110,th=200;
  const frac=clampN((h.temp-20)/300,0,1);
  s+=`<rect x="${tx-11}" y="${ty}" width="22" height="${th}" rx="10" fill="var(--track)"/><rect x="${tx-11}" y="${ty+th*(1-frac)}" width="22" height="${th*frac}" rx="10" fill="${HEAT}"/>`;
  s+=txt(tx,ty-16,'温度','ts')+txt(tx,ty+th+18,xf(h.temp)+' ℃','tm','middle','金属板温度（教学模型）。');
  s+=txt(tx-60,ty+20,'320 ℃','tiny','end')+txt(tx-60,ty+th-6,'20 ℃','tiny','end');
  const state=h.on?(lam?'叠片：磁感线平行片平面，涡流被切碎':'整块金属：涡流回路畅通'):'电源断开：无涡流';
  s+=txt(250,392,state,'ts','middle','接通电源后才有变化磁场。');
  scene.innerHTML=s;
  readout.innerHTML=metric('电源',h.on?'接通':'断开')+metric('电流频率',h.freq+' Hz')+metric('铁芯结构',lam?'绝缘叠片':'整块金属')+metric('涡流强度（相对）',xf(h.eddy))+metric('发热功率',xf(h.power)+' W')+metric('金属板温度',xf(h.temp)+' ℃')+metric('净温度变化率',(h.power/420-.018*(h.temp-20)>=0?'+':'−')+xf(Math.abs(h.power/420-.018*(h.temp-20)))+' ℃/s');
 }
 function renderPend(){
  const p=ed.pend;
  const px0=340,py0=64,L=210;
  const px=px0+Math.sin(p.angle)*L,py=py0+Math.cos(p.angle)*L;
  let s=txt(340,24,'电磁阻尼摆：铝片摆进出磁场','th','middle','进出磁场时涡流的安培力阻碍运动。');
  /* 磁场区域 */
  const fx=340,fy=330,fw=190,fh=110;
  if(p.fieldOn){
   s+=`<rect x="${fx-fw/2}" y="${fy-fh/2}" width="${fw}" height="${fh}" rx="8" fill="${BC}" opacity=".08" stroke="${BC}" stroke-width="1.3" stroke-dasharray="6 5"/>`;
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const xx=fx-fw/2+28+i*44,yy=fy-22+j*44;
    s+=`<line x1="${xx-5}" y1="${yy-5}" x2="${xx+5}" y2="${yy+5}" stroke="${BC}" stroke-width="2" opacity=".8"/><line x1="${xx+5}" y1="${yy-5}" x2="${xx-5}" y2="${yy+5}" stroke="${BC}" stroke-width="2" opacity=".8"/>`;
   }
   s+=txt(fx,fy+fh/2+16,'磁场区域 ⊗ 垂直纸面向内','ts');
  }else s+=txt(fx,fy+16,'（磁场已关闭）','ts');
  /* 摆 */
  s+=`<circle cx="${px0}" cy="${py0}" r="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2"/>`;
  s+=line(px0,py0,px,py,GRAY,4);
  const rot=p.angle*180/Math.PI;
  const pw=64,ph=86;
  s+=`<g transform="rotate(${rot} ${px} ${py})" data-tip="${esc(p.slotted?'开口铝片：槽缝切断涡流回路。':'完整铝片：涡流回路畅通。')}"><rect x="${px-pw/2}" y="${py-ph/2}" width="${pw}" height="${ph}" rx="6" fill="#cbd5e1" opacity=".85" stroke="var(--border-strong)" stroke-width="1.6"/>`;
  if(p.slotted)for(let i=-1;i<=1;i++)s+=`<rect x="${px+i*18-3.5}" y="${py-ph/2+8}" width="7" height="${ph-16}" rx="3.5" fill="var(--surface1)" stroke="${GRAY}" stroke-width="1"/>`;
  s+=`</g>`;
  /* 涡流：只在进出磁场边界时产生；进入为逆时针、离开反转 */
  const degA=p.angle*180/Math.PI;
  const zone=p.zone||'out';
  const speedK=clampN(Math.abs(p.vel)/3,0,1);
  if(p.inBand&&speedK>.03){
   const st=speedK*(p.slotted?.12:1);
   const dir=zone==='entering'?'ccw':'cw';
   if(p.slotted){
    s+=eddyLoop(px,py,8,12,dir,st,0,1,'开口铝片：涡流只能在窄条里打转，又小又弱。');
   }else{
    s+=eddyLoop(px,py,22,32,dir,st,0,2,zone==='entering'?'进入磁场：磁通量增大，涡流逆时针。':'离开磁场：磁通量减小，涡流反转为顺时针。');
   }
  }
  /* 阻尼力箭头 */
  if(p.inBand&&speedK>.1&&!p.slotted){
   const dirX=-Math.sign(p.vel)*Math.cos(p.angle);
   s+=arrow(px,py-ph/2-14,px+dirX*52,py-ph/2-14,RED,'F 阻碍运动','安培力总是阻碍运动。',3,8,-8);
  }
  /* 左侧说明 */
  const zoneMsg=zone==='off'?'磁场关闭：只剩微小摩擦':zone==='out'?'在磁场外：无涡流':zone==='entering'?'向磁场中心运动：磁通增大，涡流逆时针':'远离磁场中心：磁通减小，涡流顺时针';
  const stateMsg=!p.released?'点击“释放摆片”开始':p.stopped?'摆已停下：机械能被涡流耗散':zoneMsg;
  s+=txt(120,120,stateMsg,'ts','middle','磁场区域有限：向中心运动时磁通增大、远离时减小，涡流方向随之反转。');
  s+=txt(120,150,'释放角 '+Math.round(p.releaseAngle)+'°','tiny');
  scene.innerHTML=s;
  readout.innerHTML=metric('摆片',p.slotted?'开口铝片':'完整铝片')+metric('磁场',p.fieldOn?'有':'无')+metric('状态',!p.released?'待释放':p.stopped?'已停下':'摆动中')+metric('当前摆角',xf(degA)+' °')+metric('摆速（相对）',xf(Math.abs(p.vel)))+metric('涡流状态',p.fieldOn?(zone==='entering'?'产生中：逆时针':zone==='leaving'?'产生中：顺时针（反转）':'无（磁场外）'):'无（无磁场）')+metric('已摆动次数',String(p.swings))+metric('阻尼强度',p.fieldOn?(p.slotted?'很弱（约 8%）':'进出磁场时强'):'几乎为零');
 }
 function renderDrive(){
  const d=ed.drive;
  const x=300,y=210,R=86;
  let s=txt(340,24,'电磁驱动：旋转磁体拖动铝框','th','middle','磁场相对铝框运动 → 涡流 → 安培力拖动。');
  /* 旋转磁体 */
  const ma=d.magnetAngle;
  s+=`<g transform="rotate(${ma*180/Math.PI} ${x} ${y})"><rect x="${x-34}" y="${y-R-30}" width="68" height="38" rx="7" fill="${RED}" opacity=".88"/><rect x="${x-34}" y="${y+R-8}" width="68" height="38" rx="7" fill="${BLUE}" opacity=".88"/><text x="${x}" y="${y-R-11}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="14" font-weight="700">N</text><text x="${x}" y="${y+R+11}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="14" font-weight="700">S</text></g>`;
  /* 铝框 */
  const fa=d.frameAngle,fw=Math.abs(Math.cos(fa))*52+7;
  s+=`<g data-tip="${esc('铝框（闭合导体框）：被旋转磁场拖着转，但总慢一些。')}"><rect x="${x-fw/2}" y="${y-48}" width="${fw}" height="96" rx="6" fill="none" stroke="#94a3b8" stroke-width="5.5" opacity=".95"/><rect x="${x-fw/2}" y="${y-48}" width="${fw}" height="96" rx="6" fill="none" stroke="var(--border-strong)" stroke-width="1.1"/></g>`;
  const slipK=clampN(Math.abs(d.slip)/90,0,1);
  if(slipK>.02&&d.on)s+=eddyLoop(x,y,Math.max(8,fw/2-4),34,'cw',slipK,d.frameAngle,2,'转速差维持涡流；转速差越大涡流越强。');
  /* 转动方向弧箭头 */
  if(d.on){
   const a0=2.1,a1=2.9;
   s+=`<path d="M${x+Math.cos(a0)*(R+46)} ${y+Math.sin(a0)*(R+46)} A${R+46} ${R+46} 0 0 1 ${x+Math.cos(a1)*(R+46)} ${y+Math.sin(a1)*(R+46)}" fill="none" stroke="${MOVE}" stroke-width="3.2"/>`;
   s+=head(x+Math.cos(a1)*(R+46),y+Math.sin(a1)*(R+46),a1+Math.PI/2,MOVE,7);
  }
  s+=txt(x,y+R+66,d.on?'磁体旋转中':'磁体静止','ts');
  /* 转速对比条 */
  const bx=520,bw=24,by=120,bh=180,scale=v=>clampN(v/180,0,1)*bh;
  s+=txt(bx,88,'转速对比','ts');
  s+=`<rect x="${bx-34}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="var(--track)"/><rect x="${bx-34}" y="${by+bh-scale(d.on?d.magnetRpm:0)}" width="${bw}" height="${scale(d.on?d.magnetRpm:0)}" rx="6" fill="${MOVE}"/>`;
  s+=`<rect x="${bx+12}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="var(--track)"/><rect x="${bx+12}" y="${by+bh-scale(d.frameRpm)}" width="${bw}" height="${scale(d.frameRpm)}" rx="6" fill="${CUR}"/>`;
  s+=txt(bx-22,by+bh+18,'磁体','tiny')+txt(bx+24,by+bh+18,'铝框','tiny');
  s+=txt(bx-22,by-12,Math.round(d.on?d.magnetRpm:0)+'','tiny')+txt(bx+24,by-12,Math.round(d.frameRpm)+'','tiny');
  const msg=!d.on?'启动磁体，铝框会被拖着转起来':d.slip<-2?'铝框瞬时快于磁体：涡流反向，起制动作用':d.frameRpm<1?'起动中：转速差大，涡流强，驱动力大':Math.abs(d.slip)<2?'接近同步——注意仍有微小转速差':'稳定拖动：铝框靠转速差维持驱动力';
  s+=txt(300,398,msg,'ts','middle','稳定拖动时铝框总慢于磁体；磁体突然减速时铝框会瞬时反超，涡流反向制动。');
  scene.innerHTML=s;
  readout.innerHTML=metric('磁体',d.on?'旋转中':'静止')+metric('磁体转速',Math.round(d.on?d.magnetRpm:0)+' r/min')+metric('铝框转速',xf(d.frameRpm)+' r/min')+metric('转速差（滑差）',(d.slip<-.5?'−':'')+xf(Math.abs(d.slip))+' r/min'+(d.slip<-.5?'（制动）':''))+metric('涡流强度（相对）',xf(slipK))+metric('驱动力（相对）',(d.slip<0?'−':'')+xf(Math.abs(.9*d.slip/60)))+metric('负载',d.load?'有':'无');
 }
 function render(){
  if(ed.mode==='heat')renderHeat();
  else if(ed.mode==='pendulum')renderPend();
  else renderDrive();
  syncControls();
 }
 function syncControls(){
  const m=ed.mode;
  $('edPower').style.display=m==='heat'?'':'none';
  $('edRelease').style.display=m==='pendulum'?'':'none';
  $('edSpin').style.display=m==='drive'?'':'none';
  $('edStructs').closest('.ctl').style.display=m==='heat'?'':'none';
  $('edAuxs').closest('.ctl').style.display=m==='pendulum'?'':'none';
  $('edLoads').closest('.ctl').style.display=m==='drive'?'':'none';
  $('edFields').closest('.ctl').style.display=m==='pendulum'?'':'none';
  const main=$('edMain');
  if(m==='heat'){
   $('edMainLabel').textContent='电流频率';
   main.min=20;main.max=120;main.step=1;
   $('edOMain').textContent=Math.round(ed.heat.freq)+' Hz';
  }else if(m==='pendulum'){
   $('edMainLabel').textContent='释放角度';
   main.min=15;main.max=75;main.step=1;
   $('edOMain').textContent=Math.round(ed.pend.releaseAngle)+' °';
  }else{
   $('edMainLabel').textContent='磁体转速';
   main.min=20;main.max=180;main.step=2;
   $('edOMain').textContent=Math.round(ed.drive.magnetRpm)+' r/min';
  }
 }
 /* ---------- 数据接口（验证用） ---------- */
 window.eddyData=function(){
  const h=ed.heat,p=ed.pend,d=ed.drive;
  return{mode:ed.mode,
   heat:{on:h.on,freq:h.freq,struct:h.struct,eddy:h.eddy,power:h.power,temp:h.temp},
   pend:{released:p.released,slotted:p.slotted,fieldOn:p.fieldOn,angle:p.angle*180/Math.PI,vel:p.vel,swings:p.swings,stopped:p.stopped,releaseAngle:p.releaseAngle,zone:p.zone,inBand:!!p.inBand},
   drive:{on:d.on,magnetRpm:d.magnetRpm,frameRpm:d.frameRpm,slip:d.slip,load:d.load}};
 };
 function loop(ts){
  if(lastTs==null)lastTs=ts;
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(!document.hidden){physics(dt);render()}
  requestAnimationFrame(loop);
 }
 /* ---------- 控件 ---------- */
 document.querySelectorAll('[data-edmode]').forEach(b=>b.onclick=()=>{
  ed.mode=b.dataset.edmode;
  document.querySelectorAll('[data-edmode]').forEach(q=>q.classList.toggle('on',q===b));
  if(ed.mode==='heat'){$('edMain').value=ed.heat.freq}
  else if(ed.mode==='pendulum'){$('edMain').value=ed.pend.releaseAngle}
  else{$('edMain').value=ed.drive.magnetRpm}
  render();
 });
 document.querySelectorAll('[data-edstruct]').forEach(b=>b.onclick=()=>{
  ed.heat.struct=b.dataset.edstruct;
  document.querySelectorAll('[data-edstruct]').forEach(q=>q.classList.toggle('on',q===b));
  render();
 });
 document.querySelectorAll('[data-edaux]').forEach(b=>b.onclick=()=>{
  ed.pend.slotted=b.dataset.edaux==='slotted';ed.pend.released=false;ed.pend.angle=0;ed.pend.vel=0;ed.pend.stopped=true;ed.pend.swings=0;ed.pend.halfSwings=0;ed.pend.prevVelSign=0;
  document.querySelectorAll('[data-edaux]').forEach(q=>q.classList.toggle('on',q===b));
  render();
 });
 document.querySelectorAll('[data-edload]').forEach(b=>b.onclick=()=>{
  ed.drive.load=b.dataset.edload==='on';
  document.querySelectorAll('[data-edload]').forEach(q=>q.classList.toggle('on',q===b));
  render();
 });
 document.querySelectorAll('[data-edfield]').forEach(b=>b.onclick=()=>{
  ed.pend.fieldOn=b.dataset.edfield==='on';
  document.querySelectorAll('[data-edfield]').forEach(q=>q.classList.toggle('on',q===b));
  render();
 });
 $('edMain').addEventListener('input',()=>{
  if(ed.mode==='heat')ed.heat.freq=val('edMain');
  else if(ed.mode==='pendulum'){ed.pend.releaseAngle=val('edMain');if(!ed.pend.released){ed.pend.angle=0}}
  else ed.drive.magnetRpm=val('edMain');
  render();
 });
 $('edPower').onclick=()=>{
  ed.heat.on=!ed.heat.on;
  $('edPower').textContent=ed.heat.on?'⏻ 断开电源':'⏻ 接通电源';
  render();
 };
 $('edRelease').onclick=()=>{
  const p=ed.pend;
  p.released=true;p.stopped=false;p.swings=0;p.halfSwings=0;p.prevVelSign=0;
  p.angle=p.releaseAngle*Math.PI/180;p.vel=0;
  render();
 };
 $('edSpin').onclick=()=>{
  ed.drive.on=!ed.drive.on;
  $('edSpin').textContent=ed.drive.on?'↻ 停止磁体':'↻ 启动磁体';
  render();
 };
 $('edReset').onclick=()=>{
  if(ed.mode==='heat'){ed.heat.temp=20;ed.heat.on=false;$('edPower').textContent='⏻ 接通电源'}
  else if(ed.mode==='pendulum'){const p=ed.pend;p.released=false;p.angle=0;p.vel=0;p.stopped=true;p.swings=0;p.halfSwings=0;p.prevVelSign=0}
  else{const d=ed.drive;d.on=false;d.frameRpm=0;d.slip=0;$('edSpin').textContent='↻ 启动磁体'}
  render();
 };
 render();requestAnimationFrame(loop);
}

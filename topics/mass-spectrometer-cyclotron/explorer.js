/* 回旋加速器同步实验台：轨迹由归一化洛伦兹力 + 缝隙交变电场逐帧积分，不用手画螺旋。 */
let cycPlaying=true,cycT=0,cycLast=null,cycParticle='proton',cycSpeed=1,cycSim=null,cycEndNotified=false;
const CYC_E=1.6e-19,CYC_MP=1.67e-27;
const CYC_GAP=.08,CYC_DT=.006,CYC_SAMPLE=.025;
const CYC_CX=218,CYC_CY=211,CYC_SCALE=126,CYC_RVIS=148;
const CYC_PARTICLES={
 proton:{label:'质子',z:1,a:1},
 deuteron:{label:'氘核',z:1,a:2},
 alpha:{label:'α粒子',z:2,a:4}
};
function cycSup(n){return String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹')}
function cycSci(v,unit){
 if(!Number.isFinite(v))return'无定义';
 if(v===0)return'0 '+unit;
 const a=Math.abs(v);
 if(a>=.001&&a<10000)return xf(v)+' '+unit;
 const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
 return m.toFixed(2)+'×10'+cycSup(e)+' '+unit;
}
function cycEnergyMeV(v){
 if(v>=1)return v.toFixed(3)+' MeV';
 if(v>=.001)return (v*1000).toFixed(1)+' keV';
 return v.toFixed(4)+' MeV';
}
function cycParticleDef(){return CYC_PARTICLES[cycParticle]||CYC_PARTICLES.proton}
function cycPhys(){
 const p=cycParticleDef();
 const q=p.z*CYC_E,m=p.a*CYC_MP;
 const U=+$('cycU').value*1000,B=+$('cycB').value,R=+$('cycR').value,ratio=+$('cycRatio').value;
 const omega=q*B/m,T=2*Math.PI/omega,f0=omega/(2*Math.PI);
 const vmax=omega*R,kmax=.5*m*vmax*vmax,kmaxMeV=kmax/CYC_E/1e6;
 const dK=q*U,dKkeV=dK/CYC_E/1000;
 const Nideal=kmax/dK;
 const refT=2*Math.PI*CYC_MP/(CYC_E*.5);
 /* 帽值范围覆盖全部可调参数：氘核/α粒子在 B=0.40 T 时比值最大为 1.55 s，
    质子在 B=0.80 T 时最小为 0.39 s，因此滑块范围内动画周期比例不会被压缩。 */
 const halfDisplay=Math.max(.36,Math.min(1.6,.62*(T/refT)));
 return{p,q,m,U,B,R,ratio,omega,T,f0,vmax,kmax,kmaxMeV,dK,dKkeV,Nideal,halfDisplay,label:p.label,z:p.z,a:p.a};
}
/* 归一化方程：q/m=1、B=1、R=1。x=0 是竖直缝隙中心，缝隙内电场只有 x 方向；
   频率比 ratio=1 时，方波符号每半个回旋周期翻转一次。 */
function cycBuild(){
 const ph=cycPhys();
 const ratio=ph.ratio,g=CYC_GAP;
 const Nideal=Math.max(1,ph.Nideal);
 const E=0.5/(Nideal*g);
 const sync=Math.abs(ratio-1)<1e-9;
 const idealEnd=(Math.ceil(Nideal)+.5)*Math.PI;
 const maxTau=sync?Math.min(Math.max(idealEnd*1.18,30*Math.PI),220*Math.PI):60*Math.PI;
 let x=0,y=0,vx=.005,vy=0,tau=0,side=null,primed=false,finished=false,finishTau=null,noMoreE=false,firstPass=true,maxV=0,maxAbs=0;
 const pts=[[tau,x,y,vx,vy]],events=[];
 let lastSample=0;
 const fieldSign=t=>Math.sin(ratio*t)>=0?1:-1;
 while(tau<maxTau){
  const h=CYC_DT;
  const efield=(xx,tt)=>(Math.abs(xx)<=g/2&&!noMoreE)?E*fieldSign(tt)*(firstPass?2:1):0;
  const deriv=(xx,yy,vxx,vyy,tt)=>[vxx,vyy,vyy+efield(xx,tt),-vxx];
  const k1=deriv(x,y,vx,vy,tau);
  const k2=deriv(x+h*k1[0]/2,y+h*k1[1]/2,vx+h*k1[2]/2,vy+h*k1[3]/2,tau+h/2);
  const k3=deriv(x+h*k2[0]/2,y+h*k2[1]/2,vx+h*k2[2]/2,vy+h*k2[3]/2,tau+h/2);
  const k4=deriv(x+h*k3[0],y+h*k3[1],vx+h*k3[2],vy+h*k3[3],tau+h);
  x+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
  y+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
  vx+=h*(k1[2]+2*k2[2]+2*k3[2]+k4[2])/6;
  vy+=h*(k1[3]+2*k2[3]+2*k3[3]+k4[3])/6;
  tau+=h;
  const sp=Math.hypot(vx,vy);
  maxV=Math.max(maxV,sp);
  maxAbs=Math.max(maxAbs,Math.hypot(x,y));
  if(Math.abs(x)>g/2){
   const ns=x>0?1:-1;
   if(side===null){
    events.push({tau,kind:'首次加速离开缝隙'});
    primed=true;
    side=ns;
    firstPass=false;
   }else if(ns!==side){
    events.push({tau,kind:'过缝完成'});
    side=ns;
   }
  }
  if(tau-lastSample>=CYC_SAMPLE){
   pts.push([tau,x,y,vx,vy]);
   lastSample=tau;
  }
  if(!finishTau&&primed&&sp>=1){
   finishTau=tau+Math.PI/2;
   noMoreE=true;
  }
  if(finishTau&&tau>=finishTau){
   finished=true;
   break;
  }
 }
 if(!pts.length||pts[pts.length-1][0]!==tau)pts.push([tau,x,y,vx,vy]);
 return{pts,events,endTau:tau,finished,maxV,maxAbs,ph,ratio,gap:g,E,Nideal,maxTau};
}
function cycStateAt(sim,tau){
 const pts=sim.pts;
 if(tau<=0)return{x:pts[0][1],y:pts[0][2],vx:pts[0][3],vy:pts[0][4],tau:0};
 const last=pts[pts.length-1];
 if(tau>=last[0])return{x:last[1],y:last[2],vx:last[3],vy:last[4],tau:last[0]};
 let lo=0,hi=pts.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(pts[mid][0]<=tau)lo=mid;else hi=mid}
 const a=pts[lo],b=pts[hi],f=(tau-a[0])/Math.max(1e-12,b[0]-a[0]);
 return{x:a[1]+(b[1]-a[1])*f,y:a[2]+(b[2]-a[2])*f,vx:a[3]+(b[3]-a[3])*f,vy:a[4]+(b[4]-a[4])*f,tau};
}
function cycScreen(x,y){return[CYC_CX+CYC_SCALE*x,CYC_CY-CYC_SCALE*y]}
function cycPolyline(pts,maxCount=2200){
 if(pts.length<2)return'';
 const stride=Math.max(1,Math.ceil(pts.length/maxCount)),out=[];
 for(let i=0;i<pts.length;i+=stride)out.push(cycScreen(pts[i][1],pts[i][2]).map(v=>v.toFixed(1)).join(','));
 const last=pts[pts.length-1],lastS=cycScreen(last[1],last[2]).map(v=>v.toFixed(1)).join(',');
 if(out[out.length-1]!==lastS)out.push(lastS);
 return out.join(' ');
}
function cycHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function cycArrow(x1,y1,x2,y2,color,tip,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return`<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>${cycHead(x2,y2,Math.atan2(dy,dx),color,7)}</g>`;
}
function cycElapsedEvents(sim,tau){return sim.events.filter(ev=>ev.tau<=tau).length}
function cycMeasuredHalfTau(sim,tau){
 const ev=sim.events.filter(e=>e.tau<=tau);
 if(ev.length<2)return null;
 const diffs=[];
 for(let i=1;i<ev.length;i++)diffs.push(ev[i].tau-ev[i-1].tau);
 return diffs.reduce((a,b)=>a+b,0)/diffs.length;
}
function cycData(){
 if(!cycSim)cycSim=cycBuild();
 const ph=cycPhys();
 return{...ph,Nideal:cycSim.Nideal,endTau:cycSim.endTau,finished:cycSim.finished,maxV:cycSim.maxV,crossings:cycSim.events.length};
}
function cycRender(dt){
 if(!cycSim)cycSim=cycBuild();
 const sim=cycSim,ph=sim.ph;
 if(cycPlaying)cycT+=dt*cycSpeed;
 const tauPerSec=Math.PI/ph.halfDisplay;
 let tau=cycT*tauPerSec;
 if(tau>=sim.endTau){
  tau=sim.endTau;
  if(cycPlaying&&!cycEndNotified){
   cycPlaying=false;
   $('cycGo').textContent='▶ 开始';
   cycEndNotified=true;
  }
 }
 const st=cycStateAt(sim,tau);
 const spNorm=Math.hypot(st.vx,st.vy),vPhys=spNorm*ph.vmax,rPhys=spNorm*ph.R,kNow=.5*ph.m*vPhys*vPhys/CYC_E/1e6;
 const[posx,posy]=cycScreen(st.x,st.y);
 let g='';
 g+=`<rect x="18" y="18" width="644" height="382" rx="12" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="回旋加速器俯视示意。缝隙宽度被夸大以便观察。"/>`;
 const cx=CYC_CX,cy=CYC_CY,Rv=CYC_RVIS,gvis=17;
 g+=`<path d="M${cx+gvis/2} ${cy-Rv} A${Rv} ${Rv} 0 0 1 ${cx+gvis/2} ${cy+Rv} Z" fill="var(--surface)" stroke="#d97706" stroke-width="2.8" data-tip="右 D 形盒：中空半圆金属盒，盒内电场忽略。"/>`;
 g+=`<path d="M${cx-gvis/2} ${cy-Rv} A${Rv} ${Rv} 0 0 0 ${cx-gvis/2} ${cy+Rv} Z" fill="var(--surface)" stroke="#059669" stroke-width="2.8" data-tip="左 D 形盒：中空半圆金属盒，盒内电场忽略。"/>`;
 for(let gx=-.85;gx<=.85;gx+=.17)for(let gy=-.85;gy<=.85;gy+=.17){
  const rr=Math.hypot(gx,gy);
  if(rr>.92||Math.abs(gx)<.08)continue;
  const[bx,by]=cycScreen(gx,gy);
  g+=`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.7" fill="#0891b2" opacity=".42" data-tip="圆点表示匀强磁场垂直纸面向外。"/>`;
 }
 g+=`<circle cx="${cx}" cy="${cy}" r="${CYC_SCALE}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="6 5" opacity=".75" data-tip="虚线圆标出最大回旋半径 R 的尺度。真实轨道中心会随过缝加速略有偏移，教材公式中的 R 指最大回旋半径。"/>`;
 g+=`<rect x="${cx-gvis/2}" y="${cy-Rv}" width="${gvis}" height="${2*Rv}" fill="var(--bg)" opacity=".72" data-tip="两 D 形盒之间的缝隙；画面夸大了缝宽。"/>`;
 const elapsed=[];
 for(const p of sim.pts){
  if(p[0]>tau)break;
  elapsed.push(p);
 }
 const poly=cycPolyline(elapsed);
 if(poly)g+=`<polyline points="${poly}" fill="none" stroke="#7c3aed" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity=".82" data-tip="粒子已经走过的轨迹：由洛伦兹力和缝隙电场逐帧积分，不是手画螺旋。"/>`;
 const esign=Math.sin(sim.ratio*tau)>=0?1:-1;
 const ex1=cx+(esign>0?-34:34),ex2=cx+(esign>0?34:-34);
 g+=cycArrow(ex1,cy,ex2,cy,'#16a34a','缝隙中的交变电场方向。箭头方向每半个同步周期翻转；粒子在场方向与速度方向相同时被加速。',3.4);
 g+=xText(cx-gvis/2-34,cy-Rv+24,esign>0?'+':'−','th','middle','左 D 形盒瞬时电势符号。');
 g+=xText(cx+gvis/2+34,cy-Rv+24,esign>0?'−':'+','th','middle','右 D 形盒瞬时电势符号。');
 g+=xText(cx,cy-Rv+48,'E','tm','middle','绿色箭头表示缝隙电场方向。');
 const cmx=st.x+st.vy,cmy=st.y-st.vx,[ccx,ccy]=cycScreen(cmx,cmy);
 if(spNorm>.03){
  g+=`<line x1="${posx.toFixed(1)}" y1="${posy.toFixed(1)}" x2="${ccx.toFixed(1)}" y2="${ccy.toFixed(1)}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4" data-tip="瞬时圆心到粒子的半径。盒内磁场中半径为 r=mv/qB。"/>`;
  g+=`<circle cx="${ccx.toFixed(1)}" cy="${ccy.toFixed(1)}" r="2.6" fill="#64748b" data-tip="瞬时圆心。加速过程中圆心位置会连续变化。"/>`;
  const vlen=26+46*Math.min(1,spNorm),svx=st.vx/spNorm,svy=-st.vy/spNorm;
  g+=cycArrow(posx,posy,posx+vlen*svx,posy+vlen*svy,'#7c3aed','速度 v：沿轨迹切线，过缝后增大，盒内大小不变。',3.3);
 }
 g+=`<g data-tip="${esc(ph.label+'：q=+'+ph.z+'e，m≈'+ph.a+'mp。')}"><circle cx="${posx.toFixed(1)}" cy="${posy.toFixed(1)}" r="13" fill="#dc2626" opacity=".15"/><circle cx="${posx.toFixed(1)}" cy="${posy.toFixed(1)}" r="8.5" fill="#dc2626" stroke="var(--border-strong)" stroke-width="1.1"/><text x="${posx.toFixed(1)}" y="${posy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="white">+</text></g>`;
 const nCross=cycElapsedEvents(sim,tau);
 const atEnd=tau>=sim.endTau-.001;
 const status=sim.finished?(atEnd?'已到达最大半径，准备引出':'同步加速中'):(Math.abs(sim.ratio-1)>.015?'失同步：无法稳定出射':'加速中');
 const statusColor=sim.finished?'#059669':(Math.abs(sim.ratio-1)>.015?'#ea580c':'#0284c7');
 g+=xText(438,52,'状态：'+status,'th','start','同步时每次过缝都被加速；失同步时电场可能做负功。');
 g+=`<circle cx="424" cy="52" r="6" fill="${statusColor}"/>`;
 g+=xText(438,84,'过缝次数：'+nCross+' / 理论约 '+ph.Nideal.toFixed(1),'tm','start','理论次数为 Ekmax/(qU)，不一定是整数；首次离开缝隙计为第 1 次。');
 g+=xText(438,114,'瞬时轨道半径：'+(rPhys*100).toFixed(1)+' cm','tm','start','由当前速率计算 r=mv/qB；归一化模拟中它等于速率比例乘以 R。');
 g+=xText(438,144,'速率：'+cycSci(vPhys,'m/s'),'tm','start','盒内磁场不做功，速率只在过缝时改变。');
 g+=xText(438,174,'当前动能：'+cycEnergyMeV(kNow),'tm','start','由 ½mv² 逐帧计算。');
 const halfTau=cycMeasuredHalfTau(sim,tau);
 const halfGapCount=halfTau?cycSci(halfTau/ph.omega,'s'):'尚未过缝';
 g+=xText(438,204,'相邻过缝间隔均值：'+halfGapCount,'tm','start','对各次相邻过缝间隔取平均；教材零缝宽模型中它们逐次严格相等都为 T/2，本有限缝宽模型中逐次值与 T/2 最多相差约 2%。');
 const physTime=tau/ph.omega;
 g+=xText(438,234,'真实累计时间：'+cycSci(physTime,'s'),'tm','start','把归一化角度时间除以 qB/m 换算回真实时间。');
 g+=xText(438,266,'电源：'+(Math.abs(sim.ratio-1)<1e-9?'严格同步':'频率比 '+sim.ratio.toFixed(3)),'th','start','f₀=qB/(2πm)，频率比偏离 1 时相位差逐圈积累。');
 if(sim.finished&&atEnd){
  g+=xText(cx,cy+Rv-12,'达到最大回旋半径 R，准备引出','th','middle','理想模型中最大动能已由 q、B、R、m 决定。');
 }else if(!sim.finished&&atEnd){
  g+=xText(cx,cy+Rv-12,'未出射：失同步或本次模拟时间不足','th','middle','把频率比调回 1.00，或增大每次过缝的能量增益。');
 }
 g+=xText(28,418,'紫线：积分轨迹 · 绿箭头：缝隙电场 · 灰虚线：R 尺度','ts','start','D 形盒、缝隙和符号都是示意；轨迹由数值积分计算。');
 $('xscene').innerHTML=g;
 $('cycOU').textContent=(+ $('cycU').value)+' kV';
 $('cycOB').textContent=(+$('cycB').value).toFixed(2)+' T';
 $('cycOR').textContent=(+$('cycR').value).toFixed(2)+' m';
 $('cycORatio').textContent=(+$('cycRatio').value).toFixed(3);
 const rows=[
  ['同步频率 f₀ = qB/(2πm)',cycSci(ph.f0,'Hz'),'电源要维持的固定频率；与速率和半径无关。'],
  ['回旋周期 T = 2πm/qB',cycSci(ph.T,'s'),'粒子每转一整圈的时间。'],
  ['实测相邻过缝间隔均值',halfTau?cycSci(halfTau/ph.omega,'s'):'尚未过缝','对积分轨迹各次相邻过缝间隔取平均；教材零缝宽模型中逐次间隔严格等于 T/2，本有限缝宽模型中逐次值与 T/2 最多相差约 2%。'],
  ['理论间隔 T/2',cycSci(ph.T/2,'s'),'每半圈过缝一次；同步电源每半圈翻转正负。'],
  ['每次过缝能量增量 qU',cycEnergyMeV(ph.dKkeV/1000),'qU 以 keV/MeV 表示；α粒子因 q=2e，同样电压下增量加倍。'],
  ['理论最大动能',cycEnergyMeV(ph.kmaxMeV),'Ekmax=q²B²R²/(2m)，式中没有 U。'],
  ['理论过缝次数 Ekmax/qU',ph.Nideal.toFixed(1)+' 次','不是整数时，实际最后一次使半径达到或略超过 R。'],
  ['估算回旋圈数',(ph.Nideal/2).toFixed(1)+' 圈','一圈经过缝隙两次。'],
  ['当前轨道半径 r',(rPhys*100).toFixed(1)+' cm','按当前速率用 r=mv/qB 计算。'],
  ['当前动能',cycEnergyMeV(kNow),'数值积分轨迹对应的即时动能。'],
  ['真实累计时间',cycSci(physTime,'s'),'动画被大幅放慢；此处是换算回真实物理时间的数值。'],
  ['动画半圈时长',fmt(ph.halfDisplay,'s'),'与真实 T/2 成正比；用播放速度按钮可整体加快。'],
  ['出射状态',status,sim.finished?'同步模型下已达到或接近最大半径。':'失同步时电场会交替做正功和负功，可能无法到达 R。']
 ];
 $('readout').innerHTML=rows.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
}
function cycRebuild(){
 cycSim=cycBuild();
 cycT=0;
 cycPlaying=true;
 cycEndNotified=false;
 if($('cycGo'))$('cycGo').textContent='❚❚ 暂停';
}
function cycReset(){
 cycT=0;
 cycPlaying=true;
 cycEndNotified=false;
 if($('cycGo'))$('cycGo').textContent='❚❚ 暂停';
}
function initExplorer(){
 if(!$('xscene'))return;
 cycRebuild();
 $('cycGo').onclick=()=>{cycPlaying=!cycPlaying;if(cycPlaying&&cycT*Math.PI/cycSim.ph.halfDisplay>=cycSim.endTau)cycT=0;cycEndNotified=false;$('cycGo').textContent=cycPlaying?'❚❚ 暂停':'▶ 开始'};
 $('cycReset').onclick=cycReset;
 document.querySelectorAll('[data-cycp]').forEach(b=>b.onclick=()=>{cycParticle=b.dataset.cycp;document.querySelectorAll('[data-cycp]').forEach(x=>x.classList.toggle('on',x===b));cycRebuild()});
 document.querySelectorAll('[data-cycspeed]').forEach(b=>b.onclick=()=>{cycSpeed=+b.dataset.cycspeed;document.querySelectorAll('[data-cycspeed]').forEach(x=>x.classList.toggle('on',x===b))});
 ['cycU','cycB','cycR','cycRatio'].forEach(id=>$(id).addEventListener('input',cycRebuild));
 const loop=ts=>{if(cycLast==null)cycLast=ts;const dt=Math.min(.05,(ts-cycLast)/1000);cycLast=ts;if(!document.hidden)cycRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

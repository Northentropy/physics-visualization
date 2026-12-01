/* 实验台：同样的动量变化量下，比较硬面与软垫的作用时间和平均作用力。 */
let mtStart=performance.now();
const mtClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const MTX_RED='#dc2626',MTX_GREEN='#059669',MTX_BLUE='#0284c7',MTX_ORANGE='#ea580c',MTX_GRAY='#64748b',MTX_AMBER='#d97706',MTX_PURPLE='#7c3aed';
function mtSF(v,n=3){
 if(Math.abs(v)<Math.pow(10,-n-1))return'0.'+'0'.repeat(n);
 return (v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(n);
}
function mtFmt(v,n=3){return Math.abs(v)>=100?v.toFixed(0):v.toFixed(n).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
function mtArrowSvg(x1,y1,x2,y2,color,label='',tip='',lx=8,ly=-10,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<circle cx="${x1}" cy="${y1}" r="3" fill="${color}" data-tip="${esc(tip)}"/>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}</g>`;
}
function mtEggSvg(x,bottom,r,squash,label,tip,side=''){
 const rx=r*(1+.22*squash),ry=r*1.24*(1-.28*squash),y=bottom-ry;
 return `<g data-tip="${esc(tip)}"${side?` data-egg="${side}"`:''}><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f8fafc" stroke="var(--border-strong)" stroke-width="1.5"/><ellipse cx="${x-rx*.28}" cy="${y-ry*.22}" rx="${rx*.18}" ry="${ry*.24}" fill="#ffffff" opacity=".55"/>${label?xText(x,bottom+15,label,'ts','middle',tip):''}</g>`;
}
function mtSig(v,sig=3){
 const a=Math.abs(v);
 if(a===0)return (v<0?'−':'')+'0';
 const dec=Math.max(0,sig-1-Math.floor(Math.log10(a)));
 return (v>0?'+':v<0?'−':'')+a.toFixed(dec);
}
function mtInputs(){
 const m=+$('mtMass').value,v0=+$('mtV').value,dh=+$('mtHard').value,ds=+$('mtSoft').value;
 const dp=m*v0,g=9.8;
 function one(dt){
  const favg=dp/dt,peak=Math.PI*favg/2,area=2*peak*dt/Math.PI;
  return{dt,favg,peak,area,navg:favg+m*g};
 }
 return{m,v0,dp,hard:one(dh),soft:one(ds),p0:-dp,p1:0};
}
function mtCurve(dt,peak,n=48){
 const a=[];for(let i=0;i<=n;i++){const t=dt*i/n;a.push([t,peak*Math.sin(Math.PI*t/dt)])}return a;
}
function mtFTGraph(d,elapsed){
 const x=68,y=292,w=544,h=164,tmax=.42;
 const fmax=Math.max(d.hard.peak,d.soft.peak)*1.12;
 const X=t=>x+w*t/tmax,Y=f=>y+h-h*f/fmax;
 let s=`<rect x="${x-12}" y="${y-22}" width="${w+38}" height="${h+55}" rx="12" fill="var(--surface1)" opacity=".42"/>`;
 s+=xText(x+w/2,y-7,'合外力 F − 时间 t 图像（同一坐标轴）','th','middle','两条曲线使用同一坐标轴，宽窄和高低可以直接比较。');
 s+=`<line x1="${x}" y1="${Y(0)}" x2="${x+w+10}" y2="${Y(0)}" stroke="var(--border-emph)" stroke-width="1.6"/><line x1="${x}" y1="${Y(0)}" x2="${x}" y2="${y-3}" stroke="var(--border-emph)" stroke-width="1.6"/>`;
 for(let k=0;k<=4;k++){const tv=.1*k;if(tv<=tmax+.001)s+=`<line x1="${X(tv)}" y1="${Y(0)}" x2="${X(tv)}" y2="${Y(0)+5}" stroke="var(--border-emph)"/>`+xText(X(tv),Y(0)+17,tv.toFixed(1),'tiny','middle','时间轴，单位 s。')}
 for(let k=1;k<=2;k++){const fv=fmax*k/2/1.12;s+=`<line x1="${x-5}" y1="${Y(fv)}" x2="${x+w}" y2="${Y(fv)}" stroke="var(--border-strong)" stroke-width=".7" stroke-dasharray="3 5"/>`+xText(x-9,Y(fv),mtFmt(fv,1),'tiny','end','力的刻度，单位 N。')}
 function curve(points,color,fillop){
  const pts=points.map(p=>[X(p[0]),Y(p[1])]);
  const endt=points[points.length-1][0];
  return `<polygon points="${X(0)},${Y(0)} ${pts.map(p=>p.join(',')).join(' ')} ${X(endt)},${Y(0)}" fill="${color}" opacity="${fillop}"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
 }
 s+=curve(mtCurve(d.soft.dt,d.soft.peak),MTX_GREEN,.17);
 s+=curve(mtCurve(d.hard.dt,d.hard.peak),MTX_RED,.18);
 s+=`<line x1="${X(d.soft.dt)}" y1="${Y(d.soft.favg)}" x2="${X(0)}" y2="${Y(d.soft.favg)}" stroke="${MTX_GREEN}" stroke-width="2" stroke-dasharray="6 4"/>`;
 s+=`<line x1="${X(d.hard.dt)}" y1="${Y(d.hard.favg)}" x2="${X(0)}" y2="${Y(d.hard.favg)}" stroke="${MTX_RED}" stroke-width="2" stroke-dasharray="6 4"/>`;
 if(elapsed>=0&&elapsed<=tmax)s+=`<line x1="${X(elapsed)}" y1="${Y(0)}" x2="${X(elapsed)}" y2="${y}" stroke="${MTX_PURPLE}" stroke-width="1.6" stroke-dasharray="4 4" data-tip="当前动画对应的物理时刻；动画已放慢。"/>`;
 const lh=mtClampN(X(d.hard.dt*1.3)+30,x+70,x+w-160),ls=mtClampN(X(Math.min(d.soft.dt*.62,tmax*.82)),x+120,x+w-120);
 s+=xText(lh,Y(d.hard.peak)+18,'硬面：窄而高','ts','middle','硬面作用时间短，峰值和平均力更大。');
 s+=xText(ls,Y(d.soft.peak)-18,'软垫：宽而低','ts','middle','软垫作用时间长，峰值和平均力更小。');
 s+=xText(x+w-6,y+18,'两块面积都是 I = Δp','tm','end','两条曲线下面积相同，等于同一个动量变化量。');
 s+=xText(x+8,y+16,'F / N','ts','start','纵轴是合外力。')+xText(x+w+14,Y(0)+2,'t / s','ts','start','横轴是时间。');
 return s;
}
function mtMetrics(rows){return rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}
function renderMtScene(now){
 const d=mtInputs(),slow=12,pre=3.6/d.v0,end=.8,cycle=pre+slow*d.soft.dt+end,tt=((now-mtStart)/1000)%cycle;
 const groundY=222,surfaceY=200,xh=185,xs=492,r=18,startBottom=88;
 function eggState(dt,soft){
  if(tt<pre){
   const u=tt/pre,bottom=startBottom+(surfaceY-startBottom)*u*u;
   return{bottom,squash:0,contact:false,after:false,u,surface:surfaceY};
  }
  const tc=(tt-pre)/slow;
  if(tc<=dt){
   const z=tc/dt,q=Math.sin(Math.PI*z),padH=soft?22-11*q:22,surface=soft?groundY-padH:surfaceY;
   return{bottom:surface,squash:q,contact:true,z,tc,surface};
  }
  return{bottom:surfaceY,squash:0,contact:false,after:true,tc,surface:surfaceY};
 }
 const eh=eggState(d.hard.dt,false),es=eggState(d.soft.dt,true);
 const elapsed=tt>=pre?(tt-pre)/slow:-1;
 let g=`<rect x="18" y="18" width="644" height="258" rx="14" fill="var(--surface1)" opacity=".38"/>`;
 g+=xText(340,40,'两只同样的鸡蛋 · 同一速率落下 · 取向上为正','th','middle','碰前速度方向向下，所以带负号；停下后末速度为 0。');
 g+=mtArrowSvg(46,240,46,82,MTX_GRAY,'向上为正','竖直实验的坐标轴。',10,0,2.2);
 g+=xText(340,61,'动画放慢 '+slow+' 倍，接触时间长短按比例保留','ts','middle','力—时间图像按物理时间绘制，不按动画时间绘制。');
 g+=`<rect x="105" y="${surfaceY}" width="160" height="22" rx="4" fill="#94a3b8" stroke="var(--border-strong)" stroke-width="1.2" data-hard-surface="1" data-tip="硬面，形变很小，作用时间短；鸡蛋底部始终贴合上表面。"/>`;
 const padH=22-11*es.squash;
 g+=`<rect x="${xs-58}" y="${groundY-padH}" width="116" height="${padH}" rx="10" fill="#f59e0b" stroke="var(--border-strong)" data-soft-pad="1" data-tip="软垫被压缩，作用时间长；鸡蛋底部跟随软垫上表面。"/>`;
 g+=xText(xh,groundY+22,'硬面 Δt='+d.hard.dt.toFixed(3)+' s','ts','middle','硬面作用时间。');
 g+=xText(xs,groundY+22,'软垫 Δt='+d.soft.dt.toFixed(3)+' s','ts','middle','软垫作用时间。');
 g+=mtEggSvg(xh,eh.bottom,r,eh.squash,'','鸡蛋落在硬面。','hard');
 g+=mtEggSvg(xs,es.bottom,r,es.squash,'','鸡蛋落在软垫。','soft');
 if(tt<pre){
  const vl=12*d.v0;
  for(const[st,x,side]of[[eh,xh-65,-1],[es,xs+65,1]]){
   const cy=st.bottom-r*1.24,y1=cy-5,y2=y1+vl;
   g+=mtArrowSvg(x,y1,x,y2,MTX_ORANGE,'',side<0?'碰前速度方向向下；取向上为正时 v₀='+mtSF(-d.v0,1)+' m/s。':'两只鸡蛋碰前速率相同。',0,0);
   g+=xText(x,y1-9,'v₀向下','ts','middle','碰前速度方向向下；取向上为正时 v₀='+mtSF(-d.v0,1)+' m/s。');
  }
 }
 function forceArrow(st,x,part,color,out){
  if(!st.contact)return'';
  const f=part.peak*Math.sin(Math.PI*st.z),fmax=Math.max(d.hard.peak,d.soft.peak),len=12+62*f/fmax,fx=x+out*48;
  return mtArrowSvg(fx,st.surface-2,fx,st.surface-2-len,color,'F(t)','合外力方向向上；箭头画在鸡蛋旁，避免穿过鸡蛋，长度表示瞬时力相对大小。',9,-2,3.8);
 }
 g+=forceArrow(eh,xh,d.hard,MTX_RED,1)+forceArrow(es,xs,d.soft,MTX_GREEN,-1);
 if(tt>=pre){
  const tc=(tt-pre)/slow;
  const stat=(tc<=d.hard.dt||tc<=d.soft.dt)?'接触减速中：t = '+tc.toFixed(3)+' s':'减速结束：两只鸡蛋都曾达到 v=0';
  g+=xText(340,268,stat,'tm','middle','这里显示的是换算回物理时间的接触时刻，不是动画播放时间。');
 }else g+=xText(340,268,'下落中：两只鸡蛋的碰前速率相同','tm','middle','同一初速率保证两侧的动量变化量相同。');
 g+=mtFTGraph(d,elapsed);
 $('xscene').innerHTML=g;
}
function renderMtReadout(){
 const d=mtInputs(),ratio=d.hard.favg/d.soft.favg;
 $('mtOmass').textContent=d.m.toFixed(3)+' kg';
 $('mtOv').textContent=d.v0.toFixed(1)+' m/s';
 $('mtOhard').textContent=d.hard.dt.toFixed(3)+' s';
 $('mtOsoft').textContent=d.soft.dt.toFixed(3)+' s';
 $('readout').innerHTML=mtMetrics([
  ['初速度 v₀',mtSF(-d.v0,2)+' m/s','取向上为正；鸡蛋向下运动，所以初速度为负。'],
  ['末速度 v₁',mtSF(0,2)+' m/s','减速阶段结束时速率为 0。'],
  ['Δp = p₁−p₀',mtSF(d.dp,3)+' kg·m/s','0−(−mv)=+mv，方向向上；两侧相同。'],
  ['硬面 I 面积',mtSF(d.hard.area,3)+' N·s','半正弦曲线下面积，数值等于 Δp。'],
  ['硬面平均合外力',mtSig(d.hard.favg,3)+' N','F平均=Δp/Δt，方向向上。'],
  ['硬面支持力平均',mtSig(d.hard.navg,3)+' N','支持力平均值=平均合外力+mg，用来感受接触冲击。'],
  ['软垫 I 面积',mtSF(d.soft.area,3)+' N·s','半正弦曲线下面积，数值等于 Δp。'],
  ['软垫平均合外力',mtSig(d.soft.favg,3)+' N','同样的 Δp 分摊到更长时间，平均合外力更小。'],
  ['软垫支持力平均',mtSig(d.soft.navg,3)+' N','支持力平均值=平均合外力+mg。'],
  ['平均合外力倍数',mtFmt(ratio,1)+' 倍','硬面平均合外力 ÷ 软垫平均合外力；同样 Δp 下等于软垫时间 ÷ 硬面时间。']
 ]);
}
function mtSetInputs(vals){
 for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}
}
function mtFrame(now){renderMtScene(now);requestAnimationFrame(mtFrame)}
function initExplorer(){
 ['mtMass','mtV','mtHard','mtSoft'].forEach(id=>$(id).addEventListener('input',()=>{mtStart=performance.now();renderMtReadout()}));
 $('mtPresetBase').onclick=()=>{mtSetInputs({mtMass:.05,mtV:3,mtHard:.02,mtSoft:.18});mtStart=performance.now();renderMtReadout()};
 $('mtPresetExtreme').onclick=()=>{mtSetInputs({mtMass:.05,mtV:3,mtHard:.01,mtSoft:.4});mtStart=performance.now();renderMtReadout()};
 $('mtReplay').onclick=()=>{mtStart=performance.now()};
 renderMtReadout();
 requestAnimationFrame(mtFrame);
}

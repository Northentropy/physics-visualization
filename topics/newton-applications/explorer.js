/* 实验台：正向“受力→运动”与逆向“运动→受力”两条解题路径 */
let naXMode='forward',naStageF=0,naStageR=0;
const NA_G=10;
function naXA(x1,y1,x2,y2,color,label,lx,ly,tip,width=5,dash=false){
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,px=-uy,py=ux,bx=x2-ux*11,by=y2-uy*11;
 return`<g data-tip="${esc(tip||'力或运动矢量。')}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/><path d="M${x2} ${y2} L${bx+px*5.5} ${by+py*5.5} L${bx-px*5.5} ${by-py*5.5} Z" fill="${color}"/></g>${label?xText(lx??((x1+x2)/2),ly??((y1+y2)/2-13),label,'ts','middle',tip):''}`;
}
function naXBox(x,y,w,h,title,lines,active,tip){
 const fill=active?'rgba(239,159,39,.16)':'var(--surface1)',stroke=active?'var(--energy)':'var(--border-strong)';
 let s=`<g data-tip="${esc(tip)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${active?2.2:1}"/>${xText(x+w/2,y+17,title,'th')}`;
 lines.forEach((q,k)=>{s+=xText(x+w/2,y+39+k*17,q,'ts')});
 return s+'</g>';
}
function naChainArrows(y){
 let s='';
 for(let k=0;k<3;k++)s+=naXA(178+k*165,y,193+k*165,y,'#64748b','',0,0,'解题链条依次推进。',2.5);
 return s;
}
function naCalcForward(){
 const m=+$('inM').value,F=+$('inF').value,mu=+$('inMu').value,v0=+$('inV0').value,t=+$('inT').value;
 const N=m*NA_G,fk=mu*N,aMotion=(F-fk)/m;
 let aNow=aMotion,v=v0+aMotion*t,x=v0*t+.5*aMotion*t*t,fric=fk,kind='滑动摩擦',stopped=false,staticStart=false;
 if(v0===0&&F<=fk){
  aNow=0;v=0;x=0;fric=F;kind='静摩擦';staticStart=true;
 }else if(v0>0&&aMotion<0){
  const ts=v0/(-aMotion);
  if(t>=ts){
   stopped=true;const xs=v0*v0/(2*(-aMotion));
   x=xs;v=0;aNow=0;fric=F;kind='静摩擦';
  }
 }
 const netNow=m*aNow;
 return{m,F,mu,v0,t,N,fk,aMotion,aNow,v,x,fric,kind,stopped,staticStart,netNow};
}
function naForwardSvg(r){
 const cx=310,cy=126;
 let g=xText(340,20,'正向解题：水平面上由受力推运动','th','物体看成质点，拉力水平向右，画面尺寸不按真实比例。');
 g+=`<line x1="20" y1="154" x2="660" y2="154" stroke="#64748b" stroke-width="4" stroke-linecap="round" data-tip="水平粗糙面。"/>`;
 const shift=(r.x*12)%32;
 for(let xx=25-shift;xx<665;xx+=32)g+=`<line x1="${xx}" y1="158" x2="${xx-10}" y2="171" stroke="#94a3b8" stroke-width="2" opacity=".65"/>`;
 g+=`<g data-tip="研究对象：水平面上的物体。镜头跟随物体，地面纹理移动表示它已经前进。"><rect x="${cx-52}" y="${cy-28}" width="104" height="56" rx="8" fill="#b9824d" stroke="#70421f" stroke-width="2"/></g>`;
 const flen=v=>14+Math.max(0,v)*.55,nlen=flen(r.N),mlen=flen(r.N);
 if(r.F>0)g+=naXA(cx+52,cy-9,cx+52+flen(r.F),cy-9,'#059669','拉力 F',cx+112,cy-32,'水平拉力向右；箭头长度只作定性比较。');
 if(r.fric>0)g+=naXA(cx+28,154,cx+28-flen(r.fric),154,'#dc2626',r.kind+' Ff',cx-92,180,r.kind+'阻碍运动或运动趋势，方向向左；箭头从物体底部与接触面处发出，长度只作定性比较。');
 g+=naXA(cx-5,cy,cx-5,cy+mlen,'#7c3aed','mg',cx-52,cy+38,'重力竖直向下，作用在物体上。');
 g+=naXA(cx+24,154,cx+24,154-nlen,'#0284c7','FN',cx+69,132,'支持力垂直接触面向上。');
 const vlen=Math.min(110,16+Math.abs(r.v)*10);
 if(r.v>0)g+=naXA(cx-10,61,cx-10+vlen,61,'#0284c7','v',cx+54,42,'蓝色箭头表示当前速度；长度只作相对示意。');
 if(Math.abs(r.aNow)>.001){
  const al=Math.min(80,16+Math.abs(r.aNow)*18),dir=r.aNow>0?1:-1;
  g+=naXA(cx,188,cx+dir*al,188,'#ea580c','a',cx+dir*al/2,174,'橙色箭头表示当前加速度方向。');
 }else g+=xText(cx,188,'a = 0','tm','middle','物体静止或匀速时，当前加速度为零。');
 const active=naStageF,y=215;
 const lines=[
  ['竖直：FN = mg','水平：F 与 Ff','方向先判断'],
  [r.staticStart?'静摩擦：Ff = '+xf(r.fric)+' N':'滑动时：Ff = '+xf(r.fk)+' N','F合 = F − Ff',r.staticStart?'静止：F合 = 0':'运动中 F合 = '+xf(r.m*r.aMotion)+' N'],
  ['a = F合 / m',r.staticStart?'a = 0（保持静止）':'a = '+xf(r.aMotion)+' m/s²',r.staticStart?'静摩擦与拉力平衡':(r.aMotion<0?'负号表示向左':'方向随合力')],
  ['v = v0 + at','x = v0t + ½at²',r.stopped?'已停下：之后保持静止':'代入 t = '+xf(r.t)+' s']];
 const titles=['① 受力分析','② 求合力','③ 求加速度','④ 求运动'];
 const tips=['受力分析要不多画、不漏画，并明确每个力的方向。','竖直方向平衡，水平方向求代数和。','牛顿第二定律把合力与加速度联系起来。','匀变速公式只适用于加速度恒定的一段运动。'];
 for(let k=0;k<4;k++)g+=naXBox(25+k*165,y,150,92,titles[k],lines[k],active===k,tips[k]);
 g+=naChainArrows(y+46);
 return g;
}
function naCalcReverse(){
 const m=+$('inRM').value,th=+$('inRTheta').value,v0=+$('inRV0').value,x=+$('inRX').value,t=+$('inRT').value;
 const rad=th*Math.PI/180,a=2*(x-v0*t)/(t*t),N=m*NA_G*Math.cos(rad),f=m*(NA_G*Math.sin(rad)-a);
 return{m,th,rad,v0,x,t,a,N,f,pressure:N,ok:f>=0};
}
function naReverseSvg(r){
 let g=xText(340,20,'逆向解题：由滑雪运动反推受力','th','坐标轴沿斜面和垂直斜面选取，画面尺寸不按真实比例。');
 const sx=90,sy=38,L=150/Math.sin(r.rad),ex=sx+L*Math.cos(r.rad),ey=sy+L*Math.sin(r.rad);
 const dx=Math.cos(r.rad),dy=Math.sin(r.rad),nx=Math.sin(r.rad),ny=-Math.cos(r.rad);
 const px=sx+dx*L*.54,py=sy+dy*L*.54,mx=px+nx*18,my=py+ny*18;
 g+=`<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="#64748b" stroke-width="7" stroke-linecap="round" data-tip="山坡斜面，角度随滑杆改变。"/>`;
 g+=`<line x1="${sx}" y1="${ey}" x2="${ex}" y2="${ey}" stroke="#94a3b8" stroke-width="2" data-tip="水平参考线，用于显示倾角。"/>`;
 g+=xText((sx+ex)/2+24,ey+16,'θ = '+xf(r.th)+'°','ts','middle','山坡倾角。');
 g+=`<g data-tip="滑雪者与装备总质量为 m，沿斜面下滑；人物和滑雪板随斜面角旋转，滑雪板与斜面平行并贴合。"><g transform="rotate(${r.th} ${px} ${py})"><circle cx="${px}" cy="${py-35}" r="7" fill="#d97706"/><line x1="${px}" y1="${py-28}" x2="${px-7}" y2="${py-11}" stroke="#d97706" stroke-width="5" stroke-linecap="round"/><line x1="${px-26}" y1="${py}" x2="${px+26}" y2="${py}" stroke="#475569" stroke-width="4" stroke-linecap="round"/></g></g>`;
 const gl=65,gx=mx,gy=my-8,lx=gl*dy,ly=gl*dx;
 const gEndX=gx,gEndY=gy+gl,xEndX=gx+dx*lx,xEndY=gy+dy*lx,yEndX=gx-nx*ly,yEndY=gy-ny*ly;
 g+=`<g data-tip="两条虚线严格补出重力分解的平行四边形。"><line x1="${xEndX}" y1="${xEndY}" x2="${gEndX}" y2="${gEndY}" stroke="#ea580c" stroke-width="1.8" stroke-dasharray="7 5"/><line x1="${yEndX}" y1="${yEndY}" x2="${gEndX}" y2="${gEndY}" stroke="#ea580c" stroke-width="1.8" stroke-dasharray="7 5"/></g>`;
 g+=naXA(gx,gy,gEndX,gEndY,'#7c3aed','mg',gx+30,gy+58,'重力竖直向下。');
 g+=naXA(mx+8,my+10,mx+8+nx*55,my+10+ny*55,'#0284c7','FN',mx+8+nx*72,my+10+ny*72,'支持力垂直斜面向上。');
 const fl=Math.max(18,Math.min(70,18+Math.abs(r.f)*.28));
 if(r.f>=0)g+=naXA(mx-4,my+8,mx-4-dx*fl,my+8-dy*fl,'#dc2626','Ff',mx-4-dx*fl-42,my+8-dy*fl-8,'阻力沿斜面向上。');
 else g+=xText(mx-78,my+48,'阻力为负？','ts','middle','当前参数下算出的阻力为负，说明这组运动数据不能用“只有沿斜面向上阻力”的模型解释。');
 g+=naXA(gx,gy,xEndX,xEndY,'#ea580c','mg sinθ',xEndX+22,xEndY-4,'重力沿斜面向下的分力，长度严格按 mg sinθ 的比例绘制。',4,true);
 g+=naXA(gx,gy,yEndX,yEndY,'#ea580c','mg cosθ',yEndX-46,yEndY+22,'重力垂直斜面指向斜面的分力，长度严格按 mg cosθ 的比例绘制。',4,true);

 const y=215,active=naStageR;
 const lines=[
  ['a = 2(x−v0t) / t²','a = '+xf(r.a)+' m/s²','先由运动求 a'],
  ['Gx = mg sinθ','Gy = mg cosθ','FN 垂直斜面'],
  ['y：FN − mgcosθ = 0','x：mgsinθ − Ff = ma','分方向列式'],
  ['FN = '+xf(r.N)+' N','Ff = '+xf(r.f)+' N','压力大小 = FN']];
 const titles=['① 运动 → 加速度','② 受力分析','③ 分方向列式','④ 求力并说明'];
 const tips=['位移、初速度、时间是逆向问题的入口。','阻力包括摩擦和空气阻力，教材把它合并为一个力。','垂直斜面方向没有加速度；沿斜面方向用牛顿第二定律。','滑雪者对雪面的压力与雪面对滑雪者的支持力大小相等。'];
 for(let k=0;k<4;k++)g+=naXBox(25+k*165,y,150,92,titles[k],lines[k],active===k,tips[k]);
 g+=naChainArrows(y+46);
 if(!r.ok)g+=xText(340,202,'注意：当前参数给出 Ff < 0，模型与运动数据不一致','tm','middle','这意味着在只有重力和向上阻力的模型下，不可能出现这么快的下滑。');
 return g;
}
function naRender(){
 let cards=[];
 if(naXMode==='forward'){
  const r=naCalcForward();
  $('om').textContent=fmt(r.m,'kg');$('of').textContent=fmt(r.F,'N');$('omu').textContent=xf(r.mu);$('ov0').textContent=fmt(r.v0,'m/s');$('ot').textContent=fmt(r.t,'s');
  $('xscene').innerHTML=naForwardSvg(r);
  cards=[
   ['当前摩擦力',fmt(r.fric,'N'),(r.stopped?'物体已停下，当前为静摩擦；滑动过程中摩擦力为 '+fmt(r.fk,'N')+'。':r.kind+'。')+'实验台把最大静摩擦近似取为 μmg。'],
   ['当前合力',fmt(r.netNow,'N'),'水平方向合力；停下后为 0。'],
   ['当前加速度',fmt(r.aNow,'m/s²'),'由 F合 = ma 得到，正负表示方向。'],
   ['t 秒末速度',fmt(r.v,'m/s'),r.stopped?'物体已提前停下，末速度为 0。':'由 v = v0 + at 得到。'],
   ['t 秒位移',fmt(r.x,'m'),r.stopped?'达到停止距离后不再增加。':'由 x = v0t + ½at² 得到。']];
  $('xnote').textContent='正向模式是水平面一维模型：为便于演示，最大静摩擦近似取为 μmg；物体停下后若拉力不够大，就保持静止。画面尺寸不按真实比例。';
 }else{
  const r=naCalcReverse();
  $('orm').textContent=fmt(r.m,'kg');$('orth').textContent=xf(r.th)+'°';$('orv0').textContent=fmt(r.v0,'m/s');$('orx').textContent=fmt(r.x,'m');$('ort').textContent=fmt(r.t,'s');
  $('xscene').innerHTML=naReverseSvg(r);
  cards=[
   ['加速度',fmt(r.a,'m/s²'),'由 x = v0t + ½at² 反解得到。'],
   ['支持力 FN',fmt(r.N,'N'),'垂直斜面方向平衡：FN = mgcosθ。'],
   ['阻力 Ff',fmt(r.f,'N'),r.ok?'方向沿斜面向上，包括摩擦和空气阻力。':'为负说明这组运动数据与教材滑雪模型不一致。'],
   ['压力大小',fmt(r.pressure,'N'),'压力与支持力大小相等，方向垂直斜面向下。'],
   ['模型判断',r.ok?'自洽':'需检查',r.ok?'这组参数可以用教材模型解释。':'请增大时间或减小路程、初速度，使阻力不为负。']];
  $('xnote').textContent='逆向模式沿用教材滑雪模型：阻力包括摩擦和空气阻力，假定匀加速下滑。若算出负阻力，说明输入的运动数据不能用这个模型解释。';
 }
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function naSetMode(m){
 naXMode=m;
 [...$('modes').children].forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
 $('xp-forward').hidden=m!=='forward';$('xp-reverse').hidden=m!=='reverse';
 naRender();
}
function naBindChain(id,key){
 $(id).onclick=e=>{const b=e.target.closest('[data-stage]');if(!b)return;const st=+b.dataset.stage;if(key==='f')naStageF=st;else naStageR=st;[...$(id).querySelectorAll('[data-stage]')].forEach(x=>x.classList.toggle('on',x===b));naRender()};
}
function initExplorer(){
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b)naSetMode(b.dataset.mode)};
 naBindChain('chainF','f');naBindChain('chainR','r');
 document.querySelectorAll('#xp-forward input,#xp-reverse input').forEach(el=>el.addEventListener('input',naRender));
 $('presetCurl').onclick=()=>{$('inF').value=0;$('inMu').value=.02;$('inV0').value=3.4;$('inT').value=17;naRender()};
 $('presetSki').onclick=()=>{$('inRM').value=75;$('inRTheta').value=30;$('inRV0').value=2;$('inRX').value=60;$('inRT').value=5;naRender()};
 naRender();
}

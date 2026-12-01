/* 实验台：单摆摆动 + 斜面下滑。阻力/摩擦用于观察机械能守恒被破坏。 */
let xMode='pend',xLastTs=null;
let pTheta=0,pOmega=0,pE0=1,pMaxV=0,pPaused=false;
let iS=0,iV=0,iPaused=false;
const G0=10,TRACK_L=2;
function pVals(){return{m:+$('pMass').value,L:+$('pLen').value,ang:+$('pAng').value,drag:+$('pDrag').value}}
function iVals(){return{m:+$('iMass').value,ang:+$('iAng').value,mu:+$('iMu').value}}
function resetPend(){const v=pVals();pTheta=v.ang*Math.PI/180;pOmega=0;pE0=v.m*G0*v.L*(1-Math.cos(pTheta));pMaxV=0;pPaused=false;if($('pPause'))$('pPause').textContent='❚❚ 暂停'}
function resetInc(){iS=0;iV=0;iPaused=false;if($('iPause'))$('iPause').textContent='❚❚ 暂停'}
function metricRows(rows){return rows.map(r=>`<div class="metric" data-tip="${esc(r[2])}"><div class="k">${r[0]}</div><div class="v">${r[1]}</div></div>`).join('')}
function barsSvg(x,y,ep,ek,tot,loss,e0){
 const rows=[['重力势能 Ep',ep,'#d97706'],['动能 Ek',ek,'#0284c7'],['机械能 E',tot,'#059669'],['耗散',loss,'#dc2626']];
 let s=xText(x,y-26,'能量条（相对初始机械能）','tiny');
 rows.forEach((r,i)=>{const yy=y+i*42,w=Math.max(0,Math.min(1,r[1]/Math.max(.0001,e0)))*120;
  s+=xText(x,yy-8,r[0],'tiny','start');
  s+=`<rect x="${x}" y="${yy}" width="120" height="13" rx="6" fill="rgba(127,127,127,.16)"/><rect x="${x}" y="${yy}" width="${w}" height="13" rx="6" fill="${r[2]}"/>${xText(x+128,yy+7,xf(r[1])+' J','tiny','start')}`});
 return s;
}
function stepPend(dt){
 const v=pVals(),acc=(th,om)=>-(G0/v.L)*Math.sin(th)-v.drag*om;
 let rest=dt;
 while(rest>0){
  const h=Math.min(.004,rest);
  const k1t=pOmega,k1o=acc(pTheta,pOmega);
  const k2t=pOmega+h*k1o/2,k2o=acc(pTheta+h*k1t/2,pOmega+h*k1o/2);
  const k3t=pOmega+h*k2o/2,k3o=acc(pTheta+h*k2t/2,pOmega+h*k2o/2);
  const k4t=pOmega+h*k3o,k4o=acc(pTheta+h*k3t,pOmega+h*k3o);
  pTheta+=h*(k1t+2*k2t+2*k3t+k4t)/6;
  pOmega+=h*(k1o+2*k2o+2*k3o+k4o)/6;
  rest-=h;
 }
 pMaxV=Math.max(pMaxV,Math.abs(v.L*pOmega));
}
function renderPend(dt){
 if(!pPaused)stepPend(dt);
 const v=pVals(),m=v.m,L=v.L;
 $('opm').textContent=fmt(m,'kg');$('opl').textContent=fmt(L,'m');$('opa').textContent=fmt(v.ang,'°').replace(' °','°');$('opd').textContent=xf(v.drag);
 const h=L*(1-Math.cos(pTheta)),speed=Math.abs(L*pOmega),ep=m*G0*h,ek=.5*m*speed*speed,tot=ep+ek;
 let loss=Math.max(0,pE0-tot);if(loss<1e-7*Math.max(1,pE0))loss=0;
 const px=230,py=48,scale=72,pl=L*scale,bx=px+pl*Math.sin(pTheta),by=py+pl*Math.cos(pTheta),lowY=py+pl;
 const th0=v.ang*Math.PI/180;
 let arc=[];for(let k=0;k<=34;k++){const a=-th0+2*th0*k/34;arc.push([px+pl*Math.sin(a),py+pl*Math.cos(a)])}
 let g='';
 g+=xText(230,18,'单摆：重力势能 ⇄ 动能','th');
 g+=`<line x1="${px}" y1="${py}" x2="${bx}" y2="${by}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`;
 g+=`<circle cx="${px}" cy="${py}" r="6" fill="#64748b"/>`;
 g+=`<polyline points="${arc.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 5"/>`;
 g+=`<line x1="70" y1="${lowY}" x2="390" y2="${lowY}" stroke="#d97706" stroke-width="1.8" stroke-dasharray="6 5"/>`;
 g+=xText(80,lowY-10,'最低点 h=0','tiny','start','取最低点为重力势能零点。');
 if(h>.01){g+=`<line x1="${bx}" y1="${by}" x2="${bx}" y2="${lowY}" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4 4"/>`;g+=xText(bx+10,(by+lowY)/2,'h','tiny','start','当前高度。')}
 const ghostX=px+pl*Math.sin(th0),ghostY=py+pl*Math.cos(th0);
 g+=`<circle cx="${ghostX}" cy="${ghostY}" r="10" fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 3" opacity=".65"/>`;
 g+=`<circle cx="${bx}" cy="${by}" r="${10+4*Math.sqrt(m/2)}" fill="#d97706" data-tip="摆球。橙色表示当前的重力势能，蓝色表示动能。"/>`;
 g+=`<circle cx="${bx-3}" cy="${by-3}" r="3" fill="rgba(255,255,255,.48)"/>`;
 if(v.drag>0)g+=xText(90,58,'阻力正在做负功','tm','start','红色耗散条会增加，机械能不再守恒。');
 g+=xText(230,305,`当前速率 ${xf(speed)} m/s · 最低点理想速率 ${xf(Math.sqrt(2*G0*L*(1-Math.cos(th0))))} m/s`,'ts');
 g+=barsSvg(455,68,ep,ek,tot,loss,pE0);
 $('xpend').innerHTML=g;
 $('readout').innerHTML=metricRows([
  ['重力势能 Ep',fmt(ep,'J'),'Ep=mgh，以最低点为零势能面。'],
  ['动能 Ek',fmt(ek,'J'),'Ek=½mv²，v 由摆长乘角速度得到。'],
  ['机械能 E',fmt(tot,'J'),'当前 Ep+Ek。阻力为 0 时应保持不变。'],
  ['耗散',fmt(loss,'J'),'初始机械能减去当前机械能；代表阻力耗散掉的能量。'],
  ['高度 h',fmt(h,'m'),'相对最低点的高度。'],
  ['速率 v',fmt(speed,'m/s'),'当前瞬时速率。'],
  ['理想最低点速率',fmt(Math.sqrt(2*G0*L*(1-Math.cos(th0))),'m/s'),'忽略阻力时由 v=√[2gl(1−cosθ)] 得到。'],
  ['机械能百分比',xf(100*tot/Math.max(.0001,pE0))+'%','当前机械能占初始机械能的百分比。']
 ]);
}
function stepInc(dt){
 const v=iVals(),th=v.ang*Math.PI/180,a=G0*(Math.sin(th)-v.mu*Math.cos(th));
 if((a<=0&&iV===0)||iS>=TRACK_L)return;
 const ds=iV*dt+.5*a*dt*dt;
 if(iS+ds>=TRACK_L){
  iS=TRACK_L;iV=Math.sqrt(Math.max(0,2*G0*TRACK_L*(Math.sin(th)-v.mu*Math.cos(th))));iPaused=true;if($('iPause'))$('iPause').textContent='↺ 再测一次';
 }else{
  iS=Math.max(0,iS+ds);iV=Math.max(0,iV+a*dt);
 }
}
function renderInc(dt){
 if(!iPaused)stepInc(dt);
 const v=iVals(),th=v.ang*Math.PI/180,m=v.m,mu=v.mu;
 $('oim').textContent=fmt(m,'kg');$('oia').textContent=fmt(v.ang,'°').replace(' °','°');$('oimu').textContent=xf(mu);
 const H=TRACK_L*Math.sin(th),h=Math.max(0,(TRACK_L-iS)*Math.sin(th)),ep=m*G0*h,ek=.5*m*iV*iV,tot=ep+ek,e0=m*G0*H,loss=Math.max(0,e0-tot);
 const ideal=Math.sqrt(2*G0*H),a=G0*(Math.sin(th)-mu*Math.cos(th));
 const sx0=465-320*Math.cos(th),sy0=282-320*Math.sin(th),sx1=465,sy1=282;
 const halfBlockM=28/160,visS=Math.max(halfBlockM,Math.min(TRACK_L-halfBlockM,iS)),frac=visS/TRACK_L,cx=sx0+(sx1-sx0)*frac,cy=sy0+(sy1-sy0)*frac;
 const tx=Math.cos(th),ty=Math.sin(th),nx=Math.sin(th),ny=-Math.cos(th),lift=17.5,bx=cx+nx*lift,by=cy+ny*lift,deg=v.ang;
 let g='';
 g+=xText(250,18,'斜面下滑：摩擦对机械能的影响','th');
 g+=`<line x1="55" y1="282" x2="490" y2="282" stroke="#64748b" stroke-width="3"/>`;
 g+=`<line x1="${sx0}" y1="${sy0}" x2="${sx1}" y2="${sy1}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>`;
 g+=`<line x1="${sx0}" y1="${sy0}" x2="${sx0}" y2="282" stroke="#d97706" stroke-width="1.8" stroke-dasharray="5 5"/>`;
 g+=xText(sx0-8,(sy0+282)/2,'H','tiny','end','斜面顶端到底端的竖直高度。');
 g+=`<g transform="translate(${bx} ${by}) rotate(${deg})"><rect x="-28" y="-14" width="56" height="28" rx="6" fill="#d97706" data-tip="滑块。底面贴着斜面，沿斜面下滑时重力势能减少。"/>${xText(0,1,'滑块','tiny')}</g>`;
 if(mu>0&&(iV>0||iS>0)){const fx0=bx+tx*34+nx*16,fy0=by+ty*34+ny*16,fx1=fx0-tx*72,fy1=fy0-ty*72;g+=`<line x1="${fx0}" y1="${fy0}" x2="${fx1}" y2="${fy1}" stroke="#dc2626" stroke-width="2.4"/><path d="M0 0L-9 -4.5L-9 4.5Z" fill="#dc2626" transform="translate(${fx1} ${fy1}) rotate(${deg+180})"/>`}
 if(a<=0&&iS===0)g+=xText(250,305,'重力沿斜面的分力不足以克服摩擦：滑块不动','tm');
 else g+=xText(250,305,`已滑下 ${xf(iS)} m / ${TRACK_L} m · 当前速率 ${xf(iV)} m/s`,'ts');
 g+=barsSvg(500,68,ep,ek,tot,loss,e0);
 g+=xText(500,292,`底部理想速度 ${xf(ideal)} m/s`,'ts','start','无摩擦时由 v=√(2gH) 得到。');
 $('xinc').innerHTML=g;
 $('readout2').innerHTML=metricRows([
  ['竖直高度差 H',fmt(H,'m'),'斜面长度固定为 2 m，H=Lsinθ。'],
  ['当前高度 h',fmt(h,'m'),'相对斜面底端的高度。'],
  ['重力势能 Ep',fmt(ep,'J'),'Ep=mgh。'],
  ['动能 Ek',fmt(ek,'J'),'Ek=½mv²。'],
  ['机械能 E',fmt(tot,'J'),'当前 Ep+Ek。'],
  ['耗散',fmt(loss,'J'),'摩擦做负功损失的机械能。'],
  ['底部理想速度',fmt(ideal,'m/s'),'无摩擦时到底端的速度。'],
  ['当前/底部实际速度',fmt(iV,'m/s'),'滑行中是当前速度；到底端自动暂停后，就是该处的实际速度，可与理想速度比较。'],
  ['滑动加速度',a>0?fmt(a,'m/s²'):'0 m/s²','a=g(sinθ−μcosθ)；不大于 0 时本模型中滑块不动。']
 ]);
}
function initExplorer(){
 resetPend();resetInc();
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;xMode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-pend').hidden=xMode!=='pend';$('xp-inc').hidden=xMode!=='incline'};
 ['pMass','pLen','pAng'].forEach(id=>$(id).addEventListener('input',resetPend));
 $('pDrag').addEventListener('input',()=>{});
 ['iMass','iAng','iMu'].forEach(id=>$(id).addEventListener('input',resetInc));
 $('pReset').onclick=resetPend;$('iReset').onclick=resetInc;
 $('pPause').onclick=()=>{pPaused=!pPaused;$('pPause').textContent=pPaused?'▶ 继续':'❚❚ 暂停'};
 $('iPause').onclick=()=>{if(iS>=TRACK_L){resetInc();return}iPaused=!iPaused;$('iPause').textContent=iPaused?'▶ 继续':'❚❚ 暂停'};
 const loop=ts=>{if(xLastTs==null)xLastTs=ts;const dt=Math.min(.04,(ts-xLastTs)/1000);xLastTs=ts;if(!document.hidden){if(xMode==='pend')renderPend(dt);else renderInc(dt)}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

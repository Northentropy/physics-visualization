/* 实验台：调 v₀ 与恒定加速度 a，拖动任意时刻，联动小车、v-t 图像和 v=v₀+at。 */
let simT=0,simPlaying=false,lastTs=null,camX=0;
const TMAX=10,SCALE=18;
const PRESETS={
 start:{v0:0,a:2},brake:{v0:8,a:-2},negative:{v0:-4,a:-1},cruise:{v0:6,a:0}
};
function resetSim(){simT=0;camX=0;simPlaying=false}
function arrowSvg(x,y,len,dir,color,label,tip){
 const x2=x+dir*len,ex=x2-dir*10,aw=6;
 const lx=(x+x2)/2,ly=y-13;
 return`<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${y}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><polygon points="${x2},${y} ${ex},${y-aw} ${ex},${y+aw}" fill="${color}"/><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="650" fill="${color}">${esc(label)}</text></g>`;
}
function carSvg(x,y,flip,tip){
 const f=flip?-1:1;
 return`<g data-tip="${esc(tip)}"><g transform="translate(${x} ${y}) scale(${f} 1)"><rect x="-42" y="-14" width="84" height="24" rx="8" fill="#0284c7"/><path d="M-23 -14 L-13 -29 H16 L28 -14 Z" fill="#0891b2"/><rect x="-9" y="-25" width="18" height="10" rx="2" fill="var(--surface)" opacity=".9"/><circle cx="-23" cy="12" r="8" fill="#334155"/><circle cx="25" cy="12" r="8" fill="#334155"/><circle cx="-23" cy="12" r="3" fill="#cbd5e1"/><circle cx="25" cy="12" r="3" fill="#cbd5e1"/></g></g>`;
}
function relationText(v,a){
 if(Math.abs(a)<1e-9)return'a=0：速度不变';
 if(Math.abs(v)<1e-9)return'v=0：此刻瞬时静止';
 return Math.sign(v)===Math.sign(a)?'v 与 a 同号：速率增大':'v 与 a 异号：速率减小';
}
function niceUp(x){
 if(x<=0)return 0;
 const p=Math.pow(10,Math.floor(Math.log10(x))),n=x/p;
 return (n<=1?1:n<=2?2:n<=5?5:10)*p;
}
function renderExplorer(dt){
 if(simPlaying){simT=Math.min(TMAX,simT+dt);if(simT>=TMAX)simPlaying=false}
 const v0=+$('inV0').value,a=+$('inA').value,t=simT;
 const v=v0+a*t,at=a*t,x=v0*t+.5*a*t*t;
 $('ov0').textContent=fmt(v0,'m/s');$('oa').textContent=fmt(a,'m/s²');$('ot').textContent=fmt(t,'s');
 $('oplaystate').textContent=simPlaying?'播放中':t>=TMAX?'已结束':t>0?'已暂停':'已就绪';
 $('inT').value=String(Math.round(t*10)/10);
 const px=340+x*SCALE;
 if(px-camX>525)camX=px-525;
 if(px-camX<155)camX=px-155;
 const sx=px-camX;
 let g='';
 g+=`<rect x="0" y="0" width="680" height="320" fill="var(--surface)"/>`;
 g+=xText(22,17,'向右为正方向','ts','start','v、v₀、a 的正负号都相对这个正方向。');
 /* 路面和随地面移动的标记 */
 g+=`<rect x="0" y="126" width="680" height="35" fill="rgba(100,116,139,.16)"/><line x1="0" y1="126" x2="680" y2="126" stroke="var(--border-strong)"/><line x1="0" y1="161" x2="680" y2="161" stroke="var(--border-strong)"/>`;
 const first=Math.floor((camX-90)/90)*90;
 for(let m=first;m<camX+770;m+=90){const xx=m-camX;g+=`<line x1="${xx}" y1="144" x2="${xx+38}" y2="144" stroke="var(--surface)" stroke-width="4" stroke-linecap="round" opacity=".8"/>`}
 /* v、a 箭头 */
 const vdir=v>0?1:v<0?-1:0,adir=a>0?1:a<0?-1:0;
 if(vdir){const vl=Math.max(20,Math.min(92,20+Math.abs(v)*6));g+=arrowSvg(sx,72,vl,vdir,'#0284c7','v','当前速度 v。方向由正负号决定，大小由 v=v₀+at 算出。')}
 else g+=xText(sx,72,'v = 0','tm','middle','当前速度为 0；若加速度不为 0，运动方向即将改变。');
 if(adir){const al=Math.max(20,Math.min(78,20+Math.abs(a)*17));g+=arrowSvg(sx,38,al,adir,'#d97706','a','恒定加速度 a。正负号表示它相对正方向的方向。')}
 else g+=xText(sx,38,'a = 0','tm','middle','加速度为 0：速度保持不变。');
 g+=carSvg(sx,113,vdir<0,'小车按理想匀变速直线运动移动；车身方向跟随速度方向。');
 /* v-t 图像 */
 const vend=v0+a*TMAX,rawMin=Math.min(0,v0,vend,v),rawMax=Math.max(0,v0,vend,v);
 let vmin=rawMin<0?-niceUp(Math.abs(rawMin)*1.08):0,vmax=rawMax>0?niceUp(rawMax*1.08):0;
 if(vmin===0&&vmax===0)vmax=5;
 if(vmax-vmin<5){if(rawMin<0&&rawMax<=0)vmin=-5;else vmax=5}
 const gx=tt=>64+tt/TMAX*552,gy=vv=>296-(vv-vmin)/(vmax-vmin)*102,zy=gy(0);
 g+=`<rect x="42" y="170" width="596" height="140" rx="12" fill="rgba(100,116,139,.07)" stroke="var(--border-strong)" data-tip="下方是 v-t 图像。横轴是时间 t，纵轴是速度 v。"/>`;
 g+=`<line x1="64" y1="${zy}" x2="616" y2="${zy}" stroke="var(--muted)" stroke-width="1.3"/><line x1="64" y1="188" x2="64" y2="302" stroke="var(--muted)" stroke-width="1.4"/>`;
 g+=xText(53,zy,'0','tiny','end','v=0 的水平线。图线穿过它表示速度方向改变。');
 if(vmax>0)g+=xText(53,192,xf(vmax),'tiny','end','纵轴正方向速度刻度，单位 m/s。');
 if(vmin<0)g+=xText(53,300,xf(vmin),'tiny','end','纵轴负方向速度刻度，单位 m/s。');
 for(const tt of [0,5,10])g+=xText(gx(tt),306,String(tt),'tiny','middle','时间刻度，单位 s。');
 g+=xText(648,306,'t/s','tiny','middle','横轴是时间，单位秒。');
 g+=xText(28,236,'v','tiny','middle','纵轴是速度，单位 m/s。');
 const x0=gx(0),y0=gy(v0),x1=gx(TMAX),y1=gy(vend),xt=gx(t),yv=gy(v);
 g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 6" opacity=".78" data-tip="灰色虚线是 0～10 s 的完整预测。加速度恒定，所以它是一条直线；斜率就是 a。"/>`;
 if(t>0){
  let pts=[];const n=Math.max(2,Math.ceil(t*10));for(let i=0;i<=n;i++){const tt=t*i/n;pts.push(`${gx(tt)},${gy(v0+a*tt)}`)}
  g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#059669" stroke-width="3.5" stroke-linecap="round" data-tip="绿色实线是当前时刻之前已经历的 v-t 图线。"/>`;
  g+=`<line x1="${x0}" y1="${y0}" x2="${xt}" y2="${y0}" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="5 5" data-tip="蓝色水平虚线标出初速度 v₀。"/>`;
  g+=`<line x1="${xt}" y1="${y0}" x2="${xt}" y2="${yv}" stroke="#7c3aed" stroke-width="3.2" stroke-linecap="round" data-tip="紫色竖线段表示 at：从 v₀ 到 v 的有向速度变化量。"/>`;
  const midx=(x0+xt)/2,midy=(y0+yv)/2;
  if(Math.abs(xt-x0)>62)g+=xText(midx,y0+(y0<zy?13:-13),'v₀','tiny','middle','初速度 v₀。');
  if(Math.abs(yv-y0)>18)g+=xText(xt+13,midy,'at','tiny','start','速度变化量 at。');
 }
 g+=`<line x1="${xt}" y1="188" x2="${xt}" y2="302" stroke="#059669" stroke-width="1" opacity=".28"/>`;
 g+=`<line x1="64" y1="${yv}" x2="${xt}" y2="${yv}" stroke="#059669" stroke-width="1" opacity=".28"/>`;
 g+=`<circle cx="${xt}" cy="${yv}" r="6" fill="#059669" stroke="var(--surface)" stroke-width="2" data-tip="绿色圆点：当前时刻 t 与速度 v 组成的图点 (t,v)。"/>`;
 g+=xText(Math.min(598,Math.max(86,xt)),yv+(yv<zy?-13:13),`t=${xf(t)}s · v=${xf(v)}m/s`,'tiny','middle','当前图点坐标。');
 $('xscene').innerHTML=g;
 const rel=relationText(v,a);
 const cards=[
  ['时刻 t',fmt(t,'s'),'可拖动时间滑杆，也可以播放让时间连续增加。'],
  ['初速度 v₀',fmt(v0,'m/s'),'t=0 时的速度；正数向右，负数向左。'],
  ['变化量 at',fmt(at,'m/s'),'at 是 t 时间内速度的变化量，可为正、负或 0。'],
  ['速度 v',fmt(v,'m/s'),'由 v = v₀ + at 计算；正负号表示运动方向。'],
  ['代入',`${xf(v0)} + (${xf(at)}) = ${xf(v)} m/s`,'所有量都按所选正方向带符号代入；前两项的单位也是 m/s。'],
  ['图线斜率 a',fmt(a,'m/s²'),'v-t 图线的斜率就是加速度；正负表示方向。'],
  ['运动状态',rel,'判断速率增大还是减小，看 v 与 a 的方向关系，不只看 a 的正负。']];
 $('readout').innerHTML=cards.map(([k,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(val)}</div></div>`).join('');
 $('btnPlay').textContent=simPlaying?'❚❚ 暂停':'▶ 播放';
}
function applyPreset(name){
 const p=PRESETS[name];if(!p)return;
 $('inV0').value=p.v0;$('inA').value=p.a;resetSim();renderExplorer(0);
}
function clearPreset(){[...$('presets').children].forEach(x=>x.classList.remove('on'))}
function initExplorer(){
 $('presets').onclick=e=>{const b=e.target.closest('[data-preset]');if(!b)return;[...$('presets').children].forEach(x=>x.classList.toggle('on',x===b));applyPreset(b.dataset.preset)};
 ['inV0','inA'].forEach(id=>$(id).addEventListener('input',()=>{clearPreset();resetSim();renderExplorer(0)}));
 $('inT').addEventListener('input',()=>{simT=+$('inT').value;simPlaying=false;renderExplorer(0)});
 $('btnPlay').onclick=()=>{if(simT>=TMAX)resetSim();simPlaying=!simPlaying;renderExplorer(0)};
 $('btnReset').onclick=()=>{resetSim();renderExplorer(0)};
 renderExplorer(0);
 const loop=ts=>{if(lastTs==null)lastTs=ts;const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;if(!document.hidden)renderExplorer(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

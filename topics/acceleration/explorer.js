/* 实验台：可调初速度与恒定加速度的一维运动模拟，同步显示方向箭头和 v-t 图像。 */
let simT=0,simPlaying=false,lastTs=null,camX=0,activePreset='reverse';
const TMAX=10,SCALE=24;
const PRESETS={
 start:{v0:0,a:2},brake:{v0:8,a:-2},reverse:{v0:6,a:-1.5},cruise:{v0:10,a:0}
};
function motionAt(tt,v0,a,brake){
 const stopT=brake&&Math.abs(a)>1e-9&&v0*a<0?-v0/a:null;
 if(stopT!==null&&tt>=stopT){
  const xs=v0*stopT+.5*a*stopT*stopT;
  return{v:0,x:xs,aNow:0,stopT,stopped:true}
 }
 return{v:v0+a*tt,x:v0*tt+.5*a*tt*tt,aNow:a,stopT,stopped:false}
}
function motionSamples(v0,a,brake,n=80){
 const out=[];
 for(let i=0;i<=n;i++){const tt=TMAX*i/n;out.push([tt,motionAt(tt,v0,a,brake).v])}
 return out;
}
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
 if(Math.abs(v)<1e-9)return Math.abs(a)<1e-9?'v=0，a=0：保持静止':'v=0：下一刻方向由 a 决定';
 if(Math.abs(a)<1e-9)return'a=0：速度不变，匀速运动';
 return Math.sign(v)===Math.sign(a)?'v 与 a 同向：速率增大':'v 与 a 反向：速率减小';
}
function renderExplorer(dt){
 if(simPlaying){simT=Math.min(TMAX,simT+dt);if(simT>=TMAX)simPlaying=false}
 const v0=+$('inV0').value,a=+$('inA').value,t=simT,brake=activePreset==='brake';
 const mv=motionAt(t,v0,a,brake),v=mv.v,x=mv.x,dx=x,aNow=mv.aNow;
 $('ov0').textContent=fmt(v0,'m/s');$('oa').textContent=fmt(a,'m/s²');
 $('oplaystate').textContent=simPlaying?'播放中':t>=TMAX?'已结束':t>0?'已暂停':'已就绪';
 const px=340+x*SCALE;
 if(px-camX>525)camX=px-525;
 if(px-camX<155)camX=px-155;
 const sx=px-camX;
 let g='';
 g+=`<rect x="0" y="0" width="680" height="320" fill="var(--surface)"/>`;
 g+=xText(22,17,'向右为正方向','ts','start','本实验只研究一维直线运动，向右为正。');
 /* 箭头自身带有 v、a 标签，颜色含义已在实验台说明文字中给出。 */
 /* 路面和随世界移动的标记 */
 g+=`<rect x="0" y="126" width="680" height="35" fill="rgba(100,116,139,.16)"/><line x1="0" y1="126" x2="680" y2="126" stroke="var(--border-strong)"/><line x1="0" y1="161" x2="680" y2="161" stroke="var(--border-strong)"/>`;
 const first=Math.floor((camX-90)/90)*90;
 for(let m=first;m<camX+770;m+=90){const xx=m-camX;g+=`<line x1="${xx}" y1="144" x2="${xx+38}" y2="144" stroke="var(--text2)" stroke-width="4" stroke-linecap="round" opacity=".45"/>`}
 /* 路面虚线随地面移动，足以表现相对运动；不叠加容易压住小车的背景装饰。 */
 /* 方向箭头 */
 const vdir=v>0?1:v<0?-1:0,adir=aNow>0?1:aNow<0?-1:0;
 if(vdir){const vl=Math.max(20,Math.min(92,20+Math.abs(v)*7));g+=arrowSvg(sx,72,vl,vdir,'#0284c7','v','速度 v：表示此刻运动方向。与 a 同向时速率增大，反向时速率减小。')}
 else g+=xText(sx,72,'v = 0','tm','middle','此刻速度为 0。若加速度不为 0，下一刻运动方向由加速度方向决定。');
 if(adir){const al=Math.max(20,Math.min(78,20+Math.abs(aNow)*17));g+=arrowSvg(sx,38,al,adir,'#d97706','a','加速度 a：方向与速度变化量 Δv 相同。')}
 else g+=xText(sx,38,'a = 0','tm','middle','当前加速度为 0：速度保持不变。');
 g+=carSvg(sx,113,vdir<0,'小车按理想匀变速直线运动移动。车身方向跟随速度方向。');
 /* v-t 图 */
 const samples=motionSamples(v0,a,brake,90);
 let maxAbs=Math.max(1,Math.abs(v));
 for(const[,vv]of samples)maxAbs=Math.max(maxAbs,Math.abs(vv));
 const maxV=Math.max(5,Math.ceil(maxAbs*1.12));
 const gx=tt=>64+tt/TMAX*552,gy=vv=>250-vv/maxV*55;
 g+=`<rect x="42" y="176" width="596" height="132" rx="12" fill="rgba(100,116,139,.06)" stroke="var(--border)" stroke-width=".8" data-tip="下方是 v-t 图像。中间的 v=0 线才是时间轴，纵轴是速度 v。"/>`;
 g+=`<g data-tip="v = 0 的水平线就是 v-t 图像的时间轴。"><line x1="64" y1="250" x2="612" y2="250" stroke="var(--muted)" stroke-width="1.8"/><polygon points="622,250 612,245 612,255" fill="var(--muted)"/></g>`;
 g+=`<g data-tip="纵轴表示速度 v，向上为正方向。"><line x1="64" y1="302" x2="64" y2="190" stroke="var(--muted)" stroke-width="1.4"/><polygon points="64,184 60,194 68,194" fill="var(--muted)"/></g>`;
 g+=xText(53,250,'0','tiny','end','v = 0 的水平线，也是时间轴。图线穿过它表示运动方向改变。');
 g+=xText(53,190,xf(maxV),'tiny','end','纵轴速度刻度，单位 m/s。');
 g+=xText(53,300,xf(-maxV),'tiny','end','纵轴速度刻度，单位 m/s。');
 g+=xText(642,250,'t/s','tiny','middle','横轴是时间，单位秒。');
 g+=xText(64,171,'v/(m/s)','tiny','middle','纵轴是速度，单位 m/s。');
 const pred=samples.map(([tt,vv])=>`${gx(tt)},${gy(vv)}`).join(' ');
 const predTip=brake?'虚线是 10 s 全程的预测 v-t 图线。刹车预设中，车停后速度保持为 0。':'虚线是 10 s 全程的预测 v-t 图线。因为加速度恒定，它是一条直线。';
 g+=`<polyline points="${pred}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 6" opacity=".75" data-tip="${esc(predTip)}"/>`;
 if(t>0){let pts=[];const n=Math.max(2,Math.ceil(t*12));for(let i=0;i<=n;i++){const tt=t*i/n;pts.push(`${gx(tt)},${gy(motionAt(tt,v0,a,brake).v)}`)}
  g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#059669" stroke-width="3.5" stroke-linecap="round" data-tip="绿色实线是已经模拟过的 v-t 图线。它的斜率就是加速度；车停后斜率为 0。"/>`}
 const cvy=gy(v),cvx=gx(t);
 g+=`<circle cx="${cvx}" cy="${cvy}" r="6" fill="#059669" stroke="var(--surface)" stroke-width="2" data-tip="绿色圆点表示当前时刻的速度。"/>`;
 g+=`<line x1="${cvx}" y1="188" x2="${cvx}" y2="302" stroke="#059669" stroke-width="1" opacity=".32"/>`;
 if(!brake&&Math.abs(v)<.02&&Math.abs(aNow)>0)g+=xText(340,190,'穿过 v=0：运动方向在此改变','ts','middle','速度从正变负（或从负变正）时会穿过 v=0。');
 $('xscene').innerHTML=g;
 const rel=relationText(v,aNow);
 const vtip=brake?'刹车预设中，停止前由 v = v₀ + at 计算；车停后保持 v = 0。':'正数向右，负数向左；大小由 v = v₀ + at 计算。';
 const atip=brake?'刹车预设中，车停前实际加速度等于设定值；车停后实际加速度归零。':'本次模拟中保持不变；方向与 Δv 相同。';
 const xtip=brake?'刹车预设中，停止前由 x = v₀t + ½at² 计算；车停后位移不再增加。':'相对出发点的位移，由 x = v₀t + ½at² 计算。';
 const cards=[
  ['时间 t',fmt(t,'s'),'从点击播放开始计时的模拟时间，满 10 s 自动停止。'],
  ['速度 v',fmt(v,'m/s'),vtip],
  ['加速度 a',fmt(aNow,'m/s²'),atip],
  ['方向关系',rel,'判断加速减速看 v 与 a 的方向关系，不看正负号。'],
  ['位移 Δx',fmt(dx,'m'),xtip]];
 $('readout').innerHTML=cards.map(([k,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(val)}</div></div>`).join('');
 $('btnPlay').textContent=simPlaying?'❚❚ 暂停':'▶ 播放';
}
function applyPreset(name){
 const p=PRESETS[name];if(!p)return;
 activePreset=name;
 $('inV0').value=p.v0;$('inA').value=p.a;resetSim();renderExplorer(0);
}
function initExplorer(){
 $('presets').onclick=e=>{const b=e.target.closest('[data-preset]');if(!b)return;[...$('presets').children].forEach(x=>x.classList.toggle('on',x===b));applyPreset(b.dataset.preset)};
 ['inV0','inA'].forEach(id=>$(id).addEventListener('input',()=>{activePreset=null;[...$('presets').children].forEach(x=>x.classList.remove('on'));resetSim();renderExplorer(0)}));
 $('btnPlay').onclick=()=>{if(simT>=TMAX)resetSim();simPlaying=!simPlaying;renderExplorer(0)};
 $('btnReset').onclick=()=>{resetSim();renderExplorer(0)};
 renderExplorer(0);
 const loop=ts=>{if(lastTs==null)lastTs=ts;const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;if(!document.hidden)renderExplorer(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

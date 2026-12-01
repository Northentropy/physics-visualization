/* 实验台：改变运动过程与时间窗口，比较平均速度和瞬时速度。 */
let xmotion='fastslow',xt0=2,xdt=2,xrunning=false,xlastTs=null,xdrag=null;
const XMOTION={
 fastslow:{name:'先快后慢',x:t=>18*Math.log(1+t),v:t=>18/(1+t),tip:'位置按 x = 18ln(1+t) m 变化，速度逐渐减小。'},
 accelerate:{name:'起步加速',x:t=>.28*t*t+.7*t,v:t=>.56*t+.7,tip:'位置按 x = 0.28t² + 0.7t m 变化，速度逐渐增大。'},
 roundtrip:{name:'往返运动',x:t=>25*(1-Math.cos(Math.PI*t/6)),v:t=>(25*Math.PI/6)*Math.sin(Math.PI*t/6),tip:'位置按光滑曲线先向右再返回，速度在中间时刻为零并改变方向。'}
};
const XTMAX=12,XMAX=52;
const xclamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function xdir(v){if(Math.abs(v)<.005)return'此刻为 0';return v>0?'向右':'向左'}
function signedWord(v){return xdir(v)+(Math.abs(v)<.005?'':v>0?'（正）':'（负）')}

function explorerState(){
 const m=XMOTION[xmotion],t0=xclamp(xt0,.5,9),dt=xclamp(xdt,.05,3),t1=xclamp(t0+dt,0,XTMAX),realDt=t1-t0;
 const x0=m.x(t0),x1=m.x(t1),dx=x1-x0,vavg=dx/realDt,vinst=m.v(t0);
 const z=v=>Math.abs(v)<0.005?0:v;
 return{m,t0,dt:realDt,t1,x0,x1,dx:z(dx),vavg:z(vavg),vinst:z(vinst),speed:Math.abs(z(vinst)),diff:Math.abs(z(vavg)-z(vinst))};
}

function renderExplorer(){
 const st=explorerState(),m=st.m;
 $('inT0').value=st.t0.toFixed(1);$('inDt').value=xdt.toFixed(2);
 $('ot0').textContent=fmt(st.t0,'s');$('odt').textContent=fmt(st.dt,'s');
 const rx=x=>70+x/XMAX*540;
 const gx=t=>90+t/XTMAX*540,gy=x=>286-x/XMAX*108;
 let g='';
 /* 上半：直线路面上的汽车 */
 g+=xText(340,12,`${m.name} · 向右为正方向`,'th','middle','三种运动都是理想化直线运动；正负号表示方向。');
 g+=`<line x1="70" y1="92" x2="610" y2="92" stroke="#64748b" stroke-width="3" stroke-linecap="round" data-tip="直线路面示意。"/>`;
 for(let k=0;k<=4;k++){const xx=70+k*135;g+=`<line x1="${xx}" y1="88" x2="${xx}" y2="96" stroke="#64748b" stroke-width="2"/>`}
 const cx0=rx(st.x0),cx1=rx(st.x1);
 g+=`<line x1="${cx0}" y1="50" x2="${cx0}" y2="100" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4" data-tip="t₀ 时刻汽车的位置 x₀。"/>`;
 g+=`<line x1="${cx1}" y1="50" x2="${cx1}" y2="100" stroke="#0284c7" stroke-width="2" stroke-dasharray="5 4" data-tip="时间窗口末端 t₁ 时汽车的位置 x₁。"/>`;
 if(Math.abs(st.dx)>0.02){const midx=(cx0+cx1)/2,dir=st.dx>0?1:-1,ex=cx0+dir*Math.max(35,Math.abs(cx1-cx0));
  g+=`<line x1="${cx0}" y1="48" x2="${ex}" y2="48" stroke="#0284c7" stroke-width="4" stroke-linecap="round" data-tip="位移 Δx = x₁ − x₀，从初位置指向末位置。"/><path d="M${ex} 48 l${-dir*10} -5 v10 Z" fill="#0284c7"/>${xText(midx,34,`Δx ${signedWord(st.dx)}`,'ts','middle','位移方向决定平均速度方向。')}`}
 else g+=xText(340,34,'Δx ≈ 0：窗口始末位置几乎相同','ts','middle','即使汽车可能走过一段路，只要始末位置相同，位移就是 0。窗口很小时位移本来就很小。');
 const drawCarX=(cx,op,tip)=>`<g opacity="${op}" data-tip="${esc(tip)}"><path d="M${cx-28} 83 L${cx-22} 68 L${cx-4} 62 L${cx+18} 65 L${cx+28} 76 L${cx+27} 87 L${cx-26} 87 Z" fill="#d97706"/><circle cx="${cx-15}" cy="88" r="5.5" fill="#334155"/><circle cx="${cx+16}" cy="88" r="5.5" fill="#334155"/></g>`;
 if(Math.abs(cx1-cx0)>8)g+=drawCarX(cx1,.38,'蓝色虚线对应窗口末端的位置。半透明汽车表示 t₁ 时刻。');
 g+=drawCarX(cx0,1,'实心汽车表示观察时刻 t₀ 的位置。');
 /* 瞬时速度箭头 */
 const vin=st.vinst;
 if(Math.abs(vin)>.02){const vl=Math.min(82,28+8*Math.abs(vin)),dir=vin>0?1:-1,ex=cx0+dir*vl;
  g+=`<line x1="${cx0}" y1="116" x2="${ex}" y2="116" stroke="#dc2626" stroke-width="4" stroke-linecap="round" data-tip="红色箭头表示 t₀ 时刻瞬时速度的方向。"/><path d="M${ex} 116 l${-dir*10} -5 v10 Z" fill="#dc2626"/>${xText((cx0+ex)/2,133,`瞬时速度 ${fmt(vin,'m/s')}`,'ts','middle','正负号表示方向；速率是这个值的大小。')}`}
 else g+=xText(cx0,128,'这一时刻瞬时速度为 0','ts','middle','往返运动在转向瞬间速度为 0。');
 /* 下半：位置—时间辅助图 */
 g+=`<rect x="78" y="154" width="564" height="150" rx="10" fill="rgba(127,127,127,.045)"/>`;
 g+=`<line x1="${gx(0)}" y1="${gy(0)}" x2="${gx(XTMAX)}" y2="${gy(0)}" stroke="#64748b" stroke-width="2"/>`;
 g+=`<line x1="${gx(0)}" y1="${gy(0)}" x2="${gx(0)}" y2="166" stroke="#64748b" stroke-width="2"/>`;
 g+=xText(660,286,'t / s','ts','middle','横轴是时间。');
 g+=xText(55,164,'x / m','ts','middle','纵轴是位置。');
 for(let k=0;k<=6;k++){const tt=k*2,xx=gx(tt);g+=`<line x1="${xx}" y1="${gy(0)-4}" x2="${xx}" y2="${gy(0)+4}" stroke="#64748b" stroke-width="1.5"/>${xText(xx,309,String(tt),'tiny')}`}
 for(let k=0;k<=2;k++){const xx=k*25,yy=gy(xx);g+=`<line x1="${gx(0)-4}" y1="${yy}" x2="${gx(0)+4}" y2="${yy}" stroke="#64748b" stroke-width="1.5"/>${xText(66,yy,String(xx),'tiny','end')}`}
 const pts=[];for(let k=0;k<=120;k++){const tt=k/10;pts.push(`${gx(tt)},${gy(m.x(tt))}`)}
 g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#64748b" stroke-width="2.2" opacity=".8" data-tip="位置—时间辅助曲线：显示位置 x 怎样随时间 t 变化。"/>`;
 const p0x=gx(st.t0),p0y=gy(st.x0),p1x=gx(st.t1),p1y=gy(st.x1);
 /* 割线延长一点 */
 const slope=(p1y-p0y)/(p1x-p0x||.001),sa=p0x-28,sb=p1x+28;
 g+=`<line x1="${sa}" y1="${p0y+slope*(sa-p0x)}" x2="${sb}" y2="${p0y+slope*(sb-p0x)}" stroke="#0284c7" stroke-width="3" stroke-linecap="round" data-tip="蓝色割线连接窗口两端。它的斜率就是 Δx/Δt，即平均速度。"/>`;
 const txl=42;
 /* 用图像的像素比例计算切线斜率。 */
 const tangentSlope=-st.vinst*(108/XMAX)/(540/XTMAX);
 g+=`<line x1="${p0x-txl}" y1="${p0y-tangentSlope*txl}" x2="${p0x+txl}" y2="${p0y+tangentSlope*txl}" stroke="#dc2626" stroke-width="3" stroke-linecap="round" data-tip="红色短线的斜率表示 t₀ 时刻的瞬时速度。窗口缩小时，蓝色割线会接近这条线。"/>`;
 g+=`<rect x="${p0x}" y="292" width="${Math.max(2,p1x-p0x)}" height="8" rx="4" fill="rgba(2,132,199,.35)" data-tip="底部长条表示时间窗口 Δt。"/>`;
 g+=`<line x1="${p0x}" y1="${p0y}" x2="${p1x}" y2="${p1y}" stroke="#0284c7" stroke-width="1.2" opacity=".55"/>`;
 g+=`<circle cx="${p0x}" cy="${p0y}" r="7" fill="#dc2626" data-handle="t0" data-tip="拖动红色点，改变观察时刻 t₀。"/><circle cx="${p1x}" cy="${p1y}" r="7" fill="#0284c7" data-handle="t1" data-tip="拖动蓝色点，改变时间窗口末端，从而改变 Δt。"/>`;
 const narrow=p1x-p0x<46;
 g+=xText(p0x-(narrow?12:0),p0y-17,'t₀','ts',narrow?'end':'middle','观察时刻。');
 g+=xText(p1x+(narrow?12:0),p1y-17,'t₁','ts',narrow?'start':'middle','窗口末端。');
 if(!narrow)g+=xText((p0x+p1x)/2,315,`Δt = ${xf(st.dt)} s`,'tiny','middle','窗口宽度。');
 $('xscene').innerHTML=g;
 const rows=[
  ['x₀ 初位置',fmt(st.x0,'m'),'观察时刻 t₀ 的位置。'],
  ['x₁ 末位置',fmt(st.x1,'m'),'时间窗口末端的位置。'],
  ['位移 Δx',fmt(st.dx,'m'),'Δx = x₁ − x₀。不是路程；往返时可能变小、变负，甚至为 0。'],
  ['时间 Δt',fmt(st.dt,'s'),'从 t₀ 到 t₁ 的时间窗口。'],
  ['平均速度',fmt(st.vavg,'m/s'),`方向${signedWord(st.vavg)}。严格对应这一整段时间。`],
  ['瞬时速度',fmt(st.vinst,'m/s'),`t₀ 时刻的瞬时速度，方向${signedWord(st.vinst)}。`],
  ['速率',fmt(st.speed,'m/s'),'速率是瞬时速度的大小，没有方向。'],
  ['与瞬时速度差',fmt(st.diff,'m/s'),'平均速度与瞬时速度数值差的绝对值。缩小 Δt，通常会变小；往返或转向时也可能出现特别大的差异。']
 ];
 $('readout').innerHTML=rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}

function xPointerTime(e){
 const r=$('xsvg').getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*680;
 return xclamp((sx-90)/540*XTMAX,0,XTMAX);
}
function setXControls(){
 xt0=xclamp(xt0,.5,9);xdt=xclamp(xdt,.05,3);
 renderExplorer();
}
function initExplorer(){
 $('motionpick').onclick=e=>{const b=e.target.closest('[data-motion]');if(!b)return;xmotion=b.dataset.motion;[...$('motionpick').children].forEach(x=>x.classList.toggle('on',x===b));renderExplorer()};
 $('inT0').addEventListener('input',e=>{xt0=+e.target.value;renderExplorer()});
 $('inDt').addEventListener('input',e=>{xdt=+e.target.value;renderExplorer()});
 $('playx').onclick=()=>{xrunning=!xrunning;$('playx').textContent=xrunning?'❚❚ 停止自动前进':'▶ 让 t₀ 自动前进';xlastTs=null};
 $('xsvg').addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-handle]');if(!h)return;xdrag=h.dataset.handle;$('xsvg').setPointerCapture(e.pointerId);e.preventDefault()});
 $('xsvg').addEventListener('pointermove',e=>{if(!xdrag)return;const tt=xPointerTime(e);if(xdrag==='t0')xt0=xclamp(tt,.5,9);else xdt=xclamp(tt-xt0,.05,3);xrunning=false;$('playx').textContent='▶ 让 t₀ 自动前进';renderExplorer()});
 $('xsvg').addEventListener('pointerup',()=>xdrag=null);
 renderExplorer();
 const loop=ts=>{if(xlastTs==null)xlastTs=ts;const dt=Math.min(.05,(ts-xlastTs)/1000);xlastTs=ts;if(xrunning&&!document.hidden){xt0+=dt*.55;if(xt0>9)xt0=.5;renderExplorer()}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

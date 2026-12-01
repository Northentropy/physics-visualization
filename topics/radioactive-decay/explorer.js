/* 放射性元素的衰变实验台：随机衰变模拟 + 半衰期曲线 + 衰变方程守恒演示。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('itPanel'),eqBox=$('itEq');
const BLUE='#2563eb',GREEN='#059669',GRAY='#64748b',RED='#dc2626',ORANGE='#f97316',PUR='#7c3aed',CYAN='#0891b2';
const COLS=20,ROWS=12,SLOTS=COLS*ROWS;
const GX0=45,GDX=29.5,GY0=62,GDY=15.2,GR=5.2;
/* 核素数据：半衰期数值按教材；衰变类型按教材方程 */
const ISOTOPES={
 rn222:{name:'氡-222',sym:'Rn',A:222,Z:86,T:'3.8 d',product:'钋-218',dtype:'α',note:'氡-222 经 α 衰变变成钋-218，半衰期 3.8 d（教材图5.2-4）。'},
 th234:{name:'钍-234',sym:'Th',A:234,Z:90,T:'24 d',product:'镤-234',dtype:'β',note:'钍-234 放出 β 粒子变成镤-234，半衰期 24 d（教材练习第3题）。'},
 c14:{name:'碳-14',sym:'C',A:14,Z:6,T:'5 730 年',product:'氮-14',dtype:'β',note:'碳-14 β 衰变为氮-14，半衰期 5 730 年（碳-14 测年技术）。'}
};
const st={iso:'rn222',n0:200,t:0,playing:false,eq:'alpha',raf:0};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function isoTau(i){const u=Math.max(1e-9,rnd(i*7+3));return -Math.log(u)/Math.LN2/* 以半衰期为单位的衰变时刻 */}
/* 每个槽位的衰变时刻只算一次，切换核素只改时间尺度 */
const TAU=[];for(let i=0;i<SLOTS;i++)TAU.push(isoTau(i));
const iso=()=>ISOTOPES[st.iso];
function alive(i){return TAU[i]>st.t}
/* 曲线几何 */
const CX0=70,CX1=650,CY0=252,CY1=404;/* 横轴 t/T½:0~4；纵轴 N/N₀:1~0.02 */
function cx(t){return CX0+(CX1-CX0)*t/4}
function cy(f){return CY1-(f-0.02)/(1.02-0.02)*(CY1-CY0)}
function curvePts(){const pts=[];for(let i=0;i<=160;i++){const t=4*i/160;pts.push([cx(t),cy(Math.pow(.5,t))])}return pts}
function gridDots(){
 let s='';
 for(let i=0;i<SLOTS;i++){
  const col=i%COLS,row=Math.floor(i/COLS);
  if(i>=st.n0)continue;
  const x=GX0+col*GDX,y=GY0+row*GDY;
  if(alive(i))s+=xci(x,y,GR,BLUE,'','未衰变的原子核（示意圆点）。');
  else s+=xci(x,y,GR*.78,GREEN,'','已衰变的原子核（示意圆点）。');
 }
 return s;
}
function render(){
 const isoD=iso();
 let s=xt(340,24,isoD.name+' 衰变模拟：'+isoD.product+'（'+(isoD.dtype==='α'?'α':'β')+' 衰变），半衰期 '+isoD.T,'th');
 /* 图例 */
 s+=xci(48,44,5,BLUE,'','未衰变')+xt(60,44,'未衰变','tiny','start')+xci(140,44,5,GREEN,'','已衰变')+xt(152,44,'已衰变','tiny','start');
 /* 原子核网格 */
 s+=`<rect x="${GX0-16}" y="${GY0-14}" width="${COLS*GDX+18}" height="${ROWS*GDY+14}" rx="12" fill="var(--sunk)" stroke="var(--border)"/>`;
 s+=gridDots();
 s+=xt(340,GY0+ROWS*GDY+22,'蓝点=未衰变，绿点=已衰变；每个核的衰变时刻随机，只对大量核呈统计规律','tm');
 /* 理论曲线区 */
 s+=xt(360,246,'剩余核数曲线：实测点（橙）与理论值 N=N₀(1/2)^(t/T₁/₂)（蓝）','tm');
 s+=xl(CX0,CY1,CX1,CY1,GRAY,1.5)+xh(CX1,CY1,0,GRAY,6)+xl(CX0,CY1,CX0,CY0,GRAY,1.5)+xh(CX0,CY0,-Math.PI/2,GRAY,6);
 s+=xt(CX1-4,CY1+16,'t / T₁/₂','tiny','end')+xt(CX0-10,CY0+2,'N/N₀','tiny','end')+xt(CX0-4,CY1+2,'O','tiny','end');
 for(let k=1;k<=4;k++)s+=xl(cx(k),CY1,cx(k),CY1+5,GRAY,1.1);
 for(const f of [.5,.25,.125,.0625]){const inside=f===.0625;s+=xl(CX0,cy(f),CX1,cy(f),GRAY,1,true,.45);s+=xt(inside?CX0+8:CX0-8,cy(f),(''+f).replace('0.','.'),'tiny',inside?'start':'end')}
 s+=`<polyline points="${curvePts().map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="2.6" data-tip="${esc('理论曲线：每过一个半衰期剩余核数减半。')}"/>`;
 const nAct=aliveCount(),nTheo=st.n0*Math.pow(.5,st.t),fAct=nAct/st.n0,fTheo=nTheo/st.n0;
 s+=xci(cx(st.t),cy(fTheo),5,BLUE,'var(--surface)','理论剩余比例点。');
 s+=xci(cx(st.t),cy(Math.max(.021,fAct)),5.5,ORANGE,'var(--surface)','实测剩余比例点：随机衰变带来统计涨落。');
 scene.innerHTML=s;
 /* 读数 */
 readout.innerHTML=metric('时间 t',st.t.toFixed(2)+' T₁/₂','时间轴单位是该核素的半衰期。')
  +metric('剩余核数 N',String(nAct),'蓝点数量：'+st.n0+' 个初始核中未衰变的个数。')
  +metric('理论值 N₀(1/2)^(t/T₁/₂)',nTheo.toFixed(0),'半衰期统计规律的理论预言。')
  +metric('实测/理论',(nAct/Math.max(1,nTheo)).toFixed(2),'越接近 1 说明模拟越符合统计规律；少量核时偏差会明显。')
  +metric('已衰变',(st.n0-nAct)+' 个','绿点数量。');
 renderEq();
 panel.innerHTML='<h3>'+isoD.name+'：'+isoD.note+'</h3>半衰期 '+isoD.T+' 是“有半数原子核衰变所需的时间”，是大量原子核的统计规律：单个核何时衰变不可预测。衰变快慢由核内部自身因素决定，与化学状态、温度、压强无关。若实测剩余数明显偏离理论曲线，多半是原子核数太少——把 N₀ 调大再看，比例会更贴近理论值。';
}
function aliveCount(){let c=0;for(let i=0;i<st.n0;i++)if(alive(i))c++;return c}
function isoH(A,Z,sym){return `<sup>${esc(A)}</sup><sub>${esc(Z)}</sub>${esc(sym)}`}
const EQS={
 alpha:{h:isoH('238','92','U')+' → '+isoH('234','90','Th')+' + '+isoH('4','2','He'),ck:'质量数：238 = 234 + 4；电荷数：92 = 90 + 2，都守恒。质量数 −4、电荷数 −2，铀变钍。'},
 beta:{h:isoH('234','90','Th')+' → '+isoH('234','91','Pa')+' + '+isoH('0','−1','e'),ck:'质量数：234 = 234 + 0；电荷数：90 = 91 + (−1)，都守恒。质量数不变、电荷数 +1，钍变镤。'},
 betaN:{h:isoH('1','0','n')+' → '+isoH('1','1','H')+' + '+isoH('0','−1','e'),ck:'β 衰变实质：核内中子转化为质子和电子（同时产生中微子，质量数、电荷数都为 0）。新核少一个中子、多一个质子。'},
 gamma:{h:'原子核（高能级）→ 原子核（低能级）+ γ 光子',ck:'γ 衰变不改变质量数、电荷数，核素不变；γ 射线常伴随 α、β 衰变出现。'}
};
function renderEq(){
 const e=EQS[st.eq];
 eqBox.innerHTML=`<span style="font-size:22px">${e.h}</span><span class="ck">${e.ck}</span>`;
 document.querySelectorAll('[data-iteq]').forEach(b=>b.classList.toggle('on',b.dataset.iteq===st.eq));
}
function sync(){
 $('itON').textContent=st.n0;$('itOT').textContent=st.t.toFixed(2);
 $('itN0').value=st.n0;$('itT').value=st.t;
 render();
}
function stopPlay(){st.playing=false;cancelAnimationFrame(st.raf);$('itPlay').textContent='播放衰变'}
$('itN0').addEventListener('input',()=>{stopPlay();st.n0=+$('itN0').value;sync()});
$('itT').addEventListener('input',()=>{stopPlay();st.t=+$('itT').value;sync()});
$('itReset').onclick=()=>{stopPlay();st.t=0;sync()};
$('itPlay').onclick=()=>{
 if(st.playing){stopPlay();return}
 if(st.t>=4){st.t=0;sync()}
 st.playing=true;$('itPlay').textContent='暂停';
 const step=()=>{if(!st.playing)return;st.t=Math.min(4,st.t+0.016);sync();if(st.t<4)st.raf=requestAnimationFrame(step);else stopPlay()};
 st.raf=requestAnimationFrame(step);
};
document.querySelectorAll('[data-itiso]').forEach(b=>b.onclick=()=>{
 stopPlay();st.iso=b.dataset.itiso;st.t=0;
 document.querySelectorAll('[data-itiso]').forEach(x=>x.classList.toggle('on',x===b));
 sync();
});
document.querySelectorAll('[data-iteq]').forEach(b=>b.onclick=()=>{st.eq=b.dataset.iteq;renderEq()});
window.radioactiveDecayData=function(){
 const isoD=iso(),nAct=aliveCount(),nTheo=st.n0*Math.pow(.5,st.t);
 return{
  isotope:isoD.name,halfLife:isoD.T,product:isoD.product,decayType:isoD.dtype,
  n0:st.n0,timeInHalfLives:st.t,
  remainingActual:nAct,remainingTheory:+nTheo.toFixed(2),
  theoryMatches:(Math.abs(nAct-nTheo)/Math.max(1,nTheo))<0.15||st.n0<120,
  curve:{shape:'exponential',atIntegerHalfLives:[1,.5,.25,.125],formula:'N=N0*(1/2)^(t/T1/2)'},
  equations:EQS
 };
};
sync();
}

/* 热力学第一定律实验台：绝热做功（Q=0）与换热（W 仍可由活塞改变）两种模式，实时验证 ΔU=Q+W。
   模型：一定质量理想气体，U∝T（K）；pV/T=常量（V0=200mL、T0=300K、p0=1e5Pa）；
   W=−∫p dV 离散累加（J）；换热时 T 向热源温度指数趋近，dQ=Cv·dT。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('tfPanel'),cmp=$('tfCmp');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',GRAY='#64748b',BROWN='#92400e';
const T0=300,V0=200,VMIN=100,VMAX=300,P0=1e5,VM3=V0*1e-6,CV=2.5*P0*VM3/T0;/* Cv≈0.1667 J/K */
const st={mode:'adiabatic',V:V0,T:T0,Q:0,W:0,Ts:20,time:0,records:[]};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
function sgnJ(v){if(Math.abs(v)<0.005)return'0.00';return(v>0?'+':'-')+Math.abs(v).toFixed(2)}
function dU(){return st.Q+st.W}
function tC(){return st.T-273.15}
function TsK(){return st.Ts+273.15}
function pres(){return P0*(V0/st.V)*(st.T/T0)/1e5}/* 10⁵Pa */
/* 几何：竖直气缸 x100~210，y62~322；气体自底向上 gasH=20+(V-100)*1.2 */
const CX=100,CW=110,CY=62,CH=260,GASBOT=CY+CH;
function gasH(){return 20+(st.V-VMIN)*1.2}
function gasY(){return GASBOT-gasH()}
function pistonY(){return gasY()-13}
function svgY(e){const r=document.getElementById('xsvg').getBoundingClientRect();return(e.clientY-r.top)*430/r.height}
/* 分子：圆点+箭头，颜色与长短随温度 */
function molecules(){
 const gx0=110,gx1=200,gyT=gasY()+7,gyB=GASBOT-9,n=12;
 const sp=Math.sqrt(Math.max(.3,st.T/T0));
 const col=st.T>=420?RED:(st.T>=340?ORANGE:BLUE);
 let s='';
 for(let i=0;i<n;i++){
  const fx=rnd(i+3),fy=rnd(i+53);
  const x=gx0+5+fx*(gx1-gx0-10),y=gyT+3+fy*Math.max(4,gyB-gyT-3);
  const a=rnd(i+80)*Math.PI*2,l=(5+rnd(i+120)*6)*Math.min(1.4,Math.max(.6,sp));
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,col,1.2,'圆点表示气体分子，数量固定表示气体质量一定；箭头长短定性表示温度高低（示意）。')+xci(x,y,3,col,'','',.95);
 }
 return s;
}
function flame(cx,y,sc,col){
 return `<path d="M${cx} ${y} q${-13*sc} ${-10*sc} ${-6*sc} ${-26*sc} q${2*sc} ${7*sc} ${7*sc} ${8*sc} q${-2*sc} ${-12*sc} ${6*sc} ${-20*sc} q${12*sc} ${12*sc} ${-7*sc} ${38*sc} Z" fill="${col}" opacity=".85" data-tip="${esc('热源（恒温源）：气体温度逐渐向它靠近，热量总是从高温处传向低温处。')}"/>`;
}
function graphTV(){
 const GX0=372,GX1=636,GY0=390,GY1=250;
 const xV=v=>GX0+(v-VMIN)/(VMAX-VMIN)*(GX1-GX0);
 /* 温度轴范围：覆盖当前 T、热源温度与全部记录点 */
 let lo=st.T,hi=st.T,tk=TsK();if(tk<lo)lo=tk;if(tk>hi)hi=tk;
 for(const r of st.records){if(r.T<lo)lo=r.T;if(r.T>hi)hi=r.T}
 const pad=Math.max(15,(hi-lo)*.15);lo-=pad;hi+=pad;
 const yT=t=>GY0-(t-lo)/(hi-lo)*(GY0-GY1);
 let s=xt(504,238,'T–V 图：同温不同体积 ⇒ 内能相同','tiny','middle','横轴体积、纵轴热力学温度；当前状态点与记录点。');
 s+=xl(GX0,GY0,GX1+8,GY0,'var(--muted)',1.4)+xl(GX0,GY0,GX0,GY1-8,'var(--muted)',1.4);
 s+=xt(GX1+2,404,'V/mL','tiny','end')+xt(GX0-8,243,'T/K','tiny','end')+xt(GX0-8,402,'O','tiny','end');
 s+=st.records.map(r=>xci(xV(r.V),yT(r.T),4.5,GRAY,'','记录点：两条不同路径可能到达相近温度。')).join('');
 s+=xci(xV(st.V),yT(st.T),6.5,RED,'','当前状态点：体积与温度决定内能（理想气体只看温度）。');
 if(Math.abs(st.T-T0)<2)s+=xl(GX0,yT(T0),GX1,yT(T0),'var(--muted)',1.1,true,.7)+xt(GX1-4,yT(T0)-8,'初态 300 K','tiny','end');
 return s;
}
function cmpHTML(){
 if(!st.records.length)return'<h3>记录对比</h3><p>点“记录一组”把当前的 Q、W、ΔU、T、V 存下来（最多 6 条）。走完一条路径记录，再点“重置”、换一条路径走到相近温度再记录，就能验证：殊途同归时 ΔU 相同，但 Q、W 的分配可以完全不同。</p>';
 let h='<h3>记录对比</h3>';
 st.records.forEach((r,i)=>{h+=`<span class="tfRec"><b>第 ${i+1} 条</b>：T=${r.T.toFixed(1)} K，V=${r.V.toFixed(0)} mL，Q=${sgnJ(r.Q)} J，W=${sgnJ(r.W)} J，ΔU=${sgnJ(r.dU)} J</span>`});
 if(st.records.length>=2){
  const a=st.records[st.records.length-2],b=st.records[st.records.length-1];
  const sameT=Math.abs(a.T-b.T)<10,sameU=Math.abs(a.dU-b.dU)<2;
  h+=`<p><b>对比：</b>${sameT?(sameU?`两条路径到达相近温度（${a.T.toFixed(0)} K 与 ${b.T.toFixed(0)} K），ΔU 几乎相同（${sgnJ(a.dU)} 与 ${sgnJ(b.dU)} J）——殊途同归；但 Q、W 的分配不同：状态量只看结果，过程量看路径。`:`温度相近但 ΔU 有差（${sgnJ(a.dU)} 与 ${sgnJ(b.dU)} J），多半是温度还没完全稳定或路径差别较大，再等等或再记录一次。`):`两条记录温度相差 ${Math.abs(a.T-b.T).toFixed(0)} K，ΔU 自然不同（${sgnJ(a.dU)} 与 ${sgnJ(b.dU)} J）——ΔU 是状态量，先对齐温度再比。`}</p>`;
 }
 return h;
}
function render(){
 const T=st.T,U=dU(),tK=TsK(),heat=st.mode==='heat';
 const gy=gasY(),py=pistonY();
 let s=xt(340,24,heat?'换热模式：气体与恒温热源交换热量，活塞仍可改变体积':'绝热模式：不换热（Q=0），只用活塞改变体积做功','th');
 /* 气缸 */
 s+=`<rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="8" fill="#e0f2fe" stroke="${heat?BROWN:GRAY}" stroke-width="${heat?4:2.2}" data-tip="${esc(heat?'气缸与恒温热源接触：允许传热；活塞仍可压缩或膨胀气体（做功）。':'厚壁绝热容器：气体与外界不交换热量，Q 恒为 0。')}"/>`;
 s+=`<rect x="${CX+4}" y="${gy+4}" width="${CW-8}" height="${GASBOT-6-gy}" fill="${BLUE}" opacity=".13" data-tip="${esc('被封闭的一定质量气体（研究对象）。')}"/>`;
 s+=molecules();
 s+=`<rect x="${CX+2}" y="${py}" width="${CW-4}" height="13" rx="4" fill="${ORANGE}" opacity=".92" stroke="var(--surface)" stroke-width="1" data-tip="${esc('活塞：按住上下拖动改变体积——外界对气体做功（压缩为正、膨胀为负）。')}"/>`;
 s+=`<rect id="tfPiston" x="${CX}" y="${py-20}" width="${CW}" height="46" fill="${ORANGE}" opacity="0" data-tip="${esc('活塞：按住上下拖动改变体积；压缩时外界对气体做功 W>0，膨胀时气体对外做功 W<0。')}"/>`;
 /* 温度计 */
 const tH=clampNum((T-200)/300,0,1)*186;
 s+=`<rect x="56" y="104" width="15" height="196" rx="7.5" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.6" data-tip="${esc('温度计：红柱高度表示温度高低（示意，非精确刻度）。')}"/>`;
 s+=`<rect x="59.5" y="${300-tH}" width="8" height="${tH+4}" fill="${RED}" opacity=".85"/>`;
 s+=`<circle cx="63.5" cy="306" r="9" fill="${RED}" opacity=".85"/>`;
 s+=xt(63.5,95,'T','tiny','middle','温度计：红色表示温度。')+xt(63.5,321,T.toFixed(0)+' K','tiny','middle','热力学温度；摄氏温度 = K − 273.15。');
 /* 状态标签 */
 s+=xt(225,80,'V = '+st.V.toFixed(0)+' mL','tm','start','体积：拖动活塞或用滑块改变；体积变化就是做功。');
 s+=xt(225,98,'T = '+T.toFixed(1)+' K','tm','start','热力学温度，一切比例计算都用 K。');
 s+=xt(225,116,'p ≈ '+pres().toFixed(2)+'×10⁵ Pa','tm','start','压强按 pV/T＝常量估算（教学模型）。');
 s+=xt(225,136,'t = '+tC().toFixed(1)+' ℃','tm','start','摄氏温度 = K − 273.15。');
 /* 底部：绝热说明 或 热源+热流 */
 if(!heat){
  s+=xt(155,352,'绝热：不吸热、不放热（Q＝0）','tm','middle','厚壁绝热容器：气体与外界不交换热量。');
 }else{
  const heating=tK>T+1.5,cooling=tK<T-1.5;
  s+=flame(155,398,.72,heating?ORANGE:(cooling?CYAN:GRAY));
  s+=xt(155,412,'t_s = '+st.Ts+' ℃','tm','middle','恒温热源温度；气体温度逐渐向它靠近。');
  const ac=heating?ORANGE:(cooling?BLUE:GRAY);
  for(const fx of[128,150,172]){
   if(heating)s+=`<path d="M${fx} 360 q 4 -5.5 0 -11 q -4 -5.5 0 -11" fill="none" stroke="${ac}" stroke-width="2.4" stroke-linecap="round"/>`+xh(fx,338,-Math.PI/2,ac,5.5);
   else if(cooling)s+=`<path d="M${fx} 338 q 4 5.5 0 11 q -4 5.5 0 11" fill="none" stroke="${ac}" stroke-width="2.4" stroke-linecap="round"/>`+xh(fx,360,Math.PI/2,ac,5.5);
  }
  const qLabel=heating?'Q>0 吸热':(cooling?'Q<0 放热':'≈0 无净传递');
  s+=xt(195,344,qLabel,'tiny','start',heating?'热流方向：从热源流向气体——热总是从高温处传向低温处。':cooling?'热流方向：从气体流向热源——热总是从高温处传向低温处。':'两边温度相同，宏观上不再有热量传递（动态平衡）。');
 }
 /* 右上：公式卡 */
 s+=`<rect x="335" y="56" width="330" height="66" rx="12" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.6"/>`;
 s+=xt(500,76,'ΔU ＝ Q ＋ W','th','middle','热力学第一定律：内能变化量＝传递的热量＋外界对系统做的功。');
 s+=xt(500,102,'Q 吸热为正 · W 外界做功为正 · ΔU 内能增加为正','tiny','middle','符号约定：每个量都以“对系统有利”为正。');
 /* 右中：三量实时值（颜色与导览一致：Q 橙、W 蓝、ΔU 红） */
 s+=`<rect x="335" y="132" width="330" height="96" rx="12" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.4"/>`;
 s+=`<text class="tm" x="500" y="156" text-anchor="middle" dominant-baseline="central" fill="${ORANGE}">Q = ${sgnJ(st.Q)} J</text>`;
 s+=`<text class="tm" x="500" y="180" text-anchor="middle" dominant-baseline="central" fill="${BLUE}">W = ${sgnJ(st.W)} J</text>`;
 s+=`<text class="th" x="500" y="206" text-anchor="middle" dominant-baseline="central" fill="${RED}">ΔU = ${sgnJ(U)} J</text>`;
 s+=xt(500,222,'校验：Q + W − ΔU ≈ 0','tiny','middle','三者严格满足 ΔU＝Q＋W，这是热力学第一定律的账本。');
 /* 右下：T–V 图 */
 s+=graphTV();
 scene.innerHTML=s;
 /* 读数 */
 readout.innerHTML=
  metric('温度 T',T.toFixed(1)+' K','热力学温度；摄氏温度 = K − 273.15。')+
  metric('体积 V',st.V.toFixed(0)+' mL','改变体积就是做功：压缩 W>0、膨胀 W<0。')+
  metric('净热量 Q（系统吸热）',sgnJ(st.Q)+' J',heat?'换热模式下逐步累加：吸热为正、放热为负。':'绝热模式下不与热源换热，Q 保持当前值不再累加（读数自重置起累计）。')+
  metric('净功 W（外界对系统）',sgnJ(st.W)+' J','体积变化累加：压缩外界对系统做功为正、膨胀为负。')+
  metric('内能变化 ΔU',sgnJ(U)+' J','ΔU＝Q＋W，严格成立；内能增加为正。')+
  metric('恒等式校验',(st.Q+st.W-U).toFixed(4)+' J','应为 0——热力学第一定律的账本始终平衡。')+
  (heat?metric('热源 t_s',st.Ts+' ℃ ≈ '+tK.toFixed(0)+' K','恒温源温度；热量总从高温处传向低温处。'):'');
 panel.innerHTML='<h3>ΔU＝Q＋W：一笔能量账</h3><p>三个量都是“账”：Q 和 W 是两笔进出账，ΔU 是内能这个“账户余额”的变化。符号约定和导览一致：Q 以系统吸热为正（放热为负），W 以外界对系统做功为正（系统对外做功为负），ΔU 以内能增加为正。绝热模式下 Q 恒为 0，ΔU＝W——这就是上一节的结论；换热模式下活塞仍可做功，Q、W 同时非零时 ΔU 是两者的代数和。注意 ΔU 的符号由 Q＋W 决定：压缩（W>0）但向冷源放热（Q<0）时，内能可能增加也可能减少，看代数和。理想气体内能只与温度有关，所以同一温度必有同一 ΔU——无论走的是纯加热还是压缩路径，这就是“殊途同归”。读数从点“重置”起累计。</p>';
 cmp.innerHTML=cmpHTML();
}
function setV(v){
 v=clampNum(+v,VMIN,VMAX);
 const old=st.V;
 if(Math.abs(v-old)<1e-9){st.V=v;return}
 const vm=(old+v)/2,pMid=P0*(V0/vm)*(st.T/T0);/* Pa；V0/vm 与 st.V 同单位约去 */
 const dW=-pMid*(v-old)*1e-6;/* J：W=−∫p dV，压缩 dV<0 → W>0 */
 st.W+=dW;st.T+=dW/CV;st.V=v;
 sync();
}
function setMode(m){
 if(m===st.mode)return;
 st.mode=m;
 sync();
}
function resetAll(){st.T=T0;st.V=V0;st.Q=0;st.W=0;st.records=[];st.mode='adiabatic';st.Ts=20;sync()}
function sync(){
 $('tfOV').textContent=st.V.toFixed(0)+' mL';
 $('tfOTs').textContent=st.Ts+' ℃';
 $('tfV').value=Math.round(st.V);
 $('tfTs').value=st.Ts;
 $('tfTs').disabled=st.mode!=='heat';
 document.querySelectorAll('[data-tfmode]').forEach(b=>b.classList.toggle('on',b.dataset.tfmode===st.mode));
 $('tfTsBox').classList.toggle('hidden',st.mode!=='heat');
 render();
}
/* 换热：温度按指数规律向热源温度靠近（τ≈3s 教学节奏），dQ=Cv·dT */
setInterval(()=>{
 if(st.mode!=='heat')return;
 const tk=TsK(),dt=.08,k=1-Math.exp(-dt/3);
 const dT=(tk-st.T)*k;
 st.T+=dT;st.Q+=CV*dT;
 render();
},80);
/* 活塞拖动 */
let dragging=false,grabOff=0;
scene.parentElement.addEventListener('pointerdown',e=>{
 const t=e.target;
 if(t&&t.id==='tfPiston'){dragging=true;grabOff=svgY(e)-pistonY();e.preventDefault()}
});
window.addEventListener('pointermove',e=>{
 if(!dragging)return;
 const y=svgY(e)-grabOff;
 const gasHNow=GASBOT-(y+13);
 setV(VMIN+(gasHNow-20)/1.2);
});
window.addEventListener('pointerup',()=>{dragging=false});
$('tfV').addEventListener('input',()=>setV(+$('tfV').value));
$('tfTs').addEventListener('input',()=>{st.Ts=clampNum(+$('tfTs').value,-50,250);$('tfOTs').textContent=st.Ts+' ℃';sync()});
$('tfRecord').onclick=()=>{
 if(st.records.length>=6)return;
 st.records.push({T:st.T,V:st.V,Q:st.Q,W:st.W,dU:dU()});
 cmp.innerHTML=cmpHTML();
};
$('tfClear').onclick=()=>{st.records=[];cmp.innerHTML=cmpHTML()};
$('tfReset').onclick=resetAll;
document.querySelectorAll('[data-tfmode]').forEach(b=>b.onclick=()=>setMode(b.dataset.tfmode));
document.querySelectorAll('[data-tfpreset]').forEach(b=>b.onclick=()=>{
 const p=b.dataset.tfpreset;
 if(p==='heatup'){st.mode='heat';st.Ts=200;setV(200)}
 else if(p==='compress-cool'){st.mode='heat';st.Ts=-30;setV(140)}
 else if(p==='expand-heat'){st.mode='heat';st.Ts=220;setV(280)}
 else if(p==='adiabatic-half'){st.mode='adiabatic';setV(140)}
 sync();
});
sync();
window.thermoFirstData=function(){
 return{
  beats:BEATS.length,mode:st.mode,V:st.V,T:st.T,tCelsius:tC(),Ts:st.Ts,TsK:TsK(),
  Q:st.Q,W:st.W,dU:dU(),identityResidual:(st.Q+st.W-dU()),
  pressureApproxPa:pres()*1e5,cv:CV,
  signConvention:{Q:'系统吸热为正、放热为负',W:'外界对系统做功为正、对外做功为负',dU:'内能增加为正'},
  model:{idealGas:true,UproptoT:true,pVTconst:true,WminusIntPdV:true,heatExponentialApproach:true},
  records:st.records.map(r=>({T:r.T,V:r.V,Q:r.Q,W:r.W,dU:r.dU}))
 };
};
}

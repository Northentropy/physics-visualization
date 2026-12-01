/* 实验台：两个同频率简谐运动的振幅、周期、初相位和相位差。振子位置、曲线描点和读数使用同一个相位逐帧计算。 */
let sdTime=0,sdPlaying=true,sdLastTs=null;
const SDX_BLUE='#0284c7',SDX_ORANGE='#ea580c',SDX_GREEN='#059669',SDX_PURPLE='#7c3aed',SDX_GRAY='#64748b',SDX_RED='#dc2626';
function sdClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function sdMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function sdGcd(a,b){return b?sdGcd(b,a%b):a}
function sdPhaseText(deg,signed=true){
 if(deg===0)return'0';
 const n=Math.round(deg/15),g=sdGcd(Math.abs(n),12),num=Math.abs(n)/g,den=12/g;
 const sign=deg<0?'−':(signed?'+':'');
 const body=den===1?(num===1?'π':num+'π'):(num===1?'π/'+den:num+'π/'+den);
 const degSign=deg<0?'−':'';
 return sign+body+'（'+degSign+Math.abs(deg)+'°）';
}
function sdInputs(){
 return{
  A:+$('sdA').value,
  T:+$('sdT').value,
  phi1:+$('sdPhi').value*Math.PI/180,
  dphi:+$('sdDphi').value*Math.PI/180
 };
}
function sdSpringV(x,y1,y2,color=SDX_GRAY){
 const n=6,lead=12,len=Math.max(18,y2-y1-2*lead),pts=[[x,y1],[x,y1+lead]];
 for(let i=0;i<=56;i++){const q=i/56;pts.push([x+Math.sin(q*n*Math.PI*2)*10,y1+lead+len*q])}
 pts.push([x,y2-lead],[x,y2]);
 return `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-tip="轻质弹簧始终连接固定端和小球。"/>`;
}
function sdArrowV(x,y1,y2,color,label,tip){
 const len=Math.abs(y2-y1)||1,uy=(y2-y1)/len,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y1}" x2="${x}" y2="${by}" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/><path d="M${x} ${y2} L${x-5} ${by+6*uy} L${x+5} ${by+6*uy} Z" fill="${color}"/>${xText(x+12,y2,label,'tm','start',tip)}</g>`;
}
function sdCurve(gx,gy,gw,ampPx,T,phase,tEnd,span=8,n=420){
 const pts=[],start=Math.max(0,tEnd-span);
 if(tEnd<=start)return pts;
 for(let i=0;i<=n;i++){
  const tt=start+(tEnd-start)*i/n;
  const px=gx+gw*(tt-(tEnd-span))/span;
  pts.push([px,gy-ampPx*Math.sin(2*Math.PI*tt/T+phase)]);
 }
 return pts;
}
function sdPointsAttr(pts){return pts.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')}
function sdOutputs(){
 const{A,T}=sdInputs();
 $('sdOA').textContent=fmt(A,'cm');
 $('sdOT').textContent=fmt(T,'s');
 $('sdOPhi').textContent=sdPhaseText(+$('sdPhi').value);
 $('sdODphi').textContent=sdPhaseText(+$('sdDphi').value);
}
function sdRender(){
 if(!$('xscene'))return;
 const{A,T,phi1,dphi}=sdInputs(),phi2=phi1-dphi,omega=2*Math.PI/T,f=1/T;
 sdOutputs();
 const scale=4,cy=205,gx=305,gy=205,gw=345,span=8;
 const scanX=gx+gw;
 const x1=A*Math.sin(omega*sdTime+phi1),x2=A*Math.sin(omega*sdTime+phi2);
 const y1=cy-x1*scale,y2=cy-x2*scale,r=16;
 let g='';
 g+=xText(340,22,'两个同频率振子的相位比较','th','middle','蓝、橙两振子的振幅和周期相同，只改变初相位关系。');
 g+=xText(150,79,'振子运动','tm','middle','向上为位移正方向。');
 /* 两个竖直弹簧振子 */
 [[95,SDX_BLUE,'1 号',y1,x1],[205,SDX_ORANGE,'2 号',y2,x2]].forEach(([x,color,name,yb],idx)=>{
  g+=`<line x1="${x-45}" y1="52" x2="${x+45}" y2="52" stroke="${SDX_GRAY}" stroke-width="4" stroke-linecap="round" data-tip="固定支架。"/>`;
  for(let k=-2;k<=2;k++)g+=`<line x1="${x+k*17-6}" y1="52" x2="${x+k*17+6}" y2="39" stroke="${SDX_GRAY}" stroke-width="2.1" stroke-linecap="round"/>`;
  g+=sdSpringV(x,52,yb-r,color===SDX_BLUE?'#64748b':'#78716c');
  g+=`<line x1="${x-50}" y1="${cy}" x2="${x+50}" y2="${cy}" stroke="${color}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="${name}的平衡位置 O。"/>`;
  g+=`<circle cx="${x}" cy="${yb}" r="${r}" fill="${color}" stroke="var(--border-strong)" stroke-width="1.3" data-tip="${name}小球。它的竖直位置与右侧同色描图点严格同步。"/>`;
  g+=xText(x,yb,idx?'2':'1','tm','middle',name+'小球。');
  g+=xText(x,350,name,'tm','middle',idx?'x₂ = A sin(ωt+φ₂)':'x₁ = A sin(ωt+φ₁)');
 });
 g+=sdArrowV(260,260,165,SDX_GREEN,'+x','规定向上为位移正方向。');
 g+=xText(95,374,'x₁ = A sin(ωt+φ₁)','tiny','middle','1 号振动表达式。');
 g+=xText(205,374,'x₂ = A sin(ωt+φ₂)','tiny','middle','2 号振动表达式。');
 /* x-t 图像 */
 g+=xText(gx+gw/2,49,'x-t 图像 · 8 s 滚动记录','tm','middle','横轴是时间，纵轴是相对平衡位置的位移；右端是当前时刻，窗口滚动记录刚过去的 8 s。');
 g+=`<rect x="${gx-28}" y="76" width="${gw+48}" height="275" rx="12" fill="var(--surface1)" opacity=".32"/>`;
 g+=`<line x1="${gx}" y1="${gy}" x2="${gx+gw}" y2="${gy}" stroke="${SDX_GRAY}" stroke-width="2" data-tip="横轴是时间 t；右端是当前时刻，窗口长度为 8 s。"/>`;
 g+=`<path d="M${gx+gw} ${gy} L${gx+gw-8} ${gy-5} L${gx+gw-8} ${gy+5} Z" fill="${SDX_GRAY}"/>`;
 g+=`<line x1="${gx}" y1="${gy+82}" x2="${gx}" y2="${gy-82}" stroke="${SDX_GRAY}" stroke-width="2" data-tip="纵轴是位移 x，向上为正。"/>`;
 g+=`<path d="M${gx} ${gy-82} L${gx-5} ${gy-74} L${gx+5} ${gy-74} Z" fill="${SDX_GRAY}"/>`;
 g+=xText(gx+gw-5,gy+22,'t','tm','end','横轴：时间。');
 g+=xText(gx-17,gy-72,'x','tm','middle','纵轴：位移。');
 const ampPx=A*scale;
 g+=`<line x1="${gx}" y1="${gy-ampPx}" x2="${gx+gw}" y2="${gy-ampPx}" stroke="${SDX_PURPLE}" stroke-width="1.3" stroke-dasharray="4 6" opacity=".65" data-tip="紫色虚线标出 +A。"/>`;
 g+=`<line x1="${gx}" y1="${gy+ampPx}" x2="${gx+gw}" y2="${gy+ampPx}" stroke="${SDX_PURPLE}" stroke-width="1.3" stroke-dasharray="4 6" opacity=".65" data-tip="紫色虚线标出 −A。"/>`;
 g+=xText(gx+8,gy-ampPx-11,'+A','tiny','start','正向最大位移。');
 g+=xText(gx+8,gy+ampPx+13,'−A','tiny','start','负向最大位移。');
 const p1=sdCurve(gx,gy,gw,ampPx,T,phi1,sdTime,span),p2=sdCurve(gx,gy,gw,ampPx,T,phi2,sdTime,span);
 if(p1.length)g+=`<polyline points="${sdPointsAttr(p1)}" fill="none" stroke="${SDX_BLUE}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" data-tip="蓝色曲线：x₁=A sin(ωt+φ₁)。"/>`;
 if(p2.length)g+=`<polyline points="${sdPointsAttr(p2)}" fill="none" stroke="${SDX_ORANGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-tip="橙色曲线：x₂=A sin(ωt+φ₂)。同相时它叠在蓝色曲线上。"/>`;
 g+=`<line x1="${scanX}" y1="82" x2="${scanX}" y2="342" stroke="${SDX_GREEN}" stroke-width="1.8" stroke-dasharray="5 5" data-tip="绿色竖线固定在右端，表示当前时刻；曲线是刚过去的 8 s 滚动记录。"/>`;
 const dotY1=gy-x1*scale,dotY2=gy-x2*scale;
 g+=`<line x1="111" y1="${y1}" x2="${scanX}" y2="${dotY1}" stroke="${SDX_BLUE}" stroke-width="1.5" stroke-dasharray="5 6" opacity=".72" data-tip="同色水平虚线检查：1 号小球和描图点纵坐标相同。"/>`;
 g+=`<line x1="221" y1="${y2}" x2="${scanX}" y2="${dotY2}" stroke="${SDX_ORANGE}" stroke-width="1.5" stroke-dasharray="5 6" opacity=".72" data-tip="同色水平虚线检查：2 号小球和描图点纵坐标相同。"/>`;
 g+=`<circle cx="${scanX}" cy="${dotY1}" r="7" fill="${SDX_BLUE}" data-tip="1 号当前时刻的描图点，纵坐标与蓝球严格一致。"/>`;
 g+=`<circle cx="${scanX}" cy="${dotY2}" r="4.8" fill="${SDX_ORANGE}" data-tip="2 号当前时刻的描图点，纵坐标与橙球严格一致；同相时橙点叠在蓝点上。"/>`;
 g+=xText(scanX,92,'现在','tiny','middle','当前时刻。');
 /* 周期标记 */
 const periodW=gw*T/span;
 g+=`<line x1="${gx+gw-periodW}" y1="333" x2="${gx+gw}" y2="333" stroke="${SDX_GREEN}" stroke-width="3" data-tip="绿色横线的长度等于一个周期 T 在 8 s 滚动时间窗中的宽度。"/>`;
 g+=`<line x1="${gx+gw-periodW}" y1="328" x2="${gx+gw-periodW}" y2="338" stroke="${SDX_GREEN}" stroke-width="2"/><line x1="${gx+gw}" y1="328" x2="${gx+gw}" y2="338" stroke="${SDX_GREEN}" stroke-width="2"/>`;
 g+=xText(gx+gw-periodW/2,350,'T','tm','middle','一个周期在图中的宽度。');
 $('xscene').innerHTML=g;
 const deg=+$('sdDphi').value,absDeg=Math.abs(deg),lagT=absDeg/360*T;
 let relation='同相';
 if(absDeg===180)relation='反相';
 else if(deg>0)relation='1 号超前，2 号落后';
 else if(deg<0)relation='2 号超前，1 号落后';
 const phaseNow=((omega*sdTime+phi1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
 $('readout').innerHTML=[
  sdMetric('频率 f',fmt(f,'Hz'),'f=1/T。周期越小，频率越大。'),
  sdMetric('圆频率 ω',fmt(omega,'rad/s'),'ω=2π/T=2πf。'),
  sdMetric('1 号位移 x₁',fmt(x1,'cm'),'正号表示在平衡位置上方。'),
  sdMetric('2 号位移 x₂',fmt(x2,'cm'),'正号表示在平衡位置上方。'),
  sdMetric('相位关系',relation,'相位差按 Δφ=φ₁−φ₂ 定义。'),
  sdMetric('落后/超前的对应时间',fmt(lagT,'s'),'由 |Δφ|/2π·T 换算；相位有 2π 周期性。'),
  sdMetric('1 号当前相位',sdPhaseText(Math.round(phaseNow*12/Math.PI)%24*15,false),'按 π/12 分度显示一个周期内的代表相位；精确值由 ωt+φ₁ 连续变化。')
 ].join('');
}
function sdReset(){sdTime=0;sdRender()}
function sdSetPlaying(p){sdPlaying=p;$('sdPlay').textContent=p?'❚❚ 暂停':'▶ 继续';$('sdPlay').classList.toggle('on',p)}
function sdSet(vals){
 for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}
 sdReset();
}
function initExplorer(){
 ['sdA','sdT','sdPhi','sdDphi'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',sdReset)});
 $('sdPlay').onclick=()=>sdSetPlaying(!sdPlaying);
 $('sdReset').onclick=sdReset;
 $('sdSame').onclick=()=>sdSet({sdDphi:0});
 $('sdQuarter').onclick=()=>sdSet({sdPhi:0,sdDphi:90});
 $('sdOpposite').onclick=()=>sdSet({sdPhi:0,sdDphi:180});
 $('sdExample').onclick=()=>sdSet({sdA:10,sdT:1,sdPhi:90,sdDphi:0});
 sdRender();
 const loop=ts=>{if(sdLastTs==null)sdLastTs=ts;const dt=sdClampN((ts-sdLastTs)/1000,0,.05);sdLastTs=ts;if(sdPlaying&&!document.hidden)sdTime+=dt;sdRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

/* 实验台：先东后西的直线运动，实时比较位置、位移和路程。 */
let xplaying=false,xlastTs=null;
const XSCALE=4,XPIX=x=>340+XSCALE*x,XSPEED=5;
function signedM(v){return (v>0?'+':'')+fmt(v,'m')}
function xArrow(x1,y1,x2,y2,color,width,tipText){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);
 if(l<2)return'';
 const ux=dx/l,uy=dy/l,ah=11,aw=6,bx=x2-ux*ah,by=y2-uy*ah,px=-uy,py=ux;
 return `<g data-tip="${esc(tipText)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${color}"/></g>`;
}
function motionState(){
 const x0=+$('inX0').value,d1=+$('inD1').value,d2=+$('inD2').value,p=+$('inProg').value/100;
 const totalD=d1+d2,T=totalD/XSPEED,t=T*p;
 let x=x0,phase='stop';
 if(totalD===0){x=x0}
 else if(t<=d1/XSPEED){x=x0+XSPEED*t;phase=t>0?'out':'stop'}
 else{x=x0+d1-XSPEED*(t-d1/XSPEED);phase='back'}
 return{x0,d1,d2,p,totalD,T,t,x,phase,dist:XSPEED*t,dx:x-x0};
}
function renderExplorer(){
 const m=motionState();
 $('ox0').textContent=fmt(m.x0,'m');$('od1').textContent=fmt(m.d1,'m');$('od2').textContent=fmt(m.d2,'m');$('opg').textContent=Math.round(m.p*100)+'%';
 let g='';
 g+=xText(340,22,'向东为 x 轴正方向 · 恒定速率 5 m/s（示意）','th','正方向是人为规定的；这里取向东为正。');
 g+=`<line x1="30" y1="68" x2="66" y2="68" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/>`;
 g+=xText(112,72,'向西返回','ts','start','紫色线表示向西走过的路程。');
 g+=`<line x1="30" y1="120" x2="66" y2="120" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>`;
 g+=xText(112,124,'向东出发','ts','start','橙色线表示向东走过的路程。');
 const xEnd1=m.x0+m.d1,xFinal=m.x0+m.d1-m.d2;
 if(m.d1>0)g+=`<line x1="${XPIX(m.x0)}" y1="118" x2="${XPIX(xEnd1)}" y2="118" stroke="#d97706" stroke-width="5" opacity=".18" stroke-linecap="round" data-tip="橙色淡线是计划向东走的全程。"/>`;
 if(m.d2>0)g+=`<line x1="${XPIX(xEnd1)}" y1="78" x2="${XPIX(xFinal)}" y2="78" stroke="#7c3aed" stroke-width="5" opacity=".18" stroke-linecap="round" data-tip="紫色淡线是计划向西走的全程。"/>`;
 if(m.phase==='out'){
  const xx=XPIX(m.x);if(Math.abs(xx-XPIX(m.x0))>2)g+=xArrow(XPIX(m.x0),118,xx,118,'#d97706',6,'橙色实线是小车已经向东走过的路程。');
 }else if(m.phase==='back'){
  if(m.d1>0)g+=xArrow(XPIX(m.x0),118,XPIX(xEnd1),118,'#d97706',6,'橙色实线是小车已经向东走过的路程。');
  const backStart=XPIX(xEnd1),xx=XPIX(m.x);if(Math.abs(backStart-xx)>2)g+=xArrow(backStart,78,xx,78,'#7c3aed',6,'紫色实线是小车已经向西走过的路程。');
 }
 /* 坐标轴 */
 g+=`<g data-tip="一维坐标轴。原点在 0 m，向右为东、为正方向。"><line x1="82" y1="178" x2="588" y2="178" stroke="var(--text2)" stroke-width="2"/><path d="M598 178L586 173L586 183Z" fill="var(--text2)"/>${xText(610,178,'x/m','ts','start')}</g>`;
 for(let v=-60;v<=60;v+=20){const xx=XPIX(v);g+=`<line x1="${xx}" y1="172" x2="${xx}" y2="184" stroke="var(--text2)" stroke-width="1.5"/>${xText(xx,204,String(v),'ts')}`}
 g+=xText(XPIX(0),226,'O','tm','坐标原点。');
 /* 起点、终点提示和当前小车 */
 g+=`<circle cx="${XPIX(m.x0)}" cy="178" r="9" fill="var(--surface)" stroke="#059669" stroke-width="3" data-tip="空心圈表示初位置 x₀。"/>`;
 if(m.d1+m.d2>0&&m.p<.999)g+=`<circle cx="${XPIX(xFinal)}" cy="178" r="7" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="3 3" data-tip="虚线圈表示按当前设置最终会到达的位置。"/>`;
 g+=`<g data-tip="蓝色小车表示当前位置。"><rect x="${XPIX(m.x)-18}" y="151" width="36" height="22" rx="6" fill="#0284c7"/><circle cx="${XPIX(m.x)-9}" cy="176" r="5" fill="var(--surface)" stroke="#0284c7" stroke-width="2"/><circle cx="${XPIX(m.x)+9}" cy="176" r="5" fill="var(--surface)" stroke="#0284c7" stroke-width="2"/></g>`;
 g+=xText(XPIX(m.x),143,'小车','ts');
 /* 位移矢量 */
 if(Math.abs(m.dx)>.01){
  g+=xArrow(XPIX(m.x0),252,XPIX(m.x),252,'#dc2626',5,'红色箭头表示位移：从初位置指向当前位置。正负号由方向决定。');
  g+=xText((XPIX(m.x0)+XPIX(m.x))/2,278,'位移 Δx = '+signedM(m.dx),'tm','Δx=x−x₀；正负号表示方向，不表示大小。');
 }else{
  g+=`<circle cx="${XPIX(m.x0)}" cy="252" r="7" fill="#dc2626" data-tip="当前位置与初位置相同，位移为 0。"/>`;
  g+=xText(XPIX(m.x0)+58,278,'位移 Δx = 0 m','tm','初、末位置相同，位移为 0；路程不一定为 0。');
 }
 $('xscene').innerHTML=g;
 const same=Math.abs(m.dist-Math.abs(m.dx))<1e-9;
 const relation=m.dist===0?'尚未运动':same?'位移大小 = 路程':'位移大小 < 路程';
 const direction=m.dx>0?'向东':m.dx<0?'向西':'无方向';
 const cards=[
  ['时刻 t',fmt(m.t,'s'),'从运动开始计时的时间轴读数。'],
  ['位置坐标 x',fmt(m.x,'m'),'当前位置在坐标轴上的读数。'],
  ['位移 Δx',signedM(m.dx),'Δx=x−x₀；正负号表示方向，现在方向：'+direction+'。'],
  ['位移大小 |Δx|',fmt(Math.abs(m.dx),'m'),'位移的大小是绝对值，不带正负号。'],
  ['路程 s',fmt(m.dist,'m'),'已经走过的轨迹总长度，只有大小。'],
  ['当前关系',relation,'单向直线运动时二者相等；发生折返后，路程大于位移大小。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function setPreset(name){
 if(name==='one'){$('inD1').value=30;$('inD2').value=0}
 else if(name==='home'){$('inD1').value=30;$('inD2').value=30}
 else{$('inD1').value=30;$('inD2').value=10}
 $('inX0').value=0;$('inProg').value=100;xplaying=false;$('xplay').textContent='▶ 播放运动';renderExplorer();
}
function initExplorer(){
 ['inX0','inD1','inD2','inProg'].forEach(id=>$(id).addEventListener('input',()=>{xplaying=false;$('xplay').textContent='▶ 播放运动';[...$('xpreset').children].forEach(x=>x.classList.remove('on'));renderExplorer()}));
 $('xpreset').onclick=e=>{const b=e.target.closest('[data-preset]');if(!b)return;[...$('xpreset').children].forEach(x=>x.classList.toggle('on',x===b));setPreset(b.dataset.preset)};
 $('xreset').onclick=()=>{xplaying=false;$('xplay').textContent='▶ 播放运动';$('inProg').value=0;renderExplorer()};
 $('xplay').onclick=()=>{if(+$('inProg').value>=100)$('inProg').value=0;xplaying=!xplaying;$('xplay').textContent=xplaying?'❚❚ 暂停':'▶ 播放运动'};
 renderExplorer();
 const loop=ts=>{if(xlastTs==null)xlastTs=ts;const dt=Math.min(.05,(ts-xlastTs)/1000);xlastTs=ts;if(xplaying&&!document.hidden){let v=+$('inProg').value+dt*100/6;if(v>=100){v=100;xplaying=false;$('xplay').textContent='▶ 播放运动'}$('inProg').value=Math.round(v);renderExplorer()}requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

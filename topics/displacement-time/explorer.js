/* 实验台：v-t 面积分解与小车位移联动 */
let xpPlaying=false,xpLastTs=0,xpView='decomp';
const XP={gx0:72,gx1:430,tmax:6,roadY:277,origin:340,half:245};

function xpNum(id){return +$(id).value}
function xpFmtSigned(v,unit){const s=xf(v);return (v>0?'+':'')+s+' '+unit}
function xpPoly(points,fill,op,tip,stroke){
 return`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${stroke||fill}" stroke-width="1.4" stroke-linejoin="round" data-tip="${esc(tip)}"/>`;
}
function xpCar(cx,cy,dir){
 const d=dir<0?-1:1;
 return`<g transform="translate(${cx} ${cy}) scale(${d} 1)" data-tip="小车的位置由位移公式实时计算；车的大小和道路长度只是示意。"><path d="M-27 3 L-22 -10 L-5 -15 L17 -12 L27 -2 L26 9 L-25 9 Z" fill="#0284c7" stroke="rgba(0,0,0,.18)"/><path d="M-13 -10 L-4 -13 L8 -11 L14 -3 L-16 -3 Z" fill="rgba(255,255,255,.42)"/><circle cx="-15" cy="10" r="5.5" fill="#334155"/><circle cx="15" cy="10" r="5.5" fill="#334155"/><circle cx="-15" cy="10" r="2.2" fill="#cbd5e1"/><circle cx="15" cy="10" r="2.2" fill="#cbd5e1"/></g>`;
}
function xpIntegral(v0,a,ta,tb){return v0*(tb-ta)+.5*a*(tb*tb-ta*ta)}
function xpScale(v0,a){
 const val=t=>v0*t+.5*a*t*t;
 const cand=[0,val(6)];
 if(Math.abs(a)>1e-9){const tc=-v0/a;if(tc>0&&tc<6)cand.push(val(tc))}
 const mx=Math.max(2,...cand.map(Math.abs));
 return Math.min(22,XP.half/mx);
}
function xpRender(){
 const v0=xpNum('inV0'),a=xpNum('inA'),tt=xpNum('inT');
 $('ov0').textContent=fmt(v0,'m/s');$('oa').textContent=fmt(a,'m/s²');$('ot').textContent=fmt(tt,'s');
 const vend=v0+a*tt,rect=v0*tt,tri=.5*a*tt*tt,disp=rect+tri;
 const tcrit=Math.abs(a)>1e-9?-v0/a:null,crossing=tcrit!==null&&tcrit>1e-9&&tcrit<tt-1e-9,forceReal=crossing||rect*tri<0,view=forceReal?'real':xpView;
 if($('avdecomp')){$('avdecomp').classList.toggle('on',view==='decomp');$('avreal').classList.toggle('on',view==='real');$('avdecomp').disabled=forceReal}
 const vend6=v0+a*6,vmin=Math.min(0,v0,vend6),vmax=Math.max(0,v0,vend6),vspan=Math.max(1,vmax-vmin),vsy=Math.min(8,145/vspan),vmid=(vmin+vmax)/2,gy0=102.5+vmid*vsy;
 const sx=(XP.gx1-XP.gx0)/XP.tmax,px=t=>XP.gx0+t*sx,py=v=>gy0-v*vsy;
 let g='';
 /* 标题与坐标系 */
 g+=xText(72,17,'v-t 图像：图线与时间轴围成的带符号面积','th','start','横轴是时间，纵轴是速度。v-t 图下方面积表示位移，不直接表示路程。');
 g+=`<line x1="${XP.gx0}" y1="16" x2="${XP.gx0}" y2="184" stroke="var(--border-emph)" stroke-width="1.6" data-tip="纵轴表示速度 v，向上为正。"/>`;
 g+=`<line x1="${XP.gx0}" y1="${gy0}" x2="${XP.gx1+14}" y2="${gy0}" stroke="var(--border-emph)" stroke-width="1.8" data-tip="这条水平线同时是时间轴和 v=0 的线。"/>`;
 g+=`<path d="M${XP.gx1+18} ${gy0} L${XP.gx1+7} ${gy0-5} L${XP.gx1+7} ${gy0+5} Z" fill="var(--border-emph)"/>`;
 g+=xText(54,18,'v','ts','middle','速度 v，单位 m/s。');
 g+=xText(XP.gx1+14,gy0-14,'t','ts','middle','时间 t，单位 s。');
 const tlabY=vmin<-1e-9?196:Math.min(196,gy0+18);
 for(let k=0;k<=6;k++){const xx=px(k);
  g+=`<line x1="${xx}" y1="${gy0-4}" x2="${xx}" y2="${gy0+4}" stroke="var(--border-emph)" stroke-width="1.2" data-tip="时间刻度，相邻刻度相差 1 s。"/>`;
  g+=xText(xx,tlabY,String(k),'tiny','middle','时间刻度，单位 s。');
 }
 const vstep=vspan<=18?5:vspan<=45?10:20;
 for(let q=Math.ceil(vmin/vstep);q<=Math.floor(vmax/vstep);q++){const vv=q*vstep;if(Math.abs(vv)<1e-9)continue;const yy=py(vv);
  if(yy>18&&yy<184){g+=`<line x1="${XP.gx0-5}" y1="${yy}" x2="${XP.gx0+5}" y2="${yy}" stroke="var(--border-emph)" stroke-width="1.1"/>`;g+=xText(XP.gx0-15,yy,String(vv),'tiny','middle','速度刻度，单位 m/s。')}}
 g+=xText(XP.gx0-15,gy0,'0','tiny','middle','v=0 的时间轴。');
 /* 面积显示：分解视图或真实带符号面积 */
 const xA=px(0),xB=px(tt),y0=py(0),yv0=py(v0),yvt=py(vend);
 let posArea=0,negArea=0;
 const addRealSeg=(ta,tb)=>{
  if(tb-ta<1e-9)return '';
  const area=xpIntegral(v0,a,ta,tb);
  if(area>=0)posArea+=area;else negArea+=area;
  const va=v0+a*ta,vb=v0+a*tb;
  if(Math.abs(va)<1e-9&&Math.abs(vb)<1e-9)return '';
  const positive=(va+vb)/2>=0;
  const xa=px(ta),xb=px(tb),ya=py(va),yb=py(vb);
  let out=xpPoly([[xa,y0],[xb,y0],[xb,yb],[xa,ya]],positive?'#059669':'#dc2626',.28,positive?`绿色是时间轴上方的真实正面积，本段贡献 ${fmt(area,'m')}。`:`红色是时间轴下方的真实负面积，本段贡献 ${fmt(area,'m')}；负号表示位移方向与正方向相反。`,positive?'#059669':'#dc2626');
  const tm=(ta+tb)/2,ym=(y0+py(v0+a*tm))/2;
  if((xb-xa)>55&&Math.abs(py(v0+a*tm)-y0)>20)out+=xText((xa+xb)/2,ym,(area>=0?'+':'')+xf(area)+' m','tiny','middle','这一段真实带符号面积的数值。');
  return out;
 };
 if(tt>0){
  if(view==='decomp'){
   g+=xpPoly([[xA,y0],[xB,y0],[xB,yv0],[xA,yv0]],'#0284c7',.28,`蓝色矩形对应 v₀t。当前 v₀t = ${fmt(rect,'m')}；若 v₀ 为负，这块面积也为负。`);
   g+=xpPoly([[xA,yv0],[xB,yv0],[xB,yvt]],'#d97706',.35,`橙色三角形对应 ½at²。当前 ½at² = ${fmt(tri,'m')}；若加速度为负，这项取负。`,'#d97706');
  }else if(crossing){
   g+=addRealSeg(0,tcrit)+addRealSeg(tcrit,tt);
   const xc=px(tcrit);
   g+=`<line x1="${xc}" y1="${y0-9}" x2="${xc}" y2="${y0+9}" stroke="#7c3aed" stroke-width="3" data-tip="紫色刻度是速度为 0 的时刻；正、负面积在这里分段。"/>`;
  }else g+=addRealSeg(0,tt);
 }
 if(view==='decomp'&&tt>1.1&&Math.abs(yv0-y0)>18)g+=xText((xA+xB)/2,(y0+yv0)/2,'矩形 v₀t','tiny','middle','蓝色矩形面积。');
 if(view==='decomp'&&tt>1.1&&Math.abs(yvt-yv0)>35)g+=xText(xB-28,(yv0+yvt)/2,'三角形','tiny','middle','橙色三角形面积，完整表达式是 ½at²。');
 /* v-t 图线与当前时刻 */
 const pts=[];for(let k=0;k<=48;k++){const tq=6*k/48;pts.push([px(tq),py(v0+a*tq)])}
 g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#0284c7" stroke-width="3" stroke-linecap="round" data-tip="蓝色直线是 v=v₀+at。斜率由加速度 a 决定。"/>`;
 if(tt>0){
  g+=`<line x1="${xB}" y1="${Math.min(184,Math.max(14,yvt))}" x2="${xB}" y2="${y0}" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4" data-tip="红色竖线标出当前时间 t。"/>`;
  g+=`<circle cx="${xB}" cy="${yvt}" r="5" fill="#dc2626" data-tip="红点表示 t 时刻的速度 v=v₀+at。"/>`;
 }
 /* 右侧图例与公式 */
 const lx=466;
 if(view==='decomp'){
  g+=xText(lx,22,'面积分解','th','start','位移公式把 v-t 图下的面积拆成矩形与三角形两部分。');
  g+=`<rect x="${lx}" y="39" width="22" height="14" fill="#0284c7" fill-opacity=".35" stroke="#0284c7" data-tip="矩形项。"/>`;
  g+=xText(lx+30,47,'矩形：v₀t','ts','start','若保持初速度不变，t 时间内的位移就是 v₀t。');
  g+=`<path d="M${lx} 75 L${lx+22} 75 L${lx+22} 58 Z" fill="#d97706" fill-opacity=".42" stroke="#d97706" data-tip="三角形项。"/>`;
  g+=xText(lx+30,69,'三角形：½at²','ts','start','速度随时间均匀改变，增加或减少的位移是 ½at²。');
 }else{
  g+=xText(lx,22,'真实带符号面积','th','start','直接显示 v-t 图线与时间轴围成的面积：轴上为正，轴下为负。');
  g+=`<rect x="${lx}" y="39" width="22" height="14" fill="#059669" fill-opacity=".35" stroke="#059669" data-tip="时间轴上方的面积。"/>`;
  g+=xText(lx+30,47,`正面积 ${xf(posArea)} m`,'ts','start','正面积表示沿正方向的位移贡献。');
  g+=`<rect x="${lx}" y="65" width="22" height="14" fill="#dc2626" fill-opacity=".35" stroke="#dc2626" data-tip="时间轴下方的面积。"/>`;
  g+=xText(lx+30,73,`负面积 ${xf(negArea)} m`,'ts','start','负面积表示与正方向相反的位移贡献。');
 }
 g+=xText(lx,105,'x = v₀t + ½at²','tm','start','匀变速直线运动的位移与时间关系式。');
 g+=xText(lx,130,`v = ${xf(vend)} m/s`,'ts','start','当前末速度。正负号表示方向。');
 g+=xText(lx,153,`x = ${xf(disp)} m`,'th','start','当前位移，等于带符号面积的代数和。');
 g+=xText(lx,179,'面积代数和 ↓','ts','start','图中面积的代数和，就是下路面上的小车位移。');
 if(forceReal)g+=xText(lx,201,'异号或穿零：已自动改用真实面积','tiny','start','为避免把代数修正项误认为真实正负面积，此时不使用矩形、三角形填充视图。');
 /* 道路与小车 */
 g+=xText(72,224,'小车在直线道路上的位置（向右为正）','th','start','道路比例尺会自动缩放，重点看方向和相对大小。');
 g+=`<line x1="70" y1="${XP.roadY}" x2="630" y2="${XP.roadY}" stroke="var(--border-emph)" stroke-width="2.2" data-tip="直线路面示意。"/>`;
 for(let k=0;k<=8;k++){const xx=70+k*70;g+=`<line x1="${xx}" y1="${XP.roadY-5}" x2="${xx}" y2="${XP.roadY+5}" stroke="var(--border-emph)" stroke-width="1.2"/>`}
 g+=`<line x1="${XP.origin}" y1="${XP.roadY-24}" x2="${XP.origin}" y2="${XP.roadY+18}" stroke="#059669" stroke-width="2.5" data-tip="绿色竖线是计时起点，位移从这里开始量。"/>`;
 g+=xText(XP.origin,XP.roadY+27,'起点','tiny','middle','计时开始时小车的位置。');
 g+=`<path d="M622 ${XP.roadY-18} L634 ${XP.roadY-12} L622 ${XP.roadY-6} Z" fill="#64748b" data-tip="向右为规定正方向。"/>`;
 g+=xText(590,XP.roadY-22,'向右为正','tiny','middle','正位移向右，负位移向左。');
 const sc=xpScale(v0,a),carx=XP.origin+disp*sc,dir=vend===0?(a>=0?1:-1):Math.sign(vend);
 if(Math.abs(disp)>.02){
  const x1=XP.origin,x2=carx;
  g+=`<line x1="${x1}" y1="${XP.roadY-35}" x2="${x2}" y2="${XP.roadY-35}" stroke="#7c3aed" stroke-width="3" data-tip="紫色箭头表示位移 x。它的长度按缩放后的道路比例绘制。"/>`;
  const ah=Math.sign(x2-x1)||1;
  g+=`<path d="M${x2} ${XP.roadY-35} L${x2-ah*9} ${XP.roadY-41} L${x2-ah*9} ${XP.roadY-29} Z" fill="#7c3aed"/>`;
  g+=xText((x1+x2)/2,XP.roadY-50,`x = ${xf(disp)} m`,'ts','middle','位移读数。');
 }
 g+=xpCar(carx,XP.roadY-14,dir);
 $('xscene').innerHTML=g;
 const cards=[
  ['时间 t',fmt(tt,'s'),'拖动时间滑杆或播放，观察面积逐步填满。'],
  ['末速度 v',xpFmtSigned(vend,'m/s'),'v=v₀+at。正负号表示相对规定正方向的方向。']
 ];
 if(view==='decomp'){
  cards.push(['矩形面积 v₀t',xpFmtSigned(rect,'m'),'初速度单独贡献的位移。']);
  cards.push(['三角形面积 ½at²',xpFmtSigned(tri,'m'),'加速度引起的额外位移；a 为负时这项为负。']);
 }else{
  cards.push(['正面积',xpFmtSigned(posArea,'m'),'时间轴上方的真实面积，贡献正位移。']);
  cards.push(['负面积',xpFmtSigned(negArea,'m'),'时间轴下方的真实面积，贡献负位移；没有下方区域时为 0。']);
 }
 cards.push(['位移 x = 面积和',xpFmtSigned(disp,'m'),'带符号面积的代数和，正好等于公式算出的位移。']);
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function xpSetPlaying(p){
 xpPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 播放';
 if(p){xpLastTs=0;requestAnimationFrame(xpLoop)}
}
function xpLoop(ts){
 if(!xpPlaying)return;
 if(!xpLastTs)xpLastTs=ts;
 const dt=Math.min(.05,(ts-xpLastTs)/1000);xpLastTs=ts;
 const el=$('inT');let nt=+el.value+dt*1.2;
 if(nt>=6){nt=6;xpPlaying=false;$('xplay').textContent='▶ 播放'}
 el.value=String(nt);xpRender();
 if(xpPlaying)requestAnimationFrame(xpLoop);
}
function initExplorer(){
 $('areamode').onclick=e=>{const b=e.target.closest('[data-xview]');if(!b||b.disabled)return;xpView=b.dataset.xview;xpRender()};
 ['inV0','inA','inT'].forEach(id=>$(id).addEventListener('input',xpRender));
 $('xplay').onclick=()=>xpSetPlaying(!xpPlaying);
 $('xreset').onclick=()=>{xpPlaying=false;xpView='decomp';$('xplay').textContent='▶ 播放';$('inV0').value=6;$('inA').value=1;$('inT').value=3;xpRender()};
 xpRender();
}

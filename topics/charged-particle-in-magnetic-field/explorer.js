/* 带电粒子在匀强磁场中的圆周运动实验台：逐帧按 r=mv/qB、T=2πm/qB 计算。 */
let cpbPlaying=true,cpbT=0,cpbLast=null,cpbQSign=1,cpbBDir='in';
const CPB_MP=1.67e-27,CPB_QE=1.6e-19;
const CPB_PX_CM=17,CPB_PX_M=1700;
const CPB_PX0=140,CPB_PY0=215;
const CPB_SLOW=1e7;
const CPB_PANEL={x:28,y:28,w:624,h:374};
function cpbSci(v,unit){
 if(!Number.isFinite(v))return'无定义';
 if(v===0)return'0 '+unit;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 const a=Math.abs(v);
 if(a>=.001&&a<10000)return xf(v)+' '+unit;
 const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
 return m.toFixed(2)+'×10'+sup(e)+' '+unit;
}
function cpbParams(){
 const q=+$('cpbQ').value,m=+$('cpbM').value,v=+$('cpbV').value,B=+$('cpbB').value;
 return{q,m,v,B};
}
function cpbCalc(){
 const{q,m,v,B}=cpbParams();
 const rM=(m*CPB_MP)*(v*1e5)/(q*CPB_QE*B);
 const rPx=rM*CPB_PX_M;
 const T=2*Math.PI*(m*CPB_MP)/(q*CPB_QE*B);
 const Td=T*CPB_SLOW;
 const bz=cpbBDir==='out'?1:-1;
 const fdir=-cpbQSign*bz;
 const F=q*CPB_QE*(v*1e5)*B;
 const omega=2*Math.PI/T;
 return{q,m,v,B,rM,rPx,T,Td,bz,fdir,F,omega,cm:rM*100};
}
function cpbData(){
 const c=cpbCalc();
 return{r:c.rM,rcm:c.cm,T:c.T,Td:c.Td,fdir:c.fdir,bz:c.bz,qsign:cpbQSign,omega:c.omega,F:c.F};
}
function cpbHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function cpbArrow(x1,y1,x2,y2,color,tip,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return`<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>${cpbHead(x2,y2,Math.atan2(dy,dx),color,7)}</g>`;
}
function cpbRender(dt){
 const c=cpbCalc();
 if(cpbPlaying)cpbT+=dt;
 const omD=2*Math.PI/c.Td;
 const ang=-c.fdir*Math.PI/2+c.fdir*omD*cpbT;
 const mx=c.rPx*Math.cos(ang),my=c.fdir*c.rPx+c.rPx*Math.sin(ang);
 const px=CPB_PX0+mx,py=CPB_PY0-my;
 const cx=CPB_PX0,cy=CPB_PY0-c.fdir*c.rPx;
 let g='';
 g+=`<rect x="${CPB_PANEL.x}" y="${CPB_PANEL.y}" width="${CPB_PANEL.w}" height="${CPB_PANEL.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="面板只是观察窗：匀强磁场充满全部空间、延伸到画面之外，粒子飞出观察窗时仍在磁场中做圆周运动。比例尺固定：1 cm = 17 px，不随参数缩放。"/>`;
 const out=c.bz>0;
 for(let gx=64;gx<=640;gx+=64)for(let gy=64;gy<=384;gy+=64){
  if(Math.hypot(gx-px,gy-py)<30||Math.hypot(gx-cx,gy-cy)<c.rPx+18)continue;
  if(gx<150&&gy>352)continue;
  g+=out?`<circle cx="${gx}" cy="${gy}" r="3.6" fill="#0891b2" opacity=".5"/>`:`<path d="M${gx-4.5} ${gy-4.5} L${gx+4.5} ${gy+4.5} M${gx+4.5} ${gy-4.5} L${gx-4.5} ${gy+4.5}" stroke="#0891b2" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>`;
 }
 g+=xText(CPB_PANEL.x+12,CPB_PANEL.y+18,(out?'⊙ B 垂直纸面向外':'⊗ B 垂直纸面向内')+'（磁场延伸到观察窗外）','ts','start','磁场方向由下方按钮切换；面板只是观察窗，磁场在画面外同样存在。');
 g+=`<g data-tip="比例尺：1 cm 对应 17 px，固定不变，不随参数自动缩放。"><line x1="${CPB_PANEL.x+16}" y1="${CPB_PANEL.y+CPB_PANEL.h-18}" x2="${CPB_PANEL.x+16+CPB_PX_CM}" y2="${CPB_PANEL.y+CPB_PANEL.h-18}" stroke="var(--border-strong)" stroke-width="3"/><line x1="${CPB_PANEL.x+16}" y1="${CPB_PANEL.y+CPB_PANEL.h-23}" x2="${CPB_PANEL.x+16}" y2="${CPB_PANEL.y+CPB_PANEL.h-13}" stroke="var(--border-strong)" stroke-width="2"/><line x1="${CPB_PANEL.x+16+CPB_PX_CM}" y1="${CPB_PANEL.y+CPB_PANEL.h-23}" x2="${CPB_PANEL.x+16+CPB_PX_CM}" y2="${CPB_PANEL.y+CPB_PANEL.h-13}" stroke="var(--border-strong)" stroke-width="2"/></g>`;
 g+=xText(CPB_PANEL.x+16+CPB_PX_CM+8,CPB_PANEL.y+CPB_PANEL.h-18,'1 cm','tiny','start','固定比例尺。');
 g+=`<circle cx="${cx}" cy="${cy}" r="${c.rPx}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6 5" data-tip="按 r=mv/qB 算出的完整圆周，半径严格等于读数乘以比例尺（1 cm = 17 px）。看不到的部分表示圆周超出观察窗，不是半径被缩小。"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="3" fill="#64748b" data-tip="圆心：在垂直于入射速度、沿受力方向距入射点 r 处。"/>`;
 g+=xText(cx,cy+c.fdir*0+ (c.rPx<26?26:0)+ (c.fdir>0?-14:20),'O','tiny','middle','圆心。');
 g+=cpbArrow(CPB_PX0,CPB_PY0,CPB_PX0+52,CPB_PY0,'#7c3aed','入射速度方向：水平向右。粒子每次都从这里出发。',2.6);
 g+=`<circle cx="${CPB_PX0}" cy="${CPB_PY0}" r="4.5" fill="none" stroke="#64748b" stroke-width="1.6" data-tip="入射点 P：粒子以水平向右的速度进入磁场。"/>`;
 g+=xText(CPB_PX0-8,CPB_PY0+20,'P','tiny','middle','入射点。');
 if(Math.hypot(px-cx,py-cy)>6){
  g+=`<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#94a3b8" stroke-width="1.6" data-tip="半径 r：从圆心到粒子。长度 = 读数 r × 17 px/cm。"/>`;
 }
 const vlen=30+36*(c.v-1)/9;
 const tvx=-Math.sin(ang)*c.fdir,tvy=Math.cos(ang)*c.fdir;
 g+=cpbArrow(px,py,px+vlen*tvx,py-vlen*tvy,'#7c3aed','速度 v：沿切线，箭头长度随速率增大。速率本身不变，方向一直在变。',3.4);
 const fx=cx-px,fy=cy-py,fl=Math.hypot(fx,fy);
 if(fl>2)g+=cpbArrow(px,py,px+38*fx/fl,py+38*fy/fl,'#ea580c','洛伦兹力 F=qvB：始终指向圆心，充当向心力。',3.6);
 const fill=cpbQSign<0?'#2563eb':'#dc2626',sign=cpbQSign<0?'−':'+';
 g+=`<g data-tip="${cpbQSign<0?'负电荷：旋向与正电荷相反。':'正电荷。'}"><circle cx="${px}" cy="${py}" r="15" fill="${fill}" opacity=".14"/><circle cx="${px}" cy="${py}" r="9" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.1"/><text x="${px}" y="${py}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="white">${sign}</text></g>`;
 const sense=c.fdir>0?'逆时针':'顺时针';
 g+=xText(470,52,'旋向：'+sense,'th','start','由 q 的正负和 B 的方向共同决定：正电荷 B 向纸内为逆时针，两者之一反转则旋向反转。');
 const overLeft=cx-c.rPx<CPB_PANEL.x,overRight=cx+c.rPx>CPB_PANEL.x+CPB_PANEL.w,overTop=cy-c.rPx<CPB_PANEL.y,overBot=cy+c.rPx>CPB_PANEL.y+CPB_PANEL.h;
 if(overLeft||overRight||overTop||overBot){
  g+=xText(175,418,'圆周超出观察窗：虚线圆仍按真实半径绘制，不是半径被缩小','th','start','半径读数乘以 17 px/cm 才是真实画面尺寸；可减小 v、m 或增大 q、B 让圆回到观察窗内。');
 }else if(c.rPx<8){
  g+=xText(175,418,'半径很小：圆几乎缩在入射点附近','ts','start','r 与 q、B 成反比：q、B 大、v、m 小时半径很小。');
 }
 g+=xText(28,418,'紫 v · 橙 F · 灰线 r','ts','start','同一画面内箭头长度可比较；力箭头只表方向，不与速度共用比例。');
 $('xscene').innerHTML=g;
 $('cpbOQ').textContent=c.q+' e';
 $('cpbOM').textContent=(+c.m)+' mp';
 $('cpbOV').textContent=(+c.v).toFixed(1)+'×10⁵ m/s';
 $('cpbOB').textContent=(+c.B).toFixed(2)+' T';
 const revs=omD*cpbT/(2*Math.PI);
 let measured='尚未满一圈';
 if(revs>=1){
  const mTd=cpbT/revs;
  measured=cpbSci(mTd/CPB_SLOW,'s');
 }
 const rows=[
  ['半径 r = mv/qB',cpbSci(c.cm,'cm'),'严格按 r=mv/qB 计算；画面中的圆半径 = 此值 × 17 px/cm。'],
  ['周期 T = 2πm/qB',cpbSci(c.T,'s'),'理论周期，与 v、r 无关。'],
  ['实测周期（计时换算）',measured,'按动画计时 ÷ 圈数，再乘 10⁻⁷ 换算回真实时间。注意它与粒子转角共用同一动画时钟，只是换算核对，不是独立的外部测量证据；满一圈后应与理论值一致。'],
  ['动画一圈用时',fmt(c.Td,'s'),'真实周期 × 10⁷；相对快慢比例正确。'],
  ['角速度 ω = qB/m',cpbSci(c.omega,'rad/s'),'ω 与 v 无关：v 越大半径越大，但转角快慢不变。'],
  ['洛伦兹力 F = qvB',cpbSci(c.F,'N'),'提供向心力；与重力相比通常大十几个数量级。'],
  ['旋转方向',sense,'正电荷 B 向纸内为逆时针；q 或 B 之一反转，旋向反转。'],
  ['已转圈数',revs.toFixed(2)+' 圈','从本次出发算起；改参数或重置会重新计数。']
 ];
 $('readout').innerHTML=rows.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
}
function cpbReset(){cpbT=0}
function initExplorer(){
 if(!$('xscene'))return;
 $('cpbGo').onclick=()=>{cpbPlaying=!cpbPlaying;$('cpbGo').textContent=cpbPlaying?'❚❚ 暂停':'▶ 开始'};
 $('cpbReset').onclick=cpbReset;
 document.querySelectorAll('[data-cpbqsign]').forEach(b=>b.onclick=()=>{cpbQSign=+b.dataset.cpbqsign;document.querySelectorAll('[data-cpbqsign]').forEach(x=>x.classList.toggle('on',x===b));cpbReset()});
 document.querySelectorAll('[data-cpbbdir]').forEach(b=>b.onclick=()=>{cpbBDir=b.dataset.cpbbdir;document.querySelectorAll('[data-cpbbdir]').forEach(x=>x.classList.toggle('on',x===b));cpbReset()});
 ['cpbQ','cpbM','cpbV','cpbB'].forEach(id=>$(id).addEventListener('input',cpbReset));
 const loop=ts=>{if(cpbLast==null)cpbLast=ts;const dt=Math.min(.05,(ts-cpbLast)/1000);cpbLast=ts;if(!document.hidden)cpbRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

/* 实验台：两个力的平行四边形实验室 */
const FCX_BLUE='#0284c7',FCX_ORANGE='#d97706',FCX_GREEN='#059669',FCX_PURPLE='#7c3aed',FCX_GRAY='#64748b';
const XO={x:250,y:238},XSCALE=2;
const xfc=v=>{if(!Number.isFinite(v))return'—';if(Math.abs(v)>=100)return v.toFixed(1);return xf(v)};
const xfmtN=v=>`${xfc(v)} N`;
function xpol(x,y,len,deg){return[x+len*Math.cos(deg*Math.PI/180),y-len*Math.sin(deg*Math.PI/180)]}
function xarc(x,y,r,a1,a2,n=18){const out=[];for(let i=0;i<=n;i++)out.push(xpol(x,y,r,a1+(a2-a1)*i/n));return out.map(p=>p.join(',')).join(' ')}
function xvec(x1,y1,x2,y2,color,width,label,opt={}){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);
 if(l<1)return'';
 const ux=dx/l,uy=dy/l,ah=opt.head||11,aw=opt.aw||6,bx=x2-ux*ah,by=y2-uy*ah,px=-uy,py=ux;
 const pts=`${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}`;
 const side=opt.side||1,lo=opt.labelOff??17;
 const lx=(x1+x2)/2+px*lo*side+(opt.lx||0),ly=(y1+y2)/2+py*lo*side+(opt.ly||0);
 return `<g data-tip="${esc(opt.tip||'箭头表示力，长度按同一比例对应大小。')}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${opt.dash?' stroke-dasharray="7 5"':''}${opt.opacity?` stroke-opacity="${opt.opacity}"`:''}/><polygon points="${pts}" fill="${color}"${opt.opacity?` fill-opacity="${opt.opacity}"`:''}/></g>`+(label?xText(lx,ly,label,opt.lc||'tm','middle',opt.labelTip||opt.tip):'');
}
function renderForceLab(){
 const f1=+$('inF1').value,f2=+$('inF2').value,theta=+$('inTheta').value;
 $('of1').textContent=xfmtN(f1);$('of2').textContent=xfmtN(f2);$('oth').textContent=`${xf(theta)}°`;
 const a=theta*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const p1=[XO.x+XSCALE*f1,XO.y],p2=[XO.x+XSCALE*f2*ca,XO.y-XSCALE*f2*sa];
 const rp=[p1[0]+p2[0]-XO.x,p1[1]+p2[1]-XO.y];
 const collinear=theta===0||theta===180;
 const zero=v=>Math.abs(v)<1e-10?0:v,rx=zero(f1+f2*ca),ry=zero(f2*sa),fr=Math.hypot(rx,ry);
 let phi=fr<1e-9?0:Math.atan2(ry,rx)*180/Math.PI;if(phi<0)phi+=360;
 let g='';
 g+=`<rect x="0" y="0" width="680" height="320" fill="transparent"/>`;
 for(let x=40;x<680;x+=40)g+=`<line x1="${x}" y1="34" x2="${x}" y2="304" stroke="var(--border)" stroke-width="1"/>`;
 for(let y=60;y<310;y+=40)g+=`<line x1="18" y1="${y}" x2="662" y2="${y}" stroke="var(--border)" stroke-width="1"/>`;
 g+=xText(340,20,collinear?'共线特例：错开显示，物理上仍从同一点出发':'两个力共点出发，对角线才是合力','th','middle','平行四边形定则：以两个力的有向线段为邻边；共线时图中为看清而错位显示。');
 if(collinear){
  const y1=176,y2=222,yr=278;
  g+=`<rect x="24" y="38" width="360" height="50" rx="10" fill="var(--surface1)" stroke="var(--border)"/>`;
  g+=xText(38,56,'共线特例：为看清而上下错开','tm','start','这只是显示层面的错位，便于同时看清三个共线矢量。');
  g+=xText(38,76,`物理上仍共线，从同一点 O 出发（θ=${xf(theta)}°）`,'ts','start','物理模型中 F1、F2 和合力 F 都从同一作用点沿同一直线发出。');
  g+=`<line x1="${XO.x}" y1="${y1-16}" x2="${XO.x}" y2="${yr+14}" stroke="${FCX_GRAY}" stroke-width="1.6" stroke-dasharray="3 5" data-tip="竖直虚线只表示这些错开的箭线在物理上拥有共同起点，不表示真实的力。"/>`;
  g+=xText(XO.x-13,y1-12,'O','tm','middle','共同作用点 O。');
  g+=xvec(XO.x,y1,p1[0],y1,FCX_BLUE,5,'F1',{side:-1,tip:'蓝色箭头表示 F1，方向固定为水平向右，长度对应它的大小。为看清而画在上方一条线。'});
  g+=xvec(XO.x,y2,p2[0],y2,FCX_ORANGE,5,'F2',{side:theta===0?1:-1,tip:'橙色箭头表示 F2。为看清而与 F1 上下错开；物理上二者从同一点出发。'});
  if(fr>.05){
   g+=xvec(XO.x,yr,rp[0],yr,FCX_GREEN,7,'F 合力',{side:rx>=0?-1:1,lx:rx>=0?18:-18,dash:true,tip:'绿色虚线是合力的独立编码，画在单独一条线上，不会被分力遮住。',labelTip:'合力大小和方向在下方读数卡片中实时显示。'});
  }else{
   g+=`<circle cx="${XO.x}" cy="${yr}" r="11" fill="none" stroke="${FCX_GREEN}" stroke-width="4" data-tip="两个力大小相等、方向相反，合力为 0。"/>`;
   g+=xText(XO.x+34,yr,'F = 0','th','middle','大小相等、方向相反时，合力为零。');
  }
  g+=[y1,y2,yr].map(y=>`<circle cx="${XO.x}" cy="${y}" r="3.5" fill="var(--surface)" stroke="${FCX_GRAY}" stroke-width="1.5"/>`).join('');
 }else{
  const poly=`${XO.x},${XO.y} ${p1[0]},${p1[1]} ${rp[0]},${rp[1]} ${p2[0]},${p2[1]}`;
  g+=`<polygon points="${poly}" fill="rgba(5,150,105,.10)" stroke="rgba(100,116,139,.7)" stroke-width="1.5" stroke-dasharray="6 5" data-tip="虚线平行四边形：两组对边分别平行且等长。"/>`;
  g+=xvec(XO.x,XO.y,p1[0],p1[1],FCX_BLUE,5,'F1',{side:1,ly:24,tip:'蓝色箭头表示 F1，方向固定为水平向右，长度对应它的大小。'});
  g+=xvec(XO.x,XO.y,p2[0],p2[1],FCX_ORANGE,5,'F2',{side:-1,tip:'橙色箭头表示 F2，拖动滑杆可改变它的大小和方向。'});
  if(fr>.05){
   g+=xvec(XO.x,XO.y,rp[0],rp[1],FCX_GREEN,5.5,'F 合力',{side:-1,labelOff:20,tip:'绿色箭头是合力，用平行四边形的对角线表示。',labelTip:'合力大小和方向在下方读数卡片中实时显示。'});
  }
  g+=`<circle cx="${XO.x}" cy="${XO.y}" r="5" fill="var(--text)" data-tip="共同作用点 O。所有力的箭头都从这里出发。"/>`;
  g+=xText(XO.x-18,XO.y+8,'O','tm','middle','共同作用点 O。');
 }
 if(theta>0&&!collinear){
  g+=`<polyline points="${xarc(XO.x,XO.y,38,0,theta)}" fill="none" stroke="${FCX_PURPLE}" stroke-width="2.5" data-tip="紫色弧线表示 F1 与 F2 的夹角 θ。"/>`;
  g+=xText(XO.x+48,XO.y+22,`θ=${xf(theta)}°`,'ts','middle','两个分力之间的夹角。');
 }
 g+=`<g data-tip="比例尺：屏幕上 80 px 对应 40 N。所有力使用同一比例。"><line x1="34" y1="296" x2="114" y2="296" stroke="var(--text2)" stroke-width="3"/><line x1="34" y1="291" x2="34" y2="301" stroke="var(--text2)" stroke-width="2"/><line x1="114" y1="291" x2="114" y2="301" stroke="var(--text2)" stroke-width="2"/></g>`;
 g+=xText(136,296,'40 N','ts','start','比例尺：所有箭头按同一比例绘制。');
 const minF=Math.abs(f1-f2),maxF=f1+f2;
 let special='一般情形';
 if(theta===0)special='同向：F=F1+F2，达到最大';
 else if(theta===90)special='垂直：用勾股关系';
 else if(theta===180)special=fr<.05?'反向等大：合力为 0':'反向：F=|F1−F2|，达到最小';
 $('xscene').innerHTML=g;
 const cards=[
  ['合力大小',xfmtN(fr),'由 F²=F1²+F2²+2F1F2cosθ 计算；与图中对角线长度对应。'],
  ['合力方向',fr<.05?'无方向（合力为 0）':`${xf(phi)}°`,'从 F1 的方向逆时针量到合力方向。合力为 0 时没有方向。'],
  ['理论范围',`${xfc(minF)}–${xfc(maxF)} N`,`当前两力无论夹角怎样变，合力都满足 |F1−F2|≤F≤F1+F2。`],
  ['水平分量 Fx',xfmtN(rx),'合力在 F1 方向上的分量，向右为正。'],
  ['竖直分量 Fy',xfmtN(ry),'合力在竖直向上方向上的分量，向上为正。'],
  ['特殊情况',special,'点击上方 0°、90°、180° 按钮，可直接对照三种特殊情况。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join('');
 [...$('angles').children].forEach(b=>b.classList.toggle('on',+b.dataset.ang===theta));
}
function initExplorer(){
 ['inF1','inF2','inTheta'].forEach(id=>$(id).addEventListener('input',renderForceLab));
 $('angles').onclick=e=>{const b=e.target.closest('[data-ang]');if(!b)return;$('inTheta').value=b.dataset.ang;renderForceLab()};
 renderForceLab();
}

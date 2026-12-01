/* 实验台：水平拉木块，观察静摩擦力随拉力变化以及滑动后的突变。 */
let frPull=0,frN=30,frMu=.3,frV=0,frX=0,frMoving=false,frAuto=false,frLastTs=null;
const FR_MASS=2,FR_PMAX=35;

function frParams(){const fk=frMu*frN;return{fk,fmax:1.2*fk}}
function frFmt(v,unit){return fmt(v,unit)}
function frArrow(x1,y1,x2,y2,color,label,tip,dash=false){
 const dx=x2-x1,dy=y2-y1,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,px=-uy,py=ux,ah=10,aw=5;
 const bx=x2-ux*ah,by=y2-uy*ah;
 const lab=label?xText((x1+x2)/2,(y1+y2)/2-15,label,'ts'):'';
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="5" stroke-linecap="round"${dash?' stroke-dasharray="8 6"':''}/><path d="M${x2} ${y2} L${bx+px*aw} ${by+py*aw} L${bx-px*aw} ${by-py*aw} Z" fill="${color}"/>${lab}</g>`;
}
function frStep(dt){
 const p=frParams();
 if(frAuto){
  frPull=Math.min(FR_PMAX,frPull+2.1*dt);
  const inp=$('frPull');if(inp)inp.value=frPull;
  if(frPull>=FR_PMAX)frAuto=false;
 }
 if(frMoving){
  const acc=(frPull-p.fk)/FR_MASS;
  frV+=acc*dt;
  if(frV<=0){frV=0;if(frPull<=p.fmax)frMoving=false}
  else frX+=frV*dt;
 }else if(frPull>p.fmax){
  frMoving=true;frV=.001;
 }
}
function frCurrentFriction(){
 const p=frParams();
 if(frMoving)return p.fk;
 return Math.min(frPull,p.fmax);
}
function frRender(dt){
 frN=+$('frN').value;frMu=+$('frMu').value;
 frStep(dt);
 const p=frParams(),ff=frCurrentFriction();
 $('frPullOut').textContent=frFmt(frPull,'N');
 $('frNOut').textContent=frFmt(frN,'N');
 $('frMuOut').textContent=frMu.toFixed(2);
 $('frAuto').textContent=frAuto?'停止自动':'自动增大拉力';
 $('frAuto').classList.toggle('on',frAuto);

 let g='';
 /* 左侧实验示意 */
 g+=`<rect x="18" y="14" width="400" height="286" rx="14" fill="var(--surface1)"/>`;
 g+=xText(218,34,'水平拉木块实验示意','th');
 g+=`<line x1="35" y1="230" x2="405" y2="230" stroke="#64748b" stroke-width="5" stroke-linecap="round" data-tip="粗糙水平木板。"/>`;
 const off=(frX*36)%24;
 for(let x=38-off;x<400;x+=24)g+=`<line x1="${x+10}" y1="233" x2="${x}" y2="249" stroke="#94a3b8" stroke-width="2" opacity=".8"/>`;
 const bx=125+(frX*24)%130,by=200,bw=92,bh=54;
 g+=`<g data-tip="木块质量固定为 2 kg；位置循环显示，重点观察受力。"><rect x="${bx-bw/2}" y="${by-bh/2}" width="${bw}" height="${bh}" rx="7" fill="#b9824d" stroke="#70421f" stroke-width="2"/><rect x="${bx-bw/2+7}" y="${by-bh/2+7}" width="${bw-14}" height="7" rx="3" fill="#d1a06d" opacity=".7"/>${xText(bx,by+3,'木块','tm')}</g>`;
 /* 拉力与摩擦力箭头 */
 const maxPullLen=Math.max(24,405-(bx+bw/2+6)),maxFLen=Math.max(0,bx-32);
 const pullLen=Math.min(18+frPull*3,maxPullLen),fLen=ff>0?Math.min(18+ff*3,maxFLen):0;
 if(frPull>0)g+=frArrow(bx+bw/2+6,190,bx+bw/2+6+pullLen,190,'#ea580c','拉力 F拉','橙色箭头：水平向右的拉力，长度随拉力大小变化。');
 if(ff>0){g+=frArrow(bx-8,225,bx-8-fLen,225,'#dc2626','','红色箭头：摩擦力沿接触面向左，阻碍相对运动或相对运动趋势。');g+=xText(112,264,frMoving?'滑动摩擦 F滑':'静摩擦 F静','ts')}
 else g+=xText(bx,251,'拉力为 0 时，这里没有摩擦力','ts');
 /* 状态灯与速度 */
 g+=`<circle cx="52" cy="62" r="7" fill="${frMoving?'#dc2626':'#059669'}" data-tip="绿色表示相对静止；红色表示正在滑动。"/>`;
 g+=xText(72,62,frMoving?'滑动中':'相对静止','tm','start');
 if(frMoving){
  for(let i=0;i<3;i++)g+=`<line x1="${bx-72-i*18}" y1="183" x2="${bx-48-i*18}" y2="183" stroke="#0284c7" stroke-width="3" stroke-linecap="round" opacity="${.75-i*.18}" data-tip="蓝色短线表示木块正在向右滑动。"/>`;
  g+=xText(330,63,'v = '+xf(frV)+' m/s','ts');
 }else if(frPull>0){
  g+=frArrow(bx-10,157,bx+55,157,'#7c3aed','运动趋势','紫色虚线：若没有摩擦，木块会相对木板向右滑。',true);
 }
 /* 右侧图像 */
 const gx=452,gy=270,gw=198,gh=190,xmax=35,ymax=30;
 const X=v=>gx+gw*v/xmax,Y=v=>gy-gh*v/ymax;
 g+=`<rect x="430" y="14" width="232" height="286" rx="14" fill="var(--surface1)"/>`;
 g+=xText(546,34,'摩擦力随拉力变化','th');
 g+=`<g data-tip="横轴是外加拉力，纵轴是木块受到的摩擦力大小。"><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy-gh}" stroke="var(--text2)" stroke-width="1.5"/><line x1="${gx}" y1="${gy}" x2="${gx+gw}" y2="${gy}" stroke="var(--text2)" stroke-width="1.5"/></g>`;
 for(const v of [0,10,20,30,35])g+=`<line x1="${X(v)}" y1="${gy}" x2="${X(v)}" y2="${gy+5}" stroke="var(--text2)"/>${xText(X(v),gy+20,String(v),'ts')}`;
 for(const v of [0,10,20,30])g+=`<line x1="${gx-5}" y1="${Y(v)}" x2="${gx}" y2="${Y(v)}" stroke="var(--text2)"/>${xText(gx-15,Y(v),String(v),'ts')}`;
 g+=xText(gx+gw/2,gy+42,'拉力 F拉 / N','ts');
 g+=xText(gx-35,gy-gh/2,'F / N','ts');
 const xpk=X(p.fmax),ypk=Y(p.fmax),yk=Y(p.fk);
 const ref=`${X(0)},${Y(0)} ${xpk},${ypk} ${xpk},${yk} ${X(FR_PMAX)},${yk}`;
 g+=`<polyline points="${ref}" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-linejoin="round" data-tip="理想化参考线：静止时摩擦力等于拉力；开始滑动后变为 F滑＝μF压。"/>`;
 g+=`<line x1="${gx}" y1="${ypk}" x2="${gx+gw}" y2="${ypk}" stroke="#d97706" stroke-width="1.6" stroke-dasharray="5 5" data-tip="橙色虚线标出最大静摩擦力 Fmax。"/>`;
 g+=xText(gx+gw-28,ypk-10,'Fmax','ts','middle','最大静摩擦力。');
 g+=xText(gx+gw-28,yk+15,'F滑','ts','middle','滑动摩擦力，近似恒定。');
 g+=`<circle cx="${X(frPull)}" cy="${Y(ff)}" r="6" fill="#0284c7" data-tip="蓝色圆点：当前拉力与当前摩擦力。"/>`;
 g+=xText(546,58,'蓝点＝当前状态','ts');
 $('xscene').innerHTML=g;

 const kind=frMoving?'滑动摩擦力':'静摩擦力';
 const state=frMoving?'滑动中':frPull>0?'静止 · 有滑动趋势':'静止';
 const cards=[
  ['状态',state,'绿色或红色圆点对应木块是否相对木板滑动。'],
  ['拉力 F拉',frFmt(frPull,'N'),'外加水平拉力，可用滑杆或自动模式改变。'],
  ['当前摩擦力',frFmt(ff,'N'),frMoving?'正在滑动，摩擦力大小为 μF压。':'没有滑动，静摩擦力与拉力平衡。'],
  ['最大静摩擦 Fmax',frFmt(p.fmax,'N'),'演示模型取为滑动摩擦力的 1.2 倍；真实情况由实验测定。'],
  ['滑动摩擦 μF压',frFmt(p.fk,'N'),'μ 与正压力共同决定滑动摩擦力大小。'],
  ['速度',frFmt(frV,'m/s'),'木块相对木板向右的速度；静止时为 0。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function initExplorer(){
 $('frPull').addEventListener('input',()=>{frAuto=false;frPull=+$('frPull').value});
 $('frN').addEventListener('input',()=>{frN=+$('frN').value});
 $('frMu').addEventListener('input',()=>{frMu=+$('frMu').value});
 $('frAuto').onclick=()=>{frAuto=!frAuto;if(frAuto&&frPull>=FR_PMAX){frPull=0;frV=0;frX=0;frMoving=false;$('frPull').value=0}};
 $('frReset').onclick=()=>{frAuto=false;frPull=0;frV=0;frX=0;frMoving=false;$('frPull').value=0};
 const loop=ts=>{if(frLastTs==null)frLastTs=ts;const dt=Math.min(.05,(ts-frLastTs)/1000);frLastTs=ts;if(!document.hidden)frRender(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

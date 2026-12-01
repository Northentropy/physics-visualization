/* 交互实验台：调质量、半径、角速度，并分析不同情境中谁提供向心力。 */
let xpAngle=-Math.PI/2,xpLast=null,xpRun=true;
const XCX=215,XCY=185;
const caseInfo={
 string:{obj:'小球',center:'图钉',provider:'细线的拉力',note:'光滑桌面上，小球在竖直方向受重力和支持力并相互抵消；水平方向的合力由细线拉力提供，因此细线拉力就是向心力。剪断细线后，小球将沿切线方向运动。',color:'#0284c7'},
 disk:{obj:'小物体',center:'转台中心',provider:'静摩擦力',note:'小物体随转台做匀速圆周运动时，所需向心力由圆盘对小物体的静摩擦力提供，方向指向圆心。它不是沿运动方向“向后”的力；若静摩擦力不足，小物体就会滑离原来的圆周。',color:'#d97706'},
 swing:{obj:'飞椅与人',center:'圆心',provider:'绳拉力与重力的合力',note:'飞椅与人受绳斜向上的拉力和竖直向下的重力。把这两个力合成，水平指向圆心的合力提供向心力。这里不能说只由绳拉力提供，因为绳拉力还有竖直分量。',color:'#7c3aed'},
 earth:{obj:'地球',center:'太阳',provider:'太阳对地球的引力',note:'按教材近似，把地球绕太阳的运动看作匀速圆周运动，太阳对地球的引力指向圆心，提供地球做圆周运动所需的向心力。真实轨道是椭圆，这里是理想化模型。本情境的滑块数值只是比例模型，不代表地球的真实质量、轨道半径和角速度。',color:'#2563eb'}
};
function xyArrow(x,y,a,len,color,tip,label,lx,ly,dash=false){
 const x2=x+len*Math.cos(a),y2=y+len*Math.sin(a),ux=Math.cos(a),uy=Math.sin(a),px=-uy,py=ux,hl=11,hw=5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const lab=label?xText(lx??((x+x2)/2+px*18),ly??((y+y2)/2+py*18),label,'tm','middle',tip):'';
 return `<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${color}"/>${lab}</g>`;
}
function xpRender(dt){
 if(xpRun)xpAngle+=dt*.45*(+$('inW').value);
 const m=+$('inM').value,r=+$('inR').value,w=+$('inW').value,cs=caseInfo[$('inCase').value];
 const isEarth=$('inCase').value==='earth';
 $('om').textContent=isEarth?xf(m)+' 模型单位':fmt(m,'kg');$('or').textContent=isEarth?xf(r)+' 模型单位':fmt(r,'m');$('ow').textContent=isEarth?xf(w)+' 模型单位':fmt(w,'rad/s');
 const v=w*r,F=m*w*w*r,T=2*Math.PI/w;
 const rp=65+(r-.2)/1.8*75;
 const x=XCX+rp*Math.cos(xpAngle),y=XCY+rp*Math.sin(xpAngle);
 const inward=xpAngle+Math.PI,tangent=xpAngle+Math.PI/2;
 const flen=20+72*(1-Math.exp(-F/18)),vlen=24+54*(1-Math.exp(-v/8));
 let g='';
 g+=xText(28,28,'红 Fₙ 指向圆心 · 绿 v 沿切线','ts','start','固定图例代替跟随物体的小标签，避免小半径时文字和箭头挤在一起。');
 if($('inCase').value==='disk')g+=`<circle cx="${XCX}" cy="${XCY}" r="${rp+27}" fill="var(--surface1)" stroke="#64748b" stroke-width="2.5" data-tip="水平转台示意。"/>`;
 g+=`<circle cx="${XCX}" cy="${XCY}" r="${rp}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6" data-tip="圆周运动轨道。半径 r 可在下面调节。"/>`;
 if($('inCase').value==='earth'){
  g+=`<circle cx="${XCX}" cy="${XCY}" r="20" fill="#f59e0b" data-tip="太阳。地球公转按教材近似看作圆周运动。"/>`;
 }else if($('inCase').value==='swing'){
  g+=`<circle cx="${XCX}" cy="${XCY}" r="13" fill="#64748b" data-tip="中心立柱，俯视示意。"/>`;
 }else{
  g+=`<circle cx="${XCX}" cy="${XCY}" r="8" fill="#334155" data-tip="${esc(cs.center)}。"/>`;
 }
 g+=xText(XCX,XCY+32,cs.center,'ts','middle','圆周运动的圆心。');
 if($('inCase').value==='string')g+=`<line x1="${XCX}" y1="${XCY}" x2="${x}" y2="${y}" stroke="#64748b" stroke-width="3" stroke-linecap="round" data-tip="细线沿半径方向拉住小球。"/>`;
 else g+=`<line x1="${XCX}" y1="${XCY}" x2="${x}" y2="${y}" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 5" data-tip="半径线：帮助看清圆心方向。它不是额外物体。"/>`;
 const br=10+5*(m-.05)/1.95;
 g+=`<circle cx="${x}" cy="${y}" r="${br}" fill="${cs.color}" data-tip="${esc(cs.obj)}，质量 m。圆点大小只粗略表示质量。"/>`;
 g+=xyArrow(x,y,inward,flen,'#dc2626','红色箭头是向心力，从受力物体出发，指向圆心。长度采用压缩比例，只表示相对大小。',null,null,null,false);
 g+=xyArrow(x,y,tangent,vlen,'#059669','绿色箭头是速度，沿切线方向。长度采用压缩比例，只表示相对大小。',null,null,null,false);
 /* 右侧计算与受力分析 */
 g+=`<rect x="420" y="45" width="235" height="270" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(438,74,'谁提供向心力？','th','start','先看实际存在的力，再看合力效果。');
 g+=xText(438,105,cs.provider,'tm','start',cs.note);
 g+=xText(438,143,'计算','th','start','按 Fₙ=mω²r 计算。');
 g+=xText(438,174,`v = ωr = ${xf(w)}×${xf(r)}`,'ts','start','线速度等于角速度乘半径。');
 g+=xText(438,201,isEarth?`v = ${xf(v)} 模型单位`:`v = ${xf(v)} m/s`,'tm','start','线速度。');
 g+=xText(438,232,`Fₙ = ${xf(m)}×${xf(w)}²×${xf(r)}`,'ts','start','代入质量、角速度和半径。');
 g+=xText(438,264,isEarth?`Fₙ = ${xf(F)} 模型单位`:`Fₙ = ${xf(F)} N`,'th','start','所需向心力。');
 g+=xText(438,296,'不是额外的新力','ts','start','受力分析时不能重复画。');
 if(isEarth)g+=xText(438,333,'比例模型：数值不是地球真实参数','ts','start','地球情境只用于感受比例关系，不能把滑块数值当作真实天文数据。');
 $('xscene').innerHTML=g;
 $('caseNote').textContent='情境分析：'+cs.note;
 const cards=[
  ['线速度 v',isEarth?xf(v)+' 模型单位':fmt(v,'m/s'),'v=ωr。角速度或半径增大时，线速度增大。'],
  ['向心力 Fₙ',isEarth?xf(F)+' 模型单位':fmt(F,'N'),'Fₙ=mω²r。质量、半径、角速度变化都会改变它。'],
  ['周期 T',isEarth?xf(T)+' 模型单位':fmt(T,'s'),'T=2π/ω。角速度越大，转一圈越快。'],
  ['方向','指向圆心','红色箭头始终从受力物体出发，沿半径指向圆心。'],
  ['提供者',cs.provider,'向心力是效果力，由具体力或合力提供。']];
 $('readout').innerHTML=cards.map(([k,vv,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${vv}</div></div>`).join('');
}
function initExplorer(){
 $('btnRun').onclick=()=>{xpRun=!xpRun;$('btnRun').textContent=xpRun?'❚❚ 暂停':'▶ 开始'};
 $('btnHome').onclick=()=>{xpAngle=-Math.PI/2};
 const loop=ts=>{if(xpLast==null)xpLast=ts;const dt=Math.min(.05,(ts-xpLast)/1000);xpLast=ts;if(!document.hidden)xpRender(dt);requestAnimationFrame(loop)};
 xpRender(0);requestAnimationFrame(loop);
}

/* 实验台：调电荷量、电性和距离，观察库仑定律的预测值。 */
let xcS1=1,xcS2=1;
const xcSup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function xcSci(v){
 if(!Number.isFinite(v)||v===0)return'0';
 let e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
 let mr=Math.round((m+1e-12)*100)/100;
 if(mr>=10){e+=1;mr=1}
 const es=String(e).split('').map(ch=>xcSup[ch]||ch).join('');
 return `${mr.toFixed(2)}×10${es}`;
}
function xcArrow(x1,y1,x2,y2,color,label,tip){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return'';
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${xText(x2,y2-14,label,'tm')}</g>`;
}
function xcCharge(x,y,sign,q,tip){
 const fill=sign>0?'#dc2626':'#0284c7',mark=sign>0?'+':'−';
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="27" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.4"/>${xText(x,y,mark,'th')}${xText(x,y-43,q,'tm')}</g>`;
}
function renderCoulomb(){
 const q1=+$('inQ1').value,q2=+$('inQ2').value,r=+$('inR').value;
 $('oq1').textContent=fmt(q1,'μC');$('oq2').textContent=fmt(q2,'μC');$('or').textContent=fmt(r,'m');
 const F=9e9*(q1*1e-6)*(q2*1e-6)/(r*r),F1=9e9*(q1*1e-6)*(q2*1e-6);
 const same=xcS1===xcS2;
 const y=218,d=105+145*(r-.2)/1.8,x1=340-d/2,x2=340+d/2;
 const ref=9e9*(2e-6)*(2e-6),l0=Math.max(15,Math.min(82,35+13*(Math.log10(F)-Math.log10(ref))));
 const maxIn=Math.max(10,(d-54)/2-6),l=same?l0:Math.min(l0,maxIn);
 let g='';
 g+=`<rect x="18" y="18" width="644" height="384" rx="14" fill="var(--surface1)" opacity=".45"/>`;
 g+=xText(340,42,'两个点电荷：方向准确，箭长经对数压缩','th','静电力跨越的数量级太大，无法全部按真实长度比例画。');
 /* 平方反比曲线 */
 const gx0=492,gy0=74,gw=150,gh=92;
 g+=`<g data-tip="归一化曲线：把 r=1 m 时的力记为 1，曲线上任意点表示 (1 m/r)²。它由库仑定律计算得到。"><rect x="${gx0-18}" y="${gy0-28}" width="190" height="155" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>${xText(gx0+75,gy0-10,'F/F(1 m)=(1 m/r)²','ts')}`;
 g+=`<line x1="${gx0}" y1="${gy0}" x2="${gx0}" y2="${gy0+gh}" stroke="var(--border-strong)" stroke-width="1.5"/><line x1="${gx0}" y1="${gy0+gh}" x2="${gx0+gw}" y2="${gy0+gh}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 let pts=[];for(let i=0;i<=32;i++){const rr=.2+1.8*i/32,xx=gx0+(rr-.2)/1.8*gw,norm=1/(rr*rr),yy=gy0+gh-Math.min(1,norm/25)*gh;pts.push(`${xx},${yy}`)}
 g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#7c3aed" stroke-width="2.6"/>`;
 const cx=gx0+(r-.2)/1.8*gw,cnorm=1/(r*r),cy=gy0+gh-Math.min(1,cnorm/25)*gh;
 g+=`<circle cx="${cx}" cy="${cy}" r="5" fill="#ea580c"/>${xText(gx0+gw/2,gy0+gh+18,'r：0.2 m → 2.0 m','tiny')}${xText(gx0+92,gy0+13,'25','tiny')}${xText(gx0+112,gy0+gh-10,'0.25','tiny')}</g>`;
 /* 电荷与距离 */
 g+=`<line x1="${x1}" y1="${y+48}" x2="${x2}" y2="${y+48}" stroke="#64748b" stroke-width="2" stroke-dasharray="7 5"/><line x1="${x1}" y1="${y+41}" x2="${x1}" y2="${y+55}" stroke="#64748b" stroke-width="2"/><line x1="${x2}" y1="${y+41}" x2="${x2}" y2="${y+55}" stroke="#64748b" stroke-width="2"/>${xText(340,y+70,`r = ${xf(r)} m`,'tm')}`;
 g+=xcCharge(x1,y,xcS1,`q₁=${xf(q1)} μC`,'第一个点电荷。圆圈只是位置标记，不表示真实大小。');
 g+=xcCharge(x2,y,xcS2,`q₂=${xf(q2)} μC`,'第二个点电荷。圆圈只是位置标记，不表示真实大小。');
 if(same){
  g+=xcArrow(x1-29,y,x1-29-l,y,'#ea580c','F','q₁ 受到 q₂ 的斥力，方向背离 q₂。');
  g+=xcArrow(x2+29,y,x2+29+l,y,'#ea580c','F','q₂ 受到 q₁ 的斥力，方向背离 q₁。');
 }else{
  g+=xcArrow(x1+29,y,x1+29+l,y,'#059669','','q₁ 受到 q₂ 的引力，方向指向 q₂。');
  g+=xcArrow(x2-29,y,x2-29-l,y,'#059669','','q₂ 受到 q₁ 的引力，方向指向 q₁。');
  g+=xText(x1+40,y-22,'F','tm','q₁ 受到的引力大小。');
  g+=xText(x2-40,y-22,'F','tm','q₂ 受到的引力大小。');
 }
 g+=xText(340,374,same?'同种电荷：互相排斥':'异种电荷：互相吸引','th','方向总在两个点电荷的连线上。');
 $('xscene').innerHTML=g;
 const ratio=F/F1;
 $('readout').innerHTML=[
  ['力的大小',xcSci(F)+' N','按库仑定律计算的预测值；q 取电荷量大小。'],
  ['相对 r=1 m',xf(ratio)+' 倍','固定 q₁、q₂ 时，这个倍数就是 1/r²。'],
  ['方向关系',same?'同种相斥':'异种相吸','静电力方向沿两点电荷连线。'],
  ['平方反比检查','r 加倍 → F×0.25','当前距离若加倍，力会变为原来的 1/4；这是公式推演，不是实验验证。']
 ].map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function initExplorer(){
 $('sign1pick').onclick=e=>{const b=e.target.closest('[data-s1]');if(!b)return;xcS1=+b.dataset.s1;[...$('sign1pick').children].forEach(x=>x.classList.toggle('on',x===b));renderCoulomb()};
 $('sign2pick').onclick=e=>{const b=e.target.closest('[data-s2]');if(!b)return;xcS2=+b.dataset.s2;[...$('sign2pick').children].forEach(x=>x.classList.toggle('on',x===b));renderCoulomb()};
 ['inQ1','inQ2','inR'].forEach(id=>$(id).addEventListener('input',renderCoulomb));
 renderCoulomb();
}

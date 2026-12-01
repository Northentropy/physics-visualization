/* 实验台：一次喷气模型中的反冲与火箭速度增量。 */
let rceStart=performance.now();
function rceClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function rceNum(v,sig=3){
 if(!Number.isFinite(v))return'—';
 if(v===0)return'0';
 const av=Math.abs(v);
 if(av<.001||av>=10000){
  let exp=Math.floor(Math.log10(av)),mant=av/Math.pow(10,exp),ms=mant.toFixed(sig-1);
  if(+ms>=10){exp++;ms=(mant/10).toFixed(sig-1)}
  const sup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return ms+'×10'+String(exp).split('').map(ch=>sup[ch]).join('');
 }
 const dec=Math.max(0,sig-1-Math.floor(Math.log10(av)));
 return av.toFixed(dec).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
}
function rceSF(v,sig=3){if(v===0)return'0';return(v>0?'+':'−')+rceNum(Math.abs(v),sig)}
function rceArrowSvg(x1,y1,x2,y2,color,label='',tip='',lx=8,ly=-10,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<circle cx="${x1}" cy="${y1}" r="3" fill="${color}" data-tip="${esc(tip)}"/>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}</g>`;
}
function rceRocketSvg(x,y,flame,tip){
 const w=34,h=88;
 return `<g data-tip="${esc(tip)}"><path d="M${x} ${y-h/2-20} C${x-w*.42} ${y-h/2+4} ${x-w/2} ${y-h/2+16} ${x-w/2} ${y+h/2-12} L${x+w/2} ${y+h/2-12} C${x+w/2} ${y-h/2+16} ${x+w*.42} ${y-h/2+4} ${x} ${y-h/2-20} Z" fill="#e2e8f0" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x}" cy="${y-h*.2}" r="${w*.22}" fill="#7dd3fc" stroke="var(--border-strong)"/><path d="M${x-w/2} ${y+h/2-20} L${x-w/2-14} ${y+h/2+12} L${x-w/2+2} ${y+h/2+5} Z" fill="#dc2626"/><path d="M${x+w/2} ${y+h/2-20} L${x+w/2+14} ${y+h/2+12} L${x+w/2-2} ${y+h/2+5} Z" fill="#dc2626"/>${flame>1?`<path d="M${x-w*.27} ${y+h/2+2} C${x-w*.34} ${y+h/2+flame*.45} ${x-w*.07} ${y+h/2+flame*.7} ${x} ${y+h/2+flame} C${x+w*.07} ${y+h/2+flame*.7} ${x+w*.34} ${y+h/2+flame*.45} ${x+w*.27} ${y+h/2+2} Z" fill="#f97316" opacity=".9"/><path d="M${x-w*.11} ${y+h/2+3} C${x-w*.12} ${y+h/2+flame*.36} ${x} ${y+h/2+flame*.55} ${x} ${y+h/2+flame*.68} C${x+w*.12} ${y+h/2+flame*.36} ${x+w*.12} ${y+h/2+flame*.3} ${x+w*.11} ${y+h/2+3} Z" fill="#fde68a"/>`:''}</g>`;
}
function rceSprinklerSvg(x,y,angle,u){
 const a=angle*Math.PI/180,L=61,ca=Math.cos(a),sa=Math.sin(a);
 const ends=[[x-L*ca,y-L*sa],[x+L*ca,y+L*sa]];
 let jets='';
 ends.forEach((p,k)=>{
  const sx=k?1:-1,jx=-sa*sx,jy=ca*sx;
  jets+=`<path d="M${p[0]} ${p[1]} L${p[0]+jx*27} ${p[1]+jy*27}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 7"/><circle cx="${p[0]+jx*34}" cy="${p[1]+jy*34}" r="3" fill="#38bdf8"/><circle cx="${p[0]+jx*44}" cy="${p[1]+jy*44}" r="2.4" fill="#38bdf8"/>`;
 });
 return `<g data-tip="喷灌装置的定性演示。水从偏斜喷口喷出，喷管因反冲向相反方向转动；转动快慢随 u 单调增加。"><line x1="${x}" y1="${y+5}" x2="${x}" y2="${y+83}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/><ellipse cx="${x}" cy="${y+86}" rx="35" ry="7" fill="var(--surface1)" stroke="var(--border-strong)"/><line x1="${ends[0][0]}" y1="${ends[0][1]}" x2="${ends[1][0]}" y2="${ends[1][1]}" stroke="#0891b2" stroke-width="8" stroke-linecap="round"/>${jets}<circle cx="${x}" cy="${y}" r="12" fill="#0e7490" stroke="var(--border-strong)" stroke-width="1.5"/>${xText(x,y+108,'喷灌装置定性演示','ts','middle','u 越大，转动越快；这不是角速度测量。')}</g>`;
}
function rceData(){
 const u=+$('rcU').value,dm=+$('rcDm').value,m=+$('rcM').value;
 const ratio=dm/m,dv=u*ratio,p=dm*u;
 return{u,dm,m,ratio,dv,p};
}
function rceMetrics(rows){return rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}
function renderRceReadout(){
 const d=rceData();
 const t45=d.dv>0?45/d.dv:Infinity;
 const rows=[
  ['质量比 Δm/m',rceNum(d.ratio,3),'本次喷出物质质量与喷气后火箭质量之比；不是教材工程定义的起飞质量比。'],
  ['速度增量 |Δv|',rceNum(d.dv,3)+' m/s','由 |Δv|=uΔm/m 计算。'],
  ['Δv 的方向','与喷气方向相反','式子 Δv=−uΔm/m 中的负号只表示方向相反。'],
  ['火箭动量大小',rceNum(d.m*d.dv,3)+' kg·m/s','m|Δv|。'],
  ['燃气动量大小',rceNum(d.p,3)+' kg·m/s','Δm·u；与火箭动量大小相等、方向相反。'],
  ['动量守恒检验','m|Δv| = Δm·u','由公式恒等成立，读数重新核算。'],
  ['45 m 参考时间',Number.isFinite(t45)?rceNum(t45,3)+' s':'—','若以此速度增量匀速运动 45 m 所需时间；航天员练习中约为 600 s。'],
  ['教材喷气速度范围',d.u>=2000&&d.u<=5000?'在 2000～5000 m/s 内':'低于教材常见范围','教材说现代火箭发动机喷气速度通常在 2000～5000 m/s。']
 ];
 $('readout').innerHTML=rceMetrics(rows);
}
function updateRceOutputs(){
 $('rcOu').textContent=Math.round(+$('rcU').value)+' m/s';
 $('rcOdm').textContent=(+$('rcDm').value).toFixed(3)+' kg';
 $('rcOm').textContent=(+$('rcM').value).toFixed(3)+' kg';
}
function renderRce(now){
 const d=rceData(),tt=((now-rceStart)/1000)%5.4;
 let g=`<rect x="16" y="16" width="330" height="398" rx="14" fill="var(--surface1)" opacity=".48"/><rect x="362" y="16" width="302" height="398" rx="14" fill="var(--surface1)" opacity=".48"/>`;
 g+=xText(181,42,'火箭一次喷气','th','middle','按教材模型：mΔv+Δm u=0。');
 g+=xText(513,42,'喷灌装置转动','th','middle','定性观察反冲怎样让喷管旋转。');
 const ignite=tt>.45&&tt<4.75;
 const speedRef=333;
 const flyAt=t=>t<1.05?0:rceClampN((t-1.05)/3.15*(d.dv/speedRef),0,1);
 const fly=flyAt(tt);
 const ry=306-166*fly;
 const flame=ignite?34+18*seg(tt,.45,1.1):0;
 const rx=170;
 g+=`<line x1="92" y1="383" x2="248" y2="383" stroke="#64748b" stroke-width="5" stroke-linecap="round" data-tip="发射台简化示意。"/><line x1="170" y1="354" x2="170" y2="383" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>`;
 g+=rceRocketSvg(rx,ry,flame,'火箭或反冲体。动画速度随 |Δv| 单调增加，空间和时间经过压缩。');
 if(fly>=1)g+=xText(170,61,'到达演示顶部后停住','ts','middle','火箭没有跑出画布；真实火箭会继续运动，演示空间有限。');
 else if(tt>=5.05)g+=xText(170,61,'演示即将重置','ts','middle','循环播放时火箭回到发射台，不表示真实返回。');
 if(ignite){
  for(let k=0;k<5;k++){
   const age=(tt+k*.28)%1.4,te=tt-age;
   if(te<.45||te>4.75)continue;
   const yy=306-166*flyAt(te)+56+55*age;
   if(yy<382)g+=`<circle cx="${rx+(k%2?-7:7)}" cy="${yy}" r="${3.5-k*.25}" fill="#38bdf8" opacity=".78" data-tip="喷出的燃气微粒；按喷出时刻的位置留在火箭后方，实际为连续气流。"/>`;
  }
  g+=rceArrowSvg(rx+42,ry+25,rx+42,ry-48,'#059669','p 火箭','火箭动量向上；与燃气动量等大反向。',8,0,4);
  g+=rceArrowSvg(rx-42,ry-12,rx-42,ry+61,'#059669','p 燃气','燃气动量向下；两条绿色箭头刻意等长。',-8,0,4);
 }
 g+=xText(170,405,'绿色动量箭头同比例且等长','ts','middle','一次喷气后两部分动量大小相等、方向相反。');
 const deg=-(now/1000)*(22+88*d.u/5000)%360;
 g+=rceSprinklerSvg(510,196,deg,d.u);
 g+=rceArrowSvg(610,176,584,137,'#ea580c','转动','喷管转动方向与喷口水流方向相反。',-8,-10,3);
 g+=xText(510,348,'u = '+Math.round(d.u)+' m/s','tm','middle','当前喷水速度。这里把喷气速度同时用于喷灌定性演示。');
 g+=xText(510,374,'喷水越快，转动越快','ts','middle','只表示单调趋势，不作为定量角速度关系。');
 $('xscene').innerHTML=g;
}
function rceRenderAll(){updateRceOutputs();renderRceReadout()}
function rceFrame(now){renderRce(now);requestAnimationFrame(rceFrame)}
function rceSetInputs(vals){for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}}
function initExplorer(){
 ['rcU','rcDm','rcM'].forEach(id=>$(id).addEventListener('input',()=>{rceStart=performance.now();rceRenderAll()}));
 $('rcPresetBasic').onclick=()=>{rceSetInputs({rcU:2000,rcDm:1,rcM:6});rceStart=performance.now();rceRenderAll()};
 $('rcPresetFast').onclick=()=>{rceSetInputs({rcU:5000,rcDm:2,rcM:5});rceStart=performance.now();rceRenderAll()};
 $('rcPresetAstronaut').onclick=()=>{rceSetInputs({rcU:50,rcDm:7.5/50.075,rcM:100-7.5/50.075});rceStart=performance.now();rceRenderAll()};
 $('rcReplay').onclick=()=>{rceStart=performance.now()};
 rceRenderAll();requestAnimationFrame(rceFrame);
}

/* 实验台：一维碰撞中的动量守恒，以及摩擦外力对总动量的影响。 */
let mcModel='elastic',mcStart=performance.now();
function mcNum(v,sig=3){
 if(v===0)return'0';
 const av=Math.abs(v);
 if(av<.001){
  let exp=Math.floor(Math.log10(av)),mant=av/Math.pow(10,exp),ms=mant.toFixed(sig-1);
  if(+ms>=10){exp++;ms=(mant/10).toFixed(sig-1)}
  const sup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return ms+'×10'+String(exp).split('').map(ch=>sup[ch]).join('');
 }
 const dec=Math.max(0,sig-1-Math.floor(Math.log10(av)));
 return av.toFixed(dec);
}
function mcSF(v,sig=3){if(v===0)return'0';return(v>0?'+':'−')+mcNum(Math.abs(v),sig)}
function mcCtrlSF(v){return v===0?'0':(v>0?'+':'−')+Math.abs(v).toFixed(3)}
function mcArrowSvg(x1,y1,x2,y2,color,label='',tip='',lx=8,ly=-10,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<circle cx="${x1}" cy="${y1}" r="3" fill="${color}" data-tip="${esc(tip)}"/>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}</g>`;
}
function mcKeepSpanInCanvas(x1,x2,min=42,max=638){
 const lo=Math.min(x1,x2),hi=Math.max(x1,x2);
 let shift=0;
 if(hi>max)shift=max-hi;
 if(lo+shift<min)shift=min-lo;
 return[x1+shift,x2+shift];
}
function mcBallSvg(x,y,w,fill,name,mass,tip){
 const r=w/2;
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.5"/>${xText(x,y-7,name,'th','middle',tip)}${xText(x,y+12,mass,'tiny','middle',tip)}</g>`;
}
function mcDecVel(v,t,a){
 if(a<=0)return v;
 const s=Math.sign(v),mag=Math.max(0,Math.abs(v)-a*t);
 return s*mag;
}
function mcDispWithBrake(v,t,a){
 if(a<=0)return v*t;
 const s=Math.sign(v),av=Math.abs(v),ts=av/a;
 if(t>=ts)return s*av*av/(2*a);
 return v*t-s*a*t*t/2;
}
function mcData(){
 const m1=+$('mcM1').value,m2=+$('mcM2').value,v1=+$('mcV1').value,v2=+$('mcV2').value,f=+$('mcF').value;
 const e=mcModel==='elastic'?1:mcModel==='sticky'?0:+$('mcE').value;
 const can=v1>v2+1e-9,M=m1+m2;
 let v1f=null,v2f=null;
 if(can){
  v1f=(m1*v1+m2*v2-m2*e*(v1-v2))/M;
  v2f=(m1*v1+m2*v2+m1*e*(v1-v2))/M;
 }
 return{m1,m2,v1,v2,f,e,can,v1f,v2f};
}
function mcTiming(){return{pre:1.55,post:2.35,cycle:4.45}}
function mcScale(d){
 const tm=mcTiming();
 let maxd=.2;
 maxd=Math.max(maxd,Math.abs(d.v1*tm.pre),Math.abs(d.v2*tm.pre));
 if(d.can)maxd=Math.max(maxd,Math.abs(mcDispWithBrake(d.v1f,tm.post,d.f)),Math.abs(mcDispWithBrake(d.v2f,tm.post,d.f)));
 return Math.min(95,225/maxd);
}
function mcPositions(d,tt){
 const tm=mcTiming(),scale=mcScale(d),x1c=308,x2c=372;
 if(!d.can){
  const vm=Math.max(Math.abs(d.v1),Math.abs(d.v2),.01),sc=Math.min(60,120/(vm*tm.cycle+.1));
  const t=tt%tm.cycle;
  return{x1:250+d.v1*sc*t,x2:430+d.v2*sc*t,phase:'none',scale:sc};
 }
 if(tt<tm.pre)return{x1:x1c+d.v1*scale*(tt-tm.pre),x2:x2c+d.v2*scale*(tt-tm.pre),phase:'before',scale,leftFirst:true};
 const dt=Math.min(tt-tm.pre,tm.post);
 return{x1:x1c+mcDispWithBrake(d.v1f,dt,d.f)*scale,x2:x2c+mcDispWithBrake(d.v2f,dt,d.f)*scale,phase:'after',scale,dt};
}
function mcCurrentVelocities(d,phase,dt){
 if(phase==='after')return[mcDecVel(d.v1f,dt,d.f),mcDecVel(d.v2f,dt,d.f)];
 return[d.v1,d.v2];
}
function renderMc(now){
 const d=mcData(),tm=mcTiming(),tt=((now-mcStart)/1000)%tm.cycle,pos=mcPositions(d,tt),y=231,w=64;
 let g=`<rect x="18" y="18" width="644" height="386" rx="14" fill="var(--surface1)" opacity=".45"/>`;
 g+=xText(340,42,'一维碰撞 · 统一取向右为正','th','middle','速度、动量都带正负号；负号表示向左。');
 g+=mcArrowSvg(88,78,590,78,'#64748b','x','正方向轴。',7,14,2.1);
 g+=`<line x1="62" y1="265" x2="618" y2="265" stroke="#64748b" stroke-width="4" stroke-linecap="round" data-tip="水平轨道。打开摩擦后，它对系统施加水平外力。"/>`;
 if(!d.can)g+=xText(340,112,'v₁≤v₂：小球 1 追不上小球 2，不会碰撞','th','middle','要在这个初始位置关系中碰撞，必须有 v₁>v₂。');
 else if(pos.phase==='before')g+=xText(340,112,'碰撞前：接近中','tm','middle','碰撞前指即将接触的时刻。');
 else g+=xText(340,112,mcModel==='sticky'?'碰撞后：两球粘在一起':'碰撞后：两球分开运动','tm','middle','碰撞后指碰撞刚结束之后的运动。');
 g+=mcBallSvg(pos.x1,y,w,'#0284c7','1',d.m1.toFixed(3),'小球 1，圈内数字是质量，单位 kg。两球大小相同，质量可以不同。');
 g+=mcBallSvg(pos.x2,y,w,'#dc2626','2',d.m2.toFixed(3),'小球 2，圈内数字是质量，单位 kg。两球大小相同，质量可以不同。');
 const[cv1,cv2]=mcCurrentVelocities(d,pos.phase,pos.dt||0);
 const vmax=Math.max(.001,Math.abs(d.v1),Math.abs(d.v2),d.can?Math.abs(d.v1f):0,d.can?Math.abs(d.v2f):0);
 if(Math.abs(cv1)>1e-9){
  const vl=Math.abs(cv1)/vmax*68,[a,b]=mcKeepSpanInCanvas(pos.x1,pos.x1+Math.sign(cv1)*vl);
  g+=mcArrowSvg(a,y-42,b,y-42,'#ea580c','v₁','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv1)>=0?-8:8,-10);
 }else g+=xText(pos.x1,y-58,'v₁=0','tiny','middle','小球 1 当前静止。');
 if(Math.abs(cv2)>1e-9){
  const vl=Math.abs(cv2)/vmax*68,[a,b]=mcKeepSpanInCanvas(pos.x2,pos.x2+Math.sign(cv2)*vl);
  g+=mcArrowSvg(a,y-66,b,y-66,'#ea580c','v₂','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv2)>=0?-8:8,-10);
 }else g+=xText(pos.x2,y-82,'v₂=0','tiny','middle','小球 2 当前静止。');
 const cp1=d.m1*cv1,cp2=d.m2*cv2,pmax=Math.max(.001,Math.abs(cp1),Math.abs(cp2),Math.abs(d.m1*d.v1),Math.abs(d.m2*d.v2));
 if(Math.abs(cp1)>1e-9){
  const pl=Math.abs(cp1)/pmax*64,[a,b]=mcKeepSpanInCanvas(pos.x1,pos.x1+Math.sign(cp1)*pl);
  g+=mcArrowSvg(a,y+58,b,y+58,'#059669','p₁','当前动量；方向与速度方向相同。',Math.sign(cp1)>=0?-8:8,15);
 }
 if(Math.abs(cp2)>1e-9){
  const pl=Math.abs(cp2)/pmax*64,[a,b]=mcKeepSpanInCanvas(pos.x2,pos.x2+Math.sign(cp2)*pl);
  g+=mcArrowSvg(a,y+82,b,y+82,'#059669','p₂','当前动量；方向与速度方向相同。',Math.sign(cp2)>=0?-8:8,15);
 }
 if(d.can&&Math.abs(tt-tm.pre)<.08)g+=`<circle cx="${(pos.x1+pos.x2)/2}" cy="${y}" r="7" fill="#d97706" data-tip="两球边缘刚好接触，没有重叠。"/>`;
 const status=!d.can?'未碰撞':pos.phase==='after'?('碰后速度：v₁′='+mcSF(d.v1f,3)+' m/s，v₂′='+mcSF(d.v2f,3)+' m/s'):'即将碰撞：比较前后总动量';
 g+=xText(340,397,status,'ts','middle',!d.can?'没有碰撞时，碰后速度不适用。':d.f>0?'摩擦在碰后持续产生外力冲量；碰撞瞬间仍按动量守恒模型处理。':'无水平外力时，碰撞前后总动量严格相等。');
 $('xscene').innerHTML=g;
}
function mcMetrics(rows){return rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}
function renderMcReadout(){
 const d=mcData(),p1=d.m1*d.v1,p2=d.m2*d.v2,pt=p1+p2,e0=.5*d.m1*d.v1*d.v1+.5*d.m2*d.v2*d.v2;
 const rows=[
  ['碰前 p₁',mcSF(p1,3)+' kg·m/s','p₁=m₁v₁，正负号由 v₁ 决定。'],
  ['碰前 p₂',mcSF(p2,3)+' kg·m/s','p₂=m₂v₂，正负号由 v₂ 决定。'],
  ['碰前总动量',mcSF(pt,3)+' kg·m/s','两个动量带正负号做代数和。']
 ];
 if(!d.can){
  rows.push(['碰撞状态','未碰撞','v₁≤v₂，小球 1 追不上小球 2。']);
  rows.push(['碰后总动量','不适用','没有碰撞，就没有“碰撞刚结束后”的状态。']);
 }else{
  const q1=d.m1*d.v1f,q2=d.m2*d.v2f,qt=q1+q2,e1=.5*d.m1*d.v1f*d.v1f+.5*d.m2*d.v2f*d.v2f;
  const v1l=mcDecVel(d.v1f,1,d.f),v2l=mcDecVel(d.v2f,1,d.f),pl=d.m1*v1l+d.m2*v2l;
  rows.push(['碰后 p₁′',mcSF(q1,3)+' kg·m/s','碰撞刚结束后小球 1 的动量。']);
  rows.push(['碰后 p₂′',mcSF(q2,3)+' kg·m/s','碰撞刚结束后小球 2 的动量。']);
  rows.push(['碰后瞬间总动量',mcSF(qt,3)+' kg·m/s','碰撞时间视为极短，因此瞬间前后总动量相等。']);
  rows.push(['守恒检验',Math.abs(qt-pt)<1e-9?'严格相等':'有偏差','本模型碰撞瞬间总动量严格守恒。']);
  rows.push(['碰后 1.0 s 总动量',mcSF(pl,3)+' kg·m/s',d.f>0?'摩擦外力持续作用 1.0 s 后的总动量。':'无摩擦时它仍等于碰后瞬间总动量。']);
  rows.push(['1.0 s 内 Δp',mcSF(pl-qt,3)+' kg·m/s',d.f>0?'这就是摩擦等水平外力的冲量效果，说明总动量不守恒。':'摩擦减速作用为 0，外力冲量为 0。']);
  rows.push(['碰前动能',mcNum(e0,3)+' J','动能是标量，只按速率计算。']);
  rows.push(['碰后动能',mcNum(e1,3)+' J','弹性碰撞动能不变；非弹性碰撞动能减少。']);
 }
 $('readout').innerHTML=mcMetrics(rows);
}
function updateMcOutputs(){
 $('mcOm1').textContent=(+$('mcM1').value).toFixed(3)+' kg';
 $('mcOm2').textContent=(+$('mcM2').value).toFixed(3)+' kg';
 $('mcOv1').textContent=mcCtrlSF(+$('mcV1').value)+' m/s';
 $('mcOv2').textContent=mcCtrlSF(+$('mcV2').value)+' m/s';
 $('mcOe').textContent=(+$('mcE').value).toFixed(2);
 $('mcOf').textContent=(+$('mcF').value).toFixed(2)+' m/s²';
}
function mcRenderAll(){updateMcOutputs();renderMcReadout()}
function mcFrame(now){renderMc(now);requestAnimationFrame(mcFrame)}
function mcSetInputs(vals){for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}}
function mcSetModel(model){
 mcModel=model;mcStart=performance.now();
 $('mcE').disabled=model!=='general';
 [...$('mcModels').children].forEach(x=>x.classList.toggle('on',x.dataset.mcmodel===model));
 mcRenderAll();
}
function initExplorer(){
 $('mcModels').onclick=e=>{const b=e.target.closest('[data-mcmodel]');if(b)mcSetModel(b.dataset.mcmodel)};
 ['mcM1','mcM2','mcV1','mcV2','mcE','mcF'].forEach(id=>$(id).addEventListener('input',()=>{mcStart=performance.now();mcRenderAll()}));
 $('mcPresetElastic').onclick=()=>{mcSetModel('elastic');mcSetInputs({mcM1:.5,mcM2:.5,mcV1:.8,mcV2:0,mcF:0});mcStart=performance.now();mcRenderAll()};
 $('mcPresetSticky').onclick=()=>{mcSetModel('sticky');mcSetInputs({mcM1:.6,mcM2:.4,mcV1:.7,mcV2:0,mcF:0});mcStart=performance.now();mcRenderAll()};
 $('mcPresetOpposite').onclick=()=>{mcSetModel('general');mcSetInputs({mcM1:.6,mcM2:.4,mcV1:.5,mcV2:-.3,mcE:.4,mcF:0});mcStart=performance.now();mcRenderAll()};
 $('mcReplay').onclick=()=>{mcStart=performance.now()};
 $('mcE').disabled=mcModel!=='general';
 mcRenderAll();requestAnimationFrame(mcFrame);
}

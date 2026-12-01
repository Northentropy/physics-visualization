/* 实验台：弹性、非弹性和完全非弹性碰撞中的末速度与动能损失。 */
let coType='elastic',coStart=performance.now();
const coXClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const COX_R=29,COX_Y=237,COX_GROUND=266;
function coNum(v,sig=3){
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
function coSF(v,sig=3){if(v===0)return'0';return(v>0?'+':'−')+coNum(Math.abs(v),sig)}
function coCtrlSF(v){return v===0?'0':(v>0?'+':'−')+Math.abs(v).toFixed(3)}
function coPct(v){
 if(!Number.isFinite(v))return'—';
 if(v===0)return'0%';
 const av=Math.abs(v);
 if(av<.01)return coNum(av,2)+'%';
 if(av<10)return av.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'%';
 return av.toFixed(1).replace(/\.0$/,'')+'%';
}
function coArrowSvg(x1,y1,x2,y2,color,label='',tip='',lx=8,ly=-10,width=3.2){
 let dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),shortened=false;
 if(len<12){
  shortened=true;
  const ux=len>1e-12?dx/len:1,uy=len>1e-12?dy/len:0;
  x2=x1+ux*12;y2=y1+uy*12;dx=x2-x1;dy=y2-y1;len=12;
 }
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 const fullTip=shortened?(tip?tip+'；':'')+'极小速度按最短可见长度显示，不代表比例。':tip;
 return `<g data-tip="${esc(fullTip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',fullTip):''}</g>`;
}
function coClipArrowEnd(x1,x2,min=42,max=638){
 return[x1,coXClampN(x2,min,max)];
}
function coBallSvg(x,y,fill,name,mass,tip){
 const core=8+7*Math.cbrt(Math.max(.1,Math.min(2,mass))/2);
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${COX_R}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${core}" fill="var(--surface)" opacity=".35"/>${xText(x,y-7,name,'th','middle',tip)}${xText(x,y+12,mass,'tiny','middle',tip)}</g>`;
}
function coCollisionData(){
 const m1=+$('coM1').value,m2=+$('coM2').value,v1=+$('coV1').value,v2=+$('coV2').value;
 const e=coType==='elastic'?1:coType==='sticky'?0:+$('coE').value;
 const can=v1>v2+1e-9,M=m1+m2;
 let v1f=null,v2f=null;
 if(can){
  v1f=(m1*v1+m2*v2-m2*e*(v1-v2))/M;
  v2f=(m1*v1+m2*v2+m1*e*(v1-v2))/M;
 }
 return{m1,m2,v1,v2,e,can,v1f,v2f};
}
function coTiming(){return{pre:1.65,post:2.45,cycle:4.65}}
function coCollisionPositions(d,tt){
 const tm=coTiming(),xc=340,r=COX_R,x1c=xc-r,x2c=xc+r;
 if(!d.can){
  const dur=2.8;let scale=70;
  const fit0=(c,v)=>{
   if(Math.abs(v)<1e-9)return;
   const room=v>0?(638-68-c):(c-42-68);
   scale=Math.min(scale,room/(Math.abs(v)*dur));
  };
  fit0(220,d.v1);fit0(460,d.v2);
  const dt=Math.min(tt%tm.cycle,dur);
  return{x1:220+d.v1*scale*dt,x2:460+d.v2*scale*dt,phase:'none',scale,r};
 }
 let scale=88;
 const fit=(c,v,dur)=>{
  if(Math.abs(v)<1e-9)return;
  const room=v>0?(638-68-c):(c-42-68);
  scale=Math.min(scale,room/(Math.abs(v)*dur));
 };
 for(const[c,v]of[[x1c,d.v1],[x2c,d.v2]]){
  fit(c,v,tm.pre);fit(c,-v,tm.pre);
 }
 fit(x1c,d.v1f,tm.post);fit(x2c,d.v2f,tm.post);
 if(tt<tm.pre)return{x1:x1c-d.v1*scale*(tm.pre-tt),x2:x2c-d.v2*scale*(tm.pre-tt),phase:'before',scale,r};
 const dt=Math.min(tt-tm.pre,tm.post);
 return{x1:x1c+d.v1f*scale*dt,x2:x2c+d.v2f*scale*dt,phase:'after',scale,r,dt};
}
function coEnergies(d){
 const e0=.5*d.m1*d.v1*d.v1+.5*d.m2*d.v2*d.v2;
 let e1=d.can?.5*d.m1*d.v1f*d.v1f+.5*d.m2*d.v2f*d.v2f:null;
 let loss=d.can?e0-e1:null;
 if(d.can&&Math.abs(loss)<=Math.max(1e-12,e0*1e-12)){e1=e0;loss=0}
 return{e0,e1,loss,frac:d.can&&e0>0?loss/e0:null};
}
function coBarSvg(x,y,w,frac,color,label,value,tip){
 frac=coXClampN(frac,0,1);
 return `<g data-tip="${esc(tip)}">${xText(x-10,y+9,label,'ts','end',tip)}<rect x="${x}" y="${y}" width="${w}" height="18" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${x}" y="${y}" width="${w*frac}" height="18" rx="7" fill="${color}"/>${xText(x+w+10,y+9,value,'tm','start',tip)}</g>`;
}
function renderCo(now){
 const d=coCollisionData(),tm=coTiming(),tt=((now-coStart)/1000)%tm.cycle,pos=coCollisionPositions(d,tt),y=COX_Y;
 let g=`<rect x="18" y="18" width="644" height="386" rx="14" fill="var(--surface1)" opacity=".45"/>`;
 g+=xText(340,42,'一维碰撞 · 统一取向右为正','th','middle','速度、动量都带正负号；负号表示向左。');
 g+=coArrowSvg(88,78,590,78,'#64748b','x','正方向轴。',7,14,2.1);
 g+=`<line x1="62" y1="${COX_GROUND}" x2="618" y2="${COX_GROUND}" stroke="#64748b" stroke-width="4" stroke-linecap="round" data-tip="光滑水平面。两球底部与水平面接触；外壳大小相同，是一维质点化代表。"/>`;
 if(!d.can)g+=xText(340,112,'v₁≤v₂：小球 1 追不上小球 2，不会碰撞','th','middle','要在这个初始位置关系中碰撞，必须有 v₁>v₂。');
 else if(pos.phase==='before')g+=xText(340,112,'碰撞前：接近中','tm','middle','碰撞前指两球即将接触的时刻。');
 else g+=xText(340,112,coType==='sticky'?'完全非弹性碰撞后：共同运动':'碰撞后：分离运动','tm','middle','碰撞后指碰撞刚结束之后的运动。');
 g+=coBallSvg(pos.x1,y,'#0284c7','1',d.m1,'小球 1，圈内数字是质量，单位 kg。');
 g+=coBallSvg(pos.x2,y,'#dc2626','2',d.m2,'小球 2，圈内数字是质量，单位 kg。');
 const cv1=pos.phase==='after'?d.v1f:d.v1,cv2=pos.phase==='after'?d.v2f:d.v2;
 const vmax=Math.max(.001,Math.abs(d.v1),Math.abs(d.v2),d.can?Math.abs(d.v1f):0,d.can?Math.abs(d.v2f):0);
 if(Math.abs(cv1)>1e-9){
  const vl=Math.abs(cv1)/vmax*68,[a,b]=coClipArrowEnd(pos.x1,pos.x1+Math.sign(cv1)*vl);
  g+=coArrowSvg(a,y-45,b,y-45,'#ea580c',pos.phase==='after'?'v₁′':'v₁','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv1)>=0?-8:8,-10);
 }else g+=xText(pos.x1,y-55,pos.phase==='after'?'v₁′=0':'v₁=0','tiny','middle','小球 1 当前静止。');
 if(Math.abs(cv2)>1e-9){
  const vl=Math.abs(cv2)/vmax*68,[a,b]=coClipArrowEnd(pos.x2,pos.x2+Math.sign(cv2)*vl);
  g+=coArrowSvg(a,y-72,b,y-72,'#ea580c',pos.phase==='after'?'v₂′':'v₂','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv2)>=0?-8:8,-10);
 }else g+=xText(pos.x2,y-84,pos.phase==='after'?'v₂′=0':'v₂=0','tiny','middle','小球 2 当前静止。');
 if(d.can&&Math.abs(tt-tm.pre)<.08)g+=`<circle cx="340" cy="${y}" r="7" fill="#d97706" data-tip="两球边缘刚好接触，没有重叠。"/>`;
 const en=coEnergies(d),maxE=Math.max(en.e0,en.e1||0,1e-12);
 g+=coBarSvg(142,326,220,en.e0/maxE,'#059669','碰前动能',coNum(en.e0,3)+' J','碰撞前系统总动能。');
 if(d.can)g+=coBarSvg(142,356,220,(en.e1||0)/maxE,en.loss>1e-12?'#ea580c':'#059669','碰后动能',coNum(en.e1,3)+' J','碰撞后系统总动能；橙色表示动能减少。');
 else g+=xText(340,365,'未碰撞：碰后动能不适用','ts','middle','没有碰撞时，不存在“碰撞刚结束后”的状态。');
 if(d.can){
  const lossText=en.e0>0?coPct(en.frac*100):'无法定义';
  g+=xText(535,365,'损失 '+lossText,en.loss>1e-12?'th':'tm','middle','动能损失比例 = (Ek−Ek′)/Ek。若碰前总动能为 0，损失比例没有定义。');
 }
 const status=!d.can?'未碰撞':coType==='sticky'?'共同速度 v′='+coSF(d.v1f,3)+' m/s':'碰后速度：v₁′='+coSF(d.v1f,3)+' m/s，v₂′='+coSF(d.v2f,3)+' m/s';
 g+=xText(340,396,status,'ts','middle',!d.can?'没有碰撞时，碰后速度不适用。':'本模型在碰撞瞬间严格满足动量守恒。');
 $('xscene').innerHTML=g;
}
function coMetrics(rows){return rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}
function coMassRatio(m1,m2){
 if(Math.abs(m1-m2)<1e-12)return'1 : 1';
 return m1>m2?coNum(m1/m2,3)+' : 1':'1 : '+coNum(m2/m1,3);
}
function renderCoReadout(){
 const d=coCollisionData(),p1=d.m1*d.v1,p2=d.m2*d.v2,pt=p1+p2,en=coEnergies(d);
 const typeName=coType==='elastic'?'弹性碰撞':coType==='sticky'?'完全非弹性':'一般非弹性';
 const rows=[
  ['质量比 m₁:m₂',coMassRatio(d.m1,d.m2),'由当前两个质量直接相除；不是用球的外壳大小表示。'],
  ['碰撞类型',typeName,coType==='elastic'?'e=1，理想情况下动能守恒。':coType==='sticky'?'e=0，碰后粘连，相同初态下末动能最小。':'0<e<1，分离速度小于弹性碰撞。'],
  ['碰前总动量',coSF(pt,3)+' kg·m/s','两个动量带正负号做代数和。'],
  ['碰前总动能',coNum(en.e0,3)+' J','动能是标量，只与速率平方有关。']
 ];
 if(!d.can){
  rows.push(['碰撞状态','未碰撞','v₁≤v₂，小球 1 追不上小球 2。']);
  rows.push(['碰后速度','不适用','没有碰撞，就没有碰撞刚结束后的速度。']);
  rows.push(['动能损失比例','不适用','没有碰撞，也就没有碰撞造成的动能损失。']);
 }else{
  const qt=d.m1*d.v1f+d.m2*d.v2f;
  rows.push(['v₁′',coSF(d.v1f,3)+' m/s','碰撞刚结束后小球 1 的速度；负号表示向左。']);
  rows.push(['v₂′',coSF(d.v2f,3)+' m/s','碰撞刚结束后小球 2 的速度；负号表示向左。']);
  rows.push(['碰后总动量',coSF(qt,3)+' kg·m/s','碰撞时间视为极短，三种类型在碰撞瞬间都按动量守恒计算。']);
  rows.push(['碰后总动能',coNum(en.e1,3)+' J','由两个末速度真实计算。']);
  rows.push(['动能损失 Ek−Ek′',coNum(en.loss,3)+' J','动能损失 = Ek − Ek′；弹性碰撞应接近 0。']);
  rows.push(['动能损失比例',en.e0>0?coPct(en.frac*100):'无法定义','损失比例 = (Ek−Ek′)/Ek。完全非弹性是相同初态下末动能最小，不一定是 100%。']);
  rows.push(['恢复系数 e',coNum(d.e,2),'e = 相对分离速度 / 相对接近速度；弹性 e=1，完全非弹性 e=0。']);
 }
 $('readout').innerHTML=coMetrics(rows);
}
function updateCoOutputs(){
 $('coOm1').textContent=(+$('coM1').value).toFixed(3)+' kg';
 $('coOm2').textContent=(+$('coM2').value).toFixed(3)+' kg';
 $('coOv1').textContent=coCtrlSF(+$('coV1').value)+' m/s';
 $('coOv2').textContent=coCtrlSF(+$('coV2').value)+' m/s';
 $('coOe').textContent=(+$('coE').value).toFixed(2);
}
function coRenderAll(){updateCoOutputs();renderCoReadout()}
function coFrame(now){renderCo(now);requestAnimationFrame(coFrame)}
function coSetInputs(vals){for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}}
function coSetType(type){
 coType=type;coStart=performance.now();
 $('coE').disabled=type!=='inelastic';
 [...$('coTypes').children].forEach(x=>x.classList.toggle('on',x.dataset.cotype===type));
 coRenderAll();
}
function coPreset(type,vals){
 coSetType(type);coSetInputs(vals);coStart=performance.now();coRenderAll();
}
function initExplorer(){
 $('coTypes').onclick=e=>{const b=e.target.closest('[data-cotype]');if(b)coSetType(b.dataset.cotype)};
 ['coM1','coM2','coV1','coV2','coE'].forEach(id=>$(id).addEventListener('input',()=>{coStart=performance.now();coRenderAll()}));
 $('coPresetEqual').onclick=()=>coPreset('elastic',{coM1:.6,coM2:.6,coV1:.8,coV2:0});
 $('coPresetHeavy').onclick=()=>coPreset('elastic',{coM1:2,coM2:.02,coV1:.8,coV2:0});
 $('coPresetLight').onclick=()=>coPreset('elastic',{coM1:.02,coM2:2,coV1:.8,coV2:0});
 $('coPresetText').onclick=()=>coPreset('sticky',{coM1:.4,coM2:.2,coV1:.15,coV2:-.1});
 $('coReplay').onclick=()=>{coStart=performance.now()};
 $('coE').disabled=coType!=='inelastic';
 coRenderAll();requestAnimationFrame(coFrame);
}

/* 液体实验台：毛细现象（组合×管径）与表面层分子力（r/r₀）两个模式。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('lqPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b',WATER='#38bdf8',HG='#94a3b8';
const st={mode:'capillary',combo:'waterGlass',dia:1,ratio:1.1};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
const COMBOS={
 waterGlass:{label:'水-玻璃',wetting:true,liquid:'水',color:WATER,scale:1,note:'水浸润玻璃：管内液面上升，液面向上弯（凹液面）。'},
 mercuryGlass:{label:'水银-玻璃',wetting:false,liquid:'水银',color:HG,scale:-.9,note:'水银不浸润玻璃：管内液面下降，液面向下弯（凸液面）。'},
 mercuryLead:{label:'水银-铅',wetting:true,liquid:'水银',color:HG,scale:.8,note:'教材例子：水银浸润铅——管内液面上升；是否浸润由液体和固体两者决定。'}
};
function capH(combo,dia){return COMBOS[combo].scale*95/dia}
function capillary(){
 const c=COMBOS[st.combo],h=capH(st.combo,st.dia);
 let s=xt(340,24,'毛细现象：浸润上升、不浸润下降，管越细越明显','th');
 /* 水槽 */
 const wy=300;
 s+=`<path d="M56 ${wy-60} L56 396 L420 396 L420 ${wy-60}" fill="none" stroke="${GRAY}" stroke-width="3" data-tip="${esc('盛液体的容器。')}"/>`;
 s+=`<path d="M59 ${wy} L417 ${wy} L417 393 L59 393 Z" fill="${WATER}" opacity=".16"/>`;
 s+=xl(59,wy,417,wy,CYAN,2,false,.85)+xt(76,wy-12,'液面','tiny');
 /* 细管 */
 const cx=238,w=14+st.dia*13,xt1=cx-w/2,xt2=cx+w/2;
 s+=xl(xt1,60,xt1,392,GRAY,3)+xl(xt2,60,xt2,392,GRAY,3);
 const yTop=wy-h,bend=(w/2-2)*.42*(c.wetting?1:-1);
 s+=`<path d="M${xt1+2} ${yTop} L${xt1+2} 392 L${xt2-2} 392 L${xt2-2} ${yTop} q${-(w/2-2)} ${bend} ${-(w-4)} 0 Z" fill="${c.color}" opacity=".5" data-tip="${esc(c.wetting?'管内液柱高于容器液面：浸润液体在细管中上升。':'管内液柱低于容器液面：不浸润液体在细管中下降。')}"/>`;
 s+=`<path d="M${xt1+2} ${yTop} q${w/2-2} ${bend} ${w-4} 0" fill="none" stroke="${c.wetting?CYAN:GRAY}" stroke-width="2.6" data-tip="${esc(c.wetting?'向上弯：凹液面（浸润）。':'向下弯：凸液面（不浸润）。')}"/>`;
 /* 管内外高度差标注 */
 const dirUp=h>0;
 s+=xl(xt2+16,wy,xt2+16,yTop,RED,1.6,true,.85)+xh(xt2+16,yTop,dirUp?-Math.PI/2:Math.PI/2,RED,6);
 s+=xt(xt2+26,(wy+yTop)/2,(dirUp?'高':'低')+' '+Math.abs(h).toFixed(0)+'（定性）','ts','start','高度差为定性比例：内径越小越明显，不对应真实数值。');
 /* 拉力/方向箭头 */
 if(c.wetting){
  s+=xa(xt1+6,yTop+2,xt1-6,yTop-30,RED,2.6,'表面张力沿弯月面对管中液体形成向上的拉力。');
  s+=xa(xt2-6,yTop+2,xt2+6,yTop-30,RED,2.6);
 }else{
  s+=xa(xt1+6,yTop-2,xt1-6,yTop+28,RED,2.6,'不浸润时，弯月面边缘的力把液面向下拉。');
  s+=xa(xt2-6,yTop-2,xt2+6,yTop+28,RED,2.6);
 }
 s+=xt(cx,412,'内径 '+st.dia.toFixed(1)+' mm','ts');
 /* 右侧放大弯月面 */
 s+=`<rect x="452" y="46" width="204" height="200" rx="14" fill="var(--surface1)" stroke="${PUR}" stroke-width="2"/>`;
 s+=xt(554,72,'弯月面放大','th');
 const zy=150,zw=120,zx=554-zw/2,zb=(zw/2)*.42*(c.wetting?1:-1);
 s+=xl(zx,96,zx,210,GRAY,2)+xl(zx+zw,96,zx+zw,210,GRAY,2);
 s+=`<path d="M${zx} ${zy} q${zw/2} ${zb} ${zw} 0 L${zx+zw} 210 L${zx} 210 Z" fill="${c.color}" opacity=".4"/>`;
 s+=`<path d="M${zx} ${zy} q${zw/2} ${zb} ${zw} 0" fill="none" stroke="${c.wetting?CYAN:GRAY}" stroke-width="3" data-tip="${esc(c.wetting?'浸润：边缘高、中间低，向上弯（凹液面）。':'不浸润：中间高、边缘低，向下弯（凸液面）。')}"/>`;
 s+=xt(554,232,c.wetting?'凹液面 · 向上弯（浸润）':'凸液面 · 向下弯（不浸润）','tm');
 /* 结论卡 */
 s+=`<rect x="452" y="266" width="204" height="140" rx="13" fill="var(--surface)" stroke="${RED}" stroke-width="1.8"/>`;
 s+=xt(554,288,'教材结论','th');
 s+=xt(554,314,'浸润液体细管中上升','ts');
 s+=xt(554,336,'不浸润液体细管中下降','ts');
 s+=xt(554,358,'管内径越小越明显','ts');
 s+=xt(554,384,'毛细现象不是连通器','tiny');
 return s;
}
/* 分子力定性曲线：F(x)=2(x^-13 - x^-7)，x=r/r₀；x<1 斥力，x>1 引力 */
function forceF(x){return 2*(Math.pow(x,-13)-Math.pow(x,-7))}
function surface(){
 const x=st.ratio;
 let s=xt(340,24,'分子间距决定引力还是斥力：表面层稀疏 → 引力 → 收缩趋势','th');
 /* 左侧两个分子 */
 const x1=120,x2=120+90*(0.72+0.55*(x-0.85)/0.75),my=140;
 const F=forceF(x),attract=F<0;
 s+=xt(190,60,'两个分子（间距按滑块比例示意）','tm');
 s+=xl(x1+14,my,x2-14,my,GRAY,1.2,true,.7);
 if(attract){
  s+=xa(x1+26,my,x1+46,my,RED,2.8,'距离大于 r₀：分子相互吸引，表现为引力。');
  s+=xa(x2-26,my,x2-46,my,RED,2.8);
 }else{
  s+=xa(x1+34,my,x1+58,my,BLUE,2.8,'距离小于 r₀：分子相互推斥，表现为斥力。');
  s+=xa(x2-34,my,x2-58,my,BLUE,2.8);
 }
 s+=xci(x1,my,13,PUR,'var(--surface)','分子示意。')+xci(x2,my,13,PUR,'var(--surface)','分子示意。');
 s+=xt((x1+x2)/2,my+32,'r = '+x.toFixed(2)+' r₀','tm');
 s+=xt(190,196,attract?'表现为引力':'表现为斥力','th','middle',attract?'r 大于 r₀ 时引力占优。':'r 小于 r₀ 时斥力占优。');
 /* 区域对照卡 */
 const inSurface=x>1.02,inInner=x<0.98;
 s+=`<rect x="60" y="216" width="260" height="86" rx="12" fill="var(--surface1)" stroke="${inSurface?RED:GRAY}" stroke-width="${inSurface?2.4:1.4}" data-tip="${esc('表面层分子稀疏，r 略大于 r₀。')}"/>`;
 s+=xt(190,240,'表面层：r 略大于 r₀','tm')+xt(190,264,'分子稀疏 → 引力 → 收缩趋势',inSurface?'th':'ts');
 s+=`<rect x="60" y="316" width="260" height="86" rx="12" fill="var(--surface1)" stroke="${inInner?BLUE:GRAY}" stroke-width="${inInner?2.4:1.4}" data-tip="${esc('液体内部 r 略小于 r₀，表现为斥力。')}"/>`;
 s+=xt(190,340,'液体内部：r 略小于 r₀','tm')+xt(190,364,'分子较密 → 斥力（教材原文）',inInner?'th':'ts');
 /* 右侧力-距离曲线 */
 const gx0=380,gx1=650,gy0=300,gyTop=80;
 function X(v){return gx0+(v-0.85)/(1.6-0.85)*(gx1-gx0)}
 function Y(f){return gy0-Math.max(-2.2,Math.min(2.2,f))/2.2*(gy0-gyTop)}
 let path='';
 for(let i=0;i<=80;i++){const v=0.85+ (1.6-0.85)*i/80,px=X(v),py=Y(forceF(v));path+=(i?'L':'M')+px.toFixed(1)+' '+py.toFixed(1)}
 s+=`<rect x="${gx0-14}" y="${gyTop-24}" width="${gx1-gx0+30}" height="${gy0-gyTop+96}" rx="14" fill="var(--surface1)" stroke="${PUR}" stroke-width="1.8"/>`;
 s+=xl(gx0,Y(0),gx1,Y(0),GRAY,1.4,false,.9,'横轴：F=0 的位置。')+xt(gx1-4,Y(0)-10,'F=0','tiny','end');
 s+=xl(X(1),gy0+56,X(1),gyTop,GRAY,1.3,true,.8,'r = r₀：引力与斥力平衡的位置。')+xt(X(1),gy0+68,'r₀','ts');
 s+=`<path d="${path}" fill="none" stroke="${PUR}" stroke-width="3" data-tip="${esc('分子作用力随距离变化的定性曲线（与第一章相同）：横轴上方为斥力，下方为引力。')}"/>`;
 s+=xt(X(0.92),Y(forceF(0.92))-14,'斥力区','tm')+xt(X(1.35),Y(forceF(1.35))+16,'引力区','tm');
 /* 当前点 */
 const px=X(x),py=Y(F);
 s+=xl(px,gy0+56,px,gyTop,RED,1.2,true,.55);
 s+=xci(px,py,7,attract?RED:BLUE,'var(--surface)','圆点是当前分子间距对应的力。');
 s+=xt(px,py-16,'r='+x.toFixed(2)+'r₀','tiny');
 s+=xt((gx0+gx1)/2,gy0+92,'r/r₀ →','ts');
 return s;
}
function render(){
 let s;
 if(st.mode==='capillary')s=capillary();else s=surface();
 scene.innerHTML=s;
 if(st.mode==='capillary'){
  const c=COMBOS[st.combo],h=capH(st.combo,st.dia);
  readout.innerHTML=metric('模式','毛细现象','液体在细管中的升降。')+metric('组合',c.label+(c.wetting?'（浸润）':'（不浸润）'),'是否浸润取决于液体和固体两者。')+metric('管内径',st.dia.toFixed(1)+' mm','内径越小，毛细现象越明显。')+metric('液面方向',h>0?'上升':'下降','浸润上升、不浸润下降，方向不能反。')+metric('弯月面',c.wetting?'凹液面 · 向上弯':'凸液面 · 向下弯','浸润凹、不浸润凸。')+metric('高度差（定性）',Math.abs(h).toFixed(0),'定性比例，不对应真实数值。');
  panel.innerHTML='<h3>毛细现象的三个要点</h3>第一，方向：浸润液体在细管中上升，不浸润液体在细管中下降——水银在玻璃管里是下降，不是上升。第二，粗细：管的内径越小，现象越明显。第三，成因：浸润时液面弯曲，表面张力沿弯月面对管中液体形成向上的拉力，液柱升到重力与拉力平衡时稳定。毛细现象不是连通器：连通器静止时液面相平，毛细管中浸润液面更高、不浸润更低。另外，是否浸润由液体和固体两者共同决定——水银不浸润玻璃，却浸润铅。';
 }else{
  const F=forceF(st.ratio),attract=F<0,zone=st.ratio>1.02?'接近表面层情形':st.ratio<0.98?'接近液体内部情形':'接近平衡位置 r₀';
  readout.innerHTML=metric('模式','表面层分子','分子力随距离的转换。')+metric('分子间距',st.ratio.toFixed(2)+' r₀','r₀ 是引力斥力平衡距离。')+metric('作用力表现',attract?'引力':'斥力','小于 r₀ 斥力，大于 r₀ 引力。')+metric('对应区域',zone,'表面层 r 略大于 r₀；内部 r 略小于 r₀。')+metric('微观链条','稀疏→引力→收缩','方向不能反。')+metric('表面张力','使液面绷紧','收缩趋势的力学表现。');
  panel.innerHTML='<h3>从分子力到表面张力</h3>教材的微观解释分三步，方向不能反。第一步，液体表面有一层跟气体接触的薄层，叫表面层；表面层分子比较稀疏，分子间距离 r 略大于 r₀。第二步，根据分子力与距离的关系，r 略大于 r₀ 时分子间作用力表现为引力（液体内部 r 略小于 r₀，表现为斥力）。第三步，表面层分子相互吸引，使液体表面具有收缩趋势；宏观上表现为表面张力——与液面相切、与分界线垂直、使液面绷紧。注意是“稀疏才有引力、引力导致收缩”，不是液面先被什么拉住。';
 }
}
function sync(){
 $('lqOD').textContent=st.dia.toFixed(1)+' mm';
 $('lqOR').textContent=st.ratio.toFixed(2)+' r₀';
 $('lqDiaCtl').style.display=st.mode==='capillary'?'':'none';
 $('lqRCtl').style.display=st.mode==='surface'?'':'none';
 $('lqCombos').style.display=st.mode==='capillary'?'grid':'none';
 document.querySelectorAll('[data-lqmode]').forEach(b=>b.classList.toggle('on',b.dataset.lqmode===st.mode));
 document.querySelectorAll('[data-lqcombo]').forEach(b=>b.classList.toggle('on',b.dataset.lqcombo===st.combo));
 render();
}
function setDia(v){st.dia=clampNum(+v,0.5,4);$('lqDia').value=st.dia;sync()}
function setR(v){st.ratio=clampNum(+v,0.85,1.6);$('lqR').value=st.ratio;sync()}
$('lqDia').addEventListener('input',()=>setDia($('lqDia').value));
$('lqR').addEventListener('input',()=>setR($('lqR').value));
document.querySelectorAll('[data-lqmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.lqmode;sync()});
document.querySelectorAll('[data-lqcombo]').forEach(b=>b.onclick=()=>{st.combo=b.dataset.lqcombo;sync()});
window.liquidsData=function(){
 const c=COMBOS[st.combo],h=capH(st.combo,st.dia),F=forceF(st.ratio);
 return{
  beats:BEATS.length,mode:st.mode,combo:st.combo,dia:st.dia,ratio:st.ratio,
  height:h,rising:h>0,wetting:c.wetting,
  meniscus:c.wetting?'concave-up':'convex-down',
  thinnerStronger:(()=>{const a=Math.abs(capH(st.combo,0.5)),b=Math.abs(capH(st.combo,4));return a>b})(),
  force:{value:F,attractive:F<0,repulsiveAtSmallR:forceF(0.9)>0,attractiveAtLargeR:forceF(1.1)<0},
  facts:{
   surfaceChain:'表面层分子稀疏 → r 略大于 r₀ → 表现为引力 → 表面收缩趋势',
   interior:'液体内部 r 略小于 r₀，分子间作用力表现为斥力',
   surfaceTension:'与液面相切、与分界线垂直，使液体表面绷紧',
   tensionIsTendency:'表面张力是收缩趋势的表现，不是表面的拉膜',
   wettingDepends:'与液体和固体两种物质的性质都有关系',
   mercuryGlass:'不浸润',mercuryLead:'浸润',waterGlass:'浸润',
   capillaryRule:'浸润液体在细管中上升，不浸润液体在细管中下降；内径越小越明显',
   mercuryCapillary:'水银在玻璃细管中下降，不是上升',
   notCommunicatingVessels:true,
   soapLoop:'刺破圈内薄膜后，圈外膜收缩把棉线圈拉成圆形',
   liquidCrystal:'介于固态和液态之间，既有流动性，又在一定程度上具有晶体分子规则排列的性质',
   lcAnisotropy:'沿分子长轴方向折射率不同于沿短轴方向',
   lcd:'电压改变分子排列，旋光性改变，控制亮暗；驱动电压小于 5 V'
  }
 };
};
sync();
}

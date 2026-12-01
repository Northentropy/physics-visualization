/* 分子动能和分子势能实验台：Ep-r/F-r 联动 + 同温分子动能比较 + 内能构成辨析。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('mePanel');
const st={mode:'potential',r:1.35,dir:-1,anchorR:null,temp:0,t2:20,vol:1,speed:0};
const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<3)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.4)*ux,by=y2-Math.min(10,len*.4)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xc(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function xrnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function sig(v,d=3){if(Math.abs(v)<.0005&&v!==0)return v.toExponential(1);return String(+v.toPrecision(d))}
function fmtSigned(v,d=2){return (v>0?'+':'')+(+v.toPrecision(d))}
function forceState(r){const f=meF(r);return Math.abs(f)<1e-8?'合力为 0':f>0?'合力表现为斥力':'合力表现为引力'}
function fmtEnergy(v){
 const av=Math.abs(v);
 const num=av>0&&av<.01?v.toExponential(1):v.toFixed(2);
 return (v>0?'+':'')+num+'（相对）';
}
function segmentEndpoints(){
 /* 尚未实际拖动时，用沿当前方向的一段微小假设移动显示趋势；
    一旦拖动，就累计同方向连续移动的起点，方向反转时重新起算。 */
 if(st.anchorR===null)return{a:clamp(st.r-st.dir*.08,.78,2.2),b:st.r,hypothetical:true};
 return{a:st.anchorR,b:st.r,hypothetical:false};
}
function netWorkInfo(a,b){
 const ua=meU(a),ub=meU(b),du=ub-ua,w=-du,eps=1e-5;
 const crossed=Math.min(a,b)<1&&Math.max(a,b)>1;
 const netW=Math.abs(w)<eps?'净功约 0':w>0?'净功为正':'净功为负';
 const netEp=Math.abs(du)<eps?'势能几乎不变':du<0?'势能净减小':'势能净增大';
 const work=crossed?'跨 r₀：先正后负':Math.abs(w)<eps?'净功约 0':w>0?'分子力做正功':'分子力做负功';
 const detail=(crossed?'路径跨过 r₀：到达最低点前做正功、势能下降，越过最低点后做负功、势能上升；':'路径不跨过 r₀；')+'净功 '+fmtEnergy(w)+'，势能变化 '+fmtEnergy(du)+'。';
 return{a,b,ua,ub,du,w,crossed,work,ep:netEp,netW,netEp,detail,sign:Math.abs(w)<eps?0:w>0?1:-1};
}
function currentMoveInfo(){const q=segmentEndpoints();return{...netWorkInfo(q.a,q.b),hypothetical:q.hypothetical}}
function setMoleculeR(v){
 v=clamp(v,.78,2.2);
 const old=st.r;
 if(Math.abs(v-old)<1e-9)return false;
 const dir=v>old?1:-1;
 if(st.anchorR===null||dir!==st.dir)st.anchorR=old;
 st.dir=dir;st.r=v;
 return true;
}

/* ---- 势能-力联动 ---- */
function pairMini(cx,cy,r,dir){
 const sep=70+50*(r-.78)/(2.2-.78),x1=cx-sep/2,x2=cx+sep/2,f=meF(r);
 let s=xc(x1,cy,14,BLUE,'var(--surface)','分子 A 固定。')+xc(x2,cy,14,ORANGE,'var(--surface)','分子 B 可移动。');
 s+=xt(x1,cy-25,'A','tm')+xt(x2,cy-25,'B','tm');
 if(Math.abs(f)<1e-8)s+=xt(cx,cy-51,'合力为 0','th');
 else if(f>0){s+=xa(x1-5,cy,x1-44,cy,RED,3)+xa(x2+5,cy,x2+44,cy,RED,3)+xt(cx,cy-51,'合力表现为斥力','th')}
 else{s+=xa(x1+5,cy,x1+38,cy,GREEN,3)+xa(x2-5,cy,x2-38,cy,GREEN,3)+xt(cx,cy-51,'合力表现为引力','th')}
 const mx=x2+dir*46;
 s+=xa(x2,cy+32,mx,cy+32,GRAY,2.7)+xt(cx,cy+51,dir<0?'当前方向：靠近':'当前方向：远离','tiny');
 return s;
}
function graphPotential(mark){
 const x0=306,x1=635,rmin=.7,rmax=2.3,X=r=>x0+(x1-x0)*(r-rmin)/(rmax-rmin);
 const fz=151,ez=287;
 const fmax=meF(.7);let fmin=0;for(let r=.7;r<=2.3;r+=.005)fmin=Math.min(fmin,meF(r));
 const vf=f=>f>=0?Math.log10(1+f)/Math.log10(1+fmax):-Math.sqrt(Math.abs(f)/Math.abs(fmin));
 const umax=meU(.7),vu=u=>u>=0?Math.log10(1+u)/Math.log10(1+umax):-Math.sqrt(-u);
 const YF=f=>fz-vf(f)*43,YE=u=>ez-vu(u)*49;
 let s='';
 s+=`<rect x="286" y="64" width="366" height="333" rx="15" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".68"/>`;
 s+=xt(469,82,'F-r 与 Ep-r 联动','th');
 s+=xl(x0,fz,x1+7,fz,GRAY,1.3)+xh(x1+7,fz,0,GRAY,5)+xl(x0,fz,x0,100,GRAY,1.3)+xh(x0,100,-Math.PI/2,GRAY,5)+xl(x0,fz,x0,198,GRAY,1);
 const fp=[];for(let i=0;i<=150;i++){const r=rmin+(rmax-rmin)*i/150;fp.push([X(r),YF(meF(r))])}
 s+=`<polyline points="${fp.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${PUR}" stroke-width="3.2" data-tip="${esc('力曲线：横轴上方合力表现为斥力，下方合力表现为引力。')}"/>`;
 s+=xt(x0+9,105,'合力表现为斥力','tiny','start')+xt(x0+9,190,'合力表现为引力','tiny','start')+xt(x0-8,100,'F','tiny','end');
 s+=xl(x0,ez,x1+7,ez,GRAY,1.3)+xh(x1+7,ez,0,GRAY,5)+xl(x0,ez,x0,225,GRAY,1.3)+xh(x0,225,-Math.PI/2,GRAY,5)+xl(x0,ez,x0,364,GRAY,1);
 const ep=[];for(let i=0;i<=150;i++){const r=rmin+(rmax-rmin)*i/150;ep.push([X(r),YE(meU(r))])}
 s+=`<polyline points="${ep.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3.5" data-tip="${esc('势能曲线：无穷远为零，r₀ 处最小且为负。')}"/>`;
 s+=xt(x0-8,225,'Ep','tiny','end')+xt(x1-4,ez-14,'无穷远 Ep=0','tiny','end');
 const xr0=X(1);
 s+=xl(xr0,95,xr0,366,GREEN,1.5,true,.9)+xt(xr0,382,'r₀','tm');
 s+=xc(xr0,YF(meF(1)),4.8,GREEN,'var(--surface)','r₀ 处合力为 0。')+xc(xr0,YE(meU(1)),6,RED,'var(--surface)','r₀ 处分子势能最小，按无穷远为零点时是负值。');
 s+=xt(xr0+8,YE(meU(1))+16,'最小值<0','tiny','start');
 const xm=X(mark);s+=xc(xm,YF(meF(mark)),6,ORANGE,'var(--surface)','当前间距对应的力。')+xc(xm,YE(meU(mark)),6,ORANGE,'var(--surface)','当前间距对应的势能。');
 const zx=X(1/ME_A);s+=xc(zx,ez,4,YELLOW,'var(--surface)','零线交叉处在 r₀ 左侧；这里不是最小点。');
 return s;
}
function renderPotential(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const r=st.r,u=meU(r),state=forceState(r),mv=currentMoveInfo();
 const nearR0=Math.abs(r-1)<.006;
 const cardWork=nearR0?'在 r₀ 最低点附近':mv.crossed?'跨 r₀：'+mv.netW:mv.work;
 const cardEp=nearR0?'向两侧移动势能上升':mv.crossed?'先做正功后做负功':mv.ep;
 let s=xt(340,24,'拖动间距：看力、功和势能怎样联动','th');
 s+=`<rect x="28" y="64" width="238" height="333" rx="15" fill="var(--surface1)" stroke="${CYAN}" stroke-width="1.8"/>`+xt(147,84,'双分子模型','th');
 s+=pairMini(147,177,r,st.dir);
 s+=xt(147,260,'r/r₀ = '+r.toFixed(2),'tm')+xt(147,283,'红：合力表现为斥力','tiny')+xt(147,301,'绿：合力表现为引力','tiny');
 s+=`<rect x="52" y="315" width="190" height="58" rx="11" fill="var(--surface1)" stroke="${mv.sign>0?GREEN:mv.sign<0?RED:GRAY}" stroke-width="1.7"/>`+xt(147,337,cardWork,'th')+xt(147,360,cardEp,'tiny');
 s+=graphPotential(r);
 scene.innerHTML=s;
 readout.innerHTML=metric('分子间距','r = '+r.toFixed(2)+' r₀','r₀ 是分子间作用力为零的位置。')+metric('力表现',state,'斥力取正、引力取负，与分子动理论一致；引力和斥力分量始终同时存在。')+metric('分子势能 Ep',fmtSigned(u,3)+'（相对）','无穷远取 0；r₀ 处为 -1.00，是最小值。')+metric('当前路径净功',mv.work+'，'+fmtEnergy(mv.w),'按移动前后的势能差计算：W = −ΔEp。')+metric('势能变化',mv.ep,mv.detail);
 panel.innerHTML='<h3>为什么 r₀ 处势能最小？</h3>从无穷远靠近时，r>r₀ 阶段合力表现为引力，做正功，势能不断降低；到 r₀ 时合力为零。越过 r₀ 继续靠近后，合力表现为斥力，做负功，势能转为升高，所以最低点只能在 r₀。取无穷远为零点时，这个最低点是负值。<br>当前路径：r/r₀ '+mv.a.toFixed(2)+' → '+mv.b.toFixed(2)+'。'+mv.detail+(mv.crossed?'不能用移动后的瞬时力方向代替整段路径的净功。':'');
}

/* ---- 温度与分子动能 ---- */
function gasRow(y,name,mass,col,speed,krel){
 const x0=78,key=name.includes('氢')?'hydrogen':'oxygen';
 let s=`<rect x="45" y="${y-58}" width="590" height="112" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="1.8"/>`;
 s+=xt(82,y-27,name,'th','start')+xt(82,y+2,'相对分子质量 '+mass,'ts','start');
 s+=`<rect x="205" y="${y-44}" width="160" height="18" rx="6" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="205" y="${y-44}" width="${160*Math.min(1,krel/1.5)}" height="18" rx="6" fill="${col}" opacity=".72" data-tip="${esc('同温度下两种气体平均动能相同；条长表示相对大小。')}"/>`;
 s+=xt(205,y-55,'平均动能','tm','start')+xt(374,y-35,'相同','th','start');
 const len=35*speed/425;
 s+=xt(205,y+21,'平均速率估算','tm','start')+`<g data-speed-arrow="${key}" data-arrow-len="${len.toFixed(3)}">`+xa(315,y+22,315+len,y+22,ORANGE,3.6)+`</g>`+xt(610,y+22,Math.round(speed)+' m/s','tm','end');
 for(let i=0;i<6;i++){const xx=430+i*24,yy=y-8+((i%2)*14);s+=xc(xx,yy,4,col,'','圆点表示大量分子；数量只作示意。',.75)}
 return s;
}
function renderKinetic(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const tk=273+st.temp,krel=tk/273,oSpeed=425*Math.sqrt(tk/273),hSpeed=4*oSpeed;
 let s=xt(340,25,'同一温度：平均动能相同，质量不同则平均速率不同','th');
 s+=xt(340,49,'数值是同温度理想气体统计分布的估算量级','ts');
 s+=gasRow(137,'氢气 H₂','2',CYAN,hSpeed,krel);
 s+=gasRow(278,'氧气 O₂','32',PUR,oSpeed,krel);
 s+=xt(340,382,'升温时两者平均动能一起增大；但同一温度下两行的动能条始终一样长','tm');
 scene.innerHTML=s;
 readout.innerHTML=metric('温度',st.temp+' ℃','实验台内部用热力学温度比较相对变化。')+metric('氢气平均动能',krel.toFixed(2)+'（相对）','以 0 ℃时为 1。')+metric('氧气平均动能',krel.toFixed(2)+'（相对）','同温度下相等。')+metric('平均速率比','H₂ : O₂ ≈ 4 : 1','理想气体中平均速率与分子质量平方根成反比；质量比 2:32。')+metric('单个分子','没有温度','温度是大量分子的统计概念。');
 panel.innerHTML='<h3>同温度是不是同速率？</h3>不是。温度标志的是分子热运动平均动能，不直接规定速率。Ek = ½mv²，同样的平均动能下，质量较小的氢气分子平均速率更大，质量较大的氧气分子平均速率更小。严格说，平均动能直接对应的是均方速率；对同温度理想气体的同种统计分布，平均速率也按质量的平方根反比缩放。这里比较的是大量分子的统计平均；某个氢气分子也可能比某个氧气分子慢。';
}

/* ---- 内能构成辨析 ---- */
function renderInternal(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const tk=273+st.t2,krel=tk/293;
 let s=xt(340,25,'内能：分子热运动动能 + 分子势能；整体机械能不算入内能','th');
 s+=`<rect x="42" y="63" width="250" height="280" rx="15" fill="#e0f2fe" stroke="${CYAN}" stroke-width="1.8"/>`+xt(167,85,'物体内部的分子','th');
 const sc=.75+krel*.28;
 for(let i=0;i<28;i++){
  const x=75+xrnd(i)*180,y=116+xrnd(i+50)*160,a=xrnd(i+90)*Math.PI*2,l=(10+xrnd(i+130)*16)*sc;
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,i%5?BLUE:RED,1.5)+xc(x,y,3.8,i%5?BLUE:RED,'','分子无规则热运动；箭头长短只表示温度相对高低。',.82);
 }
 s+=xt(167,307,'温度 '+st.t2+' ℃：热运动动能部分 '+krel.toFixed(2)+'×','tm');
 s+=`<rect x="323" y="63" width="145" height="280" rx="15" fill="var(--surface1)" stroke="${BLUE}" stroke-width="1.8"/>`+xt(395,85,'体积影响','th');
 const sep=22+14*(st.vol-.8)/.4;
 for(let i=0;i<9;i++)s+=xc(360+(i%3)*sep,135+Math.floor(i/3)*sep,5,BLUE,'','分子间距随体积改变的示意。');
 s+=xt(395,246,'体积 '+st.vol.toFixed(2)+'×','tm')+xt(395,275,'间距改变','tm')+xt(395,303,'势能会改变','th')+xt(395,328,'正负不能单判','tiny');
 s+=`<rect x="498" y="63" width="145" height="280" rx="15" fill="var(--surface1)" stroke="${ORANGE}" stroke-width="1.8"/>`+xt(570,85,'整体运动','th');
 s+=xc(570,177,27,ORANGE,'var(--surface)','物体整体。')+xa(570,177,570+st.speed*2.2,177,PUR,4)+xt(570,222,'整体速度 '+st.speed+' m/s','tm')+xt(570,265,'属于机械能','th')+xt(570,294,'不计入内能','tm');
 s+=`<rect x="82" y="365" width="516" height="44" rx="12" fill="var(--surface1)" stroke="${RED}" stroke-width="1.8"/>`+xt(340,387,'内能是状态量；不能说物体“含有热量”','th');
 scene.innerHTML=s;
 const tempTrend=st.t2>20?'比 20 ℃时大':st.t2<20?'比 20 ℃时小':'参考状态';
 readout.innerHTML=metric('分子平均动能',tempTrend,'温度是平均动能的标志。')+metric('体积影响','分子势能会改变','教材只说与体积有关，不给普遍单调规则。')+metric('整体速度',st.speed+' m/s','整体运动动能属于机械能。')+metric('对内能贡献','0','整体机械运动对内能没有贡献。')+metric('内能表述','物体具有内能','不能说物体含有热量。');
 panel.innerHTML='<h3>温度和体积都影响内能吗？</h3>一般说来会。温度改变分子热运动平均动能，体积改变分子间距离、从而改变分子势能，所以温度和体积变化时内能一般都会改变。但整体速度对应的机械动能不属于内能；足球停下来仍有内能，举高物体增加的也不是分子势能。势能随体积如何增减不能脱离初态、物质和过程只凭“变大/变小”判断。';
}

function sync(){
 $('meOR').textContent=st.r.toFixed(2);
 $('meOTemp').textContent=st.temp+' ℃';
 $('meOT2').textContent=st.t2+' ℃';
 $('meOV').textContent=st.vol.toFixed(2)+'×';
 $('meOSpeed').textContent=st.speed+' m/s';
 $('meRBox').classList.toggle('hidden',st.mode!=='potential');
 $('meTempBox').classList.toggle('hidden',st.mode!=='kinetic');
 $('meT2Box').classList.toggle('hidden',st.mode!=='internal');
 $('meVBox').classList.toggle('hidden',st.mode!=='internal');
 $('meSpeedBox').classList.toggle('hidden',st.mode!=='internal');
 $('meMoveBtns').classList.toggle('hidden',st.mode!=='potential');
 document.querySelectorAll('[data-memode]').forEach(q=>q.classList.toggle('on',q.dataset.memode===st.mode));
 if(st.mode==='kinetic')renderKinetic();else if(st.mode==='internal')renderInternal();else renderPotential();
}
document.querySelectorAll('[data-memode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.memode;sync()});
document.querySelectorAll('[data-memove]').forEach(b=>b.onclick=()=>{setMoleculeR(st.r+(+b.dataset.memove)*.08);$('meR').value=st.r;sync()});
$('meR').addEventListener('input',()=>{setMoleculeR(+$('meR').value);sync()});
$('meTemp').addEventListener('input',()=>{st.temp=+$('meTemp').value;sync()});
$('meT2').addEventListener('input',()=>{st.t2=+$('meT2').value;sync()});
$('meV').addEventListener('input',()=>{st.vol=+$('meV').value;sync()});
$('meSpeed').addEventListener('input',()=>{st.speed=+$('meSpeed').value;sync()});
window.molecularEnergyData=function(){
 const tk=273+st.temp,oSpeed=425*Math.sqrt(tk/273),hSpeed=4*oSpeed;
 const mv=currentMoveInfo(),crossOut=netWorkInfo(.96,1.04),crossIn=netWorkInfo(1.04,.96);
 return{
  mode:st.mode,beats:BEATS.length,
  potential:{
   r:st.r,dir:st.dir,epAt1:meU(1),epAt08:meU(.8),epAt16:meU(1.6),forceAt08:meF(.8),forceAt1:meF(1),forceAt16:meF(1.6),
   minAtR0:meU(1)<meU(.8)&&meU(1)<meU(1.6),minNegative:meU(1)<0,zeroAtInfinityLimit:Math.abs(meU(8))<.01,
   workNearFrom16:meF(1.6)*(-1)>0?'positive':'wrong',workNearFrom08:meF(.8)*(-1)<0?'negative':'wrong',workOutFrom16:meF(1.6)*(1)<0?'negative':'wrong',
   segment:{from:mv.a,to:mv.b,crossed:mv.crossed,du:mv.du,w:mv.w,hypothetical:mv.hypothetical,workText:mv.work,epText:mv.ep,detail:mv.detail},
   crossing:{
    outward:{from:crossOut.a,to:crossOut.b,crossed:crossOut.crossed,du:crossOut.du,w:crossOut.w,netPositive:crossOut.w>0,netNegative:crossOut.w<0,workText:crossOut.work,epText:crossOut.ep,detail:crossOut.detail},
    inward:{from:crossIn.a,to:crossIn.b,crossed:crossIn.crossed,du:crossIn.du,w:crossIn.w,netPositive:crossIn.w>0,netNegative:crossIn.w<0,workText:crossIn.work,epText:crossIn.ep,detail:crossIn.detail}
   }
  },
  kinetic:{temp:st.temp,krel:(273+st.temp)/273,hMean:hSpeed,oMean:oSpeed,equalAverageKinetic:true,speedRatio:hSpeed/oSpeed,singleMoleculeTemperature:false,arrowRatioExact:true,meanSquareSpeedNote:true},
  internal:{temp:st.t2,volume:st.vol,speed:st.speed,mechanicalSpeedContributes:false,volumeAffectsPotential:true,universalMonotonicVolumeRule:false,containsHeatWording:false}
 };
};
sync();
}

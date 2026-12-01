/* 分子运动速率分布实验台：可调温度分布 + 随机抽样 + 分子撞壁压强。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('msdPanel');
const st={mode:'dist',temp:0,density:1,seed:7,samples0:[],samples100:[]};
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
const BINS=['100以下','100～200','200～300','300～400','400～500','500～600','600～700','700～800','800～900','900以上'];
const T0=[1.4,8.1,17.0,21.4,20.4,15.1,9.2,4.5,2.0,0.9];
const T100=[0.7,5.4,11.9,17.4,18.6,16.7,12.9,7.9,4.6,3.9];
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<3)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.4)*ux,by=y2-Math.min(10,len*.4)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xc(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function lcg(){st.seed=(st.seed*1664525+1013904223)>>>0;return st.seed/4294967296}
function maxwellRaw(v,T){return v*v*Math.pow(T,-1.5)*Math.exp(-v*v/(500*T))}
function curveInfo(Tc){
 const T=273+Tc;let peak=0,pv=0,area=0;
 for(let v=0;v<=2000;v+=2){const f=maxwellRaw(v,T);area+=f*2;if(f>peak){peak=f;pv=v}}
 const half=peak/2;let left=0,right=2000,seen=false;
 for(let v=0;v<=2000;v+=1){
  const f=maxwellRaw(v,T);
  if(!seen&&f>=half){left=v;seen=true}
  if(seen&&v>pv&&f<half){right=v;break}
 }
 return{peak,pv,area,halfWidth:right-left,halfLeft:left,halfRight:right};
}
function randNormal(){
 let u=0,v=0,s=0;
 do{u=lcg()*2-1;v=lcg()*2-1;s=u*u+v*v}while(s>=1||s===0);
 return Math.sqrt(-2*Math.log(s)/s)*u;
}
function sampleSpeed(Tc){
 const sigma=265*Math.sqrt((273+Tc)/273);
 let speed=0;
 do{speed=Math.hypot(randNormal(),randNormal(),randNormal())*sigma}while(speed>940);
 return speed;
}
function genSamples(){
 st.samples0=[];st.samples100=[];
 for(let i=0;i<24;i++){st.samples0.push(sampleSpeed(0));st.samples100.push(sampleSpeed(100))}
}
function interpBins(t){
 const f=t/100;return T0.map((v,i)=>v+(T100[i]-v)*f);
}
function peakIndex(arr){let k=0;for(let i=1;i<arr.length;i++)if(arr[i]>arr[k])k=i;return k}
function pctSum(arr,a,b){return arr.slice(a,b+1).reduce((x,y)=>x+y,0)}

/* ---- 速率分布 ---- */
function renderDist(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const arr=interpBins(st.temp),pk=peakIndex(arr);
 const x0=56,y0=336,cw=57,scale=8.5;
 let s=xt(340,25,'氧气分子速率分布：中间多、两头少','th');
 const exact=st.temp===0||st.temp===100;
 s+=xt(340,48,(exact?'柱高为教材 '+st.temp+' ℃数据':'中间温度柱高为教学插值')+'；平滑曲线为形状示意','ts');
 for(let j=0;j<10;j++){
  const x=x0+j*cw,h=arr[j]*scale,col=j===pk?ORANGE:BLUE;
  s+=`<rect x="${x+5}" y="${y0-h}" width="38" height="${h}" rx="4" fill="${col}" opacity="${j===pk?.76:.48}" data-tip="${esc(BINS[j]+' m/s：约 '+arr[j].toFixed(1)+'%')}"/>`;
  if(j%2===0||j===9)s+=xt(x+24,y0+17,BINS[j].replace('～','-'),'tiny');
  if(j===pk)s+=xt(x+24,y0-h-13,arr[j].toFixed(1)+'%','tm');
 }
 s+=xl(x0,y0,632,y0,GRAY,1.5)+xh(632,y0,0,GRAY,6)+xt(632,y0+38,'v/(m·s⁻¹)','tiny','end');
 const info=curveInfo(st.temp),base=curveInfo(0),sc=150/base.peak;
 const pts=[];for(let v=1;v<=940;v+=12){const x=x0+v/950*(620-x0),y=y0-maxwellRaw(v,273+st.temp)*sc;pts.push([x,y])}
 s+=`<polyline points="${pts.map(p=>p.map(q=>q.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" data-tip="${esc('红色平滑曲线表示连续化分布形状。温度升高时右移、峰值下降并变宽。')}"/>`;
 const px=x0+info.pv/950*(620-x0),py=y0-info.peak*sc;
 s+=xc(px,py,6,RED,'var(--surface)','当前温度曲线峰值；只用于看移动方向和形状。')+xl(px,py,px,y0,RED,1.2,true,.65);
 const mid=pctSum(arr,2,6),high=pctSum(arr,6,9),low=arr[0];
 scene.innerHTML=s;
 readout.innerHTML=metric('当前温度',st.temp+' ℃','实验台用摄氏温度做控制量。')+metric('比例最大区间',BINS[pk]+' m/s','0 ℃教材峰值区间为300～400 m/s；100 ℃为400～500 m/s。')+metric('200～700 m/s 合计',mid.toFixed(1)+'%','中间速率分子占大多数。')+metric('600 m/s 以上',high.toFixed(1)+'%','温度升高时高速尾部比例增大。')+metric('100 m/s 以下',low.toFixed(1)+'%','高温下低速分子仍存在，不会消失。');
 panel.innerHTML='<h3>温度升高，是不是每个分子都变快？</h3>不是。温度升高改变的是大量分子的统计分布：高速分子比例增加，平均速率增大，曲线整体右移、峰值下降并变宽。但 100 ℃时仍有低速分子，0 ℃时也有少量高速分子；分布不能预言某一个分子的速率。';
}

/* ---- 抽样辨析 ---- */
function sampleRowSvg(arr,y,color,label){
 const x0=82,x1=620;
 let s=xt(74,y,label,'tm','end');
 s+=xl(x0,y,x1,y,GRAY,1.1,false,.4);
 for(let i=0;i<arr.length;i++){const v=arr[i],x=x0+v/950*(x1-x0);s+=xc(x,y+(rnd(i*37+y)-.5)*18,4,color,'var(--surface)',label+'随机分子，速率约 '+Math.round(v)+' m/s。',.86)}
 const mean=arr.reduce((a,b)=>a+b,0)/arr.length,mx=x0+mean/950*(x1-x0);
 s+=xl(mx,y-22,mx,y+22,ORANGE,2.2)+xt(mx,y-31,'均值 '+Math.round(mean),'tiny');
 return s;
}
function renderSample(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 if(!st.samples0.length)genSamples();
 let s=xt(340,25,'随机抽样：分布重叠，单个分子无法预言','th');
 s+=xt(340,49,'每个圆点是一次随机抽到的氧气分子；横轴为速率','ts');
 for(const v of [100,300,500,700,900]){const x=82+v/950*538;s+=xl(x,86,x,336,GRAY,.8,true,.28)+xt(x,354,v+' m/s','tiny')}
 s+=sampleRowSvg(st.samples0,145,BLUE,'0 ℃');
 s+=sampleRowSvg(st.samples100,262,RED,'100 ℃');
 const m0=st.samples0.reduce((a,b)=>a+b,0)/st.samples0.length,m1=st.samples100.reduce((a,b)=>a+b,0)/st.samples100.length;
 const low100=st.samples100.filter(v=>v<300).length,high0=st.samples0.filter(v=>v>600).length;
 s+=`<rect x="76" y="372" width="528" height="42" rx="11" fill="var(--surface1)" stroke="${ORANGE}" stroke-width="1.6"/>`+xt(340,393,'100 ℃组仍有 '+low100+' 个低于 300 m/s；0 ℃组也有 '+high0+' 个高于 600 m/s','th');
 scene.innerHTML=s;
 readout.innerHTML=metric('0 ℃样本均值',Math.round(m0)+' m/s','24个随机分子的样本均值，会有统计涨落。')+metric('100 ℃样本均值',Math.round(m1)+' m/s','通常比0 ℃大，但不能保证每个个体更大。')+metric('100 ℃仍低于300',low100+' 个','高温分布仍有低速尾部。')+metric('0 ℃仍高于600',high0+' 个','低温分布仍有高速尾部。')+metric('单个分子','无法预言','统计规律只对大量分子有意义。');
 panel.innerHTML='<h3>为什么不能看一个分子下结论？</h3>因为温度升高说的是分布变化，不是每个分子的确定变化。两组样本的速率范围始终重叠：100 ℃组会有低速分子，0 ℃组也会有高速分子。随机抽样每次都会涨落，样本越多，整体分布才越稳定。';
}

/* ---- 撞壁压强 ---- */
const gas={mols:[],impacts:[],last:0,simTime:0};
function targetCount(){return Math.round(30*st.density)}
function resetGas(){
 gas.mols=[];gas.impacts=[];gas.simTime=0;gas.last=performance.now();
 const n=targetCount();
 for(let i=0;i<n;i++){
  const a=rnd(i+11)*Math.PI*2,sp=150+rnd(i+19)*95;
  gas.mols.push({x:78+rnd(i+2)*500,y:88+rnd(i+5)*225,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:4+rnd(i+33)*1.8,turn:rnd(i+50)});
 }
}
function speedScale(){return Math.sqrt((273+st.temp)/273)}
function stepGas(now){
 const dt=Math.min(.045,(now-gas.last)/1000||.016);gas.last=now;gas.simTime+=dt;
 const n=targetCount();
 while(gas.mols.length<n){const a=Math.random()*Math.PI*2,sp=90;gas.mols.push({x:90+Math.random()*480,y:95+Math.random()*210,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:4+Math.random()*1.7,turn:Math.random()})}
 if(gas.mols.length>n)gas.mols.length=n;
 const sc=speedScale();
 for(const m of gas.mols){
  m.turn-=dt;
  if(m.turn<=0){m.turn=.7+Math.random()*1.7;const sp=Math.hypot(m.vx,m.vy),a=Math.random()*Math.PI*2;m.vx=Math.cos(a)*sp;m.vy=Math.sin(a)*sp}
  m.x+=m.vx*sc*dt;m.y+=m.vy*sc*dt;
  if(m.x<62+m.r){m.x=62+m.r;m.vx=Math.abs(m.vx)}
  if(m.x>596-m.r){
   m.x=596-m.r;
   if(m.vx>0){gas.impacts.push({t:gas.simTime,y:m.y,v:Math.abs(m.vx)*sc});m.vx=-Math.abs(m.vx)}
  }
  if(m.y<76+m.r){m.y=76+m.r;m.vy=Math.abs(m.vy)}
  if(m.y>330-m.r){m.y=330-m.r;m.vy=-Math.abs(m.vy)}
 }
 while(gas.impacts.length&&gas.impacts[0].t<gas.simTime-2)gas.impacts.shift();
}
function gasSvg(){
 let s=`<rect x="52" y="65" width="556" height="276" rx="18" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2"/>`;
 s+=`<rect x="596" y="65" width="14" height="276" rx="5" fill="${GRAY}" opacity=".78" data-tip="${esc('右侧面代表被研究的器壁。')}"/>`;
 s+=xt(340,28,'大量分子频繁撞击器壁，产生持续稳定压力','th')+xt(340,52,'橙色短线是最近 2 秒右侧器壁受到的撞击','ts');
 for(const m of gas.mols){
  const sp=Math.hypot(m.vx,m.vy);
  s+=xc(m.x,m.y,m.r,BLUE,'','气体分子；数量和速率只作趋势示意。',.82);
  if(sp>95)s+=xl(m.x-m.vx*.09,m.y-m.vy*.09,m.x,m.y,BLUE,1,false,.45);
 }
 for(const q of gas.impacts){
  const age=gas.simTime-q.t,op=Math.max(.08,1-age/2);
  s+=xl(601,q.y-8,620,q.y,ORANGE,3,false,op,'一次撞壁：单个撞击短促，大量撞击合起来连续。')+xl(620,q.y,601,q.y+8,ORANGE,3,false,op);
 }
 const recent=gas.impacts.length,avgv=recent?gas.impacts.reduce((a,b)=>a+b.v,0)/recent:0;
 s+=xt(70,374,'温度 '+st.temp+' ℃','tm','start')+xt(610,374,'近2秒撞壁 '+recent+' 次','tm','end');
 s+=xt(340,405,'单个撞击间断；大量撞击总效果连续、均匀。读数只表示相对趋势。','ts');
 return{s,recent,avgv};
}
function renderPressureFrame(){
 const q=gasSvg();
 scene.innerHTML=q.s;
 const speedRatio=speedScale();
 const density=st.density;
 readout.innerHTML=metric('温度',st.temp+' ℃','分子热运动剧烈程度的标志。')+metric('分子数密度',density.toFixed(1)+'×','固定容器中分子数越多，数密度越大。')+metric('近2秒撞壁',q.recent+' 次','撞击频次会涨落，看趋势不看单次跳动。')+metric('平均撞壁法向速率（相对）',Math.round(q.avgv||0)+'','不是教材要求的定量压强计算。')+metric('器壁受力趋势',density>1.35?'数密度大，撞击更多':st.temp>60?'温度高，碰撞更强':'定性比较中','只能定性比较平均作用，不给真实压强值。');
}
function pressureLoop(now){if(st.mode==='pressure'){stepGas(now);renderPressureFrame()}else gas.last=now;requestAnimationFrame(pressureLoop)}
function renderPressure(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 if(!gas.mols.length)resetGas();
 renderPressureFrame();
 panel.innerHTML='<h3>压强怎样从微观碰撞来？</h3>气体分子与器壁碰撞时会给器壁冲量。一个分子的撞击短促而间断，但分子数量巨大、撞击频繁，总效果就表现为连续、均匀的压力。温度更高时分子平均速率更大，碰撞作用更强；数密度更大时，单位时间撞击次数更多。本节只要求这种定性解释，不推导压强公式。';
}

function sync(){
 $('msdOTemp').textContent=st.temp+' ℃';
 $('msdODensity').textContent=st.density.toFixed(1)+'×';
 $('msdTempBox').classList.toggle('hidden',st.mode==='sample');
 $('msdDensityBox').classList.toggle('hidden',st.mode!=='pressure');
 $('msdSampleBtn').classList.toggle('hidden',st.mode!=='sample');
 document.querySelectorAll('[data-msdmode]').forEach(q=>q.classList.toggle('on',q.dataset.msdmode===st.mode));
 if(st.mode==='sample')renderSample();else if(st.mode==='pressure')renderPressure();else renderDist();
}
document.querySelectorAll('[data-msdmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.msdmode;if(st.mode==='pressure')resetGas();sync()});
$('msdTemp').addEventListener('input',()=>{st.temp=+$('msdTemp').value;sync()});
$('msdDensity').addEventListener('input',()=>{st.density=+$('msdDensity').value;resetGas();sync()});
$('msdSampleBtn').addEventListener('click',()=>{genSamples();renderSample()});
window.molecularSpeedData=function(){
 const c0=curveInfo(0),c100=curveInfo(100);
 const arr0=interpBins(0),arr100=interpBins(100),arr50=interpBins(50);
 const pka0=peakIndex(arr0),pka100=peakIndex(arr100);
 const mean0=st.samples0.length?st.samples0.reduce((a,b)=>a+b,0)/st.samples0.length:0;
 const mean100=st.samples100.length?st.samples100.reduce((a,b)=>a+b,0)/st.samples100.length:0;
 const min0=st.samples0.length?Math.min(...st.samples0):0,max0=st.samples0.length?Math.max(...st.samples0):0;
 const min100=st.samples100.length?Math.min(...st.samples100):0,max100v=st.samples100.length?Math.max(...st.samples100):0;
 const sampleOverlap=st.samples0.length&&st.samples100.length?Math.max(min0,min100)<=Math.min(max0,max100v):false;
 const curveOverlap=Math.max(c0.halfLeft,c100.halfLeft)<=Math.min(c0.halfRight,c100.halfRight);
 return{
  mode:st.mode,beats:BEATS.length,
  table0:T0.slice(),table100:T100.slice(),peakBin0:pka0,peakBin100:pka100,
  middle0:pctSum(arr0,2,6),middle100:pctSum(arr100,2,6),high6000:pctSum(arr0,6,9),high600100:pctSum(arr100,6,9),
  curve:{peakSpeed0:c0.pv,peakSpeed100:c100.pv,peakHeightRatio:c100.peak/c0.peak,areaRatio:c100.area/c0.area,width0:c0.halfWidth,width100:c100.halfWidth,rightShift:c100.pv>c0.pv,peakLower:c100.peak<c0.peak,wider:c100.halfWidth>c0.halfWidth,overlap:curveOverlap},
  sample:{n0:st.samples0.length,n100:st.samples100.length,mean0,mean100,lowIn100:st.samples100.filter(v=>v<300).length,highIn0:st.samples0.filter(v=>v>600).length,overlap:sampleOverlap},
  pressure:{temp:st.temp,density:st.density,moleculeCount:gas.mols.length,impacts2s:gas.impacts.length,speedRatio100over0:Math.sqrt(373/273),density18over06:1.8/.6}
 };
};
genSamples();
resetGas();
sync();
requestAnimationFrame(pressureLoop);
}

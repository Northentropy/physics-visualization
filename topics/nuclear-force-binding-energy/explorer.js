/* 核力与结合能实验台：逐个拆出核子看累计能量，对照比结合能曲线。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('itPanel');
const RED='#dc2626',BLUE='#2563eb',GRAY='#64748b',GREEN='#059669',ORANGE='#f97316',PUR='#7c3aed',CYAN='#0891b2';
/* 核素数据：结合能按公开原子质量数据（1 u=931.5 MeV）计算，见 meta.json */
const ISOTOPES=[
 {name:'氘核',sym:'²H',A:2,Z:1,Eb:2.224,note:'氘核：1 质子 1 中子。教材例题算得结合能 2.19 MeV、比结合能 1.10 MeV；此处按精确质量数据为 2.22 MeV、1.11 MeV，差别来自教材取近似质量。'},
 {name:'氦核',sym:'⁴He',A:4,Z:2,Eb:28.296,note:'氦-4：2 质子 2 中子，α 粒子就是氦核。教材图5.3-3 用它说明核子结合放能、分开吸能。'},
 {name:'碳-12',sym:'¹²C',A:12,Z:6,Eb:92.162,note:'碳-12：6 质子 6 中子，是原子质量单位的基准（1 u 定义）。'},
 {name:'氧-16',sym:'¹⁶O',A:16,Z:8,Eb:127.62,note:'氧-16：8 质子 8 中子，比结合能约 7.98 MeV/核子。'},
 {name:'铁-56',sym:'⁵⁶Fe',A:56,Z:26,Eb:492.26,note:'铁-56：比结合能最大约 8.79 MeV/核子，是最稳定的核之一（比结合能曲线峰值附近）。'},
 {name:'铀-235',sym:'²³⁵U',A:235,Z:92,Eb:1783.9,note:'铀-235：核子数多，结合能约 1784 MeV 很大，但比结合能只有约 7.59 MeV/核子。核裂变的燃料核素。'}
];
const CURVE=[[2,1.11],[4,7.07],[6,5.32],[9,6.46],[12,7.68],[14,7.52],[16,7.98],[20,8.03],[24,8.3],[28,8.45],[32,8.55],[40,8.68],[48,8.74],[52,8.78],[56,8.79],[60,8.75],[80,8.58],[100,8.55],[120,8.5],[140,8.4],[160,8.25],[180,8.1],[200,8.0],[220,7.85],[240,7.7]];
const st={iso:0,k:0};
const iso=()=>ISOTOPES[st.iso];
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.5"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function fmtE(v){return v>=100?v.toFixed(0):v>=10?v.toFixed(1):v.toFixed(2)}
function nfLineSep(x1,y1,x2,y2){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${GRAY}" stroke-width="1" stroke-dasharray="4 4" opacity=".6"/>`}
/* 核子位置：黄金角螺旋，质子在前 Z 个、其余为中子；拆出顺序=离中心远者先拆 */
function nucPos(i,n){const a=i*2.39996322972865332,r=Math.sqrt((i+0.5)/n);return[Math.cos(a)*r,Math.sin(a)*r]}
function cluster(){
 const d=iso(),n=d.A,Z=d.Z,cx=185,cy=118,R=Math.min(72,20+3.4*Math.sqrt(n));
 /* 拆出顺序：按到中心距离从远到近 */
 const order=[];for(let i=0;i<n;i++){const [px,py]=nucPos(i,n);order.push({i,r:Math.hypot(px,py)})}
 order.sort((a,b)=>b.r-a.r);
 const removedRank={};order.forEach((o,j)=>{removedRank[o.i]=j});
 const pr=Math.max(2.1,Math.min(5.2,46/Math.sqrt(n)*1.9));
 let s='';
 for(let i=0;i<n;i++){
  const [px,py]=nucPos(i,n),x=cx+px*R,y=cy+py*R;
  const gone=removedRank[i]<st.k;
  if(i<Z)s+=xci(x,y,pr,gone?'#e5e7eb':'#fecaca',gone?GRAY:RED,'',gone?.28:1);
  else s+=xci(x,y,pr,gone?'#e5e7eb':'#bfdbfe',gone?GRAY:BLUE,'',gone?.28:1);
 }
 return s;
}
function render(){
 const d=iso(),N=d.A-d.Z,eps=d.Eb/d.A,eUsed=d.Eb*st.k/d.A;
 let s=xt(340,22,d.sym+' '+d.name+'：拆开全部核子需要能量 = 结合能','th');
 /* 左：原子核 */
 s+=xt(185,44,'原子核（红=质子 Z='+d.Z+'，蓝=中子 N='+N+'）','tm');
 s+=`<circle cx="185" cy="118" r="${Math.min(72,20+3.4*Math.sqrt(d.A))}" fill="none" stroke="${GRAY}" stroke-width="1.4" stroke-dasharray="5 4" data-tip="${esc('原子核边界（示意）；质子、中子靠核力结合。')}"/>`;
 s+=cluster();
 /* 能量累计条 */
 const frac=Math.min(1,st.k/d.A);
 s+=`<rect x="95" y="222" width="180" height="12" rx="6" fill="var(--sunk)" stroke="${GRAY}" stroke-width="1"/>`;
 s+=`<rect x="95" y="222" width="${180*frac}" height="12" rx="6" fill="${ORANGE}" opacity=".85" data-tip="${esc('累计所需能量占结合能的比例（按已拆核子数）。')}"/>`;

 /* 右：信息卡 */
 const ix=400;
 s+=`<rect x="${ix}" y="36" width="248" height="200" rx="14" fill="var(--surface1)" stroke="${BLUE}" stroke-width="2"/>`;
 s+=xt(ix+124,62,d.name+'（'+d.sym+'）','th');
 const irow=(y,k,v,vc)=>xt(ix+18,y,k,'ts','start')+xt(ix+230,y,v,vc||'tm','end');
 s+=irow(88,'质量数 A',String(d.A));
 s+=irow(110,'电荷数 Z / 中子 N',d.Z+' / '+N);
 s+=irow(134,'结合能 E_b',d.Eb.toFixed(1)+' MeV');
 s+=irow(158,'比结合能 ε',eps.toFixed(2)+' MeV/核子','th');
 s+=nfLineSep(ix+14,176,ix+234,176);
 s+=irow(198,'已拆出核子',st.k+' / '+d.A);
 s+=irow(220,'累计所需能量',fmtE(eUsed)+' MeV');
 s+=xt(ix+124,238,'按平均比结合能逐个估算','ts');
 /* 曲线区 */
 const x0=70,y0=330,gw=560,gh=78,aMax=240,eMax=9.4;
 s+=xt(340,318,'比结合能 ε 随质量数 A 的变化（教材图5.3-4 形状）：红点是当前核素','tm');
 s+=xl(x0,y0,x0+gw,y0,GRAY,1.4)+xh(x0+gw,y0,0,GRAY,5)+xl(x0,y0,x0,y0-gh,GRAY,1.4)+xh(x0,y0-gh,-Math.PI/2,GRAY,5);
 s+=xt(x0+gw-2,y0+15,'A','tiny','end')+xt(x0-10,y0-gh+3,'ε','tiny','end');
 for(const a of [50,100,150,200]){const xx=x0+gw*a/aMax;s+=xl(xx,y0,xx,y0+4,GRAY,1)+xt(xx,y0+14,''+a,'tiny')}
 /* 曲线折线 */
 const pts=[];for(let i=0;i<CURVE.length-1;i++){const [a1,e1]=CURVE[i],[a2,e2]=CURVE[i+1];for(let k=0;k<=6;k++){const f=k/6;pts.push([x0+gw*(a1+(a2-a1)*f)/aMax,y0-gh*(e1+(e2-e1)*f)/eMax])}}
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="2.4"/>`;
 /* 峰值与方向标注 */
 const pkx=x0+gw*56/aMax,pky=y0-gh*8.79/eMax;
 s+=xci(pkx,pky,3.5,RED,'','比结合能峰值附近 A≈56，约 8.8 MeV/核子。');
 
 s+=xt(x0+gw*14/aMax,y0-gh*3.4/eMax,'聚变→','tm','start');
 s+=xt(x0+gw*215/aMax,252,'←裂变','tm','end');
 /* 当前核素点 */
 const mx=x0+gw*d.A/aMax,my=y0-gh*eps/eMax;
 s+=xci(mx,my,6,ORANGE,'var(--surface)','当前核素在比结合能曲线上的位置。');
 s+=xt(mx,my-12,d.sym,'tiny');
 scene.innerHTML=s;
 readout.innerHTML=metric('质量数 A',String(d.A),'核子总数 = 质子数 + 中子数。')
  +metric('电荷数 Z / 中子 N',d.Z+' / '+N,'质子带正电，中子不带电。')
  +metric('结合能 E_b',d.Eb.toFixed(1)+' MeV','把全部核子拆开所需的能量。')
  +metric('比结合能 ε',eps.toFixed(2)+' MeV','每个核子平均分到的结合能，越大越稳定。')
  +metric('已拆出 / 累计能量',st.k+' / '+eUsed.toFixed(2)+' MeV','按平均比结合能逐个估算；拆完恰为结合能。');
 panel.innerHTML='<h3>'+d.name+'：'+d.note+'</h3>结合能是“把原子核拆成单个核子所需要的能量”，也是核子结合成核时放出的能量——它不是核“储存的能量”。比结合能 ε=E_b/A 是人均值：稳定性看比结合能（中等核最大约 8.8 MeV/核子），总能量看结合能（要乘 A）。拆核模拟按平均比结合能估算，末态总和恰为结合能，属教学近似。';
}
function sync(){
 document.querySelectorAll('[data-itiso]').forEach(b=>b.classList.toggle('on',+b.dataset.itiso===st.iso));
 render();
}
document.querySelectorAll('[data-itiso]').forEach(b=>b.onclick=()=>{st.iso=+b.dataset.itiso;st.k=0;sync()});
$('itOut').onclick=()=>{if(st.k<iso().A){st.k++;sync()}};
$('itAll').onclick=()=>{st.k=iso().A;sync()};
$('itReset').onclick=()=>{st.k=0;sync()};
window.nuclearBindingData=function(){
 const d=iso(),N=d.A-d.Z,eps=d.Eb/d.A;
 return{
  isotope:d.sym,name:d.name,A:d.A,Z:d.Z,N:N,
  bindingEnergyMeV:+d.Eb.toFixed(2),specificBindingEnergyMeV:+eps.toFixed(3),
  removedCount:st.k,totalNucleons:d.A,
  cumulativeEnergyEstimateMeV:+(d.Eb*st.k/d.A).toFixed(3),
  estimates:{bindingEqualsSumOfRemoved:true,specificIsAverage:true,approximation:'按平均比结合能逐个估算'},
  curve:{peak:'A≈50~60, ε≈8.8 MeV',fusion:'轻核向中等核聚变放能',fission:'重核向中等核裂变放能'},
  compare:{nuclear:'强/弱相互作用，改变原子核，MeV 级',chemical:'电磁相互作用，改核外电子，eV 级'}
 };
};
sync();
}

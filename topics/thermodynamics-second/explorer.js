/* 热力学第二定律实验台：自发热传递（温度趋同、热流方向由温差决定）与冰箱循环（Q_h＝Q_c＋W）。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('tdPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b',BROWN='#92400e';
/* 自发传热：两物体热容相等，接触时温度按指数趋同（τ≈1.6s 演示节奏）；
   冰箱：理想卡诺 COP＝T_c/(T_h−T_c)（开尔文温度），W＝Q_c/COP，Q_h＝Q_c＋W。 */
const st={mode:'spontaneous',contact:true,TA:60,TB:20,Tc:5,Th:35,Qc:20,cycleT:0,cycleN:0,totQc:0,totW:0,totQh:0};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
function tempCol(t){return t>=50?RED:(t>=25?ORANGE:(t<=-5?BLUE:'#38bdf8'))}
function fmtT(t){return t.toFixed(1)+' ℃'}
/* 温度→颜色强度辅助 */
function blockSVG(x,y,w,h,temp,label,name){
 const col=tempCol(temp),hot=Math.max(0,Math.min(1,(temp+20)/100));
 let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${col}" opacity="${.08+hot*.22}" stroke="${col}" stroke-width="2.6" data-tip="${esc(name+'：温度 '+fmtT(temp)+'。颜色越红越热、越蓝越冷（示意）。')}"/>`;
 /* 分子圆点：数量固定，颜色随温度 */
 const n=14;
 for(let i=0;i<n;i++){
  const px=x+18+(rnd(i+ (name==='A'?3:53))*(w-36)),py=y+30+(rnd(i+(name==='A'?80:130))*(h-60));
  s+=xci(px,py,4.5,col,'','圆点表示物体内分子（示意）；颜色表示温度高低。',.85);
 }
 s+=xt(x+w/2,y+30,name+' · '+label,'th')+xt(x+w/2,y+h-24,fmtT(temp),'tm','middle','当前温度。');
 return s;
}
/* 沿折线移动粒子 */
function pathParticles(pts,n,color,r=3.4,phase=0,tip=''){
 const segs=[];let total=0;
 for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);segs.push(l);total+=l}
 if(total<1)return'';
 let s='';
 for(let k=0;k<n;k++){
  let d=((phase+k/n)%1)*total,px=pts[0][0],py=pts[0][1];
  for(let i=0;i<segs.length;i++){
   if(d<=segs[i]){const t=d/segs[i];px=pts[i][0]+(pts[i+1][0]-pts[i][0])*t;py=pts[i][1]+(pts[i+1][1]-pts[i][1])*t;break}
   d-=segs[i];
  }
  s+=xci(px,py,r,color,'',tip,.95);
 }
 return s;
}
function fridgeNums(){
 const TKc=st.Tc+273.15,TKh=st.Th+273.15,dT=TKh-TKc;
 const cop=TKc/dT,W=st.Qc/cop,Qh=st.Qc+W;
 return{TKc,TKh,dT,cop,W,Qh};
}
function renderSpontaneous(){
 const dT=st.TA-st.TB;
 let s=xt(340,24,'自发热传递：接触时热量总从高温流向低温','th');
 /* 两块物体 */
 s+=blockSVG(90,90,230,220,st.TA,'物体 A','A');
 s+=blockSVG(360,90,230,220,st.TB,'物体 B','B');
 /* 接触界面 */
 if(st.contact){
  s+=xl(320,90,320,310,GREEN,3,'接触面：两物体可以交换热量。')+xl(360,90,360,310,GREEN,3);
  s+=xt(340,322,'接触中','tm','middle','两物体接触：热量可以在它们之间自发传递。');
 }else{
  s+=xl(320,90,320,310,GRAY,3,true,.7,'绝热隔断：两物体不交换热量。')+xl(360,90,360,310,GRAY,3,true,.7);
  s+=xt(340,322,'已断开（绝热）','tm','middle','断开接触：两物体之间没有热交换，温度各自保持。');
 }
 /* 热流箭头 */
 if(st.contact&&Math.abs(dT)>0.4){
  const fromA=dT>0;
  const x1=fromA?322:358,x2=fromA?358:322;
  const col=fromA?tempCol(st.TA):tempCol(st.TB);
  s+=xa(x1,200,x2,200,col,4,'热量方向：从温度高的物体流向温度低的物体——自发方向只有一个。')+xt(340,180,'热量 Q','th','middle',col);
  s+=xt(340,228,fromA?'A（'+fmtT(st.TA)+'）→ B（'+fmtT(st.TB)+'）':'B（'+fmtT(st.TB)+'）→ A（'+fmtT(st.TA)+'）','tm','middle','热流方向由温度高低自动决定，不需要指定。');
 }else if(st.contact){
  s+=xt(340,200,'温差≈0：无净热传递（动态平衡）','tm','middle','两块物体温度相同，宏观上不再有热量净传递。');
 }else{
  s+=xt(340,200,'无热交换','tm','middle','断开接触：热力学第二定律管不到这里——没有过程，就没有方向。');
 }
 /* 底部说明 */
 s+=`<rect x="56" y="340" width="568" height="66" rx="13" fill="var(--surface)" stroke="${GRAY}" stroke-width="1.4"/>`;
 s+=xt(340,362,'温度会逐渐趋同：高温物体降温、低温物体升温，直到温差消失','tm','middle','接触时热量自发地从高温传到低温，最后达到热平衡。');
 s+=xt(340,390,'想让热从低温传到高温？必须像冰箱一样由外界做功——那是另一个过程','tm','middle','自发方向只有高温→低温；低温→高温需要“其他变化”。');
 scene.innerHTML=s;
}
function renderFridge(){
 const f=fridgeNums(),phase=(st.cycleT%1.6)/1.6;
 let s=xt(340,24,'冰箱循环：从冷藏室吸热 Q_c，做功 W，向室温放热 Q_h＝Q_c＋W','th');
 /* 冷藏室（左） */
 s+=`<rect x="56" y="80" width="210" height="240" rx="14" fill="${BLUE}" opacity=".14" stroke="${BLUE}" stroke-width="2.4"/>`;
 s+=xt(161,108,'冷藏室','th')+xt(161,130,fmtT(st.Tc),'tm','middle','低温热库 T_c（开尔文 '+f.TKc.toFixed(1)+' K）');
 /* 蒸发器盘管 */
 s+=`<path d="M84 190 q14 -16 28 0 q14 16 28 0 q14 -16 28 0" fill="none" stroke="${CYAN}" stroke-width="3"/>`+xt(140,222,'蒸发器','tiny','middle','从冷藏室吸热 Q_c');
 /* 室温（右） */
 s+=`<rect x="414" y="80" width="210" height="240" rx="14" fill="${ORANGE}" opacity=".10" stroke="${ORANGE}" stroke-width="2.2" stroke-dasharray="8 5"/>`;
 s+=xt(519,108,'室温（高温热库）','th')+xt(519,130,fmtT(st.Th),'tm','middle','高温热库 T_h（开尔文 '+f.TKh.toFixed(1)+' K）');
 /* 冷凝器翅片 */
 for(let i=0;i<4;i++)s+=xl(438+i*14,180,438+i*14,240,ORANGE,2,false,.6);
 s+=xt(496,252,'冷凝器','tiny','middle','向室温放热 Q_h');
 /* 压缩机 */
 s+=`<rect x="300" y="160" width="90" height="70" rx="12" fill="${PUR}" opacity=".9"/>`+xt(345,190,'压缩机','th','middle','#fff')+xt(345,214,'做功 W','tiny','middle','#fff');
 /* Q_c 路径：冷藏室→压缩机 */
 const pQc=[[170,160],[230,150],[275,170],[318,190]];
 s+=pathParticles(pQc,4,CYAN,3.6,phase,'从冷藏室吸热 Q_c 的“热”正在流向压缩机。')+xt(235,142,'Q_c','th','middle',CYAN);
 /* W 路径：闪电入压缩机 */
 s+=pathParticles([[345,110],[345,156]],3,ORANGE,3.4,phase,'电能做功 W 输入压缩机。')+`<path d="M345 116 l-9 20 h7 l-4 18 13 -24 h-8 l5 -14 Z" fill="${ORANGE}" stroke="var(--surface)" stroke-width="1" data-tip="${esc('电能：外界对压缩机做功 W。')}"/>`+xt(372,128,'W','th','middle',ORANGE);
 /* Q_h 路径：压缩机→室温 */
 const pQh=[[382,185],[400,170],[420,160],[438,160]];
 s+=pathParticles(pQh,4,ORANGE,3.6,phase,'压缩机把 Q_c＋W 的热量排到室温。')+xt(412,140,'Q_h','th','middle',ORANGE);
 /* 循环计数 */
 s+=xt(340,322,'已完成 '+st.cycleN+' 个循环','tm','middle','每完成一个循环，各量按理想卡诺模型累加。');
 /* 底部公式条 */
 s+=`<rect x="56" y="340" width="568" height="60" rx="13" fill="var(--surface)" stroke="${GREEN}" stroke-width="1.8"/>`;
 s+=xt(340,362,'每循环：吸热 Q_c → 做功 W → 放热 Q_h＝Q_c＋W（能量守恒）','tm','middle','低温→高温的热传递必须有外界做功——克劳修斯表述的“其他变化”。');
 s+=xt(340,388,'理想卡诺 COP＝T_c/(T_h−T_c) 是上限；真实冰箱 COP 更低','tiny','middle','温度为开尔文温度；温差越小越省功。');
 scene.innerHTML=s;
}
function render(){
 if(st.mode==='spontaneous')renderSpontaneous();else renderFridge();
 /* 输出与读数 */
 $('tdOTA').textContent=fmtT(st.TA);$('tdOTB').textContent=fmtT(st.TB);
 if(st.mode==='spontaneous'){$('tdTA').value=Math.round(st.TA);$('tdTB').value=Math.round(st.TB)}
 $('tdOTc').textContent=fmtT(st.Tc);$('tdOTh').textContent=fmtT(st.Th);$('tdOQc').textContent=st.Qc+' J';
 let h='';
 if(st.mode==='spontaneous'){
  const dT=st.TA-st.TB,dirTxt=!st.contact?'绝热：无热交换':(Math.abs(dT)<.4?'≈无净传递（温差≈0）':(dT>0?'A → B（A 更热）':'B → A（B 更热）'));
  h+=metric('物体 A 温度',fmtT(st.TA),'滑块直接设定；接触时它会和 B 逐渐趋同。')
    +metric('物体 B 温度',fmtT(st.TB),'滑块直接设定；接触时它会和 A 逐渐趋同。')
    +metric('温差 ΔT',(Math.abs(st.TA-st.TB)).toFixed(1)+' ℃',st.TA>=st.TB?'A 不低于 B':'B 高于 A')
    +metric('接触状态',st.contact?'接触中（可传热）':'已断开（绝热）','接触时热量自发地从高温传到低温；断开则无热交换。')
    +metric('热流方向',dirTxt,'自发方向永远跟着温度高低走：热从高温物体传到低温物体。')
    +metric('过程判断',!st.contact?'非热过程':(Math.abs(dT)<.4?'热平衡':'自发传热（不可逆）'),'涉及热现象的宏观过程都有方向性——热力学第二定律。');
 }else{
  const f=fridgeNums();
  h+=metric('冷藏室 T_c',fmtT(st.Tc),'低温热库；每循环从这里吸热 Q_c。')
    +metric('室温 T_h',fmtT(st.Th),'高温热库；压缩机把热排到这里。')
    +metric('温差 ΔT',f.dT.toFixed(0)+' K','T_h−T_c（开尔文温差与摄氏温差相同）。')
    +metric('性能系数 COP','≈'+f.cop.toFixed(2),'理想卡诺 COP＝T_c/(T_h−T_c)，是上限估计；温差越小 COP 越大。')
    +metric('每循环 W（压缩机做功）',f.W.toFixed(2)+' J','W＝Q_c/COP；外界必须做功才能把热从低温传到高温。')
    +metric('每循环 Q_h（放到室温）',f.Qh.toFixed(2)+' J','Q_h＝Q_c＋W——能量守恒：放出的热＝吸进的热＋做的功。')
    +metric('校验 Q_h−(Q_c+W)','≈0 J','恒等式恒成立：能量不会凭空产生或消失。')
    +metric('已完成循环',st.cycleN+' 次','累计吸热 '+st.totQc.toFixed(0)+' J，累计做功 '+st.totW.toFixed(1)+' J。');
 }
 readout.innerHTML=h;
 /* 面板 */
 if(st.mode==='spontaneous'){
  panel.innerHTML='<h3>自发热传递：方向由温度决定</h3><p>两块物体接触时，热量总是自发地从温度高的物体传向温度低的物体，直到温差消失达到热平衡。把温度设成谁热谁冷，箭头方向自动跟着走——这就是克劳修斯表述“热量不能自发地从低温物体传到高温物体”的直观体现：反向传热不会自发发生。断开接触相当于绝热，两物体温度各自保持。想让热从低温传到高温，必须像冰箱一样由外界做功——那就不是自发过程了。</p>';
 }else{
  panel.innerHTML='<h3>冰箱循环：低温→高温必须做功</h3><p>冷藏室是低温热库、室温是高温热库。压缩机每做一份功 W，就能从冷藏室吸热 Q_c，再把 Q_c＋W 的热量排到室温——注意放到室温的热 Q_h 比从冷藏室吸来的 Q_c 多出 W，这部分正是外界做的功，能量守恒 Q_h＝Q_c＋W 恒成立。性能系数 COP＝T_c/(T_h−T_c) 是理想卡诺循环的上限估计：冷藏室越冷、与室温温差越大，COP 越小、压缩机越费功——这正是热力学第二定律的方向性约束。真实冰箱有不可逆损失，实际性能低于此理想值。</p>';
 }
}
function setMode(m){
 if(m===st.mode)return;
 st.mode=m;
 if(m==='fridge'){st.cycleT=0}
 sync();
}
function sync(){
 const sp=st.mode==='spontaneous';
 $('tdABox').classList.toggle('hidden',!sp);$('tdBBox').classList.toggle('hidden',!sp);
 $('tdTcBox').classList.toggle('hidden',sp);$('tdThBox').classList.toggle('hidden',sp);$('tdQcBox').classList.toggle('hidden',sp);
 document.querySelectorAll('[data-tdpreset="hotA"],[data-tdpreset="hotB"],[data-tdpreset="same"]').forEach(b=>b.classList.toggle('hidden',!sp));
 document.querySelectorAll('[data-tdpreset="d10"],[data-tdpreset="d25"]').forEach(b=>b.classList.toggle('hidden',sp));
 $('tdContact').classList.toggle('hidden',!sp);
 $('tdContact').classList.toggle('on',st.contact);
 $('tdContact').textContent=st.contact?'接触中':'已断开';
 $('tdTA').disabled=!sp;$('tdTB').disabled=!sp;
 $('tdTc').disabled=sp;$('tdTh').disabled=sp;$('tdQc').disabled=sp;
 document.querySelectorAll('[data-tddmode]').forEach(b=>b.classList.toggle('on',b.dataset.tddmode===st.mode));
 render();
}
/* 自发传热：接触时温度指数趋同 */
setInterval(()=>{
 if(st.mode==='spontaneous'&&st.contact){
  const m=(st.TA+st.TB)/2,r=1-Math.exp(-.08/1.6);
  st.TA+=(m-st.TA)*r;st.TB+=(m-st.TB)*r;
  if(Math.abs(st.TA-st.TB)<.02){st.TA=st.TB=m}
  render();
 }
},80);
/* 冰箱：循环计时 */
setInterval(()=>{
 if(st.mode!=='fridge')return;
 st.cycleT+=.08;
 if(st.cycleT>=1.6){
  const f=fridgeNums();
  st.cycleN++;st.totQc+=st.Qc;st.totW+=f.W;st.totQh+=f.Qh;st.cycleT-=1.6;
 }
 render();
},80);
$('tdTA').addEventListener('input',()=>{st.TA=clampNum(+$('tdTA').value,-20,80);sync()});
$('tdTB').addEventListener('input',()=>{st.TB=clampNum(+$('tdTB').value,-20,80);sync()});
$('tdTc').addEventListener('input',()=>{st.Tc=clampNum(+$('tdTc').value,-10,10);sync()});
$('tdTh').addEventListener('input',()=>{st.Th=clampNum(+$('tdTh').value,15,45);sync()});
$('tdQc').addEventListener('input',()=>{st.Qc=clampNum(+$('tdQc').value,5,30);sync()});
$('tdContact').onclick=()=>{st.contact=!st.contact;sync()};
document.querySelectorAll('[data-tdpreset]').forEach(b=>b.onclick=()=>{
 const p=b.dataset.tdpreset;
 if(p==='hotA'){st.TA=70;st.TB=10}
 else if(p==='hotB'){st.TA=10;st.TB=70}
 else if(p==='same'){st.TA=30;st.TB=30}
 else if(p==='d10'){st.Th=clampNum(st.Tc+10,15,45)}
 else if(p==='d25'){st.Th=clampNum(st.Tc+25,15,45)}
 $('tdTA').value=st.TA;$('tdTB').value=st.TB;$('tdTh').value=st.Th;
 sync();
});
$('tdReset').onclick=()=>{
 if(st.mode==='spontaneous'){st.TA=60;st.TB=20;st.contact=true}
 else{st.Tc=5;st.Th=35;st.Qc=20;st.cycleT=0;st.cycleN=0;st.totQc=0;st.totW=0;st.totQh=0}
 $('tdTA').value=st.TA;$('tdTB').value=st.TB;$('tdTc').value=st.Tc;$('tdTh').value=st.Th;$('tdQc').value=st.Qc;
 sync();
};
document.querySelectorAll('[data-tddmode]').forEach(b=>b.onclick=()=>setMode(b.dataset.tddmode));
sync();
window.thermoSecondData=function(){
 if(st.mode==='spontaneous'){
  return{mode:st.mode,TA:st.TA,TB:st.TB,dT:st.TA-st.TB,contact:st.contact,
   heatDir:!st.contact?'none':(Math.abs(st.TA-st.TB)<.4?'equilibrium':st.TA>st.TB?'AtoB':'BtoA'),
   facts:{spontaneous:'接触时热量自发地从高温传到低温（克劳修斯表述）；断开接触相当于绝热',
    model:'两物体热容相等，温度按指数趋同（τ≈1.6s 演示节奏）'}};
 }
 const f=fridgeNums();
 return{mode:st.mode,Tc:st.Tc,Th:st.Th,TcK:f.TKc,ThK:f.TKh,dTK:f.dT,Qc:st.Qc,cop:f.cop,W:f.W,Qh:f.Qh,
  energyCheck:f.Qh-(st.Qc+f.W),cycles:st.cycleN,totQc:st.totQc,totW:st.totW,totQh:st.totQh,
  facts:{fridge:'每循环 Q_h＝Q_c＋W（能量守恒）；低温→高温必须由压缩机做功',
   model:'理想卡诺 COP＝T_c/(T_h−T_c)，开尔文温度；真实冰箱 COP 更低'}};
};
}

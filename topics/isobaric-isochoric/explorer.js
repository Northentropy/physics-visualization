/* 气体的等压变化和等容变化实验台：摄氏温度输入，内部换算热力学温度计算；等压看体积膨胀，等容看压强增大。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('icPanel'),tableWrap=$('icTableWrap');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
/* 模型常量：锚定状态 T0=273.15 K（0 ℃），p0=1×10⁵ Pa，V0=273.15 mL；pV/T 守恒 */
const T0=273.15,P0=1,V0=273.15;/* p 以 10⁵Pa 为单位；pV/T = P0*V0/T0 = 1 (10⁵Pa·mL/K) */
const st={t:0,mode:'isobar',vLock:V0,records:[]};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
/* 状态量：全部先换算热力学温度再计算（底线） */
function TK(){return st.t+273.15}
function vol(){return st.mode==='isobar'?P0*V0/T0*TK()/P0:st.vLock}
function pres(){return st.mode==='isobar'?P0:P0*V0/T0*TK()/st.vLock}
function fmtP(p){return p.toFixed(2)+'×10⁵ Pa'}
/* 几何：竖直气缸 x 60~190（w 130），y 56~276（h 220）；气体从底部向上，gasH=V×0.46 */
const CX=60,CY=56,CW=130,CH=220,VSCALE=.46;
function gasH(){return vol()*VSCALE}
function gasY(){return CY+CH-gasH()}
function pistonY(){return gasY()-12}
/* 图象几何：V-T 图 GX0=254,GY0=408,GW=180,GH=150；p-T 图 HX0=486,HY0=408,HW=160,HH=150 */
const GX0=254,GY0=408,GW=180,GH=150;
const HX0=486,HY0=408,HW=160,HH=150;
function vtX(T){return GX0+GW*T/450}
function vtY(V){return GY0-GH*V/450}
function ptX(T){return HX0+HW*T/450}
function ptY(p){return HY0-HH*p/2}
function molecules(){
 const w=CW-12,h=gasH()-10,gy=gasY()+4,n=10;
 const speed=Math.sqrt(TK()/273.15);/* 定性：温度升高箭头变长，表示平均动能增大 */
 let s='';
 for(let i=0;i<n;i++){
  const fx=rnd(i+3),fy=rnd(i+53);
  const x=CX+8+fx*Math.max(8,w-8),y=gy+4+fy*Math.max(8,h-8),a=rnd(i+80)*Math.PI*2,l=(7+rnd(i+120)*7)*speed;
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,BLUE,1.2)+xci(x,y,3,BLUE,'','圆点表示分子，数量固定表示气体质量一定；箭头越长定性表示温度越高、分子平均动能越大（示意，不按真实速率比例）。',.8);
 }
 /* 撞壁闪点：数量随压强增多 */
 const flashes=Math.round(1+pres()*3);
 for(let i=0;i<flashes;i++){
  const x=CX+14+rnd(i+17)*(CW-28);
  s+=`<circle cx="${x}" cy="${gasY()+6}" r="3" fill="${ORANGE}" data-tip="${esc('闪点的多少定性表示压强强弱（示意）：压强越大，撞壁越剧烈。不代表真实的碰撞频率。')}"/>`;
 }
 return s;
}
function flame(){
 const cx=CX+CW/2,y=CY+CH+40,sc=clampNum((st.t+30)/160*.55,.1,.55);
 const col=st.t<0?CYAN:ORANGE;
 let s=`<path d="M${cx} ${y} q${-13*sc} ${-10*sc} ${-6*sc} ${-26*sc} q${2*sc} ${7*sc} ${7*sc} ${8*sc} q${-2*sc} ${-12*sc} ${6*sc} ${-20*sc} q${12*sc} ${12*sc} ${-7*sc} ${38*sc} Z" fill="${col}" opacity=".85" data-tip="${esc('加热/冷却装置：改变气体温度。火焰大小只示意温度高低。')}"/>`;
 s+=xt(cx,y+13,'t = '+st.t+' ℃','tm');
 return s;
}
function graphVT(){
 const T=TK(),v=vol();
 let s=xt(GX0+GW/2,238,'V-T 图（热力学温度）','tm');
 s+=xl(GX0,GY0,GX0+GW,GY0,GRAY,1.5)+xh(GX0+GW,GY0,0,GRAY,6)+xl(GX0,GY0,GX0,GY0-GH,GRAY,1.5)+xh(GX0,GY0-GH,-Math.PI/2,GRAY,6);
 s+=xt(GX0+GW-2,GY0+14,'T/K','tiny','end')+xt(GX0-10,GY0-GH+2,'V','tiny','end')+xt(GX0-4,GY0+2,'O','tiny','end');
 if(st.mode==='isobar'){
  /* 过原点直线：数据段实心，原点方向虚线延长 */
  const Tmin=243,Tmax=430;
  s+=xl(vtX(Tmin),vtY(Tmin),vtX(Tmax),vtY(Math.min(Tmax,450)),BLUE,2.8,false,1,'等压线：V 与热力学温度 T 成正比，是过原点的直线。');
  s+=xl(GX0,GY0,vtX(Tmin),vtY(Tmin),GRAY,1.6,true,.85,'虚线是向原点的延长外推：直线穿过原点（0 K），原点即绝对零度；不代表低温下定律仍成立。');
 }else{
  s+=xl(GX0+4,vtY(st.vLock),vtX(430),vtY(st.vLock),BLUE,2.8,false,1,'等容模式下体积不变：V-T 图上是一条水平线。');
 }
 /* 记录点 */
 s+=st.records.map(r=>xci(vtX(r.T),vtY(r.V),4.5,RED,'var(--surface)','记录的一组实验数据。')).join('');
 s+=xci(vtX(T),vtY(v),6.5,RED,'var(--surface)','当前状态点。');
 return s;
}
function graphPT(){
 const T=TK(),p=pres();
 let s=xt(HX0+HW/2,238,'p-T 图（热力学温度）','tm');
 s+=xl(HX0,HY0,HX0+HW,HY0,GRAY,1.5)+xh(HX0+HW,HY0,0,GRAY,6)+xl(HX0,HY0,HX0,HY0-HH,GRAY,1.5)+xh(HX0,HY0-HH,-Math.PI/2,GRAY,6);
 s+=xt(HX0+HW-2,HY0+14,'T/K','tiny','end')+xt(HX0-10,HY0-HH+2,'p','tiny','end')+xt(HX0-4,HY0+2,'O','tiny','end');
 if(st.mode==='isochor'){
  const slope=P0*V0/T0/st.vLock;/* p/T 比例 */
  const Tmin=243,Tmax=430;
  const yAt=T=>ptY(slope*T);
  if(yAt(Tmax)>=HY0-HH){
   s+=xl(ptX(Tmin),yAt(Tmin),ptX(Tmax),yAt(Tmax),PUR,2.8,false,1,'等容线：p 与热力学温度 T 成正比，是过原点的直线。');
  }else{
   const Ttop=2/slope;
   s+=xl(ptX(Tmin),yAt(Tmin),ptX(Ttop),ptY(2),PUR,2.8,false,1,'等容线：p 与热力学温度 T 成正比，是过原点的直线。');
  }
  s+=xl(HX0,HY0,ptX(Tmin),yAt(Tmin),GRAY,1.6,true,.85,'虚线是向原点的延长外推：直线穿过原点（0 K），原点即绝对零度。');
 }else{
  s+=xl(HX0+4,ptY(P0),ptX(430),ptY(P0),PUR,2.8,false,1,'等压模式下压强不变：p-T 图上是一条水平线。');
 }
 s+=st.records.map(r=>xci(ptX(r.T),ptY(r.p),4.5,RED,'var(--surface)','记录的一组实验数据。')).join('');
 s+=xci(ptX(T),ptY(p),6.5,RED,'var(--surface)','当前状态点。');
 return s;
}
function render(){
 const T=TK(),v=vol(),p=pres(),gy=gasY();
 let s=xt(340,24,st.mode==='isobar'?'等压模式：活塞可动，压强不变，看体积随温度胀缩':'等容模式：活塞锁定，体积不变，看压强随温度升降','th');
 /* 气缸 */
 s+=`<rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="8" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.2" data-tip="${esc('气缸：内装一定质量的气体。')}"/>`;
 s+=`<rect x="${CX+4}" y="${gy+4}" width="${CW-8}" height="${gasH()-4}" fill="${BLUE}" opacity=".13" data-tip="${esc('被封闭的一定质量气体：温度升高时分子运动更剧烈。')}"/>`;
 s+=molecules();
 /* 活塞 */
 s+=`<rect x="${CX+2}" y="${pistonY()}" width="${CW-4}" height="14" rx="4" fill="${ORANGE}" opacity=".92" stroke="var(--surface)" stroke-width="1" data-tip="${esc(st.mode==='isobar'?'活塞可自由移动：气体压强始终与外界平衡（大气压加活塞附加压强，假设活塞很轻、摩擦忽略）、保持不变。':'活塞被锁定：体积不能改变。')}"/>`;
 if(st.mode==='isochor'){
  s+=`<rect x="${CX-13}" y="${pistonY()-4}" width="11" height="22" rx="3" fill="${RED}" opacity=".85" data-tip="${esc('锁扣：固定活塞，体积不变。')}"/>`;
  s+=`<rect x="${CX+CW+2}" y="${pistonY()-4}" width="11" height="22" rx="3" fill="${RED}" opacity=".85"/>`;
  s+=xt(CX-16,pistonY()+8,'已锁定','tiny','end');
 }else{
  s+=xa(CX+CW/2,pistonY()-26,CX+CW/2,pistonY()-6,GRAY,2.4,'活塞可自由升降：气体压强始终等于外界压强。');
 }
 s+=xt(CX+CW/2,CY+CH+70,'V = '+v.toFixed(1)+' mL','tm');
 s+=flame();
 /* 压力表：连接管接在气缸下部侧壁（始终在气体区域内），绕行向上 */
 const pgx=CX+CW+72,pgy=110;
 s+=xl(CX+CW,250,226,250,GRAY,2.4,false,1,'连接管：接在气缸下部侧壁，无论活塞怎么移动，接口始终在被封闭气体区域内。');
 s+=xl(226,250,226,pgy,GRAY,2.4);
 s+=xl(226,pgy,pgx-30,pgy,GRAY,2.4);
 s+=xci(pgx,pgy,30,'var(--surface1)',ORANGE,'压力表读数：气体压强 p。');
 for(let i=0;i<7;i++){const a=-Math.PI*.82+i*Math.PI*.27;s+=xl(pgx+Math.cos(a)*21,pgy+Math.sin(a)*21,pgx+Math.cos(a)*26,pgy+Math.sin(a)*26,GRAY,1.1)}
 const na=-Math.PI*.75+Math.PI*1.5*clampNum((p-.6)/(1.8-.6),0,1);
 s+=xl(pgx,pgy,pgx+Math.cos(na)*18,pgy+Math.sin(na)*18,RED,2.2);
 s+=xt(pgx,pgy+44,'p = '+fmtP(p),'tm');
 /* 温度换算提示牌 */
 s+=`<rect x="420" y="72" width="150" height="72" rx="12" fill="var(--surface1)" stroke="${RED}" stroke-width="2" data-tip="${esc('底线：一切比例计算都用热力学温度。')}"/>`;
 s+=xt(495,92,'先换算','ts');
 s+=xt(495,112,'T = t + 273.15','tm');
 s+=xt(495,132,'= '+T.toFixed(1)+' K','th');
 /* 图象 */
 s+=graphVT()+graphPT();
 scene.innerHTML=s;
 const ratioV=(v/T).toFixed(2)+' mL/K',ratioP=(p/T*1000).toFixed(2)+'×10² Pa/K';
 readout.innerHTML=metric('摄氏温度 t',st.t+' ℃','滑块输入的温度。')+metric('热力学温度 T',T.toFixed(1)+' K','T = t + 273.15，比例计算只用它。')+metric('体积 V',v.toFixed(1)+' mL',st.mode==='isobar'?'压强不变，V 与 T 成正比。':'活塞锁定，体积不变。')+metric('压强 p',fmtP(p),st.mode==='isobar'?'活塞可动，压强等于外界压强不变。':'体积不变，p 与 T 成正比。')+metric('V/T 比值','≈ '+ratioV,'等压时这个比值不变（盖-吕萨克定律的 C）。')+metric('p/T 比值','≈ '+ratioP,'等容时这个比值不变（查理定律的 C）。')+metric('pV/T 比值','≈ '+(p*v/T).toFixed(2)+'×10⁵ Pa·mL/K','无论什么过程，这个比值都不变——理想气体状态方程 pV/T=C。');
 renderTable();
 panel.innerHTML='<h3>为什么必须用热力学温度？</h3>试一组数字：20 ℃ 时 T = 293.15 K，40 ℃ 时 T = 313.15 K。摄氏温度“翻了一倍”，热力学温度却只增大到约 1.07 倍——等压下体积也只增大到 1.07 倍，绝不翻倍。摄氏温标的零点是人为规定的冰水混合物温度，不是“没有温度”的点；只有把原点平移到 -273.15 ℃（绝对零度 0 K），V 与 p 才真正与温度成正比。微观上（本节“拓展学习”）：温度升高，分子平均动能增大、撞壁更剧烈；等压时体积膨胀、数密度减小，两者相抵压强不变；等容时数密度不变，压强就直接增大。这与分子运动速率分布的规律呼应：温度越高，高速分子比例越大。';
}
function renderTable(){
 if(!st.records.length){tableWrap.innerHTML='';return}
 let h='<table id="icTable"><tr><th>序号</th><th>模式</th><th>t / ℃</th><th>T / K</th><th>V / mL</th><th>p / (10⁵ Pa)</th><th>V/T / (mL/K)</th><th>p/T / (10² Pa/K)</th><th>pV/T / (10⁵ Pa·mL/K)</th></tr>';
 st.records.forEach((r,i)=>{const mode=r.mode==='isobar'?'等压':'等容·锁'+r.vLock.toFixed(0);h+='<tr><td>'+(i+1)+'</td><td>'+mode+'</td><td>'+r.t.toFixed(0)+'</td><td>'+r.T.toFixed(1)+'</td><td>'+r.V.toFixed(1)+'</td><td>'+r.p.toFixed(2)+'</td><td>'+(r.V/r.T).toFixed(2)+'</td><td>'+(r.p/r.T*1000).toFixed(2)+'</td><td>'+(r.p*r.V/r.T).toFixed(2)+'</td></tr>'});
 h+='</table>';
 tableWrap.innerHTML=h;
}
function sync(){
 $('icOT').textContent=st.t+' ℃';
 document.querySelectorAll('[data-icmode]').forEach(b=>b.classList.toggle('on',b.dataset.icmode===st.mode));
 render();
}
function setT(v){st.t=clampNum(+v,-30,130);$('icT').value=st.t;sync()}
$('icT').addEventListener('input',()=>setT($('icT').value));
document.querySelectorAll('[data-icmode]').forEach(b=>b.onclick=()=>{
 if(b.dataset.icmode==='isochor'&&st.mode==='isobar')st.vLock=vol();
 st.mode=b.dataset.icmode;
 sync();
});
$('icRecord').onclick=()=>{
 if(st.records.length>=8)return;
 st.records.push({t:st.t,T:TK(),V:vol(),p:pres(),mode:st.mode,vLock:st.mode==='isochor'?st.vLock:null});
 render();
};
$('icClear').onclick=()=>{st.records=[];render()};
window.isobaricData=function(){
 const T=TK(),v=vol(),p=pres();
 return{
  beats:BEATS.length,t:st.t,T,volume:v,pressure:p,mode:st.mode,vLock:st.vLock,
  kelvinConversion:Math.abs(T-(st.t+273.15))<1e-9,
  anchor:{T0:273.15,p0:1,V0:273.15,vEqualsTAtP0:true},
  isobar:{ratioVT:v/T,constant:P0*V0/T0,vAt100:p===1?(P0*V0/T0*373.15/P0):null},
  laws:{gayLussac:'压强不变 V∝T',charles:'体积不变 p∝T'},
  exercise:{examplePa:1.5e5,cylinderLeak:true,cylinderNoLeakPa:8.35e6,cylinderMeasuredPa:8.15e6,T1K:290,T2K:260,thermometerRangeC:'23~27'},
  micro:{isobaric:'升温平均动能增大，体积增大数密度减小，压强不变',isochoric:'数密度不变，升温平均动能增大，压强增大'},
  ratioPVT:p*v/T,stateEquation:{pVoTConstant:true,CdependsOn:'气体质量、种类',specialCases:'T不变玻意耳、p不变盖-吕萨克、V不变查理'},
  idealGas:{helium500:'预计1/500 m³，实测1.36/500 m³',assumptions:['分子大小忽略','相互作用力忽略','碰撞动能损失不计']},
  records:st.records.map(r=>({t:r.t,T:r.T,V:r.V,p:r.p,mode:r.mode,vLock:r.vLock,ratioVT:r.V/r.T,ratioPT:r.p/r.T,ratioPVT:r.p*r.V/r.T}))
 };
};
sync();
}

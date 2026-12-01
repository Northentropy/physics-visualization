/* 固体实验台：NaCl 立方点阵旋转与晶向切看；晶体/非晶体熔化曲线对比。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('sdPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b',NA='#f59e0b',CL='#10b981';
const st={mode:'lattice',dir:'axis',angle:35,heat:0};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
const DIRS={
 axis:{label:'沿棱方向',vec:[1,0,0],ratio:1,ratioText:'d',density:'1/d',species:'alternating',explain:'沿棱方向：Na⁺、Cl⁻ 交替，相邻中心间距记为 d。'},
 face:{label:'面对角线',vec:[1,0,1],ratio:Math.SQRT2,ratioText:'√2 d',density:'≈0.707/d',species:'same',explain:'面对角线：同一几何线上的同种离子间距为 √2 d，排列密度与沿棱方向不同。'},
 body:{label:'体对角线',vec:[1,1,1],ratio:Math.sqrt(3),ratioText:'√3 d',density:'≈0.577/d',species:'alternating',explain:'体对角线：沿空间斜线观察，间距为 √3 d，行列方向和排列次序都不同。'}
};
/* 三维投影：只旋转观察视角，不改变结构。ux/uy/uz 以相邻间距为单位，中心在原点。 */
function projUnit(ux,uy,uz){
 const a=st.angle*Math.PI/180,sp=45;
 const xr=ux*Math.cos(a)+uz*Math.sin(a),depth=-ux*Math.sin(a)+uz*Math.cos(a);
 return{x:190+xr*sp,y:196+uy*sp+depth*13,depth};
}
function lattice(){
 let s=xt(190,26,'NaCl 立方点阵（可旋转观察）','th');
 const pts=[];
 for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++)pts.push({x,y,z,ux:x-1,uy:y-1,uz:z-1,na:(x+y+z)%2===0});
 function proj(p){return projUnit(p.ux,p.uy,p.uz)}
 const bonds=[];
 pts.forEach(p=>{
  if(p.x<2)bonds.push([p,pts.find(q=>q.x===p.x+1&&q.y===p.y&&q.z===p.z)]);
  if(p.y<2)bonds.push([p,pts.find(q=>q.x===p.x&&q.y===p.y+1&&q.z===p.z)]);
  if(p.z<2)bonds.push([p,pts.find(q=>q.x===p.x&&q.y===p.y&&q.z===p.z+1)]);
 });
 bonds.forEach(([p,q])=>{const a=proj(p),b=proj(q);s+=xl(a.x,a.y,b.x,b.y,GRAY,1.1,false,.48,'连线只用于显示立方排列，不是化学键的精确图示。')});
 const d=DIRS[st.dir],len=Math.hypot(...d.vec),uv=d.vec.map(v=>v/len),ext=1.65;
 const p1=projUnit(-uv[0]*ext,-uv[1]*ext,-uv[2]*ext),p2=projUnit(uv[0]*ext,uv[1]*ext,uv[2]*ext);
 s+=xl(p1.x,p1.y,p2.x,p2.y,RED,2.8,true,.9,'红色虚线是当前选择的晶向。旋转角只改变观察视角，方向与点阵的相对关系不变。')+xh(p2.x,p2.y,Math.atan2(p2.y-p1.y,p2.x-p1.x),RED,7);
 pts.map(p=>({...p,q:proj(p)})).sort((a,b)=>a.q.depth-b.q.depth).forEach(p=>{
  const rr=(p.na?7:9)*(0.92+0.08*(p.q.depth+1.5)/3);
  s+=xci(p.q.x,p.q.y,rr,p.na?NA:CL,'var(--surface)',p.na?'橙色小球表示钠离子 Na⁺。圆点是振动平衡位置。':'绿色大球表示氯离子 Cl⁻。圆点是振动平衡位置。',.88);
 });
 s+=xci(105,392,6,NA,'var(--surface)')+xt(121,392,'Na⁺','ts','start')+xci(170,392,7.5,CL,'var(--surface)')+xt(187,392,'Cl⁻','ts','start');
 s+=xt(190,414,'旋转角 '+st.angle+'°：视角变，结构不变','tiny');
 /* 右侧晶向切看 */
 s+=`<rect x="350" y="46" width="296" height="346" rx="15" fill="var(--surface1)" stroke="${PUR}" stroke-width="2"/>`;
 s+=xt(498,72,'沿所选晶向“切开看”','th');
 s+=xt(498,100,d.label,'tm')+xt(498,124,'相邻行列间距：'+d.ratioText,'th','middle',d.explain);
 /* 一维沿线粒子序列：间距按比例画，显示理想几何线密度差异 */
 const sep=34*d.ratio,cy=194,x0=498-2*sep;
 for(let i=0;i<5;i++){
  const same=d.species==='same';
  const color=same?CL:(i%2?CL:NA);
  const radius=same?8:(color===CL?8:7);
  const tip='沿所选直线遇到的微粒序列；间距按理想几何比例缩放，不表示真实尺寸。'+(same?'面对角线具体穿过哪种离子取决于直线位置，也可能全是 Na⁺。':'');
  s+=xci(x0+i*sep,cy,radius,color,'var(--surface)',tip);
  if(i<4)s+=xl(x0+i*sep+9,cy,x0+(i+1)*sep-9,cy,GRAY,1.2,true,.75);
 }
 s+=xt(498,230,'沿线排列密度 '+d.density,'tm');
 /* 方向差异卡片 */
 s+=`<rect x="374" y="254" width="248" height="106" rx="13" fill="var(--surface)" stroke="${RED}" stroke-width="1.8"/>`;
 s+=xt(498,276,'为什么和各向异性有关？','th');
 s+=xt(498,304,'方向不同 → 行列间距、排列次序不同','ts');
 s+=xt(498,328,'导热、导电、光学性质可能随方向不同','ts');
 s+=xt(498,350,'但不是所有性质都必然不同','tiny');
 return s;
}
function crystalTemp(p){
 if(p<.35)return 20+80*p/.35;
 if(p<.62)return 100;
 return 100+30*(p-.62)/.38;
}
function glassTemp(p){return 20+95*Math.pow(p,.82)+8*p}
function crystalState(p){if(p<.35)return'固体升温';if(p<.62)return'固液共存，温度保持熔点';return'液体升温'}
function glassState(p){if(p<.25)return'较硬，缓慢升温';if(p<.72)return'逐渐软化，无确定熔点';return'已明显流动'}
function melting(){
 const p=st.heat/100,x0=100,y0=350,gw=480,gh=235;
 let s=xt(340,26,'熔化曲线对比：晶体有平台，非晶体连续软化','th');
 function yT(t){return y0-gh*(t-10)/135}
 s+=xl(x0,y0,x0+gw,y0,GRAY,1.6)+xh(x0+gw,y0,0,GRAY,6)+xl(x0,y0,x0,y0-gh,GRAY,1.6)+xh(x0,y0-gh,-Math.PI/2,GRAY,6);
 s+=xt(x0+gw-4,y0+16,'加热时间','tiny','end')+xt(x0-12,y0-gh+2,'温度','tiny','end');
 /* 熔点参考线 */
 s+=xl(x0,yT(100),x0+gw,yT(100),RED,1.3,true,.72,'水平虚线表示晶体的确定熔点。')+xt(x0+8,yT(100)-10,'熔点','tiny','start');
 /* 晶体曲线分段 */
 const pA=.35,pB=.62;
 s+=xl(x0,yT(crystalTemp(0)),x0+gw*pA,yT(crystalTemp(pA)),BLUE,3.4,false,1,'晶体熔化前：吸热升温。');
 s+=xl(x0+gw*pA,yT(100),x0+gw*pB,yT(100),BLUE,4,false,1,'平台：晶体在确定熔点熔化，吸热但温度不变。');
 s+=xl(x0+gw*pB,yT(100),x0+gw,yT(crystalTemp(1)),BLUE,3.4,false,1,'熔化完成后：液体继续升温。');
 /* 非晶体平滑曲线 */
 let path='';
 for(let i=0;i<=60;i++){const q=i/60,x=x0+gw*q,y=yT(glassTemp(q));path+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
 s+=`<path d="${path}" fill="none" stroke="${ORANGE}" stroke-width="3.4" data-tip="${esc('非晶体连续升温、逐渐软化，没有温度保持不变的熔化平台。')}"/>`;
 /* 当前进程 */
 const x=x0+gw*p;
 s+=xl(x,y0,x,y0-gh,GRAY,1.2,true,.65,'拖动加热进程时，这条竖线表示当前时刻。');
 s+=xci(x,yT(crystalTemp(p)),7,BLUE,'var(--surface)','蓝色点：晶体当前状态。')+xci(x,yT(glassTemp(p)),7,ORANGE,'var(--surface)','橙色点：非晶体当前状态。');
 s+=xt(210,72,'晶体','tm','middle','蓝色曲线：在熔点处出现水平平台。')+xl(176,82,176,94,BLUE,3)+xl(176,88,204,88,BLUE,3);
 s+=xt(500,72,'非晶体','tm','middle','橙色曲线：连续上升，无平台。')+xl(464,88,492,88,ORANGE,3);
 s+=`<rect x="104" y="374" width="472" height="38" rx="12" fill="var(--surface1)" stroke="${p>=.35&&p<.62?RED:BLUE}" stroke-width="1.8"/>`;
 s+=xt(340,393,p>=.35&&p<.62?'此刻晶体正在平台上熔化：吸热，温度不变':'非晶体全段都没有这样的水平平台','tm');
 return s;
}
function render(){
 let s;
 if(st.mode==='lattice')s=lattice();else s=melting();
 scene.innerHTML=s;
 if(st.mode==='lattice'){
  const d=DIRS[st.dir];
  readout.innerHTML=metric('模式','晶体结构','旋转和切看 NaCl 立方点阵。')+metric('旋转角',st.angle+'°','只改变观察角度，不改变内部排列。')+metric('观察方向',d.label,'三个按钮切换晶向。')+metric('相邻行列间距',d.ratioText,'理想几何点阵的比例。')+metric('沿线排列密度',d.density,'间距越大，沿线排列越稀。')+metric('核心结论','排列随方向而变','这是某些单晶体各向异性的微观根源。');
  panel.innerHTML='<h3>怎样从点阵走到各向异性？</h3>把微粒平衡位置抽象成规则点阵后，沿不同方向看到的行列间距、排列次序和相互作用路径可能不同。以理想立方点阵为例，沿棱方向间距是 d，面对角线是 √2 d，体对角线是 √3 d。导热、导电和光的传播都与微观排列及相互作用有关，所以单晶体可能表现各向异性。注意边界：这解释的是“可能产生方向差异”的根源，不是说任何晶体、任何性质在所有方向都不同；具体性质还受晶体对称性影响。多晶体由于大量晶粒取向杂乱，这些方向差异在宏观上被平均，通常表现为各向同性。';
 }else{
  const p=st.heat/100;
  readout.innerHTML=metric('模式','熔化对比','蓝色为晶体，橙色为非晶体。')+metric('加热进程',st.heat+'%','横轴表示持续加热时间。')+metric('晶体状态',crystalState(p),'晶体在确定熔点出现平台。')+metric('非晶体状态',glassState(p),'非晶体逐渐软化。')+metric('晶体有平台？','有','平台对应确定熔点。')+metric('非晶体有平台？','没有','没有确定熔化温度，但不是不能熔化。');
  panel.innerHTML='<h3>“没有确定熔点”到底是什么意思？</h3>晶体在熔化时吸热但温度保持不变，温度—时间曲线上出现水平平台，平台温度就是确定熔点。非晶体没有一个明确温度让它突然完成固液转变；它会在升温过程中逐渐变软、逐渐能流动，曲线连续上升、没有水平平台。所以教材说非晶体“没有确定的熔化温度”，不是说非晶体不能熔化。玻璃、蜂蜡、松香、沥青都能软化或流动，只是熔化发生在一个温度范围内。';
 }
}
function sync(){
 $('sdOA').textContent=st.angle+'°';
 $('sdOH').textContent=st.heat+'%';
 $('sdAngleCtl').style.display=st.mode==='lattice'?'':'none';
 $('sdHeatCtl').style.display=st.mode==='melting'?'':'none';
 $('sdDirs').style.display=st.mode==='lattice'?'grid':'none';
 document.querySelectorAll('[data-sdmode]').forEach(b=>b.classList.toggle('on',b.dataset.sdmode===st.mode));
 document.querySelectorAll('[data-sddir]').forEach(b=>b.classList.toggle('on',b.dataset.sddir===st.dir));
 render();
}
function setAngle(v){st.angle=clampNum(+v,0,360);$('sdAngle').value=st.angle;sync()}
function setHeat(v){st.heat=clampNum(+v,0,100);$('sdHeat').value=st.heat;sync()}
$('sdAngle').addEventListener('input',()=>setAngle($('sdAngle').value));
$('sdHeat').addEventListener('input',()=>setHeat($('sdHeat').value));
document.querySelectorAll('[data-sdmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.sdmode;sync()});
document.querySelectorAll('[data-sddir]').forEach(b=>b.onclick=()=>{st.dir=b.dataset.sddir;sync()});
window.solidsData=function(){
 const d=DIRS[st.dir],p=st.heat/100;
 return{
  beats:BEATS.length,mode:st.mode,angle:st.angle,direction:st.dir,heat:st.heat,
  directionRatios:{axis:1,face:Math.SQRT2,body:Math.sqrt(3)},currentRatio:d.ratio,
  rotationInvariant:true,
  facts:{
   crystalExamples:['石英','云母','明矾','食盐','硫酸铜','味精','雪花'],
   noncrystalExamples:['玻璃','蜂蜡','松香','沥青','橡胶'],
   singleCrystalAnisotropic:true,polycrystalIsCrystal:true,polycrystalMacroscopicallyIsotropic:true,
   noncrystalCanMelt:true,noncrystalHasDefiniteMeltingPoint:false,
   microstructure:'原子、分子或离子按一定规则排列，具有空间上的周期性',
   graphiteDiamond:'同为碳原子，排列不同，性质迥异',
   conversion:'天然石英是晶体，熔化后再凝固的石英玻璃是非晶体；有些非晶体可转化为晶体',
   liquidCrystalSection:'人教版第5节《液体》，不在本节'
  },
  melting:{progress:p,crystalTemp:crystalTemp(p),noncrystalTemp:glassTemp(p),crystalState:crystalState(p),noncrystalState:glassState(p),crystalHasPlateau:true,noncrystalHasPlateau:false,plateauRange:[.35,.62]}
 };
};
sync();
}

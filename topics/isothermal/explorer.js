/* 气体的等温变化实验台：拖活塞改变体积，实时验证 pV=C。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('itPanel'),tableWrap=$('itTableWrap');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
/* 模型常量：长度 l(cm)，横截面积 S=2 cm²，V=l·S(mL)；l0=10 cm、p0=1×10⁵ Pa */
const S_AREA=2,L0=10,P0=1,C=P0*L0*S_AREA;/* C=20 (10⁵Pa·mL)，即 2.0×10⁶ Pa·mL */
const st={l:10,records:[]};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
function vol(){return st.l*S_AREA}
function pres(){return C/vol()}/* 单位 10⁵ Pa */
function fmtP(p){return p.toFixed(2)+'×10⁵ Pa'}
/* 几何：针筒 x 40~380（l:4~12cm → 气体宽 25px/cm），y 56~118 */
const SX0=40,PPCM=25,SY0=56,SH=62;
function gasW(){return st.l*PPCM}
function pistonX(){return SX0+gasW()}
/* p-V 图与 p-1/V 图几何 */
const GX0=64,GY0=402,GW=250,GH=180;/* p-V */
const HX0=420,HY0=402,HW=230,HH=180;/* p-1/V */
function pvX(v){return GX0+GW*v/48}/* 横轴为真实 V=0 原点，范围 0~48 mL */
function pvY(p){return GY0-GH*p/2.7}/* p 轴最大 2.7 (10⁵Pa)，V=8 mL 时 p=2.5 留有顶端余量 */
function piX(inv){return HX0+HW*inv/0.125}/* 1/V: 0~0.125 /mL，过真实原点 */
function piY(p){return HY0-HH*p/2.7}
function hyperbolaPts(k){
 /* k=1 当前温度等温线；k=1.5 温度更高（示意）。横轴真实 V=0 原点，曲线从 V=7 画起，
    覆盖滑块最小体积 8 mL，顶端按坐标裁剪自然进入。 */
 const pts=[];
 for(let v=7;v<=48;v+=.5){
  const p=k*C/v;if(p>2.7)continue;
  pts.push([pvX(v),pvY(p)]);
 }
 return pts;
}
function molecules(){
 /* 一定质量：分子数固定 12 个；位置随体积缩放，数密度视觉变化 */
 const w=gasW(),n=12;
 let s='';
 for(let i=0;i<n;i++){
  const fx=rnd(i+3),fy=rnd(i+53);
  const x=SX0+8+fx*Math.max(8,w-16),y=SY0+10+fy*(SH-20),a=rnd(i+80)*Math.PI*2,l=8+rnd(i+120)*8;
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,BLUE,1.2)+xci(x,y,3,BLUE,'','圆点表示分子，数量固定表示气体质量一定；箭头长短不变表示温度不变、分子平均动能不变。',.8);
 }
 /* 撞壁闪点：数量随压强增多，定性表示单位时间单位面积撞壁分子数 */
 const flashes=Math.round(1+pres()*3.2);
 for(let i=0;i<flashes;i++){
  const y=SY0+9+rnd(i+17)*(SH-18);
  s+=`<circle cx="${pistonX()-4}" cy="${y}" r="3.2" fill="${ORANGE}" data-tip="${esc('闪点示意分子撞击活塞（器壁）；压强越大，单位时间、单位面积上碰撞的分子数越多。')}"/>`;
 }
 return s;
}
function recordPointsPV(){
 return st.records.map(r=>xci(pvX(r.v),pvY(r.p),4.5,RED,'var(--surface)','记录的一组实验数据：应落在等温线上。')).join('');
}
function recordPointsPI(){
 return st.records.map(r=>xci(piX(1/r.v),piY(r.p),4.5,RED,'var(--surface)','同一组数据按（1/V，p）重描：应落在过原点的直线上。')).join('');
}
function render(){
 const v=vol(),p=pres(),w=gasW(),px=pistonX();
 let s=xt(340,24,'等温实验台：拖活塞，看压强、乘积与两张图怎样联动','th');
 /* 针筒 */
 s+=`<rect x="${SX0}" y="${SY0}" width="340" height="${SH}" rx="10" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.2" data-tip="${esc('注射器筒；刻度读出空气柱长度 l。')}"/>`;
 for(let i=1;i<12;i++){const x=SX0+340*i/12;s+=xl(x,SY0,x,SY0+(i%3?8:13),GRAY,1.1)}
 s+=`<rect x="${SX0}" y="${SY0+5}" width="${w}" height="${SH-10}" fill="${BLUE}" opacity=".13"/>`;
 s+=molecules();
 s+=`<rect x="${px}" y="${SY0+2}" width="16" height="${SH-4}" rx="4" fill="${ORANGE}" opacity=".92" stroke="var(--surface)" stroke-width="1" pointer-events="none"/>`;
 s+=`<rect id="itPiston" x="${px-9}" y="${SY0}" width="34" height="${SH}" fill="${ORANGE}" opacity="0" data-tip="${esc('柱塞：按住左右拖动，改变空气柱体积；实际实验中要缓慢移动。')}"/>`;
 s+=`<rect x="${px+16}" y="${SY0+SH/2-6}" width="${Math.max(14,340-gasW()-16)}" height="12" rx="6" fill="${ORANGE}" opacity=".5"/>`;
 s+=`<rect x="${SX0-13}" y="${SY0+SH/2-10}" width="14" height="20" rx="5" fill="${PUR}" opacity=".8" data-tip="${esc('橡胶套：封闭气体，保证质量不变。')}"/>`;
 s+=xt(SX0+w/2,SY0+SH+16,'空气柱 l = '+st.l.toFixed(1)+' cm，V = '+v.toFixed(1)+' mL','tm');
 /* 压力表：经柱塞推杆内中空通道与空气柱相连（对照教材图 2.2-1 的结构） */
 s+=`<path d="M${px+2} ${SY0+SH/2} L498 ${SY0+SH/2}" fill="none" stroke="${PUR}" stroke-width="4.5" opacity=".55" data-tip="${esc('连接通道：压力表经柱塞推杆内的中空通道与封闭空气柱相连。')}"/>`;
 s+=xci(530,SY0+SH/2,30,'var(--surface1)',ORANGE,'压力表读数：空气柱压强 p；经柱塞推杆内通道与空气柱相连。');
 for(let i=0;i<7;i++){const a=-Math.PI*.82+i*Math.PI*.27;s+=xl(530+Math.cos(a)*21,SY0+SH/2+Math.sin(a)*21,530+Math.cos(a)*26,SY0+SH/2+Math.sin(a)*26,GRAY,1.1)}
 const na=-Math.PI*.75+Math.PI*1.5*clampNum((p-.4)/(2.5-.4),0,1);
 s+=xl(530,SY0+SH/2,530+Math.cos(na)*18,SY0+SH/2+Math.sin(na)*18,RED,2.2);
 s+=xt(530,SY0+SH+22,'p = '+fmtP(p),'tm');
 /* 温度标识 */
 s+=`<rect x="588" y="${SY0+4}" width="80" height="46" rx="11" fill="var(--surface1)" stroke="${GREEN}" stroke-width="1.8"/>`+xt(628,SY0+20,'温度不变','ts')+xt(628,SY0+40,'T 恒定','th');
 /* p-V 图 */
 s+=xt(GX0+GW/2,152,'p-V 图：点沿等温线（双曲线）移动','tm');
 s+=xl(GX0,GY0,GX0+GW,GY0,GRAY,1.5)+xh(GX0+GW,GY0,0,GRAY,6)+xl(GX0,GY0,GX0,GY0-GH,GRAY,1.5)+xh(GX0,GY0-GH,-Math.PI/2,GRAY,6);
 s+=xt(GX0+GW-2,GY0+15,'V','tiny','end')+xt(GX0-10,GY0-GH+2,'p','tiny','end')+xt(GX0-4,GY0+2,'O','tiny','end');
 const hp=hyperbolaPts(1);
 s+=`<polyline id="itIsoMain" points="${hp.map(q=>q.map(z=>z.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="2.8" data-tip="${esc('等温线：pV=C 的双曲线一支；横轴左端就是 V=0，曲线在任何有限压强下都碰不到纵轴。')}"/>`;
 /* 更高温度虚线 */
 const hp2=hyperbolaPts(1.5);
 s+=`<polyline id="itIsoHot" points="${hp2.map(q=>q.map(z=>z.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${GRAY}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".7" data-tip="${esc('温度更高时的等温线（示意）：同样体积下压强更大，整条曲线离原点更远。')}"/>`;
 s+=xt(GX0+GW-6,GY0-GH+26,'虚线：温度更高','tiny','end');
 s+=recordPointsPV();
 s+=xci(pvX(v),pvY(p),6.5,RED,'var(--surface)','当前状态点：拖动活塞时沿等温线移动。');
 /* p-1/V 图 */
 s+=xt(HX0+HW/2,152,'p-1/V 图：点沿过原点的直线移动','tm');
 s+=xl(HX0,HY0,HX0+HW,HY0,GRAY,1.5)+xh(HX0+HW,HY0,0,GRAY,6)+xl(HX0,HY0,HX0,HY0-HH,GRAY,1.5)+xh(HX0,HY0-HH,-Math.PI/2,GRAY,6);
 s+=xt(HX0+HW-2,HY0+15,'1/V','tiny','end')+xt(HX0-10,HY0-HH+2,'p','tiny','end')+xt(HX0-4,HY0+2,'O','tiny','end');
 const invMax=1/8;/* V 最小 8 mL → 1/V 最大 0.125 */
 const lEnd=[piX(Math.min(invMax,0.125)),piY(Math.min(2.7,C*Math.min(invMax,0.125)))];
 s+=xl(HX0,HY0,lEnd[0],lEnd[1],GREEN,2.8,false,1,'p-1/V 图象是过原点的直线：p 与 1/V 成正比 ⇔ p 与 V 成反比。');
 s+=recordPointsPI();
 s+=xci(piX(1/v),piY(p),6.5,RED,'var(--surface)','当前状态点：拖动活塞时沿过原点的直线移动。');
 scene.innerHTML=s;
 const pvC=(p*v).toFixed(1)+'×10⁵ Pa·mL';
 readout.innerHTML=metric('体积 V',v.toFixed(1)+' mL','V = l × S，S = 2 cm²。')+metric('压强 p',fmtP(p),'按 pV = C 实时计算。')+metric('pV 乘积',pvC,'温度不变、质量不变时乘积不变，这个值就是 C；与数据表最后一列单位一致。')+metric('数密度','体积越小越大','分子数固定，空间越小越挤。')+metric('玻意耳定律','p₁V₁ = p₂V₂','适用条件：一定质量、温度不变。');
 renderTable();
 panel.innerHTML='<h3>为什么体积减半，压强恰好翻倍？</h3>温度不变时，分子的平均动能不变，每个分子撞壁的“力度”不变；但体积减半后，同样数量的分子挤在一半的空间里，数密度翻倍，单位时间、单位面积上撞壁的分子数也翻倍，压强于是翻倍。宏观上这就是 pV=C。注意适用前提：气体的质量不变（橡胶套密封）、温度不变（操作要缓慢）。若 p-1/V 图象上的点不在过原点的直线上，说明反比关系不成立——可能是漏气、温度变化或数据太少，不能硬套定律。微观解释引自本章第 3 节“拓展学习”。';
}
function renderTable(){
 if(!st.records.length){tableWrap.innerHTML='';return}
 let h='<table id="itTable"><tr><th>序号</th><th>体积 V / mL</th><th>压强 p / (10⁵ Pa)</th><th>pV 乘积 / (10⁵ Pa·mL)</th></tr>';
 st.records.forEach((r,i)=>{h+='<tr><td>'+(i+1)+'</td><td>'+r.v.toFixed(1)+'</td><td>'+r.p.toFixed(2)+'</td><td>'+(r.p*r.v).toFixed(1)+'</td></tr>'});
 h+='</table>';
 tableWrap.innerHTML=h;
}
function sync(){
 $('itOL').textContent=st.l.toFixed(1)+' cm';
 render();
}
function setL(v){st.l=clampNum(+v,4,12);$('itL').value=st.l;sync()}
$('itL').addEventListener('input',()=>setL($('itL').value));
$('itRecord').onclick=()=>{
 if(st.records.length>=8)return;
 st.records.push({v:vol(),p:pres()});
 render();
};
$('itClear').onclick=()=>{st.records=[];render()};
document.querySelectorAll('[data-itpreset]').forEach(b=>b.onclick=()=>{
 setL(b.dataset.itpreset==='half'?5:10);
});
/* 活塞拖动 */
let dragging=false;
scene.parentElement.addEventListener('pointerdown',e=>{
 const t=e.target;
 if(t&&t.id==='itPiston'){dragging=true;e.preventDefault()}
});
window.addEventListener('pointermove',e=>{
 if(!dragging)return;
 const svg=document.getElementById('xsvg'),r=svg.getBoundingClientRect();
 const x=(e.clientX-r.left)*680/r.width;
 setL((x-SX0)/PPCM);
});
window.addEventListener('pointerup',()=>{dragging=false});
window.isothermalData=function(){
 const v=vol(),p=pres();
 return{
  beats:BEATS.length,l:st.l,volume:v,pressure:p,product:p*v,
  constC:C,productConstant:Math.abs(p*v-C)<1e-9,
  halfCompression:{l:5,v:10,p:2,doubles:true},
  conditions:{fixedMass:true,constantTemperature:true},
  isotherm:{shape:'hyperbola-not-line',vZeroImpossible:true,higherTempFartherFromOrigin:true,t2HotterByHigherPressureAtSameVolume:true},
  pInv:{lineThroughOrigin:true,offLineMeans:'漏气、温度变化或数据太少/偶然误差'},
  exercise:{footballRatio:2,footballPremise:'打气过程温度保持不变',barometerMM:756,dataGroups:[{l:39.8,p:1.024},{l:40.3,p:0.998}]},
  micro:{avgKineticEnergyFixed:true,densityUpWhenVolumeDown:true,moreWallCollisionsHigherPressure:true,source:'第3节拓展学习'},
  records:st.records.map(r=>({v:r.v,p:r.p,product:r.p*r.v}))
 };
};
sync();
}

/* 实验台：发射速度实验（按真实引力数值积分，分类由机械能与近地点解析判定）+ 圆轨道比较（真实数据计算） */
let xpMode='launch',xpT=0,xpLastTs=null,xpPlaying=true;
const XGREEN='#059669',XBLUE='#0284c7',XAMBER='#d97706',XPURPLE='#7c3aed',XRED='#dc2626',XGRAY='#64748b';
const GMC=6.67e-11*5.98e24,REARTH=6.4e6;/* SI：Gm地 与地球半径 */

function xpArrow(x1,y1,x2,y2,color,label,tip,lx=14,ly=0){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+4.5*px} ${by+4.5*py} L${bx-4.5*px} ${by-4.5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm'):''}</g>`;
}
function xpMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function xpEarth(cx,cy,r){
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2f6fb4"/><ellipse cx="${cx-r*.3}" cy="${cy-r*.24}" rx="${r*.32}" ry="${r*.2}" fill="#7cc48a" opacity=".85"/><ellipse cx="${cx+r*.26}" cy="${cy+r*.12}" rx="${r*.27}" ry="${r*.22}" fill="#7cc48a" opacity=".85"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d4e89" stroke-width="1.5"/>`;
}

/* ---------- 模式一：发射速度实验 ----------
   模型（与导览一致）：归一化 R=1、GM=1，地表环绕速度=1（7.9 km/s）、地表逃逸速度=√2；
   发射点在 r0=1.01R（地表附近约64 km的理想化高山，山顶仅视觉示意）。
   分类不做硬编码阈值，完全由轨道力学解析判定，与数值积分一致：
   机械能 E=v²/2-GM/r0 ≥ 0 → 逃逸；E<0 为束缚轨道，近地点 ≤ R → 落回地面；
   束缚且不撞地时按偏心率区分圆/椭圆。 */
function launchAnalyze(v){
 const vn=v/7.9,r0=orbR0;
 const E=vn*vn/2-1/r0;
 if(E>=0)return{cls:'escape',vn,E,text:'脱离地球，一去不回',tip:'机械能 E ≥ 0：速度达到或超过逃逸速度，物体克服地球引力永远离开。第二宇宙速度11.2 km/s 就是从地面附近逃逸的速度。'};
 const h2=(vn*r0)*(vn*r0);
 const e=Math.sqrt(Math.max(0,1+2*E*h2));
 const rp=h2/(1+e);/* 近地点（归一化） */
 if(rp<=1)return{cls:'crash',vn,E,e,rp,text:'落回地面',tip:'机械能 E < 0 是束缚轨道，但近地点低于地面，物体绕不完一圈就落回地面。'};
 if(e<.03)return{cls:'circle',vn,E,e,rp,text:'圆轨道：绕地球转圈',tip:'近地点高于地面且偏心率很小，近似圆轨道。发射点贴近地表时，环绕速度就是第一宇宙速度7.9 km/s。'};
 return{cls:'ellipse',vn,E,e,rp,text:'椭圆轨道',tip:'机械能 E < 0 的束缚轨道，近地点高于地面，物体沿椭圆绕地球运行，不会落回也不会离开。'};
}

const LX=200,LY=170,LBASE=52;/* 地心、基准比例尺（px/地球半径） */
const RATE=.72;/* 归一化时间流速：贴地圆轨道一圈约 9 秒（画面时间压缩） */
function xpRenderLaunch(){
 const v=+$('inV0').value;
 $('ov0').textContent=xf(v)+' km/s';
 const an=launchAnalyze(v),sim=simOrbit(an.vn);
 /* 自适应缩放：让整条轨迹（逃逸轨迹截取 r≤5 部分）都放进左侧区域 */
 let mnx=0,mxx=0,mny=0,mxy=0;
 sim.pts.forEach(p=>{
  const r=Math.hypot(p[0],p[1]);if(r>5)return;
  mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1]);
 });
 const sc=Math.min(LBASE,
  (LX-16)/Math.max(.01,-mnx),
  (404-LX)/Math.max(.01,mxx),
  (LY-34)/Math.max(.01,orbR0,-mny),
  (306-LY)/Math.max(.01,mxy));
 const LR=sc;/* 地球半径像素 = scale × 1 */
 /* 动画位置：归一化时间 τ = xpT*RATE，沿等时间间隔的点序列推进 */
 const rawDt=sim.rawDt,n=sim.pts.length;
 let idxf=xpT*RATE/rawDt,finished=false;
 if(sim.fate==='orbit'){idxf=idxf%n}else if(idxf>=n-1){idxf=n-1;finished=true}
 const idx=Math.max(0,Math.floor(idxf));
 const px=p=>[LX+p[0]*sc,LY+p[1]*sc];
 const shown=sim.pts.slice(0,idx+1).map(px);
 const cur=shown[shown.length-1]||px([0,-orbR0]);
 let g='';
 g+=xText(340,18,'从山顶水平发射：轨迹按引力定律计算（理想化模拟）','th');
 g+=xpEarth(LX,LY,LR);
 /* 山顶小突起：按真实比例只有约1%地球半径 */
 const sy=LY-LR,syT=LY-orbR0*sc;
 g+=`<path d="M${LX-7} ${sy+1.5} L${LX} ${syT} L${LX+7} ${sy+1.5} Z" fill="#8a94a6" data-tip="山顶是发射点。即使几千米高的山也不到地球半径的千分之一，按真实比例只是小突起；它只是让物体离开地面的理想化装置。"/>`;
 /* 轨迹：逃逸轨迹画到状态牌左缘为止 */
 const trajColor=an.cls==='escape'?XRED:an.cls==='ellipse'?XAMBER:an.cls==='circle'?XGREEN:XBLUE;
 const shownClip=shown.filter(q=>q[0]<402);
 if(shownClip.length>1)g+=`<polyline points="${shownClip.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}" fill="none" stroke="${trajColor}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" data-tip="轨迹按平方反比引力数值积分画出；发射点处初速度沿水平方向。${an.cls==='escape'?'逃逸轨迹很长，只画出开始的一段。':''}"/>`;
 /* 物体与箭头 */
 const nxt=sim.pts[Math.min(n-1,idx+1)],curN=sim.pts[idx];
 let dxn=nxt[0]-curN[0],dyn=nxt[1]-curN[1];
 const dl=Math.hypot(dxn,dyn)||1;dxn/=dl;dyn/=dl;
 if((!finished||sim.fate==='orbit')&&cur[0]<402){
  g+=xpArrow(cur[0],cur[1],cur[0]+dxn*42,cur[1]+dyn*42,XGREEN,'v','绿色箭头表示速度，沿轨迹切线，从物体所在位置出发。',10,-8);
  const ux=(cur[0]-LX)/sc,uy=(cur[1]-LY)/sc,ul=Math.hypot(ux,uy)||1;
  if(ul>1.02)g+=xpArrow(cur[0],cur[1],cur[0]-ux/ul*38,cur[1]-uy/ul*38,XRED,'','红色箭头表示地球引力，指向地心，从物体所在位置出发。');
  g+=`<circle cx="${cur[0]}" cy="${cur[1]}" r="7" fill="${XAMBER}" data-tip="发射的物体。"/>`;
 }
 /* 结局标注 */
 if(finished&&sim.fate==='crashed'){
  g+=`<g data-tip="物体落回地面。"><path d="M${cur[0]-7} ${cur[1]-7} L${cur[0]+7} ${cur[1]+7} M${cur[0]+7} ${cur[1]-7} L${cur[0]-7} ${cur[1]+7}" stroke="${XRED}" stroke-width="4" stroke-linecap="round"/></g>`;
  g+=xText(Math.min(640,Math.max(60,cur[0]+8)),cur[1]-18,'落回地面','tm','start','近地点低于地面：轨迹与地表相交。');
 }
 if(finished&&sim.fate==='escape'&&an.cls==='escape'){
  g+=xText(150,52,'已远离地球，不再回来','tm','middle','机械能 E ≥ 0，地球引力再也拉不住它。');
 }
 /* 地球标签置顶层绘制，带底色描边防止被轨迹压盖 */
 g+=`<text class="ts" x="${LX+LR+14}" y="${LY+LR-4}" text-anchor="start" dominant-baseline="central" stroke="var(--surface)" stroke-width="4" paint-order="stroke" data-tip="蓝色圆表示地球，半径按与轨道一致的比例绘制。">地球</text>`;
 /* 状态牌 */
 const refText=v<7.9?'v < 7.9：达不到环绕速度':Math.abs(v-7.9)<.06?'v = 7.9：第一宇宙速度':v<11.2?'7.9 < v < 11.2：介于环绕与逃逸之间':'v ≥ 11.2：达到第二宇宙速度';
 g+=`<rect x="420" y="210" width="246" height="96" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(543,238,`v = ${xf(v)} km/s`,'th');
 g+=xText(543,266,an.text,'tm','middle',an.tip);
 g+=xText(543,292,refText,'ts');
 $('xscene').innerHTML=g;
 const ratio=v/7.9;
 $('readout').innerHTML=[
  xpMetric('发射速度',xf(v)+' km/s','在地面附近水平发射的速度。第一宇宙速度7.9 km/s 是贴地圆轨道速度。'),
  xpMetric('机械能 E',(an.E<0?'E < 0：束缚':'E ≥ 0：逃逸'),'E = v²/2 − GM/r。E<0 轨道封闭（圆或椭圆），E≥0 物体能飞到无穷远——是否逃逸由它判定，与积分结果一致。'),
  xpMetric('轨迹类型',an.text,an.tip),
  xpMetric('再快会怎样','v ≥ 16.7 km/s 挣脱太阳','第三宇宙速度16.7 km/s：挣脱太阳引力，飞到太阳系外。本模拟不含太阳引力。')
 ].join('');
}

/* ---------- 模式二：圆轨道比较 ---------- */
const OX=170,OY=176,OR=20;/* 地心、地球半径像素 */
function hFromSlider(s){return 200*Math.pow(180,s/100)}/* 200～36000 km，对数刻度 */
function kmfmt(h){return String(Math.round(h)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' km'}
function xpRenderOrbit(){
 const s=+$('inH').value,h=hFromSlider(s);
 const rkm=6400+h,rm=rkm*1000;
 const v=Math.sqrt(GMC/rm);/* m/s */
 const vkm=v/1000;
 const T=2*Math.PI*rm/v;/* s */
 const tmin=T/60;
 const tText=tmin>=120?xf(tmin/60)+' h':xf(tmin)+' min';
 $('oheight').textContent=kmfmt(h);
 const orbPx=OR*rkm/6400,syncPx=OR*42400/6400;
 /* 角速度比按真实周期比：同步 24h；画面同步卫星 40 秒一圈（时间压缩） */
 const Tsync=24*3600;
 const wSync=xpT*2*Math.PI/40;
 const wUser=wSync*Tsync/T;
 const aU=-Math.PI/2+wUser%(Math.PI*2),aS=-Math.PI/2+wSync%(Math.PI*2);
 const ux=OX+orbPx*Math.cos(aU),uy=OY+orbPx*Math.sin(aU);
 const sx=OX+syncPx*Math.cos(aS),sy=OY+syncPx*Math.sin(aS);
 let g='';
 g+=xText(340,18,'圆轨道卫星：轨道越高，速度越小，周期越长','th');
 g+=xpEarth(OX,OY,OR);
 g+=`<text class="ts" x="${OX}" y="${OY+OR+13}" text-anchor="middle" dominant-baseline="central" stroke="var(--surface)" stroke-width="4" paint-order="stroke">地球</text>`;
 /* 同步轨道虚线对照 */
 g+=`<circle cx="${OX}" cy="${OY}" r="${syncPx}" fill="none" stroke="${XPURPLE}" stroke-width="1.8" stroke-dasharray="6 5" data-tip="紫色虚线：同步卫星轨道（高度约36000 km，周期约24小时），按真实比例。"/>`;
 g+=`<rect x="${sx-8}" y="${sy-4}" width="16" height="8" rx="2" fill="${XPURPLE}" data-tip="同步卫星：一圈约24小时。"/>`;
 /* 用户轨道 */
 g+=`<circle cx="${OX}" cy="${OY}" r="${orbPx}" fill="none" stroke="${XAMBER}" stroke-width="2.6" data-tip="你选择的圆轨道，半径按真实比例绘制：r = 6400 km + h。低轨道几乎贴住地表——这正是“近地”的含义。"/>`;
 g+=`<circle cx="${ux}" cy="${uy}" r="7" fill="${XAMBER}" data-tip="你选择的轨道上的卫星。"/>`;
 const tx=-Math.sin(aU),ty=Math.cos(aU),alen=22+14*Math.min(1,vkm/8);
 g+=xpArrow(ux,uy,ux+tx*alen,uy+ty*alen,XGREEN,'','绿色箭头表示卫星速度，沿切线。');
 /* 信息牌 */
 const isSync=h>34000;
 g+=`<rect x="420" y="46" width="246" height="240" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(543,74,'你的圆轨道','th');
 g+=xText(543,108,`h ≈ ${kmfmt(h)}`,'tm');
 g+=xText(543,134,`r = 6400 + h ≈ ${xf(rkm)} km`,'ts');
 g+=xText(543,168,`v = √(Gm地/r) ≈ ${xf(vkm)} km/s`,'tm');
 g+=xText(543,200,`T = 2πr/v ≈ ${tText}`,'tm');
 g+=xText(543,238,isSync?'≈ 同步卫星':'近地卫星：几乎贴着地表飞','ts','middle',isSync?'周期与地球自转周期相同。':'' );
 g+=xText(543,264,isSync?'赤道面内且与自转同向者，才相对地面静止':'高度越高，v 越小、T 越长','ts','middle',isSync?'教材原文：其中一种的轨道平面与赤道平面成0度角，运动方向与地球自转方向相同，因相对地面静止，也称静止卫星。':'');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xpMetric('轨道高度 h',kmfmt(h),'卫星距地面的高度。200 km 是近地卫星，约36000 km 是同步卫星。'),
  xpMetric('环绕速度 v',xf(vkm)+' km/s','由 v=√(Gm地/r) 用真实数据计算；r 越大 v 越小。'),
  xpMetric('周期 T',tText,'T=2πr/v。教材取同步高度约数36000 km，算出的周期略大于24 h；精确同步高度约35786 km 时正好是一个恒星日。'),
  xpMetric('对比第一宇宙速度',xf(vkm/7.9)+' ×','7.9 km/s 是地面附近（r≈R）的环绕速度，是圆轨道速度的上限。')
 ].join('');
}

function xpRender(){if(xpMode==='launch')xpRenderLaunch();else xpRenderOrbit()}
function xpSetPlaying(p){xpPlaying=p;['xplay','xplay2'].forEach(id=>{const el=$(id);if(el){el.textContent=p?'❚❚ 暂停':'▶ 继续';el.classList.toggle('on',p)}})}

function initExplorer(){
 $('xmodes').onclick=e=>{const b=e.target.closest('[data-xmode]');if(!b)return;xpMode=b.dataset.xmode;[...$('xmodes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-launch').hidden=xpMode!=='launch';$('xp-orbit').hidden=xpMode!=='orbit';xpRender()};
 $('inV0').addEventListener('input',()=>{xpT=0;xpRender()});
 $('inH').addEventListener('input',xpRender);
 const rl=$('xrelaunch');if(rl)rl.onclick=()=>{xpT=0;xpRender()};
 const rs=$('xreset2');if(rs)rs.onclick=()=>{xpT=0;xpRender()};
 ['xplay','xplay2'].forEach(id=>{const el=$(id);if(el)el.onclick=()=>xpSetPlaying(!xpPlaying)});
 xpRender();
 const loop=ts=>{if(xpLastTs==null)xpLastTs=ts;const dt=Math.min(.05,(ts-xpLastTs)/1000);xpLastTs=ts;if(xpPlaying&&!document.hidden)xpT+=dt;xpRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

/* 光的偏振与激光 · 分步导览。
   角约定：偏振片透振方向与偏振方向都用“相对竖直方向的夹角”表示，
   0° 为竖直参考方向；两片透振方向夹角 0° 时平行（透射最强），90° 时垂直（透射最弱）。偏振片上的线只是透振方向标记。 */
registerType('lpLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.map(v=>+v.toFixed(2)).join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.4}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.lineOpacity?` opacity="${it.lineOpacity}"`:''}/>`).join('')}</g>`);
registerType('lpArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="var(--surface)" stroke-width="${(it.width||3)+3}" stroke-linecap="round" opacity=".74"/><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('lpDouble',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*10*ux+5*px} ${y+sgn*10*uy+5*py} L${x+sgn*10*ux-5*px} ${y+sgn*10*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+9*ux}" y1="${it.y1+9*uy}" x2="${it.x2-9*ux}" y2="${it.y2-9*uy}" stroke="${it.color}" stroke-width="${it.width||2.2}" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,it.lc||'tm'):''}</g>`;
});
registerType('lpCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean),hh=it.h||(38+24*(rows.length-1));
 let g=`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-hh/2}" width="${it.w}" height="${hh}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,k)=>{g+=T(it.x,it.y+(k-(rows.length-1)/2)*24,r,k===0?'th':'ts')});
 return g+'</g>';
});
registerType('lpTable',(it,T,o,tp)=>{
 const x=it.x,y=it.y,widths=it.widths,rh=it.rh||30,rows=it.rows,heads=it.heads,total=widths.reduce((a,b)=>a+b,0);
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${total}" height="${rh*(rows.length+1)}" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;for(let c=0;c<widths.length;c++){if(c)g+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+rh*(rows.length+1)}" stroke="var(--border-strong)"/>`;xx+=widths[c]}
 for(let r=0;r<=rows.length;r++)if(r)g+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+total}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 let x0=x;heads.forEach((h,c)=>{g+=T(x0+widths[c]/2,y+rh/2,h,'tm');x0+=widths[c]});
 rows.forEach((row,r)=>{let xx=x;row.forEach((cell,c)=>{g+=T(xx+widths[c]/2,y+(r+1.5)*rh,cell,'ts');xx+=widths[c]})});
 return g+'</g>';
});

const LPBLUE='#0284c7',LPPURPLE='#7c3aed',LPGREEN='#059669',LPRED='#dc2626',LPORANGE='#ea580c',LPGRAY='#64748b',LPYELLOW='#d97706';
const lpClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function lpText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function lpLine(lines,color=LPGRAY,width=2.4,tip='',dash=false){return{type:'lpLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash}}
function lpArr(x1,y1,x2,y2,color,label,tip,lx,ly){return{type:'lpArrow',x1,y1,x2,y2,color,label,tip,lx,ly}}
function lpCard(x,y,w,h,s,sub,tip){return{type:'lpCard',x,y,w,h,s,sub,tip}}
function lpRowsCard(x,y,w,rows,tip){return{type:'lpCard',x,y,w,rows,tip}}
function lpWipe(S,u,a=0,b=.2){Object.keys(S).forEach(id=>del(S,seg(u,a,b),id))}
function lpWavePath(x1,y,x2,amp,waves=3,phase=0){
 const pts=[];for(let k=0;k<=150;k++){const q=k/150,xx=x1+(x2-x1)*q,yy=y-amp*Math.sin(2*Math.PI*(waves*q-phase));pts.push([xx,yy])}
 return pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
}
function lpSpringPath(x1,y,x2,amp=9,coils=13,phase=0,bunch=7){
 /* 弹簧圈的左右位置叠加纵向位移：间距忽密忽疏，表示纵波的压缩与舒张。
    phase 改变时，疏密区沿传播方向移动；竖向起伏只是弹簧圈的侧视投影。 */
 const pts=[];for(let k=0;k<=180;k++){const q=k/180,xx=x1+(x2-x1)*q+bunch*Math.sin(Math.PI*q)*Math.sin(2*Math.PI*(2*q-phase)),yy=y+amp*Math.sin(2*Math.PI*coils*q);pts.push([xx,yy])}
 return pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
}
function lpSpringDots(x1,y,x2,count=25,phase=0,bunch=7){
 let g='';
 for(let k=0;k<count;k++){
  const q=k/(count-1),xx=x1+(x2-x1)*q+bunch*Math.sin(Math.PI*q)*Math.sin(2*Math.PI*(2*q-phase));
  g+=`<circle cx="${xx.toFixed(1)}" cy="${y}" r="2.5" fill="${LPBLUE}" opacity=".9" data-tip="弹簧上相邻点的间距随压缩、舒张变化；各点沿左右方向振动。"/>`;
 }
 return g;
}
function lpAxisSvg(cx,cy,r,angle,color,label,extra=''){
 const rad=angle*Math.PI/180,dx=Math.sin(rad)*r,dy=-Math.cos(rad)*r;
 let g=`<g>${extra}<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="${color}" stroke-width="3.1" stroke-linecap="round" data-tip="带箭头线段表示偏振方向或透振方向；0° 取竖直方向。"/>`;
 const hx=cx+dx,hy=cy+dy,ux=dx/r,uy=dy/r,px=-uy,py=ux,bx=hx-9*ux,by=hy-9*uy;
 g+=`<path d="M${hx} ${hy} L${bx+4.5*px} ${by+4.5*py} L${bx-4.5*px} ${by-4.5*py} Z" fill="${color}"/>`;
 if(label)g+=T(cx,cy+r+18,label,'ts');
 return g+'</g>';
}
function lpFacePanel(cx,cy,r,angle,polAngle,title,intensity=1,outAngle=null){
 let g=`<g><rect x="${cx-r-18}" y="${cy-r-24}" width="${2*r+36}" height="${2*r+52}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)" data-tip="正对光束看过去的截面。它用来准确表示垂直于传播方向平面内的角度。"/>`;
 g+=T(cx,cy-r-10,title,'tm');
 g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 g+=`<line x1="${cx}" y1="${cy-r+5}" x2="${cx}" y2="${cy-r+14}" stroke="${LPGRAY}" stroke-width="1.7" data-tip="竖直参考方向，角度为 0°。"/>`;
 if(angle!=null){
  for(const off of [-17,0,17]){
   const rad=angle*Math.PI/180,dx=Math.sin(rad)*(r-8),dy=-Math.cos(rad)*(r-8),px=Math.cos(rad)*off,py=Math.sin(rad)*off;
   g+=`<line x1="${cx-dx+px}" y1="${cy-dy+py}" x2="${cx+dx+px}" y2="${cy+dy+py}" stroke="${LPBLUE}" stroke-width="${off?1.4:2.8}" opacity="${off?.48:.95}" data-tip="偏振片上的平行线只形象表示透振方向，不是真实狭缝。"/>`;
  }
 }
 if(polAngle!=null)g+=lpAxisSvg(cx,cy,r-5,polAngle,LPRED,'');
 if(outAngle!=null){
  const rad=outAngle*Math.PI/180,dx=Math.sin(rad)*(r-5),dy=-Math.cos(rad)*(r-5);
  g+=`<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="${LPGREEN}" stroke-width="2.7" stroke-linecap="round" opacity=".92" data-tip="透过 Q 后的出射光沿 Q 的透振方向偏振；偏振方向也是没有正反取向的轴线。"/>`;
 }
 g+=`<rect x="${cx-r+5}" y="${cy+r+8}" width="${2*r-10}" height="7" rx="3.5" fill="var(--track)"/><rect x="${cx-r+5}" y="${cy+r+8}" width="${(2*r-10)*lpClampN(intensity,0,1)}" height="7" rx="3.5" fill="${LPYELLOW}" data-tip="亮度条只表示强弱趋势。"/>`;
 return g+'</g>';
}
function lpMiniAxisDial(cx,cy,r,angle,polAngle,title,intensity,outAngle=null){
 let g=`<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)" data-tip="正对光束看到的截面；用来准确表示垂直于传播方向平面内的角度。"/>`;
 g+=T(cx,cy-r-10,title,'tm');
 g+=`<line x1="${cx}" y1="${cy-r+4}" x2="${cx}" y2="${cy-r+11}" stroke="${LPGRAY}" stroke-width="1.5" data-tip="竖直参考方向，角度为 0°。"/>`;
 if(angle!=null){
  for(const off of [-11,0,11]){
   const rad=angle*Math.PI/180,dx=Math.sin(rad)*(r-6),dy=-Math.cos(rad)*(r-6),px=Math.cos(rad)*off,py=Math.sin(rad)*off;
   g+=`<line x1="${cx-dx+px}" y1="${cy-dy+py}" x2="${cx+dx+px}" y2="${cy+dy+py}" stroke="${LPBLUE}" stroke-width="${off?1.2:2.3}" opacity="${off?.48:.95}" data-tip="偏振片上的平行线只形象表示透振方向，不是真实狭缝。"/>`;
  }
 }
 if(polAngle!=null)g+=lpAxisSvg(cx,cy,r-5,polAngle,LPRED,'');
 if(outAngle!=null){
  const rad=outAngle*Math.PI/180,dx=Math.sin(rad)*(r-5),dy=-Math.cos(rad)*(r-5);
  g+=`<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="${LPGREEN}" stroke-width="2.3" stroke-linecap="round" opacity=".94" data-tip="透过 Q 后的出射光沿 Q 的透振方向偏振。"/>`;
 }
 g+=`<rect x="${cx-r+4}" y="${cy+r+7}" width="${2*r-8}" height="6" rx="3" fill="var(--track)"/><rect x="${cx-r+4}" y="${cy+r+7}" width="${(2*r-8)*lpClampN(intensity,0,1)}" height="6" rx="3" fill="${LPYELLOW}" data-tip="亮度条只表示强弱趋势。"/>`;
 return g+'</g>';
}
function lpPolarizerSvg(x,cy,angle,label){
 let g=`<g><rect x="${x-9}" y="${cy-66}" width="18" height="132" rx="5" fill="#60a5fa22" stroke="${LPBLUE}" stroke-width="2" data-tip="偏振片侧视示意。真正的透振方向在垂直于传播方向的平面内，请以正视小图中的角度为准。"/>`;
 const rad=angle*Math.PI/180;
 for(const off of [-18,0,18]){
  /* 侧视图中的斜线只是偏振片平面的投影记号；正视圆盘给出无歧义角度。 */
  const dy=Math.cos(rad)*26,dx=Math.sin(rad)*6;
  g+=`<line x1="${x-dx}" y1="${cy+off-dy}" x2="${x+dx}" y2="${cy+off+dy}" stroke="${LPBLUE}" stroke-width="1.6" opacity=".8"/>`;
 }
 g+=T(x,cy+83,label,'tm');
 return g+'</g>';
}
registerType('lpRopeSlit',(it,T,o,tp)=>{
 const x=48,y=62,w=584,h=410,cy=250,bx=370,mode=it.mode||'parallel',pass=mode==='parallel';
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,88,it.title||(pass?'绳波：振动方向与狭缝平行，可以通过':'绳波：振动方向与狭缝垂直，不能通过'),'th');
 g+=T(92,130,'手','tm');
 g+=`<circle cx="105" cy="${cy}" r="10" fill="${LPORANGE}" data-tip="手使绳端上下振动，形成沿水平方向传播的横波。"/>`;
 const ph=it.phase??0;
 g+=`<polyline points="${lpWavePath(115,cy,bx-16,35,3.2,ph)}" fill="none" stroke="${LPRED}" stroke-width="4" stroke-linecap="round" data-tip="绳上的横波向右传播，绳上各点上下振动。波形尺度夸大。"/>`;
 if(pass)g+=`<polyline points="${lpWavePath(bx+16,cy,568,35,2.2,ph+.35)}" fill="none" stroke="${LPRED}" stroke-width="4" stroke-linecap="round" opacity="${.25+.65*(it.afterOpacity??1)}" data-tip="狭缝方向与振动方向平行，绳子的上下振动能通过木板继续传播。"/>`;
 else{
  g+=`<polyline points="${lpWavePath(bx+16,cy,568,3,2.2,ph+.35)}" fill="none" stroke="${LPRED}" stroke-width="2.3" stroke-linecap="round" opacity=".14" data-tip="右侧几乎不能形成上下振动的横波。"/>`;
  g+=`<line x1="${bx+30}" y1="${cy}" x2="560" y2="${cy}" stroke="${LPGRAY}" stroke-width="2" stroke-dasharray="7 6" opacity=".55"/>`;
 }
 /* 木板侧视与正视小图 */
 g+=`<rect x="${bx-12}" y="${cy-90}" width="24" height="180" rx="4" fill="#a16207" opacity=".82" data-tip="带狭缝的木板。侧视图无法完整显示狭缝方向，右下角用正视图表示。"/>`;
 if(pass)g+=`<rect x="${bx-4}" y="${cy-54}" width="8" height="108" rx="4" fill="var(--surface)" data-tip="竖直狭缝与绳子的上下振动方向平行，绳子能穿过。"/>`;
 else g+=`<rect x="${bx-12}" y="${cy-5}" width="24" height="10" rx="4" fill="var(--surface)" data-tip="水平狭缝与绳子的上下振动方向垂直，绳子在木板处被卡住。"/>`;
 const fx=548,fy=135,fr=48,slotAng=pass?0:90;
 g+=`<rect x="${fx-fr-12}" y="${fy-fr-24}" width="${2*fr+24}" height="${2*fr+48}" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 g+=T(fx,fy-fr-10,'木板正视','ts');
 g+=`<circle cx="${fx}" cy="${fy}" r="${fr}" fill="#a16207" opacity=".8" data-tip="正对木板看。黑色长条表示狭缝方向。"/>`;
 const ar=slotAng*Math.PI/180,dx=Math.sin(ar)*34,dy=-Math.cos(ar)*34;
 g+=`<line x1="${fx-dx}" y1="${fy-dy}" x2="${fx+dx}" y2="${fy+dy}" stroke="var(--surface)" stroke-width="12" stroke-linecap="round"/>`;
 g+=lpAxisSvg(fx,fy,39,0,LPPURPLE,'');
 g+=T(fx,fy+fr+16,pass?'缝隙 ∥ 振动方向':'缝隙 ⟂ 振动方向','tm');
 /* 方向标注 */
 g+=lpArrowlessSvg(160,cy-66,235,cy-66,LPGRAY,'');
 g+=T(162,cy-84,'传播方向','ts','start');
 g+=lpAxisSvg(218,cy,54,0,LPPURPLE,'');
 g+=T(228,cy+74,'振动方向（竖直）','ts','start');
 g+=T(340,446,pass?'平行：能通过':'垂直：不能通过','th');
 g+='</g>';return g;
});
function lpArrowlessSvg(x1,y1,x2,y2,color,label){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?`<text class="ts" x="${(x1+x2)/2}" y="${y1-12}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`:''}</g>`;
}
registerType('lpLongitudinal',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="62" width="584" height="410" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,88,'弹簧纵波：无论狭缝怎样转，波都能穿过','th');
 const cy=245,bx=374;
 const ph=it.phase??0;
 g+=`<polyline points="${lpSpringPath(82,cy,340,8,14,ph,8)}" fill="none" stroke="${LPBLUE}" stroke-width="3.2" data-tip="弹簧纵波：弹簧上各点沿左右方向振动，与传播方向在同一直线上。竖向起伏只是弹簧圈的侧视投影。"/>`;
 g+=lpSpringDots(82,cy,340,25,ph,8);
 g+=`<polyline points="${lpSpringPath(410,cy,585,8,10,ph+.25,7)}" fill="none" stroke="${LPBLUE}" stroke-width="3.2" opacity=".82" data-tip="纵波压缩和舒张沿传播方向传递，不被狭缝方向选择性挡住。"/>`;
 g+=lpSpringDots(410,cy,585,18,ph+.25,7);
 g+=T(211,214,'弹簧圈的疏密变化','tm');
 g+=`<rect x="${bx-12}" y="155" width="24" height="180" rx="4" fill="#a16207" opacity=".82" data-tip="带狭缝木板。"/><rect x="${bx-4}" y="190" width="8" height="110" rx="4" fill="var(--surface)" data-tip="即使转动狭缝，纵波的振动方向始终沿传播方向，仍可穿过。"/>`;
 g+=lpArrowlessSvg(120,296,205,296,LPGRAY,'传播方向');
 g+=`<line x1="222" y1="306" x2="252" y2="306" stroke="${LPRED}" stroke-width="2.7" data-tip="纵波振动方向：沿左右方向往复。"/><path d="M252 306 L243 301 L243 311 Z" fill="${LPRED}"/><path d="M222 306 L231 301 L231 311 Z" fill="${LPRED}"/>`;
 g+=T(255,329,'振动方向（左右）','ts','start');
 g+=T(340,430,'纵波没有“在垂直平面内选方向”的偏振现象','th');
 g+='</g>';return g;
});
registerType('lpWaveKindCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="48" y="60" width="584" height="414" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,86,'先分清：横波与纵波的差别在“振动方向”','th');
 /* 横波 */
 const y1=165;
 g+=T(83,120,'横波','th','start');
 g+=`<polyline points="${lpWavePath(95,y1,590,34,2.7,it.phase??0)}" fill="none" stroke="${LPRED}" stroke-width="4" stroke-linecap="round" data-tip="横波：各点振动方向与传播方向垂直。"/>`;
 g+=lpArrowlessSvg(116,216,205,216,LPGRAY,'传播');
 g+=lpAxisSvg(250,y1,50,0,LPPURPLE,'');
 g+=T(264,y1+67,'振动 ⟂ 传播','ts','start');
 /* 纵波 */
 const y2=350;
 g+=T(83,286,'纵波','th','start');
 g+=`<polyline points="${lpSpringPath(95,y2,590,7,20,it.phase??0,6)}" fill="none" stroke="${LPBLUE}" stroke-width="3.1" data-tip="纵波：各点振动方向与传播方向在同一直线上。竖向起伏只是弹簧圈的侧视投影，蓝点间距表示疏密。"/>`;
 g+=lpSpringDots(95,y2,590,31,it.phase??0,6);
 g+=lpArrowlessSvg(116,398,205,398,LPGRAY,'传播');
 g+=`<line x1="238" y1="398" x2="285" y2="398" stroke="${LPBLUE}" stroke-width="2.8"/><path d="M285 398 L275 392 L275 404 Z" fill="${LPBLUE}"/><path d="M238 398 L248 392 L248 404 Z" fill="${LPBLUE}"/>`;
 g+=T(300,417,'振动 ∥ 传播','ts','start');
 g+=T(340,447,'偏振是横波特有的方向性现象','th');
 g+='</g>';return g;
});
registerType('lpTransverseLight',(it,T,o,tp)=>{
 const cy=260,phase=it.phase??0;
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,it.title||'光波是横波：电场振动方向垂直于传播方向','th');
 g+=`<polyline points="${lpWavePath(78,cy,565,42,3.3,phase)}" fill="none" stroke="${LPRED}" stroke-width="4" stroke-linecap="round" data-tip="曲线表示光波中电场强弱和方向变化的简化示意，不是光在空间中的弯曲轨迹。"/>`;
 g+=lpArrowlessSvg(105,325,205,325,LPGRAY,'传播方向');
 for(const xx of [165,265,365,465]){
  const sgn=Math.sin(2*Math.PI*(xx-78)/(487/3.3)-2*Math.PI*phase);
  const len=34*Math.sign(sgn||1);
  g+=`<line x1="${xx}" y1="${cy}" x2="${xx}" y2="${cy-len}" stroke="${LPPURPLE}" stroke-width="2.4" data-tip="紫色箭头表示某一位置该时刻的电场方向；它总与传播方向垂直。"/>`;
  const ey=cy-len,tipy=ey+(len>0?7:-7);
  g+=`<path d="M${xx} ${ey} L${xx-5} ${tipy} L${xx+5} ${tipy} Z" fill="${LPPURPLE}"/>`;
 }
 g+=`<line x1="102" y1="392" x2="182" y2="392" stroke="${LPGRAY}" stroke-width="2.2" data-tip="传播方向固定向右。"/>`;
 g+=`<line x1="206" y1="368" x2="206" y2="416" stroke="${LPPURPLE}" stroke-width="2.2" data-tip="振动方向在垂直于传播方向的平面内。"/><path d="M206 368 L201 378 L211 378 Z" fill="${LPPURPLE}"/>`;
 g+=T(292,392,'互相垂直','tm','start');
 g+=T(340,443,it.note||'教材脚注：“电磁波的振动方向”指其中电场的方向','tm');
 g+='</g>';return g;
});
registerType('lpNaturalPolarized',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,it.polarized?'偏振光：在垂直于传播方向的平面上沿特定方向振动':'自然光：包含沿一切方向振动的光','th');
 const cx=340,cy=245,r=112;
 g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)" data-tip="迎着光传播方向看到的横截面。箭头只画在垂直于传播方向的平面内。"/>`;
 if(it.polarized){
  g+=lpAxisSvg(cx,cy,r-12,it.angle??0,LPRED,'');
  for(const rr of [34,65])g+=`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${LPRED}" stroke-width="1.1" opacity=".16"/>`;
  g+=T(cx,cy+r+37,`偏振方向固定（图中相对竖直 ${xf(it.angle??0)}°）`,'tm');
 }else{
  for(let k=0;k<12;k++){
   const aa=k*15+(it.spin??0);
   g+=lpAxisSvg(cx,cy,r-12,aa,LPPURPLE,'');
  }
  g+=T(cx,cy+r+37,'一切方向都有，且各方向强度相同','tm');
 }
 g+=lpArrowlessSvg(102,410,180,410,LPGRAY,'传播方向垂直于纸面');
 g+=T(340,438,it.polarized?'通过偏振片后的光就是偏振光':'太阳、日光灯、发光二极管等普通光源直接发出的光是自然光','ts');
 g+='</g>';return g;
});
registerType('lpBench',(it,T,o,tp)=>{
 const x=42,y=52,w=596,h=432,cy=240,px=292,qx=445,scr=582;
 const angle=it.angle??0,rad=angle*Math.PI/180,inten=Math.pow(Math.cos(rad),2),phase=it.phase??0;
 const showQ=it.showQ!==false;
 let g=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,78,it.title||'偏振片 P 与检偏器 Q','th');
 /* 光源与入射自然光 */
 g+=`<circle cx="84" cy="${cy}" r="20" fill="#f59e0b44" stroke="#d97706" stroke-width="2" data-tip="阳光或灯光：普通光源，发出自然光。"/>`;
 g+=T(84,cy+42,'自然光','tm');
 g+=`<line x1="110" y1="${cy}" x2="${px-15}" y2="${cy}" stroke="#f59e0b" stroke-width="6" opacity=".35" data-tip="自然光包含垂直于传播方向的一切方向振动。"/>`;
 for(const aa of [0,45,90,135])g+=lpAxisSvg(165,cy,24,aa,LPGRAY,'');
 g+=T(165,cy+55,'横截面内各方向都有','tiny');
 /* 起偏器 P */
 g+=lpPolarizerSvg(px,cy,0,'P 起偏器');
 const afterP=.52;
 g+=`<line x1="${px+14}" y1="${cy}" x2="${showQ?qx-15:scr-20}" y2="${cy}" stroke="#f59e0b" stroke-width="${4+3*afterP}" opacity="${.18+.45*afterP}" data-tip="通过 P 后成为沿 P 透振方向振动的偏振光；强度比入射自然光弱。"/>`;
 g+=`<polyline points="${lpWavePath(px+20,cy,(showQ?qx-18:scr-22),25,1.8,phase)}" fill="none" stroke="${LPRED}" stroke-width="3.2" stroke-linecap="round" opacity=".82" data-tip="红色波形表示竖直偏振光的电场变化示意；曲线不是光的实际路径。"/>`;
 if(showQ){
  g+=lpPolarizerSvg(qx,cy,angle,'Q 检偏器');
  const op=.04+.72*inten;
  g+=`<line x1="${qx+14}" y1="${cy}" x2="${scr-18}" y2="${cy}" stroke="#f59e0b" stroke-width="${2+6*inten}" opacity="${op}" data-tip="通过 Q 的光强随两片透振方向夹角改变：平行最强、垂直最弱。"/>`;
  if(inten>.015)g+=`<polyline points="${lpWavePath(qx+19,cy,scr-21,25*Math.sqrt(inten),1.2,phase+.45)}" fill="none" stroke="${LPRED}" stroke-width="3" stroke-linecap="round" opacity="${.2+.68*inten}" data-tip="透射光仍沿 Q 的透振方向偏振；波形竖直投影只是示意。"/>`;
  g+=`<rect x="${scr}" y="${cy-78}" width="22" height="156" rx="4" fill="#020617" stroke="var(--border-strong)" data-tip="观察屏。亮度按透射光强弱绘制。"/><rect x="${scr+3}" y="${cy-72}" width="16" height="144" rx="3" fill="#fbbf24" opacity="${.03+.92*inten}"/>`;
  g+=T(593,cy+96,inten>.82?'亮':inten>.25?'较亮':inten>.04?'暗':'几乎看不见','tm');
  /* 紧凑正视角度盘：放在下方空白区，避免遮挡光路和屏 */
  g+=lpMiniAxisDial(150,374,34,0,0,'P 正视',1);
  g+=lpMiniAxisDial(520,374,34,angle,0,'Q 正视',inten,angle);
  g+=T(520,438,`Q 相对 P：${xf(angle)}°`,'tiny');
  g+=T(340,428,'红箭头：入射到 Q 的偏振 · 绿线：沿 Q 透振方向出射','tiny');
 }else{
  g+=`<rect x="${scr}" y="${cy-78}" width="22" height="156" rx="4" fill="#020617" stroke="var(--border-strong)"/><rect x="${scr+3}" y="${cy-72}" width="16" height="144" rx="3" fill="#fbbf24" opacity=".52"/>`;
  g+=lpMiniAxisDial(132,365,34,0,0,'P 正视',1);
 }
 g+=`<line x1="295" y1="373" x2="385" y2="373" stroke="${LPGRAY}" stroke-width="2.2" data-tip="光的传播方向。"/><path d="M385 373 L375 367 L375 379 Z" fill="${LPGRAY}"/>`;
 g+=T(340,397,'传播方向','ts');
 g+=T(340,455,it.caption||(showQ?'两片透振方向平行时最亮，垂直时最暗':'自然光通过 P 后成为偏振光'),'th');
 g+='</g>';return g;
});
registerType('lpPhotoApp',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,'摄影偏振滤光片：让反射眩光的偏振方向与透振方向垂直','th');
 /* 左侧无滤镜 */
 g+=T(178,116,'未加偏振片','tm');
 g+=`<rect x="80" y="136" width="196" height="156" rx="10" fill="#38bdf833" stroke="#0284c7" data-tip="玻璃橱窗或水面。"/>`;
 g+=`<circle cx="145" cy="210" r="20" fill="#f59e0b" opacity=".35" data-tip="反射眩光掩盖了玻璃后或水下的景物。"/>`;
 g+=`<path d="M103 252 C135 225 163 252 194 224 C218 202 242 230 259 212" fill="none" stroke="#f8fafc" stroke-width="7" opacity=".8" data-tip="强反射光形成的白色眩光示意。"/>`;
 g+=T(178,316,'反射光强，景物不清楚','ts');
 /* 右侧有滤镜 */
 g+=T(494,116,'加偏振滤光片','tm');
 g+=`<rect x="394" y="136" width="196" height="156" rx="10" fill="#38bdf833" stroke="#0284c7" data-tip="同一景物。"/>`;
 g+=`<path d="M415 260 C435 230 455 244 469 218 C487 187 514 221 548 184" fill="none" stroke="#059669" stroke-width="5" opacity=".88" data-tip="水下或玻璃后的景物透射光仍可进入镜头。"/>`;
 g+=`<circle cx="514" cy="216" r="15" fill="#f97316" opacity=".62" data-tip="被拍摄景物。"/>`;
 g+=`<rect x="363" y="128" width="15" height="172" rx="5" fill="#60a5fa33" stroke="${LPBLUE}" stroke-width="2" data-tip="转动镜头前的偏振滤光片，使它的透振方向与反射光偏振方向接近垂直。"/>`;
 for(const off of [0,22,44,66])g+=`<line x1="370" y1="${135+off}" x2="370" y2="${159+off}" stroke="${LPBLUE}" stroke-width="1.5"/>`;
 g+=T(494,316,'反射光被减弱，景物更清晰','ts');
 g+=lpArrowlessSvg(145,352,235,352,LPORANGE,'反射光偏振方向');
 g+=lpArrowlessSvg(475,378,475,322,LPBLUE,'');
 g+=T(475,399,'滤光片透振方向（竖直）','ts');
 g+=T(340,421,'关键不是把玻璃“擦干净”，而是利用反射光具有偏振性','th');
 g+='</g>';return g;
});
registerType('lpLcd3d',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,it.kind==='lcd'?'透过偏振片观察液晶屏幕：转动时明暗会变化':'立体电影：左右眼分别接收偏振方向互相垂直的图像','th');
 if(it.kind==='lcd'){
  const ang=it.angle??0,trans=Math.pow(Math.cos(ang*Math.PI/180),2);
  g+=`<rect x="92" y="128" width="254" height="170" rx="12" fill="#0f172a" stroke="var(--border-emph)" stroke-width="2" data-tip="手机等液晶屏幕。教材要求用偏振片观察屏幕上的字。"/>`;
  const lcdT=(y,s,cls)=>`<text class="${cls}" x="219" y="${y}" text-anchor="middle" dominant-baseline="central" style="fill:#f8fafc">${s}</text>`;
  /* 偏振片实际挡在屏幕与眼睛之间；深色遮罩表示透射变弱，不用白色把字盖掉。 */
  const xx=219,cy=213;
  g+=`<circle cx="${xx}" cy="${cy}" r="84" fill="#020617" opacity="${(.06+.74*(1-trans)).toFixed(2)}" data-tip="黑色越深表示透过偏振片看到的屏幕越暗。"/>`;
  g+=`<g opacity="${(.05+.95*trans).toFixed(2)}">`+lcdT(207,'物理','th')+lcdT(240,'LCD','tm')+'</g>';
  g+=`<circle cx="${xx}" cy="${cy}" r="84" fill="none" stroke="${LPBLUE}" stroke-width="2.4" data-tip="放在屏幕与眼睛之间的偏振片。圆片上的线表示透振方向，不是真实狭缝。"/>`;
  for(const off of [-38,-19,0,19,38]){
   const rad=ang*Math.PI/180,dx=Math.sin(rad)*66,dy=-Math.cos(rad)*66,px=Math.cos(rad)*off,py=Math.sin(rad)*off;
   g+=`<line x1="${xx-dx+px}" y1="${cy-dy+py}" x2="${xx+dx+px}" y2="${cy+dy+py}" stroke="${LPBLUE}" stroke-width="1.5" opacity=".78"/>`;
  }
  /* 右侧小侧视图明确“屏幕—偏振片—眼睛”的遮挡关系。 */
  g+=T(495,128,'位置关系（侧视）','tm');
  g+=`<rect x="398" y="158" width="16" height="96" rx="3" fill="#0f172a" stroke="var(--border-emph)" data-tip="液晶屏幕。"/>`;
  g+=`<line x1="416" y1="206" x2="468" y2="206" stroke="#f59e0b" stroke-width="3" opacity=".6" data-tip="屏幕发出的光。"/><path d="M468 206 L459 201 L459 211 Z" fill="#f59e0b" opacity=".75"/>`;
  g+=`<rect x="470" y="143" width="13" height="126" rx="4" fill="#60a5fa33" stroke="${LPBLUE}" stroke-width="2" data-tip="偏振片挡在屏幕和眼睛之间。"/>`;
  g+=`<line x1="486" y1="206" x2="536" y2="206" stroke="#f59e0b" stroke-width="3" opacity="${(.12+.62*trans).toFixed(2)}" data-tip="透射光强弱随偏振片转角变化。"/><path d="M536 206 L527 201 L527 211 Z" fill="#f59e0b" opacity="${(.2+.65*trans).toFixed(2)}"/>`;
  g+=`<ellipse cx="559" cy="206" rx="22" ry="13" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2" data-tip="眼睛透过偏振片看屏幕。"/><circle cx="559" cy="206" r="5" fill="${LPBLUE}"/>`;
  g+=T(406,275,'屏幕','tiny')+T(476,288,'偏振片','tiny')+T(559,275,'眼睛','tiny');
  g+=T(340,352,'现象本身说明屏幕发出的光不是完全无序的自然光','tm');
  g+=T(340,386,'教材“做一做”：观察窗光、反射光、手机屏幕并转动偏振片','ts');
 }else{
  /* 银幕和两束图像 */
  g+=`<rect x="92" y="122" width="496" height="105" rx="9" fill="#111827" stroke="var(--border-strong)" data-tip="银幕。左右两组略有差别的图像重叠放映，直接看像重影。"/>`;
  g+=`<rect x="135" y="144" width="96" height="58" rx="5" fill="#ef4444" opacity=".55"/><rect x="151" y="144" width="96" height="58" rx="5" fill="#3b82f6" opacity=".5"/>`;
  g+=`<text class="tm" x="336" y="174" text-anchor="middle" dominant-baseline="central" style="fill:#f8fafc">两幅图像重叠</text>`;
  g+=`<line x1="184" y1="204" x2="285" y2="318" stroke="#ef4444" stroke-width="4" opacity=".5" data-tip="左机图像对应的一路偏振光从银幕射向左镜片。"/>`;
  g+=`<line x1="246" y1="204" x2="395" y2="318" stroke="#3b82f6" stroke-width="4" opacity=".5" data-tip="右机图像对应的另一路偏振光从银幕射向右镜片，偏振方向与前者互相垂直。"/>`;
  /* 眼镜 */
  g+=`<rect x="267" y="316" width="60" height="42" rx="12" fill="#ef444455" stroke="#ef4444" stroke-width="2" data-tip="左镜片只让相应偏振方向的图像通过。"/><rect x="353" y="316" width="60" height="42" rx="12" fill="#3b82f655" stroke="#3b82f6" stroke-width="2" data-tip="右镜片透振方向与左镜片互相垂直。"/><line x1="327" y1="337" x2="353" y2="337" stroke="var(--border-emph)" stroke-width="4"/>`;
  g+=lpAxisSvg(297,337,18,0,'#ef4444','')+lpAxisSvg(383,337,18,90,'#3b82f6','');
  g+=T(340,389,'左眼只看左机画面，右眼只看右机画面','tm');
  g+=T(340,418,'两路放映光的偏振方向互相垂直；大脑把略有差别的两个像综合成立体感觉','ts');
 }
 g+='</g>';return g;
});
registerType('lpLaserCompare',(it,T,o,tp)=>{
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,'普通光源与激光：差别在频率、相位、偏振和传播方向','th');
 /* 普通 */
 g+=T(82,126,'普通光源','tm','start');
 g+=`<circle cx="101" cy="186" r="18" fill="#f59e0b44" stroke="#d97706" stroke-width="2"/>`;
 for(let k=0;k<8;k++){
  const a=-38+k*11,x2=220+35*Math.cos(a*Math.PI/180),y2=186+65*Math.sin(a*Math.PI/180);
  g+=`<line x1="119" y1="186" x2="${x2}" y2="${y2}" stroke="#f59e0b" stroke-width="2.3" opacity=".55" data-tip="普通光源各原子发光时刻、方向、偏振和频率杂乱；这是性质示意。"/>`;
 }
 const colors=['#ef4444','#f59e0b','#22c55e','#3b82f6'];
 for(let k=0;k<4;k++)g+=`<polyline points="${lpWavePath(245,142+k*28,565,9,2.2,k*.31)}" fill="none" stroke="${colors[k]}" stroke-width="2.2" opacity=".75" data-tip="不同原子发出的光频率和相位关系杂乱，没有确定相位差。"/>`;
 g+=T(405,267,'频率、相位、偏振、传播方向杂乱无章','ts');
 /* 激光 */
 g+=T(82,318,'激光','tm','start');
 g+=`<rect x="75" y="333" width="88" height="50" rx="9" fill="#dc262622" stroke="${LPRED}" stroke-width="2" data-tip="激光器。1960 年梅曼率先在实验室制成激光。"/>`;
 g+=T(119,359,'激光器','ts');
 g+=`<line x1="168" y1="358" x2="568" y2="358" stroke="${LPRED}" stroke-width="5" opacity=".72" data-tip="激光平行度很好，传播很远后仍能保持一定强度。"/>`;
 for(const xx of [210,290,370,450])g+=`<polyline points="${lpWavePath(xx,358,xx+66,13,1,0)}" fill="none" stroke="${LPRED}" stroke-width="2.3" data-tip="激光具有相同频率、恒定相位差、一致振动方向；分段画是为显示同步关系。"/>`;
 g+=T(340,420,'频率相同 · 相位差恒定 · 振动方向一致 → 高度相干','th');
 g+='</g>';return g;
});
registerType('lpLaserApps',(it,T,o,tp)=>{
 const mode=it.mode||'measure';
 let g=`<g${o}${tp}><rect x="45" y="58" width="590" height="424" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=T(340,84,mode==='measure'?'激光平行度好：用脉冲往返时间精确测距':'激光亮度高：很小空间和很短时间内集中很大能量','th');
 if(mode==='measure'){
  g+=`<circle cx="130" cy="300" r="55" fill="#3b82f655" stroke="#3b82f6" data-tip="地球示意。"/>`;
  g+=`<circle cx="548" cy="150" r="27" fill="#94a3b855" stroke="#64748b" data-tip="月球示意。教材说地月距离大约为 38 万千米。"/>`;
  g+=`<rect x="112" y="262" width="45" height="28" rx="5" fill="#dc262633" stroke="${LPRED}" data-tip="激光测距装置。"/>`;
  g+=`<line x1="154" y1="270" x2="529" y2="154" stroke="${LPRED}" stroke-width="3" data-tip="发出一个极短激光脉冲。光束发散角很小，图中宽度没有按真实比例画。"/>`;
  g+=`<line x1="529" y1="164" x2="156" y2="285" stroke="${LPORANGE}" stroke-width="2.4" stroke-dasharray="7 5" data-tip="收到反射回波。测量发射与接收的时间间隔求距离。"/>`;
  g+=`<rect x="232" y="338" width="260" height="69" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>`;
  g+=T(362,360,'距离 = 光速 × 往返时间 / 2','tm');
  g+=T(362,385,'月地约 38 万千米，准确度可达厘米级','th');
  g+=T(340,444,'同一原理已用于日常廉价激光测距装置','ts');
 }else{
  g+=`<rect x="75" y="168" width="115" height="62" rx="11" fill="#dc262622" stroke="${LPRED}" stroke-width="2" data-tip="强激光器。"/>`;
  g+=T(132,200,'强激光','tm');
  g+=`<path d="M190 199 L438 199" stroke="${LPRED}" stroke-width="4" data-tip="会聚前的高亮度激光束。"/>`;
  g+=`<path d="M438 182 L490 199 L438 216 Z" fill="#dc262622" stroke="${LPRED}" data-tip="会聚后在很小空间集中很大能量。"/>`;
  g+=`<rect x="493" y="166" width="72" height="70" rx="6" fill="#64748b44" stroke="#64748b" data-tip="被加工材料。教材：最难熔化的物质瞬间也会汽化。"/>`;
  g+=`<circle cx="493" cy="201" r="10" fill="#fbbf24" stroke="#ea580c" data-tip="被照部位可在不到千分之一秒内产生几千万度高温。"/>`;
  const apps=['切割、焊接、打孔','医学“光刀”与视网膜焊接','强能量科研','高温汽化难熔材料'];
  apps.forEach((a,k)=>{
   const xx=132+(k%2)*260,yy=303+Math.floor(k/2)*61;
   g+=`<rect x="${xx-112}" y="${yy-19}" width="224" height="38" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`+T(xx,yy,a,'tm');
  });
  g+=T(340,445,'习题数值：发散角 10⁻³ rad，平均功率密度 10⁹ W/cm²','ts');
 }
 g+='</g>';return g;
});

chapter('1 · 机械类比：偏振是横波的方向性');
step(13,'先分清纵波和横波。纵波中，各点振动方向总与波的传播方向在同一直线上；横波中，各点振动方向总与传播方向垂直。即使传播方向相同，不同横波的振动方向也可能不同，这个现象称为偏振现象，横波的振动方向称为偏振方向。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'cmp1',{type:'lpWaveKindCompare',phase:seg(u,.08,.8)*1.4,tip:'上横波、下纵波。波形尺度夸大。'});
 add(S,seg(u,.22,.4),'def1',lpRowsCard(340,505,590,['横波：振动方向 ⟂ 传播方向','纵波：振动方向 ∥ 传播方向','先看方向关系，再谈偏振'],'教材本节开头的定义。'));
 add(S,seg(u,.58,.82),'pol1',lpText(340,38,'传播方向相同，振动方向也可能不同：这就是偏振现象','th','偏振方向就是横波的振动方向。'))});
step(13,'教材用绳波和带狭缝木板作类比。绳上的横波向右传播，绳子上下振动。当木板狭缝也沿上下方向，即与振动方向平行时，绳子能在缝中继续上下运动，横波可以穿过木板。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'rope2',{type:'lpRopeSlit',mode:'parallel',phase:seg(u,.05,.86)*2.1,tip:'教材图4.6-1甲的放大示意。'});
 add(S,seg(u,.2,.38),'parallel2',lpRowsCard(340,512,590,['狭缝方向 ∥ 振动方向 → 能通过','类比的关键在“方向关系”，不在木板材料'],'先把方向关系认准。'));
 add(S,seg(u,.58,.82),'meaning2',lpText(340,38,'圆点和波形不是粒子轨迹；波形表示绳上各点的位置','ts','第一次出现波形时说明含义。'))});
step(13,'把木板转到狭缝水平。此时狭缝与绳子的上下振动方向垂直，绳子在木板处无法继续上下运动，右侧几乎不能形成横波。若换成弹簧上的纵波，振动方向沿传播方向，无论狭缝怎样转动，波都能穿过。',(S,u)=>{
 lpWipe(S,u);
 const part=seg(u,.06,.46);
 add(S,seg(u,.03,.12),'rope3',{type:'lpRopeSlit',mode:'perpendicular',phase:part*1.3,tip:'教材图4.6-1乙：狭缝垂直于振动方向时挡住横波。'});
 add(S,seg(u,.18,.34),'block3',lpRowsCard(340,512,590,['狭缝方向 ⟂ 振动方向 → 不能通过','关系不能记反：平行能过，垂直不能过'],'本知识点底线几何关系。'));
 del(S,seg(u,.5,.6),'rope3');del(S,seg(u,.5,.6),'block3');
 add(S,seg(u,.56,.68),'spring3',{type:'lpLongitudinal',phase:seg(u,.56,.96)*1.6,tip:'教材图4.6-2的对照实验。蓝点显示压缩和舒张沿传播方向移动。'});
 add(S,seg(u,.78,.96),'lesson3',lpText(340,38,'纵波不表现出这种“垂直平面内选方向”的偏振性','th','这正是后面判断光波种类的证据链。'))});

chapter('2 · 自然光、偏振光与偏振片');
step(13,'光的干涉和衍射说明光具有波动性。光是横波还是纵波？研究表明光是一种横波。光是传播中的电磁场，教材所说的“电磁波的振动方向”指其中电场的方向，它始终垂直于传播方向。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'light4',{type:'lpTransverseLight',phase:seg(u,.08,.9)*1.6,tip:'红色曲线是电场变化的简化示意，不是光线弯曲前进。'});
 add(S,seg(u,.26,.46),'em4',lpRowsCard(340,512,590,['电场振动方向 ⟂ 传播方向','“振动方向”按教材脚注指电场方向','这为偏振准备了方向概念'],'表述与教材一致。'));
 add(S,seg(u,.66,.88),'proof4',lpText(340,38,'但“光是横波”不能只靠画图宣布，还要看偏振实验证据','tm','下一步进入偏振片实验。'))});
step(13,'太阳、日光灯、发光二极管等普通光源发出的光是自然光。自然光不是没有振动方向，而是包含着在垂直于传播方向上沿一切方向振动的光，而且沿各个方向振动的光波强度都相同。图中有限个箭头代表连续的一切方向。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'nat5',{type:'lpNaturalPolarized',spin:seg(u,.2,.8)*12,tip:'迎着传播方向看的横截面。'});
 add(S,seg(u,.2,.42),'correct5',lpRowsCard(340,505,590,['自然光 ≠ 没有振动方向','自然光 = 垂直传播方向的一切方向都有，且强度相同','有限箭头只是连续方向的代表'],'这是最常见的表述错误。'));
 add(S,seg(u,.62,.86),'rotate5',lpText(340,38,'绕传播方向旋转单块偏振片，自然光的透射强度没有明显变化','tm','教材演示第一问：各方向分布本就均匀。'))});
step(13,'偏振片有一个特定的透振方向：沿这个方向振动的光波能顺利通过，偏振方向与它垂直的光不能通过。自然光通过偏振片 P 后，只有与透振方向一致的分量能顺利通过，于是变成沿特定方向振动的偏振光，同时强度变弱。片上的线只是形象标记，真实偏振片没有机械狭缝。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'bench6',{type:'lpBench',showQ:false,phase:seg(u,.1,.9)*1.4,title:'第一块偏振片 P：起偏器',caption:'自然光 → 偏振光；透射光比入射自然光暗一些',tip:'P 固定为竖直透振方向。'});
 add(S,seg(u,.23,.43),'p6',lpRowsCard(340,512,590,['P 叫起偏器：把自然光变成偏振光','片上的线表示透振方向，不是真实狭缝','平行顺利通过，垂直不能通过'],'教材对偏振片的定义。'));
 add(S,seg(u,.64,.88),'half6',lpText(340,38,'只看到“变暗”还不够；判断偏振要靠第二片偏振片','tm','单看自然光通过 P，转动 P 时亮度没有明显变化。'))});
step(13,'在 P 后再放一块偏振片 Q。先让两块偏振片的透振方向平行：通过 P 的偏振光正好沿 Q 的透振方向振动，可以透过 Q，屏上较亮。Q 在这里用来检验光的偏振方向，也叫检偏器。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'bench7',{type:'lpBench',angle:0,phase:seg(u,.1,.85)*1.5,title:'P、Q 透振方向平行（夹角 0°）',caption:'平行：透射最强',tip:'主图为侧视示意，正视小图准确显示角度。'});
 add(S,seg(u,.25,.48),'parallel7',lpRowsCard(340,512,590,['P 固定竖直，Q 也竖直','偏振方向 ∥ Q 透振方向 → 可以透过','Q 叫检偏器'],'先建立 0° 基准。'));
 add(S,seg(u,.68,.9),'note7',lpText(340,38,'正视小图中的 0° 表示相对竖直参考方向，不表示偏振片厚薄','ts','避免把侧视投影误当真实角度。'))});
step(13,'保持 P 不动，以光的传播方向为轴转动 Q。Q 的透振方向逐渐离开 P 的偏振方向，透射光变暗；转到两者垂直时，偏振光的振动方向跟 Q 的透振方向垂直，不能透过 Q，屏上几乎看不见光。',(S,u)=>{
 lpWipe(S,u);
 const ang=90*E(seg(u,.12,.78));
 add(S,1,'bench8',{type:'lpBench',angle:ang,phase:.3+seg(u,.1,.75)*1.1,title:'旋转检偏器 Q：从平行到垂直',caption:ang<25?'开始偏离平行：仍然较亮':ang<70?'中间角度：能不同程度通过，但更暗':'垂直：理想情况几乎看不到透射光',tip:'动画内部按平滑的余弦平方趋势控制亮度；教材只要求定性结论。'});
 add(S,seg(u,.25,.45),'mid8',lpRowsCard(340,512,590,['只要不垂直，都可以不同程度通过','强度比平行时弱；垂直时不能通过','本页不把马吕斯定律作为教材公式'],'教材脚注和定性结论。'));
 add(S,seg(u,.82,1),'key8',lpText(340,38,'底线关系：平行最强，垂直最弱','th','几何关系不能画反。'))});
step(13,'这个明暗变化说明：通过 P 的光在垂直于传播方向的平面内确实有特定振动方向。若光波是纵波，振动只能沿传播方向，绕传播方向转动 Q 不应产生这种选择性消光。光的偏振现象只有横波才有，因此偏振实验说明光是一种横波。',(S,u)=>{
 lpWipe(S,u);
 const ang=90-45*E(seg(u,.1,.52));
 add(S,1,'bench9',{type:'lpBench',angle:ang,phase:.15,title:'把 Q 从垂直转回中间角度',caption:'中间角度变亮；再次旋转会继续变化',tip:'检偏器响应的是横截面内的振动方向。'});
 add(S,seg(u,.3,.56),'logic9',lpText(340,38,'若光是纵波，绕传播方向旋转 Q 不应出现这种方向选择','th','教材“思考与讨论”的核心反问。'));
 add(S,seg(u,.58,.84),'cross9',lpRowsCard(340,500,590,['偏振现象是横波特有的','光的偏振实验 ⇒ 光是一种横波','干涉、衍射说明波动性；偏振进一步说明横波性'],'和本章前面的证据分工明确。'))});

chapter('3 · 偏振的应用');
step(13,'偏振光并不罕见。自然光在玻璃、水面、木质桌面等表面反射时，反射光和折射光都是偏振光，入射角变化时偏振程度也变化。拍摄池中游鱼或橱窗陈列物时，转动镜头前的偏振滤光片，让它的透振方向与反射光偏振方向垂直，就能减弱反射光，使景物更清楚。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'photo10',{type:'lpPhotoApp',tip:'应用图示为定性示意，未展开布儒斯特角。'});
 add(S,seg(u,.22,.42),'reflect10',lpRowsCard(340,512,590,['反射光和折射光都是偏振光（程度随入射角变化）','偏振片不是普通带色玻璃：它能选择振动方向','透振方向与反射光偏振方向垂直时，反射光被减弱'],'教材练习第2题的核心。'));
 add(S,seg(u,.68,.9),'try10',lpText(340,38,'也可用偏振片观察窗光、桌面反射光和手机屏幕，比较明暗变化','tm','对应教材“做一做”。'))});
step(13,'教材“做一做”还让你透过偏振片观察手机等液晶屏幕：转动偏振片时明暗会发生变化，这说明屏幕出射光具有偏振性。立体电影则利用两束偏振方向互相垂直的光，让左右眼分别看到略有差别的图像，大脑把两个像综合成立体感觉。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.15),'lcd11',{type:'lpLcd3d',kind:'lcd',angle:70*Math.sin(seg(u,.08,.5)*Math.PI),tip:'液晶显示只按教材观察要求定性呈现，不展开液晶分子原理。'});
 add(S,seg(u,.28,.48),'lcdcap11',lpText(340,38,'液晶屏幕上的字：转动偏振片，明暗可能明显变化','th','教材“做一做”现象。'));
 del(S,seg(u,.5,.62),'lcd11');del(S,seg(u,.5,.62),'lcdcap11');
 add(S,seg(u,.58,.7),'movie11',{type:'lpLcd3d',kind:'3d',tip:'科学漫步：两路图像的偏振方向互相垂直。'});
 add(S,seg(u,.78,.96),'moviecap11',lpRowsCard(340,512,590,['左右镜片透振方向互相垂直','左眼只看左机画面，右眼只看右机画面','不戴眼镜时两幅图像重叠，看起来模糊'],'按教材科学漫步范围讲解。'))});

chapter('4 · 激光的特点与应用');
step(13,'普通光源中，原子在什么时刻发光、向哪个方向偏振、向哪个方向传播都带有随机性，频率也不一定相同，所以不同原子发出的光没有确定相位差；两个独立普通光源发出的光不会发生干涉。1960 年梅曼制成频率相同、相位差恒定、振动方向一致的光波——激光。激光的第一个特点是高度相干性。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'laser12',{type:'lpLaserCompare',tip:'波形只表示频率、相位和方向关系，不是光子轨迹。'});
 add(S,seg(u,.24,.44),'ordinary12',lpRowsCard(340,505,590,['普通自然光：频率、相位、偏振、传播方向杂乱','两个独立普通光源发出的光不会发生干涉','这正是双缝实验要先制造相干光的原因'],'联系本章双缝干涉。'));
 add(S,seg(u,.62,.88),'coherent12',lpText(340,38,'激光：频率相同 · 相位差恒定 · 振动方向一致 → 高度相干','th','教材激光的第一个特点。'))});
step(13,'激光的应用要按特点归因。高度相干性使激光能像无线电波那样被调制来传递信息，光纤通信就是激光和光导纤维结合的产物；相干激光也便于做全息照相和干涉、衍射实验。平行度好使激光适合精确测距、目标指示，也便于会聚成很小光点高密度读写光盘。亮度高意味着能在很小空间和很短时间内集中很大能量，可用于切割、焊接、打孔、医疗“光刀”和强能量科学研究。',(S,u)=>{
 lpWipe(S,u);
 add(S,seg(u,.03,.14),'range13',{type:'lpLaserApps',mode:'measure',tip:'地月距离和精度均为教材数值。'});
 add(S,seg(u,.2,.38),'measure13',lpRowsCard(340,512,590,['高度相干性 → 调制通信、光纤通信、全息、干涉实验光源','平行度好 → 测距、目标指示、聚焦读写光盘','月地约 38 万千米，准确度可达厘米级'],'按教材叙述链归因：通信不是平行度好的结果。'));
 del(S,seg(u,.5,.6),'range13');del(S,seg(u,.5,.6),'measure13');
 add(S,seg(u,.58,.7),'power13',{type:'lpLaserApps',mode:'power',tip:'激光加工、医疗和强能量科研应用。'});
 add(S,seg(u,.75,.93),'powercap13',lpRowsCard(340,516,590,['亮度高 → 切割、焊接、打孔、医疗、强能量科研','光盘 1 mm 至少650条轨道：核心是激光能高度聚焦','强激光例 10⁻³ rad、10⁹ W/cm²；再到实验台转动检偏器'],'光盘高密度记录不归因于“亮度高”。'))});

/* 分子动能和分子势能 · 分步导览。底线：温度是大量分子热运动平均动能的标志；取无穷远 Ep=0 时，r₀ 处分子势能最小且为负值，正负不能画反。 */
const ME_RED='#dc2626',ME_ORANGE='#f97316',ME_YELLOW='#eab308',ME_GREEN='#059669',ME_CYAN='#0891b2',ME_BLUE='#2563eb',ME_PUR='#7c3aed',ME_GRAY='#64748b';
function meHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function meArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${meHead(x2,y2,Math.atan2(dy,dx),color,7)}`;
}
registerType('meSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('meCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('meCurveCompare',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
function meT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function meLine(x1,y1,x2,y2,color=ME_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function meCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function mePolyline(pts,color,width=3,dash=false,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function meRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function meWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function mePut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function meCard(x,y,w,h,rows,tip='',extra={}){return{type:'meCard',x,y,w,h,rows,tip,...extra}}
function meSvg(html,tip='',extra={}){return{type:'meSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function meBar(x,y,w,h,frac,color,label,value,tip=''){
 const ww=Math.max(1,w*frac);
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--surface1)" stroke="var(--border-strong)"/>`+
 `<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="6" fill="${color}" opacity=".72"${tip?` data-tip="${esc(tip)}"`:''}/>`+
 meT(x,y-12,label,'tm','start')+meT(x+w+8,y+h/2,value,'tm','start');
}
/* 与 molecular-theory 一致的符号约定：沿分子间距增大方向，斥力为正、引力为负。
   简化势能取无穷远为 0，并把最小值精确放在 x=r/r₀=1、深度为 -1。 */
const ME_A=Math.pow(2,1/6);
function meU(x){const z=ME_A*x;return 4*(Math.pow(z,-12)-Math.pow(z,-6))}
function meF(x){const z=ME_A*x;return 24*ME_A*(2*Math.pow(z,-13)-Math.pow(z,-7))}
function meCurveGeom(){
 const x0=78,x1=626,rmin=.7,rmax=2.4;
 const X=r=>x0+(x1-x0)*(r-rmin)/(rmax-rmin);
 const fzero=150,ezero=390;
 const fmax=meF(.7);let fmin=0;
 for(let r=.7;r<=2.4;r+=.005)fmin=Math.min(fmin,meF(r));
 const vf=f=>f>=0?Math.log10(1+f)/Math.log10(1+fmax):-Math.sqrt(Math.abs(f)/Math.abs(fmin));
 const umax=meU(.7);
 const vu=u=>u>=0?Math.log10(1+u)/Math.log10(1+umax):-Math.sqrt(-u);
 const YF=f=>fzero-vf(f)*62;
 const YE=u=>ezero-vu(u)*68;
 return{x0,x1,rmin,rmax,X,fzero,ezero,YF,YE,vf,vu,fmax,fmin,umax};
}
function meForceEpGraph(mark=1,compact=false){
 const g=meCurveGeom();
 let s='';
 const top=compact?82:72,bot=466;
 s+=`<rect x="${g.x0-24}" y="${top-24}" width="${g.x1-g.x0+55}" height="${bot-top+58}" rx="16" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".62"/>`;
 /* 上半：力曲线。横轴上方斥力为正，下方引力为负。 */
 s+=meLine(g.x0,g.fzero,g.x1+9,g.fzero,ME_GRAY,1.5)+meHead(g.x1+9,g.fzero,0,ME_GRAY,6);
 s+=meLine(g.x0,g.fzero,g.x0,top,ME_GRAY,1.5)+meHead(g.x0,top,-Math.PI/2,ME_GRAY,6);
 s+=meLine(g.x0,g.fzero,g.x0,g.fzero+66,ME_GRAY,1.2);
 const fp=[];for(let i=0;i<=180;i++){const r=g.rmin+(g.rmax-g.rmin)*i/180;fp.push([g.X(r),g.YF(meF(r))])}
 s+=mePolyline(fp,ME_PUR,3.7,false,'分子间作用力随间距变化的简化曲线；上方合力表现为斥力，下方合力表现为引力。');
 s+=meT(g.x0+12,top+16,'合力表现为斥力','tm','start')+meT(g.x0+12,g.fzero+52,'合力表现为引力','tm','start')+meT(g.x0-9,top-7,'F','ts','end')+meT(g.x1+4,g.fzero+20,'r','ts','end');
 /* 下半：势能曲线。无穷远为零线，r₀ 最低且为负。 */
 s+=meLine(g.x0,g.ezero,g.x1+9,g.ezero,ME_GRAY,1.5)+meHead(g.x1+9,g.ezero,0,ME_GRAY,6);
 s+=meLine(g.x0,g.ezero,g.x0,g.ezero-104,ME_GRAY,1.5)+meHead(g.x0,g.ezero-104,-Math.PI/2,ME_GRAY,6);
 s+=meLine(g.x0,g.ezero,g.x0,g.ezero+82,ME_GRAY,1.2);
 const ep=[];for(let i=0;i<=180;i++){const r=g.rmin+(g.rmax-g.rmin)*i/180;ep.push([g.X(r),g.YE(meU(r))])}
 s+=mePolyline(ep,ME_BLUE,4,false,'分子势能随间距变化的简化曲线；无穷远为零，r₀ 处最小。');
 s+=meT(g.x0+12,g.ezero-93,'Ep','ts','start')+meT(g.x1-4,g.ezero-16,'无穷远 Ep = 0','ts','end')+meT(g.x1+4,g.ezero+20,'r','ts','end');
 const xr0=g.X(1);
 s+=meLine(xr0,top,xr0,g.ezero+80,ME_GREEN,1.7,true,.9)+meT(xr0,g.ezero+98,'r₀','th');
 s+=meCircle(xr0,g.YF(meF(1)),5.5,ME_GREEN,'var(--surface)','r₀ 处合力为 0。');
 s+=meCircle(xr0,g.YE(meU(1)),7,ME_RED,'var(--surface)','r₀ 处分子势能最小；按无穷远为零点，最小值是负值。');
 s+=meT(xr0+11,g.YE(meU(1))+22,'最小值 < 0','th','start');
 const xm=g.X(mark),fm=meF(mark),um=meU(mark);
 s+=meCircle(xm,g.YF(fm),6.5,ME_ORANGE,'var(--surface)','当前间距对应的分子力。')+meCircle(xm,g.YE(um),6.5,ME_ORANGE,'var(--surface)','当前间距对应的分子势能。');
 const xz=g.X(1/ME_A);
 s+=meCircle(xz,g.ezero,4.5,ME_YELLOW,'var(--surface)','势能曲线在 r₀ 左侧穿过零线；这不是势能最小点。');
 return{html:s,minX:xr0,minY:g.YE(meU(1)),zeroY:g.ezero,forceY0:g.YF(0),epMin:meU(1),epAt15:meU(1.5),forceAt08:meF(.8),forceAt16:meF(1.6),zeroCrossX:xz,frameTop:top-24,frameBottom:bot+34,r0LabelY:g.ezero+98,minLabelY:g.YE(meU(1))+22,epAxisBottom:g.ezero+82};
}
function mePairDiagram(cx,cy,x,dir=-1){
 /* x=r/r₀；dir=-1 表示 B 正在靠近 A，+1 表示远离。 */
 const sep=54+108*(x-.7)/(2.4-.7),x1=cx-sep/2,x2=cx+sep/2,f=meF(x);
 let s=meCircle(x1,cy,17,ME_BLUE,'var(--surface)','分子 A 固定。')+meCircle(x2,cy,17,ME_ORANGE,'var(--surface)','分子 B 可移动。');
 s+=meT(x1,cy-31,'A','tm')+meT(x2,cy-31,'B','tm');
 const moveX=x2+dir*58;
 s+=meArrowSvg(x2,cy+39,moveX,cy+39,ME_GRAY,3)+meT((x2+moveX)/2,cy+58,dir<0?'位移：靠近':'位移：远离','tiny');
 if(Math.abs(f)<1e-8){
  s+=meT(cx,cy-58,'合力为 0','th');
 }else if(f>0){
  s+=meArrowSvg(x1-6,cy,x1-58,cy,ME_RED,3.6)+meArrowSvg(x2+6,cy,x2+58,cy,ME_RED,3.6)+meT(cx,cy-58,'合力表现为斥力','th');
 }else{
  s+=meArrowSvg(x1+6,cy,x1+48,cy,ME_GREEN,3.6)+meArrowSvg(x2-6,cy,x2-48,cy,ME_GREEN,3.6)+meT(cx,cy-58,'合力表现为引力','th');
 }
 const w=Math.abs(f)<1e-8?'做功为 0':(f*dir>0?'力与位移同向：做正功':'力与位移反向：做负功');
 s+=meT(cx,cy+88,w,'th','middle','正号是沿 r 增大方向的径向力；W 的正负由力和位移方向共同决定。');
 return s;
}
function meKineticSvg(){
 let s='';
 s+=`<rect x="55" y="80" width="570" height="330" rx="20" fill="#e0f2fe" stroke="${ME_CYAN}" stroke-width="2.2"/>`+meT(340,55,'气体分子热运动图景（夸大示意）','th');
 for(let i=0;i<30;i++){
  const x=90+meRand(i)*500,y=112+meRand(i+40)*250,a=meRand(i+80)*Math.PI*2,l=18+meRand(i+100)*35;
  const col=i%5===0?ME_RED:ME_BLUE;
  s+=meArrowSvg(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,col,1.7)+meCircle(x,y,4.5,col,'var(--surface)','圆点表示分子，箭头表示该瞬间热运动速度；长短只表示速率有大有小。',.9);
 }
 s+=`<rect x="80" y="408" width="158" height="72" rx="12" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="1.7"/>`+meT(159,432,'分子在动','th')+meT(159,458,'所以有动能','tm');
 s+=`<rect x="260" y="408" width="158" height="72" rx="12" fill="var(--surface1)" stroke="${ME_ORANGE}" stroke-width="1.7"/>`+meT(339,432,'速率大小不一','th')+meT(339,458,'动能也有大有小','tm');
 s+=`<rect x="440" y="408" width="158" height="72" rx="12" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="1.7"/>`+meT(519,432,'碰撞频繁','th')+meT(519,458,'动能不断改变','tm');
 return s;
}
function meAverageSvg(){
 let s='';
 s+=`<rect x="55" y="88" width="255" height="288" rx="16" fill="var(--surface1)" stroke="${ME_ORANGE}" stroke-width="2"/>`+meT(182,116,'一个分子','th');
 const ys=[170,220,270,320];
 ys.forEach((y,i)=>{const len=[38,58,28,70][i];s+=meCircle(104,y,8,ME_ORANGE,'var(--surface)')+meArrowSvg(121,y,121+len,y,i%2?ME_RED:ME_BLUE,3)+meT(258,y,['此刻较大','下一刻更大','碰撞后变小','又突然变大'][i],'ts','end')});
 s+=meT(182,352,'下一刻动能无法由平均值预言','tm');
 s+=`<rect x="355" y="88" width="270" height="288" rx="16" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="2"/>`+meT(490,116,'大量分子','th');
 for(let i=0;i<38;i++){const x=385+meRand(i+300)*210,y=150+meRand(i+340)*135;s+=meCircle(x,y,4,i%4?ME_BLUE:ME_RED,'','许多分子的动能各不相同。',.82)}
 s+=meT(490,315,'把所有分子的动能求平均','tm')+meT(490,346,'才有热学意义上的“平均动能”','th');
 s+=meT(340,430,'平均动能是统计概念：属于大量分子整体，不属于某一个分子','th','middle','单个分子当然有瞬时动能，但“分子热运动平均动能”不是单个分子的性质。');
 return s;
}
function meTempSvg(){
 let s='';
 for(const [x,temp,frac,col] of [[175,'温度较低',.38,ME_BLUE],[505,'温度较高',.78,ME_RED]]){
  s+=`<rect x="${x-140}" y="92" width="280" height="286" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+meT(x,120,temp,'th');
  for(let i=0;i<20;i++){const xx=x-100+meRand(i+(x>300?70:0))*200,yy=160+meRand(i+20)*145,a=meRand(i+40)*Math.PI*2,l=(12+meRand(i+60)*18)*(frac*1.7);s+=meArrowSvg(xx,yy,xx+Math.cos(a)*l,yy+Math.sin(a)*l,col,1.8)+meCircle(xx,yy,3.8,col,'', '',.82)}
  s+=meBar(x-102,337,204,18,frac,col,'平均动能','相对 '+frac.toFixed(2),'条长只表示相对大小，不是定量公式。');
 }
 s+=meArrowSvg(330,235,350,235,ME_GRAY,4);
 s+=`<rect x="176" y="425" width="328" height="66" rx="15" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="2.5"/>`+meT(340,450,'温度是分子热运动平均动能的标志','th')+meT(340,477,'温度越高，平均动能越大','tm');
 return s;
}
function meSameTempSvg(){
 let s='';
 s+=meT(340,45,'同一温度：平均动能相同，平均速率一般不同','th');
 for(const [y,name,mass,col,speed] of [[160,'氢气 H₂','相对分子质量 2',ME_CYAN,4],[325,'氧气 O₂','相对分子质量 32',ME_PUR,1]]){
  s+=`<rect x="60" y="${y-66}" width="560" height="126" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`;
  s+=meT(105,y-32,name,'th','start')+meT(105,y+2,mass,'ts','start');
  s+=meBar(210,y-48,180,18,.62,col,'平均动能','相同','同温度下，大量分子的平均动能相同；条长只作比较。');
  s+=meT(216,y+26,'平均速率（理想气体估算）','tm','start');
  s+=meArrowSvg(382,y+27,382+speed*42,y+27,ME_ORANGE,4)+meT(590,y+27,'约 '+speed+'×','th','end');
 }
 s+=meT(340,434,'Ek = ½mv²：同样平均动能下，质量越小，速率通常越大','tm');
 s+=meT(340,461,'严格说对应均方速率；同温度理想气体的平均速率也按质量平方根反比缩放','ts');
 return s;
}
function mePotentialIntroSvg(){
 let s='';
 s+=`<rect x="55" y="88" width="260" height="300" rx="16" fill="var(--surface1)" stroke="${ME_ORANGE}" stroke-width="2"/>`+meT(185,116,'重力做功（类比）','th');
 s+=meCircle(185,170,16,ME_ORANGE,'var(--surface)','物体。')+meArrowSvg(185,195,185,285,ME_ORANGE,4)+meT(218,246,'重力做功','tm','start')+meT(185,322,'路径无关 → 有重力势能','tm');
 s+=`<rect x="365" y="88" width="260" height="300" rx="16" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="2"/>`+meT(495,116,'分子力做功','th');
 s+=meCircle(430,215,15,ME_BLUE,'var(--surface)','分子 A。')+meCircle(565,215,15,ME_RED,'var(--surface)','分子 B。')+meLine(448,215,548,215,ME_GRAY,1.4,true)+meT(495,239,'相互作用力','tm');
 s+=meT(495,322,'做功与路径无关 → 有分子势能','tm');
 s+=meT(340,427,'类比只借“做功与路径无关 → 势能”这条思路','th');
 s+=meT(340,457,'分子势能不是重力势能，也不是某个分子单独拥有的能量','tm');
 return s;
}
function meAttractWorkSvg(){
 let s='';
 s+=`<rect x="48" y="83" width="585" height="278" rx="17" fill="var(--surface1)" stroke="${ME_GREEN}" stroke-width="2"/>`+meT(340,110,'r > r₀：B 从远处靠近 A','th');
 s+=mePairDiagram(340,220,1.55,-1);
 s+=`<rect x="88" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_GREEN}" stroke-width="1.8"/>`+meT(160,417,'合力表现为引力','ts')+meT(160,444,'指向 A','tm');
 s+=`<rect x="268" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_GREEN}" stroke-width="1.8"/>`+meT(340,417,'位移','th')+meT(340,444,'也指向 A','tm');
 s+=`<rect x="448" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="1.8"/>`+meT(520,417,'正功','th')+meT(520,444,'势能减小','tm');
 return s;
}
function meRepulseWorkSvg(){
 let s='';
 s+=`<rect x="48" y="83" width="585" height="278" rx="17" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="2"/>`+meT(340,110,'r < r₀：B 越过平衡位置继续靠近','th');
 s+=mePairDiagram(340,220,.82,-1);
 s+=`<rect x="88" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="1.8"/>`+meT(160,417,'合力表现为斥力','ts')+meT(160,444,'推离 A','tm');
 s+=`<rect x="268" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="1.8"/>`+meT(340,417,'位移','th')+meT(340,444,'仍指向 A','tm');
 s+=`<rect x="448" y="391" width="145" height="72" rx="12" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="1.8"/>`+meT(520,417,'负功','th')+meT(520,444,'势能增大','tm');
 return s;
}
function meMinimumFocusSvg(){
 const q=meForceEpGraph(1,true);
 let s=meT(340,42,'r = r₀：力为零，势能降到最低','th');
 s+=q.html;
 return{html:s,meta:q};
}
function meVolumeSvg(){
 let s='';
 for(const [x,title,n,sep,col] of [[150,'体积较小',18,30,ME_RED],[340,'体积较大',18,42,ME_BLUE],[530,'体积更大',18,56,ME_GREEN]]){
  s+=`<rect x="${x-78}" y="105" width="156" height="230" rx="15" fill="#e0f2fe" stroke="${col}" stroke-width="2"/>`+meT(x,130,title,'th');
  for(let i=0;i<n;i++){const xx=x-55+(i%4)*sep*.62+meRand(i+x)*8,yy=165+Math.floor(i/4)*38+meRand(i+9+x)*8;s+=meCircle(xx,yy,5,col,'', '圆点表示分子；间距变化只作定性示意。',.86)}
 }
 s+=meT(340,374,'物体体积变化 → 分子间距离变化 → 分子势能改变','th');
 s+=`<rect x="90" y="408" width="500" height="78" rx="14" fill="var(--surface1)" stroke="${ME_PUR}" stroke-width="2"/>`+meT(340,432,'势能零点可以人为选定；本节取无穷远 Ep = 0','tm')+meT(340,459,'有物理意义的是势能变化和相对大小，不是零点的绝对数值','th');
 return s;
}
function meInternalEnergySvg(){
 let s='';
 s+=`<rect x="60" y="88" width="560" height="260" rx="18" fill="#e0f2fe" stroke="${ME_CYAN}" stroke-width="2"/>`+meT(340,116,'一个物体内部的分子（数量远远夸大简化）','th');
 for(let i=0;i<42;i++){
  const x=95+meRand(i)*490,y=150+meRand(i+50)*155,a=meRand(i+90)*Math.PI*2,l=12+meRand(i+110)*24;
  s+=meArrowSvg(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,i%5?ME_BLUE:ME_RED,1.5)+meCircle(x,y,4,i%5?ME_BLUE:ME_RED,'','每个分子都有热运动动能；分子间相互作用对应势能。',.82);
 }
 s+=meT(340,388,'物体的内能 = 所有分子热运动动能 + 所有分子势能','th','middle','教材定义：物体中所有分子的热运动动能与分子势能的总和。');
 s+=`<rect x="155" y="421" width="370" height="68" rx="14" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="2"/>`+meT(340,445,'任何物体都具有内能','th')+meT(340,471,'因为分子总在热运动，且分子间有相互作用','tm');
 return s;
}
function meTempVolumeSvg(){
 let s='';
 s+=`<rect x="55" y="96" width="260" height="285" rx="16" fill="var(--surface1)" stroke="${ME_RED}" stroke-width="2"/>`+meT(185,124,'温度变化','th')+meT(185,164,'影响分子热运动平均动能','tm');
 s+=meBar(95,205,180,20,.42,ME_BLUE,'低温','较小')+meBar(95,260,180,20,.78,ME_RED,'高温','较大');
 s+=meT(185,330,'温度升高 → 平均动能增大','th');
 s+=`<rect x="365" y="96" width="260" height="285" rx="16" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="2"/>`+meT(495,124,'体积变化','th')+meT(495,164,'改变分子间距离','tm');
 for(const [xx,sep,lab] of [[440,21,'体积较小'],[548,29,'体积较大']]){for(let i=0;i<9;i++)s+=meCircle(xx-28+(i%3)*sep,208+Math.floor(i/3)*25,5,ME_BLUE,'','分子间距示意。');s+=meT(xx,292,lab,'ts')}
 s+=meT(495,330,'体积变化 → 分子势能改变','th');
 s+=meArrowSvg(322,240,358,240,ME_GRAY,3)+meT(340,424,'一般说来，温度和体积变化时，物体的内能都会随之改变','th');
 s+=meT(340,456,'但分子势能随体积没有普遍适用的单调规则，要看初态和过程','ts');
 return s;
}
function meMechSvg(){
 let s='';
 s+=`<rect x="58" y="92" width="270" height="286" rx="16" fill="var(--surface1)" stroke="${ME_ORANGE}" stroke-width="2"/>`+meT(193,120,'整体机械运动','th');
 s+=meCircle(185,215,31,ME_ORANGE,'var(--surface)','足球。')+meArrowSvg(185,215,282,215,ME_PUR,5)+meT(244,192,'整体速度','tm');
 for(let i=0;i<12;i++){const a=i*Math.PI*2/12;s+=meArrowSvg(185+Math.cos(a)*8,215+Math.sin(a)*8,185+Math.cos(a)*21,215+Math.sin(a)*21,ME_BLUE,1.5)}
 s+=meT(193,285,'分子同时做无规则热运动','tm')+meT(193,322,'整体动能属于机械能','th');
 s+=`<rect x="360" y="92" width="260" height="286" rx="16" fill="var(--surface1)" stroke="${ME_BLUE}" stroke-width="2"/>`+meT(490,120,'内能','th');
 for(let i=0;i<32;i++){const x=395+meRand(i+500)*190,y=155+meRand(i+540)*125;s+=meCircle(x,y,3.7,i%4?ME_BLUE:ME_RED,'','无规则热运动分子。',.83)}
 s+=meT(490,300,'所有分子热运动动能','tm')+meT(490,328,'+ 分子势能','tm')+meT(490,356,'与整体速度无关','th');
 s+=meT(340,425,'足球停下来，分子热运动并不停止，足球仍有内能','th');
 s+=meT(340,456,'举高物体增加的是物体—地球系统的重力势能，不是分子势能','tm');
 return s;
}
function meSummarySvg(){
 let s='';
 const rows=[
  ['分子动能','热运动分子都有动能','平均动能是统计概念',ME_BLUE],
  ['温度','标志平均动能','不是单个分子的标签',ME_RED],
  ['分子势能','力做功与路径无关','r₀ 处最小且为负',ME_PUR],
  ['内能','所有分子动能+势能','不是热量，也不是机械能',ME_ORANGE]
 ];
 rows.forEach((r,i)=>{const x=150+(i%2)*380,y=145+Math.floor(i/2)*142;s+=`<rect x="${x-128}" y="${y-58}" width="256" height="116" rx="14" fill="var(--surface1)" stroke="${r[3]}" stroke-width="2"/>`+meT(x,y-28,r[0],'th')+meT(x,y+1,r[1],'tm')+meT(x,y+31,r[2],'ts')});
 s+=meT(340,448,'判断口诀：先定大量还是单个，再看距离相对 r₀，最后分清内能与机械能','th');
 return s;
}

chapter('1 · 分子动能与温度');
step(13,'分子不停地做无规则运动。像一切运动着的物体一样，做热运动的分子也具有动能，这就是分子动能。由于分子速率有大有小，而且碰撞使速率不断改变，各个分子的动能也有大有小、不断改变。图中的箭头只表示某一瞬间的热运动速度和相对大小。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'kin1',meSvg(meKineticSvg(),'分子大小、数量和速度均为夸大示意。'),.07,.56);
 mePut(S,u,'def1',meCard(340,516,600,46,['做热运动的分子具有动能，这就是分子动能','各个分子的动能有大有小，而且不断改变'],'定义按教材。',{stroke:ME_BLUE,bold:true}),.66,.94);
});
step(13,'热现象研究的对象是大量分子组成的系统，因此重要的不是系统中某个分子的动能大小，而是所有分子动能的平均值。这个平均值叫作分子热运动的平均动能。单个分子当然有瞬时动能，但“平均动能”是统计概念，对某一个分子谈它没有热学意义。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'avg2',meSvg(meAverageSvg(),'左侧表示同一个分子的动能不断变化；右侧表示大量分子的统计平均。'),.08,.57);
 mePut(S,u,'key2',meCard(340,501,600,58,['分子热运动的平均动能 = 所有分子动能的平均值','统计概念只对大量分子有意义'],'教材旁批强调“求统计平均”。',{stroke:ME_ORANGE,bold:true}),.66,.94);
});
step(14,'温度升高时，分子的热运动加剧，分子热运动的平均动能越大；温度降低时，平均动能越小。因此教材进一步指出：物体的温度是它的分子热运动平均动能的标志。这是本节的核心结论。教材在这里不要求平均动能的定量公式，关键是把温度与大量分子的统计平均值联系起来。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'temp3',meSvg(meTempSvg(),'能量条只表示相对趋势；本页不引入中学教材未要求的定量公式。'),.08,.57);
 mePut(S,u,'core3',meCard(340,523,600,40,['核心结论：温度是分子热运动平均动能的标志'],'必须完整记住“平均动能”四个字。',{stroke:ME_RED,bold:true}),.72,.95);
});
step(14,'由温度的微观含义可以推论：同一温度下，不同物质分子的平均动能相同；但分子质量不同，平均速率一般不同。以理想气体估算，同温度下氢气分子的平均速率约是氧气分子的 4 倍，因为氢气相对分子质量 2、氧气为 32，速率按质量的平方根反比缩放。严格说，平均动能直接对应的是均方速率；对同温度理想气体的同种统计分布，平均速率也按同一比例缩放。这个比较仍是统计平均，不能判断某一个分子，更不能说单个分子“有温度”。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'same4',meSvg(meSameTempSvg(),'同温度不同气体的比较是教学推论；数值用理想气体估算。'),.08,.58);
 mePut(S,u,'warn4',meCard(340,515,600,52,['同温度：平均动能相同；质量不同：平均速率一般不同','单个分子没有“温度”，温度属于大量分子的统计描述'],'两个易错点一起防。',{stroke:ME_RED,bold:true}),.68,.95);
});

chapter('2 · 分子势能从哪里来');
step(13,'分子间存在相互作用力。教材指出，可以证明分子间作用力所做的功与路径无关，因此分子组成的系统具有分子势能。这里可以借用重力势能的思路：重力做功与路径无关，所以存在由地球和物体相对位置决定的重力势能；但分子势能来自分子间作用力，不是重力势能。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'intro5',meSvg(mePotentialIntroSvg(),'重力只是类比入口，分子势能属于分子系统。'),.08,.57);
 mePut(S,u,'def5',meCard(340,510,600,54,['分子力做功与路径无关 → 分子组成的系统具有分子势能','势能由分子间相对位置决定'],'定义逻辑按教材。',{stroke:ME_PUR,bold:true}),.66,.94);
});
step(14,'规定两个分子相距无穷远时分子势能为 0。这里的“无穷远”是指它们之间几乎没有相互作用时的距离。让一个分子 A 不动，另一个分子 B 从无穷远处逐渐靠近 A。只要 r 大于 r₀，分子力表现为引力；B 向 A 靠近时，力的方向与位移方向相同，分子力做正功，分子势能减小。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'att6',meSvg(meAttractWorkSvg(),'绿色箭头表示合力表现为引力；位移和力同向，所以做正功。'),.08,.58);
 mePut(S,u,'rule6',meCard(340,518,600,48,['r > r₀：合力表现为引力，靠近时做正功','从无穷远出发靠近时，势能由 0 开始降低'],'先判力，再判位移，最后判功。',{stroke:ME_GREEN,bold:true}),.68,.95);
});
step(14,'当分子间距离减小到 r₀ 时，分子间作用力为 0，分子势能减到最小。按“无穷远 Ep = 0”的零点选取，r₀ 处的最小值是负值；这是全节最重要的图象底线，不能画成最大值，也不能画成正好等于 0。r₀ 同时也是前一知识点 F-r 曲线穿过横轴的位置。',(S,u)=>{
 meWipe(S,u);
 const q=meMinimumFocusSvg();
 mePut(S,u,'min7',{type:'meCurveCompare',html:q.html,tip:'F-r 与 Ep-r 对齐：r₀ 处 F=0，Ep 最小且为负。',x:0,y:0,w:680,h:570,forceY0:q.meta.forceY0,epMin:q.meta.epMin,epAt15:q.meta.epAt15,forceAt08:q.meta.forceAt08,forceAt16:q.meta.forceAt16,minX:q.meta.minX,minY:q.meta.minY,zeroY:q.meta.zeroY,zeroCrossX:q.meta.zeroCrossX,frameTop:q.meta.frameTop,frameBottom:q.meta.frameBottom,r0LabelY:q.meta.r0LabelY,minLabelY:q.meta.minLabelY,epAxisBottom:q.meta.epAxisBottom},.07,.64);
 mePut(S,u,'core7',meCard(340,548,600,36,['r = r₀：F = 0，Ep 最小；按无穷远为零点，Ep < 0'],'正负不能画反。',{stroke:ME_RED,bold:true}),.78,.96);
});
step(13,'越过平衡位置 r₀ 后，B 继续向 A 靠近，分子间作用力表现为斥力。此时斥力把两个分子往外推，而位移仍指向 A，二者方向相反，分子力做负功，分子势能增大。靠得很近时势能可重新变为正值，但这并不改变“r₀ 处最小”的结论。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'rep8',meSvg(meRepulseWorkSvg(),'红色箭头表示合力表现为斥力；位移和力反向，所以做负功。'),.08,.58);
 mePut(S,u,'rule8',meCard(340,518,600,48,['r < r₀：合力表现为斥力，继续靠近时做负功','Ep 曲线在 r₀ 左侧穿过零线，但最低点仍在 r₀'],'不要把零点和最小点混为一谈。',{stroke:ME_RED,bold:true}),.68,.95);
});
step(15,'把力曲线和势能曲线上下对齐看：r<r₀ 时合力表现为斥力，按规定画在横轴上方；r>r₀ 时合力表现为引力，画在横轴下方。势能曲线取无穷远为零，r 很大时从负值趋近 0；向 r₀ 靠近时一直下降，在 r₀ 达到负的最小值；继续靠近则因合力表现为斥力、位移继续向里而做负功，势能迅速上升。正负号和最低点是考试最常画反的地方。',(S,u)=>{
 meWipe(S,u);
 const q=meForceEpGraph(1.35);
 mePut(S,u,'curve9',{type:'meCurveCompare',html:q.html,tip:'两条曲线共用同一符号约定；势能曲线为教学化无量纲曲线。',x:0,y:0,w:680,h:570,forceY0:q.forceY0,epMin:q.epMin,epAt15:q.epAt15,forceAt08:q.forceAt08,forceAt16:q.forceAt16,minX:q.minX,minY:q.minY,zeroY:q.zeroY,zeroCrossX:q.zeroCrossX,frameTop:q.frameTop,frameBottom:q.frameBottom,r0LabelY:q.r0LabelY,minLabelY:q.minLabelY,epAxisBottom:q.epAxisBottom},.07,.68);
 mePut(S,u,'read9',meCard(340,536,600,42,['读图顺序：先定无穷远零线 → 找 r₀ 力零点 → 找 Ep 最低负值','再看靠近或远离时做功正负'],'检查图象是否画反。',{stroke:ME_BLUE,bold:true}),.76,.96);
});
step(13,'分子势能的大小由分子间相对位置决定。物体体积变化时，分子间距离会发生变化，因而分子势能随之改变，所以分子势能与物体的体积有关。势能零点可以人为选取；本节规定 r 为无穷远时 Ep=0，方便比较曲线正负，真正进入能量变化分析的是势能的改变量。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'vol10',meSvg(meVolumeSvg(),'三个容器只表示体积和分子间距定性关系。'),.08,.57);
 mePut(S,u,'zero10',meCard(340,520,600,46,['体积变化 → 分子间距变化 → 分子势能改变','势能零点人为选取；势能有意义的是相对大小和变化量'],'教材按体积联系讲，不给单调公式。',{stroke:ME_PUR,bold:true}),.67,.95);
});

chapter('3 · 物体的内能');
step(13,'物体中所有分子的热运动动能与分子势能的总和，叫作物体的内能。任何物体都具有内能，因为组成物体的分子总在永不停息地做无规则热运动，并且分子间存在相互作用。内能是物体内部大量分子相关能量的总和，不是某一个分子的能量。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'internal11',meSvg(meInternalEnergySvg(),'内能定义按教材；分子数量和大小为示意。'),.08,.57);
 mePut(S,u,'def11',meCard(340,515,600,50,['内能 = 所有分子热运动动能 + 分子势能','任何物体都具有内能'],'定义必须说“所有分子”和“总和”。',{stroke:ME_RED,bold:true}),.66,.95);
});
step(13,'分子热运动的平均动能与温度有关，分子势能与物体的体积有关。因此一般说来，物体的温度和体积变化时，它的内能都会随之改变。注意教材只说“有关”和“一般说来”，没有把分子势能随体积变化总结成一条对所有物质、所有过程都单调适用的简单规则。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'tv12',meSvg(meTempVolumeSvg(),'体积对势能的影响只按教材作定性联系，不画成普遍单调规律。'),.08,.57);
 mePut(S,u,'rel12',meCard(340,515,600,52,['温度影响分子热运动平均动能；体积影响分子势能','温度和体积变化时，内能一般随之改变'],'按教材表述，别自行加单调结论。',{stroke:ME_BLUE,bold:true}),.67,.95);
});
step(14,'内能不能和机械能混为一谈。组成物体的分子做无规则热运动，具有热运动动能，这是内能的一部分；物体还可能做整体运动，整体运动具有的动能是机械能的一部分，由机械运动决定，对内能没有贡献。下落的物体、滚动的足球都同时具有内能和机械能。把物体举高增加的是物体—地球系统的重力势能，不是分子势能。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'mech13',meSvg(meMechSvg(),'足球内部箭头表示分子无规则热运动；紫色大箭头表示整体机械运动。'),.08,.58);
 mePut(S,u,'diff13',meCard(340,519,600,48,['整体机械运动对内能没有贡献','静止物体仍有内能；举高物体增加的不是分子势能'],'内能与机械能的根本区别。',{stroke:ME_ORANGE,bold:true}),.68,.95);
});
step(14,'本节主线可以浓缩成四句话：做热运动的分子具有动能，但热学关心大量分子的平均动能；温度是分子热运动平均动能的标志，同温度不同气体平均动能相同而平均速率一般不同；分子力做功与路径无关，所以存在分子势能，取无穷远为零点时 r₀ 处势能最小且为负；内能是所有分子热运动动能与分子势能的总和，不是热量，也不同于机械能。接下来在实验台拖动分子间距，亲自检查力、功和势能变化。',(S,u)=>{
 meWipe(S,u);
 mePut(S,u,'sum14',meSvg(meSummarySvg(),'总结卡。'),.08,.53);
 mePut(S,u,'end14',meCard(340,524,600,40,['记住：内能是状态量；不能说物体“含有热量”'],'进入实验台前最后一次防坑。',{stroke:ME_RED,bold:true}),.72,.95);
});

/* 能量量子化 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function qzHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function qzArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${qzHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('qzSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('qzCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('qzArrow',(it,T,o,tp)=>`<g${o}${tp}>${qzArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`);

const QZ_RED='#dc2626',QZ_ORANGE='#f97316',QZ_YELLOW='#eab308',QZ_BLUE='#2563eb',QZ_CYAN='#0891b2',QZ_PURPLE='#7c3aed',QZ_GREEN='#059669',QZ_GRAY='#64748b',QZ_DARK='#1f2937';
const qzWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const qzText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const qzCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'qzCard',x,y,w,h,rows,tip,align});
const qzArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3,dash=false)=>({type:'qzArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const qzSvg=(html,tip='')=>({type:'qzSvg',html,tip,x:0,y:0,w:680,h:540});
function qzT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function qzLine(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function qzMix(a,b,f){
 const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));
 return'#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*f).toString(16).padStart(2,'0')).join('');
}
function qzHeatColor(T){
 const stops=[[900,'#32100d'],[1600,'#8f1d12'],[2400,'#d53c16'],[3400,'#f97316'],[4700,'#f6bd45'],[6500,'#f4f7ff']];
 if(T<=stops[0][0])return stops[0][1];
 for(let i=0;i<stops.length-1;i++){
  if(T<=stops[i+1][0])return qzMix(stops[i][1],stops[i+1][1],(T-stops[i][0])/(stops[i+1][0]-stops[i][0]));
 }
 return stops[stops.length-1][1];
}
function qzWavePath(x,y,len,amp,nw,phase=0){
 const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-amp*Math.sin(2*Math.PI*(i/80*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
const QZ_C2=0.01438776877,QZ_WIEN=2.898e-3;
function qzPlanckRel(lam,T,ref=2.8e-6){
 const x=QZ_C2/(lam*T),xr=QZ_C2/(ref*T);
 return Math.pow(ref/lam,5)*(Math.exp(xr)-1)/(Math.exp(x)-1);
}
function qzPlanckNorm(lam,T){
 const x=QZ_C2/(lam*T),xm=QZ_C2/((QZ_WIEN/T)*T);
 const lm=QZ_WIEN/T;
 return Math.pow(lm/lam,5)*(Math.exp(xm)-1)/(Math.exp(x)-1);
}
function qzPlotFrame(x,y,w,h,xlabel,ylabel,tip=''){
 let s=`<g${tip?` data-tip="${esc(tip)}"`:''}>`;
 s+=qzLine(x,y,x,y-h,QZ_GRAY,1.4)+qzLine(x,y,x+w,y,QZ_GRAY,1.4);
 s+=qzHead(x,y-h,-Math.PI/2,QZ_GRAY,7)+qzHead(x+w,y,0,QZ_GRAY,7);
 s+=qzT(x+w/2,y+38,xlabel,'ts');
 s+=`<text class="ts" x="0" y="0" transform="translate(${x-38} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(ylabel)}</text>`;
 return s;
}
function qzPeakPlotSvg(x,y,w,h){
 const temps=[[3000,'#dc2626'],[4500,'#f97316'],[6000,'#2563eb']];
 let s=qzPlotFrame(x,y,w,h,'波长 λ / μm','相对强度（各曲线峰值归一）','三条曲线分别归一到自己的峰值，只用于比较峰的位置和曲线形状。');
 const X=lam=>x+(lam-.2)/(3-.2)*w,Y=v=>y-v*(h-18);
 for(const z of [.25,.5,.75,1])s+=qzLine(x,Y(z),x+w,Y(z),QZ_GRAY,.7,true,.35);
 for(const lam of [.5,1,1.5,2,2.5]){
  const xx=X(lam);s+=qzLine(xx,y,xx,y+5,QZ_GRAY,1)+qzT(xx,y+17,String(lam),'tiny');
 }
 for(const [ti,[T,col]] of temps.entries()){
  const pts=[];for(let i=0;i<=150;i++){const lam=(.2+2.8*i/150)*1e-6,v=qzPlanckNorm(lam,T);pts.push([X(.2+2.8*i/150),Y(Math.min(1.03,v))])}
  s+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" data-tip="${esc(T+' K 黑体辐射曲线；峰值归一为 1。')}"/>`;
  const lp=QZ_WIEN/T*1e6,xx=X(lp),ly=Y(1)-12-(ti===1?15:0);
  s+=qzLine(xx,Y(1),xx,Y(.12),col,1.7,true,.9)+qzT(xx,ly,T+' K','tiny','middle','峰值波长 λmax=b/T；温度越高，峰值越靠近短波一侧。');
 }
 s+=qzT(x+w-4,y-h+18,'温度升高：峰向左（短波）移动','th','end','这是铁块颜色由红转向黄白的原因之一。');
 s+=qzT(x+w-4,y-h+39,'峰值归一只为比较峰位；实际各波长强度都增加','ts','end','三条曲线分别归一化，纵轴不能用来比较不同温度下的强弱。');
 return s+'</g>';
}
function qzRayleighScaled(lam,T){
 const xm=4.9651142317,x=QZ_C2/(lam*T);
 return Math.pow(x,4)*(Math.exp(xm)-1)/Math.pow(xm,5);
}
function qzPlanckPeakNorm(lam,T){
 const xm=4.9651142317,x=QZ_C2/(lam*T);
 return Math.pow(x/xm,5)*(Math.exp(xm)-1)/(Math.exp(x)-1);
}
function qzComparePlotSvg(x,y,w,h,T=5000,showClassical=true,markPeak=true){
 const xmin=.2,xmax=3,ymin=-2,ymax=3;
 const X=lam=>x+(lam-xmin)/(xmax-xmin)*w;
 const Y=v=>{const lv=Math.max(ymin,Math.min(ymax,Math.log10(Math.max(1e-8,v))));return y-(lv-ymin)/(ymax-ymin)*h};
 let s=qzPlotFrame(x,y,w,h,'波长 λ / μm','相对强度（对数刻度）','纵轴是对数刻度；实验曲线峰值归一为 1，经典曲线按长波极限与它对齐，只比较曲线形状。');
 for(const z of [-2,-1,0,1,2,3]){
  const yy=y-(z-ymin)/(ymax-ymin)*h;
  s+=qzLine(x,yy,x+w,yy,QZ_GRAY,.7,true,z%1===0?.32:.18)+qzT(x-7,yy,'10'+['⁻²','⁻¹','⁰','¹','²','³'][z+2],'tiny','end');
 }
 for(const lam of [.5,1,1.5,2,2.5]){const xx=X(lam);s+=qzLine(xx,y,xx,y+5,QZ_GRAY,1)+qzT(xx,y+17,String(lam),'tiny')}
 const pathFor=fn=>{
  const parts=[];let cur=[];
  for(let i=0;i<=240;i++){
   const lum=xmin+(xmax-xmin)*i/240,lam=lum*1e-6,v=fn(lam),lv=Math.log10(Math.max(1e-12,v));
   if(Number.isFinite(lv)&&lv>=ymin&&lv<=ymax)cur.push([X(lum),Y(v)]);
   else if(cur.length){if(cur.length>1)parts.push(cur);cur=[]}
  }
  if(cur.length>1)parts.push(cur);
  return parts.map(pts=>`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`).join(' ');
 };
 const pr=lam=>qzPlanckPeakNorm(lam,T),rr=lam=>qzRayleighScaled(lam,T);
 if(showClassical)s+=`<path d="${pathFor(rr)}" fill="none" stroke="${QZ_PURPLE}" stroke-width="3" stroke-dasharray="8 6" data-tip="${esc('经典电磁理论（瑞利—金斯）曲线：在足够长波极限趋近实验；随波长变短持续增大，紫外端发散。本图只比较形状。')}"/>`;
 s+=`<path d="${pathFor(pr)}" fill="none" stroke="${QZ_ORANGE}" stroke-width="3.4" stroke-linecap="round" data-tip="${esc('实验与普朗克公式相符的黑体辐射曲线：短波端下降到零，中间有峰值。')}"/>`;
 if(markPeak){
  const lp=QZ_WIEN/T*1e6,xx=X(lp);
  s+=qzLine(xx,y,xx,y-h,QZ_GREEN,1.8,true,.9)+qzT(xx+4,y-h+14,'峰值','tiny','start','峰值波长满足 λmaxT=2.898×10⁻³ m·K。');
 }
 s+=`<rect x="${x+w-172}" y="${y-h+8}" width="166" height="48" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=qzLine(x+w-158,y-h+24,x+w-126,y-h+24,QZ_ORANGE,3)+qzT(x+w-118,y-h+24,'实验/普朗克','tiny','start');
 if(showClassical)s+=qzLine(x+w-158,y-h+43,x+w-126,y-h+43,QZ_PURPLE,3,true)+qzT(x+w-118,y-h+43,'经典理论','tiny','start');
 return s+'</g>';
}
function qzOneTempPlotSvg(x,y,w,h,T=3000){
 const xmin=.2,xmax=3;
 const X=lam=>x+(lam-xmin)/(xmax-xmin)*w,Y=v=>y-v*(h-16);
 let s=qzPlotFrame(x,y,w,h,'波长 λ / μm','相对强度（峰值归一）','同一温度的两条黑体辐射曲线完全重合。');
 for(const z of [.25,.5,.75,1])s+=qzLine(x,Y(z),x+w,Y(z),QZ_GRAY,.7,true,.3);
 for(const lam of [.5,1,1.5,2,2.5]){const xx=X(lam);s+=qzLine(xx,y,xx,y+5,QZ_GRAY,1)+qzT(xx,y+17,String(lam),'tiny')}
 const pts=[];for(let i=0;i<=150;i++){const lum=xmin+(xmax-xmin)*i/150,v=qzPlanckPeakNorm(lum*1e-6,T);pts.push([X(lum),Y(Math.min(1.03,v))])}
 const d=`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
 s+=`<path d="${d}" fill="none" stroke="${QZ_CYAN}" stroke-width="6" opacity=".36" stroke-linecap="round" data-tip="${esc('第一个黑体的辐射曲线。')}"/><path d="${d}" fill="none" stroke="${QZ_ORANGE}" stroke-width="2.8" stroke-linecap="round" data-tip="${esc('第二个黑体的辐射曲线；温度相同，所以与前一条重合。')}"/>`;
 const lp=QZ_WIEN/T*1e6,xx=X(lp);
 s+=qzLine(xx,Y(1),xx,Y(.1),QZ_GREEN,1.8,true,.9)+qzT(xx+5,Y(1)-12,'同一峰值','tiny','start','黑体辐射按波长的分布只与温度有关。');
 s+=qzT(x+w-4,y-h+17,'两条曲线重合','th','end','形状不同但温度相同的黑体，辐射按波长分布相同。');
 return s+'</g>';
}
function qzThermalSvg(cx,cy,T,compact=false,label=''){
 const col=qzHeatColor(T),scale=compact?.75:1;
 let s=`<g data-tip="${esc('铁块颜色只是温度升高时热辐射成分变化的定性示意。')}">`;
 s+=`<ellipse cx="${cx}" cy="${cy+42*scale}" rx="${78*scale}" ry="${16*scale}" fill="${col}" opacity=".18"/>`;
 s+=`<rect x="${cx-70*scale}" y="${cy-25*scale}" width="${140*scale}" height="${55*scale}" rx="16" fill="${col}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<rect x="${cx-51*scale}" y="${cy-15*scale}" width="${102*scale}" height="13" rx="7" fill="rgba(255,255,255,.18)"/>`;
 for(let k=0;k<4;k++){
  const xx=cx-54*scale+k*36*scale,ph=(k*.7+T/900)%2;
  s+=`<path d="${qzWavePath(xx,cy-50*scale,28*scale,7*scale,1.2,ph)}" fill="none" stroke="${k<2?QZ_ORANGE:QZ_YELLOW}" stroke-width="2.3" opacity=".78"/>`;
 }
 s+=qzT(cx,cy+67*scale,label||'发热物体','th','middle','温度越高，热辐射中短波成分越强。');
 return s+'</g>';
}
function qzStairsSvg(x,y,w,h,levels=5,continuous=false,active=0){
 let s='';
 if(continuous){
  s+=qzLine(x,y,x+w,y,QZ_GRAY,1.5)+qzLine(x,y,x,y-h,QZ_GRAY,1.5);
  s+=`<path d="M${x} ${y} C${x+w*.3} ${y-h*.15} ${x+w*.55} ${y-h*.65} ${x+w} ${y-h}" fill="none" stroke="${QZ_BLUE}" stroke-width="4" stroke-linecap="round" data-tip="${esc('宏观单摆的能量可以连续减小，这条平滑曲线只表示连续变化。')}"/>`;
  s+=qzT(x+w/2,y+24,'能量连续变化','th');
 }else{
  s+=qzLine(x,y,x+w,y,QZ_GRAY,1.5)+qzLine(x,y,x,y-h,QZ_GRAY,1.5);
  for(let n=1;n<=levels;n++){
   const yy=y-h*n/(levels+.4),on=n===active;
   s+=qzLine(x+14,yy,x+w-14,yy,on?QZ_ORANGE:QZ_PURPLE,on?5:3,false,on?1:.72,'微观振子的能量只能是 ε 的整数倍。');
   s+=qzT(x+4,yy,n+'ε','tiny','end');
  }
  if(active>=1&&active<=levels)s+=`<circle cx="${x+w-40}" cy="${y-h*active/(levels+.4)}" r="8" fill="${QZ_ORANGE}" data-tip="${esc('当前强调的能量值是 '+active+'ε。')}"/>`;
  s+=qzT(x+w/2,y+24,'能量分立：ε、2ε、3ε……','th');
 }
 return s;
}
function qzLevelsSvg(cx,cy,opts={}){
 const w=opts.w||390,gap=opts.gap||58,levels=opts.levels||['E₁','E₂','E₃','E₄'];
 const x0=cx-w/2,x1=cx+w/2;
 let s='';
 for(let i=0;i<levels.length;i++){
  const yy=qzLevelY(cx,cy,i+1);
  const col=i===0?QZ_GREEN:i===1?QZ_CYAN:i===2?QZ_BLUE:QZ_PURPLE;
  s+=qzLine(x0,yy,x1,yy,col,4,false,.9,'原子只能处在这些分立的能量状态。');
  s+=qzT(x0-10,yy,levels[i],'th','end');
 }
 return s;
}
function qzLevelY(cx,cy,n){
 const gap=58;return cy+(n===1?0:n===2?-gap:n===3?-gap*1.78:-gap*1.78-gap*.62);
}
function qzSpectrumLines(x,y){
 const cols=[['#dc2626',0],['#22c55e',1],['#2563eb',2],['#7c3aed',3]];
 let s=`<rect x="${x}" y="${y}" width="180" height="48" rx="8" fill="#0f172a" data-tip="${esc('原子发射光谱只有一些分立的亮线；示意图不代表某一种元素的真实波长位置。')}"/>`;
 for(const [c,i] of cols)s+=qzLine(x+35+i*34,y+7,x+35+i*34,y+41,c,5,false,.95);
 s+=qzT(x+90,y+64,'分立亮线（示意）','ts');
 return s;
}

chapter('1 · 热辐射与黑体');
step(13,'把铁块投进火炉，刚开始它只是发热；温度继续升高，铁块会慢慢变红，颜色依次呈现暗红、赤红、橘红，直至黄白色。颜色变化背后，是热辐射中不同波长成分的比例在变化。',(S,u)=>{
 qzWipe(S,u);
 const T=900+5100*E(seg(u,.18,.82));
 add(S,seg(u,.05,.18),'iron1',qzSvg(qzThermalSvg(340,260,T,false,'铁块：温度升高'),'铁块颜色是定性示意。'));
 add(S,seg(u,.16,.32),'dark1',qzText(112,135,'低温：主要辐射长波','tm','室温附近的热辐射主要成分是波长较长的电磁波，不能引起视觉。'));
 add(S,seg(u,.38,.55),'hot1',qzText(548,135,'升温：短波成分增强','tm','温度升高时，波长较短的成分越来越强。'));
 add(S,seg(u,.5,.68),'arr1',qzArrow(163,145,260,176,QZ_ORANGE,'','短波成分随温度升高而增强。',0,0,3));
 add(S,seg(u,.5,.68),'arr1b',qzArrow(516,145,421,176,QZ_ORANGE,'','短波成分随温度升高而增强。',0,0,3));
 add(S,seg(u,.66,.86),'q1',qzCard(340,430,590,82,['为什么颜色会从暗红转向黄白？','要回答它，先看“热辐射按波长怎样分布”'],'这是本节开头的问题。'));
});
step(13,'我们周围的一切物体都在辐射电磁波，这种辐射与物体温度有关，所以叫作热辐射。大量实验表明：辐射强度按波长的分布随温度不同而不同；温度升高时，各个波长的辐射强度都增加，短波成分也更强。',(S,u)=>{
 qzWipe(S,u);
 add(S,seg(u,.05,.18),'objs2',qzSvg(
  qzThermalSvg(150,175,900,true,'低温物体')+qzThermalSvg(340,175,2600,true,'高温物体')+qzThermalSvg(530,175,5000,true,'更高温物体'),
  '三个温度不同的物体都向外辐射电磁波。'));
 add(S,seg(u,.2,.36),'rad2a',qzArrow(150,122,150,76,QZ_ORANGE,'热辐射','一切物体都在辐射电磁波；图中波纹表示辐射，不表示声波。',-12,-8,3));
 add(S,seg(u,.2,.36),'rad2b',qzArrow(340,122,340,76,QZ_ORANGE,'','温度越高，短波成分越强。',0,0,3));
 add(S,seg(u,.2,.36),'rad2c',qzArrow(530,122,530,76,QZ_ORANGE,'','温度越高，短波成分越强。',0,0,3));
 add(S,seg(u,.46,.7),'curve2',qzSvg(qzPeakPlotSvg(105,438,470,165),'三条黑体辐射曲线分别归一化，只用于比较峰的位置。'));
 add(S,seg(u,.72,.94),'note2',qzText(340,511,'温度升高：短波成分增强，峰值向较短波长移动','th','图中横轴向右是波长变长，所以峰值向左就是向短波移动。'));
});
step(13,'物体表面还会吸收和反射外界射来的电磁波。如果某种物体能够完全吸收入射的各种波长的电磁波而不发生反射，这种物体就叫作黑体。黑体不反射，却可以向外辐射。',(S,u)=>{
 qzWipe(S,u);
 const glow=seg(u,.52,.82);
 add(S,seg(u,.06,.2),'bb3body',qzSvg(`<circle cx="340" cy="250" r="70" fill="#111827" stroke="var(--border-strong)" stroke-width="2" data-tip="${esc('黑色圆面只表示黑体模型：它吸收各种入射波长而不反射。')}"/><circle cx="340" cy="250" r="${70+22*glow}" fill="none" stroke="${QZ_ORANGE}" stroke-width="${3+5*glow}" opacity="${.14+.38*glow}"/>`,'黑体虽然不反射，却能向外辐射电磁波。'));
 const cols=[QZ_RED,QZ_YELLOW,QZ_GREEN,QZ_BLUE,QZ_PURPLE];
 for(let i=0;i<5;i++){
  const yy=160+i*34;
  add(S,seg(u,.16+i*.025,.38),'in3'+i,qzArrow(95,yy,252,232+i*8,cols[i],'', '不同颜色的箭头表示不同波长的入射电磁波。',0,0,3.2));
 }
 add(S,seg(u,.36,.52),'noref3',qzSvg(`${qzLine(450,178,505,222,QZ_GRAY,3,true,.8)}${qzLine(452,222,503,176,QZ_RED,5,false,.95)}${qzT(515,200,'没有反射','th','start','黑体完全吸收入射的各种波长电磁波而不反射。')}`));
 add(S,seg(u,.52,.72),'out3',qzSvg(`<path d="${qzWavePath(415,282,120,15,3,.4)}" fill="none" stroke="${QZ_ORANGE}" stroke-width="3.4" data-tip="${esc('黑体自身向外辐射电磁波。')}"/>${qzArrowSvg(420,282,535,282,QZ_ORANGE,3)}${qzT(535,304,'向外辐射','th','end','黑体不反射，但可以向外辐射。')}`));
 add(S,seg(u,.74,.92),'def3',qzCard(340,437,590,78,['黑体 ≠ “看起来黑的物体”','关键：完全吸收入射的各种波长电磁波，且不反射'],'这是判断黑体的定义，不是按外观颜色判断。'));
});

chapter('2 · 黑体辐射曲线与经典困难');
step(13,'黑体虽然不反射电磁波，却可以向外辐射电磁波。黑体辐射电磁波的强度按波长的分布只与它的温度有关，所以黑体成为研究热辐射规律的理想对象。',(S,u)=>{
 qzWipe(S,u);
 add(S,seg(u,.06,.22),'same4a',qzSvg(`<circle cx="170" cy="140" r="45" fill="#111827" stroke="var(--border-strong)"/><rect x="463" y="95" width="90" height="90" rx="14" fill="#111827" stroke="var(--border-strong)"/>${qzT(170,207,'球形黑体','th')}${qzT(508,207,'方形黑体','th')}`,'形状不同只是示意；同为黑体、温度相同，辐射按波长分布相同。'));
 add(S,seg(u,.2,.38),'same4t',qzText(340,65,'同一温度 T','th','温度相同是本步比较的控制条件。'));
 add(S,seg(u,.34,.52),'arr4',qzArrow(220,140,450,140,QZ_GREEN,'同样温度','黑体辐射分布只由温度决定，不由形状或材料细节决定。',-8,-17,3.4));
 const mini=qzOneTempPlotSvg(105,400,470,165,3000);
 add(S,seg(u,.52,.74),'curve4',qzSvg(mini,'两条相同温度的黑体辐射曲线重叠，表明分布只与温度有关。'));
 add(S,seg(u,.76,.94),'why4',qzCard(340,494,590,50,['黑体是理想化模型：它把“自身热辐射”与“表面反射”清楚分开'],'研究黑体辐射能排除反射光造成的干扰。'));
});
step(13,'实验测出的黑体辐射曲线有两个关键特征：温度一定时，中间某一波长附近辐射最强；温度升高时，峰值向短波方向移动。这正解释了铁块升温时颜色的变化。',(S,u)=>{
 qzWipe(S,u);
 const T=3400+2300*E(seg(u,.16,.7));
 add(S,seg(u,.05,.2),'plot5',qzSvg(qzComparePlotSvg(92,391,500,300,T,false,true),'橙色曲线是实验黑体辐射曲线；纵轴为对数刻度。'));
 const lp=QZ_WIEN/T*1e6;
 add(S,seg(u,.22,.42),'lab5',qzText(610,105,'峰值向短波移动','th','温度升高时峰值波长变短；图中向右是波长变长。'));
 add(S,seg(u,.48,.66),'temp5',qzCard(340,470,590,58,['当前示意温度：'+Math.round(T)+' K，λmax≈'+lp.toFixed(2)+' μm','横轴向右是长波；升温时峰向左移动'],'维恩位移定律用于说明峰的位置，必修三教材不要求计算。'));
 add(S,seg(u,.76,.94),'iron5',qzText(340,510,'所以铁块升温后，可见部分先从红光变强，再逐渐包含更多短波成分','tm','颜色是多种波长共同作用的结果，不是单一波长。'));
});
step(13,'物体中不停运动的带电微粒会产生电磁辐射。人们自然想用热学和经典电磁理论解释黑体辐射，但理论曲线在短波紫外端不断增大，和实验严重不符；这就是经典理论遇到的“紫外灾难”。',(S,u)=>{
 qzWipe(S,u);
 const expose=E(seg(u,.18,.48));
 add(S,seg(u,.05,.18),'plot6',qzSvg(qzComparePlotSvg(90,382,510,310,5000,true,true),'紫色虚线是经典理论，橙色实线是实验；纵轴是对数刻度。'));
 add(S,seg(u,.24,.42),'uv6',qzSvg(`${qzLine(126,362,126,105,QZ_PURPLE,4,true,.9)}${qzT(116,91,'紫外端','th','start','波长很短的区域在图左端。')}`,'经典曲线在短波端持续上升并超出画布。'));
 add(S,seg(u,.42,.6),'cross6',qzSvg(`${qzLine(143,116,183,156,QZ_RED,6)}${qzLine(143,156,183,116,QZ_RED,6)}${qzT(224,137,'实验不这样！','th','start','实验曲线在短波端下降，而经典理论曲线发散。')}`));
 add(S,seg(u,.62,.84),'crisis6',qzCard(340,458,590,74,['经典电磁理论：足够长波极限才趋近实验','短波端却预言辐射强度无限增大——“紫外灾难”'],'“灾难”指理论与实验的根本冲突，不是现实中的紫外线真的无限强。'));
 add(S,seg(u,.86,1),'need6',qzText(340,511,'要得到同实验相符的公式，必须改变对能量连续性的传统认识','th','这是普朗克提出能量子假设的背景。'));
});

chapter('3 · 普朗克的能量子');
step(13,'1900 年底，普朗克提出大胆假设：振动着的带电微粒的能量只能是某一最小能量值 ε 的整数倍，可能是 ε、2ε、3ε……这个不可再分的最小能量值 ε 叫作能量子。',(S,u)=>{
 qzWipe(S,u);
 const active=1+Math.floor(E(seg(u,.28,.78))*3.999);
 add(S,seg(u,.06,.22),'osc7',qzSvg(`<line x1="150" y1="140" x2="150" y2="310" stroke="${QZ_GRAY}" stroke-width="4"/><circle cx="${150+34*Math.sin(u*Math.PI*6)}" cy="310" r="18" fill="${QZ_ORANGE}" stroke="var(--border-strong)" data-tip="${esc('振动带电微粒的简化示意。')}"/>${qzT(158,348,'振动带电微粒','th')}`));
 add(S,seg(u,.2,.42),'stair7',qzSvg(qzStairsSvg(250,330,340,210,5,false,active),'能量只能取 ε 的整数倍，不能取两级之间的任意值。'));
 add(S,seg(u,.48,.68),'forbid7',qzSvg(`${qzLine(284,262,556,262,QZ_RED,3,true,.8)}${qzLine(284,262,556,262,QZ_RED,0)}${qzLine(385,242,455,282,QZ_RED,5)}${qzLine(385,282,455,242,QZ_RED,5)}${qzT(420,226,'不能有 1.5ε','th','middle','能量不是连续取值的。')}`));
 add(S,seg(u,.7,.9),'def7',qzCard(340,443,590,76,['能量子 ε：不可再分的最小能量值','振子能量 = nε，n = 1、2、3……'],'这是普朗克为解释黑体辐射而提出的假设。'));
});
step(13,'能量子的大小为 ε=hν。ν 是电磁波的频率，h 是普朗克常量，h=6.62607015×10⁻³⁴ J·s。频率越高，一个能量子携带的能量越大。',(S,u)=>{
 qzWipe(S,u);
 const hi=E(seg(u,.34,.72));
 add(S,seg(u,.06,.2),'low8',qzSvg(`<path d="${qzWavePath(80,165,190,28,2.1,0)}" fill="none" stroke="${QZ_BLUE}" stroke-width="3.5" data-tip="${esc('较低频率的波，波形稀疏只是频率高低的示意。')}"/>${qzT(175,218,'较低频率 ν','th')}`));
 add(S,seg(u,.18,.35),'high8',qzSvg(`<path d="${qzWavePath(410,165,190,28,4.4,0)}" fill="none" stroke="${QZ_PURPLE}" stroke-width="3.5" data-tip="${esc('较高频率的波，波形密集只是频率高低的示意。')}"/>${qzT(505,218,'较高频率 ν','th')}`));
 add(S,seg(u,.32,.5),'eps8a',qzCard(175,292,210,66,['能量子','ε = hν','较小'],'频率低时，hν 较小。'));
 add(S,seg(u,.46,.64),'eps8b',qzCard(505,292,210,66,['能量子','ε = hν','较大'],'频率高时，hν 较大。'));
 add(S,seg(u,.64,.84),'h8',qzCard(340,405,590,86,['普朗克常量','h = 6.62607015×10⁻³⁴ J·s','ε = hν'],'教材给出的常量值；在微观世界研究中频率常用希腊字母 ν 表示。'));
 add(S,seg(u,.86,1),'unit8',qzText(340,507,'例如 ν=5.00×10¹⁴ Hz 时，ε≈3.31×10⁻¹⁹ J','tm','由 ε=hν 直接计算。'));
});
step(13,'能量子的观点和宏观经验很不同。宏观单摆受阻力作用时，能量可以连续减小；普朗克却说微观粒子的能量是量子化的，也就是不连续、分立的。',(S,u)=>{
 qzWipe(S,u);
 add(S,seg(u,.06,.22),'pend9',qzSvg(`${qzLine(170,118,140,230,QZ_GRAY,3)}<circle cx="140" cy="230" r="20" fill="${QZ_BLUE}" stroke="var(--border-strong)"/>${qzT(170,278,'宏观单摆','th')}`));
 add(S,seg(u,.2,.38),'cont9',qzSvg(qzStairsSvg(70,402,210,105,5,true),'平滑曲线只表示宏观单摆能量可以连续减小。'));
 add(S,seg(u,.34,.52),'vs9',qzText(340,236,'对比','th','左边连续，右边分立。'));
 add(S,seg(u,.38,.58),'stair9',qzSvg(qzStairsSvg(410,402,210,150,4,false,3),'微观振子的能量只能取分立值。'));
 add(S,seg(u,.56,.76),'word9',qzCard(505,190,210,72,['微观振子','能量量子化','不连续（分立）'],'这是普朗克假设与经典观念的根本不同。'));
 add(S,seg(u,.76,.94),'bridge9',qzCard(340,475,590,62,['正是这个“反常”的假设，使黑体辐射公式与实验符合得非常好'],'普朗克本人也曾犹豫，因为它是经典物理观念的一次突破。'));
});

chapter('4 · 光子与原子能级');
step(13,'爱因斯坦认识到普朗克假设的意义，并进一步推广：电磁场本身就是不连续的，光由一个个不可分割的能量子组成。频率为 ν 的光，其一个光子能量为 hν；这些能量子后来叫作光子。',(S,u)=>{
 qzWipe(S,u);
 const shift=90*seg(u,.2,.82);
 add(S,seg(u,.06,.2),'beam10',qzSvg(`<path d="${qzWavePath(72,232,536,30,5.2,0)}" fill="none" stroke="${QZ_CYAN}" stroke-width="2.4" opacity=".5" data-tip="${esc('波形表示光是电磁波；粒子点表示光子，两种图像在中学层面只作概念示意。')}"/>`,'光既有电磁波图景，也有光子图景；本节只引入光子能量。'));
 for(let i=0;i<7;i++)add(S,seg(u,.18+i*.025,.48),'ph10'+i,qzSvg(`<circle cx="${90+i*72+shift}" cy="232" r="10" fill="${QZ_ORANGE}" stroke="var(--border-strong)" data-tip="${esc('一个圆点表示一个光子；间距和大小只是示意。')}"/>`,'光由一个个不可分割的能量子组成。'));
 add(S,seg(u,.5,.68),'ep10',qzCard(340,344,430,72,['一个光子的能量','E = hν','频率 ν 越高，单个光子能量越大'],'光的强弱还涉及光子数目，不要把“光强”与“单个光子能量”混为一谈。'));
 add(S,seg(u,.7,.9),'name10',qzCard(340,449,590,66,['这些不可分割的能量子后来叫作光子（photon）','电磁场本身就是不连续的'],'这是爱因斯坦对普朗克能量子假设的推广。'));
});
step(13,'微观世界中能量取分立值的观念也适用于原子系统：原子的能量是量子化的，这些量子化的能量值叫作能级。通常情况下，原子处在能量最低、最稳定的状态。',(S,u)=>{
 qzWipe(S,u);
 add(S,seg(u,.06,.2),'atom10b',qzSvg(`<circle cx="585" cy="105" r="13" fill="${QZ_ORANGE}"/><circle cx="585" cy="105" r="45" fill="none" stroke="${QZ_GRAY}" stroke-width="1.5" opacity=".5" data-tip="${esc('原子结构图案只是提示“原子系统”，不是本节要学习的核式模型细节。')}"/>${qzT(585,166,'原子系统示意','ts','middle','圆形只表示原子系统，不表示电子轨道。')}`,'原子图仅作系统提示。'));
 add(S,seg(u,.2,.42),'levels11',qzSvg(qzLevelsSvg(340,390,{w:400}),'横线表示原子允许具有的分立能量，越靠上能量越高。'));
 add(S,seg(u,.44,.62),'ground11',qzSvg(`<circle cx="340" cy="390" r="9" fill="${QZ_GREEN}" data-tip="${esc('通常情况下，原子处在能量最低的状态。')}"/>${qzT(382,414,'能量最低，最稳定','th','start','最低能级也叫基态；本页只使用教材层面的定性说法。')}`));
 add(S,seg(u,.62,.82),'up11',qzSvg(`${qzArrowSvg(250,390,250,286,QZ_PURPLE,3.5)}${qzT(230,302,'受撞击可跃迁','tm','end','气体放电管中的原子受到高速电子撞击，可能跃迁到较高能量状态。')}${qzT(230,322,'到高能级','tm','end','高能态不稳定，之后会向低能级跃迁。')}`));
 add(S,seg(u,.78,.94),'def11',qzCard(340,486,590,52,['量子化的能量值叫作能级；能级之间不允许取任意中间值'],'这是把“能量分立”应用到原子系统。'));
});
step(13,'处在较高能级的原子不稳定，会自发向较低能级跃迁并放出光子；反过来，原子吸收恰当能量的光子也可以向上跃迁。光子的能量等于前后两个能级之差，所以原子的发射光谱只有分立的亮线。',(S,u)=>{
 qzWipe(S,u);
 const down=E(seg(u,.22,.48)),up=E(seg(u,.52,.72));
 const y3e=qzLevelY(245,360,3),y2e=qzLevelY(245,360,2),y1a=qzLevelY(435,360,1),y3a=qzLevelY(435,360,3);
 const ye=y3e+(y2e-y3e)*down,yi=y1a+(y3a-y1a)*up;
 add(S,seg(u,.05,.2),'lv12',qzSvg(qzLevelsSvg(340,360,{w:390}),'横线是能级，箭头表示跃迁。'));
 add(S,seg(u,.18,.42),'emit12',qzSvg(`${qzArrowSvg(245,qzLevelY(245,360,3),245,qzLevelY(245,360,2),QZ_ORANGE,4)}<circle cx="245" cy="${ye}" r="7" fill="${QZ_ORANGE}"/>${qzArrowSvg(258,318,346,318,QZ_ORANGE,3)}${qzT(350,296,'放出光子','th','start','高能级向低能级跃迁时放出光子。')}`,'跃迁放出的光子能量等于两个能级之差。'));
 add(S,seg(u,.5,.72),'abs12',qzSvg(`${qzArrowSvg(435,qzLevelY(435,360,1),435,qzLevelY(435,360,3),QZ_PURPLE,4)}<circle cx="435" cy="${yi}" r="7" fill="${QZ_PURPLE}"/>${qzT(448,324,'吸收光子','th','start','低能级向高能级跃迁时需要吸收能量。')}`,'吸收光子的能量也要恰好等于能级差。'));
 add(S,seg(u,.68,.84),'spec12',qzSvg(qzSpectrumLines(62,125),'分立亮线是原子能级分立的证据之一。'));
 add(S,seg(u,.76,.94),'sum12',qzCard(340,486,590,54,['能级分立 → 跃迁能量分立 → 光子能量分立 → 光谱线分立'],'本页只作必修三层面的定性介绍，不展开量子力学。'));
});
step(13,'回顾本节：热辐射和黑体辐射实验暴露了经典理论的困难；普朗克用能量子 ε=hν 解释黑体辐射，爱因斯坦提出光子，原子能级也体现能量分立。量子力学后来成为描述微观世界的重要理论。',(S,u)=>{
 qzWipe(S,u);
 add(S,seg(u,.06,.2),'sum13a',qzCard(170,145,270,96,['① 热辐射与黑体','一切物体都有热辐射','黑体：完全吸收、不反射'],'黑体自身仍会辐射。'));
 add(S,seg(u,.17,.32),'sum13b',qzCard(510,145,270,96,['② 经典困难','短波端理论发散','与黑体辐射实验不符'],'这就是“紫外灾难”。'));
 add(S,seg(u,.31,.47),'sum13c',qzCard(170,306,270,100,['③ 能量子','ε = hν','h=6.62607015×10⁻³⁴ J·s'],'振动带电微粒的能量只能是 ε 的整数倍。'));
 add(S,seg(u,.43,.6),'sum13d',qzCard(510,306,270,100,['④ 光子与能级','光子能量 hν','跃迁能量等于能级差'],'原子发射光谱呈分立亮线。'));
 add(S,seg(u,.62,.84),'future13',qzCard(340,448,590,68,['量子力学建立后，能够描述微观粒子的运动规律','核能、激光、计算机和智能手机等现代技术都离不开它'],'这是教材本节最后的科学意义说明。'));
 add(S,seg(u,.84,1),'go13',qzText(340,511,'接下来在实验台亲自改变温度、频率和跃迁能级','th','重点观察峰值移动、hν 的数量级和跃迁能量。'));
});

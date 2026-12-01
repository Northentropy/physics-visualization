/* 电学元件包：电池、电阻、电表。依赖 core-pre.js 的 esc/clamp，注册进 DRAWERS（registerType 在 core-post.js 定义，运行时再解析，顺序安全）。 */

const battery=(x,y,tip,lead=21)=>({type:'battery',x,y,w:48,h:74,tip,lead});
const resistor=(x,y,vertical,label,tip)=>({type:'resistor',x,y,w:vertical?44:76,h:vertical?76:44,vertical,label,tip});
const meter=(x,y,label,tip)=>({type:'meter',x,y,w:42,h:42,label,tip});

registerType('battery',(it,T,o,tp)=>`<g${o}${tp}><line class="battery-lead" x1="${it.x}" y1="${it.y-14-it.lead}" x2="${it.x}" y2="${it.y-14}"/><line class="battery-lead" x1="${it.x}" y1="${it.y+14}" x2="${it.x}" y2="${it.y+14+it.lead}"/><line class="battery-plate" x1="${it.x-18}" y1="${it.y-14}" x2="${it.x+18}" y2="${it.y-14}"/><line class="battery-plate" x1="${it.x-10}" y1="${it.y+14}" x2="${it.x+10}" y2="${it.y+14}" opacity=".7"/></g>`,{centered:true});

registerType('resistor',(it,T,o,tp)=>{let pts;if(it.vertical){const x=it.x,y0=it.y-36,y1=it.y+36;pts=[[x,y0],[x,y0+10],[x-11,y0+18],[x+11,y0+30],[x-11,y0+42],[x+11,y0+54],[x,y0+62],[x,y1]]}else{const y=it.y,x0=it.x-36,x1=it.x+36;pts=[[x0,y],[x0+10,y],[x0+18,y-11],[x0+30,y+11],[x0+42,y-11],[x0+54,y+11],[x0+62,y],[x1,y]]}return`<g${o}${tp}><polyline class="res-line" points="${pts.map(q=>q.join(',')).join(' ')}"/>${T(it.x+(it.vertical?28:0),it.y+(it.vertical?0:28),it.label,'tm')}</g>`},{centered:true});

registerType('meter',(it,T,o,tp)=>`<g${o}${tp}><circle class="meter" cx="${it.x}" cy="${it.y}" r="20"/>${T(it.x,it.y,it.label,'th')}</g>`,{centered:true});

/* ---------- 实验台电学元件 ---------- */
function xBattery(x,y){return`<g data-tip="电池在两极之间形成电压。这里使用理想电源，输出电压保持为所选值。"><line class="battery-lead" x1="${x}" y1="${y-35}" x2="${x}" y2="${y-14}"/><line class="battery-lead" x1="${x}" y1="${y+14}" x2="${x}" y2="${y+35}"/><line class="battery-plate" x1="${x-18}" y1="${y-14}" x2="${x+18}" y2="${y-14}"/><line class="battery-plate" x1="${x-10}" y1="${y+14}" x2="${x+10}" y2="${y+14}" opacity=".7"/><text class="th" x="${x-34}" y="${y-14}" text-anchor="middle" dominant-baseline="central">+</text><text class="th" x="${x-34}" y="${y+14}" text-anchor="middle" dominant-baseline="central">−</text></g>`}
function xResistor(x,y,vertical,label,value,vdrop,current){let pts;if(vertical){const y0=y-36,y1=y+36;pts=[[x,y0],[x,y0+10],[x-11,y0+18],[x+11,y0+30],[x-11,y0+42],[x+11,y0+54],[x,y0+62],[x,y1]]}else{const x0=x-36,x1=x+36;pts=[[x0,y],[x0+10,y],[x0+18,y-11],[x0+30,y+11],[x0+42,y-11],[x0+54,y+11],[x0+62,y],[x1,y]]}return`<g data-tip="${esc(`${label} = ${xf(value)} Ω。通过它的电流是 ${xf(current)} A，两端电压是 ${xf(vdrop)} V。`)}"><polyline class="res-line" points="${pts.map(q=>q.join(',')).join(' ')}"/>${xText(x+(vertical?36:0),y+(vertical?0:24),`${label} ${xf(value)}Ω`,'tm')}${xText(x+(vertical?36:0),y+(vertical?22:43),`${xf(current)}A · ${xf(vdrop)}V`,'ts')}</g>`}
function xMeter(x,y,value){return`<g data-tip="电流表读数。单位是安培。"><circle class="meter" cx="${x}" cy="${y}" r="19"/>${xText(x,y,'A','th')}${xText(x,y+31,fmt(value,'A'),'ts')}</g>`}
function wire(points,tipText='导线。这里忽略导线电阻。'){return`<polyline class="wire" points="${points.map(q=>q.join(',')).join(' ')}" data-tip="${esc(tipText)}"/>`}

/* ---------- 静电场通用导览元件：电场线、矢量箭头、电荷、说明卡 ---------- */
function fieldArrowHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('fieldLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}`;
 if(it.arrow)for(const p of it.lines){
  if(p.length<2)continue;
  const k=Math.max(0,Math.min(p.length-2,Math.floor((p.length-1)*(it.arrowAt??.55))));
  const a=p[k],b=p[k+1],x=a[0]+(b[0]-a[0])*.55,y=a[1]+(b[1]-a[1])*.55;
  s+=fieldArrowHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
 }
 return s+'</g>';
});
registerType('vectorArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':fieldArrowHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,8)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('chargeBall',(it,T,o,tp)=>{
 const fill=it.q<0?'#2563eb':it.q>0?'#dc2626':it.fill||'#64748b';
 const sign=it.q<0?'−':it.q>0?'+':'';
 return `<g${o}${tp}>${it.halo?`<circle cx="${it.x}" cy="${it.y}" r="${it.r*2.1}" fill="${fill}" opacity=".11"/><circle cx="${it.x}" cy="${it.y}" r="${it.r*1.5}" fill="${fill}" opacity=".13"/>`:''}<circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${sign?`<text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="white">${sign}</text>`:''}${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+18,it.label,it.lc||'ts'):''}</g>`;
},{centered:true});
registerType('infoCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?(it.firstClass||'th'):'tm')).join('')}</g>`;
});
registerType('plateBlock',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??5}" fill="${it.fill}" stroke="var(--border-strong)"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,'tm'):''}</g>`);

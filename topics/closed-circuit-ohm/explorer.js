/* 闭合电路的欧姆定律 · 交互实验台 */
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
let ccoMode='normal',ccoChart='ui';
const CCO_CUR='#7c3aed',CCO_OUT='#2563eb',CCO_IN='#d97706',CCO_EN='#059669',CCO_WARN='#dc2626',CCO_GRAY='#64748b',CCO_LINE='#0891b2';
const ccoTxt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
function ccoLine(x1,y1,x2,y2,color,width=1.5,tip='',dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''} data-tip="${esc(tip)}"/>`}
function ccoPoly(points,color,width=1.5,tip='',dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''} data-tip="${esc(tip)}"/>`}
function ccoArrow(x1,y1,x2,y2,color,tip='',width=3){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-9*ux,by=y2-9*uy;return`<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${x2-13*ux+5*px} ${y2-13*uy+5*py} L${x2-13*ux-5*px} ${y2-13*uy-5*py} Z" fill="${color}"/></g>`}
function ccoRect(x,y,w,h,fill,tip='',rx=8,op=1,extra=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" ${extra} data-tip="${esc(tip)}"/>`}
function ccoCircle(x,y,r,fill,tip='',op=1,extra=''){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" ${extra} data-tip="${esc(tip)}"/>`}
function ccoBatteryX(x,y){return`<g data-tip="真实电源等效为理想电源与内阻串联。这里画出理想电源部分；上方长极板是正极，下方短极板是负极。"><line class="battery-lead" x1="${x}" y1="${y-35}" x2="${x}" y2="${y-14}"/><line class="battery-lead" x1="${x}" y1="${y+14}" x2="${x}" y2="${y+35}"/><line class="battery-plate" x1="${x-18}" y1="${y-14}" x2="${x+18}" y2="${y-14}"/><line class="battery-plate" x1="${x-10}" y1="${y+14}" x2="${x+10}" y2="${y+14}" opacity=".7"/>${ccoTxt(x-34,y-14,'+','th','middle','电源正极。')}${ccoTxt(x-34,y+14,'−','th','middle','电源负极。')}</g>`}
function ccoResX(x,y,vertical,label,value,vdrop,current,color=CCO_OUT){let pts;if(vertical){const y0=y-36,y1=y+36;pts=[[x,y0],[x,y0+10],[x-11,y0+18],[x+11,y0+30],[x-11,y0+42],[x+11,y0+54],[x,y0+62],[x,y1]]}else{const x0=x-36,x1=x+36;pts=[[x0,y],[x0+10,y],[x0+18,y-11],[x0+30,y+11],[x0+42,y-11],[x0+54,y+11],[x0+62,y],[x1,y]]}return`<g data-tip="${esc(`${label} = ${xf(value)} Ω。通过它的电流是 ${xf(current)} A，两端电势降落是 ${xf(vdrop)} V。`)}"><polyline class="res-line" points="${pts.map(q=>q.join(',')).join(' ')}" stroke="${color}"/>${ccoTxt(x+(vertical?36:0),y+(vertical?0:24),`${label} ${xf(value)}Ω`,'tm')}${ccoTxt(x+(vertical?36:0),y+(vertical?22:43),`${xf(current)}A · ${xf(vdrop)}V`,'ts')}</g>`}
function ccoVals(){
 const E=+$('ccoE').value,r=+$('ccoRin').value,R=+$('ccoRout').value;
 let I=0,U=E,effR=R,state='正常通路';
 if(ccoMode==='normal'){I=E/(R+r);U=I*R}
 else if(ccoMode==='open'){I=0;U=E;effR=Infinity;state='断路'}
 else{I=E/r;U=0;effR=0;state='短路'}
 const Ur=I*r,pout=I*U,pr=I*Ur,ptotal=E*I,pmax=E*E/(4*r),eta=ptotal>0?pout/ptotal:NaN;
 return{E,r,R,effR,I,U,Ur,pout,pr,ptotal,pmax,eta,state};
}
function ccoFlow(path,I){if(I<=0)return'';const vis=Math.pow(clampN(I,.05,200),.42),dur=clampN(4.5/vis,.55,8);let s='';for(let k=0;k<6;k++)s+=dotAnim(path,dur,-(k*dur/6),'紫色圆点表示常规电流方向和相对快慢，不表示真实电子；大电流经过压缩映射，避免动画过快。');return s}
function ccoCircuit(v){
 let s='';
 s+=ccoTxt(205,25,v.state==='正常通路'?'闭合电路：理想电源 + 内阻 + 负载':v.state==='断路'?'断路：回路在开关处断开':'短路：电源两端被导线直接连接','th','middle','左图是电路状态，右图是对应图像。');
 s+=`<rect x="48" y="91" width="163" height="194" rx="14" fill="${CCO_IN}" opacity=".055" stroke="${CCO_IN}" stroke-width="1.8" stroke-dasharray="7 5" data-tip="虚线框表示电源内部区域。真实电源等效为理想电源与内阻串联。"/>`;
 s+=ccoTxt(60,109,'内电路','ts','start','电源内部是内电路。');
 const bx=105,by=153,rx=336,top=68,bottom=238;
 if(ccoMode==='open'){
  s+=wire([[bx,by-35],[bx,top],[205,top]],'断路时，这部分导线中没有电流。');
  s+=wire([[250,top],[rx,top],[rx,117]],'开关右侧导线与外电阻相连，但回路已断开。');
  s+=ccoLine(212,top-8,224,top+8,CCO_WARN,3,'断开的开关。');
  s+=ccoLine(229,top-8,241,top+8,CCO_WARN,3,'断开的开关。');
  s+=ccoTxt(226,48,'断开','tm','middle','外电路断开，电流为 0。');
 }else{
  s+=wire([[bx,by-35],[bx,top],[rx,top],[rx,117]],'电流从电源正极出发，沿外电路流向负极。');
 }
 s+=wire([[rx,189],[rx,bottom],[186,bottom]],'底部导线把外电路与电源内部区域连接起来。');
 s+=wire([[114,bottom],[bx,bottom],[bx,by+35]],'电流经内阻后回到理想电源负极。');
 s+=ccoBatteryX(bx,by);
 if(ccoMode==='short'){
  s+=ccoLine(rx,117,rx,189,CCO_WARN,7,'短路导线。它直接把电源两端连接起来，外电阻视为 0。');
  s+=ccoTxt(rx+34,153,'R=0','tm','start','短路时外电阻为 0。');
 }else{
  s+=ccoResX(rx,153,true,'R',v.R,ccoMode==='open'?0:v.U,v.I,CCO_OUT);
 }
 s+=ccoResX(150,bottom,false,'r',v.r,v.Ur,v.I,CCO_IN);
 if(ccoMode!=='open'){
  s+=ccoArrow(165,top,265,top,CCO_CUR,'外电路中电流从正极流向负极。',2.6);
  s+=ccoArrow(rx+17,105,rx+17,143,CCO_CUR,ccoMode==='short'?'短路电流沿导线向下。':'电流向下通过外电阻。',2.6);
  s+=ccoArrow(270,bottom,210,bottom,CCO_CUR,'底部电流从右向左返回电源。',2.6);
  s+=ccoArrow(bx+14,192,bx+14,145,CCO_CUR,'在理想电源内部，正电荷由负极被搬运到正极。',2.6);
 }
 const path=ccoMode==='short'?xyPath([[bx,by-35],[bx,top],[rx,top],[rx,bottom],[bx,bottom],[bx,by+35],[bx,by-35]]):xyPath([[bx,by-35],[bx,top],[rx,top],[rx,189],[rx,bottom],[bx,bottom],[bx,by+35],[bx,by-35]]);
 s+=ccoFlow(path,v.I);
 if(ccoMode==='open')s+=ccoTxt(218,300,'断路：I = 0，U = E','tm','middle','断路时路端电压等于电动势。');
 else if(ccoMode==='short')s+=ccoTxt(218,300,'短路：I = E/r，U = 0；危险！','th','middle','短路电流是有限值，但通常很大。');
 else s+=ccoTxt(218,300,`I = E/(R+r) = ${fmt(v.I,'A')}`,'tm','middle','闭合电路的欧姆定律。');
 return s;
}
function ccoAxes(x0,y0,w,h,xlabel,ylabel,tip){
 let s='';
 s+=ccoArrow(x0,y0,x0,y0-h,CCO_GRAY,tip,1.7);
 s+=ccoArrow(x0,y0,x0+w,y0,tip,1.7);
 s+=ccoTxt(x0+w+5,y0-12,xlabel,'tm','start','横轴。');
 s+=ccoTxt(x0-12,y0-h-10,ylabel,'tm','end','纵轴。');
 return s;
}
function ccoUI(v){
 const x0=425,y0=278,w=220,h=190,xmax=2*v.E,ymax=1.15*v.E;
 const xi=I=>x0+w*I/xmax,yu=U=>y0-h*U/ymax;
 let s=ccoTxt(535,25,'U-I 图像：U = −rI + E','th','middle','纵截距是 E，斜率的绝对值是 r。');
 s+=ccoAxes(x0,y0,w,h,'I / A','U / V','图像坐标随 E 缩放；比较斜率时保持 E 不变最直观。');
 const isc=v.E/v.r,iend=Math.min(isc,xmax),pts=[[xi(0),yu(v.E)],[xi(iend),yu(v.E-iend*v.r)]];
 s+=ccoPoly(pts,CCO_LINE,3.5,'路端电压与电流的关系：U=-rI+E。');
 s+=ccoCircle(xi(0),yu(v.E),5,CCO_EN,'纵轴截距：断路时 I=0，U=E。');
 s+=ccoTxt(xi(0)-12,yu(v.E),'E','tm','end',`纵截距 E = ${xf(v.E)} V。`);
 if(isc<=xmax){
  s+=ccoCircle(xi(isc),yu(0),5,CCO_WARN,'横轴截距：短路电流 I=E/r。');
  s+=ccoTxt(xi(isc),y0+18,`I短 ${xf(isc)}A`,'ts','middle','短路电流是有限值。');
 }else{
  s+=ccoTxt(x0+w-5,y0+18,`I短 ${xf(isc)}A 超出右界`,'ts','end','当前内阻很小，短路电流超出本图横轴范围。');
 }
 if(v.I>=0&&v.I<=xmax&&v.U>=0){
  s+=ccoCircle(xi(v.I),yu(v.U),7,CCO_CUR,'当前工作点。');
  s+=ccoLine(xi(v.I),yu(v.U),xi(v.I),y0,CCO_CUR,1.2,'当前电流。',true,.7);
  s+=ccoLine(xi(v.I),yu(v.U),x0,yu(v.U),CCO_CUR,1.2,'当前路端电压。',true,.7);
  s+=ccoTxt(clampN(xi(v.I),x0+38,x0+w-8),clampN(yu(v.U)-13,y0-h+12,y0-10),`(${xf(v.I)}A, ${xf(v.U)}V)`,'ts','middle','当前状态在图像上的位置。');
 }
 s+=ccoTxt(x0+12,y0+42,`斜率绝对值 r = ${xf(v.r)} Ω`,'ts','start','内阻越大，图线越陡。');
 return s;
}
function ccoPR(v){
 const x0=425,y0=278,w=220,h=190,xmax=12,ymax=v.pmax*1.25;
 const xr=R=>x0+w*R/xmax,yp=P=>y0-h*P/ymax;
 let s=ccoTxt(535,25,'输出功率曲线：P出 = E²R/(R+r)²','th','middle','固定 E 和 r，观察外电阻 R 对输出功率的影响。');
 s+=ccoAxes(x0,y0,w,h,'R / Ω','P / W','横轴使用固定 0～12 Ω 范围。');
 const rs=[];for(let i=0;i<=360;i++)rs.push(.05+(xmax-.05)*i/360);rs.push(v.r);rs.sort((a,b)=>a-b);const pts=rs.map(R=>{const P=v.E*v.E*R/((R+v.r)*(R+v.r));return[xr(R),yp(P)]})
 s+=ccoPoly(pts,CCO_EN,3.5,'输出功率随外电阻变化的曲线。');
 const rx=xr(v.r),py=yp(v.pmax);
 s+=ccoLine(rx,py,rx,y0,CCO_IN,1.6,'R=r 时输出功率最大。',true,.85);
 s+=ccoLine(x0,py,rx,py,CCO_IN,1.6,'最大输出功率。',true,.85);
 s+=ccoCircle(rx,py,6,CCO_IN,`最大功率点：R=r=${xf(v.r)} Ω，Pmax=${xf(v.pmax)} W。`);
 const crowded=rx<x0+34;
 s+=ccoTxt(crowded?rx+31:rx,y0+18,'R=r','ts','middle','最大输出功率条件。');
 s+=ccoTxt(crowded?rx+8:x0+5,py-20,`Pmax ${xf(v.pmax)}W`,'ts','start','最大输出功率。');
 if(ccoMode==='normal'){
  s+=ccoCircle(xr(v.R),yp(v.pout),7,CCO_CUR,'当前外电阻对应的输出功率。');
  const nearPeak=v.pout>.9*v.pmax;
  s+=ccoTxt(clampN(xr(v.R)+42,x0+38,x0+w-8),clampN(yp(v.pout)+(nearPeak?31:-13),y0-h+12,y0-10),`R ${xf(v.R)}Ω · P ${xf(v.pout)}W`,'ts','middle','当前工作点。');
 }else if(ccoMode==='short'){
  s+=ccoCircle(xr(0),yp(0),7,CCO_WARN,'短路时外电阻为 0，输出功率为 0。');
  s+=ccoTxt(x0+42,y0-10,'短路：R=0，P出=0','ts','middle','虽然电流很大，但外电路没有获得功率。');
 }else{
  s+=ccoTxt(x0+88,y0-10,'断路：I=0，P出=0','ts','middle','断路点无法用在有限 R 轴上表示。');
 }
 return s;
}
function ccoMetric(k,v,tip){return`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function renderExplorer(){
 const v=ccoVals();
 $('ccoOE').textContent=fmt(v.E,'V');
 $('ccoOr').textContent=fmt(v.r,'Ω');
 $('ccoOR').textContent=fmt(v.R,'Ω');
 $('xscene').innerHTML=ccoCircuit(v)+(ccoChart==='ui'?ccoUI(v):ccoPR(v));
 const stateTip=ccoMode==='open'?'外电路断开。':ccoMode==='short'?'电源两端直接短接，现实中危险。':'外电阻接入正常闭合回路。';
 $('readout').innerHTML=
  ccoMetric('电路状态',v.state,stateTip)+
  ccoMetric('电流 I',fmt(v.I,'A'),ccoMode==='open'?'断路时电流为 0。':ccoMode==='short'?'短路时 I=E/r。':'正常通路时 I=E/(R+r)。')+
  ccoMetric('路端电压 U',fmt(v.U,'V'),'外电路的电势降落；U=E−Ir。')+
  ccoMetric('内电压 Ir',fmt(v.Ur,'V'),'内电路的电势降落。')+
  ccoMetric('输出功率 P出',fmt(v.pout,'W'),'外电路获得的功率，P出=IU=I²R。')+
  ccoMetric('内阻功率 Pr',fmt(v.pr,'W'),'内阻消耗的功率，Pr=I²r。')+
  ccoMetric('电源总功率 EI',fmt(v.ptotal,'W'),'非静电力做功对应的总功率。')+
  ccoMetric('效率 η',Number.isFinite(v.eta)?xf(v.eta*100)+'%':'不适用','外电路功率占电源总功率的比例；R=r 的最大功率点效率为 50%。');
}
function initExplorer(){
 $('ccoModes').onclick=e=>{const b=e.target.closest('[data-ccomode]');if(!b)return;ccoMode=b.dataset.ccomode;[...$('ccoModes').children].forEach(x=>x.classList.toggle('on',x===b));renderExplorer()};
 $('ccoCharts').onclick=e=>{const b=e.target.closest('[data-ccochart]');if(!b)return;ccoChart=b.dataset.ccochart;[...$('ccoCharts').children].forEach(x=>x.classList.toggle('on',x===b));renderExplorer()};
 ['ccoE','ccoRin','ccoRout'].forEach(id=>$(id).addEventListener('input',renderExplorer));
 $('ccoTextbook').onclick=()=>{ccoMode='normal';$('ccoE').value=4.5;$('ccoRin').value=.5;$('ccoRout').value=4;[...$('ccoModes').children].forEach(x=>x.classList.toggle('on',x.dataset.ccomode==='normal'));renderExplorer()};
 $('ccoMatch').onclick=()=>{const r=+$('ccoRin').value;$('ccoRout').value=clampN(r,.1,12).toFixed(1);if(ccoMode!=='normal'){ccoMode='normal';[...$('ccoModes').children].forEach(x=>x.classList.toggle('on',x.dataset.ccomode==='normal'))}renderExplorer()};
 renderExplorer();
}

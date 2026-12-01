/* 实验台：一维声波多普勒效应。波前圆心按发射时刻位置计算；接收频率用 f′=f₀(c−v观察)/(c−v源) 的静止均匀介质理想模型，波源始终低于声速。 */
let dpxT=0,dpxPlaying=true,dpxLastTs=null,dpxSdir='toward',dpxOstate='rest';
const DPX={c:340,cx:285,cy:195,ox:540,panel:{x:40,y:50,w:600,h:290},blue:'#0284c7',green:'#059669',red:'#dc2626',purple:'#7c3aed',orange:'#ea580c',gray:'#64748b'};
function dpxClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function dpxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function dpxNum(v){if(!Number.isFinite(v))return'—';const s=Math.abs(v)>=100?v.toFixed(1):xf(v);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
function dpxHz(v){return `${dpxNum(v)} Hz`}
function dpxInputs(){
 const f0=+$('dpF').value,smag=+$('dpSv').value,omag=+$('dpOv').value;
 const vs=(dpxSdir==='toward'?1:-1)*smag;
 const vo=dpxOstate==='rest'?0:(dpxOstate==='away'?omag:-omag);
 const ratio=(DPX.c-vo)/(DPX.c-vs),fr=f0*ratio,closing=vs-vo;
 return{f0,smag,omag,vs,vo,ratio,fr,closing,lambdaFront:(DPX.c-Math.abs(vs))/f0,lambdaBack:(DPX.c+Math.abs(vs))/f0};
}
function dpxOutputs(d){
 $('odpsv').textContent=fmt(d.smag,'m/s');
 $('odpov').textContent=fmt(d.omag,'m/s');
 $('odpf').textContent=fmt(d.f0,'Hz');
}
function dpxArrowSvg(x1,y1,x2,y2,color,tipText){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tipText)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function dpxPersonSvg(x,y,color,label,tipText){
 return `<g data-tip="${esc(tipText)}"><circle cx="${x}" cy="${y-15}" r="8" fill="${color}" stroke="var(--surface)" stroke-width="1.2"/><path d="M${x-11} ${y+15} Q${x} ${y-6} ${x+11} ${y+15}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>${xText(x,y+34,label,'ts','middle',tipText)}</g>`;
}
function dpxRings(d){
 const mach=d.vs/DPX.c,wv=34,fvis=.5*(d.f0/440),vx=wv*mach,period=1/fvis,phase=((dpxT%period)+period)%period;
 const p=DPX.panel,maxAge=(Math.hypot(p.w,p.h)+wv*period)/wv;
 const minSpacing=(wv-Math.abs(vx))*period,ringWidth=minSpacing<9?1.45:2.25,ringOpacity=minSpacing<9?.5:.68;
 let s='';
 for(let n=0;n<60;n++){
  const age=phase+n*period;
  if(age>maxAge)break;
  const r=wv*age,cx=DPX.cx-vx*age;
  if(r>2)s+=`<circle cx="${cx}" cy="${DPX.cy}" r="${r}" fill="none" stroke="${DPX.blue}" stroke-width="${ringWidth}" opacity="${ringOpacity}"/>`;
  if(age>.12)s+=`<circle cx="${cx}" cy="${DPX.cy}" r="2.3" fill="${DPX.gray}" opacity=".55"/>`;
 }
 return s;
}
function dpxTickStrip(x,y,w,h,spacing,color,label,tipText,phase){
 let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface1)" stroke="var(--border)"/>`;
 const shift=(phase||0)%spacing;
 for(let xx=x+8-shift;xx<x+w-5;xx+=spacing){
  if(xx<x+5)continue;
  s+=`<line x1="${xx}" y1="${y+9}" x2="${xx}" y2="${y+h-9}" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity=".86"/>`;
 }
 s+=xText(x+2,y-8,label,'ts','start',tipText);
 return s;
}
function dpxScene(){
 const d=dpxInputs(),p=DPX.panel,mach=d.vs/DPX.c;
 let s=xText(340,25,d.smag===0?'波源静止：波前同心':'波源'+(d.vs>0?'靠近观察者：前方压缩':'远离观察者：面向观察者的一侧拉伸'),'th','middle','上图只保留波前间距的几何关系；人形图标位置不表示同一坐标系中的真实运动。');
 s+=`<defs><clipPath id="dpxclip"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10"/></clipPath></defs>`;
 s+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10" fill="var(--sunk)" stroke="var(--border-strong)"/>`;
 s+=`<g clip-path="url(#dpxclip)">${dpxRings(d)}</g><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10" fill="none" stroke="var(--border-strong)"/>`;
 s+=`<rect x="52" y="62" width="218" height="58" rx="9" fill="var(--surface)" opacity=".9" stroke="var(--border)"/>`;
 s+=xText(64,80,'蓝圈：同相波面','tiny','start','对声波可理解为密部，对水波可理解为波峰；相邻蓝圈间距是当地波长。');
 s+=xText(64,99,'小灰点：发射时刻的波源位置','tiny','start','圆心不是波源当前位置。');
 s+=xText(64,116,'镜头跟随波源','tiny','start','只用于比较波前间距；节奏看下方示意条。');
 s+=`<circle cx="${DPX.cx}" cy="${DPX.cy}" r="13" fill="${DPX.orange}" stroke="var(--surface)" stroke-width="1.5" data-tip="波源。当前位置不是早先波前的圆心。"/>`;
 s+=xText(DPX.cx,DPX.cy+31,'波源 S','tm','middle','发射频率由 f₀ 滑块设置。');
 if(d.smag>0){
  const dir=d.vs>0?1:-1;
  s+=dpxArrowSvg(DPX.cx-dir*8,DPX.cy-48,DPX.cx+dir*58,DPX.cy-48,DPX.orange,'波源运动方向。箭头长度只表示方向，不按声速比例读数。');
  const lx=DPX.cx+dir*38;
  s+=`<rect x="${lx-42}" y="${DPX.cy-75}" width="84" height="21" rx="7" fill="var(--surface)" opacity=".88"/>`;
  s+=xText(lx,DPX.cy-64,d.vs>0?'v源 向右':'v源 向左','ts','middle','波源速度小于声速。');
 }else s+=xText(DPX.cx,DPX.cy-54,'波源静止','ts','middle','v源=0。');
 const ocol=dpxOstate==='rest'?DPX.gray:(dpxOstate==='toward'?DPX.green:DPX.purple);
 s+=dpxPersonSvg(DPX.ox,DPX.cy,ocol,dpxOstate==='rest'?'观察者静止':(dpxOstate==='toward'?'观察者靠近':'观察者远离'),'观察者位于波源右侧；状态按钮决定相对地面的运动方向。');
 if(dpxOstate!=='rest'&&d.omag>0){
  const dir=dpxOstate==='toward'?-1:1;
  s+=dpxArrowSvg(DPX.ox-dir*6,DPX.cy+50,DPX.ox+dir*48,DPX.cy+50,ocol,'观察者运动方向。');
 }
 const emitSpacing=74*(440/d.f0),recvSpacing=dpxClampN(emitSpacing/d.ratio,7,210),flow=26*dpxT;
 s+=xText(340,362,'发射与接收节奏示意（时间轴已统一放慢）','tm','middle','竖线越密，单位时间内接收到的同相波面越多。');
 s+=dpxTickStrip(70,382,540,45,emitSpacing,DPX.gray,`发射 f₀=${dpxHz(d.f0)}`,'波源自身发出同相波面的节奏。',flow);
 s+=dpxTickStrip(70,447,540,45,recvSpacing,d.ratio>1.001?DPX.green:(d.ratio<.999?DPX.purple:DPX.gray),`接收 f′=${dpxHz(d.fr)}`,'观察者接收到同相波面的节奏；与读数使用同一理想模型。',flow);
 return s;
}
function dpxRender(){
 if(!$('xscene'))return;
 const d=dpxInputs();dpxOutputs(d);
 $('xscene').innerHTML=dpxScene();
 const rel=d.closing>0?'相互接近':(d.closing<0?'相互远离':'沿连线方向相对静止');
 const change=(d.ratio-1)*100;
 const changeText=(change>0?'+':'')+dpxNum(change)+'%';
 $('readout').innerHTML=[
  dpxMetric('发射频率 f₀',dpxHz(d.f0),'波源自身的发声频率。'),
  dpxMetric('接收频率 f′',dpxHz(d.fr),'一维理想声波模型计算值；教材只要求定性判断。'),
  dpxMetric('频率变化',changeText,change>0?'接收频率高于发射频率。':(change<0?'接收频率低于发射频率。':'接收频率等于发射频率。')),
  dpxMetric('相对运动',rel==='沿连线方向相对静止'?rel:`${rel} · ${fmt(Math.abs(d.closing),'m/s')}`,'接近时频率偏高，远离时频率偏低；这里按二者连线方向计算。'),
  dpxMetric('前方 / 后方波长',`${fmt(d.lambdaFront,'m')} / ${fmt(d.lambdaBack,'m')}`,'这里的前方/后方按波源运动方向区分，使用速率大小：前方为 (c−|v源|)/f₀，后方为 (c+|v源|)/f₀；式子是实验台定量模型，不是教材必背公式。'),
  dpxMetric('波源马赫数',xf(Math.abs(d.vs)/DPX.c),'波源速度与声速之比；始终小于 1，因此不讨论马赫锥。')
 ].join('');
}
function dpxSetMode(mode){
 document.querySelectorAll('[data-dpmode]').forEach(b=>b.classList.toggle('on',b.dataset.dpmode===mode));
 if(mode==='source'){
  $('dpSv').value=120;dpxSdir='toward';dpxOstate='rest';
 }
 if(mode==='observer'){
  $('dpSv').value=0;dpxOstate='toward';$('dpOv').value=30;
 }
 document.querySelectorAll('[data-dpsdir]').forEach(b=>b.classList.toggle('on',b.dataset.dpsdir===dpxSdir));
 document.querySelectorAll('[data-dpostate]').forEach(b=>b.classList.toggle('on',b.dataset.dpostate===dpxOstate));
 dpxRender();
}
function dpxSetSdir(v){dpxSdir=v;document.querySelectorAll('[data-dpsdir]').forEach(b=>b.classList.toggle('on',b.dataset.dpsdir===v));dpxRender()}
function dpxSetOstate(v){dpxOstate=v;document.querySelectorAll('[data-dpostate]').forEach(b=>b.classList.toggle('on',b.dataset.dpostate===v));dpxRender()}
function dpxSetPlaying(p){dpxPlaying=p;$('xplay').textContent=p?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',p)}
function initExplorer(){
 ['dpSv','dpOv','dpF'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',dpxRender)});
 document.querySelectorAll('[data-dpmode]').forEach(b=>b.onclick=()=>dpxSetMode(b.dataset.dpmode));
 document.querySelectorAll('[data-dpsdir]').forEach(b=>b.onclick=()=>dpxSetSdir(b.dataset.dpsdir));
 document.querySelectorAll('[data-dpostate]').forEach(b=>b.onclick=()=>dpxSetOstate(b.dataset.dpostate));
 $('xplay').onclick=()=>dpxSetPlaying(!dpxPlaying);
 $('xreset').onclick=()=>{dpxT=0;dpxRender()};
 dpxRender();
 const loop=ts=>{if(dpxLastTs==null)dpxLastTs=ts;const dt=Math.min(.05,(ts-dpxLastTs)/1000);dpxLastTs=ts;if(dpxPlaying&&!document.hidden)dpxT+=dt;dpxRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

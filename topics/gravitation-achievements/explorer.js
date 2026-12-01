/* 实验台：用 r、T 反推中心天体质量；用 M、R 探索表面重力 */
let xpMode='orbit';
const GG=6.67e-11,ME=5.97e24,MS=1.99e30;
const supnum=n=>String(n).replace(/[0-9+-]/g,c=>({'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻'}[c]));
function sci(v,d=3){
 if(!Number.isFinite(v))return'—';if(v===0)return'0';
 const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);
 if(e>=-2&&e<=2)return xf(v);
 return `${m.toPrecision(d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}×10${supnum(e)}`;
}
function secsText(s){
 if(s>=86400*30)return xf(s/86400)+' 天';
 if(s>=3600)return xf(s/3600)+' 小时';
 if(s>=60)return xf(s/60)+' 分钟';
 return xf(s)+' s';
}
function orbitVals(){
 const lr=+$('inLogR').value,lt=+$('inLogT').value,r=Math.pow(10,lr),T=Math.pow(10,lt);
 return{lr,lt,r,T,M:4*Math.PI*Math.PI*r*r*r/(GG*T*T)};
}
function renderOrbit(){
 const{lr,lt,r,T,M}=orbitVals();
 $('oLogR').textContent=`${lr.toFixed(2)}  →  ${sci(r,3)} m`;
 $('oLogT').textContent=`${lt.toFixed(2)}  →  ${sci(T,3)} s`;
 const cx=180,cy=170,rr=70+(lr-6)/6*80,cr=Math.max(18,Math.min(48,23+4.2*(Math.log10(M)-24)));
 const ang=-.75,px=cx+rr*Math.cos(ang),py=cy+rr*Math.sin(ang);
 let g='';
 g+=`<rect x="402" y="28" width="250" height="274" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="7 6"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="${cr}" fill="${M>1e28?'#f59e0b':'#0284c7'}"/>`;
 if(M<=1e28)g+=`<path d="M${cx-cr*.65} ${cy-cr*.1} Q${cx} ${cy-cr*.5} ${cx+cr*.55} ${cy-cr*.05}" fill="none" stroke="#34d399" stroke-width="${cr*.15}" stroke-linecap="round" opacity=".7"/>`;
 else for(let k=0;k<10;k++){const a=k*Math.PI/5;g+=`<line x1="${cx+cr*1.1*Math.cos(a)}" y1="${cy+cr*1.1*Math.sin(a)}" x2="${cx+cr*1.28*Math.cos(a)}" y2="${cy+cr*1.28*Math.sin(a)}" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>`}
 if(lr<9){
  g+=`<g transform="rotate(${ang*180/Math.PI+90} ${px} ${py})"><rect x="${px-8}" y="${py-6}" width="16" height="12" rx="3" fill="#94a3b8"/><rect x="${px-29}" y="${py-4}" width="17" height="8" fill="#2563eb"/><rect x="${px+12}" y="${py-4}" width="17" height="8" fill="#2563eb"/></g>`;
 }else{
  g+=`<circle cx="${px}" cy="${py}" r="10" fill="#7c3aed"/><circle cx="${px-3}" cy="${py-3}" r="3" fill="#a78bfa" opacity=".8"/>`;
 }
 g+=`<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#0284c7" stroke-width="2.5"/>`;
 g+=xText((cx+px)/2+8,(cy+py)/2-12,'r','tm','middle','蓝色线段：环绕天体到中心天体的距离 r。');
 g+=xText(cx,cy+Math.max(cr+24,54),M>1e28?'中心天体（质量很大）':'中心天体','ts','middle','中心天体。画面尺寸不按真实比例。');
 g+=xText(px,py+28,lr<9?'卫星':'环绕天体','ts','middle','绕中心天体运行的天体。');
 g+=xText(527,60,'实验数据','th');
 g+=xText(527,94,`r = ${sci(r,3)} m`,'tm');
 g+=xText(527,122,`T = ${sci(T,3)} s`,'tm');
 g+=xText(527,150,`约 ${secsText(T)}`,'ts');
 g+=xText(527,190,'m中 = 4π²r³/(GT²)','th');
 g+=xText(527,226,`m中 = ${sci(M,3)} kg`,'th');
 const massClass=M<ME*.1?'远小于地球质量':M<ME*10?'接近地球质量量级':M<MS*.1?'介于地球与太阳之间':M<MS*10?'接近太阳质量量级':'远超太阳质量';
 g+=xText(527,254,massClass,'ts');
 g+=xText(527,282,'环绕天体自身的质量会被约去','tiny');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  ['中心天体质量',sci(M,3)+' kg','由 M=4π²r³/(GT²) 计算。'],
  ['相当于地球',sci(M/ME,3)+' 倍','以地球质量 5.97×10²⁴ kg 作比较。'],
  ['相当于太阳',sci(M/MS,3)+' 倍','以太阳质量 1.99×10³⁰ kg 作比较。']
 ].map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
 $('gnote').textContent='轨道画面为示意；轨道半径在画面中按对数压缩，不按真实长度比例。计算采用圆轨道近似，r 必须从中心天体质心量起。';
}
function gravityVals(){
 const lm=+$('inLogM').value,lr=+$('inLogRad').value,mr=Math.pow(10,lm),rr=Math.pow(10,lr);
 return{lm,lr,mr,rr,g:9.8*mr/(rr*rr)};
}
function renderGravity(){
 const{lm,lr,mr,rr,g}=gravityVals();
 $('oLogM').textContent=`${lm.toFixed(2)}  →  ${sci(mr,3)} 倍`;
 $('oLogRad').textContent=`${lr.toFixed(2)}  →  ${sci(rr,3)} 倍`;
 const cx=180,cy=204,pr=Math.max(26,Math.min(82,54+27*lr));
 const sx=cx,sy=cy-pr-42;
 const ratio=g/9.8,maxArrow=36;
 const alen=Math.max(8,Math.min(maxArrow,18+8*Math.log10(Math.max(.0001,ratio))));
 let s='';
 s+=`<rect x="402" y="28" width="250" height="274" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<circle cx="${cx}" cy="${cy}" r="${pr}" fill="#0284c7"/>`;
 s+=`<path d="M${cx-pr*.68} ${cy-pr*.18} Q${cx-pr*.05} ${cy-pr*.52} ${cx+pr*.58} ${cy-pr*.1}" fill="none" stroke="#34d399" stroke-width="${pr*.13}" stroke-linecap="round" opacity=".72"/><path d="M${cx-pr*.45} ${cy+pr*.34} Q${cx+pr*.05} ${cy+pr*.1} ${cx+pr*.62} ${cy+pr*.4}" fill="none" stroke="#34d399" stroke-width="${pr*.12}" stroke-linecap="round" opacity=".65"/>`;
 s+=`<circle cx="${sx}" cy="${sy}" r="8" fill="#d97706"/>`;
 const bx=sx,by=sy+4,ex=sx,ey=sy+4+alen,ux=0,uy=1;
 s+=`<line x1="${bx}" y1="${by}" x2="${ex}" y2="${ey-10}" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/><path d="M${ex} ${ey} L${ex-5} ${ey-11} L${ex+5} ${ey-11} Z" fill="#dc2626"/>`;
 s+=xText(ex+34,ey-8,'mg','tm','middle','红色箭头表示表面物体受到的重力，箭头长度只作相对大小示意。');
 s+=xText(cx,cy+pr+26,'天体表面','ts','middle','物体位于天体表面附近。');
 s+=xText(cx-pr/2,cy+8,'R','tm','middle','半径 R 影响表面到质心的距离。');
 s+=`<line x1="${cx}" y1="${cy}" x2="${cx-pr*.72}" y2="${cy-pr*.72}" stroke="#f59e0b" stroke-width="2.5"/>`;
 s+=xText(527,60,'表面重力','th');
 s+=xText(527,94,'g = GM / R²','th');
 s+=xText(527,128,`M = ${sci(mr,3)} M地`,'tm');
 s+=xText(527,154,`R = ${sci(rr,3)} R地`,'tm');
 s+=xText(527,192,`g = ${xf(g)} m/s²`,'th');
 s+=xText(527,224,`是地球表面的 ${xf(ratio)} 倍`,'tm');
 s+=xText(527,254,`同样力气约能举起 ${xf(1/ratio)} 倍质量`,'ts');
 s+=xText(527,282,'质量加倍 g 加倍；半径加倍 g 变 1/4','tiny');
 $('xscene').innerHTML=s;
 $('readout').innerHTML=[
  ['表面重力 g',xf(g)+' m/s²','由 g=GM/R² 计算，忽略自转。'],
  ['相对地球',xf(ratio)+' 倍','地球表面附近取 9.8 m/s²。'],
  ['举重能力',xf(1/ratio)+' 倍质量','若在地面上最多举起质量 m，在同样力气下约能举起 9.8m/g。']
 ].map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
 $('gnote').textContent='天体画成球形只是为了观察趋势，大小不按真实比例；这里忽略自转、地形和内部密度分布，只使用均匀球体外的表面重力公式。';
}
function renderXp(){if(xpMode==='orbit')renderOrbit();else renderGravity()}
function setPreset(p){
 if(p==='sat'){$('inLogR').value=Math.log10(6.8e6);$('inLogT').value=Math.log10(5.6e3)}
 if(p==='earthsun'){$('inLogR').value=Math.log10(1.5e11);$('inLogT').value=Math.log10(365*24*3600)}
 if(p==='moon'){$('inLogR').value=Math.log10(3.8e8);$('inLogT').value=Math.log10(27.3*24*3600)}
 renderXp();
}
function setPlanet(p){
 if(p==='moon'){$('inLogM').value=Math.log10(.01223);$('inLogRad').value=Math.log10(.267)}
 if(p==='earth'){$('inLogM').value=0;$('inLogRad').value=0}
 if(p==='jupiter'){$('inLogM').value=Math.log10(318);$('inLogRad').value=Math.log10(11.2)}
 renderXp();
}
function initExplorer(){
 $('gmodes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;xpMode=b.dataset.mode;[...$('gmodes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-orbit').hidden=xpMode!=='orbit';$('xp-gravity').hidden=xpMode!=='gravity';renderXp()};
 $('gpreset').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;[...$('gpreset').children].forEach(x=>x.classList.toggle('on',x===b));setPreset(b.dataset.p)};
 $('gpreset2').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;[...$('gpreset2').children].forEach(x=>x.classList.toggle('on',x===b));setPlanet(b.dataset.g)};
 ['inLogR','inLogT','inLogM','inLogRad'].forEach(id=>$(id).addEventListener('input',renderXp));
 renderXp();
}

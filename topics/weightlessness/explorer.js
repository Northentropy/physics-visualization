/* 电梯模拟器：独立控制速度方向与加速度方向，实时验算支持力。 */
let amode='up',vmode='up',xtime=0,xlast=null;
const XG=9.8,XRED='#dc2626',XBLUE='#0284c7',XAMBER='#d97706',XGREEN='#059669',XPURPLE='#7c3aed',XGRAY='#64748b';
const xct=(x,y,s,color,cls='tiny',anchor='middle')=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;
function xvec(x1,y1,x2,y2,color,width=4){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<1)return'';
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,ah=11,aw=6,bx=x2-ux*ah,by=y2-uy*ah;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${color}"/>`;
}
function liftState(){
 const m=+$('inM').value,amag=+$('inA').value;
 let a=0;
 if(amode==='up')a=amag;
 if(amode==='down')a=-amag;
 if(amode==='free')a=-XG;
 const vd=vmode==='up'?1:vmode==='down'?-1:0;
 const mg=m*XG,N=Math.max(0,m*(XG+a));
 let status,scolor;
 if(a>0){status='超重';scolor=XRED}
 else if(a<0&&a>-XG){status='失重';scolor=XBLUE}
 else if(a===-XG){status='完全失重';scolor=XPURPLE}
 else{status='不超重也不失重';scolor=XGREEN}
 let phase;
 if(a===-XG)phase='自由落体';
 else if(vd===0)phase=a===0?'静止':'瞬时静止（启动瞬间）';
 else if(a===0)phase=vd>0?'匀速上升':'匀速下降';
 else if(Math.sign(a)===vd)phase=vd>0?'上升加速':'下降加速';
 else phase=vd>0?'上升减速':'下降减速';
 return{m,amag,a,vd,mg,N,status,scolor,phase,ratio:mg?N/mg:0};
}
function signedSum(a){
 const sign=a>=0?'+':'−';
 return `9.8 ${sign} ${xf(Math.abs(a))}`;
}
function fmtu(v,unit){return fmt(v,unit).replace(/-/g,'−')}
function compactSum(a){
 const sign=a>=0?'+':'−';
 return `9.8${sign}${xf(Math.abs(a))}`;
}
function renderLift(dt){
 xtime+=dt;
 const st=liftState();
 $('om').textContent=fmt(st.m,'kg');
 $('oa').textContent=fmt(amode==='free'?XG:amode==='zero'?0:st.amag,'m/s²');
 $('inA').disabled=(amode==='free'||amode==='zero');$('inA').style.opacity=$('inA').disabled?.45:1;
 const pulse=.78+.22*Math.sin(xtime*5);
 const floorY=246,comp=st.N<1?0:Math.min(7,4*st.ratio),scaleTop=floorY-18+comp;
 const gap=st.N<1?15+3*Math.sin(xtime*4):0;
 let g='';
 g+=`<rect x="54" y="15" width="302" height="290" rx="14" fill="var(--surface1)"/>`;
 g+=`<g data-tip="电梯井道。绿色箭头表示这一阶段的速度方向，橙色箭头表示加速度方向。"><line x1="78" y1="28" x2="78" y2="300" stroke="var(--border-strong)"/><line x1="333" y1="28" x2="333" y2="300" stroke="var(--border-strong)"/><line x1="78" y1="28" x2="333" y2="28" stroke="var(--border-strong)"/></g>`;
 for(let yy=55;yy<285;yy+=38)g+=`<line x1="80" y1="${yy}" x2="96" y2="${yy}" stroke="var(--border)" stroke-width="2"/><line x1="315" y1="${yy}" x2="331" y2="${yy}" stroke="var(--border)" stroke-width="2"/>`;
 g+=`<g data-tip="电梯轿厢。画面只表示所选运动阶段，不模拟完整启停。"><rect x="108" y="54" width="196" height="197" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/><line x1="108" y1="${floorY}" x2="304" y2="${floorY}" stroke="var(--border-emph)" stroke-width="2"/><line x1="206" y1="58" x2="206" y2="120" stroke="var(--border)"/></g>`;
 g+=`<g data-tip="人站在体重计上。完全失重时人与体重计之间没有压力，因此画成轻微漂浮。">${personSvg(206,scaleTop-gap,XPURPLE,0,1.08)}</g>`;
 g+=`<g data-tip="体重计示数等于人受到的支持力大小；这里用牛顿表示。弹簧压缩程度只是定性示意。"><rect x="161" y="${scaleTop}" width="90" height="18" rx="5" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="174" y="${scaleTop+4}" width="64" height="10" rx="3" fill="var(--surface)"/>${xct(206,scaleTop+9.5,Math.round(st.N)+' N',XBLUE,'tiny')}</g>`;
 const footY=scaleTop-gap,cmY=footY-40,glen=38,nlen=38*st.ratio,nx=215,gx=206;
 if(nlen>1)g+=`<g data-tip="支持力 F_N 从脚与体重计的接触处向上作用。蓝色箭头越长，表示支持力越大。">${xvec(nx,footY,nx,footY-nlen,XBLUE,4)}</g>${xct(nx+12,footY-nlen/2,'F_N',XBLUE,'tiny','start')}`;
 else g+=xct(nx+12,footY-24,'F_N=0',XBLUE,'tiny','start');
 g+=`<g data-tip="重力 mg 从人体质心附近向下作用；电梯运动不会改变这个力。">${xvec(gx,cmY,gx,cmY+glen,XRED,4)}</g>${xct(gx-12,cmY+glen/2,'mg',XRED,'tiny','end')}`;
 if(st.a)g+=`<g opacity="${pulse.toFixed(2)}" data-tip="加速度方向。判断超重和失重只看它。">${xvec(63,150,63,150-Math.sign(st.a)*52,XAMBER,4)}</g>${xct(63,150-Math.sign(st.a)*70,'a',XAMBER,'tm')}`;
 else g+=xct(63,150,'a=0',XAMBER,'tm');
 if(st.vd)g+=`<g opacity="${pulse.toFixed(2)}" data-tip="速度方向。它只说明电梯正在向哪运动，不能直接判断超失重。">${xvec(351,150,351,150-st.vd*52,XGREEN,4)}</g>${xct(351,150-st.vd*70,'v',XGREEN,'tm')}`;
 else g+=xct(351,150,'v=0',XGREEN,'tm');
 /* 右侧验算面板 */
 g+=`<rect x="398" y="28" width="252" height="270" rx="14" fill="var(--surface1)" stroke="var(--border)"/>`;
 g+=xct(524,54,'实时验算（向上为正）','var(--text2)','tm');
 g+=`<rect x="424" y="72" width="200" height="48" rx="10" fill="var(--surface)" stroke="${st.scolor}" stroke-width="2" data-tip="体重计示数，大小等于支持力。"/>`;
 g+=xct(524,96,fmt(st.N,'N'),st.scolor,'th');
 g+=xct(524,143,'F_N − mg = ma','var(--text)','tm');
 g+=xct(524,169,`F_N = m(g+a) = ${xf(st.m)}×(${signedSum(st.a)})`,'var(--text2)','ts');
 g+=xct(524,194,`= ${xf(st.N)} N`,st.scolor,'th');
 const bw1=126,bw2=126*st.ratio,bx=438;
 g+=xct(405,225,'mg',XRED,'tiny','start');
 g+=`<rect x="${bx}" y="218" width="${bw1}" height="10" rx="5" fill="${XRED}" opacity=".82" data-tip="重力大小保持不变。"/>`;
 g+=xct(405,247,'F_N',XBLUE,'tiny','start');
 if(bw2>1)g+=`<rect x="${bx}" y="240" width="${bw2}" height="10" rx="5" fill="${XBLUE}" opacity=".86" data-tip="支持力随加速度改变。"/>`;
 else g+=`<line x1="${bx}" y1="245" x2="${bx+34}" y2="245" stroke="${XBLUE}" stroke-width="3" stroke-dasharray="4 4" data-tip="完全失重时支持力为零。"/>`;
 g+=xct(524,275,st.status+' · '+st.phase,st.scolor,'tm');
 $('xscene').innerHTML=g;
 const cards=[
  ['重力 mg',fmtu(st.mg,'N'),'地球对人的吸引力；在本实验的质量和地点下保持不变。'],
  ['支持力 F_N',fmtu(st.N,'N'),'体重计对人的支持力，也是体重计示数大小的来源。'],
  ['加速度 a',fmtu(st.a,'m/s²'),'竖直向上为正；负号表示加速度向下。'],
  ['结论',st.status,'判断只看加速度方向，不看速度方向。'],
  ['运动阶段',st.phase,'比较速度方向与加速度方向，可以判断正在加速还是减速。'],
  ['验算',`${xf(st.m)}×(${compactSum(st.a)})`,'完整式子是 F_N=m(g+a)；单位统一为 kg、m/s²，算出的力单位是 N。']];
 $('readout').innerHTML=cards.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('');
}
function mark(group,attr,val){
 [...$(group).children].forEach(b=>b.classList.toggle('on',b.dataset[attr]===val));
}
function syncButtons(preset){
 if(preset)[...$('presets').children].forEach(b=>b.classList.toggle('on',b.dataset.preset===preset));
 else[...$('presets').children].forEach(b=>b.classList.remove('on'));
 mark('apick','a',amode);mark('vpick','v',vmode);
}
const PRESETS={
 upacc:['up','up'],updec:['down','up'],downacc:['down','down'],downdec:['up','down'],uniform:['zero','up'],free:['free','down']
};
function initExplorer(){
 if(!$('xscene'))return;
 $('presets').onclick=e=>{const b=e.target.closest('[data-preset]');if(!b)return;const p=PRESETS[b.dataset.preset];amode=p[0];vmode=p[1];syncButtons(b.dataset.preset);renderLift(0)};
 $('apick').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;amode=b.dataset.a;syncButtons(null);renderLift(0)};
 $('vpick').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;vmode=b.dataset.v;syncButtons(null);renderLift(0)};
 ['inM','inA'].forEach(id=>$(id).addEventListener('input',()=>renderLift(0)));
 renderLift(0);
 const loop=ts=>{if(xlast==null)xlast=ts;const dt=Math.min(.05,(ts-xlast)/1000);xlast=ts;if(!document.hidden)renderLift(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}

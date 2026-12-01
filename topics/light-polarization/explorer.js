/* 实验台：起偏器 P + 检偏器 Q。
   角度均取相对竖直方向。偏振片透振轴没有正反方向，180° 与 0° 等效；
   有效夹角取 0～90°，内部亮度用 cos² 趋势，仅用于定性画面。 */
function lpxClampN(v,a,b){return Math.max(a,Math.min(b,v))}
function lpxVals(){return{p:+$('lpP').value,q:+$('lpQ').value}}
function lpxRel(p,q){let d=Math.abs(q-p)%180;if(d>90)d=180-d;return d}
function lpxMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function lpxAxisLineSvg(cx,cy,r,angle,color,tip){
 const rad=angle*Math.PI/180,dx=Math.sin(rad)*r,dy=-Math.cos(rad)*r;
 return `<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="${color}" stroke-width="3.1" stroke-linecap="round" data-tip="${esc(tip||'透振方向是没有正反取向的轴线；0° 取竖直方向。')}"/>`;
}
function lpxBeamBench(z,rel,inten){
 const cy=238,px=285,qx=444,scr=584;
 let s=`<rect x="42" y="32" width="596" height="364" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(340,55,'自然光 → 起偏器 P → 偏振光 → 检偏器 Q → 屏','th','middle','主光路是侧视示意；准确角度请看下方两个正视圆盘。');
 s+=`<circle cx="82" cy="${cy}" r="20" fill="#f59e0b44" stroke="#d97706" stroke-width="2" data-tip="普通光源发出自然光。"/>`;
 s+=xText(82,cy+43,'自然光','tm','middle','包含垂直于传播方向的一切方向振动。');
 s+=`<line x1="108" y1="${cy}" x2="${px-16}" y2="${cy}" stroke="#f59e0b" stroke-width="7" opacity=".34" data-tip="入射自然光。"/>`;
 for(const aa of [0,45,90,135])s+=lpAxisSvg(157,cy,23,aa,LPGRAY,'');
 s+=xText(157,cy+54,'横截面内各方向都有','tiny','middle','有限箭头代表连续的一切方向。');
 s+=lpPolarizerSvg(px,cy,z.p,'P 起偏器');
 s+=`<line x1="${px+15}" y1="${cy}" x2="${qx-16}" y2="${cy}" stroke="#f59e0b" stroke-width="6" opacity=".46" data-tip="P 出射的偏振光。它的偏振方向与 P 的透振方向一致。"/>`;
 s+=`<polyline points="${lpWavePath(px+20,cy,qx-20,22,1.7,.2)}" fill="none" stroke="${LPRED}" stroke-width="3" stroke-linecap="round" opacity=".8" data-tip="波形表示电场变化；曲线不是光的实际传播路径。"/>`;
 s+=xText((px+qx)/2,cy-66,'偏振方向见下方正视圆盘','tiny','middle','侧视图不能完整显示垂直于传播方向平面内的斜向角度，准确角度以正视圆盘为准。');
 s+=lpPolarizerSvg(qx,cy,z.q,'Q 检偏器');
 const width=2+7*inten,op=.035+.72*inten;
 s+=`<line x1="${qx+15}" y1="${cy}" x2="${scr-15}" y2="${cy}" stroke="#f59e0b" stroke-width="${width}" opacity="${op}" data-tip="Q 出射光。平行最强，垂直最弱。"/>`;
 if(inten>.012)s+=`<polyline points="${lpWavePath(qx+20,cy,scr-18,22*Math.sqrt(inten),1.1,.75)}" fill="none" stroke="${LPRED}" stroke-width="2.8" stroke-linecap="round" opacity="${.14+.68*inten}" data-tip="透过 Q 后仍沿 Q 的透振方向偏振。侧视波形只是竖直投影示意，准确方向看 Q 正视图。"/>`;
 s+=xText(520,cy+47,'出射偏振方向','tiny','middle','侧视图无法完整表示截面内角度；绿色轴线在 Q 正视图中标出。');
 s+=xText(520,cy+65,'= Q 透振方向','tiny','middle','透过 Q 后，出射光沿 Q 的透振方向偏振。');
 s+=`<rect x="${scr}" y="${cy-76}" width="24" height="152" rx="4" fill="#020617" stroke="var(--border-strong)" data-tip="观察屏。黄色区域亮度表示透射光强弱趋势。"/><rect x="${scr+3}" y="${cy-70}" width="18" height="140" rx="3" fill="#fbbf24" opacity="${(.03+.93*inten).toFixed(3)}"/>`;
 s+=xText(scr+12,cy+93,inten>.82?'亮':inten>.28?'较亮':inten>.02?'暗':'几乎看不见','tm','middle','按当前几何关系得到的定性亮度。');
 s+=xText(185,384,'传播方向','ts','middle','光从左向右传播。');
 s+=`<line x1="132" y1="363" x2="238" y2="363" stroke="${LPGRAY}" stroke-width="2.3"/><path d="M238 363 L228 357 L228 369 Z" fill="${LPGRAY}"/>`;
 return s;
}
function lpxFacePanels(z,rel,inten){
 let s='';
 s+=lpFacePanel(150,487,53,z.p,z.p,'P 正视',1);
 s+=lpFacePanel(530,487,53,z.q,z.p,'Q：入射与出射偏振',inten,z.q);
 s+=xText(530,580,'红：入射偏振 · 绿：沿 Q 出射','tiny','middle','透过 Q 后，出射偏振方向改为沿 Q 的透振方向。');
 /* 中间角度比较图 */
 s+=`<rect x="265" y="403" width="150" height="170" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=xText(340,421,'相对夹角','tm','middle','决定透射强弱的是两片透振方向的夹角。');
 const cx=340,cy=488,r=45;
 s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 s+=lpxAxisLineSvg(cx,cy,r-5,z.p,LPBLUE,'P 的透振轴线：无正反向，180° 与 0° 等效。');
 s+=lpxAxisLineSvg(cx,cy,r-5,z.q,LPRED,'Q 的透振轴线：无正反向，180° 与 0° 等效。');
 /* 透振轴没有正反方向。弧线端点必须取与 P 最接近的 Q 等效轴方向，
    否则 Q=180° 时虽与 0° 等效，却会错误画出半圆。 */
 let diff=z.q-z.p;
 diff=((diff%180)+180)%180;
 if(diff>90)diff-=180;
 const qEq=z.p+diff;
 const a1=z.p*Math.PI/180,a2=qEq*Math.PI/180;
 const rr=29,x1=cx+Math.sin(a1)*rr,y1=cy-Math.cos(a1)*rr,x2=cx+Math.sin(a2)*rr,y2=cy-Math.cos(a2)*rr;
 const sweep=diff>=0?1:0;
 s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rr} ${rr} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${LPORANGE}" stroke-width="2.3" data-tip="橙色弧线表示有效夹角。透振轴没有方向正反，180° 与 0° 等效。"/>`;
 s+=xText(cx,cy+62,`${xf(rel)}°`,'th','middle','有效夹角取 0°～90°；90° 时垂直。');
 s+=xText(cx,cy+80,'蓝 P · 红 Q','tiny','middle','中心角度图中的颜色含义。');
 return s;
}
function lpxOutputs(z,rel){
 $('olpp').textContent=`${xf(z.p)}°`;
 $('olpq').textContent=`${xf(z.q)}°`;
}
function lpxRender(){
 if(!$('xscene'))return;
 const z=lpxVals(),rel=lpxRel(z.p,z.q),inten=Math.pow(Math.cos(rel*Math.PI/180),2);
 lpxOutputs(z,rel);
 let s=lpxBeamBench(z,rel,inten);
 s+=lpxFacePanels(z,rel,inten);
 $('xscene').innerHTML=s;
 let state='中间亮度';
 if(rel<2)state='平行：透射最强';
 else if(rel>88)state='垂直：透射最弱';
 const raw=Math.abs(z.q-z.p)%180;
 $('readout').innerHTML=[
  lpxMetric('P 透振方向',`${xf(z.p)}°`,'自然光通过 P 后，偏振方向与这个方向一致。'),
  lpxMetric('Q 透振方向',`${xf(z.q)}°`,'第二块偏振片叫检偏器，用来检验入射偏振方向。'),
  lpxMetric('有效夹角',`${xf(rel)}°`,'透振轴没有正反方向；例如 180° 与 0° 等效，150° 的有效夹角按 30° 看。'),
  lpxMetric('透射结果',state,'定性规律：平行最强，垂直最弱；中间角度不同程度通过。'),
  lpxMetric('几何核对',rel<1?'偏振方向 ∥ Q 透振方向':rel>89?'偏振方向 ⟂ Q 透振方向':'偏振方向与 Q 透振方向斜交','这是判断明暗的几何关系，不能看滑块数字的表面大小。'),
  lpxMetric('操作提示',raw>90&&rel<90?'继续转动 Q，接近 P 的角度时恢复平行':'拖动 Q 扫描 0°→180°','从 0° 到 90° 变暗，从 90° 到 180° 再变亮；是否恢复平行取决于 Q 是否接近 P。')
 ].join('');
}
function lpxSet(id,v){const el=$(id);el.value=String(lpxClampN(v,+el.min,+el.max));el.dispatchEvent(new Event('input',{bubbles:true}))}
function initExplorer(){
 ['lpP','lpQ'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',lpxRender)});
 $('lpParallel').onclick=()=>{lpxSet('lpQ',+$('lpP').value)};
 $('lpCross').onclick=()=>{lpxSet('lpQ',(+$('lpP').value+90)%180)};
 $('lpReset').onclick=()=>{lpxSet('lpP',0);lpxSet('lpQ',0)};
 lpxRender();
}

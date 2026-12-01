"""一次性脚本：从电路成品中抽取的片段组装引擎 core-pre.js / core-post.js。
组装完成后引擎文件即为准，本脚本仅留档。"""
from pathlib import Path

eng = Path(r'E:\物理可视化\engine')
helpers = (eng / '_frag-helpers.js').read_text(encoding='utf-8')
player = (eng/'_frag-player.js').read_text(encoding='utf-8')
plines = player.split('\n')

pre = helpers + "\nconst CH=[],BEATS=[];\nconst chapter=name=>CH.push({name,beat:BEATS.length});\nconst step=(dur,cap,fn,pause=true)=>BEATS.push({dur,cap,fn,pause,ch:CH.length-1});\n"
(eng/'core-pre.js').write_text(pre, encoding='utf-8')

draw_new = r"""const DRAWERS={};
function registerType(type,drawFn,opts={}){DRAWERS[type]={draw:drawFn,...opts}}
function draw(it,now){const op=clamp(it.op??1);if(op<.01)return'';const tp=it.tip?` data-tip="${esc(it.tip)}"`:'',o=` opacity="${op.toFixed(3)}"`;let s='';
if(it.type==='text')s=`<g${o}${tp}>${T(it.x,it.y,it.s,it.c)}</g>`;
else if(it.type==='dot')s=`<circle cx="${it.x}" cy="${it.y}" r="5" fill="${it.fill}"${o}${tp}/>`;
else if(it.type==='atom')s=`<circle class="atom" cx="${it.x}" cy="${it.y}" r="${it.r}"${o}${tp}/>`;
else if(it.type==='arrow')s=`<path class="arr" d="M${it.x1} ${it.y1}C${it.c1x} ${it.c1y} ${it.c2x} ${it.c2y} ${it.x2} ${it.y2}" marker-end="url(#ah)"${o}${tp}/>`;
else if(it.type==='wires')s=`<g${o}${tp}>${it.lines.map(p=>`<polyline class="wire" points="${p.map(q=>q.join(',')).join(' ')}"/>`).join('')}</g>`;
else if(it.type==='box'){const fr=it.c==='frame';s=`<g${o}${tp}><rect class="${fr?'frame':'fill-gray'}" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${fr?8:9}" stroke-width=".8"/>${it.l1?T(it.x+it.w/2,it.y+it.h/2,it.l1,'tm'):''}</g>`}
else if(DRAWERS[it.type])s=DRAWERS[it.type].draw(it,T,o,tp);
if(it.hl&&it.type==='wires'){const glow=(op*(.3+.18*Math.sin(now/260))).toFixed(3);s+=`<g opacity="${glow}" pointer-events="none">${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="var(--energy)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`}else if(it.hl&&it.x!=null){const centered=DRAWERS[it.type]&&DRAWERS[it.type].centered,hx=centered?it.x-(it.w||44)/2:it.x,hy=centered?it.y-(it.h||44)/2:it.y,hw=it.w||(it.type==='text'?120:44),hh=it.h||(it.type==='text'?28:44),ox=centered?hx:hx-3,oy=centered?hy:hy-3;s+=`<rect class="hl" pointer-events="none" x="${ox}" y="${oy}" width="${hw+6}" height="${hh+6}" rx="8" opacity="${(op*(.55+.45*Math.sin(now/260))).toFixed(3)}"/>`}
return s}"""

xhelpers = r"""/* ---------- 通用数值与实验台辅助 ---------- */
const xf=v=>{if(!Number.isFinite(v))return'—';if(v===0)return'0';const a=Math.abs(v);let s;if(a>=100)s=String(Math.round(v));else if(a>=10)s=v.toFixed(1);else if(a>=1)s=v.toFixed(2);else s=v.toPrecision(3);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')};
function fmt(v,unit){return `${xf(v)} ${unit}`}
function dotAnim(path,dur,shift,tipText){return `<circle class="flowdot" r="5" data-tip="${esc(tipText)}"><animateMotion dur="${dur}s" begin="${shift}s" repeatCount="indefinite" path="${path}"/></circle>`}
function durFor(i){return +Math.max(1.5,Math.min(10,7/Math.max(.15,i))).toFixed(2)}
function dotsOn(path,i,n,label){const d=durFor(i);let s='';for(let k=0;k<n;k++)s+=dotAnim(path,d,-(k*d/n),label);return s}
function xText(x,y,s,c='ts',a='middle',tipText){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tipText?` data-tip="${esc(tipText)}"`:''}>${esc(s)}</text>`}
const xyLen=pts=>{let total=0;for(let i=0;i<pts.length-1;i++)total+=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);return total};
const xyPath=pts=>'M'+pts.map(q=>q.join(' ')).join(' L');
function segDots(pts,i,ref,n,tipText){const len=xyLen(pts),base=28+62*Math.sqrt(Math.min(12,Math.max(.01,ref))/12),speed=Math.max(1.5,base*(ref?i/ref:0)),dur=len/speed;let s='';for(let k=0;k<n;k++)s+=dotAnim(xyPath(pts),dur.toFixed(2),-(k*dur/n).toFixed(2),tipText);return s}"""

# post 顺序：计时/stateAt/T → draw → 播放器运行时 → 实验台辅助 → boot 由模板提供
post = '\n'.join(plines[0:3]) + '\n' + draw_new + '\n' + '\n'.join(plines[3:]) + '\n' + xhelpers + '\n'
(eng/'core-post.js').write_text(post, encoding='utf-8')

# 清理中间片段
for f in ['_frag-helpers.js', '_frag-player.js', '_frag-draw-orig.js']:
    (eng/f).unlink(missing_ok=True)
print('core-pre.js', len(pre), 'core-post.js', len(post))

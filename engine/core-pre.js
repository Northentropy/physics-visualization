const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const clamp=u=>Math.max(0,Math.min(1,u));
const E=u=>{u=clamp(u);return u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2};
const seg=(u,a,b)=>clamp((u-a)/(b-a));
function add(S,u,id,it){S[id]={...it,op:(it.op??1)*E(u)}}
function del(S,u,id){if(!S[id])return;if(u>=1)delete S[id];else S[id].op*=1-E(u)}
function mv(S,u,id,to){const it=S[id];if(!it)return;for(const[p,v]of Object.entries(to)){if(typeof v==='number'&&typeof it[p]==='number')it[p]+=(v-it[p])*E(u);else if(u>=.5)it[p]=v}}
function hl(S,u,...ids){if(u>0)ids.forEach(id=>S[id]&&(S[id].hl=true))}
function delList(S,u,ids,a=0,b=.3){ids.forEach(id=>del(S,seg(u,a,b),id))}
const box=(x,y,w,h,c,l1,tip,more={})=>({type:'box',x,y,w,h,c,l1,tip,...more});
const text=(x,y,s,c='ts',tip)=>({type:'text',x,y,s,c,tip});
const arrow=(x1,y1,x2,y2,c1,c2,tip)=>({type:'arrow',x1,y1,x2,y2,c1x:c1[0],c1y:c1[1],c2x:c2[0],c2y:c2[1],tip});
const wires=(lines,x,y,w,h,tip)=>({type:'wires',lines,x,y,w,h,tip});
function pointOnPath(path,f){f=((f%1)+1)%1;let lens=[],total=0;for(let i=0;i<path.length-1;i++){const dx=path[i+1][0]-path[i][0],dy=path[i+1][1]-path[i][1],l=Math.hypot(dx,dy);lens.push(l);total+=l}let d=f*total;for(let i=0;i<lens.length;i++){if(d<=lens[i]){const k=lens[i]?d/lens[i]:0;return[path[i][0]+(path[i+1][0]-path[i][0])*k,path[i][1]+(path[i+1][1]-path[i][1])*k]}d-=lens[i]}return path[0]}
function flowDots(S,u,prefix,path,n,color,cycles=1,tipText='圆点表示电荷流动的方向和相对快慢。这是简化画法。'){for(let i=0;i<n;i++){const id=prefix+i;if(u<=0){delete S[id];continue}const[x,y]=pointOnPath(path,Math.min(u,.999)*cycles+i/n);S[id]={type:'dot',x,y,fill:color||'#7F77DD',op:1,tip:tipText}}}
function pathLen(path){let total=0;for(let i=0;i<path.length-1;i++)total+=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);return total}
function flowSpeedDots(S,u,prefix,path,current,n,color,scale,tipText){flowDots(S,u,prefix,path,n,color,scale*current/pathLen(path),tipText)}
const CH=[],BEATS=[];
const chapter=name=>CH.push({name,beat:BEATS.length});
const step=(dur,cap,fn,pause=true)=>BEATS.push({dur,cap,fn,pause,ch:CH.length-1});
const DRAWERS={};
function registerType(type,drawFn,opts={}){DRAWERS[type]={draw:drawFn,...opts}}

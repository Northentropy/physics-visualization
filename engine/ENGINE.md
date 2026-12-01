# 引擎速查（写 scene.js / explorer.js 前必读）

## scene.js 结构
```js
chapter('1 · 章名');           // 开一章
step(12,'讲解字幕……',(S,u)=>{  // 12=秒数(8-14)，u 从 0 到 1 表示本步进度
  add(S,seg(u,.2,.6),'id',obj);   // 出现（带淡入）
  del(S,seg(u,0,.3),'id');        // 消失
  mv(S,u,'id',{x:100});           // 移动/改属性
  hl(S,seg(u,.3,.8),'id');        // 高亮
  delList(S,u,['a','b']);         // 批量删除上一步残留
});
```
- 状态累积：上一步的对象不会自动消失，新场景开头必须 delList 清掉。
- 连续动画：直接在 fn 里把坐标写成 u 的函数，每帧重建对象，如 `add(S,1,'pt',{type:'solid',x:100+200*u,y:200,...})`。
- 例外：`type:'dot'` 的对象在跨步时会被自动清除（给流动粒子用），其他类型不会。
- 每步结束自动暂停；时长 = dur + 0.5s 余量。

## 内置对象构造器（core-pre.js）
- `text(x,y,s,c,tip)` c∈'th'(粗体标题)'tm'(正文)'ts'(次要小字)
- `box(x,y,w,h,c,l1,tip)` c∈'gray'(填充)'frame'(描边框)，l1 为居中文字
- `arrow(x1,y1,x2,y2,[c1x,c1y],[c2x,c2y],tip)` 贝塞尔箭头
- `wires(lines,x,y,w,h,tip)` lines 是点数组的数组（电路风粗灰线）
- `{type:'atom',x,y,r,tip}` 空心小圆（仅适合点缀）；`{type:'dot',x,y,fill,tip}` 小圆点（跨步自动清除）

## 自定义类型
在 scene.js 顶部用 `registerType('solid',(it,T,o,tp)=>\`<g\${o}\${tp}>…</g>\`)` 注册；`T(x,y,s,c)` 生成 text SVG，`o`=透明度属性，`tp`=提示属性。参考 topics/point-mass-reference/scene.js 的 solid/lines/person。

## 实验台
- explorer.html 是一个 `<section class="explorer card">`，内含 modebar（模式切换）、svg#xsvg、controls、readout。
- explorer.js 必须定义 `initExplorer()`（引擎在加载后调用）；可用工具函数：`$` `esc` `fmt(v,unit)` `xf(v)` `xText(x,y,s,c,a,tip)` `dotAnim` `dotsOn` `segDots` `xyLen` `xyPath`。
- 交互变更后重绘 `#xscene`；数值用 `fmt`（避免把小数四舍五入成 0）；所有控件和图形元素加 data-tip 说明。

## 硬性质量规则（审查教训）
1. 物理量数值、单位、公式适用条件必须写对并注明条件。
2. 视觉元素含义首次出现必须用字幕或 tip 说明。
3. 文字不得压图、不得超出画布（画布默认 680×540，实验台 680×320）。
4. 动画速度/数量比例要和物理量比例一致；类比必须标注「只是类比」。
5. meta.json 的 simplifications 写清所有简化；sources 至少含教材 PDF 对应章节 + 一个公开来源。

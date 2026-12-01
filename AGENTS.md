# 高中物理可视化讲解 · 项目说明

把全部高中物理按节的核心概念做成可视化讲解（分步动画导览 + 交互实验台），知识点共享一份内容，按六个教材版本（人教版、教科版、沪科技版、沪科教版、粤教版、鲁科版）的册/章/节结构挂载导航。教材原件在 `E:\物理教科书`。

## 目录结构

- `engine/` — 模板引擎：`core.css`、`core-pre.js`（导览开始前）、`core-post.js`（导览/播放器运行时+实验台辅助）、`template.html`、`primitives-*.js`（元件包，目前有 electric）
- `topics/<id>/` — 每个知识点一个文件夹：`meta.json`（标题/副标题/画布/开始提示/元件包/简化说明/来源）、`scene.js`（导览 chapter/step 定义）、`explorer.html`（实验台 DOM，可选）、`explorer.js`（实验台逻辑，须暴露 `initExplorer()`，可选）
- `data/` — `topics.json`（110 个知识点注册表）、`structure-*.json`（六版本教材章/节结构）、`topic-map.json`（节→知识点映射，键格式 `版本|册|章|节`）、`toc-raw/`（教材目录页原始提取文本）
- `site/` — 生成产物：`topics/<id>.html`（独立单文件讲解）、`index.html`（目录站）
- `tools/` — `build.py`（构建）、`verify.py`（浏览器自动验证）、`build_index.py`（生成目录站）
- `verification/` — 验证截图和报告

## 常用命令

```bash
cd /e/物理可视化
python tools/build.py              # 构建全部知识点；加 id 只构建一个
python tools/build_index.py        # 重新生成目录站
python -m http.server 8766 --bind 127.0.0.1   # 本地预览（后台）
python tools/verify.py             # 浏览器验证全部；加 id 只验一个
```

## 做一个新知识点的流程（质量底线，来自电路讲解的审查教训）

1. 在 `data/topics.json` 确认 id 和标题；新建 `topics/<id>/` 四个文件。scene.js 写法直接参照 `topics/circuit-basics/scene.js`。
2. 物理事实必须查证：优先用 `E:\物理教科书` 里对应教材 PDF（pymupdf 可读），其次 OpenStax 等公开来源；来源写进 meta.json 的 sources。类比和简化必须明确标注。
3. `python tools/build.py <id>` 后用浏览器实际点开验证：`python tools/verify.py <id>` 必须全过，还要人工看首末步截图有没有文字重叠、图形断裂。
4. 易踩的坑（审查真实发现）：元件必须在视觉上真正接入电路/装置；并联类图不能画出短路直通线；小数值不能四舍五入成 0（用 2-3 位有效数字，非精确用 ≈）；文字标签不能压图；动画速度比例要和物理量比例一致；圆点/箭头的含义第一次在画面出现就要说明；公式适用条件（如均匀导体）要写清。
5. 做完一个知识点的初稿后，让独立审查代理（subagent）核对事实、教学性和浏览器行为，修复发现后才算完成。

## 导航数据维护

- 教材结构变化改 `data/structure-*.json`；节与知识点的对应改 `data/topic-map.json`；改完跑 `python tools/build_index.py`。
- 教科版必修三、选必二、选必三缺教材 PDF，节名未提取（章名有）。

## 借鉴物理实验工作台（chuspeeism/physics-lab-workbench）的增强设计

2026 年评估了初中物理实验工作台仓库后决定借鉴的功能（3D/three.js 不采用——本项目是 2D SVG 概念动画，定位不同）：

1. **边做边问（引导任务卡）**：每个实验台配 3～6 张任务卡，结构为 task（做什么）/ keep（控制什么不变）/ watch（观察什么）。让实验台从自由玩耍变成有引导的探究。新知识点必做；已完成知识点逐步补。
2. **教学设计卡（hook/ladder/pit）**：meta.json 中可选的 hook（钩子问题）/ ladder（脚手架步骤）/ pit（学生易掉的坑）三卡，渲染在页面上。新知识点必做。
3. 数据记录表（实验类知识点后续再做）；错题集（站点级页面，后续里程碑再做）。

实施状态：框架已完成并在 point-mass-reference 试点通过；之后新知识点必须带任务卡和教学设计卡，已完成知识点逐步回填。

### 引导任务卡（新知识点必做）

在 `topics/<id>/explorer.html` 希望任务卡出现的位置放一组：

<script type="application/json" data-guided-tasks>
[
  {"task":"做什么操作","keep":"保持什么不变","watch":"观察什么现象"}
]
</script>

要求：3～6 张；每个实验台最多一组；task/keep/watch 三字段齐全；只写纯文本不写 HTML、不含 {{ }}；格式错误会构建失败。任务必须能用实验台现有控件真实完成；写之前检查读数是否随时间或往返运动变化。勾选状态纯前端、不持久化。

### 教学设计卡（新知识点必做）

meta.json 增加字段：

"teachingDesign":{
  "hook":["标题","内容","操作线"],
  "ladder":["标题","内容","操作线"],
  "pit":["标题","内容","操作线"]
}

三项必须齐全，每项三段纯文本。渲染在「简化说明」之前。pit 写该知识点真实的经典误区。


# 高中物理可视化讲解

把人教版高中物理（必修 + 选择性必修）110 个核心知识点做成可视化讲解：每个知识点包含分步动画导览（SVG 分步动画 + 旁白式讲解）和交互实验台（可拖动、可调参的探究面板），并按六个教材版本（人教版、教科版、沪科技版、沪科教版、粤教版、鲁科版）的册/章/节结构挂载导航。

## 目录结构

- `engine/` — 模板引擎（core.css、core-pre.js、core-post.js、template.html、primitives-*.js 元件包）
- `topics/<id>/` — 每个知识点：`meta.json`（标题/教学设计卡/来源）、`scene.js`（导览步骤）、`explorer.html` + `explorer.js`（交互实验台）
- `data/` — `topics.json`（知识点注册表）、`structure-*.json`（教材章/节结构）、`topic-map.json`、`toc-raw/`
- `tools/` — `build.py`（构建）、`verify.py`（Playwright 浏览器验证）、`build_index.py`（生成目录站）
- `site/` — 构建产物（生成后不入库）
- `verification/` — 验证截图（不入库）

## 使用

```bash
pip install -r tools/requirements.txt   # 如有依赖清单
python tools/build.py                   # 构建全部知识点到 site/
python tools/build_index.py             # 生成目录站 site/index.html
python -m http.server 8766              # 本地预览
```

打开 http://127.0.0.1:8766/site/index.html 即可浏览；构建产物是纯静态 HTML，也可以直接双击 `site/index.html` 离线查看。

每个知识点页面包含：分步动画导览（播放/暂停/拖动时间线）、交互实验台（含引导任务卡）、教学设计卡（钩子/脚手架/易错点）和简化说明。

## 新增知识点流程

详见 `AGENTS.md`：确认 `data/topics.json` 中的 id → 新建 `topics/<id>/` 四个文件 → 物理事实对照教材原文核对并写入 meta.json sources → `python tools/build.py <id>` → `python tools/verify.py <id>` 深浅色全过 → 独立审查。

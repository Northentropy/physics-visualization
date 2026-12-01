"""把 topics/<id>/ 组装成独立单文件 HTML，输出到 site/topics/<id>.html。
用法: python tools/build.py [topic-id]   （不带参数则构建全部）"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENG = ROOT / 'engine'
SITE = ROOT / 'site' / 'topics'


def esc_html(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def esc_attr(s):
    return esc_html(s).replace('"', '&quot;')


GUIDE_RE = re.compile(
    r'<script\b(?=[^>]*type=["\']application/json["\'])(?=[^>]*\bdata-guided-tasks\b)[^>]*>(.*?)</script>',
    re.IGNORECASE | re.DOTALL)


def check_text(value, where):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f'{where} 必须是非空文字')
    if '{{' in value or '}}' in value:
        raise ValueError(f'{where} 不能包含模板占位符括号 {{{{ }}}}')
    return value.strip()


def guided_tasks_html(raw, topic_id):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f'{topic_id}: 引导任务卡 JSON 无效: {e.msg}') from e
    if not isinstance(data, list) or not 3 <= len(data) <= 6:
        raise ValueError(f'{topic_id}: 引导任务卡必须是 3～6 张')
    cards = []
    for i, item in enumerate(data, 1):
        if not isinstance(item, dict):
            raise ValueError(f'{topic_id}: 第 {i} 张任务卡必须是对象')
        row = {}
        for key in ('task', 'keep', 'watch'):
            row[key] = check_text(item.get(key), f'{topic_id} 第 {i} 张任务卡的 {key}')
        cards.append(f'''<article class="gt-card">
<div class="gt-top"><span class="gt-num">任务 {i}</span><label class="gt-done"><input type="checkbox" aria-label="{esc_attr(f'标记第 {i} 张任务卡完成')}"><span>完成</span></label></div>
<p class="gt-row"><span class="gt-k">做什么</span><span>{esc_html(row['task'])}</span></p>
<p class="gt-row"><span class="gt-k">保持</span><span>{esc_html(row['keep'])}</span></p>
<p class="gt-row"><span class="gt-k">观察</span><span>{esc_html(row['watch'])}</span></p>
</article>''')
    return '<div class="guided-tasks" aria-labelledby="guidedTasksTitle"><div class="gt-head"><h3 id="guidedTasksTitle">边做边问</h3><p>按顺序动手做，完成一张勾一张。刷新后勾选状态会清空。</p></div><div class="gt-list">' + ''.join(cards) + '</div></div>'


def render_guided_tasks(explorer_html, topic_id):
    matches = list(GUIDE_RE.finditer(explorer_html))
    if len(matches) > 1:
        raise ValueError(f'{topic_id}: 一个实验台只能放一组引导任务卡')
    if not matches:
        return explorer_html
    return explorer_html[:matches[0].start()] + guided_tasks_html(matches[0].group(1), topic_id) + explorer_html[matches[0].end():]


def teaching_design_html(meta, topic_id):
    design = meta.get('teachingDesign')
    if design is None:
        return ''
    if not isinstance(design, dict):
        raise ValueError(f'{topic_id}: teachingDesign 必须是对象')
    labels = {
        'hook': '钩子 · 先想一想',
        'ladder': '梯子 · 这样想',
        'pit': '坑 · 易错提醒',
    }
    cards = []
    for key in ('hook', 'ladder', 'pit'):
        value = design.get(key)
        if not isinstance(value, list) or len(value) != 3:
            raise ValueError(f'{topic_id}: teachingDesign.{key} 必须是 [标题, 内容, 操作线]')
        title, body, action = [check_text(v, f'{topic_id} teachingDesign.{key}') for v in value]
        cards.append(f'''<article class="td-card td-{key}">
<div class="td-label">{labels[key]}</div>
<h3>{esc_html(title)}</h3>
<p>{esc_html(body)}</p>
<div class="td-flow"><span>操作线</span>{esc_html(action)}</div>
</article>''')
    return '<section class="teaching-design" aria-label="教学设计"><div class="td-grid">' + ''.join(cards) + '</div></section>'


def build(topic_id):
    td = ROOT / 'topics' / topic_id
    meta = json.loads((td / 'meta.json').read_text(encoding='utf-8'))
    tpl = (ENG / 'template.html').read_text(encoding='utf-8')
    css = (ENG / 'core.css').read_text(encoding='utf-8')
    pre = (ENG / 'core-pre.js').read_text(encoding='utf-8')
    post = (ENG / 'core-post.js').read_text(encoding='utf-8')

    packs = ''
    for p in meta.get('packs', []):
        packs += (ENG / f'primitives-{p}.js').read_text(encoding='utf-8') + '\n'

    scene = (td / 'scene.js').read_text(encoding='utf-8') if (td / 'scene.js').exists() else ''
    explorer_js = (td / 'explorer.js').read_text(encoding='utf-8') if (td / 'explorer.js').exists() else ''
    topic_js = scene + '\n' + explorer_js

    explorer_section = ''
    if (td / 'explorer.html').exists():
        explorer_section = render_guided_tasks((td / 'explorer.html').read_text(encoding='utf-8'), topic_id)

    sources = '\n'.join(
        f'<li><a href="{s["url"]}" target="_blank" rel="noopener">{esc_html(s["label"])}</a>：{esc_html(s.get("note", ""))}</li>'
        for s in meta.get('sources', []))

    out = tpl
    for k, v in {
        '{{TITLE}}': esc_html(meta['title']),
        '{{SUBTITLE}}': esc_html(meta.get('subtitle', '')),
        '{{VIEWBOX}}': meta.get('viewBox', '0 0 680 540'),
        '{{HINT_X}}': str(meta.get('hintX', 340)),
        '{{HINT_Y}}': str(meta.get('hintY', 270)),
        '{{START_HINT}}': esc_html(meta.get('startHint', '按播放开始')),
        '{{EXPLORER_SECTION}}': explorer_section,
        '{{TEACHING_DESIGN}}': teaching_design_html(meta, topic_id),
        '{{SIMPLIFICATIONS}}': esc_html(meta.get('simplifications', '')),
        '{{SOURCES}}': sources,
        '{{CSS}}': css,
        '{{CORE_PRE}}': pre,
        '{{PACKS}}': packs,
        '{{TOPIC_JS}}': topic_js,
        '{{CORE_POST}}': post,
    }.items():
        assert k in out, f'模板缺少占位符 {k}'
        out = out.replace(k, v)
    assert '{{' not in out, '有未替换的占位符: ' + out[out.index('{{'):out.index('{{')+60]

    SITE.mkdir(parents=True, exist_ok=True)
    target = SITE / f'{topic_id}.html'
    target.write_text(out, encoding='utf-8')
    print(f'built {target} ({len(out)} chars)')
    return target


if __name__ == '__main__':
    if len(sys.argv) > 1:
        ids = sys.argv[1:]
    else:
        ids = [d.name for d in (ROOT / 'topics').iterdir()
               if d.is_dir() and (d / 'meta.json').exists()]
    for tid in ids:
        build(tid)

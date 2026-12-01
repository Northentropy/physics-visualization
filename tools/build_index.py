"""生成目录站 site/index.html：按版本→册→章→节导航，节下挂共享知识点讲解。
数据来源：
  data/structure-*.json   各版本教材结构（章/节）
  data/topic-map.json     节→知识点映射：{"人教版|必修第一册|第一章 运动的描述|1.质点 参考系": ["point-mass"]}
  data/topics.json        知识点注册表：{"topics":[{"id","title","area"}]}
已构建的判断：site/topics/<id>.html 存在。未构建的显示「待制作」。
用法: python tools/build_index.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'


def load_structures():
    out = {}
    for f in DATA.glob('structure-*.json'):
        d = json.loads(f.read_text(encoding='utf-8'))
        out.update(d)
    return out


def main():
    structures = load_structures()
    tmap = {}
    if (DATA / 'topic-map.json').exists():
        tmap = json.loads((DATA / 'topic-map.json').read_text(encoding='utf-8'))
    topics = {}
    if (DATA / 'topics.json').exists():
        for t in json.loads((DATA / 'topics.json').read_text(encoding='utf-8'))['topics']:
            topics[t['id']] = t
    built = {p.stem for p in (ROOT / 'site' / 'topics').glob('*.html')}

    editions = list(structures.keys())
    data_js = json.dumps({'structures': structures, 'map': tmap, 'topics': topics, 'built': sorted(built)}, ensure_ascii=False)

    html = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>高中物理可视化讲解</title>
<style>
:root{--bg:oklch(.97 0 0);--surface:oklch(.994 0 0);--text:oklch(.097 0 0);--text2:oklch(.097 0 0/.64);--border:oklch(0 0 0/.09);--sunk:oklch(0 0 0/.045);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:oklch(.145 0 0);--surface:oklch(.205 0 0);--text:oklch(.985 0 0);--text2:oklch(.985 0 0/.64);--border:oklch(1 1 1/.12);--sunk:oklch(1 1 1/.05);color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:400 15px/1.6 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:900px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:24px;margin:0 0 4px}.sub{color:var(--text2);font-size:14px;margin-bottom:16px}
.edbar{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 18px}
.edbar button{font:inherit;padding:6px 16px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:var(--text2);cursor:pointer}
.edbar button.on{background:var(--text);color:var(--bg);border-color:transparent}
.vol{margin:18px 0 6px;font-size:17px;font-weight:650}
.chapter{background:var(--surface);border:1px solid var(--border);border-radius:12px;margin:8px 0;padding:10px 14px}
.chapter h3{margin:0 0 6px;font-size:15px}
.sec{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;padding:5px 0;border-top:1px dashed var(--border)}
.sec:first-of-type{border-top:none}
.sec .name{font-size:14px;color:var(--text2);min-width:220px}
.chip{display:inline-block;font-size:13px;padding:2px 12px;border-radius:999px;background:var(--sunk);color:var(--text);text-decoration:none;border:1px solid var(--border)}
a.chip:hover{background:var(--text);color:var(--bg)}
.chip.todo{opacity:.45;cursor:default}
.miss{color:var(--text2);font-size:13px}
.stats{font-size:13px;color:var(--text2);margin:4px 0 0}
</style>
</head>
<body>
<main>
<h1>高中物理可视化讲解</h1>
<p class="sub">按教材版本浏览。每个知识点是分步动画导览加交互实验台；多个版本共享同一份讲解。</p>
<div class="edbar" id="edbar"></div>
<div class="stats" id="stats"></div>
<div id="tree"></div>
</main>
<script>
const DATA = """ + data_js + """;
const edbar=document.getElementById('edbar'),tree=document.getElementById('tree');
const editions=Object.keys(DATA.structures);
editions.forEach((e,i)=>{const b=document.createElement('button');b.textContent=e;b.onclick=()=>show(e);edbar.appendChild(b);if(i===0)b.classList.add('on')});
function key(ed,vol,ch,sec){return ed+'|'+vol+'|'+ch+'|'+sec}
function show(ed){
 [...edbar.children].forEach(b=>b.classList.toggle('on',b.textContent===ed));
 const st=DATA.structures[ed];let html='',done=0,total=0;
 for(const vol of st.volumes){
  html+=`<div class="vol">${vol.volume}</div>`;
  for(const ch of vol.chapters){
   html+=`<div class="chapter"><h3>${ch.chapter}</h3>`;
   if(!ch.sections||!ch.sections.length)html+=`<div class="miss">节目录暂未提取</div>`;
   for(const sec of ch.sections||[]){
    const ids=DATA.map[key(ed,vol.volume,ch.chapter,sec)]||[];
    total+=ids.length?1:0;
    const chips=ids.map(id=>{
     const t=DATA.topics[id],ok=DATA.built.includes(id);
     if(ok)done++;
     const label=t?t.title:id;
     return ok?`<a class="chip" href="topics/${id}.html">${label}</a>`:`<span class="chip todo">${label} · 待制作</span>`;
    }).join('');
    html+=`<div class="sec"><span class="name">${sec}</span>${chips||'<span class="miss">—</span>'}</div>`;
   }
   html+='</div>';
  }
 }
 tree.innerHTML=html;
 document.getElementById('stats').textContent='';
}
show(editions[0]);
</script>
</body>
</html>"""
    (ROOT / 'site').mkdir(exist_ok=True)
    (ROOT / 'site' / 'index.html').write_text(html, encoding='utf-8')
    print('index built, editions:', editions)


if __name__ == '__main__':
    main()

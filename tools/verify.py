"""对 site/topics/*.html 做浏览器自动验证。
用法: python tools/verify.py [topic-id]   （不带参数验证全部）
检查：脚本错误、全时间线 stateAt 异常/NaN、播放控制与键盘、实验台渲染、深浅色。
截图存 verification/<id>-*.png。"""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'verification'
OUT.mkdir(exist_ok=True)

SWEEP_JS = """(()=>{const bad=[];for(let tt=0;tt<TOTAL;tt+=.25){try{const{S}=stateAt(tt);for(const[id,it]of Object.entries(S)){for(const[k,v]of Object.entries(it)){if(typeof v==='number'&&!Number.isFinite(v))bad.push([tt,id,k])}}}catch(e){bad.push([tt,e.message])}}return bad})()"""


def potential_difference_checks(page):
    """potential-difference 审查问题的几何与交互回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    try:
        s3 = state(2)
        xs = [line[0][0] for line in s3['eq3a']['lines']]
        if abs(s3['a3']['x'] - xs[0]) > .1 or abs(s3['b3']['x'] - xs[1]) > .1:
            fail.append('回归: 第3步 A/B 未落在等势线上')
    except Exception:
        fail.append('回归: 第3步等势线检查对象缺失')

    try:
        s4 = state(3)
        if abs(s4['b04']['x'] - 330) > .1 or abs(s4['a04']['x'] - 480) > .1 or abs((s4['a04']['x'] - s4['b04']['x']) - 150) > .1:
            fail.append('回归: 零点平移后 A/B 读数位置错误')
    except Exception:
        fail.append('回归: 零点平移检查对象缺失')

    try:
        s8 = state(9)
        a, b, c = s8['pt80'], s8['pt81'], s8['pt82']
        ratio = (b['x'] - c['x']) / (b['x'] - a['x'])
        if abs(ratio - 2.5) > .01:
            fail.append('回归: 例题图水平间距比例错误')
    except Exception:
        fail.append('回归: 例题图比例检查对象缺失')

    try:
        s10 = state(9)
        if s10['pa10']['type'] != 'pdPoint' or s10['pb10']['type'] != 'pdPoint':
            fail.append('回归: 第10步缺少测量点')
    except Exception:
        fail.append('回归: 第10步测量点缺失')

    try:
        s2 = state(1)
        if abs(s2['fld2'].get('lineOp', 1) - .48) > .001:
            fail.append('回归: pdUniform 透明度未传入 fieldLines')
    except Exception:
        fail.append('回归: pdUniform 透明度检查对象缺失')

    tasks = page.evaluate("document.querySelector('script[data-guided-tasks]')?.textContent||''")
    if '复位 A、B、q' in tasks:
        fail.append('回归: 任务卡仍写“复位 A、B、q”')

    page.click('[data-pdfield="positive"]')
    page.evaluate("document.getElementById('pdQ').value=2;document.getElementById('pdQ').dispatchEvent(new Event('input',{bubbles:true}))")
    page.wait_for_timeout(50)
    circles = page.evaluate("""[...document.querySelectorAll('#xscene circle')].map(c=>({cx:+c.getAttribute('cx'),cy:+c.getAttribute('cy'),r:+c.getAttribute('r')})).filter(c=>c.r>100)""")
    if not circles or any(c['cx'] - c['r'] < 0 or c['cx'] + c['r'] > 680 or c['cy'] - c['r'] < 0 or c['cy'] + c['r'] > 430 for c in circles):
        fail.append('回归: 点电荷最大等势圆被裁')
    if '等势圆间距仅示意' not in page.evaluate("document.getElementById('xscene').textContent"):
        fail.append('回归: 点电荷等势圆间距说明缺失')

    page.click('#pdToB')
    page.wait_for_timeout(40)
    if page.evaluate("document.querySelectorAll('#xscene polyline').length") != 0:
        fail.append('回归: q到B 瞬移仍画路径线')

    page.click('[data-pdfield="uniform"]')
    page.wait_for_timeout(50)
    xs = page.evaluate("""[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('x1')===l.getAttribute('x2')&&l.getAttribute('y1')==='58'&&l.getAttribute('y2')==='338').map(l=>+l.getAttribute('x1')).sort((a,b)=>a-b)""")
    if len(xs) < 2 or any(abs((xs[i + 1] - xs[i]) - 110) > .1 for i in range(len(xs) - 1)):
        fail.append('回归: 匀强电场等势线间距不等')

    svg = page.locator('#xsvg')
    svg.scroll_into_view_if_needed()
    box = svg.bounding_box()

    def xy(x, y):
        return box['x'] + x / 680 * box['width'], box['y'] + y / 430 * box['height']

    sx, sy = xy(220, 185)
    ex, ey = xy(520, 430)
    page.mouse.move(sx, sy)
    page.mouse.down()
    page.mouse.move(ex, ey, steps=8)
    page.mouse.up()
    page.wait_for_timeout(50)
    cy = float(page.evaluate("document.querySelector('#xscene circle[fill=\"#7c3aed\"]')?.getAttribute('cy')||0"))
    if abs(cy - 270) > .5:
        fail.append('回归: 底部极端拖动未钳制在安全范围')
    return fail


def multimeter_checks(page):
    """multimeter 的表盘几何、真实读数和错误操作后果回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: multimeter 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: multimeter 任务卡或教学设计卡数量错误')
        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        if s8.get('bat8', {}).get('type') != 'mmHBattery' or s8.get('rx8', {}).get('type') != 'resistor':
            fail.append('回归: 欧姆挡原理图内部电池或 Rx 缺失')
        w8 = s8.get('ow8', {}).get('lines', [])
        if len(w8) < 4 or w8[0][1][0] != 200 or w8[1][0][0] != 240 or w8[2][-1][0] != 466 or w8[3][0][0] != 394:
            fail.append('回归: 欧姆挡原理图导线未接到表头或 Rx 端点')
        if s8.get('blackdot8', {}).get('x') != 466 or s8.get('reddot8', {}).get('x') != 394:
            fail.append('回归: 欧姆挡红黑表笔触点未落在 Rx 端点')

        s3 = page.evaluate('stateAt(BEATS[2].t1-.02).S')
        wv = s3.get('vw3', {}).get('lines', [])
        wa = s3.get('aw3', {}).get('lines', [])
        if len(wv) < 2 or wv[0][1][0] != 152 or wv[1][0][0] != 192:
            fail.append('回归: 电压表改装图导线未接到表头边缘')
        if len(wa) < 2 or wa[0][1][0] != 496 or wa[1][0][0] != 536:
            fail.append('回归: 电流表改装图导线未接到表头边缘')
        if s3.get('vr3', {}).get('label') == s3.get('ar3', {}).get('label'):
            fail.append('回归: 分压电阻和分流电阻仍同名')

        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S')
        if '测电压、电流' not in s4.get('range4', {}).get('tip', ''):
            fail.append('回归: 操作链中的较大量程试测未限定在电压、电流测量')
        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        rows = s12.get('sum123', {}).get('rows', [])
        if len(rows) < 3 or '电压、电流' not in rows[1]:
            fail.append('回归: 较大量程试测未限定在电压、电流测量')
        cap12 = page.evaluate('BEATS[11].cap')
        if '与电源及其他通路分离' not in cap12 or '必要时断开元件一端' not in cap12:
            fail.append('回归: 带电测电阻安全表述不完整')

        page_text = page.evaluate('document.body.innerText + document.documentElement.innerHTML')
        for need in ['左黑右红是表笔插孔', '教学化固定偏移模型', '更换保险丝后继续']:
            if need not in page_text:
                fail.append(f'回归: 页面文案缺少“{need}”')
        if '黑表笔连接内部电源正极一侧' not in page.evaluate('document.documentElement.innerHTML'):
            fail.append('回归: 欧姆挡内部电源极性说明缺失')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: 移动端 SVG 字号规则缺失')

        def readout():
            return page.locator('#readout').inner_text()

        page.click('#mmMechZero')
        page.click('[data-mmrange="dcv10"]')
        page.click('#mmConnectGood')
        page.wait_for_timeout(40)
        if '3 V' not in readout() or '接线正确' not in readout():
            fail.append('回归: 电压测量读数不是 3 V')
        voltage_leads = page.evaluate("""[...document.querySelectorAll('#xscene path')].map(p=>p.getAttribute('d')||'').join('|')""")
        if 'L314' not in voltage_leads or 'L670' not in voltage_leads:
            fail.append('回归: 电压表笔未按左右端点分侧沿面板外侧绕行')

        page.click('[data-mmtarget="current"]')
        page.click('[data-mmrange="dca500m"]')
        page.click('#mmConnectGood')
        page.wait_for_timeout(40)
        if '0.248 A' not in readout() or '串联正确' not in readout():
            fail.append('回归: 电流测量读数不是 0.248 A')
        if '串入电表后灯泡电流约 0.248 A' not in readout():
            fail.append('回归: 电流真实值未按串入电表后的状态计算')
        lead_info = page.evaluate("""[...document.querySelectorAll('#xscene path')].map(p=>({d:p.getAttribute('d'),stroke:p.getAttribute('stroke'),width:p.getAttribute('stroke-width')})).filter(p=>p.stroke==='#dc2626'||p.stroke==='#1f2937'||p.stroke==='#f8fafc')""")
        if not any(p['stroke'] == '#f8fafc' for p in lead_info) or not any('L660' in (p['d'] or '') for p in lead_info) or not any('L670' in (p['d'] or '') for p in lead_info):
            fail.append('回归: 表笔线未沿面板外侧分行绕行，或黑色表笔缺少浅色衬底')
        socket_stroke = page.evaluate('document.querySelector(\'#xscene circle[cx="104"][cy="398"]\')?.getAttribute(\'stroke\')')
        if socket_stroke != '#f8fafc':
            fail.append('回归: 黑表笔插孔缺少深色模式可见描边')
        q_anchor = page.evaluate("""[...document.querySelectorAll('#xscene text')].find(t=>t.textContent==='Q 低电势端')?.getAttribute('text-anchor')""")
        if q_anchor != 'end':
            fail.append('回归: Q 低电势端标签未右对齐收口')

        page.click('#mmReset')
        page.click('[data-mmtarget="resistor"]')
        page.click('#mmPower')
        page.click('[data-mmrange="ohm10"]')
        page.click('#mmConnectGood')
        page.wait_for_timeout(40)
        if '本挡未调零' not in readout() or '约 47 Ω' in readout():
            fail.append('回归: 欧姆挡未调零没有产生错误读数提示')
        page.click('#mmShort')
        page.click('#mmOhmZero')
        page.click('#mmConnectGood')
        page.wait_for_timeout(40)
        if '约 47 Ω' not in readout() or '测量有效' not in readout():
            fail.append('回归: 欧姆调零后电阻读数不是 47 Ω')

        page.click('[data-mmtarget="diode"]')
        page.click('[data-mmrange="ohm10"]')
        page.click('#mmShort')
        page.click('#mmOhmZero')
        page.click('#mmConnectGood')
        page.wait_for_timeout(40)
        if '80 Ω' not in readout():
            fail.append('回归: 二极管正向表观电阻缺失')
        page.click('#mmConnectBad')
        page.wait_for_timeout(40)
        if '∞ Ω' not in readout():
            fail.append('回归: 二极管反向电阻不是接近无穷大')

        page.click('#mmReset')
        page.click('[data-mmtarget="current"]')
        page.click('[data-mmrange="dca500m"]')
        page.click('#mmConnectBad')
        page.wait_for_timeout(40)
        if '模拟保护熔断' not in readout():
            fail.append('回归: 电流挡并联危险后果缺失')
        if not page.evaluate("document.getElementById('mmFuse').classList.contains('on')"):
            fail.append('回归: 保险丝熔断后更换按钮未高亮')
    except Exception as e:
        fail.append(f'multimeter 回归检查执行失败: {e}')
    return fail


def circuit_energy_checks(page):
    """circuit-energy 审查问题的几何、数值与任务预设回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    try:
        s4 = state(3)
        if s4['heat4']['x1'] <= 500 or s4['heat4']['x2'] <= 500:
            fail.append('回归: 第4步热量箭头穿入右侧导线')
        if 'c4rl' not in s4 or '电热元件' not in s4['c4rl']['s']:
            fail.append('回归: 第4步电热元件名称缺失')
    except Exception:
        fail.append('回归: 第4步电路检查对象缺失')

    try:
        s6 = state(5)
        if s6['non6t']['x'] <= s6['non6']['x'] + s6['non6']['w']:
            fail.append('回归: 第6步窄内能标签未移到能量条外')
        if s6['non6t']['s'] != '内能 22 W':
            fail.append('回归: 第6步窄内能标签文字缺失')
    except Exception:
        fail.append('回归: 第6步能量条标签检查对象缺失')

    try:
        s7 = state(6)
        motor_x = s7['c7m']['x']
        fan_x = s7['fan7']['x']
        if abs((fan_x - 64) - (motor_x + 28)) > .1:
            fail.append('回归: 第7步电动机转轴未接到风扇')
        if s7['pm7']['y1'] != 170 or s7['pm7']['y2'] != 170 or s7['pm7']['x2'] <= s7['pm7']['x1']:
            fail.append('回归: 第7步机械能箭头未沿转轴向右')
        if s7['ph7']['x1'] <= 500 and s7['ph7']['y2'] > 240:
            fail.append('回归: 第7步热功率箭头穿过底部导线')
    except Exception:
        fail.append('回归: 第7步电动机检查对象缺失')

    try:
        page.click('#cePresetMotor')
        page.wait_for_timeout(50)
        txt = page.evaluate("document.getElementById('readout').innerText")
        for need in ['5 A', '1100 W', '10 W', '1090 W', '11 kJ', '100 J', '10.9 kJ']:
            if need not in txt:
                fail.append(f'回归: 教材电动机预设读数缺少 {need}')
                break
        page.evaluate("""(()=>{const u=document.getElementById('ceU'),r=document.getElementById('ceR');u.value=20;u.dispatchEvent(new Event('input',{bubbles:true}));r.value=5;r.dispatchEvent(new Event('input',{bubbles:true}))})()""")
        page.wait_for_timeout(50)
        txt = page.evaluate("document.getElementById('readout').innerText")
        svgtxt = page.evaluate("document.getElementById('xscene').textContent")
        if '堵转风险' not in txt or '堵转：全部转内能' not in txt:
            fail.append('回归: 堵转时读数缺少全部转内能风险警示')
        if '电流上限' not in txt or '已按堵转电流限制' not in txt:
            fail.append('回归: 堵转电流滑块被限制时缺少明示')
        if '堵转警示：电能全部转为内能' not in svgtxt:
            fail.append('回归: 堵转时图中缺少醒目警示')
        page.click('#cePresetMotor')
        page.wait_for_timeout(50)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '电流 I\n5 A' not in txt:
            fail.append('回归: 堵转后重新点击教材电动机预设不能恢复 5 A')
        page.click('#cePresetRes')
        page.wait_for_timeout(50)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '1100 W' not in txt or 'W电 = Q' not in txt:
            fail.append('回归: 纯电阻预设读数或能量核对缺失')
    except Exception as e:
        fail.append(f'回归: 实验台预设检查执行失败: {e}')
    return fail


def magnetic_field_lines_checks(page):
    """magnetic-field-lines 的方向、安培定则与实验台交互回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def set_xy(x, y):
        page.evaluate(
            "document.getElementById('mfX').value=%s;"
            "document.getElementById('mfX').dispatchEvent(new Event('input',{bubbles:true}));"
            "document.getElementById('mfY').value=%s;"
            "document.getElementById('mfY').dispatchEvent(new Event('input',{bubbles:true}))" % (x, y))
        page.wait_for_timeout(25)

    def set_current(v):
        page.evaluate(
            "document.getElementById('mfI').value=%s;"
            "document.getElementById('mfI').dispatchEvent(new Event('input',{bubbles:true}))" % v)
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: magnetic-field-lines 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: magnetic-field-lines 任务卡或教学设计卡数量错误')

        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        if abs(s7.get('cp7a', {}).get('angle', 0) + .82) > .01 or abs(s7.get('cp7b', {}).get('angle', 0) - .76) > .01:
            fail.append('回归: 条形磁体导览的小磁针方向错误')

        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        if s8.get('wireh8', {}).get('type') != 'mfWire' or s8.get('move8', {}).get('x1') != s8.get('move8', {}).get('x2'):
            fail.append('回归: 蹄形磁体步骤的导线或受力方向错误')

        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        if s10.get('thumb10', {}).get('type') != 'mfWire':
            fail.append('回归: 右手定则仍用纸面内箭头表示拇指')

        page.click('[data-mfmode="bar"]')
        page.wait_for_timeout(30)
        if not page.locator('#mfDirCtl').is_hidden() or not page.locator('#mfAmpCtl').is_hidden():
            fail.append('回归: 条形磁体模式仍显示电流控件')
        for x, y, want in [(0, 0, '右'), (0, 1, '左'), (2, 0, '右'), (-2, 0, '右')]:
            set_xy(x, y)
            if f'小磁针 N 极指向\n{want}' not in readout():
                fail.append(f'回归: 条形磁体 ({x},{y}) 处 N 极不是{want}')

        set_current(5)
        page.click('[data-mfmode="wire"]')
        page.click('[data-mfdir="1"]')
        for x, y, want in [(1, 0, '上'), (0, 1, '左'), (-1, 0, '下'), (0, -1, '右')]:
            set_xy(x, y)
            if f'小磁针 N 极指向\n{want}' not in readout():
                fail.append(f'回归: 流出纸面直导线 ({x},{y}) 处方向不是{want}')
        page.click('[data-mfdir="-1"]')
        for x, y, want in [(1, 0, '下'), (0, 1, '右'), (-1, 0, '上'), (0, -1, '左')]:
            set_xy(x, y)
            if f'小磁针 N 极指向\n{want}' not in readout():
                fail.append(f'回归: 流入纸面直导线 ({x},{y}) 处方向不是{want}')

        page.click('[data-mfmode="loop"]')
        page.click('[data-mfdir="1"]')
        for x, y, want in [(0, 0, '右'), (0, 1, '右'), (0, 1.2, '右'), (0, 1.8, '左')]:
            set_xy(x, y)
            if f'小磁针 N 极指向\n{want}' not in readout():
                fail.append(f'回归: 环形电流 ({x},{y}) 处方向不是{want}')
        page.click('[data-mfdir="-1"]')
        set_xy(0, 0)
        if '小磁针 N 极指向\n左' not in readout():
            fail.append('回归: 反向环形电流轴线磁场不是向左')

        page.click('[data-mfmode="solenoid"]')
        page.click('[data-mfdir="1"]')
        for x, y, want in [(0, 0, '右'), (0, .65, '右'), (2.4, 0, '右'), (0, 1.2, '左')]:
            set_xy(x, y)
            if f'小磁针 N 极指向\n{want}' not in readout():
                fail.append(f'回归: 螺线管 ({x},{y}) 处方向不是{want}')
        page.click('[data-mfdir="-1"]')
        set_xy(0, 0)
        if '小磁针 N 极指向\n左' not in readout():
            fail.append('回归: 反向螺线管内部磁场不是向左')
    except Exception as e:
        fail.append(f'magnetic-field-lines 回归检查执行失败: {e}')
    return fail


def lorentz_force_checks(page):
    """lorentz-force 的方向、sinθ 零化、几何接入和扫描光点回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    def reset(qsign='1', bdir='in', q='2', v='100', a='0', b='0.5'):
        page.click(f'[data-lfqsign="{qsign}"]')
        page.click(f'[data-lfbdir="{bdir}"]')
        for id, value in [('lfQ', q), ('lfV', v), ('lfA', a), ('lfB', b)]:
            setv(id, value)

    def explorer_lines_outside():
        return page.evaluate("""[...document.querySelectorAll('#xscene line')].filter(l=>{
            const xs=[+l.getAttribute('x1'),+l.getAttribute('x2')],ys=[+l.getAttribute('y1'),+l.getAttribute('y2')];
            return xs.some(v=>!Number.isFinite(v)||v<-20||v>700)||ys.some(v=>!Number.isFinite(v)||v<-20||v>450)
        }).length""")

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    try:
        if page.evaluate('BEATS.length') != 15:
            fail.append('回归: lorentz-force 导览不是 15 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: lorentz-force 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: lorentz-force 移动端 SVG 字号规则缺失')
        # rtCard 的首尾行中心必须留在卡片内，并保留文字高度所需边距。
        for bi in range(15):
            st = state(bi)
            for key, it in st.items():
                if not isinstance(it, dict) or it.get('type') != 'rtCard':
                    continue
                rows = it.get('rows', [])
                n = len(rows)
                if n < 2:
                    continue
                gap = min(it.get('gap') or 23, (it.get('h', 0) - 24) / (n - 1))
                edge_margin = it.get('h', 0) / 2 - (n - 1) * gap / 2
                if edge_margin < 7:
                    fail.append(f'回归: 第{bi + 1}步卡片 {key} 文字行可能出框')
                    break

        html = page.evaluate('document.documentElement.innerHTML')
        if '11-4-motion-of-a-charged-particle-in-a-magnetic-field' in html or '11-2-magnetic-fields-and-lines' not in html or '11-3-motion-of-a-charged-particle-in-a-magnetic-field' not in html:
            fail.append('回归: OpenStax 来源链接未使用有效的 11.2/11.3 页面')

        s1 = page.evaluate('stateAt(BEATS[0].t1-.02).S')
        if any(abs(p[1] - 235) <= 24 for p in s1.get('b1', {}).get('points', [])):
            fail.append('回归: 第1步磁感线符号压住通电导线')
        s2 = page.evaluate('stateAt(BEATS[1].t1-.02).S')
        beam_end = s2.get('beam2', {}).get('lines', [[[]]])[0][-1]
        if abs(beam_end[0] - 564) > .1:
            fail.append('回归: 电子束直线未延伸到倾斜荧光板')
        s3 = page.evaluate('stateAt(BEATS[2].t1-.02).S')
        if s3.get('b3in', {}).get('out') is not False or s3.get('b3out', {}).get('out') is not True:
            fail.append('回归: 第3步左右对照的磁场符号未正确反向')
        in_path = s3.get('beam3in', {}).get('lines', [[]])[0]
        out_path = s3.get('beam3out', {}).get('lines', [[]])[0]
        fin = s3.get('f3in', {})
        fout = s3.get('f3out', {})
        if not (in_path and out_path and in_path[-1][1] > in_path[0][1] and out_path[-1][1] < out_path[0][1] and fin.get('y2', 0) > fin.get('y1', 0) and fout.get('y2', 1) < fout.get('y1', 0)):
            fail.append('回归: 第3步反向磁场中轨迹或力箭头方向不一致')
        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        if '偏转线圈' not in s12.get('coillab12', {}).get('s', ''):
            fail.append('回归: 显像管偏转线圈缺少画面名称')
        beam12_end = s12.get('beam12', {}).get('lines', [[[]]])[0][-1]
        scr12 = s12.get('scr12', {}).get('lines', [[]])[0]
        near_o = min(math.hypot(p[0] - beam12_end[0], p[1] - beam12_end[1]) for p in scr12) if scr12 else 999
        if near_o > 3:
            fail.append('回归: 显像管中心电子束未接到荧光屏')
        s13 = page.evaluate('stateAt(BEATS[12].t1-.02).S')
        scr13 = s13.get('scr13', {}).get('lines', [[]])[0]
        for key in ['beamup13', 'beamdn13']:
            end = s13.get(key, {}).get('lines', [[[]]])[0][-1]
            near = min(math.hypot(p[0] - end[0], p[1] - end[1]) for p in scr13) if scr13 else 999
            if near > 2:
                fail.append(f'回归: 显像管偏转电子束 {key} 未接到荧光屏')
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        if s11.get('b11', {}).get('type') != 'lfZField' or s11.get('b11', {}).get('out') is not False:
            fail.append('回归: 不做功示意缺少向纸内的磁场')
        path11 = s11.get('path11', {}).get('lines', [[]])[0]
        work = s11.get('work11', {})
        if path11 and work and max(p[0] for p in path11) + 18 > work.get('x', 0) - work.get('w', 0) / 2:
            fail.append('回归: 不做功示意轨迹仍与公式卡片重叠')
        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        if s5.get('hand5', {}).get('type') != 'lfHand' or abs(s5.get('f5', {}).get('x1', 0) - 248) > .1 or abs(s5.get('f5', {}).get('x2', 0) - 248) > .1:
            fail.append('回归: 左手定则拇指与受力箭头未对齐')
        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        for i in range(4):
            f = s7.get('f7' + str(i), {})
            box = s7.get('box7' + str(i), {})
            if f and box and not (box['x'] + 5 <= f['x2'] <= box['x'] + box['w'] - 5 and box['y'] + 5 <= f['y2'] <= box['y'] + box['h'] - 5):
                fail.append('回归: 快问快答力箭头超出小图边框')
        s14 = page.evaluate('stateAt(BEATS[13].t1-.02).S')
        spot = s14.get('spot14', {})
        if not (178 <= spot.get('x', 0) <= 505 and 140 <= spot.get('y', 0) <= 365):
            fail.append('回归: 显像管扫描光点跑出发光区域')
        scan_lines = [s14.get('scan14' + str(i), {}).get('lines', [[]])[0] for i in range(8)]
        if any(len(p) < 2 or p[0][0] >= p[-1][0] for p in scan_lines):
            fail.append('回归: 显像管扫描线方向不一致')

        body = page.evaluate('document.body.innerText')
        for need in ['安培力是大量运动电荷所受洛伦兹力的宏观表现', '磁感线从掌心垂直进入', 'F = qvBsinθ', 'v∥B：不受洛伦兹力', '磁场力不做功', '每秒 50 场']:
            if need not in body and need not in page.evaluate('document.documentElement.innerHTML'):
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        reset()
        if '洛伦兹力方向\n向上' not in readout() or '1.00×10⁻⁴ N' not in readout():
            fail.append('回归: 默认正电荷向右、B 向纸内时方向或大小错误')
        xz_force_out = page.evaluate("document.querySelectorAll('#xscene circle[cx=\"628\"][cy=\"167\"][fill=\"#ea580c\"]').length")
        xz_force_in = page.evaluate("document.querySelectorAll('#xscene path[d=\"M623 162 L633 172 M633 162 L623 172\"]').length")
        yz_v_out = page.evaluate("document.querySelectorAll('#xscene circle[cx=\"482\"][cy=\"262\"][fill=\"#7c3aed\"]').length")
        if xz_force_out or not xz_force_in or not yz_v_out:
            fail.append('回归: 俯视/侧视图的垂直平面分量正负号错误')
        if explorer_lines_outside():
            fail.append('回归: 默认实验台存在超出画布的力箭头')
        page.click('[data-lfqsign="-1"]')
        page.wait_for_timeout(30)
        if '洛伦兹力方向\n向下' not in readout():
            fail.append('回归: 只换负电荷后力方向未反向')
        page.click('[data-lfbdir="out"]')
        page.wait_for_timeout(30)
        if '洛伦兹力方向\n向上' not in readout():
            fail.append('回归: 负电荷同时反转磁场后力方向未再次反向')

        reset('1', 'right')
        if '洛伦兹力方向\n不受力' not in readout() or 'sinθ\n0' not in readout() or '洛伦兹力大小\n0 N' not in readout():
            fail.append('回归: v 与 B 同向时未精确显示 sinθ=0、F=0')
        setv('lfA', '180')
        if '洛伦兹力方向\n不受力' not in readout() or 'sinθ\n0' not in readout() or '洛伦兹力大小\n0 N' not in readout():
            fail.append('回归: v 与 B 反向时未精确显示 sinθ=0、F=0')
        if explorer_lines_outside():
            fail.append('回归: v∥B 时实验台存在异常力箭头')
        setv('lfA', '90')
        if '洛伦兹力方向\n垂直纸面向内' not in readout():
            fail.append('回归: 正电荷 v 向上、B 向右时力方向不是向纸内')
        if 'F 向内' not in page.evaluate("document.getElementById('xscene').innerHTML"):
            fail.append('回归: 纯垂面受力时正视图缺少 F 向内符号')
        setv('lfA', '270')
        if '洛伦兹力方向\n垂直纸面向外' not in readout():
            fail.append('回归: 正电荷 v 向下、B 向右时力方向不是向纸外')
        if 'F 向外' not in page.evaluate("document.getElementById('xscene').innerHTML"):
            fail.append('回归: 纯垂面受力时正视图缺少 F 向外符号')
        setv('lfA', '90')
        page.click('[data-lfqsign="-1"]')
        page.wait_for_timeout(30)
        if '洛伦兹力方向\n垂直纸面向外' not in readout():
            fail.append('回归: 负电荷 v 向上、B 向右时力方向不是向纸外')
        reset('1', 'right', '2', '100', '60', '0.5')
        if 'sinθ\n0.866' not in readout() or '8.66×10⁻⁵ N' not in readout():
            fail.append('回归: 60° 夹角时 F=qvBsinθ 数值错误')
        setv('lfA', '30')
        if 'sinθ\n0.5' not in readout() or '5.00×10⁻⁵ N' not in readout():
            fail.append('回归: 30° 夹角时 F=qvBsinθ 数值错误')
        setv('lfV', '0')
        if 'v 与 B 夹角 θ\n无定义' not in readout() or 'sinθ\n无定义' not in readout() or '洛伦兹力方向\n静止，不受力' not in readout():
            fail.append('回归: v=0 时未显示夹角/sinθ 无定义和静止不受力')
        orange_count = page.evaluate("document.querySelectorAll('#xscene [stroke=\"#ea580c\"],#xscene [fill=\"#ea580c\"]').length")
        if orange_count:
            fail.append('回归: v=0 时仍绘制洛伦兹力图形')
    except Exception as e:
        fail.append(f'lorentz-force 回归检查执行失败: {e}')
    return fail


def magnetic_flux_checks(page):
    """magnetic-flux 的角度定义、磁通量数值和定义式实验台回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: magnetic-flux 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: magnetic-flux 任务卡或教学设计卡数量错误')
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        if abs(s10.get('coil9', {}).get('theta', 0) - 35) > .2:
            fail.append('回归: 倾斜磁通量步骤末态角度不是 35°')
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        if abs(s11.get('coil10', {}).get('theta', 1)) > .01 or s11.get('coil10', {}).get('showNormal') is not False:
            fail.append('回归: θ=0 关键情形几何或法线显示错误')
        if s11.get('side10', {}).get('type') != 'fxSideAngle':
            fail.append('回归: θ=0 关键情形缺少侧视角度小图')
        s8 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        if s8.get('side8', {}).get('type') != 'fxSideAngle':
            fail.append('回归: 穿过面积步骤缺少侧视角度小图')
        s7 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        if s7.get('side7dense', {}).get('type') != 'fxSideAngle':
            fail.append('回归: 磁感线疏密步骤缺少“交点穿过”侧视小图')
        if '距离很近' not in page.evaluate('BEATS[6].cap'):
            fail.append('回归: 匀强磁场示例缺少“距离很近”条件')
        html = page.evaluate('document.documentElement.innerHTML')
        for badtxt in ['F/(Il)', 'F=BIl', 'F = BIl']:
            if badtxt in html:
                fail.append(f'回归: 页面仍有易混淆写法“{badtxt}”')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: magnetic-flux 移动端 SVG 字号规则缺失')
        page.evaluate('seek(BEATS[9].t1-.02,false)')
        page.wait_for_timeout(40)
        conn_count = page.evaluate("document.querySelectorAll('section.walk svg line[stroke=\"#059669\"][stroke-dasharray=\"5 5\"]').length")
        if conn_count < 4:
            fail.append('回归: 导览投影面缺少四条对应顶点投影连线')
        page.evaluate('seek(BEATS[10].t1-.02,false)')
        page.wait_for_timeout(30)
        if page.evaluate("document.querySelectorAll('section.walk svg polygon[fill=\"#d97706\"]').length") != 0:
            fail.append('回归: θ=0 导览仍把平面画成正面矩形')

        page.click('[data-fxmode="flux"]')
        if page.evaluate("getComputedStyle(document.getElementById('defineControls')).display") != 'none':
            fail.append('回归: 磁通量模式仍显示定义实验控件')
        for id, value in [('fxB', '0.8'), ('fxS', '0.4'), ('fxT', '90')]:
            setv(id, value)
        if '0.32 Wb' not in readout() or '0.4 m²' not in readout():
            fail.append('回归: 垂直磁通量默认核算不是 0.32 Wb')
        xconn_count = page.evaluate("document.querySelectorAll('#xscene line[stroke=\"#059669\"][stroke-dasharray]').length")
        if xconn_count < 4:
            fail.append('回归: 实验台投影面缺少四条对应顶点投影连线')
        setv('fxT', '0')
        if '0 Wb' not in readout() or '0 m²' not in readout() or '90°' not in readout():
            fail.append('回归: 平面平行磁场时磁通量或法线夹角错误')
        zero_readout = readout()
        if '0/0，不能用该投影面积计算' not in zero_readout or '磁通密度 B\n0.80 T' not in zero_readout:
            fail.append('回归: θ=0 时磁通密度/undefined 比值说明错误')
        scene_txt = page.evaluate("document.getElementById('xscene').textContent")
        if 'θ=0°' not in scene_txt:
            fail.append('回归: 实验台 θ=0 侧视小图缺少零角度标注')
        if page.evaluate("document.querySelectorAll('#xscene polygon[fill=\"#d97706\"]').length") != 0:
            fail.append('回归: θ=0 实验台仍把平面画成正面矩形')
        for id, value in [('fxB', '1.6'), ('fxS', '0.8'), ('fxT', '90')]:
            setv(id, value)
        if '1.28 Wb' not in readout():
            fail.append('回归: 磁通量最大值核算不是 1.28 Wb')

        page.click('[data-fxmode="define"]')
        if page.evaluate("getComputedStyle(document.getElementById('fluxControls')).display") != 'none':
            fail.append('回归: 定义模式仍显示磁通量控件')
        for id, value in [('fxBD', '1'), ('fxI', '2'), ('fxL', '0.2')]:
            setv(id, value)
        first = readout()
        if '0.4 N' not in first or '比值 F/(I·l)\n1 T' not in first:
            fail.append('回归: 定义实验基准读数错误')
        setv('fxI', '4')
        if '比值 F/(I·l)\n1 T' not in readout():
            fail.append('回归: 改变电流后 F/(I·l) 未保持不变')
        setv('fxL', '0.4')
        if '比值 F/(I·l)\n1 T' not in readout():
            fail.append('回归: 改变导线长度后 F/(I·l) 未保持不变')
        setv('fxBD', '2')
        if '比值 F/(I·l)\n2 T' not in readout():
            fail.append('回归: 改变磁场后 F/(I·l) 未等于新 B')
        for id, value in [('fxBD', '.2'), ('fxI', '.5'), ('fxL', '.05')]:
            setv(id, value)
        min_len = page.evaluate("Math.abs(+document.querySelector('#xscene line[stroke=\"#ea580c\"]').getAttribute('x2')-+document.querySelector('#xscene line[stroke=\"#ea580c\"]').getAttribute('x1'))")
        for id, value in [('fxBD', '2'), ('fxI', '5'), ('fxL', '.5')]:
            setv(id, value)
        max_len = page.evaluate("Math.abs(+document.querySelector('#xscene line[stroke=\"#ea580c\"]').getAttribute('x2')-+document.querySelector('#xscene line[stroke=\"#ea580c\"]').getAttribute('x1'))")
        if max_len / max(min_len, 1) < 6 or '力箭头长度按对数压缩' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 定义模式力箭头缺少对数比例区分或说明')
        page.evaluate('seek(BEATS[11].t1-.02,false)')
        page.wait_for_timeout(30)
        body = page.evaluate('document.body.innerText')
        for need in ['倾角 θ 在本页中始终定义为线圈平面与磁场方向的夹角', 'Φ=B·S·cosθₙ', '1 Wb = 1 T·m²', '1 T = 1 N/(A·m)']:
            if need not in body:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
    except Exception as e:
        fail.append(f'magnetic-flux 回归检查执行失败: {e}')
    return fail


def em_induction_checks(page):
    """em-induction-intro 审查问题的回归检查。"""
    fail = []

    def state(frac):
        return page.evaluate(f'(()=>{{const b=BEATS[5];return stateAt(b.t0+(b.t1-b.t0)*{frac}).S}})()')

    try:
        insert = state(.25)
        hold = state(.49)
        pull = state(.75)
        end = state(.985)
        if not (insert['move6']['x2'] > insert['move6']['x1'] and pull['move6']['x2'] < pull['move6']['x1']):
            fail.append('回归: 第6步磁铁插入/拔出箭头方向错误')
        if not (hold['mag6']['x'] > insert['mag6']['x'] and pull['mag6']['x'] < hold['mag6']['x'] and end['mag6']['x'] < hold['mag6']['x']):
            fail.append('回归: 第6步磁铁没有按插入、停住、拔出的顺序运动')
        if 'move6' in hold or abs(hold['gal6']['def']) > .02:
            fail.append('回归: 第6步完全插入后的静止停顿状态错误')
        if not (hold['coil6']['flux'] > insert['coil6']['flux'] and pull['coil6']['flux'] < hold['coil6']['flux']):
            fail.append('回归: 第6步磁通量视觉量未随插入/拔出同步变化')
    except Exception as e:
        fail.append(f'回归: 第6步磁铁运动检查对象缺失: {e}')

    def horizontal_overlap(lines_a, lines_b):
        def horizontal(lines):
            out = []
            for path in lines:
                for p, q in zip(path, path[1:]):
                    if len(p) >= 2 and len(q) >= 2 and abs(p[1] - q[1]) < .01:
                        out.append((p[1], min(p[0], q[0]), max(p[0], q[0])))
            return out
        for ya, a1, a2 in horizontal(lines_a):
            for yb, b1, b2 in horizontal(lines_b):
                if abs(ya - yb) < .01 and min(a2, b2) - max(a1, b1) > 1:
                    return True
        return False

    try:
        s7 = page.evaluate('(()=>{const b=BEATS[6];return stateAt(b.t1-.02).S})()')
        if horizontal_overlap(s7['wire7a']['lines'], s7['wire7b']['lines']):
            fail.append('回归: 导览双线圈A/B导线仍有水平重合段')
    except Exception as e:
        fail.append(f'回归: 导览双线圈布线检查失败: {e}')

    try:
        page.click('[data-eimode="coils"]')
        page.wait_for_timeout(60)
        wires = page.evaluate("""[...document.querySelectorAll('#xscene polyline')].map(p=>({stroke:(p.getAttribute('stroke')||'').toLowerCase(),points:p.getAttribute('points').trim().split(/\\s+/).map(q=>q.split(',').map(Number))}))""")
        orange = [w['points'] for w in wires if w['stroke'] == '#d97706']
        green = [w['points'] for w in wires if w['stroke'] == '#059669']
        if horizontal_overlap(orange, green):
            fail.append('回归: 实验台双线圈A/B导线仍有水平重合段')
        if any(abs(x - 492) < .1 for line in green for x, y in line):
            fail.append('回归: 实验台B回路仍穿过变阻器端子区域')
    except Exception as e:
        fail.append(f'回归: 实验台双线圈布线检查失败: {e}')

    body = page.evaluate('document.body.innerText')
    if 'N 极朝线圈运动' in body:
        fail.append('回归: 第6步拔出阶段仍写“N极朝线圈运动”')

    try:
        page.click('[data-eimode="magnet"]')
        page.wait_for_timeout(60)
        readout = page.evaluate("document.getElementById('readout').innerText")
        if '磁通量不变：无持续感应电流' not in readout:
            fail.append('回归: 实验台静止初始结论不是“无持续感应电流”')
    except Exception as e:
        fail.append(f'回归: 实验台结论检查失败: {e}')
    return fail


def lenz_law_checks(page):
    """lenz-law 的四种实验方向、定律表述、右手定则和实验台符号约定回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('lenzData()')

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def explorer_text():
        return page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').innerText")

    def motion_lines():
        return page.evaluate("""[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#ea580c').map(l=>({y1:+l.getAttribute('y1'),y2:+l.getAttribute('y2')}))""")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: lenz-law 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: lenz-law 任务卡或教学设计卡数量错误')

        s1 = state(0)
        gal1 = s1.get('lz1gal', {})
        wires1 = s1.get('lz1wire', {}).get('lines', [])
        if len(wires1) == 2:
            left_end = wires1[0][-1]
            right_end = wires1[1][-1]
            if left_end != [gal1.get('x') - gal1.get('r'), gal1.get('y')] or right_end != [gal1.get('x') + gal1.get('r'), gal1.get('y')]:
                fail.append('回归: 第1步导线端点未接到电流计左右切点')
        else:
            fail.append('回归: 第1步电流计接线缺失')

        s2 = state(1)
        expected = [('lz20', 'N', 'ccw', 1), ('lz21', 'S', 'cw', 1), ('lz22', 'N', 'cw', -1), ('lz23', 'S', 'ccw', -1)]
        for prefix, pole, cur, motion_sign in expected:
            if s2.get(prefix + 'mag', {}).get('poleDown') != pole or s2.get(prefix + 'coil', {}).get('current') != cur:
                fail.append(f'回归: 第2步{prefix}磁极或电流方向错误')
            mv = s2.get(prefix + 'move', {})
            if not ((mv.get('y2', 0) - mv.get('y1', 0)) * motion_sign > 0):
                fail.append(f'回归: 第2步{prefix}插入/拔出箭头方向错误')
            meter_text = s2.get(prefix + 'cur', {}).get('s', '')
            want_meter = '右偏' if cur == 'ccw' else '左偏'
            if want_meter not in meter_text:
                fail.append(f'回归: 第2步{prefix}电流计偏转标注错误')

        s3 = state(2)
        if not (s3['lz3b00']['y2'] > s3['lz3b00']['y1'] and s3['lz3bi0']['y2'] < s3['lz3bi0']['y1']):
            fail.append('回归: 第3步N极插入时 B0向下、Bi向上 方向错误')
        if not (s3['lz3b01']['y2'] < s3['lz3b01']['y1'] and s3['lz3bi1']['y2'] > s3['lz3bi1']['y1']):
            fail.append('回归: 第3步S极插入时 B0向上、Bi向下 方向错误')
        s4 = state(3)
        if not (s4['lz4b00']['y2'] > s4['lz4b00']['y1'] and s4['lz4bi0']['y2'] > s4['lz4bi0']['y1']):
            fail.append('回归: 第4步N极拔出时 B0/Bi 未同向向下')
        if not (s4['lz4b01']['y2'] < s4['lz4b01']['y1'] and s4['lz4bi1']['y2'] < s4['lz4bi1']['y1']):
            fail.append('回归: 第4步S极拔出时 B0/Bi 未同向向上')

        rows = state(4).get('lz5table', {}).get('rows', [])
        want_rows = [
            ['甲 N极插入', '向下', '增大', '逆时针（俯视）', '向上'],
            ['乙 S极插入', '向上', '增大', '顺时针（俯视）', '向下'],
            ['丙 N极拔出', '向下', '减小', '顺时针（俯视）', '向下'],
            ['丁 S极拔出', '向上', '减小', '逆时针（俯视）', '向上'],
        ]
        if rows[1:] != want_rows:
            fail.append('回归: 第5步四种组合表方向错误')

        law_rows = state(5).get('lz6law', {}).get('rows', [])
        if ''.join(law_rows).replace(' ', '') != '楞次定律感应电流的磁场总要阻碍引起感应电流的磁通量的变化':
            fail.append('回归: 楞次定律原文卡片不完整')
        s10 = state(9)
        pts = s10.get('lz10loop', {}).get('lines', [[]])[0]
        if pts[:4] != [[370, 165], [370, 335], [530, 335], [530, 165]]:
            fail.append('回归: 例2矩形线圈 A→B→C→D→A 绕向错误')
        wire10 = s10.get('lz10wire', {}).get('lines', [[]])[0]
        if len(wire10) < 2 or not wire10[0][1] > wire10[-1][1]:
            fail.append('回归: 例2长直导线电流箭头未向上')
        s8 = state(9)
        chain8 = s8.get('lz8chain', {})
        coil8 = s8.get('lz8loop', {})
        if chain8 and coil8 and chain8.get('x', 0) + chain8.get('w', 0) > coil8.get('x', 0) - coil8.get('w', 0) / 2 - 15:
            fail.append('回归: 第8步能量链与线圈间距不足')
        s11 = state(10)
        if s11.get('lz11rod', {}).get('type') != 'lzRodScene':
            fail.append('回归: 第11步切割磁感线装置缺失')
        else:
            rod11 = s11['lz11rod']
            card_lefts = [s11.get(k, {}).get('x', 999) - s11.get(k, {}).get('w', 0) / 2 for k in ['lz11s1', 'lz11s2', 'lz11s3']]
            if rod11.get('x', 0) + rod11.get('w', 0) > min(card_lefts) - 10:
                fail.append('回归: 第11步导轨场景与右侧步骤卡间距不足')
        page.evaluate('seek(BEATS[10].t1-.02,false)')
        page.wait_for_timeout(20)
        vgeom = page.evaluate("""(()=>{const l=[...document.querySelectorAll('#dyn line')].find(q=>q.getAttribute('stroke')==='#ea580c');const p=[...document.querySelectorAll('#dyn path')].find(q=>q.getAttribute('fill')==='#ea580c');if(!l||!p)return null;const b=p.getBBox();return{x2:+l.getAttribute('x2'),headMid:b.x+b.width/2}})()""")
        if not vgeom or vgeom['headMid'] < vgeom['x2'] - 5:
            fail.append('回归: 切割磁感线速度箭头头部不在运动方向末端')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['教材第24页', '教材 PDF 第29～33页（书页24～28页）', '感应电流的磁场总要阻碍引起感应电流的磁通量的变化', '让磁感线从掌心进入', '拇指指向导线运动方向', '阻碍 ≠ 阻止', '右偏 = 俯视逆时针']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        if '方向总相反' in html and '不是“总相反”' not in html:
            fail.append('回归: 页面仍把楞次定律误写成方向总相反')
    except Exception as e:
        fail.append(f'lenz-law 导览回归检查执行失败: {e}')

    try:
        page.click('#lzReset')
        setv('lzSpeed', '42')
        page.wait_for_timeout(520)
        d0 = data()
        if d0['current'] != 0 or d0['needle'] != 0 or d0['biDir'] != 'none':
            fail.append('回归: 实验台静止初始仍有持续感应电流')
        if '无持续电流' not in readout():
            fail.append('回归: 实验台静止初始读数缺少无持续电流')

        page.click('#lzInsert')
        page.wait_for_timeout(430)
        d = data()
        if not (d['inserting'] and d['phi'] > 0 and d['dphi'] > 0 and d['currentDir'] == 'ccw' and d['biDir'] == 'up' and d['needle'] > .08):
            fail.append(f"回归: N极插入方向链错误: {d}")
        if '相反（增反）' not in readout() or '俯视逆时针' not in readout():
            fail.append('回归: N极插入读数缺少增反或逆时针')
        ml = motion_lines()
        if not ml or not all(q['y2'] > q['y1'] and q['y1'] >= 30 for q in ml):
            fail.append(f'回归: 实验台插入运动箭头方向或画布位置错误: {ml}')
        page.wait_for_timeout(1900)
        d = data()
        if not (not d['moving'] and d['phi'] > 3e-4 and d['current'] == 0 and abs(d['needle']) < .02):
            fail.append('回归: 插入停止后磁通量非零但电流未归零')

        page.click('#lzPull')
        page.wait_for_timeout(430)
        d = data()
        if not (d['pulling'] and d['phi'] > 0 and d['dphi'] < 0 and d['currentDir'] == 'cw' and d['biDir'] == 'down' and d['needle'] < -.08):
            fail.append(f"回归: N极拔出方向链错误: {d}")
        if '相同（减同）' not in readout() or '俯视顺时针' not in readout():
            fail.append('回归: N极拔出读数缺少减同或顺时针')
        ml = motion_lines()
        if not ml or not all(q['y2'] < q['y1'] and q['y2'] >= 20 for q in ml):
            fail.append(f'回归: 实验台拔出运动箭头方向或画布位置错误: {ml}')

        page.click('#lzReset')
        page.click('[data-lzpole="S"]')
        page.wait_for_timeout(520)
        page.click('#lzInsert')
        page.wait_for_timeout(430)
        d = data()
        if not (d['inserting'] and d['phi'] < 0 and d['dphi'] < 0 and d['currentDir'] == 'cw' and d['biDir'] == 'down' and d['needle'] < -.04):
            fail.append(f"回归: S极插入方向链错误: {d}")
        page.click('#lzPull')
        page.wait_for_timeout(430)
        d = data()
        if not (d['pulling'] and d['phi'] < 0 and d['dphi'] > 0 and d['currentDir'] == 'ccw' and d['biDir'] == 'up' and d['needle'] > .04):
            fail.append(f"回归: S极拔出方向链错误: {d}")

        page.click('#lzReset')
        page.click('[data-lzpole="N"]')
        page.wait_for_timeout(520)

        def start_manual_drag(start, delta, stop):
            page.evaluate("""([start,delta,stop])=>{const el=document.getElementById('lzPos');window._lzDragPos=start;el.value=start;el.dispatchEvent(new Event('input',{bubbles:true}));clearInterval(window._lzDragTimer);window._lzDragTimer=setInterval(()=>{window._lzDragPos+=delta;if(delta>0&&window._lzDragPos>stop)return;if(delta<0&&window._lzDragPos<stop)return;el.value=window._lzDragPos;el.dispatchEvent(new Event('input',{bubbles:true}))},30)}""", [start, delta, stop])

        start_manual_drag(20, 3, 82)
        page.wait_for_timeout(160)
        d = data()
        txt = explorer_text()
        if not (d['action'] == '手动调节中' and d['changing'] and d['fluxTrend'] == 'increasing'):
            fail.append(f'回归: 手动增大插入深度时状态或磁通量趋势错误: {d}')
        if '手动调节中：磁通量绝对值增大' not in txt or '静止：磁通量不变化' in txt or '相反（增反）' not in txt:
            fail.append('回归: 手动增大插入深度时画面仍显示静止或增反关系缺失')
        start_manual_drag(82, -3, 30)
        page.wait_for_timeout(160)
        d = data()
        txt = explorer_text()
        if not (d['action'] == '手动调节中' and d['changing'] and d['fluxTrend'] == 'decreasing'):
            fail.append(f'回归: 手动减小插入深度时状态或磁通量趋势错误: {d}')
        if '手动调节中：磁通量绝对值减小' not in txt or '静止：磁通量不变化' in txt or '相同（减同）' not in txt:
            fail.append('回归: 手动减小插入深度时画面仍显示静止或减同关系缺失')
        page.evaluate('clearInterval(window._lzDragTimer)')
        page.wait_for_timeout(180)

        setv('lzPos', '96')
        page.wait_for_timeout(650)
        txt = readout()
        if '0 mA' not in txt or '+0.384 mWb' not in txt or '无持续电流' not in txt:
            fail.append('回归: 强磁场静止时读数未同时显示磁通量非零与电流为零')
        page.click('[data-lzpole="S"]')
        page.wait_for_timeout(60)
        d = data()
        if d['phi'] >= 0 or d['dphi'] != 0 or d['current'] != 0 or abs(d['needle']) > .01:
            fail.append(f'回归: 插入状态切换磁极后未按换磁铁处理归零: {d}')
        page.click('[data-lzpole="N"]')
        page.wait_for_timeout(60)

        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(40)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: lenz-law 实验台{extreme}极值出现非有限数值')
    except Exception as e:
        fail.append(f'lenz-law 实验台回归检查执行失败: {e}')

    try:
        for bi in range(13):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break
    except Exception as e:
        fail.append(f'lenz-law 文字压盖回归检查执行失败: {e}')
    return fail


def faraday_law_checks(page):
    """faraday-law 的变化率辨析、推导链数值、教材例题验算与实验台定量比例回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('faradayData()')

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: faraday-law 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: faraday-law 任务卡或教学设计卡数量错误')

        rows = state(3).get('fd4same', {}).get('rows', [])
        flat = '|'.join('|'.join(r) for r in rows)
        for need in ['0.175 Wb/s', '0.7 Wb/s', '0.175 V', '0.7 V']:
            if need not in flat:
                fail.append(f'回归: 第4步同ΔΦ不同Δt对比表缺少 {need}')
        if state(3).get('fd4p1', {}).get('type') != 'fdPhiPlot' or state(3).get('fd4p3', {}).get('type') != 'fdPhiPlot':
            fail.append('回归: 第4步 Φ-t 图缺失')
        s6 = state(5)
        joined = ''
        for k, v in s6.items():
            if isinstance(v, dict) and v.get('rows'):
                joined += json.dumps(v['rows'], ensure_ascii=False)
        if '175' not in joined or '0.175 A' not in joined:
            fail.append('回归: 第6步教材题1验算缺少 175 V 或 0.175 A')
        s11 = state(10)
        joined11 = ''
        for k, v in s11.items():
            if isinstance(v, dict) and v.get('rows'):
                joined11 += json.dumps(v['rows'], ensure_ascii=False)
        if '7.2×10³ V' not in joined11:
            fail.append('回归: 第11步绳系卫星验算缺少 ≈7.2×10³ V')
        if state(6).get('fd7rod', {}).get('type') != 'fdRodScene':
            fail.append('回归: 第7步切割磁感线推导装置缺失')
        if 'tr4legend' not in state(3):
            fail.append('回归: 第4步曲线颜色图例缺失')
        if 'tr8leaklabel' not in state(7):
            fail.append('回归: 第8步漏磁虚线缺少文字标注')
        s9 = state(8)
        v = s9.get('fd9v', {})
        v1 = s9.get('fd9v1', {})
        v2 = s9.get('fd9v2', {})
        if not v or not v1 or not v2:
            fail.append('回归: 第9步速度分解箭头缺失')
        else:
            if abs(v1.get('x1', 0) - v1.get('x2', 1)) > .1:
                fail.append('回归: 第9步 v₁ 未画成竖直（垂直于B）分量')
            if abs(v2.get('y1', 0) - v2.get('y2', 1)) > .1:
                fail.append('回归: 第9步 v₂ 未画成水平（平行于B）分量')
        rows12 = state(11).get('fd12table', {}).get('rows', [])
        flat12 = '|'.join('|'.join(r) for r in rows12)
        for need in ['Φ 不变，再大 E 也是 0', '零点处变化率可以很大', '有效长度']:
            if need not in flat12:
                fail.append(f'回归: 第12步误区表缺少“{need}”')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['感应电动势', '跟穿过这一电路的磁通量的变化率成正比', '纽曼', 'E = n·ΔΦ/Δt', 'Blv·sinθ', '动生电动势', '教材 PDF 第35～38页（书页30～33页）', '有效切割长度', '楞次定律']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        if 'var(--ink)' in html:
            fail.append('回归: 页面仍使用未定义的 CSS 变量 --ink')
        # 第1步电压表接线几何：导线端点应落在电压表圆左右侧（距离圆心等于 r）
        s1 = state(0)
        volt = s1.get('fd1volt', {})
        wires1 = s1.get('fd1wire', {}).get('lines', [])
        if volt and len(wires1) >= 2:
            import math as _m
            for wl in wires1[:2]:
                ex, ey = wl[-1]
                dd = _m.hypot(ex - volt['x'], ey - volt['y'])
                if abs(dd - volt['r']) > 1.5:
                    fail.append(f'回归: 第1步电压表导线端点距圆心 {dd:.1f}，不等于半径 {volt["r"]}')
        else:
            fail.append('回归: 第1步电压表或接线对象缺失')
    except Exception as e:
        fail.append(f'faraday-law 导览回归检查执行失败: {e}')

    try:
        def insert_peak(speed, turns):
            page.click('#fdReset')
            setv('fdSpeed', str(speed))
            setv('fdTurns', str(turns))
            page.wait_for_timeout(120)
            page.click('#fdInsert')
            # 88% 行程；等待完成并留余量
            wait_ms = int(88 / speed * 1000) + 700
            page.wait_for_timeout(wait_ms)
            return data()

        d0 = data()
        page.click('#fdReset')
        setv('fdSpeed', '30')
        setv('fdTurns', '500')
        page.wait_for_timeout(150)
        dstill = data()
        if dstill['emf'] != 0 or dstill['dphi'] != 0:
            fail.append('回归: 实验台静止初始仍有感应电动势')

        d30 = insert_peak(30, 500)
        if not (d30['peak'] > 0 and not d30['moving'] and d30['emf'] == 0 and d30['phi'] > 3e-4):
            fail.append(f'回归: 插入完成后未满足 Φ 最大且 E 归零: {d30}')
        if 'Φ 最大' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 静止在最深处时画面缺少“Φ 最大但 E=0”提示')

        # 同一ΔΦ、不同速度：峰值电动势比应等于速度比（定量）
        pa = insert_peak(30, 500)['peak']
        pb = insert_peak(60, 500)['peak']
        if pa <= 0 or pb <= 0 or abs(pb / pa - 2) > .08:
            fail.append(f'回归: 速度加倍峰值电动势未加倍: 30%/s→{pa}, 60%/s→{pb}')
        pc = insert_peak(60, 1000)['peak']
        if abs(pc / pb - 2) > .08:
            fail.append(f'回归: 匝数加倍峰值电动势未加倍: n500→{pb}, n1000→{pc}')

        # 插入与拔出方向相反：符号相反
        page.click('#fdReset')
        setv('fdSpeed', '90')
        page.wait_for_timeout(100)
        page.click('#fdInsert')
        page.wait_for_timeout(500)
        din = data()
        if not (din['inserting'] and din['dphi'] > 0 and din['emf'] < 0):
            fail.append(f'回归: 插入时符号链错误: {din}')
        arr_in = page.evaluate("""(()=>{const l=[...document.querySelectorAll('#xscene line')].filter(q=>q.getAttribute('stroke')==='#ea580c'&&q.getAttribute('x1')===q.getAttribute('x2')).map(q=>({y1:+q.getAttribute('y1'),y2:+q.getAttribute('y2')}));return l})()""")
        if arr_in and not any(a['y2'] > a['y1'] for a in arr_in):
            fail.append(f'回归: 插入时运动箭头未向下: {arr_in}')
        page.click('#fdPull')
        page.wait_for_timeout(500)
        dout = data()
        if not (dout['pulling'] and dout['dphi'] < 0 and dout['emf'] > 0):
            fail.append(f'回归: 拔出时符号链错误: {dout}')
        arr_out = page.evaluate("""(()=>{const l=[...document.querySelectorAll('#xscene line')].filter(q=>q.getAttribute('stroke')==='#ea580c'&&q.getAttribute('x1')===q.getAttribute('x2')).map(q=>({y1:+q.getAttribute('y1'),y2:+q.getAttribute('y2')}));return l})()""")
        if arr_out and not any(a['y2'] < a['y1'] for a in arr_out):
            fail.append(f'回归: 拔出时运动箭头未向上: {arr_out}')
        page.click('#fdStop')

        # 手动快速拖动：拖动时电动势非零（用峰值判定，避免采样帧恰好落在两次input之间），停下即归零
        page.click('#fdReset')
        page.wait_for_timeout(100)
        page.evaluate("""(()=>{const el=document.getElementById('fdPos');window._fdDrag=10;el.value=10;el.dispatchEvent(new Event('input',{bubbles:true}));clearInterval(window._fdTimer);window._fdTimer=setInterval(()=>{window._fdDrag+=4;if(window._fdDrag>90)return;el.value=window._fdDrag;el.dispatchEvent(new Event('input',{bubbles:true}))},30)})()""")
        page.wait_for_timeout(260)
        dman = data()
        if not (dman['action'] == '手动调节' and dman['peak'] > 1e-4):
            fail.append(f'回归: 手动快速拖动时峰值电动势应为非零: {dman}')
        page.evaluate('clearInterval(window._fdTimer)')
        page.wait_for_timeout(300)
        dstop = data()
        if dstop['emf'] != 0:
            fail.append('回归: 停止拖动后电动势未立刻归零')

        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(40)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: faraday-law 实验台{extreme}极值出现非有限数值')
        page.click('#fdReset')
    except Exception as e:
        fail.append(f'faraday-law 实验台回归检查执行失败: {e}')

    try:
        for bi in range(12):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            texts = [t for t in texts if t['s'] != '×']
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break
    except Exception as e:
        fail.append(f'faraday-law 文字压盖回归检查执行失败: {e}')
    return fail


def eddy_current_checks(page):
    """eddy-current 的叠层方向、落线圈分析、三情境实验台定量行为回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('eddyData()')

    def setmain(value):
        page.evaluate(
            "document.getElementById('edMain').value='%s';"
            "document.getElementById('edMain').dispatchEvent(new Event('input',{bubbles:true}))" % value)
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 15:
            fail.append('回归: eddy-current 导览不是 15 步')
        caps = page.evaluate('BEATS.map(b=>b.cap).join("|")')
        if '感生电场' not in caps or '电子感应加速器' not in caps:
            fail.append('回归: 感生电场/电子感应加速器内容缺失')
        if '磁感线平行于硅钢片平面' not in caps:
            fail.append('回归: 叠层方向表述未改成“磁感线平行于硅钢片平面”')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: eddy-current 任务卡或教学设计卡数量错误')

        # 第5步（index 4）叠层方向：正确侧磁感线水平，错误侧磁感线竖直
        s5 = state(6)
        if not s5.get('ed5core1', {}).get('laminated') or not s5.get('ed5core2', {}).get('laminated'):
            fail.append('回归: 第5步叠层铁芯缺失')
        ok_arrows = [s5[k] for k in s5 if k.startswith('ed5bf')]
        bad_arrows = [s5[k] for k in s5 if k.startswith('ed5bb')]
        if not ok_arrows or any(abs(a['y1'] - a['y2']) > .1 for a in ok_arrows):
            fail.append('回归: 第5步正确叠法的磁感线不是水平（应沿片平面）')
        if not bad_arrows or any(abs(a['x1'] - a['x2']) > .1 for a in bad_arrows):
            fail.append('回归: 第5步错误叠法的磁感线不是竖直（应垂直穿过层面）')
        core1 = s5.get('ed5core1', {})
        pitch = core1.get('h', 170) / core1.get('sheets', 7)
        for k in s5:
            if k.startswith('ed5sm') and s5[k].get('type') == 'edEddy':
                if s5[k]['ry'] * 2 > pitch:
                    fail.append(f'回归: 正确叠法涡流环{k}跨层（ry={s5[k]["ry"]} 片距{pitch:.1f}）')
            if k.startswith('ed5big') and s5[k].get('type') == 'edEddy':
                if s5[k]['ry'] * 2 > pitch:
                    fail.append(f'回归: 错误叠法涡流环{k}跨层（应画成片内大回路）')

        # 第8步（index 7）落线圈：线圈闭合、底边电流向右、安培力向上
        s8 = state(9)
        coil = s8.get('ed8coil', {}).get('lines', [])
        if not coil or len(coil[0]) != 5 or coil[0][0] != coil[0][-1]:
            fail.append('回归: 第8步线圈不是闭合矩形')
        f8 = s8.get('ed8f', {})
        if not f8 or f8.get('y2', 1) >= f8.get('y1', 0):
            fail.append('回归: 第8步安培力箭头未向上')
        coil_pts = coil[0] if coil else []
        if coil_pts and abs(f8.get('y2', 0) - coil_pts[1][1]) > 30:
            fail.append('回归: 第8步安培力箭头未作用在底边附近')
        if 'ed8fh1' not in s8 or 'ed8fh2' not in s8:
            fail.append('回归: 第8步两侧水平安培力图示缺失')
        i3 = s8.get('ed8i3', {})
        if not i3 or i3.get('x2', 0) <= i3.get('x1', 1):
            fail.append('回归: 第8步底边电流未向右（逆时针）')
        if '相互抵消' not in page.evaluate('BEATS[9].cap'):
            fail.append('回归: 第8步解说词未说明水平安培力相互抵消')
    except Exception as e:
        fail.append(f'eddy-current 导览回归检查执行失败: {e}')

    # cw/ccw 实现：渲染一个 ccw 环，检查右端箭头方向向上（SVG y 向下，逆时针右端应向上）
    try:
        ccw_check = page.evaluate('''()=>{const g=document.createElementNS("http://www.w3.org/2000/svg","g");
            return (typeof eddyData==="function");}''')
        # 用实验台阻尼摆验证方向逻辑：进入磁场应为 ccw
        page.click('[data-edmode="pendulum"]')
        page.wait_for_timeout(80)
        page.click('#edRelease')
        page.wait_for_timeout(400)
        d0 = data()['pend']
        if d0.get('zone') not in ('entering', 'leaving', 'out', 'off'):
            fail.append('回归: 阻尼摆 zone 状态缺失')
        # 向中心运动（进入）阶段应出现 ccw
        entering_seen = page.evaluate('''async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
            let ent=false,lea=false;
            for(let i=0;i<40;i++){const d=eddyData().pend;
                if(d.zone==="entering")ent=true;
                if(d.zone==="leaving")lea=true;
                if(ent&&lea)return true;
                await sleep(100)}
            return false}''')
        if not entering_seen:
            fail.append('回归: 阻尼摆进入/离开状态未都出现（方向反转逻辑可能失效）')
        page.click('#edReset')
    except Exception as e:
        fail.append(f'eddy-current 方向逻辑回归检查执行失败: {e}')

    # 任务状态独立：开口铝片选中后切驱动，负载仍应为空载
    try:
        page.click('[data-edaux="slotted"]')
        page.click('[data-edmode="drive"]')
        page.wait_for_timeout(80)
        if data()['drive']['load']:
            fail.append('回归: 摆片选择串扰到驱动负载')
        if not page.evaluate("document.querySelector(\"[data-edload='off']\").classList.contains('on')"):
            fail.append('回归: 默认负载按钮不是空载')
    except Exception as e:
        fail.append(f'eddy-current 任务状态独立检查执行失败: {e}')

    # 实验台：涡流加热定量比例
    try:
        page.click('[data-edmode="heat"]')
        page.click('#edPower')
        page.wait_for_timeout(120)
        setmain(20)
        page.wait_for_timeout(350)
        p20 = data()['heat']['power']
        setmain(80)
        page.wait_for_timeout(350)
        p80 = data()['heat']['power']
        if p20 <= 0 or abs(p80 / p20 - 16) > .8:
            fail.append(f'回归: 频率20→80功率比应为16，实际{p80 / max(p20, 1e-9):.2f}')
        page.click('[data-edstruct="laminated"]')
        page.wait_for_timeout(250)
        plam = data()['heat']['power']
        if plam >= p80 * .02:
            fail.append('回归: 绝缘叠片功率未降到整块的2%以内')
        page.click('[data-edstruct="solid"]')
    except Exception as e:
        fail.append(f'eddy-current 加热情境回归检查执行失败: {e}')

    # 实验台：阻尼摆——完整铝片快停，开口铝片持续
    try:
        page.click('[data-edmode="pendulum"]')
        page.click('[data-edaux="solid"]')
        page.click('#edRelease')
        page.wait_for_timeout(6000)
        solid = data()['pend']
        if not solid['stopped'] or solid['swings'] > 3:
            fail.append(f"回归: 完整铝片6秒内未停下或摆动过多 swings={solid['swings']}")
        page.click('[data-edaux="slotted"]')
        page.click('#edRelease')
        page.wait_for_timeout(6000)
        slotted = data()['pend']
        if slotted['stopped'] or slotted['swings'] < 2:
            fail.append(f"回归: 开口铝片衰减过快 swings={slotted['swings']}")
        # 完整铝片+无磁场：也应几乎不停
        page.click('[data-edaux="solid"]')
        page.click('[data-edfield="off"]')
        page.click('#edRelease')
        page.wait_for_timeout(6000)
        nofield = data()['pend']
        if nofield['stopped']:
            fail.append('回归: 完整铝片关闭磁场后仍快速停下（阻尼应来自电磁而非摩擦）')
        page.click('[data-edfield="on"]')
    except Exception as e:
        fail.append(f'eddy-current 阻尼摆回归检查执行失败: {e}')

    # 实验台：电磁驱动——铝框永远追不上磁体
    try:
        page.click('[data-edmode="drive"]')
        page.click('#edSpin')
        page.wait_for_timeout(9000)
        d = data()['drive']
        if not (0 < d['frameRpm'] < d['magnetRpm']):
            fail.append(f"回归: 铝框转速应大于0且小于磁体 frame={d['frameRpm']:.1f} magnet={d['magnetRpm']}")
        if d['slip'] <= 0:
            fail.append('回归: 转速差应始终为正')
    except Exception as e:
        fail.append(f'eddy-current 电磁驱动回归检查执行失败: {e}')
    return fail


def mutual_self_induction_checks(page):
    """mutual-self-induction 的电路结构、关键条件与 RL 定量行为回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('mutualSelfData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 16:
            fail.append('回归: mutual-self-induction 导览不是 16 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: mutual-self-induction 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: mutual-self-induction 移动端 SVG 字号规则缺失')

        s1 = state(0)
        if s1.get('ms1gap', {}).get('x2', 0) <= s1.get('ms1gap', {}).get('x1', 1):
            fail.append('回归: 第1步空气间隙箭头缺失或方向错误')
        s1b = state(1)
        if s1b.get('ms2blab', {}).get('s') != 'A 的磁场穿过线圈 B':
            fail.append('回归: 互感标注未正确写成“A 的磁场穿过线圈 B”')
        def overlap(a,b):
            return abs(a.get('x',0)-b.get('x',0))*2 < a.get('w',0)+b.get('w',0) and abs(a.get('y',0)-b.get('y',0))*2 < a.get('h',0)+b.get('h',0)
        s7 = state(6)
        if overlap(s7.get('ms7g',{}),s7.get('ms7tau',{})) or overlap(s7.get('ms7g',{}),s7.get('ms7form',{})):
            fail.append('回归: 第7步图像与右侧说明卡矩形相交')
        s12 = state(11)
        if overlap(s12.get('ms12g',{}),s12.get('ms12c',{})) or overlap(s12.get('ms12g',{}),s12.get('ms12c2',{})):
            fail.append('回归: 第12步图像与右侧说明卡矩形相交')
        s5 = state(4)
        wires5 = s5.get('ms5w', {}).get('lines', [])
        if len(wires5) != 4 or any(len(p) != 2 for p in wires5):
            fail.append('回归: 通电演示电路并联节点结构缺失')
        flat5 = str(wires5)
        if '144' in flat5 or '384,566' in flat5:
            fail.append('回归: 通电演示电路仍保留外框短路直通线')
        if s5.get('ms5sw', {}).get('open') is not True:
            fail.append('回归: 第5步准备重新接通时开关应断开')

        s6 = state(5)
        if s6.get('ms6e', {}).get('x2', 1) >= s6.get('ms6e', {}).get('x1', 0):
            fail.append('回归: 通电自感电动势箭头未画成阻碍电流增大')
        if not any('阻碍”不是' in row for row in s6.get('ms6lenz', {}).get('rows', [])):
            fail.append('回归: 通电步骤缺少“阻碍不是阻止”提醒')

        s9 = state(8)
        if 'IL > IA' not in ''.join(s9.get('ms9q', {}).get('rows', [])):
            fail.append('回归: 断电演示未先比较 IL 与 IA')
        s10 = state(9)
        if s10.get('ms10rev', {}).get('x2', 1) >= s10.get('ms10rev', {}).get('x1', 0):
            fail.append('回归: 断电后灯泡电流反转箭头方向错误')
        wires10 = s10.get('ms10w', {}).get('lines', [])
        if len(wires10) != 4:
            fail.append('回归: 断电回路不是仅由线圈、灯泡和两节点构成')
        if '线圈电阻 < 灯泡电阻' not in ''.join(state(10).get('ms11cond', {}).get('rows', [])):
            fail.append('回归: 断电闪亮条件的教材简化等价表述缺失')
        if '实际稳态电流' not in page.evaluate('BEATS[10].cap'):
            fail.append('回归: 断电闪亮条件缺少真实电路的严谨限定')
        s14 = state(13)
        if 'E = L ΔI / Δt' not in ''.join(s14.get('ms14eq', {}).get('rows', [])):
            fail.append('回归: 自感电动势公式缺失')
    except Exception as e:
        fail.append(f'mutual-self-induction 导览回归检查执行失败: {e}')

    try:
        page.click('[data-msmode="on"]')
        setv('msL', 8)
        setv('msRc', 4)
        setv('msR', 4)
        page.click('#msReset')
        page.click('#msClose')
        page.wait_for_timeout(650)
        d = data()
        expected = d['i1ss'] * (1 - math.exp(-d['t'] / d['tau']))
        if abs(d['i1'] - expected) > .012:
            fail.append(f"回归: 通电线圈电流不符合指数上升 i={d['i1']:.3f} expected={expected:.3f}")
        if abs(d['i2'] - d['i2ss']) > 1e-6:
            fail.append('回归: 通电对比支路未立即达到稳态')
        if page.locator('#msClose').inner_text() != '● 已闭合 / 通电中':
            fail.append('回归: 通电模式闭合后按钮不应直接显示“已达稳态”')
        if abs(d['tau'] - .5) > .01 or abs(d['i1ss'] - .375) > .001:
            fail.append('回归: 默认通电参数 τ 或稳态电流错误')
        page.wait_for_timeout(2200)
        d = data()
        if d['i1'] < d['i1ss'] * .95:
            fail.append('回归: 通电 2.8 秒后 A1 未接近稳态')

        setv('msL', 16)
        d = data()
        if abs(d['tau'] - 1) > .01 or abs(d['i1ss'] - .375) > .001:
            fail.append('回归: 调大 L 后 τ 未加倍或稳态电流被错误改变')
        setv('msRc', 12)
        d = data()
        if abs(d['tau'] - 16 / 24) > .01 or abs(d['i1ss'] - .25) > .001:
            fail.append('回归: 调大线圈电阻后 τ 与稳态电流关系错误')
    except Exception as e:
        fail.append(f'mutual-self-induction 通电实验台回归检查执行失败: {e}')

    try:
        page.click('[data-msmode="off"]')
        setv('msL', 8)
        setv('msRc', 4)
        page.click('#msClose')
        page.wait_for_timeout(120)
        d = data()
        if abs(d['il'] - d['ilss']) > .001 or abs(d['ib'] - d['ibss']) > .001:
            fail.append('回归: 断电模式“闭合到稳态”未直接达到两条支路稳态电流')
        before_brightness = d.get('bulbBrightness')
        page.click('#msOpen')
        page.wait_for_timeout(300)
        d = data()
        expected = d['openI'] * math.exp(-d['t'] / d['tau'])
        if abs(d['ib'] - expected) > .012 or abs(d['il'] - expected) > .012:
            fail.append(f"回归: 断电后回路电流不符合指数衰减 i={d['ib']:.3f} expected={expected:.3f}")
        if before_brightness is None or d.get('bulbBrightness', 0) <= before_brightness:
            fail.append(f"回归: 断电闪亮瞬间视觉亮度未高于断开前 before={before_brightness} after={d.get('bulbBrightness')}")
        if '|I|/A' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 断电曲线纵轴未标注“电流大小 |I|”')
        if not d['canFlash'] or d['openI'] <= d['ibss']:
            fail.append('回归: 默认小线圈电阻应满足断电闪亮条件')

        setv('msRc', 16)
        page.click('#msClose')
        page.wait_for_timeout(120)
        page.click('#msOpen')
        page.wait_for_timeout(80)
        d = data()
        if d['canFlash'] or d['openI'] >= d['ibss']:
            fail.append('回归: 线圈电阻大于灯泡电阻时不应满足闪亮条件')
        svgtxt = page.evaluate("document.getElementById('xscene').textContent")
        if 'r线圈 ≥ R灯：不会闪亮' not in svgtxt:
            fail.append('回归: 不满足闪亮条件时图中缺少明示')
    except Exception as e:
        fail.append(f'mutual-self-induction 断电实验台回归检查执行失败: {e}')
    return fail


def ac_description_checks(page):
    """ac-description 的教材数值、有效值定义、版面间距与实验台定量行为回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('acDescriptionData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 15:
            fail.append('回归: ac-description 导览不是 15 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: ac-description 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: ac-description 移动端 SVG 字号规则缺失')

        s2 = state(1)
        if s2['ad2g']['x'] + s2['ad2g']['w'] / 2 > s2['ad2def']['x'] - s2['ad2def']['w'] / 2 - 10:
            fail.append('回归: 第2步周期/频率卡片重新压入图像区')
        if len(s2.get('ad2eq', {}).get('rows', [])) != 4:
            fail.append('回归: 第2步周期频率关系未分行显示')

        s3 = state(2)
        if s3['ad3g']['x'] + s3['ad3g']['w'] / 2 > s3['ad3f']['x'] - s3['ad3f']['w'] / 2 - 10:
            fail.append('回归: 第3步频率卡片重新压入图像区')
        if abs(s3['ad3t']['x2'] - 259) > .1 or abs(s3['ad3t']['x1'] - 92) > .1:
            fail.append('回归: 第3步 0.02 s 周期箭头未对准图像横轴')
        if not s3['ad3g'].get('xlabelOutside'):
            fail.append('回归: 第3步横轴单位标签未移到图外下角')

        s5 = state(4)
        graph5 = {
            'x1': s5['ad5g']['x'] - s5['ad5g']['w'] / 2,
            'x2': s5['ad5g']['x'] + s5['ad5g']['w'] / 2,
            'y1': s5['ad5g']['y'] - s5['ad5g']['h'] / 2,
            'y2': s5['ad5g']['y'] + s5['ad5g']['h'] / 2,
        }
        card5 = {
            'x1': s5['ad5card']['x'] - s5['ad5card']['w'] / 2,
            'x2': s5['ad5card']['x'] + s5['ad5card']['w'] / 2,
            'y1': s5['ad5card']['y'] - s5['ad5card']['h'] / 2,
            'y2': s5['ad5card']['y'] + s5['ad5card']['h'] / 2,
        }
        if not (graph5['x2'] <= card5['x1'] or card5['x2'] <= graph5['x1'] or graph5['y2'] <= card5['y1'] or card5['y2'] <= graph5['y1']):
            fail.append('回归: 第5步红色说明卡与峰值图像矩形相交')

        s8 = state(7)
        if s8.get('ad8proof', {}).get('type') != 'adRmsProof' or s8['ad8proof'].get('frac', 0) < .99:
            fail.append('回归: 第8步平方—平均—开方面积动画未完成')
        if s8['ad8proof']['x'] + s8['ad8proof']['w'] / 2 > s8['ad8steps']['x'] - s8['ad8steps']['w'] / 2 - 8:
            fail.append('回归: 第8步右侧说明卡重新压入面积图')

        s10 = state(9)
        h10 = s10.get('ad10g', {}).get('hlines', [])
        green9 = next((h for h in h10 if abs(h.get('v', 0) - .707) < .001), {})
        if abs(green9.get('xf', 0) - .56) > .001:
            fail.append('回归: 第10步 +9 V 有效值标签未移开曲线')
        graph_right = s10['ad10g']['x'] + s10['ad10g']['w'] / 2
        if s10.get('ad10cap', {}).get('x', 0) - 48 < graph_right + 15:
            fail.append('回归: 第10步电容器符号重新压入图像区')

        s13 = state(12)
        if len(s13.get('ad13eq', {}).get('rows', [])) != 4 or 'ad13eq1' in s13 or 'ad13eq2' in s13:
            fail.append('回归: 第13步公式卡片重新拆成互相压盖的两张')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['T = 1/f = 2π/ω', '我国电网：50 Hz', '热量相等', 'U = Um/√2', '只适用于正弦式电流', '12.7 V > 10 V', '≈ 967 W', '相位差 Δφ = φ2 − φ1', '教材 PDF 第59～62页（书页54～57页）']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
    except Exception as e:
        fail.append(f'ac-description 导览回归检查执行失败: {e}')

    try:
        page.click('[data-adwave="sine"]')
        setv('adUm', 311)
        setv('adF', 50)
        d = data()
        if abs(d['Ueff'] - 311 / math.sqrt(2)) > .15 or abs(d['ratio'] - 1 / math.sqrt(2)) > 1e-9:
            fail.append('回归: 默认正弦有效值或 Um/√2 比值错误')
        if abs(d['absMean'] - 2 * 311 / math.pi) > .15 or not d['absMean'] < d['Ueff']:
            fail.append('回归: 正弦绝对值平均值计算错误，或未小于有效值')
        if abs(d['T'] - .02) > 1e-9 or abs(d['omega'] - 100 * math.pi) > 1e-8:
            fail.append('回归: 50 Hz 对应的周期或角速度错误')
        expected_heat = (311 / math.sqrt(2)) ** 2 / 50 * .02
        if abs(d['heat'] - expected_heat) > .03:
            fail.append('回归: 默认参数一个周期热量计算错误')
        if abs(d['qEndAC'] - d['qEndDC']) > 1e-12 or abs(d['qEndAC'] - 1) > 1e-12:
            fail.append('回归: 交流与等效直流热量在周期末未精确重合')
        svgtxt = page.evaluate("document.getElementById('xscene').textContent")
        for need in ['周期末重合', '交流累积', '等效直流', '绝对值平均']:
            if need not in svgtxt:
                fail.append(f'回归: 实验台画面缺少“{need}”')
        bad_panel_text = page.evaluate('''()=>{
            const px=458,py=226,pw=200,ph=174;
            return [...document.querySelectorAll('#xscene text')].map(el=>{
                const b=el.getBBox();
                return {text:el.textContent,x1:b.x,y1:b.y,x2:b.x+b.width,y2:b.y+b.height,cx:b.x+b.width/2,cy:b.y+b.height/2};
            }).filter(b=>b.cx>=px&&b.cx<=px+pw&&b.cy>=py&&b.cy<=py+ph&&(b.x1<px-.5||b.x2>px+pw+.5||b.y1<py-.5||b.y2>py+ph+.5));
        }''')
        if bad_panel_text:
            fail.append('回归: 实验台右侧同一电阻面板文字越界: ' + '、'.join(t['text'] for t in bad_panel_text[:4]))

        setv('adUm', 155)
        d = data()
        if abs(d['Ueff'] - 155 / math.sqrt(2)) > .1 or abs(d['ratio'] - 1 / math.sqrt(2)) > 1e-9:
            fail.append('回归: 峰值减半后有效值未同步减半或比值改变')
        setv('adUm', 311)
        setv('adF', 100)
        d = data()
        if abs(d['T'] - .01) > 1e-9 or abs(d['omega'] - 200 * math.pi) > 1e-8 or abs(d['ratio'] - 1 / math.sqrt(2)) > 1e-9:
            fail.append('回归: 频率加倍后周期、角速度或有效值比值错误')

        page.click('[data-adwave="square"]')
        d = data()
        if abs(d['ratio'] - 1) > 1e-12 or abs(d['Ueff'] - d['Um']) > 1e-9 or abs(d['msN'] - 1) > 1e-12:
            fail.append('回归: 方波有效值不等于峰值')
        page.click('[data-adwave="half"]')
        d = data()
        if abs(d['ratio'] - .5) > 1e-12 or abs(d['msN'] - .25) > 1e-12 or abs(d['signedMean'] - d['Um'] / math.pi) > 1e-9:
            fail.append('回归: 半波脉动有效值或有符号平均值错误')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: ac-description 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'ac-description 实验台回归检查执行失败: {e}')
    return fail


def alternating_current_checks(page):
    """alternating-current 的中性面辨析、正弦同步、教材数值与实验台比例回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('acData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 17:
            fail.append('回归: alternating-current 导览不是 17 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: alternating-current 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: alternating-current 移动端 SVG 字号规则缺失')

        s3 = state(2)
        if s3.get('ac3gen', {}).get('load') != 'leds' or len(s3.get('ac3ledw', {}).get('lines', [])) < 6:
            fail.append('回归: 第3步两只反向并联 LED 未真实接入输出端')
        if abs(state(4).get('ac5mach', {}).get('theta', 1)) > 1e-9:
            fail.append('回归: 中性面步骤 θ 不是 0')
        if abs(state(5).get('ac6mach', {}).get('theta', 0) - math.pi / 2) > 1e-9:
            fail.append('回归: 垂直中性面步骤 θ 不是 90°')

        mid8 = page.evaluate('''()=>{const b=BEATS[7];return stateAt(b.t0+(b.t1-b.t0)*.55).S}''')
        if abs(mid8.get('ac8mach', {}).get('theta', 0) - mid8.get('ac8graph', {}).get('theta', 1)) > 1e-12:
            fail.append('回归: 第8步线圈角与 i-t 曲线点未共用同一 θ')
        mid13 = page.evaluate('''()=>{const b=BEATS[12];return stateAt(b.t0+(b.t1-b.t0)*.55).S}''')
        if abs(mid13.get('ac13mach', {}).get('theta', 0) - mid13.get('ac13graph', {}).get('theta', 1)) > 1e-12:
            fail.append('回归: 第13步线圈角与 Φ/e 双曲线点未共用同一 θ')
        if mid13.get('ac13graph', {}).get('series') != ['e', 'phi']:
            fail.append('回归: 第13步缺少 Φ/e 双曲线')

        rows11 = ''.join(state(10).get('ac11axis', {}).get('rows', []))
        if '轴⊥B且平行有效边' not in rows11 or '轴线移动不影响总峰值' not in rows11:
            fail.append('回归: 转轴位置无关结论缺少适用条件')
        rows14 = ''.join(state(13).get('ac14calc', {}).get('rows', []))
        if '0.020π' not in rows14 or '0.0628 V' not in rows14:
            fail.append('回归: 教材练习第2题峰值验算缺失或数值错误')
        rows15 = ''.join(state(14).get('ac15i', {}).get('rows', [])) + ''.join(state(14).get('ac15e', {}).get('rows', []))
        if '400/2000' not in rows15 or '0.200' not in rows15 or '400sin(314t)' not in rows15:
            fail.append('回归: 教材练习第3题瞬时值或电流峰值验算缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['方向不随时间变化的电流称为直流', '很多用电器中的电流、电压也随时间做周期性变化，这样的电流叫作交变电流', '电池输出电压的极性不变', '脉动电流大小起伏', '仍不是交流', 'AB边 → 滑环K → 电刷E', 'CD边 → 滑环L → 电刷F', '电流从 E 经负载流向 F 记为正', '线圈链 B→A→D→C', '绕垂直于磁场方向的轴匀速转动', '每圈方向改变 2 次', 'e = Em sinωt', 'Em = NωBS', '旋转磁极式', '电枢输出电流', '机械能转化为电能', '教材 PDF 第54～58页（书页49～53页）']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        page.evaluate('seek(BEATS[2].t1-.02,false)')
        page.wait_for_timeout(20)
        geom = page.evaluate('''()=>{
            const circles=[...document.querySelectorAll('#dyn circle')];
            const rects=[...document.querySelectorAll('#dyn rect')];
            const paths=[...document.querySelectorAll('#dyn path')];
            const rings=circles.filter(el=>el.getAttribute('r')==='9'&&el.getAttribute('stroke')==='#d97706').map(el=>({cx:+el.getAttribute('cx'),cy:+el.getAttribute('cy'),r:9}));
            const brushes=rects.filter(el=>el.getAttribute('fill')==='#64748b'&&el.getAttribute('width')==='28'&&el.getAttribute('height')==='12').map(el=>({x:+el.getAttribute('x'),y:+el.getAttribute('y'),w:28,h:12}));
            const leads=paths.filter(el=>el.getAttribute('stroke')==='#d97706'&&el.getAttribute('stroke-width')==='3'&&(el.getAttribute('d')||'').includes('C')).map(el=>{
                const nums=(el.getAttribute('d').match(/-?[0-9]+(?:[.][0-9]+)?/g)||[]).map(Number);
                return nums.length>=2?{x:nums[nums.length-2],y:nums[nums.length-1]}:null;
            }).filter(Boolean);
            const contacts=rings.map(ring=>{
                const brush=brushes.find(b=>Math.abs(b.x+b.w/2-ring.cx)<2);
                const lead=leads.some(p=>Math.hypot(p.x-ring.cx,p.y-(ring.cy-ring.r))<2);
                return {ring,brush,lead,contact:!!brush&&brush.y<ring.cy+ring.r&&brush.y+brush.h>ring.cy+4};
            });
            return {ringCount:rings.length,brushCount:brushes.length,contacts};
        }''')
        if geom['ringCount'] != 2 or geom['brushCount'] != 2 or len(geom['contacts']) != 2:
            fail.append(f"回归: 滑环/电刷元素数量异常: {geom}")
        else:
            for item in geom['contacts']:
                if not item['lead'] or not item['contact']:
                    fail.append(f"回归: 滑环电刷未真正接通: {item}")

        bad_cards = []
        for bi in range(17):
            for key, it in state(bi).items():
                if it.get('type') != 'acCard':
                    continue
                rows = it.get('rows') or []
                n = len(rows)
                if n <= 1:
                    continue
                gap = min(it.get('gap') or 22, (it['h'] - 26) / (n - 1))
                first = it['y'] - (n - 1) * gap / 2
                last = it['y'] + (n - 1) * gap / 2
                top = it['y'] - it['h'] / 2
                bottom = it['y'] + it['h'] / 2
                if gap < 14 or first < top + 6 or last > bottom - 6:
                    bad_cards.append(f"第{bi + 1}步{key}:n={n},h={it['h']},gap={gap:.1f}")
        if bad_cards:
            fail.append('回归: acCard 行数越界或行距过小: ' + '; '.join(bad_cards[:4]))
    except Exception as e:
        fail.append(f'alternating-current 导览回归检查执行失败: {e}')

    try:
        page.click('#acReset')
        page.wait_for_timeout(60)
        page.click('#acNeutral')
        page.wait_for_timeout(40)
        d = data()
        if abs(d['thetaDeg']) > .01 or d['phiN'] != 1 or d['eN'] != 0 or d['e'] != 0:
            fail.append(f"回归: 中性面读数不是 Φ最大/e=0: {d}")
        if abs(d['em'] - .06283185307179587) > 1e-9:
            fail.append('回归: 默认参数 Em 不等于教材练习值 0.0628 V')
        if '0.20 mWb' not in page.evaluate("document.getElementById('readout').innerText"):
            fail.append('回归: 中性面磁通量读数不是 0.20 mWb')

        page.click('#acPerp')
        page.wait_for_timeout(40)
        d = data()
        if abs(d['thetaDeg'] - 90) > .01 or d['phiN'] != 0 or d['eN'] != 1 or abs(d['graphX'] - 421.25) > .02 or abs(d['meterNeedleAngle'] - .95) > 1e-9:
            fail.append(f"回归: 垂直中性面时曲线点/电表/读数未严格同步: {d}")
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '62.8 mV' not in txt or '0.00 mWb' not in txt or '正峰值' not in txt:
            fail.append('回归: 垂直中性面读数缺少 0.00 mWb、62.8 mV 或正峰值')
        if 'E→负载→F（正）' not in txt:
            fail.append('回归: 正峰值电流方向未锚定到教材 E→负载→F 约定')
        svgtxt = page.evaluate("document.getElementById('xscene').textContent")
        for need in ['A(AB)→K→电刷E', 'D(CD)→L→电刷F', '正半周：E→负载→F']:
            if need not in svgtxt:
                fail.append(f'回归: 实验台连接关系或正方向标注缺少“{need}”')

        em90 = d['em']
        setv('acN', '100')
        d = data()
        if abs(d['em'] / em90 - 2) > .001:
            fail.append('回归: 转速加倍时 Em 未加倍')
        em_n100 = d['em']
        setv('acNT', '100')
        d = data()
        if abs(d['em'] / em_n100 - 100) > .001:
            fail.append('回归: 匝数变为 100 倍时 Em 未变为 100 倍')
        em_nt100 = d['em']
        setv('acB', '.02')
        d = data()
        if abs(d['em'] / em_nt100 - 2) > .001:
            fail.append('回归: 磁场加倍时 Em 未加倍')
        expected = d['N'] * 2 * math.pi * d['n'] * d['B'] * .020
        if abs(d['em'] - expected) / expected > 1e-9:
            fail.append('回归: Em=NωBS 数值关系错误')

        setv('acA', '180')
        d = data()
        if abs(d['thetaDeg'] - 180) > .01 or abs(d['phiN'] + 1) > 1e-9 or abs(d['eN']) > 1e-9:
            fail.append('回归: θ=180° 未识别为另一侧中性面')
        if '中性面' not in page.evaluate("document.getElementById('readout').innerText"):
            fail.append('回归: θ=180° 读数未提示中性面')
        setv('acA', '270')
        d = data()
        if abs(d['thetaDeg'] - 270) > .01 or abs(d['eN'] + 1) > 1e-9 or d['phiN'] != 0:
            fail.append('回归: θ=270° 未到达负峰值且 Φ=0')

        page.evaluate("""[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}))})""")
        page.wait_for_timeout(50)
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: alternating-current 实验台最大值出现非有限数值')
    except Exception as e:
        fail.append(f'alternating-current 实验台回归检查执行失败: {e}')

    try:
        for bi in range(17):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break
    except Exception as e:
        fail.append(f'alternating-current 文字压盖回归检查执行失败: {e}')
    return fail


def electromagnetic_waves_checks(page):
    """electromagnetic-waves-intro 的波谱数值、方向关系和关键画面回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: electromagnetic-waves-intro 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: electromagnetic-waves-intro 任务卡或教学设计卡数量错误')
        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        if s5.get('wave5', {}).get('type') != 'ewWave3D' or len(s5.get('wave5', {}).get('vectorFracs', [])) < 3:
            fail.append('回归: 第5步 E/B/v 关键波形或矢量缺失')
        s9 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        if s9.get('spec9', {}).get('type') != 'ewSpectrum':
            fail.append('回归: 第9步电磁波谱对象缺失')
        body = page.evaluate('document.body.innerText')
        for need in ['c=3×10⁸ m/s', '无线电波→红外线→可见光', '紫外线→X射线→γ射线', '变化的磁场产生电场', '变化的电场产生磁场']:
            if need not in body:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        setv('ewLamExp', '0')
        txt = readout()
        if '1 m' not in txt or '3×10⁸ Hz' not in txt or '无线电波' not in txt:
            fail.append('回归: λ=1 m 时无线电波或频率读数错误')
        setv('ewLamExp', '-5')
        txt = readout()
        if '10 μm' not in txt or '3×10¹³ Hz' not in txt or '红外线' not in txt:
            fail.append('回归: λ=10 μm 时红外线或频率读数错误')
        setv('ewFreqExp', '15')
        txt = readout()
        if '3×10⁻⁷ m' not in txt or '1×10¹⁵ Hz' not in txt or '紫外线' not in txt:
            fail.append('回归: f=10^15 Hz 联动波长或紫外线判断错误')

        ticks = page.evaluate("""[...document.querySelectorAll('#xscene text')].filter(t=>/^10[⁰¹²⁻]/.test(t.textContent)).map(t=>({s:t.textContent,x:+t.getAttribute('x')})).sort((a,b)=>a.x-b.x)""")
        majors = [t for t in ticks if t['s'] in ['10²','10⁰','10⁻²','10⁻⁴','10⁻⁶','10⁻⁸','10⁻¹⁰','10⁻¹²']]
        if len(majors) < 7:
            fail.append('回归: 波谱对数刻度标注缺失')
        else:
            gaps = [majors[i+1]['x']-majors[i]['x'] for i in range(len(majors)-1)]
            if any(abs(g-gaps[0]) > .2 for g in gaps):
                fail.append('回归: 波谱对数刻度数量级间距不均匀')

        page.click('[data-ewmode="wave"]')
        page.evaluate("document.getElementById('ewPhase').value='0';document.getElementById('ewPhase').dispatchEvent(new Event('input',{bubbles:true}))")
        setv('ewPos', '0.25')
        if 'E 向上' not in readout() or '垂直纸面向外' not in readout():
            fail.append('回归: x/λ=0.25 时 E/B 正方向判断错误')
        setv('ewPos', '0.75')
        if 'E 向下' not in readout() or '垂直纸面向内' not in readout():
            fail.append('回归: x/λ=0.75 时 E/B 反方向判断错误')
        txt = readout()
        if 'E ⟂ v' not in txt or 'B ⟂ v' not in txt or 'E ⟂ B' not in txt:
            fail.append('回归: E、B、v 三者垂直读数缺失')
    except Exception as e:
        fail.append(f'electromagnetic-waves-intro 回归检查执行失败: {e}')
    return fail


def energy_quantization_checks(page):
    """energy-quantization 的黑体曲线方向、数值读数和任务卡回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: energy-quantization 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: energy-quantization 任务卡或教学设计卡数量错误')
        phy = page.evaluate("""(()=>({
            lp3000:QZ_WIEN/3000*1e6,
            lp8000:QZ_WIEN/8000*1e6,
            ppeak:qzPlanckPeakNorm(QZ_WIEN/5000,5000),
            pshort:qzPlanckPeakNorm(.2e-6,5000),
            rshort:qzRayleighScaled(.2e-6,5000),
            rlong:qzRayleighScaled(3e-6,5000)
        }))()""")
        if not phy['lp8000'] < phy['lp3000']:
            fail.append('回归: 黑体峰值波长未随升温向短波移动')
        if abs(phy['ppeak'] - 1) > .01 or not phy['pshort'] < .05:
            fail.append('回归: 普朗克黑体曲线峰值或短波衰减形状错误')
        if not phy['rshort'] > 1000 * phy['rlong']:
            fail.append('回归: 经典黑体曲线紫外端发散趋势错误')

        def setv(el, value):
            page.evaluate(f"document.getElementById('{el}').value='{value}';document.getElementById('{el}').dispatchEvent(new Event('input',{{bubbles:true}}))")
            page.wait_for_timeout(30)
            return page.locator('#readout').inner_text()

        txt3000 = setv('qzT', 3000)
        if '0.966 μm' not in txt3000:
            fail.append('回归: 3000 K 峰值波长读数错误')
        if '同面积黑体总辐射功率' not in txt3000:
            fail.append('回归: 总辐射功率读数未说明同面积条件')
        if '0.362 μm' not in setv('qzT', 8000):
            fail.append('回归: 8000 K 峰值波长读数错误')
        d = page.evaluate("document.querySelector('#xscene path[stroke=\"#f97316\"]')?.getAttribute('d')||''")
        nums = [float(v) for v in __import__('re').findall(r'-?\d+(?:\.\d+)?', d)]
        ys = [nums[i + 1] for i in range(0, len(nums) - 1, 2)]
        run = best = 1
        for i in range(1, len(ys)):
            run = run + 1 if ys[i] == ys[i - 1] else 1
            best = max(best, run)
        if best > 4:
            fail.append('回归: 黑体曲线在对数轴边界出现假水平尾')
        s2 = page.evaluate('stateAt(BEATS[1].t1-.02).S.curve2.html')
        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S.curve4.html')
        if '波长 λ / μm' not in s2 or '波长 λ / μm' not in s4:
            fail.append('回归: 第2或第4步黑体曲线横轴缺少 μm 单位')
        page.click('[data-qzmode=photon]')
        txt = setv('qzLogNu', 14.7)
        if '3.321×10⁻¹⁹ J' not in txt or '2.07 eV' not in txt:
            fail.append('回归: 光子能量 hν 读数错误')
        page.click('[data-qzmode=levels]')
        txt = setv('qzPair', '3-2')
        if '1.89 eV' not in txt or '656 nm' not in txt:
            fail.append('回归: 氢原子 3→2 跃迁读数错误')
        if '3→2' not in txt:
            fail.append('回归: 放出光子时跃迁方向文字错误')
        txt = setv('qzDirection', 'absorption')
        if '2→3' not in txt or '吸收光子' not in txt:
            fail.append('回归: 吸收光子时跃迁方向未改成低能级到高能级')
        setv('qzDirection', 'emission')
        txt = setv('qzPair', '4-3')
        if '0.661 eV' not in txt or '1875 nm' not in txt:
            fail.append('回归: 氢原子 4→3 跃迁读数错误')
        if '局部放大' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 4↔3 近距离能级缺少局部放大图')
        opts = page.evaluate("document.getElementById('qzPair').innerText")
        if '↔' not in opts or '→' in opts:
            fail.append('回归: 跃迁能级选项仍使用单向箭头')
        html = page.content()
        if '原子的发射光谱只有分立的亮线' not in html:
            fail.append('回归: 原子光谱缺少“发射”限定')
        if '先看 13 步分步导览' not in html:
            fail.append('回归: 页面副标题步数不是 13 步')
        if '足够长波极限' not in html:
            fail.append('回归: 经典黑体曲线长波极限表述缺失')
    except Exception as e:
        fail.append(f'energy-quantization 回归检查执行失败: {e}')
    return fail


def momentum_checks(page):
    """momentum 的撞墙边界、小数格式、装置几何和画布边界回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: momentum 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: momentum 任务卡或教学设计卡数量错误')

        s11 = page.evaluate('stateAt(BEATS[10].t0+(BEATS[10].t1-BEATS[10].t0)*.48).S')
        ball = s11.get('ball11', {})
        if abs((ball.get('y', 0) + ball.get('r', 0)) - 292) > .1:
            fail.append('回归: 第11步钢球仍未落在地面上')
        if abs((ball.get('x', 0) + ball.get('r', 0)) - 516.5) > .1:
            fail.append('回归: 第11步钢球接触面未按墙体内侧边缘计算')

        s4 = page.evaluate('stateAt(BEATS[3].t0+(BEATS[3].t1-BEATS[3].t0)*.3).S')
        cart = s4.get('cart41', {})
        wheel_bottom = cart.get('y', 0) + cart.get('h', 0) / 2 + 7 + 6
        if abs(wheel_bottom - 246) > .1:
            fail.append('回归: 第4步小车轮子未贴上滑轨')
        if cart.get('cap') != '小车 1' or s4.get('cart42', {}).get('cap') != '小车 2':
            fail.append('回归: 第4步小车标签仍按碰前状态误标')

        s1 = page.evaluate('stateAt(BEATS[0].t0+1).S')
        lines = s1.get('frame1', {}).get('lines', [])
        if not any(abs(q[0][0]-296)<.1 and abs(q[0][1]-62)<.1 and abs(q[1][0]-296)<.1 and abs(q[1][1]-88)<.1 for q in lines):
            fail.append('回归: 第1步 A 球悬线未连接到横梁')
        if not any(abs(q[0][0]-340)<.1 and abs(q[0][1]-62)<.1 and abs(q[1][0]-340)<.1 and abs(q[1][1]-88)<.1 for q in lines):
            fail.append('回归: 第1步 B 球悬线未连接到横梁')

        caps = page.evaluate('BEATS.map(b=>b.cap).join("\\n")')
        if '一半信息' in caps:
            fail.append('回归: 仍有“丢掉动量的一半信息”口语化表述')
        if '另一个量不变时' not in page.evaluate('document.documentElement.innerHTML'):
            fail.append('回归: 正比例关系缺少“另一个量不变时”条件')
        html = page.evaluate('document.documentElement.innerHTML')
        if '@media(max-width:480px)' not in html:
            fail.append('回归: momentum 移动端 SVG 字号规则缺失')
        if '被动墙壁不能给球额外能量' not in html:
            fail.append('回归: 弹回速率能量限制说明缺失')
        if 'ChinaTextbook' not in html or '教材第2–5页' not in html:
            fail.append('回归: 人教版来源不是具体教材页或未注明页码')

        page.click('[data-momode="wall"]')
        page.evaluate("document.getElementById('moWin').value='0';document.getElementById('moWout').value='8';renderMoReadout()")
        page.wait_for_timeout(40)
        txt = readout()
        if '未发生碰撞' not in txt or '8.0 m/s' in txt or '−1.60' in txt:
            fail.append('回归: si=0、so=8 时仍计算弹回速度或 Δp')

        setv('moWin', 6)
        setv('moWout', 8)
        if abs(float(page.evaluate("document.getElementById('moWout').value")) - 6) > .001:
            fail.append('回归: 弹回速率未被限制为不超过撞墙前速率')

        page.click('[data-momode="collision"]')
        for id, value in [('moM1', .2), ('moM2', .2), ('moV1', .001), ('moV2', 0)]:
            setv(id, value)
        txt = readout()
        if '2.00×10⁻⁴ kg·m/s' not in txt or '+0.000 kg·m/s' in txt:
            fail.append('回归: 最小正动量仍显示成 0 或格式错误')
        setv('moV1', -.001)
        txt = readout()
        if '−2.00×10⁻⁴ kg·m/s' not in txt or '−0.000 kg·m/s' in txt:
            fail.append('回归: 最小负动量仍显示成 −0.000 或格式错误')

        page.click('#moPreset1')
        page.wait_for_timeout(40)
        txt = readout()
        if '0.978' not in txt or '+0.319 kg·m/s' not in txt:
            fail.append('回归: 教材第1次预设读数或 mv 比值错误')

        page.click('[data-momodel="elastic"]')
        for id, value in [('moM1', 1), ('moM2', .2), ('moV1', 1), ('moV2', 0)]:
            setv(id, value)
        bad = page.evaluate("""(()=>{const d=moCollisionData(),bad=[];for(let tt=0;tt<=4.45;tt+=.025){const p=moCollisionPositions(d,tt);for(const[x,w]of[[p.x1,p.w1],[p.x2,p.w2]])if(x-w/2<18||x+w/2>662)bad.push([tt,x,w,p.phase])}return bad})()""")
        if bad:
            fail.append(f'回归: 弹性大质量差末段小球仍跑出画布: {bad[0]}')

        page.click('[data-momode="wall"]')
        for direction, wantx in [('1', 64), ('-1', 616)]:
            page.click(f'[data-mowdir="{direction}"]')
            setv('moWin', 8)
            setv('moWout', 8)
            page.evaluate('moStart=performance.now()-4200')
            page.wait_for_timeout(50)
            c = page.evaluate("""(()=>{const c=[...document.querySelectorAll('#xscene circle')].find(c=>c.getAttribute('fill')==='#0284c7');return{x:+c.getAttribute('cx'),y:+c.getAttribute('cy'),r:+c.getAttribute('r')}})()""")
            if abs(c['x'] - wantx) > .5 or abs((c['y'] + c['r']) - 278) > .1:
                fail.append(f'回归: 撞墙极端末段位置或地面接触错误: {c}')
    except Exception as e:
        fail.append(f'momentum 回归检查执行失败: {e}')
    return fail


def momentum_theorem_checks(page):
    """momentum-theorem 的接触几何、装置几何、关键表述和读数精度回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    try:
        s1 = state(0)
        boat, tire = s1['boat1'], s1['tire1']
        rx = 24 * (1 - .28 * tire['squash'])
        if abs((boat['x'] + 58) - (tire['x'] - rx)) > .15 or abs((tire['x'] + rx) - 544) > .15:
            fail.append('回归: 第1步轮胎压缩后未同时贴合船和码头')
        if abs((boat['y'] + 22) - 330) > .1:
            fail.append('回归: 第1步船底未贴水面')
    except Exception as e:
        fail.append(f'回归: 第1步几何检查对象缺失: {e}')

    try:
        s2 = state(1)
        blk = s2['blk2']
        if abs((blk['y'] + blk['h'] / 2) - 305) > .1:
            fail.append('回归: 第2步物块底边未落在地面上')
    except Exception as e:
        fail.append(f'回归: 第2步物块几何检查对象缺失: {e}')

    try:
        s9 = state(8)
        if '合外力' not in s9['graph9h']['title'] or '合外力' not in s9['graph9s']['title']:
            fail.append('回归: 第9步两条曲线未明确标为合外力')
    except Exception as e:
        fail.append(f'回归: 第9步合外力标注检查对象缺失: {e}')

    try:
        s10 = state(9)
        head, sheet = s10['presshead10'], s10['sheet10']
        if abs((head['y'] + head['h'] / 2) - (sheet['y'] - sheet['h'] / 2)) > .1:
            fail.append('回归: 第10步冲头底边未接触材料上表面')
    except Exception as e:
        fail.append(f'回归: 第10步冲压几何检查对象缺失: {e}')

    try:
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['恒力的冲量方向与该力方向相同；变力总冲量方向等于 Δp 方向', '力在时间轴下方时面积取负', '固定 m 和 v₀，只调作用时间', '教材第6–9页', '@media(max-width:480px)']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述或移动端规则“{need}”')
        if '作用越久，冲量越大' in html:
            fail.append('回归: 仍有无“大小”限定的冲量表述')
    except Exception as e:
        fail.append(f'回归: 页面表述检查失败: {e}')

    try:
        page.evaluate("""(()=>{for(const[id,v]of[['mtMass','0.03'],['mtV','1'],['mtHard','0.01'],['mtSoft','0.4']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}})()""")
        page.wait_for_timeout(30)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '+0.075' not in txt:
            fail.append('回归: 最小平均合外力未按有效数字显示为 0.075 N 量级')
    except Exception as e:
        fail.append(f'回归: 有效数字读数检查失败: {e}')

    try:
        page.click('#mtPresetBase')
        page.wait_for_timeout(30)

        def set_mt(tt):
            page.evaluate('(tt)=>{mtStart=performance.now()-tt*1000;renderMtScene(performance.now())}', tt)

        def geom():
            return page.evaluate("""(()=>{
                const out={};
                for(const side of ['hard','soft']){
                    const e=document.querySelector(`[data-egg="${side}"] > ellipse[stroke]`);
                    out[side]={cx:+e.getAttribute('cx'),cy:+e.getAttribute('cy'),rx:+e.getAttribute('rx'),ry:+e.getAttribute('ry'),bottom:+e.getAttribute('cy')+(+e.getAttribute('ry'))};
                }
                const h=document.querySelector('[data-hard-surface]'),p=document.querySelector('[data-soft-pad]');
                out.hardTop=+h.getAttribute('y');out.padTop=+p.getAttribute('y');out.padHeight=+p.getAttribute('height');
                out.velocityXs=[...document.querySelectorAll('#xscene line[stroke="#ea580c"]')].map(l=>+l.getAttribute('x1'));
                return out;
            })()""")

        set_mt(.9)
        g = geom()
        if not (g['hard']['bottom'] < g['hardTop'] - 1 and g['soft']['bottom'] < g['padTop'] - 1):
            fail.append('回归: 下落阶段鸡蛋提前穿入接触面')
        if not any(abs(x - 120) < .2 for x in g['velocityXs']) or not any(abs(x - 557) < .2 for x in g['velocityXs']):
            fail.append('回归: 速度箭头未移到鸡蛋外侧')

        set_mt(1.32)
        g = geom()
        if abs(g['hard']['bottom'] - g['hardTop']) > .15 or g['hard']['ry'] > 17:
            fail.append(f"回归: 硬面最大压缩时鸡蛋底部未贴面或形变错误: {g['hard']}")

        set_mt(2.28)
        g = geom()
        if abs(g['soft']['bottom'] - g['padTop']) > .15 or g['padHeight'] > 11.2:
            fail.append(f"回归: 软垫最大压缩时鸡蛋底部未贴合软垫上表面: soft={g['soft']} padTop={g['padTop']} padHeight={g['padHeight']}")

        set_mt(3.7)
        g = geom()
        if abs(g['hard']['bottom'] - g['hardTop']) > .15 or abs(g['soft']['bottom'] - g['padTop']) > .15 or g['padHeight'] < 21.9:
            fail.append('回归: 接触结束后鸡蛋仍嵌入或悬空于接触面')
    except Exception as e:
        fail.append(f'回归: 实验台接触几何检查执行失败: {e}')
    return fail


def momentum_conservation_checks(page):
    """momentum-conservation 的核心几何、守恒视觉、实验装置和交互状态回归检查。"""
    fail = []

    def state(step, frac):
        return page.evaluate(f'(()=>{{const b=BEATS[{step - 1}];return stateAt(b.t0+(b.t1-b.t0)*{frac}).S}})()')

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: momentum-conservation 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: momentum-conservation 任务卡或教学设计卡数量错误')

        s2 = state(2, .99)
        if not (s2['in2a']['x2'] < s2['in2a']['x1'] and s2['in2b']['x2'] > s2['in2b']['x1']):
            fail.append('回归: 第2步弹簧内力方向错误')
        if 'spring2' in s2:
            fail.append('回归: 第2步弹簧弹开后仍未脱离')
        bx = [p[0] for line in s2['bound2']['lines'] for p in line]
        left_edge = s2['cart2a']['x'] - s2['cart2a']['w'] / 2
        right_edge = s2['cart2b']['x'] + s2['cart2b']['w'] / 2
        if min(bx) > left_edge or max(bx) < right_edge:
            fail.append('回归: 第2步系统边界未始终包容两小车')
        if '水平外力可忽略' not in s2['zero2']['s']:
            fail.append('回归: 第2步总动量近似为 0 缺少外力条件')

        s3 = state(3, .99)
        if abs((s3['ball3a']['y'] + s3['ball3a']['r']) - 322) > .1 or abs((s3['ball3b']['y'] + s3['ball3b']['r']) - 322) > .1:
            fail.append('回归: 第3步两球仍浮在桌面上方')

        s4 = state(4, .5)
        gap = (s4['eqB4']['x'] - s4['eqB4']['w'] / 2) - (s4['eqA4']['x'] + s4['eqA4']['w'] / 2)
        if gap < 20:
            fail.append('回归: 第4步两公式卡仍重叠')

        s7 = state(7, .99)
        dl = 340 - s7['frag7a']['x']
        dr = s7['frag7b']['x'] - 340
        if abs(dl / dr - 2) > .03:
            fail.append('回归: 第7步静止爆炸碎片位移不符合质量反比')
        pl1 = abs(s7['pin7']['x2'] - s7['pin7']['x1'])
        pl2 = abs(s7['pout7']['x2'] - s7['pout7']['x1'])
        if abs(pl1 - pl2) > .1 or not (s7['pin7']['x2'] < s7['pin7']['x1'] and s7['pout7']['x2'] > s7['pout7']['x1']):
            fail.append('回归: 第7步动量箭头未画成等大反向')

        s8a = state(8, .3)
        s8b = state(8, .99)
        lin = abs(s8a['vin8']['x2'] - s8a['vin8']['x1'])
        lout = abs(s8b['vout8']['x2'] - s8b['vout8']['x1'])
        lref = abs(s8b['vref8']['x2'] - s8b['vref8']['x1'])
        loutref = abs(s8b['voutref8']['x2'] - s8b['voutref8']['x1'])
        if abs(lin / lout - 2 / .9) > .08 or abs(lref / loutref - 2 / .9) > .08:
            fail.append('回归: 第8步货车速度箭头未按 2:0.9 比例绘制')

        s11 = state(11, .9)
        if not all(k in s11 for k in ['timer11', 'speed11', 'flag11a', 'flag11b', 'gate11a', 'gate11b']):
            fail.append('回归: 第11步光电门、遮光条或光电计时器装置缺失')
        if 'v = Δx / Δt' not in ''.join(s11['speed11']['rows']):
            fail.append('回归: 第11步缺少 v=Δx/Δt 原理')

        s12c = state(12, .4)
        if abs((s12c['ball12b']['x'] - s12c['ball12a']['x']) - 16) > .5:
            fail.append('回归: 第12步碰撞前两球未按边缘接触连续运动')
        s12 = state(12, .99)
        if 'ball12a' in s12 or 'ball12b' in s12:
            fail.append('回归: 第12步碰前小球未移除，画面仍像同时有两对球')
        if s12['table12']['lines'][0][-1][0] != 368 or any(p[0] != 368 for p in s12['plumb12']['lines'][0]):
            fail.append('回归: 第12步槽口、碰撞点和铅垂线几何不一致')
        mark_x = [line[0][0] for line in s12['marks12']['lines']]
        if mark_x != [368, 463, 518, 598]:
            fail.append('回归: 第12步 O/M/P/N 标记位置错误')
        if abs((s12['fly121']['y'] + s12['fly121']['r']) - 400) > .1 or abs((s12['fly122']['y'] + s12['fly122']['r']) - 400) > .1:
            fail.append('回归: 第12步落点小球未落在地面上')
        if 'm₁OP = m₁OM + m₂ON' not in ''.join(s12['ratio12']['rows']):
            fail.append('回归: 第12步缺少完整数据验证式')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['外力冲量相对内力冲量可忽略', '某方向外力分量为 0', '教学中只在碰后持续阶段启用', '恒定制动加速度', '@media(max-width:480px)']:
            if need not in html:
                fail.append(f'回归: momentum-conservation 页面缺少关键表述“{need}”')
        if '破坏守恒' in html or '守恒被破坏' in html:
            fail.append('回归: 页面仍有“破坏守恒”类不严谨表述')

        s1 = state(1, .9)
        if s1['move1b']['ly'] >= 0:
            fail.append('回归: 第1步 vB 标签仍贴近轨道和边界')

        for model, disabled, expected_e in [('elastic', True, 1), ('sticky', True, 0), ('general', False, .4)]:
            if model == 'general':
                page.evaluate("""()=>{const el=document.getElementById('mcE');el.value=.4;el.dispatchEvent(new Event('input',{bubbles:true}))}""")
            page.evaluate('m=>mcSetModel(m)', model)
            page.wait_for_timeout(20)
            got = page.evaluate('()=>({disabled:document.getElementById("mcE").disabled,e:mcData().e})')
            if got['disabled'] is not disabled or abs(got['e'] - expected_e) > .001:
                fail.append(f'回归: {model} 模式恢复系数控件状态错误')
    except Exception as e:
        fail.append(f'momentum-conservation 回归检查执行失败: {e}')
    return fail


def collisions_checks(page):
    """collisions 的几何接触、教材数值、极限质量和动能损失回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: collisions 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: collisions 任务卡或教学设计卡数量错误')

        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        for a_id, b_id in [('c5a1', 'c5a2'), ('c5b1', 'c5b2')]:
            a, b = s5[a_id], s5[b_id]
            dist = ((b['x'] - a['x']) ** 2 + (b['y'] - a['y']) ** 2) ** .5
            if abs(dist - (a['r'] + b['r'])) > .3:
                fail.append(f'回归: 第5步 {a_id}/{b_id} 未刚好接触')
        v1o, v2o = s5['out5b1'], s5['out5b2']
        if not (v2o['x2'] > v2o['x1'] and v2o['y2'] < v2o['y1']):
            fail.append('回归: 第5步非对心碰撞 v₂′ 未沿球心连线向右上')
        if not (v1o['y2'] > v1o['y1']):
            fail.append('回归: 第5步非对心碰撞 v₁′ 横向分量未与 v₂′ 相反')

        s1 = page.evaluate('stateAt(BEATS[0].t1-.02).S')
        if 'i1v2' in s1:
            label_y = s1['i1v2']['y2'] + s1['i1v2']['ly']
            card_bottom = s1['kq1']['y'] + s1['kq1']['h'] / 2
            if label_y - card_bottom < 10:
                fail.append('回归: 第1步 v₂′ 标签仍贴近右上卡片')

        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        gap7 = (s7['twoe7']['x'] - s7['twoe7']['w'] / 2) - (s7['two7']['x'] + s7['two7']['w'] / 2)
        if gap7 < 20:
            fail.append('回归: 第7步两个说明卡仍重叠')
        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        for a_id, b_id in [('mv7', 'en7'), ('res71', 'res72')]:
            gap8 = (s8[b_id]['x'] - s8[b_id]['w'] / 2) - (s8[a_id]['x'] + s8[a_id]['w'] / 2)
            if gap8 < 20:
                fail.append(f'回归: 第8步 {a_id}/{b_id} 仍重叠')

        for idx, rail in [(5, 312), (8, 312), (9, 318), (10, 318), (11, 318)]:
            balls = page.evaluate(f'Object.values(stateAt(BEATS[{idx}].t1-.02).S).filter(it=>it.type==="coBall"&&it.r===29)')
            if not balls or any(abs((b['y'] + b['r']) - rail) > .2 for b in balls):
                fail.append(f'回归: 第{idx + 1}步小球底部未贴轨道')

        page.click('#coPresetText')
        page.wait_for_timeout(40)
        txt = page.evaluate("document.getElementById('readout').innerText")
        for need in ['+0.0667 m/s', '0.00550 J', '0.00133 J', '0.00417 J', '75.8%']:
            if need not in txt:
                fail.append(f'回归: 教材粘连练习读数缺少 {need}')
                break

        for preset in ['coPresetHeavy', 'coPresetLight']:
            page.click('#' + preset)
            page.wait_for_timeout(40)
            txt = page.evaluate("document.getElementById('readout').innerText")
            if '动能损失比例\n0%' not in txt:
                fail.append(f'回归: {preset} 弹性碰撞动能损失未归零')
            bad = page.evaluate("""(()=>{const d=coCollisionData(),bad=[];for(let tt=0;tt<=4.65;tt+=.025){const p=coCollisionPositions(d,tt);for(const[x,r]of[[p.x1,p.r],[p.x2,p.r]])if(!Number.isFinite(x)||x-r<18||x+r>662)bad.push([tt,x,r,p.phase]);if(d.can&&(p.x2-p.x1)<58-1e-6)bad.push([tt,'overlap',p.x1,p.x2,p.phase])}return bad})()""")
            if bad:
                fail.append(f'回归: {preset} 动画越界或穿模 {bad[0]}')

        for mode, expected in [('elastic', True), ('sticky', True), ('inelastic', False)]:
            page.evaluate('m=>coSetType(m)', mode)
            if page.evaluate('document.getElementById("coE").disabled') is not expected:
                fail.append(f'回归: {mode} 模式恢复系数滑块禁用状态错误')

        probe = page.evaluate("""()=>{
          const cases=[
            ['light-heavy',{coM1:.02,coM2:2,coV1:1.2,coV2:0},2.8],
            ['heavy-light',{coM1:2,coM2:.02,coV1:1.2,coV2:0},2.8],
            ['both-left',{coM1:.6,coM2:.6,coV1:-.5,coV2:-1.2},2.8],
            ['no-hit',{coM1:.6,coM2:.6,coV1:.2,coV2:.8},2.8]
          ],out=[];
          coSetType('elastic');
          for(const[name,vals,tt]of cases){
            for(const[id,v]of Object.entries(vals))document.getElementById(id).value=v;
            const now=performance.now();coStart=now-tt*1000;renderCo(now);
            const d=coCollisionData(),p=coCollisionPositions(d,tt%4.65);
            const lines=[...document.querySelectorAll('#xscene line[stroke="#ea580c"]')];
            const starts=lines.map(l=>({x:+l.getAttribute('x1'),y:+l.getAttribute('y1')}));
            const anchored=starts.every(a=>Math.abs(a.x-(a.y<180?p.x2:p.x1))<.02);
            out.push({name,anchored,lines:starts.length,small:document.getElementById('xscene').innerHTML.includes('最短可见长度'),statusY:[...document.querySelectorAll('#xscene text')].some(t=>+t.getAttribute('y')===396)});
          }
          return out;
        }""")
        for row in probe:
            if not row['anchored']:
                fail.append(f"回归: 实验台 {row['name']} 速度箭头起点与球心水平位置脱开")
            if row['name'] != 'no-hit' and row['lines'] < 2:
                fail.append(f"回归: 实验台 {row['name']} 末速度箭头缺失")
            if not row['statusY']:
                fail.append(f"回归: 实验台 {row['name']} 底部状态文字未移到 y=396")
        if not probe[0]['small']:
            fail.append('回归: 轻撞重极小 v₂′ 没有最短可见箭头说明')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['在光滑水平面上，两辆相同小车中一辆静止、另一辆以速度 v 撞来', '动能损失 Ek−Ek′', 'e = 相对分离速度 / 相对接近速度', '0.00417 J（即 4.17×10⁻³ J）', '教材页码第21–24页']:
            if need not in html:
                fail.append(f'回归: collisions 页面缺少关键表述“{need}”')
    except Exception as e:
        fail.append(f'collisions 回归检查执行失败: {e}')
    return fail


def recoil_checks(page):
    """recoil 的反冲方向、动量箭头、分离几何和教材数值回归检查。"""
    fail = []

    def state(step, frac=.99):
        return page.evaluate(f'(()=>{{const b=BEATS[{step - 1}];return stateAt(b.t0+(b.t1-b.t0)*{frac}).S}})()')

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: recoil 导览不是 13 步')
        if page.evaluate('BEATS.some(b=>b.dur!==13)'):
            fail.append('回归: recoil 导览步长不全是 13 秒')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: recoil 任务卡或教学设计卡数量错误')

        s1 = state(1)
        if not (s1['jet1']['x2'] > s1['jet1']['x1'] and s1['vmove1']['x2'] < s1['vmove1']['x1']):
            fail.append('回归: 第1步章鱼喷水与身体运动未反向')

        s2 = state(2)
        cannon_back = 250 - s2['cannon2']['x']
        bullet_forward = s2['bullet2']['x'] - 286
        lv_b = abs(s2['vb2']['x2'] - s2['vb2']['x1'])
        lv_c = abs(s2['vc2']['x2'] - s2['vc2']['x1'])
        if abs(bullet_forward / cannon_back - 6) > .03 or abs(lv_b / lv_c - 6) > .03:
            fail.append('回归: 第2步炮弹与炮身位移、速度箭头未按同一比例')
        lp_b = abs(s2['pb2']['x2'] - s2['pb2']['x1'])
        lp_c = abs(s2['pc2']['x2'] - s2['pc2']['x1'])
        if abs(lp_b - lp_c) > .1 or not (s2['pb2']['x2'] > s2['pb2']['x1'] and s2['pc2']['x2'] < s2['pc2']['x1']):
            fail.append('回归: 第2步炮弹与炮身动量箭头未等大反向')
        if max(s2['pb2']['x1'], s2['pb2']['x2']) > 640 or max(s2['vb2']['x1'], s2['vb2']['x2']) > 640:
            fail.append('回归: 第2步炮弹速度或动量箭头跑出画面')

        s3 = state(3)
        if s3['spr3']['angle'] >= 0:
            fail.append('回归: 第3步喷灌装置转动方向与水流反冲方向相反性被破坏')
        if not (s3['spin3']['x2'] < s3['spin3']['x1'] and s3['spin3']['y2'] < s3['spin3']['y1']):
            fail.append('回归: 第3步喷灌转动趋势箭头方向错误')

        s4 = state(4)
        if s4['tube4']['angle'] >= 0:
            fail.append('回归: 第4步弯管盛水容器转动方向与水流反冲方向相反性被破坏')

        s5 = state(5)
        if abs(s5['part5a']['x'] - 230) > .2 or abs(s5['part5b']['x'] - 536) > .2:
            fail.append('回归: 第5步静止系统分开后的位移比错误')
        lp1 = abs(s5['p5a']['x2'] - s5['p5a']['x1'])
        lp2 = abs(s5['p5b']['x2'] - s5['p5b']['x1'])
        if abs(lp1 - lp2) > .1 or not (s5['p5a']['x2'] < s5['p5a']['x1'] and s5['p5b']['x2'] > s5['p5b']['x1']):
            fail.append('回归: 第5步静止系统动量箭头未等大反向')
        bx = [p[0] for line in s5['bound5']['lines'] for p in line]
        if min(bx) > s5['part5a']['x'] - s5['part5a']['r'] or max(bx) < s5['part5b']['x'] + s5['part5b']['r']:
            fail.append('回归: 第5步系统边界未包住两部分')
        if max(s5['p5b']['x1'], s5['p5b']['x2']) > max(bx):
            fail.append('回归: 第5步动量箭头穿出系统边界')

        s6 = state(6)
        gap12 = (s6['q6b']['x'] - s6['q6b']['w'] / 2) - (s6['q6a']['x'] + s6['q6a']['w'] / 2)
        gap23 = (s6['q6c']['x'] - s6['q6c']['w'] / 2) - (s6['q6b']['x'] + s6['q6b']['w'] / 2)
        if gap12 < 12 or gap23 < 12:
            fail.append('回归: 第6步三个问题卡仍重叠')
        if max(p[0] for line in s6['sys6']['lines'] for p in line) > s6['ship6']['x'] - 58:
            fail.append('回归: 第6步系统边界仍把参考飞船圈进人-物体系统')

        s9 = state(9)
        if not (s9['rocket9']['y'] < 220 < s9['gas9']['y']):
            fail.append('回归: 第9步火箭与燃气未沿相反方向分离')
        lv = abs(s9['vr9']['y2'] - s9['vr9']['y1'])
        lu = abs(s9['vg9']['y2'] - s9['vg9']['y1'])
        if abs(lu / lv - 55 / 30) > .03:
            fail.append('回归: 第9步燃气与火箭速度箭头未按位移比例绘制')
        if s9['mom9']['y'] - s9['mom9']['h'] / 2 < 384:
            fail.append('回归: 第9步公式卡仍贴近参考系边界和速度箭头')

        html = page.evaluate('document.documentElement.innerHTML')
        rocket_draw = html.find('g+=rceRocketSvg(rx,ry,flame')
        top_tip_draw = max(html.find('if(fly>=1)g+=xText(170,61'), html.find('if(fly&gt;=1)g+=xText(170,61'))
        if rocket_draw < 0 or top_tip_draw < 0 or rocket_draw > top_tip_draw:
            fail.append('回归: 实验台火箭到顶提示又可能被火箭体遮挡')
        if '306-166*flyAt(te)+56+55*age' not in html:
            fail.append('回归: 实验台燃气微粒不再按喷出时刻留在火箭后方')
        for need in ['2000～5000 m/s', '一般小于 10', '7.9 km/s', '50x = 0.075(100−x)', '7.3×10³ m/s', '5.5×10³ m/s', '@media(max-width:480px)', 'const deg=-(now/1000)']:
            if need not in html:
                fail.append(f'回归: recoil 页面缺少教材关键内容“{need}”')

        page.click('#rcPresetAstronaut')
        page.wait_for_timeout(40)
        txt = page.evaluate("document.getElementById('readout').innerText")
        for need in ['0.075 m/s', '600 s', '7.49 kg·m/s']:
            if need not in txt:
                fail.append(f'回归: 航天员练习预设读数缺少 {need}')
                break
    except Exception as e:
        fail.append(f'recoil 回归检查执行失败: {e}')
    return fail


def shm_energy_checks(page):
    """shm-energy 的回复力方向、能量数值与关键画面回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: shm-energy 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: shm-energy 任务卡或教学设计卡数量错误')
        body = page.evaluate('document.body.innerText')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['F = −kx', '回复力是按效果命名的力', 'E = Ek + Ep = ½kA²', 'AO = 4 cm，OB = 6 cm', '实际运动都有能量损耗']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        tbl = s8.get('tbl8', {})
        if tbl.get('x', 0) + tbl.get('cw', 999) * len(tbl.get('rows', [[]])[0]) > 680:
            fail.append('回归: 第8步教材表格仍超出画布')
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        if s10.get('eb10', {}).get('type') != 'seCompareBars':
            fail.append('回归: 第10步振幅能量比较柱缺失')

        bad_vectors = page.evaluate('''(()=>{
            const bad=[];
            for(const[bi,cx]of[[6,270],[10,270],[12,270]]){
              for(const frac of[.2,.35,.5,.65,.8]){
                const b=BEATS[bi],s=stateAt(b.t0+(b.t1-b.t0)*frac).S,ids=Object.keys(s);
                const fid=ids.find(k=>k.endsWith('force')),bid=ids.find(k=>k.endsWith('ball')),eid=ids.find(k=>s[k].type==='seEBars');
                const f=s[fid],ball=s[bid],e=s[eid];
                if(f&&ball){
                  const dx=ball.x-cx;
                  if(dx>0&&!(f.x2<f.x1))bad.push([bi,frac,'positive-x force not left']);
                  if(dx<0&&!(f.x2>f.x1))bad.push([bi,frac,'negative-x force not right']);
                }
                if(e&&Math.abs(e.ek+e.ep-.5)>1e-9)bad.push([bi,frac,'energy sum',e.ek,e.ep]);
              }
            }
            return bad
        })()''')
        if bad_vectors:
            fail.append(f'回归: 导览力方向或能量守恒数值错误: {bad_vectors[0]}')

        def setv(id, value):
            page.evaluate(
                "document.getElementById('%s').value='%s';"
                "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
            page.wait_for_timeout(20)

        setv('seM', .4)
        setv('seK', 100)
        page.click('#seAtEq')
        page.wait_for_timeout(40)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '回复力 F\n0 N' not in txt or '弹性势能 Ep\n0 J' not in txt:
            fail.append('回归: 实验台平衡位置停点不是严格的 F=0、Ep=0')
        page.click('#seAtMax')
        page.wait_for_timeout(40)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '速度 v\n0 m/s' not in txt or '动能 Ek\n0 J' not in txt:
            fail.append('回归: 实验台最大位移停点不是严格的 v=0、Ek=0')
        setv('seA', 4)
        page.click('#seAtMax')
        page.wait_for_timeout(30)
        if '总机械能 E\n0.08 J' not in page.evaluate("document.getElementById('readout').innerText"):
            fail.append('回归: A=4 cm 时总机械能不是 0.08 J')
        setv('seA', 8)
        page.click('#seAtMax')
        page.wait_for_timeout(30)
        if '总机械能 E\n0.32 J' not in page.evaluate("document.getElementById('readout').innerText"):
            fail.append('回归: A=8 cm 时总机械能不是 0.32 J')
        heights_bad = page.evaluate('''(()=>{
            const ph=.8,a=.08,m=.4,k=100;
            for(const[id,v]of Object.entries({seA:8,seM:m,seK:k})){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}
            seTPhase=ph;seRender();
            const x=a*Math.cos(ph),v=-a*Math.sqrt(k/m)*Math.sin(ph),ep=.5*k*x*x,ek=.5*m*v*v;
            const bars=[...document.querySelectorAll('#xscene rect')].filter(r=>['#059669','#7c3aed'].includes(r.getAttribute('fill'))).map(r=>({fill:r.getAttribute('fill'),h:+r.getAttribute('height')}));
            const hh=Object.fromEntries(bars.map(r=>[r.fill,r.h]));
            return Math.abs(hh['#059669']-ek*170)>.02||Math.abs(hh['#7c3aed']-ep*170)>.02
        })()''')
        if heights_bad:
            fail.append('回归: 实验台能量柱条高度不符合 Ek/Ep 计算值')
    except Exception as e:
        fail.append(f'shm-energy 回归检查执行失败: {e}')
    return fail


def simple_harmonic_checks(page):
    """simple-harmonic 审查退回问题的几何与表述回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: simple-harmonic 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: simple-harmonic 任务卡或教学设计卡数量错误')

        body = page.evaluate('document.body.innerText')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['水平弹簧振子的平衡位置对应弹簧未形变', '竖直弹簧振子的平衡位置是弹力与重力平衡的位置', '重力只改变平衡位置']:
            if need not in body:
                fail.append(f'回归: 教学设计卡缺少“{need}”')
        cap9 = page.evaluate('BEATS[8].cap')
        if '在这个计时起点下' not in cap9:
            fail.append('回归: 正弦验证未限定计时起点')
        cap11 = page.evaluate('BEATS[10].cap')
        if '读图位移大小都约为 7 cm' not in cap11 or '计算都约为 7.07 cm' not in cap11:
            fail.append('回归: 教材读图值未区分读图约值与正弦计算值')
        cap13 = page.evaluate('BEATS[12].cap')
        if '振子能保持静止的位置' not in cap13 or '回复力为 0' not in cap13:
            fail.append('回归: 回顾中的平衡位置表述不准确')

        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        st7 = s7.get('start7', {})
        if not (st7.get('lx', 999) < st7.get('x', 0) - 70 and st7.get('ly', 0) > st7.get('y', 999) + 18):
            fail.append('回归: 第7步计时起点标签未移到小球左下方')

        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        for pid in ['pt120', 'pt121']:
            p = s11.get(pid, {})
            if p.get('lx', 0) - p.get('x', 999) < 22:
                fail.append('回归: 第11步时刻标签未横向避开竖直虚线')

        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        ans = s12.get('ans13', {})
        seg = s12.get('seg1301', {})
        seg_y = seg.get('lines', [[[0, 0]]])[0][0][1]
        if ans.get('y', 0) < 390 or abs(ans.get('y', 0) - seg_y) < 180:
            fail.append('回归: 第12步答案卡未移到右下空白区')
        if 'segticks13' not in s12 or seg_y > 140:
            fail.append('回归: 第12步彩色区间条缺少端点刻度或未避开纵轴箭头')

        page.evaluate("""(()=>{
            const set=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
            set('inAmp','10');set('inMass','2');set('inK','4');
            shxSetPlaying(false);shxT=2*Math.PI*Math.sqrt(2/4)*.75;shxRender();
        })()""")
        geom = page.evaluate("""(()=>{
            const ball=[...document.querySelectorAll('#xscene circle')].find(c=>c.getAttribute('fill')==='#d97706');
            const label=[...document.querySelectorAll('#xscene text')].find(t=>t.textContent==='竖直弹簧振子');
            return {bottom:+ball.getAttribute('cy')+(+ball.getAttribute('r')),labelY:+label.getAttribute('y')};
        })()""")
        if geom['labelY'] - geom['bottom'] < 28:
            fail.append('回归: 实验台最大振幅最低点仍接近装置标签')
        page.evaluate("""(()=>{
            const omega=Math.sqrt(4/2),T=2*Math.PI/omega;
            shxT=(Math.PI+Math.asin(31/70))/omega+2*T;shxRender();
        })()""")
        geom2 = page.evaluate("""(()=>{
            const pen=[...document.querySelectorAll('#xscene circle')].find(c=>c.getAttribute('fill')==='#059669');
            const tx=[...document.querySelectorAll('#xscene text')].find(t=>t.textContent==='t');
            return {penX:+pen.getAttribute('cx'),penY:+pen.getAttribute('cy'),tX:+tx.getAttribute('x'),tY:+tx.getAttribute('y')};
        })()""")
        if geom2['penX'] != 650 or geom2['tX'] - geom2['penX'] < 20:
            fail.append('回归: 实验台滚动阶段 t 标签仍可能压住描图点')
        if '模型计算的读数' not in html:
            fail.append('回归: 一次全振动时间未注明是模型计算读数')
    except Exception as e:
        fail.append(f'simple-harmonic 回归检查执行失败: {e}')
    return fail


def pendulum_checks(page):
    """pendulum 审查问题的周期比、测量暂停路径、不足一次不出 g、受力分解闭合回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: pendulum 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: pendulum 任务卡或教学设计卡数量错误')

        # 受力分解矢量闭合：F切 + F径 = G，且虚线端点与箭头端点一致
        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S')
        fa, ra, ga, pa = s4['farrow4'], s4['rarrow4'], s4['garrow4'], s4['para4']
        cx, cy = ga['x1'], ga['y1']
        if abs((fa['x2'] - cx) + (ra['x2'] - cx) - (ga['x2'] - cx)) > .5 or abs((fa['y2'] - cy) + (ra['y2'] - cy) - (ga['y2'] - cy)) > .5:
            fail.append('回归: 受力分解不满足 F切+F径=G')
        if abs(fa['x1'] - cx) > .01 or abs(ra['x1'] - cx) > .01 or abs(fa['y1'] - cy) > .01 or abs(ra['y1'] - cy) > .01:
            fail.append('回归: 分力未从球心出发')
        if abs(pa['lines'][0][0][0] - fa['x2']) > .01 or abs(pa['lines'][0][0][1] - fa['y2']) > .01 or abs(pa['lines'][0][1][0] - ga['x2']) > .01 or abs(pa['lines'][0][1][1] - ga['y2']) > .01:
            fail.append('回归: 平行四边形虚线与分力/重力端点不重合')
        if abs(pa['lines'][1][0][0] - ra['x2']) > .01 or abs(pa['lines'][1][1][1] - ga['y2']) > .01:
            fail.append('回归: 平行四边形径向虚线端点不重合')
        if 'notall4' not in s4 or 'F_T−mg cosθ=mv²/l' not in s4['notall4'].get('tip', ''):
            fail.append('回归: 第4步缺少回复力不是全部合力说明')

        # 长短摆周期比严格 2:1：第8步进行 4.1s 后长摆 2 次、短摆 4 次
        page.evaluate('seek(BEATS[7].t0+4.1,false)')
        page.wait_for_timeout(60)
        import re
        counts = re.findall(r'全振动 (\d+) 次', page.evaluate("document.getElementById('dyn').textContent"))
        if counts != ['2', '4']:
            fail.append(f'回归: 长短摆周期比不是严格 2:1（计数 {counts}）')

        # 测量模式暂停路径：自由模式暂停后切测量模式，摆球和停表仍运行
        page.click('[data-xmode="free"]')
        page.evaluate('pdSetPlaying(false)')
        page.click('[data-xmode="measure"]')
        page.click('#xrelease')
        mt0 = page.evaluate('pdMT')
        page.wait_for_timeout(700)
        mt1 = page.evaluate('pdMT')
        if not mt1 > mt0 + .5:
            fail.append('回归: 自由模式暂停后测量模式摆球不动')
        # 不足一次全振动不出 g
        page.click('#xtime')
        page.wait_for_timeout(120)
        page.click('#xtime')
        page.wait_for_timeout(60)
        txt = page.evaluate("document.getElementById('readout').innerText")
        if '测得 g=4π²l/T²' in txt or '无法计算' not in txt:
            fail.append('回归: 不足一次全振动仍算出 g')
        # 计数器辅助计数提示
        if '不能漏记或多记' not in page.evaluate('document.documentElement.innerHTML'):
            fail.append('回归: 计数器辅助计数提示缺失')
        # 运动状态读数拆分
        page.click('[data-xmode="free"]')
        page.wait_for_timeout(80)
        if '运动方向' not in page.evaluate("document.getElementById('readout').innerText") or '与平衡位置' not in page.evaluate("document.getElementById('readout').innerText"):
            fail.append('回归: 运动状态读数未拆成方向与平衡位置关系')
    except Exception as e:
        fail.append(f'pendulum 回归检查执行失败: {e}')
    return fail


def wave_formation_checks(page):
    """wave-formation 的质点运动方向、教材数值和关键几何回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: wave-formation 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: wave-formation 任务卡或教学设计卡数量错误')

        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        if abs(s8.get('rope8', {}).get('lag', 0) - 1 / 16) > 1e-9 or s8.get('rope8', {}).get('n') != 20:
            fail.append('回归: 教材练习的 T/16 滞后关系缺失')
        s13 = page.evaluate('stateAt(BEATS[12].t1-.02).S')
        if s13.get('rope14', {}).get('y') != 250 or s13.get('particle14', {}).get('x') != 298:
            fail.append('回归: 速度对比步骤的绳波基准线或标记质点几何错误')
        if abs(s13.get('frontdot14', {}).get('y', 0) - (250 - 41)) > .1:
            fail.append('回归: 同一波峰标记没有落在波形上')

        caps = ' '.join(page.evaluate('BEATS.map(b=>b.cap)'))
        for need in ['波源和能够传播振动的介质', '介质本身并不随波一起传播', '波传播速度描述“振动状态”', '质点振动速度描述某个质点']:
            if need not in caps:
                fail.append(f'回归: 导览缺少“{need}”')

        # 横波中被标记质点的水平坐标不变、纵坐标随时间变化。
        vals = []
        for frac in [.55, .85]:
            page.evaluate(f'seek(BEATS[4].t0+BEATS[4].dur*{frac},false)')
            page.wait_for_timeout(20)
            vals.append(page.evaluate("""[...document.querySelectorAll('section.walk svg circle[fill="#dc2626"]')].map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')})).filter(p=>Math.abs(p.x-286)<.1)"""))
        if not all(vals) or len({round(v[0]['x'], 3) for v in vals}) != 1 or len({round(v[0]['y'], 2) for v in vals}) < 2:
            fail.append('回归: 横波标记质点不是水平位置固定、只上下振动')

        # 纵波中被标记弹簧圈的竖直坐标不变、水平位置随时间往复。
        vals = []
        for frac in [.5, .75]:
            page.evaluate(f'seek(BEATS[8].t0+BEATS[8].dur*{frac},false)')
            page.wait_for_timeout(20)
            vals.append(page.evaluate("""[...document.querySelectorAll('section.walk svg ellipse[stroke="#dc2626"]')].map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}))"""))
        if not all(vals) or len({round(v[0]['y'], 3) for v in vals}) != 1 or len({round(v[0]['x'], 2) for v in vals}) < 2:
            fail.append('回归: 纵波标记弹簧圈不是只沿水平方向振动')

        page.click('[data-wfmode="transverse"]')
        page.evaluate('wfxT=.4;wfxRender()')
        x0 = page.evaluate("document.querySelector('#xscene circle[fill=\"#dc2626\"]')?.getAttribute('cx')")
        page.evaluate('wfxT=1.1;wfxRender()')
        x1 = page.evaluate("document.querySelector('#xscene circle[fill=\"#dc2626\"]')?.getAttribute('cx')")
        if not x0 or x0 != x1:
            fail.append('回归: 实验台横波标记质点水平坐标发生变化')

        page.click('[data-wfmode="longitudinal"]')
        page.evaluate('wfxSetPlaying(false)')
        page.evaluate('wfxT=0;wfxRender()')
        if page.evaluate("[...document.querySelectorAll('#xscene text')].some(t=>t.textContent==='密部')"):
            fail.append('回归: 纵波尚未传来时提前标出密部')
        page.evaluate('wfxT=2.8;wfxRender()')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').innerText")
        if not page.evaluate("[...document.querySelectorAll('#xscene text')].some(t=>t.textContent==='密部')") or not page.evaluate("[...document.querySelectorAll('#xscene text')].some(t=>t.textContent==='疏部')") or '质点振动速率' not in txt:
            fail.append('回归: 实验台纵波密部疏部或速度读数缺失')

        # 密部/疏部必须用真实相邻间距判定：密部小于平衡间距，疏部大于平衡间距；波前不足时不许硬凑标签。
        page.evaluate('wfxT=.3;wfxRender()')
        early_labels = page.evaluate("[...document.querySelectorAll('#xscene text')].filter(t=>['密部','疏部'].includes(t.textContent)).map(t=>t.textContent)")
        if '疏部' in early_labels:
            fail.append('回归: 纵波 only-compression 阶段提前标出疏部')
        page.evaluate('wfxT=2.8;wfxRender()')
        bad_density = page.evaluate("""(()=>{
         const ell=[...document.querySelectorAll('#xscene ellipse')].map(e=>+e.getAttribute('cx')).sort((a,b)=>a-b);
         return [...document.querySelectorAll('#xscene text')].filter(t=>['密部','疏部'].includes(t.textContent)).map(t=>{
          const x=+t.getAttribute('x');let bi=-1,bdist=1e9;
          for(let i=0;i<ell.length-1;i++){const mid=(ell[i]+ell[i+1])/2;if(Math.abs(mid-x)<bdist){bdist=Math.abs(mid-x);bi=i}}
          return {kind:t.textContent,d:bi>=0?ell[bi+1]-ell[bi]:28,bdist,bi};
         }).filter(o=>o.bi<0||o.bdist>10||(o.kind==='密部'&&o.d>=28)||(o.kind==='疏部'&&o.d<=28));
        })()""")
        if bad_density:
            fail.append(f'回归: 实验台密部/疏部标签与实际间距不符 {bad_density}')

        # 高编号质点的说明文字不得压到右下红色双向箭头。
        page.evaluate("document.getElementById('wfP').value=18;document.getElementById('wfP').dispatchEvent(new Event('input',{bubbles:true}))")
        page.evaluate('wfxT=2.8;wfxRender()')
        overlap_high = page.evaluate("""(()=>{
         const t=[...document.querySelectorAll('#xscene text')].find(t=>t.textContent==='质点 18');
         const l=[...document.querySelectorAll('#xscene line')].find(l=>l.getAttribute('stroke')==='#dc2626'&&l.getAttribute('y1')==='350'&&l.getAttribute('y2')==='350');
         if(!t||!l)return true;
         const b=t.getBBox(),x1=+l.getAttribute('x1'),x2=+l.getAttribute('x2'),y=350;
         return b.x<x2&&b.x+b.width>x1&&b.y<y+2&&b.y+b.height>y-2;
        })()""")
        if overlap_high:
            fail.append('回归: 实验台高编号质点文字压到水平振动箭头')

        # 导览中的密疏标签同样逐个对照真实椭圆间距。
        for frac in [.1, .5, .95]:
            page.evaluate(f'seek(BEATS[8].t0+BEATS[8].dur*{frac},false)')
            page.wait_for_timeout(20)
            bad_scene_density = page.evaluate("""(()=>{
             const ell=[...document.querySelectorAll('section.walk svg ellipse')].map(e=>+e.getAttribute('cx')).sort((a,b)=>a-b);
             return [...document.querySelectorAll('section.walk svg text')].filter(t=>['密部','疏部'].includes(t.textContent)).map(t=>{
              const x=+t.getAttribute('x');let bi=-1,bdist=1e9;
              for(let i=0;i<ell.length-1;i++){const mid=(ell[i]+ell[i+1])/2;if(Math.abs(mid-x)<bdist){bdist=Math.abs(mid-x);bi=i}}
              return {kind:t.textContent,d:bi>=0?ell[bi+1]-ell[bi]:25,bdist,bi};
             }).filter(o=>o.bi<0||o.bdist>10||(o.kind==='密部'&&o.d>=25)||(o.kind==='疏部'&&o.d<=25));
            })()""")
            if bad_scene_density:
                fail.append(f'回归: 导览密部/疏部标签与实际间距不符({frac}) {bad_scene_density}')

        if '横波位移取向上为正，纵波位移取向右为正' not in page.evaluate('document.body.innerText'):
            fail.append('回归: 实验台缺少横波/纵波位移正方向说明')
        s8full = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        if '到 t=T/2 时' not in s8full.get('half8', {}).get('s', '') or '质点8位移为正，正在向上运动' not in s8full.get('half8', {}).get('s', ''):
            fail.append('回归: 练习步骤 T/2 状态卡仍把对应时刻写成当前事实或表述不准')
        if '向上为质点振动位移的正方向' not in page.evaluate('BEATS[7].cap'):
            fail.append('回归: 练习步骤缺少向上为正的方向规定')
    except Exception as e:
        fail.append(f'wave-formation 回归检查执行失败: {e}')
    return fail


def wave_description_checks(page):
    """wave-description 的教材数值、微平移判方向和 v=λf 实验台回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: wave-description 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: wave-description 任务卡或教学设计卡数量错误')

        caps = ' '.join(page.evaluate('BEATS.map(b=>b.cap)'))
        for need in ['波形图 y-x 是某一时刻各质点的位移', '振动图像 y-t 是某一质点在各时刻的位移', '纵波中，两个相邻密部或两个相邻疏部之间的距离也等于波长', 'v=λ/T=fλ', 'T＞0.5 s', 'v=0.06/0.5=0.12 m/s', 'v=0.18/0.5=0.36 m/s']:
            if need not in caps:
                fail.append(f'回归: 导览缺少“{need}”')

        s1 = page.evaluate('stateAt(BEATS[0].t1-.02).S')
        if s1.get('vdot1', {}).get('fill') != '#0891b2':
            fail.append('回归: 第1步右图记录点未与左图红质点区分颜色')
        s3 = page.evaluate('stateAt(BEATS[2].t1-.02).S')
        if abs(s3.get('shm3', {}).get('y1', 0) - 181) > .1 or abs(s3.get('shm3', {}).get('y2', 0) - 329) > .1:
            fail.append('回归: 第3步质点简谐运动箭头未对齐实际峰谷')
        if abs(s3.get('amp3', {}).get('lx', 0) - 632) > .1:
            fail.append('回归: 第3步振幅标签仍压在双箭头上')
        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S')
        if abs(s4.get('sync4', {}).get('y1', 0) - s4.get('sync4', {}).get('y2', 1)) > .1:
            fail.append('回归: 第4步同一红点连线未连接同一时刻位移')
        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        if s5.get('sync5lab', {}).get('s') != '这些红点同步上下':
            fail.append('回归: 第5步红点数量表述未修正')
        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        if abs(s6.get('dx6', {}).get('x2', 0) - s6.get('dx6', {}).get('x1', 0) - 180) > .1 or s6.get('dx6', {}).get('lx') == 0:
            fail.append('回归: 一周期平移一波长的箭头或标签位置错误')
        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        if abs(s12.get('solid12', {}).get('lambda', 0) - 168) > .1 or abs(s12.get('dash12', {}).get('time', 0) - .25) > 1e-9:
            fail.append('回归: 教材例题 λ=24 cm 或 1/4 波长平移几何错误')
        if not s12.get('leftex12', {}).get('lx') or not s12.get('rightex12', {}).get('lx') or not s12.get('lam12', {}).get('lx'):
            fail.append('回归: 教材例题平移量标签仍在画布外')
        if abs(s6.get('vib6', {}).get('y1', 0) - 180) > .1 or abs(s6.get('vib6', {}).get('y2', 0) - 310) > .1:
            fail.append('回归: 第6步质点振动箭头未对齐实际峰谷')
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        if abs(abs(s11.get('left11', {}).get('x2', 0) - s11.get('left11', {}).get('x1', 0)) - 32.4) > .2:
            fail.append('回归: 第11步左移示意箭头未按实际 1/4 波长平移比例绘制')
        s13 = page.evaluate('stateAt(BEATS[12].t1-.02).S')
        if s13.get('sum13b', {}).get('sub') != '相位总相同的相邻质点间距':
            fail.append('回归: 总结页缺少“相位总相同”的“总”字')

        # 实验台：v=λf、Δx=vt、质点 x 坐标不变、微平移方向与速度方向一致。
        page.evaluate('wdxSetPlaying(false)')
        page.evaluate("""(()=>{for(const[id,v]of [['wdV','1'],['wdF','0.625'],['wdX','2.4']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};wdxT=.8;wdxDir='right';wdxRender()})()""")
        txt = page.evaluate("document.getElementById('readout').innerText")
        for need in ['1 m/s', '1.6 m', '0.8 m', '0.625 Hz / 1.6 s']:
            if need not in txt:
                fail.append(f'回归: 实验台默认核算缺少 {need}')
        x0 = page.evaluate("document.querySelector('#xscene circle[fill=\"#dc2626\"]')?.getAttribute('cx')")
        page.evaluate('wdxT=1.37;wdxRender()')
        x1 = page.evaluate("document.querySelector('#xscene circle[fill=\"#dc2626\"]')?.getAttribute('cx')")
        if not x0 or x0 != x1:
            fail.append('回归: 实验台标记质点水平坐标发生变化')

        signs = page.evaluate("""(()=>{const out=[];for(const dir of ['right','left']){wdxDir=dir;for(const V of [.8,1,1.8])for(const F of [.5,1.25])for(const x of [.8,2.4,4]){const d={V,L:V/F,F,T:1/F,v:V,x0:x,A:8};wdxT=.371;const y0=wdxDisp(x,wdxT,d),y1=wdxDisp(x,wdxT+d.T/16,d),v=wdxVel(x,wdxT,d);if(Math.abs(v)>5)out.push(Math.sign(y1-y0)*Math.sign(v))}}return out})()""")
        if not signs:
            fail.append('回归: 微平移判方向回归没有有效采样点')
        if any(v == -1 for v in signs):
            fail.append('回归: 微平移判方向与质点振动速度方向不一致')

        page.click('[data-wdmode="direction"]')
        page.wait_for_timeout(30)
        if not page.evaluate("document.querySelector('#xscene').innerHTML.includes('stroke-dasharray=\"7 6\"')"):
            fail.append('回归: 微平移模式缺少下一时刻虚线波形')
        if '判断结果' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 微平移模式缺少判断结果')
    except Exception as e:
        fail.append(f'wave-description 回归检查执行失败: {e}')
    return fail


def wave_reflection_refraction_diffraction_checks(page):
    """wave-reflection-refraction-diffraction 的惠更斯几何、教材比例和实验台读数回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: 本知识点导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: 任务卡或教学设计卡数量错误')
        caps = ' '.join(page.evaluate('BEATS.map(b=>b.cap)'))
        for need in ['介质中任一波面上的各点', '子波半径是 vΔt', '反射角等于入射角', 'BC=AC sin i、AD=AC sin i′', 'sin i/sin r=v₁/v₂', '垂直入射时 i=r=0', '若 v₁<v₂，则 r>i', '从拍手算起，0.5 s 后听到右边山坡回声', '波长分别约为缝宽的 7/10、5/10、3/10', '1.7 cm～17 m']:
            if need not in caps:
                fail.append(f'回归: 导览缺少关键表述“{need}”')
        if '介质中波前上的各点' in caps:
            fail.append('回归: 惠更斯原理仍被窄化为只在最前面的波面上成立')

        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        arc6 = s6.get('sub6', {}).get('lines', [[]])[0]
        if not arc6 or max(p[1] for p in arc6) > 330.01:
            fail.append('回归: 反射子波画到了界面下方，未限制在原介质一侧')
        ad = s6.get('ad6', {}).get('lines', [[]])[0]
        cd = s6.get('cd6', {}).get('lines', [[]])[0]
        if len(ad) == 2 and len(cd) == 2:
            va = [ad[1][0] - ad[0][0], ad[1][1] - ad[0][1]]
            vc = [cd[1][0] - cd[0][0], cd[1][1] - cd[0][1]]
            if abs(va[0] * vc[0] + va[1] * vc[1]) > 2:
                fail.append('回归: 反射作图中 AD 未与反射波面 CD 垂直')
        else:
            fail.append('回归: 反射作图 AD 或 CD 缺失')

        s8 = page.evaluate('stateAt(BEATS[7].t1-.02).S')
        ray8 = s8.get('outray8', {})
        fronts8 = s8.get('fronts8', {}).get('lines', [])
        bent8 = next((ln for ln in fronts8 if len(ln) == 3), None)
        if ray8 and bent8:
            vr = [ray8['x2'] - ray8['x1'], ray8['y2'] - ray8['y1']]
            vw = [bent8[2][0] - bent8[1][0], bent8[2][1] - bent8[1][1]]
            ar = math.degrees(math.atan2(vr[1], vr[0]))
            aw = math.degrees(math.atan2(vw[1], vw[0]))
            diff = abs((ar - aw + 180) % 360 - 180)
            if abs(diff - 90) > .5:
                fail.append(f'回归: 折射波线未与折射波面垂直，夹角差 {diff:.2f}°')
        else:
            fail.append('回归: 折射波线或折射波面缺失')

        s9 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        arc9 = s9.get('sub9', {}).get('lines', [[]])[0]
        if not arc9 or min(p[1] for p in arc9) < 329.99:
            fail.append('回归: 折射子波画到了介质1一侧，未限制在介质2中')
        if 'sin i / sin r = v₁ / v₂' not in s9.get('formula9', {}).get('s', ''):
            fail.append('回归: 折射定律公式缺失')
        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        labels = ''.join(v.get('s', '') for v in s12.values() if isinstance(v, dict))
        for need in ['λ/d = 7/10', 'λ/d = 5/10', 'λ/d = 3/10']:
            if need not in labels:
                fail.append(f'回归: 教材衍射比例 {need} 缺失')

        page.evaluate('rrxSetPlaying(false)')
        setv('rrSlit', '50')
        setv('rrLambda', '35')
        txt = page.locator('#readout').inner_text()
        if '1.43' not in txt or '较明显' not in txt or '较弱' in txt:
            fail.append('回归: 衍射默认 d/λ=1.43（λ/d≈0.7）未按教材判为较明显')
        setv('rrSlit', '30')
        setv('rrLambda', '35')
        txt = page.locator('#readout').inner_text()
        if '0.857' not in txt or '明显' not in txt:
            fail.append('回归: 缝宽 30、波长 35 时未判定为明显衍射')
        setv('rrSlit', '50')
        page.click('[data-rrmode="reflection"]')
        setv('rrAngle', '60')
        txt = page.locator('#readout').inner_text()
        if '60°' not in txt or '不变' not in txt:
            fail.append('回归: 反射模式 60° 读数错误')
        page.click('[data-rrmode="refraction"]')
        setv('rrRatio', '0.5')
        txt = page.locator('#readout').inner_text()
        if '25.7°' not in txt or '2' not in txt or '0.5' not in txt:
            fail.append('回归: 折射模式 i=60°、v₂/v₁=0.5 的角度或比值读数错误')
        scene_txt = page.evaluate("document.getElementById('xscene').textContent")
        if '平面波穿过两种介质的分界面' not in scene_txt or 'sin i/sin r = 2，v₁/v₂ = 2' not in scene_txt:
            fail.append('回归: 折射模式标题或公式对照文字错误')
        note_txt = page.locator('.explorer .note').inner_text()
        if '绿色和橙色箭头是始终垂直于波面的波线' not in note_txt:
            fail.append('回归: 衍射实验台缺少波线颜色说明')
        if '没有精确临界值' not in note_txt:
            fail.append('回归: 衍射明显程度缺少“无精确临界值”说明')

        page.click('[data-rrmode="diffraction"]')
        setv('rrSlit', '50')
        setv('rrLambda', '35')
        ray_rows = page.evaluate('''Array.from(document.querySelectorAll('#xscene g[data-tip]'))
            .filter(g=>g.dataset.tip.includes('几何阴影区'))
            .map(g=>{const l=g.querySelector('line');return [+l.getAttribute('x1'),+l.getAttribute('y1')]})''')
        xs = sorted(round(row[0], 2) for row in ray_rows)
        ys = [row[1] for row in ray_rows]
        if xs != [315, 365] or any(abs(y - 198.95) > .2 for y in ys):
            fail.append(f'回归: 衍射侧向波线未从缝端发出，端点 {ray_rows}')
    except Exception as e:
        fail.append(f'wave-reflection-refraction-diffraction 回归检查执行失败: {e}')
    return fail


def wave_interference_checks(page):
    """wave-interference 的波程差条纹、峰谷交点、教材数值和实验台相干性回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    def dist(a, b):
        return math.hypot(a['x'] - b['x'], a['y'] - b['y'])

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: wave-interference 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: wave-interference 任务卡或教学设计卡数量错误')
        caps = ' '.join(page.evaluate('BEATS.map(b=>b.cap)'))
        for need in ['位移的矢量和', '|r₁−r₂|=nλ', '|r₁−r₂|=(2n+1)λ/2', '频率相同、相位差恒定、振动方向相同', 'x=0.35 m 或 0.85 m']:
            if need not in caps:
                fail.append(f'回归: 导览缺少关键表述“{need}”')

        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        tank = s6.get('tank6', {})
        lam = tank.get('lambda', 0)
        s1, s2 = tank.get('s1', {}), tank.get('s2', {})
        m, n = s6.get('m6', {}), s6.get('n6', {})
        if lam and m and n:
            ratios = [dist(m, s1) / lam, dist(m, s2) / lam, dist(n, s1) / lam, dist(n, s2) / lam]
            want = [2.34, 2.34, 2.34, 2.84]
            if any(abs(a - b) > .015 for a, b in zip(ratios, want)):
                fail.append(f'回归: 第6步 M/N 未精确落在峰峰、峰谷波前上 {ratios}')
        else:
            fail.append('回归: 第6步 M/N 或双波源检查对象缺失')

        s9 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        tank9, p9 = s9.get('tank9', {}), s9.get('p9', {})
        if tank9 and p9:
            dr = abs(dist(p9, tank9['s1']) - dist(p9, tank9['s2']))
            if abs(dr / tank9['lambda'] - 1) > .01:
                fail.append('回归: 第9步加强点波程差不是 1λ')
        else:
            fail.append('回归: 第9步加强点检查对象缺失')

        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        tank10, q10 = s10.get('tank10', {}), s10.get('q10', {})
        if tank10 and q10:
            dr = abs(dist(q10, tank10['s1']) - dist(q10, tank10['s2']))
            if abs(dr / tank10['lambda'] - .5) > .01:
                fail.append('回归: 第10步减弱点波程差不是 λ/2')
        else:
            fail.append('回归: 第10步减弱点检查对象缺失')

        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        if abs(s12.get('p112', {}).get('x', 0) - 240) > .1 or abs(s12.get('p212', {}).get('x', 0) - 440) > .1:
            fail.append('回归: 教材数值题 0.35 m / 0.85 m 位置错误')

        page.click('[data-wimode="coherent"]')
        setv('wiD', '6')
        setv('wiLambda', '1.2')
        page.evaluate('wixSetPlaying(false);wixT=.37;wixRender()')
        graph_layout = page.evaluate('''(()=>{const box=el=>{const b=el.getBBox();return{x:b.x,y:b.y,w:b.width,h:b.height}},texts=[...document.querySelectorAll('#xscene text')];
            const title=box(texts.find(t=>t.textContent==='红点处合成位移随时间变化')),label=box(texts.find(t=>t.textContent==='现在')),state=box(texts.find(t=>t.textContent==='振幅稳定'));
            const curve=box([...document.querySelectorAll('#xscene polyline')].find(p=>p.getAttribute('stroke')==='#059669'));
            const dots=[...document.querySelectorAll('#xscene circle')].filter(c=>c.getAttribute('fill')==='#dc2626'),dot=box(dots[dots.length-1]);
            return{curve,title,label,state,dot}})()''')
        if graph_layout['curve']['y'] < graph_layout['title']['y'] + graph_layout['title']['h'] + 2:
            fail.append('回归: 实验台时间曲线与标题垂直间距不足')
        if graph_layout['curve']['y'] + graph_layout['curve']['h'] > graph_layout['label']['y'] - 2:
            fail.append('回归: 实验台时间曲线与横轴标签垂直间距不足')
        dot = graph_layout['dot']
        state = graph_layout['state']
        if dot['x'] < state['x'] + state['w'] and dot['x'] + dot['w'] > state['x'] and dot['y'] < state['y'] + state['h'] and dot['y'] + dot['h'] > state['y']:
            fail.append('回归: 实验台时间曲线当前点与状态文字重叠')
        ring_rows = page.evaluate('''(()=>{const d=wixInputs();return [...document.querySelectorAll('#xscene circle')]
            .map(c=>({cx:+c.getAttribute('cx'),r:+c.getAttribute('r'),stroke:c.getAttribute('stroke'),dash:c.getAttribute('stroke-dasharray')}))
            .filter(c=>Math.abs(c.cx-d.s1.x)<.1&&c.stroke==='#0284c7'&&!c.dash&&c.r>15).map(c=>c.r).sort((a,b)=>a-b)})()''')
        if len(ring_rows) < 3 or any(abs((ring_rows[i + 1] - ring_rows[i]) - 54) > .02 for i in range(len(ring_rows) - 1)):
            fail.append(f'回归: 实验台相邻波峰圆间距不是波长 {ring_rows}')

        lines = page.evaluate('''(()=>{return [...document.querySelectorAll('#xscene polyline[stroke="#dc2626"]')]
            .map(pl=>({tip:pl.getAttribute('data-tip')||'',pts:(pl.getAttribute('points')||'').trim().split(/\\s+/).slice(0,80).map(z=>z.split(',').map(Number))}))
            .filter(z=>z.pts.length>2)})()''')
        if len(lines) < 8:
            fail.append('回归: 实验台稳定干涉条纹数量异常')
        horizontal = [row for row in lines if all(abs(y - 240) < .2 for x, y in row['pts'])]
        left_ray = any(min(x for x, y in row['pts']) < 100 and abs(max(x for x, y in row['pts']) - 205) < 2 for row in horizontal)
        right_ray = any(abs(min(x for x, y in row['pts']) - 475) < 2 and max(x for x, y in row['pts']) > 520 for row in horizontal)
        if not (left_ray and right_ray):
            fail.append('回归: 默认 d/λ=5 时两条外侧退化加强射线未画出')
        for row in lines:
            vals = []
            for x, y in row['pts']:
                r1 = math.hypot(x - 205, y - 240)
                r2 = math.hypot(x - 475, y - 240)
                vals.append(abs(r1 - r2) / 54)
            if 'nλ' in row['tip']:
                err = min(abs(v - round(v)) for v in vals)
            else:
                err = min(min(abs(v - (n + .5)) for n in range(10)) for v in vals)
            if err > .012:
                fail.append(f'回归: 实验台条纹偏离波程差条件，误差 {err:.4f}λ')
                break

        for btn, target, lowhigh in [('#wiPickStrong', 1, 'high'), ('#wiPickWeak', .5, 'low')]:
            page.click(btn)
            page.wait_for_timeout(30)
            z = page.evaluate('''(()=>{const d=wixInputs(),z=wixPhaseData(wixPoint,d);return {ratio:Math.abs(z.diff)/d.lambda,amp:z.amp}})()''')
            if abs(z['ratio'] - target) > .002:
                fail.append(f'回归: {btn} 标记点波程差不是 {target}λ')
            if lowhigh == 'high' and z['amp'] < .999:
                fail.append('回归: 加强点振幅系数未接近 1')
            if lowhigh == 'low' and z['amp'] > .001:
                fail.append('回归: 减弱点振幅系数未接近 0')
            if lowhigh == 'low':
                readout_now = page.locator('#readout').inner_text()
                if '明显减弱 · 0' not in readout_now or 'e-' in readout_now.lower():
                    fail.append('回归: 精确减弱点振幅系数近零时未友好显示为 0')

        page.click('[data-wimode="different"]')
        page.wait_for_timeout(40)
        red_count = page.evaluate('''[...document.querySelectorAll('#xscene polyline')].filter(x=>x.getAttribute('stroke')==='#dc2626').length''')
        txt = page.locator('#readout').inner_text()
        scene_txt = page.evaluate("document.getElementById('xscene').textContent")
        if red_count != 0 or '不稳定' not in txt or '无稳定条纹' not in scene_txt:
            fail.append('回归: 频率不同模式仍显示稳定条纹或缺少不稳定说明')
        picks_disabled = page.evaluate('''$('wiPickStrong').disabled && $('wiPickWeak').disabled''')
        if not picks_disabled:
            fail.append('回归: 频率不同模式下加强点/减弱点按钮未禁用')
        page.click('[data-wimode="coherent"]')
        page.wait_for_timeout(30)
        picks_enabled = page.evaluate('''!$('wiPickStrong').disabled && !$('wiPickWeak').disabled''')
        if not picks_enabled:
            fail.append('回归: 切回同频相干后加强点/减弱点按钮未恢复可用')
    except Exception as e:
        fail.append(f'wave-interference 回归检查执行失败: {e}')
    return fail


def forced_vibration_checks(page):
    """forced-vibration 的物理模型、摆阵几何和关键视觉回归检查。"""
    fail = []
    try:
        vals = page.evaluate("""({a:fAmp(.01,1,6.25),b:fAmp(1,1,6.25),c:fAmp(1.5,1,6.25),d:fAmp(.5,1,6.25),peak:fMaxAmp(1,6.25),pr:fPeakR(6.25)})""")
        def exp_amp(r, q):
            return 1 / (((1 - r * r) ** 2 + (r / q) ** 2) ** .5)
        for key, expected in [('a', exp_amp(.01, 6.25)), ('b', exp_amp(1, 6.25)), ('c', exp_amp(1.5, 6.25)), ('d', exp_amp(.5, 6.25))]:
            if abs(vals[key] - expected) > 1e-8:
                fail.append('回归: 共振曲线不是恒力幅阻尼振子的位移振幅模型')
                break
        if not (.985 < vals['pr'] < 1) or vals['peak'] <= vals['b']:
            fail.append('回归: 轻阻尼位移共振峰位或峰值归一化错误')
        if vals['d'] <= vals['c']:
            fail.append('回归: 位移振幅低频侧响应不应小于高频侧')

        pend = page.evaluate("""(()=>{const bi=BEATS[7],out={A:0,C:0,D:0,E:0,G:0};for(let k=0;k<=100;k++){const t=bi.t0+(bi.t1-bi.t0)*k/100,s=stateAt(t).S,piv={A:130,C:235,D:340,E:445,G:550};for(const L of['A','C','D','E','G']){const it=s['p9'+L+'b'];if(it)out[L]=Math.max(out[L],Math.abs(it.x-piv[L]))}}return out})()""")
        if pend['A'] + .5 < pend['D'] or pend['G'] + .5 < pend['D']:
            fail.append('回归: 摆阵中 A/G 的视觉振幅小于 D')
        if pend['A'] <= pend['C'] or pend['G'] <= pend['E']:
            fail.append('回归: 摆阵中共振摆与非共振摆振幅关系错误')
        if 130 - pend['A'] - 13 <= 72 or 550 + pend['G'] + 13 >= 608:
            fail.append('回归: 摆球最大摆幅会碰到两侧立柱')

        reeds = page.evaluate("""(()=>{const s=stateAt(BEATS[11].t1-.02).S,out=[];for(let i=0;i<5;i++){const it=s['reed13'+i];if(it)out.push([i,it.lines[0][0][0],75+i*31])}return out})()""")
        if len(reeds) != 5 or any(abs(x - base) > .1 for _, x, base in reeds):
            fail.append('回归: 钢片转速计固定端随振动平移')

        car = page.evaluate('stateAt(BEATS[12].t1-.02).S')
        if not car.get('carspr14a') or not car.get('carspr14b'):
            fail.append('回归: 汽车练习图缺少车身—弹簧—车轮连接')
        if abs(car.get('wheel14a', {}).get('x', 0) - 425) > .1 or abs(car.get('wheel14b', {}).get('x', 0) - 530) > .1 or abs(car.get('wheel14a', {}).get('y', 0) + 12 - 322) > .1 or abs(car.get('wheel14b', {}).get('y', 0) + 12 - 322) > .1:
            fail.append('回归: 汽车练习图车轮未与相邻凸起顶点接触')
        tmd = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        if tmd.get('tmdlab13', {}).get('y', 0) < 370:
            fail.append('回归: 调谐质量阻尼器标签仍压结构')

        if page.evaluate('BEATS.length') != 14:
            fail.append('回归: forced-vibration 导览不是 14 步')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['A(r)∝1/√((1−r²)²+(r/Q)²)', '阻尼比 ζ', '真实的“洗”还涉及摩擦自激和多个模态', '摆角为便于观察而夸大', '英文：resonance', '摆长约 2.8 m']:
            if need not in html:
                fail.append(f'回归: 页面缺少“{need}”')
        if 'max="45"' in html or '阻尼 35%' in html or '每次都等一会儿' in html:
            fail.append('回归: 实验台仍保留高阻尼任务或过渡过程等待表述')
        slider_max = page.evaluate("document.getElementById('inZeta')?.max")
        if slider_max != '12':
            fail.append('回归: 阻尼比滑块未限制在轻阻尼范围')
    except Exception as e:
        fail.append(f'forced-vibration 回归检查执行失败: {e}')
    return fail


def doppler_checks(page):
    """doppler 的波长按运动方向取值、彩超斜射、关键几何和混合参考系说明回归检查。"""
    fail = []

    def dist(a):
        return math.hypot(a.get('x2', 0) - a.get('x1', 0), a.get('y2', 0) - a.get('y1', 0))

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: doppler 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: doppler 任务卡或教学设计卡数量错误')

        page.evaluate("""(()=>{for(const[id,v]of[['dpSv','120'],['dpOv','30'],['dpF','440']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}})()""")
        page.click('[data-dpsdir="toward"]')
        page.click('[data-dpostate="rest"]')
        page.wait_for_timeout(30)
        cur = page.evaluate('dpxInputs()')
        if abs(cur['fr'] - 680) > .01 or abs(cur['lambdaFront'] - .5) > .001 or abs(cur['lambdaBack'] - 1.04545) > .001:
            fail.append('回归: doppler 默认波源靠近时接收频率或前后波长错误')
        page.click('[data-dpsdir="away"]')
        page.wait_for_timeout(40)
        away = page.evaluate('dpxInputs()')
        if abs(away['vs'] + 120) > .001:
            fail.append('回归: doppler 远离模式波源速度符号错误')
        if abs(away['fr'] - 440 * 340 / 460) > .02:
            fail.append('回归: doppler 远离模式接收频率不是约 325.2 Hz')
        if abs(away['lambdaFront'] - .5) > .001 or abs(away['lambdaBack'] - 1.04545) > .001:
            fail.append('回归: doppler 远离模式前方/后方波长仍按有符号速度颠倒')
        page.click('[data-dpsdir="toward"]')
        page.wait_for_timeout(30)

        s1 = page.evaluate('stateAt(BEATS[0].t1-.02).S')
        if abs((s1.get('car1', {}).get('y', 0) + 16) - 315) > .1:
            fail.append('回归: doppler 第1步急救车车轮未落在道路上')

        s2 = page.evaluate('stateAt(BEATS[1].t1-.02).S')
        ag = s2.get('against2', {})
        person = s2.get('base2', {})
        if ag.get('x2', 0) - person.get('x', 0) < 55:
            fail.append('回归: doppler 第2步“逆着走”标签仍可能压观察者头部')

        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S')
        if abs(dist(s4.get('lam4', {})) - 80) > .2:
            fail.append('回归: doppler 第4步 λ 双箭头未沿径向连接相邻同相波面')

        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        if abs(dist(s6.get('front6', {})) - (44 - 15) / .6) > .2 or abs(dist(s6.get('back6', {})) - (44 + 15) / .6) > .2:
            fail.append('回归: doppler 第6步前后 λ 双箭头未锚定相邻波前交点')
        if s6.get('front6', {}).get('y1') != 220 or s6.get('back6', {}).get('y1') != 220:
            fail.append('回归: doppler 第6步 λ 双箭头不在真实径向交点高度')

        s10a = page.evaluate('stateAt(BEATS[9].t0+BEATS[9].dur*.2).S')
        s10b = page.evaluate('stateAt(BEATS[9].t0+BEATS[9].dur*.9).S')
        if abs((s10b.get('car10', {}).get('y', 0) + 16) - 290) > .1:
            fail.append('回归: doppler 第10步车辆车轮未落在道路上')
        if s10b.get('car10', {}).get('x', 0) <= s10a.get('car10', {}).get('x', 0) or not s10b.get('speed10'):
            fail.append('回归: doppler 第10步车辆仍静止或缺少速度箭头')

        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        beam = s11.get('probearr11', {})
        if abs(beam.get('x2', 0) - beam.get('x1', 0)) < 60 or beam.get('y2', 0) - beam.get('y1', 0) < 70:
            fail.append('回归: doppler 彩超超声束未明显斜向血流')
        if '只测沿波束方向的速度分量' not in str(s11):
            fail.append('回归: doppler 彩超缺少沿波束速度分量说明')

        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        cx12 = s12.get('catcher12', {}).get('x', 0) - 11
        ball_xs = [s12.get('ball12' + str(i), {}).get('x') for i in range(6)]
        visible_balls = [x for x in ball_xs if x is not None]
        if len(visible_balls) < 4 or min(abs(x - cx12) for x in visible_balls) > 12 or max(visible_balls) > cx12 + 5:
            fail.append('回归: doppler 第12步抛球仍不能到达乙附近，或球穿过乙后继续飞行')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['人形图标位置不表示同一坐标系中的真实运动', '蓝圈：同相波面', '对声波可理解为密部，对水波可理解为波峰', '判断并测算星体靠近或远离我们的速度', '书页79–81']:
            if need not in html:
                fail.append(f'回归: doppler 页面缺少关键表述“{need}”')
        if '蓝圈：波峰' in html:
            fail.append('回归: doppler 仍把蓝圈直接称为波峰')
    except Exception as e:
        fail.append(f'doppler 回归检查执行失败: {e}')
    return fail


def light_refraction_checks(page):
    """light-refraction 的折射定律几何、玻璃砖平行出射和实验台读数回归检查。"""
    fail = []
    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: light-refraction 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: light-refraction 任务卡或教学设计卡数量错误')
        text = page.evaluate('document.body.innerText + document.documentElement.innerHTML')
        for need in ['反射与折射常同时发生', 'n₁sinθ₁=n₂sinθ₂', '1.00028', '1.9×10⁸ m/s']:
            if need not in text:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
    except Exception as e:
        fail.append(f'回归: light-refraction 基本结构检查失败: {e}')

    try:
        for beat_index, key in [(4, 'tab5'), (6, 'tab7')]:
            table = page.evaluate(f"stateAt(BEATS[{beat_index}].t1-.02).S['{key}']")
            right = table['x'] + sum(table['widths'])
            if right > 670:
                fail.append(f'回归: {key} 表格右界 {right:.1f} 超出安全画布')
    except Exception as e:
        fail.append(f'回归: 表格画布边界检查失败: {e}')

    def line_angle_degrees(line):
        dx = abs(float(line['x2']) - float(line['x1']))
        dy = abs(float(line['y2']) - float(line['y1']))
        return math.degrees(math.atan2(dx, dy)) if dy or dx else 0

    try:
        page.evaluate('seek(BEATS[1].t1-.02,false)')
        page.wait_for_timeout(50)
        greens = page.evaluate("""[...document.querySelectorAll('#dyn line')].filter(l=>l.getAttribute('stroke')==='#059669').map(l=>({x1:l.getAttribute('x1'),y1:l.getAttribute('y1'),x2:l.getAttribute('x2'),y2:l.getAttribute('y2'),w:l.getAttribute('stroke-width')}))""")
        main = [x for x in greens if float(x['w'] or 0) >= 3.5]
        if len(main) != 1:
            fail.append('回归: 第2步折射光线数量异常')
        else:
            got = line_angle_degrees(main[0])
            want = math.degrees(math.asin(math.sin(math.radians(45)) / 1.33))
            if abs(got - want) > .15:
                fail.append(f'回归: 第2步折射角几何错误 {got:.3f}°≠{want:.3f}°')
    except Exception as e:
        fail.append(f'回归: 第2步折射角检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[1].t1-.02,false)')
        page.wait_for_timeout(40)
        label_sides = page.evaluate("""(()=>{
         const lines=[...document.querySelectorAll('#dyn line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke'),w:+(l.getAttribute('stroke-width')||0)}));
         const out={};
         for(const [key,color,flip] of [['incident','#f59e0b',true],['refracted','#059669',false]]){
          const ray=lines.find(l=>l.stroke===color&&l.w>=3.5);
          const t=document.querySelector(`#dyn text[data-angle-label="${key}"]`);
          if(!ray||!t){out[key]=null;continue}
          let dx=ray.x2-ray.x1,dy=ray.y2-ray.y1;if(flip){dx=-dx;dy=-dy}
          const len=Math.hypot(dx,dy);dx/=len;dy/=len;
          const b=t.getBBox(),corners=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]];
          out[key]=corners.map(([x,y])=>dx*(y-ray.y1)-dy*(x-ray.x1));
         }
         return out;
        })()""")
        for key in ['incident', 'refracted']:
            signs = label_sides.get(key) if label_sides else None
            if not signs:
                fail.append(f'回归: 第2步{key}角度标签或光线缺失')
            elif max(signs) > -2:
                fail.append(f'回归: 第2步{key}角度标签仍压到光线，有向余量 {max(signs):.2f}px')
    except Exception as e:
        fail.append(f'回归: 角度标签压线检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[7].t1-.02,false)')
        page.wait_for_timeout(50)
        speed_lines = page.evaluate("""[...document.querySelectorAll('#dyn line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke'),w:+(l.getAttribute('stroke-width')||0),opacity:l.getAttribute('opacity')}))""")
        for color, n in [('#f59e0b', 1), ('#0284c7', 1.33), ('#059669', 1.5)]:
            main = [x for x in speed_lines if x['stroke'] == color and x['w'] >= 6 and not x['opacity']]
            if len(main) != 1:
                fail.append(f'回归: 光速比较图 {color} 主距离线数量异常')
                continue
            got = math.hypot(main[0]['x2'] - main[0]['x1'], main[0]['y2'] - main[0]['y1'])
            want = 435 / n
            if abs(got - want) > .5:
                fail.append(f'回归: 光速比较图距离比例错误 {color}: {got:.2f}≠{want:.2f}')
    except Exception as e:
        fail.append(f'回归: 光速比例检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[10].t1-.02,false)')
        page.wait_for_timeout(50)
        lines = page.evaluate("""[...document.querySelectorAll('#dyn line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke'),w:+(l.getAttribute('stroke-width')||0)}))""")
        orange = [x for x in lines if x['stroke'] == '#f59e0b' and x['w'] >= 3.5]
        green = [x for x in lines if x['stroke'] == '#059669' and x['w'] >= 3.5]
        if len(orange) < 2 or len(green) != 1:
            fail.append('回归: 第11步玻璃砖主光路缺失')
        else:
            i_want = 50
            r_want = math.degrees(math.asin(math.sin(math.radians(i_want)) / 1.5))
            orange_angles = [line_angle_degrees(x) for x in orange[:2]]
            if any(abs(a - i_want) > .2 for a in orange_angles):
                fail.append(f'回归: 玻璃砖入射/出射方向不平行或角度错误 {orange_angles}')
            got_r = line_angle_degrees(green[0])
            if abs(got_r - r_want) > .2:
                fail.append(f'回归: 玻璃砖内折射角几何错误 {got_r:.3f}°≠{r_want:.3f}°')
        polys = page.evaluate("""[...document.querySelectorAll('#dyn polyline')].filter(p=>p.getAttribute('stroke')==='#059669').map(p=>(p.getAttribute('points')||'').trim().split(/\\s+/).map(q=>q.split(',').map(Number)))""")
        if len(polys) < 2:
            fail.append('回归: 玻璃砖角度弧缺失')
        else:
            r = math.degrees(math.asin(math.sin(math.radians(50)) / 1.5))
            o2x = 285 + 150 * math.tan(math.radians(r))
            lower = max(polys, key=lambda pts: sum(y for x, y in pts) / len(pts))
            if max(x for x, y in lower) > o2x + 1:
                fail.append('回归: 玻璃砖下表面入射角弧画到法线错误一侧')
    except Exception as e:
        fail.append(f'回归: 玻璃砖几何检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[12].t1-.02,false)')
        page.wait_for_timeout(50)
        pts = page.evaluate("""[...document.querySelectorAll('#dyn circle')].filter(c=>c.getAttribute('fill')==='#dc2626').map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}))""")
        if len(pts) != 6:
            fail.append('回归: 储油桶例题关键点数量异常')
        else:
            bottom = sorted([p for p in pts if abs(p['y'] - 330) < .2], key=lambda p: p['x'])
            oil = next((p for p in pts if abs(p['x'] - 195) < .2 and abs(p['y'] - 235) < .2), None)
            eye = next((p for p in pts if abs(p['x'] - 345) < .2 and abs(p['y'] - 85) < .2), None)
            normal_top = next((p for p in pts if abs(p['x'] - 195) < .2 and abs(p['y'] - 171) < .2), None)
            if len(bottom) != 3 or not oil or not eye or not normal_top:
                fail.append('回归: 储油桶例题 O/N/N′/A 关键点位置错误')
            else:
                if abs((eye['x'] - oil['x']) - (oil['y'] - eye['y'])) > .3 or abs((oil['x'] - bottom[0]['x']) - (bottom[0]['y'] - oil['y'])) > .3:
                    fail.append('回归: 储油桶例题 A/O/B 不共线或入射角不是 45°')
                if abs((bottom[2]['x'] - bottom[1]['x']) - 47.5) > .2 or abs((bottom[2]['x'] - oil['x'])) > .2:
                    fail.append('回归: 储油桶例题 CN′=d/4 的几何比例错误')
    except Exception as e:
        fail.append(f'回归: 储油桶例题几何检查失败: {e}')

    try:
        page.evaluate("document.getElementById('lrI').value=45;document.getElementById('lrN').value=1.5;document.getElementById('lrD').value=60")
        if not page.evaluate("lrxMode==='brick'"):
            page.click('[data-lrmode="brick"]')
        else:
            page.evaluate('lrxRender()')
        page.wait_for_timeout(60)
        readout = page.locator('#readout').inner_text()
        for need in ['28.1°', '1.5', '19.7 mm', '与入射方向平行']:
            if need not in readout:
                fail.append(f'回归: 玻璃砖实验台读数缺少“{need}”')
        calc = page.evaluate('lrxCalc({i:45,n:1.5,d:60})')
        want_r = math.degrees(math.asin(math.sin(math.radians(45)) / 1.5))
        want_delta = 60 * math.sin(math.radians(45 - want_r)) / math.cos(math.radians(want_r))
        if abs(calc['r'] - want_r) > 1e-9 or abs(calc['delta'] - want_delta) > 1e-9:
            fail.append('回归: 实验台折射角或侧移公式不一致')
        page.evaluate("document.getElementById('lrI').value=70;document.getElementById('lrN').value=2.42;document.getElementById('lrD').value=100;lrxRender()")
        page.wait_for_timeout(40)
        dashed = page.evaluate("""[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#f59e0b'&&l.getAttribute('stroke-dasharray')).map(l=>({x1:+l.getAttribute('x1'),x2:+l.getAttribute('x2'),y1:+l.getAttribute('y1'),y2:+l.getAttribute('y2')}))""")
        if len(dashed) != 1:
            fail.append('回归: 玻璃砖原方向虚线数量异常')
        elif max(dashed[0]['x1'], dashed[0]['x2']) > 638.5 or max(dashed[0]['y1'], dashed[0]['y2']) > 474.5:
            fail.append('回归: 玻璃砖极端参数原方向虚线越出图纸')
        page.evaluate("document.getElementById('lrI').value=0;document.getElementById('lrN').value=1.33;lrxRender()")
        page.wait_for_timeout(40)
        if 'NaN' in page.locator('#readout').inner_text() or '1.33' not in page.locator('#readout').inner_text():
            fail.append('回归: 垂直入射时实验台比值极限异常')
        page.click('[data-lrmode="interface"]')
        page.wait_for_timeout(40)
        zero_svg = page.evaluate("document.getElementById('xscene').textContent")
        if 'θ₁→0' not in zero_svg or '0/0' in zero_svg:
            fail.append('回归: 垂直入射画面仍把 0/0 当作比值数值')
    except Exception as e:
        fail.append(f'回归: light-refraction 实验台检查失败: {e}')
    return fail


def total_internal_reflection_checks(page):
    """total-internal-reflection 的折射/全反射切换、反射定律和光纤几何回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    def ray_angles():
        rows = page.evaluate("""[...document.querySelectorAll('#xscene line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke'),w:+(l.getAttribute('stroke-width')||0)}))""")
        out = {}
        for row in rows:
            if row['stroke'] in ('#f59e0b', '#059669', '#0284c7') and row['stroke'] not in out:
                out[row['stroke']] = math.degrees(math.atan2(row['y2'] - row['y1'], row['x2'] - row['x1']))
        return out

    try:
        if page.evaluate('BEATS.length') != 13 or any(x != 13 for x in page.evaluate('BEATS.map(b=>b.dur)')):
            fail.append('回归: total-internal-reflection 导览不是 13 步或每步不是 13 秒')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: total-internal-reflection 任务卡或教学设计卡数量错误')
        text = page.evaluate('document.body.innerText + document.documentElement.innerHTML')
        for need in ['sin C=1/n', '48.8°', '97.6°', '32°～42°', '24.4°', '几乎可达 100%', '没有把海市蜃楼列为本节应用']:
            if need not in text:
                fail.append(f'回归: 页面缺少关键教材表述“{need}”')
    except Exception as e:
        fail.append(f'回归: total-internal-reflection 基本结构检查失败: {e}')

    try:
        body_text = page.locator('body').inner_text()
        for need in ['48.5°、48.8°、49.2°', '41.7° 调到 41.9°', '对应上一节折射定律里的 θ₁、θ₂']:
            if need not in body_text:
                fail.append(f'回归: 修订后的任务卡或术语说明缺少“{need}”')
        for id, value in [('tirI', '35'), ('tirN1', '1.33'), ('tirN2', '1')]:
            setv(id, value)
        boxes = page.evaluate("""[...document.querySelectorAll('#xscene text')].filter(t=>t.textContent.includes('上方出射侧')||t.textContent.includes('仍能折射')||t.textContent.includes('全反射')).map(t=>{const b=t.getBBox();return {s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height,end:b.x+b.width,bottom:b.y+b.height}})""")
        top = next((b for b in boxes if '上方出射侧' in b['s']), None)
        note = next((b for b in boxes if '仍能折射' in b['s'] or '全反射' in b['s']), None)
        if not top or not note:
            fail.append('回归: 实验台顶部介质标签或状态标题缺失')
        elif not (top['bottom'] <= note['y'] - 2 or note['bottom'] <= top['y'] - 2 or top['end'] <= note['x'] - 2 or note['end'] <= top['x'] - 2):
            fail.append(f"回归: 实验台顶部介质标签与状态标题重叠 {top} {note}")
    except Exception as e:
        fail.append(f'回归: total-internal-reflection 文本与顶部布局检查失败: {e}')

    try:
        for id, value in [('tirN1', '1.33'), ('tirN2', '1')]:
            setv(id, value)
        for angle, status in [('48.5', '普通折射 + 反射'), ('48.8', '临界状态：折射方向达到 90°'), ('49.2', '全反射：折射光消失')]:
            setv('tirI', angle)
            if status not in page.locator('#readout').inner_text():
                fail.append(f'回归: 水射空气 {angle}° 状态不是“{status}”')
        page.click('[data-tirpreset="1.50"]')
        page.wait_for_timeout(25)
        for angle, status in [('41.7', '普通折射 + 反射'), ('41.9', '全反射：折射光消失')]:
            setv('tirI', angle)
            if status not in page.locator('#readout').inner_text():
                fail.append(f'回归: 玻璃射空气 {angle}° 状态不是“{status}”')
    except Exception as e:
        fail.append(f'回归: total-internal-reflection 临界角附近状态序列检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[1].t1-.02,false)')
        page.wait_for_timeout(45)
        gap = page.evaluate("""(()=>{const t=[...document.querySelectorAll('#dyn text')].find(x=>x.textContent==='折射率越大，光在介质中传播越慢');const r=[...document.querySelectorAll('#dyn rect')].filter(x=>x.getAttribute('fill')==='#0284c7').sort((a,b)=>+a.getAttribute('y')-+b.getAttribute('y'))[0];if(!t||!r)return -999;const b=t.getBBox();return +r.getAttribute('y')-(b.y+b.height)})()""")
        if gap < 8:
            fail.append(f'回归: 折射率图标题与第一行色条间距不足 ({gap:.1f}px)')
        page.evaluate('seek(BEATS[6].t1-.02,false)')
        page.wait_for_timeout(45)
        labels = page.evaluate("""[...document.querySelectorAll('#dyn text')].filter(t=>t.textContent.startsWith('C=')).map(t=>{const b=t.getBBox();return {s:t.textContent,end:b.x+b.width}})""")
        if len(labels) != 4 or any(x['end'] > 631 for x in labels):
            fail.append(f'回归: 临界角条形图标签超出卡片右边界 {labels}')
    except Exception as e:
        fail.append(f'回归: total-internal-reflection 图示布局检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[9].t1-.02,false)')
        page.wait_for_timeout(45)
        lines = page.evaluate("""[...document.querySelectorAll('#dyn line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke'),w:+(l.getAttribute('stroke-width')||0)}))""")
        orange = [x for x in lines if x['stroke'] == '#f59e0b' and x['w'] >= 3.5]
        blue = [x for x in lines if x['stroke'] == '#0284c7' and x['w'] >= 3.5]
        if len(orange) < 2 or len(blue) < 2:
            fail.append('回归: 全反射棱镜主光路缺失')
        else:
            if any(abs(x['x2'] - x['x1']) > .4 for x in orange):
                fail.append('回归: 全反射棱镜入射光不是竖直方向')
            if any(abs(x['y2'] - x['y1']) > .4 for x in blue):
                fail.append('回归: 全反射棱镜反射/出射光不是水平方向，未转过 90°')
    except Exception as e:
        fail.append(f'回归: 全反射棱镜几何检查失败: {e}')

    try:
        page.evaluate('seek(BEATS[10].t1-.02,false)')
        page.wait_for_timeout(45)
        ds = page.evaluate("""[...document.querySelectorAll('#dyn path')].filter(p=>p.getAttribute('stroke')==='#f59e0b'&&+p.getAttribute('stroke-width')>=4).map(p=>p.getAttribute('d')||'')""")
        if len(ds) != 1:
            fail.append('回归: 光纤锯齿形主光路缺失')
        else:
            nums = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', ds[0])]
            pts = list(zip(nums[::2], nums[1::2]))
            if len(pts) < 4:
                fail.append('回归: 光纤反射次数不足')
            else:
                top, bottom = 139, 217
                if any(y < top - .3 or y > bottom + .3 for x, y in pts):
                    fail.append('回归: 光纤中心线穿出内芯边界')
                inner = pts[1:-1]
                if any(min(abs(y - top), abs(y - bottom)) > .3 for x, y in inner):
                    fail.append('回归: 光纤反射点没有落在内芯边界上')
                angles = []
                for a, b in zip(pts, pts[1:]):
                    alpha = math.degrees(math.atan2(abs(b[1] - a[1]), abs(b[0] - a[0])))
                    angles.append(90 - alpha)
                critical = math.degrees(math.asin(1.35 / 1.5))
                if any(abs(a - 68) > .3 for a in angles) or any(a <= critical for a in angles):
                    fail.append(f'回归: 光纤反射角错误 {angles}; 临界角 {critical:.3f}')
        normals = page.evaluate("""[...document.querySelectorAll('#dyn line')].filter(l=>l.getAttribute('stroke-dasharray')==='5 5').map(l=>Math.abs(+l.getAttribute('y2')-+l.getAttribute('y1')))""")
        if len(normals) < 2 or any(x > 38.5 for x in normals):
            fail.append(f'回归: 光纤界面法线伸入内芯边界外 {normals}')
    except Exception as e:
        fail.append(f'回归: 光纤几何检查失败: {e}')

    try:
        for id, value in [('tirI', '35'), ('tirN1', '1.33'), ('tirN2', '1')]:
            setv(id, value)
        aa = ray_angles()
        r = math.degrees(math.asin(1.33 * math.sin(math.radians(35))))
        expected = {'#f59e0b': -55, '#059669': -90 + r, '#0284c7': 55}
        for color, want in expected.items():
            if color not in aa or abs(aa[color] - want) > .25:
                fail.append(f'回归: 实验台 {color} 光线方向角错误 {aa.get(color)}≠{want}')
        calc = page.evaluate('tirxCalc({i:35,n1:1.33,n2:1})')
        if abs(calc['r'] - r) > 1e-9 or abs(calc['C'] - math.degrees(math.asin(1 / 1.33))) > 1e-9:
            fail.append('回归: 实验台折射角或临界角公式错误')
        setv('tirI', '50')
        if '全反射：折射光消失' not in page.locator('#readout').inner_text():
            fail.append('回归: 水射空气 50° 未判定全反射')
        if '#059669' in ray_angles():
            fail.append('回归: 全反射后仍画出绿色折射光线')
        for id, value in [('tirI', '85'), ('tirN1', '1'), ('tirN2', '1.8')]:
            setv(id, value)
        if '不会发生全反射' not in page.locator('#readout').inner_text() or '#059669' not in ray_angles():
            fail.append('回归: 光疏到光密的大入射角判断错误')
    except Exception as e:
        fail.append(f'回归: total-internal-reflection 实验台检查失败: {e}')
    return fail



def light_interference_checks(page):
    """light-interference 的条纹公式、测量头读数和导览结构回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(15)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: light-interference 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: light-interference 任务卡或教学设计卡数量错误')
        if page.evaluate('BEATS.every(b=>Math.abs(b.dur-13)<.01)') is not True:
            fail.append('回归: light-interference 每步不是约 13 秒')

        s3 = page.evaluate('stateAt(BEATS[2].t1-.02).S')
        sc3 = s3.get('scene3', {})
        center3 = sc3.get('screenY', 0) + sc3.get('screenH', 0) / 2
        py3 = (sc3.get('rays') or [{}])[0].get('y')
        if abs(sc3.get('cy', -999) - center3) > .001 or abs((py3 or -999) - center3) > .001:
            fail.append('回归: 第3步条纹中心、双缝中垂线和 P₀ 未严格对齐')

        s4 = page.evaluate('stateAt(BEATS[3].t1-.02).S')
        sc4 = s4.get('scene4', {})
        center4 = sc4.get('screenY', 0) + sc4.get('screenH', 0) / 2
        py4 = (sc4.get('rays') or [{}])[0].get('y')
        if abs(sc4.get('cy', -999) - center4) > .001 or abs((py4 or -999) - (center4 - sc4.get('spacing', 0) / 2)) > .001:
            fail.append('回归: 第4步第一暗纹不在中央亮纹上方半个条纹间距处')
        if abs(s4.get('phase4', {}).get('ratio', 0) - .5) > .001:
            fail.append('回归: 暗纹步骤路程差不是 λ/2')

        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        geo7 = s7.get('geo7', {})
        py7 = geo7.get('py', 999)
        sx7, scx7, cy7, dpx7 = 185, 552, 255, 56
        sy1, sy2 = cy7 - dpx7 / 2, cy7 + dpx7 / 2
        r1 = math.hypot(scx7 - sx7, py7 - sy1)
        r2 = math.hypot(scx7 - sx7, py7 - sy2)
        if not (py7 < cy7 and r2 > r1):
            fail.append(f'回归: 第7步取 r₂−r₁ 为正时 P 不在使 r₂>r₁ 的一侧 (py={py7}, r1={r1:.2f}, r2={r2:.2f})')
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        cross = s11.get('meas11', {}).get('crossY')
        if cross is None or abs((cross - 258) / 46 - round((cross - 258) / 46)) > .001:
            fail.append('回归: 测量头导览末态刻线未对准亮纹中心')

        for d, l, lam, want in [(0.30, 1.2, 652, 2.608), (0.15, 0.8, 400, 2.133), (0.35, 1.6, 700, 3.2)]:
            setv('lxD', d); setv('lxL', l); setv('lxLambda', lam)
            got = page.evaluate('lixSpacingMM(+document.getElementById("lxD").value,+document.getElementById("lxL").value,+document.getElementById("lxLambda").value)')
            if abs(got - want) > .0006:
                fail.append(f'回归: Δy=lλ/d 计算错误 ({d},{l},{lam})')
            if f'{want:.3f} mm' not in page.evaluate('document.getElementById("readout").innerText'):
                fail.append(f'回归: 读数区未显示精确条纹间距 {want:.3f} mm')

        page.click('#lxExample')
        page.wait_for_timeout(20)
        page.click('#lxToFirst'); page.click('#lxMarkFirst')
        page.click('#lxToSixth'); page.click('#lxMarkSixth')
        page.wait_for_timeout(30)
        txt = page.evaluate('document.getElementById("readout").innerText')
        if 'λ测=652 nm' not in txt and 'λ测=652' not in txt:
            fail.append('回归: 测量头第1到第6条亮纹不能反推出 652 nm')
        pos = float(page.evaluate('document.getElementById("lxPos").value'))
        if abs(pos - 5 * 2.608) > .002:
            fail.append('回归: 对准第6条亮纹的位置不是 5Δy')

        setv('lxD', 0.31)
        txt_after_param = page.evaluate('document.getElementById("readout").innerText')
        if '未记 / 未记' not in txt_after_param:
            fail.append('回归: 改变 d、l 或 λ 后旧测量读数没有清空')

        for id, value in [('lxD', 0.15), ('lxL', 1.6), ('lxLambda', 700)]:
            setv(id, value)
        wide_dy = page.evaluate('lixSpacingMM(+document.getElementById("lxD").value,+document.getElementById("lxL").value,+document.getElementById("lxLambda").value)')
        travel_max = float(page.evaluate('document.getElementById("lxPos").max'))
        if travel_max < 5 * wide_dy:
            fail.append(f'回归: 宽条纹时测量头行程不足 (5Δy={5*wide_dy:.3f}, max={travel_max})')
        page.click('#lxToSixth')
        page.wait_for_timeout(20)
        wide_pos = float(page.evaluate('document.getElementById("lxPos").value'))
        if abs(wide_pos - 5 * wide_dy) > .002:
            fail.append('回归: 宽条纹时“对准第6条亮纹”没有移动到 5Δy')
        if '屏面窗口外' not in page.evaluate('document.getElementById("readout").innerText'):
            fail.append('回归: 宽条纹第6条超出屏面显示窗口时没有提示')
    except Exception as e:
        fail.append(f'light-interference 回归检查执行失败: {e}')
    return fail


def light_diffraction_checks(page):
    """light-diffraction 的单缝图样比例、教材数值和实验台公式回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(15)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: light-diffraction 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: light-diffraction 任务卡或教学设计卡数量错误')
        if page.evaluate('BEATS.every(b=>Math.abs(b.dur-13)<.01)') is not True:
            fail.append('回归: light-diffraction 每步不是约 13 秒')

        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        if s6.get('corr6', {}).get('type') != 'ldIntensityCorrespondence':
            fail.append('回归: 第6步缺少条纹—光强曲线对应图')
        if abs(s6.get('corr6', {}).get('scale', 0) - 86) > .001:
            fail.append('回归: 第6步第一暗纹间距比例对象缺失')
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        if s10.get('cmp10', {}).get('type') != 'ldInterferenceCompare':
            fail.append('回归: 第10步缺少衍射与干涉条纹对比')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['中央亮纹宽度约为两侧亮纹的 2 倍', '第一暗纹：a sinθ = λ', '教材缝宽：0.4mm', '教材缝宽：0.8mm', '障碍物或孔的尺寸比波长小，或相差不多', '理想双缝模型中各亮纹宽度、亮度相同', '第一暗纹 y₁≈Lλ/a', '不同参数下的图样均按各自中央最大亮度归一化，不用于比较绝对亮度', '能看见条纹不要求严格 a≈λ', 'X 射线波长 ≈ 晶体原子间距', '灰色为刻痕，间隔处透光', '@media(max-width:480px)']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        for bad in ['理想双峰模型', '教材照片：0.4 mm</button>', '教材照片：0.8 mm</button>', '中央亮纹超出 ±9 mm']:
            if bad in html:
                fail.append(f'回归: 页面仍含旧错误或误导表述“{bad}”')
        if '等间距、等宽、等亮的干涉条纹' in ''.join(page.evaluate('BEATS.map(b=>b.cap)')):
            fail.append('回归: 导览仍把干涉条纹误写成等亮结论而没有“理想模型”限定')

        cases = [(0.40, 1.0, 650, 1.625, 3.250), (0.80, 1.0, 650, 0.813, 1.625), (0.20, 1.0, 650, 3.250, 6.500), (0.40, 2.0, 400, 2.000, 4.000)]
        for a, l, lam, y1, center in cases:
            setv('dfA', a); setv('dfL', l); setv('dfLambda', lam)
            got = page.evaluate('dfxY1MM(+document.getElementById("dfA").value,+document.getElementById("dfL").value,+document.getElementById("dfLambda").value)')
            if abs(got - y1) > .0006:
                fail.append(f'回归: y₁≈Lλ/a 计算错误 ({a},{l},{lam}): {got}')
            txt = page.evaluate('document.getElementById("readout").innerText')
            if f'{center:.3f} mm' not in txt:
                fail.append(f'回归: 读数区未显示中央宽度 {center:.3f} mm')

        page.click('#dfPreset04')
        page.wait_for_timeout(20)
        txt = page.evaluate('document.getElementById("readout").innerText')
        if '3.250 mm' not in txt:
            fail.append('回归: 教材 0.4 mm 预设中央宽度不是 3.250 mm')
        if page.evaluate('document.getElementById("odfa").textContent') != '0.40 mm' or page.evaluate('document.getElementById("odfl").textContent') != '1.00 m':
            fail.append('回归: 缝宽或缝屏距离未按固定有效数字显示为 0.40 mm / 1.00 m')
        page.click('#dfPreset08')
        page.wait_for_timeout(20)
        txt = page.evaluate('document.getElementById("readout").innerText')
        if '1.625 mm' not in txt:
            fail.append('回归: 教材 0.8 mm 预设中央宽度不是 1.625 mm')
        page.click('#dfPreset04')
        page.click('#dfToFirst')
        page.wait_for_timeout(25)
        pos = float(page.evaluate('document.getElementById("dfPos").value'))
        inten = float(page.evaluate('dfxIntensityAt(+document.getElementById("dfPos").value,dfxY1MM(+document.getElementById("dfA").value,+document.getElementById("dfL").value,+document.getElementById("dfLambda").value))'))
        if abs(pos - 1.625) > .002 or inten > 1e-8:
            fail.append(f'回归: +y₁ 位置或暗纹光强错误 pos={pos} I={inten}')
        # 第一暗纹超出 ±8 mm 位置窗口时，按钮必须明确禁用，不能假装已经移到 +y₁。
        setv('dfA', .1); setv('dfL', 2); setv('dfLambda', 700)
        if page.evaluate('document.getElementById("dfToFirst").disabled') is not True or '超出显示窗口' not in page.evaluate('document.getElementById("dfToFirst").textContent'):
            fail.append('回归: +y₁ 超出窗口时按钮未禁用或未说明')

        # N=1 的光栅比较图必须退化为平滑单缝包络，不能因数值相除出现假干涉条纹。
        mono_vals = page.evaluate("""(()=>{
            const svg=ldGratingStripSvg({x:0,y:0,w:420,h:68,n:1,color:'#dc2626',clip:'verifyldg'});
            return [...svg.matchAll(/<rect x="([0-9.]+)" y="0" width="[0-9.]+" height="68" fill="#dc2626" opacity="([0-9.]+)"/g)].map(m=>({x:+m[1],op:+m[2]}));
        })()""")
        central = sorted((v for v in mono_vals if 212 <= v['x'] <= 350), key=lambda v: v['x'])
        if len(central) < 20 or any(central[i + 1]['op'] - central[i]['op'] > .0005 for i in range(len(central) - 1)):
            fail.append('回归: 光栅对比中的 N=1 单缝包络不平滑，可能出现假条纹')

        # 曾修过的视觉对应关系：几何投影不能被图样背景盖住；第一暗纹光线必须落到第一暗纹；圆盘必须真正挡光。
        page.evaluate('seek(BEATS[2].t1-.02,false)')
        page.wait_for_timeout(20)
        if '几何直线投影边界' not in page.evaluate('document.getElementById("dyn").innerHTML'):
            fail.append('回归: 第3步几何直线投影边界缺失或被遮挡')
        page.evaluate('seek(BEATS[6].t1-.02,false)')
        page.wait_for_timeout(20)
        ray_info = page.evaluate("""(()=>{
            const lines=[...document.querySelectorAll('#dyn line')];
            const blue=lines.filter(l=>l.getAttribute('stroke')==='#0284c7').map(l=>+l.getAttribute('y2'));
            const green=lines.filter(l=>l.getAttribute('stroke')==='#059669'&&+l.getAttribute('y1')===250).map(l=>({x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2')}));
            return{blueSpan:blue.length>=2?Math.max(...blue)-Math.min(...blue):0,green:green[0]||null};
        })()""")
        if ray_info['green'] is None or abs((250 - ray_info['green']['y2']) - 55) > .8:
            fail.append(f"回归: 第7步缺少从缝中心到第一暗纹的 θ 方向线（{ray_info['green']}）")
        if abs(ray_info['blueSpan'] - 220) > .8:
            fail.append(f"回归: 第7步蓝色边缘扩散线跨度错误（{ray_info['blueSpan']}）")
        page.evaluate('seek(BEATS[10].t1-.02,false)')
        page.wait_for_timeout(20)
        if 'ldPinScreenClip' not in page.evaluate('document.getElementById("dyn").innerHTML'):
            fail.append('回归: 大头针影纹缺少屏幕裁剪')
        page.evaluate('seek(BEATS[11].t1-.02,false)')
        page.wait_for_timeout(20)
        disk_fill = page.evaluate("""document.querySelector('#dyn circle[cy="260"][r="54"]')?.getAttribute('fill')""")
        if disk_fill != '#64748b':
            fail.append('回归: 泊松亮斑圆盘不是不透明障碍物')
        shadow = page.evaluate("""document.querySelector('#dyn circle[cx="517"][r="30"]')""")
        if shadow is None or page.evaluate("""document.querySelector('#dyn circle[cx="517"][r="30"]')?.getAttribute('stroke')""") != '#64748b':
            fail.append('回归: 泊松亮斑几何阴影缺少可辨认边界')

        # 圆孔环纹必须裁剪在屏内；同时防止导览末态文字互相压盖。
        page.evaluate('(()=>{const b=BEATS[10];seek(b.t0+(b.t1-b.t0)*.3,false)})()')
        page.wait_for_timeout(30)
        if 'ldCircularScreenClip' not in page.evaluate('document.getElementById("dyn").innerHTML'):
            fail.append('回归: 圆孔衍射环纹缺少屏幕裁剪')
        for bi in range(13):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break

        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(30)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: 实验台{extreme}极值出现非有限数值')
    except Exception as e:
        fail.append(f'light-diffraction 回归检查执行失败: {e}')
    return fail


def light_polarization_checks(page):
    """light-polarization 的透振轴夹角弧线、有效夹角和审查修复回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    def arc_endpoint_error(p, q, equivalent_q):
        setv('lpP', p)
        setv('lpQ', q)
        ds = page.evaluate("""[...document.querySelectorAll('#xscene path')].filter(p=>p.getAttribute('stroke')==='#ea580c').map(p=>p.getAttribute('d')||'')""")
        if len(ds) != 1:
            return None, f'夹角弧线数量不是 1（{len(ds)}）'
        nums = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', ds[0])]
        if len(nums) < 9:
            return None, f'夹角弧线路径无法解析: {ds[0]}'
        x1, y1, x2, y2 = nums[0], nums[1], nums[-2], nums[-1]
        cx, cy, rr = 340, 488, 29
        a1 = math.radians(p)
        a2 = math.radians(equivalent_q)
        e1 = (cx + math.sin(a1) * rr, cy - math.cos(a1) * rr)
        e2 = (cx + math.sin(a2) * rr, cy - math.cos(a2) * rr)
        err = max(math.hypot(x1 - e1[0], y1 - e1[1]), math.hypot(x2 - e2[0], y2 - e2[1]))
        return err, None

    try:
        if page.evaluate('BEATS.length') != 13 or page.evaluate('BEATS.some(b=>b.dur!==13)'):
            fail.append('回归: light-polarization 导览不是 13 步或每步不是 13 秒')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: light-polarization 任务卡或教学设计卡数量错误')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in [
            '高度相干性 → 调制通信、光纤通信、全息、干涉实验光源',
            '平行度好 → 测距、目标指示、聚焦读写光盘',
            '光盘 1 mm 至少650条轨道：核心是激光能高度聚焦',
            '黑色越深表示透过偏振片看到的屏幕越暗',
            '出射偏振方向',
            '= Q 透振方向',
            '与 P 平行（夹角 0°）',
            '教材页码经原书 PDF 核对'
        ]:
            if need not in html:
                fail.append(f'回归: 页面缺少关键修正表述“{need}”')
        for bad in ['平行 0°</button>', '继续到 180° 会恢复平行', '光盘高密度记录</div>']:
            if bad in html:
                fail.append(f'回归: 页面仍保留错误旧表述“{bad}”')
    except Exception as e:
        fail.append(f'light-polarization 文案结构检查失败: {e}')

    try:
        cases = [(0, 0, 0), (0, 30, 30), (0, 90, 90), (0, 150, 30), (0, 180, 0), (40, 130, 90), (40, 150, 70), (130, 40, 90)]
        got = page.evaluate('''()=>[[0,0],[0,30],[0,90],[0,150],[0,180],[40,130],[40,150],[130,40]].map(([p,q])=>lpxRel(p,q))''')
        for (p, q, want), actual in zip(cases, got):
            if abs(actual - want) > .001:
                fail.append(f'回归: 有效夹角 P={p},Q={q} 应为 {want}，实为 {actual}')
    except Exception as e:
        fail.append(f'light-polarization 有效夹角计算检查失败: {e}')

    try:
        err, msg = arc_endpoint_error(0, 180, 0)
        if msg or err is None or err > .25:
            fail.append(f'回归: P=0/Q=180 夹角弧线未使用等效轴端点: {msg or err}')
        err, msg = arc_endpoint_error(40, 150, -30)
        if msg or err is None or err > .25:
            fail.append(f'回归: P=40/Q=150 夹角弧线未取最接近 P 的 Q 等效方向: {msg or err}')
        arrowheads = page.evaluate("""(()=>[...document.querySelectorAll('#xscene path')].filter(p=>{
          const fill=p.getAttribute('fill');
          if(fill!=='#0284c7'&&fill!=='#dc2626')return false;
          const b=p.getBBox();
          return b.x+b.width>265&&b.x<415&&b.y+b.height>403&&b.y<573;
        }).length)()""")
        if arrowheads:
            fail.append('回归: 中心夹角比较图中的透振轴仍画成带箭头矢量')
    except Exception as e:
        fail.append(f'light-polarization 夹角弧线几何检查失败: {e}')

    try:
        setv('lpP', 40)
        setv('lpQ', 150)
        txt = page.locator('#readout').inner_text()
        if '继续转动 Q，接近 P 的角度时恢复平行' not in txt or '继续到 180° 会恢复平行' in txt:
            fail.append('回归: 非零 P 时操作提示仍错误绑定 180°')
    except Exception as e:
        fail.append(f'light-polarization 操作提示检查失败: {e}')

    try:
        page.evaluate('(()=>{const b=BEATS[10];seek(b.t0+(b.t1-b.t0)*.3,false)})()')
        page.wait_for_timeout(30)
        op_dark = page.evaluate("""(()=>{const c=[...document.querySelectorAll('#dyn circle')].find(c=>c.getAttribute('fill')==='#020617'&&+c.getAttribute('r')===84);return c?+c.getAttribute('opacity'):-1})()""")
        if op_dark < .55:
            fail.append(f'回归: 液晶屏演示大角度时未用黑色遮罩表示变暗 (opacity={op_dark})')
        page.evaluate('(()=>{const b=BEATS[10];seek(b.t0+(b.t1-b.t0)*.1,false)})()')
        page.wait_for_timeout(30)
        op_light = page.evaluate("""(()=>{const c=[...document.querySelectorAll('#dyn circle')].find(c=>c.getAttribute('fill')==='#020617'&&+c.getAttribute('r')===84);return c?+c.getAttribute('opacity'):-1})()""")
        if op_light < 0 or op_light > .2:
            fail.append(f'回归: 液晶屏演示小角度时屏幕不应被黑罩盖住 (opacity={op_light})')
        if '位置关系（侧视）' not in page.evaluate('document.getElementById("dyn").textContent'):
            fail.append('回归: 液晶屏演示缺少屏幕—偏振片—眼睛位置关系')
    except Exception as e:
        fail.append(f'light-polarization 液晶屏演示检查失败: {e}')
    return fail


def ampere_force_checks(page):
    """ampere-force 的左手定则方向几何、F=IlBsinθ 数值、磁电式电流表和文字压盖回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(20)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: ampere-force 导览不是 12 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: ampere-force 任务卡或教学设计卡数量错误')

        # 教材关键表述必须还在页面里。
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['磁感线从掌心垂直进入', 'F=I·l·B·sinθ', '辐向磁场', '螺旋弹簧', '线圈平面始终与磁感线平行', '@media(max-width:480px)']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述或移动端适配“{need}”')
        caps = ''.join(page.evaluate('BEATS.map(b=>b.cap)'))
        if '平行' in caps and '受力最大' in caps and '千万不要把“平行”误记成最大' not in caps:
            fail.append('回归: 导览缺少“平行不是最大”的警示')

        # 左手定则标准情形（第5步）：B 向里、I 向右，安培力必须向上。
        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        f5 = s5.get('force5', {})
        if not f5 or f5.get('y2', 1) >= f5.get('y1', 0):
            fail.append('回归: 左手定则标准情形的安培力不是向上')
        # 磁电式电流表（第10步）：左边受力向上、右边受力向下。
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        fl, fr = s10.get('fl10', {}), s10.get('fr10', {})
        if fl.get('y2', 1) >= fl.get('y1', 0) or fr.get('y2', 0) <= fr.get('y1', 1):
            fail.append('回归: 磁电式电流表左右两边受力方向错误')
        # 第11步：辐向磁场和螺旋弹簧必须真实存在。
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        if s11.get('radial11', {}).get('type') != 'afRadial' or s11.get('spring11', {}).get('type') != 'afSpring':
            fail.append('回归: 辐向磁场或螺旋弹簧元件缺失')

        # 受力探究数值核算：F=IlBsinθ，方向随单一因素反转而反转、双反转恢复。
        page.click('[data-afmode="wire"]')
        setv('afI', 2); setv('afB', 1); setv('afL', .2); setv('afT', 90)
        d = page.evaluate('afForceData()')
        if abs(d['ff'] - .4) > 1e-9 or d['dir'] != 'in':
            fail.append(f"回归: 标准情形 F 应为 0.4 N 且向里，实际 {d['ff']} {d['dir']}")
        if '0.40 N' not in readout():
            fail.append('回归: 读数区未按 2 位有效数字显示 F=0.40 N')
        setv('afT', 30)
        d = page.evaluate('afForceData()')
        if abs(d['ff'] - .2) > 1e-9:
            fail.append(f"回归: θ=30° 时 F 应为 0.2 N，实际 {d['ff']}")
        setv('afT', 0)
        d = page.evaluate('afForceData()')
        if d['ff'] != 0 or d['dir'] != 'zero':
            fail.append('回归: θ=0° 平行时受力应为 0')
        if 'F = 0' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 平行时画面未明确显示 F = 0')
        setv('afT', 90)
        page.click('[data-afcdir="-1"]')
        if page.evaluate('afForceData()')['dir'] != 'out':
            fail.append('回归: 只反向电流时受力方向未反转')
        page.click('[data-afbd="-1"]')
        if page.evaluate('afForceData()')['dir'] != 'in':
            fail.append('回归: 电流磁场都反向时受力方向未恢复')
        page.click('[data-afcdir="1"]')
        page.click('[data-afbd="1"]')
        # sinθ 单调性抽查：90° 最大。
        vals = []
        for th in (0, 30, 90, 150, 180):
            setv('afT', th)
            vals.append(page.evaluate('afForceData()')['ff'])
        if abs(vals[2] - .4) > 1e-9 or abs(vals[0]) > 1e-9 or abs(vals[4]) > 1e-9 or abs(vals[1] - vals[3]) > 1e-9:
            fail.append(f'回归: F 随 sinθ 变化关系错误 {vals}')

        # 磁电式电流表：偏转角随电流线性增大，反向接入反向偏转，归零回零。
        page.click('[data-afmode="meter"]')
        setv('afMI', 5)
        m = page.evaluate('afMeterData()')
        if abs(m['def'] - 55) > 1e-9:
            fail.append(f"回归: 5 mA 满偏应为 55°，实际 {m['def']}")
        page.click('[data-afmdir="-1"]')
        if page.evaluate('afMeterData()')['def'] != -55:
            fail.append('回归: 反向接入时指针未反向偏转')
        page.click('[data-afmdir="1"]')
        page.click('#afMeterZero')
        if page.evaluate('afMeterData()')['mi'] != 0 or '回零' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 断开电流后指针未回零')
        # 满偏时线圈电流符号必须随线圈一起转动（元件真正接入，不能悬空）。
        setv('afMI', 5)
        page.wait_for_timeout(30)
        pos = page.evaluate("""(()=>{
            const out=[...document.querySelectorAll('#xscene circle')].filter(c=>+c.getAttribute('r')===13).map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}));
            return out.sort((a,b)=>a.x-b.x)[0]||null;
        })()""")
        if pos is None or abs(pos['x'] - 173) < 5 or pos['y'] > 200:
            fail.append(f'回归: 满偏时线圈电流符号未随线圈转动（{pos}）')

        # 机构一致性：线圈、轴、指针同角转动；力箭头随线圈同步旋转。
        setv('afMI', 4)
        page.wait_for_timeout(30)
        geom = page.evaluate("""(()=>{
            const g=document.querySelector('#xscene g[data-tip*=通电线圈]');
            const rot=+g.getAttribute('transform').match(/rotate\\(([-\\d.]+)/)[1];
            const flines=[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#059669'&&+l.getAttribute('x1')<451);
            const fang=flines.slice(0,2).map(l=>Math.atan2(+l.getAttribute('y2')-+l.getAttribute('y1'),+l.getAttribute('x2')-+l.getAttribute('x1'))*180/Math.PI);
            const pl=[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#7c3aed'&&+l.getAttribute('x1')>460).map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2')}))[0];
            let pang=null;
            if(pl){const vx=pl.x2-pl.x1,vy=pl.y2-pl.y1;pang=Math.atan2(vx,-vy)*180/Math.PI}
            const r=rot*Math.PI/180;
            return{rot,fang,pang,expL:Math.atan2(-Math.cos(r),Math.sin(r))*180/Math.PI,expR:Math.atan2(Math.cos(r),-Math.sin(r))*180/Math.PI};
        })()""")
        if abs(geom['rot'] - 44) > .1:
            fail.append(f"回归: 4 mA 时线圈转角应为 44°，实际 {geom['rot']}")
        if geom['pang'] is None or abs(geom['pang'] - 44) > .6:
            fail.append(f"回归: 指针偏转角与线圈转角不一致（指针 {geom['pang']}，线圈 {geom['rot']}）")
        if len(geom['fang']) < 2 or abs(geom['fang'][0] - geom['expL']) > .6 or abs(geom['fang'][1] - geom['expR']) > .6:
            fail.append(f"回归: 力箭头未随线圈同步旋转（{geom['fang']} vs {geom['expL']}/{geom['expR']}）")

        # 分解图手性必须与主图一致：B 水平、I 相对 B 逆时针转 θ（I 指向上方）。
        page.click('[data-afmode="wire"]')
        setv('afT', 90)
        page.wait_for_timeout(30)
        chi = page.evaluate("""(()=>{
            const ii=[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#d97706'&&+l.getAttribute('x1')>452).map(l=>({dx:+l.getAttribute('x2')-+l.getAttribute('x1'),dy:+l.getAttribute('y2')-+l.getAttribute('y1')}))[0];
            const bb=[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#0891b2'&&+l.getAttribute('x1')>452&&+l.getAttribute('x2')<560).map(l=>({dx:+l.getAttribute('x2')-+l.getAttribute('x1'),dy:+l.getAttribute('y2')-+l.getAttribute('y1')}));
            return{i:ii,b:bb};
        })()""")
        if chi['i'] is None or abs(chi['i']['dx']) > 1:
            fail.append(f"回归: θ=90° 时分解图电流应竖直（与主图刚性一致），实际 {chi['i']}")
        horiz = [b for b in chi['b'] if abs(b['dy']) < 1 and b['dx'] > 10]
        if not horiz:
            fail.append('回归: 分解图中 B 不再是水平向右，与主图手性不一致')
        setv('afT', 60)
        page.wait_for_timeout(30)
        chi60 = page.evaluate("""(()=>{
            const ii=[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('stroke')==='#d97706'&&+l.getAttribute('x1')>452).map(l=>({dx:+l.getAttribute('x2')-+l.getAttribute('x1'),dy:+l.getAttribute('y2')-+l.getAttribute('y1')}))[0];
            return ii;
        })()""")
        if chi60 is None or chi60['dy'] >= 0:
            fail.append(f'回归: θ=60° 时分解图电流应向上倾斜（手性与主图一致），实际 {chi60}')

        # 全部 12 步末态文字互相压盖检查。
        for bi in range(12):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break

        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(30)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: 实验台{extreme}极值出现非有限数值')
    except Exception as e:
        fail.append(f'ampere-force 回归检查执行失败: {e}')
    return fail



def charged_particle_magnetic_checks(page):
    """charged-particle-in-magnetic-field 的半径/周期数值、旋向、同步动画和视野回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    def reset(qsign='1', bdir='in', q='1', m='1', v='5', b='0.2'):
        page.click(f'[data-cpbqsign="{qsign}"]')
        page.click(f'[data-cpbbdir="{bdir}"]')
        for id, value in [('cpbQ', q), ('cpbM', m), ('cpbV', v), ('cpbB', b)]:
            setv(id, value)
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: 移动端 SVG 字号规则缺失')

        # 教材例题数值与关键表述
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['r = mv/qB', '2πm/qB', '2.61×10⁻²', '3.28×10⁻⁷', '1.03×10⁻¹²', '周期跟轨道半径和运动速度无关', '洛伦兹力提供向心力', '回旋加速器']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        # 第 9 步末态：两个粒子必须同时回到入射点且可见（曾经 f=1 时消失）。
        s9 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        if 'pa9' not in s9 or 'pb9' not in s9:
            fail.append('回归: 第9步末态两个粒子缺失（转满一圈时消失）')
        else:
            if abs(s9['pa9']['x'] - s9['pb9']['x']) > 2 or abs(s9['pa9']['y'] - s9['pb9']['y']) > 2:
                fail.append('回归: 第9步末态两粒子未同时回到入射点')

        # 磁场符号不得落入半透明卡片区域（step1/9/11/12 曾透出叉号）。
        zones = {0: [[372, 86, 255, 128]], 8: [[30, 55, 220, 110], [440, 110, 220, 100]], 10: [[380, 95, 240, 110]], 11: [[400, 86, 240, 128]]}
        keys = {0: 'b1', 8: 'b9', 10: 'b11', 11: 'b12'}
        for bi, rects in zones.items():
            st = page.evaluate(f'stateAt(BEATS[{bi}].t1-.02).S')
            for p in st.get(keys[bi], {}).get('points', []):
                for r in rects:
                    if r[0] - 8 < p[0] < r[0] + r[2] + 8 and r[1] - 8 < p[1] < r[1] + r[3] + 8:
                        fail.append(f'回归: 第{bi + 1}步磁场符号 ({p[0]},{p[1]}) 落入卡片区域')
                        break

        # 实验台默认参数 = 教材例题：r≈2.61 cm，T≈3.28e-7 s，逆时针。
        reset()
        d = page.evaluate('cpbData()')
        if abs(d['rcm'] - 2.609) > .02:
            fail.append(f"回归: 默认半径不是教材例题值 2.61 cm，实际 {d['rcm']}")
        if abs(d['T'] - 3.279e-7) / 3.279e-7 > .01:
            fail.append(f"回归: 默认周期不是 3.28e-7 s，实际 {d['T']}")
        if '半径 r = mv/qB\n2.61 cm' not in readout() and '2.61 cm' not in readout():
            fail.append('回归: 默认读数缺少 2.61 cm')
        if '旋转方向\n逆时针' not in readout():
            fail.append('回归: 默认正电荷+B向纸内应为逆时针')
        # 画面圆半径必须严格等于 r×1700 px/m。
        rpx = page.evaluate("""+document.querySelector('#xscene circle[stroke="#94a3b8"]')?.getAttribute('r')||0""")
        if abs(rpx - d['r'] * 1700) > .5:
            fail.append(f'回归: 画面圆半径 {rpx} 与 r=mv/qB×比例尺 {d["r"] * 1700} 不一致')
        # v 加倍：r 加倍、T 不变、ω 不变（本节反直觉核心）。
        w1 = d['omega']
        setv('cpbV', '10')
        d2 = page.evaluate('cpbData()')
        if abs(d2['r'] - 2 * d['r']) / d['r'] > .001 or abs(d2['T'] - d['T']) / d['T'] > .001:
            fail.append('回归: v 加倍后 r 未加倍或 T 发生变化')
        if abs(d2['omega'] - w1) > 1e-6:
            fail.append('回归: v 改变后角速度发生变化')
        # B 加倍：r、T 都减半。
        setv('cpbV', '5')
        setv('cpbB', '0.4')
        d3 = page.evaluate('cpbData()')
        if abs(d3['r'] - d['r'] / 2) / d['r'] > .002 or abs(d3['T'] - d['T'] / 2) / d['T'] > .002:
            fail.append('回归: B 加倍后 r、T 未减半')
        # m 加倍：r、T 都加倍。
        setv('cpbB', '0.2')
        setv('cpbM', '2')
        d4 = page.evaluate('cpbData()')
        if abs(d4['r'] - 2 * d['r']) / d['r'] > .002 or abs(d4['T'] - 2 * d['T']) / d['T'] > .002:
            fail.append('回归: m 加倍后 r、T 未加倍')
        # q 加倍：r、T 都减半。
        setv('cpbM', '1')
        setv('cpbQ', '2')
        d5 = page.evaluate('cpbData()')
        if abs(d5['r'] - d['r'] / 2) / d['r'] > .002 or abs(d5['T'] - d['T'] / 2) / d['T'] > .002:
            fail.append('回归: q 加倍后 r、T 未减半')
        # 负电荷：旋向反转，r、T 不变。
        setv('cpbQ', '1')
        page.click('[data-cpbqsign="-1"]')
        page.wait_for_timeout(30)
        d6 = page.evaluate('cpbData()')
        if d6['fdir'] != -d['fdir'] or abs(d6['r'] - d['r']) > 1e-12 or abs(d6['T'] - d['T']) > 1e-15:
            fail.append('回归: 负电荷旋向未反转或半径周期改变')
        if '旋转方向\n顺时针' not in readout():
            fail.append('回归: 负电荷+B向纸内应为顺时针')
        # 反转磁场：旋向再次反转回逆时针。
        page.click('[data-cpbbdir="out"]')
        page.wait_for_timeout(30)
        if '旋转方向\n逆时针' not in readout():
            fail.append('回归: 负电荷+B向纸外应为逆时针')
        # 实测周期：快进到满一圈后，实测换算值必须与理论值一致。
        reset()
        page.evaluate('cpbT=3.4')
        page.wait_for_timeout(60)
        txt = readout()
        if '3.28×10⁻⁷ s' not in txt:
            fail.append('回归: 满一圈后实测周期未换算出 3.28×10⁻⁷ s')
        # 全部 13 步末态文字互相压盖检查。
        for bi in range(13):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        # 第9步结尾两粒子按设计同时回到入射点，电荷符号必然重合，不算压盖。
                        if bi == 8 and A['s'] in '+-−' and B['s'] in '+-−' and len(A['s']) == 1 and len(B['s']) == 1:
                            continue
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break
        # 滑块极值不出现非有限数值。
        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(30)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: 实验台{extreme}极值出现非有限数值')
    except Exception as e:
        fail.append(f'charged-particle-in-magnetic-field 回归检查执行失败: {e}')
    return fail

def mass_spectrometer_cyclotron_checks(page):
    """mass-spectrometer-cyclotron 的教材数值、同步/失步行为和过缝次数回归检查。"""
    fail = []

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 15:
            fail.append('回归: 导览不是 15 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: 移动端 SVG 字号规则缺失')

        # 教材核对过的关键表述与数值
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['qU = ½mv²', 'r = mv/qB', 'f = qB/(2πm)', 'q²B²R²/(2m)', '1.1664', '1.17',
                     '25～30 MeV', '质谱仪', '回旋加速器', '0.479 MeV', '垂直纸面向外', '同位素']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        # 通用检查已把滑块拉到极值，先恢复默认：质子、20kV、0.5T、R0.2、频率比1.00。
        page.click('[data-cycp="proton"]')
        for id, value in [('cycU', '20'), ('cycB', '0.5'), ('cycR', '0.2'), ('cycRatio', '1')]:
            setv(id, value)
        page.wait_for_timeout(30)

        # 默认参数 = 质子 20kV 0.5T R0.2：f0≈7.62MHz、T≈1.31e-7s、Ekmax≈0.479MeV、约24次过缝
        d = page.evaluate('cycData()')
        if abs(d['f0'] - 7.62e6) / 7.62e6 > .01:
            fail.append(f"回归: 默认同步频率不是 7.62 MHz，实际 {d['f0']}")
        if abs(d['T'] - 1.31e-7) / 1.31e-7 > .02:
            fail.append(f"回归: 默认周期不是 1.31e-7 s，实际 {d['T']}")
        if abs(d['kmaxMeV'] - 0.479) / 0.479 > .01:
            fail.append(f"回归: 默认最大动能不是 0.479 MeV，实际 {d['kmaxMeV']}")
        if not d['finished']:
            fail.append('回归: 默认同步参数下粒子未能出射')
        if not (23 <= d['crossings'] <= 26):
            fail.append(f"回归: 默认过缝次数应约 24，实际 {d['crossings']}")
        if d['maxV'] < 0.99:
            fail.append(f"回归: 默认出射时速率未达到归一化最大值，实际 {d['maxV']}")

        # U 加倍：最大动能不变、过缝次数约减半（本节反直觉核心）。
        setv('cycU', '40')
        d2 = page.evaluate('cycData()')
        if abs(d2['kmaxMeV'] - d['kmaxMeV']) / d['kmaxMeV'] > .001:
            fail.append('回归: U 加倍后最大动能发生变化')
        if not (11 <= d2['crossings'] <= 14):
            fail.append(f"回归: U 加倍后过缝次数应约 12，实际 {d2['crossings']}")
        if abs(d2['dKkeV'] - 40) > .1:
            fail.append('回归: U=40kV 时每次过缝能量增量不是 40 keV')

        # B 从 0.5 到 0.8：Ekmax 变 2.56 倍、f0 变 1.6 倍。
        setv('cycU', '20')
        setv('cycB', '0.8')
        d3 = page.evaluate('cycData()')
        if abs(d3['kmaxMeV'] / d['kmaxMeV'] - 2.56) > .01:
            fail.append('回归: B 变为 1.6 倍后最大动能未变 2.56 倍')
        if abs(d3['f0'] / d['f0'] - 1.6) > .001:
            fail.append('回归: B 变为 1.6 倍后同步频率未变 1.6 倍')
        setv('cycB', '0.5')

        # α粒子：比荷减半 → f0 减半；q=2e → qU 加倍；q²/m 不变 → 最大动能与质子相同。
        page.click('[data-cycp="alpha"]')
        page.wait_for_timeout(30)
        d4 = page.evaluate('cycData()')
        if abs(d4['f0'] / d['f0'] - 0.5) > .001:
            fail.append('回归: α粒子同步频率未减半')
        if abs(d4['kmaxMeV'] - d['kmaxMeV']) / d['kmaxMeV'] > .005:
            fail.append('回归: α粒子最大动能应与质子相同')
        if abs(d4['dKkeV'] - 40) > .1:
            fail.append('回归: α粒子每次过缝能量增量应为 40 keV')
        page.click('[data-cycp="proton"]')
        page.wait_for_timeout(30)

        # R 从 0.20 到 0.25：Ekmax 变 1.5625 倍。
        setv('cycR', '0.25')
        d5 = page.evaluate('cycData()')
        if abs(d5['kmaxMeV'] / d['kmaxMeV'] - 1.5625) > .005:
            fail.append('回归: R 变为 1.25 倍后最大动能未变 1.5625 倍')
        setv('cycR', '0.2')

        # 动画半圈时长帽值不得压缩极端参数的比例：α粒子+B=0.40T 应为 1.55 s（曾被 1.35 帽值压坏）。
        setv('cycB', '0.4')
        page.click('[data-cycp="alpha"]')
        page.wait_for_timeout(30)
        hd = page.evaluate('cycData().halfDisplay')
        if abs(hd - 1.55) > .01:
            fail.append(f'回归: α粒子 B=0.40T 动画半圈时长应为 1.55 s，实际 {hd}')
        page.click('[data-cycp="proton"]')
        setv('cycB', '0.5')
        page.wait_for_timeout(30)

        # 频率比 1.05：相位差积累，无法出射、速率达不到最大值。
        setv('cycRatio', '1.05')
        d6 = page.evaluate('cycData()')
        if d6['finished']:
            fail.append('回归: 频率比 1.05 失同步时不应出射')
        if d6['maxV'] >= 0.99:
            fail.append(f"回归: 失同步时速率不应达到最大值，实际 {d6['maxV']}")
        setv('cycRatio', '1')
        d7 = page.evaluate('cycData()')
        if not d7['finished']:
            fail.append('回归: 频率比调回 1.00 后未恢复同步出射')

        # 第 9 步轨迹必须左右交替、端点连续落在缝隙上、半径逐次增大（曾画成上/下同心半圆）。
        tj = page.evaluate("""()=>{
         const sim=msCycIntegrate(6),out={sides:sim.events.map(e=>e.side),gaps:[],radii:[]};
         for(const e of sim.events){
          let p=null;for(const q of sim.pts)if(q[0]<=e.tau)p=q;
          out.gaps.push(p?Math.abs(p[1]):99);
         }
         for(let j=0;j<sim.events.length-1;j++){
          const tA=j===0?0:sim.events[j].tau,tB=sim.events[j+1].tau;
          // 半圆两端都在竖直缝隙上，y 方向跨度即直径 2r，随过缝严格增大。
          let ys=[];for(const q of sim.pts)if(q[0]>=tA&&q[0]<=tB)ys.push(q[2]);
          out.radii.push((Math.max(...ys)-Math.min(...ys))/2);
         }
         return out;
        }""")
        sides = tj['sides']
        if any(sides[i] == sides[i + 1] for i in range(len(sides) - 1)):
            fail.append(f'回归: 第9步轨迹未在左右 D 形盒间交替，side 序列 {sides}')
        if max(tj['gaps']) > 0.06:
            fail.append(f"回归: 第9步过缝端点不在竖直缝隙上，最大 |x| {max(tj['gaps'])}")
        rr = tj['radii']
        if len(rr) < 4 or any(rr[i] >= rr[i + 1] - 1e-9 for i in range(len(rr) - 1)):
            fail.append(f'回归: 第9步轨道半径未逐次增大，{[round(x, 3) for x in rr]}')

        # 有限缝宽模型中，相邻过缝间隔与教材零缝宽值 π 的偏差不得超过约 2.5%（实测最大约 2.0%）。
        dev = page.evaluate("""()=>{
         const ev=cycBuild().events.map(e=>e.tau),ds=[];
         for(let i=1;i<ev.length;i++)ds.push(Math.abs((ev[i]-ev[i-1])/Math.PI-1));
         return Math.max(...ds);
        }""")
        if dev > 0.025:
            fail.append(f'回归: 过缝间隔与教材模型偏差超过 2.5%，实际 {dev * 100:.2f}%')

        # 全部 15 步末态文字互相压盖检查。
        for bi in range(15):
            page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
            page.wait_for_timeout(10)
            texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
            hit = False
            for ai in range(len(texts)):
                for ci in range(ai + 1, len(texts)):
                    A, B = texts[ai], texts[ci]
                    ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                    oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                    if ox > 2 and oy > 2:
                        fail.append(f"回归: 第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                        hit = True
                        break
                if hit:
                    break

        # 滑块极值不出现非有限数值。
        for extreme in ['min', 'max']:
            page.evaluate("""(extreme)=>{[...document.querySelectorAll('.explorer input[type=range]')].forEach(el=>{el.value=el[extreme];el.dispatchEvent(new Event('input',{bubbles:true}))})}""", extreme)
            page.wait_for_timeout(30)
            txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
            if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
                fail.append(f'回归: 实验台{extreme}极值出现非有限数值')
    except Exception as e:
        fail.append(f'mass-spectrometer-cyclotron 回归检查执行失败: {e}')
    return fail


def transformer_checks(page):
    """transformer 的教材数值、导览结构、实验台定量关系和直流辨析回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('transformerData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 16:
            fail.append('回归: transformer 导览不是 16 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: transformer 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: transformer 移动端 SVG 字号规则缺失')

        s2 = state(1)
        if s2.get('tr2t', {}).get('type') != 'trTransformer' or s2['tr2t'].get('n1') != 240 or s2['tr2t'].get('n2') != 120:
            fail.append('回归: 第2步变压器构造对象缺失或匝数错误')
        s5 = state(4)
        if s5.get('tr5g3', {}).get('series', [{}])[0].get('pts', [[0, 1]])[0][1] != 0:
            fail.append('回归: 第5步直流下副线圈电动势不是 0')
        if not s5.get('tr5t', {}).get('dc'):
            fail.append('回归: 第5步直流电源符号缺少 dc 标记')
        s7 = state(6)
        rows = s7.get('tr7tab', {}).get('rows', [])
        if len(rows) != 4 or rows[1][2] != '2.13' or rows[2][2] != '8.50' or rows[3][2] != '14.8' or rows[3][3] != '13.8':
            fail.append('回归: 第7步可拆变压器实验理想值错误')
        table_right = s7['tr7tab']['x'] + s7['tr7tab']['w'] / 2
        card_left = s7['tr7c1']['x'] - s7['tr7c1']['w'] / 2
        if table_right > card_left - 10:
            fail.append('回归: 第7步右侧说明卡重新压入数据表')
        s9 = state(8)
        rows9 = s9.get('tr9c', {}).get('rows', [])
        if not any('n1·e0' in r for r in rows9) or not any('n2·e0' in r for r in rows9):
            fail.append('回归: 第9步每匝电动势叠加推导缺失')
        s13 = state(12)
        a = s13.get('tr13a', {})
        b = s13.get('tr13b', {})
        c = s13.get('tr13c', {})
        if a and b and c:
            if a['x'] + a['w'] / 2 > b['x'] - b['w'] / 2 or b['x'] + b['w'] / 2 > c['x'] - c['w'] / 2:
                fail.append('回归: 第13步能量转化卡片互相重叠')
        else:
            fail.append('回归: 第13步能量转化卡片缺失')
        s15 = state(14)
        if 'tr15in' not in s15 or 'P1 = P2 增大' not in s15['tr15in'].get('rows', []):
            fail.append('回归: 第15步输入功率跟随输出功率的卡片缺失')

        # 独立审查发现问题的固化检查：磁通文字、箭头指向、链条几何、取整表述。
        scene_src = (ROOT / 'topics/transformer/scene.js').read_text(encoding='utf-8')
        m_flux = re.search(r'fluxLabel\)s\+=T\(x,y-b-(\d+(?:\.\d+)?)\*sc', scene_src)
        if not m_flux or float(m_flux.group(1)) < 35:
            fail.append('回归: 导览磁通文字距铁芯外缘不足')
        explorer_src = (ROOT / 'topics/transformer/explorer.js').read_text(encoding='utf-8')
        m_xflux = re.search(r'txt\(350,(\d+),st\.source', explorer_src)
        if not m_xflux or int(m_xflux.group(1)) > 82:
            fail.append('回归: 实验台磁通文字重新压入铁芯描边')

        s4 = state(3)
        z = s4.get('tr4zero', {})
        if abs(z.get('x2', 0) - 246) > 4 or abs(z.get('y2', 0) - 245) > 5:
            fail.append('回归: 第4步“变化最快”箭头没有指向磁通过零处')
        if '磁通 Φ' not in s4.get('tr4legend', {}).get('s', '') or 'i 与 Φ' in s4.get('tr4legend', {}).get('s', ''):
            fail.append('回归: 第4步紫色曲线没有明确限定为磁通空载示意')
        graph_right = s4['tr4g']['x'] + s4['tr4g']['w'] / 2
        card4_left = s4['tr4card']['x'] - s4['tr4card']['w'] / 2
        if card4_left - graph_right < 8:
            fail.append('回归: 第4步图形容器与右侧卡片相贴')

        def card_gap(sa, a, b):
            ca, cb = sa.get(a, {}), sa.get(b, {})
            return cb.get('x', 0) - cb.get('w', 0) / 2 - (ca.get('x', 0) + ca.get('w', 0) / 2)
        def arrow_len(sa, a):
            ar = sa.get(a, {})
            return math.hypot(ar.get('x2', 0) - ar.get('x1', 0), ar.get('y2', 0) - ar.get('y1', 0))
        s3 = state(2)
        for pair in [('tr3c1', 'tr3c2'), ('tr3c2', 'tr3c3'), ('tr3c3', 'tr3c4')]:
            if card_gap(s3, *pair) < 12:
                fail.append('回归: 第3步互感链条卡片间隙不足')
        for aid in ['tr3a1', 'tr3a2', 'tr3a3']:
            if arrow_len(s3, aid) < 10:
                fail.append('回归: 第3步互感链条箭头过短')
        for pair in [('tr9a', 'tr9b'), ('tr9b', 'tr9c'), ('tr9c', 'tr9d')]:
            if card_gap(s9, *pair) < 12:
                fail.append('回归: 第9步推导链卡片间隙不足')
        for aid in ['tr9ar1', 'tr9ar2', 'tr9ar3']:
            if arrow_len(s9, aid) < 10:
                fail.append('回归: 第9步推导链箭头过短')
        for pair in [('tr15a', 'tr15b'), ('tr15b', 'tr15c'), ('tr15c', 'tr15d')]:
            if card_gap(s15, *pair) < 12:
                fail.append('回归: 第15步因果链卡片间隙不足')
        for aid in ['tr15ar1', 'tr15ar2', 'tr15ar3']:
            if arrow_len(s15, aid) < 10:
                fail.append('回归: 第15步因果链箭头过短')

        s10 = state(9)
        if s10.get('tr10upic', {}).get('noteDy', 0) < 12 or s10.get('tr10dnic', {}).get('noteDy', 0) < 12:
            fail.append('回归: 第10步小图注释未下移')
        rows11 = state(10).get('tr11a', {}).get('rows', [])
        if not any('136.4' in r and '取 136 匝' in r for r in rows11):
            fail.append('回归: 教材第2题匝数缺少约等和取整说明')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['U1/U2 = n1/n2', 'I1/I2 = n2/n1', '直流不能变压', 'ΔΦ/Δt = 0', '136 匝', '≈ 136.4 匝，取 136 匝', '≈ 20.8 V', '教材答案写 21 V', '380×136/1440 ≈ 35.9 V ≈ 36 V', '1600 匝', '效率 = 输出功率 / 输入功率', '输入功率由输出功率决定', '教材 PDF 第63～67页（书页58～62页）']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        for bad in ['i 与 Φ', '教材答案约 21 V']:
            if bad in html:
                fail.append(f'回归: 页面回潮出现旧表述“{bad}”')
    except Exception as e:
        fail.append(f'transformer 导览回归检查执行失败: {e}')

    try:
        page.click('[data-trsource="ac"]')
        if not page.evaluate('transformerData().load'):
            page.click('#trLoad')
        setv('trU1', 6)
        setv('trN1', 240)
        setv('trN2', 120)
        setv('trR', 30)
        d = data()
        if abs(d['U2'] - 3) > 1e-9 or abs(d['ratioV'] - 2) > 1e-9 or abs(d['ratioN'] - 2) > 1e-9:
            fail.append('回归: 默认降压输出或电压比错误')
        if abs(d['I2'] - .1) > 1e-9 or abs(d['P2'] - .3) > 1e-9 or abs(d['I1'] - .05) > 1e-9:
            fail.append('回归: 默认负载电流、功率或输入电流错误')
        if not d['powerBalanced']:
            fail.append('回归: 理想变压器输入输出功率不守恒')

        setv('trN2', 240)
        d = data()
        if abs(d['U2'] - 6) > 1e-9 or d['kind'] != '等压':
            fail.append('回归: 副线圈 240 匝时输出不是 6 V 等压')
        setv('trN2', 480)
        d = data()
        if abs(d['U2'] - 12) > 1e-9 or d['kind'] != '升压':
            fail.append('回归: 副线圈 480 匝时输出不是 12 V 升压')
        setv('trN2', 120)
        setv('trN1', 480)
        d = data()
        if abs(d['U2'] - 1.5) > 1e-9 or abs(d['ratioV'] - 4) > 1e-9:
            fail.append('回归: 原线圈加倍后输出未减半或比例方向错误')

        setv('trN1', 240)
        page.click('#trLoad')
        page.wait_for_timeout(30)
        d = data()
        if abs(d['U2'] - 3) > 1e-9 or d['I2'] != 0 or d['P2'] != 0 or d['I1'] != 0:
            fail.append('回归: 空载时输出电压、电流或理想输入电流错误')
        page.click('#trLoad')
        setv('trR', 15)
        d = data()
        if abs(d['U2'] - 3) > 1e-9 or abs(d['I2'] - .2) > 1e-9 or abs(d['P2'] - .6) > 1e-9 or abs(d['I1'] - .1) > 1e-9:
            fail.append('回归: 负载电阻减半后电流功率没有加倍')

        page.click('[data-trsource="dc"]')
        page.wait_for_timeout(40)
        d = data()
        if d['U2'] != 0 or d['I2'] != 0 or d['P2'] != 0:
            fail.append('回归: 直流下副线圈输出不是 0')
        if abs(d['I1'] - 3) > 1e-9 or abs(d['copper'] - 18) > 1e-9:
            fail.append('回归: 直流下原线圈铜阻简化模型电流或发热功率错误')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        for need in ['磁通恒定', 'U2 = 0 V', '不能变压']:
            if need not in txt:
                fail.append(f'回归: 直流辨析画面缺少“{need}”')
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: transformer 实验台出现非有限数值')

        # 完整重置、负载排版和能量条间距的固化检查。
        page.click('#trReset')
        page.wait_for_timeout(40)
        d = data()
        vals = page.evaluate("({u:document.getElementById('trU1').value,n1:document.getElementById('trN1').value,n2:document.getElementById('trN2').value,r:document.getElementById('trR').value,ac:document.querySelector('[data-trsource=ac]').classList.contains('on')})")
        if d['source'] != 'ac' or not d['load'] or abs(d['U1'] - 6) > 1e-9 or d['n1'] != 240 or d['n2'] != 120 or abs(d['R'] - 30) > 1e-9:
            fail.append('回归: 重置没有恢复实验台默认参数')
        if vals != {'u': '6', 'n1': '240', 'n2': '120', 'r': '30', 'ac': True}:
            fail.append('回归: 重置没有写回滑块和交流模式')
        loadtxt = page.evaluate("[...document.querySelectorAll('#xscene text')].filter(t=>t.textContent==='负载 R').map(t=>({x:+t.getAttribute('x'),a:t.getAttribute('text-anchor')}))[0]")
        if not loadtxt or loadtxt['x'] > 646 or loadtxt['a'] != 'end':
            fail.append('回归: 负载 R 标签重新超出右面板')
        ys = page.evaluate("Object.fromEntries([...document.querySelectorAll('#xscene text')].filter(t=>['输入功率 P1','输出功率 P2'].includes(t.textContent)).map(t=>[t.textContent,+t.getAttribute('y')]))")
        if abs((ys.get('输出功率 P2') or 0) - (ys.get('输入功率 P1') or 0)) < 38:
            fail.append('回归: 能量条标签与下一条间距不足')
    except Exception as e:
        fail.append(f'transformer 实验台回归检查执行失败: {e}')
    return fail


def electromagnetic_oscillation_checks(page):
    """electromagnetic-oscillation 的教材数值、相位同步、电路连通和实验台定量回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('electromagneticOscillationData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    def wire_geometry(selector):
        """从真实 SVG 顶点和线圈弧线端点检查底部导线—引线—线圈是否几何连通。"""
        return page.evaluate("""(sel)=>{
            const polys=[...document.querySelectorAll(sel+' polyline')]
                .filter(p=>p.getAttribute('stroke')==='var(--wire)')
                .map(p=>p.getAttribute('points').trim().split(/\\s+/).map(z=>z.split(',').map(Number)));
            const leads=polys.filter(a=>a.length===2&&Math.abs(a[0][1]-a[1][1])<.02&&Math.abs(a[1][0]-a[0][0])>1&&Math.abs(a[1][0]-a[0][0])<15);
            const long=polys.filter(a=>a.length>=3);
            if(leads.length<2||!long.length)return{ok:false,reason:'missing leads or outer wire',leads:leads.length,long:long.length};
            leads.sort((a,b)=>(a[0][0]+a[1][0])-(b[0][0]+b[1][0]));
            const left=leads[0][0],right=leads[leads.length-1][1],verts=long.flat();
            const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
            const nearest=p=>Math.min(...verts.map(v=>dist(p,v)));
            const arcs=[...document.querySelectorAll(sel+' path')]
                .filter(p=>(p.getAttribute('stroke')||'').toLowerCase()==='#0891b2'&&(p.getAttribute('d')||'').includes(' A'))
                .map(p=>{const n=(p.getAttribute('d').match(/-?\\d*\\.?\\d+(?:e-?\\d+)?/gi)||[]).map(Number);return n.length>=9?{x1:n[0],y1:n[1],x2:n[n.length-2],y2:n[n.length-1]}:null})
                .filter(Boolean).sort((a,b)=>a.x1-b.x1);
            const inLead=(p,seg)=>{
                const xa=Math.min(seg[0][0],seg[1][0]),xb=Math.max(seg[0][0],seg[1][0]);
                return p[0]>=xa-.03&&p[0]<=xb+.03&&Math.abs(p[1]-seg[0][1])<.03;
            };
            let joinGap=0,chainConnected=arcs.length===5;
            for(let k=1;k<arcs.length;k++)joinGap=Math.max(joinGap,dist([arcs[k-1].x2,arcs[k-1].y2],[arcs[k].x1,arcs[k].y1]));
            const leftLeadConnected=arcs.length===5&&inLead([arcs[0].x1,arcs[0].y1],leads[0]);
            const rightLeadConnected=arcs.length===5&&inLead([arcs[arcs.length-1].x2,arcs[arcs.length-1].y2],leads[leads.length-1]);
            chainConnected=chainConnected&&joinGap<=.03&&leftLeadConnected&&rightLeadConnected;
            return{ok:true,leftGap:nearest(left),rightGap:nearest(right),left,right,leadCount:leads.length,arcCount:arcs.length,joinGap,leftLeadConnected,rightLeadConnected,chainConnected};
        }""", selector)

    def sync_panel_metrics():
        """从真实 SVG 元素边界检查 lcSync 内容是否穿出圆角面板。"""
        return page.evaluate("""()=>{
            const panel=[...document.querySelectorAll('#dyn rect')].find(r=>+r.getAttribute('width')===630);
            if(!panel)return{ok:false,reason:'lcSync panel missing'};
            const py=+panel.getAttribute('y'),ph=+panel.getAttribute('height'),bottom=py+ph,g=panel.parentElement,vals=[];
            g.querySelectorAll('text').forEach(t=>vals.push(+t.getAttribute('y')));
            g.querySelectorAll('rect').forEach(r=>{if(r!==panel)vals.push(+r.getAttribute('y')+ +r.getAttribute('height'))});
            g.querySelectorAll('line').forEach(l=>vals.push(Math.max(+l.getAttribute('y1'),+l.getAttribute('y2'))));
            g.querySelectorAll('circle').forEach(c=>vals.push(+c.getAttribute('cy')+ +c.getAttribute('r')));
            const content=Math.max(...vals.filter(Number.isFinite));
            return{ok:true,bottom,content,margin:bottom-content,height:ph};
        }""")

    try:
        if page.evaluate('BEATS.length') != 14:
            fail.append('回归: electromagnetic-oscillation 导览不是 14 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: electromagnetic-oscillation 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: electromagnetic-oscillation 移动端 SVG 字号规则缺失')

        scene_src = (ROOT / 'topics/electromagnetic-oscillation/scene.js').read_text(encoding='utf-8')
        explorer_src = (ROOT / 'topics/electromagnetic-oscillation/explorer.js').read_text(encoding='utf-8')
        if 'wire([[L,YT],[R,YT]' not in scene_src:
            fail.append('回归: 导览 LC 回路顶部导线重新断开')
        if 'wire([[L,YT],[R,YT]' not in explorer_src:
            fail.append('回归: 实验台 LC 回路顶部导线重新断开')
        if 'i 正方向：使 q 增大' not in scene_src:
            fail.append('回归: q/i 相位图的正方向约定缺失')
        if '#334155' in scene_src or '#334155' in explorer_src:
            fail.append('回归: LC 导线重新使用深色模式对比偏弱的硬编码 #334155')
        if 'function sci(' in explorer_src:
            fail.append('回归: 实验台重新出现未使用的 sci() 死代码')
        if 'i：从 0 增大' in scene_src or '|i|：从 0 增大' not in scene_src:
            fail.append('回归: 首次放电电流大小措辞没有使用 |i|')
        if '正极性放电' not in explorer_src or '正向放电：' in explorer_src:
            fail.append('回归: 实验台阶段名重新误用“正向放电”')

        page.evaluate('seek(BEATS[1].t1-.02,false)')
        page.wait_for_timeout(25)
        geo = wire_geometry('#dyn')
        if not geo.get('ok') or geo.get('leftGap', 99) > .02 or geo.get('rightGap', 99) > .02 or not geo.get('chainConnected'):
            fail.append(f"回归: 导览 LC 底部导线几何未接通 {geo}")
        label_gap = page.evaluate("""()=>{
            const a=[...document.querySelectorAll('#dyn text')].find(t=>t.textContent==='L');
            const b=[...document.querySelectorAll('#dyn text')].find(t=>t.textContent==='磁场能 ∝ i²');
            return a&&b?Math.abs(+b.getAttribute('y')-+a.getAttribute('y')):0;
        }""")
        if label_gap < 22:
            fail.append(f'回归: 第2步 L 与磁场能标签垂直间距不足（{label_gap:.1f}px）')
        xgeo = wire_geometry('#xscene')
        if not xgeo.get('ok') or xgeo.get('leftGap', 99) > .02 or xgeo.get('rightGap', 99) > .02 or not xgeo.get('chainConnected'):
            fail.append(f"回归: 实验台 LC 底部导线几何未接通 {xgeo}")
        page.evaluate('seek(BEATS[4].t1-.02,false)')
        page.wait_for_timeout(40)
        panel = sync_panel_metrics()
        if not panel.get('ok') or panel.get('margin', -99) < 4:
            fail.append(f"回归: lcSync 内容重新穿出圆角面板 {panel}")
        sweep_x = []
        for frac in [.5, .8, .94]:
            page.evaluate(f'seek(BEATS[8].t0+(BEATS[8].t1-BEATS[8].t0)*{frac},false)')
            page.wait_for_timeout(25)
            probe_lines = page.evaluate("""()=>[...document.querySelectorAll('#dyn line')].filter(l=>l.getAttribute('stroke')==='#ea580c'&&l.getAttribute('x1')===l.getAttribute('x2')&&+l.getAttribute('y2')-+l.getAttribute('y1')>100).map(l=>+l.getAttribute('x1'))""")
            sweep_x.append(probe_lines[0] if probe_lines else -1)
        if not (sweep_x[0] < sweep_x[1] < sweep_x[2] and sweep_x[2] > 620):
            fail.append(f'回归: 第9步扫掠探针在 T 端重新跳回起点 {sweep_x}')
        end_probe = page.evaluate("""()=>{const t=[...document.querySelectorAll('#dyn text')].find(t=>t.textContent==='此刻');return t?{x:+t.getAttribute('x'),a:t.getAttribute('text-anchor')}:null}""")
        if not end_probe or end_probe['a'] != 'end':
            fail.append(f'回归: 第9步 T 端“此刻”标签重新向右溢出 {end_probe}')

        s5 = state(4)
        if s5.get('eo5sync', {}).get('type') != 'lcSync' or abs(s5['eo5sync'].get('phase', 0) - math.pi / 2) > 1e-9:
            fail.append('回归: 第5步 q=0、电流最大的同步画面相位错误')
        s9 = state(8)
        if s9.get('eo9sync', {}).get('type') != 'lcSync':
            fail.append('回归: 第9步灵魂画面缺少 lcSync 同相位对象')
        elif s9['eo9sync'].get('noWrap') is not True:
            fail.append('回归: 第9步扫掠探针重新在 T 瞬间取模跳回 0')
        s10 = state(9)
        series = s10.get('eo10g', {}).get('series', [])
        if len(series) != 2:
            fail.append('回归: 第10步 q/i 双曲线缺失')
        else:
            qpts, ipts = series[0]['pts'], series[1]['pts']
            if abs(qpts[0][1] - 1) > 1e-9 or abs(qpts[len(qpts)//2][1] + 1) > .02:
                fail.append('回归: q-t 曲线起止或半周期极值错误')
            if abs(ipts[0][1]) > 1e-9 or abs(ipts[len(ipts)//4][1] + 1) > .02 or abs(ipts[len(ipts)//2][1]) > .02:
                fail.append('回归: i-t 曲线与 q-t 曲线不是四分之一周期相位差')
        arrow_b = s10.get('eo10b', {})
        if abs(arrow_b.get('x2', 0) - 216.5) > .1 or abs(arrow_b.get('y2', 0) - 343) > .1:
            fail.append('回归: 第10步 b 点箭头没有明确指向 i 负峰')
        s12 = state(11)
        rows12 = ' '.join(s12.get('eo12eq', {}).get('rows', []))
        if 'T = 2π√(LC)' not in rows12 or 'f = 1 / (2π√(LC))' not in rows12:
            fail.append('回归: 周期频率公式缺失或写错')
        for sid in ['eo5a','eo5b','eo5c','eo9a','eo9b','eo9c']:
            obj = (s5 if sid.startswith('eo5') else s9).get(sid, {})
            rows = obj.get('rows', [])
            if obj and len(rows) == 3 and obj.get('h', 0) < 68:
                fail.append(f'回归: {sid} 三行卡片高度不足')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['电场能与磁场能周期性转化','峰值错开 T/4','T = 2π√(LC)','Cmax : Cmin = 9 : 1','1.77×10⁶～2.65×10⁷ Hz','教材 PDF 第76～80页（书页71～75页）','习题答案 PDF 第10页']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
    except Exception as e:
        fail.append(f'electromagnetic-oscillation 导览回归检查执行失败: {e}')

    try:
        page.click('#lcReset')
        page.wait_for_timeout(60)
        d = data()
        energy_sum = d['q'] * d['q'] + d['i'] * d['i']
        if abs(d['total'] - energy_sum) > 1e-8 or abs(energy_sum - 1) > 1e-8:
            fail.append('回归: 无阻尼初始总电磁能不守恒')
        if abs(d['textbookHigh'] - 2.652623e7) / 2.652623e7 > .001 or abs(d['textbookLow'] - 1.768388e6) / 1.768388e6 > .001:
            fail.append('回归: 教材例题频率端点数值错误')

        page.click('#lcQuarter')
        page.wait_for_timeout(40)
        d = data()
        if abs(d['q']) > .02 or abs(abs(d['i']) - 1) > .02 or d['electric'] > .01 or abs(d['magnetic'] - 1) > .02:
            fail.append('回归: T/4 时 q=0、|i|最大或能量条不同步')
        if abs(d['phase'] - .25) > .01:
            fail.append('回归: T/4 按钮相位标记错误')
        page.click('#lcHalf')
        page.wait_for_timeout(40)
        d = data()
        if abs(d['q'] + 1) > .02 or abs(d['i']) > .02 or abs(d['electric'] - 1) > .02 or d['magnetic'] > .01:
            fail.append('回归: T/2 时反向电荷最大、电流为零不同步')

        page.click('[data-lcpreset="exmin"]')
        page.wait_for_timeout(30)
        dmin = data()
        txt_min = page.evaluate("document.getElementById('readout').textContent")
        page.click('[data-lcpreset="exmax"]')
        page.wait_for_timeout(30)
        dmax = data()
        txt_max = page.evaluate("document.getElementById('readout').textContent")
        if '26.5 MHz' not in txt_min or '26.53 MHz' in txt_min or '1.77 MHz' not in txt_max:
            fail.append('回归: MHz/kHz 频率读数没有统一为三位有效数字')
        if abs(dmin['f'] / dmax['f'] - 15) > .01:
            fail.append('回归: 教材例题电容 1.2/270 pF 的频率比不是 15')
        if abs(dmax['T'] / dmin['T'] - 15) > .01:
            fail.append('回归: 教材例题周期比不是 15')

        page.click('#lcReset')
        setv('lcL', 100)
        d = data()
        if abs(d['periodRatio'] - math.sqrt(100 / 30)) > .01:
            fail.append('回归: 调 L 后动画周期比例未按根号 L 变化')
        setv('lcC', 270)
        d = data()
        if abs(d['periodRatio'] - math.sqrt((100 * 270) / (30 * 120))) > .01:
            fail.append('回归: 调 L、C 后动画周期比例未按根号 LC 变化')

        page.click('#lcReset')
        page.wait_for_timeout(40)
        setv('lcD', .12)
        page.wait_for_timeout(500)
        d = data()
        if not (0 < d['total'] < .999):
            fail.append('回归: 阻尼模式下总电磁能没有随时间下降')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        for need in ['q/Q0', 'i/Im', '周期 T', '频率 f']:
            if need not in txt:
                fail.append(f'回归: 实验台读数缺少“{need}”')
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: electromagnetic-oscillation 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'electromagnetic-oscillation 实验台回归检查执行失败: {e}')
    return fail


def em_spectrum_checks(page):
    """em-spectrum 的谱序、教材数值、c=λf 换算和波段卡回归检查。"""
    fail = []

    def data():
        return page.evaluate('emSpectrumData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    def set_select(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('change',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: em-spectrum 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: em-spectrum 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: em-spectrum 移动端 SVG 字号规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线', 'c = λf', 'λ &gt; 1 mm', '400～760 nm', '5～370 nm', '所有物体都发射红外线', '热物体的红外辐射比冷物体强', '微波衍射不明显、方向性好', '适量的紫外线', '过强则会伤害眼睛和皮肤', '穿透本领很强', '波长最短、能量很高', '太阳辐射最强范围', '精确的 E = hf 关系属于后面量子部分', '波段边界会有交叠']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        scene_src = (ROOT / 'topics/em-spectrum/scene.js').read_text(encoding='utf-8')
        if "T(xv(100),ybase+22,'紫外侧','tiny')" not in scene_src or "T(xv(1000),ybase+22,'红外侧','tiny')" not in scene_src:
            fail.append('回归: 太阳辐射图红外侧/紫外侧方向标反')
        if "labs=['无线电波','红外线','可见光','紫外线','X射线','γ射线']" not in scene_src:
            fail.append('回归: 能量递变图未分开六个波段')
        if "la:'end'" not in scene_src:
            fail.append('回归: 能量递变图横轴标签缺少右对齐防裁切')
        s2 = page.evaluate('stateAt(BEATS[1].t1-.02).S')
        if s2.get('spec2', {}).get('type') != 'spSpectrum':
            fail.append('回归: 第2步完整电磁波谱缺失')
        s13 = page.evaluate('stateAt(BEATS[12].t1-.02).S')
        if s13.get('spec13', {}).get('orderText') is not False:
            fail.append('回归: 末步谱序文字仍与总结表标题重叠')
        rows13 = ' '.join(' '.join(str(x) for x in r) for r in s13.get('sum13', {}).get('rows', []))
        for need in ['无线电波', '红外线', '可见光', '紫外线', 'X射线/γ射线', '通信、广播、雷达、射电天文', '注意防护']:
            if need not in rows13:
                fail.append(f'回归: 末步总结表缺少“{need}”')

        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        rtab = s5.get('rtab5', {})
        rows5 = rtab.get('rows', [])
        cols5 = rtab.get('cols', [])
        if rows5 and cols5:
            widths = [c / sum(cols5) * rtab.get('w', 0) for c in cols5]
            def est_width(text, size):
                units = 0
                for ch in str(text):
                    if ch.isspace():
                        units += .32
                    elif ord(ch) < 128:
                        units += .58
                    else:
                        units += 1
                return units * size
            overflow = []
            for ri, row in enumerate(rows5):
                for ci, cell in enumerate(row):
                    if ci >= len(widths):
                        continue
                    lines = cell if isinstance(cell, list) else [cell]
                    size = 14 if ri == 0 else (13 if ci == 0 else 12)
                    for part in lines:
                        if est_width(part, size) > widths[ci] - 10:
                            overflow.append(f'{ri},{ci}:{part}')
            if overflow:
                fail.append('回归: 第5步无线电波表格文字仍可能溢出列宽: ' + overflow[0])
        if not rows5 or not isinstance(rows5[-1][0], list) or not isinstance(rows5[-1][-1], list):
            fail.append('回归: 第5步无线电波表格长单元格未分行')
        if 'spHead(tx-42,ty-36,0,SP_RED,6)' not in scene_src or 'spHead(tx-42,ty-36,Math.PI' in scene_src:
            fail.append('回归: 红外体温计箭头方向未固定为人体指向体温计')
        if '-6.432' not in scene_src or '400～370 nm 附近按可见光/紫外线边界过渡处理' not in scene_src:
            fail.append('回归: 紫外线 370～400 nm 过渡区未在谱图中标出')
        s12 = page.evaluate('stateAt(BEATS[11].t1-.02).S')
        eye_arrow = s12.get('eye12c', {})
        if eye_arrow.get('x1', 0) <= 275 or eye_arrow.get('x2', 999) >= 400:
            fail.append('回归: 第12步连接箭头仍压入左右卡片')
        for need in ['不要手动输入数值或拖动滑块；只点击波段按钮', '在波长输入框输入 10，单位选 m', '改在频率输入框输入 1，单位选 GHz', '不要手动输入数值或拖动滑块；只切换波段卡']:
            if need not in html:
                fail.append(f'回归: 任务卡措辞缺少“{need}”')
    except Exception as e:
        fail.append(f'em-spectrum 导览回归检查执行失败: {e}')

    try:
        page.click('[data-spmode="visible"]')
        page.wait_for_timeout(30)
        d = data()
        if abs(d['lambda'] - 600e-9) / 600e-9 > 1e-9 or abs(d['freq'] - 5e14) / 5e14 > 1e-9:
            fail.append('回归: 默认 600 nm 与 5×10¹⁴ Hz 换算错误')
        if abs(d['product'] - 3e8) > 1e-2 or d['classKey'] != 'visible':
            fail.append('回归: 默认 c=λf 乘积或可见光定位错误')
        if page.evaluate("document.getElementById('spLamUnit').selectedOptions[0]?.textContent") != 'nm':
            fail.append('回归: 默认波长单位下拉框未正确显示 nm')
        if d['order'] != ['无线电波', '红外线', '可见光', '紫外线', 'X射线', 'γ射线']:
            fail.append('回归: 实验台六波段顺序错误')
        if d['visibleRangeNm'] != [400, 760] or d['uvRangeNm'] != [5, 370]:
            fail.append('回归: 可见光或紫外线教材数值错误')
        if not d['allObjectsEmitIR'] or not d['hotterStrongerIR'] or not d['gammaShortest'] or not d['boundariesOverlap']:
            fail.append('回归: 教材特性或边界交叠标记缺失')
        if abs(d.get('trendPos', -1) - (4 - d['logLambda']) / 17) > 1e-9:
            fail.append('回归: 实验台定性趋势填充方向仍与“左长波、右短波”相反')

        boundary_cases = [
            ('0.001', '1', '无线电波/红外线边界附近'),
            ('0.000000001', '760', '红外线/可见光边界附近'),
            ('0.000000001', '400', '可见光/紫外线边界附近'),
            ('0.000000001', '370', '可见光/紫外线边界附近'),
        ]
        for unit, val, expected in boundary_cases:
            set_select('spLamUnit', unit)
            setv('spLamVal', val)
            d = data()
            if not d.get('boundary') or expected not in d.get('className', ''):
                fail.append(f'回归: {val}×{unit} m 精确端点未归类为“{expected}”')
        set_select('spLamUnit', '0.000000001')
        setv('spLamVal', '600')
        d = data()
        if not d.get('exact') or d.get('boundary'):
            fail.append('回归: 600 nm 可见光内部被误标为边界')

        set_select('spLamUnit', '1')
        setv('spLamVal', '1')
        d = data()
        if abs(d['lambda'] - 1) > 1e-12 or abs(d['freq'] - 3e8) / 3e8 > 1e-9 or d['classKey'] != 'radio':
            fail.append('回归: 输入 1 m 后频率或无线电波定位错误')
        set_select('spLamUnit', '0.000000001')
        setv('spLamVal', '600')
        d = data()
        if abs(d['lambda'] - 600e-9) / 600e-9 > 1e-9 or d['classKey'] != 'visible':
            fail.append('回归: 输入 600 nm 后可见光定位错误')
        set_select('spFreqUnit', '1000000000000')
        setv('spFreqVal', '500')
        d = data()
        if abs(d['lambda'] - 600e-9) / 600e-9 > 1e-9 or abs(d['freq'] - 5e14) / 5e14 > 1e-9:
            fail.append('回归: 输入 500 THz 后反算波长错误')
        set_select('spLamUnit', '1')
        setv('spLamVal', '10')
        d = data()
        if abs(d['freq'] - 3e7) / 3e7 > 1e-9:
            fail.append('回归: 任务卡 10 m 示例没有换算成 30 MHz')
        set_select('spFreqUnit', '1000000000')
        setv('spFreqVal', '1')
        d = data()
        if abs(d['lambda'] - .3) / .3 > 1e-9:
            fail.append('回归: 任务卡 1 GHz 示例没有反算成 0.3 m')

        page.click('[data-spmode="radio"]')
        page.wait_for_timeout(35)
        panel = page.locator('#spPanel').inner_text()
        for need in ['长波', '30 000～3 000 m', '中波', '地波和天波；广播、导航', '中短波', '短波', '调幅（AM）广播、导航', '米波 VHF', '分米波 UHF', '厘米波', '毫米波', '30 000～300 000 MHz；直线；电视、雷达、移动通信、导航、射电天文']:
            if need not in panel:
                fail.append(f'回归: 无线电波完整细分卡缺少“{need}”')
        page.click('[data-spmode="ir"]')
        page.wait_for_timeout(25)
        if '所有物体都发射红外线' not in page.locator('#spPanel').inner_text() or '热物体的红外辐射比冷物体强' not in page.locator('#spPanel').inner_text():
            fail.append('回归: 红外线特性卡缺少教材核心事实')
        page.click('[data-spmode="visible"]')
        page.wait_for_timeout(25)
        if '760～630 nm' not in page.locator('#spPanel').inner_text() or '430～400 nm' not in page.locator('#spPanel').inner_text():
            fail.append('回归: 可见光色光波长表缺失')
        vals = []
        for mode in ['uv', 'xray', 'gamma']:
            page.click(f'[data-spmode="{mode}"]')
            page.wait_for_timeout(20)
            vals.append(data())
        if not (vals[0]['lambda'] > vals[1]['lambda'] > vals[2]['lambda'] and vals[0]['freq'] < vals[1]['freq'] < vals[2]['freq']):
            fail.append('回归: 紫外线→X射线→γ射线的波长频率递变错误')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent+document.getElementById('spPanel').textContent")
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: em-spectrum 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'em-spectrum 实验台回归检查执行失败: {e}')
    return fail


def sensors_checks(page):
    """sensors 的教材事实、特性方向、导览对象和光控灯定量边界回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('sensorsData()')

    def set_range(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 16:
            fail.append('回归: sensors 导览不是 16 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: sensors 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: sensors 移动端 SVG 字号规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['敏感元件', '转换元件', '光照越强，电阻越小', '金属热电阻', '热敏电阻', '电阻应变片', '电容式位移传感器', '霍尔电压', '传感器不是只测量，还能控制', 'R1 = 10 kΩ', '0.2 lx/75 kΩ', '1.0 lx/20 kΩ', '真实三极管导通不是理想阶跃']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        s6 = state(5)
        if s6.get('curve6', {}).get('type') != 'snCurve' or s6.get('curve6', {}).get('kind') != 'photo':
            fail.append('回归: 第6步光敏电阻特性曲线缺失')
        s7 = state(6)
        if s7.get('curve7', {}).get('kind') != 'temp':
            fail.append('回归: 第7步温度特性对比曲线缺失')
        rows7 = ' '.join(' '.join(r) for r in s7.get('cmp7', {}).get('rows', []))
        if '增大，近似线性' not in rows7 or '减小，明显非线性' not in rows7:
            fail.append('回归: 金属热电阻/热敏电阻温度方向写反或缺失')
        s8 = state(7)
        if s8.get('beam8', {}).get('type') != 'snBeam':
            fail.append('回归: 第8步应变片测力图缺失')
        s10 = state(9)
        if s10.get('hall10', {}).get('type') != 'snHall' or s10.get('hc10', {}).get('kind') != 'hall':
            fail.append('回归: 第10步霍尔元件或 UH-B 图缺失')
        s13 = state(12)
        if s13.get('ctrl13', {}).get('type') != 'snLightCtrl':
            fail.append('回归: 第13步光控开关电路缺失')

        # 第8步应变梁几何：力箭头必须接触自由端上表面，应变片必须贴上/下表面。
        page.evaluate('seek(BEATS[7].t1-.02,false);0')
        page.wait_for_timeout(60)
        beam_geom = page.evaluate("""(()=>{
            const root=document.getElementById('dyn');
            const q=n=>root.querySelector(`[data-sngeom="${n}"]`);
            const beam=q('beam-centerline'),force=q('force-arrow'),top=q('strain-top'),bot=q('strain-bottom');
            if(!beam||!force||!top||!bot)return{missing:true};
            const yAtX=(path,x)=>{
                const L=path.getTotalLength();let best=null;
                for(let i=0;i<=300;i++){const p=path.getPointAtLength(L*i/300);if(!best||Math.abs(p.x-x)<Math.abs(best.x-x))best=p}
                return best;
            };
            const p0=beam.getPointAtLength(0),sw=parseFloat(beam.getAttribute('stroke-width'));
            const cx=+top.getAttribute('x')+(+top.getAttribute('width'))/2,pc=yAtX(beam,cx);
            return{
                forceDx:Math.abs(+force.getAttribute('x2')-p0.x),
                forceDy:Math.abs(+force.getAttribute('y2')-(p0.y-sw/2)),
                topGap:(pc.y-sw/2)-(+top.getAttribute('y')+(+top.getAttribute('height'))),
                bottomGap:(+bot.getAttribute('y'))-(pc.y+sw/2)
            };
        })()""")
        if beam_geom.get('missing'):
            fail.append('回归: 第8步应变梁几何标记缺失')
        elif beam_geom['forceDx'] > 1 or beam_geom['forceDy'] > 1.5:
            fail.append('回归: 第8步力箭头仍未接触应变梁自由端上表面')
        elif abs(beam_geom['topGap']) > 1.5 or abs(beam_geom['bottomGap']) > 1.5:
            fail.append('回归: 第8步上下应变片未贴附在梁表面')

        # 第13步光控电路几何：分压节点到三极管基极不能断，LED 上引线不能断。
        page.evaluate('seek(BEATS[12].t1-.02,false);0')
        page.wait_for_timeout(60)
        ctrl_geom = page.evaluate(r"""(()=>{
            const root=document.getElementById('dyn');
            const q=n=>root.querySelector(`[data-sngeom="${n}"]`);
            const bw=q('base-wire'),bt=q('base-transistor'),lead=q('led-upper-lead'),sym=q('led-symbol');
            if(!bw||!bt||!lead||!sym)return{missing:true};
            const nums=(sym.getAttribute('d').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
            return{
                baseDx:Math.abs((+bw.getAttribute('x2'))-(+bt.getAttribute('x1'))),
                baseDy:Math.abs((+bw.getAttribute('y2'))-(+bt.getAttribute('y1'))),
                ledDy:Math.abs((+lead.getAttribute('y2'))-nums[1]),
                ledDx:Math.abs((+lead.getAttribute('x2'))-((nums[0]+nums[2])/2))
            };
        })()""")
        if ctrl_geom.get('missing'):
            fail.append('回归: 第13步光控电路几何标记缺失')
        elif ctrl_geom['baseDx'] > .6 or ctrl_geom['baseDy'] > .6:
            fail.append('回归: 第13步基极控制导线断开')
        elif ctrl_geom['ledDy'] > .6 or ctrl_geom['ledDx'] > .6:
            fail.append('回归: 第13步 LED 上端引线断开')
        page.evaluate('seek(BEATS[9].t1-.02,false);0')
        page.wait_for_timeout(40)
        if '<sub>H</sub>' not in page.evaluate("document.getElementById('captext').innerHTML"):
            fail.append('回归: 导览文字中的 U_H 未渲染为真正下标')
        s15 = state(14)
        rows15 = ' '.join(' '.join(r) for r in s15.get('tbl15', {}).get('rows', []))
        for need in ['光敏电阻', '光照强弱', '热敏/金属热电阻', '电阻应变片', '电容式位移传感器', '霍尔元件', '霍尔电压']:
            if need not in rows15:
                fail.append(f'回归: 总结表缺少“{need}”')
        scene_src = (ROOT / 'topics/sensors/scene.js').read_text(encoding='utf-8')
        if '光照越强，电阻越小' not in scene_src or '金属热电阻的阻值近似线性增大' not in scene_src or '热敏电阻的阻值明显、非线性地减小' not in scene_src:
            fail.append('回归: scene.js 特性方向关键句缺失')
        if 'y+48*bend*(1-q)*(1-q)' not in scene_src:
            fail.append('回归: 应变梁自由端/固定端弯曲方向不再是自由端大、固定端小')
        if 'Uᴴ' in scene_src or 'Uᵦ' in scene_src or 'baseline-shift="sub"' not in scene_src:
            fail.append('回归: 霍尔电压/基极电压仍使用上标 Unicode 或缺少真正下标排版')
        if '负温度系数热敏电阻' not in scene_src or '不代表实际阻值相同' not in scene_src:
            fail.append('回归: 负温度系数限定或 25℃ 归一化交点提示缺失')
    except Exception as e:
        fail.append(f'sensors 导览回归检查执行失败: {e}')

    try:
        d = data()
        if not d['photoDirection'] or not d['ntcDirection'] or not d['metalDirection']:
            fail.append('回归: 实验台三条特性曲线方向之一错误')
        if d['controlModel'] != {'supply': 3, 'threshold': 2, 'formula': 'U=3*RG/(R1+RG)'}:
            fail.append('回归: 光控灯控制模型参数错误')

        for lx, want in [(0.2, 75), (0.4, 40), (0.6, 28), (0.8, 23), (1.0, 20), (1.2, 18)]:
            set_range('snLight', str(lx))
            d = data()
            if abs(d['photoR'] - want) > .01:
                fail.append(f'回归: 照度 {lx} lx 时光敏电阻不是教材值 {want} kΩ')
        set_range('snLight', '0.5')
        d = data()
        if abs(d['photoR'] - 34) > .01:
            fail.append('回归: 0.5 lx 插值中点不是 34 kΩ')

        page.click('[data-snmode="temp"]')
        page.wait_for_timeout(30)
        set_range('snTemp', '25')
        temp_txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent+document.getElementById('snPanel').textContent")
        if '1.000' in temp_txt or '负温度系数热敏电阻' not in temp_txt or '不代表实际阻值相同' not in temp_txt:
            fail.append('回归: 温度实验台有效数字、负温度系数限定或归一化交点提示缺失')

        page.click('[data-snmode="light"]')
        page.wait_for_timeout(30)
        led_geom = page.evaluate(r"""(()=>{
            const root=document.getElementById('xscene');
            const lead=root.querySelector('[data-sngeom="led-upper-lead"]'),sym=root.querySelector('[data-sngeom="led-symbol"]');
            if(!lead||!sym)return{missing:true};
            const nums=(sym.getAttribute('d').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
            return{dy:Math.abs((+lead.getAttribute('y2'))-nums[1]),dx:Math.abs((+lead.getAttribute('x2'))-((nums[0]+nums[2])/2))};
        })()""")
        if led_geom.get('missing'):
            fail.append('回归: 光控实验台 LED 几何标记缺失')
        elif led_geom['dy'] > .6 or led_geom['dx'] > .6:
            fail.append('回归: 光控实验台 LED 上端引线断开')
        set_range('snR1', '10')
        set_range('snLight', '1')
        d = data()
        if abs(d['controlVoltage'] - 2) > .001 or not d['lampOn']:
            fail.append('回归: R1=10 kΩ、1.0 lx 时未达到 2 V 启动边界')
        set_range('snR1', '20')
        set_range('snLight', '0.4')
        d = data()
        if abs(d['controlVoltage'] - 2) > .001 or not d['lampOn']:
            fail.append('回归: R1=20 kΩ、0.4 lx 时未达到 2 V 启动边界')
        set_range('snR1', '40')
        for lx in ['0.2', '1.2']:
            set_range('snLight', lx)
            d = data()
            if d['lampOn']:
                fail.append(f'回归: R1=40 kΩ 时在教材数据范围 {lx} lx 不应启动')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent+document.getElementById('snPanel').textContent")
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: sensors 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'sensors 实验台回归检查执行失败: {e}')
    return fail


def molecular_energy_checks(page):
    """molecular-energy 的温度标志、Ep-r 符号、做功方向和内能边界回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 14:
            fail.append('回归: molecular-energy 导览不是 14 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: molecular-energy 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: molecular-energy 移动端适配规则缺失')
        if page.evaluate('document.documentElement.innerHTML.includes("#xsvg text.ts{font-size")'):
            fail.append('回归: molecular-energy 移动端仍在 SVG 内额外放大实验台字号')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['温度是分子热运动平均动能的标志', '同一温度下，不同物质分子的平均动能相同', '单个分子“有温度”', 'r₀ 处势能最小且为负', '不能说物体“含有热量”', '整体机械运动对内能没有贡献', '势能零点人为选取', '平均动能直接对应的是均方速率', '合力表现为斥力', '合力表现为引力']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        for idx, key in [(6, 'min7'), (8, 'curve9')]:
            st = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            q = st.get(key, {})
            if not (q.get('forceAt08', 0) > 0 and q.get('forceAt16', 0) < 0):
                fail.append(f'回归: 第{idx + 1}步力曲线正负号错误')
            if not (abs(q.get('epMin', 0) + 1) < 1e-9 and q.get('epAt15', 0) < 0 and q.get('minY', 0) > q.get('zeroY', 999) and q.get('zeroCrossX', 999) < q.get('minX', 0)):
                fail.append(f'回归: 第{idx + 1}步 Ep-r 曲线最低点、负号或零线交叉位置错误')
            if not (q.get('frameTop', 999) < q.get('zeroY', 0) < q.get('frameBottom', 0) and q.get('frameTop', 999) < q.get('minY', 0) < q.get('frameBottom', 0) and q.get('minLabelY', 999) <= q.get('frameBottom', 0) and q.get('r0LabelY', 999) <= q.get('frameBottom', 0) and q.get('epAxisBottom', 999) <= q.get('frameBottom', 0)):
                fail.append(f'回归: 第{idx + 1}步 Ep 图标签或坐标轴超出图框')
        cap6 = page.evaluate('BEATS[5].cap')
        cap8 = page.evaluate('BEATS[7].cap')
        if '分子力做正功，分子势能减小' not in cap6 or '分子力做负功，分子势能增大' not in cap8:
            fail.append('回归: 靠近过程中引力/斥力做功正负表述错误')
        scene_src = (ROOT / 'topics/molecular-energy/scene.js').read_text(encoding='utf-8')
        if 'Ep 曲线在 r₀ 左侧穿过零线' not in scene_src or '势能零点左侧会有交叉' in scene_src:
            fail.append('回归: 势能零线交叉表述退回歧义写法')
    except Exception as e:
        fail.append(f'molecular-energy 导览回归检查执行失败: {e}')

    try:
        d = page.evaluate('molecularEnergyData()')
        p = d['potential']
        if not (p['minAtR0'] and p['minNegative'] and p['zeroAtInfinityLimit']):
            fail.append('回归: 实验台势能曲线不满足 r₀ 最小、负值、无穷远为零')
        if not (p['epAt08'] > 0 and p['epAt16'] < 0 and p['forceAt08'] > 0 and abs(p['forceAt1']) < 1e-10 and p['forceAt16'] < 0):
            fail.append('回归: 实验台力/势能数值符号错误')
        if not (p['workNearFrom16'] == 'positive' and p['workNearFrom08'] == 'negative' and p['workOutFrom16'] == 'negative'):
            fail.append('回归: 实验台做功正负方向错误')
        cross = p['crossing']
        for name, positive in [('outward', True), ('inward', False)]:
            c = cross[name]
            if not c['crossed'] or abs(c['w'] + c['du']) > 1e-9 or c['netPositive'] != positive or c['netNegative'] == positive:
                fail.append('回归: 跨 r₀ 路径净功没有按 W=-ΔEp 计算')
            if '做正功' not in c['detail'] or '做负功' not in c['detail']:
                fail.append('回归: 跨 r₀ 路径缺少先正后负的分段提示')

        setv('meR', '1.4')
        setv('meR', '1.35')
        setv('meR', '1.6')
        d = page.evaluate('molecularEnergyData()')
        seg = d['potential']['segment']
        if '分子力做负功' not in readout() or '势能净增大' not in readout() or not (seg['w'] < 0 and seg['du'] > 0):
            fail.append('回归: r>r₀ 远离时未按净功显示负功和势能增大')
        setv('meR', '1.2')
        d = page.evaluate('molecularEnergyData()')
        seg = d['potential']['segment']
        if '分子力做正功' not in readout() or '势能净减小' not in readout() or not (seg['w'] > 0 and seg['du'] < 0):
            fail.append('回归: r>r₀ 靠近时未按净功显示正功和势能减小')

        setv('meR', '0.96')
        page.click('[data-memove="1"]')
        page.wait_for_timeout(40)
        d = page.evaluate('molecularEnergyData()')
        seg = d['potential']['segment']
        if not seg['crossed'] or not (seg['w'] > 0 and seg['du'] < 0) or '跨 r₀' not in readout() or '先做正功后做负功' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 实际操作跨 r₀ 时未切换为区间净功提示')

        setv('meR', '0.92')
        setv('meR', '0.96')
        setv('meR', '0.88')
        d = page.evaluate('molecularEnergyData()')
        seg = d['potential']['segment']
        if seg['crossed'] or '合力表现为斥力' not in readout() or '分子力做负功' not in readout() or not (seg['w'] < 0 and seg['du'] > 0):
            fail.append('回归: r<r₀ 继续靠近时未显示合力表现为斥力和负功')

        setv('meR', '1.0')
        bad_boxes = page.evaluate("""(()=>{
            const R={l:28,t:64,r:266,b:397};
            return [...document.querySelectorAll('#xscene text')].map(el=>{
                const b=el.getBBox();
                return {text:el.textContent,x:b.x,y:b.y,w:b.width,h:b.height};
            }).filter(q=>q.x<R.r&&q.x+q.w>R.l&&q.y<R.b&&q.y+q.h>R.t&&(q.x<R.l-.5||q.x+q.w>R.r+.5||q.y<R.t-.5||q.y+q.h>R.b+.5));
        })()""")
        if bad_boxes:
            fail.append('回归: r/r₀=1.00 时左侧文字溢出面板: ' + '、'.join(q['text'] for q in bad_boxes[:3]))

        page.click('[data-memode="kinetic"]')
        page.wait_for_timeout(40)
        if page.evaluate("getComputedStyle(document.getElementById('meMoveBtns')).display") != 'none':
            fail.append('回归: 非势能模式仍显示靠近/远离按钮')
        d = page.evaluate('molecularEnergyData()')
        if not (d['kinetic']['equalAverageKinetic'] and abs(d['kinetic']['speedRatio'] - 4) < .01 and d['kinetic']['hMean'] > d['kinetic']['oMean'] and not d['kinetic']['singleMoleculeTemperature']):
            fail.append('回归: 同温氢氧平均动能/平均速率比较错误')
        arrow_ratio = page.evaluate("""(()=>{
            const h=document.querySelector('[data-speed-arrow="hydrogen"]'),o=document.querySelector('[data-speed-arrow="oxygen"]');
            return h&&o?(+h.dataset.arrowLen)/(+o.dataset.arrowLen):0;
        })()""")
        if abs(arrow_ratio - 4) > .001:
            fail.append('回归: 氢氧平均速率箭头不是真实 4:1')
        if 'H₂ : O₂ ≈ 4 : 1' not in readout() or '没有温度' not in readout() or '均方速率' not in page.evaluate("document.getElementById('mePanel').innerText"):
            fail.append('回归: 温度与分子动能读数缺少速率比、单个分子边界或均方速率说明')

        page.click('[data-memode="internal"]')
        setv('meSpeed', '30')
        d = page.evaluate('molecularEnergyData()')
        txt = readout()
        if d['internal']['mechanicalSpeedContributes'] or '对内能贡献' not in txt or '0' not in txt:
            fail.append('回归: 整体速度被错误计入内能')
        if not d['internal']['volumeAffectsPotential'] or d['internal']['universalMonotonicVolumeRule']:
            fail.append('回归: 体积影响分子势能的教材边界错误')
        if '物体具有内能' not in txt or '分子势能会改变' not in txt:
            fail.append('回归: 内能构成读数缺失')
    except Exception as e:
        fail.append(f'molecular-energy 实验台回归检查执行失败: {e}')
    return fail


def molecular_theory_checks(page):
    """molecular-theory 的布朗运动边界、分子力方向和油膜法数值回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 16:
            fail.append('回归: molecular-theory 导览不是 16 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: molecular-theory 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: molecular-theory 移动端适配规则缺失')
        if page.evaluate('document.documentElement.innerHTML.includes("#xsvg text.ts{font-size")'):
            fail.append('回归: molecular-theory 移动端仍在 SVG 内额外放大实验台字号')
        body = page.evaluate('document.documentElement.innerHTML')
        for need in ['布朗运动不是分子运动', '引力与斥力同时存在', 'r<r₀ 时引力也在', '球形、紧密排列、单分子层', '不足半个舍去，多于半个算一个', '多数分子大小的数量级为 10⁻¹⁰ m']:
            if need not in body:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        scene_src = (ROOT / 'topics/molecular-theory/scene.js').read_text(encoding='utf-8')
        if 'Y=v=>y-v*h*.42' not in scene_src or 'vf=F=>F>=0?Math.log10(1+F)' not in scene_src:
            fail.append('回归: 导览 F-r 曲线零轴或压缩映射错误')
        if '布朗运动 = 悬浮微粒的永不停息无规则运动' not in body:
            fail.append('回归: 布朗运动定义关键句缺失')
        s6 = page.evaluate('stateAt(BEATS[5].t1-.02).S')
        brown_html = s6.get('brown6', {}).get('html', '')
        pts_match = re.search(r'<polyline points="([^"]+)"', brown_html)
        if not pts_match:
            fail.append('回归: 第6步布朗运动缺少位置连线')
        else:
            pts = [[float(v) for v in p.split(',')] for p in pts_match.group(1).split(' ')]
            xs = [p[0] for p in pts]
            dxs = [xs[i + 1] - xs[i] for i in range(len(xs) - 1)]
            signs = [1 if v > 1e-7 else -1 if v < -1e-7 else 0 for v in dxs]
            nonzero = [v for v in signs if v]
            changes = sum(1 for i in range(1, len(nonzero)) if nonzero[i] != nonzero[i - 1])
            if len(pts) < 8 or not nonzero or all(v > 0 for v in nonzero) or all(v < 0 for v in nonzero) or changes < 1:
                fail.append('回归: 第6步布朗运动位置连线仍是单向漂移模型')
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        pair_html = s10.get('pair10', {}).get('html', '')
        if pair_html.count('stroke="#059669"') < 4 or pair_html.count('stroke="#dc2626"') < 4 or pair_html.count('stroke="#7c3aed"') < 4:
            fail.append('回归: 第10步引力分量、斥力分量或合力箭头缺失')
        s11 = page.evaluate('stateAt(BEATS[10].t1-.02).S')
        if 'curve11' not in s11 or '横轴上方：斥力' not in s11['curve11'].get('html', ''):
            fail.append('回归: 第11步 F-r 曲线方向标注缺失')
        s16 = page.evaluate('stateAt(BEATS[15].t1-.02).S')
        if 'result16' not in s16 or '6.8×10⁻¹⁰ m' not in s16['result16'].get('html', ''):
            fail.append('回归: 第16步教材油膜法结果缺失')
    except Exception as e:
        fail.append(f'molecular-theory 导览回归检查执行失败: {e}')

    try:
        page.click('[data-mtmode="brown"]')
        page.wait_for_timeout(3200)
        d = page.evaluate('molecularData()')
        xs = d['brown'].get('xs', [])
        dxs = [xs[i + 1] - xs[i] for i in range(len(xs) - 1)]
        signs = [1 if v > 1e-7 else -1 if v < -1e-7 else 0 for v in dxs]
        nonzero = [v for v in signs if v]
        sign_changes = sum(1 for i in range(1, len(nonzero)) if nonzero[i] != nonzero[i - 1])
        monotonic = bool(nonzero) and (all(v > 0 for v in nonzero) or all(v < 0 for v in nonzero))
        times = d['brown'].get('sampleTimes', [])
        intervals = [times[i + 1] - times[i] for i in range(len(times) - 1)]
        if d['brown']['tracePoints'] < 5 or not d['brown']['smallStronger']:
            fail.append('回归: 布朗运动等时采样点不足，或小颗粒更强趋势错误')
        if monotonic or sign_changes < 1:
            fail.append('回归: 布朗运动轨迹 x 坐标存在持续单调漂移，不像二维无规则位置连线')
        if not (.3 <= d['brown'].get('sampleInterval', 0) <= .5) or len(intervals) < 4 or max(abs(v - d['brown']['sampleInterval']) for v in intervals) > 1e-6:
            fail.append('回归: 布朗运动不是按固定时间间隔采样')
        if page.evaluate("document.querySelectorAll('#xscene polyline').length") < 1:
            fail.append('回归: 布朗运动缺少折线轨迹')

        page.click('[data-mtmode="force"]')
        setv('mtDist', '0.8')
        d = page.evaluate('molecularData()')
        if not (d['force']['netAt08'] > 0 and d['force']['signAt08'] == 'repulsive' and d['force']['attractiveExistsAt08']):
            fail.append('回归: r<r₀ 时合力不是斥力或引力分量消失')
        if abs(d['force']['netAt1']) > 1e-12:
            fail.append('回归: forceParts(1) 没有真实计算为 0')
        att_metric = page.evaluate("Array.from(document.querySelectorAll('.metric')).map(m=>m.innerText).find(t=>t.includes('引力分量'))||''")
        if '引力分量' not in att_metric or '-' not in att_metric:
            fail.append('回归: 渲染出的引力分量没有按约定显示负号')
        if '斥力' not in readout():
            fail.append('回归: r=0.8r₀ 实验台读数未显示斥力')
        setv('mtDist', '1.6')
        d = page.evaluate('molecularData()')
        if not (d['force']['netAt16'] < 0 and d['force']['signAt16'] == 'attractive' and d['force']['bothDecrease']):
            fail.append('回归: r>r₀ 时合力不是引力，或分量随距离变化趋势错误')
        if '引力' not in readout():
            fail.append('回归: r=1.6r₀ 实验台读数未显示引力')

        page.click('[data-mtmode="oil"]')
        for id, value in [('mtConc', '1'), ('mtDrops', '58'), ('mtGrid', '250')]:
            setv(id, value)
        d = page.evaluate('molecularData()')
        if abs(d['oil']['volume'] - 1.724137931e-11) / 1.724137931e-11 > .001:
            fail.append('回归: 油膜法默认纯油酸体积错误')
        if abs(d['oil']['area'] - 2.5e-2) / 2.5e-2 > .001:
            fail.append('回归: 油膜法默认面积错误')
        if d['oil'].get('fixedGridCount') != 250:
            fail.append('回归: 固定油膜轮廓按半格规则不是 250 格')
        if abs(d['oil']['diameter'] - 6.896551724e-10) / 6.896551724e-10 > .001 or abs(d['oil']['textbookDiameter'] - 6.8e-10) / 6.8e-10 > .001:
            fail.append('回归: 油膜法默认直径或教材估算值错误')
        txt = readout()
        if '6.90×10⁻¹⁰ m' not in txt or '6.8×10⁻¹⁰ m' not in txt:
            fail.append('回归: 油膜法读数缺少未舍入值或教材估算值')
    except Exception as e:
        fail.append(f'molecular-theory 实验台回归检查执行失败: {e}')
    return fail


def molecular_speed_distribution_checks(page):
    """molecular-speed-distribution 的教材数据、升温曲线方向和压强实验台回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: molecular-speed-distribution 导览不是 12 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: molecular-speed-distribution 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: molecular-speed-distribution 移动端 SVG 字号规则缺失')
        body = page.evaluate('document.documentElement.innerHTML')
        for need in ['大量随机事件的整体往往会表现出一定的规律性', '中间多、两头少', '温度升高 = 分布和平均值改变，≠ 每个分子都变快', '曲线右移、峰值下降、变宽', '统计规律只对大量分子有意义', '器壁单位面积受到的压力，就是气体压强', '中学阶段不作要求', '600 m/s 以上由 16.6% 增至 29.3%', '先把温度调回 0 ℃，再调到 100 ℃']:
            if need not in body:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        s5 = page.evaluate('stateAt(BEATS[4].t1-.02).S')
        table_html = s5.get('table5', {}).get('html', '')
        for need in ['21.4', '18.6', '300～400 m/s', '400～500 m/s', '0.7% 在 100 m/s 以下']:
            if need not in table_html:
                fail.append(f'回归: 第5步氧气速率分布表缺少“{need}”')
        s7 = page.evaluate('stateAt(BEATS[6].t1-.02).S')
        c = s7.get('curve7', {})
        if not (c.get('xPeak100', 0) > c.get('xPeak0', 999) and c.get('width100', 0) > c.get('width0', 999) and c.get('height100', 999) < c.get('height0', 0) and c.get('yPeak100', 0) > c.get('yPeak0', 999)):
            fail.append('回归: 升温分布曲线未右移、未变宽或峰值未下降')
        if abs(c.get('peakHeightRatio', 0) - (273 / 373) ** .5) > .01:
            fail.append('回归: 归一化麦克斯韦曲线 100/0 ℃峰值高度比不是约 0.856')
        if abs(c.get('areaRatio', 0) - 1) > .005:
            fail.append('回归: 归一化麦克斯韦曲线 100/0 ℃面积比偏离 1')
        width_ratio = c.get('width100', 0) / max(c.get('width0', 1), 1)
        if abs(width_ratio - (373 / 273) ** .5) > .025:
            fail.append('回归: 麦克斯韦曲线半峰宽未按温度平方根关系真实变宽')
        s9 = page.evaluate('stateAt(BEATS[8].t1-.02).S')
        impact = s9.get('impact9', {})
        if abs(impact.get('contactGap', 999)) > .001 or abs(impact.get('moleculeRight', 0) - impact.get('wallLeft', 999)) > .001:
            fail.append('回归: 第9步正碰分子右边缘未真正接触器壁')
        s10 = page.evaluate('stateAt(BEATS[9].t1-.02).S')
        beans = s10.get('beans10', {})
        if abs(beans.get('singleContactGap', 999)) > .001 or abs(beans.get('manyContactGap', 999)) > .001:
            fail.append('回归: 第10步豆粒未落到秤盘表面')
    except Exception as e:
        fail.append(f'molecular-speed-distribution 导览回归检查执行失败: {e}')

    try:
        d = page.evaluate('molecularSpeedData()')
        want0 = [1.4, 8.1, 17.0, 21.4, 20.4, 15.1, 9.2, 4.5, 2.0, 0.9]
        want100 = [0.7, 5.4, 11.9, 17.4, 18.6, 16.7, 12.9, 7.9, 4.6, 3.9]
        if d['table0'] != want0 or d['table100'] != want100:
            fail.append('回归: 实验台教材氧气速率分布数据错误')
        if d['peakBin0'] != 3 or d['peakBin100'] != 4:
            fail.append('回归: 0/100 ℃峰值区间错误')
        if not (d['high600100'] > d['high6000'] and d['curve']['rightShift'] and d['curve']['peakLower'] and d['curve']['wider']):
            fail.append('回归: 实验台升温后高速比例、曲线右移或峰低变宽判断错误')
        if abs(d['curve']['peakHeightRatio'] - (273 / 373) ** .5) > .01 or abs(d['curve']['areaRatio'] - 1) > .005 or not d['curve']['overlap']:
            fail.append('回归: 实验台麦克斯韦曲线归一化、面积或重叠判断错误')
        width_ratio = d['curve']['width100'] / max(d['curve']['width0'], 1)
        if abs(width_ratio - (373 / 273) ** .5) > .025:
            fail.append('回归: 实验台曲线半峰宽不是按真实数值计算')
        scene_src = (ROOT / 'topics/molecular-speed-distribution/scene.js').read_text(encoding='utf-8')
        explorer_src = (ROOT / 'topics/molecular-speed-distribution/explorer.js').read_text(encoding='utf-8')
        if 'Math.min(940' in explorer_src or 'width0=170' in scene_src or 'wider:true' in explorer_src or 'overlap:true' in explorer_src:
            fail.append('回归: 抽样截尾或曲线半峰宽/重叠仍存在硬编码')
        if '平均动能/平均速率' in body:
            fail.append('回归: 页面仍并列使用平均动能/平均速率')
        if '平均撞壁法向速率（相对）' not in explorer_src:
            fail.append('回归: 撞壁法向速率读数命名缺失')

        page.click('[data-msdmode="sample"]')
        page.wait_for_timeout(60)
        d = page.evaluate('molecularSpeedData()')
        if d['sample']['n0'] != 24 or d['sample']['n100'] != 24 or not d['sample']['overlap']:
            fail.append('回归: 抽样辨析样本数量或分布重叠标记错误')
        if d['sample']['mean100'] <= d['sample']['mean0'] or d['sample']['lowIn100'] <= 0:
            fail.append('回归: 抽样结果未体现高温均值更大且仍有低速分子')
        if '无法预言' not in readout():
            fail.append('回归: 抽样辨析缺少单个分子无法预言读数')

        setv('msdDensity', '1')
        page.click('[data-msdmode="pressure"]')
        page.wait_for_timeout(1200)
        d = page.evaluate('molecularSpeedData()')
        if d['pressure']['moleculeCount'] != 30 or d['pressure']['impacts2s'] <= 0:
            fail.append('回归: 撞壁压强默认分子数或撞击动画异常')
        if not (d['pressure']['speedRatio100over0'] > 1 and abs(d['pressure']['density18over06'] - 3) < .001):
            fail.append('回归: 撞壁压强温度/数密度趋势参数错误')
        setv('msdDensity', '1.8')
        d = page.evaluate('molecularSpeedData()')
        if d['pressure']['moleculeCount'] != 54:
            fail.append('回归: 数密度 1.8× 时分子数未按比例增加')
        if '撞击' not in readout() and '撞壁' not in readout():
            fail.append('回归: 撞壁压强读数缺失')
        if '平均撞壁法向速率（相对）' not in readout():
            fail.append('回归: 撞壁压强读数未标明法向速率')
    except Exception as e:
        fail.append(f'molecular-speed-distribution 实验台回归检查执行失败: {e}')
    return fail


def em_field_waves_checks(page):
    """em-field-waves 的教材层次、方向关系、赫兹证据链和实验台逻辑回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('emFieldWavesData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: em-field-waves 导览不是 13 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: em-field-waves 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: em-field-waves 移动端 SVG 字号规则缺失')

        scene_src = (ROOT / 'topics/em-field-waves/scene.js').read_text(encoding='utf-8')
        if 'const na=it.arrows===true?(it.nArrows??3):0;' not in scene_src:
            fail.append('回归: 感应场环线又开始默认绘制绕向箭头')
        s4 = state(3)
        rows4 = ' '.join(' '.join(r) for r in s4.get('mf4tab', {}).get('rows', []))
        for need in ['B 恒定', '不产生新电场', 'B 均匀变化', '恒定电场 E', 'B 非均匀变化', '可能交替成波']:
            if need not in rows4:
                fail.append(f'回归: 第4步变化层次表缺少“{need}”')
        s6 = state(5)
        if s6.get('mf6chain', {}).get('type') != 'mfChain' or not (0 <= s6['mf6chain'].get('progress', -1) <= 1):
            fail.append('回归: 第6步交替激发链条缺失或进度异常')
        else:
            x0 = s6['mf6chain']['x']
            source_right = x0 - 64
            first_node_left = x0 - 26
            first_arrow_dx = (x0 - 31) - (x0 - 59)
            if first_node_left - source_right < 30 or first_arrow_dx <= 0:
                fail.append('回归: 第6步振源框与第一节点重叠或首箭头反向')
        s8 = state(7)
        if s8.get('mf8wave', {}).get('type') != 'mfWaveEB' or not s8['mf8wave'].get('vectorFracs'):
            fail.append('回归: 第8步 E/B/v 灵魂画面缺失')
        if s8.get('mf8wave', {}).get('len', 0) < 400 or s8.get('mf8wave', {}).get('amp', 0) < 40:
            fail.append('回归: 第8步波形尺寸异常')
        if s8.get('mf8wave', {}).get('legendY', 0) < 310:
            fail.append('回归: 第8步图例仍未移到波形下方安全区')
        s11scene = state(10)
        card11 = s11scene.get('mf11n2', {})
        if card11.get('h', 0) < 100 or len(card11.get('rows', [])) < 3:
            fail.append('回归: 第11步证据链卡片仍未拆行加高')
        s10 = state(9)
        if s10.get('mf10hz', {}).get('type') != 'mfHertz':
            fail.append('回归: 第10步赫兹装置缺失')
        s12 = state(11)
        rows12 = ' '.join(' '.join(r) for r in s12.get('mf12tab', {}).get('rows', []))
        if '由原子和分子构成' not in rows12 or '以电磁场为代表' not in rows12:
            fail.append('回归: 第12步物质两种形式表述缺失')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['变化的磁场产生电场', '变化的电场产生磁场', '闭合电路是否存在无关', '不需要任何介质', '真空中也能传播', 'E、B、传播方向三者两两垂直', '赫兹', '物质存在两种形式', '必修三已经初步接触', '高中常用理想化模型', '不表示同一地点的时间相位', '现行教材正文未把“均匀变化产生恒定场、非均匀变化产生变化场”列为原文表格']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        if '无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线' in html:
            fail.append('回归: 本节重新铺陈了必修三电磁波谱顺序')
    except Exception as e:
        fail.append(f'em-field-waves 导览回归检查执行失败: {e}')

    try:
        page.click('[data-mfsource="steady"]')
        page.wait_for_timeout(35)
        d = data()
        if d['producesE'] or d['formsWave'] or d['stopAt'] != '源头':
            fail.append('回归: 恒定磁场被错误画成可形成电磁波')
        page.click('[data-mfsource="linear"]')
        page.wait_for_timeout(35)
        d = data()
        if not d['producesE'] or d['firstChanging'] or d['continues'] or d['formsWave'] or d['stopAt'] != '第一层电场':
            fail.append('回归: 均匀变化只产生恒定电场、链条停止的逻辑错误')
        if abs(d.get('stopX', 0) - 306) > .1:
            fail.append('回归: 均匀变化停止标记不在 E₁ 与 B₁ 之间')
        page.click('[data-mfsource="periodic"]')
        page.wait_for_timeout(35)
        d = data()
        if not d['producesE'] or not d['firstChanging'] or not d['continues'] or not d['formsWave']:
            fail.append('回归: 周期性变化不能持续交替激发的逻辑错误')

        page.click('[data-mfmode="wave"]')
        page.click('#mfWavePlay')
        setv('mfPos', .25)
        setv('mfPhase', 0)
        d = data()
        if abs(d['waveValue'] - 1) > .001 or d['eDirection'] != 'E 向上' or d['bDirection'] != '垂直纸面向外':
            fail.append('回归: x/λ=0.25、相位0时 E/B 正方向错误')
        def dot(a, b):
            return sum(a[i] * b[i] for i in range(3))
        def cross(a, b):
            return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
        ev, bv, vv = d.get('eVec'), d.get('bVec'), d.get('vVec')
        if not (ev and bv and vv):
            fail.append('回归: E/B/v 数值向量缺失')
        else:
            cx = cross(ev, bv)
            if any(abs(x) > 1e-9 for x in [dot(ev, bv), dot(ev, vv), dot(bv, vv)]):
                fail.append('回归: E/B/v 数值向量不正交')
            if dot(cx, vv) <= 0 or abs(cx[1]) > 1e-9 or abs(cx[2]) > 1e-9:
                fail.append('回归: E×B 与传播方向不一致')
        txt = page.evaluate("document.getElementById('readout').innerText")
        if 'E ⟂ v' not in txt or 'B ⟂ v' not in txt or 'E ⟂ B' not in txt:
            fail.append('回归: 实验台缺少三者垂直读数')
        setv('mfPos', .75)
        d = data()
        if abs(d['waveValue'] + 1) > .001 or d['eDirection'] != 'E 向下' or d['bDirection'] != '垂直纸面向内':
            fail.append('回归: x/λ=0.75、相位0时 E/B 反方向错误')
        tasks_html = page.evaluate('document.documentElement.innerHTML')
        if '先点击暂停再点击重置' not in tasks_html or '若已暂停再按播放' not in tasks_html:
            fail.append('回归: 任务卡仍未消除自动播放冲突')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        for need in ['红色：电场 E', '蓝色：磁场 B', '传播方向', '同相']:
            if need not in txt:
                fail.append(f'回归: E/B/v 实验台缺少“{need}”')
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: em-field-waves 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'em-field-waves 实验台回归检查执行失败: {e}')
    return fail


def radio_transmission_checks(page):
    """radio-transmission 的教材事实、AM/FM 波形性质、调谐定量关系和文字压盖回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('radioTransmissionData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 16:
            fail.append('回归: radio-transmission 导览不是 16 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: radio-transmission 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: radio-transmission 移动端 SVG 字号规则缺失')
        scene_src = (ROOT / 'topics/radio-transmission/scene.js').read_text(encoding='utf-8')
        explorer_src = (ROOT / 'topics/radio-transmission/explorer.js').read_text(encoding='utf-8')
        if 'rtPoly([[x,YT],[Rx,YT],[Rx,YB]' in scene_src or 's+=poly([[x,YT],[Rx,YT],[Rx,YB]' in explorer_src:
            fail.append('回归: 调谐回路出现穿过电感和电容的直通导线')
        if 'rtLine(Lx,cy-10*sc' not in scene_src or 'line(Lx,y-9*sc,Lx,YT' not in explorer_src:
            fail.append('回归: 调谐回路可变电容未断开串联接入')

        s7 = state(6)
        if s7.get('rt7am', {}).get('kind') != 'am' or s7.get('rt7sig', {}).get('kind') != 'signal' or s7.get('rt7car', {}).get('kind') != 'carrier':
            fail.append('回归: 第7步载波、信号、调幅波三波形不完整')
        rows7 = ' '.join((s7.get('rt7mark', {}).get('rows', []) + s7.get('rt7mark2', {}).get('rows', [])))
        if '幅度在变' not in rows7 or '频率没变' not in rows7:
            fail.append('回归: 第7步调幅“幅度变、频率不变”辨析缺失')
        s9 = state(8)
        if s9.get('rt9fm', {}).get('kind') != 'fm':
            fail.append('回归: 第9步缺少调频波灵魂画面')
        rows9 = ' '.join((s9.get('rt9cards', {}).get('rows', []) + s9.get('rt9cards2', {}).get('rows', [])))
        if '振幅不变' not in rows9 or '频率在变' not in rows9:
            fail.append('回归: 第9步调频“频率变、振幅不变”辨析缺失')
        panel9 = s9.get('rt9fm', {})
        inner9 = panel9.get('w', 0) - (panel9.get('left', 26)) - (panel9.get('right', 12))
        origin9 = panel9.get('x', 0) + panel9.get('left', 26)
        # rtWaveValues 的信号是 cos(2π·1.35q)：负峰 q=0.5/1.35 应变疏，正峰 q=1/1.35 应变密。
        expected_sparse = origin9 + (.5 / 1.35) * inner9
        expected_dense = origin9 + (1 / 1.35) * inner9
        dense9 = s9.get('rt9dense', {})
        sparse9 = s9.get('rt9sparse', {})
        if abs(dense9.get('x1', 0) - expected_dense) > .8 or abs(sparse9.get('x1', 0) - expected_sparse) > .8:
            fail.append('回归: 第9步调频波密/疏箭头未对准信号正峰/负峰对应的波形区')
        s13 = state(12)
        if s13.get('rt13res', {}).get('type') != 'rtResonance':
            fail.append('回归: 第13步缺少电谐振选台图')
        rows13 = ' '.join(s13.get('rt13c', {}).get('rows', []))
        if '减少线圈匝数' not in rows13:
            fail.append('回归: 教材练习“最高频中波台应减少线圈匝数”缺失')
        s16 = state(15)
        rows16 = s16.get('rt16tab', {}).get('rows', [])
        if len(rows16) != 9 or rows16[1][2] != '30000～3000' or rows16[5][3] != '30～300' or rows16[8][3] != '30000～300000':
            fail.append('回归: 无线电波波段表范围错误')
        tab16 = s16.get('rt16tab', {})
        if rows16[0][0] != '分组' or tab16.get('group', {}).get('text') != '微波' or tab16.get('group', {}).get('start') != 5 or tab16.get('group', {}).get('end') != 8:
            fail.append('回归: 波段表缺少教材中的“微波”母分组')
        if '合并单元格' not in tab16.get('footnote', ''):
            fail.append('回归: 波段表缺少分米/厘米/毫米波合并单元格的可见说明')
        flat16 = ' '.join(' '.join(r) for r in rows16)
        for need in ['电视、雷达、移动通信', '导航、射电天文', '调频（FM）广播']:
            if need not in flat16:
                fail.append(f'回归: 波段表用途缺少“{need}”')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['开放电路', '载波', '调幅 AM', '调频 FM', '电谐振', 'f₀ = 1/(2π√(LC))', '检波 ≠ 只说“滤波”', '教材 PDF 第85～87页（书页80～82页）', '教材 PDF 第88～89页（书页83～84页）', '习题答案 PDF 第10页']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        # 文字压盖回归：桌面和手机端逐步扫描。第14步曾出现 AM 面板标题与附注重叠。
        def scan_text_overlap(label):
            for bi in range(16):
                page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
                page.wait_for_timeout(10)
                texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
                hit = False
                for ai in range(len(texts)):
                    for ci in range(ai + 1, len(texts)):
                        A, B = texts[ai], texts[ci]
                        ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                        oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                        if ox > 2 and oy > 2:
                            fail.append(f"回归: {label}第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                            hit = True
                            break
                    if hit:
                        break

        scan_text_overlap('')
        page.set_viewport_size({'width': 390, 'height': 1200})
        page.wait_for_timeout(50)
        scan_text_overlap('手机端 ')
        page.set_viewport_size({'width': 1100, 'height': 1350})
        page.wait_for_timeout(30)
    except Exception as e:
        fail.append(f'radio-transmission 导览回归检查执行失败: {e}')

    try:
        page.click('#rtReset')
        page.wait_for_timeout(60)
        d = data()
        if abs(d['L'] - 300e-6) > 1e-12 or abs(d['tuneMHz'] - .8059123817) > .001:
            fail.append('回归: 默认调谐频率或固定电感错误')
        if d['amFormula'] != '[1+m*signal]*carrier' or d['inverse'] != 'demodulation' or d['detectionIsFilterOnly'] is not False:
            fail.append('回归: 调制/解调物理表述字段错误')
        layout = d.get('spectrumLayout', {})
        if not layout or layout.get('barTopAtMax', 0) < layout.get('tickCenterY', 999) + 9:
            fail.append('回归: 实验台最大响应柱仍可能覆盖频率刻度')
        if abs(d.get('frequencyDeviation', 0) - 2.28) > .001 or abs(d.get('beta', 0) - 1.9) > .001:
            fail.append('回归: 调频固定频偏模型参数错误')

        # 波形回归：AM 因包络恒正，零点间隔与载波一样均匀；FM 零点间隔明显变化，但正负峰高不变。
        wm = page.evaluate("""(()=>{const d=radioTransmissionData();
          function zeros(kind){const N=4000,out=[];let px=0,py=d.probe(kind,0);for(let k=1;k<=N;k++){const x=k/N,y=d.probe(kind,x);if(py===0||py*y<0)out.push(px+(x-px)*Math.abs(py)/(Math.abs(py)+Math.abs(y)));px=x;py=y}return out.slice(1,-1)}
          function peaks(kind){const N=4000,a=[];for(let k=0;k<=N;k++)a.push(d.probe(kind,k/N));const out=[];for(let k=1;k<N;k++)if(a[k]>a[k-1]&&a[k]>=a[k+1]&&a[k]>.3)out.push(a[k]);return out}
          function diffs(z){return z.slice(1).map((v,i)=>v-z[i])}
          const za=zeros('am'),zf=zeros('fm'),da=diffs(za),df=diffs(zf),pa=peaks('am'),pf=peaks('fm');
          return{amZeroSpread:Math.max(...da)-Math.min(...da),fmZeroSpread:Math.max(...df)-Math.min(...df),fmZeroRatio:Math.max(...df)/Math.min(...df),amPeakMin:Math.min(...pa),amPeakMax:Math.max(...pa),fmPeakMin:Math.min(...pf),fmPeakMax:Math.max(...pf)}})()""")
        if wm['amZeroSpread'] > .0002:
            fail.append('回归: 调幅波零点间隔不均匀，振幅/频率关系画错')
        if wm['fmZeroRatio'] < 1.25 or wm['fmZeroSpread'] < .008:
            fail.append('回归: 调频波疏密变化不足，未正确表现频率调制')
        if wm['fmPeakMax'] - wm['fmPeakMin'] > .01:
            fail.append('回归: 调频波峰高不恒定，误画成幅度调制')
        if wm['amPeakMax'] / max(.01, wm['amPeakMin']) < 1.35:
            fail.append('回归: 调幅波峰高起伏不足，未正确表现幅度调制')

        # 遮住名称后连“峰高变/峰距变”等提示也必须隐藏，否则任务卡无法真辨别。
        page.click('#rtHideLabels')
        page.wait_for_timeout(30)
        hidden_txt = page.evaluate("document.getElementById('xscene').textContent")
        if '峰高变 · 峰距匀' in hidden_txt or '峰距变 · 峰高匀' in hidden_txt or hidden_txt.count('？') < 4:
            fail.append('回归: 遮住名称后仍保留调制方式提示')
        page.click('#rtHideLabels')
        page.wait_for_timeout(30)

        # 三个电台预设必须准确谐振，且其余台响应明显弱。
        for n in (1, 2, 3):
            page.click(f'[data-rfcenter="{n}"]')
            page.wait_for_timeout(35)
            d = data()
            idx = n - 1
            if d['strongest'] != f'{n} 号台' or abs(d['strongestResp'] - 1) > .001:
                fail.append(f'回归: {n}号台预设未准确电谐振')
            others = [r['resp'] for k, r in enumerate(d['responses']) if k != idx]
            if max(others) > .2:
                fail.append(f'回归: {n}号台谐振时其他电台抑制不足')

        setv('rtC', 40)
        hi = data()['tuneMHz']
        setv('rtC', 300)
        lo = data()['tuneMHz']
        if abs(hi - 1.452879) > .002 or abs(lo - .530516) > .002 or hi <= lo:
            fail.append('回归: 可变电容扫频范围或 C 越小频率越高关系错误')

        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        for need in ['载波', '信号', '调幅波 AM', '调频波 FM', 'LC 调谐回路', '检波 / 解调']:
            if need not in txt:
                fail.append(f'回归: 实验台读数缺少“{need}”')
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: radio-transmission 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'radio-transmission 实验台回归检查执行失败: {e}')
    return fail


def power_transmission_checks(page):
    """power-transmission 的教材数值、导览结构、实验台定量关系和文字压盖回归检查。"""
    fail = []

    def state(idx):
        return page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')

    def data():
        return page.evaluate('powerTransmissionData()')

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 15:
            fail.append('回归: power-transmission 导览不是 15 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: power-transmission 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: power-transmission 移动端 SVG 字号规则缺失')

        s5 = state(4)
        rows5 = s5.get('pt5d', {}).get('rows', [])
        if not any('= P²r/U²' in r for r in rows5):
            fail.append('回归: 第5步损耗与电压平方反比公式缺失')
        if 'U 是输电电压，不是输电线上的电压降' not in s5.get('pt5warn', {}).get('s', ''):
            fail.append('回归: 第5步输电电压与线压降辨析缺失')
        s6 = state(5)
        rows6 = s6.get('pt6tab', {}).get('rows', [])
        if len(rows6) != 4 or rows6[1][1] != '182 A' or rows6[2][1] != '18.2 A' or rows6[3][3] != '×1/100':
            fail.append('回归: 第6步教材例题电流或损耗倍数错误')
        if rows6[1][2] != '9.09 V' or rows6[2][2] != '0.909 V':
            fail.append('回归: 第6步教材例题电压损失错误')
        s8 = state(7)
        rows8 = s8.get('pt8right', {}).get('rows', [])
        if not any('I = P/U输电' in r for r in rows8) or not any('P损 = P²r/U输电²' in r for r in rows8):
            fail.append('回归: 第8步错误推导纠正链缺失')
        s10 = state(9)
        ch10 = s10.get('pt10chain', {})
        if ch10.get('upRatio') != 'n1:n2 = 1:16' or ch10.get('downRatio') != 'n3:n4 = 190:11' or ch10.get('currentText') != '25 A':
            fail.append('回归: 第10步完整输电链教材设计题数值错误')
        s12 = state(11)
        rows12 = s12.get('pt12tab', {}).get('rows', [])
        if len(rows12) != 6 or rows12[3][2] != '1:16' or rows12[5][2] != '190:11':
            fail.append('回归: 第12步变压器匝数比验算错误')

        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['P损 = I²r', 'P损=(P/U)²r', '10 倍电压 → 1/10 电流 → 1/100 线损', '43.6 A', '4.36×10⁴ A', '250:4000=1:16', '3800:220=190:11', '±1 100 kV', '教材 PDF 第68～72页（书页63～67页）']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')

        # 15 步末态文字压盖回归：第1步曾出现箭头标签压入右侧卡片；手机端曾出现链条数值压住说明文字。
        def scan_text_overlap(label):
            for bi in range(15):
                page.evaluate(f'seek(BEATS[{bi}].t1-.02,false)')
                page.wait_for_timeout(10)
                texts = page.evaluate("""[...document.querySelectorAll('#dyn text')].map(t=>{const b=t.getBBox();return{s:t.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})""")
                hit = False
                for ai in range(len(texts)):
                    for ci in range(ai + 1, len(texts)):
                        A, B = texts[ai], texts[ci]
                        ox = min(A['x'] + A['w'], B['x'] + B['w']) - max(A['x'], B['x'])
                        oy = min(A['y'] + A['h'], B['y'] + B['h']) - max(A['y'], B['y'])
                        if ox > 2 and oy > 2:
                            fail.append(f"回归: {label}第{bi + 1}步文字压盖“{A['s'][:16]}”/“{B['s'][:16]}”")
                            hit = True
                            break
                    if hit:
                        break

        scan_text_overlap('')
        page.set_viewport_size({'width': 390, 'height': 1200})
        page.wait_for_timeout(50)
        scan_text_overlap('手机端 ')
        page.set_viewport_size({'width': 1100, 'height': 1350})
        page.wait_for_timeout(30)

        # 完整链条几何回归：上导线必须在电阻处断开并串联电阻，所有外部导线落在接线柱/接线点上。
        page.evaluate('seek(BEATS[8].t1-.02,false)')
        page.wait_for_timeout(20)
        geom = page.evaluate("""(()=>{
          const lines=[...document.querySelectorAll('#dyn line')].map(q=>({x1:+q.getAttribute('x1'),y1:+q.getAttribute('y1'),x2:+q.getAttribute('x2'),y2:+q.getAttribute('y2')}));
          const circles=[...document.querySelectorAll('#dyn circle')].map(q=>({x:+q.getAttribute('cx'),y:+q.getAttribute('cy')}));
          const near=(x,y)=>circles.some(c=>Math.abs(c.x-x)<.3&&Math.abs(c.y-y)<.3);
          return {lines,hasPlant:near(102,173)&&near(102,205),hasUser:near(591,195)&&near(591,205),hasRes:near(280,173)&&near(396,173)};
        })()""")
        top_lines = [q for q in geom['lines'] if abs(q['y1'] - 173) < .3 and abs(q['y2'] - 173) < .3]
        if any(min(q['x1'], q['x2']) <= 280 and max(q['x1'], q['x2']) >= 396 for q in top_lines):
            fail.append('回归: 导览完整链条上导线仍有一条穿过电阻的直通线')
        if not geom['hasPlant'] or not geom['hasUser'] or not geom['hasRes']:
            fail.append('回归: 导览完整链条发电厂、用户或电阻接线点缺失')
    except Exception as e:
        fail.append(f'power-transmission 导览回归检查执行失败: {e}')

    try:
        page.click('[data-ptratio="auto"]')
        setv('ptP', 100)
        setv('ptU', 4)
        setv('ptR', 8)
        d = data()
        if abs(d['I'] - 25) > 1e-9 or abs(d['dU'] - 200) > 1e-9 or abs(d['loss'] - 5000) > 1e-9 or abs(d['eta'] - .95) > 1e-12:
            fail.append('回归: 默认教材设计题电流、线压降、线损或效率错误')
        if d['U3'] != 3800 or d['userOut'] != 220 or d['upRatio'] != '1:16' or d['downRatio'] != '190:11':
            fail.append('回归: 默认变压器输入输出电压或匝数比错误')

        setv('ptU', 1)
        d = data()
        if abs(d['I'] - 100) > 1e-9 or abs(d['loss'] - 80000) > 1e-9 or abs(d['eta'] - .2) > 1e-12 or abs(d['U3'] - 200) > 1e-9:
            fail.append('回归: 电压降到 1 kV 后电流、线损、效率或降压输入错误')
        setv('ptU', 8)
        d = data()
        if abs(d['I'] - 12.5) > 1e-9 or abs(d['loss'] - 1250) > 1e-9 or abs(d['tenTimesLossRatio'] - 100) > 1e-9:
            fail.append('回归: 电压升到 8 kV 后平方反比关系错误')
        setv('ptU', 4)
        setv('ptR', 4)
        d = data()
        if abs(d['loss'] - 2500) > 1e-9 or abs(d['I'] - 25) > 1e-9:
            fail.append('回归: 线阻减半后线损未减半')

        setv('ptR', 8)
        page.click('[data-ptratio="lock"]')
        setv('ptP', 200)
        d = data()
        if abs(d['I'] - 50) > 1e-9 or abs(d['loss'] - 20000) > 1e-9 or abs(d['dU'] - 400) > 1e-9:
            fail.append('回归: 锁定匝数并加倍输送功率后电流、线损或线压降错误')
        if abs(d['userOut'] - 3600 * 11 / 190) > 1e-9:
            fail.append('回归: 锁定设计匝数时用户电压未随线压降下降')

        page.click('[data-ptpreset="low"]')
        page.wait_for_timeout(30)
        low = data()
        page.click('[data-ptpreset="high"]')
        page.wait_for_timeout(30)
        high = data()
        if abs(low['I'] - 200000 / 1100) > 1e-9 or abs(low['dU'] - 9.0909090909) > 1e-7 or abs(low['loss'] - 1652.89256198) > 1e-6:
            fail.append('回归: 教材例题 1.1 kV 预设数值错误')
        if abs(high['I'] - 200000 / 11000) > 1e-9 or abs(high['dU'] - .90909090909) > 1e-9 or abs(high['loss'] - 16.5289256198) > 1e-7:
            fail.append('回归: 教材例题 11 kV 预设数值错误')
        if abs(low['loss'] / high['loss'] - 100) > 1e-9:
            fail.append('回归: 高低压例题损耗不是 100 倍关系')
        txt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        if '16.5 W' not in txt:
            fail.append('回归: 11 kV 预设小线损未按 W 显示')
        if '99.992%' not in txt:
            fail.append('回归: 11 kV 预设高效率被四舍五入成 100%')
        if '10.999 kV' not in txt:
            fail.append('回归: 11 kV 预设降压输入电压被四舍五入成 11 kV')
        if high['downRatio'] != '≈50:1':
            fail.append('回归: 非精确整数匝数比没有加约等号')

        # 实验台接线几何回归：上导线不得绕过电阻，关键导线端点都要有接线柱。
        geomx = page.evaluate("""(()=>{
          const lines=[...document.querySelectorAll('#xscene line')].map(q=>({x1:+q.getAttribute('x1'),y1:+q.getAttribute('y1'),x2:+q.getAttribute('x2'),y2:+q.getAttribute('y2')}));
          const circles=[...document.querySelectorAll('#xscene circle')].map(q=>({x:+q.getAttribute('cx'),y:+q.getAttribute('cy')}));
          const near=(x,y)=>circles.some(c=>Math.abs(c.x-x)<.3&&Math.abs(c.y-y)<.3);
          const need=[[86,116],[86,150],[128,116],[128,150],[188,116],[188,150],[280,116],[410,116],[497,116],[497,150],[557,116],[557,150],[597,142],[597,150]];
          return {lines,missing:need.filter(q=>!near(q[0],q[1])),bottom:lines.some(q=>Math.abs(q.y1-150)<.3&&Math.abs(q.y2-150)<.3&&Math.abs(q.x1-226)<.3&&Math.abs(q.x2-466)<.3)};
        })()""")
        topx = [q for q in geomx['lines'] if abs(q['y1'] - 116) < .3 and abs(q['y2'] - 116) < .3]
        if any(min(q['x1'], q['x2']) <= 280 and max(q['x1'], q['x2']) >= 410 for q in topx):
            fail.append('回归: 实验台上导线仍有一条穿过电阻的直通线')
        if geomx['missing'] or not geomx['bottom']:
            fail.append('回归: 实验台关键接线柱或下导线连续性缺失: '+str(geomx['missing']))

        html2 = page.evaluate('document.documentElement.innerHTML')
        if '电压降为原来的 1/4' in html2 or '输电电压变为原来的 1/4，电流增为 4 倍，线压降也增为 4 倍，线损增为 16 倍' not in html2:
            fail.append('回归: 任务卡2的电压/线压降表述错误')
        if '能量输送的参考方向' not in html2 or '不是直流电流方向' not in html2:
            fail.append('回归: 交流场景圆点参考方向说明缺失')

        # 1 kV、U3=200 V 的数学整定必须明确提示方案不合理。
        page.click('[data-ptratio="auto"]')
        setv('ptP', 100)
        setv('ptU', 1)
        setv('ptR', 8)
        scenetxt = page.evaluate("document.getElementById('xscene').textContent")
        if '方案不合理，仅作数学整定' not in scenetxt:
            fail.append('回归: 末端低于 220 V 时没有提示实际输电方案不合理')

        # 极端高效率不能因格式化显示成 100%。
        setv('ptP', 20)
        setv('ptU', 20)
        setv('ptR', .05)
        alltxt = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        if '>99.999%' not in alltxt or '100%' in alltxt:
            fail.append('回归: 极端效率格式化错误，可能被显示成 100%')
        page.click('[data-ptpreset="design"]')
        page.wait_for_timeout(30)
        if 'NaN' in txt or 'undefined' in txt or 'Infinity' in txt:
            fail.append('回归: power-transmission 实验台出现非有限数值')
    except Exception as e:
        fail.append(f'power-transmission 实验台回归检查执行失败: {e}')
    return fail


def temperature_scale_checks(page):
    """temperature-scale 的教材边界、热平衡物理关系和温标换算回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 13:
            fail.append('回归: temperature-scale 导览不是 13 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: temperature-scale 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: temperature-scale 移动端适配规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in [
            '热力学系统：大量分子组成的研究对象',
            '状态参量：体积 V、压强 p、温度 T',
            '平衡态：没有外界影响时，所有状态参量都不随时间变化',
            'A 与 C 热平衡，B 与 C 热平衡',
            '温度相同 ≠ 内能相同',
            'T = t + 273.15 K',
            '教材本节没有展开绝对零度的微观含义或不可达性'
        ]:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        caps = [page.evaluate(f'BEATS[{i}].cap') for i in range(13)]
        if '动态平衡' not in caps[3] or '分子仍不停地做无规则热运动' not in caps[3]:
            fail.append('回归: 平衡态动态平衡阐释缺失')
        if '热力学第零定律' not in caps[6] or '彼此之间也必定处于热平衡' not in caps[6]:
            fail.append('回归: 热平衡定律/第零定律表述不完整')
        if '不提前引入理想气体细节' not in caps[10]:
            fail.append('回归: 热力学温标教材边界说明缺失')
        for idx, key, tag in [(2, 'eq3', 'equilibrium'), (5, 'dyn6', 'dynamic-equilibrium'), (6, 'zero7', 'zeroth-law'), (10, 'kel11', 'kelvin-scale')]:
            st = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            if st.get(key, {}).get('tag') != tag:
                fail.append(f'回归: 第{idx + 1}步关键图对象 {key}/{tag} 缺失')
    except Exception as e:
        fail.append(f'temperature-scale 导览回归检查执行失败: {e}')

    try:
        # 通用检查会先把所有 range 输入拨到最小值；这里先恢复明确的教学初始状态。
        page.click('[data-tspair="equal"]')
        page.wait_for_timeout(50)
        d = page.evaluate('temperatureScaleData()')
        h = d['heat']
        if not (abs(h['finalT'] - 50) < .01 and abs(h['equalMassExampleFinal'] - 50) < .01 and h['finalEnergyConserving']):
            fail.append('回归: 等质量热平衡最终温度或能量守恒错误')
        if abs(h['heavyAExampleFinal'] - 68) > .01:
            fail.append('回归: 大质量示例最终温度计算错误')
        if h['currentHeatDirection'] != 'A-to-B':
            fail.append('回归: 默认热量方向未按实际高温物体计算')

        if page.evaluate("getComputedStyle(document.getElementById('tsScaleBtns')).display") != 'none':
            fail.append('回归: 热平衡模式仍显示温标快捷按钮')
        page.click('[data-tspair="heavy"]')
        page.wait_for_timeout(50)
        d = page.evaluate('temperatureScaleData()')
        if abs(d['heat']['finalT'] - 68) > .01 or '68.00 ℃' not in readout():
            fail.append('回归: 大质量示例最终温度不是 68 ℃')
        page.click('#tsStart')
        page.wait_for_timeout(900)
        d = page.evaluate('temperatureScaleData()')
        if not (d['heat']['ta'] < 80 and d['heat']['tb'] > 20 and 'A → B' in readout()):
            fail.append('回归: 热平衡模拟温度趋同或 A→B 热量方向错误')
        page.click('#tsReset')
        setv('tsTA', '20')
        setv('tsTB', '80')
        if 'B → A' not in readout():
            fail.append('回归: 交换冷热后热量方向未变为 B→A')

        page.click('[data-tsmode="scale"]')
        page.wait_for_timeout(40)
        if page.evaluate("getComputedStyle(document.getElementById('tsHeatBtns')).display") != 'none':
            fail.append('回归: 温标换算模式仍显示热平衡控制按钮')
        setv('tsCVal', '27')
        txt = readout()
        if '300.15 K' not in txt or 'T = t + 273.15 K' not in txt:
            fail.append('回归: 27 ℃ 换算 300.15 K 错误')
        setv('tsKVal', '2.5')
        txt = readout()
        if '-270.65 ℃' not in txt and '−270.65 ℃' not in txt:
            fail.append('回归: 2.5 K 换算 -270.65 ℃ 错误')
        d = page.evaluate('temperatureScaleData()')
        if not (abs(d['scale']['kelvin'] - 2.5) < .001 and abs(d['scale']['celsius'] + 270.65) < .001):
            fail.append('回归: 温标双向换算数据错误')
        # 真实键盘逐位输入：正在编辑的输入框不能被即时重写，否则小数点/负号会被吞掉。
        page.click('#tsKVal')
        page.keyboard.press('Control+A')
        page.keyboard.type('2.5')
        page.wait_for_timeout(40)
        if page.evaluate("document.getElementById('tsKVal').value") != '2.5' or page.evaluate("document.getElementById('tsCVal').value") not in ['-270.65', '−270.65']:
            fail.append('回归: K 输入框逐键输入 2.5 时被重写或联动错误')
        page.click('#tsCVal')
        page.keyboard.press('Control+A')
        page.keyboard.type('-273.15')
        page.wait_for_timeout(40)
        if page.evaluate("document.getElementById('tsCVal').value") != '-273.15' or page.evaluate("document.getElementById('tsKVal').value") != '0':
            fail.append('回归: ℃ 输入框逐键输入 -273.15 时被重写或联动错误')
    except Exception as e:
        fail.append(f'temperature-scale 实验台回归检查执行失败: {e}')
    return fail



def isothermal_checks(page):
    """isothermal 的玻意耳定律、图象形状、教材数值和适用条件回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: isothermal 导览不是 12 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: isothermal 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: isothermal 移动端适配规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in [
            'pV = C',
            'p₁V₁ = p₂V₂',
            '一定质量',
            '温度不变',
            '过原点',
            '双曲线',
        ]:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        caps = [page.evaluate(f'BEATS[{i}].cap') for i in range(12)]
        if '橡胶套' not in caps[1] or '研究对象' not in caps[1]:
            fail.append('回归: 第2步实验装置说明不完整')
        if '缓慢' not in caps[2]:
            fail.append('回归: 第3步未强调缓慢操作保证温度不变')
        if '过原点' not in caps[4] or '1/V' not in caps[4]:
            fail.append('回归: 第5步 p-1/V 检验表述不完整')
        if '玻意耳' not in caps[5] or '马略特' not in caps[5]:
            fail.append('回归: 第6步定律表述缺发现者')
        if '2p₀' not in caps[7] and '2p' not in caps[7]:
            fail.append('回归: 第8步足球打气例题答案缺失')
        if '不能为零' not in caps[8] and '绝不可能为零' not in caps[8]:
            fail.append('回归: 第9步体积不能为零缺失')
        if 'T₂' not in caps[9] and '温度越高' not in caps[9]:
            fail.append('回归: 第10步不同温度等温线比较缺失')
        if '数密度' not in caps[10] or '拓展学习' not in caps[10]:
            fail.append('回归: 第11步微观解释或出处标注缺失')
        for idx, key, tag in [(0,'intro1','intro'),(4,'pinv5','pinv-check'),(5,'boyle6','boyle-law'),(9,'two10','two-isotherms'),(10,'micro11','micro')]:
            st = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            if st.get(key, {}).get('tag') != tag:
                fail.append(f'回归: 第{idx + 1}步关键图对象 {key}/{tag} 缺失')
    except Exception as e:
        fail.append(f'isothermal 导览回归检查执行失败: {e}')

    try:
        # 通用检查会先把 range 输入拨到最小值；先回到教学初始状态。
        page.click('[data-itpreset="full"]')
        page.wait_for_timeout(50)

        def axes_and_curves():
            return page.evaluate("""(()=>{
 const lines=[...document.querySelectorAll('#xscene line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),stroke:l.getAttribute('stroke')}));
 /* p-V 图区域：x 50~330，y 200~430；纵轴=最左竖线，横轴=最下横线 */
 const reg=lines.filter(l=>l.x1>40&&l.x1<340&&l.y1>180);
 const vlines=reg.filter(l=>Math.abs(l.x1-l.x2)<.01&&Math.abs(l.y1-l.y2)>100);
 const hlines=reg.filter(l=>Math.abs(l.y1-l.y2)<.01&&Math.abs(l.x1-l.x2)>150);
 const x0=Math.min(...vlines.map(l=>l.x1)),y0=Math.max(...hlines.map(l=>l.y1));
 const pts=pl=>[...document.querySelectorAll(pl)].map(p=>p.getAttribute('points').trim().split(/\\s+/).map(q=>q.split(',').map(Number)))[0]||[];
 return{x0,y0,main:pts('#itIsoMain'),hot:pts('#itIsoHot')};
})()""")

        def red_dot_pv():
            return page.evaluate("""(()=>{
 const cs=[...document.querySelectorAll('#xscene circle')].filter(c=>c.getAttribute('fill')==='#dc2626'&&+c.getAttribute('r')>6);
 const pv=cs.filter(c=>+c.getAttribute('cx')<340).map(c=>({cx:+c.getAttribute('cx'),cy:+c.getAttribute('cy')}));
 return pv[0]||null;
})()""")

        g=axes_and_curves()
        if not g['main'] or not g['hot']:
            fail.append('回归: 实验台等温线/高温虚线对象缺失')
        else:
            x0,y0=g['x0'],g['y0']
            # (a) 曲线不碰纵轴：所有点 x 必须严格大于 x0，且起点间隔真实可见
            minx=min(p[0] for p in g['main'])
            if minx-x0 < 8:
                fail.append(f'回归: 等温线起点贴近或碰到纵轴（间隔 {minx-x0:.1f}px）')
            # (b) 坐标无关的反比验证：(x-x0)·(y0-y) 沿曲线应为常量
            prods=[(p[0]-x0)*(y0-p[1]) for p in g['main'] if p[0]-x0>15 and y0-p[1]>15]
            if prods:
                mean=sum(prods)/len(prods)
                if any(abs(q/mean-1)>.06 for q in prods):
                    fail.append('回归: 等温线不满足像素空间的反比关系（(x-x0)(y0-y) 不恒定）')
            # (c) 同一 x 处高温虚线始终在主等温线上方（cy 更小）
            hot=g['hot']
            bad=0;checked=0
            for p in g['main']:
                cand=[q for q in hot if abs(q[0]-p[0])<3]
                if cand and abs(p[0]-x0)>20:
                    checked+=1
                    if not cand[0][1] < p[1]+.5:
                        bad+=1
            if checked<5 or bad:
                fail.append(f'回归: 高温等温线未始终在主等温线上方（异常 {bad}/{checked}）')

        # (d) V=8 mL 端点：红点必须落在曲线上
        def dot_on_curve():
            d=red_dot_pv()
            if not d:return 'no-dot'
            best=min((((p[0]-d['cx'])**2+(p[1]-d['cy'])**2)**.5) for p in axes_and_curves()['main'])
            return best
        setv('itL','4')  # V=8 mL 最小端
        dist8=dot_on_curve()
        if dist8=='no-dot' or dist8>4:
            fail.append(f'回归: V=8 mL 端点红点脱离等温线（距离 {dist8 if dist8=="no-dot" else round(dist8,1)}px）')
        setv('itL','10')
        if dot_on_curve()>4:
            fail.append('回归: V=20 mL 红点脱离等温线')
        setv('itL','12')
        if dot_on_curve()>4:
            fail.append('回归: V=24 mL 红点脱离等温线')

        # (e) 压缩一半：压强读数翻倍（读 DOM 文本而非自证数据）
        page.click('[data-itpreset="half"]')
        page.wait_for_timeout(40)
        txt=readout()
        if '2.00×10⁵ Pa' not in txt:
            fail.append('回归: 压缩一半后读数未显示 2.00×10⁵ Pa')
        if '20.0×10⁵ Pa·mL' not in txt:
            fail.append('回归: 压缩后 pV 乘积读数不为 20.0×10⁵ Pa·mL')

        # (f) 记录三组数据：表格乘积列恒为 20.0，图上记录点增加
        page.click('#itRecord')
        setv('itL','8')
        page.click('#itRecord')
        setv('itL','10')
        page.click('#itRecord')
        page.wait_for_timeout(40)
        table_txt=page.evaluate("document.getElementById('itTableWrap').innerText")
        if table_txt.count('20.0')<3:
            fail.append('回归: 数据表乘积列未恒为 20.0')
        red_dots=page.evaluate("[...document.querySelectorAll('#xscene circle')].filter(c=>c.getAttribute('fill')==='#dc2626'&&+c.getAttribute('r')<6).length")
        if red_dots<6:
            fail.append('回归: 两张图上的记录点未随数据表增加')
        page.click('#itClear')
        if 'itTable' in page.evaluate("document.getElementById('itTableWrap').innerHTML"):
            fail.append('回归: 清除记录无效')

        # (g) 关键教学事实仍以页面文本核验（非自证数据）
        html=page.evaluate('document.documentElement.innerHTML')
        for need in ['经柱塞推杆内','压力表','20×10⁵ Pa·mL']:
            if need not in html:
                fail.append(f'回归: 页面缺少“{need}”')
    except Exception as e:
        fail.append(f'isothermal 实验台回归检查执行失败: {e}')
    return fail


def isobaric_isochoric_checks(page):
    """isobaric-isochoric 的热力学温度底线、两条定律数值和教材例题回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def sett(value):
        page.evaluate(
            "document.getElementById('icT').value='%s';"
            "document.getElementById('icT').dispatchEvent(new Event('input',{bubbles:true}))" % value)
        page.wait_for_timeout(30)

    try:
        if page.evaluate('BEATS.length') != 14:
            fail.append('回归: isobaric-isochoric 导览不是 14 步')
        if page.locator('.gt-card').count() != 6 or page.locator('.td-card').count() != 3:
            fail.append('回归: isobaric-isochoric 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: isobaric-isochoric 移动端适配规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['盖-吕萨克', '查理', 'V₁/T₁ = V₂/T₂', 'p₁/T₁ = p₂/T₂', '热力学温度', '绝对零度', '-273.15']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        caps = [page.evaluate(f'BEATS[{i}].cap') for i in range(14)]
        if '水柱' not in caps[0]:
            fail.append('回归: 第1步烧瓶水柱引入缺失')
        if '过原点' not in caps[2] or '热力学温度' not in caps[2]:
            fail.append('回归: 第3步 V-T 过原点或热力学温度底线缺失')
        if '盖-吕萨克' not in caps[3]:
            fail.append('回归: 第4步盖-吕萨克定律缺失')
        if '一次函数' not in caps[4] or ('不过原点' not in caps[4] and '不经过原点' not in caps[4]):
            fail.append('回归: 第5步 p-t 一次函数表述缺失')
        if '-273.15' not in caps[5] or '绝对零度' not in caps[5]:
            fail.append('回归: 第6步绝对零度平移原点缺失')
        if '查理' not in caps[6]:
            fail.append('回归: 第7步查理定律缺失')
        if '1.5×10⁵' not in caps[7]:
            fail.append('回归: 第8步教材例题答案缺失')
        if '8.35' not in caps[8] or '漏气' not in caps[8]:
            fail.append('回归: 第9步钢瓶漏气判断缺失')
        if '数密度' not in caps[9] or '拓展学习' not in caps[9]:
            fail.append('回归: 第10步等压微观解释或出处缺失')
        if '压强不太大' not in caps[10]:
            fail.append('回归: 第11步适用边界缺失')
        if '大气压几倍' not in caps[10] and '大气压的几倍' not in caps[10]:
            fail.append('回归: 第11步适用边界未用教材旁批原意')
        if '理想气体' not in caps[11] or '500' not in caps[11] or '1.36' not in caps[11]:
            fail.append('回归: 第12步理想气体模型或氦气偏差实例缺失')
        if 'pV/T' not in caps[12] or '特例' not in caps[12]:
            fail.append('回归: 第13步状态方程或特例关系缺失')
        if '另一侧通外界' not in caps[0]:
            fail.append('回归: 第1步水柱表述未修正为一侧通外界')
        for idx, key, tag in [(0,'intro1','intro'),(2,'vt3','vt-graph'),(3,'gay4','gay-lussac'),(5,'az6','absolute-zero'),(6,'charles7','charles-law'),(8,'leak9','cylinder-leak'),(11,'ideal12','ideal-gas'),(12,'stateeq13','state-equation')]:
            st = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            if st.get(key, {}).get('tag') != tag:
                fail.append(f'回归: 第{idx + 1}步关键图对象 {key}/{tag} 缺失')
    except Exception as e:
        fail.append(f'isobaric-isochoric 导览回归检查执行失败: {e}')

    try:
        # 通用检查会先把 range 输入拨到最小值；先回到 0 ℃ 等压初始状态。
        page.click('[data-icmode="isobar"]')
        sett(0)
        d = page.evaluate('isobaricData()')
        if d['kelvinConversion'] is not True:
            fail.append('回归: 内部未按 T = t + 273.15 换算热力学温度（底线）')
        if not (abs(d['T'] - 273.15) < .01 and abs(d['volume'] - 273.15) < .01 and abs(d['pressure'] - 1) < .001):
            fail.append('回归: 等压模式 0 ℃ 锚定状态错误')
        txt = readout()
        if '273.1 K' not in txt or '1.00×10⁵ Pa' not in txt:
            fail.append('回归: 初始读数未显示 273.1 K 与 1.00×10⁵ Pa')

        # 等压升温到 100 ℃：体积应变为 373.15 mL，压强不变
        sett(100)
        d = page.evaluate('isobaricData()')
        if not (abs(d['volume'] - 373.15) < .01 and abs(d['pressure'] - 1) < .001):
            fail.append('回归: 等压 100 ℃ 体积不是 373.15 mL 或压强变化')
        if abs(d['isobar']['ratioVT'] - 1) > .001:
            fail.append('回归: 等压 V/T 比值不是常量 1 mL/K')
        # 摄氏翻倍陷阱：20 -> 40 ℃ 体积不能翻倍
        sett(20)
        v20 = page.evaluate('isobaricData().volume')
        sett(40)
        v40 = page.evaluate('isobaricData().volume')
        if abs(v40 / v20 - 313.15 / 293.15) > .001 or abs(v40 / v20 - 2) < .05:
            fail.append('回归: 20℃→40℃ 体积比例错误（疑用摄氏温度计算）')

        # 等容模式：锁定后升温压强增大、体积不变
        sett(0)
        page.click('[data-icmode="isochor"]')
        page.wait_for_timeout(40)
        sett(100)
        d = page.evaluate('isobaricData()')
        if not (abs(d['pressure'] - 373.15 / 273.15) < .001 and abs(d['volume'] - 273.15) < .01):
            fail.append('回归: 等容 100 ℃ 压强不是约 1.37×10⁵ Pa 或体积未锁定')
        txt = readout()
        if '1.37×10⁵ Pa' not in txt:
            fail.append('回归: 等容读数未显示 1.37×10⁵ Pa')

        # 记录三组数据：等容 p/T 恒定
        sett(0)
        page.click('#icRecord')
        sett(50)
        page.click('#icRecord')
        sett(100)
        page.click('#icRecord')
        page.wait_for_timeout(40)
        recs = page.evaluate('isobaricData().records')
        if len(recs) != 3 or any(abs(r['ratioPT'] - recs[0]['ratioPT']) > 1e-6 for r in recs):
            fail.append('回归: 等容模式数据表 p/T 比值不恒定')
        if any(r.get('mode') != 'isochor' for r in recs) or any(abs((r.get('vLock') or 0) - 273.15) > .1 for r in recs):
            fail.append('回归: 数据表缺少模式或等容锁定体积')
        table_txt = page.evaluate("document.getElementById('icTableWrap').innerText")
        if '等容' not in table_txt:
            fail.append('回归: 数据表模式列缺失')
        page.click('#icClear')
        if len(page.evaluate('isobaricData()')['records']) != 0:
            fail.append('回归: 清除记录无效')

        # pV/T 状态方程比值恒定（任意模式、任意温度）
        for tv, mode in [(0, 'isobar'), (100, 'isobar'), (-30, 'isobar'), (100, 'isochor'), (-30, 'isochor')]:
            page.click(f'[data-icmode="{mode}"]')
            sett(tv)
            dd = page.evaluate('isobaricData()')
            if abs(dd['ratioPVT'] - 1) > .001:
                fail.append(f'回归: {mode} 模式 t={tv} 时 pV/T 比值不恒定')
                break
        # 压力表连接管必须接在气缸下部侧壁气体区域（y=250）
        tube_count = page.evaluate("[...document.querySelectorAll('#xscene line')].filter(l=>l.getAttribute('data-tip')&&l.getAttribute('data-tip').includes('连接管')&&+l.getAttribute('y1')===250).length")
        if tube_count < 1:
            fail.append('回归: 压力表连接管未接在气缸下部侧壁气体区域（y=250）')
        if '先把温度调回 0' not in page.evaluate('document.documentElement.innerHTML'):
            fail.append('回归: 任务卡 4 缺少先调回 0℃ 的前提')
        if '不是真实碰撞频率' not in page.evaluate('document.documentElement.innerHTML'):
            fail.append('回归: 任务卡 6 闪点含义说明缺失')

        # 教材数值核对
        page.click('[data-icmode="isobar"]')
        sett(0)
        d = page.evaluate('isobaricData()')
        ex = d['exercise']
        if abs(ex['examplePa'] - 1.5e5) > 1 or ex['cylinderLeak'] is not True or abs(ex['cylinderNoLeakPa'] - 8.35e6) > 1e4 or ex['T1K'] != 290 or ex['T2K'] != 260:
            fail.append('回归: 教材例题/钢瓶练习数值错误')
        if '升温' not in d['micro']['isobaric'] or '数密度' not in d['micro']['isochoric']:
            fail.append('回归: 微观解释要点缺失')
    except Exception as e:
        fail.append(f'isobaric-isochoric 实验台回归检查执行失败: {e}')
    return fail


def solids_checks(page):
    """solids 的教材事实底线、晶向几何和熔化平台回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: solids 导览不是 12 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: solids 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: solids 移动端适配规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['多晶体是晶体', '没有确定的熔化温度', '天然石英', '石英玻璃', '空间上的周期性', '各向异性', '液晶在人教版下一节']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        caps = [page.evaluate(f'BEATS[{i}].cap') for i in range(12)]
        if '食盐' not in caps[0] or '松香' not in caps[0]:
            fail.append('回归: 第1步食盐/松香引入缺失')
        if '确定熔点' not in caps[2] or '不能熔化' not in caps[2]:
            fail.append('回归: 第3步熔点底线缺失')
        if '椭圆形' not in caps[3] or '圆形' not in caps[3]:
            fail.append('回归: 第4步石蜡实验形状缺失')
        if '多晶体是晶体' not in caps[5] or '不是非晶体' not in caps[5]:
            fail.append('回归: 第6步多晶体底线缺失')
        if '空间上的周期性' not in caps[6] or 'X 射线' not in caps[6]:
            fail.append('回归: 第7步微观周期结构或证据缺失')
        if '空间点阵' not in caps[7] or '简化模型' not in caps[7]:
            fail.append('回归: 第8步点阵概念或简化边界缺失')
        if '不同方向' not in caps[8] or '各向异性' not in caps[8]:
            fail.append('回归: 第9步方向差异解释缺失')
        if '石墨' not in caps[9] or '金刚石' not in caps[9]:
            fail.append('回归: 第10步石墨/金刚石对比缺失')
        if '石英玻璃' not in caps[10] or '液晶' not in caps[10]:
            fail.append('回归: 第11步转化或液晶归属缺失')
        for idx, key, tag in [(0,'intro1','intro'),(2,'melt3','melting'),(3,'wax4','wax'),(5,'poly6','polycrystal'),(6,'micro7','micro-structure'),(8,'direct9','direction'),(9,'carbon10','carbon'),(10,'convert11','conversion')]:
            stt = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            if stt.get(key, {}).get('tag') != tag:
                fail.append(f'回归: 第{idx + 1}步关键图对象 {key}/{tag} 缺失')
    except Exception as e:
        fail.append(f'solids 导览回归检查执行失败: {e}')

    try:
        page.click('[data-sdmode="lattice"]')
        setv('sdAngle', 0)
        d0 = page.evaluate('solidsData()')
        setv('sdAngle', 180)
        d180 = page.evaluate('solidsData()')
        if d0['currentRatio'] != 1 or d180['currentRatio'] != 1 or d180['rotationInvariant'] is not True:
            fail.append('回归: 旋转角不应改变晶向几何比例')
        page.click('[data-sddir="face"]')
        page.wait_for_timeout(30)
        d = page.evaluate('solidsData()')
        if abs(d['currentRatio'] - 2 ** 0.5) > .001:
            fail.append('回归: 面对角线间距不是 √2 d')
        if '√2 d' not in readout() or '0.707/d' not in readout():
            fail.append('回归: 面对角线读数缺失 √2 d 或排列密度')
        page.click('[data-sddir="body"]')
        page.wait_for_timeout(30)
        d = page.evaluate('solidsData()')
        if abs(d['currentRatio'] - 3 ** 0.5) > .001:
            fail.append('回归: 体对角线间距不是 √3 d')
        if '体对角线' not in page.evaluate("document.getElementById('xscene').textContent"):
            fail.append('回归: 体对角线切看说明缺失')

        facts = page.evaluate('solidsData().facts')
        if facts['singleCrystalAnisotropic'] is not True or facts['polycrystalIsCrystal'] is not True or facts['polycrystalMacroscopicallyIsotropic'] is not True:
            fail.append('回归: 单晶/多晶各向异性事实错误')
        if facts['noncrystalCanMelt'] is not True or facts['noncrystalHasDefiniteMeltingPoint'] is not False:
            fail.append('回归: 非晶体熔化底线事实错误')
        if '液体' not in facts['liquidCrystalSection']:
            fail.append('回归: 液晶章节归属事实错误')

        page.click('[data-sdmode="melting"]')
        setv('sdHeat', 50)
        d = page.evaluate('solidsData()')
        if abs(d['melting']['crystalTemp'] - 100) > .001 or d['melting']['crystalHasPlateau'] is not True:
            fail.append('回归: 加热 50% 时晶体不在熔化平台上')
        if d['melting']['noncrystalHasPlateau'] is not False or '固液共存' not in d['melting']['crystalState']:
            fail.append('回归: 熔化平台归属错误')
        if '没有' not in readout() or '确定熔点' not in readout():
            fail.append('回归: 熔化模式读数缺少非晶体无平台/晶体熔点结论')
        setv('sdHeat', 90)
        d = page.evaluate('solidsData()')
        if d['melting']['crystalTemp'] <= 100 or '液体' not in d['melting']['crystalState']:
            fail.append('回归: 平台结束后晶体未继续升温为液体')
    except Exception as e:
        fail.append(f'solids 实验台回归检查执行失败: {e}')
    return fail



def liquids_checks(page):
    """liquids 的教材事实底线（表面张力方向、毛细方向、浸润两决定因素）回归检查。"""
    fail = []

    def readout():
        return page.evaluate("document.getElementById('readout').innerText")

    def setv(id, value):
        page.evaluate(
            "document.getElementById('%s').value='%s';"
            "document.getElementById('%s').dispatchEvent(new Event('input',{bubbles:true}))" % (id, value, id))
        page.wait_for_timeout(25)

    try:
        if page.evaluate('BEATS.length') != 12:
            fail.append('回归: liquids 导览不是 12 步')
        if page.locator('.gt-card').count() != 5 or page.locator('.td-card').count() != 3:
            fail.append('回归: liquids 任务卡或教学设计卡数量错误')
        if not page.evaluate('document.documentElement.innerHTML.includes("@media(max-width:480px)")'):
            fail.append('回归: liquids 移动端适配规则缺失')
        html = page.evaluate('document.documentElement.innerHTML')
        for need in ['收缩趋势', '略大于 r₀', '浸润', '毛细现象', '不是连通器', '液晶', '水银不浸润玻璃', '浸润铅']:
            if need not in html:
                fail.append(f'回归: 页面缺少关键表述“{need}”')
        caps = [page.evaluate(f'BEATS[{i}].cap') for i in range(12)]
        if '曲别针' not in caps[0] or '水黾' not in caps[0]:
            fail.append('回归: 第1步曲别针/水黾引入缺失')
        if '刺破' not in caps[1] or '收缩趋势' not in caps[1]:
            fail.append('回归: 第2步肥皂膜实验或收缩趋势缺失')
        if '圆形' not in caps[2] or '棉线圈' not in caps[2]:
            fail.append('回归: 第3步棉线圈实验缺失')
        if '稀疏' not in caps[3] or '引力' not in caps[3] or '斥力' not in caps[3]:
            fail.append('回归: 第4步微观链条缺失')
        if '绝不能倒过来说' not in caps[3]:
            fail.append('回归: 第4步方向底线缺失')
        if '相切' not in caps[4] or '垂直' not in caps[4]:
            fail.append('回归: 第5步表面张力方向特征缺失')
        if '两者' not in caps[6] or '浸润铅' not in caps[6]:
            fail.append('回归: 第7步浸润两决定因素或水银-铅例子缺失')
        if '向上弯' not in caps[7] or '凹液面' not in caps[7] or '凸液面' not in caps[7]:
            fail.append('回归: 第8步弯月面方向缺失')
        if '上升' not in caps[8] or '下降' not in caps[8] or '不能反' not in caps[8]:
            fail.append('回归: 第9步毛细方向底线缺失')
        if '不是连通器' not in caps[9]:
            fail.append('回归: 第10步连通器区分缺失')
        if '流动性' not in caps[10] or '0.6' not in caps[10]:
            fail.append('回归: 第11步液晶性质或有序度数据缺失')
        for idx, key, tag in [(0,'intro1','intro'),(1,'soap2','soap-thread'),(2,'soap3','soap-loop'),(3,'micro4','micro-layer'),(4,'tension5','tension-def'),(6,'wet7','wetting'),(7,'meniscus8','meniscus'),(8,'cap9','capillary'),(10,'lc11','liquid-crystal')]:
            stt = page.evaluate(f'stateAt(BEATS[{idx}].t1-.02).S')
            if stt.get(key, {}).get('tag') != tag:
                fail.append(f'回归: 第{idx + 1}步关键图对象 {key}/{tag} 缺失')
    except Exception as e:
        fail.append(f'liquids 导览回归检查执行失败: {e}')

    try:
        facts = page.evaluate('liquidsData().facts')
        if '稀疏' not in facts['surfaceChain'] or '引力' not in facts['surfaceChain'] or '收缩' not in facts['surfaceChain']:
            fail.append('回归: 表面张力微观链条方向错误')
        if '斥力' not in facts['interior'] or '小于' not in facts['interior']:
            fail.append('回归: 内部分子力事实错误')
        if '两种物质' not in facts['wettingDepends']:
            fail.append('回归: 浸润取决于两者的事实错误')
        if facts['mercuryGlass'] != '不浸润' or facts['mercuryLead'] != '浸润' or facts['waterGlass'] != '浸润':
            fail.append('回归: 教材浸润组合事实错误')
        if '上升' not in facts['capillaryRule'] or '下降' not in facts['capillaryRule'] or '越小越明显' not in facts['capillaryRule']:
            fail.append('回归: 毛细规律事实错误')
        if '下降' not in facts['mercuryCapillary']:
            fail.append('回归: 水银毛细方向事实错误（必须是下降）')
        if facts['notCommunicatingVessels'] is not True:
            fail.append('回归: 毛细不是连通器的事实缺失')
        if '流动性' not in facts['liquidCrystal'] or '介于' not in facts['liquidCrystal']:
            fail.append('回归: 液晶定义事实错误')

        page.click('[data-lqmode="capillary"]')
        page.click('[data-lqcombo="waterGlass"]')
        setv('lqDia', 1)
        d = page.evaluate('liquidsData()')
        if d['rising'] is not True or d['meniscus'] != 'concave-up':
            fail.append('回归: 水-玻璃应上升且为凹液面')
        if '上升' not in readout() or '凹液面' not in readout():
            fail.append('回归: 水-玻璃读数缺少上升/凹液面')
        setv('lqDia', 0.5)
        hthin = abs(page.evaluate('liquidsData().height'))
        setv('lqDia', 4)
        hthick = abs(page.evaluate('liquidsData().height'))
        if not hthin > hthick:
            fail.append('回归: 管越细毛细应越明显')
        if page.evaluate('liquidsData().thinnerStronger') is not True:
            fail.append('回归: thinnerStronger 事实错误')

        page.click('[data-lqcombo="mercuryGlass"]')
        page.wait_for_timeout(30)
        d = page.evaluate('liquidsData()')
        if d['rising'] is not False or d['meniscus'] != 'convex-down':
            fail.append('回归: 水银-玻璃应下降且为凸液面（方向不能反）')
        if '下降' not in readout() or '凸液面' not in readout():
            fail.append('回归: 水银-玻璃读数缺少下降/凸液面')

        page.click('[data-lqcombo="mercuryLead"]')
        page.wait_for_timeout(30)
        d = page.evaluate('liquidsData()')
        if d['rising'] is not True or d['wetting'] is not True:
            fail.append('回归: 水银-铅应浸润上升（教材例子）')

        page.click('[data-lqmode="surface"]')
        setv('lqR', 0.9)
        d = page.evaluate('liquidsData()')
        if d['force']['attractive'] is not False or d['force']['repulsiveAtSmallR'] is not True:
            fail.append('回归: r<r₀ 应表现为斥力')
        if '斥力' not in readout():
            fail.append('回归: 表面层模式斥力读数缺失')
        setv('lqR', 1.1)
        d = page.evaluate('liquidsData()')
        if d['force']['attractive'] is not True or d['force']['attractiveAtLargeR'] is not True:
            fail.append('回归: r 略大于 r₀ 应表现为引力（表面层底线）')
        if '引力' not in readout() or '收缩' not in readout():
            fail.append('回归: 表面层模式引力/收缩链条读数缺失')
        if '稀疏' not in page.evaluate("document.getElementById('lqPanel').textContent"):
            fail.append('回归: 表面层讲解缺少稀疏→引力链条')
    except Exception as e:
        fail.append(f'liquids 实验台回归检查执行失败: {e}')
    return fail

def verify(page, url, tid):
    r = {'id': tid, 'fail': []}
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(url, wait_until='networkidle')
    page.wait_for_timeout(250)
    if errs:
        r['fail'].append(f'脚本错误: {errs[0][:120]}')
        return r
    n = page.evaluate("typeof BEATS!=='undefined'?BEATS.length:0")
    if not n:
        r['fail'].append('没有导览步骤')
        return r
    bad = page.evaluate(SWEEP_JS)
    if bad:
        r['fail'].append(f'时间线异常 {len(bad)} 处: {bad[0]}')
    # 播放控制
    page.evaluate('seek(BEATS[Math.min(5,BEATS.length-1)].t0+1,false)')
    page.click('#prev')
    page.wait_for_timeout(40)
    if page.evaluate('beatAt(t)') != page.evaluate('Math.min(5,BEATS.length-1)-1'):
        r['fail'].append('上一步按钮异常')
    page.keyboard.press('ArrowRight')
    page.wait_for_timeout(40)
    before = page.evaluate('playing')
    page.keyboard.press('Space')
    page.wait_for_timeout(40)
    if page.evaluate('playing') == before:
        r['fail'].append('空格播放异常')
    page.keyboard.press('Space')
    # 截图：首步末、末步末
    page.evaluate('seek(BEATS[0].t1-.02,false)')
    page.wait_for_timeout(60)
    page.locator('section.walk').screenshot(path=str(OUT / f'{tid}-step01.png'))
    page.evaluate(f'seek(BEATS[{n}-1].t1-.02,false)')
    page.wait_for_timeout(60)
    page.locator('section.walk').screenshot(path=str(OUT / f'{tid}-stepLast.png'))
    # 实验台
    if page.evaluate("!!document.getElementById('xscene')"):
        txt = page.evaluate("document.getElementById('xscene').textContent")
        if len(txt) < 10:
            r['fail'].append('实验台场景为空')
        if 'NaN' in txt or 'undefined' in txt:
            r['fail'].append('实验台出现 NaN/undefined')
        page.evaluate("""[...document.querySelectorAll('input[type=range]')].forEach(el=>{el.value=el.min;el.dispatchEvent(new Event('input',{bubbles:true}))})""")
        page.wait_for_timeout(60)
        txt2 = page.evaluate("document.getElementById('xscene').textContent+document.getElementById('readout').textContent")
        if 'NaN' in txt2 or 'undefined' in txt2 or '— ' in txt2:
            r['fail'].append(f'实验台最小值异常: {txt2[:80]}')
    if tid == 'wave-formation':
        try:
            r['fail'].extend(wave_formation_checks(page))
        except Exception as e:
            r['fail'].append(f'wave-formation 回归检查执行失败: {e}')
    if tid == 'wave-description':
        try:
            r['fail'].extend(wave_description_checks(page))
        except Exception as e:
            r['fail'].append(f'wave-description 回归检查执行失败: {e}')
    if tid == 'wave-reflection-refraction-diffraction':
        try:
            r['fail'].extend(wave_reflection_refraction_diffraction_checks(page))
        except Exception as e:
            r['fail'].append(f'wave-reflection-refraction-diffraction 回归检查执行失败: {e}')
    if tid == 'wave-interference':
        try:
            r['fail'].extend(wave_interference_checks(page))
        except Exception as e:
            r['fail'].append(f'wave-interference 回归检查执行失败: {e}')
    if tid == 'light-interference':
        try:
            r['fail'].extend(light_interference_checks(page))
        except Exception as e:
            r['fail'].append(f'light-interference 回归检查执行失败: {e}')
    if tid == 'light-diffraction':
        try:
            r['fail'].extend(light_diffraction_checks(page))
        except Exception as e:
            r['fail'].append(f'light-diffraction 回归检查执行失败: {e}')
    if tid == 'shm-energy':
        try:
            r['fail'].extend(shm_energy_checks(page))
        except Exception as e:
            r['fail'].append(f'shm-energy 回归检查执行失败: {e}')
    if tid == 'pendulum':
        try:
            r['fail'].extend(pendulum_checks(page))
        except Exception as e:
            r['fail'].append(f'pendulum 回归检查执行失败: {e}')
    if tid == 'simple-harmonic':
        try:
            r['fail'].extend(simple_harmonic_checks(page))
        except Exception as e:
            r['fail'].append(f'simple-harmonic 回归检查执行失败: {e}')
    if tid == 'potential-difference':
        try:
            r['fail'].extend(potential_difference_checks(page))
        except Exception as e:
            r['fail'].append(f'potential-difference 回归检查执行失败: {e}')
    if tid == 'circuit-energy':
        try:
            r['fail'].extend(circuit_energy_checks(page))
        except Exception as e:
            r['fail'].append(f'circuit-energy 回归检查执行失败: {e}')
    if tid == 'multimeter':
        try:
            r['fail'].extend(multimeter_checks(page))
        except Exception as e:
            r['fail'].append(f'multimeter 回归检查执行失败: {e}')
    if tid == 'lorentz-force':
        try:
            r['fail'].extend(lorentz_force_checks(page))
        except Exception as e:
            r['fail'].append(f'lorentz-force 回归检查执行失败: {e}')
    if tid == 'magnetic-flux':
        try:
            r['fail'].extend(magnetic_flux_checks(page))
        except Exception as e:
            r['fail'].append(f'magnetic-flux 回归检查执行失败: {e}')
    if tid == 'magnetic-field-lines':
        try:
            r['fail'].extend(magnetic_field_lines_checks(page))
        except Exception as e:
            r['fail'].append(f'magnetic-field-lines 回归检查执行失败: {e}')
    if tid == 'electromagnetic-waves-intro':
        try:
            r['fail'].extend(electromagnetic_waves_checks(page))
        except Exception as e:
            r['fail'].append(f'electromagnetic-waves-intro 回归检查执行失败: {e}')
    if tid == 'em-induction-intro':
        try:
            r['fail'].extend(em_induction_checks(page))
        except Exception as e:
            r['fail'].append(f'em-induction-intro 回归检查执行失败: {e}')
    if tid == 'energy-quantization':
        try:
            r['fail'].extend(energy_quantization_checks(page))
        except Exception as e:
            r['fail'].append(f'energy-quantization 回归检查执行失败: {e}')
    if tid == 'momentum':
        try:
            r['fail'].extend(momentum_checks(page))
        except Exception as e:
            r['fail'].append(f'momentum 回归检查执行失败: {e}')
    if tid == 'momentum-theorem':
        try:
            r['fail'].extend(momentum_theorem_checks(page))
        except Exception as e:
            r['fail'].append(f'momentum-theorem 回归检查执行失败: {e}')
    if tid == 'momentum-conservation':
        try:
            r['fail'].extend(momentum_conservation_checks(page))
        except Exception as e:
            r['fail'].append(f'momentum-conservation 回归检查执行失败: {e}')
    if tid == 'collisions':
        try:
            r['fail'].extend(collisions_checks(page))
        except Exception as e:
            r['fail'].append(f'collisions 回归检查执行失败: {e}')
    if tid == 'recoil':
        try:
            r['fail'].extend(recoil_checks(page))
        except Exception as e:
            r['fail'].append(f'recoil 回归检查执行失败: {e}')
    if tid == 'forced-vibration':
        try:
            r['fail'].extend(forced_vibration_checks(page))
        except Exception as e:
            r['fail'].append(f'forced-vibration 回归检查执行失败: {e}')
    if tid == 'doppler':
        try:
            r['fail'].extend(doppler_checks(page))
        except Exception as e:
            r['fail'].append(f'doppler 回归检查执行失败: {e}')
    if tid == 'light-refraction':
        try:
            r['fail'].extend(light_refraction_checks(page))
        except Exception as e:
            r['fail'].append(f'light-refraction 回归检查执行失败: {e}')
    if tid == 'total-internal-reflection':
        try:
            r['fail'].extend(total_internal_reflection_checks(page))
        except Exception as e:
            r['fail'].append(f'total-internal-reflection 回归检查执行失败: {e}')
    if tid == 'light-polarization':
        try:
            r['fail'].extend(light_polarization_checks(page))
        except Exception as e:
            r['fail'].append(f'light-polarization 回归检查执行失败: {e}')
    if tid == 'ampere-force':
        try:
            r['fail'].extend(ampere_force_checks(page))
        except Exception as e:
            r['fail'].append(f'ampere-force 回归检查执行失败: {e}')
    if tid == 'charged-particle-in-magnetic-field':
        try:
            r['fail'].extend(charged_particle_magnetic_checks(page))
        except Exception as e:
            r['fail'].append(f'charged-particle-in-magnetic-field 回归检查执行失败: {e}')
    if tid == 'lenz-law':
        try:
            r['fail'].extend(lenz_law_checks(page))
        except Exception as e:
            r['fail'].append(f'lenz-law 回归检查执行失败: {e}')
    if tid == 'faraday-law':
        try:
            r['fail'].extend(faraday_law_checks(page))
        except Exception as e:
            r['fail'].append(f'faraday-law 回归检查执行失败: {e}')
    if tid == 'eddy-current':
        try:
            r['fail'].extend(eddy_current_checks(page))
        except Exception as e:
            r['fail'].append(f'eddy-current 回归检查执行失败: {e}')
    if tid == 'mutual-self-induction':
        try:
            r['fail'].extend(mutual_self_induction_checks(page))
        except Exception as e:
            r['fail'].append(f'mutual-self-induction 回归检查执行失败: {e}')
    if tid == 'ac-description':
        try:
            r['fail'].extend(ac_description_checks(page))
        except Exception as e:
            r['fail'].append(f'ac-description 回归检查执行失败: {e}')
    if tid == 'electromagnetic-oscillation':
        try:
            r['fail'].extend(electromagnetic_oscillation_checks(page))
        except Exception as e:
            r['fail'].append(f'electromagnetic-oscillation 回归检查执行失败: {e}')
    if tid == 'radio-transmission':
        try:
            r['fail'].extend(radio_transmission_checks(page))
        except Exception as e:
            r['fail'].append(f'radio-transmission 回归检查执行失败: {e}')
    if tid == 'em-spectrum':
        try:
            r['fail'].extend(em_spectrum_checks(page))
        except Exception as e:
            r['fail'].append(f'em-spectrum 回归检查执行失败: {e}')
    if tid == 'sensors':
        try:
            r['fail'].extend(sensors_checks(page))
        except Exception as e:
            r['fail'].append(f'sensors 回归检查执行失败: {e}')
    if tid == 'molecular-speed-distribution':
        try:
            r['fail'].extend(molecular_speed_distribution_checks(page))
        except Exception as e:
            r['fail'].append(f'molecular-speed-distribution 回归检查执行失败: {e}')
    if tid == 'temperature-scale':
        try:
            r['fail'].extend(temperature_scale_checks(page))
        except Exception as e:
            r['fail'].append(f'temperature-scale 回归检查执行失败: {e}')
    if tid == 'isothermal':
        try:
            r['fail'].extend(isothermal_checks(page))
        except Exception as e:
            r['fail'].append(f'isothermal 回归检查执行失败: {e}')
    if tid == 'isobaric-isochoric':
        try:
            r['fail'].extend(isobaric_isochoric_checks(page))
        except Exception as e:
            r['fail'].append(f'isobaric-isochoric 回归检查执行失败: {e}')
    if tid == 'solids':
        try:
            r['fail'].extend(solids_checks(page))
        except Exception as e:
            r['fail'].append(f'solids 回归检查执行失败: {e}')
    if tid == 'liquids':
        try:
            r['fail'].extend(liquids_checks(page))
        except Exception as e:
            r['fail'].append(f'liquids 回归检查执行失败: {e}')
    if tid == 'molecular-energy':
        try:
            r['fail'].extend(molecular_energy_checks(page))
        except Exception as e:
            r['fail'].append(f'molecular-energy 回归检查执行失败: {e}')
    if tid == 'molecular-theory':
        try:
            r['fail'].extend(molecular_theory_checks(page))
        except Exception as e:
            r['fail'].append(f'molecular-theory 回归检查执行失败: {e}')
    if tid == 'em-field-waves':
        try:
            r['fail'].extend(em_field_waves_checks(page))
        except Exception as e:
            r['fail'].append(f'em-field-waves 回归检查执行失败: {e}')
    if tid == 'transformer':
        try:
            r['fail'].extend(transformer_checks(page))
        except Exception as e:
            r['fail'].append(f'transformer 回归检查执行失败: {e}')
    if tid == 'alternating-current':
        try:
            r['fail'].extend(alternating_current_checks(page))
        except Exception as e:
            r['fail'].append(f'alternating-current 回归检查执行失败: {e}')
    if tid == 'power-transmission':
        try:
            r['fail'].extend(power_transmission_checks(page))
        except Exception as e:
            r['fail'].append(f'power-transmission 回归检查执行失败: {e}')
    if tid == 'mass-spectrometer-cyclotron':
        try:
            r['fail'].extend(mass_spectrometer_cyclotron_checks(page))
        except Exception as e:
            r['fail'].append(f'mass-spectrometer-cyclotron 回归检查执行失败: {e}')
    if errs:
        r['fail'].append(f'运行期脚本错误: {errs[0][:120]}')
    return r


def main():
    from playwright.sync_api import sync_playwright
    ids = sys.argv[1:]
    if not ids:
        ids = sorted(p.stem for p in (ROOT / 'site' / 'topics').glob('*.html'))
    results = []
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        for tid in ids:
            for scheme in ['dark', 'light']:
                page = b.new_page(viewport={'width': 1100, 'height': 1350}, color_scheme=scheme)
                url = (ROOT / 'site' / 'topics' / f'{tid}.html').as_uri()
                r = verify(page, url, tid)
                r['scheme'] = scheme
                results.append(r)
                page.close()
        b.close()
    failed = [r for r in results if r['fail']]
    for r in results:
        status = 'PASS' if not r['fail'] else 'FAIL'
        print(f"{status} {r['id']} ({r['scheme']})" + ((' — ' + '; '.join(r['fail'])) if r['fail'] else ''))
    print(f'\n{len(results)-len(failed)}/{len(results)} passed')
    (OUT / 'verify-report.json').write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding='utf-8')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

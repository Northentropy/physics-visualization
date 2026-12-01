"""生成知识点注册表 data/topics.json 和人教版节→知识点映射 data/topic-map.json。
一次性脚本，后续维护直接编辑 JSON。"""
import json
from pathlib import Path

DATA = Path(r'E:\物理可视化\data')

T = [
    # 运动学
    ("point-mass-reference", "质点与参考系", "运动学"), ("time-displacement", "时间与位移", "运动学"),
    ("velocity", "速度", "运动学"), ("acceleration", "加速度", "运动学"),
    ("velocity-time", "匀变速直线运动的速度与时间", "运动学"), ("displacement-time", "匀变速直线运动的位移与时间", "运动学"),
    ("free-fall", "自由落体运动", "运动学"),
    # 相互作用与牛顿定律
    ("gravity-elasticity", "重力与弹力", "相互作用与牛顿定律"), ("friction", "摩擦力", "相互作用与牛顿定律"),
    ("newton-third", "牛顿第三定律", "相互作用与牛顿定律"), ("force-composition", "力的合成与分解", "相互作用与牛顿定律"),
    ("force-equilibrium", "共点力的平衡", "相互作用与牛顿定律"), ("newton-first", "牛顿第一定律", "相互作用与牛顿定律"),
    ("newton-second", "牛顿第二定律", "相互作用与牛顿定律"), ("units", "力学单位制", "相互作用与牛顿定律"),
    ("newton-applications", "牛顿运动定律的应用", "相互作用与牛顿定律"), ("weightlessness", "超重和失重", "相互作用与牛顿定律"),
    # 曲线运动与万有引力
    ("curvilinear-motion", "曲线运动", "曲线运动与万有引力"), ("motion-composition", "运动的合成与分解", "曲线运动与万有引力"),
    ("projectile-motion", "抛体运动的规律", "曲线运动与万有引力"), ("circular-motion", "圆周运动", "曲线运动与万有引力"),
    ("centripetal-force", "向心力", "曲线运动与万有引力"), ("centripetal-acceleration", "向心加速度", "曲线运动与万有引力"),
    ("circular-applications", "生活中的圆周运动", "曲线运动与万有引力"), ("planetary-motion", "行星的运动", "曲线运动与万有引力"),
    ("gravitation", "万有引力定律", "曲线运动与万有引力"), ("gravitation-achievements", "万有引力理论的成就", "曲线运动与万有引力"),
    ("spaceflight", "宇宙航行", "曲线运动与万有引力"), ("relativity-intro", "相对论时空观与牛顿力学的局限性", "曲线运动与万有引力"),
    # 机械能
    ("work-power", "功与功率", "机械能"), ("gravitational-pe", "重力势能", "机械能"),
    ("kinetic-energy-theorem", "动能和动能定理", "机械能"), ("mechanical-energy-conservation", "机械能守恒定律", "机械能"),
    # 静电场
    ("electric-charge", "电荷", "静电场"), ("coulombs-law", "库仑定律", "静电场"),
    ("electric-field", "电场与电场强度", "静电场"), ("electrostatic-applications", "静电的防止与利用", "静电场"),
    ("electric-potential-energy", "电势能和电势", "静电场"), ("potential-difference", "电势差", "静电场"),
    ("field-potential-relation", "电势差与电场强度的关系", "静电场"), ("capacitance", "电容器的电容", "静电场"),
    ("charged-particle-in-field", "带电粒子在电场中的运动", "静电场"),
    # 电路
    ("circuit-basics", "电路与电阻", "电路"), ("multimeter", "多用电表的使用", "电路"),
    ("circuit-energy", "电路中的能量转化", "电路"), ("closed-circuit-ohm", "闭合电路的欧姆定律", "电路"),
    ("energy-sustainability", "能源与可持续发展", "电路"),
    # 磁场与电磁现象初步
    ("magnetic-field-lines", "磁场与磁感线", "磁场与电磁现象初步"), ("magnetic-flux", "磁感应强度与磁通量", "磁场与电磁现象初步"),
    ("em-induction-intro", "电磁感应现象及应用", "磁场与电磁现象初步"), ("electromagnetic-waves-intro", "电磁波的发现及应用", "磁场与电磁现象初步"),
    ("energy-quantization", "能量量子化", "磁场与电磁现象初步"),
    # 动量
    ("momentum", "动量", "动量"), ("momentum-theorem", "动量定理", "动量"),
    ("momentum-conservation", "动量守恒定律", "动量"), ("collisions", "弹性碰撞和非弹性碰撞", "动量"),
    ("recoil", "反冲现象与火箭", "动量"),
    # 机械振动
    ("simple-harmonic", "简谐运动", "机械振动"), ("shm-description", "简谐运动的描述", "机械振动"),
    ("shm-energy", "简谐运动的回复力和能量", "机械振动"), ("pendulum", "单摆", "机械振动"),
    ("forced-vibration", "受迫振动与共振", "机械振动"),
    # 机械波
    ("wave-formation", "波的形成", "机械波"), ("wave-description", "波的描述", "机械波"),
    ("wave-reflection-refraction-diffraction", "波的反射、折射和衍射", "机械波"), ("wave-interference", "波的干涉", "机械波"),
    ("doppler", "多普勒效应", "机械波"),
    # 光学
    ("light-refraction", "光的折射", "光学"), ("total-internal-reflection", "全反射", "光学"),
    ("light-interference", "光的干涉", "光学"), ("light-diffraction", "光的衍射", "光学"),
    ("light-polarization", "光的偏振与激光", "光学"),
    # 磁场力与电磁感应
    ("ampere-force", "磁场对通电导线的作用力", "磁场力与电磁感应"), ("lorentz-force", "磁场对运动电荷的作用力", "磁场力与电磁感应"),
    ("charged-particle-in-magnetic-field", "带电粒子在匀强磁场中的运动", "磁场力与电磁感应"), ("mass-spectrometer-cyclotron", "质谱仪与回旋加速器", "磁场力与电磁感应"),
    ("lenz-law", "楞次定律", "磁场力与电磁感应"), ("faraday-law", "法拉第电磁感应定律", "磁场力与电磁感应"),
    ("eddy-current", "涡流、电磁阻尼和电磁驱动", "磁场力与电磁感应"), ("mutual-self-induction", "互感和自感", "磁场力与电磁感应"),
    # 交变电流与电磁波
    ("alternating-current", "交变电流", "交变电流与电磁波"), ("ac-description", "交变电流的描述", "交变电流与电磁波"),
    ("transformer", "变压器", "交变电流与电磁波"), ("power-transmission", "电能的输送", "交变电流与电磁波"),
    ("electromagnetic-oscillation", "电磁振荡", "交变电流与电磁波"), ("em-field-waves", "电磁场与电磁波", "交变电流与电磁波"),
    ("radio-transmission", "无线电波的发射和接收", "交变电流与电磁波"), ("em-spectrum", "电磁波谱", "交变电流与电磁波"),
    ("sensors", "传感器及其应用", "交变电流与电磁波"),
    # 热学
    ("molecular-theory", "分子动理论的基本内容", "热学"), ("molecular-speed-distribution", "分子运动速率分布规律", "热学"),
    ("molecular-energy", "分子动能和分子势能", "热学"), ("temperature-scale", "温度和温标", "热学"),
    ("isothermal", "气体的等温变化", "热学"), ("isobaric-isochoric", "气体的等压变化和等容变化", "热学"),
    ("solids", "固体", "热学"), ("liquids", "液体", "热学"),
    ("work-heat-internal-energy", "功、热和内能的改变", "热学"), ("thermodynamics-first", "热力学第一定律与能量守恒", "热学"),
    ("thermodynamics-second", "热力学第二定律", "热学"),
    # 原子与原子核
    ("blackbody-radiation", "普朗克黑体辐射理论", "原子与原子核"), ("photoelectric-effect", "光电效应", "原子与原子核"),
    ("atomic-nuclear-model", "原子的核式结构模型", "原子与原子核"), ("hydrogen-spectrum-bohr", "氢原子光谱和玻尔的原子模型", "原子与原子核"),
    ("matter-waves", "粒子的波动性和量子力学的建立", "原子与原子核"), ("nucleus-composition", "原子核的组成", "原子与原子核"),
    ("radioactive-decay", "放射性元素的衰变", "原子与原子核"), ("nuclear-force-binding-energy", "核力与结合能", "原子与原子核"),
    ("fission-fusion", "核裂变与核聚变", "原子与原子核"), ("elementary-particles", "“基本”粒子", "原子与原子核"),
]

topics = {"topics": [{"id": i, "title": t, "area": a} for i, t, a in T]}
(DATA / 'topics.json').write_text(json.dumps(topics, ensure_ascii=False, indent=1), encoding='utf-8')
print('topics:', len(T))

M = {}
def m(vol, ch, sec, ids):
    M['人教版|' + vol + '|' + ch + '|' + sec] = ids

B1, B2, B3 = '必修第一册', '必修第二册', '必修第三册'
X1, X2, X3 = '选择性必修第一册', '选择性必修第二册', '选择性必修第三册'

c1, c2, c3, c4 = '第一章 运动的描述', '第二章 匀变速直线运动的研究', '第三章 相互作用——力', '第四章 运动和力的关系'
m(B1, c1, '1.质点 参考系', ['point-mass-reference']); m(B1, c1, '2.时间 位移', ['time-displacement'])
m(B1, c1, '3.位置变化快慢的描述——速度', ['velocity']); m(B1, c1, '4.速度变化快慢的描述——加速度', ['acceleration'])
m(B1, c2, '1.实验：探究小车速度随时间变化的规律', ['velocity-time']); m(B1, c2, '2.匀变速直线运动的速度与时间的关系', ['velocity-time'])
m(B1, c2, '3.匀变速直线运动的位移与时间的关系', ['displacement-time']); m(B1, c2, '4.自由落体运动', ['free-fall'])
m(B1, c3, '1.重力与弹力', ['gravity-elasticity']); m(B1, c3, '2.摩擦力', ['friction']); m(B1, c3, '3.牛顿第三定律', ['newton-third'])
m(B1, c3, '4.力的合成和分解', ['force-composition']); m(B1, c3, '5.共点力的平衡', ['force-equilibrium'])
m(B1, c4, '1.牛顿第一定律', ['newton-first']); m(B1, c4, '2.实验：探究加速度与力、质量的关系', ['newton-second'])
m(B1, c4, '3.牛顿第二定律', ['newton-second']); m(B1, c4, '4.力学单位制', ['units'])
m(B1, c4, '5.牛顿运动定律的应用', ['newton-applications']); m(B1, c4, '6.超重和失重', ['weightlessness'])

c5, c6, c7, c8 = '第五章 抛体运动', '第六章 圆周运动', '第七章 万有引力与宇宙航行', '第八章 机械能守恒定律'
m(B2, c5, '1.曲线运动', ['curvilinear-motion']); m(B2, c5, '2.运动的合成与分解', ['motion-composition'])
m(B2, c5, '3.实验：探究平抛运动的特点', ['projectile-motion']); m(B2, c5, '4.抛体运动的规律', ['projectile-motion'])
m(B2, c6, '1.圆周运动', ['circular-motion']); m(B2, c6, '2.向心力', ['centripetal-force'])
m(B2, c6, '3.向心加速度', ['centripetal-acceleration']); m(B2, c6, '4.生活中的圆周运动', ['circular-applications'])
m(B2, c7, '1.行星的运动', ['planetary-motion']); m(B2, c7, '2.万有引力定律', ['gravitation'])
m(B2, c7, '3.万有引力理论的成就', ['gravitation-achievements']); m(B2, c7, '4.宇宙航行', ['spaceflight'])
m(B2, c7, '5.相对论时空观与牛顿力学的局限性', ['relativity-intro'])
m(B2, c8, '1.功与功率', ['work-power']); m(B2, c8, '2.重力势能', ['gravitational-pe'])
m(B2, c8, '3.动能和动能定理', ['kinetic-energy-theorem']); m(B2, c8, '4.机械能守恒定律', ['mechanical-energy-conservation'])
m(B2, c8, '5.实验：验证机械能守恒定律', ['mechanical-energy-conservation'])

c9 = '第九章 静电场及其应用'; c10 = '第十章 静电场中的能量'; c11 = '第十一章 电路及其应用'
c12 = '第十二章 电能 能量守恒定律'; c13 = '第十三章 电磁感应与电磁波初步'
m(B3, c9, '1.电荷', ['electric-charge']); m(B3, c9, '2.库仑定律', ['coulombs-law'])
m(B3, c9, '3.电场 电场强度', ['electric-field']); m(B3, c9, '4.静电的防止与利用', ['electrostatic-applications'])
m(B3, c10, '1.电势能和电势', ['electric-potential-energy']); m(B3, c10, '2.电势差', ['potential-difference'])
m(B3, c10, '3.电势差与电场强度的关系', ['field-potential-relation']); m(B3, c10, '4.电容器的电容', ['capacitance'])
m(B3, c10, '5.带电粒子在电场中的运动', ['charged-particle-in-field'])
m(B3, c11, '1.电源和电流', ['circuit-basics']); m(B3, c11, '2.导体的电阻', ['circuit-basics'])
m(B3, c11, '3.实验：导体电阻率的测量', ['circuit-basics']); m(B3, c11, '4.串联电路和并联电路', ['circuit-basics'])
m(B3, c11, '5.实验：练习使用多用电表', ['multimeter'])
m(B3, c12, '1.电路中的能量转化', ['circuit-energy']); m(B3, c12, '2.闭合电路的欧姆定律', ['closed-circuit-ohm'])
m(B3, c12, '3.实验：电池电动势和内阻的测量', ['closed-circuit-ohm']); m(B3, c12, '4.能源与可持续发展', ['energy-sustainability'])
m(B3, c13, '1.磁场 磁感线', ['magnetic-field-lines']); m(B3, c13, '2.磁感应强度 磁通量', ['magnetic-flux'])
m(B3, c13, '3.电磁感应现象及应用', ['em-induction-intro']); m(B3, c13, '4.电磁波的发现及应用', ['electromagnetic-waves-intro'])
m(B3, c13, '5.能量量子化', ['energy-quantization'])

a1, a2, a3, a4 = '第一章 动量守恒定律', '第二章 机械振动', '第三章 机械波', '第四章 光'
m(X1, a1, '1.动量', ['momentum']); m(X1, a1, '2.动量定理', ['momentum-theorem'])
m(X1, a1, '3.动量守恒定律', ['momentum-conservation']); m(X1, a1, '4.实验：验证动量守恒定律', ['momentum-conservation'])
m(X1, a1, '5.弹性碰撞和非弹性碰撞', ['collisions']); m(X1, a1, '6.反冲现象 火箭', ['recoil'])
m(X1, a2, '1.简谐运动', ['simple-harmonic']); m(X1, a2, '2.简谐运动的描述', ['shm-description'])
m(X1, a2, '3.简谐运动的回复力和能量', ['shm-energy']); m(X1, a2, '4.单摆', ['pendulum'])
m(X1, a2, '5.实验：用单摆测量重力加速度', ['pendulum']); m(X1, a2, '6.受迫振动 共振', ['forced-vibration'])
m(X1, a3, '1.波的形成', ['wave-formation']); m(X1, a3, '2.波的描述', ['wave-description'])
m(X1, a3, '3.波的反射、折射和衍射', ['wave-reflection-refraction-diffraction']); m(X1, a3, '4.波的干涉', ['wave-interference'])
m(X1, a3, '5.多普勒效应', ['doppler'])
m(X1, a4, '1.光的折射', ['light-refraction']); m(X1, a4, '2.全反射', ['total-internal-reflection'])
m(X1, a4, '3.光的干涉', ['light-interference']); m(X1, a4, '4.实验：用双缝干涉测量光的波长', ['light-interference'])
m(X1, a4, '5.光的衍射', ['light-diffraction']); m(X1, a4, '6.光的偏振 激光', ['light-polarization'])

y1, y2, y3, y4, y5 = '第一章 安培力与洛伦兹力', '第二章 电磁感应', '第三章 交变电流', '第四章 电磁振荡与电磁波', '第五章 传感器'
m(X2, y1, '1.磁场对通电导线的作用力', ['ampere-force']); m(X2, y1, '2.磁场对运动电荷的作用力', ['lorentz-force'])
m(X2, y1, '3.带电粒子在匀强磁场中的运动', ['charged-particle-in-magnetic-field']); m(X2, y1, '4.质谱仪与回旋加速器', ['mass-spectrometer-cyclotron'])
m(X2, y2, '1.楞次定律', ['lenz-law']); m(X2, y2, '2.法拉第电磁感应定律', ['faraday-law'])
m(X2, y2, '3.涡流、电磁阻尼和电磁驱动', ['eddy-current']); m(X2, y2, '4.互感和自感', ['mutual-self-induction'])
m(X2, y3, '1.交变电流', ['alternating-current']); m(X2, y3, '2.交变电流的描述', ['ac-description'])
m(X2, y3, '3.变压器', ['transformer']); m(X2, y3, '4.电能的输送', ['power-transmission'])
m(X2, y4, '1.电磁振荡', ['electromagnetic-oscillation']); m(X2, y4, '2.电磁场与电磁波', ['em-field-waves'])
m(X2, y4, '3.无线电波的发射和接收', ['radio-transmission']); m(X2, y4, '4.电磁波谱', ['em-spectrum'])
m(X2, y5, '1.认识传感器', ['sensors']); m(X2, y5, '2.常见传感器的工作原理及应用', ['sensors'])
m(X2, y5, '3.利用传感器制作简单的自动控制装置', ['sensors'])

z1, z2, z3 = '第一章 分子动理论', '第二章 气体、固体和液体', '第三章 热力学定律'
z4, z5 = '第四章 原子结构和波粒二象性', '第五章 原子核'
m(X3, z1, '1.分子动理论的基本内容', ['molecular-theory']); m(X3, z1, '2.实验：用油膜法估测油酸分子的大小', ['molecular-theory'])
m(X3, z1, '3.分子运动速率分布规律', ['molecular-speed-distribution']); m(X3, z1, '4.分子动能和分子势能', ['molecular-energy'])
m(X3, z2, '1.温度和温标', ['temperature-scale']); m(X3, z2, '2.气体的等温变化', ['isothermal'])
m(X3, z2, '3.气体的等压变化和等容变化', ['isobaric-isochoric']); m(X3, z2, '4.固体', ['solids']); m(X3, z2, '5.液体', ['liquids'])
m(X3, z3, '1.功、热和内能的改变', ['work-heat-internal-energy']); m(X3, z3, '2.热力学第一定律', ['thermodynamics-first'])
m(X3, z3, '3.能量守恒定律', ['thermodynamics-first']); m(X3, z3, '4.热力学第二定律', ['thermodynamics-second'])
m(X3, z4, '1.普朗克黑体辐射理论', ['blackbody-radiation']); m(X3, z4, '2.光电效应', ['photoelectric-effect'])
m(X3, z4, '3.原子的核式结构模型', ['atomic-nuclear-model']); m(X3, z4, '4.氢原子光谱和玻尔的原子模型', ['hydrogen-spectrum-bohr'])
m(X3, z4, '5.粒子的波动性和量子力学的建立', ['matter-waves'])
m(X3, z5, '1.原子核的组成', ['nucleus-composition']); m(X3, z5, '2.放射性元素的衰变', ['radioactive-decay'])
m(X3, z5, '3.核力与结合能', ['nuclear-force-binding-energy']); m(X3, z5, '4.核裂变与核聚变', ['fission-fusion'])
m(X3, z5, '5.“基本”粒子', ['elementary-particles'])

(DATA / 'topic-map.json').write_text(json.dumps(M, ensure_ascii=False, indent=1), encoding='utf-8')
print('mapped sections:', len(M))

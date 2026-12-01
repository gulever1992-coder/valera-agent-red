# Делает tools/p3b/editor.html из редактора финального босса (tools/p10/sem3/editor.html) под таракана ур.3.
# Перезапуск после правок исходного редактора: py tools/p3b/make_editor.py
import re
s = open('tools/p10/sem3/editor.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c >= 1, 'нет: ' + a[:60]
    s = s.replace(a, b) if n == 0 else s.replace(a, b, n)
rep('<title>Редактор фазы 3</title>', '<title>Редактор таракана (ур.3)</title>')
rep("const ROOT = '../../../', SRV = 'http://localhost:18803'", "const ROOT = '../../', SRV = 'http://localhost:18804'")
rep("js/sem3_data.js'", "js/roach3_data.js'", 0)
rep('D = JSON.parse(JSON.stringify(L10.SEM3))', 'D = JSON.parse(JSON.stringify(window.ROACH3))')
rep("'assets/l10/sem3/'", "'assets/l3/roach3/'", 0)
rep("'art_src/l10/sem3/src/'", "'art_src/l3boss/roach3/src/'", 0)
rep('    <button data-t="scene">🌊 Сцена</button>\n', '')
rep("ctx.fillStyle = 'rgba(30,90,140,0.35)'", "ctx.fillStyle = 'rgba(120,100,80,0.25)'")
rep("if (!liveSem) { liveSem = new L10.Sem3(", "if (!L10.Sem3) live = false; else if (!liveSem) { liveSem = new L10.Sem3(")
rep('<script src="scene.js"></script>', '<script>let W = null, LAY = null; async function saveScene() {} function loadGame() {} function sceneSide() { return \'\'; } function sceneWire() {} function drawOverlay() {}</script>')
rep('readSem().then(boot)', 'boot()')
rep("(запущен ли «Редактор фазы 3.bat»?)", "(запущен ли сервер: py tools/p3b/roach_server.py ?)")
rep("Вкладка «Сцена» — посмотреть.", "Открой игру ?l3boss — посмотреть.")
# имена анимаций, точек и частей
s = re.sub(r"const CLIPN = \{.*?\};", "const CLIPN = { idle: 'покой (дыхание, затяжка — всегда под низом)', stomp: 'топот (удары ног 0.74 и 1.84 с)', paper: 'газетой хлоп (удар 0.66–0.86 с)', smoke: 'затяжка и кольца дыма (1.6/1.75/1.9 с)', laugh: 'ржёт (уязвим)', anger: 'злится', punch: 'кулак правый (удар 0.5–0.7 с)', punchL: 'кулак левый (удар 0.5–0.7 с)', spit: 'плевок кислотой (0.84 с)', fan: 'веер кислоты (0.84 с)', trans: 'смена фазы (лапы отлетают 0.6 с)', sink: 'тонет в унитазе' };", s, flags=re.S)
s = re.sub(r"const EZ_CLIPS = \[.*?\]\];", "const EZ_CLIPS = [['idle', 'Сидит, курит'], ['stomp', 'Топот ногами'], ['paper', 'Газетой хлоп'], ['smoke', 'Кольца дыма'], ['laugh', 'Ржёт'], ['anger', 'Злится'], ['punch', 'Кулак правый'], ['punchL', 'Кулак левый'], ['spit', 'Плевок кислотой'], ['fan', 'Веер кислоты'], ['trans', 'Смена фазы'], ['sink', 'Тонет']];", s, flags=re.S)
s = re.sub(r"const PTN = \{.*?\};", "const PTN = { e: 'глаз 1', e2: 'глаз 2', m: 'рот', paper: 'газета', cig: 'сигарета' };", s, flags=re.S)
rep("return ({ body: 'тело',", "return ({ legL: 'нога левая', legR: 'нога правая', antL: 'ус левый', antR: 'ус правый', uL1: 'верх-лев плечо', uL2: 'верх-лев предплечье', uL3: 'верх-лев кисть', uR1: 'верх-прав плечо', uR2: 'верх-прав предплечье', uR3: 'верх-прав кисть', lL1: 'низ-лев плечо', lL2: 'низ-лев предплечье', lL3: 'низ-лев кисть (газета)', lR1: 'низ-прав плечо', lR2: 'низ-прав предплечье', lR3: 'низ-прав кисть (сигарета)', body: 'тело',")
open('tools/p3b/editor.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))

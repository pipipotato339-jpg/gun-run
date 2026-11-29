import asyncio, json, sys, time
from playwright.async_api import async_playwright
URL = 'file:///home/claude/zaruba/dist/zaruba.html'
OUT = '/home/claude/zaruba/test/shots/'
OVERFLOW_JS = r"""
() => {
  const bad = [];
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  document.querySelectorAll('.fit, .btn .lbl').forEach((el) => {
    if (!vis(el)) return;
    if (el.scrollWidth > el.clientWidth + 2) bad.push({ t: 'clip', txt: el.textContent.trim().slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth });
  });
  document.querySelectorAll('.btn').forEach((b) => {
    if (!vis(b)) return;
    const br = b.getBoundingClientRect();
    b.querySelectorAll('.lbl').forEach((l) => { const r = l.getBoundingClientRect(); if (r.left < br.left - 2 || r.right > br.right + 2 || r.top < br.top - 2 || r.bottom > br.bottom + 2) bad.push({ t: 'out', txt: l.textContent.trim().slice(0, 40) }); });
  });
  // текст обрізаний до мінімального шрифту
  document.querySelectorAll('.fit').forEach((el) => { if (!vis(el)) return; const fs = parseFloat(el.style.fontSize || '0'), base = +el.dataset.fs || 0; if (base && fs && fs <= base * 0.5 + 0.1 && el.scrollWidth > el.clientWidth + 1) bad.push({ t: 'min', txt: el.textContent.trim().slice(0, 40) }); });
  return bad;
}
"""
async def main():
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 915, 'height': 412}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        await page.goto(URL)
        await page.wait_for_function('window.__zaruba && window.__zaruba.UI.loaded', timeout=15000)
        await page.screenshot(path=OUT + '01_load.png')
        await page.mouse.click(400, 200)
        await page.wait_for_timeout(900)
        # закрити календар, якщо відкрився
        await page.screenshot(path=OUT + '02_calendar.png')
        await page.evaluate("() => { const m = document.getElementById('modal'); if (m.classList.contains('on')) window.__zaruba.ACT.calClaim(); }")
        await page.wait_for_timeout(500)
        await page.screenshot(path=OUT + '03_rewards.png')
        await page.evaluate("() => { if (document.getElementById('modal').classList.contains('on')) document.querySelector('#modal .mfoot .btn').click(); }")
        await page.wait_for_timeout(400)
        await page.screenshot(path=OUT + '04_lobby.png')
        report = {}
        report['lobby'] = await page.evaluate(OVERFLOW_JS)
        screens = [('brawlers', None), ('brawler', 'klepka'), ('brawler', 'kometa'), ('modes', None), ('shop', None), ('pass', None), ('quests', None), ('road', None), ('ranked', None), ('profile', None), ('friends', None), ('club', None), ('news', None)]
        for i, (s, arg) in enumerate(screens):
            await page.evaluate(f"() => window.__zaruba.UI.show('{s}', {json.dumps(arg)})")
            await page.wait_for_timeout(350)
            await page.screenshot(path=OUT + f'1{i:02d}_{s}{"_" + arg if arg else ""}.png')
            report[s + (arg or '')] = await page.evaluate(OVERFLOW_JS)
        # модалки
        for name, js in [('settings', 'ACT.settings()'), ('menu', 'ACT.menu()'), ('calendar2', 'ACT.calendar()'), ('modeinfo', "ACT.modeInfo('gem')"), ('howto', 'ACT.howto()'), ('slot', 'ACT.slot(0)')]:
            await page.evaluate(f"() => {{ window.__zaruba.UI.show('lobby'); const ACT = window.__zaruba.ACT; {js}; }}")
            await page.wait_for_timeout(300)
            await page.screenshot(path=OUT + f'2_{name}.png')
            report['modal_' + name] = await page.evaluate(OVERFLOW_JS)
            await page.evaluate("() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML=''; }")
        # запросити друга і показати лобі з другом
        await page.evaluate("() => { const z = window.__zaruba; const f = z.S.friends.find(x => x.st === 'on'); z.ACT.invite(f.id); z.UI.show('lobby'); }")
        await page.wait_for_timeout(500)
        await page.screenshot(path=OUT + '05_lobby_friend.png')
        # бій у кожному режимі
        modes = ['gem', 'ball', 'bounty', 'heist', 'zone', 'knockout', 'solo', 'duo', 'training']
        for m in modes:
            await page.evaluate(f"() => {{ const z = window.__zaruba; z.UI.show('lobby'); z.S.mode = '{m}'; z.UI.launch('{m}', false); }}")
            await page.wait_for_timeout(400)
            if m == 'gem':
                await page.screenshot(path=OUT + '30_vs.png')
            await page.evaluate("() => { const z = window.__zaruba; if (z.UI.overlays.vs) z.UI.enterBattle(); }")
            await page.wait_for_timeout(300)
            # автогра гравцем + реальний рендер
            await page.evaluate("() => { const z = window.__zaruba; z.G.player.bot = z.makeAI(0.75); }")
            await page.wait_for_timeout(5200 if m in ('gem', 'solo') else 2600)
            await page.screenshot(path=OUT + f'31_battle_{m}.png')
            report['battle_' + m] = await page.evaluate(OVERFLOW_JS)
            # прискорена симуляція до кінця
            res = await page.evaluate("""() => { const z = window.__zaruba; let n = 0; while (z.G && !z.G.over && n < 60*400) { z.updateMatch(1/60); n++; } return { over: z.G ? z.G.over : null, n, res: z.UI.overlays.result }; }""")
            report['end_' + m] = res
            await page.wait_for_timeout(500)
            if m in ('gem', 'solo'):
                await page.screenshot(path=OUT + f'32_result_{m}.png')
                report['result_' + m] = await page.evaluate(OVERFLOW_JS)
            await page.evaluate("() => { const z = window.__zaruba; if (z.UI.overlays.result) z.UI.exitBattle(false); else if (z.G) z.UI.exitBattle(false); }")
            await page.wait_for_timeout(400)
        # скриня
        await page.evaluate("() => { const z = window.__zaruba; z.S.drops.push('rare'); z.UI.openDrop(); }")
        await page.wait_for_timeout(400)
        await page.screenshot(path=OUT + '40_drop.png')
        for k in range(4):
            await page.evaluate("() => window.__zaruba.ACT.dropTap()")
            await page.wait_for_timeout(200)
        await page.wait_for_timeout(700)
        await page.screenshot(path=OUT + '41_drop_open.png')
        report['drop'] = await page.evaluate(OVERFLOW_JS)
        while True:
            more = await page.evaluate("() => { const z = window.__zaruba; if (!z.UI.overlays.drop) return false; z.ACT.dropDone(); return z.UI.overlays.drop; }")
            if not more: break
            for k in range(4):
                await page.evaluate("() => window.__zaruba.ACT.dropTap()")
                await page.wait_for_timeout(120)
            await page.wait_for_timeout(600)
        # реальний дотик по кнопці атаки в бою
        await page.evaluate("() => { const z = window.__zaruba; z.UI.launch('training', false); }")
        await page.wait_for_timeout(600)
        info = await page.evaluate("() => { const r = document.getElementById('cAtk').getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2, ammo: window.__zaruba.G.player.ammo }; }")
        await page.touchscreen.tap(info['x'], info['y'])
        await page.wait_for_timeout(500)
        after = await page.evaluate("() => ({ ammo: window.__zaruba.G.player.ammo, projs: window.__zaruba.G.projs.length })")
        report['touch_attack'] = {'before': info['ammo'], 'after': after}
        await page.screenshot(path=OUT + '50_training_tap.png')
        await page.evaluate("() => window.__zaruba.UI.exitBattle(false)")
        await ctx.close()
        # портретна орієнтація
        ctx2 = await b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2, has_touch=True, is_mobile=True)
        p2 = await ctx2.new_page()
        p2.on('pageerror', lambda e: errors.append('pageerror(portrait): ' + str(e)))
        await p2.goto(URL)
        await p2.wait_for_function('window.__zaruba && window.__zaruba.UI.loaded', timeout=15000)
        await p2.evaluate("() => window.__zaruba.ACT.start()")
        await p2.wait_for_timeout(800)
        await p2.evaluate("() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML=''; }")
        await p2.screenshot(path=OUT + '60_portrait.png')
        report['portrait'] = await p2.evaluate(OVERFLOW_JS)
        await ctx2.close()
        # десктоп
        ctx3 = await b.new_context(viewport={'width': 1366, 'height': 768}, device_scale_factor=1)
        p3 = await ctx3.new_page()
        p3.on('pageerror', lambda e: errors.append('pageerror(desktop): ' + str(e)))
        await p3.goto(URL)
        await p3.wait_for_function('window.__zaruba && window.__zaruba.UI.loaded', timeout=15000)
        await p3.evaluate("() => window.__zaruba.ACT.start()")
        await p3.wait_for_timeout(800)
        await p3.evaluate("() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML=''; }")
        await p3.screenshot(path=OUT + '70_desktop_lobby.png')
        report['desktop'] = await p3.evaluate(OVERFLOW_JS)
        await p3.evaluate("() => { const z = window.__zaruba; z.UI.launch('gem', false); }")
        await p3.wait_for_timeout(6200)
        await p3.keyboard.down('w'); await p3.wait_for_timeout(700); await p3.keyboard.up('w')
        await p3.mouse.move(900, 300); await p3.mouse.down(); await p3.wait_for_timeout(200)
        await p3.screenshot(path=OUT + '71_desktop_aim.png')
        await p3.mouse.up(); await p3.wait_for_timeout(1500)
        await p3.screenshot(path=OUT + '72_desktop_battle.png')
        report['desktop_battle'] = await p3.evaluate("() => ({ y: window.__zaruba.G.player.y, ammo: window.__zaruba.G.player.ammo, state: window.__zaruba.G.state })")
        await ctx3.close()
        await b.close()
    print('ERRORS:', json.dumps(errors[:40], ensure_ascii=False, indent=1))
    for k, v in report.items():
        if isinstance(v, list):
            if v: print('OVERFLOW', k, json.dumps(v[:12], ensure_ascii=False))
        else: print(k, json.dumps(v, ensure_ascii=False))
asyncio.run(main())

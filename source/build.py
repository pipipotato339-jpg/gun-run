import hashlib, json, pathlib, re, shutil, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent / 'tools'))
import i18n
root = pathlib.Path(__file__).parent
src = root / 'src'
order = ['00-util.js','01-data.js','02-audio.js','03-art.js','04-engine.js','05-ai.js','06-render.js','07-input.js','08-hud.js','09-prog.js','10-ui.js','11-main.js','12-hudedit.js','13-event.js','15-online.js','16-three.js','17-party.js','19-horror.js','20-collect.js','21-menu.js','22-wild.js','23-wild2.js','24-wild3.js','25-more.js','26-fresh.js','27-build.js','28-world.js','29-modes.js','30-extra.js','31-net2.js','32-party2.js','33-admin.js','34-story.js','35-storydata.js','36-storyfight.js','37-maze.js','38-puzzle.js','39-world.js','40-storyfx.js','41-hub.js','42-storyplus.js','43-isles.js','44-mechs.js','45-misc.js','46-chat.js','47-mech2.js','48-maker.js','49-story2.js','50-p2walk.js','51-p2boss.js','52-p2more.js','53-update.js','54-p2world.js','55-p2tune.js','56-vfx.js','57-secret.js','58-loadscreen.js','59-p2lobby.js','60-p2cine.js','61-p2save.js','62-admin2.js','63-p2fun.js','64-art2.js','65-icons.js','66-wild100.js','67-admgift.js','68-part3.js','69-polish.js','70-mastery.js','71-isfix.js','72-homein.js','73-rooms.js','74-netfix.js','75-botbattle.js','76-rejoin.js','77-emotes.js','78-tutorial.js','79-clubs.js','80-fixes.js','81-model3.js','82-model3b.js','83-model3c.js','84-shoot.js','85-newyear.js','86-fix2.js','87-ui2.js','18-lang.js']
js = '\n'.join((src / f).read_text(encoding='utf8') for f in order)
js, UK = i18n.transform(js)
for m in re.finditer(r'>([^<>]*[А-Яа-яІіЇїЄєҐґ][^<>]*)<', (src / 'index.html').read_text(encoding='utf8')):
    t = m.group(1).strip()
    if t and t not in UK: UK.append(t)
for m in re.finditer(r'(?:aria-label|placeholder|data-t)="([^"]*[А-Яа-яІіЇїЄєҐґ][^"]*)"', (src / 'index.html').read_text(encoding='utf8')):
    if m.group(1) not in UK: UK.append(m.group(1))
TR, MISS = i18n.tables(UK, root)
js = 'var __UK = ' + json.dumps(UK, ensure_ascii=False) + ';\nvar __TR = ' + json.dumps(TR, ensure_ascii=False) + ';\n' + i18n.RUNTIME + js
js = js.replace('</script', '<\\/script')
(root / 'i18n' / '_strings.json').write_text(json.dumps(UK, ensure_ascii=False, indent=0), encoding='utf8')
print('i18n strings', len(UK), 'missing', MISS)
css = (src / 'style.css').read_text(encoding='utf8')
html = (src / 'index.html').read_text(encoding='utf8')
for ph in ('/*CSS*/', '/*JS*/', '<!--PWA_HEAD-->', '<!--PWA_FLAG-->'):
    assert ph in html, ph
base = html.replace('/*CSS*/', css).replace('/*JS*/', js)
import time as _tm
base = base.replace('__STAMP__', str(int(_tm.time())))
# артефакт
(root / 'dist').mkdir(exist_ok=True)
art = base.replace('<!--PWA_HEAD-->\n', '').replace('<!--PWA_FLAG-->\n', '')
(root / 'dist' / 'zaruba.html').write_text(art, encoding='utf8')
(root / 'dist' / 'bundle.js').write_text(js, encoding='utf8')
# застосунок для GitHub Pages
head = '\n'.join([
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="icon" type="image/png" sizes="64x64" href="favicon-64.png">',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="GUN RUN">',
  '<meta name="description" content="Арена 3 на 3 і королівська битва з власними бійцями. Працює без інтернету.">',
]) + '\n'
pwa_html = base.replace('<!--PWA_HEAD-->\n', head).replace('<!--PWA_FLAG-->\n', '<script>window.__ZARUBA_PWA = true;</script>\n<script src="firebase-config.js"></script>\n')
out = root / 'pwa'
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(pwa_html, encoding='utf8')
build = hashlib.sha1(pwa_html.encode('utf8')).hexdigest()[:10]
(out / 'sw.js').write_text((root / 'pwa-src' / 'sw.js').read_text(encoding='utf8').replace('__BUILD__', build), encoding='utf8')
shutil.copy(root / 'pwa-src' / 'manifest.webmanifest', out / 'manifest.webmanifest')
shutil.copy(root / 'pwa-src' / 'README.md', out / 'README.md')
shutil.copy(root / 'pwa-src' / 'firebase-config.js', out / 'firebase-config.js')
shutil.copy(root / 'pwa-src' / 'database.rules.json', out / 'database.rules.json')
print('artifact', len(art) // 1024, 'KB; pwa', len(pwa_html) // 1024, 'KB; build', build)

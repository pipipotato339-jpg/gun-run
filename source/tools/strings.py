import re, pathlib, json
order=['00-util.js','01-data.js','02-audio.js','03-art.js','04-engine.js','05-ai.js','06-render.js','07-input.js','08-hud.js','09-prog.js','10-ui.js','11-main.js','12-hudedit.js','13-event.js','15-online.js','16-three.js','17-party.js']
cyr=re.compile('[А-Яа-яІіЇїЄєҐґ’]')
lits=set()
for f in order:
    s=pathlib.Path('src/'+f).read_text()
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", s):
        t=m.group(1) or m.group(2) or m.group(3) or ''
        if cyr.search(t): lits.add(t)
s=pathlib.Path('src/index.html').read_text()
for m in re.finditer(r'>([^<>]*[А-Яа-яІіЇїЄєҐґ][^<>]*)<', s): lits.add(m.group(1).strip())
print(len(lits), sum(len(x) for x in lits))
json.dump(sorted(lits), open('/tmp/lits.json','w'), ensure_ascii=False, indent=0)

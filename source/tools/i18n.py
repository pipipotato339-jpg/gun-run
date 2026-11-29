"""Замінює українські рядкові літерали в JS на __t(i) і збирає таблиці перекладів."""
import json, pathlib, re
CYR = re.compile('[А-Яа-яІіЇїЄєҐґ]')
LANGS = ['en', 'pl', 'ru']
REGEX_PREV = set('(,=:[!&|?{};+-*%<>~^')

def tokens(src):
    i, n = 0, len(src)
    out = []  # (kind, start, end)
    last_sig = ''
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i); j = n if j < 0 else j; i = j; continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"':
            j = i + 1
            while j < n and src[j] != c:
                if src[j] == '\\': j += 1
                if src[j] == '\n': break
                j += 1
            out.append(('str', i, j + 1)); i = j + 1; last_sig = 'a'; continue
        if c == '`':
            j = i + 1; depth = 0
            while j < n:
                if src[j] == '\\': j += 2; continue
                if src[j] == '`' and depth == 0: break
                if src[j:j + 2] == '${': depth += 1; j += 2; continue
                if src[j] == '}' and depth: depth -= 1
                j += 1
            i = j + 1; last_sig = 'a'; continue
        if c == '/' and (last_sig == '' or last_sig in REGEX_PREV or src[max(0, i - 6):i].rstrip().endswith('return')):
            j = i + 1; cls = False
            while j < n:
                ch = src[j]
                if ch == '\\': j += 2; continue
                if ch == '[': cls = True
                elif ch == ']': cls = False
                elif ch == '/' and not cls: break
                elif ch == '\n': break
                j += 1
            i = j + 1
            while i < n and src[i].isalpha(): i += 1
            last_sig = 'a'; continue
        if not c.isspace(): last_sig = c if not (c.isalnum() or c in '_$') else 'a'
        i += 1
    return out

def transform(js):
    toks = tokens(js)
    strings, index = [], {}
    parts, pos = [], 0
    for kind, a, b in toks:
        lit = js[a:b]
        try:
            val = json.loads(lit) if lit[0] == '"' else json.loads('"' + lit[1:-1].replace('\\\'', '\'').replace('"', '\\"') + '"')
        except Exception:
            continue
        if not CYR.search(val): continue
        if val not in index: index[val] = len(strings); strings.append(val)
        parts.append(js[pos:a]); parts.append('__t(%d)' % index[val]); pos = b
    parts.append(js[pos:])
    return ''.join(parts), strings

def tables(strings, root):
    out = {}
    for lg in LANGS:
        p = root / 'i18n' / (lg + '.json')
        d = json.loads(p.read_text(encoding='utf8')) if p.exists() else {}
        out[lg] = [d.get(s) for s in strings]
    miss = {lg: sum(1 for x in out[lg] if x is None) for lg in LANGS}
    return out, miss

RUNTIME = r"""
var __LANG = (function () { try { return localStorage.getItem('gunrun-lang') || ''; } catch (e) { return ''; } })();
if (!__LANG) { __LANG = 'en'; try { localStorage.setItem('gunrun-lang', 'en'); } catch (e) { /* */ } }
function __t(i) { var tr = __LANG !== 'uk' ? __TR[__LANG] : null; var t = tr ? tr[i] : null; return t == null ? __UK[i] : t; }
function __tHtml(root) {
  if (__LANG === 'uk') return;
  var map = {}; for (var i = 0; i < __UK.length; i++) { var t = __TR[__LANG] && __TR[__LANG][i]; if (t != null) map[__UK[i]] = t; }
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, todo = [];
  while ((n = w.nextNode())) { var s = n.nodeValue.trim(); if (s && map[s]) todo.push([n, s]); }
  todo.forEach(function (x) { x[0].nodeValue = x[0].nodeValue.replace(x[1], map[x[1]]); });
  root.querySelectorAll('[aria-label],[placeholder],[data-t]').forEach(function (el) { ['aria-label', 'placeholder', 'data-t'].forEach(function (a) { var v = el.getAttribute(a); if (v && map[v]) el.setAttribute(a, map[v]); }); });
  document.documentElement.lang = __LANG;
}
"""

#!/usr/bin/env python3
"""guides/*.md 의 자동 구간 두 곳을 다시 만든다.
  <!-- AUTO:ELEMENTS --> ... <!-- /AUTO:ELEMENTS -->  게임의 모든 요소 (hub 위키 wiki/pages.json 에서)
  <!-- AUTO:HISTORY --> ... <!-- /AUTO:HISTORY -->    버전별 변천사 (패치노트 json, 더미 파티 템플릿, git 기록에서)
사용: python3 guides/gen.py --hub ../hub --games . --gitgames ../games-full --protos ../prototypes --tools ../tools
git 기록이 필요해서 games, prototypes, tools 는 `git clone --filter=blob:none` (전체 기록) 으로 받는다.
수치와 문장은 원본 그대로 옮기고 새로 지어내지 않는다."""
import argparse, json, re, subprocess, os, html

ap = argparse.ArgumentParser()
ap.add_argument('--hub', required=True); ap.add_argument('--games', required=True)
ap.add_argument('--gitgames', default=None, help='git 전체 기록이 있는 games 저장소 (얕은 clone 이면 따로 받은 곳)'); ap.add_argument('--protos', default=None); ap.add_argument('--tools', default=None)
A = ap.parse_args()
G = os.path.abspath(A.games); GUIDES = os.path.join(G, 'guides'); GG = os.path.abspath(A.gitgames or A.games)

def sh(cwd, *cmd):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True).stdout

# ---------- 위키에서 모든 요소
PAGES = json.load(open(os.path.join(A.hub, 'wiki', 'pages.json'), encoding='utf-8'))
def wiki_section(game):
    ps = sorted([p for p in PAGES if p['game'] == game and p['slug'] not in ('patch-history','all-recipes','all-items','chapter-maps','map-details','data-tables')], key=lambda p: p['sort'])
    if not ps: return None
    out = []
    for p in ps:
        body = p['body'].split('\n'); lines = []
        for ln in body:
            if re.match(r'^!img/', ln): continue      # 위키의 사진 줄은 글 공략집에는 넣지 않는다
            m = re.match(r'^:: (.+?) = (.*)$', ln)
            if m: lines.append('- ' + m.group(1) + ': ' + m.group(2)); continue
            lines.append(re.sub(r'^(#{2,4}) ', lambda mm: '#' * (len(mm.group(1)) + 2) + ' ', ln))
        out.append('### ' + p['title'] + '\n\n' + '\n'.join(lines).strip() + '\n')
    return ('이 부분은 hub 위키(frenchfries777.com/wiki/)의 %s 문서 %d쪽을 그대로 옮긴 것이다. 위키는 게임 코드와 패치노트에 맞춰 매일 고친다. 위키에 없는 요소는 이 목록에도 없다.\n\n' % (game, len(ps))) + '\n'.join(out)

# ---------- 버전별 변천사
def notes_json(path):
    n = json.load(open(path, encoding='utf-8'))['notes']
    out = []
    for x in n:
        head = ' · '.join(str(v) for v in [x.get('date'), ('v' + x['ver']) if x.get('ver') else None, x.get('build')] if v)
        out.append('- **%s** %s' % (head, x.get('title', '')))
        for i in x.get('items', []): out.append('  - ' + str(i).replace('\n', ' '))
    return '\n'.join(out), len(n), n[-1].get('date'), n[0].get('date')

def notes_template(path):
    s = open(path, encoding='utf-8').read()
    t = re.search(r'<template id="patchnotes">(.*?)</template>', s, re.S).group(1)
    out = []; n = 0; dates = []
    for m in re.finditer(r'<b>(.*?)</b>\s*<ul>(.*?)</ul>', t, re.S):
        head = html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip(); n += 1; dates.append(head[:10])
        out.append('- **%s**' % head)
        for li in re.findall(r'<li>(.*?)</li>', m.group(2), re.S):
            out.append('  - ' + html.unescape(re.sub(r'<[^>]+>', '', li)).strip().replace('\n', ' '))
    return '\n'.join(out), n, dates[-1] if dates else '', dates[0] if dates else ''

def git_log(repo, path=None, grep=None):
    if not repo or not os.path.isdir(repo): return []
    cmd = ['git', 'log', '--no-merges', '--format=%ad|%s', '--date=short']
    if grep: cmd += ['-i', '--grep=' + grep]
    if path: cmd += ['--', path]
    return [l for l in sh(repo, *cmd).split('\n') if l.strip()]

def git_notes(lines, pat=None, skip=None):
    seen = set(); out = []
    lines = [l for l in lines if (not pat or re.search(pat, l.split('|', 1)[1], re.I)) and not (skip and re.search(skip, l.split('|', 1)[1], re.I))]
    for l in sorted(lines, reverse=True):
        d, s = l.split('|', 1); s = re.sub(r'\s*\(#\d+\)$', '', s)
        if (d, s) in seen: continue
        seen.add((d, s)); out.append('- **%s** %s' % (d, s))
    dates = sorted(l.split('|')[0] for l in lines)
    return '\n'.join(out), len(out), dates[0] if dates else '', dates[-1] if dates else ''

def history(game):
    P = lambda *a: os.path.join(G, *a)
    if game in ('stickseum', 'crownenvoy', 'beaconfall', 'isleport', 'vowkeep'):
        return notes_json(P(game, 'patchnotes.json')) + ('패치노트 (games/%s/patchnotes.json)' % game,)
    if game == 'seumarena':
        pp = [p for p in PAGES if p['game'] == 'seumarena' and p['slug'] == 'patch-history']
        ls = [l for l in (pp[0]['body'].split('\n') if pp else []) if l.startswith('- ')]
        ds = sorted(re.findall(r'\d{2}-\d{2}', ' '.join(ls)))
        return '\n'.join(ls), len(ls), ds[0] if ds else '', ds[-1] if ds else '', '허브 위키 SeumArena 패치 기록 문서'
    if game == 'gatecrash': return notes_json(P('gatecrash', 'play', 'patchnotes.json')) + ('패치노트 (games/gatecrash/play/patchnotes.json)',)
    if game == 'tumblecrown': return notes_json(P('prototypes', 'tumblecrown', 'patchnotes.json')) + ('패치노트 (games/prototypes/tumblecrown/patchnotes.json)',)
    if game == 'dummyparty': return notes_template(P('dummyparty', 'play', 'index.html')) + ('패치노트 (games/dummyparty/play/index.html 의 patchnotes 템플릿)',)
    if game == 'kitchendefense':
        ls = git_log(GG, 'prototypes/kitchendefense') + git_log(A.protos, 'kitchendefense') + git_log(GG, None, '키친') + git_log(GG, None, 'kitchen')
        return git_notes(ls, r'주방|사수대|kitchen|키친') + ('git 기록 중 제목에 주방 사수대(Kitchen Defense)가 들어간 것 (패치노트 파일이 없는 게임이라 커밋 제목으로 대신한다)',)
    if game == 'beaconscript':
        ls = git_log(GG, None, 'BeaconScript') + git_log(A.tools, None, 'BeaconScript') + git_log(GG, None, 'bs 명령')
        body, n, a, b = git_notes(ls, r'BeaconScript', r'^(Translation|번역|Fry )')
        extra = []
        for x in json.load(open(P('beaconfall', 'patchnotes.json'), encoding='utf-8'))['notes']:
            for i in x.get('items', []):
                if re.search(r'BeaconScript|비콘스크립트|\.bs\b', i): extra.append('- **%s · %s** (Beaconfall 패치노트) %s' % (x.get('date'), x.get('build', ''), i.replace('\n', ' ')))
        if extra:
            body = body + '\n' + '\n'.join(extra); n += len(extra)
        return (body, n, a, b) + ('git 기록: 커밋 제목에 BeaconScript 가 들어간 것(번역·Fry 도구 커밋 제외)와 Beaconfall 패치노트에서 BeaconScript 를 말하는 항목. BeaconScript 는 자기 패치노트나 빌드 번호를 쓰지 않는다',)

WIKI = {'stickseum': 'stickseum', 'crownenvoy': 'crownenvoy', 'beaconfall': 'beaconfall', 'vowkeep': 'vowkeep', 'gatecrash': 'gatecrash',
        'isleport': 'isleport', 'dummyparty': 'dummyparty', 'tumblecrown': 'tumblecrown', 'seumarena': 'seumarena'}
NOWIKI = {'kitchendefense': '이 게임은 위키 문서가 아직 없어서 모든 요소를 위의 자료에서만 확인했다.',
          'beaconscript': '이 자료는 위키 문서가 아직 없어서 위의 명령 목록이 전부이다.'}

def put(text, tag, body):
    a, b = '<!-- AUTO:%s -->' % tag, '<!-- /AUTO:%s -->' % tag
    block = a + '\n' + body.rstrip() + '\n' + b
    if a in text and b in text:
        return re.sub(re.escape(a) + r'.*?' + re.escape(b), lambda m: block, text, flags=re.S)
    return text.rstrip() + '\n\n' + block + '\n'

changed = []
for game in list(WIKI) + list(NOWIKI):
    f = os.path.join(GUIDES, game + '.md')
    if not os.path.exists(f): print('없음', f); continue
    old = open(f, encoding='utf-8').read(); t = old
    if game in WIKI:
        w = wiki_section(WIKI[game])
        if w: t = put(t, 'ELEMENTS', '## 게임의 모든 요소 (위키 기준)\n\n' + w)
    else:
        t = put(t, 'ELEMENTS', '## 게임의 모든 요소\n\n' + NOWIKI[game])
    h = history(game)
    if h and h[1]:
        body, n, first, last, src = h
        t = put(t, 'HISTORY', '## 버전별 변천사\n\n출처: %s. %d건, %s ~ %s. 새 것이 위에 있다. 원문 그대로 옮겼고, 기록이 없는 시기는 비어 있다.\n\n%s' % (src, n, first, last, body))
    else:
        t = put(t, 'HISTORY', '## 버전별 변천사\n\n기록을 찾지 못했다.')
    if t != old:
        open(f, 'w', encoding='utf-8').write(t); changed.append(game)
print('changed:', ','.join(changed) or '없음')

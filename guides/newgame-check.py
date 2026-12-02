#!/usr/bin/env python3
"""새 게임이 생겼을 때 허브가 알아서 따라오는지 점검 (매일 위키/공략집 루틴이 실행).
게임 카드(index.html)를 기준으로, 아래 목록에 빠진 게임을 찾아 출력한다. 빠진 게 있으면 그 파일에 한 줄씩 넣는다.
  ff-lang.js  FF_REG       : 접속 인원, 소식, 글쓰기 필터 등 허브 전체 게임 목록
  hub.js      SGAMES       : 통합 검색의 게임 목록
  hub 위키    pages.json   : 게임별 위키 페이지
  guides/     <게임>.md    : 공략집
  ff-presence.js which()   : 접속 장소 분류 (빠지면 그 게임을 하는 사람이 '허브'나 'games'로 나와요)
  og/<게임>.jpg            : 프로필 게임 사진 / hub 프로필 GL 목록 (빠지면 프로필 게임·도전과제 칸에 안 나와요)
  (2) 모든 저장소 훑기: 게임 이름을 4개 이상 나열하는 파일(채팅 링크 메뉴, 도움말, 사이트맵, AI 챗 별명, 테두리 이름표 등)인데 새 게임이 없으면 "목록 빠짐" 으로 알려요.
사용: python3 guides/newgame-check.py [허브(github.io) 저장소 경로] [--repos 저장소경로 ...]  (--repos 를 안 쓰면 games 옆 폴더의 games*, hub, tools, educations, chat, prototypes, seumarena 를 훑어요)"""
import re, sys, os, json
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if a != '--repos']
hub = args[0] if args and '--repos' not in sys.argv[1:2] and not sys.argv[1].startswith('--') else os.path.join(os.path.dirname(G), 'hub')
idx = open(G + '/index.html', encoding='utf-8').read()
cards = []
for m in re.finditer(r'<article class="game[^"]*">.{0,900}?href="([^"]+)"', idx, re.S):
    h = m.group(1).strip('/').split('/')
    h = [x for x in h if x not in ('games', 'site', 'play', 'prototypes')]
    if h: cards.append(h[-1].lower())
reg = set(re.findall(r"\{id:'([a-z0-9]+)'", open(G + '/ff-lang.js', encoding='utf-8').read()))
sg = set(re.findall(r"\['([a-z0-9]+)','[^']+','g\d'", open(G + '/hub.js', encoding='utf-8').read()))
wiki = set()
try:
    wiki = {p['game'] for p in json.load(open(hub + '/wiki/pages.json', encoding='utf-8'))}
except Exception as e:
    print('위키 파일을 못 읽었어요:', e)
guides = {f[:-3] for f in os.listdir(G + '/guides') if f.endswith('.md') and f != 'README.md'}
pres = open(G + '/ff-presence.js', encoding='utf-8').read()
try: prof = open(hub + '/profile/index.html', encoding='utf-8').read()
except Exception as e: prof = ''; print('hub 프로필 파일을 못 읽었어요:', e)
bad = 0
for g in cards:
    miss = [n for n, s in (('ff-lang.js FF_REG', reg), ('hub.js SGAMES', sg), ('허브 위키', wiki), ('공략집', guides)) if g not in s]
    if "return '%s'" % g not in pres: miss.append('ff-presence.js which() (접속 장소가 games/허브로 나옴)')
    if prof and "['%s'," % g not in prof.split('var GL=')[-1][:700]: miss.append('hub 프로필 GL 목록')
    if not os.path.exists(G + '/og/%s.jpg' % g): miss.append('og/%s.jpg' % g)
    if miss: bad += 1; print('빠짐', g, '->', ', '.join(miss))
print('게임 카드', len(cards), '개:', ', '.join(cards)); print('모두 반영됨' if not bad else '빠진 곳 %d개 게임' % bad)

# ---- (2) 모든 저장소에서 게임 이름이 줄줄이 나열된 곳 훑기 (화면 글, 칩, 번역 문장, meta, 이름표 코드 전부) ----
# 파일 하나에 이름이 4개쯤 있나 보는 방식은 "3~4개짜리 문장·칩 목록"을 놓쳤어요(2026-12-01 로그인 카드 문장). 그래서 이름이 3개 이상 이어진 "나열"마다 따로 보고,
# 그 나열 안에 게임 카드의 모든 게임이 들어 있는지 봐요. 빠진 게임 이름을 알려줘요.
regn = re.findall(r"\{id:'([a-z0-9]+)',name:'([^']+)'", open(G + '/ff-lang.js', encoding='utf-8').read())
gname = {i: n for i, n in regn if i in set(cards)}
for c in cards: gname.setdefault(c, c)
gname['tumblecrown'] = 'Tumble Crown'  # FF_REG 에는 Tumblecrown 으로 붙어 있지만 화면에는 띄어 써요 (둘 다 잡아요)
def pat(n):
    if n == 'Crown Envoy': return r'(?:Crown\W?Envoy|왕관 Envoy)'  # 재미 번역(gk)에서 이렇게 나와요
    if n == 'Tumble Crown': return r'Tumble\W?[Cc]rown'
    return re.sub(r'\\ ', r'\\W?', re.escape(n)) if ' ' in n else re.escape(n)
NMP = {c: re.compile(pat(n)) for c, n in gname.items()}
NM = '(?:' + '|'.join(pat(n) for n in gname.values()) + ')'
NMR = re.compile(NM)  # 화면에 보이는 이름(대문자 시작)만 봐요. 소문자 id 나열(코드 분기)은 새 게임을 일부러 안 넣는 곳이 많아서 따로 둬요
GAP = 70  # 이름과 이름 사이가 이만큼 이하면 같은 나열로 봐요 (한 줄에 'hub: 허브,' 같은 군더더기가 끼어도 이어져요)
SKIP = re.compile(r'(^|/)(\.git|node_modules|old-design[^/]*|tr|guides|scripts|train|ai)/|patchnotes|\.sql$|\.md$|\.(png|jpe?g|webp|mp3|ogg|pdf|woff2?|zip|gz|ico|svg|wav|gif|mp4|webm|jsonl)$|pages\.json$|hub-content\.json|site-index\.json|i18n-todo|/v[0-9.]+/|-v[0-9.]+\.html$|BEACONFALL|Stickseum-|CrownEnvoy-|IslandTrade')
# 새 게임이 안 들어가도 되는 곳 (이유):
#  gallery/index.html = 스크린샷이 있는 게임만 / games index.html 랭킹 탭(rk-f) = 점수를 보내는 게임만 / 음악 설명 = "…등" 예시 / 자동 생성·번역 덩어리
OK = re.compile(r'^(gallery/index\.html|music/index\.html|skins\.json|ff-emoji\.js|ff-offline\.js|sw\.js|tools/itch/.*|\.github/workflows/itch\.yml|hubui\.css|ff-hubbar\.css|ai/.*)$')
roots = []
if '--repos' in sys.argv: roots = sys.argv[sys.argv.index('--repos') + 1:]
else:
    par = os.path.dirname(G)
    for n in sorted(os.listdir(par)):
        if re.match(r'^(games.*|hub|tools|educations|chat|prototypes|seumarena)$', n) and os.path.isdir(par + '/' + n) and os.path.abspath(par + '/' + n) != G: roots.append(par + '/' + n)
    roots.insert(0, G)
miss2 = 0; seen = set()
for r in roots:
    for dp, dn, fn in os.walk(r):
        dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
        for f in fn:
            p = os.path.join(dp, f); rel = os.path.relpath(p, r)
            if SKIP.search(rel) or OK.match(rel) or os.path.getsize(p) > 4000000: continue
            try: t = open(p, encoding='utf-8').read()
            except Exception: continue
            n = 0; ex = ''
            ms = list(NMR.finditer(t)); i = 0
            while i < len(ms):
                j = i
                while j + 1 < len(ms) and ms[j + 1].start() - ms[j].end() <= GAP and '\n\n' not in t[ms[j].end():ms[j + 1].start()]: j += 1
                seg = t[ms[i].start():ms[j].end()]; end = ms[j].end(); st = ms[i].start(); i = j + 1
                names = {c for c, rx in NMP.items() if rx.search(seg)}
                if len(names) < 3 or len(names) == len(NMP): continue
                if 'rk-f' in t[max(0, st - 300):st] or 'newgame-ok' in t[max(0, st - 400):st] or re.match(r'\s*[\)"\']?\s*(and more|und mehr|など|등|y más|et plus)', t[end:end + 20]): continue
                lack = [gname[c] for c in NMP if c not in names]
                n += 1; ex = ex or '%s … (없음: %s)' % (seg[:60].replace('\n', ' '), ', '.join(lack))
            if n: miss2 += 1; print('목록 빠짐', os.path.basename(r) + '/' + rel, '%d곳' % n, '->', ex)
print('게임 이름 목록 훑기:', '모두 반영됨' if not miss2 else '%d 파일에 빠진 목록' % miss2)

# ---- (3) 한국어 게임 이름 표기 ----
# 오너 지정 표기: Stickseum = 스틱세움, SeumArena = 세움아레나 (붙여 씀). 스틱시엄/스틱시움/스티크시엄/스움아레나/세움 아레나 는 틀린 표기예요.
WRONG = re.compile('스틱시[엄움]|스티크[시세][엄움]|스움\\s?아레나|세움 아레나')
bad3 = 0
for r in roots:
    for dp, dn, fn in os.walk(r):
        dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
        for f in fn:
            p = os.path.join(dp, f)
            if f == 'newgame-check.py' or not f.endswith(('.md', '.json', '.html', '.js', '.mjs', '.py', '.txt')) or os.path.getsize(p) > 9000000: continue
            try: t = open(p, encoding='utf-8').read()
            except Exception: continue
            m = WRONG.search(t)
            if m: bad3 += 1; print('이름 표기 틀림', os.path.basename(r) + '/' + os.path.relpath(p, r), '->', m.group(0), '(스틱세움 / 세움아레나 로 고치기)')
print('한국어 이름 표기:', '모두 맞음' if not bad3 else '%d 파일 틀림' % bad3)

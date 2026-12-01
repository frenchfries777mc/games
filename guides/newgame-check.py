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

# ---- (2) 모든 저장소에서 게임 이름을 나열하는 파일 훑기 ----
NAMES = [r'stickseum', r'crown\W?envoy', r'beaconfall', r'isleport', r'vowkeep', r'dummy\W?party', r'gatecrash', r'tumble\W?crown']
NP = [re.compile(n, re.I) for n in NAMES]
SKIP = re.compile(r'(^|/)(\.git|node_modules|old-design[^/]*|ai|tr|guides)/|patchnotes|\.sql$|\.md$|\.(png|jpe?g|webp|mp3|ogg|pdf|woff2?|zip|gz|ico|svg|wav|gif|mp4)$|pages\.json$|i18n')
# 새 게임을 더 넣을 필요가 없는 곳(이유): 게임 자기 코드, 번역 덩어리 안의 문장, 스크린샷 모음, 오프라인 저장 목록, 자동 생성 파일
OK = re.compile(r'^(skins\.json|ff-emoji\.js|scripts/count-skins\.js|ff-offline\.js|sw\.js|gallery/index\.html|settings/index\.html|music/index\.html|community/index\.html|lounge/index\.html|prototypes/index\.html|prototypes/tumblecrown/.*|dummyparty/play/.*|vowkeep/play/.*|hubui\.css|ff-hubbar\.css|ai-chat/site-index\.json|site/index\.html|README\.txt|\.github/workflows/itch\.yml|[a-z]+/v[0-9.]+/.*)$')
roots = []
if '--repos' in sys.argv: roots = sys.argv[sys.argv.index('--repos') + 1:]
else:
    par = os.path.dirname(G)
    for n in sorted(os.listdir(par)):
        if re.match(r'^(games.*|hub|tools|educations|chat|prototypes|seumarena)$', n) and os.path.isdir(par + '/' + n) and os.path.abspath(par + '/' + n) != G: roots.append(par + '/' + n)
    roots.insert(0, G)
miss2 = 0
for r in roots:
    for dp, dn, fn in os.walk(r):
        dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
        for f in fn:
            p = os.path.join(dp, f); rel = os.path.relpath(p, r)
            if SKIP.search(rel) or OK.match(rel) or (rel == 'index.html' and re.match(r'^(hub|games.*|prototypes)$', os.path.basename(r))) or os.path.getsize(p) > 3000000: continue
            try: t = open(p, encoding='utf-8').read()
            except Exception: continue
            if sum(1 for x in NP if x.search(t)) >= 4 and not re.search(r'seum\W?arena', t, re.I):
                miss2 += 1; print('목록 빠짐', os.path.basename(r) + '/' + rel, '-> SeumArena(새 게임) 없음')
print('게임 이름 목록 훑기:', '모두 반영됨' if not miss2 else '%d 곳 빠짐' % miss2)

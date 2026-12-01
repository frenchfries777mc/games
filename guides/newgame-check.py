#!/usr/bin/env python3
"""새 게임이 생겼을 때 허브가 알아서 따라오는지 점검 (매일 위키/공략집 루틴이 실행).
게임 카드(index.html)를 기준으로, 아래 목록에 빠진 게임을 찾아 출력한다. 빠진 게 있으면 그 파일에 한 줄씩 넣는다.
  ff-lang.js  FF_REG       : 접속 인원, 소식, 글쓰기 필터 등 허브 전체 게임 목록
  hub.js      SGAMES       : 통합 검색의 게임 목록
  hub 위키    pages.json   : 게임별 위키 페이지
  guides/     <게임>.md    : 공략집
  ff-presence.js which()   : 접속 장소 분류 (빠지면 그 게임을 하는 사람이 '허브'나 'games'로 나와요)
  og/<게임>.jpg            : 프로필 게임 사진 / hub 프로필 GL 목록 (빠지면 프로필 게임·도전과제 칸에 안 나와요)
사용: python3 guides/newgame-check.py [허브(github.io) 저장소 경로]"""
import re, sys, os, json
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hub = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(G), 'hub')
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

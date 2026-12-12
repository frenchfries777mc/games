/* Isleport 전체 자료(상품·작물·건물·연구·항구·섬·이야기·엔딩)를 게임 코드(IslandTrade 최신본)에서 만들어요.
   사용: NODE_PATH=$(npm root -g) node guides/is-gen.js --games . [--guide] [--hub ../hub --wiki]
   --guide : guides/isleport.md 의 <!-- AUTO:IS_DATA --> 구간을 다시 써요 (없으면 AUTO:ELEMENTS 앞에 만들어요)
   --wiki  : hub/wiki/pages.json 의 isleport 'data-tables' 쪽을 다시 써요 */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const GAMES = path.resolve(arg('--games') || '.');
(async () => {
  const vj = JSON.parse(fs.readFileSync(path.join(GAMES, 'isleport/versions.json'), 'utf8'));
  const file = vj.latestFile, b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(GAMES, 'isleport', file)); await p.waitForTimeout(3000);
  const D = await p.evaluate(() => ({
    GOODS, CROPS, ANIM, BLD, TECHS, PROJECTS, QUESTS, CHAPS: CHAPS.map(c => ({ t: c.t, npc: c.npc, goal: c.goal, rw: c.rw, choice: c.choice, reqTxt: c.reqTxt, intro: c.intro, outro: c.outro })),
    PORTS: PORTS.map(x => ({ ...x, pf: undefined })), ISLE, SECRET, PROVS, FESTS, LOTS, RANKS, CREWT, SHIPS, MING, MORE, VORE, RECIPES, NPCS, STN: Object.fromEntries(Object.entries(STN).map(([k, v]) => [k, v && v.n ? v.n : v])), DECO, SEASONS, ACHN: ACH.length, MAXSHIPS, COMAX, DECOMAX, WHMAX
  }));
  await b.close();
  const k = x => Array.isArray(x) ? x[0] : x;
  const G = {}; for (const g of D.GOODS) G[g.id] = k(g.n);
  const gn = id => G[id] || id;
  const S4 = ['봄', '여름', '가을', '겨울'];
  const out = [];
  out.push('## 전체 자료표 (코드 기준)');
  out.push('');
  out.push('출처: isleport/' + file + ' (' + vj.latest + '판). 이 구간은 guides/is-gen.js 가 매일 다시 만든다. 값은 코드에 적힌 그대로이고, 돈 단위는 코인이다. 지도(섬 위치)는 늘 같다.');
  out.push('');
  out.push('### 끝까지 가는 길 (이야기 8장과 엔딩 2개)');
  out.push('');
  const rw = r => r ? Object.entries(r).map(([a, v]) => ({ g: '코인 ' + v, map: '지도 ' + v + '장' }[a] || a + ' ' + v)).join(', ') : '';
  D.CHAPS.forEach((c, i) => {
    out.push((i + 1) + '장. **' + c.t + '** (' + (D.STN[c.npc] || c.npc) + ') — 목표: ' + (c.goal ? c.goal.txt : '대화로 마지막 선택') + (c.reqTxt ? ' (시작 조건 있음: ' + c.reqTxt + ')' : '') + ' · 보상: ' + rw(c.rw));
    if (c.choice) for (const o of c.choice.opts) out.push('   - 선택 "' + o.t + '" → ' + o.say + (o.rw ? ' (' + rw(o.rw) + ')' : '') + (o.end ? ' [엔딩 ' + o.end + ']' : ''));
  });
  out.push('');
  out.push('1~7장을 차례로 마치고 8장에서 장부를 어떻게 할지 고르면 엔딩이 나온다. 엔딩 뒤에도 게임은 계속된다(이야기는 여기서 끝이 아니라는 글이 나온다).');
  out.push('');
  out.push('### 항구 6곳 (산지·사 주는 물건·파는 물건)');
  out.push('');
  D.PORTS.forEach((P, i) => {
    out.push('- **' + k(P.n) + '** (필요 계급 ' + P.rank + ', 지도 (' + P.x + ',' + P.y + ')): ' + k(P.d));
    out.push('  - 나는 것: ' + P.prod.map(gn).join(', '));
    out.push('  - 비싸게 사 주는 것: ' + P.want.map(gn).join(', '));
    out.push('  - 파는 것: ' + P.sell.map(gn).join(', '));
    const O = D.ISLE[i]; if (O) out.push('  - 이 섬에서 해금: 작물 ' + O.c.map(([a, c]) => gn(a) + ' ' + c).join(', ') + ' / 건물 ' + O.b.map(([a, c]) => (D.BLD[a] ? k(D.BLD[a].n) : a) + ' ' + c).join(', '));
  });
  out.push('');
  out.push('### 숨은 섬 5곳과 육지 마을 3곳');
  out.push('');
  for (const s of D.SECRET) out.push('- **' + k(s.n) + '**: ' + k(s.d) + ' (지도 (' + s.x + ',' + s.y + '))');
  for (const v of D.PROVS) out.push('- **' + k(v.n) + '** (필요 계급 ' + v.rank + ', 길 삯 ' + v.fare + ', 걸리는 시간 ' + v.ms + '): 사 주는 것 ' + v.want.map(gn).join(', ') + ' / 파는 것 ' + v.sell.map(gn).join(', '));
  out.push('');
  out.push('### 배 3종');
  out.push('');
  for (const s of D.SHIPS) out.push('- ' + k(s.n) + ': 짐칸 ' + s.cap + ', 속도 ' + s.spd + ', 값 ' + s.cost + ', 필요한 조선소 단계 ' + s.yard + ', 기본 호위 ' + s.esc0);
  out.push('');
  out.push('선원 능력: ' + Object.values(D.CREWT).map(c => k(c.n) + '(' + k(c.d) + ')').join(', ') + '. 배는 최대 ' + D.MAXSHIPS + '척.');
  out.push('');
  out.push('### 작물 ' + Object.keys(D.CROPS).length + '종');
  out.push('');
  out.push('자라는 시간(초), 한 번에 수확하는 수, 씨앗 값, 계절별 값 배율(' + S4.join('/') + ')이다.');
  out.push('');
  for (const [id, c] of Object.entries(D.CROPS)) out.push('- ' + gn(id) + ': 자라기 ' + c.grow + ', 수확 ' + c.y + '개, 씨앗 ' + c.seed + ', 계절 ' + c.sg.map(x => Math.round(x * 100) / 100).join('/'));
  out.push('');
  out.push('### 가축·낚시 ' + Object.keys(D.ANIM).length + '종');
  out.push('');
  for (const [id, a] of Object.entries(D.ANIM)) out.push('- ' + k(a.n) + ': 짓는 값 ' + a.cost + (a.feed ? ', 먹이 ' + gn(a.feed[0]) + ' ' + a.feed[1] : '') + ', 나오는 것 ' + gn(a.out) + ' ' + a.y + '개, 걸리는 시간 ' + a.time);
  out.push('');
  out.push('### 건물 ' + Object.keys(D.BLD).length + '종과 만드는 법');
  out.push('');
  out.push('형식: 재료 → 결과(걸리는 시간).');
  out.push('');
  for (const [id, bl] of Object.entries(D.BLD)) {
    out.push('- **' + k(bl.n) + '** (값 ' + bl.cost + ', 필요 계급 ' + bl.rank + ')' + (bl.rec && bl.rec.length ? ': ' + bl.rec.map(([ing, o, n, t]) => ing.map(([a, c]) => gn(a) + ' ' + c).join('+') + ' → ' + gn(o) + ' ' + n + '(' + t + ')').join(' / ') : ''));
  }
  out.push('');
  out.push('### 연구 ' + D.TECHS.length + '종');
  out.push('');
  const TN = {}; for (const t of D.TECHS) TN[t.id] = k(t.n);
  for (const t of D.TECHS) out.push('- ' + k(t.n) + ' (값 ' + t.cost + (t.req ? ', 먼저 ' + TN[t.req] : '') + '): ' + k(t.d));
  out.push('');
  out.push('### 마을 공동 사업 ' + D.PROJECTS.length + '개');
  out.push('');
  for (const j of D.PROJECTS) out.push('- ' + k(j.n) + ' (목표 ' + j.goal + '): ' + k(j.d));
  out.push('');
  out.push('### 계급 ' + D.RANKS.length + '단계');
  out.push('');
  out.push(D.RANKS.map((r, i) => i + '. ' + k(r[1]) + ' (' + r[0] + ')').join(', '));
  out.push('');
  out.push('### 길안내 퀘스트 ' + D.QUESTS.length + '개');
  out.push('');
  D.QUESTS.forEach((q, i) => out.push((i + 1) + '. ' + k(q[0]) + ' (보상 ' + q[2] + ')'));
  out.push('');
  out.push('### 주민 심부름 (' + D.NPCS.length + '명)');
  out.push('');
  for (const n of D.NPCS) out.push('- **' + n.n + '**: ' + n.st.map(([t, need]) => Object.entries(need).map(([a, c]) => gn(a) + ' ' + c).join('+')).join(' → '));
  out.push('');
  out.push('### 계절 축제 ' + D.FESTS.length + '개');
  out.push('');
  for (const f of D.FESTS) out.push('- ' + f.ko + ': 인정하는 물건 ' + f.ok.map(gn).join(', '));
  out.push('');
  out.push('### 광물');
  out.push('');
  out.push('광산 광석: ' + D.MORE.map(m => m[1] + ' ' + m[3]).join(', ') + '. 제련: ' + D.MING.map(m => m[1] + ' ' + m[3]).join(', ') + '. 화산섬: ' + D.VORE.map(m => m[1] + ' ' + m[3]).join(', ') + '. (숫자는 기본 값)');
  out.push('');
  out.push('### 마을 부지 ' + D.LOTS.length + '곳');
  out.push('');
  out.push(D.LOTS.map(l => l[0] + ' (값 ' + l[1] + ', 필요 계급 ' + l[2] + ')').join(', '));
  out.push('');
  out.push('### 상품 ' + D.GOODS.length + '종 기본 값');
  out.push('');
  out.push(D.GOODS.map(g => k(g.n) + ' ' + g.base).join(', ') + '. (기본 값, 항구·계절·시세에 따라 달라진다)');
  out.push('');
  out.push('도전과제는 ' + D.ACHN + '개다(목록은 아래 "게임의 모든 요소" 쪽 위키 문서 참고).');
  out.push('');
  const md = out.join('\n');
  const gf = path.join(GAMES, 'guides/isleport.md');
  if (A.includes('--guide')) {
    let s = fs.readFileSync(gf, 'utf8'); const B = '<!-- AUTO:IS_DATA -->', E = '<!-- /AUTO:IS_DATA -->', blk = B + '\n' + md + E;
    if (s.includes(B)) s = s.replace(new RegExp(B + '[\\s\\S]*?' + E), () => blk);
    else s = s.replace('<!-- AUTO:ELEMENTS -->', () => blk + '\n\n<!-- AUTO:ELEMENTS -->');
    fs.writeFileSync(gf, s); console.log('guide ok', md.length);
  }
  if (A.includes('--wiki')) {
    const f = path.join(path.resolve(arg('--hub')), 'wiki/pages.json'), P = JSON.parse(fs.readFileSync(f, 'utf8'));
    const wl = md.split('\n').slice(2); wl[0] = '돈 단위는 코인이다. 지도(섬 위치)는 늘 같다.';   // 위키에는 출처 줄 대신 플레이어용 설명
    const body = ':: 기준 = ' + vj.latest + '판\n\n' + wl.join('\n').replace(/^### /gm, '## ');
    let q = P.find(x => x.game === 'isleport' && x.slug === 'data-tables'), ch = 0; const now = new Date().toISOString().slice(0, 19) + 'Z';
    if (!q) { P.push({ game: 'isleport', slug: 'data-tables', title: '전체 자료표', sort: 25, body, updated_at: now }); ch = 1; }
    else if (q.body !== body) { q.body = body; q.updated_at = now; ch = 1; }
    if (ch) fs.writeFileSync(f, JSON.stringify(P));
    console.log('wiki', ch);
  }
})();

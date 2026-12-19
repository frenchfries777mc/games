#!/usr/bin/env node
/* 비콘폴의 모든 레시피와 아이템을 게임 코드에서 읽어 마크다운으로 만든다.
   사용: NODE_PATH=$(npm root -g) node guides/bf-gen.js --games . [--guide] [--hub ../hub --wiki]
   --guide: guides/beaconfall.md 의 <!-- AUTO:BF_RECIPES -->, <!-- AUTO:BF_ITEMS --> 구간을 다시 만든다.
   --wiki : hub 의 wiki/pages.json 에 beaconfall/all-recipes, beaconfall/all-items 쪽을 다시 만든다.
   게임 파일(beaconfall/BEACONFALL-latest.html 이 가리키는 최신 BEACONFALL-v*.html)을 브라우저로 열어 코드 안의 표(RECIPES, ITEMS, FOOD, WDMG 등)를 그대로 읽는다. 새 수치는 만들지 않는다. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const GAMES = path.resolve(arg('games', '.')), HUB = arg('hub') && path.resolve(arg('hub'));
const doGuide = !!arg('guide'), doWiki = !!arg('wiki');

function latestFile() {
  const dir = path.join(GAMES, 'beaconfall');
  const vs = fs.readdirSync(dir).map(f => (/^BEACONFALL-v(\d+)\.(\d+)\.html$/.exec(f) || []).slice(1).map(Number).concat(f)).filter(a => a.length === 3).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return path.join(dir, vs[vs.length - 1][2]);
}

(async () => {
  const file = latestFile();
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + file); await p.waitForTimeout(5000);
  const D = await p.evaluate(() => {
    const j = v => JSON.parse(JSON.stringify(v, (k, x) => typeof x === 'function' ? undefined : x));
    const o = { ver: typeof GAME_VER !== 'undefined' ? GAME_VER : '' };
    for (const k of ['RECIPES', 'WDMG', 'WCD', 'FOOD', 'FOODBUF', 'POT', 'RUNES', 'ARMOR_PIECES', 'ARMOR_ORDER', 'ARMOR_MATS', 'ARMOR_MUL', 'QMUL', 'ARMOR_DUR', 'ARMOR_BOOST', 'ROD_POWER', 'MAT_DUR', 'TOOL_DUR', 'MATNAME', 'TOOLNAME', 'RANK', 'MAT_SPEED', 'ARROW_MUL', 'SMELT_ORE', 'ALCH', 'LOOT', 'TCHEST', 'CROPS', 'FISH', 'BOOKS', 'TRADE_REWARDS', 'SELLV', 'SHOPS', 'RELICS', 'TIER_NAME', 'CRAFT_T']) { try { o[k] = j(eval(k)); } catch (e) { o[k] = null; } }
    o.ITEMS = {}; for (const id in ITEMS) { const { icon, ...r } = ITEMS[id]; o.ITEMS[id] = j(r); }
    return o;
  });
  await b.close();
  const cx = fs.readFileSync(path.join(GAMES, 'beaconfall', 'codex-data.js'), 'utf8');
  const CX = (new Function('window', cx + '; return window.CODEX;'))({});
  const I = D.ITEMS, nm = id => (I[id] && I[id].name) || id, code = id => '`' + id + '`';
  const anyNm = a => a.every(i => /^axe_/.test(i)) ? '아무 도끼' : a.every(i => /^pickaxe_/.test(i)) ? '아무 곡괭이' : a.map(nm).join(' 또는 ');
  const cnt = arr => { const m = new Map(); for (const x of arr) if (x) { const k = x.any ? 'any:' + x.any.join(',') : x.id; m.set(k, (m.get(k) || 0) + (x.n || 1)); } return [...m].map(([k, n]) => (k.startsWith('any:') ? anyNm(k.slice(4).split(',')) : nm(k)) + ' ' + n + '개'); };

  /* ---------- 레시피 ---------- */
  const groups = new Map();
  for (const r of D.RECIPES) { const g = r.grp || '기타'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
  let rec = '레시피 %d개를 제작 장소별로 모두 모았다. 형식: **결과** (아이디): 재료 / 설명. 재료 칸의 순서와 배치는 게임 화면의 제작 칸 순서이다.\n\n'.replace('%d', D.RECIPES.length);
  rec += '제작 장소 한눈에 보기: ' + [...groups].map(([g, a]) => g + ' ' + a.length + '개').join(', ') + '.\n';
  for (const [g, a] of groups) {
    rec += '\n### ' + g + ' (' + a.length + '개)\n\n';
    for (const r of a) {
      const outs = !(r.out || []).length ? (r.name || '?') + ' (재질별로 결과가 달라짐)' : (r.out || []).map(o => nm(o.id) + (o.n > 1 ? ' ×' + o.n : '')).join(', ');
      const oid = (r.out || []).length ? (r.out || []).map(o => code(o.id)).join(' ') : (r.showId ? code(r.showId.replace(/_[a-z]+$/, '_<재질>')) : '');
      rec += '- **' + (r.name && r.name !== outs ? r.name + ' → ' : '') + outs + '** (' + oid + '): ' + cnt(r.pat).join(', ') + (r.bench ? ' [작업대 필요]' : '') + (r.note ? ' / ' + r.note : '') + '\n';
    }
  }
  /* 갑옷 단조 */
  rec += '\n### 갑옷 단조 (갑옷제작대)\n\n갑옷은 RECIPES 표가 아니라 갑옷제작대에서 재료를 넣어 단조한다. 부위마다 필요한 재료 수는 아래와 같고, 재질마다 넣는 재료는 따로 있다. 단조 솜씨에 따라 ★1~3 품질이 나온다.\n\n';
  for (const k of D.ARMOR_ORDER) { const pc = D.ARMOR_PIECES[k]; rec += '- **' + pc.name + '**: 재료 ' + pc.n + '개, 기본 방어 ' + pc.def + '\n'; }
  const mi = (CX.armor && CX.armor.mi) || {};
  rec += '\n재질별 넣는 재료: ' + D.ARMOR_MATS.map(m => D.MATNAME[m] + '(' + nm(mi[m] || m) + ')').join(', ') + '.\n';
  rec += '\n방어 수치 = 부위 기본 방어 × 재질 배율 × 품질 배율 × ' + D.ARMOR_BOOST + '. 재질 배율: ' + D.ARMOR_MATS.map(m => D.MATNAME[m] + ' ' + D.ARMOR_MUL[m]).join(', ') + '. 품질 배율(★1, ★2, ★3): ' + D.QMUL.slice(1).join(', ') + '.\n';
  /* 제련, 연금, 작물 */
  rec += '\n### 제련 (용광로)\n\n' + Object.entries(D.SMELT_ORE).map(([o, i]) => '- **' + nm(i) + '** (' + code(i) + '): ' + nm(o) + ' 1개를 용광로에서 제련').join('\n') + '\n';
  if (D.ALCH) rec += '\n### 연금 (연금솥)\n\n' + D.ALCH.map(a => '- **' + nm(a.id) + '** (' + code(a.id) + '): ' + a.ing.map(nm).join(' + ')).join('\n') + '\n';
  if (D.CROPS) rec += '\n### 작물 재배\n\n' + Object.entries(D.CROPS).map(([k, c]) => '- **' + nm(c.out) + '** (' + code(c.out) + '): 씨앗 ' + nm(c.seed) + ', 자라는 데 ' + c.grow[0] + '~' + c.grow[1] + '초').join('\n') + '\n';
  if (D.BOOKS) rec += '\n### 책으로 여는 레시피\n\n' + D.BOOKS.map(bk => '- **' + bk.name + '** (' + bk.price + '코인): ' + [].concat(bk.grp || [], bk.nm || []).join(', ')).join('\n') + '\n';

  /* ---------- 얻는 방법 ---------- */
  const how = {}; const add = (id, s) => { (how[id] = how[id] || []).push(s); };
  for (const r of D.RECIPES) for (const o of (r.out || [])) add(o.id, '제작(' + (r.grp || '기타') + ')');
  for (const [id, a] of Object.entries(CX.gather || {})) add(id, '채집(' + a.join(', ') + ')');
  for (const m of (CX.mobs || [])) for (const id of m[1]) add(id, '몬스터 ' + m[0]);
  for (const [sh, v] of Object.entries(D.SHOPS || {})) for (const x of (v.buy || [])) add(x[0], '상점 ' + sh + ' ' + x[2] + '코인' + (x[1] > 1 ? '(' + x[1] + '개)' : ''));
  for (const f of D.FISH || []) add(f.id, '낚시(' + (f.hab === 'sea' ? '바다' : '강') + ')');
  for (const [s, o] of Object.entries(D.SMELT_ORE || {})) add(o, '제련');
  for (const a of D.ALCH || []) add(a.id, '연금');
  for (const [k, c] of Object.entries(D.CROPS || {})) add(c.out, '작물 재배');
  for (const [w, arr] of D.LOOT || []) for (const x of arr) add(x[0], '일반 상자');
  for (const x of D.TCHEST || []) if (!String(x[0]).startsWith('*')) add(x[0], '보물상자');
  for (const lvl of D.TRADE_REWARDS || []) for (const x of lvl) add(x[0], '교역 보상');
  const BK = { spd: '이동 속도', atk: '공격력', def: '방어력', reg: '재생', work: '작업 속도', breath: '숨결', night: '야시' };
  for (const [id] of Object.entries(I)) {
    if (/^ar_/.test(id)) add(id, '갑옷제작대에서 단조(위 "갑옷 단조" 참고)');
    else if (id.includes('~')) add(id, '룬 제단에서 룬 1개(rune_' + id.split('~')[1] + ')를 써서 새김(칼·단검·도끼·활만 가능)');
    else if (/^(feller|miner)_/.test(id)) add(id, '제작(작업대 · 기계, 넣은 ' + (id[0] === 'f' ? '도끼' : '곡괭이') + '의 재질에 따라 결과가 정해짐)');
  }
  const MAN = { coral: '산호초 보물상자', raw_meat: '덫의 기본 산출 / 일꾼 직업 사냥꾼의 산출', feather: '덫의 기본 산출 / 일꾼 직업 사냥꾼의 산출', gunpowder: '몬스터 처치 시 20% 확률로 1~2개', coal: '석탄 광석을 캠', dino_bone: '섬 땅속에 묻힌 뼈를 파서 얻음(발굴 보상)', bucket_w: '양동이를 들고 물가에서 사용해 채움', void_fruit: '공허나무를 벨 때 35% 확률로 추가' };
  for (const [k, v] of Object.entries(MAN)) if (I[k]) add(k, v);
  for (const id of Object.keys(I)) if (/^rl_b/.test(id)) add(id, '보스의 유물(업적 \'여덟 유물\' 설명 기준, 보스 처치 보상). 공허의 열쇠 제작 재료로 쓰임');
  const hw = id => { const a = [...new Set(how[id] || [])]; return a.length ? a.join(' / ') : '평소 플레이로는 얻지 않는다'; };

  /* ---------- 아이템 ---------- */
  const cats = [['도구와 무기', []], ['방어구', []], ['룬이 붙은 무기·도구', []], ['음식과 요리', []], ['물약', []], ['설치물과 건축', []], ['재료와 자원', []], ['탈것', []]];
  const C = n => cats.find(c => c[0] === n)[1];
  const pre = /^(pickaxe|axe|sword|dagger|hoe|hammer|rod|bow|feller|miner)_/;
  const XM = id => /^map_[sri]\d+$/.test(id);
  for (const [id, it] of Object.entries(I)) {
    if (XM(id)) continue;
    const f = []; const mx = it.max != null ? '최대 소지 ' + it.max : '';
    let line;
    if (it.armor) {
      const a = it.armor, pc = D.ARMOR_PIECES[a.piece]; const df = pc.def * D.ARMOR_MUL[a.mat] * D.QMUL[a.q] * D.ARMOR_BOOST;
      line = ['방어 ' + (Math.round(df * 100) / 100), '부위 ' + pc.name, '재질 ' + D.MATNAME[a.mat], '품질 ★' + a.q, it.dur != null ? '내구 ' + it.dur : ''];
      C('방어구').push([id, it, line]); continue;
    }
    if (it.rune) { C('룬이 붙은 무기·도구').push([id, it, ['룬 ' + (D.RUNES[it.rune] ? D.RUNES[it.rune].n : it.rune), it.dur != null ? '내구 ' + it.dur : '']]); continue; }
    const m = pre.exec(id);
    if (m || it.vehicle || it.hammer) {
      if (it.vehicle) { C('탈것').push([id, it, [mx]]); continue; }
      const kind = m ? m[1] : 'hammer', mat = id.slice(kind.length + 1); const L = [];
      if (D.WDMG[kind] && D.WDMG[kind][mat] != null) L.push('기본 피해 ' + D.WDMG[kind][mat], '공격 간격 ' + D.WCD[kind] + '초');
      if (kind === 'pickaxe' || kind === 'axe') { if (D.MAT_SPEED[mat] != null) L.push('캐는 시간 배율 ' + D.MAT_SPEED[mat] + ' (작을수록 빠름)'); if (D.RANK[mat] != null) L.push('재질 단계 ' + D.RANK[mat]); }
      if (kind === 'rod' && D.ROD_POWER[mat] != null) L.push('낚싯대 힘 ' + D.ROD_POWER[mat]);
      if (it.dur != null) L.push('내구 ' + it.dur); if (it.placeMat) L.push('설치형(' + it.place + ')');
      C('도구와 무기').push([id, it, L]); continue;
    }
    if (D.POT[id]) { const pt = D.POT[id]; const L = []; if (pt.hp) L.push('체력 ' + pt.hp + ' 회복'); if (pt.buf) L.push('효과 ' + Object.entries(pt.buf).map(([k, v]) => (BK[k] || k) + ' ' + v + '초').join(', ') + ' 동안'); C('물약').push([id, it, L]); continue; }
    if (D.FOOD[id] != null) { const L = ['회복 ' + D.FOOD[id]]; const bf = D.FOODBUF[id]; if (bf) L.push('효과 ' + Object.entries(bf).map(([k, v]) => (BK[k] || k) + ' ' + v + '초').join(', ') + ' 동안'); C('음식과 요리').push([id, it, L]); continue; }
    if (it.place) { C('설치물과 건축').push([id, it, [it.crop ? '씨앗/작물(' + it.crop + ')' : '설치 ' + it.place, mx]]); continue; }
    const L = [mx]; if (D.ARROW_MUL && D.ARROW_MUL[id] != null) L.push('화살 피해 배율 ' + D.ARROW_MUL[id]);
    if (D.SELLV && D.SELLV[id] != null) L.push('판매가 ' + D.SELLV[id]);
    C('재료와 자원').push([id, it, L]);
  }
  let itm = '아이템 ' + Object.keys(I).length + '개를 종류별로 모두 모았다. 형식: **이름** (아이디): 수치 / 얻는 방법. 효과 지속 시간은 모두 초 단위이다.\n\n종류별 개수: ' + cats.map(c => c[0] + ' ' + c[1].length).join(', ') + '.\n';
  for (const [name, arr] of cats) {
    if (!arr.length) continue;
    itm += '\n### ' + name + ' (' + arr.length + '개)\n\n';
    for (const [id, it, L] of arr) itm += '- **' + it.name + '** (' + code(id) + '): ' + L.filter(Boolean).join(', ') + ' / 얻는 방법: ' + hw(id) + '\n';
  }
  { const nS = Object.keys(I).filter(k => /^map_s\d+$/.test(k)).length, nR = Object.keys(I).filter(k => /^map_r\d+$/.test(k)).length, nI = Object.keys(I).filter(k => /^map_i\d+$/.test(k)).length;
    if (nS + nR + nI) itm += '\n### 탐험 지도 (' + (nS + nR + nI) + '개)\n\n- 지도 하나는 목적지 하나만 가리키고(아이디 끝 숫자가 목적지 번호), 최대 소지 1개이다. 월드마다 목적지가 달라 목적지 이름은 월드에서 정해진다. 들고 Ctrl로 연다.\n- **하늘 섬 탐험 지도** (map_s0~map_s' + (nS - 1) + '): 섬 지도 + 나침반 + 깃털 1개를 손으로 제작. 하늘 섬 하나와 그 주변을 보여 준다.\n- **소용돌이 탐험 지도** (map_r0~map_r' + (nR - 1) + '): 섬 지도 + 나침반 + 아무 물고기 1마리를 손으로 제작. 바다의 소용돌이 하나와 그 주변을 보여 준다.\n- **섬 탐험 지도** (map_i0~map_i' + (nI - 1) + '): 섬 지도 + 나침반 + 그 섬 몬스터가 떨어뜨리는 전리품 1개를 손으로 제작. 그 전리품을 떨어뜨리는 몬스터가 사는 섬과 그 주변을 보여 준다.\n';
  }
  const ver = D.ver, srcNote = '출처: ' + path.relative(GAMES, file) + ' (게임 코드). 이 구간은 guides/bf-gen.js 가 매일 다시 만든다.\n\n';

  const put = (text, tag, body) => { const a = '<!-- AUTO:' + tag + ' -->', e = '<!-- /AUTO:' + tag + ' -->', blk = a + '\n' + body.trimEnd() + '\n' + e;
    if (text.includes(a) && text.includes(e)) return text.replace(new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), () => blk);
    const k = '<!-- AUTO:ELEMENTS -->'; return text.includes(k) ? text.replace(k, () => blk + '\n\n' + k) : text.trimEnd() + '\n\n' + blk + '\n'; };
  if (doGuide) {
    const f = path.join(GAMES, 'guides', 'beaconfall.md'); let t = fs.readFileSync(f, 'utf8');
    t = put(t, 'BF_RECIPES', '## 모든 레시피 (코드 기준)\n\n' + srcNote + rec);
    t = put(t, 'BF_ITEMS', '## 모든 아이템 (코드 기준)\n\n' + srcNote + itm);
    fs.writeFileSync(f, t); console.log('guide ok', rec.length, itm.length);
  }
  if (doWiki && HUB) {
    const f = path.join(HUB, 'wiki', 'pages.json'); const P = JSON.parse(fs.readFileSync(f, 'utf8')); const now = new Date().toISOString().slice(0, 19) + 'Z';
    const mk = (slug, title, sort, head, body) => { const row = { game: 'beaconfall', slug, title, sort, body: head + '\n\n' + body.trim(), updated_at: now }; const i = P.findIndex(x => x.game === 'beaconfall' && x.slug === slug);
      if (i >= 0) { if (P[i].body === row.body) return false; P.splice(i, 1, row); } else P.push(row); return true; };
    const h1 = ':: 레시피 수 = ' + D.RECIPES.length + '개 (제작 장소 ' + groups.size + '곳)\n:: 갑옷 = 부위 4 × 재질 ' + D.ARMOR_MATS.length + ' × 품질 3\n:: 기준 = ' + (ver ? 'v' + ver : path.basename(file).replace(/^BEACONFALL-|\.html$/g, '')) + '\n:: 같이 보기 = **모든 아이템**, **제작 장소별 레시피**';
    const h2 = ':: 아이템 수 = ' + Object.keys(I).length + '개\n:: 기준 = ' + (ver ? 'v' + ver : path.basename(file).replace(/^BEACONFALL-|\.html$/g, '')) + '\n:: 같이 보기 = **모든 레시피**, **도구와 무기**';
    const strip = s => s.replace(/^### /gm, '## ');
    const c1 = mk('all-recipes', '모든 레시피', 17.1, h1, strip(rec)), c2 = mk('all-items', '모든 아이템', 17.2, h2, strip(itm));
    if (c1 || c2) { fs.writeFileSync(f, JSON.stringify(P, null, 0)); } console.log('wiki', c1, c2);
  }
})();

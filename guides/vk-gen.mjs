// Vowkeep 장별 지도·적 배치·이야기 구간을 게임 코드(play/js/data.js)에서 만들어요.
// 사용: node --no-experimental-global-navigator guides/vk-gen.mjs --games . [--guide] [--hub ../hub --wiki]
//  --guide : guides/vowkeep.md 의 <!-- AUTO:VK_MAPS --> 구간을 다시 써요 (없으면 AUTO:ELEMENTS 앞에 만들어요)
//  --wiki  : hub/wiki/pages.json 의 vowkeep 'chapter-maps' 쪽을 다시 써요
import fs from 'fs';
import path from 'path';
const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const GAMES = path.resolve(arg('--games') || '.');
const D = await import(path.join(GAMES, 'vowkeep/play/js/data.js'));
const KINDS = { 0: '입구', puz: '수수께끼 방', pit: '무너진 길(부수기)', dark: '어둠의 방', lift: '도르래·승강기' };
const PUZ = { plates: '발판', braziers: '화로 순서', oath: '서약 석상', targets: '과녁', basins: '물그릇', vines: '덩굴', levers: '레버', sigils: '문양', crystals: '수정', mirrors: '거울', embers: '불씨', icecrys: '얼음 수정', lanterns: '등불', vigil: '불침번', blackfire: '검은 불꽃' };
const inR = (x, y, rs) => rs.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
const FN = k => k;   // FOES 이름 그대로

function chapter(i, C, F) {
  const m = C.map, lines = [];
  lines.push('### ' + C.id + '장 · ' + C.place + (C.deep ? '' : ' (' + C.theme + ')'));
  lines.push('');
  lines.push('- 난이도 배율 ' + C.diff + ', 지도 크기 ' + m.w + ' × ' + m.h + '칸, 방 ' + m.areas.length + '개');
  lines.push('- 이 장의 적: ' + ['skel', 'archer', 'shield', 'elite'].map(k => F[k] ? F[k].name + ' (' + { skel: '근접', archer: '원거리', shield: '방패', elite: '정예' }[k] + (F[k].hp ? ', 체력 ×' + F[k].hp : '') + (F[k].speed ? ', 속도 ×' + F[k].speed : '') + ')' : '').filter(Boolean).join(', '));
  const B = C.boss;
  lines.push('- 보스: ' + B.name + ' (체력 ' + B.hp + ', 속도 ' + B.speed + ', 공격력 ' + B.dmg + ', 패턴 이름 ' + (B.ph || []).join(' / ') + ')');
  if (B.p2) lines.push('- 보스 2단계 안내 글: ' + B.p2.join(' / '));
  if (B.p3) lines.push('- 보스 3단계 안내 글: ' + B.p3.join(' / '));
  lines.push('- 시작 위치 (' + (m.start || []).join(', ') + '), 보스 자리 (' + (m.boss || []).join(', ') + '), 출구 (' + (m.exit || []).join(', ') + ')');
  lines.push('- 지도 안의 것: 적 ' + m.spawns.length + '마리, 함정 ' + m.traps.length + ', 모닥불 ' + m.fires.length + ', 제단 ' + m.altars.length + ', 상자 ' + m.chests.length + ', 비밀 방 ' + (m.secrets || []).length + ', 수수께끼 ' + (m.puzzles || []).length + (m.mimic >= 0 ? ', 미믹이 숨은 방 ' + (m.mimic + 1) + '번째' : ''));
  lines.push('');
  lines.push('방 순서(들어가는 순서) · 이름 · 종류 · 적 배치(해골/궁수/방패/정예) · 설명');
  lines.push('');
  const tot = { skel: 0, archer: 0, shield: 0, elite: 0 };
  m.areas.forEach((a, n) => {
    const c = { skel: 0, archer: 0, shield: 0, elite: 0, mimic: 0 };
    for (const [k, x, y] of m.spawns) if (inR(x, y, a.r)) c[k] = (c[k] || 0) + 1;
    const cnt = ['skel', 'archer', 'shield', 'elite'].map(k => c[k]).join('/');
    for (const k of Object.keys(tot)) tot[k] += c[k] || 0;
    const tp = a.boss ? '보스 방' : a.rest ? '모닥불(저장 지점)' : a.puz ? (PUZ[a.puz] || a.puz) + ' 수수께끼' : a.dark ? '어둠의 방' : a.cut ? KINDS[a.cut] || a.cut : '전투';
    const tr = m.traps.filter(([x, y]) => inR(x, y, a.r)).length, ch = m.chests.filter(([x, y]) => inR(x, y, a.r)).length, al = m.altars.filter(([x, y]) => inR(x, y, a.r)).length;
    const ex = [tr ? '함정 ' + tr : '', ch ? '상자 ' + ch : '', al ? '제단 ' + al : ''].filter(Boolean).join(', ');
    lines.push((n + 1) + '. **' + a.name + '** · ' + tp + ' · 적 ' + cnt + (ex ? ' · ' + ex : '') + ' · ' + a.line);
  });
  lines.push('');
  lines.push('적 배치 합계(해골/궁수/방패/정예): ' + ['skel', 'archer', 'shield', 'elite'].map(k => tot[k]).join('/') + '. 배치 수는 방마다 기본 수의 1.5배(정예는 그대로)를 반올림한 값이에요.');
  lines.push('');
  lines.push('이야기 첫 글: ' + C.intro.join(' '));
  lines.push('');
  lines.push('이야기 끝 글(엔딩): ' + C.outro.join(' '));
  lines.push('');
  return lines;
}

const out = [];
out.push('## 장별 지도·적 배치·이야기 (코드 기준)');
out.push('');
out.push('출처: vowkeep/play/js/data.js (' + D.VERSION + ' · 빌드 ' + D.BUILD + '). 이 구간은 guides/vk-gen.mjs 가 매일 다시 만든다. 위치 값은 지도 칸 좌표이고 같은 장은 늘 같은 지도이다.');
out.push('');
out.push('끝까지 가는 길: 1장부터 8장까지 장마다 보스를 쓰러뜨리면 그 장의 끝 글이 나오고 다음 장으로 이어진다. 8장 보스 "' + D.CHAPTERS[7].boss.name + '"를 쓰러뜨리면 마지막 글이 나온다. 그 뒤에는 끝없는 심연(층마다 저주가 하나씩 쌓이는 모드)이 열린다.');
out.push('');
D.CHAPTERS.forEach((C, i) => out.push(...chapter(i, C, D.FOES[i] || D.FOES[0])));
// 심연: 1~8층 구조
D.setChapterData(D.DEEP_I);
const dp = D.CH, rooms = dp.map.areas;
out.push('### 끝없는 심연');
out.push('');
out.push('- 한 층은 방 ' + rooms.length + '개 (입구, 전투 방, 돌길, 어둠 또는 제단 방, 모닥불·상자 방, 정예 방, 보스 방). 층마다 구역은 무작위로 짜이고, 층 수가 오를수록 적 난이도 배율이 1.2 + 0.06 × (층 − 1)로 오른다.');
out.push('- 8장을 깨면 열린다. 한 층을 깰 때마다 무작위 저주 하나가 쌓이고, 모두 쓰러지면 끝난다. 최고 기록은 층 수로 남는다.');
out.push('- 저주 ' + D.CURSES.length + '종: ' + D.CURSES.map(c => c.name + '(' + c.desc + ')').join(', ') + '.');
out.push('- 심연 보스: 장 보스를 층 순서대로 돌려 쓰고(첫 층의 장은 시드로 정해짐), 이름 앞에 "심연의"가 붙으며 체력은 원래 보스 × 0.45 × (1 + 0.1 × (층 − 1)), 저주 "질긴 수호자"가 하나 쌓일 때마다 ×(1 + 0.3)씩 더해진다.');
out.push('');
const md = out.join('\n');
const gf = path.join(GAMES, 'guides/vowkeep.md');
if (A.includes('--guide')) {
  let s = fs.readFileSync(gf, 'utf8'); const B = '<!-- AUTO:VK_MAPS -->', E = '<!-- /AUTO:VK_MAPS -->';
  const blk = B + '\n' + md + E;
  if (s.includes(B)) s = s.replace(new RegExp(B + '[\\s\\S]*?' + E), () => blk);
  else s = s.replace('<!-- AUTO:ELEMENTS -->', () => blk + '\n\n<!-- AUTO:ELEMENTS -->');
  fs.writeFileSync(gf, s); console.log('guide ok', md.length);
}
if (A.includes('--wiki')) {
  const f = path.join(path.resolve(arg('--hub')), 'wiki/pages.json'), P = JSON.parse(fs.readFileSync(f, 'utf8'));
  const wl = md.split('\n').slice(2); wl[0] = '위치는 지도 칸 좌표이고, 같은 장은 늘 같은 지도이다.';   // 위키에는 출처 줄 대신 플레이어용 설명
  const body = ':: 장 수 = 8장 + 끝없는 심연\n:: 기준 = ' + D.VERSION + ' · 빌드 ' + D.BUILD + '\n\n' + wl.join('\n').replace(/^### /gm, '## ').replace(/^- (.*)$/gm, '- $1');
  let p = P.find(x => x.game === 'vowkeep' && x.slug === 'chapter-maps'), ch = 0;
  if (!p) { P.push({ game: 'vowkeep', slug: 'chapter-maps', title: '장별 지도·적 배치', sort: 3.5, body, updated_at: new Date().toISOString().slice(0, 19) + 'Z' }); ch = 1; }
  else if (p.body !== body) { p.body = body; p.updated_at = new Date().toISOString().slice(0, 19) + 'Z'; ch = 1; }
  if (ch) fs.writeFileSync(f, JSON.stringify(P));
  console.log('wiki', ch);
}
process.exit(0);

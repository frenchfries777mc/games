/* Gatecrash 맵 12개의 구조(크기, 구간, 무기 자리, 점프대, 엘리베이터, 무빙워크)를 게임 코드(play/js/data.js, maps.js)에서 만들어요.
   사용: node guides/gc-gen.js --games . [--guide] [--hub ../hub --wiki]
   --guide : guides/gatecrash.md 의 <!-- AUTO:GC_MAPS --> 구간을 다시 써요 (없으면 AUTO:ELEMENTS 앞에 만들어요)
   --wiki  : hub/wiki/pages.json 의 gatecrash 'map-details' 쪽을 다시 써요 */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const GAMES = path.resolve(arg('--games') || '.');
const dir = path.join(GAMES, 'gatecrash/play/js/');
const ctx = { console, Math, Object, Array, JSON, Set, Map, Number, String, Symbol, performance: { now: () => 0 } };
vm.createContext(ctx);
let src = '';
for (const f of ['data.js', 'maps.js']) src += fs.readFileSync(dir + f, 'utf8') + '\n';
src += '\nthis.MAPS=MAPS;this.MAP_IDS=MAP_IDS;this.WEAPONS=WEAPONS;this.WEP_IDS=WEP_IDS;this.TS=TS;this.PH=PH;this.VERSION=VERSION;this.BUILD=BUILD;';
vm.runInContext(src, ctx);
const TH = { lobby: '로비', office: '사무실', cafe: '카페', server: '서버실', terminal: '터미널', gates: '탑승구', tarmac: '활주로', factory: '공장' };
const out = [];
out.push('## 맵 12개 구조 (코드 기준)');
out.push('');
out.push('출처: gatecrash/play/js/data.js, maps.js (v' + ctx.VERSION + ' · 빌드 ' + ctx.BUILD + '). 이 구간은 guides/gc-gen.js 가 매일 다시 만든다. 칸은 타일 한 칸이고 ' + ctx.TS + '픽셀이다. 맵 모양은 늘 같다(무작위로 바뀌는 것은 무기 종류뿐이다).');
out.push('');
out.push('공통: 달리는 사람은 4명이고 출발선 4곳(슬롯 순서)에서 동시에 출발해 도착 지점에 먼저 닿으면 끝난다. 무기 자리는 맵마다 정해진 곳에 있고, 주우면 14초 뒤 무작위 무기로 다시 나온다.');
out.push('');
const rows = [];
for (const id of ctx.MAP_IDS) {
  const M = ctx.MAPS[id], m = M.make();
  const ch = {}; for (const r of m.g) for (const c of r) ch[c] = (ch[c] || 0) + 1;
  const ot = {}; for (const o of m.objs) ot[o.t] = (ot[o.t] || 0) + 1;
  const F = m.finish, st = m.starts[0];
  const dx = Math.round(Math.abs((F.x0 + F.x1 + 1) / 2 * ctx.TS - st.x)), dy = Math.round(st.y - (F.y0 + F.y1) / 2 * ctx.TS);
  out.push('### ' + M.name + ' (' + id + ')');
  out.push('');
  out.push('- 설명: ' + M.desc);
  out.push('- 크기: ' + m.w + ' × ' + m.h + '칸 (' + m.w * ctx.TS + ' × ' + m.h * ctx.TS + '픽셀). 출발에서 도착까지 가로 약 ' + dx + '픽셀, 높이 차 약 ' + dy + '픽셀 ' + (dy > 0 ? '위' : '아래') + '.');
  out.push('- 도착 지점: 칸 (' + F.x0 + ',' + F.y0 + ')~(' + F.x1 + ',' + F.y1 + '). 출발선 4곳의 x: ' + m.starts.map(s => s.x).join(', ') + ' (y ' + m.starts[0].y + ').');
  out.push('- 무기 자리 ' + m.spawns.length + '곳, 점프대 ' + (m.pads || []).length + '곳' + ((m.pads || []).length ? ' (x ' + m.pads.map(p => Math.round(p.x)).join(', ') + ')' : '') + ', 엘리베이터 ' + (ot.liftshaft || 0) + '대, 무빙워크 ' + (((ch['>'] || 0) + (ch['<'] || 0)) ? '오른쪽 ' + (ch['>'] || 0) + '칸 / 왼쪽 ' + (ch['<'] || 0) + '칸' : '없음') + ', 미끄러운(얼음) 바닥 ' + (ch.I ? ch.I + '칸' : '없음') + ', 위로 뚫고 올라가는 발판 ' + (ch['='] || 0) + '칸.');
  out.push('- 구간 ' + m.rooms.length + '개: ' + m.rooms.map((r, i) => (i + 1) + '. ' + (TH[r.theme] || r.theme) + '(' + (r.x1 - r.x0 + 1) + '칸)').join(', '));
  const names = { stairwell: '계단', boxes: '상자 더미', cone: '고깔', plant: '화분', desk: '책상', counter: '카운터', trolley: '카트', trolleyB: '카트', checkin: '체크인 데스크', xray: '검색대', detector: '금속 탐지기', luggage: '짐', baggagecart: '수하물 카트', plane: '비행기', traincar: '열차', kiosk: '매점', ticket: '매표기', turnstile: '개찰구', machine: '기계', crate: '상자', barrel: '드럼통', helipad: '헬기장', fountain: '분수', mannequin: '마네킹', bed: '침대', reception: '접수대', wheelchair: '휠체어', scanner: '스캐너', piano: '피아노', drums: '드럼', hoop: '농구 골대', hurdleBar: '허들', statue: '조각상', bones: '공룡 뼈', vitrine: '진열장', rocket: '로켓', seats: '객석', camera: '카메라', spot: '조명', mixer: '믹서', antenna: '안테나' };
  const sel = Object.entries(ot).filter(([k]) => names[k]).map(([k, v]) => names[k] + ' ' + v);
  if (sel.length) out.push('- 눈에 띄는 구조물(개수): ' + sel.join(', '));
  out.push('');
  rows.push([M.name, m.w, m.h, m.spawns.length, (m.pads || []).length, ot.liftshaft || 0, ch['>'] || 0, ch['<'] || 0, ch.I || 0]);
}
out.push('한눈에 비교 (이름, 가로 칸, 세로 칸, 무기 자리, 점프대, 엘리베이터, 오른쪽 무빙워크 칸, 왼쪽 무빙워크 칸, 얼음 칸):');
out.push('');
for (const r of rows) out.push('- **' + r[0] + '**: ' + r.slice(1).join(', '));
out.push('');
const md = out.join('\n');
const gf = path.join(GAMES, 'guides/gatecrash.md');
if (A.includes('--guide')) {
  let s = fs.readFileSync(gf, 'utf8'); const B = '<!-- AUTO:GC_MAPS -->', E = '<!-- /AUTO:GC_MAPS -->', blk = B + '\n' + md + E;
  if (s.includes(B)) s = s.replace(new RegExp(B + '[\\s\\S]*?' + E), () => blk);
  else s = s.replace('<!-- AUTO:ELEMENTS -->', () => blk + '\n\n<!-- AUTO:ELEMENTS -->');
  fs.writeFileSync(gf, s); console.log('guide ok', md.length);
}
if (A.includes('--wiki')) {
  const f = path.join(path.resolve(arg('--hub')), 'wiki/pages.json'), P = JSON.parse(fs.readFileSync(f, 'utf8'));
  // 위키는 플레이어가 읽는 글이라 출처 줄(3번째 줄) 대신 맵 설명만 두고, 기준 빌드는 머리 줄에 적어요
  const wl = md.split('\n').slice(2); wl[0] = '칸은 타일 한 칸이고 ' + ctx.TS + '픽셀이다. 맵 모양은 늘 같고, 판마다 바뀌는 것은 무기 종류뿐이다.';
  const body = ':: 맵 수 = 12개\n:: 기준 = v' + ctx.VERSION + ' · 빌드 ' + ctx.BUILD + '\n\n' + wl.join('\n').replace(/^### /gm, '## ');
  let p = P.find(x => x.game === 'gatecrash' && x.slug === 'map-details'), ch = 0;
  const now = new Date().toISOString().slice(0, 19) + 'Z';
  if (!p) { P.push({ game: 'gatecrash', slug: 'map-details', title: '맵 12개 구조 자세히', sort: 3.5, body, updated_at: now }); ch = 1; }
  else if (p.body !== body) { p.body = body; p.updated_at = now; ch = 1; }
  if (ch) fs.writeFileSync(f, JSON.stringify(P));
  console.log('wiki', ch);
}

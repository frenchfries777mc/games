/* Kitchen Defense 맵별 길·장애물·설치 가능 칸을 게임 코드(prototypes/kitchendefense/index.html)에서 만들어요.
   사용: NODE_PATH=$(npm root -g) node guides/kd-gen.js --games . [--guide]
   --guide : guides/kitchendefense.md 의 <!-- AUTO:KD_MAPS --> 구간을 다시 써요 (없으면 AUTO:ELEMENTS 앞에 만들어요) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const GAMES = path.resolve(arg('--games') || '.');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(GAMES, 'prototypes/kitchendefense/index.html')); await p.waitForTimeout(2500);
  const D = await p.evaluate(() => {
    const o = [];
    for (let i = 0; i < MAPS.length; i++) {
      setMap(i);
      let free = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!BLOCK.has(c + ',' + r)) free++;
      o.push({ n: MAP.n, d: MAP.d, wp: MAP.wp, obs: MAP.obs, total: Math.round(TOTAL), free });
    }
    const W = []; for (let n = 1; n <= 30; n++) W.push({ n, g: waveGroups(n) });
    return { o, COLS, ROWS, TS, ED: JSON.parse(JSON.stringify(ED)), ENM, W, hasSp: ED.egg.sp };
  });
  await b.close();
  const NM = { table: '탁자', crate: '상자' };
  const out = [];
  out.push('## 맵별 길과 설치 칸 (코드 기준)');
  out.push('');
  out.push('출처: prototypes/kitchendefense/index.html. 이 구간은 guides/kd-gen.js 가 매일 다시 만든다. 지도는 ' + D.COLS + '×' + D.ROWS + '칸(칸 ' + D.TS + 'px)이고, 좌표는 (열, 행)이며 열 −1은 화면 왼쪽 밖이다. 적은 첫 좌표에서 들어와 마지막 좌표(오른쪽 끝)로 나가고, 나가면 냉장고가 맞는다. 오른쪽 끝 열 15의 3~7행도 설치할 수 없다.');
  out.push('');
  out.push('길이를 적 속도(픽셀/초, 웨이브 배율 전)로 나누면 지나가는 데 걸리는 시간이다. 적 속도는 웨이브마다 (1 + 0.015 × (웨이브 − 1))배로 오르고 최대 1.8배다. 적 체력은 웨이브마다 (1 + 0.1 × (웨이브 − 1)) × 1.03^(웨이브 − 1)배다(보스 제외).');
  out.push('');
  D.o.forEach((m, i) => {
    out.push('### ' + (i + 1) + '. ' + m.n + ' — ' + m.d);
    out.push('');
    out.push('- 길 꺾임 ' + m.wp.length + '곳: ' + m.wp.map(q => '(' + q[0] + ',' + q[1] + ')').join(' → '));
    out.push('- 길 길이 약 ' + m.total + 'px. 달걀은 약 ' + Math.round(m.total / D.ED.egg.sp) + '초, 당근은 약 ' + Math.round(m.total / D.ED.carrot.sp) + '초, 팝콘은 약 ' + Math.round(m.total / D.ED.pop.sp) + '초 걸린다(웨이브 속도 배율 제외).');
    out.push('- 타워를 놓을 수 있는 칸: ' + m.free + '칸 (전체 ' + D.COLS * D.ROWS + '칸 중 길과 장애물 칸 제외)');
    const g = {}; for (const [c, r, t] of m.obs) (g[t] = g[t] || []).push('(' + c + ',' + r + ')');
    out.push('- 장애물 ' + m.obs.length + '개' + (m.obs.length ? ': ' + Object.entries(g).map(([t, a]) => (NM[t] || t) + ' ' + a.length + '개 ' + a.join(' ')).join(' / ') : ' (없음)'));
    out.push('');
  });

  out.push('## 적 종류 (코드 기준)');
  out.push('');
  out.push('체력, 속도(픽셀/초), 잡으면 주는 코인, 떨구는 재료(확률), 새어 나가면 냉장고가 잃는 체력(leak, 기본 1)이다.');
  out.push('');
  const DR = { egg: '달걀', carrot: '당근', juice: '주스', pepper: '고추', mushroom: '버섯', cabbage: '양배추' };
  for (const [k, e] of Object.entries(D.ED)) {
    out.push('- **' + (e.name || D.ENM[k] || k) + '** (' + k + '): 체력 ' + e.hp + ', 속도 ' + e.sp + ', 코인 ' + e.coin + ', 드롭 ' + (DR[e.drop[0]] || e.drop[0]) + ' ' + Math.round(e.drop[1] * 100) + '%' + (e.dropN ? ' ×' + e.dropN : '') + (e.shield ? ', 방어막 ' + e.shield : '') + (e.leak ? ', 새면 −' + e.leak : '') + (k.startsWith('boss') ? ' (보스)' : ''));
  }
  out.push('');
  out.push('## 웨이브별 구성 (코드 기준)');
  out.push('');
  out.push('웨이브 10은 중간 보스(체력 ×0.45, 판마다 무작위 보스 종류), 20은 보스(판마다 무작위로 정해진 다른 종류), 30부터는 10웨이브마다 보스가 나온다(30=양배추왕, 40=라면 용, 50=케이크 마왕 순으로 돌고 체력 배율은 1 + (웨이브 − 20) ÷ 10 × 0.6). 보스 웨이브(20 이후)는 보스와 함께 달걀, 당근, 양파, 얼음이 나온다. 형식: 종류 마릿수(간격 초, 시작 초).');
  out.push('');
  for (const w of D.W) out.push('- 웨이브 ' + w.n + ': ' + w.g.map(g => (D.ENM[g.type] || { bossM: '중간보스', bossF: '보스', bossX: '보스' }[g.type] || g.type) + ' ' + g.count + '(' + g.gap + ',' + g.off + ')').join(', '));
  out.push('');
  const md = out.join('\n'), gf = path.join(GAMES, 'guides/kitchendefense.md');
  if (A.includes('--guide')) {
    let s = fs.readFileSync(gf, 'utf8'); const B = '<!-- AUTO:KD_MAPS -->', E = '<!-- /AUTO:KD_MAPS -->', blk = B + '\n' + md + E;
    if (s.includes(B)) s = s.replace(new RegExp(B + '[\\s\\S]*?' + E), () => blk);
    else s = s.replace('<!-- AUTO:ELEMENTS -->', () => blk + '\n\n<!-- AUTO:ELEMENTS -->');
    fs.writeFileSync(gf, s); console.log('guide ok', md.length);
  }
})();

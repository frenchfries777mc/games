/* Tumblecrown 전용 방장
   오라클 서버에서 화면 없는 브라우저로 Tumblecrown을 열어, 온라인 대전 공개 방(q1)을 하나 대신 열어 둬요.
   서버는 사람이 아니라 경기에서 봇 한 자리로 서 있고, 그래서 사람 아홉 명이 모이면 시작해요.
   경기가 끝나거나 오류가 나면 스스로 새 방을 다시 열어요 (그때 새 빌드도 받아요). 기다리는 방에 사람이 없을 때 새 빌드가 올라와도 스스로 다시 열어요.
   설정(환경변수):  TC_URL  게임 주소 (기본: 공개 사이트의 최신 빌드)  TC_ROOMS  동시에 열어 둘 방 수 (기본 1)  TC_MODES  방마다 열 모드를 쉼표로 (예: rank,normal 이면 방1은 랭크전, 방2는 5vs5 클래식, 기본은 모두 normal) */
const { chromium } = require('playwright');
const URL = process.env.TC_URL || 'https://frenchfries777.com/games/prototypes/tumblecrown/index.html?dedicated=1';
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MODES = (process.env.TC_MODES || '').split(',').map(x => x.trim()).filter(Boolean), modeOf = i => MODES.length ? MODES[i % MODES.length] : 'normal';
const BJ = URL.replace(/index\.html.*$/, 'build.json');
const getBuild = async () => { try { const r = await fetch(BJ + '?t=' + Date.now(), { cache: 'no-store' }); return (await r.json()).build | 0; } catch (e) { return 0; } };
let browser = null, stopping = false;
/* 브라우저 시작: 먼저 샌드박스를 켜고 시도하고, 서버가 허락하지 않아 실패할 때만 샌드박스 없이 다시 해요 (HOST_NO_SANDBOX=1 이면 처음부터 끄고 해요) */
async function launchBrowser(args) {
  const sb = process.env.HOST_NO_SANDBOX !== '1';
  if (sb) { try { const b = await chromium.launch({ args, chromiumSandbox: true }); log('브라우저 샌드박스 켜짐'); return b; } catch (e) { log('샌드박스를 켤 수 없어서 끄고 다시 해요:', String(e && e.message || e).split('\n')[0].slice(0, 120)); } }
  return chromium.launch({ args, chromiumSandbox: false });
}

async function runRoom(i) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 320 } });
  const page = await ctx.newPage(); let startedAt = 0, endedAt = 0, ok = false, emptySince = 0;
  // 서버 방장은 로그인 페이지가 필요 없어요: 어떤 이유로든 거기로 가려 하면 막고 기록해 둬요 (Cloudflare에서 이 서버 IP가 /log-in/ 을 계속 불러서, 누가 부르는지 알아내려고)
  await ctx.route(/\/log-in\//, r => { log('로그인 페이지 요청을 막았어요', r.request().resourceType(), r.request().url().slice(0, 120), '← 화면', page.url().slice(0, 100)); r.abort(); });
  page.on('framenavigated', f => { if (f === page.mainFrame()) log('화면 이동', f.url().slice(0, 140)); });
  const close = async why => { log('방 닫음', why || ''); try { await ctx.close(); } catch (e) { } };
  page.on('pageerror', e => { const m = String(e && e.message || e); if (!/ResizeObserver|Script error/.test(m)) log('page error', m.slice(0, 160)); });
  try {
    await page.goto(URL + (URL.includes('?') ? '&' : '?') + 'mode=' + modeOf(i), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.__ffd && typeof window.Peer === 'function', null, { timeout: 60000 });
    await page.evaluate(n => window.__ffd.open(n), i + 1);
    const t0 = Date.now(); let st = null;
    while (Date.now() - t0 < 20000) { await sleep(500); st = await page.evaluate(() => window.__ffd.status()); if (st.live || st.err) break; }
    if (!st || !st.live) { await close('방 열기 실패 ' + (st && st.err)); return false; }
    log('방 열림 (' + modeOf(i) + ')'); ok = true; const b0 = await getBuild(); let chk = Date.now();
    while (!stopping) {
      await sleep(1000); st = await page.evaluate(() => window.__ffd.status());
      if (st.err) { await close('오류 ' + st.err); break; }
      // 새 빌드가 올라오면, 기다리는 방에 아무도 없을 때 스스로 닫고 새 빌드로 다시 열어요
      if (!st.started && !st.humans && Date.now() - chk > 30000) { chk = Date.now(); const b1 = await getBuild(); if (b0 && b1 && b1 !== b0) { log('새 빌드 b' + b1); await close('새 빌드로 다시 열기'); break; } }
      if (st.started && !startedAt) { startedAt = Date.now(); log('경기 시작'); }
      // 경기 중에 사람이 다 나가면 봇끼리 계속 돌지 않게 10초 뒤 닫고 새 방을 열어요 (st.conns 는 b327부터. 옛 빌드에는 없어서 숫자일 때만 봐요)
      if (st.started && !st.ended && typeof st.conns === 'number') { if (st.conns > 0) emptySince = 0; else if (!emptySince) emptySince = Date.now(); else if (Date.now() - emptySince > 10000) { await close('사람이 다 나감'); break; } } else emptySince = 0;
      if (st.ended) { if (!endedAt) { endedAt = Date.now(); log('경기 끝'); } if (Date.now() - endedAt > 15000) { await close('경기 끝남'); break; } }
      if (startedAt && Date.now() - startedAt > 30 * 60 * 1000) { await close('너무 오래 진행됨'); break; }
    }
  } catch (e) { log('오류', String(e && e.message || e).slice(0, 200)); await close('오류'); }
  return ok;
}
async function slot(i) {
  let fails = 0;
  while (!stopping) { const ok = await runRoom(i); fails = ok ? 0 : fails + 1; await sleep(ok ? 2000 + i * 3000 : Math.min(60000, 5000 * fails)); }
}
async function main() {
  browser = await launchBrowser(['--disable-dev-shm-usage', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding']);
  browser.on('disconnected', () => { if (!stopping) { log('브라우저가 꺼졌어요, 다시 시작해요'); process.exit(1); } });
  log('Tumblecrown 전용 방장 시작', URL);
  const n = Math.max(1, Math.min(3, +process.env.TC_ROOMS || 1)); await Promise.all(Array.from({ length: n }, (_, i) => slot(i)));
}
process.on('SIGTERM', () => { stopping = true; process.exit(0); });
process.on('SIGINT', () => { stopping = true; process.exit(0); });
main().catch(e => { console.error(e); process.exit(1); });

// Tumblecrown · © 2026 Frenchfries777 · CC BY-NC-ND 4.0
// 화면 흐름, 조작, 멀티(친구 초대, PeerJS), 저장
import { View } from './render.js';
import { createGame, step, snapshot, chooseBless, carryOver, koPlayer, surVote, INTRO_T, HV_DELAY, wallClamp, setupRange, callBots } from './sim.js';
import { useMode, RECALL_CD, pushTime, TEAMS, FLAG_T, FLAG_R, RESP_T, MODES, ROLES, ROLE_IDS, COLORS, BOT_NAMES, MAX_PLAYERS, BLESSINGS, CHAPTERS, CH, FOES, MAP, ACHIEVEMENTS, COSMETICS, WEEKLY, weekInfo, VERSION, BUILD, roleLevel, CHAR_RANKS, charRankFor, rankImg, roleImg, typeImg, typeFile, MASTERY_PT, MASTERY_BASE, MODE_MASTERY, streakBonusFor, COMBOS, DEEP, DEEP_I, ROLE_PUZ, flagShown, achImg, itemImg } from './data.js';
import { collide as mapCollide, areaAt, floorCell, MW, MH, CS, cw, useChapter, chapterIndex, SOPEN, openSecret, resetSecrets, hiddenCell, GOPEN, openGate, setDoors, DSTATE, setBridges, BR, HOLE, PDOWN, dropPillar, LIFTH, liftOk, CUT } from './map.js';
import * as SFX from './sfx.js';
import * as MUS from './music.js';
import { T, trDom } from './tr.js';
import * as RP from './replay.js';

trDom(document.body);

const $ = id => document.getElementById(id);
{ const ab = $('achBtnImg'); if (ab) ab.src = 'item/ui-ach.svg?v=' + BUILD; }   // 도전과제 단추 로고도 새 빌드마다 새로 받아요
const qs = new URLSearchParams(location.search);
const DEV_CH = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && qs.has("ch");
const PUB_CAP = 10, PICK_T = 25, PREFIX = 'ff-tumblecrown-', CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', SNAP_HZ = 20;
const TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (TOUCH) document.body.classList.add('touch');

/* ---------- 저장 ---------- */
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
const SEA_MIN = 90;   // 시즌이 끝났을 때 브론즈(90점) 이상이면 그 시즌 칭호를 받아요
// 시즌제: 매달 1일 0시(한국 시간)에 랭킹 점수가 0점으로 돌아가고, 지난 시즌 결과가 칭호로 남아요
function seasonTitle(id, tk) { const r = CHAR_RANKS[tk | 0]; return r ? T('{0} 시즌 {1}', id, r.name) : ''; }
function seasonRoll() {
  const cur = seasonId(); if (SAVE.sea === cur) return false;
  if (!SAVE.sea) { SAVE.sea = cur; save(); return false; }   // 처음에는 지금 점수가 이번 시즌 점수예요
  const pts = SAVE.rating | 0, rk = charRankFor(pts), tk = CHAR_RANKS.indexOf(rk);
  SAVE.seasons = [{ id: SAVE.sea, pts, tk, ti: pts >= SEA_MIN ? 1 : 0 }].concat(SAVE.seasons || []).slice(0, 24);
  S.seaNews = { id: SAVE.sea, pts, tk, ti: pts >= SEA_MIN };
  SAVE.sea = cur; SAVE.rating = 0; save(); return true;
}
function myTitle() { const q = (SAVE.seasons || []).find(x => x.id === SAVE.titleSel && x.ti); return q ? { id: q.id, tk: q.tk } : null; }
function seaNotice() { const n = S.seaNews; if (!n) return; S.seaNews = null; toast(T('새 시즌이 시작됐어요! 지난 시즌 {0}점 · {1}', n.pts, CHAR_RANKS[n.tk | 0].name) + (n.ti ? ' · ' + T('칭호 「{0}」을 받았어요', seasonTitle(n.id, n.tk)) : ''), 7000); }
function paintSeason() {
  seasonRoll(); seaNotice();
  const pts = SAVE.rating | 0, rk = charRankFor(pts);
  $('seaNow').innerHTML = '<b>' + esc(seasonId()) + ' ' + T('시즌') + '</b><br>' + rankImg(rk, 22) + T('내 랭킹 {0}점 · {1}', pts, rk.name) + '<br><small>' + T('이번 시즌은 {0}일 남았어요 (매달 1일 0시에 새 시즌, 점수는 0점으로)', seasonDaysLeft()) + '</small>';
  const L = $('seaList'), sl = SAVE.seasons || []; L.innerHTML = '';
  if (!sl.length) L.innerHTML = '<p class="note">' + T('지난 시즌 기록이 아직 없어요. 시즌이 끝날 때 브론즈(90점) 이상이면 칭호를 받아요.') + '</p>';
  for (const q of sl) {
    const d = document.createElement('div'), rk2 = CHAR_RANKS[q.tk | 0] || CHAR_RANKS[0]; d.className = 'r';
    d.innerHTML = '<b></b><small></small>' + (q.ti ? '<button class="btn' + (SAVE.titleSel === q.id ? ' gold' : '') + '"></button>' : '');
    d.querySelector('b').innerHTML = rankImg(rk2, 18) + esc(q.id) + ' ' + T('시즌');
    d.querySelector('small').textContent = T('{0}점 · {1}', q.pts, rk2.name) + (q.ti ? ' · ' + T('칭호') + ' ' + seasonTitle(q.id, q.tk) : '');
    const bt = d.querySelector('button'); if (bt) { bt.textContent = SAVE.titleSel === q.id ? T('장착 중') : T('장착'); bt.onclick = () => { SFX.play('click'); SAVE.titleSel = SAVE.titleSel === q.id ? '' : q.id; save(); paintSeason(); paintWho(); }; }
    L.appendChild(d);
  }
}
function seasonId() { const d = new Date(Date.now() + 9 * 36e5); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
function seasonDaysLeft() { const d = new Date(Date.now() + 9 * 36e5), end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); return Math.max(1, Math.ceil((end - d.getTime()) / 864e5)); }
const RANK_WIN = 30, RANK_LOSS = 20;   // 랭크전: 이기면 +30점, 지면 -20점 (0점 아래로는 내려가지 않아요)
const SAVE = Object.assign({ honor: 0, xp: {}, ach: {}, clears: {}, role: 'knight', cos: { own: {}, on: {} }, set: { vol: 70, px: 3, bloom: 1, shake: 1 } }, lsGet('tumblecrown.save', {}));
const SET0 = lsGet('tumblecrown.save', {}).set || {};   // 이 기기에서 처음 실행인지(기기 고르기) 알려고 원래 값을 기억해 둬요
SAVE.set = Object.assign({ mv: 'wasd', keys: {}, vol: 70, px: 3, bloom: 1, shake: 1, fps: 0, opt: matchMedia('(pointer: coarse)').matches ? 1 : 0 }, SAVE.set || {});
// 최적화: 허브 설정의 공용 값(ff_perf)이 있으면 그걸 따르고, 여기서 바꾸면 공용 값도 같이 바꿔요
let FPS_CAP = 0;
function perfApply() {
  let has = false; try { has = !!localStorage.getItem('ff_perf'); } catch (e) { }
  const P = window.FFPerf && has ? FFPerf.get() : null, mob = SAVE.set.dev === 'm';   // 기기를 모바일로 고르면 최적화는 항상 켜져요
  if (P) SAVE.set.opt = P.low || P.fx === 'low' ? 1 : 0;
  if (mob) SAVE.set.opt = 1;
  FPS_CAP = mob ? 30 : P && P.fps ? P.fps : SAVE.set.opt ? 30 : 0;
  try { view.setLow(!!SAVE.set.opt); view.setMobile(mob); view.shakeOn = mob ? false : !!SAVE.set.shake; } catch (e) { }   // 처음 부를 때는 아직 화면(view)이 없어요
}
perfApply();
// 기기 고르기: 처음 한 번 묻고, 나중에는 설정에서 바꿔요. 컴퓨터는 지금 성능 그대로, 모바일은 극단적으로 줄여요
function setDevice(d) {
  SAVE.set.dev = d;
  if (d === 'pc' && SET0.opt === undefined) SAVE.set.opt = 0;   // 새 기기에서 컴퓨터를 고르면 기본 화질 (이미 직접 정해 둔 값은 그대로)
  if (d === 'm') SAVE.set.opt = 1;
  try { if (window.FFPerf && (d === 'm' || SAVE.set.opt === 0)) FFPerf.set({ low: !!SAVE.set.opt, fx: SAVE.set.opt ? 'low' : 'high', fps: SAVE.set.opt ? 30 : 0 }); } catch (e) { }
  save(); perfApply();
}
function askDevice() {
  if (SAVE.set.dev || S.srv || S.net || qs.get('test') || qs.get('dedicated') || qs.get('auto')) return;
  const m = $('devAsk'); m.classList.add('on');
  m.querySelectorAll('button[data-d]').forEach(b => b.onclick = () => { SFX.play('click'); setDevice(b.dataset.d); m.classList.remove('on'); if (S.scr === 'sSettings') paintSettings(); });
}
addEventListener('ffperf', () => { perfApply(); if (S.scr === 'sSettings') paintSettings(); });
// 저사양 안내는 이 기기에서 한 번만 해요 (설정의 「최적화」는 사용자가 직접 켭니다)
let lowHintDone = false; try { lowHintDone = !!localStorage.getItem('tc_lowHint'); } catch (e) { }
// 깬 장 수 (예전 저장은 1장을 깼으면 1)
if (SAVE.chMax == null) SAVE.chMax = Object.keys(SAVE.clears || {}).length ? 1 : 0;
SAVE.cos = SAVE.cos || { own: {}, on: {} }; SAVE.cos.own = SAVE.cos.own || {}; SAVE.cos.roles = SAVE.cos.roles || {}; if (SAVE.cos.on && Object.keys(SAVE.cos.on).length && !Object.keys(SAVE.cos.roles).length) SAVE.cos.roles[SAVE.role] = SAVE.cos.on; SAVE.cos.on = {};   // 치장은 직업마다 따로 입어요 (예전 저장은 지금 직업에만)
const curOn = () => (SAVE.cos.roles[SAVE.role] = SAVE.cos.roles[SAVE.role] || {});
SAVE.lore = SAVE.lore || {}; SAVE.flags = SAVE.flags || {}; SAVE.puz = SAVE.puz | 0; SAVE.combos = SAVE.combos || {}; SAVE.deepBest = SAVE.deepBest | 0;
// 다음에 이어서 할 장 (모든 장을 깼으면 1장부터 새 원정)
const chOpen = () => (SAVE.chMax | 0) >= CHAPTERS.length ? 0 : SAVE.chMax | 0;
function save() { lsSet('tumblecrown.save', SAVE); }
let UID = lsGet('tumblecrown.uid', null); if (!UID) { UID = 'u' + Math.random().toString(36).slice(2, 10); lsSet('tumblecrown.uid', UID); }

/* ---------- 상태 ---------- */
const S = {
  scr: 'lobby', net: null, code: '', peer: null, conns: {}, conn: null, slots: [], G: null, snap: null, me: null,
  rin: {}, acc: 0, sendAcc: 0, evq: [], built: false, area: -2, seenA: {}, lastPh: '', nums: [], local: null, saved: false,
  wonT: 0, resultShown: false, everDown: false, lastBless: null, t0: performance.now(), chSel: 0
};
/* 판 실시간 알림(ff-live.js): 「내 활동」을 켠 사람의 Taloric 에게만 내 킬·다운 수와 판 결과를 알려요. 꺼져 있으면 아래 읽기 함수는 불리지도 않아요. */
(function () { let n = 0; (function w() { if (window.FFLive) { try { FFLive.watch({ game: 'tumblecrown', read() {
  const G = S.G, me = G && G.players && G.players.find(q => q.id === S.me);
  if (!G || !me || (G.phase === 'intro' && !G.won)) return null;
  const hp = me.maxhp > 0 ? Math.max(0, Math.round(me.hp / me.maxhp * 100)) : 0;
  const st = { 킬: me.kills | 0, 쓰러짐: me.deaths | 0, 체력: hp + '%' }, ev = { kill: me.kills | 0, death: me.deaths | 0 }, lab = {};
  try {   // 훈수가 쓸 수 있게 알고 있는 것을 최대한 보낸다(하나가 틀려도 나머지는 그대로 가게 따로 감싼다)
    const nm = (x) => String(x == null ? '' : x).replace(/[^가-힣A-Za-z0-9 ]/g, '').slice(0, 24);
    const R = ROLES[me.role], MD = MODES[G.mode];
    if (MD && MD.name) st.모드 = nm(MD.name);
    if (R && R.name) st.직업 = nm(R.name);
    if (R && R.type) st.역할 = nm(R.type);
    st.진행초 = Math.floor(G.mt || 0);
    if (G.limit) st.남은초 = Math.max(0, Math.ceil(G.limit - (G.mt || 0)));
    st.마나 = me.mp | 0;
    if (me.shield > 0) st.방어막 = Math.round(me.shield);
    if (me.cd) { st.공격쿨 = Math.ceil(me.cd.atk * 10) / 10; st.스킬1쿨 = Math.ceil(me.cd.s0 * 10) / 10; st.스킬2쿨 = Math.ceil(me.cd.s1 * 10) / 10; st.스킬3쿨 = Math.ceil(me.cd.s2 * 10) / 10; }
    st.구르기쿨 = Math.ceil((me.rollCd || 0) * 10) / 10;
    if (me.dead) st.부활초 = Math.ceil(me.respT || 0);
    if (me.down) st.상태 = '쓰러져 있음';
    else if (me.dead) st.상태 = '죽어 있음';
    else if (me.bleed > 0) st.상태 = '출혈 중';
    const mine = G.players.filter((q) => q.team === me.team), foe = G.players.filter((q) => q.team !== me.team && !q.gone);
    st.아군 = mine.length; st.적 = foe.length;
    st.아군생존 = mine.filter((q) => !q.dead && !q.down).length; st.적생존 = foe.filter((q) => !q.dead && !q.down).length;
    st.우리킬 = mine.reduce((a, q) => a + (q.kills | 0), 0); st.상대킬 = foe.reduce((a, q) => a + (q.kills | 0), 0);
    if (G.fl && G.fl.length) {
      const my = G.fl.filter((f) => f.own === me.team).length, op = G.fl.filter((f) => f.own === 1 - me.team).length;
      st.깃발 = G.fl.length; st.우리깃발 = my; st.상대깃발 = op; st.중립깃발 = G.fl.length - my - op;
      ev.level = my; lab.level = '우리 깃발';
      st.점령중 = me.inFl ? '예' : '아니오';
      let best = null, bd = 1e9; G.fl.forEach((f, i) => { const d = Math.hypot(me.x - f.x, me.z - f.z); if (d < bd) { bd = d; best = { f, i }; } });
      if (best) { st.가까운깃발 = (best.i + 1) + '번 ' + (best.f.own === me.team ? '우리' : best.f.own === 1 - me.team ? '상대' : '중립'); st.깃발거리 = Math.round(bd); }
    }
    st.x = Math.round(me.x); st.z = Math.round(me.z);
    let nd = 1e9; foe.forEach((q) => { if (!q.dead && !q.down) nd = Math.min(nd, Math.hypot(me.x - q.x, me.z - q.z)); });
    if (nd < 1e9) st.가까운적거리 = Math.round(nd);
  } catch (e) { /* 덧붙이는 정보가 틀려도 기본 정보는 간다 */ }
  const r = { state: st, ev, label: lab, over: null };
  if (G.won) r.over = G.winTeam != null ? (me.team === G.winTeam ? 'win' : 'lose') : 'win';
  else if (G.phase === 'over') r.over = 'lose';
  return r; } }); } catch (e) { /* 알림 실패가 게임을 막지 않게 */ } } else if (++n < 80) setTimeout(w, 500); })(); })();
S.chSel = chOpen();
const view = new View($('gl'));
view.lobbyFlags = SAVE.flags; view.cos = {}; view.setLow(!!SAVE.set.opt); view.setPixel(SAVE.set.px); view.setBloom(!!SAVE.set.bloom); view.shakeOn = !!SAVE.set.shake; perfApply(); SFX.setVol(SAVE.set.vol / 100); MUS.setVol((SAVE.set.mus != null ? SAVE.set.mus : SAVE.set.vol) / 100);
// 처음 인트로: 글자 두 장면(Made by / With). 건너뛸 수 없어요 (끝까지 재생). 뒤에는 로비 장면이 깔려 있어요
let INTRO = !(qs.get('test') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
window.__introSongDone = INTRO ? 0 : 1;
view.buildLobby(false);   // 인트로 배경은 진짜 봇 경기를 찍은 영상 (intro-battle). 영상이 안 나오면 직접 그린 싸움 장면으로 대신해요
if (INTRO) { const tv = $('tcVid'); if (tv) { const bad = () => { if (INTRO) view.buildLobby(true); tv.remove(); }; tv.addEventListener('error', bad, true); tv.play && tv.play().catch(() => { }); } }
if (INTRO) MUS.sting(() => setTimeout(() => { view.buildLobby(false); INTRO = false; window.__introSongDone = 1; document.documentElement.classList.add('tcReady'); $('tcIntro').classList.add('out'); setTimeout(askDevice, 900); setTimeout(() => $('tcIntro').remove(), 900); }, 6200), h => {
  const el = $('tcIntro'); el.classList.toggle('hold', h);
  if (h) { const t = document.createElement('div'); t.id = 'tcHold'; t.textContent = T('화면을 누르면 시작해요'); el.appendChild(t); } else { const t = $('tcHold'); if (t) t.remove(); }
});
else { document.documentElement.classList.add('tcReady'); $('tcIntro').remove(); setTimeout(askDevice, 900); }
addEventListener('resize', () => { view.resize(); sizeOv(); });
const ov = $('ov'), oc = ov.getContext('2d');
function sizeOv() { const d = Math.min(2, devicePixelRatio || 1); ov.width = innerWidth * d; ov.height = innerHeight * d; oc.setTransform(d, 0, 0, d, 0, 0); }
sizeOv();
$('ver').textContent = VERSION + ' (build ' + BUILD + ')';

/* ---------- 화면 전환 ---------- */
function show(id) {
  document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id));
  if (id !== 'sWard') view.cos = {};   // 치장은 치장 창에서만 보이고, 로비·직업 화면은 영향받지 않아요
  $('storm').classList.remove('on');
  if (id === 'sLobby' || id === 'sMode' || id === 'sWeps' || id === 'sNotes' || id === 'sSettings') view.setPreview(null);
  S.scr = id;
}
function inGame() { return !!S.snap && S.scr !== 'sLobby' && S.scr !== 'sRoom'; }
const lockedFor = (f, tm) => ((f[5] | 0) >> tm) & 1;   // 순서 규칙: 이 팀이 지금은 점령할 수 없는 깃발인가 (스냅샷 깃발의 6번째 값, 비트0=팀0 · 비트1=팀1)
function lockGlyph(oc, x, y, s, col) { oc.fillStyle = col; oc.strokeStyle = '#5a4a3a'; oc.lineWidth = Math.max(1.2, s * 0.16); oc.beginPath(); oc.moveTo(x - s * 0.35, y + s * 0.6); oc.lineTo(x - s * 0.35, y - s * 0.6); oc.stroke(); oc.fillRect(x - s * 0.35, y - s * 0.6, s * 0.95, s * 0.6); }   // 잠긴 깃발 표시: 노란 깃발 모양
const RIMG = {};   // 캔버스(이름표·점수판)에 그릴 마스터리 계급 로고 (한 번 불러 두고 계속 써요)
function rankIco(t) { return svgIco('rank/t' + (t | 0)); }
function svgIco(f) { let i = RIMG[f]; if (!i) { i = RIMG[f] = new Image(); i.src = f + '.svg?v=' + BUILD; } return i.complete ? i : null; }
const mastOf = r => ({ mp: (SAVE.pts || {})[r] | 0, rl: roleLevel((SAVE.xp || {})[r]) });   // 내 직업의 마스터리 점수와 직업 레벨 (다른 사람 화면의 이름표에 보여요)
function setHud(on) { $('hud').classList.toggle('on', on); $('touch').classList.toggle('on', on && TOUCH); $('exitBtn').style.display = on && S.net && S.net !== 'solo' ? 'none' : ''; }   // 온라인 대전 중에는 나가기 버튼이 없어요
// 같이 할 사람을 찾는 중에는 어떤 버튼도 누를 수 없어요 (찾기가 끝나거나 실패하면 풀려요, 늦어져도 25초 뒤엔 풀려요)
function homeMsg(t) {
  $('homeMsg').textContent = t || '';
  const on = t === T('같이 할 사람을 찾는 중...'); $('findBlock').style.display = on ? 'block' : 'none';
  clearTimeout(homeMsg._t); if (on) homeMsg._t = setTimeout(() => { $('findBlock').style.display = 'none'; }, 25000);
}
addEventListener('keydown', e => { if ($('findBlock').style.display === 'block') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
function toast(t, ms = 2200) { const el = $('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => el.style.display = 'none', ms); }
// 보스 등장 때 위아래 검은 띠, 보스가 쓰러질 때 하얀 번쩍임
// 내가 쓰러뜨리면 화면 위쪽에 크게 알려요 (8초 안에 이어서 쓰러뜨리면 연속 처치 수가 올라가요)
function killBanner(name) {
  const now = performance.now(); S.kN = now - (S.kT || 0) < 8000 ? (S.kN | 0) + 1 : 1; S.kT = now;
  const el = $('killBanner'); el.innerHTML = '<b>' + T('처치!') + '</b> ' + esc(name) + (S.kN > 1 ? '<i>' + T('{0}연속 처치', S.kN) + ' · ' + T('기술 대기 절반') + '</i>' : '');
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(killBanner._t); killBanner._t = setTimeout(() => el.classList.remove('on'), 2200);
}
// 더블·트리플 킬: 가운데에 크고 화려하게 (연속 수가 클수록 색과 번쩍임이 커져요)
function multiBanner(nm, n, who) {
  const el = $('multiBanner'); el.className = ''; el.dataset.n = n; el.innerHTML = '<i class="mr"></i><b>' + (who ? '<small style="display:block;font-size:.4em;letter-spacing:.02em;margin-bottom:.15em">' + esc(who) + '</small>' : '') + esc(nm) + '!</b><u></u>';
  void el.offsetWidth; el.classList.add('on'); clearTimeout(multiBanner._t); multiBanner._t = setTimeout(() => el.classList.remove('on'), 2400);
}
function killFeed(txt, mine) { logLine([[txt, null]], mine); }   // 쓰러뜨림 소식은 채팅줄에 한 줄씩 떠요 (내가 한 건 노랗게)
function letterbox(ms) { document.body.classList.add('lbox'); clearTimeout(letterbox._t); letterbox._t = setTimeout(() => document.body.classList.remove('lbox'), ms); }
function redFlash(a) { const f = $('wflash'); f.style.transition = 'none'; f.style.background = '#ff3a2a'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; setTimeout(() => { f.style.background = ''; }, 400); }); }
function flashScreen() { const f = $('wflash'); f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity 1.1s'; f.style.opacity = 0; }); }
function bigMsg(a, b, ms = 2400) { $('bigMsg').textContent = a || ''; $('subMsg').textContent = b || ''; $('bigMsg').style.opacity = a ? 1 : 0; $('subMsg').style.opacity = b ? 1 : 0; clearTimeout(bigMsg._t); if (ms) bigMsg._t = setTimeout(() => { $('bigMsg').style.opacity = 0; $('subMsg').style.opacity = 0; }, ms); }

/* ---------- 게임 중 대사 ---------- */

/* ---------- 로그인 ---------- */
function loggedIn() { try { return !!(window.FFAuth && FFAuth.user()); } catch (e) { return false; } }
function myAid() { try { const u = window.FFAuth && FFAuth.user(); return u && u.id ? String(u.id) : ''; } catch (e) { return ''; } }
// 닉네임을 누르면 그 사람의 Tumble Crown 프로필 카드를 열어요 (계정이 있는 사람만)
function openProf(aid) { try { if (aid && window.FFAuth && FFAuth.openProfile) FFAuth.openProfile(aid, { game: 'tumblecrown' }); } catch (e) { } }
// 게스트 모드: 로그인 없이 온라인 대전에 들어가요. 계정(Supabase)이 필요한 일(친구·프로필·허브 기록)만 못 해요
function isGuest() { if (loggedIn()) return false; try { return sessionStorage.getItem('tc.guest') === '1'; } catch (e) { return !!S.guestMem; } }
function guestName() { try { if (window.FFAuth && FFAuth.guestName) return FFAuth.guestName(); const v = localStorage.getItem('ff.guestname'); if (v && v.trim()) return v.trim().slice(0, 15); } catch (e) { } if (S.gname) return S.gname; let n = ''; try { n = sessionStorage.getItem('tc.gname') || ''; } catch (e) { } if (!/^게스트\d{6}$/.test(n)) { n = '게스트' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); try { sessionStorage.setItem('tc.gname', n); } catch (e) { } } return S.gname = n; }   // 게스트(무작위 숫자 6개)
function myName() { try { const n = window.FFAuth && FFAuth.user() && FFAuth.nickname(); if (n) return String(n).slice(0, 15); } catch (e) { } return isGuest() ? guestName() : T('기사'); }
// 로그인 안 한 채 온라인으로 가면 로그인 창을 보여 주고, 그 아래에 게스트 모드 단추를 둬요
function askGuest(then) {
  const m = $('guestAsk'); m.classList.add('on');
  $('gaLogin').onclick = () => { SFX.play('click'); m.classList.remove('on'); try { FFAuth.openLogin(); } catch (e) { } };
  $('gaGuest').onclick = () => { SFX.play('click'); try { sessionStorage.setItem('tc.guest', '1'); } catch (e) { S.guestMem = true; } m.classList.remove('on'); paintWho(); then(); };
  $('gaX').onclick = () => { SFX.play('click'); m.classList.remove('on'); };
}
function paintWho() {
  $('who').innerHTML = '';
  const s = document.createElement('span'); s.className = 'tx'; s.textContent = loggedIn() ? myName() : isGuest() ? myName() : T('로그인 안 함'); $('who').appendChild(s);
  { const t = myTitle(); if (t) { const e = document.createElement('small'); e.className = 'tx'; e.style.cssText = 'margin-left:8px;color:#ffd36b'; e.textContent = seasonTitle(t.id, t.tk); $('who').appendChild(e); } }
}
// 계정 연동: 플레이 기록과 업적을 Frenchfries777 계정 프로필로 보내요
let ffMarked = '', ffAchT = 0;
function ffProfile() {
  if (window.FFProfile) return Promise.resolve(true);
  return new Promise(res => { const s = document.createElement('script'); s.src = 'https://frenchfries777.com/games/ff-profile.js?v=20261126b'; s.onload = () => res(!!window.FFProfile); s.onerror = () => res(false); document.head.appendChild(s); });
}
function ffSync() {
  clearTimeout(ffAchT); ffAchT = setTimeout(async () => {
    try {
      const sb = window.FFAuth && FFAuth.client && FFAuth.client(), u = window.FFAuth && FFAuth.user(); if (!sb || !u || !(await ffProfile())) return;
      if (ffMarked !== u.id) { ffMarked = u.id; FFProfile.markPlayed(sb, 'tumblecrown'); }
      const ids = ACHIEVEMENTS.filter(a => SAVE.ach[a.id]).map(a => a.id);
      if (FFProfile.setAchievements) FFProfile.setAchievements(sb, 'tumblecrown', ids.length, ACHIEVEMENTS.length, ids);
    } catch (e) { }
  }, 1500);
}
/* 허브 코인 → tC: 허브에서 바꾼 코인을 로그인할 때 한 번씩 받아 와요 */
let claimedFor = '';
async function claimTC() {
  try {
    const sb = window.FFAuth && FFAuth.client && FFAuth.client(), u = window.FFAuth && FFAuth.user(); if (!sb || !u || claimedFor === u.id) return; claimedFor = u.id;
    const r = await sb.rpc('ff_coin_claim', { p_game: 'tumblecrown' }), n = r && r.data | 0; if (!n || r.error) return;
    SAVE.honor += n; save(); homeMsg(T('허브 코인에서 바꾼 tC {0}을 받았어요.', n));
  } catch (e) { }
}
if (window.FFAuth) { FFAuth.ready.then(() => { paintWho(); autoJoin(); ffSync(); claimTC(); }); FFAuth.onChange(() => { paintWho(); ffSync(); claimTC(); }); }
seasonRoll(); paintWho(); if (S.seaNews) setTimeout(seaNotice, 2500);
function needLogin() { if (!window.FFAuth) return false; if (loggedIn()) return false; homeMsg(T('친구와 대전은 Frenchfries777 계정으로 로그인해야 해요.')); try { FFAuth.openLogin(); } catch (e) { } return true; }
function hubRoom(on) { try { if (window.FFAuth && FFAuth.setRoom) FFAuth.setRoom(on && S.code ? { game: 'tumblecrown', code: S.code, path: 'prototypes/tumblecrown/index.html' } : null); } catch (e) { } }
let autoDone = false;
function autoJoin() { const c = (qs.get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (autoDone || c.length !== 6 || S.net) return; autoDone = true;
  // 초대 링크로 들어왔을 때: 취소됐거나 30분이 지난 초대면 들어가지 않아요 (확인 기능이 아직 없으면 그냥 들어가요)
  const sb = window.FFAuth && FFAuth.client && FFAuth.client();
  if (!sb) { startGuest(c); return; }
  sb.rpc('ff_invite_live', { p_code: c }).then(r => { if (r && !r.error && r.data === false) homeMsg(T('취소됐거나 30분이 지나 만료된 초대예요.')); else startGuest(c); }, () => startGuest(c));
}

/* ---------- 메뉴 ---------- */
document.querySelectorAll('#menu button').forEach(b => b.addEventListener('click', () => { SFX.unlock(); SFX.play('click'); menu(b.dataset.go); }));
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { SFX.play('click'); if (S.scr === 'sRoom' || S.info) leaveNet(); show('sLobby'); paintWho(); }));
// 로비 버튼 3개: 누르면 모드 선택처럼 카드를 골라요
const PICKS = {
  play: ['플레이', [['match', '온라인 게임', '다른 플레이어와 대결해요'], ['solo', '봇과 연습', '봇과 함께 해봐요'], ['range', '연습장', '혼자 마음껏 연습해요'], ['replay', '리플레이', '저장된 경기를 다시 봐요']]],
  chars: ['캐릭터', [['weps', '직업·조작', '직업 정보와 조작 방법'], ['ward', '치장·스킨', '스킨과 치장 아이템'], ['daily', '일일 임무', '오늘의 임무'], ['season', '시즌 기록', '랭킹 시즌과 칭호']]],
  conf: ['설정', [['settings', '설정', '소리·화면 설정'], ['notes', '패치노트', '바뀐 점 보기'], ['site', '사이트로 돌아가기', '사이트로 나가요']]]
};
const PKIMG = { season: 'daily', replay: 'notes', match: 'online', solo: 'bots', range: 'range', daily: 'daily', weps: 'weps', ward: 'ward', settings: 'conf', notes: 'notes', site: 'site' };
function paintPick(k) {
  const p = PICKS[k]; document.querySelector('#sMode h2').textContent = T(p[0]);
  $('modeCards').innerHTML = p[1].map(c => '<button class="mcard pk" data-g="' + c[0] + '" style="background-image:url(pk-' + PKIMG[c[0]] + '.jpg)"><b>' + T(c[1]) + '</b><small>' + T(c[2]) + '</small></button>').join('');
  $('modeCards').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.play('click'); menu(b.dataset.g); });
  show('sMode');
}
function menu(go) {
  homeMsg('');
  if (PICKS[go]) { paintPick(go); return; }
  if (go === 'solo') { leaveNet(); S.net = 'solo'; S.slots = [meSlot()]; newBots(); openRoom(); }
  if (go === 'range') { leaveNet(); S.net = 'solo'; S.range = true; S.slots = [meSlot()]; newBots(); openRoom(); }
  else if (go === 'match') { if (window.FFAuth && !loggedIn() && !isGuest()) { askGuest(() => menu('match')); return; } document.querySelector('#sMode h2').textContent = T('모드 선택'); paintModes(); show('sMode'); }
  else if (go === 'ward') { S.wardTab = S.wardTab || 'skin'; S.wardSel = null; paintWard(); show('sWard'); view.cos = curOn(); view.setPreview(SAVE.role, COLORS[SAVE.col | 0].c); }
  else if (go === 'weps') { leaveNet(); S.net = 'solo'; S.info = true; S.slots = [meSlot()]; openRoom(); }   // 직업·조작: 시작 버튼 없이 직업을 눌러 정보만 봐요
  else if (go === 'season') { paintSeason(); show('sSeason'); }
  else if (go === 'replay') { paintReplays(); show('sReplay'); }
  else if (go === 'daily') { paintDaily(); show('sDaily'); }
  else if (go === 'notes') { loadNotes(); show('sNotes'); }
  else if (go === 'settings') { paintSettings(); show('sSettings'); }
  else if (go === 'site') { try { window.close(); } catch (e) { } setTimeout(() => { location.href = '../../'; }, 250); }   // 창이 닫히면 그대로 사라지고, 못 닫으면 사이트로 가요
}
// 치장·스킨: 재화는 tC. 한 번 사면 계속 쓸 수 있고, 눌러서 입고 벗어요
// 입을 수 있는 아이템인가: 사서 가졌거나, 마스터리 스킨이면 지금 직업의 마스터리 점수가 기준 이상
function ownCos(cur, it) { return it.rk ? ((SAVE.pts || {})[SAVE.role] || 0) >= it.rk : (!it.cost || !!SAVE.cos.own[cur + ':' + it.id]); }
function myCos() { const c = Object.assign({}, curOn()), it = c.skin && COSMETICS.skin.items.find(i => i.id === c.skin); if (it && it.rk && !ownCos('skin', it)) delete c.skin; return c; }
function paintWard() {
  const tabs = Object.keys(COSMETICS), cur = COSMETICS[S.wardTab] ? S.wardTab : tabs[0];
  $('wardTc').textContent = SAVE.honor + ' tC';
  $('wardTabs').innerHTML = tabs.map(k => '<button data-k="' + k + '"' + (k === cur ? ' class="on"' : '') + '>' + COSMETICS[k].name + '</button>').join('');
  $('wardTabs').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.play('click'); S.wardTab = b.dataset.k; paintWard(); });
  const on = curOn()[cur] || '';
  // 누르면 바로 사지 않고 미리보기만 해요. 사는 것과 입고 벗는 건 아래 버튼으로 해요
  const sel = S.wardSel && S.wardSel.tab === cur ? S.wardSel.id : null;
  let act = $('wardAct'); if (!act) { act = document.createElement('div'); act.id = 'wardAct'; act.style.cssText = 'display:flex;gap:8px;margin-top:10px;align-items:center'; $('wardBox').appendChild(act); }
  $('wardGrid').innerHTML = COSMETICS[cur].items.map(it => { const own = ownCos(cur, it); return '<button data-i="' + it.id + '" class="' + ((on === it.id) ? 'on ' : '') + (own ? 'own ' : '') + (sel === it.id ? 'sel' : '') + '"' + (sel === it.id ? ' style="outline:2px solid #5ff0c0"' : '') + '>' + (it.id ? itemImg('cos-' + cur + '-' + it.id, 30) : '') + '<b>' + it.name + '</b><small>' + (on === it.id ? T('입는 중') : own ? T('보유') : it.rk ? T('{0}점부터 · 지금 직업', it.rk) : it.cost + ' tC') + '</small></button>'; }).join('');
  const it0 = sel != null ? COSMETICS[cur].items.find(x => x.id === sel) : null, key0 = it0 ? cur + ':' + it0.id : '', own0 = it0 && ownCos(cur, it0);
  act.innerHTML = it0 ? (own0 ? '<button class="btn gold" id="wardDo">' + ((curOn()[cur] || '') === it0.id ? T('벗기') : T('입기')) + '</button>' : (it0.rk ? '<small>' + T('지금 직업의 마스터리 점수 {0}점이 되면 열려요', it0.rk) + '</small>' : '<button class="btn gold" id="wardDo">' + T('구매 {0} tC', it0.cost) + '</button>')) : '<small>' + T('아이템을 누르면 미리 볼 수 있어요') + '</small>';
  // 고른 아이템을 입혀 보여 줘요 (사거나 입기 전에는 저장하지 않아요)
  view.cos = it0 ? Object.assign({}, curOn(), it0.id ? { [cur]: it0.id } : {}) : Object.assign({}, curOn()); if (it0 && !it0.id) { view.cos = Object.assign({}, curOn()); delete view.cos[cur]; }
  view.setPreview(SAVE.role, COLORS[SAVE.col | 0].c);
  $('wardGrid').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.play('click'); S.wardSel = { tab: cur, id: b.dataset.i }; $('wardMsg').textContent = ''; paintWard(); });
  if ($('wardDo')) $('wardDo').onclick = () => {
    if (!own0) { if (SAVE.honor < it0.cost) { $('wardMsg').textContent = T('tC가 모자라요'); SFX.play('click'); return; } SAVE.honor -= it0.cost; SAVE.cos.own[key0] = 1; $('wardMsg').textContent = T('샀어요'); }
    else $('wardMsg').textContent = '';
    const on1 = curOn(); if ((on1[cur] || '') === it0.id) delete on1[cur]; else if (it0.id) on1[cur] = it0.id; else delete on1[cur];
    save(); SFX.play('click'); paintWard();
  };
}
function meSlot() { return S.srv ? { uid: UID, name: T('서버'), role: 'knight', col: 0, srv: 1 } : { uid: UID, aid: myAid(), name: myName(), role: SAVE.role, col: SAVE.col | 0, ti: myTiText() }; }
function myTiText() { const t = myTitle(); return t ? seasonTitle(t.id, t.tk) : ''; }
function unlock(id) { if (S.rpl || SAVE.ach[id]) return; const a = ACHIEVEMENTS.find(x => x.id === id); if (!a) return; SAVE.ach[id] = Date.now(); save(); ffSync(); (S.newAch = S.newAch || []).push(a); if (S.resultShown) achBars(); }
// 도전과제를 이루면 결과 화면에서 오른쪽 위로 막대가 밀려 나와요 (로고 · 이름 · 노란 「달성!」)
function achBars() {
  const q = S.newAch || []; S.newAch = []; if (!q.length) return;
  let box = $('achToasts'); if (!box) { box = document.createElement('div'); box.id = 'achToasts'; document.body.appendChild(box); }
  q.forEach((a, i) => setTimeout(() => {
    const d = document.createElement('div'); d.className = 'achBar'; d.innerHTML = achImg(a.id, 40) + '<span class="nm">' + esc(a.name) + '</span><b class="ok">' + T('달성!') + '</b>'; box.appendChild(d); SFX.play('click');
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, 4200);
  }, 500 + i * 700));
}

/* ---------- 직업 소개 ---------- */
const BARS = [T('힘'), T('속도'), T('사거리'), T('난이도')];
// 기본 공격 설명 뒤에 실제 피해와 공격 간격을 붙여요 (데이터 값을 그대로 읽어요)
function atkLine(c) { return c.atkTxt + ' · ' + T('피해 {0}', c.atk.dmg) + ' · ' + T('{0}초마다', c.atk.cd); }
function roleCard(id) { const c = ROLES[id]; return '<div class="wc"><b>' + c.name + '</b><small>' + c.role + '</small><em>' + T('공격') + ': ' + atkLine(c) + '</em>' + (c.passive ? '<em>' + T('고유 능력') + ' · ' + c.passive.name + '</em><small>' + c.passive.desc + '</small>' : '') + c.skills.map(s => '<em>' + s.key + ' · ' + s.name + '</em><small>' + s.desc + '</small>').join('') + '</div>'; }
function paintWepInfo() { $('wepInfo').innerHTML = ROLE_IDS.map(roleCard).join(''); }

/* ---------- 패치노트 ---------- */
let NOTES = null;
/* ---------- 일일 임무 (한국 시간 자정에 새로 나와요, 온라인 대전에서만 쌓여요) ---------- */
const DAILY_REW = 40;
function dayKey() { return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); }
function dailyList() {
  const k = dayKey(); if (!SAVE.daily || SAVE.daily.d !== k) {
    const seed = +k.replace(/-/g, '') | 0, role = ROLE_IDS[seed % ROLE_IDS.length];
    SAVE.daily = { d: k, role, m: [{ t: 'play', n: 2, v: 0 }, { t: 'kill', n: 12, v: 0 }, { t: 'win', n: 1, v: 0 }, { t: 'role', n: 1, v: 0 }] }; save();
  }
  return SAVE.daily;
}
const dailyText = (D, m) => m.t === 'play' ? T('온라인 대전 {0}판 마치기', m.n) : m.t === 'kill' ? T('온라인 대전에서 {0}명 쓰러뜨리기', m.n) : m.t === 'win' ? T('온라인 대전 {0}판 이기기', m.n) : T('{0}(으)로 온라인 대전 {1}판 마치기', ROLES[D.role].name, m.n);
// 한 판이 끝날 때: 진행도를 올리고 새로 채운 임무의 보상 tC를 돌려줘요
function dailyAward(role, kills, won) {
  const D = dailyList(); let g = 0; S.lastDaily = [];
  for (const m of D.m) { if (m.v >= m.n) continue; const add = m.t === 'play' ? 1 : m.t === 'kill' ? kills : m.t === 'win' ? (won ? 1 : 0) : (role === D.role ? 1 : 0); m.v = Math.min(m.n, m.v + add); if (m.v >= m.n) { g += DAILY_REW; S.lastDaily.push(dailyText(D, m)); } }
  if (g) SAVE.honor += g; S.dailyGain = g; save(); return g;
}
function paintDaily() {
  const D = dailyList(); $('dailyNote').textContent = T('한국 시간 자정에 새로 나와요. 온라인 대전에서만 채워지고, 하나를 채울 때마다 {0} tC를 받아요.', DAILY_REW);
  $('dailyBox').innerHTML = D.m.map(m => '<div class="bar" style="display:flex;gap:10px;align-items:center;margin:10px 0"><span style="flex:1;color:' + (m.v >= m.n ? '#7affb0' : '#efe3c8') + '">' + (m.v >= m.n ? '✔ ' : '') + dailyText(D, m) + '</span><u style="width:90px;display:inline-block;height:8px;background:#2a2230"><i style="display:block;height:8px;background:#ffd36b;width:' + Math.round(m.v / m.n * 100) + '%"></i></u><small>' + m.v + '/' + m.n + '</small></div>').join('');
}
function paintAch() {
  const done = ACHIEVEMENTS.filter(a => SAVE.ach[a.id]).length; $('achCnt').textContent = done + ' / ' + ACHIEVEMENTS.length;
  const ord = ACHIEVEMENTS.slice().sort((a, b) => (SAVE.ach[b.id] ? 1 : 0) - (SAVE.ach[a.id] ? 1 : 0));
  $('achList').innerHTML = ord.map(a => '<div class="ar' + (SAVE.ach[a.id] ? '' : ' off') + '">' + achImg(a.id, 44, !!SAVE.ach[a.id]) + '<div><b>' + esc(a.name) + '</b><small>' + esc(a.desc) + '</small></div></div>').join('');
}
$('achBtn').onclick = () => { SFX.play('click'); paintAch(); show('sAch'); };
function loadNotes() { if (NOTES) return renderNotes(); fetch('patchnotes.json?v=' + BUILD).then(r => r.json()).then(d => { NOTES = d; renderNotes(); }, () => { $('notesBox').innerHTML = '<p class="note">' + T('패치노트를 불러오지 못했어요.') + '</p>'; }); }
function renderNotes() {
  const raw = (NOTES && NOTES.notes) || [], list = window.FFPN ? FFPN.filter(raw) : raw, box = $('notesBox');
  if (window.FFPN) { FFPN.mount('notesBox', renderNotes); FFPN.count(list.length); }
  if (!list.length) { box.innerHTML = raw.length && window.FFPN ? FFPN.none() : '<p class="note">' + T('아직 패치노트가 없어요.') + '</p>'; return; }
  box.innerHTML = list.map((n, i) => '<details' + (i ? '' : ' open') + '><summary><b>' + esc(n.title) + '</b><small>' + esc(n.date) + ' · ' + esc(n.build) + '</small></summary><ul>' + n.items.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></details>').join('');
}

function paintSettings() {
  { const pb = $('setProf'); if (pb) pb.textContent = loggedIn() ? T('프로필 보기') : T('로그인'); }
  $('setVol').value = SAVE.set.vol; $('setMus').value = SAVE.set.mus != null ? SAVE.set.mus : SAVE.set.vol;
  const sl = $('setLang'); if (!sl.options.length) { for (const [k, n] of LANG_NAMES) sl.add(new Option(n, k)); sl.onchange = () => { try { if (window.FFLang) FFLang.set(sl.value); } catch (e) { } }; }
  try { sl.value = (window.FFLang && FFLang.get()) || 'ko'; } catch (e) { }
  $('setMv').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === SAVE.set.mv); b.onclick = () => { SAVE.set.mv = b.dataset.v; S.ck = null; save(); paintSettings(); }; });
  const names = { q: T('기술 1'), e: T('기술 2'), r: T('기술 3'), roll: T('구르기'), chat: T('채팅') }, kb = KB();
  $('setKeys').innerHTML = ''; ['q', 'e', 'r', 'roll', 'chat'].forEach(n => { const b = document.createElement('button'); b.textContent = names[n] + ' · ' + keyLabel(kb[n]); b.onclick = () => bindKey(n, b); $('setKeys').appendChild(b); });
  $('setKeyReset').onclick = () => { SAVE.set.keys = {}; save(); paintSettings(); };
  const seg = (id, v, f) => { const el = $(id); el.querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.v === +v); b.onclick = () => { f(+b.dataset.v); save(); paintSettings(); }; }); };
  seg('setPx', SAVE.set.px, v => { SAVE.set.px = v; view.setPixel(v); });
  seg('setBloom', SAVE.set.bloom, v => { SAVE.set.bloom = v; view.setBloom(!!v); });
  seg('setShake', SAVE.set.shake, v => { SAVE.set.shake = v; view.shakeOn = !!v; });
  seg('setFps', SAVE.set.fps, v => { SAVE.set.fps = v; });
  seg('setDev', SAVE.set.dev === 'm' ? 1 : 0, v => setDevice(v ? 'm' : 'pc'));
  seg('setOpt', SAVE.set.opt, v => { SAVE.set.opt = v; try { if (window.FFPerf) FFPerf.set({ low: !!v, fx: v ? 'low' : 'high', fps: v ? 30 : 0 }); } catch (e) { } perfApply(); });
}
$('setVol').oninput = e => { SAVE.set.vol = +e.target.value; SFX.setVol(SAVE.set.vol / 100); save(); };
$('setMus').oninput = e => { SAVE.set.mus = +e.target.value; MUS.setVol(SAVE.set.mus / 100); save(); };
const LANG_NAMES = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português (Brasil)'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['it', 'Italiano'], ['pl', 'Polski'], ['ar', 'العربية']];
// 프로필 통계: 이 기기에 모은 기록을 프로필 창 아래에 보여 줘요
function profStats(box, ctx) {
  const st = SAVE.st || {}, row = (a, b) => '<div class="gr"><span>' + ctx.esc(a) + '</span><b>' + ctx.esc(String(b)) + '</b></div>';
  let fav = null, fn = 0; for (const r of ROLE_IDS) { const n = (st.pl || {})[r] | 0; if (n > fn) { fn = n; fav = r; } }
  let h = '';
  if (fav) { const pt = (SAVE.pts || {})[fav] | 0; h += '<div class="gr"><span>' + ctx.esc(T('대표 직업')) + '</span><b>' + roleImg(fav, 16) + ctx.esc(ROLES[fav].name + ' · ') + rankImg(charRankFor(pt), 16) + ctx.esc(charRankFor(pt).name + ' · Lv.' + roleLevel((SAVE.xp || {})[fav])) + '</b></div>'; }
  h += row(T('대전'), T('{0}판 · {1}승', st.matches | 0, st.wins | 0));
  h += row(T('깃발 점령'), T('{0}번', st.flags | 0));
  h += row(T('상대 처치'), T('{0}명', st.kills | 0));
  h += row(T('도움'), T('{0}번', st.as | 0) + ((st.fa | 0) ? ' · ' + T('낙사 도움 {0}번', st.fa | 0) : ''));
  h += row(T('괴물 처치'), T('{0}마리', st.mon | 0));
  h += row(T('도전과제'), ACHIEVEMENTS.filter(a => SAVE.ach[a.id]).length + ' / ' + ACHIEVEMENTS.length);
  h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + ACHIEVEMENTS.map(a => '<span title="' + ctx.esc(a.name + ' · ' + a.desc) + '">' + achImg(a.id, 40, !!SAVE.ach[a.id]) + '</span>').join('') + '</div>';
  return h;
}
$('setProf').onclick = async () => {
  if (!loggedIn() && window.FFAuth) { try { FFAuth.openLogin(); } catch (e) { } return; }
  if (needLogin()) return;
  try { const sb = window.FFAuth && FFAuth.client && FFAuth.client(), u = window.FFAuth && FFAuth.user(); if (!sb || !u || !(await ffProfile())) return homeMsg(T('프로필을 불러오지 못했어요.')); FFProfile.open(sb, u.id, { game: 'tumblecrown', stats: profStats }); } catch (e) { homeMsg(T('프로필을 불러오지 못했어요.')); }
};
// 키 바꾸기: 버튼을 누르고 원하는 키를 눌러요 (Esc는 취소, 겹치는 키는 서로 바꿔요)
function bindKey(n, btn) {
  btn.textContent = T('키를 누르세요');
  const h = e => {
    e.preventDefault(); e.stopImmediatePropagation(); removeEventListener('keydown', h, true);
    const k = keyOf(e); if (n === 'chat' ? (k !== 'escape' && k !== 'tab' && k !== 'f' && !Object.entries(KB()).some(([o, v]) => o !== 'chat' && v === k)) : (k !== 'escape' && k !== 'tab' && k !== 'f' && k !== 'enter')) { const b = KB(), old = b[n]; for (const o in b) if (o !== n && b[o] === k) SAVE.set.keys[o] = old; SAVE.set.keys[n] = k; save(); }
    paintSettings();
  };
  addEventListener('keydown', h, true);
}

/* ---------- 대기실 ---------- */
/* ---------- 대기실 = 직업 고르기 화면 ---------- */
// 왼쪽 직업 목록, 가운데 받침돌 위 캐릭터, 오른쪽 능력 카드, 위에 참가자 줄, 아래에 색·봇·시작
const pcol = p => p.col ? '#' + p.col.toString(16).padStart(6, '0') : ROLES[p.role].color;
const hex = c => '#' + c.toString(16).padStart(6, '0');
// 봇이 직업을 고를 때: 같은 편에 이미 있는 직업은 피하고, 전체에서도 덜 나온 직업을 먼저 골라요
// 랭크전 직업 밴: 각 팀의 팀장(팀에서 가장 먼저 들어온 사람)이 직업 하나를 금지해요. 금지된 직업은 양쪽 팀 모두 못 골라요
const banned = r => !!(S.bans && S.bans.includes(r));
function capOf(uid) { const all = S.slots.filter(s => !s.srv), i = all.findIndex(s => s.uid === uid); if (i < 0) return -1; const tm = i % 2; return all.findIndex((s, k) => k % 2 === tm && !s.bot) === i ? tm : -1; }   // 팀장이면 팀 번호, 아니면 -1
function setBan(tm, role) {
  if (!S.bans || !(tm === 0 || tm === 1) || (role && !ROLES[role])) return; S.bans[tm] = role && S.bans[tm] !== role ? role : null;
  for (const sl of S.slots) if (banned(sl.role)) sl.role = sl.bot ? botPickRole(sl) : (ROLE_IDS.find(r => !banned(r)) || sl.role);
  hostLobby(); if (S.scr === 'sRoom') paintRoom();
}
function banSend(role) { if (S.net === 'guest') send({ t: 'ban', role }); else { const c = capOf(UID); if (c >= 0) setBan(c, role); } }
function botPickRole(sl) {
  const mine = S.slots.indexOf(sl) % 2, same = {}, all = {};
  S.slots.forEach((o, i) => { if (o === sl || !(o.bot ? S.rdy[o.uid] : o.role)) return; all[o.role] = (all[o.role] || 0) + 1; if (i % 2 === mine) same[o.role] = (same[o.role] || 0) + 1; });
  const dl = (S.mode === 'duel' || S.cap <= 2), pool = ROLE_IDS.filter(r => (!dl || roleKind(r) === 'M' || roleKind(r) === 'R') && !banned(r));   // 듀얼(한 명씩)은 근접·원거리 딜러만 골라요
  let best = null, bs = 1e9; for (const r of pool) { const sc = (same[r] || 0) * 10 + (all[r] || 0) * 3 + Math.random(); if (sc < bs) { bs = sc; best = r; } }
  return best;
}
function newBots() { S.botRoles = ROLE_IDS.slice().sort(() => Math.random() - 0.5); S.botSeed = (Math.random() * 1e9) | 0; }
// 봇 직업 고르기: 사람이 고른 직업을 보고 팀마다 역할이 골고루 되게 채워요 (5명: 근접 2·원거리 1·유틸리티 1·서포터 1 / 3명: 근접 1·원거리 1·유틸리티 또는 서포터 1)
function roleKind(r) { const t = ROLES[r] && ROLES[r].type; return t === T('근접 딜러') ? 'M' : t === T('원거리 딜러') ? 'R' : t === T('유틸리티') ? 'U' : t === T('서포터') ? 'S' : 'M'; }
function balanceBots(list, seed) {
  let z = (seed || 1) >>> 0; const rnd = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
  const used = new Set(list.filter(q => !q.bot && q.role).map(q => q.role));
  for (const tm of [0, 1]) {
    const mem = list.filter(q => q.team === tm), n = mem.length; if (!n) continue;
    const tgt = (n === 1 ? [rnd() < 0.5 ? 'M' : 'R'] : n >= 5 ? ['M', 'M', 'R', 'U', 'S', 'M', 'R', 'U', 'S', 'M'] : ['M', 'R', 'X', 'M', 'U', 'S']).slice(0, n);
    for (const q of mem) if (!q.bot) { const k = roleKind(q.role); let i = tgt.indexOf(k); if (i < 0 && (k === 'U' || k === 'S')) i = tgt.indexOf('X'); if (i >= 0) tgt.splice(i, 1); }
    for (const q of mem) if (q.bot) {
      const k = tgt.shift() || 'M', want = k === 'X' ? (rnd() < 0.5 ? 'U' : 'S') : k;
      let pool = ROLE_IDS.filter(r => roleKind(r) === want && !used.has(r)); if (!pool.length) pool = ROLE_IDS.filter(r => !used.has(r)); if (!pool.length) pool = ROLE_IDS;
      q.role = pool[Math.floor(rnd() * pool.length)]; used.add(q.role);
    }
  }
}
function openRoom() { S.chSel = 0; S.wk = false; if (!S.botRoles) newBots(); show('sRoom'); paintRoom(); }
function rankBar(id) { const pt = (SAVE.pts || {})[id] || 0, rk = charRankFor(pt), i = CHAR_RANKS.indexOf(rk), nx = CHAR_RANKS[i + 1]; return '<div class="bar" style="flex-wrap:wrap;row-gap:2px"><span style="color:' + rk.color + ';white-space:nowrap;width:auto;flex:none">' + rankImg(rk, 18) + rk.name + '</span><u style="width:120px;flex:none;display:inline-block;height:8px;background:#2a2230"><i style="display:block;height:8px;background:' + rk.color + ';width:' + (nx ? Math.round((pt - rk.min) / (nx.min - rk.min) * 100) : 100) + '%"></i></u> <small style="white-space:nowrap">' + (nx ? T('다음 {0}까지 {1}점', nx.name, nx.min - pt) : T('최고 계급')) + '</small></div>'; }
function roleXpBar(id) { const xp = SAVE.xp[id] || 0, L = roleLevel(xp); if (L >= 10) return '<p class="note">' + T('최고 레벨이에요') + '</p>'; const a = 25 * (L - 1) * (L - 1), b = 25 * L * L; return '<div class="bar"><span>' + T('경험치') + '</span><u style="width:120px;display:inline-block;height:8px;background:#2a2230"><i style="display:block;height:8px;background:#ffd36b;width:' + Math.round((xp - a) / (b - a) * 100) + '%"></i></u> <small>' + (xp - a) + '/' + (b - a) + '</small></div>'; }
function paintRoom() {
  const host = S.net !== 'guest', mine = S.slots.find(s => s.uid === UID) || meSlot(), c = ROLES[mine.role] || ROLES.knight;
  const online = S.net !== 'solo', wait = online && S.ph === 'wait', pickP = online && S.ph === 'pick';
  $('sRoom').classList.toggle('waiting', wait);
  { const mt = wait && S.pub; $('sRoom').classList.toggle('matching', mt); $('sRoom').style.backgroundImage = mt ? 'url(match-bg.png?v=' + BUILD + ')' : ''; }   // 방을 찾는 동안 배경 그림
  $('roomTitle').textContent = S.info ? T('직업·조작') : S.range ? T('연습장') : S.net === 'solo' ? T('봇과 연습') : S.pub ? T('온라인 대전') + ' · ' + MODES[S.mode || 'normal'].name : S.priv ? T('봇과 연습 · 친구 초대') : host ? T('친구와 대결 · 방장') : T('친구와 대결');
  $('inviteBtn').style.display = (S.net === 'host' && !S.pub && wait) || (S.net === 'solo' && !S.range && !S.info) ? '' : 'none';
  $('clsList').innerHTML = ROLE_IDS.map((id, k) => '<button data-c="' + id + '"' + (mine.role === id ? ' class="on"' : '') + (banned(id) ? ' style="opacity:.4;text-decoration:line-through"' : '') + '><i>' + (k + 1) + '</i><b>' + roleImg(id, 22) + ROLES[id].name + '</b><small class="lv" style="color:' + charRankFor((SAVE.pts || {})[id]).color + '">' + rankImg(charRankFor((SAVE.pts || {})[id]), 14) + charRankFor((SAVE.pts || {})[id]).name + ' · Lv.' + roleLevel(SAVE.xp[id]) + '</small></button>').join('');
  $('clsList').querySelectorAll('button').forEach(el => el.onclick = () => { SFX.play('click'); SAVE.role = el.dataset.c; save(); pick(); });
  const bt = pickP && S.bans ? capOf(UID) : -1, bl = pickP && S.bans ? '<p class="note">🚫 ' + T('금지') + ': ' + (S.bans.filter(Boolean).map(r => ROLES[r].name).join(', ') || T('없음')) + '</p>' + (bt >= 0 ? '<button class="btn" id="banBtn">' + (S.bans[bt] === mine.role ? T('금지 취소') : T('🚫 이 직업 금지 (팀장)')) + '</button>' : '<p class="note">' + T('팀장이 직업 하나를 금지해요') + '</p>') : '';
  $('clsInfo').innerHTML = bl + '<h2>' + roleImg(mine.role, 34) + c.name + ' <small class="lv">Lv.' + roleLevel(SAVE.xp[mine.role]) + '</small></h2><p class="note">' + typeImg(c.type, 18) + c.type + '</p><p>' + c.role + '</p>' + roleXpBar(mine.role) + rankBar(mine.role) + BARS.map((n, k) => '<div class="bar"><span>' + n + '</span><u>' + '<i class="on"></i>'.repeat(c.st[k]) + '<i></i>'.repeat(5 - c.st[k]) + '</u></div>').join('') +
    '<h4>' + T('기본 공격') + '</h4><p>' + atkLine(c) + '</p>' + (c.passive ? '<h4>' + T('고유 능력') + ' · ' + c.passive.name + '</h4><p>' + c.passive.desc + '</p>' : '') + c.skills.map(s => '<h4>' + s.key + ' · ' + s.name + '</h4><p>' + s.desc + '</p>').join('');
  if ($('banBtn')) $('banBtn').onclick = () => { SFX.play('click'); banSend(S.bans[bt] === mine.role ? null : mine.role); };
  const srvSeat = online && S.slots.some(s => s.srv), all = (online ? S.slots : roster()).filter(s => !s.srv), cap = (online ? S.cap : pcap()) - (srvSeat ? 1 : 0);
  const myIdx = all.findIndex(s => s.uid === UID), myTm = myIdx < 0 ? 0 : myIdx % 2, shown = pickP ? all.filter((s, i) => i % 2 === myTm) : all;   // 직업을 고를 때는 우리 팀만 위쪽 목록에 보여요   // 서버 자리는 목록에 보이지 않아요
  $('slots').innerHTML = shown.map(s => (s.team = all.indexOf(s) % 2, '<div class="slot' + (s.uid === UID ? ' me' : '') + (s.aid && !s.bot ? ' pn' : '') + '"' + (s.aid && !s.bot ? ' data-aid="' + esc(s.aid) + '"' : '') + '><i style="background:' + hex(TEAMS[s.team == null ? 0 : s.team].c) + '"></i><b>' + esc(s.name) + (s.ti ? '<em class="ti">' + esc(s.ti) + '</em>' : '') + '</b><small>' + (pickP ? (s.rd || (S.net === 'host' && S.rdy[s.uid]) ? '✔ ' + T('준비') + ' · ' : '') : '') + (wait ? '' : roleImg(s.role, 14) + ROLES[s.role].name) + (s.bot ? ' · ' + T('봇') : '') + '</small></div>')).join('') +
    (online ? Array.from({ length: Math.max(0, cap - all.length) }, () => '<div class="slot empty"><i></i><b>' + T('빈자리') + '</b></div>').join('') : '') +
    '<span class="cnt">' + (pickP ? shown.length + '/' + Math.ceil(cap / 2) : all.length + '/' + cap) + '</span>';
  $('waitTxt').textContent = T('{0}/{1}명 모이는 중', all.length, cap); $('waitTitle').textContent = S.pub ? T('온라인 대전') : S.priv ? T('봇과 연습') : T('친구와 대결');
  $('waitList').innerHTML = all.map(s => '<span' + (s.aid && !s.bot ? ' class="pn" data-aid="' + esc(s.aid) + '"' : '') + '><i style="background:' + hex(TEAMS[s.team == null ? 0 : s.team].c) + '"></i>' + esc(s.name) + '</span>').join('') + Array.from({ length: Math.max(0, cap - all.length) }, () => '<span class="empty"><i></i>' + T('빈자리') + '</span>').join('');
  $('capRow').style.display = S.net === 'host' && !S.pub && !S.priv && wait ? '' : 'none'; $('capN').textContent = S.cap; $('readyBtn').style.display = pickP ? '' : 'none'; $('readyBtn').textContent = mine.rd || (S.net === 'host' && S.rdy[UID]) ? T('준비됨') : T('준비 완료');
  $('botRow').style.display = 'none'; $('colRow').style.display = 'none'; $('mapRow').style.display = (S.net === 'solo' && !S.range) || (S.priv && S.net === 'host') ? '' : 'none'; $('mapBtn').textContent = S.mapSel >= 0 ? CHAPTERS[S.mapSel].title : T('무작위'); $('modeRow').style.display = $('mapRow').style.display; $('modeBtn').textContent = MODES[S.pm].name;
  $('startBtn').style.display = (!online && !S.info) || (S.priv && S.net === 'host' && wait) ? '' : 'none'; $('ctlBtn').style.display = S.info ? '' : 'none';
  $('sRoom').classList.toggle('info', !!S.info);
  if (S.info) { $('mapRow').style.display = 'none'; $('roomMsg').textContent = ''; $('slots').innerHTML = ''; }
  $('roomMsg').textContent = !online ? (all.length < 2 ? T('봇을 넣어 주세요.') : '') : wait ? (S.pub ? ((S.net === 'host' ? (S.fillT > 0 ? Math.ceil(FILL_T - S.fillT) : -1) : S.ft) >= 0 ? T('{0}초 뒤 빈자리를 봇으로 채워요.', S.net === 'host' ? Math.ceil(FILL_T - S.fillT) : S.ft) : (S.mode === 'rank' ? T('랭킹전은 봇 없이 사람이 다 모이면 시작해요.') : T('다른 플레이어를 기다리는 중이에요.'))) : S.priv ? (S.net === 'host' ? T('친구를 초대하고 시작을 누르면 남는 자리는 봇이 채워요.') : T('방장이 시작하면 남는 자리는 봇이 채워요.')) : T('친구를 초대해 주세요.')) : T('직업을 골라 주세요 · {0}초 뒤 시작', Math.max(0, Math.ceil(S.pickT))); 
  view.setPreview(wait ? null : mine.role, COLORS[mine.col].c);
}
addEventListener('keydown', e => { if (S.scr !== 'sRoom' || (S.net !== 'solo' && S.ph !== 'pick')) return; const n = e.key === '0' ? 10 : +e.key; if (n >= 1 && n <= ROLE_IDS.length) { SAVE.role = ROLE_IDS[n - 1]; save(); pick(); } });
// 봇과 연습·친구 방: 모드를 골라서 해요 (온라인 공개 방은 방 이름의 모드)
S.pm = MODES[SAVE.pm] ? SAVE.pm : 'normal';
function pmode() { return S.net === 'solo' || S.priv ? S.pm : S.mode || 'normal'; }
function pcap() { return S.range ? MAX_PLAYERS : (MODES[S.pm] || MODES.normal).cap; }
// 사람 + 봇 목록 (봇은 남은 색과 직업을 받아요)
function roster() {
  const out = S.slots.filter(s => !(S.srv && MODES[S.mode || 'normal'].noBots && s.srv)).map((s, i) => Object.assign({}, s, { team: i % 2 }));   // 서버 방장이 여는 랭크전은 서버가 경기에 서지 않아요 (사람 열 명이 5대5)
  const nb = (S.net === 'solo' && !S.range) || (S.priv && S.net === 'host') ? Math.max(0, pcap() - out.length) : 0, br = S.botRoles || ROLE_IDS;
  for (let i = 0; i < nb; i++) out.push({ bot: true, name: BOT_NAMES[i % BOT_NAMES.length], role: br[i % br.length], col: 0, team: out.length % 2 });
  if (nb) balanceBots(out, S.botSeed);
  return out;
}
S.botN = 0; S.botRoles = null; S.mapSel = Math.min(CHAPTERS.length - 1, (SAVE.mapSel == null ? -1 : SAVE.mapSel | 0));
$('ctlBtn').onclick = () => { SFX.play('click'); paintWepInfo(); show('sWeps'); };
$('mapBtn').onclick = () => {
  SFX.play('click');
  $('mapList').innerHTML = [-1].concat(CHAPTERS.map((c, i) => i)).map(i => `<button class="btn${i === S.mapSel ? ' sel' : ''}" data-m="${i}">${i < 0 ? T('무작위') : itemImg('map-' + CHAPTERS[i].theme, 22) + CHAPTERS[i].title}</button>`).join('');
  $('mapWin').classList.add('on');
};
$('mapList').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; SFX.play('click'); S.mapSel = +b.dataset.m; SAVE.mapSel = S.mapSel; save(); $('mapWin').classList.remove('on'); paintRoom(); };
$('modeBtn').onclick = () => {
  SFX.play('click');
  $('modeList').innerHTML = Object.keys(MODES).map(k => `<button class="btn${k === S.pm ? ' sel' : ''}" data-k="${k}">${MODES[k].name}<small style="display:block;opacity:.7">${MODES[k].desc}</small></button>`).join('');
  $('modeWin').classList.add('on');
};
$('modeList').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b) return; SFX.play('click'); const k = b.dataset.k;
  if (S.net === 'host' && S.slots.filter(s => !s.bot).length > MODES[k].cap) { toast(T('사람이 너무 많아서 이 모드는 못 골라요.')); return; }
  S.pm = k; SAVE.pm = k; save(); if (S.net === 'host') { S.cap = MODES[k].cap; hostLobby(); } $('modeWin').classList.remove('on'); paintRoom();
};
$('modeX').onclick = () => { SFX.play('click'); $('modeWin').classList.remove('on'); };
$('mapX').onclick = () => { SFX.play('click'); $('mapWin').classList.remove('on'); };
function pick() {
  if (S.net !== 'solo' && S.ph !== 'pick') return;
  if (banned(SAVE.role)) { const m0 = S.slots.find(s => s.uid === UID); SAVE.role = m0 && !banned(m0.role) ? m0.role : (ROLE_IDS.find(r => !banned(r)) || SAVE.role); save(); toast(T('금지된 직업이에요.')); paintRoom(); return; }
  if (S.net === 'guest') { send({ t: 'pick', role: SAVE.role, col: SAVE.col | 0, mp: mastOf(SAVE.role).mp, rl: mastOf(SAVE.role).rl, ti: (myTitle() || {}).id || '', tk: (myTitle() || {}).tk | 0 }); const m = S.slots.find(s => s.uid === UID); if (m) { m.role = SAVE.role; m.col = SAVE.col | 0; } paintRoom(); return; }
  const m = S.slots.find(s => s.uid === UID); if (m) { m.role = SAVE.role; if (!S.slots.some(s => s !== m && s.col === (SAVE.col | 0))) m.col = SAVE.col | 0; }
  paintRoom(); hostLobby();
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
$('capMinus').onclick = () => { SFX.play('click'); S.cap = Math.max(Math.max(2, S.slots.length), S.cap - 2); SAVE.cap = S.cap; save(); paintRoom(); hostLobby(); };
$('capPlus').onclick = () => { SFX.play('click'); S.cap = Math.min(MAX_PLAYERS, S.cap + 2); SAVE.cap = S.cap; save(); paintRoom(); hostLobby(); };
$('readyBtn').onclick = () => { SFX.unlock(); SFX.play('click'); if (S.ph !== 'pick') return; if (S.net === 'guest') send({ t: 'rdy' }); else { S.rdy[UID] = !S.rdy[UID]; hostLobby(); paintRoom(); } };
$('inviteBtn').onclick = () => { SFX.play('click'); if (S.net === 'solo') { if (needLogin()) return; startHost(0, true); } else openInvite(); };   // 봇과 연습에서 누르면 친구가 들어올 수 있는 방으로 바뀌어요
/* 초대 창: 친구는 접속 여부와 상관없이 맨 위(접속 중인 친구 먼저), 그 아래 지금 접속 중인 다른 플레이어 */
const GN = { vowkeep: 'Vowkeep', stickseum: 'Stickseum', crownenvoy: 'Crown Envoy', beaconfall: 'Beaconfall', isleport: 'Isleport', dummyparty: 'Dummy Party', tumblecrown: 'Tumblecrown', hub: T('허브') , seumarena: 'SeumArena', gatecrash: 'Gatecrash'};
const INV_T = 30 * 60 * 1000; S.sent = {};
function sentLive(id) { const v = S.sent[id]; if (!v || v.code !== S.code || Date.now() - v.at >= INV_T) return null; return v; }
// 방을 나가면 아직 살아 있는 초대를 모두 취소해요
function cancelInvites() {
  const sb = window.FFAuth && FFAuth.client && FFAuth.client();
  for (const id in S.sent) { const v = sentLive(id); if (sb && v && v.id != null) try { sb.rpc('ff_uninvite', { p_id: v.id }).then(() => { }, () => { }); } catch (e) { } }
  S.sent = {};
}
async function openInvite() {
  if (needLogin()) return;
  const sb = window.FFAuth && FFAuth.client && FFAuth.client(), me = FFAuth.user(); if (!sb || !me) return;
  const L = $('invList'); $('inv').classList.add('on'); L.innerHTML = '<p class="note">' + T('불러오는 중이에요...') + '</p>';
  const blocked = id => { try { return FFAuth.isBlocked(id); } catch (e) { return false; } };
  const fr = (FFAuth.friends() || []).filter(f => f.status === 'accepted' && !blocked(f.otherId));
  let onF = {}, others = [], otherErr = false;
  try { const r = await sb.rpc('ff_online_friends'); ((r && r.data) || []).forEach(x => { onF[x.user_id] = x.place; }); } catch (e) { }
  try { const r = await sb.rpc('ff_online_players', { p_limit: 40 }); if (r.error) otherErr = true; others = ((r && r.data) || []).filter(x => x.user_id !== me.id && !blocked(x.user_id) && !fr.some(f => f.otherId === x.user_id)); } catch (e) { otherErr = true; }
  fr.sort((a, b) => ((onF[b.otherId] ? 1 : 0) - (onF[a.otherId] ? 1 : 0)) || a.name.localeCompare(b.name, 'ko'));
  L.innerHTML = '';
  const head = t => { const h = document.createElement('h4'); h.textContent = t; L.appendChild(h); };
  const row = (id, name, tag, on) => {
    const d = document.createElement('div'); d.className = 'r' + (on ? ' on' : ''); d.innerHTML = '<b></b><small></small><button class="btn gold">' + T('초대') + '</button>';
    d.querySelector('b').textContent = name; d.querySelector('small').textContent = tag;
    const nb = d.querySelector('b'); nb.className = 'pn'; nb.onclick = () => { SFX.play('click'); openProf(id); };
    const bt = d.querySelector('button'), sm = d.querySelector('small');
    // 보낸 초대는 '취소'로 바뀌고, 30분이 지나면 저절로 만료돼서 다시 '초대'로 돌아와요
    const paint = () => {
      clearTimeout(bt._t); const v = sentLive(id); bt.disabled = false; bt.textContent = v ? T('취소') : T('초대'); bt.className = v ? 'btn' : 'btn gold';
      sm.textContent = v ? T('초대함 · {0}분 남음', Math.max(1, Math.ceil((v.at + INV_T - Date.now()) / 60000))) : tag;
      if (v) bt._t = setTimeout(() => { if (d.isConnected) paint(); }, Math.min(30000, v.at + INV_T - Date.now() + 50));
    };
    bt.onclick = async () => {
      SFX.play('click'); bt.disabled = true; const v = sentLive(id);
      if (v) {
        let ok = false; try { const r = await sb.rpc('ff_uninvite', { p_id: v.id }); ok = !(r && r.error); } catch (e) { }
        if (ok) { delete S.sent[id]; paint(); } else { bt.textContent = T('못 취소했어요'); setTimeout(paint, 2000); }
        return;
      }
      let ok = false, nid = null;
      try { const r = await sb.rpc('ff_invite', { p_to: id, p_game: 'tumblecrown', p_code: S.code, p_path: 'prototypes/tumblecrown/index.html' }); ok = !(r && r.error); nid = ok ? r.data : null; } catch (e) { }
      if (ok) { S.sent[id] = { id: nid, at: Date.now(), code: S.code }; paint(); } else { bt.textContent = T('못 보냈어요'); setTimeout(paint, 2000); }
    };
    paint();
    L.appendChild(d);
  };
  head(T('친구 ({0})', fr.length));
  if (!fr.length) L.insertAdjacentHTML('beforeend', '<p class="note">' + T('아직 친구가 없어요.') + '</p>');
  fr.forEach(f => row(f.otherId, f.name, onF[f.otherId] ? '🟢 ' + (GN[onF[f.otherId]] || onF[f.otherId]) : T('접속 안 함'), !!onF[f.otherId]));
  head(T('지금 접속 중인 플레이어 ({0})', others.length));
  if (otherErr) L.insertAdjacentHTML('beforeend', '<p class="note">' + T('접속 중인 플레이어 목록은 곧 열려요.') + '</p>');
  else if (!others.length) L.insertAdjacentHTML('beforeend', '<p class="note">' + T('지금 접속 중인 다른 플레이어가 없어요.') + '</p>');
  others.forEach(x => row(x.user_id, x.name || '???', '🟢 ' + (GN[x.place] || x.place || ''), true));
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#slots .pn, #waitList .pn'); if (t) { SFX.play('click'); openProf(t.dataset.aid); } });
$('invX').onclick = () => $('inv').classList.remove('on');
$('inv').addEventListener('click', e => { if (e.target === $('inv')) $('inv').classList.remove('on'); });
$('startBtn').onclick = () => { SFX.unlock(); SFX.play('click'); if (S.priv && S.net === 'host' && S.ph === 'wait') { beginGame(); return; } if (S.net !== 'solo') return; if (roster().length < 2 && !S.range) return; beginGame(); };

/* ---------- 멀티: 친구 초대 (허브 초대 링크 ?join=) ---------- */
function peerOpts() {
  const o = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };
  const ps = qs.get('ps'); if (ps) { const m = ps.match(/^([^:\/]+)(?::(\d+))?(\/.*)?$/); if (m && /^(localhost|127\.0\.0\.1|([a-z0-9-]+\.)*frenchfries777\.com)$/i.test(m[1])) { o.host = m[1]; o.port = +(m[2] || 443); o.path = m[3] || '/'; o.secure = location.protocol === 'https:'; } }
  return o;
}
function newCode() { let s = ''; for (let i = 0; i < 6; i++) s += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return s; }
// 온라인: 사람이 다 모이면 직업을 고르는 시간(PICK_T초)이 열리고, 모두 준비하거나 시간이 다 되면 시작해요
setInterval(() => {
  if (S.net !== 'host' || S.G || S.ph !== 'pick') return;
  if (S.srv) S.rdy[UID] = true;   // 서버 방장은 늘 준비 상태예요
  S.pickT -= 0.25; const left = Math.max(0, Math.ceil(S.pickT));
  // 봇은 1~4초 랜덤으로 기다린 뒤 직업을 골라 준비해요
  for (const sl of S.slots) if (sl.bot && !S.rdy[sl.uid] && (sl.rdT -= 0.25) <= 0) { sl.role = botPickRole(sl); S.rdy[sl.uid] = true; hostLobby(); if (S.scr === 'sRoom') paintRoom(); }
  if (S.slots.length < S.cap) { S.ph = 'wait'; hostLobby(); if (S.scr === 'sRoom') paintRoom(); return; }
  if (S.pickT <= 0 || (S.slots.every(x => S.rdy[x.uid]) && S.pickT < PICK_T - 1.5)) { beginGame(); return; }
  if (left !== S.lastLeft) { S.lastLeft = left; hostLobby(); if (S.scr === 'sRoom') paintRoom(); }
}, 250);
// 공개 방: 사람이 한 명이라도 있으면 15초 뒤 빈자리를 봇으로 채워 시작해요
const FILL_T = 15;
setInterval(() => {
  if (S.net !== 'host' || S.G || !S.pub || S.ph !== 'wait') { S.fillT = 0; return; }
  if (!S.slots.some(s => !s.srv && !s.bot)) { S.fillT = 0; if (S.slots.some(s => s.bot)) { S.slots = S.slots.filter(s => !s.bot); hostLobby(); if (S.scr === 'sRoom') paintRoom(); } return; }
  if (MODES[S.mode || 'normal'].noBots) { S.fillT = 0; return; }   // 랭크전·듀얼에는 봇이 들어오지 않아요: 사람이 다 모일 때까지 기다려요
  S.fillT = (S.fillT || 0) + 0.25; const left = Math.max(0, Math.ceil(FILL_T - S.fillT));
  if (S.fillT >= FILL_T) {
    S.fillT = 0; newBots();
    const used = new Set(S.slots.map(s => s.col));
    for (let i = 0; S.slots.length < S.cap; i++) { let col = COLORS.findIndex((x, k) => !used.has(k)); if (col < 0) col = 0; used.add(col); S.slots.push({ uid: 'bot' + i, bot: true, name: BOT_NAMES[i % BOT_NAMES.length], role: S.botRoles[i % S.botRoles.length], col }); }
    { const L = S.slots.map((q, i) => ({ bot: q.bot, role: q.role, team: i % 2 })); balanceBots(L, S.botSeed); S.slots.forEach((q, i) => { if (q.bot) q.role = L[i].role; }); }
    checkFull(); hostLobby(); if (S.scr === 'sRoom') paintRoom(); return;
  }
  if (left !== S.lastFill) { S.lastFill = left; hostLobby(); if (S.scr === 'sRoom') paintRoom(); }
}, 250);
function checkFull() { if (S.net === 'host' && !S.priv && !S.G && S.ph === 'wait' && S.slots.length >= S.cap) { S.ph = 'pick'; S.pickT = PICK_T; S.rdy = {}; S.lastLeft = null; S.bans = S.mode === 'rank' ? [null, null] : null; for (const sl of S.slots) if (sl.bot) sl.rdT = 1 + Math.random() * 3; SFX.play('click'); } }
function leaveNet() {
  S.back = 0;
  S.range = false; S.info = false; S.priv = false;
  S.ph = null; S.pub = false; S.rdy = {}; S.bans = null; S.mg = (S.mg | 0) + 1;
  hubRoom(false); cancelInvites();
  if (S.peer) { try { S.peer.destroy(); } catch (e) { } }
  S.peer = null; S.conn = null; S.conns = {}; S.net = null; S.code = '';
}
function send(d) { if (S.conn && S.conn.open) try { S.conn.send(d); } catch (e) { } }
function bcast(d) { for (const k in S.conns) { const c = S.conns[k]; if (c.open) try { c.send(d); } catch (e) { } } }
function startHost(tries = 0, priv = false) {
  if (!window.Peer) { homeMsg(T('연결 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')); return; }
  leaveNet(); S.net = 'host'; S.priv = priv; S.code = newCode(); homeMsg(T('방을 만드는 중...'));
  S.slots = [meSlot()]; newBots();
  S.ph = 'wait'; S.cap = priv ? pcap() : Math.min(MAX_PLAYERS, Math.max(2, SAVE.cap | 0 || PUB_CAP)); S.rdy = {};
  const p = new Peer(PREFIX + S.code, peerOpts()); S.peer = p;
  p.on('open', () => { if (S.peer !== p) return; homeMsg(''); hubRoom(true); openRoom(); if (priv) openInvite(); });
  p.on('connection', c => { c.on('data', d => hostMsg(c, d)); c.on('close', () => dropConn(c)); c.on('error', () => dropConn(c)); });
  p.on('disconnected', () => { if (S.peer === p && !p.destroyed) setTimeout(() => { if (S.peer === p && !p.destroyed) p.reconnect(); }, 1000); });
  p.on('error', err => { if (S.peer !== p) return; if (err.type === 'unavailable-id' && tries < 5) { startHost(tries + 1, priv); return; } if (S.scr !== 'sRoom' && !inGame()) { homeMsg(T('방을 만들지 못했어요 ({0}). 잠시 후 다시 해 보세요.', err.type)); leaveNet(); } });
}
// 서버 방장(?dedicated=1): 오라클 서버의 화면 없는 브라우저가 이 모드로 열어서 공개 방 하나를 대신 열어 둬요. 경기에서는 봇 한 자리로 서 있어요
if (qs.get('dedicated') === '1') {
  S.srv = true; { const m = qs.get('mode'); if (m && MODES[m]) S.mode = m; }   // &mode=rank 처럼 이 서버 방이 열 모드를 정해요
  window.__ffd = { open(n) { S.err = ''; startMatch(n); }, status() { return { live: S.net === 'host' && !!S.peer && !S.err, humans: S.slots.filter(s => !s.srv && !s.bot).length, conns: Object.keys(S.conns).length, started: !!S.G, ended: !!(S.snap && S.snap.ph === 'won'), err: S.err || '' }; } };
}
/* 온라인 대전 (Stickseum 방식): 방 이름 ff-tumblecrown-q1, q2... 를 차례로 만들어 보고, 이미 있으면 그 방에 들어가요. 가득 차거나 이미 시작했으면 다음 방으로 가요 */
function paintModes() { seasonRoll(); seaNotice(); $('modeCards').innerHTML = Object.keys(MODES).map(k => '<button class="mcard" data-m="' + k + '" style="background-image:url(mode-' + k + '.jpg?v=' + BUILD + '),url(mode-normal.jpg?v=' + BUILD + ')"><img class="lg" alt="" src="mode-' + k + '-logo.png?v=' + BUILD + '" onerror="this.onerror=null;this.src=\'mode-normal-logo.png\'"><b>' + MODES[k].name + '</b><small>' + MODES[k].desc + (k === 'rank' ? '<br>' + T('내 랭킹 {0}점 · {1}', SAVE.rating | 0, charRankFor(SAVE.rating | 0).name) : '') + '</small></button>').join(''); $('modeCards').querySelectorAll('button').forEach(b => b.onclick = () => { SFX.play('click'); S.mode = b.dataset.m; startMatch(); }); }
function startMatch(n) {
  if (!window.Peer) { homeMsg(T('연결 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')); return; }
  leaveNet(); homeMsg(T('같이 할 사람을 찾는 중...')); matchTry(n || 1, S.mg);
}
function matchGone(p) { if (p) try { p.destroy(); } catch (e) { } }
function matchTry(n, gen) {
  if (S.mg !== gen) return;
  if (n > 12) { homeMsg(T('빈 방을 찾지 못했어요. 잠시 후 다시 해 보세요.')); leaveNet(); return; }
  const p = new Peer(PREFIX + MODES[S.mode || 'normal'].key + n, peerOpts()); S.peer = p;
  p.on('open', () => {
    if (S.mg !== gen || S.peer !== p) { matchGone(p); return; }
    S.net = 'host'; S.pub = true; S.cap = (MODES[S.mode || 'normal'].cap || PUB_CAP) + (S.srv && MODES[S.mode || 'normal'].noBots ? 1 : 0); S.ph = 'wait'; S.rdy = {}; S.code = ''; S.slots = [meSlot()]; homeMsg('');
    p.on('connection', c => { c.on('data', d => hostMsg(c, d)); c.on('close', () => dropConn(c)); c.on('error', () => dropConn(c)); });
    p.on('disconnected', () => { if (S.peer === p && !p.destroyed) setTimeout(() => { if (S.peer === p && !p.destroyed) p.reconnect(); }, 1000); });
    openRoom();
  });
  p.on('error', err => {
    if (S.mg !== gen || S.peer !== p) return;
    if (err.type === 'unavailable-id') { matchGone(p); if (S.srv) { S.err = 'taken'; leaveNet(); return; } matchJoin(n, gen); return; }
    if (S.scr !== 'sRoom' && !inGame()) { homeMsg(T('연결하지 못했어요 ({0}).', err.type)); leaveNet(); }
  });
}
function matchJoin(n, gen) {
  if (S.mg !== gen) return;
  const p = new Peer(PREFIX + 'g' + Math.random().toString(36).slice(2, 12), peerOpts()); S.peer = p; let done = false;   // 번호를 직접 정해 서버에 번호를 묻는 한 번을 아껴요
  const next = () => { if (done || S.mg !== gen) return; done = true; clearTimeout(tm); S.conn = null; matchGone(p); matchTry(n + 1, gen); };
  const tm = setTimeout(next, 4000);
  p.on('open', () => {
    if (S.mg !== gen || S.peer !== p) return;
    const c = p.connect(PREFIX + MODES[S.mode || 'normal'].key + n, { reliable: true, serialization: 'json' });
    c.on('open', () => { c.send({ t: 'hello', ver: VERSION, uid: UID, aid: myAid(), name: myName(), role: SAVE.role, col: SAVE.col | 0, cos: myCos(), mp: mastOf(SAVE.role).mp, rl: mastOf(SAVE.role).rl, ti: (myTitle() || {}).id || '', tk: (myTitle() || {}).tk | 0 }); });
    c.on('data', d => {
      if (S.mg !== gen) return;
      if (done) { guestMsg(d); return; }
      if (d && d.t === 'deny') { try { c.close(); } catch (e) { } next(); return; }
      if (d && d.t === 'welcome' && d.ver && d.ver !== VERSION) { try { c.close(); } catch (e) { } next(); return; }
      if (d && d.t === 'welcome') { done = true; clearTimeout(tm); S.net = 'guest'; S.conn = c; S.pub = true; c.on('close', () => { if (S.conn !== c) return; const wasGame = inGame(); endToLobby(wasGame ? T('방장이 나가서 대전이 끝났어요.') : T('방이 닫혔어요.')); }); }
      guestMsg(d);
    });
    c.on('close', () => { if (!done) next(); });
  });
  p.on('error', () => { if (!done) next(); });
}
function lobbyMeta() { return { t: 'lobby', slots: S.slots.map(s => ({ bot: s.bot ? 1 : 0, role: s.role, uid: s.uid, aid: s.aid || '', name: s.name, ti: s.ti || '', col: s.col, rd: S.rdy && S.rdy[s.uid] ? 1 : 0, srv: s.srv ? 1 : 0 })), bots: 0, code: S.code, ch: S.chSel, wk: S.wk ? 1 : 0, ph: S.ph, cap: S.cap, pub: S.pub ? 1 : 0, priv: S.priv ? 1 : 0, pt: S.pickT, bn: S.bans || 0, ft: S.pub && S.ph === 'wait' && S.fillT > 0 ? Math.max(0, Math.ceil(FILL_T - S.fillT)) : -1 }; }
function hostLobby() { if (S.net === 'host') bcast(lobbyMeta()); }
function hostMsg(c, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hello') {
    if (d.ver && d.ver !== VERSION) { c.send({ t: 'deny', ver: VERSION, why: '버전이 달라요.' }); setTimeout(() => c.close(), 300); return; }
    const uid = String(d.uid || '').slice(0, 20), name = String(d.name || T('기사')).slice(0, 15);
    { const old = S.conns[uid]; if (old && old !== c && old.open) { c.send({ t: 'deny', why: '이미 접속 중인 사용자예요.' }); setTimeout(() => c.close(), 300); return; } }   // 같은 uid로 이미 열린 연결이 있으면 가로채지 못하게 막아요 (연결이 끊긴 뒤에는 다시 들어올 수 있어요)
    c._uid = uid; c._name = name; c._aid = /^[0-9a-f-]{36}$/i.test(String(d.aid || '')) ? String(d.aid) : ''; c._xp = d.xp || {}; c._cos = cleanCos(d.cos); c._mp = Math.max(0, Math.min(99999, d.mp | 0)); c._rl = Math.max(0, Math.min(10, d.rl | 0)); c._ti = /^\d{4}-\d{2}$/.test(String(d.ti || '')) && CHAR_RANKS[d.tk | 0] ? seasonTitle(String(d.ti), d.tk | 0) : '';
    if (S.G) { // 진행 중: 내 자리로 돌아오거나, 봇 자리를 맡아요
      const p = S.G.players.find(q => q.uid === uid && !q.bot && !q.dead);
      if (!p) { c.send({ t: 'deny', why: '이미 시작한 방이에요.' }); setTimeout(() => c.close(), 300); return; }
      p.bot = false; p.uid = uid; p.name = name; p.wasHuman = true; S.G.humans = S.G.players.filter(q => !q.bot).length;
      S.conns[uid] = c; c._pid = p.id;
      c.send({ t: 'welcome', ver: VERSION, uid, start: true, pid: p.id, ch: S.G.ch, dp: S.G.deep, wk: S.G.weekly, th: CH.theme, md: S.G.mode }); toast(T('{0}님이 {1} 자리에 들어왔어요.', name, ROLES[p.role].name));
      return;
    }
    let sl = S.slots.find(s => s.uid === uid);
    if (!sl) {
      if (S.slots.length >= S.cap || S.ph !== 'wait') { c.send({ t: 'deny', why: '방이 가득 찼어요.' }); setTimeout(() => c.close(), 300); return; }
      const used = new Set(S.slots.map(s => s.col)), pc = +d.col | 0, col = COLORS[pc] && !used.has(pc) ? pc : COLORS.findIndex((x, k) => !used.has(k));
      sl = { uid, name, role: ROLES[d.role] ? d.role : 'knight', col, ti: c._ti }; S.slots.push(sl);
    }
    sl.aid = c._aid;
    S.conns[uid] = c;
    checkFull();
    c.send({ t: 'welcome', ver: VERSION, uid }); hostLobby(); if (S.scr === 'sRoom') paintRoom(); SFX.play('click');
    return;
  }
  const uid = c._uid; if (!uid) return;
  if (d.t === 'rdy' && !S.G && S.ph === 'pick') { S.rdy[uid] = !S.rdy[uid]; hostLobby(); if (S.scr === 'sRoom') paintRoom(); }
  else if (d.t === 'ping' && S.G) { const p = S.G.players.find(q => q.uid === uid); if (p && !p.dead && (p.pgT || 0) < S.G.t && isFinite(d.x) && isFinite(d.z)) { p.pgT = S.G.t + 2; S.G.ev.push({ k: 'ping', id: p.id, tm: p.team, x: +d.x, z: +d.z, pk: PINGK[d.pk] ? d.pk : 'go' }); if (!PINGK[d.pk] || d.pk === 'go') goBots(S.G, p.team, +d.x, +d.z); } }
  else if (d.t === 'pick' && !S.G && S.ph === 'pick') { c._mp = Math.max(0, Math.min(99999, d.mp | 0)); c._rl = Math.max(0, Math.min(10, d.rl | 0)); const sl = S.slots.find(s => s.uid === uid); if (sl) { if (ROLES[d.role]) sl.role = d.role; const col = +d.col | 0; if (COLORS[col] && !S.slots.some(s => s !== sl && s.col === col)) sl.col = col; hostLobby(); if (S.scr === 'sRoom') paintRoom(); } }
  else if (d.t === 'i' && S.G) { const pid = c._pid; if (!pid) return; const r = S.rin[pid] || (S.rin[pid] = {}); d = cleanInp(d); const once = { q: r.q || d.q, e: r.e || d.e, r: r.r || d.r, roll: r.roll || d.roll, skip: r.skip || d.skip, atkR: r.atkR || d.atkR, rcl: r.rcl || d.rcl }; Object.assign(r, d, once); }
  else if (d.t === 'b' && S.G) { if (c._pid) bless(S.G, c._pid, d.id); }
  else if (d.t === 'chat' && S.G) { hostChat(uid, d.m); }
  else if (d.t === 'emo' && S.G) { hostEmo(uid, d.i); }
  else if (d.t === 'ban' && !S.G && S.ph === 'pick' && S.bans) { const t = capOf(uid); if (t >= 0) setBan(t, d.role); }
  else if (d.t === 'sur' && S.G) { const p = S.G.players.find(q => q.uid === uid && !q.bot); if (p) sur(S.G, p); }
}
// 손님이 보낸 입력은 정해진 칸만, 올바른 값만 받아요 (숫자가 아닌 값이 규칙에 들어가면 판 전체가 망가져요)
// 손님이 보낸 치장은 알려진 칸의 짧은 글자만 받아요 (큰 값이 들어가면 모두의 상태 전송이 무거워져요)
function cleanCos(c) {
  if (!c || typeof c !== 'object') return null;
  const o = {}; for (const k of ['cape', 'helm', 'emblem', 'skin', 'back']) { const v = c[k]; if (typeof v === 'string' && v.length <= 24) o[k] = v; }
  return o;
}
function cleanInp(d) {
  const o = {}, num = k => typeof d[k] === 'number' && isFinite(d[k]) && Math.abs(d[k]) < 1e5;
  if (num('px') && num('pz')) { o.px = d.px; o.pz = d.pz; }
  if (num('ax') && num('az')) { o.ax = d.ax; o.az = d.az; }
  if (num('aim')) o.aim = d.aim;
  o.rsp = num('rsp') ? d.rsp | 0 : 0;
  for (const k of ['atk', 'f']) o[k] = !!d[k];
  for (const k of ['q', 'e', 'r', 'roll', 'skip', 'atkR', 'rcl']) o[k] = d[k] ? 1 : 0;
  return o;
}
function dropConn(c) {
  const uid = c._uid; if (!uid || S.conns[uid] !== c) return; delete S.conns[uid];
  if (S.G) { const p = S.G.players.find(q => q.uid === uid); if (p && !p.gone && !S.G.won) { p.gone = true; if (!p.dead) koPlayer(S.G, p, null); p.respT = 1e9; toast(T('{0}님이 나갔어요.', p.name)); delete S.rin[p.id]; } }
  else { S.slots = S.slots.filter(s => s.uid !== uid); delete S.rdy[uid]; if (S.ph === 'pick') { S.ph = 'wait'; S.rdy = {}; } hostLobby(); if (S.scr === 'sRoom') paintRoom(); }
}
function startGuest(code) {
  if (!window.Peer) { homeMsg(T('연결 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')); return; }
  leaveNet(); S.net = 'guest'; S.code = code; homeMsg(T('방에 들어가는 중...'));
  const p = new Peer(peerOpts()); S.peer = p;
  const tm = setTimeout(() => { if (S.peer === p && S.scr !== 'sRoom' && !inGame()) { homeMsg(T('연결 시간이 초과됐어요. 초대를 다시 받아 주세요.')); leaveNet(); } }, 15000);
  p.on('open', () => {
    const c = p.connect(PREFIX + code, { reliable: true, serialization: 'json' }); S.conn = c;
    c.on('open', () => { c.send({ t: 'hello', ver: VERSION, uid: UID, aid: myAid(), name: myName(), role: SAVE.role, col: SAVE.col | 0, cos: myCos(), mp: mastOf(SAVE.role).mp, rl: mastOf(SAVE.role).rl, ti: (myTitle() || {}).id || '', tk: (myTitle() || {}).tk | 0 }); });
    c.on('data', d => { clearTimeout(tm); guestMsg(d); });
    c.on('close', () => { if (S.conn !== c) return; const wasGame = inGame(); endToLobby(wasGame ? T('방장이 나가서 대전이 끝났어요.') : T('방이 닫혔어요.')); });
  });
  p.on('error', err => { if (S.peer !== p) return; clearTimeout(tm); if (S.scr !== 'sRoom' && !inGame()) { homeMsg(err.type === 'peer-unavailable' ? T('초대받은 방이 이미 닫혔어요.') : T('연결하지 못했어요 ({0}).', err.type)); leaveNet(); } });
}
/* ---------- 채팅 (온라인·친구 방): 단추를 눌러 열고, 빠른 말이나 직접 쓴 짧은 글을 팀 색으로 보여줘요. 새 키는 쓰지 않아요 ---------- */
const QUICK = ['도와주세요!', '깃발로 가요', '괴물 잡아요', '조심하세요!', '좋아요', '고마워요', '잘했어요', '미안해요'];
const chatAvail = () => !!(S.net && S.net !== 'solo' && inGame());   // 온라인·친구 방 경기 중이면 채팅을 쓸 수 있어요
const chatBtnShown = () => chatAvail() && TOUCH;   // 채팅 단추는 모바일에만 보여요. 컴퓨터는 채팅 키(설정에서 바꿔요, 기본 Enter)로 열어요
function chatOpen(on) { $('chatBox').classList.toggle('on', on); $('chatBtn').style.display = !on && chatBtnShown() ? 'block' : 'none'; if (on) { $('chatIn').focus(); } else { $('chatIn').blur(); } }
function chatSendText(t) {
  t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!t) return;
  if (S.net === 'guest') send({ t: 'chat', m: t }); else hostChat(UID, t);
}
function hostChat(uid, t) {
  if (!S.G || S.net === 'solo') return; const p = S.G.players.find(q => q.uid === uid && !q.bot); if (!p) return;
  t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!t || (p.chT || 0) > S.G.t) return; p.chT = S.G.t + 0.8;
  S.G.ev.push({ k: 'chat', id: p.id, tm: p.team, n: p.name, m: t });
}
const EMOS = ['👍', '😂', '😡', '😢'];   // 감정 표현 말풍선 4개 (단추로만 보내요, 새 키는 없어요)
function emoSend(i) { if (!(i >= 0 && i < EMOS.length)) return; if (S.net === 'guest') send({ t: 'emo', i }); else hostEmo(UID, i); }
function hostEmo(uid, i) {
  if (!S.G || S.net === 'solo') return; const p = S.G.players.find(q => q.uid === uid && !q.bot); if (!p) return;
  i |= 0; if (!(i >= 0 && i < EMOS.length) || (p.emT || 0) > S.G.t) return; p.emT = S.G.t + 1.2;
  S.G.ev.push({ k: 'emo', id: p.id, i });
}
// 전투 기록: 쓰러뜨림·깃발 점령 소식을 채팅줄에 한 줄씩 보여줘요
function logLine(parts, mine) {
  const d = document.createElement('div'); d.style.opacity = '.9'; d.style.fontSize = '12px'; d.style.borderLeft = '3px solid ' + (mine ? '#ffd36b' : '#7a6a48'); if (mine) d.style.color = '#ffe08a';
  for (const [t, c] of parts) { const b = document.createElement('span'); b.textContent = t; if (c != null) b.style.color = hex(c); d.appendChild(b); }
  const L = $('chatLog'); L.appendChild(d); while (L.children.length > 6) L.removeChild(L.firstChild); setTimeout(() => { try { d.remove(); } catch (x) { } }, 7000);
}
function chatShow(e) {
  const d = document.createElement('div'), b = document.createElement('b'), tx = document.createElement('span'); b.textContent = (e.n || '') + ' '; b.style.color = hex(TEAMS[e.tm == null ? 0 : e.tm].c); tx.textContent = e.m; d.appendChild(b); d.appendChild(tx);
  const L = $('chatLog'); L.appendChild(d); while (L.children.length > 6) L.removeChild(L.firstChild); setTimeout(() => { try { d.remove(); } catch (x) { } }, 9000);
}
$('chatE').innerHTML = EMOS.map((q, i) => '<button class="btn" data-e="' + i + '" style="font-size:20px">' + q + '</button>').join('');
$('chatE').insertAdjacentHTML('beforeend', '<button class="btn" id="surBtn" style="margin-left:auto">' + T('🏳 항복 투표') + '</button>');
$('surBtn').onclick = () => { SFX.play('click'); if (!S.G || !S.net || S.net === 'solo' || S.G.range) return; if (S.net === 'guest') send({ t: 'sur' }); else { const p = S.G.players.find(q => q.uid === UID && !q.bot); if (p) sur(S.G, p); } chatOpen(false); };
$('chatE').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; SFX.play('click'); emoSend(+b.dataset.e); chatOpen(false); };
$('chatQ').innerHTML = QUICK.map((q, i) => '<button class="btn" data-q="' + i + '">' + T(q) + '</button>').join('');
$('chatQ').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; SFX.play('click'); chatSendText(T(QUICK[+b.dataset.q])); chatOpen(false); };
$('chatBtn').onclick = () => { SFX.play('click'); chatOpen(true); };
$('chatX').onclick = () => { SFX.play('click'); chatOpen(false); };
$('chatSend').onclick = () => { SFX.play('click'); chatSendText($('chatIn').value); $('chatIn').value = ''; chatOpen(false); };
$('chatIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); chatSendText($('chatIn').value); $('chatIn').value = ''; chatOpen(false); } else if (e.key === 'Escape') { e.preventDefault(); chatOpen(false); } });   // Enter로 보내면 닫혀서 바로 다시 움직일 수 있어요
setInterval(() => { if (!chatAvail()) { $('chatBtn').style.display = 'none'; if ($('chatBox').classList.contains('on')) chatOpen(false); } else if (!$('chatBox').classList.contains('on')) $('chatBtn').style.display = chatBtnShown() ? 'block' : 'none'; }, 500);
function guestMsg(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'welcome' && d.ver && d.ver !== VERSION) { homeMsg(T('버전이 달라요. 이 방은 {0} 버전이에요.', d.ver)); leaveNet(); return; }
  if (d.t === 'welcome') { homeMsg(''); if (d.start) { S.me = d.pid; { const dp = okDp(d.dp), wk = okWk(d.wk); useDeep(dp); const fw = useWk(wk); useChapter(safeCh(d.ch, dp), !!dp || fw); if (d.md) S.mode = d.md; useMode(d.md || 'normal'); if (d.th) CH.theme = d.th; } startClient(); } else { openRoom(); } }
  else if (d.t === 'lobby') { S.slots = d.slots; S.ph = d.ph; S.cap = d.cap || PUB_CAP; S.pub = !!d.pub; S.priv = !!d.priv; S.pickT = d.pt; S.bans = d.bn || null; S.ft = d.ft; if (S.scr === 'sRoom') paintRoom(); }
  else if (d.t === 'deny') { homeMsg(d.ver ? T('버전이 달라요. 이 방은 {0} 버전이에요.', d.ver) : T(d.why || '들어갈 수 없어요.')); leaveNet(); }
  else if (d.t === 'start') { S.back = 0; S.bans = null; if (S.snap && S.snap.won) clearChapter(); S.me = d.pid; { const dp = okDp(d.dp), wk = okWk(d.wk); useDeep(dp); const fw = useWk(wk); useChapter(safeCh(d.ch, dp), !!dp || fw); if (d.md) S.mode = d.md; useMode(d.md || 'normal'); if (d.th) CH.theme = d.th; } startClient(); }
  else if (d.t === 's') {
    if (S.back) return;
    if (d.S && d.S.c != null && (d.S.c !== chapterIndex() || (d.S.dp && d.S.dp.floor !== DEEP.floor) || !!d.S.wk !== WEEKLY.on)) { useDeep(d.S.dp); useWk(d.S.wk); useChapter(d.S.c, true); S.built = false; }
    S.snap = d.S; if (d.ev) for (const e of d.ev) S.evq.push(e);
  }
}

// 끝없는 심연: 방장이 보낸 층·씨앗·저주로 같은 층을 만들어요
// 방장이 보낸 장·원정 값이 이상하면 쓰지 않아요 (없는 장 번호가 오면 손님 화면이 멈춰요)
const okDp = dp => dp && Array.isArray(dp.curses) && isFinite(dp.floor) && isFinite(dp.seed) ? dp : null;
const okWk = wk => wk && typeof wk.id === 'string' && Array.isArray(wk.curses) ? wk : null;
const safeCh = (c, dp) => { c |= 0; return (c >= 0 && c < CHAPTERS.length) || (c === DEEP_I && dp) ? c : 0; };
function useWk(wk) { const was = WEEKLY.on; WEEKLY.on = !!wk; if (wk) { WEEKLY.id = wk.id; WEEKLY.curses = wk.curses.slice(); } return was || !!wk; }
function useDeep(dp) { if (dp) { DEEP.floor = dp.floor; DEEP.seed = dp.seed; DEEP.curses = dp.curses.slice(); } }
/* ---------- 게임 시작 ---------- */
function beginGame(prevG) {
  S.newAch = []; S.bans = null;
  const solo = S.net === 'solo';
  const sl = prevG ? S.lastSl : roster().map((s, i) => {
    const id = 's' + i, c = s.uid && s.uid !== UID ? S.conns[s.uid] : null;
    return { id, uid: s.uid, role: s.role, col: TEAMS[s.team].c, team: s.team, name: s.bot ? s.name : s.uid === UID ? myName() : s.name, bot: !!s.bot || !!s.srv, lv: 1, mp: s.bot || s.srv ? 0 : s.uid === UID ? mastOf(s.role).mp : c ? c._mp | 0 : 0, rl: s.bot || s.srv ? 0 : s.uid === UID ? mastOf(s.role).rl : c ? c._rl | 0 : 0, cos: s.uid === UID ? myCos() : c && c._cos || null };
  });
  if (!prevG && !S.srv && !sl.some(s => s.uid === UID)) { $('roomMsg').textContent = T('내 직업을 먼저 골라 주세요.'); return; }
  if (prevG) sl.forEach((s, i) => { const q = prevG.players[i]; s.bot = q.bot; s.uid = q.uid; s.name = q.name; });
  S.lastSl = sl;
  if (S.chSel === DEEP_I && !prevG) { DEEP.floor = 1; DEEP.seed = (Math.random() * 1e6) | 0; DEEP.curses = []; }
  { const wk = !!S.wk && !prevG && S.chSel !== DEEP_I, was = WEEKLY.on; WEEKLY.on = wk; if (wk) { const w = weekInfo(); WEEKLY.id = w.id; WEEKLY.curses = w.curses; S.chSel = w.ch; } if (wk || was) useChapter(S.chSel, true); }
  if (!prevG && !(DEV_CH)) S.chSel = (S.net === 'solo' || S.priv) && !S.range && S.mapSel >= 0 ? S.mapSel : Math.random() * CHAPTERS.length | 0;   // 지도는 판마다 무작위 (온라인은 방장이 골라 모두에게 알려요)
  const seed = (Math.random() * 4e9) >>> 0; S.G = createGame(sl, seed, S.chSel, pmode());
  if (S.range) { S.G.range = true; setupRange(S.G); toast(T('연습장이에요. 허수아비를 쳐 보세요. 나가기를 누르면 직업을 바꿀 수 있어요.'), 6000); }
  if (SAVE.set.dev === 'm' && !S.range && !prevG) S.lite = true;   // 모바일은 봇 판단과 전송도 가볍게
  S.G.lite = !!S.lite; 
  RP.recDrop(); if (!prevG && !S.range && !S.info && !S.srv && S.G.pvp) RP.recStart(S.G, sl.map(q => { const o = Object.assign({}, q); delete o.uid; return o; }), S.G.ch, (sl.find(q => q.uid === UID) || {}).id, seed);   // 경기를 다시 볼 수 있게 시작 조건을 적어 둬요
  S.G.players.forEach((p, i) => { p.uid = sl[i].uid; });
  if (prevG) carryOver(S.G, prevG);
  { const mine = sl.find(s => s.uid === UID); S.me = mine ? mine.id : ''; }
  if (!solo) { for (const uid in S.conns) { const p = S.G.players.find(q => q.uid === uid); if (p) { S.conns[uid]._pid = p.id; S.conns[uid].send({ t: 'start', pid: p.id, ch: S.G.ch, dp: S.G.deep, wk: S.G.weekly, th: CH.theme, md: S.G.mode }); } } }
  if (S.G.humans > 1) unlock('friends');
  startClient();
}
function startClient() {
  hlReset(); if (!S.G) resetSecrets(); S.overT = 0; S.cleared = false; S.built = false; S.area = -2; S.seenA = {}; S.voted = false; S.lastPh = ''; S.saved = false; S.resultShown = false; S.everDown = false; S.local = null; S.nums = []; S.evq = []; S.wonT = 0; S.lastBless = null; S.solvedP = {}; S.flagGot = 0;
  if (S.G) S.snap = snapshot(S.G);
  unlock('first');
  setHud(false); show('sIntro'); $('introCh').textContent = CH.title; $('introLine').classList.remove('on'); S.introIdx = -1;
  hubRoom(S.net === 'host');
}
// 친구 방(봇과 연습 · 친구 초대): 경기가 끝나면 방을 닫지 않고 대기실로 돌아가요. 방장이 시작을 누르면 같은 친구들과 다시 해요
function backToRoom() {
  RP.recDrop();
  const fin = !!(S.snap && S.snap.ph === 'won' && S.resultShown) && loggedIn();
  if (fin) ffProfile().then(ok => { try { const sb = window.FFAuth && FFAuth.client && FFAuth.client(); if (ok && sb && FFProfile.matchDone) FFProfile.matchDone(sb, 'tumblecrown'); } catch (e) { } });
  awardHonor(); S.G = null; S.snap = null; setHud(false); $('bless').classList.remove('on');
  if (S.net === 'guest') S.back = 1;   // 방장이 다시 시작할 때까지 이전 판 화면 신호는 무시해요
  S.ph = 'wait'; S.rdy = {};
  { const th = CH.theme; CH.theme = 'dungeon'; view.buildLobby(); CH.theme = th; }
  if (S.net === 'host') hostLobby();
  show('sRoom'); paintRoom();
}
function endToLobby(msg) {
  RP.recDrop(); stopReplay();
  if (S.lite) { S.lite = false; S.slowN = 0; try { view.setLow(!!SAVE.set.opt); } catch (e) { } }
  const fin = !!(S.snap && S.snap.ph === 'won' && S.resultShown) && loggedIn();   // 한 판을 끝까지 마친 경우만 허브 퀘스트에 알려요
  if (fin) ffProfile().then(ok => { try { const sb = window.FFAuth && FFAuth.client && FFAuth.client(); if (ok && sb && FFProfile.matchDone) FFProfile.matchDone(sb, 'tumblecrown'); } catch (e) { } });
  awardHonor(); S.wk = false; if (WEEKLY.on) { WEEKLY.on = false; useChapter(chapterIndex(), true); }
  leaveNet(); S.G = null; S.snap = null; setHud(false); $('bless').classList.remove('on');
  { const th = CH.theme; CH.theme = 'dungeon'; view.buildLobby(); CH.theme = th; } show('sLobby'); paintWho(); if (msg) homeMsg(msg);
}
$('exitBtn').onclick = () => {
  const b = $('exitBtn');
  if (b.dataset.arm) { delete b.dataset.arm; b.textContent = T('나가기'); endToLobby(''); return; }
  b.dataset.arm = 1; b.textContent = T('한 번 더 누르면 나가요'); setTimeout(() => { delete b.dataset.arm; b.textContent = T('나가기'); }, 2200);
};
/* ---------- 리플레이 (녹화는 방장·혼자 하는 판에서만, 최근 6판을 이 브라우저에 보관해요) ---------- */
function stopReplay() { S.rpl = null; const b = $('rpBar'); if (b) b.style.display = 'none'; }
function fmtDur(n) { return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }
async function paintReplays() {
  const L = $('rpList'); L.innerHTML = '<p class="note">' + T('불러오는 중...') + '</p>';
  let list = []; try { list = await RP.repList(); } catch (e) { L.innerHTML = '<p class="note">' + T('이 브라우저에서는 리플레이를 보관할 수 없어요.') + '</p>'; return; }
  if (!list.length) { L.innerHTML = '<p class="note">' + T('저장된 경기가 아직 없어요. 방장이 되어 한 판을 끝까지 하면 저절로 저장돼요.') + '</p>'; return; }
  L.innerHTML = '';
  for (const m of list) {
    const d = document.createElement('div'); d.className = 'r';
    const md = MODES[m.mode] ? MODES[m.mode].name : m.mode, ch = CHAPTERS[m.ch] ? CHAPTERS[m.ch].title : '', ro = ROLES[m.role] ? ROLES[m.role].name : '', win = m.wtm < 0 ? '' : m.wtm === m.team ? T('승리') : T('패배');
    const dt = new Date(m.t); d.innerHTML = '<b></b><small></small><button class="btn gold">' + T('보기') + '</button><button class="btn">' + T('받기') + '</button><button class="btn">' + T('삭제') + '</button>';
    d.querySelector('b').textContent = md + ' · ' + ch;
    d.querySelector('small').textContent = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0') + ' · ' + ro + ' · ' + win + ' · ' + fmtDur(m.dur);
    const [bv, bd, bx] = d.querySelectorAll('button');
    bv.onclick = async () => { SFX.play('click'); try { const rep = await RP.repGet(m.id); if (rep) playReplay(rep); } catch (e) { homeMsg(T('리플레이를 열 수 없어요.')); } };
    bd.onclick = async () => { SFX.play('click'); try { const rep = await RP.repGet(m.id), bl = await RP.repBlob(rep), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'tumblecrown-' + m.t + '.tcr'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } catch (e) { } };
    bx.onclick = async () => { SFX.play('click'); try { await RP.repDel(m.id); } catch (e) { } paintReplays(); };
    L.appendChild(d);
  }
}
$('rpFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const rep = await RP.repFromFile(f); if (!rep || !rep.slots || !rep.ops) throw 0; playReplay(rep); } catch (er) { $('rpMsg').textContent = T('열 수 없는 파일이에요.'); } };
function playReplay(rep) {
  leaveNet(); RP.recDrop();
  S.net = 'solo'; S.range = false; S.priv = false; S.info = false; S.lite = false; S.chSel = rep.ch;
  const P = RP.playStart(rep); P.sp = 1; S.G = P.G; S.rpl = P; S.rin = {}; S.acc = 0; S.slowT = 0;
  S.me = P.G.players.some(q => q.id === rep.me) ? rep.me : (P.G.players.find(q => !q.bot) || P.G.players[0]).id;
  startClient(); S.saved = true;
  $('rpBar').style.display = 'flex'; paintRp();
  if (rep.build !== BUILD) toast(T('다른 버전에서 저장한 경기라 다르게 흘러갈 수 있어요.'), 5000);
}
function paintRp() {
  const P = S.rpl; if (!P) return;
  $('rpPlay').textContent = P.sp ? T('일시정지') : T('재생'); $('rpSpd').textContent = '×' + (P.spd || 1);
  const q = P.G.players.find(x => x.id === S.me); $('rpWho').textContent = q ? (ROLES[q.role].name + ' ' + (q.bot ? T('봇') : q.name || '')) : '';
}
$('rpPlay').onclick = () => { const P = S.rpl; if (!P) return; SFX.play('click'); P.sp = P.sp ? 0 : (P.spd || 1); paintRp(); };
$('rpSpd').onclick = () => { const P = S.rpl; if (!P) return; SFX.play('click'); const o = [1, 2, 4, 0.5]; P.spd = o[(o.indexOf(P.spd || 1) + 1) % o.length]; if (P.sp) P.sp = P.spd; paintRp(); };
function rpCycle(d) { const P = S.rpl; if (!P) return; SFX.play('click'); const L = P.G.players, i = L.findIndex(x => x.id === S.me); S.me = L[(i + d + L.length * 2) % L.length].id; S.local = null; paintRp(); }
$('rpPrev').onclick = () => rpCycle(-1); $('rpNext').onclick = () => rpCycle(1);
// 규칙을 입력이 아닌 방식으로 건드리는 일은 리플레이에 같이 적어 둬요
function goBots(G, tm, x, z) { RP.recOp(G, 'c', tm, x, z); callBots(G, tm, x, z); }
function sur(G, p) { RP.recOp(G, 's', p.id); surVote(G, p); }
function bless(G, pid, id) { RP.recOp(G, 'z', pid, id); chooseBless(G, pid, id); }
// 스킬 이름이 길면 글자를 줄여서 이상하게 끊기지 않게 해요 (띄어쓰기에서만 줄을 바꿔요, CSS word-break: keep-all)
function skFs(n, base) { const l = String(n).replace(/\s/g, '').length; return l <= 3 ? base : l <= 5 ? base - 2 : l <= 7 ? base - 3 : base - 4; }
function myP() { return S.snap && S.snap.pl.find(p => p.id === S.me); }
function awardHonor() {
  if (S.saved || !S.snap || !S.me) return; S.saved = true;
  const p = myP(); if (!p) return;
  let h = Math.round((S.snap.honor[S.me] || 0) * ((p.b || []).indexOf('honor') >= 0 ? 1.25 : 1));
  const gain = S.net === 'solo' || S.priv ? 0 : h;   // 봇과 연습은 tC를 못 얻어요
  SAVE.honor += gain; const won = p.tm === S.snap.wtm; S.lastRt = null; if (S.G && S.G.mode === 'rank' && S.net !== 'solo') { seasonRoll(); const rb = SAVE.rating | 0, rg = won ? RANK_WIN : -RANK_LOSS; SAVE.rating = Math.max(0, rb + rg); S.lastRt = { gain: SAVE.rating - rb, total: SAVE.rating }; } S.dailyGain = 0; if (S.net !== 'solo' && !S.priv) dailyAward(p.role, p.kl | 0, won); SAVE.pts = SAVE.pts || {}; SAVE.winStreak = won ? (SAVE.winStreak | 0) + 1 : 0; const kp = (p.kl | 0) * MASTERY_PT.kill + (p.as | 0) * MASTERY_PT.assist + (p.mkp | 0) * MASTERY_PT.mon, wp = won ? MASTERY_PT.win : 0, sp = won ? streakBonusFor(SAVE.winStreak) : 0, mmul = (S.net !== 'solo' ? MODE_MASTERY[(S.G && S.G.mode) || S.mode || 'normal'] || 1 : 1) * MASTERY_BASE, mg = Math.round((kp + wp + sp + MASTERY_PT.match) * mmul), mb = SAVE.pts[p.role] || 0; SAVE.pts[p.role] = mb + mg; S.lastMp = { role: p.role, gain: mg, mul: mmul, k: p.kl | 0, a: p.as | 0, mk: p.mkp | 0, won, sp, st: SAVE.winStreak, total: mb + mg, up: charRankFor(mb + mg).name !== charRankFor(mb).name }; const xg = 20 + (p.kl | 0) * 5 + (won ? 30 : 0); if (!S.range) { const st = SAVE.st = SAVE.st || {}; st.matches = (st.matches | 0) + 1; if (won) st.wins = (st.wins | 0) + 1; st.kills = (st.kills | 0) + (p.kl | 0); st.flags = (st.flags | 0) + (p.fcp | 0); st.mon = (st.mon | 0) + (p.mkp | 0); st.as = (st.as | 0) + (p.as | 0); st.fa = (st.fa | 0) + (p.fa | 0); st.pl = st.pl || {}; st.pl[p.role] = (st.pl[p.role] | 0) + 1;
    if (st.wins >= 10) unlock('wins10'); if (st.kills >= 50) unlock('kill50'); if (st.kills >= 300) unlock('kill300'); if (st.flags >= 10) unlock('flag10'); if (st.flags >= 100) unlock('flag100'); if (st.mon >= 1) unlock('mon1'); if (st.mon >= 10) unlock('mon10'); if (st.mon >= 100) unlock('mon100'); if (SAVE.winStreak >= 5) unlock('streak'); if (st.matches >= 50) unlock('match50'); if (st.fa >= 1) unlock('fall1'); if (st.fa >= 10) unlock('fall10'); if ((p.kl | 0) >= 5) unlock('kill5');
    { const md = S.mode || 'normal'; if (won) { st.mw = st.mw || {}; st.mw[md] = (st.mw[md] | 0) + 1; if (md === 'rank') unlock('rankwin'); if (md === 'normal' && st.mw.normal >= 30) unlock('classic30'); if (md === 'duel' && st.mw.duel >= 10) unlock('duel10'); } if (md === 'hyper' && (p.kl | 0) >= 10) unlock('hyper10'); } }
  S.lastXp = xg; S.lastLv = roleLevel(SAVE.xp[p.role]); SAVE.xp[p.role] = (SAVE.xp[p.role] || 0) + xg; S.lastLv = roleLevel(SAVE.xp[p.role]) > S.lastLv ? roleLevel(SAVE.xp[p.role]) : 0; if (roleLevel(SAVE.xp[p.role]) >= 10) unlock('lv10'); if (SAVE.pts[p.role] >= 530) unlock('gold'); save();   // 직업 경험치: 한 판 20 + 쓰러뜨림당 5 + 승리 30
  return gain;
}

/* ---------- 조작 ---------- */
// 한글 입력 상태여도 같은 자리의 글쇠로 읽어요 (e.code 기준)
// 기술·구르기 키 (설정에서 바꿔요)
const KEYDEF = { q: 'q', e: 'e', r: 'r', roll: ' ', chat: 'enter' }, JAMO = { q: 'ㅂ', e: 'ㄷ', r: 'ㄱ' };
const KB = () => Object.assign({}, KEYDEF, SAVE.set.keys || {});
const keyLabel = k => k === ' ' ? 'Space' : k === 'enter' ? 'Enter' : k.length === 1 ? k.toUpperCase() : k.replace(/^arrow/, '');
function skOf(k) { const b = KB(); for (const n of ['q', 'e', 'r']) if (b[n] === k || JAMO[b[n]] === k) return n; return ''; }
function keyOf(e) { const c = e.code || ''; if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase(); if (/^Digit[0-9]$/.test(c)) return c[5]; if (c === 'Space') return ' '; return e.key.toLowerCase(); }
const K = {}; let mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false }; const once = { q: 0, e: 0, r: 0, roll: 0, skip: 0, atkR: 0, rcl: 0 };
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = keyOf(e); K[k] = true; SFX.unlock();
  if (!inGame()) return;
  if (S.scr === 'sIntro') { if (k === ' ' || k === 'enter' || k === 'escape') { once.skip = 1; e.preventDefault(); } return; }
  if (k === KB().chat && chatAvail() && !$('chatBox').classList.contains('on')) { chatOpen(true); e.preventDefault(); return; }
  const sk = skOf(k);
  if (sk) { if (aimedSkill(sk)) { if (!e.repeat && !S.aimK) S.aimK = sk; } else once[sk] = 1; }
  if (k === KB().roll) { once.roll = 1; e.preventDefault(); } else if (k === ' ') e.preventDefault();
  if ((k === 'f' || k === 'ㄹ') && !e.repeat) recallToggle(); else if (k === 'escape' && S.rcOpen) S.rcOpen = false;
  if (k === 'tab') e.preventDefault();
  if (k === '1' || k === '2' || k === '3') pickBlessIdx(+k - 1);
});
addEventListener('keyup', e => { K[keyOf(e)] = false; K[e.key.toLowerCase()] = false; const k = keyOf(e), sk = skOf(k); if (sk && S.aimK === sk) { S.aimK = null; if (inGame()) once[sk] = 1; } });
addEventListener('blur', () => { S.rcOpen = false; S.ck = null; S.ckDown = false; for (const k in K) K[k] = false; mouse.down = false; S.aimK = null; });
$('gl').addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
$('gl').addEventListener('mousedown', e => { if (e.button === 0) mouse.down = true; SFX.unlock(); });
addEventListener('mouseup', e => { if (e.button === 0) { if (mouse.down && inGame() && S.scr === '') { const m = myP(); if (m && relBasic(m.role)) once.atkR = 1; } mouse.down = false; } });
$('gl').addEventListener('contextmenu', e => e.preventDefault());
// 신호 찍기: 마우스 가운데 버튼. 적 가까이면 "조심", 아니면 "여기 오세요" — 우리 팀에게만 보여요
$('gl').addEventListener('mousedown', e => {
  if (e.button !== 1) return; e.preventDefault();
  if (!inGame() || S.scr !== '' || !S.snap || S.rcOpen || !S.G && S.net !== 'guest' || (S.pingT || 0) > performance.now()) return;
  const m = myP(); if (!m || m.dd) return; S.pingT = performance.now() + 2000;
  const R = S.mmR, inMini = R && e.clientX >= R.x && e.clientX <= R.x + R.w && e.clientY >= R.y && e.clientY <= R.y + R.h;   // 미니맵 위에서 누르면 그 자리에 찍어요
  const g = inMini ? { x: (e.clientX - R.x) / R.sc * CS, z: (e.clientY - R.y) / R.sc * CS } : view.groundAt(e.clientX, e.clientY), foe = S.snap.pl.find(q => q.tm !== m.tm && !q.dn && !q.dd && Math.hypot(q.x - g.x, q.z - g.z) < 3.5), pk = pingKind(g, m, foe), x = foe ? foe.x : g.x, z = foe ? foe.z : g.z;
  if (S.net === 'guest') send({ t: 'ping', x, z, pk }); else { S.G.ev.push({ k: 'ping', id: m.id, tm: m.tm, x, z, pk }); if (pk === 'go') goBots(S.G, m.tm, x, z); }
});
const keyDown = (...ks) => ks.some(k => K[k]);
// 휴대폰
const touch = { jx: 0, jz: 0, jid: null, atk: false, f: false };
(function setupTouch() {
  const joy = $('joy'), base = $('joyBase'), knob = $('joyKnob'); let ox = 0, oy = 0;
  // 지도가 떠 있을 때 왼쪽 반을 누르면 조이스틱 대신 지도를 눌러요
  joy.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (S.rcOpen) { const h = (S.rcHit || []).find(q => Math.hypot(q.x - t.clientX, q.y - t.clientY) < q.r + 14); once.rcl = h ? h.v : -1; S.rcOpen = false; SFX.play('click'); e.preventDefault(); e.stopImmediatePropagation(); return; }
    const r = (S.rspHit || []).find(q => Math.hypot(q.x - t.clientX, q.y - t.clientY) < q.r + 14); if (r) { if (r.v === -9) S.rspDone = false; else { S.rspSel = r.v; S.rspDone = true; } SFX.play('click'); e.preventDefault(); e.stopImmediatePropagation(); } }, { passive: false, capture: true });
  joy.addEventListener('touchstart', e => { SFX.unlock(); const t = e.changedTouches[0]; if (SAVE.set.mv === 'click') { if (ckOn()) { S.ckDown = true; ckSet(t.clientX, t.clientY); } e.preventDefault(); return; } touch.jid = t.identifier; ox = t.clientX; oy = t.clientY; base.style.display = 'block'; base.style.left = (ox - 60) + 'px'; base.style.top = (oy - 60) + 'px'; knob.style.left = '33px'; knob.style.top = '33px'; e.preventDefault(); }, { passive: false });
  joy.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === touch.jid) { let dx = t.clientX - ox, dy = t.clientY - oy; const l = Math.hypot(dx, dy), m = 50; if (l > m) { dx = dx / l * m; dy = dy / l * m; } knob.style.left = (33 + dx) + 'px'; knob.style.top = (33 + dy) + 'px'; touch.jx = dx / m; touch.jz = dy / m; } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === touch.jid) { touch.jid = null; touch.jx = touch.jz = 0; base.style.display = 'none'; } };
  joy.addEventListener('touchmove', e => { if (SAVE.set.mv === 'click' && S.ckDown && ckOn()) ckSet(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });
  joy.addEventListener('touchend', end); joy.addEventListener('touchcancel', end);
  const hold = (id, k) => { const b = $(id); b.addEventListener('touchstart', e => { SFX.unlock(); touch[k] = true; e.preventDefault(); }, { passive: false }); b.addEventListener('touchend', e => { touch[k] = false; e.preventDefault(); }); b.addEventListener('touchcancel', () => touch[k] = false); };
  hold('tA', 'atk'); hold('tF', 'f'); $('tF').addEventListener('touchstart', () => recallToggle());
  const tap = (id, k) => $(id).addEventListener('touchstart', e => { once[k] = 1; e.preventDefault(); }, { passive: false });
  tap('tRoll', 'roll');
  // 기술 버튼: 누르고 있으면 미리보기, 끌면 방향을 정하고, 떼면 나가요 (공격 버튼도 떼면 나가는 직업은 같아요)
  const dragBtn = (id, k) => {
    const b = $(id), mv = e => { for (const t of e.changedTouches) if (touch.drag && touch.drag.id === t.identifier) { touch.drag.cx = t.clientX; touch.drag.cy = t.clientY; } };
    b.addEventListener('touchstart', e => {
      SFX.unlock(); e.preventDefault(); const t = e.changedTouches[0], p = myP(); if (!p || p.dn || p.dd || S.scr !== '') return;
      touch.drag = { k, id: t.identifier, ox: t.clientX, oy: t.clientY, cx: t.clientX, cy: t.clientY };
      if (k !== 'atk') S.aimK = k;
    }, { passive: false });
    b.addEventListener('touchmove', mv, { passive: true });
    const end = e => {
      const d = touch.drag; if (!d || d.k !== k || ![...e.changedTouches].some(t => t.identifier === d.id)) return; mv(e); d.ended = true;
      const p = myP(); if (p && !p.dn && !p.dd) { if (k !== 'atk') once[k] = 1; else once.atkR = 1; }
    };
    b.addEventListener('touchend', end); b.addEventListener('touchcancel', e => { if (touch.drag && touch.drag.k === k) { touch.drag = null; S.aimK = null; } });
  };
  dragBtn('tQ', 'q'); dragBtn('tE', 'e'); dragBtn('tR', 'r'); dragBtn('tA', 'atk');
})();

function nearestFoe(p, maxd) { let best = null, bd = maxd;
  if (S.snap.pv) { for (const q of S.snap.pl) { if (q.id === S.me || q.dd) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = q; } } return best; } for (const e of S.snap.en) { if (e.hp <= 0 || e.st === 'rise') continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } } return best; }
/* 누르고 있으면 민트색으로 어디로 나갈지 보여 주고, 떼면 나가요 (Stickseum 방식). 원거리 기본 공격과 조준 기술 */
const BASEP = { orb: { k: 'line', len: 14, w: 0.9 }, arrow: { k: 'line', len: 26, w: 0.8 }, xbolt: { k: 'line', len: 32, w: 0.8 }, musket: { k: 'line', len: 60, w: 0.5 }, bomb: { k: 'circle', range: 13, r: 2.4 } };
const SKP = {
  smite: { k: 'circle', range: 12, r: 3.2 }, curse: { k: 'circle', range: 12, r: 2.6 }, potion: { k: 'circle', range: 12, r: 3 }, frost: { k: 'circle', range: 12, r: 3.2 }, rain: { k: 'circle', range: 12, r: 4 }, runetrap: { k: 'circle', range: 12, r: 4.5 }, courtswap: { k: 'self', r: 18 }, necroheal: { k: 'self', r: 9 }, necrodoom: { k: 'circle', range: 10, r: 6.5 }, necroraise: { k: 'self', r: 2.4 }, courtshift: { k: 'self', r: 22 }, mark: { k: 'circle', range: 14, r: 1.6 },
  bigbomb: { k: 'circle', range: 12, r: 4 }, sticky: { k: 'circle', range: 11, r: 4.5 }, barrage: { k: 'line', len: 12, w: 3.5 }, aegis: { k: 'self', r: 12 }, shieldslam: { k: 'self', r: 4.2 }, rush: { k: 'line', len: 90, w: 3.4 },
  pierce: { k: 'line', len: 26, w: 0.9 }, rootbolt: { k: 'line', len: 25, w: 0.9 }, rapidfire: { k: 'line', len: 46, w: 0.7 }, bigshot: { k: 'line', len: 34, w: 2 }, axeswing: { k: 'fan', range: 4.4, arc: 1.2 }, morale: { k: 'self', r: 10 }, lunge: { k: 'line', len: 7, w: 1.6 }, spearthrow: { k: 'line', len: 27, w: 1.1 }, sweep: { k: 'self', r: 3.9 }, lullaby: { k: 'self', r: 7 }, march: { k: 'self', r: 9 }, chorus: { k: 'self', r: 8 }, snipe: { k: 'line', len: 40, w: 1 }, fan: { k: 'line', len: 13, w: 5 },
  quake: { k: 'line', len: 11, w: 2.4 }, dash: { k: 'line', len: 10, w: 1.6 }, shieldbash: { k: 'line', len: 4, w: 1.8 }, flurry: { k: 'line', len: 5, w: 1.6 }, leap: { k: 'line', len: 9, w: 2 }, backstep: { k: 'line', len: 6, w: 1.4, rev: 1 }, wall: { k: 'wall' },
  chainpull: { k: 'line', len: 10, w: 2.4 }, maceslam: { k: 'circle', range: 2.2, fix: 2.2, r: 3.2 }, maceswirl: { k: 'self', r: 4.6 },
  whirl: { k: 'self', r: 3.4 }, bonestorm: { k: 'self', r: 3.6 }, bastion: { k: 'self', r: 4.5 }, vow: { k: 'self', r: 6 }, scatter: { k: 'self', r: 3 }, execute: { k: 'self', r: 13 }, blink: { k: 'self', r: 10 }
};
const SELFP = { k: 'self', r: 1.5 };
// 모든 기본 공격과 기술은 누르고 있으면 민트색으로 보이고 떼면 나가요 (궁수 모아 쏘기만 원래대로 누르고 있다가 떼요)
const relBasic = role => !TOUCH && role !== 'archer' && !!ROLES[role];
// 기사는 두 번 베면 다음 한 번이 강타예요 (0.65초 안에 이어 눌러야 해요). 그때는 내 둘레에 내려찍는 범위로 미리보기가 바뀌어요
function heavyNext(p) { const now = S.snap ? S.snap.t * 1000 : 0; if (p.aN !== S.kcN) { S.kcN = p.aN; if (p.ak === 'atk') { S.kcC = p.ac; S.kcT = now; } else if (p.ak === 'hv') S.kcC = -1; } return p.role === 'knight' && S.kcC === 1 && now - S.kcT < 650; }
function basicSpec(role, p) { const A = ROLES[role].atk; if (p && heavyNext(p)) return { k: 'self', r: 3.2 }; return A.kind === 'melee' ? (A.w ? { k: 'line', off: 0, len: A.range, w: A.w * 2 } : { k: 'fan', range: A.range + 0.3, arc: A.arc }) : BASEP[A.kind] || null; }
function skillSpec(role, key) { const R = ROLES[role]; const s = R && R.skills['qer'.indexOf(key)]; return s ? SKP[s.id] || SELFP : null; }
function aimedSkill(key) { const m = inGame() && S.scr === '' && !TOUCH ? myP() : null; return !!(m && !m.dn && !m.dd && skillSpec(m.role, key)); }
function aimTick(p, pos, inp) {
  let sp = null;
  if (S.scr === '' && !p.dn && !p.dd) {
    if (S.aimK) sp = skillSpec(p.role, S.aimK);
    else if (TOUCH ? touch.drag && touch.drag.k === 'atk' : mouse.down) sp = basicSpec(p.role, p);
  }
  if (S.aimK && !sp) S.aimK = null;
  view.setAim(sp, pos.x, pos.z, inp.aim == null ? p.a : inp.aim, inp.ax, inp.az);
}
function gatherInput(p) {
  const inp = {};
  let mx = 0, mz = 0;
  const mvm = SAVE.set.mv, wasd = mvm === 'wasd', arr = mvm !== 'click';
  if (keyDown(...(wasd ? ['w', 'ㅈ'] : []), ...(arr ? ['arrowup'] : []))) mz -= 1; if (keyDown(...(wasd ? ['s', 'ㄴ'] : []), ...(arr ? ['arrowdown'] : []))) mz += 1; if (keyDown(...(wasd ? ['a', 'ㅁ'] : []), ...(arr ? ['arrowleft'] : []))) mx -= 1; if (keyDown(...(wasd ? ['d', 'ㅇ'] : []), ...(arr ? ['arrowright'] : []))) mx += 1;
  if (mvm === 'click') {   // 누른 곳(PC는 우클릭, 모바일은 터치)으로 걸어가요
    if (p.dn || p.dd) S.ck = null;
    if (S.ck) { const q0 = S.local && S.net === 'guest' ? S.local : p, dx = S.ck.x - q0.x, dz = S.ck.z - q0.z, d = Math.hypot(dx, dz); if (d < 0.5 && !S.ckDown) S.ck = null; else if (d >= 0.5) { mx = dx / d; mz = dz / d; } }
  }
  if (touch.jid != null && mvm !== 'click') { mx = touch.jx; mz = touch.jz; }
  inp.mx = mx; inp.mz = mz;
  const pos = S.local && S.net === 'guest' ? S.local : p;
  if (TOUCH) {
    const f = nearestFoe(pos, 14);
    if (f) { inp.aim = Math.atan2(f.z - pos.z, f.x - pos.x); inp.ax = f.x; inp.az = f.z; }
    else if (Math.hypot(mx, mz) > 0.2) inp.aim = Math.atan2(mz, mx);
    if (touch.jid != null && Math.hypot(mx, mz) > 0.2) { const ml = Math.hypot(mx, mz); inp.aim = Math.atan2(mz, mx); inp.ax = pos.x + mx / ml * 8; inp.az = pos.z + mz / ml * 8; }   // 조이스틱을 움직이는 동안은 가는 방향을 봐요
    const dg = touch.drag;   // 버튼을 끈 방향으로 조준해요 (조금만 움직이면 가까운 상대에게 자동 조준)
    if (dg && Math.hypot(dg.cx - dg.ox, dg.cy - dg.oy) > 14) { try { const g0 = view.groundAt(dg.ox, dg.oy), g1 = view.groundAt(dg.cx, dg.cy), ddx = g1.x - g0.x, ddz = g1.z - g0.z; inp.aim = Math.atan2(ddz, ddx); inp.ax = pos.x + ddx * 1.6; inp.az = pos.z + ddz * 1.6; } catch (e) { } }
    if (dg && dg.ended) { touch.drag = null; S.aimK = null; }
    inp.atk = false; inp.f = touch.f;
  } else {
    const g = view.groundAt(mouse.x, mouse.y); inp.aim = Math.atan2(g.z - pos.z, g.x - pos.x); inp.ax = g.x; inp.az = g.z;
    inp.atk = relBasic(p.role) ? false : mouse.down; inp.f = keyDown('f', 'ㄹ');
  }
  inp.rsp = S.rspSel | 0; inp.q = once.q; inp.e = once.e; inp.r = once.r; inp.roll = once.roll; if (once.skip) S.voted = true; inp.skip = once.skip; inp.atkR = once.atkR; inp.rcl = once.rcl; once.q = once.e = once.r = once.roll = once.skip = once.atkR = once.rcl = 0;
  aimTick(p, pos, inp);
  return inp;
}

/* 게스트: 내 캐릭터는 내 화면에서 바로 움직여요 */
// 손님 화면 이동도 방장과 같은 속도 규칙을 써요: 근접 직업 보너스, 음유시인 가락, 느려짐(상태에 실린 배수)
function bardBy(p) { const L = S.local || p; return S.snap.pl.some(q => q.role === 'bard' && !q.dn && !q.dd && (q.id === p.id || q.tm === p.tm) && Math.hypot((q.id === p.id ? L.x : q.x) - L.x, (q.id === p.id ? L.z : q.z) - L.z) < 7); }
function localMove(p, inp, dt) {
  const L = S.local; const R = ROLES[p.role];
  if (p.dn || p.dd || S.snap.ph === 'intro' || S.snap.ph === 'wipe' || S.snap.ph === 'won') { L.x = p.x; L.z = p.z; L.roll = 0; return; }
  if (p.rct > 0 || p.rsh || Math.hypot(L.x - p.x, L.z - p.z) > 5) { L.x = p.x; L.z = p.z; }
  if (p.rct > 0 || p.rsh) { L.roll = 0; return; }
  const ox = L.x, oz = L.z;
  L.rollCd = Math.max(0, (L.rollCd || 0) - dt);
  let mx = inp.mx, mz = inp.mz; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  // 기사 강타: 방장이 강타를 알려 오면 내 화면에서도 공중에 있는 동안 제자리에 멈춰요
  if (p.aN !== L.aN) { if (L.aN != null && p.ak === 'hv') L.lp = HV_DELAY; L.aN = p.aN; }
  if (L.lp > 0) { L.lp -= dt; return; }
  const fl = S.snap.w.fl && S.snap.w.fl[2] === p.id;
  if (inp.roll && !fl && L.rollCd <= 0 && !(L.roll > 0)) { L.roll = 0.35; L.rollCd = 1.2 * ((p.b || []).indexOf('roll') >= 0 ? 0.6 : 1); const ra = ml > 0.1 ? Math.atan2(mz, mx) : p.a; L.rdx = Math.cos(ra); L.rdz = Math.sin(ra); }
  if (L.roll > 0) { L.roll -= dt; L.x += L.rdx * 15 * dt; L.z += L.rdz * 15 * dt; }
  else { const sp = R.speed * (S.snap.pv && R.atk.kind === 'melee' ? 1.06 : 1) * (bardBy(p) ? 1.1 : 1) * (p.sw || 1) * ((p.b || []).indexOf('feet') >= 0 ? 1.12 : 1) * (p.ra ? 1.3 : 1) * (p.mr ? 1.5 : 1) * (p.cb ? 1.2 : 1) * (p.bk ? 0.8 : 1) * (fl ? 0.7 : 1) * (p.cl ? 0.6 : 1) * (p.em ? 0.75 : 1) * (p.cy ? 1.15 : 1) * (p.stl ? 1.25 : 1) * (p.sp ? 0.25 : 1) * (p.bs ? 0.6 : 1); L.x += mx * sp * dt; L.z += mz * sp * dt; }
  if (L.kvx || L.kvz) { L.x += L.kvx * dt; L.z += L.kvz * dt; const dk = Math.pow(0.02, dt); L.kvx *= dk; L.kvz *= dk; if (Math.hypot(L.kvx, L.kvz) < 0.5) L.kvx = L.kvz = 0; }   // 밀치기 속도는 빠르게 줄어요
  mapCollide(L, 0.6);
  { const ws = (S.snap.zn || []).filter(z => z.k === 'wall' || z.k === 'cover'); if (ws.length && p.tm != null) wallClamp(ws, p.tm, ox, oz, L); }
  if (!liftOk(ox, oz, L.x, L.z)) { L.x = ox; L.z = oz; }
}

$('introSkip').addEventListener('click', () => { SFX.unlock(); SFX.play('click'); once.skip = 1; });
/* ---------- 축복 고르기 ---------- */
function paintBless() {
  const opts = S.snap && S.snap.bless && S.snap.bless[S.me];
  const key = opts ? opts.join(',') : '';
  if (key === S.lastBless) return; S.lastBless = key;
  const el = $('bless'); if (!opts) { el.classList.remove('on'); return; }
  const box = $('blessCards'); box.innerHTML = '';
  opts.forEach((id, i) => { const B = BLESSINGS.find(b => b.id === id); const d = document.createElement('div'); d.className = 'card'; d.innerHTML = `<b>${B.name}</b><span>${B.desc}</span><em>${i + 1}</em>`; d.onclick = () => pickBlessIdx(i); box.appendChild(d); });
  el.classList.add('on');
}
function pickBlessIdx(i) {
  const opts = S.snap && S.snap.bless && S.snap.bless[S.me]; if (!opts || !opts[i]) return;
  SFX.play('bless');
  if (S.G) bless(S.G, S.me, opts[i]); else send({ t: 'b', id: opts[i] });
  S.snap.bless[S.me] = null; S.lastBless = null; paintBless();
}

/* ---------- 이벤트 → 효과 ---------- */
// 기술마다 번쩍임, 바닥 문양, 충격파 같은 연출을 붙여요
function skillFx(e) {
  const c = Math.cos(e.a || 0), s = Math.sin(e.a || 0), mine = e.id === S.me;
  if (mine && ['block', 'pierce', 'ward', 'rain', 'heal'].includes(e.s)) view.shake = Math.max(view.shake, 0.35);
  { const sp = S.G && S.G.players.find(q => q.id === e.id), rc = sp && ROLES[sp.role] ? parseInt(ROLES[sp.role].color.slice(1), 16) : 0;   // 스킬을 쓰는 순간 직업 색 오라가 번쩍해요
    if (rc) { view.ring(e.x, e.z, 2.6, rc, 0.45); view.shock(e.x, e.z, 3, rc, 0.35); view.column(e.x, e.z, rc, 0.4); view.flash(e.x, e.z, rc, 60); } }
  switch (e.s) {
    case 'block': view.dome(e.x + c * 0.6, e.z + s * 0.6, 1.9, 0xffe08a, 1.2); view.burst(e.x + c, 1.6, e.z + s, 0xffe08a, 10, 5, 0.35, 0.1); view.flash(e.x, e.z, 0xffe08a, 70); SFX.play('clang'); break;
    case 'rapidfx': { const col = 0xffc060; view.burst(e.x + c * 2.2, 1.9, e.z + s * 2.2, col, 10, 6, 0.3, 0.1); view.flash(e.x + c * 2.2, e.z + s * 2.2, col, 90); for (const o of [-0.05, 0, 0.05]) view.streak(e.x, e.z, e.a + o, 40, col, 0.25, 0.3); SFX.play('slam'); break; }
    case 'coverfx': { const col = 0xd8c090; view.burst(e.x, 0.4, e.z, 0xbcae94, 18, 5, 0.6, 0.16); view.ring(e.x, e.z, 4.5, col, 0.5); view.shock(e.x, e.z, 5, col, 0.4); if (e.id === S.me) view.shake = Math.max(view.shake, 0.5); SFX.play('clang'); break; }
    case 'moralefx': { const col = 0xffd36b, rr = e.r || 10; view.ring(e.x, e.z, rr, col, 0.9); view.shock(e.x, e.z, rr, col, 0.6); view.rise(e.x, e.z, col, 22, rr * 0.6, 1.2, 6); view.column(e.x, e.z, col, 0.8); view.flash(e.x, e.z, col, 90); if (mine) view.shake = Math.max(view.shake, 0.3); SFX.play('bless'); break; }   // 웰링턴 사기 고양
    case 'holdfx': case 'seizefx': { const col = e.s === 'holdfx' ? 0xffd23a : 0x9a3aff, fx = e.fx != null ? e.fx : e.x, fz = e.fz != null ? e.fz : e.z; view.column(fx, fz, col, 1.4); view.ring(fx, fz, 6.5, col, 0.9); view.shock(fx, fz, 7, col, 0.6); view.rise(fx, fz, col, 26, 4, 1.4, 8); view.flash(fx, fz, col, 120); view.streak(e.x, e.z, e.a, Math.hypot(fx - e.x, fz - e.z), col, 0.4, 0.5); SFX.play('clear'); break; }   // 깃발 위에 황금(고정)·보라(점령) 깃발
    case 'necrofx': {   // 네트로멘서 R: 초록 죽음의 파동이 넓은 원으로 퍼져요
      const col = 0x6aff8a; view.shock(e.x, e.z, e.r + 1, col, 0.7); view.ring(e.x, e.z, e.r, col, 1.0); view.ring(e.x, e.z, e.r * 0.55, 0xb8ffc8, 0.8); view.column(e.x, e.z, col, 1.0); view.rise(e.x, e.z, 0xb8ffc8, 28, e.r * 0.8, 1, 6); view.burst(e.x, 0.8, e.z, col, 26, 7, 0.7, 0.14); view.flash(e.x, e.z, col, 140);
      if (e.id === S.me) view.shake = Math.max(view.shake, 0.7); SFX.play('slam'); break; }
    case 'summonfx': {   // 네트로멘서 소환: 땅이 갈라지며 초록 불꽃과 뼛조각이 솟아요
      const col = 0x6aff8a; view.ring(e.x, e.z, 1.8, col, 0.8); view.column(e.x, e.z, col, 0.8); view.rise(e.x, e.z, 0xb8ffc8, 14, 1.2, 0.9, 5); view.burst(e.x, 0.3, e.z, 0xd8d0bc, 8, 4, 0.6, 0.12); view.flash(e.x, e.z, col, 80); SFX.play('spawn'); break; }
    case 'swapfx': {   // 자리 바꿈: 두 자리에서 보랏빛이 번쩍이고 서로를 잇는 줄이 그어져요 (n 1 = 궁정 전환, 더 크게)
      const col = 0xb070ff, a2 = Math.atan2(e.tz - e.z, e.tx - e.x), dd = Math.hypot(e.tx - e.x, e.tz - e.z), big = e.n === 1;
      for (const [x, z] of [[e.x, e.z], [e.tx, e.tz]]) { view.column(x, z, col, big ? 1.1 : 0.8); view.ring(x, z, big ? 4 : 2.6, col, 0.6); view.rise(x, z, 0xe0c8ff, big ? 20 : 12, 1.4, 0.8, 6); view.flash(x, z, col, big ? 130 : 90); }
      view.streak(e.x, e.z, a2, dd, col, 0.35, 0.5); if (big) view.shock(e.tx, e.tz, 6, col, 0.5);
      if (mine && big) view.shake = Math.max(view.shake, 0.6); SFX.play('orb'); break; }
    case 'dash': view.streak(e.x, e.z, e.a, 6, 0xcfe0ff, 0.4, 1.2); view.burst(e.x, 0.4, e.z, 0xbcae94, 16, 5, 0.6, 0.16); view.shock(e.x + c * 6, e.z + s * 6, 2.4, 0xcfe0ff, 0.35); view.flash(e.x + c * 4, e.z + s * 4, 0xcfe0ff, 90); if (mine) view.shake = Math.max(view.shake, 0.75); SFX.play('roll'); break;
    case 'pierce': view.streak(e.x, e.z, e.a, 18, 0xffe08a, 0.3, 0.35); view.burst(e.x + c, 1.6, e.z + s, 0xffe08a, 12, 6, 0.4, 0.12); view.flash(e.x, e.z, 0xffe08a, 80); break;
    case 'rain': view.rune(e.x, e.z, 1.2, 0xffd36b, 0.5, 5); view.rise(e.x, e.z, 0xffd36b, 8, 0.8, 0.5, 9); break;
    case 'heal': view.rune(e.x, e.z, 4.5, 0x9af0a8, 0.9, 1.5); view.rise(e.x, e.z, 0x9af0a8, 12, 4, 1, 4); view.column(e.x, e.z, 0x9af0a8, 0.5); view.flash(e.x, e.z, 0x9af0a8, 45); break;
    case 'ward': view.rune(e.x, e.z, 5, 0x9af0e0, 0.9, -1.5); view.flash(e.x, e.z, 0x9af0e0, 40); break;
    case 'potion': view.burst(e.x + c, 1.8, e.z + s, 0xd0543a, 6, 3, 0.3, 0.1); break;
    case 'whirl': view.shock(e.x, e.z, 4.4, 0xffd0a0, 0.45); view.ring(e.x, e.z, 3.4, 0xffd0a0, 0.5); view.burst(e.x, 1.2, e.z, 0xffd0a0, 18, 7, 0.5, 0.12); view.flash(e.x, e.z, 0xffd0a0, 90); if (mine) view.shake = Math.max(view.shake, 0.6); break;
    case 'leap': view.streak(e.x, e.z, e.a, 7, 0xffd0a0, 0.45, 1.4); view.burst(e.x, 0.4, e.z, 0xbcae94, 14, 5, 0.6, 0.16); SFX.play('roll'); break;
    case 'bloodlust': view.shock(e.x, e.z, 6, 0xd03030, 0.6); view.rise(e.x, e.z, 0xe04040, 22, 2, 1.2, 7); view.rune(e.x, e.z, 2.6, 0xd03030, 1.0, 3); view.flash(e.x, e.z, 0xd03030, 110); if (mine) view.shake = Math.max(view.shake, 0.6); SFX.play('roar'); break;
    case 'flurry': view.streak(e.x, e.z, e.a, 3.4, 0xffe0c0, 0.25, 0.6); view.streak(e.x, e.z + 0.5, e.a, 3.4, 0xffe0c0, 0.3, 0.6); view.burst(e.x + c * 2.4, 1.4, e.z + s * 2.4, 0xffe0c0, 12, 7, 0.35, 0.1); SFX.play('swing'); break;
    case 'blink': view.burst(e.x, 1.2, e.z, 0xb06aff, 20, 6, 0.5, 0.14); view.shock(e.x, e.z, 3, 0xb06aff, 0.4); view.flash(e.x, e.z, 0xb06aff, 100); if (mine) view.shake = Math.max(view.shake, 0.5); SFX.play('parry'); break;
    case 'scatter': view.streak(e.x, e.z, e.a + Math.PI, 5, 0xe8e0c8, 0.35, 1.0); view.burst(e.x, 1.2, e.z, 0xe8e0c8, 18, 7, 0.5, 0.14); SFX.play('roll'); break;
    case 'fan': view.burst(e.x + c, 1.4, e.z + s, 0xe8e0c8, 8, 5, 0.3, 0.1); SFX.play('swing'); break;
    case 'bonestorm': view.shock(e.x, e.z, 5, 0xe8e0c8, 0.5); view.ring(e.x, e.z, 3.2, 0xe8e0c8, 0.5); view.rise(e.x, e.z, 0xe8e0c8, 14, 1.5, 0.8, 7); if (mine) view.shake = Math.max(view.shake, 0.5); SFX.play('roar'); break;
    case 'bashfx': view.arc(e.x, e.z, e.a, 3.2, 0xffe08a); view.shock(e.x + c * 2, e.z + s * 2, 3.6, 0xffe08a, 0.4); view.burst(e.x + c * 2, 1.4, e.z + s * 2, 0xfff0c0, 18, 8, 0.35, 0.12); view.ring(e.x + c * 2.4, e.z + s * 2.4, 1.8, 0xffe08a, 0.4); view.flash(e.x + c * 2, e.z + s * 2, 0xffe08a, 130); if (mine) view.shake = Math.max(view.shake, 0.8); SFX.play('clang'); break;
    case 'leapland': view.shock(e.x, e.z, 7, 0xffd0a0, 0.55); view.ring(e.x, e.z, 3.4, 0xffd0a0, 0.5); view.burst(e.x, 0.4, e.z, 0xbcae94, 26, 9, 0.7, 0.18); view.rise(e.x, e.z, 0xe0c090, 14, 3, 0.8, 6); view.flash(e.x, e.z, 0xffd0a0, 120); if (mine) view.shake = Math.max(view.shake, 1.0); SFX.play('slam'); break;
    case 'bloodfx': view.shock(e.x, e.z, 7, 0xd03030, 0.6); view.ring(e.x, e.z, 2.4, 0xd03030, 0.7); view.rune(e.x, e.z, 2.6, 0xd03030, 1.0, 4); view.rise(e.x, e.z, 0xe04040, 30, 2, 1.4, 8); view.column(e.x, e.z, 0xd03030, 0.7); view.flash(e.x, e.z, 0xd03030, 140); if (mine) view.shake = Math.max(view.shake, 0.7); SFX.play('roar'); break;
    case 'quakeline': for (let i = 1; i <= 6; i++) setTimeout(() => { const x = e.x + c * i * 1.8, z = e.z + s * i * 1.8; view.shock(x, z, 3.6, 0xffb060, 0.45); view.burst(x, 0.4, z, 0xbcae94, 12, 7, 0.6, 0.16); view.rise(x, z, 0xff9a40, 6, 1.2, 0.7, 6); if (i % 2) view.column(x, z, 0xff9a40, 0.5); if (mine && i < 4) view.shake = Math.max(view.shake, 0.8); }, i * 55); view.flash(e.x + c * 6, e.z + s * 6, 0xffb060, 140); SFX.play('slam'); break;
    case 'flurryfx': view.burst(e.x + c * 2, 1.4, e.z + s * 2, 0xffe0c0, 10, 7, 0.3, 0.1); view.flash(e.x + c * 2, e.z + s * 2, 0xffe0c0, 90); break;
    case 'chainfx': { const L = e.l || 10; view.streak(e.x + c * 0.8, e.z + s * 0.8, e.a, L - 0.6, 0xc8ccd4, 0.4, 0.8); view.streak(e.x + c * 0.8, e.z + s * 0.8, e.a, (L - 0.6) * 0.8, 0xffffff, 0.3, 0.35); view.burst(e.x + c * L, 1.3, e.z + s * L, 0xd8dce4, e.n ? 16 : 6, 7, 0.35, 0.1); if (e.n) { view.shock(e.x + c * L, e.z + s * L, 3, 0xd8dce4, 0.35); view.flash(e.x + c * L, e.z + s * L, 0xd8dce4, 90); } SFX.play(e.n ? 'clang' : 'swing'); break; }   // 사슬 당기기: 사슬이 쭉 뻗어요 (맞으면 불꽃)
    case 'slamfx': if (((S.snap && S.snap.pl.find(q => q.id === e.id)) || {}).role === 'telaris') { view.shock(e.x, e.z, 4.2, 0xffd36b, 0.5); view.shock(e.x, e.z, 2.4, 0xfff0c0, 0.35); view.burst(e.x, 0.8, e.z, 0xd8c8a8, 30, 8, 0.5, 0.16); view.flash(e.x, e.z, 0xfff0c0, 120); if (mine) view.shake = Math.max(view.shake, 0.9); SFX.play('slam'); break; }   // 텔라리스 방패 내려찍기 (같은 이름을 쓰는 철퇴 내려치기에 가려져 있었어요)
      view.shock(e.x, e.z, 7, 0xd8c8a8, 0.55); view.ring(e.x, e.z, 3.2, 0xffd0a0, 0.5); view.burst(e.x, 0.4, e.z, 0xbcae94, 28, 9, 0.7, 0.18); view.rise(e.x, e.z, 0xe0c090, 14, 3, 0.8, 6); view.flash(e.x, e.z, 0xffd0a0, 120); if (S.snap && Math.hypot((view.entPos('p' + S.me) || { x: 1e9, z: 1e9 }).x - e.x, (view.entPos('p' + S.me) || { x: 1e9, z: 1e9 }).z - e.z) < 6) view.shake = Math.max(view.shake, 0.9); SFX.play('slam'); break;   // 철퇴 내려치기: 땅에 쾅
    case 'maceswirlfx': view.arc(e.x, e.z, (e.a || 0) + (e.n || 0) * 2.3, 4.2, 0xc8ccd4); view.ring(e.x, e.z, 4.6, 0xc8ccd4, 0.35); view.shock(e.x, e.z, 5, 0xd8dce4, 0.3); view.burst(e.x, 1.3, e.z, 0xd8dce4, 12, 8, 0.4, 0.12); SFX.play('swing'); break;   // 회오리 철퇴: 도는 동안 0.5초마다 둘레를 쓸어요
    case 'stabfx': { const o = (e.n % 2 ? 1 : -1) * 0.5, aa = e.a + (e.n % 2 ? 0.25 : -0.25); view.streak(e.x, e.z + o * 0.4, aa, 3.6, e.n % 2 ? 0xffe0c0 : 0xfff6e0, 0.2, 0.5); view.arc(e.x, e.z, aa, 3.0, 0xfff0d8); view.burst(e.x + c * 2.6, 1.4, e.z + s * 2.6, 0xffe0c0, 6, 6, 0.25, 0.09); SFX.play('swing'); break; }
    case 'blinkend': view.column(e.x, e.z, 0xb06aff, 0.55); view.burst(e.x, 1.2, e.z, 0xb06aff, 22, 7, 0.5, 0.14); view.shock(e.x, e.z, 3.4, 0xb06aff, 0.4); view.arc(e.x, e.z, e.a, 3.2, 0xe0c0ff); view.flash(e.x, e.z, 0xb06aff, 130); SFX.play('swing'); break;
    case 'scatterfx': view.burst(e.x, 1.2, e.z, 0xe8e0c8, 30, 10, 0.6, 0.14); view.shock(e.x, e.z, 5, 0xe8e0c8, 0.45); view.ring(e.x, e.z, 2.6, 0xe8e0c8, 0.5); view.rise(e.x, e.z, 0xcfc8b0, 16, 2, 0.9, 7); view.streak(e.x, e.z, e.a + Math.PI, 6, 0xe8e0c8, 0.35, 1.0); SFX.play('roll'); break;
    case 'stormfx': view.arc(e.x, e.z, (e.a || 0) + (e.n || 0) * 2.1, 3.2, e.role === 'mamluk' ? 0xffd0a0 : 0xe8e0c8); view.ring(e.x, e.z, 3.2, 0xe8e0c8, 0.35); view.burst(e.x, 1.4, e.z, 0xe8e0c8, 10, 8, 0.4, 0.12); SFX.play('swing'); break;
    case 'frostfx': view.shock(e.x, e.z, 7, 0x9ad8ff, 0.55); view.ring(e.x, e.z, 3.4, 0xc8ecff, 0.7); view.rune(e.x, e.z, 3.4, 0x9ad8ff, 1.2, 2); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, r = 1 + (i % 2) * 1.5; view.column(e.x + Math.cos(a) * r, e.z + Math.sin(a) * r, 0xc8ecff, 0.7); } view.burst(e.x, 0.8, e.z, 0xc8ecff, 28, 8, 0.7, 0.14); view.rise(e.x, e.z, 0x9ad8ff, 18, 3, 1, 5); view.flash(e.x, e.z, 0x9ad8ff, 140); if (mine) view.shake = Math.max(view.shake, 0.5); SFX.play('clang'); break;
    case 'quake': view.shock(e.x, e.z, 8, 0xffb060, 0.6); view.ring(e.x, e.z, 4.4, 0xffb060, 0.6); view.burst(e.x, 0.4, e.z, 0xbcae94, 26, 9, 0.7, 0.18); view.flash(e.x, e.z, 0xffb060, 120); if (mine) view.shake = Math.max(view.shake, 1.0); break;
    case 'smite': case 'curse': view.rune(e.x + c * 2, e.z + s * 2, 1.4, e.s === 'smite' ? 0xfff0b0 : 0xb06aff, 0.6, 3); view.rise(e.x, e.z, e.s === 'smite' ? 0xfff0b0 : 0xb06aff, 8, 1, 0.6, 6); break;
    case 'wallfx': view.shock(e.x, e.z, 5, 0xc8b890, 0.45); view.burst(e.x, 0.3, e.z, 0xbcae94, 28, 8, 0.7, 0.18); view.rise(e.x, e.z, 0xe0d0a0, 12, 2.4, 0.9, 6); view.flash(e.x, e.z, 0xffe08a, 100); if (mine) view.shake = Math.max(view.shake, 0.7); SFX.play('slam'); break;
    case 'aegisfx': view.ring(e.x, e.z, 2.2, 0x6af0d0, 0.9); view.column(e.x, e.z, 0x6af0d0, 0.8); view.rise(e.x, e.z, 0xb8fff0, 12, 1.4, 0.9, 6); view.flash(e.x, e.z, 0x6af0d0, 90); SFX.play('bless'); break;
    case 'rush': view.streak(e.x, e.z, e.a, 10, 0x6af0d0, 0.5, 2); view.burst(e.x, 0.4, e.z, 0xbcae94, 16, 5, 0.6, 0.16); SFX.play('roll'); break;
    case 'rushhit': view.burst(e.x, 1.2, e.z, 0xfff0c0, 44, 12, 0.6, 0.16); view.burst(e.x, 0.8, e.z, 0x6af0d0, 28, 9, 0.7, 0.2); view.shock(e.x, e.z, 4, 0x6af0d0, 0.45); view.shock(e.x, e.z, 8, 0xfff0c0, 0.6); view.flash(e.x, e.z, 0xffffff, 170); view.shake = Math.max(view.shake, 1.3); SFX.play('slam'); SFX.play('clang'); break;
    case 'rushbump': view.burst(e.x + Math.cos(e.a) * 1.2, 1, e.z + Math.sin(e.a) * 1.2, 0xd8c8a8, 20, 7, 0.5, 0.14); view.shock(e.x, e.z, 3, 0xd8c8a8, 0.4); view.shake = Math.max(view.shake, 0.6); SFX.play('clang'); break;
    case 'vowfx': view.ring(e.x, e.z, 2.6, 0xffe08a, 0.9); view.rune(e.x, e.z, 2.2, 0xffd36b, 1.0, 3); view.column(e.x, e.z, 0xffe08a, 0.8); view.rise(e.x, e.z, 0xffe08a, 14, 2, 1.0, 6); SFX.play('clear'); break;
    case 'bastfx': view.shock(e.x, e.z, 8, 0xc8d8f0, 0.6); view.ring(e.x, e.z, 4.5, 0xc8d8f0, 0.8); view.rune(e.x, e.z, 3.2, 0xffe08a, 1.2, -3); view.burst(e.x, 1.2, e.z, 0xe8e0c8, 24, 8, 0.6, 0.14); view.flash(e.x, e.z, 0xc8d8f0, 130); if (mine) view.shake = Math.max(view.shake, 0.8); SFX.play('clang'); break;
    case 'vanishfx': view.burst(e.x, 1.2, e.z, 0x6a8a98, 30, 5, 0.9, 0.2); view.ring(e.x, e.z, 2.2, 0x6a8a98, 0.6); view.rise(e.x, e.z, 0x4a6a78, 16, 2, 1.0, 5); SFX.play('parry'); break;
    case 'unvanish': view.burst(e.x, 1.2, e.z, 0x6a8a98, 12, 4, 0.5, 0.14); break;
    case 'venomfx': view.rune(e.x, e.z, 1.8, 0x7ae070, 0.8, 4); view.rise(e.x, e.z, 0x7ae070, 14, 1.6, 0.9, 6); view.burst(e.x, 1.4, e.z, 0x7ae070, 12, 4, 0.5, 0.12); break;
    case 'execfx': view.column(e.x, e.z, 0xff4a5a, 0.6); view.burst(e.x, 1.2, e.z, 0xff4a5a, e.n ? 34 : 20, 8, 0.5, 0.14); view.shock(e.x, e.z, e.n ? 6 : 3.4, 0xff4a5a, 0.45); view.arc(e.x, e.z, e.a, 3.0, 0xffd0d0); view.flash(e.x, e.z, 0xff4a5a, e.n ? 170 : 110); if (e.n) { num(e.x, e.z, T('처형!'), '#ff6a6a', 1.5, 4.2); if (mine) view.shake = Math.max(view.shake, 0.9); } SFX.play('swing'); break;
    case 'backfx': view.streak(e.x, e.z, e.a + Math.PI, 6, 0xe8d8b0, 0.3, 0.9); view.burst(e.x, 0.4, e.z, 0xbcae94, 12, 5, 0.5, 0.14); SFX.play('roll'); break;
    case 'snipecharge': view.ring(e.x, e.z, 1.6, 0xff6a4a, 1.1); view.rise(e.x, e.z, 0xff6a4a, 10, 1.4, 1.1, 5); SFX.play('clang'); break;
    case 'snipefx': view.streak(e.x, e.z, e.a, 40, 0xffd0a0, 0.35, 1.2); view.flash(e.x + c * 2, e.z + s * 2, 0xffd0a0, 140); view.burst(e.x + c * 1.5, 1.4, e.z + s * 1.5, 0xffd0a0, 14, 9, 0.35, 0.1); if (mine) view.shake = Math.max(view.shake, 0.8); SFX.play('arrow'); break;
  }
}
const COL = { chainer: 0xc8ccd4, wellington: 0xffd36b, streltsy: 0xffc060, necro: 0x6aff8a, knight: 0xcfe0ff, viking: 0xffb060, mamluk: 0xffd0a0, skeleton: 0xe8e0c8 };
// 직업마다 다르게 쓰러져요: 무거운 직업은 땅이 울리고, 마법 직업은 영혼이 떠오르고, 날랜 직업은 연기로 사라져요
const DEATHFX = { knight: ['heavy', 0xc8d0dc], warden: ['heavy', 0x9a8f78], telaris: ['heavy', 0x2fa58f], viking: ['heavy', 0xe0803a], spearman: ['heavy', 0x9ab0c8], chainer: ['heavy', 0xb4bac2], priest: ['soul', 0xfff0b0], witch: ['soul', 0xb06aff], bard: ['soul', 0xff7aa0], court: ['soul', 0x9a6ad8], necro: ['bones', 0x7ad07a], assassin: ['smoke', 0x6a8a96], mamluk: ['smoke', 0xe0a050], archer: ['arrows', 0x8ac860], crossbow: ['arrows', 0xc8a060], bomber: ['boom', 0xff7a3a], skeleton: ['bones', 0xe8e0c8] };
function deathFx(role, x, z) {
  const d = DEATHFX[role]; if (!d) return; const [k, c] = d;
  if (k === 'heavy') { view.shock(x, z, 4.4, c, 0.5); view.burst(x, 0.4, z, c, 14, 6, 0.4, 0.12); view.shake = Math.max(view.shake, 0.8); SFX.play('clang'); }
  else if (k === 'soul') { view.rise(x, z, c, 18, 3.2, 1.8, 6); view.column(x, z, c, 1.6); }
  else if (k === 'smoke') { view.burst(x, 1.0, z, c, 26, 3, 0.9, 0.2); view.flash(x, z, c, 90); }
  else if (k === 'arrows') { for (let i = 0; i < 6; i++) view.streak(x, z, i * 1.05, 3.4, c, 0.35, 0.3); }
  else if (k === 'boom') { view.burst(x, 1.0, z, c, 30, 9, 0.5, 0.16); view.shock(x, z, 5.6, c, 0.45); view.flash(x, z, c, 170); view.shake = Math.max(view.shake, 0.9); SFX.play('slam'); }
  else view.burst(x, 0.6, z, c, 22, 5, 0.8, 0.12);
}
function onEvent(e) {
  const me = S.me;
  switch (e.k) {
    case 'swing': if (e.role === 'spearman' && !e.n) { const c = Math.cos(e.a), s = Math.sin(e.a); view.streak(e.x + c * 0.8, e.z + s * 0.8, e.a, 3.6, 0xe8f0ff, 0.12, 0.35); view.burst(e.x + c * 3.6, 1.2, e.z + s * 3.6, 0xe8f0ff, 5, 6, 0.2, 0.08); SFX.play('swing'); break; }
      if (e.role === 'chainer') { const c = Math.cos(e.a), s = Math.sin(e.a); setTimeout(() => { view.streak(e.x + c * 0.8, e.z + s * 0.8, e.a, e.r - 0.6, 0xc8ccd4, 0.22, 0.7); view.burst(e.x + c * e.r, 1.3, e.z + s * e.r, 0xd8dce4, 6, 6, 0.25, 0.09); }, 90); SFX.play('swing'); break; }   // 철퇴 던지기: 사슬이 앞으로 쭉 뻗었다 돌아와요
      if (e.role === 'necro') { const c = Math.cos(e.a), s = Math.sin(e.a); const w = e.w || 5; view.streak(e.x, e.z, e.a, e.r, 0x6aff8a, 0.4, w); view.streak(e.x, e.z, e.a, e.r * 0.85, 0xc8ffd8, 0.3, w * 0.45); view.burst(e.x + c * e.r * 0.7, 1.3, e.z + s * e.r * 0.7, 0x6aff8a, 10, 5, 0.35, 0.1); SFX.play('swing'); break; }
      if (e.role === 'streltsy') { const c = Math.cos(e.a), s = Math.sin(e.a); setTimeout(() => { view.fanSweep(e.x, e.z, e.a, e.r, 1.2, 0xdfe6f0, 0.34); view.streak(e.x + c * 0.6, e.z + s * 0.6, e.a, 4.4, 0xffffff, 0.3, 4.5); view.burst(e.x + c * 3, 1.3, e.z + s * 3, 0xdfe6f0, 16, 8, 0.4, 0.14); view.shock(e.x + c * 2, e.z + s * 2, 4.4, 0xdfe6f0, 0.4); view.shake = Math.max(view.shake, 0.5); }, 190); SFX.play('swing'); break; }
      if (e.role === 'telaris') { const c = Math.cos(e.a), s = Math.sin(e.a); setTimeout(() => { view.streak(e.x + c * 0.8, e.z + s * 0.8, e.a, 2.6, 0x6af0d0, 0.28, 3.2); view.shock(e.x + c * 1.9, e.z + s * 1.9, 3.4, 0xdfe6f0, 0.35); view.burst(e.x + c * 2.2, 0.9, e.z + s * 2.2, 0xd8c8a8, 12, 6, 0.4, 0.14); SFX.play('clang'); if (e.id === me) view.shake = Math.max(view.shake, 0.35); }, 120); break; }   // 방패로 미는 효과: 앞으로 밀려나가는 충격파 (베는 호는 안 그려요)
      view.arc(e.x, e.z, e.a, e.r, COL[e.role] || 0xffffff);
      if (e.t3) { const c3 = Math.cos(e.a), s3 = Math.sin(e.a), cl = COL[e.role] || 0xffffff; view.arc(e.x, e.z, e.a, e.r * 1.15, 0xffffff); view.arc(e.x, e.z, e.a, e.r * 1.3, cl); view.shock(e.x + c3 * e.r * 0.7, e.z + s3 * e.r * 0.7, 3.2, cl, 0.4); view.burst(e.x + c3 * e.r * 0.8, 1.4, e.z + s3 * e.r * 0.8, 0xffe8b0, 12, 7, 0.4, 0.12); if (e.id === me) view.shake = Math.max(view.shake, 0.4); }   // 3타째는 칼 궤적이 겹겹이 길게 남아요
      SFX.play('swing'); break;
    case 'wallhit': view.burst(e.x, 1.4, e.z, 0xd8cca8, 8, 5, 0.3, 0.1); SFX.play('clang'); break;
    case 'vowhit': view.streak(e.tx, e.tz, Math.atan2(e.z - e.tz, e.x - e.tx), Math.hypot(e.x - e.tx, e.z - e.tz), 0xffe08a, 0.25, 0.4); break;
    case 'shoot': if (e.pk === 'musket') { const c = Math.cos(e.a || 0), s = Math.sin(e.a || 0); view.burst(e.x + c * 3.6, 2.0, e.z + s * 3.6, 0xffc060, 8, 5, 0.25, 0.1); view.burst(e.x + c * 3.2, 2.0, e.z + s * 3.2, 0x8a8a8a, 5, 2, 0.6, 0.2); view.flash(e.x + c * 3.4, e.z + s * 3.4, 0xffc060, 70); SFX.play('slam'); } else SFX.play(e.pk === 'orb' ? 'orb' : 'arrow'); break;
    case 'charge': view.ring(e.x, e.z, e.n === 3 ? 2.4 : 1.6, e.n === 3 ? 0xffd36b : 0x9af0a8, 0.4); view.burst(e.x, 1.8, e.z, e.n === 3 ? 0xffd36b : 0x9af0a8, e.n === 3 ? 12 : 6, 3, 0.4, 0.1); if (e.id === S.me) SFX.play(e.n === 3 ? 'clear' : 'clang'); break;
    case 'eshoot': SFX.play('arrow'); break;
    case 'ehit': view.react(e.id, e.hv || e.crit); if (e.hv) view.spark(e.x, e.z, e.id, true); else view.burst(e.x, 1.6, e.z, 0xe8e0c8, e.crit ? 6 : 3, 4, 0.3, 0.09); num(e.x, e.z, e.v, e.crit ? '#ffd36b' : '#ffffff', e.crit ? 1.3 : 1); SFX.play('hit'); break;
    case 'pdodge': view.ring(e.x, e.z, 2.6, 0x9ad0ff, 0.4); view.streak(e.x, e.z, 0, 0.1, 0x9ad0ff, 0.2, 0.1); view.rise(e.x, e.z, 0x9ad0ff, 10, 1, 0.6, 6); if (e.id === me) { num(e.x, e.z, T('완벽한 회피!'), '#9ad0ff', 1.3, 4.2); view.flash(e.x, e.z, 0x9ad0ff, 120); SFX.play('parry'); if (S.net === 'solo') S.slowT = Math.max(S.slowT || 0, 0.45); } break;
    case 'heavy': { // 내려찍은 자리: 큰 충격파 두 겹, 흙먼지, 땅 문양, 화면 크게 흔들기
      const hp = view.entPos('p' + e.id); if (hp) { view.ring(hp.x + Math.cos(e.a) * 1.4, hp.z + Math.sin(e.a) * 1.4, 3.4, 0xffe08a, 0.4); view.burst(hp.x + Math.cos(e.a) * 1.4, 0.3, hp.z + Math.sin(e.a) * 1.4, 0xbcae94, 26, 9, 0.6, 0.18); }
      view.shock(e.x, e.z, 6, 0xffe08a, 0.45); view.ring(e.x - Math.cos(e.a) * 0.4, e.z - Math.sin(e.a) * 0.4, 3.2, 0x7ac8ff, 0.6); view.shock(e.x, e.z, 3.2, 0xffffff, 0.3); view.rune(e.x, e.z, 2.2, 0xffb040, 0.7, 0); view.streak(e.x - Math.cos(e.a) * 2.5, e.z - Math.sin(e.a) * 2.5, e.a, 5, 0xfff0b0, 0.28, 0.9); view.rise(e.x, e.z, 0xffd36b, 16, 1.6, 0.6, 9); view.flash(e.x, e.z, 0xffe08a, 150);
      if (e.id === me) { num(e.x, e.z, T('강타!'), '#ffd36b', 1.5, 4.2); view.shake = Math.max(view.shake, 1.0); if (S.net === 'solo') S.slowT = Math.max(S.slowT || 0, 0.12); } SFX.play('clang'); break; }
    case 'pcharge': { // 사제 큰 빛 모으기: 발밑 문양과 모여드는 빛
      view.rune(e.x, e.z, 2.0, 0xfff0b0, 0.5, 0); view.rise(e.x, e.z, 0xfff0b0, 14, 1.0, 0.45, 5); view.ring(e.x, e.z, 2.4, 0x9af0d0, 0.45); view.flash(e.x, e.z, 0xfff0b0, 80); SFX.play('charge'); break; }
    case 'big': { // 사제·종자 세 번째 큰 공격
      const col = e.role === 'priest' ? 0xfff0b0 : e.role === 'witch' ? 0xd8a0ff : 0xffb060; view.shock(e.x, e.z, 3.6, col, 0.4); view.burst(e.x, 1.4, e.z, col, 18, 8, 0.45, 0.14); view.rise(e.x, e.z, col, 10, 1.2, 0.5, 7); view.flash(e.x, e.z, col, 110);
      if (e.id === me) view.shake = Math.max(view.shake, 0.6); SFX.play('clang'); break; }
    case 'weak': num(e.x, e.z, T('약점!'), '#ff9c4a', 1.4, 3.8); view.shock(e.x, e.z, 3, 0xff7a20, 0.35); view.burst(e.x, 2.4, e.z, 0xffb060, 14, 9, 0.5, 0.14); view.flash(e.x, e.z, 0xff7a20, 90); view.shake = Math.max(view.shake, 0.35); SFX.play('parry'); break;
    case 'phit': { // 맞는 순간: 빨간 불꽃과 충격파, 번쩍임, 큰 피해일수록 큰 숫자와 화면 흔들림, 때린 사람·맞은 사람 모두 잠깐 멈칫해요
      const big = e.v >= 25, hv = Math.min(1, e.v / 45);
      view.flinch(e.id, e.by, hv);
      view.burst(e.x, 1.6, e.z, 0xff5a4a, 8 + (big ? 10 : 0), 6 + hv * 4, 0.35, 0.11); view.burst(e.x, 1.6, e.z, 0xfff0d0, 4, 5, 0.25, 0.08); view.shock(e.x, e.z, 2.2 + hv * 2.4, 0xff6a5a, 0.3); view.flash(e.x, e.z, 0xff6a5a, 70 + hv * 90);
      if (e.by === me && e.id !== me) num(e.x, e.z, '-' + e.v, big ? '#ffe45a' : '#ffffff', big ? 1.9 : 1.5, 3.6);   // 내가 넣은 피해: 크고 하얗게 (큰 피해는 노랗게)
      else if (e.id === me) num(e.x, e.z, '-' + e.v, big ? '#ff9a6a' : '#ff5a4a', big ? 1.5 : 1.1);   // 내가 받은 피해: 빨갛게
      else num(e.x, e.z, '-' + e.v, '#b8a0a8', 0.8);   // 남들끼리 주고받은 피해: 작고 흐리게
      if (e.id === me) { view.shake = Math.max(view.shake, 0.6 + hv * 0.8); SFX.play('phit'); redFlash(0.25 + hv * 0.3); }
      else if (e.by === me) { view.shake = Math.max(view.shake, 0.3 + hv * 0.5); SFX.play('hit'); }
      if (e.id === me || e.by === me) { try { window.FFHaptic && FFHaptic.hit(big ? 34 : 20); } catch (er) { } }   // 맞거나 때릴 때 짧은 진동 (폰에서만, 공용 도구)
      if ((e.id === me || e.by === me) && S.net === 'solo') S.slowT = Math.max(S.slowT || 0, big ? 0.1 : 0.05);
      break; }
    case 'ekill': {
      const boss = e.en === 'boss', big = boss || e.en === 'elite';
      view.shatter(e.x, e.z, boss ? [0x3a2e2a, 0xff5a3a, 0xe6c15a, 0x5a5f70] : [0xd8d0bc, 0x6a6470, 0x5a5040, 0x8a8a96], boss ? 70 : big ? 30 : 16, big);
      view.burst(e.x, 1.2, e.z, boss ? 0xff3a3a : 0xffe8b0, boss ? 40 : 8, 7, 0.6, 0.12); SFX.play('kill');
      if (big) { view.shock(e.x, e.z, boss ? 12 : 5, boss ? 0xff6a3a : 0xffe08a, boss ? 0.9 : 0.5); view.flash(e.x, e.z, 0xffd08a, boss ? 300 : 120); view.shake = Math.max(view.shake, boss ? 1.6 : 0.6); }
      // 보스가 쓰러지면 화면이 하얗게 번쩍이고 잠깐 느려져요
      if (boss) { view.column(e.x, e.z, 0xfff0b0, 1.6); view.rise(e.x, e.z, 0xffd08a, 40, 4, 2, 6); flashScreen(); S.slowT = 1.4; }
      break;
    }
    case 'block': case 'clang': SFX.play('clang'); view.burst(e.x, 1.8, e.z, 0xffe08a, 4, 4, 0.25, 0.08); break;
    case 'heal': num(e.x, e.z, '+' + e.v, '#9af0a8', 1); view.burst(e.x, 1.5, e.z, 0x9af0c0, 6, 3, 0.7, 0.1); SFX.play('heal'); break;
    case 'ward': { const p = view.entPos('p' + e.id); if (p) { view.dome(p.x, p.z, 1.8, 0x9af0e0, 0.9); view.rise(p.x, p.z, 0x9af0e0, 8, 1, 0.8, 4); } break; }
    case 'rally': { const p = view.entPos('p' + e.id); if (p) { view.ring(p.x, p.z, 2.4, 0xffd36b); view.rise(p.x, p.z, 0xffb040, 8, 1, 0.7, 6); } break; }
    case 'skill': if (e.s === 'slamfx' || e.s === 'maceswirlfx') skillFx(e); else setTimeout(() => skillFx(e), 130); break; // 예비 동작이 끝나고 터지는 순간에 맞춰요
    case 'mark': view.rune(e.x, e.z, 1.6, 0xff3a3a, 1.4, 4); view.column(e.x, e.z, 0xff3a3a, 0.6); view.flash(e.x, e.z, 0xff3a3a, 60); break;
    case 'splash': view.burst(e.x, 0.6, e.z, 0x9af0a8, 16, 6, 0.6, 0.14); view.ring(e.x, e.z, 3, 0x9af0a8, 0.5); view.rise(e.x, e.z, 0x9af0a8, 10, 2.5, 0.8, 4); view.flash(e.x, e.z, 0x9af0a8, 70); break;
    case 'multi': { if (e.id === me && e.n >= 3) unlock('triple'); const q = S.snap && S.snap.pl.find(z => z.id === e.id), nm = e.n === 2 ? T('더블 킬') : e.n === 3 ? T('트리플 킬') : T('{0}연속 킬', e.n), pe = view.ents.get('p' + e.id), n = Math.min(e.n, 5);
      const col = n === 2 ? 0xffb347 : n === 3 ? 0xff5a4a : n === 4 ? 0xff4adf : 0xb06aff;
      if (pe) { view.column(pe.x, pe.z, col, 1.2); view.ring(pe.x, pe.z, 3 + n, col, 0.8); view.shock(pe.x, pe.z, 4 + n * 2, col, 0.6); view.burst(pe.x, 1.4, pe.z, col, 14 + n * 8, 8 + n, 0.8, 0.14); view.burst(pe.x, 1.4, pe.z, 0xfff0b0, 10 + n * 4, 6, 0.6, 0.1); view.rise(pe.x, pe.z, col, 14 + n * 4, 1.8, 1.4, 7); view.flash(pe.x, pe.z, col, 160 + n * 30); if (n >= 3) { view.ring(pe.x, pe.z, 5 + n * 1.5, 0xfff0b0, 1.0); view.shatter(pe.x, pe.z, [col, 0xffe8b0], 10 + n * 4, true); } }
      multiBanner(nm, n, e.id === S.me || !q ? '' : q.bot ? ROLES[q.role].name : q.name); view.shake = Math.max(view.shake, 0.5 + n * 0.2); SFX.play('clear'); SFX.play('kill'); break; }   // 남이 한 더블·트리플 킬도 내 것과 똑같이 화려하게 (이름만 위에 붙어요)
    case 'ko': { // 탈락: 몸이 조각나 흩어져요
      view.shatter(e.x, e.z, [0xd8d0bc, 0x6a6470, 0x5a5040, 0x8a8a96], 30, true); view.burst(e.x, 1.2, e.z, 0xffe8b0, 16, 7, 0.6, 0.12); view.shock(e.x, e.z, 5, 0xffe08a, 0.5); view.flash(e.x, e.z, 0xffd08a, 140); view.shake = Math.max(view.shake, 0.6); SFX.play('kill');
      const by = S.snap && S.snap.pl.find(q => q.id === e.by), who = S.snap && S.snap.pl.find(q => q.id === e.id), nm = q => q ? (q.id === S.me ? T('나') : q.bot ? ROLES[q.role].name : q.name) : '';
      view.column(e.x, e.z, 0xffe8b0, 1.0); view.rise(e.x, e.z, 0xffe8b0, 22, 1.6, 1.4, 6); view.ring(e.x, e.z, 3.4, 0xffe8b0, 0.7);
      if (who) deathFx(who.role, e.x, e.z);
      if (who) killFeed(by ? T('{0} → {1}', nm(by), nm(who)) : T('{0} 쓰러짐', nm(who)), by && by.id === S.me);
      if (by && by.id !== e.id) view.pose(by.id, 'kill');
      if (by && by.id === S.me && who) killBanner(nm(who));
      if (e.id === me) bigMsg(T('쓰러졌어요'), T('{0}초 뒤 진지에서 다시 일어나요', Math.round((who && who.rs) || RESP_T)), 2600); break; }
    case 'down': SFX.play('down'); if (e.id === me) { S.everDown = true; bigMsg(T('쓰러졌어요'), T('동료가 일으켜 줄 때까지 버텨요'), 2200); } break;
    case 'revive': view.column(e.x, e.z, 0xfff0b0); SFX.play('revive'); if (e.id === me) bigMsg(T('다시 일어났어요'), '', 1400); break;
    case 'roll': if (e.id !== me) SFX.play('roll'); break;
    case 'spawn': view.burst(e.x, 0.3, e.z, 0x6a5a7a, 10, 3, 0.8, 0.14); SFX.play('spawn'); break;
    case 'slam': view.ring(e.x, e.z, 3.6, 0xff5a3a, 0.45); view.burst(e.x, 0.4, e.z, 0x8a7a6a, 18, 8, 0.7, 0.16); view.shake = Math.max(view.shake, 1.1); SFX.play('slam'); break;
    case 'bsweep': view.arc(e.x, e.z, e.a, 5.4, 0xff6a4a); SFX.play('swing'); view.shake = Math.max(view.shake, 0.5); break;
    case 'bwind': SFX.play('warn'); break;
    case 'bcharge': SFX.play('roar'); break;
    case 'roar': SFX.play('roar'); view.shake = 1; break;
    case 'eswing': view.eAct(e.id); break;
    case 'trip': SFX.play('clang'); view.trip(e.id, false); view.burst(e.x, 0.4, e.z, 0xb8a888, 10, 4, 0.4, 0.12); break;
    case 'launch': view.trip(e.id, true); view.burst(e.x, 0.6, e.z, 0xff8a2a, 22, 7, 0.6, 0.14); view.shock(e.x, e.z, 3, 0xff7a20, 0.4); view.flash(e.x, e.z, 0xff7a20, 110); break;
    case 'bphase': { view.roar(); const P = e.p === 2 ? CH.boss.p2 : e.p === 3 ? CH.boss.p3 : e.p === 4 ? CH.boss.p4 : null, sub = P && P[1], mp = myP();
      // 기사단장 3단계: 망토가 찢겨 날아가요
      if (e.p === 3 && CH.boss.ai === 'warden') { const b = S.snap && S.snap.en.find(q => q.k === 'boss'); if (b) { view.shatter(b.x, b.z, [0x3a0e14, 0x5a1a22, 0x2a0a10], 36, true); view.shock(b.x, b.z, 7, 0xff5a20, 0.6); view.flash(b.x, b.z, 0xff5a20, 220); } } if (P) { if (mp && mp.dn) toast(P[0] + ' · ' + sub, 3600); else bigMsg(P[0], sub, 3700); } } SFX.play('roar'); view.shake = 1.2; break;
    case 'parry': bigMsg(T('완벽한 막기!'), T('보스가 기절했어요. 지금 공격해요'), 2400); SFX.play('parry'); view.burst(e.x, 2, e.z, 0xffffff, 16, 8, 0.6, 0.12); view.shake = 0.8; break;
    case 'summon': SFX.play('spawn'); break;
    case 'fire': SFX.play('fire'); break;
    case 'chest': toast(T('상자에서 명예 {0}을 얻었어요.', e.h || 25)); SFX.play('clear'); view.rise(e.x, e.z, 0xffd36b, 16, 1.2, 1, 6); break;
    case 'secret': { // 금 간 벽이 무너지고 비밀 방이 열려요
      view.shatter(e.x, e.z, [0x6e6a74, 0x58545e, 0x8a8494, 0x4a4650], 40, true); view.burst(e.x, 1.5, e.z, 0xbcae94, 30, 8, 0.8, 0.2); view.shock(e.x, e.z, 5, 0xffe08a, 0.5); view.flash(e.x, e.z, 0xffe08a, 200);
      view.shake = Math.max(view.shake, 1.2); SFX.play('slam'); bigMsg(T('비밀 방을 찾았어요'), T('무너진 벽 너머에 옛 기사단의 방이 있어요'), 3200); mini.dirty = true; break; }
    case 'combo': { // 합동기: 화면 가운데 큰 글씨, 크게 터지는 빛
      const col = { lightdash: 0xfff0b0, sanct: 0x9af0a8, wall: 0x9ad0ff, firerain: 0xff7a20, net: 0xffb060 }[e.c] || 0xffffff;
      bigMsg(T('합동기! {0}', (COMBOS.find(x => x.id === e.c) || e).name), '', 2000); view.shock(e.x, e.z, 7, col, 0.6); view.shock(e.x, e.z, 4, 0xffffff, 0.35); view.rune(e.x, e.z, 3.4, col, 1.2, 3); view.column(e.x, e.z, col, 1.0); view.rise(e.x, e.z, col, 30, 3, 1.4, 8); view.flash(e.x, e.z, col, 220);
      view.shake = Math.max(view.shake, 1.1); SFX.play('parry'); if (S.net === 'solo') S.slowT = Math.max(S.slowT || 0, 0.25); break; }
    case 'combo1': if (e.pid === me) { SAVE.combos[e.c] = 1; save(); if (COMBOS.every(c => SAVE.combos[c.id])) unlock('combo5'); } break;
    case 'over': bigMsg(T('모두 쓰러졌어요'), T('끝없는 심연 {0}층에서 원정이 끝났어요', e.floor), 3400); SFX.play('wipe'); break;
    case 'mimic': bigMsg(T('미믹이에요!'), T('상자가 이빨을 드러냈어요'), 2400); view.shock(e.x, e.z, 4, 0xff3a2a, 0.4); view.burst(e.x, 1.2, e.z, 0xe8b48a, 14, 6, 0.5, 0.12); view.shake = Math.max(view.shake, 0.8); SFX.play('roar'); break;
    case 'psolve': bigMsg(T('수수께끼를 풀었어요'), T('창살문이 올라가요'), 2600); SFX.play('door'); view.burst(e.x, 2, e.z, 0x9a9aa6, 20, 5, 0.8, 0.14); view.flash(e.x, e.z, 0x9af0a8, 120); view.shake = Math.max(view.shake, 0.5);
      if (e.pk != null && !S.solvedP[e.pk]) { S.solvedP[e.pk] = 1; SAVE.puz = (SAVE.puz | 0) + 1; save(); if (SAVE.puz >= 10) unlock('puzzle10'); } break;
    case 'plit': SFX.play('fire'); view.rise(e.x, e.z, 0xffd36b, 10, 0.8, 0.7, 6); view.flash(e.x, e.z, 0xffb050, 70); break;
    case 'pwrong': toast(T('순서가 틀렸어요. 화로 불이 모두 꺼졌어요.'), 2600); SFX.play('warn'); view.burst(e.x, 2, e.z, 0x6a6470, 12, 4, 0.7, 0.14); break;
    case 'pburn': SFX.play('fire'); view.burst(e.x, 1.4, e.z, 0xff8a2a, 16, 5, 0.7, 0.12); view.rise(e.x, e.z, 0x5a5050, 10, 1.2, 0.9, 5); view.flash(e.x, e.z, 0xff7a20, 90); break;
    case 'ptime': toast(T('10초가 지났어요. 과녁을 처음부터 다시 맞혀요.'), 2600); SFX.play('warn'); break;
    case 'plever': SFX.play('clang'); view.burst(e.x, 1.2, e.z, 0xffd36b, 6, 3, 0.4, 0.1); break;
    case 'pshatter': SFX.play('clang'); view.shatter(e.x, e.z, [0xbfe8ff, 0x9ae0ff, 0xffffff], 22, true); view.flash(e.x, e.z, 0x9ae0ff, 90); break;
    case 'pdouse': SFX.play('fire'); view.rise(e.x, e.z, 0xb0a8c0, 14, 1.2, 1.1, 5); view.burst(e.x, 1.2, e.z, 0x9af0e0, 10, 4, 0.5, 0.1); break;
    case 'pout': view.burst(e.x, 1.5, e.z, 0x6a4a8a, 6, 2, 0.5, 0.1); break;
    case 'emb': if (e.on) { SFX.play('fire'); view.burst(e.x, 1.6, e.z, 0xffb060, 10, 3, 0.5, 0.1); } break;
    case 'prot': SFX.play('clang'); view.burst(e.x, 0.6, e.z, 0x9a9aa6, 6, 3, 0.4, 0.1); break;
    case 'phelp': toast(e.pk === -1 ? T('봇 동료가 기둥을 쳐서 쓰러뜨려요.') : T('봇 동료가 수수께끼를 도와줘요.'), 2600); break;
    case 'pcrack': SFX.play('clang'); view.burst(e.x, 2 + Math.random() * 4, e.z + 1, 0x9a8e84, 8, 4, 0.6, 0.14); view.shake = Math.max(view.shake, 0.25); break;
    case 'pfall': bigMsg(T('기둥이 쓰러졌어요'), T('쓰러진 기둥을 밟고 건너요'), 2600); SFX.play('slam'); view.shake = Math.max(view.shake, 0.6); view.burst(e.x, 3, e.z, 0x9a8e84, 22, 6, 0.9, 0.18); break;
    case 'lstop': SFX.play('door'); view.burst(e.x, e.up ? 3 : 0.5, e.z, 0x9a8e84, 10, 3, 0.6, 0.12); if (e.up) toast(T('승강기가 위층에 닿았어요. 다시 돌리면 내려가요.'), 2400); break;
    case 'lifted': bigMsg(T('모두 위층에 올라왔어요'), T('이제 승강기는 혼자 타도 움직여요'), 2600); SFX.play('clear'); break;
    case 'flaggot': S.flagGot = 1; break;
    case 'torch': if (e.id === me) toast(e.on ? T('횃불을 들었어요. 들고 있는 동안은 기술을 못 써요.') : T('횃불을 내려놓았어요.'), 2400); SFX.play('fire'); break;
    case 'esc': bigMsg(T('성이 무너지기 시작해요!'), T('초록빛 출구까지 모두 달려요'), 3200); SFX.play('slam'); view.shake = Math.max(view.shake, 1.4); flashScreen(); break;
    case 'rock': view.shatter(e.x, e.z, [0x6a625a, 0x58504a, 0x8a8076], 12, false); view.ring(e.x, e.z, 2, 0x8a7a6a, 0.4); view.burst(e.x, 0.4, e.z, 0x8a7a6a, 10, 5, 0.6, 0.14); if (Math.random() < 0.5) SFX.play('slam'); break;
    case 'escfail': bigMsg(T('무너진 돌에 길이 막혔어요'), T('보스 방에서 다시 달려요'), 3000); SFX.play('wipe'); break;
    case 'escaped': bigMsg(T('무너지는 곳을 빠져나왔어요'), '', 2400); SFX.play('clear'); break;
    case 'mbkill': bigMsg(T('중간 보스 처치'), T('명예 30'), 2000); SFX.play('clear'); view.rise(e.x, e.z, 0xffd36b, 24, 2, 1.2, 6); break;
    case 'altar': bigMsg(T('제단의 축복'), T('축복을 하나 골라요'), 2200); SFX.play('clear'); view.column(e.x, e.z, 0xffe08a, 1.2); break;
    case 'checkpoint': bigMsg(T('모닥불에 불을 붙였어요'), T('모두 쓰러지면 여기서 다시 시작해요'), 3000); SFX.play('door'); break;
    case 'wake': if (!S.wakeT || performance.now() - S.wakeT > 1500) { S.wakeT = performance.now(); SFX.play('spawn'); } view.burst(e.x, 0.3, e.z, 0x6a5a7a, 6, 3, 0.6, 0.12); break;
    case 'bossIntro': { view.roar(); bigMsg(CH.boss.name, MAP.areas.find(a => a.boss).line, 3400); const b = S.snap && S.snap.en.find(q => q.k === 'boss'); if (b) { view.focusOn(b.x, b.z, 3); view.shock(b.x, b.z, 8, 0xff5a3a, 0.8); view.flash(b.x, b.z, 0xff5a3a, 200); } view.shake = Math.max(view.shake, 0.8); letterbox(3000); break; }
    case 'bvolley': SFX.play('arrow'); view.burst(e.x, 1.8, e.z, 0xffb060, 8, 4, 0.3, 0.1); break;
    case 'nova': SFX.play('orb'); { const nc = CH.boss.col || (CH.boss.ai === 'king' ? 0xff7a20 : 0x6ab0ff); view.shock(e.x, e.z, 4, nc, 0.4); view.flash(e.x, e.z, nc, 120); } break;
    case 'throw': view.throwBomb(e.x, e.z, e.tx, e.tz, e.T); SFX.play('swing'); break;
    case 'foot': if (S.snap && S.snap.tf && e.tm !== myTm()) view.foot(e.x, e.z, e.a); break;
    case 'zfx': { // 늦게 터지는 보스 장판: 얼음 창, 불기둥, 고드름, 불덩이
      const col = { smite: 0xfff0b0, curse: 0xb06aff, lance: 0x9ad8ff, icicle: 0xc8ecff, frostnova: 0x6ad0ff, beam: 0xff8a30, meteor: 0xb06aff, rock: 0xb8a890 }[e.f] || 0xffffff;
      if (e.f === 'bomb') { view.burst(e.x, 1, e.z, 0xff9a40, 18, 8, 0.6, 0.15); view.burst(e.x, 1, e.z, 0xffe8b0, 8, 6, 0.4, 0.1); view.shock(e.x, e.z, e.r + 1, 0xffb060, 0.4); view.flash(e.x, e.z, 0xffa050, 120); view.shake = Math.max(view.shake, 0.35); SFX.play('slam'); break; }
      if (e.len) { for (let i = 1; i <= 5; i++) { const x = e.x + Math.cos(e.a) * e.len * i / 5, z = e.z + Math.sin(e.a) * e.len * i / 5; view.burst(x, 0.6, z, col, 6, 5, 0.5, 0.12); if (i % 2) view.column(x, z, col, 0.4); } view.flash(e.x, e.z, col, 90); SFX.play(e.f === 'beam' ? 'fire' : 'clang'); }
      else { if (e.f === 'smite' || e.f === 'curse') { view.shock(e.x, e.z, e.r + 2, col, 0.55); view.ring(e.x, e.z, e.r, col, 0.6); view.column(e.x, e.z, col, 1.0); view.rise(e.x, e.z, col, 20, e.r, 1, 7); view.shake = Math.max(view.shake, 0.7); } if (e.f === 'frostnova' || (e.f === 'rock' && e.r > 4)) view.shock(e.x, e.z, e.r || 6, col, 0.5); else view.column(e.x, e.z, col, 0.7); view.burst(e.x, 0.5, e.z, col, 14, 6, 0.6, 0.14); view.flash(e.x, e.z, col, 100); view.shake = Math.max(view.shake, 0.4); SFX.play('slam'); }
      break; }
    case 'pillar': view.column(e.x, e.z, 0x6ab0ff, 0.9); view.burst(e.x, 0.5, e.z, 0x9ad0ff, 14, 6, 0.6, 0.14); view.flash(e.x, e.z, 0x6ab0ff, 80); SFX.play('slam'); break;
    case 'blink': view.column(e.x, e.z, 0x9ad0ff, 0.5); view.rise(e.x, e.z, 0x9ad0ff, 12, 1.5, 0.7, 6); SFX.play('orb'); break;
    case 'chat': chatShow(e); break;
    case 'emo': S.emo = S.emo || {}; S.emo[e.id] = { i: e.i, u: performance.now() + 2200 }; break;
    case 'ping': if (e.tm === myTm()) { const pi = PINGK[e.pk] || PINGK.go, col = pi.c; S.pings = (S.pings || []).filter(q => performance.now() - q.t < 5000).concat([{ x: e.x, z: e.z, rgb: pi.r, t: performance.now() }]); /* 미니맵에도 5초 동안 표시해요 */ view.ring(e.x, e.z, 2.2, col, 1.4); view.ring(e.x, e.z, 1.2, 0xffffff, 1.0); view.column(e.x, e.z, col, 1.2); num(e.x, e.z, T(pi.t), pi.h, 1.3); SFX.play('click'); } break;
    case 'recall': view.column(e.x, e.z, 0x9af0e0); if (e.id === me && e.end) bigMsg(T('깃발로 귀환했어요'), '', 1400); break;
    case 'respawn': view.column(e.x, e.z, 0xff9a48); if (e.id === me) bigMsg(T('진지에서 다시 일어났어요'), '', 1800); break;
    case 'flag': { if (S.snap && S.snap.tf) { const a = TEAMS[e.own]; logLine([[tmName(e.own) + ' ', a.c], [T('깃발 점령'), null]]); } const mine = e.own === myTm(), c = TEAMS[e.own].c; view.column(e.x, e.z, c, 1.4); view.ring(e.x, e.z, 6, c, 0.9); view.shock(e.x, e.z, 7, c, 0.6); view.flash(e.x, e.z, c, 120); if (mine || e.was === myTm()) { bigMsg(mine ? T('깃발을 차지했어요!') : T('깃발을 빼앗겼어요!'), '', 1800); SFX.play(mine ? 'kill' : 'roar'); } break; }   // 주인 없던 깃발을 상대가 차지한 건 빼앗긴 게 아니라서 알리지 않아요
    case 'capbuff': view.rise(e.x, e.z, 0xffd36a, 12, 2.2, 0.9, 5); view.ring(e.x, e.z, 1.8, 0xffd36a, 0.5); if (e.id === me) { toast(T('점령 효과! 5초 동안 이동 속도와 공격이 20% 올라요'), 2400); SFX.play('bless'); } break;
    case 'door': if (e.open) toast(T('신전 문이 열렸어요!'), 2400); else bigMsg(T('신전 문이 닫혔어요!'), T('안에 있는 깃발은 닫혀도 차지할 수 있어요'), 2600); SFX.play(e.open ? 'warn' : 'slam'); view.shake = Math.max(view.shake, 0.5); break;
    case 'night': toast(e.on ? T('밤이 됐어요! 내 둘레와 바라보는 방향만 보여요') : T('아침이 밝았어요'), 2400); break;
    case 'brwarn': bigMsg(T('다리에 금이 가요!'), T('곧 무너져요. 건너는 중이면 서둘러요'), 2600); SFX.play('warn'); view.shake = Math.max(view.shake, 0.4); break;
    case 'brdown': bigMsg(T('다리가 무너졌어요!'), T('한동안 끊겨 있어요. 가운데 땅으로 돌아가요'), 2600); SFX.play('slam'); view.shake = Math.max(view.shake, 0.9); for (const [bx, by, bw, bh] of MAP.bridges || []) view.burst((bx + bw / 2) * CS, 1.2, (by + bh / 2) * CS, 0x9a7a52, 26, 8, 1.0, 0.2); break;
    case 'brup': toast(T('다리가 다시 놓였어요'), 2400); SFX.play('door'); break;
    case 'fall': if (e.id === S.me) toast(T('다리에서 떨어졌어요!'), 2400); break;
    case 'fallas': if (e.id === S.me) toast(T('낙사 도움! 내가 때린 상대가 다리에서 떨어졌어요'), 2400); break;
    case 'storm': toast(e.on ? T('모래폭풍이 불어요! 멀리가 안 보여요') : T('모래폭풍이 잦아들었어요'), 2400); break;
    case 'monster': view.column(e.x, e.z, 0xff7a3a, 1.6); view.shock(e.x, e.z, 8, 0xff7a3a, 0.6); view.flash(e.x, e.z, 0xff7a3a, 140); if (e.big) { bigMsg(T('가운데에 큰 괴물이 나타났어요!'), T('쓰러뜨린 팀은 점령이 40초 동안 빨라지고 공격이 영구히 4% 올라요'), 3200); SFX.play('roar'); break; } bigMsg(T('꼭짓점에 괴물이 나타났어요!'), T((S.G ? S.G.mode : S.mode) === 'hyper' ? '쓰러뜨리면 우리 팀 공격과 점령 속도가 영구히 3% 올라요' : '쓰러뜨리면 우리 팀 공격과 점령 속도가 영구히 2% 올라요'), 2600); SFX.play('roar'); break;
    case 'push': if (e.id === S.me && S.local) { S.local.kvx = (S.local.kvx || 0) + e.vx; S.local.kvz = (S.local.kvz || 0) + e.vz; } break;
    case 'monkill': { const mine = e.tm === myTm(); view.column(e.x, e.z, TEAMS[e.tm].c, 1.4); view.shock(e.x, e.z, 8, TEAMS[e.tm].c, 0.6); bigMsg(mine ? T('괴물을 쓰러뜨렸어요! 괴물 처치 효과 lvl.{0}', e.lv) : T('상대가 괴물을 쓰러뜨렸어요 · lvl.{0}', e.lv), T('{0}팀 공격·점령 속도 +{1}%', mine ? T('우리') : T('상대'), e.lv * 2), 2800);
      // 레벨이 오르면 그 팀 모두의 발밑에서 빛이 솟아요 (살아 있는 팀원 모두)
      if (S.snap) for (const q of S.snap.pl) if (q.tm === e.tm && !q.dd) { view.ring(q.x, q.z, 3.4, TEAMS[e.tm].c, 0.9); view.rise(q.x, q.z, 0xffe08a, 16, 1.6, 1, 6); view.column(q.x, q.z, TEAMS[e.tm].c, 0.7); }
      SFX.play(mine ? 'bless' : 'warn'); if (mine) setTimeout(() => SFX.play('kill'), 220); break; }
    case 'wipe': bigMsg(T('모두 쓰러졌어요'), T('잠시 뒤 마지막 모닥불에서 다시 시작해요'), 3000); SFX.play('wipe'); break;
    case 'restart': toast(T('깨어 있던 적은 제자리로 돌아갔어요.')); break;
    case 'won': SFX.play('won'); break;
    case 'ach': if (!e.pid || e.pid === me) unlock(e.id); break;
  }
}
// 피해 숫자: 같은 자리에 잇달아 뜨면 하나로 합쳐서 덩어리지지 않게 해요
function num(x, z, v, col, sc = 1, y = 3) {
  v = String(v); const m = /^([+-]?)(\d+)$/.exec(v);
  S.nums.push({ x: x + (Math.random() - .5) * 1.2, z, y: y + Math.random() * 0.5, v, n: m ? +m[2] : null, col, sc, t: 0 });
  if (S.nums.length > 40) S.nums.shift();
}

/* ---------- 화면 갱신 ---------- */
// 탈락하면 관전: 아직 살아 있는 사람의 시점을 따라가요 (←/→ 또는 화면 누르기로 바꿔요)
const tmName = t => T(t === myTm() ? '우리 팀' : '상대 팀');   // 군단 이름 대신, 나에게는 늘 내 편이 '우리 팀'이에요
// 핑 종류: 찍은 자리를 보고 알아서 골라요 (조작 키는 그대로예요)
const PINGK = { go: { c: 0x5fd0ff, t: '여기 오세요', h: '#8ae0ff', r: '95,208,255' }, danger: { c: 0xff5a4a, t: '조심!', h: '#ff7a6a', r: '255,90,74' }, crowd: { c: 0xff8a3a, t: '적이 많아요!', h: '#ffa860', r: '255,138,58' }, flag: { c: 0xffd23a, t: '깃발이 위험해요!', h: '#ffe070', r: '255,210,58' }, mon: { c: 0xc070ff, t: '괴물이 있어요!', h: '#d8a0ff', r: '192,112,255' } };
function pingKind(g, m, foe) {
  const sn = S.snap, near = sn.pl.filter(q => q.tm !== m.tm && !q.dn && !q.dd && Math.hypot(q.x - g.x, q.z - g.z) < 9).length;
  if (near >= 3) return 'crowd';
  if ((sn.mn || []).some(q => Math.hypot(q[0] - g.x, q[1] - g.z) < 5)) return 'mon';
  if (foe) return 'danger';
  const fi = sn.tf.findIndex((f, i) => f[0] === m.tm && Math.hypot(cw(MAP.tflags[i][0]) - g.x, cw(MAP.tflags[i][1]) - g.z) < FLAG_R * 1.3);
  return fi >= 0 ? 'flag' : 'go';
}
function myTm() { const m = S.snap && S.snap.pl.find(q => q.id === S.me); return m ? m.tm : 0; }
function specList() { return S.snap ? S.snap.pl.filter(q => !q.dd && q.id !== S.me && q.tm === myTm()) : []; }
function specCycle(d) { const L = specList(); if (!L.length) return; const i = L.findIndex(q => q.id === S.spec); S.spec = L[(i + d + L.length * 2) % L.length].id; SFX.play('click'); }
function specTick(me) {
  const on = !!me && !!me.dd && S.snap.ph === 'play', L = specList();
  if (on && (!L.some(q => q.id === S.spec))) S.spec = L.length ? L[0].id : null;
  const tgt = on && S.spec ? S.snap.pl.find(q => q.id === S.spec) : null;
  view.camId = tgt ? tgt.id : null;
  const el = $('specTag'); el.style.display = tgt ? 'block' : 'none';
  if (tgt) el.textContent = T('관전 중 · {0}', tgt.bot ? ROLES[tgt.role].name : tgt.name) + (TOUCH ? ' · ' + T('화면을 누르면 다음 사람') : ' · ← → ' + T('로 바꾸기'));
}
addEventListener('keydown', e => { if (!S.snap || S.scr !== '' || !view.camId) return; const k = e.key; if (k === 'ArrowRight' || k === 'd' || k === 'D') specCycle(1); else if (k === 'ArrowLeft' || k === 'a' || k === 'A') specCycle(-1); });
// 클릭 이동: PC는 우클릭(누른 채 끌면 따라와요), 모바일은 화면 터치
const ckSet = (x, y, fx) => { try { const g = view.groundAt(x, y); if (g) { S.ck = { x: g.x, z: g.z }; if (fx) view.ring(g.x, g.z, 1.4, 0x9af0e0, 0.45); } } catch (e) { } };
const ckOn = () => SAVE.set.mv === 'click' && inGame() && S.scr === '' && !S.rcOpen;
$('gl').addEventListener('mousedown', e => { if (e.button === 2 && ckOn()) { S.ckDown = true; ckSet(e.clientX, e.clientY, 1); } });
addEventListener('mouseup', e => { if (e.button === 2) S.ckDown = false; });
addEventListener('mousemove', e => { if (S.ckDown && ckOn()) ckSet(e.clientX, e.clientY); });
$('gl').addEventListener('touchstart', e => { if (TOUCH && ckOn()) { S.ckDown = true; ckSet(e.changedTouches[0].clientX, e.changedTouches[0].clientY); } }, { passive: true });
$('gl').addEventListener('touchmove', e => { if (TOUCH && S.ckDown && ckOn()) ckSet(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });
addEventListener('touchend', () => { S.ckDown = false; });
// 귀환 지도: 우리 팀 깃발을 누르면 3초 뒤 그곳으로, 다른 곳을 누르면 취소(쿨타임은 돌아요)
$('gl').addEventListener('mousedown', e => { if (!S.rcOpen) return; e.stopImmediatePropagation(); e.preventDefault(); const h = (S.rcHit || []).find(q => Math.hypot(q.x - e.clientX, q.y - e.clientY) < q.r + 14); once.rcl = h ? h.v : -1; S.rcOpen = false; SFX.play('click'); }, true);
$('gl').addEventListener('pointerdown', e => {
  // 쓰러졌을 때 뜨는 지도에서 깃발(또는 진지)을 누르면 거기서 다시 일어나요
  if (S.rspHit && S.rspHit.length) { const h = S.rspHit.find(q => Math.hypot(q.x - e.clientX, q.y - e.clientY) < q.r + 8); if (h) { if (h.v === -9) S.rspDone = false; else { S.rspSel = h.v; S.rspDone = true; } SFX.play('click'); return; } }
  if (view.camId && !S.rspOpen) specCycle(1);
});
function syncScene() {
  const sn = S.snap;
  if (!S.built) { view.buildMap(); S.built = true; S.local = null; mini.reset(); }
  if (sn.ph !== S.lastPh) {
    const prev = S.lastPh; S.lastPh = sn.ph;
    if (sn.ph === 'intro') { show('sIntro'); setHud(false); }
    else if (prev === 'intro' || prev === '') { view.battleOff(); show(''); setHud(true); S.area = -2; S.introHero = null; view.camId = null; $('introCard').classList.remove('on'); }
    if (sn.ph === 'won') { S.wonT = 0; bigMsg('', '', 0); const w = sn.pl.find(q => q.id === sn.win); S.winId = w ? w.id : null; S.winPoseT = 0; if (w) { view.focusOn(w.x, w.z, 4); view.crownDrop(w.id); view.pose(w.id, 'rally'); view.flash(w.x, w.z, 0xffe08a, 160); SFX.play('won'); }
      S.winTeam = sn.pv && sn.wtm >= 0 ? sn.pl.filter(q => q.tm === sn.wtm && !q.dd).map(q => q.id) : null; if (S.winTeam && S.winTeam.length) { teamCheer(sn); const ws = sn.pl.filter(q => S.winTeam.includes(q.id)); view.focusOn(ws.reduce((s, q) => s + q.x, 0) / ws.length, ws.reduce((s, q) => s + q.z, 0) / ws.length, 4); } } else if (sn.ph !== 'won') { S.winId = null; S.winTeam = null; }
  }
  // 비밀 방: 열린 것은 지도와 화면에서도 열어요 (게스트는 여기서 길도 열어요)
  if (sn.w.sc) sn.w.sc.forEach((o, k) => { if (!o) return; if (!SOPEN[k]) { openSecret(k); mini.dirty = true; } if (!view.secOn[k]) view.openSecret(k, sn.w.lr); });
  if (sn.w.lr) view.loreRead(sn.w.lr);
  // 수수께끼 방 창살문: 게스트도 열린 문은 지나갈 수 있게
  if (sn.w.pz) sn.w.pz.forEach((q, k) => { if (q.d && !GOPEN[k]) { openGate(k); mini.dirty = true; } });
  // 쓰러진 기둥 다리와 승강기 높이도 게스트 화면에 맞춰요
  if (sn.w.pt) sn.w.pt.forEach((v, k) => { if (v === -1 && !PDOWN[k]) { dropPillar(k); mini.dirty = true; } });
  if (sn.w.lf) sn.w.lf.forEach((v, k) => { LIFTH[k] = v[0]; });
  // 새 구역에 처음 들어가면 이름을 보여 줘요
  const me = myP();
  if (me && sn.ph !== 'intro') {
    const pos = S.local || me, a = areaAt(pos.x, pos.z);
    if (a >= 0 && a !== S.area) { S.area = a; if (!S.seenA[a]) { S.seenA[a] = 1; const A = MAP.areas[a]; if (!A.boss && !sn.w.es) { bigMsg(A.name, A.line, 3200);  } } }
    mini.reveal(pos.x, pos.z);
  }
}
function paintIntro() {
  const IT = CH.introT || INTRO_T, t = S.snap.pt, n = Math.max(1, Math.ceil(IT - t));
  if (n !== S.introIdx) { S.introIdx = n; const el = $('introLine'); el.classList.remove('on'); setTimeout(() => { el.textContent = n > 3 ? T('준비!') : String(n); el.classList.add('on'); }, 50); }
  // 영웅 소개: 한 명씩 카메라가 다가가 이름과 직업을 보여 주고 포즈를 잡아요
  const pl = S.snap.pl.filter(q => q.tm === myTm()), k = Math.min(pl.length - 1, Math.floor(t / (IT / pl.length))), who = pl[k];   // 시작 전에는 우리 편만 소개해요
  if (who && S.introHero !== who.id) {
    S.introHero = who.id; view.camId = who.id; view.focusOn(who.x, who.z, 0.9);
    const card = $('introCard'); card.firstElementChild.textContent = who.name; card.lastElementChild.textContent = ROLES[who.role].name; card.classList.remove('on'); setTimeout(() => card.classList.add('on'), 30);
    if (who.role === 'streltsy') setTimeout(() => { view.burst(who.x, 3.6, who.z, 0xffc060, 10, 5, 0.3, 0.1); view.flash(who.x, who.z, 0xffc060, 80); SFX.play('slam'); }, 220);   // 하늘로 한 발
    view.pose(who.id, 'rally'); view.shock(who.x, who.z, 5, pcol(who) ? 0xffe08a : 0xffe08a, 0.5); view.flash(who.x, who.z, 0xffe08a, 90); SFX.play('parry');
  }
  $('introSkip').classList.remove('on'); $('introSkip').style.display = 'none';
}
function finalCheck(sn) { }
// 달빛 성채의 밤: 화면을 어둡게 덮고, 내 둘레 작은 원과 바라보는 방향의 좁고 긴 부채꼴만 밝게 보여요 (낮밤은 서서히 바뀌어요)
const nvEl = $('nv'), nvc = nvEl.getContext('2d');
function nightDraw(dt) {
  const sn = S.snap, want = sn && sn.nt && sn.nt[0] && sn.ph === 'play' ? 1 : 0;
  S.nv = (S.nv || 0) + Math.sign(want - (S.nv || 0)) * Math.min(Math.abs(want - (S.nv || 0)), dt * 0.7);
  if (S.nv < 0.01) { if (nvEl.style.display !== 'none') nvEl.style.display = 'none'; return; }
  const W = innerWidth, H = innerHeight, me = sn.pl.find(q => q.id === S.me), E = me && view.ents.get('p' + me.id);
  if (nvEl.style.display !== 'block') nvEl.style.display = 'block';
  if (nvEl.width !== W || nvEl.height !== H) { nvEl.width = W; nvEl.height = H; }
  nvc.globalCompositeOperation = 'source-over'; nvc.clearRect(0, 0, W, H); nvc.fillStyle = 'rgba(3,5,16,' + (0.93 * S.nv).toFixed(3) + ')'; nvc.fillRect(0, 0, W, H);
  if (!E || (me.dd | 0)) return;
  const a = me.a || 0, ex = E.x, ez = E.z;
  nvc.globalCompositeOperation = 'destination-out';
  // 바깥부터 안쪽으로 겹쳐 그려서 가장자리를 부드럽게
  for (const [k, al] of [[1.35, 0.22], [1.2, 0.28], [1.08, 0.35], [1, 0.6]]) {
    nvc.globalAlpha = al * S.nv; nvc.beginPath();
    const c = view.project(ex, 0.6, ez); nvc.moveTo(c.x, c.y);
    const half = 0.3 * (1 + (k - 1) * 0.9), len = 21 * k;
    for (let i = 0; i <= 10; i++) { const t = a - half + half * 2 * i / 10, q = view.project(ex + Math.cos(t) * len, 0.6, ez + Math.sin(t) * len); nvc.lineTo(q.x, q.y); }
    nvc.closePath(); nvc.fill();
    nvc.beginPath(); const r = 4.6 * k;
    for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, q = view.project(ex + Math.cos(t) * r, 0.6, ez + Math.sin(t) * r); i ? nvc.lineTo(q.x, q.y) : nvc.moveTo(q.x, q.y); }
    nvc.closePath(); nvc.fill();
  }
  nvc.globalAlpha = 1; nvc.globalCompositeOperation = 'source-over';
}
// 같은 값을 매 프레임 다시 쓰지 않아요: 글자·스타일이 실제로 바뀐 칸만 DOM에 써요 (읽기는 배치를 다시 계산하지 않아요)
function sTx(el, v) { v = String(v); if (el.textContent !== v) el.textContent = v; }
function sSt(el, k, v) { if (el.style[k] !== v) el.style[k] = v; }
function pct(f) { return Math.max(0, Math.round(f * 1000) / 10) + '%'; }
function paintHud() {
  const sn = S.snap, me = myP();
  if (sn.dr) { if (sn.dr[0] !== DSTATE.open) { setDoors(sn.dr[0]); mini.dirty = true; } } else if (DSTATE.open) { setDoors(0); mini.dirty = true; }
  if (sn.br) { if (sn.br[0] !== BR.s) { setBridges(sn.br[0]); mini.dirty = true; } } else if (BR.s) { setBridges(0); mini.dirty = true; }   // 무너지는 다리 협곡
  $('storm').classList.toggle('on', !!(sn.sm && sn.sm[0]));   // 사막 신전 모래폭풍
  const mt = myTm(), nf = [0, 0]; if (sn.tf) for (const f of sn.tf) if (f[0] >= 0) nf[f[0]]++;
  sTx($('roomTag'), (S.net && S.net !== 'solo' ? MODES[S.mode || 'normal'].name + ' · ' : '') + CH.title + ' · ' + T('우리 깃발 {0} · 상대 깃발 {1}', nf[mt], nf[1 - mt]) + (sn.lt >= 0 ? ' · ' + T('남은 시간 {0}:{1}', Math.floor(sn.lt / 60), String(sn.lt % 60).padStart(2, '0')) : ''));
  const boss = sn.w.boss && !sn.w.bd ? sn.en.find(e => e.k === 'boss') : null;
  sSt($('bossBar'), 'display', boss ? 'block' : 'none'); if (boss) sTx($('bossName'), CH.boss.name);
  if (boss) { sSt($('bossHp'), 'width', pct(boss.hp / boss.mx)); sTx($('bossPh'), boss.sn ? T('기절!') : ['', T('1단계'), T('2단계') + ' · ' + CH.boss.ph[0], T('3단계') + ' · ' + CH.boss.ph[1], T('마지막 단계') + ' · ' + (CH.boss.ph[2] || '')][boss.ph] || ''); }
  // 동료 칸
  const tl = sn.pl.filter(q => q.tm === mt), pb = $('party'); if (pb.children.length !== tl.length) { pb.innerHTML = ''; tl.forEach(() => { const d = document.createElement('div'); d.className = 'pf'; d.innerHTML = '<div class="n"><i></i><b></b><span></span></div><div class="hp"><i></i><em></em></div><div class="st"></div>'; pb.appendChild(d); }); }
  tl.forEach((p, i) => {
    const d = pb.children[i], R = ROLES[p.role], r = d._r || (d._r = { c: d.querySelector('.n i'), b: d.querySelector('.n b'), n: d.querySelector('.n span'), hp: d.querySelector('.hp i'), sh: d.querySelector('.hp em'), st: d.querySelector('.st') });
    const col = pcol(p); if (r.cv !== col) { r.cv = col; r.c.style.background = col; }   // 색은 읽으면 rgb()로 바뀌어 비교가 어긋나니 따로 기억해요
    sTx(r.b, R.name); sTx(r.n, p.id === S.me ? T('나') : p.bot ? T('봇') : p.name);
    sSt(r.hp, 'width', pct(p.hp / p.mx)); sSt(r.sh, 'width', pct(Math.min(1, p.sh / p.mx)));
    d.classList.toggle('down', !!(p.dn || p.dd));
    sTx(r.st, p.dd ? T('{0}초 뒤 부활', Math.ceil(p.rs)) : p.tn ? T('외침') : p.ra ? T('함성') : p.kl ? T('{0}명 쓰러뜨림', p.kl) : '');
  });
  // 기술 칸
  if (me) {
    const R = ROLES[me.role], sk = $('skills');
    const kbs = JSON.stringify(KB()); if (sk.dataset.role !== me.role || sk.dataset.kb !== kbs) { sk.dataset.role = me.role; sk.dataset.kb = kbs; sk.innerHTML = ''; [{ key: 'f', name: T('귀환'), cd: 25 }].concat(R.skills, [{ key: 'roll', name: T('구르기'), cd: 1.2 }]).forEach((s, i) => { const kk = i === 0 ? 'F' : keyLabel(KB()[['q', 'e', 'r', 'roll'][i - 1]]); const d = document.createElement('div'); d.className = 'sk'; d.innerHTML = `<i class="cd"></i><span class="nm" style="font-size:${skFs(s.name, 14)}px">${s.name}</span><small>${kk}</small><b class="cn"></b>`; sk.appendChild(d); }); ['tQ', 'tE', 'tR'].forEach((id, i) => { const sp = $(id).querySelector('span'); sp.textContent = R.skills[i].name; sp.style.fontSize = skFs(R.skills[i].name, 13) + 'px'; }); }
    const cds = me.cd.concat([me.rc]), maxs = R.skills.map(s => s.cd).concat([1.2]), cds1 = [me.rcc || 0].concat(cds), maxs1 = [25].concat(maxs);
    [...sk.children].forEach((d, i) => { const c = Math.max(0, cds1[i]), r = d._r || (d._r = { cd: d.querySelector('.cd'), cn: d.querySelector('.cn') }); sSt(r.cd, 'height', pct(Math.min(1, c / maxs1[i]))); sTx(r.cn, c > 0.05 ? Math.ceil(c) : ''); d.classList.toggle('cool', c > 0.05); });
    ['tQ', 'tE', 'tR', 'tRoll'].forEach((id, i) => { const c = Math.max(0, cds[i]); sSt($(id).querySelector('.cd'), 'height', pct(Math.min(1, c / maxs[i]))); });
    sSt($('tF').querySelector('.cd'), 'height', pct(Math.min(1, (me.rcc || 0) / RECALL_CD)));
  }
  // 안내
  let pr = '';
  if (me && !me.dn && !me.dd) {
    const pos = S.local || me;
    const dn = sn.pl.find(q => q.dn && !q.dd && Math.hypot(q.x - pos.x, q.z - pos.z) < 2.2);
    const fw = sn.w.fl, F = TOUCH ? T('F 버튼') : 'F';
    if (fw && fw[2] === me.id) pr = T('깃발을 든 채 장을 끝내요 · {0} 내려놓기', F);
    else if (dn) pr = T('{0}를 꾹 눌러 {1} 일으키기', F, ROLES[dn.role].name);
    else if (fw && !fw[2] && flagShown(sn.w.sc, sn.w.pz.map(q => q.d)) && Math.hypot(fw[0] - pos.x, fw[1] - pos.z) < 2.6) pr = T('{0}를 꾹 눌러 기사단 깃발 들기', F) + (fw[3] > 0 ? ' ' + Math.round(fw[3] / 1.5 * 100) + '%' : '');
    else if (MAP.chests.some(([x, y], k) => !sn.w.ch[k] && Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 2.6)) pr = T('{0}를 꾹 눌러 상자 열기', F);
    else if (MAP.lores.some(([x, y, q], k) => sn.w.sc[q] && !sn.w.lr[k] && Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 2.6)) pr = T('{0}를 꾹 눌러 옛 기록 읽기', F);
    else if (MAP.fires.some(([x, y], k) => !sn.w.fi[k] && Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 3)) pr = T('{0}를 꾹 눌러 모닥불 피우기', F);
    else if (MAP.darks.some((D, k) => Math.hypot(cw(D.stand[0]) - pos.x, cw(D.stand[1]) - pos.z) < 2.6 && (me.tc === k + 1 || sn.pl.filter(q => q.tc === k + 1).length < 2))) pr = me.tc ? T('{0}를 눌러 횃불 내려놓기', F) : T('{0}를 눌러 횃불 들기 (드는 동안 기술 못 씀)', F);
    else if (puzPrompt(sn, pos)) pr = puzPrompt(sn, pos);
    else if (cutPrompt(sn, pos)) pr = cutPrompt(sn, pos);
    else if (MAP.fork && sn.w.fk && sn.w.fk[0] < 0 && [MAP.fork.a, MAP.fork.b].some(q => Math.hypot(cw(q[0]) - pos.x, cw(q[1]) - pos.z) < 2.8)) { const k = Math.hypot(cw(MAP.fork.a[0]) - pos.x, cw(MAP.fork.a[1]) - pos.z) < 2.8 ? 0 : 1; pr = T('{0}를 꾹 눌러 {1} 길 고르기', F, k ? T('오른쪽') : T('왼쪽')) + ' · ' + MIDB[chapterIndex()][k] + ' ' + (k ? T('(부하를 불러요)') : T('(돌진해요)')); }
    else if (MAP.altars.some(([x, y], k) => !sn.w.al[k] && Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 2.8)) pr = T('{0}를 꾹 눌러 제단에서 축복 받기', F);
    else if (MAP.fires.some(([x, y], k) => sn.w.fi[k] && Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 4) && me.hp < me.mx) pr = T('모닥불 곁에서 체력이 차올라요');
    else if (sn.bless && Object.values(sn.bless).some(Boolean) && !(sn.bless[S.me])) pr = T('동료가 축복을 고르는 중이에요');
  }
  const pe = $('prompt'); sTx(pe, pr); sSt(pe, 'display', pr ? 'block' : 'none');
}
// 수수께끼 방 안내
function puzPrompt(sn, pos) {
  const a = areaAt(pos.x, pos.z), F = TOUCH ? T('F 버튼') : 'F', Q = TOUCH ? T('Q 버튼') : 'Q';
  for (let k = 0; k < MAP.puzzles.length; k++) {
    const q = MAP.puzzles[k], z = sn.w.pz && sn.w.pz[k]; if (!z || z.d || q.area !== a) continue;
    const near = q.items.some(([x, y]) => Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 2.4);
    if (q.k === 'plates') return T('모두 발판 위에 서요') + ' · ' + z.o.split('').filter(c => c === '1').length + '/' + Math.min(4, sn.pl.filter(p => !p.dn && !p.dd).length);
    const RP = ROLE_PUZ[q.k];
    if (RP) {
      const n = z.l.split('').filter(c => c === '1').length + '/' + q.items.length, me = sn.pl.find(p => p.id === S.me), mine = me && me.role === RP.role, who = ROLES[RP.role].name;
      if (q.k === 'oath') return mine ? T('방패 석판 위에 서서 막기({0})를 써요', Q) + ' · ' + n : T('{0}만 풀 수 있어요. 방패 석판 위에서 막기를 써야 해요', who) + ' · ' + n;
      if (q.k === 'targets') return mine ? T('벽 높이 걸린 과녁을 10초 안에 모두 화살로 맞혀요') + ' · ' + n : T('{0}만 화살로 과녁을 맞힐 수 있어요', who) + ' · ' + n;
      if (q.k === 'basins') return mine ? T('빛 구슬이나 치유로 성수반을 채워요') + ' · ' + n : T('{0}만 빛으로 성수반을 채울 수 있어요', who) + ' · ' + n;
      if (q.k === 'icecrys') return mine ? T('공격·공격·강타의 강타로 얼음 수정을 깨요') + ' · ' + n : T('{0}만 강타로 얼음 수정을 깰 수 있어요', who) + ' · ' + n;
      if (q.k === 'lanterns') return mine ? T('등불 줄 끝에 서서 관통 화살({0}) 한 발로 셋을 꿰뚫어요', Q) + ' · ' + n : T('{0}만 관통 화살로 등불을 켤 수 있어요', who) + ' · ' + n;
      if (q.k === 'vigil') return mine ? T('빛의 원 안에 2초씩 서서 기도해요') + ' · ' + n : T('{0}만 기도의 원을 채울 수 있어요', who) + ' · ' + n;
      if (q.k === 'blackfire') return mine ? T('물약({0})을 던져 검은 불꽃을 꺼요', Q) + ' · ' + n : T('{0}만 물약으로 검은 불꽃을 끌 수 있어요', who) + ' · ' + n;
      return mine ? T('횃불 든 공격으로 가시덩굴을 태워요') + ' · ' + n : T('{0}만 횃불로 가시덩굴을 태울 수 있어요', who) + ' · ' + n;
    }
    const lc = z.l.split('').filter(c => c === '1').length;
    if (q.k === 'levers') return near ? T('{0}를 눌러 지렛대 당기기', F) : T('등불 넷을 모두 켜요 (지렛대는 양옆 등불도 바꿔요)') + ' · ' + lc + '/4';
    if (q.k === 'sigils') return T('빛나는 칸 옆으로 이어서 아홉 칸을 한 번씩 밟아요') + ' · ' + lc + '/9';
    if (q.k === 'crystals') return T('수정 넷을 공격해 함께 빛나게 해요 (8초 뒤 꺼져요)') + ' · ' + lc + '/4';
    if (q.k === 'mirrors') return near ? T('{0}를 눌러 거울 돌리기', F) : T('거울을 돌려 햇빛을 창살문까지 보내요');
    if (q.k === 'embers') { const me = sn.pl.find(p => p.id === S.me); return near ? (me && me.em ? T('{0}를 눌러 불씨 올리기', F) : T('{0}를 눌러 불씨 들기', F)) : T('불씨를 들어 빈 제단 셋에 올려요') + ' · ' + lc + '/3'; }
    if (q.k === 'braziers') return near ? T('{0}를 눌러 화로에 불 붙이기 (공격이나 화살로도 돼요)', F) : T('비석의 색 순서대로 화로에 불을 붙여요') + ' · ' + z.l.split('').filter(c => c === '1').length + '/4';
    return near ? T('{0}를 눌러 석상 돌리기', F) : T('석상 넷이 모두 가운데 문양을 보게 돌려요');
  }
  return '';
}
// 끊어진 길·승강기 안내
function cutPrompt(sn, pos) {
  const a = areaAt(pos.x, pos.z), F = TOUCH ? T('F 버튼') : 'F', Q = TOUCH ? T('Q 버튼') : 'Q';
  for (let k = 0; k < MAP.pits.length; k++) {
    const q = MAP.pits[k], v = sn.w.pt ? sn.w.pt[k] : -1; if (q.area !== a || v === -1) continue;
    return T('금 간 기둥을 강타로 내려찍거나 여러 번 쳐서 쓰러뜨려요') + ' · ' + Math.min(v, 6) + '/6';
  }
  for (let k = 0; k < MAP.lifts.length; k++) {
    const q = MAP.lifts[k], v = sn.w.lf && sn.w.lf[k]; if (!v || q.area !== a || v[1]) continue;
    const near = [q.cb, q.ct].some(([x, y]) => Math.hypot(cw(x) - pos.x, cw(y) - pos.z) < 2.2);
    if (near) return T('{0}를 꾹 눌러 손잡이 돌리기', F) + ' · ' + (v[0] >= 0.97 ? T('승강기 내리기') : v[0] <= 0.03 ? T('승강기 올리기') : T('승강기 움직이는 중'));
    return T('한 명이 손잡이를 돌리는 동안 나머지는 발판에 타요. 위에 간 동료가 다시 내려 줘요');
  }
  return '';
}
/* 작은 지도: 가 본 곳만 보여요 */
const WATERC = (i, j) => MAP.water.some(([x, y, w, h]) => i >= x && i < x + w && j >= y && j < y + h);
const mini = {
  c: document.createElement('canvas'), seen: new Uint8Array(MW * MH), dirty: true,
  reset() { S.mapImg = null; S.mapTry = 0; this.seen.fill(CH.pvp ? 1 : 0); this.c.width = MW * 3; this.c.height = MH * 3; this.dirty = true; },
  reveal(x, z) {
    const ci = Math.floor(x / CS), cj = Math.floor(z / CS), R = 9;
    for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) { if (i < 0 || j < 0 || i >= MW || j >= MH || (i - ci) ** 2 + (j - cj) ** 2 > R * R) continue; const k = j * MW + i; if (!this.seen[k]) { this.seen[k] = 1; this.dirty = true; } }
  },
  paint() {
    const g = this.c.getContext('2d'); g.clearRect(0, 0, this.c.width, this.c.height);
    if (CH.pvp) {   // 팀 대전 지도: 바닥 무늬, 벽 두께와 그림자, 진지 색
      const pal = { dungeon: ['#8a8498', '#7c768a', '#3a3446'], abyss: ['#7a6a98', '#6c5c8a', '#2c2240'], temple: ['#b49a6c', '#a68c60', '#4a3a28'], forest: ['#6f8a58', '#62804c', '#2a3a20'], frost: ['#a8bccc', '#98aec0', '#2a3a4a'], deep: ['#4a8a9a', '#3e7a8a', '#142a38'], harbor: ['#8a7a5a', '#7a6c50', '#1e3a52'], tower: ['#9a7a6a', '#8a6c5e', '#3a2a28'], desert: ['#c8aa72', '#b89a64', '#5a4426'], sewer: ['#5a7a62', '#4e6c56', '#1a2e2a'] }[CH.theme] || ['#8a8498', '#7c768a', '#3a3446'];
      g.fillStyle = '#1a1424'; g.fillRect(0, 0, this.c.width, this.c.height);
      // 바닥은 모두 한 색, 벽은 밝은 색으로 또렷하게
      for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
        if (HOLE[j * MW + i]) { g.fillStyle = floorCell(i, j) ? '#a07a46' : '#120a0e'; g.fillRect(i * 3, j * 3, 3, 3); continue; }   // 협곡은 어둡게, 서 있는 다리는 나무색
        if (floorCell(i, j)) { g.fillStyle = '#5a5470'; g.fillRect(i * 3, j * 3, 3, 3); }
        else { let nb = false; for (let dj = -2; dj <= 2 && !nb; dj++) for (let di = -2; di <= 2; di++) if (floorCell(i + di, j + dj)) { nb = true; break; } if (nb) { g.fillStyle = '#efe4c4'; g.fillRect(i * 3, j * 3, 3, 3); } }
      }
      MAP.tspawn.forEach(([a, b], ti) => { g.fillStyle = ti ? 'rgba(255,90,74,.28)' : 'rgba(74,140,255,.28)'; g.beginPath(); g.arc(a * 3 + 1.5, b * 3 + 1.5, 24, 0, 7); g.fill(); });
      MAP.tflags.forEach(([a, b]) => { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(a * 3 + 1.5, b * 3 + 1.5, 13, 0, 7); g.stroke(); });
      this.dirty = false; return;
    }
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { if (!this.seen[j * MW + i] || !floorCell(i, j) || hiddenCell(i, j)) continue; g.fillStyle = WATERC(i, j) ? '#6a8ab0' : CUT[j * MW + i] === 3 ? '#c8c0d6' : CUT[j * MW + i] === 4 ? '#c8a060' : '#a49cb0'; g.fillRect(i * 3, j * 3, 3, 3); }
    this.dirty = false;
  },
  draw(sn) {
    if (this.dirty) this.paint();
    const sc = Math.min(innerWidth < 700 ? 1.4 : 2, (innerWidth < 700 ? 140 : 200) / Math.max(MW, MH)), w = MW * sc, h = MH * sc, x0 = innerWidth - w - 14, y0 = 64;
    oc.globalAlpha = 0.82; oc.fillStyle = 'rgba(10,8,14,.75)'; oc.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); oc.drawImage(this.c, x0, y0, w, h); oc.globalAlpha = 1;
    const P = (wx, wz) => [x0 + wx / CS * sc, y0 + wz / CS * sc];
    MAP.fires.forEach(([fx, fy], k) => { if (!this.seen[fy * MW + fx | 0]) return; const [a, b] = P(cw(fx), cw(fy)); oc.fillStyle = sn.w.fi[k] ? '#ffb040' : '#6a5a4a'; oc.fillRect(a - 2.5, b - 2.5, 5, 5); });
    MAP.altars.forEach(([ax, ay], k) => { if (!this.seen[(ay | 0) * MW + (ax | 0)] || sn.w.al[k]) return; const [a, b] = P(cw(ax), cw(ay)); oc.fillStyle = '#ffe08a'; oc.beginPath(); oc.arc(a, b, 2.5, 0, 7); oc.fill(); });
    MAP.puzzles.forEach((q, k) => { const [gx, gy, gw, gh] = q.gate; if (!this.seen[gy * MW + gx] || (sn.w.pz && sn.w.pz[k] && sn.w.pz[k].d)) return; const [a, b] = P(gx * CS, gy * CS); oc.fillStyle = '#8a8494'; oc.fillRect(a, b, gw * CS * sc / CS, gh * CS * sc / CS); });
    if (sn.w.es && MAP.exit) { const [a, b] = P(cw(MAP.exit[0]), cw(MAP.exit[1])); oc.fillStyle = (performance.now() / 300 | 0) % 2 ? '#9af0a8' : '#4ac06a'; oc.beginPath(); oc.arc(a, b, 5, 0, 7); oc.fill(); }
    for (const p of sn.pl) { if (p.dd) continue; const q = p.id === S.me && S.local ? S.local : p, [a, b] = P(q.x, q.z); oc.fillStyle = pcol(p); oc.beginPath(); oc.arc(a, b, p.id === S.me ? 3.5 : 2.5, 0, 7); oc.fill(); if (p.id === S.me) { oc.strokeStyle = '#fff'; oc.lineWidth = 1.2; oc.stroke(); } }
  }
};
// 팀 화면: 위쪽 가운데에 깃발 일곱 개의 주인과 점령 진행, 오른쪽 위에 지도 (같은 편은 늘 보이고, 상대는 우리 편 가까이에 있을 때만 보여요)
// Tab을 누르고 있는 동안 팀별 처치 표
function scoreboard(sn) {
  const w = Math.min(540, innerWidth - 24), x0 = (innerWidth - w) / 2, rh = 22, y0 = 120, rows = [0, 1].map(t => sn.pl.filter(q => q.tm === t));
  const h = 30 + rows.reduce((a, r) => a + 26 + r.length * rh, 0) + 8;
  oc.fillStyle = 'rgba(10,8,14,.86)'; oc.fillRect(x0, y0, w, h); oc.strokeStyle = '#c8b480'; oc.lineWidth = 2; oc.strokeRect(x0, y0, w, h);
  oc.font = 'bold 13px Galmuri, system-ui'; let y = y0 + 22;
  rows.forEach((r, t) => {
    oc.textAlign = 'left'; oc.fillStyle = hex(TEAMS[t].c); oc.fillText(tmName(t), x0 + 12, y); oc.textAlign = 'right'; oc.fillStyle = '#b8b0a0'; oc.fillText(T('쓰러뜨림'), x0 + w - 150, y); oc.fillText(T('도움'), x0 + w - 100, y); oc.fillText(T('쓰러짐'), x0 + w - 56, y); oc.fillText(T('괴물'), x0 + w - 12, y); y += 4;
    for (const q of r.slice().sort((a, b) => (b.kl | 0) - (a.kl | 0))) { y += rh; oc.textAlign = 'left'; oc.fillStyle = q.id === S.me ? '#ffe08a' : ROLES[q.role].color; { const ic = !q.bot && q.rl ? rankIco(charRankFor(q.mp).t) : null, ci = svgIco('cls/' + q.role); let tx = x0 + 12; if (ci) { try { oc.drawImage(ci, tx, y - 12, 14, 14); } catch (x) { } tx += 18; } if (ic) { try { oc.drawImage(ic, tx, y - 12, 14, 14); } catch (x) { } tx += 18; } oc.fillText(ROLES[q.role].name + ' · ' + (q.id === S.me ? T('나') : q.bot ? T('봇') : q.name) + (!q.bot && q.rl ? ' · ' + charRankFor(q.mp).name + ' Lv.' + q.rl : ''), tx, y); } oc.textAlign = 'right'; oc.fillStyle = '#e8e0cc'; oc.fillText(q.kl | 0, x0 + w - 150, y); oc.fillText(q.as | 0, x0 + w - 100, y); oc.fillText(q.dth | 0, x0 + w - 56, y); oc.fillText(q.mkp | 0, x0 + w - 12, y); }
    y += 26;
  });
}
function teamHud(sn) {
  const mt = myTm(), n = sn.tf.length, x0 = innerWidth / 2 - (n - 1) * 17, y = innerWidth < 700 ? 74 : 40, nw = innerWidth < 1000, LX = nw ? innerWidth / 2 - 10 : x0 - 24, RX = nw ? innerWidth / 2 + 10 : x0 + (n - 1) * 34 + 24, yK = nw ? 24 : 4, yM = nw ? 56 : 22, yL = nw ? 40 : 38, dy = nw ? 40 : 0;   // 좁은 화면에서는 글자를 깃발 줄 아래 가운데에 쌓아요(방 이름·미니맵과 안 겹치게)
  // 깃발 줄은 위치와 상관없이 상대 팀은 왼쪽 끝부터, 우리 팀은 오른쪽 끝부터 채우고 주인 없는 깃발은 가운데에 둬요
  const rk = i => sn.tf[i][0] === mt ? 0 : sn.tf[i][0] < 0 ? 1 : 2, lk = i => rk(i) >= 1 ? lockedFor(sn.tf[i], mt) : 0, ord = sn.tf.map((f, i) => i).sort((a, b) => rk(a) - rk(b) || lk(a) - lk(b) || a - b);   // 중립·상대 깃발 중 지금 점령할 수 있는 것은 왼쪽에, 잠긴 것(노란 깃발)은 가장 오른쪽에
  // 점령 중 표시: 주인 있는 깃발은 점령하는 팀 쪽에서 가장 가까운 상대 팀 동그라미에, 주인 없는 깃발은 가장 가까운 주인 없는 동그라미에 떠요 (여럿이면 안쪽으로 이어서)
  const ringAt = {}, nMine = ord.filter(i => sn.tf[i][0] === mt).length, nNeu = ord.filter(i => sn.tf[i][0] < 0).length, nFoe = n - nMine - nNeu, kc = [0, 0], kn = [0, 0];
  ord.map((i, k) => [i, k]).sort((a, b) => (sn.tf[a[0]][0] < 0) - (sn.tf[b[0]][0] < 0)).forEach(([i, k]) => {   // 주인 있는 깃발이 먼저 맞닿은 자리를 차지해요
    const f = sn.tf[i]; if (!(f[1] >= 0 && f[1] !== f[0] && f[2] > 0)) return;
    const byMe = f[1] === mt;
    if (f[0] < 0) { if (byMe) ringAt[nMine + kn[0]++] = f; else ringAt[nMine + nNeu - 1 - kn[1]++] = f; }   // 주인 없는 깃발: 점령하는 팀 쪽에서 가장 가까운 주인 없는 동그라미
    else if (byMe && kc[1] < nFoe) ringAt[nMine + nNeu + kc[1]++] = f;
    else if (!byMe && kc[0] < nMine) ringAt[nMine - 1 - kc[0]++] = f;
    else ringAt[k] = f;
  });
  ord.forEach((i, k) => {
    const f = sn.tf[i], x = x0 + k * 34, own = f[0], cap = f[1], pr = f[2], rg = ringAt[k];
    oc.fillStyle = 'rgba(10,8,14,.78)'; oc.beginPath(); oc.arc(x, y, 14, 0, 7); oc.fill();
    oc.fillStyle = own < 0 ? '#6a6676' : hex(TEAMS[own].c); oc.beginPath(); oc.arc(x, y, 9, 0, 7); oc.fill();
    if (rg) { oc.strokeStyle = hex(TEAMS[rg[1]].c); oc.lineWidth = 4; oc.beginPath(); oc.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rg[2] / FLAG_T); oc.stroke(); }
    if (lockedFor(f, mt)) { oc.fillStyle = 'rgba(10,8,14,.62)'; oc.beginPath(); oc.arc(x, y, 9, 0, 7); oc.fill(); lockGlyph(oc, x, y + 1, 10, '#ffd23a'); }
    if (rg && rg[0] === mt) { const pu = 0.5 + 0.5 * Math.sin(performance.now() / 110); oc.strokeStyle = 'rgba(255,70,60,' + (0.45 + pu * 0.55) + ')'; oc.lineWidth = 3; oc.beginPath(); oc.arc(x, y, 18 + pu * 3, 0, 7); oc.stroke(); }
  });
  // 가운데 글자는 위에서부터 차례로 쌓아요 (서로, 그리고 양옆 처치·괴물 효과 글자와 겹치지 않게)
  let ty = 0, cy = nw ? y + dy + 26 : y + 62; const nextY = () => { const r = cy; cy += 24; return r; };
  // 잠긴 깃발에 서 있으면 먼저 점령할 깃발을 알려 줘요
  view.myTm = mt;
  { const me1 = sn.pl.find(q => q.id === S.me); if (me1 && !me1.dd) { const fi = sn.tf.findIndex((f, i) => lockedFor(f, mt) && Math.hypot(cw(MAP.tflags[i][0]) - me1.x, cw(MAP.tflags[i][1]) - me1.z) < FLAG_R);
    if (fi >= 0) { const sp = MAP.tspawn[mt], hi = sn.tf.reduce((b, f, i) => Math.hypot(cw(MAP.tflags[i][0]) - cw(sp[0]), cw(MAP.tflags[i][1]) - cw(sp[1])) < b[1] ? [i, Math.hypot(cw(MAP.tflags[i][0]) - cw(sp[0]), cw(MAP.tflags[i][1]) - cw(sp[1]))] : b, [0, 1e9])[0], dl = (S.G ? S.G.mode : S.mode) === 'duel', txt = sn.tf[hi][0] !== mt ? T('먼저 우리 진지 깃발을 되찾으세요') : dl ? ((sn.mt | 0) < 90 ? T('{0}초 뒤부터 상대 진지를 점령할 수 있어요', 90 - (sn.mt | 0)) : T('먼저 가운데 깃발을 점령하세요')) : T('먼저 우리 진지·중앙·측면 깃발을 모두 점령하세요');   // 진지 깃발을 뺏겼으면 되찾는 것이 먼저, 아니면 상대 진영 깃발이라 우리 쪽 깃발을 모두 가져야 해요
      oc.font = 'bold 15px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; oc.fillStyle = '#ffd7a0'; oc.strokeText(txt, innerWidth / 2, (ty = nextY())); oc.fillText(txt, innerWidth / 2, ty); } } }
  // 괴물 보너스: 우리 팀 점령이 빨라지는 동안 남은 시간을 깃발 아래에 보여 줘요
  if (sn.dr) { oc.font = sn.dr[0] ? 'bold 13px sans-serif' : 'bold 16px sans-serif'; oc.textAlign = 'center'; oc.fillStyle = sn.dr[0] ? '#7affb0' : Math.sin(performance.now() / 200) > 0 ? '#ff5a4a' : '#ffb08a'; oc.fillText(sn.dr[0] ? T('신전 문 열림 ') + Math.ceil(sn.dr[1]) + T('초') : T('신전 문 닫힘 · ') + Math.ceil(sn.dr[1]) + T('초 뒤 열려요'), innerWidth / 2, (ty = nextY())); }
  if ((S.G ? S.G.mode : S.mode) === 'duel') { const dl0 = 90 - (sn.mt | 0); if (dl0 > 0) { oc.font = 'bold 16px sans-serif'; oc.textAlign = 'center'; oc.fillStyle = Math.sin(performance.now() / 200) > 0 ? '#ff5a4a' : '#ffb08a'; oc.fillText(T('상대 진지 잠김 · ') + dl0 + T('초 뒤 열려요'), innerWidth / 2, (ty = nextY())); } }
  if (sn.mc && sn.mc[mt] > 0) { oc.font = 'bold 13px sans-serif'; oc.textAlign = 'center'; oc.fillStyle = '#ffd36a'; oc.fillText(T('점령 1.5배 ') + sn.mc[mt] + T('초'), innerWidth / 2, (ty = nextY())); }
  // 괴물 처치 효과 레벨 (팀마다)
  { oc.font = 'bold 12px Galmuri, system-ui'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const mk = sn.mk || [0, 0];
    oc.textAlign = 'right'; oc.fillStyle = hex(TEAMS[0].c); const l0 = T('괴물 처치 효과 lvl.{0}', mk[0]); oc.strokeText(l0, LX, y + yL); oc.fillText(l0, LX, y + yL);
    oc.textAlign = 'left'; oc.fillStyle = hex(TEAMS[1].c); const l1 = T('괴물 처치 효과 lvl.{0}', mk[1]); oc.strokeText(l1, RX, y + yL); oc.fillText(l1, RX, y + yL); }
  // 팀별 처치 수 (깃발 줄 양옆) 와 내 처치 수
  { const kt = [0, 0]; for (const q of sn.pl) kt[q.tm] += q.kl | 0; const me1 = sn.pl.find(q => q.id === S.me);
    oc.font = 'bold 13px Galmuri, system-ui'; oc.lineWidth = 4; oc.strokeStyle = '#140f18';
    oc.textAlign = 'right'; oc.fillStyle = hex(TEAMS[0].c); const t0 = T('처치 {0}', kt[0]); oc.strokeText(t0, LX, y + yK); oc.fillText(t0, LX, y + yK);
    oc.textAlign = 'left'; oc.fillStyle = hex(TEAMS[1].c); const t1 = T('처치 {0}', kt[1]); oc.strokeText(t1, RX, y + yK); oc.fillText(t1, RX, y + yK);
    if (me1 && (me1.kl | 0) > 0) { oc.textAlign = 'right'; oc.fillStyle = '#ffe08a'; const t2 = T('내 처치 {0}', me1.kl | 0); oc.strokeText(t2, LX, y + yM); oc.fillText(t2, LX, y + yM); } }
  { const mb = sn.pl.find(q => q.id === S.me); if (mb && mb.cb > 0) { oc.font = 'bold 13px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const tx = T('점령 효과 · 이동 속도·공격 +20% · {0}초', Math.ceil(mb.cb)); oc.strokeText(tx, innerWidth / 2, (ty = nextY())); oc.fillStyle = '#ffd36a'; oc.fillText(tx, innerWidth / 2, ty); } }
  if (keyDown('tab')) scoreboard(sn);
  // 점령 경보: 우리 깃발을 상대가 점령하는 중이면 깃발이 깜빡이고 알림이 떠요
  { S.fAl = S.fAl || []; let any = false; sn.tf.forEach((f, i) => { const on = f[0] === mt && f[1] >= 0 && f[1] !== mt && f[2] > 0; if (on && !S.fAl[i]) SFX.play('warn'); S.fAl[i] = on; if (on) any = true; });
    if (any) { oc.font = 'bold 15px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const tx = T('우리 깃발을 점령당하고 있어요!'); oc.strokeText(tx, innerWidth / 2, (ty = nextY())); oc.fillStyle = Math.sin(performance.now() / 140) > 0 ? '#ff6a5a' : '#ffd0c8'; oc.fillText(tx, innerWidth / 2, ty); } }
  { const own = [0, 0]; for (const f of sn.tf) if (f[0] >= 0) own[f[0]]++; const pu = [pushTime(own[0], sn.tf.length, S.mode), pushTime(own[1], sn.tf.length, S.mode)], pt = pu[0] ? 0 : pu[1] ? 1 : -1;
    if (pt >= 0) { oc.font = 'bold 13px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const tx = pt === mt ? T('몰아붙이는 중 · 상대 부활 +{0}초', pu[pt]) : T('몰리는 중 · 우리 부활 +{0}초', pu[pt]); oc.strokeText(tx, innerWidth / 2, (ty = nextY())); oc.fillStyle = pt === mt ? '#ffd36b' : '#ff8a7a'; oc.fillText(tx, innerWidth / 2, ty); } }
  const me0 = sn.pl.find(q => q.id === S.me); if (me0 && me0.fz && !me0.dd) { oc.font = 'bold 14px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const tx = T('깃발의 가호 · 치유 · 공격 +20%'); oc.strokeText(tx, innerWidth / 2, (ty = nextY())); oc.fillStyle = '#9af0a8'; oc.fillText(tx, innerWidth / 2, ty); }
  const pT = innerWidth < 700 && innerHeight > innerWidth, pL = innerWidth < 700 && !pT;   // 폰: 세로는 위쪽 글자 아래로, 좁은 가로는 나가기 단추 바로 아래로 (글자·조작 단추와 안 겹치게)
  const sc = Math.min(innerWidth < 700 ? 1.1 : 1.6, (pL ? 110 : innerWidth < 700 ? 130 : 190) / MW), w = MW * sc, h = MH * sc, mx = innerWidth - w - 14, my = pT ? 212 : pL ? 44 : 64;
  S.mmR = { x: mx, y: my, w, h, sc };
  if (mini.dirty) mini.paint(); if (!CH.pvp && !S.mapImg && !S.mapTry) { S.mapTry = 1; try { S.mapImg = view.captureMap(); } catch (e) { } }
  oc.fillStyle = 'rgba(10,8,14,.85)'; oc.fillRect(mx - 4, my - 4, w + 8, h + 8); oc.imageSmoothingEnabled = !!S.mapImg || !!CH.pvp; oc.globalAlpha = CH.pvp ? 1 : S.mapImg ? 0.95 : 0.8; oc.drawImage(S.mapImg || mini.c, mx, my, w, h); oc.globalAlpha = 1; oc.strokeStyle = '#c8b480'; oc.lineWidth = 2; oc.strokeRect(mx - 4, my - 4, w + 8, h + 8);
  const P = (wx, wz) => [mx + wx / CS * sc, my + wz / CS * sc], mate = sn.pl.filter(q => q.tm === mt && !q.dd);
  sn.tf.forEach((f, i) => { const fl = MAP.tflags[i], [a, b] = P(cw(fl[0]), cw(fl[1])); oc.fillStyle = f[0] < 0 ? '#9a96a6' : hex(TEAMS[f[0]].c); oc.fillRect(a - 3.5, b - 3.5, 7, 7); oc.strokeStyle = '#140f18'; oc.lineWidth = 1.5; oc.strokeRect(a - 3.5, b - 3.5, 7, 7); if (lockedFor(f, mt)) { oc.fillStyle = 'rgba(10,8,14,.6)'; oc.fillRect(a - 3.5, b - 3.5, 7, 7); lockGlyph(oc, a, b + 0.5, 6.5, '#ffd23a'); } if (S.fAl && S.fAl[i]) { const pu = 0.5 + 0.5 * Math.sin(performance.now() / 110); oc.strokeStyle = 'rgba(255,70,60,' + (0.5 + pu * 0.5) + ')'; oc.lineWidth = 2; oc.beginPath(); oc.arc(a, b, 7 + pu * 4, 0, 7); oc.stroke(); } });
  for (const pg of S.pings || []) {   // 우리 팀이 찍은 핑 (내 핑 포함): 5초 동안 깜빡여요
    const age = performance.now() - pg.t; if (age > 5000) continue; const [a, b] = P(pg.x, pg.z), pu = (age % 800) / 800, col = pg.rgb || '95,208,255';
    oc.strokeStyle = 'rgba(' + col + ',' + (1 - pu) + ')'; oc.lineWidth = 2; oc.beginPath(); oc.arc(a, b, 3 + pu * 9, 0, 7); oc.stroke(); oc.fillStyle = 'rgb(' + col + ')'; oc.strokeStyle = '#fff'; oc.lineWidth = 1.2; oc.beginPath(); oc.arc(a, b, 3.2, 0, 7); oc.fill(); oc.stroke();
  }
  for (const mn of sn.mn || []) { const [a, b] = P(mn[0], mn[1]), pu = 0.5 + 0.5 * Math.sin(performance.now() / 260); oc.fillStyle = '#ff7a3a'; oc.strokeStyle = '#140f18'; oc.lineWidth = 1.5; oc.beginPath(); oc.moveTo(a, b - 6); oc.lineTo(a + 5, b); oc.lineTo(a, b + 6); oc.lineTo(a - 5, b); oc.closePath(); oc.fill(); oc.stroke(); oc.strokeStyle = 'rgba(255,122,58,' + (0.3 + pu * 0.5) + ')'; oc.beginPath(); oc.arc(a, b, 8 + pu * 2, 0, 7); oc.stroke(); }
  for (const p of sn.pl) {
    if (p.dd) continue; const q = p.id === S.me && S.local ? S.local : p;
    if (p.tm !== mt && !mate.some(m => Math.hypot(m.x - q.x, m.z - q.z) < 36)) continue;
    const [a, b] = P(q.x, q.z); oc.fillStyle = hex(TEAMS[p.tm].c); oc.beginPath(); oc.arc(a, b, p.id === S.me ? 3.6 : 2.4, 0, 7); oc.fill();
    if (p.id === S.me) { oc.strokeStyle = '#fff'; oc.lineWidth = 1.5; oc.stroke(); }
  }
  if (S.nv > 0.01) { oc.fillStyle = 'rgba(3,5,16,' + (0.9 * S.nv).toFixed(3) + ')'; oc.fillRect(mx - 4, my - 4, w + 8, h + 8); }   // 달빛 성채의 밤: 미니맵도 거의 안 보여요
}
// 귀환(F): 살아 있을 때 큰 지도를 펴요 (쿨타임 25초)
function recallToggle() {
  const sn = S.snap, me = sn && sn.pl && sn.pl.find(q => q.id === S.me);
  if (S.rcOpen) { S.rcOpen = false; return; }
  if (!inGame() || S.scr !== '' || !sn || !sn.tf || sn.rg || sn.ph !== 'play' || !me || me.dn || me.dd || me.rct > 0 || me.rcc > 0) return;
  S.rcOpen = true;
}
// 귀환·부활 큰 지도의 자리: 위쪽 깃발 줄·방 이름 아래(96px)부터 화면 안에 들어오게 크기를 정해요
function bigMapRect() {
  const top = 96, avail = Math.max(120, innerHeight - top - 26), pw = Math.min(innerWidth * 0.78, avail * MW / MH), ph = pw * MH / MW;
  return { pw, ph, x0: (innerWidth - pw) / 2, y0: top + (avail - ph) / 2 };
}
function recallPanel(sn) {
  const me = sn.pl.find(q => q.id === S.me), live = me && !me.dn && !me.dd && sn.ph === 'play';
  S.rcHit = [];
  if (!live) { S.rcOpen = false; return; }
  oc.font = 'bold 15px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18';
  const st = me.rct > 0 ? T('귀환 중 {0}', Math.ceil(me.rct)) : '', yy = innerHeight - 118;
  if (st && !S.rcOpen) { oc.strokeText(st, innerWidth / 2, yy); oc.fillStyle = me.rct > 0 ? '#9af0e0' : '#c8c0d0'; oc.fillText(st, innerWidth / 2, yy); }
  if (!S.rcOpen) return;
  const mt = me.tm, { pw, ph, x0, y0 } = bigMapRect(), sc = pw / (MW * CS), P = (wx, wz) => [x0 + wx * sc, y0 + wz * sc];
  if (mini.dirty) mini.paint();
  oc.fillStyle = 'rgba(8,6,12,.93)'; oc.fillRect(x0 - 10, y0 - 40, pw + 20, ph + 56);
  oc.imageSmoothingEnabled = !!S.mapImg; oc.drawImage(S.mapImg || mini.c, x0, y0, pw, ph); oc.strokeStyle = '#c8b480'; oc.lineWidth = 3; oc.strokeRect(x0 - 2, y0 - 2, pw + 4, ph + 4);
  const tx = T('귀환할 우리 팀 깃발을 눌러요 · 다른 곳을 누르면 취소돼요'); oc.strokeText(tx, innerWidth / 2, y0 - 18); oc.fillStyle = '#9af0e0'; oc.fillText(tx, innerWidth / 2, y0 - 18);
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260), tc = hex(TEAMS[mt].c);
  sn.tf.forEach((f, i) => {
    const fl = MAP.tflags[i], [a, b] = P(cw(fl[0]), cw(fl[1])), mine = f[0] === mt;
    if (mine) { S.rcHit.push({ x: a, y: b, r: 15, v: i + 1 }); oc.fillStyle = 'rgba(' + (mt ? '255,90,74' : '74,140,255') + ',' + (0.18 + pulse * 0.25) + ')'; oc.beginPath(); oc.arc(a, b, 22 + pulse * 4, 0, 7); oc.fill(); }
    oc.fillStyle = mine ? tc : f[0] < 0 ? '#5a5666' : hex(TEAMS[f[0]].c); oc.globalAlpha = mine ? 1 : 0.4; oc.beginPath(); oc.arc(a, b, 11, 0, 7); oc.fill(); oc.globalAlpha = 1;
    oc.strokeStyle = '#140f18'; oc.lineWidth = 2; oc.beginPath(); oc.arc(a, b, 11, 0, 7); oc.stroke();
  });
  for (const p of sn.pl) if (!p.dd && p.tm === mt) { const [a, b] = P(p.x, p.z); oc.fillStyle = p.id === S.me ? '#ffe08a' : '#fff'; oc.beginPath(); oc.arc(a, b, p.id === S.me ? 4 : 3, 0, 7); oc.fill(); }
}
// 쓰러지면 큰 지도가 떠요: 우리 팀이 차지한 깃발과 진지가 밝게 보이고, 누르면 15초가 지난 뒤 거기서 다시 일어나요
function respawnPanel(sn) {
  const me = sn.pl.find(q => q.id === S.me); if (!me || !me.dd || sn.ph !== 'play') { if (me && !me.dd) { S.rspSel = 0; S.rspDone = false; } return; }
  if (S.rspDone) {   // 자리를 정하면 창이 닫히고 작은 안내만 남아요
    oc.font = 'bold 15px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const t2 = T('{0}초 뒤 되살아나요 · 다시 고르려면 여기를 눌러요', Math.max(0, Math.ceil(me.rs))), yy = innerHeight - 90;
    oc.strokeText(t2, innerWidth / 2, yy); oc.fillStyle = '#ffe08a'; oc.fillText(t2, innerWidth / 2, yy); S.rspHit.push({ x: innerWidth / 2, y: yy, r: Math.min(190, innerWidth / 2 - 10), v: -9 }); return;
  }
  const mt = me.tm, { pw, ph, x0, y0 } = bigMapRect(), sc = pw / (MW * CS), P = (wx, wz) => [x0 + wx * sc, y0 + wz * sc];
  if (mini.dirty) mini.paint();
  oc.fillStyle = 'rgba(8,6,12,.93)'; oc.fillRect(x0 - 10, y0 - 40, pw + 20, ph + 56);
  if (!S.mapImg && !S.mapTry) { S.mapTry = 1; try { S.mapImg = view.captureMap(); } catch (e) { } }
  oc.imageSmoothingEnabled = !!S.mapImg; oc.drawImage(S.mapImg || mini.c, x0, y0, pw, ph); oc.strokeStyle = '#c8b480'; oc.lineWidth = 3; oc.strokeRect(x0 - 2, y0 - 2, pw + 4, ph + 4);
  oc.font = 'bold 16px Galmuri, system-ui'; oc.textAlign = 'center'; oc.lineWidth = 4; oc.strokeStyle = '#140f18';
  const tx = T('{0}초 뒤 되살아나요 · 다시 일어날 곳을 눌러요', Math.max(0, Math.ceil(me.rs))); oc.strokeText(tx, innerWidth / 2, y0 - 18); oc.fillStyle = '#ffe08a'; oc.fillText(tx, innerWidth / 2, y0 - 18);
  S.rspOpen = true;   // 이 지도가 떠 있는 동안은 화면을 눌러도 관전 대상이 바뀌지 않아요
  oc.font = 'bold 13px Galmuri, system-ui'; oc.fillStyle = '#c8c0d0'; oc.strokeText(T('우리 팀 깃발과 진지에서만 일어날 수 있어요'), innerWidth / 2, y0 + ph + 22); oc.fillText(T('우리 팀 깃발과 진지에서만 일어날 수 있어요'), innerWidth / 2, y0 + ph + 22);
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260), tc = hex(TEAMS[mt].c), pick = S.rspSel | 0;
  const sp = MAP.tspawn[mt], [sx, sy] = P(cw(sp[0]), cw(sp[1]));
  S.rspHit.push({ x: sx, y: sy, r: 16, v: -1 });
  oc.fillStyle = tc; oc.globalAlpha = pick <= 0 ? 1 : 0.55; oc.fillRect(sx - 9, sy - 9, 18, 18); oc.globalAlpha = 1; oc.strokeStyle = pick <= 0 ? '#fff' : '#140f18'; oc.lineWidth = 2.5; oc.strokeRect(sx - 9, sy - 9, 18, 18);
  oc.fillStyle = '#fff'; oc.font = 'bold 12px Galmuri, system-ui'; oc.fillText(T('진지'), sx, sy + 24);
  sn.tf.forEach((f, i) => {
    const fl = MAP.tflags[i], [a, b] = P(cw(fl[0]), cw(fl[1])), mine = f[0] === mt;
    if (mine) { S.rspHit.push({ x: a, y: b, r: 15, v: i + 1 }); oc.fillStyle = 'rgba(' + (mt ? '255,90,74' : '74,140,255') + ',' + (0.18 + pulse * 0.25) + ')'; oc.beginPath(); oc.arc(a, b, 22 + pulse * 4, 0, 7); oc.fill(); }
    oc.fillStyle = mine ? tc : f[0] < 0 ? '#5a5666' : hex(TEAMS[f[0]].c); oc.globalAlpha = mine ? 1 : 0.4; oc.beginPath(); oc.arc(a, b, 11, 0, 7); oc.fill(); oc.globalAlpha = 1;
    oc.strokeStyle = pick === i + 1 ? '#fff' : '#140f18'; oc.lineWidth = pick === i + 1 ? 4 : 2; oc.beginPath(); oc.arc(a, b, 11, 0, 7); oc.stroke();
  });
  for (const p of sn.pl) if (!p.dd && p.tm === mt) { const [a, b] = P(p.x, p.z); oc.fillStyle = '#fff'; oc.beginPath(); oc.arc(a, b, 3, 0, 7); oc.fill(); }
}
// 머리 위 체력 막대: 나는 초록, 같은 편은 파랑, 상대는 빨강 (보호막은 하늘색으로 덧입혀요)
// 룬 표식: 궁정 마법사에게 표식이 남은 사람 머리 옆에 보랏빛 마름모와 남은 초가 떠요
function runeMark(x, y, sec) {
  if (!(sec > 0)) return; oc.save(); oc.textAlign = 'center'; oc.font = 'bold 13px Galmuri, system-ui'; oc.lineWidth = 3; oc.strokeStyle = '#140f18';
  const pu = 0.6 + 0.4 * Math.sin(performance.now() / 160); oc.fillStyle = 'rgba(190,130,255,' + pu + ')'; oc.beginPath(); oc.moveTo(x, y - 8); oc.lineTo(x + 7, y); oc.lineTo(x, y + 8); oc.lineTo(x - 7, y); oc.closePath(); oc.fill();
  const tx = Math.ceil(sec) + T('초'); oc.strokeText(tx, x, y + 22); oc.fillStyle = '#e0c8ff'; oc.fillText(tx, x, y + 22); oc.restore();
}
function hpBar(x, y, p, me, ally) {
  const w = me ? 60 : 52, f = Math.max(0, Math.min(1, p.hp / p.mx));
  oc.fillStyle = 'rgba(20,10,14,.9)'; oc.fillRect(x - w / 2 - 2, y - 2, w + 4, 9);
  oc.fillStyle = me ? '#4cd070' : ally ? '#4a9cff' : '#e0403a'; oc.fillRect(x - w / 2, y, w * f, 5);
  if (p.sh > 0) { oc.fillStyle = 'rgba(154,240,224,.85)'; oc.fillRect(x - w / 2, y, Math.min(w, w * p.sh / p.mx), 2); }
  if (p.rst > 0) { const g = Math.max(0, Math.min(1, p.rst / 4.5)); oc.fillStyle = 'rgba(20,10,14,.9)'; oc.fillRect(x - w / 2 - 2, y - 10, w + 4, 7); oc.fillStyle = '#6af0d0'; oc.fillRect(x - w / 2, y - 8, w * g, 3); }   // 철벽 쇄도 남은 시간 게이지 (체력바 위)
}
function drawOverlay(dt) {
  oc.clearRect(0, 0, innerWidth, innerHeight);
  const sn = S.snap; if (!sn || S.scr === 'sIntro') return;
  S.rspHit = []; S.rspOpen = false;
  if (sn.tf && !sn.rg && S.scr === '' && sn.ph !== 'won') { teamHud(sn); respawnPanel(sn); recallPanel(sn); }
  oc.textAlign = 'center'; oc.textBaseline = 'middle';
  // 적 체력
  for (const e of sn.en) {
    if (e.k === 'boss' || e.hp <= 0 || e.st === 'rise') continue;
    const E = view.ents.get('e' + e.id); if (!E) continue;
    const h = e.k === 'elite' ? 4.6 : 3.4, s = view.project(E.x, h, E.z), w = e.k === 'elite' ? 54 : 38;
    const mn = e.tm >= 0, mine2 = mn && e.tm === myTm();
    if (e.hp < e.mx) { oc.fillStyle = 'rgba(20,10,14,.85)'; oc.fillRect(s.x - w / 2 - 1, s.y - 1, w + 2, 6); oc.fillStyle = mn ? (mine2 ? '#6ad070' : '#d0443a') : '#d0443a'; oc.fillRect(s.x - w / 2, s.y, w * e.hp / e.mx, 4); }
    if (e.mk) { oc.fillStyle = '#ff5a4a'; oc.font = 'bold 16px Galmuri, system-ui'; oc.fillText('▼', s.x, s.y - 12); }
    runeMark(s.x + (w / 2 + 14), s.y + 2, e.rn);
    if (e.sl && !e.sn && !e.mk) { oc.fillStyle = '#7ac8ff'; oc.font = 'bold 12px Galmuri, system-ui'; oc.strokeStyle = '#140f18'; oc.lineWidth = 3; const ly = s.y - (e.k === 'elite' ? 28 : 11); oc.strokeText(T('둔화'), s.x, ly); oc.fillText(T('둔화'), s.x, ly); }
    if (e.sn) { oc.fillStyle = '#ffe08a'; oc.font = 'bold 14px Galmuri, system-ui'; oc.fillText('★ ★', s.x, s.y - 12); }
    if (e.k === 'elite') { oc.fillStyle = '#efe3c8'; oc.font = 'bold 13px Galmuri, system-ui'; oc.strokeStyle = '#140f18'; oc.lineWidth = 4; const nm = FOES[chapterIndex()] ? FOES[chapterIndex()].elite.name : T('괴물'); oc.strokeText(nm, s.x, s.y - 12); oc.fillText(nm, s.x, s.y - 12); }
  }
  // 동료 이름, 쓰러짐
  const tags = [];
  for (const p of sn.pl) {
    if (p.dd) continue; const E = view.ents.get('p' + p.id); if (!E) continue;
    if (p.stl && p.id !== S.me && p.tm !== myTm() && S.snap && !sn.pl.some(q => q.id === S.me && Math.hypot(q.x - p.x, q.z - p.z) <= 2.8)) continue;   // 숨은 자객은 이름표도 숨겨요
    const s = view.project(E.x, 3.9, E.z);
    { const em = S.emo && S.emo[p.id]; if (em && em.u > performance.now() && !p.dd) { const bx = s.x, by = s.y - 44; oc.fillStyle = 'rgba(255,255,255,.94)'; oc.strokeStyle = '#140f18'; oc.lineWidth = 3; oc.beginPath(); oc.arc(bx, by, 19, 0, 7); oc.fill(); oc.stroke(); oc.beginPath(); oc.moveTo(bx - 5, by + 17); oc.lineTo(bx, by + 28); oc.lineTo(bx + 6, by + 17); oc.fill(); oc.font = '22px system-ui'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillStyle = '#000'; oc.fillText(EMOS[em.i], bx, by + 1); oc.textBaseline = 'alphabetic'; } }
    // 이름표가 겹치면 위로 비켜 올려요
    if (p.id !== S.me) { for (let k = 0; k < 4 && tags.some(t => Math.abs(t.x - s.x) < 64 && Math.abs(t.y - s.y) < 30); k++) s.y -= 30; tags.push({ x: s.x, y: s.y }); oc.font = 'bold 13px Galmuri, system-ui'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; const t = p.bot ? T('{0} 봇', ROLES[p.role].name) : p.name; oc.strokeText(t, s.x, s.y - 10); oc.fillStyle = pcol(p); oc.fillText(t, s.x, s.y - 10); if (!p.bot && p.rl) { const rk = charRankFor(p.mp), mt = rk.name + ' · Lv.' + p.rl; oc.font = 'bold 10px Galmuri, system-ui'; oc.lineWidth = 3; oc.strokeText(mt, s.x, s.y + 2); oc.fillStyle = rk.color; oc.fillText(mt, s.x, s.y + 2); { const ic = rankIco(rk.t); if (ic) try { oc.drawImage(ic, s.x - oc.measureText(mt).width / 2 - 14, s.y - 9, 12, 12); } catch (x) { } } oc.font = 'bold 13px Galmuri, system-ui'; } { const ty = ROLES[p.role].type; if (ty) { oc.font = 'bold 11px Galmuri, system-ui'; oc.lineWidth = 3; oc.strokeText(ty, s.x, s.y - 24); oc.fillStyle = '#e8e0cc'; oc.fillText(ty, s.x, s.y - 24); const ti = typeFile(ty) ? svgIco('cls/' + typeFile(ty)) : null; if (ti) try { oc.drawImage(ti, s.x - oc.measureText(ty).width / 2 - 14, s.y - 34, 12, 12); } catch (x) { } } } hpBar(s.x, s.y, p, false, p.tm === myTm()); runeMark(s.x + 58, s.y, p.rn); }
    else hpBar(s.x, s.y, p, true);
    if (p.dn) {
      const c = view.project(E.x, 1.5, E.z); oc.lineWidth = 5; oc.strokeStyle = 'rgba(20,10,14,.85)'; oc.beginPath(); oc.arc(c.x, c.y - 30, 16, 0, 7); oc.stroke();
      oc.strokeStyle = '#fff0b0'; oc.beginPath(); oc.arc(c.x, c.y - 30, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.rv / 1.6)); oc.stroke();
      oc.fillStyle = '#ff9c94'; oc.font = 'bold 13px Galmuri, system-ui'; oc.fillText(Math.ceil(p.bl), c.x, c.y - 30);
    }
  }
  // 내 연타 수와 집중 상태
  { const p = sn.pl.find(q => q.id === S.me), E = p && view.ents.get('p' + p.id);
    if (E && !p.dn) { const c = view.project(E.x, 4.1, E.z); oc.lineWidth = 4; oc.strokeStyle = '#140f18';
      if (p.fc) { oc.font = 'bold 13px Galmuri, system-ui'; oc.strokeText(T('집중 · 피해 +50%'), c.x, c.y - 18); oc.fillStyle = '#9ad0ff'; oc.fillText(T('집중 · 피해 +50%'), c.x, c.y - 18); } } }
  // 무너지는 성: 남은 시간과 출구 방향 화살표
  if (sn.w.es && MAP.exit) {
    const left = Math.max(0, Math.ceil(sn.w.es[0])), urg = left <= 10; oc.font = 'bold ' + (urg ? 34 : 28) + 'px Galmuri, system-ui'; oc.lineWidth = 6; oc.strokeStyle = '#140f18';
    const tx = T('출구까지 {0}초', left); oc.strokeText(tx, innerWidth / 2, 96); oc.fillStyle = urg && (performance.now() / 250 | 0) % 2 ? '#ff5a4a' : '#ffd36b'; oc.fillText(tx, innerWidth / 2, 96);
    const p = sn.pl.find(q => q.id === S.me), E = p && view.ents.get('p' + p.id);
    if (E) { const ex = cw(MAP.exit[0]), ez = cw(MAP.exit[1]), d = Math.hypot(ex - E.x, ez - E.z); if (d > 6) { const c = view.project(E.x, 1, E.z), f = view.project(E.x + (ex - E.x) / d * 4, 1, E.z + (ez - E.z) / d * 4), a = Math.atan2(f.y - c.y, f.x - c.x), r = 62;
      oc.save(); oc.translate(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r); oc.rotate(a); oc.fillStyle = '#9af0a8'; oc.strokeStyle = '#140f18'; oc.lineWidth = 3; oc.beginPath(); oc.moveTo(14, 0); oc.lineTo(-8, -10); oc.lineTo(-3, 0); oc.lineTo(-8, 10); oc.closePath(); oc.stroke(); oc.fill(); oc.restore(); } }
  }
  // 피해 숫자
  for (const n of S.nums) { n.t += dt; const s = view.project(n.x, n.y + n.t * 2.2, n.z); oc.globalAlpha = Math.max(0, 1 - n.t / 0.9); oc.font = 'bold ' + Math.round(18 * n.sc) + 'px Galmuri, system-ui'; oc.lineWidth = 4; oc.strokeStyle = '#140f18'; oc.strokeText(n.v, s.x, s.y); oc.fillStyle = n.col; oc.fillText(n.v, s.x, s.y); }
  oc.globalAlpha = 1; S.nums = S.nums.filter(n => n.t < 0.9);
}
// 장을 깼을 때: 명예와 이야기 진행을 저장해요 (한 장에 한 번)
function clearChapter() {
  if (S.cleared) return S.lastH || 0; S.cleared = true;
  const h = S.lastH = awardHonor() || 0, me = myP(), ci = chapterIndex();
  if (S.snap && S.snap.wk) return h;
  if (me) { SAVE.clears[me.role] = Math.max(SAVE.clears[me.role] || 0, ci + 1); if (!S.everDown) unlock('nodown'); if (ROLE_IDS.every(r => SAVE.clears[r])) unlock('all4'); }
  if (ci === 0) unlock('boss'); else unlock('ch' + (ci + 1));
  if (S.flagGot) { SAVE.flags[ci] = 1; unlock('flag1'); if (CHAPTERS.every((c, i) => SAVE.flags[i])) unlock('flags'); toast(T('기사단 깃발을 로비 벽에 걸었어요.'), 3600); }
  SAVE.chMax = Math.max(SAVE.chMax | 0, ci + 1); save();
  return h;
}
// 우승 화면: 이긴 사람이 크게 나와요. '순위 보기'를 누르면 전체 순위표로 가요
/* ---------- 하이라이트: 내가 쓰러뜨린 장면(연속·위기)을 짧게 저장해 두었다가 경기가 끝나면 다시 보여 줘요 ---------- */
const HL = { buf: [], ev: [], clips: [], pend: null, kl: 0, kt: [], acc: 0 };
function hlReset() { HL.buf = []; HL.ev = []; HL.clips = []; HL.pend = null; HL.kl = 0; HL.kt = []; HL.acc = 0; S.replay = null; }
// 하이라이트용 복사: 상태 묶음은 매 단계 새로 만들어지니 통째로 깊은 복사(JSON)할 필요 없이,
// 살아 있는 게임 객체를 그대로 가리키는 칸(축복 목록·점수·명예)과 화면에서 고쳐 쓰는 플레이어 칸만 따로 복사해요
function snapKeep(sn) {
  const c = Object.assign({}, sn);
  c.pl = sn.pl.map(p => Object.assign({}, p, { cd: p.cd.slice(), b: Array.isArray(p.b) ? p.b.slice() : p.b }));
  if (Array.isArray(sn.mk)) c.mk = sn.mk.slice();
  if (sn.bless && typeof sn.bless === 'object') c.bless = Object.assign({}, sn.bless);
  if (sn.honor && typeof sn.honor === 'object') c.honor = Object.assign({}, sn.honor);
  return c;
}
function hlTick(dt, t) {
  const sn = S.snap; if (!sn || sn.ph !== 'play' || sn.rg || S.replay) return;
  HL.acc += dt; if (HL.acc < 0.1) return; HL.acc -= 0.1;
  const me = myP(), fr = { s: snapKeep(sn), ev: HL.ev }; HL.ev = []; HL.buf.push(fr); if (HL.buf.length > 40) HL.buf.shift();
  if (HL.pend) { HL.pend.post.push(fr); if (HL.pend.post.length >= HL.pend.need) { const c = HL.pend; HL.pend = null; HL.clips.push({ fr: c.pre.concat(c.post), score: c.score, tri: c.tri }); if (HL.clips.length > 3) HL.clips.splice(HL.clips.indexOf(HL.clips.slice().sort((a, b) => a.score - b.score)[0]), 1); } }
  if (me) {
    const kl = me.kl | 0;
    if (kl > HL.kl) {
      HL.kl = kl; HL.kt = HL.kt.filter(x => t - x < 8); HL.kt.push(t);
      const tri = HL.kt.length >= 3, sc = HL.kt.length * 3 + (tri ? 50 : 0) + (me.hp < me.mx * 0.3 ? 2 : 0) + (me.cb > 0 ? 1 : 0);
      if (HL.pend) { HL.pend.score = Math.max(HL.pend.score, sc); if (tri) HL.pend.tri = true; HL.pend.need = Math.min(30, HL.pend.post.length + 10); }
      else HL.pend = { pre: HL.buf.slice(-30, -1), post: [fr], need: 10, score: sc, tri };
    }
  }
}
function hlFlush() { if (!HL.pend) return; const c = HL.pend; HL.pend = null; if (c.pre.length + c.post.length >= 8) HL.clips.push({ fr: c.pre.concat(c.post), score: c.score, tri: c.tri }); }   // 경기가 끝나 마무리하지 못한 장면도 저장해요
function hlPlay(tri, back) {
  const pool = tri ? HL.clips.filter(c => c.tri) : HL.clips; if (!pool.length) return; const best = pool.slice().sort((a, b) => b.score - a.score || b.fr.length - a.fr.length)[0];
  S.replay = { fr: best.fr, i: 0, acc: 0, fin: S.snap, back }; show(''); $('hlBar').classList.add('on');
}
function hlEnd() { const R = S.replay; if (!R) return; S.replay = null; S.snap = R.fin; $('hlBar').classList.remove('on'); bigMsg('', '', 0); show(R.back || 'sWin'); }
function hlFrame(dt, t) {
  const R = S.replay; R.acc += dt;
  while (R.acc >= 0.1 && R.i < R.fr.length - 1) { R.acc -= 0.1; R.i++; for (const e of R.fr[R.i].ev) onEvent(e); }
  if (R.i >= R.fr.length - 1 && R.acc >= 0.5) { hlEnd(); return; }
  const f = R.fr[R.i]; S.snap = f.s; view.sync(f.s, S.me, dt, t, false);
}
$('hlSkip').onclick = () => { SFX.play('click'); hlEnd(); };
// 승리한 팀 모두가 차례로 무기를 높이 치켜들어요 (0.15초씩 어긋나게)
function teamCheer(sn) {
  (S.winTeam || []).forEach((id, i) => setTimeout(() => { const q = sn.pl.find(z => z.id === id); view.pose(id, 'rally'); if (q) { view.burst(q.x, 2.5, q.z, 0xffe08a, 14, 6, 0.8, 0.14); if (i === 0) view.flash(q.x, q.z, 0xffe08a, 140); } }, i * 150));
}
function showWin() {
  S.resultShown = true; bigMsg('', '', 0); achBars(); const h = S.lastH = awardHonor() || 0, sn = S.snap, mine = myP(), wt = sn.wtm, won = mine && mine.tm === wt;
  if (won) { unlock('win'); SAVE.wins = SAVE.wins || {}; SAVE.wins[mine.role] = 1; save(); if (ROLE_IDS.every(r => SAVE.wins[r])) unlock('winall'); if (!S.range && sn.pv) { SAVE.mapWins = SAVE.mapWins || {}; SAVE.mapWins[CH.id] = 1; save(); if (CHAPTERS.filter(c => c.pvp).every(c => SAVE.mapWins[c.id])) unlock('maps'); if ((sn.mt | 0) > 0 && sn.mt <= 300) unlock('fast'); if (S.mode === 'quick' && (sn.mt | 0) > 0 && sn.mt <= 180) unlock('blitz3'); } }
  if (mine && mine.kl >= 3) unlock('kill3');
  if (won && mine && !(mine.dth | 0)) unlock('flawless');
  const row = p => `<tr${p.id === S.me ? ' style="background:#2a2014"' : ''}><td style="color:${ROLES[p.role].color}">${roleImg(p.role, 16)}${ROLES[p.role].name}</td><td>${esc(p.id === S.me ? T('나') : p.bot ? T('봇') : p.name)}${!p.bot && p.rl ? ` <small style="color:${charRankFor(p.mp).color}">${rankImg(charRankFor(p.mp), 13)}${charRankFor(p.mp).name} · Lv.${p.rl}</small>` : ''}</td><td>${p.kl | 0}</td><td>${p.dth | 0}</td><td>${p.as | 0}${p.fa ? ` <small title="${T('다리가 무너질 때 떨어진 상대를 도운 횟수')}">(${T('낙사 {0}', p.fa)})</small>` : ''}</td></tr>`;
  const tab = t => `<div><h3 style="color:${hex(TEAMS[t].c)}">${tmName(t)}${t === wt ? ' · ' + T('승리') : ''}</h3><table><tr><th>${T('직업')}</th><th>${T('이름')}</th><th>${T('쓰러뜨림')}</th><th>${T('쓰러짐')}</th><th>${T('도움')}</th></tr>${sn.pl.filter(p => p.tm === t).map(row).join('')}</table></div>`;
  const top3 = sn.pl.slice().sort((a, b) => (b.kl | 0) - (a.kl | 0)).slice(0, 3), pod = [[1, 'd8d8e0', 46], [0, 'ffd36b', 62], [2, 'c8884a', 36]].filter(([i]) => top3[i]).map(([i, c, hh]) => { const q = top3[i]; return `<div style="flex:1;text-align:center"><div style="font-size:12px;color:${ROLES[q.role].color}">${ROLES[q.role].name}</div><div style="font-size:12px;margin:2px 0 4px">${esc(q.id === S.me ? T('나') : q.bot ? T('봇') : q.name)}</div><div style="height:${hh}px;background:#${c};color:#201810;font-weight:700;line-height:${hh}px;border-radius:4px 4px 0 0">${q.kl | 0} · ${q.dth | 0}</div></div>`; }).join('');
  $('winBox').innerHTML = `<div class="wt" style="color:${won ? '#ffd36b' : '#ff6a5a'}">${won ? T('승리!') : T('패배')}</div><div class="ws">${S.snap.tf.length === 7 ? T('깃발 일곱 개를 모두 차지했어요') : T('깃발 {0}개를 모두 차지했어요', S.snap.tf.length)}</div><div class="pod">${pod}</div><div class="rk">${tab(0)}${tab(1)}</div><div class="tc">${T('받은 tC {0}', '<b style="color:#ffd36b">' + h + '</b>')} · ${T('지금 tC {0}', SAVE.honor)} · ${T('경험치 +{0}', S.lastXp | 0)}${S.lastLv ? ' · ' + T('레벨 {0} 달성!', S.lastLv) : ''}</div>${S.dailyGain ? `<div class="tc">${T('일일 임무 완료')}: ${(S.lastDaily || []).join(', ')} · <b style="color:#ffd36b">+${S.dailyGain} tC</b></div>` : ''}${S.lastRt ? `<div class="tc">${T('랭킹 점수 {0}', (S.lastRt.gain >= 0 ? '+' : '') + S.lastRt.gain)} · <b style="color:${charRankFor(S.lastRt.total).color}">${S.lastRt.total}${T('점')} · ${rankImg(charRankFor(S.lastRt.total), 18)}${charRankFor(S.lastRt.total).name}</b></div>` : ''}${S.lastMp ? `<div class="tc">${T('마스터리 +{0}', '<b style="color:#ffd36b">' + S.lastMp.gain + '</b>')} (${T('처치 {0}×{1}', S.lastMp.k, MASTERY_PT.kill)} + ${T('도움 {0}×{1}', S.lastMp.a, MASTERY_PT.assist)} + ${T('괴물 {0}×{1}', S.lastMp.mk | 0, MASTERY_PT.mon)} + ${T('완주 {0}', MASTERY_PT.match)}${S.lastMp.won ? ' + ' + T('승리 {0}', MASTERY_PT.win) : ''}${S.lastMp.sp ? ' + 🔥' + T('{0}연승 +{1}', S.lastMp.st, S.lastMp.sp) : ''})${S.lastMp.mul !== 1 ? ' × ' + T('모드 배율 {0}', +(S.lastMp.mul).toFixed(3)) : ''} · <b style="color:${charRankFor(S.lastMp.total).color}">${rankImg(charRankFor(S.lastMp.total), 18)}${charRankFor(S.lastMp.total).name}</b>${S.lastMp.up ? ' ' + T('계급 올랐어요!') : ''}</div>` : ''}`;
  $('winBox').classList.toggle('me', !!won);
  $('winBack').onclick = () => { SFX.play('click'); if (S.priv && (S.net === 'host' || S.net === 'guest')) backToRoom(); else endToLobby(''); };
  hlFlush(); { const old = $('winHl'); if (old) old.remove(); if (HL.clips.length) { const b = document.createElement('button'); b.className = 'btn gold'; b.id = 'winHl'; b.textContent = T('하이라이트 보기'); b.onclick = () => { SFX.play('click'); hlPlay(); }; $('winBack').before(b); } }
  setHud(false); show('sWin');
  if (mine) { const E = view.ents.get('p' + sn.win); if (E) view.burst(E.x, 1.5, E.z, 0xffd36b, 30, 8, 0.8, 0.14); }
}
function showResult() {
  S.resultShown = true; bigMsg('', '', 0); const h = awardHonor() || S.lastH || 0, sn = S.snap, wt = sn.wtm, mine0 = myP();
  const row = p => `<tr${p.id === S.me ? ' style="background:#2a2014"' : ''}><td style="color:${ROLES[p.role].color}">${roleImg(p.role, 16)}${ROLES[p.role].name}</td><td>${esc(p.id === S.me ? T('나') : p.bot ? T('봇') : p.name)}${!p.bot && p.rl ? ` <small style="color:${charRankFor(p.mp).color}">${rankImg(charRankFor(p.mp), 13)}${charRankFor(p.mp).name} · Lv.${p.rl}</small>` : ''}</td><td>${p.kl}</td><td>${p.dth}</td><td>${p.as | 0}${p.fa ? ` <small title="${T('다리가 무너질 때 떨어진 상대를 도운 횟수')}">(${T('낙사 {0}', p.fa)})</small>` : ''}</td></tr>`;
  const tab = t => `<h3 style="color:${hex(TEAMS[t].c)}">${tmName(t)}${t === wt ? ' · ' + T('승리') : ''}</h3><table><tr><th>${T('직업')}</th><th>${T('이름')}</th><th>${T('쓰러뜨림')}</th><th>${T('쓰러짐')}</th><th>${T('도움')}</th></tr>${sn.pl.filter(p => p.tm === t).map(row).join('')}</table>`;
  const top3 = sn.pl.slice().sort((a, b) => (b.kl | 0) - (a.kl | 0)).slice(0, 3), pod = [[1, 'd8d8e0', 58], [0, 'ffd36b', 78], [2, 'c8884a', 44]].filter(([i]) => top3[i]).map(([i, c, hh]) => { const q = top3[i]; return `<div style="flex:1;text-align:center"><div style="font-size:12px;color:${ROLES[q.role].color}">${ROLES[q.role].name}</div><div style="font-size:12px;margin:2px 0 4px">${esc(q.id === S.me ? T('나') : q.bot ? T('봇') : q.name)}</div><div style="height:${hh}px;background:#${c};color:#201810;font-weight:700;line-height:${hh}px;border-radius:4px 4px 0 0">${q.kl | 0} · ${q.dth | 0}</div></div>`; }).join('');
  $('result').innerHTML = `<div class="big">${mine0 && mine0.tm === wt ? T('승리') : T('패배')}</div><div style="display:flex;align-items:flex-end;gap:8px;margin:8px 0 14px">${pod}</div>${tab(0)}${tab(1)}<p>${T('받은 tC {0}', '<b style="color:#ffd36b">' + h + '</b>')} · ${T('지금 tC {0}', SAVE.honor)}</p><div class="row"><button class="btn gold" id="resBack">${T('로비로')}</button></div>`;
  $('resBack').onclick = () => endToLobby('');
  { const old = $('resTri'); if (old) old.remove(); hlFlush(); if (HL.clips.some(c => c.tri)) { const b = document.createElement('button'); b.className = 'btn gold'; b.id = 'resTri'; b.textContent = T('트리플 킬 다시 보기'); b.onclick = () => { SFX.play('click'); hlPlay(true, 'sResult'); }; $('resBack').before(b); } }
  if (S.lastRep && !S.rpl) $('result').insertAdjacentHTML('beforeend', '<p class="note">' + T('이 경기는 리플레이로 저장됐어요. (플레이 → 리플레이)') + '</p>');
  setHud(false); show('sResult');
}

/* ---------- 메인 루프 ---------- */
// 규칙은 1초에 30번 돌아요. 그 사이 화면은 직전 위치와 지금 위치 사이를 이어서 그려 부드럽게 움직여요.
function posMap(G) { const m = new Map(); for (const a of [G.players, G.enemies, G.projs]) for (const o of a) m.set(o.id, [o.x, o.z]); return m; }
function smoothSnap(sn, G, prev, al) {
  if (!prev) return; const cur = new Map(); for (const a of [G.players, G.enemies, G.projs]) for (const o of a) cur.set(o.id, o);
  for (const a of [sn.pl, sn.en, sn.pr]) for (const o of a) { const c = cur.get(o.id), p = prev.get(o.id); if (!c) continue; if (!p || Math.abs(c.x - p[0]) + Math.abs(c.z - p[1]) > 3) { o.x = c.x; o.z = c.z; continue; } o.x = p[0] + (c.x - p[0]) * al; o.z = p[1] + (c.z - p[1]) * al; }
}
// 배경음악: 화면 밖(로비, 이야기)은 로비 곡, 기사단장의 방에서 싸우는 동안은 보스 곡, 나머지 던전은 동굴 곡
function musicTick(dt, now) {
  const sn = S.snap, playing = !!sn && S.scr === '' && sn.ph === 'play';
  const want = !playing ? 'lobby' : (sn.w.boss && !sn.w.bd && S.area === MAP.areas.findIndex(a => a.boss) ? 'boss' : 'dungeon');
  MUS.tick(window.__introSongDone ? want : null, dt, now);   // 인트로 곡이 끝날 때까지 다른 곡은 기다려요 (그 뒤엔 인트로 도중이라도 로비 곡)
}
addEventListener('pointerdown', () => MUS.kick()); addEventListener('keydown', () => MUS.kick());
let lastT = performance.now();
// 방장이 다른 탭을 보거나 창을 내려도 친구들의 판이 멈추지 않게, 화면이 가려진 동안에는 따로 도는 시계로 규칙만 돌려요 (그리기는 쉬어요)
let bgW = null, bgLast = 0;
function hostBgTick() {
  if (!document.hidden || !S.G || S.net !== 'host' || S.rpl || !S.snap || S.snap.ph === 'won') { bgLast = 0; return; }
  const now = performance.now(), dt = bgLast ? Math.min(1, (now - bgLast) / 1000) : 0, h = 1 / 30; bgLast = now;
  if (S.rin[S.me]) S.rin[S.me] = {};   // 방장 본인은 화면을 안 보는 동안 가만히 서 있어요
  S.acc += dt; let st = false;
  while (S.acc >= h) {
    S.acc -= h; st = true; RP.recPre(S.G, S.rin); step(S.G, h, S.rin);
    for (const pid in S.rin) { const r = S.rin[pid]; r.q = r.e = r.r = r.roll = r.skip = r.atkR = r.rcl = 0; }
    for (const e of S.G.ev) (S.netEv || (S.netEv = [])).push(e); S.G.ev.length = 0;
  }
  if (st) { S.prevPos = posMap(S.G); S.snap = snapshot(S.G); bcast({ t: 's', S: S.snap, ev: S.netEv || [] }); S.netEv = []; }
}
document.addEventListener('visibilitychange', () => {
  if (bgW) { try { bgW.terminate ? bgW.terminate() : clearInterval(bgW); } catch (e) { } bgW = null; } bgLast = 0;
  if (!document.hidden || !S.G || S.net !== 'host') return;
  try { bgW = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); bgW.onmessage = hostBgTick; } catch (e) { bgW = setInterval(hostBgTick, 250); }
});
let lastF = 0, fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  // 최적화를 켜면 1초에 30번만 그려요 (휴대폰 발열·배터리)
  if (FPS_CAP && now - lastF < 1000 / FPS_CAP - 2) return; lastF = now;
  { const fb = $('fpsBox'); if (SAVE.set.fps) { fpsN++; if (now - fpsT >= 500) { fb.textContent = Math.round(fpsN * 1000 / (now - fpsT)) + ' FPS'; fpsN = 0; fpsT = now; } if (fb.style.display !== 'block') fb.style.display = 'block'; } else if (fb.style.display !== 'none') fb.style.display = 'none'; }   // 설정에서 켜면 오른쪽 위에 FPS를 보여줘요
  const raw = now - lastT; lastT = now; const dt = Math.min(0.05, raw / 1000);
  if (now - (S.ambN || 0) > 1000) { S.ambN = now; SFX.ambient(inGame() && S.scr === '' && S.snap && S.snap.ph === 'play' ? CH.theme : ''); }
  // 방장 컴퓨터가 느리면(화면 간격이 길게 이어지면) 스스로 가벼운 모드로 바꿔요: 전송 줄이기, 봇 판단 줄이기, 가벼운 화질 (규칙은 그대로)
  if (S.G && S.net === 'host' && S.scr === '' && !S.lite) { S.fAvg = (S.fAvg || 16) * 0.95 + Math.min(raw, 100) * 0.05; if (S.fAvg > 38) { S.slowN = (S.slowN | 0) + 1; if (S.slowN > 180) { S.lite = true; S.G.lite = true; try { view.setLow(true); } catch (e) { } toast('컴퓨터가 느려서 가벼운 모드로 바꿨어요. 친구 화면은 그대로예요.', 3600); } } else S.slowN = 0; }
  // 모든 기기: 화면이 계속 느리면 설정의 「최적화」를 한 번만 권해요
  if (!lowHintDone && inGame() && S.scr === '' && !SAVE.set.opt) { S.hintAvg = (S.hintAvg || 16) * 0.95 + Math.min(raw, 100) * 0.05; S.hintN = S.hintAvg > 45 ? (S.hintN | 0) + 1 : 0; if (S.hintN > 90) { lowHintDone = true; try { localStorage.setItem('tc_lowHint', '1'); } catch (e) { } SAVE.set.opt = 1; try { if (window.FFPerf) FFPerf.set({ low: true, fx: 'low', fps: 30 }); } catch (e) { } save(); perfApply(); toast(T('화면이 느려서 낮은 사양 설정으로 바꿨어요. 설정의 「최적화」에서 되돌릴 수 있어요.'), 5000); } }   // 처음 몇 초의 화면 간격을 재서 느리면 스스로 낮춰요 (기기당 한 번)
 const t = (now - S.t0) / 1000;
  if (S.replay) { hlFrame(dt, t); view.tick(dt, t); view.render(); oc.clearRect(0, 0, innerWidth, innerHeight); return; }
  musicTick(dt, now);
  if (S.snap && (S.G || S.net === 'guest') && S.scr !== 'sLobby' && S.scr !== 'sRoom') {
    const me = myP();
    // 귀환 중에는 (나·아군·상대 모두) 몸 둘레로 민트색 빛이 솟구쳐요
    S.rcFx = S.rcFx || {};
    for (const q of S.snap.pl) { if (!(q.rct > 0) || q.dd) continue; const E = view.ents.get('p' + q.id); if (!E) continue; const n0 = S.rcFx[q.id] || 0; if (now - n0 > 110) { S.rcFx[q.id] = now; view.rise(E.x, E.z, 0x7dffd8, 8, 0.9, 0.9, 7); if (now - (S.rcFx[q.id + "r"] || 0) > 700) { S.rcFx[q.id + "r"] = now; view.ring(E.x, E.z, 1.6, 0x7dffd8, 0.6); } } }
    const inp = me && !S.rpl ? gatherInput(me) : {};
    if (S.G) {
      // 방장·혼자: 규칙을 직접 돌려요
      // 한 번 누르는 입력은 규칙이 실제로 돌 때까지 모아 둬요 (화면이 규칙보다 자주 그려져도 눌림이 사라지지 않게)
      if (!S.rpl) { const pr = S.rin[S.me]; if (pr) for (const k of ['q', 'e', 'r', 'roll', 'skip', 'atkR', 'rcl']) inp[k] = inp[k] || pr[k]; S.rin[S.me] = inp; }
      if (S.slowT > 0) S.slowT -= dt;
      S.acc += dt * (S.rpl ? S.rpl.sp : S.slowT > 0 ? 0.35 : 1); const h = 1 / 30;
      while (S.acc >= h) {
        S.acc -= h; S.prevPos = posMap(S.G); S.stepped = true;
        if (S.rpl) { if (RP.playDone(S.rpl)) { S.acc = 0; break; } const ri = RP.playPre(S.rpl); step(S.G, h, ri); RP.playPost(ri); } else { RP.recPre(S.G, S.rin); step(S.G, h, S.rin); }
        if (!S.rpl) for (const pid in S.rin) { const r = S.rin[pid]; r.q = r.e = r.r = r.roll = r.skip = r.atkR = r.rcl = 0; }
        for (const e of S.G.ev) { S.evq.push(e); if (S.net === 'host') (S.netEv || (S.netEv = [])).push(e); }
        S.G.ev.length = 0;
      }
      // 규칙이 새로 돌았을 때만 상태를 새로 만들고, 아니면 이어 그리기만 해요
      if (S.stepped || !S.snap) { S.snap = snapshot(S.G); S.stepped = false; if (RP.recOn() && S.snap.ph === 'won') { const rp = RP.recFinish(S.G, S.snap); if (rp) { S.lastRep = rp; RP.repSave(rp).catch(() => { }); } } } smoothSnap(S.snap, S.G, S.prevPos, S.acc / h);
      if (S.net === 'host') { S.sendAcc += dt; if (S.sendAcc >= 1 / (S.lite || (S.G && S.G.players.length > 12) ? 12 : SNAP_HZ)) { S.sendAcc = 0; bcast({ t: 's', S: S.snap, ev: S.netEv || [] }); S.netEv = []; } }
    } else if (me) {
      // 게스트: 내 이동은 바로, 나머지는 방장에게 보내요
      if (!S.local || S.local.ri !== S.snap.ri) S.local = { x: me.x, z: me.z, ri: S.snap.ri, roll: 0, rollCd: 0 };
      localMove(me, inp, dt);
      S.sendAcc += dt; const o = S.pend || (S.pend = {}); o.q = o.q || inp.q; o.e = o.e || inp.e; o.r = o.r || inp.r; o.roll = o.roll || inp.roll; o.skip = o.skip || inp.skip; o.atkR = o.atkR || inp.atkR; o.rcl = o.rcl || inp.rcl;
      if (S.sendAcc >= 1 / 30) { S.sendAcc = 0; send({ t: 'i', rsp: inp.rsp, px: +S.local.x.toFixed(2), pz: +S.local.z.toFixed(2), aim: inp.aim, ax: inp.ax, az: inp.az, atk: !!inp.atk, f: !!inp.f, q: o.q, e: o.e, r: o.r, roll: o.roll, skip: o.skip, atkR: o.atkR, rcl: o.rcl }); S.pend = {}; }
      me.x = S.local.x; me.z = S.local.z; if (S.local.roll > 0) me.ro = 1; if (inp.aim != null) me.a = inp.aim;
    }
    syncScene();
    const ph = S.snap.ph;
    if (ph === 'intro') { paintIntro(); view.sync(S.snap, S.me, dt, t, !!S.G); }
    else {
      for (const e of S.evq) { onEvent(e); if (HL.ev.length < 400) HL.ev.push(e); } S.evq.length = 0;
      hlTick(dt, t); specTick(me); if (ph === 'won' && S.winId) view.camId = S.winId; view.sync(S.snap, S.me, dt, t, !!S.G); paintHud(); finalCheck(S.snap); paintBless();
      if (ph === 'won') { S.wonT += dt; S.winPoseT = (S.winPoseT || 0) + dt; if (S.winPoseT > 1.2 && S.winTeam && S.winTeam.length) { S.winPoseT = 0; teamCheer(S.snap); } if (S.winPoseT > 1.2 && S.winId) { S.winPoseT = 0; view.pose(S.winId, 'rally'); const w = S.snap.pl.find(q => q.id === S.winId); if (w) view.burst(w.x, 2.5, w.z, 0xffe08a, 16, 6, 0.8, 0.14); } if (S.wonT >= 1.6 && !S.resultShown) showWin(); }
    }
    S.evq.length = 0;
  }
  // 서버 방장(?dedicated=1)에 사람이 한 명도 없으면 그리기를 쉬어요 (규칙 계산은 위에서 그대로 돌아서 경기 시계는 안 느려져요). 사람이 들어오면 바로 다시 그려요
  // 서버 방장(?dedicated=1): 화면을 보는 사람이 없으니, 사람이 없으면 아예 안 그리고 있어도 1초에 한 번만 그려서 마지막 그림을 그대로 둬요 (규칙 계산은 위에서 매 프레임 그대로 돌아요)
  if (S.srv) { if (!S.slots.some(q => !q.srv && !q.bot)) return; S.lazyT = (S.lazyT || 0) + raw / 1000; if (S.lazyN && S.lazyT < 1) return; S.lazyT = 0; S.lazyN = 1; }
  view.tick(dt, t); view.render(); nightDraw(dt);
  if (S.snap && S.snap.ph !== 'intro' && $('hud').classList.contains('on')) drawOverlay(dt); else oc.clearRect(0, 0, innerWidth, innerHeight);
}
requestAnimationFrame(frame);

// 시험용: ?test=1 로 바로 혼자 원정을 시작해요 (화면 확인용). &skip=1 이야기 건너뛰기, &room=구역 번호
// 내 컴퓨터에서 열었을 때만 돼요 (배포된 주소에서는 잠긴 장이 열리지 않게)
const DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if (DEV) window.__T = { paintRoom, unlock, achBars, HL, showResult, hlPlay, onEvent, SAVE, paintSettings, step, relBasic, aimedSkill, mouse, once, TOUCH, S, menu, beginGame, startHost, startMatch, startGuest, view, CH };
if (DEV && qs.get('test')) {
  const r = qs.get('role') || 'knight'; SAVE.role = r;
  S.net = 'solo'; S.slots = [meSlot()]; newBots(); S.botN = +(qs.get('bots') || 5);
  S.chSel = +(qs.get('ch') || 1) - 1;
  beginGame(); const ri = +(qs.get('room') || 0);
  if (qs.get('skip')) { S.G.phase = 'play'; S.G.phaseT = 0; }
  if (ri) { const A = MAP.areas[ri], [x, y, w, h] = A.r[0]; const c = A.boss ? { x: cw(MAP.boss[0]), z: cw(MAP.boss[1] + 6) } : { x: (x + w / 2) * CS, z: (y + h - 1.5) * CS }; S.G.players.forEach((p, i) => { p.x = c.x + (i - 1.5) * 1.6; p.z = c.z; mapCollide(p, 0.6); }); }
  window.__S = S;
}
if (DEV && qs.get("dbg")) { window.__S = S; window.__view = view; }

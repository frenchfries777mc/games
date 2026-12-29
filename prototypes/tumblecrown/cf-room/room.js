// Tumble Crown 방 서버 (Cloudflare Durable Object) · © 2026 Frenchfries777 · CC BY-NC-ND 4.0
// 오라클 방(tc-host)과 같은 규칙으로 방장 일을 해요: 대기실·직업 고르기·봇 채우기·경기 진행·상태 전송 (화면 없이 규칙만 돌아요)
// makeSim()은 build.mjs가 앞에 붙여 줘요 (방마다 규칙 복사본을 따로 만들어요)
const H = 1 / 30, PICK_T = 25, FILL_T = 15, SNAP_HZ = 20, MAX_MIN = 30;
const MODE_KEYS = { r: 'rank', h: 'hyper', q: 'normal', k: 'quick', d: 'duel' };
const PINGK = { go: 1, danger: 1, crowd: 1, flag: 1, mon: 1 };
const EMOS = 4;

function posMap(G) { const m = new Map(); for (const a of [G.players, G.enemies, G.projs]) for (const o of a) m.set(o.id, [o.x, o.z]); return m; }
function smoothSnap(sn, G, prev, al) {
  if (!prev) return; const cur = new Map(); for (const a of [G.players, G.enemies, G.projs]) for (const o of a) cur.set(o.id, o);
  for (const a of [sn.pl, sn.en, sn.pr]) for (const o of a) { const c = cur.get(o.id), p = prev.get(o.id); if (!c) continue; if (!p || Math.abs(c.x - p[0]) + Math.abs(c.z - p[1]) > 3) { o.x = c.x; o.z = c.z; continue; } o.x = p[0] + (c.x - p[0]) * al; o.z = p[1] + (c.z - p[1]) * al; }
}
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

export class Room {
  // name: 'q1' 처럼 모드 글자 + 번호. onEmpty: 사람이 모두 나가 방을 닫을 때 부르는 함수
  constructor(name, onEmpty) {
    this.name = name; this.mode = MODE_KEYS[name[0]] || 'normal'; this.onEmpty = onEmpty || (() => { });
    this.X = makeSim(); this.cap = this.X.MODES[this.mode].cap || 10; this.noBots = !!this.X.MODES[this.mode].noBots;
    this.reset(); this.last = 0;
  }
  reset() {
    this.conns = new Map(); this.socks = new Set(); this.slots = []; this.rdy = {}; this.ph = 'wait'; this.pickT = 0; this.bans = null; this.fillT = 0;
    this.G = null; this.rin = {}; this.netEv = []; this.snap = null; this.prevPos = null; this.acc = 0; this.sendAcc = 0; this.stepped = false; this.lobAcc = 0;
    this.newBots(); this.startAt = 0; this.wonAt = 0; this.lastLeft = null; this.lastFill = null;
  }
  newBots() { this.botRoles = this.X.ROLE_IDS.slice().sort(() => Math.random() - 0.5); this.botSeed = (Math.random() * 1e9) | 0; }

  /* ---------- 연결 ---------- */
  attach(sock, now) {
    const c = { sock, uid: '', n: 0, nT: 0, open: true, at: now || Date.now() };
    this.socks.add(c); return c;
  }
  send(c, d) { if (c.open) try { c.sock.send(JSON.stringify(d)); } catch (e) { } }
  bcast(d) { const s = JSON.stringify(d); for (const c of this.conns.values()) if (c.open) try { c.sock.send(s); } catch (e) { } }
  deny(c, why, extra) { this.send(c, Object.assign({ t: 'deny', why }, extra || {})); setTimeout(() => { try { c.sock.close(); } catch (e) { } }, 300); }
  lobbyMeta() {
    return { t: 'lobby', slots: this.slots.map(s => ({ bot: s.bot ? 1 : 0, role: s.role, uid: s.uid, aid: s.aid || '', name: s.name, ti: s.ti || '', col: s.col, rd: this.rdy[s.uid] ? 1 : 0, srv: 0 })), bots: 0, code: '', ch: 0, wk: 0, ph: this.ph, cap: this.cap, pub: 1, priv: 0, pt: this.pickT, bn: this.bans || 0, ft: this.ph === 'wait' && this.fillT > 0 ? Math.max(0, Math.ceil(FILL_T - this.fillT)) : -1 };
  }
  hostLobby() { this.bcast(this.lobbyMeta()); }

  onMessage(c, raw, now) {
    if (typeof raw !== 'string' || raw.length > 3000) return;
    now = now || Date.now(); if (now - c.nT > 1000) { c.nT = now; c.n = 0; } if (++c.n > 90) return;   // 초당 90개까지만 받아요
    let d; try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    if (d.t === 'pg') { this.send(c, { t: 'pg', c: d.c }); return; }   // 핑 재기
    const X = this.X;
    if (d.t === 'hello') { if (!c.uid) this.hello(c, d); return; }
    const uid = c.uid; if (!uid) return;
    const G = this.G;
    if (d.t === 'rdy' && !G && this.ph === 'pick') { this.rdy[uid] = !this.rdy[uid]; this.hostLobby(); }
    else if (d.t === 'ping' && G) { const p = G.players.find(q => q.uid === uid); if (p && !p.dead && (p.pgT || 0) < G.t && isFinite(d.x) && isFinite(d.z)) { p.pgT = G.t + 2; G.ev.push({ k: 'ping', id: p.id, tm: p.team, x: +d.x, z: +d.z, pk: PINGK[d.pk] ? d.pk : 'go' }); if (!PINGK[d.pk] || d.pk === 'go') X.callBots(G, p.team, +d.x, +d.z); } }
    else if (d.t === 'pick' && !G && this.ph === 'pick') { c.mp = Math.max(0, Math.min(99999, d.mp | 0)); c.rl = Math.max(0, Math.min(10, d.rl | 0)); const sl = this.slots.find(s => s.uid === uid); if (sl) { if (X.ROLES[d.role]) sl.role = d.role; const col = +d.col | 0; if (X.COLORS[col] && !this.slots.some(s => s !== sl && s.col === col)) sl.col = col; this.hostLobby(); } }
    else if (d.t === 'i' && G) { const pid = c.pid; if (!pid) return; const r = this.rin[pid] || (this.rin[pid] = {}); d = cleanInp(d); const once = { q: r.q || d.q, e: r.e || d.e, r: r.r || d.r, roll: r.roll || d.roll, skip: r.skip || d.skip, atkR: r.atkR || d.atkR, rcl: r.rcl || d.rcl }; Object.assign(r, d, once); }
    else if (d.t === 'chat' && G) { const p = G.players.find(q => q.uid === uid && !q.bot); if (!p) return; const t = String(d.m || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!t || (p.chT || 0) > G.t) return; p.chT = G.t + 0.8; G.ev.push({ k: 'chat', id: p.id, tm: p.team, n: p.name, m: t }); }
    else if (d.t === 'emo' && G) { const p = G.players.find(q => q.uid === uid && !q.bot); if (!p) return; const i = d.i | 0; if (!(i >= 0 && i < EMOS) || (p.emT || 0) > G.t) return; p.emT = G.t + 1.2; G.ev.push({ k: 'emo', id: p.id, i }); }
    else if (d.t === 'ban' && !G && this.ph === 'pick' && this.bans) { const t = this.capOf(uid); if (t >= 0) this.setBan(t, d.role); }
    else if (d.t === 'sur' && G) { const p = G.players.find(q => q.uid === uid && !q.bot); if (p) X.surVote(G, p); }
  }

  hello(c, d) {
    const X = this.X;
    if ((d.ver && d.ver !== X.VERSION) || (d.bld && d.bld !== X.BUILD)) { this.deny(c, '버전이 달라요.', { ver: X.VERSION, bld: X.BUILD }); return; }
    const uid = String(d.uid || '').slice(0, 20), name = String(d.name || '기사').slice(0, 15);
    if (!uid) { this.deny(c, '들어갈 수 없어요.'); return; }
    { const old = this.conns.get(uid); if (old && old !== c && old.open) { this.deny(c, '이미 접속 중인 사용자예요.'); return; } }
    c.uid = uid; c.name = name; c.aid = /^[0-9a-f-]{36}$/i.test(String(d.aid || '')) ? String(d.aid) : ''; c.cos = cleanCos(d.cos); c.mp = Math.max(0, Math.min(99999, d.mp | 0)); c.rl = Math.max(0, Math.min(10, d.rl | 0));
    const rk = X.CHAR_RANKS[d.tk | 0]; c.ti = /^\d{4}-\d{2}$/.test(String(d.ti || '')) && rk ? d.ti + ' 시즌 ' + rk.name : '';
    const G = this.G;
    if (G) {   // 진행 중: 내 자리로 돌아오거나, 봇 자리를 맡아요
      const p = G.players.find(q => q.uid === uid && !q.bot && !q.dead);
      if (!p) { c.uid = ''; this.deny(c, '이미 시작한 방이에요.'); return; }
      p.bot = false; p.uid = uid; p.name = name; p.wasHuman = true; G.humans = G.players.filter(q => !q.bot).length;
      this.conns.set(uid, c); c.pid = p.id;
      this.send(c, { t: 'welcome', ver: X.VERSION, uid, start: true, pid: p.id, ch: G.ch, th: X.CH.theme, md: G.mode });
      return;
    }
    let sl = this.slots.find(s => s.uid === uid);
    if (!sl) {
      if (this.slots.length >= this.cap || this.ph !== 'wait') { c.uid = ''; this.deny(c, '방이 가득 찼어요.'); return; }
      const used = new Set(this.slots.map(s => s.col)), pc = +d.col | 0, col = X.COLORS[pc] && !used.has(pc) ? pc : X.COLORS.findIndex((x, k) => !used.has(k));
      sl = { uid, name, role: X.ROLES[d.role] ? d.role : 'knight', col, ti: c.ti }; this.slots.push(sl);
    }
    sl.aid = c.aid; this.conns.set(uid, c);
    this.checkFull();
    this.send(c, { t: 'welcome', ver: X.VERSION, uid }); this.hostLobby();
  }

  onClose(c) {
    if (!c.open) return; c.open = false; this.socks.delete(c);
    const uid = c.uid; if (!uid || this.conns.get(uid) !== c) { this.checkEmpty(); return; }
    this.conns.delete(uid);
    const G = this.G;
    if (G) { const p = G.players.find(q => q.uid === uid); if (p && !p.gone && !G.won) { p.gone = true; if (!p.dead) this.X.koPlayer(G, p, null); p.respT = 1e9; delete this.rin[p.id]; } }
    else { this.slots = this.slots.filter(s => s.uid !== uid); delete this.rdy[uid]; if (this.ph === 'pick') { this.ph = 'wait'; this.rdy = {}; } this.hostLobby(); }
    this.checkEmpty();
  }
  checkEmpty() { if (!this.socks.size) { this.reset(); this.onEmpty(); } }

  /* ---------- 대기실 ---------- */
  banned(r) { return !!(this.bans && this.bans.includes(r)); }
  capOf(uid) { const all = this.slots, i = all.findIndex(s => s.uid === uid); if (i < 0) return -1; const tm = i % 2; return all.findIndex((s, k) => k % 2 === tm && !s.bot) === i ? tm : -1; }
  setBan(tm, role) {
    const X = this.X;
    if (!this.bans || !(tm === 0 || tm === 1) || (role && !X.ROLES[role])) return; this.bans[tm] = role && this.bans[tm] !== role ? role : null;
    for (const sl of this.slots) if (this.banned(sl.role)) sl.role = sl.bot ? this.botPickRole(sl) : (X.ROLE_IDS.find(r => !this.banned(r)) || sl.role);
    this.hostLobby();
  }
  roleKind(r) { const t = this.X.ROLES[r] && this.X.ROLES[r].type; return t === '근접 딜러' ? 'M' : t === '원거리 딜러' ? 'R' : t === '유틸리티' ? 'U' : t === '서포터' ? 'S' : 'M'; }
  botPickRole(sl) {
    const X = this.X, mine = this.slots.indexOf(sl) % 2, same = {}, all = {};
    this.slots.forEach((o, i) => { if (o === sl || !(o.bot ? this.rdy[o.uid] : o.role)) return; all[o.role] = (all[o.role] || 0) + 1; if (i % 2 === mine) same[o.role] = (same[o.role] || 0) + 1; });
    const dl = (this.mode === 'duel' || this.cap <= 2), pool = X.ROLE_IDS.filter(r => (!dl || this.roleKind(r) === 'M' || this.roleKind(r) === 'R') && !this.banned(r));
    let best = null, bs = 1e9; for (const r of pool) { const sc = (same[r] || 0) * 10 + (all[r] || 0) * 3 + Math.random(); if (sc < bs) { bs = sc; best = r; } }
    return best;
  }
  balanceBots(list, seed) {
    const ROLE_IDS = this.X.ROLE_IDS;
    let z = (seed || 1) >>> 0; const rnd = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
    const used = new Set(list.filter(q => !q.bot && q.role).map(q => q.role));
    for (const tm of [0, 1]) {
      const mem = list.filter(q => q.team === tm), n = mem.length; if (!n) continue;
      const tgt = (n === 1 ? [rnd() < 0.5 ? 'M' : 'R'] : n >= 5 ? ['M', 'M', 'R', 'U', 'S', 'M', 'R', 'U', 'S', 'M'] : ['M', 'R', 'X', 'M', 'U', 'S']).slice(0, n);
      for (const q of mem) if (!q.bot) { const k = this.roleKind(q.role); let i = tgt.indexOf(k); if (i < 0 && (k === 'U' || k === 'S')) i = tgt.indexOf('X'); if (i >= 0) tgt.splice(i, 1); }
      for (const q of mem) if (q.bot) {
        const k = tgt.shift() || 'M', want = k === 'X' ? (rnd() < 0.5 ? 'U' : 'S') : k;
        let pool = ROLE_IDS.filter(r => this.roleKind(r) === want && !used.has(r)); if (!pool.length) pool = ROLE_IDS.filter(r => !used.has(r)); if (!pool.length) pool = ROLE_IDS;
        q.role = pool[Math.floor(rnd() * pool.length)]; used.add(q.role);
      }
    }
  }
  checkFull() { if (!this.G && this.ph === 'wait' && this.slots.length >= this.cap) { this.ph = 'pick'; this.pickT = PICK_T; this.rdy = {}; this.lastLeft = null; this.bans = this.mode === 'rank' ? [null, null] : null; for (const sl of this.slots) if (sl.bot) sl.rdT = 1 + Math.random() * 3; } }
  pickTick() {
    if (this.G || this.ph !== 'pick') return;
    this.pickT -= 0.25; const left = Math.max(0, Math.ceil(this.pickT));
    for (const sl of this.slots) if (sl.bot && !this.rdy[sl.uid] && (sl.rdT -= 0.25) <= 0) { sl.role = this.botPickRole(sl); this.rdy[sl.uid] = true; this.hostLobby(); }
    if (this.slots.length < this.cap) { this.ph = 'wait'; this.hostLobby(); return; }
    if (this.pickT <= 0 || (this.slots.every(x => this.rdy[x.uid]) && this.pickT < PICK_T - 1.5)) { this.beginGame(); return; }
    if (left !== this.lastLeft) { this.lastLeft = left; this.hostLobby(); }
  }
  fillTick() {
    const X = this.X;
    if (this.G || this.ph !== 'wait') { this.fillT = 0; return; }
    if (!this.slots.some(s => !s.bot)) { this.fillT = 0; if (this.slots.some(s => s.bot)) { this.slots = this.slots.filter(s => !s.bot); this.hostLobby(); } return; }
    if (this.noBots) { this.fillT = 0; return; }
    this.fillT += 0.25; const left = Math.max(0, Math.ceil(FILL_T - this.fillT));
    if (this.fillT >= FILL_T) {
      this.fillT = 0; this.newBots();
      const used = new Set(this.slots.map(s => s.col));
      for (let i = 0; this.slots.length < this.cap; i++) { let col = X.COLORS.findIndex((x, k) => !used.has(k)); if (col < 0) col = 0; used.add(col); this.slots.push({ uid: 'bot' + i, bot: true, name: X.BOT_NAMES[i % X.BOT_NAMES.length], role: this.botRoles[i % this.botRoles.length], col }); }
      { const L = this.slots.map((q, i) => ({ bot: q.bot, role: q.role, team: i % 2 })); this.balanceBots(L, this.botSeed); this.slots.forEach((q, i) => { if (q.bot) q.role = L[i].role; }); }
      this.checkFull(); this.hostLobby(); return;
    }
    if (left !== this.lastFill) { this.lastFill = left; this.hostLobby(); }
  }

  /* ---------- 경기 ---------- */
  beginGame() {
    const X = this.X; this.bans = null;
    const sl = this.slots.map((s, i) => {
      const id = 's' + i, c = s.uid && !s.bot ? this.conns.get(s.uid) : null, team = i % 2;
      return { id, uid: s.uid, role: s.role, col: X.TEAMS[team].c, team, name: s.name, bot: !!s.bot, lv: 1, mp: c ? c.mp | 0 : 0, rl: c ? c.rl | 0 : 0, cos: c && c.cos || null };
    });
    const chSel = Math.random() * X.CHAPTERS.length | 0, seed = (Math.random() * 4e9) >>> 0;
    this.G = X.createGame(sl, seed, chSel, this.mode); this.G.lite = false;
    this.G.players.forEach((p, i) => { p.uid = sl[i].uid; });
    this.startAt = Date.now(); this.wonAt = 0; this.acc = 0; this.sendAcc = 0; this.rin = {}; this.netEv = []; this.prevPos = null;
    for (const [uid, c] of this.conns) { const p = this.G.players.find(q => q.uid === uid); if (p) { c.pid = p.id; this.send(c, { t: 'start', pid: p.id, ch: this.G.ch, th: X.CH.theme, md: this.G.mode }); } }
    this.snap = X.snapshot(this.G);
  }
  gameTick(dt, now) {
    const G = this.G, X = this.X; if (!G) return;
    this.acc += dt;
    while (this.acc >= H) {
      this.acc -= H; this.prevPos = posMap(G); this.stepped = true;
      X.step(G, H, this.rin);
      for (const pid in this.rin) { const r = this.rin[pid]; r.q = r.e = r.r = r.roll = r.skip = r.atkR = r.rcl = 0; }
      for (const e of G.ev) this.netEv.push(e); G.ev.length = 0;
    }
    if (this.stepped || !this.snap) { this.snap = X.snapshot(G); this.stepped = false; }
    smoothSnap(this.snap, G, this.prevPos, this.acc / H);
    this.sendAcc += dt; const per = 1 / (G.players.length > 12 ? 12 : SNAP_HZ);
    if (this.sendAcc >= per) { this.sendAcc = Math.min(this.sendAcc - per, per); this.bcast({ t: 's', S: this.snap, ev: this.netEv }); this.netEv = []; }
    if (this.snap.ph === 'won') { if (!this.wonAt) this.wonAt = now; else if (now - this.wonAt > 15000) this.closeAll(); }
    else if (now - this.startAt > MAX_MIN * 60000) this.closeAll();
  }
  closeAll() { for (const c of [...this.socks]) { try { c.sock.close(); } catch (e) { } this.onClose(c); } }

  tick(now) {
    const dt = this.last ? Math.min(0.25, (now - this.last) / 1000) : 0; this.last = now;
    for (const c of [...this.socks]) if (!c.uid && now - c.at > 10000) { try { c.sock.close(); } catch (e) { } this.onClose(c); }   // 인사 없이 붙어 있는 연결은 정리해요
    if (this.G) { this.gameTick(dt, now); return; }
    this.lobAcc += dt; while (this.lobAcc >= 0.25) { this.lobAcc -= 0.25; this.pickTick(); this.fillTick(); }
  }
  status() { return { name: this.name, mode: this.mode, ph: this.G ? (this.snap && this.snap.ph) || 'play' : this.ph, humans: [...this.conns.keys()].length, slots: this.slots.length, cap: this.cap }; }
}

/* ---------- Cloudflare 쪽 ---------- */
export class TcRoom {
  constructor(state, env) { this.state = state; this.env = env; this.room = null; this.timer = 0; }
  async fetch(request) {
    if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') {
      return new Response(JSON.stringify(this.room ? this.room.status() : { ph: 'empty' }), { headers: { 'content-type': 'application/json' } });
    }
    const name = request.headers.get('x-room') || 'q1';
    if (!this.room) this.room = new Room(name, () => { clearInterval(this.timer); this.timer = 0; });
    const pair = new WebSocketPair(), client = pair[0], server = pair[1];
    server.accept();
    const c = this.room.attach({ send: s => server.send(s), close: () => server.close(1000, 'bye') }, Date.now());
    server.addEventListener('message', e => { try { this.room.onMessage(c, e.data, Date.now()); } catch (err) { } });
    server.addEventListener('close', () => { try { this.room.onClose(c); } catch (err) { } });
    server.addEventListener('error', () => { try { this.room.onClose(c); } catch (err) { } });
    if (!this.timer) { this.room.last = 0; this.timer = setInterval(() => { try { this.room.tick(Date.now()); } catch (err) { } }, 16); }
    return new Response(null, { status: 101, webSocket: client });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), m = url.pathname.match(/^\/ws\/([rhqkd])(\d{1,2})$/);
    const cors = { 'access-control-allow-origin': '*' };
    if (url.pathname === '/' || url.pathname === '/health') return new Response('{"ok":1}', { headers: Object.assign({ 'content-type': 'application/json' }, cors) });
    if (!m) return new Response('not found', { status: 404 });
    const n = +m[2]; if (n < 1 || n > 12) return new Response('not found', { status: 404 });
    const name = m[1] + n, stub = env.TC_ROOM.get(env.TC_ROOM.idFromName(name));
    const req = new Request(request); req.headers.set('x-room', name);
    return stub.fetch(req);
  }
};

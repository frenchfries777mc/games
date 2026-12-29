// Tumblecrown · © 2026 Frenchfries777 · CC BY-NC-ND 4.0
// 지도: 벽 칸, 충돌, 시야, 길찾기 (규칙·화면·게스트 이동이 같이 써요)
import { MAP, CHAPTERS, CH, setChapterData, WALK } from './data.js';

const FIELDS = new Map();
export let CS = 2, MW = 0, MH = 0, WX = 0, WZ = 0; // 지도 전체 크기 (m)
// 칸 좌표 → 세계 좌표 (칸 가운데)
export const cw = c => (c + 0.5) * CS;

// GRID: 0 = 벽, 1 = 바닥
export const DSTATE = { open: 0 };   // 사막 신전 문 (0 닫힘, 1 열림)
export function setDoors(v) { v = v ? 1 : 0; DSTATE.open = v; FIELDS.clear(); for (const [x, y, w, h] of (MAP.doors || [])) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < MW && j < MH) GRID[j * MW + i] = v; }
export let GRID = new Uint8Array(0), PILLARS = [];
// 끊어진 길 표시: CUT 칸 값 1 = 협곡·다리 칸 (작은 지도·화면이 구분해요)
export let CUT = new Uint8Array(0);
// 무너지는 다리 협곡: BR.s = 0 서 있음 · 1 금이 가는 중(아직 걸을 수 있어요) · 2 무너져 끊김. HOLE 칸 = 협곡·다리 칸 (낭떠러지, 화살은 위로 날아가요)
export const BR = { s: 0 }; export let HOLE = new Uint8Array(0);
export function setBridges(v) {
  BR.s = v; FIELDS.clear();
  for (const [x, y, w, h] of (MAP.bridges || [])) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < MW && j < MH) GRID[j * MW + i] = v < 2 ? 1 : 0;
}
// 그 자리가 서 있는 다리 위인지 (무너질 때 떨어져요)
export function onBridge(x, z) { const i = Math.floor(x / CS), j = Math.floor(z / CS); return (MAP.bridges || []).some(([bx, by, bw, bh]) => i >= bx && i < bx + bw && j >= by && j < by + bh); }
let CUR = -1;
// 장을 바꾸면 지도를 새로 만들어요
export function useChapter(i, force) {
  i = Math.max(0, Math.min(CHAPTERS.length - 1, i | 0));
  if (i === CUR && !force) return CH; CUR = i; setChapterData(i);
  CS = MAP.cs; MW = MAP.w; MH = MAP.h; WX = MW * CS; WZ = MH * CS;
  GRID = new Uint8Array(MW * MH);
  for (const [x, y, w, h] of MAP.floors) for (let j = y; j < y + h; j++) for (let k = x; k < x + w; k++) if (k >= 0 && j >= 0 && k < MW && j < MH) GRID[j * MW + k] = 1;
  PILLARS = MAP.pillars.map(([x, y]) => ({ x: cw(x), z: cw(y), r: 1.1 }));
  CUT = new Uint8Array(MW * MH);
  HOLE = new Uint8Array(MW * MH);
  for (const [x, y, w, h] of [...(MAP.chasms || []), ...(MAP.bridges || [])]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < MW && j < MH) { HOLE[j * MW + i] = 1; CUT[j * MW + i] = 1; GRID[j * MW + i] = 0; }
  FIELDS.clear(); setDoors(0); setBridges(0);
  return CH;
}
export function chapterIndex() { return CUR; }

export function floorCell(i, j) { return i >= 0 && j >= 0 && i < MW && j < MH && GRID[j * MW + i] === 1; }
WALK.f = floorCell;
export function isWall(x, z) { return !floorCell(Math.floor(x / CS), Math.floor(z / CS)); }
// 화살·던진 것이 막히는지: 벽은 막지만 협곡 위는 지나가요
export function isBlock(x, z) { const i = Math.floor(x / CS), j = Math.floor(z / CS); if (floorCell(i, j)) return false; return !(i >= 0 && j >= 0 && i < MW && j < MH && HOLE[j * MW + i]); }

// 원(위치 o, 반지름 r)을 벽과 기둥 밖으로 밀어내요
export function collide(o, r) {
  // 벽 안에 들어가 버렸으면 가장 가까운 바닥 칸으로 꺼내요
  const ci = Math.floor(o.x / CS), cj = Math.floor(o.z / CS);
  if (!floorCell(ci, cj)) {
    let best = null, bd = 1e9;
    for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) {
      if (!floorCell(ci + di, cj + dj)) continue;
      const nx = Math.max((ci + di) * CS + r, Math.min(o.x, (ci + di + 1) * CS - r)), nz = Math.max((cj + dj) * CS + r, Math.min(o.z, (cj + dj + 1) * CS - r)), d = Math.hypot(nx - o.x, nz - o.z);
      if (d < bd) { bd = d; best = [nx, nz]; }
    }
    if (best) { o.x = best[0]; o.z = best[1]; }
  }
  for (let pass = 0; pass < 2; pass++) {
    const i0 = Math.floor((o.x - r) / CS), i1 = Math.floor((o.x + r) / CS), j0 = Math.floor((o.z - r) / CS), j1 = Math.floor((o.z + r) / CS);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (floorCell(i, j)) continue;
      const nx = Math.max(i * CS, Math.min(o.x, (i + 1) * CS)), nz = Math.max(j * CS, Math.min(o.z, (j + 1) * CS));
      const dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-5) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; }
        else { o.x = (i + 0.5) * CS + (o.x < (i + 0.5) * CS ? -1 : 1) * (CS / 2 + r); }
      }
    }
  }
  for (const p of PILLARS) { const d = Math.hypot(o.x - p.x, o.z - p.z), m = p.r + r; if (d < m && d > 1e-4) { o.x = p.x + (o.x - p.x) / d * m; o.z = p.z + (o.z - p.z) / d * m; } }
}

// 두 점 사이가 벽에 막히지 않았는지 (기둥은 무시해요)
export function lineClear(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.6);
  for (let k = 1; k < n; k++) { const u = k / n; if (isWall(ax + (bx - ax) * u, az + (bz - az) * u)) return false; }
  return true;
}

// 길찾기: 목표 칸에서 퍼져 나가는 거리 지도를 만들어 두고 재사용해요
let HK = new Float64Array(0), HV = new Int32Array(0);
function field(ti, tj, now) {
  // 목표가 조금씩 움직여도 같은 지도를 쓰도록 목표 칸을 두 칸 단위로 맞춰요 (맞춘 칸이 벽이면 그대로 써요)
  const qi = ti & ~1, qj = tj & ~1; if ((qi !== ti || qj !== tj) && floorCell(qi, qj)) { ti = qi; tj = qj; }
  const key = ti + ',' + tj; const f = FIELDS.get(key);
  if (f) return f.d;   // 한 칸에서 퍼진 거리 지도는 지도가 바뀌지 않는 한 늘 맞아요 (바뀌면 FIELDS를 비워요)
  const N = MW * MH, d = new Float32Array(N).fill(1e9), g = GRID;
  if (!floorCell(ti, tj)) return d;
  // 가까운 칸부터 확정해 나가는 길찾기예요 (같은 칸을 여러 번 다시 계산하지 않아서 빨라요. 만들어지는 거리 지도는 같아요)
  if (HK.length < N * 3) { HK = new Float64Array(N * 3); HV = new Int32Array(N * 3); }
  let hk = HK, hv = HV, hn = 1; hk[0] = 0; hv[0] = tj * MW + ti; d[tj * MW + ti] = 0;
  while (hn > 0) {
    const k0 = hk[0], c = hv[0];
    { hn--; const lk = hk[hn], lv = hv[hn]; let p = 0; for (; ;) { let ch = 2 * p + 1; if (ch >= hn) break; if (ch + 1 < hn && hk[ch + 1] < hk[ch]) ch++; if (hk[ch] >= lk) break; hk[p] = hk[ch]; hv[p] = hv[ch]; p = ch; } hk[p] = lk; hv[p] = lv; }
    const cd = d[c]; if (k0 > cd + 1e-3) continue;   // 이미 더 짧은 길로 처리한 칸이에요
    const i = c % MW, j = (c / MW) | 0;
    for (let dj = -1; dj <= 1; dj++) {
      const nj = j + dj; if (nj < 0 || nj >= MH) continue;
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const ni = i + di; if (ni < 0 || ni >= MW) continue;
        const nc = nj * MW + ni; if (g[nc] !== 1) continue;
        if (di && dj && (g[j * MW + ni] !== 1 || g[nj * MW + i] !== 1)) continue;
        const nd = cd + (di && dj ? 1.414 : 1);
        if (nd < d[nc]) {
          d[nc] = nd;
          if (hn >= hk.length) { const k2 = new Float64Array(hk.length * 2), v2 = new Int32Array(hv.length * 2); k2.set(hk); v2.set(hv); hk = HK = k2; hv = HV = v2; }
          let p = hn++; while (p > 0) { const pp = (p - 1) >> 1; if (hk[pp] <= nd) break; hk[p] = hk[pp]; hv[p] = hv[pp]; p = pp; } hk[p] = nd; hv[p] = nc;
        }
      }
    }
  }
  if (FIELDS.size >= 48) FIELDS.delete(FIELDS.keys().next().value);
  FIELDS.set(key, { t: now, d }); return d;
}
// from에서 to로 가려면 어느 방향으로 걸어야 하는지 (각도), 못 가면 null
export function navDir(fx, fz, tx, tz, now) {
  if (lineClear(fx, fz, tx, tz)) return Math.atan2(tz - fz, tx - fx);
  const ti = Math.floor(tx / CS), tj = Math.floor(tz / CS), fi = Math.floor(fx / CS), fj = Math.floor(fz / CS);
  const d = field(ti, tj, now); let best = d[fj * MW + fi], bi = -1, bj = -1;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!di && !dj) continue; const ni = fi + di, nj = fj + dj; if (!floorCell(ni, nj)) continue;
    if (di && dj && (!floorCell(fi + di, fj) || !floorCell(fi, fj + dj))) continue;
    const v = d[nj * MW + ni]; if (v < best) { best = v; bi = ni; bj = nj; }
  }
  if (bi < 0) return null;
  return Math.atan2(cw(bj) - fz, cw(bi) - fx);
}

useChapter(0);

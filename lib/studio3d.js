// AHM 3D Studio — the building model and its 3D view (three.js).
// The model is plain JSON in metres, seen from above like a floor plan: x = to the right, z = down the page, y = up.
//   walls:    { id, x1, z1, x2, z2, t (thickness), h (height), color }
//   openings: { id, wall, at (centre, metres from the wall's start), w, h, sill, kind: "door" | "window" }
//   rooms:    { id, name, type, x, z, w, d, floor (colour) }
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { makeProp, PROPS } from "./props3d";

export const ROOM_TYPES = {
  living: "#eadcc4", guest: "#efd9d0", bedroom: "#d8e3ee", kitchen: "#dcecd8", dining: "#ebe2cf", bath: "#d3eaee",
  hall: "#e9e4da", stairs: "#e2ddd4", garage: "#dadada", office: "#e0e6d6", storage: "#e4e0d8", balcony: "#e6eee0", other: "#e6e1d8",
};
export const WALL_COLORS = ["#ebe4d6", "#f2eee6", "#e9dfcc", "#d9cbb3", "#c9b28f", "#b9c7cf", "#cfd8c4", "#e8d3c7", "#9a9a9a", "#4a4a4a"];

let seq = Date.now() % 100000;
export const uid = (p) => p + (seq++).toString(36);
const r2 = (v) => Math.round(v * 100) / 100;

export const emptyModel = () => ({ v: 1, walls: [], openings: [], rooms: [], items: [], wallH: 3 });

// Surface materials (drawn in the app, no downloads). size = metres one pattern tile covers.
export const MATERIALS = {
  paint: { size: 2 }, block: { size: 0.8 }, brick: { size: 0.9 }, stone: { size: 1.2 }, tile: { size: 0.6 }, wood: { size: 1.4 }, marble: { size: 1.6 }, concrete: { size: 2.4 }, carpet: { size: 1.5 },
  wallpaper: { size: 0.9 }, stripes: { size: 0.8 }, panel: { size: 1.2 }, gypsum: { size: 0.6 }, parquet: { size: 1.2 },
};
const texCache = new Map();
function rnd(seed) { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); }
// a repeating picture for a surface, tinted with the chosen colour
function surfaceTex(kind, color) {
  const key = kind + color;
  if (texCache.has(key)) return texCache.get(key);
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d"), r = rnd(kind.length * 977 + 13);
  g.fillStyle = color; g.fillRect(0, 0, N, N);
  const noise = (n, a, sz = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${a * r()})`; g.fillRect(r() * N, r() * N, sz, sz); } };
  if (kind === "block") { // concrete blocks 40 × 20 cm, staggered rows, grey mortar
    const bh = N / 4, bw = N / 2;
    for (let row = 0; row < 4; row++) for (let i = -1; i < 3; i++) {
      const x = i * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
      g.fillStyle = shade(color, 0.9 + r() * 0.16); g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
    }
    g.fillStyle = "rgba(120,118,112,0.9)";
    for (let row = 0; row <= 4; row++) g.fillRect(0, row * bh - 4, N, 8);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 3; i++) g.fillRect(i * bw + (row % 2 ? bw / 2 : 0) - 4, row * bh, 8, bh);
    noise(9000, 0.16, 2);
  } else if (kind === "grass") {
    for (let i = 0; i < 26000; i++) { g.fillStyle = `hsl(${88 + r() * 30},${35 + r() * 25}%,${22 + r() * 22}%)`; g.fillRect(r() * N, r() * N, 2, 3 + r() * 4); }
  } else if (kind === "soil") { // bare earth of a new plot
    for (let i = 0; i < 22000; i++) { g.fillStyle = `hsl(${24 + r() * 14},${28 + r() * 18}%,${24 + r() * 26}%)`; const z = 1 + r() * 3; g.fillRect(r() * N, r() * N, z, z); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${120 + r() * 60},${110 + r() * 50},${95 + r() * 40},0.9)`; g.beginPath(); g.arc(r() * N, r() * N, 1.5 + r() * 4, 0, 7); g.fill(); }
  } else if (kind === "gravel") {
    for (let i = 0; i < 9000; i++) { const v = 120 + r() * 110; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.arc(r() * N, r() * N, 1.5 + r() * 3.5, 0, 7); g.fill(); }
  } else if (kind === "asphalt") {
    noise(30000, 0.22, 2);
  } else if (kind === "brick") {
    const bh = N / 8, bw = N / 4;
    for (let row = 0; row < 8; row++) for (let i = -1; i < 5; i++) {
      const x = i * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
      g.fillStyle = shade(color, 0.82 + r() * 0.3); g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
    g.fillStyle = "rgba(225,218,205,0.9)";
    for (let row = 0; row <= 8; row++) g.fillRect(0, row * bh - 3, N, 6);
    noise(4000, 0.12);
  } else if (kind === "stone") {
    for (let i = 0; i < 26; i++) {
      g.fillStyle = shade(color, 0.75 + r() * 0.45); g.beginPath();
      const cx = r() * N, cy = r() * N, rad = 40 + r() * 70;
      for (let a = 0; a < 7; a++) { const ang = (a / 7) * Math.PI * 2, rr = rad * (0.7 + r() * 0.4); g.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); }
      g.closePath(); g.fill(); g.strokeStyle = "rgba(60,55,50,0.55)"; g.lineWidth = 4; g.stroke();
    }
    noise(6000, 0.15);
  } else if (kind === "tile") {
    const t = N / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = shade(color, 0.94 + r() * 0.1); g.fillRect(i * t + 3, j * t + 3, t - 6, t - 6); }
    g.fillStyle = "rgba(170,165,158,0.9)";
    for (let i = 0; i <= 4; i++) { g.fillRect(i * t - 3, 0, 6, N); g.fillRect(0, i * t - 3, N, 6); }
  } else if (kind === "wood") {
    const pw = N / 6;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = shade(color, 0.8 + r() * 0.35); g.fillRect(0, i * pw, N, pw);
      g.strokeStyle = "rgba(60,35,15,0.18)"; g.lineWidth = 2;
      for (let k = 0; k < 9; k++) { g.beginPath(); const y = i * pw + r() * pw; g.moveTo(0, y); g.bezierCurveTo(N * 0.3, y + (r() - 0.5) * 14, N * 0.7, y + (r() - 0.5) * 14, N, y); g.stroke(); }
      g.fillStyle = "rgba(40,25,10,0.45)"; g.fillRect(0, i * pw, N, 2);
      g.fillRect(((i * 37) % 6) * (N / 6), i * pw, 2, pw);
    }
  } else if (kind === "marble") {
    g.strokeStyle = shade(color, 0.6); g.globalAlpha = 0.35;
    for (let i = 0; i < 14; i++) {
      g.lineWidth = 1 + r() * 3; g.beginPath(); let x = r() * N, y = 0; g.moveTo(x, y);
      while (y < N) { x += (r() - 0.5) * 60; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke();
    }
    g.globalAlpha = 1; noise(3000, 0.05);
  } else if (kind === "concrete") {
    noise(14000, 0.1, 3);
    g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2; g.strokeRect(0, 0, N, N);
  } else if (kind === "carpet") {
    noise(30000, 0.12, 2);
  } else if (kind === "wallpaper") { // damask pattern, a lighter tone of the chosen colour
    g.fillStyle = shade(color, 1.12); g.globalAlpha = 0.55;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const cx = (col + (row % 2) * 0.5) * (N / 2.5) + 40, cy = row * (N / 2.5) + 60;
      g.beginPath(); g.ellipse(cx, cy, 26, 46, 0, 0, 7); g.fill();
      for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(cx + s2 * 30, cy + 10, 16, 8, s2 * 0.6, 0, 7); g.fill(); }
      g.beginPath(); g.arc(cx, cy - 58, 9, 0, 7); g.fill();
    }
    g.globalAlpha = 1; noise(2000, 0.03);
  } else if (kind === "stripes") {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? shade(color, 0.9) : shade(color, 1.06); g.fillRect(i * (N / 8), 0, N / 8, N); }
    g.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 8; i++) g.fillRect(i * (N / 8), 0, 3, N);
  } else if (kind === "panel") { // vertical wood slats with dark gaps
    const n = 8;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(color, 0.86 + r() * 0.26); g.fillRect(i * (N / n) + 5, 0, N / n - 10, N);
      g.strokeStyle = "rgba(60,35,15,0.18)"; g.lineWidth = 2;
      for (let k = 0; k < 4; k++) { g.beginPath(); const x = i * (N / n) + 10 + r() * (N / n - 20); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 10, N * 0.3, x + (r() - 0.5) * 10, N * 0.7, x, N); g.stroke(); }
    }
    g.fillStyle = "rgba(20,12,6,0.85)"; for (let i = 0; i <= n; i++) g.fillRect(i * (N / n) - 5, 0, 10, N);
  } else if (kind === "gypsum") { // 3D gypsum wall panels: soft waves
    for (let y = 0; y < N; y += 4) for (let x = 0; x < N; x += 4) {
      const v = Math.sin((x / N) * Math.PI * 4 + Math.sin((y / N) * Math.PI * 2) * 1.5);
      g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.22})` : `rgba(0,0,0,${-v * 0.16})`; g.fillRect(x, y, 4, 4);
    }
  } else if (kind === "parquet") { // herringbone wood floor
    const bw = 32, bl = 128;
    for (let y = -bl; y < N + bl; y += bw * 2) for (let x = -bl; x < N + bl; x += bl) {
      g.save(); g.translate(x, y);
      g.fillStyle = shade(color, 0.82 + r() * 0.3); g.save(); g.rotate(Math.PI / 4); g.fillRect(0, 0, bl, bw - 2); g.restore();
      g.fillStyle = shade(color, 0.82 + r() * 0.3); g.save(); g.translate(bl * 0.7, 0); g.rotate(-Math.PI / 4); g.fillRect(-bl, 0, bl, bw - 2); g.restore();
      g.restore();
    }
    noise(4000, 0.06);
  } else {
    noise(2500, 0.03);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  texCache.set(key, tex);
  return tex;
}
// a material for a surface of a given size (metres), so the pattern keeps its real size
function surfaceMat(kind, color, w, h, extra = {}) {
  const k = MATERIALS[kind] || ["grass", "asphalt", "soil", "gravel"].includes(kind) ? kind : "paint";
  const sz = MATERIALS[k]?.size || ({ grass: 3, soil: 4, gravel: 1.5 }[k] ?? 5);
  const tex = surfaceTex(k, color).clone();
  tex.needsUpdate = true;
  tex.repeat.set(Math.max(0.05, w / sz), Math.max(0.05, h / sz));
  // the same picture as a relief map: mortar joints sink in, stones and gravel stand out
  const bump = { wallpaper: 0.25, stripes: 0.1, panel: 1.6, gypsum: 3, parquet: 0.6, block: 2.2, brick: 2, stone: 3, gravel: 2.5, grass: 1.2, soil: 1.4, concrete: 0.6, tile: 0.8, wood: 0.5, carpet: 0.8, asphalt: 0.6, paint: 0.35, marble: 0.1 }[k] ?? 0.3;
  return new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: bump, roughness: k === "marble" ? 0.18 : k === "tile" ? 0.32 : k === "wood" ? 0.55 : 0.93, metalness: 0, ...extra });
}

export function wallLen(w) { return Math.hypot(w.x2 - w.x1, w.z2 - w.z1); }
// FLOORS: every wall / room / object has a floor number lv (0 = ground). m.lv is the floor you work on now.
export const lvOf = (x) => x?.lv || 0;
export const floorH = (m) => (m.wallH || 3) + 0.22; // a storey: walls + the concrete slab above them
const onLv = (m) => ({ ...m, walls: m.walls.filter((w) => lvOf(w) === (m.lv || 0)), rooms: m.rooms.filter((r) => lvOf(r) === (m.lv || 0)) });
export const topLv = (m) => Math.max(0, ...m.walls.map(lvOf), ...m.rooms.map(lvOf));

// ---------- model helpers (pure, no 3D) ----------

// Axis-aligned walls lying on the same line are merged (two rooms sharing a wall → one wall). Doors and windows
// keep their place: they are re-attached to whichever wall now holds their centre point.
export function mergeWalls(m) {
  const absOpen = m.openings.map((o) => {
    const w = m.walls.find((x) => x.id === o.wall);
    if (!w) return null;
    const L = wallLen(w) || 1;
    return { o, px: w.x1 + ((w.x2 - w.x1) * o.at) / L, pz: w.z1 + ((w.z2 - w.z1) * o.at) / L };
  }).filter(Boolean);
  const keep = [], groups = new Map();
  for (const w of m.walls) {
    const hor = Math.abs(w.z1 - w.z2) < 0.01, ver = Math.abs(w.x1 - w.x2) < 0.01;
    if (!hor && !ver) { keep.push(w); continue; }
    const key = (hor ? "h" : "v") + ":" + (hor ? r2(w.z1) : r2(w.x1)).toFixed(2) + (w.fence ? ":f" : "") + ":L" + lvOf(w); // never merge across floors // a fence never merges with a house wall
    const a = hor ? Math.min(w.x1, w.x2) : Math.min(w.z1, w.z2), b = hor ? Math.max(w.x1, w.x2) : Math.max(w.z1, w.z2);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ w, a, b, hor });
  }
  for (const list of groups.values()) {
    list.sort((p, q) => p.a - q.a);
    let cur = null;
    for (const s of list) {
      if (cur && s.a <= cur.b + 0.02) {
        cur.b = Math.max(cur.b, s.b);
        cur.t = Math.max(cur.t, s.w.t); cur.h = Math.max(cur.h, s.w.h);
      } else {
        if (cur) keep.push(cur.make());
        const base = s.w;
        cur = { a: s.a, b: s.b, t: base.t, h: base.h, base, hor: s.hor, line: s.hor ? base.z1 : base.x1,
          // keep everything the wall had (colours, materials, fence…), only the ends and size change
          make() { return this.hor ? { ...this.base, x1: r2(this.a), z1: r2(this.line), x2: r2(this.b), z2: r2(this.line), t: this.t, h: this.h }
            : { ...this.base, x1: r2(this.line), z1: r2(this.a), x2: r2(this.line), z2: r2(this.b), t: this.t, h: this.h }; } };
      }
    }
    if (cur) keep.push(cur.make());
  }
  const openings = [];
  for (const { o, px, pz } of absOpen) {
    let best = null, bd = 0.3;
    for (const w of keep) {
      const L = wallLen(w); if (!L) continue;
      const ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L;
      const s = (px - w.x1) * ux + (pz - w.z1) * uz;
      if (s < 0 || s > L) continue;
      const d = Math.abs((px - w.x1) * uz - (pz - w.z1) * ux);
      if (d < bd) { bd = d; best = { w, s }; }
    }
    if (best) openings.push({ ...o, wall: best.w.id, at: r2(best.s) });
  }
  return { ...m, walls: keep, openings };
}

// A room = a floor + 4 walls around it (merged with walls already there).
export function addRoom(m, { name, type = "other", x, z, w, d, t = 0.2 }) {
  const lv = m.lv || 0;
  const room = { id: uid("r"), name: name || "", type, x: r2(x), z: r2(z), w: r2(w), d: r2(d), ...(lv ? { lv } : {}) };
  const H = m.wallH || 3, c = WALL_COLORS[0];
  const ws = [
    { x1: x, z1: z, x2: x + w, z2: z }, { x1: x + w, z1: z, x2: x + w, z2: z + d },
    { x1: x, z1: z + d, x2: x + w, z2: z + d }, { x1: x, z1: z, x2: x, z2: z + d },
  ].map((s) => ({ id: uid("w"), x1: r2(s.x1), z1: r2(s.z1), x2: r2(s.x2), z2: r2(s.z2), t, h: H, color: c, ...(lv ? { lv } : {}) }));
  return mergeWalls({ ...m, rooms: [...m.rooms, room], walls: [...m.walls, ...ws] });
}

// door and window kinds (how they look; size comes from w / h / sill)
export const OPEN_STYLES = { door: ["single", "double", "arch", "glass", "sliding"], window: ["normal", "arch", "round", "tall", "wide", "grille", "kurdish"] };

// ---------- the room builder: pick a size, tap an empty spot, the room is built there ----------
const EPS = 0.04;
function segHitsRect(w, x0, z0, x1, z1) { // does a wall line pass through the inside of a rectangle? (Liang–Barsky)
  let t0 = 0, t1 = 1;
  const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
  for (const [p, q] of [[-dx, w.x1 - x0], [dx, x1 - w.x1], [-dz, w.z1 - z0], [dz, z1 - w.z1]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return t1 - t0 > 1e-4;
}
// is this spot empty? no other room under it, no wall through it, inside the plot
export function roomFits(m0, { x, z, w, d }) {
  const m = onLv(m0);
  for (const r of m.rooms) if (x < r.x + r.w - EPS && x + w > r.x + EPS && z < r.z + r.d - EPS && z + d > r.z + EPS) return false;
  for (const wl of m.walls) if (!wl.fence && segHitsRect(wl, x + EPS * 2, z + EPS * 2, x + w - EPS * 2, z + d - EPS * 2)) return false;
  const P = m.plot;
  if (P && (x < -0.01 || z < -0.01 || x + w > P.w + 0.01 || z + d > P.d + 0.01)) return false;
  return true;
}
// pull a room's edges onto nearby rooms / the plot edge (so rooms share walls exactly), then a 5 cm grid
export function snapRoom(m0, { x, z, w, d }, reach = 0.6) {
  const m = onLv(m0);
  const xs = [], zs = [];
  for (const r of m.rooms) { xs.push(r.x, r.x + r.w); zs.push(r.z, r.z + r.d); }
  for (const wl of m.walls) if (!wl.fence) { if (Math.abs(wl.x1 - wl.x2) < 0.01) xs.push(wl.x1); if (Math.abs(wl.z1 - wl.z2) < 0.01) zs.push(wl.z1); }
  if (m.plot) { xs.push(0, m.plot.w); zs.push(0, m.plot.d); }
  const pull = (a, len, list) => {
    let best = null, bd = reach;
    for (const c of list) { if (Math.abs(a - c) < bd) { bd = Math.abs(a - c); best = c; } if (Math.abs(a + len - c) < bd) { bd = Math.abs(a + len - c); best = c - len; } }
    return best ?? Math.round(a * 20) / 20;
  };
  return { x: r2(pull(x, w, xs)), z: r2(pull(z, d, zs)), w, d };
}
// how much of the new room's outline touches other rooms (more = a tidier house)
function touching(m, { x, z, w, d }) {
  let s = 0;
  const ov = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
  for (const r of m.rooms) {
    if (Math.abs(r.x + r.w - x) < 0.02 || Math.abs(r.x - (x + w)) < 0.02) s += ov(z, z + d, r.z, r.z + r.d);
    if (Math.abs(r.z + r.d - z) < 0.02 || Math.abs(r.z - (z + d)) < 0.02) s += ov(x, x + w, r.x, r.x + r.w);
  }
  return s;
}
// the best empty spot for a w×d room: next to the rooms already there, towards the back of the plot
export function findSpot(m0, w, d) {
  const m = onLv(m0);
  const cands = [];
  const P = m.plot;
  if (!m.rooms.length) {
    if (P) cands.push({ x: Math.max(0, (P.w - w) / 2), z: Math.min(2, Math.max(0, P.d - d)) });
    else cands.push({ x: 0, z: 0 });
  }
  for (const r of m.rooms) {
    cands.push({ x: r.x + r.w, z: r.z }, { x: r.x + r.w, z: r.z + r.d - d }, { x: r.x - w, z: r.z }, { x: r.x - w, z: r.z + r.d - d },
      { x: r.x, z: r.z + r.d }, { x: r.x + r.w - w, z: r.z + r.d }, { x: r.x, z: r.z - d }, { x: r.x + r.w - w, z: r.z - d });
  }
  if (P) for (let zz = 0; zz <= P.d - d + 0.001; zz += 0.5) for (let xx = 0; xx <= P.w - w + 0.001; xx += 0.5) cands.push({ x: xx, z: zz });
  let best = null, bs = -Infinity;
  for (const c of cands) {
    const rr = { x: r2(c.x), z: r2(c.z), w, d };
    if (!roomFits(m, rr)) continue;
    const pub = m.rooms.filter((r) => ["living", "hall", "guest", "dining"].includes(r.type));
    const sc = touching(m, rr) * 10 + touching({ rooms: pub }, rr) * 6 - rr.z * 0.6 - Math.abs(rr.x - (P ? (P.w - w) / 2 : 0)) * 0.2;
    if (sc > bs) { bs = sc; best = rr; }
  }
  return best;
}
// the wall that now holds a point (after walls were merged) and how far along it the point is
function wallAt(m, px, pz) {
  let best = null, bd = 0.08;
  for (const w of m.walls) {
    if (w.fence || lvOf(w) !== (m.lv || 0)) continue;
    const L = wallLen(w); if (!L) continue;
    const ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L, s = (px - w.x1) * ux + (pz - w.z1) * uz;
    if (s < 0 || s > L) continue;
    const dd = Math.abs((px - w.x1) * uz - (pz - w.z1) * ux);
    if (dd < bd) { bd = dd; best = { w, at: s, L }; }
  }
  return best;
}
const ROOM_WIN = { bath: [0.6, 0.5, 1.6], kitchen: [1.2, 1.0, 1.1], garage: [0, 0, 0], storage: [0.6, 0.5, 1.7], stairs: [0.8, 1.2, 1.0], hall: [0, 0, 0] };
// a whole room at once: floor, 4 walls, a door where it makes sense, windows on the outside walls
export function buildRoom(m, { name, type = "other", x, z, w, d, door = true, windows = true }) {
  const before = new Set(m.walls.map((wl) => wl.id));
  let out = addRoom(m, { name, type, x, z, w, d, t: m.plot ? 0.2 : 0.2 });
  const others = m.rooms.filter((r) => lvOf(r) === (m.lv || 0));
  const ov = (a0, a1, b0, b1) => [Math.max(a0, b0), Math.min(a1, b1)];
  // the 4 edges: where they touch another room (shared) and which way is "outside"
  const edges = [
    { k: "top", hor: true, line: z, a: x, b: x + w }, { k: "bottom", hor: true, line: z + d, a: x, b: x + w },
    { k: "left", hor: false, line: x, a: z, b: z + d }, { k: "right", hor: false, line: x + w, a: z, b: z + d },
  ].map((e) => {
    let shared = null;
    for (const r of others) {
      const touch = e.hor ? Math.abs(r.z - e.line) < 0.03 || Math.abs(r.z + r.d - e.line) < 0.03 : Math.abs(r.x - e.line) < 0.03 || Math.abs(r.x + r.w - e.line) < 0.03;
      if (!touch) continue;
      const [a0, a1] = e.hor ? ov(e.a, e.b, r.x, r.x + r.w) : ov(e.a, e.b, r.z, r.z + r.d);
      if (a1 - a0 > 1 && (!shared || a1 - a0 > shared.b - shared.a)) shared = { a: a0, b: a1, room: r };
    }
    return { ...e, shared, len: e.b - e.a };
  });
  const pt = (e, s) => (e.hor ? [s, e.line] : [e.line, s]);
  const used = [];
  const put = (e, kind, at, ow, oh, sill) => {
    const [px, pz] = pt(e, at), hit = wallAt(out, px, pz);
    if (!hit || ow > hit.L - 0.2) return false;
    const c = Math.min(Math.max(hit.at, ow / 2 + 0.1), hit.L - ow / 2 - 0.1);
    if (out.openings.some((o) => o.wall === hit.w.id && Math.abs(o.at - c) < (o.w + ow) / 2 + 0.15)) return false;
    out = applyOps(out, [{ op: "addOpening", wall: hit.w.id, kind, at: c, w: ow, h: oh, sill }]);
    used.push(e.k); return true;
  };
  if (door) {
    // open onto a living room / hall / dining first (never through a bathroom), else the longest shared wall
    const PUB = { living: 3, hall: 3, guest: 2, dining: 2, kitchen: 1, other: 1, office: 0, bedroom: 0, storage: -1, stairs: 1, garage: -1, bath: -3, balcony: 0 };
    const rank = (e) => (PUB[e.shared.room.type] ?? 0) * 10 + (e.shared.b - e.shared.a);
    const sharedE = edges.filter((e) => e.shared && (PUB[e.shared.room.type] ?? 0) > -3).sort((p, q) => rank(q) - rank(p))[0];
    const streetSide = edges.find((e) => e.k === "bottom"); // the street is in front (bigger z)
    const inner = (e) => put(e, "door", e.shared.a + Math.min(0.75, (e.shared.b - e.shared.a) / 2), 0.9, 2.1, 0);
    const outerDoor = (e) => put(e, "door", e.a + Math.min(1, e.len / 2), type === "living" || type === "guest" ? 1.1 : 0.9, 2.2, 0);
    let ok = false;
    if (type === "garage") ok = put(streetSide, "door", (streetSide.a + streetSide.b) / 2, Math.min(3, w - 0.4), 2.4, 0);
    else if ((type === "living" || type === "guest") && !streetSide.shared && outerDoor(streetSide)) { ok = true; if (sharedE && (PUB[sharedE.shared.room.type] ?? 0) >= 3) inner(sharedE); } // the entrance from the street, and into the hall
    else if (sharedE && ((PUB[sharedE.shared.room.type] ?? 0) > 0 || type === "bath")) ok = inner(sharedE);
    if (!ok && !streetSide.shared) ok = outerDoor(streetSide);
    // fallbacks: any outside wall, then any shared wall
    for (const e of edges.filter((x) => !x.shared)) { if (ok) break; ok = outerDoor(e); }
    for (const e of edges.filter((x) => x.shared)) { if (ok) break; ok = inner(e); }
  }
  if (windows) {
    const [ww0, wh, sill] = ROOM_WIN[type] || [Math.min(1.8, Math.max(1, Math.min(w, d) * 0.35)), 1.3, 0.9];
    if (ww0 > 0) {
      const outer = edges.filter((e) => !e.shared && e.len > ww0 + 0.6).sort((p, q) => (used.includes(p.k) - used.includes(q.k)) || q.len - p.len);
      const n = type === "living" || type === "guest" ? 2 : 1;
      for (const e of outer.slice(0, n)) put(e, "window", used.includes(e.k) ? e.a + e.len * 0.7 : (e.a + e.b) / 2, Math.min(ww0, e.len - 0.6), wh, sill);
    }
  }
  const fresh = out.walls.filter((wl) => !before.has(wl.id)).map((wl) => wl.id);
  return { model: out, fresh, room: out.rooms[out.rooms.length - 1] };
}

// ready houses: rooms in build order (each one shares a wall with one built before it), x/z in metres
export const HOUSES = {
  100: { W: 10, D: 10, rooms: [["living", 0, 5, 6, 5], ["hall", 6, 5, 4, 2], ["kitchen", 6, 7, 4, 3], ["bedroom", 0, 0, 5, 5], ["bedroom", 5, 0, 3, 5], ["bath", 8, 0, 2, 5]] },
  150: { W: 12, D: 12.5, rooms: [["living", 0, 7, 6, 5.5], ["hall", 6, 0, 2, 12.5], ["kitchen", 8, 8.5, 4, 4], ["bath", 8, 6, 2, 2.5], ["storage", 10, 6, 2, 2.5], ["bedroom", 0, 0, 6, 7], ["bedroom", 8, 0, 4, 6]] },
  200: { W: 14, D: 14.5, rooms: [["living", 0, 8.5, 7, 6], ["hall", 7, 0, 2, 14.5], ["guest", 9, 9.5, 5, 5], ["kitchen", 9, 5.5, 5, 4], ["bedroom", 9, 0, 5, 5.5], ["bedroom", 0, 4, 7, 4.5], ["bedroom", 2.5, 0, 4.5, 4], ["bath", 0, 0, 2.5, 4]] },
};
// build a whole ready house. opts: area (m², any size — the plan is stretched to it), append (keep what is there and
// put the new house beside it), at {x, z} (its corner). Returns { model, fresh } or { tooBig }.
export function buildHouse(m, size, nameOf, opts = {}) {
  const area = Number(opts.area) || 0;
  const H = HOUSES[size] || HOUSES[area < 125 ? 100 : area < 175 ? 150 : 200];
  if (!H) return null;
  const P = m.plot;
  // stretch the plan to the wished area, keeping it on the plot
  let W = H.W, D = H.D;
  if (area > 20) {
    const k = Math.sqrt(area / (H.W * H.D)); W = H.W * k; D = H.D * k;
    if (P && !opts.append && W > P.w - 0.5) { W = Math.max(4, P.w - 0.5); D = area / W; }
    W = Math.round(W * 20) / 20; D = Math.round(D * 20) / 20;
  }
  const sx = W / H.W, sz = D / H.D;
  const base = { ...m, lv: 0 };
  const grounds = base.rooms.filter((r) => lvOf(r) === 0);
  let ox, oz;
  if (opts.at) { ox = opts.at.x; oz = opts.at.z; }
  else if (opts.append && grounds.length) { ox = r2(Math.max(...grounds.map((r) => r.x + r.w)) + (opts.gap ?? 3)); oz = r2(Math.min(...grounds.map((r) => r.z))); }
  else { ox = P ? r2(Math.max(0, (P.w - W) / 2)) : 0; oz = P ? r2(Math.max(0, (P.d - D) - Math.min(3, P.d - D))) : 0; }
  if (P && !opts.append && (W > P.w + 0.01 || D > P.d + 0.01)) return { tooBig: true, W, D };
  let out = opts.append ? base : { ...base, walls: base.walls.filter((w) => w.fence), openings: base.openings.filter((o) => base.walls.some((w) => w.fence && w.id === o.wall)), rooms: [] };
  const fresh = [], count = {};
  const q = (v) => Math.round(v * 20) / 20;
  for (const [type, x, z, w, d] of H.rooms) {
    count[type] = (count[type] || 0) + 1;
    const r = buildRoom(out, { name: nameOf(type, count[type]), type, x: q(ox + x * sx), z: q(oz + z * sz), w: q(w * sx), d: q(d * sz), door: true, windows: true, ...opts.room });
    out = r.model; fresh.push(...r.fresh);
  }
  out = growPlot(out);
  return { model: out, fresh: [...new Set(fresh)], W, D, ox, oz };
}
// the plot grows when buildings go past its edge (its old fence is taken away — put a new one on after)
function growPlot(m) {
  const P = m.plot; if (!P) return m;
  const xs = m.rooms.map((r) => r.x + r.w), zs = m.rooms.map((r) => r.z + r.d);
  const w = Math.max(P.w, Math.ceil(Math.max(0, ...xs) + 2)), d = Math.max(P.d, Math.ceil(Math.max(0, ...zs) + 3));
  if (w === P.w && d === P.d) return m;
  const fence = new Set(m.walls.filter((x) => x.fence).map((x) => x.id));
  return { ...m, plot: { ...P, w, d }, walls: m.walls.filter((x) => !fence.has(x.id)), openings: m.openings.filter((o) => !fence.has(o.wall)) };
}
// an apartment building: floors × flats per floor (1, 2 or 4), each flat a full home, stairs at the front
export function buildTower(m, { floors = 4, w = 16, d = 14, flats = 2, nameOf, append = false, room = {} }) {
  floors = Math.max(1, Math.min(20, Math.round(floors))); flats = [1, 2, 4].includes(+flats) ? +flats : 2;
  const fw = flats === 1 ? w : w / 2, fd = flats === 4 ? d / 2 : d;
  const grounds = m.rooms.filter((r) => lvOf(r) === 0);
  const ox = append && grounds.length ? r2(Math.max(...grounds.map((r) => r.x + r.w)) + 4) : m.plot ? r2(Math.max(0, (m.plot.w - w) / 2)) : 0;
  const oz = append && grounds.length ? r2(Math.min(...grounds.map((r) => r.z))) : m.plot ? r2(Math.max(0, m.plot.d - d - 4)) : 0;
  let out = append ? { ...m, lv: 0 } : { ...m, lv: 0, walls: m.walls.filter((x) => x.fence), openings: m.openings.filter((o) => m.walls.some((x) => x.fence && x.id === o.wall)), rooms: [] };
  const H = HOUSES[100], sx = fw / H.W, sz = fd / H.D, q = (v) => Math.round(v * 20) / 20;
  const fresh = [];
  for (let f = 0; f < floors; f++) {
    out = { ...out, lv: f };
    for (let k = 0; k < flats; k++) {
      const fx = ox + (k % 2) * fw, fz = oz + (k >= 2 ? fd : 0), mirror = k % 2 === 1, count = {};
      for (const [type, x, z, rw, rd] of H.rooms) {
        count[type] = (count[type] || 0) + 1;
        const X = mirror ? H.W - x - rw : x; // the second flat is the mirror image of the first
        const r = buildRoom(out, { name: nameOf(type, count[type], f, k), type, x: q(fx + X * sx), z: q(fz + z * sz), w: q(rw * sx), d: q(rd * sz), door: true, windows: true, ...room });
        out = r.model; fresh.push(...r.fresh);
      }
    }
  }
  out = growPlot({ ...out, lv: floors - 1 });
  return { model: out, fresh, ox, oz };
}

// Floor plan read by the AI (rooms with [ymin, xmin, ymax, xmax] boxes 0–1000 and real sizes in metres) → a 3D model.
export function planToModel(plan, floor = 1) {
  const rooms = (plan?.rooms || []).filter((r) => Array.isArray(r.box) && (r.floor || 1) === floor);
  if (!rooms.length) return null;
  // metres per picture unit, from every room whose real size is known (longer side ↔ longer side)
  const ks = [];
  for (const r of rooms) {
    const [y0, x0, y1, x1] = r.box, bw = Math.abs(x1 - x0), bh = Math.abs(y1 - y0);
    if (r.w > 0 && r.l > 0 && bw > 5 && bh > 5) {
      const big = Math.max(r.w, r.l), small = Math.min(r.w, r.l);
      ks.push(big / Math.max(bw, bh), small / Math.min(bw, bh));
    }
  }
  ks.sort((a, b) => a - b);
  const k = ks.length ? ks[Math.floor(ks.length / 2)] : 0.015; // fallback ≈ 15 m across the picture
  let m = emptyModel();
  const minX = Math.min(...rooms.map((r) => Math.min(r.box[1], r.box[3]))), minY = Math.min(...rooms.map((r) => Math.min(r.box[0], r.box[2])));
  const snap = (v) => Math.round(v * 20) / 20; // 5 cm
  for (const r of rooms) {
    const [y0, x0, y1, x1] = r.box;
    const x = snap((Math.min(x0, x1) - minX) * k), z = snap((Math.min(y0, y1) - minY) * k);
    const w = snap(Math.abs(x1 - x0) * k), d = snap(Math.abs(y1 - y0) * k);
    if (w < 0.5 || d < 0.5) continue;
    m = addRoom(m, { name: r.name, type: ROOM_TYPES[r.type] ? r.type : "other", x, z, w, d });
  }
  // outer walls thicker (25 cm), inner 12 cm
  const xs = m.walls.flatMap((w) => [w.x1, w.x2]), zs = m.walls.flatMap((w) => [w.z1, w.z2]);
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs);
  m.walls = m.walls.map((w) => {
    const outer = (Math.abs(w.x1 - w.x2) < 0.01 && (Math.abs(w.x1 - X0) < 0.05 || Math.abs(w.x1 - X1) < 0.05))
      || (Math.abs(w.z1 - w.z2) < 0.01 && (Math.abs(w.z1 - Z0) < 0.05 || Math.abs(w.z1 - Z1) < 0.05));
    return { ...w, t: outer ? 0.25 : 0.12 };
  });
  return m;
}

// Apply edits (from the user's tools or from the AI) safely. Unknown or broken edits are skipped.
export function applyOps(m, ops) {
  let out = { ...m, walls: [...m.walls], openings: [...m.openings], rooms: [...m.rooms], items: [...(m.items || [])], patches: [...(m.patches || [])] };
  const num = (v, lo, hi) => (typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined);
  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  for (const op of Array.isArray(ops) ? ops : []) {
    try {
      if (op.op === "setWall" || op.op === "setAllWalls") {
        const patch = clean({ t: num(op.t, 0.05, 1), h: num(op.h, 1, 12), color: typeof op.color === "string" && /^#[0-9a-f]{6}$/i.test(op.color) ? op.color : undefined });
        out.walls = out.walls.map((w) => (op.op === "setAllWalls" || w.id === op.id ? { ...w, ...patch } : w));
        if (op.op === "setAllWalls" && patch.h) out.wallH = patch.h;
      } else if (op.op === "addWall") {
        const w = { id: uid("w"), x1: num(op.x1, -500, 500), z1: num(op.z1, -500, 500), x2: num(op.x2, -500, 500), z2: num(op.z2, -500, 500), t: num(op.t, 0.05, 1) ?? 0.2, h: num(op.h, 1, 12) ?? out.wallH ?? 3, color: WALL_COLORS[0], ...(out.lv ? { lv: out.lv } : {}) };
        if ([w.x1, w.z1, w.x2, w.z2].every((v) => v !== undefined) && wallLen(w) > 0.05) out.walls.push(w);
      } else if (op.op === "addRoom") {
        const x = num(op.x, -500, 500), z = num(op.z, -500, 500), w = num(op.w, 0.5, 100), d = num(op.d, 0.5, 100);
        if ([x, z, w, d].every((v) => v !== undefined)) out = addRoom(out, { name: String(op.name || "").slice(0, 40), type: ROOM_TYPES[op.type] ? op.type : "other", x, z, w, d });
      } else if (op.op === "setRoom") {
        out.rooms = out.rooms.map((r) => (r.id === op.id ? { ...r, ...clean({ name: op.name != null ? String(op.name).slice(0, 40) : undefined, type: ROOM_TYPES[op.type] ? op.type : undefined, floor: typeof op.floor === "string" && /^#[0-9a-f]{6}$/i.test(op.floor) ? op.floor : undefined, fmat: MATERIALS[op.fmat] ? op.fmat : undefined }) } : r));
      } else if (op.op === "addOpening") {
        const w = out.walls.find((x) => x.id === op.wall);
        if (!w) continue;
        const L = wallLen(w), kind = op.kind === "window" ? "window" : "door";
        const ow = num(op.w, 0.4, Math.max(0.4, L - 0.1)) ?? (kind === "door" ? 0.9 : 1.2);
        const at = num(op.at, ow / 2, L - ow / 2) ?? L / 2;
        out.openings.push({ id: uid("o"), wall: w.id, at: r2(at), w: ow, kind, h: num(op.h, 0.3, w.h - 0.1) ?? (kind === "door" ? 2.1 : 1.2), sill: kind === "door" ? 0 : num(op.sill, 0, w.h - 0.5) ?? 1, ...(OPEN_STYLES[kind].includes(op.style) ? { style: op.style } : {}) });
      } else if (op.op === "setOpening") {
        out.openings = out.openings.map((o) => (o.id === op.id ? { ...o, ...clean({ w: num(op.w, 0.4, 6), h: num(op.h, 0.3, 5), sill: num(op.sill, 0, 4), at: num(op.at, 0, 500), style: OPEN_STYLES[o.kind]?.includes(op.style) ? op.style : undefined }) } : o));
      } else if (op.op === "delete") {
        out.walls = out.walls.filter((w) => w.id !== op.id);
        out.items = (out.items || []).filter((it) => it.id !== op.id);
        out.patches = (out.patches || []).filter((pt) => pt.id !== op.id);
        out.rooms = out.rooms.filter((r) => r.id !== op.id);
        out.openings = out.openings.filter((o) => o.id !== op.id && o.wall !== op.id);
      } else if (op.op === "paintWall") {
        const c = typeof op.color === "string" && /^#[0-9a-f]{6}$/i.test(op.color) ? op.color : undefined, mk = MATERIALS[op.mat] ? op.mat : undefined;
        out.walls = out.walls.map((w) => {
          if (op.id !== "*" && w.id !== op.id) return w;
          const sides = op.side === "a" ? ["A"] : op.side === "b" ? ["B"] : ["A", "B"];
          const n = { ...w };
          for (const S of sides) { if (c) n["color" + S] = c; if (mk) n["mat" + S] = mk; }
          return n;
        });
      } else if (op.op === "addPic") {
        if (typeof op.pic === "string" && ((/^https:\/\//.test(op.pic) && op.pic.length < 600) || (/^data:image\/(png|jpeg|webp);base64,/.test(op.pic) && op.pic.length < 600000)))
          out.items = [...(out.items || []), { id: uid("i"), pic: op.pic, name: String(op.name || "").slice(0, 60), x: num(op.x, -500, 500) ?? 0, z: num(op.z, -500, 500) ?? 0, y: 0, rot: 0, s: 1, h: num(op.h, 0.2, 8) ?? 1 }].slice(0, 120);
      } else if (op.op === "setPlot") {
        const w = num(op.w, 5, 200), d = num(op.d, 5, 200);
        if (w && d) out.plot = { w: r2(w), d: r2(d), ground: op.ground === "grass" ? "grass" : "soil" };
      } else if (op.op === "lay") {
        // lay courses of blocks on one wall (id) or on every house wall ("*"): n courses of 20 cm, or the whole wall (full)
        const RAW = { block: "#b9b6ae", brick: "#b5654f", stone: "#c8b89a" };
        out.walls = out.walls.map((w) => {
          if ((op.id === "*" ? w.fence : w.id !== op.id)) return w;
          const n = { ...w };
          if (RAW[op.mat]) { n.matA = n.matB = op.mat; n.colorA = n.colorB = RAW[op.mat]; }
          const frac = num(op.frac, 0, 1);
          n.built = op.full ? n.h : frac !== undefined ? Math.min(n.h, r2(Math.round((frac * n.h) / 0.2) * 0.2)) : Math.min(n.h, r2((n.built ?? 0) + 0.2 * (num(op.n, 1, 30) ?? 1)));
          return n;
        });
      } else if (op.op === "pour") {
        out.rooms = out.rooms.map((r) => (op.id === "*" || r.id === op.id ? { ...r, slab: true } : r));
      } else if (op.op === "patch") {
        const x = num(op.x, -500, 500), z = num(op.z, -500, 500), w = num(op.w, 0.3, 200), d = num(op.d, 0.3, 200);
        if ([x, z, w, d].every((v) => v !== undefined))
          out.patches = [...(out.patches || []), { id: uid("p"), kind: ["grass", "paving", "gravel", "soil", "pool"].includes(op.kind) ? op.kind : "grass", x: r2(x), z: r2(z), w: r2(w), d: r2(d) }].slice(0, 80);
      } else if (op.op === "fence") {
        // a wall around the whole plot with a car gate and a front door on the street side
        const P = out.plot; if (!P) continue;
        out.walls = out.walls.filter((w) => !w.fence);
        const h = num(op.h, 1, 4) ?? 2, mat = MATERIALS[op.mat] ? op.mat : "stone", col = typeof op.color === "string" && /^#[0-9a-f]{6}$/i.test(op.color) ? op.color : "#c8b89a";
        const mk = (x1, z1, x2, z2) => ({ id: uid("w"), x1, z1, x2, z2, t: 0.2, h, fence: true, color: col, matA: mat, matB: mat });
        const front = mk(0, P.d, P.w, P.d);
        out.walls.push(mk(0, 0, P.w, 0), mk(P.w, 0, P.w, P.d), front, mk(0, 0, 0, P.d));
        const gate = Math.min(3.5, P.w * 0.35);
        out.openings.push({ id: uid("o"), wall: front.id, at: r2(P.w * 0.3), w: gate, h: Math.min(h, 2), sill: 0, kind: "door" });
        if (P.w > 7) out.openings.push({ id: uid("o"), wall: front.id, at: r2(P.w * 0.72), w: 1, h: Math.min(h, 2), sill: 0, kind: "door" });
      } else if (op.op === "addProp") {
        if (PROPS[op.prop])
          out.items = [...(out.items || []), { id: uid("i"), prop: op.prop, name: String(op.name || op.prop).slice(0, 60), color: /^#[0-9a-f]{6}$/i.test(op.color || "") ? op.color : undefined, x: num(op.x, -500, 500) ?? 0, z: num(op.z, -500, 500) ?? 0, y: num(op.y, 0, 12) ?? 0, rot: num(op.rot, -720, 720) ?? 0, s: num(op.s, 0.2, 5) ?? 1, ...(out.lv ? { lv: out.lv } : {}) }].slice(0, 400);
      } else if (op.op === "addItem") {
        if (typeof op.ph === "string" && /^[A-Za-z0-9_-]{2,60}$/.test(op.ph))
          out.items = [...(out.items || []), { id: uid("i"), ph: op.ph, name: String(op.name || op.ph).slice(0, 60), x: num(op.x, -500, 500) ?? 0, z: num(op.z, -500, 500) ?? 0, y: num(op.y, 0, 10) ?? 0, rot: num(op.rot, -720, 720) ?? 0, s: num(op.s, 0.2, 5) ?? 1, ...(out.lv ? { lv: out.lv } : {}) }].slice(0, 400);
      } else if (op.op === "setLv") { // work on another floor
        out.lv = Math.max(0, Math.min(topLv(out) + 1, Math.round(Number(op.lv) || 0)));
      } else if (op.op === "addFloor") { // a new storey on top; "copy" repeats the floor below (rooms, walls, windows)
        const from = topLv(out), to = from + 1;
        if (to <= 30) {
          if (op.copy) {
            const idMap = new Map();
            const nw = out.walls.filter((w) => !w.fence && lvOf(w) === from).map((w) => { const id = uid("w"); idMap.set(w.id, id); const { built, ...rest } = w; return { ...rest, id, lv: to, ...(op.built ? { built: w.h } : built !== undefined ? { built: 0 } : {}) }; });
            const no = out.openings.filter((o) => idMap.has(o.wall)).map((o) => ({ ...o, id: uid("o"), wall: idMap.get(o.wall),
              ...(o.kind === "door" && o.w > 2 ? { kind: "window", w: 2, h: 1.4, sill: 0.9, style: undefined } : {}) })); // a garage door upstairs becomes a window
            const nr = out.rooms.filter((r) => lvOf(r) === from).map((r) => ({ ...r, id: uid("r"), lv: to, slab: undefined }));
            out.walls = [...out.walls, ...nw]; out.openings = [...out.openings, ...no]; out.rooms = [...out.rooms, ...nr];
          }
          out.lv = to;
        }
        out.items = (out.items || []).map((it) => (it.id === op.id ? { ...it, ...clean({ x: num(op.x, -500, 500), z: num(op.z, -500, 500), y: num(op.y, 0, 10), rot: num(op.rot, -720, 720), s: num(op.s, 0.2, 5), h: num(op.h, 0.2, 8), color: /^#[0-9a-f]{6}$/i.test(op.color || "") ? op.color : undefined }) } : it));
      } else if (op.op === "clear") {
        out = { ...emptyModel(), plot: op.keepPlot ? out.plot : undefined };
      }
    } catch { /* skip a broken edit */ }
  }
  out.openings = out.openings.filter((o) => out.walls.some((w) => w.id === o.wall));
  out.items = out.items || [];
  return out;
}

// Quantities and cost (a rough, preliminary estimate). Rules of thumb are shown to the user next to each line.
export const DEFAULT_PRICES = { block: 450, plaster: 8000, paint: 4500, tile: 18000, concrete: 125000, door: 175000, window: 150000 };
export function boq(m, prices = DEFAULT_PRICES) {
  let wallArea = 0, wallVol = 0, openArea = 0, doors = 0, windows = 0;
  for (const w of m.walls) { const L = wallLen(w); wallArea += L * w.h; wallVol += L * w.h * w.t; }
  for (const o of m.openings) { openArea += o.w * o.h; if (o.kind === "door") doors++; else windows++; }
  const net = Math.max(0, wallArea - openArea);
  const floor = m.rooms.reduce((s, r) => s + r.w * r.d, 0);
  const lines = [
    { k: "block", qty: Math.ceil(net * 12.5), unit: "pcs", rule: "12.5 / m²" },
    { k: "plaster", qty: Math.round(net * 2), unit: "m²", rule: "2 × wall" },
    { k: "paint", qty: Math.round(net * 2), unit: "m²", rule: "2 × wall" },
    { k: "tile", qty: Math.round(floor * 1.05), unit: "m²", rule: "floor + 5%" },
    { k: "concrete", qty: Math.round(floor * 0.15 * 10) / 10, unit: "m³", rule: "roof slab 15 cm" },
    { k: "door", qty: doors, unit: "pcs", rule: "" },
    { k: "window", qty: windows, unit: "pcs", rule: "" },
  ].map((l) => ({ ...l, price: prices[l.k] ?? 0, cost: Math.round(l.qty * (prices[l.k] ?? 0)) }));
  return { lines, total: lines.reduce((s, l) => s + l.cost, 0), floor: Math.round(floor * 10) / 10, net: Math.round(net * 10) / 10, wallVol: Math.round(wallVol * 10) / 10 };
}

// ---------- the 3D view ----------

function textSprite(text, { size = 0.5, color = "#1d1d1f", bg = "rgba(255,255,255,0.88)", bold = true } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  const font = `${bold ? "700 " : ""}56px 'Noto Kufi Arabic','Vazirmatn',system-ui,sans-serif`;
  g.font = font;
  const lines = String(text).split("\n");
  const W = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + 40, H = lines.length * 70 + 24;
  c.width = W; c.height = H;
  g.font = font; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = bg; g.beginPath(); g.roundRect?.(0, 0, W, H, 20); g.fill();
  g.fillStyle = color;
  lines.forEach((l, i) => g.fillText(l, W / 2, 12 + 35 + i * 70));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, fog: false }));
  s.scale.set((size * W) / 70, (size * H) / 70, 1);
  s.renderOrder = 10;
  return s;
}

export class Studio3D {
  constructor(canvas, { real = false } = {}) {
    this.canvas = canvas;
    this.real = real; // the "Realistic" section: no outline edges, open land around, building site look
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }));
    // sharp picture when still; a lighter one while a finger moves the view (smooth on phones)
    this.fullPR = Math.min(2, window.devicePixelRatio || 1);
    this.fastPR = Math.max(1, Math.min(1.25, this.fullPR * 0.6));
    r.setPixelRatio(this.fullPR);
    // shadows only get recomputed when something in the scene changes, not when the camera turns
    r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.9;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    const phone = (this.phone = Math.min(window.innerWidth, window.innerHeight) < 700);

    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color("#c9d6e2");
    // a real sky (sun position follows the hour); it also lights the scene and shows in glass
    this.pmrem = new THREE.PMREMGenerator(r);
    this.skyObj = new Sky(); this.skyObj.scale.setScalar(1000);
    Object.assign(this.skyObj.material.uniforms, {});
    const U = this.skyObj.material.uniforms;
    U.turbidity.value = 3.2; U.rayleigh.value = 1.1; U.mieCoefficient.value = 0.004; U.mieDirectionalG.value = 0.82;
    this.skyScene = new THREE.Scene(); this.skyScene.add(this.skyObj);
    try { this.roomEnv = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture; } catch {}
    scene.environment = this.roomEnv || null;
    this.hemi = new THREE.HemisphereLight(0xdfeaff, 0x8f8068, 0.3);
    scene.add(this.hemi);
    const sun = (this.sun = new THREE.DirectionalLight(0xfff1dc, 2.6));
    sun.castShadow = true;
    sun.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096);
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
    scene.add(sun, sun.target);
    this.fogC = new THREE.Color("#d5dde3");

    // the land around: open dusty ground (realistic) or a soft green-grey floor
    const groundMat = real ? surfaceMat("soil", "#a48d6d", 400, 400) : new THREE.MeshStandardMaterial({ color: "#b9c2ad", roughness: 1 });
    const ground = (this.ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
    scene.add(ground);
    this.grid = new THREE.GridHelper(200, 200, 0x9aa3ab, 0xbcc4ca);
    this.grid.material.transparent = true; this.grid.material.opacity = real ? 0.35 : 0.45; this.grid.material.depthWrite = false;
    scene.add(this.grid);
    this.ghostGrp = new THREE.Group(); scene.add(this.ghostGrp);

    this.group = new THREE.Group(); scene.add(this.group);
    this.items3d = new THREE.Group(); scene.add(this.items3d);
    { // sky: soft gradient
      const c = document.createElement("canvas"); c.width = 4; c.height = 256;
      const g2 = c.getContext("2d"), gr = g2.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "#7fa8cf"); gr.addColorStop(0.55, "#c4d6e6"); gr.addColorStop(1, "#eef1ec");
      g2.fillStyle = gr; g2.fillRect(0, 0, 4, 256);
      this.sky = new THREE.CanvasTexture(c); this.sky.colorSpace = THREE.SRGBColorSpace;
      this.planBg = new THREE.Color("#eef0ee");
    }
    this.overlay = new THREE.Group(); scene.add(this.overlay);

    this.persp = new THREE.PerspectiveCamera(50, 1, 0.05, 3000);
    this.persp.position.set(14, 13, 18);
    this.ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 500);
    this.ortho.up.set(0, 0, -1);
    this.ortho.position.set(5, 100, 5); this.ortho.lookAt(5, 0, 5);
    this.view = "3d";
    this.camera = this.persp;

    this.controls = new OrbitControls(this.persp, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.09;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    // easy fingers: one finger turns, two fingers pinch-zoom and slide; zoom goes towards the fingers
    this.controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    this.controls.rotateSpeed = phone ? 0.75 : 0.9;
    this.controls.zoomSpeed = phone ? 1.15 : 1;
    this.controls.panSpeed = phone ? 0.9 : 1;
    this.controls.screenSpacePanning = true;
    this.controls.zoomToCursor = true;
    this.controls.minDistance = 0.6; this.controls.maxDistance = 400;
    this.controls.target.set(5, 0, 5);
    this.plan = new OrbitControls(this.ortho, canvas);
    this.plan.enableRotate = false; this.plan.screenSpacePanning = true;
    this.plan.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
    this.plan.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    this.plan.target.set(5, 0, 5);
    this.plan.enabled = false;
    this.controls.addEventListener("change", () => this.camMoved());
    this.plan.addEventListener("change", () => this.camMoved());
    // a finger on the screen: drop any pending high-quality frame so nothing blocks the touch
    for (const c of [this.controls, this.plan]) c.addEventListener("start", () => { this.touching = true; this.aoDue = 0; this.lastMove = performance.now(); });
    for (const c of [this.controls, this.plan]) c.addEventListener("end", () => { this.touching = false; this.lastMove = performance.now(); });
    this.lastMove = 0;

    this.walk = { yaw: 0, pitch: 0, pos: new THREE.Vector3(), move: 0, turn: 0 };
    this.ray = new THREE.Raycaster();
    this.model = emptyModel();
    this.selected = null;
    this.dirty = true;
    this.alive = true;
    const loop = () => {
      if (!this.alive) return;
      requestAnimationFrame(loop);
      if (this.growStart) this.growStep();
      if (this.pouring) this.pourStep();
      if (this.drive) this.stepDrive();
      else if (this.view === "walk") this.stepWalk();
      else (this.view === "plan" ? this.plan : this.controls).update();
      // fast, lighter picture while things move; the sharp soft-shadowed (ambient occlusion) picture once it is still
      const now = performance.now();
      const moving = !!(this.touching || this.drive || now - this.lastMove < 260);
      const pr = moving ? this.fastPR : this.fullPR;
      if (this.r.getPixelRatio() !== pr) { this.r.setPixelRatio(pr); this.r.setSize(this.canvas.clientWidth || 300, this.canvas.clientHeight || 300, false); this._dirty = true; }
      if (this.wasMoving && !moving) this._dirty = true; // just stopped: one sharp frame, then the soft shadows
      this.wasMoving = moving;
      if (this._dirty) {
        this._dirty = false;
        if (this.shadowDue) { this.shadowDue = false; this.r.shadowMap.needsUpdate = true; }
        this.r.render(this.scene, this.camera);
        this.aoDue = moving ? 0 : now + (this.phone ? 650 : 450);
      } else if (this.aoDue && now > this.aoDue && !this.touching) { this.aoDue = 0; this.renderAO(); }
    };
    this.resize();
    this.placeSun(15);
    loop();
  }

  // anything in the scene changed (shadows must follow)
  get dirty() { return this._dirty; }
  set dirty(v) { this._dirty = v; if (v) this.shadowDue = true; }
  // only the camera moved: redraw, keep the shadows we already have
  camMoved() { this._dirty = true; this.lastMove = performance.now(); }

  // ambient occlusion: corners, joints and where things meet the ground get the soft darkening real light gives
  renderAO() {
    if (this.view === "plan" || this.aoOff) return;
    try {
      if (!this.composer) {
        const rt = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
        const c = (this.composer = new EffectComposer(this.r, rt));
        this.rpass = new RenderPass(this.scene, this.camera);
        const ao = (this.ao = new GTAOPass(this.scene, this.camera, 1, 1));
        const ns = this.phone ? 8 : 12;
        ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: ns, screenSpaceRadius: false });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: ns });
        ao.blendIntensity = 0.85;
        const hide = ao._overrideVisibility.bind(ao); // labels, glass and previews never cast ambient shadow
        ao._overrideVisibility = function () { hide(); this.scene.traverse((o) => { if (o.visible && (o.isSprite || (o.isMesh && o.material?.transparent))) { o.visible = false; this._visibilityCache.push(o); } }); };
        c.addPass(this.rpass); c.addPass(ao); c.addPass(new OutputPass());
      }
      const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300, pr = this.r.getPixelRatio();
      if (this.aoSize !== w + "x" + h + "x" + pr) { this.aoSize = w + "x" + h + "x" + pr; this.composer.setPixelRatio(pr); this.composer.setSize(w, h); }
      this.rpass.camera = this.camera; this.ao.camera = this.camera;
      this.composer.render();
    } catch (e) { this.aoOff = true; console.warn("ao off", e); this.r.render(this.scene, this.camera); }
  }

  resize() {
    const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300;
    this.r.setSize(w, h, false);
    this.persp.aspect = w / h; this.persp.updateProjectionMatrix();
    const half = this.orthoHalf || 10;
    this.ortho.left = (-half * w) / h; this.ortho.right = (half * w) / h; this.ortho.top = half; this.ortho.bottom = -half;
    this.ortho.updateProjectionMatrix();
    this.dirty = true;
  }

  bounds() {
    const xs = [], zs = [];
    for (const w of this.model.walls) xs.push(w.x1, w.x2), zs.push(w.z1, w.z2);
    for (const r of this.model.rooms) xs.push(r.x, r.x + r.w), zs.push(r.z, r.z + r.d);
    const P = this.model.plot;
    if (P) xs.push(0, P.w), zs.push(0, P.d);
    if (!xs.length) return { x0: 0, x1: 10, z0: 0, z1: 10 };
    return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  }

  fit() {
    const b = this.bounds(), cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, size = Math.max(6, b.x1 - b.x0, b.z1 - b.z0);
    this.controls.target.set(cx, 0.5, cz);
    const tall = Math.max(1, 1 / (this.persp.aspect || 1)); // phone held upright → step back further
    this.persp.position.set(cx + size * 0.8 * tall, size * 0.95 * tall, cz + size * 1.15 * tall);
    this.plan.target.set(cx, 0, cz);
    this.ortho.position.set(cx, 100, cz);
    this.ortho.zoom = 1; this.orthoHalf = size * 0.62; this.resize();
    this.walk.pos.set(cx, 1.6, cz); this.walk.yaw = 0; this.walk.pitch = 0;
    this.placeSun();
    this.dirty = true;
  }

  // Sun: from the south-west in the afternoon (Kurdistan) — long soft shadows.
  placeSun(hour = 15) {
    const b = this.bounds(), cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, size = Math.max(8, b.x1 - b.x0, b.z1 - b.z0);
    const az = ((hour - 12) / 6) * (Math.PI / 2), el = Math.max(0.25, Math.cos(((hour - 12) / 7) * (Math.PI / 2)) * 1.05);
    this.sun.position.set(cx + Math.sin(az) * size * 1.4, size * 1.2 * el + 4, cz + Math.cos(az) * size * 1.2);
    this.sun.target.position.set(cx, 0, cz);
    const sh = size * 0.85 + 4;
    Object.assign(this.sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh, near: 0.5, far: size * 8 });
    this.sun.shadow.camera.updateProjectionMatrix();
    // warm low sun in the morning / evening, white at noon
    const low = Math.max(0, 1 - el);
    this.sun.color.setHSL(0.09, 0.55 * low + 0.15, 0.93 - low * 0.08);
    this.sun.intensity = 1.55 + el * 0.55;
    if (this.hour !== hour || !this.skyEnv) {
      this.hour = hour;
      const dir = this.sun.position.clone().sub(this.sun.target.position).normalize();
      this.skyObj.material.uniforms.sunPosition.value.copy(dir);
      try { const old = this.skyEnv; this.skyEnv = this.pmrem.fromScene(this.skyScene, 0, 1, 2000).texture; old?.dispose(); } catch { this.skyEnv = null; }
      this.fogC.setHSL(0.58, 0.18, 0.84 - low * 0.06);
    }
    this.applyLook();
    this.dirty = true;
  }

  // sky, fog and reflections for the current view (the plan stays a clean drawing)
  applyLook() {
    const plan = this.view === "plan";
    const b = this.bounds(), size = Math.max(10, b.x1 - b.x0, b.z1 - b.z0);
    if (plan) { this.scene.background = this.planBg; this.scene.environment = this.roomEnv || null; this.scene.fog = null; }
    else {
      this.scene.background = this.skyEnv || this.sky;
      this.scene.backgroundIntensity = 0.75;
      this.scene.environment = this.skyEnv || this.roomEnv || null;
      this.scene.environmentIntensity = this.skyEnv ? 0.38 : 0.9;
      this.scene.fog = this.view === "walk" && !this.model.plot ? null : new THREE.Fog(this.fogC, size * 3 + 40, size * 9 + 160);
    }
    this.dirty = true;
  }

  setView(v) {
    this.view = v;
    this.controls.enabled = v === "3d";
    this.plan.enabled = v === "plan";
    this.camera = v === "plan" ? this.ortho : this.persp;
    if (v === "walk" && this.model.plot) {
      const P = this.model.plot;
      this.walk.pos.set(P.w / 2, 1.6, P.d + 4); this.walk.yaw = 0; this.walk.pitch = -0.05; // on the street, facing the house
    } else if (v === "walk") {
      const b = this.bounds();
      const room = this.model.rooms[0];
      this.walk.pos.set(room ? room.x + room.w / 2 : (b.x0 + b.x1) / 2, 1.6, room ? room.z + room.d * 0.88 : b.z1 - 0.5);
      this.walk.pitch = -0.08; this.walk.yaw = 0;
    }
    this.persp.fov = v === "walk" ? 70 : 50; this.persp.updateProjectionMatrix();
    this.build();
  }

  // step inside a room: stand near its front edge looking in, with a wide view
  walkInto(id) {
    const r = this.model.rooms.find((x) => x.id === id);
    if (!r) return;
    if (this.view !== "walk") this.setView("walk");
    this.walk.pos.set(r.x + r.w / 2, 1.6 + lvOf(r) * floorH(this.model), r.z + r.d - Math.min(0.6, r.d / 3)); this.walk.yaw = 0; this.walk.pitch = -0.1;
    this.persp.fov = 78; this.persp.updateProjectionMatrix();
    this.dirty = true;
  }
  // interior design: a very wide camera inside one room — from one of its 4 corners up near the ceiling, or from above
  roomCam(id, k = 0) {
    const r = this.model.rooms.find((x) => x.id === id);
    if (!r) return;
    this.interior = id;
    if (this.view !== "walk") this.setView("walk");
    const H = Math.max(2.6, ...this.model.walls.map((w) => w.h || 3)) , w = this.walk;
    w.target = null; w.move = 0; w.turn = 0;
    if (k === 4) { // above the room, looking down (no ceiling)
      const hh = H + Math.max(r.w, r.d) * 0.95;
      w.pos.set(r.x + r.w / 2, hh + lvOf(r) * floorH(this.model), r.z + r.d / 2 + hh / Math.tan(1.25)); w.yaw = 0; w.pitch = -1.25; // the centre of the view lands on the room's centre
      this.persp.fov = 60;
    } else {
      const cs = [[0.35, 0.35], [r.w - 0.35, 0.35], [r.w - 0.35, r.d - 0.35], [0.35, r.d - 0.35]][k % 4];
      w.pos.set(r.x + cs[0], Math.min(H - 0.25, 2.35) + lvOf(r) * floorH(this.model), r.z + cs[1]);
      const tx = r.x + r.w / 2 - w.pos.x, tz = r.z + r.d / 2 - w.pos.z;
      w.yaw = Math.atan2(-tx, -tz); w.pitch = -Math.atan2(w.pos.y - lvOf(r) * floorH(this.model) - 0.7, Math.hypot(tx, tz)) * 0.9;
      this.persp.fov = Math.min(105, 80 + Math.max(0, 6 - Math.min(r.w, r.d)) * 6); // smaller rooms → wider lens
    }
    this.persp.updateProjectionMatrix(); this.build(); this.dirty = true;
  }
  leaveRoom() { this.interior = null; this.persp.fov = 50; this.persp.updateProjectionMatrix(); this.build(); }
  walkOutside() {
    const P = this.model.plot, b = this.bounds();
    this.walk.pos.set(P ? P.w / 2 : (b.x0 + b.x1) / 2, 1.6, P ? P.d + 4 : b.z1 + 4); this.walk.yaw = 0; this.walk.pitch = -0.05;
    this.persp.fov = 70; this.persp.updateProjectionMatrix(); this.dirty = true;
  }

  look(dx, dy) { this.walk.yaw -= dx * 0.005; this.walk.pitch = Math.max(-1.2, Math.min(1.2, this.walk.pitch - dy * 0.004)); this.camMoved(); }
  stepWalk() {
    const w = this.walk;
    if (w.target && !w.move && !w.turn) { // tapped a spot: turn towards it and walk there
      const tx = w.target.x - w.pos.x, tz = w.target.z - w.pos.z, dist = Math.hypot(tx, tz);
      if (dist < 0.25) w.target = null;
      else {
        const want = Math.atan2(-tx, -tz); let dy = want - w.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        w.yaw += dy * 0.18;
        const st = Math.min(dist, Math.abs(dy) > 0.6 ? 0.02 : dist > 12 ? 0.22 : 0.08), dx = (tx / dist) * st, dz = (tz / dist) * st;
        if (this.free(w.pos.x + dx, w.pos.z + dz)) { w.pos.x += dx; w.pos.z += dz; }
        else if (this.free(w.pos.x + dx, w.pos.z)) w.pos.x += dx;
        else if (this.free(w.pos.x, w.pos.z + dz)) w.pos.z += dz;
        else w.target = null; // a wall is in the way
        this.camMoved();
      }
    }
    if (w.move) {
      const dx = -Math.sin(w.yaw) * w.move * 0.06, dz = -Math.cos(w.yaw) * w.move * 0.06;
      // walls stop you; open doors let you through. Slide along a wall when walking at an angle.
      if (this.free(w.pos.x + dx, w.pos.z + dz)) { w.pos.x += dx; w.pos.z += dz; }
      else if (this.free(w.pos.x + dx, w.pos.z)) w.pos.x += dx;
      else if (this.free(w.pos.x, w.pos.z + dz)) w.pos.z += dz;
      this.camMoved();
    }
    if (w.turn) { w.yaw += w.turn * 0.03; this.camMoved(); }
    this.persp.position.copy(w.pos);
    this.persp.rotation.set(w.pitch, w.yaw, 0, "YXZ");
  }

  // walk to a tapped point (walk view)
  walkTo(cx, cy) { const p = this.toFloor(cx, cy); if (!p) return false; this.walk.target = { x: p.x, z: p.z }; this.walk.pitch = Math.max(-0.15, Math.min(0.1, this.walk.pitch)); return true; }

  // ---------- drive a car: get in, gas / reverse / steer, the camera follows (behind or the driver's seat) ----------
  startDrive(id) {
    const it = (this.model.items || []).find((x) => x.id === id), o = this.itemObjs?.get(id);
    if (!it || !o) return false;
    this.drive = { id, o, x: it.x, z: it.z, rot: it.rot || 0, v: 0, move: 0, turn: 0, cam: "chase", t: performance.now(), len: 2.4 * (it.s || 1) };
    this.camera = this.persp; this.controls.enabled = false; this.plan.enabled = false;
    this.persp.fov = 62; this.persp.updateProjectionMatrix();
    this.selected = null; this.build();
    this.stepDrive(); return true;
  }
  stopDrive() {
    const d = this.drive; if (!d) return null;
    d.o.visible = true; if (this.cockpit) this.cockpit.visible = false;
    this.drive = null; this.persp.fov = 50; this.persp.updateProjectionMatrix();
    return { id: d.id, x: Math.round(d.x * 100) / 100, z: Math.round(d.z * 100) / 100, rot: Math.round(((d.rot % 360) + 360) % 360) };
  }
  // dashboard, steering wheel, bonnet and pillars, fixed to the camera
  makeCockpit(d) {
    const c = (this.cockpit = new THREE.Group());
    let paint = "#888"; d.o.traverse((x) => { if (x.material?.clearcoat === 1 && x.material.metalness > 0.5) paint = "#" + x.material.color.getHexString(); });
    const dark = new THREE.MeshStandardMaterial({ color: "#1d1e21", roughness: 0.8 }), body = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.55, roughness: 0.3, clearcoat: 1 });
    const box = (w, h, dd, x, y, z, m, rx = 0, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); c.add(b); return b; };
    box(2.2, 0.06, 2.2, 0.35, -0.78, -2.3, body, 0.06);             // bonnet
    box(2.0, 0.3, 0.6, 0.35, -0.6, -0.85, dark);                    // dashboard
    box(0.5, 0.12, 0.05, 0, -0.42, -0.58, new THREE.MeshStandardMaterial({ color: "#0b0b0c", emissive: "#2a6fff", emissiveIntensity: 0.25 })); // gauges
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 32), dark); wheel.position.set(0, -0.48, -0.52); wheel.rotation.x = -0.35; c.add(wheel);
    box(0.36, 0.03, 0.03, 0, -0.48, -0.52, dark, -0.35);
    box(0.06, 1.3, 0.08, -0.62, 0.05, -0.95, dark, 0, -0.45); box(0.06, 1.3, 0.08, 1.35, 0.05, -0.95, dark, 0, 0.45); // pillars
    box(2.4, 0.08, 0.6, 0.35, 0.55, -0.7, dark);                    // roof edge
    c.traverse((x) => { x.renderOrder = 10; });
    this.persp.add(c); if (!this.persp.parent) this.scene.add(this.persp);
  }
  stepDrive() {
    const d = this.drive, now = performance.now(), dt = Math.min(0.05, (now - d.t) / 1000); d.t = now;
    const target = d.move > 0 ? 9 : d.move < 0 ? -3.5 : 0;
    d.v += (target - d.v) * Math.min(1, dt * (d.move ? 1.2 : 2.5));
    if (Math.abs(d.v) < 0.02 && !d.move) d.v = 0;
    if (d.v) d.rot += d.turn * Math.sign(d.v) * Math.min(1, Math.abs(d.v) / 2) * dt * 55;
    const r = (d.rot * Math.PI) / 180, fx = Math.cos(r), fz = -Math.sin(r);
    if (d.v) {
      const nx = d.x + fx * d.v * dt, nz = d.z + fz * d.v * dt, nose = Math.sign(d.v) * d.len;
      if (this.free(nx + fx * nose, nz + fz * nose)) { d.x = nx; d.z = nz; } else d.v = 0; // bumped into a wall
    }
    d.o.position.x = d.x; d.o.position.z = d.z; d.o.rotation.y = r;
    d.o.visible = d.cam !== "inside"; // from the seat you see the dashboard, not the car's own shell
    if (this.cockpit) this.cockpit.visible = d.cam === "inside";
    if (d.cam === "inside" && !this.cockpit) this.makeCockpit(d);
    if (d.cam === "inside") { // driver's seat, left side
      this.persp.position.set(d.x + fx * 0.15 + fz * 0.38, 1.25 * (d.len / 2.4), d.z + fz * 0.15 - fx * 0.38);
      this.persp.lookAt(d.x + fx * 10, 1.0, d.z + fz * 10);
    } else {
      const want = new THREE.Vector3(d.x - fx * (d.len * 2.8), 2.6 + d.len * 0.4, d.z - fz * (d.len * 2.8));
      this.persp.position.lerp(want, d.v || d.first ? 0.15 : 1); d.first = true;
      this.persp.lookAt(d.x + fx * 3, 1, d.z + fz * 3);
    }
    if (d.v || d.turn || d.move) this.dirty = true;
    else if (!d.drawn) { d.drawn = true; this.dirty = true; }
    if (d.v || d.move) d.drawn = false;
  }

  // can a person stand here? (30 cm from any wall, unless it is the gap of a door)
  free(x, z) {
    const wl = Math.max(0, Math.round((this.walk.pos.y - 1.6) / floorH(this.model)));
    for (const w of this.model.walls) {
      if (lvOf(w) !== wl) continue;
      const L = wallLen(w); if (!L) continue;
      if ((w.built ?? w.h) < 0.5) continue; // you can step over a wall that is still low
      const ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L;
      const s = (x - w.x1) * ux + (z - w.z1) * uz;
      if (s < -0.3 || s > L + 0.3) continue;
      const d = Math.abs((x - w.x1) * uz - (z - w.z1) * ux);
      if (d > w.t / 2 + 0.28) continue;
      const door = this.model.openings.some((o) => o.wall === w.id && o.kind === "door" && s > o.at - o.w / 2 + 0.1 && s < o.at + o.w / 2 - 0.1);
      if (!door) return false;
    }
    return true;
  }

  // "build it": the walls rise course by course (20 cm rows of blocks), doors and windows appear when the wall reaches them
  animateBuild(ms = 5200, ids = null) { this.growStart = performance.now(); this.growMs = ms; this.growIds = ids ? new Set(ids) : null; this.dirty = true; }
  growStep() {
    const t = Math.min(1, (performance.now() - this.growStart) / this.growMs);
    const maxH = Math.max(3, ...this.model.walls.filter((w) => !this.growIds || this.growIds.has(w.id)).map((w) => w.h));
    const top = Math.max(0.2, Math.ceil((t * maxH) / 0.2) * 0.2); // whole courses of blocks
    if (top !== this.buildTop) { this.buildTop = top; this.build(); }
    if (t >= 1) { const ids = this.growIds; this.growStart = null; this.buildTop = null; this.growIds = null; this.build(); if (ids) this.onRoomBuilt?.(); else this.onBuilt?.(); }
  }
  // pouring a roof slab: the concrete fills up and dries from dark to light
  pourStep() {
    const P = this.pouring, t = Math.min(1, (performance.now() - P.t0) / 1800);
    this.group.traverse((o) => {
      if (o.userData?.pour !== P.id) return;
      o.scale.y = Math.max(0.03, t); o.position.y = o.userData.y0 + (0.22 * Math.max(0.03, t)) / 2;
      o.material.color.copy(new THREE.Color("#5c5a56").lerp(new THREE.Color("#bdb8ae"), t * t));
    });
    this.dirty = true;
    if (t >= 1) { this.pouring = null; this.build(); }
  }
  pour(id) { this.pouring = { id, t0: performance.now() }; this.build(); }

  setModel(m) { this.model = m; this.build(); }
  setSelected(id) { this.selected = id; this.build(); }

  build() {
    this.grassUsed = 0;
    const g = this.group;
    const kill = (mm) => { if (!mm || mm.shared) return; mm.map?.dispose?.(); mm.dispose?.(); };
    g.traverse((o) => { if (!o.geometry?.userData?.shared) o.geometry?.dispose?.(); if (Array.isArray(o.material)) o.material.forEach(kill); else kill(o.material); });
    g.clear();
    const plan = this.view === "plan";
    const m = this.model;
    const selColor = new THREE.Color("#e8a317");
    const edgeMat = (this.edgeMat ||= Object.assign(new THREE.LineBasicMaterial({ color: "#2a2a2a", transparent: true, opacity: 0.32 }), { shared: true }));
    const edges = !this.real;

    const walk = this.view === "walk";
    let lights = 0;
    const P = m.plot;
    if (P) {
      const soil = (P.ground || "grass") === "soil";
      const grass = new THREE.Mesh(new THREE.BoxGeometry(P.w, 0.04, P.d), plan ? new THREE.MeshBasicMaterial({ color: soil ? "#d9c3a5" : "#cfe3c0" }) : surfaceMat(soil ? "soil" : "grass", soil ? "#8b6a48" : "#5d8a3c", P.w, P.d));
      grass.position.set(P.w / 2, -0.02, P.d / 2); grass.receiveShadow = true; g.add(grass);
      // the street in front (asphalt), a kerb and pavement, dashed middle line
      const road = new THREE.Mesh(new THREE.BoxGeometry(P.w + 40, 0.02, 8), plan ? new THREE.MeshBasicMaterial({ color: "#8d8f93" }) : surfaceMat("asphalt", "#3c3e42", P.w + 40, 8));
      road.position.set(P.w / 2, -0.03, P.d + 2 + 4); road.receiveShadow = true; g.add(road);
      const walkway = new THREE.Mesh(new THREE.BoxGeometry(P.w + 40, 0.12, 2), surfaceMat("tile", "#c9c4ba", P.w + 40, 2));
      walkway.position.set(P.w / 2, 0.02, P.d + 1); walkway.receiveShadow = true; g.add(walkway);
      for (let x = -18; x < P.w + 18; x += 4) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2, 0.025, 0.15), new THREE.MeshBasicMaterial({ color: "#f2f2ea" }));
        dash.position.set(x, -0.01, P.d + 6); g.add(dash);
      }
      // lawn, paving and gravel the user laid in the yard
      for (const pt of m.patches || []) {
        if (pt.kind === "pool" && !plan) { // swimming pool: tiled rim and clear blue water
          const gp = new THREE.Group(); gp.position.set(pt.x + pt.w / 2, 0, pt.z + pt.d / 2);
          const rim = surfaceMat("tile", "#e9e6df", 1, 1);
          for (const [w2, d2, x2, z2] of [[pt.w, 0.3, 0, -pt.d / 2], [pt.w, 0.3, 0, pt.d / 2], [0.3, pt.d, -pt.w / 2, 0], [0.3, pt.d, pt.w / 2, 0]]) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(w2, 0.12, d2), rim); b.position.set(x2, 0.06, z2); b.receiveShadow = true; b.userData = { type: "patch", id: pt.id }; gp.add(b);
          }
          const water = new THREE.Mesh(new THREE.BoxGeometry(pt.w - 0.3, 0.05, pt.d - 0.3), new THREE.MeshPhysicalMaterial({ color: this.selected === pt.id ? "#e8a317" : "#2fa4d9", roughness: 0.05, metalness: 0.1, clearcoat: 1, transmission: 0.2 }));
          water.position.y = 0.03; water.userData = { type: "patch", id: pt.id }; gp.add(water);
          g.add(gp); continue;
        }
        if (pt.kind === "grass" && !plan) this.grassOn(g, pt);
        const col = { grass: "#5d8a3c", paving: "#cfc8bb", gravel: "#a8a39a", soil: "#8b6a48" }[pt.kind];
        const mk = pt.kind === "paving" ? "tile" : pt.kind;
        const pm = new THREE.Mesh(new THREE.BoxGeometry(pt.w, 0.03, pt.d), plan ? new THREE.MeshBasicMaterial({ color: { grass: "#a9d18e", paving: "#e3ddd2", gravel: "#cfcac1", soil: "#d9c3a5", pool: "#8fd0ef" }[pt.kind] }) : surfaceMat(mk, col, pt.w, pt.d));
        if (this.selected === pt.id) pm.material.emissive = selColor.clone().multiplyScalar(0.35);
        pm.position.set(pt.x + pt.w / 2, 0.012, pt.z + pt.d / 2); pm.receiveShadow = true;
        pm.userData = { type: "patch", id: pt.id };
        g.add(pm);
      }
      // the plot's edge (dashed gold line) and its size
      const pts = [[0, 0], [P.w, 0], [P.w, P.d], [0, P.d], [0, 0]].map(([x, z]) => new THREE.Vector3(x, 0.05, z));
      const edge = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: "#e8a317", dashSize: 0.5, gapSize: 0.3 }));
      edge.computeLineDistances(); g.add(edge);
      if (!walk && !this.drive) {
        const tag = textSprite(`${P.w}×${P.d} م · ${Math.round(P.w * P.d)} م²`, { size: plan ? 0.3 : 0.45, bg: "rgba(232,163,23,0.95)", color: "#1b1300" });
        tag.position.set(P.w / 2, plan ? 0.3 : 0.6, P.d + 1); g.add(tag);
      }
    }
    // ---- one group per floor, lifted to its height; the plan shows one floor, 3D the whole building ----
    const FH = floorH(m), curLv = m.lv || 0;
    const levels = [...new Set([0, ...m.rooms.map(lvOf), ...m.walls.map(lvOf)])].sort((a, b) => a - b);
    const gTop = g;
    for (const LV of levels) {
    if (plan ? LV !== curLv : LV > curLv && (this.onlyLv || this.interior)) continue;
    const g = new THREE.Group(); g.position.y = plan ? 0 : LV * FH; gTop.add(g);
    const lvRooms = m.rooms.filter((r) => lvOf(r) === LV), lvWalls = m.walls.filter((w) => lvOf(w) === LV);
    for (const rm of lvRooms) {
      if (LV > 0 && !plan) { // an upper floor stands on a concrete slab
        const sl = new THREE.Mesh(new THREE.BoxGeometry(rm.w + 0.3, 0.22, rm.d + 0.3), surfaceMat("concrete", "#bdb8ae", rm.w, rm.d));
        sl.position.set(rm.x + rm.w / 2, -0.11, rm.z + rm.d / 2); sl.castShadow = true; sl.receiveShadow = true; g.add(sl);
      }
      const fcol = rm.floor || ROOM_TYPES[rm.type] || ROOM_TYPES.other;
      const site = this.real && !rm.fmat && !rm.floor; // a building site: bare concrete floor until you choose tiles
      const mat = plan ? new THREE.MeshStandardMaterial({ color: fcol, roughness: 0.85 }) : site ? surfaceMat("concrete", "#a8a399", rm.w, rm.d) : surfaceMat(rm.fmat || "tile", fcol, rm.w, rm.d);
      if (this.selected === rm.id) mat.emissive = selColor.clone().multiplyScalar(0.35);
      const f = new THREE.Mesh(new THREE.BoxGeometry(rm.w, 0.06, rm.d), mat);
      f.position.set(rm.x + rm.w / 2, 0.03, rm.z + rm.d / 2); f.receiveShadow = true;
      f.userData = { type: "room", id: rm.id };
      g.add(f);
      const H = m.wallH || 3;
      const roofed = !m.plot || rm.slab; // a plot project has a ceiling only after its slab is poured
      if (!plan && ((walk && roofed) || this.ceiling)) { // ceiling, seen from inside
        const c = new THREE.Mesh(new THREE.PlaneGeometry(rm.w, rm.d), new THREE.MeshStandardMaterial({ color: "#f7f5f0", roughness: 0.95, side: THREE.DoubleSide }));
        c.rotation.x = Math.PI / 2; c.position.set(rm.x + rm.w / 2, H - 0.01, rm.z + rm.d / 2); c.receiveShadow = true;
        g.add(c);
      }
      if (!plan && !this.interior && ((this.roof && !walk) || (rm.slab && (!walk || true)))) { // flat concrete roof slab with a small overhang
        const r = new THREE.Mesh(new THREE.BoxGeometry(rm.w + 0.3, 0.22, rm.d + 0.3), surfaceMat("concrete", "#bdb8ae", rm.w, rm.d));
        r.position.set(rm.x + rm.w / 2, H + 0.11, rm.z + rm.d / 2); r.castShadow = true; r.receiveShadow = true;
        r.userData = { type: "room", id: rm.id, after: H, pour: this.pouring?.id === rm.id ? rm.id : undefined, y0: H };
        g.add(r);
        if (edges) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(r.geometry), edgeMat); e.position.copy(r.position); e.userData = { after: H }; g.add(e); }
        const covered = m.rooms.some((u) => lvOf(u) === LV + 1 && u.x < rm.x + rm.w - 0.1 && u.x + u.w > rm.x + 0.1 && u.z < rm.z + rm.d - 0.1 && u.z + u.d > rm.z + 0.1);
        if (!covered && this.real && !this.pouring) { // the roof's edge: a low parapet on the outer sides
          const pm = surfaceMat("concrete", "#c9c4ba", 1, 0.6), ph = 0.6;
          const near = (side) => m.rooms.some((u) => lvOf(u) === LV && u.id !== rm.id && (u.slab || this.roof) && (
            side === "n" ? Math.abs(u.z + u.d - rm.z) < 0.05 && u.x < rm.x + rm.w && u.x + u.w > rm.x : side === "s" ? Math.abs(u.z - (rm.z + rm.d)) < 0.05 && u.x < rm.x + rm.w && u.x + u.w > rm.x
              : side === "w" ? Math.abs(u.x + u.w - rm.x) < 0.05 && u.z < rm.z + rm.d && u.z + u.d > rm.z : Math.abs(u.x - (rm.x + rm.w)) < 0.05 && u.z < rm.z + rm.d && u.z + u.d > rm.z));
          for (const [side, w2, d2, x2, z2] of [["n", rm.w + 0.3, 0.15, rm.x + rm.w / 2, rm.z - 0.075], ["s", rm.w + 0.3, 0.15, rm.x + rm.w / 2, rm.z + rm.d + 0.075], ["w", 0.15, rm.d + 0.3, rm.x - 0.075, rm.z + rm.d / 2], ["e", 0.15, rm.d + 0.3, rm.x + rm.w + 0.075, rm.z + rm.d / 2]]) {
            if (near(side)) continue;
            const pp = new THREE.Mesh(new THREE.BoxGeometry(w2, ph, d2), pm); pp.position.set(x2, H + 0.22 + ph / 2, z2); pp.castShadow = true; pp.receiveShadow = true; pp.userData = { after: H }; g.add(pp);
          }
        }
      }
      if (walk && roofed && lights < 8) { // a warm ceiling light in every room
        const L = new THREE.PointLight(0xffe3b8, 22, 0, 2);
        L.position.set(rm.x + rm.w / 2, H - 0.35, rm.z + rm.d / 2);
        g.add(L); lights++;
      }
      if (this.view !== "walk" && !this.drive && !this.interior && LV === curLv && !((this.roof || rm.slab) && !plan) && !(!plan && m.rooms.some((u) => lvOf(u) === LV + 1))) {
        const area = Math.round(rm.w * rm.d * 10) / 10;
        const label = textSprite(`${rm.name || "—"}\n${rm.w}×${rm.d} م · ${area} م²`, { size: plan ? Math.min(0.45, Math.max(0.2, Math.min(rm.w, rm.d) * 0.09)) : 0.32 });
        label.position.set(rm.x + rm.w / 2, plan ? 0.2 : 3.4, rm.z + rm.d / 2);
        g.add(label);
      }
    }

    for (const w of lvWalls) {
      const L = wallLen(w); if (L < 0.01) continue;
      const ang = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
      const ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L;
      const sel = this.selected === w.id;
      const base = w.color || WALL_COLORS[0];
      const mat = new THREE.MeshStandardMaterial({ color: plan ? "#2b2b2b" : base, roughness: 0.9 });
      if (sel) { mat.color = plan ? selColor.clone() : mat.color; mat.emissive = selColor.clone().multiplyScalar(plan ? 0.2 : 0.35); }
      // how high the wall stands now: laid courses (realistic mode) and the build animation
      const Hb = Math.min(w.h, w.built ?? w.h, this.growIds && !this.growIds.has(w.id) ? 99 : this.buildTop ?? 99);
      const H = plan ? 0.3 : Hb;
      if (!plan && Hb < 0.01) { // nothing laid yet: only the concrete footing shows where the wall will stand
        const f = new THREE.Mesh(new THREE.BoxGeometry(L + w.t, 0.1, w.t + 0.12), new THREE.MeshStandardMaterial({ color: sel ? "#e8a317" : "#9d9890", roughness: 1 }));
        f.position.set(w.x1 + ux * L / 2, 0.05, w.z1 + uz * L / 2); f.rotation.y = -ang; f.receiveShadow = true;
        f.userData = { type: "wall", id: w.id }; g.add(f);
        continue;
      }
      // raw block or brick on both sides (not plastered yet): drawn as real units with mortar joints
      const RAWK = { block: { l: 0.4, h: 0.2 }, brick: { l: 0.25, h: 0.075 } };
      const raw = !plan && RAWK[w.matA] && w.matA === w.matB ? RAWK[w.matA] : null;
      const units = raw ? [] : null;
      const rawCol = raw ? new THREE.Color(w.colorA || (w.matA === "brick" ? "#b5654f" : "#b9b6ae")).multiplyScalar(w.matA === "brick" ? 0.92 : 0.8) : null; // real concrete block grey
      const sideMat = (S, s0, s1, y0, y1) => {
        const k = w["mat" + S] || "paint", col = w["color" + S] || base;
        const sm = surfaceMat(k, col, s1 - s0, y1 - y0);
        const size = MATERIALS[k].size;
        sm.map.offset.set((S === "A" ? s0 : -s1) / size, y0 / size); // keeps the pattern continuous along the wall
        if (sel) sm.emissive = selColor.clone().multiplyScalar(0.3);
        return sm;
      };
      const piece = (s0, s1, y0, y1) => {
        y1 = Math.min(y1, H);
        if (s1 - s0 < 0.005 || y1 - y0 < 0.005) return;
        if (raw) { // mortar core + one unit per block, running bond (every other course shifted half a block)
          const core = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, w.t * 0.9), new THREE.MeshStandardMaterial({ color: "#8f8b84", roughness: 1 }));
          const midc = (s0 + s1) / 2;
          core.position.set(w.x1 + ux * midc, (y0 + y1) / 2, w.z1 + uz * midc); core.rotation.y = -ang; core.receiveShadow = true;
          core.userData = { type: "wall", id: w.id }; g.add(core);
          const J = 0.012; // joint
          for (let k = Math.floor(y0 / raw.h); k * raw.h < y1 - 0.001; k++) {
            const cy0 = Math.max(y0, k * raw.h), cy1 = Math.min(y1, (k + 1) * raw.h);
            if (cy1 - cy0 < 0.01) continue;
            const off = (k % 2) * raw.l / 2;
            for (let x = Math.floor((s0 - off) / raw.l) * raw.l + off; x < s1; x += raw.l) {
              const a0 = Math.max(s0, x) + J / 2, a1 = Math.min(s1, x + raw.l) - J / 2;
              if (a1 - a0 < 0.02) continue;
              units.push({ s: (a0 + a1) / 2, len: a1 - a0, y: (cy0 + cy1) / 2, hh: cy1 - cy0 - J, shade: 0.88 + ((k * 7 + Math.round(x * 13)) % 9) * 0.03 });
            }
          }
          return;
        }
        // box faces: 0 +x end, 1 −x end, 2 top, 3 bottom, 4 side A (+z), 5 side B (−z)
        const mats = plan ? mat : [mat, mat, mat, mat, sideMat("A", s0, s1, y0, y1), sideMat("B", s0, s1, y0, y1)];
        const b = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, w.t), mats);
        const mid = (s0 + s1) / 2;
        b.position.set(w.x1 + ux * mid, (y0 + y1) / 2, w.z1 + uz * mid);
        b.rotation.y = -ang; b.castShadow = !plan; b.receiveShadow = true;
        b.userData = { type: "wall", id: w.id, grow: plan ? null : { y0, y1 } };
        g.add(b);
        if (!plan && edges) { // thin outline edges, the SketchUp look: every shape stays readable
          const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), edgeMat);
          e.position.copy(b.position); e.rotation.copy(b.rotation);
          e.userData = { after: y1 }; // outline shows once that piece is finished
          g.add(e);
        }
      };
      const ops = m.openings.filter((o) => o.wall === w.id).sort((a, b) => a.at - b.at);
      let s = -w.t / 2;
      for (const o of ops) {
        const a = Math.max(0, o.at - o.w / 2), b = Math.min(L, o.at + o.w / 2);
        piece(s, a, 0, H);
        if (!plan) { piece(a, b, 0, o.sill); piece(a, b, o.sill + o.h, H); }
        // the door / window itself
        const mid = (a + b) / 2;
        if (plan) {
          const sym = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.32, w.t * (o.kind === "window" ? 0.5 : 0.15)),
            new THREE.MeshBasicMaterial({ color: o.kind === "window" ? "#4aa3df" : "#b07a3c" }));
          sym.position.set(w.x1 + ux * mid, 0.16, w.z1 + uz * mid); sym.rotation.y = -ang;
          sym.userData = { type: "opening", id: o.id }; g.add(sym);
          if (o.kind === "door") { // swing arc
            const arc = new THREE.Mesh(new THREE.RingGeometry(o.w - 0.03, o.w, 24, 1, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#b07a3c", side: THREE.DoubleSide }));
            arc.rotation.x = -Math.PI / 2; arc.rotation.z = ang + Math.PI;
            arc.position.set(w.x1 + ux * b, 0.17, w.z1 + uz * b);
            g.add(arc);
          }
        } else if (Hb < o.sill + o.h - 0.01) {
          // the wall hasn't reached the top of this opening yet: leave the gap, no door / window fitted
        } else if (o.kind === "door") {
          // doors stand OPEN on their hinges (so you can walk through); a fence gate is two open leaves of metal bars
          let nx = -uz, nz = ux; // the side the door opens to
          if (w.fence && m.plot) { const cx = m.plot.w / 2 - (w.x1 + ux * mid), cz = m.plot.d / 2 - (w.z1 + uz * mid); if (nx * cx + nz * cz < 0) { nx = -nx; nz = -nz; } }
          const leaf = (hx, hz, len, sign) => { // hinge point, leaf length, sign: +1 opens from start side, −1 from end side
            const open = 1.35, dx = sign * ux * Math.cos(open) + nx * Math.sin(open), dz = sign * uz * Math.cos(open) + nz * Math.sin(open);
            const gr = new THREE.Group(); gr.position.set(hx, 0, hz); gr.rotation.y = -Math.atan2(dz, dx);
            gr.userData = { type: "opening", id: o.id, after: o.h };
            const sel2 = this.selected === o.id;
            if (w.fence) {
              const metal = new THREE.MeshStandardMaterial({ color: sel2 ? "#e8a317" : "#2d2f33", metalness: 0.6, roughness: 0.4 });
              for (const y of [0.12, o.h - 0.06]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), metal); r.position.set(len / 2, y, 0); r.userData = gr.userData; gr.add(r); }
              for (let x = 0.03; x < len; x += 0.13) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, o.h - 0.12, 0.03), metal); bar.position.set(x, o.h / 2 + 0.03, 0); bar.castShadow = true; bar.userData = gr.userData; gr.add(bar); }
            } else {
              const wide = len > 2; // a garage: a metal sectional door, otherwise a wooden door with a handle
              const dm = sel2 ? new THREE.MeshStandardMaterial({ color: "#e8a317" }) : wide ? new THREE.MeshStandardMaterial({ color: "#d9d9d6", metalness: 0.5, roughness: 0.4 }) : surfaceMat("wood", "#7a4b2a", len, o.h, { roughness: 0.45 });
              const d = new THREE.Mesh(new THREE.BoxGeometry(len, o.h - 0.02, 0.045), dm);
              d.position.set(len / 2, o.h / 2, 0); d.castShadow = true; d.receiveShadow = true; d.userData = gr.userData; gr.add(d);
              if (!wide) {
                const metal = new THREE.MeshStandardMaterial({ color: "#c9c4b8", metalness: 0.9, roughness: 0.25 });
                for (const zz of [0.045, -0.045]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.025), metal); hd.position.set(len - 0.1, 1.02, zz); hd.userData = gr.userData; gr.add(hd); }
                for (const y of [0.4, 1.2, 1.8].filter((y) => y < o.h - 0.2)) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(len * 0.7, 0.012, 0.05), new THREE.MeshStandardMaterial({ color: "#5c3820", roughness: 0.6 })); pnl.position.set(len / 2, y, 0); pnl.userData = gr.userData; gr.add(pnl); }
              } else for (let y = 0.5; y < o.h - 0.1; y += 0.5) { const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.02, 0.06), new THREE.MeshStandardMaterial({ color: "#b9b9b5", metalness: 0.5, roughness: 0.4 })); rib.position.set(len / 2, y, 0); rib.userData = gr.userData; gr.add(rib); }
            }
            g.add(gr);
          };
          const ax = w.x1 + ux * a, az = w.z1 + uz * a, bx = w.x1 + ux * b, bz = w.z1 + uz * b;
          const dst = o.style || "single";
          if (!w.fence && (dst === "arch" || dst === "sliding" || dst === "glass" || dst === "double")) {
            const ow = b - a, dg = new THREE.Group(); dg.position.set(w.x1 + ux * mid, 0, w.z1 + uz * mid); dg.rotation.y = -ang;
            const ud = { type: "opening", id: o.id, after: o.h }, sel2 = this.selected === o.id;
            const alu = new THREE.MeshStandardMaterial({ color: sel2 ? "#e8a317" : "#3b3e43", metalness: 0.6, roughness: 0.35 });
            const glassM = new THREE.MeshPhysicalMaterial({ color: "#9fbfd0", roughness: 0.03, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 2 });
            const box = (bw, bh, bd, x, y, z, m2) => { const f = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m2); f.position.set(x, y, z); f.castShadow = !m2.transparent; f.userData = ud; dg.add(f); return f; };
            if (dst === "sliding") { // balcony: two big glass panes that slide, closed
              for (const [x, z] of [[-ow / 4 + 0.01, 0.025], [ow / 4 - 0.01, -0.025]]) {
                box(ow / 2 + 0.02, o.h - 0.04, 0.012, x, o.h / 2, z, glassM);
                box(ow / 2 + 0.02, 0.05, 0.05, x, 0.03, z, alu); box(ow / 2 + 0.02, 0.05, 0.05, x, o.h - 0.03, z, alu);
                box(0.05, o.h, 0.05, x - ow / 4, o.h / 2, z, alu); box(0.05, o.h, 0.05, x + ow / 4, o.h / 2, z, alu);
              }
              box(0.03, 0.25, 0.04, 0.05, 1.05, 0.06, alu);
            } else {
              const arch = dst === "arch", R2 = ow / 2, rectH = arch ? o.h - R2 : o.h;
              if (arch) { this.openingFill(dg, w, ow, o.h, "arch", ud); // a fanlight of glass in the arch
                const fs = new THREE.Shape(); fs.moveTo(-R2 + 0.03, rectH); fs.absarc(0, rectH, R2 - 0.03, Math.PI, 0, true); fs.lineTo(-R2 + 0.03, rectH);
                const fan = new THREE.Mesh(new THREE.ShapeGeometry(fs, 24), glassM); fan.material.side = THREE.DoubleSide; fan.userData = ud; dg.add(fan);
                const arc = new THREE.Mesh(new THREE.TorusGeometry(R2 - 0.025, 0.03, 8, 32, Math.PI), alu); arc.position.y = rectH; arc.userData = ud; dg.add(arc);
                for (let i = 1; i < 4; i++) { const sp = box(0.025, R2 - 0.05, 0.03, 0, rectH + (R2 - 0.05) / 2, 0, alu); sp.geometry.translate(0, -(R2 - 0.05) / 2, 0); sp.position.y = rectH; sp.rotation.z = Math.PI / 2 - (i * Math.PI) / 4; }
                box(ow, 0.05, 0.06, 0, rectH, 0, alu);
              }
              // the leaves (two for double / arch / glass wider than 1.2 m), standing open
              const two = dst === "double" || ow > 1.25, n2 = two ? 2 : 1, lw = ow / n2 - 0.02;
              let nx2 = -uz, nz2 = ux;
              for (let i = 0; i < n2; i++) {
                const sign = i === 0 ? 1 : -1, hx = i === 0 ? ax : bx, hz = i === 0 ? az : bz;
                const open = 1.35, dx = sign * ux * Math.cos(open) + nx2 * Math.sin(open), dz = sign * uz * Math.cos(open) + nz2 * Math.sin(open);
                const gr = new THREE.Group(); gr.position.set(hx, 0, hz); gr.rotation.y = -Math.atan2(dz, dx); gr.userData = ud;
                const add2 = (mesh, x, y) => { mesh.position.set(x, y, 0); mesh.castShadow = !mesh.material.transparent; mesh.userData = ud; gr.add(mesh); };
                if (dst === "glass") { // aluminium frame with a big glass panel
                  add2(new THREE.Mesh(new THREE.BoxGeometry(lw - 0.1, rectH - 0.14, 0.012), glassM), lw / 2, rectH / 2);
                  for (const [bw, bh, x, y] of [[lw, 0.07, lw / 2, 0.035], [lw, 0.07, lw / 2, rectH - 0.035], [0.07, rectH, 0.035, rectH / 2], [0.07, rectH, lw - 0.035, rectH / 2], [lw, 0.05, lw / 2, 1.0]]) add2(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.05), alu), x, y);
                } else {
                  add2(new THREE.Mesh(new THREE.BoxGeometry(lw, rectH - 0.02, 0.045), sel2 ? alu : surfaceMat("wood", "#6e4426", lw, rectH, { roughness: 0.45 })), lw / 2, rectH / 2);
                  for (const y of [0.45, 1.25].filter((y) => y < rectH - 0.4)) add2(new THREE.Mesh(new THREE.BoxGeometry(lw * 0.7, 0.012, 0.052), new THREE.MeshStandardMaterial({ color: "#4d2e18", roughness: 0.6 })), lw / 2, y);
                }
                add2(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.07), new THREE.MeshStandardMaterial({ color: "#c9c4b8", metalness: 0.9, roughness: 0.25 })), lw - 0.1, 1.02);
                g.add(gr);
              }
            }
            g.add(dg);
          } else if (w.fence && b - a > 1.6) { leaf(ax, az, (b - a) / 2 - 0.02, 1); leaf(bx, bz, (b - a) / 2 - 0.02, -1); }
          else if (b - a > 2) { // garage: the roller shutter is rolled up in its box under the lintel, the way in is open
            const drum = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.28, w.t + 0.1), new THREE.MeshStandardMaterial({ color: this.selected === o.id ? "#e8a317" : "#cfd0cc", metalness: 0.4, roughness: 0.45 }));
            drum.position.set(w.x1 + ux * mid, o.h - 0.14, w.z1 + uz * mid); drum.rotation.y = -ang; drum.castShadow = true;
            drum.userData = { type: "opening", id: o.id, after: o.h }; g.add(drum);
            for (const s2 of [a + 0.03, b - 0.03]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, o.h - 0.28, 0.08), drum.material); rail.position.set(w.x1 + ux * s2, (o.h - 0.28) / 2, w.z1 + uz * s2); rail.rotation.y = -ang; rail.userData = drum.userData; g.add(rail); }
          } else leaf(ax, az, b - a - 0.04, 1);
        } else {
          const ow = b - a, wg = new THREE.Group(), st = o.style || "normal";
          wg.position.set(w.x1 + ux * mid, o.sill, w.z1 + uz * mid); wg.rotation.y = -ang;
          const ud = { type: "opening", id: o.id, after: o.sill + o.h };
          const glassM = new THREE.MeshPhysicalMaterial({ color: this.selected === o.id ? "#ffd27a" : "#9fbfd0", metalness: 0, roughness: 0.03, transparent: true, opacity: 0.38, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.02 });
          const alu = new THREE.MeshStandardMaterial({ color: this.selected === o.id ? "#e8a317" : st === "kurdish" ? "#5b3a22" : "#3b3e43", metalness: st === "kurdish" ? 0.1 : 0.6, roughness: 0.35 });
          const bar = (bw, bh, x, y, m2 = alu, dz = 0, dd = 0.06) => { const f = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, dd), m2); f.position.set(x, y, dz); f.castShadow = true; f.userData = ud; wg.add(f); return f; };
          const arched = st === "arch" || st === "kurdish", round = st === "round";
          const R2 = ow / 2, top = o.h, spring = arched ? top - R2 : top; // where the arch starts
          if (arched || round) this.openingFill(wg, w, ow, o.h, arched ? "arch" : "round", ud);
          if (round) {
            const rr = Math.min(ow, o.h) / 2 - 0.03;
            const gl = new THREE.Mesh(new THREE.CircleGeometry(rr, 40), glassM); gl.position.y = o.h / 2; gl.userData = ud; wg.add(gl);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.03, 8, 48), alu); ring.position.y = o.h / 2; ring.userData = ud; wg.add(ring);
            bar(0.03, rr * 2, 0, o.h / 2); bar(rr * 2, 0.03, 0, o.h / 2);
          } else {
            const gsh = new THREE.Shape(); gsh.moveTo(-ow / 2 + 0.03, 0.03); gsh.lineTo(ow / 2 - 0.03, 0.03); gsh.lineTo(ow / 2 - 0.03, spring);
            if (arched) gsh.absarc(0, spring, R2 - 0.03, 0, Math.PI, false); else gsh.lineTo(ow / 2 - 0.03, top - 0.03), gsh.lineTo(-ow / 2 + 0.03, top - 0.03);
            gsh.lineTo(-ow / 2 + 0.03, 0.03);
            const gl = new THREE.Mesh(new THREE.ShapeGeometry(gsh, 24), glassM); gl.material.side = THREE.DoubleSide; gl.userData = ud; wg.add(gl);
            bar(ow, 0.05, 0, 0.025); bar(0.05, spring, -ow / 2 + 0.025, spring / 2); bar(0.05, spring, ow / 2 - 0.025, spring / 2);
            if (arched) { const arc = new THREE.Mesh(new THREE.TorusGeometry(R2 - 0.025, 0.028, 8, 32, Math.PI), alu); arc.position.y = spring; arc.userData = ud; wg.add(arc); bar(ow, 0.04, 0, spring); }
            else bar(ow, 0.05, 0, top - 0.025);
            const panes = st === "wide" || ow > 2.2 ? 3 : ow > 0.9 ? 2 : 1;
            for (let i = 1; i < panes; i++) bar(0.04, spring - 0.1, -ow / 2 + (ow * i) / panes, spring / 2); // sliding / fixed panes
            if (st === "tall" || o.h > 1.9) bar(ow, 0.04, 0, Math.min(spring - 0.05, 2.1)); // a transom bar on tall windows
            if (st === "grille" || st === "kurdish") { // iron security bars, the Kurdish way
              const iron = new THREE.MeshStandardMaterial({ color: "#2b2b2d", metalness: 0.7, roughness: 0.45 });
              const zf = -w.t / 2 + 0.03;
              for (let x = -ow / 2 + 0.11; x < ow / 2 - 0.05; x += 0.12) { const hgt = arched ? spring + Math.sqrt(Math.max(0, R2 * R2 - x * x)) - 0.04 : top - 0.04; bar(0.018, hgt - 0.04, x, (hgt + 0.04) / 2, iron, zf, 0.018); }
              for (const y of [0.35, spring * 0.55, spring - 0.05]) if (y > 0.2) bar(ow - 0.06, 0.03, 0, y, iron, zf, 0.02);
            }
          }
          if (o.sill > 0.05) { // stone sill sticking out on both sides
            const sl = new THREE.Mesh(new THREE.BoxGeometry(ow + 0.1, 0.04, w.t + 0.08), surfaceMat("marble", "#e6e1d6", ow, 0.3));
            sl.position.y = -0.02; sl.castShadow = true; sl.receiveShadow = true; sl.userData = { after: o.sill }; wg.add(sl);
          }
          g.add(wg);
        }
        s = b;
      }
      piece(s, L + w.t / 2, 0, H);
      if (units?.length) {
        // each unit: rough concrete (or fired clay) with pores and a little relief
        this.unitMat ||= {};
        const um = (this.unitMat[w.matA] ||= Object.assign(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.96, map: surfaceTex("concrete", "#d8d8d8"), bumpMap: surfaceTex("gravel", "#9a9a9a"), bumpScale: w.matA === "brick" ? 0.6 : 1.4 }), { shared: true }));
        const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), um, units.length);
        const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang), c = new THREE.Color();
        units.forEach((u, i) => {
          M.compose(new THREE.Vector3(w.x1 + ux * u.s, u.y, w.z1 + uz * u.s), q, new THREE.Vector3(u.len, u.hh, w.t));
          im.setMatrixAt(i, M);
          im.setColorAt(i, c.copy(rawCol).multiplyScalar(sel ? 1.25 : u.shade));
        });
        im.castShadow = true; im.receiveShadow = true;
        im.userData = { type: "wall", id: w.id };
        g.add(im);
      }
      if (plan) { // length label beside each wall
        const lab = textSprite(`${Math.round(L * 100) / 100} م`, { size: 0.22, color: "#5a4a2a", bg: "rgba(255,248,225,0.92)", bold: false });
        lab.position.set(w.x1 + ux * (L / 2) + uz * (w.t / 2 + 0.28), 0.35, w.z1 + uz * (L / 2) - ux * (w.t / 2 + 0.28));
        g.add(lab);
      }
    }
    } // floors
    this.grid.visible = plan || (this.view !== "walk" && !this.real && !m.plot);
    this.ground.visible = !plan || !this.real;
    this.applyLook();
    this.syncItems();
    this.dirty = true;
  }

  // ---------- furniture (real 3D models) ----------
  // resolve(ph) → { url, include } is given by the app (it asks the server for the model's files)
  async loadBase(ph) {
    this.bases ||= new Map();
    if (this.bases.has(ph)) return this.bases.get(ph);
    const p = (async () => {
      const f = await this.resolve(ph);
      const load = (proxied) => {
        const PX = (u) => "/api/m?u=" + encodeURIComponent(u);
        const mgr = new THREE.LoadingManager();
        mgr.setURLModifier((u) => {
          let d = u; try { d = decodeURIComponent(u); } catch {}
          for (const [k, v] of Object.entries(f.include || {})) if (d.endsWith("/" + k) || d.endsWith(k)) return proxied ? PX(v) : v;
          return u;
        });
        const l = new GLTFLoader(mgr); l.setCrossOrigin("anonymous");
        return l.loadAsync(proxied ? PX(f.url) : f.url);
      };
      let gltf; try { gltf = await load(false); } catch { gltf = await load(true); }
      const obj = gltf.scene;
      obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3());
      obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b.min.y; // stand it on the floor, centred
      const wrap = new THREE.Group(); wrap.add(obj);
      wrap.userData.size = b.getSize(new THREE.Vector3());
      return wrap;
    })();
    this.bases.set(ph, p);
    p.catch(() => this.bases.delete(ph));
    return p;
  }
  syncItems() {
    const items = this.model.items || [];
    this.itemObjs ||= new Map();
    const want = new Set(items.map((i) => i.id));
    for (const [id, o] of this.itemObjs) if (!want.has(id)) { this.items3d.remove(o); this.itemObjs.delete(id); }
    for (const it of items) {
      let o = this.itemObjs.get(it.id);
      const sig = it.prop ? it.prop + (it.color || "") : null;
      if (o && sig && o.userData.sig !== sig) { this.items3d.remove(o); this.itemObjs.delete(it.id); o = null; }
      if (!o && it.prop) {
        let seed = 0; for (const ch of String(it.id)) seed = (seed * 31 + ch.charCodeAt(0)) % 100000; // every tree grows a little differently
        o = makeProp(it.prop, it.color, seed);
        o.traverse((x) => { x.userData = { ...x.userData, type: "item", id: it.id }; });
        o.userData = { type: "item", id: it.id, sig };
        this.itemObjs.set(it.id, o); this.items3d.add(o);
      }
      if (!o) {
        o = new THREE.Group(); o.userData = { type: "item", id: it.id };
        this.itemObjs.set(it.id, o); this.items3d.add(o);
        // a light box while the model downloads
        const ph = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: "#e8b44a", transparent: true, opacity: 0.35 }));
        ph.position.y = 0.3; ph.userData = { type: "item", id: it.id }; o.add(ph);
        if (it.pic && this.resolvePic) this.resolvePic(it.pic).then(({ url, ar }) => {
          if (!this.itemObjs.has(it.id)) return;
          const tex = new THREE.TextureLoader().load(url, () => (this.dirty = true));
          tex.colorSpace = THREE.SRGBColorSpace;
          const h = it.h || 1, wpx = h * (ar || 1);
          const geo = new THREE.PlaneGeometry(wpx, h); geo.translate(0, h / 2, 0);
          const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: false }));
          mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
          mesh.castShadow = true; mesh.userData = { type: "item", id: it.id };
          o.clear(); o.add(mesh); this.dirty = true;
        }).catch(() => { ph.material.color.set("#e5484d"); this.dirty = true; });
        else if (this.resolve && it.ph) this.loadBase(it.ph).then((base) => {
          if (!this.itemObjs.has(it.id)) return;
          o.clear();
          const copy = base.clone(true);
          copy.traverse((x) => { x.userData = { type: "item", id: it.id }; });
          o.add(copy); o.userData.size = base.userData.size;
          this.dirty = true; this.onItemLoaded?.(it.id);
        }).catch(() => { ph.material.color.set("#e5484d"); this.dirty = true; });
      }
      const ilv = lvOf(it), mlv = this.model.lv || 0;
      const onFloor = this.model.rooms.some((r) => lvOf(r) === ilv && it.x > r.x && it.x < r.x + r.w && it.z > r.z && it.z < r.z + r.d); // stands on the 6 cm room floor
      o.position.set(it.x, (it.y || 0) + (onFloor ? 0.06 : 0) + (this.view === "plan" ? 0 : ilv * floorH(this.model)), it.z);
      o.visible = this.view === "plan" ? ilv === mlv : !(ilv > mlv && (this.onlyLv || this.interior));
      o.rotation.y = ((it.rot || 0) * Math.PI) / 180;
      o.scale.setScalar(it.s || 1);
    }
    // selection box
    if (this.selBox) { this.scene.remove(this.selBox); this.selBox = null; }
    const so = this.itemObjs.get(this.selected);
    if (so) { this.selBox = new THREE.BoxHelper(so, 0xe8a317); this.scene.add(this.selBox); }
    this.dirty = true;
  }
  // move a piece of furniture while the finger drags it (saved when the finger lifts)
  moveItem(id, x, z) {
    const o = this.itemObjs?.get(id); if (!o) return;
    o.position.x = x; o.position.z = z;
    this.selBox?.update(); this.dirty = true;
  }

  // fill the corners above an arch (or around a round window) with wall, so the hole reads as curved
  openingFill(group, w, ow, oh, kind, ud) {
    const raw = !w.matA || ["block", "brick"].includes(w.matA) && (w.matB || w.matA) === w.matA && w.built != null;
    const col = raw ? new THREE.Color(w.colorA || (w.matA === "brick" ? "#b5654f" : "#b9b6ae")).multiplyScalar(0.8) : new THREE.Color(w.color || "#ebe4d6");
    const m2 = new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 });
    const R2 = ow / 2, sh = new THREE.Shape();
    if (kind === "arch") {
      const y0 = oh - R2;
      sh.moveTo(-R2, y0); sh.lineTo(-R2, oh); sh.lineTo(R2, oh); sh.lineTo(R2, y0); sh.absarc(0, y0, R2, 0, Math.PI, false);
    } else {
      sh.moveTo(-R2, 0); sh.lineTo(R2, 0); sh.lineTo(R2, oh); sh.lineTo(-R2, oh); sh.lineTo(-R2, 0);
      const hole = new THREE.Path(); hole.absarc(0, oh / 2, Math.min(ow, oh) / 2, 0, Math.PI * 2, true); sh.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: w.t, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -w.t / 2);
    const f = new THREE.Mesh(geo, m2); f.castShadow = true; f.receiveShadow = true; f.userData = { type: "wall", id: w.id };
    group.add(f);
  }

  // real 3D grass: thousands of thin blades (one instanced mesh per lawn), each a little different
  grassOn(g, pt) {
    const phone = Math.min(window.innerWidth, window.innerHeight) < 700;
    const area = pt.w * pt.d, budget = phone ? 22000 : 60000;
    this.grassUsed = this.grassUsed || 0;
    const n = Math.max(0, Math.min(Math.round(area * (phone ? 90 : 160)), budget - this.grassUsed));
    if (!n) return;
    this.grassUsed += n;
    if (!this.bladeGeo) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.025, 0, 0, 0.025, 0, 0, 0.012, 0.13, 0.01, -0.012, 0.13, 0.01, 0, 0.26, 0.035], 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute([0.18, 0.3, 0.1, 0.18, 0.3, 0.1, 0.35, 0.52, 0.2, 0.35, 0.52, 0.2, 0.6, 0.75, 0.35], 3));
      geo.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]); geo.computeVertexNormals();
      geo.userData.shared = true; this.bladeGeo = geo;
      this.bladeMat = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 }), { shared: true });
    }
    const im = new THREE.InstancedMesh(this.bladeGeo, this.bladeMat, n);
    let sd = 0; for (const ch of String(pt.id)) sd = (sd * 31 + ch.charCodeAt(0)) % 99991;
    const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      v.set(pt.x + rnd() * pt.w, 0.01, pt.z + rnd() * pt.d);
      e.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5); q.setFromEuler(e);
      const h = 0.6 + rnd() * 0.9; sc.set(0.8 + rnd() * 0.6, h, 1);
      im.setMatrixAt(i, M.compose(v, q, sc));
      im.setColorAt(i, c.setHSL(0.24 + (rnd() - 0.5) * 0.06, 0.45 + rnd() * 0.2, 0.75 + rnd() * 0.35));
    }
    im.receiveShadow = true; im.castShadow = false; im.userData = { after: 0 };
    im.raycast = () => {}; // taps go to the lawn itself, not to 60 000 blades
    g.add(im);
  }

  // the room you are about to build: a see-through box, green on an empty spot, red where it does not fit
  setGhost(gh) {
    const G = this.ghostGrp;
    G.position.y = this.view === "plan" ? 0 : (this.model.lv || 0) * floorH(this.model);
    G.traverse((o) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); });
    G.clear();
    if (gh) {
      const col = gh.ok ? "#3ccf7a" : "#e5484d", H = gh.h || 3;
      const box = new THREE.Mesh(new THREE.BoxGeometry(gh.w, H, gh.d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, depthWrite: false }));
      box.position.set(gh.x + gh.w / 2, H / 2, gh.z + gh.d / 2); G.add(box);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: col }));
      e.position.copy(box.position); G.add(e);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(gh.w, gh.d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false }));
      fl.rotation.x = -Math.PI / 2; fl.position.set(gh.x + gh.w / 2, 0.08, gh.z + gh.d / 2); G.add(fl);
      const tag = textSprite(`${gh.name ? gh.name + "\n" : ""}${gh.w}×${gh.d} م · ${Math.round(gh.w * gh.d * 10) / 10} م²`, { size: this.view === "plan" ? 0.3 : 0.42, bg: gh.ok ? "rgba(60,207,122,0.95)" : "rgba(229,72,77,0.95)", color: "#ffffff" });
      tag.position.set(gh.x + gh.w / 2, this.view === "plan" ? 0.5 : H + 0.6, gh.z + gh.d / 2); G.add(tag);
    }
    this.dirty = true;
  }

  // temporary drawing: lines being drawn, a room rectangle, a measured distance
  setPreview(items) {
    this.overlay.traverse((o) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); });
    this.overlay.clear();
    for (const it of items || []) {
      if (it.kind === "dot") {
        const d = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: it.color || "#e8a317", depthTest: false }));
        d.rotation.x = -Math.PI / 2; d.position.set(it.x, 0.4, it.z); d.renderOrder = 20; this.overlay.add(d);
      } else if (it.kind === "line") {
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(it.x1, 0.4, it.z1), new THREE.Vector3(it.x2, 0.4, it.z2)]);
        const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: it.color || "#e8a317", depthTest: false }));
        l.renderOrder = 20; this.overlay.add(l);
        if (it.label) { const s = textSprite(it.label, { size: 0.26, bg: "rgba(232,163,23,0.95)", color: "#1b1300" }); s.position.set((it.x1 + it.x2) / 2, 0.6, (it.z1 + it.z2) / 2); this.overlay.add(s); }
      }
    }
    this.dirty = true;
  }

  // screen point → a point on the floor (y = 0)
  // the top of a table / counter / shelf under the finger (plates, a tea set, a vase land on it)
  topAt(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1), this.camera);
    for (const h of this.ray.intersectObjects(this.items3d.children, true)) {
      if (!h.face || h.point.y < 0.25 || h.object.material?.transparent) continue;
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
      if (n.y > 0.7) return { x: h.point.x, z: h.point.z, y: h.point.y };
    }
    return null;
  }
  toFloor(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    const p = new THREE.Vector3();
    const y0 = this.view === "plan" ? 0 : (this.model.lv || 0) * floorH(this.model); // taps land on the floor you work on
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y0), p) ? { x: p.x, z: p.z } : null;
  }

  // what is under the finger: a door/window, a wall (with the spot along it) or a room
  pick(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    const hits = [...this.ray.intersectObjects(this.items3d.children, true), ...this.ray.intersectObjects(this.group.children, true)].filter((h) => h.object.userData?.type);
    const order = { item: -1, opening: 0, wall: 1, room: 2, patch: 3 };
    hits.sort((a, b) => (order[a.object.userData.type] - order[b.object.userData.type]) || a.distance - b.distance);
    const h = hits[0];
    if (!h) return null;
    const out = { ...h.object.userData, point: { x: h.point.x, z: h.point.z } };
    if (out.type === "wall") {
      const w = this.model.walls.find((x) => x.id === out.id);
      const L = wallLen(w);
      out.at = Math.max(0, Math.min(L, ((h.point.x - w.x1) * (w.x2 - w.x1) + (h.point.z - w.z1) * (w.z2 - w.z1)) / (L || 1)));
      // which face was touched: the side of the wall line the hit point is on (side A = local +z)
      const dz2 = -(h.point.x - w.x1) * Math.sin(Math.atan2(w.z2 - w.z1, w.x2 - w.x1)) + (h.point.z - w.z1) * Math.cos(Math.atan2(w.z2 - w.z1, w.x2 - w.x1));
      out.side = Math.abs(dz2) < w.t * 0.35 ? null : dz2 > 0 ? "a" : "b";
    }
    return out;
  }

  // snap a floor point: wall ends (30 cm), straight lines from the last point, then a 5 cm grid
  snap(p, from) {
    if (!p) return null;
    let best = null, bd = this.view === "plan" ? 0.3 : 0.45;
    for (const w of this.model.walls) for (const [x, z] of [[w.x1, w.z1], [w.x2, w.z2]]) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bd) { bd = d; best = { x, z, end: true }; }
    }
    if (best) return best;
    let { x, z } = p;
    if (from) {
      const dx = x - from.x, dz = z - from.z;
      if (Math.abs(dx) < Math.abs(dz) * 0.14) x = from.x; else if (Math.abs(dz) < Math.abs(dx) * 0.14) z = from.z;
    }
    const g = (v) => Math.round(v * 20) / 20;
    return { x: from && x === from.x ? x : g(x), z: from && z === from.z ? z : g(z) };
  }

  // picture of the current view; scale 2 ≈ 4K on most screens
  snapshot(long = 3840) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, pr = this.r.getPixelRatio();
    const k = long / Math.max(w, h);
    const W = Math.round(w * k), H = Math.round(h * k);
    this.r.setPixelRatio(1); this.r.setSize(W, H, false);
    let done = false;
    if (this.view !== "plan" && !this.aoOff) {
      try { this.renderAO(); this.composer.setPixelRatio(1); this.composer.setSize(W, H); this.composer.render(); done = true; } catch {}
      this.aoSize = "";
    }
    if (!done) this.r.render(this.scene, this.camera);
    const url = this.canvas.toDataURL("image/png");
    this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.dirty = true;
    return url;
  }

  async exportGLB() {
    const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
    const keep = this.view; if (keep === "plan") this.setView("3d");
    const res = await new GLTFExporter().parseAsync(this.group, { binary: true, onlyVisible: true });
    if (keep === "plan") this.setView("plan");
    return new Blob([res], { type: "model/gltf-binary" });
  }

  dispose() {
    this.alive = false;
    this.controls.dispose(); this.plan.dispose();
    this.group.clear(); this.overlay.clear();
    this.r.dispose();
  }
}

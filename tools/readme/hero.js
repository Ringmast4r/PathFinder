// The README's moving picture: the Ringmast4r top hat turns above the middle of a ring maze. A search spreads through the
// corridors from the way in, cell by cell, and the one route that reaches the middle is lit in gold, with lights running along
// it to the hat. That is what PathFinder draws in its own window while it scans (a breadth-first search through a random maze).
// The hat is the one from the Ringmast4r profile page (same proportions, measured from the brand photo of the hat). The maze is
// made here, in code, from a fixed seed, so every render draws the same one.
//
// Everything repeats after exactly one loop, so the last frame meets the first: the hat turns once, every wave of the search
// moves on to the place of the next one, and every light on the gold route to the place of the one ahead.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = hat and maze walls; 'mirror' = the hat upside down under the floor; 'fx' = the
// search, the gold route, rings on the floor and sparks (hidden where something solid is in front of them).

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630);
const TAU = Math.PI * 2, ACCENT = 0x596B23, HOT = 0xB9D65C, GOLD = 0xFFC65A;
const FLOOR = -1.22;
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(+(q.get('fov') || 24), W / H, 0.1, 100);
camera.position.set(0, +(q.get('cy') || 4.66), +(q.get('cz') || 10.25));    // higher than on the other pages: a maze has to be seen from above
camera.lookAt(0, +(q.get('ly') || -1.40), 0);
camera.updateMatrixWorld();
const world = new THREE.Group(); scene.add(world);            // everything solid
const mirrored = new THREE.Group(); world.add(mirrored);      // the part of it that the floor reflects: the hat

// ---------- light: a dark room, a warm box above, olive strips left and right, a cold light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.015, 0.010), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.86], 2.0);
  card(3, 6, -8, 2, 7, [0.97, 1, 0.92], 1.9);
  card(1.4, 12, 9, 1, 2, [0.62, 0.86, 0.20], 4.2);
  card(1.4, 12, -9, 1, -2, [0.50, 0.74, 0.16], 3.4);
  card(4, 8, 3, 3, -10, [0.86, 0.95, 0.80], 2.0);
  card(20, 6, 0, -9, 0, [0.05, 0.07, 0.02], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimB = new THREE.DirectionalLight(0xa9d94a, 1.7); rimB.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xf2ffe0, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimB, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.76, HAT_Y = -0.66;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const spin = new THREE.Group(); mirrored.add(spin);
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- the maze: five rings of cells around the hat, carved by a random walk, then searched breadth-first ----------
// A cell is (ring, place in the ring). Ring 0 is the innermost. The outer rings have more cells, so a cell of ring 0 has one
// neighbour further out where the count stays the same and two where it doubles.
const R0 = 1.20, CW = 0.40, CELLS = [12, 24, 24, 24, 48], RINGS = CELLS.length, ROUT = R0 + RINGS * CW;
const WALL_H = 0.085, WALL_T = 0.030, WAY_IN = 2.98;                // the way in is on the left
const OFF = []; let NCELLS = 0; for (const n of CELLS) { OFF.push(NCELLS); NCELLS += n; }
const id = (k, j) => OFF[k] + ((j % CELLS[k]) + CELLS[k]) % CELLS[k];
const ringOf = c => { let k = RINGS - 1; while (OFF[k] > c) k--; return k; };
const placeOf = c => c - OFF[ringOf(c)];
const midR = k => R0 + (k + 0.5) * CW;
const angleOf = c => (placeOf(c) + 0.5) / CELLS[ringOf(c)] * TAU;
function neighbours(c) {
  const k = ringOf(c), j = placeOf(c), out = [id(k, j + 1), id(k, j - 1)];
  if (k + 1 < RINGS) { if (CELLS[k + 1] === CELLS[k]) out.push(id(k + 1, j)); else out.push(id(k + 1, 2 * j), id(k + 1, 2 * j + 1)); }
  if (k > 0) out.push(CELLS[k - 1] === CELLS[k] ? id(k - 1, j) : id(k - 1, j >> 1));
  return out;
}
function makeMaze(seed) {
  const rng = mulberry32(seed), links = new Set(), seen = new Uint8Array(NCELLS);
  const start = Math.floor(rng() * NCELLS), stack = [start]; seen[start] = 1;
  while (stack.length) {                                            // a random walk that backs up when it is stuck
    const c = stack[stack.length - 1], open = neighbours(c).filter(n => !seen[n]);
    if (!open.length) { stack.pop(); continue; }
    const n = open[Math.floor(rng() * open.length)];
    links.add(Math.min(c, n) + '|' + Math.max(c, n)); seen[n] = 1; stack.push(n);
  }
  const linked = (a, b) => links.has(Math.min(a, b) + '|' + Math.max(a, b));
  const entry = id(RINGS - 1, Math.floor(WAY_IN / TAU * CELLS[RINGS - 1]));
  const dist = new Int16Array(NCELLS).fill(-1), from = new Int16Array(NCELLS).fill(-1), line = [entry]; dist[entry] = 0;
  for (let i = 0; i < line.length; i++) {                           // the search PathFinder draws: breadth first
    const c = line[i];
    for (const n of neighbours(c)) if (dist[n] < 0 && linked(c, n)) { dist[n] = dist[c] + 1; from[n] = c; line.push(n); }
  }
  let goal = 0; for (let j = 1; j < CELLS[0]; j++) if (dist[id(0, j)] > dist[goal]) goal = id(0, j);
  const route = []; for (let c = goal; c >= 0; c = from[c]) route.unshift(c);
  const far = Math.max(...dist);
  return { linked, entry, goal, dist, route, far };
}
// The first seed whose route is long enough to wind around the hat, short enough to leave most of the maze off it, and ends
// behind the hat or beside it, so that it has to go around.
let maze;
for (let seed = 1; seed < 400; seed++) {
  const m = makeMaze(seed), away = Math.cos(angleOf(m.goal) - WAY_IN);
  if (m.route.length >= 34 && m.route.length <= 46 && away < 0.2) { maze = m; maze.seed = seed; break; }
}
if (!maze) throw new Error('no maze fits');
const onRoute = new Uint8Array(NCELLS); for (const c of maze.route) onRoute[c] = 1;
const deadEnd = new Uint8Array(NCELLS); for (let c = 0; c < NCELLS; c++) deadEnd[c] = c !== maze.entry && c !== maze.goal && neighbours(c).filter(n => maze.linked(c, n)).length === 1 ? 1 : 0;
const at = (r, a, y = 0) => V(r * Math.cos(a), FLOOR + y, r * Math.sin(a));
const cellAt = (c, y = 0) => at(midR(ringOf(c)), angleOf(c), y);

const mazeGroup = new THREE.Group(); world.add(mazeGroup);
function buildWalls() {
  const side = [], top = [];
  const quad = (arr, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) arr.push(p.x, p.y, p.z); };
  const arcWall = (R, a0, a1) => {
    const n = Math.max(2, Math.ceil((a1 - a0) * R / 0.05)), ri = R - WALL_T / 2, ro = R + WALL_T / 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      quad(side, at(ro, a), at(ro, b), at(ro, b, WALL_H), at(ro, a, WALL_H));
      quad(side, at(ri, b), at(ri, a), at(ri, a, WALL_H), at(ri, b, WALL_H));
      quad(top, at(ri, a, WALL_H), at(ro, a, WALL_H), at(ro, b, WALL_H), at(ri, b, WALL_H));
    }
    for (const a of [a0, a1]) quad(side, at(ri, a), at(ro, a), at(ro, a, WALL_H), at(ri, a, WALL_H));
  };
  const spoke = (a, r0, r1) => {
    const da0 = WALL_T / 2 / r0, da1 = WALL_T / 2 / r1;
    quad(side, at(r0, a - da0), at(r1, a - da1), at(r1, a - da1, WALL_H), at(r0, a - da0, WALL_H));
    quad(side, at(r1, a + da1), at(r0, a + da0), at(r0, a + da0, WALL_H), at(r1, a + da1, WALL_H));
    quad(top, at(r0, a - da0, WALL_H), at(r0, a + da0, WALL_H), at(r1, a + da1, WALL_H), at(r1, a - da1, WALL_H));
  };
  for (let k = 0; k <= RINGS; k++) {                                // the round walls, from the one around the hat outwards
    const R = R0 + k * CW, n = CELLS[Math.min(k, RINGS - 1)];
    let run = null;
    const shut = j => {
      if (k === 0) return id(0, j) !== maze.goal;
      if (k === RINGS) return id(RINGS - 1, j) !== maze.entry;
      const outer = id(k, j), inner = CELLS[k - 1] === CELLS[k] ? id(k - 1, j) : id(k - 1, j >> 1);
      return !maze.linked(inner, outer);
    };
    for (let j = 0; j <= n; j++) {                                  // neighbouring pieces are drawn as one wall
      const s = j < n && shut(j);
      if (s && run === null) run = j;
      if (!s && run !== null) { arcWall(R, run / n * TAU, j / n * TAU); run = null; }
    }
  }
  for (let k = 0; k < RINGS; k++) for (let j = 0; j < CELLS[k]; j++)   // the walls between two cells of one ring
    if (!maze.linked(id(k, j), id(k, j + 1))) spoke((j + 1) / CELLS[k] * TAU, R0 + k * CW, R0 + (k + 1) * CW);
  const geo = arr => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; };
  const steel = M({ color: 0x141a0c, metalness: 0.9, roughness: 0.36, envMapIntensity: 1.5, side: THREE.DoubleSide });
  const tops = new THREE.MeshBasicMaterial({ color: 0x86a238, side: THREE.DoubleSide }); tops.toneMapped = false;
  mazeGroup.add(new THREE.Mesh(geo(side), steel), new THREE.Mesh(geo(top), tops));
}

// ---------- fx: the search, the gold route, rings on the floor, sparks ----------
const fx = new THREE.Group(); scene.add(fx);
function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.30, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.20)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const dotTex = sprite();
const points = (n, size) => {                                       // three.js counts point sizes as if the lens were 90 degrees wide
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTex, transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));
  p.frustumCulled = false; fx.add(p); return g;
};

// one light in every cell; a wave of the search makes it flare as it arrives, gold on the route, red in a dead end
const WAVES = 3, TAIL = 5.5, SPAN = maze.far + 4 * TAIL;
const cellGeo = points(NCELLS, 0.78);
const lime = new THREE.Color(HOT), goldC = new THREE.Color(GOLD), red = new THREE.Color(0xff4a3a), white = new THREE.Color(0xffffff), tint = new THREE.Color();
for (let c = 0; c < NCELLS; c++) { const p = cellAt(c, 0.035); cellGeo.attributes.position.setXYZ(c, p.x, p.y, p.z); }
function setSearch(p) {
  for (let c = 0; c < NCELLS; c++) {
    let lit = 0;
    for (let w = 0; w < WAVES; w++) { const x = ((p + w) / WAVES % 1) * SPAN - maze.dist[c]; if (x >= 0) lit += Math.exp(-x / TAIL); }
    lit = Math.min(1, lit);
    tint.copy(onRoute[c] ? goldC : deadEnd[c] ? red : lime).lerp(white, 0.50 * lit * lit).multiplyScalar(0.58 + 1.00 * lit);
    cellGeo.attributes.color.setXYZW(c, tint.r, tint.g, tint.b, 0.34 + 0.66 * lit);
  }
  cellGeo.attributes.color.needsUpdate = true;
}

// the gold route: from outside the maze, through the way in, cell by cell to the middle
let routeCurve, routeLength;
const LIGHTS = 7, TRAIL = 16, lightGeo = points(LIGHTS * TRAIL, 1.25);
function buildRoute() {
  const pts = [at(ROUT + 1.05, WAY_IN, 0.04), at(ROUT + 0.45, WAY_IN, 0.04)];
  maze.route.forEach((c, i) => {
    const prev = maze.route[i - 1];
    if (i && ringOf(prev) === ringOf(c)) {                          // along a ring: follow its curve, the short way round
      const r = midR(ringOf(c)), a0 = angleOf(prev); let d = angleOf(c) - a0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      for (const f of [0.34, 0.67]) pts.push(at(r, a0 + d * f, 0.04));
    }
    pts.push(cellAt(c, 0.04));
  });
  const ag = angleOf(maze.goal);
  pts.push(at(R0 - 0.30, ag, 0.04), at(0.45, ag, 0.04), at(0.0, ag, 0.04));
  routeCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); routeCurve.arcLengthDivisions = 3000;
  routeLength = routeCurve.getLength();
  fx.add(new THREE.Mesh(new THREE.TubeGeometry(routeCurve, 900, 0.021, 6, false), glow(GOLD, 1.18)));
}
function setLights(p) {
  const v = V();
  for (let i = 0; i < LIGHTS; i++) for (let t = 0; t < TRAIL; t++) {
    const u = (i + p) / LIGHTS - t * 0.05 / routeLength, k = i * TRAIL + t;
    if (u <= 0) { lightGeo.attributes.color.setXYZW(k, 0, 0, 0, 0); lightGeo.attributes.position.setXYZ(k, 0, -50, 0); continue; }
    routeCurve.getPointAt(u, v);
    const ends = Math.min(1, u * 14) * Math.min(1, (1 - u) * 14), fade = (1 - t / TRAIL) ** 1.8 * (t ? 0.55 : 1);
    tint.copy(white).lerp(goldC, Math.min(1, t / 5)).multiplyScalar(1.5);
    lightGeo.attributes.position.setXYZ(k, v.x, v.y + 0.02, v.z); lightGeo.attributes.color.setXYZW(k, tint.r, tint.g, tint.b, ends * fade);
  }
  lightGeo.attributes.position.needsUpdate = true; lightGeo.attributes.color.needsUpdate = true;
}

const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(ROUT + 0.20, ROUT + 0.235, ringMat(HOT, 0.55), 0.002); flat(ROUT + 0.34, ROUT + 0.352, ringMat(0xffffff, 0.20), 0.002);
const home = flat(0.50, 0.56, ringMat(GOLD, 0.9), 0.004), homeIn = flat(0.0, 0.50, ringMat(GOLD, 0.10), 0.003);   // where the route ends, under the hat
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.990, 1, ringMat(HOT, 0), 0.003), off }));

const SPARKS = 260, hot = new THREE.Color(0xf6ffe0), mid = new THREE.Color(HOT), cold = new THREE.Color(0x2c3a10);
const sparkGeo = points(SPARKS, 0.17);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                         // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 0.6 + 3.4 * Math.sqrt(s[2]);
    v.set(Math.cos(a) * r + 0.08 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + 0.05 + t * (0.5 + 1.7 * s[3]), Math.sin(a) * r);
    const age = 0.2 + 0.8 * t, alpha = 0.80 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  spin.position.set(0, HAT_Y + 0.022 * Math.sin(p * TAU * 2), 0);
  spin.rotation.set(0, TAU * p - 0.62 * Math.sin(TAU * p), 0);      // one turn, slow while face-on
  setSearch(p); setLights(p);
  const beat = 0.5 + 0.5 * Math.cos(TAU * p * LIGHTS);              // brightest as a light arrives under the hat
  home.material.opacity = 0.55 + 0.40 * beat; homeIn.material.opacity = 0.06 + 0.10 * beat;
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(ROUT + 0.36 + t * 1.25); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.55 * Math.min(1, t * 8); }
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false; mazeGroup.visible = !upside;
    mirrored.scale.y = upside ? -1 : 1; mirrored.position.y = upside ? 2 * FLOOR : 0; mirrored.updateMatrixWorld(true);
    renderer.render(scene, camera);
    mirrored.scale.y = 1; mirrored.position.y = 0; mirrored.updateMatrixWorld(true); mazeGroup.visible = true;
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.mazeInfo = () => ({ seed: maze.seed, cells: NCELLS, route: maze.route.length, furthest: maze.far, deadEnds: deadEnd.reduce((a, b) => a + b, 0) });
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try { buildHat(); buildWalls(); buildRoute(); setPhase(0); document.body.dataset.ready = '1'; }
catch (e) { document.body.dataset.error = String(e && e.stack || e); }

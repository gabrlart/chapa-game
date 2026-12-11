// ===== BODY: generic pixel humanoid (built from the approved Chapa sprite) =====
const OLC = 0x170d1c;
const MAT = {
  skinL: M('#f8cfa6', '#e3a77c', '#bd7a51', '#93573a'), skinM: M('#e8b088', '#c98e64', '#9e6640', '#7a4a2a'), skinT: M('#d49a6c', '#b07850', '#86552e', '#643c1e'), skinD: M('#a8724e', '#865534', '#643c22', '#4a2a16'), skinP: M('#fbe0cc', '#f0c4a6', '#cc9a7a', '#a87656'),
  silver: M('#ffffff', '#c9d4e4', '#8e9cb4', '#5e6a82'), crystal: M('#e0faff', '#7ad8ff', '#3a8ae0', '#1a4aa8'), goldS: M('#fff6b0', '#f4c540', '#c8901a', '#8a5a08'),
  black: M('#4a4a5a', '#262632', '#16161e', '#0c0c12'), white: M('#ffffff', '#ecebf2', '#c4c2d0', '#9a98aa'), grey: M('#b8bcc8', '#8a8e9a', '#5e6270'),
  red: M('#ff7a7a', '#e83a3a', '#a81a2a', '#7a0e1a'), blue: M('#7aa8ff', '#2a5ad8', '#1a3a9e', '#10266e'), teal: M('#6af0e0', '#18a8a0', '#0e7070', '#08504e'), purple: M('#c49aff', '#7a3ae0', '#5220a6', '#36146e'),
  orange: M('#ffc07a', '#ff8a2a', '#c85a10', '#8a3a08'), pink: M('#ffa8d8', '#e85aa8', '#a8307a'), green: M('#8aff9a', '#2ab84a', '#1a7a30', '#0e5020'), olive: M('#a8b070', '#6a7440', '#464e28'),
  denim: M('#7aa0e0', '#3a5aa8', '#26407a', '#182a54'), khaki: M('#e0cc98', '#b89e62', '#86703e'), brown: M('#b07a4a', '#7a4a26', '#4e2c14', '#341c0a'), leather: M('#8a5a3a', '#5a3820', '#3a2210'),
  hairDk: M('#4a362a', '#2a1d17', '#1a110d'), hairBk: M('#3a3a48', '#1a1a22', '#0c0c10'), hairRed: M('#ff7a5a', '#d8342a', '#8a1a1a'), hairWh: M('#ffffff', '#d8dce8', '#9aa0b4'), hairBr: M('#a87a4a', '#6a4626', '#42280e'),
  fur: M('#b07a4a', '#7a4a26', '#4e2c14', '#341c0a'), furFace: M('#f0caa0', '#d8a878', '#a87a4e'),
  gun: M('#9aa0ae', '#585d6b', '#33363f', '#1f2128'), steel: M('#ffffff', '#c8d0dc', '#7a8496', '#4a5262'), wood: M('#c08a50', '#8a5a2a', '#5a3814'),
  smoke: M('#ffffff', '#dfe2ea', '#aeb2c2'), fog: M('#d8ff9a', '#8be860', '#45ad3c', '#2a7a2a'), pfire: M('#ffd0ff', '#c050ff', '#7a1ad0', '#4a0a8a'), ice: M('#ffffff', '#b0f0ff', '#5ab8f0', '#2a6ab0'),
};
function floral(base, fl, leaf) { return hip => (x, y, nx, ny) => { const lx = x - hip[0], ly = y - hip[1]; const gx = Math.floor((lx + 40) / 6), gy = Math.floor((ly + 40) / 6); const cx = (gx * 6 - 40 + 3) + ((gy % 2) ? 2 : 0), cy = gy * 6 - 40 + 3; const dx = lx - cx, dy = ly - cy; const h = ((gx * 7 + gy * 13) % 9 + 9) % 9; let col = toneOf(base, nx, ny);
  if (h < 3 && Math.abs(dx) + Math.abs(dy) < 2.1) col = (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) ? 0xffe9a0 : fl[h];
  else if ((h === 4 || h === 6) && Math.abs(dx - dy) < 0.8 && Math.abs(dx) < 2.2) col = leaf;
  if (ny > 0.55) col = mix(col, 0, 0.25); return col; }; }
function stripes(a, b, w = 3) { return hip => (x, y, nx, ny) => toneOf(Math.floor((y - hip[1] + 60) / w) % 2 ? a : b, nx, ny); }
function dirty(m) { return hip => (x, y, nx, ny) => { let c = toneOf(m, nx, ny); const h = (Math.floor(x * 3.1) * 7 + Math.floor(y * 2.3) * 13) % 23; if (h === 0 || h === 5) c = mix(c, 0x6a4a2a, 0.55); return c; }; }
const matFn = (m, hip) => typeof m === 'function' ? m(hip) : m;

// ---------- items ----------
const ITEMS = {
  pistol(px, h, a, o) { const T = rotT(h, a); px.poly('gun', [T(-1, -2.2), T(9, -2.2), T(9, 0.6), T(2.5, 0.6), T(1.5, 4.5), T(-1.5, 4.5)], o.gold ? MAT.goldS : MAT.gun); px.put(...T(7.5, -1.4), 0xcfd4de, 'gun', 0); if (o.flash) muzzle(px, T, 13, o.flash); },
  katana(px, h, a, o) { const T0 = rotT(h, a), T = o && o.fy ? (x, y) => T0(x, -y) : T0; px.poly('kh', [T(-5, -1.2), T(2, -1.2), T(2, 1.2), T(-5, 1.2)], MAT.black); px.poly('kg', [T(2, -2.6), T(3.4, -2.6), T(3.4, 2.6), T(2, 2.6)], MAT.goldS); px.poly('kb', [T(3.4, -1.1), T(30, -1.4), T(33, 0.6), T(3.4, 1.1)], (x, y) => 0xeaf2ff, {}); px.line(T(4, -0.9), T(30, -1.1), 0xffffff, 'kb'); if (o.glow) px.line(T(4, 0.6), T(31, 0.4), 0x9ad8ff, 'kb'); },
  axe(px, h, a) { const T = rotT(h, a); px.cap('ah', T(-4, 0), T(22, 0), 1.3, MAT.wood); px.poly('ab', [T(17, -1), T(25, -9), T(28, -2), T(28, 4), T(24, 10), T(17, 2)], MAT.steel); },
  sniper(px, h, a, o) { const T = rotT(h, a); px.poly('sn', [T(-10, -1.5), T(30, -1.5), T(30, 1), T(-10, 2.5)], MAT.black); px.poly('sn', [T(-12, -2), T(-4, -2), T(-4, 4), T(-12, 4)], MAT.wood); px.poly('sc', [T(2, -5), T(12, -5), T(12, -2), T(2, -2)], MAT.black); px.put(...T(12, -3.5), 0x3ad8ff, 'sc', 0); if (o.flash) muzzle(px, T, 33, o.flash * 1.6); },
  banana(px, h, a) { const T = rotT(h, a); px.poly('bn', [T(-3, -1.5), T(3, -1.5), T(3, 1.5), T(-3, 1.5)], MAT.brown); px.poly('bb', [T(3, -2.4), T(14, -4.5), T(24, -2), T(28, 2), T(22, 0.5), T(12, -0.5), T(3, 2)], MAT.goldS); },
  bananaGun(px, h, a, o) { const T = rotT(h, a); px.poly('bg', [T(-1, -2.4), T(12, -3.6), T(14, -1), T(3, 0.8), T(1.5, 5), T(-1.6, 5)], MAT.goldS); px.put(...T(13.5, -2.4), 0x5a3a1a, 'bg', 0); if (o.flash) muzzle(px, T, 15, o.flash * 1.3); },
  blueBanana(px, h, a) { const T = rotT(h, a); px.poly('bb', [T(-2, -2), T(8, -4), T(14, -1), T(8, 1), T(-2, 2)], MAT.crystal); },
  hoe(px, h, a) { const T = rotT(h, a); px.cap('hh', T(-14, 0), T(20, 0), 1.2, MAT.wood); px.poly('hb', [T(18, -1), T(22, -1), T(23, 8), T(17, 8)], MAT.steel); },
  bow(px, h, a) { const T = rotT(h, a); for (let i = -10; i <= 10; i++) { const q = T(Math.cos(i / 10 * 1.2) * 6 - 4, i); px.put(q[0], q[1], 0x8a1a3a, 'bow'); px.put(q[0] + 1, q[1], 0xc02a5a, 'bow'); } px.line(T(-2.2, -9), T(-2.2, 9), 0xe8e8f0, 'bow'); },
  eggplant(px, h, a) { const T = rotT(h, a); px.ell('eg', ...T(14, 0), 12, 6, MAT.purple, { rot: a }); px.poly('egs', [T(0, -2), T(4, -3), T(4, 3), T(0, 2)], MAT.green); },
  jug(px, h) { px.ell('jg', h[0] + 2, h[1] + 3, 4, 5, MAT.white); px.ell('jg2', h[0] + 2, h[1] - 3, 2, 1.5, MAT.white); },
  wrench(px, h, a) { const T = rotT(h, a); px.cap('wr', T(-2, 0), T(12, 0), 1.4, MAT.steel); px.poly('wh', [T(11, -4), T(16, -4), T(16, -1), T(14, -1), T(14, 1), T(16, 1), T(16, 4), T(11, 4)], MAT.steel); },
  cig(px, m, a, o) { const ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= 5; i++) px.put(m[0] + ca * i, m[1] + sa * i, i < 1.5 ? 0xd88a3a : 0xf4f0e6, 'cig', 0); px.put(m[0] + ca * 6, m[1] + sa * 6, o.glow ? 0xffe04a : 0xff5a1a, 'cig', 0); },
  joint(px, m, a, o) { const ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= 7; i++) { px.put(m[0] + ca * i, m[1] + sa * i, 0xfaf6ea, 'jt', 0); px.put(m[0] + ca * i - sa, m[1] + sa * i + ca, 0xe8e2d0, 'jt', 0); } px.put(m[0] + ca * 8, m[1] + sa * 8, o.glow ? 0xffe04a : 0xff5a1a, 'jt', 0); },
  wrench(px, h, a, o) { const T = rotT(h, a); const m = M('#e0e4ec', '#a8b0bc', '#6a7280', '#3a4048'); px.cap('wr', T(-2, 0), T(13, 0), 1.3, m); px.ell('wrh', ...T(14, 0), 2.6, 2.4, m, { rot: a }); px.ell('wrj', ...T(15.5, 0), 1.1, 1.1, { hi: 0x1a1a1e, base: 0x1a1a1e, sh: 0x1a1a1e, dk: 0x1a1a1e }, { rot: a }); px.cap('wrg', T(-2, 0), T(4, 0), 1.6, MAT.red); },
  revolver(px, h, a, o) { const T = rotT(h, a); px.poly('rv', [T(-1, -2.4), T(13, -2.2), T(13, 0.4), T(4, 0.8), T(1.8, 5), T(-1.8, 5)], o.gold ? MAT.goldS : MAT.gun); px.ell('cyl', ...T(4, -0.8), 2.2, 1.8, o.gold ? MAT.goldS : M('#9aa0b0', '#5a6070', '#30343e'), { rot: a }); px.poly('grip', [T(-1.4, 0.6), T(1.8, 0.6), T(1.6, 5), T(-1.8, 5)], MAT.wood); if (o.flash) muzzle(px, T, 16, o.flash); },
  trabuco(px, h, a, o) { const T = rotT(h, a); px.poly('tb', [T(-12, -1), T(-2, -2.4), T(22, -2.4), T(22, 1.4), T(-2, 1.4), T(-12, 3)], MAT.wood); px.cap('tbb', T(-2, -2.8), T(24, -2.8), 1.3, MAT.steel); px.cap('tbb', T(-2, -0.2), T(24, -0.2), 1.3, MAT.steel); if (o.flash) muzzle(px, T, 28, o.flash * 1.6); },
  dynamite(px, h, a, o) { const T = rotT(h, a); px.poly('dy', [T(-1, -1.6), T(9, -1.6), T(9, 1.6), T(-1, 1.6)], M('#ff8a7a', '#d02a2a', '#8a1010')); px.line(T(9, 0), T(12, -2), 0xe8e0c0, 'dyf'); px.put(...T(12.5, -2.5), (o.glow || Math.random() < 0.5) ? 0xffe04a : 0xff6a1a, 'dyf', 0); },
  minigun(px, h, a, o) { const T = rotT(h, a); px.poly('mg', [T(-6, -4), T(8, -4), T(8, 4), T(-6, 4)], M('#a08a6a', '#6a5034', '#3a2a18')); for (let i = -1; i <= 1; i++) px.cap('mgb', T(8, i * 2.2), T(28, i * 2.2), 1, MAT.steel); px.ell('mgr', ...T(18, 0), 1.4, 4.4, MAT.goldS, { rot: a }); if (o.flash) muzzle(px, T, 31, o.flash * 1.4); },
  sword(px, h, a, o) { const T = rotT(h, a); px.poly('sh', [T(-5, -1.2), T(2, -1.2), T(2, 1.2), T(-5, 1.2)], MAT.leather); px.poly('sg', [T(2, -4), T(3.6, -4), T(3.6, 4), T(2, 4)], MAT.goldS); px.poly('sb', [T(3.6, -1.8), T(28, -1.8), T(32, 0), T(28, 1.8), T(3.6, 1.8)], M('#ffffff', '#d8e0f0', '#9aa4c0', '#6a7494')); px.line(T(4, 0), T(27, 0), 0xffffff, 'sb'); },
  shield(px, h, a, o) { px.ell('shd', h[0] + 2, h[1], 8, 10, M('#ffd0a0', '#c8762a', '#8a4a1a', '#5a2a0a'), { rot: a * 0.2 }); px.ell('shr', h[0] + 2, h[1], 3, 3.6, MAT.steel); for (let k = 0; k < 6.28; k += 0.4) px.put(h[0] + 2 + Math.cos(k) * 7, h[1] + Math.sin(k) * 9, 0xd0d4e0, 'shd', 0); },
  bottle(px, h, a) { const T = rotT(h, a); px.poly('bt', [T(-3, -2.6), T(5, -2.6), T(5, 2.6), T(-3, 2.6)], M('#c8ffd8', '#6ac08a', '#2a7a4a')); px.poly('btn', [T(5, -1), T(9, -1), T(9, 1), T(5, 1)], M('#c8ffd8', '#6ac08a', '#2a7a4a')); px.put(...T(0, -1.4), 0xffffff, 'bt', 0); },
  cigar(px, m, a, o) { const ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= 6; i++) { px.put(m[0] + ca * i, m[1] + sa * i, 0x6a3a1a, 'cg', 0); px.put(m[0] + ca * i - sa, m[1] + sa * i + ca, 0x4a2a10, 'cg', 0); } px.put(m[0] + ca * 7, m[1] + sa * 7, 0xff6a1a, 'cg', 0); },
  cachaca(px, h, a) { const T = rotT(h, a); px.poly('cb', [T(-2, -3), T(6, -3), T(6, 3), T(-2, 3)], M('#d8fff0', '#9ae0c8', '#5aa088')); px.poly('cn', [T(6, -1.2), T(10, -1.2), T(10, 1.2), T(6, 1.2)], M('#d8fff0', '#9ae0c8', '#5aa088')); px.put(...T(2, 0), 0xe8c060, 'cb', 0); },
};
function rotT(h, a) { const ca = Math.cos(a), sa = Math.sin(a); return (x, y) => [h[0] + x * ca - y * sa, h[1] + x * sa + y * ca]; }
function muzzle(px, T, d, f) { const c = T(d, -0.8); const s = 1 + f * 0.6; px.poly('fl', [T(d - 3.5, -0.8), T(d, -4 * s), T(d + 1, -1.5), T(d + 6 * s, -0.8), T(d + 1, 0.2), T(d, 2.6 * s)], (x, y) => { const q = Math.hypot(x - c[0], y - c[1]); return q < 2.4 ? 0xffffff : q < 4.5 ? 0xfff27a : 0xffa21a; }, { noLine: true }); }

// ---------- pose ----------
const STAND = { hip: [0, -27], chest: [1, -47], head: [3, -59], hF: [9, -28], hB: [-7, -30], fF: [5, 0], fB: [-4, 0], belly: 1, headRot: 0, eye: 'base', mouth: 'base', mItem: null, iF: null, iB: null, aF: 1.25, aB: 1.25, flash: 0 };
function P(o, base) { return Object.assign({}, base || STAND, o); }
function moveUp(p, dx, dy) { for (const k of ['hip', 'chest', 'head', 'hF', 'hB']) p[k] = [p[k][0] + dx, p[k][1] + dy]; return p; }
function rotPose(p, a, c) { const ca = Math.cos(a), sa = Math.sin(a); const R = q => [c[0] + (q[0] - c[0]) * ca - (q[1] - c[1]) * sa, c[1] + (q[0] - c[0]) * sa + (q[1] - c[1]) * ca]; for (const k of ['hip', 'chest', 'head', 'hF', 'hB', 'fF', 'fB']) p[k] = R(p[k]); p.headRot = (p.headRot || 0) + a; p.bodyRot = (p.bodyRot || 0) + a; return p; }

// ---------- draw ----------
function drawHuman(px, p, L, t, fx = []) {
  if (p.fr) return drawFront(px, p, L, t, fx);
  const B = L.build || {}, br = p.bodyRot || 0, SK = L.skin;
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const off = (b, v) => { const r = rot(v, br); return [b[0] + r[0], b[1] + r[1]]; };
  const shw = B.shw || 0, al = B.armL || 11, fl = B.foreL || 10;
  const sF = off(p.chest, [4 + shw, 2]), sB = off(p.chest, [-5 - shw * 0.6, 2]), hpF = off(p.hip, [3, 1]), hpB = off(p.hip, [-3, 1]);
  const [eB, hB] = ik2(sB, p.hB, al, fl, 1), [eF, hF] = ik2(sF, p.hF, al, fl, 1);
  const tl = B.thL || 12, sl = B.shL || 13; const [kB, aB] = ik2(hpB, [p.fB[0], p.fB[1] - 2], tl, sl, -1), [kF, aF] = ik2(hpF, [p.fF[0], p.fF[1] - 2], tl, sl, -1);
  const dark = { tint: [0x2a1830, 0.22] }, top = L.top, bot = L.bot || {};
  const sleeve = top && top.sleeve, aw = B.arm || 3.7, lw = B.leg || 5;
  const upM = sleeve ? top.m : SK, foM = sleeve === 'long' ? top.m : SK;
  for (const f of fx) if (f.layer === 'back') f.draw(px);
  if (L.wings) (L.wings.v2 ? wings2 : wingsDraw)(px, off(p.chest, [-4, 3]), L.wings, t, p.wingK);
  if (L.cape) capeDraw(px, off(p.chest, [-2, 1]), p, L.cape, t, br);
  // back limbs
  const bk = B.bulk || 0; const armFn = (g, s, e, h, o) => { if (bk) { px.ell(g, s[0], s[1] + 0.5, aw + bk + 0.4, aw + bk, upM, o); px.cap(g, s, lerpPt(s, e, 0.8), aw + bk * 0.8, upM, Object.assign({ r2: aw + bk * 0.25 }, o)); } else px.cap(g, s, e, aw, upM, o); px.cap(g, e, h, aw - 0.4 + bk * 0.45, foM, Object.assign({ r2: aw - 0.6 + bk * 0.2 }, o)); if (sleeve === 'short') px.cap(g, s, lerpPt(s, e, 0.55), aw + 0.6, top.m, o); px.ell(g, h[0], h[1], aw - 0.5, aw - 0.5, L.hands || SK, o); };
  armFn('armB', sB, eB, hB, dark);
  const pantsM = bot.t === 'pants' ? matFn(bot.m, p.hip) : SK;
  const legFn = (g, hp, k, a, f, o) => { px.cap(g, hp, k, lw + (B.thigh || 0), bot.t === 'pants' ? pantsM : SK, Object.assign({ r2: lw - 1 }, o)); px.cap(g, k, a, lw - 1.2, bot.t === 'pants' ? pantsM : SK, Object.assign({ r2: lw - 2 }, o)); shoeDraw(px, g, a, f, L.shoes || { t: 'flip' }, o, SK); };
  legFn('legB', hpB, kB, aB, p.fB, dark);
  // torso
  const bc = off(lerpPt(p.hip, p.chest, 0.4), [B.bellyX !== undefined ? B.bellyX : 5, 0]), bl = p.belly || 1;
  const ch = B.chest || [10.5, 7.6], be = B.belly || [12.4, 11.6];
  const torsoM = top && top.body !== 'open' && !top.noTorso ? top.m : SK;
  px.cap('neck', off(p.chest, [1, 0]), [p.head[0] - 1, p.head[1] + 6], B.neck || 4.2, SK);
  px.ell('body', bc[0] + (bl - 1) * 6, bc[1], be[0] * (0.9 + bl * 0.1), be[1] * (0.94 + bl * 0.06), torsoM, { rot: br });
  if (B.lat) { const lc = off(p.chest, [0, 8]); px.ell('body', lc[0], lc[1], B.lat[0], B.lat[1], torsoM, { rot: br }); }
  px.ell('body', p.chest[0] + 0.5 + (B.chestX || 0), p.chest[1] + 4 + (B.chestY || 0), ch[0], ch[1], torsoM, { rot: br });
  if (torsoM === SK) torsoDetail(px, p, off, bc, bl, B, SK);
  if (top) topDetail(px, p, off, bc, top, L, br);
  // front leg
  legFn('legF', hpF, kF, aF, p.fF, {});
  // shorts / waist
  if (bot.t === 'shorts' || !bot.t) { const sm = matFn(bot.m || MAT.teal, p.hip); const mB = lerpPt(hpB, kB, 0.55), mF = lerpPt(hpF, kF, 0.6);
    px.cap('shortsB', off(p.hip, [-2, 0]), mB, 5.4, sm, { r2: 5 }); const wc = off(p.hip, [1.5, -1.5]); px.ell('shorts', wc[0], wc[1], 11.6, 5, sm, { rot: br }); px.cap('shorts', off(p.hip, [3, 0]), mF, 5.6, sm, { r2: 5.2 });
    if (bot.cord !== false) { const ds = off(p.hip, [7, -5]); px.line(ds, off(ds, [1, 5]), 0xffffff, 'shorts'); px.line(off(ds, [1.5, 0]), off(ds, [3, 4]), 0xffffff, 'shorts'); } }
  else { const wc = off(p.hip, [1.5, -1.5]); px.ell('pantsW', wc[0], wc[1], 11.4, 5, pantsM, { rot: br }); }
  if (L.undies) { const wc = off(p.hip, [1.5, 0]); px.ell('undies', wc[0], wc[1], 11.8, 5, L.undies, { rot: br }); }
  if (bot.belt) { const a = off(p.hip, [-9, -4]), b = off(p.hip, [12, -4]); px.cap('belt', a, b, 1.5, bot.belt); const bk = off(p.hip, [8, -4]); px.ell('bk', bk[0], bk[1], 1.8, 1.8, MAT.goldS); }
  if (L.sash) { px.cap('sash', off(p.chest, [-6, 0]), off(p.hip, [9, -6]), 2.4, L.sash); }
  if (L.bandolier) { px.cap('band', off(p.chest, [7, 0]), off(p.hip, [-8, -4]), 1.8, MAT.leather); for (let i = 1; i < 6; i++) { const q = lerpPt(off(p.chest, [7, 0]), off(p.hip, [-8, -4]), i / 6); px.put(q[0], q[1] - 1, 0xffd040, 'band', 0); } }
  // head
  drawHead(px, p, L, t, rot);
  // front arm
  armFn('armF', sF, eF, hF, {});
  if (L.gloves) { px.ell('glove', hF[0], hF[1], aw - 0.2, aw - 0.2, L.gloves); }
  // items
  const io = { flash: p.flash, glow: p.iGlow, gold: L.goldGun };
  if (p.holster) { const q = off(p.hip, [7, -4]); ITEMS[p.holster](px, q, -1.4, {}); }
  if (p.lighter) { const q = [hB[0] + 2, hB[1] - 2]; px.ell('lt', q[0], q[1] + 1, 1.6, 2.4, MAT.red); if (p.lighter > 1) px.ell('flame', q[0], q[1] - 4, 1.4, 2.6, M('#ffffff', '#ffe04a', '#ff8a1a'), { noLine: true }); }
  if (p.iB) ITEMS[p.iB](px, hB, p.aB, { flash: p.flashB || 0, gold: L.goldGun });
  if (p.iF) ITEMS[p.iF](px, hF, p.aF, io);
  if (p.mItem) { const hv = v => { const r = rot(v, p.headRot || 0); return [p.head[0] + r[0], p.head[1] + r[1]]; }; ITEMS[p.mItem](px, hv([9.5, 6.3]), 0.25 + (p.headRot || 0), { glow: p.iGlow }); }
  if (p.hItem) ITEMS[p.hItem](px, [hB[0] + 1, hB[1] - 1], -0.5, { glow: p.iGlow });
  if (L.halo) { const hv = rot([0, -16], p.headRot || 0); for (let a = 0; a < 6.28; a += 0.2) px.put(p.head[0] + hv[0] + Math.cos(a) * 7, p.head[1] + hv[1] + Math.sin(a) * 1.6, a < 3.14 ? 0xff6a4a : 0xff2a2a, 'halo', 0); }
  for (const f of fx) if (f.layer !== 'back') f.draw(px);
}
function lerpPt(a, b, t) { return [lerpN(a[0], b[0], t), lerpN(a[1], b[1], t)]; }
function torsoDetail(px, p, off, bc, bl, B, SK) {
  if (B.muscle === 2) { const c = SK && SK.ln ? SK.ln : 0x8a4a2a, h = SK && SK.hi ? SK.hi : 0xffe0c0; const pc = off(p.chest, [1, 9.2]); for (let i = -4; i <= 7; i += 0.5) px.put(pc[0] + i, pc[1] + Math.abs(i - 1.5) * -0.28 + 1.4, c, 'body', 0); px.line(off(p.chest, [1.5, 4]), off(p.chest, [1.5, 10]), c, 'body'); for (let i = 0; i < 3; i++) px.put(...off(p.chest, [5 + i, 2 + i * 0.3]), h, 'body', 0);
    const ab = off(lerpPt(p.hip, p.chest, 0.33), [5.5, 0]); for (let r = 0; r < 3; r++) for (let k = -1; k <= 3; k += 0.5) px.put(ab[0] + k, ab[1] - r * 3 + 1.2, c, 'body', 0); px.line(off(ab, [1, -9]), off(ab, [1, 3]), c, 'body'); px.line(off(ab, [-5, -6]), off(ab, [-3, 4]), c, 'body'); return; }
  if (B.muscle) { const c = 0x8a4a2a; for (let i = 0; i < 8; i++) { const q = off(p.chest, [-1 + i * 1.2, 9 + Math.abs(i - 3.5) * 0.25]); px.put(q[0], q[1], c, 'body', 0); } const ab = off(lerpPt(p.hip, p.chest, 0.35), [6, 0]); for (let r = 0; r < 3; r++) { px.put(ab[0] - 1, ab[1] - r * 3.2, c, 'body', 0); px.put(ab[0] + 2, ab[1] - r * 3.2, c, 'body', 0); } px.line(off(ab, [0.5, -9]), off(ab, [0.5, 3]), c, 'body'); return; }
  const n1 = off(p.chest, [2.5, 6]), n2 = off(p.chest, [8, 6]); px.put(n1[0], n1[1], 0xb8685a, 'body', 0); px.put(n2[0], n2[1], 0xb8685a, 'body', 0);
  const pl = off(p.chest, [-1, 9.5]); for (let i = 0; i < 7; i++) { const q = off(pl, [i, Math.abs(i - 3) * 0.3]); px.put(q[0], q[1], 0xc88058, 'body', 0); }
  const bb = [bc[0] + (bl - 1) * 6 + 5, bc[1] + 5]; px.put(bb[0], bb[1], 0x93573a, 'body', 0);
}
function topDetail(px, p, off, bc, top, L, br) {
  const tt = top.t;
  if (tt === 'open') { const a = off(p.chest, [2, -1]), b = off(p.hip, [6, -6]); px.poly('topO', [off(p.chest, [-3, -1]), a, b, off(p.hip, [0, -6])], L.skin); return; }
  if (tt === 'tank' || tt === 'dirty') { const s = off(p.chest, [6, 0]); px.poly('tk', [off(p.chest, [1, -1]), s, off(p.chest, [9, 5])], L.skin); }
  if (tt === 'suit') { px.poly('shirt', [off(p.chest, [2, -1]), off(p.chest, [8, -1]), off(p.chest, [6, 14])], top.m2 || MAT.white); px.cap('tie', off(p.chest, [5.5, 1]), off(p.chest, [6, 12]), 1.3, top.tie || MAT.red); px.line(off(p.chest, [2, -1]), off(p.chest, [5, 10]), mix(top.m.dk, 0, 0.3), 'lap'); }
  if (tt === 'gi') { px.poly('giV', [off(p.chest, [1, -1]), off(p.chest, [9, -1]), off(p.chest, [5, 13])], L.skin); if (L.belt2) { const a = off(p.hip, [-9, -5]), b = off(p.hip, [12, -5]); px.cap('obi', a, b, 2.2, L.belt2); } }
  if (tt === 'hoodie') { const k = off(p.chest, [4, 10]); px.ell('pocket', k[0], k[1], 5, 2.5, top.m, { rot: br }); px.line(off(p.chest, [3, 0]), off(p.chest, [3, 6]), 0xf0f0f0, 'str'); px.line(off(p.chest, [6, 0]), off(p.chest, [6, 6]), 0xf0f0f0, 'str'); }
  if (tt === 'tactical') { for (let i = 0; i < 2; i++) { const q = off(p.chest, [1 + i * 5, 8]); px.poly('pk' + i, [[q[0], q[1]], [q[0] + 4, q[1]], [q[0] + 4, q[1] + 5], [q[0], q[1] + 5]], MAT.black); } px.cap('str', off(p.chest, [-4, -1]), off(p.hip, [8, -8]), 1.4, MAT.black); }
  if (tt === 'prison') { /* stripes done by pattern */ }
  if (tt === 'jacket') { px.line(off(p.chest, [5, -1]), off(p.hip, [6, -5]), mix(top.m.dk, 0, 0.3), 'zip'); }
  if (top.logo) { const q = off(p.chest, [4, 5]); px.put(q[0], q[1], top.logo, 'logo', 0); px.put(q[0] + 1, q[1], top.logo, 'logo', 0); px.put(q[0], q[1] + 1, top.logo, 'logo', 0); px.put(q[0] + 1, q[1] + 2, top.logo, 'logo', 0); }
}
function shoeDraw(px, g, a, f, s, opt, SK) {
  if (s.t === 'flip') { px.ell(g, a[0] + 2.2, f[1] - 1.4, 4.6, 1.9, SK, opt); px.ell(g, a[0] + 2.4, f[1] - 0.2, 5.6, 1.2, s.m || M('#5a8aff', '#2a55d0', '#1a3a9a'), opt); px.put(a[0] + 3.5, f[1] - 2.4, 0xffffff, g, 0); }
  else if (s.t === 'bare') { px.ell(g, a[0] + 2.2, f[1] - 1.4, 4.8, 2, SK, opt); }
  else if (s.t === 'boot') { px.ell(g, a[0] + 2.2, f[1] - 2, 5.2, 2.8, s.m || MAT.leather, opt); px.cap(g, [a[0], f[1] - 5], [a[0], f[1] - 1], 3.2, s.m || MAT.leather, opt); }
  else { px.ell(g, a[0] + 2.4, f[1] - 1.8, 5.6, 2.6, s.m || MAT.white, opt); px.ell(g, a[0] + 2.6, f[1] - 0.4, 6, 1, s.m2 || MAT.grey, opt); }
}
function capeDraw(px, nk, p, m, t, br) { const sw = Math.sin(t * 5) * 2 + (p.capeK || 0) * 8; px.poly('cape', [[nk[0] + 2, nk[1] - 1], [nk[0] - 6, nk[1] - 1], [nk[0] - 14 - sw, nk[1] + 34], [nk[0] - 2 - sw * 0.5, nk[1] + 40], [nk[0] + 4, nk[1] + 12]], m, { tint: [0x2a1830, 0.15] }); }
function wingsDraw(px, c, w, t, k = 0) { const fl = Math.sin(t * 6) * 0.25 + k; for (const s of [0, 1]) { const a0 = -2.4 + fl * (s ? 1 : 0.7) + s * 0.25; for (let i = 0; i < 6; i++) { const a = a0 + i * 0.22; const L = 24 - i * 2.2 + (s ? 2 : 0); const tip = [c[0] + Math.cos(a) * L - (s ? 2 : 6), c[1] + Math.sin(a) * L]; px.cap('wing' + s, [c[0] - (s ? 2 : 6), c[1]], tip, 2.6, w.m, { r2: 1.2, tint: s ? null : [0x2a1830, 0.25] }); } } if (w.zap) for (let i = 0; i < 4; i++) { const a = t * 13 + i * 1.7; px.put(c[0] - 14 + Math.cos(a) * 14, c[1] - 12 + Math.sin(a) * 10, i % 2 ? 0xd8b0ff : 0xffffff, 'zap', 0); } }
function drawHead(px, p, L, t, rot) {
  const H = p.head, hr = p.headRot || 0, hv = v => { const r = rot(v, hr); return [H[0] + r[0], H[1] + r[1]]; }, SK = L.skin, hd = L.headSize || (L.build && L.build.head) || [9.4, 10.2], F = L.face || {};
  if (L.hair && L.hair.t === 'long') { const b = hv([-4, 2]); px.cap('hairL', hv([-2, -4]), [b[0] - 2 + Math.sin(t * 3) * 0.8, b[1] + 12], 6, L.hair.m, { r2: 4 }); }
  if (L.hair && L.hair.t === 'pony') { px.cap('hairP', hv([-8, -4]), hv([-14 + Math.sin(t * 4), 6]), 3, L.hair.m, { r2: 2 }); }
  if (L.headFn) { L.headFn(px, p, hv, t); return; }
  if (L.build && L.build.tri) { px.ell('head', H[0] - 0.5, H[1] - 1.2, hd[0], hd[1] - 1.4, SK, { rot: hr }); px.poly('head', [[-hd[0] + 1.5, -1], [hd[0] - 0.4, -2.5], [hd[0] + 0.6, 2.4], [7.4, 6.6], [4.6, hd[1] - 0.2], [1.4, hd[1] - 1.2], [-3.5, 5]].map(hv), SK); }
  else { px.ell('head', H[0], H[1], hd[0], hd[1], SK, { rot: hr }); const jw = hv([2.2, 4]); px.ell('head', jw[0], jw[1], hd[0] - 0.8, hd[1] - 3.6, SK, { rot: hr }); }
  const er = hv([-3.5, 1]); px.ell('ear', er[0], er[1], 2.3, 3, SK);
  hairDraw(px, p, L, hv, hr, rot, t);
  const nose = hv([9.2, 0.6]); px.ell('nose', nose[0], nose[1], 2, 2.4, SK);
  if (px.portrait) portraitFace(px, p, L, hv, t); else faceDraw(px, p, L, hv, t);
  if (L.hood) { px.order++; const st = 1 / px.sc; for (let y = -13; y <= 13; y += st) for (let x = -13; x <= 13; x += st) { const u = rot([x + 0.5, y + 0.5], -hr); const d = (u[0] / 12.2) ** 2 + (u[1] / 12.8) ** 2; if (d > 1) continue; if (u[0] > -1 && u[1] > -5.5 && (u[0] - 2) ** 2 / 64 + (u[1] - 2) ** 2 / 80 < 1) continue; px.put(H[0] + x, H[1] + y, toneOf(L.hood, -u[0] / 12, u[1] / 13), 'hood'); } }
  if (L.hat) L.hat(px, hv, hr);
}
function hairDraw(px, p, L, hv, hr, rot, t) {
  const h = L.hair || { t: 'buzz', m: MAT.hairDk }, H = p.head, m = h.m;
  if (h.t === 'bald') { const q = hv([-2, -7]); px.put(q[0], q[1], 0xffffff, 'shine', 0); px.put(q[0] + 1, q[1], 0xffffff, 'shine', 0); return; }
  px.order++; const R0 = 14;
  const st = 1 / px.sc; for (let y = -R0; y <= R0; y += st) for (let x = -R0; x <= R0; x += st) { const u = rot([x + 0.5, y + 0.5], -hr); let inside, col;
    if (h.t === 'buzz') { if ((u[0] / 9.9) ** 2 + (u[1] / 10.8) ** 2 > 1) continue; const line = u[0] > 3 ? -5.2 + (u[0] - 3) * 0.15 : u[0] > -2 ? -5 : -1 + (u[0] + 2) * -0.6; if (u[1] > line) continue; if (u[0] < -5 && u[1] > -2) continue; col = (x + y) % 3 === 0 || u[1] < -8 ? m.hi : m.base; }
    else if (h.t === 'curly' || h.t === 'messy') { const bump = Math.sin(Math.atan2(u[1], u[0]) * 9) * 1.3; if ((u[0] / (11.4 + bump)) ** 2 + ((u[1] + 2.5) / (11.2 + bump)) ** 2 > 1) continue; const line = u[0] > 4 ? -4.5 : u[0] > -3 ? -5 : 3; if (u[1] > line) continue; col = ((x * 3 + y * 5) % 7 < 2) ? m.hi : ((x + y) % 4 === 0 ? m.sh : m.base); }
    else if (h.t === 'long' || h.t === 'pony' || h.t === 'slick') { if ((u[0] / 10.4) ** 2 + ((u[1] + 1) / 11.2) ** 2 > 1) continue; const line = u[0] > 3 ? -4.2 : u[0] > -3 ? -5 : 6; if (u[1] > line) continue; col = (u[1] < -7 && u[0] < 2) ? m.hi : ((x * 5 + y) % 9 === 0 ? m.sh : m.base); }
    else continue;
    px.put(H[0] + x, H[1] + y, col, 'hair'); }
}
function faceDraw(px, p, L, hv, t) {
  const F = L.face || {}, Fp = (v, c) => { const q = hv(v); px.put(q[0], q[1], c, 'face', 0); }, ink = 0x2a1610;
  let eye = p.eye === 'base' ? (F.eyes || 'normal') : p.eye;
  const brow = F.brow || 0x3a2418; const ang = eye === 'angry' || F.angryBrow;
  for (let i = 3; i <= 7; i++) Fp([i, ang ? -6.6 + (i - 3) * 0.5 : -6.2 + (i === 3 ? 0.6 : 0)], brow);
  const pupil = F.eyeCol || ink;
  if (eye === 'closed') { Fp([3.5, -2], ink); Fp([4.5, -2.8], ink); Fp([5.5, -2.8], ink); Fp([6.5, -2], ink); Fp([4.5, -1.8], 0x9a5a3a); Fp([5.5, -1.8], 0x9a5a3a); }
  else if (eye === 'normal' || eye === 'open' || eye === 'angry' || eye === 'glow') { for (let y = -4; y <= -2; y++) for (let x = 4; x <= 6; x++) Fp([x, y], 0xffffff); const pc = eye === 'glow' ? (F.glowCol || 0x3aff6a) : pupil; Fp([5.5, -3], pc); Fp([5.5, -2], pc); Fp([4, -4.6], ink); Fp([5, -4.8], ink); Fp([6, -4.6], ink); }
  else if (eye === 'wide') { for (let y = -5; y <= -1; y++) for (let x = 3; x <= 7; x++) Fp([x, y], 0xffffff); Fp([5.5, -3], ink); }
  else if (eye === 'hurt') { Fp([3.5, -4], ink); Fp([4.5, -3], ink); Fp([5.5, -2.5], ink); Fp([4.5, -2], ink); Fp([3.5, -1.5], ink); }
  else if (eye === 'x') { Fp([3.5, -4], ink); Fp([5.5, -4], ink); Fp([4.5, -3], ink); Fp([3.5, -2], ink); Fp([5.5, -2], ink); }
  else if (eye === 'squeeze') { Fp([3.5, -3], ink); Fp([4.5, -2.5], ink); Fp([5.5, -2.5], ink); Fp([6.5, -3], ink); Fp([4.5, -4], ink); }
  else if (eye === 'tired') { Fp([3.5, -2.5], ink); Fp([4.5, -2.5], ink); Fp([5.5, -2.5], ink); Fp([6.5, -2.5], ink); Fp([4.5, -1.5], 0xffffff); }
  if (F.glasses) { for (let x = 2.5; x <= 7.5; x++) { Fp([x, -5.2], F.glasses); Fp([x, -0.8], F.glasses); } Fp([2.5, -4], F.glasses); Fp([2.5, -2], F.glasses); Fp([7.5, -4], F.glasses); Fp([7.5, -2], F.glasses); for (let x = -3; x < 2.5; x++) Fp([x, -3.5], F.glasses); }
  if (F.mask) { for (let y = -5; y <= -1; y++) for (let x = 1; x <= 9; x++) if (!(x >= 4 && x <= 6 && y >= -4 && y <= -2)) Fp([x, y], F.mask); }
  if (F.blush !== false) { Fp([6, 1.5], 0xf0937a); Fp([7, 1.5], 0xf0937a); }
  let m = p.mouth === 'base' ? (F.mouth || 'smile') : p.mouth;
  if (m === 'open' || m === 'shout') { const hh = m === 'shout' ? 4 : 2.5; for (let y = 5; y <= 5 + hh; y++) for (let x = 5.5; x <= 9; x++) Fp([x, y], y > 5 + hh - 1.2 ? 0xd04a5a : 0x4a1010); Fp([6, 5], 0xffffff); Fp([7, 5], F.goldTooth ? 0xffd84a : 0xffffff); }
  else if (m === 'o' || m === 'blow') { const r = m === 'o' ? 1.8 : 1.1; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) Fp([8 + x, 6.6 + y], 0x4a1010); }
  else if (m === 'grit') { for (let x = 5; x <= 9; x++) { Fp([x, 5.6], 0xffffff); Fp([x, 6.6], 0xffffff); } }
  else if (m === 'flat') { for (let x = 5.5; x <= 9; x++) Fp([x, 6.4], 0x8a4a3a); }
  else if (m === 'frown') { Fp([5.5, 6.9], 0x8a4a3a); Fp([6.5, 6.4], 0x8a4a3a); Fp([7.5, 6.4], 0x8a4a3a); Fp([8.5, 6.9], 0x8a4a3a); }
  else { Fp([5.5, 6.4], 0x8a4a3a); Fp([6.5, 6.9], 0x8a4a3a); Fp([7.5, 6.9], 0x8a4a3a); Fp([8.5, 6.4], 0x8a4a3a); Fp([9.2, 5.8], 0x8a4a3a); }
  if (F.stache) { for (let x = 5; x <= 10.5; x += 1) Fp([x, 4.2 + (x < 6 ? 0.6 : 0)], F.stache); Fp([10.6, 4.9], F.stache); Fp([4.6, 5], F.stache); }
  if (F.bigStache) { for (let x = 3; x <= 11; x++) for (let y = 3.6; y <= 5.4 + (x < 6 ? 2 : 0); y++) Fp([x, y], F.bigStache); }
  if (F.beard) { for (let y = 5; y <= 11; y++) for (let x = -1 + (y - 5) * 0.5; x <= 9.5 - (y - 5) * 0.6; x++) if (!(y < 8 && x > 5 && x < 9.5)) Fp([x, y], ((x + y) % 3) ? F.beard : mix(F.beard, 0xffffff, 0.25)); }
  if (F.bandana) { for (let y = 2.5; y <= 9; y++) for (let x = 1 + (y - 2.5) * 0.3; x <= 11 - (y - 2.5) * 0.4; x++) Fp([x, y], (x + y) % 4 ? F.bandana : 0xffffff); }
  if (F.scar) { Fp([2, -5], 0xc04a4a); Fp([3, -3], 0xc04a4a); Fp([4, -1], 0xc04a4a); }
  if (F.stubble) for (let x = 2; x <= 9; x += 2) Fp([x, 8.5], 0x7a5a48);
}
// ---------- fx helpers ----------
function puff(x, y, r, mat = MAT.smoke, layer) { return { layer, draw: px => px.ell('fx' + Math.round(x * 7 + y * 3), x, y, r, r * 0.85, mat) }; }
function smokeTrail(src, t0, t, n, mat, spread = 1, rise = 14) { const out = []; for (let i = 0; i < n; i++) { const a = t - t0 - i * 0.12; if (a < 0 || a > 1.6) continue; const k = a / 1.6; out.push(puff(src[0] + Math.sin(i * 2.1 + a * 3) * 3 * spread + a * 6 * spread, src[1] - a * rise - k * 6, 1.5 + k * 4.5 * spread, mat)); } return out; }
function ringFx(x, y, r) { return { draw: px => { for (let a = 0; a < Math.PI * 2; a += 0.12) px.put(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45, a > Math.PI ? 0xffffff : 0xb8bccb, 'ring', 0); } }; }
function flashStar(x, y, s, cols = [0xffffff, 0xfff27a]) { return { draw: px => px.poly('st' + x, [[x - 2 * s, y], [x, y - 6 * s], [x + 2 * s, y], [x, y + 6 * s]], (X, Y) => Math.hypot(X - x, Y - y) < 2 * s ? cols[0] : cols[1], { noLine: true }) }; }
function arcFx(cx, cy, r, a0, a1, cols = [0xffffff, 0xffe27a, 0xffd040], w = 2) { return { draw: px => { const n = Math.ceil(Math.abs(a1 - a0) * r); for (let i = 0; i <= n; i++) { const a = lerpN(a0, a1, i / n); for (let k = 0; k < w; k++) px.put(cx + Math.cos(a) * (r + k), cy + Math.sin(a) * (r + k), i > n * 0.7 ? cols[0] : cols[Math.min(cols.length - 1, k + 1)], 'arc', 0); } } }; }
function stars(h, t) { return { draw: px => { for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; const x = h[0] + Math.cos(a) * 10, y = h[1] - 12 + Math.sin(a) * 3; px.put(x, y, 0xffe04a, 'stx'); px.put(x + 1, y, 0xffe04a, 'stx'); px.put(x, y - 1, 0xffffff, 'stx'); } } }; }
function ghostFx(x, y, t) { return { draw: px => { const w = Math.sin(t * 5) * 1.5, G = M('#ffffff', '#eef2ff', '#b8c4e8'); px.ell('gh', x + w, y, 5, 6, G); px.poly('gh', [[x - 5 + w, y], [x + 5 + w, y], [x + 4 + w, y + 9], [x + 2 + w, y + 7], [x + w, y + 9], [x - 2 + w, y + 7], [x - 4 + w, y + 9]], G); px.put(x + 2 + w, y - 1, 0x2a1610, 'gh'); px.put(x + 4 + w, y - 1, 0x2a1610, 'gh'); } }; }
function chainFx(hands, broken, t) { return { draw: px => { const G = M('#fff6b0', '#ffd040', '#b8860b'); const link = (a, b) => { const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 0; i < n; i++) px.ell('ch' + i + Math.round(a[0]), lerpN(a[0], b[0], i / n), lerpN(a[1], b[1], i / n) + Math.sin(t * 30 + i) * 0.3, i % 2 ? 1.6 : 1.1, i % 2 ? 1.1 : 1.6, G); };
  if (!broken) { link(hands[0], [hands[0][0] + 22, hands[0][1] + 6]); link(hands[1], [hands[1][0] - 22, hands[1][1] + 6]); } else for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 6 + broken * 30; px.ell('cb' + i, -2 + Math.cos(a) * r, -50 + Math.sin(a) * r * 0.8 + broken * broken * 20, 1.4, 1.8, G, { rot: a }); } } }; }
function fireFx(x, y, s, t, mat = MAT.pfire) { return { draw: px => { for (let i = 0; i < 5; i++) { const k = ((t * 4 + i / 5) % 1); px.ell('fire' + i, x + Math.sin(i * 2 + t * 9) * 2 * s, y - k * 12 * s, (3.5 - k * 2.5) * s, (4.5 - k * 3) * s, mat, { noLine: k > 0.6 }); } } }; }

// ---------- detailed face for portraits (rendered at high sc) ----------
function portraitFace(px, p, L, hv, t) {
  const F = L.face || {}, ink = 0x2a1610, P = v => hv(v), E = (g, v, rx, ry, m, o) => { const q = P(v); px.ell(g, q[0], q[1], rx, ry, m, Object.assign({ noLine: true }, o || {})); }, C = (g, a, b, r, m, o) => px.cap(g, P(a), P(b), r, m, Object.assign({ noLine: true }, o || {}));
  const flat = c => ({ hi: c, base: c, sh: c, dk: c });
  let eye = p.eye === 'base' ? (F.eyes || 'normal') : p.eye; const ang = eye === 'angry' || F.angryBrow; const brow = flat(F.brow || 0x3a2418);
  // cheek/blush + jaw shade
  if (F.blush !== false) E('pf', [6.8, 1.6], 1.6, 0.9, flat(0xf0937a));
  // brows
  C('pf', [3.2, ang ? -7.2 : -6.3], [7.6, ang ? -5.4 : -6.6], 0.62, brow);
  const eyeAt = (cx, s) => {
    if (eye === 'closed' || eye === 'tired' || eye === 'squeeze') { C('pf', [cx - 1.7 * s, -2.6], [cx, -3.2], 0.36, flat(ink)); C('pf', [cx, -3.2], [cx + 1.7 * s, -2.6], 0.36, flat(ink)); return; }
    if (eye === 'x') { C('pf', [cx - 1.3, -4.2], [cx + 1.3, -1.8], 0.38, flat(ink)); C('pf', [cx - 1.3, -1.8], [cx + 1.3, -4.2], 0.38, flat(ink)); return; }
    const wide = eye === 'wide' ? 1.3 : 1; E('pf', [cx, -3], 1.65 * s * wide, 1.35 * wide, flat(0xffffff));
    const gc = eye === 'glow' ? (F.glowCol || 0x3aff6a) : (F.eyeCol || 0x5a3418); E('pf', [cx + 0.45 * s, -2.9], 0.95 * s, 1.05, flat(gc)); E('pf', [cx + 0.5 * s, -2.9], 0.48 * s, 0.55, flat(eye === 'glow' ? 0xffffff : 0x140808)); E('pf', [cx + 0.1 * s, -3.4], 0.28, 0.28, flat(0xffffff));
    C('pf', [cx - 1.8 * s, -3.9], [cx + 1.8 * s, -4.1], 0.42, flat(ink)); if (ang) C('pf', [cx - 1.5 * s, -4.3], [cx + 1.6 * s, -3.4], 0.4, flat(ink)); };
  eyeAt(5.4, 1);
  // nose shadow + nostril
  C('pf', [8.3, -1], [9.8, 1.8], 0.35, flat(mix(L.skin.sh, 0x000000, 0.1))); E('pf', [9.4, 2.2], 0.4, 0.3, flat(mix(L.skin.dk, 0x000000, 0.2)));
  // mouth
  const m = p.mouth === 'base' ? (F.mouth || 'smile') : p.mouth;
  if (m === 'open' || m === 'shout') { const hh = m === 'shout' ? 2.1 : 1.35; E('pf', [7.2, 6.4 + hh * 0.4], 2.3, hh, flat(0x4a1010)); E('pf', [7.2, 6.4 + hh * 0.9], 1.5, hh * 0.45, flat(0xd04a5a)); C('pf', [5.6, 5.5], [8.8, 5.5], 0.45, flat(0xffffff)); if (F.goldTooth) E('pf', [7.6, 5.6], 0.5, 0.4, flat(0xffd84a)); }
  else if (m === 'grit') { E('pf', [7.2, 6.2], 2.4, 1, flat(0xffffff)); C('pf', [4.9, 6.2], [9.5, 6.2], 0.2, flat(0x9a8a8a)); for (let x = 5.6; x < 9.2; x += 1.1) C('pf', [x, 5.4], [x, 7], 0.15, flat(0x9a8a8a)); }
  else if (m === 'o' || m === 'blow') E('pf', [8, 6.6], 1.2, 1.3, flat(0x4a1010));
  else if (m === 'frown') { C('pf', [5.4, 7], [7.2, 6.2], 0.38, flat(0x7a3a2a)); C('pf', [7.2, 6.2], [9, 7], 0.38, flat(0x7a3a2a)); }
  else if (m === 'flat') C('pf', [5.4, 6.4], [9, 6.4], 0.38, flat(0x7a3a2a));
  else { C('pf', [5.2, 6.1], [7.2, 6.9], 0.38, flat(0x7a3a2a)); C('pf', [7.2, 6.9], [9.4, 5.8], 0.38, flat(0x7a3a2a)); C('pf', [6.2, 7.8], [8.2, 7.8], 0.3, flat(mix(L.skin.sh, 0, 0.05))); }
  if (F.stache) { C('pf', [4.6, 4.6], [7.4, 4.1], 0.95, flat(F.stache), { r2: 0.75 }); C('pf', [7.4, 4.1], [10.6, 4.6], 0.9, flat(F.stache), { r2: 0.5 }); }
  if (F.bigStache) { C('pf', [2.8, 5.6], [7, 4.2], 1.4, flat(F.bigStache)); C('pf', [7, 4.2], [11, 5], 1.3, flat(F.bigStache), { r2: 0.8 }); }
  if (F.beard) { const q = [[-1, 4], [4.5, 7.5], [6, 9.6], [9.5, 8.4], [10, 6.4], [8.6, 8], [5.5, 8.4], [3.5, 5.4], [0, 1]].map(P); px.poly('pf', q, (x, y) => ((Math.floor(x * 3) + Math.floor(y * 3)) % 3 ? F.beard : mix(F.beard, 0xffffff, 0.2)), { noLine: true }); }
  if (F.stubble) for (let x = 1; x <= 9; x += 0.9) for (let y = 7.6; y <= 9.4; y += 0.9) E('pf', [x, y + Math.sin(x) * 0.2], 0.18, 0.18, flat(0x7a5a48));
  if (F.glasses) { const ring = (cx, s) => { for (let a = 0; a < 6.283; a += 0.05) for (const r of [2.45, 2.75]) { const q = P([cx + Math.cos(a) * r * s * 1.05, -3 + Math.sin(a) * r * 0.82]); px.put(q[0], q[1], F.glasses, 'pg', 0); } }; ring(5.4, 1); C('pg', [2.9, -3.4], [-4.5, -3.6], 0.3, flat(F.glasses)); }
  if (F.mask) { px.order++; for (let y = -5.6; y <= -0.6; y += 1 / px.sc) for (let x = -2.6; x <= 9.6; x += 1 / px.sc) { const eyeH = Math.hypot((x - 5.4) / 1.7, (y + 3) / 1.3) < 1; if (eyeH) continue; const q = P([x, y]); px.put(q[0], q[1], (y < -4.8 ? F.mask.hi : F.mask.base) ?? F.mask, 'pmask', 0); } }
  if (F.bandana) { const q = [[0.5, 2.6], [11.4, 2.4], [10, 9.6], [5, 11.5], [1.5, 8]].map(P); px.poly('pf', q, (x, y) => (Math.floor(x * 2 + y * 2) % 5 ? F.bandana : 0xffffff), { noLine: true }); }
  if (F.scar) C('pf', [1.6, -6], [4.4, -0.6], 0.3, flat(0xc04a4a));
}

// ---------- detailed feathered wings (v2) ----------
function wings2(px, c, W, t, k = 0, dir = 1, scl = 1) { const fl = Math.sin(t * 5) * 0.12 + k; const X = q => [c[0] + (q[0] - c[0]) * dir, q[1]];
  for (const s of [0, 1]) { const g = 'wg' + s + dir, m = s ? W.m : (W.m2 || W.m), sz = (s ? 1.05 : 0.9) * scl; const rh = s ? (W.rachis || m.base) : m.sh;
    const sh = [c[0] - 2 + s * 2, c[1] - 2 - s * 1.5]; const a1 = -1.95 + fl * 0.7 - s * 0.15, a2 = a1 - 0.8 - fl * 0.45;
    const E = [sh[0] + Math.cos(a1) * 13 * sz, sh[1] + Math.sin(a1) * 13 * sz], Wr = [E[0] + Math.cos(a2) * 14 * sz, E[1] + Math.sin(a2) * 14 * sz];
    const fea = (b, a, L, r, ln) => { const tip = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L]; px.cap(g, X(b), X(tip), r, m, { r2: 0.9 }); if (ln) px.line(X(lerpPt(b, tip, 0.15)), X(lerpPt(b, tip, 0.6)), rh, g); };
    for (let i = 8; i >= 0; i--) fea(Wr, a2 + 0.55 - i * 0.2 - fl * 0.05 * i, (25 - Math.abs(i - 2) * 1.1) * sz, 2.8, i % 2);
    for (let j = 10; j >= 0; j--) { const u = j / 10, b = u < 0.45 ? lerpPt(sh, E, 0.25 + u * 1.6) : lerpPt(E, Wr, (u - 0.45) / 0.55); fea(b, Math.PI * 0.72 - u * 0.35 - fl * 0.2, (14 + u * 9) * sz, 2.9, j % 3 === 0); }
    for (let j = 0; j < 8; j++) { const u = j / 7, b = u < 0.45 ? lerpPt(sh, E, 0.2 + u * 1.7) : lerpPt(E, Wr, (u - 0.45) / 0.55 * 0.95); const a = Math.PI * 0.66 - u * 0.35; const tip = [b[0] + Math.cos(a) * 7 * sz, b[1] + Math.sin(a) * 7 * sz]; px.cap(g, X(b), X(tip), 3 * sz, m, { r2: 1.8 }); }
    px.cap(g, X(sh), X(E), 3.2 * sz, m, { r2: 2.6 }); px.cap(g, X(E), X(Wr), 2.6 * sz, m, { r2: 1.6 });
    if (W.zap && s) for (let i = 0; i < 3; i++) { const q = X(lerpPt(E, Wr, ((t * 2 + i / 3) % 1))); px.put(q[0], q[1] - 2.5, 0xe0b0ff, 'wz', 0); px.put(q[0] + dir, q[1] - 3.5, 0xffffff, 'wz', 0); } } }

// ---------- FRONT (3/4) renderer ----------
// p.fr: { x,y root offset, rot (around hip pivot), rf (rotate feet too), cr crouch, br breath, tw twist,
//         fL,fR feet, gF,gB fists, eF,eB elbows (optional), hx,hy,hr head offset/rot, iF/aF iB/aB hand items, mI/mA mouth item }
const FB = {
  strong: { shW: [14, 15], waist: 9, pec: [6.4, 4.6], abs: 1, arm: [5, 4.2], delt: 5.4, glove: 3.9, leg: [6.3, 4.8], legL: [14.5, 15.5], head: [7.4, 7.6], tri: 1, neck: 4.1, hipW: 11.5, trap: 1 },
  fat: { shW: [12.5, 13.5], waist: 12, pec: [6, 5.4], moob: 1, abs: 0, belly: [14, 11.5], arm: [4.8, 4.2], delt: 4.8, glove: 3.4, leg: [6, 4.8], legL: [12.5, 13.5], head: [8.2, 8.2], tri: 0, chub: 1, neck: 4.8, hipW: 12.5, hipY: 2 },
  slim: { shW: [11.5, 12.5], waist: 8, pec: [5.2, 3.8], abs: 1, faint: 1, arm: [3.9, 3.4], delt: 4.2, glove: 3.2, leg: [5.2, 4.2], legL: [15, 16], head: [7, 7.6], tri: 1, neck: 3.4, hipW: 9.5, trap: 0 },
};
function drawFront(px, p, L, t, fx = []) {
  const f = p.fr, SK = L.skin, bot = L.bot || {}, PM = bot.m || MAT.denim, br = f.br || 0, tw = f.tw || 0, cr = f.cr || 0, Q = L.fb || FB.strong;
  const ang = f.rot || 0, ca = Math.cos(ang), sa = Math.sin(ang), rx = f.x || 0, ry = f.y || 0, piv = [0, -31];
  const O = (x, y) => { const dx = x - piv[0], dy = y - piv[1]; return [piv[0] + dx * ca - dy * sa + rx, piv[1] + dx * sa + dy * ca + ry]; };
  const T = (x, y) => O(x, y + cr);
  const glove = L.gloves || SK, ln = SK.ln || SK.dk, ex = 1 + br * (Q.belly ? 0.05 : 0.035), sy = -br * 0.8, top = L.top && !L.top.noTorso ? L.top : null, TM = top ? matFn(top.m, T(0, -45)) : SK;
  for (const q of fx) if (q.layer === 'back') q.draw(px);
  if (L.cape) { const c0 = T(-2, -58); for (let i = 0; i < 5; i++) px.cap('capeF', c0, T(-16 + i * 3 + Math.sin(t * 4 + i) * 2, -8 + Math.abs(i - 2) * 2), 4, L.cape, { r2: 5 }); }
  if (L.wings) { wings2(px, T(-3 + tw * 2, -55), L.wings, t, p.wingK, 1, 1); wings2(px, T(5 + tw, -56), L.wings, t + 0.3, p.wingK, -1, 0.92); }
  // legs
  const fL = f.fL || [-12.5, 0], fR = f.fR || [14, 0]; const FT = q => f.rf ? O(q[0], q[1]) : [q[0] + rx, q[1] + ry];
  const hy0 = -31 + (Q.hipY || 0), hipL = T(-5, hy0), hipR = T(5, hy0), aL0 = FT(fL), aR0 = FT(fR);
  const [kL, aL] = ik2(hipL, [aL0[0], aL0[1] - 2], Q.legL[0], Q.legL[1], f.kbL || -1), [kR, aR] = ik2(hipR, [aR0[0], aR0[1] - 2], Q.legL[0], Q.legL[1], f.kbR || -1);
  const sh = L.shoes || { t: 'boot' }, shoe = sh.m || MAT.black, shorts = bot.t === 'shorts';
  for (const [hp, k, a, g, sd] of [[hipL, kL, aL, 'legL', -1], [hipR, kR, aR, 'legR', 1]]) {
    const tm = shorts ? SK : PM; px.cap(g, hp, k, Q.leg[0], tm, { r2: Q.leg[1] + 0.6 }); px.cap(g, k, a, Q.leg[1], tm, { r2: Q.leg[1] - 0.8 });
    if (shorts) px.cap(g + 's', hp, lerpPt(hp, k, 0.75), Q.leg[0] + 0.6, matFn(PM, hp), { r2: Q.leg[0] - 0.2 }); else px.line(lerpPt(hp, k, 0.3), lerpPt(hp, k, 0.8), PM.sh, g);
    if (sh.t === 'flip') { px.ell(g + 'b', a[0] + sd * 1.2, a[1] + 1.4, 5, 2.2, SK); px.ell(g + 'sole', a[0] + sd * 1.2, a[1] + 2.8, 5.4, 1.2, shoe || MAT.blue); px.line([a[0] + sd * 1.2, a[1] + 0.4], [a[0] + sd * 2.5, a[1] + 2], 0x2a2a4a, g + 'b'); }
    else px.ell(g + 'b', a[0] + sd * 1.2, a[1] + 1, 5, 3.2, shoe, { rot: f.rf ? ang : 0 }); }
  const pv = T(0, hy0); px.ell('pelvis', pv[0], pv[1], Q.hipW, 5.5, shorts ? matFn(PM, pv) : PM, { rot: ang });
  if (shorts && bot.cord !== false) { const d1 = T(2, hy0 - 3); px.line(d1, [d1[0] - 0.5, d1[1] + 5], 0xffffff, 'pelvis'); px.line([d1[0] + 1.5, d1[1]], [d1[0] + 2.5, d1[1] + 4], 0xffffff, 'pelvis'); }
  if (bot.belt) { px.cap('belt', T(-Q.hipW + 0.5, hy0 - 3.5), T(Q.hipW - 0.5, hy0 - 3.5), 1.7, bot.belt); const b = T(1 + tw, hy0 - 3.5); px.ell('bk', b[0], b[1], 2, 1.7, MAT.goldS); }
  // torso
  const sL = -Q.shW[0] * ex + tw * 3, sR = Q.shW[1] * ex + tw * 1.5, W = Q.waist;
  px.poly('torso', [T(-W, -35), T(W, -35), T(W + 2, -42), T(sR, -55 + sy), T(sR - 4, -60 + sy), T(-Q.shW[0] + 4 + tw, -60 + sy), T(sL, -55 + sy), T(-W - 1.5 + tw, -42)], TM);
  if (!top || top.t === 'open') { for (const sx of [-1, 1]) { const c = T(sx * 5.4 + 0.6 + tw * (sx < 0 ? 2 : 1), (Q.moob ? -50.5 : -52.5) + sy); px.ell('pec' + sx, c[0], c[1], (Q.pec[0] - (sx < 0 ? tw * 0.8 : 0)) * ex, Q.pec[1], SK, { rot: ang }); } }
  if (Q.trap) px.poly('trap', [T(-10 + tw, -59 + sy), T(-3, -64 + sy), T(4, -64 + sy), T(11, -59 + sy)], TM);
  const nk = T(0.8 + tw, -62 + sy), nk2 = T(1.2 + tw + (f.hx || 0) * 0.5, -67 + (f.hy || 0) * 0.5); px.cap('neck', nk, nk2, Q.neck, SK);
  const cx = 0.6 + tw * 1.5, LN = (a, b) => px.line(T(...a), T(...b), ln, 'torso');
  if (!top) { if (Q.abs) { LN([cx, -57 + sy], [0.6, -36]); for (const sx of [-1, 1]) { LN([cx + sx * 0.6, -48.2 + sy], [cx + sx * (Q.pec[0] + 2.6), -48.6 + sy]); if (!Q.faint) for (let r = 0; r < 3; r++) LN([0.6 + sx * 0.6, -45 + r * 3.2], [0.6 + sx * 4, -45 + r * 3.2]); else LN([0.6 + sx * 0.6, -42], [0.6 + sx * 3, -42]); LN([sx * 7.5, -46], [sx * 6, -37]); } }
    else if (Q.moob) for (const sx of [-1, 1]) { const q = T(sx * 5 + 1 + tw, -47.5 + sy); px.line([q[0] - 3, q[1]], [q[0] + 3, q[1] + 0.4], ln, 'pec' + sx); const n = T(sx * 5.5 + 1.2 + tw, -50 + sy); px.put(n[0], n[1], 0xb8685a, 'pec' + sx, 0); }
    const h = T(-7 + tw * 2, (Q.moob ? -53 : -55) + sy); px.put(h[0], h[1], SK.hi, 'pec-1', 0); px.put(h[0] + 1, h[1] - 1, SK.hi, 'pec-1', 0); }
  if (Q.belly) { const bm = top && top.t !== 'open' ? TM : SK, bc = T(1.5 + tw, -40.5 + (f.bellyY || 0)), bb = 1 + br * 0.06; px.ell('belly', bc[0], bc[1], Q.belly[0] * bb, Q.belly[1] * bb, bm, { rot: ang }); if (bm === SK) { const nv = T(2 + tw, -37 + (f.bellyY || 0)); px.put(nv[0], nv[1], 0x93573a, 'belly', 0); px.put(nv[0], nv[1] + 1, 0x7a4a30, 'belly', 0); } }
  if (top && top.t === 'tactical') { const pk = (x, y) => { const c = T(x, y); px.ell('pouch', c[0], c[1], 2.6, 2.2, MAT.black); }; pk(-5, -44); pk(2, -44); pk(7, -44); px.cap('strap', T(-9, -60), T(9, -38), 1.3, M('#5a5a60', '#2a2a30', '#141418')); px.cap('strap', T(10, -60), T(-6, -37), 1.1, M('#5a5a60', '#2a2a30', '#141418')); }
  if (top && (top.t === 'tank' || top.t === 'dirty')) { px.cap('neckline', T(-4, -61), T(5, -61), 1, SK); }
  if (L.bandoF) { for (const [a, b] of [[[-10, -60], [9, -36]], [[10, -60], [-8, -36]]].slice(0, L.bandoF)) { px.cap('band' + a[0], T(...a), T(...b), 1.8, MAT.leather); for (let i = 1; i < 8; i++) { const q = lerpPt(T(...a), T(...b), i / 8); px.put(q[0], q[1] - 1, 0xffd040, 'band' + a[0], 0); } } }
  if (L.poncho) { const PM2 = L.poncho; px.poly('poncho', [T(-15, -60), T(16, -60), T(19, -40), T(9, -34), T(1, -40), T(-8, -34), T(-18, -40)], (x, y) => { const b = Math.floor((y + 80) / 3) % 4; return [PM2[0], PM2[1], PM2[2], PM2[3] || PM2[1]][b]; }, {}); for (let x = -16; x <= 18; x += 3) { const q = T(x, -36 - Math.abs(x - 1) * 0.25); px.put(q[0], q[1] + 2, PM2[0], 'poncho', 0); } }
  if (L.scarf) { px.poly('scarf', [T(-6, -63), T(7, -63), T(5, -58), T(1, -54), T(-4, -58)], L.scarf); }
  if (L.extraTorso) L.extraTorso(px, T, f, tw);
  if (L.necklace) { for (let a = 0.3; a < 2.85; a += 0.12) { const q = T(1 + Math.cos(a) * 6, -62 + Math.sin(a) * 7); px.put(q[0], q[1], 0xe8e8f0, 'neck2', 0); } }
  if (top && (top.t === 'gi' || top.t === 'open' || top.t === 'jacket' || top.t === 'suit')) { const vm = top.t === 'suit' ? (top.m2 || MAT.white) : SK; px.poly('vneck', [T(-4 + tw, -61 + sy), T(6 + tw, -61 + sy), T(1.2 + tw, top.t === 'gi' ? -44 : -48)], vm); if (top.t === 'suit' && top.tie) px.poly('tie', [T(0.4 + tw, -59), T(2 + tw, -59), T(2.6 + tw, -47), T(1.2 + tw, -45), T(-0.2 + tw, -47)], top.tie); if (top.t === 'gi' && L.belt2) px.cap('belt2', T(-W, -37), T(W, -37), 1.8, L.belt2); }
  if (top && top.logo !== undefined && top.logo !== null) { const c = T(-4 + tw, -53); px.ell('logo', c[0], c[1], 2.4, 2, { hi: top.logo, base: top.logo, sh: top.logo, dk: top.logo }); }
  // arms
  const shL = T(sL, -56 + sy), shR = T(sR, -56 + sy), gB = T(...(f.gB || [-4, -59])), gF = T(...(f.gF || [13, -63]));
  const reach = (shp, g) => { const dx = g[0] - shp[0], dy = g[1] - shp[1], d = Math.hypot(dx, dy); return d > 23 ? [shp[0] + dx / d * 23, shp[1] + dy / d * 23] : g; };
  const gB2 = reach(shL, gB), gF2 = reach(shR, gF); gB[0] = gB2[0]; gB[1] = gB2[1]; gF[0] = gF2[0]; gF[1] = gF2[1];
  const elb = (shp, g, e, b) => e ? T(...e) : ik2(shp, g, 12, 11.5, b)[0];
  const eL = elb(shL, gB, f.eB, f.bB || 1), eR = elb(shR, gF, f.eF, f.bF || 1);
  const UM = top && top.sleeve ? top.m : SK, FM = top && top.sleeve === 'long' ? top.m : SK;
  const arm = (shp, e, h, g) => { px.ell(g, shp[0], shp[1] + 0.5, Q.delt, Q.delt - 0.2, UM); px.cap(g, shp, lerpPt(shp, e, 0.85), Q.arm[0], UM, { r2: Q.arm[0] - 0.8 }); px.cap(g, e, h, Q.arm[1], FM, { r2: Q.arm[1] - 0.6 }); px.ell(g + 'f', h[0], h[1], Q.glove, Q.glove - 0.2, glove); };
  const items = (back) => { const io = { flash: f.flash || 0, gold: L.goldGun, glow: f.iGlow, fy: 1 }; if (back) { if (f.iB) ITEMS[f.iB](px, gB, f.aB || 0, { flash: f.flashB || 0, gold: L.goldGun, fy: 1 }); } else if (f.iF) ITEMS[f.iF](px, gF, f.aF || 0, io); };
  if (!f.crossB) { arm(shL, eL, gB, 'armL'); items(1); }
  // head (3/4 view)
  const hr = ang + (f.hr || 0), ch = Math.cos(hr), sh_ = Math.sin(hr); const H = T(2.5 + tw + (f.hx || 0), -72 + sy * 0.5 + (f.hy || 0)); const hv = v => [H[0] + v[0] * ch - v[1] * sh_, H[1] + v[0] * sh_ + v[1] * ch];
  const HR = Q.head;
  if (L.hair && L.hair.t === 'long') { const m = L.hair.m; px.cap('hairLB', hv([-6, -2]), hv([-7.5, 12 + Math.sin(t * 3)]), 5, m, { r2: 4 }); px.cap('hairLB', hv([5, -2]), hv([7, 11 + Math.sin(t * 3 + 1)]), 3.6, m, { r2: 2.6 }); }
  if (L.hair && L.hair.t === 'bun') { const b = hv([-1, -13]); px.ell('bun', b[0], b[1], 5, 4.4, L.hair.m); for (let i = 0; i < 6; i++) { const q = hv([-4 + i * 1.6, -14.5 + Math.sin(i) * 1.2]); px.put(q[0], q[1], L.hair.m.hi, 'bun', 0); } }
  if (L.hood) { const c = hv([-0.5, -1]); px.ell('hoodB', c[0], c[1], HR[0] + 3, HR[1] + 3, L.hood, { rot: hr }); }
  { const e = hv([-HR[0] + 0.6, 0.5]); px.ell('ear', e[0], e[1], 1.9, 2.8, SK, { rot: hr }); const c0 = hv([0, -1.3]); px.ell('head', c0[0], c0[1], HR[0], HR[1], SK, { rot: hr });
    if (Q.tri) px.poly('head', [[-7, -1], [6.6, -2.4], [7.4, 2.5], [4.6, 7.4], [1.6, 8.8], [-1.8, 7.6], [-6, 3.5]].map(hv), SK);
    else { const j = hv([1, 3]); px.ell('head', j[0], j[1], HR[0] - 0.4, HR[1] - 2, SK, { rot: hr }); if (Q.chub) { const c2 = hv([1.5, 7.2]); px.ell('chin2', c2[0], c2[1], 5, 2.2, SK, { rot: hr }); } } }
  const hm = (L.hair && L.hair.m) || MAT.hairBk, ht = (L.hair && L.hair.t) || 'buzz'; px.order++;
  if (ht !== 'bald') for (let y = -12; y <= 4; y += 1 / px.sc) for (let x = -10; x <= 10; x += 1 / px.sc) { let ins = false, col;
    if (ht === 'curly' || ht === 'messy' || ht === 'long' || ht === 'bun') { const a = Math.atan2(y + 2, x), bump = Math.sin(a * 9 + 1) * 1.1 + Math.sin(a * 4) * 0.5; ins = (x / (HR[0] + 1.6 + bump)) ** 2 + ((y + 3) / (HR[1] + 1.2 + bump)) ** 2 <= 1; const lim = x < -HR[0] + 1.2 ? 4 : x > HR[0] - 2 ? -3 : -4.6 + Math.sin(x * 2.1) * 0.9; if (y > lim) ins = false; col = ((Math.floor(x * 1.5) * 3 + Math.floor(y * 1.5) * 5) % 7 === 0) ? hm.hi : ((Math.floor(x * 2) + Math.floor(y)) % 3 ? hm.base : hm.sh); }
    else { ins = (x / (HR[0] + 0.4)) ** 2 + ((y + 2) / (HR[1] + 1)) ** 2 <= 1; const lim = x < -HR[0] + 2.4 ? 1 : x > HR[0] - 2.4 ? -3.5 : -4.3 + Math.sin(x * 1.7) * 0.4; if (y > lim) ins = false; col = y < -7.5 && x < 1 ? hm.hi : ((Math.floor(x * 2) + Math.floor(y * 2)) % 4 ? hm.base : hm.sh); }
    if (!ins) continue; const q = hv([x, y]); px.put(q[0], q[1], col, 'hair'); }
  const F = L.face || {}, ink = 0x241210, Fp = (v, c) => { const q = hv(v); px.put(q[0], q[1], c, 'face', 0); };
  const eye = p.eye === 'base' ? (F.eyes || 'normal') : p.eye, ang2 = eye === 'angry' || F.angryBrow;
  for (const ex0 of [0.2, 4.6]) { for (let i = 0; i <= 2; i++) Fp([ex0 + i - 0.5, (ang2 ? -4.6 + (ex0 > 2 ? i * 0.35 : -i * 0.35 + 0.7) : -4.2)], F.brow || 0x1a1014);
    if (eye === 'closed' || eye === 'squeeze' || eye === 'tired') { Fp([ex0, -1.6], ink); Fp([ex0 + 1, -1.6 - (eye === 'squeeze' ? 0.6 : 0.4)], ink); Fp([ex0 + 2, -1.6], ink); }
    else if (eye === 'x') { Fp([ex0, -3], ink); Fp([ex0 + 2, -3], ink); Fp([ex0 + 1, -2], ink); Fp([ex0, -1], ink); Fp([ex0 + 2, -1], ink); }
    else if (eye === 'hurt') { Fp([ex0, -3], ink); Fp([ex0 + 1, -2.3], ink); Fp([ex0 + 2, -1.6], ink); }
    else { Fp([ex0, -2.2], 0xffffff); Fp([ex0 + 1, -2.2], eye === 'glow' ? 0xffffff : ink); Fp([ex0 + 1, -1.2], eye === 'glow' ? 0xd8a0ff : ink); Fp([ex0 + 2, -2.2], 0xffffff); if (eye === 'wide') { Fp([ex0, -1.2], 0xffffff); Fp([ex0 + 2, -1.2], 0xffffff); } Fp([ex0, -3], ink); Fp([ex0 + 1, -3], ink); Fp([ex0 + 2, -3], ink); } }
  if (F.glasses) { for (const ex0 of [0.2, 4.6]) { for (let i = -1; i <= 3; i++) { Fp([ex0 + i - 0.5, -4], F.glasses); Fp([ex0 + i - 0.5, -0.4], F.glasses); } Fp([ex0 - 1.5, -2.2], F.glasses); Fp([ex0 + 2.5, -2.2], F.glasses); } }
  Fp([4, 0.2], SK.sh); Fp([4.4, 1.2], SK.dk); Fp([3.4, 1.4], SK.sh); if (Q.chub && F.blush !== false) { Fp([6.5, 2], 0xf0937a); Fp([-1.5, 2], 0xf0937a); }
  const mo = p.mouth === 'base' ? (F.mouth || 'flat') : p.mouth; if (mo === 'grit') { for (let x = 1.5; x <= 5; x++) Fp([x, 4], 0xffffff); Fp([1, 4], ink); Fp([5.5, 4], ink); } else if (mo === 'shout' || mo === 'open') { for (let x = 1.6; x <= 4.6; x++) { Fp([x, 3.8], 0x4a1010); Fp([x, 4.8], mo === 'shout' ? 0x4a1010 : 0xc04050); if (mo === 'shout') Fp([x, 5.8], 0xc04050); } Fp([2, 3.6], 0xffffff); Fp([3, 3.6], F.goldTooth ? 0xffd84a : 0xffffff); } else if (mo === 'smile') { Fp([1.4, 3.8], ink); Fp([2.4, 4.4], ink); Fp([3.4, 4.4], ink); Fp([4.4, 3.8], ink); } else if (mo === 'o' || mo === 'blow') { Fp([3, 4], 0x4a1010); Fp([3, 5], 0x4a1010); } else { for (let x = 1.6; x <= 4.4; x++) Fp([x, 4.2], 0x7a3a2a); }
  if (F.stache) { for (let x = 0.6; x <= 5.6; x += 0.5) Fp([x, 2.9 + (x < 1.2 || x > 5 ? 0.6 : 0)], F.stache); }
  if (F.beard) { const op = mo === 'shout' || mo === 'open'; for (let y = 3; y <= 10.5; y += 0.5) for (let x = -3.6 + (y - 3) * 0.32; x <= 8.2 - (y - 3) * 0.36; x += 0.5) { if (op && x > 1.2 && x < 5 && y > 3.4 && y < 6.2) continue; if (!op && x > 1.4 && x < 4.8 && y > 3.6 && y < 4.6) continue; Fp([x, y], ((Math.floor(x * 2) + Math.floor(y * 2)) % 3) ? F.beard : mix(F.beard, 0xffffff, 0.35)); } }
  if (F.bigStache) { for (let x = -0.4; x <= 6.6; x += 0.5) for (let y = 2.4; y <= 3.4 + (x < 0.6 || x > 5.6 ? 1.6 : 0); y += 0.5) Fp([x, y], F.bigStache); }
  if (F.stubble) for (let x = -3; x <= 6; x += 1.5) for (const y of [5.6, 7]) Fp([x + (y > 6 ? 0.7 : 0), y], SK.dk);
  if (L.hood) { px.order++; for (let y = -13; y <= 6; y += 1 / px.sc) for (let x = -12; x <= 12; x += 1 / px.sc) { const d = (x / (HR[0] + 2.8)) ** 2 + ((y + 1) / (HR[1] + 2.8)) ** 2; if (d > 1) continue; const inner = ((x - 1.5) / (HR[0] - 0.6)) ** 2 + ((y + 0.5) / (HR[1] - 1)) ** 2 < 1 && y > -6; if (inner) continue; const q = hv([x, y]); px.put(q[0], q[1], toneOf(L.hood, x / 12, y / 13), 'hoodF'); } }
  if (L.halo) { for (let a = 0; a < 6.28; a += 0.08) { const q = hv([Math.cos(a) * 7, -13 + Math.sin(a) * 1.8]); px.put(q[0], q[1], a < 3.14 ? 0xff6a4a : 0xff2a2a, 'halo', 0); } }
  if (F.mask) for (let y = -4; y <= -0.5; y += 0.5) for (let x = -1.8; x <= 7.6; x += 0.5) { if ((Math.abs(x - 1.2) < 1.3 || Math.abs(x - 5.6) < 1.3) && y > -3.2 && y < -1.2) continue; Fp([x, y], F.mask.base !== undefined ? F.mask.base : F.mask); }
  if (f.mI) ITEMS[f.mI](px, hv([4.6, 4.2]), (f.mA !== undefined ? f.mA : 0.35) + hr, { glow: f.iGlow });
  if (L.hat) L.hat(px, v => hv([v[0] * 0.8, v[1]]), hr);
  if (L.hatF) { const ST = L.hatF === 'sombrero' ? M('#f0d8a0', '#c8a060', '#8a6a34', '#5a4420') : M('#c8a070', '#8a6a3a', '#5a4220', '#3a2a14'); px.order++; const c = hv([2.4, -8.5]); if (L.hatF === 'sombrero') { px.ell('sbb', c[0], c[1] + 2.5, 19, 3.4, ST, { rot: hr }); px.ell('sbc', c[0], c[1] - 3.5, 7.6, 7, ST, { rot: hr }); px.cap('sbd', hv([-4.8, -7.6]), hv([9.6, -7.6]), 1.2, MAT.red); for (let x = -15; x <= 19; x += 4) { const q = hv([x, -6.4]); px.put(q[0], q[1], 0xffd040, 'sbb', 0); } } else { px.ell('cwb', c[0], c[1] + 2, 14, 2.6, ST, { rot: hr }); px.ell('cwc', c[0], c[1] - 2.5, 7.6, 5, ST, { rot: hr }); px.cap('cwbd', hv([-5, -8]), hv([9.8, -8]), 0.9, MAT.black); } }
  if (f.crossB) { arm(shL, eL, gB, 'armL'); items(1); } arm(shR, eR, gF, 'armR'); items(0); if (f.crossTop) arm(shL, eL, gB, 'armL2');
  for (const q of fx) if (q.layer !== 'back') q.draw(px);
}
// shared helpers to author front-style characters
function frontKit(D, GU) { const B = o => P(Object.assign({}, D.stance, o));
  const FP = (fr, o = {}) => { const p = B(o); p.fr = Object.assign({}, GU, fr); if (fr.y < -3 && !fr.rf && !fr.fL) { p.fr.fL = [-8, 3]; p.fr.fR = [10, 1]; } if (o.wingK !== undefined) p.wingK = o.wingK; return p; };
  const FK = (keys, t, loop) => { const Tt = keys[keys.length - 1][0]; if (loop) t = ((t % Tt) + Tt) % Tt; else t = Math.min(t, Tt); let a = keys[0], b = keys[keys.length - 1]; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; } const k = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 1; const A0 = Object.assign({}, GU, a[1]), B0 = Object.assign({}, GU, b[1]); const o = {};
    for (const key of new Set([...Object.keys(A0), ...Object.keys(B0)])) { const x = A0[key], y = B0[key]; if (Array.isArray(x) || Array.isArray(y)) { const xa = x || y, ya = y || x; o[key] = xa.map((v, i) => lerpN(v, ya[i], k)); } else if (typeof x === 'number' || typeof y === 'number') o[key] = lerpN(x || 0, y || 0, k); else o[key] = k < 0.5 ? x : y; } return o; };
  const pose = (fr, face) => { const o = Object.assign({}, face || {}); for (const k of ['eye', 'mouth', 'wingK']) if (fr[k] !== undefined) o[k] = fr[k]; return FP(fr, o); };
  const DOWN = (o = {}) => Object.assign({ rf: 1, rot: -1.57, x: 2, y: 26, gF: [10, -50], gB: [-4, -48], eF: [16, -42], eB: [-12, -42], fL: [-6, 0], fR: [7, 0], iF: null, iB: null, mI: null }, o);
  // generic reaction anims shared by every front character
  const gen = { hurt: A(0.36, 14, t => { const k = Math.sin(Math.min(1, t / 0.36) * Math.PI); return [FP({ rot: -0.18 * k, x: -3 * k, hr: -0.25 * k, gF: [8, -54], gB: [-10, -52], eF: [16, -44], eB: [-16, -42] }, { eye: 'hurt', mouth: 'open' }), t < 0.18 ? [flashStar(8, -66, 1.4, [0xffffff, 0xff6a6a])] : []]; }),
    knock: A(0.5, 12, t => { const s = Math.sin(t / 0.5 * Math.PI * 2); const p = FP({ rf: 1, rot: -0.9, y: -8, gF: [16 + s * 4, -86], gB: [-14 - s * 4, -82], eF: null, eB: null, fL: [-8, -6 + s * 3], fR: [12, -10 - s * 3], hr: -0.2, mI: null }, { eye: 'wide', mouth: 'open' }); p.wingK = -0.4 + s * 0.3; return [p, []]; }, 1),
    down: A(1.2, 8, t => { const p = FP(DOWN(), { eye: 'closed', mouth: 'open' }); p.wingK = -0.8; return [p, [stars([-36, -6], t)]]; }, 1),
    getUp: A(0.7, 12, t => [pose(FK([[0, DOWN()], [0.35, { rf: 0, rot: 0.1, cr: 14, gF: [16, -24], gB: [4, -20], eF: null, eB: null, fL: [-10, 0], fR: [12, 0], iF: null, iB: null, mI: null }], [0.7, {}]], t), { eye: 'squeeze', mouth: 'grit' }), []]),
    dead: A(2.4, 10, t => { const p = FP(DOWN(), { eye: 'x', mouth: 'open' }); p.wingK = -0.8; return [p, [ghostFx(-30, -24 - Math.min(1, t / 2.4) * 34, t)]]; }),
    pickup: A(0.6, 12, t => { const k = Math.sin(Math.min(1, t / 0.6) * Math.PI); return [FP({ cr: 12 * k, rot: 0.25 * k, gF: [lerpN(13, 22, k), lerpN(-63, -6, k)], eF: k > 0.3 ? null : GU.eF, fR: [16, 0] }, { eye: 'normal', mouth: 'smile' }), []]; }),
    revive: A(0.8, 12, t => { const s = Math.abs(Math.sin(t / 0.8 * Math.PI * 2)); return [FP({ cr: 13, rot: 0.2, gF: [24 + s * 2, -22], gB: [20 + s * 2, -20], eF: null, eB: null, crossTop: 1, fL: [-14, 0], fR: [16, 0], iF: null, iB: null }, { eye: 'squeeze', mouth: 'grit' }), []]; }, 1),
    grabbed: A(0.4, 12, t => { const s = Math.sin(t / 0.4 * Math.PI * 2); return [FP({ y: -6, fL: [-8 + s * 5, 2], fR: [10 - s * 5, 0], gF: [14 + s * 3, -72], gB: [-12 - s * 3, -70], eF: null, eB: null }, { eye: 'hurt', mouth: 'open' }), []]; }, 1),
    chains: A(1.6, 12, t => { if (t < 0.9) { const j = Math.sin(t * 70) * 0.8; return [FP({ x: j, cr: 4, gF: [26, -40], gB: [-22, -40], eF: null, eB: null, iF: null, iB: null }, { eye: 'glow', mouth: 'grit' }), [chainFx([[26, -40], [-22, -40]], 0, t)]]; } const k = ease(Math.min(1, (t - 0.9) / 0.3)); const p = FP({ y: -4 * k, gF: [18, -94 * k - 40 * (1 - k)], gB: [-14, -92 * k - 40 * (1 - k)], eF: [22, -76], eB: [-20, -74], iF: null, iB: null }, { eye: 'glow', mouth: 'shout' }); p.wingK = 0.9 * k; return [p, [chainFx([[26, -40], [-22, -40]], k, t)]]; }),
  };
  return { B, FP, FK, pose, DOWN, gen };
}

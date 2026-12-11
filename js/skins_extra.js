// ===== Extra skins: Aura praia (biquíni) e Xixo cadeirante =====
(() => { const BK = M('#d890ff', '#9a3ad8', '#6a1aa8', '#3a0a6a');
  const bikini = (px, T) => { for (const sx of [-1, 1]) { const c = T(sx < 0 ? -4.2 : 5.6, -50.5); px.ell('bik' + sx, c[0], c[1], 4.4, 3.4, BK); } px.cap('bikS', T(-4.2, -50), T(5.6, -50), 0.6, BK); px.cap('bikN1', T(-4.6, -52.5), T(-1, -61), 0.5, BK); px.cap('bikN2', T(6, -52.5), T(2.6, -61), 0.5, BK); px.cap('bikB', T(-11, -51), T(-7.6, -50.5), 0.6, BK); px.cap('bikB2', T(9, -50.5), T(12.5, -51), 0.6, BK); };
  const A = CHARS.aura; if (A && A.skins[1]) A.skins[1][1] = Object.assign({}, A.skins[1][1], { top: null, extraTorso: bikini, bot: { t: 'shorts', m: BK, cord: false } });
  const X = CHARS.xixo; if (X) X.skins.push(['Cadeirante', Object.assign({}, X.skins[0][1], { wheel: 1 })]); })();
const _drawFront0 = drawFront;
drawFront = function (px, p, L, t, fx = []) { if (!L.wheel) return _drawFront0(px, p, L, t, fx);
  const f0 = p.fr, f = Object.assign({}, f0), rx = f.x || 0; f.y = (f0.y || 0) * 0.3 + 11; f.rot = (f0.rot || 0) * 0.25; f.fL = [15, -5]; f.fR = [19, -5]; f.kbL = -1; f.kbR = -1; p.fr = f;
  const MET = M('#e8ecf4', '#a8b0bc', '#6a7280', '#3a4048'), TIRE = { hi: 0x3a3a42, base: 0x22222a, sh: 0x141418, dk: 0x0a0a0c }, SEAT = M('#5a6ad8', '#2a3aa8', '#1a2470', '#0e1440');
  const ring = (cx, cy, r, w, col, g) => { for (let a = 0; a < 6.283; a += 0.5 / r) for (let k = 0; k < w; k++) px.put(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k), col, g, 0); };
  const ang = t * 5;
  const back = { layer: 'back', draw: px => { const cx = -6 + rx, cy = -15; ring(cx + 3, cy, 15, 2, 0x16161c, 'wheelB'); px.cap('backrest', [cx - 6, -50], [cx - 2, -20], 1.6, MET); px.poly('backpad', [[cx - 8, -46], [cx - 3, -46], [cx - 1, -24], [cx - 6, -24]], SEAT); } };
  const front = { draw: px => { const cx = -6 + rx, cy = -15;
    ring(cx, cy, 15, 3, 0x1a1a20, 'wheel'); ring(cx, cy, 12, 1, 0xc8ccd8, 'wheel'); for (let i = 0; i < 6; i++) { const a = ang + i * 1.047; px.line([cx, cy], [cx + Math.cos(a) * 11, cy + Math.sin(a) * 11], 0xa8b0bc, 'wheel'); } px.ell('hub', cx, cy, 2, 2, MET);
    px.cap('seat', [cx - 6, -24], [cx + 14, -24], 2, SEAT); px.cap('frame', [cx + 14, -24], [cx + 16, -6], 1.2, MET); px.cap('frame2', [cx - 2, -22], [cx + 16, -8], 0.9, MET); px.cap('arm', [cx - 4, -34], [cx + 10, -34], 1, MET); px.cap('arm2', [cx + 10, -34], [cx + 10, -24], 0.9, MET);
    px.cap('foot', [cx + 13, -3], [cx + 20, -3], 1, MET); ring(cx + 17, -2.5, 2.6, 2, 0x1a1a20, 'caster'); } };
  _drawFront0(px, p, L, t, [back].concat(fx, [front])); p.fr = f0; };

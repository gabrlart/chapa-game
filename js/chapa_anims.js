// ===== CHAPA anims (ported from the approved sprite) =====
const CSTAND = { hip: [0, -27], chest: [1, -47], head: [3, -59], hF: [9, -28], hB: [-7, -30], fF: [5, 0], fB: [-4, 0], belly: 1, headRot: 0, eye: 'closed', mouth: 'smile', cig: 'mouth', gun: 'handF', gunA: 1.25, flash: 0 };
function CP(o) { return Object.assign({}, CSTAND, o); }
function convC(p) { const q = Object.assign({}, p); q.iF = p.gun === 'handF' || p.gun === 'both' ? 'pistol' : (p.joint === 'hand' ? 'joint' : null); q.aF = p.joint === 'hand' && p.gun !== 'handF' ? -0.6 : p.gunA; q.iB = p.gun === 'both' || p.gun === 'handB' ? 'pistol' : null; q.aB = p.gunA2 || p.gunA; q.mItem = p.cig === 'mouth' ? 'cig' : p.joint === 'mouth' ? 'joint' : null; q.hItem = p.cig === 'handB' ? 'cig' : null; q.iGlow = p.cigGlow; q.holster = p.gun === 'shorts' ? 'pistol' : null; return q; }
// ---------------- animations ----------------
// each: { dur, loop, fps, f(t) -> [pose, fx[]] }
const CH_RAW = {
  idle: { dur: 1.2, loop: 1, fps: 10, f: t => { const s = Math.sin(t / 1.2 * Math.PI * 2); const p = CP({ belly: 1 + s * 0.03 }); moveUp(p, 0, s * 0.6); p.head = [p.head[0] + s * 0.3, p.head[1] + s * 0.4]; p.hF = [9 + s * 0.5, -28 + s]; p.hB = [-7 - s * 0.4, -30 + s * 0.8]; return [p, smokeTrail(cigTip(p), 0, t % 1.2 + 0.4, 3, MAT.smoke, 0.5, 10)]; } },
  idleLong: { dur: 10, loop: 1, fps: 12, f: t => idleLongF(t) },
  walk: { dur: 1.0, loop: 1, fps: 10, f: t => { const ph = t / 1.0 * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph); const p = CP({}); p.fF = [5 + s * 7, -Math.max(0, c) * 3]; p.fB = [-4 - s * 7, -Math.max(0, -c) * 3]; moveUp(p, 0, -Math.abs(c) * 1.2 + 0.6); p.hF = [9 - s * 3, -28]; p.hB = [-7 + s * 4, -30]; p.belly = 1 + Math.abs(c) * 0.03; p.headRot = s * 0.04; return [p, []]; } },
  run: { dur: 0.56, loop: 1, fps: 14, f: t => { const ph = t / 0.56 * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph); const p = CP({ eye: 'closed', mouth: 'open', gunA: 0.6 }); p.fF = [6 + s * 12, -Math.max(0, c) * 7]; p.fB = [-5 - s * 12, -Math.max(0, -c) * 7]; moveUp(p, 0, -Math.abs(c) * 3 + 1); p.chest = [p.chest[0] + 4, p.chest[1] + 1]; p.head = [p.head[0] + 6, p.head[1] + 2]; p.hF = [12 - s * 9, -34 + c * 3]; p.hB = [-4 + s * 9, -36 - c * 3]; p.belly = 1 + Math.abs(s) * 0.07; return [p, smokeTrail([p.head[0] + 13, p.head[1] + 6], 0, (t % 0.56) + 0.3, 3, MAT.smoke, 1.2, 4)]; } },
  shot1: { dur: 0.34, loop: 0, fps: 15, f: t => { const k = Math.min(1, t / 0.07), r = t > 0.08 && t < 0.18 ? 1 : 0; const p = CP({ eye: 'angry', mouth: 'grit', gunA: lerpN(1.2, 0, k) }); p.hF = [lerpN(9, 21 - r * 2, k), lerpN(-28, -45, k)]; p.chest = [p.chest[0] - r, p.chest[1]]; p.head = [p.head[0] - r * 1.5, p.head[1]]; p.flash = t > 0.07 && t < 0.15 ? 1 : 0; p.fF = [8, 0]; return [p, t > 0.1 ? [puff(p.hF[0] + 10 + (t - 0.1) * 20, p.hF[1] - 2 - (t - 0.1) * 20, 1.5 + (t - 0.1) * 8)] : []]; } },
  shot2: { dur: 0.34, loop: 0, fps: 15, f: t => { const k = Math.min(1, t / 0.08), r = t > 0.09 && t < 0.2 ? 1 : 0; const p = CP({ eye: 'angry', mouth: 'smile', gunA: lerpN(1.2, -0.25, k), gunSide: 1 }); p.hF = [lerpN(9, 20 - r * 2, k), lerpN(-28, -50 - r, k)]; moveUp(p, -1.5 * k, 0); p.hF = [p.hF[0] + 1.5 * k, p.hF[1]]; p.head = [p.head[0] - 1.5, p.head[1] + 0.5]; p.headRot = -0.12 * k; p.flash = t > 0.08 && t < 0.16 ? 1 : 0; return [p, t > 0.1 ? [puff(p.hF[0] + 10 + (t - 0.1) * 20, p.hF[1] - 5 - (t - 0.1) * 24, 1.5 + (t - 0.1) * 8)] : []]; } },
  shot3: { dur: 0.48, loop: 0, fps: 15, f: t => { const sp = Math.min(1, t / 0.2); const p = CP({ eye: 'open', mouth: 'grit', gun: 'handF', gunA: sp < 1 ? 1.2 + sp * Math.PI * 2 : 0 }); if (sp < 1) { p.hF = [14, -40]; } else { const r = t > 0.24 && t < 0.34 ? 1 : 0; p.hF = [22 - r * 3, -44]; p.hB = [17 - r * 3, -42]; p.flash = t > 0.22 && t < 0.3 ? 1.4 : 0; p.fF = [9, 0]; moveUp(p, r ? -1.5 : 0, 0); } return [p, sp < 1 ? [flashStar(14 + 4, -44, 0.5, [0xffffff, 0xdde6ff])] : []]; } },
  strong: { dur: 0.6, loop: 0, fps: 15, f: t => { const p = CP({ eye: 'angry', mouth: 'grit' }); let fx = [];
    if (t < 0.2) { const k = ease(t / 0.2); p.hF = [lerpN(9, -6, k), lerpN(-28, -72, k)]; p.gunA = lerpN(1.2, -2.4, k); moveUp(p, -2 * k, 0); p.headRot = -0.1 * k; }
    else if (t < 0.32) { const k = ease((t - 0.2) / 0.12); const a = lerpN(-2.0, 0.9, k); p.hF = [4 + Math.cos(a) * 20, -46 + Math.sin(a) * 20]; p.gunA = a + 0.3; moveUp(p, 3 * k, 2 * k); p.fF = [12, 0]; p.mouth = 'shout'; fx.push({ draw: px => { for (let i = 0; i < 14; i++) { const aa = lerpN(-2.0, a, i / 14); const r = 22; px.put(4 + Math.cos(aa) * r, -46 + Math.sin(aa) * r, i > 9 ? 0xffffff : 0xffe27a, 'arc', 0); px.put(4 + Math.cos(aa) * (r + 1), -46 + Math.sin(aa) * (r + 1), 0xffd040, 'arc', 0); } } }); }
    else { const k = ease(Math.min(1, (t - 0.32) / 0.28)); p.hF = [lerpN(22, 11, k), lerpN(-30, -29, k)]; p.gunA = lerpN(1.0, 1.25, k); moveUp(p, lerpN(3, 0, k), lerpN(2, 0, k)); p.fF = [lerpN(12, 6, k), 0]; if (t < 0.42) fx.push(flashStar(26, -30, 1.2)); }
    return [p, fx]; } },
  special: { dur: 2.2, loop: 0, fps: 12, f: t => specialF(t) },
  hurt: { dur: 0.36, loop: 0, fps: 12, f: t => { const k = Math.sin(Math.min(1, t / 0.36) * Math.PI); const p = CP({ eye: 'hurt', mouth: 'open', cig: t < 0.1 ? 'mouth' : 'none' }); moveUp(p, -3 * k, 1 * k); p.head = [p.head[0] - 2 * k, p.head[1] + 1]; p.headRot = -0.25 * k; p.hF = [12, -38]; p.hB = [-12, -40]; return [p, t < 0.2 ? [flashStar(8, -56, 1.4, [0xffffff, 0xff5a5a])] : []]; } },
  knock: { dur: 0.5, loop: 1, fps: 12, f: t => { const s = Math.sin(t / 0.5 * Math.PI * 2); const p = CP({ eye: 'wide', mouth: 'open', cig: 'none' }); p.hF = [10 + s * 6, -62]; p.hB = [-14 - s * 6, -60]; p.fF = [10, -10 - s * 4]; p.fB = [2, -6 + s * 4]; rotPose(p, -0.6, [0, -27]); return [p, []]; } },
  down: { dur: 1.2, loop: 1, fps: 8, f: t => { const s = Math.sin(t / 1.2 * Math.PI * 2); const p = lyingPose('closed'); p.belly = 1 + s * 0.05; return [p, [stars(p.head, t)]]; } },
  getUp: { dur: 0.6, loop: 0, fps: 12, f: t => { const k = ease(Math.min(1, t / 0.6)); const a = lyingPose('closed'); const c = CP({ eye: 'closed' }); moveUp(c, 0, 8); c.fF = [7, 0]; c.fB = [-6, 0]; const b = lerpPose(a, c, k); if (k > 0.85) return [lerpPose(c, CP({}), (k - 0.85) / 0.15), []]; return [b, []]; } },
  dead: { dur: 2.4, loop: 0, fps: 10, f: t => { const p = lyingPose('x'); p.mouth = 'open'; const fx = [ghostFx(p.head[0] + 4, p.head[1] - 6 - Math.min(1, t / 2.4) * 34, t)]; return [p, fx.concat(smokeTrail([p.head[0] + 6, p.head[1] - 9], 0, t, 6, MAT.smoke, 0.6, 16))]; } },
  pickup: { dur: 0.6, loop: 0, fps: 12, f: t => { const k = Math.sin(Math.min(1, t / 0.6) * Math.PI); const p = CP({ eye: 'open' }); moveUp(p, 4 * k, 12 * k); p.chest = [p.chest[0] + 6 * k, p.chest[1] + 3 * k]; p.head = [p.head[0] + 9 * k, p.head[1] + 5 * k]; p.hF = [lerpN(9, 20, k), lerpN(-28, -3, k)]; p.fF = [7, 0]; p.fB = [-7, 0]; return [p, t < 0.3 ? [] : [{ draw: px => px.ell('item', p.hF[0] + 1, p.hF[1] - 3, 3, 2.6, M('#ffe0a0', '#e8902a', '#a85a1a')) }]]; } },
  taunt: { dur: 2.0, loop: 1, fps: 12, f: t => tauntF(t) },
  chains: { dur: 1.6, loop: 0, fps: 12, f: t => { const p = CP({ eye: 'glow', mouth: 'grit', cig: 'none', gun: 'none' }); let fx = [];
    if (t < 0.9) { const sh = Math.sin(t * 70) * 0.8; moveUp(p, sh, 4); p.hF = [20, -34]; p.hB = [-18, -34]; p.fF = [9, 0]; p.fB = [-8, 0]; fx.push(chainFx([p.hF, p.hB], 0, t)); }
    else { const k = ease(Math.min(1, (t - 0.9) / 0.2)); p.mouth = 'shout'; p.hF = [lerpN(20, 16, k), lerpN(-34, -80, k)]; p.hB = [lerpN(-18, -12, k), lerpN(-34, -80, k)]; p.head = [p.head[0], p.head[1] - 1]; p.headRot = -0.15; fx.push(chainFx([p.hF, p.hB], (t - 0.9) / 0.7, t)); if (t < 1.1) fx.push(flashStar(2, -60, 3, [0xffffff, 0xfff2a0])); }
    return [p, fx]; } },
  revive: { dur: 0.8, loop: 1, fps: 12, f: t => { const s = Math.abs(Math.sin(t / 0.8 * Math.PI * 2)); const p = CP({ eye: 'squeeze', mouth: 'grit', gun: 'shorts' }); moveUp(p, 4, 13); p.chest = [p.chest[0] + 6, p.chest[1] + 4 + s * 2]; p.head = [p.head[0] + 9, p.head[1] + 6 + s * 2]; p.hF = [20, -10 + s * 3]; p.hB = [17, -11 + s * 3]; p.fF = [8, -1]; p.fB = [-12, 0]; return [p, s > 0.9 ? [flashStar(24, -14, 0.8, [0xffffff, 0x8aff9a])] : []]; } },
  grabbed: { dur: 0.4, loop: 1, fps: 12, f: t => { const s = Math.sin(t / 0.4 * Math.PI * 2); const p = CP({ eye: 'hurt', mouth: 'open', cig: 'mouth' }); moveUp(p, 0, -6); p.fF = [6 + s * 6, -6]; p.fB = [-4 - s * 6, -4]; p.hF = [12 + s * 4, -56]; p.hB = [-12 - s * 4, -54]; return [p, []]; } },
  win: { dur: 1.2, loop: 1, fps: 12, f: t => { const s = Math.abs(Math.sin(t / 1.2 * Math.PI * 2)); const p = CP({ eye: 'closed', mouth: 'open', gunA: -1.5 }); moveUp(p, 0, -s * 4); p.fF = [5, -s * 4]; p.fB = [-4, -s * 4]; p.hF = [12, -74]; p.hB = [-10, -52]; return [p, smokeTrail(cigTip(p), 0, t + 0.5, 4, MAT.smoke)]; } },
};
function cigTip(p) { return [p.head[0] + 15, p.head[1] + 7]; }
function lyingPose(eye) { const p = CP({ eye, mouth: 'open', cig: 'none', gun: 'none' }); p.hF = [12, -40]; p.hB = [-12, -42]; p.fF = [6, -1]; p.fB = [-3, 0]; rotPose(p, -Math.PI / 2, [0, 0]); moveUp(p, -6, -10); p.fF = [p.fF[0] - 6, p.fF[1] - 10]; p.fB = [p.fB[0] - 6, p.fB[1] - 10]; for (const k of ['hip', 'chest', 'head', 'hF', 'hB', 'fF', 'fB']) p[k] = [p[k][0] + 24, p[k][1] + 2]; return p; }
function idleLongF(t) {
  const K = [[0, CP({})], [0.9, CP({})], [1.3, CP({ hB: [10, -55], eye: 'closed' })], [1.5, CP({ hB: [11, -54], cig: 'handB', cigGlow: 1, eye: 'squeeze', belly: 1.05 })], [2.4, CP({ hB: [11, -53], cig: 'handB', cigGlow: 1, eye: 'squeeze', belly: 1.09, chest: [1, -48] })],
    [2.8, CP({ hB: [-3, -38], cig: 'handB', eye: 'closed', mouth: 'blow', headRot: -0.22, head: [2, -60] })], [4.6, CP({ hB: [-3, -38], cig: 'handB', eye: 'closed', mouth: 'blow', headRot: -0.25, head: [2, -60] })],
    [5.0, CP({ hB: [-3, -38], cig: 'handB', gun: 'shorts', hF: [8, -36] })], [5.3, CP({ hB: [-3, -38], cig: 'handB', gun: 'shorts', hF: [10, -34] })],
    [6.6, CP({ hB: [-3, -38], cig: 'handB', gun: 'shorts', hF: [10, -34] })], [7.2, CP({ hB: [-6, -76], hF: [6, -78], cig: 'handB', gun: 'shorts', mouth: 'o', eye: 'squeeze', belly: 1.12, headRot: -0.15 })], [8.2, CP({ hB: [-7, -77], hF: [7, -79], cig: 'handB', gun: 'shorts', mouth: 'o', eye: 'squeeze', belly: 1.12, headRot: -0.15 })],
    [8.7, CP({ hB: [10, -55], cig: 'handB', gun: 'shorts' })], [9.0, CP({ hB: [10, -55], cig: 'mouth', gun: 'shorts' })], [9.5, CP({ hF: [8, -27], gun: 'shorts' })], [10, CP({})]];
  const p = keyAt(K, t, true); let fx = [];
  if (t > 5.3 && t < 6.6) { const s = Math.sin(t * 22); p.hF = [10 + s * 2, -34 + Math.abs(s)]; if (s > 0.9) fx.push(flashStar(16, -30, 0.5, [0xffffff, 0xffe0c0])); }
  if (t > 2.8) fx = fx.concat(smokeTrail([p.head[0] + 12, p.head[1] + 6], 2.8, t, 9, MAT.smoke, 1.3, 22));
  if (t > 3.6 && t < 5.4) fx.push(ringFx(p.head[0] + 16 + (t - 3.6) * 8, p.head[1] - (t - 3.6) * 9, 2 + (t - 3.6) * 2.2));
  if (t < 0.9 || t > 9.1) fx = fx.concat(smokeTrail(cigTip(p), 0, (t % 1.2) + 0.4, 3, MAT.smoke, 0.5, 10));
  if (p.cig === 'handB') fx = fx.concat(smokeTrail([p.hB[0] + 7, p.hB[1] - 5], 0, (t % 1.4) + 0.3, 3, MAT.smoke, 0.4, 10));
  return [p, fx];
}
function specialF(t) {
  const K = [[0, CP({})], [0.25, CP({ hF: [6, -24], gun: 'shorts', cig: 'mouth', eye: 'open' })], [0.5, CP({ hF: [12, -48], gun: 'shorts', cig: 'none', joint: 'hand', eye: 'open', mouth: 'smile' })],
    [0.65, CP({ hF: [10, -55], hB: [12, -54], gun: 'shorts', cig: 'none', joint: 'mouth', lighter: 2, eye: 'open' })], [0.95, CP({ hF: [10, -55], hB: [12, -54], gun: 'shorts', cig: 'none', joint: 'mouth', lighter: 2, eye: 'squeeze' })],
    [1.0, CP({ hF: [8, -40], hB: [-6, -34], gun: 'shorts', cig: 'none', joint: 'mouth', cigGlow: 1, eye: 'squeeze', belly: 1.0 })], [1.4, CP({ hF: [8, -40], hB: [-6, -34], gun: 'shorts', cig: 'none', joint: 'mouth', cigGlow: 1, eye: 'squeeze', belly: 1.38, chest: [1, -50], head: [3, -61] })],
    [1.55, CP({ hF: [14, -60], hB: [-12, -58], gun: 'shorts', cig: 'none', joint: 'hand', eye: 'glow', mouth: 'shout', belly: 1.0, headRot: -0.25 })], [2.2, CP({ hF: [16, -62], hB: [-14, -60], gun: 'shorts', cig: 'none', joint: 'hand', eye: 'glow', mouth: 'shout', headRot: -0.25 })]];
  const p = keyAt(K, t, false); let fx = [];
  if (t > 1.0 && t < 1.4) fx.push(flashStar(p.head[0] + 18, p.head[1] + 5, 0.6, [0xffffff, 0xffe04a]));
  if (t > 1.5) { for (let i = 0; i < 16; i++) { const a = t - 1.5 - i * 0.04; if (a < 0) continue; const ang = -0.9 + (i % 5) * 0.32, d = a * 70; const r = 2.5 + a * 9; fx.push(puff(p.head[0] + 10 + Math.cos(ang) * d, p.head[1] + 4 + Math.sin(ang) * d * 0.7 - a * 8, Math.min(r, 9), MAT.fog, i % 3 ? undefined : 'back')); } }
  return [p, fx];
}
function tauntF(t) {
  const p = CP({ eye: 'closed', mouth: 'open', gun: 'shorts' }); let fx = [];
  if (t < 1.2) { const s = Math.sin(t * 16), hit = Math.abs(s) > 0.92; p.hF = [12, -36 + (s > 0 ? -3 : 0)]; p.hB = [6, -36 + (s < 0 ? -3 : 0)]; p.belly = 1.05 + (hit ? 0.05 : 0); const sw = Math.sin(t * 8) * 2; moveUp(p, sw, 0); p.headRot = Math.sin(t * 8) * 0.08; if (hit) fx.push(flashStar(18, -36, 0.7, [0xffffff, 0xffe0c0])); }
  else { const k = ease(Math.min(1, (t - 1.2) / 0.2)); p.mouth = 'smile'; p.hF = [lerpN(12, 16, k), lerpN(-36, -58, k)]; p.hB = [-7, -30]; p.eye = t > 1.5 && t < 1.7 ? 'closed' : 'open'; p.cig = 'mouth'; if (k >= 1) fx.push({ draw: px => { px.ell('th', 16, -64, 1.8, 3.2, MAT.skinL); } }); fx.push(flashStar(22, -66, 0.6 + Math.sin(t * 20) * 0.3, [0xffffff, 0xffe04a])); }
  return [p, fx];
}

const CHAPA_ANIMS = {}; for (const k in CH_RAW) { const A = CH_RAW[k]; CHAPA_ANIMS[k] = Object.assign({}, A, { f: t => { const [p, fx] = A.f(t); return [convC(p), fx]; } }); }
CHAPA_ANIMS.atk1 = CHAPA_ANIMS.shot1; CHAPA_ANIMS.atk2 = CHAPA_ANIMS.shot2; CHAPA_ANIMS.atk3 = CHAPA_ANIMS.shot3;

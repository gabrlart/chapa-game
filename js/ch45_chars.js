// ===== Jogáveis novos (cap. 4/5): THAIGO (magro), ALEMÃO (forte), XIXO FORCE (forte) + CID (sprite de lobisomem) =====
function capBack(col) { return (px, hv, hr) => { const c = hv([1.5, -9.4]); px.order++; px.ell('cap', c[0], c[1] + 1.4, 10, 6.2, col, { rot: hr }); const v = hv([-10.5, -6.2]); px.ell('visor', v[0], v[1], 6, 1.7, col, { rot: hr }); const s = hv([-6, -9]); px.ell('snap', s[0], s[1], 1.6, 1.2, MAT.white, { rot: hr }); }; }
const JERSEY = M('#ff7a6a', '#e0202a', '#a01018', '#5a060c'), TRACK = M('#4a4a52', '#1e1e24', '#121216', '#060608');
function jerseyBits(px, T) { for (const sx of [-1, 1]) { const x0 = sx < 0 ? -14 : 4, x1 = sx < 0 ? -4 : 14; px.poly('str' + sx, [T(x0, -64), T(x1, -64), T(x1, -62), T(x0, -62)], MAT.white); } const b = T(7, -55); px.ell('badge', b[0], b[1], 1.8, 1.8, MAT.white); px.put(b[0], b[1], 0xe0202a, 'badge', 0); const l = T(-6, -55); px.put(l[0], l[1], 0xffffff, 'logo', 0); px.put(l[0] + 1, l[1] - 1, 0xffffff, 'logo', 0); }
const COAT = M('#e0a868', '#a8703a', '#6a4420', '#3a240e'), GOLDT = M('#fff6a0', '#ffd040', '#c89018', '#7a5208');
function forceCoat(px, T) { // gola, debrum dourado, cintos com bolsas e o cabo da katana atrás do ombro
  px.cap('kat', T(-16, -76), T(6, -40), 1.3, M('#5a5a62', '#2a2a30', '#18181c')); px.cap('katg', T(-14, -72), T(-11, -68), 2.2, GOLDT);
  for (const sx of [-1, 1]) px.poly('lap' + sx, [T(sx * 2, -64), T(sx * 9, -63), T(sx * 4, -48)], COAT);
  px.cap('trimL', T(-3, -64), T(-3, -33), 0.7, GOLDT); px.cap('trimR', T(4, -64), T(4, -33), 0.7, GOLDT);
  px.cap('belt1', T(-12, -36), T(13, -36), 1.8, M('#5a4a3a', '#3a2a1e', '#22180e')); px.cap('belt2', T(-12, -44), T(13, -46), 1.2, M('#5a4a3a', '#3a2a1e', '#22180e'));
  for (const bx of [-9, -3, 8]) px.poly('pch' + bx, [T(bx, -38), T(bx + 4, -38), T(bx + 4, -32), T(bx, -32)], M('#7a6a52', '#4a3e2e', '#2a2218')); const bk = T(1, -36); px.ell('buckle', bk[0], bk[1], 1.8, 1.4, GOLDT);
  for (const sx of [-1, 1]) px.poly('tail' + sx, [T(sx * 3, -34), T(sx * 13, -34), T(sx * 15, -12), T(sx * 4, -12)], COAT); }
// ---------------- THAIGO ----------------
westChar('thaigo', { name: 'THAIGO', title: 'O Chutador', col: [230, 40, 50], hp: 110, spd: 1.12, voice: 150, img: 'THAIGO', weak: 'Chute', strong: 'Voadora', special: 'Moto do Thaigo', ultName: 'SEGURA ESSA MOTO!', unlockCard: 1 },
  { skin: SKIN_M2, hair: { t: 'buzz', m: MAT.hairBk }, hat: capBack(M('#4a4a52', '#26262c', '#141418', '#08080a')), face: { eyes: 'normal', stubble: 1, mouth: 'smile' }, top: { t: 'tee', m: JERSEY, sleeve: 'short' }, extraTorso: jerseyBits, bot: { t: 'pants', m: TRACK, belt: MAT.black }, shoes: { t: 'sneaker', m: MAT.black, m2: MAT.white } }, FB.slim,
  { gF: [13, -58], gB: [-6, -56], eF: [16, -46], eB: [-13, -46], fL: [-10, 0], fR: [11, 0], y: 0 },
  (K, GU) => { const { FP, FK, pose } = K;
    const kick = (high, front) => A(0.34, 20, t => { const tgt = front ? { fR: [34, high ? -58 : -30], rot: -0.2, x: -2, gF: [6, -66], gB: [-16, -60] } : { fL: [32, high ? -62 : -34], fR: [6, 0], rot: -0.25, x: -3, gF: [4, -64], gB: [-18, -58], tw: 0.6 }; const fr = FK([[0, {}], [0.08, front ? { fR: [16, -26], cr: 2 } : { fL: [10, -30], cr: 2 }], [0.14, tgt], [0.22, tgt], [0.34, {}]], t); return [pose(fr, { mouth: t > 0.1 && t < 0.24 ? 'shout' : 'grit' }), t > 0.12 && t < 0.22 ? [smear(front ? [14, -22] : [12, -26], front ? [36, high ? -58 : -30] : [34, high ? -62 : -34], 3, 0xffffff)] : []]; });
    return {
      idle: A(1.6, 12, t => { const s = Math.sin(t / 1.6 * Math.PI * 2), br = (s + 1) / 2; return [FP({ br, y: -Math.abs(s) * 1.2, fL: [-10, 0], fR: [11, 0] }, { eye: 'normal', mouth: 'smile' }), []]; }, 1),
      atk1: kick(false, true), atk2: kick(true, false),
      atk3: A(0.46, 20, t => { const sp = Math.min(1, t / 0.3); const fr = FK([[0, {}], [0.1, { cr: 6, fR: [10, 0] }], [0.2, { y: -14, fR: [36, -50], fL: [-4, -20], rot: -0.6, gF: [0, -74], gB: [-20, -70], eF: null }], [0.32, { y: -10, fR: [34, -46], fL: [-6, -16], rot: -0.6, gF: [0, -74], gB: [-20, -70], eF: null }], [0.46, {}]], t); return [pose(fr, { mouth: 'shout', eye: sp > 0.3 ? 'angry' : 'normal' }), t > 0.16 && t < 0.32 ? [smear([10, -20], [38, -52], 4, 0xffe0a0)] : []]; }),
      strong: A(0.6, 16, t => { const fr = FK([[0, {}], [0.15, { cr: 8, gF: [4, -50], gB: [-14, -48] }], [0.25, { y: -20, x: 10, fR: [38, -40], fL: [0, -14], rot: -0.45, gF: [2, -78], gB: [-22, -72], eF: null, eB: null }], [0.45, { y: -16, x: 14, fR: [40, -38], fL: [2, -12], rot: -0.45, gF: [2, -78], gB: [-22, -72], eF: null, eB: null }], [0.6, {}]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), t > 0.2 && t < 0.45 ? [smear([-20, -40], [40, -40], 5, 0xff6a5a)] : []]; }),
      special: A(2.6, 12, t => { const v = Math.sin(t * 40) * 0.6; return [FP({ cr: 12, y: -10 + v, fL: [8, -16], fR: [22, -14], gF: [24, -54], gB: [20, -52], eF: [18, -46], eB: [14, -46], crossTop: 1, rot: -0.12, hr: 0.05 }, { mouth: 'shout', eye: 'angry' }), []]; }, 1),
      taunt: A(1.6, 12, t => { const k = Math.floor(t * 6) % 2; return [FP({ gF: [10, -66], eF: [16, -52], aF: 0, gB: [-8, -36], eB: [-14, -44], fR: [11, k ? -3 : 0] }, { mouth: 'smile', eye: 'normal' }), [{ draw: px => { const q = [15, -68]; px.put(q[0], q[1] - 3, 0xffffff, 'v', 0); px.put(q[0] + 2, q[1] - 4, 0xffffff, 'v', 0); } }]]; }, 1),
      win: A(1.4, 12, t => { const s = Math.sin(t / 1.4 * Math.PI * 2); return [FP({ y: -Math.abs(s) * 4, gF: [16, -94], eF: [22, -76], aF: -1.57, gB: [-8, -38], fR: [20, -20 * Math.abs(s)] }, { mouth: 'open', eye: 'closed' }), []]; }, 1),
    }; });
// ---------------- ALEMÃO ----------------
westChar('alemao', { name: 'ALEMÃO', title: 'O Organizado', col: [200, 210, 230], hp: 125, spd: 0.98, voice: 110, img: 'ALEMAO', weak: 'Pistola Alemã', strong: 'Escopeta', special: 'O Alemão tá Pensando', ultName: 'NINGUÉM SE MEXE!', unlockCard: 1 },
  { skin: M('#f8d8bc', '#e4b896', '#bc8c6a', '#80583c'), hair: { t: 'buzz', m: M('#6a4a32', '#3a2616', '#22160a', '#120a04') }, face: { eyes: 'normal', stubble: 1, mouth: 'flat' }, top: { t: 'tee', m: M('#ffffff', '#eef0f4', '#c0c6d0', '#8a909c'), sleeve: 'short' }, bot: { t: 'pants', m: M('#4a5068', '#262a3c', '#161a28', '#0a0c14'), belt: MAT.black }, shoes: { t: 'sneaker', m: MAT.black, m2: MAT.white } }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-11, 0], fR: [13, 0], iF: 'pistol', aF: 0.4, y: 0 },
  (K, GU) => { const { FP, FK, pose } = K;
    return {
      idle: A(2.2, 12, t => { const s = Math.sin(t / 2.2 * Math.PI * 2), br = (s + 1) / 2; return [FP({ br, y: -br * 0.3 }, { eye: 'normal', mouth: 'flat' }), []]; }, 1),
      atk1: recoilShot(K, GU, 'F', 3),
      atk2: A(0.32, 20, t => { const fr = FK([[0, {}], [0.08, { gB: [-14, -62] }], [0.14, { gB: [32, -58], eB: null, crossTop: 1, tw: 0.9, x: 3 }], [0.22, { gB: [32, -58], eB: null, crossTop: 1, tw: 0.9, x: 3 }], [0.32, {}]], t); if (t > 0.1 && t < 0.26) { fr.eB = null; fr.crossTop = 1; } return [pose(fr, { mouth: 'grit' }), t > 0.12 && t < 0.22 ? [smear([8, -62], [32, -58], 3, 0xffffff)] : []]; }),
      atk3: recoilShot(K, GU, 'F', 5),
      strong: A(0.55, 16, t => { const fr = FK([[0, {}], [0.15, { gF: [28, -58], gB: [16, -54], eF: null, eB: null, crossTop: 1, iF: 'trabuco', aF: 0, tw: 0.5 }], [0.3, { gF: [22, -64], gB: [12, -58], eF: null, eB: null, crossTop: 1, iF: 'trabuco', aF: -0.4, x: -6, rot: -0.12, flash: 1.6 }], [0.55, {}]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), []]; }),
      special: A(4, 10, t => { const s = Math.sin(t * 3); return [FP({ cr: 22, y: 4, fL: [-4, 0], fR: [16, -6], gF: [10, -72 + s * 0.4], eF: [18, -52], aF: 0, iF: null, gB: [8, -34], eB: [-2, -44], hr: 0.12, rot: 0.05 }, { mouth: 'flat', eye: t > 1.6 && t < 2.2 ? 'wide' : 'normal' }), []]; }, 1),
      taunt: A(1.8, 12, t => { const k = Math.floor(t * 3) % 2; return [FP({ gF: [10, -72], eF: [18, -52], aF: 0, iF: null, gB: [-6, -40], hr: k ? 0.1 : -0.05 }, { mouth: 'flat', eye: 'normal' }), []]; }, 1),
      win: A(1.6, 12, t => { const s = Math.sin(t / 1.6 * Math.PI * 2); return [FP({ y: -2 + s, gF: [14, -92], eF: [20, -74], aF: -1.57, gB: [-10, -40] }, { mouth: 'smile', eye: 'normal' }), []]; }, 1),
    }; });
// ---------------- XIXO FORCE ----------------
westChar('xixoforce', { name: 'XIXO FORCE', title: 'O Caminho', col: [255, 190, 60], hp: 140, spd: 1.0, voice: 92, img: 'XIXO FORCE', weak: 'Katana', strong: 'Empurrão da Força', special: 'Tempestade de Sabre', ultName: 'TEMPESTADE DE SABRE', unlockCard: 1 },
  { skin: SKIN_T2, hair: { t: 'buzz', m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, stubble: 1 }, top: { t: 'jacket', m: COAT, sleeve: 'long' }, extraTorso: forceCoat, bot: { t: 'pants', m: M('#a8805a', '#7a5432', '#4a321c', '#2a1a0c'), belt: MAT.leather }, shoes: { t: 'boot', m: M('#c08a50', '#8a5a2a', '#5a3814', '#2a1a08') } }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-11, 0], fR: [13, 0], iF: 'katana', aF: 0.8, y: 0 },
  (K, GU) => { const { FP, FK, pose } = K;
    const cut = (up) => A(0.34, 20, t => { const a0 = up ? { gF: [20, -30], aF: 1.6 } : { gF: [4, -80], aF: -2.0 }, a1 = up ? { gF: [28, -76], aF: -1.0, eF: null, tw: 0.4, x: 3 } : { gF: [30, -36], aF: 1.2, eF: null, tw: 0.4, x: 3 }; const fr = FK([[0, {}], [0.08, a0], [0.16, a1], [0.24, a1], [0.34, {}]], t); if (t > 0.1 && t < 0.28) fr.eF = null; return [pose(fr, { mouth: t > 0.1 && t < 0.24 ? 'shout' : 'grit', eye: 'angry' }), t > 0.1 && t < 0.24 ? [smear(up ? [20, -30] : [6, -80], up ? [30, -78] : [32, -34], 3.4, 0xfff0a0)] : []]; });
    return {
      idle: A(2, 12, t => { const s = Math.sin(t / 2 * Math.PI * 2), br = (s + 1) / 2; return [FP({ br, y: -br * 0.3, aF: 0.8 + s * 0.05 }, { eye: 'normal', mouth: 'flat' }), []]; }, 1),
      atk1: cut(false), atk2: cut(true),
      atk3: A(0.44, 20, t => { const fr = FK([[0, {}], [0.12, { gF: [-6, -60], aF: 3.0, tw: -0.5 }], [0.24, { gF: [34, -52], aF: 0.1, eF: null, tw: 0.6, x: 6 }], [0.32, { gF: [34, -52], aF: 0.1, eF: null, tw: 0.6, x: 6 }], [0.44, {}]], t); if (t > 0.18 && t < 0.36) fr.eF = null; return [pose(fr, { mouth: 'shout', eye: 'angry' }), t > 0.18 && t < 0.32 ? [smear([-6, -60], [36, -52], 4.2, 0xffe060)] : []]; }),
      strong: A(0.6, 16, t => { const fr = FK([[0, {}], [0.2, { gB: [-14, -60], eB: [-18, -50], gF: [8, -54] }], [0.32, { gB: [36, -60], eB: null, crossTop: 1, tw: 0.9, x: 4, gF: [4, -44] }], [0.48, { gB: [36, -60], eB: null, crossTop: 1, tw: 0.9, x: 4, gF: [4, -44] }], [0.6, {}]], t); if (t > 0.26 && t < 0.5) { fr.eB = null; fr.crossTop = 1; } return [pose(fr, { mouth: 'shout', eye: 'glow' }), t > 0.25 && t < 0.5 ? [orb(40, -60, t, GOLDT, 0.8 + t * 2)] : []]; }),
      special: A(2.6, 12, t => { const k = Math.min(1, t / 0.4); return [FP({ y: -2 * k, gF: [30, -66], eF: null, aF: -0.3, gB: [-14, -72], eB: [-20, -58] }, { mouth: 'shout', eye: 'glow' }), [orb(36, -68, t, GOLDT, 1.2)]]; }, 1),
      taunt: A(1.8, 12, t => [FP({ gF: [14, -60], aF: -1.2, gB: [-8, -62], eB: [-16, -54], hr: -0.05 }, { mouth: 'flat', eye: 'closed' }), []], 1),
      win: A(1.6, 12, t => { const s = Math.sin(t / 1.6 * Math.PI * 2); return [FP({ y: -2 + s, gF: [16, -96], eF: [22, -78], aF: -1.57, gB: [-10, -40] }, { mouth: 'flat', eye: 'normal' }), []]; }, 1),
    }; });
// o "stand" encapuzado que luta junto com o Xixo Force (não é jogável)
westChar('xforce_stand', { name: 'SOMBRA', title: '', col: [40, 40, 60], hp: 1, spd: 1, voice: 80 },
  { skin: M('#3a3a44', '#1e1e26', '#121218', '#08080c'), hair: { t: 'bald', m: MAT.black }, hood: MAT.black, face: { eyes: 'glow', glowCol: 0xffd040, mask: 0x08080c, mouth: 'flat' }, top: { t: 'hoodie', m: MAT.black, sleeve: 'long' }, bot: { t: 'pants', m: MAT.black }, shoes: { t: 'boot', m: MAT.black } }, FB.slim,
  { gF: [16, -50], gB: [-8, -46], eF: [18, -50], eB: [-14, -46], fL: [-9, 0], fR: [10, 0], iF: 'katana', aF: 0.5, y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(1.2, 10, t => [FP({ y: -3 + Math.sin(t * 5) * 1.5, fL: [-6, -2], fR: [8, -1] }, { eye: 'glow' }), []], 1),
    atk1: A(0.3, 20, t => { const fr = FK([[0, { gF: [2, -82], aF: -2.2, eF: null }], [0.12, { gF: [34, -34], aF: 1.2, eF: null, x: 6 }], [0.3, { gF: [34, -34], aF: 1.2, eF: null, x: 6 }]], t); return [pose(fr, { eye: 'glow' }), t > 0.04 && t < 0.18 ? [smear([2, -82], [36, -34], 4, 0x2a2a3a)] : []]; }),
  }; });
CHAR_ORDER.push('thaigo', 'alemao', 'xixoforce');
// ---------------- CID (sprite do lobisomem) ----------------
const CID_SHEETS = {}; const CID_ROWS = { Idle: [0, 8], Walk: [1, 11], Run: [2, 9], Attack_1: [3, 6], Attack_2: [4, 4], Attack_3: [5, 5], 'Run+Attack': [6, 7], Jump: [7, 11], Hurt: [8, 2], Dead: [9, 2] };
for (const c of ['black', 'red', 'white']) { const im = new Image(); im.onload = () => { CID_SHEETS[c] = im; if (typeof SPR !== 'undefined') for (const k in SPR) if (k.startsWith('cid')) delete SPR[k]; }; im.src = 'assets/img/cid_' + c + '.png'; }
const CA = (row, dur, loop, opt) => Object.assign({ dur, fps: CID_ROWS[row][1] / dur, loop: loop ? 1 : 0, row, sheet: 1, f: () => [P({}), []] }, opt || {});
(function () { const D = { id: 'cid', name: 'CID', title: 'O Cão do Adilson', col: [255, 150, 40], hp: 120, spd: 1.18, voice: 70, img: 'CID', weak: 'Mordida', strong: 'Bote', special: 'Corrida do Lobo', ultName: 'AUUUUUU!', unlockCard: 1, front: 1, extraSkins: 1, sheetChar: 1, size: 1 };
  D.anims = { idle: CA('Idle', 1.0, 1), relax: CA('Idle', 1.0, 1), idleLong: CA('Idle', 1.0, 1), walk: CA('Walk', 0.9, 1), run: CA('Run', 0.55, 1), atk1: CA('Attack_1', 0.36), atk2: CA('Attack_2', 0.26), atk3: CA('Attack_3', 0.38), strong: CA('Run+Attack', 0.6), special: CA('Run', 0.5, 1), roll: CA('Jump', 0.5), taunt: CA('Jump', 1.1), win: CA('Jump', 1.1, 1), hurt: CA('Hurt', 0.3), knock: CA('Hurt', 0.5, 1), down: CA('Dead', 1.2, 1, { hold: 1 }), dead: CA('Dead', 2.4, 0, { hold: 1 }), getUp: CA('Jump', 0.5), pickup: CA('Attack_2', 0.6), revive: CA('Idle', 0.8, 1), grabbed: CA('Hurt', 0.4, 1), chains: CA('Attack_3', 1.6), gorilla: CA('Run+Attack', 0.6, 1), barrage: CA('Attack_1', 0.36) };
  D.skins = [['Principal', { sheet: 'black' }], ['Vermelho', { sheet: 'red' }], ['Branco', { sheet: 'white' }]]; CHARS.cid = D; })();
CHAR_ORDER.push('cid');

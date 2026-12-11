// ===== ENEMIES — chapter 1 (Pimbadores) =====
const ENEMIES = {};
function enemyDef(D) { const g = genericAnims(D); D.anims = Object.assign(g, D.custom ? D.custom(D) : {}); return D; }
const BANDIT_COL = [[MAT.grey, MAT.denim, MAT.red], [MAT.olive, MAT.black, MAT.blue], [MAT.brown, MAT.khaki, MAT.green]];
const ARCHER_COL = [[MAT.purple, MAT.green], [M('#8aff9a', '#1a8a5a', '#0e5a3a'), MAT.purple], [MAT.red, MAT.black]];
const ELE_COL = [MAT.steel, MAT.goldS, MAT.red];
function elephantHead(px, p, hv, t) { const H = p.head, hr = p.headRot || 0, G = M('#c8ccd8', '#9a9eac', '#6e7282', '#4e5262');
  const e1 = hv([-6, 0]); px.ell('earB', e1[0], e1[1] + 2, 8, 10, G, { tint: [0x2a1830, 0.2] });
  px.ell('head', H[0], H[1], 10, 10.5, G, { rot: hr });
  const sw = Math.sin(t * 3) * 1.5; px.cap('trunk', hv([8, 2]), hv([13 + sw, 10]), 3.2, G, { r2: 2 }); px.cap('trunk', hv([13 + sw, 10]), hv([16 + sw, 16]), 2, G, { r2: 1.6 });
  px.cap('tusk', hv([6, 6]), hv([12, 10]), 1.2, MAT.white, { r2: 0.8 });
  const F = (v, c) => { const q = hv(v); px.put(q[0], q[1], c, 'face', 0); }; const eye = p.eye === 'base' ? 'angry' : p.eye;
  if (eye === 'x') { F([4, -3], 0x1a1010); F([6, -3], 0x1a1010); F([5, -2], 0x1a1010); } else { F([4, -3], 0xffffff); F([5, -3], 0xff3a3a); F([3, -5], 0x1a1010); F([4, -5], 0x1a1010); F([5, -4.5], 0x1a1010); }
  px.ell('earF', H[0] - 2, H[1] + 3, 5, 8, G); }
function boarHead(px, p, hv, t) { const H = p.head, hr = p.headRot || 0, G = M('#ffd0d0', '#f0a0a8', '#c87080', '#a05060');
  const e = hv([-4, -8]); px.poly('ear', [[e[0] - 3, e[1] + 3], [e[0], e[1] - 5], [e[0] + 3, e[1] + 2]], G);
  px.ell('head', H[0], H[1], 10.5, 10, G, { rot: hr }); const sn = hv([10, 3]); px.ell('snout', sn[0], sn[1], 3.6, 3.2, G);
  const F = (v, c) => { const q = hv(v); px.put(q[0], q[1], c, 'face', 0); }; F([11, 2.5], 0x6a2a3a); F([12.5, 3.5], 0x6a2a3a); F([4, -3], 0xffffff); F([5, -3], 0x1a1010); F([3, -5], 0x8a5060); F([5, -5.5], 0x8a5060);
  px.cap('tusk', hv([7, 6]), hv([9, 3]), 0.9, MAT.white); const m = p.mouth === 'base' ? 'smile' : p.mouth; if (m === 'open' || m === 'shout') for (let x = 4; x <= 8; x++) { F([x, 7], 0x4a1010); F([x, 8], 0x4a1010); } else for (let x = 4; x <= 8; x++) F([x, 7], 0x8a4050); }
const meleeAtk = (D, reach = 26) => ({
  tell: A(0.5, 12, t => { const s = Math.sin(t * 30) * 0.6; const p = P(Object.assign({}, D.stance || {}, { hF: [-8, -50], hB: [-12, -40], eye: 'angry', mouth: 'grit' })); moveUp(p, -2 + s, 0); return [p, []]; }, 1),
  atk: A(0.35, 14, t => { const k = Math.sin(Math.min(1, t / 0.35) * Math.PI); const p = P(Object.assign({}, D.stance || {}, { hF: [lerpN(-8, reach, Math.min(1, t / 0.1)), -46], eye: 'angry', mouth: 'shout' })); moveUp(p, 3 * k, 0); p.fF = [10, 0]; return [p, k > 0.6 ? [flashStar(p.hF[0] + 6, p.hF[1], 1, [0xffffff, 0xffe04a])] : []]; }),
});
for (let v = 0; v < 3; v++) {
  const [top, bot, band] = BANDIT_COL[v];
  ENEMIES['bandido' + v] = enemyDef({ id: 'bandido', name: 'Capanga', hp: 30, look: { skin: [MAT.skinM, MAT.skinT, MAT.skinL][v], build: [BUILDS.athletic, BUILDS.slim, BUILDS.athletic][v], hair: { t: 'buzz', m: MAT.hairBk }, hat: hatCap(band), face: { eyes: 'normal', angryBrow: 1, bandana: band.base }, top: { t: 'tee', m: top, sleeve: 'short' }, bot: { t: 'pants', m: bot }, shoes: { t: 'sneaker', m: MAT.black } },
    stance: { hF: [12, -40], hB: [2, -40], eye: 'angry' }, custom: D => meleeAtk(D) });
  const [ac, ac2] = ARCHER_COL[v];
  ENEMIES['arqueiro' + v] = enemyDef({ id: 'arqueiro', name: 'Arqueiro Vilão', hp: 24, look: { skin: MAT.skinL, build: BUILDS.slim, hair: { t: 'slick', m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, mask: 0x1a1a24, mouth: 'smile' }, top: { t: 'tee', m: ac, sleeve: 'long', logo: 0xffd040 }, bot: { t: 'pants', m: ac2 }, shoes: { t: 'boot', m: ac }, cape: ac2 },
    stance: { hF: [10, -40], hB: [12, -42], iB: 'bow', aB: 0, eye: 'base' }, custom: D => ({
      tell: A(0.6, 12, t => { const k = Math.min(1, t / 0.4); const p = P(Object.assign({}, D.stance, { hB: [18, -46], aB: 0, hF: [lerpN(16, 2, k), -46], eye: 'angry' })); return [p, [{ draw: px => { px.line([lerpN(16, 2, k), -46], [26, -46], 0xe8e8f0, 'arrow'); px.put(27, -46, 0xc0c0d0, 'arrow'); } }]]; }, 1),
      atk: A(0.3, 12, t => { const p = P(Object.assign({}, D.stance, { hB: [18, -46], aB: 0, hF: [0, -44], eye: 'angry', mouth: 'open' })); return [p, []]; }) }) });
  ENEMIES['elefante' + v] = enemyDef({ id: 'elefante', name: 'Elefantão', hp: 110, size: 1.25, look: { skin: M('#c8ccd8', '#9a9eac', '#6e7282', '#4e5262'), build: BUILDS.big, headFn: elephantHead, top: { t: 'tactical', m: ELE_COL[v], sleeve: null }, bot: { t: 'pants', m: MAT.black, belt: ELE_COL[v] }, shoes: { t: 'boot', m: MAT.black } },
    stance: { hF: [14, -38], hB: [-2, -38] }, custom: D => ({
      tell: A(0.7, 12, t => { const p = P(Object.assign({}, D.stance, { hF: [6, -74], hB: [-4, -74], mouth: 'shout' })); moveUp(p, -2, -2); return [p, []]; }, 1),
      atk: A(0.45, 12, t => { const k = Math.min(1, t / 0.12); const p = P(Object.assign({}, D.stance, { hF: [lerpN(6, 26, k), lerpN(-74, -10, k)], hB: [lerpN(-4, 20, k), lerpN(-74, -8, k)] })); moveUp(p, 4 * k, 6 * k); return [p, k >= 1 && t < 0.3 ? [arcFx(24, 0, 18, Math.PI, Math.PI * 2, [0xffffff, 0xffe8a0, 0xffc040], 3)] : []]; }),
      charge: A(0.4, 14, t => { const ph = t / 0.4 * Math.PI * 2, s = Math.sin(ph); const p = P(Object.assign({}, D.stance, { hF: [20, -36], hB: [16, -34], eye: 'base' })); p.chest = [p.chest[0] + 6, p.chest[1] + 3]; p.head = [p.head[0] + 9, p.head[1] + 5]; p.fF = [6 + s * 12, -Math.max(0, Math.cos(ph)) * 6]; p.fB = [-5 - s * 12, -Math.max(0, -Math.cos(ph)) * 6]; return [p, []]; }, 1) }) });
}
ENEMIES.agarrador = enemyDef({ id: 'agarrador', name: 'Agarrador', hp: 45, look: { skin: MAT.skinT, build: BUILDS.muscle, hair: { t: 'buzz', m: MAT.hairRed }, face: { eyes: 'normal', angryBrow: 1, bandana: 0xc01a2a }, top: { t: 'tank', m: MAT.red }, bot: { t: 'pants', m: MAT.black, belt: MAT.red }, shoes: { t: 'boot', m: MAT.red } },
  stance: { hF: [14, -40], hB: [4, -40], eye: 'angry' }, custom: D => Object.assign(meleeAtk(D, 30), {
    grab: A(0.4, 12, t => { const k = Math.min(1, t / 0.15); const p = P(Object.assign({}, D.stance, { hF: [lerpN(14, 26, k), -48], hB: [lerpN(4, 24, k), -40], mouth: 'shout' })); moveUp(p, 3 * k, 0); return [p, []]; }),
    hold: A(0.5, 12, t => { const s = Math.sin(t / 0.5 * Math.PI * 2); const p = P(Object.assign({}, D.stance, { hF: [22, -52 + s * 2], hB: [20, -40 - s * 2], mouth: 'grit', eye: 'angry' })); moveUp(p, s, 0); return [p, []]; }, 1) }) });
// ---------- mini-bosses ----------
ENEMIES.judas = enemyDef({ id: 'judas', name: 'JUDAS', hp: 160, size: 1.05, look: { skin: MAT.skinP, build: Object.assign({}, BUILDS.slim, { belly: [8, 9], chest: [8.6, 6.4], arm: 2.6, leg: 3.6 }), hair: { t: 'curly', m: MAT.hairRed }, face: { eyes: 'normal', mouth: 'open' }, top: { t: 'tee', m: MAT.goldS, sleeve: 'short' }, bot: { t: 'shorts', m: MAT.green, cord: false }, shoes: { t: 'sneaker', m: MAT.red } },
  stance: { hF: [10, -40], hB: [-2, -40], eye: 'wide', mouth: 'open' }, custom: D => ({
    tell: A(0.4, 12, t => { const p = P(Object.assign({}, D.stance, { hF: [6, -76], hB: [-6, -76], mouth: 'shout' })); moveUp(p, Math.sin(t * 40), 0); return [p, []]; }, 1),
    atk: A(0.5, 16, t => { const a = t * 30; const p = P(Object.assign({}, D.stance, { mouth: 'shout', eye: 'wide' })); const c = p.chest; p.hF = [c[0] + 4 + Math.cos(a) * 20, c[1] + 2 + Math.sin(a) * 20]; p.hB = [c[0] - 5 + Math.cos(a + 3.14) * 20, c[1] + 2 + Math.sin(a + 3.14) * 20]; const s = Math.sin(t * 20); p.fF = [6 + s * 5, -Math.max(0, s) * 4]; p.fB = [-5 - s * 5, -Math.max(0, -s) * 4]; return [p, [arcFx(c[0], c[1] + 2, 22, a - 1.5, a, [0xffffff, 0xffe8b0, 0xffc0a0], 2)]]; }, 1),
    tired: A(1.0, 8, t => { const s = Math.sin(t / 1 * Math.PI * 4); const p = P(Object.assign({}, D.stance, { eye: 'squeeze', mouth: 'open' })); moveUp(p, 4, 10 + s); p.chest = [p.chest[0] + 6, p.chest[1] + 4]; p.head = [p.head[0] + 9, p.head[1] + 6]; p.hF = [16, -24]; p.hB = [12, -24]; p.fF = [7, 0]; p.fB = [-6, 0]; return [p, [puff(p.head[0] + 12, p.head[1] + 6 - (t % 0.5) * 10, 1.5 + (t % 0.5) * 3), { draw: px => { for (let i = 0; i < 3; i++) px.put(p.head[0] - 4 + i * 3, p.head[1] - 12 - ((t * 20 + i * 4) % 6), 0x8ad0ff, 'sweat'); } }]]; }, 1) }) });
ENEMIES.dijong = enemyDef({ id: 'dijong', name: 'DIJONG', hp: 220, size: 1.05, look: { skin: MAT.skinL, build: BUILDS.slim, headSize: [12.6, 13.6], hair: { t: 'slick', m: MAT.hairBr }, face: { eyes: 'normal', mouth: 'smile', mask: 0x2a8a3a }, top: { t: 'tee', m: MAT.pink, sleeve: 'long', logo: 0x7a3ae0 }, bot: { t: 'pants', m: M('#c0ff8a', '#7ad04a', '#4a9a2a') }, undies: MAT.red, cape: MAT.goldS, shoes: { t: 'boot', m: MAT.purple } },
  stance: { hF: [12, -36], hB: [2, -38], iF: 'eggplant', aF: -1.1, eye: 'base' }, custom: D => ({
    tell: A(0.55, 12, t => { const p = P(Object.assign({}, D.stance, { hF: [-6, -74], aF: -2.6, mouth: 'grit', eye: 'angry' })); return [p, []]; }, 1),
    atk: A(0.4, 14, t => { const k = ease(Math.min(1, t / 0.12)); const a = lerpN(-2.6, 0.9, k); const p = P(Object.assign({}, D.stance, { hF: [4 + Math.cos(a) * 18, -46 + Math.sin(a) * 18], aF: a, mouth: 'shout' })); moveUp(p, 3 * k, 2 * k); return [p, k > 0.3 && t < 0.3 ? [arcFx(4, -46, 34, -2.6, a, [0xffffff, 0xe0b0ff, 0xa060ff], 3)] : []]; }) }) });
ENEMIES.alllate = enemyDef({ id: 'alllate', name: 'ALL LATE', hp: 240, size: 1.15, look: { skin: M('#ffd0d0', '#f0a0a8', '#c87080', '#a05060'), build: BUILDS.chubby, headFn: boarHead, top: { t: 'tank', m: MAT.denim }, bot: { t: 'pants', m: MAT.denim, belt: MAT.brown }, shoes: { t: 'boot', m: MAT.brown } },
  stance: { hF: [10, -30], hB: [-6, -30], eye: 'base', mouth: 'base' }, custom: D => ({
    talk: A(1.0, 10, t => { const p = P(Object.assign({}, D.stance, { hF: [16, -46], mouth: Math.floor(t * 8) % 2 ? 'open' : 'smile' })); return [p, []]; }, 1),
    tell: A(0.6, 12, t => { const p = P(Object.assign({}, D.stance, { mouth: 'shout' })); moveUp(p, -4, 4); p.fB = [-10, 0]; p.fF = [p.fF[0] + Math.sin(t * 30) * 2, 0]; return [p, [puff(-14, -3, 2 + (t % 0.3) * 8, M('#f0e0c0', '#c8b088', '#9a8060'))]]; }, 1),
    charge: A(0.36, 14, t => { const ph = t / 0.36 * Math.PI * 2, s = Math.sin(ph); const p = P(Object.assign({}, D.stance, { hF: [18, -30], hB: [-12, -32], mouth: 'shout' })); p.chest = [p.chest[0] + 6, p.chest[1] + 4]; p.head = [p.head[0] + 10, p.head[1] + 8]; p.fF = [6 + s * 12, -Math.max(0, Math.cos(ph)) * 6]; p.fB = [-5 - s * 12, -Math.max(0, -Math.cos(ph)) * 6]; return [p, []]; }, 1),
    throw: A(0.6, 12, t => { const k = ease(Math.min(1, t / 0.3)); const p = P(Object.assign({}, D.stance, { hF: [lerpN(-10, 24, k), lerpN(-66, -50, k)], iF: k < 0.9 ? 'jug' : null, mouth: 'shout' })); return [p, []]; }) }) });
// bosses reuse the playable kits (bigger)
const BOSSES = { vini: { size: 1.3, hp: 700 }, badalo: { size: 1.3, hp: 850 }, buolho: { size: 1.35, hp: 1000 } };

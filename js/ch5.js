// ===== CAPÍTULO 5: MY DREAM (escola) + chefe secreto George + Adilson refeito (cap. 3) =====
CHAPTERS.push({ n: 'CAP.5 MY DREAM', stages: ['5-1', '5-2', '5-3'] });
SECRET_NODES.push({ id: '5-S', after: '5-3', ch: 4, x: 440, y: 84 });
const UNI = M('#ffffff', '#eef4ee', '#bcd0bc', '#7a9a7a'), UNI_G = M('#7ae08a', '#1aa83a', '#0a7a26', '#064012'), SHORT_G = M('#5ac86a', '#1a8a2a', '#0a5a1a', '#043008');
function uniBits(px, T) { px.cap('uni1', T(-12, -50), T(13, -50), 1.6, UNI_G); px.cap('uni2', T(-12, -46), T(13, -46), 0.8, UNI_G); const b = T(6, -58); px.ell('esc', b[0], b[1], 1.6, 1.6, UNI_G); }
for (let v = 0; v < 3; v++) {
  ENEMIES['aluno' + v] = enemyDef({ id: 'aluno', name: 'Aluno Bagunceiro', hp: 26, look: { skin: [MAT.skinL, MAT.skinM, MAT.skinT][v], build: BUILDS.slim, hair: { t: ['messy', 'buzz', 'curly'][v], m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, mouth: 'grit' }, top: { t: 'tee', m: UNI, sleeve: 'short', logo: 0x1aa83a }, bot: { t: 'shorts', m: SHORT_G }, shoes: { t: 'sneaker', m: MAT.white } },
    stance: { hF: [12, -40], hB: [2, -40], eye: 'angry' }, custom: D => meleeAtk(D, 24) });
  ENEMIES['nerd' + v] = enemyDef({ id: 'nerd', name: 'Nerd do Estilingue', hp: 20, look: { skin: [MAT.skinM, MAT.skinL, MAT.skinT][v], build: BUILDS.slim, hair: { t: 'slick', m: MAT.hairBr }, face: { eyes: 'normal', glasses: 0x2a2a2a, mouth: 'open' }, top: { t: 'tee', m: UNI, sleeve: 'long', logo: 0x1aa83a }, bot: { t: 'pants', m: SHORT_G }, shoes: { t: 'sneaker', m: MAT.black } },
    stance: { hF: [10, -40], hB: [12, -42], iB: 'bow', aB: 0, eye: 'base' }, custom: D => ENEMIES['arqueiro' + v].custom(D) });
  ENEMIES['inspetor' + v] = enemyDef({ id: 'inspetor', name: 'Inspetor', hp: 34, look: { skin: [MAT.skinT, MAT.skinM, MAT.skinL][v], build: BUILDS.chubby, hair: { t: 'buzz', m: MAT.hairWh }, face: { eyes: 'normal', angryBrow: 1, stache: 0xd8d8d8, glasses: 0x2a2a2a }, top: { t: 'tee', m: M('#8ab0e0', '#4a70a8', '#2a4a7a', '#142a48'), sleeve: 'short' }, bot: { t: 'pants', m: MAT.khaki, belt: MAT.black }, shoes: { t: 'boot', m: MAT.black } },
    stance: { hF: [16, -42], hB: [6, -42], iF: 'pistol', aF: 0, eye: 'base' }, custom: D => ENEMIES['carabina' + v].custom(D) });
  ENEMIES['merendeira' + v] = enemyDef({ id: 'merendeira', name: 'Merendeira Brava', hp: 80, size: 1.15, look: { skin: [MAT.skinT, MAT.skinM, MAT.skinD || MAT.skinT][v], build: BUILDS.big, hair: { t: 'bun', m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, mouth: 'grit' }, top: { t: 'tee', m: MAT.white, sleeve: 'short' }, bot: { t: 'pants', m: MAT.white }, shoes: { t: 'boot', m: MAT.white } },
    stance: { hF: [16, -38], hB: [0, -38] }, custom: D => ({ tell: ENEMIES.lobisomem0.anims.tell, atk: ENEMIES.lobisomem0.anims.atk, charge: ENEMIES.lobisomem0.anims.charge }) });
  ENEMIES['enfermeiro' + v] = enemyDef({ id: 'enfermeiro', name: 'Enfermeiro Maluco', hp: 32, look: { skin: [MAT.skinL, MAT.skinT, MAT.skinM][v], build: BUILDS.athletic, hair: { t: 'messy', m: MAT.hairBk }, face: { eyes: 'wide', mouth: 'open' }, top: { t: 'jacket', m: MAT.white, sleeve: 'long', logo: 0xe02a2a }, bot: { t: 'pants', m: MAT.white }, shoes: { t: 'sneaker', m: MAT.white } },
    stance: { hF: [12, -40], hB: [2, -40], iF: 'cig', aF: -0.5, eye: 'angry' }, custom: D => meleeAtk(D, 28) });
}
RANGED_KINDS.push('nerd', 'inspetor'); HEAVY_KINDS.push('merendeira');
// mini-chefes
ENEMIES.valentao = enemyDef({ id: 'valentao', name: 'VALENTÕES', hp: 200, size: 1.2, look: { skin: MAT.skinM, build: BUILDS.big, hair: { t: 'buzz', m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, mouth: 'grit' }, top: { t: 'tee', m: UNI, sleeve: 'short', logo: 0x1aa83a }, bot: { t: 'shorts', m: SHORT_G }, shoes: { t: 'sneaker', m: MAT.black } },
  stance: { hF: [14, -40], hB: [4, -40], eye: 'angry' }, custom: D => meleeAtk(D, 30) });
ENEMIES.tia = enemyDef({ id: 'tia', name: 'TIA DA CANTINA', hp: 300, size: 1.25, look: { skin: MAT.skinT, build: BUILDS.chubby, hair: { t: 'bun', m: MAT.hairWh }, face: { eyes: 'normal', angryBrow: 1, mouth: 'shout' }, top: { t: 'tee', m: MAT.white, sleeve: 'short' }, bot: { t: 'pants', m: M('#ff9ab0', '#e04a6a', '#a02a44', '#501422') }, shoes: { t: 'flip' } },
  stance: { hF: [14, -40], hB: [4, -40], iF: 'jug', eye: 'base' }, custom: D => ENEMIES.lapude.custom(D) });
ENEMIES.catraca = enemyDef({ id: 'catraca', name: 'SEU CATRACA', hp: 320, size: 1.2, look: { skin: MAT.skinL, build: BUILDS.chubby, hair: { t: 'bald', m: MAT.hairWh }, face: { eyes: 'normal', angryBrow: 1, bigStache: 0xe8e4dc, glasses: 0x2a2a2a }, top: { t: 'tee', m: M('#8ab0e0', '#4a70a8', '#2a4a7a'), sleeve: 'short' }, bot: { t: 'pants', m: MAT.black, belt: MAT.black }, shoes: { t: 'boot', m: MAT.black } },
  stance: { hF: [16, -40], hB: [6, -40], iF: 'trabuco', aF: 0, eye: 'base' }, custom: D => ENEMIES.guapo.custom(D) });
Object.assign(MINI2, { valentao(e, dt) { if (!e.dl) { e.dl = 1; if (!S.enemies.some(o => o !== e && o.kind === 'valentao' && o.dieLine)) e.dieLine = 'A gente só queria o lanche...'; } return meleeMini(e, dt); },
  tia(e, dt) { e.dieLine = 'Leva uma coxinha, leva...'; e.mode = e.mode || 'tnt'; e.swT = (e.swT || 0) + dt; if (e.swT > 4) { e.swT = 0; e.mode = e.mode === 'tnt' ? 'mel' : 'tnt'; } return e.mode === 'tnt' ? gunMini(e, dt, 'tnt') : meleeMini(e, dt); },
  catraca(e, dt) { e.dieLine = 'Pode passar... pode passar.'; return gunMini(e, dt, 'spread'); } });
// ---------- chefes ----------
westChar('lu', { name: 'LU ASSASSINA', title: 'A Inspetora', col: [255, 60, 90], hp: 1, spd: 1, voice: 230 },
  { skin: M('#f8dcc4', '#e8bc9c', '#c09070', '#8a6448'), hair: { t: 'long', m: M('#5a2a1a', '#2a1008', '#160804', '#0a0402') }, face: { eyes: 'normal', angryBrow: 1, mouth: 'grit', glasses: 0x1a1a1a }, top: { t: 'jacket', m: M('#6a6a72', '#3a3a42', '#22222a', '#101014'), sleeve: 'long' }, bot: { t: 'pants', m: MAT.black }, shoes: { t: 'boot', m: MAT.black } }, FB.slim,
  { gF: [13, -58], gB: [-4, -56], eF: [16, -46], eB: [-12, -46], fL: [-10, 0], fR: [11, 0], iF: 'katana', aF: 0.9, y: 0.6 },
  (K, GU) => { const { FP, FK, pose } = K; const stab = A(0.32, 20, t => { const fr = FK([[0, {}], [0.1, { gF: [4, -60], aF: 2.6 }], [0.18, { gF: [32, -54], aF: 0, eF: null, tw: 0.5, x: 4 }], [0.24, { gF: [32, -54], aF: 0, eF: null, tw: 0.5, x: 4 }], [0.32, {}]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), t > 0.12 && t < 0.24 ? [smear([4, -60], [34, -54], 3, 0xffffff)] : []]; });
    return { idle: A(1.8, 12, t => [FP({ y: -Math.abs(Math.sin(t * 3)) }, { eye: 'angry', mouth: 'flat' }), []], 1), atk1: stab, atk2: stab,
      strong: A(0.5, 20, t => { const fr = FK([[0, {}], [0.15, { cr: 6 }], [0.3, { x: 14, gF: [36, -50], aF: 0.1, eF: null, tw: 0.8 }], [0.5, {}]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), []]; }),
      special: A(1.2, 12, t => [FP({ gF: [24, -72], eF: null, aF: -0.6, gB: [22, -66], eB: null, crossTop: 1 }, { mouth: 'shout', eye: 'angry' }), []], 1),
      taunt: A(1.4, 12, t => [FP({ gF: [10, -82], eF: [16, -66], iF: null }, { mouth: 'open', eye: 'angry' }), []], 1) }; });
const NILDA_TOP = M('#ffb0d0', '#ff5a9a', '#c02a6a', '#600e34');
westChar('nilda', { name: 'NILDA', title: 'A Diretora', col: [255, 110, 170], hp: 1, spd: 1, voice: 160 },
  { skin: MAT.skinM, hair: { t: 'bun', m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, mouth: 'shout', glasses: 0x8a2a5a }, top: { t: 'tee', m: NILDA_TOP, sleeve: 'short' }, bot: { t: 'pants', m: MAT.black }, shoes: { t: 'boot', m: MAT.black } }, FB.fat,
  { gF: [15, -46], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-10, 0], fR: [11.5, 0], y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(2, 12, t => { const s = Math.sin(t / 2 * Math.PI * 2), br = (s + 1) / 2; return [FP({ br, y: -br * 0.4, bellyY: br }, { eye: 'angry', mouth: 'shout' }), []]; }, 1),
    atk1: A(0.4, 16, t => { const fr = FK([[0, {}], [0.15, { gB: [-14, -62] }], [0.25, { gB: [32, -54], eB: null, crossTop: 1, tw: 0.9, x: 4 }], [0.4, {}]], t); return [pose(fr, { mouth: 'shout' }), []]; }), atk2: A(0.4, 16, t => [FP({ gF: [30, -50], eF: null, x: 4 }, { mouth: 'shout' }), []]),
    strong: A(0.8, 16, t => { const sp = t * 18; return [FP({ cr: 14, rot: sp, y: -6, gF: [8, -40], gB: [-8, -40], eF: null, eB: null, fL: [-4, -10], fR: [6, -10] }, { mouth: 'shout', eye: 'closed' }), []]; }, 1),
    special: A(1.2, 12, t => { const k = Math.sin(Math.min(1, t / 1.2) * Math.PI); return [FP({ y: -30 * k, gF: [16, -94], eF: [22, -76], gB: [-14, -92], eB: [-20, -74], bellyY: 2 }, { mouth: 'shout', eye: 'wide' }), []]; }),
    taunt: A(1.6, 12, t => [FP({ gF: [10, -36], gB: [-8, -36], bellyY: Math.abs(Math.sin(t * 8)) * 2 }, { mouth: 'open', eye: 'closed' }), []], 1) }; });
// a Sil é a segunda forma: mesmo corpo, roupa e cabelo novos
westChar('sil', { name: 'SIL', title: 'A Segunda Forma', col: [140, 90, 255], hp: 1, spd: 1, voice: 140 },
  { skin: MAT.skinM, hair: { t: 'long', m: M('#c8a0ff', '#8a4aff', '#5a24c4', '#2e1078') }, face: { eyes: 'glow', angryBrow: 1, mouth: 'shout' }, top: { t: 'tank', m: M('#b08aff', '#6a3ad0', '#40208a', '#200e48') }, bot: { t: 'pants', m: MAT.black }, shoes: { t: 'boot', m: MAT.black } }, FB.fat,
  { gF: [15, -46], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-10, 0], fR: [11.5, 0], y: 0 }, (K, GU) => Object.assign({}, CHARS.nilda.anims));
westChar('soro', { name: 'SORO FISIOLÓGICO', title: 'O Pescador', col: [90, 200, 255], hp: 1, spd: 1, voice: 100 },
  { skin: M('#e8f4ff', '#c8e0f4', '#94b4d0', '#5a7a98'), hair: { t: 'bald', m: MAT.hairWh }, face: { eyes: 'normal', mouth: 'smile', goldTooth: 1 }, top: { t: 'tank', m: M('#ffffff', '#e8f0f8', '#b8c8d8', '#7a8a9a') }, bot: { t: 'shorts', m: M('#8ad0ff', '#2a8ad0', '#145a8a', '#082e48') }, shoes: { t: 'flip' } }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-11, 0], fR: [13, 0], iF: 'hoe', aF: -0.2, y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(2, 12, t => [FP({ y: -Math.abs(Math.sin(t * 2)) }, { eye: 'normal', mouth: 'smile' }), []], 1),
    atk1: A(0.4, 16, t => { const fr = FK([[0, {}], [0.15, { gF: [6, -86], aF: -2.4 }], [0.28, { gF: [34, -50], aF: 0.4, eF: null, x: 4 }], [0.4, {}]], t); return [pose(fr, { mouth: 'shout' }), []]; }), atk2: A(0.4, 16, t => [FP({ gB: [32, -54], eB: null, crossTop: 1, iB: 'banana', tw: 0.9, x: 4 }, { mouth: 'shout' }), []]),
    strong: A(0.6, 16, t => [FP({ gF: [30, -70], aF: -0.8, eF: null, tw: 0.4 }, { mouth: 'shout', eye: 'wide' }), []], 1),
    special: A(1.2, 12, t => [FP({ gF: [16, -94], eF: [22, -76], aF: -1.57, gB: [-14, -60] }, { mouth: 'open', eye: 'glow' }), []], 1),
    taunt: A(1.6, 12, t => [FP({ gF: [10, -40], gB: [-8, -60], eB: [-14, -50] }, { mouth: 'smile', eye: 'closed' }), []], 1) }; });
westChar('george', { name: 'GEORGE', title: 'O Riquinho', col: [120, 255, 120], hp: 1, spd: 1, voice: 130 },
  { skin: MAT.skinL, hair: { t: 'slick', m: M('#fff0a0', '#e8c860', '#b89430', '#6a5214') }, face: { eyes: 'normal', mouth: 'smile', glasses: 0x0a0a0a, goldTooth: 1 }, top: { t: 'suit', m: M('#8affa0', '#2ac84a', '#148a2a', '#084a14'), m2: MAT.white, tie: MAT.goldS, sleeve: 'long' }, bot: { t: 'pants', m: M('#8affa0', '#2ac84a', '#148a2a', '#084a14') }, shoes: { t: 'boot', m: MAT.white }, goldGun: 1 }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-11, 0], fR: [13, 0], y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(2, 12, t => [FP({ y: -Math.abs(Math.sin(t * 2)) * 0.6 }, { eye: 'normal', mouth: 'smile' }), []], 1),
    atk1: A(0.36, 16, t => { const fr = FK([[0, {}], [0.12, { gF: [10, -70] }], [0.22, { gF: [34, -60], eF: null, x: 3 }], [0.36, {}]], t); return [pose(fr, { mouth: 'open' }), []]; }), atk2: A(0.36, 16, t => [FP({ gB: [34, -60], eB: null, crossTop: 1, tw: 0.9 }, { mouth: 'open' }), []]),
    strong: A(0.8, 16, t => { const fr = FK([[0, {}], [0.3, { gF: [14, -100], gB: [-8, -98], eF: [18, -78], eB: [-12, -76], iF: 'axe', aF: -1.6 }], [0.45, { gF: [30, -14], gB: [24, -14], eF: null, eB: null, crossTop: 1, cr: 12, iF: 'axe', aF: 0.8 }], [0.8, { gF: [30, -14], gB: [24, -14], eF: null, eB: null, crossTop: 1, cr: 12, iF: 'axe', aF: 0.8 }]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), []]; }),
    special: A(1.2, 12, t => [FP({ gF: [20, -90], eF: [24, -72], gB: [-14, -88], eB: [-20, -70] }, { mouth: 'open', eye: 'closed' }), []], 1),
    taunt: A(1.6, 12, t => [FP({ gF: [14, -60], gB: [-8, -40] }, { mouth: 'smile', eye: 'normal' }), []], 1) }; });
Object.assign(BOSSES, { lu: { size: 1.25, hp: 1150 }, nilda: { size: 1.4, hp: 1400 }, soro: { size: 1.3, hp: 1350 }, george: { size: 1.3, hp: 1700 } });
Object.assign(SPEAKERS, { 'LU ASSASSINA': { pitch: 230, col: '#ff5a7a' }, NILDA: { pitch: 160, col: '#ff7ab8' }, SIL: { pitch: 140, col: '#b08aff' }, 'SORO FISIOLÓGICO': { pitch: 100, col: '#8ad0ff' }, GEORGE: { pitch: 130, col: '#7aff8a' }, 'VALENTÕES': { pitch: 120, col: '#7ae08a' }, 'TIA DA CANTINA': { pitch: 200, col: '#ff9ab0' }, 'SEU CATRACA': { pitch: 80, col: '#8ab0e0' } });
Object.assign(SPEAKER_SRC, { 'LU ASSASSINA': ['c', 'lu'], NILDA: ['c', 'nilda'], SIL: ['c', 'sil'], 'SORO FISIOLÓGICO': ['c', 'soro'], GEORGE: ['c', 'george'], 'VALENTÕES': ['e', 'valentao'], 'TIA DA CANTINA': ['e', 'tia'], 'SEU CATRACA': ['e', 'catraca'] });
Object.assign(B45, {
  lu: { keep: 70, pats: ['dash', 'slash', 'knives', 'dash'], pats2: ['dash', 'knives', 'slash', 'summon', 'dash'], summon: ['aluno', 'nerd'], atkLine: 'Essa faca já reprovou mais aluno que prova de matemática!', half: 'Ninguém sai antes de bater o sinal!', anim: { dash: 'strong', slash: 'atk1', knives: 'special', summon: 'taunt' } },
  nilda: { keep: 90, pats: ['roll', 'slam', 'roll', 'summon'], pats2: ['roll', 'slam', 'roll', 'roll'], summon: ['aluno', 'inspetor'], atkLine: 'Diretoria? Eu SOU a diretoria!', half: 'A Nilda acabou. Agora é a Sil!', anim: { roll: 'strong', slam: 'special', summon: 'taunt' }, onHalf: e => { e.D = CHARS.sil; e.look = CHARS.sil.skins[0][1]; e.key = 'sil'; B45.nilda.atkLine = 'A Sil não rola. A Sil ATROPELA!'; addFx({ k: 'banner', txt: 'SEGUNDA FORMA: SIL', col: '#b08aff' }); } },
  soro: { keep: 100, pats: ['hook', 'fish', 'knives', 'hook'], pats2: ['hook', 'fish', 'fish', 'knives'], half: 'MODO ATAQUE! Dente de diamante não quebra!', anim: { hook: 'strong', fish: 'atk2', knives: 'special' }, onHalf: e => { e.look = Object.assign({}, e.look, { face: Object.assign({}, e.look.face, { eyes: 'glow', glowCol: 0xff2a2a }) }); e.key = 'soro2'; } },
  george: { keep: 120, pats: ['money', 'money', 'summon', 'shoot'], pats2: ['hammer', 'money', 'hammer', 'summon'], summon: ['aluno', 'valentao'], half: 'Acabou a mesada. Agora é a marreta 25!', anim: { money: 'special', summon: 'taunt', shoot: 'atk1', hammer: 'strong' } },
});
B45PRE.x_roll = (e, p) => { e.face = Math.sign(p.x - e.x) || 1; e.ty = p.y; warnLine(S.camX, S.camX + GW, p.y, 26, 0.7); if (Math.random() < 0.35) bark(e, B45.nilda.atkLine, '#ff7ab8'); };
B45PAT.x_roll = (e, dt, p, done) => { if (e.stT > 0.7 && e.stT < 2.2) { e.y = lerp(e.y, e.ty, dt * 8); e.x += e.face * 300 * dt; if (e.x < S.camX + 30 || e.x > S.camX + GW - 30) { e.face *= -1; S.shake = 6; crater(e.x, e.y, 14); } for (const q of S.players) if (Math.abs(q.x - e.x) < 34 && Math.abs(q.y - e.y) < 18 && !(q.rollHit > 0)) { q.rollHit = 0.6; dmgPlayer(q, 14, e.face, true, e); q.kb = e.face * 240; } } for (const q of S.players) if (q.rollHit > 0) q.rollHit -= dt; if (e.stT > 2.3) done(1.2); };
B45PRE.x_slam = (e, p) => { e.tx = p.x; e.ty = p.y; warnCircle(p.x, p.y, 60, 1.0); };
B45PAT.x_slam = (e, dt, p, done) => { if (e.stT < 1.0) { e.x = lerp(e.x, e.tx, dt * 3); e.y = lerp(e.y, e.ty, dt * 3); } if (e.stT > 1.0 && !e.hitDone) { e.hitDone = 1; boom(e.x, e.y, 70, 18, 1, 1.2); crater(e.x, e.y, 30); S.shake = 12; for (const q of S.players) if (Math.hypot(q.x - e.x, (q.y - e.y) * 2) < 90) q.kb = (Math.sign(q.x - e.x) || 1) * 220; } if (e.stT > 1.5) done(); };
B45PRE.x_hook = (e, p) => { e.tgt = p; warnLine(e.x, e.x + e.face * 260, p.y, 14, 0.5); };
B45PAT.x_hook = (e, dt, p, done) => { const q = e.tgt; if (e.stT > 0.5 && !e.hitDone) { e.hitDone = 1; if (q && Math.abs(q.y - e.y) < 26 && (q.x - e.x) * e.face > 0 && Math.abs(q.x - e.x) < 280) { bark(e, 'Fisgado!', '#8ad0ff'); e.hooked = q; dmgPlayer(q, 6, -e.face, false, e); } else SFX.slash(); } if (e.hooked && e.stT < 1.1) { const h = e.hooked; h.x = lerp(h.x, e.x + e.face * 30, dt * 6); h.y = lerp(h.y, e.y, dt * 6); } if (e.stT > 1.1 && e.hooked) { const h = e.hooked; e.hooked = null; dmgPlayer(h, 10, e.face, true, e); h.kb = e.face * 200; } if (e.stT > 1.4) done(); };
B45PRE.x_fish = (e, p) => { if (Math.random() < 0.5) bark(e, 'Toma peixada!', '#8ad0ff'); };
B45PAT.x_fish = (e, dt, p, done, eproj, hitPl) => { e.face = Math.sign(p.x - e.x) || e.face; if (e.stT < 0.6) { e.x += clamp(p.x - e.face * 30 - e.x, -1, 1) * 100 * dt; e.y = lerp(e.y, p.y, dt * 4); } if (e.stT > 0.6 && !e.hitDone) { e.hitDone = 1; SFX.punch(); hitPl(50, 16, e.phase2 ? 16 : 12, true); } if (e.stT > 1.0) done(); };
B45PAT.x_knives = (e, dt, p, done, eproj) => { if (e.stT > 0.4 && e.n < 3 && e.stT > 0.4 + e.n * 0.22) { e.n++; for (let k = -2; k <= 2; k++) eproj(e.kind === 'soro' ? 'eorb' : 'ebullet', k * 45, 260, 6, 50); SFX.slash(); } if (e.stT > 1.3) done(); };
B45PRE.x_money = (e, p) => { if (Math.random() < 0.5) bark(e, 'Toma dinheiro! Toma o troco!', '#7aff8a'); };
B45PRE.x_hammer = (e, p) => { e.tx = p.x; e.ty = p.y; warnCircle(clamp(p.x, S.camX + 40, S.camX + GW - 40), p.y, 80, 0.9); };
B45PAT.x_hammer = (e, dt, p, done) => { if (e.stT < 0.9) { e.x = lerp(e.x, e.tx - e.face * 20, dt * 2.5); e.y = lerp(e.y, e.ty, dt * 3); } if (e.stT > 0.9 && !e.hitDone) { e.hitDone = 1; const x = clamp(e.tx, S.camX + 40, S.camX + GW - 40); boom(x, e.ty, 80, 22, 1, 1.4); crater(x, e.ty, 34); bigDestruction(x, e.ty, 1); S.shake = 14; for (const q of S.players) if (Math.hypot(q.x - x, (q.y - e.ty) * 2) < 110) q.kb = (Math.sign(q.x - x) || 1) * 260; } if (e.stT > 1.6) done(1.4); };
B45.lu.anim.knives = 'special'; B45.soro.anim.knives = 'special';
// ---------- fases ----------
const M5 = 'MICANCA';
Object.assign(STAGE_DATA, {
  '5-1': { name: 'PÁTIO DO RECREIO', music: 'ch5a', len: 2600, shopX: 1260, enemies: ['aluno', 'nerd', 'inspetor'], vendor: ['moscou', 'chacal'],
    intro: [[M5, 'Escola My Dream... dizem que a merenda aqui é de morrer.'], ['JP FARMADOR', 'Uniforme verde e branco? Tô parecendo um pé de alface.'], ['XIXO', 'Voltar pra escola... eu era o nerd que apanhava. Hoje eu bato.']],
    waves: [{ x: 260, e: [['aluno', 1], ['aluno', -1], ['nerd', 1]] }, { x: 700, e: [['aluno', 1], ['inspetor', 1], ['aluno', -1], ['nerd', -1]] }, { x: 1600, e: [['inspetor', 1], ['aluno', -1], ['nerd', 1], ['aluno', 1], ['aluno', -1]] },
      { x: 1900, mini: 'valentao', count: 2, say: [['VALENTÕES', 'Ô novato! Passa o lanche!'], ['VALENTÕES', 'Aqui no recreio quem manda é nós!'], ['ABILABA', 'Recreio de vocês acabou agora.']] },
      { x: 2200, e: [['aluno', 1], ['inspetor', -1], ['nerd', 1], ['aluno', -1], ['nerd', -1]], say: [['XIXO', 'Lu Assassina? Na minha época a mais perigosa era a inspetora.']] }, { x: 2350, boss: 'lu' }],
    bossIntro: [['LU ASSASSINA', 'Silêncio no corredor! Quem corre, eu corto.'], ['SIMÃO', 'Corro, sim. A senhora que me alcance!']],
    bossOutro: [['LU ASSASSINA', 'Tá bom... tá todo mundo dispensado.'], ['THAIGO', 'Chegou o Thaigo! Soco é bom, mas chute é melhor.']] },
  '5-2': { name: 'CANTINA E DIRETORIA', music: 'ch5b', len: 2600, shopX: 1260, enemies: ['aluno', 'merendeira', 'nerd'], vendor: ['moscou', 'chacal'],
    intro: [['MR. DELÍCIA', 'Cheiro de coxinha... isso é armadilha, rapaziada.'], ['XIXO', 'Tem alguma coisa me chamando... lá no fundo do laboratório.']],
    waves: [{ x: 260, e: [['aluno', 1], ['aluno', -1], ['merendeira', 1]] }, { x: 700, e: [['nerd', 1], ['aluno', 1], ['merendeira', -1], ['aluno', -1]], say: [['XIXO FORCE', 'Senti uma perturbação na escola.'], ['CHAPA', 'Xixo?! Que roupa é essa, rapaz?'], ['XIXO FORCE', 'Não é roupa, Chapa. É um caminho.']] }, { x: 1600, e: [['merendeira', 1], ['nerd', -1], ['aluno', 1], ['aluno', -1], ['nerd', 1]] },
      { x: 1900, mini: 'tia', say: [['TIA DA CANTINA', 'Hoje o cardápio é porrada com feijão!']] },
      { x: 2200, e: [['aluno', 1], ['merendeira', -1], ['nerd', 1], ['aluno', -1], ['merendeira', 1]] }, { x: 2350, boss: 'nilda' }],
    bossIntro: [['NILDA', 'Sai da frente que lá vem a Nilda rolando!']],
    bossOutro: [['SIL', 'Tô de dieta... a partir de segunda.'], ['XIXO FORCE', 'Que o sinal esteja com vocês. Vou junto.']] },
  '5-3': { name: 'ENFERMARIA E LABORATÓRIO', music: 'ch5c', len: 2600, shopX: 1260, enemies: ['enfermeiro', 'nerd', 'inspetor'], vendor: ['moscou', 'chacal'],
    intro: [['XIXO FORCE', 'Esse soro tem uma energia ruim. Fiquem atrás de mim.']],
    waves: [{ x: 260, e: [['enfermeiro', 1], ['enfermeiro', -1], ['nerd', 1]] }, { x: 700, e: [['inspetor', 1], ['enfermeiro', 1], ['nerd', -1], ['enfermeiro', -1]], say: [['ALEMÃO', 'Ach! Quem chamou o Alemão?'], ['MR. DELÍCIA', 'Ninguém chamou, mas tu chegou na hora certa.']] }, { x: 1600, e: [['enfermeiro', 1], ['inspetor', -1], ['nerd', 1], ['enfermeiro', -1], ['inspetor', 1]] },
      { x: 1900, mini: 'catraca', say: [['SEU CATRACA', 'Sem carteirinha não entra!'], ['JP FARMADOR', 'Carteirinha eu não tenho, mas tenho mão.'], ['XIXO FORCE', 'Não precisa de catraca. A Força abre a porta.']] },
      { x: 2200, e: [['enfermeiro', 1], ['nerd', -1], ['inspetor', 1], ['enfermeiro', -1], ['nerd', 1]] }, { x: 2350, boss: 'soro' }],
    bossIntro: [['SORO FISIOLÓGICO', 'Tá com sede? Toma soro!']],
    bossOutro: [['SORO FISIOLÓGICO', 'Vou... vou me reidratar.'], ['ALEMÃO', 'Gut. Organizado e armado: agora sou da turma.']] },
  '5-S': { name: 'TERRAÇO DO GEORGE', music: 'ch5g', len: 900, shopX: -999, enemies: ['aluno'], secret: 'george', intro: [[M5, 'Tem alguém jogando dinheiro do terraço da escola...'], ['CHAPA', 'Dinheiro caindo do céu? Isso é armadilha ou presente?']],
    waves: [{ x: 240, boss: 'george' }], bossIntro: [['GEORGE', 'Quanto custa a tua dignidade? Eu pago.'], ['ABILABA', 'Dinheiro na cara dói mais que soco!']],
    bossOutro: [['GEORGE', 'Dinheiro não compra tudo... só quase tudo.'], ['CHAPA', 'Escola boa é essa: a gente apanha e ainda aprende.'], ['XIXO FORCE', 'A escola me ensinou matemática. A Força ensinou o resto.']] },
});
const CH5_END = [[M5, 'Capítulo My Dream concluído! Thaigo, Xixo Force e Alemão no time.'], ['THAIGO', 'Thaigo na área. Quem vai levar o primeiro chute?'], ['ALEMÃO', 'Perfekt.'], [M5, 'E dizem que tem alguém jogando dinheiro do terraço...']];
// ---------- cenários da escola ----------
function makeCh5(id) { const S0 = { id, ch5: 1, len: id === '5-S' ? 900 : 2600, glows: [] }; const kind = { '5-1': 'patio', '5-2': 'cantina', '5-3': 'lab', '5-S': 'roof' }[id]; S0.kind = kind; const inside = kind === 'cantina' || kind === 'lab';
  const [sky, sg] = cnv(GW, FLOOR_Y + 10); const gr = sg.createLinearGradient(0, 0, 0, FLOOR_Y);
  if (kind === 'roof') { gr.addColorStop(0, '#1a1440'); gr.addColorStop(0.6, '#e8608a'); gr.addColorStop(1, '#ffc070'); } else if (inside) { gr.addColorStop(0, '#e8ece0'); gr.addColorStop(1, '#d0d8c8'); } else { gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#d8f0ff'); }
  sg.fillStyle = gr; sg.fillRect(0, 0, GW, FLOOR_Y + 10); S0.sky = sky;
  const [mid, mg] = cnv(2400, 236); S0.midW = 2400;
  if (kind === 'patio' || kind === 'roof') { let x = 0, i = 0; while (x < 2400) { const w = 220, top = kind === 'roof' ? 120 : 70;
      mg.fillStyle = '#f4f0e4'; mg.fillRect(x, top, w, 236 - top); mg.fillStyle = '#1aa83a'; mg.fillRect(x, top, w, 8); mg.fillRect(x, 200, w, 8); mg.fillStyle = '#0a7a26'; mg.fillRect(x, top + 8, w, 2);
      for (let r = 0; r < (kind === 'roof' ? 2 : 3); r++) for (let k = 0; k < 6; k++) { const wx = x + 10 + k * 35, wy = top + 18 + r * 40; mg.fillStyle = kind === 'roof' ? (hsh(i * 9 + k + r) > 0.5 ? '#ffd890' : '#2a2a40') : '#8ac8f0'; mg.fillRect(wx, wy, 24, 26); mg.fillStyle = '#ffffff'; mg.fillRect(wx + 11, wy, 2, 26); mg.fillRect(wx, wy + 12, 24, 2); if (kind === 'roof' && hsh(i * 9 + k + r) > 0.5) S0.glows.push({ x: wx + 12, y: wy + 13, c: '#ffc860', r: 18 }); }
      if (i % 3 === 0) { mg.fillStyle = '#0a7a26'; mg.fillRect(x + 60, top - 14, 100, 14); pixText(mg, 'ESCOLA MY DREAM', x + 64, top - 11, '#ffffff', 6); }
      if (kind === 'patio') { mg.fillStyle = '#5a3a1a'; mg.fillRect(x + w + 10, 170, 6, 66); mg.fillStyle = '#3a9a3a'; mg.beginPath(); mg.arc(x + w + 13, 160, 24, 0, 7); mg.fill(); mg.fillStyle = '#4ab04a'; mg.beginPath(); mg.arc(x + w + 6, 150, 14, 0, 7); mg.fill(); if (i % 2) { mg.fillStyle = '#c8ccd4'; mg.fillRect(x + w + 30, 150, 3, 86); mg.fillStyle = '#ffffff'; mg.fillRect(x + w + 24, 140, 18, 12); mg.strokeStyle = '#ff6a2a'; mg.beginPath(); mg.ellipse(x + w + 33, 154, 6, 2, 0, 0, 7); mg.stroke(); } }
      x += w + 50; i++; } }
  else { let x = 0, i = 0; mg.fillStyle = kind === 'lab' ? '#e8f0f4' : '#f0e8d0'; mg.fillRect(0, 0, 2400, 236); for (let ty = 120; ty < 236; ty += 10) for (let tx = (ty / 10) % 2 ? 0 : 10; tx < 2400; tx += 20) { mg.fillStyle = kind === 'lab' ? 'rgba(90,140,180,0.15)' : 'rgba(26,168,58,0.18)'; mg.fillRect(tx, ty, 19, 9); }
    mg.fillStyle = kind === 'lab' ? '#5a9ac8' : '#1aa83a'; mg.fillRect(0, 112, 2400, 6);
    while (x < 2400) { if (kind === 'cantina') { if (i % 2 === 0) { mg.fillStyle = '#2a3a2a'; mg.fillRect(x + 20, 30, 120, 60); mg.fillStyle = '#c8a070'; mg.fillRect(x + 16, 26, 128, 4); pixText(mg, 'CARDÁPIO', x + 40, 36, '#ffffff', 6); for (let k = 0; k < 4; k++) pixText(mg, ['ARROZ', 'FEIJÃO', 'COXINHA', 'SUCO'][k], x + 28, 50 + k * 9, '#ffe080', 6); } else { mg.fillStyle = '#c8ccd4'; mg.fillRect(x, 150, 160, 50); mg.fillStyle = '#8a8e96'; mg.fillRect(x, 150, 160, 4); for (let k = 0; k < 4; k++) { mg.fillStyle = '#5a5e66'; mg.fillRect(x + 8 + k * 38, 140, 28, 10); mg.fillStyle = ['#ffe060', '#8a5a2a', '#ff9a3a', '#ffffff'][k]; mg.fillRect(x + 10 + k * 38, 138, 24, 4); } } }
      else { if (i % 2 === 0) { mg.fillStyle = '#ffffff'; mg.fillRect(x + 40, 30, 50, 50); mg.fillStyle = '#e02a2a'; mg.fillRect(x + 58, 38, 14, 34); mg.fillRect(x + 48, 48, 34, 14); } else { mg.fillStyle = '#8a9aa8'; mg.fillRect(x, 120, 150, 70); for (let k = 0; k < 5; k++) { const fx2 = x + 14 + k * 26; mg.fillStyle = ['#5aff8a', '#5ac8ff', '#ff5ac8', '#ffe05a', '#b07aff'][k]; mg.fillRect(fx2, 100, 10, 20); mg.fillStyle = '#ffffff'; mg.fillRect(fx2 + 3, 92, 4, 8); S0.glows.push({ x: fx2 + 5, y: 110, c: ['#5aff8a', '#5ac8ff', '#ff5ac8', '#ffe05a', '#b07aff'][k], r: 16 }); } } }
      mg.fillStyle = '#6a4a2a'; mg.fillRect(x + 170, 150, 30, 86); mg.fillStyle = '#8a6a4a'; mg.fillRect(x + 172, 152, 26, 82); mg.fillStyle = '#ffd040'; mg.fillRect(x + 192, 192, 3, 3); x += 220; i++; } }
  S0.mid = mid;
  const [near, ng] = cnv(2400, 80); ng.fillStyle = inside ? '#b8b0a0' : kind === 'roof' ? '#8a8a94' : '#c8b8a0'; ng.fillRect(0, 70, 2400, 10);
  for (let i = 0; i < 14; i++) { const x = i * 170 + 40; if (kind === 'patio') { ng.fillStyle = '#1aa83a'; ng.fillRect(x, 52, 60, 4); ng.fillStyle = '#5a3a1a'; ng.fillRect(x + 4, 56, 3, 14); ng.fillRect(x + 53, 56, 3, 14); } else if (kind === 'roof') { ng.fillStyle = '#5a5a64'; ng.fillRect(x, 40, 30, 30); ng.fillStyle = '#3a3a44'; ng.fillRect(x + 4, 44, 22, 22); } else { ng.fillStyle = '#c8a070'; ng.fillRect(x, 50, 44, 5); ng.fillStyle = '#5a5a64'; ng.fillRect(x + 2, 55, 3, 15); ng.fillRect(x + 39, 55, 3, 15); } }
  S0.near = near;
  const [floor, flg] = cnv(64, FLOOR_H); for (let y = 0; y < FLOOR_H; y++) { const k = y / FLOOR_H; flg.fillStyle = kind === 'patio' ? `rgb(${190 - k * 50},${180 - k * 50},${160 - k * 44})` : kind === 'roof' ? `rgb(${120 - k * 40},${116 - k * 40},${130 - k * 40})` : `rgb(${226 - k * 50},${222 - k * 50},${210 - k * 46})`; flg.fillRect(0, y, 64, 1); }
  if (inside) for (let y = 0; y < FLOOR_H; y += 16) for (let x = (y / 16) % 2 ? 0 : 16; x < 64; x += 32) { flg.fillStyle = kind === 'lab' ? 'rgba(90,140,180,0.12)' : 'rgba(26,168,58,0.12)'; flg.fillRect(x, y, 16, 16); }
  else if (kind === 'patio') { flg.fillStyle = 'rgba(255,255,255,0.5)'; flg.fillRect(0, 50, 64, 2); }
  S0.floor = floor; STAGES[id] = S0; return S0; }
function drawCh5Back(S0, g, camX, t) { const k = S0.kind; g.drawImage(S0.sky, 0, 0);
  if (k === 'patio') { g.fillStyle = '#fffad0'; g.beginPath(); g.arc(400 - camX * 0.01, 30, 14, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { const x = ((i * 160 - camX * 0.05 + t * 4) % 800 + 800) % 800 - 80; g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x, 22 + (i % 3) * 12, 26, 8, 0, 0, 7); g.fill(); } }
  if (k === 'roof') { g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(360, 90, 18, 0, 7); g.fill(); glowAt(g, 360, 90, 80, '#ffb070', 0.4); }
  const mX = camX * 0.4; tileX(g, S0.mid, camX, 0.4, FLOOR_Y - 236); const wrap = v => { let q = ((v - mX) % S0.midW + S0.midW) % S0.midW; return q > GW + 60 ? q - S0.midW : q; };
  for (const L of S0.glows) { const x = wrap(L.x); if (x < -40 || x > GW + 40) continue; glowAt(g, x, FLOOR_Y - 236 + L.y, L.r, L.c, 0.2); }
  tileX(g, S0.near, camX, 1, FLOOR_Y - 80); tileX(g, S0.floor, camX, 1, FLOOR_Y);
  if (k === 'roof') for (let i = 0; i < 16; i++) { const x = ((i * 31 + t * 30) % (GW + 20)) - 10, y = ((i * 47 + t * 40) % 160); g.fillStyle = '#5aff7a'; g.fillRect(Math.floor(x + Math.sin(t * 3 + i) * 8), Math.floor(y), 5, 3); } }
function drawCh5Front(S0, g, camX, t) { if (S0.kind === 'lab') { g.fillStyle = 'rgba(120,220,255,0.04)'; g.fillRect(0, 0, GW, GH); } if (S0.kind === 'roof') { g.fillStyle = 'rgba(255,120,80,0.06)'; g.fillRect(0, 0, GW, GH); } }
{ const _ms = makeStage; makeStage = function (id, IMG) { if (!STAGES[id] && id[0] === '5') return makeCh5(id); return _ms(id, IMG); }; }
{ const _db = drawStageBack, _df = drawStageFront; drawStageBack = function (S0, g, camX, t) { if (S0.ch5) return drawCh5Back(S0, g, camX, t); return _db(S0, g, camX, t); }; drawStageFront = function (S0, g, camX, t) { if (S0.ch5) return drawCh5Front(S0, g, camX, t); return _df(S0, g, camX, t); }; }
function buildMap5() { const [c, g] = cnv(GW, GH); g.fillStyle = '#8ad0ff'; g.fillRect(0, 0, GW, GH); g.fillStyle = '#7ac860'; g.fillRect(0, 120, GW, GH - 120); for (let i = 0; i < 300; i++) { g.fillStyle = hsh(i) > 0.5 ? '#6ab850' : '#8ad870'; g.fillRect(hsh(i + 1) * GW, 124 + hsh(i + 2) * 70, 3, 2); }
  g.fillStyle = '#f4f0e4'; g.fillRect(60, 50, 360, 80); g.fillStyle = '#1aa83a'; g.fillRect(60, 50, 360, 8); g.fillRect(60, 118, 360, 6); for (let k = 0; k < 10; k++) { g.fillStyle = '#8ac8f0'; g.fillRect(72 + k * 34, 66, 20, 18); g.fillRect(72 + k * 34, 92, 20, 18); } g.fillStyle = '#0a7a26'; g.fillRect(180, 32, 120, 18); pixText(g, 'MY DREAM', 206, 37, '#fff');
  pixText(g, 'PÁTIO', 82, 182, '#1a3a10'); pixText(g, 'CANTINA', 214, 182, '#1a3a10'); pixText(g, 'LABORATÓRIO', 344, 182, '#1a3a10'); return c; }
function drawMapAnim5(t) { for (let i = 0; i < 4; i++) { const x = 100 + ((t * 30 + i * 90) % 300); G.fillStyle = '#ffffff'; G.fillRect(x, 150 + Math.abs(Math.sin(t * 6 + i)) * -6, 3, 5); } }
// ---------- Adilson refeito (fase 3-1): velho de látex preto com o Cid na coleira ----------
ENEMIES.zeboteco = enemyDef({ id: 'zeboteco', name: 'ADILSON', hp: 260, size: 1.12, look: { skin: MAT.skinL, build: BUILDS.chubby, hair: { t: 'slick', m: M('#fff6c0', '#f0d870', '#c0a040', '#7a6420') }, face: { eyes: 'normal', glasses: 0x0a0a0a, beard: 0xe8e0c0, angryBrow: 1, mouth: 'grit' }, top: { t: 'tee', m: M('#5a5a66', '#1a1a20', '#0a0a0e', '#000000'), sleeve: 'long' }, bot: { t: 'pants', m: M('#5a5a66', '#1a1a20', '#0a0a0e', '#000000'), belt: MAT.goldS }, shoes: { t: 'boot', m: MAT.black } },
  stance: { hF: [18, -40], hB: [8, -40], iF: 'trabuco', aF: 0, eye: 'angry' }, custom: D => ENEMIES.guapo.custom(D) });
ENEMIES.cidenemy = { id: 'cidenemy', name: 'CID', hp: 120, size: 1, sheetChar: 1, look: { sheet: 'black' }, anims: Object.assign({}, CHARS.cid.anims, { atk: CHARS.cid.anims.atk1, tell: CHARS.cid.anims.idle, charge: CHARS.cid.anims.run }) };
STAGE_DATA['3-1'].waves[3].say = [['ADILSON', 'CHAPA?! O Adilson não esqueceu: tu me deve três cerveja e um torresmo!'], ['CHAPA', 'Coloca na conta, Adilson.'], ['ADILSON', 'Hoje eu vim cobrar com juros. Cid, pega!'], ['MR. DELÍCIA', 'Esse cachorro tem mais músculo que eu!']];
MINI2.zeboteco = function (e, dt) { if (!e.cidSpawned) { e.cidSpawned = 1; e.born = S.t; const c = spawnEnemy('cidenemy', 1, { x: e.x - 30, y: e.y + 10 }); c.owner = e; e.cid = c; c.cd = 1.2; voPlay('c3_cid_01'); }
  if (!e.halfSaid && e.hp < e.max * 0.5) { e.halfSaid = 1; bark(e, 'Ninguém foge da conta do Adilson!', '#e8c060'); }
  return gunMini(e, dt, 'spread'); };
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { const was = e.hp > 0; _de(e, dmg, dir, heavy, src, opt); if (!(was && e.hp <= 0 && e.kind === 'zeboteco') || !S) return; const fast = S.t - (e.born || S.t) < 30; const c = e.cid;
    if (fast) { bark(e, 'Cid?! Tu vai com eles? Depois de tanto torresmo...', '#e8c060'); if (c && c.hp > 0) { c.friendly = 1; c.hp = 0; c.st = 'dead'; c.stT = 0; voPlay('c3_cid_03'); addFx({ k: 'num', x: c.x, y: c.y, z: 90, v: 'AUF! (latido feliz)', col: '#ffd040' }); } if (!SAVE.secrets.cid) { SAVE.secrets.cid = 1; S.cidUnlock = 1; } later(2600, () => { if (S) bark(S.players[0] || e, 'Bem-vindo à gangue, Cid. Aqui o torresmo é dividido.', '#ffd040'); }); }
    else { bark(e, 'Tá bom, tá bom... risca da conta.', '#e8c060'); if (c && c.hp > 0) { c.hp = 0; c.st = 'dead'; c.stT = 0; voPlay('pj_cid_04'); } } }; }

SECRET_INFO.george = { name: 'GEORGE', col: '#7aff8a' };

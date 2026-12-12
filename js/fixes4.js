// ===== Correções (parte 4): dash dos novos, Aura, limite de efeitos, bosses no mapa, vendedores por mundo, creeper verde =====
// --- rolamento pra todo personagem que ainda não tem (capítulo 3 em diante e formas evoluídas)
for (const id of Object.keys(CHARS)) { const D = CHARS[id]; if (!D.anims || D.anims.roll || !D.anims.idle) continue; const base = D.anims.idle.f(0)[0];
  D.anims.roll = A(0.4, 16, t => { const k = t / 0.4, a = k * Math.PI * 2; if (base.fr) { const p = Object.assign({}, base, { fr: Object.assign({}, base.fr, { rf: 1, rot: a, cr: 14, y: 8, gF: [6, -40], gB: [2, -38], eF: null, eB: null, fL: [-4, 0], fR: [5, 0], iF: null, iB: null, mI: null, crossTop: 1 }), eye: 'squeeze', mouth: 'grit', wingK: -0.8 }); return [p, []]; } const p = P(Object.assign({}, D.stance || {}, { eye: 'squeeze', iF: null, iB: null })); moveUp(p, 0, 10); p.hF = [8, -30]; p.hB = [4, -30]; p.fF = [6, -6]; p.fB = [-2, -4]; rotPose(p, a, [0, -24]); return [p, []]; }); }
// os que tinham rolamento herdado mas parado (anim de pulo/idle copiada) também ganham o giro
for (const id of ['xixo', 'aura', 'jp', 'thaigo', 'alemao', 'xixoforce', 'lelinho']) { const D = CHARS[id]; if (!D) continue; const base = D.anims.idle.f(0)[0]; if (!base.fr) continue;
  D.anims.roll = A(0.4, 16, t => { const a = t / 0.4 * Math.PI * 2; const p = Object.assign({}, base, { fr: Object.assign({}, base.fr, { rf: 1, rot: a, cr: 14, y: 8, gF: [6, -40], gB: [2, -38], eF: null, eB: null, fL: [-4, 0], fR: [5, 0], iF: null, iB: null, mI: null, crossTop: 1 }), eye: 'squeeze', mouth: 'grit' }); return [p, []]; });
  const E = CHARS[id + '_evo']; if (E && E.anims && !E.base_roll) E.anims.roll = D.anims.roll; }

// --- ultimate da Aura: mesma fala, agora uma explosão de aura em área (ondas que crescem)
{ const _sp = special; special = function (p) { _sp(p); if (!S || baseOf(p.cid) !== 'aura' || isEvo(p.cid)) return; p.spDur = 2.4; p.inv = Math.max(p.inv, 2.6); AUD.file('freeze', 0.5); S.flash = 0.2;
    PFX.on('power-up-aura', p, { fz: 0, sc: 1.3, loop: true, dur: 2.2, add: true });
    evx({ dur: 3.2, p, hl: [new Set(), new Set(), new Set()], upd: (o, dt) => { if (o.t < 0.9) { p.z = Math.min(16, o.t * 30); return; } p.z = Math.max(0, (p.z || 0) - dt * 40);
        for (let w = 0; w < 3; w++) { const tw = o.t - 0.9 - w * 0.35; if (tw < 0 || tw > 0.9) continue; const r = 30 + tw * 260; for (const e of S.enemies) { if (e.hp <= 0 || o.hl[w].has(e)) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 2); if (d < r && d > r - 70) { o.hl[w].add(e); dmgEnemy(e, w === 2 ? 34 : 22, Math.sign(e.x - p.x) || 1, true, p, { col: [190, 90, 255] }); e.kb = (Math.sign(e.x - p.x) || 1) * 200; } } }
        if (!o.fin && o.t > 0.9) { o.fin = 1; S.shake = 12; PFX.spawn('shadow-explosion', p.x, p.y, { sc: 1.6, add: true }); PFX.spawn('shockwave-ring', p.x, p.y, { sc: 2.2, layer: 'back' }); } },
      draw: o => { const X = p.x - S.camX, Y = sy(p.y) - 40 - (p.z || 0); if (o.t < 0.9) { const k = o.t / 0.9; glow(X, Y, 30 + k * 60, [190, 90, 255], 0.5 + k * 0.4); return; }
        for (let w = 0; w < 3; w++) { const tw = o.t - 0.9 - w * 0.35; if (tw < 0 || tw > 0.9) continue; const r = 30 + tw * 260, a = 1 - tw / 0.9; G.globalAlpha = a; G.strokeStyle = w === 2 ? '#ffffff' : '#c070ff'; G.lineWidth = 6 * a + 2; G.beginPath(); G.ellipse(X, sy(p.y), r, r / 2, 0, 0, 7); G.stroke(); G.strokeStyle = '#7a2aff'; G.lineWidth = 2; G.beginPath(); G.ellipse(X, sy(p.y), r * 0.9, r * 0.45, 0, 0, 7); G.stroke(); } G.globalAlpha = 1; } }); }; }

// --- limite de efeitos por tela (sangue, explosões, partículas, números)
const FXCAP = { total: 46, blood: 5, boom: 5, smoke: 4, skull: 1, parts: 200, nums: 14 };
const isBlood = n => n.startsWith('blood'), isBoom = n => /explosion/.test(n), isSmoke = n => /smoke|poof/.test(n);
const DUMMY = () => ({ dead: 1, t: 99, dur: 0, total: 0, x: 0, y: 0, z: 0 });
function noSim(f) { const s = SIM; SIM = false; try { return f(); } finally { SIM = s; } }
{ const _ps = PFX.spawn.bind(PFX); PFX.spawn = function (name, x, y, o = {}) { const L = this.list; if (L.length >= FXCAP.total && !o.loop) return DUMMY();
    if (isBlood(name) && L.filter(h => isBlood(h.name)).length >= FXCAP.blood) return DUMMY();
    if (isBoom(name) && L.filter(h => isBoom(h.name)).length >= FXCAP.boom) return DUMMY();
    if (isSmoke(name) && L.filter(h => isSmoke(h.name)).length >= FXCAP.smoke) return DUMMY();
    if (name === 'gp-skull' && L.some(h => h.name === 'gp-skull')) return DUMMY();
    return _ps(name, x, y, o); }; }
// sangue: no máximo 1 respingo por inimigo a cada 0,3 s
{ const _bh = bloodHit; bloodHit = function (e, kind, dir) { const now = S ? S.t : 0; if (e._bT && now - e._bT < 0.3) return; e._bT = now; return _bh(e, kind, dir); }; }
{ const _fx = fx; fx = function (name, o, meta) { const L = FXR.list; if (L.length >= 40) return null; if (name === 'blood' && L.filter(h => h.name === 'blood').length >= 4) return null; if (name === 'explosion' && L.filter(h => h.name === 'explosion').length >= FXCAP.boom) return null; return noSim(() => _fx(name, o, meta)); }; }
{ const _ap = addParts; addParts = function (x, y, z, n, col, o) { if (!S) return; const room = FXCAP.parts - S.parts.length; if (room <= 0) return; noSim(() => _ap(x, y, z, Math.min(n, Math.max(1, room), LOWFX ? Math.ceil(n / 2) : n), col, o)); }; }
{ const _af = addFx; addFx = function (o) { if (S && o && (o.k === 'num' || o.k === 'ghost')) { let c = 0; for (const f of S.fx) if (f.k === o.k) c++; if (c >= (o.k === 'num' ? FXCAP.nums : 10)) { const i = S.fx.findIndex(f => f.k === o.k); if (i >= 0) S.fx.splice(i, 1); } } return _af(o); }; }

// --- bosses e mini-bosses não saem do mapa: sempre puxados de volta pra área visível
{ const _ue = updEnemy; updEnemy = function (e, dt) { const r = _ue(e, dt); if (S && (e.boss || e.mini) && e.hp > 0 && !e.friendly) { const L = (S.lockX !== null && S.lockX !== undefined ? S.lockX : S.camX) + 20, R = L + GW - 40;
      if (e.x < L) e.x += (L - e.x) * Math.min(1, dt * 6); else if (e.x > R) e.x += (R - e.x) * Math.min(1, dt * 6); if (e.y < 4) e.y = 4; if (e.y > FLOOR_H - 6) e.y = FLOOR_H - 6; } return r; }; }

// --- vendedor de acordo com o mundo de cada fase
const VCHC = {}; function VCH(id) { if (CHARS[id]) return CHARS[id]; if (VCHC[id]) return VCHC[id]; const E = ENEMIES[id]; if (!E) return CHARS.micanca; return VCHC[id] = Object.assign(Object.create(E), { skins: [['', E.look]] }); }
const VENDORS = { '3-1': [['zeboteco', 'bebum0'], 'ZÉ DO BOTECO'], '3-2': [['zeboteco', 'peao0'], 'ZÉ DO BOTECO'], '3-3': [['seguranca0', 'zeboteco'], 'CANTINA DO PLANALTO'], '3-S': [['zeboteco'], 'ZÉ DO BOTECO'],
  '4-1': [['mafioso0', 'capanga'], 'MERCADO NEGRO DA MÁFIA'], '4-2': [['yakuza0', 'ninja0'], 'LOJA DO YAKUZA'], '4-3': [['zumbiq0', 'esqueletoq0'], 'MERCADOR QUADRADO'],
  '5-1': [['tia', 'merendeira0'], 'CANTINA DA TIA'], '5-2': [['tia', 'merendeira0'], 'CANTINA DA TIA'], '5-3': [['enfermeiro0', 'tia'], 'FARMÁCIA DA ESCOLA'] };
for (const k in VENDORS) { const sd = STAGE_DATA[k]; if (sd && VENDORS[k][0].every(v => CHARS[v] || ENEMIES[v])) { sd.vendor = VENDORS[k][0]; sd.vendorName = VENDORS[k][1]; } }

// --- Bloco-Bomba vira um creeper verde no Mundo Quadrado
{ const CRE = M('#8af07a', '#4ac83a', '#2a8a22', '#145a12'), dk = 0x0a2a08;
  const head = squareHead(CRE, (px, q, t) => { for (const [x, y] of [[-5, -5], [-4, -5], [-5, -4], [-4, -4], [3, -5], [4, -5], [3, -4], [4, -4], [-1, -2], [0, -2], [-1, -1], [0, -1], [-2, 0], [1, 0], [-3, 0], [2, 0], [-3, 1], [2, 1], [-2, 1], [1, 1], [-3, 2], [2, 2]]) px.put(...q(x, y), dk, 'cf', 0); for (const [x, y] of [[-7, -8], [6, -7], [-6, 4], [5, 5], [0, -8]]) px.put(...q(x, y), 0x2a8a22, 'cs', 0); if (Math.floor(t * 8) % 2) px.put(...q(0, -12), 0xffffff, 'fuse', 0); });
  for (const k of Object.keys(ENEMIES)) if (k.startsWith('blocobomba')) { const E = ENEMIES[k]; E.look = Object.assign({}, E.look, { skin: CRE, headFn: head, top: { t: 'tank', m: CRE }, bot: { t: 'shorts', m: CRE } }); E.col = [90, 220, 80]; } }

// ===== FASES SECRETAS: Capítulo 3 (Sertão Assombrado) e Capítulo 4 (Templo Dourado) =====
function hatCanga(px, hv, hr) { const q = (x, y) => hv([x, y]); px.order++; const LE = M('#c89a5a', '#9a6a32', '#6a4418', '#3a2408');
  px.poly('cgh', [q(-15, -10), q(-9, -15), q(1, -17), q(11, -15), q(17, -10), q(13, -23), q(1, -30), q(-11, -23)], LE); px.order++; px.poly('cgb', [q(-15, -10), q(17, -10), q(15, -8), q(-13, -8)], M('#7a5428', '#5a3a18', '#3a240a', '#1a1004'));
  px.order++; px.poly('cgs', [q(1, -26), q(3, -21), q(7, -21), q(4, -18), q(5, -13), q(1, -16), q(-3, -13), q(-2, -18), q(-5, -21), q(-1, -21)], MAT.goldS); }
SKIN_BONUS.Cangaceiro = '+12% de dano e +10% de velocidade'; SKIN_BONUS.Neon = 'golpes enchem mais o especial';
const SECRET_SKINS = { Cangaceiro: { flag: 'skinCanga', st: '3-S', boss: 'o CANGACEIRO FANTASMA' }, Neon: { flag: 'skinNeon', st: '4-S', boss: 'o SHOGUN DOURADO' } };
const SKIN_MAKERS = { Cangaceiro: L => Object.assign({}, L, { hat: hatCanga, hatF: null, hood: null, cape: null, top: { t: 'jacket', m: M('#c89a5a', '#9a6a32', '#6a4418', '#3a2408'), sleeve: 'long' }, bot: { t: 'pants', m: M('#d8c8a0', '#a8946a', '#786440', '#48381e') }, shoes: { t: 'boot', m: M('#7a5428', '#5a3a18', '#3a240a', '#1a1004') } }),
  Neon: L => Object.assign({}, L, { top: L.top ? Object.assign({}, L.top, { m: M('#3a3a4a', '#1a1a26', '#0e0e16', '#06060a'), logo: 0x2affe8 }) : L.top, bot: L.bot ? Object.assign({}, L.bot, { m: M('#ff7ae0', '#d02aa8', '#8a1470', '#4a0a3a') }) : L.bot, hair: L.hair && L.hair.t !== 'bald' ? Object.assign({}, L.hair, { m: M('#9afff0', '#2affe8', '#14a8a0', '#0a5a54') }) : L.hair, face: Object.assign({}, L.face || {}, { eyes: 'glow', glowCol: 0x2affe8 }), aura: [40, 255, 230] }) };
for (const cid of CHAR_ORDER) { const D = CHARS[cid]; if (!D || D.sheetChar || D.headFn || (D.skins[0][1] && D.skins[0][1].headFn)) continue; const E = CHARS[cid + '_evo'];
  for (const n in SKIN_MAKERS) { if (D.skins.some(s => s[0] === n)) continue; const L = SKIN_MAKERS[n](D.skins[0][1]); D.skins.push([n, L]); if (E) E.skins.push([n, E.lookFn ? E.lookFn(Object.assign({}, L), n) : L]); } }
const secretOwn = flag => { if (typeof NET !== 'undefined' && NET.sess && NET.owner !== null && NET.owner !== undefined && !NET.ownerAll) return !!(psOf(NET.owner).sk || {})[flag]; return !!(SAVE.secrets && SAVE.secrets[flag]); };
{ const _so = skinOwned, _sl = skinLockText, _sp = skinPrice; skinOwned = function (cid, i) { const D = CHARS[cid] || CHARS[baseOf(cid)]; const n = (D && D.skins[i] || [''])[0]; if (SECRET_SKINS[n]) return NET && NET.ownerAll ? true : secretOwn(SECRET_SKINS[n].flag); return _so(cid, i); };
  skinLockText = function (cid, i) { const n = (CHARS[cid].skins[i] || [''])[0]; if (SECRET_SKINS[n]) return 'Derrote ' + SECRET_SKINS[n].boss + ' (fase secreta)'; return _sl(cid, i); }; skinPrice = function (cid, i) { const n = (CHARS[cid].skins[i] || [''])[0]; if (SECRET_SKINS[n]) return 0; return _sp(cid, i); }; }
{ const _os = ownSummary; ownSummary = function () { const o = _os(); for (const n in SECRET_SKINS) o.sk[SECRET_SKINS[n].flag] = !!(SAVE.secrets && SAVE.secrets[SECRET_SKINS[n].flag]); return o; }; }
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { if (src && src.cid && CHARS[src.cid]) { const n = skinName(src); if (n === 'Cangaceiro') dmg *= 1.12; else if (n === 'Neon' && e.hp > 0) src.sp = Math.min(100, (src.sp || 0) + 0.5); } return _de(e, dmg, dir, heavy, src, opt); }; }
{ const _up = updPlayer; updPlayer = function (p, dt) { const x0 = p.x, y0 = p.y; const r = _up(p, dt); if (S && !p.down && CHARS[p.cid] && skinName(p) === 'Cangaceiro' && (p.st === 'walk' || p.st === 'run')) { p.x += (p.x - x0) * 0.1; p.y += (p.y - y0) * 0.1; } return r; }; }
{ const _sc = stageClear; stageClear = function () { const st = S; if (st && st.SD) for (const n in SECRET_SKINS) { const I = SECRET_SKINS[n]; if (st.id !== I.st) continue; const first = !SAVE.cleared[st.id];
      if (!SAVE.secrets[I.flag]) { SAVE.secrets[I.flag] = 1; SAVE.toast = 'NOVA SKIN: ' + n.toUpperCase() + ' para todos os personagens! (' + SKIN_BONUS[n] + ')' + (first ? ' + 300 moedas' : ''); }
      if (first) for (const p of st.players) walletAdd(p, 300); if (NET.sess) for (const k in NET.ps) (NET.ps[k].sk = NET.ps[k].sk || {})[I.flag] = true; } return _sc(); }; }
// --- chefes das fases secretas
westChar('cangafant', { name: 'CANGACEIRO FANTASMA', title: 'O Assombro do Sertão', col: [120, 255, 200], hp: 1, spd: 1, voice: 100 },
  { skin: M('#e0fff0', '#a8e0c8', '#70a890', '#3a6a58'), hair: { t: 'buzz', m: MAT.hairBk }, hat: hatCanga, face: { eyes: 'glow', glowCol: 0x5affd0, bigStache: 0x1a120c, angryBrow: 1 }, top: { t: 'jacket', m: M('#c89a5a', '#9a6a32', '#6a4418', '#3a2408'), sleeve: 'long' }, bot: { t: 'pants', m: M('#d8c8a0', '#a8946a', '#786440', '#48381e') }, shoes: { t: 'boot', m: M('#7a5428', '#5a3a18', '#3a240a', '#1a1004') }, aura: [90, 255, 200] }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-11, 0], fR: [13, 0], y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(1.6, 12, t => [FP({ y: -2 - Math.sin(t * 4) * 2, iF: 'sword', aF: 0.4 }, { eye: 'angry', mouth: 'grit' }), []], 1),
    atk1: A(0.42, 16, t => { const fr = FK([[0, { iF: 'sword', aF: -1.2 }], [0.14, { gF: [8, -84], eF: [14, -68], iF: 'sword', aF: -1.8 }], [0.24, { gF: [34, -40], eF: null, x: 4, iF: 'sword', aF: 0.9 }], [0.42, { iF: 'sword', aF: 0.4 }]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), t > 0.16 && t < 0.28 ? [smear([10, -84], [36, -38], 3, 0x9affe0)] : []]; }),
    strong: A(0.9, 14, t => [FP({ gF: [30, -60], eF: null, gB: [14, -58], eB: null, crossTop: 1, iF: 'sword', aF: 0.05, x: Math.sin(t * 40) }, { mouth: 'shout', eye: 'angry' }), []], 1),
    special: A(1.2, 12, t => [FP({ gF: [20, -92], eF: [24, -74], gB: [-14, -90], eB: [-20, -72], iF: 'sword', aF: -1.5 }, { mouth: 'open', eye: 'angry' }), []], 1),
    taunt: A(1.6, 12, t => [FP({ gF: [14, -70], eF: [18, -56], iF: 'sword', aF: -1.5, gB: [-8, -40] }, { mouth: 'smile', eye: 'angry' }), []], 1) }; });
westChar('shogun', { name: 'SHOGUN DOURADO', title: 'O Senhor do Templo', col: [255, 210, 60], hp: 1, spd: 1, voice: 85 },
  { skin: MAT.skinL, hair: { t: 'buzz', m: MAT.hairBk }, hat: hatKabuto, face: { eyes: 'glow', glowCol: 0xffd040, angryBrow: 1, bigStache: 0x1a120c }, top: { t: 'suit', m: M('#fff0a0', '#e8c040', '#a8801a', '#5a420a'), m2: M('#ff6a5a', '#c82a2a', '#8a1414', '#4a0a0a'), sleeve: 'long' }, bot: { t: 'pants', m: M('#ff6a5a', '#c82a2a', '#8a1414', '#4a0a0a') }, shoes: { t: 'boot', m: MAT.black }, aura: [255, 200, 60] }, FB.strong,
  { gF: [15, -48], gB: [-11, -42], eF: [18, -50], eB: [-15, -47], fL: [-12, 0], fR: [14, 0], y: 0 },
  (K, GU) => { const { FP, FK, pose } = K; return {
    idle: A(1.6, 12, t => [FP({ cr: 3, gF: [20, -58], gB: [12, -56], eF: [16, -48], eB: null, crossTop: 1, iF: 'katana', aF: -0.7 }, { eye: 'angry', mouth: 'flat' }), []], 1),
    atk1: A(0.4, 16, t => { const fr = FK([[0, { iF: 'katana', aF: -0.7 }], [0.12, { gF: [4, -86], eF: [10, -70], iF: 'katana', aF: -2 }], [0.22, { gF: [36, -42], eF: null, x: 6, iF: 'katana', aF: 0.8 }], [0.4, { iF: 'katana', aF: -0.7 }]], t); return [pose(fr, { mouth: 'shout', eye: 'angry' }), t > 0.13 && t < 0.26 ? [smear([6, -86], [38, -40], 3.2, 0xffe080)] : []]; }),
    strong: A(0.6, 16, t => [FP({ x: 8, rot: 0.15, gF: [34, -52], eF: null, iF: 'katana', aF: 0.1 }, { mouth: 'shout', eye: 'angry' }), t > 0.2 ? [smear([-30, -52], [36, -52], 2.4, 0xffe080)] : []], 1),
    special: A(1.0, 12, t => [FP({ gF: [24, -80], eF: [22, -64], gB: [-20, -78], eB: [-22, -62] }, { mouth: 'open', eye: 'angry' }), []], 1),
    taunt: A(1.6, 12, t => [FP({ gF: [10, -96], eF: [16, -78], iF: 'katana', aF: -1.57 }, { mouth: 'smile', eye: 'angry' }), []], 1) }; });
Object.assign(BOSSES, { cangafant: { size: 1.3, hp: 1250 }, shogun: { size: 1.3, hp: 1500 } });
Object.assign(B45, { cangafant: { keep: 90, pats: ['slash', 'shoot', 'dash', 'summon'], pats2: ['spray', 'slash', 'summon', 'dash', 'slash'], summon: ['bebum', 'peao'], summonLine: 'Levanta, cabra! O sertão não dorme!', half: 'Tu acha que mata o que já morreu?', anim: { slash: 'atk1', shoot: 'strong', spray: 'strong', dash: 'atk1', summon: 'special' } },
  shogun: { keep: 70, pats: ['slash', 'shuriken', 'dash', 'slash'], pats2: ['shuriken', 'slash', 'summon', 'dash', 'tnt'], summon: ['ninja', 'yakuza'], summonLine: 'Guardas do templo! Ao meu lado!', half: 'Agora o ouro vai cortar de verdade!', anim: { slash: 'atk1', shuriken: 'special', dash: 'strong', tnt: 'special', summon: 'taunt' } } });
Object.assign(SPEAKER_SRC, { 'CANGACEIRO FANTASMA': ['c', 'cangafant'], 'SHOGUN DOURADO': ['c', 'shogun'] });
SECRET_INFO.cangafant = { name: 'CANGACEIRO FANTASMA', col: '#5affd0' }; SECRET_INFO.shogun = { name: 'SHOGUN DOURADO', col: '#ffd040' };
Object.assign(STAGE_DATA, {
  '3-S': { name: 'SERTÃO ASSOMBRADO', music: 'boss', len: 900, shopX: -999, enemies: ['bebum'], secret: 'cangafant', intro: [['XIXO', 'Dizem que de noite aparece um cangaceiro atrás do boteco...'], ['CHAPA', 'Cangaceiro? Já morreu faz cem anos, Xixo.'], ['XIXO', 'Por isso mesmo.']],
    waves: [{ x: 240, boss: 'cangafant' }], bossIntro: [['CANGACEIRO FANTASMA', 'Quem pisa no meu sertão paga com a alma!'], ['MOSCOU', 'Alma eu não tenho... mas tenho cachaça. Serve?']],
    bossOutro: [['CANGACEIRO FANTASMA', 'Cabra macho... leva o meu chapéu. Tu mereceu.'], ['CHAPA', 'Chapéu de couro com estrela. Agora sim eu tô na moda.']] },
  '4-S': { name: 'TEMPLO DOURADO', music: 'ch4b', len: 900, shopX: -999, enemies: ['ninja'], secret: 'shogun', intro: [['XIXO FORCE', 'Esse templo brilha mais que o dente do JP.'], ['JP', 'Ouro é ouro. Bora farmar.']],
    waves: [{ x: 240, boss: 'shogun' }], bossIntro: [['SHOGUN DOURADO', 'Ninguém entra no Templo Dourado e sai inteiro.'], ['THAIGO', 'Então eu saio chutando.']],
    bossOutro: [['SHOGUN DOURADO', 'Vocês têm honra... levem a luz do templo.'], ['MICANCA', 'Luz neon! Agora o time brilha no escuro.']] } });
SECRET_NODES.push({ id: '3-S', after: '3-2', ch: 2, x: 330, y: 160 }, { id: '4-S', after: '4-2', ch: 3, x: 330, y: 160 }); if (typeof ALL_STAGES !== 'undefined') ALL_STAGES.push('3-S', '4-S');
{ const _ms = makeStage; makeStage = function (id, IMG) { if (id === '3-S') { const St = _ms('3-1', IMG); if (St) St.id = '3-S'; return St; } if (id === '4-S') { const St = makeCh4('4-2'); St.id = '4-S'; St.gold = 1; return St; } return _ms(id, IMG); }; }
{ const _db = drawStageBack; drawStageBack = function (S0, g, camX, t) { const r = _db(S0, g, camX, t); if (S && (S.id === '3-S' || S.id === '4-S')) { G.fillStyle = S.id === '3-S' ? 'rgba(10,40,40,0.45)' : 'rgba(80,50,0,0.25)'; G.fillRect(0, 0, GW, GH); } return r; }; }

// ===== MENU DE CÓDIGO (Ctrl) — código "Bob" libera todas as evoluções no save atual (pra testes) =====
{ let box = null; const close = () => { if (box) { box.remove(); box = null; } };
  addEventListener('keydown', e => { if (e.key !== 'Control' || e.repeat || box) return; box = document.createElement('div'); box.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:99;background:#140a1e;border:3px solid #ffd23a;padding:14px 18px;font:16px monospace;color:#ffd23a;text-align:center';
    box.innerHTML = 'CÓDIGO<br><input id="cgCode" maxlength="20" style="margin-top:8px;font:18px monospace;width:180px;text-align:center;background:#000;color:#fff;border:2px solid #8a3aff"><div id="cgMsg" style="margin-top:6px;font-size:12px;color:#c8b8e8">Enter confirma · Esc fecha</div>'; document.body.appendChild(box); const inp = box.querySelector('#cgCode'); setTimeout(() => inp.focus(), 0);
    inp.addEventListener('keyup', ev => ev.stopPropagation()); inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape') close(); if (ev.key !== 'Enter') return; const c = inp.value.trim().toLowerCase(), msg = box.querySelector('#cgMsg');
      if (c === 'bob') { SAVE.mastery = SAVE.mastery || {}; for (const b in EVO) SAVE.mastery[b] = Math.max(SAVE.mastery[b] || 0, MASTERY_N); if (typeof NET !== 'undefined' && NET.sess && NET.owner !== null && NET.owner !== undefined) { const P = psOf(NET.owner); P.mastery = Object.assign({}, P.mastery || {}, SAVE.mastery); } save(); msg.style.color = '#7aff8a'; msg.textContent = 'TODAS AS EVOLUÇÕES LIBERADAS!'; SFX.ok && SFX.ok(); setTimeout(close, 1200); }
      else { msg.style.color = '#ff6a6a'; msg.textContent = 'Código inválido'; SFX.back && SFX.back(); } }); }); }

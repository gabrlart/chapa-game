// ===== Ajustes (dez/2026): skins do Micanca, skin Sombria, dano, faca do Alemão, Soro pardo, inimigos novos, dificuldade por jogadores =====
// ---------- Micanca: skins refeitas (cabeça de macaco que aceita chapéu e muda de cor) ----------
function apeHead(fur, face, opt = {}) { return (px, p, hv, t) => { const H = p.head, hr = p.headRot || 0;
  px.ell('head', H[0], H[1], 10, 10.4, fur, { rot: hr }); const er = hv([-6, 0]); px.ell('ear', er[0], er[1], 3.2, 3.6, face); const mz = hv([4, 3]); px.ell('muzzle', mz[0], mz[1], 7.4, 6.2, face, { rot: hr }); const br = hv([3, -4]); px.ell('brow', br[0], br[1], 7.8, 2.6, fur, { rot: hr });
  const F = (v, c) => { const q = hv(v); px.put(q[0], q[1], c, 'face', 0); }; const eye = p.eye === 'base' ? 'normal' : p.eye, ec = opt.eye;
  if (eye === 'closed' || eye === 'squeeze') { F([3, -1.5], 0x2a1610); F([4, -1], 0x2a1610); F([6, -1.5], 0x2a1610); } else { F([3, -2], ec || 0xffffff); F([4, -2], ec || 0x2a1610); F([6, -2], ec || 0xffffff); F([7, -2], ec || 0x2a1610); if (ec) { F([4, -1], ec); F([7, -1], ec); } }
  if (opt.shades) { for (let x = 2; x <= 8; x++) F([x, -2], 0x101014); F([2, -1], 0x101014); F([5, -1], 0x101014); F([8, -1], 0x101014); }
  F([8, 2], 0x4a2a1a); F([9.5, 2], 0x4a2a1a); const m = p.mouth === 'base' ? 'smile' : p.mouth; if (m === 'open' || m === 'shout') { for (let y = 5; y <= 8; y++) for (let x = 3; x <= 9; x++) F([x, y], y > 7 ? 0xd04a5a : 0x3a0a0a); F([4, 5], opt.fang ? 0xffffff : 0xffffff); F([8, 5], 0xffffff); } else for (let x = 3; x <= 9; x++) F([x, 6 + (x === 3 || x === 9 ? -0.6 : 0)], 0x4a2a1a);
  if (opt.cigar) { const c = hv([10, 6]); px.cap('cigar', c, hv([16, 7]), 1, M('#a8703a', '#6a4220', '#3a2210')); px.put(...hv([16.5, 7]), 0xff6a2a, 'ember', 0); }
  if (opt.chain) for (let a = 0.3; a < 2.9; a += 0.35) F([Math.cos(a) * 6 + 1, 10 + Math.sin(a) * 3], 0xffd040);
  if (opt.hat) opt.hat(px, hv, hr); }; }
{ const D = CHARS.micanca, L0 = D.skins[0][1], FUR = MAT.fur, FACE = MAT.furFace;
  const fur = (a, b, c, d) => M(a, b, c, d), RED = fur('#ff7a6a', '#c82a20', '#7a1410', '#3a0806'), RFACE = fur('#ffb0a0', '#e86a5a', '#a03a30'), GREY = fur('#b8b8c0', '#7a7a84', '#4a4a54', '#22222a'), GFACE = fur('#e8e8ec', '#c0c0c8', '#8a8a94'), GOLD = MAT.goldS, GOLDF = fur('#fff6c0', '#ffe08a', '#d8b050'), SH = fur('#5a4a7a', '#2a2040', '#160f24', '#08060e'), SHF = fur('#8a7aa8', '#4a3a6a', '#2a1e40'), WH = fur('#ffffff', '#e8e4dc', '#b8b0a4', '#7a746a'), WHF = fur('#fff8f0', '#f0e0d0', '#c8b0a0');
  const sk = (o, head) => Object.assign({}, L0, o, { headFn: head });
  const STR = stripes(M('#ffffff', '#e8e8f0', '#b8b8c8'), M('#6a8aff', '#2a4ab0', '#1a2a80'), 3);
  const pick = n => (D.skins.find(s => s[0] === n) || [n, L0])[1];
  const list = [
    ['Principal', sk({ top: { t: 'tank', m: M('#ff8a5a', '#e05a2a', '#a03a14', '#501a08') } }, apeHead(FUR, FACE))],
    ['Prisioneiro', sk({ top: { t: 'tank', m: M('#ffb05a', '#f07a1a', '#b04a0a', '#5a2204') }, bot: { t: 'pants', m: STR } }, apeHead(FUR, FACE, { hat: (px, hv, hr) => { const c = hv([1, -9]); px.order++; px.ell('pcap', c[0], c[1], 9, 4.6, STR, { rot: hr }); } }))],
    ['Cristal Azul', sk({ skin: MAT.crystal, hands: MAT.ice, bot: { t: 'shorts', m: MAT.crystal, cord: false }, aura: [90, 200, 255] }, APE_HEAD(1))],
    ['Praia', sk({ bot: { t: 'shorts', m: floral(MAT.orange, [0xffe04a, 0xff4a6a, 0xffffff], 0x2a8a3a), cord: false } }, apeHead(FUR, FACE, { shades: 1, hat: hatStraw }))],
    ['Mafioso', sk({ top: { t: 'suit', m: MAT.black, sleeve: 'long', m2: MAT.white, tie: MAT.red }, bot: { t: 'pants', m: MAT.black } }, apeHead(FUR, FACE, { cigar: 1, chain: 1, hat: hatFedora }))],
    ['Cowboy', sk({ top: { t: 'vest', m: M('#c8945a', '#8a5a2a', '#5a3814', '#2a1a08'), sleeve: 'none' }, bot: { t: 'pants', m: M('#6a8ad8', '#2a4a9a', '#142a60') } }, apeHead(FUR, FACE, { hat: hatCowboyX }))],
    ['Demônio', sk({ skin: RED, hands: RFACE, bot: { t: 'shorts', m: MAT.black, cord: false }, aura: [255, 60, 30] }, apeHead(RED, RFACE, { eye: 0xff3a1a, hat: hatHorns }))],
    ['Lobisomem', sk({ skin: GREY, hands: GFACE, bot: { t: 'shorts', m: M('#6a5a4a', '#4a3a2a', '#2a2018'), cord: false } }, apeHead(GREY, GFACE, { eye: 0xffd23a, fang: 1, hat: hatWolf }))],
    ['Dourado', sk({ skin: GOLD, hands: GOLD, bot: { t: 'shorts', m: GOLD, cord: false }, aura: [255, 200, 60], goldGun: 1 }, apeHead(GOLD, GOLDF, { eye: 0x3af2ff, chain: 1 }))],
    ['Samurai Vermelho', sk({ top: { t: 'gi', m: M('#ff8a7a', '#d0202a', '#8a1018', '#46060a'), sleeve: 'long' }, bot: { t: 'pants', m: M('#4a4a52', '#26262c', '#141418'), belt: MAT.goldS } }, apeHead(FUR, FACE, { hat: typeof hatKabuto !== 'undefined' ? hatKabuto : null }))],
    ['Quadrado', sk({ top: { t: 'tee', m: M('#8ad0ff', '#2a8ad0', '#145a8a', '#082e48'), sleeve: 'short' }, bot: { t: 'pants', m: M('#8a7ad8', '#4a3aa8', '#2a1e70', '#140e3a') } }, apeHead(FUR, FACE, { hat: typeof hatCube !== 'undefined' ? hatCube : null }))],
    ['Uniforme', sk({ top: { t: 'tee', m: UNI, sleeve: 'short', logo: 0x1aa83a }, bot: { t: 'shorts', m: SHORT_G, cord: false } }, apeHead(WH, WHF))],
  ];
  D.skins = list.map(([n, L]) => [n, Object.assign({}, L, { ol: 0x2a140c })]); for (const k in SPR) if (k.startsWith('micanca')) delete SPR[k]; }
// ---------- skin SOMBRIA (vencer o Chapa Sombrio) ----------
const SHADOW = M('#6a5a8a', '#2a2040', '#160f24', '#08060e');
function shadowSkin(L) { return Object.assign({}, L, { skin: M('#8a7aa8', '#4a3a6a', '#2a1e40', '#140e22'), top: L.top ? Object.assign({}, L.top, { m: SHADOW, logo: 0xb07aff }) : L.top, bot: L.bot ? Object.assign({}, L.bot, { m: MAT.black }) : L.bot, face: Object.assign({}, L.face || {}, { eyes: 'glow', glowCol: 0xb07aff }), aura: [150, 80, 255], hair: L.hair ? Object.assign({}, L.hair, { m: MAT.black }) : L.hair }); }
for (const cid of CHAR_ORDER) { const D = CHARS[cid]; if (!D || D.sheetChar || D.shadowSkin) continue; D.shadowSkin = 1; D.skins.push(['Sombrio', shadowSkin(D.skins[0][1])]); }
{ const D = CHARS.micanca, i = D.skins.findIndex(s => s[0] === 'Sombrio'); if (i >= 0) D.skins[i][1] = Object.assign({}, D.skins[i][1], { skin: M('#5a4a7a', '#2a2040', '#160f24', '#08060e'), hands: M('#8a7aa8', '#4a3a6a', '#2a1e40'), headFn: apeHead(M('#5a4a7a', '#2a2040', '#160f24', '#08060e'), M('#8a7aa8', '#4a3a6a', '#2a1e40'), { eye: 0xb07aff }) }); }
{ const _so = skinOwned, _sl = skinLockText, _sp = skinPrice; skinOwned = function (cid, i) { const n = (CHARS[cid].skins[i] || [''])[0]; if (n === 'Sombrio') return !!SAVE.secrets.skinShadow; return _so(cid, i); };
  skinLockText = function (cid, i) { if (CHARS[cid].skins[i][0] === 'Sombrio') return 'Derrote o CHAPA SOMBRIO'; return _sl(cid, i); }; skinPrice = function (cid, i) { if (CHARS[cid].skins[i][0] === 'Sombrio') return 0; return _sp(cid, i); }; }
SKIN_BONUS.Sombrio = '+15% de dano e golpes roubam especial';
{ const _sc = stageClear; stageClear = function () { const st = S; if (st && st.SD && st.SD.secret === 'sombrio' && !SAVE.secrets.skinShadow) { SAVE.secrets.skinShadow = 1; SAVE.toast = 'NOVA SKIN: SOMBRIO para todos os personagens! (' + SKIN_BONUS.Sombrio + ')'; }
    if (st && NET.sess) { const flag = st.id === '1-S' ? 'skinDemon' : st.id === '2-S' ? 'skinWolf' : st.SD && st.SD.secret === 'sombrio' ? 'skinShadow' : null; if (flag) for (const k in NET.ps) (NET.ps[k].sk = NET.ps[k].sk || {})[flag] = true; } return _sc(); }; }
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { if (src && src.cid && skinName(src) === 'Sombrio') { dmg *= 1.15; if (e.hp > 0) src.sp = Math.min(100, (src.sp || 0) + 0.6); } return _de(e, dmg, dir, heavy, src, opt); }; }
// ---------- espadas também ficam douradas ----------
{ const K0 = ITEMS.katana, S0 = ITEMS.sword, G1 = M('#fff6c0', '#ffd860', '#c89a20', '#7a5a08');
  ITEMS.katana = function (px, h, a, o) { if (!o || !o.gold) return K0(px, h, a, o); const T0 = rotT(h, a), T = o.fy ? (x, y) => T0(x, -y) : T0; px.poly('kh', [T(-5, -1.2), T(2, -1.2), T(2, 1.2), T(-5, 1.2)], MAT.black); px.poly('kg', [T(2, -2.6), T(3.4, -2.6), T(3.4, 2.6), T(2, 2.6)], MAT.goldS); px.poly('kb', [T(3.4, -1.1), T(30, -1.4), T(33, 0.6), T(3.4, 1.1)], G1); px.line(T(4, -0.9), T(30, -1.1), 0xfffff0, 'kb'); };
  ITEMS.sword = function (px, h, a, o) { if (!o || !o.gold) return S0(px, h, a, o); const T = rotT(h, a); px.poly('sh', [T(-5, -1.2), T(2, -1.2), T(2, 1.2), T(-5, 1.2)], MAT.leather); px.poly('sg', [T(2, -4), T(3.6, -4), T(3.6, 4), T(2, 4)], MAT.goldS); px.poly('sb', [T(3.6, -1.8), T(28, -1.8), T(32, 0), T(28, 1.8), T(3.6, 1.8)], G1); px.line(T(4, 0), T(27, 0), 0xfffff0, 'sb'); };
  ITEMS.knife = function (px, h, a, o) { const T = rotT(h, a); px.poly('nh', [T(-4, -1.2), T(1.5, -1.2), T(1.5, 1.2), T(-4, 1.2)], MAT.black); px.poly('nb', [T(1.5, -1.3), T(11, -0.6), T(13, 0.4), T(1.5, 1.3)], o && o.gold ? G1 : M('#ffffff', '#dce4f0', '#9aa4bc', '#5a647c')); px.line(T(2, -0.7), T(11, -0.3), 0xffffff, 'nb'); };
  for (const k in SPR) delete SPR[k]; }
// ---------- dano: especial do JP e pistolas menores ----------
for (const k in KIT) { const K = KIT[k]; if (!K || !K.atk) continue; for (const a of K.atk) if (a.proj === 'bullet' || a.proj === 'glock') a.dmg = Math.max(3, Math.round(a.dmg * 0.8)); }
{ const _b = boom; boom = function (x, y, r, dmg, team, sc, owner) { if (owner && owner.cid === 'jp' && owner.st === 'special') dmg = Math.round(dmg * 0.55); return _b(x, y, r, dmg, team, sc, owner); }; }
// ---------- Alemão: K = facadas rápidas enquanto segura ----------
KIT.alemao.strong = { t: 0.06, knife: 1, dmg: 4 };
{ const _sh = strongHit; strongHit = function (p, s) { if (s.knife) { p.knifeOn = 1; p.knifeT = 0; p.knTk = 0; return; } return _sh(p, s); }; }
{ const _up = updPlayer; updPlayer = function (p, dt) {
  if (p.stunT > 0) { p.stunT -= dt; if (!p.down && p.st !== 'special') { p.st = 'hurt'; p.stT = 0.05; if (Math.random() < 0.3) addParts(p.x, p.y, 40, 1, [[120, 220, 255], [255, 255, 255]], { spd: 60, up: 40, life: 0.3, size: 2, glow: true }); } }
  if (p.knifeOn) { const I = inp(p.dev); if (p.st !== 'strong' || !I.b || p.knifeT > 3 || p.down) { p.knifeOn = 0; } else { p.knifeT += dt; p.knTk += dt; p.stT = Math.min(p.stT, 0.12); if (p.knTk > 0.08) { p.knTk = 0; if (hitBox(p, 36, 14, 4, false, 2, [230, 240, 255])) SFX.slash(); else if (Math.random() < 0.4) SFX.step(); } } }
  return _up(p, dt); }; }
// ---------- Soro pardo, Simão de cabelão ----------
{ const D = CHARS.soro; D.skins = D.skins.map(([n, L]) => [n, Object.assign({}, L, { skin: M('#e8b088', '#c08458', '#8a5a34', '#4a2e18') })]); }
{ const D = CHARS.simao; D.skins = D.skins.map(([n, L]) => [n, n === 'Quadrado' ? L : Object.assign({}, L, { hair: { t: 'long', m: (L.hair && L.hair.m) || MAT.hairBk } })]); for (const k in SPR) if (k.startsWith('simao')) delete SPR[k]; }
// ---------- Lelinho e Alemão liberados desde o começo ----------
delete CHARS.lelinho.secret; delete XF_LOCK.alemao;
// ---------- inimigos novos/melhorados ----------
// coordenadores (My Dream): arma de choque que deixa o jogador tonto
for (let v = 0; v < 3; v++) ENEMIES['coordenador' + v] = enemyDef({ id: 'coordenador', name: 'Coordenador', hp: 36, look: { skin: [MAT.skinM, MAT.skinT, MAT.skinL][v], build: BUILDS.athletic, hair: { t: ['slick', 'buzz', 'curly'][v], m: MAT.hairBk }, face: { eyes: 'normal', angryBrow: 1, glasses: v === 0 ? 0x2a2a2a : undefined }, top: { t: 'suit', m: M('#8affa0', '#1aa83a', '#0a7a26', '#064012'), m2: MAT.white, tie: MAT.black, sleeve: 'long' }, bot: { t: 'pants', m: MAT.black }, shoes: { t: 'boot', m: MAT.black } },
  stance: { hF: [16, -42], hB: [6, -42], iF: 'pistol', aF: 0, eye: 'angry' }, custom: D => ENEMIES['carabina' + v].custom(D) });
RANGED_KINDS.push('coordenador');
for (const id of ['5-1', '5-2', '5-3']) { const SD = STAGE_DATA[id]; SD.enemies = SD.enemies.concat(['coordenador']); SD.waves.forEach((w, i) => { if (w.e && i % 2 === 1) w.e.push(['coordenador', i % 4 ? 1 : -1]); }); }
// ninjas do Japão pulam de um lado pro outro, bem rápidos
{ const _ue = updEnemy; updEnemy = function (e, dt) {
  if (e.kind === 'ninja' && e.hp > 0 && !(e.frozen > 0) && !['hurt', 'knock', 'down', 'getUp', 'dead'].includes(e.st)) { e.jcd = (e.jcd === undefined ? rnd(0.6, 1.6) : e.jcd) - dt;
    if (e.st === 'leap') { e.stT += dt; const k = Math.min(1, e.stT / 0.42); e.x = lerp(e.lx0, e.lx1, k); e.y = lerp(e.ly0, e.ly1, k); e.z = Math.sin(k * Math.PI) * 46; e.animOverride = ['atk', 0.05]; if (Math.random() < 0.5) addFx({ k: 'ghost', x: e.x, y: e.y, f: enemyFrame(e), face: e.face, col: [90, 90, 120] }); if (k >= 1) { e.z = 0; e.animOverride = null; e.st = 'tell'; e.stT = 0.3; e.cd = 0; } return; }
    if (e.jcd <= 0 && (e.st === 'walk' || e.st === 'idle')) { const p = nearestP(e); if (p) { e.jcd = rnd(1.4, 2.6); e.st = 'leap'; e.stT = 0; e.lx0 = e.x; e.ly0 = e.y; const side = e.x < p.x ? 1 : -1; e.lx1 = clamp(p.x + side * 34, S.camX + 16, S.camX + GW - 16); e.ly1 = clamp(p.y + rnd(-10, 10), 0, FLOOR_H - 10); e.face = -side; SFX.dash && SFX.dash(); return; } } }
  return _ue(e, dt); }; }
// brutamontes: soco, investida e agarrão
HEAVY_KINDS.push('brutamontes'); { const _ue = updEnemy; updEnemy = function (e, dt) { if (e.kind === 'brutamontes' && e.st === 'tell' && !e.pickD) { e.pickD = 1; const r = Math.random(); e.charge = r < 0.33 ? 1 : 0; e.wantGrab = r >= 0.33 && r < 0.66; } if (e.kind === 'brutamontes' && e.st === 'atk' && e.wantGrab && e.stT < 0.02) { e.st = 'grab'; e.stT = 0; e.hitDone = 0; e.wantGrab = 0; addFx({ k: 'num', x: e.x, y: e.y, z: 90, v: 'AGARRA!', col: '#ff5a5a' }); } if (e.st !== 'tell') e.pickD = 0; return _ue(e, dt); }; }
// tiro de choque
function drawShocks() { if (!S) return; for (const q of S.proj) if (q.kind === 'eshock') { const x = q.x - S.camX, y = sy(q.y) - q.z; G.strokeStyle = '#8af0ff'; G.lineWidth = 1.5; G.beginPath(); G.moveTo(x - 6, y); for (let i = 1; i <= 4; i++) G.lineTo(x - 6 + i * 3, y + rnd(-3, 3)); G.stroke(); glow(x, y, 10, [120, 230, 255], 0.6); } }
{ const _dh = drawHelis; drawHelis = function () { _dh(); drawShocks(); }; }
// ---------- chefe do Japão: segunda fase desesperada ----------
Object.assign(B45.takamatsu, { pats2: ['chaos', 'summon', 'dash', 'chaos', 'shuriken'], summon: ['ninja', 'yakuza', 'ninja', 'ninjarco'], anim: Object.assign(B45.takamatsu.anim, { chaos: 'special', summon: 'taunt' }) });
B45PRE.x_chaos = (e, p, np) => { bark(e, 'Gozo, joga tudo! Joga tudo!', '#ff6a6a'); e.n = 0; };
B45PAT.x_chaos = (e, dt, p, done) => { const np = S.players.length; e.tk = (e.tk || 0) + dt; if (e.stT > 0.3 && e.stT < 3.2 && e.tk > 0.14 / (1 + 0.2 * (np - 1))) { e.tk = 0; const q = S.players[Math.floor(Math.random() * np)] || p; const x = clamp(q.x + rnd(-90, 90), S.camX + 16, S.camX + GW - 16), y = clamp(q.y + rnd(-30, 30), 0, FLOOR_H - 10), kind = Math.random();
    if (kind < 0.45) warnCircle(x, y, 40, 0.7, () => { if (S) boom(x, y, 42, 14, 1, 0.8); }); else if (kind < 0.8) warnCircle(x, y, 22, 0.55, () => { if (!S) return; fx('slash', { x, y: gy(y) - 30, facing: 1, size: 1.1, tilt: rnd(-1, 1) }); for (const q2 of S.players) if (Math.hypot(q2.x - x, (q2.y - y) * 2) < 26) dmgPlayer(q2, 9, 1, false, e); SFX.slash(); }); else S.proj.push({ x: e.x, y: e.y, z: 60, vx: rnd(-260, 260), vy: rnd(-60, 60), team: 1, dmg: 6, kind: 'eorb', life: 1.6 }); }
  if (e.stT > 3.4) done(1.0); };
B45.chapamafioso.pats2 = B45.chapamafioso.pats2.concat(['summon']);
// summon conta mais inimigos na segunda fase
B45PRE.x_summon = (e) => { e.sumN = Math.min(6, (S.players.length + 1) * (e.phase2 ? 2 : 1)); };
// ---------- mais jogadores = mais inimigos e mais agressivos ----------
{ const _ss = startStage; startStage = function (id, pl) { const r = _ss(id, pl); if (S && S.players) { const n = S.players.length; S.diff = Object.assign({}, S.diff, { cd: S.diff.cd / (1 + 0.15 * (n - 1)), np: n }); } return r; }; }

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

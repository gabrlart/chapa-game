// ===== Itens novos da bancada (roguelike): brutais (debuff pesado + buff enorme) e raros =====
// w = peso do sorteio (comum ~8, raro 2, lendário 1)
Object.assign(PERKS, {
  pacto: { n: 'PACTO DE SANGUE', good: 'dano x2,2', bad: 'perde metade da vida máxima', col: '#ff2a4a', ic: 'soul-drain', w: 4, brutal: 1 },
  vidro: { n: 'CANHÃO DE VIDRO', good: 'golpes dão dano x3', bad: 'recebe dano x2,5', col: '#bff6ff', ic: 'crit-hit', w: 3, brutal: 1 },
  berserk: { n: 'BERSERKER', good: 'quanto menos vida, mais dano (até x3)', bad: 'comida e vampiro não curam', col: '#ff6a1a', ic: 'enrage-flare', w: 3, brutal: 1 },
  peso: { n: 'PESO MORTO', good: 'recebe 60% menos dano', bad: '-40% de velocidade', col: '#8a8a9a', ic: 'shield-bubble', w: 4, brutal: 1 },
  fantasma: { n: 'CORPO FANTASMA', good: '50% de chance de atravessar golpes', bad: 'vida máxima cai pra 35%', col: '#c8b8ff', ic: 'blink-out', w: 2, brutal: 1, rare: 1 },
  ira: { n: 'IRA INFINITA', good: 'especial enche sozinho muito rápido', bad: '-30% de dano normal', col: '#ff3aa8', ic: 'gp-chargeup', w: 3, brutal: 1 },
  espinhos: { n: 'ARMADURA DE ESPINHOS', good: 'devolve 60% do dano recebido', bad: null, col: '#9aff6a', ic: 'shield-bubble', w: 7 },
  regen: { n: 'REGENERAÇÃO', good: 'cura 1 de vida a cada 2 s', bad: null, col: '#7aff8a', ic: 'heal-plus', w: 7 },
  tempestade: { n: '★ TEMPESTADE', good: '20% de chance de raio em área a cada golpe', bad: null, col: '#7ad8ff', ic: 'arcane-cast', w: 2, rare: 1 },
  midas: { n: '★ TOQUE DE MIDAS', good: 'cada inimigo derrotado dá +3 moedas', bad: null, col: '#ffd23a', ic: 'coin-pickup', w: 2, rare: 1 },
  fenix: { n: '★ FÊNIX', good: 'ao cair, renasce 1 vez com vida cheia', bad: null, col: '#ff9a2a', ic: 'fire-cast', w: 1, rare: 1 },
  bencao: { n: '★★ BÊNÇÃO DO MICANCA', good: '+30% dano, +30% vida, +20% velocidade', bad: null, col: '#ffe680', ic: 'gp-epic2', w: 1, rare: 1 },
});
for (const k in PERKS) if (!PERKS[k].w) PERKS[k].w = 8;
// sorteio com peso (raros aparecem pouco)
benchPick = function (n) { const cur = new Set((S.altar ? S.altar.items : []).map(i => i.k)); const ids = Object.keys(PERKS).filter(k => !cur.has(k)); const out = [];
  while (out.length < n && ids.length) { const tot = ids.reduce((a, k) => a + PERKS[k].w, 0); let r = Math.random() * tot, i = 0; for (; i < ids.length - 1; i++) { r -= PERKS[ids[i]].w; if (r < 0) break; } out.push(ids.splice(i, 1)[0]); } return out; };
{ const _ap = applyPerkP; applyPerkP = function (p, k) { const r = _ap(p, k);
    if (k === 'pacto') { p.maxhp = Math.round(p.maxhp * 0.5); p.hp = Math.min(p.hp, p.maxhp); } if (k === 'fantasma') { p.maxhp = Math.max(10, Math.round(p.maxhp * 0.35)); p.hp = Math.min(p.hp, p.maxhp); }
    if (k === 'peso') p.perkSpd = (p.perkSpd || 1) * 0.6; if (k === 'bencao') { p.maxhp = Math.round(p.maxhp * 1.3); p.hp = Math.min(p.maxhp, p.hp + p.maxhp * 0.3); p.perkSpd = (p.perkSpd || 1) * 1.2; }
    if (PERKS[k].rare) { addFx({ k: 'banner', txt: 'ITEM RARO: ' + PERKS[k].n.replace(/★/g, '').trim() + '!', col: PERKS[k].col }); S.flash = 0.3; } return r; }; }
const hasP = (p, k) => p && p.perks && p.perks.includes(k);
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { if (src && src.perks && src.cid) { if (hasP(src, 'pacto')) dmg *= 2.2; if (hasP(src, 'vidro')) dmg *= 3; if (hasP(src, 'ira')) dmg *= 0.7; if (hasP(src, 'bencao')) dmg *= 1.3; if (hasP(src, 'berserk')) dmg *= 1 + 2 * (1 - Math.max(0, src.hp) / src.maxhp); }
    const alive = e.hp > 0; const r = _de(e, dmg, dir, heavy, src, opt);
    if (src && src.perks && alive) { if (e.hp <= 0 && hasP(src, 'midas')) { walletAdd(src, 3); addFx({ k: 'num', x: e.x, y: e.y, z: 70, v: '+$3', col: '#ffd23a' }); }
      if (hasP(src, 'tempestade') && !src._storm && dmg >= 2 && Math.random() < 0.2) { src._storm = 1; try { fx('lightning', { kind: 'impact', x: e.x, y: gy(e.y) - 40, size: 0.8, sparks: 16 }); SFX.zap && SFX.zap(); for (const q of S.enemies) if (q.hp > 0 && q !== e && Math.hypot(q.x - e.x, (q.y - e.y) * 2) < 70) dmgEnemy(q, Math.max(6, dmg * 0.6), Math.sign(q.x - e.x) || 1, false, src, { col: [120, 200, 255] }); } finally { src._storm = 0; } } }
    return r; }; }
{ const _dp = dmgPlayer; dmgPlayer = function (p, dmg, dir, heavy, src) { if (p && p.perks && !p.down && !(p.inv > 0)) { if (hasP(p, 'fantasma') && Math.random() < 0.5) { p.inv = 0.25; addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: 'ATRAVESSOU!', col: '#c8b8ff' }); return; }
      if (hasP(p, 'vidro')) dmg *= 2.5; if (hasP(p, 'peso')) dmg *= 0.4;
      if (hasP(p, 'espinhos')) { let best = null, bd = 90; for (const e of S.enemies) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 2); if (d < bd) { bd = d; best = e; } } if (best) dmgEnemy(best, dmg * 0.6, Math.sign(best.x - p.x) || 1, false, p, { col: [150, 255, 110] }); } }
    return _dp(p, dmg, dir, heavy, src); }; }
{ const _up = updPlayer; updPlayer = function (p, dt) { const hp0 = p.hp; const r = _up(p, dt);
    if (p.perks && S) { if (hasP(p, 'berserk') && p.hp > hp0 && !p.down) p.hp = hp0; if (!p.down) { if (hasP(p, 'regen')) p.hp = Math.min(p.maxhp, p.hp + dt * 0.5); if (hasP(p, 'ira')) p.sp = Math.min(100, p.sp + dt * 6); }
      if (p.down && hasP(p, 'fenix') && !p.fenixUsed) { p.fenixUsed = 1; p.down = false; p.hp = p.maxhp; p.inv = 2.5; setSt(p, 'getUp'); S.flash = 0.6; S.shake = 10; addFx({ k: 'banner', txt: 'FÊNIX! P' + (p.i + 1) + ' RENASCEU!', col: '#ff9a2a' }); PFX.spawn('shadow-explosion', p.x, p.y, { sc: 1.4, add: true }); for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - p.x, (e.y - p.y) * 2) < 110) dmgEnemy(e, 40, Math.sign(e.x - p.x) || 1, true, p, { col: [255, 160, 60] }); } }
    return r; }; }
// selo de raridade no item da bancada
{ const _da = drawAltar; drawAltar = function () { _da(); if (!S || !S.altar) return; for (const it of S.altar.items) { const P = PERKS[it.k]; if (!P || !(P.rare || P.brutal)) continue; const X = it.x - S.camX, Y = sy(it.y) - 40; T(P.rare ? 'RARO' : 'BRUTAL', X, Y - 8 + Math.sin(GT * 4) * 2, P.rare ? '#ffd23a' : '#ff4a4a', 8, 'center'); if (P.rare) glow(X, Y + 18, 22, [255, 220, 90], 0.5 + 0.3 * Math.sin(GT * 6)); } }; }

// ===== Chefe secreto (ou chefão surpresa) em campo: caixas de cura aparecem pela arena =====
function healBoxTick(dt) { if (!S || S.phase !== 'play') return; const boss = S.enemies.find(e => e.hp > 0 && e.boss && (e.ambush || (typeof SECRET_INFO !== 'undefined' && SECRET_INFO[e.kind]) || S.SD.secret)); if (!boss) return;
  const L = S.lockX !== null && S.lockX !== undefined ? S.lockX : S.camX; S.hbT = (S.hbT || 0) - dt; const alive = S.boxes.filter(b => b.heal && b.hp > 0).length;
  if (!S.hbOn) { S.hbOn = 1; S.hbT = 0; addFx({ k: 'banner', txt: 'CAIXAS DE CURA CAÍRAM NA ARENA!', col: '#7aff8a' }); }
  if (S.hbT <= 0 && alive < 3) { S.hbT = 9; const n = Math.min(3 - alive, 2) + (alive === 0 ? 1 : 0); for (let i = 0; i < n; i++) S.boxes.push({ x: L + 40 + Math.random() * (GW - 80), y: 12 + Math.random() * 76, hp: 1, id: 9000 + Math.floor(Math.random() * 1e6), heal: 1 }); } }
{ const _bb = breakBox; breakBox = function (b) { _bb(b); if (b.heal) { const s = SNACKS[Math.floor(Math.random() * SNACKS.length)]; S.items.push({ k: 'food', s, x: b.x + 8, y: b.y, z: 10, vz: 90 }); addFx({ k: 'num', x: b.x, y: b.y, z: 40, v: 'CURA!', col: '#7aff8a' }); } }; }
{ const SC = SCREENS.stage, _u = SC.upd; SC.upd = function (dt) { const r = _u.call(this, dt); if (S && !S.loading) healBoxTick(dt); return r; }; }
EVO_FX.push(() => { if (!S || !S.boxes) return; for (const b of S.boxes) { if (!b.heal || b.hp <= 0) continue; const X = Math.round(b.x - S.camX), Y = Math.round(sy(b.y)) - 30 + Math.sin(GT * 5 + b.id) * 2; glow(X, Y, 14, [90, 255, 120], 0.6); G.fillStyle = '#ffffff'; G.fillRect(X - 4, Y - 1, 8, 3); G.fillRect(X - 1, Y - 4, 3, 8); G.fillStyle = '#2ad04a'; G.fillRect(X - 3, Y, 6, 1); G.fillRect(X, Y - 3, 1, 6); } });

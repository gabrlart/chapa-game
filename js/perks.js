// ===== ROGUELIKE: votação de bênçãos na loja (vantagem + desvantagem) =====
const PERKS = {
  furia: { n: 'FÚRIA', good: '+50% de dano', bad: 'não pode esquivar', col: '#ff4a3a', ic: 'enrage-flare' },
  fogo: { n: 'MÃO DE FOGO', good: 'seus golpes botam fogo', bad: null, col: '#ff9a2a', ic: 'fire-cast' },
  reflexo: { n: 'REFLEXO', good: '20% de chance de desviar', bad: null, col: '#7ad8ff', ic: 'blink-out' },
  vampiro: { n: 'VAMPIRO', good: 'cada golpe cura 1 de vida', bad: '+25% de dano recebido', col: '#d02a4a', ic: 'soul-drain' },
  gelo: { n: 'GELO ETERNO', good: '15% de chance de congelar', bad: null, col: '#9ae8ff', ic: 'ice-cast' },
  ferro: { n: 'PELE DE FERRO', good: 'recebe 30% menos dano', bad: null, col: '#c8ccd8', ic: 'shield-bubble' },
  ganancia: { n: 'GANÂNCIA', good: 'moedas em dobro', bad: 'inimigos +30% de vida', col: '#ffd23a', ic: 'coin-pickup' },
  turbo: { n: 'TURBO', good: 'especial enche 2x mais rápido', bad: '+15% de dano recebido', col: '#c07aff', ic: 'power-up-aura' },
  critico: { n: 'CRÍTICO', good: '25% de chance de dano x3', bad: '-10% de dano normal', col: '#ffffff', ic: 'crit-hit' },
  velocista: { n: 'VELOCISTA', good: '+45% de velocidade', bad: '+20% de dano recebido', col: '#7affa0', ic: 'haste' },
  vento: { n: 'BOTA DE VENTO', good: '+20% de velocidade', bad: null, col: '#aaffe0', ic: 'dash-dust' },
  vigor: { n: 'VIGOR', good: '+25% de vida máxima', bad: null, col: '#7aff8a', ic: 'heal-plus' },
  pulmao: { n: 'PULMÃO DE AÇO', good: 'especial enche agora + 25% mais rápido', bad: null, col: '#e0a0ff', ic: 'gp-chargeup' },
};
function hasPerk(k) { return S && S.perks && S.perks.includes(k); }
function startVote(p) { const ids = Object.keys(PERKS).filter(k => !(S.perks || []).includes(k)); const opts = []; while (opts.length < 3 && ids.length) opts.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]);
  S.vote = { opts, cur: S.players.map((q, i) => i % 3), ok: S.players.map(q => !!q.down), t: 15, shopP: p, end: 0 }; AUD.play('shop'); AUD.file('din', 0.5); SFX.ok(); }
function updVote(dt) { const V = S.vote; if (V.end) { V.end -= dt; if (V.end <= 0) { const p = V.shopP; S.vote = null; S.shop = { sel: 0, p, msg: '' }; AUD.file('kazoo', 0.4); } return; }
  V.t -= dt; S.players.forEach((q, i) => { if (V.ok[i]) return; const I = inp(q.dev); if (I.pl) { V.cur[i] = (V.cur[i] + 2) % 3; SFX.sel(); } if (I.pr) { V.cur[i] = (V.cur[i] + 1) % 3; SFX.sel(); } if (I.pa || I.pst) { V.ok[i] = true; SFX.ok(); SFX.voice(CHARS[q.cid].voice || 160); } });
  if (V.ok.every(Boolean) || V.t <= 0) { const cnt = [0, 0, 0]; S.players.forEach((q, i) => { if (!q.down || V.ok[i]) cnt[V.cur[i]]++; }); const mx = Math.max(...cnt); const best = [0, 1, 2].filter(i => cnt[i] === mx); V.win = best[Math.floor(Math.random() * best.length)]; V.cnt = cnt; V.end = 2.2; applyPerk(V.opts[V.win]); } }
function applyPerk(k) { S.perks = (S.perks || []).concat([k]); const P = PERKS[k]; addFx({ k: 'banner', txt: 'BÊNÇÃO: ' + P.n + '!', col: P.col }); AUD.file('impact', 0.4);
  for (const p of S.players) { PFX.on(P.ic, p, { fz: 40, sc: 0.7, add: true }); if (k === 'vigor') { p.maxhp = Math.round(p.maxhp * 1.25); p.hp = Math.min(p.maxhp, p.hp + p.maxhp * 0.25); } if (k === 'pulmao') p.sp = 100; }
  if (k === 'velocista') S.perkSpd = (S.perkSpd || 1) * 1.45; if (k === 'vento') S.perkSpd = (S.perkSpd || 1) * 1.2; if (k === 'ganancia') S.perkCoin = 2; }
function drawVote() { const V = S.vote, t = S.t; G.fillStyle = 'rgba(0,0,0,0.72)'; G.fillRect(0, 0, GW, GH); T('BÊNÇÃO DO MICANCA', GW / 2, 18, '#ffd23a', 16, 'center'); T('Votem! Cada bênção tem um preço.  A/D escolhe · J vota', GW / 2, 40, '#ddd', 8, 'center'); if (!V.end) T('tempo: ' + Math.ceil(V.t), GW / 2, 52, V.t < 5 ? '#ff5a5a' : '#aaa', 8, 'center');
  V.opts.forEach((k, i) => { const P = PERKS[k], x = 22 + i * 150, y = 66, w = 136, h = 150, win = V.end && V.win === i, lose = V.end && V.win !== i; G.globalAlpha = lose ? 0.35 : 1;
    box(x, y, w, h, win ? '#3a2a08' : '#16102a'); if (win) { G.strokeStyle = '#ffd23a'; G.lineWidth = 2; G.strokeRect(x + 1, y + 1, w - 2, h - 2); }
    PFX.frame(G, P.ic, x + w / 2, y + 40, t + i, 0.7); glow(x + w / 2, y + 36, 30, hexRgb(P.col), 0.4); T(P.n, x + w / 2, y + 70, P.col, 8, 'center');
    TW('+ ' + P.good, x + 8, y + 84, w - 14, '#7affa0', 8, 11); TW('- ' + P.bad, x + 8, y + 110, w - 14, '#ff7a6a', 8, 11);
    S.players.forEach((q, pi) => { if (V.cur[pi] !== i) return; const px = x + 14 + pi * 30, py = y + h - 18; G.fillStyle = PCOL[pi]; G.fillRect(px, py, 24, 12); T('P' + (pi + 1) + (V.ok[pi] ? '✓' : ''), px + 12, py + 2, '#000', 8, 'center'); });
    if (V.end && V.cnt) T(V.cnt[i] + ' voto' + (V.cnt[i] === 1 ? '' : 's'), x + w / 2, y + h + 4, '#fff', 8, 'center'); G.globalAlpha = 1; });
  if (S.perks && S.perks.length) T('Ativas: ' + S.perks.map(k => PERKS[k].n).join(', '), GW / 2, GH - 14, '#c8b8e8', 8, 'center'); }
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
// ---- efeitos das bênçãos ----
const _dmgEnemyP = dmgEnemy;
dmgEnemy = function (e, dmg, dir, heavy, src, opt = {}) { const pl = src && src.cid && S && S.perks && S.perks.length && e.hp > 0 && e.st !== 'dead';
  if (pl) { if (hasPerk('furia')) dmg *= 1.5; if (hasPerk('critico')) { if (Math.random() < 0.25) { dmg *= 3; addFx({ k: 'num', x: e.x, y: e.y, z: 92, v: 'CRÍTICO!', col: '#fff' }); } else dmg *= 0.9; } }
  const sp0 = src && src.sp; _dmgEnemyP(e, dmg, dir, heavy, src, opt); if (!pl) return;
  if (hasPerk('turbo') && src.sp > sp0) src.sp = Math.min(100, src.sp + (src.sp - sp0)); if (hasPerk('pulmao') && src.sp > sp0) src.sp = Math.min(100, src.sp + (src.sp - sp0) * 0.25);
  if (hasPerk('fogo') && dmg >= 1) { e.burn = Math.max(e.burn || 0, 2.5); if (Math.random() < 0.3) PFX.spawn('fireball-impact', e.x, e.y, { z: 40, sc: 0.4 }); }
  if (hasPerk('gelo') && dmg >= 1 && e.hp > 0 && Math.random() < 0.15) { e.frozen = Math.max(e.frozen || 0, e.boss ? 0.6 : 1.4); PFX.spawn('ice-shard-impact', e.x, e.y, { z: 40, sc: 0.5 }); }
  if (hasPerk('vampiro') && dmg >= 1 && !src.down) src.hp = Math.min(src.maxhp, src.hp + 1); };
const _dmgPlayerP = dmgPlayer;
dmgPlayer = function (p, dmg, dir, heavy, src) { if (S && S.perks && S.perks.length && !(p.down || p.inv > 0 || p.st === 'roll')) {
    if (hasPerk('reflexo') && Math.random() < 0.2) { p.inv = 0.3; addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: 'DESVIOU!', col: '#7ad8ff' }); PFX.spawn('blink-out', p.x, p.y, { z: 30, sc: 0.5 }); return; }
    if (hasPerk('ferro')) dmg *= 0.7; if (hasPerk('vampiro')) dmg *= 1.25; if (hasPerk('turbo')) dmg *= 1.15; if (hasPerk('velocista')) dmg *= 1.2; }
  return _dmgPlayerP(p, dmg, dir, heavy, src); };
const _doRollP = doRoll;
doRoll = function (p, dir, dy) { if (hasPerk('furia')) { if (!p.furyT || S.t - p.furyT > 1) { p.furyT = S.t; addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: 'FÚRIA: SEM ESQUIVA!', col: '#ff4a3a' }); } return; } return _doRollP(p, dir, dy); };
const _spawnEnemyP = spawnEnemy;
spawnEnemy = function (kind, side, opt) { const e = _spawnEnemyP(kind, side, opt); if (hasPerk('ganancia')) { e.hp *= 1.3; e.max *= 1.3; } return e; };

const PROJ_PFX = { orbS: ['shadow-bolt-flight', [180, 80, 255], 0.6, 'shadow-bolt-impact'], plasma: ['lightning-bolt-flight', [120, 220, 255], 0.6, 'lightning-bolt-impact'], eorb: ['shadow-bolt-flight', [190, 70, 255], 0.6], efire: ['fireball-flight', [255, 140, 60], 0.55], elaser: ['lightning-bolt-flight', [255, 80, 80], 0.5] };
// ===== STAGE: update loop, drawing, HUD, dialogue, shop, cinematics =====
function updStage(dt) {
  const st = S; st.t += dt;
  if (CUT || VC) { updCut(dt); return; }
  if (st.dlg) { updDialog(dt); return; }
  if (st.cine) { st.cine.t += dt; if (st.cine.t > 1.0) st.cine = null; return; }
  if (st.shop) { updShop(); return; }
  if (st.vote) { updVote(dt); return; }
  if (st.phase === 'over') { st.overT += dt; if (st.overT > 1 && anyP('pok')) startStage(st.id, st.players.map(p => ({ dev: p.dev, cid: p.cid, skin: p.skin }))); if (st.overT > 1 && anyP('pback')) { S = null; goScreen('map'); } return; }
  if (st.paused) { updPause(); return; }
  if (devices().some(d => inp(d).pst) || KP.Escape || KP.KeyP) { st.paused = true; st.pauseSel = 0; AUD.file('discord_not', 0.4); return; }
  if (st.hitstop > 0) { st.hitstop -= dt; dt *= 0.2; }
  if (st.phase === 'intro') { st.introT += dt; for (const p of st.players) { p.animClock = (p.animClock || 0) + dt; if (st.introT < 1.8) { p.x += 50 * dt; p.st = 'walk'; p.face = 1; } else p.st = 'idle'; } if (st.introT > 1.8 && !st.introDone) { st.introDone = 1; startDialog(st.SD.intro, () => { st.phase = 'play'; }); } return; }
  for (const p of st.players) updPlayer(p, dt);
  for (const e of st.enemies) updEnemy(e, dt);
  st.enemies = st.enemies.filter(e => !(e.st === 'dead' && e.stT > 1.4));
  // projectiles
  updBombs(dt); if (st.chainEvt) updChainsEvt(dt); CUR_HK = null;
  for (const q of st.proj) { CUR_HK = /bullet|pellet/.test(q.kind) ? 'nova' : null; q.x += q.vx * dt; if (q.vy) q.y = clamp(q.y + q.vy * dt, 0, FLOOR_H - 4); if (q.vz !== undefined) { q.z += q.vz * dt; q.vz -= 300 * dt; } q.life -= dt;
    if (q.team === 0) { for (const e of st.enemies) if (e.hp > 0 && Math.abs(e.x - q.x) < 10 * e.size && Math.abs(e.y - q.y) < 12 && !(q.hl && q.hl.includes(e))) { if (/bullet|pellet/.test(q.kind)) PFX.spawn('bullet-impact', q.x, q.y, { z: q.z, sc: 0.45, flip: -Math.sign(q.vx) }); if (q.kind === 'rocket') { q.life = 0; } dmgEnemy(e, q.dmg, Math.sign(q.vx), false, q.owner, { col: q.kind === 'orbA' ? [200, 110, 255] : q.kind === 'orbI' ? [150, 220, 255] : null }); if (PROJ_PFX[q.kind] && PROJ_PFX[q.kind][3]) { PFX.spawn(PROJ_PFX[q.kind][3], q.x, q.y, { z: q.z, sc: 0.55, flip: Math.sign(q.vx) }); if (q.kind === 'plasma') e.frozen = Math.max(e.frozen || 0, 0.25); } else if (q.kind === 'orbA') { PFX.spawn('arcane-bolt-impact', q.x, q.y, { z: q.z, sc: 0.55, flip: Math.sign(q.vx) }); if (Math.random() < 0.35) PFX.spawn('void-rift', e.x, e.y, { z: 40, sc: 0.4, add: true }); } else if (q.kind === 'orbI') { PFX.spawn('ice-shard-impact', q.x, q.y, { z: q.z, sc: 0.55, flip: Math.sign(q.vx) }); e.frozen = Math.max(e.frozen || 0, 0.35); } if (q.push) e.kb = Math.sign(q.vx) * 60; if (q.pierce) (q.hl = q.hl || []).push(e); else { q.life = 0; break; } } for (const b of st.boxes) if (b.hp > 0 && Math.abs(b.x - q.x) < 10 && Math.abs(b.y - q.y) < 12) { breakBox(b); q.life = 0; } }
    else for (const p of st.players) if (!p.down && Math.abs(p.x - q.x) < 10 && Math.abs(p.y - q.y) < 10 && q.kind !== 'jug' && q.kind !== 'tnt') { dmgPlayer(p, q.dmg, Math.sign(q.vx), false); if (q.kind === 'eshock' && !p.down) { p.stunT = 1.1; addFx({ k: 'num', x: p.x, y: p.y, z: 80, v: 'CHOQUE!', col: '#8af0ff' }); } q.life = 0; }
    if (q.life <= 0 && q.onEnd) { q.onEnd(q); q.onEnd = null; } }
  CUR_HK = null; st.proj = st.proj.filter(q => q.life > 0 && q.x > st.camX - 40 && q.x < st.camX + GW + 40);
  // zones
  for (const z of st.zones) { z.t += dt; z.tk = (z.tk || 0) + dt; if (z.tk > 0.25) { z.tk = 0; if (z.team === 1) { for (const p of st.players) if (!p.down && Math.hypot(p.x - z.x, (p.y - z.y) * 2) < z.r) dmgPlayer(p, z.dps * 0.25, 1, false); } else for (const e of st.enemies) if (e.hp > 0 && Math.hypot(e.x - z.x, (e.y - z.y) * 2) < z.r) { e.hp -= z.dps * 0.25; addFx({ k: 'num', x: e.x, y: e.y, z: 60, v: Math.round(z.dps * 0.25), col: '#8aff6a' }); if (e.hp <= 0) dmgEnemy(e, 0.1, 1, true, z.owner); } } }
  st.zones = st.zones.filter(z => z.t < z.dur);
  for (const w of st.warns) { w.t += dt; if (w.t >= w.dur && w.cb) { w.cb(); w.cb = null; } } st.warns = st.warns.filter(w => w.t < w.dur + 0.05);
  for (const it of st.items) { it.z += it.vz * dt; if (it.z > 0) it.vz -= 400 * dt; else { it.z = 0; it.vz = 0; } if (it.k === 'coin' || it.k === 'pouch') for (const p of st.players) if (!p.down && !it.got && Math.abs(p.x - it.x) < 14 && Math.abs(p.y - it.y) < 10 && it.z < 6) { it.got = 1; { const g = it.v * (p.perkCoin || st.perkCoin || 1); st.coins += g; p.cash = (p.cash || 0) + g; } SFX.coin(); PFX.spawn('coin-pickup', it.x, it.y, { z: 10, sc: 0.5 }); if (it.k === 'pouch') { PFX.spawn('gp-coins', it.x, it.y, { z: 20, sc: 0.5 }); addFx({ k: 'num', x: p.x, y: p.y, z: 80, v: '+' + it.v + ' MOEDAS!', col: '#ffd23a' }); emote(p, 'happy', { force: 1 }); } } }
  updChests(dt);
  st.items = st.items.filter(i => !i.got);
  FXR.update(dt); PFX.update(dt); updGibs(dt); if (typeof updHelis === "function") updHelis(dt); if (st.shields) { for (const s of st.shields) s.t += dt; st.shields = st.shields.filter(s => s.t < s.dur); } for (const e of st.players.concat(st.enemies)) if (e.emoteT > 0) e.emoteT -= dt; for (const d of st.decals) d.t += dt; st.decals = st.decals.filter(d => d.t < 6);
  for (const q of st.parts) { q.t += dt; q.x += q.vx * dt; q.y = clamp(q.y + q.vy * dt, -10, FLOOR_H); q.z += q.vz * dt; q.vz -= q.g * dt; if (q.z < 0) { q.z = 0; q.vz *= -0.35; q.vx *= 0.6; } q.vx *= Math.pow(0.4, dt); } st.parts = st.parts.filter(q => q.t < q.life);
  for (const f of st.fx) f.t += dt; st.fx = st.fx.filter(f => f.t < (f.k === 'banner' ? 1.8 : f.k === 'freeze' || f.k === 'beam' ? 0.9 : f.k === 'num' ? 0.9 : f.k === 'ko' ? 0.6 : f.k === 'muzzle' ? 0.12 : f.k === 'ghost' ? 0.25 : f.k === 'spark' ? 0.32 : 0.5));
  // camera + waves
  const alive = st.players.filter(p => !p.down); const ax = (alive.length ? alive : st.players).reduce((a, p) => a + p.x, 0) / Math.max(1, (alive.length ? alive : st.players).length);
  let tx = Math.max(st.camX, ax - GW * 0.42); if (st.lockX !== null) tx = st.lockX; tx = clamp(tx, 0, st.SD.len - GW); st.camX += (tx - st.camX) * Math.min(1, dt * 5);
  const wv = st.SD.waves[st.wave];
  if (st.lockX === null && wv && st.camX + GW * 0.62 >= wv.x) { st.lockX = clamp(wv.x - GW * 0.4, 0, st.SD.len - GW); st.waveT = 0;
    if (wv.e) wv.e.forEach(([k, s], i) => setTimeout(() => { if (S === st) spawnEnemy(k, s); }, i * 500)); if (wv.say && !wv.mini && !wv.boss) startDialog(wv.say, () => { }); { const np = st.players.length; if (np > 1 && wv.e) { const ex = Math.round(wv.e.length * 0.35 * (np - 1)); for (let i = 0; i < ex; i++) setTimeout(() => { if (S === st) spawnEnemy(wv.e[i % wv.e.length][0], i % 2 ? 1 : -1); }, (wv.e.length + i) * 450); } }
    if (wv.mini && !wv.npc) { const list = Array.isArray(wv.mini) ? wv.mini : Array(wv.count || 1).fill(wv.mini); list.forEach((k, i) => { const e = spawnEnemy(k, i % 2 ? -1 : 1, { mini: 1, x: st.lockX + (i % 2 ? 40 : GW - 40) + rnd(-20, 20), y: 15 + i * 28 }); e.mini = 1; if (k === 'cavaleiro') { e.mount = { hp: 90 * S.diff.hp, max: 90 * S.diff.hp, hit: 0, col: ['#7a4a24', '#2a2a2a', '#c8a070'][i % 3] }; e.z = 24; } }); addFx({ k: 'banner', txt: 'MINI-CHEFE: ' + (Array.isArray(wv.mini) ? 'GANGUE MEXICANA' : ENEMIES[list[0]].name), col: '#ff8a3a' }); if (wv.say) startDialog(wv.say, () => { }); AUD.play('boss'); }
    if (wv.npc) { const e = spawnEnemy(wv.mini, 1, { mini: 1, x: st.lockX + GW * 0.72, y: 50 }); e.st = 'npc'; e.npc = 1; st.npc = e; }
    if (wv.boss) { for (const q of st.players) emote(q, Math.random() < 0.5 ? 'shock' : 'alert', { force: 1 }); AUD.stop(); const e = spawnEnemy(wv.boss, 1, { x: st.lockX + GW * 0.7, y: 50, drop: wv.boss === 'vini' }); e.cd = 2.5; st.boss = e; S.shake = 8; AUD.file('horn', 0.5); st.pendDlg = { t: wv.boss === 'vini' ? 1.3 : 0.4 }; st.pendDlg.f = () => bossIntroGo(wv.boss, () => { AUD.play('boss'); addFx({ k: 'banner', txt: (SECRET_INFO[wv.boss] ? 'CHEFE SECRETO: ' : 'CHEFÃO: ') + bossName(wv.boss), col: '#ff3a5a' }); }); } }
  if (st.pendDlg) { st.pendDlg.t -= dt; if (st.pendDlg.t <= 0) { const f = st.pendDlg.f; st.pendDlg = null; S.shake = 10; f(); } }
  if (st.npc && st.npc.st === 'npc') { const e = st.npc; e.face = -1; for (const p of st.players) if (!p.down && Math.abs(p.x - e.x) < 40 && Math.abs(p.y - e.y) < 18 && inp(p.dev).pa) { startDialog(ALLLATE_TALK.concat([['CHOICE', '?']]), () => { e.st = 'walk'; e.npc = 0; e.cd = 1; startDialog([['ALL LATE', 'COMO ASSIM "?"?! ALL LATE NÃO ACEITA "?"!!!']], () => { AUD.play('boss'); addFx({ k: 'banner', txt: 'MINI-CHEFE: ALL LATE', col: '#ff8a3a' }); }); }); } }
  if (st.lockX !== null) { st.waveT += dt; const busyNpc = st.npc && st.npc.st === 'npc'; if (st.waveT > (wv.e ? wv.e.length * 0.5 + 0.5 : 1) && !busyNpc && st.enemies.every(e => e.hp <= 0)) {
      st.lockX = null; st.wave++; if (wv.mini) { AUD.play(st.SD.music); st.npc = null; } if (wv.boss && typeof ambushCheck === 'function' && ambushCheck(st)) { st.wave--; } else if (wv.boss) { st.phase = 'outro'; st.bossDone = true; AUD.play('victory'); for (const p of st.players) if (!p.down) setSt(p, 'win'); setTimeout(() => { if (S !== st) return; if (CUTS[st.id + 'out']) playCut(st.id + 'out', () => stageClear()); else startDialog(st.SD.bossOutro, () => stageClear()); }, 1400); } else { st.goT = 2.6; AUD.tone(880, 0.1, 'square', 0.08); AUD.tone(1175, 0.15, 'square', 0.08, 0, 0.1); } } }
  if (st.goT > 0) st.goT -= dt;
  // shop
  const sx = st.SD.shopX; if (st.lockX === null && !st.bossDone) for (const p of st.players) if (!p.down && Math.abs(p.x - sx) < 34 && inp(p.dev).pa && !st.enemies.some(e => e.hp > 0)) { if (!p.shopUI) { openShopP(p); } }
  st.shake *= Math.pow(0.002, dt); if (st.shake < 0.3) st.shake = 0; st.flash = Math.max(0, st.flash - dt * 2.5);
}
function stageClear() {
  const st = S, id = st.id; SAVE.cleared[id] = 1; SAVE.coins += st.coins;
  const q = []; const bossId = STAGE_BOSS[id];
  SAVE.cards = SAVE.cards || {}; if (bossId && !SAVE.cards[bossId]) { SAVE.cards[bossId] = 1; q.push(['card', bossId]); }
  if (id === '1-1' && SAVE.opt.diff === 2 && st.deaths === 0 && !SAVE.secrets.micanca) { SAVE.secrets.micanca = 1; q.push(['card', 'micanca']); }
  if (id === '2-3' && SAVE.opt.diff === 2 && st.deaths === 0 && !SAVE.secrets.lelinho) { SAVE.secrets.lelinho = 1; q.push(['card', 'lelinho']); }
  q.push(['minigame', null]); q.push(['results', { id, coins: st.coins, kills: st.kills, players: st.players.map(p => ({ cid: p.cid, skin: p.skin, score: p.score || 0, dev: p.dev })) }]);
  if (id === '1-3') q.push(['chainsTut']); if (id === '2-3') q.push(['chEnd', 2]); if (id === '3-3') q.push(['chEnd', 3]);
  LAST_PLAYERS = st.players.map(p => ({ dev: p.dev, cid: p.cid, skin: p.skin })); save(); QUEUE = q; S = null; FXR.clear(); PFX.clear(); nextQueue();
}
// ---------------- dialogue (Undertale style) ----------------
function updDialog(dt, H = S) {
  const D = H.dlg, L = D.lines[D.i]; if (!L) { const f = D.done; H.dlg = null; if (f) f(); return; }
  if (L[0] === 'CHOICE') { if (anyP('pok')) { SFX.ok(); D.i++; } return; }
  const spd = 34; const prev = Math.floor(D.ch); D.ch += dt * spd; const n = Math.floor(D.ch);
  if (n > prev && n <= L[1].length && L[1][n - 1] !== ' ' && n % 2 === 0) SFX.voice((SPEAKERS[L[0]] || {}).pitch || 160);
  if (anyP('pst')) { if (n < L[1].length) D.ch = 999; else { D.i++; D.ch = 0; SFX.sel(); } }
}
function drawDialog(H = S) {
  const D = H.dlg, L = D.lines[D.i]; if (!L) return;
  if (L[0] === 'CHOICE') { box(160, 186, 160, 50); T('RESPONDER:', 172, 196, '#ffd23a'); T('▶ ' + L[1], 200, 216, '#fff', 16); return; }
  const sp = SPEAKERS[L[0]] || {}; box(8, 184, GW - 16, 80, '#0e0818', '#fff');
  let tx = 16; const typing = Math.floor(H.dlg.ch) < L[1].length; const bb = speakerBust(L[0], 66, 1.9, typing && Math.floor(H.t * 9) % 2, (H.t % 3.1) < 0.13);
  if (bb) { const col = sp.col ? [parseInt(sp.col.slice(1, 3), 16), parseInt(sp.col.slice(3, 5), 16), parseInt(sp.col.slice(5, 7), 16)] : [120, 90, 160]; portraitFrame(14, 190, 66, col, H.t); G.drawImage(bb, 14, 190); G.strokeStyle = sp.col || '#fff'; G.strokeRect(13.5, 189.5, 67, 67); tx = 88; }
  T(L[0], tx, 192, sp.col || '#fff'); const shown = L[1].slice(0, Math.floor(D.ch)); TW(shown, tx, 206, GW - tx - 18, '#fff', 8, 12);
  if (Math.floor(D.ch) >= L[1].length && Math.floor(H.t * 3) % 2) T('ENTER ▼', GW - 56, 250, '#ffd23a');
}
// ---------------- shop ----------------
function updShop() { const sh = S.shop, I = inp(sh.p.dev); if (I.pu || anyP('pu')) { sh.sel = (sh.sel + SHOP.length - 1) % SHOP.length; SFX.sel(); } if (I.pd || anyP('pd')) { sh.sel = (sh.sel + 1) % SHOP.length; SFX.sel(); }
  if (anyP('pok')) { const it = SHOP[sh.sel]; if (!it.f) { sh.msg = 'Tudo liberado nesta versão!'; SFX.ok(); } else if (S.coins + SAVE.coins < it.price) { sh.msg = 'Moeda insuficiente, parceiro.'; SFX.back(); } else { if (S.coins >= it.price) S.coins -= it.price; else { SAVE.coins -= it.price - S.coins; S.coins = 0; } for (const p of S.players) if (!p.down) it.f(p); sh.msg = 'Comprado! Valeu, freguês!'; SFX.coin(); } }
  if (anyP('pb') || anyP('pback')) { S.shop = null; AUD.play(S.SD.music); } }
function drawShop() { const sh = S.shop; G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(0, 0, GW, GH); box(60, 30, 360, 210); const V = S.SD.vendor || ['micanca']; V.forEach((cid, i) => { const D = VCH(cid); const f = frameOf(D, D.skins[cid === 'micanca' ? 4 : 0][1], cid === 'moscou' ? 'taunt' : 'idle', S.t, 'shop' + cid); G.drawImage(f, 100 + i * 26 - (f.nox ?? f.ox), 205 - (f.noy ?? f.oy)); }); T(S.SD.vendorName || (V.length > 1 ? 'MOSCOU & ABILABA' : 'LOJINHA DO MICANCA'), 150, 42, '#ffd23a'); T('MOEDAS: ' + (S.coins + SAVE.coins), 150, 58, '#ffe08a');
  SHOP.forEach((it, i) => { const y = 80 + i * 32, sel = i === sh.sel; if (sel) { G.fillStyle = 'rgba(255,210,60,0.18)'; G.fillRect(146, y - 4, 262, 28); } T((sel ? '▶ ' : '  ') + it.n, 150, y, sel ? '#ffd23a' : '#fff'); T(it.d, 166, y + 12, '#bbb', 8); T(it.price ? it.price + '$' : '—', 370, y, '#ffe08a'); });
  T(sh.msg, 150, 212, '#7aff8a'); T('J compra · K sai', 150, 226, '#aaa'); }
// ---------------- pause ----------------
function updPause() { const st = S; if (anyP('pu')) { st.pauseSel = (st.pauseSel + 2) % 3; SFX.sel(); } if (anyP('pd')) { st.pauseSel = (st.pauseSel + 1) % 3; SFX.sel(); } if (anyP('pok')) { SFX.ok(); if (st.pauseSel === 0) st.paused = false; else if (st.pauseSel === 1) startStage(st.id, st.players.map(p => ({ dev: p.dev, cid: p.cid, skin: p.skin }))); else { S = null; AUD.stop(); FXR.clear(); PFX.clear(); goScreen('map'); } } else if (KP.Escape || KP.KeyP || anyP('pst')) st.paused = false; }
// ---------------- draw ----------------
function sy(y) { return LANE0 + y; }
function bossIntroGo(b, cb) { if (S.id[0] === '3' && CUTS[b]) playCut(b, cb); else startDialog(S.SD.bossIntro, cb); }
function drawStage() { if (CUT || VC) { drawCut(); return; }
  const st = S, t = st.t; G.save(); if (st.shake && SAVE.opt.shake) G.translate(Math.round(rnd(-st.shake, st.shake)), Math.round(rnd(-st.shake, st.shake)));
  drawStageBack(st.bg, G, st.camX, t);
  const X = x => Math.round(x - st.camX);
  // shop stand
  const sx = X(st.SD.shopX); if (sx > -60 && sx < GW + 60 && !st.bossDone) { G.fillStyle = '#5a3a1a'; G.fillRect(sx - 30, sy(-6) - 30, 60, 30); G.fillStyle = '#ffd23a'; G.fillRect(sx - 34, sy(-6) - 44, 68, 14); T('LOJA', sx - 16, sy(-6) - 41, '#3a1a0a'); (st.SD.vendor || ['micanca']).forEach((cid, i) => { const D = VCH(cid); const f = frameOf(D, D.skins[0][1], cid === 'moscou' ? 'taunt' : 'idle', t, 'stand' + cid); G.save(); G.translate(sx + 4 + i * 22, sy(-6)); G.scale(-1, 1); G.drawImage(f, -(f.nox ?? f.ox), -(f.noy ?? f.oy)); G.restore(); }); if (st.players.some(p => Math.abs(p.x - st.SD.shopX) < 34) && st.lockX === null) T('J: LOJA', sx - 26, sy(-6) - 60, '#fff'); }
  // warnings + zones
  for (const w of st.warns) { const a = 0.25 + 0.35 * Math.abs(Math.sin(w.t * 14)); G.fillStyle = `rgba(255,30,40,${a})`; if (w.k === 'c' && w.pfx) { } else if (w.k === 'c') { G.beginPath(); G.ellipse(X(w.x), sy(w.y), w.r, w.r * 0.45, 0, 0, 7); G.fill(); G.strokeStyle = '#ff3a3a'; G.stroke(); } else { const x0 = X(Math.min(w.x0, w.x1)), x1 = X(Math.max(w.x0, w.x1)); G.fillRect(x0, sy(w.y) - w.w / 2, x1 - x0, w.w); } }
  for (const d of st.decals) { const a = d.t < 5 ? 1 : 1 - (d.t - 5); const x = X(d.x), y = sy(d.y), k = Math.min(1, d.t * 8), r = d.r * k; G.globalAlpha = a; G.fillStyle = '#2a2026'; G.beginPath(); G.ellipse(x, y, r * 1.15, r * 0.38, 0, 0, 7); G.fill(); G.fillStyle = '#120c10'; G.beginPath(); G.ellipse(x, y + 1, r * 0.8, r * 0.24, 0, 0, 7); G.fill(); G.fillStyle = '#5a4a48'; for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + d.seed; G.fillRect(Math.round(x + Math.cos(an) * r * 1.2), Math.round(y + Math.sin(an) * r * 0.42) - 1, 3, 2); } G.strokeStyle = '#140e12'; G.lineWidth = 1; for (let i = 0; i < 5; i++) { const an = i * 1.3 + d.seed; G.beginPath(); G.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.35); G.lineTo(x + Math.cos(an) * r * 1.8, y + Math.sin(an + 0.3) * r * 0.6); G.stroke(); } if (d.t < 1) glow(x, y - 4, r * 1.6, [255, 160, 80], 0.5 * (1 - d.t)); G.globalAlpha = 1; }
  if (st.stains) { st.stains = st.stains.filter(b => (b.t += 1 / 60) < 5.5); for (const b of st.stains) { const k = Math.min(1, b.t / b.d), a = Math.min(1, (5.5 - b.t) / 1.2); G.fillStyle = `rgba(110,8,14,${0.75 * a})`; G.beginPath(); G.ellipse(X(b.x), sy(b.y), b.r * (0.4 + 0.6 * k), b.r * 0.38 * (0.4 + 0.6 * k), 0, 0, 7); G.fill(); G.fillStyle = `rgba(170,20,30,${0.5 * a})`; G.beginPath(); G.ellipse(X(b.x) - 0.5, sy(b.y) - 0.3, b.r * 0.5 * k, b.r * 0.18 * k, 0, 0, 7); G.fill(); } }
  FXR.draw(G, st.camX, 'back'); PFX.draw(G, st.camX, 'back'); drawGibs(X);
  for (const z of st.zones) { if (z.vfx) { glow(X(z.x), sy(z.y) - 16, z.r * 0.8, [120, 255, 90], 0.12 * Math.min(1, z.dur - z.t)); continue; } const a = Math.min(1, z.t * 3) * Math.min(1, (z.dur - z.t)); const col = z.k === 'fog' ? [120, 255, 90] : z.k === 'milk' ? [255, 250, 230] : [200, 100, 255]; for (let i = 0; i < 10; i++) { const an = i * 0.7 + z.t * (z.k === 'fog' ? 0.8 : 2), r = z.r * (0.3 + 0.6 * ((i * 37 % 10) / 10)); G.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(z.k === 'milk' ? 0.4 : 0.22) * a})`; const px = X(z.x) + Math.cos(an) * r * 0.8, py = sy(z.y) - (z.k === 'fog' ? 20 : 0) + Math.sin(an * 1.3) * r * 0.25; G.fillRect(px - 12, py - 6, 24, 12); } if (z.k === 'milk') { G.fillStyle = `rgba(255,255,255,${0.5 * a})`; G.beginPath(); G.ellipse(X(z.x), sy(z.y), z.r, z.r * 0.4, 0, 0, 7); G.fill(); for (let i = 0; i < 4; i++) { const bt = (t * 2 + i / 4) % 1; G.fillStyle = '#fff'; G.fillRect(X(z.x) - 20 + i * 12, sy(z.y) - bt * 8, 2, 2); } } glow(X(z.x), sy(z.y) - 16, z.r * 0.9, col, 0.18 * a); }
  // boxes, items
  for (const b of st.boxes) if (b.hp > 0) { const x = X(b.x), y = sy(b.y); G.fillStyle = 'rgba(0,0,0,.35)'; G.fillRect(x - 10, y - 2, 20, 4); G.fillStyle = '#8a5a2a'; G.fillRect(x - 9, y - 18, 18, 17); G.fillStyle = '#c08a4a'; G.fillRect(x - 9, y - 18, 18, 2); G.fillRect(x - 9, y - 10, 18, 1); G.fillStyle = '#3a2210'; G.fillRect(x - 9, y - 18, 1, 17); G.fillRect(x + 8, y - 18, 1, 17); }
  for (const it of st.items) { const x = X(it.x), y = sy(it.y) - it.z; if (it.k === 'weap' || it.k === 'chainItem') { drawPickup(it, x, y, t); continue; } if (it.k === 'coin') { const w = Math.max(0.6, Math.abs(Math.cos(t * 6 + it.x)) * 3.6); G.fillStyle = 'rgba(0,0,0,0.3)'; G.beginPath(); G.ellipse(x, sy(it.y) + 1, 3.5, 1.2, 0, 0, 7); G.fill(); G.fillStyle = '#b8860a'; G.beginPath(); G.ellipse(x, y - 4.5, w + 0.6, 4.1, 0, 0, 7); G.fill(); G.fillStyle = '#ffd23a'; G.beginPath(); G.ellipse(x, y - 4.5, w, 3.5, 0, 0, 7); G.fill(); if (w > 1.5) { G.fillStyle = '#fff6b0'; G.fillRect(x - w * 0.5, y - 7, 1, 1.5); G.fillStyle = '#c8960a'; G.fillRect(x - 0.5, y - 6, 1, 3); } }
    else if (it.k === 'pouch') { const im = SPRI.pouch; if (im) { const f = Math.floor(t * 10) % 16; G.drawImage(im, f * 50, 0, 50, 48, x - 12, y - 24, 25, 24); } }
    else { const im = SPRI.food; G.fillStyle = 'rgba(0,0,0,0.3)'; G.beginPath(); G.ellipse(x, sy(it.y) + 1, 7, 2, 0, 0, 7); G.fill(); if (im && it.s.i !== undefined) G.drawImage(im, it.s.i * 16, 0, 16, 16, x - 8, y - 16 + Math.sin(t * 4 + it.x) * 1, 16, 16); else { G.fillStyle = it.s.col; G.fillRect(x - 6, y - 10, 12, 9); } } }
  drawChests(X, t);
  // entities sorted by depth
  const L = [...st.players, ...st.enemies].sort((a, b) => a.y - b.y);
  for (const o of L) drawEntity(o, t, X);
  // projectiles
  for (const q of st.proj) { const x = X(q.x), y = sy(q.y) - q.z; const c = { bullet: '#fff6a0', ebullet: '#ff5a5a', orbG: '#6aff8a', orbR: '#ff6a5a', orbI: '#aaf0ff', banana: '#ffe04a', arrow: '#e8e8f0', crow: '#1a1a22', jug: '#ffffff' }[q.kind] || '#fff';
    if (q.kind === 'tnt') { G.fillStyle = '#c02a2a'; G.fillRect(x - 4, y - 2, 8, 4); G.fillStyle = '#ffe04a'; G.fillRect(x + 4, y - 4, 2, 2); glow(x + 5, y - 3, 8, [255, 200, 60], 0.9); }
    else if (q.kind === 'gun') drawThrownGun(q, x, y);
    else if (q.kind === 'rocket') { G.save(); G.translate(x, y); G.scale(Math.sign(q.vx), 1); if (SPRI.rocket) G.drawImage(SPRI.rocket, -10, -5, 20, 10); else { G.fillStyle = '#3a4a3a'; G.fillRect(-8, -2, 14, 4); } G.restore(); PFX.frame(G, 'rocket-exhaust', x - Math.sign(q.vx) * 10, y, S.t, 0.4, -Math.sign(q.vx)); glow(x - Math.sign(q.vx) * 8, y, 14, [255, 160, 60], 0.7); }
    else if (q.kind === 'fist') { const s = 1 + Math.sin(S.t * 30) * 0.05; G.save(); G.translate(x, y); G.scale(Math.sign(q.vx) * s, s); glow(0, 0, 60, [255, 200, 60], 0.8); G.fillStyle = '#ffd040'; G.beginPath(); G.ellipse(0, 0, 26, 20, 0, 0, 7); G.fill(); G.fillStyle = '#fff0a0'; for (let k = 0; k < 4; k++) G.fillRect(14, -14 + k * 8, 10, 6); G.fillStyle = '#c89018'; G.fillRect(-24, -6, 14, 14); G.fillStyle = '#ffffff'; G.fillRect(-10, -12, 18, 3); G.restore(); for (let k = 1; k < 5; k++) glow(x - Math.sign(q.vx) * k * 14, y, 20 - k * 3, [255, 220, 100], 0.4); }
    else if (q.kind === 'crow') { G.fillStyle = '#0a0a10'; G.fillRect(x - 5, y - 2, 10, 4); G.fillRect(x - 2, y - 5 - Math.abs(Math.sin(t * 30)) * 3, 4, 4); G.fillStyle = '#ff3a3a'; G.fillRect(x + 3 * Math.sign(q.vx), y - 1, 1, 1); glow(x, y, 12, [180, 100, 255], 0.4); }
    else if (q.kind === 'jug') { G.fillStyle = '#fff'; G.fillRect(x - 3, y - 6, 6, 8); }
    else if (PROJ_PFX[q.kind]) { const [nm, col, sc] = PROJ_PFX[q.kind]; PFX.frame(G, nm, x, y, S.t, sc || 0.55, Math.sign(q.vx) || 1); glow(x, y, 18, col, 0.55); }
    else if (q.kind === 'orbA' || q.kind === 'orbI') { const nm = q.kind === 'orbA' ? 'arcane-bolt-flight' : 'ice-shard-flight'; PFX.frame(G, nm, x, y, S.t, 0.55, Math.sign(q.vx)); glow(x, y, 16, q.kind === 'orbA' ? [190, 100, 255] : [130, 210, 255], 0.5); }
    else if (q.kind.startsWith('orb')) { const col = q.kind === 'orbG' ? [90, 255, 130] : q.kind === 'orbR' ? [255, 90, 70] : [150, 230, 255]; for (let k = 1; k <= 5; k++) glow(x - Math.sign(q.vx) * k * 6, y + Math.sin(S.t * 30 + k) * 1.5, 10 - k, col, 0.5 - k * 0.08); glow(x, y, 22, col, 1); G.fillStyle = `rgb(${col})`; G.fillRect(x - 4, y - 4, 8, 8); G.fillStyle = '#fff'; G.fillRect(x - 2, y - 3, 4, 6); G.fillRect(x - 3, y - 2, 6, 4); if (Math.random() < 0.5) addParts(q.x, q.y, q.z, 1, col, { spd: 30, up: 20, life: 0.3, grav: 0 }); }
    else { const gc = q.kind === 'ebullet' ? [255, 60, 60] : q.kind === 'arrow' ? [200, 255, 200] : [255, 230, 120]; const d = -Math.sign(q.vx); const tr = G.createLinearGradient(x, 0, x + d * 26, 0); tr.addColorStop(0, `rgba(${gc},0.9)`); tr.addColorStop(1, `rgba(${gc},0)`); G.fillStyle = tr; G.fillRect(Math.min(x, x + d * 26), y - 1, 26, 3); G.fillStyle = c; G.fillRect(x - (q.kind === 'arrow' ? 8 : 4), y - 1, q.kind === 'arrow' ? 12 : 7, 2); G.fillStyle = '#fff'; G.fillRect(x - 1, y - 1, 3, 2); glow(x, y, 14, gc, 0.75); } }
  for (const q of st.parts) { const a = 1 - q.t / q.life; const x = X(q.x), y = sy(q.y) - q.z; G.fillStyle = `rgba(${q.col[0]},${q.col[1]},${q.col[2]},${a})`; G.fillRect(Math.round(x), Math.round(y), q.sz, q.sz); if (q.glow && q.sz > 2) glow(x + 1, y + 1, 6, q.col, 0.5 * a); }
  drawFx(X, t);
  for (const b of st.bombs) { const x = X(b.x), y = sy(b.y); G.fillStyle = '#c02a2a'; G.fillRect(x - 5, y - 8, 10, 6); G.fillStyle = '#ffe04a'; if (Math.floor(b.t * 16) % 2) { G.fillRect(x + 4, y - 11, 2, 2); glow(x + 5, y - 10, 10, [255, 200, 60], 0.9); } if (b.fuse - b.t < 0.5) glow(x, y - 6, 18, [255, 60, 40], 0.6); }
  FXR.draw(G, st.camX, 'front'); PFX.draw(G, st.camX, 'front'); if (typeof drawHelis === 'function') drawHelis();
  drawLighting(st, X, t);
  drawStageFront(st.bg, G, st.camX, t);
  G.restore();
  if (st.flash > 0) { G.fillStyle = `rgba(255,255,255,${st.flash})`; G.fillRect(0, 0, GW, GH); }
  if (st.goT > 0 && Math.floor(st.goT * 4) % 2) { T('PODE IR ▶▶', GW - 130, 100, '#ffd23a', 16); }
  drawHUD();
  if (st.cine) drawCine();
  if (st.dlg) drawDialog();
  if (st.shop) drawShop(); if (st.vote) drawVote();
  if (st.paused) { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(0, 0, GW, GH); T('PAUSA', GW / 2, 60, '#ffd23a', 16, 'center'); ['CONTINUAR', 'REINICIAR FASE', 'VOLTAR PRO MAPA'].forEach((o, i) => T((st.pauseSel === i ? '▶ ' : '  ') + o, GW / 2, 100 + i * 18, st.pauseSel === i ? '#ffd23a' : '#fff', 8, 'center')); ['MOVER: WASD / ANALÓGICO', 'J: FRACO   K: FORTE / USAR ITEM', 'ESPAÇO: ESPECIAL   E: ESQUIVA   T: PROVOCAR', 'ENTER / P / ESC: PAUSA'].forEach((l, i) => T(l, GW / 2, 178 + i * 13, '#9a8ab8', 8, 'center')); }
  if (st.phase === 'over') { G.fillStyle = `rgba(30,0,0,${Math.min(0.8, st.overT)})`; G.fillRect(0, 0, GW, GH); T('TODOS CAÍRAM!', GW / 2, 100, '#ff5a5a', 16, 'center'); T('J tenta de novo · ESC volta pro mapa', GW / 2, 140, '#fff', 8, 'center'); }
}
function drawEntity(o, t, X) {
  const isP = o.i !== undefined; const x = X(o.x), y = sy(o.y); const sz = isP ? (o.form === 'gold' ? 1.6 : (CHARS[o.cid].size || 1)) : o.size;
  let f;
  if (isP) { const D = CHARS[o.cid]; let an = o.st, tt = o.stT; if (o.down) { an = 'down'; tt = t; } if (an === 'barrage') { an = ['atk1', 'atk2', 'atk3'][Math.floor(o.stT * o.bar * 5) % 3]; tt = ((o.stT * o.bar * 5) % 1) * 0.2; } if (an === 'idle' && o.idleT > 10 && D.anims.idleLong) { an = 'idleLong'; tt = o.idleT - 10; if (tt > D.anims.idleLong.dur) o.idleT = 0; } if (an === 'gorilla') an = D.anims.gorilla ? 'gorilla' : 'idle'; if (an === 'special' && o.cid === 'simao') tt = o.stT % 0.4; if (an === 'revive') tt = t; if (an === 'walk' || an === 'run' || an === 'idle' || an === 'grabbed' || an === 'win') tt = o.animClock || t;
    f = frameOf(D, look(o), D.anims[an] ? an : 'idle', tt, lookKey(o), o.form === 'gold' ? 1.6 / (D.size || 1) : 1);
    if (o.form) glow(x, y - 30 * sz, 50 * sz, o.form === 'blue' ? [90, 200, 255] : o.redT > 0 ? [255, 50, 30] : [255, 200, 60], 0.35 + 0.1 * Math.sin(t * 8));
    if (look(o).aura) glow(x, y - 30, 46, look(o).aura, 0.25); if (D.evo && typeof drawEvoAura === 'function') drawEvoAura(o, f, x, y, t, sz);
    if (o.st === 'special' || o.st === 'strong') glow(x + o.face * 16, y - 34, 40, CHARS[o.cid].col, 0.35);
  } else { const [an, tt] = enemyAnim(o); o.anim = an; o.animT = tt; f = enemyFrame(o); if (o.gore) f = goreFrame(o, f, x, y); if (o.st === 'tell' || (o.st && o.st.startsWith('b_') && o.stT < 0.5)) glow(x, y - 40 * sz, 30, [255, 40, 40], 0.3 + 0.2 * Math.sin(t * 30)); }
  // projected shadow (light from front-left) + contact shadow
  const zf = Math.max(0.3, 1 - o.z / 160); if (typeof shadowOf === 'function') { if (!LOWFX) { const sh = shadowOf(f, o.face < 0 ? -1 : 1), oa = G.globalAlpha; G.globalAlpha = 0.46 * zf; G.drawImage(sh, Math.round(x - sh.ax), Math.round(y - sh.ay), sh.width, sh.height); G.globalAlpha = oa; } } else { G.save(); G.globalAlpha = 0.46 * zf; G.translate(x, y); G.transform(1, 0, -0.62, 0.3, 0, 0); G.scale(o.face, 1); G.drawImage(silOf(f), -f.ox, -f.oy); G.restore(); }
  G.fillStyle = `rgba(0,0,0,${0.45 * zf})`; G.beginPath(); G.ellipse(x + 1, y, 11 * sz * zf, 2.6 * sz * zf, 0, 0, 7); G.fill();
  // afterimage trail
  const fast = isP ? ['atk1', 'atk2', 'atk3', 'strong', 'special', 'run', 'gorilla', 'barrage'].includes(o.st) || o.form : ['lunge', 'charge', 'b_charge', 'b_slam', 'b_slash'].includes(o.st);
  if (isP && (o.st === 'special' || o.chain > 0 || o.form)) drawAura(o, f, x, y, t);
  if (!isP && o.mount) drawHorse(o, x, y, t);
  if (!isP && o.D && o.D.post) o.D.post(o, x, y, t);
  if (isP) { drawReloadAnim(o, x, y - Math.round(o.z), t); drawBazookaUse(o, x, y - Math.round(o.z), t); }
  o.trail = o.trail || []; if (fast && S.t - (o.trT || 0) > 0.035) { o.trT = S.t; o.trail.push({ x: o.x, y: o.y, z: o.z, f, face: o.face, t: S.t }); } o.trail = o.trail.filter(q => S.t - q.t < (fast ? 0.18 : 0.1)).slice(-5);
  const tc = isP ? (o.form === 'blue' ? '#5ac8ff' : o.form === 'gold' ? '#ffc83a' : '#' + CHARS[o.cid].col.map(v => v.toString(16).padStart(2, '0')).join('')) : '#ff4a4a';
  for (const q of o.trail) { const a = 1 - (S.t - q.t) / 0.18; if (a <= 0 || q === o.trail[o.trail.length - 1]) continue; G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.45 * a; G.translate(X(q.x), sy(q.y) - Math.round(q.z)); G.scale(q.face, 1); G.drawImage(tintOf(q.f, tc), -q.f.ox, -q.f.oy); G.restore(); }
  const jit = !isP && o.hit > 0.06 ? (Math.floor(S.t * 60) % 2 ? 1 : -1) : 0;
  G.save(); G.translate(x + jit, y - Math.round(o.z)); G.scale(o.face, 1);
  if (!isP && o.st === 'dead' && o.stT > 0.8 && Math.floor(t * 20) % 2) G.globalAlpha = 0.3;
  if (isP && o.inv > 0 && !o.down && Math.floor(t * 20) % 2) G.globalAlpha = 0.5;
  G.drawImage(f, -(f.nox ?? f.ox), -(f.noy ?? f.oy));
  if ((!isP && o.hit > 0) || (isP && o.inv > 0.4)) { G.globalCompositeOperation = 'source-atop'; }
  G.restore();
  if (!isP && o.hit > 0) { G.save(); G.globalAlpha = o.hit > 0.08 ? 0.9 : 0.4; G.translate(x + jit, y - Math.round(o.z)); G.scale(o.face, 1); G.drawImage(tintOf(f, o.hit > 0.08 ? '#ffffff' : '#ff6a5a'), -f.ox, -f.oy); G.restore(); }
  if (isP && o.inv > 0.3 && !o.down) { G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.35; G.translate(x, y - Math.round(o.z)); G.scale(o.face, 1); G.drawImage(tintOf(f, '#ff3a3a'), -f.ox, -f.oy); G.restore(); }
  if (!isP && o.stunZap > 0) { for (let i = 0; i < 3; i++) { const a = t * 20 + i * 2; G.strokeStyle = '#e0f0ff'; G.beginPath(); G.moveTo(x + Math.cos(a) * 10, y - 40 + Math.sin(a) * 20); G.lineTo(x + Math.cos(a + 1) * 14, y - 30 + Math.sin(a + 1) * 22); G.stroke(); } glow(x, y - 40, 24, [180, 220, 255], 0.4); }
  else if (!isP && o.frozen > 0) { G.fillStyle = 'rgba(150,230,255,0.45)'; G.fillRect(x - 14 * sz, y - 70 * sz, 28 * sz, 70 * sz); G.fillStyle = 'rgba(255,255,255,0.7)'; G.fillRect(x - 14 * sz, y - 70 * sz, 2, 70 * sz); }
  if (!isP && o.burn > 0) glow(x, y - 30, 26, [200, 90, 255], 0.3);
  if (isP) { T('P' + (o.i + 1), x - 6, y - 92 * sz - o.z, PCOL[o.i], 8); if (o.down) { const k = o.reviveT / 2; G.fillStyle = '#000'; G.fillRect(x - 16, y - 40, 32, 5); G.fillStyle = '#7aff8a'; G.fillRect(x - 16, y - 40, 32 * k, 5); T('SEGURA J', x - 30, y - 52, '#fff', 8); } if (o.grabbedBy) T('APERTA J!', x - 32, y - 100, Math.floor(t * 8) % 2 ? '#ffd23a' : '#fff'); }
  else if (o.hp > 0 && !o.boss && !o.mini && o.hp < o.max) { G.fillStyle = '#000'; G.fillRect(x - 12, y - 84 * sz, 24, 3); G.fillStyle = '#ff4a4a'; G.fillRect(x - 12, y - 84 * sz, 24 * o.hp / o.max, 3); }
  if (!isP && o.npc && o.st === 'npc') { T('J: CONVERSAR', x - 44, y - 100, '#fff'); }
}
function silOf(f) { if (f.sil) return f.sil; const c = document.createElement('canvas'); c.res = f.res; c.width = f.width; c.height = f.height; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); f.sil = c; return c; }
function tintOf(f, col) { f.tints = f.tints || {}; if (f.tints[col]) return f.tints[col]; const c = document.createElement('canvas'); c.res = f.res; c.width = f.width; c.height = f.height; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); f.tints[col] = c; return c; }
function burstLines(x, y, n, r0, r1, col, w, rot = 0) { G.save(); G.globalCompositeOperation = 'lighter'; G.strokeStyle = col; G.lineWidth = w; for (let i = 0; i < n; i++) { const a = rot + i / n * 6.283 + (i % 2) * 0.2; const rr = r1 * (i % 2 ? 0.65 : 1); G.beginPath(); G.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8); G.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); G.stroke(); } G.restore(); }
function starPoly(x, y, r, col, rot = 0) { G.fillStyle = col; G.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; G.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } G.fill(); }
function drawFx(X, t) {
  for (const f of S.fx) { const x = X(f.x), y = f.y !== undefined ? sy(f.y) - (f.z || 0) : 0, k = f.t;
    if (f.k === 'spark') { const p = k / 0.32, r = (f.big ? 22 : 13) * (0.4 + p * 1.2), a = 1 - p; glow(x, y, r * 2.2, f.col, 0.9 * a); burstLines(x, y, f.big ? 10 : 7, r * 0.35, r * 1.3, `rgba(${f.col},${a})`, f.big ? 2 : 1, f.x); if (p < 0.5) { starPoly(x, y, (f.big ? 14 : 8) * (1 - p), '#fff', f.x); } G.strokeStyle = `rgba(255,255,255,${a * 0.8})`; G.lineWidth = 1; G.beginPath(); G.ellipse(x, y, r, r * 0.8, 0, 0, 7); G.stroke(); if (f.big && p < 0.4) T(['POW!', 'PAH!', 'BAM!', 'TUM!'][Math.floor(f.x) % 4], x - 14, y - 26 - p * 10, '#ffd23a', 8); }
    else if (f.k === 'num') { const s = k < 0.1 ? 1 + (0.1 - k) * 8 : 1; G.save(); G.translate(x, y - k * 34); G.scale(s, s); T(String(f.v), -6, 0, f.col || '#fff', 8); G.restore(); }
    else if (f.k === 'muzzle') { const a = 1 - k / 0.12; glow(x, y, 18, f.col, a); starPoly(x + f.face * 4, y, 8 * a + 2, '#fff', 0); G.fillStyle = `rgba(${f.col},${a})`; G.fillRect(Math.min(x, x + f.face * 14), y - 1, 14, 3); }
    else if (f.k === 'ko') { const p = k / 0.6, a = 1 - p; glow(x, y, (f.big ? 90 : 40) * (0.5 + p), [255, 220, 140], a); G.strokeStyle = `rgba(255,255,255,${a})`; G.lineWidth = 2; G.beginPath(); G.ellipse(x, y + 20, 8 + p * (f.big ? 90 : 46), 3 + p * (f.big ? 30 : 14), 0, 0, 7); G.stroke(); burstLines(x, y, 12, 10 + p * 20, 20 + p * 60, `rgba(255,240,180,${a})`, 2); }
    else if (f.k === 'ghost') { const a = 1 - k / 0.25; G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.5 * a; G.translate(x, y); G.scale(f.face, 1); G.drawImage(tintOf(f.f, '#ff3a3a'), -f.f.ox, -f.f.oy); G.restore(); }
    else if (f.k === 'bolt') { const a = 1 - k * 2; if (a > 0) { glow(x, y - 10, 90, [255, 250, 160], a); glow(x, y, 50, [255, 255, 255], a); for (let b = 0; b < 3; b++) { G.strokeStyle = b ? `rgba(200,220,255,${a * 0.6})` : `rgba(255,255,230,${a})`; G.lineWidth = b ? 1 : 4; G.beginPath(); let xx = x + (b - 1) * 4, yy = 0; G.moveTo(xx, yy); while (yy < y - 4) { xx += rnd(-9, 9); yy += 12; G.lineTo(xx, Math.min(yy, y)); } G.stroke(); } G.fillStyle = `rgba(255,255,255,${a})`; G.fillRect(x - 3, 0, 6, y); G.strokeStyle = `rgba(255,255,200,${a})`; G.lineWidth = 2; G.beginPath(); G.ellipse(x, y, 10 + k * 120, 3 + k * 30, 0, 0, 7); G.stroke(); } }
    else if (f.k === 'pillar') { glow(x, y - 30, 70, [200, 90, 255], 0.8 * (1 - k * 2)); for (let i = 0; i < 16; i++) { const yy = y - ((k * 3 + i / 16) % 1) * 90; G.fillStyle = i % 3 ? '#c050ff' : '#ffd0ff'; G.fillRect(x - 12 + Math.sin(i + t * 20) * 7, yy, 9, 9); glow(x + Math.sin(i + t * 20) * 7, yy, 8, [220, 120, 255], 0.5); } }
    else if (f.k === 'shock') { const a = Math.max(0, 1 - k * 2); glow(x, y, 40 + k * 140, f.col, 0.6 * a); G.fillStyle = `rgba(${f.col[0]},${f.col[1]},${f.col[2]},${a * 0.35})`; G.beginPath(); G.ellipse(x, y, 10 + k * 160, 4 + k * 50, 0, 0, 7); G.fill(); for (const [m, w] of [[1, 3], [0.7, 1]]) { G.strokeStyle = `rgba(255,255,255,${a})`; G.lineWidth = w; G.beginPath(); G.ellipse(x, y, (10 + k * 160) * m, (4 + k * 50) * m, 0, 0, 7); G.stroke(); } if (!f.dust) { f.dust = 1; addParts(f.x, f.y, 2, 24, [[200, 180, 160], f.col], { spd: 180, up: 60, vert: 0.2, life: 0.6 }); } }
    else if (f.k === 'ring') { const a = 1 - k * 2; glow(x, y - 30, 30 + k * 100, f.col, 0.6 * a); G.strokeStyle = `rgba(${f.col[0]},${f.col[1]},${f.col[2]},${a})`; G.lineWidth = 3; G.beginPath(); G.ellipse(x, y - 30, 10 + k * 80, 10 + k * 80, 0, 0, 7); G.stroke(); G.strokeStyle = `rgba(255,255,255,${a})`; G.lineWidth = 1; G.beginPath(); G.ellipse(x, y - 30, 6 + k * 60, 6 + k * 60, 0, 0, 7); G.stroke(); }
    else if (f.k === 'freeze') { glow(x, y - 30, 260 * k + 20, [160, 230, 255], 0.7 * (1 - k)); for (let i = 0; i < 36; i++) { const a = i * 0.175, r = k * 260 * ((i % 4) / 4 + 0.25); const px = x + Math.cos(a) * r, py = y - 20 + Math.sin(a) * r * 0.4; G.fillStyle = i % 3 ? '#e8faff' : '#8ad8ff'; G.beginPath(); G.moveTo(px, py - 5); G.lineTo(px + 2, py); G.lineTo(px, py + 3); G.lineTo(px - 2, py); G.fill(); } }
    else if (f.k === 'beam') { const a = 1 - k; const x0 = f.full ? 0 : x, x1 = f.full ? GW : (f.face > 0 ? GW : 0); const bx = Math.min(x0, x1), bw = Math.abs(x1 - x0), by = y - 36, fl = 1 + Math.sin(t * 60) * 0.25; const col = f.col || [255, 90, 60]; const gr = G.createLinearGradient(0, by - 14, 0, by + 14); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},${a * 0.8})`); gr.addColorStop(1, `rgba(${col},0)`); G.save(); G.globalCompositeOperation = 'lighter'; G.fillStyle = gr; G.fillRect(bx, by - 14 * fl, bw, 28 * fl); G.fillStyle = `rgba(${col},${a})`; G.fillRect(bx, by - 5 * fl, bw, 10 * fl); G.fillStyle = `rgba(255,255,255,${a})`; G.fillRect(bx, by - 2, bw, 4); G.restore(); glow(f.full ? x : x0, by, 40, [255, 255, 255], a); }
    else if (f.k === 'flame') { const a = 1 - k * 2; if (a > 0) { glow(x, y - 20 - k * 30, 10, f.col, a * 0.7); G.fillStyle = `rgba(${f.col[0]},${f.col[1]},${f.col[2]},${a})`; G.fillRect(x - 3, y - 20 - k * 30, 6, 6); G.fillStyle = `rgba(255,255,220,${a})`; G.fillRect(x - 1, y - 18 - k * 30, 2, 2); } }
    else if (f.k === 'debris') { for (let i = 0; i < 10; i++) { G.fillStyle = i % 2 ? '#8a5a2a' : '#c08a4a'; G.fillRect(x + Math.cos(i) * k * 90, y - 10 - k * 60 + k * k * 160 + Math.sin(i) * 10, 4, 3); } glow(x, y - 8, 30, [255, 220, 150], 1 - k * 2); }
    else if (f.k === 'banner') { const a = Math.min(1, k * 6) * Math.min(1, (1.8 - k) * 3); G.globalAlpha = a; G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(0, 64, GW, 26); T(f.txt, GW / 2, 72, f.col, 8, 'center'); G.globalAlpha = 1; } }
}
function drawHUD() {
  const st = S; st.players.forEach((p, i) => { const x = 6 + i * 118, y = 5, D = CHARS[p.cid]; G.fillStyle = 'rgba(0,0,0,0.55)'; G.fillRect(x, y, 112, 26); G.fillStyle = '#2a1a3a'; G.fillRect(x + 1, y + 1, 24, 24); G.drawImage(charIcon(p.cid, p.skin, 24, p.form), x + 1, y + 1); G.strokeStyle = PCOL[i]; G.strokeRect(x + 0.5, y + 0.5, 25, 25);
    G.fillStyle = '#300'; G.fillRect(x + 29, y + 4, 80, 6); G.fillStyle = p.hp / p.maxhp > 0.3 ? '#4aff6a' : '#ff4a4a'; G.fillRect(x + 29, y + 4, 80 * clamp(p.hp / p.maxhp), 6);
    G.fillStyle = '#1a0a2a'; G.fillRect(x + 29, y + 13, 80, 4); G.fillStyle = p.sp >= 100 ? `hsl(${st.t * 400 % 360},90%,60%)` : '#a050ff'; G.fillRect(x + 29, y + 13, 0.8 * p.sp, 4);
    T(p.down ? 'CAÍDO' : p.sp >= 100 ? 'ESPECIAL!' : D.name.slice(0, 11), x + 29, y + 19, p.down ? '#ff5a5a' : p.sp >= 100 ? '#fff' : PCOL[i], 8, 'left', null); });
  st.players.forEach(p => drawGunHud(p));
  st.players.forEach(p => { if (p.cid === 'delicia' && p.st === 'barrage' && !p.down) { const sx = p.x - S.camX, yy = sy(p.y) - 96; const k = Math.min(1, (p.bar || 0) / 6); G.fillStyle = 'rgba(0,0,0,0.7)'; G.fillRect(sx - 21, yy - 1, 42, 7); const g = G.createLinearGradient(sx - 20, 0, sx + 20, 0); g.addColorStop(0, '#ff5ac8'); g.addColorStop(1, '#b05aff'); G.fillStyle = g; G.fillRect(sx - 20, yy, 40 * k, 5); T(k >= 1 ? 'RÁPIDO MÁXIMO!' : 'CARREGANDO', sx - 26, yy - 11, k >= 1 ? '#ffd23a' : '#ff9ae0', 8); } });
  st.players.forEach((p, i) => { if (p.held) { const x = 6 + i * 118; G.fillStyle = 'rgba(0,0,0,0.7)'; G.fillRect(x, 32, 112, 11); T((Math.floor(S.t * 3) % 2 ? 'K: USAR ' : '') + ITEM_DEF[p.held].n, x + 2, 34, ITEM_DEF[p.held].col, 8); if (!p.down) { const sx = p.x - S.camX, yy = sy(p.y) - 100 * (CHARS[p.cid].size || 1); if (Math.floor(S.t * 3) % 2) { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(sx - 22, yy - 2, 44, 11); T('APERTE K', sx - 19, yy, ITEM_DEF[p.held].col, 8); } } } if (p.chain > 0) T('CORRENTES ' + Math.ceil(p.chain), 6 + i * 118, 46, '#ffd040'); });
  if (st.chainEvt) drawChainsEvt(st);
  T('$ ' + hudMoney(), GW - 60, 8, '#ffd23a'); T('P: PAUSA', GW - 60, GH - 10, 'rgba(255,255,255,0.35)', 8); if (st.players.length === 1) T('♥ x' + st.lives, GW - 60, 20, '#ff5a7a');
  const bss = st.enemies.filter(e => (e.boss || e.mini) && e.hp > 0 && !e.npc); bss.forEach((bs, i) => { const yy = GH - 18 - (bss.length - 1 - i) * 15; G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(90, yy, 300, 14); const nm = (bs.boss ? bossName(bs.kind) : ENEMIES[bs.kind].name).slice(0, 17); T(nm, 94, yy + 3, bs.boss ? '#ff7a7a' : '#ffb07a'); G.fillStyle = '#300'; G.fillRect(200, yy + 3, 186, 8); if (bs.mount && bs.mount.hp > 0) { G.fillStyle = '#c8823a'; G.fillRect(200, yy + 3, 186 * bs.mount.hp / (bs.mount.max || bs.mount.hp), 8); T('CAVALO', 204, yy + 3, '#3a1a08', 8); } else { G.fillStyle = bs.boss ? '#ff3a5a' : '#ff8a3a'; G.fillRect(200, yy + 3, 186 * bs.hp / bs.max, 8); } });
}
function drawCine() { const c = S.cine, k = c.t, p = c.p, D = CHARS[p.cid], col = D.col; G.fillStyle = `rgba(0,0,0,${Math.min(0.55, k * 3)})`; G.fillRect(0, 0, GW, GH);
  const sl = ease(Math.min(1, k * 4)), out = k > 0.85 ? (k - 0.85) / 0.15 : 0; G.save(); G.translate(GW / 2 + out * GW, 96); G.rotate(-0.06);
  G.fillStyle = '#fff'; G.fillRect(-GW * sl, -46, GW * 2 * sl, 92); G.fillStyle = `rgb(${col})`; G.fillRect(-GW * sl, -42, GW * 2 * sl, 84); G.fillStyle = 'rgba(0,0,0,0.35)'; G.fillRect(-GW * sl, 10, GW * 2 * sl, 32);
  for (let i = 0; i < 34; i++) { G.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * hsh(i)})`; G.fillRect(((i * 53 - k * 1400) % (GW * 2)) + GW * 0.5, -42 + (i * 17 % 84), 24 + hsh(i + 3) * 50, 1); }
  // mini sprite using the attack
  const bx = -150 + (1 - sl) * -200; G.save(); G.beginPath(); G.rect(bx - 66, -42, 132, 84); G.clip(); glow(bx, 0, 70, [255, 255, 255], 0.5); glow(bx, 0, 50, col, 0.9);
  const A = D.anims.special; const f = frameOf(D, look(p), 'special', Math.min(A.dur - 0.01, k * A.dur * 1.1), lookKey(p)); G.drawImage(f, bx - (f.nox ?? f.ox) * 0.9, 38 - (f.noy ?? f.oy) * 0.9, f.width * 0.9, f.height * 0.9); G.restore();
  G.fillStyle = '#fff'; G.fillRect(bx + 66, -42, 3, 84);
  const tx = -70 + (1 - sl) * 300; T(D.name, tx, -30, '#fff', 8, 'left', '#000'); const nm = c.name; const sz = nm.length > 15 ? 8 : 16; G.save(); G.translate(tx, -10); G.scale(1 + 0.15 * Math.max(0, 0.3 - k), 1 + 0.15 * Math.max(0, 0.3 - k)); T(nm, 0, 0, '#fff', sz, 'left', '#000'); G.restore();
  T('ESPECIAL!', tx, 20, Math.floor(k * 12) % 2 ? '#ffd23a' : '#fff', 8, 'left', '#000'); G.restore(); }

function drawPickup(it, x, y, t) { const b = Math.sin(t * 5 + it.x) * 2; y += b; G.fillStyle = 'rgba(0,0,0,0.35)'; G.beginPath(); G.ellipse(x, sy(it.y) + 2, 9, 3, 0, 0, 7); G.fill();
  if (it.k === 'chainItem') { glow(x, y - 8, 18, [255, 210, 70], 0.5); G.strokeStyle = '#c8c8d0'; G.lineWidth = 2; for (let i = 0; i < 3; i++) { G.beginPath(); G.ellipse(x - 6 + i * 6, y - 8, 4, 3, i % 2 ? 1.57 : 0, 0, 7); G.stroke(); } T('CORRENTES', x - 18, y - 22, '#ffd040', 8); return; }
  const d = ITEM_DEF[it.w]; const c = d.col; glow(x, y - 8, 16, [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], 0.45 + 0.2 * Math.sin(t * 6));
  G.save(); G.translate(x, y - 8); if (it.w === 'banana') { G.fillStyle = '#ffe040'; G.beginPath(); G.arc(0, -4, 8, 0.4, 2.6); G.lineWidth = 4; G.strokeStyle = '#ffe040'; G.stroke(); G.fillStyle = '#5a3a10'; G.fillRect(6, -2, 2, 3); }
  else if (it.w === 'shield') { G.fillStyle = '#ffd040'; G.beginPath(); G.moveTo(-7, -8); G.lineTo(7, -8); G.lineTo(7, 0); G.lineTo(0, 8); G.lineTo(-7, 0); G.fill(); G.fillStyle = '#5ac8ff'; G.fillRect(-3, -5, 6, 6); }
  else if (it.w === 'dinamite') { G.fillStyle = '#d02a2a'; G.fillRect(-7, -4, 4, 10); G.fillRect(-2, -4, 4, 10); G.fillRect(3, -4, 4, 10); G.fillStyle = '#3a2a1a'; G.fillRect(-1, -9, 1, 5); if (Math.floor(t * 12) % 2) { G.fillStyle = '#ffd040'; G.fillRect(-2, -11, 3, 3); } }
  else if (it.w === 'bazuca') { G.fillStyle = '#2a3a2a'; G.fillRect(-12, -3, 24, 6); G.fillStyle = '#4a5a3a'; G.fillRect(-12, -3, 24, 2); G.fillStyle = '#c84a2a'; G.fillRect(12, -2, 4, 4); G.fillStyle = '#1a1a1a'; G.fillRect(-2, 3, 3, 4); }
  else { G.fillStyle = '#5a3a1a'; G.fillRect(-10, 0, 9, 4); G.fillStyle = '#4a4a52'; G.fillRect(-2, -1, 14, 3); G.fillRect(10, -2, 3, 5); }
  G.restore(); T(d.n, x - d.n.length * 2.5, y - 30, c, 8); }

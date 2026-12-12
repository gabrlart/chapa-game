// ===== ONLINE v3: queda por silêncio, correção completa, votação de minigame, PRONTO, dinheiro/skins/itens individuais =====
NET.evQ = []; NET.ps = {}; NET.owner = null;
save = unsim(save);
// ---------- dono de cada personagem (índice do aparelho na sala) ----------
function ownerOf(dev) { if (!NET.sess || !dev || !/^n\d/.test(dev)) return null; return +dev[1]; }
function myPi() { return NET.role === 'host' ? 0 : NET.myPi; }
function ownSummary() { const s = SAVE; return { coins: s.coins | 0, skins: JSON.parse(JSON.stringify(s.skins || {})), sk: { skinDemon: !!(s.secrets && s.secrets.skinDemon), skinWolf: !!(s.secrets && s.secrets.skinWolf) } }; }
function psOf(o) { return NET.ps[o] || (NET.ps[o] = { coins: 0, skins: {}, sk: {} }); }
// ---------- carteira ----------
function walletGet(p) { const o = ownerOf(p && p.dev); return o === null ? SAVE.coins : psOf(o).coins; }
function walletAdd(p, v) { const o = ownerOf(p && p.dev); if (o === null) SAVE.coins += v; else { psOf(o).coins += v; if (o === 0 && NET.role === 'host') SAVE.coins = psOf(0).coins; } }
coinsAvail = function (p) { return ((p && p.cash) || 0) + walletGet(p); };
spend = function (p, v) { const c = (p && p.cash) || 0; if (c >= v) p.cash = c - v; else { walletAdd(p, -(v - c)); p.cash = 0; } };
function hudMoney() { if (!S) return SAVE.coins; const mine = NET.sess ? S.players.find(p => ownerOf(p.dev) === myPi()) : null; if (mine) return coinsAvail(mine); return S.players.reduce((a, p) => a + (p.cash || 0), 0) + SAVE.coins; }
function addSkin(p, i) { const o = ownerOf(p.dev); if (o === null) { (SAVE.skins = SAVE.skins || {})[p.cid] = (SAVE.skins[p.cid] || []).concat([i]); save(); return; } const P = psOf(o); P.skins[p.cid] = (P.skins[p.cid] || []).concat([i]); if (o === 0) SAVE.skins = JSON.parse(JSON.stringify(P.skins)); persistOwn(); }
function mgReward(r) { if (!NET.sess) { SAVE.coins += r; return; } for (const k in NET.ps) NET.ps[k].coins += r; SAVE.coins = psOf(0).coins; persistOwn(); }
// grava o dinheiro e as skins do PRÓPRIO jogador (no host isso já é o SAVE; no convidado vai pro save dele)
function persistOwn() { if (!NET.sess) return; const P = psOf(myPi()); if (NET.role === 'host') { SAVE.coins = P.coins; SAVE.skins = JSON.parse(JSON.stringify(P.skins)); save(); return; }
  const own = NET.ownSave; if (!own) return; own.coins = P.coins; own.skins = JSON.parse(JSON.stringify(P.skins)); const cur = SAVE; SAVE = own; try { const w = SIM; SIM = false; RAW_SAVE(); SIM = w; } catch (e) { } SAVE = cur; }
// skins: no online cada um usa as SUAS skins
{ const _so = skinOwned; skinOwned = function (cid, i) { if (!NET.sess || NET.owner === null || NET.ownerAll) return NET.ownerAll ? true : _so(cid, i); if (i === 0) return true; const D = CHARS[cid], n = (D.skins[i] || [''])[0]; if (typeof NEW_SKINS !== 'undefined' && NEW_SKINS[n]) return !!SAVE.cleared[NEW_SKINS[n]]; if (D.sheetChar) return true; const P = psOf(NET.owner); if (n === 'Demônio') return !!P.sk.skinDemon; if (n === 'Lobisomem') return !!P.sk.skinWolf; return !!(P.skins[cid] && P.skins[cid].includes(i)); }; }
function withOwner(dev, f) { const w = NET.owner; NET.owner = ownerOf(dev); try { return f(); } finally { NET.owner = w; } }
{ const _u = hubUpdP, _d = hubDrawPl; hubUpdP = function (p, dt) { return withOwner(p.dev, () => _u(p, dt)); }; hubDrawPl = function (p, t) { return withOwner(p.dev, () => _d(p, t)); }; }
{ const _u = updShopP; updShopP = function (p) { return withOwner(p.dev, () => _u(p)); }; }
{ const _i = SCREENS.select.init; SCREENS.select.init = function (id) { NET.ownerAll = true; try { return _i.call(this, id); } finally { NET.ownerAll = false; } }; }
// ---------- moedas pegas vão pra quem pegou ----------
{ const _sc = stageClear; stageClear = function () { const st = S; if (st) { if (NET.sess) { for (const p of st.players) { walletAdd(p, p.cash || 0); p.cash = 0; } st.coins = 0; persistOwn(); } else { st.coins = st.players.reduce((a, p) => a + (p.cash || 0), 0); for (const p of st.players) p.cash = 0; } } return _sc(); }; }
// ---------- bancada de itens (individual): cada um pega 1 item por fase ----------
let PERK_CTX = null;
hasPerk = function (k) { if (!S) return false; const L = PERK_CTX ? PERK_CTX.perks : S.perks; return !!(L && L.includes(k)); };
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { const w = PERK_CTX; PERK_CTX = src && src.cid ? src : null; try { return _de(e, dmg, dir, heavy, src, opt); } finally { PERK_CTX = w; } }; }
{ const _dp = dmgPlayer; dmgPlayer = function (p, dmg, dir, heavy, src) { const w = PERK_CTX; PERK_CTX = p; try { return _dp(p, dmg, dir, heavy, src); } finally { PERK_CTX = w; } }; }
{ const _dr = doRoll; doRoll = function (p, dir, dy) { const w = PERK_CTX; PERK_CTX = p; try { return _dr(p, dir, dy); } finally { PERK_CTX = w; } }; }
{ const _up = updPlayer; updPlayer = function (p, dt) { if (!S) return _up(p, dt); const k = S.perkSpd; S.perkSpd = (k || 1) * (p.perkSpd || 1); try { return _up(p, dt); } finally { if (S) S.perkSpd = k; } }; }
function applyPerkP(p, k) { p.perks = (p.perks || []).concat([k]); if (!(S.perks || []).includes(k)) S.perks = (S.perks || []).concat([k]); const P = PERKS[k]; addFx({ k: 'num', x: p.x, y: p.y, z: 100, v: P.n + '!', col: P.col }); AUD.file('impact', 0.4); PFX.on(P.ic, p, { fz: 40, sc: 0.7, add: true });
  if (k === 'vigor') { p.maxhp = Math.round(p.maxhp * 1.25); p.hp = Math.min(p.maxhp, p.hp + p.maxhp * 0.25); } if (k === 'pulmao') p.sp = 100; if (k === 'velocista') p.perkSpd = (p.perkSpd || 1) * 1.45; if (k === 'vento') p.perkSpd = (p.perkSpd || 1) * 1.2; if (k === 'ganancia') p.perkCoin = 2; }
function benchPick(n) { const taken = new Set(); for (const p of S.players) for (const k of (p.perks || [])) taken.add(k); const cur = new Set((S.altar ? S.altar.items : []).map(i => i.k)); const ids = Object.keys(PERKS).filter(k => !cur.has(k)); const out = []; while (out.length < n && ids.length) out.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]); return out; }
spawnAltar = function () { const x0 = S.SD.shopX + 72; S.altar = { x: x0, items: [], t: 0, took: {} }; const ks = benchPick(3); S.altar.items = ks.map((k, i) => ({ k, x: x0 + 8 + i * 30, y: FLOOR_H * 0.22 })); addFx({ k: 'banner', txt: 'BANCADA DO MICANCA: CADA UM PEGA 1 ITEM', col: '#ffd23a' }); AUD.file('din', 0.5); };
updAltar = function (dt) { if (!S || S.altarDone || !S.SD.shopX || S.SD.shopX < 0) return; if (!S.altar) { if (S.lockX === null && !S.enemies.some(e => e.hp > 0) && S.camX + GW > S.SD.shopX - 120) spawnAltar(); return; }
  const A = S.altar; A.t += dt; for (const p of S.players) { p.vote = -1; if (p.down || A.took[p.dev] || p.shopUI) continue; const i = A.items.findIndex(it => Math.abs(p.x - it.x) < 13 && Math.abs(p.y - it.y) < 14); p.vote = i; if (i >= 0 && inp(p.dev).pa) { const it = A.items[i]; A.items.splice(i, 1); A.took[p.dev] = it.k; applyPerkP(p, it.k); PFX.spawn('gp-epic2', it.x, it.y, { z: 30, sc: 0.8 }); p.st = 'idle'; p.stT = 0; } }
  const left = S.players.filter(p => !p.down && !A.took[p.dev]).length; if (left && !A.items.length) A.items = benchPick(Math.min(3, left)).map((k, i) => ({ k, x: A.x + 8 + i * 30, y: FLOOR_H * 0.22 })); if (!left) { S.altarDone = 1; } };
drawAltar = function () { const A = S && S.altar; if (!A || S.altarDone) return; const bx = A.x - S.camX, by = sy(FLOOR_H * 0.22); // bancada de madeira
  G.fillStyle = 'rgba(0,0,0,0.35)'; G.beginPath(); G.ellipse(bx + 38, by + 4, 52, 5, 0, 0, 7); G.fill(); G.fillStyle = '#5a3418'; G.fillRect(bx - 8, by - 16, 96, 8); G.fillStyle = '#8a5a2a'; G.fillRect(bx - 8, by - 18, 96, 3); G.fillStyle = '#3a200e'; G.fillRect(bx - 4, by - 8, 4, 12); G.fillRect(bx + 80, by - 8, 4, 12);
  T('BANCADA', bx + 40, by - 70, '#ffd23a', 8, 'center'); T('cada um pega 1 (J)', bx + 40, by - 60, '#c8b8e8', 8, 'center');
  A.items.forEach((it, i) => { const P = PERKS[it.k], x = it.x - S.camX, bob = Math.sin(S.t * 3 + i) * 2; glow(x, by - 28, 18, hexRgb(P.col), 0.4); PFX.frame(G, P.ic, x, by - 30 + bob, S.t + i, 0.32); });
  for (const p of S.players) { if (p.vote < 0 || p.down) continue; const it = A.items[p.vote]; if (!it) continue; const P = PERKS[it.k], w = 120, x = clamp(it.x - S.camX - w / 2, 4, GW - w - 4), y = by - 150; G.fillStyle = 'rgba(12,8,20,0.9)'; G.fillRect(x, y, w, P.bad ? 46 : 34); G.fillStyle = P.col; G.fillRect(x, y, w, 2); T(P.n, x + w / 2, y + 4, P.col, 8, 'center'); TW('+ ' + P.good, x + 4, y + 14, w - 6, '#7affa0', 8, 9); if (P.bad) TW('- ' + P.bad, x + 4, y + 32, w - 6, '#ff7a6a', 8, 9); T('J PEGAR', x + w / 2, y + (P.bad ? 48 : 36), '#fff', 8, 'center'); }
  S.players.forEach((p, pi) => { const k = A.took[p.dev]; if (k) T('P' + (pi + 1) + ': ' + PERKS[k].n, p.x - S.camX, sy(p.y) - 110, PCOL[pi], 8, 'center'); }); };
// mostra os itens de cada jogador no painel dele
{ const _dh = drawHUD; drawHUD = function () { _dh(); if (!S) return; S.players.forEach((p, i) => { if (!p.perks || !p.perks.length) return; const n = S.players.length, cmp = n > 4, x = cmp ? 8 + 104 : 8 + (i % 4) * ((GW - 16) / Math.min(4, n)) + 4, y = cmp ? 20 + i * 25 + 14 : 30; p.perks.forEach((k, j) => PFX.frame(G, PERKS[k].ic, x + j * 10 + 4, y, S.t, 0.16)); }); }; }
// ---------- votação do minigame (o host sorteia 3, todo mundo vota) ----------
let MG_FORCE = null;
{ const M = SCREENS.minigame, _i = M.init; M.init = function () { if (MG_FORCE) { const k = MG_FORCE; MG_FORCE = null; MINI_ORDER.unshift(k); const w = MINI_I; MINI_I = 0; try { return _i.call(this); } finally { MINI_ORDER.shift(); MINI_I = w; } } return _i.call(this); }; }
SCREENS.mgvote = { init() { const pool = Object.keys(MINIS).sort(); const opts = []; while (opts.length < 3 && pool.length) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); SA.opts = opts; SA.vs = LAST_PLAYERS.map((q, i) => ({ dev: q.dev, cid: q.cid, cur: i % opts.length, ok: false })); SA.tm = 12; SA.win = -1; SA.end = 0; AUD.play('mini'); },
  upd(dt) { if (SA.win >= 0) { SA.end += dt; if (SA.end > 1.8 || (SA.end > 0.6 && anyP('pok') && false)) { MG_FORCE = SA.opts[SA.win]; goScreen('minigame'); } return; } SA.tm -= dt;
    for (const v of SA.vs) { if (v.ok) continue; const I = inp(v.dev); if (I.pl || I.pu) { v.cur = (v.cur + SA.opts.length - 1) % SA.opts.length; SFX.sel(); } if (I.pr || I.pd) { v.cur = (v.cur + 1) % SA.opts.length; SFX.sel(); } if (I.pa || I.pst) { v.ok = true; SFX.ok(); } }
    if (SA.vs.every(v => v.ok) || SA.tm <= 0 || !SA.vs.length) { const cnt = SA.opts.map(() => 0); for (const v of SA.vs) cnt[v.cur]++; const mx = Math.max(...cnt); const best = cnt.map((c, i) => i).filter(i => cnt[i] === mx); SA.win = best[Math.floor(Math.random() * best.length)]; SA.cnt = cnt; SFX.ok(); AUD.file('din', 0.5); } },
  draw() { const t = SA.t; G.fillStyle = '#140a24'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, GH / 2, [255, 200, 80], t, 30, 0.12); T('VOTAÇÃO DO MINIGAME', GW / 2, 14, '#ffd23a', 16, 'center'); T(SA.win >= 0 ? 'VAI SER: ' + MINIS[SA.opts[SA.win]].name : 'A/D escolhe · J vota  ·  ' + Math.ceil(Math.max(0, SA.tm)) + 's', GW / 2, 38, SA.win >= 0 ? '#7aff8a' : '#ddd', 8, 'center');
    SA.opts.forEach((k, i) => { const M = MINIS[k], x = 14 + i * 154, y = 56, w = 144, h = 176, win = SA.win === i, lose = SA.win >= 0 && !win; G.globalAlpha = lose ? 0.35 : 1; box(x, y, w, h, win ? '#3a2a08' : '#1a1030'); if (win) { G.strokeStyle = '#ffd23a'; G.lineWidth = 2; G.strokeRect(x + 1, y + 1, w - 2, h - 2); }
      TW(M.name, x + 8, y + 10, w - 14, '#ffd23a', 8, 10); TW(M.multi || M.solo, x + 8, y + 36, w - 14, '#ccc', 8, 10); T(M.ctrl || '', x + 8, y + h - 34, '#9ad0ff', 8);
      SA.vs.forEach((v, pi) => { if (v.cur !== i) return; const px = x + 8 + (pi % 5) * 27, py = y + h - 18; G.fillStyle = PCOL[pi]; G.fillRect(px, py, 24, 12); T('P' + (pi + 1) + (v.ok ? '✓' : ''), px + 12, py + 2, '#000', 8, 'center'); });
      if (SA.cnt) T(SA.cnt[i] + ' voto' + (SA.cnt[i] === 1 ? '' : 's'), x + w / 2, y + h + 4, '#fff', 8, 'center'); G.globalAlpha = 1; }); } };
{ const _nq = nextQueue; nextQueue = function () { if (QUEUE[0] && QUEUE[0][0] === 'minigame' && LAST_PLAYERS.length) { QUEUE.shift(); goScreen('mgvote'); return; } return _nq(); }; }
// ---------- PRONTO antes de começar a fase ----------
{ const H = SCREENS.select, _u = H.upd, _d = H.draw; H.upd = function (dt) { if (SA.pl) for (const p of SA.pl) { if (!p.cid || p.panel) { p.ready = false; continue; } if (inp(p.dev).pst) { p.ready = !p.ready; SFX.ok(); } } return _u.call(this, dt); };
  H.draw = function () { _d.call(this); if (!SA.pl || !SA.pl.length) return; const n = SA.pl.filter(p => p.ready).length; G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(GW / 2 - 120, GH - 26, 240, 14); T('ENTER = PRONTO  (' + n + '/' + SA.pl.length + ')', GW / 2, GH - 23, n === SA.pl.length ? '#7aff8a' : '#ffd23a', 8, 'center'); for (const p of SA.pl) if (p.ready) T('PRONTO!', p.x, p.y - 74, '#7aff8a', 8, 'center'); }; }
// ---------- host: queda por silêncio, saída avisada, eventos no pacote ----------
{ const _hc = hostConn; hostConn = function (c) { _hc(c); c.lastSeen = performance.now(); c.on('data', m => { c.lastSeen = performance.now(); if (!m || typeof m !== 'object') return; if (m.t === 'join' && m.own) c.own = m.own; if (m.t === 'bye') { try { c.close(); } catch (e) { } hostDrop(c); } }); }; }
{ const _hd = hostDrop; hostDrop = function (c) { const pi = c.pi; _hd(c); if (pi && NET.sess) NET.evQ.push({ leave: pi }); }; }
_si(() => { if (NET.role !== 'host') return; const now = performance.now(); for (const c of NET.conns.slice()) if (c.pi && now - (c.lastSeen || now) > 6000) { addNetMsg('Sem resposta: removendo jogador.'); try { c.close(); } catch (e) { } hostDrop(c); } }, 1000);
{ const _nc = netClose; netClose = function () { if (NET.role === 'client' && NET.conn) { try { NET.conn.send({ t: 'bye' }); } catch (e) { } } return _nc(); }; }
// o host junta o dinheiro/skins de cada um na mensagem de início
{ const _hs = hostStartSession; hostStartSession = function () { const ps = { 0: ownSummary() }; for (const c of NET.conns) if (c.pi) ps[c.pi] = NET.ps[c.pi] || c.own || { coins: 0, skins: {}, sk: {} }; NET.psNext = ps; return _hs(); }; }
{ const _bc = netBroadcast; netBroadcast = function (m) { if (m && m.t === 'start' && NET.psNext) { m.ps = NET.psNext; NET.ps = JSON.parse(JSON.stringify(NET.psNext)); NET.psNext = null; } return _bc(m); }; }
{ const _ss = sessStart; sessStart = function (m) { if (m.ps) NET.ps = JSON.parse(JSON.stringify(m.ps)); return _ss(m); }; }
{ const _se = sessEnd; sessEnd = function () { try { persistOwn(); } catch (e) { } return _se(); }; }
// eventos (saída de jogador) aplicados no mesmo tick em todo mundo
function applyEv(ev) { for (const e of ev) if (e.leave) { const pre = 'n' + e.leave; LAST_PLAYERS = LAST_PLAYERS.filter(q => !q.dev.startsWith(pre)); if (S && S.players) { S.players = S.players.filter(p => !p.dev.startsWith(pre)); if (!S.players.length) { S.phase = 'over'; S.overT = 0; } } if (SA.pl) SA.pl = SA.pl.filter(p => !p.dev.startsWith(pre)); if (SA.ps) SA.ps = SA.ps.filter(p => !p.dev.startsWith(pre)); if (SA.vs) SA.vs = SA.vs.filter(v => !v.dev.startsWith(pre)); delete NET.ps[e.leave]; } }
{ const _rt = runTick; runTick = function (ins) { if (ins && ins._e) { const ev = ins._e; simRun(() => applyEv(ev)); } return _rt(ins); }; }
hostTick = function () { const ins = {}; for (const d in HOST_LOC) ins['n0' + d] = [HOST_LOC[d][0], HOST_PRESS[d] | 0]; HOST_PRESS = {};
  for (const c of NET.conns) { if (!c.pi || !c.inSess) continue; for (const d in c.held) ins['n' + c.pi + d] = [c.held[d] | 0, 0]; const pq = c.pq.shift(); if (pq) for (const d in pq) { const k = 'n' + c.pi + d; ins[k] = [(ins[k] || [0, 0])[0], pq[d] | 0]; } }
  const keys = Object.keys(ins).sort(), vk = keys.join(','); const m = { t: 'b', s: NET.sid, k: NET.tick, i: {} }; if (vk !== LAST_VKEY || NET.tick % 120 === 0) { m.v = keys; LAST_VKEY = vk; }
  for (const k of keys) if (ins[k][0] || ins[k][1]) m.i[k] = ins[k]; if (NET.evQ.length) m.i._e = NET.evQ.splice(0); NET.vdevs = keys; netBroadcast(m); runTick(m.i);
  if (NET.tick % 30 === 0 && SCR === 'stage' && S) netBroadcast({ t: 'c', s: NET.sid, k: NET.tick, rs: RS, cam: S.camX, w: [S.wave, S.lockX, S.phase, S.coins, S.lives], wl: Object.fromEntries(Object.entries(NET.ps).map(([k, v]) => [k, v.coins])),
    pl: S.players.map(p => [p.dev, p.x, p.y, p.z || 0, p.hp, p.face, p.st, p.stT, p.sp, p.down ? 1 : 0, p.cash || 0, p.maxhp]),
    en: S.enemies.map(e => [e.kind, e.x, e.y, e.z || 0, e.hp, e.st, e.stT, e.face, e.cd || 0, e.boss ? 1 : 0, e.mini ? 1 : 0, e.max, e.phase2 ? 1 : 0]) }); };
applyCorr = function (c) { if (SCR !== 'stage' || !S) return; let off = 0; if (c.rs !== RS) { off = 1; RS = c.rs; } S.camX = c.cam; if (c.w) { if (S.wave !== c.w[0]) off = 1; S.wave = c.w[0]; S.lockX = c.w[1]; S.phase = c.w[2]; S.coins = c.w[3]; S.lives = c.w[4]; } if (c.wl) for (const k in c.wl) psOf(k).coins = c.wl[k];
  for (const v of c.pl) { const p = S.players.find(q => q.dev === v[0]); if (!p) { off = 1; continue; } if (Math.abs(p.x - v[1]) > 1 || Math.abs(p.y - v[2]) > 1 || p.hp !== v[4] || p.st !== v[6]) off = 1; p.x = v[1]; p.y = v[2]; p.z = v[3]; p.hp = v[4]; p.face = v[5]; if (p.st !== v[6]) { p.st = v[6]; p.stT = v[7]; } p.sp = v[8]; p.down = !!v[9]; p.cash = v[10]; p.maxhp = v[11]; }
  if (S.players.length !== c.pl.length) { off = 1; S.players = S.players.filter(p => c.pl.some(v => v[0] === p.dev)); }
  const E = S.enemies, same = E.length === c.en.length && E.every((e, i) => e.kind === c.en[i][0]); let list = E;
  if (!same) { off = 1; list = []; const pool = E.slice(); for (const v of c.en) { let e = pool.find(q => q.kind === v[0] && Math.abs(q.x - v[1]) < 60); if (e) pool.splice(pool.indexOf(e), 1); else { const was = SIM; SIM = false; try { e = spawnEnemy(v[0], 1, { x: v[1], y: v[2], mini: v[10] }); } catch (er) { e = null; } SIM = was; S.enemies.splice(S.enemies.indexOf(e), 1); if (e) { e.mini = !!v[10]; } } if (e) list.push(e); } S.enemies = list; S.boss = list.find(e => e.boss) || null; }
  c.en.forEach((v, i) => { const e = list[i]; if (!e) return; if (Math.abs(e.x - v[1]) > 1 || e.hp !== v[4]) off = 1; e.x = v[1]; e.y = v[2]; e.z = v[3]; e.hp = v[4]; if (e.st !== v[5]) { e.st = v[5]; e.stT = v[6]; } e.face = v[7]; e.cd = v[8]; e.max = v[11]; if (v[12] && !e.phase2) { e.phase2 = 1; if (B45[e.kind] && B45[e.kind].onHalf) B45[e.kind].onHalf(e); } });
  if (off) NET.desync = 2; };
// moeda pega no chão: soma pro jogador que pegou (e dobra com Ganância só pra ele)

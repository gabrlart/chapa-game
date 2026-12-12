// ===== Atualização 4: combate, correntes (U/LB), splash do especial, gore, músicas, cartazes =====
// ---------- botão QUEBRE AS CORRENTES: U (teclado 1), Numpad5 (teclado 2), LB (controle), ícone no toque ----------
KB.kb1.ch = 'KeyU'; KB.kb2.ch = 'Numpad5';
{ const _pi = pollInput; pollInput = function () { _pi(); const gp = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < 4; i++) if (PADS[i] && gp[i]) PADS[i].ch = !!(gp[i].buttons[4] && gp[i].buttons[4].pressed); } }
{ const _in = inp; inp = function (dev) { const o = _in(dev); if (dev.startsWith('net')) return o; if (dev === 'touch') { o.ch = !!TOUCH.ch; o.pch = !!TOUCH.ch && !(TOUCH.prev || {}).ch; }
    else if (dev.startsWith('kb')) { o.ch = !!KEYS[KB[dev].ch]; o.pch = !!KP[KB[dev].ch]; } else { const i = +dev.slice(2), c = PADS[i] || {}, q = PPREV[i] || {}; o.ch = !!c.ch; o.pch = !!c.ch && !q.ch; } return o; }; }
{ const _ei = endInput; endInput = function () { const ch = TOUCH.ch; _ei(); TOUCH.prev.ch = ch; }; }
NET_PRESS.push('pch');
// medidor: enche com o dano recebido; cheio quando a vida chega em ~25%
const _dmgPlayerU = dmgPlayer;
dmgPlayer = function (p, dmg, dir, heavy, src) { const hp0 = p.hp; const r = _dmgPlayerU(p, dmg, dir, heavy, src); const lost = Math.max(0, hp0 - p.hp); if (lost > 0 && !p.chainLock && !(p.chain > 0)) { const was = (p.chainM || 0) >= 1; p.chainM = Math.min(1, (p.chainM || 0) + lost / (p.maxhp * 0.75)); if (!was && p.chainM >= 1) { addFx({ k: 'num', x: p.x, y: p.y, z: 104, v: 'CORRENTES PRONTAS! (U)', col: '#ffd040' }); SFX.ult(); emote(p, 'alert', { force: 1 }); } } return r; };
const _updPlayerU = updPlayer;
updPlayer = function (p, dt) { _updPlayerU(p, dt); if (!S || p.down || p.chainLock) return; const I = inp(p.dev); if (I.pch) { if ((p.chainM || 0) >= 1 && !(p.chain > 0) && !S.chainEvt) { p.chainM = 0; chainsSolo(p); } else if (!(p.chain > 0)) { addFx({ k: 'num', x: p.x, y: p.y, z: 96, v: 'CORRENTES ' + Math.floor((p.chainM || 0) * 100) + '%', col: '#c8a060' }); } } };
// ---------- Cigano: raio do ataque forte com área bem maior ----------
KIT.cigano.strong.bolt = 1; KIT.cigano.strong.wide = 1;
const _strongHitU = strongHit;
strongHit = function (p, s) { if (p.cid === 'cigano' && s.bolt) { const x = p.x + p.face * 76, y = p.y; for (const ox of [-46, 0, 46]) { const hb = fx('lightning', { kind: 'strike', x: x + ox, ground: gy(y), strokes: 2, clouds: false }); if (hb) try { hb.e.update(0.6); } catch (er) { } } PFX.spawn('lightning-explosion', x, y, { z: 20, sc: 1.3, add: true }); PFX.spawn('shockwave-ring', x, y, { sc: 1.7, layer: 'back' }); crater(x, y, 22); SFX.zap(); S.shake = 7;
    for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - x, (e.y - y) * 2) < 105) { dmgEnemy(e, s.dmg, Math.sign(e.x - p.x) || p.face, true, p, { col: [255, 255, 160] }); e.stunZap = 0.8; } S.flash = 0.5; dynLight(x - S.camX, sy(y) - 40, 200, [255, 255, 170], 1); return; }
  return _strongHitU(p, s); };
// ---------- Mr. Delícia: depois do buraco negro, todo mundo fica ATORDOADO ----------
const _updHolesU = updHoles;
updHoles = function (dt) { const before = (S.holes || []).filter(h => h.ph === 'pull'); _updHolesU(dt); for (const h of before) if (h.ph === 'done' && h.owner && h.owner.cid === 'delicia') { for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - h.x, (e.y - h.y) * 2) < 230) { e.stunT = e.boss ? 2.5 : 4; e.st = e.boss ? e.st : 'hurt'; PFX.on('stun-stars', e, { fz: 92 * (e.size || 1), sc: 0.6, loop: true, dur: e.stunT }); } addFx({ k: 'banner', txt: 'ATORDOADOS! CAI DENTRO!', col: '#ff9ae0' }); } };
const _updEnemyU = updEnemy;
updEnemy = function (e, dt) { if (e.stunT > 0 && e.hp > 0) { e.stunT -= dt; e.stT += dt; e.hit = Math.max(0, e.hit - dt); if (e.kb) { e.x += e.kb * dt; e.kb *= Math.pow(0.02, dt); } if (e.st !== 'hurt' && !e.boss) e.st = 'hurt'; e.stT = Math.min(e.stT, 0.2); return; } return _updEnemyU(e, dt); };
// ---------- splash do personagem ao usar o ESPECIAL ----------
const SPLASH = {}; const SPLASH_SRC = { chapa0: 'sp_chapa', chapa2: 'sp_chapa_mafia', chapa_pastor: 'sp_chapa_pastor', chapa_cowboy: 'sp_cowboy', chacal_cowboy: 'sp_cowboy', chacal0: 'sp_cowboy', micanca: 'sp_micanca' };
function splashImg(p) { const D = CHARS[p.cid], nm = ((D.skins[p.skin] || [])[0] || '').toLowerCase(); let k = null;
  if (p.cid === 'chapa') k = nm.includes('pastor') ? 'chapa_pastor' : nm.includes('cowboy') ? 'chapa_cowboy' : (nm.includes('terno') || nm.includes('mafi')) ? 'chapa2' : p.skin === 0 ? 'chapa0' : null;
  else if (p.cid === 'chacal') k = 'chacal0'; else if (p.cid === 'micanca') k = 'micanca'; else if (nm.includes('cowboy') && p.cid === 'chacal') k = 'chacal_cowboy';
  const src = k && SPLASH_SRC[k]; if (src) { if (!SPLASH[src]) { const im = new Image(); im.src = 'assets/img/' + src + '.jpg'; SPLASH[src] = im; } if (SPLASH[src].complete && SPLASH[src].naturalWidth) return SPLASH[src]; }
  return IMG[D.img] || null; }
const _specialU = special;
special = function (p) { const before = p.sp; _specialU(p); const im = splashImg(p); if (im) S.splash = { im, t: 0, col: CHARS[p.cid].col, side: S.players.indexOf(p) % 2 }; };
function drawSplash() { const s = S && S.splash; if (!s) return; s.t += 1 / 60; const d = 0.75; if (s.t > d) { S.splash = null; return; } const k = s.t / d, a = k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 1.6); const im = s.im, h = GH * 0.92, w = h * im.width / im.height, x = (s.side ? GW - w - 20 : 20) + (s.side ? -1 : 1) * k * 30, y = (GH - h) / 2;
  G.save(); G.globalAlpha = a * 0.3; G.fillStyle = `rgb(${s.col})`; G.globalCompositeOperation = 'lighter'; G.fillRect(0, 0, GW, GH); G.globalCompositeOperation = 'source-over'; G.globalAlpha = a; G.drawImage(im, x, y, w, h); G.globalAlpha = a * 0.6; G.strokeStyle = '#fff'; G.lineWidth = 3; G.strokeRect(x, y, w, h); G.restore(); }
// ---------- gore: ossos e vísceras voando ----------
const GUTS = (() => { const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g); c.ox = w / 2; c.oy = h / 2; c.res = 1; return c; };
  const bone = mk(14, 6, g => { g.fillStyle = '#3a3028'; g.fillRect(2, 1, 10, 4); g.fillStyle = '#f2ead8'; g.fillRect(3, 2, 8, 2); for (const x of [1, 11]) { g.fillStyle = '#3a3028'; g.fillRect(x - 1, 0, 4, 6); g.fillStyle = '#f2ead8'; g.fillRect(x, 1, 2, 4); } });
  const rib = mk(12, 10, g => { g.strokeStyle = '#f2ead8'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(6, 10, 4 + i * 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } });
  const gut = mk(16, 8, g => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#c8607a' : '#e88aa0'; g.beginPath(); g.arc(2 + i * 3, 4 + (i % 2 ? 1.5 : -1.5), 2.6, 0, 7); g.fill(); } g.fillStyle = '#7a1020'; g.fillRect(0, 6, 16, 1); });
  const organ = mk(9, 8, g => { g.fillStyle = '#5a0810'; g.beginPath(); g.ellipse(4.5, 4, 4.4, 3.8, 0, 0, 7); g.fill(); g.fillStyle = '#a8202e'; g.beginPath(); g.ellipse(4, 3.4, 3.2, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#e86a70'; g.fillRect(3, 2, 2, 1); });
  const eye = mk(6, 6, g => { g.fillStyle = '#f8f8f0'; g.beginPath(); g.arc(3, 3, 2.8, 0, 7); g.fill(); g.fillStyle = '#2a4a8a'; g.fillRect(3, 2, 2, 2); g.fillStyle = '#c0202a'; g.fillRect(0, 3, 1, 2); });
  const skull = mk(10, 10, g => { g.fillStyle = '#f2ead8'; g.beginPath(); g.arc(5, 4.5, 4.2, 0, 7); g.fill(); g.fillRect(2.5, 6, 5, 3.5); g.fillStyle = '#1a1010'; g.fillRect(2.6, 3.4, 2, 2); g.fillRect(5.6, 3.4, 2, 2); g.fillRect(4.4, 6, 1.2, 1.2); });
  return { bone, rib, gut, organ, eye, skull }; })();
const _goreFrameU = goreFrame;
goreFrame = function (o, f, x, y) { const fresh = o.gore && o.goreNew; const r = _goreFrameU(o, f, x, y); if (fresh) { const z = (o.gore === 'leg' ? 14 : o.gore === 'arm' ? 44 : 70) * (o.size || 1);
    const pool = o.gore === 'boom' ? ['skull', 'eye', 'eye', 'bone', 'organ', 'gut'] : o.gore === 'head' ? ['bone', 'eye', 'organ'] : ['bone', 'bone', 'gut', 'organ', 'rib'];
    for (const k of pool.concat(Math.random() < 0.5 ? ['gut', 'organ'] : [])) (S.gibs = S.gibs || []).push({ c: GUTS[k], x: o.x, y: o.y + rnd(-3, 3), z: z + rnd(-6, 6), vx: (o.goreDir || 1) * rnd(-40, 160), vz: rnd(260, 520), rot: rnd(0, 6), vr: rnd(-16, 16), face: Math.random() < 0.5 ? 1 : -1, t: 0, sc: 1 }); } return r; };
// ---------- músicas ----------
Object.assign(MUSIC_FILES, { gordada: 'gordada', pedrita: 'pedrita', carla: 'carla', cc10: 'cc10', cc4b: 'cc4b', cc4a: 'cc4a', cc4: 'cc4', cc3: 'cc3', cc2: 'cc2' });
// fases sem música própria: sorteia uma das novas a cada vez que a fase começa
const MUSIC_POOL = ['pedrita', 'carla', 'cc10', 'cc4b', 'cc4a', 'cc4', 'cc3', 'cc2'], MUSIC_RANDOM = ['1-1', '1-2', '2-2', '1-S', '1-X', '2-S'];
STAGE_DATA['1-3'].music = 'gordada';
{ const _ss = startStage; startStage = function (id, ...a) { if (MUSIC_RANDOM.includes(id) && STAGE_DATA[id]) { const prev = STAGE_DATA[id].music; let m; do { m = MUSIC_POOL[Math.floor(Math.random() * MUSIC_POOL.length)]; } while (m === prev && MUSIC_POOL.length > 1); STAGE_DATA[id].music = m; } return _ss(id, ...a); }; }
for (const id of MUSIC_RANDOM) if (STAGE_DATA[id]) STAGE_DATA[id].music = MUSIC_POOL[MUSIC_RANDOM.indexOf(id) % MUSIC_POOL.length];
// ---------- cartazes com memes ----------
const MEMES = new Image(); MEMES.src = 'assets/img/memes.png'; const MEME_N = 40, MEME_SKIP = [1, 38];
function drawPoster(g, x, y, kind, idx) { const W = 34, H = 46; const pal = kind === 'wanted' ? ['#e8d4a0', '#5a3a1a'] : kind === 'missing' ? ['#f4f4ee', '#1a1a1a'] : ['#2a5ad8', '#ffd040'];
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 2, y + 2, W, H); g.fillStyle = pal[0]; g.fillRect(x, y, W, H); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x, y + H - 6, W, 6);
  const tx = (s, yy, sz, col) => { g.fillStyle = col; g.font = `${sz}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(s, x + W / 2, yy); g.textAlign = 'left'; };
  if (kind === 'wanted') tx('PROCURADO', y + 2, 4, pal[1]); else if (kind === 'missing') { g.fillStyle = '#c81a1a'; g.fillRect(x, y, W, 7); tx('DESAPARECIDO', y + 2, 3, '#fff'); } else { tx('VIRE UM', y + 2, 4, pal[1]); tx('HERÓI!', y + 7, 4, '#fff'); }
  let i = idx % MEME_N; while (MEME_SKIP.includes(i)) i = (i + 1) % MEME_N; const top = kind === 'hero' ? y + 13 : y + 9; g.fillStyle = '#000'; g.fillRect(x + 3, top - 1, W - 6, 26); if (MEMES.complete && MEMES.naturalWidth) g.drawImage(MEMES, (i % 8) * 48, Math.floor(i / 8) * 56, 48, 56, x + 4, top, W - 8, 24);
  if (kind === 'wanted') { tx('R$ ' + (100 + (idx * 137) % 900), y + 36, 4, pal[1]); } else if (kind === 'missing') tx('LIGUE 190', y + 37, 3, '#1a1a1a'); else tx('ALISTE-SE', y + 38, 3, '#ffd040');
  g.fillStyle = '#8a8a8a'; g.fillRect(x + W / 2 - 1, y + 1, 2, 2); }
const _makeStageU = makeStage;
makeStage = function (id, ...a) { const St = _makeStageU(id, ...a); if (!St) return St; const wall = id[0] === '1' ? St.near : St.mid; if (St && wall && !St.posters) { St.posters = 1; const g = wall.getContext('2d'); const kind = id[0] === '2' ? 'wanted' : id[0] === '3' ? 'missing' : 'hero'; let seed = id.charCodeAt(0) * 7 + id.charCodeAt(2) * 13;
    const paint = () => { for (let x = 60; x < wall.width - 40; x += 170 + (seed % 60)) { seed = (seed * 9301 + 49297) % 233280; drawPoster(g, x + (seed % 40), id[0] === '1' ? 16 + (seed % 10) : 160 + (seed % 22), kind, seed); } }; if (MEMES.complete) paint(); else MEMES.addEventListener('load', paint, { once: true }); } return St; };
for (const src of new Set(Object.values(SPLASH_SRC))) { const im = new Image(); im.src = 'assets/img/' + src + '.jpg'; SPLASH[src] = im; }

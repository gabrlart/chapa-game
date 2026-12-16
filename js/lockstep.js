// ===== LOCKSTEP: cada aparelho roda a mesma simulação a partir dos mesmos botões =====
// - passo fixo de 1/60 s quando está online
// - Math.random e setTimeout/setInterval viram determinísticos durante a simulação
// - o host junta os botões de todos e manda um pacote por tick; os outros só executam os pacotes
// - de tempos em tempos o host manda posições/vida para corrigir pequenas diferenças
const STEP = 1 / 60;
let SIM = false;
// ---------- aleatório determinístico ----------
let RS = 1; const _rnd = Math.random;
function srand(s) { RS = (s >>> 0) || 1; }
function simRand() { RS = (RS + 0x6D2B79F5) | 0; let t = Math.imul(RS ^ (RS >>> 15), 1 | RS); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
Math.random = function () { if (SIM && NET.test && NET.trace) { const st = (new Error().stack || '').split('\n').slice(2, 5).map(x => x.trim().replace(/\?v=\w+/, '').replace(/https?:\/\/[^/]+\/js\//, '')).join(' < '); const k = NET.tick; (NET.tr[k] = NET.tr[k] || []).push(st); delete NET.tr[k - 600]; } return SIM ? simRand() : _rnd(); };
// ---------- timers determinísticos ----------
const SIMQ = []; let SIMID = 1e7;
const _st = window.setTimeout.bind(window), _si = window.setInterval.bind(window), _ct = window.clearTimeout.bind(window), _ci = window.clearInterval.bind(window);
window.setTimeout = function (f, ms, ...a) { if (!SIM || typeof f !== 'function') return _st(f, ms, ...a); const id = SIMID++; SIMQ.push({ id, at: NET.tick + Math.max(1, Math.round((ms || 0) / 1000 / STEP)), f, a }); return id; };
window.setInterval = function (f, ms, ...a) { if (!SIM || typeof f !== 'function') return _si(f, ms, ...a); const id = SIMID++, ev = Math.max(1, Math.round((ms || 0) / 1000 / STEP)); SIMQ.push({ id, at: NET.tick + ev, f, a, ev }); return id; };
window.clearTimeout = function (id) { if (id >= 1e7) { const i = SIMQ.findIndex(q => q.id === id); if (i >= 0) SIMQ.splice(i, 1); return; } _ct(id); };
window.clearInterval = function (id) { if (id >= 1e7) return window.clearTimeout(id); _ci(id); };
function runSimTimers() { for (let guard = 0; guard < 200; guard++) { let best = -1; for (let i = 0; i < SIMQ.length; i++) { const q = SIMQ[i]; if (q.at <= NET.tick && (best < 0 || q.at < SIMQ[best].at || (q.at === SIMQ[best].at && q.id < SIMQ[best].id))) best = i; } if (best < 0) return;
  const q = SIMQ[best]; if (q.ev) q.at += q.ev; else SIMQ.splice(best, 1); try { q.f(...q.a); } catch (e) { console.error(e); } } }
// ---------- botões ----------
const HK = ['u', 'd', 'l', 'r', 'a', 'b', 's', 't', 'ro', 'ch', 'st', 'back'], PK = ['pa', 'pb', 'ps', 'pt', 'pro', 'pu', 'pd', 'pl', 'pr', 'pst', 'pok', 'pback', 'pch'];
function encIn(I) { let h = 0, p = 0; HK.forEach((k, i) => { if (I[k]) h |= 1 << i; }); PK.forEach((k, i) => { if (I[k]) p |= 1 << i; }); return [h, p]; }
function decIn(a) { const o = {}; HK.forEach((k, i) => o[k] = !!((a[0] >> i) & 1)); PK.forEach((k, i) => o[k] = !!((a[1] >> i) & 1)); return o; }
const _devL = devices, _inpL = inp;
devices = function () { if (!NET.sess) return _devL(); if (!SIM) return []; let l = NET.vdevs; if (['map', 'title', 'options', 'boot', 'hostLobby', 'search', 'netwait'].includes(SCR)) l = l.filter(d => d.startsWith('n0')); return l; };
inp = function (dev) { if (!NET.sess || !/^n\d/.test(dev)) return _inpL(dev); const c = NET.curD || (NET.curD = {}); if (!c[dev]) c[dev] = decIn((NET.cur && NET.cur[dev]) || [0, 0]); return c[dev]; };
function sampleLocal(maskPress) { const o = {}; for (const d of _devL()) { const v = encIn(_inpL(d)); if (maskPress) v[1] = 0; o[d] = v; } return o; }
// ---------- save: o convidado usa o save do host durante a partida, sem gravar por cima do dele ----------
{ const _sv = save; save = function () { if (NET.sess && NET.role === 'client') return; return _sv.apply(this, arguments); }; }
{ const _pv = playVCut; playVCut = function (id, onEnd) { if (NET.sess) { onEnd && onEnd(); return; } return _pv(id, onEnd); }; }
// som e efeitos visuais não mexem no aleatório da simulação (cada aparelho pode ter áudio/efeitos carregados em momentos diferentes)
function unsim(f) { return function () { const w = SIM; SIM = false; try { return f.apply(this, arguments); } finally { SIM = w; } }; }
for (const O of [typeof SFX !== 'undefined' && SFX, typeof AUD !== 'undefined' && AUD, typeof PFX !== 'undefined' && PFX, typeof FXR !== 'undefined' && FXR]) if (O) for (const k of Object.keys(O)) if (typeof O[k] === 'function') O[k] = unsim(O[k]);
for (const n of ['snd', 'voLine', 'voPlay', 'sndLoad', 'updGibs']) if (typeof window[n] === 'function') window[n] = unsim(window[n]);
// estado global que não pode depender do histórico de cada aparelho
const STAGE_MUSIC0 = {}; for (const id in STAGE_DATA) STAGE_MUSIC0[id] = STAGE_DATA[id].music;
const MINI_ORDER0 = MINI_ORDER.slice().sort();
function sessResetGlobals(m) { for (const id in STAGE_MUSIC0) if (STAGE_DATA[id]) STAGE_DATA[id].music = STAGE_MUSIC0[id];
  MINI_I = 0; MINI_ORDER.length = 0; MINI_ORDER.push(...MINI_ORDER0); SIM = true; MINI_ORDER.sort(() => Math.random() - 0.5); SIM = false;
  MAP_CH = m.mapCh | 0; MAP_SEL = m.mapSel | 0; try { setMapCh(MAP_CH); MAP_SEL = Math.min(m.mapSel | 0, MAP_NODES.length - 1); } catch (e) { }
  INTRO_SEEN = !!m.intro; CUT = null; VC = null; }
// ---------- sessão ----------
function simRun(f) { const was = SIM; SIM = true; const kp = Object.assign({}, KP); for (const k in KP) delete KP[k]; try { f(); } catch (e) { console.error(e); } finally { SIM = was; Object.assign(KP, kp); } }
function sessStart(m) { NET.sess = true; NET.sid = m.sid; NET.tick = 0; NET.acc = 0; NET.corr = {}; NET.peers = m.peers; NET.vdevs = []; NET.cur = null; NET.curD = null; NET.desync = 0;
  if (NET.role === 'client') { NET.buf = NET.buf.filter(b => b.s === m.sid); if (!NET.ownSave) NET.ownSave = JSON.parse(JSON.stringify(SAVE)); applySave(m.save); } else NET.buf = [];
  SIMQ.length = 0; srand(m.seed); sessResetGlobals(m); LAST_PLAYERS = []; QUEUE = []; S = null; try { FXR.clear(); PFX.clear(); } catch (e) { } GT = 0;
  simRun(() => goScreen(m.scr)); addNetMsg(NET.role === 'host' ? 'Partida online começou!' : 'Entrou no mundo de ' + NET.hostNick + '!'); }
function sessEnd() { NET.sess = false; SIMQ.length = 0; if (NET.ownSave) { applySave(NET.ownSave); NET.ownSave = null; } S = null; try { FXR.clear(); PFX.clear(); } catch (e) { } LAST_PLAYERS = []; QUEUE = []; }
function runTick(ins) { NET.cur = ins; NET.curD = null; simRun(() => { if (NET.dbg) for (const d of NET.dbg.filter(d => d.k === NET.tick)) { try { (0, eval)(d.code); } catch (e) { console.error(e); } } runSimTimers(); GT += STEP; SA.t = (SA.t || 0) + STEP; const sc = SCREENS[SCR]; sc && sc.upd && sc.upd(STEP); }); if (NET.test) { (NET.hist = NET.hist || {})[NET.tick] = netHash(); } NET.tick++;
  if (NET.role === 'client') { const c = NET.corr[NET.tick]; if (c) { delete NET.corr[NET.tick]; applyCorr(c); } for (const k in NET.corr) if (+k < NET.tick - 120) delete NET.corr[k]; } }
// ---------- host ----------
let HOST_LOC = {}, HOST_PRESS = {}, LAST_VKEY = '';
function hostSampleFrame() { HOST_LOC = sampleLocal(false); for (const d in HOST_LOC) if (HOST_LOC[d][1]) HOST_PRESS[d] = (HOST_PRESS[d] | 0) | HOST_LOC[d][1]; }
function hostTick() { const ins = {}; for (const d in HOST_LOC) ins['n0' + d] = [HOST_LOC[d][0], HOST_PRESS[d] | 0]; HOST_PRESS = {};
  for (const c of NET.conns) { if (!c.pi || !c.inSess) continue; for (const d in c.held) ins['n' + c.pi + d] = [c.held[d] | 0, 0]; const pq = c.pq.shift(); if (pq) for (const d in pq) { const k = 'n' + c.pi + d; ins[k] = [(ins[k] || [0, 0])[0], pq[d] | 0]; } }
  const keys = Object.keys(ins).sort(), vk = keys.join(','); const m = { t: 'b', s: NET.sid, k: NET.tick, i: {} }; if (vk !== LAST_VKEY || NET.tick % 120 === 0) { m.v = keys; LAST_VKEY = vk; }
  for (const k of keys) if (ins[k][0] || ins[k][1]) m.i[k] = ins[k]; NET.vdevs = keys; netBroadcast(m); runTick(m.i);
  if (NET.tick % 30 === 0 && SCR === 'stage' && S) netBroadcast({ t: 'c', s: NET.sid, k: NET.tick, rs: RS, cam: S.camX, pl: S.players.map(p => [p.x, p.y, p.z || 0, p.hp, p.face]), en: S.enemies.map(e => [e.x, e.y, e.z || 0, e.hp]) }); }
// ---------- cliente ----------
let CL_HELD = '', CL_LAST = 0, CL_PRESS = {};
function clientSend() { const c = NET.conn; if (!c) return; const loc = sampleLocal(false), h = {}; let anyP = false; for (const d in loc) { h[d] = loc[d][0]; if (loc[d][1]) { CL_PRESS[d] = (CL_PRESS[d] | 0) | loc[d][1]; anyP = true; } }
  const hk = JSON.stringify(h), now = performance.now(); if (hk !== CL_HELD || anyP || now - CL_LAST > 150) { const m = { t: 'in', h }; if (anyP) m.p = CL_PRESS; CL_PRESS = {}; CL_HELD = hk; CL_LAST = now; try { c.send(m); } catch (e) { } } }
function applyCorr(c) { if (SCR !== 'stage' || !S) return; let off = 0; if (c.rs !== RS) { off = 1; RS = c.rs; } S.camX = c.cam;
  if (c.pl.length === S.players.length) S.players.forEach((p, i) => { const v = c.pl[i]; if (Math.abs(p.x - v[0]) > 1 || Math.abs(p.y - v[1]) > 1 || p.hp !== v[3]) off = 1; p.x = v[0]; p.y = v[1]; p.z = v[2]; p.hp = v[3]; p.face = v[4]; }); else off = 1;
  if (c.en.length === S.enemies.length) S.enemies.forEach((e, i) => { const v = c.en[i]; if (Math.abs(e.x - v[0]) > 1 || e.hp !== v[3]) off = 1; e.x = v[0]; e.y = v[1]; e.z = v[2]; e.hp = v[3]; }); else off = 1;
  if (off) NET.desync = 2; }
// ---------- laço principal ----------
_si(() => { if (NET.role === 'host' && NET.conns.length) netBroadcast({ t: 'ping', at: performance.now() }); }, 2000);
frame = function (ts) { const raw = (ts - LAST) / 1000 || 0; LAST = ts;
  if (!NET.sess) { const dt = Math.min(1 / 30, raw); GT += dt; pollInput(); const sc = SCREENS[SCR]; SA.t = (SA.t || 0) + dt; try { sc.upd && sc.upd(dt); G.setTransform(RES, 0, 0, RES, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; SCREENS[SCR].draw && SCREENS[SCR].draw(); drawNetOverlay(dt); } catch (e) { console.error(e); } AUD.update(); endInput(); requestAnimationFrame(frame); return; }
  const dt = Math.min(0.25, raw); pollInput();
  try {
    if (NET.role === 'host') { if (NET.pending && netCanSync()) hostStartSession(); hostSampleFrame(); NET.acc += dt; let n = 0; while (NET.acc >= STEP && n < 6) { hostTick(); NET.acc -= STEP; n++; } if (n >= 6) NET.acc = 0; }
    else if (NET.role === 'client') { clientSend(); NET.acc += dt; const B = NET.buf, extra = B.length > 60 ? B.length - 4 : B.length > 6 ? Math.min(3, B.length - 4) : 0; let n = 0;
      while (B.length && n < 20 && (NET.acc >= STEP || n < extra)) { const m = B.shift(); if (m.v) NET.vdevs = m.v; runTick(m.i || {}); NET.acc = Math.max(0, NET.acc - STEP); n++; } if (!B.length) NET.acc = Math.min(NET.acc, STEP);
      if (KEYS.Escape) { NET.leaveT += dt; if (NET.leaveT > 1.2) { NET.leaveT = 0; netClose(); goScreen('title'); } } else NET.leaveT = 0; }
    if (NET.desync > 0) NET.desync -= dt;
    G.setTransform(RES, 0, 0, RES, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; SCREENS[SCR] && SCREENS[SCR].draw && SCREENS[SCR].draw(); drawNetOverlay(dt);
    if (NET.role === 'client' && NET.leaveT > 0) { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(0, 0, GW, 12); T('segure ESC para sair da sala...', GW / 2, 2, '#ffd23a', 8, 'center'); }
  } catch (e) { console.error(e); }
  AUD.update(); endInput(); requestAnimationFrame(frame); };
// host: se o mapa voltar pro título, fecha a sala; marcador "VOCÊ" em cima do seu personagem
{ const _gs = goScreen; goScreen = function (n, a) { if (NET.sess && NET.role === 'host' && n === 'title') { netClose(); } return _gs(n, a); }; }
{ const _dh = drawHUD; drawHUD = function () { _dh(); if (!NET.sess || !S) return; for (const p of S.players) if (netIsMine(p.dev) && !p.down) { const sx = p.x - S.camX, yy = sy(p.y) - 100 * ((CHARS[p.cid] || {}).size || 1) - 14; G.fillStyle = '#fff'; G.beginPath(); G.moveTo(sx - 4, yy); G.lineTo(sx + 4, yy); G.lineTo(sx, yy + 5); G.fill(); T('VOCÊ', sx, yy - 10, '#fff', 8, 'center'); } }; }

// ---------- testes (só com ?nettest=1) ----------
function netHash() { const r = v => typeof v === 'number' ? v.toFixed(2) : v; let h = SCR + '|' + RS + '|' + MAP_CH + MAP_SEL + '|' + (SA.k || '') + (SA.ph || '') + (SA.id || '');
  if (SCR === 'stage' && S) h += '|' + S.id + ':' + S.phase + ':' + r(S.camX) + ':' + S.coins + ':' + S.proj.length + ':' + S.items.length + '|' + S.players.map(p => r(p.x) + ',' + r(p.y) + ',' + p.hp + ',' + p.st + ',' + r(p.sp)).join(';') + '|' + S.enemies.length + ':' + S.enemies.map(e => e.kind + ',' + r(e.x) + ',' + r(e.y) + ',' + e.hp + ',' + e.st).join(';');
  if (SA.pl) h += '|' + SA.pl.map(p => r(p.x) + ',' + r(p.y) + ',' + p.cid).join(';'); if (SA.ps) h += '|' + SA.ps.map(p => r(p.x) + ',' + r(p.y) + ',' + p.score).join(';'); return h; }
function netDbg(code) { if (!NET.test || NET.role !== 'host') return; const d = { k: NET.tick + 10, code }; (NET.dbg = NET.dbg || []).push(d); netBroadcast({ t: 'x', s: NET.sid, d }); }

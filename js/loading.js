// ===== TELA DE CARREGAMENTO SINCRONIZADA =====
// Toda fase começa com um loading: cada aparelho descarrega os sprites das outras fases e desenha
// antes todos os quadros que essa fase usa (jogadores, inimigos, chefe). A fase só começa quando
// TODOS os jogadores terminarem ("2 de 4 prontos..."). Assim ninguém trava no meio da luta.
const LD = { jobs: [], total: 0, id: null, sent: false, t0: 0 };
const TRANSFORMS = { badalo_evo: ['badalo_cthulhu'], xixo_evo: ['xixo_mecha'] };
function animFrames(D, an) { const A = D.anims[an]; if (!A) return []; if (A.sheet2) { const R = D.sheet2.rows[A.row] || [0, 1]; return Array.from({ length: R[1] }, (_, i) => (i + 0.5) * A.dur / R[1]); }
  const fps = A.fps || 12, n = Math.max(1, Math.round((A.dur || 0.5) * fps)); return Array.from({ length: n }, (_, i) => (i + 0.01) / fps); }
const ANIM_PL = ['idle', 'walk', 'run', 'atk1', 'atk2', 'atk3', 'strong', 'special', 'hurt', 'knock', 'down', 'getUp', 'dead', 'roll', 'jump', 'barrage', 'route', 'cfly', 'pickup'];
const ANIM_EN = ['idle', 'walk', 'run', 'tell', 'atk', 'hurt', 'knock', 'down', 'getUp', 'dead', 'charge', 'grab', 'hold', 'tired', 'throw', 'ride', 'atk1', 'atk2', 'atk3', 'strong', 'special'];
function ldPush(D, L, key, sm = 1, list) { if (!D || !D.anims || D.sheet) return; for (const an of list || Object.keys(D.anims)) if (D.anims[an]) for (const t of animFrames(D, an)) LD.jobs.push([D, L, an, t, key, sm]); }
function ldBuild(st) { LD.jobs = []; LD.id = st.id; LD.sent = false; LD.t0 = performance.now();
  // descarrega o que não é desta fase (fica só o que é dos jogadores atuais)
  const keep = st.players.map(lookKey); for (const k in SPR) if (!keep.some(p => k.startsWith(p + '|'))) delete SPR[k];
  for (const p of st.players) { const D = CHARS[p.cid]; if (!D) continue; ldPush(D, look(p), lookKey(p), p.form === 'gold' ? 1.6 / (D.size || 1) : 1, ANIM_PL); if (p.cid === 'micanca_evo') { const q = Object.assign({}, p, { redT: 1 }); ldPush(D, look(q), lookKey(q), 1.6 / (D.size || 1), ANIM_PL); } for (const t of TRANSFORMS[p.cid] || []) { const q = Object.assign({}, p, { cid: t, form: '' }); if (CHARS[t]) ldPush(CHARS[t], CHARS[t].skins[Math.min(p.skin, CHARS[t].skins.length - 1)][1], lookKey(q), 1, ANIM_PL); } }
  const kinds = new Set(st.SD.enemies || []); let boss = null;
  for (const w of st.SD.waves || []) { (w.e || []).forEach(k => kinds.add(k)); if (w.mini) [].concat(w.mini).forEach(k => kinds.add(k)); if (w.boss) boss = w.boss; }
  if (boss && typeof B45 !== 'undefined' && B45[boss] && B45[boss].summon) B45[boss].summon.forEach(k => kinds.add(k));
  for (const k of kinds) { if (BOSSES[k]) continue; const keys = ENEMIES[k] || k === 'agarrador' ? [k] : [k + 0, k + 1, k + 2]; for (const key of keys) { const D = ENEMIES[key]; if (D) ldPush(D, D.look, key, 1, ANIM_EN); } }
  if (boss && BOSSES[boss] && !BOSSES[boss].sheet && CHARS[boss]) { const D = CHARS[boss]; ldPush(D, D.skins ? D.skins[0][1] : {}, boss + 'B', BOSSES[boss].size / (D.size || 1)); }
  for (const cid of st.SD.vendor || ['micanca']) { const D = VCH(cid); if (!D || !D.skins) continue; const L0 = D.skins[0][1]; ldPush(D, L0, 'stand' + cid, 1, ['idle', 'taunt']); ldPush(D, L0, 'shopv' + cid, 1, ['idle']); ldPush(D, D.skins[cid === 'micanca' ? Math.min(4, D.skins.length - 1) : 0][1], 'shop' + cid, 1, ['idle', 'taunt']); }
  LD.total = LD.jobs.length; }
function ldStep(budget) { const t0 = performance.now(); while (LD.jobs.length && performance.now() - t0 < budget) { const [D, L, an, t, k, sm] = LD.jobs.shift(); try { frameOf(D, L, an, t, k, sm); } catch (e) { } } }
function ldPis(st) { if (typeof NET === 'undefined' || !NET.sess) return ['L']; return [...new Set(st.players.map(p => (/^n(\d)/.exec(p.dev) || [0, 0])[1] + ''))]; }
function ldReport() { if (!S || !S.loading || LD.sent || LD.id !== S.id) return; LD.sent = true;
  if (typeof NET === 'undefined' || !NET.sess) { S.loading.ready.L = 1; return; }
  if (NET.role === 'host') NET.evQ.push({ ld: '0', st: S.id }); else if (NET.conn) { try { NET.conn.send({ t: 'ld', st: S.id }); } catch (e) { } } }
// host recebe "terminei" de cada convidado e põe no pacote (todo mundo aplica no mesmo tick)
{ const _hc = hostConn; hostConn = function (c) { _hc(c); c.on('data', m => { if (m && m.t === 'ld' && c.pi) NET.evQ.push({ ld: c.pi + '', st: m.st }); }); }; }
{ const _ae = applyEv; applyEv = function (ev) { for (const e of ev) if (e.ld !== undefined && S && S.loading && S.id === e.st) S.loading.ready[e.ld] = 1; return _ae(ev.filter(e => e.ld === undefined)); }; }
// a fase nasce em "carregando"
{ const _ss = startStage; startStage = function (id, pl) { const r = _ss(id, pl); if (S && S.id === id) { S.loading = { t: 0, ready: {}, need: ldPis(S) }; const w = SIM; SIM = false; try { ldBuild(S); } finally { SIM = w; } } return r; }; }
{ const SC = SCREENS.stage, _u = SC.upd, _d = SC.draw;
  SC.upd = function (dt) { if (S && S.loading) { const L = S.loading; L.t += dt; if (L.need.every(k => L.ready[k]) || L.t > 45) { S.loading = null; } return; } return _u.call(this, dt); };
  SC.draw = function () { if (S && S.loading) return drawLoading(); return _d.call(this); }; }
function drawLoading() { const L = S.loading, SD = S.SD, t = GT; G.fillStyle = '#0c0714'; G.fillRect(0, 0, GW, GH);
  for (let i = 0; i < 40; i++) { const x = (i * 97 + t * 30 * (1 + i % 3)) % (GW + 20) - 10, y = (i * 53) % GH; G.fillStyle = i % 3 ? 'rgba(255,210,58,0.25)' : 'rgba(170,90,255,0.3)'; G.fillRect(x | 0, y, 2, 2); }
  T('CARREGANDO', GW / 2, 40, '#ffd23a', 16, 'center'); T(SD.name || S.id, GW / 2, 64, '#fff', 8, 'center');
  const done = LD.total ? 1 - LD.jobs.length / LD.total : 1, bw = 300, bx = GW / 2 - bw / 2, by = 92; G.fillStyle = '#2a1a3a'; G.fillRect(bx, by, bw, 12); G.fillStyle = '#ffd23a'; G.fillRect(bx, by, Math.round(bw * done), 12); G.strokeStyle = '#fff'; G.strokeRect(bx + 0.5, by + 0.5, bw - 1, 11);
  T(Math.round(done * 100) + '%', GW / 2, by + 18, '#c8b8e8', 8, 'center');
  const need = L.need, ok = need.filter(k => L.ready[k]).length;
  if (need.length > 1 || need[0] !== 'L') { T(ok + ' DE ' + need.length + ' JOGADORES PRONTOS', GW / 2, 140, ok === need.length ? '#7aff8a' : '#fff', 8, 'center');
    need.forEach((k, i) => { const x = GW / 2 + (i - (need.length - 1) / 2) * 70, nick = (typeof NET !== 'undefined' && (NET.peers.find(p => p.pi === +k) || {}).nick) || 'P' + (+k + 1), r = L.ready[k];
      G.fillStyle = r ? 'rgba(80,220,110,0.25)' : 'rgba(255,255,255,0.06)'; G.fillRect(x - 32, 158, 64, 30); G.strokeStyle = r ? '#7aff8a' : '#5a4a6a'; G.strokeRect(x - 31.5, 158.5, 63, 29); T(nick.slice(0, 9), x, 163, '#fff', 8, 'center'); T(r ? 'PRONTO' : 'carregando' + '.'.repeat(1 + Math.floor(t * 3) % 3), x, 175, r ? '#7aff8a' : '#c8b8e8', 8, 'center'); }); }
  if (LD.sent && ok < need.length) T('Esperando os outros jogadores...', GW / 2, 210, '#ffd23a', 8, 'center');
  const tips = ['Dica: segure K pra usar o golpe forte.', 'Dica: 120 abates com um personagem liberam a evolução.', 'Dica: chefões surpresa podem aparecer depois do último chefe!', 'Dica: quebre as caixas pra achar cura.', 'Dica: o dash (L) deixa você invencível por um instante.'];
  T(tips[Math.floor((S.id.charCodeAt(0) + S.id.charCodeAt(2)) % tips.length)], GW / 2, GH - 24, '#8a7aa8', 8, 'center'); }
// trabalho do loading roda fora da simulação, no laço de quadros
{ const _f = frame; frame = function (ts) { _f(ts); if (S && S.loading && LD.id === S.id) { if (LD.jobs.length) ldStep(40); else ldReport(); } }; }

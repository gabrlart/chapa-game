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
const LOAD_CAPA = new Image(); LOAD_CAPA.src = 'assets/capa.jpg?v=1';
function drawLoading() { const L = S.loading, SD = S.SD, t = GT; G.fillStyle = '#0c0714'; G.fillRect(0, 0, GW, GH);
  if (LOAD_CAPA.complete && LOAD_CAPA.naturalWidth) { const z = 1 + 0.04 * Math.min(1, (L.t || 0) / 20 + (t % 40) / 400), iw = GW * z, ih = iw * LOAD_CAPA.naturalHeight / LOAD_CAPA.naturalWidth, sm = G.imageSmoothingEnabled; G.imageSmoothingEnabled = true; G.imageSmoothingQuality = 'high'; G.drawImage(LOAD_CAPA, (GW - iw) / 2, Math.min(0, (GH - ih) / 2) - 6, iw, Math.max(ih, GH + 12)); G.imageSmoothingEnabled = sm; }
  const gr = G.createLinearGradient(0, 160, 0, GH); gr.addColorStop(0, 'rgba(8,4,16,0)'); gr.addColorStop(0.35, 'rgba(8,4,16,0.82)'); gr.addColorStop(1, 'rgba(8,4,16,0.96)'); G.fillStyle = gr; G.fillRect(0, 160, GW, GH - 160);
  const done = LD.total ? 1 - LD.jobs.length / LD.total : 1, bw = 300, bx = GW / 2 - bw / 2, by = 206;
  T('CARREGANDO' + '.'.repeat(1 + Math.floor(t * 3) % 3), bx, by - 14, '#ffd23a', 8); T(SD.name || S.id, bx + bw, by - 14, '#fff', 8, 'right');
  G.fillStyle = '#2a1a3a'; G.fillRect(bx, by, bw, 8); G.fillStyle = '#ffd23a'; G.fillRect(bx, by, Math.round(bw * done), 8); G.fillStyle = 'rgba(255,255,255,0.35)'; G.fillRect(bx, by, Math.round(bw * done), 2); G.strokeStyle = '#fff'; G.strokeRect(bx - 0.5, by - 0.5, bw + 1, 9);
  T(Math.round(done * 100) + '%', bx + bw + 8, by, '#c8b8e8', 8);
  const need = L.need, ok = need.filter(k => L.ready[k]).length;
  if (need.length > 1 || need[0] !== 'L') { T(ok + ' DE ' + need.length + ' JOGADORES PRONTOS', bx, by + 13, ok === need.length ? '#7aff8a' : '#fff', 8);
    need.forEach((k, i) => { const w = 46, x = bx + bw - (need.length - i) * (w + 3), nick = (typeof NET !== 'undefined' && (NET.peers.find(p => p.pi === +k) || {}).nick) || 'P' + (+k + 1), r = L.ready[k];
      G.fillStyle = r ? 'rgba(80,220,110,0.35)' : 'rgba(255,255,255,0.08)'; G.fillRect(x, by + 12, w, 12); G.strokeStyle = r ? '#7aff8a' : '#5a4a6a'; G.strokeRect(x + 0.5, by + 12.5, w - 1, 11); T(nick.slice(0, 7), x + w / 2, by + 14, r ? '#c8ffd0' : '#aaa', 8, 'center'); });
    if (LD.sent && ok < need.length) T('Esperando os outros jogadores...', GW / 2, by + 30, '#ffd23a', 8, 'center'); }
  const tips = ['Dica: segure K pra usar o golpe forte.', 'Dica: 120 abates com um personagem liberam a evolução.', 'Dica: chefões surpresa podem aparecer depois do último chefe!', 'Dica: quebre as caixas pra achar cura.', 'Dica: o dash (L) deixa você invencível por um instante.'];
  T(tips[Math.floor((S.id.charCodeAt(0) + S.id.charCodeAt(2)) % tips.length)], GW / 2, GH - 14, '#b8a8d8', 8, 'center'); }
// trabalho do loading roda fora da simulação, no laço de quadros
{ const _f = frame; frame = function (ts) { _f(ts); if (S && S.loading && LD.id === S.id) { if (LD.jobs.length) ldStep(40); else ldReport(); } }; }

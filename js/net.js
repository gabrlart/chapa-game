// ===== ONLINE: Hostear / Procurar mundo =====
// Modelo "remote play": o HOST roda o jogo; os outros recebem o vídeo+áudio da tela do host (WebRTC)
// e mandam os botões. Conexão P2P via PeerJS (servidor de sinalização público e gratuito).
// ?nettest=1 usa um transporte falso (BroadcastChannel) só para testar entre abas do mesmo navegador.
const NET = { role: null, peer: null, room: 0, conns: {}, devs: {}, stream: null, video: null, frameImg: null, hostNick: '', status: '', rooms: [], scanning: false, ok: true, test: /nettest=1/.test(location.search), lastSend: 0, cnt: {}, leaveT: 0 };
const NET_PREFIX = 'chapagame-mig-v1-sala-', NET_MAX_ROOMS = 12, NET_BTNS = ['u', 'd', 'l', 'r', 'a', 'b', 's', 't', 'ro'], NET_PRESS = ['pa', 'pb', 'ps', 'pt', 'pro', 'pu', 'pd', 'pl', 'pr', 'pst', 'pback'];
// ---------- fake transport for local tests ----------
class FakeConn { constructor(bc, me, other, meta) { this.bc = bc; this.me = me; this.peer = other; this.metadata = meta; this.h = {}; this.open = false; this.cid = Math.random().toString(36).slice(2); }
  on(ev, f) { (this.h[ev] = this.h[ev] || []).push(f); } emit(ev, x) { for (const f of this.h[ev] || []) f(x); }
  send(d) { this.bc.postMessage({ k: 'data', to: this.peer, from: this.me, cid: this.cid, d }); } close() { this.bc.postMessage({ k: 'close', to: this.peer, from: this.me, cid: this.cid }); this.emit('close'); } }
class FakePeer { constructor(id) { this.id = id || 'p' + Math.random().toString(36).slice(2, 9); this.h = {}; this.conns = {}; this.bc = new BroadcastChannel('chapanet'); this.claims = {};
    this.bc.onmessage = e => { const m = e.data; if (m.k === 'who' && m.id === this.id && !this.dead) this.bc.postMessage({ k: 'taken', id: this.id, n: m.n }); if (m.k === 'taken' && m.n === this.n) this.taken = 1; if (m.to !== this.id) return;
      if (m.k === 'conn') { const c = new FakeConn(this.bc, this.id, m.from, m.meta); c.cid = m.cid; c.open = true; this.conns[m.cid] = c; this.emit('connection', c); this.bc.postMessage({ k: 'ack', to: m.from, from: this.id, cid: m.cid }); setTimeout(() => c.emit('open'), 10); }
      const c = this.conns[m.cid]; if (!c) return; if (m.k === 'ack') { c.open = true; c.emit('open'); } if (m.k === 'data') c.emit('data', m.d); if (m.k === 'close') { c.emit('close'); delete this.conns[m.cid]; } };
    this.n = Math.random(); this.bc.postMessage({ k: 'who', id: this.id, n: this.n }); setTimeout(() => { if (this.taken) { this.dead = 1; this.emit('error', { type: 'unavailable-id' }); } else this.emit('open', this.id); }, 250); }
  on(ev, f) { (this.h[ev] = this.h[ev] || []).push(f); } emit(ev, x) { for (const f of this.h[ev] || []) f(x); }
  connect(id, o) { const c = new FakeConn(this.bc, this.id, id, o && o.metadata); this.conns[c.cid] = c; this.bc.postMessage({ k: 'conn', to: id, from: this.id, cid: c.cid, meta: o && o.metadata }); return c; }
  call() { return null; } destroy() { this.dead = 1; for (const k in this.conns) this.conns[k].close(); this.bc.close(); } }
function mkPeer(id) { if (NET.test) return new FakePeer(id); if (!window.Peer) return null; return new Peer(id, { debug: 1 }); }
// ---------- input bridge ----------
const NET_HOSTONLY = ['map', 'hostLobby', 'title', 'options', 'boot', 'search'];
function netDevList() { return NET.role === 'host' && !NET_HOSTONLY.includes(SCR) ? Object.keys(NET.devs) : []; }
const _devices0 = devices; devices = function () { return _devices0().concat(netDevList()); };
const _inp0 = inp; inp = function (dev) { if (!dev.startsWith('net')) return _inp0(dev); const D = NET.devs[dev]; const o = {}; for (const k of NET_BTNS) o[k] = !!(D && D.h[k]); for (const k of NET_PRESS) o[k] = !!(D && D.p[k]); o.pok = o.pa || o.pst; return o; };
const _poll0 = pollInput; pollInput = function () { _poll0(); for (const k in NET.devs) { const D = NET.devs[k]; D.p = {}; for (const b of NET_PRESS) { const c = D.c[b] || 0, s = D.seen[b] || 0; if (c > s) { D.p[b] = 1; D.seen[b] = s + 1; } } } };
function localInputState() { const h = {}; const devs = _devices0(); for (const d of devs) { const I = _inp0(d); for (const k of NET_BTNS) if (I[k]) h[k] = 1; for (const k of NET_PRESS) if (I[k]) NET.cnt[k] = (NET.cnt[k] || 0) + 1; } return { h, c: Object.assign({}, NET.cnt) }; }
// ---------- HOST ----------
function netHost() { netClose(); NET.role = 'host'; NET.status = 'Criando sala...'; NET.hostNick = ACC.nick; let n = 1;
  const tryId = () => { const p = mkPeer(NET_PREFIX + n); if (!p) { NET.status = 'Sem internet / PeerJS não carregou.'; NET.ok = false; return; } NET.peer = p;
    p.on('open', () => { NET.room = n; NET.status = 'Sala ' + n + ' aberta! Esperando jogadores...'; SFX.ok(); });
    p.on('error', e => { if (e.type === 'unavailable-id' && n < NET_MAX_ROOMS) { try { p.destroy(); } catch (er) { } n++; tryId(); } else if (e.type !== 'peer-unavailable') NET.status = 'Erro de rede: ' + (e.type || e); });
    p.on('connection', c => hostConn(c)); };
  tryId(); }
function hostStream() { if (NET.stream || NET.test) return NET.stream; try { const v = CV.captureStream(30); const tr = v.getVideoTracks(); if (AUD.ctx) { if (!AUD.netDest) { AUD.netDest = AUD.ctx.createMediaStreamDestination(); AUD.master.connect(AUD.netDest); } tr.push(...AUD.netDest.stream.getAudioTracks()); } NET.stream = new MediaStream(tr); netRouteMusic(); } catch (e) { NET.stream = null; } return NET.stream; }
function hostInfo() { return { t: 'info', room: NET.room, host: NET.hostNick, players: [NET.hostNick].concat(Object.values(NET.devs).map(d => d.nick)), scr: SCR, stage: S ? (STAGE_DATA[S.id] || {}).name : '' }; }
function hostConn(c) { c.on('data', m => { if (!m || typeof m !== 'object') return;
    if (m.t === 'probe') { c.send(hostInfo()); setTimeout(() => { try { c.close(); } catch (e) { } }, 400); return; }
    if (m.t === 'join') { const used = Object.values(NET.devs).length; if (used >= 3) { c.send({ t: 'full' }); return; } let k = 1; while (NET.devs['net' + k]) k++; const dev = 'net' + k; const nick = String(m.nick || 'Jogador').replace(/[<>]/g, '').slice(0, 16);
      NET.devs[dev] = { dev, nick, conn: c, h: {}, c: {}, seen: {}, p: {} }; c.dev = dev; c.send({ t: 'welcome', dev, room: NET.room, host: NET.hostNick }); addNetMsg(nick + ' entrou na sala!'); SFX.ok();
      const st = hostStream(); if (st && NET.peer.call) { try { NET.peer.call(c.peer, st); } catch (e) { } } return; }
    if (m.t === 'in' && c.dev && NET.devs[c.dev]) { const D = NET.devs[c.dev]; D.h = m.h || {}; for (const k of NET_PRESS) { const v = (m.c || {})[k] || 0; if (D.c[k] === undefined) D.seen[k] = v; D.c[k] = v; } } });
  c.on('close', () => { if (c.dev && NET.devs[c.dev]) { addNetMsg(NET.devs[c.dev].nick + ' saiu.'); delete NET.devs[c.dev]; } }); }
function netHostTick() { if (NET.role !== 'host' || !NET.test) return; const now = performance.now(); if (now - NET.lastSend < 66) return; NET.lastSend = now; if (!Object.keys(NET.devs).length) return; const url = CV.toDataURL('image/jpeg', 0.5); for (const k in NET.devs) NET.devs[k].conn.send({ t: 'frame', d: url }); }
// ---------- CLIENT ----------
function netSearch() { netClose(); NET.role = 'search'; NET.rooms = []; NET.scanning = true; NET.status = 'Procurando mundos...'; const p = mkPeer(); if (!p) { NET.status = 'Sem internet / PeerJS não carregou.'; NET.scanning = false; return; } NET.peer = p;
  p.on('error', e => { if (e.type !== 'peer-unavailable') NET.status = 'Erro: ' + (e.type || e); });
  p.on('open', () => { let left = NET_MAX_ROOMS; for (let n = 1; n <= NET_MAX_ROOMS; n++) { const c = p.connect(NET_PREFIX + n, { reliable: true }); let done = false; const fin = () => { if (done) return; done = true; if (--left <= 0) { NET.scanning = false; NET.status = NET.rooms.length ? 'Escolha um mundo' : 'Nenhum mundo aberto agora.'; } };
      c.on('open', () => c.send({ t: 'probe' })); c.on('data', m => { if (m && m.t === 'info') { NET.rooms = NET.rooms.filter(r => r.room !== m.room).concat([m]).sort((a, b) => a.room - b.room); } fin(); }); c.on('error', fin); setTimeout(fin, 4500); } }); }
function netJoin(room) { const p = NET.peer; if (!p) return; NET.role = 'client'; NET.status = 'Entrando na sala ' + room + '...'; const c = p.connect(NET_PREFIX + room, { reliable: true }); NET.conn = c; NET.room = room;
  c.on('open', () => c.send({ t: 'join', nick: ACC.nick }));
  c.on('data', m => { if (!m) return; if (m.t === 'welcome') { NET.hostNick = m.host; NET.myDev = m.dev; NET.status = 'Conectado'; goScreen('netclient'); }
    if (m.t === 'full') { NET.status = 'Sala cheia (máx. 4 jogadores).'; goScreen('search'); }
    if (m.t === 'frame') { const im = new Image(); im.onload = () => { NET.frameImg = im; }; im.src = m.d; } });
  c.on('close', () => { if (NET.role === 'client') { NET.status = 'O host fechou a sala.'; netClose(); goScreen('title'); } });
  p.on('call', call => { call.answer(); call.on('stream', s => { const v = NET.video || (NET.video = Object.assign(document.createElement('video'), { autoplay: true, playsInline: true })); v.srcObject = s; v.play().catch(() => { }); }); }); }
function netClientSend() { if (NET.role !== 'client' || !NET.conn) return; const st = localInputState(); const key = JSON.stringify(st); const now = performance.now(); if (key !== NET.lastKey || now - NET.lastSend > 250) { NET.lastKey = key; NET.lastSend = now; try { NET.conn.send(Object.assign({ t: 'in' }, st)); } catch (e) { } } }
function netClose() { try { if (NET.peer) NET.peer.destroy(); } catch (e) { } NET.peer = null; NET.conn = null; NET.role = null; NET.devs = {}; NET.room = 0; NET.frameImg = null; if (NET.video) { NET.video.srcObject = null; } }
// ---------- messages ----------
const NETMSG = []; function addNetMsg(s) { NETMSG.push({ s, t: 4 }); }
function drawNetOverlay(dt) { for (const m of NETMSG) m.t -= dt; while (NETMSG.length && NETMSG[0].t <= 0) NETMSG.shift(); NETMSG.forEach((m, i) => { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(GW / 2 - 110, 30 + i * 14, 220, 12); T(m.s, GW / 2, 32 + i * 14, '#7affa0', 8, 'center'); });
  if (NET.role === 'host' && NET.room) { const n = Object.keys(NET.devs).length; T('ONLINE · SALA ' + NET.room + ' · ' + (n + 1) + ' jog.', GW - 4, GH - 22, '#7affa0', 8, 'right'); } }
// ---------- screens ----------
Object.assign(SCREENS, {
  hostLobby: { init() { if (NET.role !== 'host') netHost(); AUD.play('menu'); },
    upd(dt) { if (anyP('pback')) { netClose(); goScreen('title'); return; } if (NET.room && (_devices0().some(d => _inp0(d).pok))) { SFX.ok(); goScreen('map'); } },
    draw() { const t = SA.t; G.fillStyle = '#0a0f12'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [60, 220, 120], t, 30, 0.15); logo(GW / 2, 30, t); T('HOSTEAR MUNDO', GW / 2, 64, '#7affa0', 16, 'center');
      T(NET.status, GW / 2, 92, '#fff', 8, 'center'); if (NET.room) T('Seus amigos: PROCURAR MUNDO → SALA ' + NET.room, GW / 2, 106, '#ffd23a', 8, 'center');
      const pl = [ACC.nick + ' (host)'].concat(Object.values(NET.devs).map(d => d.nick)); box(120, 122, 240, 80, '#10261a'); pl.forEach((s, i) => { T((i + 1) + '. ' + s, 132, 130 + i * 16, i ? '#c8ffd8' : '#ffd23a', 8); drawChar(CHAR_ORDER[i * 4 % CHAR_ORDER.length], 0, 'idle', t + i, 340, 146 + i * 16, -1, 0.25); });
      for (let i = pl.length; i < 4; i++) T((i + 1) + '. ...esperando', 132, 130 + i * 16, '#4a6a5a', 8);
      if (NET.room && Math.floor(t * 2) % 2) T('J: ESCOLHER A FASE  ·  ESC: FECHAR SALA', GW / 2, 216, '#fff', 8, 'center'); T('Quem entrar depois aparece na seleção de personagem (aperte J lá).', GW / 2, 236, '#8aa898', 8, 'center'); } },
  search: { init() { SA.sel = 0; if (NET.role !== 'search') netSearch(); AUD.play('menu'); },
    upd() { const n = NET.rooms.length; if (anyP('pback')) { netClose(); goScreen('title'); return; } if (anyP('pu') && SA.sel > 0) { SA.sel--; SFX.sel(); } if (anyP('pd') && SA.sel < n) { SA.sel++; SFX.sel(); }
      if (anyP('pok')) { if (SA.sel === n) { SFX.ok(); netSearch(); SA.sel = 0; } else if (NET.rooms[SA.sel]) { SFX.ok(); netJoin(NET.rooms[SA.sel].room); } } },
    draw() { const t = SA.t; G.fillStyle = '#0c0a14'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [90, 160, 255], t, 30, 0.15); T('PROCURAR MUNDO', GW / 2, 24, '#7ac8ff', 16, 'center'); T(NET.status + (NET.scanning ? ' ' + '.'.repeat(Math.floor(t * 3) % 4) : ''), GW / 2, 50, '#fff', 8, 'center');
      NET.rooms.forEach((r, i) => { const y = 70 + i * 28, sel = SA.sel === i; box(70, y, 340, 24, sel ? '#1a3a5a' : '#141428'); T((sel ? '▶ ' : '') + 'SALA ' + r.room + ' · host: ' + r.host, 80, y + 4, sel ? '#ffd23a' : '#c8d8ff', 8); T(r.players.length + '/4 jogadores' + (r.stage ? ' · jogando ' + r.stage : ''), 80, y + 14, '#8a9ac8', 8); });
      const y = 70 + NET.rooms.length * 28, sel = SA.sel === NET.rooms.length; T((sel ? '▶ ' : '  ') + 'PROCURAR DE NOVO', GW / 2, y + 6, sel ? '#ffd23a' : '#aaa', 8, 'center'); T('W/S escolhe · J entra · ESC volta', GW / 2, GH - 14, '#6a6a8a', 8, 'center'); } },
  netclient: { init() { AUD.stop(); NET.leaveT = 0; },
    upd(dt) { netClientSend(); const esc = KEYS.Escape; NET.leaveT = esc ? NET.leaveT + dt : 0; if (NET.leaveT > 1.2) { netClose(); goScreen('title'); } },
    draw() { G.fillStyle = '#000'; G.fillRect(0, 0, GW, GH); const v = NET.video; if (v && v.readyState >= 2) G.drawImage(v, 0, 0, GW, GH); else if (NET.frameImg) G.drawImage(NET.frameImg, 0, 0, GW, GH); else { T('Conectado à sala de ' + NET.hostNick, GW / 2, GH / 2 - 10, '#fff', 8, 'center'); T('recebendo a tela do host' + '.'.repeat(Math.floor(SA.t * 3) % 4), GW / 2, GH / 2 + 6, '#8a8aa8', 8, 'center'); }
      if (SA.t < 6 || NET.leaveT > 0) { G.fillStyle = 'rgba(0,0,0,0.55)'; G.fillRect(0, 0, GW, 12); T('ONLINE · sala de ' + NET.hostNick + ' · aperte J na seleção para entrar · segure ESC para sair', GW / 2, 2, '#7affa0', 8, 'center'); } } },
});
// host: frames + overlay em todas as telas
const _audPlay0 = AUD.play; AUD.play = function (n) { _audPlay0.call(this, n); netRouteMusic(); };
function netRouteMusic() { const A = AUD; if (NET.role !== 'host' || !A.ctx || !A.el || A.el._routed) return; try { const src = A.ctx.createMediaElementSource(A.el); src.connect(A.mus); A.el._routed = 1; A.el.volume = 1; } catch (e) { } }
setInterval(() => { netHostTick(); }, 33);
window.NET_AUTO = null;
// ===== música da fase: toca em loop do começo ao fim, nada interrompe (mini, chefe, especial, loja, vitória) =====
function stageMusicLocked() { return SCR === 'stage' && S && S.SD && S.SD.music && AUD.cur === S.SD.music; }
{ const _p = AUD.play, _s = AUD.stop; AUD.play = function (n) { if (stageMusicLocked() && n !== S.SD.music) return; return _p.call(this, n); }; AUD.stop = function () { if (stageMusicLocked()) return; return _s.call(this); }; }

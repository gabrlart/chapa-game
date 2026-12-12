// ===== ONLINE: Hostear / Procurar mundo (v2 — cada um roda o jogo no próprio aparelho) =====
// Modelo "lockstep": todos rodam a MESMA simulação; o host junta os botões de todo mundo a cada
// tick (60/s) e manda o pacote pra todos. Ninguém transmite vídeo. Conexão P2P via PeerJS.
// ?nettest=1 usa um transporte falso (BroadcastChannel) só para testar entre abas do mesmo navegador.
const MAXP = 6, NET_BUILD='2026-12-12m';
const NET = { role: null, peer: null, room: 0, conns: [], peers: [], myPi: 0, hostNick: '', status: '', rooms: [], scanning: false, ok: true, test: /nettest=1/.test(location.search),
  sess: false, sid: 0, tick: 0, buf: [], acc: 0, vdevs: [], cur: null, corr: {}, pending: false, leaveT: 0, desync: 0, ping: 0 };
const NET_PREFIX = 'chapagame-ls-v2-sala-', NET_MAX_ROOMS = 12, NET_BTNS = ['u', 'd', 'l', 'r', 'a', 'b', 's', 't', 'ro'], NET_PRESS = ['pa', 'pb', 'ps', 'pt', 'pro', 'pu', 'pd', 'pl', 'pr', 'pst', 'pback'];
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
function netNick(dev) { const m = /^n(\d)/.exec(dev || ''); if (!m) return null; const p = NET.peers.find(q => q.pi === +m[1]); return p ? p.nick : null; }
function netIsMine(dev) { return NET.sess && (dev || '').startsWith('n' + NET.myPi); }
function netBroadcast(m) { for (const c of NET.conns) if (c.inSess && c.open !== false) { try { c.send(m); } catch (e) { } } }
// ---------- HOST ----------
function netHost() { netClose(); NET.role = 'host'; NET.myPi = 0; NET.status = 'Criando sala...'; NET.hostNick = ACC.nick; NET.peers = [{ pi: 0, nick: ACC.nick }]; let n = 1;
  const tryId = () => { const p = mkPeer(NET_PREFIX + n); if (!p) { NET.status = 'Sem internet / PeerJS não carregou.'; NET.ok = false; return; } NET.peer = p;
    p.on('open', () => { NET.room = n; NET.status = 'Sala ' + n + ' aberta! Esperando jogadores...'; SFX.ok(); });
    p.on('error', e => { if (e.type === 'unavailable-id' && n < NET_MAX_ROOMS) { try { p.destroy(); } catch (er) { } n++; tryId(); } else if (e.type !== 'peer-unavailable') NET.status = 'Erro de rede: ' + (e.type || e); });
    p.on('connection', c => hostConn(c)); };
  tryId(); }
function hostInfo() { return { t: 'info', room: NET.room, host: NET.hostNick, players: NET.peers.map(p => p.nick), max: MAXP, scr: SCR, stage: S ? (STAGE_DATA[S.id] || {}).name : '' }; }
function hostConn(c) { c.held = {}; c.pq = [];
  c.on('data', m => { if (!m || typeof m !== 'object') return;
    if (m.t === 'probe') { c.send(hostInfo()); setTimeout(() => { try { c.close(); } catch (e) { } }, 400); return; }
    if (m.t === 'join') { if (NET.peers.length >= MAXP) { c.send({ t: 'full' }); return; } let k = 1; while (NET.peers.some(p => p.pi === k)) k++; const nick = String(m.nick || 'Jogador').replace(/[<>]/g, '').slice(0, 16);
      c.pi = k; NET.peers.push({ pi: k, nick }); NET.conns.push(c); c.send({ t: 'welcome', pi: k, room: NET.room, host: NET.hostNick }); addNetMsg(nick + ' entrou na sala!'); SFX.ok();
      if (NET.sess) { NET.pending = true; if (!netCanSync()) addNetMsg(nick + ' entra quando você voltar ao mapa.'); } return; }
    if (m.t === 'in' && c.pi) { if (m.h) c.held = m.h; if (m.p) c.pq.push(m.p); if (c.pq.length > 30) c.pq.splice(0, c.pq.length - 30); return; }
    if (m.t === 'pong') { NET.ping = performance.now() - m.at; } });
  c.on('close', () => hostDrop(c)); c.on('error', () => hostDrop(c)); }
function hostDrop(c) { if (!c.pi) return; const p = NET.peers.find(q => q.pi === c.pi); if (p) addNetMsg(p.nick + ' saiu.'); NET.peers = NET.peers.filter(q => q.pi !== c.pi); NET.conns = NET.conns.filter(q => q !== c); c.pi = 0; if (NET.sess) netBroadcast({ t: 'peers', peers: NET.peers }); }
function netCanSync() { return ['map', 'select', 'hostLobby'].includes(SCR); }
// início/reinício da partida em rede: todo mundo volta pro mesmo ponto com a mesma semente
function hostStartSession() { const m = { t: 'start', sid: (NET.sid || 0) + 1, seed: (Math.random() * 4294967295) >>> 0, save: JSON.parse(JSON.stringify(SAVE)), peers: NET.peers, scr: 'map', mapCh: MAP_CH, mapSel: MAP_SEL, intro: INTRO_SEEN, build: NET_BUILD };
  for (const c of NET.conns) c.inSess = true; netBroadcast(m); sessStart(m); NET.pending = false; }
// ---------- CLIENT ----------
function netSearch() { netClose(); NET.role = 'search'; NET.rooms = []; NET.scanning = true; NET.status = 'Procurando mundos...'; const p = mkPeer(); if (!p) { NET.status = 'Sem internet / PeerJS não carregou.'; NET.scanning = false; return; } NET.peer = p;
  p.on('error', e => { if (e.type !== 'peer-unavailable') NET.status = 'Erro: ' + (e.type || e); });
  p.on('open', () => { let left = NET_MAX_ROOMS; for (let n = 1; n <= NET_MAX_ROOMS; n++) { const c = p.connect(NET_PREFIX + n, { reliable: true }); let done = false; const fin = () => { if (done) return; done = true; if (--left <= 0) { NET.scanning = false; NET.status = NET.rooms.length ? 'Escolha um mundo' : 'Nenhum mundo aberto agora.'; } };
      c.on('open', () => c.send({ t: 'probe' })); c.on('data', m => { if (m && m.t === 'info') { NET.rooms = NET.rooms.filter(r => r.room !== m.room).concat([m]).sort((a, b) => a.room - b.room); } fin(); }); c.on('error', fin); setTimeout(fin, 4500); } }); }
function netJoin(room) { const p = NET.peer; if (!p) return; NET.role = 'client'; NET.status = 'Entrando na sala ' + room + '...'; const c = p.connect(NET_PREFIX + room, { reliable: true }); NET.conn = c; NET.room = room;
  c.on('open', () => c.send({ t: 'join', nick: ACC.nick, own: typeof ownSummary === 'function' ? ownSummary() : null }));
  c.on('data', m => { if (!m) return;
    if (m.t === 'b') { if (m.s === NET.sid) NET.buf.push(m); return; }
    if (m.t === 'c') { if (m.s === NET.sid) NET.corr[m.k] = m; return; }
    if (m.t === 'x' && NET.test) { (NET.dbg = NET.dbg || []).push(m.d); return; }
    if (m.t === 'welcome') { NET.hostNick = m.host; NET.myPi = m.pi; NET.status = 'Conectado! Esperando o host...'; goScreen('netwait'); return; }
    if (m.t === 'start') { if (m.build !== NET_BUILD) { netClose(); NET.status = 'Versão diferente do host! Recarregue a página (Ctrl+F5).'; goScreen('search'); return; } sessStart(m); return; }
    if (m.t === 'peers') { NET.peers = m.peers; return; }
    if (m.t === 'ping') { try { c.send({ t: 'pong', at: m.at }); } catch (e) { } return; }
    if (m.t === 'full') { NET.status = 'Sala cheia (máx. ' + MAXP + ' jogadores).'; goScreen('search'); } });
  c.on('close', () => { if (NET.role === 'client') { netClose(); NET.status = 'O host fechou a sala.'; goScreen('title'); addNetMsg('O host fechou a sala.'); } }); }
function netClose() { const was = NET.sess; try { if (NET.peer) NET.peer.destroy(); } catch (e) { } NET.peer = null; NET.conn = null; NET.role = null; NET.conns = []; NET.peers = []; NET.room = 0; NET.buf = []; NET.corr = {};
  if (was) sessEnd(); }
// ---------- messages ----------
const NETMSG = []; function addNetMsg(s) { NETMSG.push({ s, t: 4 }); }
function drawNetOverlay(dt) { for (const m of NETMSG) m.t -= dt; while (NETMSG.length && NETMSG[0].t <= 0) NETMSG.shift(); NETMSG.forEach((m, i) => { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(GW / 2 - 120, 30 + i * 14, 240, 12); T(m.s, GW / 2, 32 + i * 14, '#7affa0', 8, 'center'); });
  if (NET.sess) { const lag = NET.role === 'client' ? NET.buf.length : 0; T('ONLINE · SALA ' + NET.room + ' · ' + NET.peers.length + '/' + MAXP + (NET.ping ? ' · ' + Math.round(NET.ping) + 'ms' : '') + (lag > 8 ? ' · atrasado' : '') + (NET.desync ? ' · corrigindo' : ''), GW - 4, GH - 22, NET.desync ? '#ffb05a' : '#7affa0', 8, 'right'); } }
// ---------- screens ----------
Object.assign(SCREENS, {
  hostLobby: { init() { if (NET.role !== 'host') netHost(); AUD.play('menu'); },
    upd(dt) { if (anyP('pback')) { netClose(); goScreen('title'); return; } if (NET.room && anyP('pok')) { SFX.ok(); hostStartSession(); } },
    draw() { const t = SA.t; G.fillStyle = '#0a0f12'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [60, 220, 120], t, 30, 0.15); logo(GW / 2, 30, t); T('HOSTEAR MUNDO', GW / 2, 64, '#7affa0', 16, 'center');
      T(NET.status, GW / 2, 90, '#fff', 8, 'center'); if (NET.room) T('Seus amigos: PROCURAR MUNDO → SALA ' + NET.room, GW / 2, 102, '#ffd23a', 8, 'center');
      const pl = NET.peers.map((p, i) => p.nick + (i ? '' : ' (host)')); box(120, 114, 240, 104, '#10261a'); pl.forEach((s, i) => { T((i + 1) + '. ' + s, 132, 120 + i * 16, i ? '#c8ffd8' : '#ffd23a', 8); drawChar(CHAR_ORDER[i * 3 % CHAR_ORDER.length], 0, 'idle', t + i, 340, 136 + i * 16, -1, 0.25); });
      for (let i = pl.length; i < MAXP; i++) T((i + 1) + '. ...esperando', 132, 120 + i * 16, '#4a6a5a', 8);
      if (NET.room && Math.floor(t * 2) % 2) T('J: COMEÇAR  ·  ESC: FECHAR SALA', GW / 2, 226, '#fff', 8, 'center'); T('Cada um joga na própria tela. Quem entrar depois aparece quando você voltar ao mapa.', GW / 2, 244, '#8aa898', 8, 'center'); } },
  search: { init() { SA.sel = 0; if (NET.role !== 'search') netSearch(); AUD.play('menu'); },
    upd() { const n = NET.rooms.length; if (anyP('pback')) { netClose(); goScreen('title'); return; } if (anyP('pu') && SA.sel > 0) { SA.sel--; SFX.sel(); } if (anyP('pd') && SA.sel < n) { SA.sel++; SFX.sel(); }
      if (anyP('pok')) { if (SA.sel === n) { SFX.ok(); netSearch(); SA.sel = 0; } else if (NET.rooms[SA.sel]) { SFX.ok(); netJoin(NET.rooms[SA.sel].room); } } },
    draw() { const t = SA.t; G.fillStyle = '#0c0a14'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [90, 160, 255], t, 30, 0.15); T('PROCURAR MUNDO', GW / 2, 24, '#7ac8ff', 16, 'center'); T(NET.status + (NET.scanning ? ' ' + '.'.repeat(Math.floor(t * 3) % 4) : ''), GW / 2, 50, '#fff', 8, 'center');
      NET.rooms.forEach((r, i) => { const y = 70 + i * 28, sel = SA.sel === i; box(70, y, 340, 24, sel ? '#1a3a5a' : '#141428'); T((sel ? '▶ ' : '') + 'SALA ' + r.room + ' · host: ' + r.host, 80, y + 4, sel ? '#ffd23a' : '#c8d8ff', 8); T(r.players.length + '/' + (r.max || MAXP) + ' jogadores' + (r.stage ? ' · jogando ' + r.stage : ''), 80, y + 14, '#8a9ac8', 8); });
      const y = 70 + NET.rooms.length * 28, sel = SA.sel === NET.rooms.length; T((sel ? '▶ ' : '  ') + 'PROCURAR DE NOVO', GW / 2, y + 6, sel ? '#ffd23a' : '#aaa', 8, 'center'); T('W/S escolhe · J entra · ESC volta', GW / 2, GH - 14, '#6a6a8a', 8, 'center'); } },
  netwait: { init() { AUD.play('menu'); },
    upd(dt) { if (anyP('pback')) { netClose(); goScreen('title'); } },
    draw() { const t = SA.t; G.fillStyle = '#0a0c14'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [90, 160, 255], t, 30, 0.15); logo(GW / 2, 40, t); T('Conectado à sala de ' + NET.hostNick, GW / 2, GH / 2 - 10, '#fff', 8, 'center'); T('esperando o host começar ou voltar ao mapa' + '.'.repeat(Math.floor(t * 3) % 4), GW / 2, GH / 2 + 6, '#8a8aa8', 8, 'center'); T('ESC: sair', GW / 2, GH - 14, '#6a6a8a', 8, 'center'); } },
});
window.NET_AUTO = null;
// ===== música da fase: toca em loop do começo ao fim, nada interrompe (mini, chefe, especial, loja, vitória) =====
function stageMusicLocked() { return SCR === 'stage' && S && S.SD && S.SD.music && AUD.cur === S.SD.music; }
{ const _p = AUD.play, _s = AUD.stop; AUD.play = function (n) { if (stageMusicLocked() && n !== S.SD.music) return; return _p.call(this, n); }; AUD.stop = function () { if (stageMusicLocked()) return; return _s.call(this); }; }

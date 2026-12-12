// ===== Conta por NICK: save local (por nick) + nuvem opcional (Firebase Realtime Database) =====
// Para salvar na nuvem (o mesmo nick em qualquer PC/celular), preencha CHAPA_CONFIG.cloudUrl em js/config.js
const ACC = { nick: null, key: null, guest: true, cloudT: 0, status: '' };
const ALL_STAGES = ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '3-1', '3-2', '3-3', '1-S', '1-X', '2-S'];
function freshSave() { return { opt: { master: 0.5, music: 0.45, sfx: 0.85, voice: 0.85, av: 2, shake: true, diff: 1 }, cleared: {}, secrets: {}, cards: {}, coins: 0, chains: 0, seenChains: 0, ts: 0 }; }
function nickKey(n) { return n.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_-]/g, '_').slice(0, 20); }
function cloudUrl() { const u = (window.CHAPA_CONFIG && CHAPA_CONFIG.cloudUrl || '').trim(); return /^https:\/\//.test(u) ? u.replace(/\/+$/, '') : ''; }
async function cloudGet(key) { const u = cloudUrl(); if (!u) return null; try { const r = await fetch(u + '/saves/' + key + '.json'); if (!r.ok) return null; return await r.json(); } catch (e) { return null; } }
function cloudPut(key, data) { const u = cloudUrl(); if (!u) return; fetch(u + '/saves/' + key + '.json', { method: 'PUT', body: JSON.stringify(data) }).then(r => { ACC.status = r.ok ? 'salvo na nuvem' : 'erro ao salvar na nuvem'; }).catch(() => { ACC.status = 'sem conexão (salvo no aparelho)'; }); }
function applySave(d) { const F = freshSave(); SAVE = Object.assign(F, d || {}, { opt: Object.assign(F.opt, d && d.opt ? { av: 1 } : {}, (d && d.opt) || {}) }); AUD.vol(); SAVE.cleared = SAVE.cleared || {}; SAVE.secrets = SAVE.secrets || {}; SAVE.cards = SAVE.cards || {}; }
async function loginNick(nick) { ACC.nick = nick.trim().slice(0, 16); ACC.key = nickKey(nick); ACC.guest = false; let loc = null; try { loc = JSON.parse(localStorage.getItem('chapagame:nick:' + ACC.key) || 'null'); } catch (e) { }
  const cl = await cloudGet(ACC.key); const best = [loc, cl].filter(Boolean).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0] || null; applySave(best); ACC.status = best ? (cl && best === cl ? 'save carregado da nuvem' : 'save carregado') : 'save novo criado'; save(); }
function guestLogin() { ACC.nick = 'Convidado' + Math.floor(Math.random() * 900 + 100); ACC.key = null; ACC.guest = true; applySave(null); ACC.status = 'convidado (não salva)'; }
save = function () { if (ACC.guest || !ACC.key) return; SAVE.ts = Date.now(); const s = JSON.stringify(SAVE); try { localStorage.setItem('chapagame:nick:' + ACC.key, s); localStorage.setItem('chapagame:lastnick', ACC.nick); } catch (e) { } clearTimeout(ACC.cloudT); ACC.cloudT = setTimeout(() => cloudPut(ACC.key, JSON.parse(s)), 1200); };
// tela de nick (HTML por cima do canvas)
function accountGate() { return new Promise(res => { const last = (() => { try { return localStorage.getItem('chapagame:lastnick') || ''; } catch (e) { return ''; } })();
  const box = document.createElement('div'); box.id = 'nickUI'; box.innerHTML = '<div class="nk"><h1>CHAPA GAME</h1><p>Digite seu <b>NICK</b> para salvar seu progresso.<br>Use o mesmo nick depois e seu save volta.</p><input id="nkIn" maxlength="16" placeholder="seu nick" autocomplete="off"><button id="nkGo">ENTRAR</button><button id="nkGuest" class="g">JOGAR SEM SALVAR</button><small id="nkInfo"></small></div>';
  document.body.appendChild(box); const inp = box.querySelector('#nkIn'), info = box.querySelector('#nkInfo'); inp.value = last; info.textContent = cloudUrl() ? 'Save na nuvem: ATIVO' : 'Save neste aparelho (nuvem desligada)'; setTimeout(() => inp.focus(), 50);
  const go = async () => { const v = inp.value.trim(); if (v.length < 2) { info.textContent = 'Nick precisa ter pelo menos 2 letras.'; return; } info.textContent = 'Carregando save...'; await loginNick(v); box.remove(); AUD.unlock(); res(); };
  box.querySelector('#nkGo').onclick = go; inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); }); inp.addEventListener('keyup', e => e.stopPropagation());
  box.querySelector('#nkGuest').onclick = () => { guestLogin(); box.remove(); AUD.unlock(); res(); }; }); }
// ---- progressão: tudo começa bloqueado e vai liberando ----
const STAGE_SEQ = ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '3-1', '3-2', '3-3'];
function stageLocked(id) { const i = STAGE_SEQ.indexOf(id); if (i < 0) return false; return i > 0 && !SAVE.cleared[STAGE_SEQ[i - 1]]; }
function chapterLocked(c) { return c > 0 && !SAVE.cleared[CHAPTERS[c - 1].stages[CHAPTERS[c - 1].stages.length - 1]]; }
function charLockReason(cid) { const D = CHARS[cid]; if (!D) return ''; if (D.secret) return SAVE.secrets[cid] ? '' : 'SECRETO'; const st = Object.keys(STAGE_BOSS).find(k => STAGE_BOSS[k] === cid); return st && !SAVE.cleared[st] ? 'VENÇA A FASE ' + st : ''; }

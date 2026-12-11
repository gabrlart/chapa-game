// ===== STORY + STAGE DATA (chapter 1: Pimbadores) =====
const SPEAKERS = {
  CHAPA: { img: 'CHAPA', pitch: 110, col: '#ffd23a' }, 'CIGANO MAN': { img: 'CIGANOMAN', pitch: 170, col: '#3af2d0' }, 'SIMÃO': { img: 'SIMAO RAPIDO', pitch: 240, col: '#7ab8ff' }, 'MR. DELÍCIA': { img: 'MR DELICIA', pitch: 145, col: '#c08aff' },
  MICANCA: { img: 'MICANCA', pitch: 300, col: '#e8a860' }, VINISHOT: { img: 'VINISHOT', pitch: 90, col: '#ff6a4a' }, 'BADALO MAN': { img: 'BADALO MAN', pitch: 120, col: '#b08aff' }, BUOLHO: { img: 'BUOLHO', pitch: 70, col: '#ffc040' },
  JUDAS: { pitch: 330, col: '#ff7a5a' }, DIJONG: { pitch: 200, col: '#e85aa8' }, 'ALL LATE': { pitch: 260, col: '#ffa0a8' }, NARRADOR: { pitch: 130, col: '#e6d0ff' },
};
const STAGE_DATA = {
  '1-1': { name: 'AVENIDA NEON', music: 'stage1', len: 2600, shopX: 1260, enemies: ['bandido', 'arqueiro'],
    intro: [['MICANCA', 'Bem-vindos à Cidade dos Heróis! Missão de hoje: atravessar a avenida, quebrar uns capangas e achar o tal do Vinishot.'], ['CHAPA', 'Vinishot? Nome de quem atira muito e acerta pouco.'], ['MR. DELÍCIA', 'Relaxa, meu bem. Hoje o cardápio é porrada.'], ['CIGANO MAN', 'As cartas dizem que ele vai cair do céu...'], ['SIMÃO', 'Bora rápido que às seis eu tenho mato pra capinar!']],
    waves: [{ x: 260, e: [['bandido', 1], ['bandido', 1], ['bandido', -1]] }, { x: 700, e: [['bandido', 1], ['arqueiro', 1], ['bandido', -1], ['arqueiro', 1]] }, { x: 1600, e: [['bandido', 1], ['bandido', 1], ['arqueiro', 1], ['arqueiro', -1], ['bandido', -1]] },
      { x: 1900, mini: 'judas', say: [['JUDAS', 'EU SOU O JUDAS! NINGUÉM PASSA POR MIM! AAAAAAH!'], ['CHAPA', 'Esse aí vai cansar antes de bater.']] },
      { x: 2200, e: [['bandido', 1], ['arqueiro', 1], ['bandido', -1], ['bandido', 1], ['arqueiro', -1]] }, { x: 2350, boss: 'vini' }],
    boxes: [380, 980, 1450, 2050],
    bossIntro: [['VINISHOT', 'Então vocês são os heróis que dependem do poder pra ganhar, né?'], ['VINISHOT', 'Eu vou derrotar todos vocês, seus miseráveis. E depois irei pra minha missão.']],
    bossOutro: [['VINISHOT', 'Tá... tá bom. Vocês são fortes. Qual é a missão de vocês?'], ['MICANCA', 'Salvar o multiverso. Tem lanche e paga bem.'], ['VINISHOT', '...Tô dentro. Mas a katana vai comigo.']] },
  '1-2': { name: 'AVENIDA EM RUÍNAS', music: 'stage2', len: 2600, shopX: 1260, enemies: ['bandido', 'arqueiro', 'elefante'],
    intro: [['MICANCA', 'Olha a bagunça! O Badalo Man passou por aqui e destruiu a avenida inteira.'], ['VINISHOT', 'Ele não quer largar o posto de herói da cidade.'], ['CHAPA', 'Herói que destrói a cidade? Isso aí é vilão com marketing.'], ['MICANCA', 'Missão: atravessar as ruínas e trazer o Badalo pro time. Cuidado com os Elefantões!']],
    waves: [{ x: 260, e: [['bandido', 1], ['arqueiro', 1], ['bandido', -1]] }, { x: 760, e: [['elefante', 1], ['bandido', -1], ['arqueiro', 1]] }, { x: 1600, e: [['elefante', 1], ['arqueiro', 1], ['arqueiro', -1], ['bandido', 1], ['bandido', -1]] },
      { x: 1900, mini: 'dijong', say: [['DIJONG', 'Contemplem o poder da BERINJELA SAGRADA!'], ['MR. DELÍCIA', 'Isso aí é uma arma ou uma salada?']] },
      { x: 2200, e: [['elefante', 1], ['elefante', -1], ['arqueiro', 1], ['bandido', 1]] }, { x: 2350, boss: 'badalo' }],
    boxes: [420, 1000, 1500, 2080],
    bossIntro: [['BADALO MAN', 'Largar a fama? Vocês tão doidos?!'], ['BADALO MAN', 'Eu sou o herói mais famoso da cidade. Eu tô pegando várias bichinhas aqui!']],
    bossOutro: [['CHAPA', 'Parceiro... no multiverso tem fã de TODO universo.'], ['BADALO MAN', '...De todo universo? Fechou. Os corvos vão junto.']] },
  '1-3': { name: 'BASE SECRETA', music: 'stage3', len: 2600, shopX: 1260, enemies: ['bandido', 'arqueiro', 'elefante', 'agarrador'],
    intro: [['MICANCA', 'Última parada do capítulo: a base secreta. O Buolho tá escondido aqui dentro.'], ['BADALO MAN', 'Ele é pesado demais pra voar, mas bate igual caminhão.'], ['SIMÃO', 'E esse cara de vermelho aí? Tá vindo agarrar a gente!'], ['MICANCA', 'Se te agarrarem, aperta J sem parar! Ou pede pro parceiro bater nele.']],
    waves: [{ x: 260, e: [['bandido', 1], ['agarrador', 1], ['arqueiro', -1]] }, { x: 760, e: [['elefante', 1], ['agarrador', -1], ['arqueiro', 1], ['bandido', 1]] }, { x: 1600, e: [['agarrador', 1], ['agarrador', -1], ['elefante', 1], ['arqueiro', 1]] },
      { x: 1900, mini: 'alllate', npc: 1 },
      { x: 2200, e: [['elefante', 1], ['agarrador', 1], ['arqueiro', -1], ['bandido', 1], ['bandido', -1]] }, { x: 2350, boss: 'buolho' }],
    boxes: [420, 1000, 1500, 2080],
    bossIntro: [['BUOLHO', 'NÃO VOU! Não adianta insistir!'], ['BUOLHO', 'Amanhã tem RODÍZIO DE PIZZA e eu não vou perder por causa de multiverso nenhum!']],
    bossOutro: [['MICANCA', 'Buolho... no multiverso tem rodízio INFINITO.'], ['BUOLHO', '...INFINITO?! Por que ninguém falou isso antes?! BORA!']] },
};
const ALLLATE_TALK = [['ALL LATE', 'All late, all late, all late, all late, all late!'], ['ALL LATE', 'O leite é 15. O queijo é 10. All late!']];
const CH1_END = [['MICANCA', 'Capítulo dos heróis concluído! O time tá ficando forte.'], ['CHAPA', 'E agora, macaco?'], ['MICANCA', 'Agora vocês vão aprender a QUEBRAR AS CORRENTES. Vai precisar no Oeste...']];
const SNACKS = [{ n: 'COXA DE FRANGO', hp: 30, col: '#e8902a', i: 0 }, { n: 'PÃO', hp: 15, col: '#f0c060', i: 1 }, { n: 'BIFE', hp: 40, col: '#c86a2a', i: 2 }, { n: 'COSTELA', hp: 55, col: '#c86a2a', i: 3 }, { n: 'LINGUIÇA', hp: 25, col: '#c86a2a', i: 4 }, { n: 'QUEIJO', hp: 15, col: '#ffe8a0', i: 5 }, { n: 'MELANCIA', hp: 20, col: '#ff5a5a', i: 6 }, { n: 'TORTA', hp: 30, col: '#e8b060', i: 7 }, { n: 'CACHAÇA', hp: 10, sp: 35, col: '#c8e8ff', i: 8 }, { n: 'CERVEJA', hp: 10, sp: 20, col: '#ffd040', i: 9 }, { n: 'PRETZEL', hp: 15, col: '#c88a3a', i: 10 }, { n: 'FRANGO ASSADO', hp: 60, col: '#e8902a', i: 11 }];
const SHOP = [{ n: 'COXINHA', d: '+35 de vida', price: 15, f: p => p.hp = Math.min(p.maxhp, p.hp + 35) }, { n: 'X-TUDO', d: '+70 de vida', price: 30, f: p => p.hp = Math.min(p.maxhp, p.hp + 70) }, { n: 'ESPECIAL CHEIO', d: 'Barra de especial no máximo', price: 40, f: p => p.sp = 100 }, { n: 'SKINS', d: 'Todas liberadas nesta versão de teste', price: 0, f: null }];
const DIFFS = [{ n: 'FÁCIL', dmg: 0.6, cd: 1.45, hp: 0.8 }, { n: 'NORMAL', dmg: 1, cd: 1, hp: 1 }, { n: 'DIFÍCIL', dmg: 1.5, cd: 0.62, hp: 1.3 }];
// attack data per playable: hit time, reach, depth, dmg, heavy, projectile
const KIT = {
  chapa: { atk: [{ proj: 'bullet', t: 0.08, dmg: 6 }, { proj: 'bullet', t: 0.08, dmg: 6 }, { proj: 'bullet', t: 0.24, dmg: 9, dbl: 1 }], strong: { t: 0.3, area: 1, r: 60, dmg: 24, heavy: 1 } },
  cigano: { atk: [{ proj: 'orbA', t: 0.1, dmg: 8 }, { proj: 'orbA', t: 0.1, dmg: 8 }, { proj: 'orbI', t: 0.12, dmg: 12 }], strong: { t: 0.3, bolt: 1, dmg: 26, heavy: 1 } },
  simao: { atk: [{ t: 0.07, reach: 36, dmg: 4 }, { t: 0.08, reach: 36, dmg: 4 }, { t: 0.12, reach: 38, dmg: 6 }], strong: { t: 0.12, tele: 1, dmg: 18, heavy: 1 } },
  delicia: { atk: [{ t: 0.08, reach: 32, dmg: 4 }, { t: 0.08, reach: 32, dmg: 4 }, { t: 0.08, reach: 34, dmg: 5 }], strong: { t: 0.4, pillar: 1, dmg: 24, heavy: 1 } },
  vini: { atk: [{ t: 0.11, reach: 46, dmg: 8, slash: 1 }, { proj: 'bullet', t: 0.06, dmg: 7 }, { t: 0.1, reach: 46, dmg: 9, proj2: 'bullet', slash: 1 }], strong: { t: 0.34, reach: 52, dmg: 26, heavy: 1 } },
  badalo: { atk: [{ t: 0.1, reach: 36, dmg: 6 }, { t: 0.11, reach: 36, dmg: 6 }, { t: 0.17, reach: 38, dmg: 9 }], strong: { t: 0.68, slam: 1, dmg: 26, heavy: 1 } },
  buolho: { atk: [{ t: 0.14, reach: 40, dmg: 10 }, { t: 0.16, reach: 40, dmg: 10 }, { t: 0.24, reach: 42, dmg: 14, heavy: 1 }], strong: { t: 0.42, stomp: 1, dmg: 24, heavy: 1 } },
  micanca: { atk: [{ t: 0.1, reach: 40, dmg: 7 }, { t: 0.1, reach: 40, dmg: 7 }, { t: 0.14, reach: 44, dmg: 10 }], strong: { t: 0.05, bananaShots: 1, dmg: 9 } },
};

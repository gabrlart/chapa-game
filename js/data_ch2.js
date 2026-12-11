// ===== CHAPTER 2 data: Oeste Muito Louco =====
Object.assign(SPEAKERS, { MOSCOU: { img: 'MOSCOW', pitch: 80, col: '#e8a060' }, ABILABA: { img: 'ABILABA', pitch: 100, col: '#d8603a' }, CHACAL: { img: 'CHACAL', pitch: 92, col: '#ff8a2a' }, LELINHO: { img: 'LELINHO', pitch: 170, col: '#5ad8ff' }, 'BILLY THE KID': { pitch: 230, col: '#c0c0d0' }, GUAPO: { pitch: 110, col: '#ff6a4a' }, MULHERES: { pitch: 320, col: '#ff8ad0' } });
Object.assign(SPEAKER_SRC, { MOSCOU: ['c', 'moscou'], ABILABA: ['c', 'abilaba'], CHACAL: ['c', 'chacal'], LELINHO: ['c', 'lelinho'], 'BILLY THE KID': ['e', 'billy'], GUAPO: ['e', 'guapo'] });
const STAGE_BOSS = { '1-1': 'vini', '1-2': 'badalo', '1-3': 'buolho', '2-1': 'moscou', '2-2': 'abilaba', '2-3': 'chacal' };
const CHAPTERS = [{ n: 'CAP.1 PIMBADORES', stages: ['1-1', '1-2', '1-3'] }, { n: 'CAP.2 OESTE MUITO LOUCO', stages: ['2-1', '2-2', '2-3'] }, { n: 'CAP.3 MIGUELENSE', stages: [] }];
MUSIC_FILES.west1 = 'west1'; MUSIC_FILES.west3 = 'west3';
Object.assign(STAGE_DATA, {
  '2-1': { name: 'CIDADE DE POEIRA', music: 'west1', len: 2600, shopX: 1260, enemies: ['xerife', 'carabina'], vendor: ['moscou', 'abilaba'],
    intro: [['MICANCA', 'Bem-vindos ao Velho Oeste! Aqui a gente precisa de atiradores de elite. Gente certa, com a mira certa.'], ['BUOLHO', 'Eu conheço esse Moscou. Ele era um velho cachaceiro do Velho Oeste.'], ['CHAPA', 'Sério... quem vai atrás dele?'], ['MICANCA', 'Cala a boca e bora.']],
    waves: [{ x: 260, e: [['xerife', 1], ['xerife', -1], ['carabina', 1]] }, { x: 700, e: [['xerife', 1], ['carabina', 1], ['xerife', -1], ['carabina', -1]] }, { x: 1600, e: [['xerife', 1], ['xerife', 1], ['carabina', 1], ['carabina', -1], ['xerife', -1]] },
      { x: 1900, mini: 'billy', say: [['BILLY THE KID', 'Ninguém atira mais rápido que o Billy! Saca aí, forasteiro!'], ['VINISHOT', 'Saca você.']] },
      { x: 2200, e: [['xerife', 1], ['carabina', 1], ['xerife', -1], ['carabina', -1], ['xerife', 1]] }, { x: 2350, boss: 'moscou' }],
    bossIntro: [['MOSCOU', 'Ô meninas... vão embora, vão... *hic*'], ['MOSCOU', 'QUEM É QUE TÁ ME ATRAPALHANDO NA MINHA FARRA?!']],
    bossOutro: [['MOSCOU', 'Tá bom, tá bom... cês tem cachaça nesse tal de multiverso?'], ['MICANCA', 'Tem um rio inteiro.'], ['MOSCOU', '...Então bora. Mas eu levo a garrafa.']] },
  '2-2': { name: 'CIDADE EM CHAMAS', music: 'stage2', len: 2600, shopX: 1260, enemies: ['xerife', 'carabina', 'lobisomem'], vendor: ['moscou', 'abilaba'],
    intro: [['MICANCA', 'Próximo atirador: Abilaba.'], ['MOSCOU', 'Eu sei onde ele tá... mas a gente tá brigado.'], ['CHAPA', 'Brigado por quê?'], ['MOSCOU', 'Longa história. Envolve uma cachaça... e uma égua.'], ['MICANCA', 'Não quero saber. Bora!']],
    waves: [{ x: 260, e: [['xerife', 1], ['carabina', 1], ['xerife', -1]] }, { x: 760, e: [['lobisomem', 1], ['xerife', -1], ['carabina', 1]] }, { x: 1600, e: [['lobisomem', 1], ['carabina', 1], ['carabina', -1], ['xerife', 1], ['xerife', -1]] },
      { x: 1900, mini: 'cavaleiro', count: 3, say: [['GUAPO', 'Iiiiiihaaaa! Derrubem esses forasteiros!'], ['CHAPA', 'Derruba o cavalo primeiro que o cowboy cai junto!']] },
      { x: 2200, e: [['lobisomem', 1], ['lobisomem', -1], ['carabina', 1], ['xerife', 1]] }, { x: 2350, boss: 'abilaba' }],
    bossIntro: [['ABILABA', 'Eu não acredito que você veio atrás de mim, Moscou... depois de tudo aquilo.'], ['ABILABA', 'E quem são esse povo?'], ['ABILABA', 'Você é um miserável cachaceiro, filho da miséria mesmo!']],
    bossOutro: [['ABILABA', '...Tá. Eu vou. Mas só porque esse povo apanha bem.'], ['MOSCOU', 'Saudade, irmão.'], ['ABILABA', 'Cala a boca.']] },
  '2-3': { name: 'HACIENDA DO CHACAL', music: 'west3', len: 2600, shopX: 1260, enemies: ['xerife', 'carabina', 'lobisomem', 'dinamiteiro'], vendor: ['moscou', 'abilaba'],
    intro: [['MICANCA', 'Último alvo do Oeste: Chacal, o Chapeador. O maior jamba do Velho Oeste.'], ['CHAPA', 'Maior jamba? Quero ver se é maior que a minha.'], ['ABILABA', 'Cuidado com os loucos da dinamite. Correm pra cima e explodem!']],
    waves: [{ x: 260, e: [['xerife', 1], ['dinamiteiro', 1], ['carabina', -1]] }, { x: 760, e: [['lobisomem', 1], ['dinamiteiro', -1], ['carabina', 1], ['xerife', 1]] }, { x: 1600, e: [['dinamiteiro', 1], ['dinamiteiro', -1], ['lobisomem', 1], ['carabina', 1]] },
      { x: 1900, mini: ['guapo', 'bobines', 'lapude'], say: [['GUAPO', '¡Somos Guapo, Bobinês y Lapude! ¡Nadie pasa a la hacienda!']] },
      { x: 2200, e: [['lobisomem', 1], ['dinamiteiro', 1], ['carabina', -1], ['xerife', 1], ['xerife', -1]] }, { x: 2350, boss: 'chacal' }],
    bossIntro: [['CHACAL', '¡Ya era hora de que llegaran aquí!'], ['CHACAL', 'Sabía que este momento llegaría...'], ['CHACAL', '...pero no dejaré que mi imperio de Jamba raíz caiga por culpa de ustedes.']],
    bossOutro: [['CHACAL', 'Hmm... ¿competencia con el Chapa? No... ¡socios!'], ['CHAPA', 'Sócios. Fechou.'], ['MICANCA', 'Oeste dominado! Próxima parada: o mundo do Chapa. Miguelense!']] },
});
Object.assign(KIT, {
  moscou: { atk: [{ proj: 'bullet', t: 0.07, dmg: 8 }, { proj: 'bullet', t: 0.07, dmg: 8 }, { proj: 'bullet', t: 0.1, dmg: 9 }], strong: { t: 0.3, sand: 1, dmg: 24, heavy: 1 } },
  abilaba: { atk: [{ proj: 'bullet', t: 0.06, dmg: 6 }, { proj: 'bullet', t: 0.06, dmg: 6, back: 1 }, { proj: 'bullet', t: 0.08, dmg: 7, dbl: 1 }], strong: { t: 0.16, shotgun: 1, dmg: 26, heavy: 1 } },
  chacal: { atk: [{ proj: 'bullet', t: 0.06, dmg: 6 }, { proj: 'bullet', t: 0.06, dmg: 6, back: 1 }, { proj: 'bullet', t: 0.08, dmg: 6, dbl: 1 }], strong: { t: 0.08, rapid: 1, dmg: 6, heavy: 1 } },
  lelinho: { atk: [{ t: 0.12, reach: 44, dmg: 8, slash: 1 }, { t: 0.12, reach: 44, dmg: 8, slash: 1 }, { t: 0.16, reach: 46, dmg: 11, slash: 1 }], strong: { t: 0.28, stomp: 1, dmg: 24, heavy: 1 } },
});
const ITEM_DEF = { banana: { n: 'BANANA DO ESTOPOR', col: '#5ac8ff' }, shield: { n: 'ESCUDO', col: '#ffd040' }, dinamite: { n: 'DINAMITE', col: '#ff4a3a' }, trabuco: { n: 'TRABUCO', col: '#c89a5a' }, chain: { n: 'CORRENTES', col: '#ffd040' }, bazuca: { n: 'BAZUCA', col: '#7aff6a' } };
const CH2_END = [['MICANCA', 'Capítulo do Oeste concluído! Moscou, Abilaba e Chacal no time.'], ['MOSCOU', 'E a cachaça?'], ['MICANCA', 'Depois, Moscou. Depois.']];

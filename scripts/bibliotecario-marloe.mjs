/* Casa do bibliotecário. Frente em z+. Corpo: x 3 a 9, z 3 a 11, cumeeira em x = 6. Torre 3 x 3 no canto direito dos fundos: x 9 a 11, z 3 a 5. */
import { beiralTorre, novoModelo, pontaTorre, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 19, id: 'bibliotecario-marloe', title: 'Casa do bibliotecário', summary: 'Casa de dois andares com biblioteca no sótão, telhado muito íngreme e uma torre alta no canto.', source: { url: 'https://www.youtube.com/watch?v=fmGGuMZjPhI', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', BR = 'bricks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;

step('Pilares', 'Marque um contorno de 13 por 15 e deixe 3 blocos de folga em volta. A casa tem 7 de frente por 9 de fundo: suba os 4 cantos com troncos de abeto descascado de 7 blocos. No meio de cada lateral, ponha mais um pilar de 3.');
for (const x of [3, 9]) { for (const z of [3, 11]) fill(x, 1, z, x, 7, z, SL); fill(x, 1, 7, x, 3, 7, SL); }

step('Vigas', 'Na altura 4, ligue todos os pilares com troncos deitados. Eles marcam o piso do segundo andar.');
for (const z of [3, 11]) fill(4, 4, z, 8, 4, z, SL + '[axis=x]'); for (const x of [3, 9]) fill(x, 4, 4, x, 4, 10, SL + '[axis=z]');

step('Térreo de tijolos', 'Feche o térreo com tijolos, 3 de altura. Na frente, a porta fica à esquerda e uma janela de 2 à direita. Nas laterais e nos fundos, abra janelas de 1 bloco na altura 2.');
for (const z of [3, 11]) fill(4, 1, z, 8, 3, z, BR); for (const x of [3, 9]) for (const [a, b] of [[4, 6], [8, 10]]) fill(x, 1, a, x, 3, b, BR); set(5, 1, 11, 'spruce_door[facing=north]'); fill(7, 2, 11, 8, 2, 11, V); for (const z of [5, 9]) set(3, 2, z, V); set(9, 2, 9, V); for (const x of [5, 7]) set(x, 2, 3, V);

step('Segundo andar', 'Suba as paredes com terracota branca, da altura 5 à 7. Na esquerda, 2 pilares a mais emolduram uma janela larga. Na frente, abra uma janela deitada com 3 de largura. Atrás, 2 janelas de 1 bloco.');
for (const z of [3, 11]) fill(4, 5, z, 8, 7, z, W); for (const x of [3, 9]) fill(x, 5, 4, x, 7, 10, W); for (const z of [5, 9]) fill(3, 5, z, 3, 9, z, SL); fill(3, 6, 6, 3, 7, 8, V); fill(5, 6, 11, 7, 6, 11, V); for (const x of [5, 7]) set(x, 6, 3, V); fill(9, 6, 8, 9, 7, 8, V);

step('Telhado', 'O telhado começa na altura 8, 1 bloco para fora das paredes, e sobe 2 blocos por fileira até quase o alto. Do lado esquerdo, um segundo telhado cruza com ele e cobre a janela larga. As beiradas e as pontas são de abeto; o miolo, de carvalho.');
const teto = telhados(set, [{ eixo: 'z', c: 6, alt: [15, 14, 12, 10, 8], de: 2, ate: 12, mat: (a, d) => (!d || d === 4 || a < 4 || a > 10 ? 'spruce' : 'oak') }, { eixo: 'x', c: 7, alt: [14, 14, 12, 10], de: 2, ate: 5, mat: () => 'spruce' }]);

for (const x of [3, 9]) fill(x, 8, 4, x, 8, 10, SP);

step('Cumeeira', 'Em cima da cumeeira, alterne lajes de abeto. Nas pontas, faça ela avançar 1 bloco e subir com uma escada de cabeça para baixo.');
for (const [z, f] of [[13, 'north'], [1, 'south']]) { set(6, 15, z, S(f, true)); set(6, 16, z, 'spruce_slab'); } set(1, 14, 7, S('east', true)); set(1, 15, 7, 'spruce_slab'); 

step('Empena da frente', 'Na frente e atrás, feche o triângulo com terracota. No centro, suba 2 troncos com uma janela de 3 de altura entre eles, uma viga em cima e mais um vidro perto da ponta.');
for (const z of [3, 11]) { for (let x = 3; x <= 9; x++) for (let y = 8; y < teto(x, z); y++) set(x, y, z, W); for (const x of [5, 7]) fill(x, 8, z, x, 11, z, SL); fill(6, 9, z, 6, 11, z, V); fill(5, 12, z, 7, 12, z, SP); set(6, 13, z, V); } for (const x of [5, 6, 7]) set(x, 8, 12, S('north', true));

step('Empena da esquerda', 'No telhado menor, feche o vão com tábuas de carvalho entre os 2 pilares e deixe uma abertura com alçapões de carvalho no meio.');
for (let z = 5; z <= 9; z++) for (let y = 8; y < teto(3, z); y++) set(3, y, z, z === 5 || z === 9 ? SL : 'oak_planks'); fill(3, 9, 7, 3, 10, 7, T('west', 'oak')); for (const z of [4, 10]) for (const y of [5, 7]) set(2, y, z, 'spruce_button[facing=west]');

step('Torre', 'No canto direito dos fundos, suba 4 troncos com 14 de altura, com 1 bloco entre eles: um deles encosta no pilar da casa. Feche os vãos com tijolos de pedra embaixo e terracota em cima. Ponha vigas nas alturas 4 e 8 e alçapões como janelas.');
for (const x of [9, 11]) for (const z of [3, 5]) fill(x, 1, z, x, 14, z, SL); fill(10, 1, 4, 10, 14, 4, 'air');
for (const [x, z, f] of [[10, 5, 'south'], [10, 3, 'north'], [11, 4, 'east'], [9, 4, 'west']]) { fill(x, 1, z, x, 3, z, 'stone_bricks'); fill(x, 5, z, x, 14, z, W); set(x, 4, z, SP); set(x, 8, z, SP); if (f !== 'west') { fill(x, 11, z, x, 12, z, T(f)); set(x, 2, z, T(f, 'oak')); } } fill(9, 1, 4, 9, 2, 4, 'air'); fill(9, 5, 4, 9, 6, 4, 'air');
for (const [x, z, f] of [[10, 6, 'south'], [12, 4, 'east'], [10, 2, 'north']]) for (const y of [10, 13]) set(x, y, z, `oak_button[facing=${f}]`);

step('Base do telhado da torre', 'Na altura 15, contorne a torre com escadas de abeto de cabeça para baixo. Em cima, faça uma volta de 5 por 5 de escadas de carvalho, com abeto no meio de cada lado.');
beiralTorre(set, 10, 15, 4);
step('Ponta da torre', 'Afine aos poucos: mais uma volta, 3 camadas de 3 por 3, uma cruz de escadas e uma coluna com alçapões em volta. Termine com um muro de tijolos e uma cerca, na altura 24.');
pontaTorre(set, 10, 15, 4);

step('Sacada de flores', 'Na frente, embaixo da janela do segundo andar, apoie uma jardineira de 5 blocos com alçapões de abeto e escadas de carvalho nas pontas. Cubra com lajes de carvalho em duas alturas, seguras por cercas.');
for (const [x, b] of [[5, 'oxeye_daisy'], [6, 'poppy'], [7, 'dandelion']]) { set(x, 5, 12, 'moss_block'); set(x, 6, 12, b); set(x, 5, 13, T('south')); } for (const [x, f] of [[4, 'east'], [8, 'west']]) { set(x, 5, 12, O(f, true)); set(x, 6, 12, 'oak_fence'); set(x, 7, 12, 'oak_slab'); } for (const x of [5, 6, 7]) set(x, 7, 12, 'oak_slab[type=top]'); for (const x of [4, 6, 8]) set(x, 4, 12, 'spruce_button[facing=south]');

step('Porta', 'Ao lado da porta, ponha uma mesinha de andaime com um vaso, um banco de carvalho com encosto de alçapões e, do outro lado, uma cerca com lanterna.');
set(4, 1, 12, 'oak_fence'); set(4, 2, 12, 'lantern'); set(7, 1, 12, 'scaffolding'); set(7, 2, 12, 'potted_blue_orchid'); set(8, 1, 12, O('north')); fill(9, 1, 12, 9, 2, 12, T('south')); 

step('Laterais e fundos', 'Embaixo de cada janela do térreo, faça um banco de escadas de carvalho com um vaso no meio, cercas dos lados e lajes em cima. Nos fundos, repita também no segundo andar.');
for (const c of [5, 9]) { for (const z of [c - 1, c, c + 1]) { set(2, 1, z, O('east', true)); set(2, 3, z, 'oak_slab[type=top]'); } for (const z of [c - 1, c + 1]) set(2, 2, z, 'spruce_fence'); set(2, 2, c, c === 5 ? 'potted_dandelion' : 'potted_fern'); }
for (const y of [1, 5]) { for (let x = 4; x <= 8; x++) { set(x, y, 2, O('south', true)); set(x, y + 2, 2, x % 2 ? 'oak_slab[type=top]' : 'oak_slab'); } for (const x of [4, 6, 8]) set(x, y + 1, 2, 'spruce_fence'); set(5, y + 1, 2, 'potted_fern'); } set(10, 1, 9, 'moss_block'); set(10, 2, 9, 'lily_of_the_valley'); set(11, 1, 9, T('east')); set(10, 1, 8, T('north')); set(10, 1, 10, T('south'));

step('Térreo por dentro', 'Faça o piso de tábuas de abeto. Encoste a escada na parede dos fundos. Perto da entrada ficam a bancada, a fornalha, um baú e um suporte de armadura. A torre leva uma escada de mão até o alto.');
fill(4, 0, 4, 8, 0, 10, SP); fill(4, 4, 4, 8, 4, 10, 'oak_planks'); fill(4, 4, 4, 6, 4, 4, 'air'); [[7, 1], [6, 2], [5, 3], [4, 4]].forEach(([x, y]) => { set(x, y, 4, S('west')); if (y > 1) set(x, y - 1, 4, SP); }); set(8, 1, 10, 'crafting_table'); set(8, 1, 9, 'furnace[facing=west]'); set(8, 1, 8, 'chest[facing=west]'); set(4, 1, 8, 'armor_stand'); set(4, 1, 9, 'barrel'); set(6, 3, 8, 'lantern[hanging=true]'); fill(10, 1, 4, 10, 14, 4, 'ladder[facing=west]');

step('Quarto de leitura', 'No segundo andar, ponha a cama vermelha perto da janela da esquerda. Embaixo da janela da frente, faça uma mesa comprida de escadas de abeto com um atril, lanternas e estantes dos lados. Uma escada de mão sobe ao sótão.');
set(4, 5, 7, 'red_bed[facing=north]'); for (const x of [5, 6, 7]) set(x, 5, 10, S('south', true)); set(6, 5, 9, 'lectern[facing=south]'); set(5, 6, 10, 'lantern'); for (const x of [4, 8]) fill(x, 5, 10, x, 6, 10, 'bookshelf'); fill(8, 5, 9, 8, 6, 9, 'bookshelf'); fill(8, 5, 6, 8, 8, 6, 'ladder[facing=west]');

step('Biblioteca do sótão', 'Na altura 8, faça o piso do sótão. Forre as duas laterais com estantes de livros, 2 de altura, e ponha a mesa de encantamentos no fundo. Pendure lanternas na cumeeira.');
fill(4, 8, 4, 7, 8, 10, 'oak_planks'); fill(8, 8, 7, 8, 8, 10, 'oak_planks'); fill(8, 8, 4, 8, 8, 5, 'oak_planks'); for (const z of [4, 5, 9, 10]) fill(4, 9, z, 4, 9, z, 'bookshelf'); for (const z of [7, 8, 9, 10]) set(8, 9, z, 'bookshelf'); for (const x of [5, 7]) set(x, 9, 4, 'bookshelf'); set(5, 10, 4, 'bookshelf'); set(6, 9, 5, 'enchanting_table'); for (const z of [6, 9]) set(6, 14, z, 'lantern[hanging=true]');
salvar();

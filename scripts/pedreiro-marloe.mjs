/* Casa do pedreiro. Frente em z+. Corpo: x 2 a 8, z 2 a 8, cumeeira no eixo x (z = 5). Pátio de pedra coberto: x 9 a 15, z 1 a 9. */
import { lajes, mistura, novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 17, id: 'pedreiro-marloe', title: 'Casa do pedreiro', summary: 'Casa alta com térreo de pedra, telhado íngreme e um pátio coberto de lajes para cortar pedra.', source: { url: 'https://www.youtube.com/watch?v=SwPbTfGCmeY', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;
const pedra = (x, y, z) => mistura(x, y, z, 'stone_bricks', 'stone_bricks', 'cobblestone', 'andesite');

step('Estrutura', 'Marque um contorno de 17 por 11. A 2 blocos da borda, à esquerda, suba 4 pilares de tronco de abeto descascado com 7 de altura, nos cantos de um quadrado de 7 por 7. Na altura 4, ligue os pilares com troncos deitados.');
for (const x of [2, 8]) for (const z of [2, 8]) fill(x, 1, z, x, 7, z, SL); for (const z of [2, 8]) fill(3, 4, z, 7, 4, z, SL + '[axis=x]'); for (const x of [2, 8]) fill(x, 4, 3, x, 4, 7, SL + '[axis=z]');

step('Térreo', 'Feche o térreo com 3 blocos de altura, misturando tijolos de pedra, pedregulho e andesito. Na frente ficam a porta e uma janela pequena. Do lado direito, deixe uma passagem de 2 de largura para o pátio.');
for (let y = 1; y <= 3; y++) for (let i = 3; i <= 7; i++) for (const [x, z] of [[i, 2], [i, 8], [2, i], [8, i]]) set(x, y, z, pedra(x, y, z)); set(4, 1, 8, 'spruce_door[facing=north]'); set(6, 2, 8, 'oak_trapdoor[facing=south,open=true]'); fill(8, 1, 5, 8, 2, 6, 'air'); for (const z of [4, 6]) set(2, 2, z, V); fill(4, 2, 2, 6, 2, 2, V);

step('Andar de cima', 'Faça o piso de tábuas de abeto na altura 4. Feche as paredes com terracota branca, da altura 5 à 7. Na frente, 2 janelas; no lado esquerdo e nos fundos, 2 janelas de 2 de altura; no lado direito, uma janela deitada com 3 de largura.');
fill(3, 4, 3, 7, 4, 7, SP); for (const z of [2, 8]) fill(3, 5, z, 7, 7, z, W); for (const x of [2, 8]) fill(x, 5, 3, x, 7, 7, W); fill(4, 5, 8, 4, 7, 8, V); fill(7, 6, 8, 7, 7, 8, 'spruce_fence'); for (const z of [4, 6]) fill(2, 5, z, 2, 6, z, V); for (const x of [4, 6]) fill(x, 6, 2, x, 7, 2, V); fill(8, 6, 4, 8, 6, 6, V);

step('Telhado', 'O telhado começa na altura 8, 1 bloco para fora das paredes. Ele é íngreme: sobe 2 blocos por fileira nas duas primeiras e 1 nas últimas. Nas laterais e na primeira fileira use abeto; no miolo, carvalho.');
const teto = telhados(set, [{ eixo: 'x', c: 5, alt: [14, 13, 12, 10, 8], de: 1, ate: 9, laje: false, mat: (a, d) => (!d || d === 4 || a < 3 || a > 7 ? 'spruce' : 'oak') }]);

step('Cumeeira', 'Em cima da cumeeira, alterne lajes de abeto. Nas duas pontas, suba um bloco com uma laje em cima.');
for (const x of [3, 5, 7]) set(x, 15, 5, 'spruce_slab'); for (const x of [1, 9]) { set(x, 15, 5, SP); set(x, 16, 5, 'spruce_slab'); }

step('Empenas', 'Nas duas laterais, na altura 8, atravesse um tronco deitado e prenda 3 botões de carvalho nele. Acima, feche o triângulo com tábuas de carvalho e deixe uma janelinha no centro.');
for (const [x, f, o] of [[2, 'west', -1], [8, 'east', 1]]) { for (let z = 3; z <= 7; z++) for (let y = 9; y < teto(x, z); y++) set(x, y, z, 'oak_planks'); fill(x, 8, 2, x, 8, 8, SL + '[axis=z]'); for (const z of [3, 5, 7]) set(x + o, 8, z, `oak_button[facing=${f}]`); set(x, 10, 5, V); }

step('Janela do telhado', 'Na frente, abra o telhado e encaixe uma janela com molduras de abeto: 3 de largura por 3 de altura, com o vidro no centro. Cubra com escadas e uma laje de abeto.');
for (const x of [3, 5]) fill(x, 9, 9, x, 10, 9, SL); set(4, 9, 9, SP); set(4, 10, 9, V); fill(4, 9, 8, 4, 11, 8, 'air'); set(3, 11, 9, S('east')); set(5, 11, 9, S('west')); set(4, 11, 9, SP); for (const x of [3, 4, 5]) set(x, 11, 8, SP); set(4, 12, 9, 'spruce_slab');

step('Sacada', 'Na frente, suba 2 colunas: muro de tijolos embaixo, 2 cercas de carvalho e outro muro em cima. Elas seguram a sacada, uma caixa de lajes com alçapões de abeto em volta. Ao lado da janela de cima, prenda escadas de mão como venezianas.');
for (const x of [3, 5]) { set(x, 1, 9, 'brick_wall'); fill(x, 2, 9, x, 3, 9, 'oak_fence'); set(x, 4, 9, 'brick_wall'); } for (const x of [2, 3, 4, 5]) { set(x, 5, 9, 'spruce_slab'); set(x, 5, 10, T('south')); } set(6, 5, 9, T('east')); for (const x of [3, 5]) fill(x, 6, 9, x, 7, 9, 'ladder[facing=south]');

step('Janelas enfeitadas', 'Embaixo da janela da direita, ponha uma escada de carvalho de cabeça para baixo com um vaso e, em cima, um alçapão de carvalho. No lado direito, faça uma floreira de carvalho com 3 vasos. No esquerdo, cubra as janelas com lajes e apoie cercas.');
set(7, 5, 9, O('north', true)); set(7, 6, 9, 'potted_blue_orchid'); set(7, 8, 10, 'oak_trapdoor[facing=south]'); for (const z of [3, 4, 5, 6, 7]) set(9, 5, z, O('west', true)); for (const [z, b] of [[4, 'red_tulip'], [5, 'fern'], [6, 'orange_tulip']]) set(9, 6, z, 'potted_' + b);
for (const z of [3, 7]) { set(1, 5, z, 'oak_slab[type=top]'); fill(1, 6, z, 1, 7, z, 'oak_fence'); } for (const z of [2, 8]) set(1, 7, z, 'oak_slab'); for (const [z, b] of [[4, 'allium'], [5, 'fern'], [6, 'cornflower']]) { set(1, 1, z, 'moss_block'); set(1, 2, z, b); set(0, 1, z, T('west')); }

step('Pilares do pátio', 'À direita da casa, suba 5 pilares de tronco de abeto descascado com 3 de altura: 2 na frente, 1 no meio da lateral e 2 nos fundos. Eles ficam a 3 blocos um do outro.');
for (const [x, z] of [[11, 8], [14, 8], [14, 5], [11, 2], [14, 2]]) fill(x, 1, z, x, 3, z, SL);

step('Cobertura do pátio', 'Cubra o pátio com lajes de tijolos de pedra, pedregulho e andesito. Comece pela volta de fora e suba meio bloco a cada volta para dentro. Embaixo da beirada, ponha alçapões de abeto deitados, como acabamento.');
const anel = (x, z) => Math.min(15 - x, z - 1, 9 - z); lajes(set, 9, 1, 15, 9, (x, z) => (x === 15 && (z === 1 || z === 9) ? null : 7 + Math.min(anel(x, z), 3)), (x, z) => mistura(x, 2, z, 'stone_brick', 'stone_brick', 'cobblestone', 'andesite')); for (let x = 9; x <= 15; x++) for (let z = 1; z <= 9; z++) if (!anel(x, z) && !(x === 15 && (z === 1 || z === 9))) set(x, 3, z, 'spruce_trapdoor[facing=north,half=top]');

step('Muretas de pedra', 'Entre os pilares, empilhe muretas irregulares de pedra com 1 ou 2 blocos, usando escadas e lajes nas pontas. Deixe a entrada aberta na frente, perto da casa.');
for (const [x, z, b] of [[9, 9, 'stone_brick_slab'], [10, 9, 'cobblestone_slab'], [9, 8, 'cobblestone_stairs[facing=north]'], [10, 8, 'stone_bricks'], [13, 9, 'stone_brick_slab'], [14, 9, 'stone_brick_stairs[facing=north]'], [13, 8, 'andesite'], [15, 8, 'stone_brick_stairs[facing=west]'], [15, 7, 'cobblestone_slab'], [14, 7, 'stone_bricks'], [14, 6, 'cobblestone'], [15, 5, 'stone_brick_slab'], [14, 4, 'andesite'], [14, 3, 'stone_bricks'], [15, 3, 'cobblestone_stairs[facing=west]'], [15, 2, 'stone_brick_slab'], [13, 2, 'cobblestone'], [12, 2, 'stone_bricks'], [12, 1, 'stone_brick_slab'], [10, 2, 'stone_bricks'], [9, 2, 'cobblestone'], [10, 1, 'cobblestone_slab']]) set(x, 1, z, b); set(13, 2, 8, 'stone_brick_stairs[facing=east]'); set(14, 2, 7, 'andesite_slab'); set(14, 2, 3, 'stone_brick_slab'); set(9, 2, 2, 'stone_brick_slab');

step('Oficina do pátio', 'Faça o piso com pedra misturada. No fundo, separe o monte de pedra bruta com uma fileira de alçapões de abeto. Perto da casa, ponha o cortador de pedra, o rebolo e um baú.');
for (let x = 9; x <= 13; x++) for (let z = 3; z <= 7; z++) set(x, 0, z, pedra(x, 0, z)); for (let z = 3; z <= 7; z++) set(12, 1, z, T('west')); for (const [x, y, z, b] of [[13, 1, 3, 'andesite'], [13, 1, 4, 'stone'], [13, 2, 3, 'stone'], [13, 1, 5, 'andesite_stairs[facing=north]'], [13, 1, 6, 'stone'], [13, 1, 7, 'andesite'], [13, 2, 7, 'andesite_slab']]) set(x, y, z, b); set(9, 1, 3, 'stonecutter[facing=east]'); set(10, 1, 3, 'grindstone[facing=south]'); set(9, 1, 4, 'chest[facing=east]'); set(11, 4, 5, 'lantern[hanging=true]');

step('Térreo por dentro', 'O piso é de pedra. Encoste a bancada de trabalho entre lajes de carvalho na parede da frente. A escada de abeto sobe pela parede dos fundos e passa por um vão no piso de cima.');
for (let x = 3; x <= 7; x++) for (let z = 3; z <= 7; z++) set(x, 0, z, pedra(x, 0, z)); set(6, 1, 7, 'crafting_table'); set(7, 1, 7, 'barrel'); set(7, 2, 7, 'lantern'); set(5, 1, 7, 'oak_slab[type=top]'); fill(3, 4, 3, 5, 4, 3, 'air'); [[6, 1], [5, 2], [4, 3], [3, 4]].forEach(([x, y]) => { set(x, y, 3, S('west')); if (y > 1) set(x, y - 1, 3, SP); }); set(3, 1, 6, 'barrel'); set(3, 1, 7, 'barrel');

step('Quarto e sótão', 'Em cima, ponha a cama ciano no canto, com lajes de pedra em volta, e um baú. O telhado alto deixa espaço para um sótão: faça um piso de lajes de carvalho na altura 8, aberto no centro.');
set(6, 5, 7, 'cyan_bed[facing=east]'); set(5, 5, 7, 'barrel'); set(7, 5, 5, 'chest[facing=west]'); set(7, 5, 6, 'andesite_slab'); set(3, 5, 7, 'barrel'); set(3, 6, 7, 'potted_fern'); for (const z of [3, 7]) fill(3, 8, z, 7, 8, z, 'oak_slab[type=top]'); fill(3, 8, 4, 3, 8, 6, 'oak_slab[type=top]'); fill(7, 8, 4, 7, 8, 6, 'oak_slab[type=top]'); fill(5, 10, 5, 5, 13, 5, 'spruce_fence'); set(5, 9, 5, 'lantern[hanging=true]');
salvar();

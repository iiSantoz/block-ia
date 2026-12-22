/* Casa do pescador. Frente em z+. Corpo: x 1 a 11, z 5 a 9. Entrada saliente: x 3 a 6, z 10 e 11. Píer nos fundos: z 1 a 4. */
import { mistura, novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 11, id: 'pescador-marloe', title: 'Casa do pescador', summary: 'Casa térrea e comprida, com telhado baixo, entrada saliente e um píer sobre a água nos fundos.', source: { url: 'https://www.youtube.com/watch?v=iJPcZ-4RWpM', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;

step('Tanque de água', 'Marque um contorno de 13 por 13. Na parte dos fundos, 1 bloco para dentro, cave um tanque de 11 por 4, ponha terra grossa no fundo e encha de água. Se for construir na beira de um rio, use a água que já existe.');
fill(1, -1, 1, 11, -1, 4, 'coarse_dirt'); fill(1, 0, 1, 11, 0, 4, 'water');

step('Pilares', 'Logo depois da água, suba os 4 cantos da casa com troncos de abeto descascado de 4 blocos: 11 de comprimento por 5 de fundo. Na frente, ponha mais 2 pilares, com 2 blocos entre eles. A 2 blocos desses, para fora, suba outros 2 com 3 de altura: é a entrada.');
for (const [x, z] of [[1, 5], [11, 5], [1, 9], [11, 9], [3, 9], [6, 9]]) fill(x, 1, z, x, 4, z, SL); for (const x of [3, 6]) fill(x, 1, 11, x, 3, 11, SL);

step('Paredes', 'Feche os lados e os fundos com terracota branca, 4 de altura. Deixe a porta dos fundos, uma janela ao lado dela e uma janela no meio de cada ponta. Na frente, à direita, abra uma janela de 2 por 2. À esquerda, o vão estreito leva tábuas de abeto e um vidro.');
fill(2, 1, 5, 10, 4, 5, W); fill(7, 1, 9, 10, 4, 9, W); for (const x of [1, 11]) { fill(x, 1, 6, x, 4, 8, W); fill(x, 2, 7, x, 3, 7, V); } set(9, 1, 5, 'spruce_door[facing=south]'); fill(5, 2, 5, 6, 3, 5, V); fill(8, 2, 9, 9, 3, 9, V); fill(2, 1, 9, 2, 4, 9, SP); set(2, 2, 9, V);

step('Entrada', 'Entre os pilares da entrada, ponha uma porta dupla de abeto com uma viga em cima. Feche os dois lados com tábuas de abeto e um vidro. Cubra com lajes de abeto na altura 4 e uma fileira de lajes de carvalho por cima, encostada no telhado.');
set(4, 1, 11, 'spruce_door[facing=north,hinge=left]'); set(5, 1, 11, 'spruce_door[facing=north,hinge=right]'); for (const x of [4, 5]) set(x, 3, 11, SP); for (const x of [3, 6]) { fill(x, 1, 10, x, 3, 10, SP); set(x, 2, 10, V); } fill(3, 4, 10, 6, 4, 11, SP); for (let x = 2; x <= 7; x++) set(x, 4, 12, 'spruce_slab'); for (const x of [2, 7]) set(x, 4, 11, 'spruce_slab'); fill(4, 4, 9, 5, 4, 9, SP);

step('Telhado', 'O telhado é baixo. Comece com escadas de abeto na altura 4, 1 bloco para fora das paredes. Suba uma fileira na altura 5 e feche o topo com 3 fileiras de lajes na altura 6. As duas últimas colunas de cada ponta são de abeto e o miolo é de carvalho.');
for (let x = 0; x <= 12; x++) { const m = x < 2 || x > 10 ? 'spruce' : 'oak'; set(x, 4, 4, S('south')); if (x < 3 || x > 6) set(x, 4, 10, S('north')); set(x, 5, 5, m + '_stairs[facing=south]'); set(x, 5, 9, m + '_stairs[facing=north]'); for (const z of [6, 7, 8]) set(x, 6, z, m + '_slab'); } for (let x = 3; x <= 6; x++) set(x, 5, 10, 'oak_slab'); for (const x of [0, 12]) for (const z of [5, 9]) set(x, 4, z, S(z === 5 ? 'south' : 'north', true));

step('Pontas do telhado', 'Nas duas pontas, feche a empena com tábuas de abeto e, 1 bloco para fora, prenda escadas de cabeça para baixo e uma viga. Embaixo da beirada da frente, pendure alçapões de carvalho como pontas de viga.');
for (const x of [1, 11]) fill(x, 5, 6, x, 5, 8, SP); for (const x of [0, 12]) { set(x, 5, 6, S('north', true)); set(x, 5, 8, S('south', true)); fill(x, 4, 6, x, 4, 8, 'spruce_slab'); } for (const x of [8, 10, 12]) set(x, 3, 10, T('south', 'oak'));

step('Chaminé', 'Na metade de trás, ponha uma fornalha no chão e suba uma coluna de tijolos até a altura 6, passando pelo telhado. Em cima vai uma fogueira com 4 alçapões de abeto em volta.');
set(7, 1, 6, 'furnace[facing=south]'); fill(7, 2, 6, 7, 6, 6, 'bricks'); set(7, 7, 6, 'campfire'); for (const [x, z, f] of [[7, 5, 'north'], [7, 7, 'south'], [6, 6, 'west'], [8, 6, 'east']]) set(x, 7, z, T(f));

step('Píer', 'Cubra a água com lajes e alçapões de abeto misturados, no nível do chão. Na beirada, ponha 4 toras de abeto com uma laje em cima e ligue com cercas de carvalho. Deixe o meio aberto para pescar.');
for (let x = 1; x <= 11; x++) for (let z = 1; z <= 4; z++) set(x, 0, z, mistura(x, 0, z, 'spruce_slab[type=top]', 'spruce_trapdoor[facing=north,half=top]', 'spruce_trapdoor[facing=east,half=top]')); fill(5, 0, 1, 7, 0, 1, 'water');
for (const x of [1, 4, 8, 11]) { set(x, 1, 1, 'spruce_log'); set(x, 2, 1, 'spruce_slab'); } for (const x of [2, 3, 9, 10]) set(x, 1, 1, 'oak_fence'); for (const x of [1, 11]) for (const z of [2, 3, 4]) set(x, 1, z, 'oak_fence');

step('Porta do píer', 'Dos dois lados da porta dos fundos, ponha um muro de tijolos com uma cerca e cubra com lajes de abeto. Embaixo da janela, um banco de escada e um andaime com um vaso. Do outro lado, barris com uma lanterna em cima.');
for (const x of [8, 10]) { set(x, 1, 4, 'brick_wall'); set(x, 2, 4, 'spruce_fence'); set(x, 3, 4, 'spruce_slab'); } set(9, 3, 4, 'spruce_slab[type=top]'); set(6, 1, 4, S('south')); set(5, 1, 4, 'scaffolding'); set(5, 2, 4, 'potted_red_tulip'); set(3, 1, 4, 'barrel'); set(2, 1, 4, 'barrel'); set(3, 2, 4, 'lantern');

step('Jardineira e janelas', 'Na frente, faça uma jardineira de musgo com 3 blocos e alçapões em volta. Plante uma margarida e duas orquídeas azuis. Nas pontas da casa, ponha um banco de carvalho com um vaso, uma veneziana e uma lanterna.');
for (const [x, b] of [[7, 'fern'], [8, 'oxeye_daisy'], [9, 'blue_orchid']]) { set(x, 1, 10, 'moss_block'); set(x, 2, 10, b); set(x, 1, 11, T('south')); } set(10, 1, 10, T('east')); set(10, 2, 10, T('south', 'oak')); set(10, 3, 10, T('south', 'oak'));
set(12, 1, 7, O('west', true)); set(12, 2, 7, 'potted_poppy'); fill(12, 2, 6, 12, 3, 6, T('east')); set(12, 3, 8, 'spruce_fence'); set(12, 2, 8, 'lantern[hanging=true]'); set(0, 1, 8, 'brick_wall'); set(0, 2, 8, 'spruce_fence'); set(0, 1, 6, 'brick_wall'); set(0, 2, 6, 'spruce_fence'); for (const z of [6, 7, 8]) set(0, 3, z, 'oak_slab'); set(0, 1, 7, 'barrel'); set(0, 2, 7, 'potted_fern');

step('Interior', 'Faça o piso com pedregulho, tijolos de pedra e andesito misturados. Ponha a cama na ponta direita, embaixo da janela, e o barril do pescador com uma flor em cima. Perto da fornalha fica a mesa. Pendure lanternas nas vigas.');
for (let x = 2; x <= 10; x++) for (let z = 6; z <= 8; z++) set(x, 0, z, mistura(x, 0, z, 'stone_bricks', 'cobblestone', 'andesite')); fill(4, 0, 9, 5, 0, 10, 'andesite');
set(9, 1, 7, 'light_gray_bed[facing=east]'); set(10, 1, 8, 'scaffolding'); set(10, 2, 8, 'potted_cornflower'); set(8, 1, 6, 'barrel'); set(8, 2, 6, 'potted_lily_of_the_valley'); set(2, 1, 6, 'barrel'); set(2, 2, 6, 'barrel'); set(2, 1, 8, 'chest[facing=east]'); set(3, 1, 6, 'spruce_fence'); set(3, 2, 6, 'spruce_pressure_plate'); set(4, 1, 6, S('west')); for (const x of [3, 8]) { set(x, 5, 7, 'spruce_fence'); set(x, 4, 7, 'lantern[hanging=true]'); }
salvar();

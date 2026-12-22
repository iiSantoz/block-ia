/* Casa do armeiro. Frente em z+. Corpo: x 0 a 5, z 0 a 6, cumeeira no eixo x (z = 3). Forja aberta: x 6 a 9. Chaminé em x = 10, z = 3. */
import { mistura, novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 15, id: 'armeiro-marloe', title: 'Casa do armeiro', summary: 'Casinha com telhado em degraus e uma forja aberta ao lado, com lareira de tijolos e cobertura de pedra.', source: { url: 'https://www.youtube.com/watch?v=kvieZFq3nGc', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`, B = (f, t) => `brick_stairs[facing=${f}${t ? ',half=top' : ''}]`;

step('Pilares', 'Marque um contorno de 14 por 11 e deixe 2 blocos de folga em volta. A casa tem 6 de frente por 7 de fundo: suba um pilar de tronco de abeto descascado de 4 em cada canto. Para a forja, ponha mais 2 pilares de 3, a 3 blocos de distância, à direita.');
for (const x of [0, 5]) for (const z of [0, 6]) fill(x, 1, z, x, 4, z, SL); for (const z of [0, 6]) fill(9, 1, z, 9, 3, z, SL);

step('Paredes', 'Feche a casa com terracota branca, 4 de altura. Na frente ficam a porta e uma janela de 1 bloco. No lado esquerdo, 2 janelas; nos fundos, 1. No lado direito, deixe um vão de 3 de largura por 3 de altura para a forja, com escadas de abeto nos cantos de cima.');
for (const z of [0, 6]) fill(1, 1, z, 4, 4, z, W); for (const x of [0, 5]) fill(x, 1, 1, x, 5, 5, W); set(1, 1, 6, 'spruce_door[facing=north]'); set(3, 2, 6, V); for (const z of [2, 4]) fill(0, 2, z, 0, 3, z, V); fill(2, 2, 0, 2, 3, 0, V); fill(5, 1, 2, 5, 3, 4, 'air'); set(5, 3, 2, S('north', true)); set(5, 3, 4, S('south', true));

step('Vigas da cumeeira', 'Na altura 5, deite 2 troncos de abeto descascado ao longo da casa, a 1 bloco do centro de cada lado. As pontas aparecem nas laterais e fazem parte do desenho.');
for (const z of [1, 5]) fill(-1, 5, z, 6, 5, z, SL + '[axis=x]');

step('Telhado', 'Comece com escadas de abeto na altura 4, 1 bloco para fora das paredes. Suba uma fileira na altura 5, em cima das paredes. No miolo, ponha escadas na altura 6 sobre os troncos e feche o alto com lajes na altura 7. As pontas são de abeto e o meio é de carvalho.');
for (let x = -1; x <= 6; x++) { const m = x < 1 || x > 4 ? 'spruce' : 'oak'; set(x, 4, -1, S('south')); set(x, 4, 7, S('north')); set(x, 5, 0, m + '_stairs[facing=south]'); set(x, 5, 6, m + '_stairs[facing=north]'); if (x > -1 && x < 6) { set(x, 6, 1, m + '_stairs[facing=south]'); set(x, 6, 5, m + '_stairs[facing=north]'); for (const z of [2, 3, 4]) set(x, 7, z, z === 3 ? 'spruce_slab' : m + '_slab'); } }

step('Pontas decoradas', 'Nas duas laterais, o alto é mais baixo que o miolo: feche com tábuas na altura 5 e lajes na 6. Em cima dos troncos, ponha um bloco e uma escada de pé, como duas orelhas. No centro, suba mais uma peça.');
for (const [x, f] of [[-1, 'east'], [6, 'west']]) { for (const z of [2, 3, 4]) { set(x, 5, z, 'spruce_slab[type=top]'); set(x, 6, z, 'spruce_slab'); } for (const z of [1, 5]) { set(x, 6, z, S(f === 'east' ? 'west' : 'east')); set(x, 7, z, 'spruce_slab'); } set(x, 6, 3, SP); set(x, 7, 3, S(f)); } for (const x of [0, 5]) for (const z of [2, 3, 4]) fill(x, 5, z, x, 6, z, W); for (const x of [1, 4]) { set(x, 7, 3, SP); set(x, 8, 3, 'spruce_slab'); } for (const [x, z] of [[1, 6], [3, 6], [4, 0], [2, 0]]) set(x, 6, z, 'oak_slab');

step('Lareira da forja', 'No fim da forja, faça a lareira de tijolos: 5 de largura embaixo, com escadas de tijolos diminuindo para o centro. Encaixe um alto-forno no meio e suba a chaminé atrás dele. No topo, uma fogueira com 4 alçapões de abeto.');
fill(10, 1, 1, 10, 1, 5, 'bricks'); fill(10, 2, 2, 10, 2, 4, 'bricks'); set(10, 2, 1, B('south')); set(10, 2, 5, B('north')); set(10, 3, 2, B('south')); set(10, 3, 4, B('north')); fill(10, 3, 3, 10, 5, 3, 'bricks'); for (const z of [2, 4]) set(9, 1, z, B('east')); set(9, 1, 3, 'blast_furnace[facing=west]'); set(9, 2, 3, 'bricks'); set(9, 3, 3, B('east')); fill(9, 4, 3, 9, 5, 3, 'air'); for (const z of [2, 3, 4]) set(11, 1, z, B('west')); set(11, 2, 3, B('west')); set(10, 6, 3, 'campfire'); for (const [x, z, f] of [[10, 2, 'north'], [10, 4, 'south'], [9, 3, 'west'], [11, 3, 'east']]) set(x, 6, z, T(f));

step('Cobertura da forja', 'Cubra a forja com lajes que sobem em direção à casa. A beirada, na altura 4, é de abeto. O miolo mistura lajes de tijolos de pedra e pedregulho e sobe meio bloco a cada fileira.');
const HF = (x, z) => 7 + Math.min(Math.min(z + 1, 7 - z), 10 - x); for (let x = 6; x <= 10; x++) for (let z = -1; z <= 7; z++) { if (x === 10 && z > 1 && z < 5) continue; const beira = z < 1 || z > 5 || x > 8, t = Math.min(HF(x, z), 11), m = beira ? 'spruce' : mistura(x, 1, z, 'stone_brick', 'stone_brick', 'cobblestone'); set(x, Math.ceil(t / 2), z, `${m}_slab${t % 2 ? '' : '[type=top]'}`); } fill(9, 4, 3, 9, 4, 3, 'bricks'); set(9, 5, 3, 'brick_slab');

step('Mureta', 'Entre a casa e os pilares da forja, faça uma mureta baixa de pedra dos dois lados. O bloco do meio avança 1 para fora. Prenda cercas de abeto nos pilares, embaixo da cobertura.');
for (const [z, o] of [[6, 1], [0, -1]]) { for (const x of [6, 8]) set(x, 1, z, mistura(x, 1, z, 'stone_bricks', 'cobblestone')); set(7, 1, z + o, 'stone_brick_stairs[facing=' + (o > 0 ? 'north' : 'south') + ']'); set(6, 1, z + o, 'cobblestone_slab'); for (const x of [6, 8]) fill(x, 2, z, x, 3, z, 'spruce_fence'); }

step('Entrada e janela', 'Na frente da porta, suba 2 postes baixos: muro de tijolos e uma cerca. Cubra com alçapões de carvalho deitados. Embaixo da janela, um banco de carvalho com um vaso; em cima, uma laje. Feche a veneziana com alçapões de abeto.');
for (const x of [0, 2]) { set(x, 1, 7, 'brick_wall'); set(x, 2, 7, 'oak_fence'); } for (const x of [0, 1, 2]) { set(x, 3, 7, 'oak_slab'); set(x, 3, 8, 'oak_trapdoor[facing=south]'); } set(3, 1, 7, O('north', true)); set(3, 2, 7, 'potted_fern'); set(3, 3, 7, 'oak_slab[type=top]'); set(4, 2, 7, T('south'));

step('Lado esquerdo', 'No lado esquerdo, encoste um banco comprido de escadas de abeto embaixo das 2 janelas, entre 2 colunas de muro de tijolos com cercas. Ponha uma laje de carvalho em cima de cada janela.');
for (const z of [1, 5]) { set(-1, 1, z, 'brick_wall'); fill(-1, 2, z, -1, 3, z, 'oak_fence'); } for (const z of [2, 3, 4]) set(-1, 1, z, S('east', true)); for (const z of [2, 4]) set(-1, 3, z, 'oak_slab[type=top]');

step('Interior', 'Faça o piso misturando tijolos e granito, da casa até a forja. Ponha a cama no canto dos fundos, uma mesa embaixo da janela e 2 suportes de armadura. Na forja ficam a mesa de ferraria, a bigorna e um caldeirão.');
for (let x = 1; x <= 9; x++) for (let z = 1; z <= 5; z++) set(x, 0, z, mistura(x, 0, z, 'bricks', 'bricks', 'granite')); set(1, 1, 2, 'light_gray_bed[facing=north]'); set(1, 1, 3, 'chest[facing=east]'); set(3, 1, 5, S('south', true)); set(3, 2, 5, 'potted_cornflower'); set(1, 1, 4, 'barrel'); set(4, 1, 1, 'armor_stand'); set(3, 1, 1, 'armor_stand'); set(6, 1, 1, 'smithing_table'); set(7, 1, 1, 'cauldron'); set(6, 1, 5, 'anvil[facing=east]'); set(8, 1, 5, 'grindstone[facing=south]'); set(2, 6, 3, 'spruce_fence'); set(2, 5, 3, 'lantern[hanging=true]');
salvar();

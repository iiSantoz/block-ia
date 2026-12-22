/* Casa do cartógrafo. Frente em z+. Corpo 7 (x) por 9 (z); o contorno marcado no vídeo, 11 por 13, é 2 blocos maior em cada lado. Chaminé em x-, janela alta em x+. */
import { novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 7, id: 'cartografo-marloe', title: 'Casa do cartógrafo', summary: 'Casa estreita e alta, com telhado íngreme, chaminé de tijolos e um quarto iluminado por uma janela grande.', source: { url: 'https://www.youtube.com/watch?v=QhHmDZB4oyA', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', SP = 'spruce_planks', SO = 'stripped_oak_log', CO = 'white_terracotta', BR = 'bricks', OK = 'oak_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, V = 'glass_pane', TR = f => `spruce_trapdoor[facing=${f},open=true]`;

step('Pilares e piso', 'Marque um contorno de 11 por 13 e deixe 2 blocos de folga em cada lado: a casa fica com 7 de frente por 9 de fundo. Nos cantos, suba pilares de tronco de abeto descascado com 4 blocos. Nos lados compridos, ponha mais 2 pilares, a 2 blocos de cada canto. Faça o piso de tábuas de carvalho.');
fill(0, 1, 0, 6, 1, 8, OK); for (const x of [0, 6]) for (const z of [0, 2, 6, 8]) fill(x, 1, z, x, 4, z, SL); for (const x of [2, 4]) fill(x, 1, 0, x, 4, 0, SL);

step('Vigas', 'Na altura 5, contorne a casa com vigas de abeto. Elas marcam o piso do segundo andar, que é de tábuas com duas faixas de tronco.');
fill(0, 5, 0, 6, 5, 8, SP); for (const x of [2, 4]) fill(x, 5, 1, x, 5, 7, SL + '[axis=z]'); for (const x of [0, 6]) fill(x, 5, 0, x, 5, 8, SL + '[axis=z]');

step('Bordas do telhado', 'O telhado é bem íngreme: a cada bloco para o centro, ele sobe 2. Comece 1 bloco para fora dos lados, na altura 5, com uma escada. Depois repita: um bloco, uma escada em cima e avance. Faça isso com abeto na frente e atrás, 1 bloco para fora das paredes.');
const lado = [['east', x => x], ['west', x => 6 - x]];
const fileira = (z1, z2, esc, bloco) => { for (const [f, m] of lado) { fill(m(-1), 5, z1, m(-1), 5, z2, esc(f)); for (const [x, y] of [[0, 7], [1, 9], [2, 11]]) { fill(m(x), y, z1, m(x), y, z2, esc(f)); fill(m(x), y - 1, z1, m(x), y - 1, z2, bloco); } } fill(3, 11, z1, 3, 11, z2, SP); };
for (const z of [-1, 9]) { fileira(z, z, S, SP); for (const [f, m] of lado) for (const [x, y] of [[1, 7], [2, 9]]) set(m(x), y, z, S(f === 'east' ? 'west' : 'east', true)); }

step('Miolo do telhado', 'Entre as bordas, repita o mesmo desenho com carvalho: escadas de carvalho nas fileiras de escada e tronco descascado deitado nas fileiras de bloco. A mistura das duas madeiras é o que dá o contraste.');
fileira(0, 8, O, SO + '[axis=z]');

step('Cumeeira', 'No topo, alterne lajes de abeto, uma sim e uma não. Nas duas pontas, a cumeeira avança 2 blocos e sobe em degraus, como a proa de um barco.');
for (let z = 0; z <= 8; z += 2) set(3, 12, z, 'spruce_slab'); for (const [a, b, f] of [[9, 10, 'south'], [-1, -2, 'north']]) { set(3, 12, a, S(f)); set(3, 12, b, S(f === 'south' ? 'north' : 'south', true)); set(3, 13, b, 'spruce_slab'); set(3, 13, f === 'south' ? 11 : -3, 'spruce_slab'); }

step('Chaminé', 'No lado esquerdo, suba a chaminé de tijolos: uma base encostada no telhado e, ao lado, uma coluna que passa da cumeeira. Em cima vai uma fogueira cercada por 4 alçapões de abeto.');
fill(-1, 1, 4, -1, 8, 4, BR); set(-1, 9, 4, 'brick_stairs[facing=east]'); fill(0, 6, 4, 0, 10, 4, BR); set(0, 11, 4, 'brick_stairs[facing=east]'); fill(1, 8, 4, 1, 14, 4, BR); set(1, 15, 4, 'campfire');
set(0, 15, 4, TR('west')); set(2, 15, 4, TR('east')); set(1, 15, 3, TR('north')); set(1, 15, 5, TR('south'));

step('Empenas', 'Feche os triângulos da frente e de trás com tijolos. Na frente, ponha duas colunas de tronco de carvalho descascado e, entre elas, um alçapão escuro. Atrás, faça uma cruz de cercas e portões por cima.');
for (const z of [0, 8]) { fill(1, 6, z, 5, 6, z, BR); fill(1, 7, z, 1, 7, z, BR); fill(5, 7, z, 5, 7, z, BR); fill(3, 6, z, 3, 10, z, BR); for (const x of [2, 4]) fill(x, 6, z, x, 9, z, SO); }
fill(3, 7, 9, 3, 8, 9, 'dark_oak_trapdoor[facing=south,open=true]'); fill(3, 6, -1, 3, 9, -1, 'oak_fence'); fill(2, 8, -1, 4, 8, -1, 'oak_fence');

step('Frente', 'Feche a frente com terracota branca. A porta de abeto fica 1 bloco acima do chão, com degraus de escada de carvalho. De cada lado dela, um muro de tijolos com cerca sustenta uma marquise de lajes. À direita, abra uma janela de 2 de altura.');
fill(1, 1, 8, 5, 4, 8, CO); fill(4, 2, 8, 4, 3, 8, V); set(2, 2, 8, 'spruce_door[facing=north]'); set(2, 1, 9, O('north')); for (const x of [1, 3]) { set(x, 1, 9, O('north', true)); set(x, 2, 9, 'brick_wall'); set(x, 3, 9, 'spruce_fence'); } fill(1, 4, 9, 3, 4, 9, 'spruce_slab'); for (let x = 0; x <= 6; x += 2) set(x, 5, 9, S('north', true));

step('Lados e fundos', 'Entre os pilares do meio, feche com tijolos. Entre eles e os cantos, ponha um bloco de terracota embaixo e em cima e uma janela de 2 de altura. Atrás, repita as janelas e faça no centro uma porta falsa de alçapões escuros.');
for (const x of [0, 6]) { fill(x, 1, 3, x, 4, 5, BR); for (const z of [1, 7]) { set(x, 1, z, CO); fill(x, 2, z, x, 3, z, V); set(x, 4, z, CO); } } for (const x of [1, 5]) { set(x, 1, 0, CO); fill(x, 2, 0, x, 3, 0, V); set(x, 4, 0, CO); }
fill(3, 1, 0, 3, 4, 0, OK); fill(3, 2, -1, 3, 3, -1, 'dark_oak_trapdoor[facing=north,open=true]'); set(3, 1, -1, O('south')); set(4, 1, -1, 'barrel'); set(4, 2, -1, 'potted_blue_orchid');

step('Janela do quarto', 'No lado direito, continue os 2 pilares do meio até a altura 7. Tire o telhado entre eles e feche com vidro: 3 de largura por 2 de altura, mais 2 vidros no centro. Cubra com um telhadinho de escadas e embaixo faça um parapeito de lajes.');
for (const z of [2, 6]) fill(6, 5, z, 6, 7, z, SL); fill(5, 6, 3, 6, 9, 5, 'air'); fill(6, 6, 3, 6, 7, 5, V); fill(6, 8, 4, 6, 9, 4, V); fill(7, 5, 2, 7, 5, 6, 'spruce_slab[type=top]');
for (const x of [5, 6, 7]) { set(x, 8, 2, S('south')); set(x, 8, 6, S('north')); set(x, 9, 3, S('south')); set(x, 9, 5, S('north')); set(x, 10, 4, 'spruce_slab'); } for (const z of [3, 5]) set(6, 8, z, SP);

step('Floreira', 'Embaixo da janela grande, abra uma janela estreita na parede de tijolos. Na frente dela, apoie uma floreira de terra com alçapões em volta sobre 2 troncos e plante flores.');
fill(6, 2, 4, 6, 3, 4, V); for (const z of [3, 5]) set(7, 1, z, SO); for (const [z, b] of [[3, 'poppy'], [4, 'oxeye_daisy'], [5, 'azure_bluet']]) { set(7, 2, z, 'coarse_dirt'); set(7, 3, z, b); set(8, 2, z, TR('east')); } set(7, 2, 2, TR('north')); set(7, 2, 6, TR('south'));

step('Interior', 'Embaixo fica a oficina: a mesa de cartografia, um balcão de escadas de cabeça para baixo e estantes. A escada sobe encostada na parede dos fundos. Em cima, ponha a cama perto da janela, um baú, um vaso e uma luz.');
[[4, 2], [3, 3], [2, 4]].forEach(([x, y]) => { set(x, y, 1, S('west')); }); set(1, 5, 1, S('west')); set(3, 2, 1, SP); fill(2, 2, 1, 2, 3, 1, SP); fill(2, 5, 1, 4, 5, 1, 'air');
set(5, 2, 7, 'cartography_table'); set(5, 2, 6, S('east', true)); set(5, 2, 5, S('east', true)); set(5, 3, 5, 'lantern'); set(1, 2, 4, 'bookshelf'); set(1, 3, 4, 'bookshelf'); set(1, 2, 5, 'chest[facing=east]'); fill(2, 2, 4, 4, 2, 5, 'cyan_carpet'); set(1, 4, 6, 'lantern[hanging=true]');
set(3, 6, 7, 'cyan_bed[facing=east]'); set(1, 6, 6, 'chest[facing=east]'); set(1, 6, 5, 'potted_fern'); set(3, 10, 4, 'lantern[hanging=true]');
salvar();

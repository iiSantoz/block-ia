/* Casa do ferreiro de armas. Frente em z+. Corpo 7 x 7: x 1 a 7, z 3 a 9. Alpendre de tijolos em x+ (8 a 11). Varanda nos fundos (z 0 a 2). Chaminé 2 x 2 em x 7-8, z 7-8. */
import { mistura, novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 10, id: 'ferreiro-armas-marloe', title: 'Casa do ferreiro de armas', summary: 'Térreo de pedra, quarto de madeira em cima, chaminé alta e uma oficina coberta com telhado de tijolos.', source: { url: 'https://www.youtube.com/watch?v=VmAi1wOeVpQ', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;
const pedra = (x, y, z) => mistura(x, y, z, 'stone_bricks', 'stone_bricks', 'cobblestone', 'polished_andesite');
const pedras = (x1, y1, z1, x2, y2, z2) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) set(x, y, z, pedra(x, y, z)); };

step('Térreo de pedra', 'Marque um contorno de 12 por 11. No canto esquerdo da frente, 1 bloco para dentro, levante um quadrado de 7 por 7 com 4 de altura. Misture tijolos de pedra, pedregulho e andesito polido. Deixe o vão da porta à direita e uma janela de 2 de altura à esquerda.');
for (const z of [3, 9]) pedras(1, 1, z, 7, 4, z); for (const x of [1, 7]) pedras(x, 1, 4, x, 4, 8); set(6, 1, 9, 'spruce_door[facing=north]'); fill(3, 2, 9, 3, 3, 9, V); fill(3, 2, 3, 5, 3, 3, V); fill(1, 2, 5, 1, 3, 5, V); fill(1, 2, 7, 1, 3, 7, V); fill(7, 1, 5, 7, 2, 5, 'air');

step('Estrutura do andar de cima', 'Na altura 5, contorne a casa com troncos de abeto descascado deitados. Nos cantos, suba pilares até a altura 8. Faça o piso de tábuas de abeto e deixe um vão para a escada.');
fill(2, 5, 4, 6, 5, 8, SP); for (const z of [3, 9]) fill(1, 5, z, 7, 5, z, SL + '[axis=x]'); for (const x of [1, 7]) fill(x, 5, 4, x, 5, 8, SL + '[axis=z]'); for (const x of [1, 7]) for (const z of [3, 9]) fill(x, 5, z, x, 8, z, SL);

step('Paredes do quarto', 'Feche o andar de cima com terracota branca. Na frente vão 2 janelas estreitas com 3 de altura. Na esquerda, uma janela deitada com 3 de largura. Atrás, deixe um vão de 3 por 3 para a varanda, com escadas de cabeça para baixo nos cantos.');
for (const z of [3, 9]) fill(2, 6, z, 6, 8, z, W); for (const x of [1, 7]) fill(x, 6, 4, x, 8, 8, W); for (const x of [3, 5]) fill(x, 6, 9, x, 8, 9, V); fill(1, 7, 5, 1, 7, 7, V); set(7, 7, 5, V);
fill(3, 6, 3, 5, 8, 3, 'air'); set(3, 8, 3, S('west', true)); set(5, 8, 3, S('east', true)); set(4, 8, 3, 'spruce_slab[type=top]');

step('Telhado', 'O telhado sobe 1 bloco por fileira e passa 1 bloco das paredes em toda a volta. Use escadas de abeto nas duas fileiras das pontas e na cumeeira, e escadas de carvalho no miolo.');
const teto = telhados(set, [{ eixo: 'z', c: 4, alt: [12, 11, 10, 9, 8], de: 2, ate: 10, mat: (a, d) => (!d || d === 4 || a <= 3 || a >= 9 ? 'spruce' : 'oak') }]);

step('Empenas e acabamento', 'Feche os dois triângulos com terracota até encostar no telhado. Embaixo das bordas laterais, pendure alçapões de carvalho, um sim e um não, como pontas de viga.');
for (const z of [3, 9]) for (let x = 2; x <= 6; x++) for (let y = 9; y < teto(x, z); y++) set(x, y, z, W); set(4, 10, 3, V); for (const x of [0, 8]) for (const z of [3, 5, 7, 9]) set(x, 7, z, T(x ? 'east' : 'west', 'oak'));

step('Janela do telhado', 'No lado esquerdo, abra 1 bloco no telhado e encaixe um vidro com um bloco de abeto de cada lado. Cubra com escadas de abeto.');
set(1, 10, 6, V); set(2, 10, 6, 'air'); for (const z of [5, 7]) set(1, 10, z, SP); for (const x of [1, 2]) { set(x, 11, 5, S('south')); set(x, 11, 6, SP); set(x, 11, 7, S('north')); }

step('Chaminé', 'No lado direito, perto da frente, suba a chaminé de 2 por 2 com a mesma mistura de pedras até a altura 14. Embaixo ela é mais larga, com uma base que sai 1 bloco. No topo, ponha 4 fogueiras e alçapões de abeto em volta.');
pedras(8, 1, 7, 9, 3, 8); for (const z of [7, 8]) set(9, 4, z, 'stone_brick_stairs[facing=west]'); pedras(7, 4, 7, 8, 14, 8); set(8, 12, 8, 'cobblestone_stairs[facing=west]'); set(8, 9, 7, 'stone_brick_stairs[facing=west,half=top]'); set(8, 6, 8, 'stone_brick_stairs[facing=west]');
for (const x of [7, 8]) for (const z of [7, 8]) set(x, 15, z, 'campfire'); for (const i of [7, 8]) { set(i, 15, 6, T('north')); set(i, 15, 9, T('south')); set(6, 15, i, T('west')); set(9, 15, i, T('east')); }

step('Oficina coberta', 'No lado direito, a 3 blocos da parede, faça uma fileira de 4 postes: um muro de tijolos e 2 cercas de abeto em cima. Ligue os postes com cercas baixas e deixe um portão. Troque o chão por tijolos.');
fill(8, 0, 3, 10, 0, 9, 'bricks'); for (let z = 3; z <= 9; z++) set(10, 1, z, 'spruce_fence'); for (const z of [3, 5, 7, 9]) { set(10, 1, z, 'brick_wall'); fill(10, 2, z, 10, 3, z, 'spruce_fence'); } for (const z of [3, 9]) for (const x of [8, 9]) if (z === 3) set(x, 1, z, 'spruce_fence'); else set(x, 1, z, x === 9 ? 'spruce_fence_gate[facing=south]' : 'spruce_fence');

step('Telhado de tijolos', 'Cubra a oficina com lajes de tijolos, descendo meio bloco a cada fileira a partir da parede. Em duas fileiras, ponha lajes extras alternadas para quebrar a linha reta.');
const laje = [[8, 5, ''], [9, 4, '[type=top]'], [10, 4, ''], [11, 3, '[type=top]']]; for (const [x, y, t] of laje) for (let z = 3; z <= 9; z++) if (!(x === 8 && z >= 7 && z <= 8)) set(x, y, z, 'brick_slab' + t); for (const z of [4, 6, 9]) set(9, 5, z, 'brick_slab'); for (const z of [3, 5, 8]) set(11, 4, z, 'brick_slab');

step('Varanda', 'Nos fundos, na altura 5, puxe um piso de carvalho com 3 de fundo, com escadas de cabeça para baixo na beirada de baixo. Nos cantos, muros de tijolos. Entre eles, cercas de abeto.');
fill(1, 5, 1, 7, 5, 2, 'oak_planks'); for (let x = 1; x <= 7; x++) { set(x, 5, 0, O('south', true)); set(x, 4, 2, O('south', true)); if (x > 1 && x < 7) set(x, 6, 0, 'spruce_fence'); } for (const x of [1, 7]) { set(x, 6, 0, 'brick_wall'); set(x, 6, 1, 'spruce_fence'); set(x, 6, 2, 'spruce_fence'); }

step('Entrada', 'Dos dois lados da porta, ponha um muro de tijolos e 2 cercas de abeto. Cubra com 3 alçapões de abeto deitados e pendure uma lanterna do lado direito.');
for (const x of [5, 7]) { set(x, 1, 10, 'brick_wall'); fill(x, 2, 10, x, 3, 10, 'spruce_fence'); } for (const x of [5, 6, 7]) set(x, 4, 10, 'spruce_trapdoor[facing=south]'); set(8, 3, 10, 'lantern[hanging=true]'); set(8, 4, 10, 'spruce_fence');

step('Janelas e floreiras', 'Ponha venezianas de alçapões ao lado das janelas da frente, um banco de carvalho embaixo da janela de baixo e barris no canto. Atrás, embaixo da varanda, faça uma floreira de musgo com alçapões e flores. Na janela deitada da esquerda, repita a floreira.');
for (const x of [2, 6]) fill(x, 7, 10, x, 8, 10, T('south')); for (const x of [3, 5]) set(x, 5, 10, 'spruce_slab[type=top]'); fill(4, 2, 10, 4, 3, 10, T('south')); set(3, 1, 10, O('north', true)); set(1, 1, 10, 'barrel'); set(0, 1, 9, 'barrel'); set(0, 2, 9, 'barrel'); set(0, 1, 8, 'campfire[lit=false]');
for (const [x, b] of [[3, 'allium'], [4, 'fern'], [5, 'lily_of_the_valley']]) { set(x, 1, 2, 'moss_block'); set(x, 2, 2, b); set(x, 1, 1, T('north')); } set(2, 1, 2, T('west')); set(6, 1, 2, T('east')); for (const [z, b] of [[5, 'poppy'], [6, 'cornflower'], [7, 'white_tulip']]) { set(0, 6, z, 'moss_block'); set(0, 7, z, b); set(-1, 6, z, T('west')); } for (const z of [5, 7]) set(0, 1, z, O('east')); set(8, 8, 5, 'spruce_trapdoor[facing=east]'); set(8, 6, 5, 'spruce_slab[type=top]');

step('Ferraria', 'Dentro, faça o piso de tijolos e a escada para cima encostada na esquerda. Embaixo da chaminé fica a fornalha. Na oficina coberta ponha o rebolo, a bigorna, a mesa de ferraria e um caldeirão.');
fill(2, 0, 4, 6, 0, 8, 'bricks'); [[4, 2], [3, 3], [2, 4], [2, 5]].forEach(([x, y], i) => { if (i < 3) set(x, y, 4, S('west')); }); set(5, 1, 4, S('west')); set(2, 5, 5, SP); fill(2, 5, 4, 5, 5, 4, 'air'); set(2, 4, 4, SP); set(2, 5, 4, S('west')); fill(2, 1, 4, 4, 1, 4, SP); fill(2, 2, 4, 3, 2, 4, SP); set(2, 3, 4, SP);
set(9, 1, 6, 'grindstone[facing=east]'); set(8, 1, 6, 'blast_furnace[facing=east]'); set(9, 1, 4, 'anvil[facing=east]'); set(8, 1, 4, 'cauldron'); set(6, 1, 7, 'furnace[facing=west]'); set(6, 2, 7, 'smithing_table'); set(2, 1, 8, 'chest[facing=east]'); set(2, 1, 7, 'barrel'); set(4, 4, 6, 'lantern[hanging=true]');

step('Quarto', 'Em cima, ponha a cama cinza embaixo da janela da esquerda, um suporte de armadura ao lado da chaminé e baús. Pendure uma lanterna na cumeeira.');
set(2, 6, 7, 'gray_bed[facing=south]'); set(6, 6, 7, 'armor_stand'); set(6, 6, 5, 'chest[facing=west]'); set(6, 6, 4, 'barrel'); set(6, 7, 4, 'potted_red_tulip'); fill(4, 10, 6, 4, 11, 6, 'spruce_fence'); set(4, 9, 6, 'lantern[hanging=true]'); set(3, 6, 8, 'spruce_slab'); set(5, 6, 8, 'spruce_slab');
salvar();

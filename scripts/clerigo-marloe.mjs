/* Casa do clérigo. Frente em z+. Ala principal: x 5 a 11, z 1 a 9. Ala esquerda: x 1 a 5, z 1 a 5. Torre 3 x 3 em x 5 a 7, z 3 a 5. */
import { novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 9, id: 'clerigo-marloe', title: 'Casa do clérigo', summary: 'Casa em forma de cruz com uma torre pontuda no encontro dos telhados, chaminé e bancada de poções.', source: { url: 'https://www.youtube.com/watch?v=i6gbfrqtGS4', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;

step('Pilares', 'Marque um contorno de 13 por 11. Um bloco para dentro, suba pilares de tronco de abeto descascado com 4 de altura: 4 no lado direito, 2 no lado esquerdo e os da frente, do fundo e do canto de dentro. A casa tem uma ala principal de 7 por 9 e uma ala menor, de 5 de fundo, à esquerda.');
const P = [[5, 9], [11, 9], [11, 7], [11, 3], [11, 1], [5, 1], [1, 1], [1, 5], [5, 5]]; for (const [x, z] of P) fill(x, 1, z, x, 4, z, SL);

step('Paredes', 'Feche os vãos entre os pilares com terracota branca, 4 de altura. Deixe a porta e uma janela de 2 na frente, e janelas de 2 no canto de dentro, no lado esquerdo e nos fundos. No lado direito, os vãos estreitos entre os pilares levam alçapões de abeto como grade.');
const parede = (x1, z1, x2, z2) => { for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) if (!P.some(p => p[0] === x && p[1] === z)) fill(x, 1, z, x, 4, z, W); };
parede(5, 9, 11, 9); parede(11, 1, 11, 9); parede(1, 1, 11, 1); parede(1, 1, 1, 5); parede(1, 5, 5, 5); parede(5, 5, 5, 9);
set(7, 1, 9, 'spruce_door[facing=north]'); fill(9, 2, 9, 9, 3, 9, V); fill(3, 2, 5, 3, 3, 5, V); fill(5, 2, 7, 5, 3, 7, V); fill(1, 2, 3, 1, 3, 3, V); fill(3, 2, 1, 3, 3, 1, V); fill(8, 2, 1, 8, 3, 1, V); fill(11, 2, 5, 11, 3, 5, V);
for (const z of [2, 8]) fill(11, 2, z, 11, 3, z, T('west'));

step('Vigas', 'Na altura 5, passe uma viga de tábuas de abeto por cima de todas as paredes. Na frente, prenda nela escadas de cabeça para baixo, uma sim e uma não.');
const viga = (x1, z1, x2, z2) => fill(x1, 5, z1, x2, 5, z2, SP); viga(5, 9, 11, 9); viga(11, 1, 11, 9); viga(1, 1, 11, 1); viga(1, 1, 1, 5); viga(1, 5, 5, 5); viga(5, 5, 5, 9);
for (const x of [5, 7, 9, 11]) set(x, 5, 10, S('north', true));

step('Telhados', 'São três telhados com a cumeeira na mesma altura. O da ala principal vai da frente ao fundo e sobe 1 bloco por fileira. Os dois laterais são mais estreitos e íngremes e sobem 2 por fileira. Faça as pontas de abeto e o miolo de carvalho. Onde dois telhados se encontram, vale o mais alto.');
const bordaZ = a => (a <= 1 || a >= 8 ? 'spruce' : 'oak');
const teto = telhados(set, [{ eixo: 'z', c: 8, alt: [9, 8, 7, 6, 5], de: 0, ate: 10, mat: (a, d) => (d ? bordaZ(a) : 'spruce') }, { eixo: 'x', c: 3, alt: [9, 9, 7, 5], de: 0, ate: 8, mat: (a, d) => (a <= 1 || !d ? 'spruce' : 'oak') }, { eixo: 'x', c: 5, alt: [9, 9, 7, 5], de: 8, ate: 12, mat: (a, d) => (a >= 11 || !d ? 'spruce' : 'oak') }]);

step('Pontas da cumeeira', 'Em cada ponta, faça a cumeeira avançar 1 bloco e subir com uma escada e uma laje, como a proa de um barco.');
for (const [x, z, dx, dz, f] of [[8, 10, 0, 1, 'north'], [8, 0, 0, -1, 'south'], [0, 3, -1, 0, 'east'], [12, 5, 1, 0, 'west']]) { set(x + dx, 9, z + dz, S(f, true)); set(x + dx, 10, z + dz, SP); set(x, 10, z, S(f === 'north' ? 'south' : f === 'south' ? 'north' : f === 'east' ? 'west' : 'east')); }

step('Empenas', 'Feche os triângulos embaixo dos telhados com terracota branca, 1 bloco para dentro da borda. Na frente, abra uma janelinha com uma laje em cima.');
for (let x = 5; x <= 11; x++) for (const z of [1, 9]) for (let y = 6; y < teto(x, z); y++) set(x, y, z, W); for (let z = 1; z <= 5; z++) for (let y = 6; y < teto(1, z); y++) set(1, y, z, W); for (let z = 3; z <= 7; z++) for (let y = 6; y < teto(11, z); y++) set(11, y, z, W);
set(8, 7, 9, V); set(8, 8, 10, 'spruce_slab'); for (const x of [7, 9]) set(x, 6, 10, 'spruce_slab'); set(8, 7, 1, V); set(1, 7, 3, V); set(11, 7, 5, V);

step('Torre', 'No encontro dos telhados, suba 4 troncos de abeto descascado do chão até a altura 13, com 1 bloco entre eles. Feche os vãos com terracota acima do telhado e deixe janelas de 2 de altura logo acima da cumeeira.');
for (const x of [5, 7]) for (const z of [3, 5]) fill(x, 1, z, x, 13, z, SL); fill(6, 5, 4, 6, 10, 4, 'air');
for (const [x, z] of [[6, 5], [6, 3], [5, 4], [7, 4]]) { fill(x, 8, z, x, 13, z, W); fill(x, 11, z, x, 12, z, V); }

step('Base do telhado da torre', 'Na altura 13, contorne a torre com escadas de abeto de cabeça para baixo. Em cima, faça uma volta de 5 por 5 de escadas de carvalho, com abeto no meio de cada lado.');
const anel = (y, r, b) => { for (let i = -r; i <= r; i++) for (const [x, z, f] of [[i, -r, 'south'], [i, r, 'north'], [-r, i, 'east'], [r, i, 'west']]) if (Math.abs(i) < r || z === -r || z === r) set(6 + x, y, 4 + z, b(f, i)); };
anel(13, 2, f => S(f, true)); anel(14, 2, (f, i) => (i ? O(f) : S(f))); for (const [x, z] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) set(6 + x, 14, 4 + z, S(x < 0 ? 'east' : x > 0 ? 'west' : z < 0 ? 'south' : 'north', true));
fill(5, 14, 3, 7, 14, 5, 'oak_planks');

step('Ponta da torre', 'Afine a ponta aos poucos: mais uma volta de escadas, 3 camadas de 3 por 3 com o meio de abeto, uma cruz de escadas e uma coluna com alçapões em volta. Termine com um muro de tijolos e uma cerca.');
anel(15, 2, (f, i) => (Math.abs(i) === 2 ? 'oak_slab' : i ? O(f) : S(f))); fill(5, 15, 3, 7, 16, 5, 'oak_planks'); for (const y of [15, 16]) for (const [x, z] of [[6, 3], [6, 5], [5, 4], [7, 4]]) set(x, y, z, SP);
anel(17, 1, (f, i) => (i ? O(f) : SP)); set(6, 17, 4, SP); set(6, 18, 4, SP); for (const [x, z, f] of [[6, 3, 'south'], [6, 5, 'north'], [5, 4, 'east'], [7, 4, 'west']]) set(x, 18, z, S(f));
fill(6, 19, 4, 6, 20, 4, SP); for (const [x, z, f] of [[6, 3, 'north'], [6, 5, 'south'], [5, 4, 'west'], [7, 4, 'east']]) set(x, 19, z, T(f)); set(6, 21, 4, 'brick_wall'); set(6, 22, 4, 'spruce_fence');

step('Chaminé', 'Nos fundos, à direita, suba a chaminé de tijolos encostada no telhado. Ela passa 2 blocos da cumeeira. No topo vai uma fogueira com 4 alçapões de abeto em volta.');
fill(10, 6, 2, 10, 11, 2, 'bricks'); fill(10, 6, 1, 10, 7, 1, 'bricks'); set(10, 8, 1, 'brick_stairs[facing=south]'); set(10, 12, 2, 'campfire'); for (const [x, z, f] of [[10, 1, 'north'], [10, 3, 'south'], [9, 2, 'west'], [11, 2, 'east']]) set(x, 12, z, T(f));

step('Entrada', 'Dos dois lados da porta, ponha um muro de tijolos com uma cerca de carvalho em cima. Cubra com lajes de carvalho, a do meio meio bloco mais alta. Ao lado da janela, feche uma veneziana de alçapões e apoie um vaso numa escada de carvalho.');
for (const x of [6, 8]) { set(x, 1, 10, 'brick_wall'); set(x, 2, 10, 'oak_fence'); set(x, 3, 10, 'oak_slab[type=top]'); } set(7, 4, 10, 'oak_slab'); fill(10, 2, 10, 10, 3, 10, T('south')); set(9, 1, 10, O('north', true)); set(9, 2, 10, 'potted_azure_bluet');

step('Canto e laterais', 'No canto de dentro, encoste barris e um andaime com um vaso embaixo da janela e pendure uma lanterna. Embaixo das outras janelas ponha floreiras de musgo e bancos de carvalho. Na ponta esquerda, repita os muros com cerca.');
set(4, 1, 6, 'barrel'); set(4, 2, 6, 'barrel'); set(3, 1, 6, 'barrel'); set(4, 1, 7, 'scaffolding'); set(4, 2, 7, 'potted_fern'); set(2, 3, 6, 'spruce_fence'); set(2, 2, 6, 'lantern[hanging=true]');
set(12, 1, 5, 'moss_block'); set(12, 2, 5, 'azure_bluet'); for (const [z, f] of [[4, 'north'], [6, 'south']]) set(12, 1, z, T(f)); set(13, 1, 5, T('east')); for (const z of [2, 8]) set(12, 1, z, O('west'));
for (const z of [2, 4]) { set(0, 1, z, 'brick_wall'); set(0, 2, z, 'oak_fence'); set(0, 3, z, 'oak_slab[type=top]'); } set(0, 1, 3, 'oak_slab'); set(0, 4, 3, 'oak_slab'); for (const x of [2, 4, 7, 9]) set(x, 1, 0, O('south')); 

step('Piso e bancada de poções', 'Faça o piso de tábuas de carvalho. Embaixo da janela da frente, monte a bancada: lajes de abeto, o suporte de poções no meio e um vaso de cada lado. Pendure lanternas nas vigas.');
fill(6, 0, 2, 10, 0, 8, 'oak_planks'); fill(2, 0, 2, 5, 0, 4, 'oak_planks'); for (const x of [8, 9, 10]) set(x, 1, 8, S('south', true)); set(9, 2, 8, 'brewing_stand'); set(10, 2, 8, 'potted_allium'); set(8, 5, 6, 'spruce_fence'); set(8, 4, 6, 'lantern[hanging=true]'); fill(8, 6, 6, 8, 8, 6, 'spruce_fence'); set(10, 1, 6, 'cauldron'); set(10, 1, 7, 'barrel');

step('Livros e quarto', 'Na ala esquerda, encaixe a cama ciano no canto, com um baú. Do lado direito fica a mesa de encantamentos entre estantes de livros. A torre é o poço de luz da casa: ponha uma lanterna lá no alto.');
set(2, 1, 3, 'cyan_bed[facing=north]'); set(2, 1, 4, 'chest[facing=east]'); set(3, 1, 2, 'scaffolding'); set(3, 2, 2, 'potted_cornflower'); set(9, 1, 3, 'enchanting_table'); for (const [x, y, z] of [[10, 1, 2], [10, 2, 2], [9, 1, 2], [10, 1, 4], [10, 2, 4], [10, 1, 3]]) set(x, y, z, 'bookshelf'); set(6, 14, 4, 'oak_planks'); set(6, 13, 4, 'lantern[hanging=true]');
salvar();

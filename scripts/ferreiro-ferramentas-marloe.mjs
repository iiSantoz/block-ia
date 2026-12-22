/* Casa do ferreiro de ferramentas. Frente em z+. Corpo: x 2 a 6, z 2 a 10, cumeeira em x = 4. Forja de pedra: x 6 a 10, z 2 a 6, cumeeira em z = 4. */
import { mistura, novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 18, id: 'ferreiro-ferramentas-marloe', title: 'Casa do ferreiro de ferramentas', summary: 'Casa estreita com telhado bem alto e, ao lado, uma forja de pedra aberta com janela de tijolos.', source: { url: 'https://www.youtube.com/watch?v=KtAgUAG5LEY', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`, B = (f, t) => `brick_stairs[facing=${f}${t ? ',half=top' : ''}]`;
const pedra = (x, y, z) => mistura(x, y, z, 'stone_bricks', 'stone_bricks', 'cobblestone'), pedras = (x1, y1, z1, x2, y2, z2) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) set(x, y, z, pedra(x, y, z)); };

step('Pilares', 'Marque um contorno de 13 por 13. À esquerda, a 2 blocos da borda, suba 4 pilares de tronco de abeto descascado com 4 de altura. Eles formam uma casa de 5 de frente por 9 de fundo.');
for (const x of [2, 6]) for (const z of [2, 10]) fill(x, 1, z, x, 4, z, SL);

step('Paredes da casa', 'Feche a frente, os fundos e o lado esquerdo com terracota branca, 4 de altura. A porta fica no centro da frente. No lado esquerdo, abra 2 janelas de 2 de altura; nos fundos, mais uma. O lado direito é de pedra, com uma janela de barras de ferro perto da frente e uma passagem de 3 para a forja.');
for (const z of [2, 10]) fill(3, 1, z, 5, 4, z, W); fill(2, 1, 3, 2, 4, 9, W); pedras(6, 1, 3, 6, 4, 9); set(4, 1, 10, 'spruce_door[facing=north]'); for (const z of [5, 8]) fill(2, 2, z, 2, 3, z, V); fill(4, 2, 2, 4, 3, 2, V); fill(6, 2, 8, 6, 3, 8, 'iron_bars'); fill(6, 1, 3, 6, 3, 5, 'air');

step('Paredes da forja', 'À direita, nos fundos, faça a forja: 4 blocos para o lado por 5 de fundo, de tijolos de pedra e pedregulho. A frente fica aberta, só com uma coluna no canto e uma cerca de carvalho com portão.');
pedras(7, 1, 2, 10, 4, 2); pedras(10, 1, 3, 10, 5, 5); pedras(10, 1, 6, 10, 4, 6); for (const x of [7, 9]) set(x, 1, 6, 'oak_fence'); set(8, 1, 6, 'oak_fence_gate[facing=south]'); fill(7, 4, 6, 9, 4, 6, SP);

step('Viga da frente', 'Na altura 5, atravesse a frente e os fundos da casa com tábuas de abeto, em cima da terracota.');
for (const z of [2, 10]) fill(2, 5, z, 6, 5, z, SP);

step('Telhados', 'O telhado da casa é bem íngreme: começa na altura 5, 1 bloco para fora das paredes, e sobe 2 por fileira até o alto. O da forja é baixo e sobe 1 por fileira. Faça as beiradas e as pontas de abeto e o miolo de carvalho. Onde os dois se encontram, vale o mais alto.');
const teto = telhados(set, [{ eixo: 'z', c: 4, alt: [10, 9, 7, 5], de: 1, ate: 11, mat: (a, d) => (!d || d === 3 || a < 3 || a > 9 ? 'spruce' : 'oak') }, { eixo: 'x', c: 4, alt: [7, 7, 6, 5], de: 5, ate: 11, laje: false, mat: (a, d) => (d === 3 || a > 9 ? 'spruce' : mistura(a, 1, d, 'oak', 'oak', 'oak', 'spruce')) }]);

step('Pontas da cumeeira', 'Na frente e atrás, a cumeeira avança 1 bloco e sobe em degrau, como a proa de um barco. Em cima dela, alterne placas de laje.');
for (const [z, z2, f] of [[11, 12, 'north'], [1, 0, 'south']]) { set(4, 11, z, SP); set(4, 11, z2, S(f, true)); set(4, 12, z2, 'spruce_slab'); set(4, 12, z, 'spruce_slab'); set(4, 10, z2, S(f, true)); }

step('Empenas', 'Feche os triângulos da casa com terracota branca, 1 bloco para dentro da borda, com um vidro alto no centro. Na frente, uma laje de abeto serve de peitoril.');
for (const z of [2, 10]) { for (let x = 2; x <= 6; x++) for (let y = 6; y < teto(x, z); y++) set(x, y, z, W); fill(4, 7, z, 4, 8, z, V); } set(4, 6, 11, 'spruce_slab[type=top]'); for (const x of [3, 5]) set(x, 6, 11, 'spruce_button[facing=south]'); for (let z = 3; z <= 5; z++) set(10, 6, z, pedra(10, 6, z));

step('Janela da forja', 'No lado direito da forja, abra uma janela de 1 por 2 com barras de ferro. Em volta dela, por fora, monte uma moldura de tijolos: um degrau largo embaixo, cercas dos lados e um degrau em cima.');
fill(10, 2, 4, 10, 3, 4, 'iron_bars'); for (const z of [3, 4, 5]) { set(11, 1, z, z === 4 ? 'bricks' : B('west', true)); set(11, 4, z, z === 4 ? 'bricks' : B('west')); } for (const z of [3, 5]) fill(11, 2, z, 11, 3, z, 'oak_fence'); set(11, 2, 4, 'potted_fern');

step('Chaminé', 'Encostada nos fundos da forja, suba a chaminé de tijolos, mais larga embaixo. Ela atravessa o telhado e passa 2 blocos acima dele. No topo, uma fogueira com 4 alçapões de abeto em volta.');
fill(7, 1, 3, 9, 2, 3, 'bricks'); set(8, 1, 3, 'blast_furnace[facing=south]'); set(7, 3, 3, B('east')); set(9, 3, 3, B('west')); fill(8, 3, 3, 8, 9, 3, 'bricks'); set(8, 10, 3, 'campfire'); for (const [x, z, f] of [[8, 2, 'north'], [8, 4, 'south'], [7, 3, 'west'], [9, 3, 'east']]) set(x, 10, z, T(f));

step('Entrada', 'Dos dois lados da porta, ponha um muro de tijolos com uma cerca de carvalho. Cubra com 3 lajes de carvalho, a do meio meio bloco mais alta.');
for (const x of [3, 5]) { set(x, 1, 11, 'brick_wall'); set(x, 2, 11, 'oak_fence'); set(x, 3, 11, 'oak_slab[type=top]'); } set(4, 4, 11, 'oak_slab');

step('Lado esquerdo', 'No lado esquerdo, empilhe barris no canto da frente e encoste um andaime com uma lanterna. Na outra janela, faça um banco de carvalho com um vaso entre 2 colunas de cercas. Nos fundos, uma floreira de musgo com alçapões.');
set(1, 1, 10, 'barrel'); set(1, 1, 9, 'barrel'); set(1, 2, 9, 'barrel'); set(1, 1, 8, 'scaffolding'); set(1, 2, 8, 'lantern'); for (const z of [4, 6]) fill(1, 2, z, 1, 4, z, 'oak_fence'); for (const z of [4, 5, 6]) set(1, 1, z, O('east', true)); set(1, 2, 5, 'potted_fern'); set(4, 1, 1, 'moss_block'); set(4, 2, 1, 'lily_of_the_valley'); set(4, 1, 0, T('north')); set(3, 1, 1, T('west')); set(5, 1, 1, T('east')); set(7, 1, 8, 'moss_block'); set(7, 2, 8, 'fern'); set(8, 1, 8, T('east')); set(7, 1, 7, T('north')); set(7, 1, 9, T('south'));

step('Casa por dentro', 'Faça o piso de tijolos. Encoste a escada na parede dos fundos, subindo para a esquerda, até o sótão na altura 5. Embaixo, ponha a mesa de ferraria e baús perto da passagem.');
fill(3, 0, 3, 5, 0, 9, 'bricks'); fill(3, 5, 3, 5, 5, 9, SP); fill(3, 5, 3, 3, 5, 6, 'air'); [[7, 1], [6, 2], [5, 3], [4, 4], [3, 5]].forEach(([z, y]) => { set(3, y, z, S('north')); if (y > 1) set(3, y - 1, z, SP); }); set(5, 1, 9, 'smithing_table'); set(5, 1, 8, 'chest[facing=west]'); set(5, 1, 7, 'barrel'); set(5, 2, 7, 'potted_cornflower'); set(4, 4, 7, 'lantern[hanging=true]');

step('Forja por dentro', 'O piso é de pedra misturada. Ao lado do alto-forno ficam a bigorna, o caldeirão, o rebolo e um suporte de armadura. Pendure uma lanterna no teto.');
for (let x = 6; x <= 9; x++) for (let z = 3; z <= 6; z++) set(x, 0, z, mistura(x, 0, z, 'stone_bricks', 'cobblestone', 'andesite')); set(9, 1, 5, 'anvil[facing=east]'); set(9, 1, 4, 'cauldron'); set(7, 1, 4, 'grindstone[facing=west]'); set(8, 6, 5, 'spruce_fence'); set(8, 5, 5, 'lantern[hanging=true]'); set(8, 0, 7, 'cobblestone'); set(9, 0, 8, 'andesite');

step('Sótão', 'Embaixo do telhado alto cabe o quarto: a cama ciano de um lado, um andaime com um vaso no meio e uma bancada de lajes com um baú na outra ponta. Pendure uma lanterna na cumeeira.');
set(5, 6, 8, 'cyan_bed[facing=south]'); set(4, 6, 9, 'scaffolding'); set(4, 7, 9, 'potted_oxeye_daisy'); for (const x of [4, 5]) set(x, 6, 3, S('north', true)); set(4, 7, 3, 'chest[facing=south]'); set(5, 7, 3, 'lantern'); set(4, 9, 6, 'lantern[hanging=true]');
salvar();

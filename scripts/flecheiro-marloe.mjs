/* Casa do flecheiro. Fachada em z+; porta no lado direito (x+). Corpo: x 0 a 8, z 0 a 6. Campo de tiro: x 9 a 15, z 0 a 9. */
import { lajes, mistura, novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 16, id: 'flecheiro-marloe', title: 'Casa do flecheiro', summary: 'Casa com pilares em volta, telhado de lajes marcado por uma cruz e um campo de tiro cercado, com alvos de feno.', source: { url: 'https://www.youtube.com/watch?v=nW07D4eQ1qM', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;
const h = (x, z) => 14 - Math.abs(z - 3) - (Math.abs(x - 4) >> 1), ate = (x, z) => Math.ceil(h(x, z) / 2) - 1, borda = (x, z) => ((x === 0 || x === 8) && z >= 0 && z <= 6) || ((z === 0 || z === 6) && x >= 0 && x <= 8);
const P = [[0, 0], [2, 0], [6, 0], [8, 0], [0, 6], [2, 6], [6, 6], [8, 6], [0, 2], [0, 4], [8, 2], [8, 4]];

step('Doze pilares', 'A casa tem 9 de frente por 7 de fundo. Suba 12 pilares de tronco de abeto descascado: um em cada canto e outro a 1 bloco de distância dele, para os dois lados. Os pilares das pontas têm 4 de altura; os do meio das laterais chegam a 5.');
for (const [x, z] of P) fill(x, 1, z, x, ate(x, z), z, SL);

step('Paredes e janelas', 'Feche os vãos com terracota branca até o telhado. Em cada vão estreito, abra uma janela de 2 de altura. No meio da frente e dos fundos, mais uma janela de 2. No lado direito, deixe o vão do meio para a porta, 1 bloco acima do chão.');
for (let x = 0; x <= 8; x++) for (let z = 0; z <= 6; z++) if (borda(x, z) && !P.some(p => p[0] === x && p[1] === z)) fill(x, 1, z, x, ate(x, z), z, W);
for (const z of [0, 6]) for (const x of [1, 4, 7]) fill(x, 2, z, x, 3, z, V); for (const x of [0, 8]) for (const z of [1, 5]) fill(x, 2, z, x, 3, z, V); set(8, 1, 3, 'oak_planks'); set(8, 2, 3, 'spruce_door[facing=west]'); set(8, 4, 3, 'oak_trapdoor[facing=east,open=true]');

step('Telhado', 'O telhado é todo de lajes e passa 1 bloco das paredes. Ele cai meio bloco por fileira para a frente e para trás, e meio bloco a cada 2 colunas para os lados. Faça de abeto a volta de fora e uma cruz no centro; o resto é de carvalho.');
lajes(set, -1, -1, 9, 7, h, (x, z) => (x === 4 || z === 3 || x < 0 || x > 8 || z < 0 || z > 6 ? 'spruce' : mistura(x, 6, z, 'oak', 'oak', 'oak', 'oak', 'spruce')), borda); set(4, 8, 3, 'spruce_slab');

step('Fachada', 'No meio da frente, faça um palco de carvalho com 3 de largura. Nas pontas, um muro de tijolos com uma cerca de carvalho em cima. Cubra com escadas e lajes de carvalho e pendure uma lanterna no centro.');
for (const x of [3, 4, 5]) { set(x, 1, 7, 'oak_slab[type=top]'); set(x, 4, 7, 'oak_slab[type=top]'); } for (const x of [3, 5]) { set(x, 2, 7, 'brick_wall'); set(x, 3, 7, 'oak_fence'); } set(4, 3, 7, 'lantern[hanging=true]');

step('Jardineiras', 'Embaixo das janelas estreitas da frente e dos fundos, ponha um bloco de musgo com alçapões de abeto em volta e uma flor em cima. Cubra cada janela com uma laje de carvalho.');
for (const [z, o, f] of [[7, 1, 'south'], [-1, -1, 'north']]) for (const [x, b] of [[1, 'allium'], [7, 'oxeye_daisy']]) { set(x, 1, z, 'moss_block'); set(x, 2, z, b); set(x, 1, z + o, T(f)); set(x - 1, 1, z, T('west')); set(x + 1, 1, z, T('east')); set(x, 3, z, 'oak_slab[type=top]'); }

step('Porta', 'No lado direito, suba até a porta com escadas de carvalho: 3 de largura embaixo. Ao lado, encoste uma mesinha de andaime com uma lanterna e um muro de tijolos com um vaso.');
for (const z of [2, 3, 4]) set(9, 1, z, O('west')); set(9, 1, 5, 'scaffolding'); set(9, 2, 5, 'lantern'); set(10, 1, 5, 'brick_wall'); set(10, 2, 5, 'potted_red_tulip'); set(9, 1, 6, T('east'));

step('Cerca do campo', 'À direita da casa, marque o campo com 4 postes de tronco de carvalho descascado e uma laje de abeto em cima de cada um. Ligue os postes com cercas de abeto e encoste a cerca na casa nas duas pontas.');
for (const [x, z] of [[10, 9], [15, 9], [15, 4], [15, 0]]) { set(x, 1, z, 'stripped_oak_log'); set(x, 2, z, 'spruce_slab'); } for (let x = 11; x <= 14; x++) set(x, 1, 9, 'spruce_fence'); for (const z of [1, 2, 3, 5, 6, 7, 8]) set(15, 1, z, 'spruce_fence'); for (let x = 9; x <= 14; x++) set(x, 1, 0, 'spruce_fence'); for (const z of [7, 8]) set(10, 1, z, 'spruce_fence'); set(9, 1, 7, 'spruce_fence');

step('Alvos', 'Faça 2 alvos. Cada um é um muro de tijolos, uma cerca e um fardo de feno em cima. Feche o fardo com alçapões de abeto, deixando livre o lado de onde as flechas vêm.');
for (const x of [12, 14]) { set(x, 1, 7, 'brick_wall'); set(x, 2, 7, 'oak_fence'); set(x, 3, 7, 'hay_block'); set(x, 3, 8, T('south')); set(x, 4, 7, 'spruce_trapdoor[facing=north]'); set(x - 1, 3, 7, T('west')); set(x + 1, 3, 7, T('east')); }

step('Estoque', 'No fundo do campo, junte barris e baús, alguns empilhados. É onde ficam as flechas.');
set(12, 1, 1, 'barrel'); set(13, 1, 1, 'barrel'); set(14, 1, 1, 'barrel'); set(14, 1, 2, 'barrel'); set(13, 2, 1, 'barrel'); set(14, 2, 1, 'chest[facing=south]'); set(12, 2, 1, 'chest[facing=south]'); set(13, 1, 2, 'chest[facing=south]');

step('Interior', 'Faça o piso de tijolos, com 2 pilares de abeto no meio. Perto da porta, a mesa de arqueiro e um suporte de armadura. No outro lado, a cama embaixo da janela e a lareira: uma fogueira num vão de tijolos com escadas de abeto em volta.');
fill(1, 0, 1, 7, 0, 5, 'bricks'); fill(7, 1, 3, 7, 1, 3, O('east')); set(7, 1, 5, 'fletching_table'); set(6, 1, 5, 'chest[facing=north]'); set(7, 1, 1, 'armor_stand'); fill(5, 1, 1, 5, 5, 1, SL); set(4, 1, 1, 'barrel'); set(1, 1, 2, 'light_gray_bed[facing=north]'); set(2, 1, 1, 'scaffolding'); set(2, 2, 1, 'potted_cornflower');
set(3, 1, 5, 'campfire'); set(2, 1, 5, S('west')); set(4, 1, 5, S('east')); set(2, 2, 5, S('west', true)); set(4, 2, 5, S('east', true)); set(3, 3, 5, 'spruce_slab'); fill(4, 5, 3, 4, 6, 3, 'spruce_fence'); set(4, 4, 3, 'lantern[hanging=true]');
salvar();

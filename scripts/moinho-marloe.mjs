/* Moinho do fazendeiro. Frente em z+. Base 9 x 9 (x e z de 0 a 8), torre 5 x 5 (de 2 a 6), centro em (4,4). Os quatro lados são iguais: "quatro" gira o desenho da frente. */
import { novoModelo, mistura } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 8, id: 'moinho-marloe', title: 'Moinho do fazendeiro', summary: 'Moinho de vento com base de pedra, varanda em volta e quatro pás de lã branca.', source: { url: 'https://www.youtube.com/watch?v=rKsHSub5Z7s', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', CO = 'white_terracotta', V = 'glass_pane', RING = ['south', 'west', 'north', 'east'];
/* desenha com p(x, y, z, bloco) olhando a frente (z = 8); '{0}' é o lado de fora, '{2}' o de dentro */
const quatro = f => { for (let k = 0; k < 4; k++) f((x, y, z, b) => { let a = x - 4, c = z - 4; for (let i = 0; i < k; i++) [a, c] = [-c, a]; set(a + 4, y, c + 4, b.replace(/\{(\d)\}/g, (_, n) => RING[(+n + k) % 4])); }, k); };
const pedra = (x, y, z) => mistura(x, y, z, 'stone_bricks', 'stone_bricks', 'cobblestone');

step('Oito pilares', 'Marque um contorno de 11 por 11. Um bloco para dentro dele, suba 2 pilares de tronco de abeto descascado em cada lado, com 4 de altura e 3 blocos de distância entre os dois. Em cima de cada um ponha uma escada de abeto subindo para o centro e ligue cada par com uma viga de escadas na altura 4.');
quatro(p => { for (const x of [2, 6]) { for (let y = 1; y <= 4; y++) p(x, y, 8, SL); p(x, 5, 8, 'spruce_stairs[facing={2}]'); } for (const x of [3, 4, 5]) p(x, 4, 8, 'spruce_stairs[facing={2},half=top]'); });

step('Paredes de pedra', 'Um bloco atrás dos pilares, faça um quadrado de 7 por 7 com 4 de altura, misturando tijolos de pedra e pedregulho. Deixe o vão da porta na frente e uma janela de 1 vidro no meio dos outros lados.');
for (let y = 1; y <= 4; y++) for (let i = 1; i <= 7; i++) for (const [x, z] of [[i, 1], [i, 7], [1, i], [7, i]]) set(x, y, z, pedra(x, y, z));
set(4, 1, 7, 'spruce_door[facing=north]'); for (const [x, z] of [[4, 1], [1, 4], [7, 4]]) set(x, 2, z, V);

step('Troncos da torre', 'Nos 4 cantos de dentro, encostados na pedra, suba troncos de abeto descascado com 13 blocos. Eles atravessam a casa toda e viram os cantos da torre.');
for (const x of [2, 6]) for (const z of [2, 6]) fill(x, 1, z, x, 13, z, SL);

step('Cantos da base', 'Em cada canto, por fora, ponha 2 muros de tijolos com 2 cercas de abeto em cima de cada um. Cubra com lajes de carvalho em degraus até encostar na parede.');
quatro(p => { for (const [x, z] of [[1, 8], [0, 7]]) { p(x, 1, z, 'brick_wall'); p(x, 2, z, 'spruce_fence'); p(x, 3, z, 'spruce_fence'); p(x, 4, z, 'oak_slab[type=top]'); } p(0, 4, 8, 'oak_slab'); p(1, 5, 7, 'oak_planks'); });

step('Piso e varanda', 'Na altura 4, faça o piso de tábuas de carvalho, com um vão de 1 bloco para a escada de mão. Entre os pilares, em cima da parede de pedra, ponha alçapões de acácia em pé como parapeito.');
fill(3, 4, 3, 5, 4, 5, 'oak_planks'); for (const i of [3, 4, 5]) for (const [x, z] of [[i, 2], [i, 6], [2, i], [6, i]]) set(x, 4, z, 'oak_planks'); set(4, 4, 2, 'air');
quatro(p => { for (const x of [3, 4, 5]) p(x, 5, 7, 'acacia_trapdoor[facing={0},open=true]'); });

step('Cobertura da varanda', 'Nos cantos, suba 2 muros de tijolos em cima da madeira. Na altura 7, faça uma volta de lajes de carvalho apoiada neles e ligue os troncos da torre com lajes de abeto.');
quatro(p => { for (const y of [6]) p(1, y, 7, 'brick_wall'); p(1, 7, 7, 'oak_slab'); for (const x of [2, 3, 4, 5, 6]) p(x, 7, 7, 'oak_slab[type=top]'); for (const x of [3, 4, 5]) p(x, 7, 6, 'spruce_slab[type=top]'); });
for (const x of [3, 5]) fill(x, 5, 2, x, 6, 2, 'spruce_planks'); set(4, 6, 2, V);

step('Paredes da torre', 'Da altura 8 até a 13, feche os lados entre os troncos com terracota branca. Na frente deixe um vão de 2 com cerca. Nos lados e atrás, faça janelas de 3 de altura, com alçapões de abeto como venezianas.');
quatro((p, k) => { for (const x of [3, 4, 5]) for (let y = 8; y <= 13; y++) p(x, y, 6, CO); if (k) for (let y = 9; y <= 11; y++) p(4, y, 6, V); if (k) for (const x of [3, 5]) for (const y of [9, 10]) p(x, y, 7, 'spruce_trapdoor[facing={0},open=true]'); });
fill(4, 8, 6, 4, 9, 6, 'spruce_fence');

step('Telhado', 'O telhado é uma cúpula baixa. Faça uma volta de lajes de abeto 1 bloco para fora da torre, na altura 13. Em cima, uma camada de 5 por 5 e depois uma de 3 por 3, trocando algumas peças por carvalho.');
quatro(p => { for (let x = 2; x <= 6; x++) p(x, 13, 7, 'spruce_slab[type=top]'); });
for (let x = 2; x <= 6; x++) for (let z = 2; z <= 6; z++) set(x, 14, z, mistura(x, 14, z, 'spruce_slab', 'spruce_slab', 'oak_slab'));
for (let x = 3; x <= 5; x++) for (let z = 3; z <= 5; z++) set(x, 14, z, mistura(x, 15, z, 'spruce_planks', 'spruce_planks', 'oak_planks')); fill(4, 15, 3, 4, 15, 5, 'spruce_slab'); fill(3, 15, 4, 5, 15, 4, 'spruce_slab');

step('Eixo', 'Na altura 11, no meio da frente, passe um tronco de carvalho deitado: 1 bloco na parede e 3 para fora. Ponha um botão na ponta.');
fill(4, 11, 6, 4, 11, 9, 'oak_log[axis=z]'); set(4, 11, 10, 'spruce_button[facing=south]'); for (const x of [3, 5]) set(x, 11, 7, 'spruce_button[facing=south]');

const pa = (k, z, lista, b) => { for (const [u, v] of lista) { let [a, c] = [u, v]; for (let i = 0; i < k; i++) [a, c] = [c, -a]; set(4 + a, 11 + c, z, b); } };
const cercas = [[0, 1], [0, 2], [0, 3], [-1, 3], [-1, 4], [-1, 5], [-2, 5], [-2, 6], [-3, 6], [-3, 7]], la = [[-1, 1], [-1, 2], [-2, 3], [-2, 4], [-3, 5], [-4, 6], [-4, 7]];
step('Armação das pás', 'Encostada no eixo, faça a armação de cercas de abeto. Cada braço sobe 3 cercas e vira 1 para o lado, e repete encurtando até a altura 7. Os 4 braços são o mesmo desenho girado.');
for (let k = 0; k < 4; k++) pa(k, 8, cercas, 'spruce_fence');
step('Lã das pás', 'Ponha lã branca na frente da armação, 1 bloco para o lado: 2 blocos, 2 blocos, 1 bloco e 2 blocos, sempre avançando 1. Atrás dela, repita os 5 primeiros blocos mais 1 para o lado, para dar volume.');
for (let k = 0; k < 4; k++) { pa(k, 9, la, 'white_wool'); pa(k, 8, la.slice(0, 5).map(([u, v]) => [u - 1, v]), 'white_wool'); }

step('Interior', 'Embaixo, faça o piso de tijolos, com 2 composteiras e baús dos lados da escada de mão. No andar da varanda, outra escada de mão, presa numa coluna de tábuas, leva até a torre. Na torre, um rebolo de pedra vira a mó, com um poste de cerca descendo do eixo.');
fill(2, 0, 2, 6, 0, 6, 'bricks'); fill(4, 1, 2, 4, 4, 2, 'ladder[facing=south]'); fill(2, 5, 5, 2, 7, 5, 'spruce_planks'); fill(3, 5, 5, 3, 8, 5, 'ladder[facing=east]');
for (const x of [3, 5]) { set(x, 1, 2, 'composter'); set(x, 2, 2, 'chest[facing=south]'); } set(6, 1, 3, 'barrel'); set(2, 1, 5, 'gray_bed[facing=north]'); set(6, 1, 5, 'crafting_table'); set(6, 2, 5, 'lantern');
fill(3, 8, 3, 5, 8, 5, 'spruce_slab'); fill(3, 8, 5, 3, 8, 5, 'ladder[facing=east]'); set(4, 9, 4, 'smooth_stone'); set(4, 10, 4, 'spruce_fence'); fill(4, 11, 4, 4, 11, 5, 'oak_log[axis=z]'); set(5, 5, 5, 'hay_block'); set(5, 5, 3, 'lantern');
salvar();

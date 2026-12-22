/* Casa do bobo (nitwit). Frente em z+. Contorno 9 x 7 com os cantos cortados: x 0 a 8, z 0 a 6. Cumeeira no eixo x, em z = 3. */
import { novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 20, id: 'bobo-marloe', title: 'Casa do bobo', summary: 'Casinha de cantos cortados, com base de tijolos, telhado que levanta em cima da porta e janelas floridas.', source: { url: 'https://www.youtube.com/watch?v=rYLKzZVQ5Hs', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`, B = (f, t) => `brick_stairs[facing=${f}${t ? ',half=top' : ''}]`;

step('Pilares dos cantos', 'O contorno tem 9 por 7, mas sem os 4 blocos dos cantos. No lugar de cada canto, suba 2 pilares de tronco de abeto descascado, na diagonal um do outro, com 4 de altura. Na frente e atrás ficam 5 blocos livres; nas laterais, 3.');
for (const [x, z] of [[1, 0], [0, 1], [7, 0], [8, 1], [0, 5], [1, 6], [7, 6], [8, 5]]) fill(x, 1, z, x, 4, z, SL);

step('Paredes', 'Entre os pilares, ponha uma fileira de tijolos no chão e terracota branca até a altura 4. Na frente, no meio, suba mais 1 bloco: ali o telhado é mais alto.');
for (const z of [0, 6]) { fill(2, 1, z, 6, 1, z, 'bricks'); fill(2, 2, z, 6, 4, z, W); } for (const x of [0, 8]) { fill(x, 1, 2, x, 1, 4, 'bricks'); fill(x, 2, 2, x, 5, 4, W); } fill(3, 5, 6, 5, 5, 6, W);

step('Porta e janelas', 'A porta de abeto fica à direita do centro. À esquerda dela, abra uma janela de 2 de altura. Nas laterais, uma janela de 3 de altura no meio. Nos fundos, 2 janelas de 2.');
set(5, 1, 6, 'spruce_door[facing=north]'); fill(3, 2, 6, 3, 3, 6, V); for (const x of [0, 8]) fill(x, 2, 3, x, 4, 3, V); for (const x of [3, 5]) fill(x, 2, 0, x, 3, 0, V);

step('Telhado', 'O telhado sobe 1 bloco por fileira, com escadas, a partir da altura 4, e termina numa faixa plana de lajes com 3 de largura. Passe 1 bloco das paredes. As pontas e a primeira fileira são de abeto; o miolo, de carvalho.');
const m = (a, d) => (!d || d === 4 || a < 1 || a > 7 ? 'spruce' : 'oak');
telhados(set, [{ eixo: 'x', c: 3, alt: [7, 7, 6, 5, 4], de: -1, ate: 9, laje: false, mat: m }]); for (let x = -1; x <= 9; x++) for (const z of [2, 4]) set(x, 7, z, m(x, 1) + '_slab');

step('Telhado da porta', 'Na frente, o telhado se levanta em cima da porta. Troque a beirada por lajes: 3 no meio, na altura 5; depois desça meio bloco de cada lado, duas vezes. Atrás delas, apoie mais 3 lajes de carvalho.');
fill(2, 4, 7, 6, 4, 7, 'air'); for (const x of [3, 4, 5]) { set(x, 5, 7, 'spruce_slab[type=top]'); set(x, 6, 6, 'oak_slab'); set(x, 5, 6, W); } for (const x of [2, 6]) { set(x, 5, 7, 'spruce_slab'); set(x, 5, 6, 'oak_stairs[facing=north]'); } for (const x of [1, 7]) set(x, 4, 7, 'spruce_slab[type=top]');

step('Cumeeira', 'Em cima da faixa plana, ponha blocos de abeto separados por 1 vão. Nas duas pontas, a cumeeira avança 1 bloco para fora com uma laje.');
for (const x of [1, 3, 5, 7]) set(x, 8, 3, 'spruce_slab[type=double]'); for (const [x, x2, f] of [[-1, -2, 'east'], [9, 10, 'west']]) { set(x, 8, 3, 'spruce_slab[type=double]'); set(x2, 8, 3, 'spruce_slab[type=top]'); set(x2, 7, 3, S(f, true)); }

step('Empenas', 'Nas duas laterais, feche o triângulo com terracota até encostar no telhado.');
for (const x of [0, 8]) { fill(x, 5, 1, x, 5, 5, W); fill(x, 5, 0, x, 5, 0, 'spruce_stairs[facing=south]'); fill(x, 5, 6, x, 5, 6, 'spruce_stairs[facing=north]'); fill(x, 6, 2, x, 6, 4, W); set(x, 4, 3, V); }

step('Entrada', 'Dos dois lados da porta, ponha um muro de tijolos com 2 cercas de abeto. Cubra com 3 lajes de carvalho e pendure uma lanterna no meio, presa por uma corrente.');
for (const x of [4, 6]) { set(x, 1, 7, 'brick_wall'); fill(x, 2, 7, x, 3, 7, 'spruce_fence'); } for (const x of [4, 5, 6]) set(x, 4, 7, 'oak_slab'); set(5, 3, 7, 'lantern[hanging=true]'); fill(2, 2, 7, 2, 3, 7, T('south', 'oak'));

step('Floreiras das laterais', 'Embaixo de cada janela lateral, faça um peitoril de lajes de tijolos com 3 de largura, apoiado em escadas de tijolos. Suba uma cerca de abeto em cada ponta e cubra com lajes de carvalho, a do meio mais alta. Ponha vasos com flores.');
for (const [x, f] of [[-1, 'east'], [9, 'west']]) { for (const z of [2, 3, 4]) { set(x, 1, z, z === 3 ? 'brick_slab[type=top]' : B(f, true)); set(x, 4, z, z === 3 ? 'oak_slab[type=top]' : 'oak_slab'); } for (const z of [2, 4]) fill(x, 2, z, x, 3, z, 'spruce_fence'); set(x, 2, 3, x < 0 ? 'potted_allium' : 'potted_lily_of_the_valley'); }

step('Fundos', 'Atrás, ponha alçapões de abeto dos lados das 2 janelas, como venezianas. No canto, empilhe toras de carvalho com uma fogueira ao lado.');
for (const x of [2, 4, 6]) fill(x, 2, -1, x, 3, -1, T('north')); set(-1, 1, 0, 'oak_log[axis=x]'); set(0, 1, 0, 'oak_log[axis=x]'); set(0, 2, 0, 'oak_log[axis=x]'); set(0, 1, -1, 'oak_log[axis=z]'); set(-1, 1, -1, 'campfire');

step('Sala do bobo', 'Faça o piso de troncos de carvalho descascados. No centro, um tapete ciano. A cama ciano fica embaixo da janela da direita e as estantes de livros no canto. Do outro lado, a fornalha, a bancada e um suporte de armadura.');
fill(2, 0, 1, 6, 0, 5, 'stripped_oak_log'); fill(1, 0, 1, 1, 0, 5, 'stripped_oak_log'); fill(7, 0, 1, 7, 0, 5, 'stripped_oak_log'); fill(3, 1, 2, 5, 1, 4, 'cyan_carpet'); set(7, 1, 3, 'cyan_bed[facing=north]'); set(7, 1, 1, 'barrel'); set(7, 2, 1, 'potted_fern'); set(7, 1, 5, 'bookshelf'); set(7, 2, 5, 'bookshelf'); set(6, 1, 1, 'bookshelf'); set(6, 2, 1, 'potted_cornflower');
set(1, 1, 2, 'crafting_table'); set(1, 1, 3, 'furnace[facing=east]'); set(1, 1, 5, 'armor_stand'); set(2, 1, 5, O('south')); set(1, 1, 1, 'chest[facing=south]'); set(4, 6, 3, 'iron_chain'); set(4, 5, 3, 'lantern[hanging=true]');
salvar();

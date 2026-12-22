/* Casa do pastor. Porta em z+. Corpo: x 0 a 10, z 0 a 6. Cumeeira em x = 5, no eixo z. Cercado das ovelhas nos fundos (z -1 a -5). */
import { mistura, novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 12, id: 'pastor-marloe', title: 'Casa do pastor', summary: 'Casa larga com telhado suave em listras, sala com tear e um cercado de ovelhas aberto para dentro.', source: { url: 'https://www.youtube.com/watch?v=YWsnUTvFpYI', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;

step('Pilares', 'Marque um contorno de 15 de largura e deixe 2 blocos de folga em cada lado. Na frente e atrás, ponha 4 pilares de tronco de abeto descascado: os das pontas com 4 de altura e os do meio com 6. Entre as pontas e o meio ficam 2 blocos; no centro, 3. A casa tem 7 de fundo, com mais 2 pilares de 4 em cada lateral.');
for (const z of [0, 6]) { for (const x of [0, 10]) fill(x, 1, z, x, 4, z, SL); for (const x of [3, 7]) fill(x, 1, z, x, 6, z, SL); } for (const x of [0, 10]) for (const z of [2, 4]) fill(x, 1, z, x, 4, z, SL);

step('Telhado', 'O telhado é bem suave: sobe só meio bloco por fileira. Use lajes, alternando a metade de baixo e a de cima, e passe 1 bloco das paredes em toda a volta. As pontas são de abeto, com 1 bloco de espessura. O miolo é de carvalho.');
for (let k = 0; k <= 6; k++) { const y = 5 + (k >> 1), topo = k % 2; for (const x of k === 6 ? [5] : [k - 1, 11 - k]) for (let z = -1; z <= 7; z++) { const ponta = z < 1 || z > 5, m = ponta || k < 2 ? 'spruce' : 'oak'; if (ponta && topo) set(x, y, z, SP); else { set(x, y, z, `${m}_slab${topo ? '[type=top]' : ''}`); if (ponta && k) set(x, y - 1, z, 'spruce_slab[type=top]'); } } }

step('Cumeeira', 'No alto, ponha lajes de abeto uma sim e uma não.');
for (let z = -1; z <= 7; z += 2) set(5, 8, z, 'spruce_slab[type=double]');

const altura = x => { const k = Math.min(x + 1, 11 - x); return 4 + (k >> 1) - (k % 2 ? 0 : 1) ; };
const empena = z => { for (let x = 1; x <= 9; x++) if (x !== 3 && x !== 7) fill(x, 1, z, x, altura(x), z, W); };
step('Frente', 'Feche a frente com terracota branca até encostar no telhado. A porta de abeto fica no centro, 1 bloco acima do chão. Acima dela, abra uma janela estreita. De cada lado, uma janela de 2 de altura encostada no pilar do meio.');
empena(6); set(5, 1, 6, 'oak_planks'); set(5, 2, 6, 'spruce_door[facing=north]'); set(5, 5, 6, V); set(5, 6, 6, 'oak_trapdoor[facing=south,open=true]'); for (const x of [2, 8]) fill(x, 2, 6, x, 3, 6, V);

step('Laterais', 'Nas duas laterais, ponha terracota embaixo, uma tábua, um vidro e outra tábua nos vãos das pontas. O vão do meio é todo de terracota.');
for (const x of [0, 10]) { fill(x, 1, 3, x, 4, 3, W); for (const z of [1, 5]) { set(x, 1, z, W); set(x, 2, z, SP); set(x, 3, z, V); set(x, 4, z, SP); } }

step('Fundos abertos', 'Atrás, feche os lados com terracota e uma janela de cada lado. Deixe o centro aberto, com 3 de largura por 4 de altura, para as ovelhas entrarem. Arredonde o vão com escadas de abeto de cabeça para baixo e abra uma janelinha em cima.');
empena(0); fill(4, 1, 0, 6, 4, 0, 'air'); set(4, 4, 0, S('west', true)); set(6, 4, 0, S('east', true)); set(5, 4, 0, 'spruce_slab[type=top]'); set(5, 6, 0, 'oak_trapdoor[facing=north,open=true]'); for (const x of [2, 8]) fill(x, 2, 0, x, 3, 0, V);

step('Entrada', 'Na frente da porta, faça um degrau de carvalho. Dos dois lados, ponha um muro de tijolos com uma cerca em cima e cubra com escadas e lajes de abeto. Pendure uma lanterna à direita.');
for (const x of [4, 6]) { set(x, 1, 7, 'oak_planks'); set(x, 2, 7, 'brick_wall'); set(x, 3, 7, 'oak_fence'); } set(5, 1, 7, 'oak_slab[type=top]'); set(5, 1, 8, O('north')); for (const x of [4, 5, 6]) set(x, 4, 7, S('north')); set(7, 4, 7, 'oak_fence'); set(7, 3, 7, 'lantern[hanging=true]');

step('Barris e floreiras', 'À esquerda da porta, empilhe barris com uma fogueira apagada ao lado. À direita, faça uma floreira de musgo com alçapões de carvalho. Nas laterais, uma floreira de 3 blocos sobre uma base de tijolos, com alçapões de abeto.');
set(1, 1, 7, 'barrel'); set(2, 1, 7, 'barrel'); set(1, 2, 7, 'barrel'); set(0, 1, 7, 'campfire[lit=false]'); fill(1, 2, 6, 1, 3, 6, W); for (const x of [1, 9]) fill(x, 3, 7, x, 4, 7, T('south')); set(8, 1, 7, SP); set(8, 2, 7, 'moss_block'); set(8, 3, 7, 'blue_orchid'); set(8, 2, 8, T('south', 'oak')); set(9, 2, 7, T('east', 'oak'));
for (const [x, f] of [[-1, 'west'], [11, 'east']]) { const o = f === 'east' ? 1 : -1; for (const [z, b] of [[2, 'cornflower'], [3, 'oxeye_daisy'], [4, 'dandelion']]) { set(x, 1, z, z === 3 ? 'brick_slab[type=top]' : 'bricks'); set(x, 2, z, 'moss_block'); set(x, 3, z, b); set(x + o, 2, z, T(f)); } set(x, 2, 1, T('north')); set(x, 2, 5, T('south')); }

step('Cercado', 'Nos fundos, faça o cercado com cercas de carvalho em degraus: largo perto da casa e com 5 blocos de frente na ponta. Suba 2 postes de 3 cercas com um alçapão em cima e uma lanterna. Ponha vasos nos cantos da ponta, fardos de feno e manchas de terra no chão.');
const F = 'oak_fence'; for (const m of [x => x, x => 10 - x]) { for (const [x, z] of [[1, -1], [1, -2], [1, -3], [1, -4], [2, -4], [3, -4], [3, -5], [4, -5]]) set(m(x), 1, z, F); fill(m(2), 1, -2, m(2), 3, -2, F); set(m(2), 4, -2, 'spruce_trapdoor[facing=north]'); set(m(3), 4, -2, 'spruce_trapdoor[facing=north]'); set(m(3), 3, -2, 'lantern[hanging=true]'); set(m(3), 2, -5, 'potted_poppy'); } set(5, 1, -5, 'oak_fence_gate[facing=north]');
set(8, 1, -3, 'hay_block'); set(7, 1, -3, 'hay_block'); set(8, 2, -3, 'hay_block'); for (const [x, z] of [[4, -1], [5, -2], [6, -3], [4, -3], [5, 0], [5, 1]]) set(x, 0, z, 'coarse_dirt'); set(3, 1, -3, 'composter');

step('Sala', 'Faça o piso de tijolos, com um pouco de terra perto do cercado. Em volta de uma mesa coberta de carpete ciano, monte sofás com escadas de carvalho. O tear, o baú e os rolos de lã ficam do outro lado.');
for (let x = 1; x <= 9; x++) for (let z = 1; z <= 5; z++) set(x, 0, z, z === 1 && x > 3 && x < 7 ? mistura(x, 0, z, 'coarse_dirt', 'bricks') : 'bricks');
set(5, 1, 5, O('south')); set(2, 1, 3, 'scaffolding'); set(2, 2, 3, 'cyan_carpet'); for (const z of [2, 3, 4]) set(1, 1, z, O('west')); set(2, 1, 5, O('south')); set(1, 1, 5, 'barrel'); set(1, 1, 1, 'barrel'); set(1, 2, 1, 'potted_fern');
set(9, 1, 5, 'loom[facing=west]'); set(9, 1, 4, 'chest[facing=west]'); set(8, 1, 5, 'white_wool'); set(9, 1, 1, 'green_bed[facing=south]'); set(9, 2, 5, 'light_gray_wool'); for (const x of [3, 7]) { set(x, 6, 3, 'spruce_fence'); set(x, 5, 3, 'lantern[hanging=true]'); }
salvar();

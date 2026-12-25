/* Casa de zumbificação do Kianix. x = 0..10 (largura), z = 0 (fundo) .. 15 (frente), y = 0 é a grama. O piso da casa fica em y = 3.
   A planta vem do quadro de medidas do vídeo: colunas em x = 0, 5, 10 e z = 0, 5, 10, 15, em volta de uma base de 9 x 14. */
import { writeFileSync } from 'node:fs';
import { mistura } from './modelo.mjs';
const steps = [], map = new Map(); let s = -1; const DX = 5, DZ = 3;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b: b.startsWith('stripped_spruce') && bark(x, y, z) ? b.replace('stripped_spruce', 'oak') : b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
/* troncos que no fim ficam com casca (carvalho): pé dos pilares, alto das colunas da casa, meio de algumas vigas */
const edge = x => x === 0 || x === 10, bark = (x, y, z) => ((edge(x) || x === 5) && z % 5 === 0 && y < 3) || (y > 5 && y < 8 && (edge(x) && z <= 10 || x === 5 && z === 0) && z % 5 === 0) || (y === 3 && (edge(x) && [2, 3, 7, 8].includes(z) || z === 0 && [2, 3, 7, 8].includes(x))) || (y === 9 && z === 15 && [3, 4, 6, 7].includes(x));
const has = (x, y, z) => map.has(`${x},${y},${z}`), free = (x, y, z, b) => { if (!has(x, y, z)) set(x, y, z, b); };
const FL = { east: 'west', west: 'east', left: 'right', right: 'left' }, two = (x, y, z, b) => { set(x, y, z, b); if (x !== 5) set(10 - x, y, z, b.replace(/(facing|hinge)=(\w+)/g, (_, k, v) => `${k}=${FL[v] ?? v}`)); };
const L = 'stripped_spruce_log', LX = L + '[axis=x]', LZ = L + '[axis=z]', B = 'stripped_birch_log', O = 'oak_log', SB = 'stone_bricks', ST = 'spruce_stairs', D = 'dark_oak_planks';
/* buracos da base: trilho que sobe e mecanismos. Já ficam abertos no desenho */
const hole = new Set(['2,2,13', '2,1,14', '2,2,14', '2,2,4', '2,1,4', '2,1,3', '2,1,2', '2,2,2', '2,2,3', '2,2,6', '2,2,10', '1,2,7', '1,2,8', '9,2,7', '9,2,8']);
const R = (x, y, z) => (x === 1 || x === 9 || z === 1 || z === 14 ? mistura(x, y, z, 'stone', 'stone', SB, 'mossy_stone_bricks', 'cobblestone', SB) : 'stone');

/* ---------- casa ---------- */
step('Base', 'Faça uma base de pedra de 14 por 9, com 2 de altura. Por fora, misture tijolos de pedra, tijolos com musgo e pedregulho. No desenho, os buracos do trilho e do mecanismo já aparecem abertos: você pode encher tudo e cavar depois.');
each(1, 9, x => each(1, 14, z => each(1, 2, y => { if (!hole.has(`${x},${y},${z}`)) set(x, y, z, R(x, y, z)); })));
step('Pilares', 'Em volta da base, encostados nela, ponha 10 pilares de tronco com 3 de altura, os 2 de baixo de carvalho com casca e o de cima de abeto descascado: 4 em cada lado, e mais 1 no meio da frente e 1 no meio de trás. Entre eles sobram 4 blocos.');
const PZ = [0, 5, 10, 15], posts = [...PZ.flatMap(z => [[0, z], [10, z]]), [5, 0], [5, 15]]; for (const [x, z] of posts) each(1, 3, y => set(x, y, z, L));
step('Escada', 'No lado direito, perto da frente, faça uma escada de 2 de largura com 3 degraus: misture escadas de pedra, de tijolos de pedra e de pedregulho. De cada lado dela, troncos que descem junto.');
const kinds = ['stone_brick_stairs', 'mossy_stone_brick_stairs', 'stone_stairs', 'cobblestone_stairs', 'mossy_stone_brick_stairs', 'stone_brick_stairs']; let n0 = 0;
each(0, 2, i => { each(12, 13, z => { each(1, 2 - i, y => set(10 + i, y, z, 'stone')); set(10 + i, 3 - i, z, `${kinds[n0++]}[facing=west]`); }); for (const z of [11, 14]) each(1, 3 - i, y => set(10 + i, y, z, L)); });
step('Piso', 'Em cima da base, faça o piso. Na varanda, 5 fileiras de tijolos de pedra. Na parte de dentro, 9 por 9 de tijolos de tufo com um desenho de tufo polido e tufo entalhado, e 1 magnetita no centro.');
const chis = new Set(['2,2', '5,2', '8,2', '2,5', '8,5', '2,8', '5,8', '8,8', '4,4', '6,4', '4,6', '6,6']);
each(1, 9, x => each(1, 14, z => { if (x === 2 && z > 11 || ['2,2', '2,4', '8,4', '8,3', '8,2'].includes(`${x},${z}`)) return; const k = `${x},${z}`, ring = (x === 2 || x === 8) && z >= 2 && z <= 8 || (z === 2 || z === 8) && x >= 2 && x <= 8;
  set(x, 3, z, z > 9 ? SB : k === '5,5' ? 'lodestone' : chis.has(k) ? 'chiseled_tuff' : ring || k === '2,3' || k === '2,6' ? 'polished_tuff' : 'tuff_bricks'); }));
step('Borda do piso', 'Ligue os pilares na altura do piso. Em volta da casa, com troncos deitados. Na varanda, com escadas de abeto de cabeça para baixo.');
for (const z of [1, 2, 3, 4, 6, 7, 8, 9]) two(0, 3, z, LZ); for (const x of [1, 2, 3, 4]) two(x, 3, 0, LX); each(11, 14, z => set(0, 3, z, `${ST}[facing=east,half=top]`)); each(1, 4, x => two(x, 3, 15, `${ST}[facing=north,half=top]`));
step('Colunas da casa', 'Suba os pilares da casa mais 5 blocos de abeto descascado, com 2 de carvalho com casca perto do alto: 3 na frente, no fim da varanda, 3 atrás e 1 no meio de cada lado. Ligue o alto com troncos deitados.');
for (const [x, z] of [[0, 0], [5, 0], [10, 0], [0, 5], [10, 5], [0, 10], [5, 10], [10, 10]]) each(4, 8, y => set(x, y, z, L)); each(1, 4, x => { two(x, 8, 0, LX); two(x, 8, 10, LX); }); for (const z of [1, 2, 3, 4, 6, 7, 8, 9]) two(0, 8, z, LZ);
step('Parede da frente', 'Feche a frente com tronco de bétula descascado e 1 fileira de abeto embaixo. À direita, 1 porta dupla de abeto. À esquerda, 1 janela com 2 alçapões de carvalho e, do lado, um vão por onde passa o trilho: no alto dele, 2 cercas de abeto. Deixe vazio embaixo das cercas.');
each(1, 9, x => { if (x === 5) return; each(4, 7, y => { if (x === 2 && y === 4 || (x === 7 || x === 8) && y < 6) return; if ((x === 2 || x === 3) && (y === 5 || y === 6)) { set(x, y, 10, x === 2 ? 'spruce_fence' : 'oak_trapdoor[facing=south,open=true]'); return; } set(x, y, 10, y === 4 ? LX : B); }); });
for (const [x, h] of [[7, 'left'], [8, 'right']]) for (const [y, k] of [[4, 'lower'], [5, 'upper']]) set(x, y, 10, `spruce_door[facing=north,half=${k},hinge=${h}]`);
step('Paredes dos lados', 'Feche os 2 lados com bétula. Na parte da frente, deixe 1 janela de 2 por 2 em cada lado: 2 cercas de abeto e 2 alçapões de carvalho.');
for (const z of [1, 2, 3, 4, 6, 7, 8, 9]) each(4, 7, y => { if ((z === 7 || z === 8) && (y === 5 || y === 6)) two(0, y, z, z === 7 ? 'spruce_fence' : 'oak_trapdoor[facing=west,open=true]'); else two(0, y, z, B); });
step('Parede de trás', 'Feche o fundo inteiro com bétula, sem janela.');
each(1, 4, x => each(4, 7, y => two(x, y, 0, B)));
step('Varanda', 'Suba 1 tronco nos 3 pilares da frente. Entre eles, cercas e portões de abeto. Em cima de cada pilar, 3 muros de tijolos de barro e, nos cantos, 1 tronco.');
for (const x of [0, 5, 10]) { set(x, 4, 15, L); each(5, 7, y => set(x, y, 15, 'mud_brick_wall')); set(x, 8, 15, L); } for (const x of [1, 2, 3, 4]) two(x, 4, 15, x === 1 || x === 4 ? 'spruce_fence' : 'spruce_fence_gate[facing=south]'); each(11, 14, z => set(0, 4, z, z === 11 || z === 14 ? 'spruce_fence' : 'spruce_fence_gate[facing=west]'));
step('Triângulo da frente', 'Em cima da varanda, 1 fileira de troncos deitados e, no meio, 1 coluna que sobe até 15 de altura. De cada lado, bétula em degraus: 1, 2 e 4 blocos de altura.');
const gable = z => { each(1, 9, x => set(x, 9, z, LX)); each(z ? 9 : 9, 15, y => set(5, y, z, L)); [[2, 1], [3, 2], [4, 4]].forEach(([x, h]) => each(10, 9 + h, y => two(x, y, z, B))); }; gable(15);
step('Segundo andar', 'Faça o chão do segundo andar em cima da varanda: 9 por 4, com troncos de bétula deitados. Ele também é o teto da varanda.');
each(1, 9, x => each(11, 14, z => set(x, 9, z, B + '[axis=x]')));
step('Triângulo de trás', 'Atrás, repita o triângulo da frente em cima da parede. Ponha também 1 fileira de troncos deitados em cima da parede da frente da casa, onde começa o segundo andar.');
gable(0); each(1, 9, x => set(x, 9, 10, LX));
/* perfil do telhado: altura do alto de cada coluna */
step('Contorno do telhado', 'Um bloco para fora da frente e do fundo, faça a borda com escadas, tábuas e lajes de abeto, subindo dos 2 lados até o meio. No alto do meio, a borda avança para fora, como um chifre. Dê também uma volta de lajes no beiral.');
for (const [z, o, i] of [[16, 1, 'north'], [-1, -1, 'south']]) {
  two(0, 9, z, `${ST}[facing=east]`); two(1, 10, z, 'spruce_planks'); two(1, 9, z, `${ST}[facing=west,half=top]`); two(2, 12, z, 'spruce_slab'); two(2, 11, z, 'spruce_planks'); two(2, 10, z, `${ST}[facing=west,half=top]`);
  two(3, 14, z, 'spruce_slab'); two(3, 13, z, 'spruce_planks'); two(3, 12, z, `${ST}[facing=west,half=top]`); two(4, 16, z, `${ST}[facing=east]`); two(4, 15, z, 'spruce_planks'); two(4, 14, z, `${ST}[facing=west,half=top]`);
  set(5, 15, z, LZ); set(5, 16, z, `${ST}[facing=${i},half=top]`); set(5, 17, z, 'spruce_planks'); set(5, 18, z, 'spruce_planks'); set(5, 18, z + o, `${ST}[facing=${i},half=top]`); set(5, 19, z, 'spruce_slab'); set(5, 19, z + o, `${ST}[facing=${i}]`); set(5, 19, z + 2 * o, 'spruce_slab[type=top]');
  each(-1, 11, x => { if (!has(x, 8, z)) set(x, 8, z, 'spruce_slab[type=top]'); });
}
each(0, 15, z => two(-1, 8, z, 'spruce_slab[type=top]'));
step('Telhado', 'Entre as 2 bordas, feche o telhado com carvalho-escuro: 1 fileira de escadas embaixo e tábuas até o meio, acompanhando a borda. Espalhe lajes em cima das fileiras, em grupos, para o telhado ficar irregular.');
each(0, 15, z => { two(0, 9, z, 'dark_oak_stairs[facing=east]'); two(1, 10, z, D); two(2, 11, z, D); each(12, 13, y => two(3, y, z, D)); each(14, 15, y => two(4, y, z, D)); each(16, 18, y => set(5, y, z, D));
  for (const x of [2, 3, 4]) for (const X of [x, 10 - x]) if (mistura(X, x, Math.floor((z + x) / 3), 1, 1, 0)) set(X, 8 + 2 * x, z, 'dark_oak_slab'); if (z % 5 < 2) set(5, 19, z, 'dark_oak_slab'); });

/* ---------- decoração de fora ---------- */
step('Barris e vasos', 'No meio dos 2 lados, 2 barras de ferro no lugar da pedra, como uma janela de porão. Encoste nas paredes de baixo barris, vasos decorados e uma mesa de andaime. Embaixo da varanda, faça uma churrasqueira: 1 barril, 1 alçapão em cima e 1 fogueira do lado.');
for (const z of [7, 8]) two(1, 2, z, 'iron_bars'); for (const [x, z] of [[11, 8], [-1, 6], [-1, 12], [2, -1], [8, -1]]) set(x, 1, z, 'decorated_pot'); for (const [x, z, f] of [[-1, 13, 'west'], [-1, 14, 'west'], [3, -1, 'north'], [-1, 7, 'west']]) set(x, 1, z, `barrel[facing=${f}]`); set(7, 1, -1, 'scaffolding'); set(6, 1, 16, 'scaffolding'); set(4, 1, 16, 'barrel[facing=up]'); set(4, 2, 16, 'spruce_trapdoor[facing=south]'); set(7, 1, 16, 'barrel[facing=south]'); set(8, 1, 16, 'decorated_pot'); set(3, 1, 16, 'campfire'); set(3, 2, 16, 'spruce_trapdoor[facing=south,half=top]');
step('Detalhes de madeira', 'Nos cantos da escada, 1 cerca de abeto em cada tronco. Embaixo das janelas, 1 floreira de alçapões de abeto. Na borda do piso, alçapões em pé nos pilares.');
for (const z of [11, 14]) { set(11, 3, z, 'spruce_fence'); set(12, 2, z, 'spruce_fence'); set(13, 1, z, 'spruce_fence'); } for (const z of [7, 8]) { set(-1, 4, z, 'spruce_trapdoor[facing=west,half=top]'); set(11, 4, z, 'spruce_trapdoor[facing=east,half=top]'); }
for (const z of [0, 5, 10, 15]) { set(-1, 3, z, 'spruce_trapdoor[facing=west,open=true]'); if (z < 10) set(11, 3, z, 'spruce_trapdoor[facing=east,open=true]'); } for (const x of [0, 5, 10]) { set(x, 3, 16, 'spruce_trapdoor[facing=south,open=true]'); set(x, 3, -1, 'spruce_trapdoor[facing=north,open=true]'); }
step('Poste', 'Do lado esquerdo da frente, 1 poste: 2 muros de tijolos de barro, 5 cercas de abeto e 1 braço no alto com 1 lanterna.');
each(1, 2, y => set(-1, y, 18, 'mud_brick_wall')); each(3, 6, y => set(-1, y, 18, 'spruce_fence')); set(-1, 7, 18, 'spruce_fence'); set(0, 7, 18, 'spruce_fence'); set(0, 6, 18, 'lantern[hanging=true]');
step('Chaminé', 'Atrás da casa, no lado direito, faça a chaminé: 2 por 2 de pedra, pedregulho, andesito e tijolos de pedra, passando pelo beiral. Lá em cima ela fica 1 bloco mais larga, apoiada em muros de andesito. Ponha 1 fogueira no topo, com escadas de andesito em volta, e folhas embaixo.');
const Q = (x, y, z) => mistura(x, y, z, 'stone', SB, 'cobblestone', 'andesite', 'mossy_stone_bricks', 'stone'); each(1, 14, y => each(11, 12, x => each(1, 2, z => set(x, y, z, Q(x, y, z))))); each(1, 3, y => { set(11, y, 3, Q(11, y, 3)); if (y < 3) set(13, y, 1, Q(13, y, 1)); }); each(1, 5, y => set(13, y, 2, Q(13, y, 2)));
each(1, 2, i => { set(10 + i, 11, 0, 'andesite_wall'); set(10 + i, 11, 3, 'andesite_wall'); set(13, 11, i, 'andesite_wall'); each(12, 14, y => { set(10 + i, y, 0, Q(10 + i, y, 0)); set(10 + i, y, 3, Q(10 + i, y, 3)); set(13, y, i, Q(13, y, i)); }); }); for (const [x, z] of [[13, 0], [13, 3]]) each(13, 14, y => set(x, y, z, Q(x, y, z)));
set(11, 15, 1, 'campfire'); set(12, 15, 1, 'andesite_stairs[facing=west]'); set(12, 15, 2, 'andesite_stairs[facing=north]'); set(11, 15, 2, 'andesite_stairs[facing=north]'); set(11, 15, 0, 'andesite_stairs[facing=south]'); for (const [x, y, z] of [[11, 1, 4], [12, 1, 3], [12, 2, 3], [12, 1, 4], [11, 5, 3], [11, 6, 3], [11, 7, 3], [11, 6, 4]]) set(x, y, z, mistura(x, y, z, 'birch_leaves', 'oak_leaves'));

/* ---------- sistema ---------- */
step('Buraco do zumbi', 'Dentro da casa, à esquerda, perto do fundo, cave 3 de fundo em 3 blocos seguidos, da parede para a frente. No primeiro, embaixo, 1 pistão grudento virado para cima com 1 pedra em cima. O espaço de cima é onde o zumbi fica.');
set(2, 1, 2, 'sticky_piston[facing=up]'); set(2, 2, 2, 'stone');
step('Botão do zumbi', 'Do lado do pistão, 1 comparador. Depois dele, 1 lâmpada de cobre, 1 observador olhando para cima e, no nível do piso, 1 bloco musical. Clique no bloco musical: a lâmpada muda e o pistão levanta ou abaixa o zumbi. No Bedrock, use 1 lâmpada de redstone com 1 alavanca no lugar do bloco musical.');
set(2, 1, 4, 'copper_bulb'); set(2, 2, 4, 'observer[facing=up]'); set(2, 3, 4, 'note_block'); set(2, 1, 3, 'comparator[facing=south]'); set(2, 2, 3, 'stone');
step('Lançador de poções', 'Do lado direito, na mesma linha, tire 3 blocos do piso. Ponha 1 bloco musical, 1 observador olhando para ele e 1 pó de redstone no último. Em cima do pó, 1 observador olhando para baixo, e sobre ele 1 ejetor virado para a esquerda. Mais acima, 1 funil e 1 baú duplo para as poções de fraqueza. No Bedrock, faça a mesma troca.');
set(8, 3, 4, 'note_block'); set(8, 3, 3, 'observer[facing=south]'); set(8, 3, 2, 'redstone_wire'); set(8, 4, 2, 'observer[facing=down]'); set(8, 5, 2, 'dispenser[facing=west]'); set(8, 6, 2, 'hopper'); set(8, 7, 2, 'chest[facing=west,type=right]'); set(8, 7, 3, 'chest[facing=west,type=left]');
step('Lugar dos aldeões', 'Entre os 2 mecanismos cabem 5 aldeões lado a lado. Atrás deles, 1 fileira de troncos deitados com 1 botão de bétula em cima de cada um. Feche os 2 lados com tijolos de pedra, sem tampar o zumbi do lado do primeiro aldeão.');
each(2, 8, x => set(x, 4, 1, LX)); each(3, 7, x => set(x, 5, 1, 'birch_button[face=floor,facing=south]')); for (const x of [1, 9]) each(4, 7, y => set(x, y, 2, SB)); each(5, 6, y => set(2, y, 1, SB)); each(5, 7, y => set(8, y, 1, SB));
step('Portal', 'Na frente, 2 colunas de tronco, uma de cada lado. Encostado nas paredes, 1 tijolo de pedra entalhado embaixo e 1 em cima, com 2 cercas de abeto entre eles. Ligue as colunas com uma fileira de escadas de cabeça para baixo.');
each(4, 6, y => two(2, y, 3, L)); set(2, 7, 3, LX); for (const x of [1, 9]) { for (const y of [4, 7]) set(x, y, 3, 'chiseled_stone_bricks'); each(5, 6, y => set(x, y, 3, 'spruce_fence')); } each(3, 7, x => set(x, 6, 3, `${ST}[facing=north,half=top]`));
step('Proteção dos aldeões', 'Em cima dos 5 lugares, 5 vidros pretos e, sobre eles, 5 pistões grudentos virados para baixo. Quando eles descem, o vidro separa o zumbi dos aldeões.');
each(3, 7, x => { set(x, 6, 2, 'black_stained_glass'); set(x, 7, 2, 'sticky_piston[facing=down]'); set(x, 7, 1, SB); });
step('Alavanca dos pistões', 'Na frente dos pistões, 1 fileira de tijolos de pedra com 1 alavanca no meio. Em cima dos pistões, 5 pós de redstone, e mais 1 em cima do bloco da alavanca. Esconda a fiação com uma fileira de tijolos de pedra na frente.');
each(3, 7, x => { set(x, 7, 3, SB); set(x, 8, 2, 'redstone_wire'); if (x !== 5) set(x, 8, 3, SB); }); set(5, 8, 3, 'redstone_wire'); set(5, 7, 4, 'lever[face=wall,facing=south]');
step('Trilhos dos aldeões', 'No lugar de cada aldeão, 1 trilho elétrico apontado para os troncos do fundo. O botão de trás empurra o carrinho para fora na hora de ir embora.');
each(3, 7, x => set(x, 4, 2, 'powered_rail[shape=north_south]'));
step('Trilho de dentro', 'Do primeiro lugar, puxe o trilho para a frente, contorne o bloco musical e siga reto até o vão da parede. No caminho vai 1 trilho elétrico: embaixo do piso dele, cave e ponha 1 tocha de redstone.');
each(3, 4, z => set(3, 4, z, 'rail[shape=north_south]')); set(3, 4, 5, 'rail[shape=north_west]'); set(2, 4, 5, 'rail[shape=south_east]'); set(2, 4, 6, 'powered_rail[shape=north_south]'); set(2, 2, 6, 'redstone_torch'); each(7, 9, z => set(2, 4, z, 'rail[shape=north_south]'));
step('Trilho de fora', 'No vão da parede, 1 trilho elétrico com 1 tocha de redstone embaixo do piso. Na varanda, o trilho desce por um buraco de 1 de largura, passa embaixo da borda da frente e chega na grama. Termine com 2 trilhos elétricos e 1 alavanca. Os aldeões entram e saem por aqui, em carrinhos.');
set(2, 4, 10, 'powered_rail[shape=north_south]'); set(2, 2, 10, 'redstone_torch'); set(2, 4, 11, 'rail[shape=north_south]'); each(12, 14, z => set(2, 15 - z, z, 'rail[shape=ascending_north]')); set(2, 1, 15, 'rail[shape=north_south]'); each(16, 17, z => set(2, 1, z, 'powered_rail[shape=north_south]')); set(1, 1, 16, 'lever[face=floor,facing=north,powered=true]');

/* ---------- decoração de dentro ---------- */
step('Lanternas', 'Prenda 1 cerca de abeto no alto de cada coluna do meio, com 1 lanterna embaixo. Pendure mais 2 na varanda, 1 no segundo andar e 1 embaixo da cumeeira.');
for (const x of [1, 9]) { set(x, 7, 5, 'spruce_fence'); set(x, 6, 5, 'lantern[hanging=true]'); set(x, 8, 13, 'iron_chain'); set(x, 7, 13, 'lantern[hanging=true]'); } set(5, 15, 12, 'iron_chain'); set(5, 14, 12, 'lantern[hanging=true]'); set(5, 15, 5, 'iron_chain'); set(5, 14, 5, 'lantern[hanging=true]');
step('Acabamento de dentro', 'Dê uma volta de escadas de abeto de cabeça para baixo no alto das paredes de dentro. No meio da parede da frente, 1 escada de mão até o segundo andar, com portões de abeto como guarda-corpo.');
each(1, 9, x => { if (x !== 5) set(x, 8, 9, `${ST}[facing=south,half=top]`); if (x > 0) free(x, 8, 4, `${ST}[facing=north,half=top]`); }); each(6, 8, z => two(1, 8, z, `${ST}[facing=west,half=top]`)); each(5, 9, y => set(5, y, 9, 'ladder[facing=north]')); each(1, 4, x => two(x, 10, 10, 'spruce_fence_gate[facing=north]'));
step('Plantas', 'Ao lado da porta e nos cantos, vasos decorados com 1 bambu e folhas de azaleia florida em cima. Na varanda, mais 2 vasos entre a janela e a porta.');
for (const [x, z] of [[1, 9], [9, 9], [4, 11]]) { set(x, 4, z, 'decorated_pot'); set(x, 5, z, 'bamboo'); each(6, z === 11 ? 7 : 6, y => set(x, y, z, 'flowering_azalea_leaves')); } set(5, 4, 11, 'decorated_pot'); set(5, 5, 11, 'fern'); for (const x of [7, 8]) set(x, 4, 9, 'oak_pressure_plate');
step('Cantinho de poções', 'No segundo andar, encostado no triângulo da frente, ponha 2 barris, estantes e 1 baú do End. No meio, 1 suporte de poções em cima de 1 treliça de cobre. Dos lados, 1 fornalha e 1 bancada. É aqui que você faz as poções de fraqueza.');
two(4, 10, 14, 'barrel[facing=north]'); two(3, 10, 14, 'chiseled_bookshelf[facing=north]'); two(4, 11, 14, 'chiseled_bookshelf[facing=north]'); two(4, 12, 14, 'bookshelf'); set(5, 12, 14, 'ender_chest[facing=north]'); set(5, 11, 14, 'spruce_slab[type=top]'); set(5, 10, 13, 'weathered_copper_grate'); set(5, 11, 13, 'brewing_stand'); set(2, 10, 12, 'furnace[facing=east]'); set(8, 10, 12, 'crafting_table');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/casa-zumbificacao.json', import.meta.url), JSON.stringify({ ordem: 114, farm: true, id: 'casa-zumbificacao', title: 'Casa de zumbificação', summary: 'Casa medieval para transformar até 5 aldeões em zumbis de uma vez, curar todos e ganhar descontos nas trocas. Os aldeões chegam de carrinho, e as poções de fraqueza saem de um ejetor. Serve para Java e Bedrock.', source: { url: 'https://www.youtube.com/watch?v=gBYNWOVMWdY', author: 'Kianix' },
  doubts: ['Use só na dificuldade Difícil. Segundo o autor, na Fácil o aldeão sempre morre, na Normal morre metade das vezes, e na Difícil nenhum morre.', 'Falta no desenho o zumbi: prenda 1 no buraco e dê um nome com etiqueta para ele não sumir. Você também precisa de 5 carrinhos, poções arremessáveis de fraqueza e maçãs douradas.', 'O desenho mostra a versão para Java. No Bedrock, troque os 2 blocos musicais por lâmpadas de redstone com alavanca.', 'O vídeo não tem narração. As lajes do telhado, a mistura de pedras, a chaminé e os enfeites pequenos são aproximados. Faltam as placas de abeto, o estandarte e a flor de esporos.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|half=upper/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

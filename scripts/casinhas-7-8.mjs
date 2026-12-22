/* Casas pequenas 7 e 8 da vila das planícies. Frentes em z+, rua na frente. A casa 8 começa em x = 10. */
import { novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 6, id: 'casinhas-7-8', title: 'Casinhas de vila 7 e 8', summary: 'Duas casas pequenas da vila das planícies, uma com porta dupla e outra com janela no telhado.', source: { url: 'https://www.youtube.com/watch?v=oZ1sC-WolrE', author: 'Peachester' } });
const OL = 'oak_log', OX = 'oak_log[axis=x]', OZ = 'oak_log[axis=z]', C = 'cobblestone', OK = 'oak_planks', V = 'glass_pane', S = f => `oak_stairs[facing=${f}]`, X = 10;

step('Casa 7: piso e pilares', 'Faça um piso de 4 por 3 com tábuas de carvalho e um tronco em cada canto. Por fora de cada canto, na diagonal, suba um pilar de tronco com 4 blocos.');
fill(1, 1, 1, 4, 1, 3, OK); for (const x of [1, 4]) for (const z of [1, 3]) set(x, 1, z, OL); for (const x of [0, 5]) for (const z of [0, 4]) fill(x, 1, z, x, 4, z, OL);

step('Casa 7: paredes', 'Feche os lados com 2 fileiras de pedregulho, uma de tronco deitado com a janela no meio e mais uma de pedregulho. Na frente e atrás, continue subindo: uma fileira de 4 blocos e outra de 2. A porta dupla fica no centro da frente, com 4 escadas de pedregulho como degrau e uma tocha de cada lado.');
for (const x of [0, 5]) { fill(x, 1, 1, x, 4, 3, C); fill(x, 3, 1, x, 3, 3, OZ); set(x, 3, 2, V); }
for (const z of [0, 4]) { fill(1, 1, z, 4, 5, z, C); fill(1, 3, z, 4, 3, z, OX); fill(2, 6, z, 3, 6, z, C); }
fill(2, 3, 0, 3, 3, 0, V); fill(2, 2, 4, 3, 3, 4, 'air'); set(2, 2, 4, 'oak_door[facing=north]'); set(3, 2, 4, 'oak_door[facing=north]'); fill(1, 1, 5, 4, 1, 5, 'cobblestone_stairs[facing=north]'); for (const x of [1, 4]) set(x, 3, 5, 'wall_torch[facing=south]');

step('Casa 7: telhado', 'Use escadas de carvalho, começando 1 bloco para fora dos lados, na altura do topo dos pilares. São 4 fileiras de cada lado, que se encontram no meio. O telhado passa 1 bloco na frente e 1 atrás.');
for (let k = 0; k < 4; k++) { fill(-1 + k, 4 + k, -1, -1 + k, 4 + k, 5, S('east')); fill(6 - k, 4 + k, -1, 6 - k, 4 + k, 5, S('west')); }

step('Casa 7: interior', 'Encoste uma cama amarela na parede, ponha uma escada como cadeira e um baú no canto.');
set(1, 2, 2, 'yellow_bed[facing=north]'); set(4, 2, 1, 'chest[facing=west]'); set(4, 2, 3, S('east')); set(1, 2, 3, S('west'));

step('Casa 8: piso e pilares', 'Deixe 4 blocos de espaço e faça outro piso, de 3 por 3. Nos cantos, por fora, suba pilares de tronco com 5 blocos.');
fill(X + 1, 1, 1, X + 3, 1, 3, OK); for (const x of [0, 4]) for (const z of [0, 4]) fill(X + x, 1, z, X + x, 5, z, OL);

step('Casa 8: paredes', 'Feche os 4 lados com pedregulho até a altura dos pilares, com uma janela de 1 bloco no meio de cada parede. Na frente e atrás, a fileira de cima é de tronco deitado, com mais uma de pedregulho sobre ela. Coloque a porta, 3 escadas como degrau e uma tocha acima da porta.');
for (const x of [0, 4]) { fill(X + x, 1, 1, X + x, 5, 3, C); set(X + x, 3, 2, V); } for (const z of [0, 4]) { fill(X + 1, 1, z, X + 3, 4, z, C); fill(X + 1, 5, z, X + 3, 5, z, OX); fill(X + 1, 6, z, X + 3, 6, z, C); }
set(X + 2, 3, 0, V); set(X + 2, 2, 4, 'oak_door[facing=north]'); set(X + 2, 4, 5, 'wall_torch[facing=south]'); fill(X + 1, 1, 5, X + 3, 1, 5, 'cobblestone_stairs[facing=north]');

step('Casa 8: telhado com janelas', 'Faça a primeira fileira de escadas por fora, na altura do topo dos pilares. Na segunda, abra uma janela no meio de cada lado, entre dois blocos de tábua, e cubra com uma fileira mais alta. No topo, complete o centro com tábuas e as pontas com lajes.');
fill(X - 1, 5, -1, X - 1, 5, 5, S('east')); fill(X + 5, 5, -1, X + 5, 5, 5, S('west')); fill(X, 6, -1, X, 6, 5, S('east')); fill(X + 4, 6, -1, X + 4, 6, 5, S('west'));
for (const x of [0, 4]) { set(X + x, 6, 1, OK); set(X + x, 6, 3, OK); set(X + x, 6, 2, V); }
fill(X + 1, 7, -1, X + 3, 7, 5, 'oak_slab'); fill(X + 1, 7, 1, X + 3, 7, 3, OK); fill(X, 7, 1, X, 7, 3, S('east')); fill(X + 4, 7, 1, X + 4, 7, 3, S('west'));

step('Casa 8: interior e canteiro', 'Dentro cabe uma cama branca. Do lado de fora, encoste um canteiro de 3 blocos: água no meio e terra arada com trigo dos lados.');
set(X + 1, 2, 2, 'white_bed[facing=north]'); set(X + 5, 0, 2, 'water'); for (const z of [1, 3]) { set(X + 5, 0, z, 'farmland'); set(X + 5, 1, z, 'wheat'); }

step('Rua', 'Na frente das casas, passe a pá na grama para fazer uma rua de 3 blocos de largura.');
fill(-2, 0, 7, X + 6, 0, 9, 'dirt_path');
salvar();

/* Casa de fazendeiro com moinho. Frente (moinho) em z+, varanda em x+. Medidas escritas no vídeo: base 9x7, torre 9, paredes 4-5-6-7, horta 9x7. */
import { novoModelo, mistura, copa } from './modelo.mjs';
const { step, set, fill, walls, salvar } = novoModelo({ ordem: 4, id: 'fazenda-moinho', title: 'Fazenda com moinho', summary: 'Casa de aldeão para quatro moradores, com torre de moinho, varanda e duas hortas.', source: { url: 'https://www.youtube.com/watch?v=WLNoQNabowM', author: 'SheraNom' } });
const DB = 'deepslate_bricks', DS = f => `deepslate_brick_stairs[facing=${f}]`, SS = f => `spruce_stairs[facing=${f}]`, OL = 'oak_log', SO = 'stripped_oak_log', OK = 'oak_planks';
const pedra = (x, y, z) => set(x, y, z, mistura(x, y, z, 'cobblestone', 'stone_bricks'));

step('Base e piso', 'Marque um retângulo de 9 por 7 com tijolos de ardósia. À direita, some uma varanda de 2 por 5, com uma escada no meio da borda. Preencha o piso e faça no centro um tapete de lã vermelha de 4 por 3.');
fill(0, 1, 0, 8, 1, 6, DB); fill(9, 1, 1, 10, 1, 5, DB); set(10, 1, 3, DS('west')); fill(2, 1, 2, 5, 1, 4, 'red_wool');

step('Torre do moinho', 'À esquerda, erga uma torre oca de 3 por 3 com 9 blocos de altura, misturando pedregulho e tijolos de pedra. Abra uma janela de cada lado, perto do topo, com uma escada normal e outra de cabeça para baixo. Encoste um pilar de apoio na esquerda.');
for (let y = 1; y <= 9; y++) for (let x = -2; x <= 0; x++) for (let z = 3; z <= 5; z++) if (x !== -1 || z !== 4) pedra(x, y, z);
for (const [x, f] of [[-2, 'east'], [0, 'west']]) { set(x, 7, 4, `stone_brick_stairs[facing=${f}]`); set(x, 8, 4, `stone_brick_stairs[facing=${f},half=top]`); }
pedra(-3, 1, 4); pedra(-3, 2, 4); set(-3, 3, 4, 'stone_brick_stairs[facing=east]'); pedra(-1, 1, 2); pedra(-1, 2, 2); set(-1, 3, 2, 'stone_brick_stairs[facing=south]');

step('Telhado da torre', 'Cubra a torre com escadas de abeto em anéis: o primeiro de 5 por 5, um bloco para fora, o segundo de 3 por 3 e uma laje no centro. Ao lado das janelas vão alçapões de abeto.');
for (const [r, y] of [[2, 10], [1, 11]]) { fill(-1 - r, y, 4 - r, -1 + r, y, 4 - r, SS('south')); fill(-1 - r, y, 4 + r, -1 + r, y, 4 + r, SS('north')); fill(-1 - r, y, 5 - r, -1 - r, y, 3 + r, SS('east')); fill(-1 + r, y, 5 - r, -1 + r, y, 3 + r, SS('west')); }
set(-1, 12, 4, 'spruce_slab'); for (const z of [3, 5]) { set(-3, 8, z, 'spruce_trapdoor[facing=west,open=true]'); set(1, 8, z, 'spruce_trapdoor[facing=east,open=true]'); }

step('Paredes', 'Sobre a base, levante paredes de 4 blocos com tábuas de carvalho e tronco descascado. Ponha troncos com casca nos cantos e no meio dos lados compridos. Nos lados curtos, suba em degraus: 4, 5, 6, 7, 6, 5 e 4 blocos.');
const parede = (x, y, z) => set(x, y, z, mistura(x, z, Math.floor(y / 3), OK, SO, OK));
for (const z of [0, 6]) for (let x = 0; x <= 8; x++) for (let y = 2; y <= 5; y++) x % 4 ? parede(x, y, z) : set(x, y, z, OL);
[5, 6, 7, 6, 5].forEach((h, i) => { for (let y = 2; y <= h + 1; y++) { parede(8, y, i + 1); if (i < 2) parede(0, y, i + 1); } });
for (const [x, z] of [[3, 6], [6, 6]]) set(x, 3, z, 'glass_pane'); set(8, 6, 3, 'glass_pane'); set(3, 3, 0, 'glass_pane'); set(8, 2, 3, 'oak_door[facing=west]');

step('Telhado da casa', 'As duas primeiras fileiras de cada lado e as bordas são de escadas de tijolos de ardósia. O miolo é de escadas de abeto. No topo, deite uma linha de troncos de carvalho que sai para fora e alterne lajes de abeto em cima.');
for (let k = 0; k < 4; k++) for (let x = -1; x <= 9; x++) {
  const borda = k < 2 || x === -1 || x === 9, y = 5 + k;
  set(x, y, -1 + k, (borda ? DS : SS)('south'));
  if (!(x <= 0 && k > 1)) set(x, y, 7 - k, (borda ? DS : SS)('north'));
}
fill(1, 9, 3, 10, 9, 3, 'oak_log[axis=x]'); set(9, 9, 3, DB); set(9, 10, 3, 'deepslate_brick_slab'); fill(-1, 9, 2, 0, 9, 2, DB); for (const x of [1, 3, 5, 7]) set(x, 10, 3, 'spruce_slab');

step('Janela do telhado', 'No lado da frente, abra um vão na terceira fileira do telhado. Feche com um alçapão em pé e ponha uma laje em cima e uma escada de cada lado.');
set(6, 7, 5, 'spruce_trapdoor[facing=south,open=true]'); set(6, 8, 5, 'spruce_slab'); set(5, 7, 5, SS('east')); set(7, 7, 5, SS('west'));

step('Pás do moinho', 'Na frente da torre, na altura da janela, ponha um tronco descascado saindo 2 blocos. Em volta dele vão 4 cercas. As pás são escadas de quartzo em diagonal, 2 em cada canto, ligadas por cercas.');
fill(-1, 8, 6, -1, 8, 7, 'stripped_oak_log[axis=z]');
for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(-1 + dx, 8 + dy, 7, 'spruce_fence');
for (const [dx, dy, f] of [[1, 1, 'west'], [-1, 1, 'east'], [1, -1, 'west'], [-1, -1, 'east']]) for (const n of [1, 2]) { set(-1 + dx * n, 8 + dy * n, 7, `quartz_stairs[facing=${dy > 0 ? f : f === 'west' ? 'east' : 'west'}${dy > 0 ? ',half=top' : ''}]`); }

step('Varanda', 'Cerque a varanda com cercas de abeto, deixando livre a entrada. Nos cantos da frente, suba postes de cerca até a altura do telhado e cubra com 2 fileiras de fogueiras apagadas. Pendure um fardo de feno por correntes na ponta do tronco da cumeeira.');
for (const z of [1, 5]) { fill(10, 2, z, 10, 4, z, 'spruce_fence'); set(9, 2, z, 'spruce_fence'); } for (const z of [2, 4]) set(10, 2, z, 'spruce_fence');
fill(9, 5, 1, 10, 5, 5, 'campfire[lit=false]'); fill(11, 9, 3, 11, 9, 3, 'oak_log[axis=x]'); fill(11, 7, 3, 11, 8, 3, 'iron_chain'); set(11, 6, 3, 'hay_block');

step('Fachada da frente', 'Encoste na parede uma jardineira: 3 blocos de terra arada com alçapões na frente e trigo em cima. Ao lado vão flores, composteiras com um vaso e uma escada no canto. Pendure lanternas no beiral e espalhe folhas pelo telhado. Use composteira no lugar de barril, que criaria um pescador.');
for (const x of [2, 3, 4]) { set(x, 1, 7, 'farmland'); set(x, 2, 7, 'wheat'); set(x, 1, 8, 'oak_trapdoor[facing=south,open=true]'); }
set(1, 1, 7, 'composter'); set(1, 2, 7, 'potted_red_tulip'); set(5, 1, 7, 'poppy'); set(6, 1, 7, 'composter'); set(7, 1, 7, 'composter'); set(7, 2, 7, 'composter'); set(6, 2, 7, 'potted_oxeye_daisy'); set(8, 1, 7, DS('north'));
for (const x of [1, 8]) set(x, 4, 7, 'lantern[hanging=true]'); set(5, 4, 7, 'oak_leaves'); set(4, 4, 7, 'oak_leaves'); set(1, 7, 6, 'oak_leaves'); set(2, 7, 6, 'oak_leaves'); set(1, 8, 5, 'oak_leaves'); set(4, 6, 7, 'oak_leaves'); set(9, 7, 5, 'oak_leaves');

step('Parede de trás', 'Faça 3 apoios com um bloco e uma escada de ardósia, e uma cerca em cima de cada um. Entre eles, cubra com alçapões de abeto logo abaixo do beiral. Decore com escadas de mão, trepadeiras, feno, composteiras e flores.');
for (const x of [0, 4, 8]) { set(x, 1, -1, DB); set(x, 2, -1, DS('south')); fill(x, 3, -1, x, 4, -1, 'spruce_fence'); }
for (const x of [1, 2, 3, 5, 6, 7]) set(x, 4, -1, 'spruce_trapdoor[half=top]'); fill(5, 1, -1, 5, 3, -1, 'ladder[facing=north]'); fill(6, 2, -1, 6, 3, -1, 'vine[facing=north]'); set(6, 1, -1, 'composter'); set(7, 1, -1, 'poppy'); set(1, 1, -1, 'hay_block'); set(2, 1, -1, 'hay_block'); set(1, 2, -1, 'hay_block'); set(3, 1, -1, 'poppy');

step('Horta grande', 'Atrás da casa, cave um retângulo de 9 por 7 e faça a borda com troncos de carvalho. Dentro, coloque 2 blocos de água, are a terra e plante cenouras e batatas em faixas.');
walls(0, 0, -11, 8, 0, -5, OL); for (let x = 1; x < 8; x++) for (let z = -10; z < -5; z++) { if (z === -8 && (x === 2 || x === 6)) { set(x, 0, z, 'water'); continue; } set(x, 0, z, 'farmland'); set(x, 1, z, z % 2 ? 'carrots' : 'potatoes'); }

step('Horta do moinho', 'Em volta da torre, faça um muro baixo e irregular com blocos, escadas e lajes de pedra. Dentro dele, um bloco de água no centro molha a terra arada. Plante trigo.');
const anel = [[-3, 6], [-4, 6], [-5, 6], [-6, 7], [-7, 8], [-7, 9], [-7, 10], [-6, 11], [-5, 12], [-4, 12], [-3, 12], [-2, 12], [-1, 11], [0, 10], [0, 9], [0, 8]];
anel.forEach(([x, z], i) => { const b = ['cobblestone', 'stone_brick_slab', 'stone_bricks', 'cobblestone_slab', 'stone_brick_stairs[facing=east]', 'cobblestone', 'cobblestone_stairs[facing=west]'][i % 7]; set(x, 1, z, b); if (i % 5 === 0) set(x, 2, z, 'cobblestone_slab'); });
for (let z = 7; z <= 11; z++) for (let x = -6; x <= -1; x++) { if (anel.some(([a, b]) => a === x && b === z) || (z === 7 && x < -5) || (z === 11 && x > -2)) continue; if (x === -3 && z === 9) { set(x, 0, z, 'water'); continue; } set(x, 0, z, 'farmland'); set(x, 1, z, 'wheat'); }
set(-2, 0, 6, 'farmland'); set(-2, 1, 6, 'wheat');

step('Árvore e jardim', 'À esquerda da torre, faça uma árvore com troncos de carvalho e galhos de cerca de abeto, e cubra com folhas. Espalhe grama e flores, e troque alguns blocos do chão por terra grossa e caminho. Esta parte é livre.');
fill(-6, 1, 1, -6, 6, 1, OL); set(-7, 1, 1, OL); set(-6, 1, 2, OL); set(-5, 1, 1, 'oak_log[axis=x]'); set(-5, 5, 1, 'spruce_fence'); set(-7, 5, 1, 'spruce_fence'); const livre = (x, y, z) => !(x === -6 && z === 1 && y <= 6) && !(x >= -3 && z >= 2) && y > 3;
copa(set, -6, 7, 1, 3, 2, 3, 'oak_leaves', livre); copa(set, -8, 5, 0, 2, 1, 2, 'oak_leaves', livre); set(-5, 2, 1, 'lantern');
for (const [x, z] of [[9, 8], [6, 9], [3, 9], [-8, 7], [-3, 14], [11, 6], [12, 1], [9, -2], [-2, -1], [-4, -3], [10, -6], [-2, -8]]) set(x, 1, z, 'short_grass'); for (const [x, z] of [[11, 7], [-8, 3], [5, 9]]) set(x, 1, z, 'poppy');
for (const [x, z] of [[11, 3], [12, 3], [12, 4], [12, 5], [11, 5], [12, 6], [12, 7], [11, 8], [10, 8]]) set(x, 0, z, 'dirt_path'); for (const [x, z] of [[4, 9], [7, 9], [11, 1], [9, 7], [2, -3], [6, -3], [-2, 0], [-4, 4]]) set(x, 0, z, 'coarse_dirt');

step('Interior', 'Ponha 4 camas com a cabeceira nas paredes compridas e um baú entre cada par. Perto da porta vão as composteiras, que dão a profissão de fazendeiro. Complete as laterais do teto com escadas de abeto de cabeça para baixo e pendure as luzes.');
for (const x of [1, 3]) { set(x, 2, 2, 'red_bed[facing=north]'); set(x, 2, 4, 'red_bed[facing=south]'); } set(2, 2, 1, 'chest[facing=south]'); set(2, 2, 5, 'chest[facing=north]');
for (const z of [1, 5]) { fill(5, 2, z, 6, 2, z, 'composter'); fill(1, 5, z, 7, 5, z, `spruce_stairs[facing=${z === 1 ? 'north' : 'south'},half=top]`); set(7, 4, z, 'iron_chain'); set(7, 3, z, 'lantern[hanging=true]'); } set(5, 3, 1, 'potted_poppy'); set(4, 8, 3, 'lantern[hanging=true]');
salvar();

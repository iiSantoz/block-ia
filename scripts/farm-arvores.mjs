/* Farm automática de árvores do armun, com a serraria de cima (parte 2: https://www.youtube.com/watch?v=afOBPzVKd7k).
   x para a direita, z para a frente; y = 0 é o piso da sala, 22 blocos abaixo da grama.
   No fim, confere a contagem com a lista de materiais mostrada no vídeo. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(), key = (x, y, z) => `${x},${y},${z}`; let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; };
/* na escrita, y = 0 é o primeiro espaço livre acima do piso; no arquivo, o piso é que fica em 0 */
const set = (x, y, z, b) => map.set(key(x, y + 1, z), { x, y: y + 1, z, b, s }), get = (x, y, z) => map.get(key(x, y + 1, z));
/* a sala das máquinas foi medida a partir da coluna 1 */
const M = (x, y, z, b) => set(x - 1, y, z, b), P = 'polished_andesite', LAJE = 'polished_andesite_slab[type=top]', V = 'glass', FIO = 'redstone_wire';
const N = b => b.includes('[') ? b.replace(']', ',natural=true]') : `${b}[natural=true]`, agua = (x, y, z, level) => set(x, y, z, level ? `water[level=${level}]` : 'water');
const each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };

step('Escavar a sala', 'Tudo fica embaixo da terra. O piso escuro do desenho é a planta da sala: cave essa forma com 22 blocos de altura, contando da grama até o piso. A parte da esquerda tem 10 por 13 blocos e é a das máquinas. A da direita tem 10 por 9 e é onde os troncos caem. O corredor fininho de 1 bloco, no fundo, é o caminho dos itens. Ilumine bem para não nascer monstro.');
const sala = new Set(), dug = (x, z) => sala.add(`${x},${z}`); each(0, 9, x => each(2, 14, z => dug(x, z))); each(10, 19, x => each(3, 11, z => dug(x, z))); each(0, 2, z => dug(7, z)); dug(6, 0);
for (const k of sala) { const [x, z] = k.split(',').map(Number); set(x, -1, z, N('deepslate')); }

step('Elevador do jogador', 'No canto esquerdo do fundo, abra duas passagens de 2 de altura e suba um poço de 1 bloco até a grama em cada uma. O da esquerda serve para descer: no fundo, uma laje alagada, que segura a queda. O da direita serve para subir: areia das almas no chão, dois portões de cerca abertos na porta e água no poço. Encha com alga até o topo, para toda a água virar fonte, e depois tire a alga.');
each(-1, 3, x => { each(0, 4, y => { set(x, y, -1, N('stone')); if (x % 2) set(x, y, 0, N('stone')); if (x % 2 || y > 1) set(x, y, 1, N('stone')); }); });
set(0, -1, 1, N('deepslate')); set(2, -1, 1, N('deepslate')); set(0, -1, 0, 'polished_andesite_slab[waterlogged=true]'); set(2, -1, 0, 'soul_sand');
each(0, 1, y => set(2, y, 1, 'spruce_fence_gate[facing=south,open=true]')); each(0, 4, y => set(2, y, 0, N('water')));

step('Canal dos itens', 'São três trechos, cada um 1 bloco mais fundo, com um balde de água no começo. Primeiro: na parede da direita, 9 blocos com 1 de fundura e água na ponta da frente. Segundo: 8 blocos ao longo da parede do fundo, com 2 de fundura. Terceiro: 3 de fundura, dobrando no corredor até o fim dele.');
const fundo = (x, y, z) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) each(y, -2, h => { const o = get(x + a, h, z + b); if (!o) set(x + a, h, z + b, N('stone')); }); if (!get(x, y - 1, z)) set(x, y - 1, z, N('stone')); each(y + 1, -1, h => map.delete(key(x, h + 1, z))); };
const trecho = (pts, y) => pts.forEach(([x, z], i) => { map.delete(key(x, 0, z)); agua(x, y, z, i); });
const c1 = [11, 10, 9, 8, 7, 6, 5, 4].map(z => [19, z]), c2 = [18, 17, 16, 15, 14, 13, 12, 11].map(x => [x, 3]), c3 = [[10, 3], [9, 3], [8, 3], [7, 3], [7, 2], [7, 1], [7, 0], [6, 0]];
trecho(c1, -1); map.delete(key(19, 0, 3)); set(19, -2, 3, N('stone')); trecho(c2, -2); trecho(c3, -3);

step('Elevador dos itens', 'No fim do canal, abra mais 2 blocos para a esquerda. No fundo ficam 1 gelo azul e, depois dele, 1 areia das almas. Em cima do gelo, dois portões de cerca abertos. Acima da areia, suba um poço até a grama e encha de fontes de água com a alga, como no outro elevador. Os itens sobem sozinhos: em cima, ponha funis e baús.');
set(5, -4, 0, 'blue_ice'); set(4, -4, 0, 'soul_sand');
for (const [x, z] of c1) if (!get(x, -2, z)) set(x, -2, z, N('stone')); for (const [x, z] of c2) fundo(x, -2, z); for (const [x, z] of [...c3, [5, 0], [4, 0]]) fundo(x, x < 6 ? -4 : -3, z); each(-2, 4, y => set(4, y, -1, N('stone')));
each(-3, -2, y => set(5, y, 0, 'spruce_fence_gate[facing=east,open=true]')); each(-3, 4, y => set(4, y, 0, N('water')));

step('Paredes da coleta', 'Construa duas paredes de andesito polido com 11 de altura. A da esquerda tem 7 blocos e a do fundo tem 8, encostada no canal. As duas não se tocam no canto. No meio da parede da esquerda, deixe uma fenda de 1 bloco, a partir do 4º bloco de altura: é por ela que os troncos passam. No chão, ponha 7 fontes de água encostadas na parede da esquerda. A água corre para o canal.');
each(5, 11, z => each(0, 10, y => { if (z !== 8 || y < 3) set(10, y, z, P); })); each(11, 18, x => each(0, 10, y => set(x, y, 4, P))); each(5, 11, z => each(11, 18, x => agua(x, 0, z, x - 11)));

step('Cortina de água', 'A água protege as paredes da explosão. No topo, ponha escadas de tijolo de pedra de cabeça para baixo e alague cada uma com um balde: 4 na parede da frente, 2 de um lado da fenda e 2 do outro. Não ponha escada nos cantos. Cave uma passagem de 5 por 2 na rocha da frente para alcançar. Falta 1 fonte logo abaixo da fenda, para a água cobrir a parede toda.');
for (const z of [6, 7, 9, 10]) { set(11, 10, z, 'stone_brick_stairs[facing=west,half=top,waterlogged=true]'); each(1, 9, y => set(11, y, z, 'water[level=8]')); }
each(12, 15, x => { set(x, 10, 11, `stone_brick_stairs[facing=${x === 12 ? 'west' : x === 15 ? 'east' : 'south'},half=top,waterlogged=true]`); each(1, 9, y => set(x, y, 11, 'water[level=8]')); }); set(11, 2, 8, 'water'); set(11, 1, 8, 'water[level=8]');

step('Base da máquina', 'Agora a sala da esquerda. No chão, encostada na fenda, uma base de 3 por 3 mais 1 bloco na ponta. Dos dois lados, uma parede de 3 por 3 que começa 1 bloco acima do chão. Ponha 1 fonte de água na base, encostada na parede alta.');
each(8, 10, x => each(7, 9, z => M(x, 0, z, P))); M(7, 0, 7, P); for (const z of [6, 10]) each(8, 10, x => each(1, 3, y => M(x, y, z, P)));
each(8, 10, x => each(7, 9, z => { const l = 10 - x + Math.abs(z - 8); M(x, 1, z, l ? `water[level=${l}]` : 'water'); }));

step('Relógio e chave geral', 'Dois observadores olhando um para o outro ficam piscando sem parar, e é isso que faz a farm andar. A alavanca é a chave geral: ligada, o pistão grudento empurra o segundo observador para o lugar e a máquina trabalha. Desligada, ela para. Deixe desligada até terminar tudo. Confira no 3D para onde cada observador olha: o lado com os "olhos" é o que observa.');
M(7, 1, 8, 'piston[facing=west]'); M(7, 1, 9, V); M(7, 1, 10, 'observer[facing=south]'); M(7, 0, 11, 'observer[facing=up]'); M(9, 1, 11, 'sticky_piston[facing=west]'); M(8, 1, 11, 'observer[facing=down]'); M(9, 1, 12, P); M(9, 2, 12, FIO); M(9, 2, 13, P); M(8, 2, 13, 'lever[face=wall,facing=west]');

step('Farinha de osso', 'O baú duplo passa a farinha de osso por 3 funis e 3 liberadores até o ejetor, que aduba a muda. O primeiro liberador aponta para cima e os outros dois apontam para ele. A muda cresce em cima do bloco de terra. Atrás do ejetor vão um observador e um bloco musical.');
M(7, 2, 8, 'dirt'); M(7, 2, 9, 'dropper[facing=up]'); M(7, 2, 10, 'dropper[facing=north]'); M(7, 2, 11, 'dropper[facing=north]'); M(7, 2, 12, 'hopper[facing=north]'); M(6, 2, 12, 'hopper[facing=north]'); M(6, 2, 11, 'hopper[facing=east]');
M(6, 3, 12, 'chest[facing=south,type=right]'); M(7, 3, 12, 'chest[facing=south,type=left]'); M(7, 3, 9, 'dispenser[facing=north]'); M(7, 3, 10, 'observer[facing=south]'); M(7, 3, 11, 'note_block');

step('Cabine do jogador', 'É aqui que você fica parado plantando. Uma laje com pó de redstone ao lado da terra, ligada por uma alavanca presa embaixo do bloco de cima: deixe essa alavanca sempre ligada. O baú simples guarda as mudas. Duas lajes e duas escadas fazem a subida, e a porta fica fechada.');
M(7, 2, 7, LAJE); M(7, 3, 7, FIO); M(7, 1, 6, P); M(7, 3, 6, P); M(7, 2, 6, 'lever[face=ceiling,facing=west,powered=true]'); M(6, 1, 9, P); M(6, 1, 8, V); M(6, 1, 7, 'chest[facing=west]'); M(5, 1, 8, P); M(5, 1, 9, P); M(6, 1, 6, LAJE); M(6, 1, 5, LAJE); M(6, 1, 4, 'stone_brick_stairs[facing=south]'); M(6, 0, 3, 'stone_brick_stairs[facing=south]');
M(5, 2, 8, P); M(4, 2, 7, P); M(4, 2, 8, P); M(5, 2, 7, V); M(4, 2, 9, V); M(4, 3, 9, P); M(4, 3, 7, 'stone_brick_stairs[facing=south,waterlogged=true]'); M(3, 3, 7, V); M(4, 3, 6, LAJE); M(5, 3, 6, V); M(6, 2, 6, 'spruce_door[facing=north]'); M(6, 3, 6, 'spruce_door[facing=north,half=upper]');
for (const x of [5, 6]) for (const y of [2, 3]) M(x, y, 10, P); M(5, 3, 8, P); M(6, 3, 8, 'piston[facing=east]'); M(6, 3, 7, 'oak_wall_sign[facing=north]'); M(5, 2, 9, 'water'); M(6, 2, 9, 'water[level=1]'); M(6, 2, 8, 'water[level=2]'); M(6, 2, 7, 'water[level=3]');

step('Circuito de baixo', 'Na frente do baú das mudas, um bloco com pó em cima. Ao lado dele, no chão, pó e uma tocha de redstone. Depois vêm os blocos em degraus que levam o sinal até atrás da escada alagada. O repetidor leva 1 clique.');
M(5, 0, 7, P); M(5, 1, 7, FIO); M(5, 0, 8, FIO); M(4, 0, 8, 'redstone_torch'); M(4, 0, 9, P); M(3, 0, 9, P); M(4, 1, 9, FIO); M(3, 1, 9, 'repeater[facing=south,delay=2]'); M(4, 1, 10, P); M(3, 1, 10, P); M(4, 2, 10, FIO); M(3, 2, 10, FIO); M(3, 1, 8, 'piston[facing=east]');
M(5, 1, 6, P); M(4, 1, 6, P); M(5, 2, 6, FIO); M(4, 2, 6, FIO); M(3, 2, 9, P); M(3, 3, 8, P); M(3, 3, 9, FIO); M(3, 4, 8, FIO); M(4, 3, 8, FIO);

step('Parede de pistões da frente', 'Fique em cima da parede baixa da frente. São 6 fileiras de 4 pistões grudentos, cada um com um tronco descascado de abeto na frente, e 1 bloco vazio do lado da parede alta. Na ponta, 2 pistões com tronco embaixo; daí para cima, alterne um tronco solto, 1 bloco mais para dentro, e um pistão com tronco. No topo vão 6 troncos em pé.');
const T = 'stripped_spruce_log', TZ = T + '[axis=z]';
each(4, 9, y => each(6, 9, x => { M(x, y, 11, 'sticky_piston[facing=north]'); M(x, y, 10, TZ); })); for (const y of [4, 5, 7, 9]) { M(5, y, 11, 'sticky_piston[facing=north]'); M(5, y, 10, TZ); } for (const y of [6, 8]) M(5, y, 9, TZ); M(5, 10, 9, T); each(5, 9, x => M(x, 10, 10, T));

step('Parede de pistões do fundo', 'Do outro lado é mais simples: 6 fileiras de 5 pistões grudentos com troncos na frente e 5 troncos em pé no topo. Entre as duas paredes sobra o vão onde a árvore cresce.');
each(5, 9, x => { each(4, 9, y => { M(x, y, 5, 'sticky_piston[facing=south]'); M(x, y, 6, TZ); }); M(x, 10, 6, T); });

step('Fileiras de redstone', 'Atrás de cada parede de pistões vão 3 fileiras de 5 blocos com pó de redstone em cima: na 2ª, na 4ª e na 6ª altura dos pistões.');
for (const z of [12, 4]) for (const y of [5, 7, 9]) each(5, 9, x => { M(x, y, z, P); M(x, y + 1, z, FIO); });

step('Êmbolo que empurra o tronco', 'Atrás do pistão da placa, um pistão grudento sozinho. Dali para cima, 6 pares de pistões grudentos, um atrás do outro, todos virados para a fenda. Em cima do pistão da placa, uma coluna de 7 troncos. Em cima da escada alagada, 7 vidros. A obsidiana, acima do lugar da árvore, impede carvalhos gigantes.');
M(5, 4, 8, 'sticky_piston[facing=east]'); each(5, 10, y => { M(4, y, 8, 'sticky_piston[facing=east]'); M(3, y, 8, 'sticky_piston[facing=east]'); }); each(4, 10, y => { M(6, y, 8, T); M(4, y, 7, V); }); M(7, 11, 8, 'obsidian');

step('Ligação da frente', 'Uma linha de pó, repetidor e pó sai do êmbolo e sobe em zigue-zague de lajes até as 3 fileiras da frente. No canto do êmbolo, a subida alterna vidro e laje. Ali tem que ser vidro mesmo: um bloco comum cortaria o fio. Repetidor sem clique.');
each(9, 11, z => M(3, 4, z, P)); M(3, 5, 12, P); M(4, 4, 12, LAJE); M(3, 5, 9, FIO); M(3, 5, 10, FIO); M(3, 5, 11, 'repeater[facing=north,delay=1]'); M(3, 6, 12, FIO); M(4, 5, 12, FIO);
for (const [x, y] of [[4, 6], [3, 7], [4, 8]]) { M(x, y, 12, LAJE); M(x, y + 1, 12, FIO); } for (const y of [5, 7, 9]) { M(4, y, 9, V); M(4, y + 1, 9, FIO); } for (const y of [6, 8]) { M(3, y, 9, LAJE); M(3, y + 1, 9, FIO); }

step('Ligação do fundo', 'Do outro lado do êmbolo, 6 lajes com pó sobem em zigue-zague. Perto do chão, um pistão grudento virado para cima segura um bloco: quando ele sobe, corta o sinal. O repetidor ao lado leva 1 clique. Mais 4 lajes sobem até as 3 fileiras do fundo.');
M(4, 4, 6, FIO); for (const [y, z] of [[4, 6], [5, 7], [6, 6], [7, 7], [8, 6], [9, 7]]) { M(3, y, z, LAJE); M(3, y + 1, z, FIO); }
M(3, 2, 6, P); M(5, 2, 5, P); M(3, 3, 6, FIO); M(5, 3, 5, FIO); M(5, 2, 4, 'sticky_piston[facing=up]'); M(5, 3, 4, P); M(4, 2, 4, P); M(4, 3, 4, 'repeater[facing=east,delay=2]'); M(3, 3, 4, P); M(4, 4, 4, P); M(3, 4, 4, FIO); M(4, 5, 4, FIO);
for (const [x, y] of [[3, 5], [4, 6], [3, 7], [4, 8]]) { M(x, y, 4, LAJE); M(x, y + 1, 4, FIO); }

step('Torre de tochas', 'Atrás do bloco da alavanca, uma tocha na parede. Em cima dela, repita 7 vezes: 1 bloco e 1 tocha de redstone em cima. É ela que leva a chave geral até o relógio da TNT.');
set(9, 2, 13, 'redstone_wall_torch[facing=east]'); for (let y = 3; y <= 15; y += 2) { set(9, y, 13, P); set(9, y + 1, 13, 'redstone_torch'); }

step('Relógio da TNT', 'Use terra como apoio, porque isso flutua sobre a máquina. O sinal passa por um comparador e dá a volta em 4 repetidores: os 3 primeiros com 3 cliques e o último com 1. Nos cantos da volta vão 4 blocos. Um pistão para cima levanta 1 areia, que corta o sinal na hora certa.');
for (const [x, z] of [[8, 13], [8, 12], [8, 10], [8, 9], [7, 10], [7, 8], [6, 9]]) set(x, 15, z, P); set(8, 16, 13, FIO); set(8, 16, 12, FIO); set(8, 16, 10, 'comparator[facing=south]'); set(8, 16, 9, 'repeater[facing=south,delay=4]'); set(7, 16, 8, 'repeater[facing=east,delay=4]'); set(6, 16, 9, 'repeater[facing=north,delay=4]'); set(7, 16, 10, 'repeater[facing=west,delay=2]');
for (const [x, z] of [[8, 11], [8, 8], [6, 8], [6, 10], [9, 7]]) set(x, 16, z, P); set(8, 17, 8, FIO); set(8, 16, 7, 'piston[facing=up]'); set(8, 17, 7, 'sand'); set(9, 17, 7, 'repeater[facing=west,delay=1]');

step('Calha de água da TNT', 'A TNT acesa cai nesta calha, passa por cima do baú e despenca no poço de coleta. A água fica em cima do vidro de trás do baú. A placa, presa em um vidro do outro lado, para a água. Sobra 1 bloco vazio entre o baú e a placa: é por ali que a TNT cai.');
set(10, 15, 10, V); set(11, 15, 10, 'chest[facing=east]'); set(9, 16, 10, V); set(9, 16, 9, P); set(9, 17, 9, FIO); set(10, 16, 9, 'stone_brick_wall'); set(11, 16, 9, V); set(10, 16, 11, V); set(11, 16, 11, V); set(14, 16, 10, V); set(13, 16, 10, 'oak_wall_sign[facing=west]'); set(11, 17, 10, V); set(10, 16, 10, 'water'); set(11, 16, 10, 'water[level=1]'); set(12, 16, 10, 'water[level=2]'); each(1, 15, y => set(12, y, 10, 'water[level=8]'));

step('Duplicador de TNT', 'Dois pistões, um de frente para o outro, empurram um observador e 1 TNT de um lado para o outro. O jogo solta uma TNT acesa a cada vai e vem, sem gastar a sua. Por cima passa uma ponte de 3 blocos e 1 laje com pó de redstone. A luz do observador fica virada para o lado do relógio. Ponha a TNT por último e com a chave geral desligada.');
set(10, 17, 7, 'piston[facing=south]'); set(10, 17, 11, 'piston[facing=north]'); for (const z of [8, 9, 11]) set(10, 18, z, P); set(10, 18, 10, LAJE); each(8, 11, z => set(10, 19, z, FIO)); set(10, 17, 8, 'observer[facing=east]'); set(9, 17, 10, P); set(8, 18, 7, P); set(9, 17, 8, P); set(9, 18, 8, FIO); set(10, 17, 9, 'tnt');

step('Ligar a farm', 'Encha o baú duplo com farinha de osso. Ligue a chave geral, entre na cabine e segure o botão de plantar com a muda na mão, mirando na terra. Use só carvalho, bétula ou abeto: outras árvores quebram a máquina. Para parar, desligue a chave geral.');
M(7, 3, 8, 'oak_sapling');

/* ---------- parte 2: a serraria. h = 0 é o primeiro bloco acima da grama ---------- */
const CASA = steps.length, G = 22, H = (x, h, z, b) => set(x, G + h, z, b), tira = (x, h, z) => map.delete(key(x, G + h + 1, z)), tem = (x, h, z) => get(x, G + h, z);
const sorte = (x, z, k = 1) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const TX = T + '[axis=x]', AB = 'spruce_planks', BE = 'birch_planks', BX = 'stripped_birch_log[axis=x]', BZ = 'stripped_birch_log[axis=z]', PED = (x, h, z) => H(x, h, z, sorte(x, z, h + 3) < 0.66 ? 'mossy_cobblestone' : 'cobblestone');
const ESC = (m, f, extra = '') => `${m}_stairs[facing=${f}${extra}]`, TOPO = ',half=top', ALC = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`, CERCA = 'spruce_fence', FOLHA = 'flowering_azalea_leaves', CARV = 'oak_leaves';

step('Marcar a serraria na grama', 'A máquina está pronta. Agora a casa que esconde tudo, da parte 2 do vídeo. Suba os três poços até a grama: o da esquerda é o de descer, o do meio o de subir e o da direita o dos itens. Eles são a referência da planta. Marque um retângulo de 14 blocos de frente por 13 de fundo, com a parede do fundo 1 bloco atrás dos poços e a da esquerda 1 bloco ao lado.');
each(-11, 18, x => each(-7, 32, z => { H(x, -1, z, N('grass_block')); if (x === -11 || x === 18 || z === -7 || z === 32) H(x, -2, z, N('dirt')); }));
for (const x of [0, 2, 4]) { tira(x, -1, 0); each(5, 20, y => set(x, y, -1, N('stone'))); if (x) each(5, 21, y => set(x, y, 0, N('water'))); }

step('Pilares', 'Sete pilares de tronco descascado de abeto, cada um com 4 de altura: quatro nos cantos do quartinho do fundo, um no fim do pátio e dois na frente.');
const pil = [[-1, -1], [6, -1], [-1, 4], [6, 4], [12, 4], [-1, 11], [12, 11]]; for (const [x, z] of pil) each(0, 3, h => H(x, h, z, T));

step('Parede da esquerda', 'Pedregulho comum e musgoso no pé, tábuas de bétula em cima. A janela tem 2 blocos: escada de bétula embaixo, escada de cabeça para baixo em cima e alçapões de carvalho abertos no meio, encostados do lado de dentro. Misture alguns troncos descascados de bétula e ponha 1 alçapão de abeto como folha da janela.');
each(0, 3, z => { PED(-1, 0, z); each(1, 3, h => H(-1, h, z, BE)); }); for (const z of [1, 2]) { H(-1, 1, z, ESC('birch', 'east')); H(-1, 2, z, ALC('west', 'oak')); H(-1, 3, z, ESC('birch', 'east', TOPO)); } H(-1, 1, 0, BZ); H(-1, 3, 3, BZ); H(-2, 2, 0, ALC('west'));

step('Canteiro', 'Quatro blocos de podzol encostados na parede, cercados por 6 alçapões de abeto abertos. Plante azulzinha, margarida e lírio-do-vale. No fim, um arbusto seco faz o papel de tronco: as folhas de azaleia florida vêm depois, em cima dele. No pilar, 1 cerca com uma lanterna pendurada.');
each(0, 3, z => { H(-2, 0, z, 'podzol'); H(-3, 0, z, ALC('west')); }); H(-2, 0, -1, ALC('north')); H(-2, 0, 4, ALC('south')); H(-2, 1, 0, 'azure_bluet'); H(-2, 1, 1, 'oxeye_daisy'); H(-2, 1, 2, 'lily_of_the_valley'); H(-2, 1, 3, 'dead_bush'); H(-2, 3, 4, CERCA); H(-2, 2, 4, 'lantern[hanging=true]');

step('Parede do fundo', 'Igual à outra, mas com duas janelas de 1 bloco e uma folha de alçapão em cada ponta. Embaixo, uma composteira e 4 escadas de abeto de cabeça para baixo viram uma prateleira para os vasos com mudas de bétula, cerejeira, carvalho e abeto.');
each(0, 5, x => { PED(x, 0, -1); each(1, 3, h => H(x, h, -1, BE)); }); for (const x of [1, 4]) { H(x, 1, -1, ESC('birch', 'south')); H(x, 2, -1, ALC('north', 'oak')); H(x, 3, -1, ESC('birch', 'south', TOPO)); } for (const x of [0, 5]) H(x, 2, -2, ALC('north')); H(5, 1, -1, BX); H(2, 2, -1, BX); H(0, 3, -1, BX);
H(5, 0, -2, 'composter'); ['spruce', 'oak', 'cherry', 'birch'].forEach((m, i) => { H(1 + i, 0, -2, ESC('spruce', 'south', TOPO)); H(1 + i, 1, -2, `potted_${m}_sapling`); });

step('Pátio de pedra', 'Ao lado do quartinho, um piso de 6 por 6 de pedregulho comum e musgoso, 1 bloco acima da grama. Atrás, 3 escadas servem de entrada, com 1 bloco de um lado e 2 do outro. No canto de fora, suba mais 1 bloco.');
each(7, 12, x => each(-1, 4, z => { if (!(x === 12 && z === 4)) PED(x, 0, z); })); H(8, 0, -1, ESC('cobblestone', 'south')); H(9, 0, -1, ESC('mossy_cobblestone', 'south')); H(10, 0, -1, ESC('cobblestone', 'south')); H(12, 1, -1, 'mossy_cobblestone');

step('Parede do pátio', 'Mais uma parede de bétula com 1 janela, sua folha de alçapão e um tronco descascado. Encostados nela ficam 2 barris, uma composteira e um baú.');
each(0, 3, z => { PED(6, 0, z); each(1, 3, h => H(6, h, z, BE)); }); H(6, 1, 1, ESC('birch', 'west')); H(6, 2, 1, ALC('east', 'oak')); H(6, 3, 1, ESC('birch', 'west', TOPO)); H(6, 1, 0, BZ); H(6, 2, 0, BZ); H(7, 2, 2, ALC('east'));
H(7, 1, 3, 'barrel[facing=up]'); H(7, 2, 3, 'barrel[facing=south]'); H(7, 1, 2, 'composter'); H(7, 1, 0, 'chest[facing=east]');

step('Cercas do pátio', 'Tudo de abeto: uma cerca baixa ao longo da beirada, outra no alto, que vai segurar o telhado de ripas, e uma moldura em pé no canto. No outro pilar suba 3 cercas.');
each(0, 3, z => { H(12, 1, z, CERCA); H(12, 3, z, CERCA); }); each(2, 3, h => H(12, h, -1, CERCA)); each(1, 3, h => { H(11, h, -1, CERCA); H(7, h, -1, CERCA); });

step('Piso do quartinho', 'Tábuas de abeto na altura do pedregulho, deixando livres os 3 poços. Complete a água dos poços de subir e dos itens até a altura do piso.');
each(0, 5, x => each(0, 4, z => { if (z || x % 2) H(x, 0, z, AB); })); H(2, 0, 0, N('water')); H(4, 0, 0, N('water'));

step('Baús dos troncos', 'Aqui chegam os itens da farm. São 3 baús duplos empilhados na parede do pátio e, ao lado deles, 3 funis apontados para os baús. Confira se o bico de cada funil entra no baú.');
each(1, 3, h => { H(5, h, 2, 'chest[facing=west,type=right]'); H(5, h, 3, 'chest[facing=west,type=left]'); H(5, h, 1, 'hopper[facing=south]'); });

step('Fechar os elevadores', 'Colunas de tábuas de abeto entre os poços, 2 troncos descascados na frente e, por cima, escadas de cabeça para baixo. No poço de subir, 2 portões de cerca seguram a água: suba a água mais 2 blocos ali. O poço dos itens fica todo fechado e com água até o teto.');
for (const x of [1, 3, 5]) each(1, 3, h => H(x, h, 0, AB)); each(1, 3, h => { H(1, h, 1, T); H(3, h, 1, T); H(4, h, 1, AB); H(4, h, 0, N('water')); }); for (const x of [0, 2]) { H(x, 3, 0, AB); H(x, 3, 1, ESC('spruce', 'north', TOPO)); }
each(1, 2, h => { H(2, h, 1, `spruce_fence_gate[facing=south${h ? ',open=true' : ''}]`); H(2, h, 0, N('water')); });

step('Vigas em volta', 'Troncos descascados deitados em cima de todas as paredes e pilares. A viga dá a volta no quartinho e no galpão da frente, que ainda está aberto.');
each(-1, 6, x => H(x, 4, -1, TX)); each(0, 11, z => H(-1, 4, z, TZ)); each(0, 3, z => H(6, 4, z, TX.replace('x]', 'z]'))); each(0, 11, x => H(x, 4, 4, TX)); each(4, 10, z => H(12, 4, z, TZ)); each(0, 12, x => H(x, 4, 11, TX));

step('Teto e última água', 'Em cima do poço dos itens, ponha mais 1 balde de água: ela corre por 2 blocos e cai no primeiro funil, levando os troncos para os baús. Cubra essa água com 3 tábuas, para nenhum item escapar. Sobre os baús vão escadas de cabeça para baixo, que deixam a tampa abrir. O resto do teto é de tábuas.');
each(0, 5, x => each(0, 3, z => H(x, 4, z, AB))); H(5, 4, 2, ESC('spruce', 'east', TOPO)); H(5, 4, 3, ESC('spruce', 'east', TOPO)); H(4, 4, 0, 'water'); H(5, 4, 0, 'water[level=1]'); H(5, 4, 1, 'water[level=2]'); for (const [x, z] of [[4, 0], [5, 0], [5, 1]]) H(x, 5, z, AB);

step('Mãos-francesas', 'Nos vãos, escadas de abeto de cabeça para baixo encostadas nos pilares, logo abaixo das vigas.');
H(-1, 3, 5, ESC('spruce', 'north', TOPO)); H(-1, 3, 10, ESC('spruce', 'south', TOPO)); H(7, 3, 4, ESC('spruce', 'west', TOPO)); H(11, 3, 4, ESC('spruce', 'east', TOPO));

step('Chão do galpão', 'Troque a grama por podzol em uma faixa de 10 por 3, que é onde fica a serra. Em volta, piso de tábuas de abeto 1 bloco acima. Na entrada da esquerda, 2 escadas de pedregulho.');
each(-1, 8, x => each(7, 9, z => H(x, -1, z, 'podzol'))); each(0, 8, x => each(5, 6, z => H(x, 0, z, AB))); each(9, 11, x => each(5, 10, z => H(x, 0, z, AB))); H(-1, 0, 5, ESC('mossy_cobblestone', 'east')); H(-1, 0, 6, ESC('cobblestone', 'east'));

step('Mesa da serra', 'De um lado, 10 cercas de abeto. Do outro, 8, com 2 vãos. No meio, uma fila de 9 rebolos e um cortador de pedra na ponta: é a lâmina da serra. Dois caminhos de rebolos saem pelos vãos até a frente, com podzol embaixo.');
each(-1, 8, x => { H(x, 0, 7, CERCA); H(x, 0, 9, x === 3 || x === 6 ? 'grindstone[face=floor,facing=north]' : CERCA); H(x, 0, 8, x < 0 ? 'stonecutter[facing=north]' : 'grindstone[face=floor,facing=east]'); if (x >= 0) H(x, 0, 10, AB); }); for (const x of [3, 6]) { H(x, -1, 10, 'podzol'); H(x, 0, 10, 'grindstone[face=floor,facing=north]'); }

step('Frente de pedra e trilhos', 'Uma fileira de pedregulho na frente do piso e, 1 bloco à frente, as escadas: da direita para a esquerda, 3, 2 e 2, com 1 bloco livre entre os grupos. Nos vãos sobem os trilhos que trazem os troncos, 4 em cada. Nas pontas, muros de pedregulho com cercas em cima.');
PED(-1, 0, 10); each(0, 11, x => PED(x, 0, 11)); for (const x of [1, 2, 4, 5, 7, 8, 9]) H(x, 0, 12, ESC(x !== 4 && x !== 8 ? 'mossy_cobblestone' : 'cobblestone', 'north')); for (const x of [0, 10]) { H(x, 0, 12, 'mossy_cobblestone'); H(x, 1, 12, 'mossy_cobblestone_wall'); H(x, 1, 11, 'mossy_cobblestone_wall'); } H(11, 1, 11, 'cobblestone_wall');
for (const x of [3, 6]) { H(x, 1, 11, 'rail'); H(x, 0, 12, 'rail[shape=ascending_north]'); H(x, 0, 13, 'rail'); H(x, 0, 14, 'rail'); } for (const x of [0, 10, 11]) each(2, 3, h => H(x, h, 11, CERCA));
for (const [x, z] of [[2, 13], [3, 13], [4, 13], [5, 13], [6, 13], [7, 13], [8, 13], [10, 13], [1, 14], [2, 14], [4, 14], [6, 14], [7, 14], [8, 14], [2, 15], [5, 15], [9, 15], [10, 16], [9, 16], [1, 13]]) H(x, -1, z, 'podzol');

step('Parede da frente do quartinho', 'Bétula de novo, com a porta de abeto no meio e 1 janela. Pendure 3 molduras com um machado, uma pá e uma enxada de ferro.');
each(0, 5, x => each(1, 3, h => { if (x !== 3 || h === 3) H(x, h, 4, BE); })); H(0, 1, 4, BX); H(2, 3, 4, BX); H(5, 3, 4, BX); H(1, 1, 4, ESC('birch', 'north')); H(1, 2, 4, ALC('south', 'oak')); H(1, 3, 4, ESC('birch', 'north', TOPO)); H(3, 1, 4, 'spruce_door[facing=north]'); H(3, 2, 4, 'spruce_door[facing=north,half=upper]');
[[2, 'iron_axe'], [4, 'iron_shovel'], [5, 'iron_hoe']].forEach(([x, i]) => H(x, 2, 5, `item_frame[facing=south,item=${i}]`));

step('Bancada da direita', 'Uma mesa de ferraria e uma bancada de trabalho com 4 escadas de cabeça para baixo entre elas. Atrás, muro de pedregulho em cima de blocos de pedregulho, fechado com 2 fileiras de cerca.');
H(11, 1, 5, 'smithing_table'); H(11, 1, 10, 'crafting_table[facing=west]'); each(6, 9, z => H(11, 1, z, ESC('spruce', 'east', TOPO))); each(5, 10, z => { PED(12, 0, z); H(12, 1, z, sorte(12, z) < 0.35 ? 'mossy_cobblestone_wall' : 'cobblestone_wall'); H(12, 2, z, CERCA); H(12, 3, z, CERCA); });

step('Tronco na serra e vigas do teto', 'Oito troncos de bétula deitados em cima dos rebolos. No alto, 3 vigas de troncos descascados atravessam o galpão, com 2 fileiras de tábuas de abeto na frente.');
each(0, 7, x => H(x, 1, 8, 'birch_log[axis=x]')); for (const x of [3, 6, 9]) each(5, 10, z => H(x, 4, z, TZ)); for (const x of [0, 1, 2, 4, 5, 7, 8, 10, 11]) for (const z of [9, 10]) H(x, 4, z, AB);

step('Mezanino', 'Decoração em cima das tábuas, da esquerda para a direita: barril, composteira, um espaço, barril, mesa de ferraria, rebolo, um espaço, baú, cortador de pedra, bancada, composteira e baú.');
H(0, 5, 9, 'barrel[facing=north]'); H(1, 5, 9, 'composter'); H(3, 5, 9, 'barrel[facing=north]'); H(4, 5, 9, 'smithing_table'); H(5, 5, 9, 'grindstone[face=floor,facing=north]'); H(7, 5, 9, 'chest[facing=north]'); H(8, 5, 9, 'stonecutter[facing=east]'); H(9, 5, 9, 'crafting_table[facing=north]'); H(10, 5, 9, 'composter'); H(11, 5, 9, 'chest[facing=north]');

step('Estrutura do telhado', 'Nas duas pontas do galpão: 1 cerca, 2 troncos em pé, 2 cercas, 2 troncos em pé e 1 cerca, com 2 troncos deitados por cima. Na frente, uma fileira de tábuas e, subindo, 2 de escadas de cabeça para baixo. Atrás, 3 fileiras de escadas de cabeça para baixo.');
for (const x of [-1, 12]) { for (const z of [5, 7, 8, 10]) H(x, 5, z, CERCA); for (const z of [6, 9]) each(5, 6, h => H(x, h, z, T)); for (const z of [7, 8]) H(x, 7, z, TZ); }
each(0, 11, x => { H(x, 5, 10, AB); H(x, 6, 9, ESC('spruce', 'south', TOPO)); H(x, 7, 8, ESC('spruce', 'south', TOPO)); H(x, 5, 5, ESC('spruce', 'north', TOPO)); H(x, 6, 6, ESC('spruce', 'north', TOPO)); H(x, 7, 7, ESC('spruce', 'north', TOPO)); });

step('Frontão do quartinho', 'Em cima da viga do fundo, uma parede de bétula em degraus: 2 blocos de cada lado e 2 escadas de cabeça para baixo no meio, depois 1 de cada lado com 2 alçapões de carvalho de janela, e 2 blocos no topo. Por fora, uma prateleira de alçapões de abeto com um vaso de azaleia florida.');
for (const x of [0, 1, 4, 5]) H(x, 5, -1, BE); for (const x of [2, 3]) { H(x, 5, -1, ESC('birch', 'south', TOPO)); H(x, 6, -1, ALC('north', 'oak')); H(x, 7, -1, x === 3 ? BX : BE); } H(4, 6, -1, BE); H(1, 6, -1, BX); H(4, 5, -1, BX);
each(0, 5, x => H(x, 4, -2, 'spruce_trapdoor[facing=north,half=top]')); H(4, 5, -2, 'potted_flowering_azalea_bush');

/* telhado: duas águas que se cruzam. a do galpão sobe até z = 7/8, a do quartinho até x = 2/3 */
const alt = d => (d >= 0 && d < 5 ? 4 + d : -1), galpao = (x, z) => (x < -2 || x > 13 ? -1 : Math.max(alt(z - 3), alt(12 - z))), quarto = (x, z) => (z < -2 || z > 7 ? -1 : Math.max(alt(x + 2), alt(7 - x)));
const telha = (x, z) => { const a = galpao(x, z), b = quarto(x, z), h = Math.max(a, b); if (h < 4) return null; const fa = z <= 7 ? 'south' : 'north', fb = x <= 2 ? 'east' : 'west', canto = a === b && z <= 7; const contorno = h === 4 || h === 8 || x === -2 || x === 13 || z === -2;
  return [h, ESC(contorno ? 'deepslate_brick' : sorte(x >> 1, z + (x & 1), 9) < 0.38 ? 'cobbled_deepslate' : 'deepslate_tile', a >= b ? fa : fb, canto ? `,shape=inner_${x <= 2 ? 'left' : 'right'}` : ''), contorno]; };
const cobre = f => each(-2, 13, x => each(-2, 12, z => { const t = telha(x, z); if (t && f(t[2])) H(x, t[0], z, t[1]); }));
step('Contorno do telhado', 'Escadas de tijolos de ardósia: nas pontas, cada escada tem outra de cabeça para baixo ao lado, e isso deixa a borda grossa. Faça também a fileira de baixo e a de cima.');
cobre(c => c);
each(0, 3, i => { for (const x of [-2, 13]) { H(x, 4 + i, 4 + i, ESC('deepslate_brick', 'north', TOPO)); H(x, 4 + i, 11 - i, ESC('deepslate_brick', 'south', TOPO)); } if (i || 1) { H(-1 + i, 4 + i, -2, ESC('deepslate_brick', 'west', TOPO)); H(6 - i, 4 + i, -2, ESC('deepslate_brick', 'east', TOPO)); } });

step('Preencher o telhado', 'Complete o meio com escadas de ladrilhos de ardósia e troque algumas por pedregulho de ardósia, para dar cara de velho. Onde as duas águas se encontram, a escada vira canto sozinha. Se quiser, o sótão vira quarto: deixe pelo menos uma lanterna lá, para não nascer monstro.');
cobre(c => !c); H(2, 5, 2, 'lantern');

step('Telhado de ripas do pátio', 'Uma placa de 5 por 5 de fogueiras faz as ripas. Apague todas com uma pá ou com água antes de passar embaixo. Cuidado com o fogo enquanto monta. Na lista do vídeo falta 1: são 25.');
each(8, 12, x => each(-2, 2, z => H(x, 4, z, 'campfire[lit=false]')));

step('Lanternas e correntes', 'Lanternas penduradas nos cantos do telhado, no pátio, no galpão e na frente da porta, mais uma na bancada. Em cima da serra, 3 correntes descem das vigas.');
for (const [x, z] of [[-2, -2], [13, 3], [13, 12], [7, -2], [8, 3], [3, 5], [0, 10], [8, 10]]) H(x, 3, z, 'lantern[hanging=true]'); H(11, 2, 8, 'lantern'); for (const x of [3, 6, 9]) H(x, 3, 8, 'iron_chain');

step('Trepadeiras e flores', 'Folhas de azaleia florida sobem pelo canteiro, pelo canto do pátio e pelo pilar da direita, sempre com um arbusto seco de tronco. Folhas de carvalho cobrem o pilar da esquerda e o lado de fora. Nos dois lados da frente, uma roseira. Espalhe farinha de osso na grama em volta.');
const folhas = (b, l) => { for (const [x, h, z] of l) if (!tem(x, h, z) || /grass/.test(tem(x, h, z).b)) H(x, h, z, b + '[persistent=true]'); };
H(7, 0, -2, 'dead_bush'); H(13, 0, 11, 'dead_bush');
folhas(FOLHA, [[-2, 2, 3], [-2, 3, 3], [-3, 2, 3], [-3, 3, 3], [-3, 3, 2], [-3, 4, 1], [-3, 4, 2], [-3, 4, 3], [-3, 4, 5], [-3, 5, 2], [-3, 5, 3], [-3, 5, 4], [-3, 6, 3], [7, 1, -2], [7, 2, -2], [6, 2, -2], [7, 3, -3], [6, 3, -3], [7, 4, -3], [6, 5, -3], [7, 5, -3], [8, 5, -3], [7, 6, -3], [13, 1, 11], [13, 2, 11], [13, 3, 11], [14, 3, 11], [14, 4, 11], [14, 4, 10], [14, 5, 11], [14, 3, 10]]);
folhas(CARV, [[-2, 0, 12], [-2, 1, 12], [-2, 1, 11], [-2, 2, 12], [-2, 2, 11], [-2, 3, 12], [-1, 3, 12], [-2, 3, 13], [-1, 2, 12], [-2, 0, 11], [13, 0, 4], [13, 1, 4], [13, 2, 4], [13, 3, 4], [14, 4, 4], [14, 5, 4], [14, 4, 5], [13, 0, 5], [13, 0, 6], [13, 0, 8], [13, 0, 3], [13, 0, 1], [13, 1, 5], [13, 0, 2], [-1, 0, -2]]);
for (const x of [-1, 11]) { H(x, 0, 12, 'rose_bush'); H(x, 1, 12, 'rose_bush[half=upper]'); }

const VERDE = steps.length - 1;
step('Caminho dos fundos', 'Um caminho torto de terra batida sai da entrada do pátio. Dali em diante, nada está na lista do vídeo: é enfeite do terreno.');
for (const [x, z] of [[8, -2], [9, -2], [10, -2], [8, -3], [9, -3], [7, -4], [8, -4], [6, -4], [5, -4], [5, -5], [4, -4], [3, -4], [3, -5], [2, -4], [6, -5], [15, 8], [14, 9], [15, 10], [14, 12], [15, 12]]) H(x, -1, z, 'dirt_path');

step('Piso do quintal', 'Na frente da serraria, calce o terreno com tijolos de pedra, tijolos musgosos e rachados, pedregulho musgoso e alguns andesitos polidos, tudo misturado. Deixe manchas de podzol, como casca de árvore no chão.');
const quintal = (x, z) => z >= 13 && z <= 31 && x >= -8 && x <= 16 || z >= 6 && z < 13 && x >= -8 && x <= -2, mancha = new Set(['7,25', '8,25', '8,24', '9,25', '9,26', '7,26', '-5,19', '-4,19', '-4,20', '-3,20', '-6,20', '-4,8', '-3,8', '-3,9', '-5,9', '-3,11', '-1,20']);
each(-8, 16, x => each(6, 31, z => { if (!quintal(x, z) || !/grass/.test(tem(x, -1, z)?.b ?? '') || x > 11 && z < 15) return; const r = sorte(x, z, 5); H(x, -1, z, mancha.has(`${x},${z}`) ? 'podzol' : r < 0.45 ? 'stone_bricks' : r < 0.75 ? 'mossy_stone_bricks' : r < 0.84 ? 'cracked_stone_bricks' : r < 0.94 ? 'mossy_cobblestone' : 'polished_andesite'); }));

step('Guindaste', 'Seis troncos de abeto em pé, com 4 escadas de carvalho-escuro em volta do pé, e 6 deitados em cima. Na ponta, um rebolo e uma corrente seguram uma tora de bétula descascada. Correntes deitadas ligam o rebolo ao pé. Ponha escadas de mão na frente e alçapões de abeto na emenda.');
each(0, 5, h => H(13, h, 27, 'spruce_log')); each(9, 14, x => H(x, 6, 27, 'spruce_log[axis=x]')); H(12, 0, 27, ESC('dark_oak', 'east')); H(14, 0, 27, ESC('dark_oak', 'west')); H(13, 0, 26, ESC('dark_oak', 'south')); H(13, 0, 28, ESC('dark_oak', 'north')); each(1, 5, h => H(13, h, 28, 'ladder[facing=south]')); H(13, 6, 28, ALC('south')); H(13, 6, 26, ALC('north'));
H(9, 5, 27, 'grindstone[face=ceiling,facing=north]'); each(10, 12, x => H(x, 5, 27, 'iron_chain[axis=x]')); each(3, 4, h => H(9, h, 27, 'iron_chain')); each(1, 5, h => H(14, h, 27, 'iron_chain')); each(25, 29, z => H(9, 2, z, BZ));

step('Pilhas e caixotes de madeira', 'Cada caixote é um retângulo de alçapões de abeto abertos, cheio de tábuas, escadas e lajes. Entre eles, pilhas de tábuas de carvalho-escuro, toras deitadas, um barril e uma composteira. Não precisa ficar igual: varie à vontade.');
const caixote = (x1, z1, x2, z2) => { each(x1, x2, x => { H(x, 0, z1 - 1, ALC('north')); H(x, 0, z2 + 1, ALC('south')); }); each(z1, z2, z => { H(x1 - 1, 0, z, ALC('west')); H(x2 + 1, 0, z, ALC('east')); }); };
each(4, 5, x => { each(19, 23, z => H(x, 0, z, 'dark_oak_planks')); H(x, 1, 20, ESC('dark_oak', 'south')); each(21, 23, z => H(x, 1, z, 'dark_oak_planks')); }); each(20, 23, z => H(6, 0, z, 'dark_oak_slab'));
caixote(9, 18, 10, 22); each(18, 22, z => { H(9, 0, z, z < 20 ? 'birch_planks' : 'birch_slab'); H(10, 0, z, 'birch_planks'); if (z < 22) H(10, 1, z, z === 21 ? ESC('birch', 'north') : 'birch_planks'); });
each(16, 20, z => { H(14, 0, z, BZ); H(15, 0, z, 'dark_oak_log[axis=z]'); if (z < 20) H(15, 1, z, 'dark_oak_log[axis=z]'); });
H(1, 0, 21, 'barrel[facing=up]'); H(1, 1, 21, 'barrel[facing=south]'); H(2, 0, 21, 'composter'); H(2, 0, 20, 'barrel[facing=east]');
caixote(-5, 22, -2, 23); each(-5, -2, x => each(22, 23, z => { H(x, 0, z, x > -3 ? 'jungle_slab' : 'jungle_planks'); if (x < -3) H(x, 1, z, 'jungle_planks'); else if (x === -3) H(x, 1, z, ESC('jungle', 'west')); })); H(-5, 2, 22, 'jungle_slab'); H(-5, 2, 23, 'jungle_slab');
caixote(-4, 16, -3, 17); each(-4, -3, x => each(16, 17, z => H(x, 0, z, 'spruce_slab'))); each(9, 16, z => { H(-7, 0, z, 'birch_log[axis=z]'); if (z > 9) H(-6, 0, z, 'spruce_log[axis=z]'); });
each(26, 30, z => { H(-5, 0, z, 'spruce_log[axis=z]'); H(-4, 0, z, 'dark_oak_log[axis=z]'); H(-5, 1, z, 'birch_log[axis=z]'); }); each(2, 4, x => each(28, 29, z => { H(x, 0, z, AB); if (x > 2) H(x, 1, z, x === 3 ? ESC('spruce', 'east') : AB); })); H(4, 2, 29, 'spruce_slab');

step('Cercas e postes de luz', 'Feche os lados do quintal com cerca de abeto. Cada poste é um muro de pedregulho musgoso no pé, 4 cercas em cima, 1 cerca para o lado e uma lanterna pendurada. Na beirada da frente, uns pilaretes de muro de tijolos de pedra. No vídeo ali tem um rio.');
each(5, 31, z => H(-9, 0, z, CERCA)); each(14, 31, z => H(17, 0, z, CERCA)); for (const [x, z, d] of [[-9, 8, 1], [-9, 19, 1], [-9, 28, 1], [17, 15, -1], [17, 25, -1]]) { H(x, 0, z, 'mossy_cobblestone_wall'); each(1, 4, h => H(x, h, z, CERCA)); H(x + d, 4, z, CERCA); H(x + d, 3, z, 'lantern[hanging=true]'); } for (const x of [-7, -2, 2, 7, 12]) H(x, 0, 31, 'stone_brick_wall');
each(-11, 18, x => each(-7, 32, z => { if (tem(x, 0, z) || !/grass_block/.test(tem(x, -1, z)?.b ?? '')) return; const r = sorte(x, z, 7); if (r < 0.16) H(x, 0, z, N('short_grass')); else if (r < 0.185) H(x, 0, z, N(r < 0.17 ? 'dandelion' : r < 0.178 ? 'cornflower' : 'oxeye_daisy')); }));

/* ---------- fios: cada pó de redstone se liga sozinho aos vizinhos, como no jogo ---------- */
const id = b => b?.b.split('[')[0], solid = b => !!b && [P, 'note_block', 'dirt', 'sand', 'tnt', 'obsidian', 'deepslate', 'stone', T].includes(id(b)), SIDES = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
for (const w of map.values()) if (id(w) === FIO) {
  const y = w.y - 1, st = Object.entries(SIDES).map(([k, [dx, dz]]) => {
    const n = get(w.x + dx, y, w.z + dz), up = get(w.x + dx, y + 1, w.z + dz), dn = get(w.x + dx, y - 1, w.z + dz);
    if (id(up) === FIO && !solid(get(w.x, y + 1, w.z))) return [k, 'up'];
    const f = /facing=(\w+)/.exec(n?.b ?? '')?.[1], along = id(n) !== 'repeater' || f === k || SIDES[f]?.[0] === -dx && SIDES[f]?.[1] === -dz;
    return [k, n && (id(n) === FIO || /^(redstone_torch|redstone_wall_torch|lever|comparator|repeater)$/.test(id(n)) && along) || (id(dn) === FIO && !solid(n)) ? 'side' : 'none'];
  }); w.b = `${FIO}[${st.map(q => q.join('=')).join(',')}]`;
}

/* ---------- conferência com a lista do vídeo ---------- */
const conta = {}, contaCasa = {}; for (const { b, s: q } of map.values()) if (!/natural=true|level=[1-8]|half=upper/.test(b)) { const c = q < CASA ? conta : q <= VERDE ? contaCasa : {}; c[b.split('[')[0]] = (c[b.split('[')[0]] ?? 0) + 1; }
const LISTA = { [P]: 276, polished_andesite_slab: 22, stone_brick_stairs: 11, stone_brick_wall: 1, glass: 24, dirt: 1, sand: 1, soul_sand: 2, obsidian: 1, blue_ice: 1, repeater: 8, comparator: 1, redstone_wire: 78, redstone_torch: 9, sticky_piston: 73, piston: 6, dispenser: 1, dropper: 3, observer: 5, hopper: 3, lever: 2, note_block: 1, tnt: 1, spruce_fence_gate: 4, spruce_door: 1, stripped_spruce_log: 78, oak_wall_sign: 2 };
conta.redstone_torch += conta.redstone_wall_torch; for (const k in LISTA) if (conta[k] !== LISTA[k]) console.log('diferente do vídeo:', k, 'modelo', conta[k] ?? 0, 'vídeo', LISTA[k]);
/* a lista da serraria foi feita à mão pelo autor, que mesmo avisa que faltam peças nela: diferença pequena é esperada */
const LISTA2 = { mossy_cobblestone: 37, cobblestone: 31, mossy_cobblestone_stairs: 7, cobblestone_stairs: 5, mossy_cobblestone_wall: 8, cobblestone_wall: 8, deepslate_brick_stairs: 122, cobbled_deepslate_stairs: 41, deepslate_tile_stairs: 67, stripped_spruce_log: 118, spruce_planks: 118, spruce_stairs: 71, spruce_slab: 14, spruce_door: 1, spruce_trapdoor: 15, spruce_fence: 60, spruce_fence_gate: 6, oak_trapdoor: 8, birch_log: 8, stripped_birch_log: 15, birch_planks: 35, birch_stairs: 13, podzol: 56, crafting_table: 2, composter: 4, grindstone: 14, barrel: 4, chest: 9, smithing_table: 2, rail: 8, campfire: 24, lantern: 11, stonecutter: 2, iron_chain: 3, hopper: 3, item_frame: 3, dead_bush: 3, rose_bush: 2 };
for (const k in LISTA2) if (contaCasa[k] !== LISTA2[k]) console.log('serraria:', k, 'modelo', contaCasa[k] ?? 0, 'vídeo', LISTA2[k]);

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-arvores.json', import.meta.url), JSON.stringify({ ordem: 100, farm: true, id: 'farm-arvores', title: 'Farm automática de árvores', summary: 'Farm subterrânea de carvalho, bétula e abeto para a edição Java, escondida embaixo de uma serraria. Você só planta: a máquina aduba, empurra os troncos, explode e manda tudo para os baús da casa. Tem também o quintal, com guindaste e pilhas de madeira. O autor fala em cerca de 20 mil troncos por hora.', ground: 'pedra', source: { url: 'https://www.youtube.com/watch?v=WNZx4N-0D68', author: 'armun' },
  doubts: ['Funciona só na edição Java. O duplicador de TNT costuma vir bloqueado em servidores como os que usam Paper.', 'Teste primeiro em um mundo criativo: aqui a máquina foi copiada do vídeo bloco a bloco, mas não foi ligada no jogo.', 'O ponto exato das fontes de água na base da máquina e abaixo da fenda foi deduzido.', 'Se os itens pararem no canto do canal, cave esse canto 1 bloco a mais.', 'Na casa, a mistura de pedregulho musgoso e a das telhas é ao acaso, como no vídeo. As folhas, as lanternas de dentro e o quintal estão em posições aproximadas.'], steps, pal, b: out }));
console.log('farm', out.length / 5, 'blocos', steps.length, 'etapas');

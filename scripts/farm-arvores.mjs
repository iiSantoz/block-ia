/* Farm automática de árvores do armun. x para a direita, z para a frente; y = 0 é o piso da sala, 22 blocos abaixo da grama.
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
M(6, 3, 12, 'chest[facing=south,type=left]'); M(7, 3, 12, 'chest[facing=south,type=right]'); M(7, 3, 9, 'dispenser[facing=north]'); M(7, 3, 10, 'observer[facing=south]'); M(7, 3, 11, 'note_block');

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
const conta = {}; for (const { b } of map.values()) if (!/natural=true|level=[1-8]|half=upper/.test(b)) conta[b.split('[')[0]] = (conta[b.split('[')[0]] ?? 0) + 1;
const LISTA = { [P]: 276, polished_andesite_slab: 22, stone_brick_stairs: 11, stone_brick_wall: 1, glass: 24, dirt: 1, sand: 1, soul_sand: 2, obsidian: 1, blue_ice: 1, repeater: 8, comparator: 1, redstone_wire: 78, redstone_torch: 9, sticky_piston: 73, piston: 6, dispenser: 1, dropper: 3, observer: 5, hopper: 3, lever: 2, note_block: 1, tnt: 1, spruce_fence_gate: 4, spruce_door: 1, stripped_spruce_log: 78, oak_wall_sign: 2 };
conta.redstone_torch += conta.redstone_wall_torch; for (const k in LISTA) if (conta[k] !== LISTA[k]) console.log('diferente do vídeo:', k, 'modelo', conta[k] ?? 0, 'vídeo', LISTA[k]);

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-arvores.json', import.meta.url), JSON.stringify({ ordem: 100, farm: true, id: 'farm-arvores', title: 'Farm automática de árvores', summary: 'Farm subterrânea de carvalho, bétula e abeto para a edição Java. Você só planta: a máquina aduba, empurra os troncos, explode e manda tudo para a superfície. O autor fala em cerca de 20 mil troncos por hora.', ground: 'pedra', source: { url: 'https://www.youtube.com/watch?v=WNZx4N-0D68', author: 'armun' },
  doubts: ['Funciona só na edição Java. O duplicador de TNT costuma vir bloqueado em servidores como os que usam Paper.', 'Teste primeiro em um mundo criativo: aqui a máquina foi copiada do vídeo bloco a bloco, mas não foi ligada no jogo.', 'O ponto exato das fontes de água na base da máquina e abaixo da fenda foi deduzido.', 'Se os itens pararem no canto do canal, cave esse canto 1 bloco a mais.'], steps, pal, b: out }));
console.log('farm', out.length / 5, 'blocos', steps.length, 'etapas');

/* Super fornalha com fazenda de bambu e castelo, do Kianix. x cresce para a direita, z para a frente, y = 0 é o piso rente à grama.
   Planta: base de 19 x 17. As medidas do castelo saíram dos quadros de frente, de lado e de cima do vídeo. */
import { writeFileSync } from 'node:fs';
import { mistura } from './modelo.mjs';
const steps = [], map = new Map(); let s = -1; const DX = 2, DZ = 2;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const has = (x, y, z) => map.has(`${x},${y},${z}`);
/* o lado direito é o espelho do esquerdo */
const FLIP = { east: 'west', west: 'east', south_east: 'south_west', south_west: 'south_east', north_east: 'north_west', north_west: 'north_east', left: 'right', right: 'left' };
const mirror = b => b.replace(/(facing|shape|type|hinge)=(\w+)/g, (_, k, v) => `${k}=${FLIP[v] ?? v}`);
const two = (x, y, z, b) => { set(x, y, z, b); if (x !== 9) set(18 - x, y, z, mirror(b)); };
const C = 'smooth_stone', S = 'stone', SB = 'stone_bricks', DS = 'deepslate_brick_stairs', L = 'stripped_spruce_log', TB = 'tuff_bricks';
const rail = (x, y, z, sh, id = 'rail') => set(x, y, z, `${id}[shape=${sh}]`), P = 'powered_rail', NS = 'north_south', EW = 'east_west';

/* parede do castelo: 3 materiais misturados */
const M = (x, y, z) => mistura(x, y, z, 'polished_tuff', 'tuff', TB, 'polished_tuff', 'tuff', TB, 'polished_tuff', 'tuff', TB, 'polished_tuff');

/* ---------- base ---------- */
const pit = new Set(); { const add = (x, z) => { pit.add(`${x},${z}`); pit.add(`${18 - x},${z}`); };
  each(1, 8, z => add(2, z)); each(2, 7, x => add(x, 1)); each(2, 5, z => each(5, 7, x => add(x, z))); add(8, 3); add(9, 4); add(9, 5); }
const inPit = (x, z) => pit.has(`${x},${z}`), pad = (x, z) => { const e = Math.min(x, 18 - x); return e >= 2 ? z >= 0 && z <= 16 : e === 1 ? z >= 1 && z <= 16 : e === 0 && z >= 6 && z <= 14; };
step('Base', 'Marque a base rente à grama: 19 blocos de largura por 17 de fundo, com os cantos recortados. Qualquer bloco sólido serve. As 2 valas e as 2 salas de redstone têm 2 de fundo. A sala do meio, a do baú de saída, tem 1.');
each(0, 18, x => each(0, 16, z => { if (!pad(x, z)) return; if (inPit(x, z)) { set(x, -2, z, S); return; }
  const near = [-1, 0, 1].some(a => [-1, 0, 1].some(b => inPit(x + a, z + b))), rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !pad(x + a, z + b)); set(x, 0, z, near || rim ? C : S); if (near) set(x, -1, z, C); }));
two(2, -1, 8, C); two(7, -1, 5, C); each(4, 5, z => set(9, -1, z, C));

/* ---------- redstone, igual dos dois lados ---------- */
step('Trilhos da vala', 'Nos 2 lados, ponha trilhos no fundo da vala, da frente até a sala de redstone. São 2 curvas: uma no canto e outra ao entrar na sala. Logo depois do canto vai 1 trilho elétrico, com 1 tocha de redstone presa na parede de trás, em cima dele.');
two(2, -1, 1, 'rail[shape=south_east]'); each(2, 6, z => two(2, -1, z, `rail[shape=${NS}]`)); two(2, -1, 7, 'rail[shape=ascending_south]'); two(3, -1, 1, `${P}[shape=${EW}]`); each(4, 6, x => two(x, -1, 1, `rail[shape=${EW}]`)); two(7, -1, 1, 'rail[shape=south_west]'); two(3, 0, 1, 'redstone_wall_torch[facing=south]');
step('Estação do carrinho', 'Na sala, ponha 1 trilho, 1 trilho elétrico e 1 trilho detector que sobe encostado em 1 bloco. Ao lado do trilho elétrico, no vão da parede, 1 tocha de redstone.');
two(7, -1, 2, `rail[shape=${NS}]`); two(7, -1, 3, `${P}[shape=${NS}]`); two(7, -1, 4, 'detector_rail[shape=ascending_south]'); two(8, -1, 3, 'redstone_torch');
step('Baús de entrada', 'Em cima do bloco e do trilho detector, ponha 1 baú duplo em cada lado. O da direita recebe o que você quer assar. O da esquerda recebe combustível extra.');
two(7, 0, 4, 'chest[facing=west,type=right]'); two(7, 0, 5, 'chest[facing=west,type=left]');
step('Medidor do carrinho', 'Ao lado do trilho detector, 1 comparador que lê o carrinho, com 1 bloco na frente dele. Desse bloco sai 1 repetidor, e depois 1 pó de redstone. Entre o pó e o trilho vai 1 barril, com 1 pó em cima. Entre o barril e o primeiro comparador, ponha mais 1 comparador, que lê o barril.');
two(6, -1, 4, 'comparator[facing=east]'); two(5, -1, 4, C); two(5, -1, 3, 'repeater[facing=south]'); two(5, -1, 2, 'redstone_wire'); two(6, -1, 2, 'barrel[facing=up]'); two(6, 0, 2, 'redstone_wire'); two(6, -1, 3, 'comparator[facing=north]');
step('Alvo e portão', 'Em cima do trilho, ao lado do pó do barril, ponha 1 bloco de alvo. Entre o alvo e o baú, 1 portão de carvalho. O portão precisa ficar aberto.');
two(7, 0, 2, 'target'); two(7, 0, 3, 'oak_fence_gate[facing=south,open=true]');
step('Medidor do baú', 'Ponha 3 blocos no fundo da sala. Em cima, 1 comparador que lê o baú e outro que recebe o sinal do primeiro. Na frente do segundo, 1 bloco com 1 tocha de redstone do lado. Ela só apaga quando há itens no baú.');
two(6, -1, 5, C); two(5, -1, 5, C); two(5, 0, 5, C); two(6, 0, 5, 'comparator[facing=east]'); two(5, 0, 4, 'comparator[facing=south]'); two(5, 0, 3, C); two(6, 0, 3, 'redstone_wall_torch[facing=east]');
step('Baú de saída', 'No meio, ponha 1 baú duplo. É nele que os itens prontos chegam. Coloque 5 pilhas de qualquer bloco em cada barril: assim o carrinho só parte quando juntar cerca de 1 pilha de itens. Cada 5,4 pilhas no barril somam 1 pilha no carrinho.');
set(9, 0, 4, 'chest[facing=west,type=right]'); set(9, 0, 5, 'chest[facing=west,type=left]');

/* ---------- fornalhas: 3 bancadas ----------
   d = distância para fora a partir da fornalha (d = 0), w = posição ao longo da bancada */
const BANKS = [
  { at: (d, w) => [4 - d, w], in: 'east', out: 'west', lo: 'north', hi: 'south', a: 7, b: 13, ax: 'z' },
  { at: (d, w) => [14 + d, w], in: 'west', out: 'east', lo: 'north', hi: 'south', a: 7, b: 13, ax: 'z' },
  { at: (d, w) => [w, 4 - d], in: 'south', out: 'north', lo: 'west', hi: 'east', a: 7, b: 11, ax: 'x' },
];
const bank = f => BANKS.forEach(k => f((d, y, w, b) => { const [x, z] = k.at(d, w); set(x, y, z, b); }, k));
step('Funis de baixo', 'Em cima do baú do meio, empilhe 2 funis. Do funil de cima saem 5 funis para cada lado, e depois 9 para a frente. Cada um aponta para o anterior, até chegar no baú.');
set(9, 1, 4, 'hopper'); set(9, 2, 4, 'hopper'); each(4, 8, x => two(x, 2, 4, 'hopper[facing=east]')); each(5, 13, z => two(4, 2, z, 'hopper[facing=north]'));
step('19 fornalhas', 'Em cima dos funis, ponha 7 fornalhas em cada lado e 5 no meio, todas viradas para dentro.');
bank((p, k) => each(k.a, k.b, w => p(0, 3, w, `furnace[facing=${k.in}]`)));
step('Funis de combustível', 'Atrás de cada fornalha, 1 funil apontado para ela. Ligue as 3 fileiras com blocos na mesma altura.');
bank((p, k) => each(k.a, k.b, w => p(1, 3, w, `hopper[facing=${k.in}]`))); each(3, 6, z => two(3, 3, z, S)); each(4, 6, x => two(x, 3, 3, S));
step('Funis de cima', 'Em cima de cada fornalha, 1 funil apontado para baixo. Ligue as fileiras com blocos de novo.');
bank((p, k) => each(k.a, k.b, w => p(0, 4, w, 'hopper'))); each(4, 6, z => two(4, 4, z, S)); each(5, 6, x => two(x, 4, 4, S));

/* ---------- caminho dos carrinhos ---------- */
step('Subida da direita', 'Do lado direito, faça uma escada de 3 blocos saindo da vala e, no alto, uma volta em U com 3 de comprimento. Suba os trilhos por ela: 3 elétricos embaixo e o resto comum. Prenda 1 alavanca no bloco de baixo e ligue.');
set(16, 1, 10, S); set(16, 2, 11, S); set(16, 3, 12, S); each(13, 15, z => set(16, 4, z, S)); for (const x of [14, 15]) for (const z of [14, 15]) set(x, 4, z, S);
each(8, 12, z => rail(16, z - 8, z, 'ascending_south', z < 11 ? P : 'rail')); rail(16, 5, 13, NS); rail(16, 5, 14, NS, P); rail(16, 5, 15, 'north_west'); rail(15, 5, 15, EW); rail(14, 5, 15, 'north_east'); set(16, 1, 11, 'lever[face=wall,facing=south,powered=true]'); set(15, 5, 14, 'lever[face=floor,facing=north,powered=true]');
step('Trilho dos itens', 'Continue os trilhos em cima dos funis de cima, dando a volta nas 3 bancadas. Ponha 1 trilho elétrico antes e 1 depois de cada curva, e 2 no fim. Feche o fim com 2 blocos e 1 alavanca.');
each(5, 14, z => rail(14, 5, z, NS, z === 5 || z === 14 ? P : 'rail')); rail(14, 5, 4, 'south_west'); each(5, 13, x => rail(x, 5, 4, EW, x === 5 || x === 13 ? P : 'rail')); rail(4, 5, 4, 'south_east'); each(5, 14, z => rail(4, 5, z, NS, z === 5 || z > 12 ? P : 'rail'));
set(4, 4, 14, S); set(4, 4, 15, S); set(4, 5, 15, S); set(3, 5, 15, 'lever[face=wall,facing=west,powered=true]');
step('Subida da esquerda', 'Do lado esquerdo, a subida tem 1 bloco a menos: 2 blocos e uma volta em L. Use também 3 trilhos elétricos embaixo e 1 alavanca ligada.');
set(2, 1, 10, S); set(2, 2, 11, S); each(12, 14, z => set(2, 3, z, S)); set(3, 3, 14, S); each(8, 11, z => rail(2, z - 8, z, 'ascending_south', z < 11 ? P : 'rail')); rail(2, 4, 12, NS); rail(2, 4, 13, NS, P); rail(2, 4, 14, 'north_east'); rail(3, 4, 14, 'north_west'); set(2, 1, 11, 'lever[face=wall,facing=south,powered=true]');
step('Trilho do combustível', 'Esse trilho passa em cima dos funis de trás, 1 bloco abaixo do outro, e dá a mesma volta. Ele termina encostado no bloco da subida da direita.');
each(4, 13, z => rail(3, 4, z, NS, z === 5 ? P : 'rail')); rail(3, 4, 3, 'south_east'); each(4, 14, x => rail(x, 4, 3, EW, x === 5 || x === 13 ? P : 'rail')); rail(15, 4, 3, 'south_west'); each(4, 13, z => rail(15, 4, z, NS, z === 5 || z > 11 ? P : 'rail'));
step('Alavancas dos trilhos', 'Ponha 5 blocos ao lado das curvas, cada um com 1 alavanca encostada no trilho elétrico. Ligue todas. Os 2 de trás ligam os trilhos de cima e de baixo ao mesmo tempo.');
two(2, 4, 6, S); two(2, 4, 5, 'lever[face=wall,facing=north,powered=true]'); two(4, 5, 3, S); two(5, 5, 3, 'lever[face=wall,facing=east,powered=true]'); set(1, 4, 14, S); set(1, 4, 13, 'lever[face=wall,facing=north,powered=true]');

/* ---------- fazenda de bambu ---------- */
step('Barro', 'Atrás de cada bancada, em cima do trilho do combustível, ponha 1 fileira de barro: 7 em cada lado e 5 no meio. O carrinho com funil puxa o bambu através dele.');
bank((p, k) => each(k.a, k.b, w => p(1, 5, w, 'mud')));
step('Pistões', 'Atrás do barro e 1 bloco acima, faça 1 fileira de tijolos de tufo. A 2 blocos dela e 1 acima, outra fileira de blocos. Ela já pode ser de tufo, porque depois faz parte da parede do castelo. Prenda nela os pistões grudentos, virados para o bambu.');
bank((p, k) => each(k.a, k.b, w => { p(2, 6, w, TB); const [x, z] = k.at(4, w); set(x, 7, z, M(x, 7, z)); p(3, 7, w, `sticky_piston[facing=${k.in}]`); }));
step('Muro que leva o sinal', 'Em cima da última fileira, ponha observadores olhando para cima. Sobre eles, um muro de pedregulho com 9 de altura. No alto, do lado de dentro, prenda 1 fileira de alçapões de carvalho fechados. Quando um alçapão se mexe, o muro muda de forma de cima até embaixo e avisa o observador.');
bank((p, k) => each(k.a, k.b, w => { p(4, 8, w, 'observer[facing=up]'); each(9, 17, y => p(4, y, w, 'cobblestone_wall')); p(3, 17, w, `oak_trapdoor[facing=${k.in},half=top]`); }));
step('Parede do bambu', 'Suba a parede de tijolos de tufo na frente dos pistões. Os blocos que os pistões empurram são de tufo entalhado. No alto, encostados nos alçapões, observadores olhando para o lado do bambu.');
bank((p, k) => each(k.a, k.b, w => { p(2, 7, w, 'chiseled_tuff'); each(8, 16, y => p(2, y, w, TB)); p(2, 17, w, `observer[facing=${k.in}]`); }));
step('Vidro', 'Do outro lado do barro, 1 bloco acima do trilho de cima, faça uma parede de vidro com 12 de altura. Deixe livres as 2 pontas do alto: ali vai pedra luminosa.');
bank((p, k) => each(k.a, k.b, w => each(6, 17, y => { if (y < 17 || (w !== k.a && w !== k.b)) p(0, y, w, 'glass'); })));
step('Bambu', 'Plante 1 bambu em cada barro. Quando um deles cresce até o observador, os pistões cortam e o carrinho recolhe.');
bank((p, k) => each(k.a, k.b, w => { const h = 3 + Math.floor(mistura(k.a + w, w * 3, k.in.length, 0, 1, 3, 5, 6)); each(0, h, i => p(1, 6 + i, w, i ? 'bamboo[natural=true]' : 'bamboo')); }));

/* ---------- acabamento de dentro ---------- */
step('Piso', 'Um bloco acima da base, cubra o meio com tijolos de pedra. Nos 2 lados, ponha 3 lâmpadas de cobre com 1 bloco entre elas e, na frente delas, 7 escadas com a parte baixa virada para a luz. Deixe um vão atrás de cada baú para poder abrir.');
each(6, 16, z => two(5, 1, z, [8, 10, 12].includes(z) ? 'copper_bulb' : SB)); each(5, 17, z => two(6, 1, z, z >= 7 && z <= 13 ? 'stone_brick_stairs[facing=east]' : SB)); each(7, 16, z => { two(7, 1, z, SB); set(9, 1, z, SB); }); each(5, 16, z => two(8, 1, z, SB));
step('Tampas dos baús', 'Em cima da parte da frente de cada baú, 1 alçapão de abeto aberto. Na frente dele, 1 escada com a parte baixa virada para o baú.');
for (const x of [7, 9, 11]) { set(x, 1, 5, 'spruce_trapdoor[facing=south,open=true]'); set(x, 1, 6, 'stone_brick_stairs[facing=south]'); }
step('Colunas', 'Nas 2 pontas de cada bancada, levante 2 colunas de tronco de abeto descascado. A de dentro vai do piso até o alto. A de fora fica ao lado do bambu e leva 3 pedras luminosas.');
bank((p, k) => { for (const w of [k.a - 1, k.b + 1]) { each(2, 18, y => p(-1, y, w, L)); each(k.in === 'west' && w > k.b ? 6 : 5, 18, y => p(1, y, w, [6, 10, 14].includes(y) ? 'glowstone' : L)); } });
step('Alçapões e luz', 'Entre as 2 colunas, feche com 12 alçapões de abeto em pé. Eles seguram os bambus que pulam para fora. No alto do vidro, 1 pedra luminosa em cada ponta.');
bank((p, k) => { each(6, 17, y => { p(0, y, k.a - 1, `spruce_trapdoor[facing=${k.lo},open=true]`); p(0, y, k.b + 1, `spruce_trapdoor[facing=${k.hi},open=true]`); }); p(0, 17, k.a, 'glowstone'); p(0, 17, k.b, 'glowstone'); });
step('Bancada', 'Na frente dos funis de baixo, ponha escadas de tijolos de ardósia. Em cima das fornalhas, mais 1 fileira de cabeça para baixo. No meio, troque 3 escadas de baixo por blocos inteiros. Nas pontas, 1 grade de ferro na frente da fornalha.');
bank((p, k) => { each(k.a, k.b, w => { p(-1, 2, w, k.ax === 'x' && w % 2 ? 'deepslate_bricks' : `${DS}[facing=${k.out}]`); p(-1, 4, w, `${DS}[facing=${k.out},half=top]`); }); for (const w of [k.a, k.b]) p(-1, 3, w, 'iron_bars'); });
step('Beirada do bambu', 'Em cima das escadas, 1 fileira de escadas de tijolos de tufo, com 1 tufo entalhado em cada ponta. Sobre cada ponta, 1 muro de tijolos de tufo.');
bank((p, k) => each(k.a, k.b, w => { const end = w === k.a || w === k.b; p(-1, 5, w, end ? 'chiseled_tuff' : `tuff_brick_stairs[facing=${k.out}]`); if (end) p(-1, 6, w, 'tuff_brick_wall'); }));
step('Arcos do alto', 'Na mesma linha, no alto, faça 1 arco de tufo em cada bancada: 4 de altura nas pontas e meio bloco no centro. Embaixo de cada ponta, 1 muro de tufo polido e 6 correntes até a beirada.');
bank((p, k) => each(k.a, k.b, w => { const e = Math.min(w - k.a, k.b - w), wide = k.b - k.a > 4, col = e === 0 ? ['chiseled_tuff', 'chiseled_tuff_bricks', TB] : wide && e === 1 ? ['chiseled_tuff_bricks', TB] : e === (wide ? 2 : 1) ? ['polished_tuff'] : [];
  col.forEach((b, i) => p(-1, 17 - i, w, b)); p(-1, 17 - col.length, w, 'tuff_brick_slab[type=top]'); if (!e) { p(-1, 13, w, 'polished_tuff_wall'); each(7, 12, y => p(-1, y, w, 'iron_chain')); } }));
step('Vigas', 'Em cima dos arcos, 1 fileira de troncos deitados. Uma camada acima, 2 vigas compridas, da frente até o fundo, e 2 que as ligam: uma na frente e outra perto da bancada do meio.');
each(5, 14, z => two(5, 18, z, `${L}[axis=z]`)); each(6, 12, x => set(x, 18, 5, `${L}[axis=x]`)); each(1, 17, z => two(6, 19, z, `${L}[axis=z]`)); each(7, 11, x => { set(x, 19, 6, `${L}[axis=x]`); set(x, 19, 17, `${L}[axis=x]`); });
step('Lanternas e molduras', 'Ao lado das colunas, ponha 6 muros de tijolos de tufo com 1 lanterna de cobre em cima. Nos 3 blocos inteiros do meio, 1 moldura em cada, para marcar os baús: combustível à esquerda, saída no meio e entrada à direita.');
for (const z of [6, 14, 16]) { two(6, 2, z, 'tuff_brick_wall'); two(6, 3, z, 'copper_lantern'); } for (const x of [7, 9, 11]) set(x, 2, 6, 'item_frame[facing=south]');

/* ---------- castelo ---------- */
const wall = (x, y1, y2, z, both = true) => each(y1, y2, y => (both ? [x, 18 - x] : [x]).forEach(X => { if (map.get(`${X},${y},${z}`)?.b !== M(X, y, z)) set(X, y, z, M(X, y, z)); }));
/* coroa: pilares com ameia em cima e muro embaixo; entre eles, 1 bloco de altura feito com 2 lajes */
const pillar = (x, z, top, h) => { each(top - h + 1, top, y => two(x, y, z, M(x, y, z))); two(x, top - h, z, 'polished_tuff_wall'); two(x, top + 1, z, 'polished_tuff_wall'); }, gap = (x, z, top) => { two(x, top, z, 'tuff_brick_slab'); two(x, top - 1, z, 'tuff_brick_slab[type=top]'); };
const windowAt = (x, y1, y2, z) => { two(x, y1 - 1, z, 'tuff_brick_slab'); each(y1, y2, y => two(x, y, z, `${mistura(x, y, z, 'exposed', 'exposed', 'weathered')}_copper_bars`)); two(x, y2 + 1, z, 'tuff_brick_slab[type=top]'); };
step('Torres de baixo, na frente', 'Agora o castelo. Misture tufo, tufo polido e tijolos de tufo à vontade. Em cada canto da frente, 1 parede em L com 6 de altura e uma janela de cobre de 2 de altura. Do lado de dentro, 1 coluna 1 bloco mais para a frente.');
each(1, 4, x => wall(x, 1, 6, 16)); wall(1, 1, 6, 15); wall(5, 1, 6, 17); wall(5, 2, 6, 16); windowAt(2, 2, 3, 16);
step('Coroa das torres da frente', 'Na frente e nos lados, 1 bloco para fora, ponha pilares de 3 de altura, 1 sim e 1 não. Cada um leva 1 muro de tufo polido em cima e 1 embaixo. Entre eles, 2 lajes de tijolos de tufo. O chão de cima é de lajes de abeto.');
for (const x of [1, 3]) pillar(x, 17, 7, 3); for (const x of [2, 4]) gap(x, 17, 7); pillar(0, 16, 7, 3); gap(0, 15, 7); each(1, 4, x => two(x, 7, 16, 'spruce_slab'));
step('Entrada', 'Entre as 2 colunas, faça a parede da entrada com barris, 7 de largura e 5 de altura, com 1 porta de abeto no meio. Embaixo dela, 2 barris de cada lado de 1 tábua. Em cima, 1 fileira de cerca de abeto.');
two(7, 1, 17, 'barrel[facing=up]'); two(8, 1, 17, 'barrel[facing=up]'); set(9, 1, 17, 'spruce_planks'); each(6, 12, x => { each(2, 6, y => { if (x !== 9 || y > 3) set(x, y, 17, 'barrel[facing=up]'); }); set(x, 7, 17, 'spruce_fence'); }); set(9, 2, 17, 'spruce_door[facing=north,half=lower]'); set(9, 3, 17, 'spruce_door[facing=north,half=upper]');
step('Arco da porta', 'Na frente dos barris, uma parede de tufo com 7 de largura e 7 de altura. No meio, um arco de 3 de largura, com 2 escadas de cabeça para baixo no alto. No chão do arco, 3 lajes.');
const F = { 7: 'PPBTPPP', 6: 'TB...PT', 5: 'PB...TB', 4: 'PP...TT', 3: 'PT...BP', 2: 'TP...PB', 1: 'BP...TP' }, K = { P: 'polished_tuff', T: 'tuff', B: TB };
for (const y in F) [...F[y]].forEach((k, i) => { if (K[k]) set(6 + i, Number(y), 18, K[k]); }); set(8, 6, 18, 'polished_tuff_stairs[facing=west,half=top]'); set(10, 6, 18, 'polished_tuff_stairs[facing=east,half=top]'); each(8, 10, x => set(x, 1, 18, 'tuff_brick_slab'));
step('Frente de cima', 'Em cima do arco, 2 fileiras de escadas de cabeça para baixo, que formam 2 frisos. Depois suba a parede até 23 de altura, com 2 janelas compridas de 6 de altura.');
each(6, 12, x => { for (const y of [8, 9]) set(x, y, 18, 'polished_tuff_stairs[facing=north,half=top]'); wall(x, 10, 23, 18, false); }); windowAt(8, 13, 18, 18);
step('Torres de cima, na frente', 'Recue 1 bloco e suba as torres da frente até 18 de altura, com 1 janela de 5 em cada. Entre a torre e a frente, a parede vai até 23.');
each(1, 4, x => wall(x, 7, 18, 15)); windowAt(3, 10, 14, 15); each(15, 17, z => wall(5, 7, 23, z)); each(1, 5, y => two(5, y, 15, y > 1 ? M(5, y, 15) : SB));
step('Fundo de baixo', 'Atrás, faça igual: 2 cantos de 6 de altura, com 1 janela em cada. No meio, 1 bloco para fora, uma parede de 7 de largura e 7 de altura que esconde a redstone.');
each(2, 5, x => wall(x, 1, 6, 1)); each(2, 5, z => wall(1, 1, 6, z)); windowAt(3, 2, 3, 1); each(6, 12, x => wall(x, 1, 7, 0, false));
step('Coroa do fundo', 'Ponha a mesma coroa nos 2 cantos de trás e cubra o chão de cima com lajes de abeto.');
for (const x of [2, 4]) pillar(x, 0, 7, 3); for (const x of [3, 5]) gap(x, 0, 7); for (const z of [2, 4]) pillar(0, z, 7, 3); for (const z of [3, 5]) gap(0, z, 7); gap(1, 1, 7); each(1, 4, x => each(1, 4, z => { if (x + z > 2) two(x, 7, z, 'spruce_slab'); }));
step('Torres de cima, no fundo', 'Atrás, a parede de cima encosta nas bancadas: 4 de largura, com 1 janela de 5. Dela sai outra parede até o fundo, que vai a 23 de altura.');
each(1, 4, x => wall(x, 7, 18, 5)); windowAt(3, 10, 14, 5); each(1, 4, z => wall(5, 7, 23, z)); wall(5, 2, 17, 5);
step('Moldura do muro de trás', 'Dos 2 lados do muro de pedregulho, 1 coluna de tufo. Em cima, feche com uma parede de 7 de largura até 23 de altura.');
for (const x of [6, 12]) wall(x, 8, 17, 0, false); each(6, 12, x => wall(x, 18, 23, 0, false));
step('Lados de baixo', 'Em cada lado, uma parede de 9 de largura e 7 de altura. Na frente dela, 4 contrafortes: 4 blocos e 1 escada em cima, com 1 bloco de espaço entre eles.');
each(6, 14, z => wall(0, 1, 7, z)); for (const z of [7, 9, 11, 13]) { wall(-1, 1, 4, z); two(-1, 5, z, 'polished_tuff_stairs[facing=east]'); }
step('Moldura dos muros dos lados', 'Dos 2 lados de cada muro de pedregulho, 1 coluna de tufo. Em cima, 1 fileira de 9 blocos.');
for (const z of [6, 14]) wall(0, 8, 17, z); each(6, 14, z => wall(0, 18, 18, z));
step('Coroa dos lados', 'No alto dos lados e das 4 torres, faça outra coroa. Aqui os pilares têm 2 de altura.');
for (const z of [7, 9, 11, 13]) pillar(-1, z, 19, 2); for (const z of [6, 8, 10, 12, 14]) gap(-1, z, 19); for (const z of [4, 16]) { for (const x of [2, 4]) pillar(x, z, 19, 2); for (const x of [1, 3]) gap(x, z, 19); } for (const z of [5, 15]) gap(0, z, 19);
step('Telhado dos lados', 'Cubra os lados com lajes de abeto. Em cima do bambu, ponha 7 alçapões de carvalho em cada lado: o vazado deixa a luz do dia passar.');
each(0, 4, x => each(5, 15, z => { if (x === 0 && (z === 5 || z === 15)) return; two(x, 19, z, x === 3 && z >= 7 && z <= 13 ? 'oak_trapdoor[facing=south]' : 'spruce_slab'); }));
step('Paredes altas', 'Em cima das vigas dos lados, suba a parede do salão até 23 de altura, da frente até o fundo.');
each(6, 14, z => wall(5, 19, 23, z)); wall(5, 19, 23, 5);
step('Coroa principal', 'Em volta do salão, no alto, a última coroa: 9 pilares em cada lado, 4 na frente e 4 atrás.');
each(1, 17, z => (z % 2 ? pillar(4, z, 24, 2) : gap(4, z, 24))); for (const z of [-1, 19]) { for (const x of [6, 8]) pillar(x, z, 24, 2); gap(7, z, 24); gap(9, z, 24); } for (const z of [0, 18]) gap(5, z, 24);
step('Telhado principal', 'Cubra o salão com lajes de abeto. Em cima do bambu do meio, 5 alçapões de carvalho para a luz entrar.');
each(5, 13, x => each(0, 18, z => { if ((x === 5 || x === 13) && (z === 0 || z === 18)) return; set(x, 24, z, z === 3 && x >= 7 && x <= 11 ? 'oak_trapdoor[facing=south]' : 'spruce_slab'); }));
step('Folhas', 'Do lado de dentro, enfeite as vigas com folhas de azaleia na metade da frente e folhas de carvalho-pálido perto do bambu do meio. Deixe alguns cachos descerem.');
const leaf = (x, y, z, b) => { for (const X of [x, 18 - x]) if (!has(X, y, z)) set(X, y, z, b); };
each(9, 16, z => { const h = mistura(z, 3, 1, 0, 1, 2); leaf(7, 20, z, 'azalea_leaves'); leaf(6, 20, z, 'azalea_leaves'); if (z % 3) leaf(7, 19, z, 'azalea_leaves'); each(18 - h, 18, y => { if (z % 2) leaf(6, y, z, 'azalea_leaves'); }); }); each(9, 17, y => leaf(6, y, 16, 'azalea_leaves'));
each(7, 9, z => { each(18 - (z % 3) * 2, 21, y => leaf(7, y, z, 'pale_oak_leaves')); each(17 - (z % 2) * 3, 20, y => leaf(6, y, z, 'pale_oak_leaves')); leaf(8, 20, z, 'pale_oak_leaves'); leaf(8, 21, z, 'pale_oak_leaves'); }); each(20, 22, y => leaf(7, y, 6, 'pale_oak_leaves')); leaf(8, 20, 6, 'pale_oak_leaves');
step('Lanternas penduradas', 'Entre as folhas, pendure 12 lanternas de cobre oxidado, cada uma com 1 corrente. Nos 4 cantos de baixo, por dentro, 1 lanterna comum em cada.');
for (const [x, y, z] of [[7, 17, 10], [8, 19, 8], [7, 15, 8], [7, 17, 13], [8, 19, 7], [7, 17, 15]]) { let t = y; while (t < 23 && !has(x, t, z)) t++; const c = Math.min(t - 1, y); two(x, c, z, 'iron_chain'); two(x, c - 1, z, 'oxidized_copper_lantern[hanging=true]'); }
for (const z of [3, 15]) two(2, 6, z, 'lantern[hanging=true]');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/super-fornalha.json', import.meta.url), JSON.stringify({ ordem: 112, farm: true, id: 'super-fornalha', title: 'Super fornalha', summary: '19 fornalhas automáticas dentro de um castelo de tufo. Você põe os itens em um baú, o carrinho distribui, e uma fazenda de bambu atrás das fornalhas faz o combustível sozinha. Serve para Java e Bedrock, 1.21 ou mais nova.', source: { url: 'https://www.youtube.com/watch?v=KokkkP3KSXU', author: 'Kianix' },
  doubts: ['Faltam no desenho os 2 carrinhos com funil. Ponha 1 em cada trilho, na sala de redstone, depois de terminar tudo.', 'A mistura de tufo, tufo polido e tijolos de tufo nas paredes é livre: o desenho não copia bloco por bloco.', 'As folhas e as lanternas penduradas foram colocadas por aproximação, porque o vídeo mostra essa parte rápido e no escuro.', 'A lista do vídeo tem 44 escadas de abeto que não aparecem com clareza na imagem, e por isso ficaram fora. Nas coroas, parte das lajes de tufo do desenho pode ser escada no original.', 'O vídeo não tem narração. A direção dos comparadores e a posição de alguns trilhos elétricos foram tiradas da imagem: confira no vídeo antes de fechar as paredes.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|half=upper/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

/* Farm de papel do Kianix. x cresce para a direita, z para a frente. Torre em x = 0..10 e z = 0..10; salão em x = 11..31 e z = 1..9. y = 0 é a grama.
   A torre tem 4 andares de cana iguais, um a cada 6 blocos. O conversor de cana em papel fica em cima do teto do salão. */
import { writeFileSync } from 'node:fs';
import { mistura } from './modelo.mjs';
const steps = [], map = new Map(); let s = -1; const DX = 2, DZ = 2;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, has = (x, y, z) => map.has(`${x},${y},${z}`), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const set = (x, y, z, b) => { if (has(x, y, z)) console.log('TROCOU', x, y, z, map.get(`${x},${y},${z}`).b, '->', b); map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b, s }); }, free = (x, y, z, b) => { if (!has(x, y, z)) set(x, y, z, b); };
/* os dois lados do salão são espelhados em volta de z = 5 */
const flip = b => b.replace(/facing=(north|south)/, (_, f) => `facing=${f === 'north' ? 'south' : 'north'}`), both = (x, y, z, b) => { set(x, y, z, b); set(x, y, 10 - z, flip(b)); };
const SB = 'stone_bricks', SBS = 'stone_brick_stairs', C = 'stone', AW = 'andesite_wall', PA = 'polished_andesite', L = 'stripped_spruce_log', D = 'stripped_dark_oak_log', DP = 'dark_oak_planks', DS = 'dark_oak_slab', DT = 'dark_oak_trapdoor', G = 'glass', W = n => `water[level=${n}]`;
/* anel quadrado de a até b */
const ring = (a, b, f) => each(a, b, x => each(a, b, z => { if (x === a || x === b || z === a || z === b) f(x, z); }));
const SIDES = [['north', i => [i, -1], [0, -1]], ['south', i => [i, 11], [0, 1]], ['west', i => [-1, i], [-1, 0]], ['east', i => [11, i], [1, 0]]];

/* ---------- torre ---------- */
step('Paredes da torre', 'Marque um quadrado de 11 por 11 e suba 4 paredes de tijolos de pedra com 21 de altura. Na frente, no meio, deixe 1 entrada de 1 por 2 e, a partir da altura 9, um vão de 3 de largura para a janela. O pedregulho musgoso enterrado é só o alicerce.');
const hole = (x, y, z) => z === 10 && (x === 5 && y < 3 || x > 3 && x < 7 && y > 8 && y < 12 || x === 5 && y === 12);
ring(0, 10, (x, z) => { set(x, 0, z, 'mossy_cobblestone'); each(1, 21, y => { if (!hole(x, y, z)) set(x, y, z, z === 10 ? mistura(x, y, z, SB, SB, SB, SB, SB, 'mossy_stone_bricks', SB, 'cracked_stone_bricks') : SB); }); });
step('Borda do topo', 'Na altura 22, dê uma volta de andesito 1 bloco para fora da parede. Mais 1 bloco para fora, faça as ameias: 1 pilha de 2 andesitos polidos, 1 vão com 2 lajes de pedra lisa no meio da altura, e repita até fechar.');
ring(-1, 11, (x, z) => set(x, 22, z, 'andesite')); ring(-2, 12, (x, z) => { if ((x + z) % 2 === 0) { set(x, 22, z, PA); set(x, 23, z, PA); } else { set(x, 22, z, 'smooth_stone_slab[type=top]'); set(x, 23, z, 'smooth_stone_slab'); } });
step('Pontas do topo', 'Em cima das ameias, ponha muros de andesito: 2 em cada canto e 1 na segunda ameia de cada lado do canto.');
for (const x of [-2, 12]) for (const z of [-2, 12]) { set(x, 24, z, AW); set(x, 25, z, AW); set(x < 0 ? 0 : 10, 24, z, AW); set(x, 24, z < 0 ? 0 : 10, AW); }
step('Reforços dos cantos', 'Em cada canto da torre, 1 bloco para fora, faça 4 reforços em L de tijolos de pedra, com 3 de altura: no chão, a partir da altura 6, a partir da 12 e colado na borda do topo. As pontas são escadas. No meio de cada lado, embaixo da borda, ponha mais 1, de 3 de largura. Do lado do salão, deixe só os de cima.');
const bulge = (cx, cz, y, kind) => { const ox = cx < 5 ? -1 : 11, oz = cz < 5 ? -1 : 11, ix = cx < 5 ? 1 : -1, iz = cz < 5 ? 1 : -1; if (cx > 5 && y < 12) return bulgeSide(ox, oz, ix, y, kind);
  set(ox, y, oz, SB); set(ox + ix, y, oz, SB); set(ox, y, oz + iz, SB); endCap(ox + 2 * ix, y, oz, ix > 0 ? 'west' : 'east', kind); endCap(ox, y, oz + 2 * iz, iz > 0 ? 'north' : 'south', kind); };
const endCap = (x, y, z, f, kind) => set(x, y, z, kind === 'f' ? SB : `${SBS}[facing=${f}${kind === 'b' ? ',half=top' : ''}]`);
const bulgeSide = (ox, oz, ix, y, kind) => { set(ox + ix, y, oz, SB); endCap(ox + 2 * ix, y, oz, 'east', kind); };
for (const cx of [0, 10]) for (const cz of [0, 10]) for (const [y0, k] of [[1, 'fft'], [6, 'bff'], [12, 'bft'], [18, 'bfff']]) [...k].forEach((q, i) => bulge(cx, cz, y0 + i, q));
for (const [, at] of SIDES) { const along = at(0)[0] === 0; each(4, 6, i => { const [x, z] = at(i); each(19, 21, y => set(x, y, z, SB)); set(x, 18, z, i === 5 ? SB : `${SBS}[facing=${along ? (i < 5 ? 'east' : 'west') : i < 5 ? 'south' : 'north'},half=top]`); }); }
step('Muros pendurados', 'Embaixo das ameias, pendure muros de andesito: 3 nos cantos, 2 na ameia do lado e 1 nas outras. Ponha mais 2 embaixo da quina de cada reforço de cima e 1 embaixo do reforço do meio.');
ring(-2, 12, (x, z) => { if ((x + z) % 2) return; const cx = x === -2 || x === 12, cz = z === -2 || z === 12, n = cx && cz ? 3 : (cz && (x === 0 || x === 10)) || (cx && (z === 0 || z === 10)) ? 2 : 1; each(0, n - 1, i => set(x, 21 - i, z, AW)); });
for (const x of [-1, 11]) for (const z of [-1, 11]) { set(x, 17, z, AW); set(x, 16, z, AW); } for (const [, at] of SIDES) { const [x, z] = at(5); set(x, 17, z, AW); }
step('Janela da frente', 'Feche o vão com 10 alçapões de abeto em pé. Em volta, 1 bloco para fora, faça uma moldura de tijolos de pedra em ponta.');
each(9, 11, y => each(4, 6, x => set(x, y, 10, 'spruce_trapdoor[facing=north,open=true]'))); set(5, 12, 10, 'spruce_trapdoor[facing=north,open=true]');
for (const x of [3, 7]) { set(x, 7, 11, `${SBS}[facing=north,half=top]`); each(8, 12, y => set(x, y, 11, SB)); } for (const x of [4, 6]) { set(x, 12, 11, SB); set(x, 13, 11, SB); } set(5, 13, 11, SB); set(5, 14, 11, SB);
step('Sacada', 'Na altura 8, saindo da janela, faça uma sacada de tijolos de pedra: 3 de largura por 6 de comprimento, e mais 2 blocos na ponta. Embaixo dela, 1 pilar de 7 de altura, com 3 tijolos de fundo e 1 muro de tijolos musgosos de cada lado.');
each(11, 16, z => each(4, 6, x => set(x, 8, z, SB))); each(17, 18, z => set(5, 8, z, SB)); each(1, 7, y => { each(14, 16, z => set(5, y, z, SB)); for (const x of [4, 6]) set(x, y, 15, 'mossy_stone_brick_wall'); });

/* ---------- máquina ---------- */
step('Piso da máquina', 'Dentro da torre, cave 1 bloco e faça um piso de pedra de 9 por 9. A vala do desenho, com 1 de largura, passa por baixo da parede e vai até o salão: é por ela que a cana viaja.');
each(1, 9, x => each(1, 9, z => { if (z !== 6 || x === 1) set(x, -1, z, C); }));
step('Volta de pedra e funis', 'Encostado na parede, dê uma volta de pedra no nível da grama. Ponha 2 blocos de redstone nela e, do lado esquerdo, 5 funis em fila. Quatro empurram para o do meio, que aponta para dentro: ali vai o liberador.');
ring(1, 9, (x, z) => set(x, 0, z, x === 1 && z === 7 || x === 7 && z === 9 ? 'redstone_block' : x === 1 && z > 1 && z < 7 ? `hopper[facing=${z === 5 ? 'east' : z < 5 ? 'south' : 'north'}]` : C));
const rails = (y, hot) => ring(1, 9, (x, z) => { const cx = x === 1 || x === 9, cz = z === 1 || z === 9; set(x, y, z, cx && cz ? `rail[shape=${z === 1 ? 'south' : 'north'}_${x === 1 ? 'east' : 'west'}]` : hot(x, z) ? `powered_rail[shape=${cz ? 'east_west' : 'north_south'},powered=true]` : `rail[shape=${cz ? 'east_west' : 'north_south'}]`); });
step('Primeira volta de trilhos', 'Em cima da pedra, feche uma volta de trilhos. Use 2 trilhos elétricos perto de cada bloco de redstone. Ponha 1 carrinho com funil para rodar: ele puxa a cana que cai no musgo de cima e solta nos funis.');
rails(1, (x, z) => x === 1 && (z === 7 || z === 8) || z === 9 && (x === 7 || x === 8));
step('Liberador e relógio', 'No piso: 1 liberador virado para a vala, 1 comparador que lê o liberador e 1 repetidor. Volte com 4 pós de redstone até 1 alvo encostado no liberador. Quando chega cana, ele dispara sozinho até esvaziar.');
set(2, 0, 5, 'dropper[facing=south]'); set(3, 0, 5, 'comparator[facing=west]'); set(4, 0, 5, 'repeater[facing=west]'); set(5, 0, 5, 'redstone_wire'); each(3, 5, x => set(x, 0, 4, 'redstone_wire')); set(2, 0, 4, 'target');
step('Vala até o salão', 'Ponha água no começo da vala, embaixo do liberador. Na parede, a vala desce 1 bloco e segue por cima de 3 gelos compactados. No fim, 1 portão de abeto aberto segura a água e deixa a cana passar.');
each(2, 8, x => set(x, -1, 6, x === 2 ? 'water' : W(x - 2))); set(9, -1, 6, W(7)); set(9, -2, 6, W(8)); set(10, -2, 6, W(1)); each(9, 11, x => set(x, -3, 6, 'packed_ice')); set(11, -2, 6, 'spruce_fence_gate[facing=east,open=true]');
const NUM = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto'];
each(0, 3, k => { const y = 6 * k;
  if (k) { step(`Volta de trilhos ${k + 1}`, 'Em cima dos observadores, encostado na parede, repita a volta de pedra, com 1 bloco de redstone no meio de cada lado e 1 funil no canto do fundo à esquerda. Em cima, trilhos com 3 elétricos no meio de cada lado e 1 carrinho com funil. Desça mais 4 funis pelo canto até o andar de baixo.');
    ring(1, 9, (x, z) => set(x, y, z, x === 1 && z === 1 ? 'hopper' : x === 5 || z === 5 ? 'redstone_block' : C)); rails(y + 1, (x, z) => (z === 1 || z === 9) ? Math.abs(x - 5) < 2 : Math.abs(z - 5) < 2); each(y - 4, y - 1, h => set(1, h, 1, 'hopper')); }
  step(`${NUM[k]} andar: água e musgo`, 'Suba 1 tronco de abeto descascado em cada canto, 1 bloco para dentro da parede. Na altura do musgo, ligue os troncos com 5 lajes de abeto por lado e ponha água nelas. Por dentro, 1 volta de vidro segura a água. Por fora, encostados na parede, 5 blocos de musgo por lado, com pedra nos cantos. Cubra as lajes com pedra.');
  for (const x of [2, 8]) for (const z of [2, 8]) each(y, y + 5, h => set(x, h, z, L));
  ring(2, 8, (x, z) => { if (!((x === 2 || x === 8) && (z === 2 || z === 8))) { set(x, y + 2, z, 'spruce_slab[waterlogged=true]'); set(x, y + 3, z, C); } }); ring(3, 7, (x, z) => set(x, y + 2, z, G));
  ring(1, 9, (x, z) => { if (x > 2 && x < 8 || z > 2 && z < 8) set(x, y + 2, z, 'moss_block'); else if (k === 3 || x !== 1 || z !== 1) set(x, y + 2, z, C); });
  step(`${NUM[k]} andar: pistões e cana`, 'Em cima da pedra, 5 pistões por lado virados para a parede. Em cima de cada pistão, 1 observador olhando para o mesmo lado. Atrás dos pistões, 1 volta de vidro com pó de redstone em cima. Plante 1 cana em cada musgo (no desenho ela já cresceu). Em cada tronco, 2 cercas de abeto com 1 lanterna pendurada em cada.');
  each(3, 7, i => { for (const [x, z, f] of [[i, 2, 'north'], [i, 8, 'south'], [2, i, 'west'], [8, i, 'east']]) { set(x, y + 4, z, `piston[facing=${f}]`); set(x, y + 5, z, `observer[facing=${f}]`); } for (const [x, z] of [[i, 1], [i, 9], [1, i], [9, i]]) { set(x, y + 3, z, 'sugar_cane'); each(4, 5, h => set(x, y + h, z, 'sugar_cane[natural=true]')); } });
  ring(3, 7, (x, z) => { set(x, y + 4, z, G); set(x, y + 5, z, 'redstone_wire'); });
  for (const x of [2, 8]) for (const z of [2, 8]) for (const [a, b] of [[x < 5 ? 1 : 9, z], [x, z < 5 ? 1 : 9]]) { set(a, y + 5, b, 'spruce_fence'); set(a, y + 4, b, 'lantern[hanging=true]'); }
});

/* ---------- salão ---------- */
const storage = (x, z) => (x === 12 && (z === 4 || z === 6)) || (x > 12 && x < 16 && (z === 4 || z === 5));
step('Base do salão', 'À direita da torre, marque um retângulo de 21 por 9. Dê a volta com andesito em cima da grama. Dentro, faça o piso com troncos de carvalho-escuro descascados, alternando fileiras em pé e deitadas. Deixe livres os buracos do desenho, perto da torre.');
each(11, 31, x => { both(x, 1, 9, 'andesite'); }); each(2, 8, z => set(31, 1, z, 'andesite')); each(11, 30, x => each(2, 8, z => { if (!storage(x, z)) set(x, 1, z, x === 11 || x === 30 || z % 2 === 0 ? D : D + '[axis=x]'); }));
step('Baús', 'Embaixo do piso, 2 baús duplos lado a lado, com 1 funil atrás de cada um. Em cima dos funis, 1 baú duplo no nível do piso, com 1 funil atrás dele: por ali o papel chega. Cubra os baús de baixo com 4 alçapões.');
for (const z of [4, 5]) { set(13, 0, z, 'hopper[facing=east]'); set(14, 0, z, 'chest[facing=south,type=right]'); set(15, 0, z, 'chest[facing=south,type=left]'); for (const x of [14, 15]) set(x, 1, z, DT + '[facing=west,half=top]'); } set(13, 1, 4, 'chest[facing=east,type=left]'); set(13, 1, 5, 'chest[facing=east,type=right]'); set(12, 1, 4, 'hopper[facing=east]');
const COL = [11, 17, 23, 29], WIN = [14, 20, 26], wallOf = y => y < 4 ? 'mossy_cobblestone_wall' : y < 7 ? 'cobblestone_wall' : AW, fullOf = (x, y, z) => y < 4 ? (y === 3 ? mistura(x, y, z, 'mossy_cobblestone', 'cobblestone') : 'mossy_cobblestone') : y === 4 ? mistura(x, y, z, 'cobblestone', 'cobblestone', 'mossy_cobblestone') : y < 7 ? 'cobblestone' : 'dead_brain_coral_block';
step('Colunas', 'De cada lado do salão, 4 colunas de 3 de largura e 7 de altura, com 3 blocos entre elas. Por fora, 1 bloco cheio no meio e 1 muro de cada lado. Embaixo use pedregulho musgoso; no meio, pedregulho; no alto, coral-cérebro morto e muro de andesito.');
for (const x of COL) each(1, 7, y => { each(0, 2, i => { if (y > 1) both(x + i, y, 9, fullOf(x + i, y, 9)); }); both(x, y, 10, wallOf(y)); both(x + 1, y, 10, fullOf(x + 1, y, 10)); both(x + 2, y, 10, wallOf(y)); });
step('Janelas', 'Entre as colunas, 6 janelas. Por dentro, 2 troncos de abeto descascados com 6 de altura, 4 painéis de vidro branco no meio e 1 alçapão no alto. Por fora, em cima, 2 escadas de andesito polido, 1 alçapão e, embaixo delas, 2 escadas de abeto, todas de cabeça para baixo.');
for (const x of WIN) { for (const i of [0, 2]) { each(2, 7, y => both(x + i, y, 8, L)); const f = i ? 'east' : 'west'; both(x + i, 7, 9, `polished_andesite_stairs[facing=${f},half=top]`); both(x + i, 6, 9, `spruce_stairs[facing=${f},half=top]`); } both(x + 1, 7, 9, 'spruce_trapdoor[facing=south,half=top]'); both(x + 1, 7, 8, 'spruce_trapdoor[facing=south,half=top]'); each(3, 6, y => both(x + 1, y, 8, 'white_stained_glass_pane[east=true,west=true]')); }
step('Entrada do salão', 'Na ponta, 1 parede de abeto descascado com 1 porta de carvalho-escuro e 2 painéis de vidro em cima. Por fora, 2 muros de tijolos musgosos com lanternas, 2 colunas iguais às dos lados e 1 degrau de tijolos de pedra.');
for (const z of [4, 6]) { each(2, 7, y => set(30, y, z, L)); set(31, 2, z, 'mossy_stone_brick_wall'); set(31, 3, z, 'lantern'); } set(30, 2, 5, 'dark_oak_door[facing=west,half=lower]'); set(30, 3, 5, 'dark_oak_door[facing=west,half=upper]'); for (const y of [4, 7]) set(30, y, 5, L); for (const y of [5, 6]) set(30, y, 5, 'white_stained_glass_pane[north=true,south=true]');
each(1, 7, y => { if (y > 1) { both(31, y, 8, fullOf(31, y, 8)); both(31, y, 7, fullOf(31, y, 7)); both(30, y, 7, fullOf(30, y, 7)); } both(32, y, 9, wallOf(y)); both(32, y, 8, fullOf(32, y, 8)); both(32, y, 7, wallOf(y)); }); each(4, 6, z => set(32, 1, z, SBS + '[facing=west]')); each(3, 7, z => set(33, 1, z, 'stone_brick_slab')); each(4, 6, z => set(31, 7, z, 'andesite'));
step('Lugares dos bibliotecários', 'Entre as janelas, 3 nichos de cada lado: 1 barril na altura 4 e estantes de 3 de altura ao lado. O aldeão fica embaixo do barril, com 1 atril na frente dele. Em cada janela, mais 1 atril e 1 portão de abeto, para outro aldeão. São 12 lugares ao todo.');
for (const x of [18, 24, 30]) { both(x, 4, 8, `barrel[facing=north]`); for (const i of x === 30 ? [-1] : [-1, 1]) each(2, 4, y => both(x + i, y, 8, 'bookshelf')); if (x < 30) both(x, 2, 7, 'lectern[facing=north]'); else both(29, 2, 7, 'lectern[facing=north]'); } for (const x of WIN) { both(x + 1, 2, 8, 'lectern[facing=north]'); both(x + 1, 4, 7, 'spruce_fence_gate[facing=north]'); }
step('Tapetes e lanternas', 'No piso, espalhe 18 carpetes marrons dos 2 lados. Nas paredes entre as janelas, no alto, pendure 1 lanterna embaixo de 1 muro de tijolos musgosos.');
for (const x of [14, 16, 17, 20, 22, 23, 26, 28]) both(x, 2, 7, 'brown_carpet'); both(19, 2, 6, 'brown_carpet'); for (const x of [12, 18, 24, 29]) { both(x, 7, 8, 'mossy_stone_brick_wall'); both(x, 6, 8, 'lantern[hanging=true]'); }

/* ---------- os dois tubos ---------- */
step('Tubos', 'Encostado na torre, suba 3 pilares de carvalho-escuro descascado com 6 de altura. Entre eles ficam 2 tubos: o da frente leva a cana para cima, e o de trás traz o papel para baixo. No fundo dos tubos, 14 blocos de mel: o papel desliza por eles até o funil. Ponha 6 pedras luminosas atrás dos pilares e feche a frente com vidro.');
for (const z of [3, 5, 7]) each(2, 7, y => set(12, y, z, D)); each(2, 9, y => set(11, y, 4, 'honey_block')); each(2, 7, y => set(11, y, 6, 'honey_block')); for (const z of [3, 7]) for (const y of [2, 4, 6]) set(11, y, z, 'glowstone'); each(2, 7, y => { set(13, y, 4, G); if (y !== 7) set(13, y, 6, G); }); set(13, 7, 6, G);
step('Elevador de bolhas', 'No tubo da frente, ponha 1 areia das almas no fundo da vala e encha tudo de água, do fundo até 4 blocos acima do teto do salão. Cada bloco precisa ser uma fonte: plante alga até o alto e depois quebre. No alto, feche os lados com vidro. As bolhas levam a cana para cima.');
set(12, -3, 6, 'soul_sand'); each(-2, 11, y => set(12, y, 6, 'water')); each(8, 11, y => { set(11, y, 6, G); set(12, y, 7, G); set(12, y, 5, G); }); each(8, 10, y => set(13, y, 6, G));

/* ---------- teto ---------- */
const deck = (x, y, z) => mistura(x, y, z, 'mossy_stone_brick_slab', 'stone_brick_slab') + '[type=top]';
step('Teto do salão', 'Feche o teto com lajes de tijolos de pedra, normais e musgosas misturadas. Nos 2 lados, em cima das janelas, 1 fileira de alçapões de carvalho-escuro deitados. No canto do fundo, 6 escadas de mão na parede da torre e 1 alçapão de abeto dão acesso à máquina.');
each(13, 29, x => each(3, 7, z => free(x, 7, z, deck(x, 7, z)))); for (const z of [3, 5, 7]) free(11, 7, z, deck(11, 7, z)); each(11, 29, x => { set(x, 8, 8, DT + '[facing=south]'); set(x, 8, 2, x === 11 ? 'spruce_trapdoor[facing=west,open=true]' : DT + '[facing=north]'); }); each(2, 7, y => set(11, y, 2, 'ladder[facing=east]'));
step('Borda do teto', 'Em cima das paredes, 1 volta de tijolos de pedra e, por fora dela, em cima das colunas, 1 volta de coral-cérebro morto. Para fora, 1 beiral de alçapões de carvalho-escuro, com 1 laje em cima de cada coluna.');
each(11, 30, x => both(x, 8, 9, SB)); each(2, 8, z => set(30, 8, z, SB)); each(11, 31, x => both(x, 8, 10, 'dead_brain_coral_block')); each(1, 9, z => set(31, 8, z, 'dead_brain_coral_block'));
each(12, 32, x => both(x, 8, 11, COL.includes(x - 1) ? DS + '[type=top]' : DT + '[facing=south,half=top]')); each(0, 10, z => set(32, 8, z, z === 2 || z === 8 ? DS + '[type=top]' : DT + '[facing=east,half=top]'));

/* ---------- conversor ---------- */
step('Relógio do papel', 'Em cima do teto, repita o relógio da torre: 1 liberador virado para o tubo de trás, 1 comparador, 1 repetidor, 4 pós de redstone e 1 alvo. Encoste 1 funil no liberador e, a partir dele, 1 fileira de 6 pedras. Ponha vidro em volta da boca do tubo.');
set(13, 8, 4, 'dropper[facing=west]'); set(14, 8, 4, 'comparator[facing=west]'); set(15, 8, 4, 'repeater[facing=west]'); set(16, 8, 4, 'redstone_wire'); each(14, 16, x => set(x, 8, 5, 'redstone_wire')); set(13, 8, 5, 'target'); set(13, 8, 3, 'hopper[facing=south]'); each(14, 19, x => set(x, 8, 3, C)); set(12, 8, 3, G); set(12, 9, 4, G);
step('Fabricadores', 'Faça uma base de pedra e ponha em cima 2 fabricadores. O primeiro, virado para a fileira de pedras, faz o papel: deixe livres só 3 espaços lado a lado. O segundo só serve de medida: trave espaços nele até o comparador dar o mesmo sinal do primeiro quando está cheio. Entre eles vão 2 comparadores, 1 repetidor, 2 pós de redstone e 1 pedra que aciona o primeiro.');
each(17, 19, x => each(4, 6, z => set(x, 8, z, C))); set(20, 8, 5, C); set(18, 9, 4, 'crafter[facing=north]'); set(20, 9, 5, 'crafter[facing=west]'); set(18, 9, 5, 'comparator[facing=north]'); set(19, 9, 5, 'comparator[facing=east]'); set(18, 9, 6, 'redstone_wire'); set(17, 9, 6, 'redstone_wire'); set(17, 9, 5, 'repeater[facing=south]'); set(17, 9, 4, C); set(18, 10, 4, 'hopper');
step('Canal do papel', 'Em cima da fileira de pedras, ponha água na ponta de longe: ela leva o papel até o funil. Feche os lados com vidro.');
each(13, 19, x => { set(x, 9, 3, x === 19 ? 'water' : W(19 - x)); set(x, 9, 2, G); }); set(12, 9, 3, G); set(20, 9, 3, G); for (const x of [13, 14, 15, 16, 19]) set(x, 9, 4, G);
step('Canal da cana', 'Do alto do elevador, faça 1 canal com piso e lados de vidro até o funil do primeiro fabricador. Na curva, 1 gelo compactado ajuda a cana a deslizar. Ponha mais 1 água logo depois do elevador, para a corrente chegar até o funil.');
each(14, 16, x => set(x, 10, 6, G)); set(17, 10, 6, 'packed_ice'); set(18, 10, 6, G); set(18, 10, 5, G); set(13, 11, 6, 'water'); each(14, 18, x => set(x, 11, 6, W(x - 13))); set(18, 11, 5, W(6)); set(18, 11, 4, W(7)); each(13, 18, x => set(x, 11, 7, G)); each(13, 17, x => set(x, 11, 5, G)); each(4, 6, z => set(19, 11, z, G)); set(17, 11, 4, G); set(18, 11, 3, G);

/* ---------- telhado ---------- */
const slope = (x, f) => each(0, 4, i => f(x, 9 + i, 10 - i));
step('Armação do telhado', 'Nas 2 pontas do telhado, faça 1 arco de escadas de carvalho-escuro, subindo 1 bloco por vez dos 2 lados até o meio, com tábuas por dentro.');
for (const x of [11, 32]) { slope(x, (a, y, z) => { if (!has(a, y, z)) both(a, y, z, 'dark_oak_stairs[facing=north]'); if (z > 6 && !has(a, y, z - 1)) both(a, y, z - 1, DP); }); set(x, 14, 5, DP); }
step('Telhado', 'Entre os arcos, feche com tijolos de tufo na mesma subida, 1 bloco por fileira. Embaixo, em cima do beiral, 1 fileira de lajes de tijolos de tufo.');
each(12, 31, x => { slope(x, (a, y, z) => both(a, y, z, 'tuff_bricks')); set(x, 14, 5, 'tuff_bricks'); }); each(12, 32, x => both(x, 9, 11, 'tuff_brick_slab'));
step('Cumeeira', 'No alto, 1 fileira de carvalho-escuro alternando tábua e laje. Na ponta de fora, suba tábuas e escadas de cabeça para baixo: é o chifre do telhado.');
each(11, 31, x => set(x, 15, 5, x % 2 ? DP : DS)); set(32, 15, 5, DP); set(32, 16, 5, DP); set(33, 15, 5, 'dark_oak_stairs[facing=west,half=top]'); set(33, 16, 5, DP); set(34, 16, 5, 'dark_oak_stairs[facing=west,half=top]'); set(34, 17, 5, DS); set(33, 17, 5, DS);
step('Fundo do telhado', 'Por dentro da ponta de fora, feche o triângulo com andesito em degraus. No meio, deixe 1 abertura de 1 por 2.');
each(0, 3, i => each(1 + i, 9 - i, z => { if (!(z === 5 && (i === 1 || i === 2))) set(31, 9 + i, z, 'andesite'); }));

/* ---------- decoração ---------- */
step('Lanternas da torre', 'Na frente da torre, pendure correntes com lanternas embaixo dos muros do topo.');
for (const [x, y, n] of [[-2, 18, 2], [0, 19, 1], [2, 20, 1], [4, 20, 0], [6, 20, 0], [8, 20, 1], [10, 19, 1], [12, 18, 2]]) { each(0, n - 1, i => set(x, y - i, 12, 'iron_chain')); set(x, y - n, 12, 'lantern[hanging=true]'); }
step('Folhagem', 'Solte folhas e trepadeiras na sacada, no pé da torre, onde o telhado encosta nela e na quina da frente do salão.');
const leaf = (...l) => { for (const [x, y, z] of l) free(x, y, z, 'oak_leaves[persistent=true]'); };
leaf([1, 1, 12], [2, 1, 12], [2, 2, 12], [2, 1, 13], [3, 1, 12], [7, 1, 12], [8, 1, 12], [8, 2, 12], [8, 1, 13], [9, 1, 12]); leaf([12, 10, 10], [13, 10, 10], [12, 11, 9], [13, 11, 9], [14, 11, 9], [12, 12, 8], [13, 12, 8], [12, 10, 11], [12, 9, 12], [12, 8, 12], [13, 9, 12]);
leaf([30, 10, 10], [31, 10, 10], [29, 10, 10], [30, 11, 9], [31, 11, 9], [30, 10, 11], [31, 10, 11], [31, 9, 12], [30, 9, 12], [30, 8, 12], [31, 8, 12], [31, 7, 12], [30, 7, 12], [31, 6, 12]); leaf([32, 1, 11], [33, 1, 10], [33, 1, 11], [33, 2, 10], [34, 1, 10], [33, 1, 9], [32, 2, 11], [33, 3, 10]);
each(3, 5, y => set(31, y, 12, 'vine[facing=north]')); each(6, 7, y => set(4, y, 16, 'vine[facing=north]')); each(5, 7, y => set(12, y, 12, 'vine[facing=north]'));

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-papel.json', import.meta.url), JSON.stringify({ ordem: 116, farm: true, id: 'farm-papel', title: 'Farm de papel', summary: 'Torre de castelo com 4 andares de cana-de-açúcar automática e um salão com 12 lugares para bibliotecários. A cana sobe por um elevador de bolhas, vira papel no fabricador e desce até os baús do salão. Só para Java 1.21 ou mais novo.', source: { url: 'https://www.youtube.com/watch?v=75cz9Ur4uBM', author: 'Kianix' },
  doubts: ['Não funciona no Bedrock: os pistões recebem o sinal pelo bloco de cima, e isso só existe no Java.', 'A ligação entre os 2 fabricadores não aparece inteira no vídeo. As peças são as mesmas, mas a posição do repetidor, da pedra e dos 2 pós é dedução minha. Teste essa parte no criativo antes.', 'O vídeo não tem narração. O caminho da vala por baixo da parede, os canais de vidro e os tubos também foram deduzidos em alguns pontos.', 'O musgo do primeiro andar fecha a parte de cima da entrada da torre. Para entrar, quebre 1 musgo.', 'Faltam no desenho os 4 carrinhos com funil (1 em cada volta de trilhos) e os 12 aldeões. A folhagem, a sacada e a mistura de pedras são aproximadas.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=|half=upper/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

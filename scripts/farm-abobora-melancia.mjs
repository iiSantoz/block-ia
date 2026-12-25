/* Farm de abóbora e melancia do Nanaroid. x cresce para a direita, z para a frente. Prédio em x = 0..7 e z = 0..10; anexo em x = 8..11. y = 0 é a grama.
   Frente e fundo são iguais: "ends" põe os dois de uma vez. */
import { writeFileSync } from 'node:fs';
import { mistura } from './modelo.mjs';
const steps = [], map = new Map(); let s = -1; const DX = 8, DZ = 4;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const has = (x, y, z) => map.has(`${x},${y},${z}`), free = (x, y, z, b) => { if (!has(x, y, z)) set(x, y, z, b); };
const ends = (x, y, z, b) => { set(x, y, z, b); set(x, y, 10 - z, b.replace(/facing=(north|south)/, (_, f) => `facing=${f === 'north' ? 'south' : 'north'}`)); }, freeEnds = (x, y, z, b) => { if (!has(x, y, z)) ends(x, y, z, b); };
const C = 'stone', D = 'stripped_dark_oak_log', SS = 'stone_stairs', L = 'stripped_spruce_log', P = 'spruce_planks', DP = 'dark_oak_planks', W = n => `water[level=${n}]`;

/* ---------- base e coleta ---------- */
step('Base', 'No chão, faça um piso de pedra de 8 por 11, com 1 de altura. No desenho, os 5 funis já aparecem no lugar deles.');
each(0, 7, x => each(0, 10, z => { if (!(z === 5 && x > 2)) set(x, 1, z, C); }));
step('Chão do anexo', 'Do lado direito, encostado no meio do piso, cave 1 bloco e forre com pedra uma área de 4 por 7. É a sala dos baús.');
each(8, 11, x => each(2, 8, z => { if ((x === 8 || x === 9) && z > 3 && z < 7 || (x === 9 || x === 10) && (z === 2 || z === 8)) return; set(x, 0, z, C); }));
step('Baús e funis', 'No chão da sala, 2 baús duplos deitados, com 1 espaço entre eles. No espaço, 2 funis, um apontado para cada baú. Em cima dos funis, mais 1 baú duplo: é o primeiro a encher. Do outro lado dele, no piso de pedra, 5 funis em fila que levam tudo para o baú.');
for (const z of [4, 6]) { set(8, 0, z, 'chest[facing=south,type=right]'); set(9, 0, z, 'chest[facing=south,type=left]'); } set(8, 0, 5, 'hopper[facing=north]'); set(9, 0, 5, 'hopper[facing=south]'); set(8, 1, 5, 'chest[facing=south,type=right]'); set(9, 1, 5, 'chest[facing=south,type=left]'); each(3, 7, x => set(x, 1, 5, 'hopper[facing=east]'));
step('Tanque', 'Em cima da borda do piso, dê uma volta de pedra com 1 de altura. Dentro dela, ponha 2 fileiras de 9 terras, uma de cada lado, deixando 2 blocos livres no meio. No meio, ponha água nas 2 pontas: ela corre até os funis.');
each(0, 7, x => each(0, 10, z => { if (x === 0 || x === 7 || z === 0 || z === 10) set(x, 2, z, C); })); for (const x of [3, 4]) each(1, 9, z => set(x, 2, z, z === 1 || z === 9 ? 'water' : W(Math.min(z - 1, 9 - z))));

/* ---------- 4 andares de cada lado ----------
   m = 1 é o lado direito (x = 5 terra, 6 pistão, 7 redstone); m = -1 é o esquerdo (2, 1, 0) */
const R = [[1, 9], [1, 9], [1, 9], [2, 8]], E = [[1, 9], [1, 9], [3, 7], [3, 7]], NUM = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto'];
const side = (m, k) => { const [a, b] = (m > 0 ? R : E)[k], soil = m > 0 ? 5 : 2, mid = soil + m, out = mid + m, y = 2 + 2 * k, f = m > 0 ? 'west' : 'east', seed = m > 0 ? 'pumpkin_stem' : 'melon_stem';
  each(a, b, z => { const eye = (z - a) % 2 === 1; set(soil, y, z, eye ? 'farmland' : 'dirt'); if (k) set(out, y, z, C); if (eye) { set(mid, y + 1, z, `observer[facing=${f}]`); set(out, y + 1, z, C); set(soil, y + 1, z, seed); } else { set(mid, y + 1, z, `piston[facing=${f}]`); set(out, y + 1, z, 'redstone_wire'); } });
  each(Math.min(a, k ? a : 1), Math.max(b, k ? b : 9), z => set(mid, y, z, z === 4 ? 'water' : z === 6 ? (k ? 'jack_o_lantern' : 'water') : C)); };
each(0, 3, k => {
  const [ra, rb] = R[k], [ea, eb] = E[k], rw = rb - ra + 1, ew = eb - ea + 1, size = rw === ew ? `Os 2 lados têm ${rw} de largura.` : `O lado direito tem ${rw} de largura, e o esquerdo, ${ew}.`;
  step(`${NUM[k]} andar`, `${k ? 'Em cima do andar de baixo, repita dos 2 lados: 1 fileira de terra, 1 de pedra atrás dela e mais 1 de pedra por fora. Na fileira do meio, troque 1 pedra por água e 1 por abóbora iluminada.' : 'Atrás de cada fileira de terra, feche a vala com pedra e deixe 2 buracos com água.'} ${size} Em cima da fileira do meio, alterne pistão e observador, todos virados para dentro. Por fora, 1 pó de redstone atrás de cada pistão e 1 pedra atrás de cada observador. Na frente de cada observador, are a terra e plante a semente: abóbora à direita, melancia à esquerda.`);
  side(1, k); side(-1, k);
});
step('Tampa', 'Cubra os pistões e a redstone do último andar com pedra. Do lado esquerdo, cubra também as pontas do segundo andar, onde os andares de cima são mais curtos.');
each(1, 9, z => { for (const x of [6, 7]) set(x, 10, z, C); }); each(2, 8, z => set(0, 10, z, C)); each(3, 7, z => set(1, 10, z, C)); for (const z of [1, 2, 8, 9]) for (const x of [0, 1]) set(x, 6, z, C); for (const z of [2, 8]) each(7, 10, y => { set(1, y, z, C); if (y < 10) set(0, y, z, C); });

/* ---------- paredes ---------- */
const TOP = [5, 5, 10, 12, 14, 14, 12, 10];
step('Paredes da frente e do fundo', 'Feche a frente e o fundo com pedra, em degraus. A partir da esquerda, contando do chão: 5, 5, 10, 12, 14, 14, 12 e 10 de altura. No meio, deixe um vão de 2 de largura por 4 de altura para a janela.');
TOP.forEach((h, x) => each(3, h, y => { if (!((x === 4 || x === 5) && y > 6 && y < 11)) ends(x, y, 10, C); }));
step('Janelas verdes', 'Por dentro de cada vão, ponha 8 vidros verde-limão. No vão, 1 escada de pedra em cada canto deixa a janela arredondada.');
each(7, 10, y => { for (const x of [4, 5]) freeEnds(x, y, 9, 'lime_stained_glass'); }); for (const [x, f] of [[4, 'west'], [5, 'east']]) { ends(x, 7, 10, `${SS}[facing=${f}]`); ends(x, 10, 10, `${SS}[facing=${f},half=top]`); }
step('Parede da esquerda', 'Do lado esquerdo, 1 bloco para fora, faça uma parede de pedra de 9 de largura e 4 de altura, entre 2 pilares de carvalho-escuro descascado. No alto, 2 grupos de 3 escadas de pedra formam as frestas.');
for (const z of [0, 10]) each(1, 4, y => set(-1, y, z, D)); each(1, 9, z => each(1, 4, y => { const v = y === 4 && z !== 1 && z !== 5 && z !== 9; set(-1, y, z, v ? `${SS}[facing=${z % 2 ? 'south' : 'north'},half=top]` : C); }));
step('Parede de cima da esquerda', 'Em cima dela, mais 2 pilares de 5 de altura, com 5 blocos entre eles. Feche o meio com pedra e faça mais 4 frestas no alto.');
for (const z of [2, 8]) each(5, 9, y => set(-1, y, z, D)); each(3, 7, z => each(5, 9, y => set(-1, y, z, y === 8 && z !== 5 ? `${SS}[facing=${z % 2 ? 'south' : 'north'},half=top]` : C))); for (const z of [1, 9]) set(-1, 5, z, 'stone_slab');
step('Entradas', 'Na frente e no fundo, 1 bloco para fora, faça uma parede de 7 de largura e 5 de altura. No meio, uma porta de enfeite com 6 prateleiras de abeto e 1 alçapão em cima. No chão, 1 degrau de 4 escadas de pedra.');
each(1, 7, x => each(1, 5, y => { const door = x === 4 || x === 5; if (door && y > 1) ends(x, y, 11, y === 5 ? 'spruce_trapdoor[facing=south,open=true]' : 'spruce_shelf[facing=south,open=true]'); else ends(x, y, 11, C); })); each(3, 6, x => ends(x, 1, 12, `${SS}[facing=north]`));
step('Pilares das entradas', 'De cada lado da porta, na frente da parede, 1 pilar de carvalho-escuro descascado com 5 de altura. Em cima da parede, mais 5, um pouco recuados.');
for (const x of [2, 7]) { each(1, 5, y => ends(x, y, 12, D)); each(6, 10, y => ends(x, y, 11, D)); }
step('Arco de madeira', 'Entre os pilares de cima, faça um arco de abeto em degraus: troncos descascados, tábuas e escadas de cabeça para baixo. O ponto mais alto fica no meio.');
for (const [x, f] of [[3, 'west'], [6, 'east']]) { each(11, 12, y => ends(x, y, 11, L)); ends(x, 10, 11, P); ends(x, 9, 11, `spruce_stairs[facing=${f},half=top]`); } for (const [x, f] of [[4, 'west'], [5, 'east']]) { ends(x, 15, 11, P); ends(x, 14, 11, L); ends(x, 13, 11, `spruce_stairs[facing=${f},half=top]`); }

/* ---------- telhado ---------- */
const slope = (z, x, i, w, only = 4) => { if (i > only) return; const f = x < 5 ? 'east' : 'west', pl = `${w}_planks`, st = `${w}_stairs[facing=${f}]`, sl = `${w}_slab`;
  for (const [y, b] of [[[15, pl]], [[13, pl], [14, st]], [[11, pl], [12, pl], [13, sl]], [[10, pl], [11, st]], [[9, pl], [10, sl]]][i]) if (!(x === 1 && y === 11 && (z === 5 || z === 6))) free(x, y, z, b); }; /* ali sobe a chaminé */
const row = (z, w) => each(0, 4, i => { slope(z, 5 + i, i, w); slope(z, 4 - i, i, w, z > 1 && z < 9 ? 3 : 4); });
step('Borda do telhado', 'Um bloco para fora de cada ponta, faça a borda com carvalho-escuro: 5 colunas de cada lado, com tábuas, escadas e lajes. Cada coluna sobe 1 bloco e meio até o meio.');
row(12, 'dark_oak'); row(-2, 'dark_oak');
step('Telhado', 'Entre as bordas, repita o mesmo desenho com abeto. Do lado esquerdo, pare 1 coluna antes no meio: ali fica a base da chaminé.');
each(-1, 11, z => row(z, 'spruce'));
step('Cumeeira', 'No alto do telhado, ponha 2 fileiras de alçapões de carvalho-escuro em pé.');
each(-2, 12, z => { set(4, 16, z, 'dark_oak_trapdoor[facing=west,open=true]'); set(5, 16, z, 'dark_oak_trapdoor[facing=east,open=true]'); });

/* ---------- anexo ---------- */
step('Paredes do anexo', 'Feche a frente e o fundo do anexo com pedra: 3 colunas de 6 de altura e a de fora com 5. Em cada uma, 2 escadas de pedra viram janelinhas. Na lateral, 3 blocos de cada lado e um vão de 3 no meio, com 1 fileira de tábuas em cima.');
for (const z of [1, 9]) each(8, 11, x => each(1, x === 11 ? 5 : 6, y => set(x, y, z, y === 4 && (x === 9 || x === 10) ? `${SS}[facing=${x === 9 ? 'west' : 'east'},half=top]` : C))); for (const z of [2, 3, 7, 8]) each(1, 5, y => set(11, y, z, C)); each(4, 6, z => { set(11, 4, z, P); set(11, 5, z, C); });
step('Pilares do anexo', 'Por fora, 1 pilar de carvalho-escuro em cada canto, com 5 de altura. Por dentro, encostados no prédio, 2 de 6 de altura, ligados por 1 tronco deitado. Em cima dele, feche com pedra: isso esconde a redstone.');
for (const z of [1, 9]) each(1, 5, y => set(12, y, z, D)); for (const z of [2, 8]) each(1, 6, y => set(8, y, z, D)); each(3, 7, z => { set(8, 3, z, D + '[axis=z]'); each(4, 6, y => set(8, y, z, C)); });
step('Portão do anexo', 'De cada lado do vão, 1 folha de portão aberta, feita com 3 prateleiras de abeto.');
for (const z of [3, 7]) each(1, 3, y => set(12, y, z, `spruce_shelf[facing=${z < 5 ? 'south' : 'north'},open=true]`));
step('Telhado do anexo', 'Cubra o anexo com tábuas e lajes de abeto, descendo meio bloco por coluna a partir do prédio. Na frente, no fundo e na ponta de fora, use carvalho-escuro.');
each(0, 10, z => { const w = z === 0 || z === 10 ? 'dark_oak' : 'spruce'; free(8, 7, z, `${w}_planks`); free(8, 8, z, `${w}_slab`); free(9, 7, z, `${w}_planks`); free(10, 7, z, `${w}_slab`); free(11, 6, z, `${w}_planks`); free(12, 6, z, `${w}_slab`); free(13, 5, z, 'dark_oak_slab[type=top]'); });
step('Máquina de farinha de osso', 'No fundo do anexo, empilhe de baixo para cima: 1 baú duplo, 2 funis, 2 composteiras, 2 funis e 1 baú duplo. Ponha no baú de cima as sementes que sobrarem: a farinha de osso cai no de baixo. No piso, embaixo de tudo, 2 abóboras iluminadas.');
for (const [x, t] of [[9, 'right'], [10, 'left']]) { set(x, 0, 2, 'jack_o_lantern'); set(x, 1, 2, `chest[facing=south,type=${t}]`); set(x, 2, 2, 'hopper'); set(x, 3, 2, 'composter'); set(x, 4, 2, 'hopper'); set(x, 5, 2, `chest[facing=south,type=${t}]`); }
step('Canto de trocas', 'Do outro lado do anexo, no piso, 2 composteiras com 1 carpete cinza-claro em cima de cada: é o lugar de 2 aldeões fazendeiros. Na parede, 2 lajes com 1 baú e 1 lanterna.');
for (const x of [9, 10]) { set(x, 0, 8, 'composter'); set(x, 1, 8, 'light_gray_carpet'); set(x, 4, 8, 'spruce_slab[type=top]'); } set(9, 5, 8, 'chest[facing=north]'); set(10, 5, 8, 'lantern');

/* ---------- melancia e decoração ---------- */
step('Braço de madeira', 'Do alto do telhado, para a direita, faça um braço de carvalho-escuro: 3 tábuas e, meio bloco acima, 2 lajes e 5 alçapões. Pendure 2 correntes: a primeira com 3 de comprimento, e a da ponta com 6.');
each(6, 8, x => set(x, 15, 5, DP)); for (const x of [9, 10]) set(x, 16, 5, 'dark_oak_slab'); each(11, 15, x => set(x, 16, 5, 'dark_oak_trapdoor[facing=south]')); each(13, 15, y => set(12, y, 5, 'iron_chain')); each(10, 15, y => set(15, y, 5, 'iron_chain'));
step('Fatia de melancia', 'Presa nas correntes, monte uma fatia gigante com 2 de espessura: madeira de mangue descascada para a polpa, em 5 fileiras na diagonal, e melancias para a casca. Botões de rocha-negra polida são as sementes, e lajes de bambu acabam as pontas.');
const red = { 1: [11, 12], 2: [11, 13], 3: [12, 14], 4: [13, 15], 5: [14, 15] }, rind = [[10, 1], [10, 2], [10, 3], [10, 4], [11, 0], [11, 3], [11, 4], [11, 5], [12, 4], [12, 5], [12, 6], [13, 5], [13, 6], [14, 6], [15, 6], [16, 5]];
for (const z of [5, 6]) { for (const r in red) each(...red[r], x => set(x, 13 - r, z, 'stripped_mangrove_wood')); for (const [x, r] of rind) set(x, 13 - r, z, 'melon'); set(10, 13, z, 'bamboo_slab'); set(16, 9, z, 'bamboo_slab'); } for (const [x, y] of [[11, 12], [12, 11], [13, 10], [14, 9], [15, 8]]) { set(x, y, 4, 'polished_blackstone_button[face=wall,facing=north]'); set(x, y, 7, 'polished_blackstone_button[face=wall,facing=south]'); }
step('Beiral das entradas', 'Em cima dos pilares de baixo, na frente e no fundo, faça um beiral de lajes de carvalho-escuro, com o meio 1 bloco mais alto. Atrás dele, feche com lajes de abeto.');
each(1, 8, x => { for (const z of [12, 13]) freeEnds(x, 6, z, x > 2 && x < 7 ? 'dark_oak_planks' : 'dark_oak_slab'); if (x > 2 && x < 7) { freeEnds(x, 7, 12, 'dark_oak_slab'); if (x === 4 || x === 5) freeEnds(x, 7, 13, 'dark_oak_slab'); } freeEnds(x, 6, 11, 'spruce_slab'); }); for (const x of [-1, 0]) { freeEnds(x, 6, 10, 'spruce_slab'); freeEnds(x, 5, 11, 'spruce_slab[type=top]'); }
step('Chaminé', 'Em cima da tampa de pedra da esquerda, suba uma chaminé de 2 por 2, misturando pedra, andesito, pedregulho e tufo, até passar da cumeeira. Termine com 4 muros de tufo e 4 lajes de pedra. Do lado, uns blocos em degraus.');
const M = (x, y, z) => mistura(x, y, z, C, C, 'andesite', 'cobblestone', 'tuff', C); for (const x of [0, 1]) { for (const z of [5, 6]) { each(11, 17, y => set(x, y, z, M(x, y, z))); set(x, 18, z, 'tuff_wall'); set(x, 19, z, 'stone_slab'); } } each(11, 14, y => set(0, y, 4, M(0, y, 4))); set(0, 11, 3, C); set(0, 11, 7, C);
step('Horta', 'Do lado esquerdo, faça uma horta: 1 canal com 3 águas, terra arada com sementes, abóboras e melancias. Encoste na parede 3 barris, 2 composteiras e 1 lanterna. Cerque com 6 cercas de abeto; o autor liga uma na outra com laços.');
each(3, 5, z => set(-5, 0, z, 'water')); for (const [x, z, b] of [[-4, 3, 'pumpkin_stem'], [-4, 5, 'pumpkin_stem'], [-6, 4, 'melon_stem']]) { set(x, 0, z, 'farmland'); set(x, 1, z, b); } for (const [x, z] of [[-4, 4], [-6, 3], [-4, 2]]) set(x, 1, z, 'pumpkin'); for (const [x, z] of [[-4, 8], [-5, 8], [-6, 7], [-5, 9]]) set(x, 1, z, 'melon');
set(-2, 1, 5, 'barrel[facing=up]'); set(-2, 2, 5, 'barrel[facing=west]'); set(-2, 1, 4, 'barrel[facing=west]'); set(-2, 2, 4, 'lantern'); set(-2, 1, 6, 'composter'); set(-3, 1, 5, 'composter'); for (const [x, z] of [[-3, 0], [-5, 0], [-7, 1], [-7, 10], [-5, 11], [-3, 11]]) set(x, 1, z, 'spruce_fence');
step('Entrada do anexo', 'Na frente do anexo, encoste uma banca: 1 melancia com 1 abóbora esculpida em cima, 1 abóbora, 1 vaso decorado e 1 prateleira. Pendure 1 lanterna no canto do telhado.');
set(9, 1, 10, 'melon'); set(9, 2, 10, 'carved_pumpkin[facing=south]'); set(10, 1, 10, 'dark_oak_shelf[facing=south,open=true]'); set(11, 1, 10, 'pumpkin'); set(8, 1, 10, 'decorated_pot'); set(12, 5, 10, 'lantern[hanging=true]');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-abobora-melancia.json', import.meta.url), JSON.stringify({ ordem: 115, farm: true, id: 'farm-abobora-melancia', title: 'Farm de abóbora e melancia', summary: 'Farm automática de abóbora e melancia dentro de uma casinha com uma fatia gigante pendurada. Quando o fruto nasce, o observador vê, o pistão quebra e a água leva até os baús. Tem ainda máquina de farinha de osso e canto de trocas. Serve para Java e Bedrock.', source: { url: 'https://www.youtube.com/watch?v=Hh9o3Mt4aJU', author: 'Nanaroid' },
  doubts: ['O vídeo não tem narração: as posições vieram da imagem. Confira no vídeo a ordem de pistões e observadores antes de fechar as paredes.', 'O telhado tem o formato certo, mas a divisão entre tábuas, escadas e lajes é aproximada. A chaminé e a horta também são.', 'As portas da frente e do fundo são de enfeite. A entrada é pelo anexo.', 'Faltam no desenho os 2 aldeões, os estandartes que fazem as maçanetas, os laços e alguns enfeites pequenos.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=|half=upper/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

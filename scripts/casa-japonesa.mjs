/* Casa de vila japonesa. Planta em L: 9 de frente (x) por 11 de fundo (z), sem o canto x 0..1, z 0..3. Frente em z+. */
import { novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 5, id: 'casa-japonesa', title: 'Casa de vila japonesa', summary: 'Casa de dois andares em L, com varanda em toda a volta e telhado duplo de ardósia.', source: { url: 'https://www.youtube.com/watch?v=PBDFe8ItpEk', author: 'Cortezerino' } });
const DO = 'dark_oak_log', SP = 'spruce_planks', dentro = (x, z) => x >= 0 && x <= 8 && z >= 0 && z <= 10 && !(x < 2 && z < 4);
const dist = (x, z) => { for (let d = 0; d < 5; d++) for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (dentro(x + a, z + b)) return d; return 9; };
const cada = f => { for (let x = -4; x <= 12; x++) for (let z = -4; z <= 14; z++) f(x, z, dist(x, z)); };
const borda = (x, z) => dentro(x, z) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => !dentro(x + a, z + b));
const pil = [[0, 10], [4, 10], [8, 10], [0, 7], [0, 4], [2, 4], [2, 0], [5, 0], [8, 0], [8, 5]], ehPilar = (x, z) => pil.some(([a, b]) => a === x && b === z);
const lado = (x, z) => !dentro(x + 1, z) ? 'east' : !dentro(x - 1, z) ? 'west' : !dentro(x, z + 1) ? 'south' : 'north', fora = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };

step('Planta e base', 'A planta é um L: um retângulo de 9 de frente por 11 de fundo, sem um canto de 2 por 4 atrás, à esquerda. Marque os 10 pilares com tronco de carvalho-escuro, ligue com pedregulho e preencha o piso com tábuas de carvalho. Em volta, troque 3 fileiras de grama por terra grossa.');
cada((x, z, d) => { if (d > 0 && d <= 3) set(x, 0, z, 'coarse_dirt'); if (!d) set(x, 1, z, ehPilar(x, z) ? DO : borda(x, z) && !(z === 10 && x > 0 && x < 4) ? 'cobblestone' : 'oak_planks'); });

step('Varanda', 'Faça uma varanda de abeto com 2 blocos de largura em toda a volta, na mesma altura do piso. A fileira de dentro é de tábuas e a de fora, de escadas de cabeça para baixo, que deixam a borda mais leve.');
cada((x, z, d) => { if (d === 1) set(x, 1, z, SP); if (d === 2) { const f = dist(x - 1, z) < 2 ? 'west' : dist(x + 1, z) < 2 ? 'east' : dist(x, z - 1) < 2 ? 'north' : 'south'; set(x, 1, z, `spruce_stairs[facing=${f},half=top]`); } });

step('Estrutura', 'Suba os pilares até a altura 8, contando a base. Na altura 5, ligue todos com uma viga de tronco deitado. Ela separa os dois andares.');
for (const [x, z] of pil) fill(x, 2, z, x, 8, z, DO); cada((x, z) => { if (borda(x, z) && !ehPilar(x, z)) set(x, 5, z, `dark_oak_log[axis=${['east', 'west'].includes(lado(x, z)) ? 'z' : 'x'}]`); });

step('Paredes do térreo', 'Feche os vãos com tábuas de abeto, em 3 de altura. Na frente, a entrada tem 3 blocos de largura: a porta no meio e painéis de alçapão de carvalho dos lados e em cima, com vidro branco por trás. Nas outras paredes, abra janelas de 2 de altura com alçapões de bétula.');
const janela = [[6, 10], [8, 2], [8, 3], [8, 7], [8, 8], [0, 5], [0, 8], [2, 2], [6, 0], [7, 0]];
cada((x, z) => { if (!borda(x, z) || ehPilar(x, z)) return; for (let y = 2; y <= 4; y++) set(x, y, z, SP); });
for (const [x, z] of janela) { const f = lado(x, z), [a, b] = fora[f]; for (const y of [3, 4]) { set(x, y, z, 'white_stained_glass'); set(x + a, y, z + b, `birch_trapdoor[facing=${f},open=true]`); } }
for (const x of [1, 2, 3]) for (const y of [2, 3, 4]) { if (x === 2 && y < 4) continue; set(x, y, 10, 'white_stained_glass'); set(x, y, 11, 'oak_trapdoor[facing=south,open=true]'); } set(2, 2, 10, 'birch_door[facing=north]');

step('Postes da varanda', 'Na borda da varanda, ponha um muro de andesito em cada canto e no meio dos lados, com 3 cercas de abeto em cima. Na altura 5, contorne tudo com uma fileira de cercas. Pendure lanternas nos cantos e perto das paredes.');
for (const [x, z] of [[-2, 12], [4, 12], [10, 12], [10, 5], [10, -2], [5, -2], [0, -2], [0, 2], [-2, 2], [-2, 7]]) { set(x, 1, z, 'andesite_wall'); fill(x, 2, z, x, 4, z, 'spruce_fence'); }
cada((x, z, d) => { if (d === 2) set(x, 5, z, 'spruce_fence'); }); for (const [x, z] of [[-2, 11], [10, 11], [10, -1], [1, -2], [-2, 3], [3, 12], [5, 12]]) set(x, 4, z, 'lantern[hanging=true]');

step('Telhado de baixo', 'Cubra a varanda com 3 fileiras de lajes de tijolos de ardósia, cada uma meio bloco mais alta que a anterior: a de fora na parte de baixo do bloco 6, a do meio na parte de cima e a de dentro no bloco 7. A de fora passa 1 bloco da cerca.');
cada((x, z, d) => { if (d === 3) set(x, 6, z, 'deepslate_brick_slab'); if (d === 2) set(x, 6, z, 'deepslate_brick_slab[type=top]'); if (d === 1) { set(x, 6, z, SP); set(x, 7, z, 'deepslate_brick_slab'); } });

step('Andar de cima', 'Forre o piso com tábuas de abeto na altura 5. Entre os pilares, feche as paredes com concreto branco, do bloco 6 ao 8. Por fora, no alto, ponha alçapões de abeto em pé, um sim e um não, como apoios do beiral.');
cada((x, z) => { if (!dentro(x, z)) return; if (!borda(x, z)) set(x, 5, z, SP); else if (!ehPilar(x, z)) fill(x, 6, z, x, 8, z, 'white_concrete'); if (borda(x, z) && (x + z) % 2 === 0) { const f = lado(x, z), [a, b] = fora[f]; if (dist(x + a, z + b) === 1) set(x + a, 8, z + b, `spruce_trapdoor[facing=${f},open=true]`); } });

step('Telhado de cima', 'O telhado passa 2 blocos das paredes. As duas primeiras fileiras são lajes, subindo meio bloco cada. Depois vêm 3 fileiras de escadas e uma laje na cumeeira. Uma cumeeira corre na largura, sobre a parte da frente, e a outra vai para o fundo, e as duas se encontram. As pontas têm uma aba baixa, com a empena recuada.');
const pa = (x, z) => x < -2 || x > 10 || z < 2 || z > 12 ? -1 : Math.min(z - 2, 12 - z, x + 2 < 2 ? x + 2 : 9, 10 - x < 2 ? 10 - x : 9), pb = (x, z) => x < 0 || x > 10 || z < -2 || z > 7 ? -1 : Math.min(x, 10 - x, z + 2 < 2 ? z + 2 : 9);
for (let x = -2; x <= 10; x++) for (let z = -2; z <= 12; z++) {
  const a = pa(x, z), b = pb(x, z), h = Math.max(a, b); if (h < 0) continue;
  if (h === 0) set(x, 9, z, 'deepslate_brick_slab'); else if (h === 1) set(x, 9, z, 'deepslate_brick_slab[type=top]'); else if (h === 5) set(x, 13, z, 'deepslate_brick_slab');
  else set(x, 8 + h, z, `deepslate_brick_stairs[facing=${a >= b ? (z < 7 ? 'south' : 'north') : x < 5 ? 'east' : 'west'}]`);
}

step('Empenas', 'Feche os triângulos das três pontas com tábuas e um tronco de carvalho-escuro no centro. Enfeite com alçapões de carvalho dos lados.');
for (const x of [1, 7]) for (let z = 5; z <= 9; z++) { const t = 7 + Math.min(z - 2, 12 - z); if (t >= 10) fill(x, 10, z, x, t, z, z === 7 ? DO : 'dark_oak_planks'); }
for (let x = 3; x <= 7; x++) { const t = 7 + Math.min(x, 10 - x); if (t >= 10) fill(x, 10, 1, x, t, 1, x === 5 ? DO : 'dark_oak_planks'); }
for (const z of [6, 8]) { set(0, 10, z, 'oak_trapdoor[facing=west,open=true]'); set(8, 10, z, 'oak_trapdoor[facing=east,open=true]'); }

step('Interior', 'No térreo, uma escada de abeto sobe encostada no fundo. Faça uma mesa com cerca e placa de pressão, e a cozinha com defumador, fornalha e bancada. Em cima, ponha a cama entre dois vasos, baús, estantes e um tapete.');
[[3, 3], [3, 4], [3, 5], [3, 6]].forEach(([x, z], i) => { set(x, 2 + i, z, 'spruce_stairs[facing=south]'); if (i) fill(x, 2, z, x, 1 + i, z, SP); }); for (const [x, z] of [[3, 3], [3, 4], [3, 5]]) set(x, 5, z, 'air');
set(5, 2, 8, 'spruce_fence'); set(5, 3, 8, 'spruce_pressure_plate'); set(6, 2, 8, 'spruce_stairs[facing=east]'); set(5, 2, 7, 'spruce_stairs[facing=north]'); fill(2, 2, 8, 3, 2, 9, 'red_carpet');
set(5, 2, 1, 'smoker[facing=south]'); set(6, 2, 1, 'furnace[facing=south]'); set(7, 2, 1, 'crafting_table'); set(7, 2, 2, 'barrel'); set(7, 3, 1, 'lantern');
set(6, 6, 8, 'gray_bed[facing=east]'); set(7, 6, 7, 'barrel'); set(7, 7, 7, 'potted_azure_bluet'); set(7, 6, 9, 'barrel'); set(7, 7, 9, 'potted_azure_bluet'); set(4, 6, 1, 'chest[facing=south]'); set(5, 6, 1, 'cartography_table'); set(6, 6, 1, 'bookshelf'); set(1, 6, 9, 'bookshelf'); set(1, 6, 8, 'bookshelf'); set(1, 7, 9, 'lantern'); fill(4, 6, 7, 5, 6, 9, 'gray_carpet'); for (const z of [3, 4, 5]) set(4, 6, z, 'spruce_fence');

step('Decoração', 'Ponha vasos, um banco de escada e uma mesinha na varanda. Do lado de fora, espalhe folhas floridas e samambaias junto da base e empilhe fardos de feno no canto vazio do L.');
set(6, 2, 11, 'composter'); set(6, 3, 11, 'potted_oxeye_daisy'); set(7, 2, 11, 'composter'); set(7, 3, 11, 'potted_fern'); set(9, 2, 3, 'spruce_stairs[facing=west]'); set(9, 2, 2, 'spruce_stairs[facing=west]'); set(9, 2, 7, 'spruce_fence'); set(9, 3, 7, 'spruce_pressure_plate'); set(1, 2, 3, 'potted_blue_orchid');
for (const [x, z] of [[-3, 4], [-3, 5], [-3, 6], [11, -1], [11, 0], [11, 9], [3, -3], [2, -3]]) set(x, 1, z, 'azalea_leaves'); for (const [x, z] of [[-3, 9], [11, 3], [11, 13], [0, 13], [7, 13], [-3, 12]]) set(x, 1, z, 'fern'); set(-2, 1, 0, 'hay_block'); set(-3, 1, 0, 'hay_block'); set(-2, 2, 0, 'hay_block'); set(-2, 1, 1, 'hay_block');
salvar();

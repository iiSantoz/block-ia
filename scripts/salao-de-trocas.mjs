/* Salão de trocas com farm de ferro, do EYE4STEEL. Planta do vídeo (41, 421, 483, 521 e 621 s): 4 quadrados de 10 com corredores de 4, x e z de 0 a 23. Tudo que se repete nos 4 lados é feito no lado norte e girado. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1; const D = 8;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + D, y, z: z + D, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); }, tem = (x, y, z) => map.has(`${x},${y},${z}`);
const GIRO = { north: 'east', east: 'south', south: 'west', west: 'north' }, N = 23;
/* põe o mesmo bloco nos 4 lados, girando a posição e a direção */
const lados = (x, y, z, b, vago = false) => { for (let i = 0; i < 4; i++) { if (!vago || !tem(x, y, z)) set(x, y, z, b); [x, z] = [N - z, x]; b = b.replace(/facing=(\w+)/, (_, f) => 'facing=' + GIRO[f]).replace(/axis=(x|z)/, (_, a) => 'axis=' + (a === 'x' ? 'z' : 'x')); } };
const C = 'cobblestone', SB = 'stone_bricks', L = 'spruce_log', F = 'oak_leaves', V = 'glass', ST = 'stone_brick_stairs';
const misto = (x, y, z) => { let h = Math.imul(x + 31, 0x9e3779b1) ^ Math.imul(y + 17, 0x85ebca6b) ^ Math.imul(z + 7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); h = ((h ^ (h >>> 15)) >>> 0) % 100; return h < 40 ? SB : h < 68 ? 'stone' : C; }, vaoX = x => x > 9 && x < 14;

step('Quatro quadrados', 'Em um lugar plano, marque 4 quadrados de 10 por 10 com pedregulho, só o contorno. Entre um e outro, deixe 4 blocos nas duas direções. O prédio todo fica com 24 por 24.');
const quad = (y, f = () => C) => { for (const a of [0, 14]) for (const b of [0, 14]) each(0, 9, i => each(0, 9, j => { if (i % 9 === 0 || j % 9 === 0) set(a + i, y, b + j, f(a + i, y, b + j)); })); }; quad(1);
step('Subir as paredes', 'Suba as paredes dos 4 quadrados mais 4 blocos. Ficam com 5 de altura.');
each(2, 5, y => quad(y));
step('Fechar os corredores', 'No fim de cada corredor, dos 4 lados, faça uma parede de 4 de largura e 5 de altura.');
each(1, 5, y => each(10, 13, x => lados(x, y, 0, C)));
step('Caminho de terra', 'Passe a pá em 8 blocos de grama para cada lado do prédio e também no chão de dentro. Assim nenhum golem nasce ali, só no telhado.');
each(-8, 31, x => each(-8, 31, z => set(x, 0, z, 'dirt_path[natural=true]')));
step('Piso de abeto', 'No nível do alto das paredes, cubra os quadrados e os corredores com tábuas de abeto.');
each(1, 22, x => each(1, 22, z => { if (!tem(x, 5, z)) set(x, 5, z, 'spruce_planks'); }));
step('Pedra variada', 'Na parede de fora, troque pedregulhos soltos por pedra e tijolos de pedra, sem ordem certa. É só decoração.');
each(1, 5, y => each(0, 23, x => { if (!vaoX(x)) lados(x, y, 0, misto(x, y, 0)); }));
step('Escadas de entrada', 'Em cada um dos 4 lados, faça uma escada de 4 de largura, com 6 degraus. Misture escadas de pedregulho com escadas de tijolos de pedra e encha por baixo com pedregulho.');
each(0, 5, k => each(10, 13, x => { lados(x, 6 - k, -k, `${misto(x, k, 7) === C ? 'cobblestone_stairs' : ST}[facing=south]`); each(1, 5 - k, y => { if (k) lados(x, y, -k, C); }); }));
step('Folhas no pé da parede', 'Em volta do prédio, encostada na parede, uma fileira de folhas de carvalho no chão.');
each(-1, 9, x => lados(x, 1, -1, F, true)); each(14, 24, x => lados(x, 1, -1, F, true));
step('Pilares', 'Em cada quadrado, ponha 4 pilares de tronco de abeto com 5 de altura, 1 bloco para dentro de cada canto.');
for (const [x, z] of [[1, 1], [8, 1], [1, 8], [8, 8]]) each(6, 10, y => lados(x, y, z, L));
step('Paredes de cima', 'Entre os pilares de fora, faça paredes de tijolos de pedra com 5 de altura. Deixe 2 janelas em cada parede. Do lado do corredor, depois do pilar, suba mais 1 coluna de tijolos de pedra.');
const JAN = [3, 6, 17, 20]; each(6, 10, y => { each(2, 21, x => { if (x > 7 && x < 16) return; if (!(JAN.includes(x) && y > 6 && y < 10)) lados(x, y, 1, SB); }); for (const x of [9, 14]) lados(x, y, 1, SB); });
step('Janelas', 'Em cada janela, 1 escada de tijolos de pedra embaixo, 1 painel de vidro no meio e 1 escada de cabeça para baixo em cima. A parte alta das escadas fica do lado de dentro.');
for (const x of JAN) { lados(x, 7, 1, `${ST}[facing=south]`); lados(x, 8, 1, 'glass_pane'); lados(x, 9, 1, `${ST}[facing=south,half=top]`); }
step('Toldos e lanternas', 'Por fora, em cima de cada janela, 1 escada de abeto com 1 lanterna pendurada. Ponha mais 1 escada de abeto em cada coluna da entrada, sem lanterna.');
for (const x of [...JAN, 9, 14]) lados(x, 10, 0, 'spruce_stairs[facing=south]'); for (const x of JAN) lados(x, 9, 0, 'lantern[hanging=true]');
step('Folhas na beirada', 'Na beirada que sobrou por fora das paredes de cima, ponha uma fileira de folhas. Pare nas escadas.');
each(0, 9, x => lados(x, 6, 0, F, true)); each(14, 23, x => lados(x, 6, 0, F, true));
step('Entradas', 'No alto de cada escada, uma fileira de 4 blocos de pedra e, por dentro, 4 escadas para descer ao piso. Por fora, 4 portões de abeto. De cada lado dos portões, 1 tijolo de pedra com 1 lanterna em cima. Os portões não deixam os aldeões saírem.');
each(10, 13, x => { lados(x, 6, 1, misto(x, 6, 1)); lados(x, 6, 2, `${ST}[facing=north]`); lados(x, 7, 0, 'spruce_fence_gate[facing=south]'); }); for (const x of [9, 14]) { lados(x, 7, 0, SB); lados(x, 8, 0, 'lantern'); }
step('Folhas por dentro', 'Dentro, em cima do pedregulho que separa os quadrados dos corredores, ponha folhas. Elas formam as 4 áreas dos quartos.');
each(2, 9, i => { lados(i, 6, 9, F, true); lados(9, 6, i, F, true); });
step('Camas', 'Em cada quarto, 12 camas com o travesseiro na parede: 7 em uma parede e 5 na outra. São 48 no total. Sem cama livre não nasce bebê, e a farm de ferro precisa delas.');
each(2, 8, z => { lados(2, 6, z, 'blue_bed[facing=west,part=head]'); lados(3, 6, z, 'blue_bed[facing=west,part=foot]'); }); each(4, 8, x => { lados(x, 6, 2, 'blue_bed[facing=north,part=head]'); lados(x, 6, 3, 'blue_bed[facing=north,part=foot]'); });
step('Piso dos quartos', 'Cubra o resto do chão de cada quarto com lajes de abeto. O aldeão sobe na cama com mais facilidade.');
each(4, 8, x => each(4, 8, z => lados(x, 6, z, 'spruce_slab', true)));
step('Atris', 'Nos corredores, encostados nas folhas, ponha 6 atris de cada lado. São 48, 1 para cada aldeão, e todos viram bibliotecários. Se quiser outras trocas, troque alguns por outros blocos de trabalho.');
each(3, 8, z => { lados(10, 6, z, 'lectern[facing=east]'); lados(13, 6, z, 'lectern[facing=west]'); });
step('Baús e funis', 'No centro do prédio, 4 funis em 2 por 2. Em cada lado deles, 1 baú duplo. Cada funil aponta para um baú diferente.');
set(11, 6, 10, 'chest[facing=north,type=left]'); set(12, 6, 10, 'chest[facing=north,type=right]'); set(11, 6, 13, 'chest[facing=south,type=right]'); set(12, 6, 13, 'chest[facing=south,type=left]');
set(10, 6, 11, 'chest[facing=west,type=right]'); set(10, 6, 12, 'chest[facing=west,type=left]'); set(13, 6, 11, 'chest[facing=east,type=left]'); set(13, 6, 12, 'chest[facing=east,type=right]');
set(11, 6, 11, 'hopper[facing=north]'); set(12, 6, 11, 'hopper[facing=east]'); set(12, 6, 12, 'hopper[facing=south]'); set(11, 6, 12, 'hopper[facing=west]');
step('Chão dos corredores', 'Cubra o chão livre dos corredores com lajes de tijolos de pedra.');
each(3, 9, z => each(10, 13, x => lados(x, 6, z, 'stone_brick_slab', true)));
step('Pilares do centro', 'Nos 4 cantos do centro, entre os baús, suba 5 blocos de tijolos de pedra talhados.');
each(6, 10, y => lados(10, y, 10, 'chiseled_stone_bricks'));
step('Vidros', 'Entre esses pilares, em cima dos baús, feche os 4 lados com vidro até o alto. Fica um poço de 2 por 2 no meio.');
each(7, 10, y => each(11, 12, x => lados(x, y, 10, V)));
step('Placas e lava', 'Dentro do poço, na segunda camada de vidro, prenda 4 placas de carvalho. Em cima delas, despeje 4 baldes de lava. As placas seguram a lava, o golem morre nela e o ferro cai nos funis.');
each(11, 12, x => { set(x, 8, 11, 'oak_wall_sign[facing=south]'); set(x, 8, 12, 'oak_wall_sign[facing=north]'); each(11, 12, z => set(x, 9, z, 'lava')); });
step('Canal do telhado', 'No nível do alto dos vidros, faça um canal de tijolos de pedra com 2 de largura e 7 de comprimento para cada um de 2 lados opostos.');
each(11, 12, x => { each(3, 9, z => set(x, 10, z, SB)); each(14, 20, z => set(x, 10, z, SB)); });
step('Telhado', 'Uma camada acima, dos dois lados do canal, ponha tijolos de pedra: 2 áreas de 8 por 18. É aqui que os golens nascem.');
each(3, 20, z => { each(3, 10, x => set(x, 11, z, SB)); each(13, 20, x => set(x, 11, z, SB)); });
step('Arcos das entradas', 'Em cima de cada entrada, ligue as 2 colunas com tijolos de pedra. Embaixo, em cada quina, 1 escada de cabeça para baixo. Feche também o vão até o telhado.');
each(10, 13, x => { lados(x, 10, 1, SB); lados(x, 10, 2, SB); }); lados(10, 9, 1, `${ST}[facing=west,half=top]`); lados(13, 9, 1, `${ST}[facing=east,half=top]`);
step('Folhas no alto', 'Em cima das paredes, dê uma volta de folhas de carvalho, e mais uma por dentro, até encostar no telhado.');
for (const r of [1, 2]) each(r, N - r, x => lados(x, 11, r, F, true));
step('Beirada do telhado', 'Em cima da volta de folhas de dentro, uma beirada de tijolos de pedra com 1 de altura. Ela segura a água e os golens. Ponha 4 lanternas em cada lado.');
each(2, 21, x => lados(x, 12, 2, SB, true)); for (const x of [2, 8, 15]) lados(x, 13, 2, 'lantern');
step('Alçapões nos pilares', 'Em cima de cada pilar de fora, na frente das folhas, 1 alçapão de abeto em pé. Nos cantos do prédio, 1 em cada face.');
for (const x of [1, 8, 15, 22]) lados(x, 11, 0, 'spruce_trapdoor[facing=north,open=true]');
step('Lanternas de dentro', 'Embaixo do telhado, pendure 2 lanternas em volta de cada pilar de dentro.');
lados(7, 10, 8, 'lantern[hanging=true]'); lados(8, 10, 7, 'lantern[hanging=true]');
step('Luzes na parede', 'Na parede de baixo, na terceira camada, troque 4 blocos de cada lado por pedra luminosa. Tampe cada uma com 1 alçapão de carvalho em pé.');
for (const x of [2, 6, 17, 21]) { lados(x, 3, 0, 'glowstone'); lados(x, 3, -1, 'oak_trapdoor[facing=north,open=true]'); }
step('Água', 'Ponha baldes de água na beirada mais longe do canal, nos 2 lados do telhado, 18 em cada. Ponha mais 2 em cada ponta do canal. A água empurra os golens até a lava. Se algum canto ficar seco, ponha mais 1 balde ali.');
each(3, 20, z => each(0, 7, i => { const b = i ? `water[level=${i}]` : 'water'; set(3 + i, 12, z, b); set(20 - i, 12, z, b); })); each(11, 12, x => each(0, 7, i => { const b = i ? `water[level=${i}]` : 'water'; set(x, 11, 3 + i, b); set(x, 11, 20 - i, b); }));

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/salao-de-trocas.json', import.meta.url), JSON.stringify({ ordem: 110, farm: true, id: 'salao-de-trocas', title: 'Salão de trocas', summary: 'Salão de trocas com 48 aldeões e uma farm de ferro no telhado. Os golens nascem em cima, a água leva até a lava, e o ferro cai nos baús do meio do salão. Serve para Java e Bedrock.', source: { url: 'https://www.youtube.com/watch?v=dtMV3ulSQTg', author: 'EYE4STEEL' },
  doubts: ['Leve pelo menos 2 aldeões para dentro e dê comida a eles. Os bebês ocupam o resto das camas e dos atris.', 'A mistura de pedra, pedregulho e tijolos na parede é livre: o desenho não copia bloco por bloco.', 'O vídeo não diz quantos baldes de água usar nem mostra bem as lanternas de dentro. O desenho põe 40 baldes e 8 lanternas.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=|part=head/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

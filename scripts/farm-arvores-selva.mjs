/* Farm automática de árvores do Nuvola MC. A máquina é a do OccultGentMC, a mesma de scripts/farm-3-arvores.mjs: vem do .json dela, com outra área de coleta.
   A casa segue a grade de colunas de 4 em 4 do vídeo. Mesmos eixos: x para a direita, z para a frente, tanque em z baixo. */
import { readFileSync, writeFileSync } from 'node:fs';
import { mistura } from './modelo.mjs';
const steps = [], map = new Map(); let s = -1; const DX = 5, DZ = 5;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const has = (x, y, z) => map.has(`${x},${y},${z}`), free = (x, y, z, b) => { if (!has(x, y, z)) set(x, y, z, b); };
const P = 'smooth_stone', W = n => `water[level=${n}]`, ST = 'spruce_stairs', WOOD = 'stripped_spruce_wood';
const base = JSON.parse(readFileSync(new URL('../src/gallery/farm-3-arvores.json', import.meta.url), 'utf8')), from = (title, name = title, text) => {
  const k = base.steps.findIndex(q => q.title === title); if (k < 0) throw new Error(title); step(name, text ?? base.steps[k].text);
  for (let i = 0; i < base.b.length; i += 5) if (base.b[i + 4] === k) set(base.b[i] - 2, base.b[i + 1], base.b[i + 2] - 1, base.pal[base.b[i + 3]]);
};

/* ---------- máquina ---------- */
step('Tanque', 'No chão, faça um retângulo com 1 de altura: 9 blocos em cada lado e 7 no fundo e na frente. Você pode usar qualquer bloco sólido. O autor usa pedra lisa.');
each(0, 8, z => { set(0, 1, z, P); set(8, 1, z, P); }); each(1, 7, x => { set(x, 1, 9, P); if (x > 1) set(x, 1, 0, P); });
step('Baú dos troncos', 'No canto da frente, cave e ponha 1 funil no chão, apontado para 1 baú duplo. Em cima do baú, no lugar do bloco da borda, ponha 1 escada: assim o baú continua abrindo.');
set(1, 0, 1, 'hopper[facing=north]'); set(1, 0, 0, 'chest[facing=west,type=left]'); set(1, 0, -1, 'chest[facing=west,type=right]'); set(1, 1, 0, 'stone_brick_stairs[facing=south]');
step('Água do tanque', 'Encha de água a fileira do fundo. Ela corre até a frente. O canto do funil só fica molhado depois, com a água das paredes.');
each(1, 7, x => each(1, 8, z => set(x, 1, z, z === 8 ? 'water' : W(8 - z))));
for (const t of ['Piso de trás', 'Liga e desliga', 'Farinha de osso']) from(t);
from('Parede da cachoeira', 'Paredes altas', 'Suba a parede do fundo mais 2 blocos. Depois suba mais 8, deixando a coluna do meio vazia. É por esse vão que os troncos saem. No lado direito do tanque, suba outra parede da mesma altura, sem vão.');
each(2, 11, y => each(1, 9, z => set(8, y, z, P)));
from('Cachoeira', 'Cachoeira', 'No alto, na frente da parede do fundo, ponha 2 escadas de cabeça para baixo de cada lado do vão. Faça o mesmo ao longo da parede da direita. Encha todas de água: ela desce e protege as paredes da TNT. No vão, ponha 1 balde de água com a ajuda de 3 blocos provisórios. Depois, por cima, 1 linha de 5 blocos e mais 6 para a frente. A TNT anda por ali.');
for (const x of [2, 3, 5, 6]) set(x, 11, 8, 'stone_brick_stairs[facing=south,half=top,waterlogged=true]'); each(1, 7, z => { set(7, 11, z, 'stone_brick_stairs[facing=east,half=top,waterlogged=true]'); each(2, 10, y => set(7, y, z, W(8))); });
for (const t of ['Câmara da muda', 'Baú das mudas', 'Piscina das mudas', 'Pistão do tronco', 'Redstone de baixo', 'Subida da direita', 'Subida da esquerda', 'Parede de pistões da direita', 'Parede de pistões da esquerda', 'Linhas de redstone', 'Pistões do fundo', 'Troncos do meio', 'Coluna de vidro', 'Pó da frente, à esquerda', 'Pó da frente, à direita', 'Pó dos cantos', 'Torre de tochas', 'Circuito do alto', 'Areia', 'Água da TNT', 'TNT']) from(t);
from('Muda', 'Muda e teste', 'Encha de farinha de osso o baú duplo de cima dos funis. Ligue a alavanca, entre na câmara e plante 1 muda na terra: carvalho, bétula, abeto ou selva. O bloco sólido em cima dos troncos não deixa o carvalho crescer demais. Teste a máquina antes de fechar a casa.'); set(4, 4, 13, 'jungle_sapling');

/* ---------- casa: colunas em x = -2, 2, 6, 10 e z = -2, 2, ..., 18 ---------- */
const CX = [-2, 2, 6, 10], CZ = [-2, 2, 6, 10, 14, 18], top = x => 20 - 2 * (Math.abs(x - 4) - 1), S = (x, y, z) => mistura(x, y, z, 'stone', 'stone_bricks', 'stone', 'stone_bricks', 'andesite', 'stone');
const inTank = (x, z) => x >= 0 && x <= 8 && z >= 0 && z <= 9;
/* tronco da árvore: anel de 11 x 11 com centro em (5, 10) */
const oct = (x, z) => { const a = Math.abs(x - 5), b = Math.abs(z - 10); return Math.max(a, b) > 5 ? 0 : a + b > 7 ? 0 : Math.max(a, b) === 5 || a + b === 7 ? 1 : 2; };
step('Colunas da casa', 'Agora a casa. Marque as colunas com tronco de abeto descascado, com 3 espaços vazios entre elas: 6 em cada lado e 4 na frente e atrás. Suba todas até 8 de altura e ligue o alto com vigas da mesma madeira.');
for (const x of CX) for (const z of CZ) if (x === -2 || x === 10 || z === -2 || z === 18) each(1, 7, y => set(x, y, z, WOOD));
each(-2, 10, x => { for (const z of [-2, 18]) set(x, 8, z, `${WOOD}[axis=x]`); }); each(-1, 17, z => { for (const x of [-2, 10]) set(x, 8, z, `${WOOD}[axis=z]`); });
step('Colunas de cima', 'Em cima das 2 colunas do meio, na frente e atrás, suba mais 8 blocos.');
for (const x of [2, 6]) for (const z of [-2, 18]) each(9, 16, y => set(x, y, z, WOOD));
step('Contorno do telhado', 'Um bloco para fora, na frente e atrás, faça a borda do telhado. Cada coluna tem 3 blocos: escada, tábua de abeto e escada de cabeça para baixo. A próxima coluna, para dentro, começa 2 blocos mais alto. No topo, 1 tábua e 1 bloco em cima dela.');
for (const z of [-3, 19]) { each(-2, 10, x => { if (x === 4) return; const i = x < 4 ? 'east' : 'west', o = x < 4 ? 'west' : 'east', t = top(x); set(x, t, z, `${ST}[facing=${i}]`); set(x, t - 1, z, 'spruce_planks'); set(x, t - 2, z, `${ST}[facing=${o},half=top]`); }); set(4, 20, z, 'spruce_planks'); set(4, 21, z, 'spruce_planks'); }
step('Beirada', 'Nos 2 lados, encostada na viga, faça uma fileira que alterna 1 escada normal e 1 de cabeça para baixo. Em cima de cada uma de cabeça para baixo, 1 alçapão de abeto.');
each(-3, 19, z => { for (const [x, i] of [[-3, 'east'], [11, 'west']]) { const n = Math.abs(z) % 2; set(x, 8, z, `${ST}[facing=${i}${n ? '' : ',half=top'}]`); if (!n) set(x, 9, z, 'spruce_trapdoor[facing=south]'); } });
/* tronco com alguns blocos descascados, já no lugar */
const T = (x, y, z) => (y > 10 && y < 23 && x !== 4 && mistura(x, y, z, 1, 0, 0, 0, 0, 0, 0) ? 'stripped_dark_oak_wood' : 'spruce_wood');
step('Base do tronco', 'Em volta do circuito da TNT, faça um anel de tronco de abeto com casca: 11 por 11, com 5 blocos em cada lado reto e 2 blocos na diagonal em cada canto. Desça o anel até encostar no telhado. Troque um ou outro bloco por carvalho-escuro descascado, para variar.');
each(0, 10, x => each(5, 15, z => { if (oct(x, z) === 1) each(x === 4 ? 19 : top(x) - 1, Math.max(18, x === 4 ? 20 : top(x)), y => set(x, y, z, T(x, y, z))); }));
step('Telhado', 'Feche o telhado com ardósia, misturando tijolos e ladrilhos: cada coluna tem 2 blocos de altura. Não ponha nada dentro do anel do tronco. Na cumeeira, alterne lajes e alçapões de abeto.');
each(-2, 18, z => each(-2, 10, x => { if (oct(x, z)) return; const D = y => mistura(x, y, z, 'deepslate_bricks', 'deepslate_bricks', 'deepslate_tiles'); if (x === 4) { set(x, 20, z, D(20)); set(x, 21, z, z % 2 ? 'spruce_trapdoor[facing=south]' : 'spruce_slab'); } else for (const y of [top(x), top(x) - 1]) set(x, y, z, D(y)); }));
step('Paredes de baixo', 'Feche os vãos entre as colunas com pedra, tijolos de pedra e um pouco de andesito, com 7 de altura. Em cada vão, deixe no meio 1 janela de 3 de altura. Do lado direito, no segundo vão a partir de trás, em vez da janela vai a porta, bem embaixo da alavanca. Atrás, deixe o meio aberto para o depósito.');
const mids = [0, 4, 8, 12, 16], pane = (x, z) => each(4, 6, y => set(x, y, z, 'glass_pane'));
for (const x of [-2, 10]) each(-1, 17, z => { if (!CZ.includes(z)) each(1, 7, y => { const w = mids.includes(z), door = x === 10 && z === 12; if (door ? y > 2 : !(w && y > 3 && y < 7)) set(x, y, z, S(x, y, z)); }); });
each(-1, 9, x => { if (CX.includes(x)) return; each(1, 7, y => { if (![0, 4, 8].includes(x) || y < 4 || y > 6) set(x, y, -2, S(x, y, -2)); if (x < 1 || x > 7 || y > 5) set(x, y, 18, S(x, y, 18)); }); });
step('Porta', 'Ponha 1 porta de abeto no vão da direita. Quem entra acha a alavanca que liga a farm logo na frente, em cima.');
set(10, 1, 12, 'spruce_door[facing=west,half=lower]'); set(10, 2, 12, 'spruce_door[facing=west,half=upper]');
step('Depósito', 'Atrás, faça um depósito de 9 de largura e 4 de fundo: 2 colunas com 3 de altura nos cantos e paredes de pedra.');
for (const x of [0, 8]) { each(1, 3, y => set(x, y, 22, WOOD)); each(19, 21, z => each(1, 26 - z, y => { if (y < 26 - z) set(x, y, z, S(x, y, z)); })); } each(1, 7, x => each(1, 3, y => set(x, y, 22, S(x, y, 22))));
step('Telhado do depósito', 'Cubra o depósito com 5 fileiras de 9 escadas de abeto, descendo da parede até passar 1 bloco da frente. Na última fileira, 1 alçapão sim e 1 não.');
each(0, 8, x => { each(19, 23, z => set(x, 26 - z, z, `${ST}[facing=north]`)); if (x % 2) set(x, 4, 23, 'spruce_trapdoor[facing=south]'); });
step('Paredes de cima', 'No segundo andar, na frente e atrás, feche com tábuas de carvalho até o telhado. Entre as 2 colunas, deixe uma janela de 3 por 3.');
for (const z of [-2, 18]) each(-1, 9, x => { if (x === 2 || x === 6) return; each(9, x === 4 ? 19 : top(x) - 2, y => { if (Math.abs(x - 4) < 2 && y > 10 && y < 14) return; set(x, y, z, 'oak_planks'); }); });
step('Janelas de cima', 'Encha as 2 janelas com painéis de vidro. Do lado de fora, embaixo, 3 folhas com 3 alçapões de carvalho na frente e 1 escada de cabeça para baixo em cada ponta. Dos lados, 3 alçapões de abeto em pé. Em cima, lajes de abeto e, no meio, 1 tronco descascado com 1 botão de carvalho.');
for (const [z, o, i] of [[-2, -1, 'north'], [18, 1, 'south']]) { each(3, 5, x => { each(11, 13, y => set(x, y, z, 'glass_pane')); set(x, 10, z + o, 'azalea_leaves'); set(x, 10, z + 2 * o, `oak_trapdoor[facing=${i},open=true]`); }); for (const x of [2, 6]) { set(x, 10, z + o, `${ST}[facing=${i === 'north' ? 'south' : 'north'},half=top]`); each(11, 13, y => set(x, y, z + o, `spruce_trapdoor[facing=${i},open=true]`)); free(x, 14, z + o, 'spruce_slab'); } for (const x of [3, 5]) set(x, 14, z + o, 'spruce_slab[type=top]'); set(4, 14, z + o, WOOD); set(4, 15, z + o, 'spruce_slab'); set(4, 14, z + 2 * o, `oak_button[face=wall,facing=${i}]`); }
step('Janelas de baixo', 'Em cada uma das 12 janelas, ponha 3 painéis de vidro. Em cima, 1 laje de abeto. De um lado, 2 alçapões de carvalho em pé. Embaixo, 1 folha em uma caixa de alçapões de abeto: 1 no fundo, 1 na frente e 1 de cada lado.');
const win = (x, z, ox, oz, f) => { pane(x, z); const sx = oz ? 1 : 0, sz = ox ? 1 : 0, lo = ox ? 'north' : 'west', hi = ox ? 'south' : 'east'; set(x + ox, 7, z + oz, 'spruce_slab'); each(5, 6, y => set(x + ox + sx, y, z + oz + sz, `oak_trapdoor[facing=${f},open=true]`));
  set(x + ox, 3, z + oz, mistura(x, 1, z, 'azalea_leaves', 'flowering_azalea_leaves')); set(x + ox, 2, z + oz, 'spruce_trapdoor[facing=south,half=top]'); set(x + 2 * ox, 3, z + 2 * oz, `spruce_trapdoor[facing=${f},open=true]`); set(x + ox - sx, 3, z + oz - sz, `spruce_trapdoor[facing=${lo},open=true]`); set(x + ox + sx, 3, z + oz + sz, `spruce_trapdoor[facing=${hi},open=true]`); };
for (const z of mids) { win(-2, z, -1, 0, 'west'); if (z !== 12) win(10, z, 1, 0, 'east'); } for (const x of [0, 4, 8]) win(x, -2, 0, -1, 'north');
step('Raiz da porta', 'Em volta da porta, faça uma raiz grossa com tronco de abeto com casca, que desce da parede até o chão e se abre dos 2 lados. Parece que você entra dentro da árvore.');
for (const [x, y, z] of [[11, 3, 12], [11, 4, 12], [11, 5, 12], [11, 3, 11], [11, 3, 13], [11, 4, 11], [11, 1, 11], [11, 2, 11], [11, 1, 13], [11, 2, 13], [12, 1, 13], [12, 2, 13], [12, 1, 14], [13, 1, 14], [12, 1, 11], [12, 1, 10], [13, 1, 10], [12, 3, 12], [14, 1, 15]]) set(x, y, z, 'spruce_wood');
step('Alto do tronco', 'Por cima do circuito, feche o tronco como um cone, diminuindo o anel a cada camada, até sobrar uma coluna de 2 por 2. Deixe o circuito livre por dentro.');
const D = (x, z) => Math.hypot(x - 5, z - 10); each(0, 10, x => each(5, 15, z => { const d = D(x, z); for (const [y, r, inner] of [[19, 4.5, 3.5], [20, 4.3, 3.2], [21, 3.5, 2.3], [22, 2.6, 0], [23, 1.6, 0]]) if (d <= r && d >= inner) free(x, y, z, T(x, y, z)); }));
each(23, 27, y => each(4, 5, x => each(10, 11, z => free(x, y, z, 'spruce_wood'))));
step('Galhos', 'No alto da coluna, abra galhos para todos os lados, com 4 ou 5 blocos cada, subindo 1 bloco no caminho.');
for (const [a, b, n] of [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 4], [-1, -1, 4], [1, -1, 4], [-1, 1, 4]]) each(1, n, i => free((a > 0 ? 5 : 4) + a * i, 26 + (i > 2 ? 1 : 0) + (i > 4 ? 1 : 0), (b > 0 ? 11 : 10) + b * i, 'spruce_wood'));
step('Copa', 'Cubra os galhos com folhas, em forma de guarda-chuva: uns 17 blocos de largura e 6 de altura, com a borda mais baixa que o meio. Misture folhas de carvalho, bétula e azaleia.');
each(-5, 14, x => each(1, 20, z => { const d = Math.hypot(x - 4.5, z - 10.5); each(24, 32, y => { const h = (y - 27) / (y < 27 ? 3 : 4.4), q = d / (8.2 + mistura(x, 5, z, -.4, 0, .4)), e = q * q + h * h, low = d < 5.5 && y < 27; if (e <= 1 && e > .42 && !low) free(x, y, z, mistura(x, y, z, ...Array(9).fill('oak_leaves'), 'birch_leaves', 'flowering_azalea_leaves')); }); }));
step('Frutas brilhantes', 'Embaixo da borda da copa, pendure frutas brilhantes em cachos de 2 a 4 blocos. Elas também iluminam o telhado.');
each(-5, 14, x => each(1, 20, z => { const d = Math.hypot(x - 4.5, z - 10.5); if (d < 6 || mistura(x, 9, z, 1, 0, 0, 0, 0, 0) === 0) return; let y = 24; while (y < 28 && !has(x, y, z)) y++; if (y < 28) each(1, mistura(z, 2, x, 2, 3, 4), i => free(x, y - i, z, 'cave_vines')); }));
step('Musgo e folhas no telhado', 'Espalhe líquen brilhante pelo tronco e algumas folhas pelo telhado, em volta dele.');
for (const m of [...map.values()]) { const x = m.x - DX, z = m.z - DZ; if (m.b !== 'spruce_wood') continue; if (m.y > 9 && m.y < 26) for (const [a, b, f] of [[1, 0, 'east'], [-1, 0, 'west'], [0, 1, 'south'], [0, -1, 'north']]) if (oct(x + a, z + b) !== 2 && mistura(m.y, x + a, z + b, 1, 0, 0, 0, 0) && !has(x + a, m.y, z + b)) { set(x + a, m.y, z + b, `glow_lichen[facing=${f}]`); break; } }
each(-2, 10, x => each(-1, 17, z => { if (x === 4 || oct(x, z)) return; const near = Math.hypot(x - 5, z - 10) < 8.5; if (mistura(z, x, 4, 1, ...Array(near ? 5 : 16).fill(0))) free(x, top(x) + 1, z, mistura(x, 3, z, 'oak_leaves', 'flowering_azalea_leaves')); }));
step('Piso', 'Forre com tábuas de abeto o chão da casa e do depósito que ficou livre.');
each(-1, 9, x => each(-1, 21, z => { if (z > 18 ? x < 1 || x > 7 : inTank(x, z)) return; if (z === 18 && (x < 1 || x > 7)) return; if (!has(x, 0, z) && !has(x, 1, z)) set(x, 0, z, 'spruce_planks'); }));
step('Barris e lanternas', 'No depósito, empilhe barris na parede do fundo. Pendure lanternas embaixo da beirada, nos cantos da casa, em volta da porta e por dentro, longe da redstone.');
each(1, 7, x => each(1, 3, y => { if (y < 3 || x !== 4) set(x, y, 21, 'barrel[facing=north]'); }));
for (const z of [-2, 6, 18]) for (const x of [-3, 11]) set(x, 7, z, 'lantern[hanging=true]'); for (const [x, y, z] of [[12, 2, 14], [12, 2, 10]]) set(x, y, z, 'lantern'); set(4, 5, 20, 'lantern[hanging=true]'); for (const z of [-3, 19]) free(4, 13, z, 'lantern[hanging=true]'); each(0, 0, () => { set(-1, 7, 2, 'lantern[hanging=true]'); set(-1, 7, 10, 'lantern[hanging=true]'); set(9, 7, 2, 'lantern[hanging=true]'); set(9, 7, 16, 'lantern[hanging=true]'); });

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-arvores-selva.json', import.meta.url), JSON.stringify({ ordem: 113, farm: true, id: 'farm-arvores-selva', title: 'Farm de árvores na casa', summary: 'Farm automática de carvalho, bétula, abeto e selva dentro de uma casa com uma árvore no telhado. Você só planta as mudas: a máquina cresce, empurra e quebra tudo com TNT, com mais de 10 mil troncos por hora. Só para Java.', source: { url: 'https://www.youtube.com/watch?v=KNTa6GWzeRE', author: 'Nuvola MC' },
  doubts: ['A máquina é do OccultGentMC, a mesma da Farm de 3 árvores do site. Só a área de coleta muda.', 'A copa, os galhos, as folhas do telhado e o líquen são aproximados. No vídeo eles são postos à mão, sem medida.', 'Confira no vídeo a direção dos repetidores do alto antes de ligar: um erro ali pode explodir a máquina.', 'Ela gasta muita farinha de osso e copia TNT. Em servidores Paper, a cópia de TNT precisa ser liberada na configuração.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=|half=upper/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

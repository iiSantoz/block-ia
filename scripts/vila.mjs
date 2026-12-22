/* Vila com as construções da galeria. A parte de baixo do mapa (z maior) é de onde a foto do terreno foi tirada.
   Rode com: node scripts/vila.mjs [arquivo do mapa.json]. As casas são lidas da galeria, então mudou uma casa, rode de novo. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { copa, mistura } from './modelo.mjs';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { GALLERY } = await server.ssrLoadModule('/src/gallery/index.ts'), { MAX_BLOCKS } = await server.ssrLoadModule('/src/core/commands.ts'); await server.close();

const map = new Map(), steps = [], houses = [], key = (x, y, z) => `${x},${y},${z}`, col = (x, z) => `${x},${z}`;
const step = (title, text) => steps.push({ title, text });
/* G = altura do chão em cada coluna. "put" usa a altura absoluta; "set" e "has" contam a partir do chão daquela coluna */
const level = new Map(), G = (x, z) => level.get(col(x, z)) ?? 0;
const put = (x, y, z, b, soil = false) => map.set(key(x, y, z), { x, y, z, b, soil, s: steps.length - 1 });
const set = (x, y, z, b) => put(x, y + G(x, z), z, b);
const at0 = (x, y, z) => map.get(key(x, y + G(x, z), z)), has = (x, y, z) => { const b = at0(x, y, z); return !!b && !b.soil; };
const fill = (x1, y1, z1, x2, y2, z2, b) => { for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) set(x, y, z, typeof b === 'function' ? b(x, y, z) : b); };

/* ---------- casas: [id, nome no mapa, canto x, canto z, voltas (0 frente para baixo, 1 esquerda, 2 cima, 3 direita), nível do chão, bairro, texto] ---------- */
const PLACES = [
  ['clerigo-marloe', 'Clérigo', -7, -27, 0, 3, 'praca', 'No fim da avenida, de frente para a praça. A torre pontuda aparece desde a entrada da vila.'],
  ['bibliotecario-marloe', 'Bibliotecário', -28, -16, 0, 2, 'praca', 'Na rua do rio, colada na praça. É a casa mais alta, então equilibra a torre do clérigo.'],
  ['cartografo-marloe', 'Cartógrafo', -41, -18, 0, 1, 'praca', 'Na rua do rio, entre a biblioteca e o porto.'],
  ['bobo-marloe', 'Bobo', -27, 6, 2, 2, 'praca', 'Do outro lado da rua, de frente para a biblioteca.'],
  ['ferreiro-armas-marloe', 'Ferreiro de armas', 15, -16, 0, 2, 'oficio', 'Primeira casa da rua das oficinas. A chaminé alta marca o bairro.'],
  ['armeiro-marloe', 'Armeiro', 15, 6, 2, 2, 'oficio', 'Em frente ao ferreiro de armas, com a forja virada para a rua.'],
  ['ferreiro-ferramentas-marloe', 'Ferreiro de ferramentas', 32, -17, 0, 3, 'oficio', 'Mais adiante na rua das oficinas.'],
  ['pedreiro-marloe', 'Pedreiro', 32, 6, 2, 3, 'oficio', 'No fim da rua, perto da encosta de terra: ali fica a pedreira.'],
  ['fazendeiro', 'Fazendeiro', -29, 16, 0, 1, 'campo', 'No caminho do campo, com a plantação logo em frente.'],
  ['moinho-marloe', 'Moinho', -46, 19, 0, 2, 'campo', 'Na ponta do campo, com as pás viradas para o trigo.'],
  ['pastor-marloe', 'Pastor', 9, 16, 0, 1, 'campo', 'Do lado direito da avenida, em frente ao pasto.'],
  ['acougueiro-marloe', 'Açougueiro', 28, 19, 0, 2, 'campo', 'Ao lado do pastor, também de frente para o pasto.'],
  ['pescador-marloe', 'Pescador', -50, 5, 2, 0, 'porto', 'Na beira da água, ao lado do porto.'],
  ['navio', 'Navio', -64, -48, 1, 0, 'porto', 'Ancorado no rio. É o maior de todos: deixe para o final ou troque por barcos.'],
  ['casa-japonesa', 'Pousada (casa japonesa)', -34, -41, 0, 4, 'mata', 'Na trilha da mata, mais afastada. Funciona bem como pousada.'],
  ['flecheiro-marloe', 'Flecheiro', 14, -37, 0, 5, 'mata', 'Na trilha da mata, com o campo de tiro longe das outras casas.'],
  ['coureiro-marloe', 'Coureiro', 35, -37, 0, 6, 'mata', 'No fim da trilha, perto dos bichos da mata.'],
];
const DIR = { south: 'west', west: 'north', north: 'east', east: 'south' };
const turnState = b => b.replace(/facing=(\w+)/, (_, d) => `facing=${DIR[d]}`).replace(/axis=([xz])/, (_, a) => `axis=${a === 'x' ? 'z' : 'x'}`);
const taken = new Map();
for (const [id, name, x0, z0, turns, floor, area, text] of PLACES) {
  const g = GALLERY.find(p => p.id === id); if (!g) throw new Error(`Falta a construção ${id}`);
  let blocks = g.blocks.map(({ x, y, z, b }) => ({ x, y, z, b }));
  for (let i = 0; i < turns; i++) blocks = blocks.map(({ x, y, z, b }) => ({ x: -z, y, z: x, b: turnState(b) }));
  const mx = Math.min(...blocks.map(b => b.x)), mz = Math.min(...blocks.map(b => b.z)); blocks = blocks.map(b => ({ ...b, x: b.x - mx + x0, z: b.z - mz + z0 }));
  const x1 = Math.max(...blocks.map(b => b.x)), z1 = Math.max(...blocks.map(b => b.z)), front = [[0, 1], [-1, 0], [0, -1], [1, 0]][turns];
  const ahead = b => b.x * front[0] + b.z * front[1], door = blocks.filter(b => /_door/.test(b.b) && !b.b.includes('upper')).sort((a, b) => ahead(b) - ahead(a))[0];
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const o = taken.get(col(x, z)); if (o) throw new Error(`${name} encosta em ${o}`); taken.set(col(x, z), name); }
  houses.push({ id, name, title: g.title, blocks, x0, z0, x1, z1, front, door, floor, area, text, count: g.blocks.length });
}

/* ---------- traçado das ruas ---------- */
const road = new Map();
/* cada ponto: [x, z, nível do chão]; a rua passa por eles em curva */
const ROADS = [
  ['avenida', 2.2, [[0, 48, 0], [0, 43, 0], [-2, 37, 0], [-1, 31, 0], [3, 25, 1], [2, 19, 1], [-2, 14, 2], [0, 10, 2]]],
  ['rua', 1.8, [[-50, 1, 0], [-44, 1.8, 0], [-38, -0.4, 1], [-31, 1.4, 1], [-26, 0, 2], [-20, 2.4, 2], [-14, -0.6, 2], [-8, 0, 2]]],
  ['rua', 1.8, [[8, 0, 2], [14, -2, 2], [21, 1.8, 2], [27, 2.4, 2], [34, -0.6, 3], [41, 1.8, 3], [50, 0, 3]]],
  ['caminho', 1.5, [[-2, 35, 0], [-9, 34.6, 0], [-17, 32, 0], [-25, 34.3, 1], [-33, 32, 1], [-40, 34.3, 2], [-47, 32, 2]]],
  ['caminho', 1.5, [[-1, 33, 0], [8, 34.6, 0], [16, 32, 1], [24, 34.4, 1], [32, 32, 2], [40, 34.2, 2], [46, 30, 2]]],
  ['trilha', 1.3, [[-7, -7, 2], [-11, -11, 3], [-10, -17, 4], [-15, -22, 4], [-20, -21.3, 4], [-27, -22.4, 4], [-34, -20.8, 4], [-41, -22, 3], [-46, -17, 2], [-44.5, -9, 1], [-46, 0, 0]]],
  ['trilha', 1.3, [[7, -7, 2], [11, -11, 3], [9.5, -17, 4], [15, -22.4, 4], [23, -20.4, 4], [31, -22.8, 5], [39, -20.6, 5], [45, -18, 5], [47, -10, 4], [45.5, 0, 3]]],
];
/* riacho: nasce no morro, passa por baixo das ruas e deságua no rio */
const STREAM = [[-15, -35, 7], [-18, -29, 5], [-17, -24, 4], [-19, -19, 3], [-24, -18, 3], [-29, -18, 2], [-30, -13, 1], [-30, -5, 1], [-32, 1, 0], [-33, 7, 0], [-36, 13, 0], [-37, 17, 0], [-45, 17, 0], [-54, 18, 0]];
const curve = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]]; for (let n = 0; n < 8; n++) { const t = n / 8, k = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([k(0), k(1), b[2] + (c[2] - b[2]) * t]); } } out.push(pts.at(-1)); return out; };
const lines = ROADS.map(([kind, r, pts]) => [kind, r, curve(pts)]), nearest = (x, z, pts) => { let best = [99, 0]; for (const [a, b, h] of pts) { const d = Math.hypot(x - a, z - b); if (d < best[0]) best = [d, h]; } return best; };
const fixed = new Map(), edge = new Map(), ragged = (x, z) => 0.35 * Math.sin(x * 1.7 + z * 0.6) + 0.3 * Math.sin(z * 2.1 - x * 0.8);
for (const [kind, r, pts] of lines) for (let x = -52; x <= 52; x++) for (let z = -46; z <= 48; z++) { const k = col(x, z), [d, h] = nearest(x, z, pts); if (taken.has(k) || road.has(k)) continue; if (d <= r + ragged(x, z)) { road.set(k, kind); fixed.set(k, Math.round(h)); edge.delete(k); } else if (d <= r + 1.5) edge.set(k, kind); }
const stream = new Set();
{ const pts = curve(STREAM); for (let x = -56; x <= -10; x++) for (let z = -38; z <= 20; z++) { const k = col(x, z), [d, h] = nearest(x, z, pts); if (d > 0.95 || taken.has(k)) continue; stream.add(k); if (!road.has(k)) fixed.set(k, Math.round(h)); } }
const R = 11, plaza = (x, z) => Math.hypot(x, z) <= R + 0.3;
/* da porta até a rua */
for (const h of houses) if (h.door && h.id !== 'navio') { let { x, z } = h.door; for (let i = 0; i < 16; i++) { x += h.front[0]; z += h.front[1]; if (road.has(col(x, z)) || plaza(x, z)) break; if (!taken.has(col(x, z))) road.set(col(x, z), 'entrada'); } }

const shore = z => -52 + Math.round(Math.sin(z / 7) * 1 + Math.sin(z / 3.1) * 0.6);

/* ---------- relevo: patamares fixos, e o resto do chão se acomoda entre eles ---------- */
const pin = (x1, z1, x2, z2, h, force) => { for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) if (force || !fixed.has(col(x, z))) fixed.set(col(x, z), h); };
for (let x = -R - 1; x <= R + 1; x++) for (let z = -R - 1; z <= R + 1; z++) if (plaza(x, z)) fixed.set(col(x, z), 2);
for (const h of houses) pin(h.x0, h.z0, h.x1, h.z1, h.floor, true);
for (const h of houses) pin(h.x0 - 1, h.z0 - 1, h.x1 + 1, h.z1 + 1, h.floor);
for (const k of stream) if (!road.has(k)) fixed.set(k, Math.min(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => { const [x, z] = k.split(',').map(Number), n = col(x + i, z + j); return stream.has(n) && i | j ? 99 : fixed.get(n) ?? 99; })));
pin(-45, 37, -7, 48, 0); pin(-7, 40, 7, 48, 0); pin(38, 42, 43, 46, 1); pin(21, 41, 26, 43, 0); for (let z = -48; z <= 48; z++) pin(-64, z, shore(z) + 2, z, 0, true);
/* montes: [x, z, altura, raio] */
const HILLS = [[-9, -39, 7, 8], [6, -34, 5, 5], [26, -46, 6, 8], [-43, -36, 7, 6], [49, -28, 6, 6], [50, 12, 5, 5], [48, 26, 6, 4], [-14, -11, 4, 3], [29, -10, 5, 3], [29, 10, 5, 3], [26, 24, 4, 3], [-29, -29, 0, 3], [13, 11, 4, 3], [-12, 12, 4, 3], [16, 43, 4, 4], [33, 40, 4, 4], [-47, 13, 1, 3], [-31, -10, 4, 3], [5, 20, 3, 2]];
const X1 = -48, X2 = 52, Z1 = -48, Z2 = 48, soft = new Map(), wish = (x, z) => { let h = z < -18 ? 4 : z < 8 ? 2 : 1; for (const [a, b, k, r] of HILLS) h += k * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)); return h * Math.min(1, (X2 + 1 - x) / 5, (z - Z1 + 1) / 5, (Z2 + 1 - z) / 5); };
for (let x = -52; x <= X2; x++) for (let z = Z1; z <= Z2; z++) soft.set(col(x, z), fixed.get(col(x, z)) ?? wish(x, z));
for (let n = 0; n < 60; n++) for (let x = -52; x <= X2; x++) for (let z = Z1; z <= Z2; z++) { const k = col(x, z); if (fixed.has(k)) continue; const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => soft.get(col(x + i, z + j)) ?? 0); soft.set(k, 0.8 * (around[0] + around[1] + around[2] + around[3]) / 4 + 0.2 * wish(x, z)); }
for (const [k, h] of soft) { const [x, z] = k.split(',').map(Number); level.set(k, fixed.get(k) ?? Math.max(0, Math.round(h + 0.28 * Math.sin(x / 2.3 + z / 3.7) + 0.22 * Math.sin(z / 1.9 - x / 4.1)))); }

for (const k of stream) { const [x, z] = k.split(',').map(Number); if (!road.has(k)) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = col(x + i, z + j); if (!stream.has(n) && !fixed.has(n)) level.set(n, Math.max(G(x, z), level.get(n) ?? 0)); } }
for (const k of [...edge.keys()]) if (road.has(k) || stream.has(k) || plaza(...k.split(',').map(Number))) edge.delete(k);

/* ---------- 1. marcação e rio ---------- */
step('Limpar e marcar o terreno', 'Corte as árvores da clareira e guarde a madeira. Marque os cantos das casas com lã, contando a partir do centro da praça. A água do desenho é o rio que já existe à esquerda.');
for (let z = -48; z <= 48; z++) for (let x = -64; x <= shore(z); x++) if (taken.get(col(x, z)) !== 'Pescador') { set(x, 0, z, 'water'); set(x, -1, z, 'sand'); }
for (let z = -48; z <= 48; z++) for (let x = shore(z) + 1; x <= shore(z) + 2; x++) if (!taken.has(col(x, z)) && !road.has(col(x, z))) set(x, 0, z, mistura(x, 1, z, 'sand', 'sand', 'gravel', 'grass_block'));

/* ---------- relevo ---------- */
step('Relevo', 'Aproveite os degraus que o terreno já tem. Cada casa fica num patamar plano, e o nível dela está no mapa. Entre as casas, deixe montinhos de 2 a 4 blocos com a terra aparecendo nas quinas. Suba o chão devagar até o morro do fundo. No desenho os morros são ocos: aparece só a casca.');
for (const [k, h] of level) {
  if (!h) continue; const [x, z] = k.split(',').map(Number), low = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => G(x + i, z + j)));
  put(x, h, z, 'grass_block', true); for (let y = Math.max(1, low + 1); y < h; y++) put(x, y, z, mistura(x, y, z, 'dirt', 'dirt', 'coarse_dirt', h > 6 ? 'stone' : 'dirt'), true);
}

step('Riacho', 'Cave um riacho de 2 blocos de largura, do morro até o rio. Em cada degrau do terreno a água cai e forma uma pequena cascata. Ponha pedras e cana-de-açúcar na margem.');
for (const k of stream) { const [x, z] = k.split(',').map(Number); if (road.has(k)) continue; const low = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => G(x + i, z + j))); for (let y = Math.max(0, low); y <= G(x, z); y++) put(x, y, z, 'water');
  for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = z + j, n = col(a, b); if (stream.has(n) || road.has(n) || taken.has(n) || has(a, 0, b)) continue; const m = mistura(a, 7, b, 'gravel', 'mossy_cobblestone', 'grass_block', 'grass_block', 'moss_block', 'stone'); put(a, G(a, b), b, m, true); if (G(a, b) === G(x, z) && mistura(a, 8, b, 1, 0, 0, 0, 0)) set(a, 1, b, 'sugar_cane'); } }

/* ---------- 2. ruas ---------- */
step('Ruas e caminhos', 'Nada de linha reta: siga as curvas do mapa. Junte os blocos em manchas, misturando caminho de terra, terra grossa, terra enraizada e barro compactado. A avenida ganha pedras conforme chega na praça. Deixe a borda irregular, entrando na grama. Onde o chão sobe 1 bloco, ponha lajes antes do degrau, para subir sem pular.');
const patch = (x, z) => Math.sin(x * 0.9 + z * 0.45) + Math.sin(z * 0.8 - x * 0.5) + mistura(x, 3, z, -0.9, -0.4, 0, 0.4, 0.9);
const SOIL = { avenida: ['packed_mud', 'dirt_path', 'dirt_path', 'gravel', 'coarse_dirt'], rua: ['coarse_dirt', 'dirt_path', 'dirt_path', 'packed_mud', 'gravel'], caminho: ['coarse_dirt', 'packed_mud', 'dirt_path', 'dirt_path', 'rooted_dirt'], trilha: ['podzol', 'coarse_dirt', 'rooted_dirt', 'packed_mud', 'dirt_path'], entrada: ['cobblestone', 'gravel', 'dirt_path', 'gravel', 'andesite'] };
const wet = (x, z) => stream.has(col(x, z)), bridges = [];
for (const [k, kind] of road) {
  const [x, z] = k.split(',').map(Number); if (plaza(x, z) || (has(x, 0, z) && at0(x, 0, z).b === 'water')) continue;
  if (wet(x, z)) { bridges.push([x, z]); set(x, 0, z, 'spruce_planks'); continue; }
  const stony = kind === 'avenida' ? (30 - z) / 22 : kind === 'rua' ? (22 - Math.abs(x)) / 20 : 0, v = patch(x, z);
  set(x, 0, z, stony > 0 && mistura(x, 4, z, 0.1, 0.3, 0.5, 0.7, 0.9) < stony ? mistura(x, 2, z, 'cobblestone', 'andesite', 'stone_bricks', 'mossy_cobblestone', 'gravel') : SOIL[kind][Math.max(0, Math.min(4, Math.floor((v + 2.4) / 0.96)))]);
}
for (const [k, kind] of edge) { const [x, z] = k.split(',').map(Number); if (!has(x, 0, z) && !taken.has(k) && mistura(x, 6, z, 1, 1, 0, 0, 0)) put(x, G(x, z), z, kind === 'trilha' ? mistura(x, 1, z, 'podzol', 'moss_block', 'coarse_dirt') : mistura(x, 1, z, 'coarse_dirt', 'rooted_dirt', 'moss_block'), true); }
/* pontes: corrimão nas duas beiras, na altura da rua */
for (const [x, z] of bridges) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = z + j; if (road.has(col(a, b)) || taken.has(col(a, b)) || !wet(a, b)) continue; const y = G(x, z); put(a, y + (y > G(a, b) ? 0 : 1), b, y > G(a, b) ? 'spruce_log' : 'spruce_slab'); put(a, y + (y > G(a, b) ? 1 : 2), b, 'spruce_fence'); if (y <= G(a, b)) put(a, y + 1, b, 'spruce_log'); }

/* lajes na subida */
let ramps = 0; const walk = (x, z) => road.has(col(x, z)) || plaza(x, z);
for (const [k, kind] of road) { const [x, z] = k.split(',').map(Number); if (plaza(x, z) || has(x, 1, z) || wet(x, z)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => walk(x + i, z + j) && G(x + i, z + j) > G(x, z))) { set(x, 1, z, kind === 'trilha' ? 'spruce_slab' : kind === 'caminho' ? 'cobblestone_slab' : 'stone_brick_slab'); ramps++; } }

/* ---------- 3. praça ---------- */
step('Praça e poço', 'Faça um círculo com 11 blocos de raio. A borda é de tijolos de pedra e o miolo mistura pedra e cascalho. No centro vai um poço coberto, e em volta ficam quatro canteiros e os bancos.');
for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) if (plaza(x, z)) { const d = Math.hypot(x, z); set(x, 0, z, d > R - 0.8 || (d > 4.4 && d < 5.4) ? 'stone_bricks' : mistura(x, 2, z, 'andesite', 'polished_andesite', 'cobblestone', 'gravel', 'stone_bricks')); }
for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const e = Math.max(Math.abs(x), Math.abs(z)); if (e < 2) set(x, 0, z, 'water'); else set(x, 1, z, Math.abs(x) === 2 && Math.abs(z) === 2 ? 'stone_bricks' : 'cobblestone_wall'); }
for (const x of [-2, 2]) for (const z of [-2, 2]) for (const y of [2, 3]) set(x, y, z, 'spruce_fence');
for (let r = 3; r >= 1; r--) for (let i = -r; i <= r; i++) for (const [x, z, f] of [[i, -r, 'south'], [i, r, 'north'], [-r, i, 'east'], [r, i, 'west']]) if (Math.abs(i) < r || z === -r || z === r) set(x, 7 - r, z, `spruce_stairs[facing=${f}]`);
set(0, 6, 0, 'spruce_planks'); set(0, 7, 0, 'spruce_slab'); set(0, 5, 0, 'spruce_fence'); set(0, 4, 0, 'lantern[hanging=true]');
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  for (const [a, b] of [[5, 5], [6, 5], [5, 6], [6, 6]]) { set(a * sx, 1, b * sz, 'grass_block'); set(a * sx, 2, b * sz, mistura(a * sx, 2, b * sz, 'poppy', 'dandelion', 'cornflower', 'oxeye_daisy', 'allium')); }
  for (const [a, b, f] of [[4, 5, sx > 0 ? 'west' : 'east'], [4, 6, sx > 0 ? 'west' : 'east'], [7, 5, sx > 0 ? 'east' : 'west'], [7, 6, sx > 0 ? 'east' : 'west'], [5, 4, sz > 0 ? 'north' : 'south'], [6, 4, sz > 0 ? 'north' : 'south'], [5, 7, sz > 0 ? 'south' : 'north'], [6, 7, sz > 0 ? 'south' : 'north']]) set(a * sx, 1, b * sz, `spruce_trapdoor[facing=${f},open=true]`);
}
for (const s of [-1, 1]) for (const z of [-1, 0, 1]) set(s * 4, 1, z * 1, `spruce_stairs[facing=${s > 0 ? 'west' : 'east'}]`);

/* ---------- casas, na ordem sugerida ---------- */
for (const id of ['fazendeiro', 'clerigo-marloe', 'ferreiro-ferramentas-marloe', 'bibliotecario-marloe', 'moinho-marloe', 'pescador-marloe', 'pastor-marloe', 'acougueiro-marloe', 'ferreiro-armas-marloe', 'armeiro-marloe', 'pedreiro-marloe', 'cartografo-marloe', 'bobo-marloe', 'flecheiro-marloe', 'coureiro-marloe', 'casa-japonesa', 'navio']) {
  const h = houses.find(h => h.id === id), t = h.title; step(t, `${h.text} O passo a passo completo está em "${t}", na galeria.`);
  for (const b of h.blocks) put(b.x, b.y + h.floor, b.z, b.b);
}

/* ---------- campo, pasto e porto ---------- */
const fence = (x1, z1, x2, z2, gate) => { for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) if (x === x1 || x === x2 || z === z1 || z === z2) { set(x, 1, z, x === gate && z === z1 ? 'spruce_fence_gate[facing=south]' : 'spruce_fence'); /* no degrau, cerca dupla para os bichos não pularem */ if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => G(x + i, z + j) > G(x, z))) set(x, 2, z, 'spruce_fence'); } };
step('Plantação e pasto', 'À esquerda, três canteiros com água no meio: trigo, cenoura e batata. À direita, o pasto cercado para ovelhas e vacas. Onde o chão muda de nível, a cerca é dupla. Um espantalho e fardos de feno completam o campo.');
for (const [x1, crop] of [[-44, 'wheat'], [-31, 'carrots'], [-18, 'wheat']]) {
  for (let x = x1; x <= x1 + 10; x++) for (let z = 38; z <= 46; z++) { if (x === x1 || x === x1 + 10 || z === 38 || z === 46) { set(x, 0, z, 'spruce_log[axis=' + (z === 38 || z === 46 ? 'x' : 'z') + ']'); continue; } if (z === 42) set(x, 0, z, 'water'); else { set(x, 0, z, 'farmland'); set(x, 1, z, `${x > x1 + 5 && crop === 'carrots' ? 'potatoes' : crop}`); } }
}
fence(8, 37, 43, 46, 14); for (const [x, y, z] of [[39, 1, 44], [40, 1, 44], [40, 1, 43], [40, 2, 44], [11, 1, 44]]) set(x, y, z, 'hay_block'); for (let x = 22; x <= 25; x++) { set(x, 0, 42, 'water'); }
for (let i = 0; i < 40; i++) { const x = 9 + ((i * 7) % 34), z = 38 + ((i * 5) % 8); if (!has(x, 1, z) && !has(x, 0, z)) set(x, 1, z, 'short_grass'); }
set(-32, 1, 42, 'spruce_fence'); set(-32, 2, 42, 'hay_block'); set(-32, 3, 42, 'carved_pumpkin[facing=south]'); set(-33, 2, 42, 'spruce_fence'); set(-31, 2, 42, 'spruce_fence');
step('Porto', 'Um píer de abeto no fim da rua do rio, com barris, uma lanterna em cada ponta e degraus para os barcos.');
for (let x = -58; x <= -50; x++) for (let z = 0; z <= 2; z++) if (!taken.has(col(x, z))) set(x, 1, z, 'spruce_slab');
for (const x of [-58, -54]) for (const z of [-1, 3]) if (!taken.has(col(x, z))) { set(x, 0, z, 'spruce_log'); set(x, 1, z, 'spruce_log'); set(x, 2, z, 'spruce_fence'); set(x, 3, z, 'lantern'); }
for (const [x, y, z] of [[-51, 2, 2], [-52, 2, 2], [-51, 3, 2]]) set(x, y, z, 'barrel');

/* ---------- feira, entrada, postes ---------- */
step('Barracas da feira', 'Quatro barracas na beira da praça, cada uma com uma cor de lã. Use barris e fardos como balcão.');
for (const [cx, cz, color, goods] of [[-9, 4, 'red', 'pumpkin'], [9, 4, 'yellow', 'hay_block'], [-9, -4, 'cyan', 'barrel'], [9, -4, 'green', 'melon']]) {
  for (const x of [cx - 1, cx + 1]) for (const z of [cz - 1, cz + 1]) for (const y of [1, 2]) set(x, y, z, 'spruce_fence');
  for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) set(x, 3, z, (x - cx) % 2 ? `${color}_wool` : 'white_wool');
  const inner = cx < 0 ? 1 : -1; set(cx + inner, 1, cz, 'barrel'); set(cx - inner, 1, cz, goods);
}
step('Portal de entrada', 'Dois pilares de pedra com uma viga de abeto e lanternas penduradas, no começo da avenida. Combina com a base de pedra que você já tem ali.');
for (const s of [-4, 4]) { for (let y = 1; y <= 5; y++) set(s, y, 44, y === 1 ? 'mossy_cobblestone' : y < 4 ? 'stone_bricks' : 'spruce_log'); set(s, 1, 45, 'stone_brick_stairs[facing=north]'); set(s, 1, 43, 'stone_brick_stairs[facing=south]'); }
for (let x = -5; x <= 5; x++) { set(x, 6, 44, 'spruce_log[axis=x]'); set(x, 7, 44, 'spruce_slab'); if (Math.abs(x) < 6) for (const [z, f] of [[43, 'south'], [45, 'north']]) set(x, 6, z, `spruce_stairs[facing=${f}]`); }
for (const x of [-2, 2]) set(x, 5, 44, 'lantern[hanging=true]');

const free = (x, z, r = 0) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const k = col(x + i, z + j); if (taken.has(k) || road.has(k) || plaza(x + i, z + j) || has(x + i, 0, z + j) || has(x + i, 1, z + j)) return false; } return true; };
/* anda pela rua e oferece um lugar de cada lado: f(x, z, para onde fica a rua, número da parada) */
const roadside = (kinds, gap, off, start, f) => { for (const [kind, r, pts] of lines) if (kinds.includes(kind)) { let run = start, n = 0; for (let i = 1; i < pts.length; i++) { const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1], len = Math.hypot(dx, dz) || 1; run += len; if (run < gap) continue; run = 0; n++; for (const side of n % 2 ? [1, -1] : [-1, 1]) for (const extra of [0, 1]) { const x = Math.round(pts[i][0] - (dz / len) * side * (r + off + extra)), z = Math.round(pts[i][1] + (dx / len) * side * (r + off + extra)); if (!free(x, z)) continue; const to = Math.abs(dx) > Math.abs(dz) ? [0, Math.sign(pts[i][1] - z)] : [Math.sign(pts[i][0] - x), 0]; if (f(x, z, to, n, kind) !== false) break; } } } };
step('Postes de luz', 'Na avenida e nas ruas da praça, postes com pé de pedra. Nos caminhos e trilhas, postes de abeto com um braço e a lanterna pendurada sobre a rua. Um a cada 8 ou 9 blocos, alternando os lados.');
const lamps = [], dark = (x, z) => !lamps.some(([a, b]) => Math.hypot(a - x, b - z) < 8.5);
const clear = (x, z, to, h) => { for (let y = 1; y <= h; y++) if (map.has(key(x + to[0], G(x, z) + y, z + to[1])) && y > 2) return false; return true; };
roadside(['avenida', 'rua', 'caminho', 'trilha'], 4, 0.9, 1, (x, z, to, n, kind) => {
  if (!dark(x, z) || !clear(x, z, to, 5)) return false; lamps.push([x, z]);
  if (kind === 'avenida' || kind === 'rua') { set(x, 1, z, 'cobblestone_wall'); set(x, 2, z, 'spruce_fence'); set(x, 3, z, 'spruce_fence'); set(x, 4, z, 'lantern'); return; }
  const o = G(x, z); for (let y = 1; y <= 4; y++) put(x, o + y, z, y === 1 ? 'spruce_log' : 'spruce_fence'); put(x, o + 5, z, 'spruce_slab'); put(x + to[0], o + 4, z + to[1], 'spruce_fence'); put(x + to[0], o + 3, z + to[1], 'lantern[hanging=true]'); put(x - to[0], o + 4, z - to[1], `spruce_trapdoor[facing=${to[0] ? (to[0] > 0 ? 'west' : 'east') : to[1] > 0 ? 'north' : 'south'},open=true]`);
});
step('Beira das ruas', 'O segredo do caminho natural está aqui. Faça grupinhos na borda, nunca em fila: duas ou três folhas, uma pedra com musgo do lado, um pedaço de cerca e uma samambaia. Deixe vãos vazios entre um grupo e outro. Na trilha, ponha alçapões de abeto deitados no barro, como tábuas para não atolar.');
const put1 = (x, z, b) => { if (free(x, z)) set(x, 1, z, b); }, LEAF = ['oak_leaves', 'azalea_leaves', 'oak_leaves', 'spruce_leaves'], ROCK = ['mossy_cobblestone', 'cobblestone', 'andesite', 'stone'], corner = (x, z) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => [x + i, z + j]).filter(([a, b]) => free(a, b) && G(a, b) === G(x, z));
let groups = 0;
roadside(['avenida', 'rua', 'caminho', 'trilha'], 2.2, 0.7, 0, (x, z, to, n, kind) => {
  const pick = mistura(x, 11, z, 0, 1, 2, 3, 4, 5, 6, 7), around = corner(x, z); if (pick === 7) return; groups++;
  if (pick <= 2) { set(x, 1, z, mistura(x, 1, z, ...LEAF)); if (pick === 0 && kind !== 'caminho') set(x, 2, z, mistura(x, 2, z, ...LEAF)); around.slice(0, 2).forEach(([a, b], i) => put1(a, b, i ? mistura(a, 1, b, 'fern', 'short_grass', 'azure_bluet') : pick === 1 ? mistura(a, 1, b, ...ROCK) : mistura(a, 1, b, ...LEAF))); }
  else if (pick === 3) { set(x, 1, z, mistura(x, 1, z, ...ROCK)); if (around[0]) put1(...around[0], mistura(x, 5, z, 'cobblestone_slab', 'stone_brick_slab', 'andesite_slab')); if (around[1]) put1(...around[1], 'fern'); }
  else if (pick === 4) { const along = to[0] ? [0, 1] : [1, 0]; for (const i of [-1, 0, 1]) if (i === 0 || free(x + along[0] * i, z + along[1] * i)) set(x + along[0] * i, 1, z + along[1] * i, 'spruce_fence'); }
  else if (pick === 5) { set(x, 1, z, kind === 'caminho' ? 'hay_block' : kind === 'trilha' ? 'spruce_log[axis=' + (to[0] ? 'z' : 'x') + ']' : mistura(x, 12, z, 'barrel', 'mossy_cobblestone', 'azalea_leaves')); if (around[0]) put1(...around[0], kind === 'trilha' ? 'brown_mushroom' : 'fern'); }
  else { set(x, 1, z, mistura(x, 1, z, 'fern', 'short_grass', 'oxeye_daisy', 'cornflower', 'poppy')); if (around[0]) put1(...around[0], mistura(x, 2, z, 'short_grass', 'fern', 'dandelion')); }
});
/* tábuas no barro */
for (const [kind, , pts] of lines) if (kind === 'trilha') for (let i = 9; i < pts.length - 6; i += 11) for (const s of [0, 1]) { const x = Math.round(pts[i + s * 2][0]), z = Math.round(pts[i + s * 2][1]), k = col(x, z); if (road.get(k) === 'trilha' && !has(x, 1, z) && !wet(x, z)) set(x, 1, z, `spruce_trapdoor[facing=${s ? 'north' : 'east'}]`); }
/* bancos de tronco e uma fogueira onde a trilha faz curva */
for (const [x, z] of [[-14, -28], [5, -31]]) if (free(x, z, 2)) { set(x, 1, z, 'campfire'); for (const [i, j, a] of [[2, 0, 'z'], [-2, 0, 'z'], [0, 2, 'x']]) set(x + i, 1, z + j, `spruce_log[axis=${a}]`); }

/* ---------- jardins e árvores ---------- */
step('Jardins', 'Flores, capim e cercas vivas nos espaços entre as casas. Plante mais perto das casas e do riacho.');
for (let i = 0; i < 420; i++) { const a = Math.sin(i * 91.7) * 1e4, b = Math.sin(i * 37.3) * 1e4, x = Math.round((a - Math.floor(a)) * 100 - 49), z = Math.round((b - Math.floor(b)) * 92 - 45); if (free(x, z)) set(x, 1, z, mistura(x, 5, z, 'short_grass', 'short_grass', 'fern', 'short_grass', 'poppy', 'dandelion', 'oxeye_daisy', 'fern')); }
for (const [x, z] of [[-20, -30], [2, -31], [24, -42], [48, -6], [27, 14], [-33, 6], [-15, -13], [46, 18], [12, 40], [-47, -27]]) if (free(x, z, 1)) { for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) set(x + i, 1, z + j, mistura(x + i, 1, z + j, 'mossy_cobblestone', 'cobblestone', 'andesite')); put(x, G(x, z) + 2, z, 'cobblestone_slab'); }
step('Árvores', 'Não corte tudo: deixe abetos em volta da vila e plante alguns carvalhos entre as casas. O morro do fundo continua como mata.');
const open = (x, y, z) => { const b = map.get(key(x, y, z)); return y > G(x, z) && (!b || /short_grass|fern|poppy|daisy|dandelion/.test(b.b)); }, trees = [];
const spot = (x, z, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const k = col(x + i, z + j); if (taken.has(k) || Math.abs(i) + Math.abs(j) <= 2 && (road.has(k) || plaza(x + i, z + j) || has(x + i, 0, z + j) || !open(x + i, G(x + i, z + j) + 1, z + j))) return false; } return !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 5); };
const leaf = (x, y, z, b) => { if (open(x, y, z) && !taken.has(col(x, z)) && x < 53 && z > -49) put(x, y, z, b); };
const spruce = (x, z, h) => { trees.push([x, z, 's']); const o = G(x, z); for (let y = 3; y <= h + 1; y++) { const r = y > h ? 0 : y === h ? 1 : Math.max(1, Math.min(3, Math.round((h - y) / 2.6 + (y % 2 ? 0.8 : -0.4)))); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) <= r + (r > 2 ? 1 : 0)) leaf(x + i, y + o, z + j, 'spruce_leaves'); } for (let y = 1; y < h; y++) set(x, y, z, 'spruce_log'); };
const oak = (x, z, h) => { trees.push([x, z, 'c']); copa((a, b, c, f) => leaf(a, b, c, f), x, h + 1 + G(x, z), z, 2, 2, 2, 'oak_leaves', open); for (let y = 1; y <= h; y++) set(x, y, z, 'oak_log'); };
for (const [x, z] of [[-6, 38], [6, 38], [-6, 14], [6, 14], [-34, 9], [-30, 13], [29, 10], [29, -10], [-12, -9], [12, -12], [-12, 11], [12, 11], [25, 24], [48, 25], [-31, -8], [47, 40]]) if (spot(x, z, 1)) oak(x, z, 4 + ((x * x + z) % 2));
for (let i = 0; i < 900; i++) { const a = Math.sin(i * 12.99 + 4) * 43758.5, b = Math.sin(i * 78.23 + 9) * 24634.6, x = Math.round((a - Math.floor(a)) * 100 - 48), z = Math.round((b - Math.floor(b)) * 94 - 47); if ((z < -24 || Math.abs(x) > 47 || (z < -18 && Math.abs(x) > 38)) && x > shore(z) + 3 && spot(x, z, 2)) spruce(x, z, 8 + (i % 4)); }

/* ---------- salvar ---------- */
const pal = [], at = new Map(), out = [];
for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
const n = out.length / 5; if (n > MAX_BLOCKS) throw new Error(`Passou do limite de blocos: ${n}`);
writeFileSync(new URL('../src/gallery/vila.json', import.meta.url), JSON.stringify({ ordem: 21, id: 'vila', title: 'Vila completa', summary: 'Esboço de uma vila com 16 casas, navio, praça, feira, plantação, porto e ruas. Cada etapa é uma casa ou um pedaço da vila.', steps, pal, b: out }));
console.log('vila', n, 'blocos', steps.length, 'etapas', trees.length, 'árvores', lamps.length, 'postes', ramps, 'lajes na subida,', groups, 'grupos na beira,', bridges.length, 'blocos de ponte; nível mais alto', Math.max(...level.values()));
for (const [k] of road) { const [x, z] = k.split(',').map(Number); for (const [i, j] of [[1, 0], [0, 1]]) if (walk(x + i, z + j) && Math.abs(G(x, z) - G(x + i, z + j)) > 1) console.log('degrau alto na rua', x, z, G(x, z), G(x + i, z + j)); }
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ houses: houses.map(({ blocks, ...h }) => h), road: [...road], stream: [...stream], level: [...level], trees, lamps, shore: Array.from({ length: 97 }, (_, i) => shore(i - 48)) }));

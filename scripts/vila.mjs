/* Vila com as construções da galeria. A parte de baixo do mapa (z maior) é de onde a foto do terreno foi tirada.
   Rode com: node scripts/vila.mjs [arquivo do mapa.json]. As casas são lidas da galeria, então mudou uma casa, rode de novo. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { copa, mistura } from './modelo.mjs';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { GALLERY } = await server.ssrLoadModule('/src/gallery/index.ts'); await server.close();

const map = new Map(), steps = [], houses = [], key = (x, y, z) => `${x},${y},${z}`, col = (x, z) => `${x},${z}`;
const step = (title, text) => steps.push({ title, text });
const set = (x, y, z, b) => map.set(key(x, y, z), { x, y, z, b, s: steps.length - 1 });
const has = (x, y, z) => map.has(key(x, y, z));
const fill = (x1, y1, z1, x2, y2, z2, b) => { for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) set(x, y, z, typeof b === 'function' ? b(x, y, z) : b); };

/* ---------- casas: [id, nome no mapa, canto x, canto z, voltas (0 frente para baixo, 1 esquerda, 2 cima, 3 direita), bairro, texto] ---------- */
const PLACES = [
  ['clerigo-marloe', 'Clérigo', -7, -27, 0, 'praca', 'No fim da avenida, de frente para a praça. A torre pontuda aparece desde a entrada da vila.'],
  ['bibliotecario-marloe', 'Bibliotecário', -28, -16, 0, 'praca', 'Na rua do rio, colada na praça. É a casa mais alta, então equilibra a torre do clérigo.'],
  ['cartografo-marloe', 'Cartógrafo', -41, -18, 0, 'praca', 'Na rua do rio, entre a biblioteca e o porto.'],
  ['bobo-marloe', 'Bobo', -27, 5, 2, 'praca', 'Do outro lado da rua, de frente para a biblioteca.'],
  ['ferreiro-armas-marloe', 'Ferreiro de armas', 15, -14, 0, 'oficio', 'Primeira casa da rua das oficinas. A chaminé alta marca o bairro.'],
  ['armeiro-marloe', 'Armeiro', 15, 5, 2, 'oficio', 'Em frente ao ferreiro de armas, com a forja virada para a rua.'],
  ['ferreiro-ferramentas-marloe', 'Ferreiro de ferramentas', 32, -16, 0, 'oficio', 'Mais adiante na rua das oficinas.'],
  ['pedreiro-marloe', 'Pedreiro', 32, 5, 2, 'oficio', 'No fim da rua, perto da encosta de terra: ali fica a pedreira.'],
  ['fazendeiro', 'Fazendeiro', -29, 16, 0, 'campo', 'No caminho do campo, com a plantação logo em frente.'],
  ['moinho-marloe', 'Moinho', -46, 19, 0, 'campo', 'Na ponta do campo, com as pás viradas para o trigo.'],
  ['pastor-marloe', 'Pastor', 9, 16, 0, 'campo', 'Do lado direito da avenida, em frente ao pasto.'],
  ['acougueiro-marloe', 'Açougueiro', 28, 19, 0, 'campo', 'Ao lado do pastor, também de frente para o pasto.'],
  ['pescador-marloe', 'Pescador', -50, 5, 2, 'porto', 'Na beira da água, ao lado do porto.'],
  ['navio', 'Navio', -64, -48, 1, 'porto', 'Ancorado no rio. É o maior de todos: deixe para o final ou troque por barcos.'],
  ['casa-japonesa', 'Pousada (casa japonesa)', -34, -41, 0, 'mata', 'Na trilha da mata, mais afastada. Funciona bem como pousada.'],
  ['flecheiro-marloe', 'Flecheiro', 14, -37, 0, 'mata', 'Na trilha da mata, com o campo de tiro longe das outras casas.'],
  ['coureiro-marloe', 'Coureiro', 35, -37, 0, 'mata', 'No fim da trilha, perto dos bichos da mata.'],
];
const DIR = { south: 'west', west: 'north', north: 'east', east: 'south' };
const turnState = b => b.replace(/facing=(\w+)/, (_, d) => `facing=${DIR[d]}`).replace(/axis=([xz])/, (_, a) => `axis=${a === 'x' ? 'z' : 'x'}`);
const taken = new Map();
for (const [id, name, x0, z0, turns, area, text] of PLACES) {
  const g = GALLERY.find(p => p.id === id); if (!g) throw new Error(`Falta a construção ${id}`);
  let blocks = g.blocks.map(({ x, y, z, b }) => ({ x, y, z, b }));
  for (let i = 0; i < turns; i++) blocks = blocks.map(({ x, y, z, b }) => ({ x: -z, y, z: x, b: turnState(b) }));
  const mx = Math.min(...blocks.map(b => b.x)), mz = Math.min(...blocks.map(b => b.z)); blocks = blocks.map(b => ({ ...b, x: b.x - mx + x0, z: b.z - mz + z0 }));
  const x1 = Math.max(...blocks.map(b => b.x)), z1 = Math.max(...blocks.map(b => b.z)), front = [[0, 1], [-1, 0], [0, -1], [1, 0]][turns];
  const ahead = b => b.x * front[0] + b.z * front[1], door = blocks.filter(b => /_door/.test(b.b) && !b.b.includes('upper')).sort((a, b) => ahead(b) - ahead(a))[0];
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const o = taken.get(col(x, z)); if (o) throw new Error(`${name} encosta em ${o}`); taken.set(col(x, z), name); }
  houses.push({ id, name, title: g.title, blocks, x0, z0, x1, z1, front, door, area, text, count: g.blocks.length });
}

/* ---------- traçado das ruas ---------- */
const road = new Map(), near = (x, z, [[ax, az], [bx, bz]]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - t * dx, z - az - t * dz); };
const ROADS = [
  ['avenida', 2.4, [[0, 47], [0, 34], [1, 24], [0, 10]]],
  ['rua', 1.9, [[-50, 1], [-30, 0], [-8, 0]]], ['rua', 1.9, [[8, 0], [30, 0], [49, 1]]],
  ['caminho', 1.5, [[-1, 33], [-20, 33], [-46, 33]]], ['caminho', 1.5, [[1, 33], [22, 33], [45, 33]]],
  ['trilha', 1.3, [[-7, -7], [-10, -15], [-13, -21], [-36, -21], [-45, -19], [-46, 0]]], ['trilha', 1.3, [[7, -7], [10, -15], [13, -21], [38, -21], [46, -17], [47, 0]]],
];
for (const [kind, r, pts] of ROADS) for (let i = 1; i < pts.length; i++) for (let x = -52; x <= 52; x++) for (let z = -46; z <= 48; z++) { const d = near(x, z, [pts[i - 1], pts[i]]); if (d <= r && !taken.has(col(x, z)) && !road.has(col(x, z))) road.set(col(x, z), kind); }
const R = 11, plaza = (x, z) => Math.hypot(x, z) <= R + 0.3;
/* da porta até a rua */
for (const h of houses) if (h.door && h.id !== 'navio') { let { x, z } = h.door; for (let i = 0; i < 16; i++) { x += h.front[0]; z += h.front[1]; if (road.has(col(x, z)) || plaza(x, z)) break; if (!taken.has(col(x, z))) road.set(col(x, z), 'entrada'); } }

/* ---------- 1. marcação e rio ---------- */
step('Limpar e marcar o terreno', 'Corte as árvores da clareira e guarde a madeira. Marque os cantos das casas com lã, contando a partir do centro da praça. Onde o chão tiver degrau de 1 bloco, acerte só embaixo de cada casa e faça as ruas subirem com lajes. A água do desenho é o rio que já existe à esquerda.');
const shore = z => -52 + Math.round(Math.sin(z / 7) * 1 + Math.sin(z / 3.1) * 0.6);
for (let z = -48; z <= 48; z++) for (let x = -64; x <= shore(z); x++) if (taken.get(col(x, z)) !== 'Pescador') { set(x, 0, z, 'water'); set(x, -1, z, 'sand'); }
for (let z = -48; z <= 48; z++) for (let x = shore(z) + 1; x <= shore(z) + 2; x++) if (!taken.has(col(x, z)) && !road.has(col(x, z))) set(x, 0, z, mistura(x, 1, z, 'sand', 'sand', 'gravel', 'grass_block'));

/* ---------- 2. ruas ---------- */
step('Ruas e caminhos', 'Avenida com 5 blocos de largura, da entrada até a praça. As duas ruas da praça têm 4, os caminhos do campo têm 3 e as trilhas da mata são mais estreitas. Misture os blocos, para a rua parecer usada.');
const MIX = { avenida: ['gravel', 'cobblestone', 'andesite', 'gravel', 'stone_bricks', 'dirt_path'], rua: ['dirt_path', 'gravel', 'cobblestone', 'dirt_path', 'andesite'], caminho: ['dirt_path', 'dirt_path', 'coarse_dirt', 'dirt_path', 'gravel'], trilha: ['dirt_path', 'coarse_dirt', 'podzol', 'dirt_path'], entrada: ['cobblestone', 'gravel', 'dirt_path'] };
for (const [k, kind] of road) { const [x, z] = k.split(',').map(Number); if (!plaza(x, z) && !(has(x, 0, z) && map.get(key(x, 0, z)).b === 'water')) set(x, 0, z, mistura(x, 3, z, ...MIX[kind])); }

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
  for (const b of h.blocks) set(b.x, b.y, b.z, b.b);
}

/* ---------- campo, pasto e porto ---------- */
const fence = (x1, z1, x2, z2, gate) => { for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) if (x === x1 || x === x2 || z === z1 || z === z2) set(x, 1, z, x === gate && z === z1 ? 'spruce_fence_gate[facing=south]' : 'spruce_fence'); };
step('Plantação e pasto', 'À esquerda, três canteiros com água no meio: trigo, cenoura e batata. À direita, o pasto cercado para ovelhas e vacas. Um espantalho e fardos de feno completam o campo.');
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
step('Postes de luz', 'Um poste a cada 8 ou 9 blocos, na beira das ruas. A luz também impede que monstros nasçam dentro da vila.');
const lamps = [], lamp = (x, z) => { if (!free(x, z) || lamps.some(([a, b]) => Math.hypot(a - x, b - z) < 7)) return; lamps.push([x, z]); set(x, 1, z, 'cobblestone_wall'); set(x, 2, z, 'spruce_fence'); set(x, 3, z, 'spruce_fence'); set(x, 4, z, 'lantern'); };
for (let z = 41; z > 12; z -= 9) for (const x of [-4, 4]) lamp(x, z);
for (let x = 13; x < 50; x += 8) for (const s of [-1, 1]) for (const z of [-3, 3]) lamp(s * x, z);
for (let x = 9; x < 46; x += 9) for (const s of [-1, 1]) lamp(s * x, 35);
for (const s of [-1, 1]) for (const [x, z] of [[8, -13], [12, -18], [21, -19], [30, -19], [39, -23], [44, -14], [44, -7]]) lamp(s * x, z);

/* ---------- jardins e árvores ---------- */
step('Jardins', 'Flores, capim e cercas vivas nos espaços entre as casas. Na avenida, dois jardins com árvores pequenas fazem o corredor até a praça.');
for (const s of [-1, 1]) for (let z = 14; z <= 29; z++) if (free(s * 4, z)) set(s * 4, 1, z, z % 4 === 1 ? 'azure_bluet' : mistura(s * 4, 1, z, 'oak_leaves', 'azalea_leaves', 'oak_leaves'));
for (let i = 0; i < 420; i++) { const a = Math.sin(i * 91.7) * 1e4, b = Math.sin(i * 37.3) * 1e4, x = Math.round((a - Math.floor(a)) * 100 - 49), z = Math.round((b - Math.floor(b)) * 92 - 45); if (free(x, z)) set(x, 1, z, mistura(x, 5, z, 'short_grass', 'short_grass', 'fern', 'short_grass', 'poppy', 'dandelion', 'oxeye_daisy', 'fern')); }
step('Árvores', 'Não corte tudo: deixe abetos em volta da vila e plante alguns carvalhos entre as casas. O morro do fundo continua como mata.');
const open = (x, y, z) => !has(x, y, z) || /short_grass|fern|poppy|daisy|dandelion/.test(map.get(key(x, y, z)).b), trees = [];
const spot = (x, z, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const k = col(x + i, z + j); if (taken.has(k) || Math.abs(i) + Math.abs(j) <= 2 && (road.has(k) || plaza(x + i, z + j) || has(x + i, 0, z + j) || !open(x + i, 1, z + j))) return false; } return !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 5); };
const leaf = (x, y, z, b) => { if (open(x, y, z) && !taken.has(col(x, z)) && x < 53 && z > -49) set(x, y, z, b); };
const spruce = (x, z, h) => { trees.push([x, z, 's']); for (let y = 3; y <= h + 1; y++) { const r = y > h ? 0 : y === h ? 1 : Math.max(1, Math.min(3, Math.round((h - y) / 2.6 + (y % 2 ? 0.8 : -0.4)))); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) <= r + (r > 2 ? 1 : 0)) leaf(x + i, y, z + j, 'spruce_leaves'); } for (let y = 1; y < h; y++) set(x, y, z, 'spruce_log'); };
const oak = (x, z, h) => { trees.push([x, z, 'c']); copa((a, b, c, f) => leaf(a, b, c, f), x, h + 1, z, 2, 2, 2, 'oak_leaves', open); for (let y = 1; y <= h; y++) set(x, y, z, 'oak_log'); };
for (const [x, z] of [[-6, 38], [6, 38], [-6, 14], [6, 14], [-34, 9], [-30, 13], [29, 10], [29, -10], [-12, -9], [12, -12], [-12, 11], [12, 11], [25, 24], [48, 25], [-31, -8], [47, 40]]) if (spot(x, z, 1)) oak(x, z, 4 + ((x * x + z) % 2));
for (let i = 0; i < 900; i++) { const a = Math.sin(i * 12.99 + 4) * 43758.5, b = Math.sin(i * 78.23 + 9) * 24634.6, x = Math.round((a - Math.floor(a)) * 100 - 48), z = Math.round((b - Math.floor(b)) * 94 - 47); if ((z < -24 || Math.abs(x) > 47 || (z < -18 && Math.abs(x) > 38)) && x > shore(z) + 3 && spot(x, z, 2)) spruce(x, z, 8 + (i % 4)); }

/* ---------- salvar ---------- */
const pal = [], at = new Map(), out = [];
for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
const n = out.length / 5; if (n > 30000) throw new Error(`Passou do limite de blocos: ${n}`);
writeFileSync(new URL('../src/gallery/vila.json', import.meta.url), JSON.stringify({ ordem: 21, id: 'vila', title: 'Vila completa', summary: 'Esboço de uma vila com 16 casas, navio, praça, feira, plantação, porto e ruas. Cada etapa é uma casa ou um pedaço da vila.', steps, pal, b: out }));
console.log('vila', n, 'blocos', steps.length, 'etapas', trees.length, 'árvores', lamps.length, 'postes');
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ houses: houses.map(({ blocks, ...h }) => h), road: [...road], trees, lamps, shore: Array.from({ length: 97 }, (_, i) => shore(i - 48)) }));

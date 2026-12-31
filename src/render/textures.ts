import { COLORS, MATS, WOODS, type Pattern } from '../core/blocks';

type Ctx = CanvasRenderingContext2D;
type Pen = (x: number, y: number, c: string, w?: number, h?: number) => void;
const canvas = (f: (p: Pen, g: Ctx) => void) => { const c = document.createElement('canvas'); c.width = c.height = 16; /* o visualizador lê os pixels de volta: na memória comum isso é imediato, na placa de vídeo trava */ const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingEnabled = false; f((x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, g); return c; };
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** clareia (>1) ou escurece (<1) */
const tone = (c: string, k: number) => `rgb(${hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)))).join()})`;
const seeded = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return () => (h = (h * 16807 + 11) % 2147483647) / 2147483647; };

/** ruído macio que emenda nas bordas: nx por ny manchas no bloco */
function lumps(R: () => number, nx: number, ny: number) {
  const v = Array.from({ length: nx * ny }, R), at = (i: number, j: number) => v[(j % ny) * nx + (i % nx)];
  return (x: number, y: number) => { const a = (x * nx) / 16, b = (y * ny) / 16, i = a | 0, j = b | 0, s = a - i, t = b - j; return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t; };
}
/** grão em poucos tons, como desenho de pixel: [força, manchas na largura, manchas na altura, quanto é ponto solto] */
type Grain = [number, number, number, number];
const GRAIN: Record<string, Grain> = {
  dirt: [0.24, 8, 8, 0.55], coarse_dirt: [0.3, 8, 8, 0.5], rooted_dirt: [0.26, 8, 8, 0.5], podzol: [0.24, 8, 8, 0.6], gravel: [0.3, 7, 7, 0.35], grass_block_top: [0.17, 8, 8, 0.9], moss_block: [0.2, 5, 5, 0.5],
  dirt_path_top: [0.17, 7, 7, 0.5], dirt_path_side: [0.24, 8, 8, 0.55], sand: [0.08, 5, 8, 0.6], red_sand: [0.1, 5, 8, 0.6], stone: [0.13, 3, 8, 0.25], andesite: [0.18, 7, 7, 0.45], diorite: [0.22, 7, 7, 0.45], granite: [0.2, 7, 7, 0.45], tuff: [0.18, 5, 8, 0.4],
};
const grain = (p: Pen, c: string, R: () => number, [k, nx, ny, loose]: Grain) => { const l = lumps(R, nx, ny); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tone(c, 1 + k * (Math.round((l(x, y) * (1 - loose) + R() * loose - 0.5) * 6) / 3))); };
/** desenho por linhas: cada letra é uma cor da paleta, ponto é vazio */
const sprite = (p: Pen, rows: string, pal: Record<string, string>, ox = 0, oy = 0) => rows.split('/').forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) p(ox + x, oy + y, pal[k]); }));

type Kind = Pattern | 'veio';
function pattern(kind: Kind, c: string, p: Pen, g: Ctx, R: () => number, fine: Grain = [0.15, 6, 6, 0.5]) {
  const noise = (a = 0.08) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tone(c, 1 + (R() - 0.5) * 2 * a)); };
  const dark = tone(c, 0.68), light = tone(c, 1.16);
  if (kind === 'planks') for (let r = 0; r < 4; r++) {
    const base = 0.97 + R() * 0.07, joint = [11, 3, 14, 6][r];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 16;) { const w = 2 + ((R() * 6) | 0), k = base * [0.9, 0.96, 1, 1, 1.05][(R() * 5) | 0]; for (let i = 0; i < w && x < 16; i++, x++) p(x, r * 4 + y, tone(c, k)); }
    for (let x = 0; x < 16; x++) p(x, r * 4 + 3, tone(c, 0.72 + R() * 0.08));
    p(joint, r * 4, tone(c, 0.8), 1, 3);
  }
  else if (kind === 'veio') for (let x = 0; x < 16; x++) { const base = 0.94 + R() * 0.12; for (let y = 0; y < 16;) { const h = 3 + ((R() * 8) | 0), k = base * [0.95, 1, 1, 1.04][(R() * 4) | 0]; for (let i = 0; i < h && y < 16; i++, y++) p(x, y, tone(c, k)); } }
  else if (kind === 'log') { for (let x = 0; x < 16; x++) { const ridge = [1.08, 1, 0.92, 0.78][x % 4]; for (let y = 0; y < 16;) { const h = 2 + ((R() * 5) | 0), k = ridge * (0.92 + R() * 0.2); for (let i = 0; i < h && y < 16; i++, y++) p(x, y, tone(c, k)); } } for (let i = 0; i < 5; i++) p(((R() * 4) | 0) * 4 + 1, (R() * 14) | 0, tone(c, 0.7), 2); }
  else if (kind === 'cobble') {
    /* pedras irregulares: cada ponto pertence ao centro mais próximo, e a divisa vira rejunte */
    const mid = Array.from({ length: 9 }, (_, i) => [(i % 3) * 5.33 + ((i / 3) | 0) * 1.8 + R() * 2, ((i / 3) | 0) * 5.33 + R() * 2, 0.9 + R() * 0.22]), far = (a: number, b: number) => { const d = Math.abs(a - b) % 16; return Math.min(d, 16 - d); };
    const who = (x: number, y: number) => { const o = mid.map(([a, b], i) => [Math.hypot(far(x, a), far(y, b) * 1.1), i]).sort((a, b) => a[0] - b[0]); return [o[0][1], o[1][0] - o[0][0]]; };
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const [i, gap] = who(x, y), up = who(x, (y + 15) % 16), down = who(x, (y + 1) % 16); p(x, y, tone(c, gap < 0.75 ? 0.62 + R() * 0.08 : mid[i][2] * (up[1] < 0.75 ? 1.14 : down[1] < 0.75 ? 0.86 : 1) * (0.96 + R() * 0.08))); }
  }
  else if (kind === 'bricks') { grain(p, c, R, [0.09, 4, 6, 0.45]); for (const y of [0, 8]) { p(0, y, tone(c, 1.13), 16); p(0, y + 6, tone(c, 0.88), 16); p(0, y + 7, tone(c, 0.68), 16); } p(7, 0, tone(c, 0.7), 1, 7); p(8, 1, tone(c, 1.1), 1, 5); p(15, 8, tone(c, 0.7), 1, 7); p(0, 9, tone(c, 1.1), 1, 5); }
  else if (kind === 'tiles') for (let r = 0; r < 4; r++) for (const x0 of r % 2 ? [4, 12] : [0, 8]) { const k = 0.9 + R() * 0.2; for (let i = 0; i < 8; i++) for (let y = 0; y < 4; y++) p((x0 + i) % 16, r * 4 + y, tone(c, y === 3 || i === 7 ? 1.24 : k * (y === 2 ? 0.88 : 1) * (0.95 + R() * 0.1))); }
  else if (kind === 'polished') { noise(0.03); p(0, 0, light, 16, 1); p(0, 0, light, 1, 16); p(0, 15, dark, 16, 1); p(15, 0, dark, 1, 16); }
  else if (kind === 'wool') { noise(0.05); for (let i = 0; i < 16; i += 4) for (let j = 0; j < 16; j += 4) p((i + (j % 8 ? 2 : 0)) % 16, j, tone(c, 0.965), 2, 1); }
  else if (kind === 'leaves') { g.clearRect(0, 0, 16, 16); for (let i = 0; i < 210; i++) p((R() * 16) | 0, (R() * 16) | 0, tone(c, 0.75 + R() * 0.45), R() < 0.4 ? 2 : 1); }
  else if (kind === 'glass') { p(0, 0, `rgba(${hex(c).join()},.3)`, 16, 16); p(0, 0, light, 16, 1); p(0, 15, tone(c, 0.85), 16, 1); p(0, 0, light, 1, 16); p(15, 0, tone(c, 0.85), 1, 16); for (let i = 0; i < 4; i++) p(3 + i, 6 - i, '#fff'); }
  else if (kind === 'smooth') noise(0.025); else grain(p, c, R, fine);
}
const LEAF: Record<string, string> = { spruce: '#4d7a4f', birch: '#6d9a45', cherry: '#e8a9c6', dark_oak: '#3f7a2a', mangrove: '#5c8f2f', pale_oak: '#8c948a', azalea: '#5e7a2c', flowering_azalea: '#7d9436' };
const FLOWER: Record<string, string> = { dandelion: '#f3c81f', poppy: '#d3271c', blue_orchid: '#2fa6d8', allium: '#b878d8', azure_bluet: '#e8ecf0', cornflower: '#466aeb', lily_of_the_valley: '#f4f4f4', oxeye_daisy: '#eeeeee', red_tulip: '#c0301c', orange_tulip: '#dd7722', white_tulip: '#e2e2e2', pink_tulip: '#e3b3e0' };
/* flores: desenho, x e y do canto. a cor da flor é "a", clara "b", escura "c" */
const BLOOM: Record<string, [string, number, number]> = {
  dandelion: ['.bab./babab/ababa/cabac/.cac.', 5, 5], poppy: ['.aba.a./aabaaaa/abaddac/aaaddac/.caaac./..ccc..', 4, 4], tulip: ['a.b.a/abbaa/abaac/abaac/.aac.', 5, 4],
  cornflower: ['b.a.b/.aba./aacaa/.aca./a.c.a', 5, 4], blue_orchid: ['.b...b./bab.bab/.a.b.a./.hbab../..ha.b./.bahbab/..a..a.', 4, 1], allium: ['..bab../.babab./babacab/abacaba/bacabac/.cacac./..cac..', 4, 1],
  azure_bluet: ['.b...../bob..b./.b..bob/...b.b./.bbob../bob.b../.b.....', 4, 4], lily_of_the_valley: ['..hh.../.h..h../bb..bb./bb.h.bb/..bb.../..bb...', 4, 4], oxeye_daisy: ['.b.b.b./..bbb../bboooab/.boooa./abooobb/..bba../.b.a.b.', 4, 3],
};
const FACE: Record<string, [string, Pattern]> = { beehive_side: ['#a98a4e', 'planks'], beehive_end: ['#b4955a', 'planks'], grass_block_top: ['#5d863b', 'noise'], pumpkin_side: ['#cf7c1e', 'log'], pumpkin_top: ['#c4771e', 'noise'], melon_side: ['#6f9022', 'log'], melon_top: ['#738f26', 'noise'], hay_block_top: ['#b3932a', 'noise'], dirt_path_top: ['#94793f', 'noise'], dirt_path_side: ['#866043', 'noise'], composter_top: ['#5f3c20', 'noise'], composter_bottom: ['#70472a', 'planks'], composter_compost: ['#5a4326', 'noise'], crafting_table_side: ['#8a6238', 'planks'], furnace_side: ['#7a7a7a', 'polished'], furnace_top: ['#808080', 'polished'], campfire_log: ['#5f4a2c', 'log'], campfire_log_lit: ['#7a4a24', 'log'], note_block: ['#5e3d28', 'polished'], lectern_base: ['#b08f55', 'planks'], lectern_top: ['#b8965b', 'planks'], lectern_sides: ['#a98a52', 'planks'], jukebox_side: ['#6a4632', 'polished'], ladder: ['#7d6237', 'noise'], iron_door_top: ['#c9c9c9', 'polished'], iron_door_bottom: ['#c0c0c0', 'polished'], iron_trapdoor: ['#cacaca', 'polished'], bed_down: ['#b08f55', 'planks'] };

function paint(name: string): HTMLCanvasElement {
  const R = seeded(name);
  return canvas((p, g) => {
    const use = (k: Kind, c: string) => pattern(k, c, p, g, R, GRAIN[name]); let m: RegExpExecArray | null;
    if (FACE[name]) return use(FACE[name][1], FACE[name][0]);
    if (name === 'magma_block') {
      /* placas escuras com veios de lava entre elas */
      const mid = Array.from({ length: 9 }, (_, i) => [(i % 3) * 5.33 + R() * 4, ((i / 3) | 0) * 5.33 + R() * 4]), far = (a: number, b: number) => { const d = Math.abs(a - b) % 16; return Math.min(d, 16 - d); };
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const o = mid.map(([a, b]) => Math.hypot(far(x, a), far(y, b))).sort((a, b) => a - b), gap = o[1] - o[0]; p(x, y, gap < 0.7 ? ['#f08a24', '#e8731a', '#ffab3d'][(R() * 3) | 0] : gap < 1.5 ? '#a8431a' : tone('#54211f', 0.85 + R() * 0.3)); }
      return;
    }
    if (name === 'chiseled_tuff') { use('polished', '#5a625b'); const d = '#3f4640', l = '#7d877e'; p(2, 2, d, 12, 12); p(3, 3, l, 10, 10); p(4, 4, d, 8, 8); p(5, 5, l, 6, 6); p(6, 6, d, 4, 4); p(9, 11, l, 3, 1); p(3, 7, d, 3, 1); return; }
    if (name === 'chiseled_tuff_bricks') { use(MATS[name][2], MATS[name][1]); for (let x = 0; x < 16; x += 4) { p(x, 6, '#3f4640', 2, 3); p(x + 2, 6, '#7d877e', 2, 3); } return; }
    if (name === 'copper_bulb') { use('polished', '#b8683f'); p(2, 2, '#7c3f22', 12, 12); p(3, 3, '#ffd98a', 10, 10); p(5, 5, '#fff3cf', 6, 6); p(7, 2, '#a85a35', 2, 12); p(2, 7, '#a85a35', 12, 2); return; }
    if (MATS[name]) return use(MATS[name][2], MATS[name][1]);
    if ((m = /^(.+)_planks$/.exec(name))) return use('planks', WOODS[m[1]]?.[1] ?? '#b08f55');
    if ((m = /^(stripped_)?(.+?)_(?:log|stem|block)(_top)?$/.exec(name)) && WOODS[m[2]]) {
      const [, wood, bark] = WOODS[m[2]];
      if (!m[3]) return use(m[1] ? 'veio' : 'log', m[1] ? wood : bark);
      p(0, 0, m[1] ? tone(wood, 0.95) : bark, 16, 16); [1, 3, 4, 6, 7].forEach((i, k) => p(i, i, tone(wood, k % 2 ? 0.86 : 1.06), 16 - 2 * i, 16 - 2 * i)); return;
    }
    if (name === 'vine') { use('leaves', '#4f8a2c'); for (let i = 0; i < 22; i++) g.clearRect((R() * 15) | 0, (R() * 15) | 0, 2, 2); return; }
    if ((m = /^(.+)_leaves$/.exec(name))) { use('leaves', LEAF[m[1]] ?? '#4a8a31'); if (m[1] === 'flowering_azalea') for (const [x, y] of [[2, 2], [10, 1], [6, 6], [13, 7], [1, 10], [9, 11], [5, 13], [13, 13]]) { p(x, y, '#d98be0', 2, 2); p(x, y, '#f3c4f0'); } return; }
    if (name === 'glass') return use('glass', '#cfe8f2');
    if ((m = /^(.+)_stained_glass$/.exec(name))) return use('glass', COLORS[m[1]][2]);
    if ((m = /^(.+)_(wool|concrete|concrete_powder|terracotta)$/.exec(name)) && COLORS[m[1]]) return use(m[2] === 'wool' ? 'wool' : m[2] === 'concrete_powder' ? 'noise' : 'smooth', m[2] === 'terracotta' ? COLORS[m[1]][2].replace(/^#(..)(..)(..)$/, (_, r, gg, b) => '#' + [[r, 152], [gg, 94], [b, 67]].map(([v, t]) => Math.round((parseInt(v as string, 16) + (t as number)) / 2).toString(16).padStart(2, '0')).join('')) : COLORS[m[1]][2]);
    if ((m = /^(.+)_bed_(head|foot)_(up|east|west|south)$/.exec(name))) { use('wool', COLORS[m[1]]?.[2] ?? '#a02722'); if (m[2] === 'head' && m[3] === 'up') p(1, 0, '#eef0f0', 14, 7); p(0, 13, '#8a6f42', 16, 3); return; }
    if (name === 'bed_head_north') { use('wool', '#e0e3e3'); p(0, 13, '#8a6f42', 16, 3); return; }
    if ((m = /^(.+)_(door_top|door_bottom|trapdoor)$/.exec(name))) {
      const c = WOODS[m[1]]?.[1] ?? '#b08f55', d = tone(c, 0.62), rim = () => { p(0, 0, d, 16); p(0, 15, d, 16); p(0, 0, d, 1, 16); p(15, 0, d, 1, 16); };
      if (m[2] === 'trapdoor') {
        use('planks', c); rim(); p(1, 1, tone(c, 1.1), 14); p(1, 14, tone(c, 0.8), 14);
        if (name === 'oak_trapdoor') { for (const x of [3, 9]) for (const y of [3, 9]) { p(x - 1, y - 1, tone(c, 0.75), 6, 6); g.clearRect(x, y, 4, 4); } }
        else for (const y of [3, 11]) { p(1, y, tone(c, 1.08), 14, 2); p(1, y + 2, tone(c, 0.7), 14); for (const x of [2, 13]) p(x, y, '#4a4a4c'); }
        return;
      }
      const top = m[2] === 'door_top', iron = '#46474b', shine = '#77797f';
      use('veio', c); for (const x of [4, 8, 12]) p(x, 0, tone(c, 0.74), 1, 16);
      p(0, 0, d, 1, 16); p(15, 0, d, 1, 16); p(1, 0, tone(c, 1.1), 1, 16); p(0, top ? 0 : 15, d, 16);
      const y = top ? 3 : 10; p(1, y, iron, 9, 2); p(1, y, shine, 8); p(10, y, iron); p(2, y, '#a4a6ab'); p(6, y, '#a4a6ab');
      if (top) { p(6, 7, d, 5, 5); p(7, 8, '#a9cfdd', 3, 3); p(7, 8, '#d5edf5', 2); p(8, 8, tone(c, 0.7), 1, 3); } else { p(12, 1, iron, 2, 4); p(12, 2, '#c4c6ca', 2); p(13, 3, '#8e9096'); }
      return;
    }
    if (FLOWER[name]) {
      const c = FLOWER[name], pal = { a: c, b: tone(c, 1.35), c: tone(c, 0.72), o: '#e9b52c', d: '#3a2a18', g: '#3f7a2a', h: '#5b9a3a', w: '#f6f7f4' };
      const [rows, x, y] = BLOOM[name] ?? BLOOM.tulip; p(7, y + 3, pal.g, 1, 13 - y); p(8, y + 5, '#2f6322', 1, 11 - y); sprite(p, 'h...h/hg.gh/.ggg.', pal, 5, 12); sprite(p, rows, pal, x, y); return;
    }
    switch (name) {
      case 'pumpkin_stem': case 'melon_stem': for (let y = 0; y < 11; y++) p(7 + (y > 6 ? 1 : 0), 15 - y, y < 5 ? '#8a8f2c' : '#6f9a2e', 2); for (const [x, y] of [[4, 8], [9, 6], [5, 4], [10, 10]]) { p(x, y, '#7fae38', 3, 2); p(x, y + 1, '#55802a', 2); } return;
      case 'spruce_shelf': case 'dark_oak_shelf': { const c = name[0] === 's' ? '#765632' : '#45301a'; use('planks', c); for (const y of [0, 7, 14]) { p(0, y, tone(c, 1.2), 16, 2); p(0, y + 2, tone(c, 0.6), 16); } for (const x of [0, 14]) p(x, 0, tone(c, 0.8), 2, 16); return; }
      case 'cave_vines': p(7, 0, '#5c7a2c', 2, 16); for (let i = 0; i < 26; i++) p((4 + R() * 7) | 0, (R() * 15) | 0, ['#4f7328', '#688f38', '#7fa64a'][(R() * 3) | 0], 2, 1); for (const [x, y] of [[4, 4], [10, 7], [5, 11]]) { p(x, y, '#e8932a', 3, 3); p(x, y, '#ffd070', 2); } return;
      case 'glow_lichen': for (let i = 0; i < 46; i++) p((R() * 15) | 0, (R() * 15) | 0, ['#6f8f82', '#8fb3a2', '#5d7a70'][(R() * 3) | 0], 1 + ((R() * 2) | 0)); return;
      case 'vaso_decorado': use('smooth', '#8e4632'); p(0, 0, '#a55a43', 16); p(0, 15, '#6f3424', 16); return;
      case 'crafter_east': case 'crafter_bottom': case 'crafter_north': case 'crafter_top': use('polished', '#77706f'); if (name === 'crafter_top') { p(2, 2, '#c9c4c0', 12, 12); p(3, 3, '#6b1f1c', 10, 10); for (const i of [4, 7, 10]) for (const j of [4, 7, 10]) p(i, j, '#b9b2ae', 2, 2); } else if (name !== 'crafter_bottom') { p(2, 3, '#c49a55', 12, 4); p(5, 5, '#5b4630', 6, 3); if (name === 'crafter_north') p(4, 9, '#1c1a1a', 8, 4); } return;
      case 'lodestone_side': case 'lodestone_top': use('polished', '#94959a'); p(3, 3, '#6f7075', 10, 10); p(4, 4, '#b9babf', 8, 8); if (name === 'lodestone_top') { p(6, 6, '#55565b', 4, 4); p(7, 7, '#d8d9dd', 2, 2); } return;
      case 'chiseled_bookshelf_occupied': use('planks', '#b08f55'); for (const y of [1, 9]) for (const x of [1, 6, 11]) { p(x, y, '#3a2613', 4, 6); p(x + 1, y + 1, ['#a33', '#37629b', '#4a7a3a', '#b98a2e', '#6c3f86'][(R() * 5) | 0], 2, 5); } return;
      case 'bamboo': p(7, 0, '#5d9a26', 3, 16); p(7, 0, '#86c43c', 1, 16); for (const y of [3, 9, 15]) p(7, y, '#3f6f1a', 3); for (const [x, y] of [[2, 2], [10, 1], [3, 7], [10, 6], [11, 11], [4, 12]]) { p(x, y, '#6fb52f', 3, 2); p(x + 1, y + 2, '#4c8a22', 2); } return;
      case 'target_side': case 'target_top': use('smooth', '#e8d9cf'); for (const [i, c] of [[1, '#c8453a'], [3, '#efe4dc'], [5, '#c8453a'], [7, '#efe4dc']] as [number, string][]) p(i, i, c, 16 - 2 * i, 16 - 2 * i); return;
      case 'sugar_cane': for (const x of [2, 7, 12]) for (let y = 0; y < 16; y++) { p(x, y, y % 5 === x % 5 ? '#5f8a3c' : '#8fbf62', 2); p(x + 1, y, '#79a94f'); } return;
      case 'fern': for (const [x0, h, lean] of [[7, 14, 0], [6, 11, -0.45], [9, 11, 0.45], [5, 7, -0.8], [10, 7, 0.8]]) for (let y = 0; y < h; y++) { const x = Math.round(x0 + lean * y), w = y < 2 ? 0 : Math.min(2, ((h - y) / 3) | 0), c = lean ? '#4d7431' : '#5f8d3b'; p(x, 15 - y, c); if (y % 2 && w) { p(x - w, 16 - y, tone(c, 1.12), w); p(x + 1, 16 - y, tone(c, 0.88), w); } } return;
      case 'short_grass': for (let i = 0; i < 10; i++) { let x = 1 + i * 1.45; const h = 5 + ((R() * 8) | 0), lean = (R() - 0.5) * 0.5, c = ['#4d7431', '#5b8639', '#6c9a45'][(R() * 3) | 0]; for (let y = 0; y < h; y++, x += lean * (y / h) * 2) { p(Math.max(0, Math.min(15, Math.round(x))), 15 - y, y > h - 3 ? tone(c, 1.14) : c); } } return;
      case 'dead_bush': for (let i = 0; i < 26; i++) p((3 + R() * 10) | 0, (4 + R() * 12) | 0, '#8a6a34', 2, 1); return;
      case 'spruce_sapling': p(7, 11, '#4a3520', 2, 5); for (let y = 1; y < 13; y++) { const w = 1 + ((y % 4) + y / 3 | 0); for (let x = 8 - w; x < 8 + w; x++) p(x, y, ['#2c4a2e', '#3a5f3b', '#466f45'][(R() * 3) | 0]); } return;
      case 'cherry_sapling': p(7, 9, '#4a2a38', 2, 7); for (let y = 1; y < 11; y++) for (let x = 1; x < 15; x++) if (Math.hypot((x - 7.5) / 6.8, (y - 5.5) / 5) < 0.75 + R() * 0.4) p(x, y, ['#e8a9c6', '#f3cbdc', '#d487ad'][(R() * 3) | 0]); return;
      case 'rose_bush': for (let i = 0; i < 90; i++) p((2 + R() * 12) | 0, (1 + R() * 15) | 0, ['#2f6322', '#3f7a2a', '#54933a'][(R() * 3) | 0], 1, 2); for (const [x, y] of [[3, 2], [10, 1], [6, 6], [12, 7], [2, 10], [9, 11]]) { p(x, y, '#c4261d', 3, 3); p(x + 1, y, '#ef5a48'); } return;
      case 'sweet_berry_bush_stage3': case 'oak_sapling': case 'birch_sapling': case 'jungle_sapling': {
        const berry = name[0] === 's', G = berry ? ['#28502c', '#356a38', '#478449'] : ['#3c6a24', '#4f8630', '#67a23f']; p(7, 10, '#5b4326', 2, 6);
        for (let y = 3; y < 15; y++) for (let x = 1; x < 15; x++) if (Math.hypot((x - 7.5) / 6.8, (y - 8.5) / 5.8) < 0.72 + R() * 0.42) p(x, y, G[(R() * 3) | 0]);
        if (berry) for (const [x, y] of [[3, 6], [9, 5], [6, 9], [11, 9], [4, 12], [9, 12]]) { p(x, y, '#b3201c', 2, 2); p(x, y, '#ef6a5a'); } return;
      }
      case 'brown_mushroom': case 'red_mushroom': p(7, 10, '#e4dccf', 2, 6); p(4, 7, name[0] === 'r' ? '#d3271c' : '#9a7557', 8, 3); return;
      case 'wheat_stage7': for (let x = 0; x < 16; x++) { const y0 = 1 + ((R() * 4) | 0); if (x % 4 === 3 && R() < 0.6) continue; for (let y = y0; y < 16; y++) p(x, y, y < y0 + 6 ? ['#e2c766', '#cfae48', '#b8943a'][(y + x) % 3] : y > 12 ? ['#7f7a33', '#96893a'][x % 2] : ['#b39a42', '#9c8538'][(R() * 2) | 0]); } return;
      case 'carrots_stage3': case 'potatoes_stage3': case 'beetroots_stage3': { const c = name[0] === 'b' ? '#a3303a' : '#3f7a2a'; for (const x of [2, 7, 12]) { p(x, 7, c, 1, 9); p(x + 1, 9, c, 1, 7); for (let i = 0; i < 14; i++) p(Math.max(0, x - 2 + ((R() * 6) | 0)), 4 + ((R() * 8) | 0), ['#3f7a2a', '#559638', '#6cb04a'][(R() * 3) | 0]); p(x, 14, name[0] === 'c' ? '#e8842a' : name[0] === 'p' ? '#c9a55a' : '#8f2433', 2, 2); } return; }
      case 'water_still': use('noise', '#3566d6'); g.globalCompositeOperation = 'destination-in'; p(0, 0, 'rgba(0,0,0,.75)', 16, 16); return;
      case 'ovo_tartaruga': use('smooth', '#e4e2cf'); for (const [x, y] of [[2, 3], [9, 1], [6, 7], [12, 9], [3, 12], [10, 13]]) p(x, y, '#5f9a86', 3, 2); return;
      case 'lava_still': grain(p, '#d9611a', R, [0.55, 4, 4, 0.2]); return;
      case 'farmland_moist': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tone(y % 4 < 2 ? '#3f2412' : '#54331b', 0.95 + R() * 0.12)); return;
      case 'grass_block_side': pattern('noise', '#866043', p, g, R, GRAIN.dirt); for (let x = 0; x < 16; x++) { const h = 2 + ((R() * 3.4) | 0); for (let y = 0; y < h; y++) p(x, y, tone('#5d863b', y === h - 1 ? 0.76 : 0.9 + R() * 0.2)); } return;
      case 'barrel_side': use('veio', '#7a5a34'); for (const x of [0, 3, 7, 11, 15]) p(x, 0, '#4f3819', 1, 16); for (const y of [2, 12]) { p(0, y, '#5c5e63', 16, 2); p(0, y, '#8a8d93', 16); for (const x of [1, 9]) p(x, y + 1, '#3d3e42'); } p(0, 0, '#5d4424', 16); p(0, 15, '#4a3417', 16); return;
      case 'barrel_top': case 'barrel_bottom': use('planks', '#866440'); p(0, 0, '#5d4424', 16, 2); p(0, 14, '#5d4424', 16, 2); p(0, 0, '#5d4424', 2, 16); p(14, 0, '#5d4424', 2, 16); p(1, 1, '#8a6a40', 14); p(1, 1, '#8a6a40', 1, 14); if (name === 'barrel_top') { p(6, 6, '#3b2912', 4, 4); p(7, 7, '#1f1509', 2, 2); } return;
      case 'bookshelf': use('planks', '#b08f55'); for (const y of [2, 9]) { p(1, y, '#3a2613', 14, 5); for (let x = 1; x < 15; x += 2) p(x, y, ['#a33', '#37629b', '#4a7a3a', '#b98a2e', '#6c3f86'][(R() * 5) | 0], 2, 5); } return;
      case 'crafting_table_top': case 'cartography_table_top': case 'fletching_table_top': case 'smithing_table_top': case 'loom_top': use('planks', '#a9794a'); p(0, 0, '#5d4020', 16, 1); p(0, 0, '#5d4020', 1, 16); p(15, 0, '#5d4020', 1, 16); p(0, 15, '#5d4020', 16, 1); p(5, 2, '#7d5a30', 1, 12); p(10, 2, '#7d5a30', 1, 12); p(2, 5, '#7d5a30', 12, 1); p(2, 10, '#7d5a30', 12, 1); return;
      case 'lectern_front': use('planks', '#a98a52'); for (const [x, y] of [[5, 5], [5, 9]]) { p(x - 1, y - 1, '#3a2613', 8, 4); ['#a33', '#37629b', '#4a7a3a'].forEach((k, i) => p(x + i * 2, y - 1, k, 2, 3)); } return;
      case 'crafting_table_front': use('planks', '#8a6238'); p(4, 4, '#9a9a9a', 2, 7); p(9, 4, '#4a3018', 4, 2); p(10, 6, '#9a9a9a', 2, 6); return;
      case 'furnace_front': case 'smoker_front': case 'blast_furnace_front': use('polished', '#7a7a7a'); p(3, 3, '#3c3c3c', 10, 3); p(3, 9, '#222', 10, 5); return;
      case 'hay_block_side': use('veio', '#c4a233'); for (let i = 0; i < 34; i++) p((R() * 16) | 0, (R() * 14) | 0, R() < 0.5 ? '#a18222' : '#dcc05a', 1, 2); for (const y of [3, 11]) { p(0, y, '#a5451e', 16, 2); p(0, y + 1, '#7f3214', 16); } return;
      case 'beehive_front': use('planks', '#a98a4e'); p(3, 9, '#5d4424', 10, 4); p(4, 10, '#1f1509', 8, 2); return;
      case 'composter_side': use('noise', '#7b4f2a'); for (const y of [0, 5, 10, 15]) p(0, y, '#9a6a3c', 16, 1); return;
      case 'carved_pumpkin': case 'jack_o_lantern': { use('log', '#cf7c1e'); const c = name[0] === 'j' ? '#ffe27a' : '#3a1d05'; p(3, 4, c, 3, 3); p(10, 4, c, 3, 3); p(3, 10, c, 10, 3); p(5, 10, '#cf7c1e', 2, 1); p(9, 12, '#cf7c1e', 2, 1); return; }
      case 'chest_front': case 'chest_side': case 'chest_top': use('smooth', '#a5722c'); p(1, 2, '#3f2a10', 14, 1); p(1, 2, '#3f2a10', 1, 14); p(14, 2, '#3f2a10', 1, 14); p(1, 15, '#3f2a10', 14, 1); if (name !== 'chest_top') p(1, 6, '#3f2a10', 14, 1); if (name === 'chest_front') p(7, 5, '#d8d8d8', 2, 4); return;
      case 'copper_lantern': case 'oxidized_copper_lantern': { const [m, l, c] = name[0] === 'c' ? ['#a9573a', '#c97a57', '#ffb648'] : ['#3d8a70', '#5fb394', '#8ff0b4']; p(0, 2, m, 6, 13); p(1, 3, c, 4, 5); p(2, 4, '#f4ffe6', 2, 3); p(1, 0, l, 4, 2); p(1, 10, l, 4, 4); p(11, 1, '#474e60', 3, 11); return; }
      case 'exposed_copper_bars': case 'weathered_copper_bars': { const [a, b] = name[0] === 'e' ? ['#a87a62', '#8a604c'] : ['#6c9a73', '#517a5a']; for (const x of [1, 5, 7, 8, 10, 14]) p(x, 0, a, 1, 16); p(0, 3, b, 16, 1); p(0, 12, b, 16, 1); return; }
      case 'lantern': case 'soul_lantern': { const c = name[0] === 's' ? '#7fe3ea' : '#ffb648'; p(0, 2, '#3b4150', 6, 13); p(1, 3, c, 4, 5); p(2, 4, '#fff1c0', 2, 3); p(1, 0, '#474e60', 4, 2); p(1, 10, '#474e60', 4, 4); p(11, 1, '#474e60', 3, 11); return; }
      case 'torch': p(7, 6, '#ffd34d', 2, 2); p(7, 8, '#7d6237', 2, 8); return;
      case 'campfire_fire': case 'soul_campfire_fire': { const [a, b, c, d] = name === 'campfire_fire' ? ['#fff0b0', '#ffc93f', '#fb8f22', '#de5716'] : ['#e2ffff', '#7ef3f5', '#2fc4cf', '#1a8f9c']; [2, 4, 7, 9, 8, 12, 15, 13, 11, 14, 10, 7, 8, 5, 3].forEach((h, x) => { for (let y = 0; y < h; y++) { const k = y / h + Math.abs(x - 7) / 11; p(x, 15 - y, k < 0.42 ? a : k < 0.72 ? b : k < 1.02 ? c : d); } }); p(4, 2, c, 1, 2); p(10, 0, d); return; }
      case 'iron_bars': case 'iron_chain': for (const x of [1, 5, 7, 8, 10, 14]) p(x, 0, '#8d9094', 1, 16); p(0, 3, '#777a7e', 16, 1); p(0, 12, '#777a7e', 16, 1); return;
      case 'flower_pot': use('smooth', '#8a4a36'); return;
      /* redstone */
      case 'piston_top': case 'piston_top_sticky': use('planks', '#b59457'); p(0, 0, '#8d8f94', 3, 3); p(13, 0, '#8d8f94', 3, 3); p(0, 13, '#8d8f94', 3, 3); p(13, 13, '#8d8f94', 3, 3); if (name === 'piston_top_sticky') { p(3, 3, '#4f8f45', 10, 10); for (let i = 0; i < 26; i++) p((3 + R() * 9) | 0, (3 + R() * 9) | 0, R() < 0.5 ? '#7cc46d' : '#3b6e34', 2, 1); } return;
      case 'piston_side': pattern('cobble', '#77787b', p, g, R); p(0, 0, '#b59457', 16, 4); p(0, 3, '#7a6236', 16); p(0, 0, '#8d8f94', 3, 4); p(13, 0, '#8d8f94', 3, 4); return;
      case 'piston_bottom': pattern('cobble', '#77787b', p, g, R); p(0, 0, '#55565a', 16); p(0, 15, '#55565a', 16); p(0, 0, '#55565a', 1, 16); p(15, 0, '#55565a', 1, 16); return;
      case 'observer_front': use('polished', '#8b8c8f'); p(2, 4, '#2d2e31', 4, 3); p(10, 4, '#2d2e31', 4, 3); p(3, 5, '#c23a30', 2); p(11, 5, '#c23a30', 2); p(4, 10, '#4a4b4f', 8, 2); return;
      case 'observer_back': use('polished', '#5d5e62'); p(6, 6, '#3a1210', 4, 4); p(7, 7, '#d8382c', 2, 2); return;
      case 'observer_side': use('noise', '#55565a'); p(0, 0, '#9a9b9e', 16, 3); p(0, 13, '#3d3e41', 16, 3); return;
      case 'observer_top': use('noise', '#6c6d71'); for (let i = 0; i < 6; i++) p(7 - i, 13 - i, '#c9cacd', 2 + 2 * i); return;
      case 'dispenser_front': case 'dispenser_front_vertical': use('polished', '#7a7a7a'); p(4, 4, '#4b4b4b', 8, 8); p(6, 6, '#141414', 4, 4); if (name === 'dispenser_front') { p(4, 2, '#4b4b4b', 2, 2); p(10, 2, '#4b4b4b', 2, 2); } return;
      case 'dropper_front': case 'dropper_front_vertical': use('polished', '#7a7a7a'); p(5, 5, '#4b4b4b', 6, 6); p(6, 6, '#141414', 4, 4); if (name === 'dropper_front') p(4, 12, '#4b4b4b', 8); return;
      case 'tnt_side': use('smooth', '#c8392b'); for (const x of [3, 7, 11, 15]) p(x, 0, '#8f2219', 1, 16); p(0, 5, '#eeeeec', 16, 6); sprite(p, 'kkk.k..k.kkk/.k..kk.k..k./.k..k.kk..k./.k..k..k..k.', { k: '#2a2a2a' }, 2, 6); return;
      case 'tnt_top': case 'tnt_bottom': use('smooth', '#c8392b'); for (const x of [1, 6, 11]) for (const y of [1, 6, 11]) { p(x, y, '#e9dcc0', 4, 4); if (name === 'tnt_top') p(x + 1, y + 1, '#4a4a4a', 2, 2); } return;
      case 'fio_redstone': use('noise', '#b3190f'); return;
      case 'repeater': case 'comparator': use('smooth', '#b4b5b8'); p(0, 0, '#8b8c90', 16); p(0, 15, '#8b8c90', 16); p(0, 0, '#8b8c90', 1, 16); p(15, 0, '#8b8c90', 1, 16); if (name === 'repeater') p(7, 3, '#6f1510', 2, 11); else for (let i = 0; i < 5; i++) p(7 - i, 4 + i, '#6f1510', 2 + 2 * i); return;
      case 'redstone_torch': case 'icone_alavanca': p(7, 6, '#7d6237', 2, 9); p(7, 4, name === 'redstone_torch' ? '#e0301f' : '#9c7a45', 2, 3); if (name === 'icone_alavanca') p(4, 12, '#7f7f7f', 8, 4); return;
      case 'icone_po': for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = R() * 6; p((8 + Math.cos(a) * r) | 0, (9 + Math.sin(a) * r * 0.7) | 0, R() < 0.5 ? '#b3190f' : '#e0301f'); } return;
      case 'icone_repetidor': case 'icone_comparador': p(1, 9, '#b4b5b8', 14, 4); p(1, 13, '#8b8c90', 14, 2); for (const x of name === 'icone_repetidor' ? [4, 10] : [2, 7, 12]) { p(x, 5, '#7d6237', 2, 4); p(x, 3, '#e0301f', 2, 2); } return;
      case 'icone_funil': p(1, 2, '#4b4d52', 14, 6); p(3, 3, '#2a2b2e', 10, 2); p(4, 8, '#3e4044', 8, 4); p(6, 12, '#4b4d52', 4, 3); return;
      case 'icone_placa': p(1, 3, '#b08f55', 14, 8); p(1, 10, '#7a6236', 14); for (const y of [5, 7]) p(3, y, '#5d4424', 10); p(7, 11, '#7a6236', 2, 5); return;
    }
    if (name === 'rail') { for (const y of [1, 5, 9, 13]) { p(1, y, '#8a6a3c', 14, 2); p(1, y + 1, '#6b4f2a', 14); } for (const x of [2, 12]) { p(x, 0, '#c9cacd', 2, 16); p(x + 1, 0, '#8d8f94', 1, 16); } return; }
    if (name === 'powered_rail') { p(6, 0, '#7a1510', 4, 16); for (const y of [1, 5, 9, 13]) { p(1, y, '#8a6a3c', 14, 2); p(6, y, '#e0301f', 4, 2); } for (const x of [2, 12]) { p(x, 0, '#f2c832', 2, 16); p(x + 1, 0, '#c4951d', 1, 16); } return; }
    if (name === 'detector_rail') { for (const y of [1, 5, 9, 13]) { p(1, y, '#8a6a3c', 14, 2); p(1, y + 1, '#6b4f2a', 14); } p(5, 4, '#6e6f73', 6, 8); p(6, 5, '#a82a20', 4, 6); for (const x of [2, 12]) { p(x, 0, '#c9cacd', 2, 16); p(x + 1, 0, '#8d8f94', 1, 16); } return; }
    if (name === 'rail_corner') { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(15.5 - x, 15.5 - y), a = Math.atan2(15.5 - y, 15.5 - x); if ((d >= 2 && d < 4) || (d >= 12 && d < 14)) p(x, y, d < 3 || d >= 13 ? '#c9cacd' : '#8d8f94'); else if (d < 15 && d > 1 && (a * 5.1 + 0.4) % 2 < 0.8) p(x, y, '#8a6a3c'); } return; }
    if (name === 'corrente') { for (let x = 0; x < 16; x += 4) { p(x, 6, '#5a6072', 3, 4); g.clearRect(x + 1, 7, 1, 2); p(x + 3, 7, '#474e60', 1, 2); } return; }
    if (name === 'icone_moldura') { use('planks', '#c8b77a'); p(2, 2, '#a5562c', 12, 12); return; }
    if (name.startsWith('moldura')) {
      use('noise', '#a5562c'); const w = '#7a5a2c', i = '#e4e6e8', s = '#a8abb0'; if (name === 'moldura') return;
      for (let k = 0; k < 9; k++) p(3 + k, 13 - k, w, 2, 1);
      if (name.endsWith('iron_axe')) { p(8, 2, i, 4, 6); p(12, 3, s, 2, 4); } else if (name.endsWith('iron_shovel')) { p(10, 2, i, 4, 4); p(10, 5, s, 3, 1); } else { p(6, 2, i, 7, 2); p(11, 4, s, 2, 2); } return;
    }
    use('planks', '#9a7448');
  });
}

const TINT: Record<string, string> = { grass_block_top: '#91bd59', short_grass: '#91bd59', fern: '#91bd59', vine: '#77ab2f', pumpkin_stem: '#8fae3a', melon_stem: '#8fae3a', oak_leaves: '#77ab2f', jungle_leaves: '#77ab2f', acacia_leaves: '#77ab2f', dark_oak_leaves: '#77ab2f', mangrove_leaves: '#77ab2f', birch_leaves: '#80a755', spruce_leaves: '#619961', water_still: '#3f76e4', redstone_dust_dot: '#e01b0c', redstone_dust_line0: '#e01b0c' };
const tint = (im: CanvasImageSource, col: string) => canvas((p, g) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; p(0, 0, col, 16, 16); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); });

/* nomes que o jogo usa para o arquivo da textura */
const REAL: Record<string, string> = { snow_block: 'snow', honey_block: 'honey_block_side', magma_block: 'magma', quartz_block: 'quartz_block_side', podzol: 'podzol_top', rose_bush: 'rose_bush_bottom' };
const made = new Map<string, HTMLCanvasElement>(), urls = new Map<string, string>();
let game = new Map<string, HTMLCanvasElement>();
export const hasGameTextures = () => game.size > 0;
/** troca as texturas próprias pelas do jogo da pessoa; Map vazio volta às próprias */
export async function useGameTextures(files: Map<string, Blob>) {
  const next = new Map<string, HTMLCanvasElement>(), img = new Map<string, ImageBitmap>();
  await Promise.all([...files].map(async ([n, b]) => { try { img.set(n, await createImageBitmap(b)); } catch { /* imagem inválida fica com a textura própria */ } }));
  for (const [n, im] of img) if (!/^(entity|item)_/.test(n) && im.width >= 16) { const s = im.width; const c = canvas((_, g) => g.drawImage(im, 0, 0, s, s, 0, 0, 16, 16)); next.set(n, TINT[n] ? tint(c, TINT[n]) : c); }
  const side = img.get('grass_block_side'), over = img.get('grass_block_side_overlay'), ender = img.get('entity_ender');
  if (side && over) next.set('grass_block_side', canvas((_, g) => { g.drawImage(side, 0, 0, 16, 16); g.drawImage(tint(over, '#91bd59'), 0, 0); }));
  for (const [chest, to] of [[img.get('entity_chest'), 'chest'], [ender, 'ender']] as const) if (chest) {
    /* o jogo guarda as faces do baú de cabeça para baixo */
    const k = chest.width / 64, face = (u: number, lock: boolean) => canvas((_, g) => { g.translate(16, 16); g.rotate(Math.PI); g.drawImage(chest, u * k, 33 * k, 14 * k, 9 * k, 1, 0, 14, 9); g.drawImage(chest, u * k, 14 * k, 14 * k, 5 * k, 1, 9, 14, 5); if (lock) g.drawImage(chest, 4 * k, k, 2 * k, 4 * k, 7, 7, 2, 4); });
    next.set(to + '_front', face(42, true)); next.set(to + '_side', face(0, false)); next.set(to + '_top', canvas((_, g) => g.drawImage(chest, 28 * k, 0, 14 * k, 14 * k, 1, 1, 14, 14)));
  }
  /* peças que aqui têm outra forma: a imagem do jogo é recortada para caber nela */
  const cut = (to: string, from: string[], f: (g: CanvasRenderingContext2D, ...im: ImageBitmap[]) => void) => { const all = from.map(n => img.get(n)); if (all.every(Boolean)) next.set(to, canvas((_, g) => f(g, ...(all as ImageBitmap[])))); };
  cut('vaso_decorado', ['entity_pot'], (g, a) => g.drawImage(a, 0, 0, 16, 16));
  cut('ovo_tartaruga', ['turtle_egg'], (g, a) => { const k = a.width / 16; g.drawImage(a, 0, 0, 4 * k, 4 * k, 0, 0, 16, 9); g.drawImage(a, k, 4 * k, 4 * k, 7 * k, 5, 9, 6, 7); });
  cut('corrente', ['iron_chain'], (g, a) => { const k = a.width / 16; g.translate(0, 16); g.rotate(-Math.PI / 2); g.drawImage(a, 0, 0, 3 * k, 16 * k, 0, 0, 16, 16); });
  cut('bamboo', ['bamboo_stalk', 'bamboo_large_leaves'], (g, a, b) => { const k = a.width / 16; g.drawImage(a, 0, 0, 2 * k, 16 * k, 7, 0, 2, 16); g.drawImage(b, 0, 0, 16, 16); });
  cut('moldura', ['item_frame'], (g, a) => g.drawImage(a, 0, 0, 16, 16));
  for (const t of ['iron_axe', 'iron_shovel', 'iron_hoe']) cut('moldura_' + t, ['item_frame', 'item_' + t], (g, a, b) => { g.drawImage(a, 0, 0, 16, 16); g.drawImage(b, 0, 0, 16, 16); });
  game = next; urls.clear();
}
export function texture(name: string): HTMLCanvasElement {
  const icon = /^(.+lantern|lantern)_icone$/.exec(name);
  if (icon) { const l = texture(icon[1]); return canvas((_, g) => { g.drawImage(l, 0, 2, 6, 7, 3, 6, 10, 10); g.drawImage(l, 1, 0, 4, 2, 5, 3, 6, 3); g.drawImage(l, 11, 1, 3, 2, 6, 0, 4, 3); }); }
  /* "a|b" = textura do jogo "a"; sem ela, a própria "b" */
  const [real, own] = name.split('|'), g = game.get(REAL[real] ?? real); if (g) return g; if (own) return texture(own);
  let c = made.get(name); if (!c) made.set(name, (c = paint(name))); return c;
}
const turned = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/** "nome@90" = textura girada 90° no sentido horário */
export function textureOf(ref: string): HTMLCanvasElement {
  let [name, deg] = ref.split('@'), c = texture(name);
  for (let i = 0; i < Number(deg ?? 0) / 90; i++) { let t = turned.get(c); if (!t) { const src = c; t = canvas((_, g) => { g.translate(16, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0); }); turned.set(c, t); } c = t; }
  return c;
}
export function textureUrl(name: string) { let u = urls.get(name); if (!u) urls.set(name, (u = texture(name).toDataURL())); return u; }

import { COLORS, MATS, WOODS, type Pattern } from '../core/blocks';

type Ctx = CanvasRenderingContext2D;
type Pen = (x: number, y: number, c: string, w?: number, h?: number) => void;
const canvas = (f: (p: Pen, g: Ctx) => void) => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; f((x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, g); return c; };
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** clareia (>1) ou escurece (<1) */
const tone = (c: string, k: number) => `rgb(${hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)))).join()})`;
const seeded = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return () => (h = (h * 16807 + 11) % 2147483647) / 2147483647; };

function pattern(kind: Pattern, c: string, p: Pen, g: Ctx, R: () => number) {
  const noise = (a = 0.08) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tone(c, 1 + (R() - 0.5) * 2 * a)); };
  const dark = tone(c, 0.68), light = tone(c, 1.16);
  if (kind === 'planks') { for (let y = 0; y < 16; y++) { let k = 1; for (let x = 0; x < 16; x++) { if (R() < 0.3) k = 0.94 + R() * 0.13; p(x, y, tone(c, k)); } } for (let r = 0; r < 4; r++) { p(0, r * 4 + 3, dark, 16); p(r % 2 ? 3 : 11, r * 4, dark, 1, 3); } }
  else if (kind === 'log') { for (let x = 0; x < 16; x++) { p(x, 0, tone(c, 0.88 + R() * 0.22), 1, 16); for (let k = 0; k < 3; k++) p(x, (R() * 14) | 0, tone(c, R() < 0.5 ? 0.7 : 1.13), 1, 3); } }
  else if (kind === 'cobble') { noise(0.05); p(0, 0, tone(c, 0.66), 16, 16); for (const [x, y, w, h] of [[0, 0, 5, 4], [6, 1, 6, 4], [13, 0, 3, 5], [1, 5, 4, 4], [6, 6, 4, 4], [11, 6, 5, 4], [0, 10, 6, 5], [7, 11, 5, 4], [13, 11, 3, 4]]) { p(x, y, tone(c, 0.96 + R() * 0.14), w, h); p(x, y, light, w, 1); p(x, y + h - 1, tone(c, 0.84), w, 1); } }
  else if (kind === 'bricks') { noise(0.05); for (const y of [0, 8]) { p(0, y, light, 16, 1); p(0, y + 7, dark, 16, 1); } p(7, 0, dark, 1, 8); p(15, 8, dark, 1, 8); }
  else if (kind === 'tiles') { noise(0.08); for (let r = 0; r < 4; r++) { p(0, r * 4 + 3, tone(c, 1.25), 16); p(r % 2 ? 3 : 7, r * 4, tone(c, 1.25), 1, 3); p(r % 2 ? 11 : 15, r * 4, tone(c, 1.25), 1, 3); } }
  else if (kind === 'polished') { noise(0.03); p(0, 0, light, 16, 1); p(0, 0, light, 1, 16); p(0, 15, dark, 16, 1); p(15, 0, dark, 1, 16); }
  else if (kind === 'wool') { noise(0.05); for (let i = 0; i < 16; i += 4) for (let j = 0; j < 16; j += 4) p((i + (j % 8 ? 2 : 0)) % 16, j, tone(c, 0.965), 2, 1); }
  else if (kind === 'leaves') { g.clearRect(0, 0, 16, 16); for (let i = 0; i < 210; i++) p((R() * 16) | 0, (R() * 16) | 0, tone(c, 0.75 + R() * 0.45), R() < 0.4 ? 2 : 1); }
  else if (kind === 'glass') { p(0, 0, `rgba(${hex(c).join()},.3)`, 16, 16); p(0, 0, light, 16, 1); p(0, 15, tone(c, 0.85), 16, 1); p(0, 0, light, 1, 16); p(15, 0, tone(c, 0.85), 1, 16); for (let i = 0; i < 4; i++) p(3 + i, 6 - i, '#fff'); }
  else noise(kind === 'smooth' ? 0.025 : 0.09);
}
const LEAF: Record<string, string> = { spruce: '#4d7a4f', birch: '#6d9a45', cherry: '#e8a9c6', dark_oak: '#3f7a2a', mangrove: '#5c8f2f', pale_oak: '#8c948a', azalea: '#5e7a2c' };
const FLOWER: Record<string, string> = { dandelion: '#f3c81f', poppy: '#d3271c', blue_orchid: '#2fa6d8', allium: '#b878d8', azure_bluet: '#e8ecf0', cornflower: '#466aeb', lily_of_the_valley: '#f4f4f4', oxeye_daisy: '#eeeeee', red_tulip: '#c0301c', orange_tulip: '#dd7722', white_tulip: '#e2e2e2', pink_tulip: '#e3b3e0' };
const FACE: Record<string, [string, Pattern]> = { grass_block_top: ['#6fa843', 'noise'], barrel_side: ['#7a5a34', 'planks'], barrel_top: ['#866440', 'planks'], barrel_bottom: ['#735431', 'planks'], pumpkin_side: ['#cf7c1e', 'log'], pumpkin_top: ['#c4771e', 'noise'], melon_side: ['#6f9022', 'log'], melon_top: ['#738f26', 'noise'], hay_block_top: ['#b3932a', 'noise'], dirt_path_top: ['#94793f', 'noise'], dirt_path_side: ['#866043', 'noise'], composter_top: ['#5f3c20', 'noise'], composter_bottom: ['#70472a', 'planks'], composter_compost: ['#5a4326', 'noise'], crafting_table_side: ['#8a6238', 'planks'], furnace_side: ['#7a7a7a', 'polished'], furnace_top: ['#808080', 'polished'], campfire_log: ['#5f4a2c', 'log'], campfire_log_lit: ['#7a4a24', 'log'], note_block: ['#5e3d28', 'polished'], lectern_base: ['#b08f55', 'planks'], lectern_top: ['#b8965b', 'planks'], lectern_sides: ['#a98a52', 'planks'], jukebox_side: ['#6a4632', 'polished'], ladder: ['#7d6237', 'noise'], iron_door_top: ['#c9c9c9', 'polished'], iron_door_bottom: ['#c0c0c0', 'polished'], iron_trapdoor: ['#cacaca', 'polished'], bed_down: ['#b08f55', 'planks'] };

function paint(name: string): HTMLCanvasElement {
  const R = seeded(name);
  return canvas((p, g) => {
    const use = (k: Pattern, c: string) => pattern(k, c, p, g, R); let m: RegExpExecArray | null;
    if (FACE[name]) return use(FACE[name][1], FACE[name][0]);
    if (MATS[name]) return use(MATS[name][2], MATS[name][1]);
    if ((m = /^(.+)_planks$/.exec(name))) return use('planks', WOODS[m[1]]?.[1] ?? '#b08f55');
    if ((m = /^(stripped_)?(.+?)_(?:log|stem|block)(_top)?$/.exec(name)) && WOODS[m[2]]) {
      const [, wood, bark] = WOODS[m[2]];
      if (!m[3]) return use(m[1] ? 'smooth' : 'log', m[1] ? wood : bark);
      p(0, 0, m[1] ? tone(wood, 0.95) : bark, 16, 16); [1, 3, 4, 6, 7].forEach((i, k) => p(i, i, tone(wood, k % 2 ? 0.86 : 1.06), 16 - 2 * i, 16 - 2 * i)); return;
    }
    if (name === 'vine') { use('leaves', '#4f8a2c'); for (let i = 0; i < 22; i++) g.clearRect((R() * 15) | 0, (R() * 15) | 0, 2, 2); return; }
    if ((m = /^(.+)_leaves$/.exec(name))) return use('leaves', LEAF[m[1]] ?? '#4a8a31');
    if (name === 'glass') return use('glass', '#cfe8f2');
    if ((m = /^(.+)_stained_glass$/.exec(name))) return use('glass', COLORS[m[1]][2]);
    if ((m = /^(.+)_(wool|concrete|concrete_powder|terracotta)$/.exec(name)) && COLORS[m[1]]) return use(m[2] === 'wool' ? 'wool' : m[2] === 'concrete_powder' ? 'noise' : 'smooth', m[2] === 'terracotta' ? COLORS[m[1]][2].replace(/^#(..)(..)(..)$/, (_, r, gg, b) => '#' + [[r, 152], [gg, 94], [b, 67]].map(([v, t]) => Math.round((parseInt(v as string, 16) + (t as number)) / 2).toString(16).padStart(2, '0')).join('')) : COLORS[m[1]][2]);
    if ((m = /^(.+)_bed_(head|foot)_(up|east|west|south)$/.exec(name))) { use('wool', COLORS[m[1]]?.[2] ?? '#a02722'); if (m[2] === 'head' && m[3] === 'up') p(1, 0, '#eef0f0', 14, 7); p(0, 13, '#8a6f42', 16, 3); return; }
    if (name === 'bed_head_north') { use('wool', '#e0e3e3'); p(0, 13, '#8a6f42', 16, 3); return; }
    if ((m = /^(.+)_(door_top|door_bottom|trapdoor)$/.exec(name))) { const c = WOODS[m[1]]?.[1] ?? '#b08f55'; use('planks', c); const d = tone(c, 0.62); p(0, 0, d, 16, 1); p(0, 0, d, 1, 16); p(15, 0, d, 1, 16); p(0, 15, d, 16, 1); if (name === 'oak_trapdoor') { for (const x of [3, 9]) for (const y of [3, 9]) g.clearRect(x, y, 4, 4); } else if (m[2] === 'trapdoor') { p(1, 4, tone(c, 0.8), 14, 1); p(1, 11, tone(c, 0.8), 14, 1); } else { p(7, 1, d, 1, 14); if (m[2] === 'door_bottom') p(12, 1, '#d8d8d8', 2, 2); else p(3, 3, tone(c, 0.5), 3, 4), p(9, 3, tone(c, 0.5), 3, 4); } return; }
    if (FLOWER[name]) { p(7, 8, '#3f7a2a', 1, 8); p(8, 12, '#3f7a2a', 2, 1); p(5, 4, FLOWER[name], 6, 4); p(6, 3, tone(FLOWER[name], 1.2), 4, 1); p(7, 5, tone(FLOWER[name], 0.6), 2, 2); return; }
    switch (name) {
      case 'short_grass': case 'fern': case 'sugar_cane': for (let x = 1; x < 16; x += 2) { const h = name === 'sugar_cane' ? 16 : 6 + ((R() * 8) | 0); p(x, 16 - h, R() < 0.5 ? '#6fa843' : '#7fb653', 1, h); } return;
      case 'dead_bush': for (let i = 0; i < 26; i++) p((3 + R() * 10) | 0, (4 + R() * 12) | 0, '#8a6a34', 2, 1); return;
      case 'sweet_berry_bush_stage3': case 'oak_sapling': for (let i = 0; i < 90; i++) { const y = (4 + R() * 12) | 0; p((2 + R() * 11) | 0, y, R() < 0.5 ? '#2f6a35' : '#3b7d40', 2, 1); } if (name[0] === 's') for (let i = 0; i < 7; i++) p((3 + R() * 10) | 0, (5 + R() * 8) | 0, '#d3271c', 2, 2); return;
      case 'brown_mushroom': case 'red_mushroom': p(7, 10, '#e4dccf', 2, 6); p(4, 7, name[0] === 'r' ? '#d3271c' : '#9a7557', 8, 3); return;
      case 'wheat_stage7': case 'carrots_stage3': case 'potatoes_stage3': case 'beetroots_stage3': for (const x of [2, 5, 8, 11, 14]) { p(x, 5, '#8a9a34', 1, 11); p(x - 1, 2, name[0] === 'w' ? '#d9b84a' : '#4a8a31', 2, 6); } return;
      case 'water_still': use('noise', '#3566d6'); g.globalCompositeOperation = 'destination-in'; p(0, 0, 'rgba(0,0,0,.75)', 16, 16); return;
      case 'farmland_moist': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tone(y % 4 < 2 ? '#3f2412' : '#54331b', 0.95 + R() * 0.12)); return;
      case 'grass_block_side': use('noise', '#866043'); for (let x = 0; x < 16; x++) p(x, 0, '#6fa843', 1, 2 + ((R() * 3) | 0)); return;
      case 'bookshelf': use('planks', '#b08f55'); for (const y of [2, 9]) { p(1, y, '#3a2613', 14, 5); for (let x = 1; x < 15; x += 2) p(x, y, ['#a33', '#37629b', '#4a7a3a', '#b98a2e', '#6c3f86'][(R() * 5) | 0], 2, 5); } return;
      case 'crafting_table_top': case 'cartography_table_top': case 'fletching_table_top': case 'smithing_table_top': case 'loom_top': use('planks', '#a9794a'); p(0, 0, '#5d4020', 16, 1); p(0, 0, '#5d4020', 1, 16); p(15, 0, '#5d4020', 1, 16); p(0, 15, '#5d4020', 16, 1); p(5, 2, '#7d5a30', 1, 12); p(10, 2, '#7d5a30', 1, 12); p(2, 5, '#7d5a30', 12, 1); p(2, 10, '#7d5a30', 12, 1); return;
      case 'lectern_front': use('planks', '#a98a52'); for (const [x, y] of [[5, 5], [5, 9]]) { p(x - 1, y - 1, '#3a2613', 8, 4); ['#a33', '#37629b', '#4a7a3a'].forEach((k, i) => p(x + i * 2, y - 1, k, 2, 3)); } return;
      case 'crafting_table_front': use('planks', '#8a6238'); p(4, 4, '#9a9a9a', 2, 7); p(9, 4, '#4a3018', 4, 2); p(10, 6, '#9a9a9a', 2, 6); return;
      case 'furnace_front': case 'smoker_front': case 'blast_furnace_front': use('polished', '#7a7a7a'); p(3, 3, '#3c3c3c', 10, 3); p(3, 9, '#222', 10, 5); return;
      case 'hay_block_side': use('log', '#c9a51f'); p(0, 3, '#a5451e', 16, 1); p(0, 12, '#a5451e', 16, 1); return;
      case 'composter_side': use('noise', '#7b4f2a'); for (const y of [0, 5, 10, 15]) p(0, y, '#9a6a3c', 16, 1); return;
      case 'carved_pumpkin': case 'jack_o_lantern': { use('log', '#cf7c1e'); const c = name[0] === 'j' ? '#ffe27a' : '#3a1d05'; p(3, 4, c, 3, 3); p(10, 4, c, 3, 3); p(3, 10, c, 10, 3); p(5, 10, '#cf7c1e', 2, 1); p(9, 12, '#cf7c1e', 2, 1); return; }
      case 'chest_front': case 'chest_side': case 'chest_top': use('smooth', '#a5722c'); p(1, 2, '#3f2a10', 14, 1); p(1, 2, '#3f2a10', 1, 14); p(14, 2, '#3f2a10', 1, 14); p(1, 15, '#3f2a10', 14, 1); if (name !== 'chest_top') p(1, 6, '#3f2a10', 14, 1); if (name === 'chest_front') p(7, 5, '#d8d8d8', 2, 4); return;
      case 'lantern': case 'soul_lantern': { const c = name[0] === 's' ? '#7fe3ea' : '#ffb648'; p(0, 2, '#3b4150', 6, 13); p(1, 3, c, 4, 5); p(2, 4, '#fff1c0', 2, 3); p(1, 0, '#474e60', 4, 2); p(1, 10, '#474e60', 4, 4); p(11, 1, '#474e60', 3, 11); return; }
      case 'torch': p(7, 6, '#ffd34d', 2, 2); p(7, 8, '#7d6237', 2, 8); return;
      case 'campfire_fire': [[7, 2], [6, 4], [9, 5], [5, 7], [7, 7], [10, 8], [4, 10], [8, 10], [6, 12], [10, 12]].forEach(([x, y]) => p(x, y, '#ff7a1a', 3, 4)); p(6, 9, '#ffd34d', 4, 6); p(7, 7, '#ffe9a3', 2, 6); return;
      case 'iron_bars': case 'iron_chain': for (const x of [1, 5, 7, 8, 10, 14]) p(x, 0, '#8d9094', 1, 16); p(0, 3, '#777a7e', 16, 1); p(0, 12, '#777a7e', 16, 1); return;
      case 'flower_pot': use('smooth', '#8a4a36'); return;
    }
    use('planks', '#9a7448');
  });
}

const TINT: Record<string, string> = { grass_block_top: '#91bd59', short_grass: '#91bd59', fern: '#91bd59', vine: '#77ab2f', oak_leaves: '#77ab2f', jungle_leaves: '#77ab2f', acacia_leaves: '#77ab2f', dark_oak_leaves: '#77ab2f', mangrove_leaves: '#77ab2f', birch_leaves: '#80a755', spruce_leaves: '#619961', water_still: '#3f76e4' };
const tint = (im: CanvasImageSource, col: string) => canvas((p, g) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; p(0, 0, col, 16, 16); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); });

const made = new Map<string, HTMLCanvasElement>(), urls = new Map<string, string>();
let game = new Map<string, HTMLCanvasElement>();
export const hasGameTextures = () => game.size > 0;
/** troca as texturas próprias pelas do jogo da pessoa; Map vazio volta às próprias */
export async function useGameTextures(files: Map<string, Blob>) {
  const next = new Map<string, HTMLCanvasElement>(), img = new Map<string, ImageBitmap>();
  await Promise.all([...files].map(async ([n, b]) => { try { img.set(n, await createImageBitmap(b)); } catch { /* imagem inválida fica com a textura própria */ } }));
  for (const [n, im] of img) if (n !== 'entity_chest' && im.width >= 16) { const s = im.width; const c = canvas((_, g) => g.drawImage(im, 0, 0, s, s, 0, 0, 16, 16)); next.set(n, TINT[n] ? tint(c, TINT[n]) : c); }
  const side = img.get('grass_block_side'), over = img.get('grass_block_side_overlay'), chest = img.get('entity_chest');
  if (side && over) next.set('grass_block_side', canvas((_, g) => { g.drawImage(side, 0, 0, 16, 16); g.drawImage(tint(over, '#91bd59'), 0, 0); }));
  if (chest) {
    /* o jogo guarda as faces do baú de cabeça para baixo */
    const k = chest.width / 64, face = (u: number, lock: boolean) => canvas((_, g) => { g.translate(16, 16); g.rotate(Math.PI); g.drawImage(chest, u * k, 33 * k, 14 * k, 9 * k, 1, 0, 14, 9); g.drawImage(chest, u * k, 14 * k, 14 * k, 5 * k, 1, 9, 14, 5); if (lock) g.drawImage(chest, 4 * k, k, 2 * k, 4 * k, 7, 7, 2, 4); });
    next.set('chest_front', face(42, true)); next.set('chest_side', face(0, false)); next.set('chest_top', canvas((_, g) => g.drawImage(chest, 28 * k, 0, 14 * k, 14 * k, 1, 1, 14, 14)));
  }
  game = next; urls.clear();
}
export function texture(name: string): HTMLCanvasElement {
  const icon = /^(.+lantern|lantern)_icone$/.exec(name);
  if (icon) { const l = texture(icon[1]); return canvas((_, g) => { g.drawImage(l, 0, 2, 6, 7, 3, 6, 10, 10); g.drawImage(l, 1, 0, 4, 2, 5, 3, 6, 3); g.drawImage(l, 11, 1, 3, 2, 6, 0, 4, 3); }); }
  const g = game.get(name); if (g) return g;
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

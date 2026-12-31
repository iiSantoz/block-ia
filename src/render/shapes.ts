import { baseOf, parseBlock, shapeOf, SPECIAL, type Shape } from '../core/blocks';
import { DIRS, OPPOSITE } from '../core/commands';
import { hasGameTextures, textureOf } from './textures';

/** faces na ordem +x -x +z -z cima baixo; uv = [esq, topo, dir, base] em 16 avos */
type UV = [number, number, number, number];
export interface Box { a: [number, number, number]; b: [number, number, number]; t: string[]; uv?: UV[] }
export interface Info { id: string; st: Record<string, string>; shape: Shape; full: boolean }
const cache = new Map<string, Info>();
export function info(b: string): Info {
  let i = cache.get(b); if (i) return i;
  const { id, st } = parseBlock(b)!, shape = shapeOf(id);
  i = { id, st, shape, full: shape === 'cube' || shape === 'log' }; cache.set(b, i); return i;
}
const FI: Record<string, number> = { east: 0, west: 1, south: 2, north: 3 };
const all = (t: string) => [t, t, t, t, t, t];
const box = (x: number, y: number, z: number, X: number, Y: number, Z: number, t: string | string[], uv?: UV[]): Box => ({ a: [x / 16, y / 16, z / 16], b: [X / 16, Y / 16, Z / 16], t: typeof t === 'string' ? all(t) : t, uv });

/** textura principal: ícones e planta */
export function mainTexture(id: string, top = false): string {
  const s = shapeOf(id);
  if (SPECIAL[id]) return top ? SPECIAL[id][2] : SPECIAL[id][4] ?? SPECIAL[id][1];
  if (s === 'log') { const l = id.replace(/_wood$/, '_log').replace(/_hyphae$/, '_stem'); /* "_wood" tem casca nos 6 lados */ return top && l === id ? l + '_top' : l; }
  if (s === 'door') return id + '_bottom'; if (s === 'trapdoor' || s === 'leaves' || s === 'ladder') return id;
  if (s === 'chest') return top ? 'chest_top' : 'chest_front'; if (s === 'bed') return id + '_head_up'; if (s === 'carpet') return id.replace('_carpet', '_wool');
  if (s === 'campfire') return id === 'soul_campfire' ? 'soul_campfire_fire' : 'campfire_fire'; if (s === 'crop') return id + (id === 'wheat' ? '_stage7' : '_stage3'); if (id === 'sweet_berry_bush') return id + '_stage3';
  if (s === 'prop') return PROPS[id][0]; if (FRONT[id]) return top ? FRONT[id][3] : FRONT[id][0]; if (PART[id]) return PART[id]; if (id.endsWith('_sign')) return 'icone_placa';
  if (s === 'lantern') return id + '_icone';
  if (s === 'pot') return id === 'flower_pot' ? id : id.slice(7); if (s === 'stand') return 'oak_planks'; if (s === 'lectern') return 'lectern_front'; if (s === 'torch') return 'torch'; if (s === 'water') return id === 'lava' ? 'lava_still' : 'water_still';
  if (id === 'farmland') return 'farmland_moist'; if (id === 'dirt_path') return 'dirt_path_top'; if (id === 'glass_pane') return 'glass'; if (id.endsWith('_stained_glass_pane')) return id.slice(0, -5);
  const root = id.replace(/_(stairs|slab|fence_gate|fence|wall|button|pressure_plate)$/, ''); return root === id ? id : baseOf(root) ?? id;
}
/* blocos de profissão montados com caixas e texturas de materiais que já existem: [ícone, caixas] */
const PROPS: Record<string, [string, (x: boolean) => Box[]]> = {
  brewing_stand: ['gold_block', () => [box(1, 0, 1, 7, 2, 7, 'cobblestone'), box(9, 0, 1, 15, 2, 7, 'cobblestone'), box(5, 0, 9, 11, 2, 15, 'cobblestone'), box(7, 0, 7, 9, 14, 9, 'gold_block'), box(2, 9, 7, 14, 10, 9, 'gray_concrete'), box(2, 3, 6, 5, 8, 9, 'red_stained_glass'), box(11, 3, 6, 14, 8, 9, 'red_stained_glass')]],
  enchanting_table: ['obsidian', () => [box(0, 0, 0, 16, 11, 16, [...Array(4).fill('enchanting_table_side|obsidian'), 'obsidian', 'obsidian']), box(0, 11, 0, 16, 12, 16, [...Array(4).fill('enchanting_table_side|red_wool'), 'enchanting_table_top|red_wool', 'red_wool']), box(4, 14, 5, 12, 15, 11, 'white_wool')]],
  anvil: ['gray_concrete', x => [box(2, 0, 2, 14, 4, 14, 'anvil|gray_concrete'), x ? box(4, 4, 6, 12, 10, 10, 'anvil|gray_concrete') : box(6, 4, 4, 10, 10, 12, 'anvil|gray_concrete'), x ? box(0, 10, 3, 16, 16, 13, 'anvil|gray_concrete') : box(3, 10, 0, 13, 16, 16, 'anvil|gray_concrete')]],
  stonecutter: ['smooth_stone', x => [box(0, 0, 0, 16, 9, 16, ['stonecutter_side|stone_bricks', 'stonecutter_side|stone_bricks', 'stonecutter_side|stone_bricks', 'stonecutter_side|stone_bricks', 'stonecutter_top|smooth_stone', 'stonecutter_bottom|smooth_stone']), x ? box(1, 9, 7.5, 15, 15, 8.5, 'iron_block') : box(7.5, 9, 1, 8.5, 15, 15, 'iron_block')]],
  grindstone: ['smooth_stone', x => (x ? [box(2, 0, 6, 4, 10, 10, 'dark_oak_planks'), box(12, 0, 6, 14, 10, 10, 'dark_oak_planks'), box(4, 4, 2, 12, 16, 14, 'grindstone_side|smooth_stone')] : [box(6, 0, 2, 10, 10, 4, 'dark_oak_planks'), box(6, 0, 12, 10, 10, 14, 'dark_oak_planks'), box(2, 4, 4, 14, 16, 12, 'grindstone_side|smooth_stone')])],
  /* fica no encontro de 4 blocos: o desenho começa neste e avança para +x e +z */
  hopper_minecart: ['icone_funil', () => [box(9, 0, 8, 23, 2, 24, 'gray_concrete'), box(9, 2, 8, 23, 10, 10, 'iron_block'), box(9, 2, 22, 23, 10, 24, 'iron_block'), box(9, 2, 10, 11, 10, 22, 'iron_block'), box(21, 2, 10, 23, 10, 22, 'iron_block'), box(11, 5, 10, 21, 12, 22, 'gray_concrete')]],
  decorated_pot: ['vaso_decorado', () => [box(1, 0, 1, 15, 13, 15, 'vaso_decorado'), box(5, 13, 5, 11, 14, 11, 'vaso_decorado'), box(4, 14, 4, 12, 16, 12, 'vaso_decorado')]],
  turtle_egg: ['ovo_tartaruga', () => [box(5, 0, 5, 10, 7, 10, 'ovo_tartaruga')]],
  flowering_azalea: ['flowering_azalea_leaves', () => [box(7, 0, 7, 9, 6, 9, 'spruce_log'), box(0, 6, 0, 16, 16, 16, 'flowering_azalea_leaves')]],
  potted_flowering_azalea_bush: ['flowering_azalea_leaves', () => [box(5, 0, 5, 11, 6, 11, 'flower_pot'), box(7, 6, 7, 9, 8, 9, 'spruce_log'), box(3, 8, 3, 13, 16, 13, 'flowering_azalea_leaves')]],
  cauldron: ['gray_concrete', () => [box(0, 3, 0, 2, 16, 16, 'cauldron_side|gray_concrete'), box(14, 3, 0, 16, 16, 16, 'cauldron_side|gray_concrete'), box(2, 3, 0, 14, 16, 2, 'cauldron_side|gray_concrete'), box(2, 3, 14, 14, 16, 16, 'cauldron_side|gray_concrete'), box(2, 3, 2, 14, 4, 14, 'cauldron_side|gray_concrete'), box(2, 11, 2, 14, 12, 14, 'water_still'), ...[[0, 0], [12, 0], [0, 12], [12, 12]].map(([a, b]) => box(a, 0, b, a + 4, 3, b + 4, 'cauldron_side|gray_concrete'))]],
  bell: ['gold_block', () => [box(5, 6, 5, 11, 13, 11, 'gold_block'), box(4, 4, 4, 12, 6, 12, 'gold_block'), box(7, 13, 7, 9, 16, 9, 'dark_oak_planks')]],
  scaffolding: ['bamboo_planks', () => [box(0, 14, 0, 16, 16, 16, 'bamboo_planks'), ...[[0, 0], [14, 0], [0, 14], [14, 14]].map(([a, b]) => box(a, 0, b, a + 2, 14, b + 2, 'bamboo_planks'))]],
};
/* peças que apontam para um lado: [frente, trás, lados, cima e baixo, frente quando aponta para cima ou para baixo] */
const FRONT: Record<string, [string, string, string, string, string]> = {
  piston: ['piston_top', 'piston_bottom', 'piston_side', 'piston_side', 'piston_top'], sticky_piston: ['piston_top_sticky', 'piston_bottom', 'piston_side', 'piston_side', 'piston_top_sticky'],
  observer: ['observer_front', 'observer_back', 'observer_side', 'observer_top', 'observer_front'], dispenser: ['dispenser_front', 'furnace_side', 'furnace_side', 'furnace_top', 'dispenser_front_vertical'], dropper: ['dropper_front', 'furnace_side', 'furnace_side', 'furnace_top', 'dropper_front_vertical'],
};
PROPS.lava_cauldron = ['gray_concrete', x => PROPS.cauldron[1](x).map(b => (b.t[4] === 'water_still' ? box(2, 14, 2, 14, 15, 14, 'lava_still') : b))];
const PART: Record<string, string> = { redstone_wire: 'icone_po', repeater: 'icone_repetidor', comparator: 'icone_comparador', redstone_torch: 'redstone_torch', redstone_wall_torch: 'redstone_torch', lever: 'icone_alavanca', hopper: 'icone_funil', oak_wall_sign: 'icone_placa', item_frame: 'icone_moldura', rail: 'rail', powered_rail: 'powered_rail', detector_rail: 'detector_rail' };
/* giro da textura do lado para o topo dela apontar para a frente, nas faces +x -x +z -z cima baixo */
const SPIN: Record<string, number[]> = { up: [0, 0, 0, 0, 0, 0], down: [180, 180, 180, 180, 0, 0], east: [0, 0, 90, 270, 90, 90], west: [0, 0, 270, 90, 270, 270], south: [270, 90, 0, 0, 180, 0], north: [90, 270, 0, 0, 0, 180] };
function pointed(id: string, f = 'up'): Box[] {
  const [front, back, side, cap, tall] = FRONT[id], at = ({ ...FI, up: 4, down: 5 } as Record<string, number>)[f] ?? 4, upright = at > 3, turns = id.endsWith('piston') || id === 'observer';
  return [box(0, 0, 0, 16, 16, 16, [0, 1, 2, 3, 4, 5].map(k => { if (k === at) return upright ? tall : front; if (k === (at ^ 1)) return upright && !turns ? cap : back; const t = !upright && k > 3 ? cap : upright && !turns ? cap : side, r = turns ? SPIN[f][k] : 0; return r ? `${t}@${r}` : t; }))];
}
/** gira caixas em volta do centro, de 90 em 90 graus; a 1ª posição olha para o norte */
const spun = (o: Box[], dir: string): Box[] => { const n = ['north', 'east', 'south', 'west'].indexOf(dir); for (let i = 0; i < n; i++) o = o.map(({ a, b, t }) => ({ a: [1 - b[2], a[1], a[0]], b: [1 - a[2], b[1], b[0]], t: [t[3], t[2], t[0], t[1], t[4], t[5]], uv: o[0].uv })); return n > 0 ? o.map(q => ({ ...q, t: q.t.map((t, k) => (k === 4 && /^(repeater|comparator|redstone_dust)/.test(t) ? `${t}@${n * 90}` : t)) })) : o; };
function redstone(id: string, st: Record<string, string>, near: (dx: number, dz: number) => Info | undefined): Box[] {
  const f = st.facing ?? 'north', R = 'fio_redstone', stick = 'oak_planks', stone = 'cobblestone', tip = 'redstone_block';
  if (id === 'redstone_wire') {
    const on = Object.keys(DIRS).filter(k => (st[k] ? st[k] !== 'none' : near(...DIRS[k])?.shape === 'redstone')), o = on.length === 2 && OPPOSITE[on[0]] === on[1] ? [] : [box(5, 0, 5, 11, 0.6, 11, R)];
    const lines = on.length === 1 ? [on[0], OPPOSITE[on[0]]] : on;
    /* com as texturas do jogo, o fio é o desenho dele deitado no chão */
    if (hasGameTextures()) { const dot = o.length ? [box(0, 0, 0, 16, 0.25, 16, 'redstone_dust_dot')] : []; for (const k of lines) dot.push(...spun([box(0, 0, 0, 16, 0.2, 8, 'redstone_dust_line0'), ...(st[k] === 'up' ? [box(0, 0, 0, 16, 16, 0.2, 'redstone_dust_line0')] : [])], k)); return dot; }
    for (const k of lines) o.push(...spun([box(7, 0, 0, 9, 0.5, 8, R), ...(st[k] === 'up' ? [box(7, 0, 0, 9, 16, 0.5, R)] : [])], k)); return o;
  }
  if (id === 'repeater') { const z = 4 + 2 * Number(st.delay ?? 1); return spun([box(0, 0, 0, 16, 2, 16, ['smooth_stone', 'smooth_stone', 'smooth_stone', 'smooth_stone', 'repeater', 'smooth_stone']), box(7, 2, 2, 9, 6, 4, stick), box(7, 6, 2, 9, 8, 4, tip), box(7, 2, z, 9, 6, z + 2, stick), box(7, 6, z, 9, 8, z + 2, tip)], OPPOSITE[f]); }
  if (id === 'comparator') return spun([box(0, 0, 0, 16, 2, 16, ['smooth_stone', 'smooth_stone', 'smooth_stone', 'smooth_stone', 'comparator', 'smooth_stone']), box(7, 2, 2, 9, 5, 4, tip), ...[4, 10].flatMap(x => [box(x, 2, 11, x + 2, 6, 13, stick), box(x, 6, 11, x + 2, 8, 13, tip)])], OPPOSITE[f]);
  if (id === 'redstone_torch') return [box(7, 0, 7, 9, 8, 9, stick), box(7, 8, 7, 9, 10, 9, tip)];
  if (id === 'redstone_wall_torch') return spun([box(7, 3, 12, 9, 11, 14, stick), box(7, 11, 12, 9, 13, 14, tip), box(7, 3, 14, 9, 5, 16, stick)], f);
  if (id === 'lever') { const on = st.powered === 'true'; if (st.face === 'ceiling') return spun([box(5, 13, 4, 11, 16, 12, stone), box(7, 5, on ? 9 : 5, 9, 13, on ? 11 : 7, stick)], f); if (st.face === 'floor') return spun([box(5, 0, 4, 11, 3, 12, stone), box(7, 3, on ? 9 : 5, 9, 11, on ? 11 : 7, stick)], f); return spun([box(5, 4, 13, 11, 12, 16, stone), box(7, on ? 4 : 10, 5, 9, on ? 6 : 12, 13, stick)], f); }
  if (id === 'hopper') { const H = 'hopper_outside|gray_concrete'; return [box(0, 10, 0, 16, 11, 16, H), box(0, 11, 0, 2, 16, 16, H), box(14, 11, 0, 16, 16, 16, H), box(2, 11, 0, 14, 16, 2, H), box(2, 11, 14, 14, 16, 16, H), box(4, 4, 4, 12, 10, 12, H), ...(DIRS[f] && st.facing ? spun([box(6, 4, 0, 10, 8, 4, H)], f) : [box(6, 0, 6, 10, 4, 10, H)])]; }
  if (id === 'item_frame') return spun([box(2, 2, 15, 14, 14, 16, 'birch_planks'), box(3, 3, 14.9, 13, 13, 15, ['moldura', 'moldura', 'moldura', st.item ? 'moldura_' + st.item : 'moldura', 'moldura', 'moldura'], Array(6).fill([0, 0, 16, 16]))], f);
  /* placa em pé: "rotation" de 0 (olha para o sul) a 15; na diagonal, a tábua é feita de degraus finos */
  if (!id.endsWith('_wall_sign')) {
    const w = baseOf(id.replace(/_sign$/, '')) ?? 'oak_planks', r = Math.round(Number(st.rotation ?? 0) / 2) % 4, post = box(7.3, 0, 7.3, 8.7, 9, 8.7, w);
    if (r === 0) return [post, box(0, 9, 7.3, 16, 16, 8.7, w)]; if (r === 2) return [post, box(7.3, 9, 0, 8.7, 16, 16, w)];
    return [post, ...Array.from({ length: 11 }, (_, k) => { const x = 2.3 + k * 1.04, z = r === 1 ? x : 14.7 - x; return box(x, 9, z, x + 1.3, 16, z + 1.3, w); })];
  }
  return spun([box(0, 4, 14, 16, 12, 16, baseOf(id.replace(/_wall_sign$/, '')) ?? 'oak_planks')], f);
}
/** metade alta da escada: reta, ou virando canto para fora (outer) e para dentro (inner), como no jogo */
function corner(shape: string | undefined, dx: number, dz: number): [number, number, number, number][] {
  const half = (x: number, z: number): [number, number, number, number] => [x > 0 ? 8 : 0, z > 0 ? 8 : 0, x < 0 ? 8 : 16, z < 0 ? 8 : 16], m = /^(inner|outer)_(left|right)$/.exec(shape ?? '');
  if (!m) return [half(dx, dz)]; const k = m[2] === 'left' ? 1 : -1, sx = dz * k, sz = -dx * k;
  return m[1] === 'outer' ? [half(dx + sx, dz + sz)] : [half(dx, dz), half(sx - dx, sz - dz)];
}
const LINKS: Shape[] = ['pane', 'fence', 'wall', 'gate', 'glass'];
export function boxes(i: Info, near: (dx: number, dz: number) => Info | undefined): Box[] {
  const { id, st, shape: s } = i, t = mainTexture(id), f = st.facing;
  const link = (k: string) => { const [dx, dz] = DIRS[k], n = near(dx, dz); return !!n && (n.full || (LINKS.includes(n.shape) && (s === 'pane') === (n.shape === 'pane' || n.shape === 'glass'))); };
  const arm = (k: string, w: number, y: number, Y: number, core: number) => { const [dx, dz] = DIRS[k]; return box(dx > 0 ? 8 + core : dx < 0 ? 0 : 8 - w, y, dz > 0 ? 8 + core : dz < 0 ? 0 : 8 - w, dx < 0 ? 8 - core : dx > 0 ? 16 : 8 + w, Y, dz < 0 ? 8 - core : dz > 0 ? 16 : 8 + w, t); };
  const edge = (side: string, w: number, y = 0, Y = 16, m = 0) => { const [dx, dz] = DIRS[side] ?? DIRS.north; return box(dx > 0 ? 16 - w : m, y, dz > 0 ? 16 - w : m, dx < 0 ? w : 16 - m, Y, dz < 0 ? w : 16 - m, t); };
  switch (s) {
    case 'log': { const e = mainTexture(id, true), h = t + '@90'; return [box(0, 0, 0, 16, 16, 16, st.axis === 'x' ? [e, e, h, h, h, h] : st.axis === 'z' ? [h, h, e, e, t, t] : [t, t, t, t, e, e])]; }
    case 'stairs': { const [dx, dz] = DIRS[f] ?? DIRS.north, u = st.half === 'top' ? 8 : 0; return [box(0, u, 0, 16, u + 8, 16, t), ...corner(st.shape, dx, dz).map(([x, z, X, Z]) => box(x, 8 - u, z, X, 16 - u, Z, t)), ...(st.waterlogged === 'true' ? [box(dx < 0 ? 8 : 0, 8 - u, dz < 0 ? 8 : 0, dx > 0 ? 8 : 16, 15 - u, dz > 0 ? 8 : 16, 'water_still')] : [])]; }
    case 'rail': { const up = /^ascending_(\w+)$/.exec(st.shape ?? '')?.[1], x = st.shape === 'east_west' || up === 'east' || up === 'west', turn = ({ south_east: 0, south_west: 90, north_west: 180, north_east: 270 } as Record<string, number>)[st.shape ?? ''], T = turn !== undefined ? `rail_corner@${turn}` : x ? id + '@90' : id;
      if (!up) return [box(0, 0, 0, 16, 0.6, 16, T)];
      /* a subida é feita de degraus finos */
      return Array.from({ length: 16 }, (_, k) => { const y = (up === 'east' || up === 'south' ? k : 15 - k) + 1; return x ? box(k, y - 1, 0, k + 1, y, 16, T, [[0, 0, 16, 1], [0, 0, 16, 1], [k, 0, k + 1, 1], [k, 0, k + 1, 1], [k, 0, k + 1, 16], [k, 0, k + 1, 16]]) : box(0, y - 1, k, 16, y, k + 1, T, [[k, 0, k + 1, 1], [k, 0, k + 1, 1], [0, k, 16, k + 1], [0, k, 16, k + 1], [0, k, 16, k + 1], [0, k, 16, k + 1]]); }); }
    case 'slab': return [st.type === 'double' ? box(0, 0, 0, 16, 16, 16, t) : box(0, st.type === 'top' ? 8 : 0, 0, 16, st.type === 'top' ? 16 : 8, 16, t), ...(st.waterlogged === 'true' && st.type !== 'top' ? [box(0, 8, 0, 16, 14, 16, 'water_still')] : [])];
    case 'trapdoor': return [st.open === 'true' ? edge(OPPOSITE[f] ?? 'south', 3) : st.half === 'top' ? box(0, 13, 0, 16, 16, 16, t) : box(0, 0, 0, 16, 3, 16, t)];
    case 'door': { t.length; const d = edge(OPPOSITE[f] ?? 'south', 3); d.t = all(id + (st.half === 'upper' ? '_top' : '_bottom')); return [d]; }
    case 'ladder': return [edge(OPPOSITE[f] ?? 'north', 1)];
    case 'button': return [f && st.face !== 'floor' && st.face !== 'ceiling' ? edge(OPPOSITE[f], 2, 6, 10, 5) : box(5, 0, 6, 11, 2, 10, t)];
    case 'plate': return [box(1, 0, 1, 15, 1, 15, t)]; case 'carpet': return [box(0, 0, 0, 16, 1, 16, t)];
    case 'fence': { const r = [box(6, 0, 6, 10, 16, 10, t)]; for (const k in DIRS) if (link(k)) r.push(arm(k, 1, 6, 9, 2), arm(k, 1, 12, 15, 2)); return r; }
    case 'wall': { const r = [box(4, 0, 4, 12, 16, 12, t)]; for (const k in DIRS) if (link(k)) r.push(arm(k, 3, 0, 14, 4)); return r; }
    case 'pane': { const k = Object.keys(DIRS).filter(link); const use = k.length ? k : Object.keys(DIRS); return [box(7, 0, 7, 9, 16, 9, t), ...use.map(d => arm(d, 1, 0, 16, 1))]; }
    case 'gate': { const x = f !== 'east' && f !== 'west', g = (a: number, y: number, A: number, Y: number) => (x ? box(a, y, 7, A, Y, 9, t) : box(7, y, a, 9, Y, A, t)); return [g(0, 5, 2, 16), g(14, 5, 16, 16), ...(st.open === 'true' ? (x ? [box(0, 6, 9, 2, 15, 16, t), box(14, 6, 9, 16, 15, 16, t)] : [box(9, 6, 0, 16, 15, 2, t), box(9, 6, 14, 16, 15, 16, t)]) : [g(2, 6, 14, 9), g(2, 12, 14, 15), g(6, 9, 10, 12)])]; }
    case 'lantern': { const y = st.hanging === 'true' ? 1 : 0, S: UV = [0, 2, 6, 9], U: UV = [0, 9, 6, 15], K: UV = [1, 0, 5, 2], V: UV = [1, 10, 5, 14], r = [box(5, y, 5, 11, y + 7, 11, id, [S, S, S, S, U, U]), box(6, y + 7, 6, 10, y + 9, 10, id, [K, K, K, K, V, V])]; if (y) { const c: UV = [11, 1, 14, 7], C = [c, c, c, c, c, c]; r.push(box(6.5, 10, 8, 9.5, 16, 8, id, C), box(8, 10, 6.5, 8, 16, 9.5, id, C)); } return r; }
    case 'torch': return [box(7, 0, 7, 9, 10, 9, 'torch', [[7, 6, 9, 16], [7, 6, 9, 16], [7, 6, 9, 16], [7, 6, 9, 16], [7, 6, 9, 8], [7, 14, 9, 16]])];
    case 'chest': {
      const x = f === 'east' || f === 'west', dupla = st.type === 'left' || st.type === 'right', w = [0, 1, 2, 3].map(k => (k === (FI[f] ?? 2) && !dupla ? 'chest_front' : 'chest_side')), T = [...w, 'chest_top', 'chest_top'];
      if (!dupla) return [box(1, 0, 1, 15, 14, 15, id === 'ender_chest' ? T.map(t => `${t.replace('chest', 'ender')}|${t}`) : T)];
      /* baú duplo, como no jogo: a metade esquerda se junta à do lado direito de quem abre. A emenda não tem beirada e o fecho fica no meio */
      const max = (st.type === 'left') === (f === 'north' || f === 'east'), a = max ? 1 : 0, b = max ? 16 : 15, near: UV = [1, 2, 14, 16], far: UV = [2, 2, 15, 16], end: UV = [1, 2, 15, 16], m = max ? near : far, n = max ? far : near, h = max ? 15 : 0, F = f === 'south' || f === 'east' ? 15 : 0;
      return x ? [box(1, 0, a, 15, 14, b, T, [n, m, end, end, max ? [1, 1, 15, 14] : [1, 2, 15, 15], end]), box(F, 7, h, F + 1, 11, h + 1, 'iron_block')] : [box(a, 0, 1, b, 14, 15, T, [end, end, m, n, max ? [1, 1, 14, 15] : [2, 1, 15, 15], end]), box(h, 7, F, h + 1, 11, F + 1, 'iron_block')];
    }
    case 'bed': {
      const head = st.part === 'head', turn = ({ north: 0, east: 1, south: 2, west: 3 } as Record<string, number>)[f] ?? 0, p = id + (head ? '_head' : '_foot'), ring = ['north', 'east', 'south', 'west'], faces: string[] = [];
      const base: Record<string, string> = { north: head ? 'bed_head_north' : p + '_east', south: head ? p + '_east' : id + '_foot_south', east: p + '_east', west: p + '_west' };
      for (const k in base) faces[FI[ring[(ring.indexOf(k) + turn) % 4]]] = base[k];
      const [dx, dz] = DIRS[f] ?? DIRS.north, k = head ? 1 : -1, legs = [[0, 0], [13, 0], [0, 13], [13, 13]].filter(([x, z]) => (dx ? (x > 0) === dx * k > 0 : (z > 0) === dz * k > 0));
      return [box(0, 3, 0, 16, 9, 16, [...faces, turn ? `${p}_up@${turn * 90}` : p + '_up', 'bed_down']), ...legs.map(([x, z]) => box(x, 0, z, x + 3, 3, z + 3, [...faces, 'oak_planks', 'oak_planks']))];
    }
    case 'campfire': {
      const L = st.lit === 'false' ? 'campfire_log' : 'campfire_log_lit', C = 'campfire_log', e: UV = [0, 4, 4, 8], l: UV = [0, 0, 16, 4], r: UV = [12, 0, 16, 16], o: Box[] = [];
      for (const z of [1, 11]) o.push(box(0, 0, z, 16, 4, z + 4, [C, C, L, L, C, C], [e, e, l, l, l, l]));
      for (const x of [1, 11]) o.push(box(x, 3, 0, x + 4, 7, 16, [L, L, C, C, C + '@90', C + '@90'], [l, l, e, e, r, r]));
      const a: UV = [0, 15, 16, 16], g: UV = [0, 8, 16, 14]; o.push(box(0, 0, 5, 16, 1, 11, L, [a, a, a, a, g, g])); return o;
    }
    case 'low': { const side = id === 'dirt_path' ? 'dirt_path_side' : 'dirt'; return [box(0, 0, 0, 16, 15, 16, [side, side, side, side, t, 'dirt'])]; }
    case 'water': return [box(0, 0, 0, 16, st.level === '8' ? 16 : 14 - 1.6 * Number(st.level ?? 0), 16, t)];
    case 'redstone': return redstone(id, st, near);
    case 'pot': return [box(5, 0, 5, 11, 6, 11, 'flower_pot')];
    case 'stand': return [box(2, 0, 2, 14, 1, 14, 'smooth_stone'), box(7, 1, 7, 9, 16, 9, t), box(3, 11, 7, 13, 13, 9, t), box(5, 14, 5, 11, 16, 11, 'brown_wool')];
    case 'lectern': { const w = [0, 1, 2, 3].map(k => (k === FI[OPPOSITE[f] ?? 'north'] ? 'lectern_front' : 'lectern_sides')); return [box(0, 0, 0, 16, 2, 16, [...Array(4).fill('lectern_base'), 'lectern_base', 'oak_planks']), box(4, 2, 4, 12, 13, 12, [...w, 'lectern_top', 'lectern_top']), box(1, 12, 1, 15, 16, 15, 'lectern_top')]; }
    case 'chain': { if (st.axis === 'x' || st.axis === 'z') { const H: UV = [0, 0, 16, 16], c = 'corrente'; return st.axis === 'x' ? [box(0, 6.5, 8, 16, 9.5, 8, c, Array(6).fill(H)), box(0, 8, 6.5, 16, 8, 9.5, c, Array(6).fill(H))] : [box(8, 6.5, 0, 8, 9.5, 16, c, Array(6).fill(H)), box(6.5, 8, 0, 9.5, 8, 16, c + '@90', Array(6).fill(H))]; } const A: UV = [0, 0, 3, 16], B: UV = [3, 0, 6, 16]; return [box(6.5, 0, 8, 9.5, 16, 8, 'iron_chain', [A, A, A, A, A, A]), box(8, 0, 6.5, 8, 16, 9.5, 'iron_chain', [B, B, B, B, B, B])]; }
    case 'prop': return PROPS[id][1](f !== 'east' && f !== 'west');
    case 'cross': case 'crop': return [];
  }
  if (id === 'composter') return [box(0, 0, 0, 16, 16, 16, ['composter_side', 'composter_side', 'composter_side', 'composter_side', 'composter_top', 'composter_bottom']), box(1, 1, 1, 15, 13, 15, 'composter_compost')];
  if (FRONT[id]) return pointed(id, f);
  const sp = SPECIAL[id]; if (sp) { const w = [1, 1, 1, 1].map((_, k) => (sp[4] && k === (FI[f] ?? 2) ? sp[4] : sp[1])); return [box(0, 0, 0, 16, 16, 16, [...w, sp[2], sp[3]])]; }
  return [box(0, 0, 0, 16, 16, 16, t)];
}

/* recorte do ícone, para escada não parecer tábua */
const CUT: Partial<Record<Shape, number[][]>> = {
  stairs: [[0, 8, 16, 8], [8, 0, 8, 8]], slab: [[0, 8, 16, 8]], carpet: [[0, 12, 16, 4]], plate: [[1, 12, 14, 3]], button: [[5, 6, 6, 4]], wall: [[4, 0, 8, 16], [0, 3, 16, 13]],
  fence: [[2, 0, 4, 16], [10, 0, 4, 16], [0, 3, 16, 3], [0, 9, 16, 3]], gate: [[0, 2, 2, 12], [14, 2, 2, 12], [2, 4, 12, 3], [2, 10, 12, 3], [6, 7, 4, 3]], lectern: [[1, 0, 14, 4], [4, 4, 8, 10], [0, 14, 16, 2]], stand: [[7, 1, 2, 13], [3, 4, 10, 2], [2, 13, 12, 3]],
};
const icons = new WeakMap<HTMLCanvasElement, Map<Shape, string>>();
export function iconUrl(id: string): string {
  const s = shapeOf(id), c = textureOf(mainTexture(id)); let m = icons.get(c); if (!m) icons.set(c, (m = new Map()));
  let u = m.get(s); if (u) return u; const cut = CUT[s];
  if (!cut) u = c.toDataURL(); else { const k = document.createElement('canvas'); k.width = k.height = 16; const g = k.getContext('2d')!; for (const [x, y, w, h] of cut) g.drawImage(c, x, y, w, h, x, y, w, h); u = k.toDataURL(); }
  m.set(s, u); return u;
}

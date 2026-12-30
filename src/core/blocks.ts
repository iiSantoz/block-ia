export interface BlockState { id: string; st: Record<string, string> }
export type Shape = 'cube' | 'log' | 'stairs' | 'slab' | 'fence' | 'gate' | 'wall' | 'pane' | 'trapdoor' | 'door' | 'button' | 'plate' | 'lantern' | 'torch' | 'chest' | 'bed' | 'carpet' | 'campfire' | 'cross' | 'crop' | 'low' | 'leaves' | 'glass' | 'water' | 'pot' | 'stand' | 'ladder' | 'chain' | 'lectern' | 'prop' | 'redstone' | 'rail';
/** padrão usado para desenhar a textura própria */
export type Pattern = 'planks' | 'log' | 'cobble' | 'bricks' | 'tiles' | 'noise' | 'polished' | 'wool' | 'smooth' | 'glass' | 'leaves';

export const WOODS: Record<string, [string, string, string]> = {
  oak: ['carvalho', '#b08f55', '#6d5636'], spruce: ['abeto', '#765632', '#3a2613'], birch: ['bétula', '#c8b77a', '#d8d5cb'],
  jungle: ['selva', '#a5785a', '#574a1f'], acacia: ['acácia', '#ad5d32', '#686058'], dark_oak: ['carvalho-escuro', '#45301a', '#3b2b16'],
  mangrove: ['mangue', '#773934', '#53432a'], cherry: ['cerejeira', '#e2b4ac', '#3a2231'], pale_oak: ['carvalho-pálido', '#e4dad8', '#7a706c'],
  crimson: ['carmesim', '#6a344b', '#5c1a1e'], warped: ['distorcido', '#2c6a66', '#17433f'], bamboo: ['bambu', '#c3ad51', '#7f8f3a'],
};
/* [masculino, feminino, cor] */
export const COLORS: Record<string, [string, string, string]> = {
  white: ['branco', 'branca', '#e9ecec'], light_gray: ['cinza-claro', 'cinza-clara', '#8e8e86'], gray: ['cinza', 'cinza', '#3e4447'], black: ['preto', 'preta', '#15151a'],
  brown: ['marrom', 'marrom', '#724728'], red: ['vermelho', 'vermelha', '#a02722'], orange: ['laranja', 'laranja', '#f07613'], yellow: ['amarelo', 'amarela', '#f8c527'],
  lime: ['verde-limão', 'verde-limão', '#70b919'], green: ['verde', 'verde', '#546d1b'], cyan: ['ciano', 'ciano', '#158991'], light_blue: ['azul-claro', 'azul-clara', '#3aafd9'],
  blue: ['azul', 'azul', '#35399d'], purple: ['roxo', 'roxa', '#792aac'], magenta: ['magenta', 'magenta', '#bd44b3'], pink: ['rosa', 'rosa', '#ed8dac'],
};
type Mat = [name: string, color: string, pattern: Pattern];
export const MATS: Record<string, Mat> = {
  stone: ['Pedra', '#7d7d7d', 'noise'], cobblestone: ['Pedregulho', '#7f7f7f', 'cobble'], mossy_cobblestone: ['Pedregulho musgoso', '#6e775d', 'cobble'],
  smooth_stone: ['Pedra lisa', '#9e9e9e', 'polished'], stone_bricks: ['Tijolos de pedra', '#7a7a7a', 'bricks'], mossy_stone_bricks: ['Tijolos de pedra musgosos', '#737969', 'bricks'],
  cracked_stone_bricks: ['Tijolos de pedra rachados', '#767576', 'bricks'], chiseled_stone_bricks: ['Tijolos de pedra talhados', '#777677', 'polished'],
  andesite: ['Andesito', '#888889', 'noise'], polished_andesite: ['Andesito polido', '#848786', 'polished'], diorite: ['Diorito', '#bdbcbd', 'noise'], polished_diorite: ['Diorito polido', '#c1c1c3', 'polished'],
  granite: ['Granito', '#956756', 'noise'], polished_granite: ['Granito polido', '#9a6b59', 'polished'], tuff: ['Tufo', '#6c6d67', 'noise'], tuff_bricks: ['Tijolos de tufo', '#62675f', 'bricks'], polished_tuff: ['Tufo polido', '#626b64', 'polished'], chiseled_tuff: ['Tufo entalhado', '#5a625b', 'polished'], chiseled_tuff_bricks: ['Tijolos de tufo entalhados', '#62675f', 'bricks'], calcite: ['Calcita', '#dfe0dc', 'noise'],
  deepslate: ['Ardósia', '#505053', 'noise'], cobbled_deepslate: ['Pedregulho de ardósia', '#4d4d51', 'cobble'], polished_deepslate: ['Ardósia polida', '#484849', 'polished'], deepslate_bricks: ['Tijolos de ardósia', '#464647', 'bricks'], deepslate_tiles: ['Ladrilhos de ardósia', '#363637', 'tiles'],
  bricks: ['Tijolos', '#96614f', 'tiles'], mud_bricks: ['Tijolos de barro', '#89674f', 'tiles'], packed_mud: ['Barro compactado', '#8e6a4f', 'noise'], mud: ['Barro', '#3c393d', 'noise'],
  sandstone: ['Arenito', '#d8cb9b', 'polished'], smooth_sandstone: ['Arenito liso', '#dfd6aa', 'smooth'], cut_sandstone: ['Arenito cortado', '#d9ce9f', 'polished'], red_sandstone: ['Arenito vermelho', '#ba631d', 'polished'],
  quartz_block: ['Bloco de quartzo', '#ebe5de', 'polished'], smooth_quartz: ['Quartzo liso', '#ece6df', 'smooth'], quartz_bricks: ['Tijolos de quartzo', '#eae5dd', 'bricks'], quartz_pillar: ['Pilar de quartzo', '#ebe6e0', 'smooth'],
  prismarine: ['Prismarinho', '#639c97', 'noise'], prismarine_bricks: ['Tijolos de prismarinho', '#63ab9e', 'bricks'], dark_prismarine: ['Prismarinho escuro', '#335b4b', 'tiles'],
  nether_bricks: ['Tijolos do Nether', '#2c1518', 'tiles'], red_nether_bricks: ['Tijolos vermelhos do Nether', '#450709', 'tiles'], blackstone: ['Rocha-negra', '#2a2328', 'noise'], polished_blackstone: ['Rocha-negra polida', '#353038', 'polished'], polished_blackstone_bricks: ['Tijolos de rocha-negra polida', '#302a31', 'bricks'],
  basalt: ['Basalto', '#49484d', 'noise'], end_stone: ['Pedra do End', '#dbde9e', 'noise'], end_stone_bricks: ['Tijolos de pedra do End', '#dae0a2', 'bricks'], purpur_block: ['Bloco de púrpura', '#a97da9', 'tiles'], obsidian: ['Obsidiana', '#0f0a18', 'noise'],
  dirt: ['Terra', '#866043', 'noise'], coarse_dirt: ['Terra grossa', '#77553b', 'noise'], podzol: ['Podzol', '#5b3f18', 'noise'], grass_block: ['Bloco de grama', '#6fa843', 'noise'], moss_block: ['Bloco de musgo', '#596d2d', 'noise'], rooted_dirt: ['Terra enraizada', '#90674c', 'noise'],
  gravel: ['Cascalho', '#837f7e', 'noise'], sand: ['Areia', '#dbcfa3', 'noise'], red_sand: ['Areia vermelha', '#be6621', 'noise'], clay: ['Argila', '#a0a6b3', 'smooth'], snow_block: ['Bloco de neve', '#f9fefe', 'smooth'], ice: ['Gelo', '#91b7fd', 'smooth'], packed_ice: ['Gelo compactado', '#8db4fa', 'smooth'], blue_ice: ['Gelo azul', '#74a8f5', 'smooth'],
  iron_block: ['Bloco de ferro', '#dcdcdc', 'polished'], gold_block: ['Bloco de ouro', '#f6d03d', 'polished'], diamond_block: ['Bloco de diamante', '#62ede4', 'polished'], emerald_block: ['Bloco de esmeralda', '#2acb57', 'polished'], coal_block: ['Bloco de carvão', '#101010', 'noise'], lapis_block: ['Bloco de lápis-lazúli', '#1e438c', 'noise'], redstone_block: ['Bloco de redstone', '#af1805', 'polished'],
  copper_block: ['Bloco de cobre', '#c06b4f', 'polished'], cut_copper: ['Cobre cortado', '#bf6a50', 'tiles'], oxidized_copper: ['Cobre oxidado', '#52a284', 'polished'], oxidized_cut_copper: ['Cobre oxidado cortado', '#4f997e', 'tiles'],
  glowstone: ['Pedra luminosa', '#ab8354', 'noise'], weathered_copper_grate: ['Treliça de cobre desgastado', '#6c9a73', 'tiles'], copper_bulb: ['Lâmpada de cobre', '#c98a4e', 'polished'], sea_lantern: ['Lanterna do mar', '#acc7be', 'polished'], shroomlight: ['Cogumeluz', '#f09246', 'noise'], ochre_froglight: ['Froglight ocre', '#faf0c0', 'smooth'], redstone_lamp: ['Lâmpada de redstone', '#5f361e', 'tiles'],
  terracotta: ['Terracota', '#985e43', 'smooth'], magma_block: ['Bloco de magma', '#8f3d1a', 'noise'], netherrack: ['Netherrack', '#612626', 'noise'], soul_sand: ['Areia das almas', '#513e32', 'noise'], honey_block: ['Bloco de mel', '#fbb034', 'smooth'], dead_brain_coral_block: ['Bloco de coral-cérebro morto', '#847c78', 'cobble'], sponge: ['Esponja', '#c3c04a', 'noise'], bone_block: ['Bloco de osso', '#e5e1cf', 'smooth'],
};
/* blocos com faces próprias: [nome, lados, topo, fundo, frente?] */
export const SPECIAL: Record<string, [string, string, string, string, string?]> = {
  crafting_table: ['Bancada de trabalho', 'crafting_table_side', 'crafting_table_top', 'oak_planks', 'crafting_table_front'],
  furnace: ['Fornalha', 'furnace_side', 'furnace_top', 'furnace_top', 'furnace_front'], smoker: ['Defumador', 'smoker_side', 'smoker_top', 'smoker_bottom', 'smoker_front'], blast_furnace: ['Alto-forno', 'blast_furnace_side', 'blast_furnace_top', 'blast_furnace_top', 'blast_furnace_front'],
  bookshelf: ['Estante de livros', 'bookshelf', 'oak_planks', 'oak_planks'], barrel: ['Barril', 'barrel_side', 'barrel_top', 'barrel_bottom'], hay_block: ['Fardo de feno', 'hay_block_side', 'hay_block_top', 'hay_block_top'],
  composter: ['Composteira', 'composter_side', 'composter_top', 'composter_bottom'], pumpkin: ['Abóbora', 'pumpkin_side', 'pumpkin_top', 'pumpkin_top'], melon: ['Melancia', 'melon_side', 'melon_top', 'melon_top'],
  carved_pumpkin: ['Abóbora esculpida', 'pumpkin_side', 'pumpkin_top', 'pumpkin_top', 'carved_pumpkin'], jack_o_lantern: ['Abóbora iluminada', 'pumpkin_side', 'pumpkin_top', 'pumpkin_top', 'jack_o_lantern'],
  cartography_table: ['Mesa de cartografia', 'cartography_table_side1', 'cartography_table_top', 'dark_oak_planks'], loom: ['Tear', 'loom_side', 'loom_top', 'loom_bottom', 'loom_front'], fletching_table: ['Mesa de arqueiro', 'fletching_table_side', 'fletching_table_top', 'birch_planks'],
  smithing_table: ['Mesa de ferraria', 'smithing_table_side', 'smithing_table_top', 'smithing_table_bottom'], jukebox: ['Jukebox', 'jukebox_side', 'jukebox_top', 'jukebox_side'], note_block: ['Bloco musical', 'note_block', 'note_block', 'note_block'],
  crafter: ['Fabricador', 'crafter_east', 'crafter_top', 'crafter_bottom', 'crafter_north'], lodestone: ['Magnetita', 'lodestone_side', 'lodestone_top', 'lodestone_top'], chiseled_bookshelf: ['Estante entalhada', 'oak_planks', 'oak_planks', 'oak_planks', 'chiseled_bookshelf_occupied'], target: ['Alvo', 'target_side', 'target_top', 'target_top'], tnt: ['TNT', 'tnt_side', 'tnt_top', 'tnt_bottom'],
  grass_block: ['Bloco de grama', 'grass_block_side', 'grass_block_top', 'dirt'], beehive: ['Colmeia', 'beehive_side', 'beehive_end', 'beehive_end', 'beehive_front'], bee_nest: ['Ninho de abelhas', 'bee_nest_side', 'bee_nest_top', 'bee_nest_bottom', 'bee_nest_front'],
};
const PLANTS: Record<string, string> = {
  short_grass: 'Grama', fern: 'Samambaia', dead_bush: 'Arbusto seco', dandelion: 'Dente-de-leão', poppy: 'Papoula', blue_orchid: 'Orquídea azul', allium: 'Allium', azure_bluet: 'Azulzinha', cornflower: 'Centáurea', lily_of_the_valley: 'Lírio-do-vale', oxeye_daisy: 'Margarida',
  red_tulip: 'Tulipa vermelha', orange_tulip: 'Tulipa laranja', white_tulip: 'Tulipa branca', pink_tulip: 'Tulipa rosa', sweet_berry_bush: 'Arbusto de frutas doces', brown_mushroom: 'Cogumelo marrom', red_mushroom: 'Cogumelo vermelho', oak_sapling: 'Muda de carvalho', birch_sapling: 'Muda de bétula', spruce_sapling: 'Muda de abeto', cherry_sapling: 'Muda de cerejeira', rose_bush: 'Roseira', sugar_cane: 'Cana-de-açúcar', bamboo: 'Bambu', cave_vines: 'Frutas brilhantes', pumpkin_stem: 'Semente de abóbora', melon_stem: 'Semente de melancia', jungle_sapling: 'Muda de selva',
};
const CROPS: Record<string, string> = { wheat: 'Trigo', carrots: 'Cenouras', potatoes: 'Batatas', beetroots: 'Beterrabas' };
const MISC: Record<string, [string, Shape]> = {
  glass_pane: ['Painel de vidro', 'pane'], iron_bars: ['Barras de ferro (grade)', 'pane'], glass: ['Vidro', 'glass'], exposed_copper_bars: ['Grade de cobre exposto', 'pane'], weathered_copper_bars: ['Grade de cobre desgastado', 'pane'], copper_lantern: ['Lanterna de cobre', 'lantern'], oxidized_copper_lantern: ['Lanterna de cobre oxidado', 'lantern'], lantern: ['Lanterna', 'lantern'], soul_lantern: ['Lanterna das almas', 'lantern'], torch: ['Tocha', 'torch'], wall_torch: ['Tocha', 'torch'],
  chest: ['Baú', 'chest'], trapped_chest: ['Baú com armadilha', 'chest'], ender_chest: ['Baú do End', 'chest'], campfire: ['Fogueira', 'campfire'], soul_campfire: ['Fogueira das almas', 'campfire'], water: ['Água', 'water'], lava: ['Lava', 'water'], lava_cauldron: ['Caldeirão com lava', 'prop'], farmland: ['Terra arada', 'low'], dirt_path: ['Caminho de terra', 'low'],
  brewing_stand: ['Suporte de poções', 'prop'], enchanting_table: ['Mesa de encantamentos', 'prop'], anvil: ['Bigorna', 'prop'], stonecutter: ['Cortador de pedra', 'prop'], grindstone: ['Rebolo', 'prop'], cauldron: ['Caldeirão', 'prop'], bell: ['Sino', 'prop'], scaffolding: ['Andaime', 'prop'], turtle_egg: ['Ovo de tartaruga', 'prop'], decorated_pot: ['Vaso decorado', 'prop'], hopper_minecart: ['Carrinho com funil', 'prop'], flowering_azalea: ['Azaleia florida', 'prop'], potted_flowering_azalea_bush: ['Vaso com azaleia florida', 'prop'],
  flower_pot: ['Vaso', 'pot'], armor_stand: ['Suporte de armadura', 'stand'], ladder: ['Escada de mão', 'ladder'], lectern: ['Atril', 'lectern'], vine: ['Trepadeira', 'ladder'], glow_lichen: ['Líquen brilhante', 'ladder'], iron_chain: ['Corrente', 'chain'], chain: ['Corrente', 'chain'], iron_door: ['Porta de ferro', 'door'], iron_trapdoor: ['Alçapão de ferro', 'trapdoor'], spruce_shelf: ['Prateleira de abeto', 'trapdoor'], dark_oak_shelf: ['Prateleira de carvalho-escuro', 'trapdoor'],
  /* redstone. "facing" como no jogo: pistão, ejetor e liberador apontam para lá; o observador olha para lá; repetidor e comparador recebem o sinal de lá */
  piston: ['Pistão', 'cube'], sticky_piston: ['Pistão grudento', 'cube'], observer: ['Observador', 'cube'], dispenser: ['Ejetor', 'cube'], dropper: ['Liberador', 'cube'],
  redstone_wire: ['Pó de redstone', 'redstone'], repeater: ['Repetidor de redstone', 'redstone'], comparator: ['Comparador de redstone', 'redstone'], redstone_torch: ['Tocha de redstone', 'redstone'], redstone_wall_torch: ['Tocha de redstone (na parede)', 'redstone'],
  lever: ['Alavanca', 'redstone'], hopper: ['Funil', 'redstone'], oak_wall_sign: ['Placa de carvalho (na parede)', 'redstone'], item_frame: ['Moldura', 'redstone'], rail: ['Trilho', 'rail'], powered_rail: ['Trilho elétrico', 'rail'], detector_rail: ['Trilho detector', 'rail'],
};
const SUFFIX: [string, Shape, string][] = [
  ['_stairs', 'stairs', 'Escada de'], ['_slab', 'slab', 'Laje de'], ['_fence_gate', 'gate', 'Portão de'], ['_fence', 'fence', 'Cerca de'], ['_wall', 'wall', 'Muro de'], ['_trapdoor', 'trapdoor', 'Alçapão de'],
  ['_door', 'door', 'Porta de'], ['_button', 'button', 'Botão de'], ['_pressure_plate', 'plate', 'Placa de pressão de'], ['_wall_sign', 'redstone', 'Placa de parede de'], ['_sign', 'redstone', 'Placa de'],
];
const ALIAS: Record<string, string> = { grass: 'short_grass', tall_grass: 'short_grass', large_fern: 'fern', stone_brick: 'stone_bricks', brick: 'bricks', planks: 'oak_planks', log: 'oak_log', hay_bale: 'hay_block', cobble: 'cobblestone', wool: 'white_wool', bed: 'red_bed', path: 'dirt_path', grass_path: 'dirt_path', leaves: 'oak_leaves', chain: 'iron_chain', wheat_crops: 'wheat', wall_lantern: 'lantern' };

/** material de um derivado: stone_brick_wall → stone_bricks */
export function baseOf(root: string): string | null {
  if (WOODS[root]) return root + '_planks';
  for (const c of [root, root + 's', root + '_block']) if (MATS[c]) return c;
  return null;
}
const split = (id: string) => { for (const [suf, shape, label] of SUFFIX) if (id.endsWith(suf)) return { root: id.slice(0, -suf.length), shape, label }; return null; };
const wood = (id: string, re: RegExp) => { const m = re.exec(id); return m && WOODS[m[2]] ? m : null; };
const LOG = /^(stripped_)?(.+?)_(log|wood|stem|hyphae)$/;
const colored = (id: string) => { const m = /^(.+?)_(wool|carpet|concrete|concrete_powder|terracotta|bed|stained_glass|stained_glass_pane)$/.exec(id); return m && COLORS[m[1]] ? { c: m[1], k: m[2] } : null; };

export function knownId(raw: string): string | null {
  const id = ALIAS[raw] ?? raw;
  if (MATS[id] || SPECIAL[id] || PLANTS[id] || CROPS[id] || MISC[id] || colored(id) || wood(id, LOG)) return id;
  const w = /^()(.+)_(planks|leaves)$/.exec(id); if (w && (WOODS[w[2]] || /^(flowering_)?azalea_leaves$/.test(id))) return id;
  if (id.startsWith('potted_') && PLANTS[id.slice(7)]) return id;
  const s = split(id); return s && baseOf(s.root) ? id : null;
}
export function shapeOf(id: string): Shape {
  if (MISC[id]) return MISC[id][1];
  if (PLANTS[id]) return 'cross'; if (CROPS[id]) return 'crop'; if (id.startsWith('potted_')) return 'pot';
  if (id === 'bamboo_block' || wood(id, LOG)) return 'log'; if (id.endsWith('_leaves')) return 'leaves';
  const c = colored(id); if (c) return c.k === 'carpet' ? 'carpet' : c.k === 'bed' ? 'bed' : c.k === 'stained_glass' ? 'glass' : c.k === 'stained_glass_pane' ? 'pane' : 'cube';
  if (MATS[id] || SPECIAL[id]) return 'cube';
  return split(id)?.shape ?? 'cube';
}
export function nameOf(id: string): string {
  const fixed = MISC[id]?.[0] ?? SPECIAL[id]?.[0] ?? MATS[id]?.[0] ?? PLANTS[id] ?? CROPS[id]; if (fixed) return fixed;
  if (id.startsWith('potted_')) return 'Vaso com ' + PLANTS[id.slice(7)].toLowerCase();
  const c = colored(id);
  if (c) { const [m, f] = COLORS[c.c]; return ({ wool: `Lã ${f}`, carpet: `Carpete ${m}`, concrete: `Concreto ${m}`, concrete_powder: `Pó de concreto ${m}`, terracotta: `Terracota ${f}`, bed: `Cama ${f}`, stained_glass: `Vidro ${m}`, stained_glass_pane: `Painel de vidro ${m}` } as Record<string, string>)[c.k]; }
  const l = wood(id, LOG); if (l) return `Tronco de ${WOODS[l[2]][0]}${l[1] ? ' descascado' : ''}`;
  const w = /^(.+)_(planks|leaves)$/.exec(id); if (w) return `${w[2] === 'planks' ? 'Tábuas' : 'Folhas'} de ${WOODS[w[1]]?.[0] ?? (w[1] === 'azalea' ? 'azaleia' : w[1] === 'flowering_azalea' ? 'azaleia florida' : w[1])}`;
  const s = split(id); if (s) return `${s.label} ${WOODS[s.root]?.[0] ?? MATS[baseOf(s.root)!][0].toLowerCase()}`;
  return id;
}
const cache = new Map<string, BlockState | null>();
export function parseBlock(text: string): BlockState | null {
  const hit = cache.get(text); if (hit !== undefined) return hit;
  const m = /^(?:minecraft:)?([a-z0-9_]{1,60})(?:\[([a-z0-9_=,]{0,200})\])?$/.exec(text.trim());
  let out: BlockState | null = null;
  if (m) { const st: Record<string, string> = {}; for (const kv of (m[2] ?? '').split(',')) { const [k, v] = kv.split('='); if (k && v) st[k] = v; } out = { id: m[1], st }; }
  if (cache.size < 5000) cache.set(text, out);
  return out;
}
export const formatBlock = ({ id, st }: BlockState) => { const k = Object.keys(st).sort(); return k.length ? `${id}[${k.map(x => `${x}=${st[x]}`).join(',')}]` : id; };
/** blocos oferecidos no editor */
export const CATALOG: string[] = [
  ...Object.keys(WOODS).flatMap(w => [`${w}_planks`, ...(w === 'bamboo' ? [] : [w === 'crimson' || w === 'warped' ? `${w}_stem` : `${w}_log`]), `${w}_stairs`, `${w}_slab`, `${w}_fence`, `${w}_fence_gate`, `${w}_trapdoor`, `${w}_door`]),
  'stripped_oak_log', 'stripped_spruce_log', 'oak_leaves', 'spruce_leaves', 'birch_leaves', 'cherry_leaves', ...Object.keys(MATS).filter(m => m !== 'grass_block'), ...Object.keys(SPECIAL),
  ...['cobblestone', 'stone_brick', 'brick', 'deepslate_brick', 'andesite', 'sandstone'].flatMap(m => [`${m}_stairs`, `${m}_slab`, `${m}_wall`]), 'stone_button', 'oak_pressure_plate',
  ...Object.keys(MISC).filter(m => !['wall_torch', 'redstone_wall_torch', 'chain', 'water'].includes(m)), 'water', ...Object.keys(PLANTS), 'potted_blue_orchid', 'wheat', ...Object.keys(COLORS).flatMap(c => [`${c}_wool`, `${c}_carpet`, `${c}_concrete`, `${c}_terracotta`, `${c}_bed`, `${c}_stained_glass`]),
];

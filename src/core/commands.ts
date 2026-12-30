import type { Block, RawStep } from './types';
import { formatBlock, knownId, parseBlock, shapeOf, type BlockState } from './blocks';

export const LIMIT = 144;
export const MAX_BLOCKS = 200000;
/** acima disto a construção é "grande": o 3D não desenha as faces de dentro das partes fechadas */
export const BIG = 40000;
const MAX_VOLUME = 40000;
export const DIRS: Record<string, [number, number]> = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
export const OPPOSITE: Record<string, string> = { north: 'south', south: 'north', east: 'west', west: 'east' };
const key = (x: number, y: number, z: number) => `${x},${y},${z}`;

/**
 * set x y z bloco | fill x1 y1 z1 x2 y2 z2 bloco | walls x1 y1 z1 x2 y2 z2 bloco
 * gable x1 y z1 x2 z2 x|z escada (telhado de duas águas, com a cumeeira no eixo dado)
 */
export function runSteps(steps: RawStep[]): { blocks: Block[]; warnings: string[] } {
  const map = new Map<string, Block>(), warnings: string[] = [];
  const resolve = (text: string): BlockState | 'air' | null => {
    const b = parseBlock(text); if (!b) return null;
    if (['air', 'cave_air', 'void_air'].includes(b.id)) return 'air';
    const id = knownId(b.id); if (id) return { id, st: b.st };
    warnings.push(`Bloco desconhecido "${b.id}" virou pedra.`); return { id: 'stone', st: {} };
  };
  steps.forEach((step, s) => {
    const put = (x: number, y: number, z: number, b: BlockState | 'air') => {
      if (b === 'air') { map.delete(key(x, y, z)); return; }
      if (map.size >= MAX_BLOCKS && !map.has(key(x, y, z))) return;
      const one = (x: number, y: number, z: number, st: Record<string, string>) => { const k = key(x, y, z), t = formatBlock({ id: b.id, st }); /* bloco igual que já estava lá continua sendo da etapa que o pôs */ if (map.get(k)?.b !== t) map.set(k, { x, y, z, b: t, s }); };
      const shape = shapeOf(b.id);
      if (shape === 'door' && !b.st.half) { one(x, y, z, b.st); one(x, y + 1, z, { ...b.st, half: 'upper' }); return; }
      if (shape === 'bed' && !b.st.part) { const [dx, dz] = DIRS[b.st.facing] ?? DIRS.north; one(x, y, z, b.st); one(x + dx, y, z + dz, { ...b.st, part: 'head' }); return; }
      one(x, y, z, b.st);
    };
    for (const raw of step.commands) {
      const w = raw.trim().replace(/^\//, '').split(/\s+/), op = w[0];
      const need = ({ set: 3, setblock: 3, fill: 6, walls: 6, gable: 5 } as Record<string, number>)[op];
      const n = need ? w.slice(1, 1 + need).map(Number) : [];
      if (!need || w.length < need + 2 || n.some(v => !Number.isInteger(v) || Math.abs(v) > LIMIT)) { warnings.push(`Comando ignorado: ${raw.slice(0, 80)}`); continue; }
      const block = resolve(w[need + (op === 'gable' ? 2 : 1)] ?? '');
      if (!block) { warnings.push(`Comando ignorado: ${raw.slice(0, 80)}`); continue; }
      if (need === 3) { put(n[0], n[1], n[2], block); continue; }
      if (op === 'gable') { if (block !== 'air') gable(n, w[6], block, put); continue; }
      const [x1, x2] = [n[0], n[3]].sort((a, b) => a - b), [y1, y2] = [n[1], n[4]].sort((a, b) => a - b), [z1, z2] = [n[2], n[5]].sort((a, b) => a - b);
      if ((x2 - x1 + 1) * (y2 - y1 + 1) * (z2 - z1 + 1) > MAX_VOLUME) { warnings.push(`Comando grande demais: ${raw.slice(0, 80)}`); continue; }
      for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++)
        if (op === 'fill' || x === x1 || x === x2 || z === z1 || z === z2) put(x, y, z, block);
    }
  });
  return { blocks: [...map.values()], warnings };
}

function gable(n: number[], axis: string, block: BlockState, put: (x: number, y: number, z: number, b: BlockState) => void) {
  const alongX = axis !== 'z';
  const [a1, a2] = (alongX ? [n[0], n[3]] : [n[2], n[4]]).sort((a, b) => a - b), [c1, c2] = (alongX ? [n[2], n[4]] : [n[0], n[3]]).sort((a, b) => a - b);
  const root = block.id.replace(/_stairs$/, ''), stairs = knownId(root + '_stairs') ?? block.id, slab = knownId(root + '_slab') ?? block.id;
  for (let i = 0; c1 + i <= c2 - i; i++) for (let a = a1; a <= a2; a++) {
    const lo = c1 + i, hi = c2 - i, y = n[1] + i, at = (c: number, b: BlockState) => (alongX ? put(a, y, c, b) : put(c, y, a, b));
    if (lo === hi) at(lo, { id: slab, st: {} });
    else { at(lo, { id: stairs, st: { facing: alongX ? 'south' : 'east' } }); at(hi, { id: stairs, st: { facing: alongX ? 'north' : 'west' } }); }
  }
}
/** não entra na lista de materiais: outra metade de porta e cama, água que escorre sozinha e o que já existe no terreno (natural=true) */
export const isExtra = (b: string) => /half=upper|part=head|level=[1-8]|natural=true/.test(b);
export function countBlocks(blocks: Block[]): [string, number][] {
  const m = new Map<string, number>();
  for (const b of blocks) if (!isExtra(b.b)) { const { id, st } = parseBlock(b.b)!; m.set(id, (m.get(id) ?? 0) + (st.type === 'double' ? 2 : 1)); }
  return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

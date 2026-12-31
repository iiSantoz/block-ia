import type { Block } from './types';
import { parseBlock, shapeOf } from './blocks';
import { isExtra } from './commands';

/** "cut" é a escada ou laje no meio de uma pilastra: entra na conta, mas sozinha não forma uma */
/** de que é feito o pilar: um pilar de tronco encostado numa parede continua sendo um pilar */
const kind = (b: string) => { const id = parseBlock(b)?.id ?? '', s = id === 'bone_block' ? null : shapeOf(id); /* osso aqui é escultura */ return s === 'cube' ? 'cube' : s === 'log' ? 'log' : s === 'wall' || s === 'fence' ? 'thin' : s === 'stairs' || s === 'slab' ? 'cut' : null; };
const MIN = 3, WIDE = 3;
export const cellKey = (x: number, y: number, z: number) => `${x},${y},${z}`;
/**
 * Pilares que uma etapa manda pôr: colunas de 3 blocos ou mais, com até 3 por 3 de base e mais altas do que largas.
 * Se a etapa tem pilares, os de tronco, muro ou cerca com só 2 blocos também são contados.
 * Devolve o número de cada bloco, contando de baixo para cima.
 */
export function pillars(step: Block[]): Map<string, number> {
  const cols = new Map<string, Block[]>(); for (const b of step) if (!isExtra(b.b) && kind(b.b)) { const k = `${b.x},${b.z}`; cols.set(k, [...(cols.get(k) ?? []), b]); }
  interface Run { x: number; z: number; lo: number; hi: number; kind: string; seen?: boolean }
  const runs = new Map<string, Run[]>();
  for (const [k, list] of cols) {
    list.sort((a, b) => a.y - b.y); let from = 0;
    for (let i = 1; i <= list.length; i++) if (i === list.length || list[i].y !== list[i - 1].y + 1) {
      const part = list.slice(from, i); from = i; if (part.length < 2) continue;
      const n = { cube: 0, log: 0, thin: 0, cut: 0 }; for (const b of part) n[kind(b.b)!]++; if (n.cut * 2 >= part.length || (part.length < MIN && (n.cube || n.cut))) continue;
      const run: Run = { x: part[0].x, z: part[0].z, lo: part[0].y, hi: part[part.length - 1].y, kind: Object.entries({ ...n, cut: 0 }).sort((a, b) => b[1] - a[1])[0][0] }; runs.set(k, [...(runs.get(k) ?? []), run]);
    }
  }
  const out = new Map<string, number>(), low: Run[] = [], mark = (g: Run) => { for (let y = g.lo; y <= g.hi; y++) out.set(cellKey(g.x, y, g.z), y - g.lo + 1); };
  /* em escultura (osso, nuvem, pedra solta) a coluna está cercada de outros blocos da etapa, até nas quinas: não é pilastra */
  const cells = new Set<string>(); for (const [, list] of cols) for (const b of list) if (kind(b.b) === 'cube') cells.add(cellKey(b.x, b.y, b.z));
  const crowded = (group: Run[]) => {
    const own = new Set(group.flatMap(g => Array.from({ length: g.hi - g.lo + 1 }, (_, i) => cellKey(g.x, g.lo + i, g.z)))); let near = 0, all = 0;
    for (const g of group) for (let y = g.lo - 1; y <= g.hi + 1; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { if (!dx && !dz) continue; const k = cellKey(g.x + dx, y, g.z + dz); if (own.has(k)) continue; all++; if (cells.has(k)) near++; }
    return near > all * 0.12;
  };
  for (const first of [...runs.values()].flat()) {
    if (first.seen) continue; first.seen = true; const group = [first];
    for (let i = 0; i < group.length; i++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const o of runs.get(`${group[i].x + dx},${group[i].z + dz}`) ?? []) if (!o.seen && o.kind === first.kind && o.lo <= group[i].hi && o.hi >= group[i].lo) { o.seen = true; group.push(o); }
    const xs = group.map(g => g.x), zs = group.map(g => g.z), w = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 1, h = Math.max(...group.map(g => g.hi)) - Math.min(...group.map(g => g.lo)) + 1;
    if (w > WIDE || (w > 1 && h <= w)) continue;
    if (first.kind === 'cube' && crowded(group)) continue;
    if (h < MIN) low.push(...group); else group.forEach(mark);
  }
  if (out.size) low.forEach(mark);
  return out;
}

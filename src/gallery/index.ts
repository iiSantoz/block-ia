import type { Block, Project, RawStep } from '../core/types';
import { runSteps } from '../core/commands';

/** Cada .json desta pasta vira uma construção da galeria. "ordem" menor aparece primeiro. */
type Meta = Omit<Project, 'v' | 'made' | 'blocks' | 'steps'> & { ordem?: number };
export type Packed = Meta & { steps: Project['steps']; pal: string[]; b: number[] };
export type Written = Meta & { steps: RawStep[] };
export const isWritten = (f: Packed | Written): f is Written => !('pal' in f);

/** Construções grandes ficam em grandes/: a página inicial lê só a ficha, e os blocos baixam quando alguém abre. */
export type Ficha = Meta & { blocos: number; etapas: number };
export const GRANDES = Object.values(import.meta.glob<Ficha>('./grandes/*.ficha.json', { eager: true, import: 'default' })).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));
const BLOCOS = import.meta.glob<Packed>(['./grandes/*.json', '!./grandes/*.ficha.json'], { import: 'default' });
export const isGrande = (id: string) => GRANDES.some(g => g.id === id);
export const openGrande = async (id: string): Promise<Project | null> => { const f = BLOCOS[`./grandes/${id}.json`]; return f ? open(await f()) : null; };

function open(f: Packed | Written): Project {
  const { id, title, summary, ground, source, farm, doubts } = f, base = { v: 1 as const, made: 'mao' as const, id, title, summary, ...(ground ? { ground } : {}), ...(source ? { source } : {}), ...(farm ? { farm } : {}), ...(doubts ? { doubts } : {}) };
  const steps = f.steps.map(({ title, text }) => ({ title, text }));
  if (isWritten(f)) return { ...base, steps, blocks: runSteps(f.steps).blocks };
  const blocks: Block[] = [];
  for (let i = 0; i < f.b.length; i += 5) blocks.push({ x: f.b[i], y: f.b[i + 1], z: f.b[i + 2], b: f.pal[f.b[i + 3]], s: f.b[i + 4] });
  return { ...base, steps, blocks };
}
export const FILES = Object.values(import.meta.glob<Packed | Written>('./*.json', { eager: true, import: 'default' })).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99) || a.title.localeCompare(b.title));
export const GALLERY: Project[] = FILES.map(open);

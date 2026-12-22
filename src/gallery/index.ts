import type { Block, Project } from '../core/types';
import fazendeiro from './fazendeiro.json';
import medieval from './medieval.json';
import navio from './navio.json';
import { runSteps } from '../core/commands';
import type { RawStep } from '../core/types';
type Packed = Omit<Project, 'v' | 'made' | 'blocks'> & { pal: string[]; b: number[] };
const open = ({ pal, b, ...p }: Packed): Project => { const blocks: Block[] = []; for (let i = 0; i < b.length; i += 5) blocks.push({ x: b[i], y: b[i + 1], z: b[i + 2], b: pal[b[i + 3]], s: b[i + 4] }); return { v: 1, made: 'mao', ...p, blocks }; };
/** construções escritas em comandos, como as da IA */
const build = ({ steps, ...p }: Omit<Project, 'v' | 'made' | 'blocks' | 'steps'> & { steps: RawStep[] }): Project => ({ v: 1, made: 'mao', ...p, steps: steps.map(({ title, text }) => ({ title, text })), blocks: runSteps(steps).blocks });
export const GALLERY: Project[] = [open(fazendeiro), build(navio as Parameters<typeof build>[0]), open(medieval)];

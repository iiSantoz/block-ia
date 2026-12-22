import type { Block, Project } from '../core/types';
import fazendeiro from './fazendeiro.json';
import medieval from './medieval.json';
type Packed = Omit<Project, 'v' | 'made' | 'blocks'> & { pal: string[]; b: number[] };
const open = ({ pal, b, ...p }: Packed): Project => { const blocks: Block[] = []; for (let i = 0; i < b.length; i += 5) blocks.push({ x: b[i], y: b[i + 1], z: b[i + 2], b: pal[b[i + 3]], s: b[i + 4] }); return { v: 1, made: 'mao', ...p, blocks }; };
export const GALLERY: Project[] = [open(fazendeiro), open(medieval)];

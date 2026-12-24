import type { Block, Project } from './types';
import { knownId, parseBlock } from './blocks';
import { LIMIT, MAX_BLOCKS } from './commands';
import { parseYouTube } from './youtube';

const MAX_BYTES = 6_000_000;
async function pipe(data: Uint8Array, t: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const reader = new Blob([data as BlobPart]).stream().pipeThrough(t as ReadableWritablePair<Uint8Array, Uint8Array>).getReader(), parts: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; if (n > MAX_BYTES) { reader.cancel(); throw new Error('Link grande demais.'); } parts.push(value); }
  const out = new Uint8Array(n); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out;
}
export async function encodeProject(p: Project): Promise<string> {
  const pal: string[] = [], idx = new Map<string, number>(), n: number[] = [];
  for (const b of p.blocks) { let i = idx.get(b.b); if (i === undefined) { i = pal.length; idx.set(b.b, i); pal.push(b.b); } n.push(b.x, b.y, b.z, i, b.s); }
  const bytes = await pipe(new TextEncoder().encode(JSON.stringify({ v: 1, t: p.title, m: p.summary, k: p.made, g: p.ground, u: p.source?.url, a: p.source?.author, d: p.doubts, s: p.steps.map(s => [s.title, s.text]), p: pal, b: n })), new CompressionStream('deflate-raw'));
  let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
export async function decodeProject(data: string): Promise<Project> {
  const raw = Uint8Array.from(atob(data.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const v = JSON.parse(new TextDecoder().decode(await pipe(raw, new DecompressionStream('deflate-raw'))));
  if (v?.v !== 1 || !Array.isArray(v.b) || !Array.isArray(v.p) || !Array.isArray(v.s)) throw new Error('Link inválido.');
  const steps = v.s.slice(0, 60).map((s: unknown) => (Array.isArray(s) ? { title: txt(s[0], 120), text: txt(s[1], 1500) } : { title: '', text: '' }));
  const ok = v.p.map((b: unknown) => { const q = typeof b === 'string' ? parseBlock(b) : null; return q && knownId(q.id) === q.id ? (b as string) : null; });
  const blocks: Block[] = [], used = new Set<string>();
  for (let i = 0; i + 4 < v.b.length && blocks.length < MAX_BLOCKS; i += 5) {
    const [x, y, z, p, s] = v.b.slice(i, i + 5), k = `${x},${y},${z}`;
    if (![x, y, z].every(c => Number.isInteger(c) && Math.abs(c) <= LIMIT + 2) || !ok[p] || !steps[s] || used.has(k)) continue;
    used.add(k); blocks.push({ x, y, z, b: ok[p], s });
  }
  if (!blocks.length) throw new Error('Link inválido.');
  const yt = parseYouTube(txt(v.u, 300)), author = txt(v.a, 120), doubts = (Array.isArray(v.d) ? v.d : []).map((d: unknown) => txt(d, 300)).filter(Boolean).slice(0, 10);
  return { v: 1, id: 'link', title: txt(v.t, 120) || 'Construção', summary: txt(v.m, 600), made: v.k === 'mao' ? 'mao' : 'ia', ...(v.g === 'agua' || v.g === 'pedra' || v.g === 'mar' || v.g === 'vazio' ? { ground: v.g as Project['ground'] } : {}), ...(yt ? { source: { url: yt.url, ...(author ? { author } : {}) } } : {}), steps, blocks, ...(doubts.length ? { doubts } : {}) };
}

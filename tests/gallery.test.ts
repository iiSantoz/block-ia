import { describe, expect, it } from 'vitest';
import { runSteps } from '../src/core/commands';
import { decodeProject, encodeProject } from '../src/core/share';
import { FILES, GALLERY, GRANDES, isWritten, openGrande } from '../src/gallery';
import { countBlocks, LIMIT, MAX_BLOCKS } from '../src/core/commands';
import { knownId, parseBlock } from '../src/core/blocks';

const FOTOS = Object.keys(import.meta.glob('../public/fotos/*.webp'));

describe('galeria', () => {
  it('cada construção tem um id só dela', () => expect(new Set([...GALLERY, ...GRANDES].map(p => p.id)).size).toBe(GALLERY.length + GRANDES.length));
  it.each(FILES.filter(isWritten).map(f => [f.title, f] as const))('%s: nenhum comando recusado nem bloco desconhecido', (_, f) => expect(runSteps(f.steps).warnings).toEqual([]));
  it('navio: a lista de cada etapa tem tudo o que ela manda pôr', () => {
    const steps = FILES.filter(isWritten).find(f => f.id === 'navio')!.steps, end = runSteps(steps).blocks.map(b => JSON.stringify(b));
    const all = new Set(end); steps.forEach((s, i) => expect(runSteps(steps.slice(0, i + 1)).blocks.filter(b => !all.has(JSON.stringify(b))), s.title).toEqual([]));
  });
  it.each(GALLERY.map(p => [p.title, p] as const))('%s: toda etapa tem blocos e o link compartilhado abre igual', async (_, p) => {
    p.steps.forEach((s, i) => expect(p.blocks.some(b => b.s === i), s.title).toBe(true));
    const q = await decodeProject(await encodeProject(p));
    expect(q.blocks).toHaveLength(p.blocks.length);
    expect(q.ground).toBe(p.ground);
  });
  it.each(GRANDES.map(f => [f.title, f] as const))('%s (grande): cabe nos limites, bate com a ficha, tem foto e abre igual pelo link', async (_, f) => {
    const p = (await openGrande(f.id))!, seen = new Set(p.blocks.map(b => `${b.x},${b.y},${b.z}`));
    expect(seen.size).toBe(p.blocks.length); expect(p.blocks.length).toBeLessThanOrEqual(MAX_BLOCKS);
    expect(p.blocks.filter(b => Math.max(Math.abs(b.x), Math.abs(b.y), Math.abs(b.z)) > LIMIT)).toEqual([]);
    expect([...new Set(p.blocks.map(b => b.b))].filter(b => knownId(parseBlock(b)!.id) === null)).toEqual([]);
    expect(countBlocks(p.blocks).reduce((n, [, k]) => n + k, 0)).toBe(f.blocos); expect(p.steps).toHaveLength(f.etapas);
    p.steps.forEach((s, i) => expect(p.blocks.some(b => b.s === i), s.title).toBe(true));
    for (const t of ['dia', 'noite']) expect(FOTOS).toContain(`../public/fotos/${f.id}-${t}.webp`);
    expect((await decodeProject(await encodeProject(p))).blocks).toHaveLength(p.blocks.length);
  });
});

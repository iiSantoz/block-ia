import { describe, expect, it } from 'vitest';
import { runSteps } from '../src/core/commands';
import { decodeProject, encodeProject } from '../src/core/share';
import { FILES, GALLERY, isWritten } from '../src/gallery';

describe('galeria', () => {
  it('cada construção tem um id só dela', () => expect(new Set(GALLERY.map(p => p.id)).size).toBe(GALLERY.length));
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
});

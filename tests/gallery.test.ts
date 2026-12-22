import { describe, expect, it } from 'vitest';
import navio from '../src/gallery/navio.json';
import { runSteps } from '../src/core/commands';
import { decodeProject, encodeProject } from '../src/core/share';
import { GALLERY } from '../src/gallery';

describe('galeria', () => {
  it('o navio não tem comando recusado nem bloco desconhecido', () => {
    const r = runSteps(navio.steps);
    expect(r.warnings).toEqual([]);
    expect(r.blocks.length).toBeGreaterThan(1500);
  });
  it('toda construção tem blocos em cada etapa e sobrevive ao compartilhamento', async () => {
    for (const p of GALLERY) {
      p.steps.forEach((s, i) => expect(p.blocks.some(b => b.s === i), `${p.title}: ${s.title}`).toBe(true));
      const q = await decodeProject(await encodeProject(p));
      expect(q.blocks).toHaveLength(p.blocks.length);
      expect(q.ground).toBe(p.ground);
    }
  });
});

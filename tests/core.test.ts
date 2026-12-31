import { describe, expect, it } from 'vitest';
import { nameOf, parseBlock, formatBlock, shapeOf } from '../src/core/blocks';
import { countBlocks, runSteps } from '../src/core/commands';
import { pillars } from '../src/core/pillars';
import { parseYouTube } from '../src/core/youtube';
import { explainError, parseReply, readEvents } from '../src/core/gemini';
import { decodeProject, encodeProject } from '../src/core/share';
import type { Project } from '../src/core/types';

const run = (...commands: string[]) => runSteps([{ title: 'a', text: '', commands }]);
const at = (r: ReturnType<typeof run>, x: number, y: number, z: number) => r.blocks.find(b => b.x === x && b.y === y && b.z === z)?.b;

describe('blocos', () => {
  it('lê e escreve estados', () => {
    const b = parseBlock('minecraft:oak_stairs[half=top,facing=east]')!;
    expect(b.id).toBe('oak_stairs');
    expect(formatBlock(b)).toBe('oak_stairs[facing=east,half=top]');
    expect(parseBlock('<img src=x>')).toBeNull();
  });
  it('dá nome em português e forma', () => {
    expect(nameOf('spruce_stairs')).toBe('Escada de abeto');
    expect(nameOf('stone_brick_wall')).toBe('Muro de tijolos de pedra');
    expect(nameOf('red_bed')).toBe('Cama vermelha');
    expect(shapeOf('oak_fence_gate')).toBe('gate');
    expect(shapeOf('dark_oak_log')).toBe('log');
  });
});

describe('comandos', () => {
  it('fill preenche e o último comando vence', () => {
    const r = run('fill 0 1 0 2 1 2 oak_planks', 'set 1 1 1 stone', 'set 0 1 0 air');
    expect(r.blocks).toHaveLength(8);
    expect(at(r, 1, 1, 1)).toBe('stone');
  });
  it('walls deixa o meio vazio', () => {
    expect(run('walls 0 1 0 4 2 4 cobblestone').blocks).toHaveLength(32);
  });
  it('gable faz telhado de duas águas com laje no topo ímpar', () => {
    const r = run('gable 0 5 0 3 4 x spruce_stairs');
    expect(at(r, 0, 5, 0)).toBe('spruce_stairs[facing=south]');
    expect(at(r, 0, 5, 4)).toBe('spruce_stairs[facing=north]');
    expect(at(r, 0, 7, 2)).toBe('spruce_slab');
  });
  it('completa porta e cama, e conta cada uma só uma vez', () => {
    const r = run('set 0 1 0 oak_door[facing=north]', 'set 3 1 3 red_bed[facing=east]');
    expect(at(r, 0, 2, 0)).toContain('half=upper');
    expect(at(r, 4, 1, 3)).toContain('part=head');
    expect(countBlocks(r.blocks)).toEqual([['oak_door', 1], ['red_bed', 1]]);
  });
  it('avisa e não trava com bloco inexistente, coordenada enorme ou lixo', () => {
    const r = run('set 0 1 0 banana_block', 'fill 0 0 0 999999 1 1 stone', 'fill -60 0 -60 60 60 60 stone', 'explodir tudo', 'set 1 1 NaN stone');
    expect(r.blocks).toHaveLength(1);
    expect(at(r, 0, 1, 0)).toBe('stone');
    expect(r.warnings).toHaveLength(5);
  });
});

describe('link', () => {
  it.each([
    'https://www.youtube.com/watch?v=jQ_TvQv3uJY&list=PLeGutrNBca_0',
    'https://youtu.be/jQ_TvQv3uJY?si=abc', 'https://m.youtube.com/shorts/jQ_TvQv3uJY',
    'Olha esse vídeo: https://youtube.com/watch?list=x&v=jQ_TvQv3uJY', 'youtube.com/live/jQ_TvQv3uJY',
  ])('entende %s', t => expect(parseYouTube(t)).toEqual({ id: 'jQ_TvQv3uJY', url: 'https://www.youtube.com/watch?v=jQ_TvQv3uJY' }));
  it.each(['', 'javascript:alert(1)', 'https://evil.com/watch?v=jQ_TvQv3uJY', 'https://www.youtube.com/playlist?list=PL123', 'https://youtube.com.evil.com/watch?v=jQ_TvQv3uJY'])('recusa %s', t => expect(parseYouTube(t)).toBeNull());
});

describe('resposta da IA', () => {
  const full = { found: true, title: 'Casa', summary: 's', doubts: [], steps: [{ title: 'Base', text: 't', commands: ['set 0 1 0 stone'] }, { title: 'Teto {', text: 'com "aspas"', commands: ['set 0 2 0 stone'] }] };
  it('lê completa', () => expect(parseReply(JSON.stringify(full))?.steps).toHaveLength(2));
  it('aproveita etapas completas quando corta no meio', () => {
    const s = JSON.stringify(full);
    const r = parseReply(s.slice(0, s.indexOf('set 0 2 0')));
    expect(r?.title).toBe('Casa');
    expect(r?.steps).toHaveLength(1);
  });
  it('devolve null para lixo', () => expect(parseReply('desculpe, não consegui')).toBeNull());
  it('explica erros', () => {
    expect(explainError(400, 'API key not valid')).toMatch(/chave/i);
    expect(explainError(429, '')).toMatch(/limite/i);
    expect(explainError(403, 'video is private')).toMatch(/público/i);
  });
  it('junta eventos cortados entre pedaços', async () => {
    const enc = new TextEncoder();
    const parts = ['event: step.delta\ndata: {"event_type":"step.delta","del', 'ta":{"type":"text","text":"ol\u00e1"}}\r\n\r\ndata: [DONE]\n\n'];
    const body = new ReadableStream<Uint8Array>({ start(c) { parts.forEach(p => c.enqueue(enc.encode(p))); c.close(); } });
    const out: any[] = [];
    for await (const e of readEvents(body)) out.push(e);
    expect(out).toHaveLength(1);
    expect(out[0].delta.text).toBe('olá');
  });
});

describe('compartilhar', () => {
  const p: Project = { v: 1, id: 'a', title: 'Ção', summary: '', made: 'ia', source: { url: 'https://www.youtube.com/watch?v=jQ_TvQv3uJY' }, steps: [{ title: 'x', text: 'y' }], blocks: [{ x: -3, y: 0, z: 2, b: 'oak_log[axis=x]', s: 0 }, { x: 4, y: 9, z: -2, b: 'stone', s: 0 }] };
  it('vai e volta igual', async () => {
    const { id: _, ...rest } = await decodeProject(await encodeProject(p));
    const { id: __, ...orig } = p;
    expect(rest).toEqual(orig);
  });
  it('recusa lixo e limpa conteúdo suspeito', async () => {
    await expect(decodeProject('zzzz')).rejects.toThrow();
    const bad = await encodeProject({ ...p, source: { url: 'javascript:alert(1)' }, blocks: [{ x: 0, y: 0, z: 0, b: '<script>', s: 0 }, { x: 1e9, y: 0, z: 0, b: 'stone', s: 0 }, ...p.blocks] });
    const q = await decodeProject(bad);
    expect(q.source).toBeUndefined();
    expect(q.blocks).toHaveLength(2);
  });
});

describe('números nas pilastras', () => {
  const col = (x: number, z: number, h: number, b: string, y = 1) => Array.from({ length: h }, (_, i) => ({ x, y: y + i, z, b, s: 0 }));
  it('conta cada pilar de baixo para cima', () => {
    const m = pillars([...col(0, 0, 5, 'oak_log'), ...col(4, 0, 4, 'cobblestone_wall', 3)]);
    expect(m.size).toBe(9); expect(m.get('0,1,0')).toBe(1); expect(m.get('0,5,0')).toBe(5); expect(m.get('4,3,0')).toBe(1);
  });
  it('ignora parede, piso e coluna baixa', () => {
    expect(pillars(Array.from({ length: 6 }, (_, x) => col(x, 0, 4, 'stone')).flat()).size).toBe(0);
    expect(pillars(col(0, 0, 2, 'stone')).size).toBe(0);
  });
  it('segue contando com uma escada no meio e numera o pilar de 2 ao lado dos outros', () => {
    const m = pillars([...col(0, 0, 3, 'stone'), ...col(0, 0, 1, 'stone_brick_stairs[facing=east]', 4), ...col(0, 0, 2, 'stone', 5), ...col(5, 5, 2, 'oak_log')]);
    expect(m.get('0,6,0')).toBe(6); expect(m.get('5,2,5')).toBe(2); expect(pillars(col(5, 5, 2, 'oak_log')).size).toBe(0);
  });
  it('não numera escultura', () => {
    expect(pillars(col(0, 0, 6, 'bone_block')).size).toBe(0);
    expect(pillars([...col(0, 0, 6, 'stone'), ...col(1, 1, 6, 'stone'), ...col(-1, 1, 6, 'stone'), ...col(2, 0, 6, 'stone'), ...col(1, -1, 6, 'stone')]).has('0,1,0')).toBe(false);
  });
  it('acha o tronco encostado na parede e o pilar de 2 por 2', () => {
    expect(pillars([...Array.from({ length: 6 }, (_, x) => col(x + 1, 0, 4, 'stone')).flat(), ...col(0, 0, 4, 'oak_log')]).size).toBe(4);
    expect(pillars([[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([x, z]) => col(x, z, 5, 'stone'))).size).toBe(20);
  });
});

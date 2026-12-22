import type { Project, RawStep } from './types';
import { runSteps } from './commands';

export const MODELS = [
  { id: 'gemini-helium', name: 'Helium', hint: 'Tem uso grátis. Bom para começar.' },
  { id: 'gemini-4-hydrogen', name: 'Hydrogen', hint: 'Tem uso grátis. Alternativa se o Helium chegar ao limite.' },
  { id: 'gemini-4-carbon', name: 'Carbon', hint: 'Mais capaz. Exige cobrança ativa no Google.' },
];
const URL_API = 'https://generativelanguage.googleapis.com/v1beta/interactions';
export interface Reply { found: boolean; title: string; author: string; summary: string; doubts: string[]; steps: RawStep[] }

const PROMPT = `You are an expert Minecraft builder. Watch this Minecraft building video and reconstruct the finished build block by block, so that another player can copy it. Look closely at the frames; pause mentally at each stage, count blocks, and cross-check with the narration.

COORDINATES: x grows to the right, y grows up, z grows toward the viewer who faces the FRONT of the build. So north = -z (back), south = +z (front), east = +x (right), west = -x (left). y=0 is the ground layer (replace grass there only for paths, farmland, water or sunken floors); walls normally start at y=1. Put the back-left corner of the main structure at x=0, z=0. Stay within -60..60.

COMMANDS (one per string, integers only, later commands overwrite earlier ones):
- set x y z block
- fill x1 y1 z1 x2 y2 z2 block
- walls x1 y1 z1 x2 y2 z2 block   (only the four vertical sides)
- gable x1 y z1 x2 z2 x|z stairs_block   (simple gable roof; eaves at height y; last axis letter is the direction of the ridge)
Use "air" to carve openings.

BLOCKS: Java Edition ids with states when they matter, e.g. spruce_stairs[facing=east,half=top] (facing = direction the stairs climb), oak_log[axis=x], stone_slab[type=top], oak_trapdoor[facing=south,open=true,half=bottom], oak_door[facing=north] (set the lower half only), red_bed[facing=east] (set the foot only; facing points to the pillow), lantern[hanging=true], furnace[facing=south], campfire[lit=false]. Panes, fences and walls connect by themselves.

ORDER: follow the video. 5 to 16 steps, each a coherent stage: foundation, frame, walls, roof, details, interior, landscaping. Include the interior and the landscaping if shown. Get proportions, roof silhouette and materials right before small decoration. Never leave the roof out.

TEXT: write title, summary, step titles, step texts and doubts in Brazilian Portuguese, in your own words, simple and direct. Each step text has 1 to 4 sentences with real measurements ("deixe 3 blocos livres"). In doubts, list up to 5 parts you could not see well or had to guess. author = channel name if visible, else "".
If the video does not show a Minecraft build, return found=false and empty steps.`;

const str = { type: 'string' }, list = (items: object) => ({ type: 'array', items });
const obj = (properties: Record<string, object>) => ({ type: 'object', properties, required: Object.keys(properties) });
const SCHEMA = obj({ found: { type: 'boolean' }, title: str, author: str, summary: str, steps: list(obj({ title: str, text: str, commands: list(str) })), doubts: list(str) });

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
/** lê a resposta, mesmo cortada: fica com as etapas que chegaram inteiras */
export function parseReply(raw: string): Reply | null {
  const start = raw.indexOf('{'); if (start < 0) return null;
  const body = raw.slice(start);
  let v: any;
  try { v = JSON.parse(body); } catch { v = salvage(body); }
  if (!v || typeof v !== 'object') return null;
  const steps = (Array.isArray(v.steps) ? v.steps : []).filter((s: any) => s && Array.isArray(s.commands)).slice(0, 40)
    .map((s: any) => ({ title: text(s.title, 120) || 'Etapa', text: text(s.text, 1500), commands: s.commands.filter((c: unknown) => typeof c === 'string').slice(0, 4000) }));
  return { found: v.found !== false, title: text(v.title, 120), author: text(v.author, 120), summary: text(v.summary, 600), steps, doubts: (Array.isArray(v.doubts) ? v.doubts : []).map((d: unknown) => text(d, 300)).filter(Boolean).slice(0, 8) };
}
function salvage(s: string): any {
  const stack: string[] = []; let inStr = false, esc = false, cut = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{' || c === '[') stack.push(c);
    else if (c === '}' || c === ']') { stack.pop(); if (c === '}' && stack.join('') === '{[') cut = i + 1; }
  }
  if (cut < 0) return null;
  try { return JSON.parse(s.slice(0, cut) + ']}'); } catch { return null; }
}

export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<any> {
  const reader = body.getReader(), dec = new TextDecoder(); let buf = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buf += done ? '\n' : dec.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
        try { yield JSON.parse(data); } catch { /* linha que não é evento */ }
      }
      if (done) return;
    }
  } finally { reader.cancel().catch(() => {}); }
}

export function explainError(status: number, body: string): string {
  if (/api.?key|API_KEY/i.test(body) || status === 401) return 'O Google não aceitou a chave. Confira se copiou inteira ou crie outra em Ajustes.';
  if (status === 429 || /quota|rate.?limit|RESOURCE_EXHAUSTED/i.test(body)) return 'Você chegou ao limite de uso do Google por agora. Espere alguns minutos ou troque o modelo em Ajustes.';
  if (/private|unlisted|permission|video|youtube/i.test(body) && status < 500) return 'O Google não conseguiu abrir o vídeo. Ele precisa ser público e estar disponível no YouTube.';
  if (status === 404) return 'O modelo escolhido não está disponível. Escolha outro em Ajustes.';
  if (status >= 500) return 'O Google está sobrecarregado agora. Tente de novo em alguns minutos.';
  return `O Google recusou o pedido (código ${status}). Tente de novo ou troque o modelo em Ajustes.`;
}

export type Stage = 'enviando' | 'assistindo' | 'montando';
export async function generate(o: { url: string; key: string; model: string; signal: AbortSignal; onStage: (s: Stage) => void; onPartial: (r: Reply) => void }): Promise<Project> {
  o.onStage('enviando');
  let res: Response;
  try {
    res = await fetch(URL_API, {
      method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': o.key },
      body: JSON.stringify({ model: o.model, stream: true, store: false, input: [{ type: 'video', uri: o.url, processing: 'auto' }, { type: 'text', text: PROMPT }], response_format: { type: 'text', mime_type: 'application/json', schema: SCHEMA } }),
    });
  } catch (e) { if (o.signal.aborted) throw e; throw new Error('Sem conexão com o Google. Confira sua internet e tente de novo.'); }
  if (!res.ok || !res.body) throw new Error(explainError(res.status, await res.text()));
  o.onStage('assistindo');
  let out = '', seen = 0, failed = '';
  try {
    for await (const e of readEvents(res.body)) {
      if (e.error || e.event_type === 'error') { failed = explainError(e.error?.code ?? 500, JSON.stringify(e)); break; }
      if (e.event_type === 'step.delta' && e.delta?.type === 'text') {
        if (!out) o.onStage('montando');
        out += e.delta.text;
        if (e.delta.text.includes('}')) { const r = parseReply(out); if (r && r.steps.length > seen) { seen = r.steps.length; o.onPartial(r); } }
      }
    }
  } catch (e) { if (o.signal.aborted) throw e; failed = 'A conexão caiu no meio.'; }
  o.signal.throwIfAborted();
  const r = parseReply(out);
  if (r && !r.found) throw new Error('Não encontrei uma construção de Minecraft nesse vídeo. Tente um vídeo que mostre a construção do começo ao fim.');
  const project = r && toProject(r, o.url);
  if (!project?.blocks.length) throw new Error(failed || 'A IA não conseguiu montar essa construção. Tente de novo ou use um vídeo mais curto.');
  let complete = true; try { JSON.parse(out.slice(out.indexOf('{'))); } catch { complete = false; }
  if (failed || !complete) project.doubts = ['A resposta chegou incompleta: podem faltar as últimas etapas.', ...(project.doubts ?? [])];
  return project;
}
export function toProject(r: Reply, url: string): Project {
  const { blocks, warnings } = runSteps(r.steps);
  return { v: 1, id: crypto.randomUUID(), title: r.title || 'Construção sem nome', summary: r.summary, made: 'ia', source: { url, ...(r.author ? { author: r.author } : {}) }, steps: r.steps.map(({ title, text }) => ({ title, text })), blocks, doubts: [...r.doubts, ...(warnings.length ? [warnings.length === 1 ? 'Um bloco indicado pela IA não pôde ser usado como veio.' : `${warnings.length} blocos indicados pela IA não puderam ser usados como vieram.`] : [])] };
}

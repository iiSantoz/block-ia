import { useEffect, useMemo, useRef, useState } from 'react';
import type { Block, Project as P } from '../core/types';
import { CATALOG, formatBlock, nameOf, parseBlock, shapeOf } from '../core/blocks';
import { BIG, countBlocks, isExtra, LIMIT, runSteps } from '../core/commands';
import { pillars } from '../core/pillars';
import { isGrande } from '../gallery';
import { encodeProject } from '../core/share';
import { loadDone, saveDone } from '../core/store';
import { iconUrl, info } from '../render/shapes';
import { textureUrl } from '../render/textures';
import { extentOf, type Hit, type ShowOptions } from '../render/viewer';
import type { Common } from './App';
import { Plan } from './Plan';
import { Scene } from './Scene';

type Tab = 'casa' | 'camadas' | 'passos' | 'materiais' | 'editar';
const TABS: [Tab, string, string][] = [['casa', 'Geral', 'grass_block_side'], ['camadas', 'Camadas', 'stone_bricks'], ['passos', 'Passos', 'bookshelf'], ['materiais', 'Materiais', 'chest_front'], ['editar', 'Editar', 'crafting_table_front']];
const pack = (n: number) => (n < 65 ? '' : `${Math.floor(n / 64)} ${n < 128 ? 'pack' : 'packs'}${n % 64 ? ` + ${n % 64}` : ''}`);
export const Icon = ({ id }: { id: string }) => <img className="icon" src={iconUrl(id)} alt="" width="32" height="32" />;
function Blocks({ blocks }: { blocks: Block[] }) { return <ul className="blocks">{countBlocks(blocks).map(([id, n]) => <li key={id}><Icon id={id} /><span>{nameOf(id)}</span><b>{n}</b></li>)}</ul>; }

/** numa etapa feita dentro da casa, esconde o que cobre e a parede da frente */
/** o que já existe na etapa; a grama que só vai ser trocada mais tarde ainda aparece como grama */
const built = (blocks: Block[], step: number, lawn: { g: number; from: number } | null) => blocks.flatMap(b => (b.s <= step ? [b] : lawn && b.y === lawn.g && step >= lawn.from ? [{ ...b, b: 'grass_block[natural=true]', s: lawn.from }] : []));
function hiderFor(blocks: Block[], s: number): ((b: Block) => boolean) | null {
  const mine = blocks.filter(b => b.s === s), tops = new Map<string, number>(); for (const b of blocks) if (b.s < s) { const k = `${b.x},${b.z}`; tops.set(k, Math.max(tops.get(k) ?? -1, b.y)); }
  const under = mine.filter(b => (tops.get(`${b.x},${b.z}`) ?? -1) > b.y + 1).length; if (under < mine.length * 0.6) return null;
  const ys = mine.map(b => b.y).sort((a, b) => a - b), top = ys[Math.floor((ys.length - 1) * 0.9)], floor = ys[0], xs = mine.map(b => b.x), x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z = Math.max(...mine.map(b => b.z));
  return b => b.s !== s && (b.y > top || (b.z > z && b.y >= floor && b.x >= x0 && b.x <= x1));
}

export function Project({ initial, shared, onSave, ...c }: { initial: P; shared: boolean; onSave: (p: P) => boolean } & Common) {
  const [p, setP] = useState(initial), [tab, setTab] = useState<Tab>('casa'), [wide, setWide] = useState(false), ext = useMemo(() => extentOf(p.blocks), [p.blocks]), top = ext.max[1], low = ext.min[1];
  const [cut, setCut] = useState(top), [layer, setLayer] = useState(Math.min(1, top)), [only, setOnly] = useState(false), [step, setStep] = useState(0), [done, setDone] = useState(() => loadDone(p.id)), [note, setNote] = useState('');
  const [tool, setTool] = useState<'por' | 'tirar' | 'girar'>('por'), [brush, setBrush] = useState('oak_planks'), [find, setFind] = useState(''), [cursor, setCursor] = useState<Hit | null>(null), undo = useRef<Block[][]>([]), panel = useRef<HTMLElement>(null);
  useEffect(() => { panel.current?.scrollTo(0, 0); setCursor(null); }, [tab]);
  useEffect(() => { document.title = `${p.title} no Block IA`; return () => { document.title = 'Block IA: construções de Minecraft bloco por bloco'; }; }, [p.title]);
  const hide = useMemo(() => (tab === 'passos' && p.blocks.length < BIG ? hiderFor(p.blocks, step) : null), [tab, step, p.blocks]);
  /* farm no subsolo: as etapas da máquina miram a sala, as da casa mostram só o que está da grama para cima */
  const under = useMemo(() => { if (p.ground !== 'pedra') return null; const lawn = p.blocks.filter(b => b.b.startsWith('grass_block')), g = Math.max(0, ...lawn.map(b => b.y)); return g ? { g, from: Math.min(...lawn.map(b => b.s)), ext: extentOf(p.blocks.filter(b => b.y < g - 1)) } : null; }, [p.blocks, p.ground]);
  const above = useMemo(() => { if (!under || tab !== 'passos') return false; const mine = p.blocks.filter(b => b.s === step); return mine.length > 0 && mine.every(b => b.y >= under.g); }, [under, tab, step, p.blocks]);
  const view = useMemo(() => tab === 'casa' ? p.blocks.filter(b => b.y <= cut) : tab === 'camadas' ? p.blocks.filter(b => (only ? b.y === layer : b.y <= layer)) : tab === 'passos' ? built(p.blocks, step, under).filter(b => !hide?.(b) && (!above || b.y >= under!.g - 1)) : p.blocks, [tab, p.blocks, cut, layer, only, step, hide, above, under]);
  /* nas etapas e camadas, a câmera mira só a altura já construída */
  const seen = useMemo(() => {
    if (tab !== 'passos' && tab !== 'camadas') return ext; if (above) { const e = extentOf(view.filter(b => !/natural=true/.test(b.b))); return { min: [e.min[0], under!.g - 1, e.min[2]] as [number, number, number], max: e.max }; }
    const high = view.reduce((h, b) => Math.max(h, b.y), 4), e = under && high < under.g ? under.ext : ext; return { min: e.min, max: [e.max[0], high, e.max[2]] as [number, number, number] };
  }, [tab, view, ext, above, under]);
  const count = useMemo(() => (tab === 'passos' && p.blocks.length < BIG ? pillars(p.blocks.filter(b => b.s === step)) : null), [tab, step, p.blocks]), numbers = c.settings.numbers;
  const options = useMemo<ShowOptions>(() => ({ extent: seen, count: numbers && count ? count : undefined, sea: p.ground === 'mar' ? 'fundo' : p.ground === 'agua', rock: p.ground === 'pedra', ground: !above && p.ground !== 'vazio' && !(tab === 'camadas' && only && layer !== 0), focus: tab === 'camadas' && !only ? b => b.y === layer : tab === 'passos' ? b => b.s === step : undefined }), [seen, tab, only, layer, step, p.ground, above, count, numbers]);
  const change = (blocks: Block[], remember = true) => {
    if (remember) { undo.current.push(p.blocks); if (undo.current.length > 100) undo.current.shift(); }
    /* exemplos e links viram uma cópia sua na primeira mudança */
    const mine = !shared && /^[0-9a-f-]{36}$/.test(p.id), n = { ...p, id: mine ? p.id : crypto.randomUUID(), blocks }; setP(n);
    setNote(onSave(n) ? 'Mudança salva neste aparelho.' : 'O navegador está sem espaço para salvar.');
    if (!mine) history.replaceState(null, '', `#/p/${n.id}`);
  };
  const tap = (h: Hit | null) => {
    setCursor(null); if (!h) return; const same = (b: Block, [x, y, z]: number[]) => b.x === x && b.y === y && b.z === z, hit = p.blocks.find(b => same(b, h.cell));
    if (tool === 'tirar') { if (hit) change(p.blocks.filter(b => b !== hit && !twin(hit, b))); else setNote('Esse bloco é o chão.'); return; }
    if (tool === 'girar') { if (!hit) return; const i = parseBlock(hit.b)!, r = turn(i); if (r) change(p.blocks.map(b => (b === hit ? { ...b, b: formatBlock({ id: i.id, st: r }) } : b))); else setNote('Esse bloco não tem lado para girar.'); return; }
    const at = h.next; if (at.some(v => Math.abs(v) > LIMIT)) { setNote('Longe demais da construção.'); return; }
    const flat = Math.abs(h.face[1]) === 1, sh = shapeOf(brush), away = h.face[0] ? (h.face[0] > 0 ? 'east' : 'west') : h.face[2] > 0 ? 'south' : 'north', st = sh === 'log' && !flat ? `[axis=${h.face[0] ? 'x' : 'z'}]` : ['stairs', 'door', 'bed', 'gate'].includes(sh) ? `[facing=${flat || sh !== 'stairs' ? 'north' : ({ east: 'west', west: 'east', south: 'north', north: 'south' } as Record<string, string>)[away]}]` : ['trapdoor', 'button', 'ladder', 'chest'].includes(sh) || info(brush).id.endsWith('furnace') ? `[facing=${flat ? 'south' : away}]` : '';
    const added = runSteps([{ title: '', text: '', commands: [`set ${at.join(' ')} ${brush}${st}`] }]).blocks.map(b => ({ ...b, s: p.steps.length - 1 }));
    if (added.some(a => p.blocks.some(b => same(b, [a.x, a.y, a.z]) && a.y !== 0))) { setNote('Não cabe aqui.'); return; }
    change([...p.blocks.filter(b => !added.some(a => same(b, [a.x, a.y, a.z]))), ...added]); setCursor({ ...h, cell: at });
  };
  const share = async () => {
    /* a construção grande não cabe num link: vai o endereço dela na galeria */
    const url = `${location.origin}/#/${isGrande(p.id) ? `p/${p.id}` : `v/${await encodeProject(p)}`}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: p.title, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); setNote('Link copiado. Quem abrir vê esta construção.'); } catch { setNote('O navegador não deixou copiar. Tente pelo menu de compartilhar.'); }
  };
  const total = useMemo(() => p.blocks.filter(b => !isExtra(b.b)).length, [p.blocks]), pickStep = (i: number) => { setStep(i); requestAnimationFrame(() => document.getElementById(`etapa-${i}`)?.scrollIntoView({ block: 'nearest' })); };
  const finish = () => { const d = done.includes(step) ? done : [...done, step]; setDone(d); saveDone(p.id, d); if (step < p.steps.length - 1) pickStep(step + 1); else setNote(d.length === p.steps.length ? 'Construção pronta. Parabéns!' : `Última etapa pronta. Faltam ${p.steps.length - d.length}.`); };
  /* ao reabrir o painel, a lista volta na etapa que está no 3D */
  useEffect(() => { if (!wide && tab === 'passos') document.getElementById(`etapa-${step}`)?.scrollIntoView({ block: 'nearest' }); }, [wide]);
  const found = useMemo(() => { const q = norm(find); return CATALOG.filter(id => !q || norm(nameOf(id)).includes(q)).slice(0, 60); }, [find]);
  return <main className={wide ? 'work wide' : 'work'}>
    <Scene blocks={view} options={options} night={c.night} textures={c.textures} views label={`Modelo 3D: ${p.title}. No computador, use W, A, S e D para voar e as setas para olhar. No celular, arraste para girar.`} onTap={tab === 'editar' ? tap : undefined} cursor={tab === 'editar' ? cursor?.cell : null} />
    <button className="panel-toggle" aria-expanded={!wide} aria-controls="painel" onClick={e => { letGo(e); setWide(!wide); }}>{wide ? 'Mostrar painel' : 'Esconder painel'}</button>
    {!!count?.size && <button className="numbers-toggle" aria-pressed={numbers} title="Conta os blocos de cada pilastra, de baixo para cima" onClick={e => { letGo(e); c.update({ numbers: !numbers }); }}>{numbers ? 'Esconder números' : 'Mostrar números'}</button>}
    {wide && tab === 'passos' && p.steps[step] && <div className="stepbar" role="group" aria-label="Etapas"><button disabled={!step} onClick={e => { letGo(e); pickStep(step - 1); }}>Voltar</button><p aria-live="polite"><strong>{p.steps[step].title}</strong><span>Etapa {step + 1} de {p.steps.length}{done.includes(step) ? ', pronta' : ''}</span></p><button className="torch" onClick={e => { letGo(e); finish(); }}>{step < p.steps.length - 1 ? 'Próxima' : 'Terminar'}</button></div>}
    <section className="panel" ref={panel} role="tabpanel" id="painel" aria-labelledby={`aba-${tab}`}>
      {tab === 'casa' && <><h1>{p.title}</h1>{p.summary && <p>{p.summary}</p>}
        <p>{total} blocos, {p.steps.length} etapas e {top - low + 1} camadas.</p>
        {p.source && <p className="soft">{p.made === 'ia' ? 'Montada pela IA a partir' : 'Refeita à mão a partir'} do <a href={p.source.url} target="_blank" rel="noreferrer">vídeo{p.source.author ? ` de ${p.source.author}` : ' original'}</a>.</p>}
        {!!p.doubts?.length && <div className="doubts"><h2>Confira no vídeo</h2><ul>{p.doubts.map((d, i) => <li key={i}>{d}</li>)}</ul></div>}
        <label className="range" htmlFor="corte"><span>Ver por dentro</span><span>{cut >= top ? 'Inteira' : `Até a camada ${cut - low + 1}`}</span></label><input id="corte" type="range" min={low} max={top} value={Math.min(cut, top)} onChange={e => setCut(+e.target.value)} />
        <div className="row"><button className="torch" onClick={() => setTab('passos')}>Começar a construir</button><button onClick={share}>Compartilhar</button></div></>}
      {tab === 'camadas' && <><h1>Camada {layer - low + 1} de {top - low + 1}</h1><input type="range" aria-label="Camada" min={low} max={top} value={layer} onChange={e => setLayer(+e.target.value)} />
        <div className="row"><button disabled={layer <= low} onClick={() => setLayer(layer - 1)}>Descer</button><button className="torch" disabled={layer >= top} onClick={() => setLayer(layer + 1)}>Subir uma camada</button></div>
        <label className="check"><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)} />Mostrar só esta camada no 3D</label>
        <Plan blocks={p.blocks} y={layer} extent={ext} night={c.night} textures={c.textures} /><p className="soft">Vista de cima, com a frente embaixo. O que está apagado é a camada de baixo. As setas mostram para onde a escada sobe.</p><Blocks blocks={p.blocks.filter(b => b.y === layer)} /></>}
      {tab === 'passos' && <><h1>Passo a passo</h1><p className="soft">{done.length ? `${done.length} de ${p.steps.length} etapas prontas.` : 'Os blocos de cada etapa aparecem em destaque no 3D.'}</p>
        <ol className="steps">{p.steps.map((s, i) => <li key={i} id={`etapa-${i}`} className={done.includes(i) ? 'done' : ''}><button className="step" aria-expanded={i === step} onClick={() => pickStep(i)}>{i + 1}. {s.title}{done.includes(i) && <span className="tag">Pronta</span>}</button>
          {i === step && <div className="step-body"><p>{s.text}</p>{hide && <p className="soft">O 3D esconde o que cobre esta etapa.</p>}<Blocks blocks={p.blocks.filter(b => b.s === i)} /><div className="row"><button disabled={!i} onClick={() => pickStep(i - 1)}>Voltar</button><button className="torch" onClick={finish}>{i < p.steps.length - 1 ? 'Pronta, próxima' : 'Terminar'}</button></div></div>}</li>)}</ol></>}
      {tab === 'materiais' && <><h1>Materiais</h1><p className="soft">Um pack tem 64 blocos. Leve uns 10% a mais.</p><ul className="blocks">{countBlocks(p.blocks).map(([id, n]) => <li key={id}><Icon id={id} /><span>{nameOf(id)}{pack(n) && <small>{pack(n)}</small>}</span><b>{n}</b></li>)}</ul></>}
      {tab === 'editar' && <><h1>Editar</h1><p className="soft">Escolha o que fazer e clique ou toque em um bloco do 3D.</p>
        <div className="row tools" role="group" aria-label="Ferramenta">{([['por', 'Pôr'], ['tirar', 'Tirar'], ['girar', 'Girar']] as const).map(([t, n]) => <button key={t} aria-pressed={tool === t} onClick={() => setTool(t)}>{n}</button>)}<button disabled={!undo.current.length} onClick={() => { const b = undo.current.pop(); if (b) change(b, false); }}>Desfazer</button></div>
        {tool === 'por' && <><p className="brush"><Icon id={brush} />{nameOf(brush)}</p><label htmlFor="busca">Procurar bloco</label><input id="busca" type="text" value={find} placeholder="Ex.: escada de abeto" onChange={e => setFind(e.target.value)} />
          {found.length ? <ul className="catalog">{found.map(id => <li key={id}><button aria-pressed={brush === id} onClick={() => setBrush(id)}><Icon id={id} /><span>{nameOf(id)}</span></button></li>)}</ul> : <p>Nenhum bloco com esse nome.</p>}</>}</>}
    </section>
    <nav className="hotbar" role="tablist" aria-label="Partes do projeto">{TABS.map(([t, n, tex]) => <button key={t} id={`aba-${t}`} role="tab" aria-selected={tab === t} aria-controls="painel" onClick={() => { setTab(t); setWide(false); }}><img src={textureUrl(tex)} alt="" width="32" height="32" />{n}</button>)}</nav>
    <p className={note ? 'toast' : 'toast hidden'} role="status" key={note} onAnimationEnd={() => setNote('')}>{note}</p>
  </main>;
}
/** depois do clique o foco volta para o 3D: senão o espaço, que sobe no voo, apertaria o botão de novo */
const letGo = (e: { detail: number; currentTarget: HTMLElement }) => { if (e.detail) e.currentTarget.blur(); };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const RING = ['north', 'east', 'south', 'west'];
/** a outra metade da porta ou da cama */
function twin(a: Block, b: Block) { const i = info(a.b), j = info(b.b); if (i.id !== j.id || (i.shape !== 'door' && i.shape !== 'bed')) return false; return i.shape === 'door' ? a.x === b.x && a.z === b.z && b.y - a.y === (i.st.half === 'upper' ? -1 : 1) : a.y === b.y && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) === 1 && i.st.part !== j.st.part; }
function turn({ id, st }: { id: string; st: Record<string, string> }) {
  const s = shapeOf(id); if (s === 'door' || s === 'bed') return null; if (s === 'log') return { ...st, axis: ({ y: 'x', x: 'z', z: 'y' } as Record<string, string>)[st.axis ?? 'y'] }; if (s === 'slab') return { ...st, type: st.type === 'top' ? 'bottom' : 'top' };
  if (!st.facing && !['stairs', 'gate', 'trapdoor', 'chest'].includes(s)) return null; const k = RING.indexOf(st.facing ?? 'north'), next: Record<string, string> = { ...st, facing: RING[(k + 1) % 4] }; if ((s === 'stairs' || s === 'trapdoor') && k === 3) next.half = st.half === 'top' ? 'bottom' : 'top'; return next;
}

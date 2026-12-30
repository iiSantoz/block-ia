import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '../core/types';
import { GALLERY, GRANDES, type Ficha } from '../gallery';
import { loadProjects, removeProject } from '../core/store';
import { snapshot } from '../render/viewer';
import { countBlocks } from '../core/commands';
import type { Common } from './App';
import { Scene } from './Scene';

const LinkBar = import.meta.env.DEV ? lazy(() => import('./LinkBar').then(m => ({ default: m.LinkBar }))) : null;

export function Home(c: Common) {
  const [mine, setMine] = useState(loadProjects), hero = GALLERY[0], [farms, setFarms] = useState(() => location.hash === '#/farms'), shelf = useRef<HTMLDivElement>(null);
  const show = (f: boolean) => { setFarms(f); history.replaceState(null, '', f ? '#/farms' : '#/'); };
  /* quem volta de uma farm, ou abre o link da aba, cai direto nela */
  useEffect(() => { if (farms) shelf.current?.scrollIntoView(); }, []);
  return <main className="home">
    <section className="hero">
      <Scene blocks={hero.blocks} night={c.night} textures={c.textures} spin shift page label="Casa do fazendeiro girando em 3D" />
      <div className="hero-text"><h1>Escolha um projeto. Construa bloco por bloco.</h1><p>Gire em 3D, veja cada camada, siga o passo a passo e leve a lista de blocos.</p></div>
      {LinkBar ? <Suspense><LinkBar /></Suspense> : <a className="button torch hero-cta" href={`#/p/${hero.id}`}>Abrir a {hero.title.toLowerCase()}</a>}
    </section>
    {mine.length > 0 && <Shelf title="Suas construções" list={mine} c={c} onRemove={p => { if (confirm(`Apagar "${p.title}"? Não dá para desfazer.`)) { removeProject(p.id); setMine(loadProjects()); } }} />}
    <div className="kinds" role="tablist" aria-label="Tipo de projeto" ref={shelf}>{([[false, 'Construções'], [true, 'Farms']] as const).map(([f, n]) => <button key={n} role="tab" id={f ? 'aba-farms' : 'aba-construcoes'} aria-selected={farms === f} aria-controls="prontas" onClick={() => show(f)}>{n}</button>)}</div>
    <div id="prontas" role="tabpanel" aria-labelledby={farms ? 'aba-farms' : 'aba-construcoes'}><Shelf title={farms ? 'Farms com redstone' : 'Prontas para abrir'} list={[...GALLERY, ...GRANDES].filter(g => !!g.farm === farms && !mine.some(m => m.id === g.id))} c={c} /></div>
    <footer><p>Não é um produto oficial do Minecraft. Não foi aprovado pela Mojang nem pela Microsoft.</p></footer>
  </main>;
}
function Shelf({ title, list, c, onRemove }: { title: string; list: (Project | Ficha)[]; c: Common; onRemove?: (p: Project) => void }) {
  return <section className="shelf"><h2>{title}</h2><ul>{list.map(p => ('blocos' in p ? <BigCard key={p.id} p={p} night={c.night} /> : <Card key={p.id} p={p} c={c} onRemove={onRemove} />))}</ul></section>;
}
/* a construção grande já vem com a foto pronta: montar o 3D dela só para o cartão pesaria no celular */
const BigCard = ({ p, night }: { p: Ficha; night: boolean }) => <li className="card"><a href={`#/p/${p.id}`}><span className="card-photo"><img src={`/fotos/${p.id}-${night ? 'noite' : 'dia'}.webp`} alt="" loading="lazy" /></span><strong>{p.title}</strong><span>{p.blocos} blocos em {p.etapas} etapas</span></a></li>;
function Card({ p, c, onRemove }: { p: Project; c: Common; onRemove?: (p: Project) => void }) {
  const [src, setSrc] = useState(''), [near, setNear] = useState(false), li = useRef<HTMLLIElement>(null), total = useMemo(() => countBlocks(p.blocks).reduce((n, [, k]) => n + k, 0), [p]);
  /* a foto só é tirada quando o cartão está perto de aparecer */
  useEffect(() => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setNear(true); o.disconnect(); } }, { rootMargin: '400px' }); o.observe(li.current!); return () => o.disconnect(); }, []);
  useEffect(() => { if (!near) return; const t = setTimeout(() => setSrc(snapshot(`${p.id}:${p.blocks.length}:${c.textures}`, p.blocks, c.night, p.ground)), 60); return () => clearTimeout(t); }, [near, p, c.night, c.textures]);
  return <li className="card" ref={li}><a href={`#/p/${p.id}`}><span className="card-photo">{src && <img src={src} alt="" />}</span><strong>{p.title}</strong><span>{total} blocos em {p.steps.length} etapas</span></a>{onRemove && <button className="plain small" onClick={() => onRemove(p)} aria-label={`Apagar ${p.title}`}>Apagar</button>}</li>;
}

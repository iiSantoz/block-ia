import { useEffect, useMemo, useState } from 'react';
import type { Project } from '../core/types';
import { GALLERY } from '../gallery';
import { loadProjects, removeProject } from '../core/store';
import { parseYouTube } from '../core/youtube';
import { snapshot } from '../render/viewer';
import { countBlocks } from '../core/commands';
import { go, type Common } from './App';
import { Scene } from './Scene';

export function LinkBar() {
  const [text, setText] = useState(''), [error, setError] = useState('');
  return <form className="linkbar" onSubmit={e => { e.preventDefault(); const v = parseYouTube(text); if (!v) { setError(text.trim() ? 'Esse link não é de um vídeo do YouTube. Copie o endereço do vídeo e cole aqui.' : 'Cole o link de um vídeo do YouTube.'); return; } sessionStorage.setItem('blocai:auto', v.id); go(`/criar/${v.id}`); }}>
    <label htmlFor="link">Link do vídeo no YouTube</label>
    <div className="linkbar-row"><input id="link" type="text" inputMode="url" autoComplete="off" placeholder="https://www.youtube.com/watch?v=…" value={text} onChange={e => { setText(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby={error ? 'link-erro' : undefined} /><button className="torch" type="submit">Construir</button></div>
    {error && <p id="link-erro" className="error" role="alert">{error}</p>}
  </form>;
}
export function Home(c: Common) {
  const [mine, setMine] = useState(loadProjects), hero = GALLERY[0];
  return <main className="home">
    <section className="hero">
      <Scene blocks={hero.blocks} night={c.night} textures={c.textures} spin shift label="Casa do fazendeiro girando em 3D" />
      <div className="hero-text"><h1>Cole o vídeo. Construa a casa.</h1><p>Um tutorial do YouTube vira modelo 3D, plantas por camada, passo a passo e lista de blocos.</p></div>
      <LinkBar />
    </section>
    {mine.length > 0 && <Shelf title="Suas construções" list={mine} c={c} onRemove={p => { if (confirm(`Apagar "${p.title}"? Não dá para desfazer.`)) { removeProject(p.id); setMine(loadProjects()); } }} />}
    <Shelf title="Prontas para abrir" list={GALLERY.filter(g => !mine.some(m => m.id === g.id))} c={c} />
    <footer><p>A leitura do vídeo é feita pelo Gemini, com a sua chave gratuita do Google. O resultado é aproximado e pode ser corrigido no editor.</p><p>Não é um produto oficial do Minecraft. Não foi aprovado pela Mojang nem pela Microsoft.</p></footer>
  </main>;
}
function Shelf({ title, list, c, onRemove }: { title: string; list: Project[]; c: Common; onRemove?: (p: Project) => void }) {
  return <section className="shelf"><h2>{title}</h2><ul>{list.map(p => <Card key={p.id} p={p} c={c} onRemove={onRemove} />)}</ul></section>;
}
function Card({ p, c, onRemove }: { p: Project; c: Common; onRemove?: (p: Project) => void }) {
  const [src, setSrc] = useState(''), total = useMemo(() => countBlocks(p.blocks).reduce((n, [, k]) => n + k, 0), [p]);
  useEffect(() => { const t = setTimeout(() => setSrc(snapshot(`${p.id}:${p.blocks.length}:${c.textures}`, p.blocks, c.night)), 60); return () => clearTimeout(t); }, [p, c.night, c.textures]);
  return <li className="card"><a href={`#/p/${p.id}`}><span className="card-photo">{src && <img src={src} alt="" />}</span><strong>{p.title}</strong><span>{total} blocos em {p.steps.length} etapas</span></a>{onRemove && <button className="plain small" onClick={() => onRemove(p)} aria-label={`Apagar ${p.title}`}>Apagar</button>}</li>;
}

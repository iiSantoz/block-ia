import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { Project as P } from '../core/types';
import { GALLERY, isGrande, openGrande } from '../gallery';
import { decodeProject } from '../core/share';
import { loadProjects, loadSettings, saveProject, saveSettings, type Settings } from '../core/store';
import { Home } from './Home';
import { Project } from './Project';
import { SettingsDialog } from './SettingsDialog';

/* A leitura de vídeo só existe com `npm run dev`: os termos do Gemini não permitem
   oferecê-la num site que menores de 18 podem acessar. Não troque por outra condição. */
const Create = import.meta.env.DEV ? lazy(() => import('./Create').then(m => ({ default: m.Create }))) : null;

export interface Common { settings: Settings; update: (s: Partial<Settings>) => void; night: boolean; textures: number; openSettings: () => void }
const route = () => { const [, page = '', ...rest] = location.hash.replace(/^#/, '').split('/'); return { page, arg: rest.join('/') }; };
export const go = (path: string) => { location.hash = path; };

export function App() {
  const [at, setAt] = useState(route), [settings, setSettings] = useState(loadSettings), [open, setOpen] = useState(false), [textures, setTextures] = useState(0);
  const [system, setSystem] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches), night = settings.night ?? system;
  useEffect(() => { const f = () => { setAt(route()); scrollTo(0, 0); }, m = matchMedia('(prefers-color-scheme: dark)'), g = () => setSystem(m.matches); addEventListener('hashchange', f); m.addEventListener('change', g); return () => { removeEventListener('hashchange', f); m.removeEventListener('change', g); }; }, []);
  useEffect(() => { document.documentElement.dataset.time = night ? 'noite' : 'dia'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#18204a' : '#9ed2f0'); }, [night]);
  const update = useCallback((s: Partial<Settings>) => setSettings(o => { const n = { ...o, ...s }; saveSettings(n); return n; }), []);
  const common: Common = { settings, update, night, textures, openSettings: () => setOpen(true) };
  return <>
    <header className="top">
      <a className="logo" href="#/"><img src="/icon.svg" alt="" width="28" height="28" />Block IA</a>
      <div className="top-actions">
        <button className="plain" onClick={() => update({ night: !night })}>{night ? 'Ver de dia' : 'Ver de noite'}</button>
        <button className="plain" onClick={() => setOpen(true)}>Ajustes</button>
      </div>
    </header>
    {at.page === 'criar' && Create ? <Suspense><Create key={at.arg} video={at.arg} {...common} /></Suspense> : at.page === 'p' || at.page === 'v' ? <Open key={at.page + at.arg} page={at.page} arg={at.arg} common={common} /> : <Home {...common} />}
    {open && <SettingsDialog {...common} onTextures={() => setTextures(t => t + 1)} onClose={() => setOpen(false)} />}
  </>;
}
function Open({ page, arg, common }: { page: string; arg: string; common: Common }) {
  const [p, setP] = useState<P | null | undefined>(() => (page === 'p' ? loadProjects().find(q => q.id === arg) ?? GALLERY.find(q => q.id === arg) ?? (isGrande(arg) ? undefined : null) : undefined));
  useEffect(() => { if (page === 'v') decodeProject(arg).then(setP, () => setP(null)); else if (p === undefined) openGrande(arg).then(setP, () => setP(null)); }, [page, arg]);
  if (p === undefined) return <main className="message"><p>Abrindo a construção…</p></main>;
  if (!p) return <main className="message"><h1>Não achei essa construção</h1><p>{page === 'v' ? 'O link está incompleto. Peça para a pessoa copiar e mandar de novo.' : 'Ela pode ter sido apagada ou estar salva em outro aparelho.'}</p><a className="button" href="#/">Ir para o início</a></main>;
  return <Project initial={p} shared={page === 'v'} {...common} onSave={q => { const ok = saveProject(q); return ok; }} />;
}

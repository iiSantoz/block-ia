import { createRoot } from 'react-dom/client';
import '@fontsource-variable/handjet';
import '@fontsource-variable/onest';
import './style.css';
import { App } from './ui/App';
import { loadTextures } from './core/store';
import { useGameTextures } from './render/textures';
import { parseYouTube } from './core/youtube';

/* link recebido pelo "Compartilhar" do celular */
const q = new URLSearchParams(location.search);
if (q.size) { const yt = parseYouTube(['url', 'text', 'title'].map(k => q.get(k) ?? '').join(' ')); history.replaceState(null, '', yt ? `/#/criar/${yt.id}` : '/'); }
const files = await loadTextures();
if (files?.size) await useGameTextures(files).catch(() => {});
createRoot(document.getElementById('app')!).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

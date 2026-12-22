import { createRoot } from 'react-dom/client';
import '@fontsource-variable/handjet';
import '@fontsource-variable/onest';
import './style.css';
import { App } from './ui/App';
import { loadSettings, loadTextures, saveSettings } from './core/store';
import { useGameTextures } from './render/textures';

/* a primeira versão pública guardava uma chave do Google: apaga a de quem salvou */
if (import.meta.env.PROD) { const s = loadSettings(); if (s.key) saveSettings({ ...s, key: '' }); }
const files = await loadTextures();
if (files?.size) await useGameTextures(files).catch(() => {});
createRoot(document.getElementById('app')!).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

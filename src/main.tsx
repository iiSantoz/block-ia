import { createRoot } from 'react-dom/client';
import '@fontsource-variable/handjet';
import '@fontsource-variable/onest';
import './style.css';
import { App } from './ui/App';
import { loadSettings, loadTextures, saveSettings, saveTextures, texturesFrom } from './core/store';
import { readJar } from './core/jar';
import { useGameTextures } from './render/textures';

/* a primeira versão pública guardava uma chave do Google: apaga a de quem salvou */
if (import.meta.env.PROD) { const s = loadSettings(); if (s.key) saveSettings({ ...s, key: '' }); }
let files = await loadTextures();
/* na versão local, usa as texturas do Minecraft instalado e troca quando o jogo atualiza, a não ser que a pessoa tenha escolhido outras em Ajustes */
if (import.meta.env.DEV && !['proprias', 'arquivo'].includes(texturesFrom() ?? '')) {
  try {
    const from = (await fetch('/__minecraft.jar', { method: 'HEAD' })).headers.get('x-versao');
    if (from && (from !== texturesFrom() || !files?.size)) { files = await readJar(await (await fetch('/__minecraft.jar')).blob()); await saveTextures(files, from); }
  } catch { /* sem o jogo instalado, ficam as texturas próprias */ }
}
if (files?.size) await useGameTextures(files).catch(() => {});
createRoot(document.getElementById('app')!).render(<App />);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

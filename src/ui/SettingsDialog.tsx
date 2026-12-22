import { useEffect, useRef, useState } from 'react';
import { MODELS } from '../core/gemini';
import { readJar } from '../core/jar';
import { clearTextures, saveTextures } from '../core/store';
import { hasGameTextures, useGameTextures } from '../render/textures';
import { forgetShots } from '../render/viewer';
import type { Common } from './App';
import { KeyForm } from './KeyForm';

export function SettingsDialog({ settings, update, onClose, onTextures }: Common & { onClose: () => void; onTextures: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [on, setOn] = useState(hasGameTextures);
  useEffect(() => { ref.current?.showModal(); }, []);
  const apply = async (f: () => Promise<string>) => { setBusy(true); setMsg(''); try { setMsg(await f()); setOn(hasGameTextures()); forgetShots(); onTextures(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Não consegui ler esse arquivo.'); } setBusy(false); };
  return <dialog ref={ref} onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current?.close(); }} aria-labelledby="aj">
    <div className="dialog-body"><div className="dialog-head"><h2 id="aj">Ajustes</h2><button className="plain" onClick={() => ref.current?.close()}>Fechar</button></div>
      <h3>Chave do Google</h3>
      {settings.key ? <div className="row"><p>Chave salva neste navegador.</p><button onClick={() => update({ key: '' })}>Apagar chave</button></div> : <KeyForm label="Salvar chave" onSave={k => update({ key: k })} />}
      <h3>Modelo da IA</h3>
      <div className="options" role="radiogroup" aria-label="Modelo da IA">{MODELS.map(m => <label key={m.id}><input type="radio" name="modelo" checked={settings.model === m.id} onChange={() => update({ model: m.id })} /><span><strong>{m.name}</strong><small>{m.hint}</small></span></label>)}</div>
      <h3>Texturas do jogo</h3>
      <p>{on ? 'Usando as texturas da sua cópia do Minecraft.' : 'Se você tem o Minecraft Java neste computador, escolha o arquivo .jar da versão. Ele fica na pasta .minecraft, em versions. Nada é enviado: a leitura acontece no navegador.'}</p>
      <div className="row"><label className="button file">{busy ? 'Lendo…' : on ? 'Trocar arquivo' : 'Escolher arquivo .jar'}<input type="file" accept=".jar,.zip" disabled={busy} onChange={e => { const f = e.target.files?.[0]; if (f) apply(async () => { const t = await readJar(f); await useGameTextures(t); await saveTextures(t).catch(() => {}); return 'Texturas do jogo aplicadas.'; }); e.target.value = ''; }} /></label>
        {on && <button disabled={busy} onClick={() => apply(async () => { await useGameTextures(new Map()); await clearTextures().catch(() => {}); return 'Voltei às texturas do Blocaí.'; })}>Usar as do Blocaí</button>}</div>
      <p role="status">{msg}</p>
    </div></dialog>;
}

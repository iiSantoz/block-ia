import { MODELS } from '../core/gemini';
import type { Common } from './App';
import { KeyForm } from './KeyForm';

export function AiSettings({ settings, update }: Pick<Common, 'settings' | 'update'>) {
  return <>
      <h3>Chave do Google</h3>
      {settings.key ? <div className="row"><p>Chave salva neste navegador.</p><button onClick={() => update({ key: '' })}>Apagar chave</button></div> : <KeyForm label="Salvar chave" onSave={k => update({ key: k })} />}
      <h3>Modelo da IA</h3>
      <div className="options" role="radiogroup" aria-label="Modelo da IA">{MODELS.map(m => <label key={m.id}><input type="radio" name="modelo" checked={(settings.model || MODELS[0].id) === m.id} onChange={() => update({ model: m.id })} /><span><strong>{m.name}</strong><small>{m.hint}</small></span></label>)}</div>
  </>;
}

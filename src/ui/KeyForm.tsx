import { useState } from 'react';
export function KeyForm({ onSave, label }: { onSave: (k: string) => void; label: string }) {
  const [k, setK] = useState('');
  return <form className="keyform" onSubmit={e => { e.preventDefault(); if (k.trim()) onSave(k.trim()); }}>
    <ol><li>Abra o <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> e entre com sua conta. O Google exige 18 anos ou mais.</li><li>Crie uma chave de API e copie.</li><li>Cole abaixo. Você só faz isso uma vez.</li></ol>
    <label htmlFor="chave">Chave do Google</label>
    <input id="chave" type="password" autoComplete="off" spellCheck={false} value={k} onChange={e => setK(e.target.value)} />
    <p className="soft">A chave fica salva só neste navegador e é enviada só ao Google. Evite usar em computador compartilhado.</p>
    <button className="torch" disabled={!k.trim()}>{label}</button>
  </form>;
}

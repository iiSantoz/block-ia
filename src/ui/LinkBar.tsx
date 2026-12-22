import { useState } from 'react';
import { parseYouTube } from '../core/youtube';
import { go } from './App';

export function LinkBar() {
  const [text, setText] = useState(''), [error, setError] = useState('');
  return <form className="linkbar" onSubmit={e => { e.preventDefault(); const v = parseYouTube(text); if (!v) { setError(text.trim() ? 'Esse link não é de um vídeo do YouTube. Copie o endereço do vídeo e cole aqui.' : 'Cole o link de um vídeo do YouTube.'); return; } sessionStorage.setItem('blocai:auto', v.id); go(`/criar/${v.id}`); }}>
    <label htmlFor="link">Link do vídeo no YouTube</label>
    <div className="linkbar-row"><input id="link" type="text" inputMode="url" autoComplete="off" placeholder="https://www.youtube.com/watch?v=…" value={text} onChange={e => { setText(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby={error ? 'link-erro' : undefined} /><button className="torch" type="submit">Construir</button></div>
    {error && <p id="link-erro" className="error" role="alert">{error}</p>}
  </form>;
}

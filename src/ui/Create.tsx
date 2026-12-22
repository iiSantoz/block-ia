import { useEffect, useRef, useState } from 'react';
import type { Block } from '../core/types';
import { generate, MODELS, type Stage } from '../core/gemini';
import { runSteps } from '../core/commands';
import { parseYouTube } from '../core/youtube';
import { saveProject } from '../core/store';
import { go, type Common } from './App';
import { KeyForm } from './KeyForm';
import { Scene } from './Scene';

const STAGES: [Stage, string][] = [['enviando', 'Enviando o link ao Google'], ['assistindo', 'Assistindo ao vídeo'], ['montando', 'Montando bloco por bloco']];
const NONE: Block[] = [];
export function Create({ video, ...c }: { video: string } & Common) {
  const yt = parseYouTube('https://youtu.be/' + video), [stage, setStage] = useState<Stage | null>(null), [error, setError] = useState(''), [blocks, setBlocks] = useState<Block[]>(NONE), [steps, setSteps] = useState<string[]>([]), [secs, setSecs] = useState(0), abort = useRef<AbortController | null>(null);
  const start = async (key = c.settings.key) => {
    if (!yt) return; abort.current?.abort(); const a = (abort.current = new AbortController()); setError(''); setBlocks(NONE); setSteps([]); setSecs(0); setStage('enviando');
    try {
      const p = await generate({ url: yt.url, key, model: c.settings.model || MODELS[0].id, signal: a.signal, onStage: setStage, onPartial: r => { setSteps(r.steps.map(s => s.title)); setBlocks(runSteps(r.steps).blocks); } });
      if (a.signal.aborted) return; if (!saveProject(p)) throw new Error('O navegador está sem espaço para salvar. Apague uma construção antiga e tente de novo.'); location.replace(`#/p/${p.id}`);
    } catch (e) { if (!a.signal.aborted) { setError(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.'); setStage(null); } }
  };
  useEffect(() => { if (sessionStorage.getItem('blocai:auto') === video) { sessionStorage.removeItem('blocai:auto'); if (c.settings.key) start(); } return () => abort.current?.abort(); }, []);
  useEffect(() => { if (!stage) return; const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, [stage]);
  useEffect(() => { if (!stage) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [stage]);
  if (!yt) return <main className="message"><h1>Esse link não abriu</h1><p>Volte e cole o endereço de um vídeo do YouTube.</p><a className="button" href="#/">Ir para o início</a></main>;
  return <main className="work">
    <Scene blocks={blocks} night={c.night} textures={c.textures} label="Construção sendo montada" spin />
    <section className="panel create">
      <img className="thumb" src={`https://i.ytimg.com/vi/${yt.id}/hqdefault.jpg`} alt="Capa do vídeo escolhido" />
      {!c.settings.key ? <><h1>Falta uma chave do Google</h1><p>É ela que deixa a IA assistir ao vídeo. A versão gratuita basta para começar.</p><KeyForm label="Salvar e construir" onSave={k => { c.update({ key: k }); start(k); }} /></>
        : stage ? <><h1>Construindo</h1><ol className="stages">{STAGES.map(([s, n], i) => { const now = STAGES.findIndex(x => x[0] === stage); return <li key={s} aria-current={i === now ? 'step' : undefined} className={i < now ? 'done' : ''}>{n}</li>; })}</ol>
          <p className="soft" >Já se passaram {Math.floor(secs / 60)} min {String(secs % 60).padStart(2, '0')} s. Vídeos longos demoram mais. Deixe esta aba aberta.</p>
          <p className="sr" role="status">{STAGES.find(s => s[0] === stage)![1]}</p>
          {steps.length > 0 && <ul className="arrived">{steps.map((s, i) => <li key={i}>{s}</li>)}</ul>}
          <button onClick={() => { abort.current?.abort(); go('/'); }}>Cancelar</button></>
        : <><h1>{error ? 'Não deu certo' : 'Pronto para construir'}</h1>{error ? <p className="error" role="alert">{error}</p> : <p>A IA vai assistir ao vídeo e montar a construção. Isso usa o limite da sua chave do Google.</p>}<div className="row"><button className="torch" onClick={() => start()}>{error ? 'Tentar de novo' : 'Construir'}</button><button onClick={c.openSettings}>Ajustes</button></div></>}
    </section>
  </main>;
}

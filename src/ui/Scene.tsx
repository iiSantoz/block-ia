import { useEffect, useRef, useState } from 'react';
import { Viewer, type Hit, type ShowOptions, type Vec, type View } from '../render/viewer';
import type { Block } from '../core/types';

interface Props { blocks: Block[]; options?: ShowOptions; night: boolean; spin?: boolean; shift?: boolean; page?: boolean; views?: boolean; label: string; cursor?: Vec | null; onTap?: (h: Hit | null) => void; textures: number }
const VIEWS: [View, string][] = [['frente', 'Frente'], ['tras', 'Trás'], ['lado', 'Lado'], ['cima', 'De cima']];
export function Scene({ blocks, options, night, spin, shift, page, views, label, cursor, onTap, textures }: Props) {
  const host = useRef<HTMLDivElement>(null), viewer = useRef<Viewer | null>(null), tap = useRef(onTap), down = useRef<[number, number, number]>([0, 0, 0]), [broken, setBroken] = useState(false);
  tap.current = onTap;
  useEffect(() => { try { viewer.current = new Viewer(host.current!, { shift, page, fly: views, spin: spin && !matchMedia('(prefers-reduced-motion: reduce)').matches }); } catch { setBroken(true); } return () => { viewer.current?.dispose(); viewer.current = null; }; }, [spin]);
  useEffect(() => { viewer.current?.setNight(night); }, [night]);
  useEffect(() => { viewer.current?.redo(true); }, [textures]);
  useEffect(() => { viewer.current?.show(blocks, options); }, [blocks, options, spin]);
  useEffect(() => { viewer.current?.setCursor(cursor ?? null); }, [cursor]);
  return <div className="scene">
    <div ref={host} className="scene-canvas" role="img" aria-label={label}
      onPointerDown={e => { down.current = [e.clientX, e.clientY, e.timeStamp]; }}
      onPointerUp={e => { const [x, y, t] = down.current; if (tap.current && e.button === 0 && Math.hypot(e.clientX - x, e.clientY - y) < 7 && e.timeStamp - t < 500) tap.current(viewer.current?.pick(e.clientX, e.clientY) ?? null); }} />
    {broken && <p className="scene-broken">Este navegador não abriu o 3D. As camadas, os passos e os materiais funcionam mesmo assim.</p>}
    {views && !broken && <div className="views" role="group" aria-label="Ângulo da câmera">{VIEWS.map(([v, n]) => <button key={v} onClick={() => viewer.current?.look(v)}>{n}</button>)}</div>}
    {views && !broken && <ul className="fly" aria-label="Controles do voo"><li><kbd>W A S D</kbd> anda</li><li><kbd>Espaço</kbd> sobe</li><li><kbd>Shift</kbd> desce</li><li><kbd>Botão direito</kbd> segure e olhe</li></ul>}
  </div>;
}

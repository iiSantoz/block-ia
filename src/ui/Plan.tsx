import { useEffect, useRef, useState } from 'react';
import type { Block } from '../core/types';
import type { Extent } from '../render/viewer';
import { info, mainTexture } from '../render/shapes';
import { textureOf } from '../render/textures';
import { DIRS, OPPOSITE } from '../core/commands';
import { nameOf } from '../core/blocks';

const DIR: Record<string, string> = { north: 'o fundo', south: 'a frente', east: 'a direita', west: 'a esquerda' };
export function Plan({ blocks, y, extent, night, textures }: { blocks: Block[]; y: number; extent: Extent; night: boolean; textures: number }) {
  const ref = useRef<HTMLCanvasElement>(null), geo = useRef({ c: 1, m: 22 }), [w, setW] = useState(0), [pick, setPick] = useState('');
  const near = blocks.filter(b => b.y === y || b.y === y - 1), xs = near.map(b => b.x), zs = near.map(b => b.z), x0 = Math.min(...xs, extent.max[0]) - 1, x1 = Math.max(...xs, extent.min[0]) + 1, z0 = Math.min(...zs, extent.max[2]) - 1, z1 = Math.max(...zs, extent.min[2]) + 1;
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width))); o.observe(ref.current!.parentElement!); return () => o.disconnect(); }, []);
  useEffect(() => { setPick(''); }, [y]);
  useEffect(() => {
    const cv = ref.current!; if (!w || !near.length) return; const nx = x1 - x0 + 1, nz = z1 - z0 + 1, m = 22, c = Math.min(34, Math.max(nx > 100 ? 8 : 0, (w - m) / nx)), r = Math.min(devicePixelRatio || 1, 3, Math.sqrt(16e6 / ((m + c * nx) * (m + c * nz)))); /* larga demais: rola para o lado. O iPhone não desenha telas com mais de 16 milhões de pontos */ geo.current = { c, m };
    cv.width = (m + c * nx) * r; cv.height = (m + c * nz) * r; cv.style.width = m + c * nx + 'px'; cv.style.height = m + c * nz + 'px';
    const g = cv.getContext('2d')!; g.scale(r, r); g.imageSmoothingEnabled = false; const ink = getComputedStyle(cv).color;
    const draw = (b: Block, al: number) => {
      const i = info(b.b), X = m + (b.x - x0) * c, Z = m + (b.z - z0) * c, f = i.st.facing; let q = [0, 0, 1, 1]; g.globalAlpha = al;
      const edge = (d: string, k: number) => ({ north: [0, 0, 1, k], south: [0, 1 - k, 1, k], west: [0, 0, k, 1], east: [1 - k, 0, k, 1] } as Record<string, number[]>)[d] ?? q;
      if (['fence', 'wall', 'lantern', 'stand', 'torch', 'chain', 'pot'].includes(i.shape)) q = [0.25, 0.25, 0.5, 0.5]; if (i.shape === 'button') q = [0.35, 0.35, 0.3, 0.3];
      if (i.shape === 'door' || (i.shape === 'trapdoor' && i.st.open === 'true') || i.shape === 'ladder') q = edge(OPPOSITE[f], 0.28); if (i.shape === 'gate') q = f === 'east' || f === 'west' ? [0.35, 0, 0.3, 1] : [0, 0.35, 1, 0.3];
      if (i.shape === 'pane') { const s = (d: number) => blocks.some(k => k.y === b.y && k.z === b.z && k.x === b.x + d && (info(k.b).full || info(k.b).shape === 'pane')); q = s(1) || s(-1) ? [0, 0.35, 1, 0.3] : [0.35, 0, 0.3, 1]; g.fillStyle = '#3d9fd0'; g.fillRect(X + q[0] * c, Z + q[1] * c, q[2] * c, q[3] * c); g.globalAlpha = 1; return; }
      const t = i.shape === 'log' ? (i.st.axis === 'x' ? mainTexture(i.id) + '@90' : mainTexture(i.id, i.st.axis !== 'z')) : mainTexture(i.id, !i.st.facing || i.id === 'crafting_table');
      g.drawImage(textureOf(t), X + q[0] * c, Z + q[1] * c, q[2] * c, q[3] * c);
      if (i.shape === 'stairs' && al === 1) { const [dx, dz] = DIRS[f] ?? DIRS.north; g.save(); g.translate(X + c / 2, Z + c / 2); g.rotate(Math.atan2(dz, dx)); g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.moveTo(c * 0.3, 0); g.lineTo(-c * 0.2, -c * 0.27); g.lineTo(-c * 0.2, c * 0.27); g.closePath(); g.stroke(); g.fill(); g.restore(); }
      g.globalAlpha = 1;
    };
    for (const b of near) if (b.y === y - 1) draw(b, 0.2); for (const b of near) if (b.y === y) draw(b, 1);
    g.strokeStyle = ink; g.globalAlpha = 0.16; g.beginPath(); for (let i = 0; i <= nx; i++) { g.moveTo(m + i * c, m); g.lineTo(m + i * c, m + nz * c); } for (let i = 0; i <= nz; i++) { g.moveTo(m, m + i * c); g.lineTo(m + nx * c, m + i * c); } g.stroke(); g.globalAlpha = 1;
    g.fillStyle = ink; g.font = '500 12px "Onest Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const every = Math.ceil(22 / c);
    for (let x = x0; x <= x1; x++) { const n = x - extent.min[0] + 1; if (n > 0 && (n - 1) % every === 0) g.fillText(String(n), m + (x - x0 + 0.5) * c, m / 2); } for (let z = z0; z <= z1; z++) { const n = z - extent.min[2] + 1; if (n > 0 && (n - 1) % every === 0) g.fillText(String(n), m / 2, m + (z - z0 + 0.5) * c); }
  }, [blocks, y, w, night, textures]);
  return <div className="plan"><canvas ref={ref} role="img" aria-label={`Planta da camada ${y + 1}`} onClick={e => { const b = e.currentTarget.getBoundingClientRect(), { c, m } = geo.current, x = Math.floor((e.clientX - b.left - m) / c) + x0, z = Math.floor((e.clientY - b.top - m) / c) + z0, h = blocks.find(k => k.x === x && k.y === y && k.z === z); if (!h) { setPick('Vazio nesta camada'); return; } const i = info(h.b); setPick(`${nameOf(i.id)}, coluna ${x - extent.min[0] + 1}, linha ${z - extent.min[2] + 1}${i.shape === 'stairs' && i.st.facing ? `, sobe para ${DIR[i.st.facing]}` : ''}${i.st.half === 'top' ? ', de cabeça para baixo' : ''}${i.st.type === 'top' ? ', na metade de cima' : ''}`); }} />
    <p role="status">{pick || 'Toque num quadrado para ver o bloco.'}</p></div>;
}

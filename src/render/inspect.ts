import type { Block } from '../core/types';
import { GALLERY } from '../gallery';
import { Viewer, type Vec } from './viewer';

/** Conferência na versão local, pelo console: mostra a construção de vários ângulos, por cima da página. */
export async function ver(id: string, cols: number, ...shots: [from: Vec, to: Vec, keep?: (b: Block) => boolean][]) {
  const p = GALLERY.find(g => g.id === id)!, W = innerWidth, H = innerHeight, rows = Math.ceil(shots.length / cols);
  document.getElementById('conferir')?.remove();
  const o = document.createElement('div'); o.id = 'conferir'; o.style.cssText = `position:fixed;inset:0;z-index:999;background:linear-gradient(#9ed2f0,#d6eef9);display:grid;grid-template-columns:repeat(${cols},1fr);overflow:hidden`; document.body.append(o);
  for (const [from, to, keep] of shots) {
    const v = new Viewer(document.createElement('div'), { size: [Math.floor(W / cols), Math.floor(H / rows)] }); v.show(keep ? p.blocks.filter(keep) : p.blocks, { sea: p.ground === 'mar' ? 'fundo' : p.ground === 'agua', rock: p.ground === 'pedra', ground: p.ground !== 'vazio' }); v.from(from, to);
    const i = new Image(); i.src = v.image(); v.dispose(); await i.decode(); o.append(i);
  }
  return p.blocks.length;
}

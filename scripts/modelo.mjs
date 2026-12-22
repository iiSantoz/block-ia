/* Ajudantes para escrever uma construção em comandos. Veja docs/COMO-MODELAR.md. */
import { writeFileSync } from 'node:fs';
export function novoModelo(meta) {
  const steps = []; let c = [];
  const set = (x, y, z, b) => c.push(`set ${x} ${y} ${z} ${b}`);
  return {
    step: (title, text) => { c = []; steps.push({ title, text, commands: c }); },
    set,
    fill: (x1, y1, z1, x2, y2, z2, b) => c.push(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} ${b}`),
    walls: (x1, y1, z1, x2, y2, z2, b) => c.push(`walls ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} ${b}`),
    gable: (x1, y, z1, x2, z2, eixo, b) => c.push(`gable ${x1} ${y} ${z1} ${x2} ${z2} ${eixo} ${b}`),
    salvar: () => { writeFileSync(new URL(`../src/gallery/${meta.id}.json`, import.meta.url), JSON.stringify({ ...meta, steps })); console.log(meta.id, steps.length, 'etapas', steps.reduce((n, s) => n + s.commands.length, 0), 'comandos'); },
  };
}

/** escolhe um material de uma lista sempre do mesmo jeito para a mesma posição (parede misturada) */
export const mistura = (x, y, z, ...m) => { const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return m[Math.floor((h - Math.floor(h)) * m.length)]; };
/** copa arredondada; não apaga o que já existe se "livre" devolver false */
export function copa(set, cx, cy, cz, rx, ry, rz, folha = 'oak_leaves', livre = () => true) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) for (let z = -rz; z <= rz; z++) if ((x / (rx + .4)) ** 2 + (y / (ry + .4)) ** 2 + (z / (rz + .4)) ** 2 <= 1 && livre(cx + x, cy + y, cz + z)) set(cx + x, cy + y, cz + z, folha); }

/**
 * Telhados de duas águas que podem se cruzar: em cada coluna fica só o mais alto.
 * Cada um: eixo da cumeeira ('x' ou 'z'), c (posição da cumeeira), alt (altura por distância da cumeeira: alt[0] é a própria cumeeira),
 * de/ate (começo e fim no eixo), mat(a, d) = madeira naquele ponto, laje = false tira a laje do topo.
 * Devolve teto(x, z): a altura do bloco mais baixo do telhado na coluna, para fechar as empenas até ele.
 */
export function telhados(set, lista) {
  const cols = new Map(), base = new Map();
  for (const t of lista) for (let a = t.de; a <= t.ate; a++) for (let k = 1 - t.alt.length; k < t.alt.length; k++) {
    const d = Math.abs(k), x = t.eixo === 'x' ? a : t.c + k, z = t.eixo === 'x' ? t.c + k : a, key = x + ',' + z, h = t.alt[d], o = cols.get(key);
    if (!o || h > o.h) cols.set(key, { h, d, k, t, a, x, z });
  }
  for (const { h, d, k, t, a, x, z } of cols.values()) {
    const m = t.mat ? t.mat(a, d) : 'spruce', f = t.eixo === 'x' ? (k < 0 ? 'south' : 'north') : (k < 0 ? 'east' : 'west'); let low = h;
    if (!d) { set(x, h, z, m + '_planks'); if (t.laje !== false) set(x, h + 1, z, (t.cume ?? m) + '_slab'); } else set(x, h, z, m + '_stairs[facing=' + f + ']');
    const next = t.alt[d + 1]; if (next !== undefined) for (let y = h - 1; y > next; y--) { set(x, y, z, m + '_planks'); low = y; }
    base.set(x + ',' + z, low);
  }
  return (x, z) => base.get(x + ',' + z);
}

/**
 * Telhado só de lajes. h(x, z) = altura do topo em meios blocos (ou null para não cobrir). mat(x, z) = madeira.
 * parede(x, z) = true onde há parede embaixo: ali o meio bloco que sobraria é fechado com tábua.
 * Devolve ate(x, z): a altura do último bloco inteiro que cabe embaixo do telhado.
 */
export function lajes(set, x1, z1, x2, z2, h, mat, parede = () => false) {
  for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) { const t = h(x, z); if (t === null) continue; const m = mat(x, z); set(x, Math.ceil(t / 2), z, t % 2 ? `${m}_slab` : parede(x, z) ? `${m}_planks` : `${m}_slab[type=top]`); }
  return (x, z) => Math.ceil(h(x, z) / 2) - 1;
}

/** Telhado pontudo de torre 3 x 3 com centro em (cx, cz). "beiralTorre" é a base larga, a partir da altura y; "pontaTorre" é o resto, até y + 9. */
const cruz = [[0, -1, 'south'], [0, 1, 'north'], [-1, 0, 'east'], [1, 0, 'west']], volta = { south: 'north', north: 'south', east: 'west', west: 'east' };
const cheio = (set, x1, y1, z1, x2, y2, z2, b) => { for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) set(x, y, z, b); };
const anel = (set, cx, y, cz, r, b) => { for (let i = -r; i <= r; i++) for (const [x, z, f] of [[i, -r, 'south'], [i, r, 'north'], [-r, i, 'east'], [r, i, 'west']]) if (Math.abs(i) < r || z === -r || z === r) set(cx + x, y, cz + z, b(f, i)); };
export function beiralTorre(set, cx, y, cz) {
  anel(set, cx, y, cz, 2, f => `spruce_stairs[facing=${f},half=top]`); anel(set, cx, y + 1, cz, 2, (f, i) => `${i ? 'oak' : 'spruce'}_stairs[facing=${f}]`);
  for (const [x, z, f] of cruz) set(cx + 3 * x, y + 1, cz + 3 * z, `spruce_stairs[facing=${f},half=top]`); cheio(set, cx - 1, y + 1, cz - 1, cx + 1, y + 1, cz + 1, 'oak_planks');
}
export function pontaTorre(set, cx, y, cz) {
  anel(set, cx, y + 2, cz, 2, (f, i) => (Math.abs(i) === 2 ? 'oak_slab' : `${i ? 'oak' : 'spruce'}_stairs[facing=${f}]`)); cheio(set, cx - 1, y + 2, cz - 1, cx + 1, y + 3, cz + 1, 'oak_planks');
  for (const h of [y + 2, y + 3]) for (const [x, z] of cruz) set(cx + x, h, cz + z, 'spruce_planks');
  anel(set, cx, y + 4, cz, 1, (f, i) => (i ? `oak_stairs[facing=${f}]` : 'spruce_planks')); cheio(set, cx, y + 4, cz, cx, y + 7, cz, 'spruce_planks');
  for (const [x, z, f] of cruz) { set(cx + x, y + 5, cz + z, `spruce_stairs[facing=${f}]`); set(cx + x, y + 6, cz + z, `spruce_trapdoor[facing=${volta[f]},open=true]`); }
  set(cx, y + 8, cz, 'brick_wall'); set(cx, y + 9, cz, 'spruce_fence');
}

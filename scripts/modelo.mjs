/* Ajudantes para escrever uma construção em comandos. Veja docs/COMO-MODELAR.md. */
import { writeFileSync } from 'node:fs';
export function novoModelo(meta) {
  const steps = []; let c = [];
  return {
    step: (title, text) => { c = []; steps.push({ title, text, commands: c }); },
    set: (x, y, z, b) => c.push(`set ${x} ${y} ${z} ${b}`),
    fill: (x1, y1, z1, x2, y2, z2, b) => c.push(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} ${b}`),
    walls: (x1, y1, z1, x2, y2, z2, b) => c.push(`walls ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} ${b}`),
    gable: (x1, y, z1, x2, z2, eixo, b) => c.push(`gable ${x1} ${y} ${z1} ${x2} ${z2} ${eixo} ${b}`),
    salvar: () => { writeFileSync(new URL(`../src/gallery/${meta.id}.json`, import.meta.url), JSON.stringify({ ...meta, steps })); console.log(meta.id, steps.length, 'etapas', steps.reduce((n, s) => n + s.commands.length, 0), 'comandos'); },
  };
}

/* node scripts/pronta.mjs <id do vídeo> <estado> "observação" : atualiza docs/FILA.md */
import { readFileSync, writeFileSync } from 'node:fs';
const [, , video, estado, obs = ''] = process.argv, f = new URL('../docs/FILA.md', import.meta.url); let n = 0;
const out = readFileSync(f, 'utf8').split('\n').map(l => { if (!/^\| \d+ \|/.test(l) || !l.includes('v=' + video)) return l; n++; const c = l.split('|'); c[2] = ` ${estado} `; c[7] = ` ${obs} `; return c.join('|'); });
if (n !== 1) throw new Error('vídeo não está na fila: ' + video);
writeFileSync(f, out.join('\n')); console.log(video, estado);

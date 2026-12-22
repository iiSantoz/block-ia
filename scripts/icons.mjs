/* desenha o ícone (bloco com sinal de "play") em SVG e PNG */
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
const N = 16, C = { s: [158, 210, 240], g: [111, 168, 67], h: [140, 196, 90], d: [134, 96, 67], e: [106, 74, 50], t: [255, 181, 46] };
const g = Array.from({ length: N }, () => Array(N).fill('s'));
for (let y = 2; y < 14; y++) for (let x = 2; x < 14; x++) g[y][x] = y < 4 ? 'h' : y < 5 || (y === 5 && x % 3) ? 'g' : (x * 7 + y * 5) % 6 ? 'd' : 'e';
[1, 2, 3, 4, 3, 2, 1].forEach((w, i) => { for (let x = 0; x < w + 1; x++) g[5 + i][6 + x] = 't'; });
let r = ''; g.forEach((row, y) => row.forEach((c, x) => { if (c !== 's') r += `<path fill="rgb(${C[c]})" d="M${x} ${y}h1v1h-1z"/>`; }));
writeFileSync('public/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 1 14 14" shape-rendering="crispEdges">${r}</svg>`);
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc32(b), d.length + 8); return o; };
for (const S of [192, 512]) { const k = S / N, raw = Buffer.alloc((S * 3 + 1) * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) raw.set(C[g[(y / k) | 0][(x / k) | 0]], y * (S * 3 + 1) + 1 + x * 3); const h = Buffer.alloc(13); h.writeUInt32BE(S); h.writeUInt32BE(S, 4); h[8] = 8; h[9] = 2; writeFileSync(`public/icon-${S}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); }

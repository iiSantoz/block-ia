/* Gera src/gallery/navio.json. x = popa → proa, z = lados (0 no meio), y = 0 na linha d'água. */
import { novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 2, id: 'navio', title: 'Navio medieval', summary: 'Veleiro de três mastros com dois conveses altos, cabine, porão e cestos de vigia.', ground: 'agua', source: { url: 'https://www.youtube.com/watch?v=XTG35TcueK8', author: 'Catlinecrafting' } });
const both = (z, f) => (z ? [z, -z] : [0]).forEach(f);
const out = z => (z > 0 ? 'south' : 'north'), into = z => (z > 0 ? 'north' : 'south');
const SP = 'spruce_planks', OK = 'oak_planks', W = 'white_wool', L = a => `stripped_spruce_log${a === 'y' ? '' : `[axis=${a}]`}`;
const ST = (f, top) => `spruce_stairs[facing=${f}${top ? ',half=top' : ''}]`, TR = 'spruce_trapdoor', side = f => `spruce_trapdoor[facing=${f},open=true]`;

step('Fundo do casco', 'Comece na linha d\'água com um retângulo de tábuas de abeto de 16 por 5. Na popa, acrescente uma fileira de 3. Na proa, uma de 3 e depois uma de 1, formando a ponta.');
fill(1, 0, -2, 16, 0, 2, SP); fill(0, 0, -1, 0, 0, 1, SP); fill(17, 0, -1, 17, 0, 1, SP); set(18, 0, 0, SP);

step('Costado', 'Suba os lados um bloco para fora do fundo, com 4 de altura: abeto, carvalho, abeto e, no topo, tronco de abeto descascado deitado. Na fileira de carvalho, deixe 5 vãos de 1 bloco de cada lado, como no desenho: são as vigias da próxima etapa. A cada altura, avance 1 bloco na popa e na quilha da proa. As escadas de cabeça para baixo suavizam os degraus.');
const VIG = [2, 5, 8, 11, 14], row = { 1: SP, 2: OK, 3: SP, 4: L('x') };
for (let y = 1; y <= 4; y++) {
  const xs = 2 - y, xe = [0, 16, 17, 18, 19][y], sw = y < 2 ? 2 : 3;
  both(3, z => { for (let x = xs; x <= xe; x++) if (y !== 2 || !VIG.includes(x)) set(x, y, z, row[y]); if (y < 4) { set(xe + 1, y, z, ST('west', true)); } });
  fill(xs - 1, y, -sw + 1, xs - 1, y, sw - 1, y === 4 ? L('z') : SP);
  both(2, z => { fill(xe + 1, y, z, xe + 1, y, z, y === 4 ? L('x') : y === 2 ? OK : SP); if (y < 4) set(xe + 2, y, z, ST('west', true)); });
  both(1, z => { fill(xe + 2, y, z, xe + 2, y, z, y === 4 ? L('x') : SP); if (y < 4) set(xe + 3, y, z, ST('west', true)); });
  fill(xe + 2, y, 0, xe + 3, y, 0, SP); set(xe + 4, y, 0, ST('west', true));
}
both(1, z => set(-1, 1, z, side('west'))); both(2, z => set(-3, 3, z, side('west')));

step('Borda e vigias', 'Por fora do tronco, faça uma borda de lajes de carvalho na metade de cima, com apoios embaixo dos pilares. No costado, abra 5 vigias de cada lado: um alçapão de carvalho em pé no vão e um alçapão de abeto deitado por fora, como tampa.');
both(4, z => {
  fill(-1, 4, z, 18, 4, z, 'oak_slab[type=top]');
  for (const x of [2, 6, 10, 14, 18]) { set(x, 4, z, OK); set(x, 3, z, `oak_stairs[facing=${into(z)},half=top]`); }
});
for (const x of VIG) both(3, z => { set(x, 2, z, `oak_trapdoor[facing=${into(z)},open=true]`); set(x, 2, z + Math.sign(z), `${TR}[half=top]`); });

step('Convés principal', 'Na altura do tronco, ponha uma fileira de tábuas de cada lado e deixe 3 blocos livres no meio. Atravesse 2 vigas de tronco: uma onde vai o mastro principal e outra perto da proa, que fica 1 bloco mais curta, para a escada de mão do porão. Cubra o vão com alçapões de carvalho no alto do bloco, que deixam a luz passar para o porão.');
both(2, z => fill(4, 4, z, 12, 4, z, SP)); fill(8, 4, -2, 8, 4, 2, L('z')); fill(13, 4, -1, 13, 4, 2, L('z'));
for (const x of [5, 6, 7, 9, 10, 11, 12]) for (const z of [-1, 0, 1]) set(x, 4, z, 'oak_trapdoor[half=top]');
both(1, z => set(4, 4, z, SP));

step('Convés da proa', 'Um bloco acima do principal. Faça uma moldura de tronco, com uma viga no meio, e preencha com tábuas de abeto. Ela acompanha o bico do casco: 7 de largura, depois 5, 3 e 1.');
fill(14, 5, -3, 18, 5, 3, SP); fill(19, 5, -3, 19, 5, 3, SP); fill(20, 5, -2, 20, 5, 2, SP); fill(21, 5, -1, 21, 5, 1, SP); fill(14, 5, -3, 14, 5, 3, L('z')); fill(15, 5, 0, 20, 5, 0, L('x')); both(3, z => fill(15, 5, z, 18, 5, z, L('x')));
fill(14, 4, -2, 14, 4, 2, SP); both(4, z => fill(15, 5, z, 18, 5, z, 'oak_slab[type=top]')); set(22, 5, 0, SP); set(23, 5, 0, SP);

step('Convés da popa', 'Dois blocos acima do principal. Feche a parede com a porta no meio, entre dois troncos, e suba os lados com tábuas. O piso avança para trás, sobre a água. A porta fica um degrau abaixo do convés, e as escadas sobem dos dois lados dela.');
both(3, z => { fill(-3, 5, z, 3, 5, z, SP); fill(-3, 6, z, 3, 6, z, L('x')); }); fill(-4, 5, -2, -4, 5, 2, SP); both(3, z => set(-4, 5, z, ST('east', true))); both(2, z => set(-5, 5, z, ST('east', true))); fill(-5, 5, -1, -5, 5, 1, OK);
fill(-4, 6, -3, 2, 6, 3, SP); fill(-5, 6, -2, -5, 6, 2, SP); fill(-4, 6, 0, 2, 6, 0, L('x')); fill(3, 6, -3, 3, 6, 3, L('z'));
fill(3, 4, -2, 3, 5, 2, SP); both(1, z => fill(3, 4, z, 3, 5, z, L('y'))); fill(3, 4, 0, 3, 5, 0, 'air'); fill(-2, 3, -2, 4, 3, 2, SP); set(3, 4, 0, 'spruce_door[facing=west]'); set(4, 4, 0, ST('east'));
both(2, z => { set(5, 5, z, ST('west')); set(4, 5, z, SP); set(4, 6, z, ST('west')); }); both(3, z => { set(5, 5, z, ST('west')); set(4, 5, z, SP); set(4, 6, z, ST('west')); });
for (const z of [-1, 0, 1]) set(4, 6, z, `${TR}[half=top]`);
both(4, z => { fill(-3, 6, z, 1, 6, z, 'oak_slab[type=top]'); set(-3, 5, z, `oak_stairs[facing=${into(z)},half=top]`); });

step('Parapeito', 'O parapeito é feito de atris virados para fora, com alçapões de abeto em cima. Entre eles vão pilares de tronco com uma laje. No convés principal, a ordem é: 2 atris, pilar, 3 atris, pilar, 3 atris. Na popa e na proa, os pilares das pontas são mais altos.');
const pil = (x, y, z, h = 1) => { fill(x, y, z, x, y + h - 1, z, L('y')); set(x, y + h, z, 'spruce_slab'); };
const rail = (x, y, z, f) => { set(x, y, z, `lectern[facing=${f}]`); set(x, y + 1, z, TR); };
both(4, z => {
  for (const x of [4, 5, 7, 8, 9, 11, 12, 13]) rail(x, 5, z, out(z)); pil(6, 5, z); pil(10, 5, z); pil(3, 5, z, 2); pil(2, 5, z, 3); pil(14, 5, z, 2);
  for (const x of [15, 16, 17]) rail(x, 6, z, out(z)); pil(18, 6, z);
  for (const x of [-2, -1, 0, 1]) rail(x, 7, z, out(z)); pil(-3, 7, z);
});
both(3, z => { rail(19, 6, z, out(z)); rail(-4, 7, z, out(z)); }); both(2, z => { rail(20, 6, z, out(z)); pil(-5, 7, z); }); both(1, z => rail(21, 6, z, 'east')); for (const z of [-1, 0, 1]) rail(-5, 7, z, 'west');

step('Gurupés', 'São duas hastes que saem da proa. A de baixo continua a quilha com abeto. A de cima é de carvalho e bem mais comprida: 12 blocos. As duas sobem meio bloco a cada bloco, alternando tábua inteira com duas lajes. Uma cerca liga as pontas.');
const haste = new Set(), spar = (x0, y0, n, plank, slab) => { for (let i = 0; i < n; i++) { const y = y0 + (i >> 1); haste.add(`${x0 + i},${y}`); if (i % 2) haste.add(`${x0 + i},${y + 1}`); if (i % 2) { set(x0 + i, y, 0, `${slab}[type=top]`); set(x0 + i, y + 1, 0, slab); } else set(x0 + i, y, 0, plank); } };
spar(24, 5, 4, SP, 'spruce_slab'); spar(19, 6, 12, OK, 'oak_slab'); set(26, 7, 0, 'oak_fence'); set(26, 8, 0, 'oak_fence'); set(22, 6, 0, 'oak_fence');

step('Mastros', 'Suba 3 mastros de tronco de abeto descascado: 23 blocos na proa, 32 no meio e 22 na popa. O do meio desce mais 3 blocos, até o fundo do porão. Ponha 4 escadas em volta da base de cada um. No da proa são 3: do lado de trás vai a escada de mão. No topo, cerque com alçapões e termine com uma laje, 2 cercas e uma corrente.');
const mast = (x, y, h) => { fill(x, y, 0, x, y + h - 1, 0, L('y')); if (x !== 14) set(x - 1, y, 0, ST('east')); set(x + 1, y, 0, ST('west')); set(x, y, 1, ST('north')); set(x, y, -1, ST('south')); const t = y + h - 1; set(x - 1, t, 0, side('west')); set(x + 1, t, 0, side('east')); set(x, t, 1, side('south')); set(x, t, -1, side('north')); fill(x, t + 1, 0, x, t + 2, 0, 'spruce_fence'); set(x, t + 3, 0, 'iron_chain'); };
fill(8, 1, 0, 8, 3, 0, L('y')); mast(14, 6, 23); mast(8, 5, 32); mast(0, 7, 22);

step('Cestos de vigia', 'O mastro da proa e o do meio têm um cesto, 7 blocos abaixo do topo. Faça um anel de 4 escadas de cabeça para baixo, depois um piso de 5 por 5 sem os cantos. No da proa, deixe livre o lado de trás, 1 escada e 1 tábua a menos, para a escada de mão passar. Em cima vão 3 atris de cada lado, com alçapões. Uma escada de mão sobe por trás do mastro da proa.');
const nest = (x, y) => {
  if (x !== 14) set(x - 1, y - 1, 0, ST('east', true)); set(x + 1, y - 1, 0, ST('west', true)); set(x, y - 1, 1, ST('north', true)); set(x, y - 1, -1, ST('south', true));
  for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) if (Math.abs(a) + Math.abs(c) < 4 && (a || c) && !(x === 14 && a === -1 && !c)) set(x + a, y, c, SP);
  for (const d of [-1, 0, 1]) { rail(x + d, y + 1, 2, 'south'); rail(x + d, y + 1, -2, 'north'); rail(x - 2, y + 1, d, 'west'); rail(x + 2, y + 1, d, 'east'); }
};
nest(14, 21); nest(8, 29); fill(13, 6, 0, 13, 21, 0, 'ladder[facing=west]');

step('Vergas e retranca', 'As vergas são troncos deitados na frente de cada mastro, duas por mastro. Meça 9 blocos nos mastros da proa e da popa e 11 no do meio, com uma cerca em cada ponta. Enfeite com alçapões em volta e lajes em cima. No mastro da popa, a retranca é um tronco de 9 blocos apontado para trás.');
const NEST = { 14: 19, 8: 27 }; /* ali a escada do cesto já ocupa o lugar da laje */
const yard = (x, y, w) => { fill(x + 1, y, -w, x + 1, y, w, L('z')); set(x + 1, y, 0, L('x')); both(w + 1, z => set(x + 1, y, z, 'spruce_fence')); for (let z = -w; z <= w; z++) { if (Math.abs(z) % 2 === 1) { set(x + 2, y, z, side('east')); if (z !== 0) set(x, y, z, side('west')); } else if (z || y !== NEST[x]) set(x + 1, y + 1, z, 'spruce_slab'); } };
yard(14, 19, 4); yard(14, 11, 4); yard(8, 27, 5); yard(8, 16, 5); yard(0, 24, 4); yard(0, 14, 4);
fill(-9, 10, 0, -1, 10, 0, L('x')); set(-10, 10, 0, 'spruce_fence'); for (const x of [-2, -4, -6, -8]) { set(x, 10, 1, side('south')); set(x, 10, -1, side('north')); set(x, 11, 0, 'spruce_slab'); }

step('Velas quadradas', 'Pendure lã branca em cada verga. A primeira fileira fica logo abaixo dela. As do meio avançam 1 bloco e o centro avança mais 1, como se o vento enchesse a vela. A última volta para trás. Aqui o vídeo sugere variar: não precisa ficar igual.');
const sail = (x, y, n, w) => { for (let r = 0; r < n; r++) { const Y = y - r, last = r === n - 1; if (r === 0) fill(x + 1, Y, -w, x + 1, Y, w, W); else if (last) { fill(x + 1, Y, -w + 1, x + 1, Y, w - 1, W); } else { const e = r === 1 || r === n - 2 ? w : w; fill(x + 2, Y, -e, x + 2, Y, e, W); if (r > 1 && r < n - 2) { const k = r === 2 ? w - 2 : w - 1; fill(x + 3, Y, -k, x + 3, Y, k, W); fill(x + 2, Y, -k + 1, x + 2, Y, k - 1, 'air'); } } } };
sail(14, 18, 6, 4); sail(14, 10, 4, 4); sail(8, 26, 9, 5); sail(8, 15, 7, 5); sail(0, 23, 8, 4); sail(0, 13, 5, 4);

step('Velas triangulares', 'Na proa, desça uma linha de cercas em diagonal, da verga até o gurupés, e encoste a lã nela. Na popa, faça o mesmo da verga até a ponta da retranca, com a fileira de baixo a 1 bloco dela. Uma segunda camada de lã, menor, dá volume dos dois lados.');
[[0, 0], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [3, 7], [3, 8], [3, 9], [4, 8]].forEach(([a, b], k) => { const y = 18 - k; if (k < 9 && !haste.has(`${18 + b},${y}`)) set(18 + b, y, 0, 'spruce_fence'); for (let x = 17 + a; x <= 17 + b; x++) if (!haste.has(`${x},${y}`)) set(x, y, 0, W); if (k > 2 && k < 9) both(1, z => fill(18 + a, y, z, 15 + b, y, z, W)); });
for (let k = 0; k < 11; k++) { const y = 12 + k, n = 11 - k; fill(-n, y, 0, -1, y, 0, W); set(-n - 1, y, 0, 'spruce_fence'); if (k > 0 && n > 4) both(1, z => fill(-n + 2, y, z, -2, y, z, W)); }
set(-9, 11, 0, 'spruce_fence'); set(-3, 11, 0, 'spruce_fence');

step('Interior e luzes', 'Guarde a carga em barris e baús encostados no convés da proa e no porão. A escada de mão desce para o porão. Na cabine da popa, coloque a cama, baús e uma lanterna. No convés, ponha lanternas sobre os baús e as cercas.');
both(1, z => { set(13, 5, z, 'barrel'); set(13, 6, z, 'chest[facing=west]'); set(13, 7, z, 'lantern'); }); set(13, 5, 2, 'chest[facing=west]'); set(13, 5, -2, 'air');
fill(14, 1, -2, 14, 3, 2, SP); fill(14, 1, 0, 14, 2, 0, 'air'); fill(13, 1, -2, 13, 4, -2, 'ladder[facing=west]');
both(1, z => { set(3, 7, z, 'spruce_fence'); set(3, 8, z, 'lantern'); });
for (const x of [3, 4, 6, 7]) set(x, 1, 2, 'chest[facing=north]'); for (const x of [4, 6, 9, 10]) set(x, 1, -2, 'barrel'); set(10, 1, 2, 'barrel'); set(10, 2, 2, 'barrel'); set(8, 3, 1, 'lantern[hanging=true]'); set(11, 1, 2, 'crafting_table'); set(17, 1, 0, 'barrel');
set(-1, 4, 1, 'brown_bed[facing=west]'); set(-2, 4, -2, 'chest[facing=south]'); set(-1, 4, -2, 'chest[facing=south]'); set(1, 4, -2, 'bookshelf'); set(1, 4, 2, 'barrel'); set(1, 5, 2, 'lantern'); set(-2, 4, -1, 'chest[facing=east]'); set(0, 5, 0, 'lantern[hanging=true]');

salvar();

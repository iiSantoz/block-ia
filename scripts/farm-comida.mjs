/* Farm de comida (Bedrock), 100 blocos acima do chão. Piso de 22 por 22, x e z de 0 a 21; o funil fica em 10..11. y = 0 é a plataforma de baixo, a frente é z positivo. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y + 12},${z}`, { x, y: y + 12, z, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const P = 'smooth_stone', area = (a, b, f) => each(a, b, x => each(a, b, z => f(x, z))), aro = (a, b, f) => area(a, b, (x, z) => { if (x === a || x === b || z === a || z === b) f(x, z); });

step('Subir 100 blocos', 'Ache uma planície onde nasçam animais por perto: em outro bioma a farm não funciona. Suba uma coluna de 100 blocos e, no alto, faça uma plataforma de 4 por 6. Ponha escadas de mão na coluna inteira. O desenho mostra só o fim dela. Para descer sem se machucar, jogue um balde de água da beirada e desça pela água.');
each(9, 12, x => each(9, 14, z => set(x, 0, z, P))); each(-12, -1, y => set(11, y, 14, P)); each(-12, 0, y => set(11, y, 15, 'ladder[facing=south]'));
step('Baú e funis', 'Ponha 1 baú duplo. Em cima dele, 2 funis apontados para baixo. Atrás desses, mais 2 funis apontados para os primeiros. Formam um quadrado de 2 por 2.');
set(10, 1, 11, 'chest[facing=south,type=right]'); set(11, 1, 11, 'chest[facing=south,type=left]'); for (const x of [10, 11]) { set(x, 2, 11, 'hopper'); set(x, 2, 10, 'hopper[facing=south]'); }
step('Chaminé e vidro', 'Em volta dos funis e do baú, uma parede de pedra lisa com 5 de altura. Na frente, deixe o baú livre e ponha 6 vidros logo acima dele, para ver lá dentro.');
each(1, 5, y => aro(9, 12, (x, z) => { const frente = z === 12 && (x === 10 || x === 11); if (!frente) set(x, y, z, P); else if (y > 1 && y < 5) set(x, y, z, 'glass'); }));
step('Piso grande', 'No alto da parede, de cada canto, ande 9 blocos nas duas direções. Ligue as pontas e encha tudo. Fica um piso de 22 por 22 com o buraco de 2 por 2 no meio.');
area(0, 21, (x, z) => { if (x < 9 || x > 12 || z < 9 || z > 12) set(x, 5, z, P); });
step('Borda e escadas', 'Na beirada, uma parede de 1 bloco. Em cima dela, escadas de pedregulho com a parte alta para fora.');
aro(0, 21, (x, z) => { set(x, 6, z, P); const canto = (x === 0 || x === 21) && (z === 0 || z === 21), f = x === 0 ? 'west' : x === 21 ? 'east' : z === 0 ? 'north' : 'south'; set(x, 7, z, `cobblestone_stairs[facing=${f}${canto ? `,shape=inner_${(x === 0) === (z === 21) ? 'left' : 'right'}` : ''},waterlogged=true]`); });
step('Degrau de dentro', 'Encostada na borda, por dentro, mais uma volta de pedra lisa no piso. É por cima dela que a água vai passar.');
aro(1, 20, (x, z) => set(x, 6, z, P));
step('Magma e fogueiras', 'Troque os 12 blocos em volta do buraco por magma. Dentro da chaminé, ponha 4 fogueiras em cima dos funis: é nelas que os animais morrem, e por isso a carne já sai assada. Agache quando pisar no magma.');
aro(9, 12, (x, z) => set(x, 5, z, 'magma_block')); area(10, 11, (x, z) => set(x, 3, z, 'campfire'));
step('Água', 'Ponha 1 balde de água em cada escada da borda, as 84, e confira uma por uma. Uma piscina de água infinita ao lado ajuda muito, e você a retira depois. A água desce o degrau e empurra tudo para o buraco do meio.');
aro(1, 20, (x, z) => set(x, 7, z, 'water[level=1]')); area(2, 19, (x, z) => { const d = Math.min(x - 2, 19 - x, z - 2, 19 - z); if (d < 8) set(x, 6, z, `water[level=${d || 8}]`); });
const LINHA = [3, 6, 9, 12, 15, 18], linha = v => LINHA.includes(v), G = 9;
step('Grade de terra', 'No terceiro bloco a partir do canto de dentro, empilhe 4 blocos de terra e tire os 3 de baixo. Dessa altura, faça uma grade de 16 por 16: linhas de terra de 1 bloco, com 2 blocos vazios entre elas, nas duas direções. Sobram 25 buracos de 2 por 2. Se estiver certo, as linhas do meio ficam bem em cima do magma.');
area(3, 18, (x, z) => { if (linha(x) || linha(z)) set(x, G, z, 'grass_block'); });
step('Alçapões', 'Em cada buraco, 4 alçapões de carvalho na parte de cima dos blocos, 2 de um lado e 2 do outro. Por fora da grade, uma volta completa. Depois abra todos. Os animais acham que é chão firme e caem na água.');
area(3, 18, (x, z) => { if (!linha(x) && !linha(z)) set(x, G, z, `oak_trapdoor[facing=${linha(z - 1) ? 'south' : 'north'},half=top,open=true]`); });
each(3, 18, i => { set(i, G, 2, 'oak_trapdoor[facing=north,half=top,open=true]'); set(i, G, 19, 'oak_trapdoor[facing=south,half=top,open=true]'); set(2, G, i, 'oak_trapdoor[facing=west,half=top,open=true]'); set(19, G, i, 'oak_trapdoor[facing=east,half=top,open=true]'); });
step('Grama e tochas', 'Troque 1 bloco de terra por 1 de grama e espere: ela se espalha sozinha, e animal só nasce em grama. Ponha tochas para não nascer monstro à noite.');
for (const x of [3, 9, 12, 18]) for (const z of [3, 9, 12, 18]) set(x, G + 1, z, 'torch');
step('Ponte e lugar para ficar parado', 'Da plataforma de baixo, faça uma ponte de 30 blocos com algumas tochas. Na ponta, ponha 1 alçapão no alto como telhadinho, usando 3 blocos de terra de apoio, e fique parado ali embaixo. O autor testou por 10 minutos e já encheu a primeira fileira do baú.');
each(15, 44, z => set(10, 0, z, P)); for (const z of [16, 22, 28, 34, 40]) set(10, 1, z, 'torch'); set(10, 3, 44, 'oak_trapdoor[facing=north,half=top]');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-comida.json', import.meta.url), JSON.stringify({ ordem: 106, farm: true, id: 'farm-comida', title: 'Farm de comida', summary: 'Farm automática de carne assada para a edição Bedrock, no alto do céu. Os animais nascem na grama, caem na água e vão para as fogueiras, enquanto você fica parado na ponte.', ground: 'vazio', source: { url: 'https://www.youtube.com/watch?v=KOnmk1gc0Cc', author: 'OinkOink' },
  doubts: ['Na lista de materiais aparecem 156 blocos de grama, porque o desenho mostra a farm pronta. Leve 155 de terra e só 1 de grama.', 'Dos 100 blocos da coluna, o desenho mostra os 12 de cima. Conte mais uns 88 blocos e 88 escadas de mão.', 'Feita para a edição Bedrock: no Java os animais quase não nascem depois que o mundo é criado.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) if (!/level=/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, JSON.stringify(n));

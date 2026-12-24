/* Farm de shulker no End (Bedrock). Os dois shulkers ficam em x = 0 e x = 1, z = 0; a frente é z positivo. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x, y, z, b, s });
const P = 'smooth_stone', LADOS = [-2, -1, 2, 3], AREIA = [-3, 4], GOLEM = [-4, 5];

step('Plataforma no vazio', 'Ache uma cidade do End com shulkers e escolha um lugar no vazio perto dela. Faça um caminho de folhas e, no fim, uma plataforma de folhas. Em cima de folha não nasce Enderman. O tamanho não precisa ser exato: basta sobrar espaço em volta da farm.');
for (let x = -6; x <= 7; x++) for (let z = -4; z <= 4; z++) set(x, 0, z, 'oak_leaves'); for (let z = -5; z >= -10; z--) set(0, 0, z, 'oak_leaves');
step('Baú e coleta', 'Ponha 1 baú duplo e 1 funil apontado para ele. Em cima do funil vai 1 trilho com 1 carrinho com funil, que puxa as cascas através do bloco de cima. Uma cerca em cima do baú segura o carrinho no lugar. Para colocar o carrinho, use um segundo trilho ao lado, em cima de um bloco, e depois tire os dois.');
set(-1, 1, 0, 'chest[facing=south,type=right]'); set(0, 1, 0, 'chest[facing=south,type=left]'); set(1, 1, 0, 'hopper[facing=west]'); set(1, 2, 0, 'rail[shape=east_west]'); set(0, 2, 0, 'oak_fence');
step('Lugar dos dois shulkers', 'Logo acima do carrinho, 2 blocos de pedra lisa lado a lado: é em cima deles que os shulkers vão morar. Ponha botões de carvalho na frente e atrás dos dois. O shulker não se teleporta para um lado ocupado por botão.');
for (const x of [0, 1]) { set(x, 3, 0, P); set(x, 3, 1, 'oak_button[face=wall,facing=south]'); set(x, 3, -1, 'oak_button[face=wall,facing=north]'); }
step('Corredor dos lados', 'De cada lado, 4 lajes de pedra lisa na metade de cima do bloco. Nas 2 mais perto do centro, um alçapão de carvalho fechado em cima. Na seguinte, 1 areia das almas. A última fica vazia: é o lugar do golem de neve.');
for (const x of [...LADOS, ...AREIA, ...GOLEM]) set(x, 3, 0, 'smooth_stone_slab[type=top]'); for (const x of LADOS) set(x, 4, 0, 'oak_trapdoor[facing=north]'); for (const x of AREIA) set(x, 4, 0, 'soul_sand');
step('Vidro atrás e nas pontas', 'Feche a parte de trás e as duas pontas com vidro, 2 de altura. Nas pontas, ponha 1 botão no vidro de cima, virado para dentro.');
for (let x = -4; x <= 5; x++) for (const y of [4, 5]) set(x, y, -1, 'glass'); for (const x of [-5, 6]) for (const y of [4, 5]) set(x, y, 0, 'glass'); set(-4, 5, 0, 'oak_button[face=wall,facing=east]'); set(5, 5, 0, 'oak_button[face=wall,facing=west]');
step('Teto', 'Uma fileira de 8 lajes de pedra lisa em cima do corredor, deixando abertas só as duas pontas, por onde os golens entram. Embaixo das lajes que ficam sobre os alçapões, ponha 4 botões no teto. Todo espaço livre precisa de alçapão ou botão, para o shulker novo só caber no lugar certo.');
for (let x = -3; x <= 4; x++) set(x, 6, 0, 'smooth_stone_slab'); for (const x of LADOS) set(x, 5, 0, 'oak_button[face=ceiling,facing=north]');
step('Água', 'Ponha 1 balde de água em cima de cada areia das almas. Os botões ao lado impedem que ela escorra.');
for (const x of AREIA) set(x, 5, 0, 'water');
step('Trazer os shulkers e fechar', 'Leve 2 shulkers da cidade do End em carrinhos, por um trilho apoiado em pedra lisa que chegue na altura dos 2 blocos do centro. Encoste os carrinhos nesses blocos e quebre-os: cada shulker fica em cima do seu bloco. Depois retire a linha e feche a frente com vidro. Por último, monte 1 golem de neve em cada ponta: 2 blocos de neve e 1 abóbora esculpida em cima. Os golens provocam os shulkers, que atiram uns nos outros e se multiplicam. As cascas caem no baú.');
for (let x = -4; x <= 5; x++) for (const y of [4, 5]) set(x, y, 1, 'glass');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-shulker.json', import.meta.url), JSON.stringify({ ordem: 102, farm: true, id: 'farm-shulker', title: 'Farm de shulker', summary: 'Farm de cascas de shulker para a edição Bedrock, no End. Dois golens de neve provocam dois shulkers, que se acertam e criam outros. Funciona sozinha, sem você bater.', ground: 'vazio', source: { url: 'https://www.youtube.com/watch?v=9EvUoeyN5nI', author: 'Furtadin' },
  doubts: ['Feita para a edição Bedrock. No Java o shulker se comporta diferente.', 'Os shulkers, os golens e o carrinho com funil não aparecem no 3D.', 'O tamanho da plataforma de folhas é aproximado, e os botões de trás dos blocos do centro foram deduzidos.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, JSON.stringify(n));

/* Farm de Enderman no End. Centro da torre em x = 0, z = 0; y = 0 é o piso onde o jogador fica. O caminho de folhas chega pela frente. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x, y, z, b, s });
const quadro = (r, dentro, f) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.max(Math.abs(x), Math.abs(z)) > dentro) f(x, z); };
const P = 'smooth_stone', C = 'white_carpet', TOPO = 45;

step('Caminho até o vazio', 'No End, vá até a beirada da ilha principal e faça um caminho de folhas de 128 blocos para fora. Folha é bom porque Enderman não nasce em cima. O desenho mostra só o fim do caminho. Leve uma etiqueta já com nome, feita na bigorna, uma abóbora esculpida para usar na cabeça e blocos de sobra.');
for (let z = 5; z <= 12; z++) set(0, 0, z, 'oak_leaves[natural=true]');
step('Piso de baixo', 'No fim do caminho, faça um piso de pedra lisa de 9 por 9, com um buraco de 3 por 3 no meio. No lado direito do buraco, tire mais 6 blocos, 3 por 2, para os baús.');
quadro(4, 1, (x, z) => { if (!(x > 1 && x < 4 && Math.abs(z) < 2)) set(x, 0, z, P); });
step('Baús e funis', 'Ponha 3 baús duplos lado a lado nesse espaço. No buraco do meio vão 9 funis, em 3 filas, todos apontados para os baús: agache e clique no baú com o funil na mão, e depois no funil de trás.');
for (let z = -1; z <= 1; z++) { set(2, 0, z, 'chest[facing=north,type=left]'); set(3, 0, z, 'chest[facing=north,type=right]'); for (let x = -1; x <= 1; x++) set(x, 0, z, 'hopper[facing=east]'); }
step('Carpetes e borda', 'Cubra os 9 funis com carpete: o que cair atravessa e vai para os baús. Em volta do piso, faça uma borda de lajes de pedra lisa e deixe aberto só o lugar por onde você entra.');
for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) set(x, 1, z, C); quadro(4, 3, (x, z) => { if (x || z !== 4) set(x, 1, z, 'smooth_stone_slab'); });
step('Teto de baixo', 'Suba 2 blocos de terra na beirada, só de apoio, e faça outro piso de 9 por 9 com o mesmo buraco de 3 por 3. Tire a terra. Sobram 2 blocos de altura: você acerta as pernas dos Endermen e eles não alcançam você.');
quadro(4, 1, (x, z) => set(x, 3, z, P));
step('Carpete em cima do teto', 'Cubra esse teto com 2 voltas de carpete, para nada nascer ali. Não ponha carpete na volta colada no buraco, porque a torre sobe dela.');
quadro(4, 2, (x, z) => set(x, 4, z, C));
step('Torre de anéis', 'Suba 2 blocos de terra na volta sem carpete, ponha 1 bloco de pedra lisa em cima e tire a terra. A partir dele faça um anel de 5 por 5 com o buraco de 3 por 3 no meio. Repita até ter 13 anéis, sempre com 2 blocos vazios entre um e outro. Os vãos economizam muito bloco e não atrapalham a queda.');
for (let k = 1; k <= 13; k++) quadro(2, 1, (x, z) => set(x, 3 + 3 * k, z, P));
step('Contorno da plataforma', 'Mais 2 blocos acima do último anel, faça mais um anel igual. De cada lado dele, ande 13 blocos para fora e ligue as pontas. Fica um quadrado de 31 por 31.');
quadro(15, 1, (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)); if (r <= 2 || r === 15 || !x || !z) set(x, TOPO, z, P); });
step('Encher a plataforma', 'Complete todo o piso com pedra lisa. Os Endermen começam a nascer antes de você terminar: use a abóbora na cabeça e não olhe para eles.');
quadro(15, 2, (x, z) => { if (!map.has(`${x},${TOPO},${z}`)) set(x, TOPO, z, P); });
step('Alçapões na boca do buraco', 'Ponha 8 alçapões de abeto dentro do buraco, na parte de cima dos blocos, e deixe livre só o centro. Depois abra todos. O Enderman acha que alçapão é chão firme, pisa e cai.');
for (let z = -1; z <= 1; z++) { set(-1, TOPO, z, 'spruce_trapdoor[facing=east,half=top,open=true]'); set(1, TOPO, z, 'spruce_trapdoor[facing=west,half=top,open=true]'); } set(0, TOPO, -1, 'spruce_trapdoor[facing=south,half=top,open=true]'); set(0, TOPO, 1, 'spruce_trapdoor[facing=north,half=top,open=true]');
step('Lugar da isca', 'No centro do buraco, suba uma coluna de 3 blocos de terra. Em cima dela ponha 1 corrente, usando 1 bloco de terra ao lado como apoio. Suba mais 2 blocos para trabalhar e cerque o alto da corrente com terra, para os Endermen não alcançarem.');
set(0, TOPO + 3, 0, 'iron_chain');
step('Prender o endermite e usar', 'Dentro do cercado, ponha o carpete em cima da corrente e 1 trilho com 1 carrinho ao lado. Jogue pérolas do End no chão até nascer um endermite. Use a etiqueta com ele ainda solto, senão ele some depois, e empurre para o carrinho. Vá de armadura e leve comida. Quebre o trilho para o carrinho descer até o carpete, ponha outro carpete por cima do bicho e retire toda a terra. Para descer, 1 balde de água na beirada da plataforma. Lá embaixo, bata nas pernas dos Endermen com uma espada com Sweeping Edge: as pérolas vão para os baús.');
set(0, TOPO + 4, 0, C);

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-enderman.json', import.meta.url), JSON.stringify({ ordem: 101, farm: true, id: 'farm-enderman', title: 'Farm de Enderman', summary: 'Farm de experiência e pérolas do End para Java e Bedrock. Um endermite preso no alto atrai os Endermen, que caem 45 blocos e chegam embaixo quase mortos. O vídeo sugere distância de simulação 8. O autor fala em nível 30 em cerca de 1 minuto.', ground: 'vazio', source: { url: 'https://www.youtube.com/watch?v=II9lQq1ffXw', author: 'ReytGood' },
  doubts: ['A altura exata da isca acima da plataforma foi deduzida: confira aos 4 minutos do vídeo.', 'O carrinho com o endermite não aparece no 3D: ele fica em cima do carpete da corrente.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) if (!/natural/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, n);

/* Farm de ferro do Furtadin (Bedrock). Centro em x = 0, z = 0; y = 0 é o nível da grama. Planta vista de cima no vídeo (192, 240, 638 e 678 s): octógono de 15 por 15. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1; const D = 13;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + D, y, z: z + D, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const A = Math.abs, P = 'polished_andesite', area = (r, f) => each(-r, r, x => each(-r, r, z => f(x, z))), oct = (x, z) => A(x) <= 7 && A(z) <= 7 && A(x) + A(z) <= 11, dentro = (x, z) => (A(z) <= 4 && A(x) <= 6) || (A(x) <= 4 && A(z) <= 6), quatro = f => [[0, 1, 'south'], [0, -1, 'north'], [1, 0, 'east'], [-1, 0, 'west']].forEach(q => f(...q));
/* mesas e camas do lado do norte; os outros 3 lados são giros deste */
const giro = (x, z, n) => { for (let i = 0; i < n; i++) [x, z] = [-z, x]; return [x, z]; }, LADO = ['north', 'east', 'south', 'west'], MESAS = [-4, -2, 0, 2, 4].map(x => [x, -6]), CAMAS = [[-3, -6], [-2, -5], [0, -5], [2, -5], [3, -6]];
const ocupado = new Set(); for (let n = 0; n < 4; n++) { for (const [x, z] of MESAS) ocupado.add(String(giro(x, z, n))); for (const [x, z] of CAMAS) for (const d of [0, 1]) ocupado.add(String(giro(x, z + d, n))); }
const TOCHAS = [[0, 0], [0, 3], [0, -3], [3, 0], [-3, 0]], tocha = (x, z) => TOCHAS.some(([a, b]) => a === x && b === z);

step('Cavar o buraco', 'Escolha um lugar plano, longe de vila e de outras camas. Cave um buraco de 15 por 15 com os cantos cortados em degraus: cada lado reto tem 9 blocos. A profundidade é de 3 blocos. O desenho mostra o buraco sem a terra da frente, para dar para ver dentro.');
area(8, (x, z) => { if (oct(x, z)) set(x, -3, z, ocupado.has(String([x, z])) ? 'grass_block[natural=true]' : tocha(x, z) ? 'dirt[natural=true]' : 'dirt_path[natural=true]'); else if (z < 5 && (oct(x - Math.sign(x), z) || oct(x, z - Math.sign(z)))) for (const y of [-3, -2, -1]) set(x, y, z, 'dirt[borda=true,natural=true]'); });
step('Mesas de arqueiro', 'Em cada um dos 4 lados, ponha 5 mesas de arqueiro, com 1 bloco vazio entre elas e 1 bloco vazio até a parede. São 20 no total, 1 emprego para cada aldeão.');
for (let n = 0; n < 4; n++) for (const [x, z] of MESAS) { const [a, b] = giro(x, z, n); set(a, -2, b, 'fletching_table'); }
step('Camas', 'Em cada lado, ponha 5 camas com o travesseiro para a parede. As 3 do meio ficam na frente das mesas. As 2 das pontas ficam entre as mesas. São 20 no total. Depois, passe a pá em todo o chão que sobrou: ele vira caminho de terra, e nenhum golem nasce ali dentro.');
for (let n = 0; n < 4; n++) for (const [x, z] of CAMAS) for (const d of [0, 1]) { const [a, b] = giro(x, z + d, n); set(a, -2, b, `red_bed[facing=${LADO[n]},part=${d ? 'foot' : 'head'}]`); }
step('Tochas', 'Ponha 5 tochas: 1 no centro e 1 na frente da cama do meio de cada lado. Tocha não fica em caminho de terra, então deixe 1 bloco de terra comum embaixo de cada uma.');
for (const [x, z] of TOCHAS) set(x, -2, z, 'torch');
step('Aldeões e tampa', 'Leve 20 aldeões para dentro, de barco ou puxando o barco com uma guia. Espere todos pegarem uma mesa e uma cama. Depois, tampe o buraco com andesito polido, no nível da grama. Deixe aberto o caminho dos funis, que vem na próxima etapa.');
const FUNIL = (x, z) => (A(x) <= 1 && A(z) <= 1) || (x === 0 && z > 1 && z <= 7);
area(7, (x, z) => { if (oct(x, z) && !FUNIL(x, z)) set(x, 0, z, P); });
step('Baú e funis', 'Encostado na tampa, por fora, enterre 1 baú duplo no nível do chão. Dele até o meio, faça uma linha de 6 funis. No centro, um quadrado de 3 por 3 funis. São 15, todos levando para o baú: agache e clique sempre no funil anterior.');
set(0, 0, 8, 'chest[facing=west,type=right]'); set(0, 0, 9, 'chest[facing=west,type=left]'); each(1, 7, z => set(0, 0, z, 'hopper[facing=south]')); for (const z of [-1, 0]) set(0, 0, z, 'hopper[facing=south]'); for (const z of [-1, 0, 1]) { set(-1, 0, z, 'hopper[facing=east]'); set(1, 0, z, 'hopper[facing=west]'); }
step('Parede do tanque', 'Em volta da tampa, na beirada, faça uma parede de andesito polido de 1 bloco. Nos cantos, siga os degraus e preencha a quina de dentro.');
const parede = f => area(7, (x, z) => { if (oct(x, z) && !dentro(x, z)) f(x, z); }); parede((x, z) => set(x, 1, z, P));
step('Laje na parede', 'Em cima da parede inteira, ponha lajes de andesito polido. Fica com 1 bloco e meio de altura, e o golem não consegue pular para fora.');
parede((x, z) => set(x, 2, z, 'polished_andesite_slab'));
step('Placas dos cantos', 'Ponha 4 placas de carvalho em pé, 1 em cada funil do canto do quadrado. Elas seguram a água para o golem parar bem debaixo da lava.');
for (const [x, z, r] of [[1, 1, 14], [-1, 1, 2], [-1, -1, 6], [1, -1, 10]]) set(x, 1, z, `oak_sign[rotation=${r}]`);
step('Muro e placas do meio', 'No funil do centro, empilhe 1 bloco qualquer e, em cima dele, 1 muro de pedregulho. Prenda 1 placa em cada lado do muro. Em cima dessas, ponha mais 4 placas em pé, formando uma caixa. O bloco de baixo é só apoio: tire depois.');
set(0, 2, 0, 'cobblestone_wall'); quatro((x, z, f) => { set(x, 2, z, `oak_wall_sign[facing=${f}]`); set(x, 3, z, `oak_sign[rotation=${{ south: 0, west: 4, north: 8, east: 12 }[f]}]`); });
step('Lava', 'Despeje 1 balde de lava dentro da caixa de placas, em cima do muro. As placas não deixam a lava escorrer. Ela fica na altura da cabeça do golem e não queima o ferro que cai no chão.');
set(0, 3, 0, 'lava');
step('Fogueira', 'Tire o bloco de apoio debaixo do muro e ponha 1 fogueira no lugar, em cima do funil do centro.');
set(0, 1, 0, 'campfire');
step('Água', 'Com um balde, ponha água em toda a beirada de dentro, encostada nos 4 lados retos. Ela corre para o meio e para nas placas. Se alguma parte ficar parada, ponha mais água na quina.');
const dist = new Map(), fila = []; area(6, (x, z) => { if (dentro(x, z) && (A(x) === 6 || A(z) === 6)) { dist.set(`${x},${z}`, 0); fila.push([x, z]); } });
for (let i = 0; i < fila.length; i++) { const [x, z] = fila[i], d = dist.get(`${x},${z}`); quatro((a, b) => { const X = x + a, Z = z + b, k = `${X},${Z}`; if (dentro(X, Z) && !dist.has(k) && !(X === 0 && Z === 0) && !(A(X) === 1 && A(Z) === 1)) { dist.set(k, d + 1); fila.push([X, Z]); } }); }
for (const [k, d] of dist) { const [x, z] = k.split(',').map(Number); set(x, 1, z, d ? `water[level=${d}]` : 'water'); }
step('Caminho de terra em volta', 'Passe a pá em 6 blocos de grama para cada lado do tanque, um quadrado de 27 por 27. Assim os golens nascem dentro da água, e não do lado de fora. Se ainda nascer golem fora, aumente essa área.');
area(13, (x, z) => { if (!oct(x, z) && !(x === 0 && (z === 8 || z === 9))) set(x, 0, z, 'dirt_path[natural=true]'); });

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-ferro.json', import.meta.url), JSON.stringify({ ordem: 108, farm: true, id: 'farm-ferro', title: 'Farm de ferro', summary: 'Farm automática de ferro para a edição Bedrock. Embaixo da terra ficam 20 aldeões com cama e trabalho. Em cima, os golens nascem em um tanque, a água os leva até a lava e o ferro cai no baú.', source: { url: 'https://www.youtube.com/watch?v=JdoBuNJz5as', author: 'Furtadin' },
  doubts: ['A profundidade do buraco foi contada pela imagem, porque o vídeo não tem legenda: 3 blocos, já contando a tampa.', 'O vídeo não mostra quantos baldes de água foram usados. O desenho põe água nos 4 lados retos.', 'Feita para a edição Bedrock. No Java, o golem nasce com outras regras.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=|part=head/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

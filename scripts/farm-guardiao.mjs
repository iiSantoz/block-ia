/* Farm de guardião do Furtadin (Bedrock). Medidas ditas na narração. Norte é z negativo, oeste é x negativo; a coluna do canto noroeste fica em 0, 0. y = 0 é a camada de cima da água. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1; const D = 1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + D, y, z: z + D, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const P = 'smooth_stone', LJ = 'smooth_stone_slab', V = 'glass', C = [0, 11, 27, 43, 53], FUNDO = -8;
/* a área usada é a primeira casa da grade, de 0 a 11: um canto só, espelhado nos 4 */
const m = v => 11 - v, quatro = f => { for (const fx of [v => v, m]) for (const fz of [v => v, m]) f((x, z) => [fx(x), fz(z)]); }, K = (x, z) => `${x},${z}`;

step('Primeira coluna', 'Com o mapa localizador, ache o canto noroeste do monumento, o de cima à esquerda no mapa. Da pontinha, conte 3 blocos para dentro. Quebre e desça até 3 blocos abaixo do monumento, onde já tem areia ou cascalho. Dali, suba uma coluna de pedra lisa até passar 1 bloco da água, e ponha 1 laje em cima. O desenho mostra só o alto de cada coluna.');
const coluna = (x, z) => { each(FUNDO, 1, y => set(x, y, z, P)); set(x, 2, z, LJ); }; coluna(0, 0);
step('Primeira linha', 'Do alto da coluna, desça 3 blocos e puxe uma linha para o lado, debaixo da água. Conte 11 blocos e faça outro poste: 2 blocos para cima e 1 laje. Depois conte 16, mais 16 e mais 10, sempre com 1 poste no fim. São 5 postes. A linha tem que acabar a 3 blocos da outra ponta do monumento.');
const poste = (x, z) => { each(-1, 1, y => set(x, y, z, P)); set(x, 2, z, LJ); }; each(1, 52, x => { if (!C.includes(x)) set(x, -1, 0, P); }); C.slice(1).forEach(x => poste(x, 0));
step('Grade inteira', 'Faça a mesma contagem para o outro lado e repita em cada poste, até cobrir o monumento com uma grade. São 25 postes. Se tudo ficar alinhado, a contagem está certa.');
for (const c of C) each(1, 53, z => { if (!C.includes(z)) set(c, -1, z, P); }); for (const c of C.slice(1)) { each(1, 52, x => { if (!C.includes(x)) set(x, -1, c, P); }); C.forEach(x => poste(x, c)); }
step('Colunas até o fundo', 'Desça todos os 25 postes até 3 blocos abaixo do monumento, igual ao primeiro. É isso que impede guardião de nascer nos outros lugares. Não pule nenhum. Cada coluna leva uns 25 blocos, conforme o fundo do mar.');
for (const x of C) for (const z of C) if (x || z) each(FUNDO, -2, y => set(x, y, z, P));
step('Braços do X', 'Agora só se usa a primeira casa da grade, no noroeste. De cada um dos 4 cantos dela, uma camada abaixo das linhas, faça um caminho na diagonal para o meio: 3 blocos em L, mais 3, mais 3 e mais 2.');
const BRACO = [[0, 1], [1, 1], [1, 0], [1, 2], [2, 2], [2, 1], [2, 3], [3, 3], [3, 2], [3, 4], [4, 3]], piso = new Set(); quatro(f => { for (const [x, z] of [[0, 0], [4, 4], ...BRACO]) piso.add(K(...f(x, z))); for (const [x, z] of BRACO) set(...((q) => [q[0], -2, q[1]])(f(x, z)), P); });
step('Magma', 'Na ponta de cada braço, 1 bloco de magma. Entre um magma e outro tem que sobrar 2 blocos. Feche esses vãos com pedra lisa. No centro fica um buraco de 2 por 2.');
quatro(f => { const [x, z] = f(4, 4); set(x, -2, z, 'magma_block'); }); const ANEL = []; each(5, 6, i => ANEL.push([i, 4], [i, 7], [4, i], [7, i])); for (const [x, z] of ANEL) { set(x, -2, z, P); piso.add(K(x, z)); }
step('Paredes', 'Em volta dos caminhos, suba uma parede de 2 de altura a partir do piso. Preencha tudo entre um braço e outro. No meio de cada lado sobra 1 vão de 2 blocos, que pode ficar aberto. A parede passa um pouco da água.');
const centro = (x, z) => (x === 5 || x === 6) && (z === 5 || z === 6), vao = (x, z) => ((x === 5 || x === 6) && (z === 1 || z === 10)) || ((z === 5 || z === 6) && (x === 1 || x === 10));
each(0, 11, x => each(0, 11, z => { if (piso.has(K(x, z)) || centro(x, z) || vao(x, z)) { if ((x + z === 1) || (x + z === 21) || (m(x) + z === 1) || (x + m(z) === 1)) set(x, 0, z, P); return; } if (!map.has(`${x},-1,${z}`)) set(x, -1, z, P); set(x, 0, z, P); }));
step('Blocos por fora dos cantos', 'Em cada um dos 4 postes do X, ponha 2 blocos do lado de fora, em cada direção, com 2 de altura. Onde a linha da grade já passa, só complete o que falta.');
quatro(f => { for (const [x, z] of [[-1, 0], [-1, 1], [0, -1], [1, -1]]) for (const y of [-1, 0]) { const [a, b] = f(x, z); if (!map.has(`${a},${y},${b}`)) set(a, y, b, P); } });
step('Secar e abrir os cantos', 'Seque a parte de dentro com esponja. O monumento tem várias. Depois, em cada canto, quebre o poste e as linhas até abrir um espaço de 2 por 2 com 2 de altura. O alto do poste fica flutuando. É só nesses 4 espaços que o guardião nasce. Embaixo de cada poste flutuante, ponha 1 balde de água. A água corre até o magma.');
const dist = new Map(), fila = []; quatro(f => { const [x, z] = f(0, 0); dist.set(K(x, z), 0); fila.push([x, z]); });
for (let i = 0; i < fila.length; i++) { const [x, z] = fila[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + a, z + b); if (piso.has(k) && !dist.has(k)) { dist.set(k, dist.get(K(x, z)) + 1); fila.push([x + a, z + b]); } } }
for (const [k, d] of dist) { const [x, z] = k.split(',').map(Number); if (ANEL.some(([a, b]) => a === x && b === z)) continue; set(x, -1, z, d ? `water[level=${Math.min(d, 7)}]` : 'water[level=8]'); }
quatro(f => { for (const [x, z, d] of [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 2]]) { const [a, b] = f(x, z); set(a, 0, b, d ? `water[level=${d}]` : 'water'); } });
step('Painéis de vidro', 'Em volta do buraco do centro, ponha 2 painéis de vidro em cada lado, em cima da pedra lisa. Eles obrigam o guardião a passar pelo magma, nas quinas.');
for (const [x, z] of ANEL) set(x, -1, z, 'glass_pane');
step('Teto de vidro', 'Feche os 4 caminhos por cima. Nos cantos de 2 por 2, o vidro vai em cima da parede, 3 em cada canto, em volta do poste. No resto do caminho, vai uma camada mais baixo, encaixado na parede. Com só 1 de altura ali, nada nasce no caminho.');
quatro(f => { for (const [x, z] of [[1, 0], [0, 1], [1, 1]]) { const [a, b] = f(x, z); set(a, 1, b, V); } for (const [x, z] of [...BRACO.slice(3), [4, 4]]) { const [a, b] = f(x, z); set(a, 0, b, V); } });
step('Torre', 'Em volta do buraco do centro, 2 vidros em cada lado, suba um cano de 22 blocos de altura. Pode ser qualquer bloco. O vidro só serve para ver os guardiões passando. O matadouro fica alto porque você precisa estar a uns 30 blocos do lugar onde eles nascem.');
const FR = (x, z, y) => z === 7 && y > 20; each(1, 22, y => { for (const [x, z] of ANEL) if (!FR(x, z, y)) set(x, y, z, V); });
step('Areia das almas e água', 'Ponha 4 blocos de terra no fundo do buraco. Encha o cano com água no alto, 4 baldes, e plante alga de baixo até em cima: ela transforma tudo em água parada. Quebre a alga e troque a terra por 4 de areia das almas. As bolhas levam o guardião para cima.');
each(5, 6, x => each(5, 6, z => { set(x, -2, z, 'soul_sand'); each(-1, 21, y => set(x, y, z, y === 21 ? 'water' : 'water[level=8]')); }));
step('Entrada baixa', 'No pé da torre, ponha mais 2 vidros em cada lado, em cima dos painéis. Assim sobra só 1 bloco de altura, e o guardião entra e sobe na hora.');
for (const [x, z] of ANEL) set(x, 0, z, V);
step('Teto do matadouro', 'No alto da torre, escolha um lado. O autor usa o lado que olha para o monumento. Tire os 4 vidros de cima desse lado, 2 em cada camada. Ponha 12 lajes de pedra lisa na metade de cima do bloco: 2 fileiras de 6, que cobrem a torre e passam 4 blocos para fora.');
each(5, 10, z => each(5, 6, x => set(x, 22, z, `${LJ}[type=top${z < 9 ? ',waterlogged=true' : ''}]`)));
step('Vidros dos lados', 'Dos dois lados das lajes, faça uma parede de vidro com 2 de altura, até onde as lajes acabam. Na frente, ponha 2 vidros em cima e 2 lajes embaixo, na metade de cima do bloco. Pela fresta você bate nos guardiões e recebe o XP.');
each(7, 10, z => { for (const x of [4, 7]) for (const y of [21, 22]) set(x, y, z, V); }); each(5, 6, x => { set(x, 22, 11, V); set(x, 21, 11, `${LJ}[type=top]`); });
step('Chão do matadouro', 'Duas camadas abaixo da parede de vidro, ponha 4 blocos de pedra lisa em 2 por 2, debaixo das últimas lajes. Use terra em volta como apoio e tire depois.');
each(5, 6, x => each(9, 10, z => set(x, 19, z, P)));
step('Pistões', 'Em volta desse chão, uma camada acima, ponha 4 pistões comuns, 1 em cada lado, todos virados para dentro. Cada um fica em uma quina diferente, como um cata-vento.');
set(6, 20, 11, 'piston[facing=north]'); set(7, 20, 9, 'piston[facing=west]'); set(5, 20, 8, 'piston[facing=south]'); set(4, 20, 10, 'piston[facing=east]');
step('Observadores', 'No bloco que sobrou de cada lado, 1 observador com a flecha virada para o pistão.');
set(5, 20, 11, 'observer[facing=west]'); set(7, 20, 10, 'observer[facing=south]'); set(6, 20, 8, 'observer[facing=east]'); set(4, 20, 9, 'observer[facing=north]');
step('Tochas e alavanca', 'Do lado de cada pistão, por fora, prenda 1 tocha de redstone. Ela fica na frente do rosto de um observador. No pistão da frente, ponha 1 alavanca. Ela liga e desliga o matadouro: os 4 pistões batem sem parar, em roda.');
set(7, 20, 11, 'redstone_wall_torch[facing=east]'); set(7, 20, 8, 'redstone_wall_torch[facing=north]'); set(4, 20, 8, 'redstone_wall_torch[facing=west]'); set(4, 20, 11, 'redstone_wall_torch[facing=south]'); set(6, 20, 12, 'lever[face=wall,facing=south]');
step('Água no teto', 'Ponha 1 balde de água em cada uma das 8 primeiras lajes do teto. As 4 em cima do matadouro ficam secas. A água empurra os guardiões da torre até os pistões.');
each(5, 6, x => each(7, 8, z => set(x, 21, z, `water[level=${z - 5}]`)));
step('Plataforma dos baús', 'Debaixo do chão do matadouro, conte 4 blocos para baixo e faça uma plataforma de pedra lisa ali. Quebre os 3 blocos do meio, que eram só apoio.');
each(4, 7, x => each(8, 17, z => set(x, 15, z, P)));
step('Baús, funis e carrinho', 'Na plataforma, bem debaixo do matadouro, ponha 2 baús duplos e 4 funis em cima. Ponha 1 trilho temporário, 1 carrinho com funil nele, e quebre o trilho. Empurre o carrinho até o meio dos 4 funis. Ele puxa os itens através do chão do matadouro.');
for (const z of [9, 10]) { set(5, 16, z, 'chest[facing=south,type=right]'); set(6, 16, z, 'chest[facing=south,type=left]'); each(5, 6, x => set(x, 17, z, 'hopper')); } set(5, 18, 9, 'hopper_minecart');
step('Vidro no carrinho', 'Cerque o carrinho com vidro, para ninguém empurrar sem querer.');
for (const z of [9, 10]) { set(4, 18, z, V); set(7, 18, z, V); } each(5, 6, x => { set(x, 18, 8, V); set(x, 18, 11, V); });
step('Escada até a fresta', 'Na frente do matadouro, faça uma escadinha de pedra lisa que sai da plataforma e termina embaixo da alavanca. Ligue o matadouro e jogue os tridentes lá dentro pela fresta. Quanto mais tridentes, mais rápido, e com Empalamento é melhor ainda. Fique com uma espada de Pilhagem III na mão para cair mais itens.');
each(5, 6, x => { each(11, 13, z => set(x, 19, z, P)); set(x, 18, 14, P); set(x, 17, 15, P); set(x, 16, 16, P); });

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-guardiao.json', import.meta.url), JSON.stringify({ ordem: 109, farm: true, id: 'farm-guardiao', title: 'Farm de guardião', summary: 'Farm de guardião e XP para a edição Bedrock, em cima de um monumento do oceano. Uma grade impede que eles nasçam em outros lugares, a água leva todos até uma torre, e um matadouro com tridentes termina o serviço.', ground: 'mar', source: { url: 'https://www.youtube.com/watch?v=OfPBrEjXhqQ', author: 'Furtadin' },
  doubts: ['O monumento não aparece no desenho, só a grade que fica em cima dele. A lista de materiais conta apenas a parte de cima das colunas: leve uns 450 blocos a mais.', 'Leve também esponjas, algas, 4 blocos de terra, 1 trilho e os tridentes. Eles não entram na lista.', 'O tamanho da plataforma dos baús e da escadinha foi contado pela imagem.', 'Feita para a edição Bedrock. O matadouro com tridentes não funciona no Java.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, pp = steps.map(() => 0); for (const { b, s } of map.values()) { pp[s]++; if (!/natural|level=/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${pp[i]}`).join(' | '));

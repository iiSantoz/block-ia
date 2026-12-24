/* Farm de ouro em cima da rocha-matriz do Nether. Centro do poço em x = 0, z = 0; y = 0 é a rocha-matriz. Os baús ficam na frente, z positivo. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x, y, z, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
/* o buraco tem 5 por 5 sem os 4 cantos; a volta dele tem 16 blocos */
const furo = (x, z) => Math.abs(x) <= 2 && Math.abs(z) <= 2 && Math.abs(x) + Math.abs(z) < 4, volta = (x, z) => { const a = Math.abs(x), b = Math.abs(z); return a === 3 && b <= 1 || b === 3 && a <= 1 || a === 2 && b === 2; };
const quadro = (r, f) => each(-r, r, x => each(-r, r, z => f(x, z))), NIVEIS = [28, 31, 34, 37, 40, 43], A = (f, m = '') => `oak_trapdoor[facing=${f},${m}open=true]`;

step('Subir no teto do Nether', 'Ache o bioma Descampado do Nether: os piglins-zumbis dessa farm só nascem nele. Cave para cima até a rocha-matriz e ache um bloco dela no Y 127. Encoste no canto, jogue uma pérola do End bem na quina e você passa para cima do teto. Lá ponha 3 baús duplos, um do lado do outro.');
const bau = y => each(-1, 1, x => { set(x, y, 3, 'chest[facing=west,type=right]'); set(x, y, 4, 'chest[facing=west,type=left]'); }); bau(1);
step('Mais baús', 'Empilhe mais 2 baús duplos em cima de cada um. São 9 no total.'); bau(2); bau(3);
step('Funis', 'Atrás de cada baú vai 1 funil apontado para ele, nas 3 alturas. Na altura de cima, continue: mais 4 funis atrás de cada um, em fila, sempre apontando para o anterior. Depois mais 3 de cada lado, apontados para o meio. A coleta fica com 5 por 5, sem os cantos.');
each(1, 2, y => each(-1, 1, x => set(x, y, 2, 'hopper[facing=south]'))); quadro(2, (x, z) => { if (furo(x, z)) set(x, 3, z, `hopper[facing=${x === -2 ? 'east' : x === 2 ? 'west' : 'south'}]`); });
step('Tubo de vidro', 'Em volta dos funis, 1 bloco acima, faça uma volta de 16 vidros, usando terra de apoio. Suba até ter 24 camadas. É a altura da queda que mata os piglins-zumbis.');
each(4, 27, y => quadro(3, (x, z) => { if (volta(x, z)) set(x, y, z, 'glass'); }));
step('Primeira plataforma', 'Em cima do vidro, uma volta de blocos de magma. Do meio de cada lado, siga reto por mais 10 blocos, ligue as pontas e encha tudo. Fica um quadrado de 27 por 27 com o buraco no meio. Use magma mesmo: nele quase só nasce piglin-zumbi.');
const plano = y => quadro(13, (x, z) => { if (!furo(x, z)) set(x, y, z, 'magma_block'); }); plano(28);
step('Alçapões da boca', 'Em volta do buraco, por dentro, ponha 3 alçapões de carvalho em cada lado, na parte de cima do bloco, e abra todos. Eles acham que dá para pisar e caem.');
const boca = y => each(-1, 1, i => { set(i, y, -2, A('south', 'half=top,')); set(i, y, 2, A('north', 'half=top,')); set(-2, y, i, A('east', 'half=top,')); set(2, y, i, A('west', 'half=top,')); }); boca(28);
step('Segunda plataforma', 'Deixe 2 blocos vazios e faça outra plataforma igual, com o mesmo buraco e os mesmos 12 alçapões.'); plano(31); boca(31);
step('Mais 4 plataformas', 'Repita mais 4 vezes, sempre com 2 blocos vazios entre elas. São 6 no total. Vá de botas com Caminhar no Gelo ou agache, porque o magma queima.'); NIVEIS.slice(2).forEach(y => { plano(y); boca(y); });
step('Ovos de tartaruga', 'Use terra de apoio para chegar ao centro do buraco. Na altura de cada plataforma, ponha 1 bloco de terra no centro e 1 ovo de tartaruga em cima. São 6 ovos, com 2 blocos vazios entre eles. Os piglins-zumbis correm para pisar no ovo.');
for (const y of NIVEIS) set(0, y + 1, 0, 'turtle_egg[eggs=1]');
step('Proteger os ovos', 'Feche os 4 lados do centro com alçapões de carvalho em pé, do ovo de baixo até o de cima, encostados na coluna dos ovos. Depois tire toda a terra. Os ovos continuam no ar.');
each(29, 44, y => { set(1, y, 0, A('east')); set(-1, y, 0, A('west')); set(0, y, 1, A('south')); set(0, y, -1, A('north')); });
step('Teto de lajes', 'Suba 2 blocos de apoio em cima da última plataforma e faça uma fileira de 27 lajes de pedra lisa passando pelo centro. Repita para os dois lados, com 2 blocos vazios entre uma fileira e outra. São 9 fileiras.');
for (let x = -12; x <= 12; x += 3) each(-13, 13, z => set(x, 46, z, 'smooth_stone_slab'));
step('Andaimes para subir', 'Na ponta da fileira do meio, empilhe 45 andaimes, da rocha-matriz até as lajes. É por eles que você sobe.');
each(1, 45, y => set(0, y, 14, 'scaffolding'));
step('Lugar para ficar parado', 'Bem no centro do teto, ponha mais 1 laje em cima da outra. Sobre ela empilhe mais 82 andaimes, até o limite de altura, e fique parado lá no alto. O desenho mostra só os primeiros. É essa distância que faz os bichos nascerem só na farm.');
set(0, 46, 0, 'smooth_stone_slab[type=double]'); each(47, 58, y => set(0, y, 0, 'scaffolding'));

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-ouro.json', import.meta.url), JSON.stringify({ ordem: 105, farm: true, id: 'farm-ouro', title: 'Farm de ouro', summary: 'Farm automática de ouro no teto do Nether, para a edição Java. Os piglins-zumbis correm atrás dos ovos de tartaruga, caem no tubo e morrem na queda. O autor fala em mais de 1.500 barras por hora.', ground: 'pedra', source: { url: 'https://www.youtube.com/watch?v=VOb0dgRejqI', author: 'Adil Gamez' },
  doubts: ['A lista de materiais mostra só 57 dos 127 andaimes, porque o desenho não vai até o alto, e falta 1 laje, a segunda do centro.', 'O chão cinza do desenho é a rocha-matriz do teto do Nether.', 'Em servidores que bloqueiam o teto do Nether, esta farm não dá para fazer.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, JSON.stringify(n));

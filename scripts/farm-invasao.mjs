/* Farm de invasão. y aqui é contado da grama: 0 é o bloco de grama, negativo é embaixo da terra; no arquivo tudo sobe 4. O poço fica no canto x = 4, z = 0. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x, y: y + 4, z, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const P = 'smooth_stone', N = b => `${b}[natural=true]`;

step('Buraco de 5 por 5', 'Ache um lugar plano, longe de vilas, e cave um buraco de 5 por 5 com 1 de fundura. O desenho mostra a terra cortada, para dar para ver a salinha de baixo.');
each(-3, 7, x => each(-3, 8, z => { const pool = x >= 0 && x <= 4 && z >= 0 && z <= 4; if (pool) { if (!(x === 4 && z < 2)) set(x, -1, z, N('dirt')); } else if (!(x === 4 && z === 6)) set(x, 0, z, N('grass_block')); }));
step('Parede do canto', 'Escolha um canto do buraco. Do lado de fora, faça um L com 4 colunas de 2 de altura: 2 de cada lado do canto. São 8 blocos de pedra lisa, mas pode ser qualquer bloco que não pegue fogo.');
for (const [x, z] of [[3, -1], [4, -1], [5, 0], [5, 1]]) each(1, 2, y => set(x, y, z, P));
step('Lajes e placa', 'Na altura de cima, ponha 2 lajes na metade de cima do bloco, uma de cada lado do canto. No meio delas, 1 bloco abaixo, vai uma placa de abeto presa na parede. A placa vai segurar a lava.');
set(3, 2, 0, 'smooth_stone_slab[type=top]'); set(4, 2, 1, 'smooth_stone_slab[type=top]'); set(4, 1, 0, 'spruce_wall_sign[facing=south]');
step('Água', 'Ponha 1 balde de água no canto oposto. Ela corre por todo o buraco e para 1 bloco antes do canto da placa. É ela que empurra os invasores para lá.');
each(0, 4, x => each(0, 4, z => { const d = x + 4 - z; if (d < 8) set(x, 0, z, d ? `water[level=${d}]` : 'water'); }));
step('Poço', 'No canto seco, cave 3 blocos para baixo. Lá embaixo, cave também os 3 da frente, já debaixo da água, e tampe o de cima com 1 laje para a água não descer.');
set(4, -1, 1, 'smooth_stone_slab[type=top]'); each(0, 1, z => set(4, -4, z, N('stone'))); each(-3, -1, y => set(4, y, -1, N('dirt')));
step('Salinha, composteira e água', 'Abra uma sala de 3 de comprimento, 2 de largura e 2 de altura. Ao lado da passagem, troque o bloco por uma composteira e ponha uma placa na parede da frente. No fundo do poço, 1 balde de água: ela empurra os itens e para na placa.');
each(2, 4, z => { set(3, -4, z, N('stone')); }); set(5, -3, 2, N('stone')); set(3, -3, 1, 'composter'); set(4, -3, 2, 'spruce_wall_sign[facing=west]'); set(4, -3, 0, 'water'); set(4, -3, 1, 'water[level=1]');
step('Cama', 'Abra mais 1 fileira na parede do lado e ponha uma cama com o travesseiro encostado no canto da composteira. A cama faz o jogo entender o lugar como vila.');
each(2, 4, z => set(2, -4, z, N('stone'))); set(2, -3, 2, 'red_bed[facing=north,part=head]'); set(2, -3, 3, 'red_bed[facing=north,part=foot]');
step('Baú e funil', 'Tire 3 blocos do chão na frente da água. Ponha 1 funil no primeiro e 1 baú duplo nos outros dois, com o funil apontado para o baú.');
set(4, -4, 2, 'hopper[facing=south]'); set(4, -4, 3, 'chest[facing=west,type=right]'); set(4, -4, 4, 'chest[facing=west,type=left]');
step('Barco e caldeirão', 'Tire por um momento os 2 blocos ao lado da placa, para ter espaço, e ponha 1 barco em cima do funil, virado para a cama. Entre, olhe para a sala e saia. Em cima da água, embaixo da laje, ponha 1 caldeirão e encha com lava. Depois feche o buraco.');
set(4, -2, 1, 'lava_cauldron');
step('Saída', 'Do outro lado da sala, cave uma passagem até fora do buraco grande. Ponha 2 escadas de mão e um alçapão de abeto na grama.');
each(5, 6, z => set(4, -4, z, N('stone'))); each(-2, -1, y => { set(4, y, 6, 'ladder[facing=north]'); set(4, y, 7, N('dirt')); }); set(4, 0, 6, 'spruce_trapdoor[facing=north,half=top]');
step('Aldeão', 'Traga 1 aldeão de barco até a água e quebre o barco. A correnteza leva o aldeão até o poço, e ele cai dentro do barco de baixo. Depois ponha 1 alçapão encostado no caldeirão, em pé, na frente dele.');
set(4, -2, 2, 'spruce_trapdoor[facing=south,open=true]');
step('Lava de cima e uso', 'Por último, ponha 1 balde de lava em cima da placa, entre as lajes. Para usar, beba uma Garrafa Agourenta, fique em pé no baú sem agachar e espere 30 segundos a invasão começar. Use pelo menos um machado de ferro e bata depois que a lava der 5 danos: assim os invocadores não chamam vexes. A garrafa vem de câmaras de desafio ou de capitães de patrulha.');
set(4, 2, 0, 'lava');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-invasao.json', import.meta.url), JSON.stringify({ ordem: 104, farm: true, id: 'farm-invasao', title: 'Farm de invasão', summary: 'Farm pequena de totens e esmeraldas para a 1.21. Os invasores caem na água, passam pela lava e chegam quase mortos na sua frente, com tudo indo para o baú.', ground: 'vazio', source: { url: 'https://www.youtube.com/watch?v=hrlo54uY5dw', author: 'Voltrox' },
  doubts: ['O barco e o aldeão não aparecem no 3D: eles ficam em cima do funil.', 'As paredes de terra da sala não foram desenhadas, para ela aparecer.', 'O lugar exato da saída foi estimado pelas imagens.', 'O vídeo não diz a edição. Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) if (!/natural|level=/.test(b) && !/part=head/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, JSON.stringify(n));

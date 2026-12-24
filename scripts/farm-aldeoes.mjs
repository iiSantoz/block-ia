/* Farm de aldeões do Tiãocraft. Planta do vídeo (62 s): base de 13 por 12, x de 0 a 12, z de 0 a 11, com 9 pilares. y = 0 é o chão, a frente é z positivo. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1; const DX = 2, DZ = 2;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x: x + DX, y, z: z + DZ, b, s }), each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); };
const L = 'spruce_log', LX = 'spruce_log[axis=x]', LZ = 'spruce_log[axis=z]', W = 'pale_oak_planks', SB = 'stone_bricks', AN = 'andesite', CO = 'cobblestone', MO = 'mossy_cobblestone', B = 'brick_stairs', S = 'spruce_stairs';
const st = (id, facing, extra = '') => `${id}[facing=${facing}${extra}]`, alc = (f, w = 'oak') => `${w}_trapdoor[facing=${f},open=true]`, gate = f => `spruce_fence_gate[facing=${f},open=true]`, LANT = 'lantern', PEND = 'lantern[hanging=true]';

step('Base', 'Tire a grama e faça um piso de pedregulho de 13 por 12, no nível do chão.');
each(0, 12, x => each(0, 11, z => set(x, 0, z, CO)));
step('Pilares', 'Ponha 9 pilares de tronco de abeto com 3 de altura, 1 bloco para dentro da borda. À esquerda são 2, nos cantos. No meio são 5, com vãos de 1, 1, 1 e 2 blocos. À direita são 2, com vão de 5. Da esquerda para o meio há 5 blocos vazios, e do meio para a direita, 3.');
const PIL = [[1, 1], [1, 10], [7, 1], [7, 3], [7, 5], [7, 7], [7, 10], [11, 1], [11, 7]]; for (const [x, z] of PIL) each(1, 3, y => set(x, y, z, L));
step('Vigas', 'Ligue o alto dos pilares com troncos deitados. A parte da direita é mais curta que a da esquerda.');
each(2, 9, z => set(1, 4, z, LZ)); each(2, 6, x => { set(x, 4, 1, LX); set(x, 4, 10, LX); }); each(2, 9, z => set(7, 4, z, LZ)); each(2, 6, z => set(11, 4, z, LZ)); each(8, 10, x => { set(x, 4, 1, LX); set(x, 4, 7, LX); });
for (const [x, z] of [[1, 1], [7, 1], [11, 1], [1, 10], [7, 10], [11, 7]]) set(x, 4, z, LZ);
step('Ejetor e trilhos elétricos', 'No segundo vão do meio, cave 1 bloco no piso em linha reta, indo para a esquerda. Na ponta, enterre 1 ejetor virado para os pilares. Ponha 2 trilhos elétricos no fundo, 1 que sobe entre os pilares e 1 já no piso do outro lado.');
each(5, 7, x => set(x, -1, 4, 'dirt[natural=true]')); set(4, 0, 4, 'dispenser[facing=east]'); for (const x of [5, 6]) set(x, 0, 4, 'powered_rail[shape=east_west]'); set(7, 0, 4, 'powered_rail[shape=ascending_east]'); set(8, 1, 4, 'powered_rail[shape=east_west]');
step('Laje da captura', 'Entre os 2 pilares, ponha 1 laje de carvalho na metade de cima do bloco. É nela que o aldeão bebê vai cair, e o carrinho passa por baixo e o leva.');
set(7, 1, 4, 'oak_slab[type=top]');
step('Funil e baú', 'Em cima do ejetor, 1 funil apontado para baixo. Em cima do funil, 1 baú duplo. Guarde os carrinhos nesse baú: o funil abastece o ejetor sozinho.');
set(4, 1, 4, 'hopper'); set(4, 2, 4, 'chest[facing=south,type=right]'); set(5, 2, 4, 'chest[facing=south,type=left]');
step('Botão e redstone', 'Do lado dos trilhos, ponha 1 botão de pedra no pilar. Atrás desse pilar, faça uma linha de 3 pós de redstone até o lado do ejetor. Ao apertar, um carrinho sai e os trilhos ligam. Teste antes de seguir.');
set(8, 1, 3, 'stone_button[facing=east]'); each(4, 6, x => set(x, 1, 3, 'redstone_wire'));
step('Vidros', 'Feche os dois lados do vão com vidro, 2 de altura de cada lado. Assim o aldeão não escapa e você vê quando ele chega.');
for (const x of [6, 8]) for (const y of [2, 3]) set(x, y, 4, 'glass');
step('Paredes de baixo', 'Feche a parte da esquerda até a viga. Use tijolos de pedra e misture andesito, pedregulho e pedregulho musgoso. Na frente, deixe o vão da porta. A parte da direita fica aberta.');
const PAR = { 3: [AN, SB, SB, AN, SB, SB, SB, AN], 2: [SB, AN, CO, SB, AN, CO, SB, SB], 1: [SB, MO, AN, SB, SB, SB, AN, SB] };
for (const y of [1, 2, 3]) { each(2, 9, z => set(1, y, z, PAR[y][z - 2])); each(2, 6, x => set(x, y, 1, [SB, AN, SB, CO, SB, SB, AN][(x + y * 2) % 7])); for (const z of [2, 6, 8, 9]) set(7, y, z, (z + y) % 3 ? SB : AN); }
const FR = { 1: [SB, null, SB, SB, MO], 2: [AN, null, SB, SB, SB], 3: [SB, AN, AN, CO, AN] }; for (const y of [1, 2, 3]) each(2, 6, x => { const b = FR[y][x - 2]; if (b) set(x, y, 10, b); });
step('Porta', 'Ponha 1 porta de abeto no vão da frente.');
set(3, 1, 10, 'spruce_door[facing=north,half=lower,hinge=left]'); set(3, 2, 10, 'spruce_door[facing=north,half=upper,hinge=left]');
step('Escada de fora', 'Na frente, encoste 4 escadas de carvalho subindo da direita para a esquerda, e termine com 1 laje no alto. Ela passa por cima da porta e chega na horta.');
each(0, 3, i => set(6 - i, 1 + i, 11, st('oak_stairs', 'west'))); set(2, 4, 11, 'oak_slab[type=top]');
step('Alçapões e apoios da escada', 'Cubra o lado da escada com alçapões de carvalho em pé. No alto, ponha 1 a mais de cada lado, como proteção. Por baixo, cercas de abeto como apoio e 1 lanterna pendurada sobre a porta.');
each(0, 3, i => set(6 - i, 1 + i, 12, alc('south'))); set(2, 4, 12, alc('south')); set(2, 5, 12, alc('south')); set(1, 4, 11, alc('west')); set(1, 5, 11, alc('west'));
each(1, 3, y => set(2, y, 11, 'spruce_fence')); set(4, 1, 11, 'spruce_fence'); set(4, 2, 11, 'spruce_fence'); set(5, 1, 11, 'spruce_fence'); set(3, 3, 11, PEND);
step('Piso do quarto e camas', 'Na parte da direita, encha o espaço entre as vigas com tábuas de carvalho. Em cima, ponha 6 camas: 3 de cada lado, com os pés virados para o meio e uma fileira livre entre elas. Sem cama livre não nasce bebê.');
each(8, 10, x => each(2, 6, z => set(x, 4, z, 'oak_planks')));
each(8, 10, x => { set(x, 5, 3, 'red_bed[facing=north,part=foot]'); set(x, 5, 2, 'red_bed[facing=north,part=head]'); set(x, 5, 5, 'red_bed[facing=south,part=foot]'); set(x, 5, 6, 'red_bed[facing=south,part=head]'); });
step('Terra e água', 'Na parte da esquerda, encha o espaço entre as vigas com terra, no mesmo nível delas. No canto perto das camas, quebre 1 bloco da viga do meio, o que tem parede embaixo, e ponha ali 1 balde de água.');
set(7, 4, 6, 'water');
step('Horta', 'Are a terra com a enxada, são 40 blocos, e plante cenouras em tudo. É a comida que os aldeões usam para ter filhos.');
each(2, 6, x => each(2, 9, z => { set(x, 4, z, 'farmland[moisture=7]'); set(x, 5, z, 'carrots[age=7]'); }));
step('Cerca da horta', 'Nos 4 cantos da horta, 1 tronco com 1 laje em cima. Entre eles, cercas de carvalho sobre as vigas, para os aldeões não fugirem.');
for (const [x, z] of [[1, 1], [1, 10], [7, 10], [6, 1]]) { set(x, 5, z, L); set(x, 6, z, 'oak_slab'); }
each(2, 9, z => set(1, 5, z, 'oak_fence')); each(2, 5, x => set(x, 5, 1, 'oak_fence')); each(2, 6, x => set(x, 5, 10, 'oak_fence')); for (const z of [8, 9]) set(7, 5, z, 'oak_fence');
step('Pilares do quarto', 'Nos 4 cantos da parte da direita, suba mais 4 blocos de tronco de abeto.');
for (const x of [7, 11]) for (const z of [1, 7]) each(5, 8, y => set(x, y, z, L));
step('Paredes do quarto', 'Feche o quarto com tábuas de carvalho-pálido até a altura dos pilares. Na parede da horta, deixe 1 vão no meio, na altura do piso. Deixe também os vãos das janelas.');
const vaza = (x, y, z) => (z === 7 || z === 1) ? x === 9 && (y === 6 || y === 7) : x === 11 ? (z === 3 || z === 5) && y === 7 : z === 4 && (y === 5 || y === 7);
each(5, 8, y => { each(8, 10, x => { for (const z of [1, 7]) if (!vaza(x, y, z)) set(x, y, z, W); }); each(2, 6, z => { for (const x of [7, 11]) if (!vaza(x, y, z)) set(x, y, z, W); }); });
step('Forro em degraus', 'Continue com as mesmas tábuas, subindo 1 e entrando 1 de cada lado, de ponta a ponta, até fechar com 1 fileira no meio. Feche também o vão que sobra na frente e atrás.');
each(1, 7, z => { set(8, 9, z, W); set(10, 9, z, W); set(9, 10, z, W); }); for (const z of [1, 7]) set(9, 9, z, W);
step('Armadilha do bebê', 'No vão da parede, quebre o bloco da viga: embaixo já está a laje da captura. Ponha 2 alçapões de carvalho abertos do lado das camas, um em cima do outro. Do lado da horta, 1 alçapão aberto logo acima do vão. O bebê acha que ali é chão firme e cai. Os adultos não passam.');
map.delete('7,4,4'); set(7, 4, 4, alc('west')); set(7, 5, 4, alc('west')); set(6, 6, 4, alc('west'));
step('Composteiras', 'Troque o bloco da parede de cada lado do vão por 1 composteira. São os 2 empregos de fazendeiro: é por isso que eles colhem e replantam a horta.');
set(7, 5, 3, 'composter'); set(7, 5, 5, 'composter');
step('Beiral de tijolos', 'Na frente e atrás, 1 bloco para fora da parede, faça as duas águas do telhado com escadas de tijolos, subindo até o meio. Embaixo delas, dos dois lados, ponha uma fileira inteira de escadas de tijolos. Do lado da horta, deixe livres os 5 blocos do meio.');
for (const z of [0, 8]) { set(7, 9, z, st(B, 'east')); set(11, 9, z, st(B, 'west')); set(8, 10, z, st(B, 'east')); set(10, 10, z, st(B, 'west')); set(9, 11, z, 'bricks'); set(9, 10, z, st(B, z ? 'north' : 'south', ',half=top')); set(9, 11, z ? 9 : -1, st(B, z ? 'north' : 'south', ',half=top')); }
each(0, 8, z => { if (z < 2 || z > 6) set(6, 8, z, st(B, 'east')); set(12, 8, z, st(B, 'west')); });
step('Arco sobre a horta', 'No espaço que ficou, monte um arco pequeno com escadas de tijolos, umas normais e outras de cabeça para baixo. A última, no alto, aponta para fora como as pontas do telhado.');
set(6, 8, 2, st(B, 'east', ',shape=inner_right')); set(6, 8, 6, st(B, 'east', ',shape=inner_left')); set(6, 8, 3, st(B, 'north', ',half=top')); set(6, 8, 5, st(B, 'south', ',half=top')); set(6, 9, 3, st(B, 'south')); set(6, 9, 5, st(B, 'north')); set(6, 9, 4, st(B, 'east', ',half=top')); set(6, 10, 4, st(B, 'east', ',half=top'));
step('Telhado de abeto', 'Cubra o resto do telhado com escadas de abeto, e o alto com lajes de abeto.');
each(1, 7, z => { set(7, 9, z, st(S, 'east')); set(11, 9, z, st(S, 'west')); set(8, 10, z, st(S, 'east')); set(10, 10, z, st(S, 'west')); set(9, 11, z, 'spruce_slab'); });
step('Chaminé', 'Do lado direito do telhado, 2 blocos de pedregulho e 1 fogueira em cima. Cerque a fogueira com 4 alçapões de abeto em pé.');
set(10, 10, 3, CO); set(10, 11, 3, CO); set(10, 12, 3, 'campfire'); for (const [x, z, f] of [[9, 3, 'west'], [11, 3, 'east'], [10, 2, 'north'], [10, 4, 'south']]) set(x, 12, z, alc(f, 'spruce'));
step('Janelas', 'Nas janelas da frente e de trás, vidro embaixo e, por fora, 1 portão de abeto aberto na parte de cima. Nas 2 janelas da direita e na que dá para a horta, só o portão aberto.');
for (const [z, f, o] of [[7, 'south', 8], [1, 'north', 0]]) { set(9, 6, z, 'glass'); set(9, 7, o, gate(f)); } for (const z of [3, 5]) set(12, 7, z, gate('east')); set(6, 7, 4, gate('west'));
step('Floreiras', 'Embaixo das janelas, ponha blocos de terra e cerque com alçapões de carvalho em pé: 1 na frente, 1 atrás e 3 na direita. Na parede da horta, por fora, faça uma maior, com 4 de terra. Plante tulipas vermelhas, dentes-de-leão e centáureas.');
for (const [z, d, f, flor] of [[8, 1, 'south', 'dandelion'], [0, -1, 'north', 'cornflower']]) { set(9, 5, z, 'dirt'); set(9, 5, z + d, alc(f)); set(8, 5, z, alc('west')); set(10, 5, z, alc('east')); set(9, 6, z, flor); }
[['red_tulip', 3], ['dandelion', 4], ['cornflower', 5]].forEach(([p, z]) => { set(12, 5, z, 'dirt'); set(13, 5, z, alc('east')); set(12, 6, z, p); }); set(12, 5, 2, alc('north')); set(12, 5, 6, alc('south'));
[['red_tulip', 4], ['red_tulip', 5], ['dandelion', 6], ['cornflower', 7]].forEach(([p, z]) => { set(0, 4, z, 'dirt'); set(-1, 4, z, alc('west')); set(0, 5, z, p); }); set(0, 4, 3, alc('north')); set(0, 4, 8, alc('south'));
step('Toldo', 'Na frente, 1 poste de cercas de carvalho com 3 de altura e uma linha de cercas até o pilar. Em cima da linha, tapetes brancos e vermelhos. No meio, alçapões fechados de mangue e de carvalho-pálido. Encostadas na viga, lajes das mesmas madeiras. Alterne branco e vermelho nas 3 fileiras.');
each(1, 2, y => set(11, y, 10, 'oak_fence')); each(8, 11, x => { const c = x % 2; set(x, 3, 10, 'oak_fence'); set(x, 4, 10, c ? 'red_carpet' : 'white_carpet'); set(x, 4, 9, `${c ? 'pale_oak' : 'mangrove'}_trapdoor[facing=south]`); set(x, 4, 8, c ? 'mangrove_slab' : 'pale_oak_slab'); });
step('Cercas de baixo', 'Feche os vãos de baixo com cercas de carvalho, para o aldeão que sair não fugir. Deixe livre o caminho do trilho e 1 bloco de passagem na direita.');
set(8, 1, 10, 'oak_fence'); set(10, 1, 10, 'oak_fence'); for (const z of [8, 9]) set(11, 1, z, 'oak_fence'); for (const z of [2, 4, 5, 6]) set(11, 1, z, 'oak_fence'); each(8, 10, x => set(x, 1, 1, 'oak_fence'));
step('Trilho de saída', 'Do trilho elétrico, faça uma curva e siga com trilhos comuns para a frente, passando debaixo do toldo. Leve o trilho até onde você quer guardar os aldeões.');
set(9, 1, 4, 'rail[shape=south_west]'); each(5, 14, z => set(9, 1, z, 'rail[shape=north_south]'));
step('Colmeia', 'Embaixo do arco de tijolos, ponha 1 colmeia e leve abelhas para perto. Elas passam nas flores e soltam pólen na horta, e as cenouras crescem mais rápido. Esse é o truque de eficiência do vídeo.');
set(6, 8, 4, 'beehive[facing=west]');
step('Lanternas e caminho', 'Ponha lanternas nas cercas, em cima e embaixo, 2 penduradas no beiral do lado da horta e 1 na frente, presa em 1 cerca de abeto. Por fim, espalhe alguns pedregulhos na grama perto do trilho.');
for (const [x, z] of [[1, 2], [2, 1], [1, 9], [2, 10], [5, 1], [6, 10], [7, 8]]) set(x, 6, z, LANT);
for (const [x, z] of [[8, 10], [10, 10], [11, 8], [11, 6], [11, 2], [8, 1], [10, 1]]) set(x, 2, z, LANT);
set(6, 7, 2, PEND); set(6, 7, 6, PEND); set(9, 9, 8, 'spruce_fence'); set(9, 8, 8, PEND);
for (const [x, z] of [[7, 12], [8, 12], [10, 12], [6, 13], [8, 14], [11, 13], [4, 13], [5, 14]]) set(x, 0, z, CO);

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-aldeoes.json', import.meta.url), JSON.stringify({ ordem: 107, farm: true, id: 'farm-aldeoes', title: 'Farm de aldeões', summary: 'Casa que cria aldeões sem parar. Dois fazendeiros cuidam da horta, os bebês caem na captura e, com 1 botão, um carrinho leva cada um embora. Serve para Java e Bedrock.', source: { url: 'https://www.youtube.com/watch?v=zX7lJP3Fzv8', author: 'Tiãocraft' },
  doubts: ['Os fundos da casa quase não aparecem no vídeo. A janela e a floreira de trás foram feitas iguais às da frente.', 'Leve 2 aldeões até a horta pela escada, dentro de um barco, antes de fechar a cerca. Leve também carrinhos para o baú.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}, porPasso = steps.map(() => 0); for (const { b, s } of map.values()) { porPasso[s]++; n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; } console.log(out.length / 5, JSON.stringify(n)); console.log(steps.map((q, i) => `${q.title}:${porPasso[i]}`).join(' | '));

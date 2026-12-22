/* Casa do açougueiro. Frente em z+. Corpo: x 2 a 8, z 3 a 9. Açougue de pedra à direita: x 8 a 14, z 2 a 10, com cantos chanfrados. */
import { mistura, novoModelo, telhados } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 13, id: 'acougueiro-marloe', title: 'Casa do açougueiro', summary: 'Casa com sótão e um açougue de pedra ao lado, com telhado que desce em degraus e janelas de grade.', source: { url: 'https://www.youtube.com/watch?v=AcSAxyDfPo4', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', SP = 'spruce_planks', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;
const pedra = (x, y, z) => mistura(x, y, z, 'stone_bricks', 'stone_bricks', 'cobblestone');

step('Pilares', 'Marque um contorno de 17 por 13. Para a casa, suba 4 pilares de tronco de abeto descascado com 5 de altura, nos cantos de um quadrado de 7 por 7. Para o açougue, ponha mais 2 pilares de 3 em cada canto da direita, na diagonal um do outro.');
for (const x of [2, 8]) for (const z of [3, 9]) fill(x, 1, z, x, 5, z, SL); for (const [x, z] of [[13, 2], [14, 3], [14, 9], [13, 10]]) fill(x, 1, z, x, 3, z, SL);

step('Paredes da casa', 'Feche a casa com terracota branca, 5 de altura. A porta fica 1 bloco acima do chão. Ao lado dela, abra uma janela de 2 de altura. No lado esquerdo e nos fundos, faça 2 janelas estreitas. Para o açougue, deixe uma passagem de 1 bloco.');
for (const z of [3, 9]) fill(3, 1, z, 7, 5, z, W); for (const x of [2, 8]) fill(x, 1, 4, x, 5, 8, W); set(4, 1, 9, 'oak_planks'); set(4, 2, 9, 'spruce_door[facing=north]'); fill(6, 3, 9, 6, 4, 9, V); for (const z of [5, 7]) fill(2, 2, z, 2, 3, z, V); for (const x of [4, 6]) fill(x, 2, 3, x, 3, 3, V); fill(8, 1, 7, 8, 2, 7, 'air');

step('Telhado da casa', 'O telhado sobe 1 bloco por fileira, de frente para a rua, e passa 1 bloco das paredes. A primeira fileira e as pontas são de abeto; o resto é de carvalho.');
const teto = telhados(set, [{ eixo: 'x', c: 6, alt: [9, 8, 7, 6, 5], de: 1, ate: 9, laje: false, mat: (a, d) => (!d || d === 4 || a < 2 || a > 7 ? 'spruce' : 'oak') }]);
for (const [x, x2, f] of [[1, 0, 'east'], [9, 10, 'west']]) { set(x, 10, 6, SP); set(x2, 10, 6, S(f, true)); set(x2, 11, 6, 'spruce_slab'); set(x, 11, 6, 'spruce_slab'); } for (const x of [3, 6]) set(x, 10, 6, 'spruce_slab'); 

step('Empenas e pontas de viga', 'Feche os triângulos dos dois lados com terracota e abra uma janelinha em cada um. Embaixo da beirada, alterne escadas de abeto de cabeça para baixo e, na parede, prenda botões de abeto como cabeças de viga.');
for (const x of [2, 8]) { for (let z = 4; z <= 8; z++) for (let y = 6; y < teto(x, z); y++) set(x, y, z, W); set(x, 8, 6, V); } for (const x of [3, 5, 7]) { set(x, 5, 10, S('north')); set(x, 4, 10, 'spruce_button[facing=south]'); }

step('Paredes do açougue', 'Levante as paredes de tijolos de pedra e pedregulho até o telhado. A frente tem um degrau: os 2 primeiros blocos ficam alinhados com a casa e os outros avançam 1. Nas janelas, use barras de ferro.');
const H = (x, z) => 15 - Math.abs(z - 6) - Math.floor((x - 8) / 2), muro = (x, z) => { for (let y = 1; y <= Math.floor((H(x, z) - 1) / 2); y++) set(x, y, z, pedra(x, y, z)); };
for (const [a, b] of [[9, 10], [3, 2]]) { for (const x of [9, 10]) muro(x, a); muro(10, b); for (const x of [11, 12]) muro(x, b); } for (let z = 4; z <= 8; z++) muro(14, z); fill(10, 1, 10, 10, 5, 10, 'air'); fill(10, 1, 2, 10, 5, 2, 'air'); for (const z of [9, 3]) muro(11, z);
fill(9, 2, 9, 10, 3, 9, 'iron_bars'); fill(11, 2, 10, 11, 3, 10, 'iron_bars'); for (const z of [5, 7]) fill(14, 2, z, 14, 3, z, 'iron_bars'); fill(11, 1, 9, 11, 3, 9, 'air'); fill(10, 1, 10, 10, 3, 10, T('west'));

step('Telhado do açougue', 'Este telhado é feito só de lajes. A parte mais alta encosta na casa. Desça meio bloco a cada fileira para a frente e para trás, e meio bloco a cada 2 colunas para a direita. Use carvalho no meio e abeto nas beiradas, sem fechar os cantos.');
for (let x = 9; x <= 15; x++) for (let z = 1; z <= 11; z++) { const d = Math.abs(z - 6); if ((d === 5 && (x < 11 || x > 14)) || (x < 10 && d === 4)) continue; const h = H(x, z), m = d >= 4 || x > 13 ? 'spruce' : 'oak'; set(x, Math.ceil(h / 2), z, h % 2 ? `${m}_slab` : (d === 3 && x < 12) || (d === 4 && x > 9) || x === 14 ? `${m}_planks` : `${m}_slab[type=top]`); }

step('Cumeeira e fogueira', 'Em cima do açougue, deite troncos de abeto descascado como cumeeira. No meio dela, encaixe uma fogueira com 3 alçapões de abeto em volta: é a saída de fumaça.');
for (let x = 9; x <= 14; x++) set(x, Math.ceil(H(x, 6) / 2) + (H(x, 6) % 2 ? 0 : 1), 6, SL + '[axis=x]'); set(11, 8, 6, 'campfire'); set(12, 8, 6, T('east')); set(11, 8, 5, T('north')); set(11, 8, 7, T('south')); set(10, 8, 6, T('west')); set(11, 7, 6, 'bricks');

step('Entrada', 'Faça um degrau de carvalho na frente da porta. De cada lado, um muro de tijolos com cerca em cima, coberto por lajes de carvalho; a laje do meio fica meio bloco acima. Perto do açougue, pendure uma lanterna numa cerca.');
for (const x of [3, 5]) { set(x, 1, 10, 'oak_slab[type=top]'); set(x, 2, 10, 'brick_wall'); set(x, 3, 10, 'oak_fence'); set(x, 4, 10, 'oak_slab'); } set(4, 1, 10, 'oak_slab[type=top]'); set(4, 1, 11, O('north')); set(4, 4, 10, 'oak_slab[type=top]'); set(8, 4, 10, 'oak_fence'); set(8, 3, 10, 'lantern[hanging=true]'); set(8, 5, 10, 'oak_trapdoor[facing=south]');

step('Janela e floreiras', 'Embaixo da janela da frente, ponha um barril com uma cerca e uma mesinha de carvalho com uma margarida. Feche a veneziana com alçapões. No lado direito do açougue, faça uma floreira comprida com arbustos de frutas doces.');
set(6, 1, 10, 'barrel'); set(6, 2, 10, 'potted_oxeye_daisy'); set(7, 1, 10, T('south')); fill(7, 3, 10, 7, 3, 10, T('south')); for (let z = 4; z <= 8; z++) { set(15, 1, z, 'dirt'); set(15, 2, z, 'sweet_berry_bush'); set(16, 1, z, T('east')); } set(15, 1, 3, T('north')); set(15, 1, 9, T('south'));

step('Lado esquerdo', 'No lado esquerdo, encoste colunas de muros de tijolos e cercas nos dois cantos e uma no meio, entre as janelas. Embaixo delas, um banco de escadas de carvalho.');
for (const z of [3, 9]) { set(1, 1, z, 'brick_wall'); fill(1, 2, z, 1, 3, z, 'oak_fence'); set(1, 4, z, 'brick_wall'); } set(1, 2, 6, 'brick_wall'); set(1, 3, 6, 'oak_fence'); set(1, 4, 6, 'oak_fence'); for (const z of [5, 6, 7]) set(1, 1, z, z === 6 ? 'oak_planks' : O('east', true));

step('Casa por dentro', 'O piso é de tábuas de abeto. Um degrau desce da porta e uma escada de abeto encostada nos fundos leva ao sótão, na altura 5, onde fica a cama. Embaixo, ponha uma mesa e baús.');
fill(3, 0, 4, 7, 0, 8, SP); set(4, 1, 8, O('south')); fill(3, 5, 4, 7, 5, 8, 'oak_planks'); [[7, 1], [6, 2], [5, 3], [4, 4]].forEach(([x, y]) => { set(x, y, 4, S('west')); if (y > 1) set(x, y - 1, 4, SP); }); set(3, 5, 4, SP); fill(4, 5, 4, 6, 5, 4, 'air'); set(4, 5, 4, 'air'); set(3, 4, 4, SP);
set(3, 1, 6, 'scaffolding'); set(3, 2, 6, 'potted_fern'); set(3, 1, 7, O('south', false)); set(3, 1, 5, O('north')); set(7, 1, 6, 'chest[facing=west]'); set(6, 4, 7, 'lantern[hanging=true]'); set(6, 6, 7, 'red_bed[facing=west]'); set(4, 6, 7, 'chest[facing=north]'); set(6, 6, 5, 'lantern');

step('Açougue por dentro', 'O piso é de pedra misturada. Ponha o defumador e a fornalha encostados na casa, um balcão com escadas de cabeça para baixo e um canto frio com gelo compactado e um baú. Pendure lanternas e um tijolo embaixo da fogueira.');
for (let x = 9; x <= 13; x++) for (let z = 3; z <= 9; z++) if (!(x === 13 && (z === 9 || z === 3)) || true) set(x, 0, z, mistura(x, 0, z, 'stone_bricks', 'cobblestone', 'andesite')); set(9, 1, 4, 'smoker[facing=east]'); set(9, 1, 5, 'furnace[facing=east]'); set(9, 2, 4, 'barrel'); for (const z of [5, 6, 7]) set(12, 1, z, 'stone_brick_stairs[facing=east,half=top]'); set(12, 2, 5, 'lantern'); set(13, 1, 4, 'packed_ice'); set(12, 1, 3, 'packed_ice'); set(12, 2, 3, 'chest[facing=south]'); set(10, 5, 8, 'spruce_fence'); set(10, 4, 8, 'lantern[hanging=true]');
salvar();

/* Casa do coureiro. Frente em z+. Corpo: x 0 a 8, z 0 a 6. Nos fundos, o trecho x 3 a 5 avança até z -1. */
import { lajes, mistura, novoModelo } from './modelo.mjs';
const { step, set, fill, salvar } = novoModelo({ ordem: 14, id: 'coureiro-marloe', title: 'Casa do coureiro', summary: 'Casinha baixa com telhado em cúpula feito só de lajes, varanda na porta e uma floreira de tijolos.', source: { url: 'https://www.youtube.com/watch?v=0JQn74UIh70', author: 'ItsMarloe' } });
const SL = 'stripped_spruce_log', W = 'white_terracotta', V = 'glass_pane', S = (f, t) => `spruce_stairs[facing=${f}${t ? ',half=top' : ''}]`, O = (f, t) => `oak_stairs[facing=${f}${t ? ',half=top' : ''}]`, T = (f, m = 'spruce') => `${m}_trapdoor[facing=${f},open=true]`;
const h = (x, z) => { const dx = Math.abs(x - 4), dz = Math.abs(z - 3); if ((dx === 5 && dz >= 4) || (z === -2 && dx > 2)) return null; return 15 - Math.ceil(dx * .75) - Math.min(dz, 4); };
const muros = []; for (let x = 0; x <= 8; x++) { muros.push([x, 6]); if (x < 3 || x > 5) muros.push([x, 0]); else muros.push([x, -1]); } for (let z = 1; z <= 5; z++) muros.push([0, z], [8, z]); muros.push([3, 0], [5, 0]);
const temParede = (x, z) => muros.some(m => m[0] === x && m[1] === z), ate = (x, z) => Math.ceil(h(x, z) / 2) - 1;

step('Pilares', 'A casa tem 9 de frente por 7 de fundo. Nos 4 cantos, suba pilares de tronco de abeto descascado com 4 de altura. No meio da frente, ponha um pilar de 5. Atrás, o pilar do meio fica 1 bloco para fora: ali a parede avança.');
for (const x of [0, 8]) for (const z of [0, 6]) fill(x, 1, z, x, ate(x, z), z, SL); fill(4, 1, 6, 4, ate(4, 6), 6, SL); fill(4, 1, -1, 4, ate(4, -1), -1, SL);

step('Paredes', 'Feche tudo com terracota branca até a altura do telhado. A parede dos fundos tem um avanço de 3 blocos no meio. Assim a casa não fica quadrada.');
for (const [x, z] of muros) if (![0, 8].includes(x) || ![0, 6].includes(z)) if (!(x === 4 && (z === 6 || z === -1))) fill(x, 1, z, x, ate(x, z), z, W);

step('Porta e janelas', 'A porta de abeto fica logo à direita do pilar da frente. Abra janelas de 2 de altura: 2 na frente, 2 no lado direito, 2 no esquerdo e 2 atrás, uma de cada lado do avanço.');
set(5, 1, 6, 'spruce_door[facing=north]'); for (const x of [2, 7]) fill(x, 2, 6, x, 3, 6, V); for (const x of [0, 8]) for (const z of [2, 4]) fill(x, 2, z, x, 3, z, V); for (const x of [2, 6]) fill(x, 2, 0, x, 3, 0, V);

step('Telhado', 'O telhado é uma cúpula de lajes que cai para os 4 lados, meio bloco por vez. Comece pelo ponto mais alto, no centro, e vá descendo. Passe 1 bloco das paredes e deixe os cantos sem laje. Beiradas de abeto e miolo de carvalho, com algumas lajes de abeto perdidas no meio.');
lajes(set, -1, -2, 9, 7, h, (x, z) => (Math.abs(x - 4) >= 4 || Math.abs(z - 3) >= 3 ? 'spruce' : mistura(x, 3, z, 'oak', 'oak', 'oak', 'spruce')), temParede); set(4, 9, 3, 'spruce_slab'); set(4, 8, 3, 'spruce_planks');

step('Varanda da porta', 'Na frente da porta, suba 2 postes: um muro de tijolos com 2 cercas de abeto. Cubra com lajes de abeto e prenda botões de carvalho na beirada, como pontas de vigas.');
for (const x of [3, 7]) { set(x, 1, 8, 'brick_wall'); fill(x, 2, 8, x, 3, 8, 'spruce_fence'); } for (let x = 3; x <= 7; x++) { for (const z of [7, 8]) set(x, 4, z, 'spruce_slab'); set(x, 4, 9, 'oak_trapdoor[facing=south,open=false]'); }

step('Canto dos barris', 'À esquerda da porta, encoste 3 barris, 2 deles empilhados. Pendure uma lanterna numa cerca de carvalho em frente à janela. Embaixo da varanda, ponha um andaime com um vaso e, do outro lado, um banco com encosto de alçapões.');
set(0, 1, 7, 'barrel'); set(1, 1, 7, 'barrel'); set(1, 2, 7, 'barrel'); set(2, 4, 7, 'oak_fence'); set(2, 3, 7, 'lantern[hanging=true]'); set(4, 1, 7, 'scaffolding'); set(4, 2, 7, 'potted_blue_orchid'); set(7, 1, 7, O('north')); set(8, 1, 7, T('south', 'oak')); fill(8, 2, 7, 8, 3, 7, T('south', 'oak'));

step('Floreira de tijolos', 'No lado direito, faça uma floreira de 5 blocos com lajes de tijolos sobre pés de escada de tijolos. Suba 3 cercas, a do meio mais alta, e cubra as janelas com lajes de carvalho. Decore com vasos.');
for (let z = 1; z <= 5; z++) { set(9, 2, z, 'brick_slab'); if (z % 2) set(9, 1, z, 'brick_stairs[facing=west,half=top]'); } for (const z of [1, 5]) { set(9, 3, z, 'oak_fence'); set(9, 4, z, 'oak_slab'); } fill(9, 3, 3, 9, 4, 3, 'oak_fence'); set(9, 5, 3, 'oak_slab'); for (const z of [2, 4]) { set(9, 4, z, 'oak_slab[type=top]'); set(9, 3, z, z === 2 ? 'potted_dandelion' : 'potted_orange_tulip'); }

step('Lado esquerdo', 'No lado esquerdo, faça uma floreira de musgo com alçapões e uma margarida. Na outra janela, uma marquise de carvalho com 2 cercas e um banco embaixo.');
set(-1, 1, 2, 'moss_block'); set(-1, 2, 2, 'oxeye_daisy'); set(-2, 1, 2, T('west')); set(-1, 1, 1, T('north')); for (const z of [3, 5]) { set(-1, 1, z, O('east', true)); set(-1, 2, z, 'oak_fence'); set(-1, 3, z, 'oak_slab[type=top]'); } set(-1, 1, 4, 'oak_slab[type=top]'); set(-1, 4, 4, 'oak_slab');

step('Fundos', 'No avanço dos fundos, encoste um poste no pilar do meio: um muro de tijolos e 3 cercas de carvalho. No alto, abra um braço de cercas para cada lado e pendure 2 lanternas.');
set(4, 1, -2, 'brick_wall'); fill(4, 2, -2, 4, 5, -2, 'oak_fence'); for (const x of [3, 5]) { set(x, 4, -2, 'oak_fence'); set(x, 3, -2, 'lantern[hanging=true]'); }

step('Oficina de couro', 'Faça o piso de tijolos. No canto direito, monte a bancada em L com escadas de tijolos de pedra de cabeça para baixo e ponha um caldeirão com água na ponta. Do outro lado, um suporte de armadura e um baú.');
fill(1, 0, 1, 7, 0, 5, 'bricks'); fill(3, 0, 0, 5, 0, 0, 'bricks'); for (const z of [2, 3, 4]) set(7, 1, z, 'stone_brick_stairs[facing=east,half=top]'); set(7, 1, 1, 'cauldron'); set(6, 1, 1, 'stone_brick_stairs[facing=north,half=top]'); set(7, 2, 4, 'lantern'); set(7, 1, 5, 'chest[facing=west]'); set(4, 1, 0, 'armor_stand');

step('Quarto', 'No lado esquerdo, separe um cantinho com um pilar de abeto e alçapões. Ponha a cama marrom embaixo da janela e uma mesinha com um vaso. Pendure uma lanterna no centro da cúpula.');
fill(3, 1, 3, 3, 6, 3, SL); set(3, 1, 2, T('west')); set(3, 2, 2, T('west')); set(1, 1, 3, 'brown_bed[facing=north]'); set(1, 1, 1, 'scaffolding'); set(1, 2, 1, 'potted_allium'); set(1, 1, 5, 'barrel'); set(2, 1, 5, S('south', true)); set(5, 6, 3, 'spruce_fence'); set(5, 5, 3, 'lantern[hanging=true]');
salvar();

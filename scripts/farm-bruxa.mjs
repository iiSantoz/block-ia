/* Farm de bruxa em cabana do pântano (Bedrock). O bloco de magma fica em x = 2, z = 3. A varanda da cabana aponta para z negativo.
   y = 0 é o chão, y = 3 é o piso da cabana; A(n) é a n-ésima altura em cima desse piso. */
import { writeFileSync } from 'node:fs';
const steps = [], map = new Map(); let s = -1;
const step = (title, text) => { s = steps.push({ title, text }) - 1; }, set = (x, y, z, b) => map.set(`${x},${y},${z}`, { x, y, z, b, s });
const each = (a, b, f) => { for (let i = a; i <= b; i++) f(i); }, P = 'polished_andesite', A = n => 3 + n;
const anel = f => each(1, 4, x => each(2, 5, z => { if (x === 1 || x === 4 || z === 2 || z === 5) f(x, z); }));

step('Achar o ponto da cabana', 'A farm só funciona em uma cabana de bruxa do pântano. Desmonte as paredes e o teto e deixe o piso. Marque o ponto exato onde a bruxa nasce e ponha ali 1 bloco de magma. Complete um quadrado de 2 por 2 com 3 andesitos polidos. O jeito de achar o ponto está no começo do vídeo. O piso de abeto do desenho é o que sobra da cabana.');
anel((x, z) => set(x, 3, z, x === 1 && z === 2 ? 'spruce_log[natural=true]' : 'spruce_planks[natural=true]')); set(2, 3, 3, 'magma_block'); set(3, 3, 3, P); set(2, 3, 4, P); set(3, 3, 4, P); set(2, A(1), 4, 'oak_button[face=floor,facing=north]');
step('Paredes de baixo e painéis', 'Em volta do quadrado, uma parede de andesito polido com 3 de altura. No segundo bloco de altura, ponha 4 painéis de vidro, um em cima de cada canto do quadrado: eles se ligam sozinhos e formam uma grade. O botão de carvalho no andesito evita que nasça bicho fora do magma.');
each(1, 3, n => anel((x, z) => set(x, A(n), z, P))); for (const x of [2, 3]) for (const z of [3, 4]) set(x, A(2), z, 'glass_pane');
step('Alçapões e pistões', 'Em cima da grade, do lado da varanda, 2 alçapões de carvalho fechados. Suba mais 1 volta de parede e troque os 2 blocos do lado oposto por pistões comuns virados para dentro.');
for (const x of [2, 3]) set(x, A(3), 3, 'oak_trapdoor[facing=north,half=top]'); anel((x, z) => set(x, A(4), z, z === 5 && (x === 2 || x === 3) ? 'piston[facing=north]' : P));
step('Relógio dos pistões', 'Atrás dos pistões, uma base de vidro: 4 blocos de um lado e 3 do outro. Em cima vão 1 comparador no modo subtrair (a luz da frente acesa), 3 pós de redstone, 1 repetidor e 1 bloco de andesito. A alavanca na ponta liga e desliga. O sinal dá a volta e faz os pistões baterem sem parar.');
each(6, 9, z => set(2, A(3), z, 'glass')); each(6, 8, z => set(3, A(3), z, 'glass')); set(2, A(4), 6, P); set(3, A(4), 6, 'repeater[facing=south,delay=1]'); set(2, A(4), 7, 'redstone_wire'); set(3, A(4), 7, 'redstone_wire'); set(3, A(4), 8, 'redstone_wire'); set(2, A(4), 8, 'comparator[facing=south,mode=subtract]'); set(2, A(4), 9, 'lever[face=floor,facing=north]');
step('Tridentes', 'Arremesse 2 tridentes para dentro, um na frente de cada pistão. Se quiser mais dano, use encantados. Eles ficam presos ali, o pistão empurra e isso mata as bruxas contando como se fosse você: por isso cai experiência e o saque raro. O autor usa uma bigorna caindo para assentar o tridente. Depois suba mais 1 volta de parede.');
anel((x, z) => set(x, A(5), z, P)); set(2, A(5), 6, P); set(3, A(5), 6, P);
step('Teto', 'Cubra tudo com lajes de andesito polido, para nada nascer em cima e não entrar luz.');
each(1, 4, x => each(2, 5, z => set(x, A(6), z, 'polished_andesite_slab'))); for (const x of [2, 3]) set(x, A(6), 6, 'polished_andesite_slab');
step('Coleta embaixo da cabana', 'Tire o resto do piso da cabana e os pés de tronco. Bem embaixo do quadrado, 4 funis no chão levam para 2 baús duplos. Em cima de cada funil, 1 trilho com 1 carrinho com funil encostado no piso: ele puxa os itens através do bloco.');
for (const x of [2, 3]) { set(x, 1, 3, 'hopper[facing=north]'); set(x, 1, 4, 'hopper[facing=north]'); set(x, 2, 3, 'rail'); set(x, 2, 4, 'rail'); set(x, 1, 2, `chest[facing=${x === 2 ? 'west,type=right' : 'east,type=left'}]`); set(x, 1, 1, `chest[facing=${x === 2 ? 'west,type=left' : 'east,type=right'}]`); }
step('Chão protegido e luz', 'Cubra o chão em volta com lajes de andesito polido e ponha tochas nas paredes e no terreno. Quanto menos lugar escuro por perto, mais bruxas nascem na farm.');
each(-4, 8, x => each(-3, 9, z => { if (!map.has(`${x},1,${z}`)) set(x, 1, z, 'polished_andesite_slab'); })); for (const x of [1, 4]) { set(x, A(2), 1, 'wall_torch[facing=north]'); } for (const z of [2, 5]) { set(0, A(2), z, 'wall_torch[facing=west]'); set(5, A(2), z, 'wall_torch[facing=east]'); }
step('Água', 'Abra por um instante 1 bloco da parede, no segundo bloco de altura, e ponha 1 balde de água lá dentro. Feche rápido, antes que ela escorra para fora.');
set(3, A(1), 3, 'water');
step('Torre para ficar parado', 'Ao lado, uma coluna de andesito com escada de mão até uns 30 blocos de altura. No alto, um piso de vidro de 3 por 3 e outro igual como teto. Lá de cima só a farm fica na distância certa. Se tiver Pilhagem na espada, segure na mão: no Bedrock ela vale para os tridentes. O jogo precisa estar no Difícil para render mais.');
each(1, 29, y => { set(-3, y, 4, P); set(-3, y, 5, 'ladder[facing=south]'); }); each(-4, -2, x => each(3, 5, z => { if (!(x === -3 && z === 5)) set(x, 30, z, 'glass'); set(x, 34, z, 'glass'); })); set(-3, 30, 5, 'ladder[facing=south]');

const pal = [], at = new Map(), out = []; for (const { x, y, z, b, s } of map.values()) { if (!at.has(b)) { at.set(b, pal.length); pal.push(b); } out.push(x, y, z, at.get(b), s); }
writeFileSync(new URL('../src/gallery/farm-bruxa.json', import.meta.url), JSON.stringify({ ordem: 103, farm: true, id: 'farm-bruxa', title: 'Farm de bruxa', summary: 'Farm de redstone, pólvora e pedra luminosa para a edição Bedrock, em cima de uma cabana do pântano. As bruxas nascem no escuro e são mortas por tridentes empurrados por pistões, enquanto você fica parado no alto.', source: { url: 'https://www.youtube.com/watch?v=Xj2dDUod1tU', author: 'Furtadin' },
  doubts: ['Feita para a edição Bedrock: tridente empurrado por pistão não mata assim no Java.', 'Os tridentes e os carrinhos com funil não aparecem no 3D.', 'A posição da água, o tamanho do chão de lajes e a altura da torre foram estimados pelas imagens.', 'Teste primeiro em um mundo criativo: o modelo foi copiado do vídeo, mas não foi ligado no jogo.'], steps, pal, b: out }));
const n = {}; for (const { b } of map.values()) if (!/natural/.test(b)) n[b.split('[')[0]] = (n[b.split('[')[0]] ?? 0) + 1; console.log(out.length / 5, JSON.stringify(n));

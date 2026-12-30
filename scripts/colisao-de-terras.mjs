/* Colisão de Terras: duas Terras batendo no céu do End. Inspirada no reel do Bam (link em "source"); as medidas são daqui.
   Como funciona: cada ponto do espaço pergunta "aqui tem planeta, lava ou nada?" (função "o que tem"). Depois só ficam os blocos que tocam o ar de fora,
   por isso os planetas saem ocos. Para mudar o tamanho, mexa em R; para mudar as cores, mexa em COR.
   Eixos: x para a direita, z para a frente. y = 0 é a altura 112 do mundo e (0, 0) é o centro do End. */
import { writeFileSync } from 'node:fs';
import { terreno } from './mapa-terra.mjs';

const ID = 'colisao-de-terras', MUNDO = 112, R = 64, NUVEM = 0.575, SEMENTE = 7;
const COR = { f: 'blue_concrete', m: 'lapis_block', r: 'light_blue_concrete', F: 'green_concrete', G: 'moss_block', S: 'lime_terracotta', P: 'packed_mud', D: 'sandstone', V: 'terracotta', N: 'snow_block', nuvem: 'white_wool' };
/* da lava mais quente para a mais fria, e a rocha queimada em volta */
const QUENTE = ['ochre_froglight', 'shroomlight', 'magma_block'], ROCHA = ['blackstone', 'basalt', 'deepslate', 'netherrack'];

/* ---------- contas de apoio ---------- */
let sorte = SEMENTE; const rnd = () => { sorte = (sorte * 1664525 + 1013904223) % 4294967296; return sorte / 4294967296; }, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
const mais = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], tam = a => Math.hypot(...a), uni = a => { const t = tam(a) || 1; return a.map(v => v / t); }, vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], limita = (v, a, b) => Math.max(a, Math.min(b, v));
/** número entre 0 e 1 sempre igual para a mesma posição */
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
/** ruído suave (0 a 1), e a soma de três tamanhos dele */
const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), m = (a, b, t) => a + (b - a) * t; return m(m(m(h3(i, j, k), h3(i + 1, j, k), u), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); };
const nuvens = (x, y, z) => (ruido(x, y, z) * 4 + ruido(2.1 * x, 2.1 * y, 2.1 * z) * 2.2 + ruido(4.3 * x, 4.3 * y, 4.3 * z) * 1.8) / 8;

/* ---------- os dois planetas ---------- */
/** lon é o lado que olha para a frente; giro inclina o eixo, em graus */
const planeta = (c, lon, giro, inclina) => { const g = giro * Math.PI / 180, q = inclina * Math.PI / 180, norte = uni([Math.sin(g), Math.cos(g) * Math.cos(q), Math.cos(g) * Math.sin(q)]), leste = uni(vet(norte, [0, 0, 1])), frente = vet(leste, norte); return { c, lon, norte, leste, frente }; };
const A = planeta([-49, 72, -19], -92, -12, 16), B = planeta([49, 66, 19], 34, 10, 12), MEIO = mais(A.c, mais(B.c, A.c, -1), 0.5), EIXO = uni(mais(B.c, A.c, -1)), ABERTURA = Math.sqrt(R * R - (tam(mais(B.c, A.c, -1)) / 2) ** 2);
const U = uni(vet(EIXO, [0, 0, 1])).map(v => -v), W = vet(EIXO, U); /* U sobe, W vai para a frente ou para trás: os dois lados da batida */
const chao = (p, n) => { const y = dot(n, p.norte), x = dot(n, p.leste), z = dot(n, p.frente); return terreno(Math.asin(limita(y, -1, 1)) * 180 / Math.PI, p.lon + Math.atan2(x, z) * 180 / Math.PI); };

/* placas quebradas: cada ponto pertence ao centro mais próximo; "borda" é a distância até a divisa com a vizinha */
const G = 13; const placa = (x, y, z) => {
  const w = 5, a = x + w * (ruido(x / 9, y / 9, z / 9) - .5), b = y + w * (ruido(y / 9 + 40, z / 9, x / 9) - .5), c = z + w * (ruido(z / 9, x / 9 + 80, y / 9) - .5), i = Math.floor(a / G), j = Math.floor(b / G), k = Math.floor(c / G); let d1 = 1e9, d2 = 1e9, id = 0;
  for (let I = i - 1; I <= i + 1; I++) for (let J = j - 1; J <= j + 1; J++) for (let K = k - 1; K <= k + 1; K++) { const d = Math.hypot((I + h3(I, J, K)) * G - a, (J + h3(J, K, I + 9)) * G - b, (K + h3(K, I, J + 5)) * G - c); if (d < d1) { d2 = d1; d1 = d; id = h3(I + 3, J + 7, K + 11); } else if (d < d2) d2 = d; }
  return { borda: d2 - d1, id };
};
/* raios de lava: saem da batida, correm pela superfície e se dividem */
const raios = p => {
  const lado = p === A ? -1 : 1, pontos = [];
  const anda = (n, dir, falta, larg, galho) => {
    for (let d = 0; d < falta; d += .7) {
      dir = uni(mais(dir, vet(n, dir), gauss() * .34)); n = uni(mais(n, dir, .7 / R)); dir = uni(mais(dir, n, -dot(dir, n))); const l = larg * (1 - .75 * d / falta); pontos.push([...mais(p.c, n, R), l]);
      if (galho && rnd() < .034) anda(n, uni(mais(dir, vet(n, dir), rnd() < .5 ? .9 : -.9)), (falta - d) * (.35 + rnd() * .3), l * .75, galho - 1);
    }
  };
  for (let i = 0; i < 15; i++) { const f = (i + rnd() * .7) / 15 * 2 * Math.PI, n = uni(mais(mais(mais(MEIO, U, Math.cos(f) * ABERTURA), W, Math.sin(f) * ABERTURA), p.c, -1)), dir = EIXO.map(v => v * lado); anda(n, uni(mais(dir, n, -dot(dir, n))), 30 + rnd() * 46, 2.3 + rnd() * 1.1, 2); }
  const m = new Map(); for (const [x, y, z, l] of pontos) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const q = [Math.round(x) + i, Math.round(y) + j, Math.round(z) + k], d = Math.hypot(q[0] - x, q[1] - y, q[2] - z) / l, key = q.join(); if (d < 2 && d < (m.get(key) ?? 9)) m.set(key, d); }
  return m; /* 0 = meio do raio, 1 = beirada, até 2 = rocha queimada */
};
A.raios = raios(A); B.raios = raios(B);

/* ---------- etapas ---------- */
const FAIXAS = [[-9, 21, 'fundo'], [22, 43, 'parte de baixo'], [44, 65, 'abaixo do meio'], [66, 87, 'acima do meio'], [88, 109, 'parte de cima'], [110, 150, 'topo']];
const steps = [], step = (title, text) => steps.push({ title, text }) - 1;
const CENARIO = step('Onde fica', `A ilha e os pilares já existem no seu End: aqui eles só mostram o lugar. O pilar mais alto vai até a altura 103 e a construção começa na ${MUNDO}, bem em cima do centro da ilha (x = 0, z = 0). O End vai só até a altura 255 e o alto da construção chega perto disso, então não comece mais para cima. A altura no mundo é o número da camada mais 54. Derrote o dragão antes: ele quebra blocos quando passa voando. São muitos blocos: o melhor é fazer no modo criativo.`);
const faixas = (nome, p) => FAIXAS.map(([a, b, n], i) => step(`${nome}: ${n}`, `${i ? 'Continue' : `Marque o meio do planeta em x = ${p.c[0]}, z = ${p.c[2]} e comece pelo ponto mais baixo. Faça`} só a casca, com 1 bloco de grossura: por dentro é vazio. Vai da altura ${MUNDO + Math.max(a, p.c[1] - R)} até a ${MUNDO + Math.min(b, p.c[1] + R)} do mundo. Siga a planta de cada camada na aba Camadas. ${['Aqui é quase tudo mar e o gelo do sul.', 'Troque a cor do mar conforme a planta: azul-claro perto da terra, lápis-lazúli no meio e concreto azul no fundo.', 'Deixe aberto o lado que encosta no outro planeta: ali entra a lava.', 'Esta é a parte mais larga. Confira a planta a cada 5 camadas para não entortar.', 'O planeta começa a fechar: cada camada fica menor que a de baixo.', 'Feche com o gelo do norte.'][i]}`));
const FA = faixas('Terra da esquerda', A), FB = faixas('Terra da direita', B);
const PLACAS = step('Placas levantadas', 'Perto da batida, o chão quebrou em pedaços. Levante cada pedaço alguns blocos para fora, uns mais que os outros, e deixe um vão entre eles. Nas beiradas, use rocha-negra, basalto, ardósia e netherrack, para parecer queimado.');
const RAIOS = step('Rachaduras de lava', 'Dentro dos vãos, 2 blocos mais fundo, ponha os blocos que brilham: froglight ocre no meio, cogumeluz em volta e magma na beirada. Os raios que correm pelo planeta afinam até sumir. Não use lava de verdade: ela escorre e trava o jogo.');
const COSTURA = step('Batida', 'Agora feche o encontro dos dois planetas com a parte mais clara: froglight ocre no miolo e cogumeluz dos lados. Na borda, puxe pontas para fora, como um respingo.');
const PEDACOS = step('Pedaços voando', 'Espalhe os pedaços em volta da batida, maiores perto dela e menores longe. O lado de fora tem a cor do planeta e o lado virado para a batida brilha. Para pôr um bloco no ar, suba uma torre de terra, ponha o bloco e tire a torre.');
const NUVENS = step('Nuvens', 'Por último, as nuvens: 1 camada de lã branca em cima da superfície, em manchas compridas. Elas escondem os erros, então não precisa ficar igual.');

/* ---------- o que tem em cada ponto ---------- */
const X = 126, Y0 = -5, Y1 = 142, Z = 90, NX = 2 * X + 1, NY = Y1 - Y0 + 1, NZ = 2 * Z + 1, ix = (x, y, z) => ((y - Y0) * NZ + z + Z) * NX + x + X;
const pal = [], num = new Map(), cod = b => { if (!num.has(b)) { num.set(b, pal.length); pal.push(b); } return num.get(b); };
const bloco = new Int16Array(NX * NY * NZ).fill(-1), etapa = new Uint8Array(NX * NY * NZ);
const poe = (x, y, z, b, s) => { if (Math.abs(x) >= X || Math.abs(z) >= Z || y <= Y0 || y >= Y1) return; const i = ix(x, y, z); bloco[i] = cod(b); etapa[i] = s; };
const quente = v => QUENTE[v < .42 ? 0 : v < .82 ? 1 : 2], rocha = (x, y, z) => ROCHA[Math.floor(h3(x, y, z) ** 1.4 * ROCHA.length)];
for (let y = Y0 + 1; y < Y1; y++) for (let z = 1 - Z; z < Z; z++) for (let x = 1 - X; x < X; x++) {
  const q = mais([x, y, z], MEIO, -1), s = dot(q, EIXO) + 5 * (ruido(x / 11, y / 11, z / 11) - .5), longe = Math.sqrt(Math.max(0, dot(q, q) - dot(q, EIXO) ** 2)), p = s < 0 ? A : B, v = mais([x, y, z], p.c, -1), r = tam(v), m = Math.abs(s);
  /* batida: miolo de lava e respingo em volta */
  const f = Math.atan2(dot(q, W), dot(q, U)), ponta = 3 + 17 * ruido(Math.cos(f) * 5 + 20, Math.sin(f) * 5 + 20, 3) ** 2.2 * 1.6, fora = longe - ABERTURA, grossa = fora < 0 ? 5.5 : 5.5 * (1 - fora / ponta);
  if (m < grossa && r < R + ponta) { poe(x, y, z, quente(m / 6.2 + Math.max(0, fora) / ponta * .22 + (h3(x, y, z) - .5) * .25), COSTURA); continue; }
  if (r > R + 8) continue;
  const n = uni(v), perto = limita(1 - (m - 2) / 30, 0, 1) * limita(1 - Math.max(0, r < R - 12 ? 1 : 0), 0, 1), raio = p.raios.get(`${x},${y},${z}`);
  let alto = 0, borda = 9, vao = 0;
  if (perto > 0) { const c = placa(x, y, z); borda = c.borda; alto = perto ** 1.6 * (c.id * 6.5 - 1.5); vao = perto ** 1.2 * 3.2; }
  const topo = R + alto;
  if ((perto > 0 && borda < vao) || (raio !== undefined && raio < 1)) { const placaAberta = perto > 0 && borda < vao, calor = Math.min(placaAberta ? borda / vao * .9 : 9, raio !== undefined && raio < 1 ? raio * .9 : 9); if (r <= R - (placaAberta ? 1.5 : .6)) poe(x, y, z, quente(calor), RAIOS); continue; }
  if (r <= topo) {
    const solto = perto > .12, queimado = (perto > 0 && borda < vao + .55) || (raio !== undefined && raio < 1.25 + .35 * h3(x, y, z)) || r < topo - 1.6 && solto;
    const i = FAIXAS.findIndex(([a, b]) => y >= a && y <= b); if (queimado) poe(x, y, z, r < topo - 3 && h3(z, x, y) < .35 ? 'magma_block' : rocha(x, y, z), solto ? PLACAS : RAIOS); else poe(x, y, z, COR[chao(p, n)], solto && alto > .8 ? PLACAS : (p === A ? FA : FB)[i]);
    continue;
  }
  /* nuvens: manchas esticadas no sentido leste-oeste */
  if (r <= topo + 1.05 && raio === undefined && perto < .3) { const lat = dot(n, p.norte), a = dot(n, p.leste), b = dot(n, p.frente), g = p === A ? 0 : 31, t = 1.6 * (ruido(a * 2 + g, lat * 2, b * 2) - .5); if (nuvens(a * 3.1 + g + t, lat * 5.6 + t, b * 3.1 + 7) > NUVEM + perto * .1) poe(x, y, z, COR.nuvem, NUVENS); }
}
/* pedaços voando */
let feitos = 0; for (let t = 0; t < 900 && feitos < 190; t++) {
  const f = rnd() * 2 * Math.PI, d = rnd() ** 1.5, longe = ABERTURA + 7 + 48 * d, s = gauss() * (5 + 20 * d), c = mais(mais(mais(MEIO, U, Math.cos(f) * longe), W, Math.sin(f) * longe), EIXO, s), g = (1 - d) * 3.6 * rnd() ** .8 + .7, p = s < 0 ? A : B;
  if (rnd() > .22 + .78 * Math.abs(Math.cos(f)) ** 1.5) continue; /* mais em cima e embaixo, para não tampar a lava */
  if (Math.min(tam(mais(c, A.c, -1)), tam(mais(c, B.c, -1))) < R + g + 5 || Math.abs(c[2]) > Z - 6 || c[1] < Y0 + 5 || c[1] > Y1 - 5) continue; feitos++;
  const estica = [.7 + rnd() * .7, .7 + rnd() * .7, .7 + rnd() * .7], dentro = uni(mais(MEIO, c, -1)), cor = COR[['f', 'm', 'G', 'G', 'P', 'V', 'S', 'r'][Math.floor(rnd() * 8)]], e = Math.ceil(g * 1.6), nn = uni(mais(c, p.c, -1));
  for (let i = -e; i <= e; i++) for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) { const x = Math.round(c[0]) + i, y = Math.round(c[1]) + j, z = Math.round(c[2]) + k, o = Math.hypot(i / estica[0], j / estica[1], k / estica[2]); if (o > g * (.75 + .5 * ruido(x / 2.3, y / 2.3, z / 2.3)) || bloco[ix(x, y, z)] >= 0) continue; const l = dot([i, j, k], dentro) / g, u = dot([i, j, k], nn) / g; poe(x, y, z, l > .28 ? quente(.95 - l * .6 + h3(x, y, z) * .3) : g > 1.5 && u > .15 ? cor : g > 1.5 || rnd() < .5 ? rocha(x, y, z) : 'magma_block', PEDACOS); }
}

/* ---------- só fica o que encosta no ar de fora ---------- */
const fila = new Int32Array(bloco.length), ar = new Uint8Array(bloco.length); let fim = 0; const PASSO = [1, -1, NX, -NX, NX * NZ, -NX * NZ]; fila[fim++] = 0; ar[0] = 1;
for (let h = 0; h < fim; h++) { const i = fila[h], x = i % NX, z = Math.floor(i / NX) % NZ, y = Math.floor(i / NX / NZ); PASSO.forEach((d, k) => { if (k === 0 && x === NX - 1 || k === 1 && !x || k === 2 && z === NZ - 1 || k === 3 && !z || k === 4 && y === NY - 1 || k === 5 && !y) return; const j = i + d; if (!ar[j] && bloco[j] < 0) { ar[j] = 1; fila[fim++] = j; } }); }
/* a nuvem não conta como cobertura: o chão embaixo dela também é feito */
const visto = i => PASSO.some(d => ar[i + d] || (etapa[i] !== NUVENS && bloco[i + d] >= 0 && etapa[i + d] === NUVENS));
const b = []; for (let y = Y0 + 1; y < Y1; y++) for (let z = 1 - Z; z < Z; z++) for (let x = 1 - X; x < X; x++) { const i = ix(x, y, z); if (bloco[i] >= 0 && visto(i)) b.push(x, y, z, bloco[i], etapa[i]); }
const total = b.length / 5;

/* cenário: a ilha e os 10 pilares, em círculo de raio 42 em volta do centro. No jogo, a ordem das alturas muda em cada mundo */
const cen = (x, y, z, n) => b.push(x, y - MUNDO, z, cod(n + '[natural=true]'), CENARIO), RI = 58, ilha = (x, z) => { const d = Math.hypot(x, z) / (RI - 9 + 14 * ruido(x / 14 + 50, 5, z / 14 + 50)); return d > 1 ? null : Math.round(61 - 5 * d ** 4 + 2 * (ruido(x / 10, 2, z / 10) - .5)); };
const ALTURAS = [4, 8, 1, 6, 3, 9, 0, 5, 2, 7], pilares = ALTURAS.map((n, i) => { const g = 2 * (-Math.PI + Math.PI / 10 * i); return { x: Math.floor(42 * Math.cos(g)), z: Math.floor(42 * Math.sin(g)), r: 2 + Math.floor(n / 3), h: 76 + n * 3 }; });
const noPilar = (x, z) => pilares.find(p => (x - p.x) ** 2 + (z - p.z) ** 2 <= p.r ** 2 + 1);
for (let x = -75; x <= 75; x++) for (let z = -75; z <= 75; z++) { const p = noPilar(x, z), t = ilha(x, z); if (p) { const dentro = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, c]) => noPilar(x + a, z + c) === p); for (let y = 56; y < p.h; y++) if (!dentro || y === p.h - 1) cen(x, y, z, 'obsidian'); } else if (t !== null) { const baixo = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => ilha(x + a, z + c) ?? 55)); for (let y = Math.min(t, baixo + 1); y <= t; y++) cen(x, y, z, 'end_stone'); } }

/* ---------- grava a construção e a ficha dela, que é o que a página inicial lê ---------- */
const ficha = { ordem: 22, id: ID, title: 'Colisão de Terras', summary: 'Duas Terras gigantes se chocando no céu do End, com rachaduras de lava, placas levantadas e pedaços voando. Cada planeta tem uns 130 blocos de diâmetro e fica acima dos pilares de obsidiana. No escuro, a batida brilha: toque em "Ver de noite".', ground: 'vazio', source: { url: 'https://www.instagram.com/reel/DhhPcJmIMIB/', author: 'Bam' },
  doubts: ['É uma versão nossa, inspirada no vídeo: tamanho, rachaduras e pedaços não são iguais aos dele.'] };
const dir = new URL('../src/gallery/grandes/', import.meta.url), grava = (n, d) => writeFileSync(new URL(n, dir), JSON.stringify(d));
grava(`${ID}.json`, { ...ficha, steps, pal, b }); grava(`${ID}.ficha.json`, { ...ficha, blocos: total, etapas: steps.length });
const conta = {}, porEtapa = steps.map(() => 0), lim = [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]]; for (let i = 0; i < b.length; i += 5) { conta[pal[b[i + 3]]] = (conta[pal[b[i + 3]]] ?? 0) + 1; porEtapa[b[i + 4]]++; if (i < total * 5) lim.forEach((l, k) => { l[0] = Math.min(l[0], b[i + k]); l[1] = Math.max(l[1], b[i + k]); }); }
console.log(ID, total, 'blocos, mais', b.length / 5 - total, 'de cenário | limites', JSON.stringify(lim), '| alturas no mundo', lim[1].map(v => v + MUNDO)); const base = Math.min(...b.filter((_, i) => i % 5 === 1 && i >= total * 5)); if (MUNDO + base - 1 !== 54) throw new Error('Corrija no texto: a altura no mundo é a camada mais ' + (MUNDO + base - 1)); if (lim[1][1] + MUNDO > 255) throw new Error('Passou do teto do End'); console.log(conta); console.log(steps.map((s, i) => `${s.title}: ${porEtapa[i]}`).join(' | '));

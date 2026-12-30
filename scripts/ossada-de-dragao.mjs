/* Ossada de dragão: um esqueleto enrolado em círculo numa clareira. Inspirada no reel do Bam (link em "source"); a forma e as medidas são daqui.
   Como funciona: a coluna é uma curva que passa pelos pontos de COLUNA. Em cima dela o script põe as vértebras, e delas saem costelas, espinhos, patas e asas.
   Cada osso é um "tubo" (função tubo) que engrossa nas pontas. Para mudar a pose, mexa nos pontos; para mudar a cor, em material().
   Eixos: x para a direita, y para cima, z para a frente. y = 0 é o primeiro bloco em cima da grama. */
import { writeFileSync } from 'node:fs';

/* ---------- contas de apoio ---------- */
const soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => soma(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], tam = a => Math.hypot(...a), uni = a => { const t = tam(a) || 1; return a.map(v => v / t); }, vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], limita = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k); return mix(mix(mix(h3(i, j, k), h3(i + 1, j, k), u), mix(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), mix(mix(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), mix(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); };

/** o mesmo ponto, em outra altura */
const chao = (p, y) => [p[0], y, p[2]];

/* ---------- etapas e blocos ---------- */
const steps = [], step = (title, text) => { steps.push({ title, text }); return steps.length - 1; }; let S = 0;
const mapa = new Map(), chave = (x, y, z) => `${x},${y},${z}`;
/** põe osso num ponto; o que já existe fica como está, e nada desce abaixo do chão */
const osso = (x, y, z, b = 'osso') => { const k = chave(x, y, z); if (y >= 0 && !mapa.has(k)) mapa.set(k, { x, y, z, b, s: S }); };
/** preenche tudo o que estiver dentro de uma forma: dentro(p) devolve verdadeiro ou falso */
const forma = (min, max, dentro, b) => { for (let y = Math.max(0, Math.floor(min[1])); y <= Math.ceil(max[1]); y++) for (let z = Math.floor(min[2]); z <= Math.ceil(max[2]); z++) for (let x = Math.floor(min[0]); x <= Math.ceil(max[0]); x++) if (dentro([x, y, z])) osso(x, y, z, b); };
/** tubo por uma lista de pontos; raio(u) vai de u = 0 no começo a u = 1 no fim */
const tubo = (pts, raio, b) => {
  const comp = [0]; for (let i = 1; i < pts.length; i++) comp.push(comp[i - 1] + tam(sub(pts[i], pts[i - 1]))); const total = comp.at(-1);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], d = sub(pts[i], a), dd = dot(d, d) || 1, R = Math.max(raio(comp[i - 1] / total), raio(comp[i] / total), raio((comp[i] + comp[i - 1]) / 2 / total)) + 1;
    forma([0, 1, 2].map(k => Math.min(a[k], pts[i][k]) - R), [0, 1, 2].map(k => Math.max(a[k], pts[i][k]) + R), p => { const t = limita(dot(sub(p, a), d) / dd, 0, 1); return tam(sub(p, soma(a, d, t))) <= raio((comp[i - 1] + t * Math.sqrt(dd)) / total); }, b); }
};
/** curva suave por três pontos de controle (começo, meio que puxa, fim) */
const curva = (a, m, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [0, 1, 2].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * m[k] + t * t * c[k]); });
/** osso comprido: fino no meio e grosso nas juntas */
const longo = (a, b, r) => tubo([a, b], u => r * (.72 + .5 * Math.abs(2 * u - 1) ** 3));

/* ---------- a coluna ---------- */
const COLUNA = [[-27, 12, 19], [-37, 14, 9], [-44, 18.5, -4], [-43, 23, -18], [-33, 25.5, -30], [-18, 26, -37], [-2, 25, -40], [14, 22.5, -38], [28, 18.5, -31], [39, 13, -20], [46, 8, -6], [48, 5, 10], [43, 3.2, 26], [31, 2.6, 38], [15, 2.2, 45], [-2, 2, 47], [-19, 2, 45], [-33, 2, 38], [-42, 2.6, 28]];
const trilha = []; for (let i = 0; i < COLUNA.length - 1; i++) { const [p0, p1, p2, p3] = [COLUNA[Math.max(0, i - 1)], COLUNA[i], COLUNA[i + 1], COLUNA[Math.min(COLUNA.length - 1, i + 2)]]; for (let k = 0; k < 40; k++) { const t = k / 40; trilha.push([0, 1, 2].map(c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3))); } } trilha.push(COLUNA.at(-1));
const dist = [0]; for (let i = 1; i < trilha.length; i++) dist.push(dist[i - 1] + tam(sub(trilha[i], trilha[i - 1]))); const FIM = dist.at(-1);
/** ponto da coluna a "d" blocos do crânio, com o sentido da cauda (t), o lado de dentro do círculo (i) e o lado de cima (c) */
const naColuna = d => { let i = dist.findIndex(v => v >= d); if (i < 1) i = d <= 0 ? 1 : trilha.length - 1; const p = soma(trilha[i - 1], sub(trilha[i], trilha[i - 1]), limita((d - dist[i - 1]) / (dist[i] - dist[i - 1]), 0, 1)), t = uni(sub(trilha[Math.min(trilha.length - 1, i + 6)], trilha[Math.max(0, i - 7)])); let l = uni([t[2], 0, -t[0]]); if (dot(l, p) > 0) l = l.map(v => -v); let c = vet(t, l); if (c[1] < 0) c = c.map(v => -v); return { p, t, i: l, c: uni(c) }; };
const ate = n => dist[n * 40], OMBRO = ate(4) + 3, QUADRIL = ate(8), DORSO = [ate(4) - 3, ate(8) + 2];
/* tamanho da vértebra e do espinho de cima, por distância do crânio */
const grossura = d => d < DORSO[0] ? mix(2.3, 3.3, d / DORSO[0]) : d < DORSO[1] ? 3.4 : mix(3.2, 1, ((d - DORSO[1]) / (FIM - DORSO[1])) ** .75), espinho = d => d < DORSO[0] ? mix(3, 8, (d / DORSO[0]) ** 1.5) : d < DORSO[1] ? 9 + 1.5 * Math.sin((d - DORSO[0]) / (DORSO[1] - DORSO[0]) * Math.PI) : 8 * (1 - (d - DORSO[1]) / (FIM - DORSO[1])) ** 1.6;
const vertebras = []; for (let d = 1.5; d < FIM - 1; d += 1.15 + grossura(d) * 1.42) vertebras.push(d);
const vertebra = d => {
  const { p, t, i, c } = naColuna(d), r = grossura(d), meio = r * .62;
  /* corpo da vértebra: um carretel, com o disco fino entre ela e a próxima */
  forma(p.map(v => v - r - 3), p.map(v => v + r + 3), q => { const v = sub(q, p), a = dot(v, t), l = Math.hypot(dot(v, i), dot(v, c)); return (Math.abs(a) <= meio && l <= r * (.86 + .2 * (a / meio) ** 2)) || (Math.abs(a) <= r + 1.2 && l <= Math.max(.8, r * .5)); });
  if (d < DORSO[1] || r > 2.5) for (const k of [1, -1]) tubo([soma(p, i, k * r * .7), soma(soma(soma(p, i, k * r * 1.75), t, r * .4), c, r * .25)], u => mix(r * .42, .6, u));
};
const lamina = d => { const { p, t, c } = naColuna(d), r = grossura(d), h = espinho(d); if (h < 1.2) return; const base = soma(p, c, r * .6), ponta = soma(soma(p, c, r + h), t, h * .55), larg = Math.min(1.9, r * .55); forma(base.map((v, k) => Math.min(v, ponta[k]) - 3), base.map((v, k) => Math.max(v, ponta[k]) + 3), q => { const e = sub(ponta, base), u = limita(dot(sub(q, base), e) / dot(e, e), 0, 1), v = sub(q, soma(base, e, u)), a = dot(v, t), l = Math.abs(dot(v, vet(t, c))); return Math.abs(a) <= larg * (1.15 - .85 * u) && l <= mix(1.05, .55, u) && Math.abs(dot(v, c)) <= 1.6; }); };
const parte = (a, b) => vertebras.filter(d => d >= a && d < b);

S = step('Coluna das costas', 'Comece pelo tronco, no fundo da clareira. Cada vértebra é um carretel de uns 7 blocos de altura, com um disco mais fino entre ela e a próxima. A coluna fica no alto, a uns 26 blocos do chão no ombro, e desce até uns 19 no quadril. Suba torres de terra para apoiar as primeiras e tire depois. Em toda a ossada, use bloco de osso, com calcita nas partes de cima, manchas de diorito e musgo onde encosta no chão. As partes grossas podem ser ocas.');
parte(...DORSO).forEach(vertebra);

S = step('Costelas', 'De cada vértebra saem duas costelas, uma para cada lado. Elas abrem para fora, descem em curva e voltam para dentro perto do chão, sem se encostar. As do meio são as mais largas. Têm 3 blocos de grossura em cima e 2 embaixo. No meio, deite no chão o osso do peito, embaixo das primeiras costelas.');
const naCaixa = parte(DORSO[0] + 6, DORSO[1] - 9); naCaixa.forEach((d, n) => { const { p, t, i } = naColuna(d), k = n / (naCaixa.length - 1), larg = 8.5 + 5 * Math.sin(Math.PI * (.18 + .72 * k)), base = 1.2 + 5.5 * Math.max(0, k - .55) / .45, alto = (p[1] - base) / 2, volta = mix(2.72, 2.35, k); for (const lado of [1, -1]) { const pts = []; for (let a = .12; a <= volta; a += .13) pts.push(soma(soma([p[0], p[1] - alto * (1 - Math.cos(a)), p[2]], i, lado * larg * Math.sin(a) ** .85), t, 5.5 * Math.sin(a * .55) ** 2)); tubo(pts, u => mix(1.55, .95, u)); } });
/* o osso do peito junta as pontas das primeiras costelas */
{ const pts = [OMBRO - 1, OMBRO + 6, OMBRO + 13, OMBRO + 20].map((d, n) => { const { p } = naColuna(d); return [p[0], [2.2, 1.1, .8, .5][n], p[2]]; }); tubo(pts, u => mix(1.9, 1.1, u)); }

S = step('Espinhos das costas', 'Em cima de cada vértebra do tronco, levante uma lâmina de osso inclinada para trás, com uns 10 blocos no meio das costas. Ela tem 2 ou 3 blocos de grossura na base e termina em 1.');
parte(...DORSO).forEach(lamina);

S = step('Pescoço', 'Do ombro, o pescoço faz a curva pela esquerda e desce até a frente. As vértebras são iguais às das costas, só que um pouco menores a cada passo, e os espinhos também diminuem.');
parte(0, DORSO[0]).forEach(d => { vertebra(d); lamina(d); });

/* ---------- crânio, em medidas próprias: f para a frente do focinho, l para o lado, c para cima ---------- */
/* K aumenta ou diminui a cabeça inteira */
const K = 1.4, NARIZ = uni([.87, .1, .48]), LADO = uni(vet(NARIZ, [0, 1, 0])), CIMA = vet(LADO, NARIZ), ORIGEM = [-28, 4, 17], cr = (f, l, c) => soma(soma(soma(ORIGEM, NARIZ, f * K), LADO, l * K), CIMA, c * K);
const noCranio = p => { const v = sub(p, ORIGEM); return [dot(v, NARIZ) / K, dot(v, LADO) / K, dot(v, CIMA) / K]; }, oval = ([f, l, c], F, L, C, a, b, d) => ((f - F) / a) ** 2 + ((l - L) / b) ** 2 + ((c - C) / d) ** 2;
const meiaLarg = f => f < 8 ? 5.6 : mix(5.6, 2.1, limita((f - 8) / 18, 0, 1) ** .75), topoCr = f => mix(10.8, 5.9, limita((f - 5) / 15, 0, 1) ** .75) + .9 * Math.exp(-(((f - 22.5) / 2.2) ** 2)), CEU = 3;
S = step('Crânio', 'O crânio tem uns 37 blocos de comprimento e 17 de largura e aponta para a direita, com a boca aberta. Faça a caixa de trás arredondada e o focinho afinando. Deixe os furos dos olhos, das narinas e o da lateral, e ponha concreto preto no fundo dos olhos.');
forma([-48, 0, -4], [18, 36, 52], q => {
  const p = noCranio(q), [f, l, c] = p, a = Math.abs(l);
  const caixa = oval(p, 3, 0, 6.8, 7.2, 6, 4.9) <= 1, focinho = f >= 3 && f <= 26 && a <= meiaLarg(f) && c >= CEU && c <= topoCr(f) - .13 * a * a && f <= 26.4 - .3 * a * a - .16 * (c - 4.4) ** 2, bochecha = f >= -1 && f <= 9 && a >= 4 && a <= 6.6 && c >= 2 && c <= 5;
  if (!caixa && !focinho && !bochecha) return false;
  if (oval([f, a, c], 8.2, 6, 7, 3, 2.9, 2.2) <= 1 || oval([f, a, c], 15, 4.4, 5.1, 2.9, 1.9, 1.3) <= 1 || oval([f, a, c], 23, 2.1, 5.9, 1.3, 1.1, .9) <= 1 || oval([f, a, c], 1.2, 6.8, 5.6, 2, 1.6, 2.2) <= 1) return false;
  return !(f > 4 && f < 22 && a < meiaLarg(f) - 2.2 && c < topoCr(f) - 3); /* por dentro é vazio */
});
for (const k of [1, -1]) {
  tubo([cr(1.5, k * 5, 10.2), cr(6, k * 5.9, 10.6), cr(12.5, k * 4.6, 9.3)], u => mix(2.2, 1.2, u)); /* sobrancelha */
  forma([-48, 0, -4], [18, 36, 52], q => { const [f, l, c] = noCranio(q); return oval([f, l, c], 8.2, k * 3.4, 7, 2.6, .8, 1.9) <= 1; }, 'black_concrete');
}
tubo([cr(20.5, 0, 7), cr(18.8, 0, 11.5)], u => mix(2, .5, u)); tubo([cr(15.5, 0, 8), cr(14.2, 0, 11.6)], u => mix(1.7, .5, u));

S = step('Mandíbula e dentes', 'A mandíbula são dois ossos que se juntam na ponta e encostam no chão. Ponha os dentes dos dois lados, um a cada 2 ou 3 blocos: os de cima descem e os de baixo sobem. As presas da frente são as maiores.');
for (const k of [1, -1]) {
  const no = (f, l, y) => chao(cr(f, l, 0), y), jaw = [cr(-1.5, k * 5.8, 3.6), no(2.5, k * 5.8, 3.2), no(12, k * 4.5, 2), no(23.5, k * 1.4, 1.8)]; tubo(jaw, u => 2.2 - .5 * u); tubo([no(1, k * 5.8, 6), no(8, k * 5.1, 3.6)], () => 1.5);
  for (let f = 9.5; f < 25.4; f += 2.7) { const g = f > 19 && f < 22 ? 4.6 : f > 22 ? 3.2 : 2.3; tubo([cr(f, k * (meiaLarg(f) - .45), CEU + .3), cr(f - .5, k * (meiaLarg(f) - .35), CEU - g)], u => mix(1.15, .5, u), 'dente'); }
  for (let f = 11; f < 23.5; f += 2.7) { const l = mix(4.5, 1.5, (f - 11) / 12), g = f > 19 ? 7 : 4.6; tubo([no(f, k * l, 2.6), no(f - .3, k * (l + .15), 2.4 + g)], u => mix(1.1, .5, u), 'dente'); }
}
tubo([chao(cr(22.5, -1.8, 0), 1.6), chao(cr(24.3, 0, 0), 1.6), chao(cr(22.5, 1.8, 0), 1.6)], () => 1.9);

S = step('Chifres', 'Dois chifres grandes saem de trás da cabeça, sobem e se curvam para trás. Têm 6 blocos de grossura na base e terminam em 1. Embaixo deles vai um par menor, na altura da bochecha.');
for (const k of [1, -1]) { tubo(curva(cr(-.5, k * 3.8, 9.6), cr(-9, k * 6.5, 12), cr(-14, k * 9.5, 21), 16), u => mix(2.9, .5, u ** .9)); tubo(curva(cr(-1, k * 5.6, 5.5), cr(-6, k * 9, 5), cr(-9, k * 10, 9), 10), u => mix(1.9, .5, u)); }

S = step('Cauda', 'Do quadril, a cauda desce pela direita até o chão e fecha o círculo pela frente, passando diante do crânio. As vértebras começam com 6 blocos de altura e terminam com 2. A ponta tem uma lâmina em forma de lança.');
parte(DORSO[1], FIM).forEach(d => { vertebra(d); lamina(d); });
{ const { p, t, i } = naColuna(FIM - .5); for (const k of [0, 1, -1]) tubo([soma(p, t, -1), soma(soma(soma(p, t, k ? 3 : 9), i, k * 4), [0, 1, 0], 1)], u => mix(1.5, .5, u)); }

/* ---------- patas ---------- */
const garras = (p, frente, lado, n, comp) => { tubo([soma(p, frente, -1.5), soma(p, frente, 2)], () => 2); for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * 1.5, dir = uni(soma(frente.map(v => v * Math.cos(a)), lado, Math.sin(a))), m = soma(soma(p, dir, comp * .55), [0, 1, 0], 1.6), f = soma(p, dir, comp); m[1] = 2.6; f[1] = .2; tubo([p, m, f], u => mix(1.35, .55, u)); } };
const lugar = (q, d, l, y) => chao(soma(soma(q.p, q.t, d), q.i, l), y);
S = step('Patas da frente', 'Cada pata sai do ombro. A omoplata é uma placa encostada nas primeiras costelas. O braço desce para trás até o cotovelo, e o antebraço, com dois ossos lado a lado, volta para a frente até o chão. Termine com quatro garras abertas.');
for (const k of [1, -1]) { const q = naColuna(OMBRO + 2), om = lugar(q, -1, k * 11, 15.5), co = lugar(q, 7, k * 16, 7.5), pu = lugar(q, -5, k * 23, 2); tubo([lugar(q, 6, k * 4.5, q.p[1] + 1), lugar(q, 2, k * 9.5, 21), om], u => mix(1.6, 2.6, u)); longo(om, co, 2.5); for (const e of [.95, -.95]) longo(soma(co, q.t, e * 1.4), soma(pu, q.t, e), 1.35); const fr = uni(sub(chao(pu, 0), chao(co, 0))); garras(pu, fr, vet(fr, [0, 1, 0]), 4, 9); }
S = step('Patas de trás', 'O quadril é um osso largo dos dois lados da coluna. A coxa, a mais grossa de todas, sobe para a frente até o joelho. A canela dobra para trás e desce até o calcanhar, e o pé comprido volta para a frente, com quatro garras.');
for (const k of [1, -1]) { const q = naColuna(QUADRIL - 1), qu = lugar(q, 1, k * 6.5, 14.5), jo = lugar(q, -11, k * 15, 13), ca = lugar(q, 1, k * 19, 4.5), pe = lugar(q, -7, k * 22, 1.8); tubo([lugar(q, -6, k * 3, 19.5), lugar(q, 0, k * 5.5, 17), lugar(q, 8, k * 4, 12)], u => 2 + .9 * Math.sin(u * Math.PI)); longo(qu, jo, 2.9); longo(jo, ca, 2); longo(soma(jo, [0, -1.5, 0]), soma(ca, q.i, k * 1.8), 1.1); longo(ca, pe, 1.7); const fr = uni(sub(chao(pe, 0), chao(ca, 0))); garras(pe, fr, vet(fr, [0, 1, 0]), 4, 8.5); }

/* ---------- asas: uma só forma, espelhada dos dois lados da coluna ---------- */
/* cada ponto é [x, y, distância até a coluna]. MEIO é a linha do espelho: mude um ponto e as duas asas mudam juntas */
const MEIO = -36, ASA = { ombro: [-22, 25, 4], cotovelo: [-31, 36, 16], punho: [-24, 45, 30], dedos: [[[8, 58, 34], [48, 34, 38]], [[6, 48, 44], [40, 13, 50]], [[-2, 41, 50], [24, .6, 57]], [[-15, 33, 47], [2, .4, 52]]] };
const asa = k => {
  const L = ([x, y, l]) => [x, y, MEIO + k * l], om = L(ASA.ombro), co = L(ASA.cotovelo), pu = L(ASA.punho);
  longo(om, co, 2.3); longo(co, pu, 1.7); longo(soma(co, [0, 1.6, 0]), soma(pu, [0, 1.2, 0]), 1.05); tubo([pu, soma(pu, [0, 5, 0])], u => mix(1.3, .5, u));
  for (const [m, f] of ASA.dedos) tubo(curva(pu, L(m), L(f), 24), u => mix(1.45, .6, u) + (Math.abs(u - .42) < .025 || Math.abs(u - .72) < .02 ? .45 : 0));
};
S = step('Asa de trás', 'A asa sai do ombro, bem ao lado da coluna. O braço sobe para trás até o cotovelo, e o antebraço vai até o punho, a uns 45 blocos do chão. Do punho saem quatro dedos compridos e curvos, abertos em leque para o lado da cauda. Os dois de baixo chegam ao chão.');
asa(-1);
S = step('Asa da frente', 'Igual à outra, espelhada para o lado de dentro do círculo. Conte a mesma distância até a coluna, com as mesmas alturas: cada dedo tem o seu par do outro lado.');
asa(1);

S = step('Pele rasgada das asas', 'Entre os dedos, perto do punho, sobrou um pouco da pele. Use vidro cinza-claro, com 1 bloco de grossura, cheio de furos e com a borda irregular. Os furos também são iguais nas duas asas.');
const dedos = ASA.dedos.map(([m, f]) => curva(ASA.punho, m, f, 24));
for (let n = 0; n < dedos.length - 1; n++) for (let i = 0; i <= 96; i++) { const u = i / 96 * .8, no = d => { const j = Math.min(23, Math.floor(u * 24)); return soma(d[j], sub(d[j + 1], d[j]), u * 24 - j); }, a = no(dedos[n]), b = no(dedos[n + 1]), m = Math.ceil(tam(sub(a, b)) * 1.6) + 1; for (let q = 0; q <= m; q++) { const w = q / m, p = soma(a, sub(b, a), w).map(Math.round), beira = .68 * (1 - .55 * Math.sin(w * Math.PI)) + .22 * (ruido(p[0] / 4, p[1] / 4, p[2] / 4 + n * 9) - .5); if (u < beira && ruido(p[0] / 3.2 + 9, p[1] / 3.2, p[2] / 3.2) < .72) for (const k of [-1, 1]) osso(p[0], p[1], MEIO + k * p[2], 'light_gray_stained_glass'); } }

/* ---------- materiais: osso claro em cima, gasto embaixo e musgo onde encosta no chão ---------- */
const tem = (x, y, z) => { const b = mapa.get(chave(x, y, z)); return b && !b.b.includes('glass'); }, VIZ = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const material = ({ x, y, z, b }) => { if (b === 'dente') return 'smooth_quartz'; if (b !== 'osso') return b; const n = ruido(x / 5, y / 5, z / 5), g = h3(x, y, z); if (y <= 1 && ruido(x / 6 + 70, 3, z / 6) > .62 && g < .75) return 'moss_block'; if (n > .74 && g < .6) return 'diorite'; if (!tem(x, y + 1, z) && n < .5) return 'calcite'; return 'bone_block'; };
const final = [...mapa.values()].filter(b => b.b !== 'osso' || VIZ.some(([i, j, k]) => !tem(b.x + i, b.y + j, b.z + k))).map(b => ({ ...b, b: material(b) })).sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);

/* ---------- grava ---------- */
const pal = [...new Set(final.map(b => b.b))], b = final.flatMap(q => [q.x, q.y, q.z, pal.indexOf(q.b), q.s]);
writeFileSync(new URL('../src/gallery/ossada-de-dragao.json', import.meta.url), JSON.stringify({ ordem: 23, id: 'ossada-de-dragao', title: 'Ossada de dragão', summary: 'Esqueleto gigante de um dragão enrolado numa clareira, com costelas abertas, espinhos nas costas, chifres e as duas asas abertas em leque. Dá para andar por dentro das costelas.', source: { url: 'https://www.instagram.com/reel/DhlI8u5IMid/', author: 'Bam' }, doubts: ['O vídeo mostra várias ossadas diferentes. Esta é uma versão nossa, inspirada nelas: a pose e as medidas não são iguais.'], steps, pal, b }));
const lim = ['x', 'y', 'z'].map(k => [final.reduce((m, q) => Math.min(m, q[k]), 1e9), final.reduce((m, q) => Math.max(m, q[k]), -1e9)]), conta = {}; final.forEach(q => { conta[q.b] = (conta[q.b] ?? 0) + 1; });
/* pedaços soltos: tudo deve estar ligado, contando as quinas */
const falta = new Set(mapa.keys()), grupos = []; for (const k of mapa.keys()) { if (!falta.delete(k)) continue; const f = [k]; let n = 0, y = 1e9; while (f.length) { const [x, Y, z] = f.pop().split(',').map(Number); n++; y = Math.min(y, Y); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const c = chave(x + i, Y + j, z + l); if (falta.delete(c)) f.push(c); } } grupos.push([n, y, k]); }
/* as asas têm de ser espelho uma da outra; só não conta o lugar onde o corpo já estava */
{ const nAsa = n => steps.findIndex(q => q.title === n), [ta, fr, pl] = ['Asa de trás', 'Asa da frente', 'Pele rasgada das asas'].map(nAsa), torta = [...mapa.values()].filter(q => [ta, fr, pl].includes(q.s) && !mapa.has(chave(q.x, q.y, 2 * MEIO - q.z))); if (torta.length) throw new Error(`Asas diferentes em ${torta.length} blocos`); }
console.log('ossada-de-dragao', final.length, 'blocos | limites', JSON.stringify(lim), '| pedaços [blocos, altura, onde]', JSON.stringify(grupos)); console.log(conta); console.log(steps.map((s, i) => `${s.title}: ${final.filter(q => q.s === i).length}`).join(' | '));

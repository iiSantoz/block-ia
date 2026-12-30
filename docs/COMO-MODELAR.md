# Como modelar uma construção a partir de um vídeo

Uma construção = um script em `scripts/<id>.mjs`, que gera `src/gallery/<id>.json`. A galeria acha o arquivo sozinha: não é preciso mexer em mais nada. Trabalhe em um vídeo por vez e envie cada um quando estiver pronto.

## 1. Ver o vídeo
Abra no navegador, espere o anúncio acabar (confira se a duração bate com a do vídeo) e rode isto na página. Ele cobre a tela com quadros do vídeo, prontos para capturar:

```js
window.vv = document.querySelector('video'); vv.muted = true; vv.pause();
window.ov = document.createElement('canvas'); ov.width = 940; ov.height = 599;
ov.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(ov);
window.seek = t => new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; setTimeout(r, 120); } }; vv.addEventListener('seeked', f, { once: true }); setTimeout(f, 5000); vv.currentTime = t; });
window.sheet = async (ts, cols) => { const g = ov.getContext('2d'), w = 940 / cols, h = w * 9 / 16; g.fillStyle = '#000'; g.fillRect(0, 0, 940, 599); for (let i = 0; i < ts.length; i++) { await seek(ts[i]); const x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(vv, x, y, w, h); g.fillStyle = '#ff0'; g.font = '12px sans-serif'; g.fillText(ts[i], x + 3, y + 12); } };
window.run = (inicio, passo) => sheet(Array.from({ length: 9 }, (_, i) => inicio + i * passo), 3);
```

Use a janela em 957 × 599. Primeiro `run` com passo de 60 s para entender o todo, depois 6 a 10 s, e por fim `sheet([t], 1)` nos quadros bons para contar blocos. Medidas escritas na tela valem mais que contagem.

## 2. Escrever o modelo
- Eixos: x para a direita, y para cima, z para a frente. y = 0 é o chão. Limite de 144 para cada lado e 200 mil blocos. Acima de 40 mil, use a pasta `grandes` (veja no fim).
- `facing` da escada é o lado para onde ela sobe. Alçapão aberto e botão ficam no lado oposto ao `facing`.
- Porta: ponha só a metade de baixo. Cama: só o pé, com `facing` para o travesseiro.
- O último comando vence. `air` abre vãos.
- `ground: 'agua'` põe água em volta.
- Textos em português, com palavras próprias e medidas. Nunca copie a narração.
- Sempre preencha `source` com o link e o nome do canal.
- Bloco que falta: acrescente em `src/core/blocks.ts`, a forma em `src/render/shapes.ts` e a textura própria em `src/render/textures.ts`. Não coloque arquivo da Mojang no repositório.

Modelo de partida: `scripts/navio.mjs`.

### Ajudantes de `scripts/modelo.mjs`
- `telhados`: telhados de duas águas que se cruzam (vale o mais alto) e a altura para fechar as empenas.
- `lajes`: telhado só de lajes, a partir de uma função de altura em meios blocos.
- `beiralTorre` e `pontaTorre`: telhado pontudo de torre 3 x 3.
- `mistura`: parede com materiais misturados, sempre igual para a mesma posição.

### Cuidados ao ver o vídeo
- Antes de capturar, confira que a página não está em anúncio (`.ad-showing`) e que a duração é a do vídeo. Anúncios também entram no meio.
- O contorno marcado no chão tem blocos alternados: conte os blocos dele e calcule a posição dos pilares por perspectiva. É mais confiável do que estimar a olho.

## 3. Conferir e enviar
1. `node scripts/<id>.mjs`, `npm test` e `npm run build`.
2. Compare com o vídeo dos mesmos ângulos e por dentro. Na versão local, pelo console: `(await import('/src/render/inspect.ts')).ver('id', 2, [[20,10,25],[4,4,3]], [[4,14,12],[4,2,3], b => b.y < 5])` (olho, alvo e filtro).
3. Marque o vídeo em `docs/FILA.md`, dizendo o que foi deduzido.
4. Commit e push: o site atualiza sozinho.

## Farms
- No `.json`, `farm: true` põe a construção na aba Farms e `ground: 'pedra'` troca a grama por pedra. Coluna com bloco abaixo de y = 0 vira buraco aberto no chão.
- `natural=true` marca o que já existe no terreno e `water[level=1..8]` é água que escorre: os dois aparecem no 3D, mas ficam fora dos materiais.
- `facing` de redstone é igual ao do jogo: pistão, ejetor e liberador apontam para lá, o observador olha para lá, repetidor e comparador recebem o sinal de lá.
- Farm no subsolo com casa em cima: ponha a grama (`grass_block[natural=true]`) em uma etapa só. Nas etapas seguintes o site mostra apenas o que está da grama para cima, e nas anteriores mira a sala da máquina.
- Telhados que se cruzam: `shape=inner_left`, `inner_right`, `outer_left` e `outer_right` desenham as escadas de canto.
- Compare a contagem com a lista de materiais do vídeo, como no fim de `scripts/farm-arvores.mjs`. Para achar a posição exata de um bloco, calcule a câmera do quadro a partir de 6 ou mais cantos conhecidos e converta o pixel em coordenada.

## Construções grandes (mais de 40 mil blocos)
- O script grava dois arquivos em `src/gallery/grandes/`: `<id>.json`, com os blocos, e `<id>.ficha.json`, com título, resumo, `blocos` e `etapas`. A página inicial lê só a ficha; os blocos baixam quando alguém abre a construção.
- O cartão usa fotos prontas: `public/fotos/<id>-dia.webp` e `<id>-noite.webp`, de 560 × 380. Tire com o `Viewer` na versão local: `from(olho, alvo)` e depois `image()`.
- Guarde só os blocos que encostam no ar de fora. O 3D também não desenha o lado de dentro das partes fechadas.
- Exemplo: `scripts/colisao-de-terras.mjs`. Para mudar o tamanho das Terras, mexa em `R` e no centro de cada `planeta`; para mudar as cores, em `COR`. O mapa-múndi fica em `scripts/mapa-terra.mjs`, uma letra por grau.
- Compartilhar uma construção grande manda o endereço dela na galeria, porque os blocos não cabem num link.

## Ler a narração do vídeo

A narração quase sempre diz as medidas. No YouTube, espere a página carregar inteira, abra "...mais" na descrição e clique em "Mostrar transcrição". Os trechos ficam em `ytd-transcript-segment-renderer` ou `transcript-segment-view-model`: leia o `innerText` de todos de uma vez. Se o botão não aparecer, espere mais alguns segundos e tente de novo.

## Vista 3D do site villager.gg

Farms do Shulkercraft costumam ter página em villager.gg, com o link na descrição do vídeo. O botão "Layer by layer" mostra a construção camada por camada, sem baixar nada. Pare o giro, incline com as setas até olhar de cima, gire até alinhar e mude a camada pelo controle. O mundo mostrado está em uso: troncos e folhas de árvore não fazem parte da máquina. Confira a contagem com a lista de peças do vídeo.

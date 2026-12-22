# Retomar o Block IA em outra conversa

**Pedido em andamento:** modelar cada vídeo da playlist, um por vez, na ordem, e publicar cada um assim que ficar pronto, até o limite de uso acabar. Fila: `docs/FILA.md`. Método: `docs/COMO-MODELAR.md`.

## Onde está tudo
- Código: https://github.com/iiSantoz/block-ia (antes se chamava Blocaí). Site: https://block-ia.vercel.app. Enviar para `main` atualiza o site.
- Versão local: `npm run dev`, com as texturas do Minecraft instalado (`vite.config.ts` acha o `.jar`).

## Decisões da pessoa dona do projeto
- Responder em português do Brasil, simples e direto.
- Colar link de vídeo com IA fica **só na versão local**. Os termos do Gemini exigem 18 anos e proíbem sites que menores podem acessar.
- Texturas originais só na versão local, nunca no repositório nem no site.
- A divulgação fica para depois: não puxar o assunto.
- Commits com o e-mail `noreply` do GitHub, já configurado no repositório local. Num clone novo, configurar antes do primeiro commit.
- As chaves internas `blocai:` do navegador ficam como estão, para ninguém perder construções salvas.

## Passo a passo de cada vídeo
1. Abrir o vídeo e esperar ou pular o anúncio (a duração precisa bater com a da fila).
2. Folhas de quadros: visão geral, depois quadros grandes para contar blocos.
3. `scripts/<id>.mjs` com `novoModelo`, próximo número em `ordem` (o próximo é 8).
4. `node scripts/<id>.mjs`, `npm test` e conferir com `src/render/inspect.ts` na versão local.
5. `node scripts/pronta.mjs <id do vídeo> pronta "o que foi deduzido"` e `bash scripts/publicar.sh "mensagem"`.

A nº 4 (vila inteira, 52 min) fica por último. As nº 19, 20 e 30 talvez não sejam tutoriais de uma construção: conferir e pular se for o caso.

## Nº 6 pela metade: casa do fazendeiro (ItsMarloe), vídeo rKsHSub5Z7s
É um moinho de vento. O vídeo já foi visto inteiro; falta escrever o script. Medidas lidas (≈ = estimado):
- Contorno no chão 11 × 11. Base 7 × 7 sem os cantos (x e z de 0 a 6).
- 8 pilares de tronco de abeto descascado, 2 por lado: (1,0) (5,0) (1,6) (5,6) (0,1) (0,5) (6,1) (6,5), y 1 a 4, com laje de abeto em cima. Entre cada par, viga de escadas de abeto em y 4.
- Paredes de tijolos de pedra e pedregulho entre os pilares e nas diagonais (1,1) (5,1) (1,5) (5,5). Porta de abeto no meio da frente (z 6) e janela de 1 vidro no meio dos outros lados.
- 4 troncos altos no quadrado interno, em (1,1) (5,1) (1,5) (5,5), de y 1 até ≈ 16. São os cantos da torre de 5 × 5.
- Nos cantos da base, por fora: muro de tijolos com cerca, coberto por lajes e escadas de carvalho.
- Varanda em y ≈ 5, com alçapões de acácia em pé como parapeito em cada lado, e muros de tijolos nos cantos segurando telhadinhos de laje de carvalho em y ≈ 8.
- Torre de y ≈ 9 a 16: concreto branco entre os troncos, janela de 1 × 3 com cerca e portão na frente e vidro nos lados.
- Telhado da torre em cúpula baixa: anéis de laje, alçapão e tábua de abeto e carvalho, passando 1 a 2 blocos.
- Eixo: tronco de carvalho saindo 3 blocos na frente (z+), y ≈ 14, com botão na ponta.
- Pás, em blocos a partir do eixo (u = direita, v = cima). Braço de cima à esquerda, lã branca na frente: u −1 v 1–2; u −2 v 3–4; u −3 v 5; u −4 v 6–7. Outra camada igual atrás, 1 para a esquerda, até v 5. Cercas de abeto: u 0 v 1–3; u −1 v 3–5; u −2 v 5–6; u −3 v 6–7. Os outros 3 braços são o mesmo desenho girado 90°, 180° e 270°.
- Interior: piso de tijolos, cama cinza, composteiras com baús, escada de mão até a torre, rebolo na torre, piso de abeto.

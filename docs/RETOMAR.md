# Retomar o Block IA em outra conversa

**Pedido em andamento:** modelar cada vídeo da playlist, um por vez, na ordem, e publicar cada um assim que ficar pronto, até o limite de uso acabar. Fila: `docs/FILA.md`. Método: `docs/COMO-MODELAR.md`.

## Onde está tudo
- Código: https://github.com/iiSantoz/block-ia (antes se chamava Blocaí). Site: https://block-ia.vercel.app. Enviar para `main` atualiza o site.
- Versão local: `npm run dev`, com as texturas do Minecraft instalado (`vite.config.ts` acha o `.jar`).

- Pasta no computador: `C:\dev\block-ia`.
- A playlist do ItsMarloe (14 casas) está toda modelada. A seguir vem a primeira playlist, na ordem de `docs/FILA.md`, a partir da nº 7.

## Decisões da pessoa dona do projeto
- Responder em português do Brasil, simples e direto.
- Colar link de vídeo com IA fica **só na versão local**. Os termos do Gemini exigem 18 anos e proíbem sites que menores podem acessar.
- Texturas originais só na versão local, nunca no repositório nem no site.
- Farms sempre completas: a máquina e a decoração (casa e área externa). Se faltar uma parte no vídeo, procurar a parte 2 no canal do autor.
- A divulgação fica para depois: não puxar o assunto.
- Commits com o e-mail `noreply` do GitHub, já configurado no repositório local. Num clone novo, configurar antes do primeiro commit.
- O limite de blocos subiu de 30 mil para 200 mil em 29/12/2026, a pedido, para a Colisão de Terras.
- As chaves internas `blocai:` do navegador ficam como estão, para ninguém perder construções salvas.

## Passo a passo de cada vídeo
1. Abrir o vídeo e esperar ou pular o anúncio (a duração precisa bater com a da fila).
2. Folhas de quadros: visão geral, depois quadros grandes para contar blocos.
3. `scripts/<id>.mjs` com `novoModelo`, próximo número em `ordem` (veja o maior número já usado em `src/gallery/*.json`).
4. `node scripts/<id>.mjs`, `npm test` e conferir com `src/render/inspect.ts` na versão local.
5. `node scripts/pronta.mjs <id do vídeo> pronta "o que foi deduzido"` e `bash scripts/publicar.sh "mensagem"`.

A nº 4 (vila inteira, 52 min) fica por último. As nº 19, 20 e 30 talvez não sejam tutoriais de uma construção: conferir e pular se for o caso.
- A "Vila completa" é montada por `node scripts/vila.mjs` com as casas da galeria. Mudou uma casa usada nela, rode de novo.

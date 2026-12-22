# Block IA: plano de implementação

> **For agentic workers:** execução direta com superpowers:executing-plans.

**Goal:** colar um link do YouTube e receber a construção em 3D, camadas, tutorial e materiais.

**Architecture:** site estático. O navegador chama a API Interactions do Gemini (SSE) com a chave do visitante. A IA devolve etapas com comandos (`fill`, `walls`, `set`, `gable`); `core` valida e gera blocos; `render` desenha; `ui` monta as telas.

**Tech Stack:** Vite, React, TypeScript, three, vitest. Vercel.

**Spec:** docs/superpowers/specs/2026-12-21-link-para-construcao-design.md

## Global Constraints
- Nenhuma textura da Mojang no repositório; originais só do .jar da pessoa, no navegador.
- Chave só em localStorage e enviada só a generativelanguage.googleapis.com.
- Textos em português, com aviso de resultado aproximado e de produto não oficial.
- Celular a partir de 360 px, alvos de 44 px, foco visível, movimento reduzido.

## Review Focus
1. Link de Shorts, playlist, `youtu.be` ou texto compartilhado do app: extrair o vídeo certo. (youtube.test)
2. Resposta da IA cortada no meio: aproveitar as etapas completas. (gemini.test)
3. Bloco inexistente ou coordenada enorme vinda da IA: trocar ou recusar com aviso, sem travar. (commands.test)
4. Link compartilhado adulterado: recusar sem executar nada. (share.test)
5. Chave inválida, limite atingido ou vídeo privado: dizer o que fazer. (gemini.test)

## Tasks
1. **core/blocks, core/commands** — `parseBlock(s): BlockState`, `formatBlock(b): string`, `shapeOf(id)`, `nameOf(id)`, `runSteps(steps: RawStep[]): {blocks: Block[]; warnings: string[]}`, `countBlocks(blocks): [id, n][]`.
2. **core/youtube, core/gemini** — `parseYouTube(text): {id, url} | null`; `parseReply(text): Reply | null` (aceita JSON parcial); `explainError(status, body): string`; `generate(opts): Promise<Project>`.
3. **core/share, core/store, core/jar** — `encodeProject(p): Promise<string>`, `decodeProject(s): Promise<Project>`, `readJar(file): Promise<Map<string, Blob>>`.
4. **render** — `Viewer` com `show(blocks, opts)`, `pick(x, y)`, `look(view)`, `setNight(b)`; texturas próprias por nome.
5. **gallery** — exportar as duas casas para JSON com ids do jogo.
6. **ui** — Início, Criação, Projeto (Ver, Camadas, Passos, Materiais, Editar), Ajustes.
7. **publicação** — manifesto com share_target, service worker, cabeçalhos, README, GitHub e Vercel.

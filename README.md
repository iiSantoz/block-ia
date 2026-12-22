# Blocaí

**Abrir o site: [blocai-delta.vercel.app](https://blocai-delta.vercel.app)**

Cole o link de um vídeo de construção de Minecraft e receba o projeto pronto: modelo 3D, planta de cada camada, passo a passo e lista de materiais.

## Como funciona

1. Você cola o link de um vídeo público do YouTube.
2. O Gemini assiste ao vídeo e descreve a construção em comandos simples, como `fill`, `walls` e `gable`.
3. O site confere os comandos, monta os blocos e mostra tudo em 3D no navegador.

O resultado é aproximado. Telhados complicados e cantos que não aparecem no vídeo costumam precisar de correção, e para isso existe a aba Editar.

## Usar

Você precisa de uma chave do [Google AI Studio](https://aistudio.google.com/apikey), que tem uso gratuito com limites. Ela fica salva só no seu navegador e vai direto para o Google. As construções prontas abrem sem chave.

As texturas do site são próprias. Se você tem o Minecraft Java, pode escolher o `.jar` do jogo em Ajustes para ver as originais. O arquivo é lido no navegador e não é enviado.

## Rodar no seu computador

```sh
npm install
npm run dev
npm test
```

O código da IA está em `src/core/gemini.ts`, os comandos em `src/core/commands.ts` e o desenho 3D em `src/render`.

## Créditos

A Casa do fazendeiro foi refeita a partir do [tutorial de TheMythicalSausage](https://www.youtube.com/watch?v=jQ_TvQv3uJY).

Não é um produto oficial do Minecraft. Não foi aprovado pela Mojang nem pela Microsoft.

Licença MIT.

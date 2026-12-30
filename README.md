# Block IA

**Abrir o site: [block-ia.vercel.app](https://block-ia.vercel.app)**

Construções de Minecraft em 3D, com planta de cada camada, passo a passo, lista de materiais e editor de blocos.

As texturas do site são próprias. Se você tem o Minecraft Java, pode escolher o `.jar` do jogo em Ajustes para ver as originais. O arquivo é lido no navegador e não é enviado.

## Rodar no seu computador

No Windows, com o [Node.js](https://nodejs.org) instalado, dê dois cliques em `Abrir Block IA.cmd`. A versão local usa sozinha as texturas originais do Minecraft Java instalado no computador. Para escolher outra versão do jogo, defina `MINECRAFT_JAR` com o caminho do arquivo.

Em qualquer sistema:

```sh
npm install
npm run dev
npm test
```

## Montar a partir de um vídeo (só no seu computador)

Com `npm run dev`, o início ganha um campo para colar o link de um vídeo público do YouTube. O Gemini assiste ao vídeo e descreve a construção em comandos como `fill`, `walls` e `gable`, que o Block IA transforma em blocos. O resultado é aproximado e costuma precisar de correção no editor.

Você precisa de uma chave do [Google AI Studio](https://aistudio.google.com/apikey), que exige 18 anos ou mais. Ela fica salva só no seu navegador e vai direto para o Google. Os [termos do Gemini](https://aistudio.google.com/docs/terms) não permitem oferecer isso num site que menores de 18 podem acessar, por isso essa parte fica fora do site público. Não publique uma versão com ela.

Para criar construções novas, veja [docs/COMO-MODELAR.md](docs/COMO-MODELAR.md). O código da IA está em `src/core/gemini.ts`, os comandos em `src/core/commands.ts` e o desenho 3D em `src/render`.

## Créditos

- A Casa do fazendeiro foi refeita a partir do [tutorial de TheMythicalSausage](https://www.youtube.com/watch?v=jQ_TvQv3uJY).
- O Navio medieval foi refeito a partir do [tutorial de Catlinecrafting](https://www.youtube.com/watch?v=XTG35TcueK8). O modelo está em `scripts/navio.mjs`.
- A Colisão de Terras foi inspirada em um [reel do Bam](https://www.instagram.com/reel/DhhPcJmIMIB/). O modelo está em `scripts/colisao-de-terras.mjs`, e o mapa-múndi foi feito a partir das imagens do pacote [three-globe](https://github.com/vasturiano/three-globe) (MIT), entre elas a Blue Marble da NASA.
- A Ossada de dragão foi inspirada em outro [reel do Bam](https://www.instagram.com/reel/DhlI8u5IMid/). O modelo está em `scripts/ossada-de-dragao.mjs`.

Não é um produto oficial do Minecraft. Não foi aprovado pela Mojang nem pela Microsoft.

Licença MIT.

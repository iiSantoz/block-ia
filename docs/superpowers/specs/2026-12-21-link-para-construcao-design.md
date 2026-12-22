# Link de vídeo para construção de Minecraft

## Intenção
A pessoa cola o link de um vídeo de construção e recebe um projeto pronto: 3D, camadas, tutorial e materiais. Hoje isso exige pausar o vídeo e copiar à mão.

## Objetivos
- Colar um link público do YouTube e receber um projeto sem outra etapa manual.
- Site público com visual de aplicativo, modo escuro, bom no celular e instalável.
- Corrigir erros da IA num editor de blocos.
- Compartilhar cada projeto por link.
- Galeria que abre sem chave, com a casa do fazendeiro e a casa medieval.

## Fora do escopo agora
Divulgação (adiada a pedido), contas de usuário, pagamentos, vídeos privados.

## O que seria fracasso
- Prometer cópia exata: a tela deve avisar que o resultado é aproximado.
- Gerar conta de IA para o dono do site.
- Distribuir texturas da Mojang no site ou no repositório.

## Restrições
- O Gemini lê vídeos públicos do YouTube pelo link. A chave é de cada visitante, fica só no navegador dele e vai direto ao Google.
- Texturas próprias por padrão. As originais só entram quando a pessoa escolhe o arquivo .jar do próprio jogo, lido no navegador.

## Abordagens
1. **Chave de cada visitante (escolhida):** custo zero para o dono; o visitante cria a chave uma vez.
2. Chave do dono no servidor: mais simples para o visitante, mas a conta cresce com o uso.
3. Sem IA, só importar arquivos de construção: exato, mas não atende "colar o link".

## Decisões
- Código no GitHub, site na Vercel.
- A IA descreve a construção em comandos curtos (preencher, paredes, linha, bloco), e o site valida e converte em blocos.
- Validar cedo a IA com o vídeo do fazendeiro e comparar com a casa feita à mão.

## A critério de quem constrói
Nome, tecnologia, organização do código e detalhes visuais.

# Versionamento do MultiPoke Assist

[Voltar ao README da extensão](../../README.md)

## Regras de versionamento

O [`manifest.json`](../../manifest.json) é a referência da versão distribuída. A versão declarada no [README principal](../../README.md) deve ser igual à do manifesto. Cada versão distribuída recebe uma tag `vMAJOR.MINOR.PATCH` no commit correspondente, e seu número identifica aquele pacote.

- **PATCH** para correções e ajustes visuais compatíveis.
- **MINOR** para recursos novos ou mudanças relevantes de funcionalidade que preservem a compatibilidade dos dados. Reinicie o PATCH em zero.
- **MAJOR** para mudanças incompatíveis com dados ou integrações suportados. Reinicie MINOR e PATCH em zero.

O projeto usa três números. O Chrome compara os componentes do manifesto em ordem numérica. [Versionamento semântico](https://semver.org/lang/pt-BR/) · [Versão no manifesto do Chrome](https://developer.chrome.com/docs/extensions/reference/manifest/version)

## O que mudou em cada versão

O histórico usa as tags do repositório a partir da 1.6.0. As versões anteriores são identificadas pelo `manifest.json` dos commits. A versão 1.5.23 tem dois commits porque ambos usaram o mesmo número.

### 1.6.2

A loja deixou de vender loot automaticamente. As configurações de reposição e os filtros de venda de Pokémon continuam disponíveis, inclusive ao retomar uma sessão que usava a venda de loot. [Tag v1.6.2](https://github.com/AntonioF2/multipoke-assist/tree/v1.6.2)

### 1.6.1

O código, as imagens e os testes foram organizados em pastas próprias. O manifesto e o empacotamento foram ajustados para os novos caminhos. Para atualizar a instalação local, substitua a pasta completa da extensão. [Tag v1.6.1](https://github.com/AntonioF2/multipoke-assist/tree/v1.6.1)

### 1.6.0

- O **Grind** passou a consultar os grupos fechados do menu Caçada e a priorizar a favorita acessível de maior nível, respeitando as restrições da equipe.
- A **Pokédex** passou a usar uma regra por treinador. **Shiny chance**, **Catch rate** ou **Loot** podem ser aplicados a todas as espécies registradas com Pontos Dex livres. [Tag v1.6.0](https://github.com/AntonioF2/multipoke-assist/tree/v1.6.0)

### Versões 1.5

| Versão | O que mudou | Commit |
| --- | --- | --- |
| 1.5.51 | Novo tema preto e amarelo inspirado na Ultra Ball e sprite de Rayquaza Shiny. | [0483e9a](https://github.com/AntonioF2/multipoke-assist/commit/0483e9a) |
| 1.5.50 | Descontinuou a autocaptura e o atalho do Windows. Adicionou o acesso ao Auto Helper e o acompanhamento do fim da caçada no modo economia. Atualizou o cálculo de renda das hunts e preservou o histórico de drops. | [6f68763](https://github.com/AntonioF2/multipoke-assist/commit/6f68763) |
| 1.5.49 | Limitou a automação da Pokédex a um bônus por espécie. | [30ec78d](https://github.com/AntonioF2/multipoke-assist/commit/30ec78d) |
| 1.5.48 | Corrigiu a identificação do treinador e o preenchimento da lista de suprimentos. | [07b501f](https://github.com/AntonioF2/multipoke-assist/commit/07b501f) |
| 1.5.47 | Liberou a loja fora de hunt e passou a confirmar compras e vendas com os objetos do jogo. | [e40215f](https://github.com/AntonioF2/multipoke-assist/commit/e40215f) |
| 1.5.46 | Corrigiu a leitura do inventário e a identificação de loot elegível. | [c748ad4](https://github.com/AntonioF2/multipoke-assist/commit/c748ad4) |
| 1.5.45 | Recuperou pausas automáticas no player e passou a alternar canais com falha. | [7fc8a53](https://github.com/AntonioF2/multipoke-assist/commit/7fc8a53) |
| 1.5.44 | Corrigiu a venda de loot com prioridade para os dados recebidos do jogo. | [f0562f7](https://github.com/AntonioF2/multipoke-assist/commit/f0562f7) |
| 1.5.43 | Passou a abrir e restaurar a janela da live em primeiro plano. | [6b667d8](https://github.com/AntonioF2/multipoke-assist/commit/6b667d8) |
| 1.5.42 | Redesenhou o painel e introduziu indicadores no formato de Poké Bola. | [17610aa](https://github.com/AntonioF2/multipoke-assist/commit/17610aa) |
| 1.5.41 | Simplificou o início das lives com o botão oficial do player. | [a3feac8](https://github.com/AntonioF2/multipoke-assist/commit/a3feac8) |
| 1.5.40 | Corrigiu a reprodução automática das lives. | [df702e8](https://github.com/AntonioF2/multipoke-assist/commit/df702e8) |
| 1.5.39 | Adicionou o controle automático de lives à aba Grind. | [962ca77](https://github.com/AntonioF2/multipoke-assist/commit/962ca77) |
| 1.5.38 | Permitiu remover da lista espécies com melhorias desativadas. | [494ea6f](https://github.com/AntonioF2/multipoke-assist/commit/494ea6f) |
| 1.5.37 | Passou a mostrar o progresso dos Pontos Dex por Pokémon. | [8e11436](https://github.com/AntonioF2/multipoke-assist/commit/8e11436) |
| 1.5.36 | Adicionou melhorias automáticas da Pokédex por espécie. | [06adca4](https://github.com/AntonioF2/multipoke-assist/commit/06adca4) |
| 1.5.35 | Impediu que o Grind trocasse para hunts de nível inferior. | [1181de3](https://github.com/AntonioF2/multipoke-assist/commit/1181de3) |
| 1.5.34 | Corrigiu a rolagem da autocaptura no modo economia. | [10d9eb2](https://github.com/AntonioF2/multipoke-assist/commit/10d9eb2) |
| 1.5.33 | Agrupou as medições por equipe e preservou o histórico existente. | [8411bad](https://github.com/AntonioF2/multipoke-assist/commit/8411bad) |
| 1.5.32 | Adicionou o fechamento automático de avisos do jogo. | [48685e2](https://github.com/AntonioF2/multipoke-assist/commit/48685e2) |
| 1.5.31 | Renomeou a aba Troca para Grind. | [17e961d](https://github.com/AntonioF2/multipoke-assist/commit/17e961d) |
| 1.5.30 | Adicionou rodadas automáticas para medir o rendimento em caçadas reais. | [32b47b8](https://github.com/AntonioF2/multipoke-assist/commit/32b47b8) |
| 1.5.29 | Adotou o nome MultiPoke Assist. | [a89b774](https://github.com/AntonioF2/multipoke-assist/commit/a89b774) |
| 1.5.28 | Adicionou o cálculo do rank médio da equipe. | [0bfa350](https://github.com/AntonioF2/multipoke-assist/commit/0bfa350) |
| 1.5.27 | Adicionou a tierlist de Pokémon por rank. | [a806025](https://github.com/AntonioF2/multipoke-assist/commit/a806025) |
| 1.5.26 | Reorganizou o visual do painel Auto Loja. | [7729b53](https://github.com/AntonioF2/multipoke-assist/commit/7729b53) |
| 1.5.25 | Sincronizou as poções e os revives selecionados com a reposição. | [6eee304](https://github.com/AntonioF2/multipoke-assist/commit/6eee304) |
| 1.5.24 | Adicionou reposição e seleção automática de revives. | [5777f08](https://github.com/AntonioF2/multipoke-assist/commit/5777f08) |
| 1.5.23 | Priorizou hunts favoritas e sincronizou a Poké Bola escolhida para reposição. Também otimizou a extensão e simplificou o README. | [e02e62f](https://github.com/AntonioF2/multipoke-assist/commit/e02e62f) · [e90f848](https://github.com/AntonioF2/multipoke-assist/commit/e90f848) |
| 1.5.22 | Passou a priorizar o nível na troca automática de hunts. | [248dbb3](https://github.com/AntonioF2/multipoke-assist/commit/248dbb3) |
| 1.5.21 | Passou a considerar bônus de XP nas estimativas das hunts. | [0ce7495](https://github.com/AntonioF2/multipoke-assist/commit/0ce7495) |
| 1.5.20 | Manteve a Auto Loja ativa após falhas de operação. | [81ba3da](https://github.com/AntonioF2/multipoke-assist/commit/81ba3da) |
| 1.5.19 | Migrou os dados de hunts para o IndexedDB. | [067d0c2](https://github.com/AntonioF2/multipoke-assist/commit/067d0c2) |
| 1.5.18 | Adicionou a troca automática de hunts. | [2cd9006](https://github.com/AntonioF2/multipoke-assist/commit/2cd9006) |
| 1.5.17 | Resumiu a apresentação da comparação de hunts. | [a185c14](https://github.com/AntonioF2/multipoke-assist/commit/a185c14) |
| 1.5.16 | Incluiu os tipos e golpes da equipe na comparação de hunts. | [df5d9d2](https://github.com/AntonioF2/multipoke-assist/commit/df5d9d2) |
| 1.5.15 | Passou a alternar a visibilidade do painel pelo ícone do Chrome. | [5fc4666](https://github.com/AntonioF2/multipoke-assist/commit/5fc4666) |
| 1.5.14 | Adicionou controle sobre a visibilidade do painel. | [323d566](https://github.com/AntonioF2/multipoke-assist/commit/323d566) |
| 1.5.13 | Adicionou estimativas de recompensa das hunts por nível. | [2420427](https://github.com/AntonioF2/multipoke-assist/commit/2420427) |
| 1.5.12 | Adicionou análise de hunts para a equipe atual. | [e37ccb6](https://github.com/AntonioF2/multipoke-assist/commit/e37ccb6) |
| 1.5.11 | Preparou o empacotamento e o fluxo de atualização pela Chrome Web Store. | [2d7bcb5](https://github.com/AntonioF2/multipoke-assist/commit/2d7bcb5) |
| 1.5.10 | Reforçou a validação de dados incompletos de IV antes da venda de Pokémon. | [33d9468](https://github.com/AntonioF2/multipoke-assist/commit/33d9468) |
| 1.5.9 | Passou a refazer a seleção de loot antes de confirmar a venda. | [3cae43f](https://github.com/AntonioF2/multipoke-assist/commit/3cae43f) |
| 1.5.8 | Ajustou o limite de preço e as regras de bloqueio de loot. | [caa86ec](https://github.com/AntonioF2/multipoke-assist/commit/caa86ec) |
| 1.5.7 | Adicionou permissões de venda por item de loot. | [40c4d8c](https://github.com/AntonioF2/multipoke-assist/commit/40c4d8c) |
| 1.5.6 | Passou a iniciar a extensão ao abrir a página do jogo. | [a278535](https://github.com/AntonioF2/multipoke-assist/commit/a278535) |
| 1.5.5 | Passou a controlar a autocaptura conforme o estoque de Poké Bolas. | [aa53706](https://github.com/AntonioF2/multipoke-assist/commit/aa53706) |
| 1.5.4 | Adicionou ao painel um controle para ligar e desligar a autocaptura. | [0322f6f](https://github.com/AntonioF2/multipoke-assist/commit/0322f6f) |
| 1.5.3 | Priorizou capturas antigas na venda de Pokémon, ampliou o uso para qualquer hunt e adicionou um indicador de estado da loja. | [c64db3a](https://github.com/AntonioF2/multipoke-assist/commit/c64db3a) |
| 1.5.2 | Aumentou o limite de venda para 20 Pokémon por lote. | [cdbd451](https://github.com/AntonioF2/multipoke-assist/commit/cdbd451) |
| 1.5.1 | Permitiu arrastar o painel pelo cabeçalho e agilizou a reposição. | [ff993cd](https://github.com/AntonioF2/multipoke-assist/commit/ff993cd) |
| 1.5.0 | Adicionou venda de Pokémon por qualidade e IV total, com filtros E ou OU, proteções e lotes de até 10. | [189564c](https://github.com/AntonioF2/multipoke-assist/commit/189564c) |

### Versões 1.0 a 1.4

| Versão | O que mudou | Commit |
| --- | --- | --- |
| 1.4.1 | Adicionou o sprite de Dragonite de Pokémon HeartGold e SoulSilver à extensão. | [4d5ddf1](https://github.com/AntonioF2/multipoke-assist/commit/4d5ddf1) |
| 1.4.0 | Introduziu o tema Pokémon e o Dragonite no cabeçalho do Auto Loja. | [579ca5d](https://github.com/AntonioF2/multipoke-assist/commit/579ca5d) |
| 1.3.2 | Passou a salvar as escolhas de suprimentos e as quantidades de reposição por treinador. | [4746cb3](https://github.com/AntonioF2/multipoke-assist/commit/4746cb3) |
| 1.3.1 | Reuniu a busca e as regras de loot em uma seção recolhível. | [d1ba819](https://github.com/AntonioF2/multipoke-assist/commit/d1ba819) |
| 1.3.0 | Adicionou catálogo pesquisável de loot, regras de proteção e leitura de estoque a cada cinco segundos. | [746d40c](https://github.com/AntonioF2/multipoke-assist/commit/746d40c) |
| 1.2.0 | Permitiu mover o painel Auto Loja e guardar sua posição. | [bd95c67](https://github.com/AntonioF2/multipoke-assist/commit/bd95c67) |
| 1.1.0 | Introduziu o Auto Loja, com venda de loot e reposição de Poké Bolas e poções. | [bd4c223](https://github.com/AntonioF2/multipoke-assist/commit/bd4c223) |
| 1.0.0 | Primeira versão, com autocaptura nos modos normal e economia, ativação pelo ícone do Chrome e lançador para Windows. | [d48f122](https://github.com/AntonioF2/multipoke-assist/commit/d48f122) |

# MultiPoke Assist

O **MultiPoke Assist** é uma extensão para o Chrome que adiciona ao MultiPoke Idle um painel de suprimentos, vendas, hunts, Pokédex e ranks da equipe.

**Versão 1.6.1**

## O que mudou na 1.6.1

O código, as imagens e os testes foram organizados em pastas próprias. Atualize a pasta completa da extensão para carregar os módulos pelos novos caminhos.

## O que mudou na 1.6.0

- O **Grind** consulta também os grupos fechados do menu Caçada e prioriza a favorita acessível de maior nível, respeitando as restrições da equipe.
- A **Pokédex** usa uma regra por treinador. Escolha **Shiny chance**, **Catch rate** ou **Loot** para todas as espécies registradas com Pontos Dex livres e ative a automação pelo painel.

## Instalar ou atualizar

1. Na página do [repositório oficial](https://github.com/AntonioF2/multipoke-assist), clique em **Code → Download ZIP** e extraia a pasta. Se preferir usar Git, execute `git clone https://github.com/AntonioF2/multipoke-assist.git`.
2. No perfil do Chrome em que você joga, abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a raiz extraída ou clonada que contém `manifest.json`.
4. Abra o jogo e entre com seu treinador. [MultiPoke Idle](https://multipoke.io/jogar)

Para atualizar, substitua os arquivos na pasta da extensão ou execute `git pull --ff-only` na branch `main` do clone. Depois clique em **Recarregar** no cartão da extensão e atualize a aba do jogo.

Em clones anteriores à mudança de nome, atualize o endereço com `git remote set-url origin https://github.com/AntonioF2/multipoke-assist.git`.

## Captura e modo economia

O botão **Captura no Auto Helper** abre as regras nativas quando o treinador tem VIP e o jogo está livre. Em contas Free, use o botão **Capturar** do jogo. O [guia do Auto Helper](https://multipoke.io/pokepedia/guias/auto-helper) descreve a bola padrão e as opções por espécie, Shiny e Holo.

O clique automático no botão Capturar e o atalho antigo do Windows foram descontinuados na 1.5.50. Em **Modo economia e avisos**, a opção **Acompanhar o fim da caçada no modo economia** mantém o painel de caçada no final. Ela aguarda durante menus, diálogos, edição de campos e por dois segundos após a interação com a caçada. A opção pode ser desligada de forma independente.

## Fechamento automático de avisos

Em **Modo economia e avisos**, escolha se o Assist deve fechar ofertas de entrada, avisos de captura especial, Holo, Shiny, itens e avisos do sistema, incluindo Pontos Dex. As opções começam ligadas e ficam salvas no navegador. Um aviso Shiny Holo só fecha automaticamente quando as duas opções estão ligadas.

O Assist usa o botão do jogo para registrar a leitura. Os avisos continuam disponíveis no histórico do menu **Avisos**. O Assist aguarda a confirmação do servidor antes de repetir um clique, com tentativas espaçadas, e respeita as confirmações de outras ações, a escolha do inicial e as telas de conexão.

## Loja e suprimentos

Use a seta para expandir ou recolher o painel. Arraste pelo cabeçalho preto e amarelo para mover o painel ou use as setas do teclado com o cabeçalho em foco. O ícone da extensão mostra ou oculta o painel. A posição e a visibilidade ficam salvas no navegador.

A cor no centro do indicador inspirado na Ultra Ball acompanha o estado da loja. O centro fica **cinza** quando a loja está desligada, **verde** quando está ativa e **amarelo** enquanto aguarda condições para operar. O texto permanece ao lado do indicador. As abas e os blocos usam ícones de suprimentos, exploração, ranks e Pokédex para facilitar a navegação.

### Repor Poké Bolas, poções e revives

1. Aguarde a leitura do estoque e selecione os suprimentos que quer repor.
2. Em **Estoque mín.**, defina o estoque que dispara a compra. Em **Comprar**, informe a quantidade por pedido. Por exemplo, **Estoque mín. 10** e **Comprar 50** repõem 50 unidades quando restarem 10 ou menos.
3. Defina a **Reserva de Pokédollars** e clique em **Iniciar loja**. A compra exige saldo para o lote inteiro e para a reserva.

Escolha no Auto Helper quais suprimentos o jogo usa. A reposição compra os produtos configurados dentro e fora de hunt, enquanto as regras por espécie, a bola padrão e as opções de cura seguem a configuração nativa. [Guia do Auto Helper](https://multipoke.io/pokepedia/guias/auto-helper)

### Vender loot

O valor do loot comum das hunts atuais é pago em Pokédollars no abate. A venda automática atende ao estoque existente que a Loja NPC aceita. A lista mostra primeiro os itens vendáveis em estoque, seguida das regras já salvas. Use a busca para consultar o restante do catálogo. [Guia de progressão](https://multipoke.io/pokepedia/guias/progressao)

Em **Venda automática**, escolha **Somente marcados para venda** para vender apenas itens autorizados ou **Abaixo de 10.000 e itens marcados** para incluir loot elegível abaixo de 10.000 Pokédollars por unidade. Itens a partir de 10.000 exigem autorização individual.

Em **Permissões de venda por item**, busque por nome ou ID e use **Permitir venda** ou **Bloquear venda**. O bloqueio vale em qualquer modo. Antes de vender, o MultiPoke Assist limpa a seleção anterior de loot e confere os itens do lote.

A leitura acompanha os objetos de catálogo e inventário enviados pelo jogo, inclusive mensagens agrupadas e atualizações incrementais. O preço do inventário tem prioridade sobre o preço de referência do catálogo, como na loja nativa. O estoque vem do objeto do inventário e é conferido com o limite numérico da pilha na Loja NPC. A quantidade escolhida vem do controle numérico, e as permissões são associadas ao ID para preservar bloqueios mesmo quando o nome exibido muda. Recarregue o jogo após atualizar para receber os dados desde o início.

A Pokepédia pública continua completando a lista de permissões, mas as operações aguardam os objetos válidos do jogo. A disponibilidade de obtenção do item não bloqueia a venda de estoque já existente. Somente loots com preço de NPC válido e listados nos controles de venda da loja entram no lote; itens sem preço continuam indisponíveis.

Quando nenhum item puder entrar no lote, o status informa bloqueios, preços a partir de 10.000 sem autorização ou dados que ainda não puderam ser validados. A leitura não desmarca proteções individuais nem ativa um modo de venda que estava desligado.

### Vender Pokémon

Expanda **Venda de Pokémon**, ative a opção e informe um limite de qualidade, de IV total ou ambos. Com dois limites, **E** exige que os dois sejam atendidos e **OU** exige pelo menos um. Os valores precisam estar abaixo dos limites.

Cada lote reúne até 20 Pokémon, com prioridade para capturas antigas. Qualidade, IV, preço e proteções são conferidos nos objetos da coleção, inclusive para indivíduos que saíram da área visível ao rolar a lista. Iniciais, Pokémon da equipe, da reserva ou da Breeding Box, trancados, Shiny, Holo e de qualidade Lendária ou superior (1,70×) ficam protegidos. Uma seleção manual adia a venda de Pokémon.

### Funcionamento da loja

A reposição é verificada a cada **5 segundos** e as vendas a cada **30 segundos** enquanto o jogo estiver disponível e a aba estiver visível. Compras de suprimentos, venda de loot e venda de Pokémon funcionam **dentro e fora de hunt**, inclusive no Centro Pokémon. A loja pode funcionar com o painel recolhido. A sessão é retomada ao recarregar a mesma aba com o mesmo treinador. Use **Pausar loja** para interromper as operações e editar as regras.

Saldo, preços, estoques e filtros de Pokémon vêm dos objetos recebidos pela conexão existente. O nome do treinador usa `online.trainerName` com prioridade sobre `trainer.name`, como na interface do jogo, inclusive nas atualizações incrementais. O observador acompanha o comando enviado pelos controles nativos e exige a resposta `command-result` com o mesmo `requestId`, além da atualização dos objetos, para concluir cada operação. Os textos dos avisos de sucesso não são usados como comprovante. Perda de conexão, lacunas nos snapshots e mudança de treinador suspendem as operações; pedidos sem confirmação mantêm a espera de segurança antes de nova tentativa.

As janelas nativas de revisão ainda são conferidas pela interface, incluindo seus textos e totais: o jogo mantém os objetos dessas janelas privados ao módulo. Os cliques continuam nos controles oficiais. A extensão não abre conexões adicionais, não envia comandos próprios e não altera os dados enviados pelo jogo.

## Hunts

- **Análise de hunts** compara até 12 áreas regulares por XP e renda bruta por abate. A estimativa considera o nível, os golpes da equipe, os encontros e os bônus de XP ativos. Com uma medição recente compatível, também estima o rendimento por hora. A renda bruta do catálogo reúne moedas e o pagamento do antigo loot comum. Os gastos com suprimentos, o valor de capturas e os itens especiais ficam à parte. Para VIP, a projeção usa o bônus total de XP da guilda quando o resumo do jogo está disponível. Você pode informar esse percentual para a sessão se a extensão não conseguir ler o resumo.
- A aba **Grind** percorre os grupos das regiões do menu **Caçada** e verifica o acesso do treinador e da equipe. Prioriza a favorita acessível de maior nível, incluindo uma favorita do mesmo nível da hunt atual. Sem favorita nesse intervalo, tenta a hunt acessível mais alta acima do nível atual. A troca aguarda o primeiro minuto da caçada, exige a aba em foco e respeita cinco minutos entre tentativas de entrada. Os testes de análise continuam podendo visitar hunts de outros níveis e retornar à origem.

Com a análise aberta, a troca automática ou os testes ativos, a extensão registra medições em janelas de pelo menos cinco minutos com a mesma formação. A duração vem da diferença entre as leituras do relógio do **Registro da Caçada**, sem um cronômetro próprio de coleta. O histórico e a média das dez amostras mais recentes são consultados por treinador, Pokémon do time e hunt, sem separar por nível, golpes ou bônus. Subir de nível mantém a janela em andamento e as medições anteriores. Os ganhos reais continuam incluindo os boosts e bônus recebidos. Os níveis e golpes ainda entram nas estimativas teóricas de combate.

As medições e os recordes ficam no **IndexedDB da extensão**, sem prazo de expiração, e permanecem ao fechar e reabrir o navegador no mesmo perfil. Atualizações da extensão preservam o banco. Registros anteriores separados por nível ou configuração são reaproveitados automaticamente na média do time, sem apagar os dados originais. Em **Histórico da mesma equipe**, use **Exportar backup** ou **Importar backup** para guardar ou mesclar os dados em JSON. A versão 2 do backup identifica as medições de renda em moedas, e a importação aceita também backups v1. As medições antigas de drops aparecem identificadas no histórico. Desinstalar a extensão, excluir o perfil ou limpar os dados da extensão pode remover esse histórico; o backup permite recuperá-lo.

### Testes reais nas hunts

Na aba **Hunts**, clique em **Iniciar testes nas hunts** durante uma caçada regular. O Assist consulta todas as áreas regulares acessíveis no menu **Caçada** e testa as que ainda precisam de uma medição para o time atual. Marque **Incluir hunts já medidas** para repetir a avaliação. A fila é definida ao iniciar a rodada.

Cada hunt recebe uma janela de pelo menos **cinco minutos de coleta pelo relógio do Registro da Caçada**, após até **um minuto de adaptação** à entrada. São medidos XP, renda em moedas e abates do Registro da Caçada, incluindo o tempo de caminhada, combate e espera por respawn. A aba mostra o tempo do jogo, os totais observados e as projeções por hora. As medições ficam no IndexedDB e alimentam o histórico e as estimativas do time. Os melhores ganhos medidos priorizam as médias da mesma equipe; recordes históricos aparecem identificados quando faltam amostras de totais reais. Janelas sem abates registram rendimento zero. [Ritmo e respawn das hunts](https://multipoke.io/pokepedia/guias/progressao)

Mantenha a aba em foco e o jogo livre. Perder o foco ou ficar mais de 45 segundos sem leitura reinicia a janela em andamento. A reposição e as vendas podem continuar entre as leituras, enquanto a troca automática aguarda a rodada. Ao concluir, o Assist retorna à hunt de origem e libera a troca automática. **Parar testes** encerra as próximas ações e conserva as medições já salvas.

Alterar treinador ou integrantes encerra a rodada. Subidas de nível, mudanças de golpes e bônus mantêm as medições associadas ao mesmo time. Os testes não retomam automaticamente após recarregar a página; as medições já concluídas permanecem salvas.

### Live automática no Grind

Na aba **Grind**, marque **Manter uma live aberta automaticamente** para acompanhar uma transmissão Twitch no player oficial **MultiPoke TV**. A opção começa desmarcada, fica salva por perfil do navegador e funciona independentemente do botão de troca de hunts. Para iniciar ou trocar de canal, a extensão usa salas Twitch que o catálogo indica como elegíveis a recompensas. Ao encontrar uma sala MultiPoke TV já aberta, a extensão a reaproveita. Quando a live encerra, troca para outra elegível na mesma janela, descarregando a transmissão anterior. Se outra sala válida já estiver aberta, passa a usá-la e fecha somente a sala anterior encerrada.

A checagem periódica usa o catálogo do jogo, aproximadamente a cada minuto, e também reage ao encerramento informado pelo player. Catálogo indisponível ou desatualizado preserva a janela atual; sem outra live Twitch elegível, aguarda. A permissão **alarms** permite consultar periodicamente sem depender do contador da página. A automação abre novas salas enquanto houver uma aba do jogo no mesmo perfil. Janelas privadas, quando a extensão estiver autorizada nelas, usam controle separado.

A janela da live abre em estado normal e em primeiro plano. Ao iniciar ou trocar a transmissão, uma janela reaproveitada que estiver minimizada é restaurada e a aba da live fica ativa. As consultas periódicas preservam o foco depois dessa preparação, e não alteram uma pausa manual.

O bônus depende da **Twitch vinculada e de reprodução real**, validada pelo jogo. A extensão aguarda o botão **Iniciar transmissão** ou **Retomar transmissão** ficar visível e habilitado na janela MultiPoke TV e o aciona, com até duas tentativas por ciclo. Um estado inicial de pausado não cancela essa preparação. O próprio player cuida da reprodução e do áudio, e o jogo confirma o bônus. Recarregue também uma janela de live que já estava aberta ao atualizar a extensão.

A monitoração continua depois da reprodução começar. Se a transmissão pausar automaticamente, a extensão restaura a janela e usa **Retomar transmissão**. As tentativas de recuperação repetidas ficam espaçadas em pelo menos 30 segundos. Se o player continuar sem confirmar o bônus por dois minutos, procura outro canal Twitch elegível, priorizando salas já abertas com bônus ativo ou em validação. O canal com falha fica fora da seleção por cinco minutos. Sem alternativa, mantém a sala atual e as tentativas de retomada. As verificações da página ocorrem a cada cinco segundos; as consultas do jogo e o alarme da extensão também verificam o estado, inclusive quando os temporizadores de uma janela minimizada atrasam.

O botão oficial **Pausar transmissão** suspende a retomada automática naquela sala. Você pode retomar pelo botão oficial ou desligar e ligar a opção para autorizar uma nova tentativa. Falta de vínculo com a Twitch e a orientação de atividade manual da Kick não causam rodízio de canais. Se o navegador ainda impedir a reprodução, use o botão da sala. O status informa falhas, vínculo pendente e confirmação pelo player, e também identifica o indicador de XP ativo no jogo. Desmarcar a opção interrompe o gerenciamento e mantém a janela atual aberta.

## Melhorias automáticas da Pokédex

Na aba **Pokédex**, escolha **Shiny chance**, **Catch rate** ou **Loot** e clique em **Ativar melhorias**. Uma única regra vale para todas as espécies registradas do treinador com Pontos Dex livres, inclusive as que forem registradas depois. A configuração começa desligada. **Pausar melhorias** interrompe novos gastos. Trocar o bônus exige ativar de novo.

O Assist consulta **Pontos livres** na Pokédex do jogo e processa as espécies em rodízio. Cada melhoria gasta um ponto da própria espécie, respeita o teto conjunto de 6% e é confirmada pela redução do saldo de Pontos Dex e pelo aumento do bônus escolhido. Uma solicitação sem confirmação pausa a automação. Confira a Pokédex do jogo antes de reativar.

A escolha fica no IndexedDB por treinador. As configurações individuais antigas ficam no banco local e a regra global precisa ser ativada explicitamente. Com a automação ativa, o jogo precisa estar em foco, livre de menus e diálogos. [Guia da Pokédex](https://multipoke.io/pokepedia/guias/pokedex)

## Ranks da equipe

A aba **Tierlist** mostra o rank médio do time, os ranks individuais e os links para as fichas de cada integrante. O link para o catálogo oficial abre a busca e os filtros por espécie e rank da Pokepédia. [Catálogo de Pokémon](https://multipoke.io/pokepedia/pokemon)

O Assist atribui D = 1, C = 2, B = 3, A = 4, S = 5 e SS = 6. A média tem o mesmo peso por integrante e arredonda 0,5 para cima. Por exemplo, S + A + B resulta em A. O resultado aguarda a identificação de todos os integrantes e inclui os Pokémon desmaiados que continuam na equipe.

## Estrutura do repositório

| Caminho | Conteúdo |
| --- | --- |
| `manifest.json` | Ponto de entrada da extensão, permissões e ordem de carregamento dos scripts |
| `src/background/` | Service worker, ícone da barra do Chrome e armazenamento em IndexedDB |
| `src/hunts/` | Análise, histórico, testes em caçada e troca automática do Grind |
| `src/jogo/` | Acompanhamento do modo economia e fechamento de avisos |
| `src/lives/` | Controle, gerenciamento e observação do player MultiPoke TV |
| `src/loja/` | Painel, reposição, vendas e observadores de dados da loja |
| `src/pokemon/` | Melhorias da Pokédex e ranks da equipe |
| `assets/` | Ícone Ultra Ball e sprite do Rayquaza Shiny |
| `tests/` | Testes automatizados |
| `scripts/` | Empacotamento e publicação |
| `.github/workflows/` | Validação e geração do ZIP no GitHub Actions |

### Testar e empacotar

Execute os comandos na raiz do repositório com Node.js e Python 3.

```sh
node --test tests/*.test.cjs
python scripts/chrome_web_store.py package multipoke-assist.zip
```

O ZIP contém o manifesto e os arquivos usados pela extensão. O GitHub Actions também valida a sintaxe e disponibiliza o pacote como artefato da execução.

## Versionamento

O `manifest.json` é a referência da versão distribuída. A versão no README deve ser igual à do manifesto. Cada versão distribuída recebe uma tag `vMAJOR.MINOR.PATCH` no commit correspondente e seu número é reservado àquele pacote.

- **PATCH** para correções e ajustes visuais compatíveis.
- **MINOR** para recursos novos ou mudanças relevantes de funcionalidade que preservem a compatibilidade dos dados. Reinicie o PATCH em zero.
- **MAJOR** para mudanças incompatíveis com dados ou integrações suportados. Reinicie MINOR e PATCH em zero.

O projeto usa três números. O Chrome compara os componentes do manifesto em ordem numérica. [Versionamento semântico](https://semver.org/lang/pt-BR/) · [Versão no manifesto do Chrome](https://developer.chrome.com/docs/extensions/reference/manifest/version)

## Privacidade e créditos

Os dados de configuração e histórico são armazenados no navegador. [Política de privacidade](PRIVACIDADE.md)

Os catálogos de itens, hunts e ranks vêm da Pokepédia do MultiPoke. Os dados de XP base, os ícones da equipe e da Pokédex e o sprite de Rayquaza Shiny de HeartGold e SoulSilver vêm da PokéAPI. [Pokepédia](https://multipoke.io/pokepedia/hunts) · [PokéAPI](https://pokeapi.co/) · [Sprites](https://github.com/PokeAPI/sprites)

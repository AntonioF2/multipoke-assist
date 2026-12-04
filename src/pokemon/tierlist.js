function criarTierlist(campo, { normalizar }) {
  const escala = ["D", "C", "B", "A", "S", "SS"];
  const decimais = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const chaveEspecie = nome => normalizar(nome.trim())
    .replace(/^(?:(?:shiny|holo)\s+)+/, "").replace(/\s+\+\d+$/, "").replace(/[^a-z0-9♀♂]/g, "");
  const status = campo("tierlist-status");
  const tentar = campo("tierlist-tentar");
  let especiesPorNome = new Map();
  let ultimaEquipe;
  let carregando;
  let expira = 0;

  async function lerCatalogo() {
    const resposta = await fetch("/pokepedia/pokemon", {
      credentials: "omit", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!resposta.ok) throw new Error("Catálogo de Pokémon indisponível.");
    const modelo = document.createElement("template");
    modelo.innerHTML = await resposta.text();
    const especies = new Map();
    for (const entrada of modelo.content.querySelectorAll("article[data-filter-number][data-filter-rank]")) {
      const id = entrada.dataset.filterNumber;
      const nome = entrada.querySelector("h2")?.textContent.trim();
      const rank = entrada.dataset.filterRank;
      const url = entrada.querySelector("a.entry-main")?.getAttribute("href");
      if (/^[1-9]\d*$/.test(id) && nome && escala.includes(rank) && url === `/pokepedia/pokemon/${id}`) {
        especies.set(id, { id, nome, rank });
      }
    }
    if (!especies.size) throw new Error("A Pokepédia não apresentou os ranks esperados.");
    return [...especies.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }

  function criarPokemon(pokemon) {
    const { id, nome, rank } = pokemon;
    const numero = `#${id.padStart(3, "0")}`;
    const link = document.createElement("a");
    link.className = "tier-pokemon";
    link.href = `https://multipoke.io/pokepedia/pokemon/${id}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = `${numero} · ${nome} · Rank ${rank}`;
    link.setAttribute("aria-label", `${nome}, rank ${rank}. Abrir na Pokepédia em outra aba.`);
    const icone = document.createElement("span");
    icone.className = "tier-icone";
    icone.dataset.numero = numero;
    const imagem = document.createElement("img");
    imagem.alt = "";
    imagem.width = imagem.height = 56;
    imagem.loading = "lazy";
    imagem.decoding = "async";
    imagem.referrerPolicy = "no-referrer";
    imagem.crossOrigin = "anonymous";
    imagem.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
    imagem.addEventListener("error", () => {
      imagem.remove();
      icone.classList.add("sem-icone");
    }, { once: true });
    icone.append(imagem);
    const legenda = document.createElement("span");
    legenda.className = "tier-nome";
    legenda.textContent = nome;
    link.append(icone, legenda);
    return link;
  }

  function atualizarEquipe() {
    if (campo("aba-tierlist").hidden || !campo("painel").open) return;
    const treinador = document.querySelector("#game-shell:not([inert]) #party-trainer-name")?.textContent.trim();
    const membros = treinador ? [...document.querySelectorAll("#party-members [data-team-pokemon]")].map(linha => {
      const rotulo = linha.querySelector(".member-label");
      const nome = rotulo?.title || rotulo?.textContent.trim() || "Pokémon não identificado";
      return { id: linha.dataset.teamPokemon, nome, especie: especiesPorNome.get(chaveEspecie(nome)) };
    }) : [];
    const chave = JSON.stringify([treinador, membros.map(({ id, nome, especie }) => [id, nome, especie?.id, especie?.rank])]);
    if (chave === ultimaEquipe) return;
    ultimaEquipe = chave;
    const conhecidos = membros.filter(membro => membro.especie);
    const completo = membros.length > 0 && conhecidos.length === membros.length;
    const media = completo ? conhecidos.reduce((soma, membro) => soma + escala.indexOf(membro.especie.rank) + 1, 0) / membros.length : NaN;
    const rank = completo ? escala[Math.round(media) - 1] : "";
    campo("tierlist-equipe").dataset.rank = rank;
    campo("tierlist-equipe-rank").textContent = rank || "—";
    const resumo = campo("tierlist-equipe-status");
    if (!treinador) resumo.textContent = "Aguardando a equipe do treinador.";
    else if (!membros.length) resumo.textContent = "Adicione Pokémon à equipe para calcular o rank.";
    else if (!completo) resumo.textContent = `Identificados ${conhecidos.length} de ${membros.length} Pokémon. Aguardando os ranks restantes.`;
    else resumo.textContent = `Rank ${rank} · Média ${decimais.format(media)} de 6 · ${membros.length} Pokémon`;
    const fragmento = document.createDocumentFragment();
    for (const { nome, especie } of membros) {
      const cartao = especie ? criarPokemon(especie) : document.createElement("div");
      cartao.classList.add("tier-pokemon", "tier-membro");
      cartao.dataset.rank = especie?.rank ?? "";
      if (!especie) {
        const legenda = document.createElement("span");
        legenda.className = "tier-nome";
        legenda.textContent = nome;
        cartao.append(legenda);
      }
      cartao.title = `${nome} · ${especie ? `Rank ${especie.rank}` : "Rank pendente"}`;
      const selo = document.createElement("span");
      selo.className = "tier-membro-rank";
      selo.textContent = especie ? `Rank ${especie.rank}` : "Rank pendente";
      cartao.append(selo);
      fragmento.append(cartao);
    }
    campo("tierlist-equipe-membros").replaceChildren(fragmento);
  }

  async function atualizar() {
    if (campo("aba-tierlist").hidden || !campo("painel").open) return;
    atualizarEquipe();
    if (carregando || Date.now() < expira) return;
    status.textContent = "Consultando os ranks na Pokepédia...";
    tentar.hidden = true;
    carregando = cacheDadosHunts("tierlist-pokemon", lerCatalogo).then(especies => {
      especiesPorNome = new Map(especies.map(especie => [chaveEspecie(especie.nome), especie]));
      expira = Date.now() + 15 * 60_000;
      status.textContent = "";
      atualizarEquipe();
    }).catch(() => {
      status.textContent = "Não foi possível carregar os ranks. Confira sua conexão e tente novamente.";
      tentar.hidden = false;
      expira = Date.now() + 60_000;
    }).finally(() => { carregando = undefined; });
    await carregando;
  }

  tentar.addEventListener("click", () => { expira = 0; void atualizar(); });
  setInterval(() => void atualizar(), 2000);
  return atualizar;
}

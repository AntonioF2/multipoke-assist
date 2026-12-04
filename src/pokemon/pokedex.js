function criarPokedexAutomatica(campo, { treinador, normalizar, podeInteragir }) {
  const categorias = { shiny: "Shiny chance", capture: "Catch rate", loot: "Loot" };
  const painel = campo("painel");
  const alternar = campo("dex-alternar");
  const controles = Object.entries(categorias).map(([tipo, nome]) => ({ tipo, nome, radio: campo(`dex-${tipo}`) }));
  const status = campo("dex-status");
  const jogo = seletor => document.querySelector(seletor);
  const menu = () => jogo("#drawer.open.pokedex-drawer [data-pokedex-device]");
  const modal = () => jogo("dialog[open], #connection-screen:not([hidden])");
  const informar = texto => { if (status.textContent !== texto) status.textContent = texto; };
  const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
  let dono;
  let regra;
  let salvando = false;
  let ocupada = false;
  let ultimaInteracao = -Infinity;
  let interacoes = 0;
  let ultimaEspecie = 0;
  let proximaConsulta = 0;

  for (const evento of ["pointerdown", "keydown"]) {
    document.addEventListener(evento, event => {
      if (!event.isTrusted) return;
      interacoes++;
      ultimaInteracao = performance.now();
    }, { capture: true, passive: true });
  }

  function mostrar() {
    campo("dex-treinador").textContent = dono ? `Configuração de ${dono}` : "Aguardando um treinador.";
    campo("dex-global").dataset.ativa = String(Boolean(regra?.ativa));
    alternar.textContent = regra?.ativa ? "Pausar melhorias" : "Ativar melhorias";
    alternar.setAttribute("aria-pressed", String(Boolean(regra?.ativa)));
    alternar.disabled = salvando || !regra || (!regra.ativa && (!regra.tipo || Boolean(regra.pendente)));
    for (const { tipo, radio } of controles) {
      radio.checked = tipo === regra?.tipo;
      radio.disabled = salvando || !regra || Boolean(regra.pendente);
    }
  }

  function receber(nome, atual) {
    if (!atual || nome !== dono || treinador() !== nome || (regra && atual.revisao < regra.revisao)) return;
    regra = atual;
    mostrar();
  }

  async function configurar(tipo, ativa) {
    const nome = dono;
    if (!regra || salvando || treinador() !== nome) return;
    salvando = true;
    mostrar();
    try {
      const atual = await enviarDadosHunts("dex-global-configurar", { treinador: nome, categoria: tipo, ativa, revisao: regra.revisao });
      receber(nome, atual);
      proximaConsulta = 0;
      if (dono === nome) informar(ativa ? `Ativa para todas as espécies · ${categorias[tipo]}.`
        : tipo ? `Pausada · ${categorias[tipo]} selecionado.` : "Escolha um bônus para ativar.");
    } catch (erro) {
      receber(nome, await enviarDadosHunts("dex-global-ler", { treinador: nome }).catch(() => null));
      informar(erro.message || "Não foi possível atualizar a Pokédex.");
    } finally {
      salvando = false;
      mostrar();
    }
  }

  for (const { tipo, radio } of controles) {
    radio.addEventListener("change", () => { if (radio.checked) void configurar(tipo, false); });
  }
  alternar.addEventListener("click", () => { if (regra) void configurar(regra.tipo, !regra.ativa); });

  function livre() {
    const foco = painel.getRootNode().activeElement ?? document.activeElement;
    return podeInteragir() && !document.hidden && document.hasFocus() && performance.now() - ultimaInteracao >= 3000 &&
      jogo("#game-shell:not([inert]) #party-trainer-name") &&
      !foco?.matches('input:not([type="radio"]), select, textarea, [contenteditable="true"]') && !modal() &&
      !jogo("#drawer.open, #starter-overlay:not([hidden]), #hunt-map-overlay:not([hidden]), #analyzer-insight:not([hidden]), body.pvp-mode");
  }

  function percentual(no) {
    const valor = no?.textContent.trim().match(/^\+(\d+(?:[.,]\d+)?)%$/)?.[1];
    return valor === undefined ? NaN : Number(valor.replace(",", "."));
  }

  function lerDetalhe(dispositivo, id) {
    const detalhe = dispositivo.querySelector(`[data-dex-entry="${id}"]`);
    if (!detalhe) return;
    const pontos = detalhe.querySelector(".dex-point-balance strong")?.textContent.trim();
    const bonus = Object.fromEntries(Object.keys(categorias).map(tipo =>
      [tipo, percentual(detalhe.querySelector(`.dex-upgrade--${tipo} .dex-upgrade-current strong`))]));
    if (!/^\d{1,2}$/.test(pontos ?? "") || Object.values(bonus).some(valor => !Number.isFinite(valor))) return;
    return { detalhe, pontos: Number(pontos), bonus };
  }

  async function aplicar(dispositivo, escolha, id, inicio) {
    const { treinador: nome, tipo, revisao } = escolha;
    const podeConfirmar = () => treinador() === nome && interacoes === inicio && !document.hidden &&
      !modal() && menu() === dispositivo;
    dispositivo.querySelector('[data-dex-mastery-toggle][aria-expanded="false"]')?.click();
    const antes = lerDetalhe(dispositivo, id);
    const botao = antes?.detalhe.querySelector(`button[data-dex-upgrade="${tipo}"]:not(:disabled):not([aria-disabled="true"])`);
    const incremento = percentual(botao?.querySelector(".dex-upgrade-increment"));
    const custo = botao?.querySelector(".dex-upgrade-cost")?.textContent.trim().replace(/\s+/g, " ");
    if (!antes?.pontos || !botao || !(incremento > 0) || !["1 ponto dex", "1 punto dex", "1 dex point"].includes(normalizar(custo ?? "")) ||
        Object.values(antes.bonus).reduce((soma, valor) => soma + valor, incremento) > 6.00001 || !podeConfirmar()) return "ignorada";

    const token = crypto.randomUUID();
    const reservada = await enviarDadosHunts("dex-global-reservar", { treinador: nome, especie: id, categoria: tipo, revisao, token });
    if (!reservada) return "interrompida";
    receber(nome, reservada);
    let resultado = "cancelada";
    try {
      const atual = await enviarDadosHunts("dex-global-ler", { treinador: nome });
      const leitura = lerDetalhe(dispositivo, id);
      if (!podeConfirmar() || !document.hasFocus() || salvando || !atual?.ativa || atual.tipo !== tipo ||
          atual.pendente?.token !== token || leitura?.detalhe !== antes.detalhe || leitura.pontos !== antes.pontos ||
          Object.keys(categorias).some(categoria => leitura.bonus[categoria] !== antes.bonus[categoria]) ||
          botao.matches(":disabled, [aria-disabled='true']") || !botao.isConnected) return "interrompida";

      resultado = "incerta";
      botao.click();
      const prazo = performance.now() + 15_000;
      while (performance.now() < prazo && podeConfirmar()) {
        const depois = lerDetalhe(dispositivo, id);
        if (depois?.pontos === antes.pontos - 1 && Object.keys(categorias).every(categoria =>
          Math.abs(depois.bonus[categoria] - antes.bonus[categoria] - (categoria === tipo ? incremento : 0)) < 0.00001)) {
          resultado = "confirmada";
          break;
        }
        await esperar(150);
      }
      return resultado;
    } finally {
      receber(nome, await enviarDadosHunts("dex-global-finalizar", { treinador: nome, token, resultado }));
    }
  }

  async function consultar(escolha) {
    const abrir = jogo("#nav-pokedex-register:not(:disabled)");
    if (!abrir) return informar("Aguardando o menu Pokédex do jogo.");
    const foco = painel.getRootNode().activeElement ?? document.activeElement;
    const inicio = interacoes;
    const mesmoContexto = () => treinador() === escolha.treinador && inicio === interacoes && !modal();
    let dispositivo;
    let anterior;

    abrir.click();
    try {
      const prazo = performance.now() + 1200;
      while (!(dispositivo = menu()) && mesmoContexto() && performance.now() < prazo) await esperar(60);
      const filtro = dispositivo?.querySelector('[data-dex-filter="points"]');
      const pesquisa = dispositivo?.querySelector("[data-dex-search]");
      if (!filtro || !pesquisa || !mesmoContexto()) return informar("Aguardando o filtro Pontos livres da Pokédex.");
      anterior = {
        busca: pesquisa.value,
        filtro: dispositivo.querySelector('[data-dex-filter][aria-pressed="true"]')?.dataset.dexFilter,
        especie: dispositivo.querySelector('[data-dex-species][aria-pressed="true"]')?.dataset.dexSpecies,
      };
      if (filtro.getAttribute("aria-pressed") !== "true") filtro.click();
      if (pesquisa.value) {
        pesquisa.value = "";
        pesquisa.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (filtro.getAttribute("aria-pressed") !== "true") return informar("Aguardando a lista de espécies com Pontos Dex livres.");
      const especies = [...dispositivo.querySelectorAll('button[data-dex-species][data-dex-unlocked="true"]:not(:disabled)')]
        .map(botao => botao.dataset.dexSpecies).filter(id => /^[1-9]\d{0,5}$/.test(id))
        .sort((a, b) => Number(a) - Number(b));
      if (!especies.length) {
        proximaConsulta = Date.now() + 15_000;
        return informar("Ativa. Aguardando espécies com Pontos Dex livres.");
      }

      const id = especies.find(id => Number(id) > ultimaEspecie) ?? especies[0];
      const especie = dispositivo.querySelector(`button[data-dex-species="${id}"][data-dex-unlocked="true"]`);
      ultimaEspecie = Number(id);
      if (!especie || !mesmoContexto()) return;
      const rotulo = especie.querySelector(".dex-list-identity")?.firstChild?.textContent.trim() || `Pokémon #${id}`;
      especie.click();
      const resultado = await aplicar(dispositivo, escolha, id, inicio);
      if (resultado === "confirmada") informar(`${rotulo} · ${categorias[escolha.tipo]} melhorado.`);
      else if (resultado === "incerta") informar(regra?.aviso || "Melhoria sem confirmação.");
      else if (resultado === "ignorada") informar(`${rotulo} · aguardando pontos livres ou melhoria disponível.`);
    } finally {
      if (mesmoContexto() && dispositivo && dispositivo === menu()) {
        if (anterior) {
          if (["all", "unlocked", "captured", "points"].includes(anterior.filtro)) {
            dispositivo.querySelector(`[data-dex-filter="${anterior.filtro}"][aria-pressed="false"]`)?.click();
          }
          const pesquisa = dispositivo.querySelector("[data-dex-search]");
          if (pesquisa && pesquisa.value !== anterior.busca) {
            pesquisa.value = anterior.busca;
            pesquisa.dispatchEvent(new Event("input", { bubbles: true }));
          }
          if (/^[1-9]\d*$/.test(anterior.especie ?? "")) {
            dispositivo.querySelector(`[data-dex-species="${anterior.especie}"][aria-pressed="false"]`)?.click();
          }
        }
        jogo("#drawer-close:not(:disabled)")?.click();
        if (foco?.isConnected) foco.focus({ preventScroll: true });
      }
    }
  }

  async function atualizar() {
    if (ocupada || salvando) return;
    ocupada = true;
    try {
      const nome = treinador();
      if (nome !== dono) {
        dono = nome;
        regra = undefined;
        ultimaEspecie = 0;
        proximaConsulta = 0;
        mostrar();
      }
      if (!nome) return informar("Selecione um treinador para configurar a Pokédex.");
      const escolha = await enviarDadosHunts("dex-global-ler", { treinador: nome });
      if (treinador() !== nome || salvando) return;
      receber(nome, escolha);
      if (regra.pendente) return informar(regra.aviso);
      if (!regra.ativa) return informar(regra.aviso || (regra.tipo
        ? `Pausada · ${categorias[regra.tipo]} selecionado.` : "Escolha um bônus para ativar."));
      if (Date.now() < proximaConsulta) return;
      if (!livre()) {
        if (!modal() && !menu()) informar("Ativa. Aguardando o jogo livre e em foco.");
        return;
      }
      proximaConsulta = Date.now() + 5_000;
      await navigator.locks.request("multipoke-auto-loja", { ifAvailable: true }, lock => {
        if (lock && livre() && !salvando && treinador() === nome) return consultar(escolha);
      });
    } catch (erro) { informar(erro.message || "Aguardando a Pokédex e o banco local."); }
    finally { ocupada = false; }
  }

  mostrar();
  setInterval(() => void atualizar(), 5000);
  return atualizar;
}

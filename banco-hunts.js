const LIMITE_AMOSTRAS_HUNTS = 10;
let bancoHunts;

function pedidoHunts(pedido) {
  return new Promise((resolve, reject) => {
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
}

function abrirBancoHunts() {
  bancoHunts ??= (() => {
    const pedido = indexedDB.open("multipoke-hunts", 4);
    pedido.onupgradeneeded = () => {
      const banco = pedido.result;
      if (!banco.objectStoreNames.contains("catalogo")) {
        banco.createObjectStore("catalogo", { keyPath: "chave" });
        banco.createObjectStore("medicoes", { keyPath: ["equipe", "contexto", "area"] })
          .createIndex("equipe-contexto", ["equipe", "contexto"]);
        banco.createObjectStore("recordes", { keyPath: ["equipe", "area"] })
          .createIndex("equipe", "equipe");
      }
      const medicoes = pedido.transaction.objectStore("medicoes");
      if (!medicoes.indexNames.contains("equipe")) medicoes.createIndex("equipe", "equipe");
      if (!banco.objectStoreNames.contains("pokedex")) {
        banco.createObjectStore("pokedex", { keyPath: ["treinador", "id"] }).createIndex("treinador", "treinador");
      }
      if (!banco.objectStoreNames.contains("lives")) banco.createObjectStore("lives", { keyPath: "chave" });
    };
    return pedidoHunts(pedido).then(banco => {
      banco.onversionchange = () => {
        banco.close();
        bancoHunts = undefined;
      };
      return banco;
    }).catch(erro => {
      bancoHunts = undefined;
      throw erro;
    });
  })();
  return bancoHunts;
}

async function transacaoHunts(colecoes, modo, executar) {
  const banco = await abrirBancoHunts();
  const transacao = banco.transaction(colecoes, modo);
  const conclusao = new Promise((resolve, reject) => {
    transacao.oncomplete = resolve;
    transacao.onabort = () => reject(transacao.error ?? new Error("Transação de hunts cancelada."));
  });
  try {
    const [resultado] = await Promise.all([executar(transacao), conclusao]);
    return resultado;
  } catch (erro) {
    try { transacao.abort(); } catch { /* A transação já terminou. */ }
    await conclusao.catch(() => {});
    throw erro;
  }
}

function taxasHunts(amostras) {
  const porHora = (campo, janela) => {
    const totais = janela.reduce((acc, amostra) => ({
      valor: acc.valor + amostra[campo], segundos: acc.segundos + amostra.segundos,
    }), { valor: 0, segundos: 0 });
    return Math.round(totais.valor * 3600 / totais.segundos);
  };
  const taxas = { xp: porHora("xp", amostras), abatesHora: porHora("abates", amostras) };
  for (const campo of ["drops", "renda"]) {
    const janela = amostras.filter(amostra => Number.isSafeInteger(amostra[campo])).slice(0, LIMITE_AMOSTRAS_HUNTS);
    if (janela.length) taxas[campo] = porHora(campo, janela);
  }
  return taxas;
}

function resumoAmostraHunt(amostra) {
  const { hunt, data, segundos, legado } = amostra;
  const { xp, drops, renda } = legado ? amostra : taxasHunts([amostra]);
  return { hunt, data, segundos, legado, xp, ...(renda === undefined ? { drops } : { renda }),
    ...(amostra.variouContexto ? { variouContexto: true } : {}) };
}

function amostraValidaHunt(amostra) {
  const campos = ["equipe", "contexto", "area", "id", "hunt"];
  if (!amostra || campos.some(campo => typeof amostra[campo] !== "string" || amostra[campo].length > 8192) ||
      !amostra.equipe || !amostra.area || !amostra.id || !amostra.hunt ||
      (amostra.variouContexto !== undefined && typeof amostra.variouContexto !== "boolean")) return false;
  const { equipe, data, segundos, xp, drops, renda, abates, legado, contexto, area } = amostra;
  try {
    const formacao = JSON.parse(equipe);
    if (!Array.isArray(formacao) || typeof formacao[0] !== "string" || !Array.isArray(formacao[1])) return false;
  } catch { return false; }
  if ((drops === undefined) === (renda === undefined) || (legado && renda !== undefined)) return false;
  const numeros = [data, segundos, xp, renda ?? drops];
  if (renda === null || drops === null || numeros.some(valor => !Number.isSafeInteger(valor) || valor < 0) || segundos < 300) return false;
  return legado === true ? contexto === "" : legado === false && Boolean(contexto) &&
    /^[\w-]+$/.test(area) && Number.isSafeInteger(abates) && abates >= 0 &&
    Object.values(taxasHunts([amostra])).every(Number.isSafeInteger);
}

function recordeHunt(anterior, novo, campo) {
  return !anterior || novo[campo] > anterior[campo] ||
    (novo[campo] === anterior[campo] && novo.data > anterior.data) ? novo : anterior;
}

async function salvarAmostrasHunts(amostras) {
  if (!Array.isArray(amostras) || amostras.length > 50_000 || amostras.some(amostra => !amostraValidaHunt(amostra))) {
    throw new Error("Arquivo ou medição de hunts inválida.");
  }
  const grupos = new Map();
  for (const amostra of amostras) {
    const chave = JSON.stringify([amostra.equipe, amostra.contexto, amostra.area]);
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(amostra);
  }
  return transacaoHunts(["medicoes", "recordes"], "readwrite", async transacao => {
    const medicoes = transacao.objectStore("medicoes");
    const recordes = transacao.objectStore("recordes");
    for (const grupo of grupos.values()) {
      const { equipe, contexto, area } = grupo[0];
      const [anterior, recorde] = await Promise.all([
        pedidoHunts(medicoes.get([equipe, contexto, area])),
        pedidoHunts(recordes.get([equipe, area])),
      ]);
      const recentes = new Map((anterior?.recentes ?? []).map(amostra => [amostra.id, amostra]));
      let melhorXp = anterior?.melhorXp;
      let melhoresDrops = anterior?.melhoresDrops;
      let melhorRenda = anterior?.melhorRenda;
      let ultima = recorde?.ultima;
      let xp = recorde?.xp;
      let drops = recorde?.drops;
      let renda = recorde?.renda;
      for (const entrada of grupo) {
        const { id, hunt, data, segundos, legado, xp: xpAmostra, drops: dropsAmostra, renda: rendaAmostra, abates, variouContexto } = entrada;
        if (recentes.has(id) || melhorXp?.id === id || melhoresDrops?.id === id || melhorRenda?.id === id) continue;
        const amostra = { id, hunt, data, segundos, legado, xp: xpAmostra, abates, ...(rendaAmostra === undefined ? { drops: dropsAmostra } : { renda: rendaAmostra }),
          ...(variouContexto ? { variouContexto: true } : {}) };
        recentes.set(id, amostra);
        const resumo = resumoAmostraHunt(amostra);
        if (!melhorXp || resumo.xp > resumoAmostraHunt(melhorXp).xp) melhorXp = amostra;
        xp = recordeHunt(xp, resumo, "xp");
        if (resumo.renda !== undefined) {
          if (!melhorRenda || resumo.renda > resumoAmostraHunt(melhorRenda).renda) melhorRenda = amostra;
          renda = recordeHunt(renda, resumo, "renda");
        } else {
          if (!melhoresDrops || resumo.drops > resumoAmostraHunt(melhoresDrops).drops) melhoresDrops = amostra;
          drops = recordeHunt(drops, resumo, "drops");
        }
        if (!ultima || resumo.data > ultima.data) ultima = resumo;
      }
      medicoes.put({
        equipe, contexto, area, melhorXp, melhoresDrops, melhorRenda,
        recentes: [...recentes.values()].sort((a, b) => b.data - a.data).slice(0, LIMITE_AMOSTRAS_HUNTS),
      });
      recordes.put({ equipe, area, xp, drops, renda, ultima });
    }
    return amostras.length;
  });
}

function lerHistoricoHunts(equipe) {
  if (typeof equipe !== "string" || !equipe || equipe.length > 8192) throw new Error("Equipe inválida.");
  return transacaoHunts(["medicoes", "recordes"], "readonly", async transacao => {
    const [registros, recordes] = await Promise.all([
      pedidoHunts(transacao.objectStore("medicoes").index("equipe").getAll(equipe)),
      pedidoHunts(transacao.objectStore("recordes").index("equipe").getAll(equipe)),
    ]);
    // Reúne também os contextos antigos, sem regravar nem excluir seus backups.
    const areas = new Map();
    for (const { area, recentes } of registros) {
      if (!areas.has(area)) areas.set(area, new Map());
      for (const amostra of recentes) {
        if (!amostra.legado) areas.get(area).set(amostra.id, amostra);
      }
    }
    const rendimentos = [...areas].flatMap(([area, amostras]) => {
      const recentes = [...amostras.values()].sort((a, b) => b.data - a.data);
      if (!recentes.length) return [];
      const taxas = taxasHunts(recentes.slice(0, LIMITE_AMOSTRAS_HUNTS));
      const comRenda = recentes.filter(amostra => amostra.renda !== undefined);
      if (comRenda.length) taxas.renda = taxasHunts(comRenda).renda;
      return [{ area, hunt: recentes[0].hunt, ...taxas }];
    });
    return { recordes, rendimentos };
  });
}

function exportarHistoricoHunts() {
  return transacaoHunts(["medicoes"], "readonly", async transacao => {
    const grupos = await pedidoHunts(transacao.objectStore("medicoes").getAll());
    const amostras = grupos.flatMap(({ equipe, contexto, area, recentes, melhorXp, melhoresDrops, melhorRenda }) => {
      const unicas = new Map([...recentes, melhorXp, melhoresDrops, melhorRenda].filter(Boolean)
        .map(amostra => [amostra.id, amostra]));
      return [...unicas.values()].map(amostra => ({ equipe, contexto, area, ...amostra }));
    });
    return { formato: "multipoke-hunts", versao: 2, amostras };
  });
}

function configurarPokedex(mensagem) {
  const { treinador, acao, categoria: tipo, ativa, revisao, token, especie, resultado } = mensagem;
  if (typeof treinador !== "string" || !treinador.trim() || treinador.length > 120) {
    throw new Error("Treinador inválido.");
  }
  const id = "global";
  const tipos = ["capture", "loot", "shiny"];
  return transacaoHunts(["pokedex"], "readwrite", async transacao => {
    const loja = transacao.objectStore("pokedex");
    let atual = await pedidoHunts(loja.get([treinador, id])) ??
      { treinador, id, tipo: null, ativa: false, revisao: 0, pendente: null, aviso: "" };
    const salvar = async mudanca => {
      atual = { ...atual, ...mudanca, revisao: atual.revisao + 1 };
      await pedidoHunts(loja.put(atual));
      return atual;
    };
    if (acao === "dex-global-ler") {
      if (atual.pendente && Date.now() - atual.pendente.data >= 30_000) {
        return salvar({ ativa: false, pendente: null, aviso: "Melhoria sem confirmação. Confira o jogo antes de reativar." });
      }
      return atual;
    }
    if (acao === "dex-global-configurar") {
      if (typeof ativa !== "boolean" || (tipo !== null && !tipos.includes(tipo)) || (ativa && !tipo)) {
        throw new Error("Escolha um bônus válido antes de ativar.");
      }
      if (revisao !== atual.revisao) throw new Error("A configuração mudou em outra aba. Tente novamente.");
      if (atual.pendente && (ativa || tipo !== atual.tipo)) throw new Error("Aguarde a confirmação da melhoria no jogo.");
      return salvar({ ativa, tipo, aviso: atual.pendente ? atual.aviso : "" });
    }
    if (acao === "dex-global-reservar") {
      if (!atual.ativa || atual.pendente || atual.revisao !== revisao || tipo !== atual.tipo ||
          !tipos.includes(tipo) || typeof especie !== "string" || !/^[1-9]\d{0,5}$/.test(especie) ||
          typeof token !== "string" || !token || token.length > 80) return null;
      return salvar({ pendente: { token, especie, data: Date.now() }, aviso: "Confirmando melhoria no jogo." });
    }
    if (acao === "dex-global-finalizar") {
      if (!atual.pendente || atual.pendente.token !== token) return atual;
      if (!["confirmada", "cancelada", "incerta"].includes(resultado)) throw new Error("Confirmação inválida.");
      return salvar({
        pendente: null,
        ativa: atual.ativa && resultado !== "incerta",
        aviso: resultado === "incerta" ? "Melhoria sem confirmação. Confira o jogo antes de reativar."
          : resultado === "confirmada" ? "Última melhoria confirmada no jogo." : "",
      });
    }
    throw new Error("Operação da Pokédex desconhecida.");
  });
}

chrome.runtime.onMessage.addListener((mensagem, remetente, responder) => {
  if (mensagem?.tipo !== "multipoke:banco-hunts" || remetente.id !== chrome.runtime.id ||
      !/^https:\/\/multipoke\.io\/jogar\/?(?:[?#].*)?$/.test(remetente.url ?? "")) return;

  const { acao, chave, valor } = mensagem;
  async function executar() {
    if (["dex-global-ler", "dex-global-configurar", "dex-global-reservar", "dex-global-finalizar"].includes(acao)) return configurarPokedex(mensagem);
    switch (acao) {
      case "ler-cache":
      case "salvar-cache": {
        if (typeof chave !== "string" || !/^v1\/[\w/-]{1,100}$/.test(chave)) throw new Error("Chave de catálogo inválida.");
        if (acao === "ler-cache") {
          const ficha = await transacaoHunts(["catalogo"], "readonly", transacao =>
            pedidoHunts(transacao.objectStore("catalogo").get(chave)));
          return ficha?.expira > Date.now() ? ficha.valor : null;
        }
        const horas = chave === "v1/indice" ? 1 : chave === "v1/xp" ? 24 : 6;
        await transacaoHunts(["catalogo"], "readwrite", transacao => pedidoHunts(transacao.objectStore("catalogo")
          .put({ chave, valor, expira: Date.now() + horas * 3600_000 })));
        return true;
      }
      case "historico": return lerHistoricoHunts(mensagem.equipe);
      case "salvar": return salvarAmostrasHunts(mensagem.amostras);
      case "exportar": return exportarHistoricoHunts();
      default: throw new Error("Operação de hunts desconhecida.");
    }
  }
  executar().then(dados => responder({ ok: true, dados }), erro =>
    responder({ ok: false, erro: erro.message }));
  return true;
});

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const fonte = arquivo => fs.readFileSync(path.join(__dirname, "..", arquivo), "utf8");
const trava = { locks: { request: async (nome, opcoes, executar) => executar({}) } };
const copiar = valor => JSON.parse(JSON.stringify(valor));

test("renda da ficha e moedas do Registro usam as fontes atuais e aceitam zero", () => {
  const c = vm.createContext({});
  vm.runInContext(fonte("src/hunts/analise-hunts.js"), c);
  const decimal = valor => Number(valor?.replaceAll(".", "").replace(",", "."));
  assert.equal(c.lerRendaPorAbateHunt(new Map([["Renda bruta / abate", "33,4 Pokédollars"]]), [], decimal), 33.4);
  assert.equal(c.lerRendaPorAbateHunt(new Map(), ["Renda bruta média: 8,5 Pokédollars por abate, somando moedas."], decimal), 8.5);
  const moeda = (...notas) => c.lerMoedasDoRegistro({ querySelectorAll: seletor => {
    assert.equal(seletor, ".ha-detail-note");
    return notas.map(textContent => ({ textContent }));
  } }, valor => Number(valor.replaceAll(".", "")));
  assert.equal(moeda("Valor de capturas ainda em estoque.", "Bruto inclui $ 1.240 em moedas."), 1240);
  assert.equal(moeda("Bruto inclui $ 0 em moedas."), 0);
  assert(Number.isNaN(moeda("Nenhum drop registrado.")));
});

test("a projeção usa o total nativo da guilda e aplica o valor informado só para VIP", () => {
  let vip = true;
  let resumo;
  const document = {
    querySelector: seletor => seletor.includes("#xp-summary") ? resumo : null,
    querySelectorAll: () => [],
    getElementById: () => ({ dataset: { active: String(vip) } }),
  };
  const c = vm.createContext({ document });
  vm.runInContext(fonte("src/hunts/analise-hunts.js"), c);
  resumo = { textContent: "+25%" };
  assert.equal(c.lerBonusHunts(10).guilda, 1.25);
  resumo = undefined;
  assert.equal(c.lerBonusHunts(10).guilda, 1.1);
  assert.equal(c.lerBonusHunts(40).guilda, 1);
  vip = false;
  assert.equal(c.lerBonusHunts(10).guilda, 1);
});

test("o banco conserva o formato legado e nunca usa drops como renda em moedas", async () => {
  const c = vm.createContext({ chrome: { runtime: { onMessage: { addListener() {} } } } });
  vm.runInContext(fonte("src/background/banco-hunts.js"), c);
  const equipe = JSON.stringify(["Treinador", [["p1", "Pikachu"]]]);
  const base = { equipe, area: "kanto-30b", hunt: "Viridian", segundos: 300, xp: 150, abates: 5, legado: false };
  const anterior = { ...base, id: "anterior", contexto: '["equipe",1]', data: 1, drops: 200 };
  const atual = { ...base, id: "atual", contexto: '["equipe",2]', data: 2, renda: 25 };
  assert(c.amostraValidaHunt(anterior));
  assert(c.amostraValidaHunt(atual));
  assert(!c.amostraValidaHunt({ ...atual, drops: 200 }));
  assert(!c.amostraValidaHunt({ ...atual, renda: null }));
  assert.deepEqual(copiar(c.taxasHunts([atual, anterior])), { xp: 1800, abatesHora: 60, drops: 2400, renda: 300 });
  const lojas = new Map(["medicoes", "recordes"].map(chave => [chave, new Map()]));
  c.pedidoHunts = valor => Promise.resolve(valor);
  c.transacaoHunts = (nomes, modo, executar) => executar({
    objectStore(nome) {
      const dados = lojas.get(nome);
      const chave = item => JSON.stringify(nome === "medicoes" ? [item.equipe, item.contexto, item.area] : [item.equipe, item.area]);
      const listar = () => [...dados.values()];
      return { get: id => dados.get(JSON.stringify(id)), put: item => dados.set(chave(item), item),
        getAll: listar, index: () => ({ getAll: nome => listar().filter(item => item.equipe === nome) }) };
    },
  });
  await c.salvarAmostrasHunts([anterior, atual]);
  const backup = await c.exportarHistoricoHunts();
  assert.equal(backup.versao, 2);
  await c.salvarAmostrasHunts(backup.amostras);
  const historico = await c.lerHistoricoHunts(equipe);
  assert.equal(historico.recordes[0].drops.drops, 2400);
  assert.equal(historico.recordes[0].renda.renda, 300);
  assert.equal(historico.rendimentos[0].renda, 300);
  assert.equal((await c.exportarHistoricoHunts()).amostras.length, 2);
});

test("o Grind lê grupos fechados e confirma a favorita elegível de maior nível", async () => {
  const campos = { "troca-status": {}, painel: { getRootNode: () => ({}) },
    "troca-alternar": { addEventListener: (evento, executar) => { campos.iniciar = executar; } } };
  const regioes = [{}];
  const menu = {};
  const acessiveis = {};
  let aberto = false;
  let grupoAberto = false;
  let aberturas = 0;
  let entrada;
  const grupo = {
    dataset: { huntGroupToggle: "outras" },
    getAttribute: atributo => atributo === "aria-expanded" ? String(grupoAberto) : null,
    closest: () => null,
    click: () => { grupoAberto = !grupoAberto; if (grupoAberto) aberturas++; },
  };
  const nada = () => null;
  const hunt = (slug, nivel, favorita, { grupo, bloqueada } = {}) => ({
    dataset: { locked: "false", teamBlocked: String(Boolean(bloqueada)) },
    closest: seletor => seletor === "[data-hunt-group]" && grupo ? { dataset: { huntGroup: grupo } } : null,
    querySelector: seletor => {
      if (seletor === "[data-hunt-slug]") return { dataset: { huntSlug: slug } };
      if (seletor === ".hunt-destination-name-copy") return { textContent: slug };
      if (seletor === ".hunt-destination-level") return { textContent: "LV. " + nivel };
      return favorita ? {} : null;
    },
  });
  const c = vm.createContext({
    navigator: trava, CSS: { escape: String }, performance: { now: () => 0 },
    document: {
      hidden: false, hasFocus: () => true, addEventListener() {}, getElementById: nada,
      querySelectorAll(seletor) {
        if (seletor.startsWith("#hunt-region-tabs")) return regioes;
        if (seletor.includes("data-hunt-group-toggle")) return grupoAberto ? [] : [grupo];
        return [hunt("origem", 10), hunt("igual", 10, true), hunt("alta-sem-favorito", 20),
          ...(grupoAberto ? [hunt("favorita", 15, true, { grupo: "outras" }),
            hunt("bloqueada", 18, true, { grupo: "outras", bloqueada: true })] : [])];
      },
      querySelector(seletor) {
        if (seletor.startsWith("#nav-hunt")) return { click: () => { aberto = true; } };
        if (seletor.startsWith("#drawer-close")) return { click: () => { aberto = false; } };
        if (seletor.includes("#hunt-menu:not")) return aberto ? menu : null;
        if (seletor.startsWith("#hunt-region-tabs")) return regioes[0];
        if (seletor.includes("hunt-tab-")) return acessiveis;
        if (seletor.includes('data-hunt-group-toggle="outras"')) return grupo;
        if (seletor.includes("data-hunt-enter")) return { click: () => { entrada = seletor; } };
        if (seletor.includes('#hunt-header-state[data-active="true"]')) return {};
        return null;
      },
    },
  });
  vm.runInContext(fonte("src/hunts/troca-hunts.js"), c);
  const grind = c.criarTrocaHunts(id => campos[id], { formatar: String, treinador: () => "Treinador", podeInteragir: () => true });
  campos.iniciar();
  await grind.atualizar({ slug: "origem", segundos: 50 }, () => true);
  assert.equal(entrada, undefined);
  await grind.atualizar({ slug: "origem", segundos: 70 }, () => true);
  assert.match(entrada, /data-hunt-enter="favorita"/);
  assert.equal(aberturas, 2);
  assert.equal(grupoAberto, false);
  assert.equal(aberto, false);
  await grind.atualizar({ slug: "favorita", segundos: 1 }, () => true);
  assert.match(campos["troca-status"].textContent, /Troca confirmada/);
});

test("a rodada de hunts grava cinco minutos com zero ganho e libera o Grind", async () => {
  let agora = 0;
  const campos = new Map();
  const campo = id => {
    if (!campos.has(id)) campos.set(id, { getRootNode: () => ({}),
      addEventListener(tipo, executar) { this[tipo] = executar; },
      replaceChildren() {} });
    return campos.get(id);
  };
  const c = vm.createContext({
    Date: { now: () => agora }, navigator: trava, window: { addEventListener() {} },
    crypto: { randomUUID: () => "amostra-1" },
    document: {
      hasFocus: () => true, querySelector: seletor => seletor === "#game-shell:not([inert])" ? {} : null,
      addEventListener() {}, createDocumentFragment: () => ({ append() {} }), createElement: () => ({ append() {} }),
    },
  });
  vm.runInContext(fonte("src/hunts/testes-hunts.js"), c);
  const equipe = { chave: JSON.stringify(["Treinador", []]) };
  const estado = { equipe, contexto: '["equipe",2]', cacada: { slug: "origem", hunt: "Origem", segundos: 60, abates: 0 } };
  const medidas = [], reservas = [];
  let preparada;
  const pronta = new Promise(resolve => { preparada = resolve; });
  const testes = c.criarTestesHunts(campo, {
    formatar: String, lerEstado: () => estado, lerTotais: () => ({ xp: 0, renda: 0 }), aoSolicitar: preparada,
    trocaHunts: {
      emTroca: () => false, reservarTestes(ativa) { reservas.push(ativa); return true; },
      listarParaTeste: async () => [{ slug: "origem", nome: "Origem", nivel: 5 }],
    },
    historico: { ler: async () => ({ rendimentos: [{ area: "origem", drops: 700 }] }),
      salvar: async amostra => medidas.push(amostra) },
  });
  campo("hunt-testar").click();
  await pronta;
  for (let i = 0; i < 3; i++) await testes.atualizar(estado);
  for (let i = 0; i < 10; i++) {
    agora += 30000;
    estado.cacada.segundos += 30;
    await testes.atualizar(estado);
  }
  await testes.atualizar(estado);
  assert.equal(medidas.length, 1);
  assert.equal(medidas[0].segundos, 300);
  assert.equal(medidas[0].renda, 0);
  assert.deepEqual(reservas, [true, false]);
  assert.equal(testes.ativa(), false);
});

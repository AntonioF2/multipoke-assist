const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const fonte = arquivo => fs.readFileSync(path.join(__dirname, "..", arquivo), "utf8");

test("o acompanhamento de modo economia respeita diálogo e preferência", () => {
  let bloqueado = true;
  let tick;
  const painel = {
    isConnected: true, hidden: false, clientHeight: 150, scrollHeight: 400, scrollTop: 0,
    scrollTo({ top }) { this.scrollTop = top; }, checkVisibility: () => true,
  };
  const armazenamento = new Map();
  const c = vm.createContext({
    document: {
      documentElement: { classList: { contains: nome => nome === "economy-mode" } },
      querySelector: () => bloqueado ? {} : null, getElementById: () => painel, addEventListener() {},
    },
    window: { addEventListener() {} }, performance: { now: () => 0 },
    localStorage: { getItem: chave => armazenamento.get(chave), setItem: (chave, valor) => armazenamento.set(chave, valor) },
    setInterval: executar => { tick = executar; },
  });
  vm.runInContext(fonte("src/jogo/economia.js"), c);
  const opcao = { getRootNode: () => ({}), addEventListener(evento, executar) { this[evento] = executar; } };
  c.configurarEconomia(opcao);
  assert.equal(painel.scrollTop, 0);
  bloqueado = false;
  tick();
  assert.equal(painel.scrollTop, 250);
  opcao.checked = false;
  opcao.change();
  painel.scrollTop = 0;
  tick();
  assert.equal(painel.scrollTop, 0);
  assert.equal(armazenamento.get("multipoke.assist.acompanhar-economia"), "false");
});

test("avisos respeitam diálogo, preferência de Holo e espera entre novas tentativas", async () => {
  let agora = 0;
  let confirmar = true;
  let agendado;
  let cliques = 0;
  const botao = { matches: () => false, closest: () => null, checkVisibility: () => true, click: () => cliques++ };
  const aviso = { dataset: { noticeType: "capture", holo: "true", eventId: "1", pendingCount: "1" }, querySelector: () => botao };
  const campos = new Map();
  const campo = id => {
    if (!campos.has(id)) campos.set(id, { addEventListener(evento, executar) { this[evento] = executar; } });
    return campos.get(id);
  };
  const c = vm.createContext({
    document: {
      documentElement: {}, addEventListener() {},
      querySelector: seletor => seletor.includes("capture-notice") ? aviso : null,
      querySelectorAll: () => confirmar ? [{}] : [],
    },
    window: { addEventListener() {} }, MutationObserver: class { observe() {} },
    navigator: { locks: { request: async (nome, opcoes, executar) => executar({}) } },
    performance: { now: () => agora },
    localStorage: { getItem: () => '{"holo":false}', setItem() {} },
    setTimeout: (executar, atraso) => { agendado = { executar, atraso }; }, clearTimeout() {},
  });
  vm.runInContext(fonte("src/jogo/avisos.js"), c);
  c.configurarAvisos(campo);
  await agendado.executar();
  assert.equal(cliques, 0);
  campo("avisos-holo").checked = true;
  campo("avisos-holo").change();
  await agendado.executar();
  assert.equal(cliques, 0);
  confirmar = false;
  campo("avisos-holo").change();
  await agendado.executar();
  assert.equal(cliques, 1);
  assert.equal(agendado.atraso, 5000);
  agora = 5000;
  await agendado.executar();
  assert.equal(cliques, 2);
  assert.equal(agendado.atraso, 10000);
});

test("o catálogo de lives identifica elegibilidade e rejeita dados Twitch desatualizados", async () => {
  let payload = {
    channels: [
      { channelId: "elegivel", provider: "twitch", viewerRewardsAvailable: true },
      { channelId: "sem-recompensa", provider: "twitch", viewerRewardsAvailable: false },
      { channelId: "desatualizado", provider: "twitch", viewerRewardsAvailable: true, stale: true },
    ],
  };
  const c = vm.createContext({
    location: { origin: "https://multipoke.io", pathname: "/jogar" },
    AbortSignal,
    fetch: async url => {
      assert.equal(url, "/api/live");
      return { ok: true, json: async () => payload };
    },
  });
  const codigo = fonte("src/lives/gerenciar-lives.js");
  vm.runInContext(codigo.slice(codigo.indexOf("  async function consultarCatalogo("), codigo.indexOf("  const descricoes")), c);
  assert.deepEqual(Array.from(await c.consultarCatalogo(), canal => canal.recompensa), [true, false, false]);
  payload = { ...payload, providerStale: { twitch: true } };
  assert.equal(await c.consultarCatalogo(), null);
});

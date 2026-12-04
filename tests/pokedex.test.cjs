const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const fonte = arquivo => fs.readFileSync(path.join(__dirname, "..", arquivo), "utf8");

function banco(iniciais = []) {
  let agora = 0;
  const registros = new Map(iniciais.map(item => [JSON.stringify([item.treinador, item.id]), item]));
  const loja = {
    get: chave => registros.get(JSON.stringify(chave)),
    put: item => registros.set(JSON.stringify([item.treinador, item.id]), item),
  };
  const c = vm.createContext({
    Date: { now: () => agora },
    pedidoHunts: valor => Promise.resolve(valor),
    transacaoHunts: (colecoes, modo, executar) => executar({ objectStore: () => loja }),
  });
  const fonteBanco = fonte("src/background/banco-hunts.js");
  vm.runInContext(fonteBanco.slice(fonteBanco.indexOf("function configurarPokedex("), fonteBanco.indexOf("chrome.runtime.onMessage")), c);
  const acao = (nome, dados = {}, treinador = "Ash") => c.configurarPokedex({ acao: "dex-global-" + nome, treinador, ...dados });
  return { acao, registros, avancar: ms => { agora += ms; } };
}

test("as regras antigas não ativam o gasto global e a escolha é por treinador", async () => {
  const legado = { treinador: "Ash", id: "25", tipos: ["loot"], ativa: true, revisao: 4 };
  const { acao, registros } = banco([legado]);
  const inicial = await acao("ler");
  assert.equal(inicial.ativa, false);
  assert.equal(inicial.tipo, null);
  assert.equal(registros.get('["Ash","25"]'), legado);
  await assert.rejects(acao("configurar", { categoria: null, ativa: true, revisao: 0 }), /Escolha um bônus/);
  const atual = await acao("configurar", { categoria: "shiny", ativa: true, revisao: 0 });
  assert.equal(atual.tipo, "shiny");
  assert.equal((await acao("ler", {}, "Misty")).ativa, false);
  await assert.rejects(acao("configurar", { categoria: "loot", ativa: false, revisao: 0 }), /outra aba/);
});

test("a reserva global impede outro gasto e a pausa continua valendo após confirmação", async () => {
  const { acao } = banco();
  let regra = await acao("configurar", { categoria: "capture", ativa: true, revisao: 0 });
  assert.equal(await acao("reservar", { categoria: "loot", especie: "25", token: "a", revisao: regra.revisao }), null);
  regra = await acao("reservar", { categoria: "capture", especie: "25", token: "a", revisao: regra.revisao });
  assert.equal(regra.pendente.especie, "25");
  assert.equal(await acao("reservar", { categoria: "capture", especie: "1", token: "b", revisao: regra.revisao }), null);
  regra = await acao("configurar", { categoria: "capture", ativa: false, revisao: regra.revisao });
  regra = await acao("finalizar", { token: "a", resultado: "confirmada" });
  assert.equal(regra.ativa, false);
  assert.equal(regra.pendente, null);
});

test("uma confirmação incerta ou vencida pausa a regra, e um cancelamento antes do clique não gasta ponto", async () => {
  const { acao, avancar } = banco();
  let regra = await acao("configurar", { categoria: "loot", ativa: true, revisao: 0 });
  regra = await acao("reservar", { categoria: "loot", especie: "1", token: "a", revisao: regra.revisao });
  regra = await acao("finalizar", { token: "a", resultado: "cancelada" });
  assert.equal(regra.ativa, true);
  regra = await acao("reservar", { categoria: "loot", especie: "25", token: "b", revisao: regra.revisao });
  regra = await acao("finalizar", { token: "b", resultado: "incerta" });
  assert.equal(regra.ativa, false);
  assert.match(regra.aviso, /sem confirmação/);
  regra = await acao("configurar", { categoria: "loot", ativa: true, revisao: regra.revisao });
  await acao("reservar", { categoria: "loot", especie: "25", token: "c", revisao: regra.revisao });
  avancar(30000);
  regra = await acao("ler");
  assert.equal(regra.ativa, false);
  assert.equal(regra.pendente, null);
});

test("a aba usa uma única escolha e pausa ao trocar de bônus", async () => {
  class Campo {
    dataset = {};
    eventos = {};
    atributos = {};
    addEventListener(evento, callback) { this.eventos[evento] = callback; }
    setAttribute(nome, valor) { this.atributos[nome] = valor; }
  }
  const campos = new Map();
  const campo = id => {
    if (!campos.has(id)) campos.set(id, new Campo());
    return campos.get(id);
  };
  const { acao } = banco();
  const c = vm.createContext({
    document: { addEventListener() {} }, setInterval() {},
    chrome: { runtime: { sendMessage: async ({ tipo, acao: operacao, treinador, ...dados }) => {
      assert.equal(tipo, "multipoke:banco-hunts");
      const regra = await acao(operacao.slice("dex-global-".length), dados, treinador);
      return { ok: true, dados: regra };
    } } },
  });
  vm.runInContext(fonte("src/hunts/dados-hunts.js") + "\n" + fonte("src/pokemon/pokedex.js"), c);
  const atualizar = c.criarPokedexAutomatica(campo, { treinador: () => "Ash" });
  const concluir = () => new Promise(resolve => setImmediate(resolve));
  await atualizar();
  assert.equal(campo("dex-alternar").disabled, true);
  campo("dex-loot").checked = true;
  campo("dex-loot").eventos.change();
  await concluir();
  campo("dex-alternar").eventos.click();
  await concluir();
  assert.equal(campo("dex-global").dataset.ativa, "true");
  campo("dex-shiny").checked = true;
  campo("dex-shiny").eventos.change();
  await concluir();
  assert.equal((await acao("ler")).tipo, "shiny");
  assert.equal(campo("dex-loot").checked, false);
  assert.equal(campo("dex-global").dataset.ativa, "false");
});

function configurarEconomia(opcao) {
  const chave = "multipoke.assist.acompanhar-economia";
  const raiz = document.documentElement;
  let painel;
  let ultimaInteracao = -Infinity;

  function acompanhar() {
    if (!opcao.checked || document.hidden || !raiz.classList.contains("economy-mode") ||
        performance.now() - ultimaInteracao < 2000 ||
        document.querySelector("#game-shell[inert], #connection-screen:not([hidden]), #starter-overlay:not([hidden]), " +
          "#drawer.open, dialog[open], #hunt-map-overlay:not([hidden]), #analyzer-insight:not([hidden]), body.pvp-mode")) return;
    const foco = opcao.getRootNode().activeElement ?? document.activeElement;
    if (foco?.matches("input:not([type=checkbox]), select, textarea, [contenteditable='true']")) return;
    if (!painel?.isConnected) painel = document.getElementById("economy-hunt");
    if (!painel || painel.hidden || !painel.clientHeight || painel.checkVisibility({ visibilityProperty: true }) === false) return;
    const fim = painel.scrollHeight - painel.clientHeight;
    if (Math.abs(painel.scrollTop - fim) > 1) painel.scrollTo({ top: fim, behavior: "instant" });
  }

  function carregar() {
    try { opcao.checked = localStorage.getItem(chave) !== "false"; }
    catch { opcao.checked = true; }
  }

  opcao.addEventListener("change", () => {
    try { localStorage.setItem(chave, String(opcao.checked)); }
    catch { /* Mantém a escolha nesta aba. */ }
    acompanhar();
  });
  window.addEventListener("storage", evento => {
    if (evento.key === chave || evento.key === null) carregar();
  });
  for (const tipo of ["wheel", "pointerdown", "keydown"]) {
    document.addEventListener(tipo, evento => {
      if (evento.isTrusted && evento.target.closest?.("#economy-hunt")) ultimaInteracao = performance.now();
    }, { capture: true, passive: true });
  }
  carregar();
  setInterval(acompanhar, 350);
  acompanhar();
}

// Trilha sonora: toca em loop depois do primeiro toque ou tecla, com botão de liga e desliga.
window.Trilha = function (arquivo, botao) {
  const CHAVE = "forcaMusica";
  const audio = new Audio();
  audio.src = arquivo;
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.32;
  let ligada = localStorage.getItem(CHAVE) !== "0";
  let liberada = false;

  function pintar() {
    if (!botao) return;
    botao.setAttribute("aria-pressed", String(ligada));
    botao.setAttribute("aria-label", ligada ? "Música ligada" : "Música desligada");
    botao.classList.toggle("ligada", ligada && !audio.paused);
  }
  function tocar() {
    if (!ligada || document.hidden) return;
    audio.play().then(pintar).catch(pintar);
  }
  function liberar(e) {
    if (liberada) return;
    if (botao && e && botao.contains(e.target)) return;
    liberada = true;
    tocar();
  }
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, liberar, { once: false, capture: true }));
  if (botao) botao.addEventListener("click", () => {
    liberada = true;
    ligada = !ligada;
    try { localStorage.setItem(CHAVE, ligada ? "1" : "0"); } catch (e) { /* sem storage */ }
    if (ligada) tocar(); else audio.pause();
    pintar();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) audio.pause(); else if (liberada) tocar(); });
  audio.addEventListener("pause", pintar);
  audio.addEventListener("play", pintar);
  tocar();
  pintar();
  return {
    parar() { audio.pause(); },
    baixar(ms) {
      const ini = audio.volume, t0 = performance.now();
      (function passo(agora) {
        const t = Math.min(1, (agora - t0) / ms);
        audio.volume = ini * (1 - t);
        if (t < 1) requestAnimationFrame(passo); else audio.pause();
      })(t0);
    }
  };
};

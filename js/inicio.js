(function () {
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const raiz = document.documentElement;
  const capa = window.Cena(document.getElementById("cenaCapa"), { planeta: true });
  capa.pose(0, { x: -200 });

  function abrirCapa() {
    raiz.classList.add("abriu");
    if (calmo) capa.pose(3); else capa.entrar(3, 1800);
  }
  let primeira = false;
  try { primeira = !sessionStorage.getItem("forcaAbriu"); sessionStorage.setItem("forcaAbriu", "1"); } catch (e) { /* sem storage */ }
  const salto = window.Hiper.veioDoSalto();
  if ((salto || primeira) && !calmo) {
    if (salto) window.Hiper.chegar(); else window.Hiper.abrir(true);
    raiz.classList.remove("chegando");
    setTimeout(abrirCapa, 650);
  } else {
    raiz.classList.remove("chegando");
    abrirCapa();
  }

  const trilha = window.Trilha("assets/marcha-imperial.mp3", document.getElementById("musicaBtn"));

  const ir = document.getElementById("irJogo");
  try {
    const salvo = JSON.parse(localStorage.getItem("starWarsHangmanSave") || "null");
    if (salvo && (salvo.totalGames || 0) > 0) {
      document.getElementById("irTexto").textContent = `Continuar no nível ${salvo.level || 1}`;
      const r = document.getElementById("recorde");
      r.textContent = `${salvo.wins || 0} vitórias e ${salvo.totalScore || 0} pontos guardados neste navegador.`;
      r.hidden = false;
    }
  } catch (e) { /* sem progresso */ }
  ir.addEventListener("pointerenter", () => capa.acelerar(true));
  ir.addEventListener("pointerleave", () => capa.acelerar(false));
  ir.addEventListener("focus", () => capa.acelerar(true));
  ir.addEventListener("blur", () => capa.acelerar(false));
  ir.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    capa.acelerar(true);
    window.Hiper.sair(ir.getAttribute("href"), () => trilha.baixar(900));
  });

  document.querySelectorAll(".lista-etapas li").forEach(li => {
    const etapa = li.dataset.etapa;
    const c = window.Cena(li.querySelector("canvas"), { rotulos: false, regua: false });
    if (etapa === "salto") c.pose(0, { x: 150, y: 330, r: 0, esticar: 0.7, rastro: 0.8 });
    else c.pose(Number(etapa));
  });

  const arq = window.ARQUIVO;
  const lista = document.getElementById("listaArquivos");
  let total = 0;
  Object.keys(arq).forEach(k => {
    const n = arq[k].itens.length;
    total += n;
    const li = document.createElement("li");
    li.innerHTML = `<span class="qtd num">${n}</span><span>${arq[k].nome}</span>`;
    lista.appendChild(li);
  });
  document.getElementById("totalNomes").textContent = total;

  if (!calmo && "IntersectionObserver" in window) {
    const alvos = document.querySelectorAll("[data-revela]");
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("visto");
        obs.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    alvos.forEach(a => obs.observe(a));
  } else {
    document.querySelectorAll("[data-revela]").forEach(a => a.classList.add("visto"));
  }
})();

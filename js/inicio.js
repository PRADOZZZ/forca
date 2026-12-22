(function () {
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const capa = window.Cena(document.getElementById("cenaCapa"));
  if (calmo) capa.pose(3); else capa.entrar(3, 1800);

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

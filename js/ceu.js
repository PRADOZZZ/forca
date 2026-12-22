// Céu de fundo: estrelas paradas, desenhadas uma vez por tamanho de tela.
(function () {
  const tela = document.getElementById("ceu");
  if (!tela) return;
  const ctx = tela.getContext("2d");

  function aleatorio(semente) {
    let s = semente >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function desenhar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    tela.width = Math.round(w * dpr);
    tela.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const r = aleatorio(1977);
    const total = Math.round((w * h) / 2600);
    for (let i = 0; i < total; i++) {
      const x = r() * w, y = r() * h;
      const forte = r() < 0.06;
      const raio = forte ? 0.9 + r() * 0.8 : 0.35 + r() * 0.55;
      const luz = forte ? 0.85 : 0.18 + r() * 0.5;
      const tom = r();
      ctx.fillStyle = tom < 0.08 ? `rgba(255,214,150,${luz})` : tom < 0.14 ? `rgba(170,200,255,${luz})` : `rgba(236,232,222,${luz})`;
      ctx.beginPath();
      ctx.arc(x, y, raio, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let espera;
  let largura = window.innerWidth, altura = window.innerHeight;
  window.addEventListener("resize", () => {
    if (window.innerWidth === largura && window.innerHeight <= altura) return;
    largura = window.innerWidth;
    altura = Math.max(altura, window.innerHeight);
    clearTimeout(espera);
    espera = setTimeout(desenhar, 150);
  });
  desenhar();
})();

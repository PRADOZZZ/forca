// Salto para o hiperespaço em tela cheia: a ida (sair) e a chegada (chegar).
window.Hiper = (function () {
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)");
  let tela = null, ctx = null, quadro = null;
  const estrelas = [];

  function preparar() {
    if (!tela) {
      tela = document.createElement("canvas");
      tela.className = "hiper";
      tela.setAttribute("aria-hidden", "true");
      document.body.appendChild(tela);
      ctx = tela.getContext("2d");
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(innerWidth * dpr);
    tela.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!estrelas.length) {
      for (let i = 0; i < 420; i++) {
        const a = Math.random() * Math.PI * 2, r = 0.04 + Math.pow(Math.random(), 0.7) * 1.2;
        estrelas.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0.15 + Math.random() * 0.85, t: Math.random() });
      }
    }
    tela.style.opacity = "1";
    tela.hidden = false;
  }

  function cor(s, alfa) {
    return s.t < 0.12 ? `rgba(170,205,255,${alfa})` : s.t < 0.18 ? `rgba(255,220,160,${alfa})` : `rgba(238,234,224,${alfa})`;
  }

  // k: comprimento do rastro (0 = ponto, 1 = linha longa); fundo: opacidade do fundo escuro
  function desenhar(k, fundo, avanco) {
    const w = innerWidth, h = innerHeight, cx = w / 2, cy = h * 0.46, f = Math.max(w, h) * 0.5;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = `rgba(7,8,13,${fundo})`;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = "round";
    estrelas.forEach(s => {
      const z = Math.max(0.05, s.z - avanco * 0.12);
      const z2 = Math.min(1.6, z + 0.02 + k * 0.9);
      const x1 = cx + (s.x / z) * f, y1 = cy + (s.y / z) * f;
      const x2 = cx + (s.x / z2) * f, y2 = cy + (s.y / z2) * f;
      ctx.strokeStyle = cor(s, Math.min(1, 0.35 + (1 - z) * 0.9));
      ctx.lineWidth = Math.min(2.6, 0.6 + (1 - z) * 2.2);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    });
  }

  function rodar(ms, passo, fim) {
    cancelAnimationFrame(quadro);
    const ini = performance.now();
    function vai(agora) {
      const t = Math.min(1, (agora - ini) / ms);
      passo(t);
      if (t < 1) quadro = requestAnimationFrame(vai);
      else if (fim) fim();
    }
    quadro = requestAnimationFrame(vai);
  }

  function sair(destino, ao) {
    if (calmo.matches) { if (ao) ao(); location.href = destino; return; }
    preparar();
    if (ao) ao();
    try { sessionStorage.setItem("forcaHiper", "1"); } catch (e) { /* sem storage */ }
    rodar(1150, t => {
      const segura = Math.min(1, t / 0.3);
      const puxa = t < 0.3 ? 0 : Math.pow((t - 0.3) / 0.7, 2.4);
      desenhar(puxa, Math.min(1, segura * 0.9 + puxa), t * 6 + puxa * 4);
    }, () => { location.href = destino; });
  }

  function veioDoSalto() {
    try { return sessionStorage.getItem("forcaHiper") === "1"; } catch (e) { return false; }
  }

  function chegar(fim) {
    let veio = false;
    try { veio = sessionStorage.getItem("forcaHiper") === "1"; sessionStorage.removeItem("forcaHiper"); } catch (e) { /* sem storage */ }
    return abrir(veio, fim);
  }

  function abrir(mostrar, fim) {
    if (!mostrar || calmo.matches) { if (fim) fim(); return false; }
    preparar();
    desenhar(1, 1, 0);
    rodar(1300, t => {
      const k = Math.pow(1 - t, 2.2);
      desenhar(k, t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45, 0);
      tela.style.opacity = String(t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3);
    }, () => {
      tela.hidden = true;
      if (fim) fim();
    });
    return true;
  }

  return { sair, chegar, abrir, veioDoSalto };
})();

// A Forca Imperial: uma torre de captura que se monta a cada erro
// e puxa a nave do jogador. Desenho em canvas, coordenadas 1000 x 600.
(function () {
  const W = 1000, H = 600;
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)");

  const CASCO = "#151925", CASCO_LINHA = "#343b52", APAGADO = "#4a5170", TEXTO = "#ece6d8", TEXTO_2 = "#a7adbf";

  // posição da nave por número de erros
  const ROTA = [
    { x: 300, y: 462, r: -3 }, { x: 330, y: 456, r: -2 }, { x: 362, y: 449, r: -1 },
    { x: 402, y: 440, r: 1 }, { x: 452, y: 426, r: 3 }, { x: 524, y: 404, r: 6 }, { x: 572, y: 372, r: 9 }
  ];
  const DISTANCIA = ["12,0", "9,6", "7,1", "5,0", "3,2", "1,4", "0,0"];

  function suave(t) { return 1 - Math.pow(1 - t, 3); }
  function troca(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }

  function Cena(tela, opcoes) {
    const op = Object.assign({ rotulos: true, regua: true, planeta: false }, opcoes || {});
    const ctx = tela.getContext("2d");
    let acento = op.acento || "#eec55a";
    let escala = 1, css = 1, ox = 0, oy = 0;
    let estado = { partes: [0, 0, 0, 0, 0, 0], x: ROTA[0].x, y: ROTA[0].y, r: ROTA[0].r, esticar: 0, alfa: 1, rastro: 0, corte: 0 };
    let motor = 0, motorQuadro = null;
    let erros = 0;
    let quadro = null;
    const riscos = [];
    (function () {
      let s = 66;
      const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 140; i++) riscos.push({ x: r() * W, y: r() * H, v: 0.4 + r() * 0.9 });
    })();

    function medir() {
      const caixa = tela.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      tela.width = Math.max(1, Math.round(caixa.width * dpr));
      tela.height = Math.max(1, Math.round(caixa.height * dpr));
      escala = Math.min(tela.width / W, tela.height / H);
      ox = tela.width - W * escala;
      oy = (tela.height - H * escala) / 2;
      css = escala / dpr;
      desenhar();
    }

    function caminho(pontos) {
      ctx.beginPath();
      ctx.moveTo(pontos[0][0], pontos[0][1]);
      for (let i = 1; i < pontos.length; i++) ctx.lineTo(pontos[i][0], pontos[i][1]);
      ctx.closePath();
    }

    function traco(px) { return px / Math.max(css, 0.45); }

    function rotulo(texto, x, y, lx, ly, cor) {
      if (!op.rotulos) return;
      const tamanho = Math.max(11, 13 * css) / css;
      ctx.save();
      ctx.strokeStyle = cor || TEXTO_2;
      ctx.lineWidth = traco(1);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(lx, ly);
      ctx.lineTo(lx + (lx < x ? -tamanho * 1.2 : tamanho * 1.2), ly);
      ctx.stroke();
      ctx.fillStyle = cor || TEXTO_2;
      ctx.beginPath();
      ctx.arc(x, y, traco(2.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 ${tamanho}px "Barlow SC", "Arial Narrow", sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = lx < x ? "right" : "left";
      ctx.fillText(texto.toUpperCase(), lx + (lx < x ? -tamanho * 1.5 : tamanho * 1.5), ly);
      ctx.restore();
    }

    function casco() {
      ctx.fillStyle = CASCO;
      caminho([[600, -2], [1002, -2], [1002, 150], [910, 168], [780, 150], [690, 78]]);
      ctx.fill();
      ctx.strokeStyle = CASCO_LINHA;
      ctx.lineWidth = traco(1.2);
      ctx.stroke();
      ctx.beginPath();
      [[650, 40, 1002, 40], [700, 82, 1002, 82], [760, 124, 1002, 124]].forEach(l => { ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); });
      [[760, 0, 760, 40], [860, 0, 860, 82], [940, 40, 940, 124], [820, 82, 820, 124]].forEach(l => { ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); });
      ctx.stroke();
      ctx.fillStyle = CASCO_LINHA;
      for (let i = 0; i < 6; i++) ctx.fillRect(880 + i * 16, 96, 8, 5);
    }

    function trelica(x1, y1, x2, y2, largura, t) {
      if (t <= 0) return;
      const vertical = x1 === x2;
      const xf = mix(x1, x2, t), yf = mix(y1, y2, t);
      ctx.save();
      ctx.lineWidth = traco(1.6);
      ctx.strokeStyle = acento;
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(x1 - largura, y1); ctx.lineTo(xf - largura, yf);
        ctx.moveTo(x1 + largura, y1); ctx.lineTo(xf + largura, yf);
        const passo = largura * 1.6;
        for (let y = y1, k = 0; y + passo <= yf + 0.1; y += passo, k++) {
          ctx.moveTo(x1 + (k % 2 ? largura : -largura), y);
          ctx.lineTo(x1 + (k % 2 ? -largura : largura), y + passo);
        }
      } else {
        ctx.moveTo(x1, y1 - largura); ctx.lineTo(xf, yf - largura);
        ctx.moveTo(x1, y1 + largura); ctx.lineTo(xf, yf + largura);
        const passo = largura * 1.6;
        const dir = x2 < x1 ? -1 : 1;
        for (let x = x1, k = 0; (x2 - x) * dir >= 0 && Math.abs(x - x1) + passo <= Math.abs(xf - x1) + 0.1; x += passo * dir, k++) {
          ctx.moveTo(x, y1 + (k % 2 ? largura : -largura));
          ctx.lineTo(x + passo * dir, y1 + (k % 2 ? -largura : largura));
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    function garra(x, y, fechar, t) {
      ctx.save();
      ctx.globalAlpha = t;
      ctx.strokeStyle = acento;
      ctx.fillStyle = CASCO;
      ctx.lineWidth = traco(2);
      ctx.beginPath();
      ctx.rect(x - 16, y - 8, 32, 12);
      ctx.fill(); ctx.stroke();
      const abre = mix(24, 6, fechar);
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 4); ctx.lineTo(x - abre, y + 22); ctx.lineTo(x - abre + 8, y + 32);
      ctx.moveTo(x + 12, y + 4); ctx.lineTo(x + abre, y + 22); ctx.lineTo(x + abre - 8, y + 32);
      ctx.stroke();
      ctx.restore();
    }

    function nave(x, y, r, esticar, alfa) {
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.translate(x, y);
      ctx.rotate((r * Math.PI) / 180);
      ctx.scale(1 + esticar * 1.6, 1 - esticar * 0.35);
      ctx.lineJoin = "round";
      ctx.lineWidth = traco(1.6);
      ctx.fillStyle = "#1b2030";
      ctx.strokeStyle = TEXTO;
      caminho([[10, -18], [26, -42], [42, -42], [38, -18]]);
      ctx.fill(); ctx.stroke();
      caminho([[46, -27], [80, -27], [80, -13], [46, -13]]);
      ctx.fill(); ctx.stroke();
      caminho([[46, 12], [76, 12], [76, 24], [46, 24]]);
      ctx.fill(); ctx.stroke();
      caminho([[-80, 2], [-30, -16], [44, -20], [64, -9], [64, 11], [44, 20], [-30, 15]]);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-30, -16); ctx.lineTo(-30, 15);
      ctx.moveTo(12, -19); ctx.lineTo(12, 18);
      ctx.moveTo(-30, 0); ctx.lineTo(64, 0);
      ctx.lineWidth = traco(1);
      ctx.strokeStyle = TEXTO_2;
      ctx.stroke();
      ctx.fillStyle = TEXTO;
      caminho([[-52, -4], [-34, -12], [-24, -12], [-26, -3]]);
      ctx.fill();
      ctx.fillStyle = acento;
      ctx.fillRect(80, -24, 4 + motor * 30, 8);
      ctx.fillRect(76, 15, 4 + motor * 24, 6);
      ctx.restore();
    }

    function raio(xg, yg, xn, yn, t) {
      if (t <= 0) return;
      ctx.save();
      ctx.globalAlpha = 0.16 * t;
      ctx.fillStyle = acento;
      caminho([[xg - 10, yg + 30], [xg + 10, yg + 30], [xn + 70, yn + 30], [xn - 70, yn + 30]]);
      ctx.fill();
      ctx.globalAlpha = 0.7 * t;
      ctx.strokeStyle = acento;
      ctx.lineWidth = traco(1);
      ctx.setLineDash([traco(5), traco(7)]);
      ctx.beginPath();
      ctx.moveTo(xg - 10, yg + 30); ctx.lineTo(xn - 70, yn + 30);
      ctx.moveTo(xg + 10, yg + 30); ctx.lineTo(xn + 70, yn + 30);
      ctx.stroke();
      ctx.restore();
    }

    function planeta() {
      if (!op.planeta) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(1150, 1170, 860, 0, Math.PI * 2);
      ctx.fillStyle = "#0d111d";
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = "#232a3e";
      ctx.lineWidth = traco(1);
      [0.18, 0.38, 0.62].forEach(k => {
        ctx.beginPath();
        ctx.ellipse(1150, 1170, 860, 860 * k, -0.18, Math.PI, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(1150, 1170, 860, Math.PI * 1.1, Math.PI * 1.6);
      ctx.strokeStyle = "#5d6886";
      ctx.lineWidth = traco(1.4);
      ctx.stroke();
      ctx.restore();
    }

    function regua() {
      if (!op.regua) return;
      ctx.save();
      ctx.strokeStyle = CASCO_LINHA;
      ctx.lineWidth = traco(1);
      const m = 18, c = 22;
      ctx.beginPath();
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
        ctx.moveTo(x + c * sx, y); ctx.lineTo(x, y); ctx.lineTo(x, y + c * sy);
      });
      for (let x = 60; x <= 560; x += 20) {
        const alto = x % 100 === 0 ? 10 : 5;
        ctx.moveTo(x, H - m); ctx.lineTo(x, H - m - alto);
      }
      ctx.stroke();
      const tamanho = Math.max(11, 12 * css) / css;
      ctx.font = `600 ${tamanho}px "Barlow SC", "Arial Narrow", sans-serif`;
      ctx.fillStyle = TEXTO_2;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.fillText("DISTÂNCIA DO CASCO  " + DISTANCIA[erros] + " KM", 60, H - m - 16);
      ctx.restore();
    }

    function desenhar() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, tela.width, tela.height);
      ctx.setTransform(escala, 0, 0, escala, ox, oy);
      const p = estado.partes;

      if (estado.rastro > 0) {
        ctx.save();
        ctx.strokeStyle = TEXTO;
        ctx.lineWidth = traco(1.2);
        const fx = 120, fy = 300;
        riscos.forEach(s => {
          const dx = s.x - fx, dy = s.y - fy;
          const k = estado.rastro * s.v * 0.45;
          ctx.globalAlpha = Math.min(1, estado.rastro * 1.4) * (0.35 + s.v * 0.4);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + dx * k, s.y + dy * k);
          ctx.stroke();
        });
        ctx.restore();
      }

      planeta();
      regua();
      casco();

      // 1 plataforma
      if (p[0] > 0) {
        ctx.save();
        ctx.globalAlpha = p[0];
        ctx.fillStyle = CASCO;
        ctx.strokeStyle = acento;
        ctx.lineWidth = traco(1.6);
        ctx.beginPath();
        ctx.rect(mix(860, 800, p[0]), 152, mix(0, 120, p[0]), 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = acento;
        for (let i = 0; i < 5; i++) ctx.fillRect(812 + i * 24, 159, 4, 4);
        ctx.restore();
        rotulo("Plataforma", 806, 161, 730, 118);
      }
      // 2 torre
      trelica(860, 170, 860, 262, 9, p[1]);
      if (p[1] >= 1) rotulo("Torre", 851, 215, 800, 215);
      // 3 braço
      trelica(860, 262, 574, 262, 9, p[2]);
      if (p[2] >= 1) rotulo("Braço de captura", 650, 262, 610, 215);
      // 4 cabo e garra
      if (p[3] > 0) {
        const fim = mix(272, 318, p[3]);
        ctx.save();
        ctx.strokeStyle = acento;
        ctx.lineWidth = traco(2);
        ctx.beginPath();
        ctx.moveTo(574, 271); ctx.lineTo(574, fim);
        ctx.stroke();
        ctx.restore();
        garra(574, fim + 8, p[5], p[3]);
        if (estado.corte > 0) {
          ctx.save();
          ctx.globalAlpha = estado.corte;
          ctx.strokeStyle = TEXTO;
          ctx.lineWidth = traco(3);
          ctx.beginPath();
          ctx.moveTo(530, 310); ctx.lineTo(620, 276);
          ctx.stroke();
          ctx.restore();
        }
      }
      // 5 raio trator
      raio(574, 300, estado.x, estado.y, p[4]);
      if (p[4] >= 1 && p[5] < 1) rotulo("Raio trator", 600, 352, 690, 352, acento);

      nave(estado.x, estado.y, estado.r, estado.esticar, estado.alfa);
      if (op.rotulos && estado.alfa > 0.9 && estado.esticar === 0 && p[5] < 1) {
        rotulo("Sua nave", estado.x - 40, estado.y + 18, estado.x - 110, estado.y + 70, TEXTO);
      }
      if (p[5] >= 1) rotulo("Capturada", 590, 395, 690, 430, acento);
    }

    function alvo(n) {
      const partes = [0, 1, 2, 3, 4, 5].map(i => (i < n ? 1 : 0));
      const pos = ROTA[Math.min(n, 6)];
      return { partes, x: pos.x, y: pos.y, r: pos.r };
    }

    function animar(de, para, ms, curva, fim) {
      cancelAnimationFrame(quadro);
      if (calmo.matches || ms <= 0) {
        Object.assign(estado, para(1));
        desenhar();
        if (fim) fim();
        return;
      }
      const inicio = performance.now();
      function passo(agora) {
        const t = Math.min(1, (agora - inicio) / ms);
        Object.assign(estado, para(curva(t)));
        desenhar();
        if (t < 1) quadro = requestAnimationFrame(passo);
        else if (fim) fim();
      }
      quadro = requestAnimationFrame(passo);
    }

    function ir(n, animado) {
      const antes = JSON.parse(JSON.stringify(estado));
      const depois = alvo(n);
      erros = n;
      const ms = animado === false ? 0 : 650;
      animar(antes, t => ({
        partes: antes.partes.map((v, i) => mix(v, depois.partes[i], t)),
        x: mix(antes.x, depois.x, t), y: mix(antes.y, depois.y, t), r: mix(antes.r, depois.r, t),
        esticar: mix(antes.esticar, 0, t), alfa: mix(antes.alfa, 1, t), rastro: mix(antes.rastro, 0, t)
      }), ms, troca);
    }

    function entrar(n, ms) {
      const depois = alvo(n);
      erros = n;
      estado = { partes: [0, 0, 0, 0, 0, 0], x: -120, y: depois.y + 30, r: -8, esticar: 0, alfa: 1, rastro: 0, corte: 0 };
      const duracao = ms || 1400;
      animar(null, t => {
        const k = suave(t);
        return {
          x: mix(-120, depois.x, k), y: mix(depois.y + 30, depois.y, k), r: mix(-8, depois.r, k),
          partes: depois.partes.map((v, i) => v * Math.max(0, Math.min(1, (t - 0.25 - i * 0.14) / 0.3)))
        };
      }, duracao, x => x);
    }

    function salto(fim) {
      const de = { x: estado.x, y: estado.y, r: estado.r };
      animar(null, t => {
        const recuo = t < 0.25 ? suave(t / 0.25) : 1;
        const vai = t < 0.25 ? 0 : Math.pow((t - 0.25) / 0.75, 2.2);
        return {
          x: de.x + 14 * recuo - vai * (de.x + 260), y: mix(de.y, 300, vai * 0.4), r: mix(de.r, 0, recuo),
          esticar: Math.min(1, vai * 1.4), rastro: t < 0.85 ? Math.min(1, t * 1.5) : (1 - t) / 0.15 * 1,
          alfa: vai > 0.85 ? 1 - (vai - 0.85) / 0.15 : 1
        };
      }, 1300, x => x, fim);
    }

    function corte(n) {
      animar(null, t => ({ corte: t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7 }), 420, x => x, () => {
        estado.corte = 0;
        ir(n);
      });
    }

    function cor(hex) { acento = hex; desenhar(); }

    function acelerar(ligar) {
      cancelAnimationFrame(motorQuadro);
      const de = motor, para = ligar ? 1 : 0, ini = performance.now();
      if (calmo.matches) { motor = para; desenhar(); return; }
      (function passo(agora) {
        const t = Math.min(1, (agora - ini) / 260);
        motor = mix(de, para, suave(t));
        desenhar();
        if (t < 1) motorQuadro = requestAnimationFrame(passo);
      })(ini);
    }

    function pose(n, extra) {
      cancelAnimationFrame(quadro);
      erros = Math.min(n, 6);
      estado = Object.assign({ esticar: 0, alfa: 1, rastro: 0, corte: 0 }, alvo(n), extra || {});
      desenhar();
    }

    if ("ResizeObserver" in window) new ResizeObserver(medir).observe(tela);
    else window.addEventListener("resize", medir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenhar);
    medir();

    return { ir, entrar, pose, acelerar, salto, corte, cor, desenhar, get erros() { return erros; } };
  }

  window.Cena = Cena;
})();

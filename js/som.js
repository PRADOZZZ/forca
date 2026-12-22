// Sons sintetizados na hora (Web Audio), sem arquivos de áudio.
window.Som = (function () {
  let ctx = null;
  let ligado = true;

  function abrir() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tom(freq, ini, dur, tipo, vol, ate) {
    const a = abrir(); if (!a) return;
    const t0 = a.currentTime + ini;
    const o = a.createOscillator(), g = a.createGain();
    o.type = tipo || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function ruido(ini, dur, freq, vol, q) {
    const a = abrir(); if (!a) return;
    const t0 = a.currentTime + ini;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = buf;
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q || 1;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(a.destination);
    s.start(t0); s.stop(t0 + dur);
  }

  const sons = {
    tecla: () => tom(1400, 0, 0.035, "square", 0.025),
    certo: () => { tom(660, 0, 0.09, "triangle", 0.11); tom(990, 0.07, 0.14, "triangle", 0.1); },
    errado: () => { tom(140, 0, 0.22, "sawtooth", 0.07, 90); },
    vitoria: () => { [523, 659, 784, 1046].forEach((f, i) => tom(f, i * 0.09, 0.28, "triangle", 0.09)); ruido(0.3, 0.9, 900, 0.05, 0.6); },
    derrota: () => { [392, 330, 262, 196].forEach((f, i) => tom(f, i * 0.16, 0.34, "sawtooth", 0.05)); },
    sabre: () => { tom(110, 0, 0.45, "sawtooth", 0.06, 220); tom(220, 0.02, 0.4, "sine", 0.05, 160); },
    droide: () => { [1800, 2400, 1500, 2900, 2100].forEach((f, i) => tom(f, i * 0.06, 0.07, "sine", 0.05, f * (i % 2 ? 0.7 : 1.3))); },
    respiro: () => { ruido(0, 0.9, 420, 0.08, 2.5); ruido(1.0, 1.1, 300, 0.07, 2.5); }
  };

  return {
    tocar(nome) { if (ligado && sons[nome]) { try { sons[nome](); } catch (e) { /* sem áudio */ } } },
    set ligado(v) { ligado = !!v; },
    get ligado() { return ligado; }
  };
})();

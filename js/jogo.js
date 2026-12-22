(function () {
  const ARQ = window.ARQUIVO;
  const som = window.Som;
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHAVE = "starWarsHangmanSave";
  const MAX = 6;
  const TEMPO = 60;

  const TEMAS = {
    classico: { nome: "Clássico", cor: "#eec55a" },
    imperio: { nome: "Império", cor: "#e5483f" },
    rebelde: { nome: "Rebelde", cor: "#5cc6e0" },
    jedi: { nome: "Jedi", cor: "#7bd88a" }
  };

  const CONQUISTAS = [
    { id: "first_win", nome: "Padawan", desc: "Vença o primeiro jogo", xp: 50 },
    { id: "ten_wins", nome: "Cavaleiro Jedi", desc: "Vença 10 jogos", xp: 200 },
    { id: "perfect_game", nome: "Mestre Jedi", desc: "Vença sem errar nenhuma letra", xp: 300 },
    { id: "fast_win", nome: "Jedi veloz", desc: "Vença em menos de 30 segundos", xp: 150 },
    { id: "high_score", nome: "Lenda Jedi", desc: "Chegue a 1000 pontos", xp: 500 },
    { id: "all_categories", nome: "Conselho Jedi", desc: "Jogue as seis categorias", xp: 400 },
    { id: "powerup_master", nome: "Mestre da Força", desc: "Use os quatro poderes", xp: 250 },
    { id: "streak_5", nome: "Mestre da guerra", desc: "Vença 5 seguidas", xp: 350 },
    { id: "empire_master", nome: "Lorde Sith", desc: "Vença 5 vezes no tema Império", xp: 400 },
    { id: "jedi_master", nome: "Grão-mestre", desc: "Vença 5 vezes no tema Jedi", xp: 400 }
  ];

  const MISSOES = [
    { id: 1, nome: "Tatooine", desc: "Acerte 5 palavras fáceis", premio: "Sabre de luz", total: 5, xp: 100 },
    { id: 2, nome: "Estrela da Morte", desc: "Acerte 3 palavras difíceis", premio: "Millennium Falcon", total: 3, xp: 200 },
    { id: 3, nome: "Hoth", desc: "Ganhe 500 pontos no total", premio: "Título de mestre", total: 500, xp: 300 },
    { id: 4, nome: "Endor", desc: "Use 5 poderes", premio: "Armadura ewok", total: 5, xp: 150 },
    { id: 5, nome: "Coruscant", desc: "Jogue as seis categorias", premio: "Cidadania galáctica", total: 6, xp: 400 }
  ];

  const $ = id => document.getElementById(id);
  const el = {
    palavra: $("palavra"), teclado: $("teclado"), categoria: $("categoria"), dica: $("dica"), dicaExtra: $("dicaExtra"),
    tentativas: $("tentativas"), tempo: $("tempo"), vitorias: $("vitorias"), derrotas: $("derrotas"),
    precisao: $("precisao"), sequencia: $("sequencia"), nivel: $("nivel"), xpBarra: $("xpBarra"), xpTexto: $("xpTexto"),
    pontos: $("pontos"), som: $("somBtn"), registro: $("registro"), registroBtn: $("registroBtn"),
    conquistas: $("conquistas"), missoes: $("missoes"), resultado: $("resultado"), aviso: $("aviso"), cena: $("cena")
  };

  const cena = window.Cena(el.cena);

  // ---------- estado ----------
  function novoSalvo() {
    return {
      totalScore: 0, level: 1, xp: 0, xpToNextLevel: 100, wins: 0, losses: 0, totalGames: 0,
      totalGuesses: 0, totalCorrectGuesses: 0, currentStreak: 0, bestStreak: 0,
      unlockedAchievements: [], missionsDone: [], currentTheme: "classico", soundsEnabled: true,
      earnedTotal: 0, easyWins: 0, hardWins: 0, powerupsUsed: 0, powerupTypes: [], categoriesPlayed: [],
      winsByTheme: {}
    };
  }
  const TEMA_ANTIGO = { classic: "classico", empire: "imperio", rebel: "rebelde", jedi: "jedi" };

  let salvo = novoSalvo();
  try {
    const lido = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (lido) {
      salvo = Object.assign(novoSalvo(), lido);
      salvo.currentTheme = TEMA_ANTIGO[salvo.currentTheme] || (TEMAS[salvo.currentTheme] ? salvo.currentTheme : "classico");
      if (!Array.isArray(salvo.missionsDone)) salvo.missionsDone = [];
    }
  } catch (e) { salvo = novoSalvo(); }

  function guardar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch (e) { /* modo privado */ }
  }

  const rodada = {
    item: null, cat: "", alvo: "", certas: new Set(), erradas: [], tentativas: MAX, tempo: TEMPO,
    ativa: false, relogio: null, ultima: ""
  };

  // ---------- utilidades ----------
  const base = c => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const ehLetra = c => /^[A-Z]$/.test(base(c));
  function letrasDe(palavra) {
    const s = new Set();
    for (const c of palavra) if (ehLetra(c)) s.add(base(c));
    return s;
  }

  let avisoTimer;
  function avisar(texto) {
    el.aviso.textContent = texto;
    el.aviso.classList.add("ativo");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => el.aviso.classList.remove("ativo"), 3200);
  }

  // ---------- teclado ----------
  const FILEIRAS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  FILEIRAS.forEach(f => {
    const linha = document.createElement("div");
    linha.className = "fileira";
    for (const l of f) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tecla";
      b.textContent = l;
      b.dataset.letra = l;
      b.setAttribute("aria-label", "Letra " + l);
      b.addEventListener("click", () => palpite(l));
      linha.appendChild(b);
    }
    el.teclado.appendChild(linha);
  });

  function pintarTeclado() {
    el.teclado.querySelectorAll(".tecla").forEach(b => {
      const l = b.dataset.letra;
      const certa = rodada.certas.has(l), errada = rodada.erradas.includes(l);
      b.classList.toggle("certa", certa);
      b.classList.toggle("errada", errada);
      b.disabled = certa || errada || !rodada.ativa;
      b.setAttribute("aria-label", "Letra " + l + (certa ? ", certa" : errada ? ", errada" : ""));
    });
  }

  // ---------- palavra ----------
  function montarPalavra() {
    el.palavra.innerHTML = "";
    el.palavra.classList.remove("fim-perdeu");
    const termos = rodada.alvo.split(" ");
    el.palavra.style.setProperty("--maior", Math.max(...termos.map(t => t.length), 6));
    termos.forEach(t => {
      const g = document.createElement("span");
      g.className = "termo";
      for (const c of t) {
        const caixa = document.createElement("span");
        caixa.className = "letra" + (ehLetra(c) ? "" : " fixa");
        caixa.dataset.base = base(c);
        caixa.innerHTML = `<span>${c}</span>`;
        g.appendChild(caixa);
      }
      el.palavra.appendChild(g);
    });
    atualizarLeitorPalavra();
  }

  function abrirLetras() {
    el.palavra.querySelectorAll(".letra:not(.fixa)").forEach(c => {
      c.classList.toggle("aberta", rodada.certas.has(c.dataset.base));
    });
    atualizarLeitorPalavra();
  }

  function atualizarLeitorPalavra() {
    const visivel = [...rodada.alvo].map(c => (!ehLetra(c) || rodada.certas.has(base(c)) ? c : "_")).join(" ");
    el.palavra.setAttribute("aria-label", "Palavra secreta: " + visivel);
  }

  function completa() {
    return [...letrasDe(rodada.alvo)].every(l => rodada.certas.has(l));
  }

  // ---------- painel ----------
  function atualizar() {
    el.tentativas.textContent = rodada.tentativas;
    el.tempo.textContent = rodada.tempo + "s";
    el.tempo.classList.toggle("alerta", rodada.tempo <= 10);
    el.vitorias.textContent = salvo.wins;
    el.derrotas.textContent = salvo.losses;
    el.precisao.textContent = (salvo.totalGuesses ? Math.round((salvo.totalCorrectGuesses / salvo.totalGuesses) * 100) : 100) + "%";
    el.sequencia.textContent = salvo.currentStreak;
    el.nivel.textContent = salvo.level;
    el.xpBarra.style.transform = `scaleX(${Math.min(1, salvo.xp / salvo.xpToNextLevel)})`;
    el.xpTexto.textContent = `${salvo.xp}/${salvo.xpToNextLevel} XP`;
    el.pontos.textContent = salvo.totalScore;
    document.querySelectorAll(".poder").forEach(b => {
      const custo = Number(b.dataset.custo);
      const semAlvo = b.dataset.poder === "sabre" && rodada.erradas.length === 0;
      b.disabled = !rodada.ativa || salvo.totalScore < custo || semAlvo;
      b.title = salvo.totalScore < custo ? `Precisa de ${custo} pontos` : semAlvo ? "Sem erro para desfazer" : "";
    });
    el.cena.setAttribute("aria-label", rodada.erradas.length === 0
      ? "Torre de captura vazia e sua nave longe da estação."
      : `Torre de captura com ${rodada.erradas.length} de 6 peças montadas.`);
  }

  // ---------- rodada ----------
  function sortear() {
    const cats = Object.keys(ARQ);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    let lista = ARQ[cat].itens.filter(i => salvo.level < 3 ? i.n === "easy" : salvo.level < 6 ? i.n !== "hard" : true);
    if (!lista.length) lista = ARQ[cat].itens.filter(i => i.n !== "hard");
    if (!lista.length) lista = ARQ[cat].itens;
    let item = lista[Math.floor(Math.random() * lista.length)];
    if (lista.length > 1 && item.p === rodada.ultima) item = lista[(lista.indexOf(item) + 1) % lista.length];
    return { cat, item };
  }

  function novaRodada() {
    const { cat, item } = sortear();
    clearInterval(rodada.relogio);
    Object.assign(rodada, {
      item, cat, alvo: item.p, ultima: item.p, certas: new Set(), erradas: [], tentativas: MAX, tempo: TEMPO, ativa: true
    });
    if (!salvo.categoriesPlayed.includes(cat)) salvo.categoriesPlayed.push(cat);
    el.categoria.textContent = ARQ[cat].nome;
    el.dica.textContent = item.d;
    el.dicaExtra.hidden = true;
    montarPalavra();
    pintarTeclado();
    cena.entrar(0, 900);
    atualizar();
    rodada.relogio = setInterval(tique, 1000);
    som.tocar("droide");
    conferirConquistas();
    conferirMissoes();
    guardar();
  }

  function tique() {
    if (!rodada.ativa || document.hidden) return;
    rodada.tempo--;
    atualizar();
    if (rodada.tempo <= 0) fim("tempo");
  }

  function palpite(l) {
    if (!rodada.ativa) return;
    if (rodada.certas.has(l) || rodada.erradas.includes(l)) return;
    som.tocar("tecla");
    salvo.totalGuesses++;
    if (letrasDe(rodada.alvo).has(l)) {
      rodada.certas.add(l);
      salvo.totalCorrectGuesses++;
      som.tocar("certo");
      abrirLetras();
      pintarTeclado();
      atualizar();
      if (completa()) fim("venceu");
    } else {
      rodada.erradas.push(l);
      rodada.tentativas--;
      som.tocar("errado");
      if (rodada.tentativas === 2) som.tocar("respiro");
      cena.ir(rodada.erradas.length);
      pintarTeclado();
      atualizar();
      if (rodada.tentativas <= 0) fim("perdeu");
    }
  }

  function ganharXp(qtd) {
    salvo.xp += qtd;
    while (salvo.xp >= salvo.xpToNextLevel) {
      salvo.xp -= salvo.xpToNextLevel;
      salvo.level++;
      salvo.xpToNextLevel = Math.floor(salvo.xpToNextLevel * 1.5);
      avisar(`Subiu para o nível ${salvo.level}`);
    }
  }

  function fim(resultado) {
    clearInterval(rodada.relogio);
    rodada.ativa = false;
    salvo.totalGames++;
    let pontos = 0, xp = 0;
    const j = el.resultado;
    j.classList.remove("venceu", "perdeu");

    if (resultado === "venceu") {
      pontos = 100 + rodada.tentativas * 20 + Math.floor(rodada.tempo * 1.5) + rodada.certas.size * 5 + salvo.currentStreak * 10;
      salvo.totalScore += pontos;
      salvo.earnedTotal += pontos;
      salvo.wins++;
      salvo.currentStreak++;
      salvo.bestStreak = Math.max(salvo.bestStreak, salvo.currentStreak);
      salvo.winsByTheme[salvo.currentTheme] = (salvo.winsByTheme[salvo.currentTheme] || 0) + 1;
      if (rodada.item.n === "easy") salvo.easyWins++;
      if (rodada.item.n === "hard") salvo.hardWins++;
      xp = 50 + salvo.level * 10;
      ganharXp(xp);
      $("resSub").textContent = "A Força está com você";
      $("resTitulo").textContent = "Missão cumprida";
      j.classList.add("venceu");
      som.tocar("vitoria");
      conferirConquistas({ perfeito: rodada.erradas.length === 0, rapido: TEMPO - rodada.tempo < 30 });
    } else {
      salvo.losses++;
      salvo.currentStreak = 0;
      $("resSub").textContent = resultado === "perdeu" ? "O Império te pegou" : "Muito lento para um Jedi";
      $("resTitulo").textContent = resultado === "perdeu" ? "Capturado" : "Tempo esgotado";
      j.classList.add("perdeu");
      som.tocar("derrota");
      el.palavra.classList.add("fim-perdeu");
      if (resultado === "tempo") cena.ir(MAX);
    }
    conferirMissoes();

    $("resPalavra").textContent = rodada.alvo;
    $("resPontos").textContent = "+" + pontos;
    $("resTempo").textContent = rodada.tempo + "s";
    $("resXp").textContent = "+" + xp;
    $("resNivel").textContent = `${salvo.xp}/${salvo.xpToNextLevel}`;
    pintarTeclado();
    atualizar();
    guardar();

    const abrir = () => { if (!j.open) j.showModal(); };
    if (resultado === "venceu") cena.salto(abrir);
    else setTimeout(abrir, calmo ? 0 : 750);
  }

  // ---------- poderes ----------
  function usarPoder(tipo, custo) {
    if (!rodada.ativa || salvo.totalScore < custo) return;
    if (tipo === "sabre" && !rodada.erradas.length) return;
    salvo.totalScore -= custo;
    salvo.powerupsUsed++;
    if (!salvo.powerupTypes.includes(tipo)) salvo.powerupTypes.push(tipo);
    som.tocar("sabre");
    if (tipo === "letra") {
      const faltam = [...letrasDe(rodada.alvo)].filter(l => !rodada.certas.has(l));
      const l = faltam[Math.floor(Math.random() * faltam.length)];
      rodada.certas.add(l);
      abrirLetras();
      pintarTeclado();
      if (completa()) { atualizar(); fim("venceu"); }
    } else if (tipo === "dica") {
      const primeira = [...rodada.alvo].find(ehLetra);
      el.dicaExtra.textContent = `Começa com ${primeira}`;
      el.dicaExtra.hidden = false;
    } else if (tipo === "tempo") {
      rodada.tempo += 30;
    } else if (tipo === "sabre") {
      rodada.erradas.pop();
      rodada.tentativas++;
      cena.corte(rodada.erradas.length);
      pintarTeclado();
    }
    conferirConquistas();
    conferirMissoes();
    atualizar();
    guardar();
  }
  document.querySelectorAll(".poder").forEach(b => b.addEventListener("click", () => usarPoder(b.dataset.poder, Number(b.dataset.custo))));

  // ---------- conquistas e missões ----------
  function conferirConquistas(extra) {
    const x = extra || {};
    const regra = {
      first_win: salvo.wins >= 1,
      ten_wins: salvo.wins >= 10,
      perfect_game: !!x.perfeito,
      fast_win: !!x.rapido,
      high_score: salvo.totalScore >= 1000,
      all_categories: salvo.categoriesPlayed.length >= Object.keys(ARQ).length,
      powerup_master: salvo.powerupTypes.length >= 4,
      streak_5: salvo.currentStreak >= 5,
      empire_master: (salvo.winsByTheme.imperio || 0) >= 5,
      jedi_master: (salvo.winsByTheme.jedi || 0) >= 5
    };
    CONQUISTAS.forEach(c => {
      if (salvo.unlockedAchievements.includes(c.id) || !regra[c.id]) return;
      salvo.unlockedAchievements.push(c.id);
      ganharXp(c.xp);
      avisar(`Conquista: ${c.nome}`);
    });
    pintarRegistro();
  }

  function progressoMissao(id) {
    return {
      1: salvo.easyWins, 2: salvo.hardWins, 3: salvo.earnedTotal, 4: salvo.powerupsUsed, 5: salvo.categoriesPlayed.length
    }[id] || 0;
  }

  function conferirMissoes() {
    MISSOES.forEach(m => {
      if (salvo.missionsDone.includes(m.id) || progressoMissao(m.id) < m.total) return;
      salvo.missionsDone.push(m.id);
      ganharXp(m.xp);
      avisar(`Missão ${m.nome} cumprida: ${m.premio}`);
    });
    pintarRegistro();
  }

  function pintarRegistro() {
    el.conquistas.innerHTML = CONQUISTAS.map(c => {
      const feito = salvo.unlockedAchievements.includes(c.id);
      return `<li class="${feito ? "feito" : ""}"><span class="marca-c" aria-hidden="true"></span><b>${c.nome}</b><small>${c.desc}</small><span class="prog num">${feito ? "Feita" : "+" + c.xp + " XP"}</span></li>`;
    }).join("");
    el.missoes.innerHTML = MISSOES.map(m => {
      const p = Math.min(progressoMissao(m.id), m.total);
      const feito = salvo.missionsDone.includes(m.id);
      return `<li class="${feito ? "feito" : ""}"><span class="marca-c" aria-hidden="true"></span><b>${m.nome}</b><small>${m.desc}. Prêmio: ${m.premio}</small><span class="prog num">${p}/${m.total}</span></li>`;
    }).join("");
  }

  // ---------- tema e som ----------
  function aplicarTema(id, salvar) {
    const t = TEMAS[id] ? id : "classico";
    document.body.className = "tema-" + t;
    cena.cor(TEMAS[t].cor);
    const r = document.querySelector(`.temas input[value="${t}"]`);
    if (r) r.checked = true;
    salvo.currentTheme = t;
    if (salvar) guardar();
  }
  document.querySelectorAll(".temas input").forEach(r => r.addEventListener("change", () => aplicarTema(r.value, true)));

  function aplicarSom() {
    som.ligado = salvo.soundsEnabled;
    el.som.setAttribute("aria-pressed", String(salvo.soundsEnabled));
    el.som.setAttribute("aria-label", salvo.soundsEnabled ? "Som ligado" : "Som desligado");
  }
  el.som.addEventListener("click", () => { salvo.soundsEnabled = !salvo.soundsEnabled; aplicarSom(); guardar(); });

  // ---------- botões ----------
  $("novaBtn").addEventListener("click", () => { if (el.resultado.open) el.resultado.close(); novaRodada(); });
  el.resultado.addEventListener("close", () => { if (el.resultado.returnValue === "proxima") novaRodada(); el.resultado.returnValue = ""; });
  el.registroBtn.addEventListener("click", () => { pintarRegistro(); el.registro.showModal(); });
  $("zerarBtn").addEventListener("click", () => { $("zerarSim").hidden = false; $("zerarSim").focus(); });
  el.registro.addEventListener("close", () => { $("zerarSim").hidden = true; });
  $("zerarSim").addEventListener("click", () => {
    const tema = salvo.currentTheme, sons = salvo.soundsEnabled;
    salvo = Object.assign(novoSalvo(), { currentTheme: tema, soundsEnabled: sons });
    guardar();
    el.registro.close();
    avisar("Progresso zerado");
    novaRodada();
  });
  $("compartilharBtn").addEventListener("click", async () => {
    const texto = `Fiz ${salvo.totalScore} pontos e cheguei ao nível ${salvo.level} no Star Wars Forca.`;
    const url = location.origin + location.pathname.replace(/jogo\.html$/, "");
    try {
      if (navigator.share) { await navigator.share({ title: "Star Wars Forca", text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      avisar("Link copiado");
    } catch (e) { /* cancelado */ }
  });

  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector("dialog[open]") || !$("letreiro").hidden) return;
    const l = base(e.key.toUpperCase());
    if (/^[A-Z]$/.test(l)) { e.preventDefault(); palpite(l); }
  });

  // ---------- abertura ----------
  function comecar() {
    const letreiro = $("letreiro");
    const visto = sessionStorage.getItem("forcaLetreiro");
    if (calmo || visto) { novaRodada(); return; }
    letreiro.hidden = false;
    let fechado = false;
    const fechar = () => {
      if (fechado) return;
      fechado = true;
      letreiro.hidden = true;
      sessionStorage.setItem("forcaLetreiro", "1");
      document.removeEventListener("keydown", tecla, true);
      novaRodada();
      el.teclado.querySelector(".tecla").focus({ preventScroll: true });
    };
    const tecla = e => { e.preventDefault(); e.stopPropagation(); fechar(); };
    requestAnimationFrame(() => letreiro.classList.add("rodando"));
    $("letreiroTexto").addEventListener("animationend", fechar, { once: true });
    $("pularLetreiro").addEventListener("click", fechar);
    letreiro.addEventListener("pointerdown", e => { if (e.target.id !== "pularLetreiro") fechar(); });
    document.addEventListener("keydown", tecla, true);
    $("pularLetreiro").focus();
  }

  const trilha = window.Trilha("assets/tema-principal.mp3", $("musicaBtn"));
  $("voltar").addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    clearInterval(rodada.relogio);
    window.Hiper.sair("index.html", () => trilha.baixar(900));
  });

  aplicarTema(salvo.currentTheme, false);
  aplicarSom();
  pintarRegistro();
  atualizar();
  if (window.Hiper.veioDoSalto() && !calmo) {
    window.Hiper.chegar();
    document.documentElement.classList.remove("chegando");
    setTimeout(comecar, 900);
  } else {
    document.documentElement.classList.remove("chegando");
    comecar();
  }
})();

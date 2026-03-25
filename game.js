// ===== BANCO DE DADOS STAR WARS =====
const wordDatabase = {
    characters: [
        "LUKE", "LEIA", "HAN", "VADER", "YODA", "OBIWAN", "PALPATINE",
        "CHEWBACCA", "BOBA", "JANGO", "PADME",
        "MACE", "QUIGON", "GREEDO", "JABBA", "WEDGE", "LANDO"
    ],
    
    planets: [
        "TATOOINE", "HOTH", "DAGOBAH", "ENDOR", "NABOO", "CORUSCANT",
        "KAMINO", "MUSTAFAR", "KASHYYYK", "BESPIN", "ALDERAAN",
        "GEO", "UTAPAU", "POLIS", "MANDALORE", "MON", "YAVIN"
    ],
    
    ships: [
        "MILLENNIUMFALCON", "TIEFIGHTER", "XWING", "YWING",
        "STARDESTROYER", "DEATHSTAR", "SLAVEONE", "TANTIVE",
        "SPEEDER", "ATAT", "ATST", "SNOWSPEEDER", "JEDITAR"
    ],
    
    movies: [
        "ANEWHOPE", "EMPIRE", "JEDI", "PHANTOM", "CLONES", "SITH",
        "AWAKENS", "LASTJEDI", "SKYWALKER", "ROGUEONE", "SOLO"
    ],
    
    species: [
        "WOOKIE", "JEDI", "SITH", "EWOK", "GUNGAN", "HUTT",
        "TWI", "ZABRAK", "MONCAL", "RODIAN", "TRANDOSHAN"
    ]
};

// ===== VARIÁVEIS GLOBAIS =====
let gameState = {
    currentWord: "",
    hiddenWord: [],
    guessedLetters: new Set(),
    wrongLetters: new Set(),
    attempts: 12,
    maxAttempts: 12,
    score: 0,
    level: 1,
    currentCategory: "characters",
    gameOver: false,
    soundEnabled: true
};

// ===== INICIALIZAÇÃO =====
function initializeGame() {
    // Carregar estado salvo se existir
    const savedGame = localStorage.getItem('starWarsHangman');
    if (savedGame) {
        try {
            const loadedState = JSON.parse(savedGame);
            if (loadedState.word) {
                gameState = loadedState;
                gameState.guessedLetters = new Set(gameState.guessedLetters);
                gameState.wrongLetters = new Set(gameState.wrongLetters);
                updateGameDisplay();
                drawGallows();
                return;
            }
        } catch (e) {
            console.log('Erro ao carregar jogo salvo:', e);
        }
    }
    
    // Iniciar novo jogo
    startNewGame('characters');
}

// ===== NOVO JOGO =====
function startNewGame(category = 'characters') {
    // Resetar estado do jogo
    gameState = {
        currentWord: "",
        hiddenWord: [],
        guessedLetters: new Set(),
        wrongLetters: new Set(),
        attempts: 12,
        maxAttempts: 12,
        score: gameState.score, // Manter a pontuação
        level: gameState.level, // Manter o nível
        currentCategory: category,
        gameOver: false,
        soundEnabled: gameState.soundEnabled
    };
    
    // Selecionar palavra aleatória
    const words = wordDatabase[category];
    gameState.currentWord = words[Math.floor(Math.random() * words.length)];
    
    // Criar array para palavra escondida
    gameState.hiddenWord = Array(gameState.currentWord.length).fill('_');
    
    // Atualizar display
    updateGameDisplay();
    drawGallows();
    updateKeyboard();
    
    // Salvar estado
    saveGameState();
    
    // Tocar som
    playSound('click');
    
    // Mostrar mensagem
    document.getElementById('statusMessage').textContent = `Tente adivinhar o ${getCategoryName(category)}!`;
}

// ===== ATUALIZAR DISPLAY =====
function updateGameDisplay() {
    // Atualizar palavra
    document.getElementById('wordDisplay').textContent = gameState.hiddenWord.join(' ');
    
    // Atualizar tentativas
    document.getElementById('attempts').textContent = gameState.attempts;
    
    // Atualizar categoria
    document.getElementById('category').textContent = getCategoryName(gameState.currentCategory).toUpperCase();
    
    // Atualizar pontuação
    document.getElementById('score').textContent = gameState.score;
    
    // Atualizar nível
    document.getElementById('level').textContent = gameState.level;
    
    // Atualizar letras erradas
    updateWrongLettersDisplay();
    
    // Atualizar botões de categoria
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === gameState.currentCategory);
    });
}

// ===== ATUALIZAR LETRAS ERRADAS =====
function updateWrongLettersDisplay() {
    const wrongLettersContainer = document.getElementById('wrongLetters');
    wrongLettersContainer.innerHTML = '';
    
    gameState.wrongLetters.forEach(letter => {
        const span = document.createElement('span');
        span.className = 'wrong-letter';
        span.textContent = letter;
        wrongLettersContainer.appendChild(span);
    });
}

// ===== ATUALIZAR TECLADO =====
function updateKeyboard() {
    document.querySelectorAll('.key').forEach(key => {
        const letter = key.dataset.key;
        
        // Resetar classes
        key.className = 'key';
        
        // Adicionar classes baseadas no estado
        if (gameState.guessedLetters.has(letter)) {
            if (gameState.currentWord.includes(letter)) {
                key.classList.add('correct');
            } else {
                key.classList.add('wrong');
                key.disabled = true;
            }
        }
        
        // Desabilitar se jogo acabou
        if (gameState.gameOver) {
            key.disabled = true;
        }
    });
}

// ===== PROCESSAR LETRA =====
function processLetter(letter) {
    if (gameState.gameOver || gameState.guessedLetters.has(letter)) {
        return;
    }
    
    // Adicionar à lista de letras tentadas
    gameState.guessedLetters.add(letter);
    
    // Verificar se a letra está na palavra
    const letterUpper = letter.toUpperCase();
    let found = false;
    
    for (let i = 0; i < gameState.currentWord.length; i++) {
        if (gameState.currentWord[i] === letterUpper) {
            gameState.hiddenWord[i] = letterUpper;
            found = true;
        }
    }
    
    if (found) {
        // Acertou a letra
        playSound('correct');
        document.getElementById('statusMessage').textContent = "Boa! Continue assim!";
        
        // Adicionar pontos
        gameState.score += 10 * gameState.level;
        
        // Verificar se ganhou
        if (!gameState.hiddenWord.includes('_')) {
            winGame();
            return;
        }
    } else {
        // Errou a letra
        playSound('wrong');
        gameState.wrongLetters.add(letterUpper);
        gameState.attempts--;
        
        document.getElementById('statusMessage').textContent = "Letra incorreta! Tente novamente.";
        
        // Verificar se perdeu
        if (gameState.attempts <= 0) {
            loseGame();
            return;
        }
        
        // Atualizar forca
        drawGallows();
    }
    
    // Atualizar display
    updateGameDisplay();
    updateKeyboard();
    
    // Salvar estado
    saveGameState();
}

// ===== VITÓRIA =====
function winGame() {
    gameState.gameOver = true;
    
    // Calcular pontos bônus
    const bonusPoints = gameState.attempts * 25 * gameState.level;
    gameState.score += bonusPoints;
    
    // Verificar se subiu de nível
    if (gameState.score >= gameState.level * 1000) {
        gameState.level++;
    }
    
    // Atualizar display
    updateGameDisplay();
    
    // Tocar som
    playSound('win');
    
    // Mostrar modal
    showResultModal(
        "VITÓRIA!",
        "fas fa-trophy",
        `Você descobriu ${getCategoryName(gameState.currentCategory).toLowerCase()}!`,
        gameState.currentWord,
        gameState.attempts,
        bonusPoints
    );
    
    // Salvar estado
    saveGameState();
}

// ===== DERROTA =====
function loseGame() {
    gameState.gameOver = true;
    
    // Tocar som
    playSound('lose');
    
    // Revelar palavra
    gameState.hiddenWord = gameState.currentWord.split('');
    
    // Atualizar display
    updateGameDisplay();
    updateKeyboard();
    
    // Mostrar modal
    showResultModal(
        "FIM DE JOGO",
        "fas fa-skull",
        `O ${getCategoryName(gameState.currentCategory).toLowerCase()} era:`,
        gameState.currentWord,
        0,
        -50
    );
    
    // Salvar estado
    saveGameState();
}

// ===== DESENHAR FORCA =====
function drawGallows() {
    const canvas = document.getElementById('gallows');
    const ctx = canvas.getContext('2d');
    
    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Configurações
    ctx.strokeStyle = '#FFE81F';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#FFE81F';
    ctx.shadowBlur = 10;
    
    // Desenhar forca base
    ctx.beginPath();
    ctx.moveTo(50, 300);  // Base
    ctx.lineTo(150, 300);
    ctx.moveTo(100, 300); // Poste vertical
    ctx.lineTo(100, 50);
    ctx.lineTo(200, 50);  // Topo
    ctx.lineTo(200, 80);
    ctx.stroke();
    
    const errors = gameState.maxAttempts - gameState.attempts;
    
    // Desenhar boneco baseado nos erros
    if (errors > 0) {
        // Cabeça
        ctx.beginPath();
        ctx.arc(200, 100, 20, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    if (errors > 1) {
        // Corpo
        ctx.beginPath();
        ctx.moveTo(200, 120);
        ctx.lineTo(200, 200);
        ctx.stroke();
    }
    
    if (errors > 2) {
        // Braço esquerdo
        ctx.beginPath();
        ctx.moveTo(200, 140);
        ctx.lineTo(170, 160);
        ctx.stroke();
    }
    
    if (errors > 3) {
        // Braço direito
        ctx.beginPath();
        ctx.moveTo(200, 140);
        ctx.lineTo(230, 160);
        ctx.stroke();
    }
    
    if (errors > 4) {
        // Perna esquerda
        ctx.beginPath();
        ctx.moveTo(200, 200);
        ctx.lineTo(170, 240);
        ctx.stroke();
    }
    
    if (errors > 5) {
        // Perna direita
        ctx.beginPath();
        ctx.moveTo(200, 200);
        ctx.lineTo(230, 240);
        ctx.stroke();
    }
    
    // Efeitos extras para mais erros
    if (errors > 6) {
        // Olhos
        ctx.beginPath();
        ctx.arc(195, 95, 3, 0, Math.PI * 2);
        ctx.arc(205, 95, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    if (errors > 7) {
        // Boca triste
        ctx.beginPath();
        ctx.arc(200, 105, 8, 0, Math.PI);
        ctx.stroke();
    }
    
    // Se for o último erro, adicionar efeito especial
    if (errors === gameState.maxAttempts) {
        // Cruz na cabeça
        ctx.beginPath();
        ctx.moveTo(190, 90);
        ctx.lineTo(210, 110);
        ctx.moveTo(210, 90);
        ctx.lineTo(190, 110);
        ctx.stroke();
        
        // Texto Game Over
        ctx.fillStyle = '#FF0000';
        ctx.font = 'bold 20px Orbitron';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#FF0000';
        ctx.fillText('GAME OVER', 150, 270);
    }
}

// ===== MODAL DE RESULTADO =====
function showResultModal(title, icon, message, word, attempts, points) {
    // Atualizar modal
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalIcon').className = icon;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('modalWord').textContent = word;
    document.getElementById('modalAttempts').textContent = attempts;
    document.getElementById('modalPoints').textContent = points >= 0 ? `+${points}` : points;
    
    // Mostrar modal
    const modal = document.getElementById('resultModal');
    modal.classList.add('show');
    
    // Adicionar eventos aos botões do modal
    document.querySelector('.close-modal').onclick = () => {
        modal.classList.remove('show');
    };
    
    document.getElementById('playAgain').onclick = () => {
        modal.classList.remove('show');
        startNewGame(gameState.currentCategory);
    };
}

// ===== SOM =====
function playSound(type) {
    if (!gameState.soundEnabled) return;
    
    const sounds = {
        correct: document.getElementById('correctSound'),
        wrong: document.getElementById('wrongSound'),
        win: document.getElementById('winSound'),
        lose: document.getElementById('loseSound'),
        click: document.getElementById('clickSound')
    };
    
    if (sounds[type]) {
        sounds[type].currentTime = 0;
        sounds[type].play().catch(e => console.log('Erro ao tocar som:', e));
    }
}

function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    const btn = document.getElementById('musicToggle');
    
    if (gameState.soundEnabled) {
        btn.innerHTML = '<i class="fas fa-music"></i> SOM';
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-primary');
        playSound('click');
    } else {
        btn.innerHTML = '<i class="fas fa-volume-mute"></i> MUDO';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
    }
    
    saveGameState();
}

// ===== DICA =====
function giveHint() {
    if (gameState.gameOver || gameState.score < 50) {
        document.getElementById('statusMessage').textContent = 
            gameState.score < 50 ? "Você precisa de 50 pontos para uma dica!" : "O jogo acabou!";
        return;
    }
    
    // Encontrar uma letra não revelada
    const unrevealedIndices = [];
    for (let i = 0; i < gameState.currentWord.length; i++) {
        if (gameState.hiddenWord[i] === '_') {
            unrevealedIndices.push(i);
        }
    }
    
    if (unrevealedIndices.length > 0) {
        // Escolher uma letra aleatória para revelar
        const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
        const letter = gameState.currentWord[randomIndex];
        
        // Revelar todas as ocorrências dessa letra
        for (let i = 0; i < gameState.currentWord.length; i++) {
            if (gameState.currentWord[i] === letter) {
                gameState.hiddenWord[i] = letter;
            }
        }
        
        // Adicionar à lista de letras tentadas
        gameState.guessedLetters.add(letter);
        
        // Subtrair pontos
        gameState.score -= 50;
        
        // Tocar som
        playSound('correct');
        
        // Verificar se ganhou
        if (!gameState.hiddenWord.includes('_')) {
            winGame();
            return;
        }
        
        // Atualizar display
        updateGameDisplay();
        updateKeyboard();
        saveGameState();
        
        document.getElementById('statusMessage').textContent = `Dica: letra "${letter}" revelada!`;
    }
}

// ===== UTILITÁRIOS =====
function getCategoryName(category) {
    const names = {
        characters: "Personagem",
        planets: "Planeta",
        ships: "Nave",
        movies: "Filme",
        species: "Espécie"
    };
    return names[category] || "Desconhecido";
}

function saveGameState() {
    const saveData = {
        ...gameState,
        guessedLetters: Array.from(gameState.guessedLetters),
        wrongLetters: Array.from(gameState.wrongLetters),
        word: gameState.currentWord
    };
    
    localStorage.setItem('starWarsHangman', JSON.stringify(saveData));
}

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', function() {
    // Botões do teclado virtual
    document.querySelectorAll('.key').forEach(key => {
        key.addEventListener('click', () => {
            const letter = key.dataset.key;
            processLetter(letter);
            key.blur(); // Remover foco
        });
    });
    
    // Teclado físico
    document.addEventListener('keydown', (event) => {
        const key = event.key.toUpperCase();
        if (/^[A-Z]$/.test(key) && !event.ctrlKey && !event.altKey) {
            processLetter(key);
            
            // Efeito visual no teclado virtual
            const virtualKey = document.querySelector(`.key[data-key="${key}"]`);
            if (virtualKey) {
                virtualKey.classList.add('active');
                setTimeout(() => virtualKey.classList.remove('active'), 100);
            }
        }
    });
    
    // Botão novo jogo
    document.getElementById('newGame').addEventListener('click', () => {
        startNewGame(gameState.currentCategory);
    });
    
    // Botão dica
    document.getElementById('hint').addEventListener('click', giveHint);
    
    // Botão som
    document.getElementById('musicToggle').addEventListener('click', toggleSound);
    
    // Categorias
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            startNewGame(btn.dataset.category);
        });
    });
    
    // Botão jogar novamente no modal
    document.getElementById('playAgain').addEventListener('click', () => {
        document.getElementById('resultModal').classList.remove('show');
        startNewGame(gameState.currentCategory);
    });
    
    // Botão fechar modal
    document.querySelector('.close-modal').addEventListener('click', () => {
        document.getElementById('resultModal').classList.remove('show');
    });
    
    // Fechar modal com ESC
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            document.getElementById('resultModal').classList.remove('show');
        }
    });
    
    // Inicializar jogo
    initializeGame();
});

// ===== FUNÇÕES GLOBAIS (para acesso do HTML) =====
window.startNewGame = startNewGame;
window.initializeGameFromSave = initializeGame;
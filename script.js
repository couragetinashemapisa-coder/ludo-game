// Simplified Game Constants
const PLAYERS = [
    { name: 'Red', color: 'red' },
    { name: 'Yellow', color: 'yellow' },
    { name: 'Blue', color: 'blue' },
    { name: 'Green', color: 'green' }
];

// Game State
let gameState = {
    players: [],
    currentPlayerIndex: 0,
    diceValue: 0,
    gameOver: false,
    history: []
};

function initGame() {
    gameState.players = PLAYERS.map((player) => ({
        ...player,
        pieces: [0, 0, 0, 0] // position of each piece (0-10, where 10 is home)
    }));

    gameState.currentPlayerIndex = 0;
    gameState.diceValue = 0;
    gameState.gameOver = false;
    gameState.history = [];

    renderTrack();
    renderPlayers();
    updateStatus('Game Started! Red\'s turn. 👇');
    document.getElementById('rollBtn').disabled = false;
}

function rollDice() {
    if (gameState.gameOver) return;

    gameState.diceValue = Math.floor(Math.random() * 6) + 1;
    document.getElementById('diceValue').textContent = gameState.diceValue;
    
    const player = gameState.players[gameState.currentPlayerIndex];
    let movedAny = false;

    // Move the first piece that can move
    for (let i = 0; i < 4; i++) {
        if (player.pieces[i] < 10) {
            player.pieces[i] += gameState.diceValue;
            if (player.pieces[i] > 10) player.pieces[i] = 10;
            movedAny = true;
            gameState.history.push(`${player.name}'s piece ${i + 1} moved!`);
            break;
        }
    }

    if (!movedAny && player.pieces.some(p => p === 0)) {
        player.pieces[0] = gameState.diceValue;
        gameState.history.push(`${player.name}'s piece 1 entered the track!`);
        movedAny = true;
    }

    // Check if player reached home
    if (player.pieces.every(p => p === 10)) {
        gameState.gameOver = true;
        updateStatus(`🎉 ${player.name} WINS! 🎉`, 'success');
        document.getElementById('rollBtn').disabled = true;
        renderTrack();
        renderPlayers();
        return;
    }

    // Change turn (unless rolled a 6)
    if (gameState.diceValue !== 6) {
        setTimeout(() => {
            gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % PLAYERS.length;
            gameState.diceValue = 0;
            document.getElementById('diceValue').textContent = '-';
            const nextPlayer = gameState.players[gameState.currentPlayerIndex];
            updateStatus(`${nextPlayer.name}'s turn! 👇`);
            renderTrack();
            renderPlayers();
        }, 800);
    } else {
        setTimeout(() => {
            updateStatus(`${player.name} rolled a 6! Roll again! 🎲`);
            gameState.diceValue = 0;
            document.getElementById('diceValue').textContent = '-';
            renderTrack();
            renderPlayers();
        }, 800);
    }

    renderTrack();
    renderPlayers();
}

function renderTrack() {
    const container = document.getElementById('trackDisplay');
    container.innerHTML = '';

    gameState.players.forEach((player) => {
        const row = document.createElement('div');
        row.className = 'track-row';

        const label = document.createElement('div');
        label.className = 'track-label';
        label.textContent = `${player.name}:`;
        row.appendChild(label);

        // Add positions 0-10 (start to home)
        for (let pos = 0; pos <= 10; pos++) {
            const posDiv = document.createElement('div');
            posDiv.className = 'position';
            
            let piecesAtPos = [];
            player.pieces.forEach((p, idx) => {
                if (p === pos) {
                    piecesAtPos.push(idx + 1);
                }
            });

            if (piecesAtPos.length > 0) {
                posDiv.classList.add('filled', player.color);
                posDiv.textContent = piecesAtPos.join(',');
            } else {
                posDiv.textContent = pos === 0 ? '🏁' : pos === 10 ? '🏠' : pos;
            }

            if (pos === 10) {
                posDiv.classList.add('home');
            }

            row.appendChild(posDiv);
        }

        container.appendChild(row);
    });
}

function renderPlayers() {
    const container = document.getElementById('playersContainer');
    container.innerHTML = '';

    gameState.players.forEach((player, index) => {
        const playerDiv = document.createElement('div');
        playerDiv.className = `player-panel ${player.color}`;
        if (index === gameState.currentPlayerIndex) {
            playerDiv.classList.add('active');
        }

        const inHome = player.pieces.filter(p => p === 10).length;
        const atStart = player.pieces.filter(p => p === 0).length;

        playerDiv.innerHTML = `
            <div class="player-name">👤 ${player.name}</div>
            <div class="player-progress">🏠 At Home: ${inHome}/4</div>
            <div class="player-progress">🏁 At Start: ${atStart}</div>
        `;

        container.appendChild(playerDiv);
    });

    document.getElementById('currentPlayer').textContent = gameState.players[gameState.currentPlayerIndex].name;
}

function updateStatus(message, type = '') {
    const statusEl = document.getElementById('statusMessage');
    statusEl.textContent = message;
    statusEl.className = `status-box ${type}`;
}

function resetGame() {
    initGame();
}

// Initialize game
initGame();

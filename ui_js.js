/**
 * UI and rendering for the card shedding game PWA
 * Handles canvas drawing, touch/mouse input, and game flow
 */

let game = null;
let ai = null;
let selectedHandCards = [];
let selectedPorchStacks = [];
let message = "Your turn!";
let gameOver = false;
let isAIThinking = false;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Responsive canvas sizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (game && game.currentRound) {
        draw();
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Start game from menu
function startGame(aiType) {
    document.getElementById('menuScreen').style.display = 'none';
    document.getElementById('loadingMessage').textContent = aiType === 'mcts' ? 'Loading MCTS AI...' : '';
    
    // Small delay to show loading message for MCTS
    setTimeout(() => {
        game = new Game("You", "Computer", true, false);
        ai = aiType === 'mcts' ? new ISMCTSAI(game.player2, 500) : new SimpleAI(game.player2);
        
        gameOver = false;
        selectedHandCards = [];
        selectedPorchStacks = [];
        
        game.startNewRound();
        message = `Round ${game.roundNumber}/14 started!`;
        
        draw();
        
        // Check if AI starts
        if (game.currentRound.currentPlayerIdx === 1) {
            aiTurn();
        }
    }, aiType === 'mcts' ? 100 : 10);
}

function returnToMenu() {
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('menuScreen').style.display = 'flex';
    game = null;
    ai = null;
}

// Draw functions
function draw() {
    if (!game || !game.currentRound) return;
    
    const w = canvas.width;
    const h = canvas.height;
    const isMobile = w < 600;
    
    // Clear
    ctx.fillStyle = '#228b22';
    ctx.fillRect(0, 0, w, h);
    
    // Draw opponent info
    drawOpponentArea(isMobile);
    
    // Draw discard pile
    drawDiscardPile(isMobile);
    
    // Draw player's front porch
    drawPlayerPorch(isMobile);
    
    // Draw player's hand
    drawPlayerHand(isMobile);
    
    // Draw info panel
    drawInfoPanel(isMobile);
    
    // Draw play button
    if (!gameOver && !isAIThinking) {
        drawButton("Play Cards", 20, h - 60, 140, 50, '#6495ed');
    }
    
    // Draw message
    drawMessage(isMobile);
    
    // Draw AI thinking indicator
    if (isAIThinking) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'white';
        ctx.font = `${isMobile ? 24 : 36}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('AI Thinking...', w/2, h/2);
    }
}

function drawCard(x, y, width, height, card, faceUp, selected) {
    // Card background
    ctx.fillStyle = faceUp ? 'white' : '#6495ed';
    ctx.fillRect(x, y, width, height);
    
    // Border
    ctx.strokeStyle = selected ? '#ffd700' : 'black';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeRect(x, y, width, height);
    
    if (faceUp) {
        // Rank and suit
        const color = card.getSuitColor();
        ctx.fillStyle = color;
        ctx.font = `${Math.floor(height * 0.25)}px Arial`;
        ctx.textAlign = 'left';
        ctx.fillText(card.getRankName(), x + 5, y + height * 0.3);
        
        ctx.font = `${Math.floor(height * 0.35)}px Arial`;
        ctx.fillText(card.suit, x + width/2 - 10, y + height * 0.65);
    }
}

function drawOpponentArea(isMobile) {
    const w = canvas.width;
    const cardW = isMobile ? 40 : 60;
    const cardH = isMobile ? 60 : 90;
    
    // Label
    ctx.fillStyle = 'white';
    ctx.font = `${isMobile ? 20 : 28}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillText('Computer', 20, 30);
    
    // Hand count
    ctx.font = `${isMobile ? 14 : 18}px Arial`;
    ctx.fillText(`Hand: ${game.player2.hand.length} cards`, 20, 55);
    
    // Front porch
    const porchY = isMobile ? 70 : 90;
    for (let i = 0; i < 4; i++) {
        const stack = game.player2.frontPorch.stacks[i];
        if (stack.length > 0) {
            const x = 20 + i * (cardW + 10);
            const faceUp = stack.length > 1;
            drawCard(x, porchY, cardW, cardH, stack[stack.length - 1], faceUp, false);
        }
    }
}

function drawDiscardPile(isMobile) {
    const w = canvas.width;
    const h = canvas.height;
    const cardW = isMobile ? 40 : 60;
    const cardH = isMobile ? 60 : 90;
    
    const x = w/2 - cardW/2;
    const y = h/2 - cardH/2;
    
    if (game.currentRound.discardPile.cards.length > 0) {
        // Show top 3 cards with offset
        const visible = game.currentRound.discardPile.cards.slice(-3);
        visible.forEach((card, i) => {
            drawCard(x + i*2, y - i*2, cardW, cardH, card, true, false);
        });
        
        // Pile count
        ctx.fillStyle = 'white';
        ctx.font = `${isMobile ? 14 : 18}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(`Discard (${game.currentRound.discardPile.length})`, w/2, y + cardH + 20);
    } else {
        // Empty pile indicator
        ctx.strokeStyle = 'white';
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x, y, cardW, cardH);
        ctx.setLineDash([]);
        ctx.fillStyle = 'white';
        ctx.font = `${isMobile ? 12 : 16}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('Empty', w/2, y + cardH/2);
    }
}

function drawPlayerPorch(isMobile) {
    const h = canvas.height;
    const cardW = isMobile ? 40 : 60;
    const cardH = isMobile ? 60 : 90;
    const porchY = h - (isMobile ? 240 : 270);
    
    for (let i = 0; i < 4; i++) {
        const stack = game.player1.frontPorch.stacks[i];
        if (stack.length > 0) {
            const x = 20 + i * (cardW + 10);
            for (let j = 0; j < stack.length; j++) {
                const isTop = j === stack.length - 1;
                const faceUp = isTop && stack.length > 1;
                const selected = isTop && selectedPorchStacks.includes(i);
                drawCard(x, porchY - j*2, cardW, cardH, stack[j], faceUp, selected);
            }
        }
    }
}

function drawPlayerHand(isMobile) {
    const h = canvas.height;
    const cardW = isMobile ? 40 : 60;
    const cardH = isMobile ? 60 : 90;
    const handY = h - (isMobile ? 110 : 130);
    
    // Sort hand by value
    const indexed = game.player1.hand.map((card, i) => [i, card]);
    indexed.sort((a, b) => a[1].getGameValue() - b[1].getGameValue());
    
    indexed.forEach(([originalIdx, card], displayIdx) => {
        const x = 20 + displayIdx * (cardW + 5);
        const selected = selectedHandCards.includes(originalIdx);
        drawCard(x, handY, cardW, cardH, card, true, selected);
    });
}

function drawInfoPanel(isMobile) {
    const w = canvas.width;
    const x = isMobile ? 20 : w - 250;
    let y = isMobile ? canvas.height - 350 : 20;
    
    ctx.fillStyle = 'white';
    ctx.font = `${isMobile ? 18 : 28}px Arial`;
    ctx.textAlign = isMobile ? 'left' : 'right';
    
    ctx.fillText(`Round ${game.roundNumber}/14`, x, y);
    y += isMobile ? 25 : 40;
    
    ctx.font = `${isMobile ? 14 : 18}px Arial`;
    ctx.fillText(`Your Score: ${game.player1.score}`, x, y);
    y += isMobile ? 20 : 25;
    
    ctx.fillText(`Computer: ${game.player2.score}`, x, y);
    y += isMobile ? 25 : 40;
    
    const turnPlayer = game.currentRound.getCurrentPlayer();
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`Turn: ${turnPlayer.name}`, x, y);
}

function drawMessage(isMobile) {
    const w = canvas.width;
    const h = canvas.height;
    
    ctx.fillStyle = 'white';
    ctx.font = `${isMobile ? 16 : 22}px Arial`;
    ctx.textAlign = 'center';
    
    const lines = message.split('. ');
    lines.forEach((line, i) => {
        if (line) {
            ctx.fillText(line, w/2, h - 180 + i*25);
        }
    });
}

function drawButton(text, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    
    ctx.fillStyle = 'white';
    ctx.font = '18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + width/2, y + height/2 + 6);
}

// Input handling
canvas.addEventListener('click', handleClick);
canvas.addEventListener('touchstart', handleTouch);

function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    handleInput(x, y);
}

function handleTouch(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    handleInput(x, y);
}

function handleInput(x, y) {
    if (!game || !game.currentRound || gameOver || isAIThinking) return;
    
    // Check if human player's turn
    if (game.currentRound.currentPlayerIdx !== 0) return;
    
    const h = canvas.height;
    const isMobile = canvas.width < 600;
    const cardW = isMobile ? 40 : 60;
    const cardH = isMobile ? 60 : 90;
    
    // Check play button
    if (x >= 20 && x <= 160 && y >= h-60 && y <= h-10) {
        playSelectedCards();
        return;
    }
    
    // Check hand cards
    const handY = h - (isMobile ? 110 : 130);
    const indexed = game.player1.hand.map((card, i) => [i, card]);
    indexed.sort((a, b) => a[1].getGameValue() - b[1].getGameValue());
    
    indexed.forEach(([originalIdx, card], displayIdx) => {
        const cardX = 20 + displayIdx * (cardW + 5);
        if (x >= cardX && x <= cardX + cardW && y >= handY && y <= handY + cardH) {
            handleCardClick(originalIdx, card, true);
        }
    });
    
    // Check front porch
    const porchY = h - (isMobile ? 240 : 270);
    for (let i = 0; i < 4; i++) {
        const stack = game.player1.frontPorch.stacks[i];
        if (stack.length > 0) {
            const cardX = 20 + i * (cardW + 10);
            if (x >= cardX && x <= cardX + cardW && y >= porchY && y <= porchY + cardH) {
                handlePorchClick(i, stack);
            }
        }
    }
    
    draw();
}

function handleCardClick(originalIdx, card, isHand) {
    const clickedValue = card.getGameValue();
    
    // Get selected value
    let selectedValue = null;
    if (selectedHandCards.length > 0) {
        selectedValue = game.player1.hand[selectedHandCards[0]].getGameValue();
    } else if (selectedPorchStacks.length > 0) {
        const playable = game.player1.frontPorch.getPlayableCards();
        for (let [stackIdx, pCard] of playable) {
            if (stackIdx === selectedPorchStacks[0]) {
                selectedValue = pCard.getGameValue();
                break;
            }
        }
    }
    
    if (selectedValue === null || clickedValue === selectedValue) {
        const idx = selectedHandCards.indexOf(originalIdx);
        if (idx > -1) {
            selectedHandCards.splice(idx, 1);
        } else {
            selectedHandCards.push(originalIdx);
        }
    } else {
        message = "Must select cards of same value!";
    }
}

function handlePorchClick(stackIdx, stack) {
    const isFaceDown = stack.length === 1;
    
    if (isFaceDown) {
        if (selectedHandCards.length > 0 || selectedPorchStacks.length > 0) {
            message = "Face-down cards must be played alone!";
            return;
        }
        selectedPorchStacks = [stackIdx];
    } else {
        const playable = game.player1.frontPorch.getPlayableCards();
        let clickedValue = null;
        for (let [sIdx, card] of playable) {
            if (sIdx === stackIdx) {
                clickedValue = card.getGameValue();
                break;
            }
        }
        
        let selectedValue = null;
        if (selectedHandCards.length > 0) {
            selectedValue = game.player1.hand[selectedHandCards[0]].getGameValue();
        } else if (selectedPorchStacks.length > 0) {
            for (let [sIdx, card] of playable) {
                if (sIdx === selectedPorchStacks[0]) {
                    selectedValue = card.getGameValue();
                    break;
                }
            }
        }
        
        if (selectedValue === null || clickedValue === selectedValue) {
            const idx = selectedPorchStacks.indexOf(stackIdx);
            if (idx > -1) {
                selectedPorchStacks.splice(idx, 1);
            } else {
                selectedPorchStacks.push(stackIdx);
            }
        } else {
            message = "Must select cards of same value!";
        }
    }
}

function playSelectedCards() {
    if (selectedHandCards.length === 0 && selectedPorchStacks.length === 0) {
        message = "Select cards to play!";
        draw();
        return;
    }
    
    const [success, msg, canContinue] = game.currentRound.playCards(selectedHandCards, selectedPorchStacks);
    message = msg;
    selectedHandCards = [];
    selectedPorchStacks = [];
    
    if (success) {
        draw();
        checkRoundStatus();
    } else {
        draw();
    }
}

function checkRoundStatus() {
    if (game.currentRound.isRoundOver()) {
        finishRound();
    } else if (game.currentRound.currentPlayerIdx === 1 && !gameOver) {
        setTimeout(aiTurn, 500);
    }
}

function aiTurn() {
    if (!game || !game.currentRound || gameOver) return;
    
    isAIThinking = true;
    draw();
    
    setTimeout(() => {
        while (game.currentRound.currentPlayerIdx === 1 && !game.currentRound.isRoundOver() && !gameOver) {
            const action = ai.chooseAction(game.currentRound);
            const [success, msg, canContinue] = game.currentRound.playCards(action[0], action[1]);
            
            message = `Computer: ${msg}`;
            draw();
            
            if (!success || !canContinue) break;
        }
        
        isAIThinking = false;
        
        if (game.currentRound.isRoundOver() && !gameOver) {
            finishRound();
        }
        
        draw();
    }, 100);
}

function finishRound() {
    const winnerName = !game.player1.hasCards() ? "You" : "Computer";
    
    game.finishRound();
    const scores = game.roundScoresHistory[game.roundScoresHistory.length - 1];
    
    message = `Round ${game.roundNumber} over! ${winnerName} won! Scores: You ${scores[0]}, Computer ${scores[1]}`;
    draw();
    
    if (game.isGameOver()) {
        gameOver = true;
        const winner = game.getWinner();
        
        document.getElementById('winnerText').textContent = `Winner: ${winner.name}!`;
        document.getElementById('finalScores').textContent = 
            `Final Scores\nYou: ${game.player1.score}\nComputer: ${game.player2.score}`;
        document.getElementById('gameOverScreen').style.display = 'flex';
    } else {
        setTimeout(() => {
            game.startNewRound();
            message = `Round ${game.roundNumber}/14 started!`;
            draw();
            
            if (game.currentRound.currentPlayerIdx === 1) {
                aiTurn();
            }
        }, 2000);
    }
}

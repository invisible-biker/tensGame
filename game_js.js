/**
 * Core game logic for the card shedding game (PWA version)
 * Converted from Python to JavaScript
 */

const SUITS = ['♥', '♦', '♣', '♠'];
const SUIT_COLORS = {'♥': 'red', '♦': 'red', '♣': 'black', '♠': 'black'};

class Card {
    constructor(rank, suit) {
        this.rank = rank; // 1-13 (Ace through King)
        this.suit = suit;
    }

    getGameValue() {
        return this.rank;
    }

    getScoreValue() {
        if (this.rank === 1) return 1;  // Ace
        if (this.rank === 10) return 50; // 10
        if (this.rank >= 2 && this.rank <= 9) return 5; // 2-9
        return 10; // J, Q, K
    }

    getRankName() {
        const names = {1: 'A', 11: 'J', 12: 'Q', 13: 'K'};
        return names[this.rank] || this.rank.toString();
    }

    toString() {
        return this.getRankName() + this.suit;
    }

    getSuitColor() {
        return SUIT_COLORS[this.suit];
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.reset();
    }

    reset() {
        this.cards = [];
        // Two decks
        for (let d = 0; d < 2; d++) {
            for (let suit of SUITS) {
                for (let rank = 1; rank <= 13; rank++) {
                    this.cards.push(new Card(rank, suit));
                }
            }
        }
        this.shuffle();
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    draw(count = 1) {
        const drawn = [];
        for (let i = 0; i < Math.min(count, this.cards.length); i++) {
            drawn.push(this.cards.pop());
        }
        return drawn;
    }

    get length() {
        return this.cards.length;
    }
}

class FrontPorch {
    constructor() {
        this.stacks = [[], [], [], []]; // 4 stacks
    }

    setup(deck) {
        // Place 4 face-down cards
        const faceDown = deck.draw(4);
        for (let i = 0; i < 4; i++) {
            this.stacks[i] = [faceDown[i]];
        }
        
        // Place 4 face-up cards on top
        const faceUp = deck.draw(4);
        for (let i = 0; i < 4; i++) {
            this.stacks[i].push(faceUp[i]);
        }
    }

    getPlayableCards() {
        const playable = [];
        for (let i = 0; i < 4; i++) {
            if (this.stacks[i].length > 0) {
                playable.push([i, this.stacks[i][this.stacks[i].length - 1]]);
            }
        }
        return playable;
    }

    playCard(stackIndex) {
        if (stackIndex >= 0 && stackIndex < 4 && this.stacks[stackIndex].length > 0) {
            return this.stacks[stackIndex].pop();
        }
        return null;
    }

    isEmpty() {
        return this.stacks.every(stack => stack.length === 0);
    }

    getAllCards() {
        return this.stacks.flat();
    }
}

class DiscardPile {
    constructor() {
        this.cards = [];
    }

    addCards(cards) {
        this.cards.push(...cards);
    }

    getTopValue() {
        return this.cards.length > 0 ? this.cards[this.cards.length - 1].getGameValue() : null;
    }

    countValue(value) {
        return this.cards.filter(card => card.getGameValue() === value).length;
    }

    removeCardsByValue(value) {
        const removed = this.cards.filter(card => card.getGameValue() === value);
        this.cards = this.cards.filter(card => card.getGameValue() !== value);
        return removed;
    }

    takeAll() {
        const cards = [...this.cards];
        this.cards = [];
        return cards;
    }

    clear() {
        this.cards = [];
    }

    isEmpty() {
        return this.cards.length === 0;
    }

    get length() {
        return this.cards.length;
    }
}

class Player {
    constructor(name, isHuman = false) {
        this.name = name;
        this.isHuman = isHuman;
        this.hand = [];
        this.frontPorch = new FrontPorch();
        this.score = 0;
        this.availableHandSizes = this.shuffleArray([...Array(13).keys()].map(x => x + 1)); // 1-13
    }

    setupRound(deck, roundNum) {
        this.frontPorch = new FrontPorch();
        this.frontPorch.setup(deck);
        
        // Draw cards into hand (0 for round 14)
        if (roundNum <= 13) {
            const handSize = this.availableHandSizes.pop();
            this.hand = deck.draw(handSize);
        } else {
            this.hand = [];
        }
    }

    hasCards() {
        return this.hand.length > 0 || !this.frontPorch.isEmpty();
    }

    calculateScore() {
        let score = 0;
        for (let card of this.hand) {
            score += card.getScoreValue();
        }
        for (let card of this.frontPorch.getAllCards()) {
            score += card.getScoreValue();
        }
        return score;
    }

    getPlayableActions() {
        const actions = [];
        
        // Group hand cards by value
        const handByValue = {};
        this.hand.forEach((card, i) => {
            const value = card.getGameValue();
            if (!handByValue[value]) handByValue[value] = [];
            handByValue[value].push(i);
        });
        
        // Group porch cards by value
        const porchByValue = {};
        const playablePorch = this.frontPorch.getPlayableCards();
        for (let [stackIdx, card] of playablePorch) {
            const value = card.getGameValue();
            if (!porchByValue[value]) porchByValue[value] = [];
            porchByValue[value].push(stackIdx);
        }
        
        // Get all unique values
        const allValues = new Set([...Object.keys(handByValue).map(Number), ...Object.keys(porchByValue).map(Number)]);
        
        for (let value of allValues) {
            const handIndices = handByValue[value] || [];
            const porchIndices = porchByValue[value] || [];
            
            // Hand only
            if (handIndices.length > 0) {
                for (let count = 1; count <= handIndices.length; count++) {
                    actions.push([handIndices.slice(0, count), []]);
                }
            }
            
            // Porch only
            if (porchIndices.length > 0) {
                for (let stackIdx of porchIndices) {
                    actions.push([[], [stackIdx]]);
                }
            }
            
            // Hand + porch combinations
            if (handIndices.length > 0 && porchIndices.length > 0) {
                for (let porchIdx of porchIndices) {
                    for (let handCount = 1; handCount <= handIndices.length; handCount++) {
                        actions.push([handIndices.slice(0, handCount), [porchIdx]]);
                    }
                }
            }
        }
        
        return actions;
    }

    shuffleArray(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}

class Round {
    constructor(roundNum, player1, player2, startingPlayerIdx) {
        this.roundNumber = roundNum;
        this.players = [player1, player2];
        this.currentPlayerIdx = startingPlayerIdx;
        this.discardPile = new DiscardPile();
        this.deck = new Deck();
        
        // Setup players
        for (let player of this.players) {
            player.setupRound(this.deck, roundNum);
        }
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIdx];
    }

    switchPlayer() {
        this.currentPlayerIdx = 1 - this.currentPlayerIdx;
    }

    playCards(handIndices = [], porchIndices = []) {
        const player = this.getCurrentPlayer();
        const playedCards = [];
        
        // Collect cards from hand
        if (handIndices.length > 0) {
            // Sort in reverse to avoid index shifting
            const sortedIndices = [...handIndices].sort((a, b) => b - a);
            for (let idx of sortedIndices) {
                if (idx >= 0 && idx < player.hand.length) {
                    playedCards.push(player.hand.splice(idx, 1)[0]);
                }
            }
            playedCards.reverse();
        }
        
        // Collect cards from porch
        if (porchIndices.length > 0) {
            for (let stackIdx of porchIndices) {
                const card = player.frontPorch.playCard(stackIdx);
                if (card) playedCards.push(card);
            }
        }
        
        if (playedCards.length === 0) {
            return [false, "No cards to play", false];
        }
        
        // All played cards must have same value
        const playedValue = playedCards[0].getGameValue();
        if (!playedCards.every(card => card.getGameValue() === playedValue)) {
            // Put cards back
            player.hand.push(...playedCards);
            return [false, "All played cards must have the same value", false];
        }
        
        // Format card name
        const rankNames = {1: 'Ace', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 
                          10: '10', 11: 'Jack', 12: 'Queen', 13: 'King'};
        let cardName = rankNames[playedValue];
        if (playedCards.length > 1) {
            cardName += playedValue === 6 ? "es" : "s";
        }
        
        const playDescription = `Played ${playedCards.length} ${cardName}. `;
        
        // Add cards to discard pile
        this.discardPile.addCards(playedCards);
        
        // Process the play
        const [resultMsg, canContinue] = this._processPlay(playedValue, playedCards.length);
        const fullMsg = playDescription + resultMsg;
        
        // Check if player is out of cards
        if (!player.hasCards()) {
            return [true, fullMsg + " You win the round!", false];
        }
        
        // Switch players if they can't continue
        if (!canContinue) {
            this.switchPlayer();
        }
        
        return [true, fullMsg, canContinue];
    }

    _processPlay(playedValue, playedCount) {
        const player = this.getCurrentPlayer();
        
        // Check for 10s (immediate swipe)
        if (playedValue === 10) {
            this.discardPile.clear();
            return ["Entire pile swiped! Play again!", true];
        }
        
        // Get top value before these cards were played
        const pileCards = this.discardPile.cards.length > playedCount 
            ? this.discardPile.cards.slice(0, -playedCount) 
            : [];
        const previousTopValue = pileCards.length > 0 
            ? pileCards[pileCards.length - 1].getGameValue() 
            : null;
        
        // Check for 4+ of same value
        const countOfValue = this.discardPile.countValue(playedValue);
        
        if (countOfValue >= 4) {
            const swiped = this.discardPile.removeCardsByValue(playedValue);
            
            if (previousTopValue === null || playedValue <= previousTopValue) {
                // Swipe entire pile
                this.discardPile.clear();
                return ["4+ cards - entire pile swiped! Play again!", true];
            } else {
                // Swipe the 4+ cards, rest to hand
                const remaining = this.discardPile.takeAll();
                player.hand.push(...remaining);
                return [`4+ cards swiped, you take ${remaining.length} cards. Pile empty - play again!`, true];
            }
        }
        
        // Normal play resolution
        if (previousTopValue === null) {
            return ["Cards played.", false];
        } else if (playedValue <= previousTopValue) {
            return ["Valid play.", false];
        } else {
            // Played higher - take cards except matching value
            let takenCards = this.discardPile.cards.slice(0, -playedCount);
            takenCards = takenCards.filter(c => c.getGameValue() !== playedValue);
            
            // Keep only played cards (and any matching value from before)
            this.discardPile.cards = this.discardPile.cards.filter(
                c => c.getGameValue() === playedValue
            );
            
            player.hand.push(...takenCards);
            return [`Played higher! You take ${takenCards.length} cards.`, false];
        }
    }

    isRoundOver() {
        return !this.players[0].hasCards() || !this.players[1].hasCards();
    }

    getRoundScores() {
        return [this.players[0].calculateScore(), this.players[1].calculateScore()];
    }
}

class Game {
    constructor(player1Name = "Player 1", player2Name = "Player 2", 
                player1Human = true, player2Human = false) {
        this.player1 = new Player(player1Name, player1Human);
        this.player2 = new Player(player2Name, player2Human);
        this.currentRound = null;
        this.roundNumber = 0;
        this.roundScoresHistory = [];
    }

    startNewRound() {
        this.roundNumber++;
        
        // Determine starting player
        let startingIdx;
        if (this.roundNumber === 1) {
            // First round: player with most cards starts
            const p1Hand = this.player1.availableHandSizes.length > 0 ? this.player1.availableHandSizes[this.player1.availableHandSizes.length - 1] : 0;
            const p2Hand = this.player2.availableHandSizes.length > 0 ? this.player2.availableHandSizes[this.player2.availableHandSizes.length - 1] : 0;
            startingIdx = p1Hand >= p2Hand ? 0 : 1;
        } else {
            // Alternate
            startingIdx = (this.roundNumber - 1) % 2;
        }
        
        this.currentRound = new Round(this.roundNumber, this.player1, this.player2, startingIdx);
    }

    finishRound() {
        if (this.currentRound) {
            const scores = this.currentRound.getRoundScores();
            this.player1.score += scores[0];
            this.player2.score += scores[1];
            this.roundScoresHistory.push(scores);
        }
    }

    isGameOver() {
        return this.roundNumber >= 14;
    }

    getWinner() {
        if (!this.isGameOver()) return null;
        return this.player1.score <= this.player2.score ? this.player1 : this.player2;
    }
}

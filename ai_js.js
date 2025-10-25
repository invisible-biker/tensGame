/**
 * AI player implementations for the card shedding game
 * Includes SimpleAI and ISMCTS (Information Set Monte Carlo Tree Search)
 */

class SimpleAI {
    constructor(player) {
        this.player = player;
    }

    chooseAction(roundState) {
        const possibleActions = this.player.getPlayableActions();
        
        if (possibleActions.length === 0) {
            return [[], []];
        }
        
        const discardTop = roundState.discardPile.getTopValue();
        
        // Strategy:
        // 1. Play 10s if available
        // 2. Play cards <= discard top (safe play)
        // 3. Play lowest card > discard top
        // 4. Prefer playing more cards
        
        const tens = possibleActions.filter(a => this._getActionValue(a) === 10);
        if (tens.length > 0) {
            // Play the most 10s at once
            return tens.reduce((best, curr) => 
                (curr[0].length + curr[1].length) > (best[0].length + best[1].length) ? curr : best
            );
        }
        
        if (discardTop !== null) {
            // Find safe plays (<=)
            const safe = possibleActions.filter(a => this._getActionValue(a) <= discardTop);
            if (safe.length > 0) {
                // Play highest safe card, preferring more cards
                return safe.reduce((best, curr) => {
                    const bestVal = this._getActionValue(best);
                    const currVal = this._getActionValue(curr);
                    const bestCount = best[0].length + best[1].length;
                    const currCount = curr[0].length + curr[1].length;
                    return (currVal > bestVal || (currVal === bestVal && currCount > bestCount)) ? curr : best;
                });
            }
            
            // No safe play - play lowest card
            return possibleActions.reduce((best, curr) => {
                const bestVal = this._getActionValue(best);
                const currVal = this._getActionValue(curr);
                const bestCount = best[0].length + best[1].length;
                const currCount = curr[0].length + curr[1].length;
                return (currVal < bestVal || (currVal === bestVal && currCount < bestCount)) ? curr : best;
            });
        } else {
            // Empty pile - play lowest card
            return possibleActions.reduce((best, curr) => 
                this._getActionValue(curr) < this._getActionValue(best) ? curr : best
            );
        }
    }

    _getActionValue(action) {
        const [handIndices, porchIndices] = action;
        
        // Check hand
        if (handIndices.length > 0 && handIndices[0] < this.player.hand.length) {
            return this.player.hand[handIndices[0]].getGameValue();
        }
        
        // Check porch
        if (porchIndices.length > 0) {
            const playable = this.player.frontPorch.getPlayableCards();
            for (let [stackIdx, card] of playable) {
                if (porchIndices.includes(stackIdx)) {
                    return card.getGameValue();
                }
            }
        }
        
        return 0;
    }
}

class MCTSNode {
    constructor(state, action = null, parent = null) {
        this.state = state;
        this.action = action;
        this.parent = parent;
        this.children = [];
        this.visits = 0;
        this.wins = 0;
        this.playerIdx = state.currentPlayerIdx;
    }

    isFullyExpanded() {
        const player = this.state.getCurrentPlayer();
        const possibleActions = player.getPlayableActions();
        return this.children.length >= possibleActions.length;
    }

    isTerminal() {
        return this.state.isRoundOver();
    }

    ucb1(explorationWeight = 1.41) {
        if (this.visits === 0) return Infinity;
        
        const exploitation = this.wins / this.visits;
        const exploration = Math.sqrt(Math.log(this.parent.visits) / this.visits);
        return exploitation + explorationWeight * exploration;
    }
}

class ISMCTSAI {
    constructor(player, simulations = 500) {
        this.player = player;
        this.simulations = simulations;
    }

    chooseAction(roundState) {
        const possibleActions = this.player.getPlayableActions();
        
        if (possibleActions.length === 0) {
            return [[], []];
        }
        
        if (possibleActions.length === 1) {
            return possibleActions[0];
        }
        
        // Run ISMCTS with determinization
        const actionStats = new Map();
        
        for (let sim = 0; sim < this.simulations; sim++) {
            // Create determinized state
            const detState = this._determinize(roundState);
            
            // Run single MCTS iteration
            const root = new MCTSNode(detState);
            let node = this._select(root);
            
            if (!node.isTerminal()) {
                node = this._expand(node);
            }
            
            const result = this._simulate(node);
            this._backpropagate(node, result);
            
            // Track first action from root
            if (root.children.length > 0) {
                const bestChild = root.children.reduce((best, curr) => 
                    curr.visits > best.visits ? curr : best
                );
                const actionKey = JSON.stringify(bestChild.action);
                
                if (!actionStats.has(actionKey)) {
                    actionStats.set(actionKey, {wins: 0, visits: 0});
                }
                const stats = actionStats.get(actionKey);
                stats.visits++;
                stats.wins += result;
            }
        }
        
        // Choose action with best win rate
        if (actionStats.size > 0) {
            let bestAction = null;
            let bestWinRate = -1;
            
            for (let [actionKey, stats] of actionStats) {
                const winRate = stats.wins / Math.max(1, stats.visits);
                if (winRate > bestWinRate) {
                    bestWinRate = winRate;
                    bestAction = JSON.parse(actionKey);
                }
            }
            
            if (bestAction) return bestAction;
        }
        
        // Fallback
        return possibleActions[Math.floor(Math.random() * possibleActions.length)];
    }

    _determinize(roundState) {
        // Deep copy the state
        const detState = this._deepCopyRound(roundState);
        
        // Determine which player is AI
        const aiPlayerIdx = this.player === roundState.players[0] ? 0 : 1;
        const opponentIdx = 1 - aiPlayerIdx;
        const opponent = detState.players[opponentIdx];
        
        // Collect known cards
        const knownCards = [];
        
        // AI's cards
        knownCards.push(...detState.players[aiPlayerIdx].hand);
        for (let stack of detState.players[aiPlayerIdx].frontPorch.stacks) {
            knownCards.push(...stack);
        }
        
        // Opponent's face-up porch cards
        for (let stack of opponent.frontPorch.stacks) {
            if (stack.length > 1) {
                knownCards.push(stack[stack.length - 1]);
            }
        }
        
        // Discard pile and deck
        knownCards.push(...detState.discardPile.cards);
        knownCards.push(...detState.deck.cards);
        
        // Create pool of unknown cards
        const allCards = [];
        for (let i = 0; i < 2; i++) {
            for (let suit of SUITS) {
                for (let rank = 1; rank <= 13; rank++) {
                    allCards.push(new Card(rank, suit));
                }
            }
        }
        
        // Remove known cards
        const unknownPool = [];
        for (let card of allCards) {
            let found = false;
            for (let i = 0; i < knownCards.length; i++) {
                if (card.rank === knownCards[i].rank && card.suit === knownCards[i].suit) {
                    knownCards.splice(i, 1);
                    found = true;
                    break;
                }
            }
            if (!found) unknownPool.push(card);
        }
        
        // Shuffle unknown pool
        for (let i = unknownPool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [unknownPool[i], unknownPool[j]] = [unknownPool[j], unknownPool[i]];
        }
        
        // Assign to opponent's hidden cards
        let poolIdx = 0;
        opponent.hand = unknownPool.slice(poolIdx, poolIdx + opponent.hand.length);
        poolIdx += opponent.hand.length;
        
        // Assign to opponent's face-down porch cards
        for (let i = 0; i < opponent.frontPorch.stacks.length; i++) {
            const stack = opponent.frontPorch.stacks[i];
            if (stack.length >= 1 && poolIdx < unknownPool.length) {
                stack[0] = unknownPool[poolIdx++];
            }
        }
        
        return detState;
    }

    _select(node) {
        while (!node.isTerminal()) {
            if (!node.isFullyExpanded()) {
                return node;
            } else {
                node = node.children.reduce((best, curr) => 
                    curr.ucb1() > best.ucb1() ? curr : best
                );
            }
        }
        return node;
    }

    _expand(node) {
        const player = node.state.getCurrentPlayer();
        const possibleActions = player.getPlayableActions();
        
        const triedActions = new Set(
            node.children.map(c => JSON.stringify(c.action))
        );
        
        const untried = possibleActions.filter(
            a => !triedActions.has(JSON.stringify(a))
        );
        
        if (untried.length === 0) return node;
        
        const action = untried[Math.floor(Math.random() * untried.length)];
        const newState = this._deepCopyRound(node.state);
        const [handIndices, porchIndices] = action;
        newState.playCards(handIndices, porchIndices);
        
        const child = new MCTSNode(newState, action, node);
        node.children.push(child);
        return child;
    }

    _simulate(node) {
        const state = this._deepCopyRound(node.state);
        const aiPlayerIdx = this.player === state.players[0] ? 0 : 1;
        
        let moves = 0;
        const maxMoves = 200;
        
        while (!state.isRoundOver() && moves < maxMoves) {
            const currentPlayer = state.getCurrentPlayer();
            const actions = currentPlayer.getPlayableActions();
            
            if (actions.length === 0) break;
            
            const action = actions[Math.floor(Math.random() * actions.length)];
            const [success] = state.playCards(action[0], action[1]);
            
            if (!success) break;
            moves++;
        }
        
        // Determine winner
        let winnerIdx;
        if (!state.players[0].hasCards()) {
            winnerIdx = 0;
        } else if (!state.players[1].hasCards()) {
            winnerIdx = 1;
        } else {
            const scores = state.getRoundScores();
            winnerIdx = scores[0] <= scores[1] ? 0 : 1;
        }
        
        return winnerIdx === aiPlayerIdx ? 1 : 0;
    }

    _backpropagate(node, result) {
        const aiPlayerIdx = this.player === node.state.players[0] ? 0 : 1;
        
        while (node !== null) {
            node.visits++;
            if (node.parent && node.parent.playerIdx === aiPlayerIdx) {
                node.wins += result;
            }
            node = node.parent;
        }
    }

    _deepCopyRound(round) {
        // Create deep copy of round state
        const newRound = new Round(
            round.roundNumber,
            this._copyPlayer(round.players[0]),
            this._copyPlayer(round.players[1]),
            round.currentPlayerIdx
        );
        
        // Copy discard pile
        newRound.discardPile.cards = round.discardPile.cards.map(
            c => new Card(c.rank, c.suit)
        );
        
        // Copy deck
        newRound.deck.cards = round.deck.cards.map(
            c => new Card(c.rank, c.suit)
        );
        
        return newRound;
    }

    _copyPlayer(player) {
        const newPlayer = new Player(player.name, player.isHuman);
        newPlayer.hand = player.hand.map(c => new Card(c.rank, c.suit));
        newPlayer.score = player.score;
        newPlayer.availableHandSizes = [...player.availableHandSizes];
        
        // Copy front porch
        newPlayer.frontPorch.stacks = player.frontPorch.stacks.map(
            stack => stack.map(c => new Card(c.rank, c.suit))
        );
        
        return newPlayer;
    }
}

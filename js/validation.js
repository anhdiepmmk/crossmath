// Validation engine
const Validation = {
    mistakes: 0,
    maxMistakes: 3,
    currentPuzzle: null,

    init(puzzle) {
        this.currentPuzzle = puzzle;
        this.mistakes = 0;
        this.updateDisplay();
    },

    check(cell, value) {
        const key = `${cell.dataset.row},${cell.dataset.col}`;
        const correct = this.currentPuzzle.solution[key];

        if (Math.abs(value - correct) < 0.001) {
            this.onCorrect(cell);
        } else {
            this.onWrong(cell, value);
        }
    },

    onCorrect(cell) {
        cell.classList.add('locked', 'flash-correct');
        setTimeout(() => cell.classList.remove('flash-correct'), 500);
        // Check win
        if (Grid.isComplete()) {
            setTimeout(() => App.onWin(), 300);
        }
    },

    onWrong(cell, value) {
        this.mistakes++;
        this.updateDisplay();
        cell.classList.add('flash-wrong', 'shake');
        setTimeout(() => {
            cell.classList.remove('flash-wrong', 'shake', 'has-value');
            cell.textContent = '';
            delete cell.dataset.tileId;
            DragDrop.addTile(value);
        }, 500);

        if (this.mistakes >= this.maxMistakes) {
            setTimeout(() => App.onGameOver(), 600);
        }
    },

    updateDisplay() {
        document.getElementById('mistakes-display').textContent = `Mistakes: ${this.mistakes}/${this.maxMistakes}`;
    }
};

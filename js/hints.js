// Hint system
const Hints = {
    remaining: 3,
    maxHints: 3,

    init() {
        this.remaining = this.maxHints;
        this.updateDisplay();
        document.getElementById('hint-btn').addEventListener('click', () => this.use());
    },

    use() {
        if (this.remaining <= 0) return;
        const unfilled = Grid.getUnfilledBlanks();
        if (unfilled.length === 0) return;

        const [key, cell] = unfilled[Math.floor(Math.random() * unfilled.length)];
        const answer = parseFloat(cell.dataset.answer);

        cell.textContent = answer;
        cell.classList.add('hinted', 'has-value');
        this.remaining--;
        this.updateDisplay();

        if (Grid.isComplete()) {
            setTimeout(() => App.onWin(), 300);
        }
    },

    reset() {
        this.remaining = this.maxHints;
        this.updateDisplay();
    },

    updateDisplay() {
        const el = document.getElementById('hint-count');
        el.textContent = this.remaining;
        document.getElementById('hint-btn').style.opacity = this.remaining > 0 ? '1' : '0.4';
    }
};

// Main app controller
const App = {
    currentLevel: null,
    currentPuzzle: null,
    isEndless: false,
    endlessCount: 0,
    progress: {},

    init() {
        this.loadProgress();
        Grid.init();
        DragDrop.init();
        Timer.init();
        Hints.init();
        Themes.init();
        this.bindEvents();
        this.updateLevelButtons();
    },

    bindEvents() {
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => this.startLevel(parseInt(btn.dataset.level)));
        });
        document.getElementById('endless-btn').addEventListener('click', () => this.startEndless());
        document.getElementById('back-btn').addEventListener('click', () => this.showScreen('level-select'));
        document.getElementById('reset-btn').addEventListener('click', () => this.resetLevel());
        document.getElementById('win-next').addEventListener('click', () => this.nextLevel());
        document.getElementById('win-replay').addEventListener('click', () => this.resetLevel());
        document.getElementById('win-menu').addEventListener('click', () => this.showScreen('level-select'));
        document.getElementById('gameover-retry').addEventListener('click', () => this.resetLevel());
        document.getElementById('gameover-menu').addEventListener('click', () => this.showScreen('level-select'));
    },

    showScreen(id) {
        Timer.stop();
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        this.hideModals();
        if (id === 'level-select') this.updateLevelButtons();
    },

    startLevel(level) {
        this.currentLevel = level;
        this.isEndless = false;
        const variants = PUZZLES[level - 1];
        this.currentPuzzle = variants[Math.floor(Math.random() * variants.length)];
        document.getElementById('level-title').textContent = `LEVEL ${level}`;
        this.loadPuzzle();
    },

    startEndless() {
        this.isEndless = true;
        this.endlessCount++;
        document.getElementById('level-title').textContent = `ENDLESS #${this.endlessCount}`;

        const diff = Math.min(this.endlessCount, 20);
        const config = {
            width: 13,
            height: 13,
            min: 1,
            max: 10 + diff * 2,
            step: diff > 10 ? 0.5 : 1,
            operators: diff < 5 ? ['+', '-'] : ['+', '-', '×', '÷'],
            blankRatio: 0.4 + Math.min(diff * 0.01, 0.2)
        };

        const generator = new CrossMathGenerator(config);
        let puzzle = null;
        for (let i = 0; i < 5; i++) {
            puzzle = generator.generate();
            if (puzzle && Object.keys(puzzle.solution).length >= 3) break;
        }

        if (!puzzle) {
            alert('Failed to generate puzzle. Try again!');
            return;
        }

        this.currentPuzzle = puzzle;
        this.loadPuzzle();
    },

    loadPuzzle() {
        this.showScreen('game-screen');
        Grid.render(this.currentPuzzle);
        DragDrop.renderTiles(this.currentPuzzle.tiles);
        DragDrop.setupCells();
        Validation.init(this.currentPuzzle);
        Hints.reset();
        Timer.start();
    },

    resetLevel() {
        this.hideModals();
        if (this.isEndless) {
            this.loadPuzzle();
        } else {
            this.loadPuzzle();
        }
    },

    nextLevel() {
        this.hideModals();
        if (this.isEndless) {
            this.startEndless();
        } else if (this.currentLevel < 10) {
            this.startLevel(this.currentLevel + 1);
        } else {
            this.showScreen('level-select');
        }
    },

    onWin() {
        Timer.stop();
        const time = Timer.getTime();
        const stars = Math.max(1, 3 - Validation.mistakes);

        // Save progress
        if (!this.isEndless) {
            const key = `level_${this.currentLevel}`;
            if (!this.progress[key] || this.progress[key].stars < stars) {
                this.progress[key] = {stars, time};
                this.saveProgress();
            }
        } else {
            this.progress.endlessCompleted = (this.progress.endlessCompleted || 0) + 1;
            this.saveProgress();
        }

        // Show modal
        document.getElementById('win-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('win-time').textContent = `Time: ${Timer.formatTime(time)}`;
        document.getElementById('win-modal').classList.remove('hidden');
    },

    onGameOver() {
        Timer.stop();
        document.getElementById('gameover-modal').classList.remove('hidden');
    },

    hideModals() {
        document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    },

    updateLevelButtons() {
        document.querySelectorAll('.level-btn').forEach(btn => {
            const level = btn.dataset.level;
            const data = this.progress[`level_${level}`];
            btn.classList.toggle('completed', !!data);
            if (data) btn.title = `${data.stars}⭐ - ${Timer.formatTime(data.time)}`;
        });
    },

    loadProgress() {
        try {
            this.progress = JSON.parse(localStorage.getItem('crossmath-progress')) || {};
        } catch { this.progress = {}; }
    },

    saveProgress() {
        localStorage.setItem('crossmath-progress', JSON.stringify(this.progress));
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());

// Grid rendering module
const Grid = {
    container: null,
    cells: {},

    init() {
        this.container = document.getElementById('grid-container');
    },

    render(puzzle) {
        this.container.innerHTML = '';
        this.cells = {};
        const grid = puzzle.grid;
        const rows = grid.length;
        const cols = Math.max(...grid.map(r => r.length));

        this.container.style.gridTemplateColumns = `repeat(${cols}, auto)`;
        this.container.style.gridTemplateRows = `repeat(${rows}, auto)`;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cellData = (grid[r] && c < grid[r].length) ? grid[r][c] : {t:"empty"};
                const el = document.createElement('div');
                el.className = `grid-cell type-${cellData.t}`;
                el.dataset.row = r;
                el.dataset.col = c;

                if (cellData.t === 'number') {
                    el.textContent = cellData.v;
                } else if (cellData.t === 'operator') {
                    el.textContent = cellData.v;
                } else if (cellData.t === 'equals') {
                    el.textContent = '=';
                } else if (cellData.t === 'blank') {
                    el.dataset.answer = cellData.v;
                    this.cells[`${r},${c}`] = el;
                }

                this.container.appendChild(el);
            }
        }
    },

    getBlankCells() {
        return Object.entries(this.cells).filter(([key, el]) => !el.classList.contains('locked') && !el.classList.contains('hinted'));
    },

    getUnfilledBlanks() {
        return Object.entries(this.cells).filter(([key, el]) => !el.classList.contains('locked') && !el.classList.contains('hinted') && !el.classList.contains('has-value'));
    },

    isComplete() {
        return Object.values(this.cells).every(el => el.classList.contains('locked') || el.classList.contains('hinted'));
    },

    reset() {
        Object.values(this.cells).forEach(el => {
            el.textContent = '';
            el.className = 'grid-cell type-blank';
            delete el.dataset.tileId;
        });
    }
};

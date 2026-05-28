// Drag-and-drop + tap-to-place module
const DragDrop = {
    pool: null,
    tiles: [],
    selectedTile: null,
    tileIdCounter: 0,

    init() {
        this.pool = document.getElementById('tile-pool');
        this.pool.addEventListener('dragover', e => e.preventDefault());
        this.pool.addEventListener('drop', e => this.handlePoolDrop(e));
        document.addEventListener('click', e => this.handleDocClick(e));
    },

    renderTiles(tileValues) {
        this.pool.innerHTML = '';
        this.tiles = [];
        this.tileIdCounter = 0;
        tileValues.forEach(v => this.addTile(v));
    },

    addTile(value) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.textContent = value;
        tile.draggable = true;
        tile.dataset.value = value;
        tile.dataset.tileId = this.tileIdCounter++;
        tile.addEventListener('dragstart', e => this.handleDragStart(e, tile));
        tile.addEventListener('dragend', e => this.handleDragEnd(e, tile));
        tile.addEventListener('click', e => { e.stopPropagation(); this.handleTileClick(tile); });
        this.pool.appendChild(tile);
        this.tiles.push(tile);
    },

    setupCells() {
        Object.values(Grid.cells).forEach(cell => {
            cell.addEventListener('dragover', e => { e.preventDefault(); cell.classList.add('drag-over'); });
            cell.addEventListener('dragleave', () => cell.classList.remove('drag-over'));
            cell.addEventListener('drop', e => this.handleCellDrop(e, cell));
            cell.addEventListener('click', e => { e.stopPropagation(); this.handleCellClick(cell); });
        });
    },

    handleDragStart(e, tile) {
        e.dataTransfer.setData('text/plain', tile.dataset.tileId);
        e.dataTransfer.setData('value', tile.dataset.value);
        e.dataTransfer.setData('source', tile.parentElement === this.pool ? 'pool' : 'cell');
        if (tile.parentElement !== this.pool) {
            e.dataTransfer.setData('sourceCell', `${tile.parentElement.dataset.row},${tile.parentElement.dataset.col}`);
        }
        tile.classList.add('dragging');
    },

    handleDragEnd(e, tile) {
        tile.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    },

    handleCellDrop(e, cell) {
        e.preventDefault();
        cell.classList.remove('drag-over');
        if (cell.classList.contains('locked') || cell.classList.contains('hinted')) return;

        const tileId = e.dataTransfer.getData('text/plain');
        const value = e.dataTransfer.getData('value');
        const source = e.dataTransfer.getData('source');

        // If cell already has a value, return it to pool
        if (cell.classList.contains('has-value')) {
            this.returnCellToPool(cell);
        }

        // Remove from source
        if (source === 'pool') {
            const tile = this.pool.querySelector(`[data-tile-id="${tileId}"]`);
            if (tile) tile.remove();
        } else {
            const sourceKey = e.dataTransfer.getData('sourceCell');
            const sourceCell = Grid.cells[sourceKey];
            if (sourceCell) {
                sourceCell.textContent = '';
                sourceCell.classList.remove('has-value');
                delete sourceCell.dataset.tileId;
            }
        }

        this.placeValue(cell, value, tileId);
    },

    handlePoolDrop(e) {
        e.preventDefault();
        const source = e.dataTransfer.getData('source');
        if (source === 'cell') {
            const sourceKey = e.dataTransfer.getData('sourceCell');
            const value = e.dataTransfer.getData('value');
            const sourceCell = Grid.cells[sourceKey];
            if (sourceCell) {
                sourceCell.textContent = '';
                sourceCell.classList.remove('has-value');
                delete sourceCell.dataset.tileId;
                this.addTile(parseFloat(value));
            }
        }
    },

    handleTileClick(tile) {
        if (this.selectedTile === tile) {
            tile.classList.remove('selected');
            this.selectedTile = null;
        } else {
            if (this.selectedTile) this.selectedTile.classList.remove('selected');
            this.selectedTile = tile;
            tile.classList.add('selected');
        }
    },

    handleCellClick(cell) {
        if (cell.classList.contains('locked') || cell.classList.contains('hinted')) return;

        if (this.selectedTile) {
            // Place selected tile
            if (cell.classList.contains('has-value')) {
                this.returnCellToPool(cell);
            }
            const value = this.selectedTile.dataset.value;
            const tileId = this.selectedTile.dataset.tileId;
            this.selectedTile.remove();
            this.selectedTile = null;
            this.placeValue(cell, value, tileId);
        } else if (cell.classList.contains('has-value')) {
            // Pick up from cell
            const value = parseFloat(cell.textContent);
            cell.textContent = '';
            cell.classList.remove('has-value');
            delete cell.dataset.tileId;
            this.addTile(value);
        }
    },

    handleDocClick(e) {
        if (this.selectedTile && !e.target.closest('.tile') && !e.target.closest('.grid-cell')) {
            this.selectedTile.classList.remove('selected');
            this.selectedTile = null;
        }
    },

    placeValue(cell, value, tileId) {
        cell.textContent = value;
        cell.classList.add('has-value', 'tile-drop');
        cell.dataset.tileId = tileId;
        setTimeout(() => cell.classList.remove('tile-drop'), 300);
        // Trigger validation
        Validation.check(cell, parseFloat(value));
    },

    returnCellToPool(cell) {
        const val = parseFloat(cell.textContent);
        cell.textContent = '';
        cell.classList.remove('has-value');
        delete cell.dataset.tileId;
        this.addTile(val);
    },

    clearSelection() {
        if (this.selectedTile) {
            this.selectedTile.classList.remove('selected');
            this.selectedTile = null;
        }
    }
};

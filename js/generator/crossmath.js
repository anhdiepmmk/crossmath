// CrossMath puzzle generator
class CrossMathGenerator {
    constructor(config = {}) {
        this.config = {
            width: config.width || 15,
            height: config.height || 15,
            min: config.min || 1,
            max: config.max || 20,
            step: config.step || 1,
            operators: config.operators || ['+', '-', '×', '÷'],
            blankRatio: config.blankRatio || 0.5,
            ...config
        };
    }

    generate() {
        const nf = new NumberFactory(this.config.min, this.config.max, this.config.step);
        const of = new OperatorFactory(this.config.operators);
        const resolver = new ExpressionResolver(nf, of);
        const map = new ExpressionMap(this.config.width, this.config.height);
        const deadPoints = new Set();

        // Place initial equation at center
        const startExpr = resolver.resolve(new Expression());
        if (!startExpr) return null;

        const startX = Math.floor(this.config.width / 2) - 2;
        const startY = Math.floor(this.config.height / 2);
        const dir = Math.random() < 0.5 ? 'H' : 'V';
        if (!map.put(startX, startY, dir, startExpr)) return null;

        // Iteratively extend
        let lastVersion = -1;
        let iterations = 0;
        const maxIterations = 50;

        while (lastVersion !== map.version && iterations < maxIterations) {
            lastVersion = map.version;
            iterations++;
            const points = [...map.getAllOperandPoints()];
            this._shuffle(points);

            for (const point of points) {
                const directions = Math.random() < 0.5 ? ['H', 'V'] : ['V', 'H'];
                for (const d of directions) {
                    // Try different offsets for the expression passing through this point
                    for (let offset = 0; offset >= -4; offset -= 2) {
                        const x = d === 'H' ? point.x + offset : point.x;
                        const y = d === 'V' ? point.y + offset : point.y;
                        const key = `${x},${y},${d}`;
                        if (deadPoints.has(key)) continue;
                        if (x < 0 || y < 0) continue;
                        if (d === 'H' && x + 5 > map.width) continue;
                        if (d === 'V' && y + 5 > map.height) continue;
                        if (!map.checkFrame(x, y, d, 5)) continue;

                        const values = map.getValues(x, y, d, 5);
                        if (!values) continue;
                        if (values.every(v => v !== null)) continue; // Already full
                        if (values.every(v => v === null)) continue; // No intersection

                        const expr = Expression.fromList(values);
                        const resolved = resolver.resolve(expr);
                        if (!resolved) {
                            deadPoints.add(key);
                            continue;
                        }

                        if (map.put(x, y, d, resolved)) {
                            break;
                        } else {
                            deadPoints.add(key);
                        }
                    }
                    if (map.version !== lastVersion) break;
                }
                if (map.version !== lastVersion) break;
            }
        }

        return this._convertToPuzzle(map, nf);
    }

    // Generate N independent small puzzles and tile them side-by-side (or in a 2xN grid)
    // with `spacing` empty rows/columns between clusters.
    // Returns a merged puzzle: { grid, solution, tiles, id, difficulty }.
    generateMultiCluster(clusterCount, clusterConfig, spacing = 2, rows = 1) {
        const cols = Math.ceil(clusterCount / rows);
        const subPuzzles = [];
        for (let i = 0; i < clusterCount; i++) {
            const sub = new CrossMathGenerator(clusterConfig).generate();
            if (!sub) return null;
            subPuzzles.push(sub);
        }
        // Compute row and column dimensions for tile placement
        const tileRowHeights = Array(rows).fill(0);
        const tileColWidths = Array(cols).fill(0);
        subPuzzles.forEach((sub, i) => {
            const tr = Math.floor(i / cols), tc = i % cols;
            tileRowHeights[tr] = Math.max(tileRowHeights[tr], sub.grid.length);
            tileColWidths[tc] = Math.max(tileColWidths[tc], sub.grid[0].length);
        });
        const totalH = tileRowHeights.reduce((a, b) => a + b, 0) + spacing * (rows - 1);
        const totalW = tileColWidths.reduce((a, b) => a + b, 0) + spacing * (cols - 1);
        const grid = Array.from({length: totalH}, () => Array.from({length: totalW}, () => ({t: 'empty'})));
        const solution = {};
        const tiles = [];
        let rowOffset = 0;
        for (let tr = 0; tr < rows; tr++) {
            let colOffset = 0;
            for (let tc = 0; tc < cols; tc++) {
                const idx = tr * cols + tc;
                if (idx >= subPuzzles.length) break;
                const sub = subPuzzles[idx];
                for (let r = 0; r < sub.grid.length; r++) {
                    for (let c = 0; c < sub.grid[r].length; c++) {
                        const cell = sub.grid[r][c];
                        grid[rowOffset + r][colOffset + c] = cell;
                        if (cell.t === 'blank') {
                            solution[`${rowOffset + r},${colOffset + c}`] = cell.v;
                        }
                    }
                }
                sub.tiles.forEach(t => tiles.push(t));
                colOffset += tileColWidths[tc] + spacing;
            }
            rowOffset += tileRowHeights[tr] + spacing;
        }
        // Add a few extra distractors
        const nf = new NumberFactory(clusterConfig.min, clusterConfig.max, clusterConfig.step || 1);
        for (let i = 0; i < 3; i++) tiles.push(nf.next());
        this._shuffle(tiles);
        return { id: 'multi', difficulty: clusterConfig.difficulty || 'mixed', grid, solution, tiles };
    }

    // Generate using a list of seed equations to anchor the layout shape, then
    // run the same iterative extension as generate(). seeds = [{x, y, dir: 'H'|'V'}, ...]
    generateFromSeeds(seeds) {
        const nf = new NumberFactory(this.config.min, this.config.max, this.config.step);
        const of = new OperatorFactory(this.config.operators);
        const resolver = new ExpressionResolver(nf, of);
        const map = new ExpressionMap(this.config.width, this.config.height);
        const deadPoints = new Set();

        // Place seed equations
        let placed = 0;
        for (const seed of seeds) {
            const expr = resolver.resolve(new Expression());
            if (!expr) continue;
            if (seed.x < 0 || seed.y < 0) continue;
            if (seed.dir === 'H' && seed.x + 5 > map.width) continue;
            if (seed.dir === 'V' && seed.y + 5 > map.height) continue;
            if (!map.checkFrame(seed.x, seed.y, seed.dir, 5)) continue;
            if (map.put(seed.x, seed.y, seed.dir, expr)) placed++;
        }
        if (placed < 1) return null;

        // Iteratively extend (same loop as generate())
        let lastVersion = -1, iterations = 0;
        const maxIterations = 50;
        while (lastVersion !== map.version && iterations < maxIterations) {
            lastVersion = map.version;
            iterations++;
            const points = [...map.getAllOperandPoints()];
            this._shuffle(points);
            for (const point of points) {
                const directions = Math.random() < 0.5 ? ['H', 'V'] : ['V', 'H'];
                for (const d of directions) {
                    for (let offset = 0; offset >= -4; offset -= 2) {
                        const x = d === 'H' ? point.x + offset : point.x;
                        const y = d === 'V' ? point.y + offset : point.y;
                        const key = `${x},${y},${d}`;
                        if (deadPoints.has(key)) continue;
                        if (x < 0 || y < 0) continue;
                        if (d === 'H' && x + 5 > map.width) continue;
                        if (d === 'V' && y + 5 > map.height) continue;
                        if (!map.checkFrame(x, y, d, 5)) continue;
                        const values = map.getValues(x, y, d, 5);
                        if (!values) continue;
                        if (values.every(v => v !== null)) continue;
                        if (values.every(v => v === null)) continue;
                        const expr = Expression.fromList(values);
                        const resolved = resolver.resolve(expr);
                        if (!resolved) { deadPoints.add(key); continue; }
                        if (map.put(x, y, d, resolved)) break;
                        else deadPoints.add(key);
                    }
                    if (map.version !== lastVersion) break;
                }
                if (map.version !== lastVersion) break;
            }
        }
        return this._convertToPuzzle(map, nf);
    }

    _convertToPuzzle(map, nf) {
        // Find bounding box of non-null cells
        let minR = map.height, maxR = 0, minC = map.width, maxC = 0;
        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                if (map.map[y][x] !== null) {
                    minR = Math.min(minR, y); maxR = Math.max(maxR, y);
                    minC = Math.min(minC, x); maxC = Math.max(maxC, x);
                }
            }
        }

        if (minR > maxR) return null; // Empty grid

        const grid = [];
        const solution = {};
        const allNumbers = [];

        for (let y = minR; y <= maxR; y++) {
            const row = [];
            for (let x = minC; x <= maxC; x++) {
                const val = map.map[y][x];
                if (val === null) {
                    row.push({t: 'empty'});
                } else if (val === '=') {
                    row.push({t: 'equals'});
                } else if (typeof val === 'string') {
                    row.push({t: 'operator', v: val});
                } else {
                    allNumbers.push({r: y - minR, c: x - minC, v: val});
                    row.push({t: 'number', v: val});
                }
            }
            grid.push(row);
        }

        // Select blanks — must yield a uniquely-solvable puzzle.
        // Strategy: shuffle candidates, greedily add blanks while the puzzle stays unique-solvable.
        this._shuffle(allNumbers);
        const targetCount = Math.max(3, Math.floor(allNumbers.length * this.config.blankRatio));
        const blanks = [];
        const blankSet = new Set();
        for (const cand of allNumbers) {
            if (blanks.length >= targetCount) break;
            blankSet.add(`${cand.r},${cand.c}`);
            if (this._isUniquelySolvable(grid, blankSet)) {
                blanks.push(cand);
            } else {
                blankSet.delete(`${cand.r},${cand.c}`);
            }
        }
        if (blanks.length < 3) return null;

        blanks.forEach(b => {
            grid[b.r][b.c] = {t: 'blank', v: b.v};
            solution[`${b.r},${b.c}`] = b.v;
        });

        // Create tile pool: correct answers + distractors
        const tiles = blanks.map(b => b.v);
        const distractorCount = Math.max(2, Math.floor(blanks.length * 0.3));
        for (let i = 0; i < distractorCount; i++) {
            tiles.push(nf.next());
        }
        this._shuffle(tiles);

        return { id: 'endless', difficulty: 'endless', grid, solution, tiles };
    }

    // Check: given the grid and a set of cells marked blank, can every blank
    // be uniquely determined by constraint propagation from fixed numbers?
    _isUniquelySolvable(grid, blankSet) {
        const h = grid.length, w = grid[0].length;
        const equations = [];
        // Horizontal: cell at (r,c) starts an equation if cells c..c+4 are non-empty in row r
        for (let r = 0; r < h; r++) {
            for (let c = 0; c + 4 < w; c++) {
                const cells = [grid[r][c], grid[r][c+1], grid[r][c+2], grid[r][c+3], grid[r][c+4]];
                if (this._isEquation(cells)) {
                    equations.push({cells: [{r,c:c},{r,c:c+2},{r,c:c+4}], op: cells[1].v});
                }
            }
        }
        // Vertical
        for (let c = 0; c < w; c++) {
            for (let r = 0; r + 4 < h; r++) {
                const cells = [grid[r][c], grid[r+1][c], grid[r+2][c], grid[r+3][c], grid[r+4][c]];
                if (this._isEquation(cells)) {
                    equations.push({cells: [{r,c},{r:r+2,c},{r:r+4,c}], op: cells[1].v});
                }
            }
        }

        // known[r][c] = value (number) if pinned, else undefined
        const known = Array.from({length: h}, () => Array(w).fill(undefined));
        for (let r = 0; r < h; r++) {
            for (let c = 0; c < w; c++) {
                const cell = grid[r][c];
                if (cell.t === 'number' && !blankSet.has(`${r},${c}`)) {
                    known[r][c] = cell.v;
                }
            }
        }

        let progress = true;
        while (progress) {
            progress = false;
            for (const eq of equations) {
                const [a, b, res] = eq.cells;
                const va = known[a.r][a.c], vb = known[b.r][b.c], vr = known[res.r][res.c];
                const unknowns = [va, vb, vr].filter(v => v === undefined).length;
                if (unknowns !== 1) continue;
                let solved = null, target = null;
                if (va === undefined)      { solved = this._solveOperand1(vb, eq.op, vr); target = a; }
                else if (vb === undefined) { solved = this._solveOperand2(va, eq.op, vr); target = b; }
                else                       { solved = this._compute(va, eq.op, vb);       target = res; }
                if (solved === null || !Number.isFinite(solved)) return false;
                // Verify it matches the actual underlying value (the generator already filled these)
                const actual = grid[target.r][target.c].v;
                if (Math.abs(solved - actual) > 0.001) return false;
                known[target.r][target.c] = solved;
                progress = true;
            }
        }
        // Every blank must now be known
        for (const key of blankSet) {
            const [r, c] = key.split(',').map(Number);
            if (known[r][c] === undefined) return false;
        }
        return true;
    }

    _isEquation(cells) {
        return cells[0] && cells[0].t === 'number'
            && cells[1] && cells[1].t === 'operator'
            && cells[2] && cells[2].t === 'number'
            && cells[3] && cells[3].t === 'equals'
            && cells[4] && cells[4].t === 'number';
    }

    _compute(a, op, b) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '×': return a * b;
            case '÷': return Math.abs(b) < 0.001 ? null : a / b;
        }
        return null;
    }
    _solveOperand1(b, op, r) {
        switch (op) {
            case '+': return r - b;
            case '-': return r + b;
            case '×': return Math.abs(b) < 0.001 ? null : r / b;
            case '÷': return r * b;
        }
        return null;
    }
    _solveOperand2(a, op, r) {
        switch (op) {
            case '+': return r - a;
            case '-': return a - r;
            case '×': return Math.abs(a) < 0.001 ? null : r / a;
            case '÷': return Math.abs(r) < 0.001 ? null : a / r;
        }
        return null;
    }

    _shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
}

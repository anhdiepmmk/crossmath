// Expression map: 2D grid storage for the generator
class ExpressionMap {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.map = Array.from({length: height}, () => Array(width).fill(null));
        this.operandPoints = [];
        this.version = 0;
    }

    get(x, y) {
        if (x < 0 || y < 0 || x >= this.width || y >= this.height) return undefined;
        return this.map[y][x];
    }

    getValues(x, y, direction, length) {
        const vals = [];
        for (let i = 0; i < length; i++) {
            const cx = direction === 'H' ? x + i : x;
            const cy = direction === 'V' ? y + i : y;
            if (cx < 0 || cy < 0 || cx >= this.width || cy >= this.height) return null;
            vals.push(this.map[cy][cx]);
        }
        return vals;
    }

    put(x, y, direction, expression) {
        const values = expression.values();
        // Pre-check: no conflicts
        for (let i = 0; i < values.length; i++) {
            const cx = direction === 'H' ? x + i : x;
            const cy = direction === 'V' ? y + i : y;
            if (cx < 0 || cy < 0 || cx >= this.width || cy >= this.height) return false;
            const existing = this.map[cy][cx];
            if (existing !== null) {
                if (typeof existing === 'number' && typeof values[i] === 'number') {
                    if (Math.abs(existing - values[i]) > 0.001) return false;
                } else if (existing !== values[i]) return false;
            }
        }
        // Place
        for (let i = 0; i < values.length; i++) {
            const cx = direction === 'H' ? x + i : x;
            const cy = direction === 'V' ? y + i : y;
            if (this.map[cy][cx] === null && typeof values[i] === 'number') {
                this.operandPoints.push({x: cx, y: cy});
            }
            this.map[cy][cx] = values[i];
        }
        this.version++;
        return true;
    }

    checkFrame(x, y, direction, length) {
        // Ensure no adjacent cells outside the expression
        if (direction === 'H') {
            if (x > 0 && this.map[y][x - 1] !== null) return false;
            if (x + length < this.width && this.map[y][x + length] !== null) return false;
        } else {
            if (y > 0 && this.map[y - 1][x] !== null) return false;
            if (y + length < this.height && this.map[y + length][x] !== null) return false;
        }
        return true;
    }

    getAllOperandPoints() {
        return this.operandPoints;
    }
}

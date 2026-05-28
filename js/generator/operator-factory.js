// Operator factory: weighted random operator selection
class OperatorFactory {
    constructor(operators = ['+', '-', '×', '÷']) {
        this.operators = operators;
        this.stats = {};
        operators.forEach(op => this.stats[op] = 0);
    }

    next(excludes = []) {
        const available = this.operators.filter(op => !excludes.includes(op));
        if (available.length === 0) return null;
        // Weighted: prefer less-used operators
        available.sort((a, b) => this.stats[a] - this.stats[b]);
        // Pick from top half with some randomness
        const idx = Math.floor(Math.random() * Math.min(2, available.length));
        const op = available[idx];
        this.stats[op]++;
        return op;
    }

    reset() {
        Object.keys(this.stats).forEach(k => this.stats[k] = 0);
    }
}

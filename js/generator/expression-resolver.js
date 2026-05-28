// Expression resolver: fills missing values in expressions
class ExpressionResolver {
    constructor(numberFactory, operatorFactory) {
        this.nf = numberFactory;
        this.of = operatorFactory;
    }

    resolve(expression) {
        for (let attempt = 0; attempt < 10; attempt++) {
            const result = this._tryResolve(expression);
            if (result && this._validate(result)) return result;
        }
        return null;
    }

    _tryResolve(expr) {
        const e = expr.clone();

        // Pick operator if missing
        if (!e.operator) {
            e.operator = this.of.next();
            if (!e.operator) return null;
        }

        // Case 1: All empty - generate fresh
        if (e.operand1 === null && e.operand2 === null && e.result === null) {
            return this._generateFresh(e);
        }
        // Case 2: Result known, find operands
        if (e.result !== null && (e.operand1 === null || e.operand2 === null)) {
            return this._resolveWithResult(e);
        }
        // Case 3: Both operands known, compute result
        if (e.operand1 !== null && e.operand2 !== null && e.result === null) {
            return this._computeResult(e);
        }
        // Case 4: One operand + result known
        if (e.operand1 !== null && e.result !== null && e.operand2 === null) {
            return this._findOperand2(e);
        }
        if (e.operand2 !== null && e.result !== null && e.operand1 === null) {
            return this._findOperand1(e);
        }
        return null;
    }

    _generateFresh(e) {
        e.operand1 = this.nf.next();
        if (e.operand1 === null) return null;

        if (e.operator === '÷') {
            // Ensure clean division
            e.operand2 = this.nf.next({min: 1, zeroAllowed: false, max: Math.min(e.operand1, this.nf.max)});
            if (!e.operand2 || e.operand2 === 0) return null;
            // Make operand1 divisible by operand2
            e.operand1 = this.nf.fix(e.operand2 * Math.floor(Math.random() * Math.floor(this.nf.max / e.operand2)) + e.operand2);
            if (e.operand1 > this.nf.max || e.operand1 < this.nf.min) e.operand1 = e.operand2 * 2;
        } else if (e.operator === '-') {
            e.operand2 = this.nf.next({max: e.operand1});
            if (e.operand2 === null) e.operand2 = this.nf.next();
        } else {
            e.operand2 = this.nf.next();
        }
        if (e.operand2 === null) return null;
        e.result = this._calc(e.operand1, e.operator, e.operand2);
        return e;
    }

    _resolveWithResult(e) {
        if (e.operand1 === null && e.operand2 === null) {
            e.operand1 = this.nf.next();
            if (e.operand1 === null) return null;
        }

        if (e.operand2 === null) {
            // a [op] ? = result
            e.operand2 = this._reverseCalc2(e.operand1, e.operator, e.result);
        } else {
            // ? [op] b = result
            e.operand1 = this._reverseCalc1(e.operand2, e.operator, e.result);
        }
        return (e.operand1 !== null && e.operand2 !== null) ? e : null;
    }

    _computeResult(e) {
        if (e.operator === '÷' && Math.abs(e.operand2) < 0.001) return null;
        e.result = this._calc(e.operand1, e.operator, e.operand2);
        return e;
    }

    _findOperand2(e) {
        e.operand2 = this._reverseCalc2(e.operand1, e.operator, e.result);
        return e.operand2 !== null ? e : null;
    }

    _findOperand1(e) {
        e.operand1 = this._reverseCalc1(e.operand2, e.operator, e.result);
        return e.operand1 !== null ? e : null;
    }

    _calc(a, op, b) {
        let raw;
        switch (op) {
            case '+': raw = a + b; break;
            case '-': raw = a - b; break;
            case '×': raw = a * b; break;
            case '÷':
                if (Math.abs(b) < 0.001) return null;
                raw = a / b;
                break;
            default: return null;
        }
        const fixed = this.nf.fix(raw);
        if (Math.abs(fixed - raw) > 0.001) return null;
        return fixed;
    }

    _reverseCalc2(a, op, result) {
        let raw;
        switch (op) {
            case '+': raw = result - a; break;
            case '-': raw = a - result; break;
            case '×':
                if (Math.abs(a) < 0.001) return null;
                raw = result / a; break;
            case '÷':
                if (Math.abs(result) < 0.001) return null;
                raw = a / result; break;
            default: return null;
        }
        const fixed = this.nf.fix(raw);
        if (Math.abs(fixed - raw) > 0.001) return null;
        return fixed;
    }

    _reverseCalc1(b, op, result) {
        let raw;
        switch (op) {
            case '+': raw = result - b; break;
            case '-': raw = result + b; break;
            case '×':
                if (Math.abs(b) < 0.001) return null;
                raw = result / b; break;
            case '÷': raw = result * b; break;
            default: return null;
        }
        const fixed = this.nf.fix(raw);
        if (Math.abs(fixed - raw) > 0.001) return null;
        return fixed;
    }

    _validate(e) {
        if (e.operand1 === null || e.operand2 === null || e.result === null || !e.operator) return false;
        if (e.operator === '÷' && Math.abs(e.operand2) < 0.001) return false;
        const expected = this._calc(e.operand1, e.operator, e.operand2);
        if (expected === null) return false;
        if (Math.abs(expected - e.result) > 0.001) return false;
        const inRange = (v) => v >= this.nf.min && v <= this.nf.max;
        return inRange(e.operand1) && inRange(e.operand2) && inRange(e.result);
    }
}

// Expression model: operand1 [operator] operand2 = result
class Expression {
    constructor() {
        this.operand1 = null;
        this.operator = null;
        this.operand2 = null;
        this.result = null;
    }

    values() {
        return [this.operand1, this.operator, this.operand2, '=', this.result];
    }

    isEmpty() {
        return !this.operand1 && !this.operator && !this.operand2 && !this.result;
    }

    clone() {
        const e = new Expression();
        e.operand1 = this.operand1;
        e.operator = this.operator;
        e.operand2 = this.operand2;
        e.result = this.result;
        return e;
    }

    isMatch(other) {
        return (this.operand1 === null || other.operand1 === null || Math.abs(this.operand1 - other.operand1) < 0.001) &&
               (this.operator === null || other.operator === null || this.operator === other.operator) &&
               (this.operand2 === null || other.operand2 === null || Math.abs(this.operand2 - other.operand2) < 0.001) &&
               (this.result === null || other.result === null || Math.abs(this.result - other.result) < 0.001);
    }

    static fromList(values) {
        const e = new Expression();
        if (values[0] !== null && typeof values[0] === 'number') e.operand1 = values[0];
        if (values[1] !== null && typeof values[1] === 'string' && values[1] !== '=') e.operator = values[1];
        if (values[2] !== null && typeof values[2] === 'number') e.operand2 = values[2];
        if (values[4] !== null && typeof values[4] === 'number') e.result = values[4];
        return e;
    }

    static LENGTH = 5;
}

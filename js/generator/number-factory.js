// Number factory: generates random numbers within constraints
class NumberFactory {
    constructor(min = 1, max = 20, step = 1) {
        this.min = min;
        this.max = max;
        this.step = step;
        this.decimals = this._getDecimals(step);
    }

    _getDecimals(step) {
        const s = step.toString();
        return s.includes('.') ? s.split('.')[1].length : 0;
    }

    next(opts = {}) {
        const min = Math.max(this.min, opts.min !== undefined ? opts.min : this.min);
        const max = Math.min(this.max, opts.max !== undefined ? opts.max : this.max);
        const dividableBy = opts.dividableBy || this.step;
        const zeroAllowed = opts.zeroAllowed !== false;

        const minStart = Math.ceil(min / dividableBy) * dividableBy;
        const maxEnd = Math.floor(max / dividableBy) * dividableBy;
        if (minStart > maxEnd) return null;

        const range = Math.round((maxEnd - minStart) / dividableBy);
        for (let attempt = 0; attempt < 50; attempt++) {
            const val = this.fix(minStart + Math.floor(Math.random() * (range + 1)) * dividableBy);
            if (!zeroAllowed && Math.abs(val) < 0.001) continue;
            return val;
        }
        return minStart;
    }

    fix(value) {
        return parseFloat((Math.round(value / this.step) * this.step).toFixed(this.decimals));
    }

    format(value) {
        return value !== null ? value.toFixed(this.decimals) : '';
    }
}

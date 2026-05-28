// Timer module
const Timer = {
    seconds: 0,
    interval: null,
    display: null,

    init() {
        this.display = document.getElementById('timer-display');
    },

    start() {
        this.seconds = 0;
        this.update();
        this.interval = setInterval(() => { this.seconds++; this.update(); }, 1000);
    },

    stop() {
        clearInterval(this.interval);
        this.interval = null;
    },

    reset() {
        this.stop();
        this.seconds = 0;
        this.update();
    },

    update() {
        const m = String(Math.floor(this.seconds / 60)).padStart(2, '0');
        const s = String(this.seconds % 60).padStart(2, '0');
        this.display.textContent = `${m}:${s}`;
    },

    getTime() {
        return this.seconds;
    },

    formatTime(secs) {
        const m = String(Math.floor(secs / 60)).padStart(2, '0');
        const s = String(secs % 60).padStart(2, '0');
        return `${m}:${s}`;
    }
};

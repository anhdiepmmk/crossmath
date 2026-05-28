// Theme manager
const Themes = {
    current: 'classic',

    init() {
        this.current = localStorage.getItem('crossmath-theme') || 'classic';
        this.apply(this.current);

        document.getElementById('settings-btn').addEventListener('click', () => this.showModal());
        document.getElementById('settings-close').addEventListener('click', () => this.hideModal());
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => this.apply(btn.dataset.theme));
        });
    },

    apply(theme) {
        this.current = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('crossmath-theme', theme);
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    },

    showModal() {
        document.getElementById('settings-modal').classList.remove('hidden');
    },

    hideModal() {
        document.getElementById('settings-modal').classList.add('hidden');
    }
};

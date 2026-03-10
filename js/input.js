export class Input {
  constructor(canvas) {
    this.canvas = canvas.el;
    this.taps = [];
    this.swipes = [];
    this._touchStart = null;
    this._touchStartTime = 0;

    this.canvas.addEventListener('pointerdown', (e) => this._onDown(e));
    this.canvas.addEventListener('pointerup', (e) => this._onUp(e));
    this.canvas.addEventListener('pointercancel', () => this._reset());
  }

  _getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  _onDown(e) {
    e.preventDefault();
    this._touchStart = this._getPos(e);
    this._touchStartTime = performance.now();
  }

  _onUp(e) {
    if (!this._touchStart) return;
    e.preventDefault();
    const end = this._getPos(e);
    const dt = (performance.now() - this._touchStartTime) / 1000;
    const dx = end.x - this._touchStart.x;
    const dy = end.y - this._touchStart.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 15) {
      // Tap
      const force = Math.min(1, Math.max(0.3, 1 - dt * 2));
      this.taps.push({ x: end.x, y: end.y, force });
    } else {
      // Swipe
      const speed = dist / Math.max(dt, 0.01);
      this.swipes.push({
        x: this._touchStart.x, y: this._touchStart.y,
        dx, dy, dist, speed,
        force: Math.min(1, speed / 1500)
      });
    }
    this._reset();
  }

  _reset() {
    this._touchStart = null;
    this._touchStartTime = 0;
  }

  consumeTaps() {
    const t = this.taps;
    this.taps = [];
    return t;
  }

  consumeSwipes() {
    const s = this.swipes;
    this.swipes = [];
    return s;
  }
}

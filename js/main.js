import { Canvas } from './canvas.js';
import { Input } from './input.js';
import { MenuScene } from './scenes/menu.js';
import { LevelSelectScene } from './scenes/levelSelect.js';
import { ShatterScene } from './scenes/shatter.js';
import { GardenScene } from './scenes/garden.js';
import { InstructionsScene } from './scenes/instructions.js';

class Game {
  constructor() {
    this.canvas = new Canvas('game');
    this.input = new Input(this.canvas);
    this.scenes = {};
    this.currentScene = null;
    this.transition = null;
    this.transitionAlpha = 0;
    this.lastTime = 0;
  }

  init() {
    this.scenes = {
      menu: new MenuScene(this),
      levelSelect: new LevelSelectScene(this),
      shatter: new ShatterScene(this),
      garden: new GardenScene(this),
      instructions: new InstructionsScene(this),
    };
    this.switchScene('menu');
    requestAnimationFrame((t) => this.loop(t));
  }

  switchScene(name, data = {}) {
    if (this.transition) return;
    this.transition = { target: name, data, phase: 'out' };
  }

  _applySceneSwitch(name, data) {
    if (this.currentScene && this.scenes[this.currentScene]) {
      this.scenes[this.currentScene].exit();
    }
    this.currentScene = name;
    this.scenes[name].enter(data);
  }

  loop(time) {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;

    // Handle transitions
    if (this.transition) {
      const speed = 3;
      if (this.transition.phase === 'out') {
        this.transitionAlpha = Math.min(1, this.transitionAlpha + dt * speed);
        if (this.transitionAlpha >= 1) {
          this._applySceneSwitch(this.transition.target, this.transition.data);
          this.transition.phase = 'in';
        }
      } else {
        this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * speed);
        if (this.transitionAlpha <= 0) {
          this.transition = null;
        }
      }
    }

    // Update & render current scene
    const scene = this.scenes[this.currentScene];
    if (scene) {
      scene.update(dt);
      this.canvas.clear();
      scene.render(this.canvas.ctx, this.canvas.width, this.canvas.height);
    }

    // Draw transition overlay
    if (this.transitionAlpha > 0) {
      const ctx = this.canvas.ctx;
      ctx.fillStyle = `rgba(10, 10, 18, ${this.transitionAlpha})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

const game = new Game();
game.init();

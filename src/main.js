import Phaser from 'phaser';
window.Phaser = Phaser;

import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

class Game {
    constructor() {
        this.config = {
            type: Phaser.AUTO,
            width: 960,
            height: 540,
            parent: 'game-container',
            physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
            scale: {
                mode: Phaser.Scale.RESIZE,
                autoCenter: Phaser.Scale.CENTER_BOTH,
                min: { width: 320, height: 180 },
                max: { width: 1920, height: 1080 }
            },
            dom: { createContainer: true },
            scene: [BootScene, MenuScene, GameScene, SettingsScene, GameOverScene]
        };
        this.game = new Phaser.Game(this.config);
        this.volume = 1.0;
    }
}

window.addEventListener('load', () => {
    const gameInstance = new Game();
    if (window.location.search.includes('test')) {
        window.__game = gameInstance;
        window.__phaserGame = gameInstance.game;
    }
});
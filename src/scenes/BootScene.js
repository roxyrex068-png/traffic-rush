import { TRAFFIC_COLORS, COLORS, NEON_COLORS } from '@shared/config/gameConfig.js';
import { Utils } from '@shared/utils/Utils.js';
import { SoundManager } from '@shared/utils/SoundManager.js';

import Phaser from 'phaser';
window.Phaser = Phaser;
export class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    preload() { }
    create() {
        // Hide the loading overlay
        const loadingEl = document.querySelector('.loading');
        if (loadingEl) {
            loadingEl.style.display = 'none';
            loadingEl.style.visibility = 'hidden';
            loadingEl.style.opacity = '0';
        }

        // Focus canvas for keyboard input
        const canvas = this.game.canvas;
        if (canvas) canvas.focus();

        this.registry.set('volume', 1.0);
        this.registry.set('score', 0);
        this.registry.set('highScore', 0);
        this.scene.start('MenuScene');
    }
}

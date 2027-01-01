import { NEON_COLORS } from '@shared/config/gameConfig.js';
import { Utils } from '@shared/utils/Utils.js';

import Phaser from 'phaser';
window.Phaser = Phaser;
export class GameOverScene extends Phaser.Scene {
    constructor() { super({ key: 'GameOverScene' }); }
    init(data) { this.score = data.score || 0; }
    create() {
        this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x16213e).setOrigin(0);
        Utils.createParticles(this, this.cameras.main.centerX, this.cameras.main.centerY, 30, 0x00ff00, {
            speed: { min: 100, max: 300 }, lifespan: 1000,
            scale: { start: 0.5, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD'
        });
        this.add.text(this.cameras.main.centerX, 150, 'CRASHED!', {
            fontSize: '56px', fill: NEON_COLORS.NEON_PINK, fontFamily: 'Arial Black, sans-serif'
        }).setOrigin(0.5);
        this.add.text(this.cameras.main.centerX, 230, `Score: ${Utils.formatScore(this.score)}`, {
            fontSize: '32px', fill: '#ffffff', fontFamily: 'Arial, sans-serif'
        }).setOrigin(0.5);
        const highScore = Utils.getHighScore('traffic-rush');
        let newBest = false;
        if (this.score > highScore) {
            Utils.setHighScore('traffic-rush', this.score);
            newBest = true;
        }
        const displayBest = Math.max(highScore, this.score);
        this.add.text(this.cameras.main.centerX, 280, `Best: ${Utils.formatScore(displayBest)}`, {
            fontSize: '24px', fill: NEON_COLORS.NEON_YELLOW, fontFamily: 'Arial, sans-serif'
        }).setOrigin(0.5);
        if (newBest) {
            this.add.text(this.cameras.main.centerX, 310, 'NEW BEST!', {
                fontSize: '20px', fill: 0x00ff00, fontFamily: 'Arial Black, sans-serif'
            }).setOrigin(0.5);
        }
        Utils.createButton(this, this.cameras.main.centerX, 360, 'Play Again', () => {
            this.scene.start('GameScene');
        }, { backgroundColor: 0x00ff00, fontSize: '26px', fill: '#000000' }).setOrigin(0.5);
        Utils.createButton(this, this.cameras.main.centerX, 440, 'Main Menu', () => {
            this.scene.start('MenuScene');
        }, { backgroundColor: NEON_COLORS.NEON_PURPLE, fontSize: '24px', fill: '#ffffff' }).setOrigin(0.5);
    }
}

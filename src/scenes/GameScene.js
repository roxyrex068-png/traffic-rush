import { TRAFFIC_COLORS, COLORS, NEON_COLORS } from '@shared/config/gameConfig.js';
import { Utils } from '@shared/utils/Utils.js';
import { SoundManager } from '@shared/utils/SoundManager.js';

import Phaser from 'phaser';
window.Phaser = Phaser;
const GRID_W = 10;
const GRID_H = 9;
const CELL = 54;

const LANE_TYPES = ['grass', 'road', 'grass', 'road', 'road', 'grass', 'road', 'road', 'finish'];

export class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    init() {
        this.player = null;
        this.gridX = 0;
        this.gridY = 0;
        this.playerCol = 0;
        this.playerRow = GRID_H - 1;
        this.score = 0;
        this.cars = [];
        this.moveCooldown = 0;
        this.gameOver = false;
        this.lastRowReached = GRID_H - 1;
        this.paused = false;
    }

    create() {
        this.soundManager = new SoundManager(this);

        this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, COLORS.BACKGROUND).setOrigin(0);

        const gridWidth = GRID_W * CELL;
        const gridHeight = GRID_H * CELL;
        this.gridX = (this.cameras.main.width - gridWidth) / 2;
        this.gridY = (this.cameras.main.height - gridHeight) / 2 - 20;

        // Draw lanes
        this.drawLanes();

        // UI
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: '24px', fill: 0x00ff00, fontFamily: 'Arial Black, sans-serif'
        });

        // Player
        this.player = this.add.rectangle(
            this.gridX + this.playerCol * CELL + CELL / 2,
            this.gridY + this.playerRow * CELL + CELL / 2,
            CELL - 6, CELL - 6, NEON_COLORS.NEON_GREEN
        );
        this.player.setStrokeStyle(2, 0xffffff);

        // Cars
        this.spawnCars();

        // Input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.input.on('pointerdown', this.handleTap, this);
        this.input.keyboard.on('keydown-ARROW_UP', this.tryMove.bind(this, 0, -1));
        this.input.keyboard.on('keydown-ARROW_DOWN', this.tryMove.bind(this, 0, 1));
        this.input.keyboard.on('keydown-ARROW_LEFT', this.tryMove.bind(this, -1, 0));
        this.input.keyboard.on('keydown-ARROW_RIGHT', this.tryMove.bind(this, 1, 0));

        // W/S/A/D
        this.input.keyboard.on('keydown-W', this.tryMove.bind(this, 0, -1));
        this.input.keyboard.on('keydown-S', this.tryMove.bind(this, 0, 1));
        this.input.keyboard.on('keydown-A', this.tryMove.bind(this, -1, 0));
        this.input.keyboard.on('keydown-D', this.tryMove.bind(this, 1, 0));

        // Virtual D-pad for mobile
        this.createVirtualDPad();

        // Pause menu (ESC)
        this.input.keyboard.on('keydown-ESC', this.togglePause, this);

        // Ready/Go countdown
        this.showReadyCountdown();

        // Game loop
        this.time.addEvent({ delay: 16, loop: true, callback: this.updateGame, callbackScope: this });
    }

    drawLanes() {
        const g = this.add.graphics();
        for (let r = 0; r < GRID_H; r++) {
            const type = LANE_TYPES[r];
            const y = this.gridY + r * CELL;
            if (type === 'grass') {
                g.fillStyle(0x228b22, 1);
            } else if (type === 'finish') {
                g.fillStyle(NEON_COLORS.NEON_YELLOW, 1);
            } else {
                g.fillStyle(TRAFFIC_COLORS.ROAD_GRAY, 1);
            }
            g.fillRect(this.gridX, y, GRID_W * CELL, CELL);
            if (type === 'road') {
                g.lineStyle(2, TRAFFIC_COLORS.ROAD_MARKING, 0.5);
                for (let c = 0; c <= GRID_W; c++) {
                    g.lineBetween(this.gridX + c * CELL, y, this.gridX + c * CELL, y + CELL);
                }
            }
        }
    }

    spawnCars() {
        this.cars.forEach(c => c.sprite.destroy());
        this.cars = [];
        for (let r = 0; r < GRID_H; r++) {
            if (LANE_TYPES[r] !== 'road') continue;
            const dir = r % 2 === 0 ? 1 : -1;
            const speed = 60 + r * 20 + (this.score / 50) * 5;
            const count = Phaser.Math.Between(1, 2);
            for (let i = 0; i < count; i++) {
                const c = Phaser.Math.Between(0, GRID_W - 1);
                const car = this.add.rectangle(
                    this.gridX + c * CELL + CELL / 2,
                    this.gridY + r * CELL + CELL / 2,
                    CELL - 6, CELL - 4,
                    [TRAFFIC_COLORS.CAR_RED, TRAFFIC_COLORS.CAR_BLUE, TRAFFIC_COLORS.CAR_YELLOW][Phaser.Math.Between(0, 2)]
                );
                car.setStrokeStyle(2, 0xffffff);
                this.cars.push({ sprite: car, row: r, dir, speed, col: c });
            }
        }
    }

    tryMove(dc, dr) {
        if (this.gameOver || this.moveCooldown > 0) return;
        const nc = Phaser.Math.Clamp(this.playerCol + dc, 0, GRID_W - 1);
        const nr = Phaser.Math.Clamp(this.playerRow + dr, 0, GRID_H - 1);
        this.playerCol = nc;
        this.playerRow = nr;
        this.moveCooldown = 160;
        this.soundManager.playMenuSound();
        if (nr < this.lastRowReached) {
            this.lastRowReached = nr;
            this.score += 10;
            this.scoreText.setText(`Score: ${this.score}`);
            this.soundManager.playScoreSound();
        }
        if (nr === 0) {
            this.score += 100;
            this.scoreText.setText(`Score: ${this.score}`);
            this.soundManager.playScoreSound();
            this.playerRow = GRID_H - 1;
            this.lastRowReached = GRID_H - 1;
            this.spawnCars();
        }
    }

    handleTap(pointer) {
        if (this.gameOver) return;
        const dx = pointer.x - this.player.x;
        const dy = pointer.y - this.player.y;
        if (Math.abs(dx) > Math.abs(dy)) {
            this.tryMove(dx > 0 ? 1 : -1, 0);
        } else {
            this.tryMove(0, dy > 0 ? 1 : -1);
        }
    }

    updateGame() {
        if (this.gameOver || this.paused) return;
        if (this.moveCooldown > 0) this.moveCooldown -= 16;

        // Update player position
        this.player.x = this.gridX + this.playerCol * CELL + CELL / 2;
        this.player.y = this.gridY + this.playerRow * CELL + CELL / 2;

        // Move cars
        for (const car of this.cars) {
            car.col += car.dir * car.speed / 60 / CELL;
            if (car.col > GRID_W) car.col = -1;
            if (car.col < -1) car.col = GRID_W;
            car.sprite.x = this.gridX + car.col * CELL + CELL / 2;

            // Collision with player
            const rowMatch = car.row === this.playerRow;
            const colClose = Math.abs(car.col - this.playerCol) < 0.7;
            if (rowMatch && colClose && !this.gameOver) {
                this.die();
            }
        }
    }

    die() {
        this.gameOver = true;
        this.cameras.main.shake(300, 0.03);
        this.createParticles(this.player.x, this.player.y);
        this.soundManager.playHitSound();
        const highScore = this.registry.get('highScore') || 0;
        if (this.score > highScore) this.registry.set('highScore', this.score);
        this.time.addEvent({
            delay: 400,
            callback: () => {
                this.soundManager.playGameOverSound();
                this.scene.start('GameOverScene', { score: this.score });
            }
        });
    }

    togglePause() {
        if (this.gameOver) return;
        this.paused = !this.paused;

        if (this.paused) {
            this.pauseText = this.add.text(
                this.cameras.main.centerX,
                this.cameras.main.centerY,
                'PAUSED\nPress ESC to resume',
                { fontSize: '28px', fill: NEON_COLORS.NEON_YELLOW, fontFamily: 'Arial Black, sans-serif', align: 'center', stroke: '#000000', strokeThickness: 3 }
            ).setOrigin(0.5).setDepth(101);
            this.pauseOverlay = this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x000000, 0.5).setOrigin(0).setDepth(100);
        } else {
            if (this.pauseText) this.pauseText.destroy();
            if (this.pauseOverlay) this.pauseOverlay.destroy();
        }
    }

    showReadyCountdown() {
        this.paused = true;
        let count = 3;
        this.countdownText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            '3',
            { fontSize: '72px', fill: NEON_COLORS.NEON_GREEN, fontFamily: 'Arial Black, sans-serif', stroke: '#000000', strokeThickness: 4 }
        ).setOrigin(0.5).setDepth(101);

        this.time.addEvent({
            delay: 1000,
            repeat: 2,
            callback: () => {
                count--;
                if (count > 0) {
                    this.countdownText.setText(count.toString());
                    this.cameras.main.shake(100, 0.01);
                } else {
                    this.countdownText.setText('GO!');
                    this.countdownText.setFill(NEON_COLORS.NEON_CYAN);
                    this.cameras.main.shake(200, 0.02);
                    this.time.addEvent({ delay: 500, callback: () => {
                        this.paused = false;
                        this.countdownText.destroy();
                    }});
                }
            }
        });
    }

    createParticles(x, y) {
        const particles = this.add.particles(x, y, {
            lifespan: 400,
            quantity: 15,
            color: NEON_COLORS.NEON_GREEN,
            alpha: { start: 1, end: 0 },
            scale: { start: 0.5, end: 0 },
            speed: { min: 40, max: 180 },
            angle: { min: 0, max: 360 },
            blendMode: 'ADD'
        });
        this.time.addEvent({ delay: 400, callback: () => particles.destroy() });
    }

    createVirtualDPad() {
        const btnSize = 60;
        const spacing = 10;
        const startX = 20;
        const startY = this.cameras.main.height - btnSize * 2 - spacing * 2 - 20;

        const btnConfig = { fontSize: '24px', fill: '#000000', backgroundColor: 0x444444 };

        // Up button
        this.btnUp = this.add.text(startX + btnSize + spacing, startY, '▲', btnConfig)
            .setOrigin(0.5).setPadding(btnSize / 2 - 8).setInteractive();
        this.btnUp.setBackgroundColor(0x333333);
        this.btnUp.on('pointerdown', () => this.tryMove(0, -1), this);

        // Down button
        this.btnDown = this.add.text(startX + btnSize + spacing, startY + btnSize + spacing, '▼', btnConfig)
            .setOrigin(0.5).setPadding(btnSize / 2 - 8).setInteractive();
        this.btnDown.setBackgroundColor(0x333333);
        this.btnDown.on('pointerdown', () => this.tryMove(0, 1), this);

        // Left button
        this.btnLeft = this.add.text(startX, startY + btnSize + spacing, '◄', btnConfig)
            .setOrigin(0.5).setPadding(btnSize / 2 - 8).setInteractive();
        this.btnLeft.setBackgroundColor(0x333333);
        this.btnLeft.on('pointerdown', () => this.tryMove(-1, 0), this);

        // Right button
        this.btnRight = this.add.text(startX + btnSize * 2 + spacing * 2, startY + btnSize + spacing, '►', btnConfig)
            .setOrigin(0.5).setPadding(btnSize / 2 - 8).setInteractive();
        this.btnRight.setBackgroundColor(0x333333);
        this.btnRight.on('pointerdown', () => this.tryMove(1, 0), this);

        // Visual feedback
        [this.btnUp, this.btnDown, this.btnLeft, this.btnRight].forEach(btn => {
            btn.on('pointerover', () => btn.setBackgroundColor(0x555555));
            btn.on('pointerout', () => btn.setBackgroundColor(0x333333));
            btn.setScrollFactor(0);
        });
    }
}

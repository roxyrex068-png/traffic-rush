export class Utils {
    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    static formatScore(score) {
        return score.toLocaleString();
    }

    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    static randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    static normalize(x, y) {
        const length = Math.sqrt(x * x + y * y);
        if (length === 0) return { x: 0, y: 0 };
        return { x: x / length, y: y / length };
    }

    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    static easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    static easeOutBounce(t) {
        const n1 = 7.5625;
        const d1 = 2.75;

        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    }

    static createParticles(scene, x, y, count, color, config = {}) {
        const particles = scene.add.particles(0, 0, {
            x: x,
            y: y,
            lifespan: 1000,
            quantity: count,
            color: color,
            alpha: { start: 1, end: 0 },
            scale: { start: 1, end: 0 },
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            ...config
        });
        return particles;
    }

    static createText(scene, x, y, text, config = {}) {
        const defaultConfig = {
            fontSize: '24px',
            fill: '#ffffff',
            fontFamily: 'Arial, sans-serif',
            align: 'center'
        };
        return scene.add.text(x, y, text, { ...defaultConfig, ...config });
    }

    static createButton(scene, x, y, text, callback, config = {}) {
        const bgColor = config.backgroundColor || '#4CAF50';
        const button = scene.add.text(x, y, text, {
            fontSize: '20px',
            fill: '#ffffff',
            padding: { left: 10, right: 10, top: 5, bottom: 5 }
        });
        
        button.setBackgroundColor(bgColor);
        button.setStroke(config.stroke, config.strokeThickness || 0);
        
        button.setInteractive();
        button.on('pointerover', () => {
            button.setBackgroundColor(config.hoverColor || '#45a049');
            if (config.stroke) button.setStroke(config.stroke, config.strokeThickness);
        });
        button.on('pointerout', () => {
            button.setBackgroundColor(bgColor);
            button.setStroke(config.stroke, config.strokeThickness);
        });
        button.on('pointerdown', callback);
        
        return button;
    }

    static createGlowEffect(scene, x, y, radius, color, alpha = 0.3) {
        const graphics = scene.add.graphics();
        graphics.fillStyle(color, alpha);
        graphics.fillCircle(x, y, radius);
        return graphics;
    }

    static flashScreen(scene, color = 0xffffff, alpha = 0.5, duration = 200) {
        const flash = scene.add.graphics();
        flash.fillStyle(color, alpha);
        flash.fillRect(0, 0, scene.cameras.main.width, scene.cameras.main.height);
        
        scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: duration,
            ease: 'Power2',
            onComplete: () => flash.destroy()
        });
    }

    // localStorage persistence for high scores and settings
    static getHighScore(gameKey) {
        try {
            return parseInt(localStorage.getItem(`${gameKey}_highScore`)) || 0;
        } catch (e) {
            return 0;
        }
    }

    static setHighScore(gameKey, score) {
        try {
            localStorage.setItem(`${gameKey}_highScore`, score.toString());
        } catch (e) {
            // Ignore storage errors
        }
    }

    static getSetting(gameKey, settingKey, defaultValue) {
        try {
            const val = localStorage.getItem(`${gameKey}_${settingKey}`);
            return val !== null ? JSON.parse(val) : defaultValue;
        } catch (e) {
            return defaultValue;
        }
    }

    static setSetting(gameKey, settingKey, value) {
        try {
            localStorage.setItem(`${gameKey}_${settingKey}`, JSON.stringify(value));
        } catch (e) {
            // Ignore storage errors
        }
    }
}
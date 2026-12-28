/**
 * Simple sound manager using Web Audio API for procedural sound effects.
 * Creates beeps and boops for basic game feedback without external audio files.
 */
export class SoundManager {
    constructor(scene) {
        this.scene = scene;
        this.audioContext = null;
        this.volume = scene.game.volume || 1.0;
    }

    _ensureAudioContext() {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                // Web Audio not available
                return false;
            }
        }
        return true;
    }

    _playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this._ensureAudioContext()) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(volume * this.volume, this.audioContext.currentTime);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // Audio context error
        }
    }

    playCollectSound() {
        // Upward sweep for collection
        if (!this._ensureAudioContext()) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.2 * this.volume, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.3);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.3);
        } catch (e) {}
    }

    playHitSound() {
        // Low beep for collision
        this._playTone(100, 0.15, 'square', 0.4);
    }

    playMenuSound() {
        // Higher tone for menu navigation
        this._playTone(440, 0.1, 'sine', 0.2);
    }

    playGameOverSound() {
        // Descending tones for game over
        if (!this._ensureAudioContext()) return;
        
        try {
            const gainNode = this.audioContext.createGain();
            gainNode.connect(this.audioContext.destination);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3 * this.volume, this.audioContext.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
            
            let oscillator;
            const playTone = (freq, time) => {
                oscillator = this.audioContext.createOscillator();
                oscillator.connect(gainNode);
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(freq, time);
                oscillator.start(time);
                oscillator.stop(time + 0.15);
            };
            
            const now = this.audioContext.currentTime;
            playTone(200, now);
            playTone(150, now + 0.1);
            playTone(100, now + 0.2);
        } catch (e) {}
    }

    playJumpSound() {
        // Jump sound for platformer games
        this._playTone(300, 0.1, 'sine', 0.3);
    }

    playScoreSound() {
        // Rising tones for scoring
        if (!this._ensureAudioContext()) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.2 * this.volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
            
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(800, this.audioContext.currentTime + 0.2);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.2);
        } catch (e) {}
    }

    updateVolume(volume) {
        this.volume = volume;
    }

    destroy() {
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}
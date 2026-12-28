export const GAME_CONFIG = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    dom: {
        createContainer: true
    },
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: { width: 320, height: 180 },
        max: { width: 1920, height: 1080 }
    }
}

export const GAME_SETTINGS = {
    DEFAULT_VOLUME: 1.0,
    MAX_VOLUME: 1.0,
    MIN_VOLUME: 0.0,
    DEFAULT_DIFFICULTY: 'normal',
    HIGH_SCORE_KEY: 'highScore',
    SOUND_ENABLED_KEY: 'soundEnabled',
    MUSIC_ENABLED_KEY: 'musicEnabled'
}

export const COLORS = {
    // Common colors for all games
    BACKGROUND: 0x1a1a2e,
    BACKGROUND_GRADIENT: 0x16213e,
    WHITE: 0xffffff,
    BLACK: 0x000000,
    RED: 0xff4444,
    GREEN: 0x44ff44,
    BLUE: 0x4444ff,
    YELLOW: 0xffff44,
    CYAN: 0x44ffff,
    MAGENTA: 0xff44ff,
    ORANGE: 0xff8844,
    PURPLE: 0x8844ff,
    PINK: 0xff88ff,
    LIME: 0x88ff44,
    TEXT: 0xffffff,
    HIGHLIGHT: 0x00ffff,
    DANGER: 0xff4444,
    SUCCESS: 0x44ff44,
    WARNING: 0xffff44,
    INFO: 0x4444ff
}

export const NEON_COLORS = {
    // Neon theme colors
    NEON_PINK: 0xff006e,
    NEON_BLUE: 0x00d9ff,
    NEON_GREEN: 0x39ff14,
    NEON_PURPLE: 0xbf00ff,
    NEON_YELLOW: 0xffff00,
    NEON_ORANGE: 0xff6b00,
    NEON_CYAN: 0x00ffff,
    NEON_RED: 0xff0040
}

export const TRAFFIC_COLORS = {
    // Traffic theme colors
    CAR_RED: 0xff0000,
    CAR_BLUE: 0x0000ff,
    CAR_GREEN: 0x00ff00,
    CAR_YELLOW: 0xffff00,
    CAR_WHITE: 0xffffff,
    CAR_BLACK: 0x000000,
    ROAD_GRAY: 0x808080,
    ROAD_MARKING: 0xffffff,
    GRASS_GREEN: 0x228b22
}
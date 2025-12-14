
import { Difficulty, Platform } from './types';

export const SCREEN_WIDTH = 1024;
export const SCREEN_HEIGHT = 768;

export const GRAVITY = 0.8;
export const FRICTION = 0.9;
export const MAX_FALL_SPEED = 15;

export const PLAYER_SPEED = 7;
export const JUMP_FORCE = -15;
export const PLAYER_HEALTH = 150;

export const STICKMAN_WIDTH = 40;
export const STICKMAN_HEIGHT = 100;

export const KICK_DAMAGE = 15;
export const KICK_REACH = 60;
export const KICK_DURATION = 20; // in frames
export const PUNCH_DAMAGE = 10;
export const PUNCH_REACH = 50;
export const PUNCH_DURATION = 15; // in frames
export const RAYGUN_DAMAGE = 40;
export const SWORD_BONUS_DAMAGE = 15;

export const HIT_STUN_DURATION = 25; // in frames
export const KNOCKBACK_FORCE = { x: 4, y: -4 };

export const WEAPON_DROP_INTERVAL_MIN = 10 * 60; // 10 seconds in frames
export const WEAPON_DROP_INTERVAL_MAX = 15 * 60; // 15 seconds in frames

export const AI_HEALTH: Record<Difficulty, number> = {
  [Difficulty.Easy]: 100,
  [Difficulty.Medium]: 150,
  [Difficulty.Hard]: 200,
};

export const LEVEL_CONFIGS: Record<Difficulty, Platform[]> = {
  [Difficulty.Easy]: [
    { x: 100, y: 650, width: 824 },
    { x: 412, y: 500, width: 200 },
  ],
  [Difficulty.Medium]: [
    { x: 0, y: 650, width: 250 },
    { x: 774, y: 650, width: 250 },
    { x: 200, y: 500, width: 200 },
    { x: 624, y: 500, width: 200 },
    { x: 412, y: 350, width: 200 },
  ],
  [Difficulty.Hard]: [
    { x: 50, y: 680, width: 150 },
    { x: 824, y: 680, width: 150 },
    { x: 250, y: 550, width: 150 },
    { x: 624, y: 550, width: 150 },
    { x: 422, y: 400, width: 180 },
    { x: 100, y: 300, width: 100 },
    { x: 824, y: 300, width: 100 },
  ],
};

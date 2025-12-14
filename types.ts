
export enum Difficulty {
  Easy = 'easy',
  Medium = 'medium',
  Hard = 'hard',
}

export interface Vector2D {
  x: number;
  y: number;
}

export enum WeaponType {
  RayGun = 'RayGun',
  Sword = 'Sword',
}

export interface Weapon {
  id: number;
  type: WeaponType;
  position: Vector2D;
  velocity: Vector2D;
  onPlatform: boolean;
}

export interface HeldWeapon {
  type: WeaponType;
  uses: number;
}

export interface Projectile {
    id: number;
    position: Vector2D;
    velocity: Vector2D;
    owner: 'player' | 'ai';
}

export interface CharacterState {
  id: 'player' | 'ai';
  position: Vector2D;
  velocity: Vector2D;
  health: number;
  isJumping: boolean;
  isFacingRight: boolean;
  action: 'idle' | 'running' | 'kicking' | 'punching' | 'hit';
  actionTime: number; // Countdown for action duration
  weapon: HeldWeapon | null;
  isDead: boolean;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  player: CharacterState;
  ai: CharacterState;
  platforms: Platform[];
  weapons: Weapon[];
  projectiles: Projectile[];
  status: GameStatus;
  gameTime: number;
  nextWeaponDropTime: number;
}

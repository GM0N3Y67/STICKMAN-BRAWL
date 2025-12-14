
import React, { useState, useCallback } from 'react';
import { Difficulty, GameState, Platform as PlatformType, CharacterState, Weapon, HeldWeapon, WeaponType, Projectile } from '../types';
import * as C from '../constants';
import { useGameLoop } from '../hooks/useGameLoop';
import { useKeyboardInput } from '../hooks/useKeyboardInput';
import { getAIMove } from '../services/aiService';
import Stickman from './Stickman';
import Platform from './Platform';
import HealthBar from './HealthBar';

interface GameProps {
  difficulty: Difficulty;
  onBackToMenu: () => void;
}

const Game: React.FC<GameProps> = ({ difficulty, onBackToMenu }) => {
  const keys = useKeyboardInput();

  const createInitialState = (): GameState => {
    const platforms = C.LEVEL_CONFIGS[difficulty];
    let playerSpawn = { x: 200, y: 100 };
    let aiSpawn = { x: 800, y: 100 };

    if (difficulty === Difficulty.Easy) {
        const spawnPlatform = platforms[0];
        playerSpawn = { x: spawnPlatform.x + 100, y: spawnPlatform.y - C.STICKMAN_HEIGHT };
        aiSpawn = { x: spawnPlatform.x + spawnPlatform.width - 100 - C.STICKMAN_WIDTH, y: spawnPlatform.y - C.STICKMAN_HEIGHT };
    } else if (platforms.length >= 2) {
        const playerPlatform = platforms[0];
        const aiPlatform = platforms[1];
        playerSpawn = { x: playerPlatform.x + playerPlatform.width / 2 - C.STICKMAN_WIDTH / 2, y: playerPlatform.y - C.STICKMAN_HEIGHT };
        aiSpawn = { x: aiPlatform.x + aiPlatform.width / 2 - C.STICKMAN_WIDTH / 2, y: aiPlatform.y - C.STICKMAN_HEIGHT };
    }

    return {
      player: {
        id: 'player',
        position: playerSpawn,
        velocity: { x: 0, y: 0 },
        health: C.PLAYER_HEALTH,
        isJumping: false,
        isFacingRight: true,
        action: 'idle',
        actionTime: 0,
        weapon: null,
        isDead: false,
      },
      ai: {
        id: 'ai',
        position: aiSpawn,
        velocity: { x: 0, y: 0 },
        health: C.AI_HEALTH[difficulty],
        isJumping: false,
        isFacingRight: false,
        action: 'idle',
        actionTime: 0,
        weapon: null,
        isDead: false,
      },
      platforms,
      weapons: [],
      projectiles: [],
      status: 'playing',
      gameTime: 0,
      nextWeaponDropTime: C.WEAPON_DROP_INTERVAL_MIN + Math.random() * (C.WEAPON_DROP_INTERVAL_MAX - C.WEAPON_DROP_INTERVAL_MIN)
    };
  };

  const [gameState, setGameState] = useState<GameState>(createInitialState);

  const gameLogic = useCallback((prevState: GameState): GameState => {
    let state = JSON.parse(JSON.stringify(prevState)) as GameState;

    if (state.status !== 'playing') return state;

    state.gameTime++;

    // Weapon Spawning
    if (state.gameTime >= state.nextWeaponDropTime && state.weapons.length < 3) {
      const newWeapon: Weapon = {
        id: Date.now(),
        type: Math.random() < 0.5 ? WeaponType.RayGun : WeaponType.Sword,
        position: { x: Math.random() * (C.SCREEN_WIDTH - 50), y: -50 },
        velocity: { x: 0, y: 0 },
        onPlatform: false,
      };
      state.weapons.push(newWeapon);
      state.nextWeaponDropTime = state.gameTime + C.WEAPON_DROP_INTERVAL_MIN + Math.random() * (C.WEAPON_DROP_INTERVAL_MAX - C.WEAPON_DROP_INTERVAL_MIN);
    }
    
    // Handle Player Input
    const player = state.player;
    if (player.actionTime <= 0) {
        player.action = 'idle';
        let moveIntent = false;
        if (keys.has('a')) { player.velocity.x = -C.PLAYER_SPEED; player.isFacingRight = false; moveIntent = true; }
        if (keys.has('d')) { player.velocity.x = C.PLAYER_SPEED; player.isFacingRight = true; moveIntent = true; }
        if (moveIntent) player.action = 'running';

        if (keys.has('w') && !player.isJumping) { player.velocity.y = C.JUMP_FORCE; player.isJumping = true; }
        if (keys.has('k')) { player.action = 'kicking'; player.actionTime = C.KICK_DURATION; }
        if (keys.has(' ')) { player.action = 'punching'; player.actionTime = C.PUNCH_DURATION; }
    }


    // Handle AI Input
    const ai = state.ai;
    if (ai.actionTime <= 0) {
        ai.action = 'idle';
        const aiMove = getAIMove(state, difficulty);
        let aiMoveIntent = false;
        if (aiMove.moveLeft) { ai.velocity.x = -C.PLAYER_SPEED * 0.8; ai.isFacingRight = false; aiMoveIntent = true;}
        if (aiMove.moveRight) { ai.velocity.x = C.PLAYER_SPEED * 0.8; ai.isFacingRight = true; aiMoveIntent = true; }
        if (aiMoveIntent) ai.action = 'running';

        if (aiMove.jump && !ai.isJumping) { ai.velocity.y = C.JUMP_FORCE; ai.isJumping = true; }
        if (aiMove.attack === 'kick') { ai.action = 'kicking'; ai.actionTime = C.KICK_DURATION; }
        if (aiMove.attack === 'punch') { ai.action = 'punching'; ai.actionTime = C.PUNCH_DURATION; }
    }
    
    // Update Characters
    const characters: CharacterState[] = [state.player, state.ai];
    characters.forEach(char => {
        if (char.isDead) return;

        // Apply physics
        char.velocity.x *= C.FRICTION;
        char.velocity.y += C.GRAVITY;
        if(char.velocity.y > C.MAX_FALL_SPEED) char.velocity.y = C.MAX_FALL_SPEED;
        
        char.position.x += char.velocity.x;
        char.position.y += char.velocity.y;
        
        // Platform collision
        let onAnyPlatform = false;
        state.platforms.forEach(p => {
          if (char.position.x < p.x + p.width && char.position.x + C.STICKMAN_WIDTH > p.x &&
              char.position.y + C.STICKMAN_HEIGHT >= p.y && char.position.y + C.STICKMAN_HEIGHT <= p.y + 20 &&
              char.velocity.y >= 0) {
            char.velocity.y = 0;
            char.position.y = p.y - C.STICKMAN_HEIGHT;
            char.isJumping = false;
            onAnyPlatform = true;
          }
        });
        if(!onAnyPlatform) char.isJumping = true;

        // Screen bounds
        if (char.position.x < 0) char.position.x = 0;
        if (char.position.x > C.SCREEN_WIDTH - C.STICKMAN_WIDTH) char.position.x = C.SCREEN_WIDTH - C.STICKMAN_WIDTH;
        if (char.position.y > C.SCREEN_HEIGHT) { char.health = 0; }

        // Action timer
        if (char.actionTime > 0) char.actionTime--;
        else char.action = 'idle';

        // Check weapon pickup
        state.weapons.forEach((weapon, index) => {
            if (Math.abs(char.position.x - weapon.position.x) < 40 && Math.abs(char.position.y - weapon.position.y) < 100 && !char.weapon) {
                char.weapon = { type: weapon.type, uses: weapon.type === WeaponType.RayGun ? 1 : 5 };
                state.weapons.splice(index, 1);
            }
        });

        // Health check
        if (char.health <= 0) {
            char.isDead = true;
            if (char.id === 'player') state.status = 'lost';
            if (char.id === 'ai') state.status = 'won';
        }
    });

    // Update Projectiles
    state.projectiles.forEach((p, i) => {
        p.position.x += p.velocity.x;
        const target = p.owner === 'player' ? state.ai : state.player;
        if (Math.abs(p.position.x - target.position.x) < C.STICKMAN_WIDTH && Math.abs(p.position.y - target.position.y) < C.STICKMAN_HEIGHT) {
            target.health -= C.RAYGUN_DAMAGE;
            target.action = 'hit';
            target.actionTime = C.HIT_STUN_DURATION;
            target.velocity.x += p.velocity.x > 0 ? C.KNOCKBACK_FORCE.x : -C.KNOCKBACK_FORCE.x;
            target.velocity.y += C.KNOCKBACK_FORCE.y;
            state.projectiles.splice(i, 1);
        }
        if (p.position.x < 0 || p.position.x > C.SCREEN_WIDTH) {
            state.projectiles.splice(i, 1);
        }
    });

    // Handle Attacks
    const [p1, p2] = [state.player, state.ai];
    const checkAttack = (attacker: CharacterState, defender: CharacterState) => {
        if (attacker.actionTime <= 0) return;

        const dx = (defender.position.x + C.STICKMAN_WIDTH / 2) - (attacker.position.x + C.STICKMAN_WIDTH / 2);
        const dy = Math.abs(defender.position.y - attacker.position.y);
        const facingEachOther = (attacker.isFacingRight && dx > 0) || (!attacker.isFacingRight && dx < 0);

        if (dy < C.STICKMAN_HEIGHT && facingEachOther) {
            let damage = 0;
            let reach = 0;
            if (attacker.action === 'kicking') { damage = C.KICK_DAMAGE; reach = C.KICK_REACH; }
            if (attacker.action === 'punching') {
                damage = C.PUNCH_DAMAGE;
                reach = C.PUNCH_REACH;
                if (attacker.weapon) {
                    if (attacker.weapon.type === WeaponType.Sword) {
                        damage += C.SWORD_BONUS_DAMAGE;
                        reach += 20;
                    } else if (attacker.weapon.type === WeaponType.RayGun) {
                        const newProjectile: Projectile = {
                            id: Date.now(),
                            position: { x: attacker.position.x + (attacker.isFacingRight ? C.STICKMAN_WIDTH : 0), y: attacker.position.y + 40},
                            velocity: { x: attacker.isFacingRight ? 20 : -20, y: 0 },
                            owner: attacker.id,
                        };
                        state.projectiles.push(newProjectile);
                        damage = 0; // The projectile does the damage
                    }
                    attacker.weapon.uses--;
                    if (attacker.weapon.uses <= 0) attacker.weapon = null;
                }
            }

            if (damage > 0 && Math.abs(dx) < reach) {
                defender.health -= damage;
                defender.action = 'hit';
                defender.actionTime = C.HIT_STUN_DURATION;
                defender.velocity.x += attacker.isFacingRight ? C.KNOCKBACK_FORCE.x : -C.KNOCKBACK_FORCE.x;
                defender.velocity.y += C.KNOCKBACK_FORCE.y;
                attacker.actionTime = 0; // one hit per action
            }
        }
    };
    checkAttack(p1, p2);
    checkAttack(p2, p1);


    // Update Weapons physics
    state.weapons.forEach(w => {
        if(w.onPlatform) return;
        w.velocity.y += C.GRAVITY / 2;
        w.position.y += w.velocity.y;
        state.platforms.forEach(p => {
             if (w.position.x < p.x + p.width && w.position.x + 30 > p.x &&
              w.position.y + 30 >= p.y && w.position.y + 30 <= p.y + 20 &&
              w.velocity.y >= 0) {
                w.velocity.y = 0;
                w.position.y = p.y - 30;
                w.onPlatform = true;
            }
        });
    });


    return state;
  }, [difficulty, keys]);

  useGameLoop(() => {
    setGameState(gameLogic);
  });

  const renderWeapon = (weapon: Weapon) => {
    const style = { left: `${weapon.position.x}px`, top: `${weapon.position.y}px` };
    if (weapon.type === WeaponType.RayGun) return <div key={weapon.id} className="absolute w-10 h-6 bg-purple-500 rounded weapon-glow" style={style}></div>;
    if (weapon.type === WeaponType.Sword) return <div key={weapon.id} className="absolute w-2 h-10 bg-gray-300 rounded weapon-glow" style={style}></div>;
    return null;
  }

  const renderProjectile = (p: Projectile) => {
    return <div key={p.id} className="absolute w-4 h-1 bg-yellow-300 rounded-full weapon-glow" style={{left: p.position.x, top: p.position.y}}></div>
  }

  const renderWeaponIcon = (weapon: HeldWeapon | null, isPlayer: boolean) => {
    if (!weapon) return <div className="w-16 h-16 border-2 border-dashed border-gray-600 rounded"></div>
    return <div className="w-16 h-16 border-2 border-gray-400 rounded bg-gray-800 flex flex-col items-center justify-center">
        <div className="text-lg font-bold">{weapon.type}</div>
        <div className="text-sm">Uses: {weapon.uses}</div>
    </div>
  }

  return (
    <div className="relative w-full h-full max-w-[1024px] max-h-[768px] bg-gray-800 overflow-hidden border-4 border-gray-500 shadow-2xl">
      {/* Game UI */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <div className="w-1/3">
          <HealthBar currentHealth={gameState.player.health} maxHealth={C.PLAYER_HEALTH} isPlayer />
          {renderWeaponIcon(gameState.player.weapon, true)}
        </div>
        <div className="text-4xl font-bold">VS</div>
        <div className="w-1/3">
          <HealthBar currentHealth={gameState.ai.health} maxHealth={C.AI_HEALTH[difficulty]} />
          {renderWeaponIcon(gameState.ai.weapon, false)}
        </div>
      </div>

      {/* Game World */}
      {gameState.platforms.map((p, i) => <Platform key={i} platform={p} />)}
      {gameState.weapons.map(renderWeapon)}
      {gameState.projectiles.map(renderProjectile)}
      <Stickman character={gameState.player} color="blue" />
      <Stickman character={gameState.ai} color="red" />

      {/* Game Over Overlay */}
      {gameState.status !== 'playing' && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center z-20">
          <h2 className="text-8xl font-extrabold" style={{ textShadow: '0 0 20px #fff' }}>
            {gameState.status === 'won' ? 'YOU WIN!' : 'YOU LOSE!'}
          </h2>
          <button
            onClick={onBackToMenu}
            className="mt-8 py-3 px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg text-2xl"
          >
            Back to Menu
          </button>
        </div>
      )}
    </div>
  );
};

export default Game;

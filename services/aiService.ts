import { GameState, Difficulty, CharacterState } from '../types';
import { STICKMAN_HEIGHT, STICKMAN_WIDTH } from '../constants';

interface AIAction {
  moveLeft: boolean;
  moveRight: boolean;
  jump: boolean;
  attack: 'kick' | 'punch' | null;
}

const ATTACK_RANGE = 80;
const JUMP_OBSTACLE_HEIGHT = 50;

export const getAIMove = (gameState: GameState, difficulty: Difficulty): AIAction => {
  const { ai, player, platforms } = gameState;
  const action: AIAction = {
    moveLeft: false,
    moveRight: false,
    jump: false,
    attack: null,
  };

  if (ai.action !== 'idle' && ai.action !== 'running') return action;

  const dx = player.position.x - ai.position.x;
  const dy = player.position.y - ai.position.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Difficulty scaling
  const reactionTimeFactor = difficulty === Difficulty.Easy ? 0.3 : difficulty === Difficulty.Medium ? 0.6 : 0.9;
  const aggressionFactor = difficulty === Difficulty.Easy ? 0.4 : difficulty === Difficulty.Medium ? 0.7 : 1.0;

  // Movement logic
  if (Math.random() < reactionTimeFactor) {
    if (distance > ATTACK_RANGE) {
      if (dx > 0) action.moveRight = true;
      else action.moveLeft = true;
    } else {
        // stay in range, maybe move away
        if (Math.random() < 0.2 * aggressionFactor) {
            if (dx > 0) action.moveLeft = true;
            else action.moveRight = true;
        }
    }
  }

  // Jump logic
  const willCollideWithPlatform = (character: CharacterState, moveRight: boolean) => {
      for (const p of platforms) {
          const nextX = character.position.x + (moveRight ? 5 : -5);
          // FIX: The Platform type does not have a `height` property. Use the hardcoded value of 20, consistent with rendering and physics logic.
          if (nextX + STICKMAN_WIDTH > p.x && nextX < p.x + p.width && 
              character.position.y + STICKMAN_HEIGHT > p.y && character.position.y < p.y + 20) {
              return true;
          }
      }
      return false;
  }
  
  if (!ai.isJumping) {
    if (dy < -JUMP_OBSTACLE_HEIGHT) { // Player is above
      action.jump = Math.random() < 0.8 * reactionTimeFactor;
    } else if ((action.moveRight || action.moveLeft) && willCollideWithPlatform(ai, action.moveRight)) {
      action.jump = Math.random() < 0.9 * reactionTimeFactor;
    }
  }


  // Attack logic
  if (distance < ATTACK_RANGE && Math.random() < aggressionFactor) {
    if (ai.weapon) {
        action.attack = 'punch'; // Use weapon
    } else if (Math.random() < 0.5) {
      action.attack = 'kick';
    } else {
      action.attack = 'punch';
    }
  }

  return action;
};

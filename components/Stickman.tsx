
import React from 'react';
import { CharacterState } from '../types';

interface StickmanProps {
  character: CharacterState;
  color: 'blue' | 'red';
}

const Stickman: React.FC<StickmanProps> = ({ character, color }) => {
  const { position, isFacingRight, action } = character;
  const glowClass = color === 'blue' ? 'blue-glow' : 'red-glow';

  const bodyStyle = {
    transform: isFacingRight ? 'scaleX(1)' : 'scaleX(-1)'
  };

  let headAnim = '';
  let torsoAnim = '';
  let armsAnim = '';
  let legsAnim = '';

  if (action === 'kicking') {
    armsAnim = 'transform -rotate-45';
    legsAnim = 'transform rotate-45';
  } else if (action === 'punching') {
    armsAnim = 'transform rotate-45';
  } else if (action === 'hit') {
    torsoAnim = 'transform -rotate-15';
  }

  const stickmanParts = (
    <div className="absolute w-[40px] h-[100px]" style={bodyStyle}>
      {/* Head */}
      <div className={`absolute w-6 h-6 bg-white rounded-full left-[7px] -top-1 ${headAnim}`} />
      {/* Torso */}
      <div className={`absolute w-1 h-12 bg-white left-[19px] top-5 ${torsoAnim}`} />
      {/* Arms */}
      <div className={`absolute w-1 h-10 bg-white left-[19px] top-6 origin-top ${armsAnim}`} style={{ transform: 'rotate(-25deg)' }}/>
      {/* Legs */}
      <div className={`absolute w-1 h-12 bg-white left-[19px] top-[65px] origin-top ${legsAnim}`} style={{ transform: 'rotate(20deg)' }} />
      <div className="absolute w-1 h-12 bg-white left-[19px] top-[65px] origin-top" style={{ transform: 'rotate(-20deg)' }}/>
    </div>
  );

  return (
    <div
      className={`absolute transition-transform duration-100 ${glowClass}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: '40px',
        height: '100px'
      }}
    >
      {stickmanParts}
    </div>
  );
};

export default React.memo(Stickman);


import React from 'react';

interface HealthBarProps {
  currentHealth: number;
  maxHealth: number;
  isPlayer?: boolean;
}

const HealthBar: React.FC<HealthBarProps> = ({ currentHealth, maxHealth, isPlayer = false }) => {
  const percentage = Math.max(0, (currentHealth / maxHealth) * 100);
  const color = isPlayer ? 'bg-blue-500' : 'bg-red-500';

  return (
    <div className="w-full h-6 bg-gray-700 rounded-full border-2 border-gray-400 overflow-hidden">
      <div
        className={`h-full ${color} transition-all duration-300 ease-in-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default HealthBar;

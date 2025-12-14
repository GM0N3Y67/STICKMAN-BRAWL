
import React from 'react';
import { Difficulty } from '../types';

interface MainMenuProps {
  onStartGame: (difficulty: Difficulty) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStartGame }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <h1 className="text-8xl font-extrabold mb-4" style={{ textShadow: '0 0 15px #fff, 0 0 25px #0ff' }}>
        STICKMAN BRAWL
      </h1>
      <p className="text-xl mb-12 text-gray-400">The ultimate physics-based fighter!</p>
      <div className="space-y-6">
        <button
          onClick={() => onStartGame(Difficulty.Easy)}
          className="w-64 py-4 px-8 bg-green-500 hover:bg-green-400 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 text-2xl"
        >
          EASY
        </button>
        <button
          onClick={() => onStartGame(Difficulty.Medium)}
          className="w-64 py-4 px-8 bg-yellow-500 hover:bg-yellow-400 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 text-2xl"
        >
          MEDIUM
        </button>
        <button
          onClick={() => onStartGame(Difficulty.Hard)}
          className="w-64 py-4 px-8 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105 text-2xl"
        >
          HARD
        </button>
      </div>
    </div>
  );
};

export default MainMenu;


import React, { useState, useCallback } from 'react';
import MainMenu from './components/MainMenu';
import Game from './components/Game';
import { Difficulty } from './types';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);

  const startGame = useCallback((level: Difficulty) => {
    setDifficulty(level);
  }, []);

  const backToMenu = useCallback(() => {
    setDifficulty(null);
  }, []);

  return (
    <div className="w-screen h-screen bg-gray-900 text-white flex items-center justify-center font-mono">
      {difficulty ? (
        <Game difficulty={difficulty} onBackToMenu={backToMenu} />
      ) : (
        <MainMenu onStartGame={startGame} />
      )}
    </div>
  );
};

export default App;

import React, { useState, useEffect, useCallback } from 'react';
import { useGameEngine } from './hooks/useGameEngine.js';
import HUD from './components/HUD.jsx';
import StartScreen from './components/StartScreen.jsx';
import GameOverScreen from './components/GameOverScreen.jsx';
import PauseOverlay from './components/PauseOverlay.jsx';
import { getHighScores } from './api.js';
import { GAME_STATE } from './constants.js';

function Game() {
  const {
    canvasRef,
    gameInfo,
    state,
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    restartGame,
    goToStartScreen,
    toggleSound
  } = useGameEngine();

  const [username, setUsername] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const scores = await getHighScores();
      setLeaderboard(scores);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const handleStart = useCallback(() => {
    startGame();
  }, [startGame]);

  const handleRestart = useCallback(() => {
    restartGame();
  }, [restartGame]);

  const handleStartScreen = useCallback(() => {
    goToStartScreen();
    fetchLeaderboard();
  }, [goToStartScreen, fetchLeaderboard]);

  const handleToggleSound = useCallback(() => {
    const enabled = toggleSound();
    setSoundEnabled(enabled);
  }, [toggleSound]);

  return (
    <div className="game-container">
      <div className="game-wrapper">
        <HUD 
          gameInfo={gameInfo || { score: 0, highScore: 0, level: 1, lives: 3, pelletsRemaining: 0 }}
          onPause={togglePause}
          onRestart={handleRestart}
          onToggleSound={handleToggleSound}
          soundEnabled={soundEnabled}
        />
        
        <div className="canvas-container">
          <canvas ref={canvasRef} className="game-canvas" />
          
          {state === GAME_STATE.READY && (
            <div className="ready-overlay">
              <div className="ready-text">READY!</div>
            </div>
          )}
          
          {state === GAME_STATE.PLAYER_DEATH && (
            <div className="death-overlay">
              <div className="death-text">CAUGHT!</div>
            </div>
          )}
          
          {state === GAME_STATE.LEVEL_COMPLETE && (
            <div className="level-complete-overlay">
              <div className="level-complete-text">LEVEL COMPLETE!</div>
            </div>
          )}

          {state === GAME_STATE.START && (
            <StartScreen 
              onStart={handleStart}
              leaderboard={leaderboard}
              onRefreshLeaderboard={fetchLeaderboard}
            />
          )}

          {state === GAME_STATE.GAME_OVER && (
            <GameOverScreen 
              gameInfo={gameInfo}
              onRestart={handleRestart}
              onStartScreen={handleStartScreen}
              username={username}
            />
          )}

          {state === GAME_STATE.PAUSED && (
            <PauseOverlay 
              onResume={resumeGame}
              onRestart={handleRestart}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default Game;
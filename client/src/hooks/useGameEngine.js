import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState } from '../game/GameState.js';
import { Renderer } from '../game/Renderer.js';
import AudioManager from '../game/Audio.js';
import { DIRECTION } from '../constants.js';

export function useGameEngine() {
  const canvasRef = useRef(null);
  const gameStateRef = useRef(null);
  const rendererRef = useRef(null);
  const frameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const keysRef = useRef(new Set());
  const [gameInfo, setGameInfo] = useState(null);
  const [state, setState] = useState('START');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gameState = new GameState();
    const renderer = new Renderer(canvas);
    gameStateRef.current = gameState;
    rendererRef.current = renderer;

    gameState.onStateChange = (newState) => {
      setState(newState);
      setGameInfo(gameState.getGameState());
    };
    gameState.onScoreChange = () => {
      setGameInfo(gameState.getGameState());
    };

    setGameInfo(gameState.getGameState());

    const gameLoop = (timestamp) => {
      const deltaTime = timestamp - (lastTimeRef.current || timestamp);
      lastTimeRef.current = timestamp;

      if (gameState.state === 'PLAYING' || 
          gameState.state === 'READY' || 
          gameState.state === 'PLAYER_DEATH' || 
          gameState.state === 'LEVEL_COMPLETE') {
        gameState.update(deltaTime);
      }

      renderer.render(gameState);
      frameRef.current = requestAnimationFrame(gameLoop);
    };

    frameRef.current = requestAnimationFrame(gameLoop);

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' ', 'enter'].includes(key)) {
        e.preventDefault();
      }

      if (gameState.state === 'START') {
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' ', 'enter'].includes(key)) {
          AudioManager.resume();
          gameState.startGame();
          if (key === 'arrowup' || key === 'w') gameState.setPlayerDirection(DIRECTION.UP);
          else if (key === 'arrowdown' || key === 's') gameState.setPlayerDirection(DIRECTION.DOWN);
          else if (key === 'arrowleft' || key === 'a') gameState.setPlayerDirection(DIRECTION.LEFT);
          else if (key === 'arrowright' || key === 'd') gameState.setPlayerDirection(DIRECTION.RIGHT);
          return;
        }
      }

      if (key === 'arrowup' || key === 'w') {
        gameState.setPlayerDirection(DIRECTION.UP);
      } else if (key === 'arrowdown' || key === 's') {
        gameState.setPlayerDirection(DIRECTION.DOWN);
      } else if (key === 'arrowleft' || key === 'a') {
        gameState.setPlayerDirection(DIRECTION.LEFT);
      } else if (key === 'arrowright' || key === 'd') {
        gameState.setPlayerDirection(DIRECTION.RIGHT);
      } else if (key === 'p' || key === 'escape') {
        gameState.togglePause();
      } else if (key === ' ' || key === 'enter') {
        if (gameState.state === 'GAME_OVER') {
          AudioManager.resume();
          gameState.startGame();
        }
      }
    };

    const handleKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    // Touch / swipe controls for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e) => {
      const t = e.changedTouches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    };
    const handleTouchEnd = (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        gameState.setPlayerDirection(dx > 0 ? DIRECTION.RIGHT : DIRECTION.LEFT);
      } else {
        gameState.setPlayerDirection(dy > 0 ? DIRECTION.DOWN : DIRECTION.UP);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    const canvasEl = canvasRef.current;
    if (canvasEl) {
      canvasEl.addEventListener('touchstart', handleTouchStart, { passive: true });
      canvasEl.addEventListener('touchend', handleTouchEnd, { passive: true });
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvasEl) {
        canvasEl.removeEventListener('touchstart', handleTouchStart);
        canvasEl.removeEventListener('touchend', handleTouchEnd);
      }
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      gameState.destroy();
    };
  }, []);

  const startGame = useCallback(() => {
    if (gameStateRef.current) {
      AudioManager.resume();
      gameStateRef.current.startGame();
    }
  }, []);

  const pauseGame = useCallback(() => {
    if (gameStateRef.current) gameStateRef.current.pauseGame();
  }, []);

  const resumeGame = useCallback(() => {
    if (gameStateRef.current) gameStateRef.current.resumeGame();
  }, []);

  const togglePause = useCallback(() => {
    if (gameStateRef.current) gameStateRef.current.togglePause();
  }, []);

  const restartGame = useCallback(() => {
    if (gameStateRef.current) {
      AudioManager.resume();
      gameStateRef.current.startGame();
    }
  }, []);

  const goToStartScreen = useCallback(() => {
    if (gameStateRef.current) {
      gameStateRef.current.goToStartScreen();
    }
  }, []);

  const toggleSound = useCallback(() => {
    return AudioManager.toggle();
  }, []);

  return {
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
  };
}
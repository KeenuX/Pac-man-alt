import Maze from './Maze.js';
import Player from './Player.js';
import Ghost from './Ghost.js';
import AudioManager from './Audio.js';
import { ScoringSystem } from './Scoring.js';
import { checkPlayerGhostCollision, checkPelletCollection, checkLevelComplete } from './Collision.js';
import {
  GAME_STATE,
  GHOST_MODE,
  POWER_PELLET_DURATION,
  READY_DURATION,
  DEATH_ANIMATION_DURATION,
  LEVEL_COMPLETE_DURATION,
  GHOST_EAT_SCORES
} from '../constants.js';

export class GameState {
  constructor() {
    this.maze = new Maze();
    this.player = new Player(this.maze);
    this.scoring = new ScoringSystem();
    this.ghosts = this.createGhosts();
    this.state = GAME_STATE.START;
    this.level = 1;
    this.lives = 3;
    this.powerModeTimer = 0;
    this.stateTimer = 0;
    this.lastFrameTime = 0;
    this.animationFrameId = null;
    this.onStateChange = null;
    this.onScoreChange = null;
    this.ghostEatCount = 0;
  }

  createGhosts() {
    return [
      new Ghost('blinky', this.maze, this.player),
      new Ghost('pinky', this.maze, this.player),
      new Ghost('inky', this.maze, this.player),
      new Ghost('clyde', this.maze, this.player)
    ];
  }

  setState(newState) {
    this.state = newState;
    if (this.onStateChange) {
      this.onStateChange(newState);
    }
  }

  startGame() {
    this.resetGame();
    this.setState(GAME_STATE.READY);
    this.stateTimer = READY_DURATION;
    AudioManager.playSound('ready');
  }

  resetGame() {
    this.maze.reset();
    this.player.reset();
    this.scoring.reset();
    this.ghosts.forEach(g => g.reset());
    this.level = 1;
    this.lives = 3;
    this.powerModeTimer = 0;
    this.ghostEatCount = 0;
  }

  goToStartScreen() {
    this.resetGame();
    this.setState(GAME_STATE.START);
  }

  pauseGame() {
    if (this.state === GAME_STATE.PLAYING) {
      this.setState(GAME_STATE.PAUSED);
    }
  }

  resumeGame() {
    if (this.state === GAME_STATE.PAUSED) {
      this.setState(GAME_STATE.PLAYING);
    }
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.pauseGame();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.resumeGame();
    }
  }

  update(deltaTime) {
    switch (this.state) {
      case GAME_STATE.READY:
        this.updateReady(deltaTime);
        break;
      case GAME_STATE.PLAYING:
        this.updatePlaying(deltaTime);
        break;
      case GAME_STATE.PLAYER_DEATH:
        this.updateDeath(deltaTime);
        break;
      case GAME_STATE.LEVEL_COMPLETE:
        this.updateLevelComplete(deltaTime);
        break;
    }
  }

  updateReady(deltaTime) {
    this.stateTimer -= deltaTime;
    if (this.stateTimer <= 0) {
      this.setState(GAME_STATE.PLAYING);
    }
  }

  updatePlaying(deltaTime) {
    this.player.update(deltaTime);

    if (this.powerModeTimer > 0) {
      this.powerModeTimer -= deltaTime;
      if (this.powerModeTimer <= 0) {
        this.endPowerMode();
      }
    }

    const pellet = this.player.collectPellets();
    if (pellet.collected) {
      if (pellet.isPowerPellet) {
        this.scoring.addPowerPelletScore();
        AudioManager.playSound('powerPellet');
        this.startPowerMode();
      } else {
        this.scoring.addPelletScore();
        AudioManager.playSound('pellet');
      }
    }

    for (const ghost of this.ghosts) {
      ghost.update(deltaTime, this.level);
    }

    const collisions = checkPlayerGhostCollision(this.player, this.ghosts);
    for (const collision of collisions) {
      if (collision.type === 'ghost_eaten') {
        const points = this.scoring.addGhostScore();
        AudioManager.playSound('ghostEaten');
      } else if (collision.type === 'player_death') {
        this.handlePlayerDeath();
        return;
      }
    }

    if (checkLevelComplete(this.maze)) {
      this.handleLevelComplete();
    }

    if (this.onScoreChange) {
      this.onScoreChange(this.scoring.getScore(), this.scoring.getHighScore());
    }
  }

  startPowerMode() {
    this.ghostEatCount = 0;
    this.scoring.resetGhostStreak();
    const duration = Math.max(POWER_PELLET_DURATION - (this.level - 1) * 500, 2000);
    this.powerModeTimer = duration;
    
    this.ghosts.forEach(ghost => {
      if (!ghost.eaten) {
        ghost.setFrightened(duration);
      }
    });
  }

  endPowerMode() {
    this.powerModeTimer = 0;
    this.ghosts.forEach(ghost => {
      if (!ghost.eaten && ghost.mode === GHOST_MODE.FRIGHTENED) {
        ghost.setMode(GHOST_MODE.CHASE);
      }
    });
  }

  handlePlayerDeath() {
    this.player.startDeath();
    AudioManager.playSound('death');
    this.setState(GAME_STATE.PLAYER_DEATH);
    this.stateTimer = DEATH_ANIMATION_DURATION;
  }

  updateDeath(deltaTime) {
    this.stateTimer -= deltaTime;
    const deathComplete = this.player.updateDeath(deltaTime);
    
    if (deathComplete && this.stateTimer <= 0) {
      const livesLeft = this.player.loseLife();
      this.lives = livesLeft;
      
      if (livesLeft <= 0) {
        this.setState(GAME_STATE.GAME_OVER);
      } else {
        this.respawnPlayer();
        this.setState(GAME_STATE.READY);
        this.stateTimer = READY_DURATION;
        AudioManager.playSound('ready');
      }
    }
  }

  respawnPlayer() {
    this.player.respawn();
    this.ghosts.forEach(g => g.reset());
    this.powerModeTimer = 0;
  }

  handleLevelComplete() {
    AudioManager.playSound('levelComplete');
    this.setState(GAME_STATE.LEVEL_COMPLETE);
    this.stateTimer = LEVEL_COMPLETE_DURATION;
  }

  updateLevelComplete(deltaTime) {
    this.stateTimer -= deltaTime;
    if (this.stateTimer <= 0) {
      this.level++;
      this.maze.reset();
      this.player.nextLevel();
      this.ghosts.forEach(g => g.reset());
      this.powerModeTimer = 0;
      this.scoring.resetGhostStreak();
      this.setState(GAME_STATE.READY);
      this.stateTimer = READY_DURATION;
      AudioManager.playSound('ready');
    }
  }

  getPowerModeProgress() {
    if (this.powerModeTimer <= 0) return 0;
    const duration = Math.max(POWER_PELLET_DURATION - (this.level - 1) * 500, 2000);
    return this.powerModeTimer / duration;
  }

  setPlayerDirection(dir) {
    if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.READY) {
      this.player.setNextDirection(dir);
    }
  }

  getGameState() {
    return {
      state: this.state,
      level: this.level,
      lives: this.lives,
      score: this.scoring.getScore(),
      highScore: this.scoring.getHighScore(),
      pelletsRemaining: this.maze.getPelletCount(),
      powerModeTimer: this.powerModeTimer,
      powerModeProgress: this.getPowerModeProgress()
    };
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
}
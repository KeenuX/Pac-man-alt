import { PELLET_SCORE, POWER_PELLET_SCORE, GHOST_EAT_SCORES } from '../constants.js';

export class ScoringSystem {
  constructor() {
    this.score = 0;
    this.highScore = this.loadHighScore();
    this.ghostEatStreak = 0;
  }

  loadHighScore() {
    const saved = localStorage.getItem('pacman_highscore');
    return saved ? parseInt(saved, 10) : 0;
  }

  saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('pacman_highscore', this.highScore.toString());
    }
  }

  addPelletScore() {
    this.score += PELLET_SCORE;
    this.saveHighScore();
  }

  addPowerPelletScore() {
    this.score += POWER_PELLET_SCORE;
    this.saveHighScore();
  }

  resetGhostStreak() {
    this.ghostEatStreak = 0;
  }

  addGhostScore() {
    const points = GHOST_EAT_SCORES[Math.min(this.ghostEatStreak, GHOST_EAT_SCORES.length - 1)];
    this.score += points;
    this.ghostEatStreak++;
    this.saveHighScore();
    return points;
  }

  getScore() {
    return this.score;
  }

  getHighScore() {
    return this.highScore;
  }

  reset() {
    this.score = 0;
    this.ghostEatStreak = 0;
  }

  setScore(score) {
    this.score = score;
    this.saveHighScore();
  }
}
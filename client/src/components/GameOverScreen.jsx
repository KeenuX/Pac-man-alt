import React from 'react';
import { getHighScores, submitScore } from '../api.js';

function GameOverScreen({ gameInfo, onRestart, onStartScreen, username }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState(null);

  const handleSubmitScore = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const name = username || `Player${Math.floor(Math.random() * 1000)}`;
      await submitScore(name, gameInfo.score, gameInfo.level);
      setSubmitted(true);
    } catch (err) {
      setError('Failed to submit score');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overlay">
      <div className="screen-content">
        <h1 className="title game-over">GAME OVER</h1>
        <div className="final-stats">
          <p>Final Score: <span className="highlight">{gameInfo.score}</span></p>
          <p>Level Reached: <span className="highlight">{gameInfo.level}</span></p>
          <p>High Score: <span className="highlight">{gameInfo.highScore}</span></p>
        </div>

        {!submitted ? (
          <button 
            className="btn primary" 
            onClick={handleSubmitScore}
            disabled={submitting}
          >
            {submitting ? 'SUBMITTING...' : 'SUBMIT SCORE'}
          </button>
        ) : (
          <p className="submitted-msg">Score submitted!</p>
        )}
        
        {error && <p className="error-msg">{error}</p>}

        <div className="game-over-buttons">
          <button className="btn" onClick={onRestart}>PLAY AGAIN</button>
          <button className="btn" onClick={onStartScreen}>MAIN MENU</button>
        </div>
      </div>
    </div>
  );
}

export default GameOverScreen;
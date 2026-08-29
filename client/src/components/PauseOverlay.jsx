import React from 'react';

function PauseOverlay({ onResume, onRestart }) {
  return (
    <div className="overlay pause">
      <div className="screen-content">
        <h1 className="title">PAUSED</h1>
        <div className="game-over-buttons">
          <button className="btn primary" onClick={onResume}>RESUME</button>
          <button className="btn" onClick={onRestart}>RESTART</button>
        </div>
      </div>
    </div>
  );
}

export default PauseOverlay;
import React from 'react';

function HUD({ gameInfo, onPause, onRestart, onToggleSound, soundEnabled }) {
  return (
    <div className="hud">
      <div className="hud-item">
        <span className="hud-label">SCORE</span>
        <span className="hud-value">{gameInfo.score}</span>
      </div>
      <div className="hud-item">
        <span className="hud-label">HIGH</span>
        <span className="hud-value">{gameInfo.highScore}</span>
      </div>
      <div className="hud-item">
        <span className="hud-label">LEVEL</span>
        <span className="hud-value">{gameInfo.level}</span>
      </div>
      <div className="hud-item">
        <span className="hud-label">PELLETS</span>
        <span className="hud-value">{gameInfo.pelletsRemaining}</span>
      </div>
      <div className="hud-item">
        <span className="hud-label">PELLETS</span>
        <span className="hud-value">{gameInfo.pelletsRemaining}</span>
      </div>
      {gameInfo.powerModeTimer > 0 && (
        <div className="power-mode">
          <span className="hud-label">POWER</span>
          <div className="power-bar">
            <div
              className="power-bar-fill"
              style={{ width: `${Math.max(0, Math.min(1, gameInfo.powerModeProgress)) * 100}%` }}
            />
          </div>
        </div>
      )}
      <div className="hud-controls">
        <button className="hud-btn" onClick={onPause}>PAUSE</button>
        <button className="hud-btn" onClick={onRestart}>RESTART</button>
        <button className="hud-btn" onClick={onToggleSound}>
          {soundEnabled ? 'SOUND ON' : 'SOUND OFF'}
        </button>
      </div>
    </div>
  );
}

export default HUD;
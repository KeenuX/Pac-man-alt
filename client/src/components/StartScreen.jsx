import React from 'react';

function StartScreen({ onStart, leaderboard, onRefreshLeaderboard }) {
  return (
    <div className="overlay">
      <div className="screen-content">
        <h1 className="title">PAC-MAN</h1>
        <p className="subtitle">ARCADE EDITION</p>
        <button className="btn primary" onClick={onStart}>START GAME</button>
        <div className="instructions">
          <p>Use ARROW KEYS or WASD to move</p>
          <p>P or ESC to pause</p>
          <p>Collect all pellets to advance</p>
          <p>Power pellets let you eat ghosts!</p>
        </div>
        <LeaderboardList scores={leaderboard} onRefresh={onRefreshLeaderboard} />
      </div>
    </div>
  );
}

function LeaderboardList({ scores, onRefresh }) {
  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h2>LEADERBOARD</h2>
        <button className="btn small" onClick={onRefresh}>REFRESH</button>
      </div>
      {scores.length === 0 ? (
        <p className="no-scores">No scores yet. Be the first!</p>
      ) : (
        <ol className="score-list">
          {scores.map((score, i) => (
            <li key={i} className="score-row">
              <span className="rank">{i + 1}</span>
              <span className="name">{score.username}</span>
              <span className="score">{score.score}</span>
              <span className="level">L{score.level}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default StartScreen;
# Pac-Man Arcade

A complete, playable Pac-Man-inspired arcade game built with **React** (Vite) frontend and **Node.js + Express + MongoDB** backend.

## Features

- **Real gameplay**: grid-based smooth movement, maze navigation, pellet/power-pellet collection, 4 distinct ghosts with different AI behaviors.
- **Game states**: Start screen, Ready countdown, Playing, Paused, Game Over, Level Complete, New Level.
- **Progressive difficulty**: ghosts get faster, power-pellet duration shrinks, aggression increases each level.
- **Audio**: arcade-style sound effects generated with the Web Audio API (no copyrighted assets).
- **Backend REST API**: submit scores, fetch leaderboard, create users.
- **Leaderboard**: top 10 scores stored in MongoDB.
- **Responsive**: works on desktop and reasonably on mobile (touch/keyboard).
- **Clean architecture**: game logic separated from React UI; high-frequency game state runs in a `requestAnimationFrame` loop outside React re-renders.

## Project Structure

```
pacman-game/
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── game/    # Maze, Player, Ghost, Collision, Scoring, Audio, GameState, Renderer
│   │   ├── components/  # HUD, StartScreen, GameOverScreen, PauseOverlay
│   │   ├── hooks/   # useGameEngine (game loop, keyboard, cleanup)
│   │   ├── api.js   # API communication
│   │   ├── constants.js
│   │   ├── Game.jsx
│   │   └── styles.css
│   └── package.json
├── server/          # Node.js + Express + MongoDB backend
│   ├── src/
│   │   ├── models/  # User, Score (Mongoose schemas)
│   │   ├── routes/  # API routes
│   │   └── index.js # Server entry
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or Atlas connection string)

### Install MongoDB locally (Windows)

```powershell
# Using Chocolatey
choco install mongodb

# Or download from https://www.mongodb.com/try/download/community
# and run mongod
```

Start MongoDB:

```powershell
mongod --dbpath "C:\data\db"
```

## Setup & Run

### 1. Install dependencies

From the root `pacman-game/` directory:

```bash
# Install both server and client
npm run install:all
```

Or individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` in the `server/` directory and adjust:

```
MONGODB_URI=mongodb://localhost:27017/pacman
PORT=3001
```

The client uses Vite's dev proxy to forward `/api` requests to `http://localhost:3001`, so no client env is required for local dev.

### 3. Run the backend

```bash
cd server
npm run dev
```

Server runs on `http://localhost:3001`.

> **No MongoDB installed?** The server can spin up a disposable in-memory MongoDB automatically. Run `USE_MEMORY_DB=true npm run dev` (or set `USE_MEMORY_DB=true` in your `.env`). This is ideal for local development and testing without installing a database. For production, set `MONGODB_URI` to your real MongoDB connection string.

### 4. Run the frontend

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

> **Tip**: You can run both in two separate terminals. The Vite dev server proxies API calls to the Express server automatically.

## Controls

| Action | Keys |
|--------|------|
| Move | Arrow Keys **or** WASD (or swipe on touch devices) |
| Pause / Resume | `P` or `Esc` |
| Start / Restart | `Space` / on-screen buttons |

- Buffered turns: press a direction before reaching an intersection and Pac-Man will turn automatically.
- Power pellets (larger flashing dots) make ghosts vulnerable for a limited time — eat them for bonus points!
- Eaten ghosts retreat to the base and return.

## API Reference

All endpoints are under `/api`.

### POST `/api/scores`
Submit a score.
```json
{ "username": "string (2-20 chars)", "score": "integer >= 0", "level": "integer 1-100" }
```
Validates input server-side and updates the user's `bestScore` / `gamesPlayed`.

### GET `/api/scores`
Returns the top 10 scores sorted by `score` descending.
```json
[{ "username": "...", "score": 1234, "level": 3, "timestamp": "..." }]
```

### POST `/api/users`
Create a player profile.
```json
{ "username": "string (2-20 chars)" }
```

### GET `/api/users/:username`
Returns player info plus their best score.

### GET `/api/health`
Health check.

## Security Notes

> **⚠️ Client-submitted scores are NOT trusted.** The backend only validates that the values are well-formed (type, range, length). It does **not** verify that the score was legitimately earned — a malicious client could send any score. This is acceptable for a local arcade leaderboard, but for production you would need server-authoritative gameplay or anti-cheat measures.

- Input validation is enforced on all endpoints (username length, score/level ranges).
- No database credentials or API keys are hard-coded; they come from environment variables.
- `.env` is git-ignored.

## Notes on Architecture

- **Game loop**: The `requestAnimationFrame` loop lives in `useGameEngine` and calls `GameState.update()` + `Renderer.render()` directly on a canvas. React state is only updated for HUD-relevant info (score, lives, level), avoiding re-render storms during gameplay.
- **Cleanup**: Keyboard listeners and the animation frame are removed on component unmount, preventing memory leaks and duplicate listeners.
- **Pausing**: Pausing sets the game state to `PAUSED`; the update loop checks state and skips `update()`, so the loop is effectively halted (no game logic runs) while rendering continues. Restarting resets all game state.

## Testing

### Backend endpoints
Use `curl` or your API client:

```bash
# Health
curl http://localhost:3001/api/health

# Create user
curl -X POST http://localhost:3001/api/users -H "Content-Type: application/json" -d "{\"username\":\"testplayer\"}"

# Submit score
curl -X POST http://localhost:3001/api/scores -H "Content-Type: application/json" -d "{\"username\":\"testplayer\",\"score\":1500,\"level\":2}"

# Get leaderboard
curl http://localhost:3001/api/scores

# Get user
curl http://localhost:3001/api/users/testplayer
```

### Frontend
1. Start both servers.
2. Open the browser, press **Start**, play with arrow keys.
3. Verify: pellets disappear on collection, score increases, power pellets trigger frightened ghosts, eating ghosts gives points, losing all lives shows Game Over, leaderboard updates after submission.
4. Test pause (P) — confirm the game loop halts and resumes correctly.
5. Test restart — confirm all state resets (score, lives, level, maze).

## License

MIT

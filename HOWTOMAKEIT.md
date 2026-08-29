# Building Pac-Man from Zero in Under 50 Hours

> A complete, beginner-to-builder architectural masterplan and roadmap for creating a full-stack Pac-Man arcade game using **JavaScript, HTML5 Canvas, React, Node.js/Express, and MongoDB**.

---

## Table of Contents
1. [Overview & Prerequisites](#1-overview--prerequisites)
2. [The 50-Hour Mastery Roadmap](#2-the-50-hour-mastery-roadmap)
3. [Core Architectural Blueprint](#3-core-architectural-blueprint)
4. [Deep-Dive Implementation Steps](#4-deep-dive-implementation-steps)
   - [Phase 1: Project Scaffolding & Design (Hours 1–5)](#phase-1-project-scaffolding--design-hours-15)
   - [Phase 2: 2D Maze & Canvas Renderer (Hours 6–12)](#phase-2-2d-maze--canvas-renderer-hours-612)
   - [Phase 3: Player Physics & Corner Buffering (Hours 13–20)](#phase-3-player-physics--corner-buffering-hours-1320)
   - [Phase 4: Ghost AI Personalities & BFS Pathfinding (Hours 21–30)](#phase-4-ghost-ai-personalities--bfs-pathfinding-hours-2130)
   - [Phase 5: Game Loop, States & Collision Engine (Hours 31–38)](#phase-5-game-loop-states--collision-engine-hours-3138)
   - [Phase 6: Audio Synthesis via Web Audio API (Hours 39–42)](#phase-6-audio-synthesis-via-web-audio-api-hours-3942)
   - [Phase 7: React Frontend & UI Overlays (Hours 43–46)](#phase-7-react-frontend--ui-overlays-hours-4346)
   - [Phase 8: Backend REST API & Database (Hours 47–50)](#phase-8-backend-rest-api--database-hours-4750)
5. [The 5 Golden Rules of Game Architecture](#5-the-5-golden-rules-of-game-architecture)
6. [Common Pitfalls & Debugging Guide](#6-common-pitfalls--debugging-guide)

---

## 1. Overview & Prerequisites

### What you are building
You are building an arcade-authentic Pac-Man game with:
- **Game Engine**: Pure JavaScript grid physics running at 60 FPS on HTML5 Canvas.
- **AI Engine**: 4 distinct Ghost AI behaviors (Blinky, Pinky, Inky, Clyde) powered by BFS (Breadth-First Search) pathfinding.
- **Audio Engine**: Synthesizer audio generated procedurally with the browser Web Audio API (zero audio files needed).
- **UI Layer**: React (Vite) for menus, HUD, game over modals, and leaderboard.
- **Backend**: Node.js + Express REST API with MongoDB for global high scores.

### What you need to know before starting
- Basic computer literacy (terminal, file explorer, web browser).
- You do **not** need prior professional programming experience. Follow this roadmap step-by-step.

---

## 2. The 50-Hour Mastery Roadmap

| Milestone | Target Hours | Core Objective | Key Deliverable |
|---|---|---|---|
| **Phase 1** | Hours 1–5 | Environment, JS basics & Project Setup | Vite + Express folder structure initialized |
| **Phase 2** | Hours 6–12 | 2D Grid Representation & Canvas Rendering | Static Pac-Man maze & dots drawn to Canvas |
| **Phase 3** | Hours 13–20 | Player Movement, Snapping & Turn Buffering | Smooth WASD / Arrow key movement without wall clipping |
| **Phase 4** | Hours 21–30 | Ghost AI Algorithms & Pathfinding | 4 ghosts chasing & scattering with unique AI |
| **Phase 5** | Hours 31–38 | State Machine, Collisions & Game Rules | Score, lives, power pellets, level transitions |
| **Phase 6** | Hours 39–42 | Procedural Sound Effects | Arcade sirens, waka-waka, death sounds via Web Audio |
| **Phase 7** | Hours 43–46 | React UI & Component Integration | Start screen, HUD, pause modal, game over screen |
| **Phase 8** | Hours 47–50 | Backend API & Database Leaderboard | High score submission & global leaderboard |

---

## 3. Core Architectural Blueprint

### Why separate React from the Game Loop?
A classic beginner mistake is storing game state (player position, ghost positions) inside React `useState`. 
- **Problem**: React re-rendering 60 times a second creates massive CPU overhead, causing frame drops and laggy input.
- **Solution**: The **Decoupled Architecture**:
  1. **Game Engine (`GameState.js`, `Player.js`, `Ghost.js`, `Renderer.js`)**: Runs purely in plain JavaScript via `requestAnimationFrame(loop)`. It mutates numerical coordinates and draws directly to HTML5 `<canvas>`.
  2. **React UI Layer (`Game.jsx`, `HUD.jsx`, overlays)**: Only listens to state changes that matter to the player (Score, High Score, Lives, Level, State changes like `START` or `GAME_OVER`).

```
┌─────────────────────────────────────────────────────────────┐
│                       Browser Window                        │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │                 React UI Layer                      │   │
│   │   [ HUD (Score / Lives) ]    [ Overlays / Modals ]  │   │
│   └──────────────────────────┬──────────────────────────┘   │
│                              │ Dispatches callbacks         │
│                              ▼                              │
│   ┌─────────────────────────────────────────────────────┐   │
│   │             Game Engine (Plain JavaScript)          │   │
│   │   ┌───────────────────┐    ┌────────────────────┐   │   │
│   │   │   GameState.js    │◄───┤   Keyboard Input   │   │   │
│   │   └─────────┬─────────┘    └────────────────────┘   │   │
│   │             │ 60 FPS Loop                           │   │
│   │             ├──► Player.update()                    │   │
│   │             ├──► Ghosts.update() (BFS Target AI)    │   │
│   │             ├──► Collision & Pellet Checks          │   │
│   │             ├──► AudioManager.playSound()           │   │
│   │             └──► Renderer.render() ──► <canvas>     │   │
│   └─────────────────────────────────────────────────────┘   │
│                              │                              │
└──────────────────────────────┼──────────────────────────────┘
                               │ HTTP /api/scores
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Node.js / Express Backend                   │
│   ┌───────────────────┐        ┌────────────────────────┐   │
│   │   API Endpoints   │ ◄────► │   MongoDB Database     │   │
│   └───────────────────┘        └────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Deep-Dive Implementation Steps

### Phase 1: Project Scaffolding & Design (Hours 1–5)

#### 1. Setup workspace
```bash
mkdir pacman-game
cd pacman-game
```

#### 2. Create the Client (React + Vite)
```bash
npm create vite@latest client -- --template react
cd client
npm install
```

#### 3. Create the Server (Express)
```bash
cd ..
mkdir server
cd server
npm init -y
npm install express cors dotenv mongoose
npm install mongodb-memory-server --save-dev
```

#### 4. Configure unified root `package.json`
Install `concurrently` in `pacman-game/package.json` so one command starts both frontend & backend:
```json
{
  "name": "pacman-arcade",
  "version": "1.0.0",
  "scripts": {
    "dev": "concurrently -n \"server,client\" -c \"blue,green\" \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "npm --prefix server run dev",
    "dev:client": "npm --prefix client run dev"
  },
  "devDependencies": {
    "concurrently": "^10.0.0"
  }
}
```

---

### Phase 2: 2D Maze & Canvas Renderer (Hours 6–12)

#### 1. The Tile Map Matrix
A 2D array (`28` columns × `31` rows) defines the maze layout:
- `0`: Empty corridor
- `1`: Wall
- `2`: Dot / Pellet
- `3`: Energizer / Power Pellet
- `4`: Ghost Door
- `5`: Ghost Home

```javascript
// constants.js
export const TILE_SIZE = 24;
export const MAZE_WIDTH = 28;
export const MAZE_HEIGHT = 31;
export const CANVAS_WIDTH = MAZE_WIDTH * TILE_SIZE; // 672px
export const CANVAS_HEIGHT = MAZE_HEIGHT * TILE_SIZE; // 744px

export const TILE = {
  EMPTY: 0,
  WALL: 1,
  PELLET: 2,
  POWER_PELLET: 3,
  GHOST_DOOR: 4,
  GHOST_HOME: 5
};
```

#### 2. Drawing with HTML5 Canvas 2D
In `Renderer.js`, iterate over the maze matrix and draw each tile:
- Walls: `ctx.fillRect()` with blue stroke.
- Pellets: `ctx.arc()` circle in center of the tile.
- Power Pellets: Pulsing circle using `Math.sin(Date.now() / 200)`.

```javascript
drawMaze(maze) {
  for (let y = 0; y < MAZE_HEIGHT; y++) {
    for (let x = 0; x < MAZE_WIDTH; x++) {
      const tile = maze.grid[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      
      if (tile === TILE.WALL) {
        this.ctx.fillStyle = '#0066FF';
        this.ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else if (tile === TILE.PELLET) {
        this.ctx.fillStyle = '#FFD7A8';
        this.ctx.beginPath();
        this.ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 2.5, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
  }
}
```

---

### Phase 3: Player Physics & Corner Buffering (Hours 13–20)

Pac-Man does not use continuous physics (like friction/gravity). Pac-Man moves strictly along a grid corridor.

#### Key Mechanics to Implement:
1. **Continuous Floating Point Coordinates**: Pac-Man's position is `(x, y)` where `x = 13.5, y = 26.5` represents tile column 13, row 26 center.
2. **Pre-Buffered Input (`nextDirection`)**: If the player presses **Up** before reaching an intersection, store `nextDirection = UP`. When Pac-Man reaches the intersection center, if the tile above is not a wall, snap axis and set `direction = UP`.
3. **Immediate Reversal**: If player is moving Left and presses Right, reverse immediately without waiting for tile center.
4. **Perpendicular Snapping**: When turning from horizontal to vertical, snap `this.x = col + 0.5` so Pac-Man never clips into wall edges.

```javascript
// Player.js update loop
update(deltaTime) {
  const curCol = Math.floor(this.x);
  const curRow = Math.floor(this.y);
  const centerX = curCol + 0.5;
  const centerY = curRow + 0.5;

  // 1. Process turn buffering
  if (this.nextDirection !== DIRECTION.NONE) {
    const isReversing = (
      this.nextDirection.x === -this.direction.x &&
      this.nextDirection.y === -this.direction.y
    );

    if (isReversing) {
      this.direction = this.nextDirection;
      this.nextDirection = DIRECTION.NONE;
    } else {
      const distX = Math.abs(this.x - centerX);
      const distY = Math.abs(this.y - centerY);
      const turnTolerance = this.speed + 0.12;

      if (distX <= turnTolerance && distY <= turnTolerance) {
        if (this.canMoveInDirection(this.nextDirection, curCol, curRow)) {
          if (this.nextDirection.x !== 0) this.y = centerY;
          if (this.nextDirection.y !== 0) this.x = centerX;
          this.direction = this.nextDirection;
          this.nextDirection = DIRECTION.NONE;
        }
      }
    }
  }

  // 2. Move along current direction & check walls ahead
  if (this.direction !== DIRECTION.NONE) {
    const nextX = this.x + this.direction.x * this.speed;
    const nextY = this.y + this.direction.y * this.speed;
    const nextCol = curCol + this.direction.x;
    const nextRow = curRow + this.direction.y;

    if (this.maze.isWall(nextCol, nextRow)) {
      // Clamp at tile center
      if (this.direction.x > 0 && nextX >= centerX) { this.x = centerX; this.direction = DIRECTION.NONE; }
      else if (this.direction.x < 0 && nextX <= centerX) { this.x = centerX; this.direction = DIRECTION.NONE; }
      else if (this.direction.y > 0 && nextY >= centerY) { this.y = centerY; this.direction = DIRECTION.NONE; }
      else if (this.direction.y < 0 && nextY <= centerY) { this.y = centerY; this.direction = DIRECTION.NONE; }
      else { this.x = nextX; this.y = nextY; }
    } else {
      this.x = nextX;
      this.y = nextY;
    }
  }
}
```

---

### Phase 4: Ghost AI Personalities & BFS Pathfinding (Hours 21–30)

In original Pac-Man, each ghost has a unique personality driven by target tile selection:

1. **Blinky (Red - "Shadow")**: Directly targets Pac-Man's current tile `(player.x, player.y)`.
2. **Pinky (Pink - "Speedy")**: Predicts 4 tiles ahead of Pac-Man: `(player.x + 4*dir.x, player.y + 4*dir.y)`.
3. **Inky (Cyan - "Bashful")**: Uses vector math between Blinky and Pac-Man 2 tiles ahead: `target = 2 * pacmanAhead - blinkyPos`.
4. **Clyde (Orange - "Pokey")**: If distance to Pac-Man > 8 tiles, chases Pac-Man; if closer than 8 tiles, runs away to bottom-left scatter corner.

#### Pathfinding using BFS (Breadth-First Search)
At every intersection, the ghost calculates the shortest valid step toward its target using BFS on the maze grid:

```javascript
// Maze.js
bfsNextDir(startCol, startRow, goalCol, goalRow, allowDoor) {
  const queue = [[startCol, startRow]];
  const visited = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill(false));
  const prev = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill(null));
  visited[startRow][startCol] = true;

  const offsets = [
    { x: 0, y: -1, dir: 'UP' },
    { x: 0, y: 1, dir: 'DOWN' },
    { x: -1, y: 0, dir: 'LEFT' },
    { x: 1, y: 0, dir: 'RIGHT' }
  ];

  while (queue.length > 0) {
    const [c, r] = queue.shift();
    if (c === goalCol && r === goalRow) break;

    for (const o of offsets) {
      const nc = c + o.x;
      const nr = r + o.y;
      if (nc < 0 || nc >= MAZE_WIDTH || nr < 0 || nr >= MAZE_HEIGHT) continue;
      if (visited[nr][nc] || !this.isWalkable(nc, nr, allowDoor)) continue;

      visited[nr][nc] = true;
      prev[nr][nc] = [c, r];
      queue.push([nc, nr]);
    }
  }

  // Backtrack from goal to find the very first step
  let cur = [goalCol, goalRow];
  let firstStep = null;
  while (cur && !(cur[0] === startCol && cur[1] === startRow)) {
    firstStep = cur;
    cur = prev[cur[1]][cur[0]];
  }
  if (!firstStep) return null;

  const dc = firstStep[0] - startCol;
  const dr = firstStep[1] - startRow;
  if (dc === 1) return 'RIGHT';
  if (dc === -1) return 'LEFT';
  if (dr === 1) return 'DOWN';
  if (dr === -1) return 'UP';
  return null;
}
```

---

### Phase 5: Game Loop, States & Collision Engine (Hours 31–38)

#### 1. Finite State Machine (FSM)
Manage transitions cleanly with a state variable:
- `START`: Menu screen with high scores.
- `READY`: 3-second countdown ("READY!").
- `PLAYING`: Active gameplay loop.
- `PAUSED`: Loop pauses; canvas continues drawing static frame.
- `PLAYER_DEATH`: Death animation playing (2 seconds), lose a life.
- `LEVEL_COMPLETE`: Board flashes, increment level, respawn pellets.
- `GAME_OVER`: Final stats screen, submit score modal.

#### 2. Collision Detection
- **Pellet collision**: When `Math.floor(player.x)` and `Math.floor(player.y)` matches a dot tile, remove dot and add 10 points (or 50 for Power Pellet).
- **Ghost collision**: Calculate Euclidean distance `Math.hypot(player.x - ghost.x, player.y - ghost.y)`.
  - If `dist < 0.7`:
    - If Ghost is `FRIGHTENED`: Ghost becomes `EATEN` (+200/+400/+800/+1600 bonus score).
    - If Ghost is normal: Trigger `handlePlayerDeath()`.

---

### Phase 6: Audio Synthesis via Web Audio API (Hours 39–42)

Rather than downloading external `.mp3` files (which can fail or have copyright issues), generate sounds directly in JavaScript with sound synthesizers:

```javascript
// Audio.js
class SoundEffects {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  playWaka() {
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
}
```

---

### Phase 7: React Frontend & UI Overlays (Hours 43–46)

Use React to render the user interface around the canvas:
1. `HUD.jsx`: Displays score, lives (Pac-Man icons), level number, and the power mode countdown bar.
2. `StartScreen.jsx`: Retro arcade title, instruction controls, and high scores table.
3. `GameOverScreen.jsx`: Form to enter username and submit score to API.
4. `PauseOverlay.jsx`: Modal with Resume and Restart buttons.

---

### Phase 8: Backend REST API & Database (Hours 47–50)

#### 1. Express API Endpoints (`server/src/routes/api.js`)
- `GET /api/scores`: Fetch top 10 scores sorted descending.
- `POST /api/scores`: Submit score `{ username, score, level }` with input validation.
- `POST /api/users`: Create player profile.
- `GET /api/health`: Health check endpoint.

#### 2. Dual MongoDB Architecture (Zero-Config Development)
In `server/src/index.js`, connect to local MongoDB if available. If not, automatically start an in-memory database using `mongodb-memory-server`:
```javascript
// server/src/index.js
import mongoose from 'mongoose';

async function startDatabase() {
  if (process.env.USE_MEMORY_DB === 'true' || !process.env.MONGODB_URI) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    console.log('Connected to in-memory MongoDB');
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
  }
}
```

---

## 5. The 5 Golden Rules of Game Architecture

1. **Never Put 60 FPS Logic in React State**: Keep physics, canvas drawing, and high-frequency delta time loops in plain JavaScript classes. Only sync React state on key events (score change, life lost, state transition).
2. **Snap Perpendicular Axes on Turns**: When turning 90 degrees into a hallway, snap the opposite axis to `Math.floor(pos) + 0.5` to prevent collision bugs.
3. **Frame-Independent Motion**: Multiply movement speeds by fixed step intervals or normalize `deltaTime` to ensure game speed remains identical on 60Hz, 144Hz, or 240Hz monitors.
4. **Decouple API Calls from Gameplay**: Always use asynchronous non-blocking fetch requests for leaderboard data so network latency never stutters the game loop.
5. **Always Pre-Buffer Keyboard Direction**: Players press turns before reaching corners. Storing `nextDirection` makes the controls feel responsive and arcade-accurate.

---

## 6. Common Pitfalls & Debugging Guide

| Issue | Root Cause | Solution |
|---|---|---|
| Pac-Man gets stuck at corners | Off-axis floating point error causes side bounding box to clip wall | Snap `this.x = curCol + 0.5` on vertical turns and `this.y = curRow + 0.5` on horizontal turns |
| `npm run dev` fails with Missing Script | Root directory lacks a script proxy | Add unified scripts to root `package.json` using `concurrently` |
| Audio doesn't play | Browsers block AudioContext before user interaction | Call `audioContext.resume()` on the first user click or keypress |
| Ghosts move through walls | BFS pathfinding missing wall check or door permission | Verify `isWalkable(col, row, allowDoor)` excludes wall tiles (`TILE.WALL`) |
| High score submission fails | Backend database not running | Enable in-memory MongoDB fallback with `mongodb-memory-server` in `.env` |

---

## Conclusion

By following this 50-hour modular blueprint, you build not just a working clone of Pac-Man, but a master-level understanding of:
- 2D Canvas rendering & 60 FPS animation loops
- Grid-based discrete physics and collision algorithms
- Autonomous AI pathfinding with BFS graphs
- Synthesized Web Audio API generation
- Full-stack client-server architecture with React, Express, and MongoDB.

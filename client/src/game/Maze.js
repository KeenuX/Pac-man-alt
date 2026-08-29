import { MAZE_LAYOUT, MAZE_WIDTH, MAZE_HEIGHT, TILE } from '../constants.js';

class Maze {
  constructor() {
    this.grid = this.createGrid();
    this.pelletCount = this.countPellets();
  }

  createGrid() {
    return MAZE_LAYOUT.map(row => [...row]);
  }

  countPellets() {
    let count = 0;
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (this.grid[y][x] === TILE.PELLET || this.grid[y][x] === TILE.POWER_PELLET) {
          count++;
        }
      }
    }
    return count;
  }

  getTile(x, y) {
    if (x < 0 || x >= MAZE_WIDTH || y < 0 || y >= MAZE_HEIGHT) {
      return TILE.WALL;
    }
    return this.grid[y][x];
  }

  setTile(x, y, value) {
    if (x >= 0 && x < MAZE_WIDTH && y >= 0 && y < MAZE_HEIGHT) {
      this.grid[y][x] = value;
    }
  }

  isWall(x, y) {
    const tile = this.getTile(x, y);
    return tile === TILE.WALL || tile === TILE.GHOST_DOOR;
  }

  isWalkable(x, y, allowGhostDoor = false) {
    const tile = this.getTile(x, y);
    if (tile === TILE.WALL) return false;
    if (tile === TILE.GHOST_DOOR && !allowGhostDoor) return false;
    return true;
  }

  collectPellet(x, y) {
    const tile = this.getTile(x, y);
    if (tile === TILE.PELLET) {
      this.setTile(x, y, TILE.EMPTY);
      this.pelletCount--;
      return { collected: true, isPowerPellet: false };
    }
    if (tile === TILE.POWER_PELLET) {
      this.setTile(x, y, TILE.EMPTY);
      this.pelletCount--;
      return { collected: true, isPowerPellet: true };
    }
    return { collected: false, isPowerPellet: false };
  }

  getPelletCount() {
    return this.pelletCount;
  }

  reset() {
    this.grid = this.createGrid();
    this.pelletCount = this.countPellets();
  }

  getValidDirections(x, y, allowGhostDoor = false) {
    const directions = [];
    const offsets = [
      { x: 0, y: -1, dir: 'UP' },
      { x: 0, y: 1, dir: 'DOWN' },
      { x: -1, y: 0, dir: 'LEFT' },
      { x: 1, y: 0, dir: 'RIGHT' }
    ];

    for (const offset of offsets) {
      const nx = x + offset.x;
      const ny = y + offset.y;
      if (this.isWalkable(nx, ny, allowGhostDoor)) {
        directions.push(offset.dir);
      }
    }
    return directions;
  }

  getGhostDoorPositions() {
    const positions = [];
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (this.grid[y][x] === TILE.GHOST_DOOR) {
          positions.push({ x, y });
        }
      }
    }
    return positions;
  }

  getGhostHomePositions() {
    const positions = [];
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (this.grid[y][x] === TILE.GHOST_HOME) {
          positions.push({ x, y });
        }
      }
    }
    return positions;
  }

  bfsNextDir(startCol, startRow, goalCol, goalRow, allowDoor) {
    if (startCol === goalCol && startRow === goalRow) return null;

    const prev = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill(null));
    const visited = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill(false));
    const queue = [[startCol, startRow]];
    visited[startRow][startCol] = true;
    const offsets = [
      { x: 0, y: -1, dir: 'UP' },
      { x: 0, y: 1, dir: 'DOWN' },
      { x: -1, y: 0, dir: 'LEFT' },
      { x: 1, y: 0, dir: 'RIGHT' }
    ];

    let found = false;
    while (queue.length) {
      const [c, r] = queue.shift();
      if (c === goalCol && r === goalRow) { found = true; break; }
      for (const o of offsets) {
        const nc = c + o.x;
        const nr = r + o.y;
        if (nc < 0 || nc >= MAZE_WIDTH || nr < 0 || nr >= MAZE_HEIGHT) continue;
        if (visited[nr][nc]) continue;
        if (!this.isWalkable(nc, nr, allowDoor)) continue;
        visited[nr][nc] = true;
        prev[nr][nc] = [c, r];
        queue.push([nc, nr]);
      }
    }

    if (!found) return null;

    let cur = [goalCol, goalRow];
    let first = null;
    while (cur && !(cur[0] === startCol && cur[1] === startRow)) {
      first = cur;
      cur = prev[cur[1]][cur[0]];
    }
    if (!first) return null;

    const dc = first[0] - startCol;
    const dr = first[1] - startRow;
    if (dc === 1 && dr === 0) return 'RIGHT';
    if (dc === -1 && dr === 0) return 'LEFT';
    if (dc === 0 && dr === 1) return 'DOWN';
    if (dc === 0 && dr === -1) return 'UP';
    return null;
  }
}

export default Maze;
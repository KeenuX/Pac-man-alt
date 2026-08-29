import {
  DIRECTION,
  GHOST_START_POSITIONS,
  GHOST_SCATTER_TARGETS,
  GHOST_HOME,
  GHOST_MODE,
  BASE_GHOST_SPEED,
  FRIGHTENED_SPEED_MULTIPLIER,
  EATEN_SPEED_MULTIPLIER,
  TILE_SIZE
} from '../constants.js';

const OPPOSITE = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
  NONE: 'NONE'
};

class Ghost {
  constructor(name, maze, player) {
    this.name = name;
    this.maze = maze;
    this.player = player;
    this.color = this.getColor(name);
    this.startPos = GHOST_START_POSITIONS[name];
    this.scatterTarget = GHOST_SCATTER_TARGETS[name];
    this.reset();
  }

  getColor(name) {
    const colors = {
      blinky: '#FF0000',
      pinky: '#FFB8DE',
      inky: '#00FFFF',
      clyde: '#FFB852'
    };
    return colors[name] || '#FF0000';
  }

  reset() {
    this.col = Math.floor(this.startPos.x);
    this.row = Math.floor(this.startPos.y);
    this.x = this.col + 0.5;
    this.y = this.row + 0.5;
    this.direction = DIRECTION.NONE;
    this.nextCell = { col: this.col, row: this.row };
    this.mode = GHOST_MODE.CHASE;
    this.frightenedTimer = 0;
    this.isFlashing = false;
    this.eaten = false;
    this.inHome = this.name !== 'blinky';
    this.homeExitTimer =
      this.name === 'blinky' ? 0 :
      this.name === 'pinky' ? 1500 :
      this.name === 'inky' ? 3500 :
      this.name === 'clyde' ? 5500 : 0;
    this.goalTarget = { ...this.scatterTarget };
    this.chooseNextCell();
  }

  setMode(mode) {
    if (this.eaten) return;
    if (mode === GHOST_MODE.FRIGHTENED) return;
    this.mode = mode;
  }

  setFrightened(duration) {
    if (this.eaten) return;
    this.mode = GHOST_MODE.FRIGHTENED;
    this.frightenedTimer = duration;
    this.isFlashing = false;
    this.frightenedTarget = this.getFrightenedTarget();
    this.reverseDirection();
  }

  updateFrightened(deltaTime) {
    if (this.mode !== GHOST_MODE.FRIGHTENED) return;
    this.frightenedTimer -= deltaTime;
    if (this.frightenedTimer <= 0) {
      this.mode = GHOST_MODE.CHASE;
      this.frightenedTimer = 0;
      this.isFlashing = false;
    } else {
      this.isFlashing = this.frightenedTimer < 2000 &&
        Math.floor(this.frightenedTimer / 200) % 2 === 0;
    }
  }

  reverseDirection() {
    const opp = OPPOSITE[this.getDirectionName(this.direction)];
    if (!opp || opp === 'NONE') return;
    const dir = DIRECTION[opp];
    this.direction = dir;
    this.nextCell = { col: this.col + dir.x, row: this.row + dir.y };
  }

  getDirectionName(dir) {
    for (const [name, d] of Object.entries(DIRECTION)) {
      if (d.x === dir.x && d.y === dir.y) return name;
    }
    return 'NONE';
  }

  update(deltaTime, level) {
    if (this.eaten) {
      this.updateEaten();
      return;
    }
    this.updateFrightened(deltaTime);

    if (this.inHome) {
      this.updateHomeExit(deltaTime);
      return;
    }

    if (this.mode === GHOST_MODE.FRIGHTENED) {
      this.goalTarget = this.frightenedTarget;
    } else if (this.mode === GHOST_MODE.SCATTER) {
    this.goalTarget = { ...this.scatterTarget };
    this.frightenedTarget = { ...this.scatterTarget };
    } else {
      this.goalTarget = this.getChaseTarget();
    }

    this.step(level);
  }

  updateHomeExit(deltaTime) {
    this.homeExitTimer -= deltaTime;
    this.goalTarget = { col: 13, row: 10 };
    if (this.homeExitTimer <= 0 || this.row <= 11) {
      this.inHome = false;
      this.mode = GHOST_MODE.CHASE;
    }
    this.step(1);
  }

  updateEaten() {
    this.goalTarget = { col: Math.floor(GHOST_HOME.x), row: Math.floor(GHOST_HOME.y) };
    const homeCol = Math.floor(GHOST_HOME.x);
    const homeRow = Math.floor(GHOST_HOME.y);
    const dx = homeCol + 0.5 - this.x;
    const dy = homeRow + 0.5 - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.5) {
      this.eaten = false;
      this.inHome = true;
      this.col = homeCol;
      this.row = homeRow;
      this.x = homeCol + 0.5;
      this.y = homeRow + 0.5;
      this.homeExitTimer = 1000;
      this.mode = GHOST_MODE.SCATTER;
      this.direction = DIRECTION.NONE;
      this.nextCell = { col: homeCol, row: homeRow };
      this.chooseNextCell();
      return;
    }

    const speed = BASE_GHOST_SPEED * EATEN_SPEED_MULTIPLIER;
    this.x += (dx / dist) * speed;
    this.y += (dy / dist) * speed;
  }

  step(level) {
    const speed = this.getCurrentSpeed(level);
    const tcx = this.nextCell.col + 0.5;
    const tcy = this.nextCell.row + 0.5;
    const dx = tcx - this.x;
    const dy = tcy - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= speed) {
      this.x = tcx;
      this.y = tcy;
      this.col = this.nextCell.col;
      this.row = this.nextCell.row;
      this.chooseNextCell();
    } else {
      this.x += (dx / dist) * speed;
      this.y += (dy / dist) * speed;
    }
  }

  getCurrentSpeed(level) {
    let speed = BASE_GHOST_SPEED + (level - 1) * 0.004;
    if (this.mode === GHOST_MODE.FRIGHTENED) speed *= FRIGHTENED_SPEED_MULTIPLIER;
    if (this.inHome) speed *= 0.6;
    return Math.min(speed, 0.13);
  }

  chooseNextCell() {
    const allowDoor = this.inHome || this.eaten;
    const next = this.maze.bfsNextDir(
      this.col, this.row,
      this.goalTarget.col, this.goalTarget.row,
      allowDoor
    );

    if (next) {
      this.direction = DIRECTION[next];
      this.nextCell = {
        col: this.col + DIRECTION[next].x,
        row: this.row + DIRECTION[next].y
      };
      return;
    }

    const validNames = this.maze.getValidDirections(this.col, this.row, allowDoor);
    if (validNames.length) {
      const d = validNames[0];
      this.direction = DIRECTION[d];
      this.nextCell = {
        col: this.col + DIRECTION[d].x,
        row: this.row + DIRECTION[d].y
      };
    }
  }

  getChaseTarget() {
    const pc = Math.floor(this.player.x);
    const pr = Math.floor(this.player.y);
    const pd = this.player.direction;

    switch (this.name) {
      case 'blinky':
        return { col: pc, row: pr };
      case 'pinky':
        return { col: pc + pd.x * 4, row: pr + pd.y * 4 };
      case 'inky': {
        const blinky = GHOST_START_POSITIONS.blinky;
        const bc = Math.floor(blinky.x);
        const br = Math.floor(blinky.y);
        const ax = pc + pd.x * 2;
        const ar = pr + pd.y * 2;
        return { col: ax + (ax - bc), row: ar + (ar - br) };
      }
      case 'clyde': {
        const dx = pc - this.col;
        const dy = pr - this.row;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 8) return { col: pc, row: pr };
        return { ...this.scatterTarget };
      }
      default:
        return { col: pc, row: pr };
    }
  }

  getFrightenedTarget() {
    const valid = [];
    for (let y = 0; y < 31; y++) {
      for (let x = 0; x < 28; x++) {
        if (this.maze.isWalkable(x, y, true)) valid.push({ col: x, row: y });
      }
    }
    return valid.length ? valid[Math.floor(Math.random() * valid.length)] : { ...this.scatterTarget };
  }

  checkCollision(player) {
    if (this.eaten || this.inHome) return null;
    const dx = this.x - player.x;
    const dy = this.y - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 0.7) {
      if (this.mode === GHOST_MODE.FRIGHTENED) {
        this.eaten = true;
        this.mode = GHOST_MODE.EATEN;
        return 'ghost_eaten';
      } else if (!player.invulnerable) {
        return 'player_death';
      }
    }
    return null;
  }

  getDrawColor() {
    if (this.eaten) return 'transparent';
    if (this.mode === GHOST_MODE.FRIGHTENED) {
      return this.isFlashing ? '#FFFFFF' : '#2196F3';
    }
    return this.color;
  }

  getScreenPosition() {
    return { x: this.x * TILE_SIZE, y: this.y * TILE_SIZE };
  }
}

export default Ghost;
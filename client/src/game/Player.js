import { DIRECTION, PACMAN_START, BASE_PACMAN_SPEED, TILE_SIZE, MAZE_WIDTH } from '../constants.js';

const OPPOSITE = {
  UP: DIRECTION.DOWN,
  DOWN: DIRECTION.UP,
  LEFT: DIRECTION.RIGHT,
  RIGHT: DIRECTION.LEFT,
  NONE: DIRECTION.NONE
};

class Player {
  constructor(maze) {
    this.maze = maze;
    this.reset();
  }

  reset() {
    this.x = PACMAN_START.x;
    this.y = PACMAN_START.y;
    this.direction = DIRECTION.NONE;
    this.nextDirection = DIRECTION.NONE;
    this.speed = BASE_PACMAN_SPEED;
    this.lives = 3;
    this.score = 0;
    this.level = 1;
    this.mouthAngle = 0.15;
    this.mouthOpening = true;
    this.deathFrame = 0;
    this.isDying = false;
    this.invulnerable = false;
  }

  setNextDirection(dir) {
    this.nextDirection = dir;
  }

  dirName(dir = this.direction) {
    for (const [name, d] of Object.entries(DIRECTION)) {
      if (d.x === dir.x && d.y === dir.y) return name;
    }
    return 'NONE';
  }

  canMoveInDirection(dir, fromCol = Math.floor(this.x), fromRow = Math.floor(this.y)) {
    if (!dir || (dir.x === 0 && dir.y === 0)) return false;
    const targetCol = fromCol + dir.x;
    const targetRow = fromRow + dir.y;

    if (targetCol < 0 || targetCol >= MAZE_WIDTH) {
      return true;
    }

    return !this.maze.isWall(targetCol, targetRow);
  }

  update(deltaTime) {
    if (this.isDying) return;

    const curCol = Math.floor(this.x);
    const curRow = Math.floor(this.y);
    const centerX = curCol + 0.5;
    const centerY = curRow + 0.5;

    // 1. Process turn buffering / direction changes
    if (this.nextDirection !== DIRECTION.NONE) {
      const isReversing = (
        this.nextDirection.x === -this.direction.x &&
        this.nextDirection.y === -this.direction.y &&
        this.direction !== DIRECTION.NONE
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
            if (this.nextDirection.x !== 0) {
              this.y = centerY;
            }
            if (this.nextDirection.y !== 0) {
              this.x = centerX;
            }
            this.direction = this.nextDirection;
            this.nextDirection = DIRECTION.NONE;
          }
        }
      }
    }

    // 2. Move in current direction
    if (this.direction !== DIRECTION.NONE) {
      const nextX = this.x + this.direction.x * this.speed;
      const nextY = this.y + this.direction.y * this.speed;

      const nextCol = curCol + this.direction.x;
      const nextRow = curRow + this.direction.y;
      const isNextWall = this.maze.isWall(nextCol, nextRow);

      if (isNextWall) {
        if (this.direction.x > 0 && this.x <= centerX && nextX >= centerX) {
          this.x = centerX;
          this.direction = DIRECTION.NONE;
        } else if (this.direction.x < 0 && this.x >= centerX && nextX <= centerX) {
          this.x = centerX;
          this.direction = DIRECTION.NONE;
        } else if (this.direction.y > 0 && this.y <= centerY && nextY >= centerY) {
          this.y = centerY;
          this.direction = DIRECTION.NONE;
        } else if (this.direction.y < 0 && this.y >= centerY && nextY <= centerY) {
          this.y = centerY;
          this.direction = DIRECTION.NONE;
        } else {
          this.x = nextX;
          this.y = nextY;
        }
      } else {
        this.x = nextX;
        this.y = nextY;
      }

      // Handle screen wrap for tunnels
      if (this.x < -0.5) {
        this.x = MAZE_WIDTH - 0.5;
      } else if (this.x > MAZE_WIDTH - 0.5) {
        this.x = -0.5;
      }
    }

    this.updateMouthAnimation(deltaTime);
  }

  updateMouthAnimation(deltaTime) {
    const speed = 0.012;
    if (this.direction !== DIRECTION.NONE) {
      if (this.mouthOpening) {
        this.mouthAngle += speed * deltaTime;
        if (this.mouthAngle >= 0.35) this.mouthOpening = false;
      } else {
        this.mouthAngle -= speed * deltaTime;
        if (this.mouthAngle <= 0) this.mouthOpening = true;
      }
    } else {
      this.mouthAngle = 0.15;
      this.mouthOpening = true;
    }
  }

  collectPellets() {
    const tileX = Math.floor(this.x);
    const tileY = Math.floor(this.y);
    return this.maze.collectPellet(tileX, tileY);
  }

  startDeath() {
    this.isDying = true;
    this.deathFrame = 0;
    this.direction = DIRECTION.NONE;
  }

  updateDeath(deltaTime) {
    if (!this.isDying) return false;
    this.deathFrame += deltaTime;
    return this.deathFrame >= 2000;
  }

  getMouthAngle() {
    if (this.isDying) {
      const progress = Math.min(this.deathFrame / 2000, 1);
      return 0.35 * progress;
    }
    return this.mouthAngle;
  }

  getDirectionAngle() {
    if (this.direction === DIRECTION.UP) return -Math.PI / 2;
    if (this.direction === DIRECTION.DOWN) return Math.PI / 2;
    if (this.direction === DIRECTION.LEFT) return Math.PI;
    return 0;
  }

  loseLife() {
    this.lives--;
    return this.lives;
  }

  addScore(points) {
    this.score += points;
  }

  setInvulnerable(value) {
    this.invulnerable = value;
  }

  nextLevel() {
    this.level++;
    this.x = PACMAN_START.x;
    this.y = PACMAN_START.y;
    this.direction = DIRECTION.NONE;
    this.nextDirection = DIRECTION.NONE;
    this.isDying = false;
  }

  respawn() {
    this.x = PACMAN_START.x;
    this.y = PACMAN_START.y;
    this.direction = DIRECTION.NONE;
    this.nextDirection = DIRECTION.NONE;
    this.isDying = false;
    this.deathFrame = 0;
    this.mouthAngle = 0.15;
    this.mouthOpening = true;
    this.invulnerable = false;
  }

  getScreenPosition() {
    return { x: this.x * TILE_SIZE, y: this.y * TILE_SIZE };
  }
}

export default Player;
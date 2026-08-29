import {
  TILE_SIZE,
  MAZE_WIDTH,
  MAZE_HEIGHT,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  COLORS,
  TILE,
  DIRECTION,
  GHOST_MODE
} from '../constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
  }

  render(gameState) {
    const { ctx } = this;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = COLORS.BG;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.drawMaze(gameState.maze);
    this.drawPlayer(gameState.player);
    this.drawGhosts(gameState.ghosts);
  }

  drawMaze(maze) {
    const { ctx } = this;
    
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        const tile = maze.grid[y][x];
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tile === TILE.WALL) {
          this.drawWall(px, py);
        } else if (tile === TILE.PELLET) {
          this.drawPellet(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 2);
        } else if (tile === TILE.POWER_PELLET) {
          const pulse = Math.sin(Date.now() / 200) * 1 + 4;
          this.drawPellet(px + TILE_SIZE / 2, py + TILE_SIZE / 2, pulse);
        } else if (tile === TILE.GHOST_DOOR) {
          ctx.fillStyle = COLORS.WALL;
          ctx.fillRect(px, py + TILE_SIZE / 2 - 2, TILE_SIZE, 4);
        }
      }
    }
  }

  drawWall(px, py) {
    const { ctx } = this;
    ctx.fillStyle = COLORS.WALL;
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    
    ctx.strokeStyle = COLORS.WALL_GLOW;
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  }

  drawPellet(cx, cy, radius) {
    const { ctx } = this;
    ctx.fillStyle = COLORS.PELLET;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlayer(player) {
    const { ctx } = this;
    const cx = player.x * TILE_SIZE;
    const cy = player.y * TILE_SIZE;
    const radius = TILE_SIZE / 2 - 2;

    if (player.isDying) {
      this.drawDyingPacman(cx, cy, radius, player.getMouthAngle());
      return;
    }

    const angle = player.getDirectionAngle();
    const mouthAngle = player.getMouthAngle();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = COLORS.PACMAN;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, mouthAngle * Math.PI, (2 - mouthAngle) * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawDyingPacman(cx, cy, radius, mouthAngle) {
    const { ctx } = this;
    ctx.fillStyle = COLORS.PACMAN;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, mouthAngle * Math.PI, (2 - mouthAngle) * Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  drawGhosts(ghosts) {
    for (const ghost of ghosts) {
      if (ghost.eaten) {
        this.drawEatenGhost(ghost);
        continue;
      }
      this.drawGhost(ghost);
    }
  }

  drawGhost(ghost) {
    const { ctx } = this;
    const cx = ghost.x * TILE_SIZE;
    const cy = ghost.y * TILE_SIZE;
    const radius = TILE_SIZE / 2 - 2;

    ctx.fillStyle = ghost.getDrawColor();

    ctx.beginPath();
    ctx.arc(cx, cy - 2, radius, Math.PI, 0);
    
    const bottom = cy + radius - 2;
    const numFeet = 3;
    const footWidth = (radius * 2) / numFeet;
    
    ctx.lineTo(cx + radius, bottom);
    for (let i = 0; i < numFeet; i++) {
      const footX = cx + radius - (i * 2 + 1) * footWidth / 2;
      ctx.lineTo(footX + footWidth / 2, bottom - 4);
      ctx.lineTo(footX, bottom);
    }
    ctx.lineTo(cx - radius, bottom);
    ctx.closePath();
    ctx.fill();

    if (ghost.mode === GHOST_MODE.FRIGHTENED) {
      this.drawFrightenedFace(cx, cy - 2);
    } else {
      this.drawGhostEyes(ghost, cx, cy - 2);
    }
  }

  drawFrightenedFace(cx, cy) {
    const { ctx } = this;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 2, 2, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy - 2, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 5);
    ctx.lineTo(cx - 2, cy + 3);
    ctx.lineTo(cx + 1, cy + 5);
    ctx.lineTo(cx + 4, cy + 3);
    ctx.lineTo(cx + 6, cy + 5);
    ctx.stroke();
  }

  drawGhostEyes(ghost, cx, cy) {
    const { ctx } = this;
    const eyeOffsetX = 4;
    const eyeOffsetY = -2;
    const eyeRadius = 3;
    const pupilRadius = 1.5;

    let pupilX = 0;
    let pupilY = 0;
    if (ghost.direction === DIRECTION.UP) pupilY = -1;
    else if (ghost.direction === DIRECTION.DOWN) pupilY = 1;
    else if (ghost.direction === DIRECTION.LEFT) pupilX = -1;
    else if (ghost.direction === DIRECTION.RIGHT) pupilX = 1;

    ctx.fillStyle = COLORS.GHOST_EYES;
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, cy + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX, cy + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.GHOST_PUPIL;
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX + pupilX, cy + eyeOffsetY + pupilY, pupilRadius, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX + pupilX, cy + eyeOffsetY + pupilY, pupilRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEatenGhost(ghost) {
    const { ctx } = this;
    const cx = ghost.x * TILE_SIZE;
    const cy = ghost.y * TILE_SIZE;

    ctx.fillStyle = COLORS.GHOST_EYES;
    ctx.beginPath();
    ctx.arc(cx - 3, cy, 2, 0, Math.PI * 2);
    ctx.arc(cx + 3, cy, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.GHOST_PUPIL;
    ctx.beginPath();
    ctx.arc(cx - 3, cy + 1, 1, 0, Math.PI * 2);
    ctx.arc(cx + 3, cy + 1, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}


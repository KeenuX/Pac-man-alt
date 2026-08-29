import { DIRECTION } from '../constants.js';

export function checkPlayerGhostCollision(player, ghosts) {
  const collisions = [];
  for (const ghost of ghosts) {
    const result = ghost.checkCollision(player);
    if (result) {
      collisions.push({ ghost, type: result });
    }
  }
  return collisions;
}

export function checkPlayerWallCollision(player, maze, nextX, nextY) {
  return maze.isWall(Math.floor(nextX), Math.floor(nextY));
}

export function checkPelletCollection(player, maze) {
  const tileX = Math.floor(player.x + 0.5);
  const tileY = Math.floor(player.y + 0.5);
  return maze.collectPellet(tileX, tileY);
}

export function checkLevelComplete(maze) {
  return maze.getPelletCount() === 0;
}

export function isGhostAtGate(ghost, gatePositions) {
  return gatePositions.some(pos => 
    Math.abs(ghost.x - pos.x) < 0.5 && Math.abs(ghost.y - pos.y) < 0.5
  );
}

export function distanceBetween(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}
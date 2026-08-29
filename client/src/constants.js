export const TILE_SIZE = 24;
export const MAZE_WIDTH = 28;
export const MAZE_HEIGHT = 31;
export const CANVAS_WIDTH = MAZE_WIDTH * TILE_SIZE;
export const CANVAS_HEIGHT = MAZE_HEIGHT * TILE_SIZE;

export const TILE = {
  EMPTY: 0,
  WALL: 1,
  PELLET: 2,
  POWER_PELLET: 3,
  GHOST_DOOR: 4,
  GHOST_HOME: 5
};

export const DIRECTION = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
  NONE: { x: 0, y: 0 }
};

export const GAME_STATE = {
  START: 'START',
  READY: 'READY',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  PLAYER_DEATH: 'PLAYER_DEATH'
};

export const GHOST_MODE = {
  SCATTER: 'SCATTER',
  CHASE: 'CHASE',
  FRIGHTENED: 'FRIGHTENED',
  EATEN: 'EATEN'
};

export const COLORS = {
  WALL: '#0066FF',
  WALL_GLOW: '#0088FF',
  PELLET: '#FFD7A8',
  POWER_PELLET: '#FFD7A8',
  PACMAN: '#FFEB3B',
  GHOST_RED: '#FF0000',
  GHOST_PINK: '#FFB8DE',
  GHOST_CYAN: '#00FFFF',
  GHOST_ORANGE: '#FFB852',
  GHOST_FRIGHTENED: '#2196F3',
  GHOST_FRIGHTENED_FLASH: '#FFFFFF',
  GHOST_EYES: '#FFFFFF',
  GHOST_PUPIL: '#000000',
  TEXT: '#FFFFFF',
  SCORE: '#FFEB3B',
  LIFE: '#FFEB3B',
  BG: '#000000'
};

export const MAZE_LAYOUT = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,3,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,3,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,2,2,2,2,2,2,2,2,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,1,1,1,4,4,1,1,1,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,1,5,5,5,5,5,5,1,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,1,5,5,5,5,5,5,1,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,1,5,5,5,5,5,5,1,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,2,2,2,2,2,2,2,2,2,2,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,1,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,3,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,3,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

export const GHOST_START_POSITIONS = {
  blinky: { x: 13.5, y: 11.5 },
  pinky: { x: 13.5, y: 14.5 },
  inky: { x: 11.5, y: 14.5 },
  clyde: { x: 15.5, y: 14.5 }
};

export const GHOST_SCATTER_TARGETS = {
  blinky: { x: 25, y: 0 },
  pinky: { x: 2, y: 0 },
  inky: { x: 27, y: 30 },
  clyde: { x: 0, y: 30 }
};

export const GHOST_HOME = { x: 13.5, y: 14.5 };

export const PACMAN_START = { x: 13.5, y: 26.5 };

export const PELLET_SCORE = 10;
export const POWER_PELLET_SCORE = 50;
export const GHOST_EAT_SCORES = [200, 400, 800, 1600];

export const BASE_GHOST_SPEED = 0.065;
export const BASE_PACMAN_SPEED = 0.08;
export const FRIGHTENED_SPEED_MULTIPLIER = 0.5;
export const EATEN_SPEED_MULTIPLIER = 2.0;

export const POWER_PELLET_DURATION = 6000;
export const POWER_PELLET_WARNING_TIME = 2000;

export const READY_DURATION = 3000;
export const DEATH_ANIMATION_DURATION = 2000;
export const LEVEL_COMPLETE_DURATION = 2000;
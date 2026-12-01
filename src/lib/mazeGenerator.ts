import type { MazeThemeId } from '../data/stagesAndPuzzles';

export const CELL_SIZE = 4.2;
export const TALL_WALL_HEIGHT = 3.2;
export const LOW_WALL_HEIGHT = 1.25;

export type WallCellKind =
  | 'tall-ruin'
  | 'low-parapet'
  | 'hedge'
  | 'boulder';

export interface WallBlock {
  r: number;
  c: number;
  x: number;
  z: number;
  kind: WallCellKind;
  height: number;
}

export interface ClueBoardSpot {
  id: string;
  clueIndex: number;
  label: string;
  worldX: number;
  worldZ: number;
  facingYaw: number;
}

export interface MusicStationSpot {
  worldX: number;
  worldZ: number;
  radius: number;
}

export interface PortalSpot {
  worldX: number;
  worldZ: number;
  facingYaw: number;
}

export interface DecorSpot {
  x: number;
  z: number;
  y: number;
  kind: 'lantern' | 'planter' | 'pillar' | 'grass';
  scale: number;
}

export interface NatureTreeSpot {
  x: number;
  z: number;
  scale: number;
  tintIdx: number;
}

export interface HillMoundSpot {
  x: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
}

export interface MazeLayout {
  rows: number;
  cols: number;
  grid: number[][]; // 1 = solid collision cell, 0 = walkable floor
  wallKindGrid: (WallCellKind | null)[][];
  walls: WallBlock[];
  theme: MazeThemeId;
  startPos: [number, number, number];
  startYaw: number;
  clueBoards: ClueBoardSpot[];
  musicStation: MusicStationSpot;
  exitPortal: PortalSpot;
  decors: DecorSpot[];
  outerTrees: NatureTreeSpot[];
  distantHills: HillMoundSpot[];
  halfWidth: number;
  halfDepth: number;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cellToWorld(
  row: number,
  col: number,
  rows: number,
  cols: number
): { x: number; z: number } {
  const halfW = (cols * CELL_SIZE) / 2;
  const halfD = (rows * CELL_SIZE) / 2;
  return {
    x: col * CELL_SIZE + CELL_SIZE / 2 - halfW,
    z: row * CELL_SIZE + CELL_SIZE / 2 - halfD,
  };
}

export function generateMazeLayout(
  stage: number,
  seedOffset: number,
  theme: MazeThemeId,
  clueCount: number
): MazeLayout {
  const size = stage <= 15 ? 9 : stage <= 55 ? 11 : 13;
  const rows = size;
  const cols = size;

  const rng = createRng(stage * 9973 + seedOffset * 131 + 42);

  const grid: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 1)
  );

  const startCell = { r: 1, c: 1 };
  grid[startCell.r][startCell.c] = 0;

  const stack: Array<{ r: number; c: number }> = [startCell];
  const dirs = [
    { dr: -2, dc: 0 },
    { dr: 2, dc: 0 },
    { dr: 0, dc: -2 },
    { dr: 0, dc: 2 },
  ];

  while (stack.length > 0) {
    const curr = stack[stack.length - 1];
    const neighbors: Array<{ nr: number; nc: number; wr: number; wc: number }> = [];

    for (const d of dirs) {
      const nr = curr.r + d.dr;
      const nc = curr.c + d.dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc] === 1) {
        neighbors.push({
          nr,
          nc,
          wr: curr.r + d.dr / 2,
          wc: curr.c + d.dc / 2,
        });
      }
    }

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const next = neighbors[Math.floor(rng() * neighbors.length)];
      grid[next.wr][next.wc] = 0;
      grid[next.nr][next.nc] = 0;
      stack.push({ r: next.nr, c: next.nc });
    }
  }

  // Generous braiding (~34%) so paths feel open & scenic rather than claustrophobic boxes
  for (let r = 2; r < rows - 2; r++) {
    for (let c = 2; c < cols - 2; c++) {
      if (grid[r][c] !== 1) continue;
      const horizOpen =
        grid[r][c - 1] === 0 &&
        grid[r][c + 1] === 0 &&
        grid[r - 1][c] === 1 &&
        grid[r + 1][c] === 1;
      const vertOpen =
        grid[r - 1][c] === 0 &&
        grid[r + 1][c] === 0 &&
        grid[r][c - 1] === 1 &&
        grid[r][c + 1] === 1;
      if ((horizOpen || vertOpen) && rng() < 0.34) {
        grid[r][c] = 0;
      }
    }
  }

  // BFS from startCell
  const dist: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => -1)
  );
  const queue: Array<{ r: number; c: number }> = [startCell];
  dist[startCell.r][startCell.c] = 0;
  const allWalkable: Array<{ r: number; c: number; d: number }> = [];

  let head = 0;
  const stepDirs = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  while (head < queue.length) {
    const cur = queue[head++];
    const dCur = dist[cur.r][cur.c];
    allWalkable.push({ r: cur.r, c: cur.c, d: dCur });

    for (const sd of stepDirs) {
      const nr = cur.r + sd.dr;
      const nc = cur.c + sd.dc;
      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        grid[nr][nc] === 0 &&
        dist[nr][nc] === -1
      ) {
        dist[nr][nc] = dCur + 1;
        queue.push({ r: nr, c: nc });
      }
    }
  }

  allWalkable.sort((a, b) => b.d - a.d);
  const exitCell = allWalkable[0];
  const exitWorld = cellToWorld(exitCell.r, exitCell.c, rows, cols);

  let exitYaw = 0;
  if (grid[exitCell.r - 1]?.[exitCell.c] === 0) exitYaw = Math.PI;
  else if (grid[exitCell.r + 1]?.[exitCell.c] === 0) exitYaw = 0;
  else if (grid[exitCell.r]?.[exitCell.c - 1] === 0) exitYaw = -Math.PI / 2;
  else if (grid[exitCell.r]?.[exitCell.c + 1] === 0) exitYaw = Math.PI / 2;

  const maxDist = exitCell.d;
  const midCandidates = allWalkable.filter(
    (cell) =>
      cell.d >= Math.max(2, Math.floor(maxDist * 0.35)) &&
      cell.d <= Math.ceil(maxDist * 0.65) &&
      !(cell.r === exitCell.r && cell.c === exitCell.c)
  );
  const musicCell =
    midCandidates[Math.floor(rng() * midCandidates.length)] ??
    allWalkable[Math.floor(allWalkable.length / 2)];
  const musicWorld = cellToWorld(musicCell.r, musicCell.c, rows, cols);

  const occupied = new Set<string>([
    `${startCell.r},${startCell.c}`,
    `${exitCell.r},${exitCell.c}`,
    `${musicCell.r},${musicCell.c}`,
  ]);

  const clueBoards: ClueBoardSpot[] = [];
  const safeClueCount = Math.max(2, Math.min(3, clueCount));
  for (let i = 0; i < safeClueCount; i++) {
    const targetMin = Math.max(
      1,
      Math.floor(((i + 1) / (safeClueCount + 1)) * maxDist * 0.75)
    );
    const candidates = allWalkable.filter(
      (cell) =>
        !occupied.has(`${cell.r},${cell.c}`) &&
        cell.d >= targetMin &&
        cell.d < maxDist
    );
    const chosen =
      candidates.length > 0
        ? candidates[Math.floor(rng() * candidates.length)]
        : allWalkable.find((c) => !occupied.has(`${c.r},${c.c}`)) ?? startCell;

    occupied.add(`${chosen.r},${chosen.c}`);
    const wPos = cellToWorld(chosen.r, chosen.c, rows, cols);

    let yaw = 0;
    if (grid[chosen.r + 1]?.[chosen.c] === 0) yaw = 0;
    else if (grid[chosen.r - 1]?.[chosen.c] === 0) yaw = Math.PI;
    else if (grid[chosen.r]?.[chosen.c + 1] === 0) yaw = Math.PI / 2;
    else yaw = -Math.PI / 2;

    let offsetX = 0;
    let offsetZ = 0;
    if (grid[chosen.r - 1]?.[chosen.c] === 1) {
      offsetZ = -CELL_SIZE * 0.28;
      yaw = 0;
    } else if (grid[chosen.r + 1]?.[chosen.c] === 1) {
      offsetZ = CELL_SIZE * 0.28;
      yaw = Math.PI;
    } else if (grid[chosen.r]?.[chosen.c - 1] === 1) {
      offsetX = -CELL_SIZE * 0.28;
      yaw = Math.PI / 2;
    } else if (grid[chosen.r]?.[chosen.c + 1] === 1) {
      offsetX = CELL_SIZE * 0.28;
      yaw = -Math.PI / 2;
    }

    clueBoards.push({
      id: `clue-${i}`,
      clueIndex: i,
      label: `ক্লু বোর্ড ${i + 1}`,
      worldX: wPos.x + offsetX,
      worldZ: wPos.z + offsetZ,
      facingYaw: yaw,
    });
  }

  // Classify walls into scenic open-air architectural & natural barriers
  const halfWidth = (cols * CELL_SIZE) / 2;
  const halfDepth = (rows * CELL_SIZE) / 2;
  const wallKindGrid: (WallCellKind | null)[][] = Array.from(
    { length: rows },
    () => Array.from({ length: cols }, () => null)
  );
  const walls: WallBlock[] = [];
  const decors: DecorSpot[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1) continue;
      const wp = cellToWorld(r, c, rows, cols);
      const isPerimeter = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      const isCorner =
        (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1);

      let kind: WallCellKind;
      const roll = rng();
      if (isCorner) {
        kind = 'tall-ruin';
      } else if (isPerimeter) {
        // Perimeter stays mostly low parapets & hedges so natural views surround the player!
        kind = roll < 0.45 ? 'low-parapet' : roll < 0.78 ? 'hedge' : 'boulder';
      } else {
        if (roll < 0.26) kind = 'tall-ruin';
        else if (roll < 0.62) kind = 'low-parapet';
        else if (roll < 0.84) kind = 'hedge';
        else kind = 'boulder';
      }

      const height =
        kind === 'tall-ruin'
          ? TALL_WALL_HEIGHT
          : kind === 'hedge'
          ? 1.45
          : kind === 'boulder'
          ? 1.38
          : LOW_WALL_HEIGHT;

      wallKindGrid[r][c] = kind;
      walls.push({ r, c, x: wp.x, z: wp.z, kind, height });

      if (kind === 'low-parapet' && rng() < 0.35) {
        decors.push({
          x: wp.x,
          z: wp.z,
          y: height + 0.14,
          kind: rng() < 0.6 ? 'lantern' : 'planter',
          scale: 0.9,
        });
      } else if (kind === 'tall-ruin' && rng() < 0.3) {
        decors.push({
          x: wp.x,
          z: wp.z,
          y: height + 0.16,
          kind: 'pillar',
          scale: 0.95,
        });
      }
    }
  }

  // Natural outer world: lush surrounding trees & rolling distant mountains
  const outerTrees: NatureTreeSpot[] = [];
  const minTreeDist = Math.max(halfWidth, halfDepth) + 4.5;
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2 + rng() * 0.12;
    const rad = minTreeDist + 2 + rng() * 26;
    outerTrees.push({
      x: Math.cos(angle) * rad,
      z: Math.sin(angle) * rad,
      scale: 0.85 + rng() * 0.75,
      tintIdx: Math.floor(rng() * 3),
    });
  }

  const distantHills: HillMoundSpot[] = [];
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + rng() * 0.15;
    const rad = Math.max(halfWidth, halfDepth) + 34 + rng() * 22;
    distantHills.push({
      x: Math.cos(angle) * rad,
      z: Math.sin(angle) * rad,
      rx: 12 + rng() * 14,
      ry: 6 + rng() * 9,
      rz: 12 + rng() * 14,
    });
  }

  const startWorld = cellToWorld(startCell.r, startCell.c, rows, cols);
  let startYaw = 0;
  if (grid[startCell.r + 1]?.[startCell.c] === 0) startYaw = 0;
  else if (grid[startCell.r]?.[startCell.c + 1] === 0) startYaw = Math.PI / 2;

  return {
    rows,
    cols,
    grid,
    wallKindGrid,
    walls,
    theme,
    startPos: [startWorld.x, 0, startWorld.z],
    startYaw,
    clueBoards,
    musicStation: {
      worldX: musicWorld.x,
      worldZ: musicWorld.z,
      radius: 2.5,
    },
    exitPortal: {
      worldX: exitWorld.x,
      worldZ: exitWorld.z,
      facingYaw: exitYaw,
    },
    decors,
    outerTrees,
    distantHills,
    halfWidth,
    halfDepth,
  };
}

export function resolveCircleMazeCollision(
  x: number,
  z: number,
  radius: number,
  maze: MazeLayout
): { x: number; z: number } {
  let nx = x;
  let nz = z;

  const minBoundX = -maze.halfWidth + radius + 0.1;
  const maxBoundX = maze.halfWidth - radius - 0.1;
  const minBoundZ = -maze.halfDepth + radius + 0.1;
  const maxBoundZ = maze.halfDepth - radius - 0.1;
  nx = Math.max(minBoundX, Math.min(maxBoundX, nx));
  nz = Math.max(minBoundZ, Math.min(maxBoundZ, nz));

  const centerCol = Math.floor((nx + maze.halfWidth) / CELL_SIZE);
  const centerRow = Math.floor((nz + maze.halfDepth) / CELL_SIZE);

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = centerRow + dr;
      const c = centerCol + dc;
      if (r < 0 || r >= maze.rows || c < 0 || c >= maze.cols) continue;
      if (maze.grid[r][c] !== 1) continue;

      const cellMinX = c * CELL_SIZE - maze.halfWidth;
      const cellMaxX = cellMinX + CELL_SIZE;
      const cellMinZ = r * CELL_SIZE - maze.halfDepth;
      const cellMaxZ = cellMinZ + CELL_SIZE;

      const closestX = Math.max(cellMinX, Math.min(nx, cellMaxX));
      const closestZ = Math.max(cellMinZ, Math.min(nz, cellMaxZ));

      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          nx += (dx / dist) * push;
          nz += (dz / dist) * push;
        } else {
          const leftPen = Math.abs(nx - cellMinX);
          const rightPen = Math.abs(cellMaxX - nx);
          const topPen = Math.abs(nz - cellMinZ);
          const bottomPen = Math.abs(cellMaxZ - nz);
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) nx = cellMinX - radius;
          else if (minPen === rightPen) nx = cellMaxX + radius;
          else if (minPen === topPen) nz = cellMinZ - radius;
          else nz = cellMaxZ + radius;
        }
      }
    }
  }

  return { x: nx, z: nz };
}

function isPointInsideTallObstacle(
  x: number,
  y: number,
  z: number,
  maze: MazeLayout
): boolean {
  if (y < 0) return false;
  const col = Math.floor((x + maze.halfWidth) / CELL_SIZE);
  const row = Math.floor((z + maze.halfDepth) / CELL_SIZE);
  if (row < 0 || row >= maze.rows || col < 0 || col >= maze.cols) return false;
  const kind = maze.wallKindGrid[row]?.[col];
  if (!kind) return false;
  const obstacleH =
    kind === 'tall-ruin'
      ? TALL_WALL_HEIGHT + 0.15
      : kind === 'hedge'
      ? 1.5
      : 1.35;
  return y <= obstacleH;
}

export function clipCameraToMaze(
  targetX: number,
  targetY: number,
  targetZ: number,
  camX: number,
  camY: number,
  camZ: number,
  maze: MazeLayout
): { x: number; y: number; z: number } {
  const steps = 18;
  const dx = camX - targetX;
  const dy = camY - targetY;
  const dz = camZ - targetZ;

  let safeT = 1.0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = targetX + dx * t;
    const py = targetY + dy * t;
    const pz = targetZ + dz * t;
    if (isPointInsideTallObstacle(px, py, pz, maze)) {
      safeT = Math.max(0.25, (i - 1.2) / steps);
      break;
    }
  }

  return {
    x: targetX + dx * safeT,
    y: Math.max(0.55, targetY + dy * safeT),
    z: targetZ + dz * safeT,
  };
}

export type BoardMutator = "none" | "vortex" | "conveyor" | "cross" | "donut";

export interface ConveyorCell {
  r: number;
  c: number;
  dir: Direction;
}

export type Cell = {
  value: number;
  id: string;
  isNew: boolean;
  isMerged: boolean;
  isObstacle?: boolean;
  isArenaWall?: boolean;
  isFrozen?: boolean;
  isMagnet?: boolean;
  isDoubleScore?: boolean;
  bombTimer?: number;
  isWildcard?: boolean;
  isMystery?: boolean;
};

export type Grid = (Cell | null)[][];

export type Direction = "up" | "down" | "left" | "right";

export interface PortalPair {
  id: string;
  a: { r: number; c: number };
  b: { r: number; c: number };
}

export interface MergeTrail {
  id: string;
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  value: number;
  isWildcard?: boolean;
}

export interface MoveResult {
  grid: Grid;
  score: number;
  moved: boolean;
  mergedCount: number;
  doubleMerged: boolean;
  bombsDefused: number;
  bombsExploded: number;
  wildcardsMerged: number;
  portalsWarped: number;
  mysteryCratesOpened: number;
  mergeTrails: MergeTrail[];
  mergedCoords: { r: number; c: number; value: number }[];
}

let idCounter = 0;
export const makeId = () => `tile-${++idCounter}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

export function createEmptyGrid(size: number = 4): Grid {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

export function addRandomTile(
  grid: Grid,
  rng: () => number = Math.random,
  fourChance: number = 0.1,
  eightChance: number = 0
): Grid {
  const size = grid.length;
  const empty: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;

  const [r, c] = empty[Math.floor(rng() * empty.length)];
  const roll = rng();
  const value = roll < eightChance ? 8 : roll < eightChance + fourChance ? 4 : 2;
  const newGrid = grid.map((row) => [...row]) as Grid;
  newGrid[r][c] = { value, id: makeId(), isNew: true, isMerged: false };
  return newGrid;
}

export function addSpecialTile(
  grid: Grid,
  type: "frozen" | "magnet" | "double" | "bomb" | "wildcard" | "mystery",
  rng: () => number = Math.random,
  bombFuse: number = 6
): Grid {
  const size = grid.length;
  const empty: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;

  const [r, c] = empty[Math.floor(rng() * empty.length)];
  const value = type === "wildcard" || type === "mystery" ? 2 : rng() < 0.85 ? 2 : 4;
  const newGrid = grid.map((row) => [...row]) as Grid;
  newGrid[r][c] = {
    value,
    id: makeId(),
    isNew: true,
    isMerged: false,
    isFrozen: type === "frozen",
    isMagnet: type === "magnet",
    isDoubleScore: type === "double",
    bombTimer: type === "bomb" ? bombFuse : undefined,
    isWildcard: type === "wildcard",
    isMystery: type === "mystery",
  };
  return newGrid;
}

export function generatePortals(size: number, pairCount: number, grid?: Grid, rng: () => number = Math.random): PortalPair[] {
  if (pairCount <= 0 || size < 3) return [];
  const candidates: { r: number; c: number }[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid || !grid[r][c]?.isObstacle) {
        candidates.push({ r, c });
      }
    }
  }
  // Shuffle candidates
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const pairs: PortalPair[] = [];
  for (let i = 0; i < pairCount && candidates.length >= 2; i++) {
    const a = candidates.pop()!;
    const b = candidates.pop()!;
    pairs.push({ id: `portal-${i}`, a, b });
  }
  return pairs;
}

export function clearAnimations(grid: Grid): Grid {
  return grid.map((row) =>
    row.map((cell) =>
      cell ? { ...cell, isNew: false, isMerged: false } : null
    )
  ) as Grid;
}

function findPortalExit(
  r: number,
  c: number,
  portals: PortalPair[]
): { r: number; c: number } | null {
  for (const p of portals) {
    if (p.a.r === r && p.a.c === c) return p.b;
    if (p.b.r === r && p.b.c === c) return p.a;
  }
  return null;
}

export function move(
  grid: Grid,
  direction: Direction,
  portals: PortalPair[] = []
): MoveResult {
  const n = grid.length;
  const workGrid: Grid = grid.map((row) =>
    row.map((c) => (c ? { ...c, isMerged: false, isNew: false } : null))
  );

  let totalScore = 0;
  let totalMergedCount = 0;
  let doubleMerged = false;
  let bombsDefused = 0;
  let bombsExploded = 0;
  let wildcardsMerged = 0;
  let portalsWarped = 0;
  let mysteryCratesOpened = 0;
  const mergeTrails: MergeTrail[] = [];
  const mergedCoords: { r: number; c: number; value: number }[] = [];

  const getFlatSig = (g: Grid) =>
    g
      .flat()
      .map((c) => {
        if (!c) return "null";
        return `${c.value}-${c.isObstacle ? "obs" : "val"}-${c.isFrozen ? "fr" : "th"}-${c.isMagnet ? "mag" : "no"}-${c.bombTimer ?? "nb"}-${c.isWildcard ? "wc" : "nw"}-${c.isMystery ? "my" : "nm"}`;
      })
      .join(",");

  const originalFlat = getFlatSig(workGrid);

  // Direction vectors: step is the movement direction
  const dr = direction === "up" ? -1 : direction === "down" ? 1 : 0;
  const dc = direction === "left" ? -1 : direction === "right" ? 1 : 0;

  // Traversal order: process tiles closest to the destination edge first
  const rOrder = direction === "down"
    ? Array.from({ length: n }, (_, i) => n - 1 - i)
    : Array.from({ length: n }, (_, i) => i);
  const cOrder = direction === "right"
    ? Array.from({ length: n }, (_, i) => n - 1 - i)
    : Array.from({ length: n }, (_, i) => i);

  for (const r of rOrder) {
    for (const c of cOrder) {
      const current = workGrid[r][c];
      if (!current || current.isObstacle || current.isFrozen) continue;

      let currR = r;
      let currC = c;
      let hasWarped = false;
      let merged = false;

      // Step forward cell by cell along (dr, dc)
      while (true) {
        const nextR = currR + dr;
        const nextC = currC + dc;
        if (nextR < 0 || nextR >= n || nextC < 0 || nextC >= n) break;

        const target = workGrid[nextR][nextC];
        if (!target) {
          // Empty cell — check if it's a portal entrance
          if (!hasWarped && portals.length > 0) {
            const exit = findPortalExit(nextR, nextC, portals);
            if (exit) {
              const exitCell = workGrid[exit.r][exit.c];
              if (!exitCell) {
                // Warp into empty exit and continue sliding from exit!
                currR = exit.r;
                currC = exit.c;
                hasWarped = true;
                portalsWarped++;
                continue;
              } else if (
                canMerge(current, exitCell)
              ) {
                // Warp directly into a merge at exit!
                portalsWarped++;
                performMerge(r, c, exit.r, exit.c, current, exitCell);
                merged = true;
                break;
              }
            }
          }
          currR = nextR;
          currC = nextC;
        } else {
          // Occupied cell — test merge
          if (canMerge(current, target)) {
            performMerge(r, c, nextR, nextC, current, target);
            merged = true;
          }
          break;
        }
      }

      if (!merged && (currR !== r || currC !== c)) {
        workGrid[currR][currC] = current;
        workGrid[r][c] = null;
      }
    }
  }

  function canMerge(a: Cell, b: Cell): boolean {
    if (b.isObstacle || b.isMerged) return false;
    if (a.isWildcard || b.isWildcard || a.isMystery || b.isMystery) {
      // Wildcards & Mystery Crates can merge with any non-obstacle tile
      return true;
    }
    return a.value === b.value;
  }

  function performMerge(
    fromR: number,
    fromC: number,
    toR: number,
    toC: number,
    incoming: Cell,
    target: Cell
  ) {
    let mergedValue: number;
    if (incoming.isMystery || target.isMystery) {
      mysteryCratesOpened++;
      mergedValue = incoming.isMystery && target.isMystery
        ? 4
        : incoming.isMystery
          ? target.value * 2
          : incoming.value * 2;
    } else if (incoming.isWildcard && target.isWildcard) {
      mergedValue = Math.max(incoming.value, target.value) * 2;
    } else if (incoming.isWildcard) {
      mergedValue = target.value * 2;
    } else if (target.isWildcard) {
      mergedValue = incoming.value * 2;
    } else {
      mergedValue = incoming.value * 2;
    }

    const hadBomb = incoming.bombTimer !== undefined || target.bombTimer !== undefined;
    if (hadBomb) {
      bombsDefused++;
      totalScore += 50; // Defuse bonus
    }
    if (incoming.isWildcard || target.isWildcard) {
      wildcardsMerged++;
    }

    totalScore += mergedValue;
    totalMergedCount++;

    const isDouble = Boolean(target.isDoubleScore || incoming.isDoubleScore);
    if (isDouble) doubleMerged = true;

    mergeTrails.push({
      id: incoming.id,
      fromR,
      fromC,
      toR,
      toC,
      value: incoming.value,
      isWildcard: incoming.isWildcard,
    });
    mergedCoords.push({ r: toR, c: toC, value: mergedValue });

    workGrid[toR][toC] = {
      value: mergedValue,
      id: target.id, // Preserve target ID so destination doesn't remount
      isNew: false,
      isMerged: true,
      isFrozen: false, // Thaws on merge
      isMagnet: target.isMagnet || incoming.isMagnet,
      isDoubleScore: isDouble,
      bombTimer: undefined, // Defused!
      isWildcard: false, // Wildcard consumed on merge
      isMystery: false, // Crate opened!
    };
    workGrid[fromR][fromC] = null;
  }

  const newFlat = getFlatSig(workGrid);
  const moved = originalFlat !== newFlat;

  // Tick down bombs only if the board actually changed
  if (moved) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cell = workGrid[r][c];
        if (cell && cell.bombTimer !== undefined && !cell.isMerged) {
          const nextTimer = cell.bombTimer - 1;
          if (nextTimer <= 0) {
            bombsExploded++;
            workGrid[r][c] = {
              value: 0,
              id: cell.id,
              isNew: false,
              isMerged: true,
              isObstacle: true,
              bombTimer: undefined,
            };
          } else {
            workGrid[r][c] = { ...cell, bombTimer: nextTimer };
          }
        }
      }
    }
  }

  return {
    grid: workGrid,
    score: totalScore,
    moved,
    mergedCount: totalMergedCount,
    doubleMerged,
    bombsDefused,
    bombsExploded,
    wildcardsMerged,
    portalsWarped,
    mysteryCratesOpened,
    mergeTrails,
    mergedCoords,
  };
}

export function rotateGridClockwise(grid: Grid): Grid {
  const n = grid.length;
  const rotated = createEmptyGrid(n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      rotated[c][n - 1 - r] = grid[r][c];
    }
  }
  return rotated;
}

export function generateConveyors(size: number): ConveyorCell[] {
  const mid = Math.floor(size / 2);
  const dirs: Direction[] = ["right", "down", "left", "up"];
  const cells: ConveyorCell[] = [];
  if (size >= 3) {
    cells.push({ r: 0, c: Math.min(size - 2, 1), dir: dirs[0] });
    cells.push({ r: size - 1, c: Math.max(1, size - 2), dir: dirs[2] });
    if (size >= 4) {
      cells.push({ r: mid, c: 0, dir: dirs[1] });
    }
  }
  return cells;
}

export function applyConveyors(grid: Grid, conveyors: ConveyorCell[]): Grid {
  if (conveyors.length === 0) return grid;
  const n = grid.length;
  const next = grid.map((row) => [...row]) as Grid;
  for (const conv of conveyors) {
    const cell = next[conv.r]?.[conv.c];
    if (!cell || cell.isObstacle || cell.isFrozen) continue;
    const dr = conv.dir === "up" ? -1 : conv.dir === "down" ? 1 : 0;
    const dc = conv.dir === "left" ? -1 : conv.dir === "right" ? 1 : 0;
    const nr = conv.r + dr;
    const nc = conv.c + dc;
    if (nr >= 0 && nr < n && nc >= 0 && nc < n && !next[nr][nc]) {
      next[nr][nc] = cell;
      next[conv.r][conv.c] = null;
    }
  }
  return next;
}

export function initArenaGrid(
  size: number,
  obstacleCount: number,
  mutator: BoardMutator,
  fourChance: number = 0.1,
  eightChance: number = 0
): Grid {
  let grid = createEmptyGrid(size);

  if (mutator === "cross" && size >= 4) {
    const corners = [
      [0, 0],
      [0, size - 1],
      [size - 1, 0],
      [size - 1, size - 1],
    ];
    for (const [r, c] of corners) {
      grid[r][c] = {
        value: 0,
        id: `arena-wall-${r}-${c}`,
        isNew: false,
        isMerged: false,
        isObstacle: true,
        isArenaWall: true,
      };
    }
  } else if (mutator === "donut" && size >= 3) {
    const mid = Math.floor(size / 2);
    grid[mid][mid] = {
      value: 0,
      id: `arena-wall-${mid}-${mid}`,
      isNew: false,
      isMerged: false,
      isObstacle: true,
      isArenaWall: true,
    };
  }

  let addedObstacles = 0;
  let guard = 0;
  while (addedObstacles < obstacleCount && guard < 100) {
    guard++;
    const r = Math.floor(Math.random() * size);
    const c = Math.floor(Math.random() * size);
    if (!grid[r][c]) {
      grid[r][c] = {
        value: 0,
        id: `obstacle-${addedObstacles}-${Date.now()}`,
        isNew: false,
        isMerged: false,
        isObstacle: true,
      };
      addedObstacles++;
    }
  }

  grid = addRandomTile(grid, Math.random, fourChance, eightChance);
  grid = addRandomTile(grid, Math.random, fourChance, eightChance);
  return grid;
}

export function applyMagnetPull(grid: Grid): { grid: Grid; pulled: boolean } {
  const size = grid.length;
  const newGrid = grid.map((row) => (row ? [...row] : [])) as Grid;
  let pulled = false;

  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = newGrid[r][c];
      if (cell && cell.isMagnet) {
        const val = cell.value;
        for (const [dr, dc] of directions) {
          let currR = r + dr;
          let currC = c + dc;

          while (currR >= 0 && currR < size && currC >= 0 && currC < size) {
            const target = newGrid[currR][currC];
            if (target) {
              if (target.value === val && !target.isMagnet && !target.isObstacle && !target.isFrozen) {
                const stepR = currR - dr;
                const stepC = currC - dc;
                if (stepR === r && stepC === c) {
                  break;
                }
                if (!newGrid[stepR][stepC]) {
                  newGrid[stepR][stepC] = { ...target, isNew: false, isMerged: false };
                  newGrid[currR][currC] = null;
                  pulled = true;
                }
              }
              break;
            }
            currR += dr;
            currC += dc;
          }
          if (pulled) break;
        }
      }
      if (pulled) break;
    }
  }

  return { grid: newGrid, pulled };
}

export function checkWin(grid: Grid, target: number): boolean {
  return grid.flat().some((c) => c && !c.isObstacle && c.value >= target);
}

export function checkGameOver(grid: Grid): boolean {
  const n = grid.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = grid[r][c];
      if (!cell) return false;
      if (cell.isObstacle || cell.isFrozen) continue;

      if (c + 1 < n) {
        const right = grid[r][c + 1];
        if (right && !right.isObstacle && (cell.value === right.value || cell.isWildcard || right.isWildcard || cell.isMystery || right.isMystery)) {
          return false;
        }
      }
      if (r + 1 < n) {
        const down = grid[r + 1][c];
        if (down && !down.isObstacle && (cell.value === down.value || cell.isWildcard || down.isWildcard || cell.isMystery || down.isMystery)) {
          return false;
        }
      }
    }
  }
  return true;
}

export function getHighestTile(grid: Grid): number {
  return Math.max(0, ...grid.flat().map((c) => (c && !c.isObstacle ? c.value : 0)));
}

export function initGame(size: number = 4, obstacleCount: number = 0): Grid {
  let grid = createEmptyGrid(size);

  let addedObstacles = 0;
  while (addedObstacles < obstacleCount) {
    const r = Math.floor(Math.random() * size);
    const c = Math.floor(Math.random() * size);
    if (!grid[r][c]) {
      grid[r][c] = {
        value: 0,
        id: `obstacle-${addedObstacles}-${Date.now()}`,
        isNew: false,
        isMerged: false,
        isObstacle: true,
      };
      addedObstacles++;
    }
  }

  grid = addRandomTile(grid);
  grid = addRandomTile(grid);
  return grid;
}

export function initGameLevel(
  size: number,
  obstacleCount: number,
  frozenCount: number = 0,
  magnetCount: number = 0,
  doubleCount: number = 0,
  bombCount: number = 0,
  wildcardCount: number = 0,
  bombFuse: number = 6
): Grid {
  let grid = createEmptyGrid(size);

  let addedObstacles = 0;
  while (addedObstacles < obstacleCount) {
    const r = Math.floor(Math.random() * size);
    const c = Math.floor(Math.random() * size);
    if (!grid[r][c]) {
      grid[r][c] = {
        value: 0,
        id: `obstacle-${addedObstacles}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        isNew: false,
        isMerged: false,
        isObstacle: true,
      };
      addedObstacles++;
    }
  }

  grid = addRandomTile(grid);
  grid = addRandomTile(grid);

  for (let i = 0; i < frozenCount; i++) grid = addSpecialTile(grid, "frozen");
  for (let i = 0; i < magnetCount; i++) grid = addSpecialTile(grid, "magnet");
  for (let i = 0; i < doubleCount; i++) grid = addSpecialTile(grid, "double");
  for (let i = 0; i < bombCount; i++) grid = addSpecialTile(grid, "bomb", Math.random, bombFuse);
  for (let i = 0; i < wildcardCount; i++) grid = addSpecialTile(grid, "wildcard");

  return grid;
}

export function addSeededTile(grid: Grid, rng: () => number): Grid {
  return addRandomTile(grid, rng);
}

export function initGameSeeded(rng: () => number, size: number = 4, obstacleCount: number = 0): Grid {
  let grid = createEmptyGrid(size);

  let addedObstacles = 0;
  while (addedObstacles < obstacleCount) {
    const r = Math.floor(rng() * size);
    const c = Math.floor(rng() * size);
    if (!grid[r][c]) {
      grid[r][c] = {
        value: 0,
        id: `obstacle-${addedObstacles}-${Date.now()}`,
        isNew: false,
        isMerged: false,
        isObstacle: true,
      };
      addedObstacles++;
    }
  }

  grid = addSeededTile(grid, rng);
  grid = addSeededTile(grid, rng);
  return grid;
}

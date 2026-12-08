import {
  Direction,
  Grid,
  PortalPair,
  move,
  getHighestTile,
  checkGameOver,
} from "./logic";

export interface HintResult {
  bestDirection: Direction;
  reason: string;
  scoreGain: number;
  confidence: number;
  alternatives: { dir: Direction; score: number; mergeGain: number }[];
}

const DIRS: Direction[] = ["up", "left", "down", "right"];

function evaluateGrid(grid: Grid): number {
  const n = grid.length;
  let emptyCount = 0;
  let monoScore = 0;
  let cornerBonus = 0;
  let bombPenalty = 0;
  let mergePotential = 0;

  let maxVal = 0;
  let maxPos = { r: 0, c: 0 };

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = grid[r][c];
      if (!cell) {
        emptyCount++;
        continue;
      }
      if (cell.isObstacle) continue;

      const v = cell.value;
      const logV = v > 0 ? Math.log2(v) : 0;

      // Corner weight gradient (top-left preference + general edge preference)
      const edgeWeight = (n - 1 - r) + (n - 1 - c);
      monoScore += logV * edgeWeight * 1.4;

      if (v > maxVal) {
        maxVal = v;
        maxPos = { r, c };
      }

      if (cell.bombTimer !== undefined) {
        bombPenalty += (7 - cell.bombTimer) * 45;
      }

      // Smoothness / immediate merge potential
      if (c + 1 < n) {
        const right = grid[r][c + 1];
        if (right && !right.isObstacle) {
          if (right.value === v || cell.isWildcard || right.isWildcard) {
            mergePotential += logV * 3;
          } else {
            monoScore -= Math.abs(logV - Math.log2(Math.max(2, right.value))) * 0.8;
          }
        }
      }
      if (r + 1 < n) {
        const down = grid[r + 1][c];
        if (down && !down.isObstacle) {
          if (down.value === v || cell.isWildcard || down.isWildcard) {
            mergePotential += logV * 3;
          } else {
            monoScore -= Math.abs(logV - Math.log2(Math.max(2, down.value))) * 0.8;
          }
        }
      }
    }
  }

  // Reward keeping highest tile in any corner
  const isCorner =
    (maxPos.r === 0 || maxPos.r === n - 1) &&
    (maxPos.c === 0 || maxPos.c === n - 1);
  if (isCorner && maxVal > 0) {
    cornerBonus += Math.log2(maxVal) * 18;
  }

  if (checkGameOver(grid)) {
    return -100000;
  }

  return emptyCount * 28 + monoScore + cornerBonus + mergePotential - bombPenalty;
}

function expectimax(
  grid: Grid,
  depth: number,
  isPlayerTurn: boolean,
  portals: PortalPair[]
): number {
  if (depth <= 0) {
    return evaluateGrid(grid);
  }

  if (isPlayerTurn) {
    let best = -Infinity;
    let anyMoved = false;
    for (const dir of DIRS) {
      const res = move(grid, dir, portals);
      if (!res.moved) continue;
      anyMoved = true;
      const val =
        res.score * 0.6 +
        res.bombsDefused * 180 +
        expectimax(res.grid, depth - 1, false, portals);
      if (val > best) best = val;
    }
    return anyMoved ? best : -100000;
  } else {
    // Sample up to 4 empty cells for fast branching
    const n = grid.length;
    const empties: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!grid[r][c]) empties.push([r, c]);
      }
    }
    if (empties.length === 0) return evaluateGrid(grid);

    const step = Math.max(1, Math.floor(empties.length / 4));
    let total = 0;
    let count = 0;
    for (let i = 0; i < empties.length && count < 4; i += step) {
      const [r, c] = empties[i];
      const g2 = grid.map((row) => [...row]) as Grid;
      g2[r][c] = { value: 2, id: `sim-${r}-${c}`, isNew: false, isMerged: false };
      total += 0.9 * expectimax(g2, depth - 1, true, portals);
      count++;
    }
    return total / Math.max(1, count);
  }
}

export function computeBestHint(grid: Grid, portals: PortalPair[] = []): HintResult | null {
  const n = grid.length;
  const searchDepth = n <= 4 ? 3 : 2; // Depth 3 on 3x3/4x4, depth 2 on 5x5/6x6

  const alternatives: { dir: Direction; score: number; mergeGain: number; bombsDefused: number; mergedCount: number; emptyAfter: number; keepsCorner: boolean }[] = [];

  const highestBefore = getHighestTile(grid);

  for (const dir of DIRS) {
    const res = move(grid, dir, portals);
    if (!res.moved) continue;

    const evalScore =
      res.score * 0.75 +
      res.bombsDefused * 220 +
      res.portalsWarped * 25 +
      expectimax(res.grid, searchDepth - 1, false, portals);

    let emptyAfter = 0;
    let keepsCorner = false;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cell = res.grid[r][c];
        if (!cell) emptyAfter++;
        else if (
          cell.value >= highestBefore &&
          (r === 0 || r === n - 1) &&
          (c === 0 || c === n - 1)
        ) {
          keepsCorner = true;
        }
      }
    }

    alternatives.push({
      dir,
      score: evalScore,
      mergeGain: res.score,
      bombsDefused: res.bombsDefused,
      mergedCount: res.mergedCount,
      emptyAfter,
      keepsCorner,
    });
  }

  if (alternatives.length === 0) return null;

  alternatives.sort((a, b) => b.score - a.score);
  const top = alternatives[0];

  const arrowMap: Record<Direction, string> = {
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
  };

  const parts: string[] = [];
  if (top.bombsDefused > 0) {
    parts.push(`defuses ${top.bombsDefused} bomb${top.bombsDefused > 1 ? "s" : ""}`);
  }
  if (top.mergedCount > 1) {
    parts.push(`${top.mergedCount}x cascade (+${top.mergeGain})`);
  } else if (top.mergeGain > 0) {
    parts.push(`+${top.mergeGain} merge`);
  }
  if (top.keepsCorner && highestBefore >= 16) {
    parts.push(`anchors ${highestBefore} in corner`);
  } else {
    parts.push(`leaves ${top.emptyAfter} open spaces`);
  }

  const spread =
    alternatives.length > 1
      ? Math.min(99, Math.max(55, Math.round(70 + (top.score - alternatives[1].score) / 10)))
      : 99;

  return {
    bestDirection: top.dir,
    reason: `Swipe ${arrowMap[top.dir]}: ${parts.join(", ")}`,
    scoreGain: top.mergeGain,
    confidence: spread,
    alternatives: alternatives.map(({ dir, score, mergeGain }) => ({
      dir,
      score: Math.round(score),
      mergeGain,
    })),
  };
}

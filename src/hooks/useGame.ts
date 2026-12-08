import { useState, useCallback, useEffect, useRef } from "react";
import {
  Grid,
  Direction,
  PortalPair,
  MergeTrail,
  BoardMutator,
  ConveyorCell,
  initGame,
  initGameLevel,
  initGameSeeded,
  initArenaGrid,
  addRandomTile,
  addSeededTile,
  addSpecialTile,
  generatePortals,
  generateConveyors,
  applyConveyors,
  rotateGridClockwise,
  clearAnimations,
  move,
  checkWin,
  checkGameOver,
  getHighestTile,
  applyMagnetPull,
} from "../game/logic";
import { LevelConfig } from "../game/levels";
import { CompanionId } from "../game/companions";
import { SkillModifiers, DEFAULT_SKILLS, getSkillModifiers } from "../game/skillTree";
import { CustomPuzzleConfig, makeRng, makeStepRng } from "../utils/seededRandom";

export type { Grid };

export type GameStatus = "playing" | "won" | "over" | "won-continue";

export type ScorePopup = {
  id: string;
  value: number;
  text?: string;
  x: number;
  y: number;
  color?: string;
};

export type MergeBurstEvent = {
  id: number;
  coords: { r: number; c: number; value: number }[];
};

export type MoveSnapshot = {
  moveNumber: number;
  direction: Direction;
  grid: Grid;
  score: number;
  gained: number;
  hadMerge: boolean;
  emptyCount: number;
};

export type BossRuntimeState = {
  name: string;
  title: string;
  emoji: string;
  hp: number;
  maxHp: number;
  movesUntilAttack: number;
  attackInterval: number;
  ability: "freeze" | "obstacle" | "bomb";
  telegraphedCells: { r: number; c: number }[];
  weakPointCell: { r: number; c: number } | null;
  dialogue: string | null;
  lastDamage: number;
  lastWasCrit: boolean;
};

export type SoundCallbacks = {
  slide: () => void;
  merge: (value: number, columns?: number[], streak?: number) => void;
  win: () => void;
  over: () => void;
  portal?: () => void;
  bossHit?: () => void;
};

export type GameEventCallbacks = {
  onAchievement?: (id: string, value?: number, mode?: "increment" | "set") => void;
  onMoveStat?: (dir: Direction, mergesInMove: number) => void;
};

const WIN_TARGET = 2024;
const STORAGE_KEY = "puzzle2024-best";
const COINS_KEY = "puzzle2024-coins";
const POWERUPS_KEY = "puzzle2024-powerups";

function getBest(): number {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}
function saveBest(score: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(score));
  } catch {}
}
function getStoredCoins(): number {
  try {
    const raw = localStorage.getItem(COINS_KEY);
    if (raw === null) return 200;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 200;
  } catch {
    return 200;
  }
}

export interface StoredPowerups {
  hammer: number;
  swapper: number;
  thaw: number;
}
function getStoredPowerups(): StoredPowerups {
  try {
    const raw = localStorage.getItem(POWERUPS_KEY);
    return raw ? JSON.parse(raw) : { hammer: 2, swapper: 2, thaw: 1 };
  } catch {
    return { hammer: 2, swapper: 2, thaw: 1 };
  }
}

const noopSounds: SoundCallbacks = {
  slide: () => {},
  merge: () => {},
  win: () => {},
  over: () => {},
};

const copyGrid = (g: Grid): Grid => g.map((row) => row.map((cell) => (cell ? { ...cell } : null)));

function pickTelegraphCells(grid: Grid, count: number): { r: number; c: number }[] {
  const n = grid.length;
  const candidates: { r: number; c: number }[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = grid[r][c];
      if (!cell || (!cell.isObstacle && !cell.isFrozen)) {
        candidates.push({ r, c });
      }
    }
  }
  const picked: { r: number; c: number }[] = [];
  while (picked.length < count && candidates.length > 0) {
    const idx = Math.floor(Math.random() * candidates.length);
    picked.push(candidates.splice(idx, 1)[0]);
  }
  return picked;
}

function pickWeakPoint(grid: Grid): { r: number; c: number } | null {
  const n = grid.length;
  const candidates: { r: number; c: number }[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!grid[r][c]?.isObstacle) {
        candidates.push({ r, c });
      }
    }
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function useGame(
  sounds: SoundCallbacks = noopSounds,
  size: number = 4,
  obstacleCount: number = 0,
  levelConfig?: LevelConfig,
  seededBase?: number | null,
  customPuzzle?: CustomPuzzleConfig | null,
  events?: GameEventCallbacks,
  mutator: BoardMutator = "none",
  skillModifiers: SkillModifiers = getSkillModifiers(DEFAULT_SKILLS)
) {
  const buildInitialState = useCallback((): {
    grid: Grid;
    portals: PortalPair[];
    conveyors: ConveyorCell[];
    boss: BossRuntimeState | null;
  } => {
    if (customPuzzle) {
      const portals: PortalPair[] = (customPuzzle.portals || []).map((p, idx) => ({
        id: `custom-portal-${idx}`,
        a: p.a,
        b: p.b,
      }));
      return { grid: copyGrid(customPuzzle.grid), portals, conveyors: [], boss: null };
    }
    if (seededBase !== undefined && seededBase !== null) {
      const rng = makeRng(seededBase);
      const grid = initGameSeeded(rng, size, obstacleCount);
      return { grid, portals: [], conveyors: [], boss: null };
    }
    if (levelConfig) {
      const grid = initGameLevel(
        levelConfig.gridSize,
        levelConfig.obstacleCount,
        levelConfig.frozenTilesCount ?? 0,
        levelConfig.magnetTilesCount ?? 0,
        levelConfig.doubleScoreTilesCount ?? 0,
        levelConfig.bombTilesCount ?? 0,
        levelConfig.wildcardTilesCount ?? 0,
        skillModifiers.bombStartTurns
      );
      const portals = generatePortals(
        levelConfig.gridSize,
        levelConfig.portalPairsCount ?? 0,
        grid
      );
      const boss: BossRuntimeState | null = levelConfig.boss
        ? {
            name: levelConfig.boss.name,
            title: levelConfig.boss.title,
            emoji: levelConfig.boss.emoji,
            hp: levelConfig.boss.maxHp,
            maxHp: levelConfig.boss.maxHp,
            movesUntilAttack: levelConfig.boss.attackInterval,
            attackInterval: levelConfig.boss.attackInterval,
            ability: levelConfig.boss.ability,
            telegraphedCells: pickTelegraphCells(grid, 1),
            weakPointCell: pickWeakPoint(grid),
            dialogue: `You dare challenge ${levelConfig.boss.name}?`,
            lastDamage: 0,
            lastWasCrit: false,
          }
        : null;
      return { grid, portals, conveyors: [], boss };
    }

    if (mutator === "cross" || mutator === "donut") {
      const grid = initArenaGrid(
        size,
        obstacleCount,
        mutator,
        skillModifiers.fourTileChance,
        skillModifiers.eightTileChance
      );
      return { grid, portals: [], conveyors: [], boss: null };
    }
    if (mutator === "conveyor") {
      const grid = initGame(size, obstacleCount);
      return { grid, portals: [], conveyors: generateConveyors(size), boss: null };
    }
    const grid = initGame(size, obstacleCount);
    return { grid, portals: [], conveyors: [], boss: null };
  }, [size, obstacleCount, levelConfig, seededBase, customPuzzle, mutator, skillModifiers.fourTileChance, skillModifiers.eightTileChance, skillModifiers.bombStartTurns]);

  const initial = buildInitialState();

  const [grid, setGrid] = useState<Grid>(initial.grid);
  const [portals, setPortals] = useState<PortalPair[]>(initial.portals);
  const [conveyors, setConveyors] = useState<ConveyorCell[]>(initial.conveyors);
  const [vortexCountdown, setVortexCountdown] = useState<number>(6);
  const [bossState, setBossState] = useState<BossRuntimeState | null>(initial.boss);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(getBest);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [shaking, setShaking] = useState(false);
  const [scorePopups, setScorePopups] = useState<ScorePopup[]>([]);
  const [moveCount, setMoveCount] = useState(0);
  const [history, setHistory] = useState<{ grid: Grid; score: number }[]>([]);
  const [usedUndo, setUsedUndo] = useState(false);

  // Merge trails & burst events & column shockwaves
  const [mergeTrails, setMergeTrails] = useState<MergeTrail[]>([]);
  const [mergeBurst, setMergeBurst] = useState<MergeBurstEvent | null>(null);
  const [activeChordCols, setActiveChordCols] = useState<{ id: number; cols: number[] }>({
    id: 0,
    cols: [],
  });

  // Fever Mode & Combo Streak
  const [comboStreak, setComboStreak] = useState(0);
  const [feverTurns, setFeverTurns] = useState(0);
  const feverActive = comboStreak >= 5 || feverTurns > 0;

  // Companion Charge
  const [companionCharge, setCompanionCharge] = useState(0);

  // Move History Log & Ghost Duel Recording
  const [moveSnapshots, setMoveSnapshots] = useState<MoveSnapshot[]>([]);
  const [ghostMoves, setGhostMoves] = useState<Direction[]>([]);
  const [ghostScores, setGhostScores] = useState<number[]>([]);
  const [ghostTimesMs, setGhostTimesMs] = useState<number[]>([]);
  const gameStartRef = useRef<number>(Date.now());

  // RPG / Special State
  const [coins, setCoins] = useState(getStoredCoins);
  const [powerups, setPowerups] = useState<StoredPowerups>(getStoredPowerups);
  const [doubleScoreTurns, setDoubleScoreTurns] = useState(0);
  const [totalMerges, setTotalMerges] = useState(0);
  const [maxMultiMerge, setMaxMultiMerge] = useState(0);
  const [movesRemaining, setMovesRemaining] = useState<number | null>(
    customPuzzle?.movesLimit ?? levelConfig?.movesLimit ?? null
  );

  // Synced refs
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const portalsRef = useRef(portals);
  portalsRef.current = portals;
  const conveyorsRef = useRef(conveyors);
  conveyorsRef.current = conveyors;
  const vortexRef = useRef(vortexCountdown);
  vortexRef.current = vortexCountdown;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const moveCountRef = useRef(moveCount);
  moveCountRef.current = moveCount;
  const statusRef = useRef(status);
  statusRef.current = status;
  const comboRef = useRef(comboStreak);
  comboRef.current = comboStreak;
  const feverTurnsRef = useRef(feverTurns);
  feverTurnsRef.current = feverTurns;
  const doubleTurnsRef = useRef(doubleScoreTurns);
  doubleTurnsRef.current = doubleScoreTurns;
  const movesRemRef = useRef(movesRemaining);
  movesRemRef.current = movesRemaining;
  const bossRef = useRef(bossState);
  bossRef.current = bossState;
  const usedUndoRef = useRef(usedUndo);
  usedUndoRef.current = usedUndo;
  const skillRef = useRef(skillModifiers);
  skillRef.current = skillModifiers;

  const highestTile = getHighestTile(grid);
  const winTarget = customPuzzle
    ? customPuzzle.targetTile
    : levelConfig
      ? levelConfig.targetTile
      : WIN_TARGET;

  const resetGame = useCallback(
    (gridOverride?: Grid) => {
      const fresh = buildInitialState();
      const nextGrid = gridOverride ? copyGrid(gridOverride) : fresh.grid;
      setGrid(nextGrid);
      gridRef.current = nextGrid;
      setPortals(fresh.portals);
      portalsRef.current = fresh.portals;
      setConveyors(fresh.conveyors);
      conveyorsRef.current = fresh.conveyors;
      setVortexCountdown(6);
      vortexRef.current = 6;
      setBossState(fresh.boss);
      bossRef.current = fresh.boss;

      setScore(0);
      scoreRef.current = 0;
      setStatus("playing");
      statusRef.current = "playing";
      setShaking(false);
      setScorePopups([]);
      setMoveCount(0);
      moveCountRef.current = 0;
      setHistory([]);
      setUsedUndo(false);
      usedUndoRef.current = false;
      setDoubleScoreTurns(0);
      doubleTurnsRef.current = 0;
      setComboStreak(0);
      comboRef.current = 0;
      setFeverTurns(0);
      feverTurnsRef.current = 0;
      setTotalMerges(0);
      setMaxMultiMerge(0);
      setMergeTrails([]);
      setMergeBurst(null);
      setGhostMoves([]);
      setGhostScores([]);
      setGhostTimesMs([]);
      gameStartRef.current = Date.now();
      setMoveSnapshots([
        {
          moveNumber: 0,
          direction: "up",
          grid: copyGrid(nextGrid),
          score: 0,
          gained: 0,
          hadMerge: false,
          emptyCount: nextGrid.flat().filter((c) => !c).length,
        },
      ]);

      const nextMovesLimit = customPuzzle?.movesLimit ?? levelConfig?.movesLimit ?? null;
      setMovesRemaining(nextMovesLimit);
      movesRemRef.current = nextMovesLimit;
    },
    [buildInitialState, levelConfig, customPuzzle]
  );

  // Restart when mode/config changes
  useEffect(() => {
    resetGame();
  }, [size, obstacleCount, levelConfig, seededBase, customPuzzle, mutator, resetGame]);

  useEffect(() => {
    try {
      localStorage.setItem(COINS_KEY, String(coins));
    } catch {}
    if (coins >= 1000) events?.onAchievement?.("coin_tycoon", 1, "set");
    if (coins >= 5000) events?.onAchievement?.("coin_mogul", 1, "set");
  }, [coins, events]);

  useEffect(() => {
    try {
      localStorage.setItem(POWERUPS_KEY, JSON.stringify(powerups));
    } catch {}
  }, [powerups]);

  const continueGame = useCallback(() => {
    setStatus("won-continue");
    statusRef.current = "won-continue";
  }, []);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prevStates = [...h];
      const prevState = prevStates.pop();
      if (prevState) {
        setGrid(prevState.grid);
        gridRef.current = prevState.grid;
        setScore(prevState.score);
        scoreRef.current = prevState.score;
        setMoveCount((m) => {
          const next = Math.max(0, m - 1);
          moveCountRef.current = next;
          return next;
        });
        if (movesRemRef.current !== null) {
          setMovesRemaining((m) => {
            const next = m !== null ? m + 1 : null;
            movesRemRef.current = next;
            return next;
          });
        }
        setStatus("playing");
        statusRef.current = "playing";
        setUsedUndo(true);
        usedUndoRef.current = true;
        setComboStreak(0);
        comboRef.current = 0;
      }
      return prevStates;
    });
  }, []);

  const addPopup = useCallback((value: number, text: string, color = "#f59e0b") => {
    const popId = `pop-${Date.now()}-${Math.random()}`;
    setScorePopups((pops) => [
      ...pops.slice(-5),
      {
        id: popId,
        value,
        text,
        x: Math.random() * 55 + 20,
        y: Math.random() * 35 + 10,
        color,
      },
    ]);
    setTimeout(() => {
      setScorePopups((pops) => pops.filter((p) => p.id !== popId));
    }, 950);
  }, []);

  const handleMove = useCallback(
    (direction: Direction) => {
      const curStatus = statusRef.current;
      if (curStatus === "over" || curStatus === "won") return;

      const prevGrid = gridRef.current;
      const cleaned = clearAnimations(prevGrid);
      const res = move(cleaned, direction, portalsRef.current);

      if (!res.moved) {
        setShaking(true);
        setTimeout(() => setShaking(false), 350);
        return;
      }

      const prevScore = scoreRef.current;
      const nextMoveNum = moveCountRef.current + 1;
      const mods = skillRef.current;

      setHistory((h) => [...h, { grid: copyGrid(prevGrid), score: prevScore }].slice(-mods.undoLimit));
      sounds.slide();
      events?.onMoveStat?.(direction, res.mergedCount);
      events?.onAchievement?.("moves_1000", 1, "increment");
      events?.onAchievement?.("moves_5000", 1, "increment");

      if (res.portalsWarped > 0) {
        sounds.portal?.();
        events?.onAchievement?.("portal_hopper", res.portalsWarped, "increment");
        events?.onAchievement?.("portal_30", res.portalsWarped, "increment");
      }
      if (res.bombsDefused > 0) {
        events?.onAchievement?.("bomb_defuser", res.bombsDefused, "increment");
        events?.onAchievement?.("bomb_expert", res.bombsDefused, "increment");
      }
      if (res.wildcardsMerged > 0) {
        events?.onAchievement?.("wildcard_alchemist", res.wildcardsMerged, "increment");
        events?.onAchievement?.("wildcard_30", res.wildcardsMerged, "increment");
      }
      if (res.mysteryCratesOpened > 0) {
        events?.onAchievement?.("board_crate_5", res.mysteryCratesOpened, "increment");
        const crateCoins = Math.round(45 * res.mysteryCratesOpened * mods.mysteryCoinMult);
        setCoins((c) => c + crateCoins);
        addPopup(crateCoins, `🎁 Crate +${crateCoins} 🪙!`, "#10b981");
      }

      if (res.mergedCount >= 1) {
        events?.onAchievement?.("first_merge", 1, "set");
        events?.onAchievement?.("merges_100", res.mergedCount, "increment");
        events?.onAchievement?.("merges_500", res.mergedCount, "increment");
        events?.onAchievement?.("merges_2000", res.mergedCount, "increment");
        events?.onAchievement?.("merges_5000", res.mergedCount, "increment");
      }
      if (res.mergedCount >= 2) events?.onAchievement?.("double_swipe", 1, "set");
      if (res.mergedCount >= 3) events?.onAchievement?.("triple_combo", 1, "set");
      if (res.mergedCount >= 4) events?.onAchievement?.("quad_combo", 1, "set");

      if (res.mergedCount > 0) {
        setTotalMerges((tm) => tm + res.mergedCount);
        setMaxMultiMerge((mm) => Math.max(mm, res.mergedCount));
        setCompanionCharge((cc) => Math.min(mods.companionChargeReq, cc + res.mergedCount));
      }

      if (res.mergeTrails.length > 0) {
        setMergeTrails(res.mergeTrails);
        setTimeout(() => setMergeTrails([]), 240);
      }

      if (res.mergedCoords.length > 0) {
        setMergeBurst({ id: Date.now() + Math.random(), coords: res.mergedCoords });
      }

      // Fever / Streak logic
      const nextCombo = res.mergedCount > 0 ? comboRef.current + 1 : 0;
      let nextFeverTurns = feverTurnsRef.current > 0 ? feverTurnsRef.current - 1 : 0;
      const justHitFever = nextCombo === 5;
      if (justHitFever) {
        nextFeverTurns = 4 + mods.feverExtraTurns;
        events?.onAchievement?.("five_merge_chain", 1, "set");
        events?.onAchievement?.("fever_master", 1, "increment");
        events?.onAchievement?.("fever_20", 1, "increment");
      }
      if (nextCombo >= 8) events?.onAchievement?.("streak_8", 1, "set");
      if (nextCombo >= 12) events?.onAchievement?.("streak_12", 1, "set");

      const isFeverNow = nextCombo >= 5 || nextFeverTurns > 0;
      setComboStreak(nextCombo);
      comboRef.current = nextCombo;
      setFeverTurns(nextFeverTurns);
      feverTurnsRef.current = nextFeverTurns;

      // Double Score Tile
      if (res.doubleMerged) {
        setDoubleScoreTurns(5);
        doubleTurnsRef.current = 5;
      } else if (doubleTurnsRef.current > 0) {
        const nextDt = Math.max(0, doubleTurnsRef.current - 1);
        setDoubleScoreTurns(nextDt);
        doubleTurnsRef.current = nextDt;
      }

      const isDoubleActive = doubleTurnsRef.current > 0;
      const comboMultiplier = res.mergedCount > 1 ? res.mergedCount : 1;
      const feverMult = isFeverNow ? 1.5 : 1;
      const finalGained = Math.round(
        res.score * comboMultiplier * (isDoubleActive ? 2 : 1) * feverMult
      );

      // Fever coin drop!
      let bonusCoins = 0;
      if (isFeverNow && res.mergedCount > 0) {
        bonusCoins = Math.min(5, res.mergedCount + (nextCombo >= 6 ? 2 : 1));
        setCoins((c) => c + bonusCoins);
      }

      // Apply magnet pull post-move
      let processedGrid = applyMagnetPull(res.grid).grid;

      // Mutator effects: Conveyor & Vortex Rotation
      if (mutator === "conveyor" && conveyorsRef.current.length > 0) {
        processedGrid = applyConveyors(processedGrid, conveyorsRef.current);
      } else if (mutator === "vortex") {
        const nextV = vortexRef.current - 1;
        if (nextV <= 0) {
          processedGrid = rotateGridClockwise(processedGrid);
          setVortexCountdown(6);
          vortexRef.current = 6;
          addPopup(0, "🌪️ Vortex Rotated 90°!", "#06b6d4");
        } else {
          setVortexCountdown(nextV);
          vortexRef.current = nextV;
        }
      }

      // Boss Counterplay, Weak-Point Critical Hits & Reactive Dialogue
      let bossDefeated = false;
      const curBoss = bossRef.current;
      if (curBoss && curBoss.hp > 0) {
        const hitWeakPoint =
          curBoss.weakPointCell !== null &&
          res.mergedCoords.some(
            (mc) => mc.r === curBoss.weakPointCell!.r && mc.c === curBoss.weakPointCell!.c
          );

        const baseDamage = res.mergedCount > 0 ? Math.max(12, Math.round(finalGained * 0.85)) : 0;
        const damage = hitWeakPoint ? baseDamage * 3 : baseDamage;
        const nextHp = Math.max(0, curBoss.hp - damage);
        if (damage > 0) {
          sounds.bossHit?.();
        }
        if (hitWeakPoint) {
          events?.onAchievement?.("weakpoint_crit", 1, "set");
          events?.onAchievement?.("weakpoint_10", 1, "increment");
          addPopup(damage, `🎯 3x CRIT! -${damage} HP (Stunned!)`, "#ef4444");
        }

        let nextMovesUntil = curBoss.movesUntilAttack - 1 + (hitWeakPoint ? 2 : 0);
        let nextTargets = curBoss.telegraphedCells;
        let nextWeakPoint =
          hitWeakPoint || nextMoveNum % 3 === 0
            ? pickWeakPoint(processedGrid)
            : curBoss.weakPointCell;
        let nextDialogue = curBoss.dialogue;

        if (hitWeakPoint) {
          nextDialogue = "Gah! Direct hit on my core!";
        } else if (nextHp > 0 && nextHp < curBoss.maxHp * 0.25) {
          nextDialogue = "Impossible... My defenses are crumbling!";
        }

        if (nextHp <= 0) {
          bossDefeated = true;
          setBossState({
            ...curBoss,
            hp: 0,
            lastDamage: damage,
            lastWasCrit: hitWeakPoint,
            dialogue: "Nooo! You have bested me!",
          });
        } else {
          if (nextMovesUntil <= 0) {
            const gCopy = copyGrid(processedGrid);
            for (const target of nextTargets) {
              const existing = gCopy[target.r]?.[target.c];
              if (curBoss.ability === "freeze" && existing && !existing.isObstacle) {
                gCopy[target.r][target.c] = { ...existing, isFrozen: true };
              } else if (curBoss.ability === "obstacle" && !existing) {
                gCopy[target.r][target.c] = {
                  value: 0,
                  id: `boss-obs-${Date.now()}`,
                  isNew: true,
                  isMerged: false,
                  isObstacle: true,
                };
              } else if (curBoss.ability === "bomb") {
                if (existing && !existing.isObstacle) {
                  gCopy[target.r][target.c] = { ...existing, bombTimer: mods.bombStartTurns };
                } else if (!existing) {
                  gCopy[target.r][target.c] = {
                    value: 2,
                    id: `boss-bomb-${Date.now()}`,
                    isNew: true,
                    isMerged: false,
                    bombTimer: mods.bombStartTurns,
                  };
                }
              }
            }
            processedGrid = gCopy;
            nextMovesUntil = curBoss.attackInterval;
            nextTargets = pickTelegraphCells(processedGrid, 1);
            nextDialogue =
              curBoss.ability === "freeze"
                ? "Feel the eternal frost!"
                : curBoss.ability === "obstacle"
                  ? "Stone rises to block your path!"
                  : "Tick-tock... defuse that if you can!";
            setShaking(true);
            setTimeout(() => setShaking(false), 380);
          }

          const updatedBoss: BossRuntimeState = {
            ...curBoss,
            hp: nextHp,
            movesUntilAttack: nextMovesUntil,
            telegraphedCells: nextTargets,
            weakPointCell: nextWeakPoint,
            dialogue: nextDialogue,
            lastDamage: damage,
            lastWasCrit: hitWeakPoint,
          };
          setBossState(updatedBoss);
          bossRef.current = updatedBoss;
        }
      }

      // Spawn next tile (seeded or using Skill Tree probabilities)
      const spawnRng =
        seededBase !== undefined && seededBase !== null
          ? makeStepRng(seededBase, nextMoveNum)
          : Math.random;
      let withNewTile =
        seededBase !== undefined && seededBase !== null
          ? addSeededTile(processedGrid, spawnRng)
          : addRandomTile(
              processedGrid,
              Math.random,
              mods.fourTileChance,
              mods.eightTileChance
            );

      // Occasional wildcards/mystery crates in Free Play runs
      if (!seededBase && !levelConfig && !customPuzzle && nextMoveNum % 16 === 0) {
        const roll = Math.random();
        if (roll < 0.45) {
          withNewTile = addSpecialTile(withNewTile, "mystery", Math.random, mods.bombStartTurns);
        } else if (prevScore > 600) {
          withNewTile = addSpecialTile(
            withNewTile,
            roll < 0.78 ? "wildcard" : "double",
            Math.random,
            mods.bombStartTurns
          );
        }
      }

      // Merge SFX + Popups + Column Shockwaves
      if (res.score > 0) {
        const mergedValues = res.mergedCoords.map((mc) => mc.value);
        const highestMerge = mergedValues.length > 0 ? Math.max(...mergedValues) : res.score;
        const mergedCols = res.mergedCoords.map((mc) => mc.c);
        sounds.merge(highestMerge, mergedCols, nextCombo);
        setActiveChordCols({ id: Date.now() + Math.random(), cols: mergedCols });

        let popText = `+${finalGained}`;
        if (justHitFever) popText = `🔥 FEVER MODE! +${finalGained}`;
        else if (isFeverNow) popText = `🔥 +${finalGained} (+${bonusCoins}🪙)`;
        else if (res.mergedCount > 1 && isDoubleActive) popText = `+${finalGained} (x${res.mergedCount} x2!)`;
        else if (res.mergedCount > 1) popText = `+${finalGained} (x${res.mergedCount} Combo!)`;
        else if (isDoubleActive) popText = `+${finalGained} (2x!)`;

        addPopup(finalGained, popText, isFeverNow ? "#ec4899" : "#f59e0b");
      }

      if (res.bombsExploded > 0) {
        addPopup(0, "💥 Bomb Detonated!", "#ef4444");
      }

      const nextScore = prevScore + finalGained;
      setScore(nextScore);
      scoreRef.current = nextScore;
      if (nextScore > getBest()) {
        setBest(nextScore);
        saveBest(nextScore);
      }

      setMoveCount(nextMoveNum);
      moveCountRef.current = nextMoveNum;

      // Record Ghost & Analyzer snapshot
      setGhostMoves((gm) => [...gm, direction]);
      setGhostScores((gs) => [...gs, nextScore]);
      setGhostTimesMs((gt) => [...gt, Date.now() - gameStartRef.current]);
      setMoveSnapshots((snaps) => [
        ...snaps.slice(-49),
        {
          moveNumber: nextMoveNum,
          direction,
          grid: copyGrid(withNewTile),
          score: nextScore,
          gained: finalGained,
          hadMerge: res.mergedCount > 0,
          emptyCount: withNewTile.flat().filter((c) => !c).length,
        },
      ]);

      // Update grid
      setGrid(withNewTile);
      gridRef.current = withNewTile;

      // Score & Tile Achievement Checks
      if (nextScore >= 2500) events?.onAchievement?.("score_2500", 1, "set");
      if (nextScore >= 5000) events?.onAchievement?.("score_5000", 1, "set");
      if (nextScore >= 10000) events?.onAchievement?.("score_10000", 1, "set");
      if (nextScore >= 25000) events?.onAchievement?.("score_25000", 1, "set");
      if (nextMoveNum >= 300) events?.onAchievement?.("marathon_runner", 1, "set");
      if (mutator === "vortex" && nextScore >= 1000) events?.onAchievement?.("vortex_survivor", 1, "set");
      if (mutator === "conveyor" && nextScore >= 1000) events?.onAchievement?.("conveyor_runner", 1, "set");

      const newHighest = getHighestTile(withNewTile);
      if (newHighest >= 64) events?.onAchievement?.("tile_64", 1, "set");
      if (newHighest >= 128) events?.onAchievement?.("tile_128", 1, "set");
      if (newHighest >= 256) events?.onAchievement?.("tile_256", 1, "set");
      if (newHighest >= 512) events?.onAchievement?.("tile_512", 1, "set");
      if (newHighest >= 1024) events?.onAchievement?.("tile_1024", 1, "set");
      if (newHighest >= 2024) events?.onAchievement?.("first_2024", 1, "set");
      if (newHighest >= 4096) events?.onAchievement?.("beyond_4096", 1, "set");
      if (newHighest >= 8192) events?.onAchievement?.("mythic_8192", 1, "set");

      if (withNewTile.length === 3 && newHighest >= 256) events?.onAchievement?.("pocket_master", 1, "set");
      if (withNewTile.length === 3 && newHighest >= 512) events?.onAchievement?.("pocket_512", 1, "set");
      if (withNewTile.length === 5 && newHighest >= 2024) events?.onAchievement?.("spacious_5x5", 1, "set");
      if (withNewTile.length === 6 && newHighest >= 4096) events?.onAchievement?.("colossus_6x6", 1, "set");
      if (obstacleCount >= 3 && newHighest >= 1024) events?.onAchievement?.("obstacle_dodger", 1, "set");
      if ((mutator === "cross" || mutator === "donut") && newHighest >= 256) {
        events?.onAchievement?.("arena_tactician", 1, "set");
      }

      // Moves constraint
      let currentMovesRemaining = movesRemRef.current;
      if (currentMovesRemaining !== null) {
        currentMovesRemaining = currentMovesRemaining - 1;
        setMovesRemaining(currentMovesRemaining);
        movesRemRef.current = currentMovesRemaining;
      }

      // Win / Over checks
      let isWon = false;
      let isOver = false;

      if (levelConfig) {
        if (levelConfig.boss) {
          if (bossDefeated || newHighest >= levelConfig.targetTile) isWon = true;
        } else if (newHighest >= levelConfig.targetTile || nextScore >= levelConfig.targetScore) {
          isWon = true;
        }
      } else if (customPuzzle) {
        if (checkWin(withNewTile, customPuzzle.targetTile)) isWon = true;
      } else {
        if (curStatus !== "won-continue" && checkWin(withNewTile, WIN_TARGET)) isWon = true;
      }

      if (isWon) {
        setStatus("won");
        statusRef.current = "won";
        sounds.win();
        if (nextMoveNum <= 140) events?.onAchievement?.("quick_win", 1, "set");
        if (!usedUndoRef.current && !levelConfig && !customPuzzle) {
          events?.onAchievement?.("zero_undo_win", 1, "set");
          events?.onAchievement?.("clean_sweep_5", 1, "increment");
        }
        if (levelConfig) {
          setCoins((c) => c + levelConfig.rewardCoins);
          if (levelConfig.boss) {
            events?.onAchievement?.("boss_slayer", 1, "set");
            events?.onAchievement?.("boss_hunter_4", 1, "increment");
            if (levelConfig.id === 50) events?.onAchievement?.("sovereign_slayer", 1, "set");
            else if (levelConfig.id === 75) events?.onAchievement?.("infinity_emperor", 1, "set");
          }
        }
      } else if (currentMovesRemaining !== null && currentMovesRemaining <= 0) {
        isOver = true;
      } else if (checkGameOver(withNewTile)) {
        isOver = true;
      }

      if (isOver) {
        setStatus("over");
        statusRef.current = "over";
        sounds.over();
      }
    },
    [sounds, levelConfig, seededBase, customPuzzle, mutator, obstacleCount, events, addPopup]
  );

  // Companion Ultimate Activation
  const useCompanionUltimate = useCallback(
    (companionId: CompanionId) => {
      if (companionCharge < skillRef.current.companionChargeReq) return false;
      setCompanionCharge(0);
      events?.onAchievement?.("companion_ult", 1, "set");
      events?.onAchievement?.("companion_ult_10", 1, "increment");

      const prev = gridRef.current;
      const next = copyGrid(prev);

      if (companionId === "fox") {
        setDoubleScoreTurns((d) => d + 3);
        doubleTurnsRef.current += 3;
        setCoins((c) => c + 40);
        addPopup(40, "🦊 Solar Surge! 2x + 40 🪙", "#f97316");
      } else if (companionId === "owl") {
        // Turn lowest non-obstacle tile into Wildcard
        let bestPos: { r: number; c: number; val: number } | null = null;
        for (let r = 0; r < next.length; r++) {
          for (let c = 0; c < next.length; c++) {
            const cell = next[r][c];
            if (cell && !cell.isObstacle && !cell.isWildcard) {
              if (!bestPos || cell.value < bestPos.val) {
                bestPos = { r, c, val: cell.value };
              }
            }
          }
        }
        if (bestPos) {
          next[bestPos.r][bestPos.c] = {
            ...next[bestPos.r][bestPos.c]!,
            isWildcard: true,
            isMerged: true,
          };
          setGrid(next);
          gridRef.current = next;
        }
        addPopup(0, "🦉 Prism Transmute! 🦎", "#8b5cf6");
      } else if (companionId === "penguin") {
        for (let r = 0; r < next.length; r++) {
          for (let c = 0; c < next.length; c++) {
            const cell = next[r][c];
            if (cell) {
              next[r][c] = { ...cell, isFrozen: false, bombTimer: undefined };
            }
          }
        }
        setGrid(next);
        gridRef.current = next;
        addPopup(0, "🐧 Polar Purge! Ice & Bombs Cleared!", "#06b6d4");
      } else if (companionId === "dragon") {
        for (let r = 0; r < next.length; r++) {
          for (let c = 0; c < next.length; c++) {
            const cell = next[r][c];
            if (cell?.isObstacle && !cell.isArenaWall) {
              next[r][c] = null;
            }
          }
        }
        setGrid(next);
        gridRef.current = next;
        if (bossRef.current && bossRef.current.hp > 0) {
          const nextHp = Math.max(0, bossRef.current.hp - 200);
          const updated = {
            ...bossRef.current,
            hp: nextHp,
            lastDamage: 200,
            dialogue: "Argh! That dragon breath!",
          };
          setBossState(updated);
          bossRef.current = updated;
          if (nextHp <= 0) {
            setStatus("won");
            statusRef.current = "won";
            sounds.win();
          }
        }
        addPopup(200, "🐉 Meteor Breath! Rocks Vaporized!", "#ec4899");
      }
      return true;
    },
    [companionCharge, events, addPopup, sounds]
  );

  const spawnTile = useCallback(() => {
    const prev = gridRef.current;
    const withNew = addRandomTile(
      prev,
      Math.random,
      skillRef.current.fourTileChance,
      skillRef.current.eightTileChance
    );
    setGrid(withNew);
    gridRef.current = withNew;
    if (checkGameOver(withNew)) {
      setStatus("over");
      statusRef.current = "over";
      sounds.over();
    }
  }, [sounds]);

  // ── RPG Shop & Coin Actions ─────────────────────────────────
  const spendCoins = useCallback(
    (amount: number): boolean => {
      if (coins < amount) return false;
      setCoins((c) => c - amount);
      return true;
    },
    [coins]
  );

  const buyPowerup = useCallback(
    (type: "hammer" | "swapper" | "thaw", price: number) => {
      if (coins < price) return false;
      setCoins((c) => c - price);
      setPowerups((p) => ({ ...p, [type]: p[type] + 1 }));
      return true;
    },
    [coins]
  );

  const grantPowerups = useCallback((bundle: { hammer?: number; swapper?: number; thaw?: number }) => {
    setPowerups((p) => ({
      hammer: p.hammer + (bundle.hammer || 0),
      swapper: p.swapper + (bundle.swapper || 0),
      thaw: p.thaw + (bundle.thaw || 0),
    }));
  }, []);

  const useHammer = useCallback(
    (r: number, c: number) => {
      if (powerups.hammer <= 0) return;
      const prev = gridRef.current;
      if (prev[r][c] && !prev[r][c]?.isObstacle) {
        const next = prev.map((row) => [...row]) as Grid;
        next[r][c] = null;
        setGrid(next);
        gridRef.current = next;
        setPowerups((p) => ({ ...p, hammer: p.hammer - 1 }));
        events?.onAchievement?.("powerup_user", 1, "increment");
      }
    },
    [powerups.hammer, events]
  );

  const useSwapper = useCallback(
    (r1: number, c1: number, r2: number, c2: number) => {
      if (powerups.swapper <= 0) return;
      const prev = gridRef.current;
      const next = prev.map((row) => [...row]) as Grid;
      const temp = next[r1][c1];
      next[r1][c1] = next[r2][c2];
      next[r2][c2] = temp;
      setGrid(next);
      gridRef.current = next;
      setPowerups((p) => ({ ...p, swapper: p.swapper - 1 }));
      events?.onAchievement?.("powerup_user", 1, "increment");
    },
    [powerups.swapper, events]
  );

  const useThaw = useCallback(() => {
    if (powerups.thaw <= 0) return;
    const prev = gridRef.current;
    const next = prev.map((row) =>
      row.map((cell) => (cell && cell.isFrozen ? { ...cell, isFrozen: false } : cell))
    ) as Grid;
    setGrid(next);
    gridRef.current = next;
    setPowerups((p) => ({ ...p, thaw: p.thaw - 1 }));
    events?.onAchievement?.("powerup_user", 1, "increment");
  }, [powerups.thaw, events]);

  const addCoins = useCallback((amount: number) => {
    setCoins((c) => c + amount);
  }, []);

  return {
    grid,
    portals,
    conveyors,
    vortexCountdown,
    bossState,
    score,
    best,
    status,
    shaking,
    scorePopups,
    moveCount,
    highestTile,
    totalMerges,
    maxMultiMerge,
    historyLength: history.length,
    coins,
    powerups,
    doubleScoreTurns,
    movesRemaining,
    comboStreak,
    feverActive,
    feverTurns,
    companionCharge,
    companionChargeReq: skillModifiers.companionChargeReq,
    mergeTrails,
    mergeBurst,
    activeChordCols,
    moveSnapshots,
    ghostMoves,
    ghostScores,
    ghostTimesMs,
    handleMove,
    resetGame,
    continueGame,
    undo,
    spawnTile,
    spendCoins,
    buyPowerup,
    grantPowerups,
    useHammer,
    useSwapper,
    useThaw,
    useCompanionUltimate,
    addCoins,
    WIN_TARGET: winTarget,
  };
}

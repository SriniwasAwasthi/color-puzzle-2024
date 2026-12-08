import { useCallback, useState, useRef, useEffect, useMemo } from "react";
import { useGame, SoundCallbacks } from "../hooks/useGame";
import { useKeyboard } from "../hooks/useSwipe";
import { useMusic, TRACKS } from "../hooks/useMusic";
import { useSounds } from "../hooks/useSounds";
import { useTheme } from "../context/ThemeContext";
import { useLeaderboard } from "../hooks/useLeaderboard";
import { useDailyChallenge } from "../hooks/useDailyChallenge";
import { useQuests } from "../hooks/useQuests";
import { useAchievements } from "../hooks/useAchievements";
import { useCosmetics } from "../hooks/useCosmetics";
import { useCompanions } from "../hooks/useCompanions";
import { useSkillTree } from "../hooks/useSkillTree";
import { useMysteryBoxes } from "../hooks/useMysteryBoxes";
import { usePlayerStats } from "../hooks/usePlayerStats";
import { useSavedPuzzles } from "../hooks/useSavedPuzzles";
import { AppNav, SectionId } from "../components/AppNav";
import { Board } from "../components/Board";
import { BossHud } from "../components/BossHud";
import { CompanionWidget } from "../components/CompanionWidget";
import { ScoreCard } from "../components/ScoreCard";
import { GameOverlay } from "../components/GameOverlay";
import { Leaderboard } from "../components/Leaderboard";
import { Confetti } from "../components/Confetti";
import { ReplayAnalyzerModal } from "../components/ReplayAnalyzerModal";
import { GhostBoard, buildRivalGhost } from "../components/GhostBoard";
import { StatsDashboardModal } from "../components/StatsDashboardModal";
import { MapsSection } from "../components/sections/MapsSection";
import { StudioSection } from "../components/sections/StudioSection";
import { ShopSection } from "../components/sections/ShopSection";
import { SkillsSection } from "../components/sections/SkillsSection";
import { DailySection } from "../components/sections/DailySection";
import { GauntletSection } from "../components/sections/GauntletSection";
import { BoardMutator, Direction } from "../game/logic";
import { CAMPAIGN_LEVELS, LevelConfig } from "../game/levels";
import { HintResult, computeBestHint } from "../game/aiHeuristic";
import { MysteryBoxReward } from "../game/mysteryBox";
import { downloadVictoryCardPng } from "../utils/victoryCard";
import {
  CustomPuzzleConfig,
  GhostRecording,
  decodeCustomPuzzle,
  decodeGhostRecording,
  encodeGhostRecording,
  getDailyDateKey,
  getDailySeed,
  getShareBaseUrl,
  getWeekKey,
  getWeeklySeed,
  makeRng,
} from "../utils/seededRandom";
import { fetchUserData, syncUserData } from "../lib/database";

type Mode = "free" | "daily" | "campaign" | "custom" | "gauntlet";

const WEEKLY_BOSSES = [
  { name: "Gauntlet Warden", title: "Weekly Marathon Boss", emoji: "🏟️", maxHp: 1200, attackInterval: 5, ability: "bomb" as const },
  { name: "Cryo Hydra", title: "Glacier Marathon Boss", emoji: "🐙", maxHp: 1350, attackInterval: 4, ability: "freeze" as const },
  { name: "Iron Sentinel", title: "Obsidian Marathon Boss", emoji: "🗿", maxHp: 1500, attackInterval: 5, ability: "obstacle" as const },
];

function buildWeeklyGauntlet(weekSeed: number): LevelConfig[] {
  const rng = makeRng(weekSeed);
  const s1Size = rng() < 0.3 ? 3 : 4;
  const s2Size = rng() < 0.4 ? 5 : 4;
  const s3Size = rng() < 0.5 ? 5 : 6;
  const boss = WEEKLY_BOSSES[Math.floor(rng() * WEEKLY_BOSSES.length)];

  return [
    {
      id: 901,
      name: "Gauntlet Stage 1: Warm-Up",
      gridSize: s1Size,
      obstacleCount: s1Size === 4 && rng() < 0.4 ? 1 : 0,
      targetTile: s1Size === 3 ? 128 : 256,
      targetScore: 1800,
      rewardCoins: 120,
    },
    {
      id: 902,
      name: "Gauntlet Stage 2: Hazard Rush",
      gridSize: s2Size,
      obstacleCount: 1,
      targetTile: 512,
      targetScore: 4200,
      frozenTilesCount: 1,
      bombTilesCount: 1,
      wildcardTilesCount: 1,
      rewardCoins: 200,
    },
    {
      id: 903,
      name: `Gauntlet Stage 3: ${boss.name}`,
      gridSize: s3Size,
      obstacleCount: 2,
      targetTile: 1024,
      targetScore: 10000,
      portalPairsCount: 1,
      boss,
      rewardCoins: 450,
    },
  ];
}

export function Game() {
  const { isDark } = useTheme();
  const [activeSection, setActiveSection] = useState<SectionId>("game");
  const [shopTab, setShopTab] = useState<"powerups" | "skins" | "particles" | "companions" | "vault">("powerups");
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 640 : true
  );

  const [mode, setMode] = useState<Mode>("free");
  const [gridSize, setGridSize] = useState(4);
  const [obstacleCount, setObstacleCount] = useState(0);
  const [mutator, setMutator] = useState<BoardMutator>("none");
  const [gameMode, setGameMode] = useState<"classic" | "time-attack">("classic");
  const [gauntletStage, setGauntletStage] = useState(0);

  // Campaign & power-up states
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const [activePowerUp, setActivePowerUp] = useState<"hammer" | "swapper" | null>(null);
  const [firstSelectedCell, setFirstSelectedCell] = useState<{ r: number; c: number } | null>(null);

  // Custom Puzzle & Ghost Duel states
  const [customPuzzle, setCustomPuzzle] = useState<CustomPuzzleConfig | null>(null);
  const [duelGhost, setDuelGhost] = useState<GhostRecording | null>(null);
  const [showDailyGhost, setShowDailyGhost] = useState(true);

  // AI Hint state
  const [hintResult, setHintResult] = useState<HintResult | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const hintReqIdRef = useRef(0);

  // Parse URL query params for shared ?custom=... or ?duel=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const customTok = params.get("custom");
    if (customTok) {
      const parsed = decodeCustomPuzzle(customTok);
      if (parsed) {
        setCustomPuzzle(parsed);
        setMode("custom");
        setActiveSection("game");
        return;
      }
    }
    const duelTok = params.get("duel");
    if (duelTok) {
      const parsed = decodeGhostRecording(duelTok);
      if (parsed) {
        setDuelGhost(parsed);
        setMode("daily");
        setActiveSection("game");
      }
    }
  }, []);

  // Setup AI Hint Web Worker
  useEffect(() => {
    try {
      const w = new Worker(new URL("../workers/aiHint.worker.ts", import.meta.url), {
        type: "module",
      });
      w.onmessage = (e: MessageEvent<{ requestId: number; hint: HintResult | null }>) => {
        if (e.data.requestId === hintReqIdRef.current) {
          setHintResult(e.data.hint);
          setHintLoading(false);
        }
      };
      w.onerror = () => {
        workerRef.current = null;
        setHintLoading(false);
      };
      workerRef.current = w;
    return () => {
      w.terminate();
      workerRef.current = null;
    };
    } catch {
      workerRef.current = null;
      return undefined;
    }
  }, []);

  // Android native Back button / edge-swipe navigation handler
  useEffect(() => {
    const w = window as unknown as { __handleAndroidBack?: () => boolean };
    w.__handleAndroidBack = () => {
      if (showLeaderboard) {
        setShowLeaderboard(false);
        return true;
      }
      if (showStats) {
        setShowStats(false);
        return true;
      }
      if (showAnalyzer) {
        setShowAnalyzer(false);
        return true;
      }
      if (activeSection !== "game") {
        setActiveSection("game");
        return true;
      }
      if (showSettingsPanel && window.innerWidth < 640) {
        setShowSettingsPanel(false);
        return true;
      }
      return false;
    };
    return () => {
      delete w.__handleAndroidBack;
    };
  }, [showLeaderboard, showStats, showAnalyzer, activeSection, showSettingsPanel]);

  // Sound effects
  const {
    slide,
    merge,
    win,
    over,
    portal,
    bossHit,
    achievement: playAchievementSfx,
    sfxVolume,
    setSfxVolume,
    soundPack,
    setSoundPack,
  } = useSounds();

  const onSlide = useCallback(() => slide(), [slide]);
  const onMerge = useCallback(
    (v: number, columns?: number[], streak?: number) => {
      merge(v, columns, streak);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate([15, 30, 15]);
      }
    },
    [merge]
  );
  const onWin = useCallback(() => win(), [win]);
  const onOver = useCallback(() => over(), [over]);

  // Career Stats & Saved Puzzles
  const { stats, recordMoveStat, recordMatchEnd } = usePlayerStats();
  const { savedPuzzles, savePuzzle, deletePuzzle } = useSavedPuzzles();

  // Ref bridge so useGame stays decoupled
  const achievementReporterRef = useRef<
    ((id: string, value?: number, mode?: "increment" | "set") => void) | null
  >(null);
  const gameEvents = useMemo(
    () => ({
      onAchievement: (id: string, value = 1, m: "increment" | "set" = "increment") => {
        achievementReporterRef.current?.(id, value, m);
      },
      onMoveStat: recordMoveStat,
    }),
    [recordMoveStat]
  );

  const spendCoinsBridgeRef = useRef<(amt: number) => boolean>(() => false);
  const [coinsMirror, setCoinsMirror] = useState<number>(200);

  const {
    skillNodes,
    skillLevels,
    modifiers: skillModifiers,
    totalSkillLevels,
    upgradeSkill,
  } = useSkillTree(coinsMirror, (amt) => spendCoinsBridgeRef.current(amt));

  const weekKey = useMemo(() => getWeekKey(), []);
  const gauntletStages = useMemo(() => buildWeeklyGauntlet(getWeeklySeed()), []);

  const selectedLevel = useMemo(() => {
    if (mode === "gauntlet") return gauntletStages[gauntletStage];
    if (mode !== "campaign" || selectedLevelId === null) return undefined;
    return CAMPAIGN_LEVELS.find((l) => l.id === selectedLevelId);
  }, [mode, selectedLevelId, gauntletStage, gauntletStages]);

  const dailySeed = useMemo(() => getDailySeed(), []);
  const activeSeed =
    mode === "daily" ? (duelGhost ? duelGhost.seed : dailySeed) : null;

  const sounds: SoundCallbacks = useMemo(
    () => ({
      slide: onSlide,
      merge: onMerge,
      win: onWin,
      over: onOver,
      portal,
      bossHit,
    }),
    [onSlide, onMerge, onWin, onOver, portal, bossHit]
  );

  // Core Game Engine
  const {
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
    historyLength,
    handleMove,
    resetGame,
    continueGame,
    undo,
    spawnTile,
    WIN_TARGET,
    coins,
    powerups,
    doubleScoreTurns,
    movesRemaining,
    comboStreak,
    feverActive,
    companionCharge,
    companionChargeReq,
    mergeTrails,
    mergeBurst,
    activeChordCols,
    moveSnapshots,
    ghostMoves,
    ghostScores,
    ghostTimesMs,
    spendCoins,
    buyPowerup,
    grantPowerups,
    useHammer,
    useSwapper,
    useThaw,
    useCompanionUltimate,
    addCoins,
  } = useGame(
    sounds,
    mode === "daily"
      ? 4
      : mode === "custom" && customPuzzle
        ? customPuzzle.gridSize
        : selectedLevel
          ? selectedLevel.gridSize
          : gridSize,
    mode === "daily" || mode === "custom"
      ? 0
      : selectedLevel
        ? selectedLevel.obstacleCount
        : obstacleCount,
    selectedLevel,
    activeSeed,
    mode === "custom" ? customPuzzle : null,
    gameEvents,
    mode === "free" ? mutator : "none",
    skillModifiers
  );

  useEffect(() => {
    spendCoinsBridgeRef.current = spendCoins;
    setCoinsMirror(coins);
  }, [spendCoins, coins]);

  // Achievements, Cosmetics, Companions & Mystery Boxes
  const {
    achievements,
    progress: achProgress,
    unlockedAt: achUnlockedAt,
    unlockedCount: achUnlockedCount,
    recentUnlock,
    dismissToast,
    reportProgress,
  } = useAchievements(addCoins, playAchievementSfx);

  useEffect(() => {
    achievementReporterRef.current = reportProgress;
  }, [reportProgress]);

  const {
    activeSkin,
    unlockedSkins,
    activeParticle,
    unlockedParticles,
    buyOrEquipSkin,
    buyOrEquipParticle,
    totalUnlockedCosmetics,
  } = useCosmetics(coins, spendCoins);

  const {
    companions,
    unlockedCompanions,
    activeCompanion,
    buyOrEquip: buyOrEquipCompanion,
  } = useCompanions(coins, spendCoins);

  const handleGrantBoxReward = useCallback(
    (reward: MysteryBoxReward) => {
      addCoins(reward.coins);
      grantPowerups(reward.powerups);
      if (reward.unlockedSkin && !unlockedSkins.includes(reward.unlockedSkin)) {
        buyOrEquipSkin(reward.unlockedSkin);
      }
      if (reward.unlockedParticle && !unlockedParticles.includes(reward.unlockedParticle)) {
        buyOrEquipParticle(reward.unlockedParticle);
      }
    },
    [addCoins, grantPowerups, unlockedSkins, unlockedParticles, buyOrEquipSkin, buyOrEquipParticle]
  );

  const mysteryBoxes = useMysteryBoxes(
    skillModifiers.mysteryCoinMult,
    unlockedSkins,
    unlockedParticles,
    handleGrantBoxReward
  );

  // Achievement Progress Syncs
  useEffect(() => {
    if (totalUnlockedCosmetics > 0) reportProgress("style_collector", totalUnlockedCosmetics, "set");
  }, [totalUnlockedCosmetics, reportProgress]);

  useEffect(() => {
    if (unlockedCompanions.length >= 3) reportProgress("companion_collector", unlockedCompanions.length, "set");
  }, [unlockedCompanions.length, reportProgress]);

  useEffect(() => {
    if (totalSkillLevels > 0) {
      reportProgress("skill_upgrade_1", 1, "set");
      reportProgress("skill_upgrade_5", totalSkillLevels, "set");
    }
  }, [totalSkillLevels, reportProgress]);

  useEffect(() => {
    if (mysteryBoxes.totalOpened > 0) {
      reportProgress("mystery_first", 1, "set");
      reportProgress("mystery_10", mysteryBoxes.totalOpened, "set");
      reportProgress("mystery_25", mysteryBoxes.totalOpened, "set");
    }
  }, [mysteryBoxes.totalOpened, reportProgress]);

  useEffect(() => {
    if (completedLevels.length > 0) {
      reportProgress("campaign_first", 1, "set");
      reportProgress("campaign_10", completedLevels.length, "set");
      reportProgress("campaign_25", completedLevels.length, "set");
      reportProgress("all_50_stars", completedLevels.length, "set");
      reportProgress("all_75_stars", completedLevels.length, "set");
    }
  }, [completedLevels.length, reportProgress]);

  // Grant Mystery Box every 5 achievements unlocked
  const prevAchMilestoneRef = useRef<number>(Math.floor(achUnlockedCount / 5));
  useEffect(() => {
    const milestone = Math.floor(achUnlockedCount / 5);
    if (milestone > prevAchMilestoneRef.current && achUnlockedCount > 0) {
      prevAchMilestoneRef.current = milestone;
      mysteryBoxes.grantBox(
        "achievement",
        `Achievement Milestone (${achUnlockedCount})`,
        "Reward for unlocking 5 achievements!"
      );
    }
  }, [achUnlockedCount, mysteryBoxes]);

  // Daily Quests & Daily Challenge
  const {
    quests,
    bonusClaimed,
    allClaimed,
    claimReward,
    claimAllBonus,
    rerollQuests,
  } = useQuests(
    score,
    moveCount,
    highestTile,
    totalMerges,
    comboStreak,
    maxMultiMerge,
    addCoins
  );

  const {
    record: dailyRecord,
    isCompleted: dailyDone,
    streak: dailyStreak,
    saveResult: saveDailyResult,
  } = useDailyChallenge();

  // Audio
  const {
    muted,
    toggle: toggleMusic,
    trackId,
    selectTrack,
    musicVolume,
    setMusicVolume,
    getEnergy,
  } = useMusic({ score, best, moveCount, feverActive });

  // Leaderboard
  const { entries, addEntry, clearAll } = useLeaderboard();

  const dailyRivalGhost = useMemo(() => {
    if (mode !== "daily") return null;
    if (duelGhost) return duelGhost;
    if (!showDailyGhost) return null;
    return buildRivalGhost(dailySeed, 70);
  }, [mode, duelGhost, showDailyGhost, dailySeed]);

  const onMove = useCallback(
    (dir: Direction) => {
      setHintResult(null);
      handleMove(dir);
    },
    [handleMove]
  );

  // Only capture keyboard swipes & Ctrl+Z when on the Game section!
  const isBoardKeyboardActive =
    activeSection === "game" &&
    (status === "playing" || status === "won-continue") &&
    !activePowerUp;
  useKeyboard(onMove, isBoardKeyboardActive);

  useEffect(() => {
    if (activeSection !== "game") return;
    const handleUndoKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", handleUndoKey);
    return () => window.removeEventListener("keydown", handleUndoKey);
  }, [undo, activeSection]);

  useEffect(() => {
    fetchUserData().then((data) => {
      setCompletedLevels(data.completedLevels || []);
    });
  }, []);

  useEffect(() => {
    if (coins > 0) {
      syncUserData({ highScore: best, coins, completedLevels });
    }
  }, [coins, completedLevels, best]);

  // Campaign win tracking
  useEffect(() => {
    if (status === "won" && mode === "campaign" && selectedLevelId) {
      if (!completedLevels.includes(selectedLevelId)) {
        setCompletedLevels((prev) => [...prev, selectedLevelId]);
      }
    }
  }, [status, mode, selectedLevelId, completedLevels]);

  // Auto-save leaderboard, career stats, achievements & Match/Boss Mystery Boxes on game end
  const savedRef = useRef(false);
  useEffect(() => {
    if ((status === "over" || status === "won") && !savedRef.current && score > 0) {
      savedRef.current = true;
      const won = status === "won";
      addEntry(score, moveCount, highestTile, won);
      recordMatchEnd(score, moveCount, highestTile, won, mode);
      reportProgress("games_5", 1, "increment");
      reportProgress("games_25", 1, "increment");
      reportProgress("games_50", 1, "increment");

      if (mode === "daily") {
        if (!dailyDone && !duelGhost) {
          saveDailyResult(score, moveCount, highestTile, won);
        }
        if (won) {
          reportProgress("daily_champion", 1, "set");
          mysteryBoxes.grantBox("match", "Daily Victory Box", "Won today's Daily Challenge!");
        }
        if (dailyRivalGhost) reportProgress("ghost_racer", 1, "set");
      } else if (mode === "free" && won) {
        mysteryBoxes.grantBox("match", "Victory Match Box", "Reached 2024 in Free Play!");
      } else if (mode === "campaign" && won && selectedLevel) {
        if (selectedLevel.boss) {
          mysteryBoxes.grantBox(
            "boss",
            `${selectedLevel.boss.name} Chest`,
            `Defeated Boss on Level ${selectedLevel.id}!`
          );
        } else if (selectedLevel.id % 5 === 0) {
          mysteryBoxes.grantBox(
            "match",
            `Level ${selectedLevel.id} Milestone Box`,
            "Cleared a 5-level Campaign milestone!"
          );
        }
      } else if (mode === "gauntlet" && won) {
        if (gauntletStage === 0) reportProgress("gauntlet_stage1", 1, "set");
        if (gauntletStage >= gauntletStages.length - 1) {
          reportProgress("gauntlet_champion", 1, "set");
          mysteryBoxes.grantBox(
            "gauntlet",
            "Weekly Gauntlet Trophy Box",
            "Conquered all 3 Gauntlet stages!"
          );
        }
      }

      if (mode === "free" && gameMode === "time-attack") {
        if (score >= 2500) reportProgress("time_survivor", 1, "set");
        if (score >= 6000) reportProgress("time_legend", 1, "set");
      }
    }
    if (status === "playing") savedRef.current = false;
  }, [
    status,
    score,
    moveCount,
    highestTile,
    addEntry,
    recordMatchEnd,
    mode,
    dailyDone,
    duelGhost,
    saveDailyResult,
    gameMode,
    dailyRivalGhost,
    selectedLevel,
    gauntletStage,
    gauntletStages.length,
    mysteryBoxes,
    reportProgress,
  ]);

  // Section Launchers
  const handleSelectCampaignLevel = useCallback((levelId: number) => {
    setMode("campaign");
    setSelectedLevelId(levelId);
    setHintResult(null);
    setActiveSection("game");
  }, []);

  const handlePlayCustomPuzzle = useCallback(
    (cfg: CustomPuzzleConfig) => {
      setCustomPuzzle(cfg);
      setMode("custom");
      setHintResult(null);
      setActiveSection("game");
      reportProgress("puzzle_architect", 1, "set");
    },
    [reportProgress]
  );

  const handleLaunchDaily = useCallback(() => {
    setMode("daily");
    setHintResult(null);
    setActiveSection("game");
  }, []);

  const handleLaunchGauntlet = useCallback((stageIdx: number) => {
    setGauntletStage(stageIdx);
    setMode("gauntlet");
    setHintResult(null);
    setActiveSection("game");
  }, []);

  const requestHint = useCallback(() => {
    if (status !== "playing" && status !== "won-continue") return;
    reportProgress("ai_student", 1, "increment");
    const reqId = ++hintReqIdRef.current;
    if (workerRef.current) {
      setHintLoading(true);
      workerRef.current.postMessage({ requestId: reqId, grid, portals });
    } else {
      setHintResult(computeBestHint(grid, portals));
    }
  }, [grid, portals, status, reportProgress]);

  const handleShareDuel = useCallback(() => {
    const seedToShare = activeSeed ?? dailySeed;
    const token = encodeGhostRecording({
      seed: seedToShare,
      playerName: "Challenger",
      moves: ghostMoves,
      scores: ghostScores,
      timesMs: ghostTimesMs,
      finalScore: score,
      highestTile,
      won: status === "won",
    });
    const url = `${getShareBaseUrl()}/?duel=${encodeURIComponent(token)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
  }, [activeSeed, dailySeed, ghostMoves, ghostScores, ghostTimesMs, score, highestTile, status]);

  const handleExportPng = useCallback(() => {
    const modeLabel =
      mode === "campaign" && selectedLevel
        ? selectedLevel.name
        : mode === "gauntlet"
          ? `Weekly Gauntlet (${gauntletStage + 1}/3)`
          : mode === "daily"
            ? "Daily Challenge"
            : mode === "custom" && customPuzzle
              ? customPuzzle.title
              : `Free Play (${grid.length}x${grid.length})`;
    downloadVictoryCardPng({
      grid,
      score,
      moves: moveCount,
      highestTile,
      won: status === "won",
      modeLabel,
      skin: activeSkin,
    });
    reportProgress("victory_card_png", 1, "set");
  }, [mode, selectedLevel, gauntletStage, customPuzzle, grid, score, moveCount, highestTile, status, activeSkin, reportProgress]);

  // Time Attack timer (only runs while viewing Game section)
  const [timeAttackProgress, setTimeAttackProgress] = useState(0);
  useEffect(() => {
    if (activeSection !== "game" || mode !== "free" || gameMode !== "time-attack" || status !== "playing") {
      setTimeAttackProgress(0);
      return;
    }
    const intervalTime = 100;
    const totalDuration = 6000;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += intervalTime;
      setTimeAttackProgress((elapsed / totalDuration) * 100);
      if (elapsed >= totalDuration) {
        elapsed = 0;
        spawnTile();
      }
    }, intervalTime);
    return () => clearInterval(timer);
  }, [activeSection, mode, gameMode, status, spawnTile]);

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (!activePowerUp) return;

      if (activePowerUp === "hammer") {
        if (powerups.hammer > 0) {
          useHammer(r, c);
          setActivePowerUp(null);
        }
      } else if (activePowerUp === "swapper") {
        if (powerups.swapper > 0) {
          if (firstSelectedCell === null) {
            setFirstSelectedCell({ r, c });
          } else {
            if (firstSelectedCell.r !== r || firstSelectedCell.c !== c) {
              useSwapper(firstSelectedCell.r, firstSelectedCell.c, r, c);
            }
            setFirstSelectedCell(null);
            setActivePowerUp(null);
          }
        }
      }
    },
    [activePowerUp, powerups.hammer, powerups.swapper, firstSelectedCell, useHammer, useSwapper]
  );

  const togglePowerUp = useCallback((type: "hammer" | "swapper") => {
    setActivePowerUp((current) => {
      if (current === type) {
        setFirstSelectedCell(null);
        return null;
      }
      setFirstSelectedCell(null);
      return type;
    });
  }, []);

  const currentTrack = TRACKS[trackId];
  const isDaily = mode === "daily";
  const emptyCellsCount = useMemo(() => grid.flat().filter((c) => !c).length, [grid]);
  const dailyBadgeCount =
    quests.filter((q) => q.completed && !q.claimed).length +
    (mysteryBoxes.isDailyBoxReady ? 1 : 0);

  // Theme shorthands
  const textMuted = isDark ? "#6b6490" : "#b0a8d0";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const bannerBg = isDark ? "rgba(26,25,48,0.92)" : "rgba(255,255,255,0.88)";
  const bannerBorder = isDark ? "rgba(108,99,255,0.28)" : "rgba(200,195,230,0.75)";
  const pageBg = isDark
    ? "radial-gradient(ellipse at 15% 0%, #1e1a3a 0%, transparent 45%), " +
      "radial-gradient(ellipse at 85% 5%, #2a1535 0%, transparent 40%), " +
      "radial-gradient(ellipse at 50% 100%, #121226 0%, transparent 50%), " +
      "#0d0c1a"
    : "radial-gradient(ellipse at 15% 0%,  #ede9fe 0%, transparent 45%), " +
      "radial-gradient(ellipse at 85% 5%,  #fce7f3 0%, transparent 40%), " +
      "radial-gradient(ellipse at 50% 100%, #e0f2fe 0%, transparent 50%), " +
      "#fafafa";

  return (
    <div className="min-h-dvh w-full flex flex-col" style={{ background: pageBg }}>
      {/* Unified Navigation Header + Mobile Bottom Dock */}
      <AppNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        coins={coins}
        shopBadgeCount={mysteryBoxes.badgeCount}
        dailyBadgeCount={dailyBadgeCount}
        muted={muted}
        onToggleMute={toggleMusic}
        trackId={trackId}
        onSelectTrack={selectTrack}
        soundPack={soundPack}
        onSelectSoundPack={setSoundPack}
        musicVolume={musicVolume}
        onMusicVolume={setMusicVolume}
        sfxVolume={sfxVolume}
        onSfxVolume={setSfxVolume}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenStats={() => setShowStats(true)}
      />

      {/* Achievement Unlock Toast */}
      {recentUnlock && (
        <div
          onClick={dismissToast}
          className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-24px)] max-w-sm px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-2xl cursor-pointer animate-bounce border"
          style={{
            background: isDark ? "#1d1b38" : "#ffffff",
            borderColor: "#f59e0b",
          }}
        >
          <span className="text-2xl">{recentUnlock.icon}</span>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-500">
              Achievement Unlocked! (+{recentUnlock.rewardCoins} 🪙)
            </div>
            <div className="text-xs font-black" style={{ color: isDark ? "#fff" : "#2d2b55" }}>
              {recentUnlock.title}
            </div>
          </div>
        </div>
      )}

      {/* Score Popups */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {scorePopups.map((p) => (
          <div
            key={p.id}
            className="score-popup absolute font-black text-lg text-center"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              color: p.color ?? "#f59e0b",
              textShadow: "0 1px 8px rgba(245,158,11,0.5)",
            }}
          >
            {p.text ?? `+${p.value.toLocaleString()}`}
          </div>
        ))}
      </div>

      {/* Win Confetti */}
      <Confetti active={status === "won" && activeSection === "game"} />

      {/* Utility Modals */}
      {showLeaderboard && (
        <Leaderboard
          entries={entries}
          onClose={() => setShowLeaderboard(false)}
          onClear={clearAll}
        />
      )}
      {showStats && (
        <StatsDashboardModal stats={stats} onClose={() => setShowStats(false)} />
      )}
      {showAnalyzer && (
        <ReplayAnalyzerModal
          snapshots={moveSnapshots}
          onClose={() => setShowAnalyzer(false)}
        />
      )}

      {/* ════════════════════════════════════════════════════════════
          DEDICATED SECTION ROUTER
         ════════════════════════════════════════════════════════════ */}
      <main className="flex-1 w-full">
        {activeSection === "maps" && (
          <MapsSection
            completedLevels={completedLevels}
            onSelectLevel={handleSelectCampaignLevel}
          />
        )}

        {activeSection === "studio" && (
          <StudioSection
            savedPuzzles={savedPuzzles}
            onSavePuzzle={savePuzzle}
            onDeletePuzzle={deletePuzzle}
            onPlayCustom={handlePlayCustomPuzzle}
          />
        )}

        {activeSection === "shop" && (
          <ShopSection
            coins={coins}
            powerups={powerups}
            buyPowerup={buyPowerup}
            activeSkin={activeSkin}
            unlockedSkins={unlockedSkins}
            onBuyOrEquipSkin={buyOrEquipSkin}
            activeParticle={activeParticle}
            unlockedParticles={unlockedParticles}
            onBuyOrEquipParticle={buyOrEquipParticle}
            companions={companions}
            unlockedCompanions={unlockedCompanions}
            activeCompanionId={activeCompanion.id}
            onBuyOrEquipCompanion={buyOrEquipCompanion}
            isDailyBoxReady={mysteryBoxes.isDailyBoxReady}
            queuedBoxes={mysteryBoxes.queuedBoxes}
            totalBoxesOpened={mysteryBoxes.totalOpened}
            lastBoxReward={mysteryBoxes.lastReward}
            onOpenDailyBox={mysteryBoxes.openDailyBox}
            onOpenQueuedBox={mysteryBoxes.openQueuedBox}
            onOpenAllBoxes={mysteryBoxes.openAllQueuedBoxes}
            onClearLastReward={mysteryBoxes.clearLastReward}
            initialTab={shopTab}
          />
        )}

        {activeSection === "skills" && (
          <SkillsSection
            nodes={skillNodes}
            levels={skillLevels}
            modifiers={skillModifiers}
            coins={coins}
            onUpgradeSkill={upgradeSkill}
          />
        )}

        {activeSection === "daily" && (
          <DailySection
            dailyRecord={dailyRecord}
            dailyDone={dailyDone}
            dailyStreak={dailyStreak}
            showDailyGhost={showDailyGhost}
            onToggleDailyGhost={() => setShowDailyGhost((g) => !g)}
            onPlayDaily={handleLaunchDaily}
            isDailyBoxReady={mysteryBoxes.isDailyBoxReady}
            onOpenDailyBox={mysteryBoxes.openDailyBox}
            quests={quests}
            bonusClaimed={bonusClaimed}
            allClaimed={allClaimed}
            onClaimQuest={claimReward}
            onClaimAllBonus={claimAllBonus}
            onRerollQuests={rerollQuests}
            achievements={achievements}
            achProgress={achProgress}
            achUnlockedAt={achUnlockedAt}
          />
        )}

        {activeSection === "gauntlet" && (
          <GauntletSection
            weekKey={weekKey}
            stages={gauntletStages}
            currentStage={gauntletStage}
            isGauntletActive={mode === "gauntlet"}
            onStartGauntlet={handleLaunchGauntlet}
            entries={entries}
            onClearLeaderboard={clearAll}
            stats={stats}
          />
        )}

        {/* 1. GAME SECTION — Focused Playable Puzzle Interface */}
        {activeSection === "game" && (
          <div className="w-full max-w-md mx-auto px-3 sm:px-4 pt-2.5 sm:pt-5 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col items-center animate-fade-in">
            {/* Score & Controls Header */}
            <div className="w-full flex items-center justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  onClick={() => resetGame()}
                  className="px-2.5 sm:px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-black text-white transition-all hover:scale-105 active:scale-95 shrink-0"
                  style={{
                    background: "linear-gradient(135deg, #6C63FF, #9b59b6)",
                    boxShadow: "0 2px 10px rgba(108,99,255,0.28)",
                  }}
                >
                  New Game
                </button>
                <button
                  disabled={historyLength === 0}
                  onClick={undo}
                  title="Undo last move (Ctrl+Z)"
                  className="px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold disabled:opacity-30 border active:scale-95 shrink-0"
                  style={{
                    background: bannerBg,
                    color: textAccent,
                    borderColor: bannerBorder,
                  }}
                >
                  ⟲ Undo
                </button>
                {mode === "free" ? (
                  <button
                    onClick={() => setShowSettingsPanel((s) => !s)}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold border"
                    style={{
                      background: showSettingsPanel ? "rgba(108,99,255,0.18)" : bannerBg,
                      color: textAccent,
                      borderColor: bannerBorder,
                    }}
                  >
                    ⚙️
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (mode === "campaign") setActiveSection("maps");
                      else if (mode === "daily") setActiveSection("daily");
                      else if (mode === "gauntlet") setActiveSection("gauntlet");
                      else if (mode === "custom") setActiveSection("studio");
                    }}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold border"
                    style={{
                      background: bannerBg,
                      color: textAccent,
                      borderColor: bannerBorder,
                    }}
                  >
                    ← Hub
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 sm:gap-2 shrink-0">
                <ScoreCard label="Score" value={score} />
                <ScoreCard label="Best" value={best} accent="#f59e0b" />
              </div>
            </div>

            {/* Active Mode / Level Banner */}
            <div
              className="w-full mb-2 sm:mb-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl flex items-center gap-2.5 sm:gap-3 border"
              style={{ background: bannerBg, borderColor: bannerBorder }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[11px] text-white shrink-0"
                style={{
                  background:
                    mode === "campaign"
                      ? "linear-gradient(135deg, #10b981, #3b82f6)"
                      : mode === "gauntlet"
                        ? "linear-gradient(135deg, #ec4899, #f59e0b)"
                        : mode === "daily"
                          ? "linear-gradient(135deg, #ffd700, #f59e0b)"
                          : mode === "custom"
                            ? "linear-gradient(135deg, #06b6d4, #6366f1)"
                            : "linear-gradient(135deg, #ffd700, #ff6b6b, #9b59b6)",
                }}
              >
                {mode === "campaign"
                  ? `L${selectedLevelId}`
                  : mode === "gauntlet"
                    ? `${gauntletStage + 1}/3`
                    : mode === "daily"
                      ? "📅"
                      : mode === "custom"
                        ? "🛠️"
                        : WIN_TARGET}
              </div>

              <div className="flex-1 min-w-0">
                {(mode === "campaign" || mode === "gauntlet") && selectedLevel ? (
                  <>
                    <div className="text-xs font-bold truncate" style={{ color: textAccent }}>
                      {selectedLevel.name}
                    </div>
                    <div className="text-[10px] mt-0.5 flex items-center gap-1.5 flex-wrap" style={{ color: textMuted }}>
                      <span>
                        Goal: <strong className="text-amber-500">{selectedLevel.targetTile}</strong>
                        {selectedLevel.boss ? " or defeat Boss" : ` or ${selectedLevel.targetScore.toLocaleString()} pts`}
                      </span>
                      {movesRemaining !== null && (
                        <span style={{ color: movesRemaining < 10 ? "#ef4444" : textAccent, fontWeight: 700 }}>
                          · {movesRemaining} moves left
                        </span>
                      )}
                    </div>
                  </>
                ) : mode === "custom" && customPuzzle ? (
                  <>
                    <div className="text-xs font-bold truncate" style={{ color: textAccent }}>
                      {customPuzzle.title}
                    </div>
                    <div className="text-[10px] mt-0.5" style={{ color: textMuted }}>
                      Target: <strong className="text-amber-500">{customPuzzle.targetTile}</strong>
                      {movesRemaining !== null ? ` · ${movesRemaining} moves left` : ""}
                    </div>
                  </>
                ) : isDaily ? (
                  <>
                    <div className="text-xs font-bold truncate" style={{ color: textAccent }}>
                      {duelGhost ? `Ghost Duel vs ${duelGhost.playerName}` : "Daily Seeded Challenge"}
                    </div>
                    <div className="text-[10px] mt-0.5" style={{ color: textMuted }}>
                      {getDailyDateKey().replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")} · {moveCount} moves
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-bold flex items-center gap-2" style={{ color: textAccent }}>
                      <span>
                        Reach <span style={{ color: "#f59e0b" }}>{WIN_TARGET}</span> to win!
                      </span>
                      {mutator === "vortex" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400">
                          🌪️ {vortexCountdown}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] mt-0.5 flex items-center gap-1.5" style={{ color: textMuted }}>
                      <span>{moveCount} moves</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setShowSettingsPanel((s) => !s)}
                        className="underline decoration-dotted font-bold"
                        style={{ color: textAccent }}
                      >
                        {gridSize}×{gridSize}
                        {obstacleCount > 0 ? ` · ${obstacleCount}🪨` : ""}
                        {mutator !== "none" ? ` · ${mutator}` : ""}
                      </button>
                      <span className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline">{muted ? "Music muted" : `${currentTrack.emoji} ${currentTrack.name}`}</span>
                    </div>
                  </>
                )}
              </div>

              {mode !== "free" && (
                <button
                  onClick={() => {
                    setDuelGhost(null);
                    setCustomPuzzle(null);
                    setMode("free");
                  }}
                  className="px-2 py-1 rounded-lg text-[10px] font-bold border shrink-0"
                  style={{ borderColor: bannerBorder, color: textMuted }}
                >
                  Free Play
                </button>
              )}

              {doubleScoreTurns > 0 && (
                <div className="text-xs font-black text-amber-500 animate-pulse bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/30 shrink-0">
                  ✨ 2x ({doubleScoreTurns}t)
                </div>
              )}
            </div>

            {/* Free Play Settings Panel */}
            {mode === "free" && showSettingsPanel && (
              <div
                className="w-full mb-3 p-3 rounded-2xl flex flex-col gap-2.5 border"
                style={{ background: bannerBg, borderColor: bannerBorder }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider" style={{ color: textAccent }}>
                    Grid & Mutator Settings
                  </span>
                  <button
                    onClick={() => setGameMode((g) => (g === "classic" ? "time-attack" : "classic"))}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all hover:scale-105"
                    style={{
                      background:
                        gameMode === "time-attack"
                          ? "linear-gradient(135deg, #ef4444, #f97316)"
                          : isDark
                            ? "rgba(255,255,255,0.08)"
                            : "rgba(0,0,0,0.05)",
                      color: gameMode === "time-attack" ? "#fff" : textAccent,
                    }}
                  >
                    ⏱️ {gameMode === "time-attack" ? "Time Attack" : "Classic Mode"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[10px] font-bold uppercase opacity-70 mb-1" style={{ color: textMuted }}>
                      Grid Size
                    </span>
                    <div className="flex gap-1">
                      {([3, 4, 5, 6] as const).map((sz) => (
                        <button
                          key={sz}
                          onClick={() => {
                            setGridSize(sz);
                            if (sz === 3 && obstacleCount > 1) setObstacleCount(1);
                          }}
                          className="flex-1 py-1 rounded-lg text-xs font-black"
                          style={{
                            background:
                              gridSize === sz
                                ? "linear-gradient(135deg, #6C63FF, #9b59b6)"
                                : isDark
                                  ? "rgba(255,255,255,0.06)"
                                  : "rgba(0,0,0,0.04)",
                            color: gridSize === sz ? "#fff" : textMuted,
                          }}
                        >
                          {sz}×{sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-bold uppercase opacity-70 mb-1" style={{ color: textMuted }}>
                      Obstacles
                    </span>
                    <div className="flex gap-1">
                      {([0, 1, 2, 3] as const).map((obs) => {
                        const disabled = gridSize === 3 && obs > 1;
                        return (
                          <button
                            key={obs}
                            disabled={disabled}
                            onClick={() => setObstacleCount(obs)}
                            className="flex-1 py-1 rounded-lg text-xs font-black disabled:opacity-20"
                            style={{
                              background:
                                obstacleCount === obs
                                  ? "linear-gradient(135deg, #ef4444, #f97316)"
                                  : isDark
                                    ? "rgba(255,255,255,0.06)"
                                    : "rgba(0,0,0,0.04)",
                              color: obstacleCount === obs ? "#fff" : textMuted,
                            }}
                          >
                            {obs}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex gap-1 flex-wrap">
                  {(
                    [
                      { id: "none", label: "Standard" },
                      { id: "vortex", label: "🌪️ Vortex" },
                      { id: "conveyor", label: "🏭 Conveyor" },
                      { id: "cross", label: "➕ Cross" },
                      { id: "donut", label: "🍩 Donut" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMutator(m.id)}
                      className="px-2 py-1 rounded-lg text-[10px] font-black transition-all"
                      style={{
                        background:
                          mutator === m.id
                            ? "linear-gradient(135deg, #06b6d4, #6366f1)"
                            : isDark
                              ? "rgba(255,255,255,0.06)"
                              : "rgba(0,0,0,0.04)",
                        color: mutator === m.id ? "#fff" : textMuted,
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Companion Widget */}
            <CompanionWidget
              companion={activeCompanion}
              charge={companionCharge}
              chargeReq={companionChargeReq}
              feverActive={feverActive}
              emptyCells={emptyCellsCount}
              status={status}
              onUseUltimate={() => useCompanionUltimate(activeCompanion.id)}
              onOpenRoster={() => {
                setShopTab("companions");
                setActiveSection("shop");
              }}
            />

            {/* Ghost Opponent Mini-Board (Daily / Duel) */}
            {isDaily && dailyRivalGhost && (
              <GhostBoard
                recording={dailyRivalGhost}
                playerMoveCount={moveCount}
                playerScore={score}
              />
            )}

            {/* Boss HUD */}
            {bossState && <BossHud boss={bossState} />}

            {/* Combo / Fever Gauge */}
            {(comboStreak > 0 || feverActive) && (
              <div
                className="w-full mb-3 px-3.5 py-2 rounded-2xl flex items-center gap-3 border"
                style={{
                  background: feverActive
                    ? "linear-gradient(135deg, rgba(236,72,153,0.22), rgba(245,158,11,0.18))"
                    : bannerBg,
                  borderColor: feverActive ? "rgba(236,72,153,0.55)" : bannerBorder,
                }}
              >
                <span className="text-base">{feverActive ? "🔥" : "⚡"}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                    <span style={{ color: feverActive ? "#ec4899" : textAccent }}>
                      {feverActive ? "FEVER MODE! 1.5x Score + Coin Drops" : `Merge Streak: ${comboStreak}/5`}
                    </span>
                    {feverActive && <span className="text-amber-500">🪙 Active</span>}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/15 dark:bg-white/10 mt-1 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, (comboStreak / 5) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Time Attack Progress Bar */}
            {mode === "free" && gameMode === "time-attack" && status === "playing" && (
              <div className="w-full mb-3 bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-yellow-500 transition-all duration-100"
                  style={{ width: `${timeAttackProgress}%` }}
                />
              </div>
            )}

            {/* AI Coach Reasoning Pill */}
            {hintResult && (
              <div className="w-full mb-2 px-3 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/35 text-xs font-bold text-indigo-400 flex items-center justify-between gap-2">
                <span>🧠 {hintResult.reason}</span>
                <span className="text-[10px] opacity-80 shrink-0">{hintResult.confidence}% conf</span>
              </div>
            )}

            {/* Power-Up Guide Tooltip */}
            {activePowerUp && (
              <div className="w-full mb-2 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-[11px] font-black text-center text-yellow-500 animate-pulse">
                {activePowerUp === "hammer"
                  ? "🔨 Hammer Active: Click a normal tile on the board to smash it!"
                  : firstSelectedCell
                    ? "🧲 Swapper Active: Click another normal tile to complete the swap!"
                    : "🧲 Swapper Active: Click the first tile to swap!"}{" "}
                <button
                  onClick={() => {
                    setActivePowerUp(null);
                    setFirstSelectedCell(null);
                  }}
                  className="underline ml-1 cursor-pointer font-extrabold"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Main Playable Grid */}
            <div className="w-full relative">
              <Board
                grid={grid}
                portals={portals}
                conveyors={conveyors}
                mergeTrails={mergeTrails}
                mergeBurst={mergeBurst}
                activeChordCols={activeChordCols}
                telegraphedCells={bossState?.telegraphedCells ?? []}
                weakPointCell={bossState?.weakPointCell ?? null}
                onMove={onMove}
                shaking={shaking}
                active={isBoardKeyboardActive}
                feverActive={feverActive}
                hintDirection={hintResult?.bestDirection ?? null}
                skin={activeSkin}
                particleTheme={activeParticle}
                getAudioEnergy={getEnergy}
                onCellClick={handleCellClick}
                activePowerUp={activePowerUp}
                selectedCell={firstSelectedCell}
              />

              {isDaily && !duelGhost && dailyDone && status === "playing" && (
                <div
                  className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center z-[45] gap-4 px-6 text-center"
                  style={{
                    background: isDark ? "rgba(26,24,48,0.97)" : "rgba(240,238,255,0.97)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(245,158,11,0.35)",
                  }}
                >
                  <div className="text-5xl">{dailyRecord?.won ? "🌟" : "📅"}</div>
                  <div className="font-black text-lg" style={{ color: isDark ? "#ffd700" : "#b45309" }}>
                    {dailyRecord?.won ? "You won today!" : "You played today!"}
                  </div>
                  <div className="text-sm" style={{ color: textAccent }}>
                    Score: <span className="font-black">{dailyRecord?.score.toLocaleString()}</span> · Moves:{" "}
                    <span className="font-black">{dailyRecord?.moves}</span> · Top:{" "}
                    <span className="font-black">{dailyRecord?.highestTile}</span>
                  </div>
                  <button
                    onClick={() => {
                      setMode("free");
                      resetGame();
                    }}
                    className="mt-1 px-5 py-2 rounded-xl text-sm font-bold"
                    style={{
                      background: "rgba(108,99,255,0.2)",
                      border: "1px solid rgba(108,99,255,0.4)",
                      color: textAccent,
                    }}
                  >
                    Play Free Mode
                  </button>
                </div>
              )}

              <GameOverlay
                status={status}
                score={score}
                moveCount={moveCount}
                highestTile={highestTile}
                trackEmoji={currentTrack.emoji}
                trackName={currentTrack.name}
                isDaily={isDaily}
                isCampaign={mode === "campaign"}
                onAnalyzeRun={() => setShowAnalyzer(true)}
                onShareDuel={isDaily || activeSeed ? handleShareDuel : undefined}
                onExportPng={handleExportPng}
                gauntletNextLabel={
                  mode === "gauntlet" && gauntletStage < gauntletStages.length - 1
                    ? `Next Stage (${gauntletStage + 2}/3) ➔`
                    : undefined
                }
                onNextGauntletStage={
                  mode === "gauntlet" && gauntletStage < gauntletStages.length - 1
                    ? () => setGauntletStage((s) => s + 1)
                    : undefined
                }
                onNextLevel={
                  mode === "campaign" && selectedLevelId && selectedLevelId < CAMPAIGN_LEVELS.length
                    ? () => {
                        setSelectedLevelId(selectedLevelId + 1);
                        resetGame();
                      }
                    : undefined
                }
                onBackToMap={() => setActiveSection("maps")}
                onRestart={
                  mode === "daily" && dailyDone && !duelGhost
                    ? () => {
                        setMode("free");
                        resetGame();
                      }
                    : () => resetGame()
                }
                onContinue={continueGame}
              />
            </div>

            {/* Power-up + AI Hint Bar */}
            <div
              className="w-full mt-3 sm:mt-4 p-2 sm:p-2.5 rounded-2xl grid grid-cols-4 gap-1.5 sm:gap-2 border"
              style={{ background: bannerBg, borderColor: bannerBorder }}
            >
              <button
                disabled={powerups.hammer <= 0}
                onClick={() => togglePowerUp("hammer")}
                className="min-h-[42px] px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center"
                style={{
                  background:
                    activePowerUp === "hammer"
                      ? "linear-gradient(135deg, #ef4444, #f97316)"
                      : isDark
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(0,0,0,0.04)",
                  color: activePowerUp === "hammer" ? "#fff" : textAccent,
                }}
              >
                🔨 ({powerups.hammer})
              </button>

              <button
                disabled={powerups.swapper <= 0}
                onClick={() => togglePowerUp("swapper")}
                className="min-h-[42px] px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center"
                style={{
                  background:
                    activePowerUp === "swapper"
                      ? "linear-gradient(135deg, #3b82f6, #6366f1)"
                      : isDark
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(0,0,0,0.04)",
                  color: activePowerUp === "swapper" ? "#fff" : textAccent,
                }}
              >
                🧲 ({powerups.swapper})
              </button>

              <button
                disabled={powerups.thaw <= 0}
                onClick={() => {
                  useThaw();
                  setActivePowerUp(null);
                  setFirstSelectedCell(null);
                }}
                className="min-h-[42px] px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center truncate"
                style={{
                  background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
                  color: textAccent,
                }}
              >
                🔥 ({powerups.thaw})
              </button>

              <button
                disabled={hintLoading || status === "over" || status === "won"}
                onClick={requestHint}
                className="min-h-[42px] px-2 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                  color: "#fff",
                }}
              >
                {hintLoading ? "..." : "💡 Hint"}
              </button>
            </div>

            <div className="mt-3 sm:mt-4 text-center text-[10px]" style={{ color: isDark ? "#4a436e" : "#b8b0d8" }}>
              <span className="sm:hidden">Swipe board to move · Tap power-ups above</span>
              <span className="hidden sm:inline">Arrow keys · WASD · Swipe · Ctrl+Z Undo</span>
              {!muted && ` · Soft Jazz · ${currentTrack.name}`}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

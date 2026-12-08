export type AchievementRarity = "common" | "rare" | "epic" | "legendary";

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  rarity: AchievementRarity;
  rewardCoins: number;
  target: number;
}

export interface AchievementProgress {
  progress: Record<string, number>;
  unlockedAt: Record<string, string>;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // ── Core Milestones & Tile Tiers ────────────────────────────────
  { id: "first_merge", title: "First Spark", desc: "Complete your very first tile merge.", icon: "✨", rarity: "common", rewardCoins: 40, target: 1 },
  { id: "tile_64", title: "Warming Up", desc: "Forge a 64 tile on the board.", icon: "🔶", rarity: "common", rewardCoins: 50, target: 1 },
  { id: "tile_128", title: "Ruby Core", desc: "Forge a 128 tile in any mode.", icon: "♦️", rarity: "common", rewardCoins: 65, target: 1 },
  { id: "tile_256", title: "Neon Pulse", desc: "Forge a 256 tile in any mode.", icon: "💗", rarity: "common", rewardCoins: 85, target: 1 },
  { id: "tile_512", title: "Violet Storm", desc: "Forge a 512 tile in any mode.", icon: "🟣", rarity: "rare", rewardCoins: 110, target: 1 },
  { id: "tile_1024", title: "Halfway Legend", desc: "Forge the mighty 1024 tile.", icon: "🔷", rarity: "rare", rewardCoins: 150, target: 1 },
  { id: "first_2024", title: "First 2024", desc: "Construct the legendary 2024 tile for the first time.", icon: "🏆", rarity: "epic", rewardCoins: 200, target: 1 },
  { id: "beyond_4096", title: "Plasma Ascendant", desc: "Push past victory and forge a 4096 tile on the board.", icon: "🌌", rarity: "legendary", rewardCoins: 400, target: 1 },
  { id: "mythic_8192", title: "Cosmic Singularity", desc: "Reach the near-mythical 8192 tile.", icon: "🪐", rarity: "legendary", rewardCoins: 800, target: 1 },

  // ── Classic & Challenge Mastery ─────────────────────────────────
  { id: "zero_undo_win", title: "Zero-Undo Win", desc: "Win a Classic or Daily game without pressing Undo once.", icon: "🎯", rarity: "epic", rewardCoins: 250, target: 1 },
  { id: "clean_sweep_5", title: "Purist Streak", desc: "Win 3 games without using Undo.", icon: "💎", rarity: "legendary", rewardCoins: 350, target: 3 },
  { id: "quick_win", title: "Speed Architect", desc: "Win a game in under 140 moves.", icon: "⚡", rarity: "epic", rewardCoins: 220, target: 1 },
  { id: "marathon_runner", title: "Endurance Master", desc: "Survive 300+ moves in a single game.", icon: "🏃", rarity: "rare", rewardCoins: 140, target: 1 },
  { id: "score_2500", title: "Rising Contender", desc: "Score 2,500+ points in a single match.", icon: "📈", rarity: "common", rewardCoins: 75, target: 1 },
  { id: "score_5000", title: "Score Heavyweight", desc: "Score 5,000+ points in a single match.", icon: "🏅", rarity: "rare", rewardCoins: 130, target: 1 },
  { id: "score_10000", title: "Ten-K Titan", desc: "Break 10,000 points in a single match.", icon: "🔥", rarity: "epic", rewardCoins: 240, target: 1 },
  { id: "score_25000", title: "Twenty-Five K Legend", desc: "Reach 25,000 points in a single game.", icon: "👑", rarity: "legendary", rewardCoins: 500, target: 1 },

  // ── Lifetime Volume & Grinding ──────────────────────────────────
  { id: "games_5", title: "Getting Hooked", desc: "Finish 5 total matches.", icon: "🎮", rarity: "common", rewardCoins: 60, target: 5 },
  { id: "games_25", title: "Puzzle Regular", desc: "Finish 25 total matches.", icon: "🕹️", rarity: "rare", rewardCoins: 160, target: 25 },
  { id: "games_50", title: "Dedicated Tactician", desc: "Finish 50 total matches.", icon: "🧠", rarity: "epic", rewardCoins: 300, target: 50 },
  { id: "merges_100", title: "Century Merger", desc: "Complete 100 lifetime tile merges.", icon: "🔗", rarity: "common", rewardCoins: 70, target: 100 },
  { id: "merges_500", title: "Chain Reaction", desc: "Complete 500 lifetime tile merges.", icon: "⛓️", rarity: "rare", rewardCoins: 150, target: 500 },
  { id: "merges_2000", title: "Fusion Engine", desc: "Complete 2,000 lifetime tile merges.", icon: "⚛️", rarity: "epic", rewardCoins: 320, target: 2000 },
  { id: "merges_5000", title: "Infinite Collider", desc: "Complete 5,000 lifetime tile merges.", icon: "🌠", rarity: "legendary", rewardCoins: 600, target: 5000 },
  { id: "moves_1000", title: "Swipe Veteran", desc: "Make 1,000 lifetime moves.", icon: "👆", rarity: "common", rewardCoins: 90, target: 1000 },
  { id: "moves_5000", title: "Endless Slider", desc: "Make 5,000 lifetime moves.", icon: "💨", rarity: "epic", rewardCoins: 280, target: 5000 },

  // ── Combos & Fever Mode ─────────────────────────────────────────
  { id: "double_swipe", title: "Double Impact", desc: "Trigger 2 merges in a single swipe.", icon: "✌️", rarity: "common", rewardCoins: 50, target: 1 },
  { id: "triple_combo", title: "Cascade Tactician", desc: "Trigger 3 or more merges in a single swipe.", icon: "⚡", rarity: "rare", rewardCoins: 120, target: 1 },
  { id: "quad_combo", title: "Quadruple Cascade", desc: "Trigger 4 or more merges in one massive swipe!", icon: "💥", rarity: "legendary", rewardCoins: 350, target: 1 },
  { id: "five_merge_chain", title: "5-Merge Chain", desc: "Land merges on 5 consecutive turns to ignite Fever Mode.", icon: "🔥", rarity: "rare", rewardCoins: 150, target: 1 },
  { id: "streak_8", title: "Unstoppable Flow", desc: "Maintain an 8-turn consecutive merge streak.", icon: "🌪️", rarity: "epic", rewardCoins: 240, target: 1 },
  { id: "streak_12", title: "Perpetual Motion", desc: "Maintain a 12-turn consecutive merge streak.", icon: "♾️", rarity: "legendary", rewardCoins: 450, target: 1 },
  { id: "fever_master", title: "Fever Dreamer", desc: "Enter Fever Mode 5 separate times.", icon: "🌋", rarity: "epic", rewardCoins: 220, target: 5 },
  { id: "fever_20", title: "Pyromancer", desc: "Ignite Fever Mode 20 separate times.", icon: "☄️", rarity: "legendary", rewardCoins: 420, target: 20 },

  // ── Campaign & Boss Battles ─────────────────────────────────────
  { id: "campaign_first", title: "First Step", desc: "Clear your first Campaign level.", icon: "🗺️", rarity: "common", rewardCoins: 60, target: 1 },
  { id: "campaign_10", title: "Pathfinder", desc: "Complete 10 Campaign levels.", icon: "🧭", rarity: "common", rewardCoins: 120, target: 10 },
  { id: "campaign_25", title: "Summit Seeker", desc: "Complete 25 Campaign levels.", icon: "⛰️", rarity: "rare", rewardCoins: 240, target: 25 },
  { id: "all_50_stars", title: "All 50 Campaign Stars", desc: "Conquer 50 levels on the Campaign Map.", icon: "🌟", rarity: "legendary", rewardCoins: 1000, target: 50 },
  { id: "all_75_stars", title: "Grand Campaign Conqueror", desc: "Complete all 75 levels across the expanded Campaign Map.", icon: "🌠", rarity: "legendary", rewardCoins: 1500, target: 75 },
  { id: "boss_slayer", title: "Boss Slayer", desc: "Defeat your first Campaign Boss encounter.", icon: "⚔️", rarity: "rare", rewardCoins: 250, target: 1 },
  { id: "boss_hunter_4", title: "Titan Hunter", desc: "Defeat 4 Campaign Bosses.", icon: "🛡️", rarity: "epic", rewardCoins: 450, target: 4 },
  { id: "sovereign_slayer", title: "Sanctuary Sovereign", desc: "Defeat the Level 50 Boss: Prism Sovereign.", icon: "👑", rarity: "legendary", rewardCoins: 600, target: 1 },
  { id: "infinity_emperor", title: "Infinity Breaker", desc: "Defeat the Level 75 Final Boss: Infinity Emperor.", icon: "🔱", rarity: "legendary", rewardCoins: 1000, target: 1 },
  { id: "weakpoint_crit", title: "Bullseye Striker", desc: "Land a 3× Critical Hit on a Boss Weak-Point cell.", icon: "🎯", rarity: "rare", rewardCoins: 140, target: 1 },
  { id: "weakpoint_10", title: "Precision Executioner", desc: "Hit 10 Boss Weak-Points across battles.", icon: "🏹", rarity: "epic", rewardCoins: 280, target: 10 },

  // ── Special Tiles & Mutators ────────────────────────────────────
  { id: "bomb_defuser", title: "Bomb Squad", desc: "Defuse 5 Countdown Bombs before detonation.", icon: "💣", rarity: "rare", rewardCoins: 160, target: 5 },
  { id: "bomb_expert", title: "Master EOD", desc: "Defuse 20 Countdown Bombs cleanly.", icon: "🧨", rarity: "epic", rewardCoins: 320, target: 20 },
  { id: "wildcard_alchemist", title: "Prism Alchemist", desc: "Merge 10 Chameleon Wildcard tiles.", icon: "🦎", rarity: "rare", rewardCoins: 160, target: 10 },
  { id: "wildcard_30", title: "Chameleon Lord", desc: "Merge 30 Chameleon Wildcard tiles.", icon: "🌈", rarity: "epic", rewardCoins: 300, target: 30 },
  { id: "portal_hopper", title: "Rift Jumper", desc: "Warp tiles through Linked Portals 10 times.", icon: "🌀", rarity: "rare", rewardCoins: 150, target: 10 },
  { id: "portal_30", title: "Dimensional Traveler", desc: "Warp tiles through Portals 30 times.", icon: "🕳️", rarity: "epic", rewardCoins: 290, target: 30 },
  { id: "vortex_survivor", title: "Gravity Bender", desc: "Score 1,000+ in Vortex Gravity mutator mode.", icon: "🌪️", rarity: "rare", rewardCoins: 180, target: 1 },
  { id: "conveyor_runner", title: "Factory Foreman", desc: "Score 1,000+ in Conveyor Belt mutator mode.", icon: "🏭", rarity: "rare", rewardCoins: 180, target: 1 },
  { id: "arena_tactician", title: "Arena Architect", desc: "Win or reach 256+ on a Cross or Donut Arena.", icon: "💠", rarity: "rare", rewardCoins: 170, target: 1 },

  // ── Grid Sizes & Game Modes ─────────────────────────────────────
  { id: "pocket_master", title: "Pocket Genius", desc: "Forge a 256+ tile on a tight 3×3 grid.", icon: "🧩", rarity: "epic", rewardCoins: 200, target: 1 },
  { id: "pocket_512", title: "Micro Miracle", desc: "Forge a 512+ tile on a 3×3 grid!", icon: "🔬", rarity: "legendary", rewardCoins: 500, target: 1 },
  { id: "spacious_5x5", title: "Five-by-Five Ace", desc: "Reach 2024 on a 5×5 grid.", icon: "🟦", rarity: "rare", rewardCoins: 150, target: 1 },
  { id: "colossus_6x6", title: "Colossus Master", desc: "Reach 4096 on a massive 6×6 grid.", icon: "🟩", rarity: "epic", rewardCoins: 300, target: 1 },
  { id: "obstacle_dodger", title: "Rock Climber", desc: "Reach 1024+ with 3 rock obstacles on the board.", icon: "🪨", rarity: "epic", rewardCoins: 250, target: 1 },
  { id: "daily_champion", title: "Daily Champion", desc: "Complete and win a Seeded Daily Challenge.", icon: "📅", rarity: "epic", rewardCoins: 200, target: 1 },
  { id: "ghost_racer", title: "Ghost Chaser", desc: "Play a Ghost Duel or race against a Daily Rival Ghost.", icon: "👻", rarity: "common", rewardCoins: 120, target: 1 },
  { id: "time_survivor", title: "Chrono Survivor", desc: "Score 2,500+ points in Time Attack mode.", icon: "⏱️", rarity: "epic", rewardCoins: 220, target: 1 },
  { id: "time_legend", title: "Clockwork Legend", desc: "Score 6,000+ points in Time Attack mode.", icon: "⌛", rarity: "legendary", rewardCoins: 450, target: 1 },
  { id: "gauntlet_stage1", title: "Gauntlet Challenger", desc: "Clear Stage 1 of the Weekly 3-Stage Gauntlet.", icon: "🥉", rarity: "common", rewardCoins: 100, target: 1 },
  { id: "gauntlet_champion", title: "Gauntlet Champion", desc: "Conquer all 3 stages of the Weekly Gauntlet!", icon: "🏟️", rarity: "legendary", rewardCoins: 650, target: 1 },

  // ── Companions, Skill Tree, Mystery Boxes & Tools ───────────────
  { id: "companion_ult", title: "Spirit Bond", desc: "Unleash your Grid Companion's Ultimate Skill.", icon: "🦊", rarity: "common", rewardCoins: 100, target: 1 },
  { id: "companion_ult_10", title: "Guardian Commander", desc: "Activate Companion Ultimates 10 times.", icon: "🐉", rarity: "epic", rewardCoins: 280, target: 10 },
  { id: "companion_collector", title: "Menagerie Keeper", desc: "Unlock 3 or more Grid Companions.", icon: "🦉", rarity: "epic", rewardCoins: 300, target: 3 },
  { id: "skill_upgrade_1", title: "Lab Initiate", desc: "Purchase your first permanent Skill Tree upgrade.", icon: "🧬", rarity: "common", rewardCoins: 80, target: 1 },
  { id: "skill_upgrade_5", title: "Cybernetic Mastery", desc: "Unlock 5 total Skill Tree node levels.", icon: "🔬", rarity: "epic", rewardCoins: 300, target: 5 },
  { id: "mystery_first", title: "Curious Opener", desc: "Open your first Mystery Box.", icon: "🎁", rarity: "common", rewardCoins: 75, target: 1 },
  { id: "mystery_10", title: "Loot Hoarder", desc: "Open 10 Mystery Boxes.", icon: "📦", rarity: "rare", rewardCoins: 200, target: 10 },
  { id: "mystery_25", title: "Treasure Sovereign", desc: "Open 25 Mystery Boxes.", icon: "💎", rarity: "legendary", rewardCoins: 450, target: 25 },
  { id: "board_crate_5", title: "Crate Smasher", desc: "Pop 5 Mystery Crate tiles directly on the board.", icon: "🪅", rarity: "rare", rewardCoins: 150, target: 5 },

  // ── Economy, Studio, AI & Social ────────────────────────────────
  { id: "puzzle_architect", title: "Puzzle Architect", desc: "Design and launch your own custom puzzle in Puzzle Studio.", icon: "🛠️", rarity: "common", rewardCoins: 100, target: 1 },
  { id: "style_collector", title: "Style Collector", desc: "Unlock 2 or more Tile Skins or Particle Themes in the Shop.", icon: "🎨", rarity: "rare", rewardCoins: 180, target: 2 },
  { id: "coin_tycoon", title: "Golden Hoarder", desc: "Accumulate 1,000+ coins in your wallet at one time.", icon: "🪙", rarity: "rare", rewardCoins: 150, target: 1 },
  { id: "coin_mogul", title: "Vault Sovereign", desc: "Accumulate 5,000+ coins in your wallet at one time.", icon: "💰", rarity: "legendary", rewardCoins: 500, target: 1 },
  { id: "ai_student", title: "Grandmaster Student", desc: "Consult the AI Coach Hint Engine 5 times.", icon: "🤖", rarity: "common", rewardCoins: 90, target: 5 },
  { id: "victory_card_png", title: "Hall of Fame", desc: "Export a shareable PNG Victory Card.", icon: "🖼️", rarity: "common", rewardCoins: 100, target: 1 },
  { id: "powerup_user", title: "Tactical Operator", desc: "Use Hammer, Swapper, or Thaw 5 times.", icon: "🔨", rarity: "common", rewardCoins: 90, target: 5 },
];

const STORAGE_KEY = "puzzle2024-achievements-v1";

export function loadAchievementProgress(): AchievementProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        progress: parsed.progress || {},
        unlockedAt: parsed.unlockedAt || {},
      };
    }
  } catch {}
  return { progress: {}, unlockedAt: {} };
}

export function saveAchievementProgress(data: AchievementProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

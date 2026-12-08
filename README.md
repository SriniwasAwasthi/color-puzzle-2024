<div align="center">

# ⚡ Color Puzzle 2024 (Cyber Arcade Web Platform)

**An offline-first, multi-mode 2024 sliding-puzzle gaming platform featuring a 75-level RPG Campaign, Boss Battles, Custom Level Studio, Soft Jazz Web Audio Synthesizer, and AI Coach—built with React 18, TypeScript, Tailwind CSS v4, and Vite.**

[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Web Audio](https://img.shields.io/badge/Audio-Soft_Jazz_Web_Audio_Synth-EC4899?style=for-the-badge&logo=musicbrainz&logoColor=white)](src/hooks/useMusic.ts)

[Features](#-key-features--technical-novelty) • [Application Showcase](#-application-showcase--ui-tour) • [Architecture](#-system-architecture) • [Setup Guide](#-step-by-step-implementation--setup-guide) • [How to Use](#-how-to-use--interactive-workflows) • [Project Structure](#-project-structure) • [Tech Stack](#-tech-stack) • [Verification](#-verification--testing) • [Contributing](#-contributing) • [License](#-license)

</div>

---

## 📖 Overview

**Color Puzzle 2024** evolves the classic sliding-number puzzle into a complete, zero-backend, offline-ready Cyber Arcade web platform. Engineered for desktop browsers as well as responsive touch viewports, every major workflow is separated into seven dedicated sections—**Game**, **Maps**, **Studio**, **Shop**, **Skills**, **Daily**, and **Gauntlet**—accessible from a sticky top navigation bar on desktop and a gesture-safe bottom thumb dock on mobile.

Rather than relying on external media assets or mandatory remote APIs, the entire application synthesizes its **Soft Jazz Lounge** music and **432 Hz SFX Synth Packs** in real time via the Web Audio API, runs an **AI Hint Coach** inside a dedicated Web Worker (`aiHint.worker.ts`), renders shareable **PNG Victory Cards** on HTML5 Canvas, and persists all player progression directly in `localStorage`.

---

## ✨ Key Features & Technical Novelty

- 🎛️ **7 Dedicated Platform Sections & Adaptive Layout:**
  - Clean navigation across **Game**, **Maps**, **Studio**, **Shop**, **Skills**, **Daily**, and **Gauntlet** (`AppNav.tsx`) with dark/light theme support, `overscroll-behavior: none` swipe stability, and touch gesture controls (`useSwipe.ts`).
- 🗺️ **75-Stage Campaign & 8 Boss Encounters:**
  - Three chapters (*Sanctuary* `1–25`, *Ascension* `26–50`, *Infinity* `51–75`) spanning `3×3`, `4×4`, `5×5`, and `6×6` grids, featuring **Obstacles (🪨)**, **Frozen Tiles (❄️)**, **Countdown Bombs (💣)**, **Magnets (🧲)**, **Double-Score Tiles (✨)**, **Prism Wildcards (🦎)**, **Warp Portals (🌀)**, **Mystery Crates (🎁)**, and **8 Bosses** (*Frost Warden, Obsidian Golem, Chrono Bomber, Vortex Titan, Prism Sovereign, Nebula Hydra, Quantum Core, Infinity Emperor*) with telegraphed attacks and **3× Critical Weak-Points (🎯)**.
- 🌪️ **Board Mutators & Time Attack:**
  - Customize Free Play grids (`3×3` to `6×6`, `0–3` obstacles) with **Vortex** (rotates the grid), **Conveyor** (directional belt shifts), **Cross** / **Donut** arena blockers, or **Time Attack** mode.
- 🤖 **AI Hint Coach (Web Worker) & Live AI Rival Ghost:**
  - Non-blocking background Web Worker (`aiHint.worker.ts`) with synchronous fallback evaluates empty space, monotonicity, and merge opportunities to suggest the best move (`⬆️ ⬇️ ⬅️ ➡️`) with a confidence score.
  - Seeded **Daily Challenge** includes a live **AI Rival Ghost** (`GhostBoard.tsx`) displaying step-by-step pace, score lead/deficit, and an expandable live board view.
- 🛠️ **Puzzle Studio (Custom Level Designer):**
  - Paint custom `3×3` to `6×6` boards with numbered tiles (`2–64`), rocks, frozen/magnet/2×/bomb/wildcard/crate cells, and paired warp portals, then save locally (`useSavedPuzzles.ts`) or play immediately.
- 🛍️ **Cyber Arcade Shop, 17 Tile Skins, 4 Particle FX & Mystery Vault:**
  - Purchase **Sledge Hammer (🔨)**, **Tile Swapper (🧲)**, and **Glacier Thaw (🔥)** boosters.
  - Unlock **17 Tile Skins** (*Classic Gloss, Neon Cyber, Liquid Glass, Retro Arcade, Cosmic Gems, Matrix Code, Holo Prism, Obsidian Gold, Magma Core, Glacier Frost, Sakura Silk, Brass Clockwork, Synthwave 84, Celestial Zodiac, Ink & Paper, PCB Circuit, Solar Aurora*) and **4 Merge Particle FX** (*Soft Glow, Electric Sparks, Pulse Rings, Prism Burst*).
  - Open **Daily, Match, Achievement, Boss, and Gauntlet Mystery Boxes** individually or all at once with **Collect All**.
- 🧬 **Skills & Abilities Lab + 4 Grid Companions:**
  - Upgrade **6 passive skills** (*Vault Expansion, Lucky Spawns, Bomb Defusal Kit, Fever Sustain, Spirit Synergy, Treasure Hunter*) with coins.
  - Collect and equip **4 Grid Companions** (*Ember Fox* — **Solar Surge**, *Cyber Owl* — **Prism Transmute**, *Frost Penguin* — **Polar Purge**, *Star Dragon* — **Meteor Breath**) whose merge-charged ultimates trigger tactical board effects.
- 🎷 **Soft Jazz Lounge & 432 Hz Audio Studio:**
  - Four procedural Web Audio soft-jazz tracks (*Midnight Rhodes* `64 BPM`, *Velvet Lounge* `58 BPM`, *Rainy Café* `62 BPM`, *Autumn Bossa* `74 BPM`) paired with 4 switchable 432 Hz SFX packs (*Crystal Marimba, Warm Lo-Fi, Retro 8-Bit, Zen Bowls*) and independent volume sliders.
- 🏆 **81 Achievements, 3-Tier Daily Quests, Weekly Gauntlet & Analytics:**
  - Unlock **81 achievements**, complete rerollable **Daily Quests**, survive the **Weekly 3-Stage Gauntlet**, inspect moves frame-by-frame in the **Move Analyzer & Replay Modal**, track stats with **Recharts Career Analytics**, and download **PNG Victory Cards**.

---

## 🖼️ Application Showcase & UI Tour

### 🎮 Main Playable Board & Tactical HUD
![Main Game Interface](Image/Game.png)
> **Playable Puzzle Interface**: Combines live Score/Best cards, Grid & Mutator selectors (`3×3`–`6×6`, Obstacles, Vortex, Conveyor, Cross, Donut), the active Grid Companion ultimate bar, and the 4-tool tactical dock (`🔨`, `🧲`, `🔥`, `💡 Hint`).

### 🎷 Soft Jazz Lounge & 432 Hz Audio Studio
![Soft Jazz Audio Studio Popover](Image/AudioStudio.png)
> **Audio Studio Popover**: Real-time Web Audio synthesizer offering four smooth jazz lounge grooves (*Midnight Rhodes, Velvet Lounge, Rainy Café, Autumn Bossa*), four 432 Hz SFX synth packs, and independent Music/SFX volume sliders.

### 🗺️ World Map & 75-Level Boss Campaign
![World Map and Boss Stages](Image/Maps.png)
> **Campaign Progression**: Filterable 75-level progression path across 3 chapters and 8 Bosses, displaying tile goals, grid sizes, move limits, active board hazards, and coin rewards.

### 🛠️ Puzzle Studio (Custom Board Painter)
![Puzzle Studio Level Designer](Image/Studio.png)
> **Puzzle Studio**: Interactive board painter supporting custom grid sizes, tile numbers, hazards (`Rock`, `Ice`, `Mag`, `Bomb`, `Wild`, `Crate`), paired `Portal` cells, move limits, and local library management.

### 🛍️ Cyber Arcade Shop & Tile Skins
![Shop Power-Ups](Image/Shop.png)
![Shop Tile Skins](Image/ShopSkins.png)
> **Shop & Customization Armory**: Spend earned coins on tactical board tools, unlock 17 distinct tile skins, switch merge particle effects, adopt companions, or open queued Mystery Boxes inside the Vault.

### 🧬 Skills & Abilities Lab
![Skills and Abilities Lab](Image/Skills.png)
> **Permanent Skill Tree**: Displays live passive stat modifiers (*Undo Vault, 4-Tile Rate, Bomb Fuse, Fever Bonus, Spirit Cost, Loot Bonus*) alongside multi-rank upgrades like **Bomb Defusal Kit** and **Lucky Spawns**.

### 📅 Daily Seeded Challenge, Quests & 81 Achievements
![Daily Challenge and Quests](Image/Daily.png)
> **Daily Hub**: Features today's synchronized seeded puzzle, **AI Rival Ghost** toggle, daily streak tracker, free Daily Mystery Box, 3-tier rerollable quests, and filterable 81-achievement tracking.

### 🏟️ Weekly 3-Stage Gauntlet & Analytics
![Weekly 3-Stage Gauntlet](Image/Gauntlet.png)
> **Competitive Gauntlet**: Rotating weekly 3-stage survival ladder carrying Coins and Power-Ups across escalating boards up to the Stage 3 Boss, paired with Recharts career analytics and Top-5 leaderboard.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client_Layer ["Client UI Layer"]
        Nav["AppNav and Mobile Dock"] --> Sections["7 Dedicated Platform Sections"]
        Sections --> BoardUI["Board and Tile Renderer"]
        Sections --> AudioUI["Audio Studio Popover"]
    end

    subgraph Engine_Layer ["Core Game and Audio Engines"]
        Logic["Grid Physics and Special Tiles Engine"]
        Meta["Campaign, Skills, Companions and Vault Hooks"]
        Audio["Web Audio Soft Jazz and 432 Hz Synth"]
        Worker["AI Hint Web Worker"]
    end

    subgraph Storage_Layer ["Client Persistence"]
        LS["Browser LocalStorage"]
    end

    BoardUI -->|"Swipe or Key Input"| Logic
    BoardUI -->|"Evaluate Board"| Worker
    Logic -->|"Merges and Cleared Levels"| Meta
    Logic -->|"Audio Triggers"| Audio
    Meta -->|"Save Progress"| LS
```

---

## 🚀 Step-by-Step Implementation & Setup Guide

Anyone downloading the ZIP or cloning this repository can run the full web application locally with zero external API keys.

### Step 1: Prerequisites
- **[Node.js](https://nodejs.org/)** `v18.0.0` or higher (`npm` included)
- **Git** (optional if downloading the repository ZIP)

### Step 2: Clone or Extract the Repository
```bash
git clone https://github.com/SriniwasAwasthi/color-puzzle-2024.git
cd color-puzzle-2024
```
*(Or download the ZIP from GitHub, extract it, and open a terminal inside the project directory.)*

### Step 3: API Keys & Environment Variables
- **No API keys are required.** All game modes, AI Hints, Soft Jazz synthesis, and local progression run completely client-side.
- Optional Supabase sync (`src/lib/database.ts`) stays inactive unless you choose to define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env.local` file.

### Step 4: Install Dependencies
```bash
npm install
```

### Step 5: Launch the Application
- **Development Server (Hot Reload, accessible on local network):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:5173/` in your browser.
- **Production Build & Local Preview:**
  ```bash
  npm run build
  npm run serve
  ```

---

## 💡 How to Use & Interactive Workflows

1. **Core Controls:**
   - **Desktop:** Use `Arrow Keys` or `W / A / S / D` to slide tiles, and `Ctrl+Z` (or **⟲ Undo**) to step back.
   - **Touch / Mobile:** Swipe anywhere on the board in any direction; use the bottom navigation bar to switch sections.
2. **Audio Studio:** Click **🎵** in the top bar to select any of the 4 Soft Jazz tracks, switch 432 Hz SFX synth packs, or adjust Music and SFX volume sliders (or **🔊 / 🔇** to mute).
3. **Campaign Bosses & Special Tiles:**
   - Merge into adjacent **❄️ Frozen** tiles or use **🔥 Thaw** to unlock ice.
   - Merge **💣 Countdown Bombs** with matching tiles (or **🦎 Prism Wildcards**) before the counter hits `0`; upgrade **Bomb Defusal Kit** in **Skills** for `+1` extra fuse turn per level.
   - Trigger merges on **🎯 Weak-Point** cells during Boss fights to deal **3× Critical Damage**.
4. **Victory Cards & Replay Analysis:** After any finished run, tap **📊 Analyze Run** to scrub through recorded moves and turning points, or **🖼️ PNG Card** to export a shareable summary image.

---

## 📂 Project Structure

```text
color-puzzle-2024/
├── Image/                          # Showcase screenshots displayed in README.md
├── public/                         # PWA manifest, favicon.svg, offline service worker
├── src/
│   ├── components/
│   │   ├── sections/               # Dedicated section views: Maps, Studio, Shop, Skills, Daily, Gauntlet
│   │   ├── AppNav.tsx              # Responsive desktop header, Audio Studio popover & mobile bottom dock
│   │   ├── Board.tsx               # Swipeable board, portals, conveyors, boss markers & particles
│   │   ├── BossHud.tsx             # Boss HP bar, countdown timer & crit feedback
│   │   ├── CompanionWidget.tsx     # Active companion charge bar & ultimate trigger
│   │   ├── GameOverlay.tsx         # Victory / Defeat summary, share & PNG export triggers
│   │   ├── GhostBoard.tsx          # AI Rival Ghost live mini-board + expandable snapshot view
│   │   ├── HowToPlay.tsx           # Quick-start guide popover
│   │   ├── MergeParticles.tsx      # Canvas particle effects (Sparks, Shockwave, Confetti)
│   │   ├── ReplayAnalyzerModal.tsx # Move-by-move run inspector
│   │   ├── StatsDashboardModal.tsx # Recharts score trends & directional analytics
│   │   └── Tile.tsx                # Skin-aware tile renderer + compact & mini modes
│   ├── context/ThemeContext.tsx    # Dark / Light mode persistence
│   ├── game/
│   │   ├── achievements.ts         # 81 achievement definitions & progress persistence
│   │   ├── aiHeuristic.ts          # Heuristic evaluator powering Hints & Rival Ghost
│   │   ├── companions.ts           # 4 collectible Grid Companions & ultimates
│   │   ├── cosmetics.ts            # 17 Tile Skins & 4 Particle FX themes
│   │   ├── levels.ts               # 75 Campaign stages & 8 Boss configurations
│   │   ├── logic.ts                # Core grid engine (slides, merges, special tiles, mutators)
│   │   ├── mysteryBox.ts           # Mystery Box rarity tables & reward generator
│   │   └── skillTree.ts            # 6 upgradeable permanent passive skills
│   ├── hooks/                      # Stateful hooks (useGame, useMusic, useSounds, useSwipe, etc.)
│   ├── pages/Game.tsx              # Main orchestrator connecting board, sections & modals
│   ├── utils/
│   │   ├── seededRandom.ts         # Deterministic daily/gauntlet PRNG & ghost encoder
│   │   └── victoryCard.ts          # Canvas Victory/Run PNG generator
│   └── workers/aiHint.worker.ts    # Off-thread Web Worker for AI Hint evaluation
├── index.html                      # Responsive viewport setup & entry HTML
├── package.json                    # Scripts and dependencies
├── tsconfig.json                   # Strict TypeScript compiler config
└── vite.config.ts                  # Vite bundler & Tailwind v4 configuration
```

---

## 🛠️ Tech Stack

- **Frontend / Client:** [React 18](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/), [Recharts](https://recharts.org/)
- **Game Audio & Physics:** Pure Web Audio API (Soft Jazz Lounge & 432 Hz Synth Packs), HTML5 Canvas Particles, Web Workers (`aiHint.worker.ts`)
- **Database & Persistence:** Client-side `localStorage` (offline-first, zero required external backend; optional Supabase adapter in `src/lib/database.ts`)
- **Bundler & Tooling:** [Vite 5](https://vite.dev/)

---

## 🧪 Verification & Testing

Run TypeScript type checking and build the production web bundle:

```bash
npm run typecheck
npm run build
```

---

## 🤝 Contributing

Contributions and visual polish ideas are always welcome:

1. **Fork** the repository on GitHub.
2. **Create** a feature branch: `git checkout -b feat/your-feature`
3. **Commit** your changes cleanly: `git commit -m "Add your feature"`
4. **Push** to your branch: `git push origin feat/your-feature`
5. **Open a Pull Request** describing your changes and verification steps.

---

## 📄 License

This project is licensed under the **MIT License** — see the [`LICENSE`](LICENSE) file for details.

---

## 💖 Thank You for Exploring Color Puzzle 2024!

> *"Great software blends clean architecture with playful craft—turning every swipe, sound, and animation into an intentional experience."*

- ⭐ **Enjoyed this project?** Consider giving this repository a **Star** on GitHub!
- 🌐 **LinkedIn:** [sriniwas-awasthi](https://www.linkedin.com/in/sriniwas-awasthi/)
- 💻 **GitHub:** [@SriniwasAwasthi](https://github.com/SriniwasAwasthi)
- 📧 **Email:** [sriawasthi164@gmail.com](mailto:sriawasthi164@gmail.com)

<div align="center">
  <sub>Crafted with passion by <b>Sriniwas Awasthi</b> • Built with React, TypeScript & Web Audio API</sub>
</div>

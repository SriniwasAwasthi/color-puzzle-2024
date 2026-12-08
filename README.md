<div align="center">

# ⚡ Color Puzzle 2024 (Cyber Arcade Platform & Native Android APK)

**An offline-first, multi-mode 2024/2048 strategy gaming platform with a 75-level RPG Campaign, Boss Battles, Custom Level Studio, Soft Jazz Web Audio Synthesizer, and a native Kotlin Android APK.**

[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Android](https://img.shields.io/badge/Android-Native_APK_(API_24%E2%80%9336)-3DDC84?style=for-the-badge&logo=android&logoColor=black)](android/)
[![Web Audio](https://img.shields.io/badge/Audio-Soft_Jazz_Web_Audio_Synth-EC4899?style=for-the-badge&logo=musicbrainz&logoColor=white)](src/hooks/useMusic.ts)

[Features](#-key-features--technical-novelty) • [Application Showcase](#-application-showcase--ui-tour) • [Architecture](#-system-architecture) • [Setup Guide](#-step-by-step-implementation--setup-guide) • [How to Use](#-how-to-use--interactive-workflows) • [Project Structure](#-project-structure) • [Tech Stack](#-tech-stack) • [Verification](#-verification--testing) • [Contributing](#-contributing) • [License](#-license)

</div>

---

## 📖 Overview

**Color Puzzle 2024** evolves the classic sliding-number puzzle into a complete, zero-backend, offline-ready Cyber Arcade gaming platform. Designed for desktop browsers and tuned specifically for high-refresh AMOLED mobile displays (such as 20:9 Android 14 devices), every screen splits cleanly into seven dedicated platform sections—**Game**, **Maps**, **Studio**, **Shop**, **Skills**, **Daily**, and **Gauntlet**—reachable through a top navigation bar on desktop and a safe-area bottom thumb dock on mobile.

Rather than relying on remote media servers or paid backends, the entire application synthesizes its **Soft Jazz Lounge** music and **432 Hz SFX Synth Packs** in real time via the Web Audio API, runs an **Expectimax-style AI Hint Coach** inside a dedicated Web Worker, renders **Victory Share Cards** on HTML5 Canvas, and persists all progression locally in browser/WebView storage. It also ships with a lightweight native Kotlin Android shell (`android/`) powered by `WebViewAssetLoader` for standalone offline APK installation with zero Internet permission required.

---

## ✨ Key Features & Technical Novelty

- 🎛️ **7 Dedicated Platform Sections & Responsive Mobile Dock:**
  - Seamless routing across **Game**, **Maps**, **Studio**, **Shop**, **Skills**, **Daily**, and **Gauntlet** (`AppNav.tsx`) with AMOLED dark/light themes, safe-area inset handling, `overscroll-behavior: none` anti-pull-to-refresh protection, and a `20px` high-refresh touch swipe recognizer (`useSwipe.ts`).
- 🗺️ **75-Stage Campaign & 8 Boss Encounters:**
  - Three chapters (*Sanctuary*, *Ascension*, *Infinity*) spanning `3×3`, `4×4`, `5×5`, and `6×6` grids, featuring **Obstacles (🪨)**, **Frozen Ice (❄️)**, **Countdown Bombs (💣)**, **Magnets (🧲)**, **Double-Score Tiles (✨)**, **Prism Wildcards (🦎)**, **Warp Portals (🌀)**, **Mystery Crates (🎁)**, and **8 Bosses** with telegraphed attacks and **3× Critical Weak-Points (🎯)**.
- 🌪️ **Board Mutators & Time Attack:**
  - Customize Free Play boards with **Vortex** (rotates the grid every 5 moves), **Conveyor** (shifts tiles along directional belts), **Cross** / **Donut** arena blockers, or **Time Attack** countdown pressure.
- 🤖 **AI Hint Coach (Web Worker) & Live AI Rival Ghost:**
  - Non-blocking background Web Worker (`aiHint.worker.ts`) with synchronous fallback evaluates monotonicity, empty space, and merge potential to highlight the best move (`⬆️ ⬇️ ⬅️ ➡️`) with confidence percentage.
  - Seeded **Daily Challenge** includes a live **AI Rival Ghost** (`GhostBoard.tsx`) displaying side-by-side step progression, score lead/deficit, and an expandable live snapshot board.
- 🛠️ **Puzzle Studio (Custom Level Designer):**
  - Paint custom `3×3` to `6×6` boards with numbered tiles, rocks, frozen/magnet/2×/bomb/wildcard/crate cells, and paired warp portals, then save locally (`useSavedPuzzles.ts`) or play immediately.
- 🛍️ **Cyber Arcade Shop, 17 Tile Skins, 4 Particle FX & Mystery Vault:**
  - Stock up on **Sledge Hammer (🔨)**, **Tile Swapper (🧲)**, and **Glacier Thaw (🔥)** tactical boosters.
  - Unlock **17 visual Tile Skins** (*Classic Gloss, Neon Cyber, Liquid Glass, Retro Arcade, Cosmic Gems, Matrix Code, Holo Prism, Obsidian Gold, Magma Core, Glacier Frost, Sakura Silk, Brass Clockwork, Synthwave 84, Celestial Zodiac, Ink & Paper, PCB Circuit, Solar Aurora*) and **4 Merge Particle FX**.
  - Crack **Daily, Match, Achievement, Boss, and Gauntlet Mystery Boxes** individually or all at once via **Collect All**.
- 🧬 **Skills & Abilities Lab + 5 Grid Companions:**
  - Upgrade **6 passive skills** (*Vault Expansion, Lucky Spawns, Bomb Defusal Kit, Fever Sustain, Spirit Synergy, Treasure Hunter*) with coins, and equip **5 companions** (*Ember Fox, Frost Owl, Magnet Lynx, Volt Gecko, Chrono Phoenix*) whose merge-charged ultimates turn tight boards around.
- 🎷 **Soft Jazz Lounge & 432 Hz Audio Studio:**
  - Four procedural Web Audio soft-jazz tracks (*Midnight Rhodes, Velvet Lounge, Rainy Café, Autumn Bossa*) paired with 4 switchable SFX packs (*Crystal Marimba, Warm Lo-Fi, Retro 8-Bit, Zen Bowls*) and independent volume sliders.
- 🏆 **81 Achievements, 3-Tier Daily Quests, Weekly Gauntlet & Analytics:**
  - Track 81 tiered achievements, complete rerollable Daily Quests, climb a rotating **Weekly 3-Stage Gauntlet**, inspect runs frame-by-frame in the **Move Analyzer & Replay Modal**, view **Recharts Career Stats**, and export **PNG Victory Cards**.
- 📱 **Native Offline Android APK Shell (`android/`):**
  - Lightweight Kotlin `ComponentActivity` + `WebViewAssetLoader` serving Vite bundles over `https://appassets.androidplatform.net/` with zero `INTERNET` permission, MediaStore PNG export (`AndroidBridge.savePng`), merge haptics (`VIBRATE`), and Android 14 back-gesture navigation.

---

## 🖼️ Application Showcase & UI Tour

### 🎮 Main Playable Board & Tactical HUD
![Main Game Interface](Image/Game.png)
> **Playable Puzzle Interface**: Combines live Score/Best cards, Grid & Mutator selectors (`3×3`–`6×6`, Obstacles, Vortex, Conveyor, Cross, Donut), the active Grid Companion ultimate bar, and the 4-tool tactical dock (`🔨`, `🧲`, `🔥`, `💡 Hint`).

### 🎷 Soft Jazz Lounge & 432 Hz Audio Studio
![Soft Jazz Audio Studio Popover](Image/AudioStudio.png)
> **Audio Studio Popover**: Real-time Web Audio synthesizer offering four smooth jazz lounge grooves (*Midnight Rhodes, Velvet Lounge, Rainy Café, Autumn Bossa*), four 432 Hz SFX synth packs, and live Music/SFX volume sliders.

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
    subgraph Client_Layer ["Client UI Layer (React 18 + Tailwind CSS v4)"]
        Nav["🧭 AppNav & Mobile Dock"] --> Sections["📱 7 Platform Sections (Game, Maps, Studio, Shop, Skills, Daily, Gauntlet)"]
        Sections --> BoardUI["🧩 Board & Tile Renderer (17 Skins + Canvas Particles)"]
        Sections --> AudioUI["🎷 Audio Studio & HowToPlay Popovers"]
    end

    subgraph Engine_Layer ["Core Game, Meta & Audio Engines (TypeScript)"]
        Logic["⚙️ Pure Grid Engine (logic.ts: Slide, Merge, Portals, Conveyors, Bombs)"]
        Meta["🧬 Progression Hooks (Campaign, Skills, Companions, Quests, 81 Achievements, Vault)"]
        Audio["🎹 Web Audio Synthesizers (useMusic.ts & useSounds.ts)"]
        Worker["🧠 AI Hint Web Worker (aiHint.worker.ts + aiHeuristic.ts)"]
    end

    subgraph Persistence_Runtime ["Storage & Runtime Environments"]
        LS["💾 LocalStorage Save State (Zero Required Backend)"]
        Android["🤖 Native Android APK (Kotlin + WebViewAssetLoader + MediaStore PNG Bridge)"]
    end

    BoardUI -->|"Swipe / Key / Tool Events"| Logic
    BoardUI -->|"Async Best Move"| Worker
    Logic -->|"Merge & Clear Events"| Meta
    Logic -->|"Note & Chord Triggers"| Audio
    Meta --> LS
    Client_Layer -->|"Offline Bundle (dist/public)"| Android
```

---

## 🚀 Step-by-Step Implementation & Setup Guide

Anyone downloading or cloning this repository can run the full web platform locally in under 2 minutes with zero external API keys.

### Step 1: Prerequisites
- **[Node.js](https://nodejs.org/)** `v18.0.0` or higher (tested with `npm`)
- **Git** (optional if downloading the repository ZIP)
- **For Android APK builds only:** JDK 17+ / JDK 21 and Android SDK (`platforms/android-36`, `build-tools/36.0.0`)

### Step 2: Clone or Extract the Repository
```bash
git clone https://github.com/SriniwasAwasthi/color-puzzle-2024.git
cd color-puzzle-2024
```
*(Or download the ZIP from GitHub, extract it, and open a terminal inside the project folder.)*

### Step 3: API Keys & Environment Variables
- **No API keys are required.** The entire game, AI Coach, Soft Jazz synthesizer, and progression system work 100% locally offline.
- Optional cloud sync (`src/lib/database.ts`) is automatically inactive unless you choose to define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env.local` file.

### Step 4: Install Dependencies
```bash
npm install
```

### Step 5: Launch the Web Application
- **Development Server (Hot Reload, LAN accessible):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:5173/` in your browser (or your machine's LAN IP from a phone on the same Wi-Fi).
- **Production Build & Preview:**
  ```bash
  npm run build
  npm run serve
  ```

### Step 6: Build the Offline Android APK (Optional)
1. Build the production web assets and copy them into the Android assets directory:
   ```bash
   npm run build
   ```
   Copy everything inside `dist/public/` into `android/app/src/main/assets/`.
2. *(Optional)* Configure `android/local.properties` with your `sdk.dir` path and `android/keystore.properties` if signing with a custom release keystore (falls back cleanly to Android debug signing if omitted).
3. Compile the APK from inside `android/`:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   Output APK path: `android/app/build/outputs/apk/release/app-release.apk`.

---

## 💡 How to Use & Interactive Workflows

1. **Core Controls:**
   - **Desktop:** Use `Arrow Keys` or `W / A / S / D` to slide tiles, and `Ctrl+Z` (or **⟲ Undo**) to step back.
   - **Mobile / Touch:** Swipe anywhere on the board in any direction; tap the bottom dock to jump across sections.
2. **Audio Studio:** Tap **🎵** in the header to pick a Soft Jazz track, switch SFX synth packs, or adjust Music/SFX sliders (or **🔊 / 🔇** to mute).
3. **Campaign Bosses & Special Tiles:**
   - Merge into adjacent **❄️ Frozen** tiles or use **🔥 Thaw** to unlock ice.
   - Merge **💣 Countdown Bombs** with matching tiles (or **🦎 Prism Wildcards**) before the counter hits `0`; upgrade **Bomb Defusal Kit** in **Skills** for `+1` extra fuse turn per level.
   - Trigger merges on **🎯 Weak-Point** cells during Boss fights to deal **3× Critical Damage**.
4. **Victory Cards & Replay Analysis:** After any finished run, tap **📊 Analyze Run** to scrub through moves and peak turning points, or **🖼️ PNG Card** to save a shareable summary graphic.

---

## 📂 Project Structure

```text
color-puzzle-2024/
├── android/                        # Native Kotlin Android WebView wrapper (API 24–36)
│   ├── app/
│   │   ├── build.gradle.kts        # Android Gradle config + WebKit asset loader dependency
│   │   └── src/main/
│   │       ├── AndroidManifest.xml # Portrait lock, VIBRATE-only permission
│   │       ├── kotlin/.../MainActivity.kt  # WebViewAssetLoader, MediaStore PNG bridge, Back handler
│   │       └── res/                # Dark AMOLED theme & Cyber Arcade adaptive launcher icons
│   └── gradle/libs.versions.toml   # Gradle version catalog
├── Image/                          # Showcase screenshots used in README.md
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
│   │   ├── companions.ts           # 5 collectible Grid Companions & ultimates
│   │   ├── cosmetics.ts            # 17 Tile Skins & 4 Particle FX themes
│   │   ├── levels.ts               # 75 Campaign stages & 8 Boss configurations
│   │   ├── logic.ts                # Core grid engine (slides, merges, special tiles, mutators)
│   │   ├── mysteryBox.ts           # Mystery Box rarity tables & reward generator
│   │   └── skillTree.ts            # 6 upgradeable permanent passive skills
│   ├── hooks/                      # Stateful hooks (useGame, useMusic, useSounds, useSwipe, etc.)
│   ├── pages/Game.tsx              # Main orchestrator connecting board, sections & modals
│   ├── utils/
│   │   ├── seededRandom.ts         # Deterministic daily/gauntlet PRNG & ghost encoder
│   │   └── victoryCard.ts          # Canvas Victory/Run PNG generator + AndroidBridge hook
│   └── workers/aiHint.worker.ts    # Off-thread Web Worker for AI Hint evaluation
├── index.html                      # Mobile viewport-fit=cover setup & entry HTML
├── package.json                    # Scripts and dependencies
├── tsconfig.json                   # Strict TypeScript compiler config
└── vite.config.ts                  # Vite bundler & Tailwind v4 configuration
```

---

## 🛠️ Tech Stack

- **Frontend / Client:** [React 18](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/), [Recharts](https://recharts.org/)
- **Game Audio & Physics:** Pure Web Audio API (Soft Jazz Lounge & 432 Hz Synth Packs), HTML5 Canvas Particles, Web Workers (`aiHint.worker.ts`)
- **Database & Persistence:** Client-side `localStorage` (offline-first, zero required external backend; optional Supabase adapter in `src/lib/database.ts`)
- **Mobile Native Wrapper:** Kotlin + AndroidX Core / Activity / WebKit (`WebViewAssetLoader`), Gradle (`compileSdk 36`, `minSdk 24`, `targetSdk 35`)
- **Bundler & Tooling:** [Vite 5](https://vite.dev/)

---

## 🧪 Verification & Testing

Run TypeScript static type validation and build the production web bundle:

```bash
npm run typecheck
npm run build
```

*(For Android release packaging inside `android/`, run `./gradlew assembleRelease --no-daemon`.)*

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
  <sub>Crafted with passion by <b>Sriniwas Awasthi</b> • Built with React, TypeScript, Web Audio API & Kotlin</sub>
</div>

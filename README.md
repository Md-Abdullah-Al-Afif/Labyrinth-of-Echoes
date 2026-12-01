# মায়া-গোলকধাঁধা · Labyrinth of Echoes

A calm, non-violent, 100% frontend-only 3D maze exploration and puzzle adventure built with **React**, **TypeScript**, **Tailwind CSS**, **Three.js**, and **React Three Fiber**.

The entire application runs locally in the browser with **zero backend servers, zero databases, zero external APIs, and zero external asset URLs**. All 3D character meshes, environmental textures, sky domes, clue boards, procedural mazes, puzzle pools, and ambient music tracks are generated locally on the client.

---

## Table of Contents

1. [Core Features](#core-features)
2. [100-Stage Progression & Difficulty System](#100-stage-progression--difficulty-system)
3. [3D World, Avatars & Camera Mechanics](#3d-world-avatars--camera-mechanics)
4. [Controls](#controls)
5. [Audio Synthesizer](#audio-synthesizer)
6. [Project Architecture](#project-architecture)
7. [Tech Stack](#tech-stack)
8. [Local Development & Build](#local-development--build)

---

## Core Features

- **Bilingual Bengali–English Experience:** All HUD elements, setup controls, clue boards, 110 starting courtyards, and 110 puzzles are presented in clear Bengali and Bengali–English. Short-answer puzzles accept both Bengali and English answers (with punctuation and whitespace normalization).
- **Custom Player Name & Default Naming:** Players can type any custom name before starting. If left blank, the system automatically assigns a simple default (`user`, `user123`, `maze`, or `maze123`).
- **Sculpted 3D Avatars & Matching Live Thumbnails:** Six playable male and female avatars built from smooth, sculpted 3D geometry (`CapsuleGeometry`, `SphereGeometry`, `CylinderGeometry`, `TorusGeometry`, and procedural anime-style facial `CanvasTexture`). Selection cards render live offscreen 3D portrait snapshots directly from the actual in-game 3D models so previews match gameplay 1-to-1.
- **Scenic Setup Sanctuary:** The character selection screen places your chosen avatar on a sunlit outdoor stone dais surrounded by a sky dome, sun, distant hills, forest trees, carved stone columns, and glowing lanterns with full 360-degree drag-to-orbit inspection.
- **Automatic Clue Board Discovery:** Walking near any Clue Board in the maze automatically displays a readable floating Clue Card, records the clue as discovered, plays a gentle synthesized chime, and updates the 3D board texture with the clue text rendered directly on the board surface.
- **Automatic Exit Gate & Level Progression:** Approaching the Exit Gate automatically opens the gate challenge modal (no extra key press required). Answering correctly displays the stage-completion summary and advances smoothly to the next stage.
- **Client-Side Persistence (`localStorage`):** Saved progress lets you continue an ongoing run from the exact stage, clues collected, and used-ID history across browser refreshes, or reset and start fresh at any time.

---

## 100-Stage Progression & Difficulty System

- **Zero-Repeat Pool:** The local dataset contains **110 unique starting courtyards** (`START_NODES`) and **110 unique puzzles** (`PUZZLES`) across **5 domains** (`Science`, `Literature & Arts`, `Logic & Riddles`, `History & Culture`, `General`). Both `usedStartIds` and `usedPuzzleIds` are tracked in `RunState` so no puzzle or starting courtyard repeats within a 100-stage run.
- **Automatic Random Opening:** Stage 1 automatically picks a randomized starting courtyard and theme from a 10-node opening pool (`getStage10RandomOptions`).
- **Thematic Thread Chaining (`linkTag`):** Each puzzle and starting location shares one of 10 thematic threads (`optics`, `botany`, `astronomy`, `resonance`, `navigation`, `harmony`, `architecture`, `memory`, `chronicle`, `symmetry`). Completing Stage *N* prefers unused courtyards and puzzles matching that thematic thread for Stage *N+1*.
- **Escalating Priority-Weighted Curve (Stages 1–100):**
  - **Early Stages (1–25):** Difficulty Tiers `1–2`, heavily weighted (~78%) toward the player's chosen **Priority Domain**.
  - **Mid Stages (26–65):** Difficulty Tiers `2–4`, balanced (~45%) between the Priority Domain and other domains.
  - **Late Stages (66–100):** Difficulty Tiers `4–5`, broadened across all domains (~22% priority weight) for maximum variety.
  - **Smart Fallback:** Automatically widens difficulty bounds or draws from remaining unused domains if a specific slice is exhausted so a run never stalls.

---

## 3D World, Avatars & Camera Mechanics

- **Open-Air Natural & Architectural Mazes:** Instead of enclosing every corridor in tall boxes, the procedural maze generator (`src/lib/mazeGenerator.ts`) combines four distinct barrier styles (`tall-ruin`, waist-high `low-parapet`, botanical `hedge`, and `boulder` outcrops) with 34% loop braiding, instanced outer forest trees, distant rolling hills, and procedural sky domes (`sun`, clouds, or twilight stars).
- **Five Atmospheric Themes:**
  - *Sunlit Courtyard* (`sunlit-courtyard`)
  - *Stone Archive* (`stone-archive`)
  - *Twilight Garden* (`twilight-garden`)
  - *Ancient Ruins* (`ancient-ruins`)
  - *Open Gallery* (`minimalist-gallery`)
- **Character-Aligned Follow & First-Person POV Camera:** Turning left or right (`A`/`D`, Arrow keys, or dragging) rotates both the character's facing direction and the camera smoothly together. Walking forward (`W`/`↑`) always moves along your facing direction. Press `V` (or use the top HUD button) to switch instantly between **Over-the-Shoulder Chase View** and **First-Person POV**.
- **Collision & Anti-Clip Camera:** Circle-vs-grid collision resolution keeps movement smooth along walls and boulders, while raycast/step-back clipping (`clipCameraToMaze`) prevents tall walls from blocking your view.
- **Real-Time Radar Minimap:** Compact top-left canvas radar (`src/components/game/MazeRadar.tsx`) tracks maze corridors, undiscovered vs. collected clue boards, the exit gate, and your live heading arrow.

---

## Controls

| Action | Desktop Input | Touch / Mobile |
| --- | --- | --- |
| Move Forward / Backward | `W` / `S` or `↑` / `↓` | Left Virtual Thumbstick |
| Turn Character & Camera | `A` / `D` or `←` / `→` or Mouse Drag | Left Thumbstick Left/Right |
| Sprint | Hold `Shift` | Toggle **দৌড় (Sprint)** button |
| Jump | `Space` | Tap **লাফ (Jump)** button |
| Switch Camera (`Chase` / `POV`) | `V` or Top HUD Button | Top HUD Button |
| Zoom Camera (Chase Mode) | Mouse Scroll Wheel | — |
| Inspect Clue / Open Gate | Automatic on approach (or `E` / Click) | Automatic on approach (or Tap Prompt) |

On-screen touch controls activate automatically on touch devices and can also be toggled manually at any time inside **নিয়ন্ত্রণ (Controls)**.

---

## Audio Synthesizer

`src/lib/soundEngine.ts` synthesizes all background music and feedback tones locally using the browser's native audio graph (zero `.mp3`/`.wav` downloads):

- **4 Selectable Ambient Tracks (`Track 1` – `Track 4`):** Available directly on the Setup Screen before starting and via the compact bottom bar during gameplay, with Play/Pause, Mute, and Volume slider controls.
- **Synthesized Sound Effects:** Gentle chimes when discovering clues, harmonic arpeggios when unlocking stage gates, jump swooshes, and soft feedback tones for incorrect puzzle attempts.

---

## Project Architecture

```text
.
├── index.html                        # HTML entry point & Google Fonts (Outfit, DM Sans, JetBrains Mono, Noto Sans Bengali)
├── package.json                      # Vite, React 19, Three.js, R3F, Tailwind CSS v4 dependencies & scripts
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite build & Tailwind plugin configuration
└── src
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind CSS v4 entry & custom scrollbar styles
    ├── App.tsx                       # Main application state, run lifecycle, auto-clue & auto-gate orchestration
    ├── data
    │   ├── characters.ts             # 6 playable male/female character definitions & color palettes
    │   ├── stagesAndPuzzles.ts       # 110 bilingual Start Nodes, domain labels, link tags & puzzle aggregator
    │   └── puzzles
    │       ├── science.ts            # 22 Science puzzles (Tiers 1–5)
    │       ├── literature.ts         # 22 Literature & Arts puzzles (Tiers 1–5)
    │       ├── logic.ts              # 22 Logic & Riddles puzzles (Tiers 1–5)
    │       ├── history.ts            # 22 History & Culture puzzles (Tiers 1–5)
    │       └── general.ts            # 22 General & Balanced puzzles (Tiers 1–5)
    ├── lib
    │   ├── characterMesh.ts          # Sculpted non-blocky 3D character builder & offscreen 3D thumbnail renderer
    │   ├── gameEngine.ts             # RunState persistence, 100-stage zero-repeat selection, bilingual answer checker
    │   ├── mazeGenerator.ts          # Seeded maze carving, braiding, wall-kind assignment, trees, hills & collision helpers
    │   ├── mazeThemes.ts             # 5 atmospheric palettes & procedural CanvasTexture generators (sky, grass, stone, clues)
    │   └── soundEngine.ts            # Procedural ambient music synthesizer & sound effects
    └── components/game
        ├── SetupScreen.tsx           # Player name, live 3D avatar grid, priority domain, Track 1–4 selector & saved run resume
        ├── CharacterPreview.tsx      # Scenic sunlit outdoor 3D sanctuary turntable preview
        ├── StylizedCharacter.tsx     # Animated R3F wrapper for the sculpted character rig
        ├── MazeScene.tsx             # Full 3D maze renderer, instanced scenery, lighting, Chase/POV camera & movement loop
        ├── StudioEnvironment.tsx     # Procedural PMREM studio environment lighting for crisp material reflections
        ├── MazeRadar.tsx             # Live top-down 2D canvas minimap
        ├── GameHud.tsx               # Stage/player strip, POV toggle, auto-appearing Clue Card & reset confirmation
        ├── MusicHud.tsx              # Compact in-game Track 1–4 playback & volume bar
        ├── ClueModal.tsx             # Detailed clue view with connected thematic thread note
        ├── PuzzleModal.tsx           # Multiple-choice / short-answer gate lock & stage-completion dialog
        ├── ControlsModal.tsx         # Controls guide & manual touch-controls toggle
        ├── TouchControls.tsx         # Virtual thumbstick & mobile action buttons
        └── RunCompleteModal.tsx      # Stage 100 / full run completion summary
```

---

## Tech Stack

- **UI & State:** React 19, TypeScript, Tailwind CSS v4, Lucide React
- **3D Engine:** Three.js (`three`), React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Build Tooling:** Vite (`vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`)
- **Storage & Audio:** Browser `localStorage` and built-in procedural audio synthesis

---

## Local Development & Build

### Prerequisites

- Node.js 18+ and `npm`

### Commands

```bash
# Install dependencies
npm install

# Start the local development server (http://localhost:3000)
npm run dev

# Run TypeScript type checking
npm run lint

# Build the production static bundle into dist/
npm run build

# Preview the production build locally
npm run preview

# Clean build artifacts
npm run clean
```

After running `npm run build`, the static production bundle is output to `dist/` and can be served by any static file server or hosting platform without any backend configuration.

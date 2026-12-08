# Desert Relic

**Game ID:** `desert-relic`  
**In-game field-notes ID:** `07`

## 1. Game overview

Desert Relic is a small, single-player adventure set among desert paths, ruins, and shifting dunes. Explore each route, avoid hazards, and recover the relic before time runs out.

## 2. Genre and difficulty

- **Genre:** 2D exploration and light puzzle-adventure
- **Difficulty:** Progressive. Training is untimed; later routes add shifting sand, moving blockers, and shorter timers.

## 3. Core mechanic

Guide the explorer through the level using directional movement. Sand changes between safe, warning, shifting, blocked, and settling states. Solid terrain and moving blockers prevent passage, so timing and route choice matter. Walk close to a relic to collect it automatically.

## 4. Gameplay objective

Recover the relic on each route. Completing a route unlocks the next one; recovering the Desert Relic in Level 4 completes the expedition.

## 5. Features

- Four sequentially unlockable routes
- Canvas-drawn desert scenes, player animation, and collection effects
- Shifting sand hazards and moving blockers
- Keyboard and responsive touch controls
- Per-level timers, pause/resume, restart, and game-over flows
- Relic, completion, time, and navigation scoring
- Local progress persistence with browser LocalStorage
- Optional sound controls using the Web Audio API
- Responsive canvas sizing and a polished set of menu, tutorial, pause, and end-game screens

## 6. Level descriptions

| Level | Route | Challenge |
| --- | --- | --- |
| 1 | **Training Trail** | Recover the Sun Seal while learning movement and shifting sand. No time limit. |
| 2 | **The Sunken Sanctuary** | Find the Sun Seal while avoiding moving gates. 60-second limit. |
| 3 | **The Ancient Temple** | Navigate narrow passages and timed blockers to reach the Ancient Sigil. 45-second limit. |
| 4 | **The Final Obelisk** | Cross dangerous sand and moving guardians to recover the Desert Relic. 38-second limit. |

## 7. Controls

- **Move:** `W`, `A`, `S`, `D` or the arrow keys
- **Pause/resume:** `P`, `Esc`, or the on-screen Pause button
- **Touch devices:** Touch and hold a direction on the on-screen directional pad
- **Sound:** Use either Sound toggle

## 8. Technologies

- HTML5 and the Canvas 2D API
- CSS for layout, responsive styling, and animation
- JavaScript ES modules
- Vite 6 for local development and production builds
- LocalStorage for level progression
- Pointer Events for touch controls; Web Audio API for optional sound
- DM Sans, DM Mono, and Playfair Display fonts loaded from Google Fonts

## 9. Project structure

```text
desert-relic/
├── index.html                # Game markup and dialogs
├── script.js                 # Game state, simulation, input, and rendering
├── style.css                 # Visual design and responsive layout
├── package.json              # Vite scripts and development dependency
├── PHASE13_TEST_REPORT.md    # Earlier gameplay test report
└── README.md                 # Project documentation
```

## 10. Installation

Install **Node.js 18 or newer** with npm. From the project directory, install the development dependency:

```sh
npm install
```

## 11. Setup

No API keys, backend, or environment variables are required. The game stores unlock progress in the current browser profile. Google Fonts are fetched online; fallback fonts are used if they are unavailable.

## 12. Run the game

Start the Vite development server:

```sh
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). To create and preview a production build:

```sh
npm run build
npm run preview
```

Using the Vite server is recommended because the game loads its JavaScript as an ES module.

## 13. Gameplay instructions

1. Select **Play** to begin the Training Trail, or open **Level Selection** to choose an unlocked route.
2. Follow the visible trail and move around rocks and blockers.
3. Watch for the sand warning. Wait for hazardous sand to settle or find another route.
4. Walk close to the glowing relic to collect it.
5. On timed levels, complete the objective before the countdown reaches zero. Pause when needed.
6. Continue after a route is complete to begin the next unlocked level.

## 14. Scoring system

- **Relic collection:** 100 points per relic
- **Level completion:** 250 points
- **Time bonus:** 10 points per second remaining; remaining time is rounded up for display and scoring
- **Navigation bonus:** Starts at 100 points and loses 10 points per blocked collision, down to a minimum of zero

Starting a route from the menu begins a new score run. Using **Continue** carries the expedition score into the next route.

## 15. Timer system

Level 1 has no timer. Levels 2, 3, and 4 have limits of 60, 45, and 38 seconds respectively. The timer pauses with the game and stops when the route ends. Reaching zero triggers the Game Over screen, where the route can be restarted.

## 16. Level progression

Level 1 is unlocked initially. Completing a level unlocks the next one. The highest unlocked level is saved as `desertRelicUnlockedLevel` in LocalStorage, so progression remains available in the same browser profile after reload. Clearing site data or using another profile/device starts progression over.

## 17. Browser compatibility

The game is intended for modern desktop and mobile browsers with JavaScript modules, Canvas 2D, LocalStorage, and Pointer Events. Web Audio is optional. Gameplay was validated in a Chromium-based browser; other browsers and devices have not been exhaustively tested.

## 18. Testing

All four routes were exercised through browser gameplay using keyboard and touch input. Validation covered movement, sand hazards, blocker and terrain collisions, relic collection, score and timers, pause/resume, timeout and restart, level unlocks, LocalStorage persistence, and final victory. No browser console or page errors were observed during that test pass.

The repository does not currently include a dedicated automated test suite or an `npm test` script. See [PHASE13_TEST_REPORT.md](./PHASE13_TEST_REPORT.md) for an earlier gameplay test report.

## 19. Known limitations

- Progress is local to one browser profile; there is no account, cloud sync, or cross-device save.
- The game has no dedicated automated regression-test suite.
- Custom fonts require a network connection to load from Google Fonts.
- Browser compatibility has not been exhaustively tested beyond the Chromium-based browser used for validation.

## 20. Future improvements

- Add a persistent automated gameplay test suite
- Expand accessibility options, including configurable controls and reduced-motion behavior
- Add optional gamepad support and more touch-device testing
- Add local font assets or an offline-ready mode
- Add cloud saves and more routes or relic objectives
- Continue tuning hazard timing and route difficulty

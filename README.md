# Galaxy Journey

A browser-based **Space Exploration & Arcade Dodge Game** built completely from scratch using pure HTML, CSS, and Vanilla JavaScript — with zero frameworks, libraries, or external image/audio files.

## Features
- **Cinematic Intro & Mission Control Hub:** Animated splash screen (`index.html`), pilot callsign profile, rank progression (`Cadet` to `Admiral`), equipped ship display, and Top-5 leaderboard (`home.html`).
- **3 Difficulty Levels:** Choose between **Easy** (4 lives, 0.8× asteroid speed), **Normal** (3 lives, 1.0× speed), and **Hard** (2 lives, 1.25× speed); saved in `localStorage` and logged on the leaderboard.
- **9 Planetary Zones & Win Condition:** Travel every 40 points from *Earth Orbit* to *The Black Hole* (Level 9) with level-up banners, confetti, and a `"MISSION COMPLETE - YOU WIN!"` screen offering *Continue flying* or *Finish mission*.
- **Survival Timer, Star Combos & Power-Ups:** Live `mm:ss` survival timer, 3-second star combo multiplier (`x2` to `x5`), and 4 power-ups (*Shield*, *Magnet*, *Time Warp*, *Double Score*).
- **Lifeline Revive & Screen Shake:** 5-second emergency countdown when lives hit zero (`5 → 10 → 20` coins) plus decaying impact screen shake.
- **12 Badges, 8 Ship Skins & 4 Perks:** Unlock achievements to earn skins (including the rainbow *Galaxy Crown*) and mission perks via `awards.html`.
- **Procedural Graphics & Web Audio:** All space visuals, light-streak rockets, and sound effects are generated in code via HTML5 `<canvas>` and the Web Audio API.
- **Responsive Mobile Support:** Fits `100dvh` without scrolling and displays a multi-touch on-screen **D-Pad** (`#dpad`) on touch devices.

## Controls
- **Laptop / Desktop:** `Arrow Keys` or `W / A / S / D` to steer (or mouse drag on canvas), `P` / `Esc` to Pause, `M` to Mute.
- **Mobile / Touch Devices:** On-screen `56×56px` plus-shaped **Touch D-Pad** (`▲ ◀ ▶ ▼`, supports diagonal multi-touch), plus HUD Pause and Mute buttons.

## How to Run
1. **Run Locally:** Download/clone the folder and open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
2. **Play Live (GitHub Pages):** [https://vanshika19yadav.github.io/galaxy-journey/](https://vanshika19yadav.github.io/galaxy-journey/)

## Technologies Used
- **HTML5:** Semantic structure, `<canvas>` 2D graphics, viewport & safe-area support.
- **CSS3:** Custom properties (variables), CSS Grid/Flexbox, `clamp()` typography, animations, media queries (`hover: none`, `prefers-reduced-motion`).
- **Vanilla JavaScript (ES6+):** `requestAnimationFrame` delta-time loop, `Math.hypot` collision detection, DOM manipulation, `addEventListener`, Web Audio API, and `localStorage`.

## Folder Structure
```text
GAME/
├── index.html          # Cinematic intro / splash screen
├── home.html           # Mission Control menu, pilot stats, leaderboard & reset
├── play.html           # Game HUD, 600x700 canvas, overlays & touch D-pad
├── awards.html         # 12 achievement badges & reward equip modal
├── guide.html          # Flight manual (controls, power-ups, zones)
├── css/
│   └── style.css       # Shared Deep Space stylesheet & responsive rules
├── js/
│   ├── common.js       # Save/load, badges, rewards, Web Audio, streak rockets
│   └── game.js         # Game loop, physics, difficulty, timer, win & lifeline
├── report/
│   └── report.html     # Print-ready A4 IWT project report
├── docs/
│   └── viva.md         # Viva preparation Q&A cheat sheet
├── .gitignore
└── README.md
```

> **Note:** Progress aur leaderboard `localStorage` mein save hote hain, isliye har device par alag dikhte hain.

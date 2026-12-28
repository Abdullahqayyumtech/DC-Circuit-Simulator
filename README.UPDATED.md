# CircuitSim Pro — DC Circuit Simulator

**Owner:** Abdullah Qayyum  
A zero-dependency, browser-based DC schematic editor, interactive 3D Breadboard visualizer, and Modified Nodal Analysis (`A·x = z` extending `G·V = I`) circuit simulator built in plain HTML, CSS, and JavaScript. Runs 100% offline with zero external API keys.

## Run in Your Browser

- **Offline / Standalone:** Open `CircuitSim_Pro.html` on your Desktop (or open `index.html` in this folder).
- **Static Hosting:** Works directly on GitHub Pages or any local static server.

## Features Added & Capabilities

- **Intro Splash & First-Time Guide Map:**
  - **<= 2-Second PPT-Style 3D Intro Splash (`#intro-splash`):** Graphic-designer PCB backdrop with colorful feature skill chips and small 3D component illustrations, bold **CircuitSim Pro** logo, italic Georgia-serif engine description box, and bottom bar **`ALL RIGHTS RESERVED TO OWNER : ABDULLAH QAYYUM`**, sliding open cleanly via curtains (`display: none` after opening so it never overlaps the circuit).
  - **First-Time Straight Bright-Grey Arrow Guide Map (`#guide-overlay`):** High-contrast straight arrows with dark halos pointing to the 5 workspace zones, concise 1-line explanations, a prominent amber-orange **`✕ I know how to use`** button (saved in `localStorage`), and a **`Show Guide Map`** replay button inside `Help`.
- **Schematic Editor & Component Library:**
  - **Real-Time 3D Tilted Library Previews (`.lib-3d-canvas`):** Every component row displays a wide `92×30` 3D tilted, mouse-interactive canvas preview placed **after** its name (`Resistor`, `Wire`, `Switch`, `DC Voltage Source`, `Current Source`, `Ground`, `Op-Amp (Ideal DC)`, `Probe (Live)`, `Ammeter`, `Voltmeter`, `Node Label`).
  - **Editing Tools:** Orthogonal wire routing (`W`, `Space` flips L-bend corner), Rotate (`R`), Polarity Flip (`F`), Delete (`Del`/`Backspace`), Drag/Marquee Select, Double-click inline value editing (`1k`, `4.7k`, `2.2M`, `10m`), prominent Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), Save/Load `.json` schematics, and live clickable switches.
- **Interactive 3D Breadboard Circuit View (`🧊 3D View`):**
  - Renders the active schematic on a spacious solderless 3D breadboard with power rails, numbered columns, cylindrical shaded 4-band IEC resistors, blue/gold voltage sources with brass terminals, Op-Amp DIP IC pins, live digital Ammeter/Voltmeter LCDs, clickable 3D toggle switches, and glossy arched jumper wires with flowing glow beads.
  - Grab and drag any 3D component across breadboard holes, drag empty space to orbit 3D yaw/pitch, scroll to zoom, toggle **Auto-Orbit** / **Reset View**, and read all voltages/currents/powers from the top-left **Live Values Table** corner panel without overlapping the 3D breadboard.
- **Nodal Analysis Solver (`G·V = I` / MNA):**
  - Solves `A·x = z` via Gaussian elimination with partial pivoting and numerical residual verification (`||A·x − z||∞`).
  - Topology validation with clear error banners and visual highlights for **Missing Ground**, **Floating Node / Disconnected Subcircuit** (including unconnected resistor ends), **Shorted / Conflicting Voltage Source**, **Open-Loop Op-Amp**, and **Invalid Component Values**.
- **Live Wire Animation, Speedbar, Pulse Map & Heat Flow:**
  - **Light Mode Dot Animation Vibe:** Animated electric cyan/sapphire current dots (`#f8fafc` -> `#7dd3fc` -> `#0284c7`, or amethyst `#c4b5fd` -> `#7c3aed` in electron mode) featuring dark blue borders (`#0f2c59`), light-shaded centers, trailing directional wakes, and harmonic pulse rings; **Dark Mode** keeps crisp red (`#ef4444`) and blue (`#3b82f6`) dots unchanged.
  - **Navy-Blue & Black Current Speedbar (`0.05×`–`16×`):** Continuous speed multiplier slider with live voltage/current readout.
  - **Heat Flow & Pulse Map:** Toggle **🔥 Heat Flow** for amber/orange thermal dissipation particles (`I²R`) along dissipative branches on the schematic, and **〰 Pulse Map** for live normalized `V · I · P` bars in the results panel.
- **Calibrated Engineering Graphs & 2-Page PDF Report:**
  - **Calibrated Graphs (`#vi-graph-canvas`, `#p-graph-canvas`, `#heat-graph-canvas`):** Engineering graticules with major/minor subdivisions, axis tick calibrations, crosshair operating points on the **V-I Load Curve**, component power bars on **Power Graph |P|**, and branch thermal dissipation curves with `mW` values on **Heat Flow (I²R Thermal)**.
  - **2-Page PDF Report (`PDF Report`):** Generates and downloads a standalone multi-page binary `.pdf` engineering report containing the schematic snapshot, Node Voltages / Branch Currents / Power Analysis tables, Verification & Power Balance (`ΣP`) summary, Figures 2a–2c (`V-I`, `Power`, `Heat Flow` graphs), and KCL / MNA equations.
- **Modes, Verification & Extras:**
  - **16 Verified Course & Checklist Circuits (`0.` through `15.`):** Covers Voltage Divider, Series Check (`6 mA`), Parallel Divider, Series-Parallel (`12 V -> 1 kΩ -> (1 kΩ || 1 kΩ)`), Live Switchable Load, Wheatstone Bridges (`6.86 V / 5.14 V`), Two-Source (`A = 8.33 V`), Norton Divider, R-2R Ladder, Supernode, Ammeter/Voltmeter Test, Inverting Op-Amp (`Gain -3`), and Checklist Series Switch (`0 / 6 mA`).
  - **Dark Mode & Light Mode** (`🌙 Dark` / `☀ Light`), **Infinity Zoom** (`Fit` + auto-repair **`Fix`** button), **Offline AI Copilot** (`✨ AI Copilot`), **Check My Answer** verifier, **G·V = I Matrix & KCL Inspector**, **PNG Export**, **CSV Results Export**, and **Built-in Verification Suite (`Help → Run Verification Suite`)**.

## Project Files

- `index.html`, `styles.css`, `solver.js`, `presets.js`, `app.js` — Main modular web application
- `CircuitSim_Pro.html` (Desktop) — Standalone single-file offline bundle
- `README.md` — Feature overview & project guide
- `PROMPTS.md` — Complete chronological prompt log
- `VIVA_SOLVER_GUIDE.md` — Concise Viva preparation guide for `G·V = I` / MNA
- `REPORT_10_CIRCUITS.md` — Hand-checked calculations for DC circuits verified against simulator output

# CircuitSim Pro — DC Circuit Simulator

A zero-dependency, browser-based DC schematic editor and Modified Nodal Analysis (`A·x = z` extending `G·V = I`) circuit simulator built in plain HTML, CSS, and JavaScript. Runs 100% offline with zero external API keys.

## Run in Your Browser

- **Offline / Standalone:** Double-click `CircuitSim_Pro.html` on your Desktop (or open `index.html` in this folder).
- **Static Hosting:** Works directly on GitHub Pages or any local static server.

## Features

- **Schematic Editor:** Place DC Voltage Sources, DC Current Sources, Resistors, Wires, Ground, Toggle Switches, Ideal DC Op-Amps, Ammeters (`0 Ω`), Voltmeters (`∞ Ω`), and Node Labels on a snap-to-grid dot canvas.
- **Edit Controls:** Orthogonal wire routing (`W`, `Space` to flip bend), Rotate (`R`), Polarity Flip (`F`), Delete (`Del`/`Backspace`), Drag/Marquee Select, Double-click inline value editing (`1k`, `4.7k`, `2.2M`, `10m`), prominent toolbar Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), Save & Load `.json` schematics.
- **Nodal Analysis Solver (`G·V = I` / MNA):**
  - Solves `A·x = z` via Gaussian elimination with partial pivoting and numerical residual verification (`||A·x − z||∞`).
  - Pre-solve topology validation with clear diagnostic banners and schematic highlights for **Missing Ground**, **Floating Node / Unconnected Resistor End**, **Shorted / Conflicting Voltage Source**, and **Invalid Component Values**.
- **Live Animation & Speedbar:**
  - Moving small current dots along wires scaled by current magnitude/direction and driving voltage.
  - **Navy-Blue & Black Current Speedbar** in the right panel with live voltage/current readout and speed slider (`0.2×`–`3.0×`).
  - Live blue node voltage callouts, red branch current labels/arrows, and switches you can click to toggle Open/Closed while running.
- ## UI & Study Extras:
  - **15 Hand-Checked Course & Checklist Circuits** (including `6 mA` series, `12 V → 1 kΩ → (1 kΩ || 1 kΩ)`, two-source `A = 8.33 V`, Wheatstone bridge `6.86 V / 5.14 V`, and Inverting Op-Amp `Gain -3`).
  - **Dark Mode & Light Mode** (`🌙 Dark` / `☀ Light`), **Infinity Zoom** (`2%`–`5000%`) with `Fit` and `Fix` buttons, **Offline AI Copilot** (`✨ AI Copilot`), **Check My Answer** mode, **G·V = I Matrix & KCL Inspector**, **Power Dissipation Table (`ΣP = 0`)**, **PNG Schematic Export**, and **CSV Results Export**.
  - **Built-in Verification Suite (`Help → Run Verification Suite`):** Verifies all 15 presets and topology error checks (`141` assertions, `0` failed).

## Project Files

- `index.html`, `styles.css`, `solver.js`, `presets.js`, `app.js` — Main web application
- `PROMPTS.md` — Complete chronological prompt log
- `VIVA_SOLVER_GUIDE.md` — Concise Viva preparation guide for `G·V = I` / MNA
- `REPORT_10_CIRCUITS.md` — Hand-checked calculations for 10 DC circuits verified against simulator output

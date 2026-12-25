# DC-Circuit-Simulator
# CircuitSim Pro — DC Circuit Simulator

A zero-dependency, browser-based DC schematic editor and Modified Nodal Analysis (`G·V = I`) circuit simulator built in plain HTML, CSS, and JavaScript.

## Run in Your Browser

Open `index.html` directly in any modern browser (Chrome, Edge, Firefox), or host the folder statically (e.g., GitHub Pages).

## Features

- **Schematic Editor**: Place DC Voltage Sources, Resistors, Wires, Ground, Toggle Switches, DC Current Sources, Ammeters, Voltmeters, and Node Labels on an interactive dot grid.
- **Edit Controls**: Orthogonal wire routing (`W`, `Space` to flip L-corner), Rotate (`R`), Polarity Flip (`F`), Delete (`Del`), Drag/Marquee Select, Double-Click inline value editing (`1k`, `4.7k`, `2.2M`, `10m`), Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), Save & Load `.json` schematics.
- **Nodal Analysis Solver (`G·V = I` / MNA)**:
  - Computes every node voltage, branch current, and power dissipation (`ΣP = 0`).
  - Pre-solve topology validation with clear diagnostic messages & schematic highlights for **Missing Ground**, **Floating Node / Disconnected Subcircuit**, **Shorted / Conflicting Voltage Source**, and **Invalid Component Values**.
- **Live Animation**:
  - Moving current dots along wires scaled by current magnitude and direction.
  - Live blue node voltage callouts (`V(n1) = 12.000 V`) and red branch current labels/arrows (`I(R1) = 4.000 mA`).
  - Click any **Switch** directly while simulation runs to flip Open / Closed live.
- **Extras**:
  - **Power Dissipation Table & Balance Check**
  - **Live Differential Probe, Ammeter & Voltmeter**
  - **11 Hand-Checked Course Circuits** (including the `12V + 1kΩ + 2kΩ = 4mA` reference layout and `12V + 1kΩ + 1kΩ = 6mA` milestone check)
  - **"Check My Answer" Mode** for comparing hand calculations against the solver
  - **G·V = I Matrix & KCL Inspector** for viva walkthroughs
  - **PNG Schematic Export** & **CSV Results Export**
  - Project Files
index.html, styles.css, solver.js, presets.js, app.js — Main web application
PROMPTS.md — Complete chronological prompt log
VIVA_SOLVER_GUIDE.md — Concise Viva preparation guide for G·V = I / MNA
REPORT_10_CIRCUITS.md — Hand-checked calculations for 10 DC circuits verified against simulator output

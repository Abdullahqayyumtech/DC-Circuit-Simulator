# DC Circuit Simulator — Verification Report (10 Hand-Checked Circuits)

**Project:** CircuitSim Pro (Plain HTML, CSS, JavaScript — MNA Solver `A·x = z` extending `G·V = I`)  
**Verification Method:** Hand calculations (KCL, KVL, Ohm's Law, Voltage/Current Division, Nodal Analysis) compared against `CircuitSim Pro` live simulation output (`||A·x − z||∞ = 0.00e+0`, `ΣP = 0.00 mW`).

---

## Circuit 1: Series Check (Milestone 6 mA Circuit)
- **Preset:** `1. Series Check (6 mA)` — `V1 = 12 V`, `R1 = 1 kΩ`, `R2 = 1 kΩ` in series.
- **Hand Calculation:**
  - $R_{\text{eq}} = 1\text{ k}\Omega + 1\text{ k}\Omega = 2\text{ k}\Omega$
  - $I = \frac{12\text{ V}}{2\text{ k}\Omega} = 6.000\text{ mA}$ (`I(V1) = -6.000 mA`)
  - $V(n_1) = 12.000\text{ V},\quad V(n_2) = 12 - (6\text{ mA})(1\text{ k}\Omega) = 6.000\text{ V}$
  - $P(R_1) = P(R_2) = 36.00\text{ mW},\quad P_{\text{total}} = 72.00\text{ mW}$
- **Simulator Output:** `V(n1) = 12.000 V`, `V(n2) = 6.000 V`, `I(R1) = 6.000 mA`, `I(R2) = 6.000 mA`, `Total Power = 72.00 mW`. **Match: Exact.**
- **Edit Check (`1 kΩ → 2 kΩ`):** Changing `R2` to `2 kΩ` yields $R_{\text{eq}} = 3\text{ k}\Omega$, $I = 12/3\text{k} = 4.000\text{ mA}$, $V(n_2) = 8.000\text{ V}$ (`0. Voltage Divider`). **Match: Exact.**

---

## Circuit 2: Series-Parallel Network (Checklist #1)
- **Preset:** `12. Checklist: Series-Parallel` — `V1 = 12 V`, `R1 = 1 kΩ` in series with `(R2 = 1 kΩ || R3 = 1 kΩ)`.
- **Hand Calculation:**
  - $R_{23} = 1\text{ k}\Omega \parallel 1\text{ k}\Omega = 500\;\Omega,\quad R_{\text{eq}} = 1000 + 500 = 1.5\text{ k}\Omega$
  - $I_{\text{total}} = I(R_1) = \frac{12\text{ V}}{1.5\text{ k}\Omega} = 8.000\text{ mA}$
  - $V(n_2) = 8.000\text{ mA} \times 500\;\Omega = 4.000\text{ V}$ across the parallel pair
  - $I(R_2) = I(R_3) = \frac{4.000\text{ V}}{1\text{ k}\Omega} = 4.000\text{ mA}$ per branch; $P_{\text{total}} = 96.00\text{ mW}$
- **Simulator Output:** `V(n1) = 12.000 V`, `V(n2) = 4.000 V`, `I(R1) = 8.000 mA`, `I(R2) = 4.000 mA`, `I(R3) = 4.000 mA`, `Total Power = 96.00 mW`. **Match: Exact.**

---

## Circuit 3: Two-Source Nodal Network (Checklist #2)
- **Preset:** `13. Checklist: Two Sources (A=8.33V)` — `10 V – 1 kΩ – A – 1 kΩ – 15 V`, with `R2 = 1 kΩ` from `A` to `GND`.
- **Hand Calculation (KCL @ A):**
  - $\frac{V_A - 10}{1\text{k}} + \frac{V_A}{1\text{k}} + \frac{V_A - 15}{1\text{k}} = 0 \implies 3V_A = 25 \implies V_A = \frac{25}{3} = 8.333\text{ V}$
  - $I(R_1) = \frac{10 - 8.333}{1\text{k}} = 1.667\text{ mA},\quad I(R_3) = \frac{15 - 8.333}{1\text{k}} = 6.667\text{ mA},\quad I(R_2) = \frac{8.333}{1\text{k}} = 8.333\text{ mA}$
- **Simulator Output:** `V(A) = 8.333 V`, `I(R1) = 1.667 mA`, `I(R3) = 6.667 mA`, `I(R2) = 8.333 mA`, `Total Power = 116.67 mW`. **Match: Exact.**

---

## Circuit 4: Unbalanced Wheatstone Bridge (Checklist #3)
- **Preset:** `14. Checklist: Bridge (6.86V / 5.14V)` — `V1 = 12 V`; left leg `R1 = 1 kΩ / R2 = 2 kΩ` (node `A`); right leg `R3 = 2 kΩ / R4 = 1 kΩ` (node `B`); bridge `R5 = 1 kΩ` from `A` to `B`.
- **Hand Calculation (KCL @ A and B):**
  - @ `A`: $\frac{V_A - 12}{1\text{k}} + \frac{V_A}{2\text{k}} + \frac{V_A - V_B}{1\text{k}} = 0 \implies 2.5V_A - V_B = 12$
  - @ `B`: $\frac{V_B - 12}{2\text{k}} + \frac{V_B}{1\text{k}} + \frac{V_B - V_A}{1\text{k}} = 0 \implies -V_A + 2.5V_B = 6$
  - Solving: $V_A = \frac{48}{7} = 6.857\text{ V}\;(\approx 6.86\text{ V}),\quad V_B = \frac{36}{7} = 5.143\text{ V}\;(\approx 5.14\text{ V})$
  - Bridge current: $I(R_5) = \frac{48/7 - 36/7}{1\text{k}} = \frac{12}{7}\text{ mA} = 1.714\text{ mA}$
  - Total source current: $I_{\text{total}} = \frac{12 - 48/7}{1\text{k}} + \frac{12 - 36/7}{2\text{k}} = \frac{36}{7} + \frac{24}{7} = \frac{60}{7}\text{ mA} = 8.571\text{ mA}$
- **Simulator Output:** `V(A) = 6.857 V`, `V(B) = 5.143 V`, `I(R5) = 1.714 mA`, `I(V1) = -8.571 mA`, `Total Power = 102.86 mW`. **Match: Exact.**

---

## Circuit 5: Parallel Current Divider
- **Preset:** `2. Parallel Current Divider` — `12 V` across `R1 = 2 kΩ || R2 = 6 kΩ`.
- **Hand Calculation:** $I(R_1) = 12/2\text{k} = 6.000\text{ mA}$, $I(R_2) = 12/6\text{k} = 2.000\text{ mA}$, $I_{\text{total}} = 8.000\text{ mA}$, $P_{\text{total}} = 96.00\text{ mW}$.
- **Simulator Output:** `V(n1) = 12.000 V`, `I(R1) = 6.000 mA`, `I(R2) = 2.000 mA`, `I(V1) = -8.000 mA`, `Total Power = 96.00 mW`. **Match: Exact.**

---

## Circuit 6: Live Switchable Load (ON vs OFF)
- **Preset:** `4. Live Switchable Load` — `12 V` + `1 kΩ` feeding `(2 kΩ || S1–2 kΩ)`.
- **Hand Calculation:**
  - **S1 CLOSED:** $R_{\text{load}} = 2\text{k} \parallel 2\text{k} = 1\text{ k}\Omega \implies V(n_2) = 6.000\text{ V}$, $I(R_1) = 6.000\text{ mA}$, $I(R_2) = I(R_3) = 3.000\text{ mA}$, $P = 72.00\text{ mW}$.
  - **S1 OPEN:** $R_3$ disconnected $\implies V(n_2) = 12 \cdot \frac{2\text{k}}{3\text{k}} = 8.000\text{ V}$, $I(R_1) = I(R_2) = 4.000\text{ mA}$, $I(R_3) = 0\text{ A}$, $P = 48.00\text{ mW}$.
- **Simulator Output:** Live clicking `S1` transitions cleanly between `6.000 mA / 6.000 V` and `4.000 mA / 8.000 V`. **Match: Exact.**

---

## Circuit 7: Norton Current Source Divider
- **Preset:** `7. Current Source Norton Divider` — `I1 = 6 mA` DC into `2 kΩ || 4 kΩ`.
- **Hand Calculation:** $R_{\text{eq}} = \frac{2\text{k}\cdot 4\text{k}}{6\text{k}} = \frac{4}{3}\text{ k}\Omega \implies V(n_1) = 6\text{ mA} \times \frac{4}{3}\text{ k}\Omega = 8.000\text{ V}$, $I(R_1) = 4.000\text{ mA}$, $I(R_2) = 2.000\text{ mA}$, $P = 48.00\text{ mW}$.
- **Simulator Output:** `V(n1) = 8.000 V`, `I(R1) = 4.000 mA`, `I(R2) = 2.000 mA`, `Total Power = 48.00 mW`. **Match: Exact.**

---

## Circuit 8: 2-Stage R-2R Binary Ladder
- **Preset:** `8. R-2R Ladder Network` — `V1 = 8 V`, `R1 = R3 = 1 kΩ`, `R2 = R4 = R5 = 2 kΩ`.
- **Hand Calculation:** Equivalent resistance at each tap is `2 kΩ`, halving node voltages at every stage: $V(n_1) = 8.000\text{ V}$, $V(n_2) = 4.000\text{ V}$, $V(n_3) = 2.000\text{ V}$; currents $4.000\text{ mA}, 2.000\text{ mA}, 1.000\text{ mA}$; $P = 32.00\text{ mW}$.
- **Simulator Output:** `8.000 V`, `4.000 V`, `2.000 V`, `I(V1) = -4.000 mA`, `Total Power = 32.00 mW`. **Match: Exact.**

---

## Circuit 9: Supernode (Floating Voltage Source)
- **Preset:** `9. Supernode (Floating Source)` — `I1 = 12 mA` at `n1`, `R1 = 2 kΩ` (`n1` to GND), `V1 = 6 V` (`n2 - n1 = 6 V`), `R2 = 1 kΩ` (`n2` to GND).
- **Hand Calculation:** $\frac{V_1}{2\text{k}} + \frac{V_1 + 6}{1\text{k}} = 12\text{ mA} \implies 1.5V_1 = 6 \implies V(n_1) = 4.000\text{ V},\; V(n_2) = 10.000\text{ V}$, $I(R_1) = 2.000\text{ mA}$, $I(R_2) = 10.000\text{ mA}$, $P = 108.00\text{ mW}$.
- **Simulator Output:** `V(n1) = 4.000 V`, `V(n2) = 10.000 V`, `I(R1) = 2.000 mA`, `I(R2) = 10.000 mA`, `Total Power = 108.00 mW`. **Match: Exact.**

---

## Circuit 10: Inverting Ideal Op-Amp (Gain = -3)
- **Preset:** `11. Inverting Op-Amp (Gain -3)` — `Vin = 2 V`, `Rin = 1 kΩ`, `Rf = 3 kΩ`, `RL = 2 kΩ`, non-inverting `(+)` grounded.
- **Hand Calculation:**
  - Ideal op-amp virtual ground: $V(v_n) = V(+) = 0.000\text{ V}$
  - $I(R_1) = \frac{2 - 0}{1\text{k}} = 2.000\text{ mA} = I(R_2)$
  - $V(V_{\text{out}}) = -\frac{R_f}{R_{\text{in}}} V_{\text{in}} = -3(2\text{ V}) = -6.000\text{ V}$
  - Load current to ground: $3.000\text{ mA} \implies I(U_1) = 2\text{ mA} + 3\text{ mA} = 5.000\text{ mA}$
  - Total power dissipated across `R1, R2, R3`: $4 + 12 + 18 = 34.00\text{ mW}$ (supplied by `V1`: `4 mW` + `U1`: `30 mW`).
- **Simulator Output:** `V(Vin) = 2.000 V`, `V(vn) = 0.000 V`, `V(Vout) = -6.000 V`, `I(U1) = 5.000 mA`, `Total Power = 34.00 mW`, `ΣP = 0.00 mW ✓`. **Match: Exact.**

---

## Error Validation Summary (Verified Live, Zero `NaN`s / Crashes)
| Test Case | Solver Error Code | Displayed Diagnostic |
| :--- | :--- | :--- |
| Missing Ground | `MISSING_GROUND` | `Missing Ground Reference: No Ground (GND) symbol is present...` |
| Floating / Isolated Subcircuit | `FLOATING_NODE` | `Floating Node / Disconnected Subcircuit: Node(s) ... have no DC path to Ground.` |
| Unconnected Resistor End | `FLOATING_NODE` | `Unconnected Resistor End / Floating Node: R2 has an unconnected terminal...` |
| Shorted / Parallel Voltage Source | `SHORTED_SOURCE` | `Shorted Voltage Source` / `Shorted / Conflicting Voltage Source` |
| Zero / Negative Resistance | `INVALID_VALUE` | `Invalid Resistor Value: R1 has invalid resistance (0 Ω). Must be > 0 Ω.` |

/**
 * CircuitSim Pro — Verified Course Circuit Library
 * -------------------------------------------------
 * Includes the default starter voltage divider (matching the reference layout)
 * plus 10 hand-verified DC circuits covering series, parallel, mixed, live switch,
 * Wheatstone bridge, two-source, current source, R-2R ladder, supernode, and meter tests.
 */
(function (global) {
  'use strict';

  const COURSE_CIRCUITS = [
    {
      id: 'default-divider',
      title: '0. Voltage Divider (Default)',
      subtitle: '12V DC, 1kΩ & 2kΩ · 4.000 mA',
      description: 'Reference layout circuit: V1 = 12V, R1 = 1kΩ, R2 = 2kΩ. Matches the CircuitSim Pro reference output (V(n1)=12.000V, V(n3)=8.000V, I=4.000mA, Total Power=48.00mW).',
      expected: {
        voltages: { n1: 12, n3: 8, n2: 0 },
        currents: { V1: -0.004, R1: 0.004, R2: 0.004 },
        totalPower: 0.048
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 5, gy: 7, rot: 90, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 12, gy: 7, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 19, gy: 7, rot: 0, value: 2000 },
        { id: 'c4', type: 'ground', ref: 'GND1', gx: 23, gy: 12, rot: 0, value: 0 },
        { id: 'c5', type: 'label', ref: 'LBL1', gx: 8, gy: 7, rot: 0, name: 'n1' },
        { id: 'c6', type: 'label', ref: 'LBL2', gx: 15, gy: 7, rot: 0, name: 'n3' },
        { id: 'c7', type: 'label', ref: 'LBL3', gx: 23, gy: 12, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 7, y1: 7, x2: 10, y2: 7 },
        { id: 'w2', x1: 14, y1: 7, x2: 17, y2: 7 },
        { id: 'w3', x1: 21, y1: 7, x2: 23, y2: 7 },
        { id: 'w4', x1: 23, y1: 7, x2: 23, y2: 12 },
        { id: 'w5', x1: 3, y1: 7, x2: 3, y2: 12 },
        { id: 'w6', x1: 3, y1: 12, x2: 23, y2: 12 }
      ]
    },
    {
      id: 'series-6ma',
      title: '1. Series Check (6 mA)',
      subtitle: '12V DC + two 1kΩ resistors · 6.000 mA',
      description: 'Required milestone check: 12V source with two 1kΩ resistors in series yields I = 6.000 mA and midpoint voltage 6.000 V.',
      expected: {
        voltages: { n1: 12, n2: 6 },
        currents: { V1: -0.006, R1: 0.006, R2: 0.006 },
        totalPower: 0.072
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 5, gy: 8, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 11, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 16, gy: 8, rot: 90, value: 1000 },
        { id: 'c4', type: 'ground', ref: 'GND1', gx: 5, gy: 11, rot: 0, value: 0 },
        { id: 'c5', type: 'label', ref: 'LBL1', gx: 7, gy: 5, rot: 0, name: 'n1' },
        { id: 'c6', type: 'label', ref: 'LBL2', gx: 15, gy: 5, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 5, y1: 6, x2: 5, y2: 5 },
        { id: 'w2', x1: 5, y1: 5, x2: 9, y2: 5 },
        { id: 'w3', x1: 13, y1: 5, x2: 16, y2: 5 },
        { id: 'w4', x1: 16, y1: 5, x2: 16, y2: 6 },
        { id: 'w5', x1: 5, y1: 10, x2: 5, y2: 11 },
        { id: 'w6', x1: 5, y1: 11, x2: 16, y2: 11 },
        { id: 'w7', x1: 16, y1: 11, x2: 16, y2: 10 }
      ]
    },
    {
      id: 'parallel-resistors',
      title: '2. Parallel Current Divider',
      subtitle: '12V DC across 2kΩ || 6kΩ · 8.000 mA',
      description: 'Two parallel branches: I(R1)=6.000 mA, I(R2)=2.000 mA, total source current 8.000 mA.',
      expected: {
        voltages: { n1: 12 },
        currents: { V1: -0.008, R1: 0.006, R2: 0.002 },
        totalPower: 0.096
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 5, gy: 8, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 11, gy: 8, rot: 90, value: 2000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 17, gy: 8, rot: 90, value: 6000 },
        { id: 'c4', type: 'ground', ref: 'GND1', gx: 11, gy: 11, rot: 0, value: 0 },
        { id: 'c5', type: 'label', ref: 'LBL1', gx: 8, gy: 6, rot: 0, name: 'n1' }
      ],
      wires: [
        { id: 'w1', x1: 5, y1: 6, x2: 17, y2: 6 },
        { id: 'w2', x1: 5, y1: 10, x2: 17, y2: 10 },
        { id: 'w3', x1: 11, y1: 10, x2: 11, y2: 11 }
      ]
    },
    {
      id: 'series-parallel',
      title: '3. Series-Parallel Network',
      subtitle: '10V DC, 1kΩ + (2kΩ || 2kΩ)',
      description: 'Mixed series-parallel network: equivalent resistance 2kΩ, V(n2)=5.000V, I(R1)=5.000mA, I(R2)=I(R3)=2.500mA.',
      expected: {
        voltages: { n1: 10, n2: 5 },
        currents: { V1: -0.005, R1: 0.005, R2: 0.0025, R3: 0.0025 },
        totalPower: 0.05
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 10 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 9, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 14, gy: 8, rot: 90, value: 2000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 19, gy: 8, rot: 90, value: 2000 },
        { id: 'c5', type: 'ground', ref: 'GND1', gx: 4, gy: 11, rot: 0, value: 0 },
        { id: 'c6', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c7', type: 'label', ref: 'LBL2', gx: 12, gy: 5, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 7, y2: 5 },
        { id: 'w3', x1: 11, y1: 5, x2: 19, y2: 5 },
        { id: 'w4', x1: 14, y1: 5, x2: 14, y2: 6 },
        { id: 'w5', x1: 19, y1: 5, x2: 19, y2: 6 },
        { id: 'w6', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w7', x1: 4, y1: 11, x2: 19, y2: 11 },
        { id: 'w8', x1: 14, y1: 10, x2: 14, y2: 11 },
        { id: 'w9', x1: 19, y1: 10, x2: 19, y2: 11 }
      ]
    },
    {
      id: 'switch-branch',
      title: '4. Live Switchable Load',
      subtitle: '12V, 1kΩ + S1 || 2kΩ (click S1 live)',
      description: 'Click switch S1 while simulation runs! Closed: V(n2)=6.000V, I(R1)=6.000mA. Open: V(n2)=8.000V, I(R1)=4.000mA.',
      expected: {
        voltages: { n1: 12, n2: 6, n3: 6 },
        currents: { V1: -0.006, R1: 0.006, R2: 0.003, R3: 0.003, S1: 0.003 },
        totalPower: 0.072
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 9, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 14, gy: 9, rot: 90, value: 2000 },
        { id: 'c4', type: 'switch', ref: 'S1', gx: 17, gy: 5, rot: 0, closed: true },
        { id: 'c5', type: 'resistor', ref: 'R3', gx: 20, gy: 9, rot: 90, value: 2000 },
        { id: 'c6', type: 'ground', ref: 'GND1', gx: 4, gy: 12, rot: 0, value: 0 },
        { id: 'c7', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c8', type: 'label', ref: 'LBL2', gx: 13, gy: 5, rot: 0, name: 'n2' },
        { id: 'c9', type: 'label', ref: 'LBL3', gx: 20, gy: 5, rot: 0, name: 'n3' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 7, y2: 5 },
        { id: 'w3', x1: 11, y1: 5, x2: 15, y2: 5 },
        { id: 'w4', x1: 14, y1: 5, x2: 14, y2: 7 },
        { id: 'w5', x1: 19, y1: 5, x2: 20, y2: 5 },
        { id: 'w6', x1: 20, y1: 5, x2: 20, y2: 7 },
        { id: 'w7', x1: 4, y1: 10, x2: 4, y2: 12 },
        { id: 'w8', x1: 4, y1: 12, x2: 20, y2: 12 },
        { id: 'w9', x1: 14, y1: 11, x2: 14, y2: 12 },
        { id: 'w10', x1: 20, y1: 11, x2: 20, y2: 12 }
      ]
    },
    {
      id: 'wheatstone-bridge',
      title: '5. Wheatstone Bridge',
      subtitle: 'Unbalanced 12V bridge · exact integer V & mA',
      description: 'Classic bridge network: V(n_top)=12.000V, V(A)=8.000V, V(B)=4.000V, bridge current I(R5)=2.000mA.',
      expected: {
        voltages: { n_top: 12, A: 8, B: 4 },
        currents: { V1: -0.006, R1: 0.004, R2: 0.002, R3: 0.002, R4: 0.004, R5: 0.002 },
        totalPower: 0.072
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 9, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 11, gy: 6, rot: 90, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 11, gy: 10, rot: 90, value: 4000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 19, gy: 6, rot: 90, value: 4000 },
        { id: 'c5', type: 'resistor', ref: 'R4', gx: 19, gy: 10, rot: 90, value: 1000 },
        { id: 'c6', type: 'resistor', ref: 'R5', gx: 15, gy: 8, rot: 0, value: 2000 },
        { id: 'c7', type: 'ground', ref: 'GND1', gx: 4, gy: 12, rot: 0, value: 0 },
        { id: 'c8', type: 'label', ref: 'LBL1', gx: 7, gy: 4, rot: 0, name: 'n_top' },
        { id: 'c9', type: 'label', ref: 'LBL2', gx: 12, gy: 8, rot: 0, name: 'A' },
        { id: 'c10', type: 'label', ref: 'LBL3', gx: 18, gy: 8, rot: 0, name: 'B' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 7, x2: 4, y2: 4 },
        { id: 'w2', x1: 4, y1: 4, x2: 19, y2: 4 },
        { id: 'w3', x1: 11, y1: 8, x2: 13, y2: 8 },
        { id: 'w4', x1: 17, y1: 8, x2: 19, y2: 8 },
        { id: 'w5', x1: 4, y1: 11, x2: 4, y2: 12 },
        { id: 'w6', x1: 4, y1: 12, x2: 19, y2: 12 }
      ]
    },
    {
      id: 'two-source-t',
      title: '6. Two-Source KCL T-Network',
      subtitle: '12V & 6V sources · V(n2)=7.200V',
      description: 'Two DC sources driving a T-network: V1 supplies 28.80mW while V2 absorbs 3.60mW.',
      expected: {
        voltages: { n1: 12, n2: 7.2, n3: 6 },
        currents: { V1: -0.0024, V2: 0.0006, R1: 0.0024, R2: 0.0018, R3: 0.0006 },
        totalPower: 0.0288
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 8, gy: 5, rot: 0, value: 2000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 12, gy: 8, rot: 90, value: 4000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 16, gy: 5, rot: 0, value: 2000 },
        { id: 'c5', type: 'vsource', ref: 'V2', gx: 20, gy: 8, rot: 0, value: 6 },
        { id: 'c6', type: 'ground', ref: 'GND1', gx: 12, gy: 11, rot: 0, value: 0 },
        { id: 'c7', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c8', type: 'label', ref: 'LBL2', gx: 12, gy: 5, rot: 0, name: 'n2' },
        { id: 'c9', type: 'label', ref: 'LBL3', gx: 19, gy: 5, rot: 0, name: 'n3' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 6, y2: 5 },
        { id: 'w3', x1: 10, y1: 5, x2: 14, y2: 5 },
        { id: 'w4', x1: 12, y1: 5, x2: 12, y2: 6 },
        { id: 'w5', x1: 18, y1: 5, x2: 20, y2: 5 },
        { id: 'w6', x1: 20, y1: 5, x2: 20, y2: 6 },
        { id: 'w7', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w8', x1: 4, y1: 11, x2: 20, y2: 11 },
        { id: 'w9', x1: 20, y1: 10, x2: 20, y2: 11 },
        { id: 'w10', x1: 12, y1: 10, x2: 12, y2: 11 }
      ]
    },
    {
      id: 'norton-current-source',
      title: '7. Current Source Norton Divider',
      subtitle: '6mA DC into 2kΩ || 4kΩ · V=8.000V',
      description: 'Ideal 6 mA DC current source splitting 4.000 mA and 2.000 mA across 2kΩ || 4kΩ.',
      expected: {
        voltages: { n1: 8 },
        currents: { I1: -0.006, R1: 0.004, R2: 0.002 },
        totalPower: 0.048
      },
      components: [
        { id: 'c1', type: 'isource', ref: 'I1', gx: 5, gy: 8, rot: 0, value: 0.006 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 11, gy: 8, rot: 90, value: 2000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 17, gy: 8, rot: 90, value: 4000 },
        { id: 'c4', type: 'ground', ref: 'GND1', gx: 11, gy: 11, rot: 0, value: 0 },
        { id: 'c5', type: 'label', ref: 'LBL1', gx: 8, gy: 6, rot: 0, name: 'n1' }
      ],
      wires: [
        { id: 'w1', x1: 5, y1: 6, x2: 17, y2: 6 },
        { id: 'w2', x1: 5, y1: 10, x2: 17, y2: 10 },
        { id: 'w3', x1: 11, y1: 10, x2: 11, y2: 11 }
      ]
    },
    {
      id: 'r2r-ladder',
      title: '8. R-2R Ladder Network',
      subtitle: '8V -> 4V -> 2V binary halving stages',
      description: '2-stage R-2R ladder (1kΩ / 2kΩ): voltages halve cleanly at each stage (8.000V, 4.000V, 2.000V).',
      expected: {
        voltages: { n1: 8, n2: 4, n3: 2 },
        currents: { V1: -0.004, R1: 0.004, R2: 0.002, R3: 0.002, R4: 0.001, R5: 0.001 },
        totalPower: 0.032
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 3, gy: 8, rot: 0, value: 8 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 7, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 10, gy: 8, rot: 90, value: 2000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 13, gy: 5, rot: 0, value: 1000 },
        { id: 'c5', type: 'resistor', ref: 'R4', gx: 16, gy: 8, rot: 90, value: 2000 },
        { id: 'c6', type: 'resistor', ref: 'R5', gx: 21, gy: 8, rot: 90, value: 2000 },
        { id: 'c7', type: 'ground', ref: 'GND1', gx: 3, gy: 11, rot: 0, value: 0 },
        { id: 'c8', type: 'label', ref: 'LBL1', gx: 4, gy: 5, rot: 0, name: 'n1' },
        { id: 'c9', type: 'label', ref: 'LBL2', gx: 10, gy: 5, rot: 0, name: 'n2' },
        { id: 'c10', type: 'label', ref: 'LBL3', gx: 18, gy: 5, rot: 0, name: 'n3' }
      ],
      wires: [
        { id: 'w1', x1: 3, y1: 6, x2: 3, y2: 5 },
        { id: 'w2', x1: 3, y1: 5, x2: 5, y2: 5 },
        { id: 'w3', x1: 9, y1: 5, x2: 11, y2: 5 },
        { id: 'w4', x1: 10, y1: 5, x2: 10, y2: 6 },
        { id: 'w5', x1: 15, y1: 5, x2: 21, y2: 5 },
        { id: 'w6', x1: 16, y1: 5, x2: 16, y2: 6 },
        { id: 'w7', x1: 21, y1: 5, x2: 21, y2: 6 },
        { id: 'w8', x1: 3, y1: 10, x2: 3, y2: 11 },
        { id: 'w9', x1: 3, y1: 11, x2: 21, y2: 11 },
        { id: 'w10', x1: 10, y1: 10, x2: 10, y2: 11 },
        { id: 'w11', x1: 16, y1: 10, x2: 16, y2: 11 },
        { id: 'w12', x1: 21, y1: 10, x2: 21, y2: 11 }
      ]
    },
    {
      id: 'supernode-circuit',
      title: '9. Supernode (Floating Source)',
      subtitle: '12mA + 6V between n1 & n2 · 4V & 10V',
      description: 'Classic supernode problem: V1=6V bridges two non-ground nodes (V(n1)=4.000V, V(n2)=10.000V).',
      expected: {
        voltages: { n1: 4, n2: 10 },
        currents: { I1: -0.012, V1: -0.010, R1: 0.002, R2: 0.010 },
        totalPower: 0.108
      },
      components: [
        { id: 'c1', type: 'isource', ref: 'I1', gx: 4, gy: 8, rot: 0, value: 0.012 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 9, gy: 8, rot: 90, value: 2000 },
        { id: 'c3', type: 'vsource', ref: 'V1', gx: 14, gy: 5, rot: 90, value: 6 },
        { id: 'c4', type: 'resistor', ref: 'R2', gx: 19, gy: 8, rot: 90, value: 1000 },
        { id: 'c5', type: 'ground', ref: 'GND1', gx: 9, gy: 11, rot: 0, value: 0 },
        { id: 'c6', type: 'label', ref: 'LBL1', gx: 7, gy: 5, rot: 0, name: 'n1' },
        { id: 'c7', type: 'label', ref: 'LBL2', gx: 17, gy: 5, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 12, y2: 5 },
        { id: 'w3', x1: 9, y1: 5, x2: 9, y2: 6 },
        { id: 'w4', x1: 16, y1: 5, x2: 19, y2: 5 },
        { id: 'w5', x1: 19, y1: 5, x2: 19, y2: 6 },
        { id: 'w6', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w7', x1: 4, y1: 11, x2: 19, y2: 11 },
        { id: 'w8', x1: 9, y1: 10, x2: 9, y2: 11 },
        { id: 'w9', x1: 19, y1: 10, x2: 19, y2: 11 }
      ]
    },
    {
      id: 'metered-divider',
      title: '10. Ammeter & Voltmeter Test',
      subtitle: '10V, A1 series + VM1 across 3kΩ · 2mA, 6V',
      description: 'Demonstrates ideal 0Ω Ammeter A1 in series (2.000 mA) and infinite-impedance Voltmeter VM1 across R2 (6.000 V).',
      expected: {
        voltages: { n1: 10, n2: 6 },
        currents: { V1: -0.002, A1: 0.002, R1: 0.002, R2: 0.002 },
        totalPower: 0.02
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 10 },
        { id: 'c2', type: 'ammeter', ref: 'A1', gx: 9, gy: 5, rot: 0, value: 0 },
        { id: 'c3', type: 'resistor', ref: 'R1', gx: 15, gy: 5, rot: 0, value: 2000 },
        { id: 'c4', type: 'resistor', ref: 'R2', gx: 19, gy: 8, rot: 90, value: 3000 },
        { id: 'c5', type: 'voltmeter', ref: 'VM1', gx: 24, gy: 8, rot: 90, value: 0 },
        { id: 'c6', type: 'ground', ref: 'GND1', gx: 4, gy: 11, rot: 0, value: 0 },
        { id: 'c7', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c8', type: 'label', ref: 'LBL2', gx: 18, gy: 5, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 7, y2: 5 },
        { id: 'w3', x1: 11, y1: 5, x2: 13, y2: 5 },
        { id: 'w4', x1: 17, y1: 5, x2: 24, y2: 5 },
        { id: 'w5', x1: 19, y1: 5, x2: 19, y2: 6 },
        { id: 'w6', x1: 24, y1: 5, x2: 24, y2: 6 },
        { id: 'w7', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w8', x1: 4, y1: 11, x2: 24, y2: 11 },
        { id: 'w9', x1: 19, y1: 10, x2: 19, y2: 11 },
        { id: 'w10', x1: 24, y1: 10, x2: 24, y2: 11 }
      ]
    },
    {
      id: 'opamp-inverting',
      title: '11. Inverting Op-Amp (Gain -3)',
      subtitle: '2V DC, Rin=1kΩ, Rf=3kΩ, RL=2kΩ · Vout=-6.000V',
      description: 'Ideal DC Op-Amp in inverting configuration: Gain = -Rf/Rin = -3, virtual ground V(vn)=0V, V(Vout)=-6.000V.',
      expected: {
        voltages: { Vin: 2, vn: 0, Vout: -6 },
        currents: { V1: -0.002, R1: 0.002, R2: 0.002, R3: -0.003, U1: 0.005 },
        totalPower: 0.034
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 3, gy: 9, rot: 0, value: 2 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 8, gy: 7, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 15, gy: 4, rot: 0, value: 3000 },
        { id: 'c4', type: 'opamp', ref: 'U1', gx: 15, gy: 8, rot: 0, flipped: true, value: 0 },
        { id: 'c5', type: 'resistor', ref: 'R3', gx: 21, gy: 10, rot: 90, value: 2000 },
        { id: 'c6', type: 'ground', ref: 'GND1', gx: 3, gy: 12, rot: 0, value: 0 },
        { id: 'c7', type: 'label', ref: 'LBL1', gx: 4, gy: 7, rot: 0, name: 'Vin' },
        { id: 'c8', type: 'label', ref: 'LBL2', gx: 11, gy: 7, rot: 0, name: 'vn' },
        { id: 'c9', type: 'label', ref: 'LBL3', gx: 19, gy: 8, rot: 0, name: 'Vout' }
      ],
      wires: [
        { id: 'w1', x1: 3, y1: 7, x2: 6, y2: 7 },
        { id: 'w2', x1: 10, y1: 7, x2: 13, y2: 7 },
        { id: 'w3', x1: 12, y1: 7, x2: 12, y2: 4 },
        { id: 'w4', x1: 12, y1: 4, x2: 13, y2: 4 },
        { id: 'w5', x1: 17, y1: 4, x2: 18, y2: 4 },
        { id: 'w6', x1: 18, y1: 4, x2: 18, y2: 8 },
        { id: 'w7', x1: 17, y1: 8, x2: 21, y2: 8 },
        { id: 'w8', x1: 13, y1: 9, x2: 13, y2: 12 },
        { id: 'w9', x1: 3, y1: 11, x2: 3, y2: 12 },
        { id: 'w10', x1: 3, y1: 12, x2: 21, y2: 12 }
      ]
    },
    {
      id: 'checklist-series-parallel',
      title: '12. Checklist: Series-Parallel',
      subtitle: '12V -> 1kΩ -> (1kΩ || 1kΩ) · 8mA, 4mA/branch, 4V',
      description: 'Report Checklist #1: 12V -> 1kΩ -> (1kΩ || 1kΩ). Total 8.000 mA, 4.000 mA per parallel branch, 4.000 V across the pair.',
      expected: {
        voltages: { n1: 12, n2: 4 },
        currents: { V1: -0.008, R1: 0.008, R2: 0.004, R3: 0.004 },
        totalPower: 0.096
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 9, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 14, gy: 8, rot: 90, value: 1000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 19, gy: 8, rot: 90, value: 1000 },
        { id: 'c5', type: 'ground', ref: 'GND1', gx: 4, gy: 11, rot: 0, value: 0 },
        { id: 'c6', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c7', type: 'label', ref: 'LBL2', gx: 12, gy: 5, rot: 0, name: 'n2' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 7, y2: 5 },
        { id: 'w3', x1: 11, y1: 5, x2: 19, y2: 5 },
        { id: 'w4', x1: 14, y1: 5, x2: 14, y2: 6 },
        { id: 'w5', x1: 19, y1: 5, x2: 19, y2: 6 },
        { id: 'w6', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w7', x1: 4, y1: 11, x2: 19, y2: 11 },
        { id: 'w8', x1: 14, y1: 10, x2: 14, y2: 11 },
        { id: 'w9', x1: 19, y1: 10, x2: 19, y2: 11 }
      ]
    },
    {
      id: 'checklist-two-sources',
      title: '13. Checklist: Two Sources (A=8.33V)',
      subtitle: '10V-1kΩ-A-1kΩ-15V, 1kΩ to GND · 1.67mA & 6.67mA',
      description: 'Report Checklist #2: 10V and 15V sources feeding node A (8.333 V), with 1.667 mA and 6.667 mA branch currents.',
      expected: {
        voltages: { n1: 10, A: 25 / 3, n3: 15 },
        currents: { V1: -5 / 3000, V2: -20 / 3000, R1: 5 / 3000, R2: 25 / 3000, R3: 20 / 3000 },
        totalPower: 350 / 3000
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 8, rot: 0, value: 10 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 8, gy: 5, rot: 0, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 12, gy: 8, rot: 90, value: 1000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 16, gy: 5, rot: 180, value: 1000 },
        { id: 'c5', type: 'vsource', ref: 'V2', gx: 20, gy: 8, rot: 0, value: 15 },
        { id: 'c6', type: 'ground', ref: 'GND1', gx: 12, gy: 11, rot: 0, value: 0 },
        { id: 'c7', type: 'label', ref: 'LBL1', gx: 5, gy: 5, rot: 0, name: 'n1' },
        { id: 'c8', type: 'label', ref: 'LBL2', gx: 12, gy: 5, rot: 0, name: 'A' },
        { id: 'c9', type: 'label', ref: 'LBL3', gx: 19, gy: 5, rot: 0, name: 'n3' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 6, x2: 4, y2: 5 },
        { id: 'w2', x1: 4, y1: 5, x2: 6, y2: 5 },
        { id: 'w3', x1: 10, y1: 5, x2: 14, y2: 5 },
        { id: 'w4', x1: 12, y1: 5, x2: 12, y2: 6 },
        { id: 'w5', x1: 18, y1: 5, x2: 20, y2: 5 },
        { id: 'w6', x1: 20, y1: 5, x2: 20, y2: 6 },
        { id: 'w7', x1: 4, y1: 10, x2: 4, y2: 11 },
        { id: 'w8', x1: 4, y1: 11, x2: 20, y2: 11 },
        { id: 'w9', x1: 20, y1: 10, x2: 20, y2: 11 },
        { id: 'w10', x1: 12, y1: 10, x2: 12, y2: 11 }
      ]
    },
    {
      id: 'checklist-bridge',
      title: '14. Checklist: Bridge (6.86V / 5.14V)',
      subtitle: '12V; 1k/2k | 2k/1k | 1k across · 1.71mA, 8.57mA total',
      description: 'Report Checklist #3: 12V Wheatstone bridge (1k/2k left, 2k/1k right, 1k bridge) yields 6.857V, 5.143V, 1.714mA across, 8.571mA total.',
      expected: {
        voltages: { n_top: 12, A: 48 / 7, B: 36 / 7 },
        currents: { V1: -60 / 7000, R1: 36 / 7000, R2: 24 / 7000, R3: 24 / 7000, R4: 36 / 7000, R5: 12 / 7000 },
        totalPower: 720 / 7000
      },
      components: [
        { id: 'c1', type: 'vsource', ref: 'V1', gx: 4, gy: 9, rot: 0, value: 12 },
        { id: 'c2', type: 'resistor', ref: 'R1', gx: 11, gy: 6, rot: 90, value: 1000 },
        { id: 'c3', type: 'resistor', ref: 'R2', gx: 11, gy: 10, rot: 90, value: 2000 },
        { id: 'c4', type: 'resistor', ref: 'R3', gx: 19, gy: 6, rot: 90, value: 2000 },
        { id: 'c5', type: 'resistor', ref: 'R4', gx: 19, gy: 10, rot: 90, value: 1000 },
        { id: 'c6', type: 'resistor', ref: 'R5', gx: 15, gy: 8, rot: 0, value: 1000 },
        { id: 'c7', type: 'ground', ref: 'GND1', gx: 4, gy: 12, rot: 0, value: 0 },
        { id: 'c8', type: 'label', ref: 'LBL1', gx: 7, gy: 4, rot: 0, name: 'n_top' },
        { id: 'c9', type: 'label', ref: 'LBL2', gx: 12, gy: 8, rot: 0, name: 'A' },
        { id: 'c10', type: 'label', ref: 'LBL3', gx: 18, gy: 8, rot: 0, name: 'B' }
      ],
      wires: [
        { id: 'w1', x1: 4, y1: 7, x2: 4, y2: 4 },
        { id: 'w2', x1: 4, y1: 4, x2: 19, y2: 4 },
        { id: 'w3', x1: 11, y1: 8, x2: 13, y2: 8 },
        { id: 'w4', x1: 17, y1: 8, x2: 19, y2: 8 },
        { id: 'w5', x1: 4, y1: 11, x2: 4, y2: 12 },
        { id: 'w6', x1: 4, y1: 12, x2: 19, y2: 12 }
      ]
    }
  ];

  global.COURSE_CIRCUITS = COURSE_CIRCUITS;
})(typeof window !== 'undefined' ? window : globalThis);

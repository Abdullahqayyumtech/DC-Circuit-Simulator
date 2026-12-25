/**
 * CircuitSim Pro — DC Modified Nodal Analysis (MNA) Solver
 * --------------------------------------------------------
 * Builds and solves A·x = z (extending G·V = I for ideal voltage sources,
 * closed switches, 0 Ω ammeters, and ideal op-amps):
 *   1. extractNetlist    : Union-Find merges wires & T-junctions; GND = 0 V.
 *   2. validateTopology  : Checks values, missing GND, 0 Ω short loops, floating nodes.
 *   3. buildMNASystem    : Stamps conductances (G), current sources (z), & constraints.
 *   4. gaussianElimination: Partial pivoting + back substitution + ||A·x - z||∞ residual check.
 *   5. extractResults    : Computes node voltages, branch currents, power, & KCL wire flow.
 */
(function (global) {
  'use strict';

  const EPS = 1e-12;

  const COMPONENT_PIN_DEFS = {
    resistor:  [{ key: 'a', dx: -2, dy: 0, label: '1' }, { key: 'b', dx: 2, dy: 0, label: '2' }],
    switch:    [{ key: 'a', dx: -2, dy: 0, label: '1' }, { key: 'b', dx: 2, dy: 0, label: '2' }],
    ammeter:   [{ key: 'p', dx: -2, dy: 0, label: '+' }, { key: 'n', dx: 2, dy: 0, label: '-' }],
    voltmeter: [{ key: 'p', dx: -2, dy: 0, label: '+' }, { key: 'n', dx: 2, dy: 0, label: '-' }],
    vsource:   [{ key: 'p', dx: 0, dy: -2, label: '+' }, { key: 'n', dx: 0, dy: 2, label: '-' }],
    isource:   [{ key: 'p', dx: 0, dy: -2, label: '+' }, { key: 'n', dx: 0, dy: 2, label: '-' }],
    opamp:     [{ key: 'vp', dx: -2, dy: -1, label: '+' }, { key: 'vn', dx: -2, dy: 1, label: '-' }, { key: 'out', dx: 2, dy: 0, label: 'OUT' }],
    ground:    [{ key: 'g', dx: 0, dy: 0, label: 'GND' }],
    label:     [{ key: 'a', dx: 0, dy: 0, label: 'NET' }]
  };

  const SI_MULTIPLIERS = {
    G: 1e9, g: 1e9, M: 1e6, k: 1e3, K: 1e3,
    m: 1e-3, u: 1e-6, U: 1e-6, 'µ': 1e-6, n: 1e-9, N: 1e-9, p: 1e-12, P: 1e-12
  };

  const cleanZero = (val) => (Math.abs(val) < EPS ? 0 : val);
  const coordKey = (gx, gy) => Math.round(gx) + ',' + Math.round(gy);
  const trimZeros = (num) => Number(num.toPrecision(6)).toString();
  const elapsedMs = (t0) => Math.max(0.01, Number((((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)).toFixed(2)));

  function rotateOffset(dx, dy, rotDeg) {
    const r = ((rotDeg % 360) + 360) % 360;
    if (r === 90) return { dx: -dy, dy: dx };
    if (r === 180) return { dx: -dx, dy: -dy };
    if (r === 270) return { dx: dy, dy: -dx };
    return { dx, dy };
  }

  function getComponentTerminals(comp) {
    const defs = COMPONENT_PIN_DEFS[comp.type];
    if (!defs) return [];
    const rot = comp.rot || 0;
    const coords = defs.map((def) => {
      const off = rotateOffset(def.dx, def.dy, rot);
      return { key: def.key, label: def.label, gx: Math.round(comp.gx + off.dx), gy: Math.round(comp.gy + off.dy) };
    });
    // Flip swaps pins 0 & 1 (works for 2-terminal parts and op-amp +/- inputs)
    if (comp.flipped && coords.length >= 2) {
      const swapped = [
        { key: coords[0].key, label: coords[0].label, gx: coords[1].gx, gy: coords[1].gy },
        { key: coords[1].key, label: coords[1].label, gx: coords[0].gx, gy: coords[0].gy }
      ];
      return coords.length === 3 ? [swapped[0], swapped[1], coords[2]] : swapped;
    }
    return coords;
  }

  function pointOnSegment(px, py, x1, y1, x2, y2) {
    if ((py - y1) * (x2 - x1) - (px - x1) * (y2 - y1) !== 0) return false;
    return px >= Math.min(x1, x2) && px <= Math.max(x1, x2) && py >= Math.min(y1, y2) && py <= Math.max(y1, y2);
  }

  function parseSIValue(raw) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    if (typeof raw !== 'string') return NaN;
    let s = raw.trim().replace(/(ohms?|Ω|ohm|VDC|VAC|V|A|W)$/i, '').trim();
    if (!s) return NaN;
    const meg = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*meg$/i);
    if (meg) return parseFloat(meg[1]) * 1e6;
    const m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([GMkmunpµ]?)$/i);
    if (!m) return NaN;
    const mult = m[2] ? SI_MULTIPLIERS[m[2]] : 1;
    return mult !== undefined ? parseFloat(m[1]) * mult : NaN;
  }

  function formatSI(val, zeroStr, unit, tiers, space) {
    const v = cleanZero(val), abs = Math.abs(v);
    if (abs === 0) return zeroStr;
    for (let i = 0; i < tiers.length; i++) {
      const [min, scale, dec, prefix] = tiers[i];
      if (abs >= min) {
        const num = dec === null ? trimZeros(v * scale) : (v * scale).toFixed(dec);
        return num + space + prefix + unit;
      }
    }
    return v.toExponential(2) + space + unit;
  }

  const formatVoltage = (v) => formatSI(v, '0.000 V', 'V', [[1e3, 1e-3, 3, 'k'], [0.01, 1, 3, ''], [1e-3, 1e3, 3, 'm'], [1e-6, 1e6, 2, 'µ']], ' ');
  const formatCurrent = (i) => formatSI(i, '0.000 A', 'A', [[1e3, 1e-3, 3, 'k'], [1, 1, 3, ''], [1e-3, 1e3, 3, 'm'], [1e-6, 1e6, 3, 'µ'], [1e-9, 1e9, 2, 'n']], ' ');
  const formatPower = (p) => formatSI(p, '0.00 mW', 'W', [[1e3, 1e-3, 2, 'k'], [1, 1, 2, ''], [1e-3, 1e3, 2, 'm'], [1e-6, 1e6, 2, 'µ']], ' ');
  const formatResistance = (r) => !Number.isFinite(r) ? '∞ Ω' : formatSI(r, '0 Ω', 'Ω', [[1e6, 1e-6, null, 'M'], [1e3, 1e-3, null, 'k'], [1, 1, null, ''], [1e-3, 1e3, null, 'm']], '');

  function formatSourceValue(val, type) {
    if (type === 'vsource') return trimZeros(val) + 'V DC';
    if (type === 'isource') {
      const abs = Math.abs(val);
      if (abs >= 1 || abs === 0) return trimZeros(val) + 'A DC';
      if (abs >= 1e-3) return trimZeros(val * 1e3) + 'mA DC';
      if (abs >= 1e-6) return trimZeros(val * 1e6) + 'µA DC';
      return val.toExponential(2) + 'A DC';
    }
    return String(val);
  }

  function createUnionFind() {
    const parent = Object.create(null);
    const add = (k) => { if (!(k in parent)) parent[k] = k; };
    function find(k) {
      add(k);
      let root = k;
      while (parent[root] !== root) root = parent[root];
      while (k !== root) { const next = parent[k]; parent[k] = root; k = next; }
      return root;
    }
    function union(a, b) {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[rb] = ra;
    }
    return { find, union };
  }

  /** Step 1: Merge wires, component pins, and T-junctions into electrical nets (GND = 0 V). */
  function extractNetlist(circuit) {
    const components = circuit.components || [], wires = circuit.wires || [];
    const uf = createUnionFind(), pointMeta = new Map();

    function reg(gx, gy) {
      const rx = Math.round(gx), ry = Math.round(gy), k = rx + ',' + ry;
      uf.find(k);
      if (!pointMeta.has(k)) pointMeta.set(k, { gx: rx, gy: ry });
      return k;
    }

    const cleanWires = wires.map((w) => {
      const x1 = Math.round(w.x1), y1 = Math.round(w.y1), x2 = Math.round(w.x2), y2 = Math.round(w.y2);
      const k1 = reg(x1, y1), k2 = reg(x2, y2);
      uf.union(k1, k2);
      return { id: w.id, x1, y1, x2, y2, k1, k2 };
    });

    const compTerminals = new Map();
    components.forEach((c) => {
      compTerminals.set(c.id, getComponentTerminals(c).map((t) => ({ ...t, coordKey: reg(t.gx, t.gy) })));
    });

    // Connect T-junctions (points landing on wire interiors) & count wire/pin incidences
    const incidenceCount = new Map();
    const inc = (k, n) => incidenceCount.set(k, (incidenceCount.get(k) || 0) + (n || 1));

    cleanWires.forEach((w) => {
      if (w.x1 === w.x2 && w.y1 === w.y2) return;
      inc(w.k1); inc(w.k2);
    });
    components.forEach((c) => {
      if (c.type !== 'label') (compTerminals.get(c.id) || []).forEach((t) => inc(t.coordKey));
    });
    pointMeta.forEach((pt, pKey) => {
      for (let i = 0; i < cleanWires.length; i++) {
        const w = cleanWires[i];
        if ((w.x1 !== w.x2 || w.y1 !== w.y2) && pointOnSegment(pt.gx, pt.gy, w.x1, w.y1, w.x2, w.y2)) {
          uf.union(pKey, w.k1);
          const isEnd = (pt.gx === w.x1 && pt.gy === w.y1) || (pt.gx === w.x2 && pt.gy === w.y2);
          if (!isEnd) inc(pKey, 2);
        }
      }
    });

    // Merge all Ground components into one global 0 V reference root
    let groundRoot = null;
    components.filter((c) => c.type === 'ground').forEach((g) => {
      const t = compTerminals.get(g.id);
      if (t && t.length) {
        if (groundRoot === null) groundRoot = uf.find(t[0].coordKey);
        else { uf.union(groundRoot, t[0].coordKey); groundRoot = uf.find(groundRoot); }
      }
    });
    if (groundRoot !== null) groundRoot = uf.find(groundRoot);

    const rootToPoints = new Map();
    pointMeta.forEach((pt, pKey) => {
      const r = uf.find(pKey);
      if (!rootToPoints.has(r)) rootToPoints.set(r, []);
      rootToPoints.get(r).push({ gx: pt.gx, gy: pt.gy, coordKey: pKey });
    });

    const explicitLabels = new Map();
    components.filter((c) => c.type === 'label' && c.name && c.name.trim()).forEach((lbl) => {
      const t = compTerminals.get(lbl.id);
      if (t && t.length) {
        const r = uf.find(t[0].coordKey);
        if (!explicitLabels.has(r)) explicitLabels.set(r, lbl.name.trim());
      }
    });

    const byCoords = (a, b) => (a.gx !== b.gx ? a.gx - b.gx : a.gy - b.gy);
    const nonGroundRoots = [];
    rootToPoints.forEach((pts, root) => {
      if (root === groundRoot) return;
      pts.sort(byCoords);
      nonGroundRoots.push({ root, anchor: pts[0], pts });
    });
    nonGroundRoots.sort((a, b) => (a.anchor.gy !== b.anchor.gy ? a.anchor.gy - b.anchor.gy : a.anchor.gx - b.anchor.gx));

    const usedNames = new Set(), rootToNet = new Map(), nets = [];
    if (groundRoot !== null) {
      const gName = explicitLabels.get(groundRoot) || 'GND';
      usedNames.add(gName);
      const gPts = (rootToPoints.get(groundRoot) || []).sort(byCoords);
      const gNet = { id: 'GND', name: gName, isGround: true, mnaIndex: -1, points: gPts };
      rootToNet.set(groundRoot, gNet);
      nets.push(gNet);
    }

    const reservedNames = new Map();
    nonGroundRoots.forEach((e) => {
      const lbl = explicitLabels.get(e.root);
      if (lbl && !usedNames.has(lbl)) { usedNames.add(lbl); reservedNames.set(e.root, lbl); }
    });

    let autoIdx = 1;
    nonGroundRoots.forEach((e, idx) => {
      let name = reservedNames.get(e.root);
      if (!name) {
        while (usedNames.has('n' + autoIdx)) autoIdx++;
        name = 'n' + autoIdx++;
        usedNames.add(name);
      }
      const net = { id: 'net_' + (idx + 1), name, isGround: false, mnaIndex: idx, points: e.pts };
      rootToNet.set(e.root, net);
      nets.push(net);
    });

    const compNetMap = new Map();
    components.forEach((c) => {
      compNetMap.set(c.id, (compTerminals.get(c.id) || []).map((t) => ({ ...t, net: rootToNet.get(uf.find(t.coordKey)) })));
    });

    const wireNetMap = new Map();
    cleanWires.forEach((w) => wireNetMap.set(w.id, rootToNet.get(uf.find(w.k1))));

    const junctions = [];
    incidenceCount.forEach((count, pKey) => {
      if (count >= 3 && pointMeta.has(pKey)) {
        const pt = pointMeta.get(pKey);
        junctions.push({ gx: pt.gx, gy: pt.gy, coordKey: pKey });
      }
    });

    return {
      nets,
      nonGroundCount: nonGroundRoots.length,
      groundNet: groundRoot !== null ? rootToNet.get(groundRoot) : null,
      compNetMap,
      wireNetMap,
      cleanWires,
      junctions,
      coordNet: (gx, gy) => {
        const k = coordKey(gx, gy);
        return pointMeta.has(k) ? (rootToNet.get(uf.find(k)) || null) : null;
      }
    };
  }

  /** Step 2a: Detect zero-ohm short circuits & conflicting voltage/op-amp loops. */
  function detectZeroOhmLoops(components, compNetMap, groundNetId) {
    const branches = [];
    components.forEach((c) => {
      const terms = compNetMap.get(c.id);
      if (!terms) return;
      if ((c.type === 'vsource' || c.type === 'ammeter' || (c.type === 'switch' && c.closed !== false)) && terms.length === 2) {
        branches.push({ comp: c, nA: terms[0].net.id, nB: terms[1].net.id });
      } else if (c.type === 'opamp' && groundNetId && terms.length === 3) {
        branches.push({ comp: c, nA: terms[2].net.id, nB: groundNetId });
      }
    });

    for (let i = 0; i < branches.length; i++) {
      const br = branches[i];
      if (br.nA === br.nB) {
        if (br.comp.type === 'vsource') {
          return { code: 'SHORTED_SOURCE', title: 'Shorted Voltage Source', message: 'Voltage source ' + br.comp.ref + ' has both terminals shorted together (0 Ω).', highlightComponentIds: [br.comp.id], highlightNetIds: [br.nA] };
        }
        if (br.comp.type === 'opamp') {
          return { code: 'SHORTED_SOURCE', title: 'Shorted Op-Amp Output', message: 'Op-Amp ' + br.comp.ref + ' output is shorted directly to Ground (0 Ω).', highlightComponentIds: [br.comp.id], highlightNetIds: [br.nA] };
        }
        return { code: 'SHORTED_ZERO_LOOP', title: 'Zero-Resistance Short Loop', message: br.comp.ref + ' has both terminals on the same node (' + br.nA + ').', highlightComponentIds: [br.comp.id], highlightNetIds: [br.nA] };
      }
    }

    const adj = new Map();
    branches.forEach((br, idx) => {
      if (!adj.has(br.nA)) adj.set(br.nA, []);
      if (!adj.has(br.nB)) adj.set(br.nB, []);
      adj.get(br.nA).push({ to: br.nB, idx });
      adj.get(br.nB).push({ to: br.nA, idx });
    });

    const visited = new Set(), parentNet = new Map(), parentBr = new Map();
    for (const start of adj.keys()) {
      if (visited.has(start)) continue;
      const stack = [{ net: start, from: -1 }];
      visited.add(start); parentNet.set(start, null); parentBr.set(start, -1);

      while (stack.length) {
        const cur = stack.pop();
        for (const edge of (adj.get(cur.net) || [])) {
          if (edge.idx === cur.from) continue;
          if (!visited.has(edge.to)) {
            visited.add(edge.to); parentNet.set(edge.to, cur.net); parentBr.set(edge.to, edge.idx);
            stack.push({ net: edge.to, from: edge.idx });
          } else {
            const cycleBr = [branches[edge.idx]], cycleNets = new Set([cur.net, edge.to]), anc = new Set();
            for (let t = cur.net; t != null; t = parentNet.get(t)) anc.add(t);
            let lca = null;
            for (let t = edge.to; t != null; t = parentNet.get(t)) {
              if (anc.has(t)) { lca = t; break; }
              cycleNets.add(t);
              if (parentBr.get(t) >= 0) cycleBr.push(branches[parentBr.get(t)]);
            }
            for (let t = cur.net; t != null && t !== lca; t = parentNet.get(t)) {
              cycleNets.add(t);
              if (parentBr.get(t) >= 0) cycleBr.push(branches[parentBr.get(t)]);
            }
            const hasSource = cycleBr.some((b) => b.comp.type === 'vsource' || b.comp.type === 'opamp');
            const refs = cycleBr.map((b) => b.comp.ref).join(', '), ids = cycleBr.map((b) => b.comp.id);
            return hasSource
              ? { code: 'SHORTED_SOURCE', title: 'Shorted / Conflicting Voltage Source', message: 'Zero-ohm loop involving ' + refs + '. Driven sources cannot be shorted or placed in parallel.', highlightComponentIds: ids, highlightNetIds: Array.from(cycleNets) }
              : { code: 'SHORTED_ZERO_LOOP', title: 'Zero-Resistance Parallel Loop', message: 'Zero-ohm parallel loop involving ' + refs + '.', highlightComponentIds: ids, highlightNetIds: Array.from(cycleNets) };
          }
        }
      }
    }
    return null;
  }

  /** Step 2b: Validate values, ground reference, zero-ohm loops, and floating nodes (BFS). */
  function validateTopology(components, netlist) {
    for (const c of components) {
      if (c.type === 'resistor' && (!Number.isFinite(c.value) || c.value <= 0)) {
        return { code: 'INVALID_VALUE', title: 'Invalid Resistor Value', message: c.ref + ' has invalid resistance (' + c.value + ' Ω). Must be > 0 Ω.', highlightComponentIds: [c.id], highlightNetIds: [] };
      }
      if ((c.type === 'vsource' || c.type === 'isource') && !Number.isFinite(c.value)) {
        return { code: 'INVALID_VALUE', title: 'Invalid Source Value', message: c.ref + ' has an invalid numeric value.', highlightComponentIds: [c.id], highlightNetIds: [] };
      }
    }

    if (!netlist.groundNet) {
      return { code: 'MISSING_GROUND', title: 'Missing Ground Reference', message: 'No Ground (GND) symbol is present. Place and connect a Ground to define 0.000 V.', highlightComponentIds: components.map((c) => c.id), highlightNetIds: [] };
    }

    const loopErr = detectZeroOhmLoops(components, netlist.compNetMap, netlist.groundNet.id);
    if (loopErr) return loopErr;

    // BFS along DC-conductive elements from Ground to catch floating subcircuits
    const adj = new Map();
    netlist.nets.forEach((n) => adj.set(n.id, []));
    components.forEach((c) => {
      const terms = netlist.compNetMap.get(c.id);
      if (!terms) return;
      if ((c.type === 'resistor' || c.type === 'vsource' || c.type === 'ammeter' || (c.type === 'switch' && c.closed !== false)) && terms.length === 2) {
        adj.get(terms[0].net.id).push(terms[1].net.id);
        adj.get(terms[1].net.id).push(terms[0].net.id);
      } else if (c.type === 'opamp' && terms.length === 3) {
        adj.get(netlist.groundNet.id).push(terms[2].net.id);
        adj.get(terms[2].net.id).push(netlist.groundNet.id);
      }
    });

    const grounded = new Set([netlist.groundNet.id]), queue = [netlist.groundNet.id];
    while (queue.length) {
      const cur = queue.shift();
      for (const next of (adj.get(cur) || [])) {
        if (!grounded.has(next)) { grounded.add(next); queue.push(next); }
      }
    }

    const floating = netlist.nets.filter((n) => !grounded.has(n.id));
    if (floating.length) {
      const floatingIds = floating.map((n) => n.id);
      const compIds = components.filter((c) => (netlist.compNetMap.get(c.id) || []).some((t) => !grounded.has(t.net.id))).map((c) => c.id);
      return { code: 'FLOATING_NODE', title: 'Floating Node / Disconnected Subcircuit', message: 'Node(s) ' + floating.map((n) => n.name).join(', ') + ' have no DC path to Ground (GND).', highlightComponentIds: compIds, highlightNetIds: floatingIds };
    }

    // Catch unconnected component terminals (e.g., an open resistor end hanging in midair)
    const netTermCount = new Map();
    components.forEach((c) => {
      if (c.type === 'label') return;
      (netlist.compNetMap.get(c.id) || []).forEach((t) => {
        netTermCount.set(t.net.id, (netTermCount.get(t.net.id) || 0) + 1);
      });
    });
    for (const c of components) {
      if (c.type === 'ground' || c.type === 'label') continue;
      for (const t of (netlist.compNetMap.get(c.id) || [])) {
        if ((netTermCount.get(t.net.id) || 0) < 2) {
          const kind = c.type === 'resistor' ? 'Resistor' : 'Component';
          return {
            code: 'FLOATING_NODE',
            title: 'Unconnected ' + kind + ' End / Floating Node',
            message: c.ref + ' has an unconnected terminal at node ' + t.net.name + '. Connect both ends to complete the circuit.',
            highlightComponentIds: [c.id],
            highlightNetIds: [t.net.id]
          };
        }
      }
    }
    return null;
  }

  /** Step 3: Stamp resistors (G), current sources (z), and MNA constraint branches into A·x = z. */
  function buildMNASystem(components, netlist) {
    const N = netlist.nonGroundCount;
    const voltageBranches = components.filter((c) => c.type === 'vsource' || c.type === 'ammeter' || c.type === 'opamp' || (c.type === 'switch' && c.closed !== false));
    const K = N + voltageBranches.length;
    const A = Array.from({ length: K }, () => new Array(K).fill(0));
    const z = new Array(K).fill(0);
    const kclTerms = Array.from({ length: N }, () => []);

    // Stamp resistors: conductance g = 1/R into top-left N×N matrix G
    components.forEach((c) => {
      if (c.type !== 'resistor') return;
      const [tA, tB] = netlist.compNetMap.get(c.id);
      const a = tA.net, b = tB.net;
      if (a.id === b.id) return; // Self-shorted resistor adds zero net conductance
      const g = 1 / c.value, rStr = formatResistance(c.value);
      if (a.mnaIndex >= 0) {
        A[a.mnaIndex][a.mnaIndex] += g;
        kclTerms[a.mnaIndex].push(b.mnaIndex >= 0 ? `(V(${a.name}) - V(${b.name}))/${rStr}` : `V(${a.name})/${rStr}`);
      }
      if (b.mnaIndex >= 0) {
        A[b.mnaIndex][b.mnaIndex] += g;
        kclTerms[b.mnaIndex].push(a.mnaIndex >= 0 ? `(V(${b.name}) - V(${a.name}))/${rStr}` : `V(${b.name})/${rStr}`);
      }
      if (a.mnaIndex >= 0 && b.mnaIndex >= 0) { A[a.mnaIndex][b.mnaIndex] -= g; A[b.mnaIndex][a.mnaIndex] -= g; }
    });

    // Stamp DC current sources into RHS z (passive branch current I = -val enters p, exits n)
    components.forEach((c) => {
      if (c.type !== 'isource') return;
      const [p, n] = netlist.compNetMap.get(c.id).map((t) => t.net);
      if (p.mnaIndex >= 0) { z[p.mnaIndex] += c.value; kclTerms[p.mnaIndex].push('I(' + c.ref + ')'); }
      if (n.mnaIndex >= 0) { z[n.mnaIndex] -= c.value; kclTerms[n.mnaIndex].push('-I(' + c.ref + ')'); }
    });

    // Stamp MNA extra equations & current unknowns for V-sources, closed switches, ammeters, and op-amps
    const branchRowMap = new Map(), constraintEqs = [];
    voltageBranches.forEach((c, mIdx) => {
      const row = N + mIdx;
      branchRowMap.set(c.id, row);
      const terms = netlist.compNetMap.get(c.id);

      if (c.type === 'opamp') {
        const [vp, vn, vo] = terms.map((t) => t.net);
        if (vo.mnaIndex >= 0) { A[vo.mnaIndex][row] += 1; kclTerms[vo.mnaIndex].push('I(' + c.ref + ')'); }
        if (vp.mnaIndex >= 0) A[row][vp.mnaIndex] += 1;
        if (vn.mnaIndex >= 0) A[row][vn.mnaIndex] -= 1;
        constraintEqs.push(`V(${vp.name}) - V(${vn.name}) = 0 V  [${c.ref} Ideal Op-Amp]`);
        return;
      }

      const [p, n] = terms.map((t) => t.net);
      const vVal = c.type === 'vsource' ? c.value : 0;
      if (p.mnaIndex >= 0) { A[p.mnaIndex][row] += 1; A[row][p.mnaIndex] += 1; kclTerms[p.mnaIndex].push('I(' + c.ref + ')'); }
      if (n.mnaIndex >= 0) { A[n.mnaIndex][row] -= 1; A[row][n.mnaIndex] -= 1; kclTerms[n.mnaIndex].push('-I(' + c.ref + ')'); }
      z[row] = vVal;
      constraintEqs.push(`V(${p.name}) - V(${n.name}) = ${vVal} V  [${c.ref}]`);
    });

    return { N, M: voltageBranches.length, A, z, kclTerms, constraintEqs, voltageBranches, branchRowMap };
  }

  function computeMaxResidual(A, x, z) {
    let maxErr = 0;
    for (let i = 0; i < z.length; i++) {
      let ax = 0;
      for (let j = 0; j < x.length; j++) ax += A[i][j] * x[j];
      maxErr = Math.max(maxErr, Math.abs(ax - z[i]));
    }
    return maxErr;
  }

  /** Step 4: Gaussian elimination with partial pivoting + numerical residual verification. */
  function gaussianElimination(A, z) {
    const n = z.length;
    if (n === 0) return [];
    const M = Array.from({ length: n }, (_, i) => {
      const row = new Float64Array(n + 1);
      for (let j = 0; j < n; j++) row[j] = A[i][j];
      row[n] = z[i];
      return row;
    });

    for (let col = 0; col < n; col++) {
      let maxRow = col, maxVal = Math.abs(M[col][col]);
      for (let row = col + 1; row < n; row++) {
        const v = Math.abs(M[row][col]);
        if (v > maxVal) { maxVal = v; maxRow = row; }
      }
      if (maxVal < 1e-13) return null;
      if (maxRow !== col) { const tmp = M[col]; M[col] = M[maxRow]; M[maxRow] = tmp; }

      const pivot = M[col][col];
      for (let row = col + 1; row < n; row++) {
        const factor = M[row][col] / pivot;
        if (factor === 0) continue;
        M[row][col] = 0;
        for (let k = col + 1; k <= n; k++) M[row][k] -= factor * M[col][k];
      }
    }

    const x = new Array(n);
    for (let row = n - 1; row >= 0; row--) {
      let sum = M[row][n];
      for (let col = row + 1; col < n; col++) sum -= M[row][col] * x[col];
      x[row] = sum / M[row][row];
    }

    let maxZ = 1;
    for (let i = 0; i < n; i++) maxZ = Math.max(maxZ, Math.abs(z[i]));
    const residual = computeMaxResidual(A, x, z);
    if (!Number.isFinite(residual) || residual > 1e-6 * maxZ) return null;
    return x;
  }

  /** Step 5a: Compute exact current flow along each wire segment for dot animation via KCL. */
  function computeWireCurrents(netlist, components, componentResults) {
    const wireCurrents = new Map(), wires = netlist.cleanWires;
    if (!wires.length) return wireCurrents;

    const allVerts = new Map();
    const addV = (gx, gy) => { const k = coordKey(gx, gy); if (!allVerts.has(k)) allVerts.set(k, { gx, gy }); };
    wires.forEach((w) => { addV(w.x1, w.y1); addV(w.x2, w.y2); });
    components.forEach((c) => (netlist.compNetMap.get(c.id) || []).forEach((t) => addV(t.gx, t.gy)));

    const subSegs = [];
    wires.forEach((w) => {
      if (w.x1 === w.x2 && w.y1 === w.y2) { wireCurrents.set(w.id, []); return; }
      const pts = [];
      allVerts.forEach((pt) => { if (pointOnSegment(pt.gx, pt.gy, w.x1, w.y1, w.x2, w.y2)) pts.push(pt); });
      const dx = w.x2 - w.x1, dy = w.y2 - w.y1;
      pts.sort((a, b) => (dx !== 0 ? (a.gx - w.x1) / dx : (a.gy - w.y1) / dy) - (dx !== 0 ? (b.gx - w.x1) / dx : (b.gy - w.y1) / dy));
      const uniq = pts.filter((p, i) => i === 0 || p.gx !== pts[i - 1].gx || p.gy !== pts[i - 1].gy);
      const segs = [];
      for (let i = 0; i < uniq.length - 1; i++) {
        const seg = {
          wireId: w.id, x1: uniq[i].gx, y1: uniq[i].gy, x2: uniq[i + 1].gx, y2: uniq[i + 1].gy,
          k1: coordKey(uniq[i].gx, uniq[i].gy), k2: coordKey(uniq[i + 1].gx, uniq[i + 1].gy),
          netId: netlist.wireNetMap.get(w.id) ? netlist.wireNetMap.get(w.id).id : null, current: 0
        };
        subSegs.push(seg); segs.push(seg);
      }
      wireCurrents.set(w.id, segs);
    });

    const injection = new Map();
    const addInj = (k, v) => injection.set(k, (injection.get(k) || 0) + v);
    components.forEach((c) => {
      if (c.type === 'ground' || c.type === 'label' || c.type === 'voltmeter') return;
      const res = componentResults.get(c.id), terms = netlist.compNetMap.get(c.id);
      if (!res || !terms) return;
      if (c.type === 'opamp') { if (terms.length === 3) addInj(terms[2].coordKey, -res.current); return; }
      if (terms.length >= 2) { addInj(terms[0].coordKey, -res.current); addInj(terms[1].coordKey, +res.current); }
    });

    const groundPinKeys = new Set();
    components.filter((c) => c.type === 'ground').forEach((c) => (netlist.compNetMap.get(c.id) || []).forEach((t) => groundPinKeys.add(t.coordKey)));

    const segsByNet = new Map();
    subSegs.forEach((s) => { if (s.netId) { if (!segsByNet.has(s.netId)) segsByNet.set(s.netId, []); segsByNet.get(s.netId).push(s); } });

    segsByNet.forEach((segs) => {
      const adjW = new Map();
      segs.forEach((s) => {
        if (!adjW.has(s.k1)) adjW.set(s.k1, []);
        if (!adjW.has(s.k2)) adjW.set(s.k2, []);
        adjW.get(s.k1).push({ to: s.k2, seg: s }); adjW.get(s.k2).push({ to: s.k1, seg: s });
      });

      const visited = new Set();
      adjW.forEach((_, startV) => {
        if (visited.has(startV)) return;
        const verts = [], segSet = new Set(), q = [startV];
        visited.add(startV);
        while (q.length) {
          const v = q.shift();
          verts.push(v);
          for (const e of (adjW.get(v) || [])) {
            segSet.add(e.seg);
            if (!visited.has(e.to)) { visited.add(e.to); q.push(e.to); }
          }
        }
        if (verts.length <= 1) return;
        const gIdx = verts.findIndex((vk) => groundPinKeys.has(vk));
        if (gIdx >= 0 && gIdx !== verts.length - 1) [verts[gIdx], verts[verts.length - 1]] = [verts[verts.length - 1], verts[gIdx]];

        const vIdx = new Map(verts.map((vk, i) => [vk, i])), nV = verts.length - 1;
        const L = Array.from({ length: nV }, () => new Array(nV).fill(0));
        const rhs = Array.from({ length: nV }, (_, i) => injection.get(verts[i]) || 0);
        segSet.forEach((s) => {
          const i1 = vIdx.get(s.k1), i2 = vIdx.get(s.k2);
          if (i1 === i2) return;
          if (i1 < nV) L[i1][i1] += 1;
          if (i2 < nV) L[i2][i2] += 1;
          if (i1 < nV && i2 < nV) { L[i1][i2] -= 1; L[i2][i1] -= 1; }
        });
        const phi = gaussianElimination(L, rhs);
        if (!phi) return;
        phi.push(0);
        segSet.forEach((s) => { s.current = cleanZero(phi[vIdx.get(s.k1)] - phi[vIdx.get(s.k2)]); });
      });
    });
    return wireCurrents;
  }

  function makeErrorResult(netlist, error, t0) {
    return {
      status: 'error', error, message: error.title + ': ' + error.message, solveTimeMs: elapsedMs(t0),
      netlist, nodeVoltages: [], branchCurrents: [], powerDissipation: [],
      totalPowerDissipated: 0, totalPowerSupplied: 0, netVoltages: new Map(),
      componentResults: new Map(), wireCurrents: new Map(), matrixInfo: null
    };
  }

  /** Main DC Circuit Solver Entry Point. */
  function solveCircuit(circuit) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const components = circuit.components || [], wires = circuit.wires || [];
    const activeComps = components.filter((c) => c.type !== 'ground' && c.type !== 'label');

    if (!components.length && !wires.length) {
      return {
        status: 'idle', message: 'Canvas is empty. Place components and connect a Ground to simulate.', solveTimeMs: 0,
        nodeVoltages: [], branchCurrents: [], powerDissipation: [], totalPowerDissipated: 0, totalPowerSupplied: 0,
        netVoltages: new Map(), componentResults: new Map(), wireCurrents: new Map()
      };
    }

    const netlist = extractNetlist(circuit);
    const topoErr = validateTopology(components, netlist);
    if (topoErr) return makeErrorResult(netlist, topoErr, t0);

    if (!activeComps.length && netlist.nonGroundCount === 0) {
      return {
        status: 'converged', message: 'Reference Ground (0.000 V)', solveTimeMs: elapsedMs(t0), netlist,
        nodeVoltages: [{ netId: netlist.groundNet.id, name: netlist.groundNet.name, voltage: 0, isGround: true }],
        branchCurrents: [], powerDissipation: [], totalPowerDissipated: 0, totalPowerSupplied: 0,
        netVoltages: new Map([[netlist.groundNet.id, 0]]), componentResults: new Map(), wireCurrents: new Map(), matrixInfo: null
      };
    }

    const mna = buildMNASystem(components, netlist);
    const x = gaussianElimination(mna.A, mna.z);
    if (!x) {
      const hasOpAmp = components.some((c) => c.type === 'opamp');
      return makeErrorResult(netlist, {
        code: 'SINGULAR_MATRIX',
        title: hasOpAmp ? 'Unconstrained / Open-Loop Op-Amp' : 'Singular Circuit Matrix',
        message: hasOpAmp
          ? 'The nodal matrix is singular. Ensure every Ideal Op-Amp has negative feedback from OUT to (−) and DC paths on both inputs.'
          : 'The nodal matrix G·V = I is singular. Check for shorted sources or floating components.',
        highlightComponentIds: [], highlightNetIds: []
      }, t0);
    }

    const netVoltages = new Map(), nodeVoltages = [];
    netlist.nets.forEach((net) => {
      const v = net.isGround ? 0 : cleanZero(x[net.mnaIndex]);
      netVoltages.set(net.id, v);
      nodeVoltages.push({ netId: net.id, name: net.name, voltage: v, isGround: net.isGround });
    });
    nodeVoltages.sort((a, b) => (a.isGround !== b.isGround ? (a.isGround ? 1 : -1) : a.name.localeCompare(b.name, undefined, { numeric: true })));

    const componentResults = new Map(), branchCurrents = [], powerDissipation = [];
    let totalPOut = 0, totalPSup = 0;

    components.forEach((c) => {
      if (c.type === 'ground' || c.type === 'label') return;
      const terms = netlist.compNetMap.get(c.id);
      const isOp = c.type === 'opamp';
      const nA = isOp ? terms[2].net : terms[0].net;
      const nB = isOp ? netlist.groundNet : terms[1].net;
      const vA = netVoltages.get(nA.id) || 0, vB = netVoltages.get(nB.id) || 0;
      const vDrop = cleanZero(vA - vB);

      let current = 0;
      if (c.type === 'resistor') current = cleanZero(vDrop / c.value);
      else if (c.type === 'isource') current = cleanZero(-c.value);
      else if (isOp || c.type === 'vsource' || c.type === 'ammeter' || (c.type === 'switch' && c.closed !== false)) {
        current = cleanZero(x[mna.branchRowMap.get(c.id)]);
      }

      const power = cleanZero(vDrop * current);
      if (power > 0) totalPOut += power;
      if (power < 0) totalPSup += -power;

      componentResults.set(c.id, { id: c.id, ref: c.ref, type: c.type, netA: nA.id, netB: nB.id, netAName: nA.name, netBName: nB.name, vA, vB, voltageDrop: vDrop, current, power });
      if (c.type !== 'voltmeter') branchCurrents.push({ id: c.id, ref: c.ref, type: c.type, current, signedCurrent: current });
      if (c.type === 'resistor' || c.type === 'vsource' || c.type === 'isource' || isOp) powerDissipation.push({ id: c.id, ref: c.ref, type: c.type, power });
    });

    branchCurrents.sort((a, b) => a.ref.localeCompare(b.ref, undefined, { numeric: true }));
    powerDissipation.sort((a, b) => ((a.type === 'resistor' ? 0 : 1) - (b.type === 'resistor' ? 0 : 1)) || a.ref.localeCompare(b.ref, undefined, { numeric: true }));

    const unknownLabels = [
      ...netlist.nets.filter((n) => !n.isGround).map((n) => 'V(' + n.name + ')'),
      ...mna.voltageBranches.map((c) => 'I(' + c.ref + ')')
    ];
    const kclEquations = netlist.nets.filter((n) => !n.isGround).map((n) => {
      const expr = (mna.kclTerms[n.mnaIndex].join(' + ').replace(/\+ -/g, '- ')) || '0';
      return `${expr} = 0  [KCL @ ${n.name}]`;
    });

    return {
      status: 'converged',
      message: 'Simulation converged',
      solveTimeMs: elapsedMs(t0),
      netlist,
      nodeVoltages,
      branchCurrents,
      powerDissipation,
      totalPowerDissipated: cleanZero(totalPOut),
      totalPowerSupplied: cleanZero(totalPSup),
      powerBalanceError: cleanZero(totalPOut - totalPSup),
      netVoltages,
      componentResults,
      wireCurrents: computeWireCurrents(netlist, components, componentResults),
      matrixInfo: {
        N: mna.N, M: mna.M, A: mna.A, z: mna.z, x: x.map(cleanZero),
        residual: cleanZero(computeMaxResidual(mna.A, x, mna.z)),
        unknownLabels, kclEquations, constraintEquations: mna.constraintEqs
      }
    };
  }

  global.CircuitSolver = {
    COMPONENT_PIN_DEFS,
    getComponentTerminals,
    pointOnSegment,
    parseSIValue,
    formatVoltage,
    formatCurrent,
    formatPower,
    formatResistance,
    formatSourceValue,
    extractNetlist,
    solveCircuit
  };
})(typeof window !== 'undefined' ? window : globalThis);

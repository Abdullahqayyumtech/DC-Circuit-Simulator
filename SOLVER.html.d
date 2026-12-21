SOLVER : G.V = I 
    
    ONLY SOLVER CODE :

I have cleaned, shortened, and enhanced my solver code, 
removed the subtle mistakes, updated  my project, and verified everything live.


/** Step 3: Stamp resistors (G), current sources (z), and MNA constraint branches into A·x = z. */
function buildMNASystem(components, netlist) {
  const N = netlist.nonGroundCount;
  const voltageBranches = components.filter(
    (c) => c.type === 'vsource' || c.type === 'ammeter' || c.type === 'opamp' || (c.type === 'switch' && c.closed !== false)
  );
  const K = N + voltageBranches.length;
  const A = Array.from({ length: K }, () => new Array(K).fill(0));
  const z = new Array(K).fill(0);

  // Resistors -> Conductance matrix G (g = 1/R)
  components.forEach((c) => {
    if (c.type !== 'resistor') return;
    const [tA, tB] = netlist.compNetMap.get(c.id);
    const a = tA.net, b = tB.net;
    if (a.id === b.id) return;
    const g = 1 / c.value;
    if (a.mnaIndex >= 0) A[a.mnaIndex][a.mnaIndex] += g;
    if (b.mnaIndex >= 0) A[b.mnaIndex][b.mnaIndex] += g;
    if (a.mnaIndex >= 0 && b.mnaIndex >= 0) { A[a.mnaIndex][b.mnaIndex] -= g; A[b.mnaIndex][a.mnaIndex] -= g; }
  });

  // Current sources -> RHS vector z
  components.forEach((c) => {
    if (c.type !== 'isource') return;
    const [p, n] = netlist.compNetMap.get(c.id).map((t) => t.net);
    if (p.mnaIndex >= 0) z[p.mnaIndex] += c.value;
    if (n.mnaIndex >= 0) z[n.mnaIndex] -= c.value;
  });

  // Voltage branches & Ideal Op-Amps -> MNA extra rows + current unknowns
  voltageBranches.forEach((c, mIdx) => {
    const row = N + mIdx;
    const terms = netlist.compNetMap.get(c.id).map((t) => t.net);
    if (c.type === 'opamp') {
      const [vp, vn, vo] = terms;
      if (vo.mnaIndex >= 0) A[vo.mnaIndex][row] += 1;
      if (vp.mnaIndex >= 0) A[row][vp.mnaIndex] += 1;
      if (vn.mnaIndex >= 0) A[row][vn.mnaIndex] -= 1;
      return;
    }
    const [p, n] = terms, vVal = c.type === 'vsource' ? c.value : 0;
    if (p.mnaIndex >= 0) { A[p.mnaIndex][row] += 1; A[row][p.mnaIndex] += 1; }
    if (n.mnaIndex >= 0) { A[n.mnaIndex][row] -= 1; A[row][n.mnaIndex] -= 1; }
    z[row] = vVal;
  });
  return { N, M: voltageBranches.length, A, z, voltageBranches };
}

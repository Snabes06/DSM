import { TOTAL_SECTIONS } from './constants.js';

// Trigger the same logic as clicking the complete button
export function tryMarkComplete() {
  const completeBtn = document.getElementById('completeBtn');
  if (completeBtn) completeBtn.click();
}

// Strict validation of puzzle wiring by terminal IDs
export function tryAutoComplete(canvas) {
  const section = Number(canvas.dataset.section || '0');
  const wires = Array.from(canvas.querySelectorAll('.wire'));
  if (wires.length === 0) return;
  const connections = wires
    .map(w => ({ n1: w.dataset.n1, n2: w.dataset.n2 }))
    .filter(p => p.n1 && p.n2);
  if (connections.length === 0) return;

  const batteries = Array.from(canvas.querySelectorAll('.placed-block.battery'));
  const lamps = Array.from(canvas.querySelectorAll('.placed-block.lamp'));
  if (batteries.length === 0 || lamps.length === 0) return;

  const switches = Array.from(canvas.querySelectorAll('.placed-block.switch'));

  const hasEdge = (a, b) => connections.some(c => (c.n1 === a && c.n2 === b) || (c.n1 === b && c.n2 === a));

  let solvedLamp = null;
  if (section === 1) {
    // Section 1: battery directly to lamp (two wires)
    outer1: for (const bat of batteries) {
      const bpos = `${bat.dataset.uid}:pos`;
      const bneg = `${bat.dataset.uid}:neg`;
      for (const lamp of lamps) {
        const la = `${lamp.dataset.uid}:a`;
        const lb = `${lamp.dataset.uid}:b`;
        const case1 = hasEdge(bpos, la) && hasEdge(bneg, lb);
        const case2 = hasEdge(bpos, lb) && hasEdge(bneg, la);
        if (case1 || case2) { solvedLamp = lamp; break outer1; }
      }
    }
  } else if (section === 2) {
    // Section 2: battery to lamp with a closed switch inserted on one leg (either positive or negative)
    outer2: for (const bat of batteries) {
      const bpos = `${bat.dataset.uid}:pos`;
      const bneg = `${bat.dataset.uid}:neg`;
      for (const lamp of lamps) {
        const la = `${lamp.dataset.uid}:a`;
        const lb = `${lamp.dataset.uid}:b`;
        for (const sw of switches) {
          const closed = sw.dataset.closed === 'true';
          if (!closed) continue; // switch must be closed
          const sa = `${sw.dataset.uid}:a`;
          const sb = `${sw.dataset.uid}:b`;
          // One leg must include the switch; the other leg connects directly
          // Case A: positive leg through switch, negative direct (all permutations)
          const c1 = hasEdge(bpos, sa) && hasEdge(sb, la) && hasEdge(bneg, lb);
          const c2 = hasEdge(bpos, sb) && hasEdge(sa, la) && hasEdge(bneg, lb);
          const c3 = hasEdge(bpos, sa) && hasEdge(sb, lb) && hasEdge(bneg, la);
          const c4 = hasEdge(bpos, sb) && hasEdge(sa, lb) && hasEdge(bneg, la);
          // Case B: negative leg through switch, positive direct (all permutations)
          const c5 = hasEdge(bneg, sa) && hasEdge(sb, la) && hasEdge(bpos, lb);
          const c6 = hasEdge(bneg, sb) && hasEdge(sa, la) && hasEdge(bpos, lb);
          const c7 = hasEdge(bneg, sa) && hasEdge(sb, lb) && hasEdge(bpos, la);
          const c8 = hasEdge(bneg, sb) && hasEdge(sa, lb) && hasEdge(bpos, la);
          if (c1 || c2 || c3 || c4 || c5 || c6 || c7 || c8) { solvedLamp = lamp; break outer2; }
        }
      }
    }
  }
  if (solvedLamp) {
    solvedLamp.classList.add('lit');
    tryMarkComplete();
  }
}

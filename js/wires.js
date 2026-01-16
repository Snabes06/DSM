import { SNAP_THRESHOLD_PX, WIRE_OFFSET_PX } from './constants.js';
import { showToast } from './utils.js';
import { tryAutoComplete } from './puzzle.js';

// Place a wire by snapping two clicks to terminals and drawing a staple-shaped SVG path
export function startWirePlacement(canvas) {
  if (!canvas || canvas.dataset.placingWire === 'true') return;
  canvas.dataset.placingWire = 'true';
  showToast('Click two terminals to place a cable', 1500);
  const pts = [];
  function placePoint(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const snap = findNearestTerminal(canvas, x, y, SNAP_THRESHOLD_PX);
    if (!snap) {
      showToast('Click near a terminal (± or side of lamp)', 1000);
      return;
    }
    pts.push(snap);
    if (pts.length === 2) {
      canvas.removeEventListener('click', placePoint);
      canvas.dataset.placingWire = 'false';
      const svg = canvas.querySelector('svg.wire-svg');
      if (!svg) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('wire');
      const p0 = { x: pts[0].x, y: pts[0].y };
      const p3 = { x: pts[1].x, y: pts[1].y };
      const d0 = terminalDirection(pts[0].id);
      const d3 = terminalDirection(pts[1].id);
      const p1 = { x: p0.x + d0.x * WIRE_OFFSET_PX, y: p0.y + d0.y * WIRE_OFFSET_PX };
      const p2 = { x: p3.x + d3.x * WIRE_OFFSET_PX, y: p3.y + d3.y * WIRE_OFFSET_PX };
      const d = `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`;
      path.setAttribute('d', d);
      path.dataset.n1 = pts[0].id;
      path.dataset.n2 = pts[1].id;
      svg.appendChild(path);
      tryAutoComplete(canvas);
    }
  }
  canvas.addEventListener('click', placePoint);
}

// Find nearest terminal to (x, y) within a threshold (px), otherwise null
export function findNearestTerminal(canvas, x, y, threshold = SNAP_THRESHOLD_PX) {
  const rectCanvas = canvas.getBoundingClientRect();
  let best = null;
  let bestDist = Infinity;
  canvas.querySelectorAll('.placed-block .terminal').forEach(t => {
    const r = t.getBoundingClientRect();
    const cx = r.left - rectCanvas.left + r.width / 2;
    const cy = r.top - rectCanvas.top + r.height / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestDist && d <= threshold) {
      bestDist = d;
      best = { id: t.dataset.terminalId, x: cx, y: cy };
    }
  });
  return best;
}

// Determine outward direction from a terminal id suffix
export function terminalDirection(terminalId) {
  if (!terminalId) return { x: 0, y: 0 };
  const side = terminalId.split(':')[1];
  if (side === 'neg' || side === 'a') return { x: -1, y: 0 };
  if (side === 'pos' || side === 'b') return { x: 1, y: 0 };
  return { x: 0, y: 0 };
}

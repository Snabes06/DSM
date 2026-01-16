import { tryAutoComplete } from './puzzle.js';
import { startWirePlacement } from './wires.js';

let UID_SEQ = 0; // simple unique id counter for placed blocks

// Create a placed block, positioned around (x, y)
export function createBlock(type, x, y) {
  const el = document.createElement('div');
  el.className = `placed-block ${type}`;
  el.dataset.uid = `${type}-${++UID_SEQ}`;
  const size = {
    square: { w: 80, h: 80 },
    rectangle: { w: 120, h: 60 },
    circle: { w: 80, h: 80 },
    text: { w: 100, h: 32 },
    battery: { w: 80, h: 41 },
    lamp: { w: 80, h: 80 },
    switch: { w: 80, h: 41 },
  }[type] || { w: 80, h: 80 };
  const left = Math.max(0, x - size.w / 2);
  const top = Math.max(0, y - size.h / 2);
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;

  if (type === 'text') {
    el.textContent = 'Text';
    el.contentEditable = 'true';
  }
  if (type === 'battery' || type === 'lamp') {
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = type === 'battery' ? 'Battery' : 'Lamp';
    el.appendChild(label);
    if (type === 'battery') {
      const neg = document.createElement('div');
      neg.className = 'terminal neg';
      neg.textContent = '-';
      neg.dataset.terminalId = `${el.dataset.uid}:neg`;
      el.appendChild(neg);
      const pos = document.createElement('div');
      pos.className = 'terminal pos';
      pos.textContent = '+';
      pos.dataset.terminalId = `${el.dataset.uid}:pos`;
      el.appendChild(pos);
    }
    if (type === 'lamp') {
      const a = document.createElement('div');
      a.className = 'terminal a';
      a.dataset.terminalId = `${el.dataset.uid}:a`;
      el.appendChild(a);
      const b = document.createElement('div');
      b.className = 'terminal b';
      b.dataset.terminalId = `${el.dataset.uid}:b`;
      el.appendChild(b);
    }
  }
  if (type === 'switch') {
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = 'Switch';
    el.appendChild(label);
    const a = document.createElement('div');
    a.className = 'terminal a';
    a.dataset.terminalId = `${el.dataset.uid}:a`;
    el.appendChild(a);
    const b = document.createElement('div');
    b.className = 'terminal b';
    b.dataset.terminalId = `${el.dataset.uid}:b`;
    el.appendChild(b);
    el.dataset.closed = 'false';
    el.addEventListener('dblclick', (ev) => {
      ev.stopPropagation();
      const closed = el.dataset.closed === 'true';
      el.dataset.closed = closed ? 'false' : 'true';
      el.classList.toggle('closed', !closed);
      const cv = el.closest('.workspace-canvas');
      if (cv) tryAutoComplete(cv);
    });
  }
  if (type === 'cable') {
    const container = document.getElementById('canvasContainer');
    const active = container ? Array.from(container.querySelectorAll('.workspace-canvas')).find(c => c.style.display !== 'none') : null;
    if (active) startWirePlacement(active);
    return null;
  }
  return el;
}

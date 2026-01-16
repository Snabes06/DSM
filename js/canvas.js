import { showToast } from './utils.js';
import { createBlock } from './blocks.js';

// Create or reveal a canvas for a section, with SVG + controls
export function ensureCanvas(sectionNumber) {
  const container = document.getElementById('canvasContainer');
  if (!container) return null;
  let canvas = container.querySelector(`.workspace-canvas[data-section="${sectionNumber}"]`);
  if (!canvas) {
    canvas = document.createElement('div');
    canvas.className = 'workspace-canvas';
    canvas.dataset.section = String(sectionNumber);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('wire-svg');
    canvas.appendChild(svg);
    const trash = document.createElement('div');
    trash.className = 'trashcan';
    trash.setAttribute('aria-label', 'Trash');
    trash.title = 'Drag a block here to delete';
    trash.textContent = '🗑';
    canvas.appendChild(trash);
    const reset = document.createElement('button');
    reset.className = 'canvas-reset';
    reset.setAttribute('aria-label', 'Reset Canvas');
    reset.title = 'Clear all blocks and wires';
    reset.textContent = '↺';
    canvas.appendChild(reset);
    container.appendChild(canvas);
  }
  if (!canvas.querySelector('svg.wire-svg')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('wire-svg');
    canvas.insertBefore(svg, canvas.firstChild);
  }
  if (!canvas.querySelector('.canvas-reset')) {
    const reset = document.createElement('button');
    reset.className = 'canvas-reset';
    reset.setAttribute('aria-label', 'Reset Canvas');
    reset.title = 'Clear all blocks and wires';
    reset.textContent = '↺';
    canvas.appendChild(reset);
  }
  // show only this canvas
  container.querySelectorAll('.workspace-canvas').forEach(el => {
    el.style.display = el === canvas ? 'block' : 'none';
  });
  sizeWireSvg(canvas);
  return canvas;
}

// Keep the SVG overlay sized to the canvas and use pixel coordinates
export function sizeWireSvg(canvas) {
  const svg = canvas.querySelector('svg.wire-svg');
  if (!svg) return;
  const w = canvas.clientWidth || 0;
  const h = canvas.clientHeight || 0;
  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('preserveAspectRatio', 'none');
}

// Bind drag/drop creation, pointer dragging, trash delete, and reset
export function bindCanvasEvents(canvas) {
  if (!canvas || canvas.dataset.bound === 'true') return;
  canvas.dataset.bound = 'true';

  canvas.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const type = e.dataTransfer.getData('text/x-dsm-block') || e.dataTransfer.getData('text/plain');
    if (!type) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const el = createBlock(type, x, y);
    if (el) canvas.appendChild(el);
  });

  let draggingEl = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  const trash = canvas.querySelector('.trashcan');

  canvas.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.placed-block');
    if (!target) return;
    draggingEl = target;
    const rect = draggingEl.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    draggingEl.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!draggingEl) return;
    const canvasRect = canvas.getBoundingClientRect();
    let x = e.clientX - canvasRect.left - dragOffsetX;
    let y = e.clientY - canvasRect.top - dragOffsetY;
    const maxX = canvas.clientWidth - draggingEl.offsetWidth;
    const maxY = canvas.clientHeight - draggingEl.offsetHeight;
    x = Math.max(0, Math.min(maxX, x));
    y = Math.max(0, Math.min(maxY, y));
    draggingEl.style.left = `${x}px`;
    draggingEl.style.top = `${y}px`;

    if (trash) {
      const dragRect = draggingEl.getBoundingClientRect();
      const trashRect = trash.getBoundingClientRect();
      const over = !(dragRect.right < trashRect.left || dragRect.left > trashRect.right || dragRect.bottom < trashRect.top || dragRect.top > trashRect.bottom);
      trash.classList.toggle('trashcan--highlight', over);
    }
  });

  const endDrag = (e) => {
    if (draggingEl) {
      draggingEl.releasePointerCapture(e.pointerId);
      if (trash) {
        const dragRect = draggingEl.getBoundingClientRect();
        const trashRect = trash.getBoundingClientRect();
        const over = !(dragRect.right < trashRect.left || dragRect.left > trashRect.right || dragRect.bottom < trashRect.top || dragRect.top > trashRect.bottom);
        trash.classList.remove('trashcan--highlight');
        if (over) draggingEl.remove();
      }
      draggingEl = null;
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointerleave', endDrag);

  // Reset canvas: remove all placed blocks and wires
  const resetBtn = canvas.querySelector('.canvas-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      canvas.querySelectorAll('.placed-block').forEach(el => el.remove());
      const svg = canvas.querySelector('svg.wire-svg');
      if (svg) svg.querySelectorAll('.wire').forEach(p => p.remove());
      showToast('Canvas cleared', 1000);
    });
  }
}

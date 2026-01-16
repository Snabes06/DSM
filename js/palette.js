// Toolbox palette: renders tools and binds dragstart
export function makeToolTile(type, aria, glyph) {
  const div = document.createElement('div');
  div.className = 'tool-block';
  div.setAttribute('draggable', 'true');
  div.dataset.block = type;
  div.setAttribute('aria-label', aria);
  if (glyph) {
    div.style.display = 'flex';
    div.style.alignItems = 'center';
    div.style.justifyContent = 'center';
    div.style.fontSize = '24px';
    div.textContent = glyph;
  }
  return div;
}

export function bindPaletteDrag() {
  document.querySelectorAll('.block-palette .tool-block[draggable="true"]').forEach(item => {
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/x-dsm-block', item.dataset.block || 'square');
      e.dataTransfer.setData('text/plain', item.dataset.block || 'square');
    });
  });
}

export function renderPalette(sectionNumber) {
  const palette = document.querySelector('.block-palette');
  if (!palette) return;
  palette.innerHTML = '';
  if (sectionNumber === 1) {
    palette.appendChild(makeToolTile('battery', 'Battery', 'Battery'));
    palette.appendChild(makeToolTile('cable', 'Cable', 'Cable'));
    palette.appendChild(makeToolTile('lamp', 'Lamp', 'Lamp'));
  } else if (sectionNumber === 2) {
    palette.appendChild(makeToolTile('battery', 'Battery', 'Battery'));
    palette.appendChild(makeToolTile('cable', 'Cable', 'Cable'));
    palette.appendChild(makeToolTile('lamp', 'Lamp', 'Lamp'));
    palette.appendChild(makeToolTile('switch', 'Switch', 'Switch'));
  } else {
    palette.appendChild(makeToolTile('square', 'Square', ''));
    palette.appendChild(makeToolTile('rectangle', 'Rectangle', ''));
    palette.appendChild(makeToolTile('circle', 'Circle', ''));
    palette.appendChild(makeToolTile('text', 'Text', 'T'));
  }
  bindPaletteDrag();
}

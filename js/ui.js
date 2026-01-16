import { TOTAL_SECTIONS } from './constants.js';

export function setActiveNav(sectionNumber) {
  document.querySelectorAll('#navList .nav-item').forEach(li => {
    li.classList.toggle('active', Number(li.dataset.section) === sectionNumber);
  });
}

export function renderNav(progress) {
  document.querySelectorAll('#navList .nav-item').forEach(li => {
    const n = Number(li.dataset.section);
    const isUnlocked = n <= progress.maxUnlocked;
    const isCompleted = progress.completed.includes(n);

    li.classList.toggle('locked', !isUnlocked);
    li.classList.toggle('completed', isCompleted);

    const a = li.querySelector('a');
    if (a) a.setAttribute('aria-disabled', (!isUnlocked).toString());
  });
}

export function renderWorkspace(sectionNumber) {
  const titleEl = document.getElementById('sectionTitle');
  const bodyEl = document.getElementById('sectionBody');
  const noteEl = document.getElementById('progressNote');
  const canvasContainer = document.getElementById('canvasContainer');
  const completeBtnEl = document.getElementById('completeBtn');

  const label = getSectionLabel(sectionNumber);
  if (titleEl) titleEl.textContent = label;
  if (bodyEl) bodyEl.textContent = `This is the content area for ${label}. Complete it to unlock the next section.`;
  if (noteEl) noteEl.textContent = sectionNumber < TOTAL_SECTIONS
    ? 'Complete this section to unlock the next.'
    : 'Final section reached.';
  if (canvasContainer) canvasContainer.style.display = 'block';
  if (completeBtnEl) completeBtnEl.style.display = 'inline-block';
}

export function renderCompletion() {
  const titleEl = document.getElementById('sectionTitle');
  const bodyEl = document.getElementById('sectionBody');
  const noteEl = document.getElementById('progressNote');
  const canvasContainer = document.getElementById('canvasContainer');
  const completeBtnEl = document.getElementById('completeBtn');

  if (titleEl) titleEl.textContent = 'Test Complete';
  if (bodyEl) bodyEl.textContent = 'You have completed all sections.';
  if (noteEl) noteEl.textContent = '';
  if (canvasContainer) canvasContainer.style.display = 'none';
  if (completeBtnEl) completeBtnEl.style.display = 'none';
}

export function getSectionLabel(n) {
  const li = document.querySelector(`#navList .nav-item[data-section="${n}"]`);
  if (!li) return `Section ${n}`;
  if (li.dataset.title) return li.dataset.title;
  const a = li.querySelector('a');
  if (a && a.textContent) return a.textContent.trim();
  return `Section ${n}`;
}

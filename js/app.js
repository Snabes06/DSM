import { ready, showToast } from './utils.js';
import { STORAGE_KEY, FLASH_KEY, TOTAL_SECTIONS } from './constants.js';
import { ProgressStore } from './progressStore.js';
import { setActiveNav, renderNav, renderWorkspace, renderCompletion } from './ui.js';
import { renderPalette, bindPaletteDrag } from './palette.js';
import { ensureCanvas, bindCanvasEvents, sizeWireSvg } from './canvas.js';

function prepareSectionUI(sectionNumber) {
  setActiveNav(sectionNumber);
  renderWorkspace(sectionNumber);
  const cv = ensureCanvas(sectionNumber);
  bindCanvasEvents(cv);
  renderPalette(sectionNumber);
}

ready(function () {
  console.log('DSM app (modules) starting…');
  try {
    let { state: progress } = ProgressStore.read();
    const flash = localStorage.getItem(FLASH_KEY);
    if (flash === 'reset-complete') {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      try { localStorage.removeItem(FLASH_KEY); } catch {}
      showToast('Reset complete');
      progress = { maxUnlocked: 1, completed: [] };
    }
    progress = ProgressStore.normalize(progress);
    let currentSection = 1;

    renderNav(progress);
    prepareSectionUI(currentSection);

    // Nav clicks
    document.querySelectorAll('#navList .nav-item a').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const li = a.closest('.nav-item');
        const n = Number(li.dataset.section);
        const isUnlocked = n <= progress.maxUnlocked;
        if (!isUnlocked) return;
        currentSection = n;
        prepareSectionUI(currentSection);
      });
    });

    // Complete section
    const completeBtn = document.getElementById('completeBtn');
    if (completeBtn) completeBtn.addEventListener('click', () => {
      if (!progress.completed.includes(currentSection)) {
        progress.completed.push(currentSection);
      }
      const before = progress.maxUnlocked;
      progress = ProgressStore.normalize(progress);
      const after = progress.maxUnlocked;
      ProgressStore.write(progress);
      renderNav(progress);
      if (after > before && currentSection < TOTAL_SECTIONS) currentSection = after;
      if (currentSection === TOTAL_SECTIONS && progress.completed.includes(TOTAL_SECTIONS)) {
        renderCompletion();
      } else {
        prepareSectionUI(currentSection);
      }
      console.log('Section completed:', { currentSection, progress });
    });

    // Reset progress
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      ProgressStore.clear();
      progress = { maxUnlocked: 1, completed: [] };
      document.querySelectorAll('#navList .nav-item').forEach(li => {
        li.classList.remove('completed', 'active');
        const n = Number(li.dataset.section);
        const shouldLock = n > 1;
        li.classList.toggle('locked', shouldLock);
        const a = li.querySelector('a');
        if (a) a.setAttribute('aria-disabled', shouldLock.toString());
      });
      currentSection = 1;
      setActiveNav(currentSection);
      renderNav(progress);
      renderWorkspace(currentSection);
      const noteEl = document.getElementById('progressNote');
      if (noteEl) noteEl.textContent = 'Progress reset. Section 1 is unlocked.';
      setTimeout(() => {
        try { localStorage.setItem(FLASH_KEY, 'reset-complete'); } catch {}
        window.location.reload();
      }, 50);
    });

    // Palette drag binding
    bindPaletteDrag();

    // Ensure canvas events bound for current section
    const activeCanvas = ensureCanvas(currentSection);
    bindCanvasEvents(activeCanvas);

    // Cross-tab sync
    window.addEventListener('storage', (e) => {
      if (e.key !== STORAGE_KEY) return;
      const { state } = ProgressStore.read();
      progress = state;
      renderNav(progress);
      if (currentSection > progress.maxUnlocked) {
        currentSection = progress.maxUnlocked;
        setActiveNav(currentSection);
      }
      renderWorkspace(currentSection);
      console.log('Progress synced from storage event:', progress);
    });

    // Resize SVG to canvas size on window resize
    window.addEventListener('resize', () => {
      const container = document.getElementById('canvasContainer');
      if (!container) return;
      const active = Array.from(container.querySelectorAll('.workspace-canvas')).find(c => c.style.display !== 'none');
      if (active) sizeWireSvg(active);
    });

    console.log('DSM modular app ready.');
  } catch (err) {
    console.error('DSM failed to initialize:', err);
    try { showToast('Error: failed to initialize'); } catch {}
  }
});

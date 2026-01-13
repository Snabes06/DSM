// Basic bootstrapping script to verify external JS is loaded
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  const STORAGE_KEY = 'dsmProgress';
  const TOTAL_SECTIONS = 5;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { maxUnlocked: 1, completed: [] };
      const data = JSON.parse(raw);
      return {
        maxUnlocked: Math.max(1, Math.min(TOTAL_SECTIONS, data.maxUnlocked || 1)),
        completed: Array.isArray(data.completed) ? data.completed.filter(n => n >= 1 && n <= TOTAL_SECTIONS) : []
      };
    } catch {
      return { maxUnlocked: 1, completed: [] };
    }
  }

  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      console.log('Progress saved:', p);
    } catch (err) {
      console.warn('Failed to save progress to localStorage:', err);
    }
  }

  function setActiveNav(sectionNumber) {
    document.querySelectorAll('#navList .nav-item').forEach(li => {
      li.classList.toggle('active', Number(li.dataset.section) === sectionNumber);
    });
  }

  function renderNav(progress) {
    document.querySelectorAll('#navList .nav-item').forEach(li => {
      const n = Number(li.dataset.section);
      const isUnlocked = n <= progress.maxUnlocked;
      const isCompleted = progress.completed.includes(n);

      li.classList.toggle('locked', !isUnlocked);
      li.classList.toggle('completed', isCompleted);

      const a = li.querySelector('a');
      if (a) {
        a.setAttribute('aria-disabled', (!isUnlocked).toString());
      }
    });
  }

  function renderWorkspace(sectionNumber) {
    const titleEl = document.getElementById('sectionTitle');
    const bodyEl = document.getElementById('sectionBody');
    const noteEl = document.getElementById('progressNote');

    titleEl.textContent = `Section ${sectionNumber}`;
    bodyEl.textContent = `This is the content area for Section ${sectionNumber}. Complete it to unlock the next section.`;
    noteEl.textContent = sectionNumber < TOTAL_SECTIONS
      ? 'Complete this section to unlock the next.'
      : 'Final section reached.';
  }

  ready(function () {
    console.log('DSM app loaded');

    let progress = loadProgress();
    console.log('Progress loaded:', progress);
    let currentSection = 1;

    // Initial render
    renderNav(progress);
    setActiveNav(currentSection);
    renderWorkspace(currentSection);

    // Nav clicks
    document.querySelectorAll('#navList .nav-item a').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const li = a.closest('.nav-item');
        const n = Number(li.dataset.section);
        const isUnlocked = n <= progress.maxUnlocked;
        if (!isUnlocked) return; // ignore locked
        currentSection = n;
        setActiveNav(currentSection);
        renderWorkspace(currentSection);
      });
    });

    // Complete button
    const completeBtn = document.getElementById('completeBtn');
    completeBtn.addEventListener('click', () => {
      // Mark current as completed
      if (!progress.completed.includes(currentSection)) {
        progress.completed.push(currentSection);
      }
      // Unlock next if completing the highest unlocked
      if (currentSection === progress.maxUnlocked && progress.maxUnlocked < TOTAL_SECTIONS) {
        progress.maxUnlocked += 1;
      }
      saveProgress(progress);
      renderNav(progress);
      renderWorkspace(currentSection);
      console.log('Section completed:', { currentSection, progress });
    });

    // Reset progress button
    const resetBtn = document.getElementById('resetBtn');
    resetBtn.addEventListener('click', () => {
      // Reset model
      progress = { maxUnlocked: 1, completed: [] };
      saveProgress(progress);

      // Explicitly clear visual states before re-render
      document.querySelectorAll('#navList .nav-item').forEach(li => {
        li.classList.remove('completed', 'active');
        const n = Number(li.dataset.section);
        const shouldLock = n > 1;
        li.classList.toggle('locked', shouldLock);
        const a = li.querySelector('a');
        if (a) a.setAttribute('aria-disabled', shouldLock.toString());
      });

      // Reset to Section 1 and re-render
      currentSection = 1;
      setActiveNav(currentSection);
      renderNav(progress);
      renderWorkspace(currentSection);
      const noteEl = document.getElementById('progressNote');
      if (noteEl) noteEl.textContent = 'Progress reset. Section 1 is unlocked.';
      console.log('Progress reset:', progress);
    });

    // Toolbox buttons still log clicks
    const buttons = document.querySelectorAll('.tool-btn');
    buttons.forEach(btn => {
      if (btn.id === 'completeBtn') return; // handled above
      btn.addEventListener('click', () => {
        console.log(`Tool clicked: ${btn.textContent}`);
      });
    });
  });
})();

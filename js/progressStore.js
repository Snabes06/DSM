import { STORAGE_KEY, TOTAL_SECTIONS, SCHEMA_VERSION } from './constants.js';

// Progress persistence with schema + normalization
export const ProgressStore = (() => {
  function storageAvailable() {
    try {
      const t = '__dsm__test__';
      localStorage.setItem(t, '1');
      localStorage.removeItem(t);
      return true;
    } catch {
      return false;
    }
  }

  function normalize(data) {
    const completedArr = Array.isArray(data.completed) ? data.completed : [];
    const cleaned = Array.from(new Set(
      completedArr
        .map(n => Number(n))
        .filter(n => Number.isInteger(n) && n >= 1 && n <= TOTAL_SECTIONS)
    )).sort((a, b) => a - b);

    let maxUnlocked = Number.isInteger(data.maxUnlocked) ? data.maxUnlocked : 1;
    maxUnlocked = Math.max(1, Math.min(TOTAL_SECTIONS, maxUnlocked));

    // Make unlocks contiguous from 1
    let contiguous = 1;
    while (cleaned.includes(contiguous) && contiguous <= TOTAL_SECTIONS) contiguous++;
    // Clamp to TOTAL_SECTIONS to avoid phantom sections
    maxUnlocked = Math.min(TOTAL_SECTIONS, Math.max(maxUnlocked, contiguous));

    return { maxUnlocked, completed: cleaned };
  }

  function read() {
    if (!storageAvailable()) return { state: { maxUnlocked: 1, completed: [] }, persisted: false, migrated: false };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { state: { maxUnlocked: 1, completed: [] }, persisted: true, migrated: false };
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && 'version' in parsed && 'data' in parsed) {
        return { state: normalize(parsed.data || {}), persisted: true, migrated: false };
      }
      return { state: normalize(parsed || {}), persisted: true, migrated: true };
    } catch (err) {
      console.warn('Failed to parse progress; using defaults', err);
      return { state: { maxUnlocked: 1, completed: [] }, persisted: true, migrated: false };
    }
  }

  function write(state) {
    try {
      const payload = { version: SCHEMA_VERSION, data: normalize(state) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      console.log('Progress saved:', payload);
      return true;
    } catch (err) {
      console.warn('Failed to save progress to localStorage:', err);
      return false;
    }
  }

  function clear() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }

  return { read, write, clear, normalize };
})();

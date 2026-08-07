/**
 * Namespaced, failure-tolerant persistence for premium settings.
 *
 * localStorage throws in private-mode Safari and when a quota is exhausted, and
 * a corrupted value must never take the site down — every accessor here degrades
 * to the supplied fallback instead of propagating. Keys are namespaced under
 * `premium:` so nothing here can collide with the original `selectedTheme` key.
 */

const NS = 'premium:';

export const KEYS = {
  mode: `${NS}mode`,
  theme: `${NS}theme`,
  settings: `${NS}settings`,
  seen: `${NS}seen-eggs`,
};

export const readRaw = (key, fallback = null) => {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
};

export const writeRaw = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota or private mode — settings simply do not persist this session */
  }
};

export const readJSON = (key, fallback) => {
  const raw = readRaw(key);
  if (raw === null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const writeJSON = (key, value) => {
  try {
    writeRaw(key, JSON.stringify(value));
  } catch {
    /* value was not serialisable — nothing worth crashing over */
  }
};

/**
 * Read premium mode without importing React.
 *
 * index.js calls this before the app mounts so that the premium chunk can start
 * downloading in parallel with hydration instead of waiting a render for the
 * context to tell it what it already knew.
 */
export const isPremiumEnabled = () => readRaw(KEYS.mode) === '1';

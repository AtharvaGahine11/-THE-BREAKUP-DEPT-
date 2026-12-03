const memoryLocal = new Map();
const memorySession = new Map();

function getEngine(type) {
  if (typeof window === 'undefined') return null;
  try {
    const store = type === 'session' ? window.sessionStorage : window.localStorage;
    const probeKey = '__bd_probe__';
    store.setItem(probeKey, '1');
    store.removeItem(probeKey);
    return store;
  } catch {
    return null;
  }
}

function getFallback(type) {
  return type === 'session' ? memorySession : memoryLocal;
}

export const storage = {
  get(key, fallback = null, type = 'local') {
    const engine = getEngine(type);
    const raw = engine ? engine.getItem(key) : getFallback(type).get(key);
    if (raw === null || raw === undefined) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  },

  set(key, value, type = 'local') {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    const engine = getEngine(type);
    if (engine) {
      engine.setItem(key, serialized);
    } else {
      getFallback(type).set(key, serialized);
    }
  },

  remove(key, type = 'local') {
    const engine = getEngine(type);
    if (engine) {
      engine.removeItem(key);
    } else {
      getFallback(type).delete(key);
    }
  },
};

export default storage;

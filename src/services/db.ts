import type {
  AccentType,
  FavoriteItem,
  PronunciationResult,
  ReadingPassage,
  ReadingProgress,
  SpeakingPhrase,
  ThemeMode,
  WordEntry,
} from '../types';

const DB_NAME = 'lingoflow_offline_db';
const DB_VERSION = 1;

const STORES = {
  favorites: 'favorites',
  history: 'history',
  readingProgress: 'readingProgress',
  customPassages: 'customPassages',
  apiCache: 'apiCache',
  pronunciationHistory: 'pronunciationHistory',
  customPhrases: 'customPhrases',
} as const;

type StoreName = (typeof STORES)[keyof typeof STORES];

export interface SearchHistoryItem {
  word: string;
  timestamp: number;
}

interface CachedApiEntry {
  word: string;
  entry: WordEntry;
  cachedAt: number;
}

const PREF_THEME_KEY = 'lingoflow_theme';
const PREF_ACCENT_KEY = 'lingoflow_accent';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORES.favorites)) {
          db.createObjectStore(STORES.favorites, { keyPath: 'word' });
        }
        if (!db.objectStoreNames.contains(STORES.history)) {
          db.createObjectStore(STORES.history, { keyPath: 'word' });
        }
        if (!db.objectStoreNames.contains(STORES.readingProgress)) {
          db.createObjectStore(STORES.readingProgress, { keyPath: 'passageId' });
        }
        if (!db.objectStoreNames.contains(STORES.customPassages)) {
          db.createObjectStore(STORES.customPassages, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.apiCache)) {
          db.createObjectStore(STORES.apiCache, { keyPath: 'word' });
        }
        if (!db.objectStoreNames.contains(STORES.pronunciationHistory)) {
          db.createObjectStore(STORES.pronunciationHistory, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.customPhrases)) {
          db.createObjectStore(STORES.customPhrases, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

// LocalStorage fallback helpers
function lsGetAll<T>(store: StoreName): T[] {
  try {
    const raw = window.localStorage.getItem(`lf_${store}`);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function lsSaveAll<T>(store: StoreName, items: T[]): void {
  try {
    window.localStorage.setItem(`lf_${store}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues silently
  }
}

async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  if (!db) return lsGetAll<T>(storeName);

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => resolve(lsGetAll<T>(storeName));
    } catch {
      resolve(lsGetAll<T>(storeName));
    }
  });
}

async function getOneFromStore<T>(storeName: StoreName, key: string): Promise<T | null> {
  const db = await openDatabase();
  if (!db) {
    const all = lsGetAll<Record<string, unknown>>(storeName);
    const found = all.find(
      (item) => item.word === key || item.id === key || item.passageId === key
    );
    return (found as T) ?? null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putInStore<T extends object>(
  storeName: StoreName,
  value: T,
  keyField: keyof T
): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    const all = lsGetAll<T>(storeName);
    const filtered = all.filter((item) => item[keyField] !== value[keyField]);
    filtered.push(value);
    lsSaveAll(storeName, filtered);
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function deleteFromStore<T extends object>(
  storeName: StoreName,
  key: string,
  keyField: keyof T
): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    const all = lsGetAll<T>(storeName);
    lsSaveAll(
      storeName,
      all.filter((item) => String(item[keyField]) !== key)
    );
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export const offlineDB = {
  // Preferences (Sync via LocalStorage for zero-flash startup)
  getTheme(): ThemeMode {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem(PREF_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  },
  setTheme(theme: ThemeMode): void {
    try {
      window.localStorage.setItem(PREF_THEME_KEY, theme);
    } catch {
      // ignore
    }
  },
  getAccent(): AccentType {
    if (typeof window === 'undefined') return 'en-US';
    const saved = window.localStorage.getItem(PREF_ACCENT_KEY);
    return saved === 'en-GB' ? 'en-GB' : 'en-US';
  },
  setAccent(accent: AccentType): void {
    try {
      window.localStorage.setItem(PREF_ACCENT_KEY, accent);
    } catch {
      // ignore
    }
  },

  // Favorites
  async getFavorites(): Promise<FavoriteItem[]> {
    const list = await getAllFromStore<FavoriteItem>(STORES.favorites);
    return list.sort((a, b) => b.addedAt - a.addedAt);
  },
  async saveFavorite(item: FavoriteItem): Promise<void> {
    await putInStore(STORES.favorites, item, 'word');
  },
  async removeFavorite(word: string): Promise<void> {
    await deleteFromStore<FavoriteItem>(STORES.favorites, word, 'word');
  },

  // Search History
  async getHistory(): Promise<SearchHistoryItem[]> {
    const list = await getAllFromStore<SearchHistoryItem>(STORES.history);
    return list.sort((a, b) => b.timestamp - a.timestamp).slice(0, 30);
  },
  async addHistory(word: string): Promise<void> {
    await putInStore<SearchHistoryItem>(
      STORES.history,
      { word: word.toLowerCase(), timestamp: Date.now() },
      'word'
    );
  },

  // Reading Progress
  async getAllReadingProgress(): Promise<Record<string, ReadingProgress>> {
    const list = await getAllFromStore<ReadingProgress>(STORES.readingProgress);
    const map: Record<string, ReadingProgress> = {};
    for (const item of list) {
      map[item.passageId] = item;
    }
    return map;
  },
  async saveReadingProgress(progress: ReadingProgress): Promise<void> {
    await putInStore(STORES.readingProgress, progress, 'passageId');
  },

  // Custom Reading Passages
  async getCustomPassages(): Promise<ReadingPassage[]> {
    const list = await getAllFromStore<ReadingPassage>(STORES.customPassages);
    return list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  },
  async saveCustomPassage(passage: ReadingPassage): Promise<void> {
    await putInStore(STORES.customPassages, passage, 'id');
  },
  async deleteCustomPassage(id: string): Promise<void> {
    await deleteFromStore<ReadingPassage>(STORES.customPassages, id, 'id');
  },

  // API Dictionary Cache
  async getCachedApiWord(word: string): Promise<WordEntry | null> {
    const rec = await getOneFromStore<CachedApiEntry>(STORES.apiCache, word.toLowerCase());
    return rec ? rec.entry : null;
  },
  async cacheApiWord(entry: WordEntry): Promise<void> {
    await putInStore<CachedApiEntry>(
      STORES.apiCache,
      { word: entry.word.toLowerCase(), entry, cachedAt: Date.now() },
      'word'
    );
  },

  // Pronunciation History
  async getPronunciationHistory(): Promise<PronunciationResult[]> {
    const list = await getAllFromStore<PronunciationResult>(STORES.pronunciationHistory);
    return list.sort((a, b) => b.timestamp - a.timestamp).slice(0, 25);
  },
  async savePronunciationResult(res: PronunciationResult): Promise<void> {
    await putInStore(STORES.pronunciationHistory, res, 'id');
  },

  // Custom Speaking Phrases
  async getCustomPhrases(): Promise<SpeakingPhrase[]> {
    return getAllFromStore<SpeakingPhrase>(STORES.customPhrases);
  },
  async saveCustomPhrase(phrase: SpeakingPhrase): Promise<void> {
    await putInStore(STORES.customPhrases, phrase, 'id');
  },
  async deleteCustomPhrase(id: string): Promise<void> {
    await deleteFromStore<SpeakingPhrase>(STORES.customPhrases, id, 'id');
  },
};

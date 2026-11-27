import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { offlineDB, type SearchHistoryItem } from '../services/db';
import type {
  AccentType,
  FavoriteItem,
  PronunciationResult,
  ReadingPassage,
  ReadingProgress,
  SpeakingPhrase,
  TabId,
  ThemeMode,
} from '../types';

interface AppContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  accent: AccentType;
  setAccent: (accent: AccentType) => void;
  isOnline: boolean;

  // Cross-tab shared word transfer
  selectedWord: string;
  setSelectedWord: (word: string) => void;
  openInTenseLab: (word: string) => void;
  openInWordTab: (word: string) => void;

  // Offline persisted state
  favorites: FavoriteItem[];
  isFavorite: (word: string) => boolean;
  toggleFavorite: (item: Omit<FavoriteItem, 'id' | 'addedAt'>) => Promise<void>;

  history: SearchHistoryItem[];
  recordSearch: (word: string) => Promise<void>;

  readingProgress: Record<string, ReadingProgress>;
  updateReadingProgress: (passageId: string, currentIndex: number) => Promise<void>;

  customPassages: ReadingPassage[];
  addCustomPassage: (passage: ReadingPassage) => Promise<void>;
  removeCustomPassage: (id: string) => Promise<void>;

  pronunciationHistory: PronunciationResult[];
  addPronunciationResult: (result: PronunciationResult) => Promise<void>;

  customPhrases: SpeakingPhrase[];
  addCustomPhrase: (phrase: SpeakingPhrase) => Promise<void>;
  removeCustomPhrase: (id: string) => Promise<void>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getInitialTab(): TabId {
  if (typeof window === 'undefined') return 'word';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param === 'word' || param === 'tense' || param === 'reading' || param === 'pronunciation') {
    return param;
  }
  return 'word';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab);
  const [theme, setTheme] = useState<ThemeMode>(() => offlineDB.getTheme());
  const [accent, setAccentState] = useState<AccentType>(() => offlineDB.getAccent());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [selectedWord, setSelectedWord] = useState<string>('take');

  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [readingProgress, setReadingProgress] = useState<Record<string, ReadingProgress>>({});
  const [customPassages, setCustomPassages] = useState<ReadingPassage[]>([]);
  const [pronunciationHistory, setPronunciationHistory] = useState<PronunciationResult[]>([]);
  const [customPhrases, setCustomPhrases] = useState<SpeakingPhrase[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Apply theme class on root html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    offlineDB.setTheme(theme);
  }, [theme]);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Hydrate offline IndexedDB data on startup
  useEffect(() => {
    let active = true;
    (async () => {
      const [favs, hist, prog, customP, pronHist, phrases] = await Promise.all([
        offlineDB.getFavorites(),
        offlineDB.getHistory(),
        offlineDB.getAllReadingProgress(),
        offlineDB.getCustomPassages(),
        offlineDB.getPronunciationHistory(),
        offlineDB.getCustomPhrases(),
      ]);
      if (!active) return;
      setFavorites(favs);
      setHistory(hist);
      setReadingProgress(prog);
      setCustomPassages(customP);
      setPronunciationHistory(pronHist);
      setCustomPhrases(phrases);
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setAccent = useCallback((next: AccentType) => {
    setAccentState(next);
    offlineDB.setAccent(next);
  }, []);

  const openInTenseLab = useCallback((word: string) => {
    setSelectedWord(word.toLowerCase());
    setActiveTab('tense');
  }, []);

  const openInWordTab = useCallback((word: string) => {
    setSelectedWord(word.toLowerCase());
    setActiveTab('word');
  }, []);

  const isFavorite = useCallback(
    (word: string) => favorites.some((f) => f.word === word.toLowerCase()),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (item: Omit<FavoriteItem, 'id' | 'addedAt'>) => {
      const key = item.word.toLowerCase();
      const exists = favorites.some((f) => f.word === key);
      if (exists) {
        await offlineDB.removeFavorite(key);
        setFavorites((prev) => prev.filter((f) => f.word !== key));
        showToast(`"${key}" kelime kartlarından çıkarıldı`);
      } else {
        const record: FavoriteItem = {
          ...item,
          id: `fav-${key}`,
          word: key,
          addedAt: Date.now(),
        };
        await offlineDB.saveFavorite(record);
        setFavorites((prev) => [record, ...prev.filter((f) => f.word !== key)]);
        showToast(`"${key}" Kelime Kartlarıma eklendi`);
      }
    },
    [favorites, showToast]
  );

  const recordSearch = useCallback(async (word: string) => {
    const clean = word.trim().toLowerCase();
    if (!clean) return;
    await offlineDB.addHistory(clean);
    setHistory((prev) => [
      { word: clean, timestamp: Date.now() },
      ...prev.filter((h) => h.word !== clean),
    ].slice(0, 30));
  }, []);

  const updateReadingProgress = useCallback(
    async (passageId: string, currentIndex: number) => {
      const existing = readingProgress[passageId];
      const completedSet = new Set(existing?.completedIndices ?? []);
      completedSet.add(currentIndex);
      const next: ReadingProgress = {
        passageId,
        currentIndex,
        completedIndices: Array.from(completedSet),
        updatedAt: Date.now(),
      };
      setReadingProgress((prev) => ({ ...prev, [passageId]: next }));
      await offlineDB.saveReadingProgress(next);
    },
    [readingProgress]
  );

  const addCustomPassage = useCallback(
    async (passage: ReadingPassage) => {
      await offlineDB.saveCustomPassage(passage);
      setCustomPassages((prev) => [passage, ...prev.filter((p) => p.id !== passage.id)]);
      showToast('Özel okuma metni çevrimdışı kaydedildi');
    },
    [showToast]
  );

  const removeCustomPassage = useCallback(
    async (id: string) => {
      await offlineDB.deleteCustomPassage(id);
      setCustomPassages((prev) => prev.filter((p) => p.id !== id));
      showToast('Özel metin silindi');
    },
    [showToast]
  );

  const addPronunciationResult = useCallback(async (result: PronunciationResult) => {
    await offlineDB.savePronunciationResult(result);
    setPronunciationHistory((prev) => [result, ...prev].slice(0, 25));
  }, []);

  const addCustomPhrase = useCallback(
    async (phrase: SpeakingPhrase) => {
      await offlineDB.saveCustomPhrase(phrase);
      setCustomPhrases((prev) => [phrase, ...prev]);
      showToast('Pratik cümlesi eklendi');
    },
    [showToast]
  );

  const removeCustomPhrase = useCallback(async (id: string) => {
    await offlineDB.deleteCustomPhrase(id);
    setCustomPhrases((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        accent,
        setAccent,
        isOnline,
        selectedWord,
        setSelectedWord,
        openInTenseLab,
        openInWordTab,
        favorites,
        isFavorite,
        toggleFavorite,
        history,
        recordSearch,
        readingProgress,
        updateReadingProgress,
        customPassages,
        addCustomPassage,
        removeCustomPassage,
        pronunciationHistory,
        addPronunciationResult,
        customPhrases,
        addCustomPhrase,
        removeCustomPhrase,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}

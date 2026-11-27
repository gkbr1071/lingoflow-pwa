import React from 'react';
import {
  BookOpen,
  Bookmark,
  Download,
  GitBranch,
  Mic,
  Moon,
  Search,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { CORE_DICTIONARY } from '../../data/coreDictionary';
import type { TabId } from '../../types';
import { InstallBanner } from './InstallBanner';

const NAV_ITEMS: {
  id: TabId;
  shortLabel: string;
  fullLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'word',
    shortLabel: 'Kelime',
    fullLabel: 'Kelime & Bağlam',
    subtitle: 'Keşfet, ara ve dinle',
    icon: Search,
  },
  {
    id: 'tense',
    shortLabel: 'Zamanlar',
    fullLabel: 'Zaman Kipleri Lab',
    subtitle: '7 zaman & fiil matrisi',
    icon: GitBranch,
  },
  {
    id: 'reading',
    shortLabel: 'Okuma',
    fullLabel: 'Paralel Okuma',
    subtitle: 'Cümle cümle stüdyo',
    icon: BookOpen,
  },
  {
    id: 'pronunciation',
    shortLabel: 'Telaffuz',
    fullLabel: 'Telaffuz Koçu',
    subtitle: 'Konuş & canlı analiz',
    icon: Mic,
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    theme,
    toggleTheme,
    accent,
    setAccent,
    isOnline,
    favorites,
    toastMessage,
  } = useAppStore();
  const { canPromptInstall, promptInstall } = usePWAInstall();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 z-30">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-600 via-indigo-500 to-emerald-500 flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              L
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight leading-none">LingoFlow</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Offline-First İngilizce Stüdyosu
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto" aria-label="Ana Menü">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-xs ring-1 ring-brand-200/70 dark:ring-brand-800/60'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.fullLabel}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {/* Accent Switcher */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Seslendirme Aksanı
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['en-US', 'en-GB'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setAccent(code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    accent === code
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                  }`}
                >
                  {code === 'en-US' ? 'US' : 'UK'}
                </button>
              ))}
            </div>
          </div>

          {/* Theme + Offline Stats */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Çevrimiçi</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                  <span>Çevrimdışı Hazır</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Tema değiştir"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
              <span>{theme === 'dark' ? 'Açık' : 'Koyu'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1 pt-1">
            <span>{CORE_DICTIONARY.length}+ Yerel Kelime</span>
            <span className="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-400">
              <Bookmark className="w-3 h-3" />
              {favorites.length} Kart
            </span>
          </div>

          {canPromptInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Uygulamayı Yükle</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-h-screen">
        {/* Mobile Sticky Top Header */}
        <header className="sticky top-0 z-30 lg:hidden bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-600 via-indigo-500 to-emerald-500 flex items-center justify-center text-white font-extrabold text-sm shadow-xs">
              L
            </div>
            <div>
              <div className="font-extrabold text-sm leading-none tracking-tight">LingoFlow</div>
              <div className="flex items-center gap-1 mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOnline ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                <span>{isOnline ? 'Çevrimiçi' : 'Çevrimdışı Mod'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick Accent Pill */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['en-US', 'en-GB'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setAccent(code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                    accent === code
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {code === 'en-US' ? 'US' : 'UK'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Koyu/Açık tema değiştir"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 active:scale-95 transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-4 pb-24 lg:px-8 lg:py-7">
          <InstallBanner />
          {children}
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation Bar (One-Handed Ergonomics) */}
      <nav
        aria-label="Mobil Alt Navigasyon"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800 shadow-nav-up dark:shadow-nav-up-dark pb-safe"
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto px-2 pt-1.5 pb-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all active:scale-95 ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div
                  className={`px-3.5 py-1 rounded-full transition-colors ${
                    isActive ? 'bg-brand-100/90 dark:bg-brand-950/80' : 'bg-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[11px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 flex justify-center sm:justify-end pointer-events-none">
          <div className="px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-medium shadow-xl animate-fade-up">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
};

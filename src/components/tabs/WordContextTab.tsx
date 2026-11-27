import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  Eye,
  EyeOff,
  Globe,
  HardDrive,
  Loader2,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getRandomWord,
  getWordOfTheHour,
  lookupWordWithEnrichment,
  resolveLocalWord,
  searchLocalSuggestions,
} from '../../services/dictionaryService';
import { useAppStore } from '../../hooks/useAppStore';
import type { ContextCategory, WordEntry } from '../../types';
import { SpeakButton } from '../common/SpeakButton';

const CATEGORY_STYLES: Record<ContextCategory, string> = {
  'Günlük Konuşma':
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  'İş/Teknik İngilizce':
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60',
  'Deyimsel Kullanım':
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
};

export const WordContextTab: React.FC = () => {
  const {
    selectedWord,
    setSelectedWord,
    openInTenseLab,
    isFavorite,
    toggleFavorite,
    favorites,
    history,
    recordSearch,
    isOnline,
  } = useAppStore();

  const [query, setQuery] = useState(selectedWord);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeEntry, setActiveEntry] = useState<WordEntry | null>(() =>
    resolveLocalWord(selectedWord)
  );
  const [loading, setLoading] = useState(false);
  const [notFoundWord, setNotFoundWord] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'Tümü' | ContextCategory>('Tümü');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showAllTr, setShowAllTr] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => searchLocalSuggestions(query, 8), [query]);

  // Load selected word whenever it changes (including cross-tab jumps)
  useEffect(() => {
    let active = true;
    setQuery(selectedWord);
    const local = resolveLocalWord(selectedWord);
    setNotFoundWord(null);
    if (local) {
      setActiveEntry(local);
    }

    setLoading(!local);
    lookupWordWithEnrichment(selectedWord).then((res) => {
      if (!active) return;
      setLoading(false);
      if (res) {
        setActiveEntry(res);
        setNotFoundWord(null);
      } else if (!local) {
        setActiveEntry(null);
        setNotFoundWord(selectedWord);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedWord]);

  const handleSelectWord = async (word: string) => {
    const clean = word.trim().toLowerCase();
    if (!clean) return;
    setShowSuggestions(false);
    setSelectedWord(clean);
    await recordSearch(clean);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    void handleSelectWord(query);
  };

  const handleWordOfHour = () => {
    const entry = getWordOfTheHour();
    void handleSelectWord(entry.word);
  };

  const handleRandomWord = () => {
    const entry = getRandomWord(activeEntry?.word);
    void handleSelectWord(entry.word);
  };

  const toggleSentenceTr = (id: string) => {
    setRevealedIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? showAllTr),
    }));
  };

  const toggleGlobalTr = () => {
    const next = !showAllTr;
    setShowAllTr(next);
    setRevealedIds({});
  };

  const filteredContexts = useMemo(() => {
    if (!activeEntry) return [];
    if (categoryFilter === 'Tümü') return activeEntry.contexts;
    return activeEntry.contexts.filter((c) => c.category === categoryFilter);
  }, [activeEntry, categoryFilter]);

  const saved = activeEntry ? isFavorite(activeEntry.word) : false;

  return (
    <div className="space-y-4">
      {/* Search Bar & Discovery Actions */}
      <section className="space-y-2.5">
        <div className="relative">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="İngilizce veya Türkçe kelime ara... (örn: take, altitude, resilient)"
              className="w-full h-12 pl-10 pr-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 shadow-xs transition"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Temizle"
                className="absolute right-12 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition active:scale-95"
            >
              Ara
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {showSuggestions && query.trim().length > 0 && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-14 z-30 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
              {suggestions.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void handleSelectWord(item.word);
                  }}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/80 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {item.word}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{item.ipa}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.meaningsTr.slice(0, 3).join(', ')}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                    {item.pos[0]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Discovery Buttons + Quick Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={handleWordOfHour}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white text-xs font-semibold shadow-xs active:scale-95 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Saatin Kelimesi</span>
          </button>
          <button
            type="button"
            onClick={handleRandomWord}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition"
          >
            <Shuffle className="w-3.5 h-3.5 text-brand-500" />
            <span>Rastgele</span>
          </button>

          {history.slice(0, 5).map((h) => (
            <button
              key={h.word}
              type="button"
              onClick={() => void handleSelectWord(h.word)}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-200/70 dark:hover:bg-slate-700 transition"
            >
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{h.word}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Word Card */}
      {loading && !activeEntry ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mb-2" />
          <p className="text-sm font-medium">Kelime bilgileri hazırlanıyor...</p>
        </div>
      ) : notFoundWord ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 text-center space-y-2">
          <p className="text-base font-bold text-slate-800 dark:text-slate-100">
            "{notFoundWord}" bulunamadı
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {isOnline
              ? 'Yazımı kontrol edebilir veya çekirdek sözlükteki 530+ kelimeden birini deneyebilirsiniz.'
              : 'Şu an çevrimdışı moddasınız. Çekirdek sözlükteki 530+ kelime anında çalışır; internet geldiğinde diğer kelimeler Free Dictionary API ile zenginleştirilir.'}
          </p>
          <button
            type="button"
            onClick={handleRandomWord}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Rastgele Bir Kelime Keşfet</span>
          </button>
        </div>
      ) : activeEntry ? (
        <>
          <article className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
            {/* Word Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                    {activeEntry.level}
                  </span>
                  {activeEntry.pos.map((p) => (
                    <span
                      key={p}
                      className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {p}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-medium bg-slate-100/80 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400">
                    {activeEntry.source === 'api-enriched' ? (
                      <>
                        <Globe className="w-3 h-3 text-emerald-500" />
                        <span>API Zenginleştirildi</span>
                      </>
                    ) : (
                      <>
                        <HardDrive className="w-3 h-3 text-brand-500" />
                        <span>Çevrimdışı Hazır</span>
                      </>
                    )}
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {activeEntry.word}
                </h2>
                <p className="font-mono text-sm text-slate-500 dark:text-slate-400">
                  {activeEntry.ipa}
                </p>
              </div>

              {/* Audio & Bookmark Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <SpeakButton text={activeEntry.word} variant="primary" size="md" label="Dinle" />
                <SpeakButton
                  text={activeEntry.word}
                  rate={0.7}
                  variant="slow"
                  size="md"
                  label="0.7x Yavaş"
                />
                <button
                  type="button"
                  onClick={() =>
                    void toggleFavorite({
                      word: activeEntry.word,
                      ipa: activeEntry.ipa,
                      meaningTr: activeEntry.meaningsTr.slice(0, 2).join(', '),
                      exampleEn: activeEntry.contexts[0]?.en,
                      exampleTr: activeEntry.contexts[0]?.tr,
                    })
                  }
                  className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold transition active:scale-95 ${
                    saved
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {saved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4" />
                      <span>Kayıtlı</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Favorile</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Ordered Turkish Meanings */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Türkçe Karşılıkları (En Yaygından Aza)
              </p>
              <ol className="space-y-1.5">
                {activeEntry.meaningsTr.map((meaning, idx) => (
                  <li key={meaning} className="flex items-baseline gap-2.5 text-sm sm:text-base">
                    <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 text-xs font-bold inline-flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      {meaning}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Verb Forms Mini Ribbon + 1-Click Transfer to Tab 2 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              {activeEntry.verbForms ? (
                <div className="flex items-center gap-1.5 flex-wrap font-mono text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    V1: <strong>{activeEntry.verbForms.v1}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                    V2: <strong>{activeEntry.verbForms.v2}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                    V3: <strong>{activeEntry.verbForms.v3}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
                    V-ing: <strong>{activeEntry.verbForms.ving}</strong>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeEntry.synonyms && activeEntry.synonyms.length > 0 && (
                    <>
                      <span className="text-xs font-medium text-slate-400">Eş Anlamlılar:</span>
                      {activeEntry.synonyms.map((syn) => (
                        <button
                          key={syn}
                          type="button"
                          onClick={() => void handleSelectWord(syn)}
                          className="px-2 py-0.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/60 text-slate-600 dark:text-slate-300 transition"
                        >
                          {syn}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => openInTenseLab(activeEntry.word)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-950 dark:text-indigo-300 text-xs font-semibold transition active:scale-95 shrink-0"
              >
                <span>Zaman Kiplerine Aktar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Categorized Context Sentences */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Kullanım Alanlarına Göre Bağlam Cümleleri
              </h3>
              <button
                type="button"
                onClick={toggleGlobalTr}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                {showAllTr ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAllTr ? 'Çevirileri Gizle' : 'Çevirileri Göster'}</span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  'Tümü',
                  'Günlük Konuşma',
                  'İş/Teknik İngilizce',
                  'Deyimsel Kullanım',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sentence Cards */}
            <div className="space-y-3">
              {filteredContexts.map((ctx) => {
                const isTrVisible = revealedIds[ctx.id] ?? showAllTr;
                return (
                  <div
                    key={ctx.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${CATEGORY_STYLES[ctx.category]}`}
                      >
                        {ctx.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <SpeakButton text={ctx.en} size="sm" />
                        <SpeakButton text={ctx.en} rate={0.7} size="sm" variant="slow" label="0.7x" />
                      </div>
                    </div>

                    <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-50 leading-relaxed">
                      {ctx.en}
                    </p>

                    {ctx.note && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        İpucu: {ctx.note}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleSentenceTr(ctx.id)}
                      className="w-full text-left rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition flex items-center justify-between gap-2"
                    >
                      {isTrVisible ? (
                        <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {ctx.tr}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">
                          Türkçe çeviriyi görmek için dokunun
                        </span>
                      )}
                      {isTrVisible ? (
                        <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Saved Vocabulary Cards Mini Strip */}
          {favorites.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Kayıtlı Kelime Kartlarım ({favorites.length})
                </h4>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {favorites.slice(0, 12).map((fav) => (
                  <button
                    key={fav.word}
                    type="button"
                    onClick={() => void handleSelectWord(fav.word)}
                    className={`shrink-0 px-3 py-2 rounded-xl border text-left transition active:scale-95 ${
                      activeEntry.word === fav.word
                        ? 'bg-brand-50 border-brand-300 dark:bg-brand-950/60 dark:border-brand-700'
                        : 'bg-slate-50 border-slate-200/80 dark:bg-slate-800/60 dark:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {fav.word}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[130px] truncate">
                      {fav.meaningTr}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
};

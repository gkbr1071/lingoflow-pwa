import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  List,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BUILTIN_READING_PASSAGES } from '../../data/readingPassages';
import { useAppStore } from '../../hooks/useAppStore';
import type { ReadingCategory, ReadingPassage } from '../../types';
import { SpeakButton } from '../common/SpeakButton';
import { WordPopover } from '../common/WordPopover';

const CATEGORIES: ('Tümü' | ReadingCategory)[] = [
  'Tümü',
  'A2',
  'B1',
  'B2',
  'Teknik / Havacılık',
  'Özel Metin',
];

function splitIntoSentences(text: string): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];
  // Split on sentence-ending punctuation or double line breaks
  const raw = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
  return raw.length ? raw : [cleaned];
}

export const ParallelReadingTab: React.FC = () => {
  const {
    readingProgress,
    updateReadingProgress,
    customPassages,
    addCustomPassage,
    removeCustomPassage,
  } = useAppStore();

  const allPassages = useMemo(
    () => [...customPassages, ...BUILTIN_READING_PASSAGES],
    [customPassages]
  );

  const [categoryFilter, setCategoryFilter] = useState<'Tümü' | ReadingCategory>('Tümü');
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    BUILTIN_READING_PASSAGES[0].id
  );
  const [sentenceIndex, setSentenceIndex] = useState<number>(0);
  const [hideTranslationMode, setHideTranslationMode] = useState<boolean>(false);
  const [revealedCurrent, setRevealedCurrent] = useState<boolean>(false);
  const [showSentenceList, setShowSentenceList] = useState<boolean>(false);
  const [activePopoverWord, setActivePopoverWord] = useState<string | null>(null);

  // Custom text composer modal state
  const [showComposer, setShowComposer] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customEnText, setCustomEnText] = useState('');
  const [customTrText, setCustomTrText] = useState('');

  // Touch swipe tracking
  const touchStartX = useRef<number | null>(null);

  const filteredPassages = useMemo(() => {
    if (categoryFilter === 'Tümü') return allPassages;
    return allPassages.filter((p) => p.category === categoryFilter);
  }, [allPassages, categoryFilter]);

  const activePassage: ReadingPassage = useMemo(() => {
    return (
      allPassages.find((p) => p.id === selectedPassageId) ??
      allPassages[0] ??
      BUILTIN_READING_PASSAGES[0]
    );
  }, [allPassages, selectedPassageId]);

  // Restore saved reading position when changing passage
  useEffect(() => {
    const saved = readingProgress[activePassage.id];
    const safeIdx = saved
      ? Math.min(saved.currentIndex, Math.max(0, activePassage.sentences.length - 1))
      : 0;
    setSentenceIndex(safeIdx);
    setRevealedCurrent(false);
  }, [activePassage.id]);

  const currentSentence =
    activePassage.sentences[sentenceIndex] ?? activePassage.sentences[0];

  const goToSentence = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(activePassage.sentences.length - 1, nextIdx));
    setSentenceIndex(clamped);
    setRevealedCurrent(false);
    void updateReadingProgress(activePassage.id, clamped);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 55) {
      if (delta < 0 && sentenceIndex < activePassage.sentences.length - 1) {
        goToSentence(sentenceIndex + 1);
      } else if (delta > 0 && sentenceIndex > 0) {
        goToSentence(sentenceIndex - 1);
      }
    }
  };

  const handleCreateCustomPassage = async (e: React.FormEvent) => {
    e.preventDefault();
    const enSentences = splitIntoSentences(customEnText);
    if (enSentences.length === 0) return;

    const trSentences = customTrText.trim() ? splitIntoSentences(customTrText) : [];
    const newId = `custom-${Date.now()}`;
    const passage: ReadingPassage = {
      id: newId,
      title: customTitle.trim() || 'Özel Okuma Parçam',
      subtitle: `${enSentences.length} cümleden oluşan kişisel çalışma metni`,
      category: 'Özel Metin',
      estimatedMinutes: Math.max(1, Math.ceil(enSentences.length / 4)),
      isCustom: true,
      createdAt: Date.now(),
      sentences: enSentences.map((en, idx) => ({
        id: `${newId}-s-${idx}`,
        en,
        tr:
          trSentences[idx] ||
          'Bu cümle için özel çeviri girilmedi — anlamını görmek için İngilizce kelimelere tek tek dokunabilirsiniz.',
      })),
    };

    await addCustomPassage(passage);
    setSelectedPassageId(newId);
    setSentenceIndex(0);
    setCustomTitle('');
    setCustomEnText('');
    setCustomTrText('');
    setShowComposer(false);
  };

  const progressPct = Math.round(
    ((sentenceIndex + 1) / Math.max(1, activePassage.sentences.length)) * 100
  );

  const isTrVisible = !hideTranslationMode || revealedCurrent;

  // Tokenize sentence so every single word is clickable without losing punctuation
  const sentenceWords = useMemo(() => {
    return currentSentence.en.split(/\s+/).filter(Boolean);
  }, [currentSentence.en]);

  return (
    <div className="space-y-4">
      {/* Header & Add Custom Text CTA */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
            Paralel Okuma Stüdyosu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cümle cümle odaklanın; bilmediğiniz herhangi bir kelimeye dokunup anlamını görün
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Kendi Metnini Yapıştır</span>
        </button>
      </section>

      {/* Level Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              categoryFilter === cat
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Horizontal Passage Selector */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {filteredPassages.map((passage) => {
          const isSelected = passage.id === activePassage.id;
          const prog = readingProgress[passage.id];
          const doneCount = prog?.completedIndices.length ?? 0;
          const donePct = Math.round((doneCount / Math.max(1, passage.sentences.length)) * 100);

          return (
            <div
              key={passage.id}
              onClick={() => setSelectedPassageId(passage.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedPassageId(passage.id);
              }}
              className={`shrink-0 w-64 sm:w-72 rounded-2xl p-3.5 border text-left cursor-pointer transition-all ${
                isSelected
                  ? 'bg-brand-50/70 dark:bg-brand-950/50 border-brand-400 dark:border-brand-700 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {passage.category}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {passage.estimatedMinutes} dk
                  </span>
                  {passage.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void removeCustomPassage(passage.id);
                        if (selectedPassageId === passage.id) {
                          setSelectedPassageId(BUILTIN_READING_PASSAGES[0].id);
                        }
                      }}
                      aria-label="Özel metni sil"
                      className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2 line-clamp-1">
                {passage.title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                {passage.subtitle}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-500 transition-all"
                    style={{ width: `${donePct}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono font-semibold text-slate-400">
                  {passage.sentences.length} cümle
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Focused Sentence-by-Sentence Studio Card */}
      <section
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5"
      >
        {/* Studio Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {activePassage.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setHideTranslationMode((prev) => !prev);
                setRevealedCurrent(false);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                hideTranslationMode
                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {hideTranslationMode ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Anlam Gizli</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Anlam Açık</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowSentenceList((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
            >
              <List className="w-3.5 h-3.5" />
              <span>
                {sentenceIndex + 1} / {activePassage.sentences.length}
              </span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Parallel Sentence Display (Side-by-side on desktop, stacked on mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* English Interactive Word Box */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  İngilizce · Kelimeye Dokun
                </span>
                <div className="flex items-center gap-1.5">
                  <SpeakButton text={currentSentence.en} variant="primary" size="sm" label="Dinle" />
                  <SpeakButton text={currentSentence.en} rate={0.7} variant="slow" size="sm" label="0.7x" />
                </div>
              </div>

              <p className="text-lg sm:text-xl font-semibold leading-relaxed text-slate-900 dark:text-white flex flex-wrap gap-x-1.5 gap-y-1.5">
                {sentenceWords.map((token, idx) => (
                  <button
                    key={`${currentSentence.id}-w-${idx}`}
                    type="button"
                    onClick={() => setActivePopoverWord(token)}
                    className="px-1 py-0.5 -mx-0.5 rounded-lg hover:bg-brand-100 dark:hover:bg-brand-900/60 hover:text-brand-700 dark:hover:text-brand-200 active:scale-95 transition text-left"
                  >
                    {token}
                  </button>
                ))}
              </p>
            </div>

            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-500" />
              <span>Anlık Türkçe karşılık ve kart ekleme için herhangi bir kelimeye dokunun.</span>
            </p>
          </div>

          {/* Turkish Parallel Meaning Box */}
          <div
            onClick={() => {
              if (hideTranslationMode) setRevealedCurrent((prev) => !prev);
            }}
            role={hideTranslationMode ? 'button' : undefined}
            tabIndex={hideTranslationMode ? 0 : undefined}
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition ${
              isTrVisible
                ? 'bg-emerald-50/50 dark:bg-emerald-950/25 border-emerald-200/70 dark:border-emerald-900/60'
                : 'bg-slate-100/80 dark:bg-slate-800/70 border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Türkçe Paralel Anlam
              </span>
              {hideTranslationMode && (
                <span className="text-[11px] font-medium text-slate-400">
                  {revealedCurrent ? 'Gizlemek için dokun' : 'Görmek için dokun'}
                </span>
              )}
            </div>

            {isTrVisible ? (
              <p className="text-base sm:text-lg font-medium leading-relaxed text-slate-800 dark:text-slate-100 my-auto">
                {currentSentence.tr}
              </p>
            ) : (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-2 text-slate-500 dark:text-slate-400 my-auto">
                <Eye className="w-5 h-5 text-brand-500" />
                <p className="text-xs font-semibold">
                  Önce İngilizce cümleyi anlamayı deneyin, ardından çeviriyi görmek için dokunun
                </p>
              </div>
            )}

            <div className="text-[11px] text-slate-400">
              Mobilde cümleler arası geçiş için kartı sola/sağa kaydırabilirsiniz.
            </div>
          </div>
        </div>

        {/* One-Handed Navigation Controls */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={sentenceIndex === 0}
            onClick={() => goToSentence(sentenceIndex - 1)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Önceki Cümle</span>
          </button>

          <button
            type="button"
            disabled={sentenceIndex >= activePassage.sentences.length - 1}
            onClick={() => goToSentence(sentenceIndex + 1)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition shadow-xs"
          >
            <span>Sonraki Cümle</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Expandable Sentence Outline */}
        {showSentenceList && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            {activePassage.sentences.map((s, idx) => {
              const visited = readingProgress[activePassage.id]?.completedIndices.includes(idx);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    goToSentence(idx);
                    setShowSentenceList(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition ${
                    idx === sentenceIndex
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 inline-flex items-center justify-center text-[10px] font-mono shrink-0">
                    {visited ? <Check className="w-3 h-3 text-emerald-500" /> : idx + 1}
                  </span>
                  <span className="truncate">{s.en}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Instant Dictionary Word Popover */}
      {activePopoverWord && (
        <WordPopover
          rawWord={activePopoverWord}
          contextSentenceEn={currentSentence.en}
          contextSentenceTr={currentSentence.tr}
          onClose={() => setActivePopoverWord(null)}
        />
      )}

      {/* Custom Text Composer Modal */}
      {showComposer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setShowComposer(false)}
        >
          <form
            onSubmit={handleCreateCustomPassage}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4 animate-fade-up max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Kendi İngilizce Metnini Ekle
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Metin otomatik olarak cümle cümle çalışma kartlarına bölünür ve çevrimdışı kaydedilir.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Başlık
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Örn: Havacılık Makalesi veya Günlük Blog"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  İngilizce Metin *
                </label>
                <textarea
                  required
                  rows={5}
                  value={customEnText}
                  onChange={(e) => setCustomEnText(e.target.value)}
                  placeholder="İngilizce paragrafınızı veya makalenizi buraya yapıştırın..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Türkçe Çeviriler (İsteğe Bağlı — Cümle Sırasıyla)
                </label>
                <textarea
                  rows={3}
                  value={customTrText}
                  onChange={(e) => setCustomTrText(e.target.value)}
                  placeholder="İsterseniz paralel Türkçe çevirisini yapıştırın; boş bırakırsanız kelimelere dokunarak sözlükten bakabilirsiniz."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold active:scale-95 transition"
              >
                Okuma Moduna Dönüştür
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Loader2, X } from 'lucide-react';
import { cleanWordToken, lookupWordWithEnrichment, resolveLocalWord } from '../../services/dictionaryService';
import { useAppStore } from '../../hooks/useAppStore';
import type { WordEntry } from '../../types';
import { SpeakButton } from './SpeakButton';

interface WordPopoverProps {
  rawWord: string;
  contextSentenceEn?: string;
  contextSentenceTr?: string;
  onClose: () => void;
}

export const WordPopover: React.FC<WordPopoverProps> = ({
  rawWord,
  contextSentenceEn,
  contextSentenceTr,
  onClose,
}) => {
  const { isFavorite, toggleFavorite, openInWordTab, openInTenseLab } = useAppStore();
  const clean = cleanWordToken(rawWord);
  const [entry, setEntry] = useState<WordEntry | null>(() => resolveLocalWord(clean));
  const [loading, setLoading] = useState<boolean>(() => !resolveLocalWord(clean));

  useEffect(() => {
    let mounted = true;
    const local = resolveLocalWord(clean);
    setEntry(local);

    if (!local && clean) {
      setLoading(true);
      lookupWordWithEnrichment(clean).then((res) => {
        if (!mounted) return;
        setEntry(res);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [clean]);

  const displayWord = entry?.word ?? clean;
  const saved = isFavorite(displayWord);

  const handleSaveCard = async () => {
    await toggleFavorite({
      word: displayWord,
      ipa: entry?.ipa,
      meaningTr: entry?.meaningsTr.slice(0, 2).join(', ') ?? 'Özel kelime',
      exampleEn: contextSentenceEn ?? entry?.contexts[0]?.en,
      exampleTr: contextSentenceTr ?? entry?.contexts[0]?.tr,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-5 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {displayWord}
              </h3>
              {entry?.level && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                  {entry.level}
                </span>
              )}
              {entry?.pos.map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  {p}
                </span>
              ))}
            </div>
            {entry?.ipa && (
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {entry.ipa}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-3.5">
          {loading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
              <span>Çevrimiçi sözlükten aranıyor...</span>
            </div>
          ) : entry ? (
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Türkçe Karşılıkları
                </p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                  {entry.meaningsTr.join(' • ')}
                </p>
              </div>
              {entry.verbForms && (
                <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
                  <span className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                    V1: {entry.verbForms.v1}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                    V2: {entry.verbForms.v2}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    V3: {entry.verbForms.v3}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-600 dark:text-slate-300">
              "{clean}" yerel çekirdek sözlükte bulunamadı. Çevrimiçi olduğunuzda sözlük API üzerinden otomatik zenginleştirilir; yine de kelime kartlarınıza ekleyebilirsiniz.
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <SpeakButton text={displayWord} size="md" label="Dinle" />
          <SpeakButton text={displayWord} rate={0.7} size="md" variant="slow" label="0.7x" />
          <button
            type="button"
            onClick={handleSaveCard}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold transition-all active:scale-95 ${
              saved
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-brand-600 text-white hover:bg-brand-700'
            }`}
          >
            {saved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>Kartlarımda Kayıtlı</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>Kelime Kartlarıma Ekle</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              openInWordTab(displayWord);
              onClose();
            }}
            className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Kelime & Bağlam’da Aç</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          {entry?.verbForms && (
            <button
              type="button"
              onClick={() => {
                openInTenseLab(displayWord);
                onClose();
              }}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Zaman Kiplerinde İncele →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, CheckCircle2, Search, Sparkles } from 'lucide-react';
import { CORE_VERBS } from '../../data/coreDictionary';
import { generateTenseMatrix } from '../../services/tenseEngine';
import { useAppStore } from '../../hooks/useAppStore';
import type { SentencePolarity, SubjectKey } from '../../types';
import { SpeakButton } from '../common/SpeakButton';

const SUBJECTS: { key: SubjectKey; label: string }[] = [
  { key: 'I', label: 'I (Ben)' },
  { key: 'You', label: 'You (Sen)' },
  { key: 'He', label: 'He (O)' },
  { key: 'She', label: 'She (O)' },
  { key: 'We', label: 'We (Biz)' },
  { key: 'They', label: 'They (Onlar)' },
];

const POLARITIES: { key: SentencePolarity; label: string }[] = [
  { key: 'affirmative', label: 'Olumlu (+)' },
  { key: 'negative', label: 'Olumsuz (−)' },
  { key: 'question', label: 'Soru (?)' },
];

const QUICK_VERBS = ['go', 'take', 'write', 'fly', 'speak', 'make', 'build', 'work', 'choose', 'understand'];

const ACCENT_MAP: Record<string, { border: string; badge: string; formula: string }> = {
  indigo: {
    border: 'border-l-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    formula: 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-200',
  },
  sky: {
    border: 'border-l-sky-500',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    formula: 'bg-sky-50/70 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200',
  },
  amber: {
    border: 'border-l-amber-500',
    badge: 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    formula: 'bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200',
  },
  violet: {
    border: 'border-l-violet-500',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    formula: 'bg-violet-50/70 dark:bg-violet-950/40 text-violet-800 dark:text-violet-200',
  },
  emerald: {
    border: 'border-l-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    formula: 'bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200',
  },
  cyan: {
    border: 'border-l-cyan-500',
    badge: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300',
    formula: 'bg-cyan-50/70 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-200',
  },
  rose: {
    border: 'border-l-rose-500',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    formula: 'bg-rose-50/70 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200',
  },
};

export const TenseLabTab: React.FC = () => {
  const { selectedWord, openInWordTab } = useAppStore();
  const [activeVerb, setActiveVerb] = useState<string>(selectedWord || 'take');
  const [searchInput, setSearchInput] = useState<string>(selectedWord || 'take');
  const [showDropdown, setShowDropdown] = useState(false);
  const [subject, setSubject] = useState<SubjectKey>('I');
  const [polarity, setPolarity] = useState<SentencePolarity>('affirmative');

  useEffect(() => {
    if (selectedWord) {
      setActiveVerb(selectedWord);
      setSearchInput(selectedWord);
    }
  }, [selectedWord]);

  const verbSuggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return CORE_VERBS.slice(0, 8);
    return CORE_VERBS.filter(
      (v) =>
        v.word.includes(q) ||
        v.meaningsTr.some((m) => m.toLowerCase().includes(q)) ||
        v.verbForms?.v2.includes(q) ||
        v.verbForms?.v3.includes(q)
    ).slice(0, 8);
  }, [searchInput]);

  const { verb, cards } = useMemo(
    () => generateTenseMatrix(activeVerb, subject, polarity),
    [activeVerb, subject, polarity]
  );

  const handleChooseVerb = (w: string) => {
    const clean = w.trim().toLowerCase();
    if (!clean) return;
    setActiveVerb(clean);
    setSearchInput(clean);
    setShowDropdown(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleChooseVerb(searchInput);
  };

  return (
    <div className="space-y-4">
      {/* Dynamic Verb Selector */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Zaman Kipleri & Fiil Çekim Lab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Düzenli ve düzensiz fiillerin 7 temel zaman kipinde etkileşimli çekim matrisi
            </p>
          </div>
          {selectedWord && selectedWord !== activeVerb && (
            <button
              type="button"
              onClick={() => handleChooseVerb(selectedWord)}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300 text-xs font-semibold"
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>1. Sekmeden: {selectedWord}</span>
            </button>
          )}
        </div>

        <div className="relative">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => window.setTimeout(() => setShowDropdown(false), 180)}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Herhangi bir İngilizce fiil yazın... (örn: go, fly, build, write)"
              className="w-full h-12 pl-10 pr-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 shadow-xs"
            />
            <button
              type="submit"
              className="absolute right-2 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold active:scale-95 transition"
            >
              Çekimle
            </button>
          </form>

          {showDropdown && verbSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-14 z-30 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              {verbSuggestions.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleChooseVerb(item.word);
                  }}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {item.word}
                    </span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                      {item.meaningsTr[0]}
                    </span>
                  </div>
                  {item.verbForms && (
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {item.verbForms.v2} / {item.verbForms.v3}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Verb Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_VERBS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => handleChooseVerb(v)}
              className={`shrink-0 px-3 py-1 rounded-xl text-xs font-semibold transition active:scale-95 ${
                activeVerb === v
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </section>

      {/* Active Verb Conjugation Summary Card (V1 / V2 / V3 / V-ing) */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {verb.word}
              </h3>
              <span className="font-mono text-xs text-slate-400">{verb.ipa}</span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                  verb.forms.irregular
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                }`}
              >
                {verb.forms.irregular ? 'Düzensiz Fiil (Irregular)' : 'Düzenli Fiil (Regular)'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {verb.meaningsTr.slice(0, 3).join(' • ')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openInWordTab(verb.word)}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
          >
            Bağlam Cümlelerini Gör →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: 'V1 (Yalın)', value: verb.forms.v1, tint: 'bg-slate-50 dark:bg-slate-800/70' },
            {
              label: 'V2 (Geçmiş)',
              value: verb.forms.v2,
              tint: 'bg-amber-50/80 dark:bg-amber-950/40',
            },
            {
              label: 'V3 (Participle)',
              value: verb.forms.v3,
              tint: 'bg-emerald-50/80 dark:bg-emerald-950/40',
            },
            {
              label: 'V-ing (Süreç)',
              value: verb.forms.ving,
              tint: 'bg-sky-50/80 dark:bg-sky-950/40',
            },
          ].map((col) => (
            <div
              key={col.label}
              className={`rounded-2xl p-3 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-2 ${col.tint}`}
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  {col.label}
                </div>
                <div className="font-mono text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {col.value}
                </div>
              </div>
              <SpeakButton text={col.value.split('/')[0]} size="sm" />
            </div>
          ))}
        </div>

        {/* Interactive Subject & Polarity Controls */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
              Özne:
            </span>
            {SUBJECTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSubject(s.key)}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                  subject === s.key
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {s.key}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 self-start sm:self-auto">
            {POLARITIES.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPolarity(p.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  polarity === p.key
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7 Interactive Tense Cards */}
      <section className="space-y-3">
        {cards.map((card, idx) => {
          const style = ACCENT_MAP[card.accentColor] ?? ACCENT_MAP.indigo;
          return (
            <article
              key={card.key}
              className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 border-l-4 ${style.border} p-4 sm:p-5 shadow-2xs space-y-3`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      0{idx + 1}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {card.titleEn}
                    </h4>
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.titleTr}
                  </p>
                </div>

                <span className={`px-2.5 py-1 rounded-xl font-mono text-xs font-bold ${style.badge}`}>
                  {card.badge}
                </span>
              </div>

              {/* Formula Box */}
              <div className={`rounded-xl px-3 py-2 font-mono text-xs font-semibold ${style.formula}`}>
                Formül: {card.formula}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                <span>{card.usageTip}</span>
              </p>

              {/* Examples */}
              <div className="space-y-2.5 pt-1">
                {card.examples.map((ex, eIdx) => (
                  <div
                    key={`${card.key}-${eIdx}`}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        {ex.label && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400">
                            <CheckCircle2 className="w-3 h-3" />
                            {ex.label}
                          </span>
                        )}
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                          {ex.en}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <SpeakButton text={ex.en} size="sm" />
                        <SpeakButton text={ex.en} rate={0.7} size="sm" variant="slow" label="0.7x" />
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {ex.tr}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { BUILTIN_SPEAKING_PHRASES } from '../../data/speakingPhrases';
import {
  createSpeechRecognizer,
  evaluatePronunciation,
  isSpeechRecognitionSupported,
  speakText,
  type BrowserSpeechRecognition,
} from '../../services/speechService';
import { useAppStore } from '../../hooks/useAppStore';
import type { PronunciationResult, SpeakingPhrase } from '../../types';
import { SpeakButton } from '../common/SpeakButton';

type DeckFilter =
  | 'Tümü'
  | 'Favorilerim'
  | 'Günlük Konuşma'
  | 'İş & Teknoloji'
  | 'Havacılık & Teknik'
  | 'Özel';

export const PronunciationTab: React.FC = () => {
  const {
    accent,
    favorites,
    customPhrases,
    addCustomPhrase,
    pronunciationHistory,
    addPronunciationResult,
  } = useAppStore();

  const [deckFilter, setDeckFilter] = useState<DeckFilter>('Tümü');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<PronunciationResult | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  // Manual fallback test input for browsers without SpeechRecognition
  const [manualText, setManualText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEn, setNewEn] = useState('');
  const [newTr, setNewTr] = useState('');

  const recognizerRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  // Build unified practice deck including user's favorited words/sentences from other tabs
  const practiceDeck: SpeakingPhrase[] = useMemo(() => {
    const favoritePhrases: SpeakingPhrase[] = favorites.map((fav) => ({
      id: `fav-sp-${fav.word}`,
      en: fav.exampleEn || `I use the word ${fav.word} naturally in conversation.`,
      tr: fav.exampleTr || `${fav.word}: ${fav.meaningTr}`,
      category: 'Favorilerim',
      ipaHint: fav.ipa,
      difficulty: 'Orta',
    }));

    const combined = [...favoritePhrases, ...customPhrases, ...BUILTIN_SPEAKING_PHRASES];
    if (deckFilter === 'Tümü') return combined;
    const filtered = combined.filter((p) => p.category === deckFilter);
    return filtered.length ? filtered : BUILTIN_SPEAKING_PHRASES;
  }, [favorites, customPhrases, deckFilter]);

  useEffect(() => {
    setPhraseIdx(0);
    setLastResult(null);
    setInterimTranscript('');
    setErrorMsg(null);
  }, [deckFilter]);

  const currentPhrase = practiceDeck[phraseIdx] ?? BUILTIN_SPEAKING_PHRASES[0];

  // Clean up object URL & active recognition on unmount
  useEffect(() => {
    return () => {
      recognizerRef.current?.abort();
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  const stopRecordingAudio = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
  };

  const startVoicePlaybackCapture = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const nextUrl = URL.createObjectURL(blob);
          setRecordedAudioUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
          });
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
    } catch {
      // Optional playback recording failed or denied; speech recognition still handles error clearly
    }
  };

  const finalizeEvaluation = (transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;
    const { score, tokens } = evaluatePronunciation(currentPhrase.en, clean);
    const result: PronunciationResult = {
      id: `pron-${Date.now()}`,
      phraseId: currentPhrase.id,
      targetEn: currentPhrase.en,
      transcript: clean,
      score,
      tokens,
      timestamp: Date.now(),
    };
    setLastResult(result);
    void addPronunciationResult(result);
  };

  const handleToggleListening = () => {
    if (isListening) {
      recognizerRef.current?.stop();
      stopRecordingAudio();
      setIsListening(false);
      return;
    }

    setErrorMsg(null);
    setInterimTranscript('');

    const recognizer = createSpeechRecognizer(accent);
    if (!recognizer) {
      setErrorMsg(
        'Tarayıcınız yerleşik Web Speech Recognition API’sini desteklemiyor. Chrome, Edge veya Android tarayıcılarında mikrofon analizi tam çalışır; aşağıdan metin simülasyonu ile test edebilirsiniz.'
      );
      return;
    }

    let latestTranscript = '';

    recognizer.onstart = () => {
      setIsListening(true);
      void startVoicePlaybackCapture();
    };

    recognizer.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + ' ';
      }
      latestTranscript = full.trim();
      setInterimTranscript(latestTranscript);
    };

    recognizer.onerror = (event) => {
      stopRecordingAudio();
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setErrorMsg('Mikrofon izni reddedildi. Lütfen tarayıcı ayarlarından mikrofon erişimine izin verin.');
      } else if (event.error === 'no-speech') {
        setErrorMsg('Ses algılanamadı. Mikrofona yaklaşıp cümleyi net biçimde tekrar okuyun.');
      } else if (event.error === 'network') {
        setErrorMsg('Tarayıcı ses tanıma servisi için geçici ağ bağlantısı gerektirdi.');
      } else {
        setErrorMsg(`Ses analizi durduruldu (${event.error}). Tekrar deneyin.`);
      }
    };

    recognizer.onend = () => {
      stopRecordingAudio();
      setIsListening(false);
      if (latestTranscript) {
        finalizeEvaluation(latestTranscript);
      }
    };

    recognizerRef.current = recognizer;
    try {
      recognizer.start();
    } catch {
      setIsListening(false);
      setErrorMsg('Mikrofon başlatılamadı. Lütfen tekrar dokunun.');
    }
  };

  const playUserRecording = () => {
    if (!recordedAudioUrl) return;
    const audio = new Audio(recordedAudioUrl);
    void audio.play();
  };

  const handleNavigate = (dir: -1 | 1) => {
    const next = (phraseIdx + dir + practiceDeck.length) % practiceDeck.length;
    setPhraseIdx(next);
    setLastResult(null);
    setInterimTranscript('');
    setErrorMsg(null);
    setRecordedAudioUrl(null);
  };

  const handleAddCustomPhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEn.trim()) return;
    const phrase: SpeakingPhrase = {
      id: `custom-sp-${Date.now()}`,
      en: newEn.trim(),
      tr: newTr.trim() || 'Özel konuşma pratiği cümlesi',
      category: 'Özel',
      difficulty: 'Orta',
    };
    await addCustomPhrase(phrase);
    setNewEn('');
    setNewTr('');
    setShowAddForm(false);
    setDeckFilter('Özel');
  };

  const scoreTone =
    !lastResult
      ? ''
      : lastResult.score >= 85
        ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
        : lastResult.score >= 60
          ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800'
          : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800';

  const scoreMessage =
    !lastResult
      ? ''
      : lastResult.score >= 85
        ? 'Harika telaffuz! Doğal akıcılığa çok yakınsınız.'
        : lastResult.score >= 60
          ? 'Güzel deneme! Kırmızı kelimelere dokunup 0.7x dinleyerek tekrar edin.'
          : 'Sorun değil — önce 0.7x yavaş dinleyip ritmi yakalayın, sonra tekrar deneyin.';

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
            Konuşma & Telaffuz Koçu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Önce doğru telaffuzu dinle (Listen), ardından kendi sesini kaydet ve karşılaştır (Speak & Compare)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition"
        >
          <Plus className="w-3.5 h-3.5 text-brand-500" />
          <span>Özel Cümle Ekle</span>
        </button>
      </section>

      {/* Optional Add Custom Phrase Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustomPhrase}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 animate-fade-up"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Pratik Listesine Kendi Cümleni Ekle
            </span>
            <button type="button" onClick={() => setShowAddForm(false)}>
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <input
            type="text"
            required
            value={newEn}
            onChange={(e) => setNewEn(e.target.value)}
            placeholder="İngilizce pratik cümlesi..."
            className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="text"
            value={newTr}
            onChange={(e) => setNewTr(e.target.value)}
            placeholder="Türkçe anlamı (isteğe bağlı)..."
            className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            Listeye Kaydet
          </button>
        </form>
      )}

      {/* Deck Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            'Tümü',
            'Favorilerim',
            'Günlük Konuşma',
            'İş & Teknoloji',
            'Havacılık & Teknik',
            'Özel',
          ] as DeckFilter[]
        ).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setDeckFilter(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              deckFilter === cat
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat}
            {cat === 'Favorilerim' && favorites.length > 0 ? ` (${favorites.length})` : ''}
          </button>
        ))}
      </div>

      {/* Main Pronunciation Coach Studio Card */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        {/* Phrase Meta & Pager */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
              {currentPhrase.category}
            </span>
            <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {currentPhrase.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              aria-label="Önceki cümle"
              className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-semibold text-slate-400 px-1.5">
              {phraseIdx + 1}/{practiceDeck.length}
            </span>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              aria-label="Sonraki cümle"
              className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step 1: Target Sentence & Listen Controls */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4 sm:p-5 space-y-3 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            1. Adım: Hedef Cümleyi Dinle
          </div>

          {/* Word-by-word green/red feedback once evaluated, or crisp plain sentence */}
          {lastResult ? (
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-2 py-1">
              {lastResult.tokens.map((tok, i) => (
                <button
                  key={`${tok.target}-${i}`}
                  type="button"
                  onClick={() =>
                    speakText({ text: tok.target, accent, rate: 0.7 })
                  }
                  title={
                    tok.matched
                      ? 'Doğru telaffuz edildi'
                      : 'Tekrar dinlemek için dokun (0.7x)'
                  }
                  className={`px-2 py-1 rounded-xl text-lg sm:text-xl font-bold transition active:scale-95 ${
                    tok.matched
                      ? 'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-rose-100/90 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 underline decoration-wavy decoration-rose-400'
                  }`}
                >
                  {tok.target}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {currentPhrase.en}
            </p>
          )}

          {currentPhrase.ipaHint && (
            <p className="font-mono text-xs text-slate-400">{currentPhrase.ipaHint}</p>
          )}

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {currentPhrase.tr}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <SpeakButton
              text={currentPhrase.en}
              variant="primary"
              size="md"
              label="Doğru Telaffuzu Dinle"
            />
            <SpeakButton
              text={currentPhrase.en}
              rate={0.7}
              variant="slow"
              size="md"
              label="0.7x Yavaş"
            />
            {recordedAudioUrl && (
              <button
                type="button"
                onClick={playUserRecording}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold active:scale-95 transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Kendi Sesini Dinle</span>
              </button>
            )}
          </div>
        </div>

        {/* Step 2: Big Centered One-Handed Microphone Button */}
        <div className="py-3 flex flex-col items-center justify-center gap-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            2. Adım: Dokun ve Cümleyi Sesli Oku
          </div>

          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="absolute w-24 h-24 rounded-full bg-rose-500/30 animate-pulse-ring" />
            )}
            <button
              type="button"
              onClick={handleToggleListening}
              aria-label={isListening ? 'Kaydı durdur' : 'Konuşmaya başla'}
              className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center gap-1 font-bold text-xs text-white shadow-xl transition-all active:scale-95 ${
                isListening
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 ring-4 ring-rose-200 dark:ring-rose-950'
                  : 'bg-gradient-to-br from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 ring-4 ring-brand-100 dark:ring-brand-950/70'
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              <span>{isListening ? 'Durdur' : 'Konuş'}</span>
            </button>
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 text-center min-h-[1.25rem]">
            {isListening
              ? interimTranscript
                ? `Dinleniyor: "${interimTranscript}"`
                : 'Dinleniyor... Cümleyi net bir şekilde okuyun'
              : 'Mikrofona dokunup cümleyi okuduğunuzda telaffuzunuz anlık puanlanır'}
          </p>

          {errorMsg && (
            <div className="w-full rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-3 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Fallback manual analyzer when SpeechRecognition isn't supported */}
          {!speechSupported && (
            <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2 border border-slate-200 dark:border-slate-700">
              <p className="text-[11px] font-semibold text-slate-500">
                Tarayıcı Mikrofon API Yedeği (Simülasyon):
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Okuduğunuz cümleyi yazıp karşılaştırmayı test edin..."
                  className="flex-1 h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
                <button
                  type="button"
                  onClick={() => finalizeEvaluation(manualText)}
                  className="px-3 h-9 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                >
                  Analiz Et
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Step 3: Score & Visual Diff Result */}
        {lastResult && (
          <div className={`rounded-2xl border p-4 space-y-3 animate-fade-up ${scoreTone}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/80 dark:bg-slate-900/80 flex flex-col items-center justify-center shadow-xs shrink-0">
                  <span className="text-xl font-extrabold leading-none">
                    %{lastResult.score}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider opacity-70 mt-0.5">
                    Skor
                  </span>
                </div>
                <div>
                  <div className="text-sm font-extrabold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Telaffuz Doğruluk Analizi</span>
                  </div>
                  <p className="text-xs opacity-90 mt-0.5">{scoreMessage}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLastResult(null);
                  setInterimTranscript('');
                }}
                className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 transition"
                title="Tekrar Dene"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-white/70 dark:bg-slate-900/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                Algılanan konuşma:{' '}
              </span>
              <span>"{lastResult.transcript}"</span>
            </div>

            <div className="flex items-center justify-between text-[11px] opacity-80">
              <span>Yeşil: Doğru eşleşen kelimeler • Kırmızı: Eksik/hatalı (dokunup 0.7x dinle)</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <Volume2 className="w-3 h-3" />
                {lastResult.tokens.filter((t) => t.matched).length}/{lastResult.tokens.length} kelime
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Recent Pronunciation History */}
      {pronunciationHistory.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            <History className="w-3.5 h-3.5" />
            <span>Son Telaffuz Skorlarım</span>
          </div>
          <div className="space-y-2">
            {pronunciationHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {item.targetEn}
                </span>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-lg font-mono font-bold ${
                    item.score >= 85
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : item.score >= 60
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  }`}
                >
                  %{item.score}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

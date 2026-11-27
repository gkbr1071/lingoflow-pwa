import type { AccentType, WordComparisonToken } from '../types';

// Ambient TypeScript declarations for Web Speech Recognition API
interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function pickBestVoice(accent: AccentType): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exact = voices.filter((v) => v.lang.toLowerCase() === accent.toLowerCase());
  const preferredExact = exact.find((v) =>
    /(google|natural|samantha|daniel|aria|jenny|libby|sonia|microsoft)/i.test(v.name)
  );
  if (preferredExact) return preferredExact;
  if (exact[0]) return exact[0];

  const langPrefix = accent.split('-')[0].toLowerCase();
  const fallback = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
  return fallback ?? null;
}

export interface SpeakOptions {
  text: string;
  accent?: AccentType;
  rate?: number; // 1.0 normal, 0.7 slow
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText({
  text,
  accent = 'en-US',
  rate = 1.0,
  onStart,
  onEnd,
}: SpeakOptions): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = rate;
  utterance.pitch = 1.0;

  const voice = pickBestVoice(accent);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}

export function createSpeechRecognizer(accent: AccentType = 'en-US'): BrowserSpeechRecognition | null {
  if (!isSpeechRecognitionSupported()) return null;
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = accent;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 2;
  return recognition;
}

// Normalization & Pronunciation Comparison Engine
const CONTRACTION_MAP: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "let's": 'let us',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "mustn't": 'must not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "i've": 'i have',
  "you've": 'you have',
  "we've": 'we have',
  "they've": 'they have',
  "i'll": 'i will',
  "you'll": 'you will',
  "we'll": 'we will',
  "they'll": 'they will',
};

const DIGIT_WORDS: Record<string, string> = {
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
  '15': 'fifteen',
  '20': 'twenty',
  '30': 'thirty',
  '35': 'thirty five',
  '50': 'fifty',
  '100': 'hundred',
};

function normalizeWord(word: string): string {
  const cleaned = word
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9']/g, '')
    .trim();

  if (DIGIT_WORDS[cleaned]) return DIGIT_WORDS[cleaned];
  return cleaned;
}

function expandForTokens(text: string): string[] {
  let lower = text.toLowerCase().replace(/[’‘`]/g, "'");
  for (const [contraction, expanded] of Object.entries(CONTRACTION_MAP)) {
    const regex = new RegExp(`\\b${contraction.replace("'", "'")}\\b`, 'g');
    lower = lower.replace(regex, expanded);
  }
  return lower
    .split(/\s+/)
    .map((t) => normalizeWord(t))
    .flatMap((t) => t.split(' '))
    .filter(Boolean);
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function wordsMatch(targetNorm: string, spokenNorm: string): boolean {
  if (!targetNorm || !spokenNorm) return false;
  if (targetNorm === spokenNorm) return true;
  // Allow subtle speech-engine phonetic variations for longer words
  if (targetNorm.length >= 5 && spokenNorm.length >= 5) {
    return levenshtein(targetNorm, spokenNorm) <= 1;
  }
  return false;
}

export function evaluatePronunciation(
  targetSentence: string,
  spokenTranscript: string
): { score: number; tokens: WordComparisonToken[] } {
  const rawTargets = targetSentence.trim().split(/\s+/).filter(Boolean);
  const spokenWords = expandForTokens(spokenTranscript);

  if (rawTargets.length === 0) {
    return { score: 0, tokens: [] };
  }

  const normalizedTargets = rawTargets.map((raw) => {
    const lower = raw.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']/g, '');
    const expanded = CONTRACTION_MAP[lower] ?? normalizeWord(raw);
    return expanded.split(' ')[0] || lower;
  });

  // LCS matrix for robust order-preserving alignment
  const m = normalizedTargets.length;
  const n = spokenWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (wordsMatch(normalizedTargets[i], spokenWords[j])) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedIndices = new Map<number, string>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (wordsMatch(normalizedTargets[i], spokenWords[j])) {
      matchedIndices.set(i, spokenWords[j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const tokens: WordComparisonToken[] = rawTargets.map((raw, idx) => ({
    target: raw,
    normalizedTarget: normalizedTargets[idx],
    matched: matchedIndices.has(idx),
    spoken: matchedIndices.get(idx),
  }));

  const matchedCount = tokens.filter((t) => t.matched).length;
  const score = Math.round((matchedCount / tokens.length) * 100);

  return { score, tokens };
}

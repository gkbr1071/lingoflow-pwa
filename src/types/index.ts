export type TabId = 'word' | 'tense' | 'reading' | 'pronunciation';

export type AccentType = 'en-US' | 'en-GB';

export type ThemeMode = 'light' | 'dark';

export type PartOfSpeech =
  | 'fiil'
  | 'isim'
  | 'sıfat'
  | 'zarf'
  | 'edat'
  | 'bağlaç'
  | 'zamir'
  | 'ifade';

export type ContextCategory =
  | 'Günlük Konuşma'
  | 'İş/Teknik İngilizce'
  | 'Deyimsel Kullanım';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface ContextSentence {
  id: string;
  category: ContextCategory;
  en: string;
  tr: string;
  note?: string;
}

export interface VerbForms {
  v1: string; // base form (go)
  v2: string; // past simple (went)
  v3: string; // past participle (gone)
  ving: string; // present participle (going)
  v3s: string; // 3rd person singular (goes)
  irregular: boolean;
}

export interface WordEntry {
  word: string;
  ipa: string;
  pos: PartOfSpeech[];
  meaningsTr: string[];
  level: CEFRLevel;
  verbForms?: VerbForms;
  verbSample?: {
    objEn: string;
    objTr: string;
    trRoot: string; // e.g. "çalış" -> çalışır, çalışıyor, çalıştı
  };
  contexts: ContextSentence[];
  synonyms?: string[];
  source: 'local' | 'api-enriched';
  audioUrl?: string;
}

export type TenseKey =
  | 'simple_present'
  | 'present_continuous'
  | 'simple_past'
  | 'past_continuous'
  | 'present_perfect'
  | 'future'
  | 'modals';

export type SubjectKey = 'I' | 'You' | 'He' | 'She' | 'We' | 'They';

export type SentencePolarity = 'affirmative' | 'negative' | 'question';

export interface TenseCardItem {
  key: TenseKey;
  titleEn: string;
  titleTr: string;
  formula: string;
  usageTip: string;
  badge: string;
  accentColor: string;
  examples: {
    label?: string;
    en: string;
    tr: string;
    highlightToken: string;
  }[];
}

export type ReadingCategory = 'A2' | 'B1' | 'B2' | 'Teknik / Havacılık' | 'Özel Metin';

export interface ReadingSentence {
  id: string;
  en: string;
  tr: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  subtitle: string;
  category: ReadingCategory;
  estimatedMinutes: number;
  sentences: ReadingSentence[];
  isCustom?: boolean;
  createdAt?: number;
}

export interface ReadingProgress {
  passageId: string;
  currentIndex: number;
  completedIndices: number[];
  updatedAt: number;
}

export interface FavoriteItem {
  id: string;
  word: string;
  ipa?: string;
  meaningTr: string;
  exampleEn?: string;
  exampleTr?: string;
  addedAt: number;
}

export interface SpeakingPhrase {
  id: string;
  en: string;
  tr: string;
  category: 'Favorilerim' | 'Günlük Konuşma' | 'İş & Teknoloji' | 'Havacılık & Teknik' | 'Özel';
  ipaHint?: string;
  difficulty: 'Kolay' | 'Orta' | 'İleri';
}

export interface WordComparisonToken {
  target: string;
  normalizedTarget: string;
  matched: boolean;
  spoken?: string;
}

export interface PronunciationResult {
  id: string;
  phraseId: string;
  targetEn: string;
  transcript: string;
  score: number; // 0-100
  tokens: WordComparisonToken[];
  timestamp: number;
}

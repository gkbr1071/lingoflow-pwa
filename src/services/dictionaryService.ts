import {
  CORE_DICTIONARY,
  CORE_DICTIONARY_MAP,
  INFLECTION_INDEX,
} from '../data/coreDictionary';
import type { ContextSentence, PartOfSpeech, WordEntry } from '../types';
import { offlineDB } from './db';

const FREE_DICTIONARY_ENDPOINT = 'https://api.dictionaryapi.dev/api/v2/entries/en';

interface FreeDictApiEntry {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: {
    partOfSpeech?: string;
    definitions?: { definition?: string; example?: string }[];
    synonyms?: string[];
  }[];
}

const POS_EN_TO_TR: Record<string, PartOfSpeech> = {
  verb: 'fiil',
  noun: 'isim',
  adjective: 'sıfat',
  adverb: 'zarf',
  preposition: 'edat',
  conjunction: 'bağlaç',
  pronoun: 'zamir',
  interjection: 'ifade',
};

export function cleanWordToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z'-]+$/g, '')
    .trim();
}

export function resolveLocalWord(raw: string): WordEntry | null {
  const clean = cleanWordToken(raw);
  if (!clean) return null;

  const direct = CORE_DICTIONARY_MAP.get(clean);
  if (direct) return direct;

  const inflected = INFLECTION_INDEX.get(clean);
  if (inflected) {
    return CORE_DICTIONARY_MAP.get(inflected) ?? null;
  }

  // Fallback lightweight stemming for reading popovers
  const candidates: string[] = [];
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    candidates.push(stem, `${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (clean.endsWith('ied') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('ed') && clean.length > 4) {
    const stem = clean.slice(0, -2);
    candidates.push(stem, `${stem}e`);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (clean.endsWith('ies') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('es') && clean.length > 4) {
    candidates.push(clean.slice(0, -2));
  }
  if (clean.endsWith('s') && clean.length > 3) {
    candidates.push(clean.slice(0, -1));
  }
  if (clean.endsWith('ly') && clean.length > 4) {
    candidates.push(clean.slice(0, -2));
  }

  for (const cand of candidates) {
    const hit = CORE_DICTIONARY_MAP.get(cand);
    if (hit) return hit;
  }

  return null;
}

export function searchLocalSuggestions(query: string, limit = 8): WordEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const prefixMatches: WordEntry[] = [];
  const containsMatches: WordEntry[] = [];
  const turkishMatches: WordEntry[] = [];

  for (const entry of CORE_DICTIONARY) {
    if (entry.word === q) {
      prefixMatches.unshift(entry);
    } else if (entry.word.startsWith(q)) {
      prefixMatches.push(entry);
    } else if (entry.word.includes(q)) {
      containsMatches.push(entry);
    } else if (entry.meaningsTr.some((m) => m.toLowerCase().includes(q))) {
      turkishMatches.push(entry);
    }
  }

  return [...prefixMatches, ...containsMatches, ...turkishMatches].slice(0, limit);
}

export function getWordOfTheHour(): WordEntry {
  const now = new Date();
  const hourBucket =
    now.getFullYear() * 10000 +
    (now.getMonth() + 1) * 100 +
    now.getDate() * 24 +
    now.getHours();
  // Prefer richer featured entries or verbs
  const idx = Math.abs(hourBucket) % CORE_DICTIONARY.length;
  return CORE_DICTIONARY[idx];
}

export function getRandomWord(excludeWord?: string): WordEntry {
  if (CORE_DICTIONARY.length <= 1) return CORE_DICTIONARY[0];
  let pick = CORE_DICTIONARY[Math.floor(Math.random() * CORE_DICTIONARY.length)];
  if (excludeWord && pick.word === excludeWord) {
    pick = CORE_DICTIONARY[(CORE_DICTIONARY.indexOf(pick) + 7) % CORE_DICTIONARY.length];
  }
  return pick;
}

async function fetchFromFreeDictionaryApi(word: string): Promise<FreeDictApiEntry | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`${FREE_DICTIONARY_ENDPOINT}/${encodeURIComponent(word)}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as FreeDictApiEntry[];
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function lookupWordWithEnrichment(rawWord: string): Promise<WordEntry | null> {
  const clean = cleanWordToken(rawWord);
  if (!clean) return null;

  // 1. Check IndexedDB cached enriched entry first
  const cached = await offlineDB.getCachedApiWord(clean);
  if (cached) return cached;

  // 2. Check core local 530+ dictionary (instant offline!)
  const local = resolveLocalWord(clean);

  // 3. Try Free Dictionary API when online to enrich synonyms/IPA/audio or resolve out-of-core words
  const apiData = await fetchFromFreeDictionaryApi(local ? local.word : clean);

  if (local) {
    if (!apiData) return local;

    const apiPhonetic =
      apiData.phonetic || apiData.phonetics?.find((p) => p.text)?.text || local.ipa;
    const apiAudio = apiData.phonetics?.find((p) => p.audio && p.audio.length > 0)?.audio;
    const apiSynonyms = Array.from(
      new Set(
        (apiData.meanings ?? []).flatMap((m) => m.synonyms ?? []).filter(Boolean)
      )
    ).slice(0, 6);

    const enriched: WordEntry = {
      ...local,
      ipa: apiPhonetic || local.ipa,
      audioUrl: apiAudio || local.audioUrl,
      synonyms: apiSynonyms.length ? apiSynonyms : local.synonyms,
      source: 'api-enriched',
    };

    await offlineDB.cacheApiWord(enriched);
    return enriched;
  }

  // Word wasn't in local dataset, build a clean entry from Free Dictionary API if online
  if (!apiData) return null;

  const posList: PartOfSpeech[] = Array.from(
    new Set(
      (apiData.meanings ?? [])
        .map((m) => (m.partOfSpeech ? POS_EN_TO_TR[m.partOfSpeech.toLowerCase()] : undefined))
        .filter((p): p is PartOfSpeech => Boolean(p))
    )
  );

  const definitionsEn = (apiData.meanings ?? [])
    .flatMap((m) => m.definitions ?? [])
    .map((d) => d.definition)
    .filter((d): d is string => Boolean(d))
    .slice(0, 3);

  const apiExamples = (apiData.meanings ?? [])
    .flatMap((m) => m.definitions ?? [])
    .map((d) => d.example)
    .filter((e): e is string => Boolean(e))
    .slice(0, 3);

  const contexts: ContextSentence[] = apiExamples.length
    ? apiExamples.map((ex, idx) => ({
        id: `${clean}-api-${idx}`,
        category:
          idx === 0
            ? 'Günlük Konuşma'
            : idx === 1
              ? 'İş/Teknik İngilizce'
              : 'Deyimsel Kullanım',
        en: ex,
        tr: 'Çevrimiçi sözlükten alınan bağlam örneği (İngilizce tanım yukarıdadır).',
      }))
    : [
        {
          id: `${clean}-api-0`,
          category: 'Günlük Konuşma',
          en: `Try using "${apiData.word}" in a short sentence today.`,
          tr: `Bugün "${apiData.word}" kelimesini kısa bir cümlede kullanmayı dene.`,
        },
      ];

  const synonyms = Array.from(
    new Set((apiData.meanings ?? []).flatMap((m) => m.synonyms ?? []).filter(Boolean))
  ).slice(0, 6);

  const built: WordEntry = {
    word: apiData.word.toLowerCase(),
    ipa: apiData.phonetic || apiData.phonetics?.find((p) => p.text)?.text || `/${clean}/`,
    pos: posList.length ? posList : ['isim'],
    meaningsTr: definitionsEn.length
      ? definitionsEn.map((d) => `(EN) ${d}`)
      : ['Çevrimiçi sözlükte bulundu'],
    level: 'B2',
    contexts,
    synonyms,
    audioUrl: apiData.phonetics?.find((p) => p.audio)?.audio,
    source: 'api-enriched',
  };

  await offlineDB.cacheApiWord(built);
  return built;
}

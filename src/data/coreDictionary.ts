import type { ContextSentence, WordEntry } from '../types';
import { VERB_SEEDS, buildVerbForms, type CompactVerbSeed } from './verbsDataset';
import { WORD_SEEDS, type CompactWordSeed } from './wordsDataset';

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateVerbContexts(seed: CompactVerbSeed): ContextSentence[] {
  const forms = buildVerbForms(seed);
  if (seed.contexts && seed.contexts.length >= 3) {
    return seed.contexts.map((c, idx) => ({
      ...c,
      id: `${seed.w}-ctx-${idx}`,
    }));
  }

  const primaryTr = seed.tr[0];
  return [
    {
      id: `${seed.w}-ctx-0`,
      category: 'Günlük Konuşma',
      en: `I try to ${seed.w} ${seed.objEn} every day.`,
      tr: `Her gün ${seed.objTr} ${primaryTr} için çabalıyorum.`,
    },
    {
      id: `${seed.w}-ctx-1`,
      category: 'İş/Teknik İngilizce',
      en: `The team ${forms.v2} ${seed.objEn} before the final review.`,
      tr: `Ekip son değerlendirmeden önce ${seed.objTr} (${primaryTr} eylemini) gerçekleştirdi.`,
    },
    {
      id: `${seed.w}-ctx-2`,
      category: 'Deyimsel Kullanım',
      en: `Once you get used to ${forms.ving} ${seed.objEn}, everything feels natural.`,
      tr: `${capitalize(seed.objTr)} konusunda pratik kazandığında her şey doğal hissettirir.`,
      note: `get used to + V-ing (${forms.ving}): alışmak`,
    },
  ];
}

function generateWordContexts(seed: CompactWordSeed): ContextSentence[] {
  if (seed.contexts && seed.contexts.length >= 3) {
    return seed.contexts.map((c, idx) => ({
      ...c,
      id: `${seed.w}-ctx-${idx}`,
    }));
  }

  const primaryTr = seed.tr[0];
  const isAdj = seed.pos.includes('sıfat');
  const isAdv = seed.pos.includes('zarf');
  const isPrep = seed.pos.includes('edat') || seed.pos.includes('bağlaç');

  if (isAdj) {
    return [
      {
        id: `${seed.w}-ctx-0`,
        category: 'Günlük Konuşma',
        en: `That is a very ${seed.w} choice for everyday use.`,
        tr: `Bu, günlük kullanım için oldukça ${primaryTr} bir tercih.`,
      },
      {
        id: `${seed.w}-ctx-1`,
        category: 'İş/Teknik İngilizce',
        en: `Our system needs a ${seed.w} design to scale reliably.`,
        tr: `Sistemimizin güvenilir ölçeklenmesi için ${primaryTr} bir tasarıma ihtiyacı var.`,
      },
      {
        id: `${seed.w}-ctx-2`,
        category: 'Deyimsel Kullanım',
        en: `It is important to stay ${seed.w} when things get busy.`,
        tr: `İşler yoğunlaştığında ${primaryTr} kalmak önemlidir.`,
        note: `stay + ${seed.w}: ${primaryTr} kalmak`,
      },
    ];
  }

  if (isAdv) {
    return [
      {
        id: `${seed.w}-ctx-0`,
        category: 'Günlük Konuşma',
        en: `She ${seed.w} reviews her notes before going to sleep.`,
        tr: `Uyumadan önce notlarını (${primaryTr}) gözden geçirir.`,
      },
      {
        id: `${seed.w}-ctx-1`,
        category: 'İş/Teknik İngilizce',
        en: `The application handles cached data ${seed.w} even offline.`,
        tr: `Uygulama çevrimdışı olsa bile önbellekteki verileri ${primaryTr} işler.`,
      },
      {
        id: `${seed.w}-ctx-2`,
        category: 'Deyimsel Kullanım',
        en: `Practice speaking ${seed.w}, and your accent will sound effortless.`,
        tr: `Konuşma pratiğini ${primaryTr} yap; aksanın zahmetsiz duyulacaktır.`,
      },
    ];
  }

  if (isPrep) {
    return [
      {
        id: `${seed.w}-ctx-0`,
        category: 'Günlük Konuşma',
        en: `We used "${seed.w}" naturally while explaining our weekend plans.`,
        tr: `Hafta sonu planlarımızı anlatırken "${seed.w}" (${primaryTr}) yapısını doğalca kullandık.`,
      },
      {
        id: `${seed.w}-ctx-1`,
        category: 'İş/Teknik İngilizce',
        en: `Clear technical writing relies on accurate connectors like "${seed.w}".`,
        tr: `Net teknik yazım, "${seed.w}" (${primaryTr}) gibi doğru bağlaçlara dayanır.`,
      },
      {
        id: `${seed.w}-ctx-2`,
        category: 'Deyimsel Kullanım',
        en: `Pay attention to how "${seed.w}" links two clauses smoothly.`,
        tr: `"${seed.w}" (${primaryTr}) yapısının iki cümleciği nasıl akıcı bağladığına dikkat et.`,
      },
    ];
  }

  // Default Noun
  return [
    {
      id: `${seed.w}-ctx-0`,
      category: 'Günlük Konuşma',
      en: `We talked about the ${seed.w} during our morning coffee.`,
      tr: `Sabah kahvemiz sırasında ${primaryTr} hakkında konuştuk.`,
    },
    {
      id: `${seed.w}-ctx-1`,
      category: 'İş/Teknik İngilizce',
      en: `The report highlights every key ${seed.w} in the operation.`,
      tr: `Rapor, operasyondaki her temel "${primaryTr}" unsurunu vurguluyor.`,
    },
    {
      id: `${seed.w}-ctx-2`,
      category: 'Deyimsel Kullanım',
      en: `Keep the main ${seed.w} in mind before taking the next step.`,
      tr: `Bir sonraki adımı atmadan önce ana "${primaryTr}" noktasını aklında tut.`,
      note: `keep ... in mind: aklında tutmak`,
    },
  ];
}

// Build deduplicated unified core dictionary (520+ rich entries)
function assembleDictionary(): WordEntry[] {
  const map = new Map<string, WordEntry>();

  for (const seed of VERB_SEEDS) {
    const key = seed.w.toLowerCase();
    if (map.has(key)) continue;
    const verbForms = buildVerbForms(seed);
    map.set(key, {
      word: key,
      ipa: seed.ipa,
      pos: ['fiil'],
      meaningsTr: seed.tr,
      level: seed.lvl,
      verbForms,
      verbSample: {
        objEn: seed.objEn,
        objTr: seed.objTr,
        trRoot: seed.trRoot,
      },
      contexts: generateVerbContexts(seed),
      source: 'local',
    });
  }

  for (const seed of WORD_SEEDS) {
    const key = seed.w.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      // Merge extra POS and meanings if word is both verb and noun/adjective
      const mergedPos = Array.from(new Set([...existing.pos, ...seed.pos]));
      const mergedTr = Array.from(new Set([...existing.meaningsTr, ...seed.tr]));
      existing.pos = mergedPos;
      existing.meaningsTr = mergedTr;
      continue;
    }

    map.set(key, {
      word: key,
      ipa: seed.ipa,
      pos: seed.pos,
      meaningsTr: seed.tr,
      level: seed.lvl,
      contexts: generateWordContexts(seed),
      source: 'local',
    });
  }

  return Array.from(map.values()).sort((a, b) => a.word.localeCompare(b.word));
}

export const CORE_DICTIONARY: WordEntry[] = assembleDictionary();

export const CORE_DICTIONARY_MAP: Map<string, WordEntry> = new Map(
  CORE_DICTIONARY.map((entry) => [entry.word, entry])
);

// Reverse index mapping inflected forms (went -> go, taken -> take, running -> run, engines -> engine)
export const INFLECTION_INDEX: Map<string, string> = (() => {
  const idx = new Map<string, string>();
  for (const entry of CORE_DICTIONARY) {
    idx.set(entry.word, entry.word);
    if (entry.verbForms) {
      const { v1, v2, v3, ving, v3s } = entry.verbForms;
      for (const form of [v2, v3, ving, v3s]) {
        for (const variant of form.split('/')) {
          const clean = variant.trim().toLowerCase();
          if (clean && !idx.has(clean)) {
            idx.set(clean, v1);
          }
        }
      }
    }
    // Simple plural / -ed / -ing mapping
    if (!idx.has(`${entry.word}s`)) idx.set(`${entry.word}s`, entry.word);
    if (!idx.has(`${entry.word}es`)) idx.set(`${entry.word}es`, entry.word);
    if (entry.word.endsWith('y') && !idx.has(`${entry.word.slice(0, -1)}ies`)) {
      idx.set(`${entry.word.slice(0, -1)}ies`, entry.word);
    }
  }
  // Common irregular/auxiliary tokens for instant reading popovers
  const extras: Record<string, string> = {
    am: 'be',
    are: 'be',
    is: 'be',
    was: 'be',
    were: 'be',
    been: 'be',
    being: 'be',
    has: 'have',
    had: 'have',
    does: 'do',
    did: 'do',
    done: 'do',
    better: 'good',
    best: 'good',
    worse: 'bad',
    worst: 'bad',
    faster: 'fast',
    slower: 'slow',
    higher: 'high',
    lower: 'low',
    clearer: 'clear',
    easier: 'easy',
    larger: 'large',
    smaller: 'small',
  };
  for (const [k, v] of Object.entries(extras)) {
    if (!idx.has(k) && CORE_DICTIONARY_MAP.has(v)) {
      idx.set(k, v);
    }
  }
  return idx;
})();

export const CORE_VERBS: WordEntry[] = CORE_DICTIONARY.filter((e) => Boolean(e.verbForms));

import { CORE_DICTIONARY_MAP } from '../data/coreDictionary';
import { buildVerbForms } from '../data/verbsDataset';
import type {
  SentencePolarity,
  SubjectKey,
  TenseCardItem,
  VerbForms,
  WordEntry,
} from '../types';

export interface ConjugatedVerbInfo {
  word: string;
  ipa: string;
  meaningsTr: string[];
  forms: VerbForms;
  objEn: string;
  objTr: string;
  trInfinitive: string;
}

const SUBJECT_META: Record<
  SubjectKey,
  {
    en: string;
    tr: string;
    isThirdSing: boolean;
    bePresent: string;
    bePast: string;
    doPresent: string;
    havePresent: string;
    trSuffixPres: string;
    trSuffixCont: string;
    trSuffixPast: string;
    trSuffixFut: string;
    trSuffixPerf: string;
  }
> = {
  I: {
    en: 'I',
    tr: 'Ben',
    isThirdSing: false,
    bePresent: 'am',
    bePast: 'was',
    doPresent: 'do',
    havePresent: 'have',
    trSuffixPres: 'yaparım',
    trSuffixCont: 'yapıyorum',
    trSuffixPast: 'yaptım',
    trSuffixFut: 'yapacağım',
    trSuffixPerf: 'yapmış durumdayım',
  },
  You: {
    en: 'You',
    tr: 'Sen',
    isThirdSing: false,
    bePresent: 'are',
    bePast: 'were',
    doPresent: 'do',
    havePresent: 'have',
    trSuffixPres: 'yaparsın',
    trSuffixCont: 'yapıyorsun',
    trSuffixPast: 'yaptın',
    trSuffixFut: 'yapacaksın',
    trSuffixPerf: 'yapmış durumdasın',
  },
  He: {
    en: 'He',
    tr: 'O',
    isThirdSing: true,
    bePresent: 'is',
    bePast: 'was',
    doPresent: 'does',
    havePresent: 'has',
    trSuffixPres: 'yapar',
    trSuffixCont: 'yapıyor',
    trSuffixPast: 'yaptı',
    trSuffixFut: 'yapacak',
    trSuffixPerf: 'yapmış durumda',
  },
  She: {
    en: 'She',
    tr: 'O',
    isThirdSing: true,
    bePresent: 'is',
    bePast: 'was',
    doPresent: 'does',
    havePresent: 'has',
    trSuffixPres: 'yapar',
    trSuffixCont: 'yapıyor',
    trSuffixPast: 'yaptı',
    trSuffixFut: 'yapacak',
    trSuffixPerf: 'yapmış durumda',
  },
  We: {
    en: 'We',
    tr: 'Biz',
    isThirdSing: false,
    bePresent: 'are',
    bePast: 'were',
    doPresent: 'do',
    havePresent: 'have',
    trSuffixPres: 'yaparız',
    trSuffixCont: 'yapıyoruz',
    trSuffixPast: 'yaptık',
    trSuffixFut: 'yapacağız',
    trSuffixPerf: 'yapmış durumdayız',
  },
  They: {
    en: 'They',
    tr: 'Onlar',
    isThirdSing: false,
    bePresent: 'are',
    bePast: 'were',
    doPresent: 'do',
    havePresent: 'have',
    trSuffixPres: 'yaparlar',
    trSuffixCont: 'yapıyorlar',
    trSuffixPast: 'yaptılar',
    trSuffixFut: 'yapacaklar',
    trSuffixPerf: 'yapmış durumdalar',
  },
};

export function resolveVerbInfo(rawWord: string): ConjugatedVerbInfo {
  const clean = rawWord.trim().toLowerCase().replace(/[^a-z-]/g, '') || 'go';
  const entry: WordEntry | undefined = CORE_DICTIONARY_MAP.get(clean);

  if (entry?.verbForms) {
    return {
      word: entry.word,
      ipa: entry.ipa,
      meaningsTr: entry.meaningsTr,
      forms: entry.verbForms,
      objEn: entry.verbSample?.objEn ?? 'effectively every day',
      objTr: entry.verbSample?.objTr ?? 'her gün etkili biçimde',
      trInfinitive: entry.meaningsTr[0] ?? clean,
    };
  }

  // Synthesize regular verb forms on the fly for any custom verb typed by the user
  const forms = buildVerbForms({
    w: clean,
    ipa: `/${clean}/`,
    tr: entry ? entry.meaningsTr : [`${clean} (fiil)`],
    lvl: 'B1',
    objEn: 'the task carefully',
    objTr: 'görevi dikkatlice',
    trRoot: clean,
  });

  return {
    word: clean,
    ipa: entry?.ipa ?? `/${clean}/`,
    meaningsTr: entry?.meaningsTr ?? [`${clean} (eylem)`],
    forms,
    objEn: 'the task carefully',
    objTr: 'görevi dikkatlice',
    trInfinitive: entry?.meaningsTr[0] ?? clean,
  };
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildTurkishLabel(
  subjTr: string,
  objTr: string,
  verbTr: string,
  tenseDesc: string,
  polarity: SentencePolarity
): string {
  if (polarity === 'negative') {
    return `${subjTr} ${objTr} — "${verbTr}" (${tenseDesc} · Olumsuz).`;
  }
  if (polarity === 'question') {
    return `${subjTr} ${objTr} — "${verbTr}" (${tenseDesc} · Soru)?`;
  }
  return `${subjTr} ${objTr} — "${verbTr}" (${tenseDesc}).`;
}

export function generateTenseMatrix(
  rawWord: string,
  subject: SubjectKey = 'I',
  polarity: SentencePolarity = 'affirmative'
): { verb: ConjugatedVerbInfo; cards: TenseCardItem[] } {
  const verb = resolveVerbInfo(rawWord);
  const sub = SUBJECT_META[subject];
  const { v1, v2, v3, ving, v3s } = verb.forms;
  const obj = verb.objEn;
  const isBe = v1 === 'be';
  const subjLower = subject === 'I' ? 'I' : sub.en.toLowerCase();

  // Handle "was/were" cleanly for `be`
  const pastToken = isBe ? sub.bePast : v2;
  const presentToken = isBe ? sub.bePresent : sub.isThirdSing ? v3s : v1;

  // 1. Simple Present
  let spEn = '';
  let spFormula = '';
  let spHighlight = presentToken;
  if (isBe) {
    if (polarity === 'affirmative') {
      spEn = `${sub.en} ${sub.bePresent} ${obj} every day.`;
      spFormula = 'Subject + am / is / are';
    } else if (polarity === 'negative') {
      spEn = `${sub.en} ${sub.bePresent} not ${obj} every day.`;
      spFormula = 'Subject + am / is / are + not';
      spHighlight = `${sub.bePresent} not`;
    } else {
      spEn = `${cap(sub.bePresent)} ${subjLower} ${obj} every day?`;
      spFormula = 'Am / Is / Are + Subject + ...?';
      spHighlight = cap(sub.bePresent);
    }
  } else if (polarity === 'affirmative') {
    spEn = `${sub.en} ${presentToken} ${obj} regularly.`;
    spFormula = sub.isThirdSing ? 'Subject + V1 (-s / -es)' : 'Subject + V1 (Base)';
  } else if (polarity === 'negative') {
    const aux = sub.doPresent === 'does' ? "doesn't" : "don't";
    spEn = `${sub.en} ${aux} ${v1} ${obj} regularly.`;
    spFormula = `Subject + ${sub.doPresent} not + V1`;
    spHighlight = `${aux} ${v1}`;
  } else {
    spEn = `${cap(sub.doPresent)} ${subjLower} ${v1} ${obj} regularly?`;
    spFormula = `${cap(sub.doPresent)} + Subject + V1?`;
    spHighlight = `${cap(sub.doPresent)} ... ${v1}`;
  }

  // 2. Present Continuous
  let pcEn = '';
  let pcFormula = '';
  let pcHighlight = `${sub.bePresent} ${ving}`;
  if (polarity === 'affirmative') {
    pcEn = `${sub.en} ${sub.bePresent} ${ving} ${obj} right now.`;
    pcFormula = 'Subject + am / is / are + V-ing';
  } else if (polarity === 'negative') {
    pcEn = `${sub.en} ${sub.bePresent} not ${ving} ${obj} right now.`;
    pcFormula = 'Subject + am / is / are + not + V-ing';
    pcHighlight = `${sub.bePresent} not ${ving}`;
  } else {
    pcEn = `${cap(sub.bePresent)} ${subjLower} ${ving} ${obj} right now?`;
    pcFormula = 'Am / Is / Are + Subject + V-ing?';
    pcHighlight = `${cap(sub.bePresent)} ... ${ving}`;
  }

  // 3. Simple Past (V2/V3 vurgulu)
  let pastEn = '';
  let pastFormula = '';
  let pastHighlight = pastToken;
  if (isBe) {
    if (polarity === 'affirmative') {
      pastEn = `${sub.en} ${sub.bePast} ${obj} yesterday.`;
      pastFormula = 'Subject + was / were (V2)';
    } else if (polarity === 'negative') {
      pastEn = `${sub.en} ${sub.bePast} not ${obj} yesterday.`;
      pastFormula = 'Subject + was / were + not';
      pastHighlight = `${sub.bePast} not`;
    } else {
      pastEn = `${cap(sub.bePast)} ${subjLower} ${obj} yesterday?`;
      pastFormula = 'Was / Were + Subject + ...?';
      pastHighlight = cap(sub.bePast);
    }
  } else if (polarity === 'affirmative') {
    pastEn = `${sub.en} ${pastToken} ${obj} yesterday.`;
    pastFormula = verb.forms.irregular
      ? `Subject + V2 (Düzensiz: ${v2})`
      : `Subject + V2 (Düzenli -ed: ${v2})`;
  } else if (polarity === 'negative') {
    pastEn = `${sub.en} didn't ${v1} ${obj} yesterday.`;
    pastFormula = 'Subject + did not (didn’t) + V1';
    pastHighlight = `didn't ${v1}`;
  } else {
    pastEn = `Did ${subjLower} ${v1} ${obj} yesterday?`;
    pastFormula = 'Did + Subject + V1?';
    pastHighlight = `Did ... ${v1}`;
  }

  // 4. Past Continuous
  let pastContEn = '';
  let pastContFormula = '';
  let pastContHighlight = `${sub.bePast} ${ving}`;
  if (polarity === 'affirmative') {
    pastContEn = `${sub.en} ${sub.bePast} ${ving} ${obj} when the phone rang.`;
    pastContFormula = 'Subject + was / were + V-ing';
  } else if (polarity === 'negative') {
    pastContEn = `${sub.en} ${sub.bePast} not ${ving} ${obj} at that moment.`;
    pastContFormula = 'Subject + was / were + not + V-ing';
    pastContHighlight = `${sub.bePast} not ${ving}`;
  } else {
    pastContEn = `${cap(sub.bePast)} ${subjLower} ${ving} ${obj} at that time?`;
    pastContFormula = 'Was / Were + Subject + V-ing?';
    pastContHighlight = `${cap(sub.bePast)} ... ${ving}`;
  }

  // 5. Present Perfect
  let ppEn = '';
  let ppFormula = '';
  let ppHighlight = `${sub.havePresent} ${v3}`;
  if (polarity === 'affirmative') {
    ppEn = `${sub.en} ${sub.havePresent} already ${v3} ${obj}.`;
    ppFormula = `Subject + have / has + V3 (${v3})`;
    ppHighlight = `${sub.havePresent} already ${v3}`;
  } else if (polarity === 'negative') {
    const aux = sub.havePresent === 'has' ? "hasn't" : "haven't";
    ppEn = `${sub.en} ${aux} ${v3} ${obj} yet.`;
    ppFormula = `Subject + have / has + not + V3 (${v3})`;
    ppHighlight = `${aux} ${v3}`;
  } else {
    ppEn = `${cap(sub.havePresent)} ${subjLower} ever ${v3} ${obj}?`;
    ppFormula = `Have / Has + Subject + V3 (${v3})?`;
    ppHighlight = `${cap(sub.havePresent)} ... ${v3}`;
  }

  // 6. Future (Will & Going to)
  const willEn =
    polarity === 'affirmative'
      ? `${sub.en} will ${v1} ${obj} tomorrow.`
      : polarity === 'negative'
        ? `${sub.en} won't ${v1} ${obj} tomorrow.`
        : `Will ${subjLower} ${v1} ${obj} tomorrow?`;

  const goingToEn =
    polarity === 'affirmative'
      ? `${sub.en} ${sub.bePresent} going to ${v1} ${obj} next week.`
      : polarity === 'negative'
        ? `${sub.en} ${sub.bePresent} not going to ${v1} ${obj} next week.`
        : `${cap(sub.bePresent)} ${subjLower} going to ${v1} ${obj} next week?`;

  // 7. Modals (Can, Must, Should)
  const buildModal = (modal: 'can' | 'must' | 'should', neg: string) => {
    if (polarity === 'affirmative') return `${sub.en} ${modal} ${v1} ${obj}.`;
    if (polarity === 'negative') return `${sub.en} ${neg} ${v1} ${obj}.`;
    return `${cap(modal)} ${subjLower} ${v1} ${obj}?`;
  };

  const cards: TenseCardItem[] = [
    {
      key: 'simple_present',
      titleEn: 'Simple Present',
      titleTr: 'Geniş Zaman',
      formula: spFormula,
      usageTip: 'Rutinler, genel doğrular, düzenli alışkanlıklar ve programlar.',
      badge: 'V1 / V-s',
      accentColor: 'indigo',
      examples: [
        {
          en: spEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'düzenli / her zaman', polarity),
          highlightToken: spHighlight,
        },
      ],
    },
    {
      key: 'present_continuous',
      titleEn: 'Present Continuous',
      titleTr: 'Şimdiki Zaman',
      formula: pcFormula,
      usageTip: 'Tam şu anda gerçekleşen eylemler ve geçici süreçler.',
      badge: 'am/is/are + V-ing',
      accentColor: 'sky',
      examples: [
        {
          en: pcEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'şu anda yapıyor', polarity),
          highlightToken: pcHighlight,
        },
      ],
    },
    {
      key: 'simple_past',
      titleEn: 'Simple Past',
      titleTr: 'Geçmiş Zaman (V2 Vurgulu)',
      formula: pastFormula,
      usageTip: `Geçmişte belirli bir zamanda tamamlanmış olaylar. (V2: ${v2} · V3: ${v3})`,
      badge: `V2: ${v2}`,
      accentColor: 'amber',
      examples: [
        {
          en: pastEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'dün / geçmişte tamamlandı', polarity),
          highlightToken: pastHighlight,
        },
      ],
    },
    {
      key: 'past_continuous',
      titleEn: 'Past Continuous',
      titleTr: 'Şimdiki Zamanın Hikayesi',
      formula: pastContFormula,
      usageTip: 'Geçmişte belirli bir anda devam etmekte olan eylemler.',
      badge: 'was/were + V-ing',
      accentColor: 'violet',
      examples: [
        {
          en: pastContEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'o sırada yapıyordu', polarity),
          highlightToken: pastContHighlight,
        },
      ],
    },
    {
      key: 'present_perfect',
      titleEn: 'Present Perfect',
      titleTr: 'Yakın Geçmiş / Etkisi Süren',
      formula: ppFormula,
      usageTip: `Geçmişte başlayıp etkisi şimdiye ulaşan olaylar veya yaşam deneyimleri. (V3: ${v3})`,
      badge: `have/has + ${v3}`,
      accentColor: 'emerald',
      examples: [
        {
          en: ppEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'etkisi süren / deneyim', polarity),
          highlightToken: ppHighlight,
        },
      ],
    },
    {
      key: 'future',
      titleEn: 'Future (Will & Going to)',
      titleTr: 'Gelecek Zaman',
      formula: 'Subject + will + V1   |   Subject + am/is/are + going to + V1',
      usageTip: 'Anlık kararlar ve öngörüler için "will", önceden planlanmış niyetler için "going to".',
      badge: 'will / going to',
      accentColor: 'cyan',
      examples: [
        {
          label: 'Will (Anlık karar / Öngörü)',
          en: willEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'yarın · will', polarity),
          highlightToken: polarity === 'negative' ? `won't ${v1}` : `will ${v1}`,
        },
        {
          label: 'Going to (Planlı niyet)',
          en: goingToEn,
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'gelecek hafta · planlı', polarity),
          highlightToken: `going to ${v1}`,
        },
      ],
    },
    {
      key: 'modals',
      titleEn: 'Modals (Can, Must, Should)',
      titleTr: 'Kip Fiilleri (Yetenek, Zorunluluk, Tavsiye)',
      formula: 'Subject + can / must / should + V1 (Yalın Fiil)',
      usageTip: 'Modals ardından fiil her zaman yalın halde (V1) gelir, -s/-ed almaz.',
      badge: 'can · must · should',
      accentColor: 'rose',
      examples: [
        {
          label: 'Can (Yetenek / Olasılık)',
          en: buildModal('can', "can't"),
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'yapabilir / yetenek', polarity),
          highlightToken: polarity === 'negative' ? `can't ${v1}` : `can ${v1}`,
        },
        {
          label: 'Must (Güçlü Zorunluluk)',
          en: buildModal('must', "mustn't"),
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'yapmalı / zorunlu', polarity),
          highlightToken: polarity === 'negative' ? `mustn't ${v1}` : `must ${v1}`,
        },
        {
          label: 'Should (Tavsiye / Öneri)',
          en: buildModal('should', "shouldn't"),
          tr: buildTurkishLabel(sub.tr, verb.objTr, verb.trInfinitive, 'yapması iyi olur / tavsiye', polarity),
          highlightToken: polarity === 'negative' ? `shouldn't ${v1}` : `should ${v1}`,
        },
      ],
    },
  ];

  return { verb, cards };
}

export type ToneType =
  | 'Authoritative'
  | 'Professional'
  | 'Enthusiastic'
  | 'Visionary'
  | 'Provocative'
  | 'Conversational';

export interface ToneAnalysis {
  tone: ToneType;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  dotColor: string;
  description: string;
}

const TONE_DICTIONARIES: Record<
  ToneType,
  {
    keywords: string[];
    patterns?: RegExp[];
    badgeColor: string;
    badgeBg: string;
    badgeBorder: string;
    dotColor: string;
    description: string;
  }
> = {
  Authoritative: {
    keywords: [
      'paradigm', 'architecture', 'framework', 'principle', 'core', 'system',
      'command', 'structure', 'eliminate', 'execute', 'definitive', 'mastery',
      'imperative', 'governance', 'foundational', 'directive', 'protocol', 'rigorous'
    ],
    badgeColor: 'text-sky-300',
    badgeBg: 'bg-sky-950/60',
    badgeBorder: 'border-sky-800/80',
    dotColor: 'bg-sky-400',
    description: 'Decisive, structured, and commanding thought leadership.',
  },
  Professional: {
    keywords: [
      'strategic', 'efficiency', 'performance', 'streamline', 'deliverable',
      'workflow', 'objective', 'optimize', 'scalability', 'metrics', 'roi',
      'methodology', 'implementation', 'organizational', 'tier', 'standard'
    ],
    badgeColor: 'text-indigo-300',
    badgeBg: 'bg-indigo-950/60',
    badgeBorder: 'border-indigo-800/80',
    dotColor: 'bg-indigo-400',
    description: 'Refined, pragmatic, and business-ready framing.',
  },
  Enthusiastic: {
    keywords: [
      'unlock', 'unleash', 'transformative', 'breakthrough', 'revolutionary',
      'incredible', 'electrifying', 'exciting', 'ignite', 'supercharge',
      'game-changer', 'exponential', 'phenomenal', 'surge', 'thrilling'
    ],
    patterns: [/!{1,3}/g],
    badgeColor: 'text-amber-300',
    badgeBg: 'bg-amber-950/60',
    badgeBorder: 'border-amber-800/80',
    dotColor: 'bg-amber-400',
    description: 'High-energy, activating, and compelling momentum.',
  },
  Visionary: {
    keywords: [
      'future', 'fluid', 'harmonic', 'chronos', 'kairos', 'temporal',
      'horizon', 'evolution', 'consciousness', 'alchemy', 'infinite',
      'manifesto', 'cosmos', 'living stream', 'frequency', 'resonance'
    ],
    badgeColor: 'text-purple-300',
    badgeBg: 'bg-purple-950/60',
    badgeBorder: 'border-purple-800/80',
    dotColor: 'bg-purple-400',
    description: 'Forward-looking, philosophical, and paradigm-shifting.',
  },
  Provocative: {
    keywords: [
      'relic', 'trap', 'myth', 'broken', 'stop', 'lie', 'cage', 'obsolete',
      'wake up', 'illusion', 'deception', 'crisis', 'confront', 'rebellion',
      'ditch', 'reclaim'
    ],
    badgeColor: 'text-rose-300',
    badgeBg: 'bg-rose-950/60',
    badgeBorder: 'border-rose-800/80',
    dotColor: 'bg-rose-400',
    description: 'Challenging assumptions with high friction and urgency.',
  },
  Conversational: {
    keywords: [
      'imagine', 'you\'ve', 'here\'s', 'let\'s', 'wondering', 'ready',
      'honestly', 'dive in', 'listen', 'look', 'we\'re', 'check out'
    ],
    patterns: [/\?/g],
    badgeColor: 'text-emerald-300',
    badgeBg: 'bg-emerald-950/60',
    badgeBorder: 'border-emerald-800/80',
    dotColor: 'bg-emerald-400',
    description: 'Approachable, direct, and conversational cadence.',
  },
};

export function detectEmotionalTone(text: string): ToneAnalysis | null {
  if (!text || text.trim().length < 30) {
    return null;
  }

  const normalized = text.toLowerCase();
  const words = normalized.split(/\s+/);
  const totalWords = Math.max(words.length, 1);

  const scores: Record<ToneType, number> = {
    Authoritative: 0,
    Professional: 0,
    Enthusiastic: 0,
    Visionary: 0,
    Provocative: 0,
    Conversational: 0,
  };

  (Object.keys(TONE_DICTIONARIES) as ToneType[]).forEach((tone) => {
    const config = TONE_DICTIONARIES[tone];
    let matches = 0;

    for (const kw of config.keywords) {
      if (kw.includes(' ')) {
        // Multi-word phrase check
        if (normalized.includes(kw)) {
          matches += 3;
        }
      } else {
        // Single word check
        const regex = new RegExp(`\\b${kw}\\b`, 'g');
        const m = normalized.match(regex);
        if (m) {
          matches += m.length;
        }
      }
    }

    if (config.patterns) {
      for (const pat of config.patterns) {
        const m = text.match(pat);
        if (m) {
          matches += Math.min(m.length, 6);
        }
      }
    }

    // Weight by density
    scores[tone] = matches / totalWords;
  });

  // Find maximum scoring tone
  let bestTone: ToneType = 'Authoritative'; // sensible default in content architecture
  let maxScore = -1;

  (Object.keys(scores) as ToneType[]).forEach((tone) => {
    if (scores[tone] > maxScore) {
      maxScore = scores[tone];
      bestTone = tone;
    }
  });

  const conf = TONE_DICTIONARIES[bestTone];
  return {
    tone: bestTone,
    badgeColor: conf.badgeColor,
    badgeBg: conf.badgeBg,
    badgeBorder: conf.badgeBorder,
    dotColor: conf.dotColor,
    description: conf.description,
  };
}

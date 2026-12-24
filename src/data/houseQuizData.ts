import type { HouseId, HouseQuizSymbolId } from '../types/game';

export const QUIZ_MYSTERY_COURTYARD_IMAGE =
  '/src/assets/images/quiz_mystery_courtyard_1798148084909.jpg';

export type QuizQuestionKind =
  | 'creatures'
  | 'mystery-scene'
  | 'brass-dial'
  | 'scenario'
  | 'notebook-sketch'
  | 'trait-pair';

export interface QuizOption {
  id: string;
  label: string;
  caption?: string;
  image?: string;
  symbolId?: HouseQuizSymbolId;
  sketchId?: 'spiral' | 'arch-bridge' | 'window' | 'seedling' | 'spark';
  weights: Partial<Record<HouseId, number>>;
}

export interface QuizQuestion {
  id: string;
  kicker: string;
  prompt: string;
  subprompt?: string;
  kind: QuizQuestionKind;
  sceneImage?: string;
  sceneAlt?: string;
  options: QuizOption[];
}

export interface HouseQuizProfile {
  house: HouseId;
  headline: string;
  strengths: [string, string];
  strengthShort: string;
  quorumPartners: [
    { house: HouseId; why: string },
    { house: HouseId; why: string },
  ];
  quorumHint: string;
  kolbProducerNote: string;
}

export interface SymbolEchoMeta {
  id: HouseQuizSymbolId;
  name: string;
  echoLine: string;
}

export const SYMBOL_ECHO_COPY: Record<HouseQuizSymbolId, SymbolEchoMeta> = {
  heron: {
    id: 'heron',
    name: 'The Heron',
    echoLine: 'Like the Heron, you stay calm in the mist and notice things others rush right past.',
  },
  salamander: {
    id: 'salamander',
    name: 'The Salamander',
    echoLine: 'Like the Salamander, you stay bright and steady even when things warm up fast.',
  },
  stag: {
    id: 'stag',
    name: 'The Stag',
    echoLine: 'Like the Stag, you carry quiet patience and help everything around you grow stronger.',
  },
  griffin: {
    id: 'griffin',
    name: 'The Griffin',
    echoLine: 'Like the Griffin, you bridge big dreams with grounded care for the people beside you.',
  },
  scarab: {
    id: 'scarab',
    name: 'The Scarab',
    echoLine: 'Like the Scarab, you turn tricky weights into clever patterns piece by piece.',
  },
  hourglass: {
    id: 'hourglass',
    name: 'The Hourglass',
    echoLine: 'Like the Hourglass, you sense the right moment to pause—and the right moment to act.',
  },
  keyhole: {
    id: 'keyhole',
    name: 'The Keyhole',
    echoLine: 'Like the Keyhole, you love wondering what hidden story waits just past the surface.',
  },
  candle: {
    id: 'candle',
    name: 'The Candle',
    echoLine: 'Like the Candle, your warmth helps the whole squad see the way forward.',
  },
  bell: {
    id: 'bell',
    name: 'The Bell',
    echoLine: 'Like the Bell, you wake up the room and rally everyone when it is time to begin.',
  },
  knot: {
    id: 'knot',
    name: 'The Endless Knot',
    echoLine: 'Like the Endless Knot, you naturally weave different ideas into one living plan.',
  },
};

export const HOUSE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-creatures',
    kicker: 'Curiosity 1 · Threshold Creatures',
    prompt: 'Look closely—which creature seems to hold a secret you want to hear?',
    subprompt: 'Go with your first instinct. None of these creatures belong to just one path.',
    kind: 'creatures',
    options: [
      {
        id: 'heron',
        label: 'The Heron',
        caption: 'Still in mirror mist',
        image: '/src/assets/images/quiz_creature_heron_1798148083621.jpg',
        symbolId: 'heron',
        weights: { lumen: 2, umbra: 1 },
      },
      {
        id: 'salamander',
        label: 'The Salamander',
        caption: 'Curled around an ember',
        image: '/src/assets/images/quiz_creature_salamander_1798148083841.jpg',
        symbolId: 'salamander',
        weights: { crimson: 2, verdant: 1 },
      },
      {
        id: 'stag',
        label: 'The Stag',
        caption: 'Antlers blooming in frost',
        image: '/src/assets/images/quiz_creature_stag_1798148084040.jpg',
        symbolId: 'stag',
        weights: { verdant: 2, solis: 1 },
      },
      {
        id: 'griffin',
        label: 'The Griffin',
        caption: 'Poised on the high arch',
        image: '/src/assets/images/quiz_creature_griffin_1798148084863.jpg',
        symbolId: 'griffin',
        weights: { solis: 2, crimson: 1 },
      },
      {
        id: 'scarab',
        label: 'The Scarab',
        caption: 'Guiding a spiral stone',
        image: '/src/assets/images/quiz_creature_scarab_1798148084583.jpg',
        symbolId: 'scarab',
        weights: { umbra: 2, lumen: 1 },
      },
    ],
  },
  {
    id: 'q2-courtyard',
    kicker: 'Curiosity 2 · What’s Going On in This Picture?',
    prompt: 'Take a quiet look at this courtyard. What do you think really just happened?',
    subprompt: 'There is no right answer—pick the story that jumped into your head first.',
    kind: 'mystery-scene',
    sceneImage: QUIZ_MYSTERY_COURTYARD_IMAGE,
    sceneAlt:
      'A misty twilight stone archway with an open blank journal on the steps, a tilted brass bell, fresh green shoots curling through cracked stone, a distant light beam, and footprints leading down the path.',
    options: [
      {
        id: 'gift',
        label: 'Someone left the journal open as a gift for the next traveler.',
        weights: { solis: 2, verdant: 1 },
      },
      {
        id: 'fog',
        label: 'The traveler waited patiently for the mist to clear before choosing a road.',
        weights: { lumen: 2, solis: 1 },
      },
      {
        id: 'vines',
        label: 'The courtyard itself is waking up—the stones and vines remember everything.',
        weights: { verdant: 2, umbra: 1 },
      },
      {
        id: 'bell-rush',
        label: 'Someone heard a distant signal, dropped the bell, and raced into adventure!',
        weights: { crimson: 2, solis: 1 },
      },
      {
        id: 'arranged',
        label: 'Every object was placed on purpose—it is a quiet puzzle waiting to be read.',
        weights: { umbra: 2, lumen: 1 },
      },
    ],
  },
  {
    id: 'q3-dial',
    kicker: 'Curiosity 3 · The Brass Dial',
    prompt: 'If a golden dial stopped spinning on one symbol, which one would feel like your clue?',
    subprompt: 'Each charm means more than one thing—trust whichever shape pulls your eye.',
    kind: 'brass-dial',
    options: [
      {
        id: 'hourglass',
        label: 'The Hourglass',
        caption: 'Timing & memory',
        symbolId: 'hourglass',
        weights: { lumen: 2, verdant: 1 },
      },
      {
        id: 'keyhole',
        label: 'The Keyhole',
        caption: 'Hidden thresholds',
        symbolId: 'keyhole',
        weights: { umbra: 2, lumen: 1 },
      },
      {
        id: 'candle',
        label: 'The Candle',
        caption: 'Shared warmth',
        symbolId: 'candle',
        weights: { solis: 2, verdant: 1 },
      },
      {
        id: 'bell',
        label: 'The Bell',
        caption: 'First spark',
        symbolId: 'bell',
        weights: { crimson: 2, solis: 1 },
      },
      {
        id: 'knot',
        label: 'The Endless Knot',
        caption: 'Living threads',
        symbolId: 'knot',
        weights: { verdant: 2, umbra: 1 },
      },
    ],
  },
  {
    id: 'q4-chest',
    kicker: 'Curiosity 4 · The Locked Box',
    prompt: 'Your squad discovers a wooden box with no instructions at all. What do you do first?',
    subprompt: 'How you like to figure out a mystery says a lot about your adventure style.',
    kind: 'scenario',
    options: [
      {
        id: 'check-group',
        label: 'Gather everyone around and ask what each person feels or notices first.',
        weights: { solis: 2, verdant: 1 },
      },
      {
        id: 'observe-edges',
        label: 'Tilt it toward the light and study the hinges and scratches quietly.',
        weights: { lumen: 2, umbra: 1 },
      },
      {
        id: 'trace-logic',
        label: 'Test how the grooves line up until you spot the hidden rule inside.',
        weights: { umbra: 2, lumen: 1 },
      },
      {
        id: 'try-switch',
        label: 'Tap the side, wiggle the latch, and try a quick idea to see what moves!',
        weights: { crimson: 2, solis: 1 },
      },
      {
        id: 'build-plan',
        label: 'Collect what is already in your pack and layer small clues step by step.',
        weights: { verdant: 2, crimson: 1 },
      },
    ],
  },
  {
    id: 'q5-team',
    kicker: 'Curiosity 5 · Team Superpower',
    prompt: 'During a big school or game challenge, which moment feels most like you?',
    kind: 'scenario',
    options: [
      {
        id: 'cheering',
        label: 'Making sure nobody feels left out and keeping spirits high.',
        weights: { solis: 2, lumen: 1 },
      },
      {
        id: 'noticing',
        label: 'Catching the tiny detail everyone else almost missed.',
        weights: { lumen: 2, umbra: 1 },
      },
      {
        id: 'steady-growth',
        label: 'Keeping the plan steady so small wins add up into something huge.',
        weights: { verdant: 2, solis: 1 },
      },
      {
        id: 'spark-momentum',
        label: 'Jumping in with the first prototype when everyone else is stuck.',
        weights: { crimson: 2, verdant: 1 },
      },
      {
        id: 'linking-pieces',
        label: 'Connecting two totally different ideas so the whole thing finally clicks.',
        weights: { umbra: 2, crimson: 1 },
      },
    ],
  },
  {
    id: 'q6-sketch',
    kicker: 'Curiosity 6 · Explorer’s Notebook',
    prompt: 'You flip open an old field notebook. Which unfinished doodle grabs your curiosity?',
    subprompt: 'Pick the mark you would most want to keep drawing.',
    kind: 'notebook-sketch',
    options: [
      {
        id: 'spark',
        label: 'The Sunburst',
        caption: 'Radiating outward',
        sketchId: 'spark',
        weights: { solis: 2, crimson: 1 },
      },
      {
        id: 'window',
        label: 'The Half-Open Window',
        caption: 'Looking through',
        sketchId: 'window',
        weights: { lumen: 2, solis: 1 },
      },
      {
        id: 'seedling',
        label: 'The Sprouting Seed',
        caption: 'Growing upward',
        sketchId: 'seedling',
        weights: { verdant: 2, lumen: 1 },
      },
      {
        id: 'arch-bridge',
        label: 'The Leap Bridge',
        caption: 'Crossing fast',
        sketchId: 'arch-bridge',
        weights: { crimson: 2, umbra: 1 },
      },
      {
        id: 'spiral',
        label: 'The Winding Spiral',
        caption: 'Layers within',
        sketchId: 'spiral',
        weights: { umbra: 2, verdant: 1 },
      },
    ],
  },
  {
    id: 'q7-compliment',
    kicker: 'Curiosity 7 · Your Best Spark',
    prompt: 'Which compliment from a teammate makes you grin the biggest?',
    kind: 'trait-pair',
    options: [
      {
        id: 'kind-brave',
        label: 'Kind & Brave',
        caption: 'Always has everyone’s back',
        weights: { solis: 2, crimson: 1 },
      },
      {
        id: 'sharp-calm',
        label: 'Sharp-Eyed & Calm',
        caption: 'Sees what really matters',
        weights: { lumen: 2, umbra: 1 },
      },
      {
        id: 'patient-creative',
        label: 'Patient & Imaginative',
        caption: 'Makes good ideas grow',
        weights: { verdant: 2, lumen: 1 },
      },
      {
        id: 'bold-energetic',
        label: 'Bold & Energetic',
        caption: 'Turns ideas into action',
        weights: { crimson: 2, solis: 1 },
      },
      {
        id: 'clever-fair',
        label: 'Clever & Fair',
        caption: 'Solves puzzles with balance',
        weights: { umbra: 2, verdant: 1 },
      },
    ],
  },
];

export const HOUSE_QUIZ_PROFILES: Record<HouseId, HouseQuizProfile> = {
  solis: {
    house: 'solis',
    headline: 'You bring warmth, courage, and steady light to every squad.',
    strengths: ['Bringing teammates together with kindness', 'Staying brave when a challenge feels big'],
    strengthShort: 'encouraging teammates & guarding the squad',
    quorumPartners: [
      { house: 'umbra', why: 'great at untangling clever stone-lock puzzles and hidden patterns' },
      { house: 'lumen', why: 'sharp-eyed map readers who notice tiny details in the mist' },
    ],
    quorumHint:
      'You are very strong at encouraging others and staying steady under pressure—try finding Quorum teammates who are especially clever at reading patterns (House Cairn) and spotting quiet clues (House Lantern).',
    kolbProducerNote:
      'Kolb alignment: Concrete Experience & Guiding Stewardship — learns through empathy, shared stories, and active care for the group.',
  },
  lumen: {
    house: 'lumen',
    headline: 'You spot the hidden shimmer before anyone else even looks up.',
    strengths: ['Noticing tiny clues in the fog', 'Staying calm and thinking ahead before leaping'],
    strengthShort: 'spotting quiet clues & seeing the whole map',
    quorumPartners: [
      { house: 'crimson', why: 'quick-moving builders who turn your smart plans into immediate action' },
      { house: 'solis', why: 'warmhearted leaders who keep everyone encouraged and connected' },
    ],
    quorumHint:
      'You are very strong at spotting hidden clues and planning calmly—try finding Quorum teammates who love jumping in to test bold ideas (House Anvil) and rallying the whole squad together (House Solis).',
    kolbProducerNote:
      'Kolb alignment: Reflective Observation — learns by stepping back, studying details, and gathering perspective before committing.',
  },
  verdant: {
    house: 'verdant',
    headline: 'You turn small clues into unstoppable momentum step by step.',
    strengths: ['Staying patient and letting smart plans grow', 'Imagining creative ways to help a team adapt'],
    strengthShort: 'growing steady plans & helping teams adapt',
    quorumPartners: [
      { house: 'crimson', why: 'burst-of-energy risk-takers who spark fast starts when time is tight' },
      { house: 'umbra', why: 'deep thinkers who love tuning rules, ratios, and tricky ciphers' },
    ],
    quorumHint:
      'You are very strong at patience and steady teamwork—try finding Quorum teammates who bring fast first-move sparks (House Anvil) and crisp puzzle logic (House Cairn).',
    kolbProducerNote:
      'Kolb alignment: Balanced Growth / Converging Integration — connects observation and care into sustainable, real-world progress.',
  },
  crimson: {
    house: 'crimson',
    headline: 'You turn sparks into action and help everyone get unstuck fast.',
    strengths: ['Trying bold new ideas without fear', 'Bringing exciting energy right when the team needs it'],
    strengthShort: 'bold action & testing ideas first',
    quorumPartners: [
      { house: 'lumen', why: 'calm observers who help double-check the map before the big jump' },
      { house: 'verdant', why: 'patient planners who make sure early momentum lasts all the way to the vault' },
    ],
    quorumHint:
      'You are very strong at bold energy and trying things hands-on—try finding Quorum teammates who are especially clever at pausing to spot details (House Lantern) and keeping long plans growing smoothly (House Verdant).',
    kolbProducerNote:
      'Kolb alignment: Active Experimentation — learns by doing, prototyping, and discovering through fast real-world feedback.',
  },
  umbra: {
    house: 'umbra',
    headline: 'You see how every piece fits together like a secret clockwork.',
    strengths: ['Cracking patterns and balancing tricky puzzles', 'Thinking fairly through both sides of a problem'],
    strengthShort: 'pattern finding & fair problem-solving',
    quorumPartners: [
      { house: 'solis', why: 'big-hearted teammates who keep the energy warm and inclusive' },
      { house: 'verdant', why: 'imaginative builders who turn clever theories into lasting teamwork' },
    ],
    quorumHint:
      'You are very strong at finding clever patterns and solving systems—try finding Quorum teammates who shine at lifting everyone’s spirits (House Solis) and growing creative ideas together (House Verdant).',
    kolbProducerNote:
      'Kolb alignment: Abstract Conceptualization — learns by modeling systems, recognizing hidden structure, and synthesizing logic.',
  },
};

export const HOUSE_ORDER: HouseId[] = ['solis', 'lumen', 'verdant', 'crimson', 'umbra'];

export interface ScoredHouseQuiz {
  primaryHouse: HouseId;
  secondaryHouse: HouseId;
  tiedHouses: HouseId[];
  scores: Record<HouseId, number>;
  symbolEcho: HouseQuizSymbolId;
}

export function scoreHouseQuiz(answers: Record<string, string>): ScoredHouseQuiz {
  const scores: Record<HouseId, number> = {
    solis: 0,
    lumen: 0,
    verdant: 0,
    crimson: 0,
    umbra: 0,
  };

  let creatureSymbol: HouseQuizSymbolId | null = null;
  let dialSymbol: HouseQuizSymbolId | null = null;

  for (const question of HOUSE_QUIZ_QUESTIONS) {
    const selectedId = answers[question.id];
    const option = question.options.find((opt) => opt.id === selectedId);
    if (!option) continue;

    for (const h of HOUSE_ORDER) {
      scores[h] += option.weights[h] ?? 0;
    }

    if (question.id === 'q1-creatures' && option.symbolId) {
      creatureSymbol = option.symbolId;
    }
    if (question.id === 'q3-dial' && option.symbolId) {
      dialSymbol = option.symbolId;
    }
  }

  const ranked = [...HOUSE_ORDER].sort((a, b) => scores[b] - scores[a]);
  const topScore = scores[ranked[0]];
  const tiedHouses = ranked.filter((h) => scores[h] === topScore);
  const primaryHouse = ranked[0];
  const secondaryHouse = ranked[1] ?? (primaryHouse === 'solis' ? 'lumen' : 'solis');
  const symbolEcho: HouseQuizSymbolId = creatureSymbol || dialSymbol || 'heron';

  return {
    primaryHouse,
    secondaryHouse,
    tiedHouses,
    scores,
    symbolEcho,
  };
}

export function shuffleOptions<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

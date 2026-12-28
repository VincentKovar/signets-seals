/**
 * Centralized player-facing terminology and plain-English keyword reminders
 * for Five Signets. Underlying engine keys (inkable, exerted, basePower,
 * baseWillpower, loreValue) remain unchanged for replay and Firestore compatibility.
 */

export const SIGNET_TERMS = {
  actionExhausted: 'Stamped',
  actionLocked: 'Sealed Shut',
  crackSeal: 'Crack a Seal',
  intercept: 'Intercept',
  waxReady: 'Wax-Ready',
  notWaxReady: 'Not Wax-Ready',
  strike: 'Strike',
  guard: 'Guard',
  clues: 'Clues',
  imprint: 'Imprint',
  writ: 'Writ',
  relic: 'Relic',
} as const;

export const KEYWORD_REMINDERS: Record<string, string> = {
  'Cipher-Veiled': 'Opponents cannot target this card with enemy Writs.',
  'Cipher-Swift': 'Only Cipher-Swift Imprints can Intercept this card.',
  'Quick-Stamp': 'May Intercept on the same turn it enters play.',
  Gatekeeper: 'Opponents must Intercept this Imprint before other allies.',
  'Co-Sign': 'When Cracking a Seal, add this card’s Strike to another ally this turn.',
  'Cipher-Shift': 'Play onto a matching-House Imprint at reduced Wax cost, ready immediately.',
  'Clue-Lock': 'Gain +1 Clue-Lock charge when triggered (3 charges = +2 Clues & Draw 1).',
  'Resonance Writ': 'Stamp a ready Imprint of equal or higher cost to invoke for 0 Wax.',
};

export function getKeywordReminder(keyword: string): string | null {
  return KEYWORD_REMINDERS[keyword] ?? null;
}

export const LEXICON_REFERENCE_ROWS: Array<{
  term: string;
  meaning: string;
}> = [
  {
    term: 'Stamped',
    meaning: 'Card is tilted because it already acted this turn; it lifts upright at the start of your next turn.',
  },
  {
    term: 'Sealed Shut',
    meaning: 'Locked by an opponent effect until your turn ends—cannot Crack a Seal or Intercept.',
  },
  {
    term: 'Crack a Seal',
    meaning: 'Stamp a ready Imprint on your board to gain its Clue pips toward 20.',
  },
  {
    term: 'Intercept',
    meaning: 'Stamp a ready Imprint to clash with a Stamped opposing Imprint using Strike vs. Guard.',
  },
  {
    term: 'Wax-Ready',
    meaning: 'Golden-ringed cost badge: melt 1 Wax-Ready card per turn to raise Max Signet Wax by +1.',
  },
  {
    term: 'Strike / Guard',
    meaning: 'Sword icon = Strike (damage dealt in an Intercept). Shield icon = Guard (damage absorbed).',
  },
];

import React from 'react';
import type { HouseQuizSymbolId } from '../types/game';

interface BrassCharmProps {
  symbolId: Extract<HouseQuizSymbolId, 'hourglass' | 'keyhole' | 'candle' | 'bell' | 'knot'>;
  className?: string;
}

/**
 * Neutral antique-brass Alethiometer charms for Q3 — zero House colors or literal tool duplication.
 */
export const AlethiometerCharm: React.FC<BrassCharmProps> = ({ symbolId, className = 'w-14 h-14' }) => {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28.5" stroke="#8C6D32" strokeWidth="1.5" fill="#FBF5E6" />
      <circle cx="32" cy="32" r="23.5" stroke="#B69553" strokeWidth="1" strokeDasharray="2.5 2.5" />
      <g stroke="#5C441B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        {symbolId === 'hourglass' && (
          <>
            <line x1="21" y1="16" x2="43" y2="16" />
            <line x1="21" y1="48" x2="43" y2="48" />
            <path d="M23 16 C23 26, 31 28, 32 32 C33 36, 41 38, 41 48" />
            <path d="M41 16 C41 26, 33 28, 32 32 C31 36, 23 38, 23 48" />
            <path d="M27 21 L37 21 L32 28 Z" fill="#C49E4E" stroke="none" opacity="0.55" />
            <path d="M25.5 47 Q32 40 38.5 47 Z" fill="#C49E4E" stroke="none" opacity="0.7" />
          </>
        )}
        {symbolId === 'keyhole' && (
          <>
            <path d="M32 16 A9 9 0 1 1 25.6 31.3 L23 47 L41 47 L38.4 31.3 A9 9 0 0 1 32 16 Z" fill="#EADBB7" />
            <circle cx="32" cy="25" r="4.2" fill="#5C441B" stroke="none" />
            <path d="M30 28 L27.5 43 L36.5 43 L34 28 Z" fill="#5C441B" stroke="none" />
          </>
        )}
        {symbolId === 'candle' && (
          <>
            <rect x="25.5" y="29" width="13" height="17" rx="1.5" fill="#EADBB7" />
            <path d="M25.5 34 Q29 36.5 32 33 Q35 36.5 38.5 34" strokeWidth="1.2" />
            <line x1="21" y1="46.5" x2="43" y2="46.5" />
            <line x1="32" y1="29" x2="32" y2="25.5" strokeWidth="1.4" />
            <path d="M32 15.5 C36 20 35.5 25 32 25.5 C28.5 25 28 20 32 15.5 Z" fill="#C49E4E" />
            <path d="M32 19.5 C33.5 21.5 33.4 23.6 32 24 C30.6 23.6 30.5 21.5 32 19.5 Z" fill="#FFFDF4" stroke="none" />
          </>
        )}
        {symbolId === 'bell' && (
          <>
            <path d="M32 16 C25 16 23 23 22 33 L18 41 L46 41 L42 33 C41 23 39 16 32 16 Z" fill="#EADBB7" />
            <circle cx="32" cy="14.5" r="2.2" />
            <path d="M28.5 41 A3.5 3.5 0 0 0 35.5 41" fill="#C49E4E" />
            <path d="M15.5 31 Q13.5 34 15.5 37" strokeWidth="1.3" opacity="0.65" />
            <path d="M48.5 31 Q50.5 34 48.5 37" strokeWidth="1.3" opacity="0.65" />
          </>
        )}
        {symbolId === 'knot' && (
          <>
            <circle cx="32" cy="24.5" r="7.5" fill="none" strokeWidth="2.1" />
            <circle cx="24.5" cy="36.5" r="7.5" fill="none" strokeWidth="2.1" />
            <circle cx="39.5" cy="36.5" r="7.5" fill="none" strokeWidth="2.1" />
            <circle cx="32" cy="32.5" r="2.6" fill="#C49E4E" stroke="none" />
          </>
        )}
      </g>
    </svg>
  );
};

interface NotebookSketchProps {
  sketchId: 'spiral' | 'arch-bridge' | 'window' | 'seedling' | 'spark';
  className?: string;
}

/**
 * Neutral sepia ink-on-parchment notebook doodles for Q6.
 */
export const NotebookSketch: React.FC<NotebookSketchProps> = ({ sketchId, className = 'w-14 h-14' }) => {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect x="4" y="6" width="56" height="52" rx="6" fill="#FAF5EA" stroke="#D5C7A8" strokeWidth="1" />
      <g stroke="#4C3B24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {sketchId === 'spiral' && (
          <path d="M32 32 C35 32 35 28 32 28 C27 28 27 36 32 36 C40 36 40 23 32 23 C22 23 22 41 32 41 C45 41 45 18 32 18" />
        )}
        {sketchId === 'arch-bridge' && (
          <>
            <path d="M12 41 L52 41" />
            <path d="M16 41 C18 28 46 28 48 41" />
            <path d="M12 31 Q32 21 52 31" />
            <line x1="20" y1="29" x2="20" y2="38" strokeWidth="1.5" />
            <line x1="44" y1="29" x2="44" y2="38" strokeWidth="1.5" />
            <path d="M14 46 Q23 44 32 46 T50 46" strokeWidth="1.2" opacity="0.6" />
          </>
        )}
        {sketchId === 'window' && (
          <>
            <path d="M18 46 L18 27 A14 14 0 0 1 46 27 L46 46 Z" />
            <line x1="14" y1="46" x2="50" y2="46" />
            <path d="M32 13 L32 46" strokeWidth="1.4" />
            <path d="M32 21 L41 26 L41 44 L32 46" fill="#E8DCC0" opacity="0.6" />
            <circle cx="25" cy="25" r="2.2" fill="#C49E4E" stroke="none" />
          </>
        )}
        {sketchId === 'seedling' && (
          <>
            <path d="M16 46 Q32 44 48 46" />
            <path d="M32 45 C32 36 31 28 32 21" />
            <path d="M32 33 C25 32 21 28 20 22 C26 22 30 26 32 33 Z" fill="#E4DAC2" />
            <path d="M32 29 C38 27 42 23 43 18 C37 18 33 22 32 29 Z" fill="#E4DAC2" />
            <path d="M32 21 C30 16 32 13 32 13 C32 13 34 16 32 21" />
          </>
        )}
        {sketchId === 'spark' && (
          <>
            <circle cx="32" cy="32" r="5" fill="#E8D8AE" />
            <line x1="32" y1="14" x2="32" y2="23" />
            <line x1="32" y1="41" x2="32" y2="50" />
            <line x1="14" y1="32" x2="23" y2="32" />
            <line x1="41" y1="32" x2="50" y2="32" />
            <line x1="20" y1="20" x2="25.5" y2="25.5" strokeWidth="1.5" />
            <line x1="38.5" y1="38.5" x2="44" y2="44" strokeWidth="1.5" />
            <line x1="44" y1="20" x2="38.5" y2="25.5" strokeWidth="1.5" />
            <line x1="25.5" y1="38.5" x2="20" y2="44" strokeWidth="1.5" />
          </>
        )}
      </g>
    </svg>
  );
};

import React, { useId } from 'react';
import type { HouseId } from '../types/game';

interface HouseSymbolProps {
  house: HouseId;
  className?: string;
  color?: string;
}

/**
 * Refined heraldic House Signet Symbols:
 * - solis (House Solis): Fine-line compass-sun star inside a delicate signet ring
 * - lumen (House Lantern): Symmetrical lighthouse beacon tower with twin outward light beams
 * - verdant (House Verdant): Graceful symmetrical three-branched sanctuary tree on a hairline base
 * - umbra (House Cairn): Architectural stack of three balanced beveled standing stones
 * - crimson (House Anvil): Refined tapered horned anvil silhouette with clean waist bevel
 *
 * Uses SVG masks for interior cutouts so symbols render cleanly on both light and dark backgrounds.
 */
export const HouseSymbol: React.FC<HouseSymbolProps> = ({ house, className = 'w-4 h-4', color }) => {
  const rawId = useId();
  const maskPrefix = `hs-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      style={color ? { color } : undefined}
      aria-hidden="true"
      fill="none"
    >
      {house === 'solis' && (
        <g>
          <defs>
            <mask id={`${maskPrefix}-solis`}>
              <rect x="0" y="0" width="32" height="32" fill="#FFFFFF" />
              <circle cx="16" cy="16" r="2.1" fill="#000000" />
            </mask>
          </defs>
          <g stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
            <circle cx="16" cy="16" r="13.2" strokeWidth="1.2" opacity="0.82" />
            <g mask={`url(#${maskPrefix}-solis)`}>
              {/* Primary cardinal sun-compass points */}
              <path
                d="M16 4.2 L17.9 14.1 L27.8 16 L17.9 17.9 L16 27.8 L14.1 17.9 L4.2 16 L14.1 14.1 Z"
                fill="currentColor"
                stroke="none"
              />
              {/* Fine diagonal radiating needles */}
              <path
                d="M16 16 L22.2 9.8 M16 16 L22.2 22.2 M16 16 L9.8 22.2 M16 16 L9.8 9.8"
                strokeWidth="1.35"
              />
            </g>
            <circle cx="16" cy="16" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.05" />
          </g>
        </g>
      )}

      {house === 'lumen' && (
        <g>
          <defs>
            <mask id={`${maskPrefix}-lumen`}>
              <rect x="0" y="0" width="32" height="32" fill="#FFFFFF" />
              <path d="M14.4 27.2 L14.4 23.3 A1.6 1.6 0 0 1 17.6 23.3 L17.6 27.2 Z" fill="#000000" />
            </mask>
          </defs>
          {/* Twin diagonal outward light beams */}
          <polygon points="12.6,10 2.4,6.4 2.4,12.4" fill="currentColor" opacity="0.2" />
          <path
            d="M12.6 9.5 L2.4 6.2 M12.6 10.7 L2.4 12.6"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            fill="none"
          />
          <polygon points="19.4,10 29.6,6.4 29.6,12.4" fill="currentColor" opacity="0.2" />
          <path
            d="M19.4 9.5 L29.6 6.2 M19.4 10.7 L29.6 12.6"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            fill="none"
          />
          {/* Domed lantern roof cap & finial */}
          <circle cx="16" cy="4.9" r="1.05" fill="currentColor" />
          <path d="M12.2 8.2 Q16 4.4 19.8 8.2 Z" fill="currentColor" />
          {/* Open lantern glass room */}
          <rect x="13.2" y="8.2" width="1.35" height="4" fill="currentColor" />
          <rect x="17.45" y="8.2" width="1.35" height="4" fill="currentColor" />
          <rect x="14.55" y="8.8" width="2.9" height="2.8" fill="currentColor" opacity="0.26" />
          {/* Gallery deck rail */}
          <rect x="11" y="12.1" width="10" height="1.9" rx="0.45" fill="currentColor" />
          {/* Tapered watchtower body with transparent arched doorway */}
          <path
            d="M11.6 27 L13.3 14 L18.7 14 L20.4 27 Z"
            fill="currentColor"
            mask={`url(#${maskPrefix}-lumen)`}
          />
          {/* Ground line */}
          <line x1="7.2" y1="27.3" x2="24.8" y2="27.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {house === 'verdant' && (
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <line x1="5" y1="26.2" x2="27" y2="26.2" strokeWidth="1.8" />
          <line x1="9" y1="28.4" x2="23" y2="28.4" strokeWidth="0.9" opacity="0.65" />
          {/* Tapered central trunk and leaf crown */}
          <path d="M16 4.2 C17.7 7.6 18.2 10.6 16.9 14 L16.7 26 L15.3 26 L15.1 14 C13.8 10.6 14.3 7.6 16 4.2 Z" fill="currentColor" stroke="none" />
          {/* Graceful left & right arched boughs */}
          <path d="M15.4 21.2 C11.4 20.1 8.4 17.2 7.4 12.6 C10.4 12.9 13.2 14.8 15.4 18.4 Z" fill="currentColor" stroke="none" />
          <path d="M16.6 21.2 C20.6 20.1 23.6 17.2 24.6 12.6 C21.6 12.9 18.8 14.8 16.6 18.4 Z" fill="currentColor" stroke="none" />
          <path d="M16 7.8 C13.5 9.2 11.8 10.8 11 12.8" strokeWidth="0.95" opacity="0.7" />
          <path d="M16 7.8 C18.5 9.2 20.2 10.8 21 12.8" strokeWidth="0.95" opacity="0.7" />
        </g>
      )}

      {house === 'umbra' && (
        <g>
          <polygon points="11.8,5.2 20.2,5.2 19,9.6 13,9.6" fill="currentColor" />
          <polygon points="8.8,12.6 23.2,12.6 21.4,17.8 10.6,17.8" fill="currentColor" />
          <polygon points="5.6,20.8 26.4,20.8 24.2,26.2 7.8,26.2" fill="currentColor" />
          <line x1="12.6" y1="11.1" x2="19.4" y2="11.1" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
          <line x1="9.6" y1="19.3" x2="22.4" y2="19.3" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {house === 'crimson' && (
        <g>
          <defs>
            <mask id={`${maskPrefix}-crimson`}>
              <rect x="0" y="0" width="32" height="32" fill="#FFFFFF" />
              <line
                x1="10.4"
                y1="12.2"
                x2="23.8"
                y2="12.2"
                stroke="#000000"
                strokeWidth="0.95"
                strokeLinecap="round"
                opacity="0.65"
              />
            </mask>
          </defs>
          <path
            d="M3.2 11.6 L10.6 10.2 L26.2 10.2 L27.6 12.8 L20.6 14.1 C19.1 16.3 19.2 19.2 20.4 21.6 L24.6 24.6 L24.6 26.4 L7.4 26.4 L7.4 24.6 L11.8 21.6 C12.9 19.3 12.9 16.8 11.5 14.9 C7.9 14.4 4.8 13.3 3.2 11.6 Z"
            fill="currentColor"
            mask={`url(#${maskPrefix}-crimson)`}
          />
        </g>
      )}
    </svg>
  );
};

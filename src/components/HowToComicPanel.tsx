import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronUp, ExternalLink } from 'lucide-react';

export const HOW_TO_COMIC_PDF_URL =
  '/assets/aistudio/Play_Five_Signets_and_Host_Live_Treasure_Hunts_35175c83.pdf';

const COMIC_PAGES = [
  { page: 1, label: 'Start & 5 Steps', src: '/assets/how-to-comic/page-1.jpg', alt: 'How to Comic page 1: Meet Maya and Leo, race to 20 Clues, and the 5-step turn overview.' },
  { page: 2, label: 'Melt & Sealed Shut', src: '/assets/how-to-comic/page-2.jpg', alt: 'How to Comic page 2: Stand and refill, Melt a Card for Wax, play cards, and Sealed Shut lock.' },
  { page: 3, label: 'Clues & Battle', src: '/assets/how-to-comic/page-3.jpg', alt: 'How to Comic page 3: Seal breaks next turn, Crack a Seal for Clues or Intercept Stamped Imprints, keep defenders Ready.' },
  { page: 4, label: 'Win & Trade', src: '/assets/how-to-comic/page-4.jpg', alt: 'How to Comic page 4: Hit 20 Clues to open Vault #02 and swap spare cards in the Trade tab.' },
  { page: 5, label: 'Live Treasure Hunts', src: '/assets/how-to-comic/page-5.jpg', alt: 'How to Comic page 5: Adapt Five Signets for brands, physical Puzzle Cards, and pop-up Co-op Seal Chambers.' },
] as const;

interface HowToComicPanelProps {
  open: boolean;
  onClose: () => void;
}

export const HowToComicPanel: React.FC<HowToComicPanelProps> = ({ open, onClose }) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  const current = COMIC_PAGES[pageIdx];

  useEffect(() => {
    setImgError(false);
  }, [pageIdx]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setPageIdx((i) => Math.min(COMIC_PAGES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setPageIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const goPrev = () => setPageIdx((i) => Math.max(0, i - 1));
  const goNext = () => setPageIdx((i) => Math.min(COMIC_PAGES.length - 1, i + 1));

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="how-to-comic-panel"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white/95 border border-amber-300/85 rounded-2xl shadow-lg shadow-emerald-950/15 overflow-hidden"
          role="region"
          aria-label="How to Comic viewer"
        >
          {/* Top Control Bar */}
          <div className="px-4 sm:px-5 py-3 bg-amber-50/75 border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h3 className="text-sm sm:text-base font-bold text-stone-900">How to Comic</h3>
              <span className="text-xs text-stone-600 font-mono-nums">
                Page {current.page} / {COMIC_PAGES.length} · {current.label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={pageIdx === 0}
                aria-label="Previous comic page"
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 text-stone-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={pageIdx === COMIC_PAGES.length - 1}
                aria-label="Next comic page"
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 text-stone-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={HOW_TO_COMIC_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/70 text-amber-950 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                title="Open full PDF in a new tab"
              >
                PDF
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                Slide Up
              </button>
            </div>
          </div>

          {/* Crisp 16:9 Landscape Comic Page Display */}
          <div className="p-3 sm:p-4 bg-stone-950/95">
            <div className="max-w-5xl mx-auto relative rounded-xl overflow-hidden bg-stone-900 border border-amber-200/20 aspect-video flex items-center justify-center">
              {!imgError ? (
                <img
                  src={current.src}
                  alt={current.alt}
                  className="w-full h-full object-contain select-none"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="p-6 text-center space-y-3 text-amber-100">
                  <p className="text-sm font-semibold">Unable to preview page {current.page}.</p>
                  <a
                    href={HOW_TO_COMIC_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold"
                  >
                    Open Full PDF
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Page Picker + Slide Up */}
          <div className="px-4 sm:px-5 py-2.5 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" role="tablist" aria-label="Comic pages">
              {COMIC_PAGES.map((p, idx) => {
                const active = idx === pageIdx;
                return (
                  <button
                    key={p.page}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPageIdx(idx)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-700 text-white'
                        : 'bg-white border border-stone-200 text-stone-700 hover:bg-amber-50'
                    }`}
                  >
                    <span className="font-mono-nums">{p.page}.</span> {p.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              Slide Up
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

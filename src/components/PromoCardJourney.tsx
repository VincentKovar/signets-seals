import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCw, ArrowRight, ShieldCheck } from 'lucide-react';
import { HouseSymbol } from './HouseSymbol';
import { PROMO_JOURNEY_STEPS } from '../data/cardsRolloutBrief';

const STEP_DURATION_MS = 2800;

// Deterministic stylized QR matrix (decorative illustration for demo promo card back)
const QR_PATTERN: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0],
  [0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1],
  [1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1],
];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const PromoCardJourney: React.FC = () => {
  const [cardFlipped, setCardFlipped] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % PROMO_JOURNEY_STEPS.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Subtle visual tie-in: flipping step 02 highlights the card back automatically while auto-playing
  useEffect(() => {
    if (!isPlaying) return;
    if (activeStepIdx === 1) {
      setCardFlipped(true);
    } else if (activeStepIdx === 0) {
      setCardFlipped(false);
    }
  }, [activeStepIdx, isPlaying]);

  const activeStep = PROMO_JOURNEY_STEPS[activeStepIdx];

  const handleStepSelect = (idx: number) => {
    setActiveStepIdx(idx);
    setIsPlaying(false);
    if (idx === 1 || idx === 2) {
      setCardFlipped(true);
    } else if (idx === 0) {
      setCardFlipped(false);
    }
  };

  return (
    <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-800">
            Interactive Promo Card Preview · Marketing Keepsake (Non-Playable)
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            How Physical Promo Cards Work
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Promo cards never enter Card Arena decks—their job is to turn a free library, shop, or event handout into an
            unforgettable first step into the 25-Vault treasure hunt.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCardFlipped((prev) => !prev)}
            aria-pressed={cardFlipped}
            className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {cardFlipped ? 'Show Front' : 'Flip Card'}
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-pressed={isPlaying}
            className="px-3.5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Loop' : 'Play Loop'}
          </button>
        </div>
      </div>

      {/* Main Split: Flippable Card + 4-Step Animated Journey */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Left: Flippable Sample Promo Card */}
        <div className="lg:col-span-4 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCardFlipped((prev) => !prev);
            }}
            aria-label={cardFlipped ? 'Flip promo card to front side' : 'Flip promo card to back side'}
            className="group relative w-[240px] h-[340px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D1357A] focus-visible:ring-offset-4 rounded-2xl"
            style={{ perspective: '1100px' }}
          >
            <motion.div
              animate={{ rotateY: cardFlipped ? 180 : 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full h-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* FRONT FACE */}
              <div
                className="absolute inset-0 rounded-2xl border-2 border-amber-400/90 bg-gradient-to-b from-emerald-950 via-stone-900 to-stone-950 p-3 flex flex-col justify-between shadow-xl overflow-hidden text-left"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200">
                  <span>House Verdant</span>
                  <span className="font-mono-nums text-amber-300/90">Promo #07</span>
                </div>

                <div className="relative flex-1 my-2.5 rounded-xl overflow-hidden border border-amber-300/40 bg-emerald-900">
                  {!imgError ? (
                    <img
                      src="/assets/aistudio/Gemini_Generated_Image_5bae3f0a.jpeg"
                      alt="Sample House Verdant keepsake promo card artwork"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-800 to-amber-700 flex items-center justify-center">
                      <HouseSymbol house="verdant" className="w-12 h-12" color="#FDE68A" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 py-2">
                    <div className="text-xs font-bold text-white leading-tight">The Seljuk Keepsake</div>
                    <div className="text-[11px] text-amber-200/90">Library &amp; Event Edition</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] text-stone-200 leading-snug">
                    “Eight brass rings guard the hidden comic inside Vault #07.”
                  </p>
                  <div className="text-[11px] font-semibold text-amber-300 flex items-center justify-between pt-1 border-t border-white/10">
                    <span>Not for deck play</span>
                    <span className="underline underline-offset-2">Flip for code →</span>
                  </div>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                className="absolute inset-0 rounded-2xl border-2 border-amber-500 bg-[#FAF7F0] p-4 flex flex-col justify-between shadow-xl text-stone-900 text-center"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-900">
                  <span className="inline-flex items-center gap-1">
                    <HouseSymbol house="verdant" className="w-3.5 h-3.5" color="#065F46" />
                    Five Signets
                  </span>
                  <span className="font-mono-nums text-stone-500">Demo Back</span>
                </div>

                <div className="flex flex-col items-center gap-2.5 my-1">
                  {/* Clean inline SVG QR placeholder */}
                  <div className="p-2.5 bg-white rounded-xl border border-stone-200 shadow-xs">
                    <svg
                      viewBox="0 0 19 19"
                      className="w-28 h-28"
                      role="img"
                      aria-label="Sample scannable QR code on promo card back"
                    >
                      {QR_PATTERN.map((row, r) =>
                        row.map((cell, c) =>
                          cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1C1917" /> : null
                        )
                      )}
                    </svg>
                  </div>

                  <div className="space-y-0.5">
                    <div className="text-[11px] font-medium text-stone-600">Enter Vault Code Online</div>
                    <div className="font-mono-nums text-base font-bold tracking-wider text-stone-900">
                      VAULT-07-DEMO
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-200/90 text-[11px] leading-snug">
                  <div className="font-bold text-[#9D1D58]">Collectible Promo · Non-Playable</div>
                  <p className="text-stone-600 inline-flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>No purchase needed · Kid-safe flow</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </button>

          <p className="text-xs text-stone-500 text-center max-w-[240px]">
            Click the card to inspect both sides. Sample code shown for illustration.
          </p>
        </div>

        {/* Right: Animated 4-Step Discovery Loop */}
        <div className="lg:col-span-8 space-y-5">
          {/* Interactive Stepper Strip */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="tablist"
            aria-label="Promo card 4-step journey"
          >
            {PROMO_JOURNEY_STEPS.map((item, idx) => {
              const isActive = idx === activeStepIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleStepSelect(idx)}
                  className={`relative text-left rounded-xl p-3 border transition-colors cursor-pointer space-y-1 overflow-hidden ${
                    isActive
                      ? 'bg-emerald-900 border-emerald-900 text-white shadow-xs'
                      : 'bg-stone-50/80 border-stone-200 text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  <div
                    className={`font-mono-nums text-[11px] font-semibold flex items-center justify-between ${
                      isActive ? 'text-emerald-200' : 'text-stone-500'
                    }`}
                  >
                    <span>Step {item.step}</span>
                    {idx < PROMO_JOURNEY_STEPS.length - 1 && (
                      <ArrowRight className={`w-3 h-3 hidden sm:block ${isActive ? 'text-emerald-200' : 'text-stone-300'}`} />
                    )}
                  </div>
                  <div className="text-xs font-bold leading-snug">{item.shortTitle}</div>
                  {isActive && isPlaying && (
                    <motion.div
                      key={`bar-${activeStepIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: STEP_DURATION_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute bottom-0 left-0 right-0 h-1 bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Step Detail Surface */}
          <motion.div
            key={activeStep.step}
            initial={{ opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-stone-200 bg-stone-50/75 p-5 sm:p-6 space-y-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xs font-semibold text-[#9D1D58] font-mono-nums">
                Step {activeStep.step} / 04 · {activeStep.location}
              </div>
              <div className="text-xs text-stone-500">
                {isPlaying ? 'Auto-advancing loop' : 'Paused — click any step'}
              </div>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-stone-900">{activeStep.title}</h3>
            <p className="text-sm text-stone-700 leading-relaxed max-w-2xl">{activeStep.detail}</p>

            <div className="pt-3 border-t border-stone-200/90 text-xs text-emerald-900 font-medium">
              Why it matters: <span className="font-normal text-stone-700">{activeStep.outcome}</span>
            </div>
          </motion.div>

          {/* Compact Mechanism Summary Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900">Deck Balance Protected</div>
              <p className="text-stone-600 leading-relaxed">
                Non-playable keepsakes never create pay-to-win advantages in Card Arena duels.
              </p>
            </div>
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900">Zero App Friction</div>
              <p className="text-stone-600 leading-relaxed">
                QR opens straight in the mobile browser—ideal for quick library or checkout discovery.
              </p>
            </div>
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900">Two-Way Foot Traffic</div>
              <p className="text-stone-600 leading-relaxed">
                Stores hand out promo cards; unlocked Vault perks send players back to local partners.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

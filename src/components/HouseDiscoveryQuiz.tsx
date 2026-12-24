import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  RotateCcw,
  Sparkles,
  Users,
  X,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  HOUSE_ORDER,
  HOUSE_QUIZ_PROFILES,
  HOUSE_QUIZ_QUESTIONS,
  SYMBOL_ECHO_COPY,
  scoreHouseQuiz,
  shuffleOptions,
  type QuizOption,
  type ScoredHouseQuiz,
} from '../data/houseQuizData';
import { HOUSE_META } from '../data/inkboundCatalog';
import type { HouseId, HouseQuizRecord, HouseQuizSymbolId } from '../types/game';
import { HouseSymbol } from './HouseSymbol';
import { AlethiometerCharm, NotebookSketch } from './QuizSymbols';
import { soundFx } from '../lib/soundFx';

export type HouseQuizMode = 'guest' | 'activation' | 'review';

export type QuizCommitPayload = Omit<
  HouseQuizRecord,
  'completed' | 'switchUsed' | 'completedAt'
>;

interface HouseDiscoveryQuizProps {
  open: boolean;
  mode: HouseQuizMode;
  viewMode: 'producer' | 'player';
  initialResult?: HouseQuizRecord | null;
  onClose: () => void;
  onSaveGuestDraft: (record: HouseQuizRecord) => void;
  onCommitResult: (payload: QuizCommitPayload) => Promise<boolean>;
  onRequestSignIn: () => void;
  onSkip?: () => void;
}

type QuizStage = 'intro' | 'question' | 'tie' | 'result';

const CREATURE_FALLBACK_CHARM: Record<
  string,
  'hourglass' | 'keyhole' | 'candle' | 'bell' | 'knot'
> = {
  heron: 'hourglass',
  salamander: 'bell',
  stag: 'knot',
  griffin: 'candle',
  scarab: 'keyhole',
};

const CREATURE_FALLBACK_SUB: Record<string, string> = {
  heron: 'Still water',
  salamander: 'Warm ember',
  stag: 'Winter bloom',
  griffin: 'High stone',
  scarab: 'Spiral clue',
};

export const HouseDiscoveryQuiz: React.FC<HouseDiscoveryQuizProps> = ({
  open,
  mode,
  viewMode,
  initialResult,
  onClose,
  onSaveGuestDraft,
  onCommitResult,
  onRequestSignIn,
  onSkip,
}) => {
  const prefersReduced = useReducedMotion();
  const isProducerView = viewMode === 'producer';

  const [stage, setStage] = useState<QuizStage>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shuffleSeed, setShuffleSeed] = useState(() => Date.now() & 0xfffffff);
  const [pendingScored, setPendingScored] = useState<ScoredHouseQuiz | null>(null);
  const [resolvedResult, setResolvedResult] = useState<QuizCommitPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [sceneImgError, setSceneImgError] = useState(false);

  // Reset stage cleanly whenever modal opens or mode changes
  useEffect(() => {
    if (!open) return;
    setSaveError(null);
    setSaving(false);

    if (mode === 'review' && initialResult) {
      setResolvedResult({
        primaryHouse: initialResult.primaryHouse,
        secondaryHouse: initialResult.secondaryHouse,
        symbolEcho: initialResult.symbolEcho,
      });
      setStage('result');
      return;
    }

    if (mode === 'activation' && initialResult) {
      setResolvedResult({
        primaryHouse: initialResult.primaryHouse,
        secondaryHouse: initialResult.secondaryHouse,
        symbolEcho: initialResult.symbolEcho,
      });
      setStage('result');
      return;
    }

    setAnswers({});
    setQuestionIndex(0);
    setPendingScored(null);
    setResolvedResult(null);
    setShuffleSeed((s) => (s + 9731) & 0xfffffff);
    setStage('intro');
  }, [open, mode, initialResult]);

  // Escape key closes modal (same as skip on activation)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'activation' && onSkip) onSkip();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mode, onClose, onSkip]);

  const currentQuestion = HOUSE_QUIZ_QUESTIONS[questionIndex];

  const shuffledOptions = useMemo(() => {
    if (!currentQuestion) return [];
    return shuffleOptions(currentQuestion.options, shuffleSeed + questionIndex * 7919);
  }, [currentQuestion, shuffleSeed, questionIndex]);

  const handleSelectOption = (option: QuizOption) => {
    if (!currentQuestion) return;
    const nextAnswers = { ...answers, [currentQuestion.id]: option.id };
    setAnswers(nextAnswers);

    if (questionIndex < HOUSE_QUIZ_QUESTIONS.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      return;
    }

    // Completed all 7 questions
    const scored = scoreHouseQuiz(nextAnswers);
    if (scored.tiedHouses.length > 1) {
      setPendingScored(scored);
      setStage('tie');
      return;
    }

    const payload: QuizCommitPayload = {
      primaryHouse: scored.primaryHouse,
      secondaryHouse: scored.secondaryHouse,
      symbolEcho: scored.symbolEcho,
    };
    setResolvedResult(payload);
    setStage('result');
    soundFx.playVaultUnlock();

    if (mode === 'guest') {
      onSaveGuestDraft({
        ...payload,
        completed: false,
        switchUsed: false,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const handleResolveTie = (chosenPrimary: HouseId) => {
    if (!pendingScored) return;
    const otherTop = pendingScored.tiedHouses.find((h) => h !== chosenPrimary);
    const secondaryHouse =
      otherTop ??
      (pendingScored.secondaryHouse !== chosenPrimary
        ? pendingScored.secondaryHouse
        : HOUSE_ORDER.find((h) => h !== chosenPrimary) || 'lumen');

    const payload: QuizCommitPayload = {
      primaryHouse: chosenPrimary,
      secondaryHouse,
      symbolEcho: pendingScored.symbolEcho,
    };
    setResolvedResult(payload);
    setStage('result');
    soundFx.playVaultUnlock();

    if (mode === 'guest') {
      onSaveGuestDraft({
        ...payload,
        completed: false,
        switchUsed: false,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const handleRetake = () => {
    setSaveError(null);
    setAnswers({});
    setQuestionIndex(0);
    setPendingScored(null);
    setResolvedResult(null);
    setShuffleSeed((s) => (s + 4099) & 0xfffffff);
    setStage('question');
  };

  const handleCommit = async () => {
    if (!resolvedResult || saving) return;
    setSaveError(null);
    setSaving(true);
    try {
      const ok = await onCommitResult(resolvedResult);
      if (ok) {
        onClose();
      } else {
        setSaveError('We could not save your House just yet. Please try again in a moment.');
      }
    } catch {
      setSaveError('Something got in the way while saving. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleGuestSaveAndSignIn = () => {
    if (resolvedResult) {
      onSaveGuestDraft({
        ...resolvedResult,
        completed: false,
        switchUsed: false,
        completedAt: new Date().toISOString(),
      });
    }
    onRequestSignIn();
  };

  const handleDismiss = () => {
    if (mode === 'activation' && onSkip) onSkip();
    else onClose();
  };

  const motionTransition = prefersReduced
    ? { duration: 0.01 }
    : { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const };

  const progressPct = ((questionIndex + 1) / HOUSE_QUIZ_QUESTIONS.length) * 100;

  if (!open) return null;

  const resultProfile = resolvedResult
    ? HOUSE_QUIZ_PROFILES[resolvedResult.primaryHouse]
    : null;
  const resultHouseMeta = resolvedResult
    ? HOUSE_META[resolvedResult.primaryHouse]
    : null;
  const secondaryHouseMeta = resolvedResult
    ? HOUSE_META[resolvedResult.secondaryHouse]
    : null;
  const echoMeta = resolvedResult
    ? SYMBOL_ECHO_COPY[resolvedResult.symbolEcho as HouseQuizSymbolId]
    : null;

  return (
    <AnimatePresence>
      <motion.div
        key="house-quiz-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={motionTransition}
        onClick={handleDismiss}
        className="fixed inset-0 z-50 bg-stone-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Five Signets House Discovery Quiz"
      >
        <motion.div
          key="house-quiz-panel"
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
          transition={motionTransition}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FFFDF8] border border-amber-900/20 rounded-2xl shadow-2xl text-stone-900"
        >
          {/* Sticky Neutral Brass Header (flips to House accent only on Result) */}
          <div
            className="sticky top-0 z-10 px-5 sm:px-7 py-3.5 border-b backdrop-blur-sm flex items-center justify-between gap-3"
            style={
              stage === 'result' && resultHouseMeta
                ? {
                    backgroundColor: 'rgba(255, 253, 248, 0.96)',
                    borderBottomColor: `${resultHouseMeta.accentHex}33`,
                  }
                : {
                    backgroundColor: 'rgba(252, 248, 238, 0.96)',
                    borderBottomColor: 'rgba(146, 114, 52, 0.2)',
                  }
            }
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-wide text-amber-900/80 truncate">
                {stage === 'result' && mode === 'review'
                  ? 'Saved Explorer Match'
                  : mode === 'activation' && stage === 'result' && initialResult
                  ? 'Ready to Save Your Match'
                  : 'House Discovery · Neutral Compass'}
              </div>
              {stage === 'question' ? (
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-36 sm:w-48 h-1.5 rounded-full bg-amber-900/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#9A7B3E] transition-all duration-300 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono-nums text-xs font-semibold text-amber-900">
                    {questionIndex + 1} / {HOUSE_QUIZ_QUESTIONS.length}
                  </span>
                </div>
              ) : (
                <div className="text-xs text-stone-600 truncate">
                  {stage === 'intro' && '7 quick curiosities · About 2 minutes'}
                  {stage === 'tie' && 'Two bright sparks tied!'}
                  {stage === 'result' && resultHouseMeta && resultHouseMeta.name}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close House Discovery Quiz"
              className="w-10 h-10 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Main Body */}
          <div className="p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {/* INTRO */}
              {stage === 'intro' && (
                <motion.div
                  key="stage-intro"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={motionTransition}
                  className="space-y-6 text-center max-w-xl mx-auto py-3"
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/80 border border-amber-700/25 flex items-center justify-center shadow-xs">
                    <Compass className="w-8 h-8 text-[#8C6D32]" />
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-amber-900/80">
                      Five Houses · One Shared Vault
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                      Which Signet House Matches Your Spark?
                    </h2>
                    <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                      Every House solves mysteries in its own awesome way—and the strongest 5-player Quorums mix explorers from different Houses. Follow your curiosity through 7 quick choices!
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-left bg-[#FAF5EA] border border-amber-900/15 rounded-xl p-4 text-xs text-stone-700">
                    <div>
                      <div className="font-semibold text-stone-900">Visual &amp; Story</div>
                      <div className="mt-0.5 text-stone-600">Creatures, charms, and a mystery courtyard.</div>
                    </div>
                    <div>
                      <div className="font-semibold text-stone-900">No Wrong Answers</div>
                      <div className="mt-0.5 text-stone-600">All five Houses celebrate positive strengths.</div>
                    </div>
                    <div>
                      <div className="font-semibold text-stone-900">1 Free Switch</div>
                      <div className="mt-0.5 text-stone-600">Try another House once after saving if you wish.</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStage('question')}
                      className="min-h-[44px] px-6 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-xl shadow-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      Begin the 7 Curiosities
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {mode === 'activation' && onSkip && (
                      <button
                        type="button"
                        onClick={onSkip}
                        className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
                      >
                        Skip for now
                      </button>
                    )}
                  </div>

                  {isProducerView && (
                    <p className="text-[11px] text-amber-950/80 bg-amber-50 border border-amber-200/80 rounded-lg px-3.5 py-2 text-left">
                      <strong>Producer note:</strong> Prompts 1–3 use neutral antique-brass Alethiometer symbolism and a projective courtyard scene (no literal 1:1 House colors or tools), paired with subtle Kolb learning-style weights revealed only in Producer View.
                    </p>
                  )}
                </motion.div>
              )}

              {/* QUESTIONS 1–7 */}
              {stage === 'question' && currentQuestion && (
                <motion.div
                  key={`question-${currentQuestion.id}`}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
                  transition={motionTransition}
                  className="space-y-5"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-amber-900/85">
                      {currentQuestion.kicker}
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
                      {currentQuestion.prompt}
                    </h2>
                    {currentQuestion.subprompt && (
                      <p className="text-sm text-stone-600">{currentQuestion.subprompt}</p>
                    )}
                  </div>

                  {/* Q1: Illustrated Creature Plates (5-card neutral brass gallery) */}
                  {currentQuestion.kind === 'creatures' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {shuffledOptions.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        const broken = imgErrors[opt.id];
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`group text-left rounded-xl overflow-hidden border transition-all flex flex-col cursor-pointer min-h-[44px] ${
                              selected
                                ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/40 bg-amber-50/70'
                                : 'border-amber-900/20 bg-white hover:border-[#9A7B3E] hover:-translate-y-0.5 shadow-xs'
                            }`}
                          >
                            <div className="aspect-square w-full bg-[#F5EFE0] overflow-hidden border-b border-amber-900/15 flex items-center justify-center">
                              {opt.image && !broken ? (
                                <img
                                  src={opt.image}
                                  alt={`${opt.label} — ${opt.caption || ''}`}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setImgErrors((prev) => ({ ...prev, [opt.id]: true }))
                                  }
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2">
                                  <AlethiometerCharm
                                    symbolId={CREATURE_FALLBACK_CHARM[opt.id] || 'hourglass'}
                                    className="w-14 h-14"
                                  />
                                  <span className="text-[11px] font-medium text-amber-900/80">
                                    {CREATURE_FALLBACK_SUB[opt.id] || 'Curiosity'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="p-2.5 space-y-0.5">
                              <div className="text-xs font-bold text-stone-900 leading-tight">
                                {opt.label}
                              </div>
                              {opt.caption && (
                                <div className="text-[11px] text-stone-600 leading-snug">
                                  {opt.caption}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Q2: Projective Mystery Courtyard Scene */}
                  {currentQuestion.kind === 'mystery-scene' && (
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden border border-amber-900/20 bg-[#EFE8D6] aspect-video w-full shadow-xs">
                        {currentQuestion.sceneImage && !sceneImgError ? (
                          <img
                            src={currentQuestion.sceneImage}
                            alt={currentQuestion.sceneAlt || 'Misty twilight courtyard mystery scene'}
                            referrerPolicy="no-referrer"
                            onError={() => setSceneImgError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#F3EBD6] to-[#E6DCC3]">
                            <Compass className="w-10 h-10 text-[#8C6D32]" />
                            <p className="text-xs text-stone-700 max-w-md">
                              Imagine a misty twilight stone archway with an open blank journal, a tilted brass bell, green shoots rising through cracked stone, a distant beam of light, and footprints heading out of sight.
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        {shuffledOptions.map((opt) => {
                          const selected = answers[currentQuestion.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectOption(opt)}
                              className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                selected
                                  ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/35 bg-amber-50/80 text-stone-950'
                                  : 'border-amber-900/18 bg-white hover:border-[#9A7B3E] hover:bg-[#FAF5EA] text-stone-800'
                              }`}
                            >
                              <span className="leading-snug">{opt.label}</span>
                              <ArrowRight className="w-4 h-4 text-amber-800/60 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Q3: Brass Alethiometer Medallions */}
                  {currentQuestion.kind === 'brass-dial' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {shuffledOptions.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        const sym = opt.symbolId as
                          | 'hourglass'
                          | 'keyhole'
                          | 'candle'
                          | 'bell'
                          | 'knot';
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`p-4 rounded-xl border transition-all flex flex-col items-center text-center gap-2 cursor-pointer min-h-[44px] ${
                              selected
                                ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/40 bg-amber-50/75'
                                : 'border-amber-900/20 bg-white hover:border-[#9A7B3E] hover:-translate-y-0.5 shadow-xs'
                            }`}
                          >
                            <AlethiometerCharm symbolId={sym} className="w-16 h-16" />
                            <div>
                              <div className="text-xs font-bold text-stone-900">{opt.label}</div>
                              {opt.caption && (
                                <div className="text-[11px] text-stone-600 mt-0.5">{opt.caption}</div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Q6: Field Notebook Sepia Sketches */}
                  {currentQuestion.kind === 'notebook-sketch' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {shuffledOptions.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        const sketch = opt.sketchId || 'spark';
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`p-3.5 rounded-xl border transition-all flex flex-col items-center text-center gap-2 cursor-pointer min-h-[44px] ${
                              selected
                                ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/40 bg-amber-50/75'
                                : 'border-amber-900/20 bg-white hover:border-[#9A7B3E] hover:-translate-y-0.5 shadow-xs'
                            }`}
                          >
                            <NotebookSketch sketchId={sketch} className="w-16 h-16" />
                            <div>
                              <div className="text-xs font-bold text-stone-900">{opt.label}</div>
                              {opt.caption && (
                                <div className="text-[11px] text-stone-600 mt-0.5">{opt.caption}</div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Q4 & Q5: Story Scenarios */}
                  {currentQuestion.kind === 'scenario' && (
                    <div className="space-y-2.5">
                      {shuffledOptions.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`w-full min-h-[52px] text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 cursor-pointer ${
                              selected
                                ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/35 bg-amber-50/80 text-stone-950'
                                : 'border-amber-900/18 bg-white hover:border-[#9A7B3E] hover:bg-[#FAF5EA] text-stone-800'
                            }`}
                          >
                            <span className="leading-snug">{opt.label}</span>
                            <ArrowRight className="w-4 h-4 text-amber-800/60 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Q7: Trait Pair Tiles */}
                  {currentQuestion.kind === 'trait-pair' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {shuffledOptions.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`min-h-[64px] text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                              selected
                                ? 'border-[#9A7B3E] ring-2 ring-[#9A7B3E]/35 bg-amber-50/80'
                                : 'border-amber-900/20 bg-white hover:border-[#9A7B3E] hover:bg-[#FAF5EA]'
                            }`}
                          >
                            <div>
                              <div className="text-sm font-bold text-stone-900">{opt.label}</div>
                              {opt.caption && (
                                <div className="text-xs text-stone-600 mt-0.5">{opt.caption}</div>
                              )}
                            </div>
                            <Sparkles className="w-4 h-4 text-[#9A7B3E] shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Footer Controls */}
                  <div className="flex items-center justify-between pt-3 border-t border-amber-900/12">
                    <button
                      type="button"
                      onClick={() => {
                        if (questionIndex === 0) setStage('intro');
                        else setQuestionIndex((prev) => prev - 1);
                      }}
                      className="min-h-[44px] px-3.5 py-2 text-xs font-semibold text-stone-600 hover:text-stone-950 hover:bg-stone-100 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back
                    </button>

                    <span className="text-xs text-stone-500">
                      Tap a choice to move ahead
                    </span>
                  </div>
                </motion.div>
              )}

              {/* DUAL-SPARK TIEBREAKER */}
              {stage === 'tie' && pendingScored && (
                <motion.div
                  key="stage-tie"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={motionTransition}
                  className="space-y-5 max-w-xl mx-auto text-center py-2"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-amber-900">
                      A Rare Dual-Spark Tie!
                    </div>
                    <h2 className="font-display text-2xl font-bold text-stone-900">
                      Your curiosity shines equally bright in these Houses.
                    </h2>
                    <p className="text-sm text-stone-600">
                      Which strength sounds most like the adventure role you want to lead first? (The other stays saved as your bonus spark!)
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {pendingScored.tiedHouses.map((hId) => {
                      const meta = HOUSE_META[hId];
                      const profile = HOUSE_QUIZ_PROFILES[hId];
                      return (
                        <button
                          key={hId}
                          type="button"
                          onClick={() => handleResolveTie(hId)}
                          className={`p-4 rounded-xl border-2 transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col gap-2.5 ${meta.softBg} ${meta.borderClass}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center shrink-0"
                              style={{ borderColor: meta.accentHex }}
                            >
                              <HouseSymbol house={hId} className="w-6 h-6" color={meta.accentHex} />
                            </span>
                            <div>
                              <div className="text-sm font-bold text-stone-900">{meta.name}</div>
                              <div className="text-[11px] font-medium text-stone-600">
                                {meta.title}
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-stone-700 leading-relaxed">
                            {profile.strengths[0]}
                          </p>
                          <span
                            className="text-xs font-semibold mt-auto inline-flex items-center gap-1"
                            style={{ color: meta.accentHex }}
                          >
                            Choose {meta.name}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* CELEBRATORY HOUSE REVEAL */}
              {stage === 'result' &&
                resolvedResult &&
                resultProfile &&
                resultHouseMeta &&
                secondaryHouseMeta && (
                  <motion.div
                    key={`stage-result-${resolvedResult.primaryHouse}`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
                    transition={motionTransition}
                    className="space-y-5"
                  >
                    {/* House Crest Hero */}
                    <div
                      className={`rounded-2xl border p-6 text-center space-y-3 ${resultHouseMeta.softBg} ${resultHouseMeta.borderClass}`}
                    >
                      <div
                        className="w-20 h-20 mx-auto rounded-2xl bg-white border-2 flex items-center justify-center shadow-sm"
                        style={{ borderColor: resultHouseMeta.accentHex }}
                      >
                        <HouseSymbol
                          house={resolvedResult.primaryHouse}
                          className="w-12 h-12"
                          color={resultHouseMeta.accentHex}
                        />
                      </div>

                      <div className="space-y-1">
                        <div
                          className="text-xs font-semibold tracking-wide"
                          style={{ color: resultHouseMeta.accentHex }}
                        >
                          {mode === 'activation' && initialResult
                            ? 'Your Preview Match Is Ready!'
                            : 'Your Signet House Match'}
                        </div>
                        <h2 className="font-display text-3xl font-bold text-stone-900">
                          {resultHouseMeta.name}
                        </h2>
                        <div className="text-xs font-medium text-stone-600 italic">
                          {resultHouseMeta.title} · “{resultHouseMeta.motto}”
                        </div>
                      </div>

                      <p className="text-sm sm:text-base font-medium text-stone-800 max-w-lg mx-auto leading-relaxed">
                        {resultProfile.headline}
                      </p>

                      {echoMeta && (
                        <p className="text-xs text-stone-700 bg-white/80 border border-black/10 rounded-xl px-4 py-2.5 max-w-lg mx-auto leading-relaxed">
                          <strong className="text-stone-900">{echoMeta.name}:</strong>{' '}
                          {echoMeta.echoLine}
                        </p>
                      )}
                    </div>

                    {/* Strengths + Secondary Spark */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5">
                        <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-600" />
                          Your Brightest Strengths
                        </div>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700">
                          {resultProfile.strengths.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5">
                        <div className="text-xs font-bold text-stone-900">
                          Also Strong In
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${secondaryHouseMeta.softBg} ${secondaryHouseMeta.borderClass}`}
                          >
                            <HouseSymbol
                              house={resolvedResult.secondaryHouse}
                              className="w-6 h-6"
                              color={secondaryHouseMeta.accentHex}
                            />
                          </span>
                          <div>
                            <div className="text-sm font-bold text-stone-900">
                              {secondaryHouseMeta.name}
                            </div>
                            <div className="text-xs text-stone-600">
                              {HOUSE_QUIZ_PROFILES[resolvedResult.secondaryHouse].strengthShort}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dream Quorum Teamwork Tips */}
                    <div className="bg-emerald-50/75 border border-emerald-200 rounded-xl p-4 sm:p-5 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                        <Users className="w-4 h-4 text-emerald-700 shrink-0" />
                        Build Your Dream Quorum (5 Players)
                      </div>
                      <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                        {resultProfile.quorumHint}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {resultProfile.quorumPartners.map((partner) => {
                          const pMeta = HOUSE_META[partner.house];
                          return (
                            <div
                              key={partner.house}
                              className="bg-white border border-emerald-900/12 rounded-lg px-3 py-2.5 flex items-start gap-2.5"
                            >
                              <span
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${pMeta.softBg} ${pMeta.borderClass}`}
                              >
                                <HouseSymbol
                                  house={partner.house}
                                  className="w-4 h-4"
                                  color={pMeta.accentHex}
                                />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-stone-900">
                                  Team up with {pMeta.name}
                                </div>
                                <div className="text-[11px] text-stone-600 leading-snug mt-0.5">
                                  {partner.why}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="text-[11px] font-medium text-emerald-900/90 pt-0.5">
                        Every House brings something special—the best Quorums mix different styles!
                      </div>
                    </div>

                    {/* Switch Policy Notice */}
                    <div className="text-xs text-stone-600 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                      {mode === 'review' && initialResult?.switchUsed ? (
                        <span>
                          You have used your one free House switch, so your House crest is now permanently locked in your Explorer Ledger.
                        </span>
                      ) : (
                        <span>
                          After saving your quiz House, you get <strong>one free House switch</strong> in your Explorer Ledger—after that, your House locks so Quorums stay balanced.
                        </span>
                      )}
                    </div>

                    {/* Producer-Only Kolb Pedagogy Note */}
                    {isProducerView && (
                      <div className="text-[11px] text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                        <strong>Producer note:</strong> {resultProfile.kolbProducerNote}
                      </div>
                    )}

                    {saveError && (
                      <div className="text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                        {saveError}
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      {mode === 'guest' && (
                        <>
                          <button
                            type="button"
                            onClick={handleRetake}
                            className="min-h-[44px] px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 border border-stone-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Retake Preview
                          </button>
                          <button
                            type="button"
                            onClick={handleGuestSaveAndSignIn}
                            className="min-h-[44px] px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-xl shadow-xs inline-flex items-center gap-2 cursor-pointer"
                          >
                            Save to My Account (Sign In)
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {mode === 'activation' && (
                        <>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleRetake}
                              disabled={saving}
                              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 border border-stone-200 rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Retake Quiz
                            </button>
                            {onSkip && (
                              <button
                                type="button"
                                onClick={onSkip}
                                disabled={saving}
                                className="min-h-[44px] px-3 py-2 text-xs font-medium text-stone-500 hover:text-stone-900 rounded-xl cursor-pointer disabled:opacity-50"
                              >
                                Skip for now
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleCommit}
                            disabled={saving}
                            className="min-h-[44px] px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs inline-flex items-center gap-2 cursor-pointer"
                          >
                            {saving ? 'Saving...' : `Save My ${resultHouseMeta.name} & Begin`}
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {mode === 'review' && (
                        <div className="w-full flex items-center justify-end">
                          <button
                            type="button"
                            onClick={onClose}
                            className="min-h-[44px] px-5 py-2.5 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold rounded-xl cursor-pointer"
                          >
                            Back to Explorer Ledger
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

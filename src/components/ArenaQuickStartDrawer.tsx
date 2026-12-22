import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowLeftRight, Lock, RotateCw, Trophy } from 'lucide-react';
import {
  QUICK_START_CONTENT,
  QUICK_START_LANG_ORDER,
  type QuickStartLang,
} from '../data/arenaQuickStart';

interface ArenaQuickStartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const STORAGE_KEY = 'five_signets_quickstart_lang';

function getInitialLang(): QuickStartLang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as QuickStartLang | null;
    if (saved && QUICK_START_LANG_ORDER.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return 'en';
}

export const ArenaQuickStartDrawer: React.FC<ArenaQuickStartDrawerProps> = ({ open, onClose }) => {
  const [lang, setLang] = useState<QuickStartLang>(getInitialLang);

  const handleSelectLang = (next: QuickStartLang) => {
    setLang(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const copy = QUICK_START_CONTENT[lang];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Subtle click-to-close backdrop (light on desktop so table stays clearly visible) */}
          <motion.div
            key="quickstart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-stone-950/35 lg:bg-stone-950/15"
            aria-hidden="true"
          />

          {/* Right-side slide-in drawer */}
          <motion.aside
            key="quickstart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={copy.title}
            lang={copy.htmlLang}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white border-l border-emerald-900/15 shadow-2xl flex flex-col"
          >
            {/* Header + 5 Language Tabs */}
            <div className="px-5 pt-5 pb-3 border-b border-stone-200 space-y-3 shrink-0 bg-emerald-50/45">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold text-stone-900 leading-tight">{copy.title}</h2>
                  <p className="text-xs text-stone-600 leading-relaxed">{copy.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={copy.closeLabel}
                  className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Language Segmented Tabs: EN | FR | JA | ES | PT-BR (No Russian) */}
              <div
                className="flex items-center gap-1 overflow-x-auto pb-0.5"
                role="tablist"
                aria-label="Quick start language"
              >
                {QUICK_START_LANG_ORDER.map((code) => {
                  const item = QUICK_START_CONTENT[code];
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectLang(code)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-emerald-900 text-white shadow-xs'
                          : 'bg-white/90 text-stone-700 hover:bg-emerald-100/70 border border-stone-200'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Kid-Friendly Guide Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {/* Win Goal */}
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3">
                <Trophy className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-amber-900">{copy.goalLabel}</div>
                  <p className="text-sm text-stone-800 font-medium leading-snug">{copy.goalText}</p>
                </div>
              </div>

              {/* 5 Fast Steps */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-stone-600">{copy.stepsHeading}</h3>
                <ol className="divide-y divide-stone-200 border border-stone-200 rounded-xl bg-stone-50/50">
                  {copy.steps.map((step) => (
                    <li key={step.number} className="px-4 py-3.5 flex items-start gap-3">
                      <span className="w-7 h-7 rounded-full bg-emerald-900 text-white text-xs font-mono-nums font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {step.number}
                      </span>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-bold text-stone-900">{step.title}</span>
                          {step.tag && (
                            <span className="text-[11px] font-semibold text-[#B82867]">· {step.tag}</span>
                          )}
                        </div>
                        <p className="text-xs text-stone-700 leading-relaxed">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Quick Status Guide: Exerted vs. Sealed Shut */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-stone-600">{copy.statusHeading}</h3>
                <div className="space-y-2">
                  <div className="rounded-xl border border-amber-200/90 bg-amber-50/50 px-3.5 py-2.5 flex items-start gap-2.5">
                    <RotateCw className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-stone-900">{copy.statuses[0].label}</div>
                      <p className="text-xs text-stone-700 leading-relaxed">{copy.statuses[0].meaning}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-rose-200/90 bg-rose-50/55 px-3.5 py-2.5 flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-rose-950">{copy.statuses[1].label}</div>
                      <p className="text-xs text-stone-700 leading-relaxed">{copy.statuses[1].meaning}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trade Tip */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-3 flex items-start gap-2.5">
                <ArrowLeftRight className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-sky-950">{copy.tradeTitle}</div>
                  <p className="text-xs text-stone-700 leading-relaxed">{copy.tradeBody}</p>
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="px-5 py-4 border-t border-stone-200 bg-stone-50 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                {copy.doneButton}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Copy,
  Check,
  ShieldAlert,
  Lock,
  Database,
  Share2,
} from 'lucide-react';

interface ReadinessItem {
  id: string;
  title: string;
  subline: string;
}

interface ReadinessCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  accent: {
    headerBg: string;
    border: string;
    badge: string;
    iconColor: string;
  };
  items: ReadinessItem[];
}

const STORAGE_KEY = 'five_signets_coppa_readiness_v1';

const READINESS_CATEGORIES: ReadinessCategory[] = [
  {
    id: 'consent-age',
    title: 'Parental Consent & Age Screening',
    icon: <Lock className="w-4 h-4" />,
    accent: {
      headerBg: 'bg-amber-50/75 hover:bg-amber-50',
      border: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-900',
      iconColor: 'text-amber-700',
    },
    items: [
      {
        id: 'neutral-age-screen',
        title: 'Implement neutral age-screening',
        subline:
          'Separate under-13 players from teen/adult flows before collecting any persistent identifiers or emails.',
      },
      {
        id: 'direct-parent-notices',
        title: 'Deliver direct parent notices prior to collection',
        subline:
          "Clearly explain what data is collected, how it's used inside Signets & Seals, and how to revoke consent.",
      },
      {
        id: 'vpc-onboarding',
        title: 'Wire Verifiable Parental Consent (VPC) into onboarding',
        subline:
          'Use privacy-preserving verification layers (e.g., TruAnon) so raw ID documents are never hoarded by the game.',
      },
      {
        id: 'separate-social-consent',
        title: 'Separate consent for social features',
        subline:
          'Require explicit opt-in before enabling public chat, cross-Quorum invites, or Archive-level Charter Splits for minors.',
      },
    ],
  },
  {
    id: 'retention-deletion',
    title: 'Data Retention & Deletion',
    icon: <Database className="w-4 h-4" />,
    accent: {
      headerBg: 'bg-sky-50/75 hover:bg-sky-50',
      border: 'border-sky-200',
      badge: 'bg-sky-100 text-sky-900',
      iconColor: 'text-sky-700',
    },
    items: [
      {
        id: 'written-retention-schedule',
        title: 'Maintain a written data retention & deletion schedule',
        subline:
          'Document exactly how long gameplay logs, Seal Chamber session data, and chat histories are kept—and delete automatically once purpose ends.',
      },
      {
        id: 'parent-access-deletion',
        title: 'Build one-click parent access & deletion workflows',
        subline:
          "Allow parents to review, export, or permanently wipe a child's profile, Vault progress, and replay logs without friction.",
      },
      {
        id: 'group-pod-minimization',
        title: 'Enforce data minimization in group pods',
        subline:
          'Avoid storing unnecessary PII for Quorum (5), Chapter (15), Circle (50), or Archive (150) rosters—use anonymized internal IDs.',
      },
    ],
  },
  {
    id: 'third-party-boundaries',
    title: 'Third-Party Disclosures & Boundaries',
    icon: <Share2 className="w-4 h-4" />,
    accent: {
      headerBg: 'bg-violet-50/75 hover:bg-violet-50',
      border: 'border-violet-200',
      badge: 'bg-violet-100 text-violet-900',
      iconColor: 'text-violet-700',
    },
    items: [
      {
        id: 'split-third-party-sharing',
        title: 'Split integral vs. non-integral third-party sharing',
        subline:
          'Gate analytics, crash reporting, external comms, marketing, and AI model training behind separate opt-in consent.',
      },
      {
        id: 'audit-sdks-websockets',
        title: 'Audit all SDKs, WebSockets, and ad/monetization hooks',
        subline:
          'Confirm no third-party trackers, Wax Shard payment processors, or replay exporters silently harvest under-13 identifiers.',
      },
      {
        id: 'publish-disclosure-roster',
        title: 'Publish a plain-language third-party disclosure roster',
        subline:
          'List every external vendor receiving player data and bind them to strict confidentiality and deletion obligations.',
      },
    ],
  },
];

const ALL_ITEMS = READINESS_CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({ ...item, category: cat.title }))
);

function loadStoredChecks(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const safe: Record<string, boolean> = {};
      for (const item of ALL_ITEMS) {
        if (parsed[item.id] === true) safe[item.id] = true;
      }
      return safe;
    }
  } catch {
    // Ignore storage read errors in restricted iframe/private browsing contexts
  }
  return {};
}

export const CoppaReadinessChecklist: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => loadStoredChecks());
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'consent-age': true,
    'retention-deletion': true,
    'third-party-boundaries': true,
  });
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const [fallbackText, setFallbackText] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Ignore storage write errors in restricted iframe/private browsing contexts
    }
  }, [checked]);

  const completedCount = useMemo(
    () => ALL_ITEMS.filter((item) => checked[item.id]).length,
    [checked]
  );
  const totalCount = ALL_ITEMS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const uncheckedMarkdown = useMemo(() => {
    const lines: string[] = ['# Producer COPPA Readiness — Remaining Tasks', ''];
    for (const cat of READINESS_CATEGORIES) {
      const remaining = cat.items.filter((item) => !checked[item.id]);
      if (remaining.length === 0) continue;
      lines.push(`## ${cat.title}`);
      for (const item of remaining) {
        lines.push(`- [ ] **${item.title}** — ${item.subline}`);
      }
      lines.push('');
    }
    return lines.join('\n').trim();
  }, [checked]);

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
    setCopyStatus('idle');
    setFallbackText('');
  };

  const toggleCategory = (catId: string) => {
    setExpanded((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleReset = () => {
    setChecked({});
    setCopyStatus('idle');
    setFallbackText('');
  };

  const handleCopyUnchecked = async () => {
    if (completedCount === totalCount) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(uncheckedMarkdown);
        setCopyStatus('copied');
        setFallbackText('');
        window.setTimeout(() => setCopyStatus('idle'), 2400);
        return;
      }
    } catch {
      // Fallback below when clipboard permissions are blocked in preview
    }
    setFallbackText(uncheckedMarkdown);
    setCopyStatus('fallback');
  };

  return (
    <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
      {/* Header + Progress Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
            Interactive Launch Tracker · Saved Locally
          </div>
          <h2 className="text-xl font-bold text-stone-900">
            Producer COPPA Readiness Checklist
          </h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Work through each guardrail before shipping Signets &amp; Seals features to mixed-age or under-13
            audiences. Progress persists automatically in your browser.
          </p>
        </div>

        <div className="min-w-[210px] rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-emerald-950">Readiness</span>
            <span className="font-mono-nums font-bold text-emerald-800">
              {completedCount} / {totalCount} Ready
            </span>
          </div>
          <div
            className="h-2 w-full rounded-full bg-emerald-200/70 overflow-hidden"
            role="progressbar"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-label="COPPA Readiness progress"
          >
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Concise Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3.5 py-2.5 text-[11px] text-amber-950 flex items-start gap-2 leading-relaxed">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>System-design guidance only:</strong> This checklist is practical engineering and product guidance,
          not formal legal advice. Confirm requirements with qualified privacy counsel prior to launch.
        </span>
      </div>

      {/* Collapsible Category Sections */}
      <div className="space-y-3">
        {READINESS_CATEGORIES.map((category) => {
          const isOpen = Boolean(expanded[category.id]);
          const catDone = category.items.filter((i) => checked[i.id]).length;
          return (
            <div
              key={category.id}
              className={`rounded-xl border ${category.accent.border} overflow-hidden`}
            >
              <button
                type="button"
                onClick={() => toggleCategory(category.id)}
                aria-expanded={isOpen}
                className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${category.accent.headerBg}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
                  )}
                  <span className={`shrink-0 ${category.accent.iconColor}`}>{category.icon}</span>
                  <span className="text-sm font-bold text-stone-900 truncate">{category.title}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-mono-nums font-bold shrink-0 ${category.accent.badge}`}
                >
                  {catDone} / {category.items.length}
                </span>
              </button>

              {isOpen && (
                <div className="p-3 sm:p-4 bg-white space-y-2 border-t border-stone-100">
                  {category.items.map((item) => {
                    const isDone = Boolean(checked[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`w-full text-left rounded-xl border p-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-emerald-50/65 border-emerald-200'
                            : 'bg-stone-50/55 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {isDone ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <div
                            className={`text-xs font-bold ${
                              isDone
                                ? 'text-emerald-950 line-through decoration-emerald-600/60'
                                : 'text-stone-900'
                            }`}
                          >
                            {item.title}
                          </div>
                          <p className="text-[11px] text-stone-600 leading-relaxed">{item.subline}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          disabled={completedCount === 0}
          className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Checklist
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {copyStatus === 'copied' && (
            <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Unchecked tasks copied
            </span>
          )}
          <button
            type="button"
            onClick={handleCopyUnchecked}
            disabled={completedCount === totalCount}
            className="px-4 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] disabled:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:cursor-default"
          >
            {completedCount === totalCount ? (
              <>
                <Check className="w-3.5 h-3.5" />
                All 10 Ready
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Unchecked Items ({totalCount - completedCount})
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preview-safe clipboard fallback */}
      {copyStatus === 'fallback' && fallbackText && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-stone-700">
            <span>Clipboard blocked in preview — select and copy below:</span>
            <button
              type="button"
              onClick={() => {
                setCopyStatus('idle');
                setFallbackText('');
              }}
              className="text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              Close
            </button>
          </div>
          <textarea
            readOnly
            value={fallbackText}
            rows={6}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-lg border border-stone-300 bg-white p-2 text-[11px] font-mono text-stone-800"
          />
        </div>
      )}
    </div>
  );
};

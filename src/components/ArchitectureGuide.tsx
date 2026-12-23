import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Scale,
  AlertCircle,
  CheckCircle2,
  GitBranch,
  HelpCircle,
} from 'lucide-react';
import {
  CODEBASE_SNAPSHOT,
  COMPARISON_ROWS,
  CTO_FAQS,
  PILLARS,
  ROADMAP_PHASES,
  type ArchitecturePillarId,
  type ComparisonRow,
  type RoadmapPhase,
} from '../data/architectureBrief';
import { ArchitectureShiftDiagram } from './ArchitectureShiftDiagram';
import { ArchitectureCardsRollout } from './ArchitectureCardsRollout';

interface ArchitectureGuideProps {
  onNavigate?: (section: 'guilds' | 'security' | 'guide' | 'arena' | 'atlas') => void;
}

type ArchitectureSubTab = 'scaling' | 'cards-rollout';
type MatrixViewMode = 'target' | 'compare_all';

function getTodayStatusTone(status: string): string {
  const s = status.toLowerCase();
  if (s.includes('built')) return 'text-emerald-800';
  if (s.includes('foundation') || s.includes('partial') || s.includes('single')) return 'text-amber-800';
  return 'text-rose-800';
}

export const ArchitectureGuide: React.FC<ArchitectureGuideProps> = ({ onNavigate }) => {
  const [activeArchTab, setActiveArchTab] = useState<ArchitectureSubTab>('scaling');
  const [selectedPillar, setSelectedPillar] = useState<ArchitecturePillarId>('all');
  const [matrixMode, setMatrixMode] = useState<MatrixViewMode>('compare_all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>('infra-authority');
  const [activePhaseId, setActivePhaseId] = useState<RoadmapPhase['id']>('phase1');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-rewrite');

  const visibleRows = useMemo<ComparisonRow[]>(() => {
    if (selectedPillar === 'all') return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter((row) => row.pillar === selectedPillar);
  }, [selectedPillar]);

  const activePillarMeta = useMemo(
    () => PILLARS.find((p) => p.id === selectedPillar) ?? null,
    [selectedPillar]
  );

  const activePhase = useMemo(
    () => ROADMAP_PHASES.find((p) => p.id === activePhaseId) ?? ROADMAP_PHASES[0],
    [activePhaseId]
  );

  const toggleRow = (id: string) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="space-y-6">
      {/* Architecture Sub-Tab Bar */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl px-4 sm:px-5 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-emerald-50 border border-emerald-200/70"
          role="tablist"
          aria-label="Architecture sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeArchTab === 'scaling'}
            onClick={() => setActiveArchTab('scaling')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArchTab === 'scaling'
                ? 'bg-[#D1357A] text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Scaling Brief
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeArchTab === 'cards-rollout'}
            onClick={() => setActiveArchTab('cards-rollout')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeArchTab === 'cards-rollout'
                ? 'bg-[#D1357A] text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Cards, Prizes &amp; Rollout
          </button>
        </div>

        <div className="text-xs text-stone-600">
          {activeArchTab === 'scaling'
            ? 'Technical scaling path · 30 cards to 500+ / 2,000+ TCG class'
            : 'Card ecosystem · 25% × 4 promo model · Prizes & partner rollout'}
        </div>
      </div>

      {activeArchTab === 'cards-rollout' ? (
        <ArchitectureCardsRollout onNavigate={onNavigate} />
      ) : (
        <>
          {/* Executive Hero Banner */}
          <div className="bg-gradient-to-br from-white via-emerald-50/45 to-stone-50 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 shadow-md shadow-emerald-950/10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <Layers className="w-4 h-4 shrink-0" />
              CTO &amp; Stakeholder Scaling Brief · Five Signets Framework
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
              Expanding Five Signets from 30 Cards to a Live 500+ Card TCG
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed max-w-2xl">
              <strong>Executive solve: do not rewrite the foundation—harden the boundaries.</strong> Five Signets
              already isolates a pure, deterministic rules engine and caps social complexity with Dunbar pods
              (5 / 15 / 50 / 150). Moving to <strong>100K–1M MAU and 500+ cards</strong> requires four targeted
              investments: a richer card DSL, server-authoritative WebSocket scaling, versioned live-ops and economy
              ledgers, and automated balance testing.
            </p>
          </div>

          {onNavigate && (
            <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('security')}
                className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Review Safety &amp; COPPA Layer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guilds')}
                className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inspect Dunbar Pods (150 Cap)
              </button>
            </div>
          )}
        </div>

        {/* Verified Codebase Snapshot Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-5 border-t border-emerald-900/10">
          {CODEBASE_SNAPSHOT.map((stat) => (
            <div key={stat.label} className="space-y-0.5">
              <div className="text-xs font-medium text-stone-600">{stat.label}</div>
              <div className="font-mono-nums text-2xl font-bold text-stone-900">{stat.value}</div>
              <div className="text-[11px] text-stone-500 leading-snug">{stat.note}</div>
            </div>
          ))}
        </div>

        {/* Concise Scope Note + 2,000+ Card Ceiling Callout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          <div className="rounded-xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
            <Scale className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Scope &amp; benchmark note:</strong> “Today” values reflect verified counts in this repository.
              Phase targets (100K–1M MAU, 500+ cards) are architectural readiness benchmarks—not cost quotes, SLAs, or
              guarantees.
            </span>
          </div>

          <div className="rounded-xl border border-sky-200/90 bg-sky-50/70 px-4 py-3 text-xs text-sky-950 flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <span>
              <strong>Ceiling note — scaling to 2,000+ cards:</strong> Reaches <em>Lorcana</em> / <em>MTG</em> class
              where the bottleneck shifts from server throughput to <strong>combinatorial QA</strong>: continuous-effect
              layer ordering, seasonal format rotation, pairwise interaction fuzzing, and incremental set streaming.
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Comparison Matrix */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="px-6 py-5 border-b border-stone-200 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-xs font-semibold text-emerald-800">
                Interactive Gap Analysis · Click Any Row for Risk, Solve &amp; Trade-Off
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
                Architecture Comparison Matrix
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                {activePillarMeta
                  ? activePillarMeta.headline
                  : 'Candid side-by-side view of Five Signets today versus the target 500+ card platform and 2,000+ card enterprise TCG class.'}
              </p>
            </div>

            {/* Column Mode Switch */}
            <div
              className="inline-flex items-center p-1 rounded-lg bg-stone-100 border border-stone-200 shrink-0"
              role="tablist"
              aria-label="Comparison matrix columns"
            >
              <button
                type="button"
                role="tab"
                aria-selected={matrixMode === 'target'}
                onClick={() => setMatrixMode('target')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  matrixMode === 'target'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Today vs. Target
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={matrixMode === 'compare_all'}
                onClick={() => setMatrixMode('compare_all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  matrixMode === 'compare_all'
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Include 2,000+ TCG Class
              </button>
            </div>
          </div>

          {/* Pillar Segmented Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter scaling pillars">
            <button
              type="button"
              role="tab"
              aria-selected={selectedPillar === 'all'}
              onClick={() => setSelectedPillar('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedPillar === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
              }`}
            >
              All Pillars ({COMPARISON_ROWS.length})
            </button>
            {PILLARS.map((pillar) => {
              const count = COMPARISON_ROWS.filter((r) => r.pillar === pillar.id).length;
              const isSelected = selectedPillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPillar(pillar.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-900 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                  }`}
                >
                  {pillar.shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-stone-50/90 border-b border-stone-200 text-xs font-semibold text-stone-700">
                <th className="py-3.5 px-5 w-[22%]">Capability</th>
                <th className="py-3.5 px-4 w-[26%]">Five Signets Today</th>
                <th className="py-3.5 px-4 w-[26%]">Target · 100K–1M MAU (500+ Cards)</th>
                {matrixMode === 'compare_all' && (
                  <th className="py-3.5 px-4 w-[26%]">Lorcana / MTG Class (2,000+ Cards)</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              {visibleRows.map((row) => {
                const isExpanded = expandedRowId === row.id;
                const pillarName = PILLARS.find((p) => p.id === row.pillar)?.shortLabel ?? row.pillar;
                const colSpan = matrixMode === 'compare_all' ? 4 : 3;

                return (
                  <React.Fragment key={row.id}>
                    <tr
                      onClick={() => toggleRow(row.id)}
                      className={`cursor-pointer transition-colors align-top ${
                        isExpanded ? 'bg-emerald-50/45' : 'hover:bg-stone-50/80'
                      }`}
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="text-sm font-semibold text-stone-900 leading-snug">
                              {row.capability}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              {pillarName} · <span className="font-mono-nums">{row.phaseRef}</span>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 leading-relaxed text-stone-700">
                        <div className={`font-semibold mb-1 ${getTodayStatusTone(row.todayStatus)}`}>
                          {row.todayStatus}
                        </div>
                        <p>{row.todayDetail}</p>
                      </td>

                      <td className="py-4 px-4 leading-relaxed text-stone-700">
                        <div className="font-semibold text-emerald-900 mb-1">{row.targetStatus}</div>
                        <p>{row.targetDetail}</p>
                      </td>

                      {matrixMode === 'compare_all' && (
                        <td className="py-4 px-4 leading-relaxed text-stone-600">
                          <div className="font-semibold text-stone-800 mb-1">Enterprise Reference</div>
                          <p>{row.enterpriseDetail}</p>
                        </td>
                      )}
                    </tr>

                    {isExpanded && (
                      <tr className="bg-stone-50/80">
                        <td colSpan={colSpan} className="px-5 py-4 border-t border-emerald-900/10">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs leading-relaxed">
                            <div className="space-y-1">
                              <div className="font-semibold text-rose-900">Why CTOs Worry</div>
                              <p className="text-stone-700">{row.ctoRisk}</p>
                            </div>
                            <div className="space-y-1">
                              <div className="font-semibold text-emerald-900">Recommended Solve</div>
                              <p className="text-stone-700">{row.solve}</p>
                            </div>
                            <div className="space-y-1">
                              <div className="font-semibold text-amber-900">Engineering Trade-Off</div>
                              <p className="text-stone-700">{row.tradeOff}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Architecture Shift Diagram */}
      <ArchitectureShiftDiagram />

      {/* Interactive Phased Expansion Roadmap */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <GitBranch className="w-4 h-4 shrink-0" />
            Sequenced Execution · Pay for Scale Only When Justified
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            Phased Expansion Roadmap
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Each phase unlocks a concrete scale ceiling and retires a specific failure mode before committing to heavier
            infrastructure or team overhead.
          </p>
        </div>

        {/* Phase Selector Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Roadmap phases">
          {ROADMAP_PHASES.map((phase) => {
            const isActive = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActivePhaseId(phase.id)}
                className={`text-left rounded-xl p-4 border transition-colors cursor-pointer space-y-1.5 ${
                  isActive
                    ? phase.isCeilingNote
                      ? 'bg-sky-900 border-sky-900 text-white'
                      : 'bg-emerald-900 border-emerald-900 text-white'
                    : 'bg-stone-50/70 border-stone-200 text-stone-900 hover:bg-stone-100'
                }`}
              >
                <div
                  className={`text-[11px] font-mono-nums font-semibold ${
                    isActive ? 'text-emerald-100' : 'text-stone-500'
                  }`}
                >
                  {phase.index} · {phase.cardBand}
                </div>
                <div className="text-sm font-bold leading-snug">{phase.title}</div>
                <div
                  className={`text-xs font-mono-nums ${
                    isActive ? 'text-white/85' : 'text-stone-600'
                  }`}
                >
                  {phase.scaleBand}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Phase Detail Panel */}
        <div
          className={`rounded-xl border p-5 sm:p-6 space-y-5 ${
            activePhase.isCeilingNote
              ? 'border-sky-200 bg-sky-50/50'
              : 'border-stone-200 bg-stone-50/60'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-medium text-stone-600 font-mono-nums">
                {activePhase.index} · {activePhase.horizon} · {activePhase.scaleBand} · {activePhase.cardBand}
              </div>
              <h3 className="text-xl font-bold text-stone-900">{activePhase.title}</h3>
              <p className="text-sm text-stone-700 leading-relaxed">{activePhase.objective}</p>
            </div>
            <div className="text-xs text-stone-700 max-w-xs space-y-0.5">
              <div className="font-semibold text-stone-900">Primary Risk Retired</div>
              <p className="leading-relaxed">{activePhase.riskRetired}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-200/90">
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-stone-900">Key Engineering Deliverables</h4>
              <ul className="space-y-2 text-xs text-stone-700 leading-relaxed">
                {activePhase.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold shrink-0 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-stone-900">Measurable Exit Criteria</h4>
              <ul className="space-y-2 text-xs text-stone-700 leading-relaxed">
                {activePhase.exitCriteria.map((criterion) => (
                  <li key={criterion} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{criterion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTO Objection & Trade-Off FAQ */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="px-6 py-5 border-b border-stone-200 space-y-1">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 shrink-0" />
            Direct Answers for Technical Due Diligence
          </div>
          <h2 className="text-xl font-bold text-stone-900">Common Stakeholder Objections</h2>
        </div>

        <div className="divide-y divide-stone-200">
          {CTO_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className={isOpen ? 'bg-emerald-50/35' : 'bg-white'}>
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-4 flex items-start justify-between gap-4 hover:bg-stone-50/80 transition-colors cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-stone-900 leading-snug">{faq.question}</div>
                    <div className="text-xs text-emerald-900 font-medium">{faq.shortAnswer}</div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-emerald-800 shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-400 shrink-0 mt-1" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-1 space-y-3 text-xs text-stone-700 leading-relaxed max-w-4xl">
                    <p>{faq.detail}</p>
                    <p className="text-stone-600">
                      <strong className="text-stone-900">Trade-off:</strong> {faq.tradeOff}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Cross-Navigation */}
      {onNavigate && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 border border-emerald-900/15 rounded-2xl px-6 py-4 shadow-xs">
          <div className="text-xs text-stone-700">
            Looking for youth compliance, moderation, or live card play? Explore the companion tabs directly.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Safety &amp; COPPA
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guilds')}
              className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Community Pods
            </button>
            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="px-3.5 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Card Arena
            </button>
          </div>
        </div>
      )}
        </>
      )}
    </section>
  );
};

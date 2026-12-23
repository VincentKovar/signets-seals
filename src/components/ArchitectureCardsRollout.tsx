import React, { useMemo, useState } from 'react';
import { ExternalLink, ShieldCheck, ArrowRight, Gift, Store, Compass } from 'lucide-react';
import {
  CARD_ECOSYSTEM_PILLARS,
  COMPLIANCE_LINKS,
  PROMO_QUARTERS,
  ROLLOUT_PARTNERS,
  VAULT_PRIZE_ROWS,
  type PrizeCategoryId,
  type PromoQuarterId,
  type RolloutWaveId,
} from '../data/cardsRolloutBrief';
import { PromoCardJourney } from './PromoCardJourney';

interface ArchitectureCardsRolloutProps {
  onNavigate?: (section: 'guilds' | 'security' | 'guide' | 'arena' | 'atlas') => void;
}

const PRIZE_FILTERS: Array<{ id: PrizeCategoryId; label: string }> = [
  { id: 'all', label: 'All Prizes' },
  { id: 'physical_cards', label: 'Physical Cards' },
  { id: 'playable_packs', label: 'Playable Packs' },
  { id: 'lore', label: 'Lore & Media' },
  { id: 'discounts', label: 'Physical Discounts' },
];

const WAVE_FILTERS: Array<{ id: RolloutWaveId; label: string }> = [
  { id: 'all', label: 'All Waves' },
  { id: 'wave1', label: 'Wave 1 · Community' },
  { id: 'wave2', label: 'Wave 2 · Specialty Retail' },
  { id: 'wave3', label: 'Wave 3 · Tentpole & Parks' },
];

export const ArchitectureCardsRollout: React.FC<ArchitectureCardsRolloutProps> = ({ onNavigate }) => {
  const [selectedQuarterId, setSelectedQuarterId] = useState<PromoQuarterId>('open');
  const [prizeFilter, setPrizeFilter] = useState<PrizeCategoryId>('all');
  const [waveFilter, setWaveFilter] = useState<RolloutWaveId>('all');

  const activeQuarter = useMemo(
    () => PROMO_QUARTERS.find((q) => q.id === selectedQuarterId) ?? PROMO_QUARTERS[0],
    [selectedQuarterId]
  );

  const visiblePrizes = useMemo(() => {
    if (prizeFilter === 'all') return VAULT_PRIZE_ROWS;
    return VAULT_PRIZE_ROWS.filter((row) => row.category === prizeFilter);
  }, [prizeFilter]);

  const visiblePartners = useMemo(() => {
    if (waveFilter === 'all') return ROLLOUT_PARTNERS;
    return ROLLOUT_PARTNERS.filter((p) => p.wave === waveFilter);
  }, [waveFilter]);

  return (
    <div className="space-y-6">
      {/* 1. Card Ecosystem Summary */}
      <div className="bg-gradient-to-br from-white via-amber-50/35 to-emerald-50/40 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 shadow-md shadow-emerald-950/10 space-y-6">
        <div className="space-y-2.5 max-w-3xl">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <Compass className="w-4 h-4 shrink-0" />
            Card Ecosystem, Vault Rewards &amp; Retail Rollout Plan
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight" style={{ textWrap: 'balance' }}>
            How Collectible Cards, Prizes &amp; Promo Drops Connect
          </h2>
          <p className="text-sm text-stone-700 leading-relaxed max-w-2xl">
            Five Signets keeps competitive gameplay fair and affordable by separating{' '}
            <strong>playable deck cards</strong> from <strong>non-playable promo keepsakes</strong>—using free and
            bonus physical cards to lead readers and families into the 25-Vault digital &amp; physical treasure hunt.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-emerald-900/10">
          {CARD_ECOSYSTEM_PILLARS.map((pillar) => (
            <div key={pillar.id} className="space-y-2.5">
              <div className="text-xs text-stone-600">
                <span className={`font-semibold ${pillar.accentClass}`}>{pillar.kicker}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono-nums">{pillar.countLabel}</span>
              </div>
              <h3 className="text-lg font-bold text-stone-900">{pillar.title}</h3>
              <p className="text-xs text-stone-700 leading-relaxed">{pillar.summary}</p>
              <ul className="space-y-1.5 text-xs text-stone-600 leading-relaxed pt-1">
                {pillar.bullets.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold shrink-0">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Flippable Promo Card & 4-Step Animated Loop */}
      <PromoCardJourney />

      {/* 3. 25 / 25 / 25 / 25 Distribution Split + Explicit COPPA & GDPR-K Compliance */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <Gift className="w-4 h-4 shrink-0" />
            Balanced Allocation Model · Click Any Quarter to Inspect
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
            Promo Card Distribution: 4 Equal Quarters (25% Each)
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Every physical promo print run splits evenly across four channels so free community access, retail partner
            value, player mastery, and no-purchase sweepstakes stay balanced.
          </p>
        </div>

        {/* Visual 25/25/25/25 Proportional Bar */}
        <div className="space-y-2">
          <div
            className="grid grid-cols-4 h-4 rounded-lg overflow-hidden bg-stone-100 gap-px"
            role="img"
            aria-label="Promo cards divided evenly into four 25 percent channels"
          >
            {PROMO_QUARTERS.map((q) => {
              const isSelected = q.id === selectedQuarterId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedQuarterId(q.id)}
                  title={`${q.title}: ${q.share}`}
                  className={`${q.barClass} transition-opacity cursor-pointer ${
                    isSelected ? 'opacity-100' : 'opacity-65 hover:opacity-90'
                  }`}
                />
              );
            })}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Promo distribution quarters">
            {PROMO_QUARTERS.map((q) => {
              const isSelected = q.id === selectedQuarterId;
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedQuarterId(q.id)}
                  className={`text-left rounded-xl p-4 border transition-colors cursor-pointer space-y-1 ${
                    isSelected
                      ? `${q.activeBorderClass} ${q.activeBgClass}`
                      : 'border-stone-200 bg-stone-50/60 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`font-mono-nums text-2xl font-bold ${isSelected ? q.textAccentClass : 'text-stone-900'}`}>
                      {q.share}
                    </span>
                    <span className="text-[11px] text-stone-600 font-medium">{q.purchaseRule}</span>
                  </div>
                  <div className="text-sm font-bold text-stone-900 leading-snug">{q.title}</div>
                  <p className="text-xs text-stone-600 leading-snug">{q.shortSummary}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Quarter Detail */}
        <div className="rounded-xl border border-stone-200 bg-stone-50/65 p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs leading-relaxed">
          <div className="space-y-1.5">
            <div className="font-bold text-stone-900">
              {activeQuarter.share} · {activeQuarter.title}
            </div>
            <p className="text-stone-700">{activeQuarter.howItWorks}</p>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-stone-900">Example Venues &amp; Drops</div>
            <ul className="space-y-1 text-stone-700">
              {activeQuarter.examples.map((ex) => (
                <li key={ex} className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold shrink-0">•</span>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-stone-900">Age &amp; Privacy Posture</div>
            <p className="text-stone-700">{activeQuarter.ageGuidance}</p>
          </div>
        </div>

        {/* Explicit COPPA & GDPR-K Compliance Callout for Open / Gleam.io-Style Giveaways */}
        <div className="rounded-xl border border-amber-300/90 bg-amber-50/75 p-5 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0" />
                COPPA &amp; GDPR-K Compliance Gate for Open &amp; Gleam.io-Style Giveaways
              </div>
              <p className="text-xs text-stone-800 leading-relaxed">
                For the final <strong>25% Open No-Purchase-Required</strong> quarter, some older-teen and adult drops may
                use <strong>Gleam.io-style</strong> actions (social post, friend referral, or email entry).{' '}
                <strong>Compliance is mandatory before launching any third-party giveaway widget:</strong>
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('security')}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-amber-100/70 border border-amber-300 text-stone-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Safety Tab
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-stone-800 leading-relaxed pt-1 border-t border-amber-200/80">
            <div className="space-y-1">
              <div className="font-bold text-stone-900">U.S. COPPA (Under 13)</div>
              <p>
                No social-share walls, referral pressure, ad tracking, or third-party email capture for children under
                13. Any personal data needed to ship a physical prize requires{' '}
                <strong>Verifiable Parental Consent (VPC)</strong>, direct notice to parents, and prompt deletion
                controls.
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-bold text-stone-900">EU / EEA GDPR-K (Article 8, Ages 13–16)</div>
              <p>
                Children below each Member State’s digital consent age (13 to 16) require{' '}
                <strong>parental authorization</strong> for consent-based data processing. Gleam.io-style entries are
                restricted to age-gated 13+ (U.S.) / 16+ (EU default) opt-in tracks with a free no-purchase alternate
                entry method.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-amber-200/80 text-xs">
            {COMPLIANCE_LINKS.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-900 hover:text-[#9D1D58] underline underline-offset-2 inline-flex items-center gap-1"
                title={link.role}
              >
                {link.label}
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Potential Vault Prizes Matrix */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="px-6 py-5 border-b border-stone-200 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-800">
              25-Vault Reward Concepts · Digital &amp; Physical Mix
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Potential Prizes for Vaults</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Concept menu pairing low-marginal-cost digital lore and packs with high-appeal physical cards and store
              discounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200" role="tablist" aria-label="Filter prize categories">
            {PRIZE_FILTERS.map((f) => {
              const count =
                f.id === 'all' ? VAULT_PRIZE_ROWS.length : VAULT_PRIZE_ROWS.filter((r) => r.category === f.id).length;
              const active = prizeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPrizeFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-stone-50/90 border-b border-stone-200 text-xs font-semibold text-stone-700">
                <th className="py-3 px-5 w-[18%]">Vault Band</th>
                <th className="py-3 px-4 w-[16%]">Type &amp; Format</th>
                <th className="py-3 px-4 w-[40%]">Potential Prize Concept</th>
                <th className="py-3 px-5 w-[26%]">Fulfillment Path</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              {visiblePrizes.map((row) => (
                <tr key={row.id} className="hover:bg-stone-50/75 align-top transition-colors">
                  <td className="py-3.5 px-5 font-mono-nums font-semibold text-stone-900 whitespace-nowrap">
                    {row.vaultBand}
                  </td>
                  <td className="py-3.5 px-4 text-stone-600">
                    <div className="font-semibold text-stone-900">{row.categoryLabel}</div>
                    <div>{row.format}</div>
                  </td>
                  <td className="py-3.5 px-4 leading-relaxed">
                    <div className="font-bold text-stone-900 mb-0.5">{row.prizeTitle}</div>
                    <p className="text-stone-600">{row.exampleDetail}</p>
                  </td>
                  <td className="py-3.5 px-5 text-stone-700 leading-relaxed">{row.fulfillment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Phased Rollout Partner Directory */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <Store className="w-4 h-4 shrink-0" />
              Phased Rollout Plan · Verified Official Links
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
              Where Physical Promo Cards Roll Out
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Starts with free community discovery and on-site puzzles, scales through specialty hobby/comic/book
              channels, and culminates in tentpole retail and destination venues.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200" role="tablist" aria-label="Filter rollout waves">
            {WAVE_FILTERS.map((f) => {
              const active = waveFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWaveFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-emerald-900 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-stone-200 border-t border-stone-200">
          {visiblePartners.map((partner) => (
            <div key={partner.id} className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-4 space-y-1">
                <div className="text-[11px] font-medium text-stone-500">
                  <span>{partner.waveLabel}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-nums text-emerald-800 font-semibold">{partner.quarterTie}</span>
                </div>
                <h3 className="text-base font-bold text-stone-900 leading-snug">{partner.channel}</h3>
              </div>

              <div className="lg:col-span-4 space-y-1.5 text-xs leading-relaxed">
                <p className="text-stone-700">{partner.roleSummary}</p>
                <p className="text-stone-600">
                  <strong className="text-stone-800">Format:</strong> {partner.formatIdea}
                </p>
              </div>

              <div className="lg:col-span-4 space-y-2 text-xs">
                {partner.links.length > 0 && (
                  <ul className="space-y-1.5">
                    {partner.links.map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#9D1D58] hover:text-[#781242] underline underline-offset-2 inline-flex items-center gap-1"
                        >
                          {link.label}
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                        <div className="text-[11px] text-stone-500 leading-snug">{link.role}</div>
                      </li>
                    ))}
                  </ul>
                )}
                {partner.note && <p className="text-[11px] text-stone-500 italic leading-snug">{partner.note}</p>}
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-stone-500 pt-2 border-t border-stone-200 leading-relaxed">
          External links point to official trade associations, distributors, corporate vendor pages, and regulatory
          resources. Disney Consumer Products and Barnes &amp; Noble partnership terms require separate licensing or
          vendor approval.
        </p>
      </div>

      {/* Bottom Cross-Navigation */}
      {onNavigate && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 border border-emerald-900/15 rounded-2xl px-6 py-4 shadow-xs">
          <div className="text-xs text-stone-700">
            Ready to inspect the live 25-Vault rewards, youth-privacy guardrails, or playable decks?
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
              onClick={() => onNavigate('atlas')}
              className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Vault Atlas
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
    </div>
  );
};

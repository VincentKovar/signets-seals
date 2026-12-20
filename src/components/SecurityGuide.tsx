import React from 'react';
import {
  ShieldCheck,
  MessageSquareWarning,
  GitFork,
  ExternalLink,
  AlertCircle,
  Scale,
  ArrowRight,
  UserX,
  Ban,
  MicOff,
  Coins,
  MapPinOff,
} from 'lucide-react';
import { LayeredVerificationDiagram } from './LayeredVerificationDiagram';
import { CoppaReadinessChecklist } from './CoppaReadinessChecklist';

interface SecurityGuideProps {
  onNavigate?: (section: 'guilds' | 'guide' | 'trade') => void;
}

const COMMS_SAFEGUARDS = [
  {
    icon: <UserX className="w-4 h-4 text-sky-700" />,
    title: 'Restricted Contacts by Default',
    detail:
      'Block unsolicited DMs, open friend discovery, and direct Trade Bazaar proposals for minors unless a guardian approves the contact or allowlist.',
  },
  {
    icon: <Ban className="w-4 h-4 text-sky-700" />,
    title: 'One-Tap Mute, Block & Report',
    detail:
      'Surface categorized reporting, mute, and block actions directly inside Card Arena lobbies, Seal Chambers, Trade listings, and Archive chat.',
  },
  {
    icon: <MicOff className="w-4 h-4 text-sky-700" />,
    title: 'Moderated Text & Voice Off',
    detail:
      'Filter profanity and PII patterns with rate limits on text, disable open voice chat by default for youth pods, and maintain human escalation queues.',
  },
  {
    icon: <Coins className="w-4 h-4 text-sky-700" />,
    title: 'Wax-Shard Spend Caps & Locks',
    detail:
      'Enforce daily/monthly spending limits, clear confirmation dialogs, and PIN or guardian approval gates before real-money pack purchases.',
  },
  {
    icon: <MapPinOff className="w-4 h-4 text-sky-700" />,
    title: 'Identity & Location Hygiene',
    detail:
      'Strip real names, emails, school details, and precise geolocation from public profiles, leaderboards, exported replays, and trade metadata.',
  },
];

const TIER_SAFETY_NOTES = [
  {
    tier: 'Quorum (5)',
    tone: 'bg-amber-50/80 border-amber-200 text-amber-900',
    safeguards:
      'Invite-only or guardian-approved seating for minors; preset safe-chat emotes when VPC is pending. If one player leaves or is suspended, keep backfill cohort-matched.',
    riskFocus: 'High peer pressure & single-player disruption.',
  },
  {
    tier: 'Chapter (15)',
    tone: 'bg-sky-50/80 border-sky-200 text-sky-900',
    safeguards:
      'Supervised rotation between linked Quorums; prevent unapproved adults from rotating into youth Quorums. Shared report button lets any member flag issues up to stewards.',
    riskFocus: 'Cross-pod mixing across age brackets.',
  },
  {
    tier: 'Circle (50)',
    tone: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
    safeguards:
      'Topic-scoped moderated channels (no noisy firehose). Delegate stewards with clear authority limits, audit logs, and documented suspension/appeal workflows.',
    riskFocus: 'Unmoderated chat floods & steward burnout.',
  },
  {
    tier: 'Archive (150 Cap)',
    tone: 'bg-violet-50/80 border-violet-200 text-violet-900',
    safeguards:
      'Hard ceiling enforced via Charter Split. Separate youth-safe and mixed-adult Archives at charter time so moderation policy and consent flags remain consistent.',
    riskFocus: 'Dunbar collapse & unsafe auto-merges.',
  },
];

const REFERENCES = [
  {
    title: 'Internet Safety 101 — Online Gaming Safety Settings',
    description:
      'Practical guide to platform parental controls, contact restrictions, voice/text filters, privacy settings, and in-game spending locks.',
    url: 'https://internetsafety101.org/digital-smart-guide/online-gaming-safety-settings/',
    label: 'internetsafety101.org',
  },
  {
    title: 'FTC — Children’s Online Privacy Protection Rule (COPPA)',
    description:
      'Official U.S. regulatory text governing notice, verifiable parental consent, data minimization, and safe handling of under-13 user data.',
    url: 'https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa',
    label: 'ftc.gov/coppa-rule',
  },
  {
    title: 'FTC — Complying with COPPA: Frequently Asked Questions',
    description:
      'Implementation guidance for mixed-audience services, persistent identifiers, third-party SDKs, and parental deletion requests.',
    url: 'https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions',
    label: 'ftc.gov/coppa-faq',
  },
  {
    title: 'TruAnon — Privacy-Preserving Verification',
    description:
      'Example assurance-broker approach for validating age and eligibility thresholds without hoarding raw identity documents on game servers.',
    url: 'https://truanon.com/',
    label: 'truanon.com',
  },
];

export const SecurityGuide: React.FC<SecurityGuideProps> = ({ onNavigate }) => {
  return (
    <section className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-white via-emerald-50/50 to-sky-50/50 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 shadow-md shadow-emerald-950/10 space-y-4">
        <div className="space-y-2.5 max-w-3xl">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Producer Security &amp; Trust Blueprint · Five Signets Framework
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
            Security, COPPA &amp; Layered Safety Controls
          </h1>
          <p className="text-sm text-stone-700 leading-relaxed">
            Practical implementation blueprint for studios adapting <strong>Signets &amp; Seals</strong> (Five
            Signets) to live communities—combining defense-in-depth verification, COP / COPPA readiness tracking,
            Internet Safety 101 gaming controls, and youth-safe Dunbar tier scaling (5 / 15 / 50 / 150).
          </p>
        </div>

        {/* Single Non-Legal-Advice Notice */}
        <div className="rounded-xl border border-amber-300/90 bg-amber-50/85 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
          <Scale className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>System-design guidance, not legal advice:</strong> This blueprint summarizes operational design
            and trust-and-safety controls for game producers. Consult qualified privacy and youth-safety counsel
            before launching, especially across multi-region or under-13 audiences.
          </span>
        </div>

        {onNavigate && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('guilds')}
              className="px-4 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              View Archive Hall (5 / 15 / 50 / 150)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trade')}
              className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Inspect Trade Bazaar Escrow
            </button>
          </div>
        )}
      </div>

      {/* Horizontal 3-Layer Flow Diagram (Directly above Producer COPPA Readiness Checklist) */}
      <LayeredVerificationDiagram />

      {/* Single Authoritative Interactive COPPA Checklist (localStorage persisted) */}
      <CoppaReadinessChecklist />

      {/* Deduplicated Comms, Lobby & Economy Controls Reference Grid */}
      <div className="bg-white/95 border border-sky-200 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="bg-sky-50/75 px-6 py-4 border-b border-sky-200 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquareWarning className="w-4 h-4" />
            </span>
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-sky-800">
                Internet Safety 101 Alignment
              </div>
              <h2 className="text-xl font-bold text-stone-900">Comms, Lobby &amp; Economy Safeguards</h2>
              <p className="text-xs text-stone-700 leading-relaxed max-w-2xl">
                Platform-level safety defaults protecting players across matches, trades, and Seal Chambers without
                forcing families to hunt through buried menus.
              </p>
            </div>
          </div>
          <a
            href="https://internetsafety101.org/digital-smart-guide/online-gaming-safety-settings/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg border border-sky-300 bg-white hover:bg-sky-50 text-sky-900 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            Safety Settings Guide
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {COMMS_SAFEGUARDS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 space-y-2"
            >
              <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <h3 className="text-xs font-bold text-stone-900 leading-snug">{item.title}</h3>
              <p className="text-[11px] text-stone-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charter / Tier Safety Notes + Safe Charter Split Migration Rule */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wide text-violet-800 flex items-center gap-1.5">
            <GitFork className="w-4 h-4" />
            Dunbar Social Architecture Safeguards
          </div>
          <h2 className="text-xl font-bold text-stone-900">Charter &amp; Tier Safety Notes (5 / 15 / 50 / 150)</h2>
          <p className="text-xs text-stone-600 leading-relaxed max-w-3xl">
            Safety controls scale alongside pod size—keeping trust intimate at 5 while enforcing structured
            moderation and clean audience boundaries as groups approach the 150-player Archive cap.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {TIER_SAFETY_NOTES.map((row) => (
            <div key={row.tier} className={`rounded-xl border p-4 space-y-2 ${row.tone}`}>
              <div className="text-sm font-mono-nums font-bold">{row.tier}</div>
              <p className="text-xs text-stone-700 leading-relaxed">{row.safeguards}</p>
              <div className="pt-2 border-t border-black/10 text-[11px] text-stone-600">
                <strong className="text-stone-800">Primary Risk:</strong> {row.riskFocus}
              </div>
            </div>
          ))}
        </div>

        {/* Preserved Safe Charter Split Migration Rule */}
        <div className="rounded-xl border-2 border-rose-200 bg-gradient-to-br from-rose-50/85 via-white to-violet-50/70 p-4 sm:p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-950">
              Safe Charter Split Migration Rule (Youth Pod Isolation)
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed">
              When an Archive hits 150 active players and triggers a <strong>Charter Split</strong>, automated migration
              must <strong>never merge youth Quorums (5) or Chapters (15) into unmoderated or open-adult public
              Archives</strong>. Preserve age-cohort flags, guardian consent statuses, mute/block lists, and verified
              moderator ratios inside the newly chartered sibling Archive.
            </p>
          </div>
        </div>
      </div>

      {/* Reference List */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">References &amp; Producer Resources</h2>
          <p className="text-xs text-stone-500">
            External standards, platform gaming controls, and privacy-preserving verification documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {REFERENCES.map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-stone-200 bg-stone-50/60 hover:bg-emerald-50/50 hover:border-emerald-300 p-4 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-stone-900 group-hover:text-emerald-900 flex items-start justify-between gap-2">
                  <span>{ref.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-700 shrink-0 mt-0.5" />
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{ref.description}</p>
              </div>
              <div className="text-[11px] font-mono-nums font-semibold text-[#B82867]">{ref.label}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

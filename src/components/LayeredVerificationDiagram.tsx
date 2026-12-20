import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  Layers,
  EyeOff,
  UserCheck,
  ShieldCheck,
  ExternalLink,
  Compass,
} from 'lucide-react';

interface VerificationLayer {
  id: 'layer-1' | 'layer-2' | 'layer-3';
  badge: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  bullets: React.ReactNode[];
  dataStored: string;
  takeawayLabel: string;
  takeawaySystem: string;
  takeawayBody: string;
  theme: {
    cardIdle: string;
    cardActive: string;
    badge: string;
    subtitle: string;
    iconWrap: string;
    pill: string;
    banner: string;
    bannerLabel: string;
  };
}

const LAYERS: VerificationLayer[] = [
  {
    id: 'layer-1',
    badge: 'Layer 1',
    title: 'Age Gate & Frictionless Entry',
    subtitle: 'Neutral Screening',
    icon: <EyeOff className="w-4 h-4" />,
    bullets: [
      'Separate under-13 from teen/adult flows upfront.',
      'Zero persistent identifiers collected before screening.',
      'Keep unverified or guest sessions in a sandboxed mode with preset emotes.',
    ],
    dataStored: 'Data Stored: None (Session Only)',
    takeawayLabel: 'Producer Takeaway · Layer 1',
    takeawaySystem: 'Protects Onboarding',
    takeawayBody:
      'Routes minors cleanly before telemetry, emails, or persistent identifiers initialize—reducing compliance surface from frame one.',
    theme: {
      cardIdle: 'border-amber-200 bg-amber-50/55 hover:border-amber-300 hover:bg-amber-50/85',
      cardActive: 'border-amber-500 bg-amber-50/95 ring-2 ring-amber-300/70 shadow-md',
      badge: 'bg-amber-600 text-white',
      subtitle: 'text-amber-800',
      iconWrap: 'bg-amber-100 text-amber-800',
      pill: 'bg-amber-100/90 text-amber-950 border-amber-300/80',
      banner: 'border-amber-300 bg-amber-50/85',
      bannerLabel: 'text-amber-900',
    },
  },
  {
    id: 'layer-2',
    badge: 'Layer 2',
    title: 'Privacy-Preserving Assurance (TruAnon)',
    subtitle: 'Eligibility Broker',
    icon: <UserCheck className="w-4 h-4" />,
    bullets: [
      <>
        Validate age/identity thresholds via{' '}
        <a
          href="https://truanon.com/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
        >
          TruAnon
        </a>{' '}
        without hoarding raw ID documents inside the game.
      </>,
      'Accept minimal pass/fail assurance tokens instead of raw scans or legal names.',
      'Decouple verification records from player profiles and Archive rosters.',
    ],
    dataStored: 'Data Stored: Pass/Fail Token Only',
    takeawayLabel: 'Producer Takeaway · Layer 2',
    takeawaySystem: 'Protects Account Integrity',
    takeawayBody:
      'Confirms age and eligibility thresholds without turning your game servers or Firestore database into an identity-document vault.',
    theme: {
      cardIdle: 'border-emerald-200 bg-emerald-50/55 hover:border-emerald-300 hover:bg-emerald-50/85',
      cardActive: 'border-emerald-600 bg-emerald-50/95 ring-2 ring-emerald-300/70 shadow-md',
      badge: 'bg-emerald-600 text-white',
      subtitle: 'text-emerald-800',
      iconWrap: 'bg-emerald-100 text-emerald-800',
      pill: 'bg-emerald-100/90 text-emerald-950 border-emerald-300/80',
      banner: 'border-emerald-300 bg-emerald-50/85',
      bannerLabel: 'text-emerald-900',
    },
  },
  {
    id: 'layer-3',
    badge: 'Layer 3',
    title: 'VPC & Tier Moderation',
    subtitle: 'Ongoing Safeguards',
    icon: <ShieldCheck className="w-4 h-4" />,
    bullets: [
      'Verifiable Parental Consent (VPC) and revocable guardian permissions.',
      'Wax Shard spend locks, chat/voice filters, and human escalation queues.',
      'Safe Quorum-to-Archive Charter Split moderation and abuse monitoring.',
    ],
    dataStored: 'Data Stored: Consent Flag & Audit Log',
    takeawayLabel: 'Producer Takeaway · Layer 3',
    takeawaySystem: 'Protects Seal Chambers & Archive Chat',
    takeawayBody:
      'Enforces revocable parent locks, safe spending, and youth-isolated pod migrations across Quorum (5), Chapter (15), Circle (50), and Archive (150) spaces.',
    theme: {
      cardIdle: 'border-violet-200 bg-violet-50/55 hover:border-violet-300 hover:bg-violet-50/85',
      cardActive: 'border-violet-600 bg-violet-50/95 ring-2 ring-violet-300/70 shadow-md',
      badge: 'bg-violet-600 text-white',
      subtitle: 'text-violet-800',
      iconWrap: 'bg-violet-100 text-violet-800',
      pill: 'bg-violet-100/90 text-violet-950 border-violet-300/80',
      banner: 'border-violet-300 bg-violet-50/85',
      bannerLabel: 'text-violet-900',
    },
  },
];

export const LayeredVerificationDiagram: React.FC = () => {
  const [activeId, setActiveId] = useState<VerificationLayer['id']>('layer-1');
  const activeLayer = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0];

  return (
    <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-bold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            Defense-in-Depth Progression
          </div>
          <h2 className="text-xl font-bold text-stone-900">Layered Verification Architecture</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            For mixed-age or under-13 launches, avoid single-point self-reported checks. Select or hover any layer
            below to see which Signets &amp; Seals system it protects and what data stays on your servers.
          </p>
        </div>

        <a
          href="https://truanon.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          TruAnon Assurance Broker
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Horizontal 3-Layer Flow (Stacks vertically on mobile) */}
      <div className="flex flex-col lg:flex-row items-stretch gap-2.5 lg:gap-0">
        {LAYERS.map((layer, index) => {
          const isActive = layer.id === activeId;
          return (
            <React.Fragment key={layer.id}>
              <div
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                onClick={() => setActiveId(layer.id)}
                onMouseEnter={() => setActiveId(layer.id)}
                onFocus={() => setActiveId(layer.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(layer.id);
                  }
                }}
                className={`flex-1 rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer outline-none ${
                  isActive ? layer.theme.cardActive : layer.theme.cardIdle
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono-nums font-bold ${layer.theme.badge}`}
                    >
                      {layer.badge}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${layer.theme.iconWrap}`}
                    >
                      {layer.icon}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-stone-900 leading-snug">{layer.title}</h3>
                    <div className={`text-[11px] font-semibold uppercase tracking-wide ${layer.theme.subtitle}`}>
                      {layer.subtitle}
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed list-disc pl-4">
                    {layer.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </div>

                {/* Data Stored Footer Pill */}
                <div className="pt-2 border-t border-black/10">
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-mono-nums font-semibold ${layer.theme.pill}`}
                  >
                    {layer.dataStored}
                  </span>
                </div>
              </div>

              {index < LAYERS.length - 1 && (
                <div
                  className="flex items-center justify-center shrink-0 py-0.5 lg:py-0 lg:px-2.5 text-stone-400"
                  aria-hidden="true"
                >
                  <ArrowRight className="w-5 h-5 hidden lg:block" />
                  <ArrowDown className="w-5 h-5 lg:hidden" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Interactive Producer Takeaway Banner */}
      <div
        className={`rounded-xl border px-4 py-3 flex flex-wrap sm:flex-nowrap items-start gap-2.5 transition-colors ${activeLayer.theme.banner}`}
      >
        <Compass className={`w-4 h-4 shrink-0 mt-0.5 ${activeLayer.theme.bannerLabel}`} />
        <p className="text-xs text-stone-800 leading-relaxed">
          <span className={`font-bold ${activeLayer.theme.bannerLabel}`}>
            {activeLayer.takeawayLabel} — {activeLayer.takeawaySystem}:
          </span>{' '}
          {activeLayer.takeawayBody}
        </p>
      </div>
    </div>
  );
};

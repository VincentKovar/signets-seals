import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  MapPin,
  Layers,
  ShieldCheck,
  Wallet,
  Compass,
  Navigation,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Footprints,
  Sparkles,
  Flag,
  Accessibility,
  Play,
  Pause,
  Info,
  Clock,
  Maximize2,
  X,
} from 'lucide-react';
import { HOUSE_META } from '../data/inkboundCatalog';
import type { HouseId } from '../types/game';
import { HouseSymbol } from './HouseSymbol';

interface LiveActionTbdProps {
  onNavigate?: (section: 'security' | 'architecture' | 'arena' | 'atlas') => void;
}

interface DemoSite {
  id: string;
  name: string;
  category: string;
  house: HouseId;
  x: number;
  y: number;
  distanceM: number;
  unlockAction: string;
  digitalTrace: string;
  osmExample: string;
}

const DEMO_SITES: DemoSite[] = [
  {
    id: 'park',
    name: 'Willow Creek Green',
    category: 'Park & Trailhead',
    house: 'verdant',
    x: 68,
    y: 66,
    distanceM: 65,
    unlockAction: 'Daily Card Draw + Verdant Wax Boost',
    digitalTrace: 'Temporary Oak Banner left by a 5-player Quorum',
    osmExample: 'leisure=park · basic_category=park',
  },
  {
    id: 'library',
    name: 'Harbor Street Library',
    category: 'Library & Civic Building',
    house: 'lumen',
    x: 138,
    y: 44,
    distanceM: 50,
    unlockAction: 'Cipher Mini-Puzzle + Lantern Scry Draw',
    digitalTrace: 'Async Beacon Challenge awaiting the next solver',
    osmExample: 'amenity=library · basic_category=library',
  },
  {
    id: 'plaza',
    name: 'Sun Dial Commons',
    category: 'Public Plaza & Monument',
    house: 'solis',
    x: 186,
    y: 112,
    distanceM: 75,
    unlockAction: 'Claim Signet Banner + Bonus Clue Pip',
    digitalTrace: 'Contested House Crest held for 24-hour rotation',
    osmExample: 'historic=monument · place=square',
  },
  {
    id: 'archway',
    name: 'Old Quarry Archway',
    category: 'Museum & Heritage Site',
    house: 'umbra',
    x: 92,
    y: 146,
    distanceM: 85,
    unlockAction: 'Relic Fragment + Cipher-Shift Evolution',
    digitalTrace: 'Layered Stone Note pinned to landmark coords',
    osmExample: 'tourism=museum · historic=memorial',
  },
  {
    id: 'cafe',
    name: 'Brass Kettle Roasters',
    category: 'Cafe & Maker Hub',
    house: 'crimson',
    x: 244,
    y: 78,
    distanceM: 60,
    unlockAction: 'Quick Rival Match + Resonance Boost',
    digitalTrace: 'Friendly Rematch Token dropped for nearby players',
    osmExample: 'amenity=cafe · Foursquare FSQ venue',
  },
];

const HOUSE_POI_MAPPINGS: Array<{
  house: HouseId;
  places: string;
  reward: string;
}> = [
  {
    house: 'solis',
    places: 'Public plazas, monuments, overlook squares',
    reward: 'Banner claims, bonus Clue pips & guiding buffs',
  },
  {
    house: 'lumen',
    places: 'Libraries, observatories, civic buildings',
    reward: 'Cipher mini-puzzles, deck scrying & Clue-Lock draws',
  },
  {
    house: 'verdant',
    places: 'Parks, botanical gardens, trailheads',
    reward: 'Daily Signet Wax ramp boosts & walking streak draws',
  },
  {
    house: 'umbra',
    places: 'Museums, heritage archways, quiet landmarks',
    reward: 'Relic traces & Cipher-Shift evolution chances',
  },
  {
    house: 'crimson',
    places: 'Cafes, maker hubs, bustling neighborhood corners',
    reward: 'Quick skirmish challenges & Resonance Writ bursts',
  },
];

type StackFilter = 'all' | 'open' | 'commercial';

interface StackRow {
  id: string;
  provider: string;
  role: string;
  details: string;
  tier: 'open' | 'commercial';
  costLabel: string;
  whenToEnable: string;
  phaseTag: string;
}

const GEOSPATIAL_STACK: StackRow[] = [
  {
    id: 'overture',
    provider: 'Overture Maps Foundation',
    role: 'Primary bulk database of parks, landmarks, transit, and landforms',
    details:
      'Open-source datasets available as PMTiles on AWS/Azure. The August 2026 release (schema v1.18.0) updated places to use basic_category and taxonomy properties—ideal for auto-assigning sites to the five Houses.',
    tier: 'open',
    costLabel: '$0 Open Data',
    whenToEnable:
      'Use from Phase 2 onward as the zero-cost backbone for citywide and regional Signet Site generation.',
    phaseTag: 'Phase 2',
  },
  {
    id: 'osm',
    provider: 'OpenStreetMap & Overpass API',
    role: 'Free, live queries for local prototypes and neighborhood playtests',
    details:
      'Free under GNU AGPL v3. Use Overpass turbo to test queries visually without writing backend code. Public instances work best for prototyping rather than massive player spikes.',
    tier: 'open',
    costLabel: '$0 Prototype',
    whenToEnable:
      'Start here in Week 1 to export 15–25 real public POIs for a single walkable test corridor.',
    phaseTag: 'Phase 1',
  },
  {
    id: 'foursquare',
    provider: 'Foursquare Places API (FSQ OS Places)',
    role: 'High-density commercial venues (cafes, shops, cultural spots)',
    details:
      'Built on 100M+ global POIs. Legacy V3 endpoints were deprecated in May 2026 in favor of the FSQ OS Places–powered API: 0–500 calls/month free, then tiered CPM pricing ($15.00 CPM for 501–100,000 calls).',
    tier: 'commercial',
    costLabel: '500/mo Free · $15 CPM',
    whenToEnable:
      'Add selectively in Phase 3 only if urban activations need richer cafe, retail, or cultural venue metadata beyond open data.',
    phaseTag: 'Phase 3',
  },
  {
    id: 'google-3d',
    provider: 'Google Maps Platform (3D Tiles & gmp-map-3d)',
    role: 'Polished 3D city map backdrops and custom-styled game boards',
    details:
      'Photorealistic 3D Tiles align with 2D Tiles and Places API. Billing charges root tileset requests only (valid for at least 3 hours of tile fetching). Map3DElement supports cloud-based map styling and floating 3D markers.',
    tier: 'commercial',
    costLabel: 'Usage-Based (3h Root TTL)',
    whenToEnable:
      'Optional upgrade for flagship previews or hero map flyovers—always pair with a 2D fallback for older devices.',
    phaseTag: 'Phase 2 / 4',
  },
  {
    id: 'niantic',
    provider: 'Niantic Spatial Platform (VPS / VPS2)',
    role: 'Optional persistent AR anchors for flagship events or landmark sites',
    details:
      'Six-degrees-of-freedom visual positioning locks digital objects onto real-world structures. Sites are now managed through Scaniverse Web and VPS2 rather than the legacy Geospatial Browser.',
    tier: 'commercial',
    costLabel: 'Optional Flagship AR',
    whenToEnable:
      'Reserve strictly for marquee meetups, festivals, or downtown walking-tour partnerships—not everyday play.',
    phaseTag: 'Phase 4',
  },
];

interface RoadmapPhase {
  id: number;
  label: string;
  title: string;
  timeline: string;
  spanPct: number;
  offsetPct: number;
  summary: string;
  stack: string;
  bullets: string[];
  exitGoal: string;
}

const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 1,
    label: 'Phase 1',
    title: 'Paper & Map-Pin Prototype',
    timeline: 'Weeks 1–2',
    spanPct: 20,
    offsetPct: 0,
    summary:
      'Validate walking pacing and House card-claim loops along one safe corridor before writing custom map code.',
    stack: 'Overpass turbo · Static Map / Mobile Web Form',
    bullets: [
      'Pick one walkable neighborhood or downtown corridor and export 15–25 real public POIs (parks, statues, libraries, plazas) via Overpass turbo.',
      'Map each POI’s category directly to one of the Five Signets (no code required).',
      'Playtest with a small group using a simple mobile web form or static map to verify pacing and card-claim rules.',
    ],
    exitGoal: 'Confirm players enjoy the 20–30 minute loop before investing in map infrastructure.',
  },
  {
    id: 2,
    label: 'Phase 2',
    title: 'Browser-Based Map MVP',
    timeline: 'Weeks 3–6',
    spanPct: 30,
    offsetPct: 20,
    summary:
      'Ship an OS-agnostic mobile web app (PWA) with zero app-store friction and zero mandatory backend cost.',
    stack: 'Overture Maps PMTiles (or gmp-map-3d preview) · Browser GPS · localStorage',
    bullets: [
      'Build an OS-agnostic mobile web app (PWA) using Overture Maps PMTiles—or Google’s gmp-map-3d preview component for a faster 3D flyover feel.',
      'Add GPS proximity gating (unlock card interactions within 50–100 meters of a mapped site).',
      'Store player collections locally first to prove retention without backend complexity.',
    ],
    exitGoal: 'Playable neighborhood MVP accessible via a single link on iOS and Android.',
  },
  {
    id: 3,
    label: 'Phase 3',
    title: 'Social Layer & Live Card Arena',
    timeline: 'Weeks 7–10',
    spanPct: 30,
    offsetPct: 50,
    summary:
      'Connect real-world movement directly to Five Signets’ House rivalry and existing rules engine.',
    stack: 'Rules Engine · Async House Control · FSQ OS Places (optional free tier)',
    bullets: [
      'Layer in asynchronous site ownership ("House Control") with temporary digital faction banners.',
      'Plug in a lightweight rules engine so players can battle over contested Signet Sites remotely or on-site.',
      'Integrate Foursquare’s Places API free tier (up to 500 calls/month) only if curated urban venue metadata is needed beyond open data.',
    ],
    exitGoal: 'Sticky weekly House Control rivalry across parks, libraries, and partner cafes.',
  },
  {
    id: 4,
    label: 'Phase 4',
    title: 'Flagship AR & Community Events',
    timeline: 'Optional Future',
    spanPct: 20,
    offsetPct: 80,
    summary:
      'Save visual-positioning AR for memorable live events so daily play stays fast, light, and battery-friendly.',
    stack: 'Niantic Spatial VPS2 · Scaniverse Web · Floating 3D Markers',
    bullets: [
      'Reserve Niantic Spatial VPS2 or floating 3D markers strictly for marquee meetups, festivals, or downtown walking-tour partnerships.',
      'Keep everyday gameplay fast, battery-friendly, and accessible on older phones without mandatory camera scanning.',
    ],
    exitGoal: 'High-impact live-play spectacles funded by sponsor or civic walking-tour partnerships.',
  },
];

export const LiveActionTbd: React.FC<LiveActionTbdProps> = ({ onNavigate }) => {
  const prefersReduced = useReducedMotion();
  const [selectedSiteId, setSelectedSiteId] = useState<string>('park');
  const [autoWalk, setAutoWalk] = useState<boolean>(!prefersReduced);
  const [calm2dMode, setCalm2dMode] = useState<boolean>(Boolean(prefersReduced));
  const [stackFilter, setStackFilter] = useState<StackFilter>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>('overture');
  const [activePhaseId, setActivePhaseId] = useState<number>(1);
  const [mapModalOpen, setMapModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!mapModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMapModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapModalOpen]);

  useEffect(() => {
    if (prefersReduced) {
      setAutoWalk(false);
      setCalm2dMode(true);
    }
  }, [prefersReduced]);

  useEffect(() => {
    if (!autoWalk || calm2dMode) return;
    const timer = window.setInterval(() => {
      setSelectedSiteId((prev) => {
        const idx = DEMO_SITES.findIndex((s) => s.id === prev);
        return DEMO_SITES[(idx + 1) % DEMO_SITES.length].id;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoWalk, calm2dMode]);

  const activeSite = DEMO_SITES.find((s) => s.id === selectedSiteId) || DEMO_SITES[0];
  const activeSiteHouse = HOUSE_META[activeSite.house];
  const activePhase = ROADMAP_PHASES.find((p) => p.id === activePhaseId) || ROADMAP_PHASES[0];

  const visibleStack = GEOSPATIAL_STACK.filter((row) =>
    stackFilter === 'all' ? true : row.tier === stackFilter
  );

  const settleTransition = prefersReduced
    ? { duration: 0.01 }
    : { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <motion.section
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={settleTransition}
      className="space-y-6"
    >
      {/* Hero Banner + Interactive Neighborhood Signet Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-gradient-to-br from-white via-amber-50/40 to-emerald-50/40 border border-emerald-900/15 rounded-2xl p-6 sm:p-8 shadow-md shadow-emerald-950/10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <Compass className="w-4 h-4 shrink-0" />
              Producer Concept Proposal · Location-Based Digital Card Game
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 leading-tight text-balance">
              Five Signets: Live Action
            </h1>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-2xl">
              A lightweight, real-world companion concept that turns everyday public landmarks into contested{' '}
              <strong>Vaults &amp; Signet Sites</strong>—similar in spirit to <em>Pokémon GO</em> and{' '}
              <em>Ingress</em> (often confused with “Incursion”), without requiring physical stickers, QR codes, or
              heavy custom AR scanning on day one.
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/80 p-4 space-y-2">
            <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Safety &amp; Accessibility</span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Keep every active Signet Site on <strong>public sidewalks, parks, and plazas</strong>—never private
              property. Always ship a fast <strong>2D map fallback</strong> for devices that struggle with 3D WebGL or
              players who prefer reduced motion.
            </p>
            <p className="text-xs text-emerald-950 leading-relaxed flex items-start gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Live action sites can be <strong>age-tailored to each account</strong> and restricted to{' '}
                <strong>parent-approved hours</strong>, so outdoor play stays safe and appropriate for every player.
              </span>
            </p>
            {onNavigate && (
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('security')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B82867] hover:text-[#8F1D4F] underline underline-offset-4 decoration-[#D1357A]/40 hover:decoration-[#8F1D4F] transition-colors cursor-pointer"
                >
                  <span>See Safety Tab For More Info</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-emerald-900/12">
            <div className="space-y-1">
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                Claim or Crack a Signet
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Visiting a mapped site unlocks a daily card draw, a Wax/resource boost, or a category-tied mini-puzzle
                (parks spawn <em>Verdant</em>; libraries spawn <em>Lantern</em>).
              </p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-[#B82867] shrink-0" />
                Leave Digital Traces
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Instead of placing physical objects on private property, players leave a temporary faction banner or
                asynchronous card challenge at the site’s coordinates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-stone-600 pt-1">
            <span className="font-mono-nums font-semibold text-emerald-900">4 Phases</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">Weeks 1–10 + Optional AR</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">$0 Open-Data Start</span>
            <span aria-hidden="true">·</span>
            <span>Public Sites &amp; 2D Fallback</span>
          </div>
        </div>

        {/* Interactive Concept Radar Map (Inline SVG, Zero External Keys) */}
        <div className="lg:col-span-5 bg-white/95 border border-emerald-900/15 rounded-2xl p-5 shadow-md shadow-emerald-950/10 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                Interactive Corridor Preview
              </div>
              <div className="text-[11px] text-stone-500">
                Conceptual SVG map · Tap any Signet Site beacon
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalm2dMode((v) => !v)}
                aria-pressed={calm2dMode}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  calm2dMode
                    ? 'bg-emerald-900 text-white border-emerald-900'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {calm2dMode ? '2D Calm' : 'Live Pulse'}
              </button>
              <button
                type="button"
                onClick={() => setAutoWalk((v) => !v)}
                disabled={calm2dMode}
                aria-label={autoWalk ? 'Pause corridor walk preview' : 'Play corridor walk preview'}
                className="w-8 h-8 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-40 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer"
              >
                {autoWalk && !calm2dMode ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-amber-900/15 bg-[#F6F1E4] overflow-hidden relative aspect-[16/10]">
            <svg
              viewBox="0 0 300 185"
              className="w-full h-full block"
              role="img"
              aria-label="Stylized walkable neighborhood corridor with five public Signet Site landmarks"
            >
              {/* Subtle park blocks */}
              <rect x="26" y="34" width="76" height="58" rx="10" fill="#DDECD6" />
              <rect x="196" y="122" width="78" height="44" rx="10" fill="#E3ECD9" />
              {/* Stylized river curve */}
              <path
                d="M-10 158 Q70 116 142 150 T310 132"
                fill="none"
                stroke="#CDE1E8"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Walkable streets */}
              <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.9">
                <path d="M18 96 L284 96" />
                <path d="M68 18 L68 176" />
                <path d="M138 14 L138 176" />
                <path d="M222 18 L244 176" />
              </g>
              <g stroke="#D9CFB8" strokeWidth="1" strokeDasharray="3 3" fill="none">
                <path d="M68 66 L138 44 L244 78 L186 112 L92 146 Z" />
              </g>

              {/* Animated GPS proximity ring around active site */}
              {!calm2dMode && (
                <motion.circle
                  key={`ring-${activeSite.id}`}
                  cx={activeSite.x}
                  cy={activeSite.y}
                  r={18}
                  fill="none"
                  stroke={activeSiteHouse.accentHex}
                  strokeWidth="1.5"
                  initial={{ opacity: 0.7, scale: 0.65 }}
                  animate={{ opacity: [0.65, 0.08], scale: [0.7, 1.45] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut' }}
                  style={{ transformOrigin: `${activeSite.x}px ${activeSite.y}px` }}
                />
              )}
              <circle
                cx={activeSite.x}
                cy={activeSite.y}
                r={17}
                fill={activeSiteHouse.accentHex}
                opacity="0.14"
              />

              {/* Interactive POI Beacons */}
              {DEMO_SITES.map((site) => {
                const isSelected = site.id === activeSite.id;
                const accent = HOUSE_META[site.house].accentHex;
                return (
                  <g
                    key={site.id}
                    onClick={() => {
                      setAutoWalk(false);
                      setSelectedSiteId(site.id);
                    }}
                    className="cursor-pointer"
                  >
                    <circle cx={site.x} cy={site.y} r={14} fill="transparent" />
                    <circle
                      cx={site.x}
                      cy={site.y}
                      r={isSelected ? 9.5 : 7}
                      fill="#FFFFFF"
                      stroke={accent}
                      strokeWidth={isSelected ? 2.8 : 2}
                    />
                    <circle cx={site.x} cy={site.y} r={isSelected ? 3.8 : 2.8} fill={accent} />
                  </g>
                );
              })}

              {/* Small legend text */}
              <text x="12" y="16" fontSize="8" fill="#6B6251" fontWeight="600">
                50–100m GPS unlock radius · Public POIs only
              </text>
            </svg>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSite.id}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={settleTransition}
              className={`rounded-xl border p-3.5 space-y-1.5 ${activeSiteHouse.softBg} ${activeSiteHouse.borderClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center shrink-0"
                    style={{ borderColor: activeSiteHouse.accentHex }}
                  >
                    <HouseSymbol
                      house={activeSite.house}
                      className="w-4 h-4"
                      color={activeSiteHouse.accentHex}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-900 truncate">
                      {activeSite.name}
                    </div>
                    <div className="text-[11px] text-stone-600 truncate">
                      {activeSiteHouse.name} · {activeSite.category}
                    </div>
                  </div>
                </div>
                <span className="font-mono-nums text-[11px] font-semibold text-stone-700 shrink-0">
                  {activeSite.distanceM}m
                </span>
              </div>
              <div className="text-[11px] text-stone-800 leading-snug">
                <strong>Unlock:</strong> {activeSite.unlockAction}
              </div>
              <div className="text-[11px] text-stone-600 leading-snug">
                <strong>Digital trace:</strong> {activeSite.digitalTrace}
              </div>
              <div className="text-[10px] font-mono-nums text-stone-500 pt-0.5">
                {activeSite.osmExample}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Section 1: Five Houses × Real-World Landmark Mapping */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 shrink-0" />
            1. Core Concept · Auto-Assigning Houses to Landmarks
          </div>
          <h2 className="text-xl font-bold text-stone-900">
            Everyday Places Become Five-House Signet Sites
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-3xl leading-relaxed">
            Open-source place taxonomy maps parks, libraries, monuments, museums, and cafes straight to each House—so a
            single city export powers balanced play across neighborhoods without hand-placing pins.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {HOUSE_POI_MAPPINGS.map((item) => {
            const meta = HOUSE_META[item.house];
            const isHighlighted = activeSite.house === item.house;
            return (
              <button
                key={item.house}
                type="button"
                onClick={() => {
                  const match = DEMO_SITES.find((s) => s.house === item.house);
                  if (match) {
                    setAutoWalk(false);
                    setSelectedSiteId(match.id);
                  }
                }}
                className={`text-left rounded-xl border p-4 space-y-2 transition-all cursor-pointer ${
                  isHighlighted
                    ? `${meta.softBg} ${meta.borderClass} ring-2 ring-emerald-900/15`
                    : 'bg-stone-50/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center shrink-0"
                    style={{ borderColor: meta.accentHex }}
                  >
                    <HouseSymbol house={item.house} className="w-4 h-4" color={meta.accentHex} />
                  </span>
                  <span className="text-xs font-bold text-stone-900 leading-tight">
                    {meta.name}
                  </span>
                </div>
                <div className="text-xs font-medium text-stone-800 leading-snug">{item.places}</div>
                <div className="text-[11px] text-stone-600 leading-snug">{item.reward}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Recommended Geospatial & POI Data Stack */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="px-5 sm:px-6 py-5 sm:py-6 border-b border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 shrink-0" />
                <span>2. Recommended Geospatial &amp; POI Data Stack</span>
              </div>
              <h2 className="text-xl font-bold text-stone-900 leading-snug text-balance">
                Open Data First, Paid Layers Only When Justified
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-prose">
                Combine zero-cost open datasets for baseline site mapping with commercial layers for richer urban
                venues, 3D city flyovers, or optional flagship AR. Click any row below for activation timing.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter data stack providers"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-emerald-50 border border-emerald-200/70 max-w-full"
            >
              {(
                [
                  ['all', 'All (5)'],
                  ['open', 'Open & Free'],
                  ['commercial', 'Commercial / AR'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={stackFilter === key}
                  onClick={() => setStackFilter(key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stackFilter === key
                      ? 'bg-[#D1357A] text-white shadow-xs'
                      : 'text-stone-700 hover:text-stone-950'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <figure className="lg:col-span-6 min-w-0 rounded-xl border border-emerald-900/15 bg-stone-50/80 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setMapModalOpen(true)}
              aria-label="Open full-size Overpass turbo Sample image"
              className="group relative block w-full overflow-hidden bg-stone-100 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D1357A]"
            >
              <img
                src="/assets/live-ops-map.png"
                alt="Overpass turbo Sample showing neighborhood POI query and mapped Signet Site pins"
                className="w-full aspect-[16/9] object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
                loading="lazy"
              />
              <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-900/80 text-white text-[11px] font-medium px-2.5 py-1 shadow-sm absolute bottom-2.5 right-2.5 transition-opacity group-hover:bg-stone-900">
                <Maximize2 className="w-3 h-3 shrink-0" />
                <span>Inspect sample</span>
              </span>
            </button>
            <figcaption className="px-3.5 py-2.5 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-xs font-semibold text-stone-900">
                Overpass turbo Sample
              </span>
              <span className="text-[11px] text-stone-500">
                Click image to view full query &amp; pin layout
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-stone-50/90 border-b border-stone-200 text-xs font-semibold text-stone-700">
                <th className="py-3.5 px-5 sm:px-6 w-[26%]">Provider / Resource</th>
                <th className="py-3.5 px-4 w-[28%]">Best Role in Five Signets</th>
                <th className="py-3.5 px-5 sm:px-6 w-[46%]">Key 2026 Details &amp; Trade-Offs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              {visibleStack.map((row) => {
                const isExpanded = expandedRowId === row.id;
                return (
                  <React.Fragment key={row.id}>
                    <tr
                      onClick={() => setExpandedRowId((prev) => (prev === row.id ? null : row.id))}
                      className={`cursor-pointer transition-colors align-top ${
                        isExpanded ? 'bg-emerald-50/40' : 'hover:bg-stone-50/80'
                      }`}
                    >
                      <td className="py-4 px-5 sm:px-6 break-words">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="text-sm font-semibold text-stone-900 leading-snug">
                              {row.provider}
                            </div>
                            <div className="text-[11px] font-medium text-stone-500 leading-snug">
                              <span
                                className={
                                  row.tier === 'open' ? 'text-emerald-800 font-semibold' : 'text-amber-800 font-semibold'
                                }
                              >
                                {row.costLabel}
                              </span>
                              <span aria-hidden="true"> · </span>
                              <span className="font-mono-nums">{row.phaseTag}</span>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-stone-800 font-medium leading-relaxed break-words">
                        {row.role}
                      </td>
                      <td className="py-4 px-5 sm:px-6 text-stone-700 leading-relaxed break-words">
                        {row.details}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-stone-50/75">
                        <td
                          colSpan={3}
                          className="px-5 sm:px-6 py-3.5 border-t border-emerald-900/10 text-xs text-stone-700 leading-relaxed"
                        >
                          <strong className="text-emerald-950">When to turn on:</strong>{' '}
                          {row.whenToEnable}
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

      {/* Section 3: Interactive Four-Phase Development Roadmap */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 shadow-md shadow-emerald-950/10 space-y-5">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <Footprints className="w-4 h-4 shrink-0" />
            3. Four-Phase Development Roadmap
          </div>
          <h2 className="text-xl font-bold text-stone-900">
            From Paper Walktest to Flagship AR Events
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Sequence work so neighborhood walking fun is proven before paying for backend scale, commercial venue
            APIs, or visual-positioning AR.
          </p>
        </div>

        {/* Visual Horizon Bar */}
        <div className="hidden sm:flex w-full h-2.5 rounded-full bg-stone-100 overflow-hidden gap-0.5 p-0.5">
          {ROADMAP_PHASES.map((phase) => {
            const active = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                aria-label={`Select ${phase.label}: ${phase.title}`}
                onClick={() => setActivePhaseId(phase.id)}
                style={{ width: `${phase.spanPct}%` }}
                className={`h-full rounded-full transition-colors cursor-pointer ${
                  active ? 'bg-[#D1357A]' : 'bg-emerald-200/80 hover:bg-emerald-300'
                }`}
              />
            );
          })}
        </div>

        {/* Phase Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Development phases">
          {ROADMAP_PHASES.map((phase) => {
            const active = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePhaseId(phase.id)}
                className={`relative text-left rounded-xl p-4 border transition-colors cursor-pointer space-y-1 ${
                  active
                    ? 'bg-emerald-900 border-emerald-900 text-white shadow-sm'
                    : 'bg-stone-50/75 border-stone-200 text-stone-900 hover:bg-stone-100'
                }`}
              >
                <div
                  className={`text-[11px] font-mono-nums font-semibold ${
                    active ? 'text-emerald-200' : 'text-stone-500'
                  }`}
                >
                  {phase.label} · {phase.timeline}
                </div>
                <div className="text-sm font-bold leading-snug">{phase.title}</div>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activePhase.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4 }}
            transition={settleTransition}
            className="rounded-xl border border-stone-200 bg-stone-50/65 p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-mono-nums font-semibold text-emerald-800">
                  {activePhase.label} · {activePhase.timeline}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                  {activePhase.title}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">{activePhase.summary}</p>
              </div>
              <div className="text-xs text-stone-600 max-w-xs space-y-0.5">
                <div className="font-semibold text-stone-900">Primary Stack</div>
                <div className="leading-relaxed">{activePhase.stack}</div>
              </div>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-stone-800 leading-relaxed pt-3 border-t border-stone-200/90">
              {activePhase.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span className="text-[#D1357A] font-bold shrink-0 mt-0.5">•</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="text-xs text-emerald-950 bg-emerald-50/80 border border-emerald-200 rounded-lg px-4 py-2.5 flex items-start gap-2">
              <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Milestone goal:</strong> {activePhase.exitGoal}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Section 4: Key Risks & Design Guardrails */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10 space-y-2.5">
          <div className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
            <Wallet className="w-4 h-4 shrink-0" />
            4. Key Risks &amp; Guardrails · Cost Control
          </div>
          <h3 className="text-lg font-bold text-stone-900">
            Zero-Cost Validation Before Metered APIs
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            Start with <strong>Overture Maps</strong> and <strong>OpenStreetMap</strong> to keep data costs at{' '}
            <strong>$0</strong> while validating real-world gameplay. Layer in Google 3D Tiles or Foursquare calls only
            once player retention justifies usage-based billing.
          </p>
        </div>

        <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-md shadow-emerald-950/10 space-y-2.5">
          <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            4. Key Risks &amp; Guardrails · Safety &amp; Accessibility
          </div>
          <h3 className="text-lg font-bold text-stone-900">
            Public Ground Only, Plus a 2D Fallback
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            Keep every active Signet Site on <strong>public sidewalks, parks, and plazas</strong>—never private
            property. Always ship a fast <strong>2D map fallback</strong> for devices that struggle with 3D WebGL or
            players who prefer reduced motion.
          </p>
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 px-3.5 py-2.5 text-xs text-emerald-950 leading-relaxed flex items-start gap-2">
            <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong>Family &amp; account controls:</strong> Live action sites can be{' '}
              <strong>age-tailored to each account</strong> and restricted to{' '}
              <strong>parent-approved hours</strong>, so outdoor play stays safe and appropriate for every player.
            </span>
          </div>
          <div className="text-xs text-stone-600 flex items-center gap-1.5 pt-0.5">
            <Accessibility className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Toggle “2D Calm” on the preview map above to mirror reduced-motion play.</span>
          </div>
        </div>
      </div>

      {/* Bottom Producer Cross-Navigation */}
      {onNavigate && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 border border-emerald-900/15 rounded-2xl px-6 py-4 shadow-xs">
          <div className="text-xs text-stone-700">
            <strong>Producer-only draft:</strong> This TBD tab is hidden from Player View. Explore how youth safety
            and scaling connect to a live-action rollout.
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
              onClick={() => onNavigate('architecture')}
              className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Architecture Brief
            </button>
            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="px-3.5 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              Card Arena
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
      {/* Full-size Map Sample Lightbox */}
      <AnimatePresence>
        {mapModalOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setMapModalOpen(false)}
            className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs p-4 sm:p-6 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Overpass turbo Sample full preview"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              transition={settleTransition}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
            >
              <div className="px-4 sm:px-5 py-3 border-b border-stone-200 flex items-center justify-between gap-3">
                <div className="text-sm font-bold text-stone-900">
                  Overpass turbo Sample
                </div>
                <button
                  type="button"
                  onClick={() => setMapModalOpen(false)}
                  aria-label="Close sample preview"
                  className="w-8 h-8 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 sm:p-3 bg-stone-100 max-h-[82vh] overflow-auto">
                <img
                  src="/assets/live-ops-map.png"
                  alt="Overpass turbo Sample full preview"
                  className="w-full h-auto rounded-lg block"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

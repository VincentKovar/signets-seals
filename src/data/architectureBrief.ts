export type ArchitecturePillarId = 'all' | 'rules' | 'infra' | 'liveops' | 'qa';

export type PillarKey = Exclude<ArchitecturePillarId, 'all'>;

export interface PillarMeta {
  id: PillarKey;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
}

export interface ComparisonRow {
  id: string;
  pillar: PillarKey;
  capability: string;
  todayStatus: string;
  todayDetail: string;
  targetStatus: string;
  targetDetail: string;
  enterpriseDetail: string;
  phaseRef: string;
  ctoRisk: string;
  solve: string;
  tradeOff: string;
}

export interface RoadmapPhase {
  id: 'phase1' | 'phase2' | 'phase3' | 'phase4';
  index: string;
  title: string;
  horizon: string;
  scaleBand: string;
  cardBand: string;
  objective: string;
  deliverables: string[];
  exitCriteria: string[];
  riskRetired: string;
  isCeilingNote?: boolean;
}

export interface CtoFaqItem {
  id: string;
  question: string;
  shortAnswer: string;
  detail: string;
  tradeOff: string;
}

export const CODEBASE_SNAPSHOT = [
  { label: 'Catalog Cards', value: '30', note: '6 per House across 5 Signet Houses' },
  { label: 'Engine Definitions', value: '32', note: '30 catalog + 2 core fixtures in JSON' },
  { label: 'Vault Progression', value: '25', note: '12 Arena · 6 Seal · 4 Physical · 2 Riddle · 1 Starter' },
  { label: 'Engine Tests', value: '14', note: '10 edge-case assertions + 4 bug probes' },
  { label: 'Social Pod Cap', value: '150', note: 'Dunbar 5 / 15 / 50 / 150 with Charter Split' },
] as const;

export const PILLARS: PillarMeta[] = [
  {
    id: 'rules',
    label: 'Rules Engine & Data DSL',
    shortLabel: 'Rules & DSL',
    headline: 'From 32 JSON definitions to composable 500–2,000+ card interactions',
    summary:
      'Keep the pure, deterministic engine already separating logic from UI—extend its schema with composable conditions, continuous-effect layers, and priority windows.',
  },
  {
    id: 'infra',
    label: 'Server, DB & WebSocket Scaling',
    shortLabel: 'Infra & WS',
    headline: 'From single-node in-memory Maps to authoritative multi-region fleets',
    summary:
      'Move duel authority off the client onto stateless/sharded game workers communicating through Redis pub/sub and durable regional storage.',
  },
  {
    id: 'liveops',
    label: 'Live-Ops, Sets & Economy',
    shortLabel: 'Live-Ops & Economy',
    headline: 'From static repo bundles to versioned sets, kill-switches, and escrow ledgers',
    summary:
      'Ship expansions, balance bans, physical-card serial claims, and booster economies safely without forcing full client redeploys.',
  },
  {
    id: 'qa',
    label: 'CI/CD, Balance Sim & Observability',
    shortLabel: 'QA & Observability',
    headline: 'From manual assertions to automated meta simulation and desync detection',
    summary:
      'Gate every card set with schema validation, golden replays, Monte Carlo bot matchups, and live client-vs-server state hash comparison.',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  // === RULES ENGINE & DATA DSL ===
  {
    id: 'rules-schema',
    pillar: 'rules',
    capability: 'Card Schema & Effect Expressiveness',
    todayStatus: 'Foundation',
    todayDetail:
      '32 JSON definitions with 4 triggers (ON_PLAY, ON_CRACK, ON_INTERCEPT, ON_TURN_START), 6 actions, and 4 target scopes.',
    targetStatus: 'Composable DSL',
    targetDetail:
      'Versioned schema supporting conditional predicates, durations, replacement triggers, cost modifiers, and multi-step targeting.',
    enterpriseDetail:
      'Full domain-specific scripting / typed bytecode with formal timing layers (Lorcana bag / MTG stack & 7-layer continuous effects).',
    phaseRef: 'Phase 1 → Phase 3',
    ctoRisk:
      'Every new keyword or triggered combo forces ad-hoc TypeScript branches inside the core reducer, causing regressions across older sets.',
    solve:
      'Treat card behaviors as validated AST/JSON primitives evaluated by a small, pure interpreter with version-pinned rule semantics per set.',
    tradeOff:
      'Building a constrained DSL takes upfront engineering discipline and limits "anything goes" card text—which actually keeps mobile UX and QA tractable.',
  },
  {
    id: 'rules-keywords',
    pillar: 'rules',
    capability: 'Keyword Coverage & Layer Resolution',
    todayStatus: 'Partial',
    todayDetail:
      'Catalog labels Cipher-Veiled, Cipher-Swift, Quick-Stamp, Gatekeeper, Cipher-Shift, Resonance, and Clue-Lock—but most engine definitions currently carry empty effects arrays.',
    targetStatus: 'Full Parity',
    targetDetail:
      'Every catalog keyword implemented as executable modifiers checked inside legality guards, targeting filters, and deterministic layer ordering.',
    enterpriseDetail:
      'Priority-passing stack, state-based action loops with cycle guards, and automated judge-style rules documentation generated from code.',
    phaseRef: 'Phase 1 → Phase 3',
    ctoRisk:
      'A gap between card copy and engine enforcement breaks trust immediately once players discover a keyword does not actually block or shift in play.',
    solve:
      'Eliminate unimplemented keyword stubs and mandate a CI parity check ensuring every printed keyword maps to a tested engine capability.',
    tradeOff:
      'Adding strict layer ordering adds mental overhead for designers, so reserve instant-speed priority windows only if competitive sets require them.',
  },
  {
    id: 'rules-determinism',
    pillar: 'rules',
    capability: 'Deterministic Replay & Errata Safety',
    todayStatus: 'Built',
    todayDetail:
      'Seeded PRNG shuffle, immutable GameState transitions, and MatchRecorder storing actionHistory outside live state.',
    targetStatus: 'Pinned Versions',
    targetDetail:
      'Every replay stores engineVersion + cardCatalogHash so historical matches remain faithfully reproducible after balance patches or errata.',
    enterpriseDetail:
      'Cross-platform deterministic VM (client prediction + server replay + tournament VOD verification) across millions of archived games.',
    phaseRef: 'Phase 1 → Phase 4',
    ctoRisk:
      'Updating a card cost or effect silently breaks replay playback, customer-support dispute resolution, and tournament VOD archives.',
    solve:
      'Keep card catalogs immutable per release tag; ship errata as a new catalog revision while preserving read-only snapshots for old replays.',
    tradeOff:
      'Increases cold-storage footprint for archived catalog JSONs, which is negligible (kilobytes per set) compared to replay integrity.',
  },
  {
    id: 'rules-rotation',
    pillar: 'rules',
    capability: 'Format Rotation & Card Pool Ceiling',
    todayStatus: 'Single Pool',
    todayDetail: 'One unified 30-card catalog powering starter decks, Arena duels, and Vault rewards.',
    targetStatus: '500+ Cards',
    targetDetail:
      'Format-tagged pools (Standard Seasonal, Sealed Draft, Legacy Archive) declared in metadata so deck validation stays O(deck size).',
    enterpriseDetail:
      '2,000–25,000+ cards across multi-year rotations, curated ban lists per format, and lazy-loaded set metadata/art bundles.',
    phaseRef: 'Phase 3 → Phase 4',
    ctoRisk:
      'Unbounded eternal card pools cause exponential interaction bugs and lock new players out of competitive play.',
    solve:
      'Design format tags and rotation windows into card definitions early, even while the launch pool is under 150 cards.',
    tradeOff:
      'Players dislike losing favorite cards on rotation, so always maintain a playable Legacy Archive queue alongside rotating competitive play.',
  },

  // === SERVER, DB & WEBSOCKET SCALING ===
  {
    id: 'infra-authority',
    pillar: 'infra',
    capability: 'Duel Authority & Anti-Cheat',
    todayStatus: 'Client-Trusted',
    todayDetail:
      'WebSocket server checks whose turn it is on duel:sync, but accepts client-computed GameState snapshots as-is.',
    targetStatus: 'Authoritative',
    targetDetail:
      'Clients send signed GameCommand intents only; server runs RulesEngine.dispatch(), filters hidden hand/deck info, and broadcasts deltas.',
    enterpriseDetail:
      'Dedicated server-authoritative match actors with server-side fog-of-war projections, rate limits, and automated cheat heuristics.',
    phaseRef: 'Phase 1',
    ctoRisk:
      'Any modified client can forge Clues, inspect an opponent’s deck order, or replay illegal Wax draws—fatal to ranked play or paid prizes.',
    solve:
      'Because the TypeScript RulesEngine is already pure and side-effect-free, import and execute the exact same module inside the server worker.',
    tradeOff:
      'Adds one network round-trip per action; mitigate with optimistic client previews for instant feel while reconciling against authoritative server acks.',
  },
  {
    id: 'infra-rooms',
    pillar: 'infra',
    capability: 'WebSocket Routing & State Store',
    todayStatus: 'Single Node',
    todayDetail:
      'In-memory JavaScript Maps inside one Express/ws process hold all online explorers, duel rooms, and co-op puzzle rooms.',
    targetStatus: 'Sharded Fleet',
    targetDetail:
      'Stateless WS gateways behind load balancers, sticky room routing via Redis pub/sub, and checkpointed match state for zero-drop restarts.',
    enterpriseDetail:
      'Multi-region game server orchestration (e.g., Agones / Kubernetes / managed matchmaker) with regional latency routing and hot failover.',
    phaseRef: 'Phase 2',
    ctoRisk:
      'A single container restart wipes every live duel and Seal Chamber; horizontal autoscaling breaks because users on node A cannot see rooms on node B.',
    solve:
      'Externalize room membership and pub/sub broadcasts to Redis immediately before running >1 server replica; snapshot matches after every turn.',
    tradeOff:
      'Adds operational complexity and modest infrastructure cost, so keep single-node mode available for fast local development and low-cost staging.',
  },
  {
    id: 'infra-db',
    pillar: 'infra',
    capability: 'Database Topology & Hot Contention',
    todayStatus: 'Hybrid Prototype',
    todayDetail:
      'Firestore document store for profiles/guilds/trades paired with browser localStorage fallbacks; static cipher answers in server code.',
    targetStatus: 'Split Tiers',
    targetDetail:
      'Keep Firestore for profiles, Dunbar Archives (hard-capped at 150 docs/group), and presence metadata; add ACID transactional ledger for inventory & trades.',
    enterpriseDetail:
      'Multi-region sharded relational + document + event-stream stack isolating high-write match telemetry from financial/inventory ledgers.',
    phaseRef: 'Phase 2 → Phase 3',
    ctoRisk:
      'Global leaderboards, auction writes, and trade swaps trigger hot-document contention, duplicate-item exploits, and runaway read/write bills.',
    solve:
      'Route Dunbar social pods to naturally sharded collections (150-member cap prevents fan-out storms), and enforce idempotency keys on every economy write.',
    tradeOff:
      'Maintaining two persistence tiers requires clear data ownership boundaries—never store duplicated canonical balances in both stores.',
  },

  // === LIVE-OPS, SETS & ECONOMY ===
  {
    id: 'liveops-manifests',
    pillar: 'liveops',
    capability: 'Set Delivery & Balance Kill-Switches',
    todayStatus: 'Static Bundle',
    todayDetail:
      'Card catalog, Vault definitions, and art paths ship inside the main web bundle; cipher answers are hardcoded inside server.ts.',
    targetStatus: 'Signed Manifests',
    targetDetail:
      'Immutable JSON set manifests and art served via CDN, paired with server feature flags to suspend/ban broken cards or rooms in seconds.',
    enterpriseDetail:
      'Staged regional rollout pipelines, A/B reward tuning, live event calendars, and dynamic hot-patching across web, iOS, and Android clients.',
    phaseRef: 'Phase 2',
    ctoRisk:
      'A game-breaking infinite combo discovered on Friday night forces an emergency app rebuild and store review wait while ranked ladders collapse.',
    solve:
      'Decouple set content from executable code using SHA-256-signed manifests plus a remote ban/disable flag read at match creation.',
    tradeOff:
      'Requires strict backward compatibility checks between client engine versions and newly downloaded card manifests.',
  },
  {
    id: 'liveops-economy',
    pillar: 'liveops',
    capability: 'Packs, RNG & Trade Escrow Ledger',
    todayStatus: 'Client-Assisted',
    todayDetail:
      'Fixed 50-Wax booster packs and prototype Trade Bazaar escrow; limited auditability for high-value collectibles or refunds.',
    targetStatus: 'Double-Entry Ledger',
    targetDetail:
      'Cryptographically seeded server pack RNG, atomic two-party trade escrow with rollback, idempotency keys, and immutable audit entries.',
    enterpriseDetail:
      'Fraud scoring, chargeback reversal workflows, regional pricing compliance, loot-table odds disclosure, and youth spend-cap gates.',
    phaseRef: 'Phase 2 → Phase 3',
    ctoRisk:
      'Race conditions or duplicated trade requests print unlimited Rare cards, destroying secondary-market and player trust overnight.',
    solve:
      'Record every Wax debit, pack open, and card transfer as append-only balanced ledger entries inside a single serializable transaction.',
    tradeOff:
      'Append-only ledgers are harder to ad-hoc patch than mutable integer fields—rely on compensating reversal transactions instead of deletes.',
  },
  {
    id: 'liveops-physical',
    pillar: 'liveops',
    capability: 'Physical-to-Digital Card Bridge',
    todayStatus: 'Shared Codes',
    todayDetail:
      '4 printed sample Puzzle Cards (#05, #13, #19, #21) verified against static server codes—ideal for demos, not retail anti-duplication.',
    targetStatus: 'Unique Serials',
    targetDetail:
      'HMAC-signed, single-claim QR/serial codes generated per print batch with rate-limited redemption and batch revocation controls.',
    enterpriseDetail:
      'Print-partner key escrow, retail anti-scalping analytics, regional promo tracking, and event-specific QR claim windows.',
    phaseRef: 'Phase 2',
    ctoRisk:
      'One photo of a static code posted on social media unlocks paid physical Vaults for every player globally.',
    solve:
      'Separate demo puzzles (shared codes OK) from retail print runs using one-time server-tracked serial hashes tied to batch metadata.',
    tradeOff:
      'Adds print-house coordination and customer support flows for misprinted or already-redeemed cards.',
  },

  // === CI/CD, BALANCE SIM & OBSERVABILITY ===
  {
    id: 'qa-ci',
    pillar: 'qa',
    capability: 'Automated Test Runner & Golden Replays',
    todayStatus: 'Manual Script',
    todayDetail:
      '14 assertions exist in edgeCases.test.ts plus tsc --noEmit via npm run lint, but no test script or CI gate runs them automatically.',
    targetStatus: 'PR & Release Gates',
    targetDetail:
      'Automated CI executes unit suites, JSON schema validation, keyword parity checks, and hundreds of golden MatchReplay snapshots on every PR.',
    enterpriseDetail:
      'Matrix CI testing across historical rules engine versions, fuzz tests generating millions of random legal moves, and nightly regression sweeps.',
    phaseRef: 'Phase 1',
    ctoRisk:
      'Edge-case bugs (e.g., simultaneous lethal damage or empty target pools) creep back in silently during rapid content sprints.',
    solve:
      'Wire the existing edge-case suite into a single CI test command immediately, then capture every real bug report as a permanent MatchReplay fixture.',
    tradeOff:
      'Minimal cost—runs in seconds because the pure RulesEngine needs no browser, database, or WebSocket mocks.',
  },
  {
    id: 'qa-balance',
    pillar: 'qa',
    capability: 'Automated Meta & Balance Simulation',
    todayStatus: 'Not Built',
    todayDetail: 'Manual playtesting in Card Arena against House rival decks.',
    targetStatus: 'Bot-vs-Bot Sim',
    targetDetail:
      'Headless Node worker pool runs tens of thousands of heuristic AI matches per candidate set, flagging >58% win-rate outliers and infinite loops.',
    enterpriseDetail:
      'Evolutionary deck-building bots exploring emergent combos across 2,000+ cards before print lock—catching broken loops months ahead of retail.',
    phaseRef: 'Phase 3 → Phase 4',
    ctoRisk:
      'Physical print runs cannot be easily patched; one under-costed combo card breaks an entire quarterly expansion.',
    solve:
      'Leverage headless RulesEngine speed to run 10K–100K seeded games in CI before locking any set manifest for print or digital launch.',
    tradeOff:
      'Heuristic bots miss subtle human bluffing and meta psychology, so combine simulation reports with curated human playtesting pods.',
  },
  {
    id: 'qa-observability',
    pillar: 'qa',
    capability: 'Production Telemetry & Desync Alerts',
    todayStatus: 'Console Logs',
    todayDetail: 'Basic /api/health endpoint and console logging; no structured traces, metrics, or mismatch alerts.',
    targetStatus: 'Full Observability',
    targetDetail:
      'Structured logs, OpenTelemetry traces across WS → DB, card win/pick dashboards, and live client-vs-server state-hash desync alerts.',
    enterpriseDetail:
      'Per-region SLO burn alerts, automated canary rollback on error-rate spikes, live economy anomaly alarms, and player-replay bug ingestion.',
    phaseRef: 'Phase 1 → Phase 3',
    ctoRisk:
      'Without state-hash telemetry and replay capture, teams spend days unable to reproduce intermittent "my card vanished" support tickets.',
    solve:
      'Emit a lightweight SHA-256 state hash alongside every turn checkpoint and attach replay IDs to every error log and player report.',
    tradeOff:
      'High-cardinality logging can bloat observability bills; sample normal turns aggressively while capturing 100% of errors and desyncs.',
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase1',
    index: 'Phase 01',
    title: 'Harden the Core',
    horizon: 'Foundation Milestone',
    scaleBand: 'Up to 10K MAU',
    cardBand: '50–120 Cards',
    objective:
      'Close the gap between prototype convenience and trustworthy execution before expanding content or marketing spend.',
    deliverables: [
      'Move duel resolution onto the server: clients submit GameCommand intents, server runs RulesEngine and filters private hand/deck data.',
      'Implement executable DSL handlers for all 7 printed keywords (Cipher-Veiled, Cipher-Swift, Quick-Stamp, Gatekeeper, Cipher-Shift, Resonance, Clue-Lock).',
      'Wire the 14 existing edge-case assertions into automated CI alongside JSON card-schema validation and engine-version tags.',
      'Add structured error logging and attach MatchReplay IDs to failed commands and bug reports.',
    ],
    exitCriteria: [
      'Zero client-trusted state mutations accepted in ranked or Vault-unlocking duels.',
      '100% of printed keywords verified by automated unit tests and golden replays.',
      'Automated CI passes schema check, typecheck, and replay determinism on every commit.',
    ],
    riskRetired: 'Client cheating, keyword drift, and silent rules regressions.',
  },
  {
    id: 'phase2',
    index: 'Phase 02',
    title: 'Horizontal Play & Live-Ops',
    horizon: 'Commercial Launch Milestone',
    scaleBand: '10K–100K MAU',
    cardBand: '150–300 Cards',
    objective:
      'Decouple runtime capacity and content drops from single-server restarts and full client deployments.',
    deliverables: [
      'Externalize WebSocket room routing and presence via Redis pub/sub so game servers scale horizontally across multiple replicas.',
      'Serve signed, immutable set manifests and art packs from a CDN with instant server-side card ban / room kill-switch flags.',
      'Introduce an ACID double-entry ledger with idempotency keys for booster pack RNG, Wax balances, and Trade Bazaar escrow.',
      'Replace shared static Vault codes on retail print runs with HMAC-signed, single-claim serial/QR hashes.',
    ],
    exitCriteria: [
      'Rolling server deploys preserve active matches without dropping room state.',
      'Broken card can be disabled globally in under 60 seconds without rebuilding clients.',
      'Zero duplicate-card or double-spend anomalies under concurrent trade load tests.',
    ],
    riskRetired: 'Single-node outages, emergency redeploy bottlenecks, and economy exploits.',
  },
  {
    id: 'phase3',
    index: 'Phase 03',
    title: 'TCG-Grade Scale',
    horizon: 'Target Benchmark Milestone',
    scaleBand: '100K–1M MAU',
    cardBand: '500+ Cards',
    objective:
      'Support recurring quarterly sets, competitive seasons, and reliable multi-region play with proactive balance tooling.',
    deliverables: [
      'Deploy multi-region game server fleets with latency-based matchmaking and automated turn-checkpoint failover.',
      'Upgrade the RulesEngine with formal continuous-effect layer ordering, replacement triggers, and optional priority windows.',
      'Run headless Monte Carlo bot-vs-bot balance simulations (10K–100K games per candidate set) prior to digital/print lock.',
      'Launch rotating seasonal formats (Standard vs. Legacy Archive) plus live client-vs-server desync hash alerting and canary rollouts.',
    ],
    exitCriteria: [
      'Quarterly 100+ card expansions ship via manifest pipeline with zero core-engine rewrites.',
      'Automated balance reports flag outlier win rates and infinite loops before print lock.',
      'Every production desync alert automatically preserves a reproducible MatchReplay bundle.',
    ],
    riskRetired: 'Regional latency spikes, runaway meta power-creep, and un-reproducible bugs.',
  },
  {
    id: 'phase4',
    index: 'Phase 04',
    title: 'Ceiling Path: 2,000+ Cards',
    horizon: 'Optional Enterprise Horizon',
    scaleBand: '1M+ MAU',
    cardBand: '2,000+ Cards',
    objective:
      'Anticipate what uniquely shifts when Five Signets crosses into multi-year Lorcana / Magic: The Gathering catalog territory.',
    deliverables: [
      'Incremental set asset and metadata streaming so web/mobile clients never download 2,000+ card definitions at cold start.',
      'Pairwise and triplet interaction fuzzing across the full eternal card pool to catch rare loop crashes automatically.',
      'Dedicated rules-QA workbench with visual step-by-step stack inspection and multi-version replay pinning.',
      'Optional targeted runtime offload (Rust/Go worker) strictly for high-throughput headless simulation—keeping one spec as truth.',
    ],
    exitCriteria: [
      'Cold-start client payload stays bounded regardless of total historical card count.',
      'All eternal-format card pairs pass nightly automated loop and termination fuzz sweeps.',
      'Regional data residency and youth-cohort isolation hold across sharded Archives.',
    ],
    riskRetired: 'Combinatorial interaction explosions, client bundle bloat, and multi-year maintenance drag.',
    isCeilingNote: true,
  },
];

export const CTO_FAQS: CtoFaqItem[] = [
  {
    id: 'faq-rewrite',
    question: 'Do we have to throw away this framework and rewrite from scratch to reach 500+ cards?',
    shortAnswer: 'No — the core separation is already right.',
    detail:
      'Most prototype card games fail to scale because game rules are tangled inside React components. Five Signets already isolates a pure, deterministic RulesEngine with JSON-serializable card definitions, immutable state snapshots, seeded shuffling, and externalized MatchReplay bundles. You harden the boundary (server authority, richer DSL, CI gates) rather than starting over.',
    tradeOff:
      'If a studio ever needs extreme simulation throughput for millions of daily AI games at 2,000+ cards, the pure TS rules spec can be mirrored or compiled—wait until profiling proves Node is the bottleneck.',
  },
  {
    id: 'faq-third-party',
    question: 'Why not adopt a heavyweight game backend (Colyseus, Nakama, Agones) immediately?',
    shortAnswer: 'Adopt orchestration when replica count justifies it.',
    detail:
      'During Phases 0–1 (single studio, prototype to early beta), an Express + WebSocket process sharing TypeScript types with the client delivers the fastest iteration speed. Once you move into Phase 2 (10K–100K MAU) with multiple replicas, plugging the same pure RulesEngine inside a managed room framework or Redis-backed worker fleet avoids re-inventing matchmaking, heartbeats, and failover.',
    tradeOff:
      'Waiting keeps early burn low; the discipline required is keeping RulesEngine completely free of Express, DOM, or database imports so it stays portable.',
  },
  {
    id: 'faq-firestore',
    question: 'Will Firestore bottleneck a trading card economy and social community at 500K MAU?',
    shortAnswer: 'Good for Dunbar pods; pair with an ACID ledger for economy.',
    detail:
      'Because Five Signets caps social Archives at 150 members via Charter Split, guild/community documents are naturally sharded and avoid the mega-guild fan-out problem that breaks flat chat systems. However, booster pack RNG, high-frequency trades, and Wax balances belong in a strict transactional double-entry ledger with idempotency keys rather than ad-hoc document updates.',
    tradeOff:
      'Operating a split persistence tier adds clear ownership rules, which is far easier to audit than debugging item-duplication exploits in a live economy.',
  },
  {
    id: 'faq-errata',
    question: 'What happens to old replays and tournaments when a card is errata’d or banned?',
    shortAnswer: 'Pin every replay to an immutable catalog hash.',
    detail:
      'Live matches read the active format manifest and ban list. Completed matches store their seed, actionHistory, engineVersion, and cardCatalogHash—so disputes and tournament archives replay deterministically against the exact ruleset that existed that day, even years later.',
    tradeOff:
      'Requires keeping old read-only JSON manifests archived, which costs pennies per year compared to rewriting replay records.',
  },
  {
    id: 'faq-lorcana-gap',
    question: 'What is the honest difference between 500 cards and 2,000+ cards (Lorcana / MTG class)?',
    shortAnswer: 'Combinatorial QA and rules layering, not raw server QPS.',
    detail:
      'Serving turn-based card packets is lightweight compared to 60-Hz action shooters. The hard part at 2,000+ cards is rules complexity: continuous-effect layering, replacement effects, infinite-loop detection, format rotation, client asset streaming, and automated pairwise fuzz testing so a year-1 card never silently crashes a year-5 mechanic.',
    tradeOff:
      'Invest in automated balance/fuzz tooling and strict DSL constraints early—design discipline beats hardware spending every time at TCG scale.',
  },
];

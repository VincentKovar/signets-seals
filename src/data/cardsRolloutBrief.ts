export type PromoQuarterId = 'giveaways' | 'fwp' | 'puzzles' | 'open';
export type PrizeCategoryId = 'all' | 'physical_cards' | 'playable_packs' | 'lore' | 'discounts';
export type RolloutWaveId = 'all' | 'wave1' | 'wave2' | 'wave3';

export interface ExternalLinkRef {
  label: string;
  url: string;
  role: string;
}

export interface EcosystemPillar {
  id: string;
  kicker: string;
  title: string;
  countLabel: string;
  summary: string;
  bullets: string[];
  accentClass: string;
}

export interface PromoJourneyStep {
  step: string;
  shortTitle: string;
  title: string;
  location: string;
  detail: string;
  outcome: string;
}

export interface PromoQuarter {
  id: PromoQuarterId;
  share: string;
  title: string;
  purchaseRule: string;
  shortSummary: string;
  examples: string[];
  ageGuidance: string;
  howItWorks: string;
  barClass: string;
  activeBorderClass: string;
  activeBgClass: string;
  textAccentClass: string;
}

export interface VaultPrizeRow {
  id: string;
  vaultBand: string;
  category: Exclude<PrizeCategoryId, 'all'>;
  categoryLabel: string;
  format: 'Digital' | 'Physical' | 'Hybrid';
  prizeTitle: string;
  exampleDetail: string;
  fulfillment: string;
}

export interface RolloutPartner {
  id: string;
  channel: string;
  wave: Exclude<RolloutWaveId, 'all'>;
  waveLabel: string;
  quarterTie: string;
  roleSummary: string;
  formatIdea: string;
  links: ExternalLinkRef[];
  note?: string;
}

export const CARD_ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: 'playable',
    kicker: 'Playable Core',
    title: 'Game Deck Cards',
    countLabel: '30 launch cards · 5 Houses',
    summary:
      'Built for Best-of-3 duels in the Card Arena today and printable tabletop sets as the catalog expands. Cards belong to Solis, Lumen, Verdant, Crimson, or Umbra.',
    bullets: [
      '3 playable card types: Imprints (characters), Writs (actions), and Deck Relic Cards',
      '4 rarities: Common, Uncommon, Rare, and Vault Epic',
      'Separate from 6 Collectible Vault Relics (Vault trophy artifacts, not for decks)',
    ],
    accentClass: 'text-emerald-900',
  },
  {
    id: 'promo',
    kicker: 'Marketing Only · Non-Playable',
    title: 'Physical Promo Cards',
    countLabel: '25% × 4 rollout model',
    summary:
      'Foil or heavyweight keepsake cards handed out offline—not legal inside competitive decks. Each card pairs House lore art on the front with a Vault QR code on the back.',
    bullets: [
      'Zero power-creep risk: keeps gameplay fair for new players',
      'Bridges real-world foot traffic directly into the 25-Vault Atlas',
      'Low-cost print run suited for library counters, registers, and mailers',
    ],
    accentClass: 'text-[#9D1D58]',
  },
  {
    id: 'prizes',
    kicker: '25-Vault Reward Layer',
    title: 'Digital & Physical Prizes',
    countLabel: '25 Vaults · Tiered milestones',
    summary:
      'Solving Vaults unlocks a mix of instant digital media (comics, audio stories, booster Wax) and real-world perks—store pickups, playable packs, or print discounts.',
    bullets: [
      'Instant digital rewards keep free online play gratifying on day one',
      'Physical redemptions drive repeat visits to retail & library partners',
      'Discount vouchers offset print, book, and shipping costs sustainably',
    ],
    accentClass: 'text-amber-900',
  },
];

export const PROMO_JOURNEY_STEPS: PromoJourneyStep[] = [
  {
    step: '01',
    shortTitle: 'Pick Up Card',
    title: 'Discover at a Partner Venue or Event',
    location: 'Library · Store · Comic Shop · Puzzle Solve',
    detail:
      'A player receives a free non-playable promo card from a library display, as a free-with-purchase register insert, via an on-site puzzle win, or through a no-purchase-required giveaway.',
    outcome: 'Brings families & curious readers into the world with zero friction.',
  },
  {
    step: '02',
    shortTitle: 'Flip & Scan',
    title: 'Flip the Keepsake for the Vault Code',
    location: 'Card Back · QR / Short Code',
    detail:
      'The front celebrates collectible House art and a teaser clue. Flipping it over reveals a plain non-playable notice, a scannable QR link, and a short human-readable Vault code.',
    outcome: 'Works on any phone camera—no app store download required to start.',
  },
  {
    step: '03',
    shortTitle: 'Unlock Vault',
    title: 'Enter the Code or Crack the Chamber',
    location: 'Five Signets · Vault Atlas',
    detail:
      'The player lands directly on the matching Vault inside Five Signets. Entering the code—or solving the paired puzzle—breaks the Seal and saves progress to their account or local demo.',
    outcome: 'Turns one-time foot traffic into an active online explorer.',
  },
  {
    step: '04',
    shortTitle: 'Earn Reward',
    title: 'Claim Lore, Packs, or Store Perks',
    location: 'Digital Library · Partner Pickup · Discount',
    detail:
      'Unsealing a Vault awards instant digital rewards (comics, audio stories, Signet Wax) and optional partner perks such as an in-store promo pick-up, playable pack credit, or book discount.',
    outcome: 'Loops digital players right back into partner bookstores and game shops.',
  },
];

export const PROMO_QUARTERS: PromoQuarter[] = [
  {
    id: 'giveaways',
    share: '25%',
    title: 'Partner Giveaways',
    purchaseRule: 'Free · No Purchase',
    shortSummary: 'Community-first drops placed at public libraries, schools, museums, and family reading nights.',
    examples: [
      'Public library summer reading desks & teen game clubs',
      'Museum, science center, and cultural venue clue stations',
      'Family festivals, maker faires, and educator kits',
    ],
    ageGuidance: 'Designed for all ages (8–14 focus); zero email or account required to accept a physical card.',
    howItWorks:
      'Partners receive small, easy-to-store countertop bundles with a one-page host sheet explaining how readers flip, scan, and unlock a companion puzzle at home or on library computers.',
    barClass: 'bg-emerald-600',
    activeBorderClass: 'border-emerald-500',
    activeBgClass: 'bg-emerald-50/75',
    textAccentClass: 'text-emerald-900',
  },
  {
    id: 'fwp',
    share: '25%',
    title: 'Free With Purchase',
    purchaseRule: 'Register Bonus',
    shortSummary: 'Point-of-sale promo inserts tucked into bags at comic shops, indie bookstores, game stores, and tentpole retail.',
    examples: [
      'Local game stores (booster or board-game checkout bonus)',
      'Comic shops (tucked into Free Comic Book Day or pull-list bags)',
      'Indie bookstores & Barnes & Noble (middle-grade / fantasy picks)',
    ],
    ageGuidance: 'Safe countertop bonus; store handles standard retail checkout with zero extra child data collected.',
    howItWorks:
      'Gives shopkeepers an instant value-add to reward in-person buying without discounting books or comics. Back-of-card perks can bounce players back to that retailer for playable packs.',
    barClass: 'bg-sky-600',
    activeBorderClass: 'border-sky-500',
    activeBgClass: 'bg-sky-50/75',
    textAccentClass: 'text-sky-900',
  },
  {
    id: 'puzzles',
    share: '25%',
    title: 'On-Site Puzzle Solves',
    purchaseRule: 'Earned by Play',
    shortSummary: 'Reserved for explorers who crack live puzzles directly on the Five Signets site.',
    examples: [
      'Unlocking solo Seal Chambers (#03 Rithmomachia, #07 Seljuk Box, #11 Brazen Head)',
      'Completing co-op rooms (#09 Astrolabe, #15 Conduit Grid, #23 Cryptogram)',
      'Finishing seasonal Vault hunts or winning Best-of-3 Arena series',
    ],
    ageGuidance: 'No purchase needed; under-13 redemption uses guest claim codes or parent-verified shipping only.',
    howItWorks:
      'Rewards curiosity and mastery rather than ad clicks. Upon solving, players unlock a digital collectible trophy plus eligibility for a printed keepsake voucher or local-store pickup slip.',
    barClass: 'bg-amber-500',
    activeBorderClass: 'border-amber-500',
    activeBgClass: 'bg-amber-50/80',
    textAccentClass: 'text-amber-950',
  },
  {
    id: 'open',
    share: '25%',
    title: 'Open No-Purchase Giveaways',
    purchaseRule: 'AMOE · Age-Gated',
    shortSummary: 'General sweepstakes & social drops with no purchase required—including age-gated Gleam.io-style campaigns.',
    examples: [
      'Monthly mail-in / web-form promo card drops (no purchase required)',
      'Gleam.io-style social share, referral, or email entries (13+ / 16+ only)',
      'Creator livestreams, book-launch newsletters, and convention raffles',
    ],
    ageGuidance:
      'Strictly gated for COPPA (U.S. under-13) and GDPR-K (EU Article 8, ages 13–16). Under-age players are routed away from behavioral tracking and social-share entry walls.',
    howItWorks:
      'Older teens and adults (13+ in U.S., 16+ or Member-State threshold in EU/EEA) may opt into Gleam.io-style actions such as newsletter signup, posting, or referrals. Younger players receive an alternate no-tracking path with Verifiable Parental Consent (VPC) whenever personal data is needed to mail a prize.',
    barClass: 'bg-[#D1357A]',
    activeBorderClass: 'border-[#D1357A]',
    activeBgClass: 'bg-pink-50/75',
    textAccentClass: 'text-[#9D1D58]',
  },
];

export const COMPLIANCE_LINKS: ExternalLinkRef[] = [
  {
    label: 'FTC COPPA Rule',
    url: 'https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa',
    role: 'Official U.S. under-13 privacy rule (VPC & data minimization)',
  },
  {
    label: 'FTC COPPA FAQ',
    url: 'https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions',
    role: 'Guidance on mixed-audience services & third-party widgets',
  },
  {
    label: 'EU GDPR Article 8 (GDPR-K)',
    url: 'https://gdpr-info.eu/art-8-gdpr/',
    role: 'Child consent & parental authorization rules (ages 13–16)',
  },
  {
    label: 'Gleam.io',
    url: 'https://gleam.io',
    role: 'Example giveaway / referral engine (13+/16+ tracks only)',
  },
];

export const VAULT_PRIZE_ROWS: VaultPrizeRow[] = [
  {
    id: 'prize-counter-promo',
    vaultBand: 'Vaults #01–#05',
    category: 'physical_cards',
    categoryLabel: 'Physical Cards',
    format: 'Physical',
    prizeTitle: 'House Keepsake Promo Card',
    exampleDetail: 'Foil non-playable collectible card with embossed House crest and back-of-card Vault clue.',
    fulfillment: 'Library giveaway, register FWP, or puzzle-solve voucher',
  },
  {
    id: 'prize-variant-foil',
    vaultBand: 'Vaults #13–#20',
    category: 'physical_cards',
    categoryLabel: 'Physical Cards',
    format: 'Physical',
    prizeTitle: 'Numbered Store-Exclusive Variant',
    exampleDetail: 'Stamped alternate-art collector card (non-playable or cosmetic alternate art) tied to a season.',
    fulfillment: 'Partner game store or comic shop pickup code',
  },
  {
    id: 'prize-digital-booster',
    vaultBand: 'All Even Vaults',
    category: 'playable_packs',
    categoryLabel: 'Playable Packs',
    format: 'Digital',
    prizeTitle: 'Wax & 3-Card Digital Booster',
    exampleDetail: 'Instant Signet Wax (50 Wax per booster) unlocking playable Imprints, Writs, Relics, and Vault Epics.',
    fulfillment: 'Delivered directly inside the Five Signets Codex',
  },
  {
    id: 'prize-physical-starter',
    vaultBand: 'Vaults #06–#12 & #21–#25',
    category: 'playable_packs',
    categoryLabel: 'Playable Packs',
    format: 'Physical',
    prizeTitle: 'Playable Physical Card Pack / Deck',
    exampleDetail: 'Physical booster pack (12–15 playable cards) or House starter deck for kitchen-table duels.',
    fulfillment: 'Retail voucher, LGS tournament prize, or direct mail',
  },
  {
    id: 'prize-digital-comic',
    vaultBand: 'Vault #07 & Story Vaults',
    category: 'lore',
    categoryLabel: 'Lore & Media',
    format: 'Digital',
    prizeTitle: 'Digital Comics & Audio Stories',
    exampleDetail: 'Full-color how-to / lore PDFs (like the Seljuk Box 5-page comic) and narrated audio chapters.',
    fulfillment: 'Instant browser viewer or downloadable PDF inside the Vault',
  },
  {
    id: 'prize-print-lore',
    vaultBand: 'Vaults #13–#25',
    category: 'lore',
    categoryLabel: 'Lore & Media',
    format: 'Hybrid',
    prizeTitle: 'Illustrated Guidebooks & Audio Bundles',
    exampleDetail: 'Digital sample chapters paired with collector print comics, puzzle zines, or audiobook codes.',
    fulfillment: 'Digital preview unlocked on solve; print sold via bookstores',
  },
  {
    id: 'prize-book-discount',
    vaultBand: 'Vaults #06–#15',
    category: 'discounts',
    categoryLabel: 'Physical Discounts',
    format: 'Hybrid',
    prizeTitle: 'Print Comic & Book Discount Code',
    exampleDetail: 'Single-use code (e.g., 15%–25% off physical comic trade, novel, or printed Puzzle Card deck).',
    fulfillment: 'Publisher checkout or participating indie bookstore coupon',
  },
  {
    id: 'prize-bundle-perk',
    vaultBand: 'Vault #25 (Grand Finale)',
    category: 'discounts',
    categoryLabel: 'Physical Discounts',
    format: 'Hybrid',
    prizeTitle: 'Collector Box & Partner Event Pass Perk',
    exampleDetail: 'Discount toward a deluxe physical 25-Vault Keepsake Box or priority RSVP for live treasure hunts.',
    fulfillment: 'Account perk token + partner storefront redemption',
  },
];

export const ROLLOUT_PARTNERS: RolloutPartner[] = [
  {
    id: 'libraries',
    channel: 'Public & School Libraries',
    wave: 'wave1',
    waveLabel: 'Wave 1 · Community & On-Site',
    quarterTie: '25% Partner Giveaways',
    roleSummary: 'Natural first launchpad for ages 8–14: trusted, free, screen-optional discovery tied to reading and puzzle clubs.',
    formatIdea: 'Countertop promo card display + printable 1-hour library treasure-hunt kit.',
    links: [
      {
        label: 'American Library Association (ALA)',
        url: 'https://www.ala.org',
        role: 'National association & Public Programs Office partnerships',
      },
    ],
  },
  {
    id: 'onsite',
    channel: 'Five Signets Website (On-Site)',
    wave: 'wave1',
    waveLabel: 'Wave 1 · Community & On-Site',
    quarterTie: '25% On-Site Puzzle Solves',
    roleSummary: 'Direct puzzle-to-prize channel proving demand and measuring completion rates before large print commitments.',
    formatIdea: 'Unseal Vaults & Seal Chambers to unlock digital comics, Wax, and claim codes.',
    links: [],
    note: 'Live inside the Vault Atlas & Seal Chambers tabs in this demo.',
  },
  {
    id: 'lgs',
    channel: 'Local Game Stores (LGS)',
    wave: 'wave2',
    waveLabel: 'Wave 2 · Specialty Retail',
    quarterTie: '25% Free With Purchase',
    roleSummary: 'Core tabletop hub once playable physical packs are ready. Staff can run casual learn-to-play afternoons.',
    formatIdea: 'Checkout promo cards, learn-to-play demo kits, and weekend Vault mini-events.',
    links: [
      {
        label: 'GAMA (Tabletop Game Association)',
        url: 'https://www.gama.org',
        role: 'Industry trade association for tabletop publishers & retailers',
      },
      {
        label: 'GAMA Retail Store Locator',
        url: 'https://www.gama.org/page/Retail_Store_Locator',
        role: 'Directory of voting-member local game stores',
      },
    ],
  },
  {
    id: 'comics',
    channel: 'Comic Book Shops',
    wave: 'wave2',
    waveLabel: 'Wave 2 · Specialty Retail',
    quarterTie: '25% Free With Purchase',
    roleSummary: 'Ideal match for Five Signets comic-book lore and visual onboarding. Reached via direct-market distributors rather than one-by-one shipping.',
    formatIdea: 'Bag-and-board promo inserts, Free Comic Book Day tie-ins, and lore trade discounts.',
    links: [
      {
        label: 'ComicsPRO',
        url: 'https://comicspro.org/',
        role: 'Trade association for direct-market comic retailers',
      },
      {
        label: 'Lunar Distribution',
        url: 'https://www.lunardistribution.com/',
        role: 'Direct-market comic & graphic novel distributor',
      },
      {
        label: 'Penguin Random House Comics',
        url: 'https://prhcomics.com/',
        role: 'Major direct-market comic & graphic novel distributor',
      },
    ],
  },
  {
    id: 'indie-books',
    channel: 'Independent Bookstores',
    wave: 'wave2',
    waveLabel: 'Wave 2 · Specialty Retail',
    quarterTie: '25% Free With Purchase',
    roleSummary: 'Strong fit for middle-grade readers, families, and puzzle-book buyers browsing indie staff-pick shelves.',
    formatIdea: 'Bookmark-sized promo card slips & author/illustrator reading-night hunts.',
    links: [
      {
        label: 'American Booksellers Association (BookWeb)',
        url: 'https://www.bookweb.org',
        role: 'National trade association for independent bookstores',
      },
    ],
  },
  {
    id: 'barnes-noble',
    channel: 'Barnes & Noble (Tentpole Bookstore)',
    wave: 'wave3',
    waveLabel: 'Wave 3 · Tentpole & Destinations',
    quarterTie: '25% Free With Purchase',
    roleSummary: 'National brick-and-mortar scale bridging books, graphic novels, board games, and tabletop TCG endcaps under one roof.',
    formatIdea: 'Dedicated launch endcap pairing print comics/books with counter promo cards.',
    links: [
      {
        label: 'B&N Corporate Vendors (B2B)',
        url: 'https://www.barnesandnobleinc.com/vendors/',
        role: 'Corporate vendor onboarding & requirements portal',
      },
      {
        label: 'B&N Publisher Content Guide',
        url: 'https://help.barnesandnoble.com/app/answers/detail/a_id/4157/~/how-to-submit-content',
        role: 'Bibliographic & title submission workflow',
      },
    ],
  },
  {
    id: 'disney',
    channel: 'Disney Stores, Parks & Licensed Venues',
    wave: 'wave3',
    waveLabel: 'Wave 3 · Tentpole & Destinations',
    quarterTie: 'Partner / Tentpole Editions',
    roleSummary: 'Aspirational tentpole destination tier: family-safe IP collaborations, scavenger hunts across parks, or co-branded keepsake cards.',
    formatIdea: 'Location-stamped keepsake promo card unlocked by in-park clue trail or resort stay.',
    links: [
      {
        label: 'Disney Experiences',
        url: 'https://www.disneyexperiences.com/',
        role: 'Corporate overview of parks, experiences & consumer products',
      },
      {
        label: 'Disney Product Integrity Portal',
        url: 'https://productintegrity.disney.com',
        role: 'Merchandise safety & regulatory compliance standards',
      },
      {
        label: 'Walt Disney Studios Licensing',
        url: 'https://www.disneystudiolicensing.com',
        role: 'Studio content & IP licensing requests (separate from retail goods)',
      },
    ],
    note: 'Active consumer-products licensees also use Disney’s private Licensing Portal account.',
  },
  {
    id: 'other-locations',
    channel: 'Museums, Science Centers, Cafés & Festivals',
    wave: 'wave3',
    waveLabel: 'Wave 3 · Tentpole & Destinations',
    quarterTie: '25% Partner / Open Drops',
    roleSummary: 'High-dwell family venues where a physical clue hunt turns a regular visit into a memorable multi-stop adventure.',
    formatIdea: 'Pop-up 3-card hunt sheet stamped at exhibit desks, cafés, or bookstore crawls.',
    links: [],
    note: 'Flexible local-sponsor model ideal for city-wide launches and charity events.',
  },
];

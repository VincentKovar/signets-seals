import type { HouseId } from '../types/game';

export type StoreCategory = 'all' | 'jewelry' | 'apparel' | 'bags' | 'pins' | 'accessories';

export interface StoreHousePalette {
  id: HouseId;
  colorName: string;
  swatchHex: string;
  tintRgba: string;
  metalLabel: string;
  engravingColor: string;
  patchBgHex: string;
  patchIconHex: string;
  patchBorderHex: string;
}

export const STORE_HOUSE_PALETTES: Record<HouseId, StoreHousePalette> = {
  solis: {
    id: 'solis',
    colorName: 'Sunburst Gold',
    swatchHex: '#D97706',
    tintRgba: 'rgba(217, 119, 6, 0.22)',
    metalLabel: 'Brushed Warm Gold',
    engravingColor: '#5C3A06',
    patchBgHex: '#FFFBEB',
    patchIconHex: '#B45309',
    patchBorderHex: '#D97706',
  },
  lumen: {
    id: 'lumen',
    colorName: 'Watchman Slate',
    swatchHex: '#475569',
    tintRgba: 'rgba(71, 85, 105, 0.22)',
    metalLabel: 'Brushed Silver-Slate',
    engravingColor: '#1E293B',
    patchBgHex: '#F1F5F9',
    patchIconHex: '#334155',
    patchBorderHex: '#64748B',
  },
  verdant: {
    id: 'verdant',
    colorName: 'Canopy Emerald',
    swatchHex: '#059669',
    tintRgba: 'rgba(5, 150, 105, 0.22)',
    metalLabel: 'Brushed Antique Brass',
    engravingColor: '#064E3B',
    patchBgHex: '#ECFDF5',
    patchIconHex: '#047857',
    patchBorderHex: '#059669',
  },
  crimson: {
    id: 'crimson',
    colorName: 'Forge Rust',
    swatchHex: '#A93226',
    tintRgba: 'rgba(169, 50, 38, 0.22)',
    metalLabel: 'Brushed Copper-Bronze',
    engravingColor: '#5B1A12',
    patchBgHex: '#FEF2F2',
    patchIconHex: '#991B1B',
    patchBorderHex: '#A93226',
  },
  umbra: {
    id: 'umbra',
    colorName: 'Basalt Stone',
    swatchHex: '#27272A',
    tintRgba: 'rgba(39, 39, 42, 0.24)',
    metalLabel: 'Dark Pewter',
    engravingColor: '#18181B',
    patchBgHex: '#F4F4F5',
    patchIconHex: '#18181B',
    patchBorderHex: '#3F3F46',
  },
};

export interface StoreSizeGroup {
  group: 'Kids (8–14)' | 'Adult' | 'Adjustable / Universal';
  options: Array<{ id: string; label: string; detail: string }>;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: Exclude<StoreCategory, 'all'>;
  categoryLabel: string;
  priceUsd: number;
  image: string;
  alt: string;
  shortDesc: string;
  fullDesc: string;
  materials: string;
  finishNote: string;
  craftMethod: string;
  defaultHouse: HouseId;
  sizeGroups: StoreSizeGroup[];
  defaultSizeId: string;
}

export const STORE_CATEGORIES: ReadonlyArray<{ key: StoreCategory; label: string }> = [
  { key: 'all', label: 'All Merch' },
  { key: 'jewelry', label: 'Signet Rings' },
  { key: 'apparel', label: 'T-Shirts' },
  { key: 'bags', label: 'School Bags' },
  { key: 'pins', label: 'Pins' },
  { key: 'accessories', label: 'Wallets & Beanies' },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'signet-ring',
    name: 'House Signet Ring',
    category: 'jewelry',
    categoryLabel: 'Jewelry',
    priceUsd: 24,
    image: '/src/assets/images/merch_ring_engraved_1798133435950.jpg',
    alt: 'Plain brushed antique-gold adjustable signet ring with deeply laser-engraved House Solis sun-compass seal',
    shortDesc: 'Plain brushed band with only the engraved House seal. Adjustable comfort-fit sizing for kids 8–14 and adults.',
    fullDesc:
      'Kept intentionally understated and plain around the band—only your chosen House seal is laser-engraved into the flat oval face. The smooth open-back band adjusts easily without pinching as players grow.',
    materials: 'Nickel-free 316L stainless steel with matte brushed finish',
    finishNote: 'Plain band · Laser-engraved House seal only',
    craftMethod: 'Laser-Engraved Seal',
    defaultHouse: 'solis',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'kids-adj', label: 'Kids 8–14 (Adj.)', detail: 'Fits approx. US ring sizes 4–6' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'adult-sm', label: 'Adult S–M (Adj.)', detail: 'Fits approx. US ring sizes 7–9' },
          { id: 'adult-lxl', label: 'Adult L–XL (Adj.)', detail: 'Fits approx. US ring sizes 9.5–11' },
        ],
      },
    ],
    defaultSizeId: 'kids-adj',
  },
  {
    id: 'house-tshirt',
    name: 'House Crest Crewneck Tee',
    category: 'apparel',
    categoryLabel: 'Apparel',
    priceUsd: 26,
    image: '/src/assets/images/merch_tshirt_verdant_1798133774454.jpg',
    alt: 'Soft sage-mist organic cotton crewneck t-shirt with silk-screened House Verdant deep emerald tree crest',
    shortDesc: 'Soft heavyweight cotton tee with silk-screened House crest in breathable water-based ink. Kids 8–14 and Adult XS–XXL.',
    fullDesc:
      'Everyday crewneck knit from pre-shrunk combed cotton with a fine-line water-based chest print of your chosen House emblem absorbed cleanly into the weave for zero stiff plastic feel.',
    materials: '100% organic ring-spun cotton (5.3 oz), tagless neck label',
    finishNote: 'Water-based silk screen · Soft-hand ink',
    craftMethod: 'Silk-Screened Crest',
    defaultHouse: 'verdant',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'y-8', label: 'Kids 8', detail: 'Chest 27–28 in' },
          { id: 'y-10', label: 'Kids 10', detail: 'Chest 29–30 in' },
          { id: 'y-12', label: 'Kids 12', detail: 'Chest 31–32 in' },
          { id: 'y-14', label: 'Kids 14', detail: 'Chest 33–34 in' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'a-xs', label: 'Adult XS', detail: 'Chest 32–34 in' },
          { id: 'a-s', label: 'Adult S', detail: 'Chest 35–37 in' },
          { id: 'a-m', label: 'Adult M', detail: 'Chest 38–40 in' },
          { id: 'a-l', label: 'Adult L', detail: 'Chest 41–43 in' },
          { id: 'a-xl', label: 'Adult XL', detail: 'Chest 44–46 in' },
          { id: 'a-xxl', label: 'Adult XXL', detail: 'Chest 47–49 in' },
        ],
      },
    ],
    defaultSizeId: 'y-10',
  },
  {
    id: 'school-backpack',
    name: 'Small School Bag / Backpack',
    category: 'bags',
    categoryLabel: 'Bags',
    priceUsd: 42,
    image: '/src/assets/images/merch_backpack_cairn_1798133774930.jpg',
    alt: 'Charcoal basalt waxed canvas school backpack with embroidered House Cairn balanced stones crest stitched onto the front pocket',
    shortDesc: 'Compact canvas pack with padded straps, card-deck front pocket, and embroidered House crest. Kids 8–14 & Adult.',
    fullDesc:
      'Built for school days, library treasure hunts, and game nights alike. Holds notebooks plus a sleeved 24-card deck box in the zipped front pocket, finished with direct multi-thread embroidery on the canvas pocket.',
    materials: 'Water-resistant waxed cotton canvas, antique brass zippers, leather pull tabs',
    finishNote: 'Direct pocket embroidery · Color-matched pulls',
    craftMethod: 'Direct Embroidered Pocket',
    defaultHouse: 'umbra',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'bp-k8', label: 'Kids 8–10 (11L)', detail: '13 × 9.5 × 4.5 in' },
          { id: 'bp-k12', label: 'Kids 12–14 (13L)', detail: '14.5 × 10.5 × 5 in' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'bp-adult', label: 'Adult Daypack (16L)', detail: '16 × 11.5 × 5.5 in' },
        ],
      },
    ],
    defaultSizeId: 'bp-k12',
  },
  {
    id: 'convention-pin',
    name: 'Convention Hard Enamel Pin',
    category: 'pins',
    categoryLabel: 'Pins',
    priceUsd: 12,
    image: '/src/assets/images/merch_pin_enamel_1798133437348.jpg',
    alt: 'Octagonal hard-enamel convention pin with raised brass House Solis cloisonne sun-compass crest on kraft backing card',
    shortDesc: 'Collector-grade cloisonné pin with raised metal crest lines, glossy enamel fill, and twin locking clutches.',
    fullDesc:
      'Sized for lanyards, backpacks, and pin boards just like classic tabletop convention pins. Double-posted with soft rubber clutches for safe wear by kids 8–14 and collectors alike.',
    materials: 'Die-struck brass alloy, hard-fired enamel, dual rubber backs',
    finishNote: 'Cloisonné hard enamel · 1.5 in octagonal crest',
    craftMethod: 'Cloisonné Hard Enamel',
    defaultHouse: 'solis',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'pin-k', label: 'Kids 8–14 (1.25 in)', detail: 'Lightweight lanyard size' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'pin-a', label: 'Adult / Collector (1.5 in)', detail: 'Display & pin-board size' },
        ],
      },
    ],
    defaultSizeId: 'pin-a',
  },
  {
    id: 'velcro-wallet',
    name: 'Ripstop Velcro Wallet',
    category: 'accessories',
    categoryLabel: 'Accessories',
    priceUsd: 16,
    image: '/src/assets/images/merch_wallet_beacon_1798134659007.jpg',
    alt: 'Watchman slate-blue ripstop nylon trifold Velcro wallet with woven silver House Lantern lighthouse beacon tower emblem on flap',
    shortDesc: 'Tough trifold ripstop wallet with crisp Velcro closure, coin zip, and woven House emblem.',
    fullDesc:
      'Easy for younger explorers to open and secure without losing allowance coins or promo cards. Finished with a precision woven House crest stitched directly into the lower flap seam.',
    materials: 'Heavy-duty ripstop nylon, hook-and-loop Velcro strip, zipped coin pouch',
    finishNote: 'Woven crest patch · Reinforced edge stitch',
    craftMethod: 'Woven Flap Emblem',
    defaultHouse: 'lumen',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'wal-k', label: 'Kids 8–14 Slim', detail: '3.75 × 2.75 in closed' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'wal-a', label: 'Adult Standard', detail: '4.5 × 3.25 in closed' },
        ],
      },
    ],
    defaultSizeId: 'wal-k',
  },
  {
    id: 'embroidered-beanie',
    name: 'Embroidered Cuff Beanie',
    category: 'accessories',
    categoryLabel: 'Accessories',
    priceUsd: 22,
    image: '/src/assets/images/merch_beanie_anvil_1798133774784.jpg',
    alt: 'Heavyweight ribbed knit cuff beanie with direct 3D satin-stitch embroidered rusty forge-red House Anvil crest on the cuff',
    shortDesc: 'Warm ribbed knit beanie with direct 3D satin-stitch House emblem sewn right into the cuff. Kids 8–14 & Adult.',
    fullDesc:
      'Soft, itch-free acrylic-wool blend knit offered in all five House shades or warm heather oatmeal, finished with a clean centered House crest embroidered directly into the folded knit ribs.',
    materials: 'Soft rib-knit wool blend yarn, high-density satin embroidery',
    finishNote: 'Direct cuff embroidery · Itch-free stretch fit',
    craftMethod: '3D Satin Embroidery',
    defaultHouse: 'crimson',
    sizeGroups: [
      {
        group: 'Kids (8–14)',
        options: [
          { id: 'bn-k8', label: 'Kids 8–10', detail: 'Head 20–21 in' },
          { id: 'bn-k12', label: 'Kids 12–14', detail: 'Head 21–22 in' },
        ],
      },
      {
        group: 'Adult',
        options: [
          { id: 'bn-adult', label: 'Adult One Size', detail: 'Head 22–24.5 in' },
        ],
      },
    ],
    defaultSizeId: 'bn-k12',
  },
];

export interface SourcingSupplier {
  name: string;
  url: string;
  summary: string;
  highlights: string;
}

export interface SourcingTier {
  id: string;
  tierLabel: string;
  title: string;
  subtitle: string;
  suppliers: SourcingSupplier[];
}

export const SOURCING_TIERS: SourcingTier[] = [
  {
    id: 'pod',
    tierLabel: '01 · Zero-Inventory',
    title: 'Print-on-Demand Mockup Platforms',
    subtitle: 'Fastest way to test the storefront alongside shirts, pins, and bags with no bulk inventory.',
    suppliers: [
      {
        name: 'Fourthwall',
        url: 'https://fourthwall.com',
        summary: 'No-code creator & game storefront combining apparel, pins, bags, and custom engraved rings in one cart.',
        highlights: 'Starts ~$14.95 · No MOQ · Multiple metal finishes',
      },
      {
        name: 'Ownprint',
        url: 'https://ownprint.co',
        summary: 'Integrates with Shopify, Etsy, or WooCommerce; specializes in custom-engraved jewelry with branded gift boxes.',
        highlights: 'Branded message/lore cards · Ideal for unlock codes',
      },
    ],
  },
  {
    id: 'low-moq',
    tierLabel: '02 · Low-MOQ Custom',
    title: 'Custom Casting for Five House Crests',
    subtitle: 'Deeply embossed crests and color enamel fills priced around $4–$8/unit for $15–$25 retail.',
    suppliers: [
      {
        name: 'Yourstuffmade',
        url: 'https://yourstuffmade.com',
        summary: 'Ethical custom merch built for creators and games; submit vector art for five separate emblems across finishes.',
        highlights: 'From ~$3.99/unit · ~14-day turnaround · Flexible sizing',
      },
      {
        name: '96 Jewelry (OEM/ODM)',
        url: 'https://96jewelry.com',
        summary: 'Custom 316L stainless steel and zinc alloy signet rings with raised/recessed crests and color enamel inlays.',
        highlights: '~30 pcs/style MOQ · ~150 rings for full 5-House batch',
      },
      {
        name: 'ToMade',
        url: 'https://tomade.com',
        summary: 'Low-to-no minimum custom enamel ring runs with free 3D CAD rendering prior to tooling.',
        highlights: 'Signature faction enamel palettes · Pre-production CAD',
      },
    ],
  },
  {
    id: 'usa-heirloom',
    tierLabel: '03 · Domestic USA',
    title: 'Heirloom & Founders Edition Partners',
    subtitle: 'Higher-tier keepsakes or domestic fulfillment for live-event tournament prizes.',
    suppliers: [
      {
        name: 'Danforth Pewter (VT)',
        url: 'https://www.danforthpewter.com',
        summary: 'Custom-cast lead-free pewter made in Vermont, capturing crisp fantasy crest detail safely for young players.',
        highlights: 'Lead-free pewter · Made in USA · Fine crest relief',
      },
      {
        name: 'Church & Company (NJ)',
        url: 'https://www.churchco.com',
        summary: 'U.S. die-struck signet specialist offering 130+ blank silhouettes ready for custom coat-of-arms engraving.',
        highlights: '130+ die-struck blanks · Heirloom engraving grade',
      },
    ],
  },
];

export function findSizeLabel(product: StoreProduct, sizeId: string): string {
  for (const grp of product.sizeGroups) {
    const found = grp.options.find((opt) => opt.id === sizeId);
    if (found) return found.label;
  }
  return sizeId;
}

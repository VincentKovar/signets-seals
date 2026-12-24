import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Eye,
  Info,
  Check,
  ExternalLink,
  Ruler,
} from 'lucide-react';
import { HOUSE_META } from '../data/inkboundCatalog';
import {
  STORE_CATEGORIES,
  STORE_HOUSE_PALETTES,
  STORE_PRODUCTS,
  SOURCING_TIERS,
  findSizeLabel,
  type StoreCategory,
  type StoreProduct,
} from '../data/storeCatalog';
import { HouseSymbol } from './HouseSymbol';
import { useGameSession } from '../context/GameSessionContext';
import type { HouseId } from '../types/game';

interface StoreMockupProps {
  viewMode?: 'producer' | 'player';
}

const HOUSE_ORDER: HouseId[] = ['solis', 'lumen', 'verdant', 'crimson', 'umbra'];

interface BagItem {
  key: string;
  productId: string;
  house: HouseId;
  sizeId: string;
  qty: number;
}

interface ProductVisualProps {
  product: StoreProduct;
  house: HouseId;
}

const ProductVisual: React.FC<ProductVisualProps> = ({ product, house }) => {
  const palette = STORE_HOUSE_PALETTES[house];
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F2EB]">
      {!imgError ? (
        <img
          src={product.image}
          alt={product.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-stone-100">
          <HouseSymbol house={house} className="w-12 h-12" color={palette.swatchHex} />
        </div>
      )}

      {/* Clean House crest & finish badge — never obscures the crafted product photography */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
        <div className="bg-white/94 backdrop-blur-xs border border-stone-200/80 rounded-md px-2 py-1 flex items-center gap-1.5 text-[10px] font-semibold text-stone-800 shadow-2xs">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
            style={{ backgroundColor: palette.swatchHex }}
          />
          <HouseSymbol house={house} color={palette.patchIconHex} className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {house === product.defaultHouse
              ? `${HOUSE_META[house].name} (Pictured)`
              : `${HOUSE_META[house].name} variant`}
          </span>
        </div>

        <span className="bg-stone-900/78 backdrop-blur-xs text-white rounded-md px-2 py-1 text-[10px] font-medium shrink-0">
          {product.craftMethod}
        </span>
      </div>
    </div>
  );
};

export const StoreMockup: React.FC<StoreMockupProps> = ({ viewMode = 'producer' }) => {
  const isProducerView = viewMode === 'producer';
  const { notify } = useGameSession();
  const [category, setCategory] = useState<StoreCategory>('all');
  const [globalHouse, setGlobalHouse] = useState<HouseId>('solis');

  const [selectedHouses, setSelectedHouses] = useState<Record<string, HouseId>>(() =>
    Object.fromEntries(STORE_PRODUCTS.map((p) => [p.id, p.defaultHouse])) as Record<string, HouseId>
  );
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(STORE_PRODUCTS.map((p) => [p.id, p.defaultSizeId]))
  );

  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickViewId, setQuickViewId] = useState<string | null>(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [brandVariationOpen, setBrandVariationOpen] = useState(false);

  useEffect(() => {
    if (!isProducerView && brandVariationOpen) {
      setBrandVariationOpen(false);
    }
  }, [isProducerView, brandVariationOpen]);

  useEffect(() => {
    if (!brandVariationOpen) return;
    const timer = window.setTimeout(() => setBrandVariationOpen(false), 4500);
    return () => window.clearTimeout(timer);
  }, [brandVariationOpen]);

  useEffect(() => {
    if (!bagOpen && !quickViewId && !sizeChartOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBagOpen(false);
        setQuickViewId(null);
        setSizeChartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, quickViewId, sizeChartOpen]);

  const selectProductHouse = (product: StoreProduct, house: HouseId) => {
    setSelectedHouses((prev) => ({ ...prev, [product.id]: house }));
    if (isProducerView && house !== product.defaultHouse) {
      setBrandVariationOpen(true);
    }
  };

  const applyGlobalHouse = (house: HouseId) => {
    setGlobalHouse(house);
    setSelectedHouses(
      Object.fromEntries(STORE_PRODUCTS.map((p) => [p.id, house])) as Record<string, HouseId>
    );
    if (isProducerView && STORE_PRODUCTS.some((p) => p.defaultHouse !== house)) {
      setBrandVariationOpen(true);
    }
  };

  const filteredProducts = useMemo(() => {
    if (category === 'all') return STORE_PRODUCTS;
    return STORE_PRODUCTS.filter((p) => p.category === category);
  }, [category]);

  const quickViewProduct = useMemo(
    () => STORE_PRODUCTS.find((p) => p.id === quickViewId) || null,
    [quickViewId]
  );

  const totalBagCount = useMemo(() => bag.reduce((sum, item) => sum + item.qty, 0), [bag]);
  const subtotalUsd = useMemo(() => {
    return bag.reduce((sum, item) => {
      const product = STORE_PRODUCTS.find((p) => p.id === item.productId);
      return sum + (product ? product.priceUsd * item.qty : 0);
    }, 0);
  }, [bag]);

  const addToBag = (product: StoreProduct, house: HouseId, sizeId: string) => {
    const key = `${product.id}__${house}__${sizeId}`;
    setBag((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, productId: product.id, house, sizeId, qty: 1 }];
    });
    notify(
      `Preview Bag: Added ${product.name} (${HOUSE_META[house].name} · ${findSizeLabel(product, sizeId)}).`
    );
  };

  const updateBagQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeBagItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const globalPalette = STORE_HOUSE_PALETTES[globalHouse];

  return (
    <section className="space-y-7">
      {/* Slim Mockup Notice Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-amber-950">
          <Info className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            <strong>Merchandise Store Mockup</strong> — Studio samples showcase all five House crafts (Solis, Lantern,
            Verdant, Anvil, and Cairn) across engraving, silk-screening, embroidery, and enamel; every item is offered
            in all five Houses &amp; Kids 8–14 / Adult sizes.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span className="font-mono-nums">Preview Bag ({totalBagCount})</span>
        </button>
      </div>

      {/* Storefront Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/40 to-pink-50/45 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-800">
              Five Signet Houses · Kids 8–14 &amp; Adult Sizing · Crafted Sample Lineup
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
              Official House Provisions &amp; Keepsakes
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed">
              Every piece in the planned Five Signets storefront comes in all five House colors and refined crests—
              laser-engraved into plain adjustable signet rings, silk-screened into organic cotton tees, stitched into
              canvas school bags and knit beanies, woven on Velcro wallets, and cast into hard-enamel convention pins.
            </p>
          </div>

          {/* Preview All Items by House */}
          <div className="space-y-2 pt-3 border-t border-emerald-900/10">
            <div className="text-xs font-semibold text-stone-700">
              Select a House crest &amp; colorway across the store:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {HOUSE_ORDER.map((h) => {
                const active = globalHouse === h;
                const meta = HOUSE_META[h];
                const pal = STORE_HOUSE_PALETTES[h];
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => applyGlobalHouse(h)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                        : 'bg-white text-stone-800 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: pal.swatchHex }}
                    />
                    <HouseSymbol
                      house={h}
                      className="w-3.5 h-3.5 shrink-0"
                      color={active ? '#FFFFFF' : pal.swatchHex}
                    />
                    <span>{meta.name.replace('House ', '')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Highlighted Refined House Crest Showcase Panel */}
        <div
          className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-emerald-900/10 transition-colors duration-200"
          style={{ backgroundColor: globalPalette.patchBgHex }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-stone-700">Active House Crest</div>
            <span className="text-xs font-mono-nums text-stone-600">{globalPalette.colorName}</span>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-2xl bg-white border-2 flex items-center justify-center shrink-0 shadow-xs"
              style={{ borderColor: globalPalette.patchBorderHex }}
            >
              <HouseSymbol
                house={globalHouse}
                className="w-12 h-12"
                color={globalPalette.patchIconHex}
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-xl font-bold text-stone-900">{HOUSE_META[globalHouse].name}</div>
              <div className="text-xs text-stone-700 italic">“{HOUSE_META[globalHouse].motto}”</div>
              <div className="text-[11px] text-stone-600">
                Ring finish: {globalPalette.metalLabel}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-black/10 text-xs">
            <div>
              <div className="text-stone-500">Items</div>
              <div className="font-mono-nums font-bold text-stone-900">{STORE_PRODUCTS.length}</div>
            </div>
            <div>
              <div className="text-stone-500">Houses</div>
              <div className="font-mono-nums font-bold text-stone-900">5</div>
            </div>
            <div>
              <div className="text-stone-500">Kids Sizing</div>
              <div className="font-mono-nums font-bold text-stone-900">8–14</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/95 border border-emerald-900/15 shadow-2xs"
          role="tablist"
          aria-label="Filter merchandise by category"
        >
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={category === cat.key}
              onClick={() => setCategory(cat.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat.key
                  ? 'bg-[#D1357A] text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-white/95 font-medium font-mono-nums">
          Showing {filteredProducts.length} of {STORE_PRODUCTS.length} crafted items
        </div>
      </div>

      {/* 3-Column Uniform Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const activeHouse = selectedHouses[product.id] || 'solis';
          const activeSize = selectedSizes[product.id] || product.defaultSizeId;
          const activePalette = STORE_HOUSE_PALETTES[activeHouse];

          return (
            <article
              key={product.id}
              className="bg-white/95 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div>
                <ProductVisual product={product} house={activeHouse} />

                <div className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-stone-500">
                        {product.categoryLabel} · 5 Houses
                      </div>
                      <h2 className="text-base font-bold text-stone-900 leading-snug mt-0.5">
                        {product.name}
                      </h2>
                    </div>
                    <div className="text-[15px] font-mono-nums font-bold text-stone-900 shrink-0">
                      ${product.priceUsd}
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed min-h-[3.25rem]">
                    {product.shortDesc}
                  </p>

                  {/* 5-House Colorway & Symbol Selector */}
                  <div className="space-y-1.5 pt-2.5 border-t border-stone-100">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-stone-700">House Color &amp; Seal</span>
                      <span className="text-stone-500 truncate">{activePalette.colorName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {HOUSE_ORDER.map((h) => {
                        const isSelected = activeHouse === h;
                        const pal = STORE_HOUSE_PALETTES[h];
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() => selectProductHouse(product, h)}
                            aria-label={`Select ${HOUSE_META[h].name} for ${product.name}`}
                            aria-pressed={isSelected}
                            title={`${HOUSE_META[h].name} (${pal.colorName})`}
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                              isSelected
                                ? 'border-stone-900 ring-2 ring-stone-900/20 scale-105'
                                : 'border-stone-200 hover:border-stone-400'
                            }`}
                            style={{ backgroundColor: pal.patchBgHex }}
                          >
                            <HouseSymbol
                              house={h}
                              color={pal.patchIconHex}
                              className="w-4.5 h-4.5"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Selector (Kids 8–14 & Adult) */}
                  <div className="space-y-1">
                    <label
                      htmlFor={`size-${product.id}`}
                      className="block text-[11px] font-semibold text-stone-700"
                    >
                      Size (Kids 8–14 &amp; Adult)
                    </label>
                    <select
                      id={`size-${product.id}`}
                      value={activeSize}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs font-medium border border-stone-300 rounded-lg bg-white text-stone-900"
                    >
                      {product.sizeGroups.map((grp) => (
                        <optgroup key={grp.group} label={grp.group}>
                          {grp.options.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label} — {opt.detail}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuickViewId(product.id)}
                  className="px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => addToBag(product, activeHouse, activeSize)}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Add to Bag
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sizing & Craft Summary Footer Card */}
      <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed">
        <div className="space-y-2">
          <div className="font-bold text-stone-900">Kids 8–14 &amp; Adult Sizing</div>
          <p className="text-stone-600">
            Every item supports youth sizes 8–14 alongside adult options—from Kids 8–14 crewneck tees and compact school
            bags to adjustable open-back signet rings (US 4–6 kids / 7–11 teens &amp; adults).
          </p>
          <button
            type="button"
            onClick={() => setSizeChartOpen(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9D1D58] hover:text-[#B82867] underline underline-offset-2 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5 shrink-0" />
            View Compact Size Chart
          </button>
        </div>
        <div className="space-y-1 md:border-l md:border-stone-200 md:pl-6">
          <div className="font-bold text-stone-900">Understated Signet Rings</div>
          <p className="text-stone-600">
            Signet rings remain intentionally plain around the band with no extra flourishes—featuring only the deeply
            laser-engraved seal of your chosen House on the flat oval bezel.
          </p>
        </div>
        <div className="space-y-1 md:border-l md:border-stone-200 md:pl-6">
          <div className="font-bold text-stone-900">Mockup Storefront Notice</div>
          <p className="text-stone-600">
            Studio samples illustrate physical craft finishes across all five Houses (Solis, Lantern, Verdant, Anvil,
            and Cairn).{' '}
            {isProducerView
              ? 'Prices, variants, and bag totals are stakeholder preview placeholders with checkout disabled.'
              : 'Prices, variants, and bag totals are sample preview items with checkout disabled.'}
          </p>
        </div>
      </div>

      {/* Producer-Only Signet Ring & Merch Sourcing Guide */}
      {isProducerView && (
        <div className="bg-white/95 border border-emerald-900/15 rounded-2xl p-6 sm:p-7 space-y-5 shadow-md shadow-emerald-950/10">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-semibold text-emerald-800">
                Producer Reference · Five Signet Ring Sourcing Options
              </div>
              <h2 className="text-xl font-bold text-stone-900">
                POD, Low-MOQ Custom Casting &amp; Domestic USA Partners
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                For audiences aged 8–14, sizing is the main logistical hurdle. Prioritize open-back adjustable bands or
                stocked US sizes 4–6 (kids) and 7–11 (teens/adults), paired with lead- and nickel-free certifications
                such as 316L stainless steel or lead-free pewter.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SOURCING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4"
              >
                <div className="space-y-0.5">
                  <div className="text-[11px] font-mono-nums font-bold text-emerald-800">
                    {tier.tierLabel}
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">{tier.title}</h3>
                  <p className="text-[11px] text-stone-600 leading-snug">{tier.subtitle}</p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-stone-200/80">
                  {tier.suppliers.map((sup) => (
                    <div key={sup.name} className="space-y-0.5">
                      <a
                        href={sup.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-[#B82867] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{sup.name}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <p className="text-[11px] text-stone-700 leading-snug">{sup.summary}</p>
                      <div className="text-[10px] font-mono-nums text-stone-500">{sup.highlights}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Detail / Quick-View Modal */}
      {quickViewProduct && (() => {
        const activeHouse = selectedHouses[quickViewProduct.id] || 'solis';
        const activeSize = selectedSizes[quickViewProduct.id] || quickViewProduct.defaultSizeId;
        const activePalette = STORE_HOUSE_PALETTES[activeHouse];
        return (
          <div
            className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setQuickViewId(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="store-quickview-title"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden border border-emerald-900/20 shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-[#F5F2EB] flex items-center">
                <ProductVisual product={quickViewProduct} house={activeHouse} />
              </div>

              <div className="p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-stone-500">
                        {quickViewProduct.categoryLabel} · {quickViewProduct.finishNote}
                      </div>
                      <h2 id="store-quickview-title" className="text-xl font-bold text-stone-900 mt-0.5">
                        {quickViewProduct.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuickViewId(null)}
                      aria-label="Close product details"
                      className="p-1 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xl font-mono-nums font-bold text-stone-900">
                    ${quickViewProduct.priceUsd}{' '}
                    <span className="text-xs font-normal text-stone-500">mockup price</span>
                  </div>

                  <p className="text-xs text-stone-700 leading-relaxed">{quickViewProduct.fullDesc}</p>

                  <div className="text-[11px] text-stone-600">
                    <span className="font-semibold text-stone-800">Materials:</span> {quickViewProduct.materials}
                  </div>

                  {/* House Colorway */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-stone-800">
                      House: {HOUSE_META[activeHouse].name} ({activePalette.colorName})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {HOUSE_ORDER.map((h) => {
                        const isSelected = activeHouse === h;
                        const pal = STORE_HOUSE_PALETTES[h];
                        return (
                          <button
                            key={h}
                            type="button"
                            onClick={() => selectProductHouse(quickViewProduct, h)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                              isSelected
                                ? 'border-stone-900 bg-stone-900 text-white'
                                : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                            }`}
                          >
                            <HouseSymbol
                              house={h}
                              color={isSelected ? '#FFFFFF' : pal.patchIconHex}
                              className="w-3.5 h-3.5"
                            />
                            <span>{HOUSE_META[h].name.replace('House ', '')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Guide Grid */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-stone-800">Select Size</div>
                      <button
                        type="button"
                        onClick={() => setSizeChartOpen(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9D1D58] hover:text-[#B82867] underline underline-offset-2 cursor-pointer"
                      >
                        <Ruler className="w-3 h-3 shrink-0" />
                        Size chart
                      </button>
                    </div>
                    {quickViewProduct.sizeGroups.map((grp) => (
                      <div key={grp.group} className="space-y-1">
                        <div className="text-[11px] font-medium text-stone-500">{grp.group}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {grp.options.map((opt) => {
                            const selected = activeSize === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({
                                    ...prev,
                                    [quickViewProduct.id]: opt.id,
                                  }))
                                }
                                title={opt.detail}
                                className={`px-2.5 py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 ${
                                  selected
                                    ? 'bg-[#D1357A] text-white border-[#D1357A]'
                                    : 'bg-white text-stone-800 border-stone-300 hover:border-stone-500'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToBag(quickViewProduct, activeHouse, activeSize);
                      setQuickViewId(null);
                      setBagOpen(true);
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Preview Bag · ${quickViewProduct.priceUsd}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Slide-Over Preview Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/45 backdrop-blur-[2px] flex justify-end"
          onClick={() => setBagOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-bag-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-emerald-900/15"
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
              <div>
                <h2 id="store-bag-title" className="text-base font-bold text-stone-900">
                  Preview Shopping Bag ({totalBagCount})
                </h2>
                <p className="text-[11px] text-stone-500">Mockup only — no real order will be placed</p>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close preview bag"
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {bag.length === 0 ? (
                <div className="text-center py-12 space-y-2 text-sm text-stone-500">
                  <ShoppingBag className="w-8 h-8 mx-auto text-stone-300" />
                  <p>Your preview bag is empty.</p>
                  <p className="text-xs">Pick a House colorway and size on any item to test the bag drawer.</p>
                </div>
              ) : (
                bag.map((item) => {
                  const product = STORE_PRODUCTS.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const pal = STORE_HOUSE_PALETTES[item.house];
                  return (
                    <div
                      key={item.key}
                      className="flex gap-3.5 pb-4 border-b border-stone-100 last:border-b-0"
                    >
                      <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-stone-200 bg-[#F5F2EB] relative">
                        <img
                          src={product.image}
                          alt={product.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div
                          className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white border flex items-center justify-center shadow-xs"
                          style={{ borderColor: pal.patchBorderHex }}
                        >
                          <HouseSymbol
                            house={item.house}
                            color={pal.patchIconHex}
                            className="w-3 h-3"
                          />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-bold text-stone-900 truncate">{product.name}</div>
                          <div className="text-xs font-mono-nums font-bold text-stone-900 shrink-0">
                            ${product.priceUsd * item.qty}
                          </div>
                        </div>
                        <div className="text-[11px] text-stone-600">
                          {HOUSE_META[item.house].name} · {findSizeLabel(product, item.sizeId)}
                        </div>
                        {item.house !== product.defaultHouse && (
                          <div className="text-[10px] font-medium text-amber-800">
                            Pictured: {HOUSE_META[product.defaultHouse].name.replace('House ', '')} · Selected:{' '}
                            {HOUSE_META[item.house].name.replace('House ', '')}
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center gap-1 border border-stone-300 rounded-md">
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="p-1 text-stone-600 hover:bg-stone-100 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-mono-nums font-semibold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateBagQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="p-1 text-stone-600 hover:bg-stone-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeBagItem(item.key)}
                            aria-label="Remove item"
                            className="p-1 text-stone-400 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-6 border-t border-stone-200 bg-stone-50/80 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600">Estimated Subtotal</span>
                <span className="font-mono-nums font-bold text-stone-900">${subtotalUsd}</span>
              </div>
              <button
                type="button"
                disabled
                className="w-full py-2.5 rounded-lg bg-stone-300 text-stone-600 text-xs font-semibold cursor-not-allowed"
              >
                Checkout Inactive — Store Mockup Only
              </button>
              <p className="text-[11px] text-stone-500 text-center">
                No payment info or shipping details are collected in this preview.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Compact Size Chart Modal (Kids 8–14 & Adult) */}
      {sizeChartOpen && (
        <div
          className="fixed inset-0 z-[60] bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSizeChartOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-size-chart-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl border border-emerald-900/15 shadow-2xl p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h2 id="store-size-chart-title" className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#D1357A]" />
                  Compact Size Chart (Kids 8–14 &amp; Adult)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Reference measurements for all six standalone House provisions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                aria-label="Close size chart"
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-600">
                    <th className="py-2 pr-3 font-semibold">Item</th>
                    <th className="py-2 pr-3 font-semibold">Kids (8–14)</th>
                    <th className="py-2 font-semibold">Adult</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">Signet Ring</td>
                    <td className="py-2.5 pr-3">Open-back adj. · US 4–6 (46.8–51.9 mm)</td>
                    <td className="py-2.5">S–M: US 7–9 · L–XL: US 9.5–11 (54.4–64.6 mm)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">Crewneck Tee</td>
                    <td className="py-2.5 pr-3">
                      <span className="font-mono-nums">8</span> (27–28″) ·{' '}
                      <span className="font-mono-nums">10</span> (29–30″) ·{' '}
                      <span className="font-mono-nums">12</span> (31–32″) ·{' '}
                      <span className="font-mono-nums">14</span> (33–34″)
                    </td>
                    <td className="py-2.5">XS (32–34″) to XXL (47–49″) chest</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">School Bag</td>
                    <td className="py-2.5 pr-3">8–10: 11L (13 × 9.5″) · 12–14: 13L (14.5 × 10.5″)</td>
                    <td className="py-2.5">Daypack: 16L (16 × 11.5 × 5.5″)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">Enamel Pin</td>
                    <td className="py-2.5 pr-3">1.25″ lanyard size (dual rubber clutches)</td>
                    <td className="py-2.5">1.5″ collector size (dual rubber clutches)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">Velcro Wallet</td>
                    <td className="py-2.5 pr-3">Slim: 3.75 × 2.75″ closed</td>
                    <td className="py-2.5">Standard: 4.5 × 3.25″ closed</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-stone-900 whitespace-nowrap">Cuff Beanie</td>
                    <td className="py-2.5 pr-3">8–10: 20–21″ · 12–14: 21–22″ head</td>
                    <td className="py-2.5">One size stretch: 22–24.5″ head</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Producer-Only Variation Pop-Up (never shown in Player View) */}
      {isProducerView && brandVariationOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[55] max-w-sm w-[calc(100%-2rem)] bg-stone-900 text-white border border-amber-400/50 rounded-xl px-4 py-3 shadow-xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Info className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Variations made for your brand</span>
          </div>
          <button
            type="button"
            onClick={() => setBrandVariationOpen(false)}
            aria-label="Dismiss variation notice"
            className="text-stone-400 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};

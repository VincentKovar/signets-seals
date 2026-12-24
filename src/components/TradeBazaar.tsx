import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Send,
  ShieldCheck,
  RotateCcw,
  LogIn,
  Layers,
  Award,
  AlertCircle,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { CARD_CATALOG, RELIC_CATALOG, HOUSE_META } from '../data/inkboundCatalog';
import { useGameSession } from '../context/GameSessionContext';
import { CardVisual } from './CardVisual';
import { HouseSymbol } from './HouseSymbol';
import type { DirectTrade, ExplorerProfile, HouseId, TradeListing } from '../types/game';

const DEMO_USER_UID = 'demo_guest_explorer';
const DEMO_USER_NAME = 'You (Demo)';
const GUARDIAN_STORAGE_KEY = 'five_signets_guardian_lock_v1';
const DEFAULT_GUARDIAN_PIN = '1234';

type GuardianModalState =
  | { mode: 'enable' }
  | { mode: 'disable' }
  | { mode: 'approve'; actionLabel: string; onApprove: () => Promise<void> };

function loadGuardianLock(): { locked: boolean; pin: string } {
  try {
    const raw = window.localStorage.getItem(GUARDIAN_STORAGE_KEY);
    if (!raw) return { locked: false, pin: DEFAULT_GUARDIAN_PIN };
    const parsed = JSON.parse(raw) as { locked?: boolean; pin?: string };
    const pin = typeof parsed.pin === 'string' && /^\d{4}$/.test(parsed.pin) ? parsed.pin : DEFAULT_GUARDIAN_PIN;
    return { locked: Boolean(parsed.locked), pin };
  } catch {
    return { locked: false, pin: DEFAULT_GUARDIAN_PIN };
  }
}

function saveGuardianLock(state: { locked: boolean; pin: string }) {
  try {
    window.localStorage.setItem(GUARDIAN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

const DEMO_EXPLORERS: Array<Pick<ExplorerProfile, 'uid' | 'displayName' | 'house'>> = [
  { uid: 'demo_maya', displayName: 'Maya S.', house: 'lumen' },
  { uid: 'demo_leo', displayName: 'Leo K.', house: 'solis' },
  { uid: 'demo_samira', displayName: 'Samira R.', house: 'umbra' },
  { uid: 'demo_theo', displayName: 'Theo V.', house: 'crimson' },
];

function createInitialDemoInventory() {
  return {
    cardCounts: {
      solis_falconer: 2,
      solis_sentinel: 3,
      solis_apprentice: 2,
      solis_relic_compass: 2,
      lumen_owl: 2,
      verdant_stag: 2,
      crimson_acrobat: 2,
      umbra_fox: 2,
    } as Record<string, number>,
    relicCounts: {
      relic_sun_lens: 2,
      relic_brass_key: 1,
      relic_moss_seal: 1,
    } as Record<string, number>,
  };
}

function createInitialDemoListings(): TradeListing[] {
  return [
    {
      id: 'demo_lst_1',
      sellerId: 'demo_maya',
      sellerName: 'Maya S. (Demo)',
      offerItemType: 'relic',
      offerItemId: 'relic_brass_key',
      offerQty: 1,
      wantItemType: 'relic',
      wantItemId: 'relic_sun_lens',
      wantQty: 1,
      status: 'open',
      buyerId: '',
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_lst_2',
      sellerId: 'demo_leo',
      sellerName: 'Leo K. (Demo)',
      offerItemType: 'card',
      offerItemId: 'solis_falconer',
      offerQty: 1,
      wantItemType: 'card',
      wantItemId: 'verdant_stag',
      wantQty: 1,
      status: 'open',
      buyerId: '',
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_lst_3',
      sellerId: 'demo_samira',
      sellerName: 'Samira R. (Demo)',
      offerItemType: 'relic',
      offerItemId: 'relic_star_prism',
      offerQty: 1,
      wantItemType: 'relic',
      wantItemId: 'relic_moss_seal',
      wantQty: 1,
      status: 'open',
      buyerId: '',
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_lst_4',
      sellerId: 'demo_theo',
      sellerName: 'Theo V. (Demo)',
      offerItemType: 'card',
      offerItemId: 'crimson_acrobat',
      offerQty: 1,
      wantItemType: 'card',
      wantItemId: 'solis_relic_compass',
      wantQty: 1,
      status: 'open',
      buyerId: '',
      createdAt: null,
      updatedAt: null,
    },
  ];
}

function createInitialDemoClaims(): TradeListing[] {
  return [
    {
      id: 'demo_claim_1',
      sellerId: DEMO_USER_UID,
      sellerName: DEMO_USER_NAME,
      offerItemType: 'card',
      offerItemId: 'solis_sentinel',
      offerQty: 1,
      wantItemType: 'card',
      wantItemId: 'lumen_owl',
      wantQty: 1,
      status: 'completed',
      buyerId: 'demo_maya',
      createdAt: null,
      updatedAt: null,
    },
  ];
}

function createInitialDemoDirectTrades(): DirectTrade[] {
  return [
    {
      id: 'demo_dir_1',
      fromId: 'demo_maya',
      fromName: 'Maya S. (Demo)',
      toId: DEMO_USER_UID,
      toName: DEMO_USER_NAME,
      participants: ['demo_maya', DEMO_USER_UID],
      offerCardId: 'lumen_owl',
      requestCardId: 'umbra_fox',
      note: 'Need Fox to finish my Cairn deck!',
      status: 'pending',
      createdAt: null,
      updatedAt: null,
    },
    {
      id: 'demo_dir_2',
      fromId: DEMO_USER_UID,
      fromName: DEMO_USER_NAME,
      toId: 'demo_leo',
      toName: 'Leo K. (Demo)',
      participants: [DEMO_USER_UID, 'demo_leo'],
      offerCardId: 'solis_apprentice',
      requestCardId: 'solis_falconer',
      note: 'Want to trade an extra Apprentice?',
      status: 'accepted',
      createdAt: null,
      updatedAt: null,
    },
  ];
}

function getCardArchetypeLabel(archetype: 'glimmer' | 'canto' | 'relic'): string {
  if (archetype === 'glimmer') return 'Imprint';
  if (archetype === 'canto') return 'Writ';
  return 'Deck Relic Card';
}

interface ItemThumbProps {
  type: 'card' | 'relic';
  id: string;
  label: string;
  imgErrors: Record<string, boolean>;
  onImgError: (id: string) => void;
}

const ItemThumb: React.FC<ItemThumbProps> = ({ type, id, label, imgErrors, onImgError }) => {
  if (type === 'card') {
    const card = CARD_CATALOG.find((c) => c.id === id);
    if (!card) {
      return (
        <div className="flex flex-col items-center gap-1 text-center w-24">
          <div className="w-20 h-24 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center">
            <Layers className="w-5 h-5 text-stone-400" />
          </div>
          <span className="text-[11px] font-semibold text-stone-700 leading-tight">{id}</span>
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center gap-1.5 min-w-0 w-[108px] sm:w-[116px]">
        <div className="text-[10px] font-semibold text-stone-500">{label}</div>
        <div className="w-full">
          <CardVisual card={card} compact fullWidth />
        </div>
        <div className="text-[11px] font-medium text-stone-700 leading-tight text-center truncate w-full" title={card.name}>
          {getCardArchetypeLabel(card.archetype)}
        </div>
      </div>
    );
  }

  const relic = RELIC_CATALOG.find((r) => r.id === id);
  const meta = relic ? HOUSE_META[relic.house] : null;
  return (
    <div className="flex flex-col items-center gap-1.5 min-w-0 w-[108px] sm:w-[116px]">
      <div className="text-[10px] font-semibold text-amber-800">{label}</div>
      <div
        className={`w-full aspect-square rounded-xl overflow-hidden border ${
          meta ? `${meta.borderClass} ${meta.softBg}` : 'border-amber-200 bg-amber-50'
        }`}
      >
        {relic && !imgErrors[relic.id] ? (
          <img
            src={relic.artImage}
            alt={relic.name}
            referrerPolicy="no-referrer"
            onError={() => onImgError(relic.id)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {relic && meta ? (
              <HouseSymbol house={relic.house} className="w-8 h-8" color={meta.accentHex} />
            ) : (
              <Award className="w-7 h-7 text-amber-600" />
            )}
          </div>
        )}
      </div>
      <div className="text-center w-full space-y-0.5">
        <div className="text-[11px] font-bold text-stone-900 leading-tight truncate" title={relic?.name || id}>
          {relic?.name || id}
        </div>
        <div className="text-[10px] text-amber-800 font-medium">
          Vault Relic {relic ? `· #${String(relic.vaultNumber).padStart(2, '0')}` : ''}
        </div>
      </div>
    </div>
  );
};

export const TradeBazaar: React.FC = () => {
  const {
    user,
    privateAccount,
    explorers,
    listings,
    completedListingsToClaim,
    directTrades,
    createListing,
    fulfillListing,
    claimListingEscrow,
    cancelListing,
    proposeDirectTrade,
    respondDirectTrade,
    settleDirectTrade,
    cancelDirectTrade,
    reclaimDirectTrade,
    signInWithGoogle,
    notify,
  } = useGameSession();

  const isDemoMode = !user;

  const [demoInventory, setDemoInventory] = useState(createInitialDemoInventory);
  const [demoListings, setDemoListings] = useState<TradeListing[]>(createInitialDemoListings);
  const [demoClaims, setDemoClaims] = useState<TradeListing[]>(createInitialDemoClaims);
  const [demoDirectTrades, setDemoDirectTrades] = useState<DirectTrade[]>(createInitialDemoDirectTrades);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const [tab, setTab] = useState<'bazaar' | 'direct'>('bazaar');
  const [listingFilter, setListingFilter] = useState<'all' | 'card' | 'relic'>('all');
  const [offerType, setOfferType] = useState<'card' | 'relic'>('card');
  const [offerId, setOfferId] = useState<string>(CARD_CATALOG[0].id);
  const [wantType, setWantType] = useState<'card' | 'relic'>('card');
  const [wantId, setWantId] = useState<string>(CARD_CATALOG[6].id);

  // Direct trade state (Deck Cards only)
  const [targetUid, setTargetUid] = useState<string>(isDemoMode ? DEMO_EXPLORERS[0].uid : '');
  const [directOfferCard, setDirectOfferCard] = useState<string>(CARD_CATALOG[0].id);
  const [directRequestCard, setDirectRequestCard] = useState<string>(CARD_CATALOG[6].id);
  const [directNote, setDirectNote] = useState<string>('');

  // Guardian approval lock (local preview of youth-account parental gate)
  const [guardianState, setGuardianState] = useState<{ locked: boolean; pin: string }>(() => loadGuardianLock());
  const guardianLocked = guardianState.locked;
  const [guardianModal, setGuardianModal] = useState<GuardianModalState | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  useEffect(() => {
    if (!guardianModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setGuardianModal(null);
        setPinInput('');
        setPinError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guardianModal]);

  const openGuardianModal = (next: GuardianModalState) => {
    setPinInput(next.mode === 'enable' ? guardianState.pin : '');
    setPinError('');
    setGuardianModal(next);
  };

  const closeGuardianModal = () => {
    setGuardianModal(null);
    setPinInput('');
    setPinError('');
  };

  const runWithGuardianCheck = async (actionLabel: string, action: () => Promise<void>) => {
    if (guardianLocked) {
      openGuardianModal({ mode: 'approve', actionLabel, onApprove: action });
      return;
    }
    await action();
  };

  const handleGuardianModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianModal) return;
    const cleaned = pinInput.trim();

    if (guardianModal.mode === 'enable') {
      if (!/^\d{4}$/.test(cleaned)) {
        setPinError('Enter a 4-digit guardian PIN.');
        return;
      }
      const next = { locked: true, pin: cleaned };
      setGuardianState(next);
      saveGuardianLock(next);
      closeGuardianModal();
      notify('Guardian Trade Lock enabled for this browser preview.');
      return;
    }

    if (cleaned !== guardianState.pin) {
      setPinError(`Incorrect guardian PIN. (Preview default: ${DEFAULT_GUARDIAN_PIN})`);
      return;
    }

    if (guardianModal.mode === 'disable') {
      const next = { ...guardianState, locked: false };
      setGuardianState(next);
      saveGuardianLock(next);
      closeGuardianModal();
      notify('Guardian Trade Lock turned off.');
      return;
    }

    const pendingAction = guardianModal.onApprove;
    closeGuardianModal();
    await pendingAction();
  };

  const handleImgError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  const resetDemo = () => {
    setDemoInventory(createInitialDemoInventory());
    setDemoListings(createInitialDemoListings());
    setDemoClaims(createInitialDemoClaims());
    setDemoDirectTrades(createInitialDemoDirectTrades());
    setListingFilter('all');
    notify('Demo Mode reset with fresh sample inventory, listings, and offers.');
  };

  const activeUserUid = isDemoMode ? DEMO_USER_UID : user.uid;
  const activeCardCounts = isDemoMode ? demoInventory.cardCounts : privateAccount?.cardCounts || {};
  const activeRelicCounts = isDemoMode ? demoInventory.relicCounts : privateAccount?.relicCounts || {};
  const activeListings = isDemoMode ? demoListings : listings;
  const activeClaims = isDemoMode ? demoClaims : completedListingsToClaim;
  const activeDirectTrades = isDemoMode ? demoDirectTrades : directTrades;
  const otherExplorers = isDemoMode
    ? DEMO_EXPLORERS
    : explorers.filter((e) => e.uid !== user.uid);

  const visibleListings = useMemo(() => {
    if (listingFilter === 'all') return activeListings;
    return activeListings.filter(
      (lst) => lst.offerItemType === listingFilter || lst.wantItemType === listingFilter
    );
  }, [activeListings, listingFilter]);

  const directOffersToResolve = activeDirectTrades.filter(
    (tr) => tr.fromId === activeUserUid && (tr.status === 'accepted' || tr.status === 'declined')
  );

  const getItemLabel = (type: 'card' | 'relic', id: string) => {
    if (type === 'card') {
      return CARD_CATALOG.find((c) => c.id === id)?.name || id;
    }
    return RELIC_CATALOG.find((r) => r.id === id)?.name || id;
  };

  const getOwnedCount = (type: 'card' | 'relic', id: string) => {
    return type === 'card' ? activeCardCounts[id] || 0 : activeRelicCounts[id] || 0;
  };

  const offeredOwned = getOwnedCount(offerType, offerId);
  const isSameListingItem = offerType === wantType && offerId === wantId;
  const directOfferOwned = getOwnedCount('card', directOfferCard);
  const isSameDirectCard = directOfferCard === directRequestCard;

  const runAction = async (key: string, fn: () => Promise<void>) => {
    if (busyKey) return;
    setBusyKey(key);
    try {
      await fn();
    } finally {
      setBusyKey(null);
    }
  };

  const executeCreateListing = async () => {
    if (isDemoMode) {
      const mapKey = offerType === 'card' ? 'cardCounts' : 'relicCounts';
      setDemoInventory((prev) => ({
        ...prev,
        [mapKey]: {
          ...prev[mapKey],
          [offerId]: Math.max(0, (prev[mapKey][offerId] || 0) - 1),
        },
      }));
      const newListing: TradeListing = {
        id: `demo_lst_${Date.now()}`,
        sellerId: DEMO_USER_UID,
        sellerName: DEMO_USER_NAME,
        offerItemType: offerType,
        offerItemId: offerId,
        offerQty: 1,
        wantItemType: wantType,
        wantItemId: wantId,
        wantQty: 1,
        status: 'open',
        buyerId: '',
        createdAt: null,
        updatedAt: null,
      };
      setDemoListings((prev) => [newListing, ...prev]);
      notify(`Demo: Listed ${getItemLabel(offerType, offerId)} in escrow!`);
      return;
    }

    await runAction('create-listing', () => createListing(offerType, offerId, wantType, wantId));
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (offeredOwned < 1) {
      notify(`You do not own any copies of ${getItemLabel(offerType, offerId)} to offer.`);
      return;
    }
    if (isSameListingItem) {
      notify('Choose a different item to request than the one you are offering.');
      return;
    }

    await runWithGuardianCheck(
      `Post listing: offer ${getItemLabel(offerType, offerId)} for ${getItemLabel(wantType, wantId)}`,
      executeCreateListing
    );
  };

  const executeFulfillListing = async (lst: TradeListing) => {
    if (isDemoMode) {
      setDemoInventory((prev) => {
        const nextCards = { ...prev.cardCounts };
        const nextRelics = { ...prev.relicCounts };
        const spendMap = lst.wantItemType === 'card' ? nextCards : nextRelics;
        const gainMap = lst.offerItemType === 'card' ? nextCards : nextRelics;
        spendMap[lst.wantItemId] = Math.max(0, (spendMap[lst.wantItemId] || 0) - 1);
        gainMap[lst.offerItemId] = (gainMap[lst.offerItemId] || 0) + 1;
        return { cardCounts: nextCards, relicCounts: nextRelics };
      });
      setDemoListings((prev) => prev.filter((item) => item.id !== lst.id));
      notify(`Demo swap complete! Received ${getItemLabel(lst.offerItemType, lst.offerItemId)}.`);
      return;
    }

    await runAction(`fulfill_${lst.id}`, () => fulfillListing(lst));
  };

  const handleFulfillListing = async (lst: TradeListing) => {
    const needOwned = getOwnedCount(lst.wantItemType, lst.wantItemId);
    if (isDemoMode && needOwned < 1) {
      notify(`Demo: You need 1 ${getItemLabel(lst.wantItemType, lst.wantItemId)} to accept this swap.`);
      return;
    }

    await runWithGuardianCheck(
      `Swap ${getItemLabel(lst.wantItemType, lst.wantItemId)} for ${getItemLabel(lst.offerItemType, lst.offerItemId)}`,
      () => executeFulfillListing(lst)
    );
  };

  const handleCancelListing = async (lst: TradeListing) => {
    if (isDemoMode) {
      const mapKey = lst.offerItemType === 'card' ? 'cardCounts' : 'relicCounts';
      setDemoInventory((prev) => ({
        ...prev,
        [mapKey]: {
          ...prev[mapKey],
          [lst.offerItemId]: (prev[mapKey][lst.offerItemId] || 0) + 1,
        },
      }));
      setDemoListings((prev) => prev.filter((item) => item.id !== lst.id));
      notify(`Demo: Cancelled listing and returned ${getItemLabel(lst.offerItemType, lst.offerItemId)}.`);
      return;
    }

    await runAction(`cancel_${lst.id}`, () => cancelListing(lst));
  };

  const handleClaimEscrow = async (lst: TradeListing) => {
    if (isDemoMode) {
      const mapKey = lst.wantItemType === 'card' ? 'cardCounts' : 'relicCounts';
      setDemoInventory((prev) => ({
        ...prev,
        [mapKey]: {
          ...prev[mapKey],
          [lst.wantItemId]: (prev[mapKey][lst.wantItemId] || 0) + 1,
        },
      }));
      setDemoClaims((prev) => prev.filter((item) => item.id !== lst.id));
      notify(`Demo escrow claimed! Added 1 ${getItemLabel(lst.wantItemType, lst.wantItemId)}.`);
      return;
    }

    await runAction(`claim_${lst.id}`, () => claimListingEscrow(lst));
  };

  const executeDirectSubmit = async (target: Pick<ExplorerProfile, 'uid' | 'displayName' | 'house'>) => {
    if (isDemoMode) {
      setDemoInventory((prev) => ({
        ...prev,
        cardCounts: {
          ...prev.cardCounts,
          [directOfferCard]: Math.max(0, (prev.cardCounts[directOfferCard] || 0) - 1),
        },
      }));
      const newOffer: DirectTrade = {
        id: `demo_dir_${Date.now()}`,
        fromId: DEMO_USER_UID,
        fromName: DEMO_USER_NAME,
        toId: target.uid,
        toName: `${target.displayName} (Demo)`,
        participants: [DEMO_USER_UID, target.uid],
        offerCardId: directOfferCard,
        requestCardId: directRequestCard,
        note: directNote.trim(),
        status: 'pending',
        createdAt: null,
        updatedAt: null,
      };
      setDemoDirectTrades((prev) => [newOffer, ...prev]);
      setDirectNote('');
      notify(`Demo: Sent direct Deck Card offer to ${target.displayName}.`);
      return;
    }

    await runAction('propose-direct', async () => {
      await proposeDirectTrade(target as ExplorerProfile, directOfferCard, directRequestCard, directNote);
      setDirectNote('');
    });
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = otherExplorers.find((ex) => ex.uid === targetUid);
    if (!target) {
      notify('Select an Explorer to send a direct trade offer.');
      return;
    }
    if (directOfferOwned < 1) {
      notify(`You do not own any copies of ${getItemLabel('card', directOfferCard)}.`);
      return;
    }
    if (isSameDirectCard) {
      notify('Choose a different Deck Card to request than the one you are offering.');
      return;
    }

    await runWithGuardianCheck(
      `Send direct offer to ${target.displayName}: ${getItemLabel('card', directOfferCard)} for ${getItemLabel('card', directRequestCard)}`,
      () => executeDirectSubmit(target)
    );
  };

  const executeRespondDirect = async (tr: DirectTrade, accept: boolean) => {
    if (isDemoMode) {
      if (accept) {
        setDemoInventory((prev) => ({
          ...prev,
          cardCounts: {
            ...prev.cardCounts,
            [tr.requestCardId]: Math.max(0, (prev.cardCounts[tr.requestCardId] || 0) - 1),
            [tr.offerCardId]: (prev.cardCounts[tr.offerCardId] || 0) + 1,
          },
        }));
      }
      setDemoDirectTrades((prev) =>
        prev.map((item) => (item.id === tr.id ? { ...item, status: accept ? 'accepted' : 'declined' } : item))
      );
      notify(
        accept
          ? `Demo swap accepted! Added ${getItemLabel('card', tr.offerCardId)} to your deck pool.`
          : 'Demo offer declined.'
      );
      return;
    }

    await runAction(`${accept ? 'acc' : 'dec'}_${tr.id}`, () => respondDirectTrade(tr, accept));
  };

  const handleRespondDirect = async (tr: DirectTrade, accept: boolean) => {
    if (!accept) {
      await executeRespondDirect(tr, false);
      return;
    }
    if (isDemoMode && getOwnedCount('card', tr.requestCardId) < 1) {
      notify(`Demo: You need 1 ${getItemLabel('card', tr.requestCardId)} to accept this offer.`);
      return;
    }
    await runWithGuardianCheck(
      `Accept direct offer from ${tr.fromName}: trade ${getItemLabel('card', tr.requestCardId)} for ${getItemLabel('card', tr.offerCardId)}`,
      () => executeRespondDirect(tr, true)
    );
  };

  const handleCancelDirect = async (tr: DirectTrade) => {
    if (isDemoMode) {
      setDemoInventory((prev) => ({
        ...prev,
        cardCounts: {
          ...prev.cardCounts,
          [tr.offerCardId]: (prev.cardCounts[tr.offerCardId] || 0) + 1,
        },
      }));
      setDemoDirectTrades((prev) => prev.filter((item) => item.id !== tr.id));
      notify(`Demo: Withdrew offer and returned ${getItemLabel('card', tr.offerCardId)}.`);
      return;
    }

    await runAction(`cnl_${tr.id}`, () => cancelDirectTrade(tr));
  };

  const handleSettleDirect = async (tr: DirectTrade) => {
    if (isDemoMode) {
      setDemoInventory((prev) => ({
        ...prev,
        cardCounts: {
          ...prev.cardCounts,
          [tr.requestCardId]: (prev.cardCounts[tr.requestCardId] || 0) + 1,
        },
      }));
      setDemoDirectTrades((prev) => prev.filter((item) => item.id !== tr.id));
      notify(`Demo: Collected ${getItemLabel('card', tr.requestCardId)}!`);
      return;
    }

    await runAction(`stl_${tr.id}`, () => settleDirectTrade(tr));
  };

  const handleReclaimDirect = async (tr: DirectTrade) => {
    if (isDemoMode) {
      setDemoInventory((prev) => ({
        ...prev,
        cardCounts: {
          ...prev.cardCounts,
          [tr.offerCardId]: (prev.cardCounts[tr.offerCardId] || 0) + 1,
        },
      }));
      setDemoDirectTrades((prev) => prev.filter((item) => item.id !== tr.id));
      notify(`Demo: Reclaimed ${getItemLabel('card', tr.offerCardId)}.`);
      return;
    }

    await runAction(`rec_${tr.id}`, () => reclaimDirectTrade(tr));
  };

  const selectClass = 'w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white';

  return (
    <section className="space-y-6">
      {/* Clearly Labeled Demo Mode Banner (when signed out) */}
      {isDemoMode && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              DEMO MODE — Local Interactive Sandbox (Not Connected to Live Players)
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              You are previewing the Bazaar with sample Deck Cards, Collectible Vault Relics, and mock Explorers so you
              can try posting, accepting, declining, and claiming escrow swaps right now. No real account items are
              affected.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetDemo}
              className="px-3 py-2 rounded-lg bg-white hover:bg-amber-100/70 border border-amber-300 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-3.5 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In to Trade Live
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-gradient-to-br from-white via-amber-50/40 to-pink-50/50 border border-emerald-900/15 rounded-2xl overflow-hidden shadow-md shadow-emerald-950/10">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-emerald-800">
              Escrow-Protected Exchange · Playable Deck Cards &amp; Collectible Vault Relics
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
              Virtual Item &amp; Card Trade Bazaar
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed max-w-xl">
              Swap spare <strong>Deck Cards</strong> (used inside Card Arena duels) or{' '}
              <strong>Collectible Vault Relics</strong> (6 trophy artifacts earned from Vaults #01, #02, #03, #08, #13
              &amp; #21) through escrow-protected public listings or direct 1:1 card offers.
            </p>

            {/* Compact Playable Deck Cards vs. Collectible Vault Relics Explainer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 mt-3 border-t border-emerald-900/10 text-[11px] leading-snug">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-800" />
                </div>
                <div className="space-y-0.5">
                  <div className="font-bold text-stone-900">
                    Playable Deck Cards <span className="font-normal text-stone-500">· 30 cards · Open &amp; Direct</span>
                  </div>
                  <p className="text-stone-600">
                    Build 20–24 card Card Arena decks with <strong>Imprints</strong> (characters),{' '}
                    <strong>Writs</strong> (spells), and <strong>Deck Relic Cards</strong> (playable key-crested cards).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:border-l sm:border-emerald-900/10 sm:pl-3">
                <div className="w-7 h-7 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-amber-700" />
                </div>
                <div className="space-y-0.5">
                  <div className="font-bold text-stone-900">
                    Collectible Vault Relics <span className="font-normal text-stone-500">· 6 artifacts · Open Bazaar</span>
                  </div>
                  <p className="text-stone-600">
                    Keepsakes earned from Vaults <strong>#01, #02, #03, #08, #13 &amp; #21</strong> in the Vault Atlas.
                    <strong> Not placed inside Card Arena decks</strong>—unlike Deck Relic Cards.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="inline-flex self-start items-center gap-1 p-1 bg-emerald-50 border border-emerald-200/70 rounded-lg" role="tablist" aria-label="Trade Bazaar views">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'bazaar'}
              onClick={() => setTab('bazaar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'bazaar' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Open Bazaar ({activeListings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'direct'}
              onClick={() => setTab('direct')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'direct' ? 'bg-[#D1357A] text-white shadow-xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Direct Offers ({activeDirectTrades.length})
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-stone-100">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_izuvjxizuvjxizuv_88bae490.jpeg"
            alt="House Anvil signet ring resting in a sunlit forge overlooking passing airships"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Guardian Approval Lock Bar (Youth Account Preview) */}
      <div
        className={`rounded-2xl px-5 py-3.5 border flex flex-wrap items-center justify-between gap-4 shadow-xs ${
          guardianLocked
            ? 'bg-emerald-50/90 border-emerald-300'
            : 'bg-white/95 border-emerald-900/15'
        }`}
      >
        <div className="flex items-start gap-3 max-w-3xl">
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              guardianLocked
                ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                : 'bg-stone-100 border-stone-200 text-stone-600'
            }`}
          >
            {guardianLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
          </div>
          <div className="space-y-0.5 text-xs leading-relaxed">
            <div className="font-bold text-stone-900">
              Guardian Approval Lock (Youth Account Preview){' '}
              <span className={guardianLocked ? 'text-emerald-800' : 'text-stone-500'}>
                · {guardianLocked ? 'Active' : 'Off'}
              </span>
            </div>
            <p className="text-stone-600">
              {guardianLocked
                ? 'A guardian PIN is required to post listings, accept swaps, or send/accept Direct Offers. Claiming earned escrow items, declining offers, and cancelling your own locked listings remain unlocked.'
                : 'Turn on to preview parental-approval gating for youth accounts. Direct Offers and new Bazaar swaps will ask for a guardian PIN before proceeding. Preview default PIN: 1234.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {guardianLocked && (
            <span className="text-[11px] font-mono-nums text-emerald-900">
              Preview PIN: {guardianState.pin === DEFAULT_GUARDIAN_PIN ? DEFAULT_GUARDIAN_PIN : 'custom'}
            </span>
          )}
          <button
            type="button"
            onClick={() => openGuardianModal({ mode: guardianLocked ? 'disable' : 'enable' })}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border ${
              guardianLocked
                ? 'bg-white hover:bg-emerald-100/70 text-emerald-950 border-emerald-300'
                : 'bg-stone-900 hover:bg-stone-800 text-white border-stone-900'
            }`}
          >
            {guardianLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {guardianLocked ? 'Unlock Youth Gate' : 'Turn On Youth Lock'}
          </button>
        </div>
      </div>

      {/* Escrow Claim Banner */}
      {activeClaims.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            Completed Bazaar Trades Ready to Claim ({activeClaims.length})
            {isDemoMode && <span className="text-xs font-normal text-amber-800">· Demo escrow example</span>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeClaims.map((lst) => (
              <div
                key={lst.id}
                className="bg-white border border-amber-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="text-xs">
                  <div className="font-bold text-stone-900">
                    Receive ({lst.wantItemType === 'card' ? 'Deck Card' : 'Vault Relic'}):{' '}
                    {getItemLabel(lst.wantItemType, lst.wantItemId)}
                  </div>
                  <div className="text-stone-500">
                    Traded away: {getItemLabel(lst.offerItemType, lst.offerItemId)}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => handleClaimEscrow(lst)}
                  className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Claim Item
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Direct Trade Claim / Reclaim Banner */}
      {directOffersToResolve.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            Direct Deck Card Trades Ready to Collect ({directOffersToResolve.length})
            {isDemoMode && <span className="text-xs font-normal text-emerald-800">· Demo example</span>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {directOffersToResolve.map((tr) => {
              const isAccepted = tr.status === 'accepted';
              return (
                <div
                  key={tr.id}
                  className="bg-white border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="text-xs">
                    <div className="font-bold text-stone-900">
                      {isAccepted
                        ? `Collect: ${getItemLabel('card', tr.requestCardId)}`
                        : `Reclaim Declined: ${getItemLabel('card', tr.offerCardId)}`}
                    </div>
                    <div className="text-stone-500">
                      {isAccepted ? `${tr.toName} accepted your swap` : `${tr.toName} declined your offer`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => (isAccepted ? handleSettleDirect(tr) : handleReclaimDirect(tr))}
                    className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isAccepted ? 'Claim Card' : 'Reclaim Card'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'bazaar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Post Listing Form */}
          <form
            onSubmit={handleCreateListing}
            className="lg:col-span-4 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10"
          >
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Post a Trade Listing {isDemoMode && <span className="text-xs font-semibold text-amber-800">(Demo)</span>}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Offered items are held in escrow until swapped or cancelled.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">You Offer (Held in Escrow)</label>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOfferType('card');
                      setOfferId(CARD_CATALOG[0].id);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      offerType === 'card'
                        ? 'bg-[#D1357A] text-white border-[#D1357A]'
                        : 'bg-pink-50/70 text-[#9D1D58] border-pink-200'
                    }`}
                  >
                    Deck Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOfferType('relic');
                      setOfferId(RELIC_CATALOG[0].id);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      offerType === 'relic'
                        ? 'bg-[#D1357A] text-white border-[#D1357A]'
                        : 'bg-pink-50/70 text-[#9D1D58] border-pink-200'
                    }`}
                  >
                    Vault Relic
                  </button>
                </div>
                <select value={offerId} onChange={(e) => setOfferId(e.target.value)} className={selectClass}>
                  {(offerType === 'card' ? CARD_CATALOG : RELIC_CATALOG).map((item) => {
                    const owned = getOwnedCount(offerType, item.id);
                    return (
                      <option key={item.id} value={item.id}>
                        {item.name} ({isDemoMode ? 'Demo Qty' : 'Owned'}: {owned})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">You Request in Return</label>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWantType('card');
                      setWantId(CARD_CATALOG[6].id);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      wantType === 'card'
                        ? 'bg-[#D1357A] text-white border-[#D1357A]'
                        : 'bg-pink-50/70 text-[#9D1D58] border-pink-200'
                    }`}
                  >
                    Deck Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWantType('relic');
                      setWantId(RELIC_CATALOG[1].id);
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                      wantType === 'relic'
                        ? 'bg-[#D1357A] text-white border-[#D1357A]'
                        : 'bg-pink-50/70 text-[#9D1D58] border-pink-200'
                    }`}
                  >
                    Vault Relic
                  </button>
                </div>
                <select value={wantId} onChange={(e) => setWantId(e.target.value)} className={selectClass}>
                  {(wantType === 'card' ? CARD_CATALOG : RELIC_CATALOG).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(offeredOwned < 1 || isSameListingItem) && (
              <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] text-rose-800">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {offeredOwned < 1
                    ? `You own 0 copies of ${getItemLabel(offerType, offerId)}. Pick an item you own at least 1 of.`
                    : 'Offer and request cannot be the exact same item.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={busyKey !== null || offeredOwned < 1 || isSameListingItem}
              className="w-full py-2.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {guardianLocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
              {busyKey === 'create-listing'
                ? 'Posting...'
                : guardianLocked
                ? isDemoMode
                  ? 'Approve & Post Demo Listing'
                  : 'Approve & List Item'
                : isDemoMode
                ? 'Post Demo Listing'
                : 'List Item for Trade'}
            </button>
          </form>

          {/* Open Listings Feed */}
          <div className="lg:col-span-8 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-stone-900">
                Active Marketplace Listings {isDemoMode && <span className="text-xs font-medium text-amber-800">· Demo Sample</span>}
              </h3>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200" role="tablist" aria-label="Filter trade listings">
                {(
                  [
                    ['all', 'All'],
                    ['card', 'Deck Cards'],
                    ['relic', 'Vault Relics'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={listingFilter === key}
                    onClick={() => setListingFilter(key)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      listingFilter === key ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {visibleListings.length === 0 ? (
              <div className="border border-dashed border-emerald-300 bg-emerald-50/40 rounded-xl p-8 text-center text-sm text-stone-600">
                No open listings match this filter. Try switching to All or post a listing on the left!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleListings.map((lst) => {
                  const isMine = lst.sellerId === activeUserUid;
                  const canAfford = getOwnedCount(lst.wantItemType, lst.wantItemId) > 0;
                  return (
                    <div
                      key={lst.id}
                      className="border border-stone-200 rounded-xl p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                          <span className="font-medium text-stone-700 truncate">Seller: {lst.sellerName}</span>
                          <span className="font-mono-nums shrink-0">
                            {lst.offerItemType === 'relic' || lst.wantItemType === 'relic' ? 'Relic Trade' : 'Card Trade'}
                          </span>
                        </div>

                        <div className="flex items-center justify-around gap-2 py-1">
                          <ItemThumb
                            type={lst.offerItemType}
                            id={lst.offerItemId}
                            label="They Offer"
                            imgErrors={imgErrors}
                            onImgError={handleImgError}
                          />
                          <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center shrink-0">
                            <ArrowLeftRight className="w-3.5 h-3.5 text-stone-600" />
                          </div>
                          <ItemThumb
                            type={lst.wantItemType}
                            id={lst.wantItemId}
                            label="They Want"
                            imgErrors={imgErrors}
                            onImgError={handleImgError}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {!isMine && (
                          <div className="text-[11px] text-center text-stone-500 font-mono-nums">
                            {isDemoMode ? 'Your Demo Qty' : 'You Own'} of requested item:{' '}
                            <span className={canAfford ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                              {getOwnedCount(lst.wantItemType, lst.wantItemId)}
                            </span>
                          </div>
                        )}
                        {isMine ? (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => handleCancelListing(lst)}
                            className="w-full py-2 bg-pink-50 hover:bg-pink-100 disabled:opacity-50 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Cancel &amp; Return Escrow
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyKey !== null || (isDemoMode && !canAfford)}
                            onClick={() => handleFulfillListing(lst)}
                            className="w-full py-2 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-45 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                          >
                            {guardianLocked && (canAfford || !isDemoMode) && <Lock className="w-3 h-3 shrink-0" />}
                            {canAfford || !isDemoMode
                              ? guardianLocked
                                ? 'Approve & Swap'
                                : isDemoMode
                                ? 'Accept Demo Swap'
                                : 'Accept & Swap Now'
                              : `Need 1 ${getItemLabel(lst.wantItemType, lst.wantItemId)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {guardianLocked && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-950">
              <Lock className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Direct Offers are guardian-gated for this youth account preview.</strong> Sending a new offer or
                accepting an incoming swap requires a guardian PIN, while declining, withdrawing, or claiming completed
                cards stays available.
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Propose Direct Trade */}
          <form
            onSubmit={handleDirectSubmit}
            className="lg:col-span-5 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10"
          >
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Send Direct Deck Card Offer {isDemoMode && <span className="text-xs font-semibold text-amber-800">(Demo)</span>}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Direct 1:1 swaps support <strong>Playable Deck Cards</strong> only. Use <strong>Open Bazaar</strong> to
                trade Collectible Vault Relics.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Recipient Explorer</label>
                <select value={targetUid} onChange={(e) => setTargetUid(e.target.value)} className={selectClass}>
                  <option value="">Choose an Explorer...</option>
                  {otherExplorers.map((ex) => (
                    <option key={ex.uid} value={ex.uid}>
                      {ex.displayName} ({HOUSE_META[ex.house as HouseId].name})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Deck Card You Offer</label>
                <select value={directOfferCard} onChange={(e) => setDirectOfferCard(e.target.value)} className={selectClass}>
                  {CARD_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({isDemoMode ? 'Demo Qty' : 'Owned'}: {getOwnedCount('card', c.id)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Deck Card You Request</label>
                <select value={directRequestCard} onChange={(e) => setDirectRequestCard(e.target.value)} className={selectClass}>
                  {CARD_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Message Note</label>
                <input
                  type="text"
                  maxLength={140}
                  value={directNote}
                  onChange={(e) => setDirectNote(e.target.value)}
                  placeholder="Let's swap for Vault #13!"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            {(directOfferOwned < 1 || isSameDirectCard) && (
              <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] text-rose-800">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {directOfferOwned < 1
                    ? `You own 0 copies of ${getItemLabel('card', directOfferCard)}.`
                    : 'Choose a different Deck Card to request than you are offering.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={busyKey !== null || directOfferOwned < 1 || isSameDirectCard}
              className="w-full py-2.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {guardianLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}{' '}
              {busyKey === 'propose-direct'
                ? 'Sending...'
                : guardianLocked
                ? isDemoMode
                  ? 'Approve & Send Demo Offer'
                  : 'Approve & Send Offer'
                : isDemoMode
                ? 'Send Demo Offer'
                : 'Send Direct Offer'}
            </button>
          </form>

          {/* Direct Trade Inbox/Outbox */}
          <div className="lg:col-span-7 bg-white/95 border border-emerald-900/15 rounded-2xl p-6 space-y-4 shadow-md shadow-emerald-950/10">
            <h3 className="text-base font-bold text-stone-900">
              Your Direct Deck Card Offers {isDemoMode && <span className="text-xs font-medium text-amber-800">· Demo Sample</span>}
            </h3>
            {activeDirectTrades.length === 0 ? (
              <div className="border border-dashed border-emerald-300 bg-emerald-50/40 rounded-xl p-8 text-center text-sm text-stone-600">
                No direct Deck Card proposals yet.
              </div>
            ) : (
              <div className="space-y-3">
                {activeDirectTrades.map((tr) => {
                  const incoming = tr.toId === activeUserUid;
                  return (
                    <div
                      key={tr.id}
                      className="border border-stone-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-stone-500 font-mono-nums capitalize">
                          {tr.status} · {incoming ? `From ${tr.fromName}` : `To ${tr.toName}`}
                        </div>
                        <div className="text-sm font-bold text-stone-900">
                          {getItemLabel('card', tr.offerCardId)} ⇄ {getItemLabel('card', tr.requestCardId)}
                        </div>
                        {tr.note && <div className="text-xs text-stone-600 italic">“{tr.note}”</div>}
                      </div>

                      <div className="flex items-center gap-2">
                        {incoming && tr.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyKey !== null}
                              onClick={() => handleRespondDirect(tr, true)}
                              className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                            >
                              {guardianLocked && <Lock className="w-3 h-3 shrink-0" />}
                              {guardianLocked ? 'Approve' : 'Accept'}
                            </button>
                            <button
                              type="button"
                              disabled={busyKey !== null}
                              onClick={() => handleRespondDirect(tr, false)}
                              className="px-3 py-1.5 bg-pink-50 hover:bg-pink-100 disabled:opacity-50 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {!incoming && tr.status === 'pending' && (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => handleCancelDirect(tr)}
                            className="px-3 py-1.5 bg-pink-50 hover:bg-pink-100 disabled:opacity-50 text-[#9D1D58] border border-pink-200 text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Cancel Offer
                          </button>
                        )}
                        {!incoming && tr.status === 'declined' && (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => handleReclaimDirect(tr)}
                            className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Reclaim Card
                          </button>
                        )}
                        {!incoming && tr.status === 'accepted' && (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => handleSettleDirect(tr)}
                            className="px-3 py-1.5 bg-[#D1357A] hover:bg-[#B82867] disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Claim Received Card
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* Guardian Approval PIN Modal */}
      {guardianModal && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={closeGuardianModal}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="guardian-modal-title"
            onSubmit={handleGuardianModalSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-emerald-900/20 rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-800" />
                </div>
                <div>
                  <h2 id="guardian-modal-title" className="text-base font-bold text-stone-900">
                    {guardianModal.mode === 'enable'
                      ? 'Turn On Youth Trade Lock'
                      : guardianModal.mode === 'disable'
                      ? 'Unlock Guardian Trade Gate'
                      : 'Guardian Approval Required'}
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Local preview of Safety tab parental controls
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeGuardianModal}
                aria-label="Close guardian approval dialog"
                className="p-1 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {guardianModal.mode === 'approve' && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
                <div className="font-semibold">Requested Action</div>
                <div className="text-stone-800 mt-0.5">{guardianModal.actionLabel}</div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="guardian-pin-input" className="block text-xs font-semibold text-stone-700">
                {guardianModal.mode === 'enable'
                  ? 'Set a 4-digit Guardian PIN (preview default: 1234)'
                  : `Enter 4-digit Guardian PIN${guardianState.pin === DEFAULT_GUARDIAN_PIN ? ` (preview default: ${DEFAULT_GUARDIAN_PIN})` : ''}`}
              </label>
              <input
                id="guardian-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (pinError) setPinError('');
                }}
                placeholder="1234"
                className="w-full px-3.5 py-2.5 text-sm font-mono-nums tracking-[0.3em] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:border-emerald-700"
              />
              {pinError && (
                <div className="flex items-center gap-1.5 text-xs text-rose-700">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-stone-500 leading-relaxed">
              This gate is stored locally in your browser to preview youth-account protections alongside the Safety tab.
              Claiming completed escrow items and cancelling your own trades always remain unlocked.
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeGuardianModal}
                className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold cursor-pointer"
              >
                {guardianModal.mode === 'enable'
                  ? 'Enable Lock'
                  : guardianModal.mode === 'disable'
                  ? 'Unlock Gate'
                  : 'Approve & Continue'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

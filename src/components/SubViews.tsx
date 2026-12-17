import React, { useEffect, useRef, useState } from 'react';
import {
  BURN_RARITY_GAIN_PCT,
  CARD_FOIL_CATALOG,
  INITIAL_PANTHEON_GODS,
  MAX_CARD_UPGRADE_LEVEL,
  MAX_DECK_SLOTS,
  PANTHEON_DIVINE_RANKS,
  SEASON_NEW_GODS_CAP,
  calculateRpChange,
  canBurnCardToUpgrade,
  getCardDisplayHp,
  getCardEffectText,
  getCardRole,
  getNextRankThreshold,
  getNormalizedDeckSlots,
  getRankOrderIndex,
  getRankTierInfo,
  getS_RankLeaderboard,
  getShadowSlotOccupied,
  isPlayerAscensionEligible,
  previewCardBurnUpgrade,
  type ActiveWindow,
  type ArenaMode,
  type ArenaStance,
  type CardFoilId,
  type LeaderboardEntry,
  type PlayerState,
  type RankTransitionNotice,
} from '../gameState';
import {
  burnServerCard,
  fetchServerSRankLeaderboard,
  lockServerStance,
  runServerAscensionAction,
  runServerScenarioAction,
  unlockOrEquipServerFoil,
  updateServerDeckSlot,
  updateServerSettings,
} from '../apiClient';
import {
  BurnAshShatterSvg,
  CardRarityGem,
  CardShatterShardsSvg,
  CheckRuneIcon,
  CloseRuneIcon,
  CoreCoinIcon,
  CrimsonGateSigil,
  HeroRankCrestSvg,
  InsightGemIcon,
  LockedRunePadlockIcon,
  QuestsBurningScrollEmblem,
  RankCrestShield,
  SpecialIcon,
  StanceAggressiveIcon,
  StanceBalancedIcon,
  StanceDefensiveIcon,
  TrophySolidIcon,
  VexBossCrestSvg,
} from '../icons';
import { ArenaColiseum } from './ArenaColiseum';
import { PackOpenerView } from './PackOpenerView';
import { PassiveSkillsView } from './PassiveSkillsView';
import { RARITY_THEME, ROLE_BODY_THEME, RpgCard } from './RpgCard';
import { SystemWindow } from './SystemWindow';
import { TornPaperRip } from './TornPaperRip';

const STANCES: Array<{
  id: ArenaStance;
  bonus: string;
  Icon: React.FC<{ className?: string }>;
  activeStyle: string;
}> = [
  {
    id: 'Aggressive',
    bonus: '+2 STRIKE ATK',
    Icon: StanceAggressiveIcon,
    activeStyle: 'border-[#EF4444] bg-[#EF4444]/25 text-[#F8FAFC]',
  },
  {
    id: 'Balanced',
    bonus: '+1/+1 CHANNEL',
    Icon: StanceBalancedIcon,
    activeStyle: 'border-[#8B5CF6] bg-[#8B5CF6]/25 text-[#F8FAFC]',
  },
  {
    id: 'Defensive',
    bonus: '+2 GUARD DEF',
    Icon: StanceDefensiveIcon,
    activeStyle: 'border-[#06B6D4] bg-[#06B6D4]/25 text-[#F8FAFC]',
  },
];

/* ------------------------------------------------------------------ */
/* SCREEN 3: FULL-VIEWPORT DECK / SHADOW ARSENAL                      */
/* ------------------------------------------------------------------ */

const DeckScreenView: React.FC<{
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  onOpenArena: () => void;
  onClose: () => void;
  onNotice: (msg: string) => void;
}> = ({ player, setPlayer, onOpenArena, onClose, onNotice }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [preferredSlot, setPreferredSlot] = useState<number | undefined>(undefined);
  const [pulsedSlot, setPulsedSlot] = useState<{ idx: number; tick: number } | null>(null);
  const [tearingCardId, setTearingCardId] = useState<string | null>(null);
  const [showFoilsDrawer, setShowFoilsDrawer] = useState(false);
  const [swapSlotCardId, setSwapSlotCardId] = useState<string | null>(null);
  const [burnerTargetId, setBurnerTargetId] = useState<string | null>(null);
  const [burnerFodderId, setBurnerFodderId] = useState<string | null>(null);
  const [burningFodderId, setBurningFodderId] = useState<string | null>(null);
  const [pulsedUpgradeCardId, setPulsedUpgradeCardId] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardItemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollRafRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ cardId: string; ts: number } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const burnTimersRef = useRef<number[]>([]);

  const deck = player.deck;
  const safeIndex = Math.min(Math.max(0, activeIndex), Math.max(0, deck.length - 1));
  const activeCard = deck[safeIndex];
  const slots = getNormalizedDeckSlots(player);
  const equippedCount = slots.filter((s) => s !== null).length;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (burnerTargetId) {
          setBurnerTargetId(null);
          setBurnerFodderId(null);
        } else if (showFoilsDrawer) {
          setShowFoilsDrawer(false);
        } else if (swapSlotCardId) {
          setSwapSlotCardId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, burnerTargetId, showFoilsDrawer, swapSlotCardId]);

  useEffect(() => {
    if (activeIndex !== safeIndex) {
      setActiveIndex(safeIndex);
    }
  }, [activeIndex, safeIndex]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      burnTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const scrollToCardIndex = (idx: number) => {
    const clamped = Math.min(Math.max(0, idx), deck.length - 1);
    setActiveIndex(clamped);
    const track = trackRef.current;
    const el = cardItemRefs.current[clamped];
    if (track && el) {
      const targetLeft = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };

  const handleTrackScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const centerX = trackRect.left + trackRect.width / 2;
      let closestIdx = safeIndex;
      let closestDist = Number.POSITIVE_INFINITY;
      cardItemRefs.current.forEach((node, idx) => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const nodeCenter = rect.left + rect.width / 2;
        const dist = Math.abs(nodeCenter - centerX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });
      if (closestIdx !== safeIndex) {
        setActiveIndex(closestIdx);
      }
    });
  };

  const handleEquipForCard = async (cardId: string, explicitSlotIdx?: number) => {
    const slotChoice = typeof explicitSlotIdx === 'number' ? explicitSlotIdx : preferredSlot;
    const isAlreadyInDeck = slots.includes(cardId);
    const allSlotsFull = slots.every((id) => id !== null);
    const targetCard = deck.find((c) => c.id === cardId);

    // If 5/5 slots are full and no explicit slot was chosen (non-Shadow), prompt "SWAP SLOT"
    if (
      !isAlreadyInDeck &&
      allSlotsFull &&
      typeof explicitSlotIdx !== 'number' &&
      !(targetCard?.rarity === 'SHADOW' && getShadowSlotOccupied(player, cardId))
    ) {
      setSwapSlotCardId(cardId);
      onNotice('Deck full (5/5). Choose a slot to swap.');
      return;
    }

    try {
      const res = await updateServerDeckSlot({
        action: 'toggle',
        cardId,
        preferredSlotIdx: slotChoice,
      });
      setPlayer(res.player);
      if ((res.action === 'equipped' || res.action === 'replaced') && typeof res.slotIndex === 'number') {
        setPulsedSlot({ idx: res.slotIndex, tick: Date.now() });
      }
      setSwapSlotCardId(null);
      setPreferredSlot(undefined);
      if (res.message) onNotice(res.message);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Unable to update deck slot.');
    }
  };

  const handleCardTapInteraction = (cardId: string, idx: number, source: 'carousel' | 'list') => {
    const now = Date.now();
    const prevTap = lastTapRef.current;
    if (prevTap && prevTap.cardId === cardId && now - prevTap.ts < 500) {
      lastTapRef.current = null;
      handleEquipForCard(cardId);
      return;
    }
    lastTapRef.current = { cardId, ts: now };
    if (source === 'list' || idx !== safeIndex) {
      scrollToCardIndex(idx);
    }
  };

  const openBurnerForTarget = (cardId: string) => {
    const target = deck.find((c) => c.id === cardId);
    if (!target) return;
    if (target.rarity === 'SHADOW') {
      onNotice('Shadow cards are FROZEN -20% and cannot be upgraded.');
      return;
    }
    if ((target.upgradeLevel ?? 0) >= MAX_CARD_UPGRADE_LEVEL) {
      onNotice(`${target.name} is already at Max Upgrade (${MAX_CARD_UPGRADE_LEVEL}/5).`);
      return;
    }
    if (deck.length <= 1) {
      onNotice('Need at least 2 cards in Collection to burn one.');
      return;
    }
    setBurnerTargetId(target.id);
    setBurnerFodderId(null);
  };

  const cancelLongPressBurner = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startLongPressBurner = (cardId: string) => {
    cancelLongPressBurner();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      openBurnerForTarget(cardId);
    }, 520);
  };

  const handleConfirmBurn = () => {
    if (!burnerTargetId || !burnerFodderId || burningFodderId) return;
    const targetCard = deck.find((c) => c.id === burnerTargetId);
    const fodderCard = deck.find((c) => c.id === burnerFodderId);
    if (!targetCard || !fodderCard) return;
    const check = canBurnCardToUpgrade(targetCard, fodderCard, deck.length);
    if (!check.allowed) {
      onNotice(check.reason ?? 'Cannot burn selected card.');
      return;
    }

    setBurningFodderId(fodderCard.id);
    const execTimer = window.setTimeout(async () => {
      try {
        const outcome = await burnServerCard(targetCard.id, fodderCard.id);
        setPlayer(outcome.player);
        setBurningFodderId(null);
        setBurnerFodderId(null);
        setPulsedUpgradeCardId(targetCard.id);
        const parts = [
          outcome.gainAtk > 0 ? `+${outcome.gainAtk} ATK` : null,
          outcome.gainDef > 0 ? `+${outcome.gainDef} DEF` : null,
          outcome.gainHp > 0 ? `+${outcome.gainHp} HP` : null,
        ].filter(Boolean);
        onNotice(`Burned ${fodderCard.name} -> ${targetCard.name} (${parts.join(' ')})`);

        const clearPulseTimer = window.setTimeout(() => {
          setPulsedUpgradeCardId((cur) => (cur === targetCard.id ? null : cur));
        }, 540);
        burnTimersRef.current.push(clearPulseTimer);
      } catch (err) {
        setBurningFodderId(null);
        onNotice(err instanceof Error ? err.message : 'Burn failed.');
      }
    }, 460);
    burnTimersRef.current.push(execTimer);
  };

  if (!activeCard) {
    return null;
  }

  const equippedSlotIdx = slots.indexOf(activeCard.id);
  const isEquipped = equippedSlotIdx >= 0;
  const isShadowReplaceOrFull = !isEquipped && getShadowSlotOccupied(player, activeCard.id);
  const nextCardAfterTear = deck[(safeIndex + 1) % deck.length];
  const isTearingActive = Boolean(tearingCardId === activeCard.id && deck.length > 1 && nextCardAfterTear);
  const activeTheme = RARITY_THEME[activeCard.rarity];
  const burnerTargetCard = burnerTargetId ? deck.find((c) => c.id === burnerTargetId) ?? null : null;
  const burnerFodderCard =
    burnerTargetCard && burnerFodderId
      ? deck.find((c) => c.id === burnerFodderId && c.id !== burnerTargetCard.id) ?? null
      : null;
  const burnerPreview =
    burnerTargetCard && burnerFodderCard
      ? previewCardBurnUpgrade(burnerTargetCard, burnerFodderCard, deck.length)
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deck & Shadow Arsenal"
      data-testid="deck-screen"
      className="rpg-contain absolute inset-0 bottom-[58px] z-40 flex flex-col overflow-hidden animate-window-enter select-none"
      style={{
        background:
          'radial-gradient(ellipse 90% 42% at 50% 10%, rgba(168, 85, 247, 0.28), transparent 72%), radial-gradient(ellipse 80% 42% at 50% 88%, rgba(225, 29, 72, 0.16), transparent 74%), #140B2E',
      }}
    >
      {/* 1) TOP BAR: Close | Rank Badge | Invite */}
      <header className="shrink-0 px-3.5 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-8 px-3.5 rounded-full bg-white/10 border border-white/18 text-xs font-bold text-white cursor-pointer active:scale-95"
        >
          Close
        </button>

        <div className="h-8 px-3.5 rounded-full bg-[#24134D] border border-[#C084FC]/45 flex items-center gap-1.5">
          <span className="w-2 h-2 rotate-45 bg-[#FDE68A]" aria-hidden="true" />
          <span className="text-xs font-black text-white tabular-nums">
            {getRankTierInfo(player.rank).shortLabel} · {player.rp} RP
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNotice('Invite link copied for @SungJin!')}
          className="h-8 px-3.5 rounded-full bg-white/10 border border-white/18 text-xs font-bold text-white cursor-pointer active:scale-95"
        >
          Invite
        </button>
      </header>

      {/* Scrollable Body for Current Deck + Carousel + Vibrant Collection List */}
      <div
        data-scrollable="true"
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-none px-3.5 pb-3 flex flex-col gap-2.5"
      >
        {/* 2) CURRENT DECK PANEL (5 horizontal liquid-glass slots + Let's Clash CTA) */}
        <section
          aria-label="Current Deck"
          className="rpg-liquid-glass shrink-0 rounded-2xl p-2.5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-white tracking-tight">Current Deck</h2>
              <span className="text-[11px] font-extrabold text-[#C4B5FD] tabular-nums">
                {equippedCount}/{MAX_DECK_SLOTS}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenArena}
              className="h-8 px-3.5 rounded-full bg-gradient-to-r from-[#FF7A00] via-[#EC4899] to-[#8B5CF6] border border-white/35 text-[11px] font-black text-white uppercase tracking-wide cursor-pointer active:scale-95"
            >
              Let&apos;s Clash
            </button>
          </div>

          <div
            role="list"
            aria-label="5 Deck Slot Sockets"
            className="grid grid-cols-5 gap-1.5"
          >
            {slots.map((cardId, slotIdx) => {
              const slottedCard = cardId ? deck.find((c) => c.id === cardId) : undefined;
              const slotTheme = slottedCard ? RARITY_THEME[slottedCard.rarity] : null;
              const slotRole = slottedCard ? ROLE_BODY_THEME[getCardRole(slottedCard.special)] : null;
              const isActiveCardInSlot = slottedCard?.id === activeCard.id;
              const isPreferredTarget = preferredSlot === slotIdx && !slottedCard;
              const isPulsing = pulsedSlot?.idx === slotIdx;

              return (
                <button
                  key={slotIdx}
                  type="button"
                  role="listitem"
                  aria-label={
                    slottedCard
                      ? `Slot ${slotIdx + 1}: ${slottedCard.name}`
                      : `Slot ${slotIdx + 1}: Empty`
                  }
                  onClick={() => {
                    if (slottedCard) {
                      const cardIdx = deck.findIndex((c) => c.id === slottedCard.id);
                      if (cardIdx >= 0) scrollToCardIndex(cardIdx);
                    } else {
                      setPreferredSlot(slotIdx);
                      onNotice(`Targeted empty Slot ${slotIdx + 1}`);
                    }
                  }}
                  className="relative h-[58px] rounded-xl flex flex-col items-center justify-center p-1 cursor-pointer transition-transform active:scale-95 overflow-hidden"
                  style={{
                    background: slottedCard
                      ? slottedCard.rarity === 'SHADOW'
                        ? 'linear-gradient(155deg, #27272A 0%, #09090B 100%)'
                        : slotRole?.gradient
                      : 'rgba(9, 5, 22, 0.72)',
                    border: isActiveCardInSlot
                      ? '2px solid #FFFFFF'
                      : isPreferredTarget
                        ? '1.5px solid #67E8F9'
                        : slottedCard
                          ? `1px solid ${slotTheme?.accentHex ?? '#A78BFA'}`
                          : '1px solid rgba(255, 255, 255, 0.14)',
                  }}
                >
                  {isPulsing && (
                    <span
                      key={pulsedSlot?.tick}
                      aria-hidden="true"
                      className="animate-slot-flash pointer-events-none absolute inset-0 rounded-xl border-2 border-[#FFFFFF] bg-[#67E8F9]/35"
                    />
                  )}

                  {slottedCard ? (
                    <>
                      <span className="text-[11px] font-black text-white tabular-nums leading-none">
                        {slottedCard.atk}
                      </span>
                      <span className="mt-1 text-[7.5px] font-extrabold text-white/90 truncate max-w-full leading-none">
                        {slottedCard.name.split(' ')[0]}
                      </span>
                      <span className="mt-0.5 text-[6.5px] font-bold uppercase text-white/75 leading-none">
                        {slottedCard.rarity === 'SHADOW' ? 'SHD' : `S${slotIdx + 1}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-base font-black text-white/40 leading-none">+</span>
                      <span className="mt-0.5 text-[7px] font-bold text-white/45 uppercase leading-none">
                        S{slotIdx + 1}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3) FLOATING HORIZONTAL SWIPEABLE CARD CAROUSEL + PEDESTAL */}
        <div className="relative shrink-0 h-[314px] flex flex-col items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-4 h-[48px]"
          >
            <svg viewBox="0 0 320 56" preserveAspectRatio="none" fill="none" className="w-full h-full">
              <ellipse cx="160" cy="34" rx="116" ry="16" fill="#060211" fillOpacity="0.92" />
              <ellipse cx="160" cy="34" rx="74" ry="8" fill={activeTheme.accentHex} fillOpacity="0.28" />
            </svg>
          </div>

          <div
            ref={trackRef}
            data-scrollable="true"
            onScroll={handleTrackScroll}
            aria-label="Card Arsenal Carousel"
            className="relative z-10 w-full h-full flex items-center overflow-x-auto overflow-y-hidden snap-x snap-mandatory scrollbar-none touch-pan-x pt-2 pb-2"
          >
            <div aria-hidden="true" className="shrink-0 w-[calc(50%-98px)]" />

            {deck.map((card, idx) => {
              const offset = idx - safeIndex;
              const isCenter = offset === 0;
              const cardEquipped = slots.includes(card.id);

              const transformStr = isCenter
                ? 'scale(1.04) translate3d(0, -2px, 0) rotate(0deg)'
                : offset < 0
                  ? 'scale(0.84) translate3d(8px, 12px, 0) rotate(-6deg)'
                  : 'scale(0.84) translate3d(-8px, 12px, 0) rotate(6deg)';

              const opacityClass = isCenter ? 'opacity-100 z-20' : Math.abs(offset) === 1 ? 'opacity-72 z-10' : 'opacity-45 z-0';

              return (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardItemRefs.current[idx] = el;
                  }}
                  data-testid={`carousel-card-${card.id}`}
                  data-active={isCenter ? 'true' : 'false'}
                  onClick={() => handleCardTapInteraction(card.id, idx, 'carousel')}
                  onPointerDown={() => startLongPressBurner(card.id)}
                  onPointerUp={cancelLongPressBurner}
                  onPointerLeave={cancelLongPressBurner}
                  onPointerCancel={cancelLongPressBurner}
                  className={`relative shrink-0 w-[196px] mx-1.5 snap-center flex items-center justify-center transition-[transform,opacity] duration-200 ease-out cursor-pointer ${opacityClass}`}
                  style={{ transform: transformStr }}
                >
                  {isCenter && isTearingActive && nextCardAfterTear ? (
                    <TornPaperRip
                      direction="left-to-right"
                      tone="cream"
                      roughness={72}
                      durationMs={820}
                      onComplete={async () => {
                        try {
                          const res = await updateServerDeckSlot({
                            action: 'sacrifice',
                            cardId: card.id,
                          });
                          setTearingCardId(null);
                          setPlayer(res.player);
                          onNotice(
                            `Sacrificed ${res.sacrificedName ?? card.name} · +${res.coresGained ?? 25} Cores`,
                          );
                        } catch (err) {
                          setTearingCardId(null);
                          onNotice(err instanceof Error ? err.message : 'Cannot sacrifice card.');
                        }
                      }}
                      fromSlot={
                        <RpgCard
                          name={card.name}
                          rarity={card.rarity}
                          atk={card.atk}
                          def={card.def}
                          hp={card.hp}
                          special={card.special}
                          penaltyTag={card.penaltyTag}
                          mythicPenalty={card.mythicPenalty}
                          upgradeLevel={card.upgradeLevel}
                          artSourceName={card.artSourceName}
                          foil={player.equippedFoil}
                          size="carousel"
                        />
                      }
                      toSlot={
                        <RpgCard
                          name={nextCardAfterTear.name}
                          rarity={nextCardAfterTear.rarity}
                          atk={nextCardAfterTear.atk}
                          def={nextCardAfterTear.def}
                          hp={nextCardAfterTear.hp}
                          special={nextCardAfterTear.special}
                          penaltyTag={nextCardAfterTear.penaltyTag}
                          mythicPenalty={nextCardAfterTear.mythicPenalty}
                          upgradeLevel={nextCardAfterTear.upgradeLevel}
                          artSourceName={nextCardAfterTear.artSourceName}
                          foil={player.equippedFoil}
                          size="carousel"
                        />
                      }
                    />
                  ) : (
                    <div className={`relative ${pulsedUpgradeCardId === card.id ? 'animate-upgrade-pulse' : ''}`}>
                      <RpgCard
                        name={card.name}
                        rarity={card.rarity}
                        atk={card.atk}
                        def={card.def}
                        hp={card.hp}
                        special={card.special}
                        penaltyTag={card.penaltyTag}
                        mythicPenalty={card.mythicPenalty}
                        upgradeLevel={card.upgradeLevel}
                        artSourceName={card.artSourceName}
                        foil={player.equippedFoil}
                        size="carousel"
                      />
                      {cardEquipped && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 -right-2 z-30 w-4.5 h-4.5 rotate-45 bg-[#120A2A] border border-[#67E8F9] flex items-center justify-center"
                        >
                          <span className="w-1.5 h-1.5 bg-[#67E8F9]" />
                        </span>
                      )}
                      {!isCenter && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[14px] bg-[#0B051A]/38 z-30"
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div aria-hidden="true" className="shrink-0 w-[calc(50%-98px)]" />
          </div>
        </div>

        {/* 4) ACTIVE CARD EQUIP / UNEQUIP + SACRIFICE + HOLO FOILS */}
        <div className="shrink-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <CardRarityGem rarity={activeCard.rarity} className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs font-black text-white truncate">{activeCard.name}</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase shrink-0" style={{ color: activeTheme.metalTop }}>
              {activeCard.rarity} · {activeCard.special}
            </span>
          </div>

          <button
            type="button"
            data-testid="carousel-equip-toggle"
            onClick={() => handleEquipForCard(activeCard.id)}
            className="w-full h-11 rounded-2xl px-4 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
            style={
              isEquipped
                ? {
                    background:
                      'linear-gradient(135deg, rgba(6,182,212,0.38) 0%, rgba(217,119,6,0.34) 55%, rgba(24,13,56,0.95) 100%)',
                    border: '1.5px solid #FDE68A',
                  }
                : isShadowReplaceOrFull
                  ? {
                      background:
                        'linear-gradient(135deg, rgba(124,58,237,0.42) 0%, rgba(185,28,28,0.38) 60%, rgba(18,8,38,0.98) 100%)',
                      border: '1.5px solid #E9D5FF',
                    }
                  : {
                      background:
                        'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
                      border: '1.5px solid #DDD6FE',
                    }
            }
          >
            {isEquipped && <CheckRuneIcon className="w-4.5 h-4.5 text-[#FDE68A]" />}
            <span className="text-xs font-black tracking-[0.16em] uppercase text-white">
              {isEquipped ? 'EQUIPPED' : isShadowReplaceOrFull ? 'REPLACE SLOT' : 'EQUIP CARD'}
            </span>
            <span className="text-[10px] font-bold text-white/80">
              {isEquipped
                ? `· Slot ${equippedSlotIdx + 1}`
                : typeof preferredSlot === 'number'
                  ? `· Target S${preferredSlot + 1}`
                  : ''}
            </span>
          </button>

          <button
            type="button"
            data-testid="burn-upgrade-btn"
            disabled={
              activeCard.rarity === 'SHADOW' ||
              (activeCard.upgradeLevel ?? 0) >= MAX_CARD_UPGRADE_LEVEL ||
              deck.length <= 1
            }
            onClick={() => openBurnerForTarget(activeCard.id)}
            className="w-full h-9 rounded-xl bg-gradient-to-r from-[#240B4B] via-[#4C1D95] to-[#1E083E] border border-[#A78BFA]/70 px-3 flex items-center justify-between text-[10.5px] font-black tracking-[0.14em] text-[#FDE68A] uppercase cursor-pointer disabled:opacity-45 active:scale-[0.98]"
          >
            <span>
              {activeCard.rarity === 'SHADOW'
                ? 'FROZEN -20% (NO UPGRADE)'
                : (activeCard.upgradeLevel ?? 0) >= MAX_CARD_UPGRADE_LEVEL
                  ? 'MAX UPGRADE REACHED'
                  : 'BURN TO UPGRADE'}
            </span>
            <span className="text-[9.5px] font-extrabold text-[#E9D5FF] tabular-nums">
              {activeCard.rarity === 'SHADOW'
                ? 'LOCKED'
                : `RUNES ${activeCard.upgradeLevel ?? 0}/${MAX_CARD_UPGRADE_LEVEL}`}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={deck.length <= 1 || Boolean(tearingCardId)}
              onClick={() => setTearingCardId(activeCard.id)}
              className="rounded-xl rpg-reliquary-tablet h-9 px-2.5 flex items-center justify-center gap-1.5 text-[10px] font-black text-[#FECACA] cursor-pointer disabled:opacity-40 active:scale-[0.98]"
            >
              <CoreCoinIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="truncate">
                {isTearingActive
                  ? 'TEARING...'
                  : `SACRIFICE +${activeCard.rarity === 'SHADOW' ? 35 : 25}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowFoilsDrawer(true)}
              className="rounded-xl rpg-reliquary-tablet h-9 px-2.5 flex items-center justify-center gap-1.5 text-[10px] font-black text-[#FDE68A] cursor-pointer active:scale-[0.98]"
            >
              <span className="w-2 h-2 rotate-45 bg-[#F59E0B] border border-[#FEF3C7]" />
              <span className="truncate">
                FOIL: {(CARD_FOIL_CATALOG.find((f) => f.id === player.equippedFoil)?.label ?? 'Glare').split(' ')[0].toUpperCase()}
              </span>
            </button>
          </div>
        </div>

        {/* 5) VIBRANT CARD COLLECTION LIST (Royal Blue / Fiery Orange / Vivid Purple / Monochrome Shadow) */}
        <section aria-label="Card Collection" className="shrink-0 flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-black tracking-wide text-[#E9D5FF] uppercase">
              Card Collection
            </h3>
            <span className="text-[10px] font-bold text-[#67E8F9]">
              2x Tap Equip · Hold to Burn
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {deck.map((card, idx) => {
              const role = getCardRole(card.special);
              const roleTheme = ROLE_BODY_THEME[role];
              const isShadow = card.rarity === 'SHADOW';
              const inDeck = slots.includes(card.id);
              const hpVal = getCardDisplayHp(card);
              const upgLv = card.upgradeLevel ?? 0;

              return (
                <button
                  key={card.id}
                  type="button"
                  data-testid={`collection-card-${card.id}`}
                  data-equipped={inDeck ? 'true' : 'false'}
                  onClick={() => handleCardTapInteraction(card.id, idx, 'list')}
                  onPointerDown={() => startLongPressBurner(card.id)}
                  onPointerUp={cancelLongPressBurner}
                  onPointerLeave={cancelLongPressBurner}
                  onPointerCancel={cancelLongPressBurner}
                  className={`w-full rounded-2xl p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer active:scale-[0.99] transition-transform ${
                    inDeck ? 'ring-1.5 ring-[#67E8F9]' : ''
                  }`}
                  style={{
                    background: isShadow
                      ? 'linear-gradient(135deg, #27272A 0%, #09090B 100%)'
                      : roleTheme.gradient,
                    borderTop: `1.5px solid ${inDeck ? '#67E8F9' : isShadow ? '#E4E4E7' : roleTheme.borderTop}`,
                    borderBottom: `2px solid ${isShadow ? '#050507' : roleTheme.borderBot}`,
                    boxShadow: '0 4px 0 rgba(5, 2, 16, 0.72)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white truncate">
                        {card.name}
                      </span>
                      {upgLv > 0 && !isShadow && (
                        <span className="rounded-md px-1.5 py-[1px] bg-[#240B4B] border border-[#FDE68A]/70 text-[8px] font-black text-[#FDE68A] tabular-nums">
                          +{upgLv}
                        </span>
                      )}
                      {card.penaltyTag && (
                        <span className="rounded-md px-1.5 py-[1px] bg-[#991B1B] border border-[#FECACA]/70 text-[8px] font-black text-white whitespace-nowrap">
                          {card.penaltyTag}
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] font-bold text-white/85 truncate">
                      {isShadow ? 'SHADOW' : roleTheme.subtitle} · {getCardEffectText(card.special, card.rarity, card.mythicPenalty)}
                    </p>
                  </div>

                  {/* Bold DEF | ATK | HP + Equipped Status */}
                  <div className="shrink-0 flex items-center gap-2.5">
                    <div className="flex items-center gap-2 text-center tabular-nums">
                      <div>
                        <span className="block text-sm font-black text-white leading-none">{card.def}</span>
                        <span className="text-[7px] font-bold text-white/75 uppercase">DEF</span>
                      </div>
                      <div>
                        <span className="block text-sm font-black text-white leading-none">{card.atk}</span>
                        <span className="text-[7px] font-bold text-white/75 uppercase">ATK</span>
                      </div>
                      <div>
                        <span className="block text-sm font-black text-[#FEF3C7] leading-none">{hpVal}</span>
                        <span className="text-[7px] font-bold text-[#FEF3C7]/80 uppercase">HP</span>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[8.5px] font-black uppercase ${
                        inDeck
                          ? 'bg-white text-[#1E1B4B]'
                          : 'bg-black/35 text-white/85 border border-white/25'
                      }`}
                    >
                      {inDeck ? 'EQUIPPED' : '2x EQUIP'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* SWAP SLOT Modal when 5/5 Deck Slots are Full */}
      {swapSlotCardId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Swap Deck Slot"
          data-testid="deck-swap-slot-modal"
          className="absolute inset-0 z-50 bg-[#0A051C] p-4 flex items-center justify-center animate-window-enter"
        >
          <div className="rpg-liquid-glass w-full rounded-2xl p-4 flex flex-col gap-3">
            <div className="text-center">
              <p className="text-xs font-black tracking-[0.18em] text-[#67E8F9] uppercase">
                SWAP SLOT (5/5 FULL)
              </p>
              <p className="mt-1 text-xs font-bold text-white">
                Select a slot to replace with{' '}
                {deck.find((c) => c.id === swapSlotCardId)?.name ?? 'Card'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {slots.map((id, idx) => {
                const slotted = id ? deck.find((c) => c.id === id) : undefined;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`deck-swap-slot-${idx}`}
                    onClick={() => handleEquipForCard(swapSlotCardId, idx)}
                    className="rpg-liquid-glass rounded-xl h-10 px-3 flex items-center justify-between text-xs font-black text-white cursor-pointer active:scale-[0.98]"
                  >
                    <span>
                      Slot {idx + 1}: {slotted?.name ?? 'Empty'}
                    </span>
                    <span className="text-[10px] text-[#FDE68A] uppercase">SWAP</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSwapSlotCardId(null)}
              className="h-10 rounded-full bg-white/12 border border-white/25 text-xs font-black tracking-wider text-white uppercase cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Holo Foil Selector Drawer */}
      {showFoilsDrawer && (
        <div
          role="region"
          aria-label="Card Holo Foils"
          className="absolute inset-0 z-50 bg-[#0A051C] p-4 flex flex-col justify-between gap-2.5 animate-window-enter"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rotate-45 bg-[#F59E0B]" />
              <span className="text-xs font-black tracking-[0.16em] text-[#FDE68A] uppercase">
                Card Holo Foils
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-black text-white">
              <CoreCoinIcon className="w-4.5 h-4.5" />
              <span>{player.cores}</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2">
            {CARD_FOIL_CATALOG.map((foilOpt) => {
              const isUnlocked = (player.unlockedFoils ?? ['none']).includes(foilOpt.id);
              const isFoilEquipped = (player.equippedFoil ?? 'none') === foilOpt.id;
              return (
                <button
                  key={foilOpt.id}
                  type="button"
                  aria-pressed={isFoilEquipped}
                  onClick={async () => {
                    try {
                      const outcome = await unlockOrEquipServerFoil(foilOpt.id as CardFoilId);
                      setPlayer(outcome.player);
                      onNotice(
                        outcome.unlockedNow
                          ? `Unlocked & Equipped ${foilOpt.label}! (-${foilOpt.cost} Cores)`
                          : `Equipped ${foilOpt.label}`,
                      );
                    } catch (err) {
                      onNotice(err instanceof Error ? err.message : 'Unable to equip foil.');
                    }
                  }}
                  className="rpg-liquid-glass rounded-xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer active:scale-[0.99]"
                  style={
                    isFoilEquipped
                      ? {
                          border: '1.5px solid #FEF3C7',
                          background: 'linear-gradient(135deg, rgba(139,92,246,0.35), rgba(14,8,34,0.96))',
                        }
                      : undefined
                  }
                >
                  <div className="text-left">
                    <p className="text-xs font-black text-white">{foilOpt.label}</p>
                    <p className="text-[10px] font-semibold text-[#94A3B8]">
                      {isFoilEquipped
                        ? 'Currently Active'
                        : isUnlocked
                          ? 'Unlocked · Tap to Equip'
                          : 'UNLOCK IN STORE'}
                    </p>
                  </div>
                  {isFoilEquipped ? (
                    <CheckRuneIcon className="w-4.5 h-4.5 text-[#67E8F9]" />
                  ) : isUnlocked ? (
                    <span className="text-[10px] font-black text-[#67E8F9]">EQUIP</span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-black text-[#FDE68A]">
                      <LockedRunePadlockIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <CoreCoinIcon className="w-3.5 h-3.5" />
                      {foilOpt.cost}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowFoilsDrawer(false)}
            className="h-11 rounded-full bg-white/12 border border-white/25 text-xs font-black tracking-[0.18em] text-white uppercase cursor-pointer"
          >
            Return to Arsenal
          </button>
        </div>
      )}

      {/* CARVED DARK-VIOLET CARD BURNER TRAY */}
      {burnerTargetCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Card Burning Upgrade Tray"
          data-testid="burner-tray"
          className="absolute inset-0 z-50 bg-[#070212] p-3 flex flex-col justify-between gap-2.5 animate-window-enter"
        >
          <div className="shrink-0 flex items-center justify-between border-b border-[#7C3AED]/45 pb-2">
            <div>
              <p className="text-[11px] font-black tracking-[0.16em] text-[#FDE68A] uppercase">
                CARD BURNER TRAY
              </p>
              <p className="text-[9.5px] font-bold text-[#C4B5FD]">
                Sacrifice an extra card permanently (+{burnerTargetCard.upgradeLevel ?? 0}/{MAX_CARD_UPGRADE_LEVEL} Runes · Cap +25%)
              </p>
            </div>
            <button
              type="button"
              data-testid="close-burner-tray-btn"
              aria-label="Close Burner Tray"
              disabled={Boolean(burningFodderId)}
              onClick={() => {
                setBurnerTargetId(null);
                setBurnerFodderId(null);
              }}
              className="w-8 h-8 rounded-lg bg-[#1A0D38] border border-white/15 flex items-center justify-center text-[#E2E8F0] cursor-pointer"
            >
              <CloseRuneIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Target Card + Stat Upgrade Preview */}
          <div
            className="shrink-0 rounded-2xl p-2.5 flex items-center gap-3 border border-[#7C3AED]/70"
            style={{
              background: 'linear-gradient(155deg, #1E0B3B 0%, #0D041E 100%)',
              boxShadow: 'inset 0 2px 10px rgba(139, 92, 246, 0.25)',
            }}
          >
            <div className={`shrink-0 ${pulsedUpgradeCardId === burnerTargetCard.id ? 'animate-upgrade-pulse' : ''}`}>
              <RpgCard
                name={burnerTargetCard.name}
                rarity={burnerTargetCard.rarity}
                atk={burnerTargetCard.atk}
                def={burnerTargetCard.def}
                hp={burnerTargetCard.hp}
                special={burnerTargetCard.special}
                penaltyTag={burnerTargetCard.penaltyTag}
                mythicPenalty={burnerTargetCard.mythicPenalty}
                upgradeLevel={burnerTargetCard.upgradeLevel}
                artSourceName={burnerTargetCard.artSourceName}
                foil={player.equippedFoil}
                size="clash"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-black text-white truncate">{burnerTargetCard.name}</span>
                <span className="text-[9px] font-black text-[#FDE68A] tabular-nums shrink-0">
                  LV {burnerTargetCard.upgradeLevel ?? 0}/5
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                <div className="rounded-lg bg-[#090315] border border-white/10 py-1 px-1">
                  <span className="block text-[7.5px] font-bold text-[#94A3B8] uppercase">ATK</span>
                  <span className="text-xs font-black text-[#FCA5A5]">
                    {burnerTargetCard.atk}
                    {burnerPreview?.allowed && burnerPreview.gainAtk > 0 && (
                      <span data-testid="preview-gain-atk" className="text-[#34D399]"> +{burnerPreview.gainAtk}</span>
                    )}
                  </span>
                </div>
                <div className="rounded-lg bg-[#090315] border border-white/10 py-1 px-1">
                  <span className="block text-[7.5px] font-bold text-[#94A3B8] uppercase">DEF</span>
                  <span className="text-xs font-black text-[#93C5FD]">
                    {burnerTargetCard.def}
                    {burnerPreview?.allowed && burnerPreview.gainDef > 0 && (
                      <span data-testid="preview-gain-def" className="text-[#34D399]"> +{burnerPreview.gainDef}</span>
                    )}
                  </span>
                </div>
                <div className="rounded-lg bg-[#090315] border border-white/10 py-1 px-1">
                  <span className="block text-[7.5px] font-bold text-[#94A3B8] uppercase">HP</span>
                  <span className="text-xs font-black text-[#FEF3C7]">
                    {getCardDisplayHp(burnerTargetCard)}
                    {burnerPreview?.allowed && burnerPreview.gainHp > 0 && (
                      <span data-testid="preview-gain-hp" className="text-[#34D399]"> +{burnerPreview.gainHp}</span>
                    )}
                  </span>
                </div>
              </div>

              <p className="text-[9.5px] font-bold text-[#CBD5E1] leading-tight">
                {burnerPreview?.allowed
                  ? `Ready: +${burnerPreview.gainAtk} ATK / +${burnerPreview.gainDef} DEF / +${burnerPreview.gainHp} HP (Rune ${burnerPreview.nextLevel}/5)`
                  : burnerPreview?.reason
                    ? burnerPreview.reason
                    : burnerTargetCard.rarity === 'LEGENDARY'
                      ? 'Select Legendary or Mythic card below to burn.'
                      : 'Select any extra card below to preview upgrade.'}
              </p>
            </div>
          </div>

          {/* Selectable Fodder Cards Grid */}
          <div
            data-scrollable="true"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-none grid grid-cols-2 gap-2 content-start"
          >
            {deck
              .filter((c) => c.id !== burnerTargetCard.id)
              .map((fodder) => {
                const check = canBurnCardToUpgrade(burnerTargetCard, fodder, deck.length);
                const isSelected = burnerFodderId === fodder.id;
                const isBurningThis = burningFodderId === fodder.id;
                const theme = RARITY_THEME[fodder.rarity];
                const gainPct = Math.round((BURN_RARITY_GAIN_PCT[fodder.rarity] ?? 0.01) * 1000) / 10;

                return (
                  <button
                    key={fodder.id}
                    type="button"
                    data-testid={`burner-fodder-${fodder.id}`}
                    disabled={!check.allowed || Boolean(burningFodderId)}
                    onClick={() => setBurnerFodderId(fodder.id)}
                    className={`relative rounded-xl p-2.5 text-left flex flex-col gap-1 transition-transform cursor-pointer disabled:opacity-40 ${
                      isSelected ? 'scale-[0.98]' : ''
                    } ${isBurningThis ? 'animate-ash-shatter' : ''}`}
                    style={{
                      background:
                        fodder.rarity === 'SHADOW'
                          ? 'linear-gradient(145deg, #27272A 0%, #09090B 100%)'
                          : 'linear-gradient(145deg, #1B0D34 0%, #0B0518 100%)',
                      border: isSelected
                        ? '2px solid #FDE68A'
                        : `1.5px solid ${theme.accentHex}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-black text-white truncate">{fodder.name}</span>
                      <CardRarityGem rarity={fodder.rarity} className="w-3.5 h-3.5 shrink-0" />
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-extrabold tabular-nums">
                      <span style={{ color: theme.metalTop }}>{fodder.rarity}</span>
                      <span className="text-[#FDE68A]">+{gainPct}% STAT</span>
                    </div>
                    <span className="text-[8.5px] font-bold text-[#94A3B8] tabular-nums">
                      ATK {fodder.atk} · DEF {fodder.def} · HP {getCardDisplayHp(fodder)}
                    </span>

                    {isBurningThis && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <BurnAshShatterSvg className="w-16 h-20" />
                      </div>
                    )}
                  </button>
                );
              })}
          </div>

          <button
            type="button"
            data-testid="confirm-burn-btn"
            disabled={!burnerPreview?.allowed || Boolean(burningFodderId)}
            onClick={handleConfirmBurn}
            className="shrink-0 h-11 rounded-2xl bg-gradient-to-r from-[#B45309] via-[#EF4444] to-[#7C3AED] border border-[#FEF3C7]/80 text-xs font-black tracking-[0.16em] text-white uppercase cursor-pointer disabled:opacity-40 active:scale-[0.98]"
          >
            {burningFodderId
              ? 'BURNING INTO ASHES...'
              : burnerFodderCard
                ? `CONFIRM BURN · ${burnerFodderCard.name}`
                : 'SELECT FODDER CARD'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* MAIN FLOATING WINDOW HOST                                          */
/* ------------------------------------------------------------------ */

export const ActiveSystemWindowHost: React.FC<{
  activeWindow: Exclude<ActiveWindow, null>;
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  onOpenWindow: (win: ActiveWindow) => void;
  onClose: () => void;
  onNotice: (msg: string) => void;
}> = ({ activeWindow, player, setPlayer, onOpenWindow, onClose, onNotice }) => {
  const [draftStance, setDraftStance] = useState<ArenaStance>(player.selectedStance);
  const [draftMode, setDraftMode] = useState<ArenaMode>(
    activeWindow.type === 'arena' && activeWindow.mode ? activeWindow.mode : '1v1',
  );
  const [ladderTab, setLadderTab] = useState<'LADDER' | 'PANTHEON'>('LADDER');
  const [serverBoard, setServerBoard] = useState<{
    entries: LeaderboardEntry[];
    seasonNewGodsAscended: number;
  } | null>(null);

  useEffect(() => {
    if (activeWindow.type !== 'ladder') return;
    let cancelled = false;
    void fetchServerSRankLeaderboard()
      .then((res) => {
        if (!cancelled) {
          setServerBoard({
            entries: res.entries,
            seasonNewGodsAscended: res.seasonNewGodsAscended,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeWindow.type, player.rp, player.wins, player.losses, player.rank]);
  const [serverBoard, setServerBoard] = useState<{
    entries: LeaderboardEntry[];
    seasonNewGodsAscended: number;
  } | null>(null);

  useEffect(() => {
    if (activeWindow.type !== 'ladder') return;
    let cancelled = false;
    void fetchServerSRankLeaderboard()
      .then((res) => {
        if (!cancelled) {
          setServerBoard({
            entries: res.entries,
            seasonNewGodsAscended: res.seasonNewGodsAscended,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeWindow.type, player.rp, player.wins, player.losses, player.rank]);

  if (activeWindow.type === 'coliseum') {
    return (
      <ArenaColiseum
        player={player}
        setPlayer={setPlayer}
        mode={activeWindow.mode ?? '1v1'}
        fromScenario={activeWindow.fromScenario}
        onClose={onClose}
        onNotice={onNotice}
      />
    );
  }

  if (activeWindow.type === 'trial') {
    return (
      <ArenaColiseum
        player={player}
        setPlayer={setPlayer}
        mode="1v1"
        isFinalTrial
        onClose={onClose}
        onNotice={onNotice}
      />
    );
  }

  if (activeWindow.type === 'deck') {
    return (
      <DeckScreenView
        player={player}
        setPlayer={setPlayer}
        onOpenArena={() => onOpenWindow({ type: 'arena' })}
        onClose={onClose}
        onNotice={onNotice}
      />
    );
  }

  if (activeWindow.type === 'scenario') {
    return (
      <SystemWindow
        title="SCENARIO STATUS"
        theme="scenario"
        onClose={onClose}
        backgroundSigil={<CrimsonGateSigil className="w-64 h-64" />}
      >
        <div className="py-1 flex flex-col items-center text-center gap-2">
          <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] text-[#CBD5E1]">
            <span className="text-[#67E8F9] font-black">GATE-03</span>
            <span aria-hidden="true">•</span>
            <span className="tabular-nums">
              DAY {player.scenarioDay} / {player.scenarioTotalDays}
            </span>
          </div>

          <h2 className="rpg-engraved-title text-[24px] leading-none font-black tracking-[0.08em] text-[#F8FAFC] uppercase">
            {player.scenarioTitle}
          </h2>
          <div className="rpg-energy-divider w-44" aria-hidden="true" />

          <div className="rounded-xl rpg-reliquary-tablet mt-1 px-4 py-2">
            <p className="text-xs font-extrabold tracking-wide text-[#E9D5FF]">
              HIDDEN RULE: {player.hiddenRuleRevealed ? player.hiddenRuleText : '???'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5" aria-label="Scenario days progress">
          {Array.from({ length: player.scenarioTotalDays }, (_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-full border ${
                idx < player.scenarioDay
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] border-[#DDD6FE]/80'
                  : 'bg-[#090B14] border-slate-800'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            disabled={player.hiddenRuleRevealed || player.insight <= 0}
            onClick={async () => {
              try {
                const res = await runServerScenarioAction('reveal');
                setPlayer(res.player);
                onNotice('Hidden Rule deciphered (-1 Insight)');
              } catch (err) {
                onNotice(err instanceof Error ? err.message : 'Unable to reveal rule.');
              }
            }}
            className="rounded-xl rpg-reliquary-tablet h-11 px-3 flex items-center justify-center gap-2 text-xs font-black text-[#67E8F9] disabled:opacity-40 cursor-pointer"
          >
            <InsightGemIcon filled className="w-4 h-4" />
            <span>
              {player.hiddenRuleRevealed
                ? 'Rule Revealed'
                : 'Spend 1 Insight ◆ to Reveal Rule'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenWindow({ type: 'arena', fromScenario: true });
            }}
            className="rounded-2xl relative overflow-hidden w-full h-12 bg-gradient-to-r from-[#5B21B6] via-[#8B5CF6] to-[#4338CA] border border-white/25 text-sm font-black tracking-[0.18em] text-[#F8FAFC] uppercase cursor-pointer active:scale-[0.98] transition-transform"
          >
            Commence Duel
          </button>
        </div>
      </SystemWindow>
    );
  }

  if (activeWindow.type === 'arena') {
    const is2v2 = draftMode === '2v2';
    const winPreview = calculateRpChange({
      won: true,
      playerRank: player.rank,
      opponentRank: 'B',
      winStreak: player.streak,
      is2v2,
    });
    const lossPreview = calculateRpChange({
      won: false,
      playerRank: player.rank,
      opponentRank: 'B',
      winStreak: 0,
      is2v2,
    });

    return (
      <SystemWindow title="ARENA MATCHUP" theme="danger" onClose={onClose}>
        {/* Battle Mode Selector: 1v1 Arena vs 2v2 Twin Vessel Command */}
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Battle Mode">
          <button
            type="button"
            data-testid="mode-1v1-btn"
            aria-pressed={draftMode === '1v1'}
            onClick={() => setDraftMode('1v1')}
            className={`rounded-xl rpg-reliquary-tablet py-2 px-2.5 flex flex-col items-center text-center cursor-pointer transition-colors ${
              draftMode === '1v1'
                ? 'border-[#F59E0B] bg-[#2D1014] text-[#FEF3C7]'
                : 'text-[#94A3B8]'
            }`}
          >
            <span className="text-[11px] font-black tracking-wider uppercase">1v1 ARENA</span>
            <span className="text-[8.5px] font-bold opacity-85">Solo · 12 Core HP · 3 Hand</span>
          </button>
          <button
            type="button"
            data-testid="mode-2v2-btn"
            aria-pressed={draftMode === '2v2'}
            onClick={() => setDraftMode('2v2')}
            className={`rounded-xl rpg-reliquary-tablet py-2 px-2.5 flex flex-col items-center text-center cursor-pointer transition-colors ${
              draftMode === '2v2'
                ? 'border-[#06B6D4] bg-[#0B1D3B] text-[#67E8F9]'
                : 'text-[#94A3B8]'
            }`}
          >
            <span className="text-[11px] font-black tracking-wider uppercase">2v2 TWIN VESSEL</span>
            <span className="text-[8.5px] font-bold opacity-85">Duo +@Kael · +{winPreview.rpDelta} RP</span>
          </button>
        </div>

        <div
          className="rounded-2xl rpg-reliquary-tablet relative py-2.5 px-4 flex flex-col items-center text-center overflow-hidden"
          style={{
            background: is2v2
              ? 'radial-gradient(circle at 50% 42%, rgba(6, 182, 212, 0.24), rgba(139, 92, 246, 0.16) 55%, rgba(10, 6, 24, 0.96) 95%)'
              : 'radial-gradient(circle at 50% 42%, rgba(239, 68, 68, 0.24), rgba(139, 92, 246, 0.14) 55%, rgba(10, 6, 24, 0.96) 95%)',
          }}
        >
          <span className="text-[10px] font-black tracking-[0.16em] text-[#FCA5A5] uppercase">
            {is2v2
              ? '2v2 Duo · Shared 12 HP · 6-Card Pool / Player'
              : `Ranked Coliseum · Win +${winPreview.rpDelta} RP · Loss ${lossPreview.rpDelta} RP`}
          </span>
          <VexBossCrestSvg className="w-20 h-20 my-1" />
          <h2 className="rpg-engraved-title text-[22px] leading-none font-black tracking-wide text-[#F8FAFC]">
            {is2v2 ? '@Vex & @Riven' : '@Vex'}
          </h2>
          <div className="rpg-energy-divider w-28 my-1.5" aria-hidden="true" />
          <div className="flex items-center gap-2 text-xs font-black">
            <span className="text-[#F59E0B]">{is2v2 ? 'B-RANK DUO' : 'B-RANK ELITE'}</span>
            <span className="text-slate-500">·</span>
            <span className="text-[#67E8F9] tabular-nums">{player.rp.toLocaleString()} RP</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-black tracking-[0.16em] text-[#CBD5E1] text-center uppercase">
            Select Stance
          </span>
          <div className="grid grid-cols-3 gap-2">
            {STANCES.map(({ id, bonus, Icon, activeStyle }) => {
              const selected = draftStance === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDraftStance(id)}
                  className={`rounded-xl rpg-reliquary-tablet relative overflow-hidden py-2 px-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                    selected ? activeStyle : 'text-[#CBD5E1]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-black tracking-wide uppercase">
                    {id}
                  </span>
                  <span className="text-[8px] font-bold text-[#94A3B8]">{bonus}</span>
                </button>
              );
            })}
          </div>
        </div>

        {player.lastDuelResult && (
          <p className="text-[10.5px] font-bold text-center text-[#FDE68A]">
            {player.lastDuelResult}
          </p>
        )}

        <button
          type="button"
          data-testid="lock-stance-btn"
          onClick={async () => {
            try {
              const res = await lockServerStance(draftStance);
              setPlayer(res.player);
            } catch {
              // Proceed cleanly if transient error
            }
            onOpenWindow({
              type: 'coliseum',
              mode: draftMode,
              fromScenario: activeWindow.fromScenario,
            });
          }}
          className={`rounded-2xl relative overflow-hidden w-full h-11 border border-white/25 text-sm font-black tracking-[0.16em] text-[#F8FAFC] uppercase cursor-pointer active:scale-[0.98] transition-transform ${
            is2v2
              ? 'bg-gradient-to-r from-[#0369A1] via-[#7C3AED] to-[#B45309]'
              : 'bg-gradient-to-r from-[#991B1B] via-[#EF4444] to-[#7F1D1D]'
          }`}
        >
          {is2v2 ? 'Enter 2v2 Command' : 'Lock Stance'}
        </button>
      </SystemWindow>
    );
  }

  if (activeWindow.type === 'status') {
    const activeShadow = player.deck.find((c) => c.equipped && c.rarity === 'SHADOW');
    const rankInfo = getRankTierInfo(player.rank);
    const peakInfo = getRankTierInfo(player.peakRank);
    const nextThreshold =
      player.rank === 'ASCENDED' ? null : getNextRankThreshold(player.rank, player.rp);
    const rpScale = nextThreshold ? nextThreshold.progressRatio : 1;
    const rpPct = Math.round(rpScale * 100);
    const rankIdx = getRankOrderIndex(player.rank);

    return (
      <SystemWindow title="STATUS WINDOW" theme="system" onClose={onClose}>
        {/* TOP: Tiered Rank Crest (left) + Identity, RP & W/L Record (right) */}
        <div className="flex items-center gap-3.5 pt-0.5">
          <HeroRankCrestSvg rank={player.rank} className="w-[82px] h-[88px] shrink-0" />
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <h2 className="rpg-engraved-title text-[20px] leading-none font-black tracking-wide text-[#F8FAFC] truncate">
              {player.username}
            </h2>
            <p className="text-[11px] font-black text-[#67E8F9] truncate">
              {rankInfo.title} • {player.rp.toLocaleString()} RP
            </p>
            <p className="text-[9.5px] font-bold text-[#CBD5E1] tabular-nums">
              {player.wins}W / {player.losses}L • Streak x{player.streak} • Peak {peakInfo.shortLabel}
            </p>

            {/* RP Threshold Bar */}
            <div
              className="pt-0.5 flex flex-col gap-1"
              aria-label={`Rank Points ${player.rp} toward ${nextThreshold ? nextThreshold.nextTitle : 'Pantheon'}`}
            >
              <div className="flex items-center justify-between text-[9px] font-extrabold tracking-wider text-[#94A3B8]">
                <span>{nextThreshold ? `TO ${nextThreshold.nextTitle.toUpperCase()}` : 'ETERNAL CROWN'}</span>
                <span className="text-[#E2E8F0] tabular-nums">
                  {nextThreshold ? `${player.rp}/${nextThreshold.nextFloor} RP` : `${player.rp} RP`}
                </span>
              </div>
              <div className="relative h-2.5 w-full rounded-full bg-[#070414] overflow-hidden border border-[#8B5CF6]/45 p-[1px]">
                <div
                  className="rpg-bar-fill h-full w-full rounded-full bg-gradient-to-r from-[#5B21B6] via-[#8B5CF6] to-[#06B6D4]"
                  style={{ transform: `scaleX(${rpScale})` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-[3px] bg-[#FFFFFF]"
                  style={{ left: `calc(${rpPct}% - 2px)` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rpg-energy-divider" aria-hidden="true" />

        {/* MIDDLE: Three Clean Recessed Liquid-Glass Stat Tablets (ATK, DEF, INSIGHT) */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rpg-liquid-glass rounded-xl py-2 px-2 flex flex-col items-center text-center">
            <span className="text-[9.5px] font-black tracking-[0.16em] text-[#94A3B8] uppercase">
              ATK
            </span>
            <span className="rpg-engraved-title mt-0.5 text-[23px] leading-none font-black text-[#FCA5A5] tabular-nums">
              {player.atk}
            </span>
          </div>

          <div className="rpg-liquid-glass rounded-xl py-2 px-2 flex flex-col items-center text-center">
            <span className="text-[9.5px] font-black tracking-[0.16em] text-[#94A3B8] uppercase">
              DEF
            </span>
            <span className="rpg-engraved-title mt-0.5 text-[23px] leading-none font-black text-[#67E8F9] tabular-nums">
              {player.def}
            </span>
          </div>

          <div className="rpg-liquid-glass rounded-xl py-2 px-2 flex flex-col items-center text-center">
            <span className="text-[9.5px] font-black tracking-[0.16em] text-[#94A3B8] uppercase">
              INSIGHT
            </span>
            <span className="rpg-engraved-title mt-0.5 text-[23px] leading-none font-black text-[#DDD6FE] tabular-nums">
              {player.insight}/{player.maxInsight}
            </span>
          </div>
        </div>

        <div className="rpg-energy-divider" aria-hidden="true" />

        {/* LOWER: Active Shadow Vessel + Rank-Gated Unlocks + S-Rank Ladder Shortcut */}
        <div className="flex flex-col gap-1.5">
          <div className="rpg-liquid-glass rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-10 rounded-lg shrink-0 flex items-center justify-center border border-[#D4D4D8]/70"
                style={{
                  background: activeShadow
                    ? 'linear-gradient(155deg, #27272A 0%, #050507 100%)'
                    : '#070414',
                }}
              >
                {activeShadow ? (
                  <SpecialIcon special={activeShadow.special} className="w-4.5 h-4.5" />
                ) : (
                  <span className="w-2 h-2 rotate-45 bg-slate-700" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[8px] font-black tracking-[0.14em] text-[#E4E4E7] uppercase">
                  Active Shadow Vessel
                </p>
                <p className="rpg-engraved-title text-xs font-black text-[#F8FAFC] truncate">
                  {activeShadow ? activeShadow.name : 'Unassigned'}
                </p>
                {activeShadow && (
                  <p className="text-[9.5px] font-bold text-[#94A3B8] tabular-nums">
                    ATK {activeShadow.atk} · DEF {activeShadow.def} · {activeShadow.special}
                  </p>
                )}
              </div>
            </div>

            {activeShadow?.penaltyTag && (
              <span className="rounded-md shrink-0 px-2 py-0.5 bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border border-[#FECACA]/65 text-[8px] font-black text-[#FFF1F2] whitespace-nowrap">
                {activeShadow.penaltyTag}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {[
              {
                label: 'Main Skill Slot 2 — D-Rank (500 RP)',
                title: 'Shadow Domain',
                unlocked: rankIdx >= getRankOrderIndex('D'),
              },
              {
                label: "Elite Aura — B-Rank (2,200 RP)",
                title: "Monarch's Aura",
                unlocked: rankIdx >= getRankOrderIndex('B'),
              },
            ].map((slot) => (
              <div
                key={slot.label}
                className="rpg-liquid-glass rounded-xl px-3 py-1.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-4.5 h-4.5 rounded-md shrink-0 flex items-center justify-center border ${
                      slot.unlocked ? 'bg-[#082F49] border-[#67E8F9]' : 'bg-[#080518] border-slate-700'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rotate-45 ${slot.unlocked ? 'bg-[#67E8F9]' : 'bg-slate-600'}`} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold text-[#E2E8F0] truncate">
                      {slot.label}
                    </p>
                    <p className="text-[8.5px] font-bold tracking-wider text-[#64748B] uppercase">
                      {slot.title} {slot.unlocked ? '· UNLOCKED' : ''}
                    </p>
                  </div>
                </div>
                {slot.unlocked ? (
                  <CheckRuneIcon className="w-4 h-4 shrink-0 text-[#67E8F9]" />
                ) : (
                  <LockedRunePadlockIcon className="w-4 h-4 shrink-0 text-[#64748B]" />
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            data-testid="open-ladder-btn"
            onClick={() => onOpenWindow({ type: 'ladder' })}
            className="w-full h-9 rounded-xl bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#082F49] border border-[#FDE68A]/60 text-[10px] font-black tracking-[0.14em] text-[#FEF3C7] uppercase cursor-pointer active:scale-[0.98]"
          >
            S-RANK LADDER &amp; PANTHEON (S{player.seasonNumber} D{player.seasonDay}/{player.seasonTotalDays})
          </button>

          <div className="pt-0.5 px-1 flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-[0.14em] text-[#94A3B8] uppercase">
              Treasury Balance
            </span>
            <div className="flex items-center gap-1.5">
              <CoreCoinIcon className="w-4.5 h-4.5 shrink-0" />
              <span className="text-sm font-black text-[#F8FAFC] tabular-nums">
                {player.cores}
              </span>
              <span className="text-[10px] font-extrabold tracking-wider text-[#FDE68A]">
                CORES
              </span>
            </div>
          </div>
        </div>
      </SystemWindow>
    );
  }

  if (activeWindow.type === 'ladder') {
    const rankInfo = getRankTierInfo(player.rank);
    const sRankBoard = serverBoard?.entries ?? getS_RankLeaderboard(player);
    const eligible = isPlayerAscensionEligible(player);
    const pantheonList =
      player.rank === 'ASCENDED'
        ? [
            ...INITIAL_PANTHEON_GODS,
            {
              username: player.username,
              divineRank: player.godTier ?? 'Watchers',
              seasonAscended: player.seasonNumber,
              rp: player.rp,
              isPlayer: true,
            },
          ]
        : INITIAL_PANTHEON_GODS;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Seasonal Leaderboard and Pantheon"
        data-testid="ladder-screen"
        className="rpg-contain absolute inset-0 bottom-[58px] z-40 flex flex-col overflow-hidden animate-window-enter select-none bg-[#090418]"
      >
        <header className="shrink-0 px-3.5 pt-2.5 pb-2 border-b border-white/10 flex items-center justify-between gap-2 bg-[#120828]">
          <div className="flex items-center gap-2 min-w-0">
            <TrophySolidIcon className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <h1 className="rpg-engraved-title text-sm font-black tracking-[0.12em] text-[#F8FAFC] uppercase truncate">
                SEASON {player.seasonNumber} • DAY {player.seasonDay}/{player.seasonTotalDays}
              </h1>
              <p className="text-[9.5px] font-bold text-[#67E8F9] truncate">
                {rankInfo.title} • {player.rp.toLocaleString()} RP • {player.wins}W / {player.losses}L
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Seasonal Ladder"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#1A0D38] border border-white/15 flex items-center justify-center text-[#E2E8F0] cursor-pointer active:scale-95"
          >
            <CloseRuneIcon className="w-4 h-4" />
          </button>
        </header>

        {/* Tab Switcher: Global S-Rank Ladder vs Eternal Pantheon */}
        <div className="shrink-0 px-3.5 pt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="tab-srank-ladder"
            onClick={() => setLadderTab('LADDER')}
            className={`h-9 rounded-xl text-[10.5px] font-black tracking-wider uppercase cursor-pointer border ${
              ladderTab === 'LADDER'
                ? 'bg-[#2E1065] border-[#FDE68A] text-[#FEF3C7]'
                : 'bg-[#120A24] border-white/15 text-[#94A3B8]'
            }`}
          >
            S-RANK LADDER
          </button>
          <button
            type="button"
            data-testid="tab-pantheon"
            onClick={() => setLadderTab('PANTHEON')}
            className={`h-9 rounded-xl text-[10.5px] font-black tracking-wider uppercase cursor-pointer border ${
              ladderTab === 'PANTHEON'
                ? 'bg-[#082F49] border-[#67E8F9] text-[#E0F2FE]'
                : 'bg-[#120A24] border-white/15 text-[#94A3B8]'
            }`}
          >
            PANTHEON GODS
          </button>
        </div>

        {/* Ascension Eligible Banner & Decision Modal */}
        {eligible && (
          <div
            data-testid="ascension-eligible-modal"
            className="shrink-0 mx-3.5 mt-2 rounded-2xl p-3 bg-gradient-to-br from-[#3B0764] via-[#1E0A3D] to-[#451A03] border border-[#FDE68A] flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] font-black tracking-[0.18em] text-[#FDE68A] uppercase">
                ASCENSION ELIGIBLE
              </span>
              <span className="text-[9px] font-bold text-[#67E8F9]">SEASON FINALE</span>
            </div>
            <p className="text-[11.5px] font-extrabold text-[#F8FAFC] leading-snug">
              You have reached the threshold of the Pantheon. Ascension is now in your hands.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="accept-ascension-btn"
                onClick={async () => {
                  try {
                    const res = await runServerAscensionAction('accept');
                    setPlayer(res.player);
                    onOpenWindow({ type: 'trial' });
                  } catch (err) {
                    onNotice(err instanceof Error ? err.message : 'Unable to begin trial.');
                  }
                }}
                className="h-9 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FEF3C7] text-[#1A0D02] text-[10px] font-black uppercase tracking-wider cursor-pointer active:scale-95"
              >
                ACCEPT ASCENSION
              </button>
              <button
                type="button"
                data-testid="decline-ascension-btn"
                onClick={async () => {
                  try {
                    const res = await runServerAscensionAction('decline');
                    setPlayer(res.player);
                    onNotice('Remained S-Rank Monarch.');
                  } catch (err) {
                    onNotice(err instanceof Error ? err.message : 'Unable to update status.');
                  }
                }}
                className="h-9 rounded-xl bg-[#160B2E] border border-white/25 text-[#CBD5E1] text-[10px] font-black uppercase tracking-wider cursor-pointer active:scale-95"
              >
                DECLINE
              </button>
            </div>
          </div>
        )}

        <div
          data-scrollable="true"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-none px-3.5 py-2.5 flex flex-col gap-2"
        >
          {ladderTab === 'LADDER' ? (
            <>
              <div className="rounded-xl px-3 py-2 bg-[#120A2A] border border-[#8B5CF6]/40 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-[#CBD5E1]">
                  {player.rp >= 5000
                    ? 'Top 50 S-Rank Monarch Eligible at Season End.'
                    : `Reach 5,000 RP (S-Rank) for Global Ladder (${Math.max(0, 5000 - player.rp)} RP needed).`}
                </span>
                <span className="shrink-0 text-[9.5px] font-black text-[#FDE68A] tabular-nums">
                  Gods: {player.seasonNewGodsAscended ?? 0}/{SEASON_NEW_GODS_CAP}
                </span>
              </div>

              {sRankBoard.map((entry, idx) => (
                <div
                  key={`${entry.username}-${idx}`}
                  data-testid={entry.isPlayer ? 'ladder-player-row' : undefined}
                  className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 border ${
                    entry.isPlayer
                      ? 'bg-[#0B2239] border-[#67E8F9]'
                      : 'bg-[#120A24] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 text-xs font-black text-[#FDE68A] tabular-nums">
                      #{idx + 1}
                    </span>
                    <RankCrestShield rank={entry.rank} className="w-6 h-7 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-black text-[#F8FAFC] truncate">
                        {entry.username} {entry.isPlayer ? '(YOU)' : ''}
                      </p>
                      <p className="text-[9.5px] font-bold text-[#94A3B8] tabular-nums">
                        {entry.wins}W / {entry.losses}L • Streak x{entry.streak}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#67E8F9] tabular-nums shrink-0">
                    {entry.rp.toLocaleString()} RP
                  </span>
                </div>
              ))}

              {player.seasonDay >= player.seasonTotalDays && (
                <button
                  type="button"
                  data-testid="new-season-btn"
                  onClick={async () => {
                    try {
                      const res = await runServerAscensionAction('new-season');
                      setPlayer(res.player);
                      onNotice('New Season initiated!');
                    } catch (err) {
                      onNotice(err instanceof Error ? err.message : 'Unable to start season.');
                    }
                  }}
                  className="mt-1 h-10 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#0891B2] border border-[#67E8F9]/60 text-[11px] font-black tracking-wider text-white uppercase cursor-pointer"
                >
                  START SEASON {player.seasonNumber + 1} (SOFT RESET)
                </button>
              )}
            </>
          ) : (
            <>
              <div className="rounded-xl px-3 py-2 bg-[#120A2A] border border-[#F59E0B]/40">
                <p className="text-[10px] font-bold text-[#FDE68A]">
                  Ascended Gods persist across all future seasons. Divine Hierarchy:
                </p>
                <p className="mt-0.5 text-[9px] font-semibold text-[#CBD5E1]">
                  {PANTHEON_DIVINE_RANKS.join(' › ')}
                </p>
              </div>

              {pantheonList.map((god, idx) => (
                <div
                  key={`${god.username}-${idx}`}
                  data-testid={god.isPlayer ? 'pantheon-player-row' : undefined}
                  className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 border ${
                    god.isPlayer
                      ? 'bg-[#2A1052] border-[#FDE68A]'
                      : 'bg-[#110822] border-[#8B5CF6]/30'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <RankCrestShield rank="ASCENDED" className="w-6 h-7 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-black text-[#F8FAFC] truncate">
                        {god.username} {god.isPlayer ? '(YOU)' : ''}
                      </p>
                      <p className="text-[9.5px] font-bold text-[#E9D5FF]">
                        {god.divineRank} · {god.seasonAscended === 0 ? 'Founding Era' : `Season ${god.seasonAscended}`}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-[#FDE68A] tabular-nums shrink-0">
                    {god.rp.toLocaleString()} RP
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    );
  }

  if (activeWindow.type === 'packs') {
    return (
      <PackOpenerView
        player={player}
        setPlayer={setPlayer}
        onOpenDeck={() => onOpenWindow({ type: 'deck' })}
        onClose={onClose}
        onNotice={onNotice}
      />
    );
  }

  if (activeWindow.type === 'skills') {
    return (
      <PassiveSkillsView
        player={player}
        setPlayer={setPlayer}
        onClose={onClose}
        onNotice={onNotice}
      />
    );
  }

  if (activeWindow.type === 'quests') {
    return (
      <SystemWindow title="SYSTEM QUESTS" theme="system" onClose={onClose}>
        <div className="py-2 flex flex-col items-center text-center gap-2.5">
          <QuestsBurningScrollEmblem className="w-20 h-20" />
          <h2 className="rpg-engraved-title text-lg font-black tracking-wide text-[#F8FAFC] uppercase">
            Daily Trial: Crimson Gate
          </h2>
          <div className="rpg-energy-divider w-36" aria-hidden="true" />
          <p className="text-xs font-semibold text-[#CBD5E1]">
            Clear Day {player.scenarioDay}/{player.scenarioTotalDays} inside {player.scenarioTitle}.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-2xl h-11 bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] text-xs font-black tracking-[0.18em] text-[#F8FAFC] uppercase cursor-pointer"
        >
          Acknowledge
        </button>
      </SystemWindow>
    );
  }

  if (activeWindow.type === 'alert') {
    return (
      <SystemWindow title="SYSTEM NOTIFICATION" theme="ascended" onClose={onClose}>
        <p className="text-xs font-bold text-[#FDE68A]">
          WATCHER ALERT · {player.watchers} Ascended constellations are observing your {player.rank}-Rank progression.
        </p>
        <div className="rpg-energy-divider" aria-hidden="true" />
        <p className="text-xs text-[#CBD5E1]">
          DAILY QUEST · Complete 1 Ranked Arena Matchup or Gate trial before midnight.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-2xl h-11 bg-gradient-to-r from-[#D97706] to-[#F59E0B] text-[#05060C] text-xs font-black tracking-widest uppercase cursor-pointer"
        >
          Dismiss Alert
        </button>
      </SystemWindow>
    );
  }

  return (
    <SystemWindow title="SYSTEM DISPLAY" theme="system" onClose={onClose}>
      <div className="flex items-center justify-between py-1">
        <span className="text-sm font-semibold text-[#F8FAFC]">CRT Scanline Overlay</span>
        <button
          type="button"
          onClick={async () => {
            const nextVal = !player.scanlinesEnabled;
            setPlayer((prev) => ({ ...prev, scanlinesEnabled: nextVal }));
            try {
              const res = await updateServerSettings({ scanlinesEnabled: nextVal });
              setPlayer(res.player);
            } catch {
              // Ignore transient network failure
            }
          }}
          className="rounded-xl rpg-reliquary-tablet px-3 py-1.5 text-xs font-black text-[#67E8F9] cursor-pointer"
        >
          {player.scanlinesEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="flex items-center justify-between py-1">
        <span className="text-sm font-semibold text-[#F8FAFC]">Ambient Ember Sparks</span>
        <button
          type="button"
          onClick={async () => {
            const nextVal = !player.particlesEnabled;
            setPlayer((prev) => ({ ...prev, particlesEnabled: nextVal }));
            try {
              const res = await updateServerSettings({ particlesEnabled: nextVal });
              setPlayer(res.player);
            } catch {
              // Ignore transient network failure
            }
          }}
          className="rounded-xl rpg-reliquary-tablet px-3 py-1.5 text-xs font-black text-[#67E8F9] cursor-pointer"
        >
          {player.particlesEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </SystemWindow>
  );
};

/* ------------------------------------------------------------------ */
/* RANK-UP / DEMOTION CREST EVOLUTION OVERLAY                         */
/* ------------------------------------------------------------------ */

export const RankUpEvolutionOverlay: React.FC<{
  transition: RankTransitionNotice;
  rp: number;
  onDismiss: () => void;
}> = ({ transition, rp, onDismiss }) => {
  const isPromo = transition.type === 'PROMOTION';
  const fromTier = getRankTierInfo(transition.from);
  const toTier = getRankTierInfo(transition.to);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPromo ? 'Rank Promotion' : 'Rank Demotion'}
      data-testid="rank-transition-overlay"
      className="absolute inset-0 z-50 bg-[#060312]/96 flex flex-col items-center justify-center p-5 text-center gap-4 animate-window-enter"
    >
      <span
        className={`text-[10.5px] font-black tracking-[0.22em] uppercase ${
          isPromo ? 'text-[#FDE68A]' : 'text-[#FCA5A5]'
        }`}
      >
        {isPromo ? 'RANK PROMOTION · CREST EVOLUTION' : 'RANK DEMOTION'}
      </span>

      <div className="relative w-32 h-32 flex items-center justify-center">
        {isPromo && (
          <>
            <div
              aria-hidden="true"
              className="animate-rank-shard pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <CardShatterShardsSvg className="w-32 h-32" />
            </div>
            <div
              aria-hidden="true"
              className="animate-rank-shatter pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <HeroRankCrestSvg rank={transition.from} className="w-24 h-28" />
            </div>
          </>
        )}

        <div className={isPromo ? 'animate-rank-rise relative z-10' : 'relative z-10'}>
          <HeroRankCrestSvg rank={transition.to} className="w-28 h-32" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-1">
        <p className="text-[11px] font-bold text-[#94A3B8] uppercase">
          {fromTier.title} → {toTier.title}
        </p>
        <h2 className="rpg-engraved-title text-2xl font-black tracking-wide text-[#F8FAFC] uppercase">
          {toTier.title}
        </h2>
        <span className="text-xs font-black text-[#67E8F9] tabular-nums">
          {rp.toLocaleString()} RP
        </span>
        <p className="mt-1 rounded-xl px-3 py-1.5 bg-[#120A2A] border border-[#8B5CF6]/45 text-[11px] font-bold text-[#E9D5FF] max-w-[290px]">
          {toTier.unlockPerk}
        </p>
      </div>

      <button
        type="button"
        data-testid="dismiss-rank-transition-btn"
        onClick={onDismiss}
        className={`w-full max-w-[260px] h-11 rounded-2xl text-xs font-black tracking-[0.18em] uppercase cursor-pointer active:scale-95 ${
          isPromo
            ? 'bg-gradient-to-r from-[#F59E0B] via-[#FEF3C7] to-[#D97706] text-[#1A0D02]'
            : 'bg-[#1D0B38] border border-[#FCA5A5]/60 text-[#FECACA]'
        }`}
      >
        {isPromo ? 'ACCEPT NEW RANK' : 'ACKNOWLEDGE'}
      </button>
    </div>
  );
};

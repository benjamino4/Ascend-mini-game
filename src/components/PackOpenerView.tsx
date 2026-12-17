import React, { useEffect, useRef, useState } from 'react';
import {
  CARD_FOIL_CATALOG,
  type OpenedPackResult,
  type PlayerState,
} from '../gameState';
import { openServerPack } from '../apiClient';
import {
  CardBackFoilSvg,
  CardRarityGem,
  CloseRuneIcon,
  CoreCoinIcon,
  LockedRunePadlockIcon,
  PackFoilSvg,
  PackPlasmaBurstSvg,
  RarityBurstSvg,
} from '../icons';
import { RpgCard } from './RpgCard';

type PackStage = 'presentation' | 'tearing' | 'reveal' | 'collect';

export const PackOpenerView: React.FC<{
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  onOpenDeck: () => void;
  onClose: () => void;
  onNotice: (msg: string) => void;
}> = ({ player, setPlayer, onOpenDeck, onClose, onNotice }) => {
  const [stage, setStage] = useState<PackStage>('presentation');
  const [tearPhase, setTearPhase] = useState<'shake' | 'split'>('shake');
  const [opened, setOpened] = useState<OpenedPackResult | null>(null);
  const [flipped, setFlipped] = useState<[boolean, boolean]>([false, false]);
  const [burstReady, setBurstReady] = useState<[boolean, boolean]>([false, false]);
  const [collecting, setCollecting] = useState(false);

  const timersRef = useRef<number[]>([]);
  const openedRef = useRef<OpenedPackResult | null>(null);
  const unsealingRef = useRef(false);
  const playerRef = useRef(player);
  const onNoticeRef = useRef(onNotice);
  const setPlayerRef = useRef(setPlayer);

  playerRef.current = player;
  onNoticeRef.current = onNotice;
  setPlayerRef.current = setPlayer;
  openedRef.current = opened;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const rollPackAndOpenState = async (): Promise<OpenedPackResult | null> => {
    const current = playerRef.current;
    if (current.cores < 40) {
      onNoticeRef.current('Need 40 Cores to unseal Obsidian Rune Pack.');
      return null;
    }
    try {
      const res = await openServerPack('obsidian-rune-pack');
      setPlayerRef.current(() => res.player);
      openedRef.current = res.opened;
      setOpened(res.opened);
      setFlipped([false, false]);
      setBurstReady([false, false]);
      setCollecting(false);
      return res.opened;
    } catch (err) {
      onNoticeRef.current(err instanceof Error ? err.message : 'Unable to unseal pack.');
      return null;
    }
  };

  const transitionToRevealStage = () => {
    clearTimers();
    setStage('reveal');
  };

  const runCssTearSequence = () => {
    clearTimers();
    setStage('tearing');
    setTearPhase('shake');
    scheduleTimer(() => {
      setTearPhase('split');
    }, 260);
    scheduleTimer(() => {
      transitionToRevealStage();
    }, 780);
  };

  const handleUnsealPack = async () => {
    if (stage === 'tearing' || collecting || unsealingRef.current) return;
    unsealingRef.current = true;
    try {
      const result = await rollPackAndOpenState();
      if (!result) return;
      runCssTearSequence();
    } finally {
      unsealingRef.current = false;
    }
  };

  const handleFlipCard = (idx: 0 | 1) => {
    if (stage !== 'reveal' || flipped[idx] || !opened) return;
    const nextFlipped: [boolean, boolean] = [...flipped] as [boolean, boolean];
    nextFlipped[idx] = true;
    setFlipped(nextFlipped);

    scheduleTimer(() => {
      setBurstReady((prev) => {
        const copy: [boolean, boolean] = [...prev] as [boolean, boolean];
        copy[idx] = true;
        return copy;
      });
    }, 315);

    if (nextFlipped[0] && nextFlipped[1]) {
      scheduleTimer(() => {
        setStage('collect');
      }, 480);
    }
  };

  const handleCollectAll = () => {
    if (collecting) return;
    setCollecting(true);
    scheduleTimer(() => {
      setCollecting(false);
      openedRef.current = null;
      setOpened(null);
      setFlipped([false, false]);
      setBurstReady([false, false]);
      setStage('presentation');
      onNotice('Cards stored in Shadow Arsenal!');
    }, 340);
  };

  const handleClose = () => {
    clearTimers();
    onClose();
  };

  const unlockedCount = (player.unlockedFoils ?? ['none']).length;
  const anyFlipped = flipped[0] || flipped[1];
  const foilBannerLabel =
    opened?.unlockedFoil && anyFlipped
      ? `HOLO FOIL UNLOCKED: ${opened.unlockedFoil.label.toUpperCase()}`
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Obsidian Rune Pack Opener"
      data-testid="pack-opener-screen"
      data-engine="css"
      className="rpg-contain absolute inset-0 bottom-[58px] z-40 flex flex-col justify-between overflow-hidden animate-window-enter select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 44% at 22% 14%, rgba(245, 158, 11, 0.22), transparent 68%), radial-gradient(ellipse 85% 48% at 84% 84%, rgba(139, 92, 246, 0.3), transparent 70%), #0B0518',
      }}
    >
      {/* Top Bar */}
      <header className="shrink-0 px-3.5 pt-2.5 pb-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rotate-45 bg-[#F59E0B] border border-[#FEF3C7]" aria-hidden="true" />
          <span className="text-[11px] font-black tracking-[0.2em] text-[#FDE68A] uppercase">
            Summon Sanctuary
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="rpg-liquid-glass h-7 px-2.5 rounded-full flex items-center gap-1.5">
            <CoreCoinIcon className="w-4 h-4 shrink-0" />
            <span data-testid="pack-cores-balance" className="text-xs font-black text-white tabular-nums">
              {player.cores}
            </span>
          </div>

          <button
            type="button"
            aria-label="Close Pack Opener"
            onClick={handleClose}
            className="w-8 h-8 rounded-lg bg-[#160C30] border border-white/15 flex items-center justify-center text-[#E2E8F0] cursor-pointer active:scale-95"
          >
            <CloseRuneIcon className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* Holo Foil Unlock Banner */}
      <div className="shrink-0 px-3.5 min-h-[28px] mb-1.5 flex items-center justify-center">
        {foilBannerLabel && (
          <div
            data-testid="foil-unlock-banner"
            className="rpg-chamfer-sm px-3.5 py-1 bg-gradient-to-r from-[#78350F] via-[#D97706] to-[#78350F] border border-[#FEF3C7] text-[10px] font-black tracking-[0.16em] text-[#FFFBEB] uppercase"
          >
            {foilBannerLabel}
          </div>
        )}
      </div>

      {/* Stage Header Copy */}
      <div className="shrink-0 px-4 text-center flex flex-col items-center gap-1">
        <h1 className="rpg-engraved-title text-[22px] leading-none font-black tracking-[0.1em] text-[#F8FAFC] uppercase">
          {stage === 'presentation'
            ? 'OBSIDIAN RUNE PACK'
            : stage === 'tearing'
              ? 'UNSEALING RUNE...'
              : stage === 'reveal'
                ? 'TAP CARDS TO UNSEAL'
                : 'PACK UNSEALED'}
        </h1>
        <p className="text-[11px] font-bold text-[#C4B5FD]">
          {stage === 'presentation'
            ? '2 Vessels • Chance of Rare / Mythic / Shadow / Legendary'
            : stage === 'tearing'
              ? 'Breaking obsidian foil seal...'
              : stage === 'reveal'
                ? 'Reveal both vessels to collect into your Arsenal'
                : 'Both vessels ready for Arsenal transfer'}
        </p>
      </div>

      {/* Center Pedestal & Interactive Pack / 2-Card Stage (Pure 2D SVG + CSS) */}
      <div className="relative flex-1 min-h-0 flex flex-col items-center justify-center px-3 overflow-hidden">
        <svg
          viewBox="0 0 340 72"
          fill="none"
          className="pointer-events-none absolute bottom-2 w-[320px] h-[64px]"
          aria-hidden="true"
        >
          <ellipse cx="170" cy="44" rx="146" ry="20" fill="#030109" fillOpacity="0.95" />
          <ellipse cx="170" cy="36" rx="132" ry="15" fill="#170A33" stroke="#6D28D9" strokeOpacity="0.5" strokeWidth="1.5" />
          <ellipse cx="170" cy="34" rx="108" ry="10" fill="#090316" stroke="#F59E0B" strokeOpacity="0.32" strokeWidth="1" />
        </svg>

        {/* STAGE 1: Foil Pack Presentation */}
        {stage === 'presentation' && (
          <div
            data-testid="pack-stage-presentation"
            className="relative z-10 flex flex-col items-center justify-center -mt-3"
          >
            <button
              type="button"
              onClick={handleUnsealPack}
              aria-label="Obsidian Rune Pack"
              className="relative cursor-pointer active:scale-[0.98] transition-transform"
            >
              <PackFoilSvg splitHalf="full" className="w-[186px] h-[258px]" />
            </button>
          </div>
        )}

        {/* STAGE 2: Tear / Rip Interaction */}
        {stage === 'tearing' && (
          <div
            data-testid="pack-stage-tearing"
            className="relative z-10 w-[240px] h-[268px] flex items-center justify-center -mt-3"
          >
            {tearPhase === 'shake' ? (
              <div className="relative animate-pack-shake">
                <PackFoilSvg splitHalf="full" className="w-[186px] h-[258px]" />
                <svg
                  viewBox="0 0 186 258"
                  fill="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  <polyline
                    points="12,126 38,118 64,132 94,116 122,130 150,119 174,126"
                    stroke="#FDE68A"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="12,126 38,118 64,132 94,116 122,130 150,119 174,126"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ) : (
              <div className="relative w-[186px] h-[258px] flex items-center justify-center">
                <PackPlasmaBurstSvg className="animate-pack-plasma pointer-events-none absolute w-[260px] h-[260px]" />
                <div className="animate-pack-top-fly absolute inset-0">
                  <PackFoilSvg splitHalf="top" className="w-[186px] h-[258px]" />
                </div>
                <div className="animate-pack-bot-fly absolute inset-0">
                  <PackFoilSvg splitHalf="bottom" className="w-[186px] h-[258px]" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3 & 4: 2-Card 3D Flip Reveal */}
        {(stage === 'reveal' || stage === 'collect') && opened && (
          <div
            data-testid={`pack-stage-${stage}`}
            className="relative z-10 w-full flex items-center justify-center gap-3.5 -mt-2"
          >
            {opened.cards.map((drop, idx) => {
              const cardIdx = idx as 0 | 1;
              const isFlipped = flipped[cardIdx];
              const showBurst = burstReady[cardIdx];
              const fanClass = idx === 0 ? '-rotate-2' : 'rotate-2';
              const collectFlyClass = collecting
                ? idx === 0
                  ? 'animate-collect-left'
                  : 'animate-collect-right'
                : '';

              return (
                <div
                  key={`${drop.card.id}-${idx}`}
                  className={`relative flex flex-col items-center ${fanClass} ${collectFlyClass}`}
                >
                  {showBurst && (
                    <div
                      data-testid={`rarity-burst-${drop.card.rarity}`}
                      className="animate-rarity-burst pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 z-0"
                    >
                      <RarityBurstSvg rarity={drop.card.rarity} className="w-[210px] h-[258px]" />
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid={`pack-card-${idx}`}
                    data-flipped={isFlipped ? 'true' : 'false'}
                    data-rarity={drop.card.rarity}
                    aria-label={
                      isFlipped
                        ? `${drop.card.name} (${drop.card.rarity})`
                        : `Reveal Pack Card ${idx + 1}`
                    }
                    onClick={() => handleFlipCard(cardIdx)}
                    className="rpg-perspective-900 relative z-10 w-[152px] h-[214px] cursor-pointer focus:outline-none"
                  >
                    <div
                      className="rpg-card-flip-inner relative w-full h-full"
                      style={{
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      }}
                    >
                      <div className="rpg-backface-hidden absolute inset-0 w-full h-full">
                        <CardBackFoilSvg className="w-full h-full" />
                      </div>

                      <div className="rpg-backface-hidden rpg-rotate-y-180 absolute inset-0 w-full h-full">
                        <RpgCard
                          name={drop.card.name}
                          rarity={drop.card.rarity}
                          atk={drop.card.atk}
                          def={drop.card.def}
                          hp={drop.card.hp}
                          special={drop.card.special}
                          penaltyTag={drop.card.penaltyTag}
                          mythicPenalty={drop.card.mythicPenalty}
                          upgradeLevel={drop.card.upgradeLevel}
                          artSourceName={drop.card.artSourceName}
                          foil={player.equippedFoil}
                          size="pack"
                        />
                      </div>
                    </div>
                  </button>

                  <div className="relative z-10 mt-2 min-h-[38px] flex flex-col items-center gap-1">
                    {!isFlipped ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1C0F3E] border border-[#FDE68A]/45 text-[9px] font-black tracking-[0.14em] text-[#FDE68A] uppercase">
                        Tap to Reveal
                      </span>
                    ) : (
                      <>
                        <div className="flex items-center gap-1">
                          <CardRarityGem rarity={drop.card.rarity} className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black tracking-[0.12em] text-white uppercase">
                            {drop.card.rarity === 'SHADOW' ? 'SPECIAL • SHADOW' : drop.card.rarity}
                          </span>
                        </div>
                        {drop.isDuplicate ? (
                          <span
                            data-testid={`duplicate-pill-${idx}`}
                            className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#78350F] to-[#B45309] border border-[#FEF3C7] flex items-center gap-1 text-[9px] font-black text-[#FFFBEB] whitespace-nowrap"
                          >
                            <CoreCoinIcon className="w-3 h-3" />+{drop.duplicateCores} Cores (Duplicate)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#0E2B4B] border border-[#67E8F9]/60 text-[8.5px] font-black tracking-wider text-[#67E8F9] uppercase">
                            New Vessel
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Controls / Summary Bar */}
      <footer className="shrink-0 px-3.5 pb-3 pt-1 flex flex-col gap-2">
        {stage === 'presentation' && (
          <>
            <div className="flex items-center justify-center gap-2 text-xs font-black text-[#FDE68A]">
              <CoreCoinIcon className="w-5 h-5" />
              <span>40 Cores</span>
              <span className="text-[#94A3B8] font-bold">·</span>
              <span className="text-[#67E8F9] font-extrabold">+1 Insight</span>
            </div>

            <button
              type="button"
              data-testid="unseal-pack-btn"
              disabled={player.cores < 40}
              onClick={handleUnsealPack}
              className="rpg-bevel-cta w-full h-12 flex items-center justify-center gap-2 text-xs font-black tracking-[0.16em] text-[#1A0D02] uppercase cursor-pointer disabled:opacity-45 active:scale-[0.98] transition-transform"
              style={{
                background: 'linear-gradient(180deg, #FEF3C7 0%, #F59E0B 45%, #B45309 100%)',
              }}
            >
              <span>UNSEAL PACK (40 CORES)</span>
            </button>

            <button
              type="button"
              onClick={onOpenDeck}
              className="rpg-liquid-glass rounded-xl h-9 px-3 flex items-center justify-between text-[10.5px] font-black text-[#FDE68A] cursor-pointer active:scale-[0.99]"
            >
              <span className="flex items-center gap-1.5">
                <LockedRunePadlockIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                Store Unlock: Holo Foils
              </span>
              <span className="text-[#CBD5E1] tabular-nums">
                {unlockedCount}/{CARD_FOIL_CATALOG.length}
              </span>
            </button>
          </>
        )}

        {stage === 'tearing' && (
          <div className="h-[88px] flex items-center justify-center">
            <span className="text-[11px] font-black tracking-[0.2em] text-[#FDE68A] uppercase">
              Channeling Abyssal Seal...
            </span>
          </div>
        )}

        {stage === 'reveal' && (
          <div className="h-[88px] flex items-center justify-center">
            <div className="rpg-liquid-glass rounded-xl w-full py-2.5 px-4 text-center">
              <p className="text-[11px] font-extrabold text-[#E9D5FF]">
                Tap each face-down vessel to break its ward ({Number(flipped[0]) + Number(flipped[1])}/2)
              </p>
            </div>
          </div>
        )}

        {stage === 'collect' && opened && (
          <div data-testid="pack-stage-summary" className="flex flex-col gap-2">
            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between text-[11px] font-black">
              <span className="text-[#E9D5FF]">
                {opened.totalDuplicateCores > 0
                  ? `2 Cards Added • Duplicates: +${opened.totalDuplicateCores} Cores`
                  : '2 New Cards Added • +1 Insight'}
              </span>
              <span className="text-[#FDE68A] tabular-nums">{player.deck.length} Total</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="open-another-pack-btn"
                disabled={player.cores < 40 || collecting}
                onClick={handleUnsealPack}
                className="rpg-bevel-cta h-11 px-2 flex items-center justify-center gap-1.5 text-[10.5px] font-black tracking-[0.1em] text-[#1A0D02] uppercase cursor-pointer disabled:opacity-45 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(180deg, #FEF3C7 0%, #F59E0B 50%, #B45309 100%)',
                }}
              >
                <CoreCoinIcon className="w-4 h-4 shrink-0" />
                <span>OPEN ANOTHER (40)</span>
              </button>

              <button
                type="button"
                data-testid="collect-all-btn"
                disabled={collecting}
                onClick={handleCollectAll}
                className="rpg-bevel-cta h-11 px-3 flex items-center justify-center text-[11px] font-black tracking-[0.14em] text-white uppercase cursor-pointer active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(180deg, #8B5CF6 0%, #6D28D9 55%, #4C1D95 100%)',
                }}
              >
                <span>{collecting ? 'STORING...' : 'COLLECT ALL'}</span>
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

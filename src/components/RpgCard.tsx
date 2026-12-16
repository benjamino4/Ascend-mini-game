import React from 'react';
import {
  getCardDisplayHp,
  getCardEffectText,
  getCardRole,
  type CardFoilId,
  type CardRarity,
  type CardRole,
  type CardSpecial,
} from '../gameState';
import {
  CardArchetypeArt,
  CardShatterShardsSvg,
  WoundedCracksSvg,
} from '../icons';

export interface RpgCardProps {
  name: string;
  rarity: CardRarity;
  atk: number;
  def: number;
  hp?: number;
  maxHp?: number;
  special: CardSpecial;
  penaltyTag?: string;
  mythicPenalty?: string;
  upgradeLevel?: number;
  artSourceName?: string;
  foil?: CardFoilId;
  size?: 'slot' | 'hand6' | 'hand' | 'projection' | 'clash' | 'pack' | 'carousel' | 'hero';
  selected?: boolean;
  drained?: boolean;
  className?: string;
}

export const RARITY_THEME: Record<
  CardRarity,
  {
    metalTop: string;
    metalMid: string;
    metalBot: string;
    rimTop: string;
    rimBottom: string;
    accentHex: string;
    plateBg: string;
    textAccent: string;
    haloBg: string;
  }
> = {
  COMMON: {
    metalTop: '#E2E8F0',
    metalMid: '#64748B',
    metalBot: '#1E293B',
    rimTop: 'rgba(226, 232, 240, 0.78)',
    rimBottom: 'rgba(30, 41, 59, 0.96)',
    accentHex: '#94A3B8',
    plateBg: 'linear-gradient(180deg, #1E293B 0%, #090D16 100%)',
    textAccent: 'text-[#E2E8F0]',
    haloBg: 'linear-gradient(180deg, #E2E8F0 0%, #64748B 55%, #1E293B 100%)',
  },
  RARE: {
    metalTop: '#E0F2FE',
    metalMid: '#0EA5E9',
    metalBot: '#003B99',
    rimTop: 'rgba(165, 243, 252, 0.94)',
    rimBottom: 'rgba(12, 74, 110, 0.96)',
    accentHex: '#1D7FE0',
    plateBg: 'linear-gradient(180deg, #0D3A75 0%, #061A3A 100%)',
    textAccent: 'text-[#93C5FD]',
    haloBg: 'linear-gradient(180deg, #A5F3FC 0%, #1D7FE0 55%, #003B99 100%)',
  },
  MYTHIC: {
    metalTop: '#FDE68A',
    metalMid: '#7C3AED',
    metalBot: '#3B0A8A',
    rimTop: 'rgba(253, 230, 138, 0.98)',
    rimBottom: 'rgba(59, 10, 138, 0.96)',
    accentHex: '#A855F7',
    plateBg: 'linear-gradient(180deg, #4C1D95 0%, #1E0748 100%)',
    textAccent: 'text-[#FDE68A]',
    haloBg: 'linear-gradient(180deg, #FDE68A 0%, #9333EA 52%, #3B0A8A 100%)',
  },
  EPIC: {
    metalTop: '#F3E8FF',
    metalMid: '#9333EA',
    metalBot: '#4C1D95',
    rimTop: 'rgba(233, 213, 255, 0.94)',
    rimBottom: 'rgba(76, 29, 149, 0.96)',
    accentHex: '#9333EA',
    plateBg: 'linear-gradient(180deg, #3B1370 0%, #170630 100%)',
    textAccent: 'text-[#E9D5FF]',
    haloBg: 'linear-gradient(180deg, #E9D5FF 0%, #9333EA 55%, #4C1D95 100%)',
  },
  LEGENDARY: {
    metalTop: '#FEF3C7',
    metalMid: '#FF7A00',
    metalBot: '#9A3412',
    rimTop: 'rgba(254, 243, 199, 0.98)',
    rimBottom: 'rgba(154, 52, 18, 0.98)',
    accentHex: '#FF7A00',
    plateBg: 'linear-gradient(180deg, #7C2D12 0%, #2D0F05 100%)',
    textAccent: 'text-[#FDE68A]',
    haloBg: 'linear-gradient(180deg, #FEF3C7 0%, #FF7A00 52%, #C2410C 100%)',
  },
  SHADOW: {
    metalTop: '#F4F4F5',
    metalMid: '#52525B',
    metalBot: '#09090B',
    rimTop: 'rgba(244, 244, 245, 0.88)',
    rimBottom: 'rgba(39, 39, 42, 0.96)',
    accentHex: '#D4D4D8',
    plateBg: 'linear-gradient(180deg, #18181B 0%, #050507 100%)',
    textAccent: 'text-[#F4F4F5]',
    haloBg: 'linear-gradient(180deg, #F4F4F5 0%, #52525B 52%, #09090B 100%)',
  },
};

export const ROLE_BODY_THEME: Record<
  CardRole,
  {
    gradient: string;
    panelBg: string;
    badgeBg: string;
    badgeText: string;
    borderTop: string;
    borderBot: string;
    subtitle: string;
  }
> = {
  STRIKE: {
    gradient: 'linear-gradient(155deg, #FF5A36 0%, #D9381E 52%, #9E1B0E 100%)',
    panelBg: 'linear-gradient(180deg, rgba(120,24,14,0.92) 0%, rgba(36,7,4,0.98) 100%)',
    badgeBg: '#FED7AA',
    badgeText: '#7C1D12',
    borderTop: '#FFEDD5',
    borderBot: '#7C1D12',
    subtitle: 'WARRIOR',
  },
  GUARD: {
    gradient: 'linear-gradient(155deg, #38BDF8 0%, #1D4ED8 54%, #0F2B6B 100%)',
    panelBg: 'linear-gradient(180deg, rgba(15,43,107,0.92) 0%, rgba(5,16,42,0.98) 100%)',
    badgeBg: '#99F6E4',
    badgeText: '#064E3B',
    borderTop: '#CCFBF1',
    borderBot: '#0F2B6B',
    subtitle: 'SENTINEL',
  },
  CHANNEL: {
    gradient: 'linear-gradient(155deg, #A855F7 0%, #7C3AED 52%, #4C1D95 100%)',
    panelBg: 'linear-gradient(180deg, rgba(59,19,112,0.92) 0%, rgba(20,6,44,0.98) 100%)',
    badgeBg: '#F3E8FF',
    badgeText: '#3B0764',
    borderTop: '#F3E8FF',
    borderBot: '#2E1065',
    subtitle: 'MAGE',
  },
};

function getMicroSpecialTag(special: CardSpecial): string {
  switch (special) {
    case 'Double Attack':
      return '2x ATK';
    case 'Pierce':
      return 'PIERCE';
    case 'Shield':
      return 'SHIELD';
    case 'Drain':
      return 'DRAIN';
    case 'Heal':
      return 'HEAL';
    case 'Steal':
      return 'STEAL';
  }
}

export const RpgCard: React.FC<RpgCardProps> = ({
  name,
  rarity,
  atk,
  def,
  hp,
  maxHp,
  special,
  penaltyTag,
  mythicPenalty,
  upgradeLevel = 0,
  artSourceName,
  foil = 'none',
  size = 'hero',
  selected = false,
  drained = false,
  className = '',
}) => {
  const isCommon = rarity === 'COMMON';
  const isRare = rarity === 'RARE';
  const isMythic = rarity === 'MYTHIC' || rarity === 'EPIC';
  const isShadow = rarity === 'SHADOW';
  const effectiveFoil: CardFoilId = isCommon || isShadow ? 'none' : foil;

  const theme = RARITY_THEME[rarity];
  const role = getCardRole(special);
  const roleStyle = ROLE_BODY_THEME[role];
  const isLegendary = rarity === 'LEGENDARY';
  const microTag = getMicroSpecialTag(special);
  const effectText = getCardEffectText(special, rarity, mythicPenalty);
  const displayHp = getCardDisplayHp({ atk, def, hp });
  const effectiveMaxHp = typeof maxHp === 'number' && maxHp > 0 ? maxHp : displayHp;
  const isWounded = displayHp > 0 && displayHp <= 3;
  const isShattered = drained || displayHp <= 0;
  const shortName = name.split(',')[0] ?? name;
  const clampedUpgrade = Math.max(0, Math.min(5, upgradeLevel));

  const isSlot = size === 'slot';
  const isHand6 = size === 'hand6';
  const isHand = size === 'hand';
  const isAnyHand = isHand || isHand6;
  const isProjection = size === 'projection';
  const isClash = size === 'clash';
  const isPack = size === 'pack';
  const isCarousel = size === 'carousel';
  const isHero = size === 'hero';
  const isLarge = isHero || isCarousel;
  const isCompact = isAnyHand || isProjection || isSlot;

  const outerSizeClass = isSlot
    ? 'w-[68px] h-[90px]'
    : isHand6
      ? 'w-[68px] h-[112px]'
      : isHand
        ? 'w-[92px] h-[130px]'
        : isProjection
          ? 'w-[94px] h-[134px]'
          : isClash
            ? 'w-[116px] h-[166px]'
            : isPack
              ? 'w-[152px] h-[214px]'
              : isCarousel
                ? 'w-[196px] h-[270px]'
                : 'w-[224px] h-[308px]';

  const selectedStateClass = isHand6
    ? selected
      ? '-translate-y-[8px] scale-[1.05] z-30'
      : 'opacity-98 hover:opacity-100'
    : isHand
      ? selected
        ? '-translate-y-[8px] scale-[1.04] z-30'
        : 'opacity-98 hover:opacity-100'
      : '';

  const showHalo = (isAnyHand && selected) || ((isLarge || isPack) && (isLegendary || isMythic));
  const castOffsetClass = isLarge
    ? 'translate-x-[6px] translate-y-[9px]'
    : isPack
      ? 'translate-x-[5px] translate-y-[8px]'
      : isAnyHand && selected
        ? 'translate-x-[5px] translate-y-[9px]'
        : isClash
          ? 'translate-x-[5px] translate-y-[7px]'
          : 'translate-x-[3px] translate-y-[4px]';

  const cardBg = isShadow
    ? 'linear-gradient(155deg, #27272A 0%, #121215 52%, #050507 100%)'
    : isCommon
      ? 'linear-gradient(155deg, #475569 0%, #334155 52%, #1E293B 100%)'
      : isRare
        ? 'linear-gradient(155deg, #1D7FE0 0%, #0E56B3 52%, #003B99 100%)'
        : isMythic
          ? 'linear-gradient(155deg, #7C3AED 0%, #5B21B6 52%, #3B0A8A 100%)'
          : roleStyle.gradient;

  const panelBg = isShadow
    ? 'linear-gradient(180deg, rgba(24,24,27,0.96) 0%, rgba(5,5,7,0.99) 100%)'
    : isCommon
      ? 'linear-gradient(180deg, rgba(30,41,59,0.94) 0%, rgba(15,23,42,0.98) 100%)'
      : isMythic
        ? 'linear-gradient(180deg, rgba(59,10,138,0.95) 0%, rgba(23,5,58,0.98) 100%)'
        : roleStyle.panelBg;

  const roundedClass = isShadow ? 'rpg-chamfer-sm' : isLarge || isPack ? 'rounded-[14px]' : 'rounded-[9px]';

  const topRimColor = isWounded
    ? '#FCA5A5'
    : isShadow
      ? '#F4F4F5'
      : isMythic
        ? '#FDE68A'
        : isCommon
          ? '#CBD5E1'
          : isRare
            ? '#A5F3FC'
            : roleStyle.borderTop;

  const leftRimColor = isWounded
    ? '#EF4444'
    : isShadow
      ? '#A1A1AA'
      : isMythic
        ? '#FDE68A'
        : isCommon
          ? '#94A3B8'
          : isRare
            ? '#67E8F9'
            : roleStyle.borderTop;

  const rightRimColor = isWounded
    ? '#B91C1C'
    : isShadow
      ? '#3F3F46'
      : isMythic
        ? '#B45309'
        : isCommon
          ? '#334155'
          : roleStyle.borderBot;

  const bottomRimColor = isWounded
    ? '#7F1D1D'
    : isShadow
      ? '#18181B'
      : isMythic
        ? '#92400E'
        : isCommon
          ? '#0F172A'
          : roleStyle.borderBot;

  return (
    <div
      className={`relative ${outerSizeClass} transition-transform duration-150 ${selectedStateClass} ${
        isShattered ? 'grayscale opacity-75' : ''
      } ${className}`}
    >
      {/* Solid Cast Shadow Polygon Offset Down-Right */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${roundedClass} bg-[#020107]/95 ${castOffsetClass}`}
      />

      {/* Thick 2px Dark Cardstock Bottom-Right Edge Extrusion */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${roundedClass} translate-x-[2px] translate-y-[2px]`}
        style={{ background: isWounded ? '#7F1D1D' : isShadow ? '#09090B' : roleStyle.borderBot }}
      />

      {showHalo && (
        <div
          aria-hidden="true"
          className={`animate-rarity-halo pointer-events-none absolute -inset-[3px] ${roundedClass}`}
          style={{ background: theme.haloBg }}
        />
      )}

      <div className={`rpg-foil-host block w-full h-full ${roundedClass}`}>
        {/* Vibrant Solid Card Body */}
        <div
          className={`relative w-full h-full flex flex-col justify-between overflow-hidden ${
            isLarge ? 'p-2' : isPack ? 'p-2' : isClash ? 'p-1.5' : 'p-[3.5px]'
          } ${roundedClass}`}
          style={{
            background: cardBg,
            borderTop: `1.5px solid ${topRimColor}`,
            borderLeft: `1.5px solid ${leftRimColor}`,
            borderRight: `1.5px solid ${rightRimColor}`,
            borderBottom: `2px solid ${bottomRimColor}`,
          }}
        >
          {/* Pure CSS Foil Sheen Overlay */}
          <div className="rpg-foil-sheen" data-foil={effectiveFoil} aria-hidden="true" />

          {/* Worn Iron Edge Nicks for Common Cards */}
          {isCommon && (
            <svg
              viewBox="0 0 100 144"
              preserveAspectRatio="none"
              fill="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
              aria-hidden="true"
            >
              <polygon points="0,24 4,27 0,30" fill="#0F172A" />
              <polygon points="100,108 95,112 100,116" fill="#0F172A" />
            </svg>
          )}

          {/* Ornate Gold Corner Filigree for Mythic Cards */}
          {isMythic && (
            <svg
              viewBox="0 0 100 144"
              preserveAspectRatio="none"
              fill="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
              aria-hidden="true"
            >
              <path d="M5 17V5H17M95 17V5H83M5 127V139H17M95 127V139H83" stroke="#FDE68A" strokeWidth="1.6" />
              <polygon points="5,5 12,5 5,12" fill="#FDE68A" fillOpacity="0.85" />
              <polygon points="95,5 88,5 95,12" fill="#F59E0B" fillOpacity="0.85" />
            </svg>
          )}

          {/* Pure Monochrome Jagged Cracked Obsidian Edges for Shadow Cards */}
          {isShadow && (
            <svg
              viewBox="0 0 100 144"
              preserveAspectRatio="none"
              fill="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
              aria-hidden="true"
            >
              <polygon points="0,34 7,40 2,48 9,54 0,60" fill="#E4E4E7" fillOpacity="0.72" />
              <polygon points="100,36 93,43 98,50 91,58 100,64" fill="#A1A1AA" fillOpacity="0.68" />
              <polygon points="0,78 8,85 2,92 0,98" fill="#71717A" fillOpacity="0.72" />
              <polygon points="100,78 92,85 98,92 100,98" fill="#D4D4D8" fillOpacity="0.62" />
            </svg>
          )}

          {/* Wounded Cracks Overlay when Card HP <= 3 */}
          {isWounded && (
            <div
              aria-hidden="true"
              data-testid="wounded-cracks"
              className="pointer-events-none absolute inset-0 z-25"
            >
              <WoundedCracksSvg className="w-full h-full" />
            </div>
          )}

          {/* Shatter Shard-Burst Polygon FX when Card HP hits 0 */}
          {isShattered && (
            <div
              aria-hidden="true"
              data-testid="card-shatter-fx"
              className="animate-shatter-burst pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              <CardShatterShardsSvg className="w-full h-full" />
            </div>
          )}

          {/* 2D curved meniscus sheen + top-left directional specular droplets */}
          {!isCommon && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-8 z-10"
                style={{
                  borderRadius: '0 0 60% 40% / 0 0 12px 6px',
                  background:
                    'linear-gradient(172deg, rgba(255,255,255,0.22) 0%, rgba(224,242,254,0.08) 55%, transparent 100%)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 left-1.5 w-[2.5px] h-[2.5px] rounded-full bg-white/90 z-20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 right-1.5 w-[2px] h-[2px] rounded-full bg-[#E0F2FE]/80 z-20"
              />
            </>
          )}

          {/* 1) INTEGRATED TOP HEADER: Name + Role/Rarity + Bold DEF | ATK | HP */}
          <div className="relative z-10 w-full flex items-start justify-between gap-0.5 shrink-0">
            <div className="min-w-0 flex-1 text-left">
              <p
                className={`font-black text-[#FFFFFF] leading-tight truncate ${
                  isSlot
                    ? 'text-[6px]'
                    : isHand6
                      ? 'text-[6.5px]'
                      : isHand
                        ? 'text-[7.5px]'
                        : isProjection
                          ? 'text-[8px]'
                          : isClash
                            ? 'text-[9.5px]'
                            : isPack
                              ? 'text-[10.5px]'
                              : isCarousel
                                ? 'text-[12.5px]'
                                : 'text-[14px]'
                }`}
                style={{ textShadow: '0 1.5px 2px rgba(0,0,0,0.85)' }}
              >
                {isLarge || isClash || isPack ? name : shortName}
              </p>
              <p
                className={`font-extrabold uppercase tracking-wider leading-none ${
                  isCompact
                    ? 'text-[4.8px] text-white/85'
                    : isClash
                      ? 'text-[6.2px] text-white/85'
                      : isPack
                        ? 'text-[6.8px] text-white/85'
                        : 'text-[8px] text-white/85'
                }`}
              >
                {isShadow ? (isCompact ? 'SHADOW' : `SHADOW · ${roleStyle.subtitle}`) : roleStyle.subtitle}
              </p>
            </div>

            {/* Bold Top-Right Stats: DEF | ATK | HP */}
            <div
              className={`shrink-0 flex items-center tabular-nums leading-none ${
                isCompact ? 'gap-[2.5px] pr-[2px]' : isClash ? 'gap-1 pr-[3px]' : isPack ? 'gap-1.5 pr-[2px]' : 'gap-2'
              }`}
              style={{ textShadow: '0 1.5px 2px rgba(0,0,0,0.9)' }}
            >
              <div className="flex flex-col items-center">
                <span
                  className={`font-black ${isShadow ? 'text-[#E4E4E7]' : 'text-[#BAE6FD]'} ${
                    isCompact
                      ? 'text-[7px]'
                      : isClash
                        ? 'text-[9.5px]'
                        : isPack
                          ? 'text-[11px]'
                          : 'text-[15px]'
                  }`}
                >
                  {def}
                </span>
                {!isCompact && (
                  <span className="text-[5.5px] font-extrabold text-white/75 uppercase">DEF</span>
                )}
              </div>
              <div className="flex flex-col items-center">
                <span
                  className={`font-black ${isShadow ? 'text-[#FFFFFF]' : 'text-[#FED7AA]'} ${
                    isCompact
                      ? 'text-[7px]'
                      : isClash
                        ? 'text-[9.5px]'
                        : isPack
                          ? 'text-[11px]'
                          : 'text-[15px]'
                  }`}
                >
                  {atk}
                </span>
                {!isCompact && (
                  <span className="text-[5.5px] font-extrabold text-white/75 uppercase">ATK</span>
                )}
              </div>
              <div className="flex flex-col items-center">
                <span
                  className={`font-black ${
                    isWounded ? 'text-[#FCA5A5]' : isShadow ? 'text-[#D4D4D8]' : 'text-[#FEF3C7]'
                  } ${
                    isCompact
                      ? 'text-[7px]'
                      : isClash
                        ? 'text-[9.5px]'
                        : isPack
                          ? 'text-[11px]'
                          : 'text-[15px]'
                  }`}
                >
                  {displayHp}
                </span>
                {!isCompact && (
                  <span className="text-[5.5px] font-extrabold text-white/75 uppercase">HP</span>
                )}
              </div>
            </div>
          </div>

          {/* 2) ART WINDOW */}
          <div
            className={`relative z-10 w-full border-[1.5px] border-[#05030B] overflow-hidden flex items-center justify-center bg-[#06040D] shrink-0 ${
              isSlot
                ? 'h-[28px] rounded-[4px]'
                : isHand6
                  ? 'h-[36px] rounded-[5px]'
                  : isHand
                    ? 'h-[52px] rounded-[6px]'
                    : isProjection
                      ? 'h-[60px] rounded-[6px]'
                      : isClash
                        ? 'h-[78px] rounded-[7px]'
                        : isPack
                          ? 'h-[100px] rounded-[8px]'
                          : isCarousel
                            ? 'h-[132px] rounded-[9px]'
                            : 'h-[154px] rounded-[10px]'
            }`}
          >
            <CardArchetypeArt
              name={artSourceName ?? name}
              special={special}
              rarity={rarity}
              className="w-full h-full"
            />

            {isMythic && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-6 w-14 h-[180%] rotate-24 bg-gradient-to-r from-transparent via-[#FEF3C7]/28 to-transparent z-10"
              />
            )}

            {/* Solid Crimson Wax-Seal Banner for Shadow Penalty (Only Colored Accent on Shadow Cards) */}
            {penaltyTag && (
              <div
                className={`absolute top-0.5 right-0.5 z-20 flex items-center gap-0.5 rpg-chamfer-sm bg-gradient-to-b from-[#DC2626] via-[#991B1B] to-[#450A0A] border border-[#FECACA] font-black text-[#FFF1F2] leading-none whitespace-nowrap ${
                  isCompact
                    ? 'px-1 py-[1.5px] text-[4.5px]'
                    : isClash
                      ? 'px-1.5 py-[2.5px] text-[6px]'
                      : isPack
                        ? 'px-1.5 py-[3px] text-[6.5px]'
                        : 'px-2 py-1 text-[8px]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block rounded-full bg-[#FCA5A5] ${
                    isLarge ? 'w-1.5 h-1.5' : 'w-1 h-1'
                  }`}
                />
                {isPack ? `SPECIAL • ${penaltyTag}` : penaltyTag}
              </div>
            )}

            {/* 5 Upgrade Level Rune Pips on Non-Shadow Cards */}
            {!isShadow && (
              <div
                aria-label={`Upgrade level ${clampedUpgrade} of 5`}
                className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 z-20 flex items-center bg-[#04030A]/85 border border-white/15 rounded-full ${
                  isSlot ? 'gap-[2px] px-1 py-[1px]' : isCompact ? 'gap-[3px] px-1.5 py-[1.5px]' : 'gap-1 px-2 py-[2.5px]'
                }`}
              >
                {[0, 1, 2, 3, 4].map((pipIdx) => {
                  const lit = pipIdx < clampedUpgrade;
                  return (
                    <span
                      key={pipIdx}
                      className={`block rotate-45 ${
                        isSlot ? 'w-[2.5px] h-[2.5px]' : isCompact ? 'w-[3.5px] h-[3.5px]' : 'w-[5px] h-[5px]'
                      } ${
                        lit
                          ? 'bg-[#67E8F9] border border-[#FFFFFF]'
                          : 'bg-[#111827] border border-[#475569]/70'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* 3) BOTTOM ABILITY PANEL: Special Badge + Live Card HP Bar + Full Readable Effect Text (NO ellipsis) */}
          <div
            className={`relative z-10 w-full flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${
              isSlot
                ? 'mt-[1.5px] px-1 py-[2px] rounded-[4px]'
                : isHand6
                  ? 'mt-[2px] px-1 py-[2px] rounded-[5px]'
                  : isHand
                    ? 'mt-[2px] px-1 py-[2.5px] rounded-[5px]'
                    : isProjection
                      ? 'mt-[2px] px-1.5 py-[3px] rounded-[5px]'
                      : isClash
                        ? 'mt-1 px-1.5 py-1 rounded-[6px]'
                        : isPack
                          ? 'mt-1 px-2 py-1 rounded-[7px]'
                          : 'mt-1.5 px-2.5 py-1.5 rounded-[8px]'
            }`}
            style={{
              background: panelBg,
              borderTop: isShadow ? '1px solid rgba(228, 228, 231, 0.36)' : '1px solid rgba(103, 232, 249, 0.36)',
              borderLeft: isShadow ? '1px solid rgba(228, 228, 231, 0.22)' : '1px solid rgba(224, 242, 254, 0.24)',
              borderRight: isShadow ? '1px solid rgba(113, 113, 122, 0.36)' : '1px solid rgba(139, 92, 246, 0.36)',
              borderBottom: '1px solid rgba(4, 2, 12, 0.85)',
            }}
          >
            <div className="flex items-center justify-between gap-0.5 shrink-0">
              <span
                className={`inline-block font-black uppercase tracking-wider rounded-[3px] leading-none ${
                  isSlot
                    ? 'px-1 py-[1px] text-[4.6px]'
                    : isCompact
                      ? 'px-1 py-[1.5px] text-[5px]'
                      : isClash
                        ? 'px-1.5 py-[2px] text-[6.5px]'
                        : isPack
                          ? 'px-1.5 py-[2.5px] text-[7px]'
                          : 'px-2 py-[3px] text-[8.5px]'
                }`}
                style={{
                  backgroundColor: isShadow ? '#E4E4E7' : roleStyle.badgeBg,
                  color: isShadow ? '#09090B' : roleStyle.badgeText,
                }}
              >
                {microTag}
              </span>

              {isCompact ? (
                <span
                  className={`font-black tabular-nums leading-none ${
                    isWounded
                      ? 'text-[#FCA5A5]'
                      : isShattered
                        ? 'text-[#EF4444]'
                        : isShadow
                          ? 'text-[#E4E4E7]'
                          : 'text-[#FEF3C7]'
                  } ${isSlot ? 'text-[5.2px]' : 'text-[5.6px]'}`}
                >
                  {displayHp} HP
                </span>
              ) : (
                <span
                  className={`font-black text-[7px] uppercase tracking-wider ${
                    isMythic
                      ? 'text-[#FDE68A]'
                      : isRare
                        ? 'text-[#67E8F9]'
                        : isCommon
                          ? 'text-[#CBD5E1]'
                          : isShadow
                            ? 'text-[#E4E4E7]'
                            : 'text-white/80'
                  }`}
                >
                  {rarity}
                </span>
              )}
            </div>

            {/* Individual Card HP Bar */}
            <div className="mt-[1.5px] h-[3px] w-full rounded-full bg-[#04020B] overflow-hidden shrink-0">
              <div
                className="rpg-bar-fill h-full w-full rounded-full"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, displayHp / Math.max(1, effectiveMaxHp)))})`,
                  background: isShadow
                    ? '#D4D4D8'
                    : isShattered || isWounded
                      ? '#EF4444'
                      : displayHp < effectiveMaxHp
                        ? '#F59E0B'
                        : '#34D399',
                }}
              />
            </div>

            {/* Full readable 1-2 line effect text everywhere (zero truncate / ellipsis) */}
            <p
              className={`font-bold text-white/95 ${
                isSlot
                  ? 'mt-[1px] text-[4.8px] leading-[1.1]'
                  : isHand6
                    ? 'mt-[1.5px] text-[5.4px] leading-[1.12]'
                    : isHand
                      ? 'mt-[1.5px] text-[6px] leading-[1.15]'
                      : isProjection
                        ? 'mt-[1.5px] text-[6.5px] leading-[1.15]'
                        : isClash
                          ? 'mt-0.5 text-[7.5px] leading-[1.2]'
                          : isPack
                            ? 'mt-0.5 text-[8.5px] leading-[1.2]'
                            : 'mt-1 text-[10px] leading-[1.25]'
              }`}
            >
              {effectText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

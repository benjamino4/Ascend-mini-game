import React, { useId } from 'react';
import type { CardRarity, CardSpecial, SkillCategory } from './gameState';

interface IconProps {
  className?: string;
}

/* ------------------------------------------------------------------ */
/* 1. REAL MINTED METAL/CRYSTAL COIN FOR CORES (2.5D PHYSICAL PRESENCE) */
/* ------------------------------------------------------------------ */

const MILL_ANGLES = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);

export const CoreCoinIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`coinEdge-${uid}`} x1="6" y1="6" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7A4A16" />
          <stop offset="55%" stopColor="#3B1D0A" />
          <stop offset="100%" stopColor="#07050E" />
        </linearGradient>
        <linearGradient id={`coinRim-${uid}`} x1="4" y1="4" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="0.22" stopColor="#FFE2A8" />
          <stop offset="0.54" stopColor="#E0A24A" />
          <stop offset="0.82" stopColor="#7A4A16" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id={`coinWell-${uid}`} x1="6" y1="6" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#07050E" />
          <stop offset="0.55" stopColor="#1B1226" />
          <stop offset="100%" stopColor="#381E14" />
        </linearGradient>
      </defs>

      {/* Solid down-right cast shadow */}
      <circle cx="17.8" cy="18.2" r="12.4" fill="#030208" fillOpacity="0.62" />

      {/* 2.5D Physical Coin Thickness Rim */}
      <circle cx="16.4" cy="16.6" r="12.3" fill={`url(#coinEdge-${uid})`} stroke="#2B1608" strokeWidth="0.7" />

      {/* Main Minted Coin Face & Outer Chamfered Bevel */}
      <circle cx="14.8" cy="14.8" r="12.2" fill={`url(#coinRim-${uid})`} stroke="#FFF7ED" strokeOpacity="0.65" strokeWidth="0.6" />

      {/* Milled / Ridged Outer Edge Notches */}
      {MILL_ANGLES.map((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 14.8 + Math.cos(rad) * 10.6;
        const y1 = 14.8 + Math.sin(rad) * 10.6;
        const x2 = 14.8 + Math.cos(rad) * 12.2;
        const y2 = 14.8 + Math.sin(rad) * 12.2;
        const isLit = deg >= 165 || deg <= 15;
        return (
          <line
            key={idx}
            x1={x1.toFixed(2)}
            y1={y1.toFixed(2)}
            x2={x2.toFixed(2)}
            y2={y2.toFixed(2)}
            stroke={isLit ? '#FFF7ED' : '#451A03'}
            strokeOpacity={isLit ? 0.72 : 0.75}
            strokeWidth="1.2"
          />
        );
      })}

      {/* Recessed Inner Face Dish */}
      <circle cx="14.8" cy="14.8" r="9.3" fill={`url(#coinWell-${uid})`} stroke="#04020A" strokeWidth="0.9" />

      {/* Inner Rim Ambient Occlusion Shadow (Top-Left) + Royal Violet Bounce (Bottom-Right) */}
      <path
        d="M6.2 18.4A9.3 9.3 0 0 1 18.4 6.2A8.4 8.4 0 0 0 6.2 18.4Z"
        fill="#020106"
        fillOpacity="0.88"
      />
      <path
        d="M23.2 11.2A9.3 9.3 0 0 1 11.2 23.2A8.4 8.4 0 0 0 23.2 11.2Z"
        fill="#A855F7"
        fillOpacity="0.34"
      />

      {/* Cast Shadow Below Central Embossed Rune */}
      <polygon points="15.8,8.5 21.1,15.8 15.8,23.1 10.5,15.8" fill="#020107" fillOpacity="0.85" />

      {/* Embossed Burnished Gold Rune */}
      <polygon points="14.8,7.3 14.8,14.8 9.4,14.8" fill="#FFF7ED" />
      <polygon points="14.8,7.3 20.2,14.8 14.8,14.8" fill="#FFE2A8" />
      <polygon points="9.4,14.8 14.8,14.8 14.8,22.3" fill="#E0A24A" />
      <polygon points="14.8,14.8 20.2,14.8 14.8,22.3" fill="#7A4A16" />
      <polygon points="14.8,10.6 17.4,14.8 14.8,19 12.2,14.8" fill="#FDE68A" fillOpacity="0.68" />
      <polygon points="14.8,10.6 17.4,14.8 14.8,14.8" fill="#FFFFFF" fillOpacity="0.92" />

      {/* Top-Left Specular Glint */}
      <g className="animate-icon-twinkle">
        <circle cx="9.2" cy="9.2" r="1.25" fill="#FFF7ED" fillOpacity="0.96" />
        <polygon points="9.2,6.8 9.8,8.6 11.6,9.2 9.8,9.8 9.2,11.6 8.6,9.8 6.8,9.2 8.6,8.6" fill="#FFF7ED" fillOpacity="0.82" />
      </g>
    </svg>
  );
};

export const CoreShardIcon = CoreCoinIcon;

/* ------------------------------------------------------------------ */
/* 2. REAL HEATER SHIELD (Rank Crest, Stance Badge, Battle Shield FX) */
/* ------------------------------------------------------------------ */

const CREST_PALETTE: Record<
  string,
  {
    rim0: string;
    rim1: string;
    rim2: string;
    rim3: string;
    field0: string;
    field1: string;
    field2: string;
    accent: string;
    glyphLabel: string;
  }
> = {
  E: {
    rim0: '#F6E8D2',
    rim1: '#8D86A3',
    rim2: '#5B4E73',
    rim3: '#1B1429',
    field0: '#2A2438',
    field1: '#141020',
    field2: '#07050E',
    accent: '#A855F7',
    glyphLabel: 'E',
  },
  D: {
    rim0: '#FEF3C7',
    rim1: '#F59E0B',
    rim2: '#B45309',
    rim3: '#451A03',
    field0: '#451A03',
    field1: '#1F100B',
    field2: '#080506',
    accent: '#FBBF24',
    glyphLabel: 'D',
  },
  C: {
    rim0: '#ECFEFF',
    rim1: '#67E8F9',
    rim2: '#0284C7',
    rim3: '#082F49',
    field0: '#0C4A6E',
    field1: '#0B1D3A',
    field2: '#040814',
    accent: '#67E8F9',
    glyphLabel: 'C',
  },
  B: {
    rim0: '#EDE9FE',
    rim1: '#A78BFA',
    rim2: '#6D28D9',
    rim3: '#2E1065',
    field0: '#3B0764',
    field1: '#1D0E4A',
    field2: '#060314',
    accent: '#C084FC',
    glyphLabel: 'B',
  },
  A: {
    rim0: '#FEF3C7',
    rim1: '#F59E0B',
    rim2: '#DC2626',
    rim3: '#450A0A',
    field0: '#7F1D1D',
    field1: '#310B17',
    field2: '#08020A',
    accent: '#FCA5A5',
    glyphLabel: 'A',
  },
  S: {
    rim0: '#FFFFFF',
    rim1: '#FEF3C7',
    rim2: '#F59E0B',
    rim3: '#1E1B4B',
    field0: '#1E1B4B',
    field1: '#090718',
    field2: '#020206',
    accent: '#FEF3C7',
    glyphLabel: 'S',
  },
  ASCENDED: {
    rim0: '#FFFFFF',
    rim1: '#67E8F9',
    rim2: '#E879F9',
    rim3: '#F59E0B',
    field0: '#31105E',
    field1: '#0B1838',
    field2: '#04020C',
    accent: '#67E8F9',
    glyphLabel: '✦',
  },
};

export const RankCrestShield: React.FC<{ rank: string; className?: string }> = ({
  rank,
  className = 'w-11 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const p = CREST_PALETTE[rank] ?? CREST_PALETTE.E;
  const isBOrHigher = rank === 'B' || rank === 'A' || rank === 'S' || rank === 'ASCENDED';
  const isAOrHigher = rank === 'A' || rank === 'S' || rank === 'ASCENDED';
  const isSOrAscended = rank === 'S' || rank === 'ASCENDED';
  const isAscended = rank === 'ASCENDED';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 48 54" fill="none" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`heaterRim-${uid}`} x1="4" y1="3" x2="44" y2="51" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.rim0} />
            <stop offset="0.32" stopColor={p.rim1} />
            <stop offset="0.7" stopColor={p.rim2} />
            <stop offset="100%" stopColor={p.rim3} />
          </linearGradient>
          <linearGradient id={`heaterField-${uid}`} x1="8" y1="6" x2="40" y2="47" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.field0} />
            <stop offset="0.52" stopColor={p.field1} />
            <stop offset="100%" stopColor={p.field2} />
          </linearGradient>
        </defs>

        {/* Wing/Horn flares for A, S, Ascended */}
        {isAOrHigher && (
          <>
            <polygon points="6,14 1,9 4,21" fill={p.rim1} stroke={p.rim0} strokeWidth="0.7" />
            <polygon points="42,14 47,9 44,21" fill={p.rim2} stroke={p.rim0} strokeWidth="0.7" />
          </>
        )}
        {isSOrAscended && (
          <polygon points="24,0 28,6 24,8 20,6" fill={isAscended ? '#67E8F9' : '#FEF3C7'} />
        )}

        {/* Solid down-right cast shadow */}
        <path
          d="M25.8 4.8C19.6 7.6 12.4 8 7 6.6L8.3 25.8C9.8 37.4 16.6 46.3 25.8 52C35 46.3 41.8 37.4 43.3 25.8L44.6 6.6C39.2 8 32 7.6 25.8 4.8Z"
          fill="#030208"
          fillOpacity="0.62"
        />
        {/* Outer forged metal shield body */}
        <path
          d="M24 3C17.8 5.8 10.6 6.2 5.2 4.8L6.5 24C8 35.6 14.8 44.5 24 50.2C33.2 44.5 40 35.6 41.5 24L42.8 4.8C37.4 6.2 30.2 5.8 24 3Z"
          fill="#0C0915"
          stroke={`url(#heaterRim-${uid})`}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Recessed AO trench & field */}
        <path
          d="M24 6C18.3 8.4 11.8 8.7 7.4 7.6L8.6 23.8C9.9 34.1 16 42 24 46.8C32 42 38.1 34.1 39.4 23.8L40.6 7.6C36.2 8.7 29.7 8.4 24 6Z"
          fill={`url(#heaterField-${uid})`}
          stroke="#04020A"
          strokeWidth="1.4"
        />
        {/* Violet inner core glow + top-left matte bevel highlight */}
        <ellipse cx="24" cy="24" rx="10" ry="12" fill={p.accent} fillOpacity="0.2" />
        <polygon points="8,16 26,6 34,10 10,25" fill="#FFF7ED" fillOpacity="0.14" />
        {/* Orbiting rune dots for B+ */}
        {isBOrHigher && (
          <>
            <circle cx="4.5" cy="27" r="1.5" fill={p.rim1} />
            <circle cx="43.5" cy="27" r="1.5" fill={p.rim2} />
            <circle cx="24" cy="49" r="1.5" fill={p.rim0} />
          </>
        )}
        {/* Riveted corners */}
        <circle cx="10.8" cy="10.5" r="1.35" fill={p.rim0} stroke="#07050E" strokeWidth="0.5" />
        <circle cx="37.2" cy="10.5" r="1.35" fill={p.rim1} stroke="#07050E" strokeWidth="0.5" />
        <circle cx="24" cy="7.6" r="1.4" fill="#FFE2A8" stroke="#07050E" strokeWidth="0.5" />
      </svg>
      <span
        className="rpg-display-font absolute inset-0 z-20 flex items-center justify-center pb-0.5 text-[16px] font-black tracking-tight text-[#FFF4DF]"
        style={{ textShadow: '0 2px 2px rgba(3, 2, 8, 0.94)' }}
      >
        {p.glyphLabel}
      </span>
    </div>
  );
};

export const HeroRankCrestSvg: React.FC<{ rank: string; className?: string }> = ({
  rank,
  className = 'w-20 h-22',
}) => {
  const uid = useId().replace(/:/g, '');
  const p = CREST_PALETTE[rank] ?? CREST_PALETTE.E;
  const isBOrHigher = rank === 'B' || rank === 'A' || rank === 'S' || rank === 'ASCENDED';
  const isAOrHigher = rank === 'A' || rank === 'S' || rank === 'ASCENDED';
  const isSOrAscended = rank === 'S' || rank === 'ASCENDED';
  const isAscended = rank === 'ASCENDED';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 120 128" fill="none" className="relative z-10 w-full h-full animate-icon-float" aria-hidden="true">
        <defs>
          <linearGradient id={`heroMetal-${uid}`} x1="16" y1="8" x2="104" y2="118" gradientUnits="userSpaceOnUse">
            <stop stopColor={p.field0} />
            <stop offset="0.38" stopColor={p.field1} />
            <stop offset="0.8" stopColor={p.field2} />
            <stop offset="1" stopColor="#030308" />
          </linearGradient>
          <linearGradient id={`heroEdge-${uid}`} x1="16" y1="8" x2="104" y2="118" gradientUnits="userSpaceOnUse">
            <stop stopColor={p.rim0} />
            <stop offset="0.32" stopColor={p.rim1} />
            <stop offset="0.68" stopColor={p.rim2} />
            <stop offset="1" stopColor={p.rim3} />
          </linearGradient>
          <radialGradient id={`heroCore-${uid}`} cx="44%" cy="40%" r="54%">
            <stop offset="0%" stopColor={p.accent} stopOpacity="0.68" />
            <stop offset="60%" stopColor={p.rim2} stopOpacity="0.26" />
            <stop offset="100%" stopColor="#070812" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Cast AO shadow polygon */}
        <path
          d="M63 15C47 22 32 23 20 20L23 65C26.5 92.5 42 111.5 63 123C84 111.5 99.5 92.5 103 65L106 20C94 23 79 22 63 15Z"
          fill="#010206"
          fillOpacity="0.92"
        />

        {/* Ascended floating rune crown */}
        {isAscended && (
          <g>
            <polygon points="38,14 48,3 60,11 72,3 82,14 75,18 45,18" fill="#67E8F9" stroke="#FFFFFF" strokeWidth="1.2" />
            <polygon points="60,0 64,6 60,11 56,6" fill="#FEF3C7" />
          </g>
        )}

        {/* Wing / Horn Sigils for A, S, Ascended */}
        {isAOrHigher ? (
          <>
            <path d="M18 32L2 14L9 44L22 50Z" fill={p.rim2} stroke={p.rim0} strokeWidth="1.2" />
            <path d="M102 32L118 14L111 44L98 50Z" fill={p.rim1} stroke={p.rim0} strokeWidth="1.2" />
            <path d="M22 64L6 70L16 88L27 83Z" fill={p.field0} stroke={p.accent} strokeWidth="1.1" />
            <path d="M98 64L114 70L104 88L93 83Z" fill={p.field0} stroke={p.accent} strokeWidth="1.1" />
          </>
        ) : (
          <>
            <path d="M18 34L6 24L11 45L22 51Z" fill={p.field1} stroke={p.rim1} strokeOpacity="0.65" strokeWidth="1.1" />
            <path d="M102 34L114 24L109 45L98 51Z" fill={p.field1} stroke={p.rim2} strokeOpacity="0.65" strokeWidth="1.1" />
          </>
        )}

        {/* S-Rank / Ascended top crest horn jewel */}
        <polygon
          points="60,2 70,15 60,21 50,15"
          fill={isSOrAscended ? p.rim1 : p.field0}
          stroke={p.rim0}
          strokeWidth="1.3"
        />

        {/* Main Shield Armor */}
        <path
          d="M60 12C44 19 29 20 17 17L20 62C23.5 89.5 39 108.5 60 120C81 108.5 96.5 89.5 100 62L103 17C91 20 76 19 60 12Z"
          fill={`url(#heroMetal-${uid})`}
          stroke={`url(#heroEdge-${uid})`}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M60 22C47 27.5 34.5 28.5 26 26.5L28.5 61C31.5 83.2 43.8 98.4 60 107.6C76.2 98.4 88.5 83.2 91.5 61L94 26.5C85.5 28.5 73 27.5 60 22Z"
          fill={`url(#heroCore-${uid})`}
          stroke={p.accent}
          strokeOpacity="0.72"
          strokeWidth="1.4"
        />
        <polygon points="24,42 74,21 90,29 27,64" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M27 48L39 54L34 62M93 58L82 54L86 45M60 107V91L54 84" stroke={p.rim0} strokeOpacity="0.45" strokeWidth="1.3" />

        {/* Orbiting Rune Dots for B+ */}
        {isBOrHigher && (
          <>
            <circle cx="9" cy="56" r="2.6" fill={p.accent} />
            <circle cx="111" cy="56" r="2.6" fill={p.rim1} />
            <circle cx="34" cy="112" r="2.3" fill={p.rim2} />
            <circle cx="86" cy="112" r="2.3" fill={p.rim0} />
          </>
        )}

        <circle cx="31" cy="31" r="2.2" fill={p.rim0} />
        <circle cx="89" cy="31" r="2.2" fill={p.rim0} />
        <circle cx="60" cy="23" r="2.4" fill={p.accent} />
      </svg>
      <span className="rpg-engraved-title absolute inset-0 z-20 flex items-center justify-center pt-1 text-[32px] font-black tracking-tight text-[#F8FAFC]">
        {p.glyphLabel}
      </span>
    </div>
  );
};

export const ShieldBarrierFxSvg: React.FC<{ tint?: 'cyan' | 'gold'; className?: string }> = ({
  tint = 'cyan',
  className = 'w-16 h-18',
}) => {
  const rim = tint === 'gold' ? '#FDE68A' : '#67E8F9';
  const mid = tint === 'gold' ? '#F59E0B' : '#06B6D4';
  const dark = tint === 'gold' ? '#78350F' : '#083344';
  return (
    <svg viewBox="0 0 64 72" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 3C23 7.5 13 8 5 6L7.5 32.5C9.5 48.5 19.2 60.5 32 68.5C44.8 60.5 54.5 48.5 56.5 32.5L59 6C51 8 41 7.5 32 3Z"
        fill={dark}
        fillOpacity="0.72"
        stroke={rim}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 8C24.5 11.5 16 12 10 10.5L12 31.8C13.6 44.5 21.5 54.5 32 61.5C42.5 54.5 50.4 44.5 52 31.8L54 10.5C48 12 39.5 11.5 32 8Z"
        fill={mid}
        fillOpacity="0.34"
      />
      <polygon points="32,14 42,20 42,32 32,38 22,32 22,20" fill={rim} fillOpacity="0.28" stroke={rim} strokeOpacity="0.75" strokeWidth="1" />
      <polygon points="21,33 31,39 31,50 21,55 13,44" fill={mid} fillOpacity="0.28" stroke={rim} strokeOpacity="0.55" strokeWidth="0.9" />
      <polygon points="43,33 51,44 43,55 33,50 33,39" fill={mid} fillOpacity="0.28" stroke={rim} strokeOpacity="0.55" strokeWidth="0.9" />
      <polygon points="10,16 32,8 40,12 12,26" fill="#FFFFFF" fillOpacity="0.34" />
      <polygon points="32,20 39,28 32,40 25,28" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 3. REAL CROSSED GREATSWORDS & TACTICAL EMBLEMS                     */
/* ------------------------------------------------------------------ */

export const ArenaDuelEmblem: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="gsSteelCrimson" x1="6" y1="6" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="0.32" stopColor="#D6CFC7" />
        <stop offset="0.72" stopColor="#DC2626" />
        <stop offset="100%" stopColor="#450A0A" />
      </linearGradient>
      <linearGradient id="gsSteelBronze" x1="38" y1="6" x2="8" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="0.35" stopColor="#FFE2A8" />
        <stop offset="0.72" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#2E1065" />
      </linearGradient>
    </defs>
    {/* Solid offset cast shadow */}
    <path d="M8 7L14.5 8.8L33.5 27.8L29.5 31.8L10.5 12.8L8 7Z" fill="#030208" fillOpacity="0.6" />
    <path d="M40 7L33.5 8.8L14.5 27.8L18.5 31.8L37.5 12.8L40 7Z" fill="#030208" fillOpacity="0.6" />

    <circle cx="22" cy="22" r="16.5" fill="#450A0A" fillOpacity="0.28" stroke="#E0A24A" strokeOpacity="0.48" strokeWidth="1.2" />
    {/* Serrated Crimson Greatsword */}
    <path
      d="M6 5L12.5 6.8L14 9.5L16.2 9.2L17.8 13.2L20 12.8L31.5 25.8L27.5 29.8L8.5 10.8L6 5Z"
      fill="url(#gsSteelCrimson)"
      stroke="#FFE2A8"
      strokeWidth="0.95"
      strokeLinejoin="round"
    />
    <path d="M11 10L27.5 26.5" stroke="#450A0A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M24 32.5C27 29.5 31 25.5 34 22.5L35 24.5L26 33.5Z" fill="#E0A24A" stroke="#FFF7ED" strokeWidth="0.85" />
    <path d="M30.5 29.5L36.5 35.5" stroke="#7A4A16" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="37.5,34.5 40,37 37.5,39.5 35,37" fill="#FFE2A8" stroke="#7A4A16" strokeWidth="0.8" />

    {/* Serrated Violet-Bronze Greatsword */}
    <path
      d="M38 5L31.5 6.8L30 9.5L27.8 9.2L26.2 13.2L24 12.8L12.5 25.8L16.5 29.8L35.5 10.8L38 5Z"
      fill="url(#gsSteelBronze)"
      stroke="#FFF7ED"
      strokeWidth="0.95"
      strokeLinejoin="round"
    />
    <path d="M33 10L16.5 26.5" stroke="#2E1065" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M20 32.5C17 29.5 13 25.5 10 22.5L9 24.5L18 33.5Z" fill="#E0A24A" stroke="#FFF7ED" strokeWidth="0.85" />
    <path d="M13.5 29.5L7.5 35.5" stroke="#4C1D95" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="6.5,34.5 9,37 6.5,39.5 4,37" fill="#F0ABFC" stroke="#4C1D95" strokeWidth="0.8" />
    <path d="M22 12L23.7 17.3L29 19L23.7 20.7L22 26L20.3 20.7L15 19L20.3 17.3L22 12Z" fill="#FFF7ED" />
  </svg>
);

export const ArenaShieldSwordsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 5C12 6.8 8 7 5.5 6L6.5 16C7.5 21.8 11 26 16 28.8C21 26 24.5 21.8 25.5 16L26.5 6C24 7 20 6.8 16 5Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M5 4L24 23M20 25L26 19M22 22L27 27" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M27 4L8 23M12 25L6 19M10 22L5 27" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="16" cy="15.5" r="2.2" fill="currentColor" />
  </svg>
);

export const StrikeSwordIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="strikeBlade" x1="6" y1="4" x2="25" y2="25" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="0.45" stopColor="#FCA5A5" />
        <stop offset="100%" stopColor="#EF4444" />
      </linearGradient>
    </defs>
    <path d="M5 20C9 26 18 28 27 22" stroke="#FCA5A5" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M25 4L19.5 6.2L9.5 16.2L13.5 20.2L23.5 10.2L25 4Z"
      fill="url(#strikeBlade)"
      stroke="#FEF2F2"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path d="M21.5 7.5L12.5 16.5" stroke="#7F1D1D" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M8 15L15 22L13.5 23.5L6.5 16.5Z" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="0.8" />
    <path d="M10.5 19.5L5.5 24.5" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
    <polygon points="4.5,23.5 6.5,25.5 4.5,27.5 2.5,25.5" fill="#FDE68A" />
  </svg>
);

export const GuardShieldIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="guardHeater" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#67E8F9" />
        <stop offset="0.5" stopColor="#0891B2" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
    </defs>
    <g transform="rotate(-6 16 16)">
      <path
        d="M16 4C11.8 6.2 7.5 6.5 5 5.4L6 16.2C7 22.8 10.8 27.2 16 30C21.2 27.2 25 22.8 26 16.2L27 5.4C24.5 6.5 20.2 6.2 16 4Z"
        fill="url(#guardHeater)"
        fillOpacity="0.34"
        stroke="#67E8F9"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M16 8C12.8 9.6 9.8 9.8 8 9L8.8 16C9.6 20.8 12.4 24 16 26C19.6 24 22.4 20.8 23.2 16L24 9C22.2 9.8 19.2 9.6 16 8Z"
        fill="#082F49"
        stroke="#A5F3FC"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      <polygon points="16,12 19.5,16.5 16,21.5 12.5,16.5" fill="#67E8F9" fillOpacity="0.72" />
    </g>
  </svg>
);

export const ChannelEyeIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <polygon points="16,1 20,7 27,5 25,12 31,16 25,20 27,27 20,25 16,31 12,25 5,27 7,20 1,16 7,12 5,5 12,7" fill="#4C1D95" fillOpacity="0.55" />
    <path
      d="M4 16C7.8 9.8 11.8 7.5 16 7.5C20.2 7.5 24.2 9.8 28 16C24.2 22.2 20.2 24.5 16 24.5C11.8 24.5 7.8 22.2 4 16Z"
      fill="#2E1065"
      stroke="#DDD6FE"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="16" r="5" fill="#8B5CF6" />
    <circle cx="16" cy="16" r="3" fill="#06B6D4" />
    <polygon points="16,12 18,16 16,20 14,16" fill="#F8FAFC" />
  </svg>
);

export const SpecialIcon: React.FC<{ special: CardSpecial; className?: string }> = ({
  special,
  className = 'w-6 h-6',
}) => {
  switch (special) {
    case 'Heal':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12.5" fill="#064E3B" fillOpacity="0.5" stroke="#34D399" strokeWidth="1.6" />
          <path d="M16 8L19 13L24 16L19 19L16 24L13 19L8 16L13 13L16 8Z" fill="#6EE7B7" stroke="#ECFEFF" strokeWidth="1" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'Shield':
      return <ShieldBarrierFxSvg tint="cyan" className={className} />;
    case 'Double Attack':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 23C10 27 21 26 27 19" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8 6L13 7.5L23 17.5L20 20.5L10 10.5L8 6Z" fill="#FCA5A5" stroke="#FFF" strokeWidth="0.9" />
          <path d="M24 6L19 7.5L9 17.5L12 20.5L22 10.5L24 6Z" fill="#C4B5FD" stroke="#FFF" strokeWidth="0.9" />
          <polygon points="16,12 18,16 16,20 14,16" fill="#FDE68A" />
        </svg>
      );
    case 'Steal':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#2E1065" fillOpacity="0.6" stroke="#C4B5FD" strokeWidth="1.4" />
          <path d="M8 21C11 12 20 12 23 8" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="24,6 25,13 19,10" fill="#67E8F9" />
          <circle cx="10" cy="21" r="3.2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
        </svg>
      );
    case 'Pierce':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <polygon points="17,5 23,16 17,27 20,16" fill="#06B6D4" fillOpacity="0.55" />
          <polygon points="3,14 21,14 21,18 3,18" fill="#DC2626" />
          <polygon points="29,16 19,10 22,16 19,22" fill="#FCA5A5" />
          <polygon points="27,16 21,13 21,19" fill="#FFFFFF" />
        </svg>
      );
    case 'Drain':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#3B0764" fillOpacity="0.6" stroke="#A78BFA" strokeWidth="1.5" />
          <path d="M7 10C12 10 14 14 16 16C18 18 20 22 25 22" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M25 10C20 10 18 14 16 16C14 18 12 22 7 22" stroke="#8B5CF6" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="16" r="3.4" fill="#05060C" stroke="#E9D5FF" strokeWidth="1.4" />
        </svg>
      );
  }
};

export const InsightGemIcon: React.FC<{ filled: boolean; className?: string }> = ({
  filled,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Cast shadow */}
    <polygon points="13,3.5 21.5,13 13,22.5 4.5,13" fill="#020106" fillOpacity="0.65" />
    {/* Outer faceted cut gem */}
    <polygon
      points="12,2 20.5,12 12,22 3.5,12"
      fill={filled ? '#4C1D95' : '#080611'}
      stroke={filled ? '#F0ABFC' : '#3C3454'}
      strokeWidth="1.3"
    />
    {filled ? (
      <>
        <polygon points="12,2 12,12 3.5,12" fill="#E9D5FF" fillOpacity="0.92" />
        <polygon points="12,2 20.5,12 12,12" fill="#A855F7" />
        <polygon points="12,12 20.5,12 12,22" fill="#3B0764" />
        <polygon points="12,6.2 16.6,12 12,17.8 7.4,12" fill="#F0ABFC" fillOpacity="0.72" />
        <circle cx="11.2" cy="10.8" r="1.8" fill="#FFF7ED" />
      </>
    ) : (
      <>
        {/* Hollow dark glass interior */}
        <polygon points="12,5.5 17.2,12 12,18.5 6.8,12" fill="#04020A" stroke="#28213B" strokeWidth="0.9" />
        <path d="M7.5 11.5L12 6.2" stroke="#6E658C" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const CrimsonGateSigil: React.FC<IconProps> = ({ className = 'w-56 h-56' }) => (
  <svg viewBox="0 0 220 220" fill="none" className={`${className} animate-sigil-spin opacity-80`} aria-hidden="true">
    <circle cx="110" cy="110" r="104" stroke="#06B6D4" strokeOpacity="0.28" strokeWidth="1.4" />
    <circle cx="110" cy="110" r="90" stroke="#EF4444" strokeOpacity="0.24" strokeWidth="1.6" />
    <circle cx="110" cy="110" r="64" stroke="#A78BFA" strokeOpacity="0.28" strokeWidth="1.2" />
    <polygon points="110,24 184,152 36,152" stroke="#8B5CF6" strokeOpacity="0.26" strokeWidth="1.2" />
    <polygon points="110,196 184,68 36,68" stroke="#EF4444" strokeOpacity="0.22" strokeWidth="1.2" />
    <ellipse cx="110" cy="110" rx="18" ry="34" fill="#EF4444" fillOpacity="0.14" stroke="#EF4444" strokeOpacity="0.4" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* 4. RICH 2D SHADED BASE ORB EMBLEMS (NO BLUR, LAYERED LIGHT & AO)    */
/* ------------------------------------------------------------------ */

export const ShadowDeckEmblem: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="orbDeckFront" x1="11" y1="7" x2="25" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3D266B" />
        <stop offset="0.52" stopColor="#1B1133" />
        <stop offset="100%" stopColor="#07050E" />
      </linearGradient>
    </defs>
    {/* Cast shadow polygon underneath stack */}
    <polygon points="8,13 29,9 33,28 11,33" fill="#030208" fillOpacity="0.62" />
    {/* Back card left */}
    <g transform="rotate(-13 12 18)">
      <rect x="5" y="9" width="14" height="19" rx="2.5" fill="#141020" stroke="#7C3AED" strokeWidth="1.1" />
      <path d="M6.5 10.5H17.5" stroke="#FFE2A8" strokeOpacity="0.45" strokeWidth="1" />
    </g>
    {/* Back card right */}
    <g transform="rotate(11 24 18)">
      <rect x="17" y="8" width="14" height="19" rx="2.5" fill="#1E1436" stroke="#A855F7" strokeWidth="1.1" />
      <path d="M18.5 9.5H29.5" stroke="#F0ABFC" strokeOpacity="0.45" strokeWidth="1" />
    </g>
    {/* Center foreground card */}
    <rect x="10.5" y="6.5" width="15" height="23" rx="3" fill="url(#orbDeckFront)" stroke="#FFE2A8" strokeOpacity="0.86" strokeWidth="1.2" />
    <path d="M12.5 8.2H23.5" stroke="#FFF7ED" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
    {/* Faceted central shadow crystal */}
    <g className="animate-icon-twinkle">
      <polygon points="18,12 22,18 18,24 14,18" fill="#6D28D9" stroke="#F0ABFC" strokeWidth="0.9" />
      <polygon points="18,12 18,18 14,18" fill="#FFF7ED" />
      <polygon points="18,12 22,18 18,18" fill="#F0ABFC" fillOpacity="0.88" />
      <polygon points="18,18 22,18 18,24" fill="#3B0764" />
      <circle cx="18" cy="18" r="1.25" fill="#FFF7ED" />
    </g>
  </svg>
);

export const SummonPackEmblem: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="orbPackBody" x1="7" y1="4" x2="29" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B2314" />
        <stop offset="0.48" stopColor="#1B1228" />
        <stop offset="100%" stopColor="#07050E" />
      </linearGradient>
      <linearGradient id="orbPackGold" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="0.45" stopColor="#E0A24A" />
        <stop offset="100%" stopColor="#7A4A16" />
      </linearGradient>
    </defs>
    {/* Cast AO shadow */}
    <rect x="8.5" y="6.5" width="21.5" height="27.5" rx="3" fill="#030208" fillOpacity="0.62" />
    {/* Pack body */}
    <path d="M9 4H27L29 8V28L27 32H9L7 28V8L9 4Z" fill="url(#orbPackBody)" stroke="url(#orbPackGold)" strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="8,4.5 28,4.5 28.5,8.5 7.5,8.5" fill="#E0A24A" fillOpacity="0.24" />
    <path d="M8 8.5H28M8 27.5H28" stroke="#FFE2A8" strokeOpacity="0.72" strokeWidth="1.1" />
    <polygon points="7.5,10.5 28.5,23 28.5,25 7.5,12.5" fill="url(#orbPackGold)" fillOpacity="0.92" />
    <polygon points="28.5,10.5 7.5,23 7.5,25 28.5,12.5" fill="url(#orbPackGold)" fillOpacity="0.82" />
    {/* Central padlock seal diamond */}
    <polygon points="18,12 24,18 18,24 12,18" fill="#451A03" stroke="#FFF7ED" strokeWidth="1.15" />
    <polygon points="18,12 18,18 12,18" fill="#FFE2A8" fillOpacity="0.92" />
    <polygon points="18,18 24,18 18,24" fill="#7A4A16" />
    <circle cx="18" cy="18" r="1.8" fill="#FFF7ED" />
  </svg>
);

export const SkillsConstellationEmblem: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="orbStarGrad" x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7ED" />
        <stop offset="0.35" stopColor="#FFE2A8" />
        <stop offset="0.72" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#4C1D95" />
      </linearGradient>
    </defs>
    <circle cx="17.5" cy="17.5" r="12.2" fill="#030208" fillOpacity="0.62" />
    <circle cx="16" cy="16" r="12.2" fill="#110C20" stroke="#A855F7" strokeOpacity="0.65" strokeWidth="1.2" />
    <polygon points="16,4.2 25.8,21.2 6.2,21.2" stroke="#E0A24A" strokeOpacity="0.62" strokeWidth="1.1" />
    <polygon points="16,27.8 25.8,10.8 6.2,10.8" stroke="#A855F7" strokeOpacity="0.62" strokeWidth="1.1" />
    {/* Cast shadow under arcane star */}
    <polygon points="17.2,6.8 19.8,14.7 27.5,17.2 19.8,19.8 17.2,27.5 14.7,19.8 6.8,17.2 14.7,14.7" fill="#030208" fillOpacity="0.75" />
    <path d="M16 5.5L18.6 13.4L26.5 16L18.6 18.6L16 26.5L13.4 18.6L5.5 16L13.4 13.4L16 5.5Z" fill="url(#orbStarGrad)" stroke="#FFF7ED" strokeWidth="0.9" />
    <polygon points="16,5.5 16,16 13.4,13.4" fill="#FFF7ED" fillOpacity="0.92" />
    <polygon points="16,16 26.5,16 18.6,18.6" fill="#4C1D95" fillOpacity="0.88" />
    <circle cx="16" cy="16" r="2" fill="#FFF7ED" />
  </svg>
);

export const QuestsBurningScrollEmblem: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="orbScrollParch" x1="7" y1="6" x2="25" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B2B20" />
        <stop offset="0.55" stopColor="#22171B" />
        <stop offset="100%" stopColor="#0E0914" />
      </linearGradient>
    </defs>
    {/* Cast shadow */}
    <polygon points="9.5,6.5 26.5,6.5 26.5,26.5 21,29 8.5,29" fill="#030208" fillOpacity="0.62" />
    {/* Scroll parchment body */}
    <path d="M8 6H24L25 10L23.5 14L25 18L23 24L20 26H8L7 22L8.5 16L7 10L8 6Z" fill="url(#orbScrollParch)" stroke="#E0A24A" strokeWidth="1.25" strokeLinejoin="round" />
    <polygon points="8.5,7 19,7 11,18 8.5,16" fill="#FFE2A8" fillOpacity="0.14" />
    {/* Top & bottom bronze/iron scroll rods */}
    <rect x="6" y="4" width="20" height="3.2" rx="1.4" fill="#2A2438" stroke="#FFE2A8" strokeWidth="1" />
    <rect x="6" y="25" width="18" height="3.2" rx="1.4" fill="#2A2438" stroke="#E0A24A" strokeWidth="1" />
    {/* Warm gold rune lines */}
    <path d="M11 11.5H20M11 15.5H18M11 19.5H15.5" stroke="#FFE2A8" strokeWidth="1.5" strokeLinecap="round" />
    {/* Burning crimson wax seal + ember flame */}
    <polygon points="19.5,14.5 22.5,18.5 21,22 18,22 16.5,18.5" fill="#EA580C" fillOpacity="0.88" />
    <circle cx="19.5" cy="20.2" r="2.4" fill="#DC2626" stroke="#FFF7ED" strokeWidth="0.9" />
    <circle cx="19" cy="19.5" r="0.8" fill="#FFF7ED" />
  </svg>
);

export const BaseCitadelIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M4 25H26M6 22H24" stroke="#030208" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M3 24H25M5 21H23" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M6 21V11L8 9V6L10.5 7.5V12H8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M22 21V11L20 9V6L17.5 7.5V12H20" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M10.5 21V13.5L14 10L17.5 13.5V21" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="14,3 16.5,6 14,8.5 11.5,6" fill="currentColor" fillOpacity="0.92" />
    <ellipse cx="14" cy="17" rx="1.8" ry="3" fill="currentColor" fillOpacity="0.55" stroke="currentColor" strokeWidth="1.1" />
  </svg>
);

export const DeckTarotIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="6" width="11" height="16" rx="2" transform="rotate(-10 4 6)" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
    <rect x="13" y="5" width="11" height="16" rx="2" transform="rotate(9 13 5)" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
    <rect x="8.5" y="5.5" width="12" height="18" rx="2" fill="#120E1D" stroke="currentColor" strokeWidth="1.6" />
    <path d="M11 14.5C12.3 12.7 13.3 12 14.5 12C15.7 12 16.7 12.7 18 14.5C16.7 16.3 15.7 17 14.5 17C13.3 17 12.3 16.3 11 14.5Z" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="14.5" cy="14.5" r="1.5" fill="currentColor" />
  </svg>
);

export const ProfileMonarchMaskIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M14 2.5L22.5 8.5L24 19L19.5 24.5H8.5L4 19L5.5 8.5L14 2.5Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="14,5 16.5,8.5 14,11.5 11.5,8.5" fill="currentColor" />
    <path d="M7.5 12.5L14 14.5L20.5 12.5L18.5 21.5L14 23.5L9.5 21.5L7.5 12.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M10 15.5L12.5 16.2M18 15.5L15.5 16.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const GearIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M11.2 3.5H14.8L15.5 6.2C16.2 6.4 16.9 6.8 17.5 7.3L20.1 6.2L22 9.3L19.8 11.1C20 11.7 20.1 12.3 20.1 13C20.1 13.7 20 14.3 19.8 14.9L22 16.7L20.1 19.8L17.5 18.7C16.9 19.2 16.2 19.6 15.5 19.8L14.8 22.5H11.2L10.5 19.8C9.8 19.6 9.1 19.2 8.5 18.7L5.9 19.8L4 16.7L6.2 14.9C6 14.3 5.9 13.7 5.9 13C5.9 12.3 6 11.7 6.2 11.1L4 9.3L5.9 6.2L8.5 7.3C9.1 6.8 9.8 6.4 10.5 6.2L11.2 3.5Z"
      fill="#030208"
      fillOpacity="0.6"
    />
    <path
      d="M10.2 2.5H13.8L14.5 5.2C15.2 5.4 15.9 5.8 16.5 6.3L19.1 5.2L21 8.3L18.8 10.1C19 10.7 19.1 11.3 19.1 12C19.1 12.7 19 13.3 18.8 13.9L21 15.7L19.1 18.8L16.5 17.7C15.9 18.2 15.2 18.6 14.5 18.8L13.8 21.5H10.2L9.5 18.8C8.8 18.6 8.1 18.2 7.5 17.7L4.9 18.8L3 15.7L5.2 13.9C5 13.3 4.9 12.7 4.9 12C4.9 11.3 5 10.7 5.2 10.1L3 8.3L4.9 5.2L7.5 6.3C8.1 5.8 8.8 5.4 9.5 5.2L10.2 2.5Z"
      fill="#2A2438"
      stroke="#FFE2A8"
      strokeOpacity="0.8"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="3.4" fill="#0A0714" stroke="#E0A24A" strokeWidth="1.2" />
    <circle cx="12" cy="12" r="1.2" fill="#FFF7ED" />
  </svg>
);

export const CloseRuneIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <polygon points="12,2.5 21.5,12 12,21.5 2.5,12" fill="#080B14" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" />
    <path d="M8.8 8.8L15.2 15.2M15.2 8.8L8.8 15.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
  </svg>
);

export const CheckRuneIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <polygon points="10,1.5 18.5,10 10,18.5 1.5,10" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.2" />
    <path d="M6.2 10.2L8.8 12.8L13.8 7.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StanceAggressiveIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <StrikeSwordIcon className={className} />
);

export const StanceDefensiveIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <GuardShieldIcon className={className} />
);

export const StanceBalancedIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <ChannelEyeIcon className={className} />
);

export const LockedRunePadlockIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" stroke="currentColor" strokeWidth="1.7" />
    <rect x="5" y="11" width="14" height="10" rx="1.5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="12,13.5 14,16 12,18.5 10,16" fill="currentColor" />
  </svg>
);

export const WorldAstralBackdrop: React.FC<IconProps> = ({ className = 'w-[420px] h-[420px]' }) => (
  <svg viewBox="0 0 400 400" fill="none" className={className} aria-hidden="true">
    <circle cx="200" cy="200" r="190" stroke="#8B5CF6" strokeOpacity="0.16" strokeWidth="1.4" />
    <circle cx="200" cy="200" r="165" stroke="#06B6D4" strokeOpacity="0.12" strokeWidth="1.1" />
    <circle cx="200" cy="200" r="132" stroke="#8B5CF6" strokeOpacity="0.18" strokeWidth="1.6" />
    <polygon points="200,26 350,286 50,286" stroke="#8B5CF6" strokeOpacity="0.13" strokeWidth="1.1" />
    <polygon points="200,374 350,114 50,114" stroke="#06B6D4" strokeOpacity="0.11" strokeWidth="1.1" />
  </svg>
);

export const MonolithHorizonSvg: React.FC<IconProps> = ({ className = 'w-full h-56' }) => (
  <svg viewBox="0 0 430 220" preserveAspectRatio="none" fill="none" className={className} aria-hidden="true">
    <path
      d="M0 220V145L28 110L48 135V72L76 34L98 78V152L134 128L156 158V88L182 52L204 94V156L228 140L256 76L284 42L308 92V150L342 122L364 148V64L394 26L416 74V138L430 124V220H0Z"
      fill="#161436"
      fillOpacity="0.35"
    />
    <path d="M76 34V185M182 52V188M284 42V186M394 26V182" stroke="#06B6D4" strokeOpacity="0.16" strokeWidth="1" />
  </svg>
);

export const VexBossCrestSvg: React.FC<IconProps> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="vexAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#EF4444" stopOpacity="0.55" />
        <stop offset="65%" stopColor="#7F1D1D" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#07070D" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="vexCloak" x1="30" y1="22" x2="90" y2="104" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4A0E1B" />
        <stop offset="0.5" stopColor="#1D0A16" />
        <stop offset="1" stopColor="#07070D" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="54" fill="url(#vexAura)" />
    <path d="M60 8A52 52 0 0 1 108 44L102 47A46 46 0 0 0 60 14Z" fill="#F59E0B" fillOpacity="0.55" />
    <path d="M60 8A52 52 0 0 0 12 44L18 47A46 46 0 0 1 60 14Z" fill="#EF4444" fillOpacity="0.6" />
    <path d="M60 112A52 52 0 0 1 16 82L22 79A46 46 0 0 0 60 106Z" fill="#EF4444" fillOpacity="0.5" />
    <path d="M60 112A52 52 0 0 0 104 82L98 79A46 46 0 0 1 60 106Z" fill="#F59E0B" fillOpacity="0.5" />
    <path d="M60 16L90 40L98 92L76 106H44L22 92L30 40L60 16Z" fill="url(#vexCloak)" stroke="#F59E0B" strokeOpacity="0.72" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M36 56L60 44L84 56L75 88L60 98L45 88L36 56Z" fill="#0A0610" stroke="#EF4444" strokeWidth="1.6" />
    <polygon points="18,44 35,52 26,68" fill="#F59E0B" fillOpacity="0.85" />
    <polygon points="102,44 85,52 94,68" fill="#F59E0B" fillOpacity="0.85" />
    <path d="M44 63L55 67L46 70Z" fill="#FCA5A5" />
    <path d="M76 63L65 67L74 70Z" fill="#FCA5A5" />
    <path d="M60 26L66 37L60 46L54 37L60 26Z" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
  </svg>
);

export const CardRarityGem: React.FC<{ rarity: CardRarity; className?: string }> = ({
  rarity,
  className = 'w-3.5 h-3.5',
}) => {
  const colors: Record<CardRarity, { fill: string; stroke: string; core: string }> = {
    COMMON: { fill: '#475569', stroke: '#CBD5E1', core: '#E2E8F0' },
    RARE: { fill: '#0284C7', stroke: '#67E8F9', core: '#ECFEFF' },
    MYTHIC: { fill: '#7C3AED', stroke: '#FDE68A', core: '#F3E8FF' },
    EPIC: { fill: '#7C3AED', stroke: '#DDD6FE', core: '#F5F3FF' },
    LEGENDARY: { fill: '#D97706', stroke: '#FEF3C7', core: '#FFFBEB' },
    SHADOW: { fill: '#18181B', stroke: '#F4F4F5', core: '#FFFFFF' },
  };
  const c = colors[rarity];
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      {(rarity === 'LEGENDARY' || rarity === 'MYTHIC') && (
        <path
          d="M8 0.5V2.5M8 13.5V15.5M0.5 8H2.5M13.5 8H15.5"
          stroke="#FDE68A"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
      <polygon points="8,1.5 14,8 8,14.5 2,8" fill={c.fill} stroke={c.stroke} strokeWidth="1.2" />
      <polygon points="8,4.2 11.2,8 8,11.8 4.8,8" fill={c.core} fillOpacity="0.88" />
    </svg>
  );
};

export type CardArchetype = 'knight' | 'hound' | 'shadow' | 'guardian' | 'arcane' | 'reaver';

export function resolveCardArchetype(name: string, special: CardSpecial, _rarity?: CardRarity): CardArchetype {
  const lower = name.toLowerCase().replace(/^shadow\s+/, '');
  if (
    lower.includes('igris') ||
    lower.includes('sovereign') ||
    lower.includes('knight') ||
    lower.includes('blade') ||
    lower.includes('lancer') ||
    lower.includes('halberd') ||
    lower.includes('cleaver') ||
    lower.includes('executioner')
  ) {
    return 'knight';
  }
  if (lower.includes('wolf') || lower.includes('cerberus') || lower.includes('fang')) return 'hound';
  if (lower.includes('reaver') || lower.includes('leech')) return 'reaver';
  if (
    special === 'Shield' ||
    lower.includes('tank') ||
    lower.includes('ruler') ||
    lower.includes('aegis') ||
    lower.includes('ward') ||
    lower.includes('bastion') ||
    lower.includes('sentinel') ||
    lower.includes('rampart') ||
    lower.includes('guardian')
  ) {
    return 'guardian';
  }
  if (
    special === 'Heal' ||
    special === 'Drain' ||
    special === 'Steal' ||
    lower.includes('elixir') ||
    lower.includes('pulse') ||
    lower.includes('syphon') ||
    lower.includes('siphon') ||
    lower.includes('altar') ||
    lower.includes('binder') ||
    lower.includes('extraction')
  ) {
    return 'arcane';
  }
  return 'knight';
}

export const CardArchetypeArt: React.FC<{
  name: string;
  special: CardSpecial;
  rarity: CardRarity;
  className?: string;
}> = ({ name, special, rarity, className = 'w-full h-full' }) => {
  const archetype = resolveCardArchetype(name, special, rarity);
  const isShadow = rarity === 'SHADOW';
  const isHeal = special === 'Heal';
  const reactUid = useId().replace(/:/g, '');
  const uid = `${archetype}-${isShadow ? 'mono' : isHeal ? 'heal' : 'std'}-${reactUid}`;

  // Pure black-and-white / greyscale monochrome tokens when SHADOW
  const ink = isShadow ? '#030305' : '#06040D';
  const eyeOuter = isShadow ? '#FFFFFF' : undefined;
  const eyeHollow = '#050507';

  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sky-${uid}`} cx="50%" cy="38%" r="68%">
          <stop
            offset="0%"
            stopColor={
              isShadow
                ? '#71717A'
                : archetype === 'hound' || archetype === 'reaver'
                  ? '#F97316'
                  : archetype === 'guardian'
                    ? '#06B6D4'
                    : archetype === 'arcane'
                      ? isHeal
                        ? '#10B981'
                        : '#8B5CF6'
                      : '#DC2626'
            }
            stopOpacity={isShadow ? '0.58' : '0.72'}
          />
          <stop
            offset="48%"
            stopColor={
              isShadow
                ? '#18181B'
                : archetype === 'hound' || archetype === 'reaver'
                  ? '#7F1D1D'
                  : archetype === 'guardian'
                    ? '#0E7490'
                    : archetype === 'arcane'
                      ? isHeal
                        ? '#065F46'
                        : '#3B0764'
                      : '#450A0A'
            }
            stopOpacity={isShadow ? '0.84' : '0.68'}
          />
          <stop offset="100%" stopColor={isShadow ? '#020203' : '#04050B'} stopOpacity="1" />
        </radialGradient>

        <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="120" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isShadow ? '#F4F4F5' : '#E2E8F0'} />
          <stop offset="45%" stopColor={isShadow ? '#71717A' : '#475569'} />
          <stop offset="100%" stopColor={isShadow ? '#18181B' : '#0F172A'} />
        </linearGradient>

        <linearGradient id={`crimson-${uid}`} x1="60" y1="8" x2="60" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isShadow ? '#E4E4E7' : '#FCA5A5'} />
          <stop offset="35%" stopColor={isShadow ? '#52525B' : '#DC2626'} />
          <stop offset="100%" stopColor={isShadow ? '#18181B' : '#450A0A'} />
        </linearGradient>

        <linearGradient id={`gold-${uid}`} x1="20" y1="10" x2="100" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isShadow ? '#F4F4F5' : '#FEF3C7'} />
          <stop offset="48%" stopColor={isShadow ? '#A1A1AA' : '#F59E0B'} />
          <stop offset="100%" stopColor={isShadow ? '#27272A' : '#78350F'} />
        </linearGradient>

        <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="120" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isShadow ? '0.14' : '0.2'} />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor={isShadow ? '#D4D4D8' : '#A78BFA'} stopOpacity="0.14" />
        </linearGradient>
      </defs>

      <rect width="120" height="96" fill={`url(#sky-${uid})`} />
      {/* Dynamic cel-shaded radial burst beams */}
      <polygon points="60,46 0,6 22,0" fill="#FFFFFF" fillOpacity="0.1" />
      <polygon points="60,46 120,6 98,0" fill="#FFFFFF" fillOpacity="0.1" />
      <polygon points="60,46 0,58 0,38" fill="#FFFFFF" fillOpacity="0.08" />
      <polygon points="60,46 120,58 120,38" fill="#FFFFFF" fillOpacity="0.08" />
      <polygon
        points="0,96 0,66 16,52 28,62 44,40 58,56 76,38 92,58 106,46 120,60 120,96"
        fill={isShadow ? '#09090B' : '#090712'}
        fillOpacity="0.92"
      />
      <polygon points="0,96 0,76 26,64 52,78 82,62 120,76 120,96" fill="#040406" />

      {/* Smoky Black Aura Plumes behind Shadow Silhouettes */}
      {isShadow && (
        <>
          <path
            d="M10 88C8 56 26 42 14 14C28 24 34 46 28 72L42 94H10Z"
            fill="#000000"
            fillOpacity="0.72"
            stroke="#A1A1AA"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <path
            d="M110 88C112 56 94 42 106 14C92 24 86 46 92 72L78 94H110Z"
            fill="#000000"
            fillOpacity="0.72"
            stroke="#A1A1AA"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </>
      )}

      {archetype === 'knight' && (
        <>
          <circle cx="60" cy="36" r="27" fill={isShadow ? '#3F3F46' : '#EA580C'} fillOpacity={isShadow ? '0.4' : '0.45'} />
          <circle cx="60" cy="36" r="21" fill={isShadow ? '#09090B' : '#0B0612'} stroke={isShadow ? '#E4E4E7' : '#F97316'} strokeWidth="2.2" />
          {/* Flowing Cape & Armored Shoulders */}
          <path d="M14 94C12 66 28 54 18 30C30 40 35 58 30 78L44 94H14Z" fill={isShadow ? '#3F3F46' : '#DC2626'} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M106 94C108 66 92 54 102 30C90 40 85 58 90 78L76 94H106Z" fill={isShadow ? '#27272A' : '#991B1B'} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M60 11C70 3 94 7 103 24C88 18 76 22 68 31L60 24Z" fill={`url(#crimson-${uid})`} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="16,70 42,48 48,90 18,95" fill={isShadow ? '#18181B' : '#1E1830'} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="104,70 78,48 72,90 102,95" fill={isShadow ? '#09090B' : '#141022'} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="22,66 40,52 37,62 24,72" fill={isShadow ? '#A1A1AA' : '#EF4444'} />
          <polygon points="98,66 80,52 83,62 96,72" fill={isShadow ? '#71717A' : '#B91C1C'} />
          <polygon points="36,54 60,44 84,54 78,95 42,95" fill={isShadow ? '#09090B' : '#110D1E'} stroke={isShadow ? '#52525B' : ink} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Horned Knight Helm */}
          <polygon points="46,24 35,6 50,17" fill={isShadow ? '#E4E4E7' : '#E2E8F0'} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="74,24 85,6 70,17" fill={isShadow ? '#A1A1AA' : '#94A3B8'} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="60,11 74,24 70,46 60,53 50,46 46,24" fill={isShadow ? '#18181B' : '#231B38'} stroke={isShadow ? '#A1A1AA' : ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="60,11 74,24 70,46 60,53" fill={isShadow ? '#030305' : '#0D0916'} fillOpacity="0.68" />
          {/* Expressive Glowing Eyes (White Hollow on Shadow) */}
          <polygon points="48,30 59,34 59,38 49,36" fill={eyeOuter ?? '#FF4500'} />
          <polygon points="72,30 61,34 61,38 71,36" fill={eyeOuter ?? '#FF4500'} />
          <polygon points="51,32 57,34 52,35" fill={isShadow ? eyeHollow : '#FFFBEB'} />
          <polygon points="69,32 63,34 68,35" fill={isShadow ? eyeHollow : '#FFFBEB'} />
          {/* Greatsword */}
          <polygon points="60,36 66,46 64,95 56,95 54,46" fill={`url(#steel-${uid})`} stroke={ink} strokeWidth="2.2" />
          <polygon points="60,36 66,46 64,95 60,95" fill={isShadow ? '#52525B' : '#EF4444'} fillOpacity="0.72" />
          <polygon points="39,51 81,51 74,57 46,57" fill={`url(#gold-${uid})`} stroke={ink} strokeWidth="1.8" />
          <polygon points="60,48 64.5,54 60,60 55.5,54" fill={isShadow ? '#FFFFFF' : '#EF4444'} stroke={isShadow ? '#09090B' : '#FEF2F2'} strokeWidth="1" />
          {isShadow && <polygon points="60,51 62,54 60,57 58,54" fill="#050507" />}
        </>
      )}

      {archetype === 'hound' && (
        <>
          <circle cx="60" cy="46" r="32" fill={isShadow ? '#52525B' : '#F97316'} fillOpacity="0.38" />
          <path d="M14 42L28 14L42 25L60 8L78 25L92 14L106 42L90 68L60 90L30 68L14 42Z" fill={isShadow ? '#27272A' : '#B91C1C'} stroke={isShadow ? '#A1A1AA' : ink} strokeWidth="2.2" strokeLinejoin="round" />
          <path
            d="M24 24L44 10L53 28H67L76 10L96 24L84 60L60 86L36 60L24 24Z"
            fill={isShadow ? '#09090B' : '#1A0A12'}
            stroke={isShadow ? '#D4D4D8' : ink}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon points="44,10 53,28 40,30" fill={isShadow ? '#A1A1AA' : '#EA580C'} />
          <polygon points="76,10 67,28 80,30" fill={isShadow ? '#71717A' : '#C2410C'} />
          <polygon points="50,32 60,26 70,32 64,56 56,56" fill={isShadow ? '#18181B' : '#3B0D18'} stroke={ink} strokeWidth="1.8" />
          {/* Predator Eyes (White Hollow on Shadow) */}
          <polygon points="35,38 54,45 41,52" fill={eyeOuter ?? '#FF7A00'} stroke={ink} strokeWidth="1.5" />
          <polygon points="85,38 66,45 79,52" fill={eyeOuter ?? '#FF7A00'} stroke={ink} strokeWidth="1.5" />
          <polygon points="40,41 49,45 43,48" fill={isShadow ? eyeHollow : '#FFFBEB'} />
          <polygon points="80,41 71,45 77,48" fill={isShadow ? eyeHollow : '#FFFBEB'} />
          {/* Hollow Forehead Sigil for Shadow */}
          {isShadow && (
            <>
              <polygon points="60,16 64,23 60,30 56,23" fill="#FFFFFF" />
              <polygon points="60,19 62,23 60,27 58,23" fill="#050507" />
            </>
          )}
          {/* Razor Fangs */}
          <polygon points="42,59 48,77 54,62 60,81 66,62 72,77 78,59 69,66 60,64 51,66" fill={isShadow ? '#E4E4E7' : '#F8FAFC'} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
        </>
      )}

      {archetype === 'shadow' && (
        <>
          <circle cx="60" cy="40" r="30" fill="#52525B" fillOpacity="0.48" />
          <circle cx="60" cy="40" r="23" fill="#030305" stroke="#E4E4E7" strokeWidth="2.2" />
          <polygon points="22,94 34,54 16,22 42,32 60,12 78,32 104,22 86,54 98,94" fill="#09090B" stroke="#D4D4D8" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="44,40 57,46 46,52" fill="#FFFFFF" />
          <polygon points="76,40 63,46 74,52" fill="#FFFFFF" />
          <polygon points="47,44 54,46 48,48" fill="#050507" />
          <polygon points="73,44 66,46 72,48" fill="#050507" />
          <polygon points="60,52 65,59 60,66 55,59" fill="#FFFFFF" stroke="#09090B" strokeWidth="1" />
          <polygon points="60,55 62.5,59 60,63 57.5,59" fill="#050507" />
        </>
      )}

      {archetype === 'guardian' && (
        <>
          <polygon points="6,92 22,24 38,92" fill={isShadow ? '#3F3F46' : '#0284C7'} fillOpacity="0.55" />
          <polygon points="114,92 98,24 82,92" fill={isShadow ? '#27272A' : '#0284C7'} fillOpacity="0.55" />
          {/* Winged Shield Guardian Wings */}
          <polygon points="24,42 3,22 12,58 29,65" fill={isShadow ? '#D4D4D8' : '#38BDF8'} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="96,42 117,22 108,58 91,65" fill={isShadow ? '#71717A' : '#0284C7'} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="60,4 72,15 69,34 51,34 48,15" fill={`url(#steel-${uid})`} stroke={ink} strokeWidth="2.2" />
          <polygon points="52,18 68,18 66,22 54,22" fill={isShadow ? '#FFFFFF' : '#67E8F9'} />
          {isShadow && <polygon points="56,19 64,19 63,21 57,21" fill="#050507" />}
          {/* Heavy Heater Shield */}
          <path
            d="M60 22C47 28 34 29 25 26L28 57C31 74 43 85 60 92C77 85 89 74 92 57L95 26C86 29 73 28 60 22Z"
            fill={isShadow ? '#09090B' : '#07223B'}
            stroke={isShadow ? '#E4E4E7' : ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M60 28C49 33 38 34 31 32L33.5 56C36 70 46.5 79 60 84.5C73.5 79 84 70 86.5 56L89 32C82 34 71 33 60 28Z"
            fill={isShadow ? '#27272A' : '#0EA5E9'}
            fillOpacity="0.72"
            stroke={isShadow ? '#D4D4D8' : '#E0F2FE'}
            strokeWidth="1.4"
          />
          <polygon points="60,37 72,56 60,75 48,56" fill={isShadow ? '#FFFFFF' : '#67E8F9'} stroke={ink} strokeWidth="1.6" />
          <polygon points="60,44 66,56 60,68 54,56" fill={isShadow ? '#050507' : '#ECFEFF'} />
        </>
      )}

      {archetype === 'arcane' && (
        <>
          <circle cx="60" cy="48" r="34" fill={isShadow ? '#52525B' : isHeal ? '#10B981' : '#8B5CF6'} fillOpacity="0.38" />
          <path
            d="M16 74C22 44 42 26 78 20C52 34 34 50 26 78Z"
            fill={isShadow ? '#A1A1AA' : isHeal ? '#34D399' : '#A855F7'}
            fillOpacity="0.62"
          />
          <path
            d="M104 74C98 44 78 26 42 20C68 34 86 50 94 78Z"
            fill={isShadow ? '#71717A' : '#06B6D4'}
            fillOpacity="0.54"
          />
          {/* Hooded Arcane Mage */}
          <polygon points="60,8 85,32 95,94 25,94 35,32" fill={isShadow ? '#18181B' : '#170E2E'} stroke={isShadow ? '#D4D4D8' : ink} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="43,32 60,17 77,32 70,58 50,58" fill={isShadow ? '#050507' : '#05020C'} stroke={isShadow ? '#E4E4E7' : '#A78BFA'} strokeWidth="1.4" />
          <path
            d="M44 36C49 29 54 27 60 27C66 27 71 29 76 36C71 43 66 45 60 45C54 45 49 43 44 36Z"
            fill={isShadow ? '#27272A' : '#3B0764'}
            stroke={isShadow ? '#FFFFFF' : '#DDD6FE'}
            strokeWidth="1.3"
          />
          <circle cx="60" cy="36" r="5" fill={isShadow ? '#FFFFFF' : isHeal ? '#10B981' : '#A855F7'} />
          <polygon points="60,31 62.6,36 60,41 57.4,36" fill={isShadow ? '#050507' : '#FFFFFF'} />
          <circle cx="60" cy="67" r="14" fill={isShadow ? '#18181B' : isHeal ? '#059669' : '#6D28D9'} stroke={isShadow ? '#E4E4E7' : ink} strokeWidth="2" />
          <polygon points="60,55 69,67 60,79 51,67" fill={isShadow ? '#E4E4E7' : isHeal ? '#6EE7B7' : '#C4B5FD'} />
          <polygon points="60,60 65,67 60,74 55,67" fill={isShadow ? '#050507' : '#FFFFFF'} />
        </>
      )}

      {archetype === 'reaver' && (
        <>
          <circle cx="60" cy="48" r="28" fill={isShadow ? '#3F3F46' : '#991B1B'} fillOpacity="0.62" />
          <polygon points="18,14 36,16 86,66 74,78 24,28" fill={`url(#gold-${uid})`} stroke={ink} strokeWidth="2.2" />
          <polygon points="102,14 84,16 34,66 46,78 96,28" fill={`url(#crimson-${uid})`} stroke={ink} strokeWidth="2.2" />
          <polygon points="60,30 69,48 60,66 51,48" fill={isShadow ? '#FFFFFF' : '#EF4444'} stroke={ink} strokeWidth="1.8" />
          <polygon points="60,37 64,48 60,59 56,48" fill={isShadow ? '#050507' : '#FEF3C7'} />
        </>
      )}

      <polygon points="0,32 76,0 104,8 12,62" fill="#FFFFFF" fillOpacity={isShadow ? '0.09' : '0.12'} />
      <rect width="120" height="96" fill={`url(#sheen-${uid})`} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 5. VICTORY SCREEN SOLID 2D ICONS & OPPONENT FANNED CARD BACKS      */
/* ------------------------------------------------------------------ */

export const TrophySolidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5 4H19V9C19 12.8 16 15.5 12 15.5C8 15.5 5 12.8 5 9V4Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
    <path d="M5 6H2.5C2.5 10 4.5 11.5 6 11.5M19 6H21.5C21.5 10 19.5 11.5 18 11.5" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="10" y="15.5" width="4" height="3.5" fill="#D97706" />
    <polygon points="7,19 17,19 18.5,21.5 5.5,21.5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.1" />
    <polygon points="7,5.5 11,5.5 9,12 7,10" fill="#FFFFFF" fillOpacity="0.45" />
  </svg>
);

export const HeartSolidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 20.5C12 20.5 3.5 15 3.5 8.8C3.5 5.8 5.8 3.8 8.3 3.8C10 3.8 11.4 4.7 12 6C12.6 4.7 14 3.8 15.7 3.8C18.2 3.8 20.5 5.8 20.5 8.8C20.5 15 12 20.5 12 20.5Z"
      fill="#FB7185"
      stroke="#881337"
      strokeWidth="1.4"
    />
    <polygon points="6.5,7 9.5,5.5 8,9.5 6,9" fill="#FFF1F2" fillOpacity="0.65" />
  </svg>
);

export const HammerSolidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <polygon points="10,4 19,13 15.5,16.5 6.5,7.5" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.4" />
    <polygon points="10,4 14.5,8.5 11,12 6.5,7.5" fill="#FFFFFF" fillOpacity="0.55" />
    <path d="M12 13L4.5 20.5" stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M12 13L4.5 20.5" stroke="#FEF3C7" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const ShieldSolidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3L19.5 6V11.5C19.5 16.2 16.2 19.8 12 21.5C7.8 19.8 4.5 16.2 4.5 11.5V6L12 3Z"
      fill="#38BDF8"
      stroke="#0C4A6E"
      strokeWidth="1.4"
    />
    <polygon points="12,5 17.5,7.2 12,13 6.5,7.2" fill="#E0F2FE" fillOpacity="0.55" />
  </svg>
);

export const SkullSolidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.5C7.8 3.5 5 6.6 5 10.6C5 13 6.2 14.8 7.6 15.8V19.5H16.4V15.8C17.8 14.8 19 13 19 10.6C19 6.6 16.2 3.5 12 3.5Z"
      fill="#E2E8F0"
      stroke="#1E1B4B"
      strokeWidth="1.4"
    />
    <circle cx="9.2" cy="11" r="1.8" fill="#1E1B4B" />
    <circle cx="14.8" cy="11" r="1.8" fill="#1E1B4B" />
    <polygon points="12,13 13,15 11,15" fill="#1E1B4B" />
    <path d="M10 17.5V19.5M12 17.5V19.5M14 17.5V19.5" stroke="#475569" strokeWidth="1.2" />
  </svg>
);

export const LaurelWreathSvg: React.FC<IconProps> = ({ className = 'w-64 h-44' }) => (
  <svg viewBox="0 0 240 160" fill="none" className={className} aria-hidden="true">
    <g fill="#FFFFFF" fillOpacity="0.16">
      <path d="M52 130C34 114 26 84 34 52C38 72 46 86 58 96C46 98 40 112 52 130Z" />
      <path d="M40 100C22 86 18 60 28 32C30 50 36 64 46 74C36 78 32 88 40 100Z" />
      <path d="M48 70C36 54 38 30 54 12C50 28 52 44 60 54C50 56 46 62 48 70Z" />
      <path d="M188 130C206 114 214 84 206 52C202 72 194 86 182 96C194 98 200 112 188 130Z" />
      <path d="M200 100C218 86 222 60 212 32C210 50 204 64 194 74C204 78 208 88 200 100Z" />
      <path d="M192 70C204 54 202 30 186 12C190 28 188 44 180 54C190 56 194 62 192 70Z" />
    </g>
  </svg>
);

export const OpponentCardBackStack: React.FC<{ count?: number; className?: string }> = ({
  count = 5,
  className = '',
}) => {
  const visible = Math.max(1, Math.min(5, count));
  const angles = [-14, -7, 0, 7, 14];
  const offsets = [4, 1, 0, 1, 4];
  return (
    <div className={`flex items-center justify-center ${className}`} aria-hidden="true">
      {Array.from({ length: visible }, (_, idx) => (
        <div
          key={idx}
          className="relative -ml-3 first:ml-0 w-[28px] h-[40px]"
          style={{
            transform: `rotate(${angles[idx]}deg) translateY(${offsets[idx]}px)`,
          }}
        >
          <TcgCardBackSvg side="opponent" compact className="w-full h-full" />
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6. OBSIDIAN FOIL PACK, CARD BACK, RARITY BURSTS & SKILL MEDALLIONS */
/* ------------------------------------------------------------------ */

export const PackFoilSvg: React.FC<{
  splitHalf?: 'full' | 'top' | 'bottom';
  className?: string;
}> = ({ splitHalf = 'full', className = 'w-[180px] h-[250px]' }) => {
  const uid = useId().replace(/:/g, '');
  // Deterministic jagged sawtooth top & bottom foil crimp points
  const topCrimps = Array.from({ length: 14 }, (_, i) => {
    const x1 = 16 + i * 10.5;
    const x2 = x1 + 5.25;
    return `${x1.toFixed(1)},12 ${x2.toFixed(1)},5`;
  }).join(' ');
  const botCrimps = Array.from({ length: 14 }, (_, i) => {
    const x1 = 16 + (13 - i) * 10.5 + 10.5;
    const x2 = x1 - 5.25;
    return `${x1.toFixed(1)},238 ${x2.toFixed(1)},245`;
  }).join(' ');

  const clipPoly =
    splitHalf === 'top'
      ? 'polygon(0 0, 100% 0, 100% 47%, 78% 51%, 56% 44%, 34% 52%, 14% 46%, 0 49%)'
      : splitHalf === 'bottom'
        ? 'polygon(0 49%, 14% 46%, 34% 52%, 56% 44%, 78% 51%, 100% 47%, 100% 100%, 0 100%)'
        : undefined;

  return (
    <div
      className={`relative select-none ${className}`}
      style={clipPoly ? { clipPath: clipPoly } : undefined}
    >
      <svg viewBox="0 0 180 250" fill="none" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`packWrapper-${uid}`} x1="18" y1="12" x2="164" y2="238" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B1D6E" />
            <stop offset="0.38" stopColor="#1B0B38" />
            <stop offset="0.78" stopColor="#0E0522" />
            <stop offset="1" stopColor="#05020C" />
          </linearGradient>
          <linearGradient id={`packGold-${uid}`} x1="20" y1="10" x2="160" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="0.35" stopColor="#F59E0B" />
            <stop offset="0.7" stopColor="#B45309" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={`packWell-${uid}`} x1="34" y1="36" x2="146" y2="214" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#05020E" />
            <stop offset="0.6" stopColor="#130829" />
            <stop offset="1" stopColor="#26104C" />
          </linearGradient>
        </defs>

        {/* Heavy Cast Drop Polygon */}
        {splitHalf === 'full' && (
          <polygon
            points="24,18 172,18 172,244 24,244"
            fill="#020107"
            fillOpacity="0.88"
          />
        )}

        {/* 2.5D Thickness Edge */}
        <polygon
          points="20,14 166,14 168,240 20,240"
          fill="#2E1065"
          stroke="#0A0416"
          strokeWidth="1"
        />

        {/* Sawtooth Crimped Metallic Foil Wrapper */}
        <polygon
          points={`16,12 ${topCrimps} 164,12 164,238 ${botCrimps} 16,238`}
          fill={`url(#packWrapper-${uid})`}
          stroke={`url(#packGold-${uid})`}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Crimped Foil Top & Bottom Rib Bands */}
        <rect x="16" y="13" width="148" height="17" fill="#F59E0B" fillOpacity="0.16" />
        <rect x="16" y="220" width="148" height="17" fill="#7C3AED" fillOpacity="0.22" />
        <path d="M16 30H164M16 220H164" stroke="#FDE68A" strokeOpacity="0.58" strokeWidth="1.2" />
        <path d="M22 18V27M34 18V27M46 18V27M58 18V27M70 18V27M82 18V27M94 18V27M106 18V27M118 18V27M130 18V27M142 18V27M154 18V27" stroke="#FDE68A" strokeOpacity="0.34" strokeWidth="1" />
        <path d="M22 223V232M34 223V232M46 223V232M58 223V232M70 223V232M82 223V232M94 223V232M106 223V232M118 223V232M130 223V232M142 223V232M154 223V232" stroke="#C084FC" strokeOpacity="0.35" strokeWidth="1" />

        {/* Subtle Solid Foil Fold Facet Lines (No Blur) */}
        <polygon points="16,30 48,30 16,74" fill="#FFFFFF" fillOpacity="0.08" />
        <polygon points="164,220 132,220 164,176" fill="#A855F7" fillOpacity="0.16" />
        <path d="M18 32L36 52M162 32L144 52M18 218L36 198M162 218L144 198" stroke="#E0F2FE" strokeOpacity="0.25" strokeWidth="1" />

        {/* Recessed Inner Panel with Ambient Occlusion */}
        <polygon
          points="36,42 144,42 152,50 152,200 144,208 36,208 28,200 28,50"
          fill={`url(#packWell-${uid})`}
          stroke="#05020C"
          strokeWidth="2"
        />
        {/* Inner AO shadow rim top-left, violet catchlight bottom-right */}
        <path d="M30 198V51L37 44H142" stroke="#020107" strokeWidth="2.4" />
        <path d="M150 52V199L143 206H38" stroke="#A855F7" strokeOpacity="0.48" strokeWidth="1.5" />

        {/* Outer Arcane Frame Ring */}
        <circle cx="90" cy="125" r="46" fill="#0B041B" stroke={`url(#packGold-${uid})`} strokeWidth="2.2" />
        <circle cx="90" cy="125" r="38" stroke="#67E8F9" strokeOpacity="0.48" strokeWidth="1.1" />
        <polygon points="90,71 136,125 90,179 44,125" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1.1" />

        {/* Embossed Central Gold/Cyan Arcane Sigil */}
        <polygon points="92,83 122,127 92,171 62,127" fill="#020107" fillOpacity="0.88" />
        <polygon points="90,81 120,125 90,169 60,125" fill="#1C0B3B" stroke="#FEF3C7" strokeWidth="1.4" />
        {/* Directional Facets */}
        <polygon points="90,81 90,125 60,125" fill="#FDE68A" />
        <polygon points="90,81 120,125 90,125" fill="#67E8F9" />
        <polygon points="60,125 90,125 90,169" fill="#9333EA" />
        <polygon points="90,125 120,125 90,169" fill="#4C1D95" />
        {/* Inner Crown Horned Seal */}
        <polygon points="90,99 106,125 90,151 74,125" fill="#0D0521" stroke="#FEF3C7" strokeWidth="1.2" />
        <polygon points="90,104 97,125 90,146 83,125" fill="#FFFFFF" fillOpacity="0.92" />
        <circle cx="90" cy="125" r="4.2" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1" />

        {/* Warm Gold Top-Left Specular Glint + Corner Rivets */}
        <circle cx="36" cy="50" r="2.2" fill="#FEF3C7" />
        <circle cx="144" cy="50" r="2.2" fill="#F59E0B" />
        <circle cx="36" cy="200" r="2.2" fill="#A855F7" />
        <circle cx="144" cy="200" r="2.2" fill="#67E8F9" />
      </svg>

      {/* Diagonal Animated Gloss Sheen (Transform & Opacity only) */}
      {splitHalf === 'full' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 inset-x-4 overflow-hidden"
        >
          <div
            className="animate-pack-sheen w-16 h-full -skew-x-20"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(254, 243, 199, 0.34) 48%, rgba(255, 255, 255, 0.55) 55%, transparent 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
};

export const PackPlasmaBurstSvg: React.FC<IconProps> = ({ className = 'w-72 h-72' }) => (
  <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
    <polygon points="120,4 134,92 192,26 146,104 236,104 152,126 226,184 140,146 158,236 120,154 82,236 100,146 14,184 88,126 4,104 94,104 48,26 106,92" fill="#9333EA" fillOpacity="0.88" />
    <polygon points="120,26 130,98 176,50 140,110 212,118 144,130 196,178 134,140 132,216 120,146 108,216 106,140 44,178 96,130 28,118 100,110 64,50 110,98" fill="#F59E0B" fillOpacity="0.92" />
    <polygon points="120,56 128,108 166,84 132,120 184,120 132,130 166,158 128,136 120,184 112,136 74,158 108,130 56,120 108,120 74,84 112,108" fill="#FEF3C7" />
    <circle cx="120" cy="120" r="24" fill="#FFFFFF" />
  </svg>
);

export const TcgCardBackSvg: React.FC<{
  side?: 'player' | 'opponent' | 'pack';
  compact?: boolean;
  className?: string;
}> = ({ side = 'pack', compact = false, className = 'w-full h-full' }) => {
  const uid = useId().replace(/:/g, '');
  const isPlayer = side === 'player';
  const isOpponent = side === 'opponent';
  const rimAccent = isPlayer ? '#2DD4BF' : isOpponent ? '#FFB84D' : '#C026D3';
  const innerGem = isPlayer ? '#38BDF8' : isOpponent ? '#FF4D5A' : '#A855F7';
  const wellGlow = isPlayer ? '#0F4C5C' : isOpponent ? '#5C1B0B' : '#3B0764';

  return (
    <svg
      viewBox="0 0 152 214"
      fill="none"
      data-testid={`tcg-card-back-${side}`}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`tcgBase-${uid}`} x1="12" y1="10" x2="140" y2="204" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12121A" />
          <stop offset="0.46" stopColor="#07070C" />
          <stop offset="100%" stopColor="#030305" />
        </linearGradient>
        <linearGradient id={`tcgGoldBevel-${uid}`} x1="4" y1="4" x2="148" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="0.14" stopColor="#FFE08A" />
          <stop offset="0.46" stopColor="#C97A16" />
          <stop offset="0.78" stopColor="#6D3D0A" />
          <stop offset="100%" stopColor="#261404" />
        </linearGradient>
        <radialGradient id={`tcgSigilWell-${uid}`} cx="44%" cy="38%" r="60%">
          <stop offset="0%" stopColor={wellGlow} stopOpacity="0.68" />
          <stop offset="0.58" stopColor="#0B0B12" />
          <stop offset="100%" stopColor="#030305" />
        </radialGradient>
        <linearGradient id={`tcgGlossSheen-${uid}`} x1="10" y1="10" x2="112" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="0.52" stopColor="#F8FAFC" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Solid Cast Shadow Polygon Offset Bottom-Right */}
      <polygon
        points="17,6 141,6 151,16 151,202 141,212 17,212 7,202 7,16"
        fill="#010103"
        fillOpacity="0.94"
      />

      {/* Thick Chamfered Burnished-Gold Outer Frame */}
      <polygon
        points="13,2 139,2 149,12 149,200 139,210 13,210 3,200 3,12"
        fill="#1E1105"
        stroke={`url(#tcgGoldBevel-${uid})`}
        strokeWidth="3.6"
        strokeLinejoin="round"
      />

      {/* Pure-White / Amber Top-Left Specular Rim & Deep Bottom-Right Shadow */}
      <polyline points="5,198 5,13 14,4 138,4" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.4" strokeLinecap="round" />
      <polyline points="147,15 147,199 138,208 15,208" stroke="#020204" strokeOpacity="0.96" strokeWidth="2.2" strokeLinecap="round" />

      {/* Deepest Obsidian #07070C Recessed Inner Plate */}
      <polygon
        points="17,10 135,10 142,17 142,195 135,202 17,202 10,195 10,17"
        fill={`url(#tcgBase-${uid})`}
        stroke="#020204"
        strokeWidth="2"
      />

      {/* Recessed AO Shadow Groove along Top/Left Inner Rim */}
      <polyline points="12,192 12,18 18,12 134,12" stroke="#000000" strokeOpacity="0.92" strokeWidth="2" />
      <polygon
        points="21,15 131,15 137,21 137,191 131,197 21,197 15,191 15,21"
        stroke={rimAccent}
        strokeOpacity="0.44"
        strokeWidth="1.1"
      />

      {/* Subtle Granite / Metallic Studs */}
      {!compact && (
        <>
          <polygon points="76,22 79.5,27 76,32 72.5,27" fill="#FFE08A" />
          <polygon points="76,182 79.5,187 76,192 72.5,187" fill={rimAccent} />
          <circle cx="28" cy="107" r="1.4" fill="#FFFFFF" fillOpacity="0.55" />
          <circle cx="124" cy="107" r="1.4" fill="#FFFFFF" fillOpacity="0.55" />
        </>
      )}

      {/* Ornate Forged Corner Brackets + Tiny Rivets */}
      {/* Top-Left */}
      <polygon points="10,17 17,10 43,10 34,17 17,17 17,34 10,43" fill="#C97A16" stroke="#FFE08A" strokeWidth="0.9" />
      <polygon points="14,14 26,14 14,26" fill="#FFFFFF" />
      <circle cx="19" cy="19" r="1.7" fill="#030305" stroke="#FFFFFF" strokeWidth="0.7" />
      {/* Top-Right */}
      <polygon points="142,17 135,10 109,10 118,17 135,17 135,34 142,43" fill="#A15C10" stroke="#FFE08A" strokeWidth="0.9" />
      <polygon points="138,14 126,14 138,26" fill="#FFE08A" />
      <circle cx="133" cy="19" r="1.7" fill="#030305" stroke="#FFE08A" strokeWidth="0.7" />
      {/* Bottom-Left */}
      <polygon points="10,195 17,202 43,202 34,195 17,195 17,179 10,170" fill="#A15C10" stroke="#FFE08A" strokeWidth="0.9" />
      <polygon points="14,198 26,198 14,186" fill="#FFB84D" />
      <circle cx="19" cy="193" r="1.7" fill="#030305" stroke="#FFE08A" strokeWidth="0.7" />
      {/* Bottom-Right */}
      <polygon points="142,195 135,202 109,202 118,195 135,195 135,179 142,170" fill="#6D3D0A" stroke="#C97A16" strokeWidth="0.9" />
      <polygon points="138,198 126,198 138,186" fill="#C97A16" />
      <circle cx="133" cy="193" r="1.7" fill="#030305" stroke="#C97A16" strokeWidth="0.7" />

      {/* Center Carved Monarch / Gate Medallion */}
      <circle cx="78" cy="109" r="46" fill="#020203" fillOpacity="0.95" />
      <circle cx="76" cy="106" r="45.5" fill={`url(#tcgSigilWell-${uid})`} stroke="#C97A16" strokeWidth="2.4" />
      <path d="M40 132A45 45 0 0 1 102 69A42 42 0 0 0 40 132Z" fill="#020203" fillOpacity="0.95" />
      <path d="M42 78A45 45 0 0 1 112 72" stroke="#FFFFFF" strokeOpacity="0.76" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="76" cy="106" r="36.5" fill="#050509" stroke={rimAccent} strokeOpacity="0.65" strokeWidth="1.3" />
      <polygon points="76,55 113,106 76,157 39,106" stroke="#FFE08A" strokeOpacity="0.46" strokeWidth="1.1" />

      {/* Embossed Monarch Gate Crest in Metallic Gold & Ivory-White + Violet Core Gem */}
      <polygon points="78,70 105,108 78,146 51,108" fill="#020204" fillOpacity="0.92" />
      {/* Crown & Horns */}
      <path
        d="M46 86L57 58L68 77L76 60L84 77L95 58L106 86L92 98H60L46 86Z"
        fill="#161622"
        stroke="#FFE08A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon points="57,58 68,77 60,90" fill="#FFFFFF" fillOpacity="0.86" />
      <polygon points="95,58 84,77 92,90" fill="#C97A16" fillOpacity="0.88" />
      {/* Gate Eye & Violet Core Gem */}
      <path
        d="M48 107C57 94 66 90 76 90C86 90 95 94 104 107C95 120 86 124 76 124C66 124 57 120 48 107Z"
        fill="#08080D"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="76" cy="107" r="10.5" fill="#7C3AED" stroke="#C026D3" strokeWidth="1.5" />
      <polygon points="76,97 80.5,107 76,117 71.5,107" fill="#FFFFFF" />
      <circle cx="76" cy="107" r="3.2" fill={innerGem} />
      {/* Lower Dagger Pin */}
      <polygon points="76,125 84,134 76,150 68,134" fill="#A15C10" stroke="#FFE08A" strokeWidth="1.2" />
      <polygon points="76,125 76,150 68,134" fill="#FFFFFF" fillOpacity="0.86" />

      {/* Solid Diagonal Glass Gloss Polygon (Zero Blur) */}
      <path
        d="M11 58C48 44 96 26 136 16L135 12L17 12L11 18Z"
        fill={`url(#tcgGlossSheen-${uid})`}
      />
      <polygon points="11,92 108,12 128,12 11,116" fill="#FFFFFF" fillOpacity="0.065" />
    </svg>
  );
};

export const CardBackFoilSvg: React.FC<IconProps> = ({ className = 'w-full h-full' }) => (
  <TcgCardBackSvg side="pack" className={className} />
);

export const GraveyardSkullIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3C7.6 3 4.5 6.2 4.5 10.4C4.5 13 5.8 15 7.4 16.1V20H16.6V16.1C18.2 15 19.5 13 19.5 10.4C19.5 6.2 16.4 3 12 3Z"
      fill="#CBD5E1"
      stroke="#0F172A"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M5 10.4C5 6.5 7.9 3.6 11.8 3.5L9.5 8.5L5.2 11Z" fill="#FFFFFF" fillOpacity="0.45" />
    <circle cx="9" cy="11" r="1.9" fill="#0F051A" />
    <circle cx="15" cy="11" r="1.9" fill="#0F051A" />
    <circle cx="9" cy="11" r="0.7" fill="#EF4444" />
    <circle cx="15" cy="11" r="0.7" fill="#EF4444" />
    <polygon points="12,13 13.2,15.3 10.8,15.3" fill="#0F051A" />
    <path d="M9.6 17.5V20M12 17.5V20M14.4 17.5V20" stroke="#334155" strokeWidth="1.3" />
  </svg>
);

export const WoundedCracksSvg: React.FC<IconProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 100 144" preserveAspectRatio="none" fill="none" className={className} aria-hidden="true">
    <polyline points="0,22 14,34 8,48 22,58" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="0,22 14,34 8,48 22,58" stroke="#FECACA" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="100,82 84,94 90,108 74,118" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="100,82 84,94 90,108 74,118" stroke="#FECACA" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="56,0 50,14 60,24" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const CardShatterShardsSvg: React.FC<IconProps> = ({ className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
    <polygon points="12,24 28,16 32,34 18,38" fill="#EF4444" stroke="#FECACA" strokeWidth="1" />
    <polygon points="72,14 88,26 78,40 66,30" fill="#A855F7" stroke="#E9D5FF" strokeWidth="1" />
    <polygon points="8,66 26,56 30,74 14,82" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="1" />
    <polygon points="74,62 92,70 82,88 68,78" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
    <polygon points="48,6 56,22 44,24" fill="#FEF3C7" />
    <polygon points="50,74 60,92 42,90" fill="#EF4444" />
    <polygon points="34,42 50,36 66,46 56,64 36,60" fill="#FFFFFF" fillOpacity="0.9" />
  </svg>
);

export const RarityBurstSvg: React.FC<{ rarity: CardRarity; className?: string }> = ({
  rarity,
  className = 'w-[220px] h-[270px]',
}) => {
  if (rarity === 'COMMON') {
    return (
      <svg viewBox="0 0 220 270" fill="none" className={className} aria-hidden="true">
        <circle cx="110" cy="135" r="96" stroke="#CBD5E1" strokeOpacity="0.55" strokeWidth="6" />
        <circle cx="110" cy="135" r="76" stroke="#94A3B8" strokeOpacity="0.42" strokeWidth="3" />
      </svg>
    );
  }
  if (rarity === 'RARE') {
    return (
      <svg viewBox="0 0 220 270" fill="none" className={className} aria-hidden="true">
        <circle cx="110" cy="135" r="88" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="4" />
        <polygon points="110,12 124,116 208,135 124,154 110,258 96,154 12,135 96,116" fill="#0EA5E9" fillOpacity="0.68" />
        <polygon points="110,38 118,122 184,135 118,148 110,232 102,148 36,135 102,122" fill="#ECFEFF" fillOpacity="0.9" />
        <polygon points="36,54 110,126 184,54 120,135 184,216 110,144 36,216 100,135" fill="#67E8F9" fillOpacity="0.48" />
      </svg>
    );
  }
  if (rarity === 'MYTHIC' || rarity === 'EPIC') {
    return (
      <svg viewBox="0 0 220 270" fill="none" className={className} aria-hidden="true">
        <polygon points="110,6 130,104 214,62 146,126 218,166 136,152 170,248 110,168 50,248 84,152 2,166 74,126 6,62 90,104" fill="#9333EA" fillOpacity="0.78" />
        <polygon points="110,28 122,114 196,82 134,132 192,188 124,148 110,240 96,148 28,188 86,132 24,82 98,114" fill="#FDE68A" fillOpacity="0.72" />
        <polygon points="36,36 44,44 36,52 28,44" fill="#FDE68A" />
        <polygon points="184,38 192,46 184,54 176,46" fill="#E879F9" />
        <polygon points="28,208 36,216 28,224 20,216" fill="#C084FC" />
        <polygon points="190,206 198,214 190,222 182,214" fill="#FDE68A" />
      </svg>
    );
  }
  if (rarity === 'SHADOW') {
    return (
      <svg viewBox="0 0 220 270" fill="none" className={className} aria-hidden="true">
        {/* Monochrome Void Obsidian Smoke Polygons */}
        <polygon points="22,60 72,22 118,32 188,42 204,134 184,228 112,256 32,232 12,140" fill="#050507" fillOpacity="0.94" stroke="#E4E4E7" strokeWidth="2.5" />
        <circle cx="110" cy="135" r="88" stroke="#A1A1AA" strokeOpacity="0.72" strokeWidth="3" />
        {/* Jagged Ash & White Lightning */}
        <polyline points="20,44 58,74 44,96 86,120" stroke="#F4F4F5" strokeWidth="3.5" strokeLinejoin="round" />
        <polyline points="200,48 164,82 178,104 134,126" stroke="#A1A1AA" strokeWidth="3.5" strokeLinejoin="round" />
        <polyline points="24,226 66,188 52,166 94,146" stroke="#D4D4D8" strokeWidth="3" strokeLinejoin="round" />
        <polyline points="196,226 154,188 168,166 126,146" stroke="#F4F4F5" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 270" fill="none" className={className} aria-hidden="true">
      <polygon points="110,6 126,104 210,56 140,126 216,162 134,150 174,244 110,166 46,244 86,150 4,162 80,126 10,56 94,104" fill="#F59E0B" fillOpacity="0.86" />
      <circle cx="110" cy="135" r="64" fill="#FEF3C7" fillOpacity="0.55" />
    </svg>
  );
};

export const SkillMedallionSvg: React.FC<{
  skillId: string;
  category: SkillCategory;
  level?: number;
  className?: string;
}> = ({ skillId, category, level = 1, className = 'w-11 h-11' }) => {
  const uid = useId().replace(/:/g, '');
  const palette: Record<
    SkillCategory,
    { rimTop: string; rimBot: string; well: string; glyph: string; core: string }
  > = {
    shadow: { rimTop: '#E9D5FF', rimBot: '#4C1D95', well: '#120529', glyph: '#C084FC', core: '#EF4444' },
    insight: { rimTop: '#E0F2FE', rimBot: '#0369A1', well: '#041A33', glyph: '#67E8F9', core: '#FFFFFF' },
    combat: { rimTop: '#FECACA', rimBot: '#991B1B', well: '#22060D', glyph: '#F87171', core: '#FEF3C7' },
    utility: { rimTop: '#FEF3C7', rimBot: '#B45309', well: '#241204', glyph: '#FBBF24', core: '#FFFFFF' },
  };
  const p = palette[category];

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`medRim-${uid}`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.rimTop} />
          <stop offset="0.45" stopColor={p.glyph} />
          <stop offset="100%" stopColor={p.rimBot} />
        </linearGradient>
      </defs>

      {/* Cast Shadow */}
      <circle cx="33.5" cy="34" r="26.5" fill="#020107" fillOpacity="0.88" />
      {/* Level >= 5 Golden Crown Aura Ring */}
      {level >= 5 && (
        <circle cx="32" cy="32" r="29" stroke="#FDE68A" strokeOpacity="0.85" strokeWidth="1.6" />
      )}
      {/* Outer Beveled Metal Ring */}
      <circle cx="32" cy="32" r="26" fill={`url(#medRim-${uid})`} stroke="#070412" strokeWidth="1.4" />
      {/* Recessed Obsidian Inner Dish with AO */}
      <circle cx="32" cy="32" r="20.5" fill={p.well} stroke="#04020B" strokeWidth="1.8" />
      <path d="M14 40A20 20 0 0 1 40 14A18.5 18.5 0 0 0 14 40Z" fill="#010105" fillOpacity="0.85" />
      {/* Level >= 2 Inner Arcane Ring */}
      {level >= 2 && (
        <circle cx="32" cy="32" r="17" stroke={p.rimTop} strokeOpacity="0.48" strokeWidth="1.2" />
      )}
      {/* Level >= 3 Cardinal Crystal Nodes */}
      {level >= 3 && (
        <>
          <polygon points="32,4 35,8 32,12 29,8" fill={p.core} />
          <polygon points="32,52 35,56 32,60 29,56" fill={p.core} />
          <polygon points="4,32 8,29 12,32 8,35" fill={p.core} />
          <polygon points="52,32 56,29 60,32 56,35" fill={p.core} />
        </>
      )}

      {/* Skill-Specific Center Glyph */}
      {skillId === 'shadow-affinity' && (
        <>
          <polygon points="32,15 44,32 32,49 20,32" fill={p.rimBot} stroke={p.rimTop} strokeWidth="1.4" />
          <polygon points="32,15 32,32 20,32" fill={p.rimTop} fillOpacity="0.9" />
          <polygon points="32,22 39,32 32,42 25,32" fill={p.core} />
        </>
      )}
      {skillId === 'prophets-eye' && (
        <>
          <path d="M15 32C20 22 26 19 32 19C38 19 44 22 49 32C44 42 38 45 32 45C26 45 20 42 15 32Z" fill="#092A4F" stroke={p.rimTop} strokeWidth="1.6" />
          <circle cx="32" cy="32" r="7" fill={p.glyph} />
          <polygon points="32,24 35,32 32,40 29,32" fill="#041A33" />
          <circle cx="32" cy="32" r="2.2" fill="#FFFFFF" />
        </>
      )}
      {skillId === 'blade-resonance' && (
        <>
          <polygon points="32,13 38,24 35,44 29,44 26,24" fill={p.rimTop} stroke="#070412" strokeWidth="1.2" />
          <polygon points="21,39 43,39 39,44 25,44" fill="#FDE68A" />
          <rect x="30" y="44" width="4" height="6" fill={p.rimBot} />
        </>
      )}
      {skillId === 'aegis-ward' && (
        <>
          <path d="M32 16L45 21V31C45 40 39 46 32 49C25 46 19 40 19 31V21L32 16Z" fill={p.rimBot} stroke={p.rimTop} strokeWidth="1.6" />
          <polygon points="32,21 40,24.5 32,39 24,24.5" fill={p.glyph} />
          <circle cx="32" cy="31" r="2.8" fill={p.core} />
        </>
      )}
      {skillId === 'chain-weaver' && (
        <>
          <polygon points="24,20 35,20 31,32 20,32" stroke={p.rimTop} strokeWidth="2.8" />
          <polygon points="33,32 44,32 40,44 29,44" stroke={p.glyph} strokeWidth="2.8" />
          <circle cx="32" cy="32" r="3" fill={p.core} />
        </>
      )}
      {(skillId === 'sovereigns-echo' || skillId === 'shadow-monarch') && (
        <g>
          <path d="M18 42L21 22L28 31L32 17L36 31L43 22L46 42H18Z" fill="#27272A" stroke="#F4F4F5" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="32,24 37,33 32,40 27,33" fill="#FFFFFF" />
          <polygon points="32,27 34.5,33 32,37 29.5,33" fill="#050507" />
        </g>
      )}
      {skillId === 'collectors-focus' && (
        <>
          <polygon points="32,15 46,27 40,46 24,46 18,27" fill={p.rimBot} stroke={p.rimTop} strokeWidth="1.5" />
          <polygon points="32,15 46,27 32,32" fill={p.core} fillOpacity="0.9" />
          <polygon points="32,15 18,27 32,32" fill={p.glyph} fillOpacity="0.9" />
          <circle cx="32" cy="33" r="3.4" fill="#FFFFFF" />
        </>
      )}
      {skillId === 'gatebreaker' && (
        <>
          <polygon points="32,14 44,24 44,44 20,44 20,24" fill="#0B0616" stroke={p.rimTop} strokeWidth="1.6" />
          <polygon points="32,20 38,32 32,42 26,32" fill={p.glyph} />
          <circle cx="32" cy="30" r="2.5" fill={p.core} />
        </>
      )}
    </svg>
  );
};

export const BurnAshShatterSvg: React.FC<{ className?: string }> = ({
  className = 'w-20 h-24',
}) => (
  <svg viewBox="0 0 80 96" fill="none" className={className} aria-hidden="true">
    <polygon points="40,8 48,26 36,34 26,20" fill="#F97316" fillOpacity="0.92" stroke="#FEF3C7" strokeWidth="1" />
    <polygon points="56,22 70,38 54,48 44,34" fill="#A1A1AA" fillOpacity="0.88" stroke="#E4E4E7" strokeWidth="0.9" />
    <polygon points="14,32 30,40 24,56 10,48" fill="#EA580C" fillOpacity="0.9" />
    <polygon points="36,42 52,54 40,72 26,58" fill="#52525B" fillOpacity="0.94" stroke="#FDE68A" strokeWidth="1" />
    <polygon points="52,64 68,74 58,88 44,78" fill="#27272A" fillOpacity="0.92" stroke="#F97316" strokeWidth="0.9" />
    <polygon points="20,66 34,76 24,90 12,80" fill="#71717A" fillOpacity="0.86" />
    <circle cx="40" cy="48" r="4" fill="#FEF3C7" />
  </svg>
);

export const ArenaHiddenCardBackSvg: React.FC<{
  side?: 'player' | 'opponent';
  roleLabel?: string;
  className?: string;
}> = ({ side = 'opponent', className = 'w-[68px] h-[94px]' }) => {
  return (
    <div className={`relative select-none ${className}`}>
      <TcgCardBackSvg side={side} className="w-full h-full" />
    </div>
  );
};




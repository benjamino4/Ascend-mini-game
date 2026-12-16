import React from 'react';
import type { ClashSummary } from '../arenaEngine';

interface ArenaBoardProps {
  turn?: number;
  maxTurns?: number;
  combatTicker?: string;
  escalationActive: boolean;
  playerAwakened: boolean;
  opponentAwakened: boolean;
  shattering: boolean;
  revealing: boolean;
  resolving: boolean;
  children?: React.ReactNode;
}

export const ArenaBoard25D: React.FC<ArenaBoardProps> = ({
  escalationActive,
  playerAwakened,
  opponentAwakened,
  shattering,
  revealing,
  resolving,
  children,
}) => {
  return (
    <div
      data-testid="arena-playmat"
      className={`rpg-contain relative w-full h-full flex flex-col items-center justify-between overflow-hidden rounded-[20px] border-t-[1.5px] border-l border-r border-b-2 border-t-[#FFFFFF]/25 border-l-[#FFB84D]/25 border-r-[#2DD4BF]/25 border-b-[#010102] ${
        shattering ? 'animate-arena-shatter' : ''
      }`}
      style={{
        backgroundColor: '#040406',
        backgroundImage: [
          'radial-gradient(circle at 50% 50%, transparent 46%, rgba(3, 3, 5, 0.88) 100%)',
          'radial-gradient(ellipse 92% 38% at 50% 8%, rgba(138, 75, 20, 0.56), transparent 74%)',
          'radial-gradient(ellipse 84% 42% at 50% 50%, rgba(109, 40, 217, 0.44), transparent 74%)',
          'radial-gradient(ellipse 92% 38% at 50% 92%, rgba(15, 76, 92, 0.62), rgba(30, 27, 75, 0.34) 48%, transparent 76%)',
          'linear-gradient(180deg, #060507 0%, #09070E 50%, #05080B 100%)',
        ].join(', '),
        boxShadow:
          'inset 2px 3px 0 rgba(0, 0, 0, 0.9), inset -1px -2px 0 rgba(45, 212, 191, 0.14)',
      }}
    >
      {/* Full-bleed Carved Stone Playmat SVG: Solid Cracked Plates, 8-10px Beveled Inlaid Channels, Heavy Octagonal Clash Medallion */}
      <svg
        viewBox="0 0 390 440"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          {/* Dark granite & carved obsidian stone grain pattern (solid shapes, zero wireframe grids) */}
          <pattern id="graniteStoneGrain" width="44" height="44" patternUnits="userSpaceOnUse">
            <polygon points="0,0 20,4 16,22 0,18" fill="#0B0B11" fillOpacity="0.45" />
            <polygon points="22,6 44,2 40,26 20,24" fill="#07070B" fillOpacity="0.52" />
            <polygon points="2,24 22,26 18,44 0,40" fill="#060609" fillOpacity="0.48" />
            <polygon points="24,28 44,28 42,44 22,42" fill="#0C0C13" fillOpacity="0.38" />
            <path d="M5 10L12 12L10 17" stroke="#FFFFFF" strokeOpacity="0.035" strokeWidth="0.9" />
            <path d="M26 32L35 29L37 36" stroke="#000000" strokeOpacity="0.45" strokeWidth="1.1" />
          </pattern>

          <linearGradient id="bronzeInlayChannel" x1="16" y1="220" x2="374" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D3D0A" stopOpacity="0.35" />
            <stop offset="22%" stopColor="#C97A16" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFE08A" />
            <stop offset="78%" stopColor="#C97A16" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6D3D0A" stopOpacity="0.35" />
          </linearGradient>

          <linearGradient id="warriorInlayGrad" x1="90" y1="68" x2="90" y2="372" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9E1B0E" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#FF5A36" stopOpacity={resolving ? '1' : '0.88'} />
            <stop offset="100%" stopColor="#C97A16" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id="mageInlayGrad" x1="195" y1="36" x2="195" y2="404" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#C026D3" stopOpacity={resolving ? '1' : '0.9'} />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.65" />
          </linearGradient>

          <linearGradient id="sentinelInlayGrad" x1="300" y1="68" x2="300" y2="372" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#2DD4BF" stopOpacity={resolving ? '1' : '0.88'} />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id="medallionMoltenGold" x1="148" y1="176" x2="242" y2="266" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="0.22" stopColor="#FFE08A" />
            <stop offset="0.58" stopColor="#C97A16" />
            <stop offset="100%" stopColor="#5C3106" />
          </linearGradient>

          <radialGradient id="clashVioletCore" cx="44%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#F0ABFC" />
            <stop offset="0.38" stopColor="#C026D3" />
            <stop offset="0.72" stopColor="#4C1D95" />
            <stop offset="100%" stopColor="#07050C" />
          </radialGradient>
        </defs>

        {/* Granite Tile Base */}
        <rect x="0" y="0" width="390" height="440" fill="url(#graniteStoneGrain)" />

        {/* Subtle Solid Cracked-Stone Plates (Carved Bevel Relief) */}
        <polygon points="10,12 128,12 104,76 10,92" fill="#0B0B10" fillOpacity="0.75" stroke="#020204" strokeWidth="2.5" />
        <polyline points="12,88 12,14 124,14" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth="1.2" />

        <polygon points="380,12 262,12 286,76 380,92" fill="#0A0A0F" fillOpacity="0.75" stroke="#020204" strokeWidth="2.5" />
        <polyline points="264,14 378,14 378,88" stroke="#FFB84D" strokeOpacity="0.1" strokeWidth="1.2" />

        <polygon points="10,428 128,428 104,364 10,348" fill="#080B0F" fillOpacity="0.78" stroke="#020204" strokeWidth="2.5" />
        <polyline points="12,352 12,426 124,426" stroke="#2DD4BF" strokeOpacity="0.12" strokeWidth="1.2" />

        <polygon points="380,428 262,428 286,364 380,348" fill="#080A0F" fillOpacity="0.78" stroke="#020204" strokeWidth="2.5" />
        <polyline points="264,426 378,426 378,352" stroke="#38BDF8" strokeOpacity="0.1" strokeWidth="1.2" />

        {/* Outer Forged Stone Frame Trench */}
        <rect x="8" y="8" width="374" height="424" rx="16" stroke="#020203" strokeWidth="7" />
        <rect x="9" y="9" width="372" height="422" rx="15" stroke="#1B1A24" strokeWidth="1.5" />

        {/* Thick Carved Stone Formation Slabs (Upper Opponent & Lower Player) */}
        {/* Opponent Carved Stone Triangle Slab */}
        <polygon
          points="195,46 84,158 306,158"
          fill="#050407"
          fillOpacity="0.58"
          stroke="#020203"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <polygon
          points="195,46 84,158 306,158"
          stroke="#C97A16"
          strokeOpacity="0.52"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <polyline points="84,158 195,46" stroke="#FFE08A" strokeOpacity="0.45" strokeWidth="1.4" />

        {/* Player Carved Stone Triangle Slab */}
        <polygon
          points="195,394 84,282 306,282"
          fill="#040709"
          fillOpacity="0.58"
          stroke="#020203"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <polygon
          points="195,394 84,282 306,282"
          stroke="#0F766E"
          strokeOpacity="0.65"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <polyline points="84,282 306,282" stroke="#2DD4BF" strokeOpacity="0.48" strokeWidth="1.4" />

        {/* 3 Thick Solid Beveled Inlaid Channels (8-10px wide, AO Trench + Metallic Inlay + White/Amber Specular Edge) */}
        {/* WARRIOR Lane (Left: Crimson-Amber) */}
        <path d="M88 86L88 354" stroke="#020203" strokeWidth="11" strokeLinecap="round" />
        <path d="M88 86L88 354" stroke="url(#warriorInlayGrad)" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M85.5 88L85.5 352" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M91 88L91 352" stroke="#020203" strokeOpacity="0.88" strokeWidth="1.5" strokeLinecap="round" />

        {/* MAGE Lane (Center: Amethyst-Violet) */}
        <path d="M195 44L195 396" stroke="#020203" strokeWidth="12" strokeLinecap="round" />
        <path d="M195 44L195 396" stroke="url(#mageInlayGrad)" strokeWidth="7" strokeLinecap="round" />
        <path d="M192.2 46L192.2 394" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M198.2 46L198.2 394" stroke="#020203" strokeOpacity="0.9" strokeWidth="1.5" strokeLinecap="round" />

        {/* SENTINEL Lane (Right: Cobalt-Jade) */}
        <path d="M302 86L302 354" stroke="#020203" strokeWidth="11" strokeLinecap="round" />
        <path d="M302 86L302 354" stroke="url(#sentinelInlayGrad)" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M299.5 88L299.5 352" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M305 88L305 352" stroke="#020203" strokeOpacity="0.88" strokeWidth="1.5" strokeLinecap="round" />

        {/* Thick Beveled Center Clash Trench (Horizontal Seam) */}
        <path d="M16 220L374 220" stroke="#020203" strokeWidth="12" strokeLinecap="round" />
        <path d="M16 220L374 220" stroke="url(#bronzeInlayChannel)" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M18 217.2L372 217.2" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M18 223.2L372 223.2" stroke="#020203" strokeOpacity="0.92" strokeWidth="1.6" strokeLinecap="round" />

        {/* Lane Intersection Bronze/Jade Anchor Wedges */}
        <polygon points="88,209 98,220 88,231 78,220" fill="#030305" stroke="#FF5A36" strokeWidth="2.2" />
        <polygon points="88,214 93,220 88,226 83,220" fill="#FFE08A" />
        <polygon points="302,209 312,220 302,231 292,220" fill="#030305" stroke="#2DD4BF" strokeWidth="2.2" />
        <polygon points="302,214 307,220 302,226 297,220" fill="#FFFFFF" />

        {/* Heavy Raised Carved Black-Stone Octagonal Center Clash Medallion + Solid Cast Shadow */}
        <g>
          {/* Solid Down-Right Cast Shadow Polygon */}
          <polygon
            points="178,180 220,180 245,205 245,247 220,272 178,272 153,247 153,205"
            fill="#010102"
            fillOpacity="0.92"
          />

          {/* Outer Raised Carved Black-Stone Octagon with Molten Gold Rim */}
          <polygon
            points="174,175 216,175 241,200 241,240 216,265 174,265 149,240 149,200"
            fill="#09080E"
            stroke="url(#medallionMoltenGold)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Top-Left Ivory-White Specular Rim & Bottom-Right Shadow Bevel */}
          <polyline points="151,238 151,201 175,177 215,177" stroke="#FFFFFF" strokeOpacity="0.86" strokeWidth="1.4" strokeLinecap="round" />
          <polyline points="239,202 239,239 215,263 175,263" stroke="#020203" strokeOpacity="0.95" strokeWidth="2" strokeLinecap="round" />

          {/* Thick Solid Rune Wedges Anchored in Outer Stone Ring */}
          <polygon points="195,179 201,187 189,187" fill="#FFE08A" />
          <polygon points="195,261 201,253 189,253" fill="#C026D3" />
          <polygon points="153,220 161,214 161,226" fill="#FF5A36" />
          <polygon points="237,220 229,214 229,226" fill="#2DD4BF" />

          {/* Recessed Dark AO Ring + Royal Magenta-Violet Energy Core */}
          <circle cx="195" cy="220" r="28" fill="#030305" stroke="#C026D3" strokeOpacity="0.72" strokeWidth="2" />
          <circle cx="195" cy="220" r="21" fill="url(#clashVioletCore)" stroke="#FFE08A" strokeWidth="1.8" />
          <polygon points="195,204 207,220 195,236 183,220" fill="#1E083D" stroke="#FFFFFF" strokeWidth="1.3" />
          <polygon points="195,209 202,220 195,231 188,220" fill="#FFE08A" />
          <circle cx="195" cy="220" r="3" fill="#FFFFFF" />
        </g>

        {/* Escalation / Awakened Playmat Aura Plates */}
        {(opponentAwakened || escalationActive) && (
          <ellipse cx="195" cy="56" rx="142" ry="44" fill="#FF4D5A" fillOpacity="0.16" />
        )}
        {playerAwakened && (
          <ellipse cx="195" cy="384" rx="142" ry="44" fill="#2DD4BF" fillOpacity="0.16" />
        )}
      </svg>

      {/* Center Reveal Shockwave Ring (only during REVEAL so CLASH_RESOLVE stays <= 8 animations) */}
      {revealing && (
        <div
          aria-hidden="true"
          className="animate-shockwave pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[18] w-36 h-36 flex items-center justify-center"
        >
          <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
            <path
              d="M60 8A52 52 0 1 0 60 112A52 52 0 1 0 60 8ZM60 20A40 40 0 1 1 60 100A40 40 0 1 1 60 20Z"
              fill={resolving ? '#FFE08A' : '#C026D3'}
              fillOpacity="0.78"
            />
          </svg>
        </div>
      )}

      <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col items-center justify-between py-1.5 px-2">
        {children}
      </div>
    </div>
  );
};

interface HpArcProps {
  hp: number;
  maxHp: number;
  side: 'opponent' | 'player';
  shield: number;
  awakened: boolean;
  hitFlash?: boolean;
}

export const HpArcGauge: React.FC<HpArcProps> = ({
  hp,
  maxHp,
  side,
  shield,
  awakened,
  hitFlash = false,
}) => {
  const pct = Math.max(0, Math.min(1, hp / maxHp));
  const isOpp = side === 'opponent';

  return (
    <div className={`relative flex flex-col items-end w-[108px] ${hitFlash ? 'animate-hit-flash' : ''}`}>
      <div
        className={`arena-ao-well relative w-full h-[10px] rounded-full overflow-hidden p-[1.5px] ${
          hitFlash
            ? 'border-[#FFFFFF]'
            : awakened
              ? 'border-[#FF4D5A]'
              : isOpp
                ? 'border-[#FFB84D]/70'
                : 'border-[#2DD4BF]/70'
        }`}
      >
        <div
          className="rpg-bar-fill h-full w-full rounded-full"
          style={{
            transform: `scaleX(${pct})`,
            background: hitFlash
              ? 'linear-gradient(90deg, #DC2626 0%, #FF4D5A 55%, #FFFFFF 100%)'
              : awakened
                ? 'linear-gradient(90deg, #8A1220 0%, #FF4D5A 58%, #FFB84D 100%)'
                : isOpp
                  ? 'linear-gradient(90deg, #8A4B14 0%, #C97A16 48%, #FFB84D 84%, #FFFFFF 100%)'
                  : 'linear-gradient(90deg, #0F766E 0%, #2DD4BF 54%, #38BDF8 86%, #FFFFFF 100%)',
          }}
        />
      </div>

      <div className="mt-0.5 flex items-center gap-1 text-[8.5px] font-black tabular-nums leading-none">
        <span className={awakened ? 'text-[#FF4D5A]' : isOpp ? 'text-[#FFB84D]' : 'text-[#2DD4BF]'}>
          Core <span className="text-[#FFFFFF]">{hp}/{maxHp}</span>
        </span>
        {shield > 0 && <span className="text-[#38BDF8] text-[7.5px]">+{shield}</span>}
        {awakened && <span className="text-[#FF4D5A] text-[7.5px]">·AWAKE</span>}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SOLID 2D ROLE CLASH FX OVERLAY (ZERO BLUR, <= 6 ANIMATED WRAPPERS)       */
/* -------------------------------------------------------------------------- */

export const RoleClashFxOverlay: React.FC<{ clash: ClashSummary }> = ({ clash }) => {
  const warDmgToOppSen = clash.roles.WARRIOR.damageToOpponentCard;
  const oppWarDmgToPlayerSen = clash.roles.WARRIOR.damageToPlayerCard;
  const mageDmgToOpp = clash.roles.MAGE.damageToOpponentCard;
  const senBroken = clash.roles.SENTINEL.opponentCardDefeated || clash.roles.SENTINEL.playerCardDefeated;

  return (
    <div
      aria-hidden="true"
      data-testid="role-clash-fx"
      className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
    >
      {/* 1) WARRIOR (Left Lane): Crimson-Amber Slash + Stone Shards */}
      <div className="animate-warrior-slash absolute left-[4%] top-[28%] w-[112px] h-[118px]">
        <svg viewBox="0 0 130 145" fill="none" className="w-full h-full">
          <path d="M16 116C26 56 64 26 118 22C74 44 46 72 28 124Z" fill="#030305" fillOpacity="0.88" />
          <path d="M12 112C22 52 62 22 116 18C72 40 42 68 24 120Z" fill="#FF5A36" />
          <path d="M18 106C28 54 62 28 110 22C72 40 44 64 26 112Z" fill="#FFFFFF" />
          <polygon points="82,22 90,42 112,38 94,52 104,70 84,58 64,68 74,50 56,38 76,42" fill="#FFE08A" />
          <circle cx="84" cy="48" r="7" fill="#FFFFFF" />
          <polygon points="24,42 36,34 32,48" fill="#FFB84D" />
          <polygon points="104,88 118,82 112,96" fill="#FF5A36" />
        </svg>
      </div>

      {/* 2) SENTINEL (Right Lane): Royal Cobalt-Blue & Jade Heater-Shield Dome */}
      <div className="animate-sentinel-dome absolute right-[8%] top-[27%] w-[78px] h-[86px] flex flex-col items-center justify-center">
        <svg viewBox="0 0 120 136" fill="none" className="w-full h-full">
          <circle
            cx="60"
            cy="68"
            r="50"
            stroke={senBroken ? '#FF4D5A' : '#2DD4BF'}
            strokeOpacity="0.88"
            strokeWidth="3.5"
          />
          <path
            d="M60 16L102 32V68C102 96 84 114 60 124C36 114 18 96 18 68V32L60 16Z"
            fill={senBroken ? '#4A0810' : '#091E3A'}
            fillOpacity="0.9"
            stroke={senBroken ? '#FECACA' : '#38BDF8'}
            strokeWidth="3"
          />
          <polygon
            points="60,24 92,38 60,68 28,38"
            fill={senBroken ? '#DC2626' : '#1D4ED8'}
            fillOpacity="0.78"
            stroke="#2DD4BF"
            strokeWidth="1.6"
          />
          <polygon points="60,24 60,68 28,38" fill="#FFFFFF" fillOpacity="0.35" />
          {senBroken ? (
            <>
              <polygon points="34,42 54,66 40,86" fill="#FF4D5A" />
              <polygon points="86,44 68,68 82,90" fill="#FFE08A" />
            </>
          ) : (
            <circle cx="60" cy="64" r="7" fill="#FFFFFF" stroke="#2DD4BF" strokeWidth="2.2" />
          )}
        </svg>
      </div>

      {/* 3) MAGE (Center Lane): Deep Amethyst-Violet Arcane Star/Eye Sigil */}
      <div className="animate-mage-ribbon absolute left-1/2 -translate-x-1/2 top-[13%] w-[108px] h-[112px] flex flex-col items-center justify-center">
        <svg viewBox="0 0 156 176" fill="none" className="w-full h-full">
          <path
            d="M78 156C50 118 38 88 40 38L52 42C52 84 64 112 78 144C92 112 104 84 104 42L116 38C118 88 106 118 78 156Z"
            fill="#7C3AED"
            fillOpacity="0.92"
          />
          <path
            d="M78 146C62 116 52 88 52 48L60 50C60 84 68 110 78 134C88 110 96 84 96 50L104 48C104 88 94 116 78 146Z"
            fill="#C026D3"
            fillOpacity="0.92"
          />
          <polygon
            points="78,48 88,76 118,80 92,96 102,124 78,106 54,124 64,96 38,80 68,76"
            fill="#A855F7"
            stroke="#FFE08A"
            strokeWidth="1.8"
          />
          <polygon points="78,64 84,82 102,84 86,94 92,110 78,100 64,110 70,94 54,84 72,82" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Single grouped animated container for floating damage badges */}
      <div className="animate-float-dmg pointer-events-none absolute inset-0">
        <div
          className="absolute left-[6%] top-[16%] rounded-md px-2 py-0.5 bg-[#030305] border border-[#FF5A36] text-[12px] font-black text-[#FFFFFF] tabular-nums"
          style={{ boxShadow: '2px 2px 0 #000000' }}
        >
          -{warDmgToOppSen} HP
        </div>
        <div
          className="absolute right-[6%] top-[69%] rounded-md px-2 py-0.5 bg-[#030305] border border-[#FFB84D] text-[12px] font-black text-[#FFFFFF] tabular-nums"
          style={{ boxShadow: '2px 2px 0 #000000' }}
        >
          -{oppWarDmgToPlayerSen} HP
        </div>
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[3%] rounded-md px-2 py-0.5 bg-[#030305] border border-[#C026D3] text-[11.5px] font-black text-[#FFFFFF] tabular-nums"
          style={{ boxShadow: '2px 2px 0 #000000' }}
        >
          -{mageDmgToOpp} HP
        </div>
      </div>
    </div>
  );
};

export const GateRuneCoinSvg: React.FC<{
  spinning?: boolean;
  face?: 'HEADS' | 'TAILS';
  className?: string;
}> = ({ spinning = false, face = 'HEADS', className = 'w-20 h-20' }) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    className={`${className} ${spinning ? 'animate-sigil-spin' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`gateCoinRim-${face}`} x1="8" y1="8" x2="88" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="32%" stopColor="#FFE08A" />
        <stop offset="72%" stopColor="#C97A16" />
        <stop offset="100%" stopColor="#451A03" />
      </linearGradient>
      <radialGradient id={`gateCoinWell-${face}`} cx="36%" cy="30%" r="68%">
        <stop offset="0%" stopColor={face === 'HEADS' ? '#1D4ED8' : '#7C3AED'} />
        <stop offset="55%" stopColor="#0E0A1B" />
        <stop offset="100%" stopColor="#030305" />
      </radialGradient>
    </defs>

    {/* Minted Milled Outer Metal Rim */}
    <circle cx="48" cy="48" r="43" fill={`url(#gateCoinRim-${face})`} stroke="#030305" strokeWidth="2" />
    {/* Milled Ridges */}
    <circle cx="48" cy="48" r="39.5" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.2" />
    <line x1="48" y1="5" x2="48" y2="10" stroke="#7A450A" strokeWidth="2" />
    <line x1="48" y1="86" x2="48" y2="91" stroke="#7A450A" strokeWidth="2" />
    <line x1="5" y1="48" x2="10" y2="48" stroke="#7A450A" strokeWidth="2" />
    <line x1="86" y1="48" x2="91" y2="48" stroke="#7A450A" strokeWidth="2" />
    <line x1="17" y1="17" x2="21" y2="21" stroke="#FFFFFF" strokeWidth="1.8" />
    <line x1="75" y1="17" x2="79" y2="21" stroke="#C97A16" strokeWidth="1.8" />
    <line x1="17" y1="75" x2="21" y2="79" stroke="#C97A16" strokeWidth="1.8" />
    <line x1="75" y1="75" x2="79" y2="79" stroke="#451A03" strokeWidth="1.8" />

    {/* Inner Engraved Obsidian Well */}
    <circle
      cx="48"
      cy="48"
      r="33.5"
      fill={`url(#gateCoinWell-${face})`}
      stroke={face === 'HEADS' ? '#2DD4BF' : '#C026D3'}
      strokeOpacity="0.9"
      strokeWidth="1.6"
    />

    {face === 'HEADS' ? (
      <>
        {/* HEADS: Monarch Gate Crest */}
        <polygon points="48,17 72,48 48,79 24,48" fill="#07070C" stroke="#FFE08A" strokeWidth="1.6" />
        <polygon points="48,25 48,48 31,48" fill="#2DD4BF" />
        <polygon points="48,25 65,48 48,48" fill="#FFE08A" />
        <polygon points="31,48 48,48 48,71" fill="#38BDF8" />
        <polygon points="48,48 65,48 48,71" fill="#1D4ED8" />
        <circle cx="48" cy="48" r="5" fill="#FFFFFF" stroke="#2DD4BF" strokeWidth="1.5" />
      </>
    ) : (
      <>
        {/* TAILS: Reverse Astral Eye & Twin Crescent Sigil */}
        <polygon points="48,18 68,36 60,72 36,72 28,36" fill="#07070C" stroke="#F0ABFC" strokeWidth="1.5" />
        <path
          d="M27 48C33 36 40 32 48 32C56 32 63 36 69 48C63 60 56 64 48 64C40 64 33 60 27 48Z"
          fill="#2E1065"
          stroke="#FFE08A"
          strokeWidth="1.6"
        />
        <circle cx="48" cy="48" r="8.5" fill="#C026D3" stroke="#FFFFFF" strokeWidth="1.2" />
        <polygon points="48,40 51.5,48 48,56 44.5,48" fill="#030305" />
        <circle cx="48" cy="23" r="2.2" fill="#FFE08A" />
      </>
    )}

    {/* Specular Top-Left Glint */}
    <path d="M18 32C24 20 35 14 48 14C34 19 25 26 20 36Z" fill="#FFFFFF" fillOpacity="0.54" />
  </svg>
);

export const GateRuneCoin3D: React.FC<{
  phase: 'IDLE' | 'FLIPPING' | 'LANDED';
  targetFace: 'HEADS' | 'TAILS';
  className?: string;
}> = ({ phase, targetFace, className = 'w-24 h-24' }) => {
  const animClass =
    phase === 'FLIPPING'
      ? targetFace === 'HEADS'
        ? 'animate-coin-flip-heads'
        : 'animate-coin-flip-tails'
      : '';

  const restingTransform =
    phase === 'LANDED'
      ? targetFace === 'HEADS'
        ? 'rotateY(0deg)'
        : 'rotateY(180deg)'
      : 'rotateX(12deg) rotateY(-12deg)';

  return (
    <div
      data-testid="coin-3d-stage"
      data-coin-phase={phase}
      data-coin-face={targetFace}
      className={`relative flex flex-col items-center justify-center ${className}`}
    >
      {/* Carved Obsidian Pedestal Shadow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-2.5 w-[76%] h-4 rounded-full bg-[#020204] border border-[#FFE08A]/35 ${
          phase === 'FLIPPING' ? 'animate-coin-shadow' : ''
        }`}
      />

      {/* Metallic Landing Impact Ring */}
      {phase === 'LANDED' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          fill="none"
          className="animate-coin-impact pointer-events-none absolute -inset-4 w-[calc(100%+32px)] h-[calc(100%+32px)]"
        >
          <circle cx="60" cy="60" r="48" stroke="#FFE08A" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="38" stroke="#2DD4BF" strokeWidth="2" />
        </svg>
      )}

      {/* CSS 3D Perspective Coin */}
      <div className="rpg-perspective-900 w-full h-full">
        <div
          className={`rpg-preserve-3d relative w-full h-full transition-transform duration-300 ${animClass}`}
          style={phase !== 'FLIPPING' ? { transform: restingTransform } : undefined}
        >
          {/* Milled Metallic Rim Depth Layers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] rounded-full bg-[#7A450A] border border-[#FFB84D]/65"
            style={{ transform: 'translateZ(-2px)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] rounded-full bg-[#3E1F04] border border-[#FFE08A]/45"
            style={{ transform: 'translateZ(-4px)' }}
          />

          {/* HEADS (Front Face) */}
          <div
            className="rpg-backface-hidden absolute inset-0"
            style={{ transform: 'translateZ(2px)' }}
          >
            <GateRuneCoinSvg face="HEADS" className="w-full h-full" />
          </div>

          {/* TAILS (Back Face) */}
          <div
            className="rpg-backface-hidden absolute inset-0"
            style={{ transform: 'rotateY(180deg) translateZ(2px)' }}
          >
            <GateRuneCoinSvg face="TAILS" className="w-full h-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PartnerTransferRibbonSvg: React.FC<{
  targetRole: 'WARRIOR' | 'SENTINEL' | 'MAGE';
  className?: string;
}> = ({ targetRole, className = 'w-full h-full' }) => {
  const targetX = targetRole === 'WARRIOR' ? 88 : targetRole === 'SENTINEL' ? 302 : 195;
  const targetY = targetRole === 'MAGE' ? 378 : 292;
  const originY = 248;

  return (
    <svg
      viewBox="0 0 390 440"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="partnerTransferGrad" x1="195" y1={originY} x2={targetX} y2={targetY} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#FFE08A" />
        </linearGradient>
      </defs>
      {/* Solid glowing energy ribbon path from center-docked Partner Offer CTA into target role socket */}
      <path
        d={`M 186 ${originY} C 186 ${originY + 18}, ${targetX - 16} ${targetY - 22}, ${targetX - 4} ${targetY} L ${targetX + 4} ${targetY} C ${targetX + 16} ${targetY - 22}, 204 ${originY + 18}, 204 ${originY} Z`}
        fill="url(#partnerTransferGrad)"
        fillOpacity="0.46"
      />
      <path
        d={`M 195 ${originY} C 195 ${originY + 18}, ${targetX} ${targetY - 20}, ${targetX} ${targetY}`}
        stroke="#2DD4BF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <polygon
        points={`${targetX},${targetY + 10} ${targetX + 7},${targetY - 2} ${targetX},${targetY - 7} ${targetX - 7},${targetY - 2}`}
        fill="#FFFFFF"
        stroke="#2DD4BF"
        strokeWidth="1.5"
      />
    </svg>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  acceptPartnerOffer,
  assignCardToRole,
  canEndPhase,
  completeAriseExtraction,
  createInitialColiseumState,
  doesCardMatchRole,
  getLeaderRoleBanner,
  getNativeRoleSlot,
  getPlayerSkillMonarchLevel,
  hasSovereignsEchoEquipped,
  isCardAssignedToSlot,
  offerPartnerCard,
  ROLE_SLOTS,
  sendStrategyPing,
  STRATEGY_PINGS,
  swapLeaderAfterTurn2,
  triggerAriseShatter,
  unassignRoleSlot,
  type ArenaCard,
  type CoinFace,
  type ColiseumDuelState,
  type GraveyardEntry,
  type RoleSlot,
  type TriggeredEffectBadge,
} from '../arenaEngine';
import {
  getRankTierInfo,
  type ArenaMode,
  type PlayerState,
} from '../gameState';
import {
  assignServerBattleSlots,
  createServer2v2Lobby,
  endServerBattlePhase,
  joinServer2v2Lobby,
  resolveServer2v2LeaderCoin,
  sendServer2v2Action,
  startServerBattle,
  updateServerDeckSlot,
} from '../apiClient';
import {
  ArenaHiddenCardBackSvg,
  ChannelEyeIcon,
  CloseRuneIcon,
  CoreCoinIcon,
  GraveyardSkullIcon,
  GuardShieldIcon,
  HammerSolidIcon,
  HeartSolidIcon,
  LaurelWreathSvg,
  RankCrestShield,
  ShieldSolidIcon,
  SkullSolidIcon,
  StrikeSwordIcon,
  TrophySolidIcon,
  VexBossCrestSvg,
} from '../icons';
import {
  ArenaBoard25D,
  GateRuneCoin3D,
  HpArcGauge,
  PartnerTransferRibbonSvg,
  RoleClashFxOverlay,
} from './ArenaBoardSvg';
import { RpgCard } from './RpgCard';
import { TornPaperRip } from './TornPaperRip';

interface ArenaColiseumProps {
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  mode?: ArenaMode;
  fromScenario?: boolean;
  isFinalTrial?: boolean;
  onClose: () => void;
  onNotice: (msg: string) => void;
}

const PRE_MATCH_SECONDS = 15;
const TURN_TIMER_SECONDS = 40;
const REVEAL_DURATION_MS = 650;
const CLASH_DURATION_MS = 4500;

const ROLE_META: Record<
  RoleSlot,
  {
    title: string;
    hint: string;
    rimAccent: string;
    rimDark: string;
    plaqueBg: string;
    wellGlow: string;
    textColor: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  WARRIOR: {
    title: 'WARRIOR',
    hint: 'STRIKE',
    rimAccent: '#FF5A36',
    rimDark: '#5C1108',
    plaqueBg: 'linear-gradient(180deg, #B82914 0%, #631107 100%)',
    wellGlow: 'radial-gradient(circle at 50% 35%, rgba(255, 90, 54, 0.24), #030305 78%)',
    textColor: '#FFE0D4',
    Icon: StrikeSwordIcon,
  },
  SENTINEL: {
    title: 'SENTINEL',
    hint: 'GUARD',
    rimAccent: '#2DD4BF',
    rimDark: '#0F2B6B',
    plaqueBg: 'linear-gradient(180deg, #1D4ED8 0%, #0F2B6B 100%)',
    wellGlow: 'radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.22), rgba(15, 118, 110, 0.14) 52%, #030305 80%)',
    textColor: '#CCFBF1',
    Icon: GuardShieldIcon,
  },
  MAGE: {
    title: 'MAGE',
    hint: 'CHANNEL',
    rimAccent: '#A855F7',
    rimDark: '#2E1065',
    plaqueBg: 'linear-gradient(180deg, #7C3AED 0%, #3B0764 100%)',
    wellGlow: 'radial-gradient(circle at 50% 35%, rgba(168, 85, 247, 0.26), #030305 78%)',
    textColor: '#F3E8FF',
    Icon: ChannelEyeIcon,
  },
};

function getStatusTagStyle(tag: string): string {
  if (tag === 'WOUNDED' || tag === 'EXPOSED' || tag.startsWith('FROZEN')) {
    return 'bg-[#450A0A] border-[#FF4D5A]/80 text-[#FECACA]';
  }
  if (tag.startsWith('SHIELD') || tag.startsWith('RESONANCE')) {
    return 'bg-[#062623] border-[#2DD4BF]/80 text-[#CCFBF1]';
  }
  if (tag.startsWith('EMPOWER')) {
    return 'bg-[#5C1D0C] border-[#FFB84D]/80 text-[#FFE08A]';
  }
  return 'bg-[#2E1065] border-[#A855F7]/80 text-[#F3E8FF]';
}

const StatusTagStrip: React.FC<{ tags?: string[] }> = ({ tags }) => {
  if (!tags || tags.length === 0) return null;
  return (
    <div className="mt-[2px] flex flex-wrap items-center justify-center gap-0.5 max-w-[82px]">
      {tags.slice(0, 2).map((tag) => (
        <span
          key={tag}
          className={`rounded px-1 py-[0.5px] border text-[5px] font-black tracking-wider uppercase leading-none whitespace-nowrap ${getStatusTagStyle(
            tag,
          )}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
};

const FlipRevealCard: React.FC<{
  side: 'player' | 'opponent';
  card: ArenaCard;
  flipped: boolean;
  wasAlreadyFaceUp?: boolean;
}> = ({ side, card, flipped, wasAlreadyFaceUp = false }) => {
  const showBackInitially = !wasAlreadyFaceUp;
  const isRotated = wasAlreadyFaceUp || flipped;

  return (
    <div className="rpg-perspective-900 relative w-[68px] h-[90px]">
      <div
        className="rpg-card-flip-inner relative w-full h-full"
        style={{
          transform: isRotated
            ? 'rotateY(180deg) translateY(-2px)'
            : 'rotateY(0deg)',
        }}
      >
        {showBackInitially && (
          <div className="rpg-card-face absolute inset-0">
            <ArenaHiddenCardBackSvg side={side} className="w-[68px] h-[90px]" />
          </div>
        )}
        <div className="rpg-card-face-back absolute inset-0">
          <RpgCard
            name={card.name}
            rarity={card.rarity}
            atk={card.atk}
            def={card.def}
            hp={card.currentHp}
            maxHp={card.maxHp}
            special={card.special}
            penaltyTag={card.penaltyTag}
            mythicPenalty={card.mythicPenalty}
            upgradeLevel={card.upgradeLevel}
            artSourceName={card.artSourceName}
            size="slot"
            drained={card.defeated}
          />
        </div>
      </div>
    </div>
  );
};

const CarvedEmptySocketWell: React.FC<{
  role: RoleSlot;
  highlighted: boolean;
}> = ({ role, highlighted }) => {
  const meta = ROLE_META[role];
  const Icon = meta.Icon;

  return (
    <div className="relative w-[68px] h-[90px]">
      {/* Solid down-right cast shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[10px] bg-[#010102]"
      />
      {/* Chiseled black stone socket with class-colored beveled rim */}
      <div
        className="relative w-full h-full rounded-[10px] flex flex-col items-center justify-between p-1.5 overflow-hidden"
        style={{
          background: highlighted ? meta.wellGlow : 'linear-gradient(162deg, #0D0D14 0%, #06060A 55%, #030305 100%)',
          borderTop: `1.5px solid ${highlighted ? '#FFFFFF' : 'rgba(255, 255, 255, 0.42)'}`,
          borderLeft: `1.5px solid ${highlighted ? meta.rimAccent : meta.rimAccent}`,
          borderRight: `1.5px solid ${meta.rimDark}`,
          borderBottom: '2px solid #010102',
          boxShadow: 'inset 2px 3px 0 rgba(0, 0, 0, 0.94), inset -1px -1px 0 rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Dark carved embossed card silhouette (zero dashed lines) */}
        <svg
          viewBox="0 0 60 80"
          fill="none"
          className="pointer-events-none absolute inset-[3px] w-[calc(100%-6px)] h-[calc(100%-6px)]"
          aria-hidden="true"
        >
          <polygon
            points="7,2 53,2 58,7 58,73 53,78 7,78 2,73 2,7"
            fill="#020204"
            fillOpacity="0.86"
            stroke={meta.rimAccent}
            strokeOpacity={highlighted ? '0.85' : '0.32'}
            strokeWidth="1.2"
          />
          <polyline points="3,71 3,8 8,3 52,3" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
          <polygon points="30,10 34,14 30,18 26,14" fill={meta.rimAccent} fillOpacity="0.35" />
        </svg>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-1">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#040407] border"
            style={{
              borderColor: highlighted ? '#FFFFFF' : `${meta.rimAccent}88`,
              boxShadow: 'inset 1px 1.5px 0 #000000',
            }}
          >
            <Icon className="w-4 h-4" />
          </div>
          <span
            className="mt-1 text-[5.8px] font-black tracking-wider uppercase leading-none"
            style={{ color: highlighted ? '#FFFFFF' : 'rgba(248, 250, 252, 0.72)' }}
          >
            {highlighted ? 'TAP PLACE' : meta.hint}
          </span>
        </div>

        {/* Embossed Class Plaque */}
        <div
          className="relative z-10 w-full rounded-[5px] py-[2px] px-1 text-center border-t border-white/40 border-b border-[#020203]"
          style={{ background: meta.plaqueBg }}
        >
          <span className="block text-[6.4px] font-black tracking-wider text-[#FFFFFF] uppercase leading-none">
            {meta.title}
          </span>
        </div>
      </div>
    </div>
  );
};

const PlayerRoleSocket: React.FC<{
  role: RoleSlot;
  card: ArenaCard | null;
  lockedSurvivor: boolean;
  canReplaceSurvivor: boolean;
  phase: ColiseumDuelState['phase'];
  highlighted: boolean;
  flipReady: boolean;
  resolvedCard?: ArenaCard;
  onTap: () => void;
}> = ({
  role,
  card,
  lockedSurvivor,
  canReplaceSurvivor,
  phase,
  highlighted,
  flipReady,
  resolvedCard,
  onTap,
}) => {
  const meta = ROLE_META[role];

  if ((phase === 'REVEAL' || phase === 'CLASH_RESOLVE') && resolvedCard) {
    return (
      <div
        data-testid={`player-slot-${role}`}
        className="relative flex flex-col items-center"
      >
        <FlipRevealCard
          side="player"
          card={resolvedCard}
          flipped={phase === 'CLASH_RESOLVE' || flipReady}
          wasAlreadyFaceUp={lockedSurvivor}
        />
        <span
          className="mt-0.5 rounded px-1.5 py-[1px] bg-[#040407] border text-[6px] font-black tracking-wider uppercase leading-none"
          style={{
            borderColor: resolvedCard.defeated ? '#FF4D5A' : meta.rimAccent,
            color: resolvedCard.defeated ? '#FECACA' : '#FFFFFF',
          }}
        >
          {resolvedCard.defeated ? `${role} KO` : `${role} · ${resolvedCard.currentHp} HP`}
        </span>
        <StatusTagStrip tags={resolvedCard.statusTags} />
      </div>
    );
  }

  if (lockedSurvivor && card) {
    return (
      <button
        type="button"
        data-testid={`player-slot-${role}`}
        onClick={onTap}
        aria-label={`${role} survivor ${card.name} with ${card.currentHp} HP${canReplaceSurvivor ? '. Tap with fresh card to replace.' : ' locked on board.'}`}
        className={`relative flex flex-col items-center cursor-pointer transition-transform ${
          highlighted ? 'scale-[1.06]' : ''
        }`}
      >
        <RpgCard
          name={card.name}
          rarity={card.rarity}
          atk={card.atk}
          def={card.def}
          hp={card.currentHp}
          maxHp={card.maxHp}
          special={card.special}
          penaltyTag={card.penaltyTag}
          mythicPenalty={card.mythicPenalty}
          upgradeLevel={card.upgradeLevel}
          artSourceName={card.artSourceName}
          size="slot"
        />
        <span
          className={`mt-0.5 rounded px-1.5 py-[1px] text-[6px] font-black tracking-wider uppercase leading-none border ${
            highlighted && canReplaceSurvivor
              ? 'bg-[#3A1707] border-[#FFB84D] text-[#FFE08A]'
              : 'bg-[#051B1E] border-[#2DD4BF]/80 text-[#FFFFFF]'
          }`}
        >
          {highlighted && canReplaceSurvivor
            ? 'TAP REPLACE'
            : `${canReplaceSurvivor ? 'KEEP' : 'LOCKED'} · ${card.currentHp} HP`}
        </span>
        <StatusTagStrip tags={card.statusTags} />
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid={`player-slot-${role}`}
      onClick={onTap}
      disabled={phase !== 'PLANNING'}
      aria-label={
        card
          ? `${role} socket assigned ${card.name} face-down. Tap to return before End Phase.`
          : `${role} socket empty. Tap to assign selected card.`
      }
      className={`relative flex flex-col items-center cursor-pointer transition-transform active:scale-95 ${
        highlighted ? 'scale-[1.06]' : ''
      }`}
    >
      {card ? (
        <div className="flex flex-col items-center">
          <ArenaHiddenCardBackSvg side="player" className="w-[68px] h-[90px]" />
          <span
            className="mt-0.5 rounded px-1.5 py-[1px] bg-[#040407] border text-[6px] font-black tracking-wider text-[#FFFFFF] uppercase max-w-[78px] truncate leading-none"
            style={{ borderColor: meta.rimAccent }}
          >
            {card.resonanceBonus ? '+1 ' : ''}
            {role} · {card.name.split(',')[0]}
          </span>
        </div>
      ) : (
        <CarvedEmptySocketWell role={role} highlighted={highlighted} />
      )}
    </button>
  );
};

const OpponentRoleSocket: React.FC<{
  role: RoleSlot;
  phase: ColiseumDuelState['phase'];
  lockedSurvivorCard: ArenaCard | null;
  lockedSurvivor: boolean;
  flipReady: boolean;
  revealedCard?: ArenaCard;
}> = ({ role, phase, lockedSurvivorCard, lockedSurvivor, flipReady, revealedCard }) => {
  const meta = ROLE_META[role];
  const isRevealOrClash = (phase === 'REVEAL' || phase === 'CLASH_RESOLVE') && revealedCard;

  if (isRevealOrClash) {
    return (
      <div data-testid={`opp-slot-${role}`} className="relative flex flex-col items-center">
        <FlipRevealCard
          side="opponent"
          card={revealedCard}
          flipped={phase === 'CLASH_RESOLVE' || flipReady}
          wasAlreadyFaceUp={lockedSurvivor}
        />
        <span
          className="mt-0.5 rounded px-1.5 py-[1px] bg-[#040407] border text-[6px] font-black tracking-wider uppercase leading-none"
          style={{
            borderColor: revealedCard.defeated ? '#FF4D5A' : meta.rimAccent,
            color: revealedCard.defeated ? '#FECACA' : '#FFFFFF',
          }}
        >
          {revealedCard.defeated ? `${role} KO` : `${role} · ${resolvedHpText(revealedCard)}`}
        </span>
        <StatusTagStrip tags={revealedCard.statusTags} />
      </div>
    );
  }

  if (lockedSurvivor && lockedSurvivorCard) {
    return (
      <div data-testid={`opp-slot-${role}`} className="relative flex flex-col items-center">
        <RpgCard
          name={lockedSurvivorCard.name}
          rarity={lockedSurvivorCard.rarity}
          atk={lockedSurvivorCard.atk}
          def={lockedSurvivorCard.def}
          hp={lockedSurvivorCard.currentHp}
          maxHp={lockedSurvivorCard.maxHp}
          special={lockedSurvivorCard.special}
          penaltyTag={lockedSurvivorCard.penaltyTag}
          mythicPenalty={lockedSurvivorCard.mythicPenalty}
          upgradeLevel={lockedSurvivorCard.upgradeLevel}
          artSourceName={lockedSurvivorCard.artSourceName}
          size="slot"
        />
        <span className="mt-0.5 rounded px-1.5 py-[1px] bg-[#040407] border border-[#FFB84D]/75 text-[6px] font-black tracking-wider text-[#FFFFFF] uppercase leading-none">
          {role} · {lockedSurvivorCard.currentHp} HP
        </span>
        <StatusTagStrip tags={lockedSurvivorCard.statusTags} />
      </div>
    );
  }

  return (
    <div data-testid={`opp-slot-${role}`} className="relative flex flex-col items-center">
      <div className="flex flex-col items-center">
        <ArenaHiddenCardBackSvg side="opponent" className="w-[68px] h-[90px]" />
        <span
          className="mt-0.5 rounded px-1.5 py-[1px] bg-[#040407] border text-[6px] font-black tracking-wider text-[#FFFFFF] uppercase leading-none"
          style={{ borderColor: meta.rimAccent }}
        >
          {role}
        </span>
      </div>
    </div>
  );
};

function resolvedHpText(card: ArenaCard): string {
  return `${card.currentHp} HP`;
}

const TimerRingBadge: React.FC<{
  secondsLeft: number;
  maxSeconds: number;
  active: boolean;
  tone: 'amber' | 'cyan';
  children: React.ReactNode;
}> = ({ secondsLeft, maxSeconds, active, tone, children }) => {
  const pct = active ? Math.max(0, Math.min(1, secondsLeft / maxSeconds)) : 0;
  const rightDeg = pct > 0.5 ? (pct - 0.5) * 360 : 0;
  const leftDeg = pct >= 0.5 ? 180 : pct * 360;
  const ringColor = secondsLeft <= 8 ? '#FF4D5A' : tone === 'amber' ? '#FFB84D' : '#2DD4BF';

  return (
    <div className="relative w-8 h-8 flex items-center justify-center shrink-0 rounded-full bg-[#030305]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border border-white/15"
      />
      {active && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: 'inset(0 0 0 50%)' }}
          >
            <div
              className="w-full h-full transition-transform duration-500 linear"
              style={{ transform: `rotate(${rightDeg}deg)` }}
            >
              <div
                className="w-1/2 h-full rounded-l-full border-2 border-r-0"
                style={{ borderColor: ringColor }}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: 'inset(0 50% 0 0)' }}
          >
            <div
              className="w-full h-full transition-transform duration-500 linear"
              style={{ transform: `rotate(${leftDeg}deg)` }}
            >
              <div
                className="ml-[50%] w-1/2 h-full rounded-r-full border-2 border-l-0"
                style={{ borderColor: ringColor }}
              />
            </div>
          </div>
        </>
      )}
      {children}
    </div>
  );
};

function getBadgeToneClasses(tone: TriggeredEffectBadge['tone']): string {
  switch (tone) {
    case 'crimson':
      return 'bg-[#450A0A] border-[#EF4444]/85 text-[#FECACA]';
    case 'cyan':
      return 'bg-[#082F49] border-[#38BDF8]/85 text-[#BAE6FD]';
    case 'violet':
      return 'bg-[#2E1065] border-[#A855F7]/85 text-[#E9D5FF]';
    case 'emerald':
      return 'bg-[#064E3B] border-[#34D399]/85 text-[#A7F3D0]';
    case 'amber':
      return 'bg-[#451A03] border-[#F59E0B]/85 text-[#FEF3C7]';
  }
}

const GraveyardOverlay: React.FC<{
  title: string;
  entries: GraveyardEntry[];
  onClose: () => void;
}> = ({ title, entries, onClose }) => {
  return (
    <div
      data-testid="graveyard-overlay"
      className="absolute inset-0 z-50 bg-[#070414] flex flex-col p-3.5 animate-window-enter"
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <GraveyardSkullIcon className="w-5 h-5" />
          <div>
            <h2 className="rpg-engraved-title text-sm font-black tracking-wider text-[#F8FAFC] uppercase">
              {title}
            </h2>
            <p className="text-[10px] font-bold text-[#94A3B8]">
              {entries.length} shattered vessel{entries.length === 1 ? '' : 's'} (permanently lost)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Graveyard"
          className="w-8 h-8 rounded-lg bg-[#160B2E] border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:text-white cursor-pointer"
        >
          <CloseRuneIcon className="w-4 h-4" />
        </button>
      </div>

      <div
        data-scrollable="true"
        className="flex-1 min-h-0 overflow-y-auto pt-2.5 flex flex-col gap-2"
      >
        {entries.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <GraveyardSkullIcon className="w-10 h-10 opacity-45 mb-2" />
            <p className="text-xs font-extrabold text-[#CBD5E1]">No cards lost yet.</p>
            <p className="mt-1 text-[10.5px] text-[#94A3B8]">
              Cards reduced to 0 HP shatter permanently into the Graveyard.
            </p>
          </div>
        ) : (
          entries.map((entry, idx) => (
            <div
              key={`${entry.card.id}-${idx}`}
              className="rounded-xl bg-[#100824] border border-[#EF4444]/40 p-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-12 rounded-md bg-[#1D0B38] border border-white/25 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[7px] font-black text-[#FDE68A] uppercase">
                    T{entry.turnLost}
                  </span>
                  <span className="text-[6.5px] font-bold text-[#FCA5A5] uppercase">
                    {entry.role.slice(0, 3)}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-[#F8FAFC] truncate">
                    {entry.card.name}
                  </p>
                  <p className="text-[9.5px] font-bold text-[#93C5FD] tabular-nums">
                    ATK {entry.card.atk} · DEF {entry.card.def} · {entry.card.special}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-semibold text-[#FCA5A5]">
                    {entry.causeOfDeath}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded px-1.5 py-0.5 bg-[#450A0A] border border-[#EF4444]/60 text-[8px] font-black text-[#FECACA] uppercase">
                0 HP
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const ArenaColiseum: React.FC<ArenaColiseumProps> = ({
  player,
  setPlayer,
  mode = '1v1',
  fromScenario = false,
  isFinalTrial = false,
  onClose,
  onNotice,
}) => {
  const shadowMonarchLevel = getPlayerSkillMonarchLevel(player);
  const sovereignsEchoEquipped = hasSovereignsEchoEquipped(player);
  const [duel, setDuel] = useState<ColiseumDuelState>(() =>
    createInitialColiseumState(player.selectedStance, player.deck, {
      shadowMonarchLevel,
      mode,
      playerName: player.username,
      playerRank: player.rank,
      playerWinStreak: player.streak,
      isFinalTrial,
    }),
  );
  const [initializingBattle, setInitializingBattle] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    mode === '2v2' ? PRE_MATCH_SECONDS : TURN_TIMER_SECONDS,
  );
  const [flipReady, setFlipReady] = useState<boolean>(false);
  const [coinPhase, setCoinPhase] = useState<'IDLE' | 'FLIPPING' | 'LANDED'>('IDLE');
  const [coinTargetFace, setCoinTargetFace] = useState<CoinFace>('HEADS');
  const [coinCall, setCoinCall] = useState<CoinFace | null>(null);
  const [coinLandedText, setCoinLandedText] = useState<string | null>(null);
  const [graveyardModalSide, setGraveyardModalSide] = useState<'PLAYER' | 'OPPONENT' | null>(null);
  const [activeHandTab, setActiveHandTab] = useState<'PLAYER' | 'PARTNER'>('PLAYER');
  const outcomeAppliedRef = useRef(false);
  const coinTimersRef = useRef<number[]>([]);
  const duelRef = useRef(duel);
  duelRef.current = duel;

  const serverSessionRef = useRef<{
    battleId: string;
    seed: string;
    nonce: string;
    lobbyId?: string;
  } | null>(null);
  const pendingTurnRef = useRef<{
    clashedDuel: ColiseumDuelState;
    nextDuel: ColiseumDuelState;
    serverPlayer: PlayerState;
    rewardsBlocked: boolean;
  } | null>(null);
  const battleEpochRef = useRef(0);
  const battleReadyPromiseRef = useRef<Promise<void>>(Promise.resolve());
  const assignQueueRef = useRef<Promise<void>>(Promise.resolve());
  const submittingPhaseRef = useRef(false);

  const is2v2 = duel.mode === '2v2';
  const coinFlipping = coinPhase !== 'IDLE';

  const startServerSession = (epoch: number) => {
    setInitializingBattle(true);
    serverSessionRef.current = null;
    pendingTurnRef.current = null;
    submittingPhaseRef.current = false;
    assignQueueRef.current = Promise.resolve();

    const readyPromise = (async () => {
      try {
        const res =
          mode === '2v2'
            ? await createServer2v2Lobby({ fromScenario }).then((created) =>
                created.lobbyId
                  ? joinServer2v2Lobby({ lobbyId: created.lobbyId })
                  : created,
              )
            : await startServerBattle({ mode: '1v1', fromScenario, isFinalTrial });

        if (battleEpochRef.current !== epoch) return;
        serverSessionRef.current = {
          battleId: res.battleId,
          seed: res.seed,
          nonce: res.nonce,
          lobbyId: res.lobbyId,
        };
        setDuel(res.duel);
      } catch (err) {
        if (battleEpochRef.current === epoch) {
          onNotice(err instanceof Error ? err.message : 'Unable to start server battle.');
        }
      } finally {
        if (battleEpochRef.current === epoch) {
          setInitializingBattle(false);
        }
      }
    })();

    battleReadyPromiseRef.current = readyPromise;
  };

  useEffect(() => {
    const epoch = battleEpochRef.current + 1;
    battleEpochRef.current = epoch;
    startServerSession(epoch);
    return () => {
      battleEpochRef.current += 1;
    };
  }, [mode, fromScenario, isFinalTrial]);

  const clearCoinTimers = () => {
    coinTimersRef.current.forEach((id) => window.clearTimeout(id));
    coinTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearCoinTimers();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (graveyardModalSide) setGraveyardModalSide(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, graveyardModalSide]);

  const enqueueSlotsSync = (slots: Partial<Record<RoleSlot, string | null>>) => {
    assignQueueRef.current = assignQueueRef.current
      .then(async () => {
        await battleReadyPromiseRef.current;
        const session = serverSessionRef.current;
        if (!session || duelRef.current.phase !== 'PLANNING') return;
        await assignServerBattleSlots({
          battleId: session.battleId,
          slots,
        });
      })
      .catch(() => {});
  };

  const resolvePreMatchWithServer = async (
    method: 'COIN_FLIP' | 'AUTO_CHOOSE' | 'CLAIM_CLASH',
    call?: CoinFace,
  ) => {
    await battleReadyPromiseRef.current;
    const session = serverSessionRef.current;
    if (!session) throw new Error('Battle session not initialized.');
    return resolveServer2v2LeaderCoin({
      battleId: session.battleId,
      method,
      call,
    });
  };

  const submitEndPhaseToServer = async (timeoutAutoAssign: boolean) => {
    if (submittingPhaseRef.current) return;
    submittingPhaseRef.current = true;
    const epoch = battleEpochRef.current;
    try {
      await battleReadyPromiseRef.current;
      await assignQueueRef.current.catch(() => {});
      if (battleEpochRef.current !== epoch) return;

      const cur = duelRef.current;
      const session = serverSessionRef.current;
      if (!session || cur.phase !== 'PLANNING') return;

      const slotsPayload: Partial<Record<RoleSlot, string | null>> = {
        WARRIOR: cur.playerSlots.WARRIOR?.id ?? null,
        SENTINEL: cur.playerSlots.SENTINEL?.id ?? null,
        MAGE: cur.playerSlots.MAGE?.id ?? null,
      };

      const res = await endServerBattlePhase({
        battleId: session.battleId,
        turn: cur.turn,
        slots: slotsPayload,
        playerHp: cur.playerHp,
        opponentHp: cur.opponentHp,
        seed: session.seed,
        nonce: session.nonce,
        timeoutAutoAssign,
      });
      if (battleEpochRef.current !== epoch) return;

      pendingTurnRef.current = {
        clashedDuel: res.clashedDuel,
        nextDuel: res.nextDuel,
        serverPlayer: res.player,
        rewardsBlocked: res.rewardsBlocked,
      };

      const revealedPlayerForm = res.clashedDuel.lastClash?.playerFormation ?? null;
      const revealedOppForm = res.clashedDuel.lastClash?.opponentFormation ?? null;
      const deployedIds = new Set(
        revealedPlayerForm ? ROLE_SLOTS.map((r) => revealedPlayerForm[r].id) : [],
      );

      setDuel((prev) => ({
        ...prev,
        phase: 'REVEAL',
        playerHand: prev.playerHand.filter((c) => !deployedIds.has(c.id)),
        partnerHand: prev.partnerHand.filter((c) => !deployedIds.has(c.id)),
        pendingPlayerFormation: revealedPlayerForm,
        pendingOpponentFormation: revealedOppForm,
        combatLog: [
          'Both commanders lock formations — REVEALING...',
          'WARRIOR · SENTINEL · MAGE prepare simultaneous clash!',
        ],
      }));
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Unable to lock clash phase.');
    } finally {
      submittingPhaseRef.current = false;
    }
  };

  // 15s Pre-Match Countdown (2v2) & 40s Planning Countdown (1v1 & 2v2)
  useEffect(() => {
    if ((duel.phase !== 'PRE_MATCH' && duel.phase !== 'PLANNING') || initializingBattle) return;
    const limit = duel.phase === 'PRE_MATCH' ? PRE_MATCH_SECONDS : TURN_TIMER_SECONDS;
    setSecondsLeft(limit);

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          const curPhase = duelRef.current.phase;
          if (curPhase === 'PRE_MATCH') {
            void resolvePreMatchWithServer('AUTO_CHOOSE')
              .then((res) => setDuel(res.duel))
              .catch(() => {});
          } else if (curPhase === 'PLANNING') {
            void submitEndPhaseToServer(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [duel.phase, duel.turn, initializingBattle]);

  // Stage A: Simultaneous 3D flip upon entering REVEAL
  useEffect(() => {
    if (duel.phase !== 'REVEAL') {
      setFlipReady(false);
      return;
    }
    setFlipReady(false);
    const raf = window.setTimeout(() => setFlipReady(true), 24);
    const resolveTimer = window.setTimeout(() => {
      const pending = pendingTurnRef.current;
      if (pending) {
        setDuel(pending.clashedDuel);
      }
    }, REVEAL_DURATION_MS);
    return () => {
      window.clearTimeout(raf);
      window.clearTimeout(resolveTimer);
    };
  }, [duel.phase]);

  // Stage B & C: Display Combat Plaques & Impact FX then advance cleanly
  useEffect(() => {
    if (duel.phase !== 'CLASH_RESOLVE') return;
    const t = window.setTimeout(() => {
      const pending = pendingTurnRef.current;
      if (pending) {
        setDuel(pending.nextDuel);
      }
    }, CLASH_DURATION_MS);
    return () => window.clearTimeout(t);
  }, [duel.phase]);

  // Authoritative server progression hydration on DUEL_END
  useEffect(() => {
    if (duel.phase !== 'DUEL_END' || outcomeAppliedRef.current) return;
    const pending = pendingTurnRef.current;
    if (!pending) return;
    outcomeAppliedRef.current = true;
    setPlayer(pending.serverPlayer);
    if (pending.rewardsBlocked) {
      onNotice('Account flagged for review: positive rewards restricted.');
    }
  }, [duel.phase, setPlayer, onNotice]);

  useEffect(() => {
    if (duel.phase !== 'ARISE_SHATTER') return;
    const t = window.setTimeout(() => {
      setDuel((cur) => completeAriseExtraction(cur));
    }, 850);
    return () => window.clearTimeout(t);
  }, [duel.phase]);

  // Reset hand tab to PLAYER when turn changes cleanly
  useEffect(() => {
    setActiveHandTab('PLAYER');
  }, [duel.turn, duel.leaderSide]);

  const handleCoinFlipChoice = async (call: CoinFace) => {
    if (duel.phase !== 'PRE_MATCH' || coinPhase !== 'IDLE' || initializingBattle) return;
    clearCoinTimers();
    try {
      const res = await resolvePreMatchWithServer('COIN_FLIP', call);
      const resultFace: CoinFace = res.leaderDecision?.coinResult ?? call;
      const playerLeads = res.duel.leaderSide === 'PLAYER';
      setCoinCall(call);
      setCoinTargetFace(resultFace);
      setCoinPhase('FLIPPING');
      setCoinLandedText(null);

      const landId = window.setTimeout(() => {
        setCoinPhase('LANDED');
        setCoinLandedText(
          `${resultFace}! ${
            playerLeads
              ? `LEADER: ${res.duel.playerName} — COMMANDER`
              : `LEADER: ${res.duel.partnerName} — COMMANDER`
          }`,
        );
      }, 2200);

      const doneId = window.setTimeout(() => {
        setCoinPhase('IDLE');
        setCoinLandedText(null);
        setDuel(res.duel);
      }, 3050);

      coinTimersRef.current = [landId, doneId];
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Coin flip failed.');
    }
  };

  const handleAutoChooseLeader = async () => {
    if (duel.phase !== 'PRE_MATCH' || coinPhase !== 'IDLE' || initializingBattle) return;
    clearCoinTimers();
    try {
      const res = await resolvePreMatchWithServer('AUTO_CHOOSE');
      setDuel(res.duel);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Leader selection failed.');
    }
  };

  const handleClaimLeadershipClash = async () => {
    if (duel.phase !== 'PRE_MATCH' || coinPhase !== 'IDLE' || initializingBattle) return;
    clearCoinTimers();
    try {
      const res = await resolvePreMatchWithServer('CLAIM_CLASH');
      setDuel(res.duel);
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Leadership claim failed.');
    }
  };

  const handleCardTap = (cardId: string) => {
    if (duel.phase !== 'PLANNING' || initializingBattle) return;
    const assignedSlot = isCardAssignedToSlot(duel.playerSlots, cardId);
    if (assignedSlot && activeHandTab === 'PLAYER' && duel.leaderSide === 'PLAYER') {
      setDuel((cur) => {
        const next = unassignRoleSlot(cur, assignedSlot);
        enqueueSlotsSync({
          WARRIOR: next.playerSlots.WARRIOR?.id ?? null,
          SENTINEL: next.playerSlots.SENTINEL?.id ?? null,
          MAGE: next.playerSlots.MAGE?.id ?? null,
        });
        return next;
      });
      return;
    }
    setDuel((cur) => ({
      ...cur,
      selectedHandCardId: cur.selectedHandCardId === cardId ? null : cardId,
    }));
  };

  const handleSocketTap = (role: RoleSlot) => {
    if (duel.phase !== 'PLANNING' || initializingBattle) return;
    if (is2v2 && duel.leaderSide === 'PARTNER') {
      if (duel.selectedHandCardId) {
        const offerCardId = duel.selectedHandCardId;
        setDuel((cur) => offerPartnerCard(cur, offerCardId, role));
        const session = serverSessionRef.current;
        if (session) {
          void sendServer2v2Action({
            battleId: session.battleId,
            action: 'OFFER',
            cardId: offerCardId,
            targetRole: role,
          })
            .then((res) => setDuel(res.duel))
            .catch(() => {});
        }
        onNotice(`Offered card to @Kael for ${role}!`);
      } else {
        onNotice('@Kael commands this turn — tap a card in your hand to OFFER TO LEADER.');
      }
      return;
    }

    if (duel.playerSlotsLocked[role] && !is2v2) {
      onNotice(`${duel.playerSlots[role]?.name ?? role} survives on board until destroyed.`);
      return;
    }

    const existing = duel.playerSlots[role];
    const selectedId = duel.selectedHandCardId;

    if (duel.playerSlotsLocked[role] && is2v2) {
      if (selectedId) {
        setDuel((cur) => {
          const next = assignCardToRole(cur, selectedId, role);
          enqueueSlotsSync({
            WARRIOR: next.playerSlots.WARRIOR?.id ?? null,
            SENTINEL: next.playerSlots.SENTINEL?.id ?? null,
            MAGE: next.playerSlots.MAGE?.id ?? null,
          });
          return next;
        });
      } else {
        onNotice(`Keeping ${existing?.name ?? role} (${existing?.currentHp ?? 0} HP). Select a fresh card to replace.`);
      }
      return;
    }

    if (existing && (!selectedId || existing.id === selectedId)) {
      setDuel((cur) => {
        const next = unassignRoleSlot(cur, role);
        enqueueSlotsSync({
          WARRIOR: next.playerSlots.WARRIOR?.id ?? null,
          SENTINEL: next.playerSlots.SENTINEL?.id ?? null,
          MAGE: next.playerSlots.MAGE?.id ?? null,
        });
        return next;
      });
      return;
    }

    if (selectedId) {
      const selectedCard =
        duel.playerHand.find((c) => c.id === selectedId) ??
        duel.partnerHand.find((c) => c.id === selectedId);
      if (selectedCard && doesCardMatchRole(selectedCard, role)) {
        setDuel((cur) => {
          const next = assignCardToRole(cur, selectedId, role);
          enqueueSlotsSync({
            WARRIOR: next.playerSlots.WARRIOR?.id ?? null,
            SENTINEL: next.playerSlots.SENTINEL?.id ?? null,
            MAGE: next.playerSlots.MAGE?.id ?? null,
          });
          return next;
        });
        return;
      }
    }

    const unassigned = duel.playerHand.filter(
      (c) => isCardAssignedToSlot(duel.playerSlots, c.id) === null,
    );
    const matching =
      unassigned.find((c) => doesCardMatchRole(c, role)) ??
      (selectedId ? duel.playerHand.find((c) => c.id === selectedId) : undefined) ??
      unassigned[0];
    if (matching) {
      setDuel((cur) => {
        const next = assignCardToRole(cur, matching.id, role);
        enqueueSlotsSync({
          WARRIOR: next.playerSlots.WARRIOR?.id ?? null,
          SENTINEL: next.playerSlots.SENTINEL?.id ?? null,
          MAGE: next.playerSlots.MAGE?.id ?? null,
        });
        return next;
      });
    }
  };

  const handleOfferSelectedCard = () => {
    if (!is2v2 || duel.phase !== 'PLANNING' || !duel.selectedHandCardId || initializingBattle) return;
    const card =
      duel.playerHand.find((c) => c.id === duel.selectedHandCardId) ??
      duel.partnerHand.find((c) => c.id === duel.selectedHandCardId);
    if (!card) return;
    const targetRole = getNativeRoleSlot(card);
    setDuel((cur) => offerPartnerCard(cur, card.id, targetRole));
    const session = serverSessionRef.current;
    if (session) {
      void sendServer2v2Action({
        battleId: session.battleId,
        action: 'OFFER',
        cardId: card.id,
        targetRole,
      })
        .then((res) => setDuel(res.duel))
        .catch(() => {});
    }
    onNotice(`Transfer Ribbon linked ${card.name} → ${targetRole} (+1 Special)!`);
  };

  const handleAcceptPartnerOffer = () => {
    if (!is2v2 || duel.phase !== 'PLANNING' || !duel.partnerOffer || initializingBattle) return;
    setDuel((cur) => acceptPartnerOffer(cur));
    const session = serverSessionRef.current;
    if (session) {
      void sendServer2v2Action({
        battleId: session.battleId,
        action: 'ACCEPT_OFFER',
      })
        .then((res) => setDuel(res.duel))
        .catch(() => {});
    }
  };

  const handleSendPing = (pingId: (typeof STRATEGY_PINGS)[number]['id']) => {
    if (!is2v2 || duel.phase !== 'PLANNING' || initializingBattle) return;
    setDuel((cur) => sendStrategyPing(cur, pingId));
    const session = serverSessionRef.current;
    if (session) {
      void sendServer2v2Action({
        battleId: session.battleId,
        action: 'PING',
        pingId,
      })
        .then((res) => setDuel(res.duel))
        .catch(() => {});
    }
  };

  const handleSwapLeader = () => {
    if (!duel.canSwapLeader || initializingBattle) return;
    setDuel((cur) => swapLeaderAfterTurn2(cur));
    const session = serverSessionRef.current;
    if (session) {
      void sendServer2v2Action({
        battleId: session.battleId,
        action: 'SWAP_LEADER',
      })
        .then((res) => setDuel(res.duel))
        .catch(() => {});
    }
    onNotice('Leader role swapped for Turns 3–4!');
  };

  const handleEndPhase = () => {
    if (!canEndPhase(duel) || initializingBattle) return;
    void submitEndPhaseToServer(false);
  };

  const handleContinueAfterClash = () => {
    if (duel.phase !== 'CLASH_RESOLVE') return;
    const pending = pendingTurnRef.current;
    if (pending) {
      setDuel(pending.nextDuel);
    }
  };

  const handleRestart = () => {
    clearCoinTimers();
    setCoinPhase('IDLE');
    setCoinLandedText(null);
    outcomeAppliedRef.current = false;
    setDuel(
      createInitialColiseumState(player.selectedStance, player.deck, {
        shadowMonarchLevel,
        mode,
        playerName: player.username,
        playerRank: player.rank,
        playerWinStreak: player.streak,
        isFinalTrial,
      }),
    );
    const epoch = battleEpochRef.current + 1;
    battleEpochRef.current = epoch;
    startServerSession(epoch);
  };

  const escalationActive = duel.turn >= 3;
  const playerAwakened = duel.playerHp <= 3;
  const opponentAwakened = duel.opponentHp <= 3;
  const isPreMatch = duel.phase === 'PRE_MATCH';
  const isPlanning = duel.phase === 'PLANNING';
  const isRevealing = duel.phase === 'REVEAL';
  const isResolving = duel.phase === 'CLASH_RESOLVE';
  const readyToEndPhase = canEndPhase(duel);
  const assignedCount = ROLE_SLOTS.filter((r) => duel.playerSlots[r] !== null).length;

  // Strictly 3 active cards max in hand; Reserve holds up to 3 remaining pool cards
  const visibleHandCards =
    is2v2 && activeHandTab === 'PARTNER'
      ? duel.partnerHand.slice(0, 3)
      : duel.playerHand.slice(0, 3);
  const activeReserveCount =
    is2v2 && activeHandTab === 'PARTNER'
      ? duel.partnerReserve.length
      : duel.playerReserve.length;

  const selectedHandCard = duel.selectedHandCardId
    ? duel.playerHand.find((c) => c.id === duel.selectedHandCardId) ??
      duel.partnerHand.find((c) => c.id === duel.selectedHandCardId) ??
      null
    : null;

  const showOfferAction =
    is2v2 &&
    isPlanning &&
    selectedHandCard !== null &&
    (activeHandTab === 'PARTNER' || duel.leaderSide === 'PARTNER');

  const showTransferRibbon =
    is2v2 && isPlanning && duel.partnerOffer !== null && !duel.partnerOffer.accepted;

  const banner = getLeaderRoleBanner(duel);

  const oppHit = isResolving && (duel.lastClash?.totalCoreDamageToOpponent ?? 0) > 0;
  const playerHit = isResolving && (duel.lastClash?.totalCoreDamageToPlayer ?? 0) > 0;

  const resolvedPlayerForm = isRevealing
    ? duel.pendingPlayerFormation
    : isResolving
      ? duel.lastClash?.playerFormation ?? null
      : null;

  const resolvedOppForm = isRevealing
    ? duel.pendingOpponentFormation
    : isResolving
      ? duel.lastClash?.opponentFormation ?? null
      : null;

  const bestCard = duel.bestMatchCard ?? duel.playerHand[0];
  const isVictory = duel.winner === 'PLAYER';
  const isDraw = duel.winner === 'DRAW';
  const coresEarned = isVictory ? duel.coresReward + duel.mvpBonusCores : 0;
  const rpSigned = duel.rpReward >= 0 ? `+${duel.rpReward}` : `${duel.rpReward}`;
  const summaryCards =
    duel.lostCards.length > 0 ? duel.lostCards : duel.playedCards.slice(0, 3);

  return (
    <div
      role="region"
      aria-label={is2v2 ? '2v2 Twin Vessel Command Arena' : 'Astral Coliseum Arena'}
      data-testid="arena-screen"
      data-mode={duel.mode}
      className="rpg-contain absolute inset-0 bottom-[58px] z-40 flex flex-col overflow-hidden bg-[#030305]"
    >
      {/* ZONE 1: OPPONENT HUD CAPSULE + GRAVEYARD WELL */}
      <header className="shrink-0 px-2.5 pt-1.5">
        <div className="arena-capsule-opp rounded-[18px] px-2.5 py-1.5 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <TimerRingBadge
              secondsLeft={secondsLeft}
              maxSeconds={isPreMatch ? PRE_MATCH_SECONDS : TURN_TIMER_SECONDS}
              active={isPlanning || isPreMatch}
              tone="amber"
            >
              <VexBossCrestSvg className="relative z-10 w-6 h-6" />
            </TimerRingBadge>

            <div className="min-w-0">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <span className="text-[11px] font-black text-[#FFFFFF] truncate leading-tight">
                  {duel.opponentName}
                </span>
                <span className="text-[9px] font-black text-[#FFB84D] shrink-0">
                  • {duel.opponentRankLabel}
                </span>
              </div>
              <p className="text-[7.5px] font-bold text-[#FDBA74] tracking-[0.06em] whitespace-nowrap leading-none mt-0.5">
                {isPreMatch
                  ? 'Pre-Match Leader • 15s'
                  : isPlanning
                    ? is2v2
                      ? '2v2 Twin Vessel • 40s'
                      : 'Hidden Formation • 40s'
                    : isRevealing
                      ? 'Flipping Cards...'
                      : 'Clash Breakdown'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="opp-graveyard-btn"
              onClick={() => setGraveyardModalSide('OPPONENT')}
              aria-label={`Opponent Graveyard ${duel.opponentGraveyard.length} lost cards`}
              className="arena-ao-well h-7 px-2 rounded-xl border border-[#FF4D5A]/45 flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <GraveyardSkullIcon className="w-3.5 h-3.5" />
              <span className="text-[9.5px] font-black text-[#FFFFFF] tabular-nums">
                {duel.opponentGraveyard.length}
              </span>
            </button>

            <HpArcGauge
              hp={duel.opponentHp}
              maxHp={duel.opponentMaxHp}
              side="opponent"
              shield={duel.opponentShield}
              awakened={opponentAwakened}
              hitFlash={oppHit}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Exit arena"
              className="arena-ao-well w-6 h-6 rounded-full flex items-center justify-center text-[#F8FAFC] hover:text-[#FFE08A] active:scale-95 cursor-pointer"
            >
              <CloseRuneIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ZONE 2 (2v2 ONLY): SLEEK LEADER / PARTNER RIBBON + STRATEGY PINGS */}
      {is2v2 && (
        <div className="shrink-0 px-2.5 pt-1">
          <div
            data-testid="twin-vessel-banner"
            className="arena-ribbon-glass rounded-[12px] h-[25px] px-2 flex items-center justify-between gap-1.5"
          >
            <div className="flex items-center gap-1 min-w-0 truncate text-[7.5px] font-black tracking-wide uppercase">
              <span className="rounded-full px-1.5 py-[1px] bg-[#2B1906] border border-[#FFB84D]/75 text-[#FFE08A] truncate">
                {banner.leaderText}
              </span>
              <span className="rounded-full px-1.5 py-[1px] bg-[#062623] border border-[#2DD4BF]/75 text-[#99F6E4] truncate">
                {banner.partnerText}
              </span>
            </div>

            {duel.canSwapLeader ? (
              <button
                type="button"
                data-testid="swap-leader-btn"
                onClick={handleSwapLeader}
                className="arena-lock-cta shrink-0 rounded-full px-2 py-[1.5px] text-[7px] font-black uppercase tracking-wider cursor-pointer active:scale-95"
              >
                SWAP LEADER
              </button>
            ) : duel.activePings.length > 0 ? (
              <span className="shrink-0 rounded-full px-1.5 py-[1px] bg-[#040407] border border-[#A855F7]/65 text-[6.5px] font-black text-[#FFFFFF] uppercase whitespace-nowrap">
                {STRATEGY_PINGS.find(
                  (p) => p.id === duel.activePings[duel.activePings.length - 1],
                )?.shortLabel ?? ''}
              </span>
            ) : null}
          </div>
        </div>
      )}

      {/* ZONE 3: BOARD ZONE (~48%): FULL-BLEED CARVED PLAYMAT + OPPONENT & PLAYER TRIANGLES */}
      <div className="relative flex-1 min-h-0 w-full px-2 pt-1.5 pb-1 overflow-hidden">
        <ArenaBoard25D
          turn={duel.turn}
          maxTurns={duel.maxTurns}
          combatTicker={duel.combatLog[0] ?? ''}
          escalationActive={escalationActive}
          playerAwakened={playerAwakened}
          opponentAwakened={opponentAwakened}
          shattering={duel.phase === 'ARISE_SHATTER'}
          revealing={isRevealing}
          resolving={isResolving}
        >
          {/* OPPONENT FORMATION TRIANGLE */}
          <div className="relative w-full flex flex-col items-center justify-center">
            <div className="relative z-10 -mb-7">
              <OpponentRoleSocket
                role="MAGE"
                phase={duel.phase}
                lockedSurvivorCard={duel.opponentSlots.MAGE}
                lockedSurvivor={duel.opponentSlotsLocked.MAGE}
                flipReady={flipReady}
                revealedCard={resolvedOppForm?.MAGE}
              />
            </div>
            <div className="w-full max-w-[332px] flex items-center justify-between px-3">
              <OpponentRoleSocket
                role="WARRIOR"
                phase={duel.phase}
                lockedSurvivorCard={duel.opponentSlots.WARRIOR}
                lockedSurvivor={duel.opponentSlotsLocked.WARRIOR}
                flipReady={flipReady}
                revealedCard={resolvedOppForm?.WARRIOR}
              />
              <OpponentRoleSocket
                role="SENTINEL"
                phase={duel.phase}
                lockedSurvivorCard={duel.opponentSlots.SENTINEL}
                lockedSurvivor={duel.opponentSlotsLocked.SENTINEL}
                flipReady={flipReady}
                revealedCard={resolvedOppForm?.SENTINEL}
              />
            </div>
          </div>

          {/* CENTER CLASH SEAM OVERLAY (only active during Clash Resolve, Reveal, or 2v2 Partner Offer so Clash Medallion shines cleanly during Planning) */}
          <div className="relative z-30 w-full min-h-[20px] flex flex-col items-center justify-center gap-0.5">
            {isResolving && duel.lastClash ? (
              <div
                data-testid="clash-calculation-plaque"
                className="w-full max-w-[356px] rounded-xl px-2.5 py-1.5 bg-[#050508]/96 border border-[#FFB84D]/85 flex flex-col gap-0.5"
                style={{ boxShadow: '2px 3px 0 #010102' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[8.5px] font-black uppercase tracking-wider ${
                      duel.lastClash.clashWinner === 'PLAYER'
                        ? 'text-[#2DD4BF]'
                        : duel.lastClash.clashWinner === 'OPPONENT'
                          ? 'text-[#FF4D5A]'
                          : 'text-[#FFE08A]'
                    }`}
                  >
                    {duel.lastClash.clashWinner === 'PLAYER'
                      ? 'CLASH WON'
                      : duel.lastClash.clashWinner === 'OPPONENT'
                        ? 'CLASH LOST'
                        : 'CLASH DRAW'}
                  </span>
                  <button
                    type="button"
                    data-testid="clash-continue-btn"
                    onClick={handleContinueAfterClash}
                    className="arena-lock-cta rounded-md px-2 py-[1.5px] text-[7.5px] font-black uppercase cursor-pointer active:scale-95"
                  >
                    Continue
                  </button>
                </div>

                <p className="text-[7.5px] font-extrabold text-[#FFFFFF] leading-[1.15]">
                  {duel.lastClash.playerWarriorVsOppSentinel.formulaLine}
                </p>
                <p className="text-[7px] font-bold text-[#38BDF8] leading-[1.15]">
                  {duel.lastClash.mageBreakdown.summaryLine}
                </p>

                {duel.lastClash.triggeredEffects.length > 0 && (
                  <div className="flex flex-wrap items-center gap-0.5 pt-0.5">
                    {duel.lastClash.triggeredEffects.slice(0, 3).map((fx, i) => (
                      <span
                        key={`${fx.badge}-${i}`}
                        className={`rounded px-1 py-[0.5px] border text-[6px] font-black leading-none ${getBadgeToneClasses(
                          fx.tone,
                        )}`}
                      >
                        {fx.badge}: {fx.text}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : isRevealing ? (
              <div className="arena-turn-pill rounded-full px-3.5 py-0.5 border border-[#FFE08A] text-[9px] font-black tracking-[0.16em] text-[#FFFFFF] uppercase">
                REVEALING FORMATIONS...
              </div>
            ) : showTransferRibbon && duel.partnerOffer ? (
              <div className="relative z-35">
                {duel.leaderSide === 'PLAYER' ? (
                  <button
                    type="button"
                    data-testid="accept-partner-offer-btn"
                    onClick={handleAcceptPartnerOffer}
                    className="rounded-full px-2.5 py-[2px] bg-gradient-to-r from-[#0F766E] via-[#7C3AED] to-[#C97A16] border border-[#FFFFFF] text-[8px] font-black tracking-wider text-white uppercase cursor-pointer active:scale-95 whitespace-nowrap"
                  >
                    ACCEPT {duel.partnerName} OFFER: {duel.partnerOffer.card.name.split(',')[0]} → {duel.partnerOffer.targetRole} (+1)
                  </button>
                ) : (
                  <div
                    data-testid="partner-offer-pending-badge"
                    className="rounded-full px-2.5 py-[2px] bg-[#040407]/95 border border-[#2DD4BF] text-[8px] font-black text-[#FFFFFF] uppercase whitespace-nowrap"
                  >
                    OFFERED → {duel.partnerOffer.targetRole} (+1 RESONANCE)
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* PLAYER MIRROR TRIANGLE */}
          <div className="relative w-full flex flex-col items-center justify-center">
            <div className="w-full max-w-[332px] flex items-center justify-between px-3">
              <PlayerRoleSocket
                role="WARRIOR"
                card={duel.playerSlots.WARRIOR}
                lockedSurvivor={duel.playerSlotsLocked.WARRIOR}
                canReplaceSurvivor={is2v2}
                phase={duel.phase}
                highlighted={
                  isPlanning &&
                  (!duel.playerSlotsLocked.WARRIOR || is2v2) &&
                  selectedHandCard !== null &&
                  (doesCardMatchRole(selectedHandCard, 'WARRIOR') || is2v2)
                }
                flipReady={flipReady}
                resolvedCard={resolvedPlayerForm?.WARRIOR}
                onTap={() => handleSocketTap('WARRIOR')}
              />
              <PlayerRoleSocket
                role="SENTINEL"
                card={duel.playerSlots.SENTINEL}
                lockedSurvivor={duel.playerSlotsLocked.SENTINEL}
                canReplaceSurvivor={is2v2}
                phase={duel.phase}
                highlighted={
                  isPlanning &&
                  (!duel.playerSlotsLocked.SENTINEL || is2v2) &&
                  selectedHandCard !== null &&
                  (doesCardMatchRole(selectedHandCard, 'SENTINEL') || is2v2)
                }
                flipReady={flipReady}
                resolvedCard={resolvedPlayerForm?.SENTINEL}
                onTap={() => handleSocketTap('SENTINEL')}
              />
            </div>
            <div className="relative z-10 -mt-7">
              <PlayerRoleSocket
                role="MAGE"
                card={duel.playerSlots.MAGE}
                lockedSurvivor={duel.playerSlotsLocked.MAGE}
                canReplaceSurvivor={is2v2}
                phase={duel.phase}
                highlighted={
                  isPlanning &&
                  (!duel.playerSlotsLocked.MAGE || is2v2) &&
                  selectedHandCard !== null &&
                  (doesCardMatchRole(selectedHandCard, 'MAGE') || is2v2)
                }
                flipReady={flipReady}
                resolvedCard={resolvedPlayerForm?.MAGE}
                onTap={() => handleSocketTap('MAGE')}
              />
            </div>
          </div>

          {/* 2v2 PARTNER TRANSFER RIBBON */}
          {showTransferRibbon && duel.partnerOffer && (
            <PartnerTransferRibbonSvg
              targetRole={duel.partnerOffer.targetRole}
              className="absolute inset-0 z-25"
            />
          )}

          {isResolving && duel.lastClash && (
            <RoleClashFxOverlay clash={duel.lastClash} />
          )}
        </ArenaBoard25D>

        {/* 2v2 PRE-MATCH 15s LEADER DECISION OVERLAY WITH REAL CSS 3D COIN FLIP */}
        {isPreMatch && (
          <div
            data-testid="prematch-overlay"
            className="absolute inset-0 z-40 bg-[#040406]/96 flex flex-col items-center justify-center p-4 text-center gap-2.5 animate-window-enter"
          >
            <span className="text-[10px] font-black tracking-[0.2em] text-[#2DD4BF] uppercase">
              2v2 TWIN VESSEL · PRE-MATCH ({secondsLeft}S)
            </span>
            <h2 className="rpg-engraved-title text-lg font-black text-[#FFFFFF] uppercase tracking-wide">
              {duel.playerName.replace(/^@/, '')} &amp; {duel.partnerName.replace(/^@/, '')} vs{' '}
              {duel.opponentName.replace(/@/g, '')}
            </h2>
            <p className="text-[10.5px] font-semibold text-[#CBD5E1] max-w-[295px]">
              Shared 12/12 Team Core HP · Call the minted Gate Rune coin or auto-assign Leader.
            </p>

            <div className="py-2 flex flex-col items-center justify-center">
              <GateRuneCoin3D
                phase={coinPhase}
                targetFace={coinTargetFace}
                className="w-24 h-24"
              />
              <span
                data-testid="coin-status-label"
                className="mt-3 min-h-[16px] text-[10.5px] font-black tracking-wider uppercase text-[#FFE08A]"
              >
                {coinPhase === 'FLIPPING'
                  ? `CALLED ${coinCall} · SPINNING GATE COIN...`
                  : coinLandedText ?? 'HEADS = MONARCH CREST · TAILS = ASTRAL EYE'}
              </span>
            </div>

            <div className="w-full max-w-[300px] flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="coin-heads-btn"
                  disabled={coinFlipping}
                  onClick={() => handleCoinFlipChoice('HEADS')}
                  className="h-11 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#1D4ED8] border-t border-[#FFFFFF] border-b-2 border-[#0F2B6B] text-xs font-black tracking-wider text-white uppercase cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  HEADS
                </button>
                <button
                  type="button"
                  data-testid="coin-tails-btn"
                  disabled={coinFlipping}
                  onClick={() => handleCoinFlipChoice('TAILS')}
                  className="h-11 rounded-xl bg-gradient-to-b from-[#A855F7] to-[#4C1D95] border-t border-[#FFFFFF] border-b-2 border-[#2E1065] text-xs font-black tracking-wider text-white uppercase cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  TAILS
                </button>
              </div>

              <button
                type="button"
                data-testid="auto-choose-leader-btn"
                disabled={coinFlipping}
                onClick={handleAutoChooseLeader}
                className="arena-lock-cta w-full h-10 rounded-xl text-[11px] font-black tracking-wider uppercase cursor-pointer active:scale-95 disabled:opacity-50"
              >
                AUTO-CHOOSE (RANDOM LEADER)
              </button>

              <button
                type="button"
                data-testid="claim-leadership-btn"
                disabled={coinFlipping}
                onClick={handleClaimLeadershipClash}
                className="w-full h-9 rounded-xl bg-[#07070C] border border-[#2DD4BF]/65 text-[10.5px] font-black tracking-wider text-[#2DD4BF] uppercase cursor-pointer active:scale-95 disabled:opacity-50"
              >
                CLAIM LEADERSHIP (1-CARD CLASH)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ZONE 4: COMPACT BLACK-GLASS TURN PILL */}
      <div className="shrink-0 px-2.5 pb-1">
        <div
          aria-live="polite"
          className="arena-turn-pill rounded-full px-3 py-1 flex items-center justify-between gap-2"
        >
          <span className="shrink-0 text-[9.5px] font-black text-[#FFE08A] tabular-nums">
            Turn {duel.turn}/{duel.maxTurns}
          </span>
          <span className="text-white/30 text-[9px] shrink-0" aria-hidden="true">
            •
          </span>
          <p className="text-[9.5px] font-bold text-[#FFFFFF] truncate flex-1">
            {duel.turn === 1 && assignedCount === 0 && isPlanning
              ? 'Assign 3 cards face-down'
              : duel.combatLog[0] ?? `Assign cards (${assignedCount}/3)`}
          </p>
          {escalationActive && (
            <span className="shrink-0 rounded-full px-1.5 py-[1px] bg-[#631107] border border-[#FFE08A]/75 text-[7.5px] font-black text-[#FFFFFF] uppercase whitespace-nowrap">
              T3 +2 WAR · +1 MAG · +2 SEN
            </span>
          )}
        </div>
      </div>

      {/* ZONE 5: PLAYER HUD CAPSULE + GRAVEYARD WELL + LOCK & CLASH CTA */}
      <div className="shrink-0 px-2.5 pb-1">
        <div className="arena-capsule-player rounded-[18px] px-2.5 py-1.5 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <TimerRingBadge
              secondsLeft={secondsLeft}
              maxSeconds={isPreMatch ? PRE_MATCH_SECONDS : TURN_TIMER_SECONDS}
              active={isPlanning || isPreMatch}
              tone="cyan"
            >
              <RankCrestShield rank={player.rank} className="relative z-10 w-5 h-6" />
            </TimerRingBadge>

            <div className="min-w-0">
              <div className="flex items-center gap-1 leading-tight">
                <span className="text-[10.5px] font-black text-[#FFFFFF] truncate">
                  {is2v2 ? `${player.username} & ${duel.partnerName}` : player.username}
                </span>
                <span
                  aria-label={`Turn timer ${secondsLeft} seconds`}
                  className={`text-[9px] font-black tabular-nums shrink-0 ${
                    !isPlanning && !isPreMatch
                      ? 'text-[#FFE08A]'
                      : secondsLeft <= 8
                        ? 'text-[#FF4D5A]'
                        : 'text-[#2DD4BF]'
                  }`}
                >
                  {isPreMatch || isPlanning ? `${secondsLeft}s` : 'LOCKED'}
                </span>
              </div>
              <HpArcGauge
                hp={duel.playerHp}
                maxHp={duel.playerMaxHp}
                side="player"
                shield={duel.playerShield}
                awakened={playerAwakened}
                hitFlash={playerHit}
              />
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="player-graveyard-btn"
              onClick={() => setGraveyardModalSide('PLAYER')}
              aria-label={`Player Graveyard ${duel.playerGraveyard.length} lost cards`}
              className="arena-ao-well h-8 px-1.5 rounded-xl border border-[#2DD4BF]/40 flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <GraveyardSkullIcon className="w-3.5 h-3.5" />
              <span className="text-[9.5px] font-black text-[#FFFFFF] tabular-nums">
                {duel.playerGraveyard.length}
              </span>
            </button>

            {!is2v2 && (
              <span
                data-testid="reserve-pool-badge"
                className="arena-ao-well h-8 px-2 rounded-xl border border-white/15 hidden min-[370px]:flex flex-col items-center justify-center leading-none tabular-nums"
              >
                <span className="text-[7px] font-bold text-[#94A3B8]">
                  Hand {visibleHandCards.length}/3
                </span>
                <span className="text-[7.5px] font-black text-[#2DD4BF] mt-0.5">
                  Reserve {activeReserveCount}
                </span>
              </span>
            )}

            <button
              type="button"
              data-testid="end-phase-btn"
              disabled={!readyToEndPhase}
              onClick={handleEndPhase}
              className={`shrink-0 h-8 px-2.5 rounded-xl font-black text-[9.5px] tracking-[0.06em] uppercase transition-transform active:scale-95 whitespace-nowrap ${
                readyToEndPhase
                  ? 'cursor-pointer arena-lock-cta'
                  : 'cursor-not-allowed arena-lock-cta-disabled opacity-75'
              }`}
            >
              {isPlanning
                ? is2v2 && duel.leaderSide === 'PARTNER'
                  ? 'LOCK & CLASH'
                  : readyToEndPhase
                    ? 'LOCK & CLASH'
                    : `ARM ${assignedCount}/3`
                : 'LOCKED'}
            </button>
          </div>
        </div>
      </div>

      {/* ZONE 6: CARVED HAND TRAY + 3 LARGE FANNED CARDS (~92x130px) */}
      <div
        aria-label="Player card hand"
        data-testid="player-hand"
        className={`arena-hand-tray relative shrink-0 w-full flex flex-col justify-end overflow-visible ${
          is2v2 ? 'h-[166px]' : 'h-[146px]'
        }`}
      >
        {is2v2 && (
          <div className="shrink-0 h-[24px] px-2.5 flex items-center justify-between gap-1 border-b border-white/10 bg-[#030305]/70">
            <div className="flex items-center gap-1" role="tablist" aria-label="Duo Hand Switcher">
              <button
                type="button"
                role="tab"
                data-testid="tab-my-hand"
                aria-selected={activeHandTab === 'PLAYER'}
                onClick={() => setActiveHandTab('PLAYER')}
                className={`rounded-md px-1.5 py-[1.5px] text-[7.5px] font-black uppercase cursor-pointer border ${
                  activeHandTab === 'PLAYER'
                    ? 'bg-[#062623] border-[#2DD4BF] text-[#FFFFFF]'
                    : 'bg-[#07070C] border-white/15 text-[#94A3B8]'
                }`}
              >
                MY ({duel.playerHand.length}) · R{duel.playerReserve.length}
              </button>
              <button
                type="button"
                role="tab"
                data-testid="tab-partner-hand"
                aria-selected={activeHandTab === 'PARTNER'}
                onClick={() => setActiveHandTab('PARTNER')}
                className={`rounded-md px-1.5 py-[1.5px] text-[7.5px] font-black uppercase cursor-pointer border ${
                  activeHandTab === 'PARTNER'
                    ? 'bg-[#2E1065] border-[#A855F7] text-[#FFFFFF]'
                    : 'bg-[#07070C] border-white/15 text-[#94A3B8]'
                }`}
              >
                {duel.partnerName} ({duel.partnerHand.length}) · R{duel.partnerReserve.length}
              </button>
            </div>

            <div className="flex items-center gap-1">
              {STRATEGY_PINGS.map((ping) => {
                const active = duel.activePings.includes(ping.id);
                return (
                  <button
                    key={ping.id}
                    type="button"
                    data-testid={`ping-${ping.id}`}
                    disabled={!isPlanning}
                    onClick={() => handleSendPing(ping.id)}
                    className={`rounded-md px-1.5 py-[1.5px] text-[6.8px] font-black uppercase cursor-pointer border ${
                      active
                        ? 'bg-[#3A1D06] border-[#FFB84D] text-[#FFFFFF]'
                        : 'bg-[#07070C] border-white/15 text-[#94A3B8]'
                    }`}
                  >
                    {ping.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showOfferAction && selectedHandCard && (
          <div className="absolute -top-6 right-2 z-40">
            <button
              type="button"
              data-testid="offer-to-leader-btn"
              onClick={handleOfferSelectedCard}
              className="rounded-full px-2.5 py-0.5 bg-gradient-to-r from-[#0F766E] to-[#7C3AED] border border-[#2DD4BF] text-[8px] font-black text-white uppercase cursor-pointer active:scale-95"
            >
              OFFER {selectedHandCard.name.split(',')[0]} → {getNativeRoleSlot(selectedHandCard)} (+1)
            </button>
          </div>
        )}

        <div className="flex-1 flex items-end justify-center gap-2.5 pb-1.5 px-2">
          {visibleHandCards.map((card, idx, arr) => {
            const assignedRole = isCardAssignedToSlot(duel.playerSlots, card.id);
            const isSelected = isPlanning && duel.selectedHandCardId === card.id && !assignedRole;
            const center = (arr.length - 1) / 2;
            const delta = idx - center;
            const rotDeg = isSelected ? 0 : Math.round(delta * 3);
            const dropPx = isSelected ? 0 : Math.round(Math.abs(delta) * 2.5);
            const nativeRole = getNativeRoleSlot(card);

            return (
              <button
                key={card.id}
                type="button"
                data-testid={`hand-card-${idx}`}
                disabled={!isPlanning}
                aria-label={`${card.name} ${nativeRole} ATK ${card.atk} DEF ${card.def} HP ${card.currentHp}`}
                aria-pressed={isSelected}
                onClick={() => handleCardTap(card.id)}
                className={`relative cursor-pointer text-left transition-transform duration-150 ${
                  isSelected ? 'z-30' : ''
                } ${assignedRole ? 'opacity-45 translate-y-[6px]' : ''}`}
                style={{
                  zIndex: isSelected ? 35 : 10 + idx,
                  transform: assignedRole
                    ? 'translateY(6px) scale(0.9)'
                    : isSelected
                      ? undefined
                      : `rotate(${rotDeg}deg) translateY(${dropPx}px)`,
                }}
              >
                <RpgCard
                  name={card.name}
                  rarity={card.rarity}
                  atk={card.atk}
                  def={card.def}
                  hp={card.currentHp}
                  maxHp={card.maxHp}
                  special={card.special}
                  penaltyTag={card.penaltyTag}
                  mythicPenalty={card.mythicPenalty}
                  upgradeLevel={card.upgradeLevel}
                  artSourceName={card.artSourceName}
                  foil={player.equippedFoil}
                  size="hand"
                  selected={isSelected}
                />
                {assignedRole && (
                  <span className="pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2 z-30 rounded bg-[#030305]/95 border border-[#2DD4BF]/85 py-[2px] text-center text-[6px] font-black tracking-wider text-[#FFFFFF] uppercase">
                    {assignedRole}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* GRAVEYARD INSPECTION OVERLAY */}
      {graveyardModalSide && (
        <GraveyardOverlay
          title={
            graveyardModalSide === 'PLAYER'
              ? is2v2
                ? `${duel.playerName} & ${duel.partnerName} Graveyard`
                : `${duel.playerName} Graveyard`
              : `${duel.opponentName} Graveyard`
          }
          entries={
            graveyardModalSide === 'PLAYER' ? duel.playerGraveyard : duel.opponentGraveyard
          }
          onClose={() => setGraveyardModalSide(null)}
        />
      )}

      {/* VICTORY / DEFEAT FULL-BLEED TAKEOVER */}
      {duel.phase === 'DUEL_END' && (
        <div
          data-testid="victory-screen"
          className="absolute inset-0 z-50 flex flex-col justify-between px-4 pt-3 pb-3 overflow-hidden animate-window-enter"
          style={{
            background: isVictory
              ? 'radial-gradient(circle at 50% 88%, #E11D48 0%, rgba(225,29,72,0.45) 36%, transparent 64%), radial-gradient(circle at 50% 24%, #9D1FA8 0%, #5B1385 45%, #2B0747 100%)'
              : 'radial-gradient(circle at 50% 85%, #991B1B 0%, rgba(153,27,27,0.4) 40%, transparent 70%), radial-gradient(circle at 50% 22%, #4C1D95 0%, #1F0B3B 50%, #0D041C 100%)',
          }}
        >
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8" />
            <div className="rpg-liquid-glass inline-flex items-center gap-2 rounded-full px-3 py-1">
              <VexBossCrestSvg className="w-5 h-5" />
              <span className="text-[11px] font-bold text-white/90">
                vs. {duel.opponentName} ({duel.opponentRankLabel})
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Victory Screen"
              className="w-8 h-8 rounded-full bg-[#1A0833]/75 border border-white/15 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
            >
              <CloseRuneIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="relative flex flex-col items-center justify-center my-0.5">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none rpg-display-font text-[42px] font-black tracking-wide text-white/18 leading-none -mb-5"
            >
              {isVictory ? (isFinalTrial ? 'Ascended' : 'Victory') : isDraw ? 'Draw' : 'Defeat'}
            </span>

            <div className="relative w-[240px] h-[176px] flex items-center justify-center">
              <LaurelWreathSvg className="pointer-events-none w-[236px] h-[160px]" />
              {bestCard && (
                <div className="absolute -rotate-3">
                  <RpgCard
                    name={bestCard.name}
                    rarity={bestCard.rarity}
                    atk={bestCard.atk}
                    def={bestCard.def}
                    hp={bestCard.currentHp}
                    maxHp={bestCard.maxHp}
                    special={bestCard.special}
                    penaltyTag={bestCard.penaltyTag}
                    mythicPenalty={bestCard.mythicPenalty}
                    upgradeLevel={bestCard.upgradeLevel}
                    artSourceName={bestCard.artSourceName}
                    foil={player.equippedFoil}
                    size="clash"
                  />
                </div>
              )}
            </div>
            <span className="mt-1.5 text-[10.5px] font-extrabold tracking-[0.14em] uppercase text-[#FDE68A]">
              MVP Formation Card
            </span>
          </div>

          <div className="relative z-10 flex flex-col gap-1.5">
            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrophySolidIcon className="w-5 h-5 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white/90">
                    {isFinalTrial
                      ? 'Pantheon Trial RP & Rank'
                      : is2v2
                        ? 'Team RP & Cores'
                        : 'Rank Points & Cores'}
                  </span>
                  <span className="text-[9px] font-bold text-[#94A3B8]">
                    {getRankTierInfo(player.rank).title}
                    {duel.rpBreakdown?.upsetBonus ? ' · Upset Bonus' : ''}
                    {(duel.rpBreakdown?.streakBonus ?? 0) > 0
                      ? ` · Streak +${duel.rpBreakdown?.streakBonus}`
                      : ''}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-black tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#FDE68A]">
                  <CoreCoinIcon className="w-4 h-4" /> +{coresEarned}
                </span>
                <span className="text-white/40">•</span>
                <span
                  data-testid="victory-rp-delta"
                  className={
                    duel.rpReward > 0
                      ? 'text-[#34D399]'
                      : duel.rpReward < 0
                        ? 'text-[#FCA5A5]'
                        : 'text-[#CBD5E1]'
                  }
                >
                  {rpSigned} RP
                </span>
              </div>
            </div>

            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <HeartSolidIcon className="w-5 h-5 shrink-0" />
                <span className="text-xs font-bold text-white/90">
                  {is2v2 ? 'Team Core HP Remaining' : 'Core HP Remaining'}
                </span>
              </div>
              <span className="text-xs font-black text-white tabular-nums">
                {duel.playerHp} / {duel.playerMaxHp}
              </span>
            </div>

            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <HammerSolidIcon className="w-5 h-5 shrink-0" />
                <span className="text-xs font-bold text-white/90">Core Damage dealt</span>
              </div>
              <span className="text-xs font-black text-[#FDBA74] tabular-nums">
                {duel.totalDamageDealt}
              </span>
            </div>

            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldSolidIcon className="w-5 h-5 shrink-0" />
                <span className="text-xs font-bold text-white/90">Core Damage taken</span>
              </div>
              <span className="text-xs font-black text-[#93C5FD] tabular-nums">
                {duel.totalDamageTaken}
              </span>
            </div>

            <div className="rpg-liquid-glass rounded-xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SkullSolidIcon className="w-5 h-5 shrink-0" />
                <span className="text-xs font-bold text-white/90">
                  {duel.playerGraveyard.length > 0 ? 'Graveyard losses' : 'Deployed vessels'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center -space-x-1">
                  {summaryCards.slice(0, 4).map((c) => (
                    <span
                      key={c.id}
                      className="w-3.5 h-5 rounded-[3px] border border-white/60 inline-block"
                      style={{
                        background:
                          c.rarity === 'SHADOW'
                            ? '#18181B'
                            : c.special === 'Shield'
                              ? '#1D7FE0'
                              : c.special === 'Pierce' || c.special === 'Double Attack'
                                ? '#EA580C'
                                : '#9333EA',
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-black text-white tabular-nums">
                  {duel.playerGraveyard.length > 0
                    ? duel.playerGraveyard.length
                    : duel.playedCards.length}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-1.5 pt-1">
            {isVictory && duel.extractedShadow ? (
              <button
                type="button"
                data-testid="arise-extract-btn"
                onClick={() => setDuel((cur) => triggerAriseShatter(cur))}
                className="w-full h-11 rounded-full bg-gradient-to-r from-[#27272A] via-[#09090B] to-[#3F3F46] border border-[#E4E4E7]/75 text-xs font-black tracking-[0.18em] text-[#F4F4F5] uppercase cursor-pointer active:scale-[0.98] transition-transform"
              >
                ARISE · EXTRACT SHADOW ({duel.extractedShadow.name})
              </button>
            ) : isVictory ? (
              <p className="text-center text-[10px] font-bold text-[#E2E8F0]/80">
                {sovereignsEchoEquipped
                  ? 'Sovereign’s Echo: No unextracted enemy vessel destroyed this duel.'
                  : 'Equip Sovereign’s Echo in Passive Skills to extract defeated enemies.'}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onNotice(
                    isVictory
                      ? `Shared Victory vs ${duel.opponentName} (+${duel.coresReward + duel.mvpBonusCores} Cores)!`
                      : 'Shared Coliseum match recap!',
                  );
                }}
                className="h-10 rounded-full bg-[#1B0733]/80 border border-white/25 text-xs font-extrabold text-white cursor-pointer active:scale-[0.98]"
              >
                Share
              </button>

              {isVictory ? (
                <button
                  type="button"
                  onClick={() => {
                    onNotice(
                      `Victory claimed! +${coresEarned} Cores · ${rpSigned} RP`,
                    );
                    onClose();
                  }}
                  className="h-10 rounded-full bg-white text-[#3B0D5C] text-xs font-black cursor-pointer active:scale-[0.98]"
                >
                  {isFinalTrial ? 'Enter Pantheon' : 'Claim Victory'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="h-10 rounded-full bg-white text-[#450A0A] text-xs font-black cursor-pointer active:scale-[0.98]"
                >
                  Retry Duel
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ARISE SHATTER -> GREY DRAIN TORN-PAPER REVEAL */}
      {duel.phase === 'ARISE_SHATTER' && (
        <div className="absolute inset-0 z-50 bg-[#080414]/95 flex flex-col items-center justify-center gap-3 text-center">
          {duel.extractedShadow && (
            <TornPaperRip
              direction="left-to-right"
              tone="cream"
              roughness={72}
              durationMs={800}
              fromSlot={
                <RpgCard
                  name={duel.extractedShadow.name}
                  rarity="COMMON"
                  atk={duel.extractedShadow.atk}
                  def={duel.extractedShadow.def}
                  hp={duel.extractedShadow.hp}
                  special={duel.extractedShadow.special}
                  artSourceName={duel.extractedShadow.artSourceName}
                  size="clash"
                  drained
                />
              }
              toSlot={
                <RpgCard
                  name={duel.extractedShadow.name}
                  rarity="SHADOW"
                  atk={duel.extractedShadow.atk}
                  def={duel.extractedShadow.def}
                  hp={duel.extractedShadow.hp}
                  special={duel.extractedShadow.special}
                  penaltyTag="FROZEN -20%"
                  artSourceName={duel.extractedShadow.artSourceName}
                  foil={player.equippedFoil}
                  size="clash"
                />
              }
            />
          )}
          <p className="text-xs font-black tracking-[0.22em] text-[#E4E4E7] uppercase">
            Extracting Shadow Vessel...
          </p>
        </div>
      )}

      {/* ARISE EXTRACTED: MONOCHROME JAGGED SHADOW CARD + EQUIP SHADOW */}
      {duel.phase === 'ARISE_EXTRACTED' && duel.extractedShadow && (
        <div
          data-testid="arise-extracted-modal"
          className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4 text-center gap-4 animate-window-enter"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(82,82,91,0.45), rgba(5,5,7,0.98) 72%)',
          }}
        >
          <span className="text-xs font-black tracking-[0.22em] text-[#E4E4E7] uppercase">
            Shadow Extracted · Sovereign&apos;s Echo
          </span>
          <div className="animate-arise-erupt">
            <RpgCard
              name={duel.extractedShadow.name}
              rarity="SHADOW"
              atk={duel.extractedShadow.atk}
              def={duel.extractedShadow.def}
              hp={duel.extractedShadow.hp}
              special={duel.extractedShadow.special}
              penaltyTag="FROZEN -20%"
              artSourceName={duel.extractedShadow.artSourceName}
              foil={player.equippedFoil}
              size="carousel"
            />
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              data-testid="equip-extracted-shadow-btn"
              onClick={async () => {
                const extracted = duel.extractedShadow!;
                if (!player.deckSlots.includes(extracted.id)) {
                  try {
                    const res = await updateServerDeckSlot({
                      action: 'toggle',
                      cardId: extracted.id,
                      preferredSlotIdx: 0,
                    });
                    setPlayer(res.player);
                  } catch {
                    // Server already persists extracted shadow in arsenal
                  }
                }
                onNotice(`Shadow Extracted & Equipped: ${extracted.name}`);
                onClose();
              }}
              className="rounded-full px-5 h-11 bg-gradient-to-r from-[#27272A] to-[#09090B] border border-[#E4E4E7]/75 text-xs font-black tracking-wider text-white uppercase cursor-pointer"
            >
              Equip Shadow
            </button>
            <button
              type="button"
              onClick={() => {
                const extracted = duel.extractedShadow!;
                onNotice(`Stored Shadow: ${extracted.name} in Arsenal`);
                onClose();
              }}
              className="rounded-full px-5 h-11 bg-[#18181B]/90 border border-white/25 text-xs font-bold text-[#E4E4E7] uppercase cursor-pointer"
            >
              Store &amp; Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

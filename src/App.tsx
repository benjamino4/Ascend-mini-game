import React, { useEffect, useRef, useState } from 'react';
import {
  INITIAL_PLAYER_STATE,
  dismissRankTransition,
  getActiveDockTab,
  getNextRankThreshold,
  getRankTierInfo,
  initTelegramMiniApp,
  isPlayerAscensionEligible,
  type ActiveWindow,
  type PlayerState,
  type TelegramWebApp,
} from './gameState';
import { authenticateSession, runServerAscensionAction } from './apiClient';
import {
  ArenaDuelEmblem,
  ArenaShieldSwordsIcon,
  BaseCitadelIcon,
  CoreCoinIcon,
  DeckTarotIcon,
  GearIcon,
  InsightGemIcon,
  ProfileMonarchMaskIcon,
  QuestsBurningScrollEmblem,
  RankCrestShield,
  ShadowDeckEmblem,
  SkillsConstellationEmblem,
  SummonPackEmblem,
} from './icons';
import { ActiveSystemWindowHost, RankUpEvolutionOverlay } from './components/SubViews';
import { BlackHoleHero } from './components/BlackHoleHero';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(INITIAL_PLAYER_STATE);
  const [activeWindow, setActiveWindow] = useState<ActiveWindow>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const tgName = initTelegramMiniApp(window.Telegram?.WebApp);
    if (tgName) setPlayer((prev) => ({ ...prev, username: tgName }));

    void authenticateSession()
      .then((authRes) => {
        if (!cancelled) {
          setPlayer(authRes.player);
        }
      })
      .catch(() => {
        // Silent fallback if backend is unreachable; authenticated actions will prompt if needed
      });

    const preventTouchMove = (e: TouchEvent) => {
      if (!(e.target as HTMLElement | null)?.closest('[data-scrollable="true"]')) {
        e.preventDefault();
      }
    };
    document.body.addEventListener('touchmove', preventTouchMove, { passive: false });
    return () => {
      cancelled = true;
      document.body.removeEventListener('touchmove', preventTouchMove);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice((cur) => (cur === msg ? null : cur));
      noticeTimerRef.current = null;
    }, 2400);
  };

  const rankInfo = getRankTierInfo(player.rank);
  const nextThreshold =
    player.rank === 'ASCENDED' ? null : getNextRankThreshold(player.rank, player.rp);
  const rpRatio = nextThreshold ? nextThreshold.progressRatio : 1;
  const ascensionEligible = isPlayerAscensionEligible(player);
  const activeDock = getActiveDockTab(activeWindow);
  const isWindowOpen = activeWindow !== null;
  const rpFillTipLeftPct = Math.min(98, Math.max(2, Math.round(rpRatio * 100)));

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-screen flex flex-col overflow-hidden bg-[#0A0814] text-[#F8F5FF]"
      data-testid="locked-shell"
    >
      <div
        className="w-full max-w-[430px] h-full mx-auto flex flex-col overflow-hidden relative md:border-x md:border-[#FFE2A8]/15"
        style={{
          background: [
            'radial-gradient(ellipse 78% 46% at 14% 14%, rgba(184, 107, 40, 0.24), transparent 64%)',
            'radial-gradient(ellipse 74% 48% at 50% 44%, rgba(139, 47, 214, 0.26), transparent 72%)',
            'radial-gradient(ellipse 84% 48% at 54% 92%, rgba(27, 24, 82, 0.56), transparent 72%)',
            'linear-gradient(180deg, #0A0814 0%, #140E24 52%, #0A0814 100%)',
          ].join(', '),
        }}
      >
        {/* BASE SCREEN: completely unmounted while any floating SystemWindow is active */}
        {!isWindowOpen ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
            {/* 1) TOP IDENTITY CAPSULE & UNIFIED PROGRESS PILL */}
            <header className="rpg-contain shrink-0 px-3 pt-2.5 pb-1 flex flex-col gap-2 z-10">
              {/* Top Identity Capsule */}
              <div className="df-capsule rounded-[20px] px-2.5 py-2 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveWindow({ type: 'status' })}
                  aria-label="Open Status Window"
                  className="flex flex-1 items-center gap-2 min-w-0 text-left cursor-pointer group"
                >
                  <RankCrestShield rank={player.rank} className="w-9 h-10 -ml-0.5 shrink-0" />
                  <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                    <span className="text-[13px] font-extrabold tracking-tight text-[#F8F5FF] truncate leading-tight">
                      {player.username}
                    </span>
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="df-mini-well rounded-full px-1.5 py-[1px] text-[9px] font-bold text-[#D9D2EE] whitespace-nowrap truncate">
                        {rankInfo.title}
                      </span>
                      <span className="df-mini-well rounded-full px-1.5 py-[1px] text-[9px] font-bold text-[#FFE2A8] whitespace-nowrap shrink-0 tabular-nums">
                        {player.wins}W • {player.losses}L
                      </span>
                    </div>
                  </div>
                </button>

                {/* Minted Core Coin + 3 Faceted Insight Gems Mini-Capsule + Sculpted Gear */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="df-mini-well rounded-full px-2 py-1 flex items-center gap-1.5">
                    <div className="flex items-center gap-1">
                      <CoreCoinIcon className="w-4 h-4 shrink-0" />
                      <span className="text-[11.5px] font-extrabold text-[#FFF4DF] tabular-nums">
                        {player.cores}
                      </span>
                    </div>

                    <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#4C3F6E]/70" />

                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Insight ${player.insight} of ${player.maxInsight}`}
                    >
                      {Array.from({ length: player.maxInsight }, (_, idx) => (
                        <InsightGemIcon
                          key={idx}
                          filled={idx < player.insight}
                          className="w-3 h-3"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveWindow({ type: 'settings' })}
                    aria-label="Settings"
                    className="df-mini-well w-7 h-7 rounded-full flex items-center justify-center text-[#D8D0EB] hover:text-[#FFF4DF] cursor-pointer active:scale-95 transition-transform"
                  >
                    <GearIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Unified Sleek Progress Pill */}
              <div
                className="df-progress-pill rounded-[16px] px-3 py-1.5 flex flex-col gap-1"
                aria-label={`Rank Points ${player.rp} toward ${nextThreshold ? nextThreshold.nextFloor : 'Pantheon'}`}
              >
                <div className="flex items-center justify-between gap-2 leading-none">
                  <button
                    type="button"
                    data-testid="season-pill-btn"
                    onClick={() => setActiveWindow({ type: 'ladder' })}
                    className="text-[10.5px] font-bold text-[#B8B0D0] hover:text-[#FFE2A8] cursor-pointer tabular-nums truncate"
                  >
                    Season {player.seasonNumber} • Day {player.seasonDay}/{player.seasonTotalDays}
                  </button>
                  <span className="text-[11px] font-extrabold text-[#FFE2A8] tabular-nums shrink-0">
                    {nextThreshold ? `${player.rp} / ${nextThreshold.nextFloor} RP` : `${player.rp} RP`}
                  </span>
                </div>

                {/* Thick recessed AO channel with molten amber-to-violet gradient & glowing tip */}
                <div className="df-ao-channel relative h-[9px] w-full rounded-full p-[1.5px] overflow-hidden">
                  <div
                    className="rpg-bar-fill h-full w-full rounded-full bg-gradient-to-r from-[#7A4A16] via-[#E0A24A] to-[#A855F7]"
                    style={{ transform: `scaleX(${rpRatio})` }}
                  />
                  {rpRatio > 0.03 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[1.5px] bottom-[1.5px] w-2.5 -translate-x-1/2 rounded-full bg-[#FFF7ED]"
                      style={{ left: `${rpFillTipLeftPct}%` }}
                    />
                  )}
                </div>

                <div className="flex items-center justify-between text-[10px] font-semibold leading-none">
                  <span className="text-[#A79FC4] truncate">
                    {ascensionEligible
                      ? 'Ascension Eligible'
                      : nextThreshold
                        ? `Next: ${nextThreshold.nextTitle}`
                        : 'Pantheon Eternal'}
                  </span>
                </div>
              </div>
            </header>

            {/* 2) LIVING ABYSSAL PORTAL + BOTTOM TACTICAL DOCK */}
            <main className="flex-1 min-h-0 overflow-hidden px-3 pb-1.5 flex flex-col justify-between z-10">
              <BlackHoleHero
                player={player}
                onEnterScenario={() => setActiveWindow({ type: 'scenario' })}
              />

              {/* 3) ARENA DUEL BANNER + 4 CARVED DOCK TILES */}
              <section aria-label="Tactical Actions" className="rpg-contain shrink-0 flex flex-col gap-2 pt-1.5">
                <button
                  type="button"
                  aria-label={`Arena Duel Streak x${player.streak} Engage`}
                  onClick={() => setActiveWindow({ type: 'arena' })}
                  className="df-arena-banner relative h-[50px] rounded-[18px] px-3.5 flex items-center justify-between active:scale-[0.985] transition-transform cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ArenaDuelEmblem className="w-8 h-8 shrink-0" />
                    <span
                      className="rpg-display-font text-[15px] font-black tracking-[0.03em] text-[#FFF4DF] truncate"
                      style={{ textShadow: '0 2px 0 rgba(3, 2, 8, 0.92)' }}
                    >
                      Arena Duel
                    </span>
                    <span className="rounded-full bg-[#2A140B] border border-[#E0A24A]/70 px-2 py-0.5 text-[10px] font-extrabold text-[#FFE2A8] shrink-0 tabular-nums">
                      Streak x{player.streak}
                    </span>
                  </div>
                  <span
                    className="rounded-full px-3.5 py-1 text-[11px] font-black text-[#FFF7ED] shrink-0 border-t border-[#FFE2A8]/80 border-b border-[#3B0606]"
                    style={{
                      background: 'linear-gradient(175deg, #DC2626 0%, #9F1239 58%, #580917 100%)',
                      boxShadow: '1px 2px 0 rgba(3, 2, 8, 0.72), inset 0 1px 0 rgba(255, 247, 237, 0.35)',
                    }}
                  >
                    Engage
                  </span>
                </button>

                {/* 4 Rounded Organic Carved Stone/Metal Tiles (Deck, Packs, Skills, Quests) */}
                <div className="grid grid-cols-4 gap-2 px-0.5">
                  {(
                    [
                      {
                        aria: 'Shadow Deck',
                        label: 'Deck',
                        win: { type: 'deck' } as ActiveWindow,
                        wellBg:
                          'radial-gradient(circle at 36% 28%, rgba(168, 85, 247, 0.28), #0B0716 78%)',
                        Icon: ShadowDeckEmblem,
                      },
                      {
                        aria: 'Summon Packs',
                        label: 'Packs',
                        win: { type: 'packs' } as ActiveWindow,
                        wellBg:
                          'radial-gradient(circle at 36% 28%, rgba(224, 162, 74, 0.28), #0C0814 78%)',
                        Icon: SummonPackEmblem,
                      },
                      {
                        aria: 'Skills',
                        label: 'Skills',
                        win: { type: 'skills' } as ActiveWindow,
                        wellBg:
                          'radial-gradient(circle at 36% 28%, rgba(240, 171, 252, 0.24), #0B0716 78%)',
                        Icon: SkillsConstellationEmblem,
                      },
                      {
                        aria: 'Quests',
                        label: 'Quests',
                        win: { type: 'quests' } as ActiveWindow,
                        wellBg:
                          'radial-gradient(circle at 36% 28%, rgba(190, 24, 93, 0.28), #0D0714 78%)',
                        Icon: QuestsBurningScrollEmblem,
                      },
                    ] as const
                  ).map(({ aria, label, win, wellBg, Icon }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={aria}
                      onClick={() => setActiveWindow(win)}
                      className="df-dock-tile rounded-[18px] p-1.5 flex flex-col items-center gap-1 group cursor-pointer active:scale-95 transition-transform"
                    >
                      <span
                        className="df-dock-well w-full h-[42px] rounded-[13px] flex items-center justify-center"
                        style={{ background: wellBg }}
                      >
                        <Icon className="w-7 h-7" />
                      </span>
                      <span className="text-[11px] font-bold text-[#DED6F2] group-hover:text-[#FFF4DF] leading-none pb-0.5">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </main>
          </div>
        ) : (
          <div className="flex-1 min-h-0 relative" aria-hidden="true" />
        )}

        {/* Visual Confirmation Notice */}
        {statusNotice && (
          <div
            className={`pointer-events-none absolute left-4 right-4 z-50 flex justify-center ${
              activeWindow?.type === 'deck'
                ? 'top-[62px]'
                : isWindowOpen
                  ? 'top-[16px]'
                  : 'bottom-[68px]'
            }`}
          >
            <div className="df-capsule rounded-full px-4 py-1.5 text-[11.5px] font-bold text-[#FFE2A8] animate-window-enter">
              {statusNotice}
            </div>
          </div>
        )}

        {/* FLOATING SYSTEM WINDOW / SCREEN HOST */}
        {activeWindow && (
          <ActiveSystemWindowHost
            activeWindow={activeWindow}
            player={player}
            setPlayer={setPlayer}
            onOpenWindow={setActiveWindow}
            onClose={() => setActiveWindow(null)}
            onNotice={flashNotice}
          />
        )}

        {/* RANK-UP / DEMOTION CREST EVOLUTION FLASH */}
        {player.lastRankTransition &&
          activeWindow?.type !== 'coliseum' &&
          activeWindow?.type !== 'trial' && (
            <RankUpEvolutionOverlay
              transition={player.lastRankTransition}
              rp={player.rp}
              onDismiss={() => {
                setPlayer((prev) => dismissRankTransition(prev));
                void runServerAscensionAction('dismiss-transition')
                  .then((res) => setPlayer(res.player))
                  .catch(() => {});
              }}
            />
          )}

        {/* 4) SLEEK DARK-METAL BOTTOM NAV DOCK */}
        <nav
          aria-label="Main navigation"
          className={`${
            activeDock === 'arena' ? 'arena-nav-deep' : 'df-nav-dock'
          } rpg-contain h-[58px] shrink-0 grid grid-cols-4 items-center px-2 z-45`}
        >
          {(
            [
              { id: 'base', label: 'Base', Icon: BaseCitadelIcon, win: null },
              { id: 'arena', label: 'Arena', Icon: ArenaShieldSwordsIcon, win: { type: 'arena' } as ActiveWindow },
              { id: 'deck', label: 'Deck', Icon: DeckTarotIcon, win: { type: 'deck' } as ActiveWindow },
              { id: 'profile', label: 'Profile', Icon: ProfileMonarchMaskIcon, win: { type: 'status' } as ActiveWindow },
            ] as const
          ).map(({ id, label, Icon, win }) => {
            const active = activeDock === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveWindow(win)}
                className={`relative h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active ? 'text-[#FFFFFF]' : 'text-[#9F96BA] hover:text-[#F8F5FF]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="df-mini-well absolute top-[2px] w-14 h-2 rounded-full flex items-center justify-center px-1.5"
                  >
                    <span className="w-full h-[3px] rounded-full bg-gradient-to-r from-[#FFB84D] via-[#FFFFFF] to-[#FFE08A]" />
                  </span>
                )}
                <Icon className={active ? 'w-6 h-6' : 'w-[22px] h-[22px]'} />
                <span className={`text-[9.5px] font-bold leading-none ${active ? 'text-[#FFE08A]' : ''}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Global dark vignette + top-left warm key light shaft + bottom-right magenta bounce */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-50 pointer-events-none"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 50% 46%, transparent 50%, rgba(4, 2, 10, 0.72) 100%)',
            'linear-gradient(135deg, rgba(255, 226, 168, 0.08) 0%, rgba(184, 107, 40, 0.03) 26%, transparent 54%)',
            'radial-gradient(ellipse 64% 52% at 92% 92%, rgba(168, 85, 247, 0.11), rgba(159, 18, 57, 0.06) 44%, transparent 72%)',
          ].join(', '),
        }}
      />
    </div>
  );
}

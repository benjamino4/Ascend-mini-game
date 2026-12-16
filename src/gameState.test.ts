import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLACK_HOLE_VORTEX_STREAMS,
  BURN_RARITY_GAIN_PCT,
  CARD_FOIL_CATALOG,
  INITIAL_PLAYER_STATE,
  MAX_CARD_UPGRADE_LEVEL,
  MAX_DECK_SLOTS,
  MAX_MAIN_SKILL_SLOTS,
  PASSIVE_SKILLS_CATALOG,
  RANK_TIERS,
  SEASON_LENGTH_DAYS,
  SEASON_NEW_GODS_CAP,
  SYSTEM_PARTICLES,
  acceptAscension,
  advanceScenarioDay,
  applyColiseumOutcome,
  burnCardToUpgrade,
  calculateRpChange,
  canBurnCardToUpgrade,
  completeFinalTrial,
  declineAscension,
  dismissRankTransition,
  equipPassiveSkill,
  extractAndEquipShadow,
  getActiveDockTab,
  getCappedDevicePixelRatio,
  getCardEffectText,
  getCardStatCaps,
  getNextRankThreshold,
  getNormalizedDeckSlots,
  getRankForRp,
  getRankTierInfo,
  getS_RankLeaderboard,
  getShadowSlotOccupied,
  getSkillUpgradeCost,
  initTelegramMiniApp,
  isPlayerAscensionEligible,
  lockArenaStance,
  openQuickPack,
  previewCardBurnUpgrade,
  revealHiddenRule,
  sacrificeDeckCard,
  startNewSeason,
  toggleDeckCardSlot,
  unequipPassiveSkill,
  unlockOrEquipFoil,
  unsealObsidianPack,
  upgradePassiveSkill,
  type ShadowCard,
  type TelegramWebApp,
} from './gameState';

test('INITIAL_PLAYER_STATE uses Rank + RP + W/L + Streak with zero Lv. or XP fields', () => {
  assert.equal(INITIAL_PLAYER_STATE.rank, 'E');
  assert.equal(INITIAL_PLAYER_STATE.rp, 420);
  assert.equal(INITIAL_PLAYER_STATE.wins, 14);
  assert.equal(INITIAL_PLAYER_STATE.losses, 6);
  assert.equal(INITIAL_PLAYER_STATE.streak, 2);
  assert.equal(INITIAL_PLAYER_STATE.seasonNumber, 1);
  assert.equal(INITIAL_PLAYER_STATE.seasonTotalDays, SEASON_LENGTH_DAYS);
  assert.equal('level' in INITIAL_PLAYER_STATE, false);
  assert.equal('xp' in INITIAL_PLAYER_STATE, false);
  assert.equal('xpMax' in INITIAL_PLAYER_STATE, false);

  assert.equal(MAX_DECK_SLOTS, 5);
  assert.deepEqual(INITIAL_PLAYER_STATE.deckSlots, ['c1', 'c2', 'c3', null, null]);
  assert.equal(INITIAL_PLAYER_STATE.deck[0]?.penaltyTag, 'FROZEN -20%');
  assert.equal(SYSTEM_PARTICLES.length, 3);
  assert.equal(BLACK_HOLE_VORTEX_STREAMS.length, 22);
  assert.equal(getCappedDevicePixelRatio(3, 2), 1);
});

test('RANK_TIERS & RP thresholds map all 7 ranks cleanly and enforce Final Trial for Ascended', () => {
  assert.equal(RANK_TIERS.length, 7);
  assert.equal(getRankForRp(0), 'E');
  assert.equal(getRankForRp(499), 'E');
  assert.equal(getRankForRp(500), 'D');
  assert.equal(getRankForRp(1199), 'D');
  assert.equal(getRankForRp(1200), 'C');
  assert.equal(getRankForRp(2200), 'B');
  assert.equal(getRankForRp(3500), 'A');
  assert.equal(getRankForRp(5000), 'S');
  // 7000+ RP without Final Trial remains S-Rank until trial is cleared
  assert.equal(getRankForRp(7500, false), 'S');
  assert.equal(getRankForRp(7500, true), 'ASCENDED');
  assert.equal(getRankTierInfo('ASCENDED').title, 'Ascended / Pantheon');

  const nextFromE = getNextRankThreshold('E', 420);
  assert.equal(nextFromE.nextTitle, 'D-Rank Awakened');
  assert.equal(nextFromE.nextFloor, 500);
});

test('calculateRpChange enforces base +20, upset +35, streak cap +15, 2v2 +10, tiered loss, and draw 0', () => {
  const normalWin = calculateRpChange({
    won: true,
    playerRank: 'B',
    opponentRank: 'B',
    winStreak: 1,
  });
  assert.equal(normalWin.rpDelta, 25); // 20 + 5 streak

  const upsetStreakCap = calculateRpChange({
    won: true,
    playerRank: 'E',
    opponentRank: 'B',
    winStreak: 5,
    is2v2: true,
  });
  assert.equal(upsetStreakCap.upsetBonus, true);
  assert.equal(upsetStreakCap.streakBonus, 15); // capped at +15
  assert.equal(upsetStreakCap.teamBonus, 10);
  assert.equal(upsetStreakCap.rpDelta, 60); // 35 + 15 + 10

  const lossEqual = calculateRpChange({ won: false, playerRank: 'B', opponentRank: 'B', winStreak: 0 });
  const lossHigher = calculateRpChange({ won: false, playerRank: 'E', opponentRank: 'B', winStreak: 0 });
  const lossLower = calculateRpChange({ won: false, playerRank: 'A', opponentRank: 'C', winStreak: 0 });
  assert.equal(lossEqual.rpDelta, -15);
  assert.equal(lossHigher.rpDelta, -10);
  assert.equal(lossLower.rpDelta, -20);

  const draw = calculateRpChange({ won: false, isDraw: true, playerRank: 'B', opponentRank: 'B', winStreak: 3 });
  assert.equal(draw.rpDelta, 0);
});

test('Promotion, demotion, Day 90 S-Rank Ascension eligibility, Final Trial, and New Season soft reset', () => {
  // E-Rank (470 RP) winning an upset crosses 500 RP -> promotes to D-Rank
  const promoted = applyColiseumOutcome(
    { ...INITIAL_PLAYER_STATE, rp: 470 },
    {
      won: true,
      coresDelta: 60,
      opponentRank: 'B',
      fromScenario: true,
    },
  );
  assert.equal(promoted.rank, 'D');
  assert.equal(promoted.wins, INITIAL_PLAYER_STATE.wins + 1);
  assert.equal(promoted.lastRankTransition?.type, 'PROMOTION');
  assert.equal(promoted.lastRankTransition?.from, 'E');
  assert.equal(promoted.lastRankTransition?.to, 'D');

  const clearedNotice = dismissRankTransition(promoted);
  assert.equal(clearedNotice.lastRankTransition, null);

  // Falling below 500 RP demotes back to E-Rank
  const demoted = applyColiseumOutcome(
    { ...clearedNotice, rp: 505 },
    { won: false, coresDelta: 0, opponentRank: 'D' },
  );
  assert.equal(demoted.rank, 'E');
  assert.equal(demoted.lastRankTransition?.type, 'DEMOTION');

  // S-Rank on Day 90 enters Global S-Rank Leaderboard & becomes Ascension Eligible
  const sRankDay90 = {
    ...INITIAL_PLAYER_STATE,
    rank: 'S' as const,
    peakRank: 'S' as const,
    rp: 6950,
    seasonDay: 90,
  };
  assert.equal(isPlayerAscensionEligible(sRankDay90), true);
  const board = getS_RankLeaderboard(sRankDay90);
  assert.ok(board.some((e) => e.isPlayer && e.rp === 6950));

  // Accept Ascension -> Complete Final Trial -> Ascended
  const inTrial = acceptAscension(sRankDay90);
  assert.equal(inTrial.ascensionStatus, 'IN_TRIAL');
  const ascended = completeFinalTrial(inTrial, true);
  assert.equal(ascended.rank, 'ASCENDED');
  assert.equal(ascended.ascensionStatus, 'ASCENDED');
  assert.ok(ascended.rp >= 7000);

  // Decline keeps S-Rank
  const declined = declineAscension(sRankDay90);
  assert.equal(declined.ascensionStatus, 'DECLINED');
  assert.equal(declined.rank, 'S');

  // New season preserves ASCENDED God status and soft-resets mortals
  const godNextSeason = startNewSeason(ascended);
  assert.equal(godNextSeason.seasonNumber, 2);
  assert.equal(godNextSeason.seasonDay, 1);
  assert.equal(godNextSeason.rank, 'ASCENDED');

  const mortalNextSeason = startNewSeason({ ...sRankDay90, rp: 5000 });
  assert.equal(mortalNextSeason.seasonNumber, 2);
  assert.equal(mortalNextSeason.rp, 3000);
  assert.equal(mortalNextSeason.rank, 'B');
});

test('initTelegramMiniApp invokes Telegram WebApp lock methods', () => {
  const calls: string[] = [];
  const mockTg: TelegramWebApp = {
    ready: () => calls.push('ready'),
    expand: () => calls.push('expand'),
    disableVerticalSwipes: () => calls.push('disableVerticalSwipes'),
    setHeaderColor: (c) => calls.push(`header:${c}`),
    setBackgroundColor: (c) => calls.push(`bg:${c}`),
    initDataUnsafe: { user: { username: 'Dokja' } },
  };
  const name = initTelegramMiniApp(mockTg);
  assert.equal(name, '@Dokja');
  assert.deepEqual(calls, [
    'ready',
    'expand',
    'disableVerticalSwipes',
    'header:#080516',
    'bg:#080516',
  ]);
});

test('revealHiddenRule, advanceScenarioDay, and lockArenaStance update state properly', () => {
  const revealed = revealHiddenRule(INITIAL_PLAYER_STATE);
  assert.equal(revealed.insight, 1);
  assert.equal(revealed.hiddenRuleRevealed, true);
  assert.equal(revealHiddenRule(revealed).insight, 1);

  const day4 = advanceScenarioDay(INITIAL_PLAYER_STATE);
  assert.equal(day4.scenarioDay, 4);
  assert.equal(day4.cores, INITIAL_PLAYER_STATE.cores + 15);
  assert.equal(day4.streak, INITIAL_PLAYER_STATE.streak + 1);
  assert.ok(day4.rp > INITIAL_PLAYER_STATE.rp);

  const afterStance = lockArenaStance(INITIAL_PLAYER_STATE, 'Defensive');
  assert.equal(afterStance.selectedStance, 'Defensive');
  assert.equal(afterStance.cores, INITIAL_PLAYER_STATE.cores + 15);
  assert.match(afterStance.lastDuelResult ?? '', /Defensive Stance/);
});

test('extractAndEquipShadow, 5-slot Deck Arsenal, sacrificeDeckCard, foils, packs, and skills work seamlessly', () => {
  const extracted = extractAndEquipShadow(INITIAL_PLAYER_STATE, {
    id: 'shadow-vex-1',
    name: 'Shadow Blood-Fang Cerberus',
    rarity: 'SHADOW',
    cost: 3,
    power: 'ATK 15',
    atk: 7,
    def: 3,
    special: 'Pierce',
    penaltyTag: 'FROZEN -20%',
    equipped: false,
  });
  assert.equal(extracted.deck[0]?.id, 'shadow-vex-1');
  assert.equal(extracted.deckSlots[0], 'shadow-vex-1');

  const packState = openQuickPack(INITIAL_PLAYER_STATE, 40);
  assert.equal(packState.cores, 80);
  assert.equal(packState.insight, 3);

  const eq4 = toggleDeckCardSlot(INITIAL_PLAYER_STATE, 'c4');
  assert.equal(eq4.action, 'equipped');
  assert.equal(eq4.slotIndex, 3);

  const unEq4 = toggleDeckCardSlot(eq4.nextState, 'c4');
  assert.equal(unEq4.action, 'unequipped');

  const singleSlotState = {
    ...INITIAL_PLAYER_STATE,
    deckSlots: ['c1', null, null, null, null],
  };
  assert.equal(toggleDeckCardSlot(singleSlotState, 'c1').action, 'blocked');
  assert.deepEqual(getNormalizedDeckSlots(singleSlotState), ['c1', null, null, null, null]);
  assert.equal(getShadowSlotOccupied(INITIAL_PLAYER_STATE, 'c1'), false);

  const sac = sacrificeDeckCard(INITIAL_PLAYER_STATE, INITIAL_PLAYER_STATE.deck[0]!.id);
  assert.equal(sac.coresGained, 35);

  assert.equal(CARD_FOIL_CATALOG.filter((f) => f.premium).length, 4);
  const unlockedFoil = unlockOrEquipFoil(INITIAL_PLAYER_STATE, 'foil');
  assert.equal(unlockedFoil.unlockedNow, true);

  const p1 = unsealObsidianPack(INITIAL_PLAYER_STATE);
  assert.equal(p1.opened?.cards.length, 2);

  assert.equal(PASSIVE_SKILLS_CATALOG.length, 8);
  assert.equal(MAX_MAIN_SKILL_SLOTS, 2);
  assert.equal(equipPassiveSkill(INITIAL_PLAYER_STATE, 'blade-resonance').action, 'slots_full');
  const swapped = equipPassiveSkill(INITIAL_PLAYER_STATE, 'blade-resonance', 1);
  assert.equal(swapped.action, 'swapped');
  const unequipped = unequipPassiveSkill(swapped.nextState, 'blade-resonance');
  assert.equal(unequipped.removed, true);
  assert.equal(getSkillUpgradeCost('shadow-affinity', 1), 30);
  const upg1 = upgradePassiveSkill(INITIAL_PLAYER_STATE, 'shadow-affinity');
  assert.equal(upg1.upgraded, true);
  assert.equal(upg1.newLevel, 2);

  assert.equal(getActiveDockTab({ type: 'ladder' }), 'profile');
  assert.equal(getActiveDockTab({ type: 'trial' }), 'arena');
});

test('Card Burning enforces rarity gains, class weights, min +1 primary, +25% cap, max 5 burns, Shadow freeze, and Legendary restrictions', () => {
  assert.equal(BURN_RARITY_GAIN_PCT.COMMON, 0.01);
  assert.equal(BURN_RARITY_GAIN_PCT.RARE, 0.02);
  assert.equal(BURN_RARITY_GAIN_PCT.MYTHIC, 0.035);
  assert.equal(BURN_RARITY_GAIN_PCT.LEGENDARY, 0.05);
  assert.equal(BURN_RARITY_GAIN_PCT.SHADOW, 0.025);

  const warriorTarget: ShadowCard = {
    id: 'w-target',
    name: 'Apex Striker',
    rarity: 'RARE',
    cost: 3,
    power: 'ATK 20',
    atk: 20,
    def: 10,
    hp: 30,
    special: 'Double Attack',
    equipped: true,
  };
  const sentinelTarget: ShadowCard = {
    id: 's-target',
    name: 'Aegis Wall',
    rarity: 'RARE',
    cost: 3,
    power: 'DEF 20',
    atk: 10,
    def: 20,
    hp: 30,
    special: 'Shield',
    equipped: false,
  };
  const mageTarget: ShadowCard = {
    id: 'm-target',
    name: 'Void Seer',
    rarity: 'MYTHIC',
    cost: 3,
    power: 'DRAIN',
    atk: 10,
    def: 10,
    hp: 40,
    special: 'Drain',
    mythicPenalty: 'Recoil -1 Core',
    equipped: false,
  };
  const commonFodder: ShadowCard = {
    id: 'f-common',
    name: 'Wolf Fodder',
    rarity: 'COMMON',
    cost: 1,
    power: 'ATK 4',
    atk: 4,
    def: 2,
    hp: 10,
    special: 'Pierce',
    equipped: false,
  };
  const legendaryFodder: ShadowCard = {
    id: 'f-leg',
    name: 'Sun Monarch',
    rarity: 'LEGENDARY',
    cost: 4,
    power: 'ATK 20',
    atk: 10,
    def: 6,
    hp: 20,
    special: 'Double Attack',
    equipped: false,
  };
  const shadowCard: ShadowCard = {
    id: 'sh-1',
    name: 'Shadow Igris',
    rarity: 'SHADOW',
    cost: 3,
    power: 'ATK 18',
    atk: 6,
    def: 3,
    hp: 13,
    special: 'Double Attack',
    penaltyTag: 'FROZEN -20%',
    equipped: false,
  };

  // Common burn -> min +1 primary ATK on Warrior even when floor is 0
  const commonBurnWarrior = previewCardBurnUpgrade(warriorTarget, commonFodder, 5);
  assert.equal(commonBurnWarrior.allowed, true);
  assert.equal(commonBurnWarrior.gainAtk, 1);

  // Legendary burn (+5% of 60 total = 3.0) on Warrior: 60% ATK (+1), 20% DEF (+0), 20% HP (+0)
  const legBurnSentinel = previewCardBurnUpgrade(sentinelTarget, legendaryFodder, 5);
  assert.equal(legBurnSentinel.gainDef, 1);

  // Mage target (60 total * 5% = 3.0): 50% HP (+1), 25% ATK, 25% DEF
  const legBurnMage = previewCardBurnUpgrade(mageTarget, legendaryFodder, 5);
  assert.equal(legBurnMage.gainHp, 1);

  // Shadow target cannot be upgraded; Shadow fodder CAN burn into normal cards
  assert.equal(canBurnCardToUpgrade(shadowCard, commonFodder, 5).allowed, false);
  assert.equal(canBurnCardToUpgrade(warriorTarget, shadowCard, 5).allowed, true);

  // Legendary target can ONLY burn Legendary or Mythic
  assert.equal(canBurnCardToUpgrade(legendaryFodder, commonFodder, 5).allowed, false);
  assert.equal(canBurnCardToUpgrade(legendaryFodder, shadowCard, 5).allowed, false);
  assert.equal(canBurnCardToUpgrade(legendaryFodder, mageTarget, 5).allowed, true);

  // Execute 5 consecutive burns -> consumes fodder permanently, caps stats at +25%, blocks 6th burn
  let burnState = {
    ...INITIAL_PLAYER_STATE,
    deck: [
      warriorTarget,
      { ...legendaryFodder, id: 'f1' },
      { ...legendaryFodder, id: 'f2' },
      { ...legendaryFodder, id: 'f3' },
      { ...legendaryFodder, id: 'f4' },
      { ...legendaryFodder, id: 'f5' },
      { ...legendaryFodder, id: 'f6' },
    ],
    deckSlots: ['w-target', 'f1', null, null, null] as (string | null)[],
  };

  const caps = getCardStatCaps(warriorTarget);
  for (let i = 1; i <= MAX_CARD_UPGRADE_LEVEL; i++) {
    const res = burnCardToUpgrade(burnState, 'w-target', `f${i}`);
    assert.equal(res.error, undefined);
    assert.equal(res.burnedCard?.id, `f${i}`);
    assert.equal(res.updatedCard?.upgradeLevel, i);
    burnState = res.nextState;
  }

  const upgraded = burnState.deck.find((c) => c.id === 'w-target')!;
  assert.equal(upgraded.upgradeLevel, 5);
  assert.ok(upgraded.atk <= caps.capAtk && upgraded.atk > warriorTarget.atk);
  assert.ok(upgraded.def <= caps.capDef);
  assert.ok((upgraded.hp ?? 0) <= caps.capHp);
  assert.equal(burnState.deck.some((c) => c.id === 'f1'), false);

  // 6th burn blocked
  const sixth = burnCardToUpgrade(burnState, 'w-target', 'f6');
  assert.ok(sixth.error);
});

test('Sovereign Echo Legendary Passive, Card Rarity text rules, and Season New Gods Cap work as specified', () => {
  const echo = PASSIVE_SKILLS_CATALOG.find((s) => s.id === 'sovereigns-echo');
  assert.ok(echo);
  assert.equal(echo.rarity, 'LEGENDARY');
  assert.equal(echo.name, "Sovereign's Echo");
  assert.ok(INITIAL_PLAYER_STATE.equippedSkillIds.includes('sovereigns-echo'));

  assert.match(getCardEffectText('Pierce', 'COMMON'), /No Effect/i);
  assert.match(getCardEffectText('Shield', 'RARE'), /No Effect/i);
  assert.match(getCardEffectText('Drain', 'MYTHIC', 'Recoil -1 Core'), /Penalty: Recoil -1 Core/);
  assert.match(getCardEffectText('Double Attack', 'LEGENDARY'), /Pack Exclusive/);
  assert.match(getCardEffectText('Double Attack', 'SHADOW'), /Any Role/);

  const cappedSeason = {
    ...INITIAL_PLAYER_STATE,
    rank: 'S' as const,
    rp: 6900,
    seasonDay: 90,
    seasonNewGodsAscended: SEASON_NEW_GODS_CAP,
  };
  assert.equal(isPlayerAscensionEligible(cappedSeason), false);

  const openSeason = { ...cappedSeason, seasonNewGodsAscended: SEASON_NEW_GODS_CAP - 1 };
  assert.equal(isPlayerAscensionEligible(openSeason), true);
  const afterTrial = completeFinalTrial(acceptAscension(openSeason), true);
  assert.equal(afterTrial.seasonNewGodsAscended, SEASON_NEW_GODS_CAP);
  const resetSeason = startNewSeason(afterTrial);
  assert.equal(resetSeason.seasonNewGodsAscended, 0);
});
